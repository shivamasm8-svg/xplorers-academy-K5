const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const calls = [];
const box = { textContent: '' };
const context = { window: {}, document: { querySelector: () => box }, console: { error: () => {} }, App: { playQuiz: () => calls.push('old') } };
context.window.App = context.App;
vm.createContext(context);
vm.runInContext(fs.readFileSync('lms/js/legacy-math-adapter.js', 'utf8'), context);
for (const subject of ['math', 'elar', 'science']) {
  const lesson = { id: `pre-k-${subject}-lesson-1`, grade: 'pre-k', subject, quiz: { questions: [{ prompt: 'Question', options: ['Yes'], answer: 0 }] } };
  assert.strictEqual(context.window.PreKQuizAdapter.open(lesson, null, null), false);
  assert.match(box.textContent, /Development error/);
  let received;
  context.FrontPageInteractiveQuiz = context.window.FrontPageInteractiveQuiz = { open: options => { received = options; return true; } };
  assert.strictEqual(context.window.PreKQuizAdapter.open(lesson, null, null), true);
  assert.strictEqual(received.lesson, lesson);
  delete context.window.FrontPageInteractiveQuiz;
}
assert.deepStrictEqual(calls, []);
console.log('PASS all Pre-K subjects require the interactive renderer without falling back to the old player');
