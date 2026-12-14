'use strict';
// Postgres adapter for interactive-worksheets.js (same async interface as its JSON-file store).
// Drafts keep in-progress drawings in the database (they change on every autosave); a submitted drawing is
// written once to private Blob storage and referenced from worksheet_answers.drawing_asset_id.
const {newPath, sha256} = require('./blob.js');

const iso = v => v instanceof Date ? v.toISOString() : v == null ? null : String(v);
const splitKey = k => { const p = String(k).split('|'); return p.length === 4 ? {userId: p[0], lessonId: p[1], at: p[2], index: +p[3]} : null; };

function createWorksheetStore(db, blob) {
  // Assemble submission objects (answers/results arrays) for a set of submission rows.
  async function hydrate(q, subs) {
    if (!subs.length) return [];
    const ans = await q('SELECT submission_id, position, answer, result, drawing_asset_id FROM worksheet_answers WHERE submission_id = ANY($1::uuid[]) ORDER BY submission_id, position', [subs.map(s => s.id)]);
    const by = new Map(subs.map(s => [s.id, []]));
    ans.forEach(a => by.get(a.submission_id).push(a));
    return subs.map(s => {
      const rows = by.get(s.id), n = rows.length ? Math.max(...rows.map(r => r.position)) + 1 : 0;
      const answers = Array(n).fill(''), results = Array(n).fill(null), drawings = Array(n).fill(null);
      rows.forEach(r => { answers[r.position] = r.answer; results[r.position] = r.result; drawings[r.position] = r.drawing_asset_id; });
      const o = {answers, results, correct: s.correct, total: s.total, score: s.score, pendingReview: s.pending_review, attempt: s.attempt, at: s.submitted_at};
      if (s.worksheet_version) o.worksheetVersion = s.worksheet_version;
      if (Array.isArray(s.items)) o.items = s.items;
      Object.defineProperty(o, '_id', {value: s.id}); Object.defineProperty(o, '_drawings', {value: drawings});
      Object.defineProperty(o, '_userId', {value: s.student_id}); Object.defineProperty(o, '_lessonId', {value: s.lesson_id});
      return o;
    });
  }
  const recOf = list => {
    const rec = {}, hist = list.filter(s => !s._current);
    const cur = list.find(s => s._current);
    if (cur) rec.submitted = cur;
    if (hist.length) rec.history = hist;
    return rec;
  };
  async function subsFor(q, where, params) {
    const rows = await q('SELECT * FROM worksheet_submissions WHERE ' + where + ' ORDER BY student_id, lesson_id, attempt, created_at', params);
    const subs = await hydrate(q, rows);
    subs.forEach((s, i) => Object.defineProperty(s, '_current', {value: rows[i].is_current}));
    return subs;
  }
  // Upload each non-empty drawing once; returns asset IDs by position.
  async function storeDrawings(userId, sketches) {
    const out = [];
    for (let i = 0; i < (sketches || []).length; i++) {
      const s = sketches[i];
      if (!Array.isArray(s) || !s.length) { out.push(null); continue; }
      const buf = Buffer.from(JSON.stringify(s), 'utf8'), p = newPath('drawings', 'strokes.json');
      await blob.put(p, buf, 'application/json');
      out.push({path: p, size: buf.length, sha: sha256(buf)});
    }
    return out;
  }

  return {
    async get(userId, lessonId) {
      const [d] = await db.q('SELECT * FROM worksheet_drafts WHERE student_id = $1 AND lesson_id = $2', [userId, lessonId]);
      const subs = await subsFor(db.q, 'student_id = $1 AND lesson_id = $2', [userId, lessonId]);
      if (!d && !subs.length) return null;
      const rec = recOf(subs);
      if (d) rec.draft = Object.assign({answers: d.answers, flags: d.flags, sketches: d.sketches, updatedAt: iso(d.updated_at)},
        d.worksheet_version ? {worksheetVersion: d.worksheet_version} : {}, Array.isArray(d.items) ? {items: d.items} : {});
      return rec;
    },
    async saveDraft(userId, lessonId, draft) {
      return db.tx(async q => {
        const cur = await q('SELECT 1 FROM worksheet_submissions WHERE student_id = $1 AND lesson_id = $2 AND is_current', [userId, lessonId]);
        if (cur.length) return false;
        await q(`INSERT INTO worksheet_drafts (student_id, lesson_id, answers, flags, sketches, worksheet_version, items, updated_at)
          VALUES ($1, $2, $3::jsonb, $4::jsonb, $5::jsonb, $6, $7::jsonb, $8)
          ON CONFLICT (student_id, lesson_id) DO UPDATE SET answers = EXCLUDED.answers, flags = EXCLUDED.flags, sketches = EXCLUDED.sketches,
          worksheet_version = EXCLUDED.worksheet_version, items = EXCLUDED.items, updated_at = EXCLUDED.updated_at`,
        [userId, lessonId, JSON.stringify(draft.answers), JSON.stringify(draft.flags), JSON.stringify(draft.sketches), draft.worksheetVersion || null, JSON.stringify(draft.items || null), draft.updatedAt]);
        return true;
      });
    },
    async submit(userId, lessonId, s) {
      const existing = await subsFor(db.q, 'student_id = $1 AND lesson_id = $2 AND is_current', [userId, lessonId]);
      if (existing.length) return existing[0];
      const drawings = await storeDrawings(userId, s.sketches);
      try {
        return await db.tx(async q => {
          const n = (await q('SELECT count(*)::int AS n FROM worksheet_submissions WHERE student_id = $1 AND lesson_id = $2', [userId, lessonId]))[0].n;
          s.attempt = n + 1;
          const [row] = await q(`INSERT INTO worksheet_submissions (student_id, lesson_id, attempt, is_current, submitted_at, worksheet_version, items, correct, total, score, pending_review)
            VALUES ($1, $2, $3, true, $4, $5, $6::jsonb, $7, $8, $9, $10) RETURNING id`,
          [userId, lessonId, s.attempt, s.at, s.worksheetVersion || null, JSON.stringify(s.items || null), s.correct, s.total, s.score, s.pendingReview || 0]);
          for (let i = 0; i < s.answers.length; i++) {
            let asset = null;
            if (drawings[i]) {
              asset = (await q(`INSERT INTO file_assets (kind, storage_path, content_type, byte_size, sha256, owner_user_id, created_by)
                VALUES ('drawing', $1, 'application/json', $2, $3, $4, $4) RETURNING id`, [drawings[i].path, drawings[i].size, drawings[i].sha, userId]))[0].id;
            }
            await q('INSERT INTO worksheet_answers (submission_id, position, answer, result, drawing_asset_id) VALUES ($1, $2, $3, $4, $5)', [row.id, i, s.answers[i], s.results[i], asset]);
          }
          await q('DELETE FROM worksheet_drafts WHERE student_id = $1 AND lesson_id = $2', [userId, lessonId]);
          await q('INSERT INTO audit_events (actor_id, action, target, detail) VALUES ($1, $2, $3, $4::jsonb)', [userId, 'worksheet.submit', lessonId, JSON.stringify({attempt: s.attempt, pendingReview: s.pendingReview || 0})]);
          return s;
        });
      } catch (e) {
        // A simultaneous submit won the race (unique current-submission index): return that one.
        for (const d of drawings) if (d) await blob.del(d.path).catch(() => {});
        const again = await subsFor(db.q, 'student_id = $1 AND lesson_id = $2 AND is_current', [userId, lessonId]);
        if (again.length) return again[0];
        throw e;
      }
    },
    async retry(userId, lessonId) {
      await db.tx(async q => {
        await q('UPDATE worksheet_submissions SET is_current = false WHERE student_id = $1 AND lesson_id = $2 AND is_current', [userId, lessonId]);
        await q('DELETE FROM worksheet_drafts WHERE student_id = $1 AND lesson_id = $2', [userId, lessonId]);
      });
    },
    async reset(userId, lessonId) {
      const paths = await db.tx(async q => {
        const files = await q(`SELECT f.id, f.storage_path FROM file_assets f JOIN worksheet_answers a ON a.drawing_asset_id = f.id
          JOIN worksheet_submissions s ON s.id = a.submission_id WHERE s.student_id = $1 AND s.lesson_id = $2`, [userId, lessonId]);
        await q('DELETE FROM worksheet_submissions WHERE student_id = $1 AND lesson_id = $2', [userId, lessonId]);
        await q('DELETE FROM worksheet_drafts WHERE student_id = $1 AND lesson_id = $2', [userId, lessonId]);
        if (files.length) await q('DELETE FROM file_assets WHERE id = ANY($1::uuid[])', [files.map(f => f.id)]);
        return files.map(f => f.storage_path);
      });
      for (const p of paths) await blob.del(p).catch(() => {});
    },
    async listForReview(userIds) {
      if (Array.isArray(userIds) && !userIds.length) return [];
      const subs = userIds ? await subsFor(db.q, 'student_id = ANY($1::text[]) AND pending_review > 0', [userIds]) : await subsFor(db.q, 'pending_review > 0', []);
      const groups = new Map();
      subs.forEach(s => { const k = s._userId + '|' + s._lessonId; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(s); });
      return [...groups.values()].map(list => ({userId: list[0]._userId, lessonId: list[0]._lessonId, rec: recOf(list)}));
    },
    async reviews(keys) {
      const refs = keys.map(splitKey).filter(Boolean);
      if (!refs.length) return {};
      const rows = await db.q(`SELECT k.uid, k.lid, k.at, k.pos, r.status, r.private_note, r.reviewer_id, r.updated_at, f.feedback
        FROM unnest($1::text[], $2::text[], $3::text[], $4::int[]) AS k(uid, lid, at, pos)
        JOIN worksheet_submissions s ON s.student_id = k.uid AND s.lesson_id = k.lid AND s.submitted_at = k.at
        JOIN worksheet_reviews r ON r.submission_id = s.id AND r.position = k.pos
        LEFT JOIN student_feedback f ON f.review_id = r.id`,
      [refs.map(r => r.userId), refs.map(r => r.lessonId), refs.map(r => r.at), refs.map(r => r.index)]);
      const out = {};
      rows.forEach(r => { out[[r.uid, r.lid, r.at, r.pos].join('|')] = {status: r.status, privateNote: r.private_note, feedback: r.feedback || '', reviewerId: r.reviewer_id, updatedAt: iso(r.updated_at)}; });
      return out;
    },
    async putReview(key, review) {
      const ref = splitKey(key);
      if (!ref) throw new Error('bad review key');
      await db.tx(async q => {
        const s = await q('SELECT id FROM worksheet_submissions WHERE student_id = $1 AND lesson_id = $2 AND submitted_at = $3', [ref.userId, ref.lessonId, ref.at]);
        if (!s.length) throw new Error('submission missing');
        const [r] = await q(`INSERT INTO worksheet_reviews (submission_id, position, status, private_note, reviewer_id, updated_at) VALUES ($1, $2, $3, $4, $5, $6)
          ON CONFLICT (submission_id, position) DO UPDATE SET status = EXCLUDED.status, private_note = EXCLUDED.private_note, reviewer_id = EXCLUDED.reviewer_id, updated_at = EXCLUDED.updated_at
          RETURNING id`, [s[0].id, ref.index, review.status, review.privateNote, review.reviewerId, review.updatedAt]);
        await q(`INSERT INTO student_feedback (review_id, student_id, feedback, updated_at) VALUES ($1, $2, $3, $4)
          ON CONFLICT (review_id) DO UPDATE SET feedback = EXCLUDED.feedback, updated_at = EXCLUDED.updated_at`, [r.id, ref.userId, review.feedback, review.updatedAt]);
        await q('INSERT INTO audit_events (actor_id, action, target, detail) VALUES ($1, $2, $3, $4::jsonb)', [review.reviewerId, 'worksheet.review', ref.lessonId, JSON.stringify({status: review.status, question: ref.index + 1})]);
      });
    },
    async drawing(userId, lessonId, s, index) {
      if (Array.isArray(s.sketches)) return s.sketches[index] || [];
      const id = s._drawings && s._drawings[index];
      if (!id) return [];
      const [f] = await db.q('SELECT storage_path FROM file_assets WHERE id = $1 AND kind = $2', [id, 'drawing']);
      if (!f) return [];
      const buf = await blob.get(f.storage_path);
      try { return buf ? JSON.parse(buf.toString('utf8')) : []; } catch (_) { return []; }
    },
  };
}

module.exports = {createWorksheetStore};
