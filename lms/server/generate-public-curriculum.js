'use strict';
// Builds the student-safe curriculum in lms/generated-public/curriculum/ and the private
// answer registry in lms/server/private-data/answer-keys/registry.json (git-ignored).
// Usage: node lms/server/generate-public-curriculum.js [--check]
//   --check  fail if the committed public output differs from a fresh build (writes nothing)
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const {compileSources, compileMathContent} = require('./answer-key-generator');
const {scanScript} = require('./public-scan');

const lms = path.resolve(__dirname, '..');
const EXPECTED = {sources: 22, sourceLessons: 234, overrides: 7, publicLessons: 227};
const publicDir = path.join(lms, 'generated-public', 'curriculum');
const privateFile = path.join(__dirname, 'private-data', 'answer-keys', 'registry.json');

function readSources(read) {
  const dir = path.join(lms, 'curriculum', 'production');
  const names = fs.readdirSync(dir).filter(x => x.endsWith('.js')).sort();
  const sources = names.map(file => ({namespace: file.slice(0, -3), source: read('lms/curriculum/production/' + file)}));
  for (const name of ['pilots', 'nonmath-pilots']) sources.push({namespace: name, source: read('lms/data/' + name + '.js')});
  return sources;
}

const lessonsOf = source => {
  const context = {window: {}};
  vm.runInNewContext(source, context, {timeout: 5000});
  return JSON.parse(JSON.stringify((context.window.XA_PRODUCTION_LESSONS || []).concat(context.window.XA_PILOTS || [])));
};

// Pure build: returns every output file's content; writes nothing. `read` maps a
// repository-relative path to its text, so callers can build from another revision.
function build(read = rel => fs.readFileSync(path.join(lms, '..', rel), 'utf8')) {
  const sources = readSources(read);
  assert.strictEqual(sources.length, EXPECTED.sources, 'source script count');
  const sourceLessons = sources.reduce((n, s) => n + lessonsOf(s.source).length, 0);
  assert.strictEqual(sourceLessons, EXPECTED.sourceLessons, 'source lesson records');
  const compiled = compileSources(sources);   // throws on undocumented duplicate IDs
  const manifest = compiled.manifest;
  assert.strictEqual(manifest.length, EXPECTED.overrides, 'documented pilot/production overrides');

  const files = {}, registry = {version: 1, lessons: {}, math: [], overriddenPilots: {}};
  const publicIds = new Map();
  for (const {namespace, source} of sources) {
    const bundle = compiled[namespace];
    files[namespace + '.js'] = bundle.script;
    for (const [id, record] of Object.entries(bundle.registry)) {
      if (Object.hasOwn(registry.lessons, id)) throw new Error('Duplicate asset ID: ' + id);
      registry.lessons[id] = record;
    }
    for (const lesson of bundle.excludedRecords) registry.overriddenPilots[lesson.id] = {source: namespace, authoritativeSource: manifest.find(m => m.id === lesson.id).authoritativeSource, record: lesson};
    // Quiz content must reach the browser unchanged (FrontPageInteractiveQuiz grades it).
    const original = new Map(lessonsOf(source).map(l => [l.id, l]));
    for (const lesson of lessonsOf(bundle.script)) {
      if (publicIds.has(lesson.id)) throw new Error('Duplicate public lesson ID: ' + lesson.id);
      publicIds.set(lesson.id, namespace);
      assert.deepStrictEqual(lesson.quiz, original.get(lesson.id).quiz, 'quiz changed: ' + lesson.id);
      assert.ok(!Object.hasOwn(lesson, 'answerKey'), 'answer key left in ' + lesson.id);
    }
  }
  assert.strictEqual(publicIds.size, EXPECTED.publicLessons, 'effective public lessons');
  assert.strictEqual(Object.keys(registry.overriddenPilots).length, EXPECTED.overrides, 'overridden pilot records preserved');

  const math = compileMathContent(read('lms/data/content.js'));
  files['math-content.js'] = math.script;
  registry.math = math.removed;
  files['precedence.json'] = JSON.stringify(manifest, null, 2) + '\n';

  for (const [name, content] of Object.entries(files)) {
    if (!name.endsWith('.js')) continue;
    const findings = scanScript(content, name);
    if (findings.length) throw new Error('Protected data in public output:\n' + findings.slice(0, 20).join('\n'));
  }
  return {files, registry: JSON.stringify(registry), stats: {sources: sources.length, sourceLessons, overrides: manifest.length, publicLessons: publicIds.size, lessonRecords: Object.keys(registry.lessons).length, mathFields: math.removed.length}};
}

function main() {
  const first = build(), second = build();
  assert.deepStrictEqual(second, first, 'Output must not change between identical runs');
  if (process.argv.includes('--check')) {
    const stale = Object.entries(first.files).filter(([name, content]) => {
      try { return fs.readFileSync(path.join(publicDir, name), 'utf8').replace(/\r\n/g, '\n') !== content; } catch (_) { return true; }
    }).map(([name]) => name);
    if (stale.length) throw new Error('Public curriculum is out of date: ' + stale.join(', '));
    console.log('Public curriculum is up to date.');
    return;
  }
  fs.mkdirSync(publicDir, {recursive: true});
  fs.mkdirSync(path.dirname(privateFile), {recursive: true});
  for (const [name, content] of Object.entries(first.files)) fs.writeFileSync(path.join(publicDir, name), content);
  fs.writeFileSync(privateFile, first.registry);
  const s = first.stats;
  console.log('Processed ' + s.sourceLessons + ' source lessons from ' + s.sources + ' scripts; ' + s.overrides + ' documented overrides; ' +
    s.publicLessons + ' public lessons; ' + s.lessonRecords + ' private lesson records; ' + s.mathFields + ' private Math fields.');
}

if (require.main === module) main();
module.exports = {build, EXPECTED};
