const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const source = fs.readFileSync('lms/js/legacy-math-adapter.js', 'utf8');
const calls = [];
const context = { window: {}, App: { playQuiz: (...args) => calls.push(args) } };
context.window.App = context.App;
vm.createContext(context);
vm.runInContext(source, context);

const lesson = {
  id: 'pre-k-math-lesson-1',
  grade: 'pre-k',
  subject: 'math',
  title: 'Counting Stars',
  guidelineIdentifiers: ['PK.V.A.1'],
  quiz: { questions: [{ questionType: 'mc', prompt: 'How many?', choices: ['1', '2'], correctAnswer: 1, explanation: 'Count them.' }] }
};

assert.strictEqual(context.window.PreKQuizAdapter.open(lesson, null, null), true);
assert.strictEqual(context.window.SharedQuizAdapter.open(lesson, null, null), true);
assert.strictEqual(calls.length, 2);
assert.strictEqual(calls[0][1].deferredCheck, true);
assert.strictEqual(calls[0][2], 'selfpaced');
assert.deepStrictEqual(calls[0][1].questions, calls[1][1].questions);
const normalized = calls[0][1].questions[0];
assert.strictEqual(normalized.type, 'mc');
assert.deepStrictEqual(Array.from(normalized.options), ['1', '2']);
assert.strictEqual(normalized.answer, 1);
assert.strictEqual(normalized.explain, 'Count them.');
assert.strictEqual(normalized.accessibilityText, '');
assert.ok(fs.readFileSync('lms/js/curriculum-runtime.js', 'utf8').includes("l.grade==='pre-k'&&window.PreKQuizAdapter"));
console.log('PASS Pre-K Math, English, and Science lesson quizzes use the canonical homepage adapter configuration');
