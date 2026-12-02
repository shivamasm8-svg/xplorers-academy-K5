'use strict';

// Separates worksheet and lesson guidance without touching the quiz object.
// The caller is responsible for securing the returned registry and output.
const PRIVATE_FIELDS = ['answer', 'answers', 'explanation', 'explanations', 'acceptable', 'acceptableAnswers', 'acceptableAlternateResponses', 'teacherGuidance', 'teacherNotes', 'solution', 'solutions', 'rubric'];
const clone = value => JSON.parse(JSON.stringify(value));
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

function splitLessons(lessons) {
  if (!Array.isArray(lessons)) throw new TypeError('Expected an array of lessons');
  const ids = new Set(), registry = {}, publicLessons = [];
  for (const original of lessons) {
    if (!original || typeof original.id !== 'string' || !/^[a-z0-9-]+$/.test(original.id)) throw new Error('Invalid lesson ID');
    if (ids.has(original.id)) throw new Error('Duplicate lesson ID: ' + original.id);
    ids.add(original.id);
    const lesson = clone(original), record = { id: original.id, worksheet: [] };
    if (own(lesson, 'answerKey')) { record.answerKey = lesson.answerKey; delete lesson.answerKey; }
    if (lesson.worksheet && typeof lesson.worksheet === 'object') {
      const worksheetFields = {};
      for (const key of PRIVATE_FIELDS) if (own(lesson.worksheet, key)) { worksheetFields[key] = lesson.worksheet[key]; delete lesson.worksheet[key]; }
      if (Object.keys(worksheetFields).length) record.worksheetFields = worksheetFields;
      (Array.isArray(lesson.worksheet.questions) ? lesson.worksheet.questions : []).forEach((question, index) => {
        if (!question || typeof question !== 'object' || Array.isArray(question)) return;
        const fields = {};
        for (const key of PRIVATE_FIELDS) if (own(question, key)) { fields[key] = question[key]; delete question[key]; }
        if (Object.keys(fields).length) record.worksheet.push({ index, fields });
      });
    }
    for (const key of ['answerKeyUrl', 'teacherGuidance', 'teacherNotes', 'solution', 'solutions', 'rubric']) {
      if (own(lesson, key)) { record[key] = lesson[key]; delete lesson[key]; }
    }
    if (own(record, 'answerKey') || record.worksheet.length || Object.keys(record).length > 2) registry[original.id] = record;
    publicLessons.push(lesson);
  }
  return { lessons: publicLessons, registry };
}

// Reconstruct the source so generation can fail closed if any extracted field
// is missing or associated with the wrong lesson or worksheet question.
function restoreLessons(lessons, registry) {
  return lessons.map(publicLesson => {
    const lesson = clone(publicLesson), record = registry[lesson.id];
    if (!record) return lesson;
    if (own(record, 'answerKey')) lesson.answerKey = clone(record.answerKey);
    if (record.worksheetFields) Object.assign(lesson.worksheet, clone(record.worksheetFields));
    for (const item of record.worksheet) {
      if (!lesson.worksheet || !Array.isArray(lesson.worksheet.questions) || !lesson.worksheet.questions[item.index]) throw new Error('Invalid worksheet record: ' + lesson.id);
      Object.assign(lesson.worksheet.questions[item.index], clone(item.fields));
    }
    for (const key of ['answerKeyUrl', 'teacherGuidance', 'teacherNotes', 'solution', 'solutions', 'rubric']) if (own(record, key)) lesson[key] = clone(record[key]);
    return lesson;
  });
}

module.exports = { splitLessons, restoreLessons, PRIVATE_FIELDS };
