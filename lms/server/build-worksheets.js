'use strict';
// Builds every authored interactive worksheet set listed in lms/server/worksheet-sets.js.
//   public  -> student-safe script: prompts, choices, pictures, data and hints; never answers or teacher look-fors
//   private -> git-ignored JSON: answers, accepted alternatives, teacher look-fors, earlier-version prompts and
//              the academic-review log (which questions were preserved, adapted or re-authored, and why)
// The Pre-K ELAR set keeps its original builder (lms/server/build-prek-elar-worksheets.js), run from here.
// Usage: node lms/server/build-worksheets.js [--check] [set-key ...]
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const {splitLessons} = require('./answer-key-sanitizer');
const {scanScript} = require('./public-scan');
const {checkWorksheets} = require('./worksheet-overlap');
const {SETS} = require('./worksheet-sets');
const legacy = require('./build-prek-elar-worksheets');

const repo = path.resolve(__dirname, '..', '..');
const norm = v => String(v == null ? '' : v).toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const ORIGINS = new Set(['preserved', 'adapted', 'reauthored', 'new']);
const MODES = new Set(['draw', 'tell', 'write']);
const PUBLIC_Q = ['id', 'kind', 'tag', 'prompt', 'hint', 'options', 'items', 'parts', 'join', 'chart', 'objects', 'pic', 'responseMode', 'requiresTeacherReview', 'placeholder'];
const run = (text, seed) => { const ctx = Object.assign({window: {}}, seed || {}); vm.createContext(ctx); vm.runInContext(text, ctx, {timeout: 5000}); return ctx.window; };
const vals = list => (list || []).map(o => String(o.v));

// Check one authored question; returns the number of auto-graded (1) or teacher-review (0) items.
function checkQuestion(set, lessonId, q, ids) {
  const where = lessonId + ' ' + (q.id || '?');
  assert.ok(typeof q.id === 'string' && /^[a-z0-9-]+$/.test(q.id) && !ids.has(q.id), where + ': unique question ID');
  ids.add(q.id);
  assert.ok(set.kinds.includes(q.kind), where + ': kind ' + q.kind);
  assert.ok(q.prompt && q.hint && q.tag, where + ': prompt, hint and tag');
  assert.ok(ORIGINS.has(q.origin), where + ': origin (preserved / adapted / reauthored / new)');
  if (q.origin !== 'new') assert.ok(q.sourcePrompt, where + ': the original prompt it came from');
  if (q.origin === 'reauthored' || q.origin === 'adapted') assert.ok(q.reviewNote, where + ': review note explaining the change');
  for (const list of [q.options, q.items].filter(Boolean)) list.forEach(o => assert.ok(o && o.v !== undefined && o.label, where + ': every choice has a value and a visible label'));
  if (q.kind === 'open') {
    assert.ok(q.requiresTeacherReview === true && !('answer' in q) && q.teacherGuidance && MODES.has(q.responseMode), where + ': open items are teacher-reviewed, with look-fors and no answer');
    return 0;
  }
  assert.ok(q.requiresTeacherReview === false, where + ': auto-graded item');
  const a = q.answer;
  // Saved answers are capped by the server (lms/server/interactive-worksheets.js): 400 characters for chosen
  // values, 60 for typed ones. A longer correct answer would be cut off and could never be graded right.
  assert.ok(String(Array.isArray(a) ? a.join(', ') : a).length <= (q.kind === 'number' || q.kind === 'text' ? 60 : 400), where + ': answer fits the saved-answer limit');
  if (q.kind === 'choice') assert.ok(vals(q.options).includes(a), where + ': answer is one of the choices');
  else if (q.kind === 'multi') {
    assert.ok(Array.isArray(a) && a.length >= 1 && a.every(x => vals(q.options).includes(x)) && q.options.length > a.length, where + ': multi answer is a proper subset of the choices');
    q.options.forEach(o => assert.ok(!/[,;]/.test(o.v), where + ': multi choice values have no commas'));
  } else if (q.kind === 'order') assert.ok(typeof a === 'string' && a.split(', ').slice().sort().join('|') === vals(q.items).slice().sort().join('|'), where + ': order answer uses every card once');
  else if (q.kind === 'slots') {
    const parts = String(a).split(q.join === 'labeled' ? '; ' : ' ');
    assert.ok(parts.length === q.parts.length && q.parts.every((p, i) => vals(p.options).includes(q.join === 'labeled' ? parts[i].slice(p.key.length + 2) : parts[i])), where + ': slots answer matches the parts');
  } else if (q.kind === 'number') assert.ok(/^-?\d+$/.test(String(a)), where + ': number answer');
  else if (q.kind === 'text') assert.ok(typeof a === 'string' && a && (q.acceptable || []).every(x => typeof x === 'string'), where + ': text answer');
  // A hint teaches a strategy; it never states the answer.
  // A number or word already shown in the prompt (an operand such as the 9 in 18 - 9) may appear in the hint.
  const shown = ' ' + norm(q.prompt) + ' ';
  const answers = [].concat(a, q.acceptable || []).map(norm).filter(x => x && !/^(yes|no|true|false)$/.test(x) && (x.length >= 2 || /^d$/.test(x)));
  answers.forEach(x => assert.ok(shown.includes(' ' + x + ' ') || !(' ' + norm(q.hint) + ' ').includes(' ' + x + ' '), where + ': hint gives away the answer "' + x + '"'));
  return 1;
}

function buildSet(set, read) {
  const src = run(read(set.source))[set.sourceGlobal];
  assert.ok(Array.isArray(src), set.key + ': source array ' + set.sourceGlobal);
  const sheets = JSON.parse(JSON.stringify(src));
  assert.strictEqual(sheets.length, set.count, set.key + ': worksheet count');
  // Earlier version prompts come from the lesson's own published worksheet (never guessed).
  const lessonWin = set.lessons ? run(read(set.lessons), {window: {}}) : {};
  const lessonById = {}; (lessonWin.XA_PRODUCTION_LESSONS || []).forEach(l => { lessonById[l.id] = l; });
  const ids = new Set(), history = {}, review = [], stats = {worksheets: 0, questions: 0, auto: 0, teacherReview: 0, preserved: 0, adapted: 0, reauthored: 0, new: 0, byKind: {}};
  const seen = new Set();
  const exempt = new Map();
  sheets.forEach(s => s.worksheet.questions.forEach(q => (q.allowOverlap || []).forEach(x => { assert.ok(x.quizId && x.reason, q.id + ': exemption needs quizId and reason'); exempt.set(q.id + '|' + x.quizId, x.reason); })));
  for (const s of sheets) {
    const w = s.worksheet, id = s.lessonId;
    assert.ok(id.startsWith(set.prefix) && /^\d+$/.test(id.slice(set.prefix.length)) && !seen.has(id), set.key + ': lesson ID ' + id); seen.add(id);
    assert.ok(w.version && w.contentStatus === 'draft' && w.verificationStatus === 'needs-review', id + ': versioned, draft, needs review');
    assert.ok(Array.isArray(w.teks) && w.teks.length && w.lessonTitle && w.objective && w.estimatedMinutes > 0 && w.instructions, id + ': TEKS, title, objective, time and instructions');
    assert.ok(w.questions.length >= set.minQuestions && w.questions.length <= set.maxQuestions, id + ': ' + set.minQuestions + '–' + set.maxQuestions + ' questions');
    if (w.previousVersion) {
      const old = lessonById[id] && lessonById[id].worksheet;
      assert.ok(old && old.version === w.previousVersion && Array.isArray(old.questions), id + ': previous version ' + w.previousVersion + ' is the published worksheet');
      history[id] = {previousVersion: w.previousVersion, prompts: old.questions.map(q => (typeof q === 'string' ? q : q.prompt))};
    }
    for (const q of w.questions) {
      const auto = checkQuestion(set, id, q, ids);
      stats.questions++; stats[auto ? 'auto' : 'teacherReview']++; stats[q.origin]++; stats.byKind[q.kind] = (stats.byKind[q.kind] || 0) + 1;
      review.push({lessonId: id, questionId: q.id, kind: q.kind, origin: q.origin, sourcePrompt: q.sourcePrompt || null, prompt: q.prompt, reviewNote: q.reviewNote || null, teacherReview: !auto});
      // Store multi answers as one string the grader can compare as a set.
      if (q.kind === 'multi') q.answer = q.answer.join(', ');
      for (const k of Object.keys(q)) if (!PUBLIC_Q.includes(k) && !['answer', 'acceptable', 'teacherGuidance'].includes(k)) delete q[k];
    }
    stats.worksheets++;
  }
  // Quiz/worksheet separation: no worksheet question may copy any public quiz question.
  // A reviewed exemption names the quiz question and why the two are not copies; it is logged for academic review.
  const all = checkWorksheets(Object.fromEntries(sheets.map(s => [s.lessonId, s.worksheet])));
  const findings = all.filter(f => !exempt.has(f.questionId + '|' + f.quizId));
  const exemptions = all.filter(f => exempt.has(f.questionId + '|' + f.quizId)).map(f => ({lessonId: f.lessonId, questionId: f.questionId, kind: f.kind, quizId: f.quizId, quizPrompt: f.quizPrompt, prompt: f.prompt, reason: exempt.get(f.questionId + '|' + f.quizId)}));
  stats.overlapExemptions = exemptions.length;
  assert.strictEqual(findings.length, 0, set.key + ': worksheet questions overlap public quizzes:\n' + findings.slice(0, 15).map(f => f.lessonId + ' q' + f.question + ' [' + f.kind + '] "' + f.prompt + '" ~ ' + f.quizId + ' "' + f.quizPrompt + '"').join('\n'));
  const {lessons: pub, registry} = splitLessons(sheets.map(s => ({id: s.lessonId, worksheet: s.worksheet})));
  const W = {};
  for (const l of pub) W[l.id] = l.worksheet;
  const publicText = '/* Generated by lms/server/build-worksheets.js (' + set.key + ') — do not edit. Student-safe: no answers. */\n' +
    '(function(){var W=' + JSON.stringify(W) + ';\n' +
    'window.' + set.publicGlobal + '=Object.assign(window.' + set.publicGlobal + '||{},W);\n' +
    '(window.XA_PRODUCTION_LESSONS||[]).forEach(function(l){if(W[l.id]){l.worksheet=W[l.id];l.worksheetStatus="available";if(l.resourceStatus)l.resourceStatus.worksheet="available";}});\n' +
    '}());\n';
  const leaks = scanScript(publicText, path.basename(set.public));
  assert.strictEqual(leaks.length, 0, set.key + ': protected data in public output:\n' + leaks.join('\n'));
  assert.ok(!/"(answer|answers|acceptable|teacherGuidance|reviewNote|sourcePrompt|origin)"\s*:/.test(publicText), set.key + ': no private fields in the public file');
  return {publicText, privateText: JSON.stringify({version: 1, set: set.key, lessons: registry, history, review, overlapExemptions: exemptions}), stats};
}

function build(read = rel => fs.readFileSync(path.join(repo, rel), 'utf8'), keys) {
  const out = {};
  for (const set of SETS.filter(s => !keys || !keys.length || keys.includes(s.key))) {
    if (set.legacy) { const r = legacy.build(read); out[set.key] = {set, publicText: r.publicText, privateText: r.privateText, stats: r.stats}; continue; }
    out[set.key] = Object.assign({set}, buildSet(set, read));
  }
  return out;
}

function main() {
  const keys = process.argv.slice(2).filter(a => !a.startsWith('--'));
  const first = build(undefined, keys), second = build(undefined, keys);
  assert.deepStrictEqual(Object.values(second).map(x => [x.publicText, x.privateText]), Object.values(first).map(x => [x.publicText, x.privateText]), 'Output must not change between identical runs');
  if (process.argv.includes('--check')) {
    const stale = Object.values(first).filter(x => { try { return fs.readFileSync(path.join(repo, x.set.public), 'utf8').replace(/\r\n/g, '\n') !== x.publicText; } catch (_) { return true; } }).map(x => x.set.key);
    if (stale.length) throw new Error('Worksheets out of date: ' + stale.join(', ') + ' (run node lms/server/build-worksheets.js)');
    console.log('Worksheets are up to date: ' + Object.keys(first).join(', ') + '.');
    return;
  }
  for (const x of Object.values(first)) {
    fs.mkdirSync(path.dirname(path.join(repo, x.set.private)), {recursive: true});
    fs.writeFileSync(path.join(repo, x.set.public), x.publicText);
    fs.writeFileSync(path.join(repo, x.set.private), x.privateText);
    console.log('Built ' + x.set.key + ': ' + JSON.stringify(x.stats));
  }
}

if (require.main === module) { try { main(); } catch (e) { console.error(e.message); process.exit(1); } }
module.exports = {build, buildSet, checkQuestion, SETS};
