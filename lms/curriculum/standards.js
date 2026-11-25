/* Standards registry metadata. Individual codes must come from official sources before publication. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.XAStandards = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const SOURCES = { 'pre-k': 'Official Texas Prekindergarten Guidelines', k12: 'Official Texas Essential Knowledge and Skills (TEKS)' };
  function createStandard(input) {
    return Object.assign({ id: '', grade: '', subject: '', code: '', officialDescription: '', sourceUrl: '', adoptedYear: '', effectiveYear: '', lastVerifiedAt: null, verificationStatus: 'Unverified' }, input);
  }
  return { SOURCES, createStandard };
});
