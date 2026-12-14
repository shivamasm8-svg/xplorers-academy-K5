// Pre-K Science worksheets: independent, teacher-reviewed observation activities that do not copy any
// public quiz content (prompts, options, correct answers, explanations, hints, or near-identical sentences).
// Also checks structure, safety wording, public/private separation and the v1 -> v2 migration.
// Runs from the repository root. The private registry is built in memory.
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const {build} = require('../server/generate-public-curriculum');
const W = require('../server/interactive-worksheets');

const pub = {window: {}};
vm.createContext(pub);
const dir = 'lms/generated-public/curriculum/';
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) vm.runInContext(fs.readFileSync(dir + f, 'utf8'), pub);
const all = (pub.window.XA_PRODUCTION_LESSONS || []).concat(pub.window.XA_PILOTS || []);
const science = all.filter(l => l.grade === 'pre-k' && l.subject === 'science').sort((a, b) => a.order - b.order);
const registry = JSON.parse(build().registry);

// Every public quiz string: prompts, options, correct-answer text, explanations and hints, from every grade and the Math content.
const quizText = [];
const addQ = q => {
  if (!q) return;
  const opts = q.options || q.choices || [];
  [q.prompt, q.question, q.q, q.explanation, q.explain, q.hint].forEach(t => typeof t === 'string' && quizText.push(t));
  opts.forEach(o => quizText.push(typeof o === 'string' ? o : (o && (o.label || o.text)) || ''));
  const a = q.answer != null ? q.answer : q.correctAnswer;
  if (typeof a === 'string') quizText.push(a); else if (typeof a === 'number' && opts[a] != null) quizText.push(String(opts[a]));
  (q.pairs || []).forEach(p => (Array.isArray(p) ? p : [p.left, p.right]).forEach(x => typeof x === 'string' && quizText.push(x)));
};
all.forEach(l => ((l.quiz && l.quiz.questions) || []).forEach(addQ));
((pub.window.XP_CONTENT && pub.window.XP_CONTENT.grades) || []).forEach(g => (g.quizzes || []).forEach(z => (z.questions || []).forEach(addQ)));
assert.ok(quizText.length > 2000, 'collected public quiz content (' + quizText.length + ' strings)');

const norm = s => String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const tokens = s => new Set(norm(s).split(' ').filter(w => w.length > 2));
const jaccard = (a, b) => { const A = tokens(a), B = tokens(b); if (!A.size || !B.size) return 0; let n = 0; A.forEach(w => { if (B.has(w)) n++; }); return n / (A.size + B.size - n); };
const sentences = s => String(s).split(/(?<=[.!?])\s+/).map(norm).filter(x => x.split(' ').length >= 4);
const quizNorm = quizText.map(t => ({t, n: norm(t), words: norm(t).split(' ').filter(Boolean).length})).filter(x => x.n);
const quizSentences = new Set(quizText.flatMap(sentences));
// Why a worksheet text duplicates quiz content, or null.
function overlap(text) {
  const n = norm(text);
  if (!n) return null;
  for (const q of quizNorm) {
    if (q.n === n) return 'same as quiz text: "' + q.t + '"';
    if (q.words >= 4 && (' ' + n + ' ').includes(' ' + q.n + ' ')) return 'contains quiz text: "' + q.t + '"';
    if (q.words >= 4 && n.split(' ').length >= 4 && jaccard(n, q.n) >= 0.7) return 'near-identical to quiz text: "' + q.t + '"';
  }
  for (const s of sentences(text)) if (quizSentences.has(s)) return 'repeats a quiz sentence: "' + s + '"';
  return null;
}
// The detector must catch real duplicates (the v1 worksheets reused quiz prompts and explanations).
const sample = science[0].quiz.questions[0];
assert.ok(overlap(sample.prompt), 'detector flags a copied quiz prompt');
assert.ok(overlap(sample.explanation), 'detector flags a copied quiz explanation');
assert.ok(overlap('  ' + sample.prompt.toUpperCase() + '  '), 'detector flags a normalized copy');
assert.ok(overlap(sample.prompt.replace(/\?$/, '') + ' today?'), 'detector flags a near-identical sentence');

const SAFE = /\b(taste|tasting|eat|eating|drink|lick|heat|fire|stove|oven|burn|bleach|chemical|medicine|mix)\b/i;
const NEEDS_ADULT = /\b(touch|feel|smell|pour|rub|hold|outside)\b/i;   // hands-on or outdoor steps
let activities = 0;
const ids = new Set();
for (const l of science) {
  const w = l.worksheet, qs = w.questions, label = l.id;
  assert.ok(w.version === 'pre-k-science-v2' && w.previousVersion === 'pre-k-science-v1', label + ': worksheet version v2 (from v1)');
  assert.ok(w.contentStatus === 'draft' && w.verificationStatus === 'needs-review', label + ': draft / needs review');
  assert.strictEqual(qs.length, 5, label + ': five activities');
  const rec = registry.lessons['pre-k-science--' + l.id];
  assert.ok(rec && rec.worksheet.length === 5, label + ': private look-fors for each activity');
  qs.forEach((q, i) => {
    const ql = label + ' activity ' + (i + 1);
    assert.strictEqual(q.id, l.id + '-ws' + (i + 1), ql + ': stable ID');
    assert.ok(!ids.has(q.id), ql + ': unique ID'); ids.add(q.id);
    assert.strictEqual(q.requiresTeacherReview, true, ql + ': teacher review');
    assert.ok(['draw', 'tell'].includes(q.responseMode) && q.activityType, ql + ': activity type and draw/tell response');
    assert.ok(q.prompt.split(/\s+/).length <= 24 && q.hint && norm(q.hint) !== norm(q.prompt), ql + ': short read-aloud prompt and a separate hint');
    assert.ok(!('answer' in q) && !('teacherGuidance' in q) && !('explanation' in q), ql + ': no answer, guidance or explanation in public data');
    assert.ok(!SAFE.test(q.prompt + ' ' + q.hint), ql + ': no tasting, heating, mixing or unsafe materials');
    if (NEEDS_ADULT.test(q.prompt)) assert.ok(/grown-up|wash your hands|never look/i.test(q.prompt + ' ' + q.hint) || /^(draw|tell)\b/i.test(q.prompt) && !/\b(touch|smell|pour|rub|hold)\b/i.test(q.prompt), ql + ': hands-on or outdoor steps are done with a grown-up');
    for (const [field, text] of [['prompt', q.prompt], ['hint', q.hint], ['activity type', q.activityType], ['teacher look-fors (private)', rec.worksheet[i].fields.teacherGuidance]]) {
      const why = overlap(text);
      assert.strictEqual(why, null, ql + ' ' + field + ' duplicates quiz content: ' + why);
    }
    activities++;
  });
  // The five activities in a lesson are meaningfully different from each other.
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) assert.ok(jaccard(qs[a].prompt, qs[b].prompt) < 0.6, label + ': activities ' + (a + 1) + ' and ' + (b + 1) + ' are different');
  assert.ok(new Set(qs.map(q => q.activityType)).size >= 3, label + ': at least three activity types');
  assert.ok(!JSON.stringify(rec).match(/"(answer|answers|acceptable|acceptableAlternateResponses|explanations)"/), label + ': private record has look-fors, not a single correct answer');
}
assert.strictEqual(activities, 75, '75 activities');
const publicFile = fs.readFileSync(dir + 'pre-k-science.js', 'utf8');
assert.ok(!/teacherGuidance|lookFors|acceptableAlternateResponses|"rubric"/.test(publicFile), 'no teacher guidance or answer keys in public JavaScript');

// Migration: earlier (v1) records stay readable; v1 drafts are not applied; teachers see the earlier prompt.
(async () => {
  if (!fs.existsSync('lms/server/private-data/answer-keys/registry.json')) { console.log('SKIP migration check (run generate-public-curriculum.js first)'); return {skipped: true}; }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'xa-sci-')), L = science[7], v1At = '2026-11-30T10:00:00.000Z';
  fs.writeFileSync(path.join(tmp, 'worksheet-submissions.json'), JSON.stringify({
    ['s1|' + L.id]: {submitted: {answers: ['old 1', 'old 2', 'old 3', 'old 4', 'old 5'], results: [null, null, null, null, null], correct: null, total: 0, score: null, pendingReview: 5, attempt: 1, at: v1At}},
    ['s2|' + L.id]: {draft: {answers: ['v1 draft', '', '', '', ''], flags: [false, false, false, false, false], updatedAt: v1At}}}));
  const opts = {canReview: (me, sid) => me.role === 'teacher', userName: id => ({s1: 'Ana', s2: 'Ben'})[id] || ''};
  const api = W.create(tmp, opts), call = (me, p, m, q, b) => api.handle(p, m, me, new URL('http://x' + p + (q ? '?' + q : '')), async () => b || {});
  const teacher = {id: 't', role: 'teacher'};
  const g1 = (await call({id: 's1', role: 'student'}, '/api/worksheet', 'GET', 'lessonId=' + L.id)).body;
  assert.ok(g1.submitted && g1.submitted.answers[0] === 'old 1' && g1.submitted.results.every(x => x === null), 'v1 submission still readable by the student');
  const g2 = (await call({id: 's2', role: 'student'}, '/api/worksheet', 'GET', 'lessonId=' + L.id)).body;
  assert.strictEqual(g2.draft, null, 'v1 draft is kept on the server but not applied to the new activities');
  const raw = JSON.parse(fs.readFileSync(path.join(tmp, 'worksheet-submissions.json'), 'utf8'));
  assert.ok(raw['s2|' + L.id].draft.answers[0] === 'v1 draft', 'v1 draft is not deleted');
  let q = (await call(teacher, '/api/worksheet/reviews', 'GET')).body.items;
  const old = q.find(x => x.studentId === 's1' && x.question === 1);
  assert.ok(old && old.prompt === L.quiz.questions[0].prompt && old.promptLabel === 'Earlier worksheet version: pre-k-science-v1', 'teacher sees the earlier prompt, labelled, for a v1 answer');
  await call(teacher, '/api/worksheet/review', 'POST', '', {id: old.id, status: 'reviewed', feedback: 'Thanks!'});
  // A new (v2) submission is stamped and shows the new activity.
  const r = await call({id: 's2', role: 'student'}, '/api/worksheet/submit', 'POST', '', {lessonId: L.id, answers: ['a', 'b', 'c', 'd', 'e']});
  assert.ok(r.code === 200 && r.body.submitted.results.every(x => x === null) && r.body.submitted.score === null, 'v2 submission: teacher review, no score');
  q = (await call(teacher, '/api/worksheet/reviews', 'GET')).body.items;
  const nw = q.find(x => x.studentId === 's2' && x.question === 1);
  assert.ok(nw.prompt === L.worksheet.questions[0].prompt && !/Earlier/.test(nw.prompt), 'teacher sees the new activity for a v2 answer');
  const stored = JSON.parse(fs.readFileSync(path.join(tmp, 'worksheet-submissions.json'), 'utf8'));
  assert.ok(stored['s2|' + L.id].submitted.worksheetVersion === 'pre-k-science-v2', 'new submissions record their worksheet version');
  assert.strictEqual((await call({id: 's1', role: 'student'}, '/api/worksheet', 'GET', 'lessonId=' + L.id)).body.submitted.reviews[0].status, 'reviewed', 'review of a v1 answer still reaches the student');
  fs.rmSync(tmp, {recursive: true, force: true});
  return {skipped: false};
})().then(res => {
  console.log('PASS Pre-K Science worksheets: 15 worksheets, 75 teacher-review activities with stable IDs; no prompt, hint, activity type or look-for duplicates any of ' +
    quizText.length + ' public quiz strings; no answers or guidance in public JavaScript' + (res.skipped ? '' : '; v1 records migrate safely'));
}).catch(e => { console.error(e); process.exit(1); });
