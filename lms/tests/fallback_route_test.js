const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('404.html', 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
function fallback(pathname, search = '', hash = '') {
  let target = null;
  const status = { textContent: '' };
  vm.runInNewContext(script, { location: { pathname, search, hash, replace: url => { target = url; } }, document: { getElementById: () => status } });
  return { target, status: status.textContent };
}
for (const prefix of ['', '/xplorers-academy-K5']) {
  const path = prefix + '/lms/academic-hub/pre-k/elar/lesson-1';
  assert.strictEqual(fallback(path, '?dev=1', '#quiz').target, prefix + '/lms/index.html?route=' + encodeURIComponent(path) + '&dev=1#quiz');
  const legacy = prefix + '/grade-1/science/lesson-1';
  assert.strictEqual(fallback(legacy).target, prefix + '/lms/index.html?route=' + encodeURIComponent(legacy));
}
for (const path of ['/missing', '/xplorers-academy-K5/lms/index.html', '/lms/js/missing.js']) {
  const result = fallback(path);
  assert.strictEqual(result.target, null);
  assert.match(result.status, /Page not found/);
}
console.log('PASS fallback routes use the correct hosting prefix and stop on unknown paths');
