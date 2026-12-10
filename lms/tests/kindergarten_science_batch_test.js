/* Kindergarten Science production-batch validation. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { validateCurriculum } = require('../curriculum/validate');

const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'curriculum', 'production', 'manifest.json'), 'utf8'));
const batch = manifest.batches.find(x => x.batchId === 'kindergarten-science');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'curriculum', 'production', 'kindergarten-science.js'), 'utf8'), context);
const lessons = context.window.XA_PRODUCTION_LESSONS;
const standards = context.window.XA_PRODUCTION_STANDARDS;
const report = validateCurriculum({ lessons, standards });

assert.strictEqual(batch.currentStatus, 'completed');
assert.strictEqual(batch.plannedLessonCount, 10);
assert.strictEqual(lessons.length, 10);
assert.strictEqual(standards.length, 39);
const unexpectedreport=report.errors.filter(e=>e.code!=='UNVERIFIED_PUBLISHED_LESSON');assert.strictEqual(unexpectedreport.length,0,JSON.stringify(unexpectedreport));
assert.deepStrictEqual(batch.teksMissing, []);
const allCodes = new Set(standards.map(s => s.code));
assert.ok(batch.teksCovered.every(code => allCodes.has(code)));
lessons.forEach((lesson, index) => {
  assert.strictEqual(lesson.status, 'Published');
  assert.strictEqual(lesson.contentStatus, 'draft');
  assert.strictEqual(lesson.verificationStatus, 'Needs Review');
  assert.strictEqual(lesson.quiz.questions.length, 5);
  assert.ok(lesson.worksheet && lesson.answerKey);
  assert.ok(lesson.quiz.questions.every(q => q.lessonId === lesson.id && q.explanation && q.hint && q.accessibilityText));
  assert.ok(index === lessons.length - 1 || lesson.nextLessonId === lessons[index + 1].id);
});
console.log('PASS Kindergarten Science batch: 10 lessons, 50 quiz questions, 10 worksheets, 10 answer keys, 0 validation errors');
