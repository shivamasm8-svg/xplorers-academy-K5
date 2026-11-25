/* Convert generated legacy Math content into Draft lesson records without publishing it. */
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { createLesson } = require('./model');

const GRADE_MAP = { PK: 'pre-k', K: 'kindergarten', '1': 'grade-1', '2': 'grade-2', '3': 'grade-3', '4': 'grade-4', '5': 'grade-5', '6': 'grade-6', '7': 'grade-7', '8': 'grade-8' };

function readLegacyContent(filePath) {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(filePath, 'utf8'), context, { filename: filePath });
  return context.window.XP_CONTENT;
}

function legacyGradeFolder(gradeId) {
  const folder = { PK: 'Pre-K Texas Math', K: 'Kindergarten Texas Math' }[gradeId];
  return folder || `Grade ${gradeId} Texas Math`;
}

function resourcePath(folder, value) {
  return value ? `/dist/${folder}/${value}` : null;
}

function answerKeyPath(folder) {
  const label = folder === 'Pre-K Texas Math' ? 'PreK' : folder.replace(' Texas Math', '').replace(' ', '');
  return `../${folder}/Worksheets/${label}_AnswerKey_ALL.pdf`;
}

function migrateMath(content) {
  const lessons = [];
  content.grades.forEach(grade => {
    const gradeId = GRADE_MAP[grade.id];
    if (!gradeId) throw new Error(`Unsupported legacy grade id: ${grade.id}`);
    grade.quizzes.filter(q => q.kind !== 'boss').forEach((quiz, index) => {
      const worksheet = grade.worksheets[index] || null;
      const folder = legacyGradeFolder(grade.id);
      const worksheetHtml = worksheet && worksheet.html ? resourcePath(folder, worksheet.html.replace(`../${folder}/`, '')) : null;
      const worksheetPdf = worksheet && worksheet.pdf ? resourcePath(folder, worksheet.pdf.replace(`../${folder}/`, '')) : null;
      const answerKey = answerKeyPath(folder);
      lessons.push(createLesson({
        id: `${gradeId}-math-lesson-${index + 1}`,
        grade: gradeId,
        subject: 'math',
        lessonNumber: index + 1,
        order: index + 1,
        title: quiz.title,
        shortDescription: quiz.desc || '',
        learningObjective: worksheet ? worksheet.objective : '',
        standardIds: [],
        verificationStatus: 'Unverified',
        legacyLessonId: quiz.id,
        quiz: { legacyQuizId: quiz.id, source: 'legacy-player', questions: quiz.questions || [] },
        quizStatus: quiz.questions && quiz.questions.length ? 'available' : 'missing',
        quizSource: 'lms/data/content.js',
        worksheet: worksheet ? { legacyWorksheetId: worksheet.id, html: worksheet.html, pdf: worksheet.pdf } : null,
        worksheetStatus: worksheetHtml || worksheetPdf ? 'available' : 'missing',
        worksheetUrl: worksheetHtml || worksheetPdf,
        worksheetFormat: worksheetHtml ? 'html' : worksheetPdf ? 'pdf' : null,
        legacyWorksheetPath: worksheet && (worksheet.html || worksheet.pdf),
        answerKey: { status: 'available', url: resourcePath(folder, answerKey.replace(`../${folder}/`, '')), source: 'preserved-original' },
        answerKeyStatus: 'available',
        answerKeyUrl: resourcePath(folder, answerKey.replace(`../${folder}/`, '')),
        legacyAnswerKeyPath: answerKey,
        videoStatus: 'coming-soon',
        status: 'Draft'
      }));
    });
  });
  lessons.forEach((lesson, index) => {
    const next = lessons[index + 1];
    if (next && next.grade === lesson.grade) lesson.nextLessonId = next.id;
  });
  return { version: 1, generatedFrom: 'lms/data/content.js', standards: [], lessons };
}

if (require.main === module) {
  const input = path.resolve(process.argv[2] || path.join(__dirname, '..', 'data', 'content.js'));
  const output = process.argv[3];
  const result = migrateMath(readLegacyContent(input));
  if (output) fs.writeFileSync(path.resolve(output), JSON.stringify(result, null, 2) + '\n', 'utf8');
  else process.stdout.write(JSON.stringify(result, null, 2) + '\n');
}

module.exports = { migrateMath, readLegacyContent };
