'use strict';
// Import a school server's local data (school.json, auth.json, worksheet-submissions.json, worksheet-reviews.json)
// into Postgres + private Blob storage.
//   node lms/server/cloud/import-local.js <dataDir> [--dry-run]
// - Idempotent: users/classes/etc. are upserted by their existing IDs; secrets, submissions, drafts and reviews
//   are inserted only when missing, so a rerun creates no duplicates.
// - Dry run: everything runs inside a transaction that is rolled back; no files are uploaded.
// - Reports counts only, never names, answers, notes or hashes.
// - Not imported: sessions (everyone signs in again), backups, screenshots, the local setup key.
// Make a backup first (backup.js backup) — restoring it is the rollback.
const fs = require('fs');
const path = require('path');
const {createDb, migrate} = require('./db.js');
const {createBlobStore, newPath, sha256} = require('./blob.js');
const {loadDoc, writeDiff} = require('./school-store.js');
const Auth = require('../auth.js');

const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return null; throw new Error('Cannot read ' + path.basename(f) + ': ' + e.message); } };
const LESSON = /^[a-z0-9-]{3,80}$/;

function readSource(dataDir) {
  const school = readJson(path.join(dataDir, 'school.json'));
  const doc = school && (school.doc || (school.users ? school : null));
  if (!doc || !Array.isArray(doc.users) || !Array.isArray(doc.classes)) throw new Error('school.json is missing or is not an Xplorers LMS database');
  const auth = readJson(path.join(dataDir, 'auth.json')) || {secrets: {}};
  const subs = readJson(path.join(dataDir, 'worksheet-submissions.json')) || {};
  const reviews = readJson(path.join(dataDir, 'worksheet-reviews.json')) || {};
  // Plaintext PINs/passwords must never be imported (the school server hashes them at start-up).
  const plain = doc.users.filter(u => Auth.SECRET_FIELDS.some(f => u[f] != null && u[f] !== ''));
  if (plain.length) throw new Error(plain.length + ' user record(s) still hold a plain PIN or password. Start the school server once so it hashes them, then import.');
  ['attempts', 'assignments', 'messages', 'customQuizzes'].forEach(k => { if (!Array.isArray(doc[k])) doc[k] = []; });
  if (!doc.paperScores || typeof doc.paperScores !== 'object') doc.paperScores = {};
  return {doc, secrets: auth.secrets || {}, subs, reviews};
}

function sourceCounts(src) {
  const roles = {};
  src.doc.users.forEach(u => { roles[u.role] = (roles[u.role] || 0) + 1; });
  let drafts = 0, submissions = 0, drawings = 0;
  Object.values(src.subs).forEach(rec => {
    if (rec.draft) drafts++;
    [rec.submitted].concat(rec.history || []).filter(Boolean).forEach(s => { submissions++; drawings += (s.sketches || []).filter(x => Array.isArray(x) && x.length).length; });
  });
  return {users: src.doc.users.length, roles, secrets: Object.keys(src.secrets).filter(id => src.doc.users.some(u => u.id === id)).length,
    classes: src.doc.classes.length, memberships: src.doc.classes.reduce((n, c) => n + (c.studentIds || []).length, 0),
    parentLinks: src.doc.users.filter(u => u.role === 'parent').reduce((n, u) => n + (u.childIds || []).length, 0),
    assignments: src.doc.assignments.length, quizAttempts: src.doc.attempts.length, messages: src.doc.messages.length,
    customQuizzes: src.doc.customQuizzes.length, paperScores: Object.keys(src.doc.paperScores).length,
    worksheetDrafts: drafts, worksheetSubmissions: submissions, drawings, worksheetReviews: Object.keys(src.reviews).length};
}

async function importLocal(db, blob, dataDir, {dryRun = false} = {}) {
  const src = readSource(dataDir);
  const plan = sourceCounts(src);
  const added = {users: 0, secrets: 0, worksheetDrafts: 0, worksheetSubmissions: 0, drawings: 0, worksheetReviews: 0};
  const uploaded = [];
  const Rollback = new Error('dry run');
  try {
    await db.tx(async q => {
      await q('SELECT rev FROM school_meta WHERE id = 1 FOR UPDATE');
      const {rev, doc: current} = await loadDoc(q);
      const known = new Set(current ? current.users.map(u => u.id) : []);
      // Merge: only records missing from the database are added. A record already there (same ID) is never
      // overwritten, so a rerun — or a run after people have started using the cloud LMS — changes nothing.
      const merged = current ? JSON.parse(JSON.stringify(current)) : {version: 1, created: src.doc.created || new Date().toISOString(), users: [], classes: [], assignments: [], attempts: [], messages: [], customQuizzes: [], paperScores: {}};
      for (const k of ['users', 'classes', 'assignments', 'attempts', 'messages', 'customQuizzes']) {
        const byId = new Map(merged[k].map(r => [r.id, r]));
        src.doc[k].filter(r => r && r.id && !byId.has(r.id)).forEach(r => byId.set(r.id, r));
        merged[k] = [...byId.values()];
      }
      Object.entries(src.doc.paperScores).forEach(([k, v]) => { if (!(k in merged.paperScores)) merged.paperScores[k] = v; });
      added.users = src.doc.users.filter(u => !known.has(u.id)).length;
      await q("INSERT INTO settings (key, value) VALUES ('doc_created', $1) ON CONFLICT (key) DO NOTHING", [String(src.doc.created || merged.created)]);
      const changed = await writeDiff(q, current, merged);
      // Password/PIN hashes: same scrypt parameters as the school server, copied as-is (never re-hashed or weakened).
      for (const u of src.doc.users) {
        const s = src.secrets[u.id];
        if (!s || !/^[0-9a-f]{32}$/.test(s.s || '') || !/^[0-9a-f]{64}$/.test(s.h || '')) continue;
        const r = await q('INSERT INTO user_secrets (user_id, salt, hash, must_change) VALUES ($1, $2, $3, $4) ON CONFLICT (user_id) DO NOTHING RETURNING user_id', [u.id, s.s, s.h, !!s.mustChange]);
        added.secrets += r.length;
      }
      const users = new Set(merged.users.map(u => u.id));
      for (const [key, rec] of Object.entries(src.subs)) {
        const cut = key.indexOf('|'), uid = key.slice(0, cut), lessonId = key.slice(cut + 1);
        if (!users.has(uid) || !LESSON.test(lessonId)) continue;
        if (rec.draft && Array.isArray(rec.draft.answers)) {
          const d = rec.draft;
          const r = await q(`INSERT INTO worksheet_drafts (student_id, lesson_id, answers, flags, sketches, worksheet_version, items, updated_at)
            VALUES ($1, $2, $3::jsonb, $4::jsonb, $5::jsonb, $6, $7::jsonb, COALESCE($8::timestamptz, now())) ON CONFLICT (student_id, lesson_id) DO NOTHING RETURNING student_id`,
          [uid, lessonId, JSON.stringify(d.answers), JSON.stringify(d.flags || []), JSON.stringify(d.sketches || []), d.worksheetVersion || null, JSON.stringify(d.items || null), d.updatedAt || null]);
          added.worksheetDrafts += r.length;
        }
        const list = (rec.history || []).map(s => [s, false]).concat(rec.submitted ? [[rec.submitted, true]] : []);
        for (const [s, isCurrent] of list) {
          if (!s || !s.at || !Array.isArray(s.answers)) continue;
          const exists = await q('SELECT id FROM worksheet_submissions WHERE student_id = $1 AND lesson_id = $2 AND submitted_at = $3', [uid, lessonId, s.at]);
          if (exists.length) continue;
          if (isCurrent) await q('UPDATE worksheet_submissions SET is_current = false WHERE student_id = $1 AND lesson_id = $2 AND is_current', [uid, lessonId]);
          const [row] = await q(`INSERT INTO worksheet_submissions (student_id, lesson_id, attempt, is_current, submitted_at, worksheet_version, items, correct, total, score, pending_review)
            VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11) RETURNING id`,
          [uid, lessonId, s.attempt || 1, isCurrent, s.at, s.worksheetVersion || null, JSON.stringify(Array.isArray(s.items) ? s.items : null), s.correct == null ? null : s.correct, s.total || 0, s.score == null ? null : s.score, s.pendingReview || 0]);
          added.worksheetSubmissions++;
          for (let i = 0; i < s.answers.length; i++) {
            let asset = null;
            const sk = (s.sketches || [])[i];
            if (Array.isArray(sk) && sk.length) {
              const buf = Buffer.from(JSON.stringify(sk), 'utf8'), p = newPath('drawings', 'strokes.json');
              if (!dryRun) { await blob.put(p, buf, 'application/json'); uploaded.push(p); }
              asset = (await q(`INSERT INTO file_assets (kind, storage_path, content_type, byte_size, sha256, owner_user_id, created_by) VALUES ('drawing', $1, 'application/json', $2, $3, $4, $4) RETURNING id`, [p, buf.length, sha256(buf), uid]))[0].id;
              added.drawings++;
            }
            const res = Array.isArray(s.results) ? s.results[i] : null;
            await q('INSERT INTO worksheet_answers (submission_id, position, answer, result, drawing_asset_id) VALUES ($1, $2, $3, $4, $5)', [row.id, i, String(s.answers[i] == null ? '' : s.answers[i]), typeof res === 'boolean' ? res : null, asset]);
          }
        }
      }
      for (const [key, rv] of Object.entries(src.reviews)) {
        const p = key.split('|');
        if (p.length !== 4 || !rv || !['pending', 'reviewed', 'needs-follow-up'].includes(rv.status)) continue;
        const sub = await q('SELECT id FROM worksheet_submissions WHERE student_id = $1 AND lesson_id = $2 AND submitted_at = $3', [p[0], p[1], p[2]]);
        if (!sub.length) continue;
        const r = await q(`INSERT INTO worksheet_reviews (submission_id, position, status, private_note, reviewer_id, updated_at) VALUES ($1, $2, $3, $4, $5, COALESCE($6::timestamptz, now()))
          ON CONFLICT (submission_id, position) DO NOTHING RETURNING id`, [sub[0].id, +p[3], rv.status, String(rv.privateNote || ''), users.has(rv.reviewerId) ? rv.reviewerId : null, rv.updatedAt || null]);
        if (r.length) { await q('INSERT INTO student_feedback (review_id, student_id, feedback, updated_at) VALUES ($1, $2, $3, COALESCE($4::timestamptz, now()))', [r[0].id, p[0], String(rv.feedback || ''), rv.updatedAt || null]); added.worksheetReviews++; }
      }
      if (changed.users + changed.classes + changed.assignments + changed.attempts + added.worksheetSubmissions + added.worksheetReviews) await q('UPDATE school_meta SET rev = $1 WHERE id = 1', [rev + 1]);
      await q("INSERT INTO audit_events (action, detail) VALUES ('import.local', $1::jsonb)", [JSON.stringify({dryRun, plan, added})]);
      if (dryRun) throw Rollback;
    });
  } catch (e) {
    if (e !== Rollback) { for (const p of uploaded) await blob.del(p).catch(() => {}); throw e; }
  }
  return {plan, added, dryRun};
}

// After a real import: database counts for the imported IDs must match the source.
async function validate(db, dataDir) {
  const src = readSource(dataDir), plan = sourceCounts(src);
  const ids = src.doc.users.map(u => u.id);
  const one = async (sql, p) => (await db.q(sql, p))[0].n;
  const got = {
    users: await one('SELECT count(*)::int AS n FROM users WHERE id = ANY($1::text[])', [ids]),
    secrets: await one('SELECT count(*)::int AS n FROM user_secrets WHERE user_id = ANY($1::text[])', [ids]),
    classes: await one('SELECT count(*)::int AS n FROM classrooms WHERE id = ANY($1::text[])', [src.doc.classes.map(c => c.id)]),
    quizAttempts: await one('SELECT count(*)::int AS n FROM quiz_attempts WHERE id = ANY($1::text[])', [src.doc.attempts.map(a => a.id)]),
    worksheetSubmissions: await one('SELECT count(*)::int AS n FROM worksheet_submissions WHERE student_id = ANY($1::text[])', [ids]),
  };
  const want = {users: plan.users, secrets: plan.secrets, classes: plan.classes, quizAttempts: plan.quizAttempts, worksheetSubmissions: plan.worksheetSubmissions};
  const mismatches = Object.keys(want).filter(k => got[k] < want[k]);
  return {ok: !mismatches.length, want, got, mismatches};
}

if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2), dataDir = args.find(a => !a.startsWith('--'));
    if (!dataDir) { console.log('Usage: import-local.js <dataDir> [--dry-run]'); process.exit(2); }
    const db = createDb();
    try {
      await migrate(db);
      const r = await importLocal(db, createBlobStore(), dataDir, {dryRun: args.includes('--dry-run')});
      console.log((r.dryRun ? 'DRY RUN (nothing saved)' : 'IMPORTED') + '\nsource: ' + JSON.stringify(r.plan) + '\nnew in database: ' + JSON.stringify(r.added));
      if (!r.dryRun) { const v = await validate(db, dataDir); console.log('validation: ' + (v.ok ? 'counts match' : 'MISMATCH ' + v.mismatches.join(', ')) + ' ' + JSON.stringify(v.got)); if (!v.ok) process.exitCode = 1; }
    } finally { await db.close(); }
  })().catch(e => { console.error('Import failed: ' + e.message); process.exit(1); });
}

module.exports = {importLocal, validate, readSource, sourceCounts};
