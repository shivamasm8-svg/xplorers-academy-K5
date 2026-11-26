/* Shared Xplorers Academy curriculum model. New records default to Draft. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.XACurriculumModel = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const GRADES = ['pre-k', 'kindergarten', 'grade-1', 'grade-2', 'grade-3', 'grade-4', 'grade-5', 'grade-6', 'grade-7', 'grade-8'];
  const SUBJECTS = ['math', 'elar', 'science'];
  const LESSON_STATUSES = ['Draft', 'Under Review', 'Approved', 'Published', 'Archived'];
  const STANDARD_STATUSES = ['Unverified', 'Needs Review', 'Verified', 'Retired'];
  function lessonId(grade, subject, number) { return `${grade}-${subject}-lesson-${number}`; }
  function createLesson(input) {
    return Object.assign({
      id: lessonId(input.grade, input.subject, input.order), grade: input.grade, subject: input.subject,
      lessonNumber: input.order, title: '', shortDescription: '', learningObjective: '', estimatedDurationMinutes: 0,
      standardIds: [], standardsVersion: '', standardsVerifiedAt: null, verificationStatus: 'Unverified',
      videoTitle: '', videoUrl: '', videoThumbnail: '', videoDurationSeconds: 0, videoCaptions: '', videoTranscript: '', videoAudioDescription: '',
      slug: '', strand: '', description: '', estimatedDuration: 0, primaryTeksCode: '', supportingTeksCodes: [], standardsSource: '',
      prerequisiteSkills: [], vocabulary: [], commonMisconceptions: [], quizStatus: 'available', worksheetStatus: 'available', answerKeyStatus: 'available',
      videoStatus: 'coming-soon', quiz: { questions: [] }, keyPoints: [], worksheet: null, answerKey: null,
      passingScore: 80, prerequisiteLessonIds: [], nextLessonId: null, order: input.order, contentStatus: 'draft', status: 'Draft'
    }, input);
  }
  return { GRADES, SUBJECTS, LESSON_STATUSES, STANDARD_STATUSES, lessonId, createLesson };
});
