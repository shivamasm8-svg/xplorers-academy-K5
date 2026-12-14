// Pre-K worksheet grading: every auto-graded item has exactly one on-screen response that the
// server accepts, teacher-review items match on both sides, and no public file carries answers.
// Runs from the repository root. The private registry is built in memory (nothing is written).
const fs = require('fs');
const path = require('path'); // also used for the temporary submission store
const vm = require('vm');
const assert = require('assert');
const {build} = require('../server/generate-public-curriculum');
const W = require('../server/interactive-worksheets');

const {registry: regText} = build();
const registry = JSON.parse(regText);
const ctx = {window: {}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('lms/generated-public/curriculum/math-content.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('lms/js/prek-worksheet-items.js', 'utf8'), ctx);
const content = ctx.window.XP_CONTENT, table = ctx.window.XA_WORKSHEET_ITEMS;

const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map(p => [x].concat(p)));
const combos = parts => parts.reduce((acc, p) => acc.flatMap(c => p.options.map(o => c.concat([o.v]))), [[]]);
let checked = 0, review = 0;
for (let n = 2; n <= 6; n++) {
  const id = 'pre-k-math-lesson-' + n, at = W.SHEETS[id], ws = content.grades[at.grade].worksheets[at.worksheet], items = table[id];
  assert.ok(items, id + ' has on-screen formats');
  assert.strictEqual(items.length, ws.problems.length, id + ': one format per printed problem');
  const reviewSet = new Set(W.REVIEW[id] || []);
  items.forEach((it, i) => {
    const label = id + ' item ' + (i + 1) + ' (' + ws.problems[i].q + ')';
    assert.strictEqual(JSON.stringify(it).match(/"(a|answer|correct|expected|ok)"\s*:/), null, label + ': no answer fields in public formats');
    if (it.kind === 'open') { assert.ok(reviewSet.has(i), label + ': draw-or-tell items are teacher-reviewed on the server'); review++; return; }
    assert.ok(!reviewSet.has(i), label + ': server review list matches');
    const rec = registry.math.find(x => x.path[1] === at.grade && x.path[3] === at.worksheet && x.path[5] === i && x.path[6] === 'a');
    assert.ok(rec, label + ': private answer exists');
    const responses = it.kind === 'choice' ? it.options.map(o => o.v)
      : it.kind === 'order' ? perms(it.values.map((_, k) => k)).map(p => p.map(k => it.values[k]).join(', '))
      : it.kind === 'slots' ? combos(it.parts).map(c => it.join === 'labeled' ? it.parts.map((p, j) => p.key + ': ' + c[j]).join('; ') : c.join(' '))
      : it.kind === 'pad' ? ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] : null;
    assert.ok(responses, label + ': known kind ' + it.kind);
    const accepted = responses.filter(r => W.matches(rec.value, r));
    assert.strictEqual(accepted.length, 1, label + ': exactly one on-screen response is accepted (got ' + accepted.length + ')');
    checked++;
  });
}
// Lesson 1 (built-in parser) still grades as before.
const l1 = registry.math.filter(x => x.path[1] === 0 && x.path[3] === 0 && x.path[6] === 'a');
assert.strictEqual(l1.length, 10, 'Lesson 1 has 10 private answers');
l1.forEach(x => assert.ok(W.matches(x.value, String(W.numeric(x.value))), 'Lesson 1 item ' + (x.path[5] + 1) + ' accepts the number'));

// Science: every prompt is a draw-or-tell answer for teacher review; a submission saves the work,
// gives no score, and returns no answers or explanations.
const sciCtx = {window: {}};
vm.createContext(sciCtx);
vm.runInContext(fs.readFileSync('lms/generated-public/curriculum/pre-k-science.js', 'utf8'), sciCtx);
const sciLessons = sciCtx.window.XA_PRODUCTION_LESSONS.filter(l => l.grade === 'pre-k' && l.subject === 'science');
const os = require('os');
let sciChecked = 0;
(async () => {
  if (!fs.existsSync('lms/server/private-data/answer-keys/registry.json')) { console.log('SKIP Science submission round trip (run node lms/server/generate-public-curriculum.js first)'); return; }
  const sheets = W.load(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xa-ws-')), api = W.create(dir), me = {id: 'test-learner', role: 'student'};
  for (const l of sciLessons) {
    const sh = sheets[l.id];
    assert.ok(sh && sh.items.length === l.worksheet.questions.length && sh.items.every(i => i.review), l.id + ': every Science item is teacher-reviewed');
    const rec = registry.lessons['pre-k-science--' + l.id].worksheet;
    const answers = l.worksheet.questions.map((_, i) => i % 2 ? '✏️ Drawing' : 'I told a grown-up');
    const r = await api.handle('/api/worksheet/submit', 'POST', me, new URL('http://x/'), async () => ({lessonId: l.id, answers, sketches: answers.map(() => [[[10, 10], [20, 20]]])}));
    const body = JSON.stringify(r.body), s = r.body.submitted;
    assert.ok(r.code === 200 && s.results.every(x => x === null) && s.score === null && s.correct === null && s.total === 0 && s.pendingReview === answers.length, l.id + ': saved for teacher review, no score');
    rec.forEach(x => ['answer', 'explanation'].forEach(f => assert.ok(!x.fields[f] || !body.includes(x.fields[f]), l.id + ': submission response has no ' + f)));
    assert.ok(!/sketches|expected|explanation|acceptable/.test(body), l.id + ': response holds only status, completion and own answers');
    sciChecked++;
  }
  fs.rmSync(dir, {recursive: true, force: true});
})().then(() => {
  // Public files never contain the private answers' structure.
  const pub = fs.readFileSync('lms/js/prek-worksheet-items.js', 'utf8') + fs.readFileSync('lms/js/interactive-worksheet.js', 'utf8');
  assert.ok(!/registry|private-data|answerKey\b/.test(pub.replace(/registry\)|answer-key registry/g, '')), 'browser worksheet code does not reference private data');
  console.log('PASS Pre-K worksheet grading: ' + checked + ' auto-graded Math items have exactly one accepted response; ' + review + ' Math teacher-review item(s); ' +
    sciChecked + ' Science worksheets saved for teacher review with no score; Lesson 1 unchanged');
}).catch(e => { console.error(e); process.exit(1); });
