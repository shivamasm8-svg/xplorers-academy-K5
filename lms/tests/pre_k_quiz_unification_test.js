const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const calls = [];
const box = { textContent: '' };
const context = { window: {}, document: { querySelector: () => box }, console: { error: () => {} }, App: { playQuiz: () => calls.push('old') } };
context.window.App = context.App;
vm.createContext(context);
vm.runInContext(fs.readFileSync('lms/js/legacy-math-adapter.js', 'utf8'), context);
for (const grade of ['pre-k', 'kindergarten', 'grade-1', 'grade-2', 'grade-3', 'grade-4', 'grade-5', 'grade-6', 'grade-7', 'grade-8']) for (const subject of ['math', 'elar', 'science']) {
  const lesson = { id: `${grade}-${subject}-lesson-1`, grade, subject, quiz: { questions: [{ prompt: 'Question', options: ['Yes'], answer: 0 }] } };
  assert.strictEqual(context.window.PreKQuizAdapter.open(lesson, null, null), false);
  assert.match(box.textContent, /Development error/);
  let received;
  context.FrontPageInteractiveQuiz = context.window.FrontPageInteractiveQuiz = { open: options => { received = options; return true; } };
  assert.strictEqual(context.window.PreKQuizAdapter.open(lesson, null, null), true);
  assert.strictEqual(received.lesson, lesson);
  delete context.window.FrontPageInteractiveQuiz;
}
assert.deepStrictEqual(calls, []);
assert.strictEqual(context.window.PreKQuizAdapter.available({grade:'grade-9',quiz:{questions:[{}]}}), false);
console.log('PASS Pre-K, Kindergarten, Grade 1 and Grade 2 subjects require the interactive renderer without falling back to the old player');
