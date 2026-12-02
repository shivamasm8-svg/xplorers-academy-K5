'use strict';
// Structure-aware scan of student-facing curriculum. Interactive quiz answers and
// explanations are approved (FrontPageInteractiveQuiz grades in the browser);
// answer keys, worksheet answers, teacher material, protected document links and
// private filesystem paths are not.
const vm = require('vm');

const ALWAYS_PRIVATE = new Set(['answerKeyUrl', 'teacherGuidance', 'teacherNotes', 'solution', 'solutions', 'rubric']);
const WORKSHEET_PRIVATE = new Set(['a', 'answer', 'answers', 'explain', 'explanation', 'explanations', 'acceptable', 'acceptableAnswers', 'acceptableAlternateResponses', 'pdf']);
const PUBLIC_URL = /^https:\/\/tea\.texas\.gov\//;   // published state standards
const BAD_STRING = [
  [/AnswerKey|answer[-_]key\S*\.(?:pdf|html?|json)/i, 'answer-key document reference'],
  [/private-data|registry\.json/i, 'private registry path'],
  [/(?:^|[^A-Za-z])[A-Za-z]:[\\/](?:Users|Windows|Program)/, 'absolute Windows path'],
  [/(?:^|\s|")\/(?:Users|home|var|etc|private)\//, 'absolute filesystem path'],
  [/\.pdf(?:$|[?#])/i, 'PDF document link']
];

function scanValue(value, label) {
  const findings = [];
  const walk = (v, path, inQuiz, inWorksheet) => {
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, path + '[' + i + ']', inQuiz, inWorksheet));
    if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        const p = path + '.' + k, quiz = inQuiz || k === 'quiz' || k === 'quizzes', sheet = !quiz && (inWorksheet || k === 'worksheet' || k === 'worksheets');
        if (k === 'answerKey' && !(typeof x === 'string' && /resourceStatus$/.test(path))) findings.push(p + ': answer key data');
        else if (ALWAYS_PRIVATE.has(k)) findings.push(p + ': ' + k);
        else if (sheet && WORKSHEET_PRIVATE.has(k)) findings.push(p + ': worksheet ' + k);
        walk(x, p, quiz, sheet);
      }
      return;
    }
    if (typeof v === 'string' && !inQuiz && !PUBLIC_URL.test(v)) {
      for (const [re, what] of BAD_STRING) if (re.test(v)) { findings.push(path + ': ' + what + ' (' + v.slice(0, 60) + ')'); break; }
    }
  };
  walk(value, label, false, false);
  return findings;
}

// Evaluate a generated curriculum script in isolation and scan every global it defines.
function scanScript(source, label) {
  const context = {window: {}};
  vm.runInNewContext(source, context, {timeout: 5000, filename: label});
  return scanValue(JSON.parse(JSON.stringify(context.window)), label);
}

module.exports = {scanValue, scanScript};
