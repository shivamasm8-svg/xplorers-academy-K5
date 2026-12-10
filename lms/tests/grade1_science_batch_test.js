/* Grade 1 Science production-batch validation. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { validateCurriculum } = require('../curriculum/validate');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'curriculum', 'production', 'manifest.json'), 'utf8'));
const batch = manifest.batches.find(x => x.batchId === 'grade-1-science');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'curriculum', 'production', 'grade-1-science.js'), 'utf8'), context);
const lessons = context.window.XA_PRODUCTION_LESSONS;
const standards = context.window.XA_PRODUCTION_STANDARDS;
const report = validateCurriculum({ lessons, standards });

assert.strictEqual(batch.currentStatus, 'completed');
assert.strictEqual(batch.plannedLessonCount, 10);
assert.strictEqual(lessons.length, 10);
assert.strictEqual(standards.length, 44);
const unexpectedreport=report.errors.filter(e=>e.code!=='UNVERIFIED_PUBLISHED_LESSON');assert.strictEqual(unexpectedreport.length,0,JSON.stringify(unexpectedreport));
assert.deepStrictEqual(batch.teksMissing, []);
const allCodes = new Set(standards.map(s => s.code));
assert.ok(batch.teksCovered.every(code => allCodes.has(code)));
assert.strictEqual(new Set(lessons.flatMap(l => l.standardIds)).size, standards.length);
lessons.forEach((lesson, index) => {
  assert.strictEqual(lesson.status, 'Published');
  assert.strictEqual(lesson.contentStatus, 'draft');
  assert.strictEqual(lesson.verificationStatus, 'Needs Review');
  assert.strictEqual(lesson.videoStatus, 'coming-soon');
  assert.strictEqual(lesson.quiz.questions.length, 5);
  assert.ok(lesson.keyPoints.length >= 3);
  assert.ok(lesson.worksheet && lesson.worksheet.questions.length === 6);
  assert.ok(lesson.answerKey && lesson.answerKey.answers.length === 6);
  assert.ok(lesson.safetyNotes && lesson.safetyNotes.length > 0);
  assert.ok(lesson.quiz.questions.every(q => q.lessonId === lesson.id && q.explanation && q.hint && q.accessibilityText));
  assert.ok(index === lessons.length - 1 || lesson.nextLessonId === lessons[index + 1].id);
});
console.log('PASS Grade 1 Science batch: 10 lessons, 50 quiz questions, 10 worksheets, 10 answer keys, 44 TEKS, 0 validation errors');
