# Rebuilds Xplorers Academy\index.html from whatever grade folders exist. Re-run after adding grades.
$root = Split-Path $PSScriptRoot -Parent
$meta = [ordered]@{
  'Pre-K Texas Math'        = @{n='Pre-K';        tag='PK';  std='Texas Prekindergarten Guidelines (Math)'; age='Ages 4-5'; c1='#ff9a9e'; c2='#fecfef'; icon='🐣'}
  'Kindergarten Texas Math' = @{n='Kindergarten'; tag='K';   std='TEKS K.2 - K.9'; age='Ages 5-6';  c1='#a1c4fd'; c2='#c2e9fb'; icon='🌱'}
  'Grade 1 Texas Math'      = @{n='Grade 1';      tag='1';   std='TEKS 1.2 - 1.9'; age='Ages 6-7';  c1='#fddb92'; c2='#d1fdff'; icon='☀️'}
  'Grade 2 Texas Math'      = @{n='Grade 2';      tag='2';   std='TEKS 2.2 - 2.11'; age='Ages 7-8'; c1='#84fab0'; c2='#8fd3f4'; icon='🐉'}
  'Grade 3 Texas Math'      = @{n='Grade 3';      tag='3';   std='TEKS 3.2 - 3.9'; age='Ages 8-9';  c1='#f6d365'; c2='#fda085'; icon='🔥'}
  'Grade 4 Texas Math'      = @{n='Grade 4';      tag='4';   std='TEKS 4.2 - 4.10'; age='Ages 9-10'; c1='#a18cd1'; c2='#fbc2eb'; icon='🚀'}
  'Grade 5 Texas Math'      = @{n='Grade 5';      tag='5';   std='TEKS 5.2 - 5.10'; age='Ages 10-11'; c1='#43e97b'; c2='#38f9d7'; icon='🏆'}
  'Grade 6 Texas Math'      = @{n='Grade 6';      tag='6';   std='TEKS 6.2 - 6.14'; age='Ages 11-12'; c1='#fa709a'; c2='#fee140'; icon='⚡'}
  'Grade 7 Texas Math'      = @{n='Grade 7';      tag='7';   std='TEKS 7.2 - 7.13'; age='Ages 12-13'; c1='#30cfd0'; c2='#a8edea'; icon='🌌'}
  'Grade 8 Texas Math'      = @{n='Grade 8';      tag='8';   std='TEKS 8.2 - 8.12'; age='Ages 13-14'; c1='#ff758c'; c2='#ff7eb3'; icon='🧠'}
}
function U($p){ ($p -split '[\\/]' | % { [uri]::EscapeDataString($_) }) -join '/' }
function Enc($s){ [System.Net.WebUtility]::HtmlEncode($s) }
$cards = @(); $totUnits = 0; $totGames = 0
foreach($k in $meta.Keys){
  $dir = Join-Path $root $k; if(!(Test-Path $dir)){ continue }
  $m = $meta[$k]
  $game = Get-ChildItem $dir -Filter 'Texas_Math_Quest_*.html' | Select -First 1
  $ws = Join-Path $dir 'Worksheets'
  $wb = Get-ChildItem $ws -Filter '*_Workbook_ALL.pdf' -EA 0 | Select -First 1
  $ak = Get-ChildItem $ws -Filter '*_AnswerKey_ALL.pdf' -EA 0 | Select -First 1
  $units = Get-ChildItem $ws -Filter '*.pdf' -EA 0 | ? { $_.Name -match '^\d\d_' } | Sort Name
  $totUnits += $units.Count; if($game){ $totGames++ }
  $li = ($units | % {
    $parts = $_.BaseName -split '_',3
    $tok = $parts[1] -split '-'; $pre = if($tok[0] -eq 'pk'){'PK '}else{'TEKS '}; $tok = $tok[1..($tok.Count-1)]; $pairs = for($j=0;$j -lt $tok.Count-1;$j+=2){ ($tok[$j]+'.'+$tok[$j+1]).ToUpper() }; $std = $pre + ($pairs -join ', ')
    $title = (Get-Culture).TextInfo.ToTitleCase(($parts[2] -replace '-',' '))
    "<li><a href='$(U "$k\Worksheets\$($_.Name)")' target='_blank'><span>$(Enc $title)</span><small>$(Enc $std)</small></a></li>"
  }) -join "`n"
  $gameBtn = if($game){ "<a class='btn play' href='$(U "$k\$($game.Name)")' target='_blank'>▶ Play Quest</a>" } else { "<span class='btn off'>Game coming soon</span>" }
  $wbBtn = if($wb){ "<a class='btn' href='$(U "$k\Worksheets\$($wb.Name)")' target='_blank'>📘 Workbook PDF</a>" } else { '' }
  $akBtn = if($ak){ "<a class='btn key teacher' href='$(U "$k\Worksheets\$($ak.Name)")' target='_blank'>🔑 Answer Key</a>" } else { '' }
  $cards += @"
<section class='card' data-grade='$($m.tag)' style='--c1:$($m.c1);--c2:$($m.c2)'>
  <div class='hero'><div class='icon'>$($m.icon)</div><div><h2>$(Enc $m.n)</h2><p>$(Enc $m.std) · $(Enc $m.age)</p></div><div class='badge'>$($units.Count) units</div></div>
  <div class='actions'>$gameBtn $wbBtn $akBtn</div>
  <details><summary>Practice worksheets by unit</summary><ul>$li</ul></details>
</section>
"@
}
$date = Get-Date -Format 'MMMM d, yyyy'
$html = @"
<!doctype html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>
<title>Xplorers Academy · Texas Math Quest</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:'Segoe UI',system-ui,sans-serif;background:#0d1030;color:#fff;min-height:100vh;overflow-x:hidden}
#stars{position:fixed;inset:0;z-index:-1}
header{text-align:center;padding:48px 20px 24px}
header h1{font-size:clamp(2rem,5vw,3.4rem);margin:0}.gt{background:linear-gradient(90deg,#ffd86f,#fc6262,#a18cd1,#84fab0);-webkit-background-clip:text;color:transparent;animation:hue 8s linear infinite}
@keyframes hue{to{filter:hue-rotate(360deg)}}
header p{opacity:.85;font-size:1.1rem;margin:10px 0 0}
.stats{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin:22px 0 4px}
.stat{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:14px;padding:10px 18px;backdrop-filter:blur(8px)}
.stat b{font-size:1.5rem;display:block}
.bar{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;padding:8px 16px 18px}
.bar button{border:0;border-radius:999px;padding:8px 16px;font-weight:700;cursor:pointer;background:rgba(255,255,255,.12);color:#fff}
.bar button.on{background:#ffd86f;color:#1b1b3a}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:22px;padding:10px clamp(14px,4vw,48px) 60px;max-width:1400px;margin:auto}
.card{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:22px;overflow:hidden;backdrop-filter:blur(10px);transition:transform .25s,box-shadow .25s}
.card:hover{transform:translateY(-6px) rotate(-.4deg);box-shadow:0 18px 40px rgba(0,0,0,.45)}
.hero{display:flex;align-items:center;gap:14px;padding:20px;background:linear-gradient(135deg,var(--c1),var(--c2));color:#1b1b3a}
.icon{font-size:2.6rem;animation:bob 3s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-6px)}}
.hero h2{margin:0;font-size:1.5rem}.hero p{margin:2px 0 0;font-size:.85rem;opacity:.8}
.badge{margin-left:auto;background:rgba(255,255,255,.6);border-radius:999px;padding:4px 10px;font-weight:700;font-size:.8rem;white-space:nowrap}
.actions{display:flex;flex-wrap:wrap;gap:8px;padding:16px 18px 6px}
.btn{text-decoration:none;color:#fff;background:rgba(255,255,255,.12);padding:9px 14px;border-radius:12px;font-weight:600;font-size:.92rem}
.btn:hover{background:rgba(255,255,255,.22)}.btn.play{background:linear-gradient(135deg,#ff8a00,#e52e71);box-shadow:0 4px 14px rgba(229,46,113,.45)}
.btn.off{opacity:.5}
details{padding:6px 18px 16px}summary{cursor:pointer;opacity:.85;padding:6px 0}
ul{list-style:none;padding:0;margin:6px 0 0}li a{display:flex;justify-content:space-between;gap:10px;color:#fff;text-decoration:none;padding:7px 10px;border-radius:10px}
li a:hover{background:rgba(255,255,255,.1)}li small{opacity:.6;white-space:nowrap}
body:not(.teacher) .teacher{display:none}
footer{text-align:center;opacity:.6;padding:0 0 30px;font-size:.85rem}
.lms{display:flex;align-items:center;gap:14px;max-width:760px;margin:22px auto 0;padding:16px 22px;border-radius:20px;text-decoration:none;color:#fff;background:linear-gradient(135deg,#7c5cff,#ff6aa2);box-shadow:0 10px 30px rgba(124,92,255,.35);transition:.2s}.lms:hover{transform:translateY(-3px)}.lms .li{font-size:40px}.lms b{font-size:1.25rem;display:block}.lms span{opacity:.9;font-size:.92rem}.lms .go{margin-left:auto;background:#fff;color:#5a3fd6;font-weight:800;padding:10px 16px;border-radius:12px;white-space:nowrap}
@media print{#stars,.bar{display:none}body{background:#fff;color:#000}}
</style></head><body>
<canvas id='stars'></canvas>
<header><h1><span class='em'>🧭</span> <span class='gt'>Xplorers Academy</span></h1><p>Texas Math Quest · Pre-K through Grade $(($meta.Keys | ? { Test-Path (Join-Path $root $_) } | Select -Last 1) -replace ' Texas Math','' -replace 'Grade ','')</p>
<div class='stats'><div class='stat'><b>$($cards.Count)</b>grade levels</div><div class='stat'><b>$totGames</b>quest games</div><div class='stat'><b>$totUnits</b>worksheet units</div></div>
$(if(Test-Path (Join-Path $root 'lms\index.html')){"<a class='lms' href='lms/index.html'><div class='li'>🪐</div><div><b>Xplorers LMS</b><span>Student, parent &amp; teacher dashboards · assign quizzes &amp; worksheets · live games · TEKS mastery reports</span></div><div class='go'>Open LMS ➜</div></a>"})</header>
<div class='bar' id='bar'><button class='on' data-f='all'>All</button><button data-f='PK,K,1,2'>Pre-K – 2</button><button data-f='3,4,5'>Grades 3 – 5</button>$(if(Test-Path (Join-Path $root 'Grade 6 Texas Math')){"<button data-f='6,7,8'>Grades 6 – 8</button>"})<button id='tm'>🔒 Teacher mode</button></div>
<main>
$($cards -join "`n")
</main>
<footer>Test Prep Pundits LLC · Xplorers Academy · Works offline · Updated $date</footer>
<script>
const cv=document.getElementById('stars'),x=cv.getContext('2d');let S=[];function rs(){cv.width=innerWidth;cv.height=innerHeight;S=Array.from({length:140},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.6+.2,v:Math.random()*.3+.05}))}rs();onresize=rs;
(function t(){x.clearRect(0,0,cv.width,cv.height);for(const s of S){s.y+=s.v;if(s.y>cv.height)s.y=0;x.globalAlpha=.4+Math.random()*.6;x.fillStyle='#fff';x.beginPath();x.arc(s.x,s.y,s.r,0,7);x.fill()}requestAnimationFrame(t)})();
document.querySelectorAll('#bar button[data-f]').forEach(b=>b.onclick=()=>{document.querySelectorAll('#bar button[data-f]').forEach(o=>o.classList.remove('on'));b.classList.add('on');const f=b.dataset.f;document.querySelectorAll('.card').forEach(c=>c.style.display=(f=='all'||f.split(',').includes(c.dataset.grade))?'':'none')});
const tm=document.getElementById('tm');function setT(on){document.body.classList.toggle('teacher',on);tm.textContent=on?'🔓 Teacher mode':'🔒 Teacher mode';localStorage.xaTeacher=on?1:''}
setT(!!localStorage.xaTeacher||location.hash=='#teacher');tm.onclick=()=>setT(!document.body.classList.contains('teacher'));
</script></body></html>
"@
[IO.File]::WriteAllText((Join-Path $root 'index.html'), $html, [Text.UTF8Encoding]::new($false))
"Wrote index.html: $($cards.Count) grades, $totGames games, $totUnits units"
