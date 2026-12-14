'use strict';
// Server-side grading for interactive Pre-K and Grade 1 worksheets.
// Answers are read from the private answer-key registry and never leave the server:
// a submission returns only correct/incorrect status, the score and completion.
// Draw-or-tell items (teacher review) are saved and never auto-scored.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// lessonId -> location of the worksheet inside the Math content (grades[g].worksheets[w]).
const SHEETS = {};
for (let i = 1; i <= 6; i++) SHEETS['pre-k-math-lesson-' + i] = {grade: 0, worksheet: i - 1};
// Items that a teacher reviews (0-based). They are saved, count as complete, and are never marked wrong.
const REVIEW = {'pre-k-math-lesson-4': [9]};
// Choose-all, ordering and two-part answers join several choice values, and a choice value may be a whole sentence, so they may be longer than one typed answer.
const MAX_ANSWER = 60, MAX_LIST = 400, MAX_NOTE = 280, MAX_STROKES = 40, MAX_POINTS = 300;

const lmsDir = path.resolve(__dirname, '..');
const registryFile = path.join(__dirname, 'private-data', 'answer-keys', 'registry.json');
const contentFile = path.join(lmsDir, 'generated-public', 'curriculum', 'math-content.js');
// Pre-K Science worksheets list prompts only (no answer choices exist), so every item is a
// draw-or-tell response for teacher review. Nothing is auto-scored; the private record must exist.
const scienceFile = path.join(lmsDir, 'generated-public', 'curriculum', 'pre-k-science.js');
// Authored worksheets (Pre-K ELAR, Grade 1 Math, ELAR and Science; lms/server/worksheet-sets.js): questions from
// the student-safe build, answers from the private file written by lms/server/build-worksheets.js. Each set loads on
// its own, so a missing private file turns off grading for that set only (fail closed); the others keep working.
const {SETS: AUTHORED} = require('./worksheet-sets.js');
const repoDir = path.resolve(lmsDir, '..');
const RESPONSE = {tell: 'Tell a grown-up', draw: 'Drawing', trace: 'Tracing / name writing', write: 'Written or spoken explanation'};
const authoredErrors = {};
function loadAuthored(set, out) {
  const ctx = {window: {XA_PRODUCTION_LESSONS: []}};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(repoDir, set.public), 'utf8'), ctx);
  // Lesson titles (display only): the public lessons, or the worksheet's own lesson title.
  const titles = {};
  if (set.lessons) {
    const lc = {window: {}};
    vm.createContext(lc);
    vm.runInContext(fs.readFileSync(path.join(repoDir, set.lessons), 'utf8'), lc);
    (lc.window.XA_PRODUCTION_LESSONS || []).forEach(l => { titles[l.id] = l.title; });
  }
  const priv = JSON.parse(fs.readFileSync(path.join(repoDir, set.private), 'utf8')), recs = priv.lessons || {}, history = priv.history || {};
  for (const [lessonId, w] of Object.entries(ctx.window[set.publicGlobal] || {})) {
    if (!lessonId.startsWith(set.prefix)) continue;
    const rec = recs[lessonId] || {worksheet: []}, title = titles[lessonId] || w.lessonTitle || lessonId, h = history[lessonId] || {};
    out[lessonId] = {id: lessonId, subject: set.subject, grade: set.grade, lessonTitle: title, title: title + ' · Worksheet', version: w.version, previousVersion: w.previousVersion || h.previousVersion,
      legacyPrompts: h.prompts || null,
      items: w.questions.map((q, i) => {
        if (q.requiresTeacherReview) return {id: q.id, kind: 'open', activityType: q.tag || null, prompt: q.prompt, review: true, responseType: RESPONSE[q.responseMode] || 'Teacher review'};
        const f = (rec.worksheet.find(x => x.index === i) || {}).fields || {};
        if (typeof f.answer !== 'string' || !f.answer) throw new Error('Missing answer for ' + lessonId + ' item ' + (i + 1));
        return {id: q.id, kind: q.kind, activityType: q.tag || null, prompt: q.prompt, answer: f.answer, accept: Array.isArray(f.acceptable) ? f.acceptable : [], review: false};
      })};
  }
}

// "● ● ●" -> 3, "4 cows" -> 4, "10" -> 10.
function numeric(value) {
  const s = String(value == null ? '' : value);
  const dots = (s.match(/●/g) || []).length;
  if (dots) return dots;
  const m = s.match(/-?\d+/);
  return m ? Number(m[0]) : null;
}
// Case, punctuation and spacing do not matter: "Mia's ribbon" = "mias ribbon", "1, 3, 4" = "1 3 4".
function normalize(value) {
  return String(value == null ? '' : value).toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9●★■▲◆♥]+/g, ' ').trim();
}
// A number answer may be given as the number alone ("4" for "4 birds", "3" for "● ● ●").
const numberAnswer = a => /^\s*-?\d+(\s+[a-z]+)?\s*$/i.test(String(a)) || /^[●\s]+$/.test(String(a)) && (String(a).match(/●/g) || []).length > 1;
function matches(answer, response) {
  if (!normalize(response)) return false;
  if (normalize(answer) === normalize(response)) return true;
  return numberAnswer(answer) && numeric(response) !== null && numeric(response) === numeric(answer) && /^\s*-?\d+\s*$/.test(String(response));
}
// Grade one auto-graded item by its kind. Multi-select compares the chosen set; number compares whole
// numbers; short text accepts the answer or an approved alternative (case, spacing and punctuation ignored).
function gradeItem(it, response) {
  const r = String(response == null ? '' : response);
  // Choice values are compared exactly first, so symbol answers (">", "<", "=") are graded too.
  if (it.kind !== 'multi' && it.kind !== 'number' && it.kind !== 'text' && r.trim() && r.trim() === String(it.answer).trim()) return true;
  if (!normalize(r)) return false;
  if (it.kind === 'multi') {
    const set = x => String(x).split(/\s*,\s*/).map(normalize).filter(Boolean).sort().join('|');
    return set(r) === set(it.answer);
  }
  if (it.kind === 'number') return /^\s*-?\d+\s*$/.test(r) && Number(r) === Number(it.answer);
  if (it.kind === 'text') return [it.answer].concat(it.accept || []).some(a => normalize(a) === normalize(r));
  return matches(it.answer, r);
}

let sheets = null;
function load() {
  if (sheets) return sheets;
  const registry = JSON.parse(fs.readFileSync(registryFile, 'utf8'));
  const context = {window: {}};
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(contentFile, 'utf8'), context);
  const content = context.window.XP_CONTENT;
  const out = {};
  for (const [lessonId, at] of Object.entries(SHEETS)) {
    const ws = content.grades[at.grade].worksheets[at.worksheet];
    const answers = {};
    for (const x of registry.math) {
      const p = x.path;
      if (p[0] === 'grades' && p[1] === at.grade && p[2] === 'worksheets' && p[3] === at.worksheet && p[4] === 'problems' && p[6] === 'a') answers[p[5]] = x.value;
    }
    const review = new Set(REVIEW[lessonId] || []);
    const items = ws.problems.map((pr, i) => {
      if (!review.has(i) && !Object.prototype.hasOwnProperty.call(answers, i)) throw new Error('Missing answer for ' + lessonId + ' item ' + (i + 1));
      return {id: lessonId + '-p' + (i + 1), activityType: pr.section || null, prompt: pr.q, section: pr.section, answer: answers[i], review: review.has(i), responseType: review.has(i) ? 'Drawing' : undefined};
    });
    const quiz = content.grades[at.grade].quizzes.filter(q => q.kind !== 'boss')[at.worksheet] || {};
    out[lessonId] = {id: ws.id, subject: 'math', lessonTitle: quiz.title || lessonId, title: ws.title, items};
  }
  const sci = {window: {}};
  vm.createContext(sci);
  vm.runInContext(fs.readFileSync(scienceFile, 'utf8'), sci);
  for (const l of (sci.window.XA_PRODUCTION_LESSONS || []).filter(x => x.grade === 'pre-k' && x.subject === 'science' && x.worksheet && (x.worksheet.questions || []).length)) {
    const rec = registry.lessons['pre-k-science--' + l.id];
    if (!rec || !Array.isArray(rec.worksheet) || rec.worksheet.length !== l.worksheet.questions.length) throw new Error('Missing private worksheet record for ' + l.id);
    // v2 activities are teacher-reviewed observations. Earlier (v1) worksheets reused the public quiz prompts,
    // so those prompts are shown (labelled) only when a teacher reviews a v1 submission.
    out[l.id] = {id: l.id, subject: 'science', lessonTitle: l.title, title: l.title + ' · Worksheet', version: l.worksheet.version, previousVersion: l.worksheet.previousVersion,
      legacyPrompts: (l.quiz && l.quiz.questions || []).map(q => q.prompt),
      items: l.worksheet.questions.map(q => ({id: q.id, activityType: q.activityType || null, prompt: q.prompt, review: true, responseType: [q.activityType, RESPONSE[q.responseMode] || 'Draw or tell a grown-up'].filter((x, k, all) => x && all.indexOf(x) === k).join(' · ')}))};
  }
  for (const set of AUTHORED) {
    try { const part = {}; loadAuthored(set, part); Object.assign(out, part); delete authoredErrors[set.key]; } catch (e) { authoredErrors[set.key] = e; }
  }
  // Reuse the published upper-grade worksheet prompts. Keep model answers private.
  for (const grade of [6,7,8]) {
    const g=content.grades.find(x=>String(x.id)===String(grade));
    g.quizzes.filter(q=>q.kind!=='boss').forEach((q,i)=>{
      const id='grade-'+grade+'-math-lesson-'+(i+1), w=g.worksheets[i];
      const answers=new Map(registry.math.filter(x=>x.path[1]===content.grades.indexOf(g)&&x.path[2]==='worksheets'&&x.path[3]===i&&x.path[4]==='problems'&&x.path[6]==='a').map(x=>[x.path[5],x.value]));
      out[id]={id,subject:'math',grade:'grade-'+grade,title:w.title,lessonTitle:q.title,items:w.problems.map((p,j)=>({
        id:id+'-p'+j,prompt:p.q,review:true,responseType:'Written response',answer:answers.get(j)
      }))};
    });
    for(const subject of ['science','elar']){
      const fn='grade-'+grade+'-'+subject, ctx={window:{}};
      vm.runInNewContext(fs.readFileSync(path.join(path.dirname(scienceFile),fn+'.js'),'utf8'),ctx);
      for(const l of ctx.window.XA_PRODUCTION_LESSONS){
        const record=registry.lessons[fn+'--'+l.id];
        out[l.id]={id:l.id,subject,grade:l.grade,title:l.title,lessonTitle:l.title,items:l.worksheet.questions.map((q,j)=>({
          id:l.id+'-p'+j,prompt:q.prompt||q,review:true,responseType:'Written response',answer:record?.worksheet?.[j]?.fields?.answer
        }))};
      }
    }
  }
  sheets = out;
  return sheets;
}

// Teacher review of draw-or-tell answers. Reviews live in their own file (submissions are never rewritten),
// keyed by student, lesson, attempt time and question. Statuses: pending (default), reviewed, needs-follow-up.
const STATUSES = ['pending', 'reviewed', 'needs-follow-up'];
const MAX_PRIVATE_NOTE = 1000, MAX_FEEDBACK = 500;
// Plain text only: control characters removed (line breaks kept), trimmed, length-limited. Rendered escaped.
function cleanText(v, max) {
  if (v == null) return '';
  if (typeof v !== 'string') return null;
  return v.replace(/\r\n?/g, '\n').replace(new RegExp('[\\u0000-\\u0009\\u000b-\\u001f\\u007f\\u200b-\\u200f\\u2028\\u2029\\ufeff]', 'g'), '').trim().slice(0, max);
}
const encodeId = parts => Buffer.from(parts.join('\n'), 'utf8').toString('base64url');
function decodeId(id) {
  if (typeof id !== 'string' || id.length > 400 || !/^[A-Za-z0-9_-]+$/.test(id)) return null;
  const parts = Buffer.from(id, 'base64url').toString('utf8').split('\n');
  if (parts.length !== 4 || !parts[0] || !/^(?:pre-k|kindergarten|grade-[1-5])-[a-z]+-lesson-\d+$/.test(parts[1]) || !parts[2] || !/^\d{1,2}$/.test(parts[3])) return null;
  return {userId: parts[0], lessonId: parts[1], at: parts[2], index: +parts[3]};
}

// Storage for drafts, submissions and reviews. The school server keeps them in two JSON files (this adapter);
// the cloud deployment passes a Postgres adapter with the same async interface (lms/server/cloud/worksheet-store.js).
//   get(userId, lessonId) -> {draft?, submitted?, history?} | null
//   saveDraft / submit / retry / reset (userId, lessonId[, value])
//   listForReview(userIds|null) -> [{userId, lessonId, rec}]       (userIds null = everyone)
//   reviews(keys) -> {key: review}       putReview(key, review)       drawing(userId, lessonId, s, index) -> strokes
const reviewKey = (userId, lessonId, at, index) => [userId, lessonId, at, index].join('|');
function fileStore(dataDir) {
  const file = path.join(dataDir, 'worksheet-submissions.json');
  let store = {};
  try { store = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { store = {}; }
  const persist = () => { const tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(store)); fs.renameSync(tmp, file); };
  const keyOf = (userId, lessonId) => userId + '|' + lessonId;
  const reviewFile = path.join(dataDir, 'worksheet-reviews.json');
  let reviews = {};
  try { reviews = JSON.parse(fs.readFileSync(reviewFile, 'utf8')); } catch (_) { reviews = {}; }
  const persistReviews = () => { const tmp = reviewFile + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(reviews)); fs.renameSync(tmp, reviewFile); };
  return {
    async get(userId, lessonId) { return store[keyOf(userId, lessonId)] || null; },
    async saveDraft(userId, lessonId, draft) {
      const k = keyOf(userId, lessonId), rec = store[k] || (store[k] = {});
      if (rec.submitted) return false;
      rec.draft = draft; persist(); return true;
    },
    async submit(userId, lessonId, submitted) {
      const k = keyOf(userId, lessonId), rec = store[k] || (store[k] = {});
      if (rec.submitted) return rec.submitted;
      submitted.attempt = (rec.history || []).length + 1;
      rec.submitted = submitted; delete rec.draft; persist(); return submitted;
    },
    async retry(userId, lessonId) {
      const rec = store[keyOf(userId, lessonId)];
      if (rec && rec.submitted) { rec.history = (rec.history || []).concat([rec.submitted]).slice(-20); delete rec.submitted; delete rec.draft; persist(); }
    },
    async reset(userId, lessonId) { delete store[keyOf(userId, lessonId)]; persist(); },
    async listForReview(userIds) {
      const allow = userIds ? new Set(userIds) : null;
      return Object.entries(store).map(([k, rec]) => { const cut = k.indexOf('|'); return {userId: k.slice(0, cut), lessonId: k.slice(cut + 1), rec}; })
        .filter(x => !allow || allow.has(x.userId));
    },
    async reviews(keys) { const out = {}; keys.forEach(k => { if (reviews[k]) out[k] = reviews[k]; }); return out; },
    async putReview(key, review) { reviews[key] = review; persistReviews(); },
    async drawing(userId, lessonId, s, index) { return ((s.sketches || [])[index]) || []; },
  };
}

// opts.canReview(me, studentId): may this teacher review this student? opts.userName(id): display name.
// opts.reviewableIds(me): optional list of student IDs this teacher may review (lets a database adapter filter early).
function create(dataDirOrStore, opts = {}) {
  const st = typeof dataDirOrStore === 'string' ? fileStore(dataDirOrStore) : dataDirOrStore;
  // Records without a version belong to the worksheet's previous version (if it has one).
  const versionOf = (rec, sh) => rec.worksheetVersion || (sh.previousVersion ? sh.previousVersion : sh.version);
  const sameVersion = (rec, sh) => versionOf(rec, sh) === sh.version;
  // What the student saw, per question: stored with the record; for older records without a stored copy,
  // the current sheet (same version) or the protected historical lookup (earlier version). Never the replacement prompt.
  const UNAVAILABLE = 'Original activity prompt unavailable.';
  const snapshot = sh => sh.items.map((it, i) => ({id: it.id || null, position: i + 1, prompt: it.prompt, activityType: it.activityType || null}));
  function promptsOf(rec, sh) {
    if (Array.isArray(rec.items) && rec.items.length === sh.items.length) return rec.items.map((x, i) => ({id: x.id || null, position: i + 1, prompt: typeof x.prompt === 'string' && x.prompt ? x.prompt : null, activityType: x.activityType || null}));
    if (sameVersion(rec, sh)) return snapshot(sh);
    // The historical lookup only describes the immediately previous version; any other version is unavailable.
    const legacy = sh.previousVersion && versionOf(rec, sh) === sh.previousVersion ? sh.legacyPrompts : null;
    return sh.items.map((_, i) => ({id: null, position: i + 1, prompt: (legacy && legacy[i]) || null, activityType: null}));
  }
  const versionLabel = (rec, sh) => sameVersion(rec, sh) ? '' : 'Earlier worksheet version: ' + (versionOf(rec, sh) || 'unknown');
  const promptFor = (sh, rec, i) => (promptsOf(rec, sh)[i] || {}).prompt || UNAVAILABLE;
  const canReview = (me, studentId) => me && me.role === 'teacher' && typeof opts.canReview === 'function' && !!opts.canReview(me, studentId);
  const nameOf = id => (typeof opts.userName === 'function' && opts.userName(id)) || 'Student';
  // What a learner may see about their own reviewed answers: status and feedback (never the private note).
  async function studentReviews(userId, lessonId, s) {
    if (!s || !Array.isArray(s.results)) return undefined;
    const keys = s.results.map((r, i) => reviewKey(userId, lessonId, s.at, i)), rv = await st.reviews(keys);
    return s.results.map((r, i) => {
      if (r !== null) return null;
      const x = rv[keys[i]] || {};
      return {status: x.status || 'pending', feedback: x.status && x.status !== 'pending' ? x.feedback || '' : ''};
    });
  }
  // Every teacher-review answer this teacher may see, newest first.
  async function queueFor(me) {
    const all = load(), out = [];
    const ids = typeof opts.reviewableIds === 'function' ? opts.reviewableIds(me) : null;
    const recs = (await st.listForReview(ids)).filter(x => all[x.lessonId] && canReview(me, x.userId));
    const keys = [];
    recs.forEach(({userId, lessonId, rec}) => [rec.submitted].concat(rec.history || []).filter(Boolean)
      .forEach(s => (s.results || []).forEach((r, i) => keys.push(reviewKey(userId, lessonId, s.at, i)))));
    const rv = keys.length ? await st.reviews(keys) : {};
    for (const {userId, lessonId, rec} of recs) {
      const sh = all[lessonId];
      for (const s of [rec.submitted].concat(rec.history || []).filter(Boolean)) {
        (s.results || []).forEach((r, i) => {
          if (r !== null || !sh.items[i] || !sh.items[i].review) return;
          const x = rv[reviewKey(userId, lessonId, s.at, i)] || {};
          out.push({id: encodeId([userId, lessonId, s.at, i]), studentId: userId, studentName: nameOf(userId), subject: sh.subject, grade: sh.grade || 'pre-k', lessonId, lessonTitle: sh.lessonTitle,
            worksheetTitle: sh.title, question: i + 1, prompt: promptFor(sh, s, i), promptLabel: versionLabel(s, sh), responseType: sh.items[i].responseType || 'Teacher review',
            submittedAt: s.at, attempt: s.attempt || 1, current: s === rec.submitted, status: x.status || 'pending', updatedAt: x.updatedAt || null});
        });
      }
    }
    return out.sort((a, b) => a.submittedAt < b.submittedAt ? 1 : a.submittedAt > b.submittedAt ? -1 : a.question - b.question);
  }
  // Locate one submitted answer for review; null if it does not exist or is not a teacher-review answer.
  async function findItem(ref) {
    const rec = await st.get(ref.userId, ref.lessonId), sh = load()[ref.lessonId];
    if (!rec || !sh || !sh.items[ref.index] || !sh.items[ref.index].review) return null;
    const s = [rec.submitted].concat(rec.history || []).filter(Boolean).find(x => x.at === ref.at);
    if (!s || !Array.isArray(s.results) || s.results[ref.index] !== null) return null;
    return {rec, sh, s};
  }

  function sheet(lessonId) {
    if (typeof lessonId !== 'string') return null;
    const all = load();
    return Object.prototype.hasOwnProperty.call(all, lessonId) ? all[lessonId] : null;
  }
  function clean(answers, sh) {
    if (!Array.isArray(answers) || answers.length !== sh.items.length) return null;
    return answers.map((a, i) => String(a == null ? '' : a).trim().slice(0, sh.items[i].review ? MAX_NOTE : /^(multi|order|slots|choice)$/.test(sh.items[i].kind) ? MAX_LIST : MAX_ANSWER));
  }
  // Drawings: up to 40 strokes of up to 300 points, each point [x, y] in 0–100. Anything else is dropped.
  function cleanSketches(sketches, sh) {
    return sh.items.map((it, i) => {
      const s = Array.isArray(sketches) ? sketches[i] : null;
      if (!it.review || !Array.isArray(s)) return [];
      return s.slice(0, MAX_STROKES).filter(Array.isArray).map(st => st.slice(0, MAX_POINTS)
        .filter(p => Array.isArray(p) && p.length === 2 && p.every(v => typeof v === 'number' && isFinite(v)))
        .map(p => p.map(v => Math.min(Math.max(Math.round(v * 10) / 10, 0), 100)))).filter(st => st.length);
    });
  }
  const flagsOf = (flags, n) => Array.isArray(flags) && flags.length === n ? flags.map(Boolean) : Array(n).fill(false);
  // The learner sees only their own answers, correct/incorrect status (null = teacher review), the score and completion.
  // Correct-answer values never leave the server.
  const publicSubmission = (s, sh) => s && {answers: s.answers, results: s.results, score: s.score, correct: s.correct, total: s.total, completed: true,
    worksheetVersion: sh ? versionOf(s, sh) || null : s.worksheetVersion || null, historical: sh ? !sameVersion(s, sh) : false, versionLabel: sh ? versionLabel(s, sh) : '',
    prompts: sh ? promptsOf(s, sh).map(p => ({id: p.id, position: p.position, prompt: p.prompt || UNAVAILABLE, activityType: p.activityType})) : undefined,
    pendingReview: s.pendingReview || 0, attempt: s.attempt || 1, at: s.at};

  // Returns {code, body} for each route, or null when the path is not ours.
  async function handle(p, method, me, url, readBody) {
    if (!p.startsWith('/api/worksheet')) return null;
    // Without the private registry (e.g. a fresh checkout before the generator runs) grading is unavailable.
    // Fail closed with a generic message; file paths and error details stay in the server log.
    try { load(); } catch (e) {
      console.error('[worksheet] grading unavailable: ' + (e && e.message || e) + ' (run: node lms/server/generate-public-curriculum.js)');
      return {code: 503, body: {error: 'Worksheet saving is not available right now.'}};
    }
    // An authored set's answers missing (fresh checkout before build-worksheets.js runs): fail closed for that set only.
    const broken = AUTHORED.filter(x => authoredErrors[x.key]);
    const askedFor = url && url.searchParams && url.searchParams.get('lessonId');
    if (broken.length && (askedFor || /^\/api\/worksheet\/(draft|submit|retry|reset)$/.test(p))) {
      const b = method === 'POST' ? await readBody() : {}, id = String(askedFor || (b && b.lessonId) || '');
      const set = broken.find(x => id.startsWith(x.prefix));
      if (set) {
        console.error('[worksheet] ' + set.key + ' grading unavailable: ' + (authoredErrors[set.key].message || authoredErrors[set.key]) + ' (run: node lms/server/build-worksheets.js)');
        return {code: 503, body: {error: 'Worksheet saving is not available right now.'}};
      }
      readBody = async () => b;
    }
    /* ---- teacher review (teachers only; every item re-checked against the teacher's classes) ---- */
    if (p === '/api/worksheet/reviews' || p === '/api/worksheet/review') {
      if (!me || me.role !== 'teacher') return {code: 403, body: {error: 'Only teachers can review worksheets.'}};
      if (p === '/api/worksheet/reviews' && method === 'GET') {
        const items = await queueFor(me);
        const counts = {pending: 0, reviewed: 0, 'needs-follow-up': 0};
        items.forEach(x => { counts[x.status]++; });
        return {code: 200, body: {items, counts}};
      }
      const posted = method === 'POST' ? (await readBody()) || {} : null;   // the request body can be read only once
      const ref = decodeId(posted ? posted.id : url.searchParams.get('id'));
      if (!ref) return {code: 400, body: {error: 'Unknown submission.'}};
      if (!canReview(me, ref.userId)) return {code: 403, body: {error: 'Not allowed.'}};
      const found = await findItem(ref);
      if (!found) return {code: 404, body: {error: 'Unknown submission.'}};
      const key = reviewKey(ref.userId, ref.lessonId, ref.at, ref.index);
      if (p === '/api/worksheet/review' && method === 'GET') {
        const {sh, s} = found, it = sh.items[ref.index], ans = String((s.answers || [])[ref.index] || ''), rv = (await st.reviews([key]))[key] || {};
        const drawing = await st.drawing(ref.userId, ref.lessonId, s, ref.index);
        return {code: 200, body: {item: {id: url.searchParams.get('id'), studentId: ref.userId, studentName: nameOf(ref.userId), subject: sh.subject, grade: sh.grade || 'pre-k', lessonId: ref.lessonId,
          lessonTitle: sh.lessonTitle, worksheetTitle: sh.title, question: ref.index + 1, prompt: promptFor(sh, s, ref.index), promptLabel: versionLabel(s, sh), responseType: it.responseType || 'Teacher review',
          submittedAt: s.at, attempt: s.attempt || 1,
          // Only the learner's own work: the grown-up note (if any) and the drawing strokes.
          response: {note: ans && ans !== '✏️ Drawing' ? ans : '', drawing: drawing || []},
          review: {status: rv.status || 'pending', privateNote: rv.privateNote || '', feedback: rv.feedback || '', updatedAt: rv.updatedAt || null,
            reviewedBy: rv.reviewerId ? nameOf(rv.reviewerId) : ''}}}};
      }
      if (p === '/api/worksheet/review' && method === 'POST') {
        const b = posted;
        if (!STATUSES.includes(b.status)) return {code: 400, body: {error: 'Choose Reviewed, Needs Follow-up, or Pending.'}};
        const privateNote = cleanText(b.privateNote, MAX_PRIVATE_NOTE), feedback = cleanText(b.feedback, MAX_FEEDBACK);
        if (privateNote === null || feedback === null) return {code: 400, body: {error: 'Notes must be plain text.'}};
        const review = {status: b.status, privateNote, feedback, reviewerId: me.id, updatedAt: new Date().toISOString()};
        await st.putReview(key, review);
        return {code: 200, body: {ok: true, status: b.status, updatedAt: review.updatedAt}};
      }
      return {code: 404, body: {error: 'not found'}};
    }
    if (p === '/api/worksheet' && method === 'GET') {
      const sh = sheet(url.searchParams.get('lessonId'));
      if (!sh) return {code: 404, body: {error: 'Unknown worksheet.'}};
      const lessonId = url.searchParams.get('lessonId'), rec = (await st.get(me.id, lessonId)) || {}, sub = publicSubmission(rec.submitted, sh) || null;
      if (sub) sub.reviews = await studentReviews(me.id, lessonId, rec.submitted);
      const draft = rec.draft && sameVersion(rec.draft, sh) ? rec.draft : null;
      return {code: 200, body: {total: sh.items.length, draft, submitted: sub}};
    }
    if (p === '/api/worksheet/draft' && method === 'POST') {
      const b = await readBody(), sh = sheet(b.lessonId);
      if (!sh) return {code: 404, body: {error: 'Unknown worksheet.'}};
      const answers = clean(b.answers, sh);
      if (!answers) return {code: 400, body: {error: 'Bad answers.'}};
      const draft = {answers, flags: flagsOf(b.flags, sh.items.length), sketches: cleanSketches(b.sketches, sh), worksheetVersion: sh.version, items: snapshot(sh), updatedAt: new Date().toISOString()};
      if (!(await st.saveDraft(me.id, b.lessonId, draft))) return {code: 409, body: {error: 'Worksheet already submitted.'}};
      return {code: 200, body: {ok: true, updatedAt: draft.updatedAt}};
    }
    if (p === '/api/worksheet/submit' && method === 'POST') {
      const b = await readBody(), sh = sheet(b.lessonId);
      if (!sh) return {code: 404, body: {error: 'Unknown worksheet.'}};
      const answers = clean(b.answers, sh);
      if (!answers) return {code: 400, body: {error: 'Bad answers.'}};
      const missing = answers.map((a, i) => a ? 0 : i + 1).filter(Boolean);
      if (missing.length) return {code: 400, body: {error: 'Finish every question before submitting.', missing}};
      // Teacher-review items are null: saved, complete, never counted as wrong.
      const results = sh.items.map((it, i) => it.review ? null : gradeItem(it, answers[i]));
      const graded = results.filter(r => r !== null), correct = graded.filter(Boolean).length;
      const submitted = await st.submit(me.id, b.lessonId, {answers, sketches: cleanSketches(b.sketches, sh), worksheetVersion: sh.version, items: snapshot(sh), results, correct: graded.length ? correct : null, total: graded.length,
        score: graded.length ? Math.round(correct / graded.length * 100) : null, pendingReview: results.length - graded.length, attempt: 1, at: new Date().toISOString()});
      return {code: 200, body: {submitted: publicSubmission(submitted, sh)}};
    }
    if (p === '/api/worksheet/retry' && method === 'POST') {
      // A learner may start a fresh attempt of their own worksheet; earlier attempts are kept.
      const b = await readBody();
      if (!sheet(b.lessonId)) return {code: 404, body: {error: 'Unknown worksheet.'}};
      await st.retry(me.id, b.lessonId);
      return {code: 200, body: {ok: true}};
    }
    if (p === '/api/worksheet/reset' && method === 'POST') {
      // Teachers can clear their own attempt so they can test the worksheet again.
      const b = await readBody();
      if (me.role !== 'teacher') return {code: 403, body: {error: 'Only teachers can reset a worksheet.'}};
      if (!sheet(b.lessonId)) return {code: 404, body: {error: 'Unknown worksheet.'}};
      await st.reset(me.id, b.lessonId);
      return {code: 200, body: {ok: true}};
    }
    return {code: 404, body: {error: 'not found'}};
  }
  return {handle};
}

module.exports = {create, fileStore, reviewKey, encodeId, decodeId, numeric, normalize, matches, gradeItem, load, SHEETS, REVIEW, authoredErrors};
