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
}());
