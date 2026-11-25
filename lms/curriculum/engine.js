/* Pure quiz/progression helpers shared by browser code and tests. */
function scoreQuestion(question, value) {
  if (question.type === 'multiple') return Array.isArray(value) && Array.isArray(question.answer) && value.length === question.answer.length && value.every(x => question.answer.includes(x));
  if (question.type === 'mc') return Number(value) === question.answer;
  if (question.type === 'tf') return String(value) === String(question.answer);
  return String(value == null ? '' : value).trim().toLowerCase() === String(question.answer).trim().toLowerCase();
}
function scoreQuiz(questions, answers) { const correct = questions.reduce((n, q, i) => n + (scoreQuestion(q, answers[i]) ? 1 : 0), 0); return { correct, total: questions.length, pct: questions.length ? Math.round(correct / questions.length * 100) : 0 }; }
function lessonReady(progress) { return !!(progress.videoWatched && progress.quizSubmitted && progress.keyPointsOpened && progress.worksheetCompleted); }
const XAQuizEngine = { scoreQuestion, scoreQuiz, lessonReady };
if (typeof module !== 'undefined' && module.exports) module.exports = XAQuizEngine;
if (typeof window !== 'undefined') window.XAQuizEngine = XAQuizEngine;
