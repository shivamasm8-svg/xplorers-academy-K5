// Usage: node build_game.js <template.html> <quest.json> <out.html>
// Swaps the embedded `const PROJECT={...}` in an exported QuestBuilder player with a new quest JSON.
const fs = require('fs');
const [tpl, src, out] = process.argv.slice(2);
const html = fs.readFileSync(tpl, 'utf8');
const quest = JSON.parse(fs.readFileSync(src, 'utf8'));
const marker = 'const PROJECT=';
const start = html.indexOf(marker) + marker.length;
if (start < marker.length) throw new Error('PROJECT marker not found');
let depth = 0, inStr = false, esc = false, end = -1;
for (let i = start; i < html.length; i++) {
  const c = html[i];
  if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
  if (c === '"') inStr = true;
  else if (c === '{') depth++;
  else if (c === '}') { depth--; if (depth === 0) { end = i + 1; break; } }
}
if (end < 0) throw new Error('PROJECT end not found');
JSON.parse(html.slice(start, end)); // sanity: old block was valid JSON
const json = JSON.stringify(quest).replace(/<\/script/gi, '<\\/script');
let res = html.slice(0, start) + json + html.slice(end);
const esc_ = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
res = res.replace(/<title>[^<]*<\/title>/, `<title>${esc_(quest.title)}</title>`)
         .replace(/<div class="brand">[^<]*<\/div>/, `<div class="brand">${esc_(quest.title)}</div>`);
fs.writeFileSync(out, res, 'utf8');
const qs = quest.pages.filter(p => p.type === 'quiz').reduce((n, p) => n + p.questions.length, 0);
console.log(`OK ${out.split(/[\\/]/).pop()} ${Math.round(res.length / 1024)}KB, ${quest.pages.length} pages, ${qs} questions`);
