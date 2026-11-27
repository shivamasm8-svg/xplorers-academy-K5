const assert=require('assert');
const fs=require('fs');
const vm=require('vm');
const code=fs.readFileSync(require('path').join(__dirname,'..','curriculum','production','grade-7-elar.js'),'utf8');
const context={window:{}};vm.runInNewContext(code,context);
const lessons=context.window.XA_PRODUCTION_LESSONS.filter(x=>x.grade==='grade-7'&&x.subject==='elar');
const standards=context.window.XA_PRODUCTION_STANDARDS.filter(x=>x.grade==='grade-7'&&x.subject==='elar');
assert.strictEqual(lessons.length,9);assert.strictEqual(standards.length,75);
assert.strictEqual(new Set(lessons.map(x=>x.id)).size,lessons.length);
assert.strictEqual(new Set(lessons.map(x=>x.slug)).size,lessons.length);
for(const l of lessons){assert.strictEqual(l.quiz.questions.length,5);assert.strictEqual(l.contentStatus,'draft');assert.strictEqual(l.verificationStatus,'Needs Review');assert.strictEqual(l.video.url,'');assert.ok(l.nextLessonId===null||lessons.some(x=>x.id===l.nextLessonId));for(const q of l.quiz.questions){assert.strictEqual(q.correctAnswer,q.answer);assert.strictEqual(q.options.filter((_,i)=>i===q.correctAnswer).length,1);assert.ok(q.explanation);assert.ok(q.hint);}assert.strictEqual(l.worksheet.questions.length,l.answerKey.answers.length);}
console.log('grade7_elar_batch_test: passed');
