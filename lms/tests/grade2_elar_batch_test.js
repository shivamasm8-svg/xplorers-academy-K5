/* Grade 2 ELAR production batch validation. */
const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),manifest=JSON.parse(fs.readFileSync(path.join(root,'curriculum/production/manifest.json'),'utf8'));
const batch=manifest.batches.find(x=>x.batchId==='grade-2-elar'),ctx={window:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'curriculum/production/grade-2-elar.js'),'utf8'),ctx);
const lessons=ctx.window.XA_PRODUCTION_LESSONS,standards=ctx.window.XA_PRODUCTION_STANDARDS,passages=ctx.window.XA_PRODUCTION_PASSAGES,report=require('../curriculum/validate').validateCurriculum({lessons,standards});
assert.strictEqual(batch.currentStatus,'completed');assert.strictEqual(lessons.length,12);assert.strictEqual(standards.length,90);assert.strictEqual(passages.length,3);assert.strictEqual(report.errors.length,0,JSON.stringify(report.errors));
assert.strictEqual(new Set(lessons.flatMap(l=>l.teksTags)).size,90);assert.strictEqual(lessons.reduce((n,l)=>n+l.quiz.questions.length,0),90);
lessons.forEach((l,i)=>{assert.strictEqual(l.status,'Draft');assert.strictEqual(l.contentStatus,'draft');assert.strictEqual(l.verificationStatus,'Needs Review');assert.ok(l.quiz.questions.length>=2);assert.ok(l.worksheet.questions.length>=2);assert.strictEqual(l.answerKey.answers.length,l.worksheet.questions.length);assert.ok(l.quiz.questions.every(q=>q.explanation&&q.hint&&q.accessibilityText));assert.ok(l.quiz.questions.some(q=>q.requiresTeacherReview));assert.ok(i===lessons.length-1||l.nextLessonId===lessons[i+1].id);});
console.log('PASS Grade 2 ELAR batch: 12 lessons, 90 quiz questions, 12 worksheets, 12 answer keys, 90 standards, 0 validation errors');
