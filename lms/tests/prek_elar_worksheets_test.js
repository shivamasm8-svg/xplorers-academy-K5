// Pre-K ELAR interactive worksheets: the committed student-safe file matches a fresh build, every
// auto-graded question has exactly one accepted response, hints and public data carry no answers,
// teacher-review items are never marked wrong, standards match the lessons, and quizzes/Key Points
// are untouched. Runs from the repository root; the private registry is built in memory.
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const B = require('../server/build-prek-elar-worksheets');
const W = require('../server/interactive-worksheets');
const PA = require('../server/public-assets');

const built = B.build();
const committed = fs.readFileSync('lms/generated-public/curriculum/pre-k-elar-worksheets.js', 'utf8').replace(/\r\n/g, '\n');
assert.strictEqual(committed, built.publicText, 'committed public worksheets match a fresh build');
const priv = JSON.parse(built.privateText).lessons;

// Lessons as the browser sees them, before and after the worksheet script runs.
const ctx = {window: {}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('lms/generated-public/curriculum/pre-k-elar.js', 'utf8'), ctx);
const lessons = ctx.window.XA_PRODUCTION_LESSONS.filter(l => l.grade === 'pre-k' && l.subject === 'elar');
const before = JSON.stringify(lessons.map(l => [l.quiz, l.keyPoints, l.vocabulary, l.guidelineIdentifiers, l.title, l.video]));
vm.runInContext(committed, ctx);
assert.strictEqual(JSON.stringify(lessons.map(l => [l.quiz, l.keyPoints, l.vocabulary, l.guidelineIdentifiers, l.title, l.video])), before, 'quizzes, Key Points, vocabulary, standards and videos unchanged');
const sheets = ctx.window.XA_PREK_ELAR_WORKSHEETS;
assert.strictEqual(Object.keys(sheets).length, 10, 'ten ELAR worksheets');

const norm = W.normalize;
const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map(p => [x].concat(p)));
let auto = 0, review = 0;
const answersOf = {};
for (const l of lessons) {
  const w = sheets[l.id], rec = priv[l.id];
  assert.ok(w && l.worksheet === w && l.worksheetStatus === 'available', l.id + ': worksheet attached and available');
  assert.ok(w.contentStatus === 'draft' && w.verificationStatus === 'needs-review', l.id + ': draft / needs review');
  assert.strictEqual(JSON.stringify(w.guidelineIdentifiers), JSON.stringify(l.guidelineIdentifiers), l.id + ': standards are the lesson’s existing guidelines');
  assert.ok(w.questions.length >= 5 && w.questions.length <= 8, l.id + ': 5–8 questions');
  answersOf[l.id] = [];
  w.questions.forEach((q, i) => {
    const label = l.id + ' Q' + (i + 1);
    assert.ok(!/"(answer|answers|explanation|teacherGuidance|acceptable)"\s*:/.test(JSON.stringify(q)), label + ': no private fields in public data');
    assert.ok(q.prompt.split(/\s+/).length <= 22, label + ': short prompt for Read Aloud');
    (q.options || q.items || []).forEach(o => assert.ok(o.label && o.label.trim(), label + ': every choice has a word label'));
    if (q.kind === 'open') {
      assert.strictEqual(q.requiresTeacherReview, true, label + ': open response requires teacher review');
      assert.ok(!(rec.worksheet.find(x => x.index === i) || {fields: {}}).fields.answer, label + ': no auto-grading answer for teacher review');
      answersOf[l.id].push(null); review++; return;
    }
    const answer = (rec.worksheet.find(x => x.index === i) || {fields: {}}).fields.answer;
    assert.ok(answer, label + ': private answer exists');
    const responses = q.kind === 'choice' ? q.options.map(o => o.v) : perms(q.items.map(o => o.v)).map(p => p.join(', '));
    const accepted = responses.filter(r => W.matches(answer, r));
    assert.strictEqual(accepted.length, 1, label + ': exactly one on-screen response is accepted (got ' + accepted.length + ')');
    if (q.kind === 'order') assert.ok(!W.matches(answer, q.items.map(o => o.v).join(', ')), label + ': cards are not shown already in order');
    const a = norm(answer), h = ' ' + norm(q.hint) + ' ';
    assert.ok(!h.includes(' ' + a + ' ') || q.kind === 'order', label + ': hint does not contain the answer');
    if (q.kind === 'order') assert.ok(!h.includes(' ' + a + ' '), label + ': hint does not give the order');
    answersOf[l.id].push(accepted[0]); auto++;
  });
}
assert.strictEqual(auto + review, 60, '60 ELAR worksheet questions');

// The authoring source and private registry are never served; the student-safe file is.
assert.ok(!PA.resolve('/lms/curriculum/worksheets/pre-k-elar-worksheets.js'), 'authoring source is not public');
assert.ok(!PA.resolve('/lms/server/private-data/answer-keys/pre-k-elar-worksheets.json'), 'private registry is not public');
assert.ok(!PA.resolve('/lms/server/build-prek-elar-worksheets.js'), 'build script is not public');
assert.ok(PA.resolve('/lms/generated-public/curriculum/pre-k-elar-worksheets.js'), 'student-safe worksheets are public');
// Answers that are not themselves on-screen choices (ordered answers) never appear in public output.
for (const l of lessons) sheets[l.id].questions.forEach((q, i) => { if (q.kind === 'order') assert.ok(!committed.includes(answersOf[l.id][i]), l.id + ' Q' + (i + 1) + ': ordered answer not in public file'); });

// Server round trip with the built registry (temporary files; nothing in the repository changes).
(async () => {
  if (!fs.existsSync(B.privateFile)) { console.log('SKIP server round trip (run node lms/server/build-prek-elar-worksheets.js first)'); return {skipped: true}; }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xa-elar-')), api = W.create(dir), me = {id: 'learner', role: 'student'};
  const loaded = W.load();
  for (const l of lessons) {
    assert.ok(loaded[l.id] && loaded[l.id].items.length === sheets[l.id].questions.length, l.id + ': server has the worksheet');
    const qs = sheets[l.id].questions, good = answersOf[l.id].map(a => a === null ? 'I told a grown-up' : a);
    const wrongAt = qs.findIndex(q => q.kind === 'choice');
    const answers = good.slice(); answers[wrongAt] = qs[wrongAt].options.find(o => !W.matches(answersOf[l.id][wrongAt], o.v)).v;
    const r = await api.handle('/api/worksheet/submit', 'POST', me, new URL('http://x/'), async () => ({lessonId: l.id, answers}));
    const s = r.body.submitted, autoN = qs.filter(q => q.kind !== 'open').length, revN = qs.length - autoN;
    assert.strictEqual(r.code, 200, l.id + ': submit accepted');
    assert.ok(s.total === autoN && s.correct === autoN - 1 && s.pendingReview === revN, l.id + ': server score counts only auto-graded items (' + s.correct + '/' + s.total + ', ' + s.pendingReview + ' for review)');
    qs.forEach((q, i) => assert.strictEqual(s.results[i], q.kind === 'open' ? null : i !== wrongAt, l.id + ' Q' + (i + 1) + ': ' + (q.kind === 'open' ? 'teacher review is never marked wrong' : 'graded on the server')));
    const body = JSON.stringify(r.body);
    assert.ok(!/teacherGuidance|explanation|"answer"|expected/.test(body), l.id + ': response has only status, score, completion and own answers');
    (priv[l.id].worksheet || []).forEach(x => { if (x.fields.teacherGuidance) assert.ok(!body.includes(x.fields.teacherGuidance), l.id + ': no teacher guidance in response'); });
  }
  fs.rmSync(dir, {recursive: true, force: true});
  return {skipped: false};
})().then(res => {
  console.log('PASS Pre-K ELAR worksheets: 10 worksheets, ' + (auto + review) + ' questions (' + auto + ' auto-graded with exactly one accepted response, ' + review +
    ' teacher review); public file matches a fresh build and holds no answers; quizzes and Key Points unchanged' + (res.skipped ? '' : '; server round trip passed'));
}).catch(e => { console.error(e); process.exit(1); });
