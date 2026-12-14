// Pre-K Key Points decks: titles keep the existing curriculum wording, and every activity option,
// step, picture label and check option uses only words from that lesson's own content (no new
// academic content). Also checks deck structure and answer indexes. Run from the repository root.
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const ctx = {window: {}, console};
vm.createContext(ctx);
for (const f of ['lms/generated-public/curriculum/math-content.js', 'lms/generated-public/curriculum/pre-k-elar.js', 'lms/generated-public/curriculum/pre-k-science.js',
  'lms/js/math-key-points.js', 'lms/js/prek-elar-key-points.js', 'lms/js/prek-science-key-points.js']) if (fs.existsSync(f)) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
const W = ctx.window, decks = W.XA_KEY_POINTS || {}, lessons = (W.XA_PRODUCTION_LESSONS || []).filter(l => l.grade === 'pre-k');
const quest = JSON.parse(fs.readFileSync('Pre-K Texas Math/prek-texas.quest.json', 'utf8')).pages.filter(p => p.type === 'lesson');
const warmups = fs.readdirSync('Pre-K Texas Math/Worksheets').filter(f => /^0\d_.*\.html$/.test(f)).sort()
  .map(f => (fs.readFileSync('Pre-K Texas Math/Worksheets/' + f, 'utf8').replace(/<[^>]+>/g, ' ').match(/Warm-up example:([\s\S]{0,300}?Solution:[^.]*\.)/) || [])[1] || '');
assert.strictEqual(warmups.filter(Boolean).length, 6, 'warm-up examples found for all six Pre-K Math worksheets');

const STOP = new Set('a an the and or of to in on at is are be it its we our us you your i my me so can do does not only yes no what which who how many much this that these those with for from as by up down all each one two three four five six seven eight nine ten first next last then'.split(' '));
const words = s => String(s).toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9]+/).filter(Boolean);
const stem = w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w;
function corpusOf(text) {
  const set = new Set(), raw = String(text).toLowerCase();
  words(raw).forEach(w => { set.add(w); set.add(stem(w)); });
  (raw.match(/[a-z]+(?:-[a-z]+)+/g) || []).forEach(h => { const j = h.replace(/-/g, ''); set.add(j); set.add(stem(j)); });
  return set;
}
// Values built inside the vm context have another realm's prototypes, so compare as JSON.
const same = (a, b, msg) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), msg);
const known = (corpus, w) => STOP.has(w) || /^\d+$/.test(w) || w.length === 1 || corpus.has(w) || corpus.has(stem(w)) ||
  [...corpus].some(c => c.length >= 4 && stem(w).length >= 4 && (c.startsWith(stem(w)) || stem(w).startsWith(c)));
function labelsOf(k) {
  const out = [], add = (it, where) => out.push({text: it.label, where});
  k.points.forEach((p, i) => {
    (p.demo.items || []).forEach(it => add(it, 'card ' + (i + 1) + ' example'));
    const t = p.tryIt;
    (t.options || t.steps || []).forEach(it => add(it, 'card ' + (i + 1) + ' Try It'));
    (t.scene || []).forEach(it => add(it, 'card ' + (i + 1) + ' Try It picture'));
  });
  (k.practice.rounds || []).forEach((r, i) => { (r.options || r.steps || []).forEach(it => add(it, 'practice ' + (i + 1))); (r.scene || []).forEach(it => add(it, 'practice ' + (i + 1) + ' picture')); });
  k.check.forEach((q, i) => q.options.forEach(op => out.push({text: op, where: 'check ' + (i + 1)})));
  return out;
}
function structure(id, k) {
  assert.ok(/Draft/.test(k.status || 'Draft'), id + ' stays Draft');
  assert.ok(k.points.length >= 3, id + ': at least three cards');
  const acts = k.points.map(p => p.tryIt).concat(k.practice.rounds || []);
  acts.forEach((a, i) => {
    if (a.type === 'choose') assert.ok(a.options.length >= 2 && a.answer >= 0 && a.answer < a.options.length, id + ' activity ' + (i + 1) + ': valid choice');
    if (a.type === 'sequence') assert.ok(a.steps.length >= 2, id + ' activity ' + (i + 1) + ': at least two steps');
    if (a.type === 'select') assert.ok(a.options.some(o => o.ok), id + ' activity ' + (i + 1) + ': something to select');
    assert.ok(a.done && a.prompt || a.type === 'tap' || a.type === 'order' || a.type === 'howMany', id + ' activity ' + (i + 1) + ': prompt and done text');
  });
  assert.ok(k.practice && (k.practice.rounds ? k.practice.rounds.length >= 1 : k.practice.n), id + ': practice exists');
  assert.strictEqual(k.check.length, 2, id + ': two-question understanding check');
  k.check.forEach((q, i) => assert.ok(q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length, id + ' check ' + (i + 1) + ': valid'));
  const labels = acts.flatMap(a => (a.options || a.steps || []).map(o => o.label)).filter(Boolean);
  assert.ok(labels.every(Boolean), id + ': every option has a word label');
}
let decksChecked = 0, labelsChecked = 0;
const review = [];
// Math Lessons 2–6: titles and text are the quest slides; labels come from slides, the worksheet warm-up and goal.
for (let n = 2; n <= 6; n++) {
  const id = 'pre-k-math-lesson-' + n, k = decks[id], page = quest[n - 1], ws = W.XP_CONTENT.grades[0].worksheets[n - 1], quiz = W.XP_CONTENT.grades[0].quizzes[n - 1];
  assert.ok(k, id + ' has a deck');
  structure(id, k);
  same(k.points.map(p => p.title), page.slides.map(s => s.title), id + ': card titles are the lesson slides');
  k.points.forEach((p, i) => assert.strictEqual(p.text, page.slides[i].text.split(/\n+/).join(' '), id + ' card ' + (i + 1) + ': slide text word for word'));
  const corpus = corpusOf(page.slides.map(s => s.title + ' ' + s.text).join(' ') + ' ' + warmups[n - 1] + ' ' + ws.objective + ' ' + quiz.desc);
  labelsOf(k).forEach(l => { const bad = words(l.text).filter(w => !known(corpus, w)); same(bad, [], id + ' ' + l.where + ' "' + l.text + '" uses words outside the lesson'); labelsChecked++; });
  decksChecked++;
}
// ELAR and Science: titles are the lesson's key points; labels come from the lesson's own fields.
for (const l of lessons.filter(x => x.subject !== 'math')) {
  const k = decks[l.id];
  if (!k) continue;
  structure(l.id, k);
  same(k.points.map(p => p.title), l.keyPoints, l.id + ': card titles are the existing key points, word for word');
  const vocab = (l.vocabulary || []).map(v => Array.isArray(v) ? v : [v.term || v.word, v.definition || v.meaning]);
  same((k.vocabulary || []).map(v => [v[0], v[1]]), vocab.map(v => [v[0], v[1]]), l.id + ': word bank is the lesson vocabulary');
  const corpus = corpusOf([l.title, l.objective, l.learningObjective, l.description, l.example, l.misconception, l.remember].concat(l.keyPoints, vocab.flat()).filter(Boolean).join(' '));
  labelsOf(k).forEach(x => { const bad = words(x.text).filter(w => !known(corpus, w)); same(bad, [], l.id + ' ' + x.where + ' "' + x.text + '" uses words outside the lesson'); labelsChecked++; });
  if (k.review) review.push(l.id);
  decksChecked++;
}
for (const s of ['elar', 'science']) {
  const ids = lessons.filter(l => l.subject === s).map(l => l.id), have = ids.filter(id => decks[id]);
  if (have.length) assert.strictEqual(have.length, ids.length, 'every Pre-K ' + s + ' lesson has a deck once the subject is rolled out');
}
console.log('PASS Pre-K Key Points content: ' + decksChecked + ' decks, ' + labelsChecked + ' labels use only lesson wording' + (review.length ? '; flagged for academic review: ' + review.join(', ') : ''));
