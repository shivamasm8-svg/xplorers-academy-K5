'use strict';
// Local JSON -> Postgres migration: dry run changes nothing, real import matches source counts, existing password
// hashes keep working, drawings move to private storage, reruns create no duplicates, backup/restore rolls back,
// and plaintext PINs are refused. Synthetic data only.
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const Auth = require('../server/auth.js');
const {createDb, migrate} = require('../server/cloud/db.js');
const {createBlobStore} = require('../server/cloud/blob.js');
const {importLocal, validate} = require('../server/cloud/import-local.js');
const {backup, restore} = require('../server/cloud/backup.js');
const {createWorksheetStore} = require('../server/cloud/worksheet-store.js');
const {loadDoc} = require('../server/cloud/school-store.js');

let passed = 0;
const ok = (c, m) => { assert.ok(c, m); passed++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'xa-mig-'));
const src = path.join(tmp, 'school-data'), blobDir = path.join(tmp, 'blob');
fs.mkdirSync(src);
const files = d => { let n = 0; (function w(x) { if (!fs.existsSync(x)) return; for (const e of fs.readdirSync(x, {withFileTypes: true})) e.isDirectory() ? w(path.join(x, e.name)) : n++; })(d); return n; };

(async () => {
  // A school server's data folder, as it writes it.
  const doc = {version: 1, created: '2026-09-01T08:00:00.000Z', users: [
    {id: 'tAdmin0001', role: 'teacher', name: 'Ms Admin', avatar: '🧑‍🏫', email: 'admin@school.test', admin: true},
    {id: 'sStudent001', role: 'student', name: 'Ava', avatar: '🙂', grade: 'pre-k', xp: 30, streak: 2, lastDay: '2026-11-30', badges: ['star'], familyCode: 'FAMAAA', acc: {}},
    {id: 'sStudent002', role: 'student', name: 'Ben', avatar: '🙂', grade: 'pre-k', xp: 0, streak: 0, lastDay: '', badges: [], familyCode: 'FAMBBB', acc: {}},
    {id: 'pParent0001', role: 'parent', name: 'Ava Parent', avatar: '🧑', childIds: ['sStudent001']}],
  classes: [{id: 'cls1', name: 'Pre-K Room', grade: 'pre-k', teacherId: 'tAdmin0001', joinCode: 'ROOM01', studentIds: ['sStudent001', 'sStudent002']}],
  assignments: [{id: 'asg1', classId: 'cls1', refId: 'pre-k-math-lesson-1', title: 'Counting'}],
  attempts: [{id: 'att1', studentId: 'sStudent001', assignmentId: 'asg1', score: 90}, {id: 'att2', studentId: 'sStudent002', score: 70}],
  messages: [], customQuizzes: [], paperScores: {'asg1|sStudent002': 80}};
  const secrets = {};
  for (const [id, sec] of [['tAdmin0001', 'teacherpass1'], ['sStudent001', '1234'], ['sStudent002', '5678'], ['pParent0001', '4321']]) secrets[id] = await Auth.hash(sec);
  const stroke = [[[5, 5], [60, 60]]];
  const subs = {
    'sStudent001|pre-k-science-lesson-8': {submitted: {answers: ['note', '✏️ Drawing', 'c', 'd', 'e'], sketches: [[], stroke, [], [], []], results: [null, null, null, null, null], correct: null, total: 0, score: null, pendingReview: 5, attempt: 2, at: '2026-11-20T09:00:00.000Z', worksheetVersion: 'pre-k-science-v2'},
      history: [{answers: ['old', 'b', 'c', 'd', 'e'], results: [null, null, null, null, null], correct: null, total: 0, score: null, pendingReview: 5, attempt: 1, at: '2026-11-10T09:00:00.000Z'}]},
    'sStudent002|pre-k-math-lesson-2': {draft: {answers: ['1', '', '', '', '', '', '', '', '', ''], flags: Array(10).fill(false), sketches: Array(10).fill([]), worksheetVersion: 'pre-k-math-v1', updatedAt: '2026-11-25T10:00:00.000Z'}}};
  const reviews = {'sStudent001|pre-k-science-lesson-8|2026-11-20T09:00:00.000Z|1': {status: 'reviewed', privateNote: 'private teacher note', feedback: 'Great sky!', reviewerId: 'tAdmin0001', updatedAt: '2026-11-21T09:00:00.000Z'}};
  fs.writeFileSync(path.join(src, 'school.json'), JSON.stringify({rev: 12, doc}));
  fs.writeFileSync(path.join(src, 'auth.json'), JSON.stringify({setupKey: 'LOCALKEY', secrets, sessions: {abc: {uid: 'tAdmin0001', exp: Date.now() + 1e6}}}));
  fs.writeFileSync(path.join(src, 'worksheet-submissions.json'), JSON.stringify(subs));
  fs.writeFileSync(path.join(src, 'worksheet-reviews.json'), JSON.stringify(reviews));

  const db = createDb({memory: true});
  await migrate(db);
  const blob = createBlobStore({dir: blobDir});
  const n = async t => (await db.q('SELECT count(*)::int AS n FROM ' + t))[0].n;

  // Dry run: counts reported, nothing written, nothing uploaded.
  let r = await importLocal(db, blob, src, {dryRun: true});
  ok(r.dryRun && r.plan.users === 4 && r.plan.worksheetSubmissions === 2 && r.plan.drawings === 1 && r.added.users === 4, 'dry run reports source counts and planned additions');
  ok(await n('users') === 0 && await n('worksheet_submissions') === 0 && await n('audit_events') === 0 && files(blobDir) === 0, 'dry run changes nothing (no rows, no files)');
  ok(!JSON.stringify(r).match(/Ava|note|teacherpass|private teacher/), 'report has counts only (no names, answers, notes or secrets)');

  // Backup before import (the rollback point).
  const before = await backup(db);

  // Real import.
  r = await importLocal(db, blob, src);
  ok(!r.dryRun && r.added.users === 4 && r.added.secrets === 4 && r.added.worksheetSubmissions === 2 && r.added.drawings === 1 && r.added.worksheetReviews === 1 && r.added.worksheetDrafts === 1, 'import adds every record');
  const v = await validate(db, src);
  ok(v.ok, 'imported counts validated against the source');
  ok(await n('classroom_memberships') === 2 && await n('parent_student_relationships') === 1 && await n('quiz_attempts') === 2 && await n('paper_scores') === 1 && await n('sessions') === 0, 'memberships, parent links, attempts and scores imported; sessions not imported');
  const sec = (await db.q('SELECT salt, hash FROM user_secrets WHERE user_id = $1', ['sStudent001']))[0];
  ok(await Auth.verify('1234', {s: sec.salt, h: sec.hash}) && !await Auth.verify('9999', {s: sec.salt, h: sec.hash}), 'existing PIN hash still verifies (hash copied, never weakened)');
  ok(!JSON.stringify(await db.q('SELECT * FROM users')).match(/1234|teacherpass1/), 'no plaintext secret in the users table');
  const {doc: imported} = await loadDoc(db.q);
  ok(imported.users.find(u => u.id === 'sStudent001').xp === 30 && imported.classes[0].studentIds.join() === 'sStudent001,sStudent002' && imported.users.find(u => u.id === 'pParent0001').childIds[0] === 'sStudent001' && imported.users.find(u => u.id === 'tAdmin0001').admin === true, 'document round-trips (fields, class order, parent link, admin flag)');
  const ws = createWorksheetStore(db, blob);
  const rec = await ws.get('sStudent001', 'pre-k-science-lesson-8');
  ok(rec.submitted.attempt === 2 && rec.history.length === 1 && rec.submitted.at === '2026-11-20T09:00:00.000Z', 'current submission and history imported');
  ok(JSON.stringify(await ws.drawing('sStudent001', 'pre-k-science-lesson-8', rec.submitted, 1)) === JSON.stringify(stroke) && files(blobDir) === 1, 'drawing moved to private storage and reads back');
  const rv = await ws.reviews(['sStudent001|pre-k-science-lesson-8|2026-11-20T09:00:00.000Z|1']);
  ok(Object.values(rv)[0].feedback === 'Great sky!' && Object.values(rv)[0].privateNote === 'private teacher note', 'review, private note and feedback imported');
  ok((await ws.get('sStudent002', 'pre-k-math-lesson-2')).draft.answers[0] === '1', 'draft imported');

  // Rerun: no duplicates, nothing overwritten.
  await db.q("UPDATE users SET name = 'Ava (changed in cloud)' WHERE id = 'sStudent001'");
  const counts1 = {};
  for (const t of ['users', 'user_secrets', 'worksheet_submissions', 'worksheet_answers', 'file_assets', 'worksheet_reviews', 'student_feedback', 'quiz_attempts']) counts1[t] = await n(t);
  r = await importLocal(db, blob, src);
  ok(Object.values(r.added).every(x => x === 0), 'rerun adds nothing');
  for (const t of Object.keys(counts1)) ok(await n(t) === counts1[t], 'rerun: ' + t + ' count unchanged');
  ok((await db.q("SELECT name FROM users WHERE id = 'sStudent001'"))[0].name === 'Ava (changed in cloud)' && files(blobDir) === 1, 'rerun never overwrites newer cloud data or re-uploads files');

  // Rollback: restore the pre-import backup.
  await restore(db, before);
  ok(await n('users') === 0 && await n('worksheet_submissions') === 0 && await n('file_assets') === 0, 'restoring the pre-import backup rolls the import back');
  // And a backup taken after import restores it exactly.
  await importLocal(db, blob, src);
  const after = await backup(db);
  await db.q('DELETE FROM quiz_attempts');
  await restore(db, after);
  ok(await n('quiz_attempts') === 2 && (await validate(db, src)).ok, 'backup/restore round trip restores every table');

  // Plaintext secrets in the source are refused.
  const bad = path.join(tmp, 'bad'); fs.mkdirSync(bad);
  fs.writeFileSync(path.join(bad, 'school.json'), JSON.stringify({rev: 1, doc: Object.assign({}, doc, {users: [{id: 'sPlain0001', role: 'student', name: 'X', pin: '1111'}]})}));
  await assert.rejects(importLocal(db, blob, bad, {dryRun: true}), /plain PIN or password/);
  passed++;

  await db.close();
  fs.rmSync(tmp, {recursive: true, force: true});
  console.log('PASS cloud migration: ' + passed + ' checks (dry run, counts-only report, import + validation, hash preservation, drawings to private storage, idempotent rerun, backup/restore rollback, plaintext refused)');
})().catch(e => { console.error('FAIL cloud migration after ' + passed + ' checks:', e && e.message || e); process.exit(1); });
