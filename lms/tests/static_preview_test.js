'use strict';
// The static Preview artifact holds only allowlisted, sanitized files and its scan fails closed.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const {prepare, scan} = require('../server/prepare-static-preview');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'xp-preview-'));
const out = path.join(tmp, 'artifact');
try {
  const result = prepare(out);
  const files = [];
  const walk = d => fs.readdirSync(d, {withFileTypes: true}).forEach(e => e.isDirectory() ? walk(path.join(d, e.name)) : files.push(path.relative(out, path.join(d, e.name)).split(path.sep).join('/')));
  walk(out);
  assert.strictEqual(files.length, result.files);
  assert.ok(files.includes('lms/index.html') && files.includes('lms/generated-public/curriculum/math-content.js') && files.includes('vercel.json'));
  assert.ok(files.some(f => /_Workbook_ALL\.pdf$/.test(f)), 'combined workbook PDF in artifact');
  assert.ok(!files.some(f => (/\.pdf$/.test(f) && !/_Workbook_ALL\.pdf$/.test(f)) || /AnswerKey|answer.?key|registry|worksheets\.json|quest\.json|^lms\/(?:server|data|tests)\/|curriculum\/production|\.png$|\.jpe?g$|^\.|\/\./i.test(f)), 'protected file in artifact');
  const worksheets = files.filter(f => /\/Worksheets\/.+\.html$/.test(f));
  assert.strictEqual(worksheets.length, 196, '98 student-safe worksheet/workbook pages at the root and under dist/');
  for (const f of worksheets) assert.ok(!/class="a"|ws key|answer key/i.test(fs.readFileSync(path.join(out, f), 'utf8')), 'answers in ' + f);
  const config = JSON.parse(fs.readFileSync(path.join(out, 'vercel.json'), 'utf8'));
  assert.ok(!config.builds && !config.functions && config.rewrites.every(r => r.destination === '/lms/index.html'), 'static-only hosting config');
  assert.deepStrictEqual(scan(out).problems, []);
  // Fails closed: a planted answer-key document and an unsanitized worksheet are reported.
  fs.writeFileSync(path.join(out, 'Grade1_AnswerKey_ALL.pdf'), 'x');
  fs.copyFileSync(path.join(__dirname, '..', '..', 'dist', 'Pre-K Texas Math', 'Worksheets', '01_pk-v-a_counting-castle.html'), path.join(out, 'Pre-K Texas Math', 'Worksheets', '01_pk-v-a_counting-castle.html'));
  const problems = scan(out).problems.join('\n');
  assert.match(problems, /Grade1_AnswerKey_ALL\.pdf/);
  assert.match(problems, /01_pk-v-a_counting-castle\.html: worksheet answer-key content/);
  assert.throws(() => prepare(out), /already exists/);
  assert.throws(() => prepare(path.join(__dirname, 'preview-inside-repo')), /outside the repository/);
  console.log('PASS static preview: ' + result.files + ' allowlisted files, sanitized worksheets, scan fails closed');
} finally {
  fs.rmSync(tmp, {recursive: true, force: true});
}
