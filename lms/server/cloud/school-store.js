'use strict';
// The school document (users, classes, assignments, attempts, messages, custom quizzes, paper scores) kept in
// normalized Postgres tables. Clients keep using the same sync protocol (/api/doc, /api/ops, /api/rev): the server
// assembles the document from the tables, applies permitted ops (auth.filterOps + sync-core) and writes back only
// the rows that changed, inside one transaction that also bumps the revision.
const crypto = require('crypto');
const Core = require('../../js/sync-core.js');
const Auth = require('../auth.js');

const clone = x => x == null ? x : JSON.parse(JSON.stringify(x));
const iso = v => v instanceof Date ? v.toISOString() : v == null ? null : String(v);
const omit = (o, keys) => { const r = Object.assign({}, o); keys.forEach(k => delete r[k]); return r; };
const json = v => JSON.stringify(v == null ? {} : v);
const str = (v, n) => v == null ? null : String(v).slice(0, n || 200);

/* ---------- document <-> rows ---------- */
const USER_COLS = ['id', 'role', 'name', 'email', 'admin', 'familyCode', 'childIds'].concat(Auth.SECRET_FIELDS);
function userFromRow(r, kids) {
  const u = Object.assign({}, r.data || {}, {id: r.id, role: r.role, name: r.name});
  if (r.email) u.email = r.email;
  if (r.is_admin) u.admin = true;
  if (r.family_code) u.familyCode = r.family_code;
  if (r.role === 'parent') u.childIds = kids || [];
  return u;
}
const classFromRow = (r, ids) => Object.assign({}, r.data || {}, {id: r.id, name: r.name, grade: r.grade, teacherId: r.teacher_id, joinCode: r.join_code, studentIds: ids || []});
const asgFromRow = r => Object.assign({}, r.data || {}, {id: r.id, classId: r.classroom_id}, r.ref_id != null ? {refId: r.ref_id} : {});
const attemptFromRow = r => Object.assign({}, r.data || {}, {id: r.id, studentId: r.student_id}, r.assignment_id != null ? {assignmentId: r.assignment_id} : {});
const msgFromRow = r => Object.assign({}, r.data || {}, {id: r.id}, r.from_id != null ? {from: r.from_id} : {}, r.to_id != null ? {to: r.to_id} : {});
const quizFromRow = r => Object.assign({}, r.data || {}, {id: r.id}, r.created_by != null ? {createdBy: r.created_by} : {});

async function loadDoc(q) {
  const [meta, users, kids, classes, members, asg, att, msg, cq, ps, created] = await Promise.all([
    q('SELECT rev FROM school_meta WHERE id = 1'),
    q('SELECT * FROM users ORDER BY created_at, id'),
    q('SELECT parent_id, student_id FROM parent_student_relationships ORDER BY parent_id, position'),
    q('SELECT * FROM classrooms ORDER BY created_at, id'),
    q('SELECT classroom_id, student_id FROM classroom_memberships ORDER BY classroom_id, position'),
    q('SELECT * FROM assignments ORDER BY created_at, id'),
    q('SELECT * FROM quiz_attempts ORDER BY created_at, id'),
    q('SELECT * FROM messages ORDER BY created_at, id'),
    q('SELECT * FROM custom_quizzes ORDER BY created_at, id'),
    q('SELECT assignment_id, student_id, score FROM paper_scores'),
    q("SELECT value FROM settings WHERE key = 'doc_created'"),
  ]);
  const rev = meta.length ? Number(meta[0].rev) : 0;
  if (!users.length && !classes.length) return {rev, doc: null};
  const kidMap = new Map(), memMap = new Map();
  kids.forEach(r => { if (!kidMap.has(r.parent_id)) kidMap.set(r.parent_id, []); kidMap.get(r.parent_id).push(r.student_id); });
  members.forEach(r => { if (!memMap.has(r.classroom_id)) memMap.set(r.classroom_id, []); memMap.get(r.classroom_id).push(r.student_id); });
  const paperScores = {};
  ps.forEach(r => { paperScores[r.assignment_id + '|' + r.student_id] = Number(r.score); });
  return {rev, doc: {version: 1, created: created.length ? created[0].value : new Date(0).toISOString(),
    users: users.map(r => userFromRow(r, kidMap.get(r.id))),
    classes: classes.map(r => classFromRow(r, memMap.get(r.id))),
    assignments: asg.map(asgFromRow), attempts: att.map(attemptFromRow), messages: msg.map(msgFromRow), customQuizzes: cq.map(quizFromRow), paperScores}};
}

// Write every record that differs between two documents (FK order for upserts, reverse for deletes).
async function writeDiff(q, before, after) {
  const b = before || {users: [], classes: [], assignments: [], attempts: [], messages: [], customQuizzes: [], paperScores: {}};
  const changed = (coll) => {
    const old = new Map((b[coll] || []).map(r => [r.id, JSON.stringify(r)]));
    const now = new Map((after[coll] || []).filter(r => r && r.id).map(r => [r.id, r]));
    return {put: [...now.values()].filter(r => old.get(r.id) !== JSON.stringify(r)), del: [...old.keys()].filter(id => !now.has(id))};
  };
  const userIds = new Set((after.users || []).map(u => u.id)), classIds = new Set((after.classes || []).map(c => c.id));
  const U = changed('users'), C = changed('classes'), A = changed('assignments'), T = changed('attempts'), M = changed('messages'), Q = changed('customQuizzes');
  for (const id of T.del) await q('DELETE FROM quiz_attempts WHERE id = $1', [id]);
  for (const id of A.del) await q('DELETE FROM assignments WHERE id = $1', [id]);
  for (const id of C.del) await q('DELETE FROM classrooms WHERE id = $1', [id]);
  for (const id of M.del) await q('DELETE FROM messages WHERE id = $1', [id]);
  for (const id of Q.del) await q('DELETE FROM custom_quizzes WHERE id = $1', [id]);
  for (const id of U.del) await q('DELETE FROM users WHERE id = $1', [id]);
  for (const u of U.put) {
    if (!['teacher', 'student', 'parent'].includes(u.role)) continue;
    await q(`INSERT INTO users (id, role, is_admin, name, email, family_code, data) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
      ON CONFLICT (id) DO UPDATE SET role = EXCLUDED.role, is_admin = EXCLUDED.is_admin, name = EXCLUDED.name, email = EXCLUDED.email,
      family_code = EXCLUDED.family_code, data = EXCLUDED.data, updated_at = now()`,
    [u.id, u.role, u.role === 'teacher' && !!u.admin, str(u.name, 120) || '', u.email ? str(u.email, 200) : null, u.familyCode ? str(u.familyCode, 12) : null, json(omit(u, USER_COLS))]);
  }
  for (const u of U.put.filter(u => u.role === 'parent')) {
    await q('DELETE FROM parent_student_relationships WHERE parent_id = $1', [u.id]);
    const kids = [...new Set(u.childIds || [])].filter(id => userIds.has(id));
    for (let i = 0; i < kids.length; i++) await q('INSERT INTO parent_student_relationships (parent_id, student_id, position) VALUES ($1, $2, $3)', [u.id, kids[i], i]);
  }
  for (const c of C.put) {
    await q(`INSERT INTO classrooms (id, teacher_id, name, grade, join_code, data) VALUES ($1, $2, $3, $4, $5, $6::jsonb)
      ON CONFLICT (id) DO UPDATE SET teacher_id = EXCLUDED.teacher_id, name = EXCLUDED.name, grade = EXCLUDED.grade, join_code = EXCLUDED.join_code, data = EXCLUDED.data, updated_at = now()`,
    [c.id, userIds.has(c.teacherId) ? c.teacherId : null, str(c.name, 120) || '', c.grade == null ? null : str(c.grade, 40), c.joinCode ? str(c.joinCode, 12) : null, json(omit(c, ['id', 'name', 'grade', 'teacherId', 'joinCode', 'studentIds']))]);
    await q('DELETE FROM classroom_memberships WHERE classroom_id = $1', [c.id]);
    const ids = [...new Set(c.studentIds || [])].filter(id => userIds.has(id));
    for (let i = 0; i < ids.length; i++) await q('INSERT INTO classroom_memberships (classroom_id, student_id, position) VALUES ($1, $2, $3)', [c.id, ids[i], i]);
  }
  for (const a of A.put.filter(a => classIds.has(a.classId))) {
    await q(`INSERT INTO assignments (id, classroom_id, ref_id, data) VALUES ($1, $2, $3, $4::jsonb)
      ON CONFLICT (id) DO UPDATE SET classroom_id = EXCLUDED.classroom_id, ref_id = EXCLUDED.ref_id, data = EXCLUDED.data, updated_at = now()`,
    [a.id, a.classId, a.refId == null ? null : str(a.refId, 120), json(omit(a, ['id', 'classId', 'refId']))]);
  }
  for (const t of T.put.filter(t => userIds.has(t.studentId))) {
    await q(`INSERT INTO quiz_attempts (id, student_id, assignment_id, data) VALUES ($1, $2, $3, $4::jsonb)
      ON CONFLICT (id) DO UPDATE SET student_id = EXCLUDED.student_id, assignment_id = EXCLUDED.assignment_id, data = EXCLUDED.data, updated_at = now()`,
    [t.id, t.studentId, t.assignmentId == null ? null : str(t.assignmentId, 64), json(omit(t, ['id', 'studentId', 'assignmentId']))]);
  }
  for (const m of M.put) {
    await q(`INSERT INTO messages (id, from_id, to_id, data) VALUES ($1, $2, $3, $4::jsonb)
      ON CONFLICT (id) DO UPDATE SET from_id = EXCLUDED.from_id, to_id = EXCLUDED.to_id, data = EXCLUDED.data, updated_at = now()`,
    [m.id, m.from == null ? null : str(m.from, 64), m.to == null ? null : str(m.to, 64), json(omit(m, ['id', 'from', 'to']))]);
  }
  for (const x of Q.put) {
    await q(`INSERT INTO custom_quizzes (id, created_by, data) VALUES ($1, $2, $3::jsonb)
      ON CONFLICT (id) DO UPDATE SET created_by = EXCLUDED.created_by, data = EXCLUDED.data, updated_at = now()`,
    [x.id, x.createdBy == null ? null : str(x.createdBy, 64), json(omit(x, ['id', 'createdBy']))]);
  }
  const oldPs = b.paperScores || {}, newPs = after.paperScores || {};
  for (const k of Object.keys(oldPs)) if (!(k in newPs)) { const [aid, sid] = k.split('|'); await q('DELETE FROM paper_scores WHERE assignment_id = $1 AND student_id = $2', [aid, sid]); }
  for (const [k, v] of Object.entries(newPs)) {
    if (oldPs[k] === v || typeof v !== 'number' || v < 0 || v > 100) continue;
    const [aid, sid] = k.split('|');
    if (!aid || !sid) continue;
    await q(`INSERT INTO paper_scores (assignment_id, student_id, score) VALUES ($1, $2, $3)
      ON CONFLICT (assignment_id, student_id) DO UPDATE SET score = EXCLUDED.score, updated_at = now()`, [aid, sid, v]);
  }
  return {users: U.put.length + U.del.length, classes: C.put.length + C.del.length, assignments: A.put.length + A.del.length, attempts: T.put.length + T.del.length};
}

/* ---------- the store used by the cloud API ---------- */
function createSchoolStore(db, opts = {}) {
  const secretKey = opts.sessionSecret || process.env.SESSION_SECRET;
  if (!secretKey || secretKey.length < 32) throw new Error('SESSION_SECRET must be set (at least 32 characters)');
  const TTL = opts.sessionTtlMs || Auth.TTL;
  const sha = t => crypto.createHash('sha256').update(String(t)).digest('hex');
  const hmac = t => crypto.createHmac('sha256', secretKey).update(String(t)).digest('base64url');

  const audit = (q, actor, action, target, detail) => q('INSERT INTO audit_events (actor_id, action, target, detail) VALUES ($1, $2, $3, $4::jsonb)', [actor || null, action, target || null, json(detail)]);

  return {
    db, audit: (...a) => audit(db.q, ...a),
    loadDoc: () => loadDoc(db.q),
    async rev() { const r = await db.q('SELECT rev FROM school_meta WHERE id = 1'); return r.length ? Number(r[0].rev) : 0; },
    async userById(id) { const r = await db.q('SELECT * FROM users WHERE id = $1', [id]); if (!r.length) return null; const kids = r[0].role === 'parent' ? (await db.q('SELECT student_id FROM parent_student_relationships WHERE parent_id = $1 ORDER BY position', [id])).map(x => x.student_id) : undefined; return userFromRow(r[0], kids); },

    // Apply a client's ops batch: filter by role, store new PIN/password hashes, write changed rows, bump rev.
    async applyOps(me, ops) {
      const hashed = [];
      return db.tx(async q => {
        await q('SELECT rev FROM school_meta WHERE id = 1 FOR UPDATE');
        const {rev, doc} = await loadDoc(q);
        const r = Auth.filterOps(doc, me, ops);
        let next = rev;
        if (r.ops.length) {
          const after = Core.apply(clone(doc), r.ops);
          await writeDiff(q, doc, after);
          next = rev + 1;
          await q('UPDATE school_meta SET rev = $1, updated_at = now() WHERE id = 1', [next]);
        }
        for (const [uid, sec] of r.secrets) {
          const exists = await q('SELECT 1 FROM users WHERE id = $1', [uid]);
          if (!exists.length) continue;
          const h = await Auth.hash(sec);
          await q(`INSERT INTO user_secrets (user_id, salt, hash, must_change) VALUES ($1, $2, $3, false)
            ON CONFLICT (user_id) DO UPDATE SET salt = EXCLUDED.salt, hash = EXCLUDED.hash, must_change = false, updated_at = now()`, [uid, h.s, h.h]);
          await q('UPDATE sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL', [uid]);
          hashed.push(uid);
        }
        if (r.ops.length) await audit(q, me.id, 'school.ops', null, {applied: r.ops.length, rejected: r.rejected});
        return {rev: next, rejected: r.rejected};
      });
    },
    // Create a user (sign-up/join) with a hashed secret, optionally adding them to a class — one transaction.
    async createUser(user, secret, {classId, mustChange} = {}) {
      const h = await Auth.hash(secret);
      return db.tx(async q => {
        await q('SELECT rev FROM school_meta WHERE id = 1 FOR UPDATE');
        const {rev, doc} = await loadDoc(q);
        const after = clone(doc) || {version: 1, created: new Date().toISOString(), users: [], classes: [], assignments: [], attempts: [], messages: [], customQuizzes: [], paperScores: {}};
        if (!doc) await q(`INSERT INTO settings (key, value) VALUES ('doc_created', $1) ON CONFLICT (key) DO NOTHING`, [after.created]);
        after.users.push(user);
        if (classId) { const c = after.classes.find(x => x.id === classId); if (!c) throw new Error('class missing'); c.studentIds = (c.studentIds || []).concat([user.id]); }
        await writeDiff(q, doc, after);
        await q('INSERT INTO user_secrets (user_id, salt, hash, must_change) VALUES ($1, $2, $3, $4)', [user.id, h.s, h.h, !!mustChange]);
        await q('UPDATE school_meta SET rev = $1, updated_at = now() WHERE id = 1', [rev + 1]);
        await audit(q, user.id, 'user.create', user.id, {role: user.role});
        return user;
      });
    },
    async linkChild(parentId, studentId) {
      return db.tx(async q => {
        await q('SELECT rev FROM school_meta WHERE id = 1 FOR UPDATE');
        const n = (await q('SELECT count(*)::int AS n FROM parent_student_relationships WHERE parent_id = $1', [parentId]))[0].n;
        await q('INSERT INTO parent_student_relationships (parent_id, student_id, position) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [parentId, studentId, n]);
        await q('UPDATE school_meta SET rev = rev + 1, updated_at = now() WHERE id = 1');
        await audit(q, parentId, 'parent.link', studentId, {});
      });
    },

    /* secrets */
    async secret(uid) { const r = await db.q('SELECT salt, hash, must_change FROM user_secrets WHERE user_id = $1', [uid]); return r.length ? {s: r[0].salt, h: r[0].hash, mustChange: r[0].must_change} : null; },
    async setSecret(uid, secret, mustChange) {
      const h = await Auth.hash(secret);
      await db.q(`INSERT INTO user_secrets (user_id, salt, hash, must_change) VALUES ($1, $2, $3, $4)
        ON CONFLICT (user_id) DO UPDATE SET salt = EXCLUDED.salt, hash = EXCLUDED.hash, must_change = EXCLUDED.must_change, updated_at = now()`, [uid, h.s, h.h, !!mustChange]);
    },

    /* sessions: random token in an HttpOnly cookie; only its hash is stored */
    async newSession(uid) {
      const tok = crypto.randomBytes(32).toString('base64url');
      await db.q('INSERT INTO sessions (id_hash, user_id, expires_at) VALUES ($1, $2, $3)', [sha(tok), uid, new Date(Date.now() + TTL)]);
      return {token: tok, csrf: hmac(sha(tok))};
    },
    async session(tok) {
      if (typeof tok !== 'string' || tok.length < 20 || tok.length > 100) return null;
      const k = sha(tok), r = await db.q('SELECT user_id, expires_at, last_seen, revoked_at FROM sessions WHERE id_hash = $1', [k]);
      if (!r.length || r[0].revoked_at || new Date(r[0].expires_at).getTime() < Date.now()) return null;
      if (Date.now() - new Date(r[0].last_seen).getTime() > 60e3) await db.q('UPDATE sessions SET last_seen = now(), expires_at = $2 WHERE id_hash = $1', [k, new Date(Date.now() + TTL)]);
      return {uid: r[0].user_id, key: k, csrf: hmac(k)};
    },
    csrfOk(sessionKey, given) {
      if (typeof given !== 'string' || !sessionKey) return false;
      const want = Buffer.from(hmac(sessionKey)), got = Buffer.from(given);
      return want.length === got.length && crypto.timingSafeEqual(want, got);
    },
    async endSession(tok) { if (tok) await db.q('UPDATE sessions SET revoked_at = now() WHERE id_hash = $1', [sha(tok)]); },
    async endSessionsOf(uid, exceptKey) { await db.q('UPDATE sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL AND id_hash <> $2', [uid, exceptKey || '']); },
    async sweep() { await db.q("DELETE FROM sessions WHERE expires_at < now() - interval '7 days'"); await db.q('DELETE FROM live_keys WHERE expires_at < now()'); },

    /* brute-force protection and throttles (keys are HMAC'd so no raw IP or email is stored) */
    async locked(key) {
      const r = await db.q('SELECT locked_until FROM rate_limits WHERE key = $1', [hmac('rl:' + key)]);
      const until = r.length && r[0].locked_until ? new Date(r[0].locked_until).getTime() : 0;
      return until > Date.now() ? Math.ceil((until - Date.now()) / 1000) : 0;
    },
    async fail(key, limit) {
      limit = limit || 5;
      await db.tx(async q => {
        const k = hmac('rl:' + key);
        const r = await q('SELECT failures FROM rate_limits WHERE key = $1 FOR UPDATE', [k]);
        const n = (r.length ? r[0].failures : 0) + 1;
        const until = n >= limit ? new Date(Date.now() + Math.min(30 * 60e3, 60e3 * Math.pow(2, n - limit))) : null;
        await q(`INSERT INTO rate_limits (key, failures, locked_until) VALUES ($1, $2, $3)
          ON CONFLICT (key) DO UPDATE SET failures = EXCLUDED.failures, locked_until = EXCLUDED.locked_until, updated_at = now()`, [k, n, until]);
      });
    },
    async okKey(key) { await db.q('DELETE FROM rate_limits WHERE key = $1', [hmac('rl:' + key)]); },
    async throttle(key, max, winMs) {
      return db.tx(async q => {
        const k = hmac('th:' + key), now = Date.now();
        const r = await q('SELECT hits FROM rate_limits WHERE key = $1 FOR UPDATE', [k]);
        const hits = (r.length ? r[0].hits : []).filter(t => now - t < winMs).concat([now]).slice(-(max + 1));
        await q(`INSERT INTO rate_limits (key, hits) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO UPDATE SET hits = EXCLUDED.hits, updated_at = now()`, [k, JSON.stringify(hits)]);
        return hits.length > max;
      });
    },

    /* live-game keys */
    async kvList(prefix) {
      const r = await db.q("SELECT k, v FROM live_keys WHERE expires_at > now() AND left(k, length($1)) = $1", [String(prefix || '')]);
      const out = {}; r.forEach(x => { out[x.k] = x.v; }); return out;
    },
    async kvSet(k, v) {
      if (v == null) return db.q('DELETE FROM live_keys WHERE k = $1', [k]);
      return db.q(`INSERT INTO live_keys (k, v, expires_at) VALUES ($1, $2, now() + interval '6 hours')
        ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v, expires_at = EXCLUDED.expires_at`, [k, v]);
    },

    /* lesson progress (own records only) */
    async progress(uid) {
      const r = await db.q('SELECT lesson_id, state, updated_at FROM lesson_progress WHERE user_id = $1', [uid]);
      const out = {}; r.forEach(x => { out[x.lesson_id] = {state: x.state, updatedAt: iso(x.updated_at)}; }); return out;
    },
    async saveProgress(uid, lessonId, state) {
      const r = await db.q(`INSERT INTO lesson_progress (user_id, lesson_id, state) VALUES ($1, $2, $3::jsonb)
        ON CONFLICT (user_id, lesson_id) DO UPDATE SET state = EXCLUDED.state, updated_at = now() RETURNING updated_at`, [uid, lessonId, JSON.stringify(state)]);
      return iso(r[0].updated_at);
    },

    /* teacher setup key: env in the cloud; generated once and kept in settings for local development */
    async setupKey() {
      if (process.env.TEACHER_SETUP_KEY) return String(process.env.TEACHER_SETUP_KEY).trim().toUpperCase();
      const r = await db.q("SELECT value FROM settings WHERE key = 'teacher_setup_key'");
      if (r.length) return r[0].value;
      const k = Array.from(crypto.randomBytes(8)).map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
      await db.q("INSERT INTO settings (key, value) VALUES ('teacher_setup_key', $1) ON CONFLICT (key) DO NOTHING", [k]);
      return (await db.q("SELECT value FROM settings WHERE key = 'teacher_setup_key'"))[0].value;
    },
  };
}

module.exports = {createSchoolStore, loadDoc, writeDiff, userFromRow};
