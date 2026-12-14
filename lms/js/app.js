/* Xplorers LMS core: routing, login, shared UI helpers */
(function(){
const esc=Player.esc;
const App=window.App={tab:null,role:null,pickUser:null,child:null,views:{}};
const $=s=>document.querySelector(s);
App.esc=esc;
App.me=()=>{const id=sessionStorage.getItem('xpLMS.session');return id?DB.user(id):null};
App.toast=(t,bad)=>{const d=document.createElement('div');d.className='toast';if(bad)d.style.background='#ff5470';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2600)};
App.modal=(html,wire)=>{const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="box">${html}</div>`;document.body.appendChild(m);
  m.onclick=e=>{if(e.target===m)m.remove()};m.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>m.remove());wire&&wire(m,()=>m.remove());return m};
App.date=d=>d?new Date(d.length===10?d+'T12:00':d).toLocaleDateString(undefined,{month:'short',day:'numeric'}):'';
App.pct=p=>p==null?'<span class="pill">—</span>':`<span class="pill ${p>=80?'ok':p>=60?'warn':'bad'}">${p}%</span>`;
App.mcell=p=>`<td class="c m${DB.level(p)}" title="${DB.levelName(p)}">${p==null?'·':p+'%'}</td>`;
App.MODES={homework:'📚 Homework',selfpaced:'🧭 Self-paced',game:'🎮 Game',test:'🔒 Test',paper:'🖨 Paper',live:'📡 Live'};
App.AVATARS=['🦊','🐼','🦄','🚀','🐬','🦖','🐯','🐸','🐙','🦁','🐧','🐝','🤖','👾','🧙','🦸','⚽','🎨','🌈','🐉'];
App.teksList=gid=>{const s=[];DB.GRADE[gid].quizzes.forEach(q=>{if(q.kind!=='boss'&&q.teks&&!s.includes(q.teks))s.push(q.teks)});return s};
App.gradeOpts=sel=>DB.C.grades.map(g=>`<option value="${g.id}" ${g.id===sel?'selected':''}>${esc(g.name)}</option>`).join('');
App.bar=(p,x)=>`<div class="bar ${x?'x':''}"><i style="width:${Math.max(0,Math.min(100,p||0))}%"></i></div>`;

App.render=function(){
  const me=App.me();const root=$('#app');
  if(!me){root.innerHTML=loginHTML();return wireLogin()}
  const routedPath=new URLSearchParams(location.search).get('route')||location.pathname;
  const curriculumRoute=window.XACurriculum&&XACurriculum.match(routedPath);
  if(curriculumRoute){root.innerHTML=XACurriculum.render(curriculumRoute,me);return}
  const V=App.views[me.role];if(!App.tab||!V.tabs.find(t=>t[0]===App.tab))App.tab=V.tabs[0][0];
  root.innerHTML=`<div class="top"><div class="logo">🪐 <span>Xplorers LMS</span></div><span class="pill info">${me.role}</span><a class="small noprint" id="hub" href="academic-hub${window.XACurriculum&&XACurriculum.DEV?'?dev=1':''}">← Academic Hub</a><div class="sp"></div>
    <div class="who"><div class="av">${esc(me.avatar||'🙂')}</div><b style="color:var(--txt)">${esc(me.name)}</b><button class="btn sm" id="out">Log out</button></div></div>
    <div class="tabs">${V.tabs.map(t=>`<div class="tab ${t[0]===App.tab?'on':''}" data-t="${t[0]}">${t[1]}</div>`).join('')}</div><main><div class="view" id="view"></div></main>`;
  root.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{App.tab=t.dataset.t;App.render()});
  $('#out').onclick=()=>{sessionStorage.removeItem('xpLMS.session');App.tab=null;App.child=null;App.render()};
  // Academic Hub (grades → subjects → lessons) opens inside the LMS; the file:// copy uses its ?route= form.
  $('#hub').onclick=e=>{if(!window.XACurriculum)return;e.preventDefault();const q=XACurriculum.DEV?'dev=1':'';
    if(location.protocol==='file:'){location.search='?route=/academic-hub'+(q?'&'+q:'');return}
    const p=location.pathname,b=p.indexOf('/lms/')>=0?p.slice(0,p.indexOf('/lms/')+5):'/lms/';XACurriculum.navigate(b+'academic-hub'+(q?'?'+q:''))};
  V.render(App.tab,$('#view'),me);
};

function loginHTML(){
  const r=App.role;const users=r?DB.data.users.filter(u=>u.role===r):[];
  return `<div class="login"><div style="text-align:center"><div style="font-size:60px">🪐</div><h1 class="logo" style="font-size:38px"><span>Xplorers LMS</span></h1>
  <p class="mut">Texas TEKS Math · Pre-K to Grade 8 · Assign, play, track mastery</p></div>
  <div class="roles"><div class="role r1 ${r==='student'?'on':''}" data-r="student"><div class="ic">🧑‍🚀</div><h2>Student</h2><div>Play quests, earn XP & badges</div></div>
  <div class="role r2 ${r==='parent'?'on':''}" data-r="parent"><div class="ic">👪</div><h2>Parent</h2><div>See progress & mastery</div></div>
  <div class="role r3 ${r==='teacher'?'on':''}" data-r="teacher"><div class="ic">👩‍🏫</div><h2>Teacher</h2><div>Classes, assignments, reports</div></div></div>
  ${r?`<div class="card"><h3>Who's signing in?</h3><div class="users">${users.map(u=>`<div class="ubtn ${App.pickUser===u.id?'on':''}" data-u="${u.id}"><span style="font-size:22px">${esc(u.avatar)}</span>${esc(u.name)}</div>`).join('')||'<span class="mut">No accounts yet.</span>'}</div>
    ${App.pickUser?`<div class="row" style="margin-top:14px"><input id="pin" type="password" inputmode="numeric" maxlength="6" placeholder="PIN" style="width:140px"><button class="btn pri" id="go">Sign in ➜</button></div>`:''}
    <div class="row" style="margin-top:14px">${r==='student'?'<button class="btn sm" id="newS">➕ New student? Join with class code</button>':''}${r==='parent'?'<button class="btn sm" id="newP">➕ New parent? Link with family code</button>':''}${r==='teacher'?'<button class="btn sm" id="newT">➕ Create teacher account</button>':''}</div>
    <p class="small mut">${r==='student'?'Use the PIN for the selected student. If you forgot it, ask your teacher to reset it.':'Use the PIN for the selected account.'}</p>
    ${users.some(u=>['s1','s2','s3','s4','s5','s6','t1','p1','p2'].includes(u.id))?'<details class="small mut"><summary>Demo account PINs</summary>Ms. Anwar 1234 ? demo students 1111?6666 ? Mr. Lopez 7777 ? Mrs. Hassan 8888</details>':''}</div>`:''}
  <div class="row noprint" style="justify-content:center;margin-top:22px"><button class="btn sm ghost" id="exp">⬇ Export backup</button><label class="btn sm ghost" style="margin:0;color:var(--txt)">⬆ Import backup<input type="file" id="imp" accept=".json" hidden></label><button class="btn sm ghost" id="rst">↺ Reset demo data</button></div>
  <p class="small mut" style="text-align:center">${window.XPSync&&XPSync.mode!=='local'?'Shared school database · syncs across devices ('+XPSync.mode+')':'Works offline · data is saved in this browser'} · Gigatech Services</p></div>`;
}
function wireLogin(){
  document.querySelectorAll('.role').forEach(e=>e.onclick=()=>{App.role=e.dataset.r;App.pickUser=null;App.render()});
  document.querySelectorAll('.ubtn').forEach(e=>e.onclick=()=>{App.pickUser=e.dataset.u;App.render();setTimeout(()=>$('#pin')&&$('#pin').focus(),0)});
  const go=$('#go');
  if(go){
    const input=$('#pin');
    const signIn=()=>{
      const u=DB.user(App.pickUser);
      const stored=String(u?.pin??'').trim();
      const entered=input.value.trim();
      if(!/^\d{4,6}$/.test(entered))return App.toast('Enter a 4?6 digit PIN.',1);
      if(!u||u.role!==App.role||!/^\d{4,6}$/.test(stored)){
        return App.toast('This account has no device PIN. Ask your teacher for help.',1);
      }
      if(entered!==stored){
        input.focus();
        input.select();
        return App.toast(u.role==='student'?'PIN did not match '+u.name+'. Ask your teacher to reset it if needed.':'PIN did not match this account.',1);
      }
      sessionStorage.setItem('xpLMS.session',u.id);
      App.render();
    };
    go.onclick=signIn;
    input.onkeydown=e=>{if(e.key==='Enter')signIn();};
  }
  const nS=$('#newS');if(nS)nS.onclick=()=>App.modal(`<h2>Join a class</h2><label>Class code</label><input id="jc" style="text-transform:uppercase"><label>Your name</label><input id="nm"><label>Choose a 4-digit PIN</label><input id="pn" maxlength="6" inputmode="numeric">
    <label>Avatar</label><div class="row" id="avs">${App.AVATARS.slice(0,12).map((a,i)=>`<span class="chip ${i?'':'on'}" data-a="${a}" style="${i?'':'border-color:#ffd54a'}">${a}</span>`).join('')}</div><div class="row" style="margin-top:14px"><button class="btn pri" id="ok">Join</button><button class="btn" data-close>Cancel</button></div>`,(m,x)=>{
    let av=App.AVATARS[0];m.querySelectorAll('[data-a]').forEach(c=>c.onclick=()=>{m.querySelectorAll('[data-a]').forEach(z=>z.style.borderColor='');c.style.borderColor='#ffd54a';av=c.dataset.a});
    m.querySelector('#ok').onclick=()=>{const code=m.querySelector('#jc').value.trim().toUpperCase();const cls=DB.data.classes.find(c=>c.joinCode===code);const nm=m.querySelector('#nm').value.trim(),pn=m.querySelector('#pn').value.trim();
      if(!cls)return App.toast('Class code not found',1);if(!nm||!/^\d{4,6}$/.test(pn))return App.toast('Enter a name and a 4–6 digit PIN',1);
      const u={id:DB.uid('s'),role:'student',name:nm,avatar:av,grade:cls.grade,pin:pn,xp:0,streak:0,lastDay:'',badges:[],familyCode:DB.code6(),acc:{}};DB.data.users.push(u);cls.studentIds.push(u.id);DB.save();x();sessionStorage.setItem('xpLMS.session',u.id);App.render();App.toast('Welcome to '+cls.name+'!')}});
  const nP=$('#newP');if(nP)nP.onclick=()=>App.modal(`<h2>Link to your child</h2><p class="small mut">Ask the teacher for your child's family code.</p><label>Family code</label><input id="fc" style="text-transform:uppercase"><label>Your name</label><input id="nm"><label>Choose a PIN</label><input id="pn" maxlength="6" inputmode="numeric"><div class="row" style="margin-top:14px"><button class="btn pri" id="ok">Create</button><button class="btn" data-close>Cancel</button></div>`,(m,x)=>{
    m.querySelector('#ok').onclick=()=>{const fc=m.querySelector('#fc').value.trim().toUpperCase();const kid=DB.data.users.find(u=>u.role==='student'&&u.familyCode===fc);const nm=m.querySelector('#nm').value.trim(),pn=m.querySelector('#pn').value.trim();
      if(!kid)return App.toast('Family code not found',1);if(!nm||!/^\d{4,6}$/.test(pn))return App.toast('Enter a name and a 4–6 digit PIN',1);
      const u={id:DB.uid('p'),role:'parent',name:nm,avatar:'🧑',pin:pn,childIds:[kid.id]};DB.data.users.push(u);DB.save();x();sessionStorage.setItem('xpLMS.session',u.id);App.render()}});
  const nT=$('#newT');if(nT)nT.onclick=()=>App.modal(`<h2>New teacher</h2><label>Name</label><input id="nm"><label>PIN</label><input id="pn" maxlength="6" inputmode="numeric"><div class="row" style="margin-top:14px"><button class="btn pri" id="ok">Create</button><button class="btn" data-close>Cancel</button></div>`,(m,x)=>{
    m.querySelector('#ok').onclick=()=>{const nm=m.querySelector('#nm').value.trim(),pn=m.querySelector('#pn').value.trim();if(!nm||!/^\d{4,6}$/.test(pn))return App.toast('Enter a name and a 4–6 digit PIN',1);
      const u={id:DB.uid('t'),role:'teacher',name:nm,avatar:'🧑‍🏫',pin:pn};DB.data.users.push(u);DB.save();x();sessionStorage.setItem('xpLMS.session',u.id);App.render()}});
  $('#exp').onclick=()=>DB.download('xplorers-lms-backup-'+DB.today()+'.json',DB.exportJSON(),'application/json');
  $('#imp').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{DB.importJSON(t);App.toast('Backup restored');App.render()}catch(err){App.toast(err.message,1)}})};
  $('#rst').onclick=()=>{if(confirm('Reset ALL LMS data to the demo set?')){try{DB.reset();App.toast('Demo data restored');App.render()}catch(err){App.toast(err.message,1)}}};
}

// shared: assign dialog (teacher)
App.assignDialog=function(kind,refId,me,after){
  const item=kind==='worksheet'?DB.WS[refId]:DB.quiz(refId);const cls=DB.classesOfTeacher(me.id);
  if(!cls.length)return App.toast('Create a class first',1);
  const modes=kind==='worksheet'?['homework','paper']:['homework','selfpaced','game','test'];
  App.modal(`<h2>Assign: ${esc(item.title)}</h2><p class="small mut">${esc(item.teks||item.unit||'')}</p>
    <label>Class</label><select id="c">${cls.map(c=>`<option value="${c.id}" ${c.grade===item.gradeId?'selected':''}>${esc(c.name)}</option>`).join('')}</select>
    <label>Delivery mode</label><select id="md">${modes.map(m=>`<option value="${m}">${App.MODES[m]}</option>`).join('')}</select>
    <div class="row"><div><label>Due date</label><input type="date" id="due" value="${DB.addDays(DB.today(),7)}"></div><div><label>Timer (min, 0 = none)</label><input type="number" id="tm" min="0" max="120" value="0" style="width:120px"></div></div>
    <label><input type="checkbox" id="rd" checked> Allow redemption round</label>
    <label>Students</label><div id="sl" class="row"></div>
    <div class="row" style="margin-top:16px"><button class="btn pri" id="ok">Assign ✓</button><button class="btn" data-close>Cancel</button></div>`,(m,x)=>{
    const fill=()=>{const c=DB.data.classes.find(c=>c.id===m.querySelector('#c').value);m.querySelector('#sl').innerHTML=`<label style="margin:0"><input type="checkbox" class="all" checked> Whole class</label>`+DB.studentsOf(c).map(s=>`<label style="margin:0"><input type="checkbox" class="st" value="${s.id}" checked> ${esc(s.avatar)} ${esc(s.name)}</label>`).join('');
      m.querySelector('.all').onchange=e=>m.querySelectorAll('.st').forEach(b=>b.checked=e.target.checked)};fill();m.querySelector('#c').onchange=fill;
    m.querySelector('#md').onchange=e=>{if(e.target.value==='test'){m.querySelector('#tm').value=15;m.querySelector('#rd').checked=false}};
    m.querySelector('#ok').onclick=()=>{const ids=[...m.querySelectorAll('.st:checked')].map(b=>b.value);if(!ids.length)return App.toast('Pick at least one student',1);
      const all=ids.length===m.querySelectorAll('.st').length;
      DB.data.assignments.push({id:DB.uid('a'),classId:m.querySelector('#c').value,kind,refId,gradeId:item.gradeId,title:item.title,teks:item.teks||item.unit,mode:m.querySelector('#md').value,due:m.querySelector('#due').value||DB.today(),
        timer:+m.querySelector('#tm').value||0,redemption:m.querySelector('#rd').checked,studentIds:all?null:ids,created:DB.today()});DB.save();x();App.toast('Assigned!');after&&after()}});
};

// shared: online worksheet practice
App.worksheetPractice=function(w,student,assignment,after){
  App.modal(`<div class="row between"><h2>📝 ${esc(w.title)}</h2><button class="btn sm" data-close>✕</button></div><p class="small mut">${esc(w.unit)} · ${esc(w.objective)}</p>
    <div class="list">${w.problems.map((p,i)=>`<div><div><b>${i+1}.</b> ${esc(p.q)}</div><div class="row" style="margin-top:6px"><input data-i="${i}" placeholder="Answer" style="width:220px"><span class="small" id="r${i}"></span></div></div>`).join('')}</div>
    <p>Automatic worksheet grading requires the authenticated LMS.</p><div class="row" style="margin-top:14px"><button class="btn pri" id="chk">Done</button><button class="btn" id="print">Print</button>${w.pdf?`<a class="btn" target="_blank" href="${esc(w.pdf)}">PDF</a>`:''}</div>`,(m,x)=>{
    m.querySelector('#print').onclick=()=>window.print();
    m.querySelector('#chk').onclick=()=>{x();after&&after()}});
};

// shared: run a quiz for a student and save
  App.playQuiz=function(student,quiz,mode,assignment,live,afterFinish){
    Player.open({title:quiz.title,questions:quiz.questions,mode,acc:student?student.acc||{}:{},timerMin:assignment?assignment.timer:0,redemption:assignment?assignment.redemption:mode!=='test',live,deferredCheck:true,curriculumMeta:quiz.curriculumMeta,
    onFinish:student?res=>{const r=DB.recordAttempt({studentId:student.id,assignmentId:assignment?assignment.id:null,kind:'quiz',refId:quiz.id,gradeId:quiz.gradeId,teks:quiz.teks,mode,score:res.score,total:res.total,pct:res.pct,responses:res.responses,secs:res.secs,warnings:res.warnings,xp:res.xp});
      App.toast(`Saved ${res.pct}% · +${r.gained} XP`+(r.newBadges.length?' · 🏅 '+r.newBadges.map(b=>DB.BADGES[b][1]).join(', '):''));if(afterFinish)afterFinish(res);App.render()}:null});
};
document.addEventListener('DOMContentLoaded',()=>App.render());
})();
