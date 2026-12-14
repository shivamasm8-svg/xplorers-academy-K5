'use strict';
// Quiz/worksheet separation. A worksheet activity must not copy a public quiz question: not its
// prompt (exactly, after normalising, or nearly), not its answer options, its correct-answer text,
// its explanation or its hint. Used by the worksheet builders (which fail on any finding) and tests.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const STOP = new Set((// Instruction words every worksheet and quiz shares ("What number comes next?", "Find the missing number") carry no content.
  'number numbers come comes next missing find write fill blank answer correct choose circle tap question ' +
  'a an the and or of to in on at is are was were be by for with from as it its this that these those ' +
  'what which who how many much do does did you your i we they he she his her their our my me can will one two').split(' '));
// Light stemming, so "joins"/"joined" and "squares"/"square" compare as the same word.
function stem(w) {
  if (w.length <= 4 || /^\d+$/.test(w)) return w;
  if (/ing$/.test(w)) return w.slice(0, -3);
  if (/ed$/.test(w)) return w.slice(0, -2);
  if (/[^s]s$/.test(w)) return w.slice(0, -1);
  return w;
}
// Lowercase words; numbers become '#', so "4 bundles of 10" and "5 bundles of 10" look alike.
function tokens(text, keepNumbers) {
  return String(text == null ? '' : text).toLowerCase().replace(/[’'`]/g, '').split(/[^a-z0-9]+/)
    .filter(Boolean).filter(w => !STOP.has(w)).map(w => (!keepNumbers && /^\d+$/.test(w) ? '#' : stem(w)));
}
// The numbers in a prompt, in order ("2, 4, 6, 8, ___" -> "2 4 6 8").
const numbers = t => (String(t == null ? '' : t).match(/\d+/g) || []).join(' ');
const norm = t => String(t == null ? '' : t).toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
function jaccard(a, b) {
  const A = new Set(a), B = new Set(b); if (!A.size || !B.size) return 0;
  let n = 0; A.forEach(x => { if (B.has(x)) n++; });
  return n / (A.size + B.size - n);
}
function containment(a, b) {   // share of the shorter text's words found in the longer
  const A = new Set(a), B = new Set(b), [s, l] = A.size <= B.size ? [A, B] : [B, A]; if (!s.size) return 0;
  let n = 0; s.forEach(x => { if (l.has(x)) n++; });
  return n / s.size;
}
const size = t => new Set(t).size;
const shared = (a, b) => { const B = new Set(b); return [...new Set(a)].filter(x => B.has(x) && x !== '#').length; };
const words = t => tokens(t).filter(w => w !== '#');
// How a worksheet prompt relates to a quiz prompt: 'exact', 'normalized', 'near' or null.
//   near (any grade):   the same three or more numbers in the same order (the same sequence or data set);
//                       or the same wording with few changes (word overlap >= 0.6, >= 0.5 for short prompts,
//                       at least two shared words; numbers ignored), or the quiz prompt contained almost
//                       word for word in the worksheet prompt (>= 5 words).
//   near (same grade):  the same template with only the numbers changed ("4 bundles of 10 pencils"
//                       vs "5 bundles of 10 pencils"), compared with numbers masked (>= 3 shared words).
function promptOverlap(ws, quiz, sameGrade) {
  if (!ws || !quiz) return null;
  if (String(ws).trim() === String(quiz).trim()) return 'exact';
  if (norm(ws) === norm(quiz)) return 'normalized';
  const na = numbers(ws), nb = numbers(quiz);
  if (na && na === nb && na.split(' ').length >= 3) return 'near';
  const a = words(ws), b = words(quiz), small = Math.min(size(a), size(b)), common = shared(a, b);
  if (small >= 2 && common >= 2) {
    if (jaccard(a, b) >= (small <= 4 ? 0.5 : 0.6) || (containment(a, b) >= 0.85 && small >= 5)) return 'near';
  }
  if (sameGrade) {
    const am = tokens(ws), bm = tokens(quiz);
    if (Math.min(size(am), size(bm)) >= 4 && shared(am, bm) >= 3 && jaccard(am, bm) >= 0.55) return 'near';
  }
  return null;
}
// Longer free-text fields (explanations, hints, correct-answer sentences) count as copies when
// they are the same sentence (normalised) or nearly so.
function textCopy(ws, quiz, min) {
  const a = norm(ws), b = norm(quiz); if (!a || !b) return false;
  if (a === b && a.split(' ').length >= (min || 3)) return true;
  const ta = tokens(ws, true), tb = tokens(quiz, true);
  return Math.min(new Set(ta).size, new Set(tb).size) >= 4 && jaccard(ta, tb) >= 0.7;
}
const optionText = o => (o && typeof o === 'object' ? o.label || o.v : o);
// Answer options: a worksheet item copies a quiz's options when it reuses the same set of
// (at least three) option texts.
function optionsCopy(wsOptions, quizOptions) {
  if (!Array.isArray(wsOptions) || !Array.isArray(quizOptions) || wsOptions.length < 3 || quizOptions.length < 3) return false;
  const q = new Set(quizOptions.map(o => norm(optionText(o))).filter(Boolean));
  const shared = wsOptions.map(o => norm(optionText(o))).filter(x => x && q.has(x));
  return shared.length >= 3 && shared.length / wsOptions.length >= 0.75;
}
function quizAnswerText(q) {
  const opts = q.options || q.choices || [], a = q.correctAnswer !== undefined ? q.correctAnswer : q.answer;
  if (Array.isArray(a)) return a.map(i => (typeof i === 'number' ? optionText(opts[i]) : i)).join(', ');
  if (typeof a === 'number' && opts.length) return optionText(opts[a]);
  return a == null ? '' : String(a);
}

// Compare one worksheet question ({prompt, options|items, answer, explanation, hint}) with quiz questions.
// Returns findings: [{kind, quizId, quizPrompt, detail}].
function compareQuestion(wq, quizzes, grade) {
  const out = [];
  for (const q of quizzes) {
    const p = promptOverlap(wq.prompt, q.prompt, !!grade && q.grade === grade);
    if (p) out.push({kind: p + '-prompt', quizId: q.id, quizPrompt: q.prompt});
    if (optionsCopy(wq.options || wq.items, q.options || q.choices)) out.push({kind: 'options', quizId: q.id, quizPrompt: q.prompt});
    const qa = quizAnswerText(q);
    if (wq.answer && qa && norm(qa).split(' ').length >= 3 && norm(wq.answer) === norm(qa) && p) out.push({kind: 'answer-text', quizId: q.id, quizPrompt: q.prompt});
    for (const f of ['explanation', 'hint']) {
      const mine = wq[f], theirs = f === 'explanation' ? (q.explanation || q.explain) : q.hint;
      if (mine && theirs && textCopy(mine, theirs)) out.push({kind: f, quizId: q.id, quizPrompt: q.prompt, detail: theirs});
    }
    if (wq.hint && (q.explanation || q.explain) && textCopy(wq.hint, q.explanation || q.explain)) out.push({kind: 'hint-copies-explanation', quizId: q.id, quizPrompt: q.prompt});
  }
  return out;
}

/* ---------- every public quiz question (all grades and subjects) ---------- */
const lmsDir = path.resolve(__dirname, '..');
function run(file, seed) {
  const ctx = Object.assign({window: {}}, seed || {}); vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, {timeout: 10000});
  return ctx.window;
}
let cache = null;
function publicQuizzes() {
  if (cache) return cache;
  const dir = path.join(lmsDir, 'generated-public', 'curriculum'), out = [];
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.js') && x !== 'math-content.js' && !/worksheets\.js$/.test(x)).sort()) {
    const w = run(path.join(dir, f));
    for (const l of (w.XA_PRODUCTION_LESSONS || []).concat(w.XA_PILOTS || []))
      ((l.quiz && l.quiz.questions) || []).forEach((q, i) => out.push(Object.assign({}, q, {id: q.id || l.id + '-q' + (i + 1), lessonId: l.id, grade: l.grade, subject: l.subject})));
  }
  // Math quizzes: the public Math content (answers are kept in the quiz, as the browser grades quizzes).
  const C = run(path.join(dir, 'math-content.js')).XP_CONTENT, map = {PK: 'pre-k', K: 'kindergarten'};
  (C.grades || []).forEach(g => {
    const grade = map[g.id] || 'grade-' + g.id;
    (g.quizzes || []).filter(q => q.kind !== 'boss').forEach((qz, i) => (qz.questions || []).forEach((q, k) =>
      out.push(Object.assign({}, q, {id: grade + '-math-lesson-' + (i + 1) + '-q' + (k + 1), lessonId: grade + '-math-lesson-' + (i + 1), grade, subject: 'math'}))));
    (g.quizzes || []).filter(q => q.kind === 'boss').forEach((qz, i) => (qz.questions || []).forEach((q, k) =>
      out.push(Object.assign({}, q, {id: grade + '-math-boss-' + (i + 1) + '-q' + (k + 1), lessonId: grade + '-math-boss', grade, subject: 'math'}))));
  });
  cache = out;
  return out;
}

// Check every question of a set of worksheets ({lessonId: {questions}}) against all public quizzes.
function checkWorksheets(sheets, quizzes) {
  quizzes = quizzes || publicQuizzes();
  const findings = [];
  for (const [lessonId, w] of Object.entries(sheets)) (w.questions || []).forEach((q, i) => {
    const grade = (/^(pre-k|kindergarten|grade-\d)-/.exec(lessonId) || [])[1] || null;
    compareQuestion(q, quizzes, grade).forEach(f => findings.push(Object.assign({lessonId, question: i + 1, questionId: q.id || null, prompt: q.prompt}, f)));
  });
  return findings;
}

module.exports = {stem, numbers, tokens, norm, jaccard, containment, promptOverlap, textCopy, optionsCopy, compareQuestion, publicQuizzes, checkWorksheets, quizAnswerText};
