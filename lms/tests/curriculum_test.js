/* Phase 3 unit tests. Run: node lms/tests/curriculum_test.js */
const assert = require('assert');
const { matchCurriculumRoute } = require('../curriculum/routes');
const { scoreQuestion, scoreQuiz, lessonReady } = require('../curriculum/engine');
const { validateCurriculum } = require('../curriculum/validate');
const fs = require('fs'), vm = require('vm');
const context = { window: {} }; vm.createContext(context); vm.runInContext(fs.readFileSync(require('path').join(__dirname, '..', 'data', 'pilots.js'), 'utf8'), context);
const pilots = context.window.XA_PILOTS;
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('PASS', name); }

test('valid grade route', () => assert.deepStrictEqual(matchCurriculumRoute('/grade-3'), { kind:'legacy', grade:'grade-3', subject:null, slug:null }));
test('invalid grade route', () => assert.strictEqual(matchCurriculumRoute('/grade-9/math/lesson-1'), null));
test('valid subject route', () => assert.deepStrictEqual(matchCurriculumRoute('/grade-3/science'), { kind:'legacy', grade:'grade-3', subject:'science', slug:null }));
test('academic hub route', () => assert.deepStrictEqual(matchCurriculumRoute('/academic-hub/grade-1/science/lesson-1'), { kind:'academic-hub', grade:'grade-1', subject:'science', slug:'lesson-1' }));
test('invalid subject route', () => assert.strictEqual(matchCurriculumRoute('/grade-3/history'), null));
test('published lesson filtering', () => assert.strictEqual(pilots.filter(x => x.status === 'Published').length, 0));
test('multiple-choice scoring', () => assert.strictEqual(scoreQuestion({type:'mc', answer:2}, 2), true));
test('multiple-select scoring', () => assert.strictEqual(scoreQuestion({type:'multiple', answer:[0,2]}, [0,2]), true));
test('multiple-select rejects incomplete answer', () => assert.strictEqual(scoreQuestion({type:'multiple', answer:[0,2]}, [0]), false));
test('quiz scoring', () => assert.deepStrictEqual(scoreQuiz([{type:'tf',answer:true},{type:'input',answer:'4'}], [true,'4']), {correct:2,total:2,pct:100}));
test('lesson completion requires all steps', () => assert.strictEqual(lessonReady({videoWatched:true,quizSubmitted:true,keyPointsOpened:true,worksheetCompleted:false}), false));
test('lesson completion succeeds when all steps are complete', () => assert.strictEqual(lessonReady({videoWatched:true,quizSubmitted:true,keyPointsOpened:true,worksheetCompleted:true}), true));
test('written responses remain teacher-reviewable', () => assert.strictEqual(pilots.find(x => x.subject==='elar').quiz.questions.some(q => q.type==='short'), true));
test('answer keys are separate fixture records', () => pilots.forEach(x => assert.ok(x.answerKey && x.answerKey.answers)));
test('missing-video state is represented without a URL', () => pilots.forEach(x => assert.strictEqual(x.video.url, '')));
test('curriculum validator rejects unverified published lessons', () => { const l = {...pilots[0], status:'Published', verificationStatus:'Unverified'}; const report = validateCurriculum({lessons:[l],standards:[]}); assert.ok(report.errors.some(e => e.code==='UNVERIFIED_PUBLISHED_LESSON')); });
console.log(`RESULT ${passed} passed, 0 failed`);
