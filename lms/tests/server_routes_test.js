'use strict';
// The school server serves only allowlisted student-safe files. Starts an isolated
// server (temporary data folder) and checks approved and protected URLs.
const assert = require('assert');
const cp = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = 18000 + Math.floor(Math.random() * 1000);
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'xp-routes-'));
const server = cp.spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js'), String(PORT)], {env: Object.assign({}, process.env, {XP_DATA: dataDir}), stdio: 'pipe'});
const U = 'http://127.0.0.1:' + PORT;
const enc = p => p.split('/').map(encodeURIComponent).join('/');
let failed = 0;
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) failed++; };

(async () => {
  for (let i = 0; i < 50; i++) { try { await fetch(U + '/api/hello'); break; } catch (_) { await new Promise(r => setTimeout(r, 100)); } }
  const get = async p => { const r = await fetch(U + p, {redirect: 'manual'}); return {status: r.status, type: r.headers.get('content-type') || '', body: await r.text()}; };

  // Approved: application shell, scripts, sanitized curriculum, history routes.
  const shell = await get('/lms/');
  check(shell.status === 200 && /generated-public\/curriculum\/math-content\.js/.test(shell.body), '/lms/ serves the LMS shell');
  check(!/data\/content\.js|curriculum\/production\//.test(shell.body), 'LMS shell loads no unsanitized curriculum');
  for (const p of ['/lms/academic-hub', '/lms/academic-hub/pre-k/math/lesson-1?dev=1', '/lms/academic-hub/grade-8/science/lesson-3', '/academic-hub/grade-4/elar', '/grade-1/science/lesson-1'])
    check((await get(p)).status === 200, 'history route ' + p);
  const home = await get('/');
  check(home.status === 200 && /Xplorers Academy/.test(home.body) && !/AnswerKey|answer.?key/i.test(home.body), '/ serves the public Academy home page');
  for (const p of ['/lms/styles.css', '/lms/js/app.js', '/lms/js/front-page-quiz.js', '/lms/curriculum/routes.js', '/lms/curriculum/engine.js', '/lms/generated-public/curriculum/math-content.js', '/lms/generated-public/curriculum/grade-8-elar.js'])
    check((await get(p)).status === 200, 'asset ' + p);

  const video = '/lms/videos/counting-stars.mp4';
  const metadata = await fetch(U + video, {method: 'HEAD'});
  const videoSize = Number(metadata.headers.get('content-length'));
  check(metadata.status === 200 && metadata.headers.get('content-type') === 'video/mp4' && videoSize > 0, 'Counting Stars MP4 metadata');
  const firstBytes = await fetch(U + video, {headers: {Range: 'bytes=0-15'}});
  check(firstBytes.status === 206 && firstBytes.headers.get('content-range') === 'bytes 0-15/' + videoSize &&
    Buffer.from(await firstBytes.arrayBuffer()).subarray(4, 8).toString() === 'ftyp', 'Counting Stars MP4 supports browser byte ranges');
  const grade3Video = '/lms/videos/grade3-elar-speak-listen-and-collaborate.mp4';
  const grade3Metadata = await fetch(U + grade3Video, {method:'HEAD'});
  const grade3Size = Number(grade3Metadata.headers.get('content-length'));
  check(grade3Metadata.status === 200 && grade3Metadata.headers.get('content-type') === 'video/mp4' && grade3Size > 0, 'Grade 3 ELAR MP4 metadata');
  const grade3Range = await fetch(U + grade3Video, {headers:{Range:'bytes=0-15'}});
  check(grade3Range.status === 206 && grade3Range.headers.get('content-range') === 'bytes 0-15/' + grade3Size &&
    Buffer.from(await grade3Range.arrayBuffer()).subarray(4,8).toString() === 'ftyp', 'Grade 3 ELAR MP4 streams with browser byte ranges');

  // Student-safe worksheet pages: served with the answer-key page removed.
  for (const p of ['/dist/Pre-K Texas Math/Worksheets/01_pk-v-a_counting-castle.html', '/Grade 8 Texas Math/Worksheets/01_teks-8-2_real-number-realm.html', '/dist/Grade 3 Texas Math/Worksheets/Grade3_Workbook_ALL.html']) {
    const r = await get(enc(p));
    check(r.status === 200 && /class="ans-line"|<ol/.test(r.body) && !/class="a"|Answer Key|ws key/i.test(r.body), 'student-safe worksheet ' + p);
  }
  check((await get(enc('/Pre-K Texas Math/Texas_Math_Quest_PreK.html'))).status === 200, 'game page served');

  // Public landing page and answer-free combined workbook PDFs.
  check((await get('/index.html')).status === 200, 'root landing page served');
  {
    const r = await get(enc('/dist/Pre-K Texas Math/Worksheets/PreK_Workbook_ALL.pdf'));
    check(r.status === 200, 'combined workbook PDF served');
  }

  // Protected: must be 403 or 404.
  const blocked = [
    '/lms/data/content.js', '/lms/data/pilots.js', '/lms/data/nonmath-pilots.js', '/lms/curriculum/production/grade-8-elar.js', '/lms/curriculum/production/manifest.json',
    '/lms/server/private-data/answer-keys/registry.json', '/lms/server/server.js', '/lms/server/auth.js', '/lms/server/data/school.json', '/lms/server/data/auth.json',
    '/dist/Pre-K Texas Math/Worksheets/PreK_AnswerKey_ALL.pdf', '/dist/Pre-K Texas Math/Worksheets/PreK_AnswerKey_ALL.html', '/Grade 8 Texas Math/Worksheets/Grade8_AnswerKey_ALL.pdf',
    '/dist/Pre-K Texas Math/Worksheets/01_pk-v-a_counting-castle.pdf', '/dist/Pre-K Texas Math/worksheets.json',
    '/dist/Pre-K Texas Math/prek-texas.quest.json', '/dist/Pre-K Texas Math/Worksheets/make_worksheets.js', '/dist/lms/data/content.js', '/dist/lms/server/server.js',
    '/answer-key-inventory.preliminary.json', '/.git/config', '/.git/HEAD', '/.gitignore', '/.env', '/.github/workflows/deploy-pages.yml', '/vercel.json', '/404.html',
    '/pre-k-math-lesson-1-q1.png', '/grade1-math-lesson1-q1.jpg', '/_hub/build_lms_content.js', '/lms/tests/sync_test.js', '/lms/README.md', '/lms/Start-LMS-Server.cmd',
    '/lms/generated-public/curriculum/precedence.json', '/lms/../.git/config', '/..%2f..%2fWindows/win.ini', '/lms/%2e%2e/server/data/auth.json'];
  for (const p of blocked) {
    const r = await get(p.includes('%') ? p : enc(p));
    check(r.status === 403 || r.status === 404 || r.status === 400, 'blocked ' + p + ' (' + r.status + ')');
  }
  // API stays authenticated.
  check((await get('/api/doc')).status === 401, '/api/doc requires sign-in');
})().catch(e => { console.error(e); failed++; }).finally(() => {
  server.kill();
  fs.rmSync(dataDir, {recursive: true, force: true});
  console.log(failed ? failed + ' failed' : 'PASS server routes serve only approved public assets');
  process.exitCode = failed ? 1 : 0;
});
