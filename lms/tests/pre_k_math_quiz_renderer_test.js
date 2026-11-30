const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const root = path.join(__dirname, '..');
const contentContext = { window: {} };
vm.createContext(contentContext);
vm.runInContext(fs.readFileSync(path.join(root, 'data', 'content.js'), 'utf8'), contentContext);
const math = contentContext.window.XP_CONTENT.grades.find(g => g.id === 'PK');
const renderer = fs.readFileSync(path.join(root, 'js', 'front-page-quiz.js'), 'utf8');
const adapter = fs.readFileSync(path.join(root, 'js', 'legacy-math-adapter.js'), 'utf8');
const runtime = fs.readFileSync(path.join(root, 'js', 'curriculum-runtime.js'), 'utf8');

assert.strictEqual(math.quizzes.length, 6);
math.quizzes.forEach((quiz, index) => {
  assert.strictEqual(quiz.questions.length, 8, `Math lesson ${index + 1} question count`);
  quiz.questions.forEach(question => {
    assert.ok(question.explain, `Math lesson ${index + 1} explanation`);
    const type = question.type || 'mc';
    if (type === 'mc') assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length);
    if (type === 'tf') assert.strictEqual(typeof question.answer, 'boolean');
    if (type === 'input') assert.ok(question.answer);
    if (type === 'order') assert.ok(Array.isArray(question.items) && question.items.length);
    if (type === 'match') assert.ok(Array.isArray(question.pairs) && question.pairs.length);
  });
});
assert.ok(renderer.includes('FrontPageInteractiveQuiz'));
assert.ok(renderer.includes('AudioContext'));
assert.ok(renderer.includes('onpointerdown') && renderer.includes('onpointerup'));
assert.ok(adapter.includes('FrontPageInteractiveQuiz.open'));
// Exercise adapter dispatch and the unavailable-renderer path for both grades.
require('./pre_k_quiz_unification_test');
assert.ok(runtime.includes("'xa.lesson.'+id"));
console.log('PASS all six Pre-K Math quizzes use the canonical interactive renderer contract');
