const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const root = path.join(__dirname, '..');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'curriculum', 'production', 'pre-k-science.js'), 'utf8'), context);
const lessons = context.window.XA_PRODUCTION_LESSONS;
const renderer = fs.readFileSync(path.join(root, 'js', 'front-page-quiz.js'), 'utf8');
const adapter = fs.readFileSync(path.join(root, 'js', 'legacy-math-adapter.js'), 'utf8');

assert.strictEqual(lessons.length, 15);
lessons.forEach((lesson, index) => {
  assert.strictEqual(lesson.id, `pre-k-science-lesson-${index + 1}`);
  assert.strictEqual(lesson.quiz.questions.length, 5);
  lesson.quiz.questions.forEach(question => {
    assert.strictEqual(question.type, 'mc');
    assert.ok(question.explanation);
    assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length);
  });
});
assert.ok(renderer.includes('q.type === \'mc\''));
assert.ok(renderer.includes('SFX.good()') && renderer.includes('SFX.bad()'));
assert.ok(adapter.includes('FrontPageInteractiveQuiz.open'));
console.log('PASS all fifteen Pre-K Science quizzes use the canonical interactive renderer contract');
