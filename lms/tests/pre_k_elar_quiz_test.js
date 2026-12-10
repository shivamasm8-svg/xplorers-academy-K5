const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const root = path.resolve(__dirname, '..');
const context = { window: {}, console };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'curriculum/production/pre-k-elar.js'), 'utf8'), context);
const lessons = context.window.XA_PRODUCTION_LESSONS;
const standards = context.window.XA_PRODUCTION_STANDARDS;
assert.strictEqual(lessons.length, 10, 'expected ten Pre-K English lessons');
assert.ok(standards.length >= 18, 'expected verified Pre-K guideline registry');
const codes = new Set(standards.map(s => s.code));
const questionIds = new Set();
for (const lesson of lessons) {
  assert.strictEqual(lesson.grade, 'pre-k');
  assert.strictEqual(lesson.subject, 'elar');
  assert.strictEqual(lesson.contentStatus, 'draft');
  assert.strictEqual(lesson.verificationStatus, 'needs-review');
  assert.strictEqual(lesson.videoStatus, 'available');
  assert.ok(/^\/lms\/videos\/[a-z0-9-]+\.mp4$/.test(lesson.video.url), `video url ${lesson.id}`);
  assert.strictEqual(lesson.worksheetStatus, 'available');
  assert.strictEqual(lesson.answerKeyStatus, 'available');
  assert.strictEqual(lesson.worksheet.questions.length, lesson.quiz.questions.length + 1, 'quiz tasks plus one draw-and-tell task');
  assert.strictEqual(lesson.answerKey.answers.length, lesson.worksheet.questions.length);
  lesson.worksheet.questions.forEach(item => {
    assert.ok(typeof item.prompt === 'string' && item.prompt.length, `worksheet prompt ${lesson.id}`);
    assert.ok(item.answer && item.explanation, `worksheet answer ${lesson.id}`);
    if (item.response !== 'draw') assert.ok(item.choices.includes(item.answer) || item.response === 'order', `worksheet answer not a choice ${lesson.id}`);
  });
  assert.strictEqual(lesson.quiz.questions.length, 4);
  lesson.guidelineIdentifiers.forEach(code => assert.ok(codes.has(code), `unregistered guideline ${code}`));
  lesson.quiz.questions.forEach(question => {
    assert.ok(!questionIds.has(question.id), `duplicate question ${question.id}`);
    questionIds.add(question.id);
    assert.strictEqual(question.lessonId, lesson.id);
    assert.ok(question.guidelineIdentifiers.every(code => codes.has(code)));
    assert.ok(question.explanation && question.hint && question.accessibilityText);
    assert.strictEqual(question.contentStatus, 'draft');
    assert.strictEqual(question.verificationStatus, 'needs-review');
    assert.strictEqual(question.reviewStatus, 'pending');
    if (question.type === 'mc') assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length);
    if (question.type === 'tf') assert.strictEqual(typeof question.answer, 'boolean');
    if (question.type === 'order') assert.deepStrictEqual(question.items.map((_, i) => i), question.answer);
    assert.strictEqual(new Set(question.options).size, question.options.length, `duplicate choices ${question.id}`);
  });
}
assert.strictEqual(lessons[0].previousLessonId, null);
assert.strictEqual(lessons[9].nextLessonId, null);
console.log(`Pre-K English quiz validation passed: ${lessons.length} lessons, ${questionIds.size} questions.`);
