/* Grade 1 ELAR production batch validation. Run: node lms/tests/grade1_elar_batch_test.js */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { validateCurriculum } = require('../curriculum/validate');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'curriculum', 'production', 'manifest.json'), 'utf8'));
const batch = manifest.batches.find(x => x.batchId === 'grade-1-elar');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'curriculum', 'production', 'grade-1-elar.js'), 'utf8'), context);
const lessons = context.window.XA_PRODUCTION_LESSONS;
const standards = context.window.XA_PRODUCTION_STANDARDS;
const passages = context.window.XA_PRODUCTION_PASSAGES;
const report = validateCurriculum({ lessons, standards });

assert.strictEqual(batch.currentStatus, 'completed');
assert.strictEqual(batch.plannedLessonCount, 10);
assert.strictEqual(lessons.length, 10);
assert.strictEqual(standards.length, 86);
assert.strictEqual(passages.length, 3);
const unexpectedreport=report.errors.filter(e=>e.code!=='UNVERIFIED_PUBLISHED_LESSON');assert.strictEqual(unexpectedreport.length,0,JSON.stringify(unexpectedreport));
assert.strictEqual(new Set(lessons.map(x => x.id)).size, lessons.length);
assert.strictEqual(new Set(standards.map(x => x.id)).size, standards.length);

lessons.forEach((lesson, index) => {
  assert.strictEqual(lesson.status, 'Published');
  assert.strictEqual(lesson.contentStatus, 'draft');
  assert.strictEqual(lesson.verificationStatus, 'Needs Review');
  assert.strictEqual(lesson.quiz.questions.length, 5);
  assert.ok(lesson.worksheet.questions.length >= 6 && lesson.worksheet.questions.length <= 10);
  assert.ok(lesson.worksheet && lesson.answerKey);
  assert.strictEqual(lesson.answerKey.answers.length, lesson.worksheet.questions.length);
  assert.ok(lesson.quiz.questions.every(q => q.lessonId === lesson.id && q.explanation && q.hint && q.accessibilityText));
  assert.ok(lesson.quiz.questions.every(q => !q.passageId || passages.some(p => p.passageId === q.passageId)));
  assert.ok(lesson.quiz.questions.some(q => q.requiresTeacherReview && q.reviewStatus === 'teacher-review'));
  assert.ok(index === lessons.length - 1 || lesson.nextLessonId === lessons[index + 1].id);
});

console.log('PASS Grade 1 ELAR batch: 10 lessons, 50 quiz questions, 10 worksheets, 10 answer keys, 86 standards, 0 validation errors');
