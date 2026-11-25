const XA_ROUTE_GRADES = ['pre-k','kindergarten','grade-1','grade-2','grade-3','grade-4','grade-5','grade-6','grade-7','grade-8'];
const XA_ROUTE_SUBJECTS = ['math','elar','science'];
function matchCurriculumRoute(path) {
  const m = String(path).match(/(?:^|\/)(pre-k|kindergarten|grade-[1-8])(?:\/(math|elar|science)(?:\/([^/?#]+))?)?\/?$/);
  return m ? { grade:m[1], subject:m[2] || null, slug:m[3] || null } : null;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { XA_ROUTE_GRADES, XA_ROUTE_SUBJECTS, matchCurriculumRoute };
if (typeof window !== 'undefined') window.XACurriculumRoutes = { XA_ROUTE_GRADES, XA_ROUTE_SUBJECTS, matchCurriculumRoute };
