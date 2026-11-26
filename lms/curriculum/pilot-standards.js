/* Official TEA mappings used by the four non-Math development pilots. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.XAPilotStandards = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const standards = [
    { id:'elar-kindergarten-8B', subject:'elar', grade:'kindergarten', code:'K.8(B)', officialDescription:'Discuss rhyme and rhythm in nursery rhymes and a variety of poems.', strand:'Multiple genres', sourceUrl:'https://tea.texas.gov/laws-and-rules/sboe-rules-tac/sboe-tac-currently-effect/ch110a.pdf', adoptedYear:2017, effectiveYear:2019, lastVerifiedAt:'2026-11-26', verificationStatus:'Verified' },
    { id:'elar-grade-5-9Di', subject:'elar', grade:'grade-5', code:'5.9(D)(i)', officialDescription:'Recognize characteristics and structures of informational text, including the central idea with supporting evidence.', strand:'Multiple genres', sourceUrl:'https://tea.texas.gov/laws-and-rules/sboe-rules-tac/sboe-tac-currently-effect/ch110a.pdf', adoptedYear:2017, effectiveYear:2019, lastVerifiedAt:'2026-11-26', verificationStatus:'Verified' },
    { id:'science-kindergarten-6', subject:'science', grade:'kindergarten', code:'K.6', officialDescription:'Identify and record observable physical properties of objects, including shape, color, texture, and material, and generate ways to classify objects.', strand:'Matter and its properties', sourceUrl:'https://tea.texas.gov/laws-and-rules/sboe-rules-tac/sboe-tac-currently-effect/ch112a.pdf', adoptedYear:2021, effectiveYear:2022, lastVerifiedAt:'2026-11-26', verificationStatus:'Verified' },
    { id:'science-grade-5-6B', subject:'science', grade:'grade-5', code:'5.6(B)', officialDescription:'Demonstrate and explain that some mixtures maintain physical properties of their substances.', strand:'Matter and energy', sourceUrl:'https://tea.texas.gov/laws-and-rules/sboe-rules-tac/sboe-tac-currently-effect/ch112a.pdf', adoptedYear:2021, effectiveYear:2022, lastVerifiedAt:'2026-11-26', verificationStatus:'Verified' }
  ];
  return standards;
});
