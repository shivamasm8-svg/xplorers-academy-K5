/* Xplorers LMS sign-in screens for the school server.
   Teachers: email + password. Students: class code -> tap your name -> PIN. Parents: child's family code + PIN.
   Only active when the page is served by a school server that requires sign-in (XPSync.auth). */
(function(){
const S=window.XPSync,esc=App.esc,$=s=>document.querySelector(s);
if(!S)return;
const origRender=App.render,origMe=App.me;
const AU={role:null,code:localStorage.getItem('xpAuth.lastCode')||'',roster:null,pick:null,busy:false};
let ready=!/^https?:/.test(location.protocol)||(S.cfg().mode==='local');
S.ready.then(()=>{ready=true;App.render()});

App.me=()=>{if(S.auth){if(!S.token)return null;return DB.user(S.userId)||null}return origMe()};
App.pinCell=s=>`<button class="btn sm" data-setpin="${esc(s.id)}" title="Set a new PIN for ${esc(s.name)}">🔑 Reset PIN</button>`;

App.render=function(){
  const root=$('#app');
  if(!ready){root.innerHTML='<div class="login" style="text-align:center"><div style="font-size:60px">🪐</div><p class="mut">Connecting to the school server…</p></div>';return}
  if(S.auth){
    if(!S.token)return renderLogin(root);
    if(!App.me()){root.innerHTML=`<div class="login" style="text-align:center"><div style="font-size:60px">🪐</div><p class="mut">${S.state==='offline'?'Can\'t reach the school server right now. '+esc(S.error):'Loading your account…'}</p>
      <div class="row" style="justify-content:center"><button class="btn" id="retry">Try again</button><button class="btn ghost" id="so">Sign out</button></div></div>`;
      $('#retry').onclick=()=>S.pull().catch(e=>App.toast(e.message,1));$('#so').onclick=()=>S.signOut();return}
  }
  origRender();
  if(S.auth){
    const out=$('#out');if(out){out.onclick=()=>S.signOut();
      if(!$('#acct')){const b=document.createElement('button');b.className='btn sm';b.id='acct';b.title='Change my '+(App.me().role==='teacher'?'password':'PIN');b.textContent='🔑';out.before(b);b.onclick=()=>pwModal(false)}}
    if(S.mustChange&&!document.querySelector('.modal'))pwModal(true);
  }
};

/* ---------- login screen ---------- */
function renderLogin(root){
  const r=AU.role;
  root.innerHTML=`<div class="login"><div style="text-align:center"><div style="font-size:60px">🪐</div><h1 class="logo" style="font-size:38px"><span>Xplorers LMS</span></h1>
  <p class="mut">Texas TEKS Math · Pre-K to Grade 8 · Assign, play, track mastery</p></div>
  ${S.setup?`<div class="card" style="border-color:#ffd54a"><h3>👋 New school server</h3><p>No teacher accounts yet. Create the first teacher account (it becomes the school admin). You'll need the <b>setup key</b> shown in the server window.</p><button class="btn pri" id="setup">Create the admin teacher account</button></div>`:''}
  <div class="roles"><div class="role r1 ${r==='student'?'on':''}" data-r="student"><div class="ic">🧑‍🚀</div><h2>Student</h2><div>Play quests, earn XP & badges</div></div>
  <div class="role r2 ${r==='parent'?'on':''}" data-r="parent"><div class="ic">👪</div><h2>Parent</h2><div>See progress & mastery</div></div>
  <div class="role r3 ${r==='teacher'?'on':''}" data-r="teacher"><div class="ic">👩‍🏫</div><h2>Teacher</h2><div>Classes, assignments, reports</div></div></div>
  ${r?`<div class="card">${({student:studentForm,parent:parentForm,teacher:teacherForm})[r]()}</div>`:''}
  <p class="small mut" style="text-align:center">🔒 Signed-in school server · each person only sees their own information · Gigatech Services</p></div>`;
  wire();
}
const studentForm=()=>!AU.roster?`<h3>Enter your class code</h3><div class="row"><input id="code" maxlength="8" placeholder="e.g. K7Q2MX" value="${esc(AU.code)}" style="text-transform:uppercase;width:180px;font-size:20px;letter-spacing:2px"><button class="btn pri" id="next">Next ➜</button></div><p class="small mut">Your teacher has the class code.</p>`
  :`<div class="row between"><h3>${esc(AU.roster.class.name)} · tap your name</h3><button class="btn sm ghost" id="chg">Change class</button></div>
  <div class="users">${AU.roster.students.map(u=>`<div class="ubtn ${AU.pick===u.id?'on':''}" data-u="${esc(u.id)}"><span style="font-size:22px">${esc(u.avatar)}</span>${esc(u.name)}</div>`).join('')||'<span class="mut">No students yet.</span>'}</div>
  ${AU.pick?`<div class="row" style="margin-top:14px"><input id="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="PIN" style="width:140px"><button class="btn pri" id="go">Sign in ➜</button></div>`:''}
  <div class="row" style="margin-top:14px"><button class="btn sm" id="newS">➕ Not on the list? Join this class</button></div>`;
const parentForm=()=>`<h3>Parent sign-in</h3><label>Your child's family code</label><input id="fc" maxlength="8" style="text-transform:uppercase;width:200px"><label>Your PIN</label>
  <div class="row"><input id="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" style="width:140px"><button class="btn pri" id="go">Sign in ➜</button></div>
  <div class="row" style="margin-top:14px"><button class="btn sm" id="newP">➕ New parent? Create your account</button></div>`;
const teacherForm=()=>`<h3>Teacher sign-in</h3><label>Email</label><input id="em" type="email" autocomplete="username" style="width:100%;max-width:360px"><label>Password</label>
  <div class="row"><input id="pw" type="password" autocomplete="current-password" style="width:240px"><button class="btn pri" id="go">Sign in ➜</button></div>
  <div class="row" style="margin-top:14px"><button class="btn sm" id="newT">➕ Create teacher account (admin approval required)</button></div>
  <p class="small mut">Forgot your password? Ask the school admin to reset it, or run the server's --reset-password tool.</p>`;

async function done(r){await S.signIn(r);App.tab=null;App.child=null;AU.pick=null;App.render();if(r.welcome)App.toast('Welcome to '+r.welcome+'!')}
function busy(fn){return async()=>{if(AU.busy)return;AU.busy=true;try{await fn()}catch(e){App.toast(e.message||String(e),1)}finally{AU.busy=false}}}
const enter=(sel,fn)=>{const e=$(sel);if(e)e.onkeydown=ev=>{if(ev.key==='Enter')fn()}};

function wire(){
  document.querySelectorAll('.role').forEach(e=>e.onclick=()=>{AU.role=e.dataset.r;AU.pick=null;App.render();setTimeout(()=>{const f=$('#code,#fc,#em');if(f)f.focus()},0)});
  const su=$('#setup');if(su)su.onclick=teacherSignup;
  if(AU.role==='student'){
    if(!AU.roster){const next=busy(async()=>{const code=$('#code').value.trim().toUpperCase();if(!code)return;AU.roster=await S.api('/api/roster?code='+encodeURIComponent(code));AU.code=code;localStorage.setItem('xpAuth.lastCode',code);App.render()});
      $('#next').onclick=next;enter('#code',next)}
    else{$('#chg').onclick=()=>{AU.roster=null;AU.pick=null;App.render()};
      document.querySelectorAll('.ubtn').forEach(e=>e.onclick=()=>{AU.pick=e.dataset.u;App.render();setTimeout(()=>$('#pin')&&$('#pin').focus(),0)});
      const go=busy(async()=>{const pin=$('#pin').value;$('#pin').value='';await done(await S.api('/api/login',{kind:'student',code:AU.code,userId:AU.pick,pin}))});
      if($('#go')){$('#go').onclick=go;enter('#pin',go)}
      $('#newS').onclick=joinClass}
  }
  if(AU.role==='parent'){const go=busy(async()=>{const pin=$('#pin').value;$('#pin').value='';await done(await S.api('/api/login',{kind:'parent',familyCode:$('#fc').value.trim(),pin}))});
    $('#go').onclick=go;enter('#pin',go);$('#newP').onclick=parentSignup}
  if(AU.role==='teacher'){const go=busy(async()=>{const pw=$('#pw').value;$('#pw').value='';await done(await S.api('/api/login',{kind:'teacher',email:$('#em').value.trim(),password:pw}))});
    $('#go').onclick=go;enter('#pw',go);$('#newT').onclick=teacherSignup}
}

function joinClass(){App.modal(`<h2>Join ${esc(AU.roster.class.name)}</h2><label>Your name</label><input id="nm" maxlength="40"><label>Choose a 4–6 digit PIN (keep it secret!)</label><input id="pn" type="password" maxlength="6" inputmode="numeric">
  <label>Avatar</label><div class="row" id="avs">${App.AVATARS.slice(0,12).map((a,i)=>`<span class="chip" data-a="${a}" style="cursor:pointer;${i?'':'border-color:#ffd54a'}">${a}</span>`).join('')}</div>
  <div class="row" style="margin-top:14px"><button class="btn pri" id="ok">Join</button><button class="btn" data-close>Cancel</button></div>`,(m,x)=>{
  let av=App.AVATARS[0];m.querySelectorAll('[data-a]').forEach(c=>c.onclick=()=>{m.querySelectorAll('[data-a]').forEach(z=>z.style.borderColor='');c.style.borderColor='#ffd54a';av=c.dataset.a});
  m.querySelector('#ok').onclick=busy(async()=>{const r=await S.api('/api/join',{code:AU.code,name:m.querySelector('#nm').value.trim(),pin:m.querySelector('#pn').value.trim(),avatar:av});x();await done(r)})})}
function parentSignup(){App.modal(`<h2>New parent account</h2><p class="small mut">Ask the teacher for your child's family code.</p><label>Family code</label><input id="fc" style="text-transform:uppercase" maxlength="8"><label>Your name</label><input id="nm" maxlength="60"><label>Choose a 4–6 digit PIN</label><input id="pn" type="password" maxlength="6" inputmode="numeric">
  <div class="row" style="margin-top:14px"><button class="btn pri" id="ok">Create</button><button class="btn" data-close>Cancel</button></div>`,(m,x)=>{
  m.querySelector('#ok').onclick=busy(async()=>{const r=await S.api('/api/parent-join',{familyCode:m.querySelector('#fc').value.trim(),name:m.querySelector('#nm').value.trim(),pin:m.querySelector('#pn').value.trim()});x();await done(r)})})}
function teacherSignup(){const bootstrap=!!S.setup;App.modal(`<h2>${bootstrap?'Create school admin account':'New teacher account'}</h2>${bootstrap?`<p class="small mut">This is the first account for a new school. Enter the one-time setup key shown in the server window.</p><label>Setup key</label><input id="sk" style="text-transform:uppercase" maxlength="20">`:`<p class="small mut">A school admin must approve new teacher accounts. Enter the admin's sign-in details below.</p><label>School admin email</label><input id="admin-em" type="email" autocomplete="username"><label>School admin password</label><input id="admin-pw" type="password" autocomplete="current-password">`}<label>Your name</label><input id="nm" maxlength="60"><label>New teacher email</label><input id="em" type="email" autocomplete="off"><label>Password (8+ characters)</label><input id="pw" type="password" autocomplete="new-password"><label>Confirm password</label><input id="pw2" type="password" autocomplete="new-password">
  <div class="row" style="margin-top:14px"><button class="btn pri" id="ok">Create account</button><button class="btn" data-close>Cancel</button></div>`,(m,x)=>{
  m.querySelector('#ok').onclick=busy(async()=>{const pw=m.querySelector('#pw').value;if(pw!==m.querySelector('#pw2').value)throw new Error('Passwords don\'t match.');
    const payload={name:m.querySelector('#nm').value.trim(),email:m.querySelector('#em').value.trim(),password:pw};
    if(bootstrap)payload.setupKey=m.querySelector('#sk').value.trim();else{payload.adminEmail=m.querySelector('#admin-em').value.trim();payload.adminPassword=m.querySelector('#admin-pw').value;}
    const r=await S.api('/api/teacher-signup',payload);S.setup=false;x();await done(r)})})}


/* ---------- change my password / PIN ---------- */
function pwModal(force){const me=App.me();if(!me)return;const T=me.role==='teacher',w=T?'password':'PIN';
  const inp=id=>T?`<input id="${id}" type="password" autocomplete="${id==='o'?'current-password':'new-password'}">`:`<input id="${id}" type="password" inputmode="numeric" maxlength="6">`;
  App.modal(`<h2>${force?'🔐 Choose a new '+w:'🔑 Change my '+w}</h2>${force?`<p class="small">Your account was moved to secure sign-in. Please replace the old ${T?'PIN/temporary password':'PIN'} with a private ${w}${T?' of at least 8 characters':''}.</p>`:''}
  <label>Current ${force&&T?'PIN or temporary password':w}</label>${inp('o')}<label>New ${w}${T?' (8+ characters)':' (4–6 digits)'}</label>${inp('n')}<label>Confirm new ${w}</label>${inp('n2')}
  <div class="row" style="margin-top:14px"><button class="btn pri" id="ok">Save</button>${force?'<button class="btn ghost" id="later">Sign out</button>':'<button class="btn" data-close>Cancel</button>'}</div>`,(m,x)=>{
  if(force){m.onclick=null;const l=m.querySelector('#later');l.onclick=()=>{x();S.signOut()}}
  m.querySelector('#ok').onclick=busy(async()=>{const n=m.querySelector('#n').value;if(n!==m.querySelector('#n2').value)throw new Error('New '+w+'s don\'t match.');
    await S.api('/api/password',{old:m.querySelector('#o').value,new:n});S.passwordChanged();x();App.toast(w[0].toUpperCase()+w.slice(1)+' updated. Other devices using this account were signed out.')})})}
App.changePassword=()=>pwModal(false);

/* ---------- teacher: reset a student's / parent's PIN ---------- */
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-setpin]');if(!b)return;const u=DB.user(b.dataset.setpin);if(!u)return;
  const canResetLocalPin=()=>{
    const teacher=App.me();
    return teacher?.role==='teacher'&&u.role==='student'&&DB.classesOfTeacher(teacher.id).some(c=>c.studentIds.includes(u.id));
  };
  if(!S.auth&&!canResetLocalPin())return;
  App.modal(`<h2>🔑 New PIN for ${esc(u.avatar||'')} ${esc(u.name)}</h2><p class="small mut">Set a new PIN and share it privately with the student.</p>
  <label>New PIN (4–6 digits)</label><div class="row"><input id="np" inputmode="numeric" maxlength="6" style="width:140px"><button class="btn sm" id="rnd">🎲 Random</button></div>
  <div class="row" style="margin-top:14px"><button class="btn pri" id="ok">Save PIN</button><button class="btn" data-close>Cancel</button></div>`,(m,x)=>{
  m.querySelector('#rnd').onclick=()=>{const a=new Uint32Array(1);crypto.getRandomValues(a);m.querySelector('#np').value=String(1000+a[0]%9000)};
  m.querySelector('#ok').onclick=busy(async()=>{const pin=m.querySelector('#np').value.trim();if(!/^\d{4,6}$/.test(pin))throw new Error('Enter a 4?6 digit PIN.');
    if(S.auth)await S.api('/api/setpin',{userId:u.id,pin});
    else{
      if(!canResetLocalPin())throw new Error('You can only reset PINs for students in your classes.');
      u.pin=pin;
      DB.save();
    }
    x();App.toast('New PIN saved for '+u.name);})})});
})();
