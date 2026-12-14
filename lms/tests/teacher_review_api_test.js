// Teacher review of Pre-K draw-or-tell answers: server-side authorization (401/403), cross-student
// isolation, status workflow, private notes vs. student feedback, and no answer/registry leaks.
// Runs from the repository root with temporary data; needs the generated private registries.
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const {spawn} = require('child_process');
const W = require('../server/interactive-worksheets');

if (!fs.existsSync('lms/server/private-data/answer-keys/registry.json') || !fs.existsSync('lms/server/private-data/answer-keys/pre-k-elar-worksheets.json')) {
  console.log('SKIP teacher review API (run generate-public-curriculum.js and build-prek-elar-worksheets.js first)'); process.exit(0);
}
// A small school: teacher A (class with s1, s2), teacher B (class with s3), an admin teacher, a parent of s1.
const users = [
  {id: 'tA', role: 'teacher', name: 'Ms. A'}, {id: 'tB', role: 'teacher', name: 'Mr. B'}, {id: 'tAdmin', role: 'teacher', name: 'Admin', admin: true},
  {id: 's1', role: 'student', name: 'Ana'}, {id: 's2', role: 'student', name: 'Ben'}, {id: 's3', role: 'student', name: 'Cy'}, {id: 'p1', role: 'parent', name: 'Parent', childIds: ['s1']}];
const classes = [{id: 'cA', teacherId: 'tA', studentIds: ['s1', 's2']}, {id: 'cB', teacherId: 'tB', studentIds: ['s3']}];
const opts = {
  canReview: (me, sid) => !!(me && me.role === 'teacher' && users.some(u => u.id === sid && u.role === 'student') && (me.admin || classes.some(c => c.teacherId === me.id && c.studentIds.includes(sid)))),
  userName: id => (users.find(u => u.id === id) || {}).name || ''};
const as = id => users.find(u => u.id === id);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xa-review-'));
let api = W.create(dir, opts);
// Like a real HTTP request, the body can be read only once.
const call = (me, p, method, query, body) => {
  let used = false;
  return api.handle(p, method, me, new URL('http://x' + p + (query ? '?' + query : '')), async () => { if (used) throw new Error('request body read twice: ' + p); used = true; return body || {}; });
};
const sheets = W.load();
const secrets = [];
for (const id of Object.keys(sheets)) for (const it of sheets[id].items) if (it.answer && String(it.answer).length > 2) secrets.push(String(it.answer));
const reg = JSON.parse(fs.readFileSync('lms/server/private-data/answer-keys/registry.json', 'utf8'));
Object.values(reg.lessons).forEach(r => (r.worksheet || []).forEach(x => ['explanation', 'teacherGuidance'].forEach(f => { if (x.fields[f]) secrets.push(x.fields[f]); })));
JSON.parse(fs.readFileSync('lms/server/private-data/answer-keys/pre-k-elar-worksheets.json', 'utf8')).lessons &&
  Object.values(JSON.parse(fs.readFileSync('lms/server/private-data/answer-keys/pre-k-elar-worksheets.json', 'utf8')).lessons).forEach(r => (r.worksheet || []).forEach(x => { if (x.fields.teacherGuidance) secrets.push(x.fields.teacherGuidance); }));
// Scan everything except what a teacher is meant to see (prompts, titles, names, the learner's own work):
// long protected text (explanations, guidance) as substrings, short answers as whole words.
const VISIBLE = new Set(['prompt', 'lessonTitle', 'worksheetTitle', 'studentName', 'response', 'feedback', 'privateNote', 'reviewedBy', 'responseType']);
const noSecrets = (body, label) => {
  const t = JSON.stringify(body, (k, v) => VISIBLE.has(k) ? undefined : v);
  assert.ok(!/teacherGuidance|explanation|"answer"|registry|private-data|[A-Za-z]:\\\\/.test(JSON.stringify(body)), label + ': no answer fields, registry or paths');
  secrets.forEach(s => {
    const hit = s.length > 25 ? JSON.stringify(body).includes(s) : new RegExp('(^|[^A-Za-z0-9])' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^A-Za-z0-9]|$)').test(t);
    assert.ok(!hit, label + ': no protected answer or guidance text (found: ' + s + ')');
  });
};

(async () => {
  // Students submit: s1 Science 1 (5 review), s2 ELAR 10 (3 review), s3 Math 4 (1 review).
  const stroke = [[[10, 10], [50, 40], [80, 70]]];
  const submit = async (sid, lessonId, answers, sketches) => { const r = await call(as(sid), '/api/worksheet/submit', 'POST', '', {lessonId, answers, sketches}); assert.strictEqual(r.code, 200, sid + ' submits ' + lessonId); return r.body.submitted; };
  await submit('s1', 'pre-k-science-lesson-1', ['Bell sounds go to ears', '✏️ Drawing', 'Nose', '✏️ Drawing', 'Look and touch gently'], [stroke, stroke, [], stroke, []]);
  const elarQs = sheets['pre-k-elar-lesson-10'].items;
  await submit('s2', 'pre-k-elar-lesson-10', elarQs.map((it, i) => it.review ? (i === 3 ? '✏️ Drawing' : 'My family') : 'x'), elarQs.map((it, i) => it.review ? stroke : []));
  const m4 = sheets['pre-k-math-lesson-4'].items;
  await submit('s3', 'pre-k-math-lesson-4', m4.map(() => 'On'), m4.map(() => stroke));

  // Authorization: only teachers; each teacher sees only their own students (admin sees all).
  for (const who of ['s1', 'p1']) for (const [p, m] of [['/api/worksheet/reviews', 'GET'], ['/api/worksheet/review', 'GET'], ['/api/worksheet/review', 'POST']]) {
    const r = await call(as(who), p, m, 'id=x', {id: 'x', status: 'reviewed'});
    assert.strictEqual(r.code, 403, as(who).role + ' gets 403 on ' + m + ' ' + p);
  }
  const qA = (await call(as('tA'), '/api/worksheet/reviews', 'GET')).body, qB = (await call(as('tB'), '/api/worksheet/reviews', 'GET')).body, qAdmin = (await call(as('tAdmin'), '/api/worksheet/reviews', 'GET')).body;
  assert.ok(qA.items.length === 8 && qA.items.every(x => ['s1', 's2'].includes(x.studentId)), 'teacher A sees the 8 answers from Ana and Ben only');
  assert.ok(qB.items.length === 1 && qB.items[0].studentId === 's3' && qB.items[0].subject === 'math', 'teacher B sees only Cy’s Math drawing');
  assert.strictEqual(qAdmin.items.length, 9, 'admin teacher sees every class');
  assert.deepStrictEqual(qA.counts, {pending: 8, reviewed: 0, 'needs-follow-up': 0}, 'everything starts pending');
  const one = qA.items[0];
  ['studentName', 'subject', 'lessonTitle', 'worksheetTitle', 'prompt', 'submittedAt', 'status', 'responseType'].forEach(k => assert.ok(one[k], 'queue item has ' + k));
  assert.ok(new Set(qA.items.map(x => x.subject)).size === 2 && qA.items.some(x => x.subject === 'elar') && qA.items.some(x => x.subject === 'science'), 'queue covers ELAR and Science');
  noSecrets(qA, 'queue'); noSecrets(qAdmin, 'admin queue');

  // Cross-student: teacher B cannot open, save or guess teacher A's students' work.
  const anaItem = qA.items.find(x => x.studentId === 's1');
  assert.strictEqual((await call(as('tB'), '/api/worksheet/review', 'GET', 'id=' + anaItem.id)).code, 403, 'teacher B cannot open Ana’s answer');
  assert.strictEqual((await call(as('tB'), '/api/worksheet/review', 'POST', '', {id: anaItem.id, status: 'reviewed'})).code, 403, 'teacher B cannot review Ana’s answer');
  assert.strictEqual((await call(as('tA'), '/api/worksheet/review', 'GET', 'id=not-an-id%3C%3E')).code, 400, 'malformed id rejected');
  const forged = Buffer.from(['s3', 'pre-k-math-lesson-4', 'nope', '9'].join('\n')).toString('base64url');
  assert.strictEqual((await call(as('tA'), '/api/worksheet/review', 'GET', 'id=' + forged)).code, 403, 'forged id for another class rejected');
  const autoItem = Buffer.from(['s3', 'pre-k-math-lesson-4', qB.items[0].submittedAt, '0'].join('\n')).toString('base64url');
  assert.strictEqual((await call(as('tB'), '/api/worksheet/review', 'GET', 'id=' + autoItem)).code, 404, 'auto-graded answers are not reviewable');

  // Review detail: only the learner's work and the question context.
  const detail = (await call(as('tA'), '/api/worksheet/review', 'GET', 'id=' + anaItem.id)).body.item;
  assert.ok(detail.prompt && detail.lessonTitle && detail.submittedAt && Array.isArray(detail.response.drawing), 'detail has prompt, lesson, time and drawing');
  noSecrets(detail, 'detail');
  const drawn = qA.items.find(x => x.studentId === 's1' && x.question === 2);
  const drawnDetail = (await call(as('tA'), '/api/worksheet/review', 'GET', 'id=' + drawn.id)).body.item;
  assert.ok(drawnDetail.response.note === '' && drawnDetail.response.drawing.length === 1 && drawnDetail.response.drawing[0].length === 3, 'drawing-only answer: strokes, no note');

  // Workflow: pending -> reviewed -> pending, pending -> needs follow-up; notes are cleaned.
  const save = (who, id, status, privateNote, feedback) => call(as(who), '/api/worksheet/review', 'POST', '', {id, status, privateNote, feedback});
  assert.strictEqual((await save('tA', anaItem.id, 'great', '', '')).code, 400, 'unknown status rejected');
  assert.strictEqual((await save('tA', anaItem.id, 'reviewed', {x: 1}, '')).code, 400, 'non-text note rejected');
  let r = await save('tA', anaItem.id, 'reviewed', 'Check ears next week\u0007', '  Great listening!\u0000  ' + 'x'.repeat(600));
  assert.strictEqual(r.code, 200, 'pending -> reviewed');
  let d = (await call(as('tA'), '/api/worksheet/review', 'GET', 'id=' + anaItem.id)).body.item.review;
  assert.ok(d.status === 'reviewed' && d.privateNote === 'Check ears next week' && d.feedback.startsWith('Great listening!  x') && d.feedback.length === 500 && !/[\u0000-\u0009\u000b-\u001f]/.test(d.feedback + d.privateNote) && d.reviewedBy === 'Ms. A', 'notes cleaned and limited');
  r = await save('tA', anaItem.id, 'pending', d.privateNote, d.feedback);
  assert.strictEqual((await call(as('tA'), '/api/worksheet/review', 'GET', 'id=' + anaItem.id)).body.item.review.status, 'pending', 'reviewed -> pending');
  await save('tA', anaItem.id, 'reviewed', 'Private: hearing check', 'Great listening, Ana!');
  await save('tA', drawn.id, 'needs-follow-up', 'Private: redo together', 'Let’s draw it again together.');
  const benItem = qA.items.find(x => x.studentId === 's2');
  await save('tA', benItem.id, 'reviewed', 'Private: Ben note', 'Nice family picture, Ben!');
  const counts = (await call(as('tA'), '/api/worksheet/reviews', 'GET')).body.counts;
  assert.deepStrictEqual(counts, {pending: 5, reviewed: 2, 'needs-follow-up': 1}, 'counts follow the workflow');

  // Students: own feedback and status only; never the private note; never another student's review.
  const ana = (await call(as('s1'), '/api/worksheet', 'GET', 'lessonId=pre-k-science-lesson-1')).body.submitted;
  assert.ok(ana.reviews[0].status === 'reviewed' && ana.reviews[0].feedback === 'Great listening, Ana!' && ana.reviews[1].status === 'needs-follow-up' && ana.reviews[2].status === 'pending' && ana.reviews[2].feedback === '', 'Ana sees her statuses and feedback');
  const anaText = JSON.stringify(ana);
  assert.ok(!/Private|privateNote|reviewerId|Ben/.test(anaText), 'Ana never sees private notes, reviewer IDs or Ben’s review');
  const anaOther = (await call(as('s1'), '/api/worksheet', 'GET', 'lessonId=pre-k-elar-lesson-10')).body;
  assert.strictEqual(anaOther.submitted, null, 'Ana cannot read Ben’s ELAR submission');
  const ben = (await call(as('s2'), '/api/worksheet', 'GET', 'lessonId=pre-k-elar-lesson-10')).body.submitted;
  assert.ok(!/Ana|hearing/.test(JSON.stringify(ben)) && ben.reviews.filter(Boolean).some(x => x.feedback === 'Nice family picture, Ben!'), 'Ben sees only his own feedback');
  assert.ok(ben.results.every((x, i) => elarQs[i].review ? x === null : true), 'teacher review never changes results or scores');

  // Reviews and drawings survive a server restart.
  api = W.create(dir, opts);
  const again = (await call(as('tA'), '/api/worksheet/review', 'GET', 'id=' + drawn.id)).body.item;
  assert.ok(again.review.status === 'needs-follow-up' && again.response.drawing.length === 1, 'review and drawing survive restart');

  // Through the real server: signed-out requests get 401 (no token, bad token).
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'xa-review-srv-')), port = 18800 + Math.floor(Math.random() * 100);
  const srv = spawn(process.execPath, ['lms/server/server.js'], {env: Object.assign({}, process.env, {XP_PORT: String(port), XP_DATA: data}), stdio: 'ignore'});
  try {
    let ok = false; for (let i = 0; i < 40 && !ok; i++) { try { await fetch('http://127.0.0.1:' + port + '/lms/'); ok = true; } catch (_) { await new Promise(res => setTimeout(res, 250)); } }
    for (const [p, m] of [['/api/worksheet/reviews', 'GET'], ['/api/worksheet/review?id=x', 'GET'], ['/api/worksheet/review', 'POST']]) {
      assert.strictEqual((await fetch('http://127.0.0.1:' + port + p, {method: m})).status, 401, 'signed out: 401 on ' + m + ' ' + p);
      assert.strictEqual((await fetch('http://127.0.0.1:' + port + p, {method: m, headers: {Authorization: 'Bearer nope'}})).status, 401, 'bad token: 401 on ' + m + ' ' + p);
    }
  } finally { srv.kill(); }
  fs.rmSync(dir, {recursive: true, force: true}); fs.rmSync(data, {recursive: true, force: true});
  console.log('PASS teacher review API: teachers see only their students (admin all); students/parents 403; signed-out 401; workflow, private notes, student feedback, persistence and no answer leaks');
})().catch(e => { console.error(e); process.exit(1); });
