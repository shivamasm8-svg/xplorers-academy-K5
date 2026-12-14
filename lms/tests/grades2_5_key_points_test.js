'use strict';
// Grades 2-5 Key Points decks (KP_GRADE=2..5, default all): one deck per lesson, 3–5 cards, a visual model and a
// short activity on every card, a two-question ungraded check, Draft status, and words on every picture.
// Also renders each deck with the shared component (js/key-points.js) in a small DOM stand-in. Run from the repository root.
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const COUNTS = {2: {math: 9, elar: 12, science: 10}, 3: {math: 8, elar: 12, science: 10}, 4: {math: 9, elar: 12, science: 10}, 5: {math: 10, elar: 12, science: 10}};
const GRADES = process.env.KP_GRADE ? [process.env.KP_GRADE] : Object.keys(COUNTS);   // KP_GRADE=3 KP_SUBJECT=elar checks one set
const SETS = [];
for (const g of GRADES) for (const s of Object.keys(COUNTS[g])) if (!process.env.KP_SUBJECT || process.env.KP_SUBJECT === s) SETS.push({g, subject: s, n: COUNTS[g][s]});
const ctx = {window: {}, console};
vm.createContext(ctx);
for (const f of ['lms/js/visual-models.js'].concat(SETS.map(x => 'lms/js/grade' + x.g + '-' + x.subject + '-key-points.js'))) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
const decks = ctx.window.XA_KEY_POINTS || {}, V = ctx.window.XAVisuals;
const MODELS = new Set(['scene', 'tenframe', 'numberline', 'blocks', 'tiles', 'steps', 'chart']);
const hasWords = s => /[A-Za-z0-9]/.test(String(s || ''));
let checks = 0;
const ok = (v, m) => { assert.ok(v, m); checks++; };
const counts = {};
for (const {g, subject, n} of SETS) {
  const ck = 'grade-' + g + '-' + subject;
  counts[ck] = {decks: 0, cards: 0, activities: 0};
  for (let i = 1; i <= n; i++) {
    const id = 'grade-' + g + '-' + subject + '-lesson-' + i, k = decks[id];
    ok(k, id + ': has a Key Points deck');
    ok(k.level === 'g' + g && k.requireTry === true && /Draft/.test(k.status) && k.review, id + ': Grade ' + g + ' presentation, activities required, Draft — Needs Review');
    ok(k.bigIdea && k.intro, id + ': big idea and objective');
    ok(k.points.length >= 3 && k.points.length <= 5, id + ': 3–5 Key Point cards');
    ok(!k.practice || Array.isArray(k.practice.rounds), id + ': practice is optional');
    k.points.forEach((p, j) => {
      const where = id + ' card ' + (j + 1);
      ok(p.title && p.text && p.icon, where + ': title, one main idea and icon');
      ok(MODELS.has(p.demo.type) && p.demo.result, where + ': a visual model with a spoken/written result');
      if (p.demo.type !== 'scene') ok(V.model(p.demo) && V.describe(p.demo).length > 5, where + ': model draws and has a screen-reader description');
      (p.demo.items || []).forEach(it => ok(hasWords(it.label), where + ': every picture has a word label'));
      const t = p.tryIt;
      ok(t && t.prompt && t.done && ['choose', 'select', 'sequence'].includes(t.type), where + ': one small activity');
      const opts = t.options || t.steps || [];
      ok(opts.length >= 2 && opts.every(o => hasWords(o.label)), where + ': activity choices have words, not pictures alone');
      if (t.type === 'choose') ok(Number.isInteger(t.answer) && t.answer >= 0 && t.answer < opts.length, where + ': answer index in range');
      if (t.type === 'select') ok(opts.some(o => o.ok) && opts.some(o => !o.ok), where + ': select has right and wrong choices');
      counts[ck].cards++; counts[ck].activities++;
    });
    ok(k.check.length === 2 && k.check.every(q => q.q && q.options.length >= 2 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length), id + ': two-question understanding check');
    ok(Array.isArray(k.vocabulary) && k.vocabulary.length >= 1 && k.vocabulary.every(v => v[0] && v[1]), id + ': word bank');
    counts[ck].decks++;
  }
}

/* ---------- render each deck with the shared component (no browser): gate needs every card's activity ---------- */
const store = {};
const el = () => ({innerHTML: '', setAttribute() {}, addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, classList: {add() {}, remove() {}, toggle() {}}});
const rctx = {window: {}, console, localStorage: {getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }},
  document: {addEventListener() {}, activeElement: null, querySelector() { return null; }}, matchMedia: () => ({matches: false})};
rctx.window = rctx; vm.createContext(rctx);
for (const f of ['lms/js/visual-models.js'].concat(SETS.map(x => 'lms/js/grade' + x.g + '-' + x.subject + '-key-points.js'), ['lms/js/key-points.js'])) vm.runInContext(fs.readFileSync(f, 'utf8'), rctx);
const KP = rctx.XAKeyPoints;
for (const {g, subject, n} of SETS) for (let i = 1; i <= n; i++) {
  const l = {id: 'grade-' + g + '-' + subject + '-lesson-' + i}, k = decks[l.id], key = 'xa.kp.guest.' + l.id;
  const html = KP.render(l, {});
  ok(html.includes('class="kp kp-g' + g + '"') && /Key Point 1 of /.test(html) && /Listen/.test(html) && /Replay Example/.test(html), l.id + ': renders card 1 with Listen and Replay Example');
  ok(/Do the activity on every card \(0 of \d\)/.test(html) && !/data-practice/.test(html), l.id + ': gate lists the card activities; no practice section');
  ok(KP.renderLocked(l).indexOf(k.points[0].title) >= 0, l.id + ': locked view lists the card titles');
  const all = k.points.map((_, j) => j), check = {}; k.check.forEach((q, j) => { check[j] = q.answer; });
  store[key] = JSON.stringify({card: 0, viewed: all, tried: {}, check});
  ok(!KP.ready(l), l.id + ': not complete until every card activity is done');
  const tried = {}; all.slice(0, -1).forEach(j => { tried[j] = true; });
  store[key] = JSON.stringify({card: 0, viewed: all, tried, check});
  ok(!KP.ready(l), l.id + ': one activity left keeps it locked');
  tried[all.length - 1] = true;
  store[key] = JSON.stringify({card: 2, viewed: all, tried, check: {0: k.check[0].answer}});
  ok(!KP.ready(l), l.id + ': check must be answered');
  store[key] = JSON.stringify({card: 2, viewed: all, tried, check});
  ok(KP.ready(l), l.id + ': complete after all cards, all activities and the check');
  const resumed = KP.render(l, {});
  ok(/Key Point 3 of /.test(resumed) && /All done! You can continue\./.test(resumed), l.id + ': resumes at the saved card, gate open');
  ok(KP.points(l).length === k.points.length, l.id + ': lesson key point text for the runtime');
}
// Pre-K decks keep their own gate (practice, no per-card requirement).
vm.runInContext(fs.readFileSync('lms/js/prek-science-key-points.js', 'utf8'), rctx);
const pk = {id: 'pre-k-science-lesson-1'}, pkHtml = KP.render(pk, {});
ok(/data-practice/.test(pkHtml) && !/Do the activity on every card/.test(pkHtml) && /Finish the three steps/.test(pkHtml) && !/kp-g1/.test(pkHtml), 'Pre-K decks are unchanged: practice gate, three steps, no Grade 1 class');
console.log('PASS Grades 2-5 Key Points: ' + checks + ' checks. ' + JSON.stringify(counts));
