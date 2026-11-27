const fs = require('fs');
const assert = require('assert');

const player = fs.readFileSync('lms/js/player.js', 'utf8');
const runtime = fs.readFileSync('lms/js/curriculum-runtime.js', 'utf8');
const adapter = fs.readFileSync('lms/js/legacy-math-adapter.js', 'utf8');
const app = fs.readFileSync('lms/js/app.js', 'utf8');

function pass(name, fn) { fn(); console.log(`PASS ${name}`); }

pass('all curriculum subjects use the shared quiz adapter', () => {
  assert(runtime.includes('SharedQuizAdapter.open'));
  assert(adapter.includes('deferredCheck: true'));
  assert(!runtime.includes('var qs=l.quiz.questions,box=document.querySelector'));
});
pass('homepage and lesson quizzes use the same gated player mode', () => {
  assert(app.includes('deferredCheck:true'));
  assert(!app.includes('deferredCheck:!!quiz.deferredCheck'));
  assert(adapter.includes('n.answer = q.answer !== undefined ? q.answer : q.correctAnswer'));
});
pass('shared player supports gated checking and passage questions', () => {
  assert(player.includes('id="check-answer" disabled'));
  assert(player.includes('q.passage'));
  assert(player.includes('Next Question'));
  assert(player.includes('aria-live="polite"'));
});
pass('shared player supports multiple select and teacher review', () => {
  assert(player.includes("q.type==='multiple'"));
  assert(player.includes("q.type==='input'||q.type==='short'||q.type==='numeric'"));
  assert(player.includes("reviewStatus:review?'teacher-review'"));
  assert(player.includes('reviewCount'));
});
console.log('RESULT shared quiz workflow checks passed');
