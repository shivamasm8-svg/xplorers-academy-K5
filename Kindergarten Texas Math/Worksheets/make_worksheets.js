// Renders worksheets.json into printable HTML (one file per unit + combined workbook + answer key).
// Usage: node make_worksheets.js
const fs = require('fs'), path = require('path');
const dir = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(dir, '..', 'worksheets.json'), 'utf8'));
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lines = s => esc(s).replace(/\n/g, '<br>');

const css = `
@page{size:Letter;margin:0.55in}
*{box-sizing:border-box}
body{font-family:"Segoe UI",Arial,sans-serif;color:#1d2433;margin:0;font-size:13.5pt}
.ws{page-break-after:always}
.ws:last-child{page-break-after:auto}
.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #0b5394;padding-bottom:6px;margin-bottom:10px}
.top h1{font-size:20pt;margin:0;color:#0b5394}
.unit{background:#ffb300;color:#1d2433;font-weight:700;border-radius:20px;padding:3px 12px;font-size:11pt}
.name{display:flex;gap:24px;font-size:11.5pt;margin:6px 0 10px}
.name span{flex:1;border-bottom:1px solid #555;padding-bottom:2px}
.obj{background:#eef4fb;border-left:5px solid #0b5394;padding:7px 11px;margin-bottom:8px;font-size:12pt}
.warm{background:#fff7e0;border:1px dashed #e0a100;padding:7px 11px;margin-bottom:10px;font-size:11.5pt}
h2{font-size:13.5pt;color:#0b5394;margin:12px 0 6px;border-bottom:1px solid #c9d7ea;padding-bottom:3px}
ol{margin:0;padding-left:26px}
li{margin:0 0 4px;page-break-inside:avoid}
.ans-line{border-bottom:1px solid #9aa5b5;height:26px;margin:2px 0 8px}
.big .ans-line{height:26px}
.grid2{display:grid;grid-template-columns:1fr 1fr;column-gap:26px}
.foot{margin-top:10px;font-size:10pt;color:#667;text-align:center}
.score{float:right;font-size:11pt;border:2px solid #0b5394;border-radius:8px;padding:2px 10px}
.key li{margin-bottom:3px}
.key .a{color:#0a7d33;font-weight:700}
.key h1{color:#0a7d33}
.key .top{border-color:#0a7d33}
`;

function sheet(w, idx) {
  let n = 0;
  const secs = (w.sections || []).map(s => {
    const isA = /part a/i.test(s.heading);
    const items = (s.problems || []).map(p => { n++; return `<li value="${n}">${lines(p.q)}<div class="ans-line"></div>${/part c/i.test(s.heading) ? '<div class="ans-line"></div>' : ''}</li>`; }).join('');
    return `<h2>${esc(s.heading)}</h2><ol class="${isA ? 'grid2' : 'big'}">${items}</ol>`;
  }).join('');
  return `<section class="ws">
<div class="top"><h1>${esc(w.title)}</h1><span class="unit">${esc(w.unit)}</span></div>
<div class="name"><span>Name:</span><span>Date:</span><span style="flex:.5">Score: ____ / ${n}</span></div>
<div class="obj"><b>Goal:</b> ${esc(w.objective)}</div>
<div class="warm"><b>Warm-up example:</b> ${lines(w.warmup)}</div>
${secs}
<div class="foot">Texas Math Quest: Kindergarten &middot; Practice after the game level &middot; Have fun learning!</div>
</section>`;
}

function key(w) {
  let n = 0;
  const secs = (w.sections || []).map(s => `<h2>${esc(s.heading)}</h2><ol>${(s.problems || []).map(p => { n++; return `<li value="${n}">${lines(p.q)}<br><span class="a">Answer: ${lines(p.a)}</span></li>`; }).join('')}</ol>`).join('');
  return `<section class="ws key"><div class="top"><h1>Answer Key: ${esc(w.title)}</h1><span class="unit">${esc(w.unit)}</span></div>${secs}</section>`;
}

const page = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${css}</style></head><body>${body}</body></html>`;
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const out = [];
data.worksheets.forEach((w, i) => {
  const f = `${String(i + 1).padStart(2, '0')}_${slug(w.unit)}_${slug(w.title.replace(/- practice/i, ''))}.html`;
  fs.writeFileSync(path.join(dir, f), page(w.title, sheet(w, i) + key(w)));
  out.push(f);
});
fs.writeFileSync(path.join(dir, 'Kindergarten_Workbook_ALL.html'), page('Texas Math Quest Kindergarten Workbook', data.worksheets.map(sheet).join('')));
fs.writeFileSync(path.join(dir, 'Kindergarten_AnswerKey_ALL.html'), page('Texas Math Quest Kindergarten Answer Key', data.worksheets.map(key).join('')));
console.log(out.concat(['Kindergarten_Workbook_ALL.html', 'Kindergarten_AnswerKey_ALL.html']).join('\n'));




