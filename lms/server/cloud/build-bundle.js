'use strict';
// Build the isolated full-LMS deployment bundle (never the repository itself):
//   public/            student-safe static files only (same allowlist + scan as the static Preview)
//   api/index.js       the Vercel Function
//   lms/server/…       server code needed by the Function, plus the private grading registries (Function-only)
//   lms/generated-public/curriculum/…   read by the grader (also public; sanitized): Math content, Pre-K Science and
//                                       every authored worksheet set in lms/server/worksheet-sets.js with its lessons file
//   lms/js/sync-core.js, lms/server/cloud/migrations/*.sql, package.json, package-lock.json, vercel.json
// Usage: node lms/server/cloud/build-bundle.js <new-destination-outside-the-repository>
const fs = require('fs');
const path = require('path');
const {prepare, scan, vercelConfig} = require('../prepare-static-preview.js');
const PublicAssets = require('../public-assets.js');
const {SETS} = require('../worksheet-sets.js');

const ROOT = PublicAssets.ROOT;
// Everything the Function needs at run time (paths relative to the repository root).
const FUNCTION_FILES = [
  'api/index.js',
  'lms/server/auth.js', 'lms/server/interactive-worksheets.js', 'lms/server/worksheet-sets.js',
  'lms/server/cloud/app.js', 'lms/server/cloud/db.js', 'lms/server/cloud/blob.js', 'lms/server/cloud/school-store.js', 'lms/server/cloud/worksheet-store.js', 'lms/server/cloud/migrate.js',
  ...[6,7,8].flatMap(g=>['science','elar'].map(s=>'lms/generated-public/curriculum/grade-'+g+'-'+s+'.js')),
  'lms/js/sync-core.js',
  'lms/generated-public/curriculum/math-content.js', 'lms/generated-public/curriculum/pre-k-science.js',
  'lms/server/private-data/answer-keys/registry.json',
  'package.json', 'package-lock.json',
].concat(...SETS.map(x => [x.public, x.private].concat(x.lessons ? [x.lessons] : []))).filter((x, i, all) => all.indexOf(x) === i);
// Private worksheet answer files the Function may carry (never public/).
const PRIVATE_JSON = new Set(['lms/server/private-data/answer-keys/registry.json'].concat(SETS.map(x => x.private)));
const SECURITY_HEADERS = [
  {key: 'X-Content-Type-Options', value: 'nosniff'},
  {key: 'Referrer-Policy', value: 'same-origin'},
  {key: 'X-Frame-Options', value: 'SAMEORIGIN'},
  {key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()'},
  {key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains'},
  {key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"},
  {key: 'X-Robots-Tag', value: 'noindex, nofollow'},
];

function bundleConfig() {
  const base = vercelConfig();   // static redirects and LMS-shell rewrites (validated)
  const headers = (base.headers || []).map(h => h.source === '/(.*)' ? {source: h.source, headers: h.headers.filter(x => !SECURITY_HEADERS.some(s => s.key === x.key)).concat(SECURITY_HEADERS)} : h);
  if (!headers.some(h => h.source === '/(.*)')) headers.push({source: '/(.*)', headers: SECURITY_HEADERS});
  return {
    framework: null,
    installCommand: 'npm ci --omit=dev --no-audit --no-fund',
    buildCommand: 'echo "static files are prebuilt in public/"',
    outputDirectory: 'public',
    functions: {'api/index.js': {maxDuration: 30, includeFiles: '{lms/server/private-data/answer-keys/*.json,lms/generated-public/curriculum/*.js,lms/js/sync-core.js,lms/server/cloud/migrations/*.sql}'}},
    // The platform home page is the repository's root index.html (served at /); it links only to public quest games
    // and sanitized worksheets, and the public scan rejects any answer-key reference in it.
    redirects: (base.redirects || []).filter(r => r.source !== '/' && r.source !== '/index.html'),
    rewrites: [{source: '/api/:path*', destination: '/api/index?__p=:path*'}].concat(base.rewrites || []),
    headers,
  };
}

const NEVER = /(^|\/)\.(git|env|vercel)(\/|$)|(^|\/)\.env|(^|\/)node_modules\/|lms\/tests\/|lms\/server\/data\/|worksheet-(submissions|reviews)\.json|auth\.json|school\.json|curriculum\/(production|worksheets)\/|\.(pdf|png|jpe?g|md|sql\.bak)$|inventory|AnswerKey|answer-key-|import-local|backup\.js|upload-answer-keys|dev-server/i;

function build(dest) {
  if (!dest) throw new Error('Supply a new destination directory');
  dest = path.resolve(dest);
  if (fs.existsSync(dest)) throw new Error('Destination already exists');
  if ((dest + path.sep).startsWith(ROOT + path.sep)) throw new Error('Destination must be outside the repository');
  const pub = path.join(dest, 'public');
  const r = prepare(pub);
  fs.rmSync(path.join(pub, 'vercel.json'));   // the static config is replaced by the bundle config below
  // Online LMS: signed-in users see the full curriculum (every grade and subject), not only lessons marked
  // Published. Lesson content itself is unchanged; ?dev=1 keeps its development labels.
  const shell = path.join(pub, 'lms', 'index.html'), html = fs.readFileSync(shell, 'utf8');
  if (!html.includes('<meta name="viewport"')) throw new Error('lms/index.html: viewport meta not found');
  fs.writeFileSync(shell, html.replace(/(<meta name="viewport"[^>]*>)/, '$1\n<meta name="xa-curriculum" content="all">'));
  for (const rel of FUNCTION_FILES) {
    const src = path.join(ROOT, ...rel.split('/'));
    if (!fs.existsSync(src)) throw new Error('Missing ' + rel + (rel.includes('private-data') ? ' (run generate-public-curriculum.js and build-worksheets.js)' : ''));
    const out = path.join(dest, ...rel.split('/'));
    fs.mkdirSync(path.dirname(out), {recursive: true});
    fs.copyFileSync(src, out);
  }
  const mig = path.join(ROOT, 'lms', 'server', 'cloud', 'migrations');
  fs.mkdirSync(path.join(dest, 'lms', 'server', 'cloud', 'migrations'), {recursive: true});
  for (const f of fs.readdirSync(mig).filter(f => /^\d{3}_[a-z0-9_]+\.sql$/.test(f))) fs.copyFileSync(path.join(mig, f), path.join(dest, 'lms', 'server', 'cloud', 'migrations', f));
  fs.writeFileSync(path.join(dest, 'vercel.json'), JSON.stringify(bundleConfig(), null, 2) + '\n');
  const problems = verify(dest);
  if (problems.length) throw new Error('Bundle check failed:\n' + problems.slice(0, 30).join('\n'));
  return {publicFiles: r.files, total: walk(dest).length};
}

function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p, base, out); else out.push(path.relative(base, p).split(path.sep).join('/')); }
  return out;
}

// The bundle holds only public/ (scanned like the static Preview) and the listed Function files.
function verify(dest) {
  const problems = [];
  const files = walk(dest).filter(f => !f.startsWith('.vercel/'));
  const allowed = new Set(FUNCTION_FILES.concat(['vercel.json']));
  for (const f of files) {
    if (f.startsWith('public/')) { if (NEVER.test(f.slice(7)) && !/\/(?:PreK|Kindergarten|Grade[1-8])_Workbook_ALL\.pdf$/.test(f)) problems.push(f + ': protected file in public/'); if (/private-data|registry\.json|\.sql$/.test(f)) problems.push(f + ': server-only file in public/'); continue; }
    if (/^lms\/server\/cloud\/migrations\/\d{3}_[a-z0-9_]+\.sql$/.test(f)) continue;
    if (!allowed.has(f)) problems.push(f + ': not part of the Function');
    if (NEVER.test(f) && !PRIVATE_JSON.has(f)) problems.push(f + ': protected file');
  }
  const cfg = JSON.parse(fs.readFileSync(path.join(dest, 'vercel.json'), 'utf8'));
  if ((cfg.redirects || []).some(r => r.source === '/' || r.source === '/index.html')) problems.push('vercel.json: / must serve the home page, not redirect');
  if (!fs.existsSync(path.join(dest, 'public', 'index.html'))) problems.push('public/index.html: home page missing');
  if (!/<meta name="xa-curriculum" content="all">/.test(fs.readFileSync(path.join(dest, 'public', 'lms', 'index.html'), 'utf8'))) problems.push('public/lms/index.html: full-curriculum setting missing');
  const pubScan = scan(path.join(dest, 'public'));
  problems.push(...pubScan.problems.filter(p => !/^vercel\.json/.test(p)).map(p => 'public/' + p));
  const text = files.filter(f => /\.(js|json|html|css)$/.test(f) && f !== 'package-lock.json').map(f => [f, fs.readFileSync(path.join(dest, f), 'utf8')]);
  for (const [f, t] of text) {
    if (/postgres(ql)?:\/\/[^\s"'`]*@|vercel_blob_rw_[A-Za-z0-9]{8,}|SESSION_SECRET\s*=\s*['"][^'"]{8,}/.test(t)) problems.push(f + ': credential-like value');
    if (/[A-Za-z]:\\\\(Users|Windows)|\/home\/[a-z]+\/|scratchpad/.test(t)) problems.push(f + ': filesystem path');
  }
  return problems;
}

if (require.main === module) {
  try { const r = build(process.argv[2]); console.log('Full-LMS bundle built: ' + r.total + ' files (' + r.publicFiles + ' public); checks passed.'); }
  catch (e) { console.error(e.message); process.exit(1); }
}
module.exports = {build, verify, bundleConfig, FUNCTION_FILES};
