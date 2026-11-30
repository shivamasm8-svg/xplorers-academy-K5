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
  function openCanonical(lesson, student, after) {
    if (!window.App || !App.playQuiz || !lesson || !lesson.quiz || !Array.isArray(lesson.quiz.questions) || !lesson.quiz.questions.length) return false;
    var quiz = {
      id: lesson.id,
      title: lesson.title,
      gradeId: lesson.grade,
      teks: (lesson.teksTags || lesson.guidelineIdentifiers || []).join(', '),
      questions: lesson.quiz.questions.map(normalizeQuestion),
      deferredCheck: true,
      curriculumMeta: { subject: lesson.subject, teksTags: lesson.teksTags || lesson.guidelineIdentifiers || [] }
    };
    App.playQuiz(student, quiz, 'selfpaced', null, false, after);
    return true;
  }
  window.PreKQuizAdapter = {
    available: function (lesson) {
      return !!(lesson && (lesson.grade === 'pre-k' || lesson.grade === 'kindergarten' || lesson.grade === 'grade-1' || lesson.grade === 'grade-2' || lesson.grade === 'grade-3' || lesson.grade === 'grade-4' || lesson.grade === 'grade-5' || lesson.grade === 'grade-6' || lesson.grade === 'grade-7' || lesson.grade === 'grade-8') && lesson.quiz && Array.isArray(lesson.quiz.questions) && lesson.quiz.questions.length);
    },
    open: function (lesson, student, after, onUpdate, retry) {
      if (!this.available(lesson)) return false;
      if (!window.FrontPageInteractiveQuiz || typeof FrontPageInteractiveQuiz.open !== 'function') {
        var box = document.querySelector('#quiz-step');
        if (box) box.textContent = 'Development error: the Pre-K interactive quiz renderer is unavailable.';
        console.error('Pre-K interactive quiz renderer is unavailable for ' + lesson.id);
        return false;
      }
      return FrontPageInteractiveQuiz.open({
        lesson: lesson,
        student: student,
        onUpdate: onUpdate,
        retry: retry,
        onFinish: function (res) {
          var r = null;
          if (student && DB.recordAttempt) r = DB.recordAttempt({
            studentId: student.id,
            assignmentId: null,
            kind: 'quiz',
            refId: lesson.id,
            gradeId: lesson.grade,
            teks: (lesson.teksTags || []).join(', '),
            mode: 'selfpaced',
            score: res.score,
            total: res.total,
            pct: res.pct,
            responses: res.responses,
            secs: res.secs,
            warnings: 0,
            xp: res.xp
          });
          if (r) App.toast('Saved ' + res.pct + '% · +' + r.gained + ' XP');
          if (after) after(res);
          App.render();
        }
      });
    }
  };
  window.SharedQuizAdapter = {
    available: function (lesson) {
      return !!(lesson && lesson.quiz && Array.isArray(lesson.quiz.questions) && lesson.quiz.questions.length);
    },
    open: function (lesson, student, after) {
      return this.available(lesson) && openCanonical(lesson, student, after);
    }
  };
}());
