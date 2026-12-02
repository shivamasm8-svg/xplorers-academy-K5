'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { compileCurriculum, compileSources, compileMathContent } = require('../server/answer-key-generator');

const production = path.join(__dirname, '../curriculum/production');
const sources = fs.readdirSync(production).filter(name => name.endsWith('.js')).sort().map(name => [path.join(production, name), name.slice(0, -3)]);
sources.push([path.join(__dirname, '../data/pilots.js'), 'pilots']);
sources.push([path.join(__dirname, '../data/nonmath-pilots.js'), 'nonmath-pilots']);
let lessonCount = 0, privateCount = 0;
for (const [file, namespace] of sources) {
  const source = fs.readFileSync(file, 'utf8');
  const generated = compileCurriculum(source, namespace);
  assert.deepStrictEqual(generated, compileCurriculum(source, namespace), 'deterministic generation');
  const original = { window: {} }, sanitized = { window: {} };
  vm.runInNewContext(source, original, { timeout: 5000 });
  vm.runInNewContext(generated.script, sanitized, { timeout: 5000 });
  for (const name of ['XA_PRODUCTION_LESSONS', 'XA_PILOTS']) {
    if (!original.window[name]) continue;
    const oldLessons = JSON.parse(JSON.stringify(original.window[name]));
    const newLessons = JSON.parse(JSON.stringify(sanitized.window[name]));
    assert.strictEqual(newLessons.length, oldLessons.length);
    for (let i = 0; i < newLessons.length; i++) {
      assert.strictEqual(newLessons[i].id, oldLessons[i].id);
      assert.deepStrictEqual(newLessons[i].quiz, oldLessons[i].quiz, 'quiz answers and explanations must remain unchanged');
      assert.ok(!Object.hasOwn(newLessons[i], 'answerKey'));
      lessonCount++;
    }
  }
  privateCount += Object.keys(generated.registry).length;
}
assert.ok(lessonCount > 200 && privateCount > 200);
assert.throws(() => compileCurriculum('', '../unsafe'), /namespace/);
const simple = "window.XA_PILOTS=[{id:'duplicate',quiz:{questions:[]}}]";
assert.throws(() => compileSources([{namespace:'first',source:simple},{namespace:'second',source:simple}]), /Duplicate lesson IDs: duplicate/);
const result = compileSources(sources.map(([file, namespace]) => ({namespace, source:fs.readFileSync(file, 'utf8')})));
assert.strictEqual(result.manifest.length, 7);
let effective = 0;
for (const bundle of Object.values(result)) {
  const ctx = {window:{}};
  vm.runInNewContext(bundle.script, ctx);
  effective += (ctx.window.XA_PRODUCTION_LESSONS || []).length + (ctx.window.XA_PILOTS || []).length;
}
assert.strictEqual(effective, 227);
const mathSource = fs.readFileSync(path.join(__dirname,'../data/content.js'),'utf8');
const math = compileMathContent(mathSource);
const oldMath = {window:{}}, newMath = {window:{}};
vm.runInNewContext(mathSource,oldMath); vm.runInNewContext(math.script,newMath);
const oldGrades = JSON.parse(JSON.stringify(oldMath.window.XP_CONTENT.grades));
const newGrades = JSON.parse(JSON.stringify(newMath.window.XP_CONTENT.grades));
assert.ok(math.removed.length > 1000);
for (let i=0;i<oldGrades.length;i++) {
  assert.deepStrictEqual(newGrades[i].quizzes,oldGrades[i].quizzes);
  for (const worksheet of newGrades[i].worksheets || []) for (const problem of worksheet.problems || []) assert.ok(!Object.hasOwn(problem,'a'));
}
assert.ok(math.removed.some(x => x.path[4] === 'pdf'), 'worksheet PDF links (answer-key pages) are private');
for (const grade of newGrades) for (const worksheet of grade.worksheets || []) assert.ok(!Object.hasOwn(worksheet, 'pdf'));
assert.strictEqual(new Set(math.removed.map(x => x.id)).size, math.removed.length, 'unique Math asset IDs');
const excluded = Object.values(result).flatMap(bundle => bundle.excludedRecords.map(lesson => lesson.id)).sort();
assert.deepStrictEqual(excluded, result.manifest.map(m => m.id).sort(), 'overridden pilot records preserved for audit');
console.log('PASS deterministic curriculum generation: ' + sources.length + ' sources, ' + lessonCount + ' lessons, ' + privateCount + ' private records');
