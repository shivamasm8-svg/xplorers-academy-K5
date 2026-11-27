/* Adapter that reuses the original Player/App quiz workflow for migrated Math. */
(function () {
  window.LegacyMathQuizAdapter = {
    available: function (lesson) {
      return !!(lesson && lesson.legacyQuizId && window.DB && DB.quiz && DB.quiz(lesson.legacyQuizId));
    },
    open: function (lesson, student, after) {
      var quiz = DB.quiz(lesson.legacyQuizId);
      if (!quiz || !window.App || !App.playQuiz) return false;
      App.playQuiz(student, quiz, 'homework', null, false, after);
      return true;
    }
  };
  function normalizeQuestion(q) {
    var n = Object.assign({}, q);
    n.type = q.type || q.questionType || 'mc';
    n.options = q.options || q.choices;
    n.answer = q.answer !== undefined ? q.answer : q.correctAnswer;
    n.explain = q.explain || q.explanation || '';
    n.passage = q.passage || q.passageData;
    n.media = q.media || q.visual || '';
    n.accessibilityText = q.accessibilityText || q.altText || '';
    return n;
  }
  window.SharedQuizAdapter = {
    available: function (lesson) {
      return !!(lesson && lesson.quiz && Array.isArray(lesson.quiz.questions) && lesson.quiz.questions.length);
    },
    open: function (lesson, student, after) {
      if (!window.App || !App.playQuiz || !this.available(lesson)) return false;
      var quiz = {
        id: lesson.id,
        title: lesson.title,
        gradeId: lesson.grade,
        teks: (lesson.teksTags || []).join(', '),
        questions: lesson.quiz.questions.map(normalizeQuestion),
        deferredCheck: true,
        curriculumMeta: { subject: lesson.subject, teksTags: lesson.teksTags || [] }
      };
      App.playQuiz(student, quiz, 'homework', null, false, after);
      return true;
    }
  };
}());
