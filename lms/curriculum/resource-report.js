/* Read-only audit of preserved Math resources. */
const fs = require('fs');
const path = require('path');
const { migrateMath, readLegacyContent } = require('./migrate-math');

function audit(root) {
  const content = readLegacyContent(path.join(root, 'lms', 'data', 'content.js'));
  const curriculum = migrateMath(content);
  const lessons = curriculum.lessons.map(lesson => {
    const folder = lesson.legacyAnswerKeyPath.split('/')[1];
    const worksheetHtml = lesson.worksheet && lesson.worksheet.html ? path.join(root, 'dist', lesson.worksheet.html.replace('../', '')) : '';
    const worksheetPdf = lesson.worksheet && lesson.worksheet.pdf ? path.join(root, 'dist', lesson.worksheet.pdf.replace('../', '')) : '';
    const answerKey = path.join(root, 'dist', lesson.legacyAnswerKeyPath.replace('../', ''));
    return Object.assign({}, lesson, {
      resourceAudit: {
        quiz: lesson.quizStatus === 'available' && lesson.quiz.questions.length > 0,
        worksheet: !!(worksheetHtml && fs.existsSync(worksheetHtml) || worksheetPdf && fs.existsSync(worksheetPdf)),
        answerKey: fs.existsSync(answerKey),
        folder
      }
    });
  });
  return { version: 1, total: lessons.length, lessons };
}

if (require.main === module) {
  const root = path.resolve(process.argv[2] || path.join(__dirname, '..', '..'));
  const report = audit(root);
  const count = key => report.lessons.filter(x => x.resourceAudit[key]).length;
  console.log(JSON.stringify({ total: report.total, quiz: count('quiz'), worksheet: count('worksheet'), answerKey: count('answerKey'), video: 0, status: 'Math remains Draft until standards/content review' }, null, 2));
}

module.exports = { audit };
