/* Pilot curriculum tests. Run: node lms/tests/nonmath_pilots_test.js */
const assert = require('assert');
const fs = require('fs'), vm = require('vm'), path = require('path');
const context = { window: {} }; vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'pilots.js'), 'utf8'), context);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'nonmath-pilots.js'), 'utf8'), context);
const pilotIds = ['kindergarten-elar-lesson-1','kindergarten-science-lesson-1','grade-5-elar-lesson-1','grade-5-science-lesson-1'];
const pilots = context.window.XA_PILOTS.filter(x => pilotIds.includes(x.id));
const standards = require('../curriculum/pilot-standards');
const { validateCurriculum } = require('../curriculum/validate');
assert.strictEqual(pilots.length, 4);
assert.strictEqual(JSON.stringify(Array.from(pilots, x => x.id)), JSON.stringify(pilotIds));
pilots.forEach(lesson => {
  assert.strictEqual(lesson.status, 'Draft');
  assert.strictEqual(lesson.contentStatus, 'draft');
  assert.strictEqual(lesson.videoStatus, 'coming-soon');
  assert.strictEqual(lesson.video.url, '');
  assert.ok(lesson.standardIds.length && lesson.learningObjective);
  assert.ok(lesson.quiz.questions.length >= 3);
  assert.ok(lesson.worksheet && lesson.answerKey);
  assert.ok(lesson.quiz.questions.some(q => q.requiresTeacherReview));
});
assert.strictEqual(standards.length, 4);
assert.ok(standards.every(s => s.verificationStatus === 'Verified' && s.sourceUrl && s.lastVerifiedAt));
const report = validateCurriculum({ lessons: pilots, standards });
assert.strictEqual(report.errors.length, 0, JSON.stringify(report.errors));
console.log('PASS four Draft ELAR/Science pilots and four official TEKS records validate');
