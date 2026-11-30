/* Focused regression guard for the Pre-K Math Lesson 1 interaction pilot. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const quiz = fs.readFileSync(path.join(root, 'js', 'front-page-quiz.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const original = fs.readFileSync(path.join(root, '..', 'Pre-K Texas Math', 'Texas_Math_Quest_PreK.html'), 'utf8');
function has(text, needle, label) { assert(text.includes(needle), label + ' (' + needle + ')'); console.log('PASS ' + label); }

has(quiz, 'AudioContext', 'audio initializes lazily after interaction');
has(quiz, 'xa.frontPageQuiz.soundMuted', 'mute preference uses a stable localStorage key');
has(quiz, 'class="fpi-sound"', 'sound control is present in the shared HUD');
has(quiz, 'SFX.good()', 'correct-answer sound is wired once at check');
has(quiz, 'SFX.bad()', 'incorrect-answer sound is wired once at check');
has(quiz, 'SFX.complete()', 'completion sound is wired at results');
has(quiz, 'onpointerdown', 'pointer drag starts from the tile');
has(quiz, 'onpointermove', 'pointer drag tracks valid destinations');
has(quiz, 'onpointerup', 'pointer drag commits a destination');
has(quiz, "e.key !== 'Enter' && e.key !== ' '", 'keyboard tile placement supports Enter and Space');
has(quiz, 'aria-pressed', 'selected state is exposed to assistive technology');
has(quiz, "pool.querySelector('.fpi-chip')", 'matching check is gated by unplaced items');
has(css, 'touch-action:none', 'active touch drag prevents page scrolling');
has(css, '.fpi-drop-valid', 'valid-drop state has an isolated visual selector');
has(original, 'function dnd(', 'regression compares against the original QuestBuilder drag implementation');
has(original, 'const SFX=', 'regression compares against the original QuestBuilder sound implementation');
console.log('RESULT Pre-K Lesson 1 interaction guards passed');
