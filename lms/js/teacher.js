/* Teacher dashboard */
(function(){
const esc=App.esc;let LIB={grade:null,q:'',teks:''},REP={cls:null},LIVE={code:null,timer:null};
const T=App.views.teacher={tabs:[['home','🏠 Overview'],['classes','👥 Classes'],['library','📚 Library'],['assign','📋 Assignments'],['live','📡 Live game'],['reports','📊 Reports'],['builder','🛠 Quiz builder'],['msg','💬 Messages']],
render(tab,el,me){clearInterval(LIVE.timer);(R[tab]||R.home)(el,me)}};
const myStudents=me=>{const ids=new Set();DB.classesOfTeacher(me.id).forEach(c=>c.studentIds.forEach(i=>ids.add(i)));return[...ids].map(DB.user).filter(Boolean)};
const myAssign=me=>{const cids=DB.classesOfTeacher(me.id).map(c=>c.id);return DB.data.assignments.filter(a=>cids.includes(a.classId))};
const targets=(a)=>{const c=DB.data.classes.find(c=>c.id===a.classId);return(a.studentIds||c.studentIds).map(DB.user).filter(Boolean)};
const R={};

R.home=(el,me)=>{const st=myStudents(me),as=myAssign(me);const accs=st.map(s=>DB.accuracy(s.id)).filter(x=>x!=null);
  const help=[];st.forEach(s=>{const m=DB.mastery(s.id);Object.keys(m).forEach(k=>{if(m[k]<60)help.push([s,k,m[k]])});as.forEach(a=>{if(targets(a).includes(s)&&DB.status(s.id,a).k==='late')help.push([s,'Late: '+a.title,null])})});
  const recent=DB.data.attempts.filter(t=>st.some(s=>s.id===t.studentId)).sort((a,b)=>a.ts<b.ts?1:-1).slice(0,8);
  el.innerHTML=`<h2>Good to see you, ${esc(me.name)} 👋</h2><div class="grid g4">
    <div class="card stat"><small>Classes</small><b>${DB.classesOfTeacher(me.id).length}</b></div><div class="card stat"><small>Students</small><b>${st.length}</b></div>
    <div class="card stat"><small>Open assignments</small><b>${as.filter(a=>a.due>=DB.today()).length}</b></div><div class="card stat"><small>Class accuracy</small><b>${accs.length?Math.round(accs.reduce((a,b)=>a+b,0)/accs.length)+'%':'—'}</b></div></div>
    <div class="grid g2" style="margin-top:14px"><div class="card"><h3>⚠️ Needs attention (${help.length})</h3><div class="list">${help.slice(0,10).map(h=>`<div class="row between"><span>${esc(h[0].avatar)} <b>${esc(h[0].name)}</b> · ${esc(h[1])}</span>${h[2]!=null?App.pct(h[2]):'<span class="pill bad">late</span>'}</div>`).join('')||'<div class="mut">Everyone is on track 🎉</div>'}</div></div>
    <div class="card"><h3>🕑 Recent activity</h3><div class="list">${recent.map(t=>{const s=DB.user(t.studentId);const it=t.kind==='quiz'?DB.quiz(t.refId):DB.WS[t.refId];return`<div class="row between"><span>${esc(s.avatar)} ${esc(s.name)} · ${esc(it?it.title:t.refId)} <span class="small mut">${App.date(t.ts)}</span></span>${App.pct(t.pct)}</div>`}).join('')||'<div class="mut">No activity yet.</div>'}</div></div></div>
    <div class="row" style="margin-top:14px"><button class="btn pri" data-go="library">➕ Assign from library</button><button class="btn" data-go="live">📡 Host a live game</button><button class="btn" data-go="reports">📊 Open reports</button>${me.admin?'<button class="btn" id="createTeacher">Create teacher account</button>':''}</div>`;
  el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{App.tab=b.dataset.go;App.render()});const create=el.querySelector('#createTeacher');if(create)create.onclick=()=>App.createTeacherAccount&&App.createTeacherAccount();};

R.classes=(el,me)=>{const cls=DB.classesOfTeacher(me.id);
  el.innerHTML=`<div class="row between"><h2>Classes</h2><button class="btn pri" id="add">➕ New class</button></div><div class="grid g2">${cls.map(c=>`<div class="card"><div class="row between"><h3>${esc(c.name)}</h3><span class="pill">${esc(DB.GRADE[c.grade].name)}</span></div>
    <div class="row between"><span class="mut">Join code</span><span class="code" style="font-size:26px;letter-spacing:4px">${c.joinCode}</span></div>
    <table><tr><th></th><th>Student</th><th>PIN</th><th>Family code</th><th>Supports</th><th></th></tr>${DB.studentsOf(c).map(s=>`<tr><td>${esc(s.avatar)}</td><td>${esc(s.name)}</td><td>${App.pinCell?App.pinCell(s):esc(s.pin)}</td><td><code>${s.familyCode}</code></td>
      <td>${['readAloud','extraTime','reducedChoices'].map(k=>`<label class="small" style="margin:0;display:inline"><input type="checkbox" data-acc="${s.id}|${k}" ${s.acc&&s.acc[k]?'checked':''}> ${{readAloud:'🔊',extraTime:'⏱',reducedChoices:'✂️'}[k]}</label>`).join(' ')}</td>
      <td><button class="btn sm ghost" data-rm="${c.id}|${s.id}" title="Remove">✕</button></td></tr>`).join('')}</table>
    <p class="small mut">Supports: 🔊 read-aloud · ⏱ 1.5× time · ✂️ reduced choices</p>
    <div class="row"><button class="btn sm" data-addst="${c.id}">➕ Add student</button><button class="btn sm" data-code="${c.id}">↻ New join code</button><button class="btn sm bad" data-del="${c.id}">Delete class</button></div></div>`).join('')||'<div class="empty">No classes yet.</div>'}</div>`;
  el.querySelector('#add').onclick=()=>App.modal(`<h2>New class</h2><label>Name</label><input id="n" placeholder="e.g. Grade 4 Rockets"><label>Grade</label><select id="g">${App.gradeOpts('4')}</select><div class="row" style="margin-top:14px"><button class="btn pri" id="ok">Create</button><button class="btn" data-close>Cancel</button></div>`,(m,x)=>{
    m.querySelector('#ok').onclick=()=>{const n=m.querySelector('#n').value.trim();if(!n)return;DB.data.classes.push({id:DB.uid('c'),name:n,grade:m.querySelector('#g').value,teacherId:me.id,joinCode:DB.code6(),studentIds:[]});DB.save();x();App.render()}});
  el.querySelectorAll('[data-acc]').forEach(b=>b.onchange=()=>{const[sid,k]=b.dataset.acc.split('|');const s=DB.user(sid);s.acc=s.acc||{};s.acc[k]=b.checked;DB.save();App.toast('Supports updated')});
  el.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const[cid,sid]=b.dataset.rm.split('|');if(!confirm('Remove this student from the class?'))return;const c=DB.data.classes.find(c=>c.id===cid);c.studentIds=c.studentIds.filter(i=>i!==sid);DB.save();App.render()});
  el.querySelectorAll('[data-code]').forEach(b=>b.onclick=()=>{DB.data.classes.find(c=>c.id===b.dataset.code).joinCode=DB.code6();DB.save();App.render()});
  el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(!confirm('Delete this class and its assignments? Student accounts stay.'))return;DB.data.classes=DB.data.classes.filter(c=>c.id!==b.dataset.del);DB.data.assignments=DB.data.assignments.filter(a=>a.classId!==b.dataset.del);DB.save();App.render()});
  el.querySelectorAll('[data-addst]').forEach(b=>b.onclick=()=>{const c=DB.data.classes.find(c=>c.id===b.dataset.addst);App.modal(`<h2>Add student to ${esc(c.name)}</h2><label>Name</label><input id="n"><label>PIN (4–6 digits)</label><input id="p" value="${1000+Math.floor(Math.random()*9000)}"><label>Avatar</label><select id="a">${App.AVATARS.map(a=>`<option>${a}</option>`).join('')}</select><div class="row" style="margin-top:14px"><button class="btn pri" id="ok">Add</button><button class="btn" data-close>Cancel</button></div>`,(m,x)=>{
    m.querySelector('#ok').onclick=()=>{const n=m.querySelector('#n').value.trim(),p=m.querySelector('#p').value.trim();if(!n||!/^\d{4,6}$/.test(p))return App.toast('Name and 4–6 digit PIN needed',1);
      const u={id:DB.uid('s'),role:'student',name:n,avatar:m.querySelector('#a').value,grade:c.grade,pin:p,xp:0,streak:0,lastDay:'',badges:[],familyCode:DB.code6(),acc:{}};DB.data.users.push(u);c.studentIds.push(u.id);DB.save();x();App.render()}})});
};

R.library=(el,me)=>{if(!LIB.grade){const c=DB.classesOfTeacher(me.id)[0];LIB.grade=c?c.grade:'3'}const g=DB.GRADE[LIB.grade];const f=x=>(!LIB.q||(x.title+' '+(x.teks||x.unit)).toLowerCase().includes(LIB.q.toLowerCase()))&&(!LIB.teks||(x.teks||x.unit)===LIB.teks);
  const quizzes=g.quizzes.concat(DB.data.customQuizzes.filter(q=>q.gradeId===g.id)).filter(f);const ws=g.worksheets.filter(f);
  el.innerHTML=`<div class="row between"><h2>📚 Library · ${esc(g.name)}</h2><div class="row"><select id="g">${App.gradeOpts(LIB.grade)}</select><select id="t"><option value="">All TEKS</option>${App.teksList(g.id).map(t=>`<option ${t===LIB.teks?'selected':''}>${esc(t)}</option>`).join('')}</select><input id="q" placeholder="Search…" value="${esc(LIB.q)}"></div></div>
    <div class="card row between" style="margin:10px 0"><span>🎮 <b>${esc(g.name)} Quest game</b> — 10 worlds, boss battle${g.workbook?' · full workbook PDF':''}</span><span class="row"><a class="btn sm pri" target="_blank" href="${esc(g.game)}">▶ Launch game</a>${g.workbook?`<a class="btn sm" target="_blank" href="${esc(g.workbook)}">📘 Workbook</a>`:''}</span></div>
    <h3>Quizzes (${quizzes.length})</h3><div class="grid g3">${quizzes.map(q=>`<div class="card"><div class="row between"><span class="pill ${q.kind==='boss'?'bad':q.custom?'warn':'info'}">${q.kind==='boss'?'BOSS':q.custom?'CUSTOM':esc(q.teks)}</span><span class="small mut">${q.questions.length} Qs</span></div>
      <h3 style="margin-top:8px">${esc(q.icon||'')} ${esc(q.title)}</h3><p class="small mut">${esc(q.desc||'')}</p><div class="small mut">${[...new Set(q.questions.map(x=>x.type))].join(' · ')}</div><div class="row" style="margin-top:10px"><button class="btn sm" data-pv="${q.id}">👁 Preview</button><button class="btn sm pri" data-as="${q.id}">Assign</button></div></div>`).join('')||'<div class="mut">No matches.</div>'}</div>
    <h3 style="margin-top:18px">Worksheets (${ws.length})</h3><div class="grid g3">${ws.map(w=>`<div class="card"><span class="pill info">${esc(w.unit)}</span><h3 style="margin-top:8px">${esc(w.title)}</h3><p class="small mut">${esc(w.objective)}</p><div class="small mut">${w.problems.length} problems with answer key</div>
      <div class="row" style="margin-top:10px"><a class="btn sm" target="_blank" href="${esc(w.html)}">Open</a>${w.pdf?`<a class="btn sm" target="_blank" href="${esc(w.pdf)}">PDF</a>`:''}<button class="btn sm" data-wp="${w.id}">Try</button><button class="btn sm pri" data-aw="${w.id}">Assign</button></div></div>`).join('')}</div>`;
  el.querySelector('#g').onchange=e=>{LIB.grade=e.target.value;LIB.teks='';App.render()};el.querySelector('#t').onchange=e=>{LIB.teks=e.target.value;App.render()};
  el.querySelector('#q').onchange=e=>{LIB.q=e.target.value;App.render()};
  el.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>App.playQuiz(null,DB.quiz(b.dataset.pv),'selfpaced',null));
  el.querySelectorAll('[data-as]').forEach(b=>b.onclick=()=>App.assignDialog('quiz',b.dataset.as,me));
  el.querySelectorAll('[data-aw]').forEach(b=>b.onclick=()=>App.assignDialog('worksheet',b.dataset.aw,me));
  el.querySelectorAll('[data-wp]').forEach(b=>b.onclick=()=>App.worksheetPractice(DB.WS[b.dataset.wp],null,null));
};

R.assign=(el,me)=>{const as=myAssign(me).sort((a,b)=>a.due<b.due?1:-1);
  el.innerHTML=`<div class="row between"><h2>📋 Assignments</h2><button class="btn pri" id="lib">➕ New from library</button></div><div class="scroll"><table><tr><th>Activity</th><th>Class</th><th>Mode</th><th>Due</th><th>Done</th><th>Avg</th><th></th></tr>
    ${as.map(a=>{const st=targets(a);const res=st.map(s=>DB.bestFor(s.id,a.id)).filter(Boolean);const avg=res.length?Math.round(res.reduce((x,y)=>x+y.pct,0)/res.length):null;const c=DB.data.classes.find(c=>c.id===a.classId);
      return`<tr><td><b>${esc(a.title)}</b><div class="small mut">${a.kind} · ${esc(a.teks||'')}</div></td><td>${esc(c.name)}</td><td>${App.MODES[a.mode]}</td><td>${App.date(a.due)} ${a.due<DB.today()?'<span class="pill bad">closed</span>':''}</td>
      <td>${res.length}/${st.length}${App.bar(st.length?res.length/st.length*100:0)}</td><td>${App.pct(avg)}</td><td><button class="btn sm" data-v="${a.id}">Details</button> <button class="btn sm ghost" data-d="${a.id}">🗑</button></td></tr>`}).join('')}</table></div>${as.length?'':'<div class="empty">No assignments yet.</div>'}`;
  el.querySelector('#lib').onclick=()=>{App.tab='library';App.render()};
  el.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{if(confirm('Delete this assignment? Student attempts are kept.')){DB.data.assignments=DB.data.assignments.filter(a=>a.id!==b.dataset.d);DB.save();App.render()}});
  el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const a=DB.data.assignments.find(a=>a.id===b.dataset.v);const it=DB.item(a);
    App.modal(`<div class="row between"><h2>${esc(a.title)}</h2><button class="btn sm" data-close>✕</button></div><p class="mut small">${App.MODES[a.mode]} · due ${App.date(a.due)}${a.timer?' · '+a.timer+' min':''}</p>
      <table><tr><th>Student</th><th>Status</th><th>Best</th><th>Attempts</th>${a.mode==='paper'||a.kind==='worksheet'?'<th>Paper score %</th>':''}</tr>${targets(a).map(s=>{const stt=DB.status(s.id,a);const n=DB.data.attempts.filter(t=>t.studentId===s.id&&t.assignmentId===a.id).length;
        return`<tr><td>${esc(s.avatar)} ${esc(s.name)}</td><td>${stt.k==='done'?'<span class="pill ok">done</span>':stt.k==='late'?'<span class="pill bad">missing</span>':'<span class="pill">to do</span>'}</td><td>${App.pct(stt.pct)}</td><td>${n}</td>
        ${a.mode==='paper'||a.kind==='worksheet'?`<td><input type="number" min="0" max="100" style="width:80px" data-ps="${s.id}" value="${DB.data.paperScores[a.id+'|'+s.id]??''}"></td>`:''}</tr>`}).join('')}</table>
      ${a.kind==='quiz'&&it?`<h3 style="margin-top:14px">Question analysis</h3><table><tr><th>#</th><th>Question</th><th>Type</th><th>Correct</th></tr>${it.questions.map((q,i)=>{const rs=DB.data.attempts.filter(t=>t.assignmentId===a.id).map(t=>t.responses.find(r=>r.i===i)).filter(Boolean);const p=rs.length?Math.round(rs.filter(r=>r.correct).length/rs.length*100):null;
        return`<tr><td>${i+1}</td><td class="small">${esc(q.prompt)}</td><td>${q.type}</td><td>${App.pct(p)}</td></tr>`}).join('')}</table>`:''}`,(m)=>{
      m.querySelectorAll('[data-ps]').forEach(i=>i.onchange=()=>{const k=a.id+'|'+i.dataset.ps;if(i.value==='')delete DB.data.paperScores[k];else DB.data.paperScores[k]=Math.max(0,Math.min(100,+i.value));DB.save();App.toast('Paper score saved')})})});
};

R.live=(el,me)=>{
  const stKey=c=>'xpLive.'+c+'.state';const st=LIVE.code?JSON.parse(localStorage.getItem(stKey(LIVE.code))||'null'):null;
  if(!st){const cls=DB.classesOfTeacher(me.id);const g=LIB.grade||(cls[0]&&cls[0].grade)||'3';
    el.innerHTML=`<h2>📡 Host a live game</h2><p class="mut">Students join from their dashboard with the game code. Leaderboard updates live (same device/browser in offline mode; multi-device needs the cloud backend).</p>
      <div class="card"><div class="row"><div><label>Grade</label><select id="g">${App.gradeOpts(g)}</select></div><div style="flex:1"><label>Quiz</label><select id="qz" style="width:100%">${DB.GRADE[g].quizzes.concat(DB.data.customQuizzes.filter(q=>q.gradeId===g)).map(q=>`<option value="${q.id}">${esc(q.title)} · ${esc(q.teks)}</option>`).join('')}</select></div></div>
      <button class="btn pri" id="go" style="margin-top:14px">Create game room</button></div>`;
    el.querySelector('#g').onchange=e=>{LIB.grade=e.target.value;App.render()};
    el.querySelector('#go').onclick=()=>{const q=DB.quiz(el.querySelector('#qz').value);LIVE.code=String(100000+Math.floor(Math.random()*900000));localStorage.setItem(stKey(LIVE.code),JSON.stringify({status:'lobby',quizId:q.id,title:q.title,host:me.id,ts:Date.now()}));App.render()};return}
  const draw=()=>{const s=JSON.parse(localStorage.getItem(stKey(LIVE.code))||'{}');const ps=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('xpLive.'+LIVE.code+'.p.'))ps.push(JSON.parse(localStorage.getItem(k)))}
    ps.sort((a,b)=>b.score-a.score);
    el.innerHTML=`<div class="row between"><h2>📡 ${esc(s.title)}</h2><span class="pill ${s.status==='running'?'ok':s.status==='ended'?'bad':'warn'}">${s.status}</span></div>
      <div class="grid g2"><div class="card" style="text-align:center"><div class="mut">Join code</div><div class="code">${LIVE.code}</div><p class="mut">${ps.length} player(s) joined</p>
        <div class="row" style="justify-content:center">${s.status==='lobby'?'<button class="btn ok" id="start">▶ Start game</button>':''}${s.status==='running'?'<button class="btn bad" id="end">■ End game</button>':''}${s.status==='ended'?'<button class="btn pri" id="new">New game</button>':''}</div></div>
      <div class="card"><h3>🏆 Leaderboard</h3><div class="lb">${ps.map((p,i)=>`<div><span>${['🥇','🥈','🥉'][i]||'#'+(i+1)} ${esc(p.avatar)} <b>${esc(p.name)}</b></span><span>${p.correct}/${p.total} · <b>${p.score}</b> pts ${p.finished?'✅':''}</span></div>`).join('')||'<div class="mut">Waiting for players…</div>'}</div></div></div>`;
    const set=v=>{s.status=v;localStorage.setItem(stKey(LIVE.code),JSON.stringify(s));draw()};
    const b1=el.querySelector('#start');if(b1)b1.onclick=()=>set('running');const b2=el.querySelector('#end');if(b2)b2.onclick=()=>set('ended');
    const b3=el.querySelector('#new');if(b3)b3.onclick=()=>{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k.startsWith('xpLive.'+LIVE.code))localStorage.removeItem(k)}LIVE.code=null;App.render()}};
  draw();LIVE.timer=setInterval(draw,1500);
};

R.reports=(el,me)=>{const cls=DB.classesOfTeacher(me.id);if(!cls.length){el.innerHTML='<div class="empty">Create a class first.</div>';return}
  const c=cls.find(x=>x.id===REP.cls)||cls[0];REP.cls=c.id;const st=DB.studentsOf(c);const as=DB.data.assignments.filter(a=>a.classId===c.id);const teks=App.teksList(c.grade);
  el.innerHTML=`<div class="row between"><h2>📊 Reports</h2><div class="row"><select id="c">${cls.map(x=>`<option value="${x.id}" ${x.id===c.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select><button class="btn sm" id="csv">⬇ Gradebook CSV</button><button class="btn sm" id="pr">🖨 Print</button></div></div>
    <h3>Gradebook</h3><div class="scroll"><table class="heat"><tr><th>Student</th><th>Avg</th>${as.map(a=>`<th title="${esc(a.title)}">${esc(a.title.slice(0,14))}</th>`).join('')}</tr>
    ${st.map(s=>`<tr><td><a href="#" data-s="${s.id}">${esc(s.avatar)} ${esc(s.name)}</a></td><td>${App.pct(DB.accuracy(s.id))}</td>${as.map(a=>{const b=DB.bestFor(s.id,a.id);return b?App.mcell(b.pct):`<td class="c m0">${a.due<DB.today()?'miss':'·'}</td>`}).join('')}</tr>`).join('')}</table></div>
    <h3 style="margin-top:18px">Mastery by TEKS</h3><p class="small mut">Points earned ÷ points possible across all attempts per standard (first-try scores; redemption excluded) · <span class="pill bad">&lt;60 needs help</span> <span class="pill warn">60–79 developing</span> <span class="pill ok">80+ mastered</span></p>
    <div class="scroll"><table class="heat"><tr><th>Student</th>${teks.map(t=>`<th>${esc(t.replace('TEKS ',''))}</th>`).join('')}</tr>${st.map(s=>{const m=DB.mastery(s.id);return`<tr><td>${esc(s.avatar)} ${esc(s.name)}</td>${teks.map(t=>App.mcell(m[t])).join('')}</tr>`}).join('')}
    <tr><td><b>Class</b></td>${teks.map(t=>{const v=st.map(s=>DB.mastery(s.id)[t]).filter(x=>x!=null);return App.mcell(v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null)}).join('')}</tr></table></div>`;
  el.querySelector('#c').onchange=e=>{REP.cls=e.target.value;App.render()};el.querySelector('#pr').onclick=()=>print();
  el.querySelector('#csv').onclick=()=>DB.download(c.name.replace(/\W+/g,'_')+'_gradebook.csv',DB.csv([['Student','Average %'].concat(as.map(a=>a.title+' ('+a.due+')'))].concat(st.map(s=>[s.name,DB.accuracy(s.id)].concat(as.map(a=>{const b=DB.bestFor(s.id,a.id);return b?b.pct:''}))))),'text/csv');
  el.querySelectorAll('[data-s]').forEach(a=>a.onclick=e=>{e.preventDefault();App.studentReport(DB.user(a.dataset.s))});
};
App.studentReport=s=>{const xs=DB.attemptsOf(s.id).sort((a,b)=>a.ts<b.ts?1:-1);const m=DB.mastery(s.id);const types={};xs.forEach(t=>(t.responses||[]).forEach(r=>{types[r.type]=types[r.type]||[0,0];types[r.type][1]++;if(r.correct)types[r.type][0]++}));
  App.modal(`<div class="row between"><h2>${esc(s.avatar)} ${esc(s.name)}</h2><button class="btn sm" data-close>✕</button></div><p class="mut">Level ${DB.xpLevel(s.xp||0).lvl} · ${s.xp||0} XP · 🔥 ${s.streak||0}-day streak · accuracy ${DB.accuracy(s.id)??'—'}%</p>
    <h3>Mastery</h3>${Object.keys(m).map(k=>`<div class="row between small"><span>${esc(k)}</span><span>${DB.levelName(m[k])} ${m[k]}%</span></div>${App.bar(m[k])}`).join('')||'<p class="mut">No data yet.</p>'}
    <h3 style="margin-top:12px">By question type</h3><div class="row">${Object.keys(types).map(k=>`<span class="pill">${k}: ${Math.round(types[k][0]/types[k][1]*100)}%</span>`).join('')}</div>
    <h3 style="margin-top:12px">History</h3><table>${xs.slice(0,15).map(t=>{const it=t.kind==='quiz'?DB.quiz(t.refId):DB.WS[t.refId];return`<tr><td>${App.date(t.ts)}</td><td>${esc(it?it.title:'')}</td><td>${esc(t.mode)}</td><td>${App.pct(t.pct)}</td></tr>`}).join('')}</table>`)};

R.builder=(el,me)=>{const g=LIB.grade||'3';const quizzes=DB.GRADE[g].quizzes.filter(q=>q.kind!=='boss');
  el.innerHTML=`<h2>🛠 Quiz builder</h2><div class="grid g2"><div class="card"><h3>⚡ Smart quiz generator</h3><p class="small mut">Mixes questions from the TEKS bank into a new quiz in seconds.</p>
    <label>Grade</label><select id="g">${App.gradeOpts(g)}</select><label>Standards</label><div style="max-height:180px;overflow:auto">${quizzes.map(q=>`<label style="margin:2px 0;color:var(--txt)"><input type="checkbox" class="u" value="${q.id}"> ${esc(q.teks)} · ${esc(q.title)}</label>`).join('')}</div>
    <div class="row"><div><label>Questions</label><select id="n"><option>8</option><option selected>12</option><option>16</option><option>20</option></select></div><div style="flex:1"><label>Title</label><input id="t" placeholder="Spiral Review" style="width:100%"></div></div>
    <button class="btn pri" id="gen" style="margin-top:12px">Generate quiz</button></div>
    <div class="card"><h3>✍️ Write your own</h3><label>Title</label><input id="ct" style="width:100%"><label>TEKS tag</label><input id="ck" placeholder="TEKS ${g}.x"><div id="qs"></div>
    <div class="row" style="margin-top:8px"><button class="btn sm" data-add="mc">+ Multiple choice</button><button class="btn sm" data-add="tf">+ True/False</button><button class="btn sm" data-add="input">+ Typed answer</button></div><button class="btn pri" id="save" style="margin-top:12px">Save quiz</button></div></div>
    <h3 style="margin-top:16px">My custom quizzes</h3><div class="list">${DB.data.customQuizzes.filter(q=>q.createdBy===me.id).map(q=>`<div class="row between"><span><b>${esc(q.title)}</b> <span class="small mut">${esc(DB.GRADE[q.gradeId].name)} · ${q.questions.length} Qs</span></span><span><button class="btn sm" data-pv="${q.id}">Preview</button> <button class="btn sm pri" data-as="${q.id}">Assign</button> <button class="btn sm ghost" data-del="${q.id}">🗑</button></span></div>`).join('')||'<div class="mut">None yet.</div>'}</div>`;
  el.querySelector('#g').onchange=e=>{LIB.grade=e.target.value;App.render()};
  el.querySelector('#gen').onclick=()=>{const ids=[...el.querySelectorAll('.u:checked')].map(b=>b.value);if(!ids.length)return App.toast('Pick at least one standard',1);const n=+el.querySelector('#n').value;
    let pool=[];ids.forEach(id=>DB.quiz(id).questions.forEach(q=>pool.push(q)));pool=Player.shuffle(pool).slice(0,n);const tk=ids.map(i=>DB.quiz(i).teks);
    const q={id:DB.uid('CQ'),custom:true,kind:'quiz',gradeId:g,title:el.querySelector('#t').value.trim()||'Spiral Review: '+tk.join(', '),teks:tk.length===1?tk[0]:'Mixed',desc:'Generated from '+tk.join(', '),icon:'⚡',questions:pool,createdBy:me.id};
    DB.data.customQuizzes.push(q);DB.save();App.toast('Quiz created with '+pool.length+' questions');App.render()};
  const qs=el.querySelector('#qs');el.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const t=b.dataset.add;const d=document.createElement('div');d.className='card';d.style.margin='8px 0';d.dataset.type=t;
    d.innerHTML=`<span class="pill">${t}</span><input class="p" placeholder="Question" style="width:100%;margin:6px 0">${t==='mc'?'<input class="o" placeholder="Correct answer"> <input class="o" placeholder="Wrong 1"> <input class="o" placeholder="Wrong 2"> <input class="o" placeholder="Wrong 3">':t==='tf'?'<select class="a"><option value="true">True</option><option value="false">False</option></select>':'<input class="a" placeholder="Answer (use | for alternatives)">'}<input class="e" placeholder="Explanation (optional)" style="width:100%;margin-top:6px">`;qs.appendChild(d)});
  el.querySelector('#save').onclick=()=>{const title=el.querySelector('#ct').value.trim();const cards=[...qs.children];if(!title||!cards.length)return App.toast('Add a title and at least one question',1);
    const out=[];for(const d of cards){const p=d.querySelector('.p').value.trim();if(!p)return App.toast('Every question needs text',1);const e=d.querySelector('.e').value.trim();
      if(d.dataset.type==='mc'){const o=[...d.querySelectorAll('.o')].map(i=>i.value.trim()).filter(Boolean);if(o.length<2)return App.toast('MC needs a correct + wrong answer',1);const sh=Player.shuffle(o.map((t,i)=>({t,i})));out.push({type:'mc',prompt:p,options:sh.map(x=>x.t),answer:sh.findIndex(x=>x.i===0),explain:e})}
      else if(d.dataset.type==='tf')out.push({type:'tf',prompt:p,answer:d.querySelector('.a').value==='true',explain:e});
      else{const a=d.querySelector('.a').value.trim();if(!a)return App.toast('Typed questions need an answer',1);out.push({type:'input',prompt:p,answer:a,explain:e})}}
    DB.data.customQuizzes.push({id:DB.uid('CQ'),custom:true,kind:'quiz',gradeId:g,title,teks:el.querySelector('#ck').value.trim()||'Custom',desc:'Teacher-made',icon:'✍️',questions:out,createdBy:me.id});DB.save();App.toast('Saved');App.render()};
  el.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>App.playQuiz(null,DB.quiz(b.dataset.pv),'selfpaced',null));
  el.querySelectorAll('[data-as]').forEach(b=>b.onclick=()=>App.assignDialog('quiz',b.dataset.as,me));
  el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('Delete this quiz?')){DB.data.customQuizzes=DB.data.customQuizzes.filter(q=>q.id!==b.dataset.del);DB.save();App.render()}});
};

R.msg=(el,me)=>{const cls=DB.classesOfTeacher(me.id);const parents=DB.data.users.filter(u=>u.role==='parent'&&u.childIds.some(k=>cls.some(c=>c.studentIds.includes(k))));const ms=DB.messagesFor(me.id).concat(DB.data.messages.filter(m=>m.to===me.id)).filter((m,i,a)=>a.indexOf(m)===i).sort((a,b)=>a.ts<b.ts?1:-1);
  const name=id=>{const c=DB.data.classes.find(c=>c.id===id);if(c)return'📣 '+c.name;const u=DB.user(id);return u?u.name:id};
  el.innerHTML=`<h2>💬 Messages</h2><div class="card"><div class="row"><select id="to">${cls.map(c=>`<option value="${c.id}">📣 Announce to ${esc(c.name)}</option>`).join('')}${parents.map(p=>`<option value="${p.id}">✉️ ${esc(p.name)} (parent)</option>`).join('')}</select></div><textarea id="tx" rows="3" style="width:100%;margin-top:8px" placeholder="Write a message…"></textarea><button class="btn pri" id="send" style="margin-top:8px">Send</button></div>
    <div class="list" style="margin-top:12px">${ms.map(m=>`<div><div class="small mut">${esc(name(m.from))} → ${esc(name(m.to))} · ${App.date(m.ts)}</div>${esc(m.text)}</div>`).join('')||'<div class="mut">No messages.</div>'}</div>`;
  el.querySelector('#send').onclick=()=>{const t=el.querySelector('#tx').value.trim();if(!t)return;DB.data.messages.push({id:DB.uid('m'),from:me.id,to:el.querySelector('#to').value,text:t,ts:new Date().toISOString()});DB.save();App.toast('Sent');App.render()}};
})();
