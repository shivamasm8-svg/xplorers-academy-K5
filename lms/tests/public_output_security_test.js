'use strict';
// The committed public curriculum is current, sanitized, and the only curriculum the
// browser loads. Quiz data stays exactly as authored.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const {build, EXPECTED} = require('../server/generate-public-curriculum');
const {scanScript, scanValue} = require('../server/public-scan');
const PublicAssets = require('../server/public-assets');

const lms = path.join(__dirname, '..');
const publicDir = path.join(lms, 'generated-public', 'curriculum');
const fresh = build();

// 1. Counts and freshness.
assert.deepStrictEqual(
  {sources: fresh.stats.sources, sourceLessons: fresh.stats.sourceLessons, overrides: fresh.stats.overrides, publicLessons: fresh.stats.publicLessons},
  EXPECTED, 'expected 22 sources, 234 source lessons, 7 overrides, 227 public lessons');
for (const [name, content] of Object.entries(fresh.files))
  assert.strictEqual(fs.readFileSync(path.join(publicDir, name), 'utf8').replace(/\r\n/g, '\n'), content, name + ' is stale: run node lms/server/generate-public-curriculum.js');
assert.deepStrictEqual(build(), fresh, 'generation is deterministic');
const manifest = JSON.parse(fresh.files['precedence.json']);
assert.strictEqual(manifest.length, 7);
manifest.forEach(m => assert.ok(/pilots$/.test(m.excludedSource) && m.authoritativeSource && m.id.startsWith(m.authoritativeSource), 'documented override ' + m.id));

// 2. Every public file passes the protected-data scan.
for (const name of fs.readdirSync(publicDir).filter(n => n.endsWith('.js'))) {
  const findings = scanScript(fs.readFileSync(path.join(publicDir, name), 'utf8'), name);
  assert.deepStrictEqual(findings, [], 'protected data in ' + name);
}

// 3. The browser loads only sanitized curriculum, and every script is publicly servable.
const html = fs.readFileSync(path.join(lms, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/document\.baseURI \+ '([^'"]+\.js)"/g)].map(m => m[1]);
assert.ok(scripts.length > 30, 'index.html script list');
assert.ok(!scripts.some(s => /^data\/|curriculum\/production\//.test(s)), 'index.html loads unsanitized curriculum');
for (const s of scripts) assert.ok(PublicAssets.resolve('/lms/' + s), 'index.html script is not publicly approved: ' + s);
const curriculumScripts = scripts.filter(s => s.startsWith('generated-public/'));
// The Pre-K ELAR worksheets (student-safe build) load after pre-k-elar.js and are scanned with everything else below.
assert.ok(curriculumScripts.indexOf('generated-public/curriculum/pre-k-elar-worksheets.js') > curriculumScripts.indexOf('generated-public/curriculum/pre-k-elar.js'), 'ELAR worksheets load after the ELAR lessons');
// Authored worksheets (lms/server/worksheet-sets.js, Kindergarten to Grade 5) are student-safe builds too; each
// loads after its grade's lesson scripts and is scanned below with everything else.
const authoredSheets = require('../server/worksheet-sets').SETS.filter(s => s.grade !== 'pre-k').map(s => ({grade: s.grade, file: s.public.replace(/^lms\//, '')}));
authoredSheets.forEach(s => assert.ok(curriculumScripts.indexOf(s.file) > curriculumScripts.indexOf('generated-public/curriculum/' + s.grade + '-science.js'), s.file + ' loads after the ' + s.grade + ' lessons'));
assert.strictEqual(curriculumScripts.length, 24 + authoredSheets.length, 'math + 2 pilot + 20 production curriculum scripts + Pre-K ELAR worksheets + authored worksheets');

// 4. Simulated student browser globals.
const win = {};
for (const s of curriculumScripts) vm.runInNewContext(fs.readFileSync(path.join(lms, s), 'utf8'), {window: win}, {filename: s});
const effective = new Map();
(win.XA_PILOTS || []).concat(win.XA_PRODUCTION_LESSONS || []).forEach(l => effective.set(l.id, l));
assert.strictEqual(effective.size, 227, 'browser sees 227 unique lessons');
assert.strictEqual((win.XA_PILOTS || []).length + (win.XA_PRODUCTION_LESSONS || []).length, 227, 'no duplicate lesson records reach the browser');
for (const l of effective.values()) {
  assert.ok(!('answerKey' in l) && !('answerKeyUrl' in l), 'answer key reached browser: ' + l.id);
  for (const q of (l.worksheet && l.worksheet.questions) || []) {
    if (q && typeof q === 'object') for (const k of ['answer', 'answers', 'explanation', 'acceptable', 'acceptableAnswers']) assert.ok(!(k in q), 'worksheet ' + k + ' reached browser: ' + l.id);
  }
}
for (const g of win.XP_CONTENT.grades) for (const w of g.worksheets || []) {
  assert.ok(!('pdf' in w), 'protected worksheet PDF link: ' + w.id);
  for (const p of w.problems) assert.deepStrictEqual(Object.keys(p).sort(), ['q', 'section'], 'worksheet answer field: ' + w.id);
}
assert.deepStrictEqual(scanValue(JSON.parse(JSON.stringify(win)), 'window'), []);

// 5. Quiz data is byte-for-byte what the sources define.
const sourceWin = {};
for (const f of fs.readdirSync(path.join(lms, 'curriculum', 'production')).filter(n => n.endsWith('.js')))
  vm.runInNewContext(fs.readFileSync(path.join(lms, 'curriculum', 'production', f), 'utf8'), {window: sourceWin});
for (const f of ['pilots', 'nonmath-pilots']) vm.runInNewContext(fs.readFileSync(path.join(lms, 'data', f + '.js'), 'utf8'), {window: sourceWin});
const sourceById = new Map((sourceWin.XA_PRODUCTION_LESSONS || []).map(l => [l.id, l]));
for (const l of sourceWin.XA_PILOTS || []) if (!sourceById.has(l.id)) sourceById.set(l.id, l);
for (const l of effective.values()) assert.deepStrictEqual(JSON.parse(JSON.stringify(l.quiz)), JSON.parse(JSON.stringify(sourceById.get(l.id).quiz)), 'quiz changed: ' + l.id);
const mathSource = {window: {}};
vm.runInNewContext(fs.readFileSync(path.join(lms, 'data', 'content.js'), 'utf8'), mathSource);
mathSource.window.XP_CONTENT.grades.forEach((g, i) => assert.deepStrictEqual(JSON.parse(JSON.stringify(win.XP_CONTENT.grades[i].quizzes)), JSON.parse(JSON.stringify(g.quizzes)), 'Math quiz changed: grade ' + g.id));

// 6. The scanners fail closed.
assert.ok(scanValue({lesson: {answerKey: {answers: ['x']}}}, 't').length === 1);
assert.ok(scanValue({lesson: {worksheet: {questions: [{prompt: 'p', answer: 'x'}]}}}, 't').length === 1);
assert.ok(scanValue({lesson: {link: '/dist/Grade 1 Texas Math/Worksheets/Grade1_AnswerKey_ALL.pdf'}}, 't').length === 1);
assert.ok(scanValue({lesson: {path: 'C:\\Users\\someone\\x.js'}}, 't').length === 1);
assert.deepStrictEqual(scanValue({lesson: {quiz: {questions: [{answer: 1, explanation: 'ok'}]}, resourceStatus: {answerKey: 'available'}}}, 't'), [], 'approved quiz fields');
assert.strictEqual(PublicAssets.sanitizeWorksheetHtml('<section class="ws"><ol><li>Q<span class="a">Answer: 2</span></li></ol></section>'), null, 'worksheet sanitizer fails closed');

console.log('PASS public curriculum: 234 source lessons, 7 documented overrides, 227 sanitized public lessons; quiz data unchanged');
