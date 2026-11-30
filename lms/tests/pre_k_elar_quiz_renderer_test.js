const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const root = path.join(__dirname, '..');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'curriculum', 'production', 'pre-k-elar.js'), 'utf8'), context);
const lessons = context.window.XA_PRODUCTION_LESSONS;
const renderer = fs.readFileSync(path.join(root, 'js', 'front-page-quiz.js'), 'utf8');
const adapter = fs.readFileSync(path.join(root, 'js', 'legacy-math-adapter.js'), 'utf8');

assert.strictEqual(lessons.length, 10);
lessons.forEach((lesson, index) => {
  assert.strictEqual(lesson.id, `pre-k-elar-lesson-${index + 1}`);
  assert.strictEqual(lesson.quiz.questions.length, 4);
  lesson.quiz.questions.forEach(question => {
    assert.ok(question.explanation);
    const type = question.type || 'mc';
    if (type === 'mc') assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length);
    if (type === 'tf') assert.strictEqual(typeof question.answer, 'boolean');
    if (type === 'order') assert.ok(Array.isArray(question.items) && question.items.length);
  });
});
assert.ok(renderer.includes('q.type === \'order\''));
assert.ok(renderer.includes('q.type === \'tf\''));
assert.ok(adapter.includes('FrontPageInteractiveQuiz.open'));
console.log('PASS all ten Pre-K ELAR quizzes use the canonical interactive renderer contract');
