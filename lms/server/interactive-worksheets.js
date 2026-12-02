'use strict';
// Server-side grading for interactive worksheets.
// Answers are read from the private answer-key registry and never leave the server:
// a submission returns only correct/incorrect status, the score and completion.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// lessonId -> location of the worksheet inside the Math content (grades[g].worksheets[w]).
const SHEETS = {'pre-k-math-lesson-1': {grade: 0, worksheet: 0}};
const MAX_ANSWER = 40;

const lmsDir = path.resolve(__dirname, '..');
const registryFile = path.join(__dirname, 'private-data', 'answer-keys', 'registry.json');
const contentFile = path.join(lmsDir, 'generated-public', 'curriculum', 'math-content.js');

// "● ● ●" -> 3, "4 cows" -> 4, "10" -> 10.
function numeric(value) {
  const s = String(value == null ? '' : value);
  const dots = (s.match(/●/g) || []).length;
  if (dots) return dots;
  const m = s.match(/-?\d+/);
  return m ? Number(m[0]) : null;
}

let sheets = null;
function load() {
  if (sheets) return sheets;
  const registry = JSON.parse(fs.readFileSync(registryFile, 'utf8'));
  const context = {window: {}};
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(contentFile, 'utf8'), context);
  const content = context.window.XP_CONTENT;
  sheets = {};
  for (const [lessonId, at] of Object.entries(SHEETS)) {
    const ws = content.grades[at.grade].worksheets[at.worksheet];
    const answers = {};
    for (const x of registry.math) {
      const p = x.path;
      if (p[0] === 'grades' && p[1] === at.grade && p[2] === 'worksheets' && p[3] === at.worksheet && p[4] === 'problems' && p[6] === 'a') answers[p[5]] = x.value;
    }
    const items = ws.problems.map((pr, i) => {
      if (!Object.prototype.hasOwnProperty.call(answers, i)) throw new Error('Missing answer for ' + lessonId + ' item ' + (i + 1));
      return {prompt: pr.q, section: pr.section, answer: answers[i], expected: numeric(answers[i])};
    });
    sheets[lessonId] = {id: ws.id, title: ws.title, items};
  }
  return sheets;
}

function create(dataDir) {
  const file = path.join(dataDir, 'worksheet-submissions.json');
  let store = {};
  try { store = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { store = {}; }
  const persist = () => { const tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(store)); fs.renameSync(tmp, file); };
  const keyOf = (userId, lessonId) => userId + '|' + lessonId;

  function sheet(lessonId) {
    if (typeof lessonId !== 'string' || !Object.prototype.hasOwnProperty.call(SHEETS, lessonId)) return null;
    return load()[lessonId];
  }
  function clean(answers, n) {
    if (!Array.isArray(answers) || answers.length !== n) return null;
    return answers.map(a => String(a == null ? '' : a).trim().slice(0, MAX_ANSWER));
  }
  const flagsOf = (flags, n) => Array.isArray(flags) && flags.length === n ? flags.map(Boolean) : Array(n).fill(false);
  // The learner sees only their own answers, correct/incorrect status, the score and completion.
  // Correct-answer values never leave the server.
  const publicSubmission = s => s && {answers: s.answers, results: s.results, score: s.score, correct: s.correct, total: s.total, completed: true, pendingReview: 0, attempt: s.attempt || 1, at: s.at};

  // Returns {code, body} for each route, or null when the path is not ours.
  async function handle(p, method, me, url, readBody) {
    if (!p.startsWith('/api/worksheet')) return null;
    // Without the private registry (e.g. a fresh checkout before the generator runs) grading is unavailable.
    // Fail closed with a generic message; file paths and error details stay in the server log.
    try { load(); } catch (e) {
      console.error('[worksheet] grading unavailable: ' + (e && e.message || e) + ' (run: node lms/server/generate-public-curriculum.js)');
      return {code: 503, body: {error: 'Worksheet saving is not available right now.'}};
    }
    if (p === '/api/worksheet' && method === 'GET') {
      const sh = sheet(url.searchParams.get('lessonId'));
      if (!sh) return {code: 404, body: {error: 'Unknown worksheet.'}};
      const rec = store[keyOf(me.id, url.searchParams.get('lessonId'))] || {};
      return {code: 200, body: {total: sh.items.length, draft: rec.draft || null, submitted: publicSubmission(rec.submitted) || null}};
    }
    if (p === '/api/worksheet/draft' && method === 'POST') {
      const b = await readBody(), sh = sheet(b.lessonId);
      if (!sh) return {code: 404, body: {error: 'Unknown worksheet.'}};
      const answers = clean(b.answers, sh.items.length);
      if (!answers) return {code: 400, body: {error: 'Bad answers.'}};
      const k = keyOf(me.id, b.lessonId), rec = store[k] || (store[k] = {});
      if (rec.submitted) return {code: 409, body: {error: 'Worksheet already submitted.'}};
      rec.draft = {answers, flags: flagsOf(b.flags, sh.items.length), updatedAt: new Date().toISOString()};
      persist();
      return {code: 200, body: {ok: true, updatedAt: rec.draft.updatedAt}};
    }
    if (p === '/api/worksheet/submit' && method === 'POST') {
      const b = await readBody(), sh = sheet(b.lessonId);
      if (!sh) return {code: 404, body: {error: 'Unknown worksheet.'}};
      const answers = clean(b.answers, sh.items.length);
      if (!answers) return {code: 400, body: {error: 'Bad answers.'}};
      const missing = answers.map((a, i) => a ? 0 : i + 1).filter(Boolean);
      if (missing.length) return {code: 400, body: {error: 'Finish every question before submitting.', missing}};
      const k = keyOf(me.id, b.lessonId), rec = store[k] || (store[k] = {});
      if (!rec.submitted) {
        const results = sh.items.map((it, i) => it.expected !== null && numeric(answers[i]) === it.expected);
        const correct = results.filter(Boolean).length;
        rec.submitted = {answers, results, correct, total: results.length, score: Math.round(correct / results.length * 100), attempt: (rec.history || []).length + 1, at: new Date().toISOString()};
        delete rec.draft;
        persist();
      }
      return {code: 200, body: {submitted: publicSubmission(rec.submitted)}};
    }
    if (p === '/api/worksheet/retry' && method === 'POST') {
      // A learner may start a fresh attempt of their own worksheet; earlier attempts are kept.
      const b = await readBody();
      if (!sheet(b.lessonId)) return {code: 404, body: {error: 'Unknown worksheet.'}};
      const rec = store[keyOf(me.id, b.lessonId)];
      if (rec && rec.submitted) { rec.history = (rec.history || []).concat([rec.submitted]).slice(-20); delete rec.submitted; delete rec.draft; persist(); }
      return {code: 200, body: {ok: true}};
    }
    if (p === '/api/worksheet/reset' && method === 'POST') {
      // Teachers can clear their own attempt so they can test the worksheet again.
      const b = await readBody();
      if (me.role !== 'teacher') return {code: 403, body: {error: 'Only teachers can reset a worksheet.'}};
      if (!sheet(b.lessonId)) return {code: 404, body: {error: 'Unknown worksheet.'}};
      delete store[keyOf(me.id, b.lessonId)];
      persist();
      return {code: 200, body: {ok: true}};
    }
    return {code: 404, body: {error: 'not found'}};
  }
  return {handle};
}

module.exports = {create, numeric, load, SHEETS};
