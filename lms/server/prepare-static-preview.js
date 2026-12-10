'use strict';
// Builds a static Preview artifact from the public-asset allowlist only. Never copies the
// repository root, server code or data, source curriculum, the private registry, PDFs,
// answer-key documents, inventories, screenshots, Git or environment files.
// Usage: node lms/server/prepare-static-preview.js <new-empty-destination>
//        node lms/server/prepare-static-preview.js --scan <existing-artifact>
const fs = require('fs');
const path = require('path');
const PublicAssets = require('./public-assets');
const {scanScript} = require('./public-scan');

// Preview hosting config (repository vercel.json): static files only, history routes use the LMS shell.
const CONFIG_FILE = path.join(PublicAssets.ROOT, 'vercel.json');
function vercelConfig() {
  const config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
  const allowed = new Set(['redirects', 'rewrites', 'headers', 'cleanUrls', 'trailingSlash']);
  for (const key of Object.keys(config)) if (!allowed.has(key)) throw new Error('vercel.json: unexpected setting for a static Preview: ' + key);
  for (const r of config.rewrites || []) if (r.destination !== '/lms/index.html') throw new Error('vercel.json: rewrites may only target the LMS shell');
  return config;
}

// The combined workbook PDF has no answer key (make_worksheets.js builds it from
// sheet() alone, unlike per-unit worksheet PDFs and *_AnswerKey_ALL.pdf); it is the
// one .pdf extension this scan allows through.
const ALLOWED_PDF = /^(?:PreK|Kindergarten|Grade[1-8])_Workbook_ALL\.pdf$/;
const FORBIDDEN_FILE = [
  [/\.pdf$/i, 'non-approved file type', rel => ALLOWED_PDF.test(path.basename(rel))],
  [/\.(?:png|jpe?g|gif|webp|map|md|cmd|ps1|sql|env)$/i, 'non-approved file type'],
  [/(?:^|\/)\.(?!vercel\/)/, 'hidden file'],
  [/answer.?key|AnswerKey|registry\.json|worksheets\.json|quest\.json|inventory|precedence\.json/i, 'protected filename'],
  [/^lms\/(?:server|data|tests|curriculum\/production)\//, 'source-only path']
];
const FORBIDDEN_TEXT = [
  [/private-data|answer-keys\/registry/i, 'private registry path'],
  [/(?:^|[^A-Za-z])[A-Za-z]:\\(?:Users|Windows)\\|["'\s]\/(?:Users|home)\/[a-z]/i, 'absolute filesystem path'],
  [/_AnswerKey_ALL|AnswerKey_ALL/, 'protected answer-key filename'],
  [/\bteacherGuidance\s*:|"teacherGuidance"|"teacherNotes"\s*:\s*"|"solutions?"\s*:\s*[[{"]/, 'teacher-only data']
];

function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base, out); else out.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return out;
}

// Scan an artifact; returns a list of problems (empty when clean).
function scan(dir) {
  const problems = [], files = walk(dir).filter(f => !f.startsWith('.vercel/'));
  for (const rel of files) {
    for (const [re, what, except] of FORBIDDEN_FILE) if (re.test(rel) && !except?.(rel)) problems.push(rel + ': ' + what);
    if (rel === 'vercel.json') continue;
    if (['video'].includes(PublicAssets.resolve('/' + rel)?.kind) || rel.endsWith('.pdf')) continue;
    const text = fs.readFileSync(path.join(dir, rel), 'utf8');
    // index.html links to (still-blocked) Answer Key PDFs by filename only; that
    // reference alone isn't a leak, so it is exempt from the protected-filename check.
    for (const [re, what] of FORBIDDEN_TEXT) if (re.test(text) && !(rel === 'index.html' && what === 'protected answer-key filename')) problems.push(rel + ': ' + what);
    // Worksheet documents: no answer spans or answer-key pages may remain.
    if (/\/Worksheets\/[^/]+\.html$/.test(rel) && (/class="a"|class="ws key"|answer key/i.test(text) || PublicAssets.sanitizeWorksheetHtml(text) !== text)) problems.push(rel + ': worksheet answer-key content');
    // Curriculum data: structure-aware scan (approved interactive quiz fields allowed).
    if (rel.startsWith('lms/generated-public/curriculum/')) problems.push(...scanScript(text, rel));
    // Every artifact file must map back to an approved public URL.
    if (!PublicAssets.resolve('/' + rel)) problems.push(rel + ': not on the public allowlist');
  }
  return {files: files.length, problems};
}

function prepare(destination) {
  if (!destination) throw new Error('Supply a new, non-existing destination directory');
  destination = path.resolve(destination);
  if (fs.existsSync(destination)) throw new Error('Destination already exists: ' + destination);
  if ((destination + path.sep).startsWith(PublicAssets.ROOT + path.sep)) throw new Error('Destination must be outside the repository');
  const urls = PublicAssets.list();
  fs.mkdirSync(destination, {recursive: true});
  let bytes = 0;
  for (const url of urls) {
    const data = PublicAssets.read(PublicAssets.resolve(url));
    if (data === null) throw new Error('Refusing unsafe asset: ' + url);
    const target = path.join(destination, ...url.slice(1).split('/'));
    fs.mkdirSync(path.dirname(target), {recursive: true});
    fs.writeFileSync(target, data);
    bytes += data.length;
  }
  fs.writeFileSync(path.join(destination, 'vercel.json'), JSON.stringify(vercelConfig(), null, 2) + '\n');
  const result = scan(destination);
  if (result.problems.length) throw new Error('Static artifact scan failed:\n' + result.problems.slice(0, 30).join('\n'));
  return {files: result.files, bytes};
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args[0] === '--scan') {
    const r = scan(path.resolve(args[1]));
    if (r.problems.length) { console.error(r.problems.join('\n')); process.exit(1); }
    console.log('Static artifact scan passed: ' + r.files + ' files, no protected data.');
  } else {
    const r = prepare(args[0]);
    console.log('Prepared static preview: ' + r.files + ' files (' + Math.round(r.bytes / 1024) + ' KB); scan passed.');
  }
}
module.exports = {prepare, scan, vercelConfig};
