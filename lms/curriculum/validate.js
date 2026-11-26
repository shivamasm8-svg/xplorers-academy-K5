/* Curriculum validation for build-time reports. Does not publish or mutate records. */
const { GRADES, SUBJECTS, LESSON_STATUSES, STANDARD_STATUSES } = require('./model');
function validateCurriculum({ lessons = [], standards = [] } = {}) {
  const errors = [], warnings = [], lessonIds = new Set(lessons.map(l => l.id).filter(Boolean)), lessonNumbers = new Set(), standardIds = new Set();
  const add = (list, code, message, context) => list.push({ code, message, context: context || null });
  standards.forEach((s, i) => {
    const c = `standards[${i}]`;
    if (!s.id) add(errors, 'MISSING_STANDARD_ID', 'Standard id is required.', c);
    if (standardIds.has(s.id)) add(errors, 'DUPLICATE_STANDARD_ID', `Duplicate standard id: ${s.id}.`, c);
    standardIds.add(s.id);
    if (!GRADES.includes(s.grade)) add(errors, 'INVALID_STANDARD_GRADE', `Invalid standard grade: ${s.grade}.`, c);
    if (!SUBJECTS.includes(s.subject)) add(errors, 'INVALID_STANDARD_SUBJECT', `Invalid standard subject: ${s.subject}.`, c);
    if (!s.code || !s.officialDescription || !s.sourceUrl) add(errors, 'INCOMPLETE_STANDARD', 'Standard code, description, and sourceUrl are required.', c);
    if (!STANDARD_STATUSES.includes(s.verificationStatus)) add(errors, 'INVALID_VERIFICATION_STATUS', `Invalid verification status: ${s.verificationStatus}.`, c);
  });
  lessons.forEach((l, i) => {
    const c = `lessons[${i}]`, key = `${l.grade}|${l.subject}|${l.lessonNumber}`;
    if (!l.id) add(errors, 'MISSING_LESSON_ID', 'Lesson id is required.', c);
    if (lessons.slice(0, i).some(previous => previous.id === l.id)) add(errors, 'DUPLICATE_LESSON_ID', `Duplicate lesson id: ${l.id}.`, c);
    if (!GRADES.includes(l.grade)) add(errors, 'INVALID_GRADE', `Invalid grade: ${l.grade}.`, c);
    if (!SUBJECTS.includes(l.subject)) add(errors, 'INVALID_SUBJECT', `Invalid subject: ${l.subject}.`, c);
    if (lessonNumbers.has(key)) add(errors, 'DUPLICATE_LESSON_NUMBER', `Duplicate lesson number: ${key}.`, c);
    lessonNumbers.add(key);
    if (!LESSON_STATUSES.includes(l.status)) add(errors, 'INVALID_LESSON_STATUS', `Invalid lesson status: ${l.status}.`, c);
    if (!Array.isArray(l.standardIds)) add(errors, 'INVALID_STANDARD_MAPPING', 'standardIds must be an array.', c);
    (l.standardIds || []).forEach(id => { if (!standardIds.has(id)) add(errors, 'UNKNOWN_STANDARD_REFERENCE', `Unknown standard reference: ${id}.`, c); });
    if (l.status === 'Published' && l.verificationStatus !== 'Verified') add(errors, 'UNVERIFIED_PUBLISHED_LESSON', 'Published lessons require verified standards.', c);
    if (!l.title || !l.learningObjective) add(errors, 'MISSING_LESSON_METADATA', 'Title and learning objective are required.', c);
    if (!l.videoTranscript) add(warnings, 'MISSING_TRANSCRIPT', 'Video transcript is missing.', c);
    if (!l.quiz || !Array.isArray(l.quiz.questions) || !l.quiz.questions.length) add(errors, 'MISSING_QUIZ', 'At least one quiz question is required.', c);
    if (!l.keyPoints || l.keyPoints.length < 3) add(errors, 'INSUFFICIENT_KEY_POINTS', 'At least three key points are required.', c);
    if (!l.worksheet) add(errors, 'MISSING_WORKSHEET', 'Worksheet is required.', c);
    if (!l.answerKey) add(errors, 'MISSING_ANSWER_KEY', 'Separate answer key is required.', c);
    (l.prerequisiteLessonIds || []).forEach(id => { if (!lessonIds.has(id)) add(warnings, 'BROKEN_PREREQUISITE_REFERENCE', `Prerequisite may not exist yet: ${id}.`, c); });
    if (l.nextLessonId && !lessonIds.has(l.nextLessonId)) add(warnings, 'BROKEN_NEXT_REFERENCE', `Next lesson may not exist yet: ${l.nextLessonId}.`, c);
  });
  return { valid: errors.length === 0, errors, warnings, summary: { lessons: lessons.length, standards: standards.length, errors: errors.length, warnings: warnings.length } };
}
if (require.main === module) {
  const fs = require('fs'), path = process.argv[2];
  if (!path) throw new Error('Usage: node lms/curriculum/validate.js <curriculum.json>');
  const report = validateCurriculum(JSON.parse(fs.readFileSync(path, 'utf8')));
  console.log(JSON.stringify(report, null, 2)); process.exitCode = report.valid ? 0 : 1;
}
module.exports = { validateCurriculum };
