'use strict';
// Allowlist of files that may be delivered to browsers. The Node server and the
// static Preview builder both use it, so anything not listed here is never public:
// source curriculum, the private answer registry, server code and data, PDFs,
// answer-key documents, inventories, screenshots, Git and environment files.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const GRADE_FOLDER = /^(?:Pre-K|Kindergarten|Grade [1-8]) Texas Math$/;
const LESSON_VIDEOS = new Set([
  'videos/grade4-math-billion-number-castle.mp4',
  'videos/grade4-math-fraction-bridge.mp4',
  'videos/grade4-math-operation-arena.mp4',
  'videos/grade4-math-equation-robot-lab.mp4',
  'videos/grade4-math-shape-architect.mp4',
  'videos/grade4-math-protractor-palace.mp4',
  'videos/grade4-math-measurement-expedition.mp4',
  'videos/grade4-math-data-detective.mp4',
  'videos/grade4-math-money-master.mp4',
  'videos/grade2-math-number-castle.mp4',
  'videos/grade2-math-fraction-party.mp4',
  'videos/grade2-math-operation-heroes.mp4',
  'videos/grade2-math-coin-collector.mp4',
  'videos/grade2-math-ranch-roundup.mp4',
  'videos/grade2-math-robot-pattern-lab.mp4',
  'videos/grade2-math-shape-explorer.mp4',
  'videos/grade2-math-measurement-masters.mp4',
  'videos/grade2-math-data-and-dollar-detectives.mp4',
  'videos/grade5-math-decimal-castle.mp4',
  'videos/grade5-math-operation-arena.mp4',
  'videos/grade5-math-decimal-treasure-dive.mp4',
  'videos/grade5-math-fraction-champions.mp4',
  'videos/grade5-math-algebra-robot-lab.mp4',
  'videos/grade5-math-cube-builder-battle.mp4',
  'videos/grade5-math-shape-family-challenge.mp4',
  'videos/grade5-math-coordinate-explorer.mp4',
  'videos/grade5-math-data-detective.mp4',
  'videos/grade5-math-financial-hero-academy.mp4',
  'videos/grade5-science-questions-safety-evidence.mp4',
  'videos/grade5-science-models-data-and-design.mp4',
  'videos/grade5-science-in-society-and-patterns.mp4',
  'videos/grade5-science-matter-and-its-properties.mp4',
  'videos/grade5-science-changes-in-matter.mp4',
  'videos/grade5-science-forces-and-motion.mp4',
  'videos/grade5-science-sound-and-light.mp4',
  'videos/grade5-science-sun-sky-and-weather.mp4',
  'videos/grade5-science-earth-resources-and-weathering.mp4',
  'videos/grade5-science-ecosystems-and-adaptations.mp4',
  'videos/grade4-science-questions-safety-evidence.mp4',
  'videos/grade4-science-models-data-and-design.mp4',
  'videos/grade4-science-in-society-and-patterns.mp4',
  'videos/grade4-science-matter-and-its-properties.mp4',
  'videos/grade4-science-changes-in-matter.mp4',
  'videos/grade4-science-forces-and-motion.mp4',
  'videos/grade4-science-sound-and-light.mp4',
  'videos/grade4-science-sun-sky-and-weather.mp4',
  'videos/grade4-science-earth-resources-and-weathering.mp4',
  'videos/grade4-science-ecosystems-and-adaptations.mp4',
  'videos/grade4-elar-reading-and-discussion-routines.mp4',
  'videos/grade4-elar-word-study-and-fluency.mp4',
  'videos/grade4-elar-text-evidence-and-inference.mp4',
  'videos/grade4-elar-literary-elements.mp4',
  'videos/grade4-elar-informational-text-structures.mp4',
  'videos/grade4-elar-author-choices-and-perspective.mp4',
  'videos/grade4-elar-media-and-source-evaluation.mp4',
  'videos/grade4-elar-writing-effective-responses.mp4',
  'videos/grade4-elar-personal-narratives-and-poetry.mp4',
  'videos/grade4-elar-informational-and-opinion-writing.mp4',
  'videos/grade4-elar-research-and-presentation.mp4',
  'videos/grade4-elar-revision-editing-and-publication.mp4',
  'videos/grade2-elar-listen-speak-collaborate.mp4',
  'videos/grade2-elar-build-and-decode-words.mp4',
  'videos/grade2-elar-spell-alphabetize-write.mp4',
  'videos/grade2-elar-grow-vocabulary-and-fluency.mp4',
  'videos/grade2-elar-read-independently-monitor-meaning.mp4',
  'videos/grade2-elar-ask-questions-and-make-inferences.mp4',
  'videos/grade2-elar-respond-with-evidence.mp4',
  'videos/grade2-elar-study-literary-elements.mp4',
  'videos/grade2-elar-explore-genres-and-text-structures.mp4',
  'videos/grade2-elar-notice-author-choices.mp4',
  'videos/grade2-elar-plan-revise-edit-writing.mp4',
  'videos/grade2-elar-research-and-share-learning.mp4',
  'videos/grade3-elar-speak-listen-and-collaborate.mp4',
  'videos/grade3-elar-decode-and-spell-multisyllabic-words.mp4',
  'videos/grade3-elar-build-vocabulary-and-fluency.mp4',
  'videos/grade3-elar-read-with-purpose-and-monitor-meaning.mp4',
  'videos/grade3-elar-infer-and-support-ideas.mp4',
  'videos/grade3-elar-respond-retell-and-paraphrase.mp4',
  'videos/grade3-elar-analyze-theme-characters-and-plot.mp4',
  'videos/grade3-elar-explore-genres-and-text-structures.mp4',
  'videos/grade3-elar-explain-author-craft-and-point-of-view.mp4',
  'videos/grade3-elar-plan-revise-and-edit-writing.mp4',
  'videos/grade3-elar-compose-across-genres.mp4',
  'videos/grade3-elar-research-cite-and-present.mp4',
  'videos/grade5-elar-reading-and-discussion.mp4',
  'videos/grade5-elar-word-knowledge-and-fluency.mp4',
  'videos/grade5-elar-evidence-and-inference.mp4',
  'videos/grade5-elar-literary-elements-and-theme.mp4',
  'videos/grade5-elar-informational-text-structures.mp4',
  'videos/grade5-elar-author-craft-and-perspective.mp4',
  'videos/grade5-elar-media-and-source-evaluation.mp4',
  'videos/grade5-elar-evidence-based-responses.mp4',
  'videos/grade5-elar-narrative-and-poetic-writing.mp4',
  'videos/grade5-elar-informative-and-opinion-writing.mp4',
  'videos/grade5-elar-research-and-presentation.mp4',
  'videos/grade5-elar-revision-editing-and-publication.mp4',


  'videos/counting-stars.mp4',
  'videos/pre-k-math-animal-number-safari.mp4',
  'videos/grade1-math-pattern-robot.mp4',
  'videos/little-garden-math.mp4',
  'videos/shape-town.mp4',
  'videos/measurement-mission.mp4',
  'videos/pattern-parade.mp4',
  'videos/grade1-math-number-castle.mp4',
  'videos/grade1-math-addition-adventure.mp4',
  'videos/grade1-math-coin-treasure-hunt.mp4',
  'videos/grade1-math-shape-explorer.mp4',
  'videos/grade1-math-measurement-mission.mp4',
  'videos/grade1-math-data-detective.mp4',
  'videos/grade1-math-money-hero.mp4',
  'videos/grade3-math-number-castle.mp4',
  'videos/grade3-math-fraction-adventure.mp4',
  'videos/grade3-math-operation-arena.mp4',
  'videos/grade3-math-robot-equation-lab.mp4',
  'videos/grade3-math-shape-architect.mp4',
  'videos/grade3-math-measurement-mission.mp4',
  'videos/grade3-math-data-detective.mp4',
  'videos/grade3-math-money-master.mp4',
  'videos/kindergarten-math-counting-castle.mp4',
  'videos/kindergarten-math-number-safari.mp4',
  'videos/kindergarten-math-number-builders.mp4',
  'videos/kindergarten-math-addition-garden.mp4',
  'videos/kindergarten-math-coin-treasure-hunt.mp4',
  'videos/kindergarten-math-shape-explorer.mp4',
  'videos/kindergarten-math-measurement-mission.mp4',
  'videos/kindergarten-math-data-and-money-heroes.mp4',
  'videos/exploring-with-our-senses.mp4',
  'videos/living-and-nonliving.mp4',
  'videos/what-plants-need.mp4',
  'videos/animals-and-their-needs.mp4',
  'videos/weather-watchers.mp4',
  'videos/seasons-change.mp4',
  'videos/day-and-night.mp4',
  'videos/sun-moon-and-stars.mp4',
  'videos/properties-of-objects.mp4',
  'videos/sort-objects-by-properties.mp4',
  'videos/pushes-pulls-and-movement.mp4',
  'videos/water-soil-and-rocks.mp4',
  'videos/natural-resources.mp4',
  'videos/caring-for-earth.mp4',
  'videos/science-investigations-and-safety.mp4',
  'videos/listen-and-follow-directions.mp4',
  'videos/talk-and-take-turns.mp4',
  'videos/words-that-describe.mp4',
  'videos/rhyme-time.mp4',
  'videos/clap-the-syllables.mp4',
  'videos/beginning-sounds.mp4',
  'videos/letters-and-their-sounds.mp4',
  'videos/books-pictures-and-print.mp4',
  'videos/story-beginning-middle-end.mp4',
  'videos/draw-write-and-sign-my-name.mp4',
]);
const LMS_FILES = new Set(['index.html', 'styles.css']);
const LMS_CURRICULUM = new Set(['engine.js', 'pilot-standards.js', 'routes.js']);
const SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
// Unit worksheets end with an answer-key page; workbooks have none. Both are
// served only after the key page is removed and no answer remains.
const WORKSHEET_FILE = /^(?:\d\d_[a-z0-9_-]+|(?:PreK|Kindergarten|Grade[1-8])_Workbook_ALL)\.html$/;
const GAME_FILE = /^Texas_Math_Quest_(?:PreK|Kindergarten|Grade[1-8])\.html$/;
// The combined workbook PDF has no answer key (make_worksheets.js builds it from
// sheet() alone); per-unit worksheet PDFs and *_AnswerKey_ALL.pdf embed answers
// and are deliberately not in this allowlist.
const WORKBOOK_PDF = /^(?:PreK|Kindergarten|Grade[1-8])_Workbook_ALL\.pdf$/;
const ROOT_FILES = new Set(['index.html']);

// Remove answer-key pages from a printable worksheet. Returns null (fail closed)
// when answers would remain or the student page is missing.
function sanitizeWorksheetHtml(html) {
  const out = String(html).replace(/<section class="ws key">[\s\S]*?<\/section>/g, '');
  if (/class="a"|class="ws key"|answer key|AnswerKey/i.test(out)) return null;
  if (!/<section class="ws(?: [^"]*)?">/.test(out)) return null;
  return out;
}

// Map a decoded URL path ("/lms/js/app.js") to an approved asset, or null.
// kind "file" is served as-is; kind "worksheet" must pass sanitizeWorksheetHtml.
function resolve(urlPath) {
  if (typeof urlPath !== 'string' || !urlPath.startsWith('/') || /[\\\0]/.test(urlPath)) return null;
  const parts = urlPath.slice(1).split('/');
  if (parts.some(p => !p || p === '.' || p === '..' || p.startsWith('.'))) return null;
  const at = (...segments) => path.join(ROOT, ...segments);
  const [top, ...rest] = parts;
  let found = null;
  if (top === 'lms') {
    if (LESSON_VIDEOS.has(rest.join('/'))) found = {kind: 'video', file: at('lms', ...rest)};
    else if (rest.length === 1 && LMS_FILES.has(rest[0])) found = {kind: 'file', file: at('lms', rest[0])};
    else if (rest.length === 2 && rest[0] === 'js' && /^[a-z0-9-]+\.js$/.test(rest[1])) found = {kind: 'file', file: at('lms', 'js', rest[1])};
    else if (rest.length === 3 && rest[0] === 'generated-public' && rest[1] === 'curriculum' && /^[a-z0-9-]+\.js$/.test(rest[2])) found = {kind: 'file', file: at('lms', 'generated-public', 'curriculum', rest[2])};
    else if (rest.length === 2 && rest[0] === 'curriculum' && LMS_CURRICULUM.has(rest[1])) found = {kind: 'file', file: at('lms', 'curriculum', rest[1])};
  } else if (parts.length === 1 && ROOT_FILES.has(parts[0])) {
    found = {kind: 'file', file: at(parts[0])};
  } else {
    // Grade folders exist both at the root (teacher links) and under dist/ (lesson links).
    const grade = top === 'dist' ? rest : parts, prefix = top === 'dist' ? ['dist'] : [];
    if (grade.length === 3 && GRADE_FOLDER.test(grade[0]) && grade[1] === 'Worksheets' && WORKSHEET_FILE.test(grade[2])) found = {kind: 'worksheet', file: at(...prefix, ...grade)};
    else if (grade.length === 3 && GRADE_FOLDER.test(grade[0]) && grade[1] === 'Worksheets' && WORKBOOK_PDF.test(grade[2])) found = {kind: 'file', file: at(...prefix, ...grade)};
    else if (grade.length === 2 && GRADE_FOLDER.test(grade[0]) && GAME_FILE.test(grade[1])) found = {kind: 'file', file: at(...prefix, ...grade)};
  }
  if (!found || !found.file.startsWith(ROOT + path.sep) || !SAFE_NAME.test(path.basename(found.file))) return null;
  try { if (!fs.statSync(found.file).isFile()) return null; } catch (_) { return null; }
  return found;
}

// Read an approved asset's public bytes, or null if it may not be delivered.
function read(asset) {
  if (!asset) return null;
  if (asset.kind === 'worksheet') {
    const html = sanitizeWorksheetHtml(fs.readFileSync(asset.file, 'utf8'));
    return html === null ? null : Buffer.from(html, 'utf8');
  }
  return fs.readFileSync(asset.file);
}

// Every approved URL path, for building the static Preview.
function list() {
  const out = [];
  const add = urlPath => { if (resolve(urlPath)) out.push(urlPath); };
  const names = dir => { try { return fs.readdirSync(path.join(ROOT, dir)).sort(); } catch (_) { return []; } };
  for (const f of ROOT_FILES) add('/' + f);
  for (const v of LESSON_VIDEOS) add('/lms/' + v);
  for (const f of LMS_FILES) add('/lms/' + f);
  for (const f of names('lms/js')) add('/lms/js/' + f);
  for (const f of names('lms/generated-public/curriculum')) add('/lms/generated-public/curriculum/' + f);
  for (const f of LMS_CURRICULUM) add('/lms/curriculum/' + f);
  for (const base of ['', 'dist/']) {
    for (const g of names(base || '.').filter(n => GRADE_FOLDER.test(n))) {
      for (const f of names(base + g)) add('/' + base + g + '/' + f);
      for (const f of names(base + g + '/Worksheets')) add('/' + base + g + '/Worksheets/' + f);
    }
  }
  return out;
}

module.exports = {resolve, read, list, sanitizeWorksheetHtml, ROOT};
