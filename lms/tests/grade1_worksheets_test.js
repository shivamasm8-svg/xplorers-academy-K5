'use strict';
// Grade 1 interactive worksheets: authoring rules, public-output safety, quiz separation, server grading,
// teacher review and historical prompts. Run: node lms/tests/grade1_worksheets_test.js
// (needs the private files: node lms/server/generate-public-curriculum.js && node lms/server/build-worksheets.js)
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');

const repo = path.resolve(__dirname, '..', '..');
const {SETS} = require('../server/worksheet-sets');
const {build} = require('../server/build-worksheets');
const {checkWorksheets} = require('../server/worksheet-overlap');
const {scanScript} = require('../server/public-scan');
const IW = require('../server/interactive-worksheets');
const G1 = SETS.filter(s => s.grade === 'grade-1');
const read = rel => fs.readFileSync(path.join(repo, rel), 'utf8');
const run = (text, seed) => { const c = Object.assign({window: {}}, seed || {}); vm.createContext(c); vm.runInContext(text, c); return c.window; };
let checks = 0;
const ok = (v, m) => { assert.ok(v, m); checks++; };

(async () => {
  ok(G1.length >= 1 && G1[0].key === 'grade-1-math', 'Grade 1 Math is configured first');
  const built = build(undefined, G1.map(s => s.key)), again = build(undefined, G1.map(s => s.key));
  const totals = {};
  for (const set of G1) {
    const out = built[set.key];
    /* ---------- build: deterministic and committed ---------- */
    assert.deepStrictEqual([again[set.key].publicText, again[set.key].privateText], [out.publicText, out.privateText], set.key + ': same output on every run'); checks++;
    ok(read(set.public).replace(/\r\n/g, '\n') === out.publicText, set.key + ': committed public file is up to date (node lms/server/build-worksheets.js)');
    ok(fs.existsSync(path.join(repo, set.private)), set.key + ': private answer file exists');
    ok(!/\.gitignore/.test(set.private) && set.private.startsWith('lms/server/private-data/'), set.key + ': private file is in the git-ignored private-data folder');
    ok(/^lms\/curriculum\/worksheets\//.test(set.source), set.key + ': authoring source is outside the public allowlist');

    /* ---------- public output: no answers, look-fors or review notes ---------- */
    const pub = out.publicText;
    ok(scanScript(pub, set.public).length === 0, set.key + ': public scan finds no protected data');
    ok(!/"(answer|answers|acceptable|teacherGuidance|reviewNote|sourcePrompt|origin|allowOverlap|explanation)"\s*:/.test(pub), set.key + ': no private fields in the public file');
    const W = run(pub, {window: {XA_PRODUCTION_LESSONS: []}})[set.publicGlobal];
    const src = run(read(set.source))[set.sourceGlobal], priv = JSON.parse(fs.readFileSync(path.join(repo, set.private), 'utf8'));
    ok(Object.keys(W).filter(k => k.startsWith(set.prefix)).length === set.count && src.length === set.count, set.key + ': ' + set.count + ' worksheets');
    const ids = new Set();
    let auto = 0, review = 0;
    for (const s of src) {
      const w = W[s.lessonId];
      ok(w && w.version && w.contentStatus === 'draft' && w.verificationStatus === 'needs-review', s.lessonId + ': versioned, draft, needs review');
      ok(w.questions.length === s.worksheet.questions.length && w.questions.length >= set.minQuestions && w.questions.length <= set.maxQuestions, s.lessonId + ': question count');
      s.worksheet.questions.forEach((q, i) => {
        const p = w.questions[i];
        ok(!ids.has(q.id) && p.id === q.id, q.id + ': unique ID, same in public'); ids.add(q.id);
        ok(p.prompt === q.prompt && p.hint === q.hint && p.kind === q.kind, q.id + ': prompt, hint and kind published');
        ok(!('answer' in p) && !('acceptable' in p) && !('teacherGuidance' in p), q.id + ': no answer in public');
        if (q.kind === 'open') { review++; ok(p.requiresTeacherReview === true && q.teacherGuidance && !(q.answer), q.id + ': teacher-reviewed, look-fors private'); return; }
        auto++;
        const ans = [].concat(q.answer).map(String);
        // A typed answer (number / text) never appears in the hint, unless the prompt already shows it (an operand).
        const has = (text, a) => new RegExp('(^|[^0-9a-z])' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^0-9a-z]|$)', 'i').test(text);
        if (q.kind === 'number' || q.kind === 'text') ok(!ans.some(a => !has(p.prompt, a) && has(p.hint, a)), q.id + ': hint does not state the answer');
        const rec = (priv.lessons[s.lessonId].worksheet.find(x => x.index === i) || {}).fields || {};
        ok(rec.answer === (Array.isArray(q.answer) ? q.answer.join(', ') : String(q.answer)), q.id + ': answer stored privately');
      });
    }
    /* ---------- quiz separation: no worksheet question copies a public quiz ---------- */
    const exempt = new Set((priv.overlapExemptions || []).map(x => x.questionId + '|' + x.quizId));
    const findings = checkWorksheets(Object.fromEntries(src.map(s => [s.lessonId, s.worksheet]))).filter(f => !exempt.has(f.questionId + '|' + f.quizId));
    ok(findings.length === 0, set.key + ': no worksheet question copies a public quiz question, options, answer, explanation or hint: ' + JSON.stringify(findings.slice(0, 3)));
    (priv.overlapExemptions || []).forEach(x => ok(x.reason && x.reason.length > 20, x.questionId + ': exemption has a written reason'));
    ok(Array.isArray(priv.review) && priv.review.length === ids.size && priv.review.every(r => r.origin && (r.origin === 'new' || r.sourcePrompt) && (r.origin === 'preserved' || r.origin === 'new' || r.reviewNote)), set.key + ': every question logged for academic review');
    totals[set.key] = {worksheets: src.length, questions: ids.size, auto, review, preserved: priv.review.filter(r => r.origin === 'preserved').length, reauthored: priv.review.filter(r => r.origin === 'reauthored').length, adapted: priv.review.filter(r => r.origin === 'adapted').length};
  }

  /* ---------- the browser component accepts every Grade 1 authored worksheet ---------- */
  const doc = {addEventListener() {}, querySelector() { return null; }};
  const win = run(read('lms/js/interactive-worksheet.js'), {window: {}, document: doc, localStorage: {getItem() { return null; }, setItem() {}}, navigator: {}});
  for (const set of G1) {
    const W = run(read(set.public), {window: {XA_PRODUCTION_LESSONS: []}})[set.publicGlobal];
    for (const id of Object.keys(W).filter(k => k.startsWith(set.prefix))) ok(win.XAInteractiveWorksheet.supports({id, grade: 'grade-1', subject: set.subject, worksheet: W[id], worksheetStatus: 'available'}), id + ': interactive worksheet supported');
  }
  ok(!win.XAInteractiveWorksheet.supports({id: 'grade-1-math-lesson-1', grade: 'grade-1', subject: 'math', worksheet: {problems: [{q: 'x'}]}, worksheetStatus: 'available'}), 'printed Grade 1 worksheets without authored items stay non-interactive');

  /* ---------- server grading, teacher review and history ---------- */
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'g1ws-'));
  const student = {id: 'stu1', role: 'student'}, teacher = {id: 't1', role: 'teacher'}, other = {id: 't2', role: 'teacher'};
  const api = IW.create(dir, {canReview: (me, sid) => me.id === 't1' && sid === 'stu1', userName: id => ({stu1: 'Ana', t1: 'Ms. Lee'})[id]});
  const call = async (me, method, p, body, query) => {
    const url = new URL('http://x' + p + (query ? '?' + new URLSearchParams(query) : ''));
    return api.handle(p, method, me, url, async () => body);
  };
  ok(IW.decodeId(Buffer.from(['stu1', 'grade-1-math-lesson-1', '2026-01-01T00:00:00.000Z', '3'].join('\n')).toString('base64url')), 'review IDs accept Grade 1 lessons');
  for (const set of G1) {
    const src = run(read(set.source))[set.sourceGlobal];
    for (const s of src) {
      const qs = s.worksheet.questions, id = s.lessonId;
      const right = qs.map(q => q.kind === 'open' ? 'My drawing shows four equal parts.' : Array.isArray(q.answer) ? q.answer.slice().reverse().join(', ') : String(q.answer));
      const wrong = qs.map((q, i) => q.kind === 'open' ? right[i] : q.kind === 'number' ? String(Number(q.answer) + 1) : q.kind === 'multi' ? q.answer.slice(0, 1).concat(q.options.map(o => o.v).filter(v => q.answer.indexOf(v) < 0)).join(', ') : 'zz-not-it');
      let r = await call(student, 'GET', '/api/worksheet', null, {lessonId: id});
      ok(r.code === 200 && r.body.total === qs.length && !r.body.submitted, id + ': worksheet opens for a student');
      r = await call(student, 'POST', '/api/worksheet/draft', {lessonId: id, answers: right, flags: qs.map((_, i) => i === 1)});
      ok(r.code === 200, id + ': draft saved');
      r = await call(student, 'GET', '/api/worksheet', null, {lessonId: id});
      ok(r.body.draft && r.body.draft.answers[0] === right[0] && r.body.draft.flags[1] === true && r.body.draft.worksheetVersion === s.worksheet.version, id + ': draft restored with flags and version');
      r = await call(student, 'POST', '/api/worksheet/submit', {lessonId: id, answers: wrong});
      const graded = r.body.submitted.results;
      ok(graded.every((x, i) => qs[i].kind === 'open' ? x === null : x === false), id + ': wrong answers are marked not yet; teacher-review answers are null, never wrong');
      ok(!JSON.stringify(r.body).includes('"answer"') && !JSON.stringify(r.body).includes('teacherGuidance'), id + ': submission response holds no answers or look-fors');
      await call(student, 'POST', '/api/worksheet/retry', {lessonId: id});
      r = await call(student, 'POST', '/api/worksheet/submit', {lessonId: id, answers: right});
      const s2 = r.body.submitted, autoN = qs.filter(q => q.kind !== 'open').length;
      ok(s2.results.every((x, i) => qs[i].kind === 'open' ? x === null : x === true), id + ': correct answers (any order for choose-all) are marked correct');
      ok(s2.total === autoN && s2.correct === autoN && s2.score === (autoN ? 100 : null) && s2.pendingReview === qs.length - autoN && s2.attempt === 2, id + ': score counts only auto-graded items; attempt 2');
      ok(s2.prompts.every((p, i) => p.prompt === qs[i].prompt && p.id === qs[i].id), id + ': submission keeps each original prompt and ID');
    }
  }
  // Teacher Review: Grade 1 teacher-review answers appear for the right teacher only.
  let q = await call(teacher, 'GET', '/api/worksheet/reviews');
  const g1Items = q.body.items.filter(x => /^grade-1-/.test(x.lessonId));
  ok(g1Items.length > 0 && g1Items.every(x => x.grade === 'grade-1' && x.status === 'pending' && x.studentName === 'Ana'), 'teacher sees pending Grade 1 teacher-review answers');
  ok((await call(other, 'GET', '/api/worksheet/reviews')).body.items.length === 0, 'a teacher without this student sees none');
  ok((await call(student, 'GET', '/api/worksheet/reviews')).code === 403, 'students cannot open teacher review');
  const one = g1Items[0];
  let d = await call(teacher, 'GET', '/api/worksheet/review', null, {id: one.id});
  ok(d.code === 200 && d.body.item.response.note === 'My drawing shows four equal parts.' && !JSON.stringify(d.body).includes('teacherGuidance'), 'teacher opens the response; look-fors are not sent');
  ok((await call(other, 'GET', '/api/worksheet/review', null, {id: one.id})).code === 403, 'unrelated teacher gets 403');
  ok((await call(teacher, 'POST', '/api/worksheet/review', {id: one.id, status: 'reviewed', privateNote: 'Private: check fourths', feedback: 'Great equal parts!'})).code === 200, 'teacher saves review and feedback');
  let mine = await call(student, 'GET', '/api/worksheet', null, {lessonId: one.lessonId});
  const fb = mine.body.submitted.reviews[one.question - 1];
  ok(fb.status === 'reviewed' && fb.feedback === 'Great equal parts!' && !JSON.stringify(mine.body).includes('Private: check fourths'), 'student sees feedback, never the private note');
  ok((await call(teacher, 'GET', '/api/worksheet/review', null, {id: Buffer.from('stu1\ngrade-1-math-lesson-99\nx\n1').toString('base64url')})).code === 404, 'missing record returns 404');
  ok((await call(student, 'GET', '/api/worksheet', null, {lessonId: 'grade-1-math-lesson-99'})).code === 404, 'unknown worksheet returns 404');

  // History: an earlier version's work shows the prompts the student answered, labelled; never the new prompts.
  const file = path.join(dir, 'worksheet-submissions.json'), store = JSON.parse(fs.readFileSync(file, 'utf8'));
  const key = 'stu1|grade-1-math-lesson-2', rec = store[key];
  rec.submitted.worksheetVersion = 'g1-math-ws-v0';
  rec.submitted.items = rec.submitted.items.map((x, i) => Object.assign({}, x, {prompt: 'Earlier prompt ' + (i + 1)}));
  rec.history[0].worksheetVersion = 'g1-math-ws-v0'; delete rec.history[0].items;
  fs.writeFileSync(file, JSON.stringify(store));
  const api2 = IW.create(dir, {canReview: () => true});
  const h = (await api2.handle('/api/worksheet', 'GET', student, new URL('http://x/api/worksheet?lessonId=grade-1-math-lesson-2'), async () => ({}))).body.submitted;
  ok(h.historical === true && h.versionLabel === 'Earlier worksheet version: g1-math-ws-v0' && h.prompts[0].prompt === 'Earlier prompt 1', 'earlier-version work shows its own prompts with the version label');
  const queue = (await api2.handle('/api/worksheet/reviews', 'GET', teacher, new URL('http://x/api/worksheet/reviews'), async () => ({}))).body.items;
  const old = queue.find(x => x.lessonId === 'grade-1-math-lesson-2' && !x.current);
  ok(!old || old.prompt === 'Original activity prompt unavailable.', 'a missing earlier prompt is never guessed');
  // A worksheet that replaced a published version (ELAR v1 -> v2): v1 work without its own prompt copy shows the
  // published v1 prompts, word for word, labelled; never the new v2 prompts.
  for (const set of G1.filter(s => s.lessons)) {
    const lesson1 = set.prefix + '1', st2 = JSON.parse(fs.readFileSync(file, 'utf8')), r1 = st2['stu1|' + lesson1];
    const pubLessons = run(read(set.lessons))['XA_PRODUCTION_LESSONS'], old = pubLessons.find(l => l.id === lesson1).worksheet;
    const cur = run(read(set.public), {window: {XA_PRODUCTION_LESSONS: []}})[set.publicGlobal][lesson1];
    ok(cur.previousVersion === old.version, lesson1 + ': new worksheet names the published version it replaces (' + old.version + ')');
    r1.submitted.worksheetVersion = old.version; delete r1.submitted.items;
    fs.writeFileSync(file, JSON.stringify(st2));
    const api3 = IW.create(dir, {canReview: () => true});
    const v1 = (await api3.handle('/api/worksheet', 'GET', student, new URL('http://x/api/worksheet?lessonId=' + lesson1), async () => ({}))).body.submitted;
    ok(v1.historical && v1.versionLabel === 'Earlier worksheet version: ' + old.version, lesson1 + ': v1 work is labelled with its version');
    ok(v1.prompts.every((p, i) => p.prompt === (old.questions[i] ? old.questions[i].prompt : 'Original activity prompt unavailable.')), lesson1 + ': v1 work shows the published v1 prompts, or “Original activity prompt unavailable.”, never v2 prompts');
  }
  fs.rmSync(dir, {recursive: true, force: true});

  console.log('PASS Grade 1 worksheets: ' + checks + ' checks. ' + JSON.stringify(totals));
})().catch(e => { console.error('FAIL', e.stack || e.message); process.exit(1); });
