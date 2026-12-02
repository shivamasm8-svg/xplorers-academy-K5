/* Student + Parent dashboards */
(function(){
const esc=App.esc;let PR={grade:null};
const itemTitle=t=>{const it=t.kind==='quiz'?DB.quiz(t.refId):DB.WS[t.refId];return it?it.title:t.refId};
function startAssignment(s,a){const it=DB.item(a);if(!it)return App.toast('This activity is no longer available',1);
  if(a.kind==='worksheet'){if(a.mode==='paper'){App.modal(`<h2>🖨 ${esc(it.title)}</h2><p>This is a <b>paper assignment</b>. Print it, solve it, and hand it to your teacher, who will enter your score.</p><div class="row"><a class="btn pri" target="_blank" href="${esc(it.pdf||it.html)}">${it.pdf?'Open PDF':'Open worksheet'}</a><button class="btn" data-close>Close</button></div>`);return}
    return App.worksheetPractice(it,s,a,App.render)}
  App.playQuiz(s,it,a.mode,a)}
function masteryRows(sid,gid){const m=DB.mastery(sid);return App.teksList(gid).map(k=>{const p=m[k];const prov=p!=null&&DB.provisional(sid,k);
  return`<div style="margin:8px 0"><div class="row between small"><span>${esc(k)}</span><span>${p==null?'<span class="mut">not started</span>':`${DB.levelName(p)}${prov?' <span class="pill">provisional</span>':''} ${p}%`}</span></div>${App.bar(p)}</div>`}).join('')}
function recs(sid,gid){const m=DB.mastery(sid);const g=DB.GRADE[gid];return g.quizzes.filter(q=>q.kind!=='boss').map(q=>({q,p:m[q.teks]})).sort((a,b)=>(a.p??-1)-(b.p??-1)).slice(0,3)}

// ---------------- Student ----------------
const S=App.views.student={tabs:[['home','🏠 Home'],['work','📋 My work'],['practice','🎮 Practice'],['progress','📈 Progress'],['me','🏅 Badges & avatar'],['msg','💬 Messages']],
render(tab,el,me){(SR[tab]||SR.home)(el,me)}};const SR={};
SR.home=(el,me)=>{const L=DB.xpLevel(me.xp||0);const as=DB.assignmentsForStudent(me.id);const todo=as.filter(a=>DB.status(me.id,a).k!=='done').sort((a,b)=>a.due<b.due?-1:1);const rec=recs(me.id,me.grade);
  el.innerHTML=`<div class="card" style="background:linear-gradient(135deg,#3b2bd1,#ff6aa2);border:0"><div class="row"><div class="av lg">${esc(me.avatar)}</div><div style="flex:1"><h2>Hello, ${esc(me.name.split(' ')[0])}! 🚀</h2>
    <div class="row"><span class="pill warn">LVL ${L.lvl}</span><span class="pill">${me.xp||0} XP</span><span class="pill bad">🔥 ${me.streak||0}-day streak</span><span class="pill ok">🏅 ${(me.badges||[]).length} badges</span></div>
    <div style="margin-top:10px;max-width:420px">${App.bar(L.pct,1)}<div class="small">${L.need-L.into} XP to level ${L.lvl+1}</div></div></div>
    <div class="card" style="min-width:250px"><b>📡 Join a live game</b><div class="row" style="margin-top:8px"><input id="code" placeholder="Game code" style="width:130px" inputmode="numeric"><button class="btn pri" id="join">Join</button></div></div></div></div>
    <div class="grid g2" style="margin-top:14px"><div class="card"><h3>📋 To do (${todo.length})</h3><div class="list">${todo.slice(0,6).map(a=>{const late=a.due<DB.today();return`<div class="row between"><span><b>${esc(a.title)}</b><div class="small mut">${App.MODES[a.mode]} · due ${App.date(a.due)} ${late?'<span class="pill bad">late</span>':''}</div></span><button class="btn sm pri" data-a="${a.id}">Start ▶</button></div>`}).join('')||'<div class="mut">All caught up! 🎉</div>'}</div></div>
    <div class="card"><h3>🎯 Recommended practice</h3><div class="list">${rec.map(r=>`<div class="row between"><span>${esc(r.q.icon||'')} <b>${esc(r.q.title)}</b><div class="small mut">${esc(r.q.teks)} · ${r.p==null?'new':DB.levelName(r.p)+' '+r.p+'%'}</div></span><button class="btn sm" data-p="${r.q.id}">Practice</button></div>`).join('')}</div></div></div>`;
  el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>startAssignment(me,DB.data.assignments.find(a=>a.id===b.dataset.a)));
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>App.playQuiz(me,DB.quiz(b.dataset.p),'selfpaced',null));
  const join=()=>{const c=el.querySelector('#code').value.trim();let st=null;try{st=JSON.parse(localStorage.getItem('xpLive.'+c+'.state'))}catch(e){}
    if(!st||st.status==='ended')return App.toast('Game not found or already ended',1);const q=DB.quiz(st.quizId);App.playQuiz(me,q,'live',null,{code:c,sid:me.id,name:me.name,avatar:me.avatar})};
  el.querySelector('#join').onclick=join;el.querySelector('#code').onkeydown=e=>{if(e.key==='Enter')join()}};
SR.work=(el,me)=>{const as=DB.assignmentsForStudent(me.id).sort((a,b)=>a.due<b.due?-1:1);const grp={todo:[],late:[],done:[]};as.forEach(a=>grp[DB.status(me.id,a).k].push(a));
  const row=a=>{const st=DB.status(me.id,a);return`<tr><td><b>${esc(a.title)}</b><div class="small mut">${a.kind} · ${esc(a.teks||'')}</div></td><td>${App.MODES[a.mode]}</td><td>${App.date(a.due)}</td><td>${st.k==='done'?App.pct(st.pct):''}</td><td><button class="btn sm ${st.k==='done'?'':'pri'}" data-a="${a.id}">${st.k==='done'?(a.mode==='test'||a.mode==='paper'?'View':'Retry'):'Start'}</button></td></tr>`};
  el.innerHTML=`<h2>📋 My work</h2>${[['late','⏰ Late'],['todo','📌 To do'],['done','✅ Completed']].map(([k,l])=>`<h3 style="margin-top:14px">${l} (${grp[k].length})</h3>${grp[k].length?`<table>${grp[k].map(row).join('')}</table>`:'<div class="mut small">Nothing here.</div>'}`).join('')}`;
  el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=DB.data.assignments.find(a=>a.id===b.dataset.a);if(DB.status(me.id,a).k==='done'&&(a.mode==='test'||a.mode==='paper'))return App.toast('Score: '+DB.status(me.id,a).pct+'%');startAssignment(me,a)})};
SR.practice=(el,me)=>{const gid=PR.grade||me.grade;const g=DB.GRADE[gid];const m=DB.mastery(me.id);
  el.innerHTML=`<div class="row between"><h2>🎮 Practice · ${esc(g.name)}</h2><select id="g">${App.gradeOpts(gid)}</select></div>
    <div class="card row between" style="margin:10px 0;background:linear-gradient(135deg,#0a7a63,#36c5f0);border:0"><span style="font-size:18px">🗺 <b>${esc(g.name)} Quest</b> — explore 10 worlds and beat the boss!</span><a class="btn pri" target="_blank" href="${esc(g.game)}">▶ Play game</a></div>
    <h3>Quizzes</h3><div class="grid g3">${g.quizzes.concat(DB.data.customQuizzes.filter(q=>q.gradeId===gid&&DB.assignmentsForStudent(me.id).some(a=>a.refId===q.id))).map(q=>`<div class="card"><div class="row between"><span class="pill ${q.kind==='boss'?'bad':'info'}">${q.kind==='boss'?'BOSS':esc(q.teks)}</span>${App.pct(m[q.teks])}</div><h3 style="margin-top:8px">${esc(q.icon||'')} ${esc(q.title)}</h3>
      <div class="row"><button class="btn sm pri" data-q="${q.id}|selfpaced">Practice</button><button class="btn sm" data-q="${q.id}|game">🎮 Game mode</button></div></div>`).join('')}</div>
    <h3 style="margin-top:16px">Worksheets</h3><div class="grid g3">${g.worksheets.map(w=>`<div class="card"><span class="pill info">${esc(w.unit)}</span><h3 style="margin-top:8px">${esc(w.title)}</h3><div class="row"><button class="btn sm pri" data-w="${w.id}">Solve online</button><a class="btn sm" target="_blank" href="${esc(w.pdf)}">PDF</a></div></div>`).join('')}</div>`;
  el.querySelector('#g').onchange=e=>{PR.grade=e.target.value;App.render()};
  el.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const[id,mode]=b.dataset.q.split('|');App.playQuiz(me,DB.quiz(id),mode,null)});
  el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>App.worksheetPractice(DB.WS[b.dataset.w],me,null,App.render))};
SR.progress=(el,me)=>{const xs=DB.attemptsOf(me.id).sort((a,b)=>a.ts<b.ts?1:-1);
  el.innerHTML=`<h2>📈 My progress</h2><div class="grid g2"><div class="card"><h3>Skills (${esc(DB.GRADE[me.grade].name)})</h3>${masteryRows(me.id,me.grade)}</div>
    <div class="card"><h3>History</h3><table>${xs.slice(0,20).map(t=>`<tr><td class="small">${App.date(t.ts)}</td><td>${esc(itemTitle(t))}</td><td class="small mut">${esc(t.mode)}</td><td>${App.pct(t.pct)}</td></tr>`).join('')||'<tr><td class="mut">Nothing yet — go play!</td></tr>'}</table></div></div>`};
SR.me=(el,me)=>{const has=new Set(me.badges||[]);
  el.innerHTML=`<h2>🏅 Badges</h2><div class="grid g4">${Object.entries(DB.BADGES).map(([k,b])=>`<div class="card" style="text-align:center;${has.has(k)?'':'opacity:.4;filter:grayscale(1)'}"><div style="font-size:40px">${b[0]}</div><b>${esc(b[1])}</b><div class="small mut">${esc(b[2])}</div></div>`).join('')}</div>
    <h2 style="margin-top:20px">🎨 Choose your avatar</h2><div class="row">${App.AVATARS.map(a=>`<button class="btn" data-av="${a}" style="font-size:28px;${a===me.avatar?'border-color:#ffd54a':''}">${a}</button>`).join('')}</div>`;
  el.querySelectorAll('[data-av]').forEach(b=>b.onclick=()=>{me.avatar=b.dataset.av;DB.save();App.render()})};
SR.msg=(el,me)=>{const ms=DB.messagesFor(me.id);el.innerHTML=`<h2>💬 Messages</h2><div class="list">${ms.map(m=>`<div><div class="small mut">${esc((DB.user(m.from)||{}).name||'')} · ${App.date(m.ts)}</div>${esc(m.text)}</div>`).join('')||'<div class="mut">No messages.</div>'}</div>`};

// ---------------- Parent ----------------
const P=App.views.parent={tabs:[['home','🏠 Overview'],['skills','📈 Skills'],['activity','🕑 Activity'],['msg','💬 Messages'],['report','🖨 Weekly report']],
render(tab,el,me){const kids=me.childIds.map(DB.user).filter(Boolean);if(!kids.length){el.innerHTML='<div class="empty">No linked children.</div>';return}
  if(!kids.find(k=>k.id===App.child))App.child=kids[0].id;const k=DB.user(App.child);
  el.innerHTML=`<div class="row noprint" style="margin-bottom:14px">${kids.map(c=>`<button class="btn ${c.id===k.id?'pri':''}" data-k="${c.id}">${esc(c.avatar)} ${esc(c.name)}</button>`).join('')}<button class="btn sm ghost" id="link">➕ Link another child</button></div><div id="pv"></div>`;
  el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{App.child=b.dataset.k;App.render()});
  el.querySelector('#link').onclick=()=>App.modal(`<h2>Link a child</h2><label>Family code (from the teacher)</label><input id="fc" style="text-transform:uppercase"><div class="row" style="margin-top:12px"><button class="btn pri" id="ok">Link</button><button class="btn" data-close>Cancel</button></div>`,(m,x)=>m.querySelector('#ok').onclick=()=>{
    if(window.XPSync&&XPSync.auth){XPSync.api('/api/link-child',{familyCode:m.querySelector('#fc').value.trim()}).then(r=>{x();App.toast('Linked '+r.child);return XPSync.pull()}).catch(e=>App.toast(e.message,1));return}const s=DB.data.users.find(u=>u.role==='student'&&u.familyCode===m.querySelector('#fc').value.trim().toUpperCase());if(!s)return App.toast('Code not found',1);if(!me.childIds.includes(s.id))me.childIds.push(s.id);DB.save();x();App.child=s.id;App.render()});
  (PRV[tab]||PRV.home)(el.querySelector('#pv'),me,k)}};const PRV={};
PRV.home=(el,me,k)=>{const as=DB.assignmentsForStudent(k.id);const st=as.map(a=>DB.status(k.id,a));const up=as.filter(a=>DB.status(k.id,a).k==='todo').sort((a,b)=>a.due<b.due?-1:1);const L=DB.xpLevel(k.xp||0);const m=DB.mastery(k.id);
  const week=DB.attemptsOf(k.id).filter(t=>Date.now()-new Date(t.ts)<7*864e5);
  el.innerHTML=`<div class="grid g4"><div class="card stat"><small>Accuracy</small><b>${DB.accuracy(k.id)??'—'}${DB.accuracy(k.id)!=null?'%':''}</b></div><div class="card stat"><small>Completed</small><b>${st.filter(s=>s.k==='done').length}/${as.length}</b></div>
    <div class="card stat"><small>Missing</small><b style="color:${st.some(s=>s.k==='late')?'var(--bad)':'inherit'}">${st.filter(s=>s.k==='late').length}</b></div><div class="card stat"><small>Level · streak</small><b>${L.lvl} · 🔥${k.streak||0}</b></div></div>
    <div class="card" style="margin-top:14px"><h3>📝 This week</h3><p>${esc(k.name.split(' ')[0])} finished <b>${week.length}</b> activit${week.length===1?'y':'ies'} this week${week.length?` with an average of <b>${Math.round(week.reduce((a,b)=>a+b.pct,0)/week.length)}%</b>`:''}.
      ${Object.keys(m).filter(x=>m[x]>=80).length?` Strong in <b>${Object.keys(m).filter(x=>m[x]>=80).map(esc).join(', ')}</b>.`:''}${Object.keys(m).filter(x=>m[x]<60).length?` Could use extra help with <b>${Object.keys(m).filter(x=>m[x]<60).map(esc).join(', ')}</b>.`:''}</p></div>
    <div class="grid g2" style="margin-top:14px"><div class="card"><h3>📅 Coming up</h3><div class="list">${up.map(a=>`<div class="row between"><span>${esc(a.title)}<div class="small mut">${App.MODES[a.mode]}</div></span><span class="pill">${App.date(a.due)}</span></div>`).join('')||'<div class="mut">Nothing due.</div>'}</div></div>
    <div class="card"><h3>🏅 Badges</h3><div style="font-size:30px">${(k.badges||[]).map(b=>DB.BADGES[b]?`<span title="${esc(DB.BADGES[b][1])}">${DB.BADGES[b][0]}</span>`:'').join(' ')||'<span class="mut small">None yet</span>'}</div></div></div>`};
PRV.skills=(el,me,k)=>{el.innerHTML=`<div class="card"><h3>TEKS mastery · ${esc(DB.GRADE[k.grade].name)}</h3><p class="small mut">Below 60% needs help · 60–79% developing · 80%+ mastered. "Provisional" means fewer than 2 attempts so far.</p>${masteryRows(k.id,k.grade)}</div>`};
PRV.activity=(el,me,k)=>{const xs=DB.attemptsOf(k.id).sort((a,b)=>a.ts<b.ts?1:-1);el.innerHTML=`<div class="card"><h3>Recent activity</h3><table><tr><th>Date</th><th>Activity</th><th>Mode</th><th>Score</th><th>Time</th></tr>${xs.slice(0,30).map(t=>`<tr><td>${App.date(t.ts)}</td><td>${esc(itemTitle(t))}</td><td>${esc(t.mode)}</td><td>${App.pct(t.pct)}</td><td class="small mut">${t.secs?Math.round(t.secs/60)+' min':''}</td></tr>`).join('')}</table>${xs.length?'':'<div class="mut">No activity yet.</div>'}</div>`};
PRV.msg=(el,me,k)=>{const cls=DB.classesOfStudent(k.id);const ms=DB.messagesFor(me.id);
  el.innerHTML=`<div class="card"><h3>Message the teacher</h3><select id="to">${cls.map(c=>{const t=DB.user(c.teacherId);return`<option value="${t.id}">${esc(t.name)} · ${esc(c.name)}</option>`}).join('')}</select><textarea id="tx" rows="3" style="width:100%;margin-top:8px"></textarea><button class="btn pri" id="send" style="margin-top:8px">Send</button></div>
    <div class="list" style="margin-top:12px">${ms.map(m=>`<div><div class="small mut">${esc((DB.user(m.from)||{}).name||'')} · ${App.date(m.ts)}</div>${esc(m.text)}</div>`).join('')||'<div class="mut">No messages.</div>'}</div>`;
  el.querySelector('#send').onclick=()=>{const t=el.querySelector('#tx').value.trim();if(!t||!cls.length)return;DB.data.messages.push({id:DB.uid('m'),from:me.id,to:el.querySelector('#to').value,text:t,ts:new Date().toISOString()});DB.save();App.toast('Sent');App.render()}};
PRV.report=(el,me,k)=>{const xs=DB.attemptsOf(k.id).filter(t=>Date.now()-new Date(t.ts)<7*864e5);const m=DB.mastery(k.id);const up=DB.assignmentsForStudent(k.id).filter(a=>DB.status(k.id,a).k!=='done');
  el.innerHTML=`<div class="card"><div class="row between"><h2>Weekly report · ${esc(k.name)}</h2><button class="btn pri" onclick="print()">🖨 Print</button></div><p class="mut">Xplorers Academy · ${esc(DB.GRADE[k.grade].name)} · week ending ${App.date(DB.today())}</p>
    <p><b>${xs.length}</b> activities · average <b>${xs.length?Math.round(xs.reduce((a,b)=>a+b.pct,0)/xs.length)+'%':'—'}</b> · level ${DB.xpLevel(k.xp||0).lvl} · ${k.xp||0} XP · 🔥 ${k.streak||0}-day streak</p>
    <h3>Activities</h3><table>${xs.map(t=>`<tr><td>${App.date(t.ts)}</td><td>${esc(itemTitle(t))}</td><td>${t.pct}%</td></tr>`).join('')||'<tr><td>No activity this week.</td></tr>'}</table>
    <h3 style="margin-top:12px">Skills</h3><table>${Object.keys(m).map(x=>`<tr><td>${esc(x)}</td><td>${DB.levelName(m[x])}</td><td>${m[x]}%</td></tr>`).join('')}</table>
    <h3 style="margin-top:12px">Still to do</h3><table>${up.map(a=>`<tr><td>${esc(a.title)}</td><td>due ${App.date(a.due)}</td></tr>`).join('')||'<tr><td>All done 🎉</td></tr>'}</table></div>`};
})();
