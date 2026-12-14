// Historical worksheet prompts: every draft and submission keeps what the student saw, and earlier-version
// work is always shown (to students and teachers alike) with its original prompt — never the replacement.
// Runs from the repository root with temporary data; needs the generated private registries.
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const W = require('../server/interactive-worksheets');

if (!fs.existsSync('lms/server/private-data/answer-keys/registry.json') || !fs.existsSync('lms/server/private-data/answer-keys/pre-k-elar-worksheets.json')) {
  console.log('SKIP worksheet history (run generate-public-curriculum.js and build-prek-elar-worksheets.js first)'); process.exit(0);
}
const sheets = W.load();
const SCI = 'pre-k-science-lesson-8', sci = sheets[SCI];
const UNAVAILABLE = 'Original activity prompt unavailable.';
const reg = JSON.parse(fs.readFileSync('lms/server/private-data/answer-keys/registry.json', 'utf8'));
const lookFors = (reg.lessons['pre-k-science--' + SCI].worksheet || []).map(x => x.fields.teacherGuidance).filter(Boolean);
const stroke = [[[10, 10], [60, 40]]];
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xa-hist-'));
// Existing records, written as earlier versions of the app would have stored them (never rewritten by this test).
const records = {
  ['legacy|' + SCI]: {submitted: {answers: ['legacy note', '✏️ Drawing', 'c', 'd', 'e'], sketches: [[], stroke, [], [], []], results: [null, null, null, null, null], correct: null, total: 0, score: null, pendingReview: 5, attempt: 1, at: '2026-11-20T09:00:00.000Z'}},
  ['stored|' + SCI]: {submitted: {answers: ['a', 'b', 'c', 'd', 'e'], results: [null, null, null, null, null], correct: null, total: 0, score: null, pendingReview: 5, attempt: 1, at: '2026-11-21T09:00:00.000Z',
    worksheetVersion: 'pre-k-science-v1', items: [1, 2, 3, 4, 5].map(n => ({id: 'old-' + n, position: n, prompt: 'Stored earlier prompt ' + n, activityType: 'Earlier type'}))}},
  ['ancient|' + SCI]: {submitted: {answers: ['old work', '✏️ Drawing', 'c', 'd', 'e'], sketches: [[], stroke, [], [], []], results: [null, null, null, null, null], correct: null, total: 0, score: null, pendingReview: 5, attempt: 1, at: '2026-11-01T09:00:00.000Z', worksheetVersion: 'pre-k-science-v0'}}};
fs.writeFileSync(path.join(dir, 'worksheet-submissions.json'), JSON.stringify(records));
const before = fs.readFileSync(path.join(dir, 'worksheet-submissions.json'), 'utf8');
const opts = {canReview: me => me.role === 'teacher', userName: id => id};
let api = W.create(dir, opts);
const call = (me, p, m, q, b) => api.handle(p, m, me, new URL('http://x' + p + (q ? '?' + q : '')), async () => b || {});
const student = id => ({id, role: 'student'}), teacher = {id: 't', role: 'teacher'};
const mine = async (id, lessonId) => (await call(student(id), '/api/worksheet', 'GET', 'lessonId=' + lessonId)).body.submitted;
const noPrivate = (obj, label) => { const t = JSON.stringify(obj); assert.ok(!/teacherGuidance|lookFors|rubric|"answer"|explanation|private-data|registry|[A-Za-z]:\\\\/.test(t), label + ': no private fields or paths'); lookFors.forEach(g => assert.ok(!t.includes(g), label + ': no teacher look-fors')); };

(async () => {
  // Current version: current prompts, not historical.
  const r = await call(student('now'), '/api/worksheet/submit', 'POST', '', {lessonId: SCI, answers: ['n1', '✏️ Drawing', 'n3', 'n4', 'n5'], sketches: [[], stroke, [], [], []]});
  assert.strictEqual(r.code, 200, 'current submission accepted');
  let now = await mine('now', SCI);
  assert.ok(!now.historical && now.versionLabel === '' && now.worksheetVersion === 'pre-k-science-v2', 'current submission is current-version');
  assert.deepStrictEqual(now.prompts.map(p => p.prompt), sci.items.map(i => i.prompt), 'current submission shows the current prompts');
  const stored = JSON.parse(fs.readFileSync(path.join(dir, 'worksheet-submissions.json'), 'utf8'))['now|' + SCI].submitted;
  assert.ok(stored.items.length === 5 && stored.items.every((x, i) => x.id === sci.items[i].id && x.position === i + 1 && x.prompt === sci.items[i].prompt && x.activityType), 'submission stores ID, position, prompt and activity type');
  assert.ok(stored.worksheetVersion === 'pre-k-science-v2' && stored.at && stored.answers[0] === 'n1' && stored.sketches[1].length === 1, 'submission stores version, time, response and drawing');
  await call(student('drafty'), '/api/worksheet/draft', 'POST', '', {lessonId: SCI, answers: ['d1', '', '', '', ''], sketches: [stroke, [], [], [], []]});
  const draft = JSON.parse(fs.readFileSync(path.join(dir, 'worksheet-submissions.json'), 'utf8'))['drafty|' + SCI].draft;
  assert.ok(draft.worksheetVersion === 'pre-k-science-v2' && draft.items.length === 5 && draft.items[0].prompt === sci.items[0].prompt && draft.sketches[0].length === 1, 'draft stores version, prompts and drawing');

  // Earlier version without a stored copy: protected historical lookup (the v1 prompts), never the replacement.
  const legacy = await mine('legacy', SCI);
  assert.ok(legacy.historical && legacy.versionLabel === 'Earlier worksheet version: pre-k-science-v1', 'earlier submission is labelled with its version');
  legacy.prompts.forEach((p, i) => {
    assert.ok(p.prompt && p.prompt !== UNAVAILABLE, 'legacy question ' + (i + 1) + ': original prompt recovered');
    assert.notStrictEqual(p.prompt, sci.items[i].prompt, 'legacy question ' + (i + 1) + ': never the replacement prompt');
  });
  assert.ok(legacy.answers[0] === 'legacy note', 'legacy grown-up note intact');

  // Earlier version with a stored copy: exactly what was stored.
  const st = await mine('stored', SCI);
  assert.ok(st.historical && st.prompts.every((p, i) => p.prompt === 'Stored earlier prompt ' + (i + 1) && p.id === 'old-' + (i + 1) && p.activityType === 'Earlier type'), 'stored prompts, IDs and activity types are used as stored');

  // Unknown older version, nothing stored: fail safely, keep the work.
  const anc = await mine('ancient', SCI);
  assert.ok(anc.historical && anc.versionLabel === 'Earlier worksheet version: pre-k-science-v0' && anc.prompts.every(p => p.prompt === UNAVAILABLE), 'unrecoverable prompts show "Original activity prompt unavailable."');
  assert.ok(anc.answers[0] === 'old work' && anc.answers[1] === '✏️ Drawing', 'unrecoverable record still shows the student’s work');

  // Teachers see the same prompt and label as the student, and the drawing.
  const queue = (await call(teacher, '/api/worksheet/reviews', 'GET')).body.items;
  for (const [sid, sub] of [['legacy', legacy], ['stored', st], ['ancient', anc], ['now', now]]) {
    queue.filter(x => x.studentId === sid).forEach(x => {
      assert.strictEqual(x.prompt, sub.prompts[x.question - 1].prompt, sid + ' Q' + x.question + ': teacher and student see the same prompt');
      assert.strictEqual(x.promptLabel, sub.versionLabel, sid + ' Q' + x.question + ': same version label');
    });
  }
  const legacyQ2 = queue.find(x => x.studentId === 'legacy' && x.question === 2);
  const detail = (await call(teacher, '/api/worksheet/review', 'GET', 'id=' + legacyQ2.id)).body.item;
  assert.ok(detail.prompt === legacy.prompts[1].prompt && detail.response.drawing.length === 1 && detail.response.note === '', 'teacher detail: same prompt, drawing intact');
  noPrivate(queue, 'teacher queue'); noPrivate(detail, 'teacher detail'); [now, legacy, st, anc].forEach((x, i) => noPrivate(x, 'student view ' + i));

  // Restart: same versions and prompts; earlier records untouched.
  api = W.create(dir, opts);
  const again = await mine('legacy', SCI);
  assert.strictEqual(JSON.stringify(again.prompts), JSON.stringify(legacy.prompts), 'restart keeps historical prompts');
  assert.strictEqual(JSON.stringify((await mine('now', SCI)).prompts), JSON.stringify(now.prompts), 'restart keeps current prompts');
  const after = JSON.parse(fs.readFileSync(path.join(dir, 'worksheet-submissions.json'), 'utf8'));
  for (const k of Object.keys(records)) assert.deepStrictEqual(after[k], records[k], k + ': existing record not rewritten');

  // Math and ELAR: unchanged behaviour (never historical; prompts are the current ones).
  for (const [lessonId, n] of [['pre-k-math-lesson-2', 10], ['pre-k-elar-lesson-1', 6]]) {
    await call(student('m'), '/api/worksheet/submit', 'POST', '', {lessonId, answers: Array(n).fill('1')});
    const s = await mine('m', lessonId);
    assert.ok(s && !s.historical && s.versionLabel === '' && s.prompts.map(p => p.prompt).join('|') === sheets[lessonId].items.map(i => i.prompt).join('|'), lessonId + ': not historical, current prompts');
    noPrivate(s, lessonId);
  }
  fs.rmSync(dir, {recursive: true, force: true});
  console.log('PASS worksheet history: drafts and submissions keep version, IDs, prompts and work; earlier work shows its original prompt (stored, recovered, or "unavailable") to students and teachers alike; nothing private exposed');
})().catch(e => { console.error(e); process.exit(1); });
