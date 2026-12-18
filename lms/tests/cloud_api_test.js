'use strict';
// Cloud LMS (Vercel Function code) end to end over HTTP, on embedded Postgres (PGlite) and a private temp folder:
// migrations, sessions (cookie, CSRF, Origin, expiry, revocation, restart), rate limits, role and class isolation,
// forged IDs, SQL-injection and stored-XSS attempts, grading, Teacher Review, private notes, drawings in private
// storage, answer-key authorization, lesson progress and persistence across a server restart.
// Needs the generated private registries (generate-public-curriculum.js, build-prek-elar-worksheets.js).
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');

if (!fs.existsSync('lms/server/private-data/answer-keys/registry.json') || !fs.existsSync('lms/server/private-data/answer-keys/pre-k-elar-worksheets.json')) {
  console.log('SKIP cloud API (run generate-public-curriculum.js and build-prek-elar-worksheets.js first)'); process.exit(0);
}
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'test-session-secret-0123456789abcdefghijklmnop';
delete process.env.TEACHER_SETUP_KEY; delete process.env.DATABASE_URL; delete process.env.BLOB_READ_WRITE_TOKEN;
const {start} = require('../server/cloud/dev-server.js');
const {migrate} = require('../server/cloud/db.js');
const W = require('../server/interactive-worksheets.js');
const sheets = W.load();
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xa-cloud-'));
const PORT = 19000 + Math.floor(Math.random() * 800);
const B = 'http://localhost:' + PORT;
let passed = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); passed++; };

function client() {
  const jar = {};
  let csrf = '';
  const req = async (p, body, o = {}) => {
    const headers = Object.assign({Origin: o.origin === undefined ? B : o.origin}, o.headers || {});
    if (o.origin === null) delete headers.Origin;
    const ck = Object.entries(jar).map(([k, v]) => k + '=' + v).join('; ');
    if (ck) headers.Cookie = ck;
    if (body !== undefined) { headers['Content-Type'] = 'application/json'; if (csrf && o.csrf !== false) headers['X-CSRF-Token'] = o.csrfValue || csrf; }
    const r = await fetch(B + p, {method: body !== undefined ? 'POST' : 'GET', headers, body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined, redirect: 'manual'});
    const sc = r.headers.get('set-cookie');
    if (sc) { const m = /^([^=]+)=([^;]*)/.exec(sc); if (m) { if (m[2]) jar[m[1]] = m[2]; else delete jar[m[1]]; } }
    const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (_) {}
    if (json && json.csrf) csrf = json.csrf;
    return {status: r.status, body: json, text, headers: r.headers, cookie: sc || ''};
  };
  return {req, jar, get csrf() { return csrf; }, set csrf(v) { csrf = v; }};
}

(async () => {
  let srv = await start({port: PORT, dataDir: dir, quiet: true});
  // Migrations: applied once, idempotent on rerun.
  ok((await migrate(srv.db)).length === 0, 'migrations are idempotent (second run applies nothing)');
  const tables = (await srv.db.q("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'")).map(r => r.table_name);
  for (const t of ['users', 'sessions', 'classrooms', 'classroom_memberships', 'parent_student_relationships', 'assignments', 'lesson_progress', 'quiz_attempts', 'worksheet_drafts', 'worksheet_submissions', 'worksheet_answers', 'worksheet_reviews', 'student_feedback', 'file_assets', 'audit_events', 'schema_migrations'])
    ok(tables.includes(t), 'table ' + t + ' exists');

  // Public: health, hello, security headers, no CORS wildcard.
  const anon = client();
  let r = await anon.req('/api/health');
  ok(r.status === 200 && r.body.ok && r.body.db === 'ok', 'health check reports the database');
  r = await anon.req('/api/hello');
  ok(r.body.setup === true, 'empty school asks for setup');
  ok(!r.headers.get('access-control-allow-origin') && r.headers.get('x-frame-options') === 'DENY' && /no-store/.test(r.headers.get('cache-control')) && r.headers.get('x-content-type-options') === 'nosniff', 'API: security headers, no CORS wildcard');
  for (const p of ['/api/doc', '/api/rev', '/api/me', '/api/worksheet/reviews', '/api/progress', '/api/answer-keys']) ok((await anon.req(p)).status === 401, 'signed out: ' + p + ' is 401');
  for (const p of ['/api/index.js', '/api/../lms/server/auth.js', '/api/db.json', '/api/migrations/001_init.sql']) { const x = await anon.req(p); ok(x.status === 404 && !/require\(|module\.exports|CREATE TABLE/.test(x.text), 'file-like API path ' + p + ' is 404, never source'); }

  // First admin uses the bootstrap key; later teacher accounts require admin credentials, not the setup key.
  const key = await srv.app.store.setupKey();
  const t1 = client();
  r = await t1.req('/api/teacher-signup', {setupKey: 'WRONGKEY', name: 'X', email: 'x@test.local', password: 'password123'});
  ok(r.status === 403, 'first teacher creation requires the bootstrap key');
  r = await t1.req('/api/teacher-signup', {setupKey: key, name: 'Ms Admin', email: 'admin@test.local', password: 'password123'});
  ok(r.status === 200 && r.body.user.admin === true && !r.body.token && r.body.csrf, 'first teacher is admin; reply has a CSRF token, no session token');
  ok(/HttpOnly/i.test(r.cookie) && /SameSite=Lax/i.test(r.cookie) && /Path=\//.test(r.cookie) && !/Secure/.test(r.cookie), 'session cookie: HttpOnly, SameSite=Lax, Path=/ (Secure only in production)');
  r = await anon.req('/api/teacher-signup', {name: 'No Admin', email: 'x@test.local', password: 'password123'});
  ok(r.status === 403, 'new teacher creation requires the signed-in school admin');
  r = await t1.req('/api/teacher-signup', {name: 'Dup', email: 'ADMIN@test.local', password: 'password123'});
  ok(r.status === 409 && !/already has an account/.test(r.body.error), 'duplicate email: generic message (does not confirm the account exists)');
  const t2 = client();
  r = await t1.req('/api/teacher-signup', {name: 'Mr Two', email: 'two@test.local', password: 'password456'});
  ok(r.status === 200 && r.body.ok && !r.body.user.admin, 'signed-in admin creates a teacher without re-entering credentials; new teacher is not admin');
  ok((await t1.req('/api/me')).status === 200, 'admin stays signed in after creating another teacher');
  r = await t2.req('/api/login', {kind: 'teacher', email: 'two@test.local', password: 'password456'});
  ok(r.status === 200, 'new teacher can immediately sign in with their credentials');
  const t1id = (await t1.req('/api/me')).body.user.id, t2id = (await t2.req('/api/me')).body.user.id;

  // A correct teacher password works across devices despite stale shared lockouts.
  for (let i = 0; i < 5; i++) await srv.app.store.fail('T:admin@test.local');
  for (let i = 0; i < 15; i++) await srv.app.store.fail('ip:203.0.113.5', 15);
  const teacherOnNewDevice = client();
  r = await teacherOnNewDevice.req('/api/login', {kind: 'teacher', email: 'admin@test.local', password: 'password123'}, {headers: {'X-Real-IP': '203.0.113.5'}});
  ok(r.status === 200 && r.body.user.id === t1id, 'correct teacher password signs in on a new device despite shared account and IP lockouts');
  ok(await srv.app.store.locked('T:admin@test.local') === 0 && await srv.app.store.locked('ip:203.0.113.5') === 0, 'successful teacher sign-in clears stale lockouts');

  // CSRF and Origin on state-changing requests.
  const classA = {id: 'cA' + Date.now().toString(36), name: 'Class A', grade: 'pre-k', teacherId: t1id, joinCode: 'AAAAAA', studentIds: []};
  r = await t1.req('/api/ops', {ops: [{op: 'put', c: 'classes', rec: classA}]}, {csrf: false});
  ok(r.status === 403, 'write without CSRF token is refused');
  r = await t1.req('/api/ops', {ops: [{op: 'put', c: 'classes', rec: classA}]}, {csrfValue: 'forged-token-value'});
  ok(r.status === 403, 'write with a forged CSRF token is refused');
  r = await t1.req('/api/ops', {ops: [{op: 'put', c: 'classes', rec: classA}]}, {origin: 'https://evil.example'});
  ok(r.status === 403, 'write from another Origin is refused');
  r = await t1.req('/api/ops', {ops: [{op: 'put', c: 'classes', rec: classA}]}, {origin: null});
  ok(r.status === 403, 'write with no Origin/Referer is refused');
  r = await t1.req('/api/ops', {ops: [{op: 'put', c: 'classes', rec: classA}]});
  ok(r.status === 200 && r.body.rejected === 0, 'teacher creates a class (ops sync)');
  const classB = {id: 'cB' + Date.now().toString(36), name: 'Class B', grade: 'pre-k', teacherId: t2id, joinCode: 'BBBBBB', studentIds: []};
  ok((await t2.req('/api/ops', {ops: [{op: 'put', c: 'classes', rec: classB}]})).body.rejected === 0, 'second teacher creates their class');
  r = await t2.req('/api/ops', {ops: [{op: 'patch', c: 'classes', id: classA.id, set: {name: 'Hijacked'}}]});
  ok(r.body.rejected === 1, 'teacher cannot change another teacher’s class');

  // Students join with class code + PIN; parent links with family code.
  const s1 = client(), s2 = client(), s3 = client();
  r = await s1.req('/api/join', {code: 'aaaaaa', name: 'Ava', pin: '1111'});
  ok(r.status === 200 && r.body.user.role === 'student', 'student joins class A');
  await s2.req('/api/join', {code: 'AAAAAA', name: 'Ben', pin: '2222'});
  await s3.req('/api/join', {code: 'BBBBBB', name: 'Cy', pin: '3333'});
  const s1id = (await s1.req('/api/me')).body.user.id, s2id = (await s2.req('/api/me')).body.user.id, s3id = (await s3.req('/api/me')).body.user.id;
  const pinHashes = (await srv.db.q('SELECT salt, hash FROM user_secrets')).length;
  const raw = JSON.stringify(await srv.db.q('SELECT * FROM users'));
  ok(pinHashes >= 5 && !/1111|2222|3333|password123/.test(raw), 'PINs and passwords stored only as scrypt hashes');

  // Roles: student/teacher/admin scope of the school document.
  let doc = (await s1.req('/api/doc')).body.doc;
  ok(doc.users.find(u => u.id === s1id).familyCode && !doc.users.some(u => u.id === s3id) && !doc.classes.some(c => c.id === classB.id) && !doc.classes[0].joinCode, 'student sees own class only, no join code, no other class');
  doc = (await t2.req('/api/doc')).body.doc;
  ok(doc.users.some(u => u.id === s3id) && !doc.users.some(u => u.id === s1id), 'teacher sees only students in their classes');
  doc = (await t1.req('/api/doc')).body.doc;
  ok(doc.users.some(u => u.id === s3id) && doc.users.some(u => u.id === s1id), 'admin teacher sees every class (documented admin scope)');
  const fam = doc.users.find(u => u.id === s1id).familyCode;
  ok(!JSON.stringify(doc).match(/"(pin|password|passwordHash|secret|salt|hash)"/), 'document never carries secrets');
  const par = client();
  r = await par.req('/api/parent-join', {familyCode: fam, name: 'Ava Parent', pin: '4444'});
  ok(r.status === 200 && r.body.user.role === 'parent', 'parent links with the family code');
  doc = (await par.req('/api/doc')).body.doc;
  ok(doc.users.some(u => u.id === s1id && u.familyCode) && !doc.users.some(u => u.id === s2id && u.familyCode) && !doc.users.some(u => u.id === s3id), 'parent sees only the linked child');
  const par2 = client();
  await par2.req('/api/parent-join', {familyCode: doc.users.find(u => u.id === s1id).familyCode, name: 'Other', pin: '5555'});
  // Ops isolation: students cannot raise their own role or write for others.
  r = await s1.req('/api/ops', {ops: [{op: 'patch', c: 'users', id: s1id, set: {role: 'teacher', admin: true}}, {op: 'patch', c: 'users', id: s2id, set: {xp: 9999}}, {op: 'put', c: 'attempts', rec: {id: 'att-forged', studentId: s2id, score: 100}}]});
  ok(r.body.rejected === 3, 'student cannot change role, another student, or forge their attempt');
  r = await s1.req('/api/ops', {ops: [{op: 'patch', c: 'users', id: s1id, set: {xp: 40}}, {op: 'put', c: 'attempts', rec: {id: 'att-1', studentId: s1id, ref: 'pre-k-math-lesson-1', score: 80, at: new Date().toISOString()}}]});
  ok(r.body.rejected === 0, 'student saves own XP and quiz attempt');
  ok((await srv.db.q('SELECT count(*)::int AS n FROM quiz_attempts WHERE student_id = $1', [s1id]))[0].n === 1, 'quiz attempt stored in quiz_attempts');

  // SQL injection / stored XSS attempts: stored as plain data, returned as JSON text, never executed.
  r = await anon.req('/api/login', {kind: 'teacher', email: "' OR 1=1; DROP TABLE users; --", password: "' OR '1'='1"});
  ok(r.status === 401, 'SQL-injection login attempt fails');
  r = await anon.req('/api/roster?code=' + encodeURIComponent("AAAAAA' OR '1'='1"));
  ok(r.status === 404, 'SQL-injection class code finds nothing');
  const xss = '<img src=x onerror=alert(1)><script>alert(1)</script>';
  await s1.req('/api/ops', {ops: [{op: 'patch', c: 'users', id: s1id, set: {avatar: xss}}]});
  r = await t1.req('/api/doc');
  ok(r.headers.get('content-type').startsWith('application/json') && r.text.includes('\\u003c') === false && JSON.parse(r.text).doc.users.find(u => u.id === s1id).avatar === xss, 'stored-XSS text round-trips as JSON data (content-type JSON, nothing rendered server-side)');
  ok((await srv.db.q('SELECT count(*)::int AS n FROM users'))[0].n >= 7, 'users table intact after injection attempts');

  // Login, wrong PINs, lockout (shared across Function instances via the database).
  const s1b = client();
  for (let i = 0; i < 5; i++) await s1b.req('/api/login', {kind: 'student', code: 'AAAAAA', userId: s1id, pin: '9999'});
  r = await s1b.req('/api/login', {kind: 'student', code: 'AAAAAA', userId: s1id, pin: '1111'});
  ok(r.status === 429, 'five wrong PINs lock the account temporarily');
  await srv.db.q('DELETE FROM rate_limits');
  r = await anon.req('/api/login', {kind: 'teacher', email: 'nobody@test.local', password: 'whatever123'});
  const r2 = await anon.req('/api/login', {kind: 'teacher', email: 'admin@test.local', password: 'wrongpass1'});
  ok(r.status === 401 && r2.status === 401 && r.body.error === r2.body.error, 'login errors are generic (unknown email = wrong password)');
  await srv.db.q('DELETE FROM rate_limits');

  // Sessions: logout invalidates; revocation; expiry; rotation per login.
  const t1b = client();
  r = await t1b.req('/api/login', {kind: 'teacher', email: 'admin@test.local', password: 'password123'});
  const firstCookie = Object.values(t1b.jar)[0];
  await t1b.req('/api/logout', {});
  ok((await t1b.req('/api/me')).status === 401, 'logout ends the session');
  await t1b.req('/api/login', {kind: 'teacher', email: 'admin@test.local', password: 'password123'});
  ok(Object.values(t1b.jar)[0] !== firstCookie, 'a new session ID is issued at every login');
  const stolen = client(); stolen.jar[Object.keys(t1b.jar)[0]] = firstCookie;
  ok((await stolen.req('/api/me')).status === 401, 'an ended session cookie cannot be replayed');
  await srv.db.q("UPDATE sessions SET expires_at = now() - interval '1 minute' WHERE revoked_at IS NULL AND user_id = $1", [t2id]);
  ok((await t2.req('/api/me')).status === 401, 'expired session is 401');
  await t2.req('/api/login', {kind: 'teacher', email: 'two@test.local', password: 'password456'});
  await srv.db.q('UPDATE sessions SET revoked_at = now() WHERE user_id = $1', [t2id]);
  ok((await t2.req('/api/me')).status === 401, 'server-side revocation is immediate');
  await t2.req('/api/login', {kind: 'teacher', email: 'two@test.local', password: 'password456'});
  ok((await srv.db.q('SELECT count(*)::int AS n FROM sessions WHERE id_hash ~ $1', ['^[a-f0-9]{64}$']))[0].n === (await srv.db.q('SELECT count(*)::int AS n FROM sessions'))[0].n, 'only SHA-256 hashes of session tokens are stored');

  // Lesson progress: own records only, shared across devices.
  r = await s1.req('/api/progress', {lessonId: 'pre-k-math-lesson-1', state: {quizSubmitted: true, keyPointsOpened: true, lastAccessedAt: '2026-12-01T10:00:00.000Z'}});
  ok(r.status === 200, 'progress saved');
  ok((await s1.req('/api/progress', {lessonId: '../../etc', state: {}})).status === 400, 'progress rejects a bad lesson ID');
  const s1phone = client();
  await s1phone.req('/api/login', {kind: 'student', code: 'AAAAAA', userId: s1id, pin: '1111'});
  ok((await s1phone.req('/api/progress')).body.progress['pre-k-math-lesson-1'].state.quizSubmitted === true, 'progress visible on a second device');
  ok(!Object.keys((await s2.req('/api/progress')).body.progress).length, 'another student cannot see it');

  // Worksheets: grading on the server, teacher-review items never marked wrong, nothing private returned.
  const math = sheets['pre-k-math-lesson-2'];
  const mathAnswers = math.items.map((it, i) => i === 0 ? 'definitely-wrong' : String(it.answer));
  r = await s1.req('/api/worksheet/draft', {lessonId: 'pre-k-math-lesson-2', answers: mathAnswers.map(() => ''), flags: []});
  ok(r.status === 200, 'worksheet draft autosaves');
  ok((await s1.req('/api/worksheet?lessonId=pre-k-math-lesson-2')).body.draft, 'draft comes back');
  r = await s1.req('/api/worksheet/submit', {lessonId: 'pre-k-math-lesson-2', answers: mathAnswers});
  ok(r.status === 200 && r.body.submitted.correct === math.items.length - 1 && r.body.submitted.results[0] === false, 'server grades the Math worksheet');
  ok(!/"answer"\s*:|acceptable|teacherGuidance|lookFors|explanation/.test(JSON.stringify(r.body)), 'submission reply has no answer key data');
  const grant={studentId:s1id,lessonId:'pre-k-math-lesson-2'};
  const keyUrl='/api/lesson-key?lessonId='+grant.lessonId;
  ok((await t1.req('/api/lesson-key',grant)).status===409,'submitted worksheet alone cannot unlock keys');
  await s1.req('/api/progress',{lessonId:grant.lessonId,state:{keyPointsOpened:true}});
  ok((await s1.req(keyUrl)).body.locked,'no automatic answer release');
  ok((await s1.req('/api/lesson-key',grant)).status===403,'students cannot release keys');
  ok((await s1.req('/api/progress',{lessonId:'release--'+grant.lessonId,state:{}})).status===400,'release namespace is protected');
  ok((await t2.req('/api/lesson-key',grant)).status===403,'teacher outside class cannot release');
  ok((await t1.req('/api/lesson-key',grant)).body.released,'teacher releases submitted work');
  ok((await s1phone.req(keyUrl)).body.answers.length===math.items.length,'key available on second device');
  ok((await s2.req(keyUrl)).body.locked,'other learner remains locked');
  const sci = sheets['pre-k-science-lesson-8'], stroke = [[[10, 10], [50, 60], [90, 20]]];
  r = await s1.req('/api/worksheet/submit', {lessonId: 'pre-k-science-lesson-8', answers: ['Told a grown-up', '✏️ Drawing', 'c', 'd', 'e'], sketches: [[], stroke, [], [], []]});
  ok(r.status === 200 && r.body.submitted.results.every(x => x === null) && r.body.submitted.score === null && r.body.submitted.pendingReview === 5, 'Science teacher-review activities: no automatic incorrect score');
  const drawingRows = await srv.db.q("SELECT f.id, f.storage_path FROM file_assets f WHERE f.kind = 'drawing' AND owner_user_id = $1", [s1id]);
  ok(drawingRows.length === 1 && /^drawings\/[0-9a-f-]{36}\/strokes\.json$/.test(drawingRows[0].storage_path), 'submitted drawing stored once in private storage under a random path');
  ok(fs.existsSync(path.join(dir, 'private-blob', ...drawingRows[0].storage_path.split('/'))), 'drawing file written to the private store');

  // Teacher Review: class isolation, private note never reaches the student, feedback does.
  r = await t2.req('/api/worksheet/reviews');
  ok(r.status === 200 && !r.body.items.some(x => x.studentId === s1id), 'teacher of another class sees none of this student’s work');
  r = await s1.req('/api/worksheet/reviews');
  ok(r.status === 403, 'student cannot open the teacher review queue');
  r = await par.req('/api/worksheet/reviews');
  ok(r.status === 403, 'parent cannot open the teacher review queue');
  r = await t1.req('/api/worksheet/reviews');
  const item = r.body.items.find(x => x.studentId === s1id && x.question === 2 && x.lessonId === 'pre-k-science-lesson-8');
  ok(item && r.body.counts.pending >= 5, 'admin teacher sees the submission in the queue');
  r = await t1.req('/api/worksheet/review?id=' + encodeURIComponent(item.id));
  ok(r.status === 200 && JSON.stringify(r.body.item.response.drawing) === JSON.stringify(stroke) && r.body.item.prompt === sci.items[1].prompt, 'review detail shows the drawing (read back from private storage) and the prompt');
  const t2fresh = client(); await t2fresh.req('/api/login', {kind: 'teacher', email: 'two@test.local', password: 'password456'});
  ok((await t2fresh.req('/api/worksheet/review?id=' + encodeURIComponent(item.id))).status === 403, 'teacher of another class cannot open the review detail');
  const forged = Buffer.from([s3id, 'pre-k-science-lesson-8', '2026-01-01T00:00:00.000Z', '1'].join('\n')).toString('base64url');
  ok((await t1.req('/api/worksheet/review?id=' + forged)).status === 404, 'forged review ID for a nonexistent submission is 404');
  ok((await t1.req('/api/worksheet/review?id=%27%3BDROP')).status === 400, 'malformed review ID is 400');
  const note = 'PRIVATE-NOTE-' + Date.now(), fb = 'Lovely drawing of the sky!';
  r = await t1.req('/api/worksheet/review', {id: item.id, status: 'reviewed', privateNote: note, feedback: fb});
  ok(r.status === 200, 'teacher saves review status, private note and feedback');
  r = await s1.req('/api/worksheet?lessonId=pre-k-science-lesson-8');
  ok(r.body.submitted.reviews[1].status === 'reviewed' && r.body.submitted.reviews[1].feedback === fb, 'student sees status and feedback');
  ok(!r.text.includes(note) && !JSON.stringify(await par.req('/api/doc')).includes(note), 'private note never reaches the student or parent');
  ok((await srv.db.q('SELECT count(*)::int AS n FROM student_feedback WHERE student_id = $1', [s1id]))[0].n === 1, 'feedback stored in student_feedback');
  ok(!JSON.stringify(await srv.db.q('SELECT detail FROM audit_events')).includes(note) && !JSON.stringify(await srv.db.q('SELECT detail FROM audit_events')).includes('Told a grown-up'), 'audit log has no answers or notes');

  // Protected files: drawings and answer keys only through authorized routes; no raw storage URLs.
  const did = drawingRows[0].id;
  ok((await s1.req('/api/files/' + did)).status === 200, 'student can fetch their own drawing');
  ok((await t1.req('/api/files/' + did)).status === 200, 'their teacher can fetch the drawing');
  ok((await s2.req('/api/files/' + did)).status === 403, 'another student cannot');
  ok((await t2fresh.req('/api/files/' + did)).status === 403, 'teacher of another class cannot');
  ok((await par.req('/api/files/' + did)).status === 403, 'parent cannot (parent policy not approved)');
  ok((await anon.req('/api/files/' + did)).status === 401, 'signed out: 401');
  ok((await t1.req('/api/files/00000000-0000-0000-0000-000000000000')).status === 404 && (await t1.req('/api/files/..%2f..%2fetc')).status === 404, 'unknown or malformed file ID is 404');
  const {newPath, sha256} = require('../server/cloud/blob.js');
  const keyPath = newPath('answer-keys', 'unit1-key.pdf'), keyBuf = Buffer.from('%PDF-1.4 test answer key');
  const blobStore = require('../server/cloud/blob.js').createBlobStore({dir: path.join(dir, 'private-blob')});
  await blobStore.put(keyPath, keyBuf, 'application/pdf');
  const [k] = await srv.db.q("INSERT INTO file_assets (kind, storage_path, content_type, byte_size, sha256, grade, title, original_name) VALUES ('answer-key-pdf', $1, 'application/pdf', $2, $3, 'Pre-K', 'Unit 1', 'unit1.pdf') RETURNING id", [keyPath, keyBuf.length, sha256(keyBuf)]);
  r = await t2fresh.req('/api/answer-keys');
  ok(r.status === 200 && r.body.keys.length === 1 && !/answer-keys\/|storage|blob|http/i.test(JSON.stringify(r.body)), 'teachers list answer keys (no storage paths or URLs)');
  r = await t2fresh.req('/api/files/' + k.id);
  ok(r.status === 200 && r.headers.get('content-type') === 'application/pdf' && /private, no-store/.test(r.headers.get('cache-control')), 'teacher opens an answer key (private, not cached)');
  ok((await s1.req('/api/answer-keys')).status === 403 && (await s1.req('/api/files/' + k.id)).status === 403, 'student cannot list or open answer keys');
  ok((await par.req('/api/files/' + k.id)).status === 403, 'parent cannot open answer keys');
  const st = await fetch(B + '/' + keyPath), st2 = await fetch(B + '/lms/server/data/cloud-dev/private-blob/' + keyPath);
  ok(st.status === 404 && st2.status === 404, 'private storage paths are not served as files');

  // Request limits and transactions.
  r = await s1.req('/api/progress', JSON.stringify({lessonId: 'pre-k-math-lesson-1', state: {x: 'y'.repeat(70000)}}));
  ok(r.status === 413, 'oversized request is refused (413)');
  const before = (await srv.db.q('SELECT rev FROM school_meta'))[0].rev;
  await assert.rejects(srv.db.tx(async q => { await q("UPDATE school_meta SET rev = rev + 100"); await q("INSERT INTO users (id, role) VALUES ('x', 'nope')"); }));
  ok((await srv.db.q('SELECT rev FROM school_meta'))[0].rev === before, 'failed multi-statement write rolls back completely');

  // Restart (new Function instance): sessions, progress, submissions and reviews persist.
  await srv.close();
  srv = await start({port: PORT, dataDir: dir, quiet: true});
  ok((await s1.req('/api/me')).status === 200 && (await t1.req('/api/me')).status === 200, 'sessions survive a server restart');
  r = await s1.req('/api/worksheet?lessonId=pre-k-science-lesson-8');
  ok(r.body.submitted.reviews[1].feedback === fb && r.body.submitted.pendingReview === 5, 'submission and feedback survive the restart');
  ok((await s1phone.req('/api/progress')).body.progress['pre-k-math-lesson-1'], 'progress survives the restart');
  r = await t1.req('/api/worksheet/review?id=' + encodeURIComponent(item.id));
  ok(r.body.item.review.privateNote === note && r.body.item.response.drawing.length === 1, 'private note and drawing survive the restart');
  ok((await s1.req('/api/ops', {ops: [{op: 'patch', c: 'users', id: s1id, set: {xp: 41}}]})).body.rejected === 0, 'CSRF token stays valid after restart (derived from the session)');
  await srv.close();
  fs.rmSync(dir, {recursive: true, force: true});
  console.log('PASS cloud API: ' + passed + ' checks (migrations, cookie sessions, CSRF/Origin, expiry/revocation/restart, rate limits, role/class/parent isolation, admin scope, forged IDs, SQL-injection and XSS attempts, grading, Teacher Review, private notes, feedback, private drawings, answer keys, progress, limits, rollback)');
})().catch(e => { console.error('FAIL cloud API after ' + passed + ' checks:', e && e.message || e); process.exit(1); });
