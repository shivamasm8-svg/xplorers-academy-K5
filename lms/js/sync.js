/* Xplorers LMS multi-device sync.
   Modes: local (this browser only) | server (school server on Wi-Fi, see server/README) | supabase (cloud).
   Default "auto": if the LMS is opened from the school server it syncs automatically; otherwise local.
   School server = signed-in mode: each person gets a session token and only receives the records they may see.
   Every DB.save() is diffed into small ops, queued (works offline) and pushed; other devices' changes are pulled every few seconds. */
(function(){
const Core=window.XPSyncCore,LS=localStorage,SS=sessionStorage;
const K={cfg:'xpSync.cfg',pend:'xpSync.pending',base:'xpSync.base',rev:'xpSync.rev',target:'xpSync.target',owner:'xpSync.owner',tok:'xpAuth.token',uid:'xpAuth.user',must:'xpAuth.mustChange',csrf:'xpAuth.csrf'};
const rd=(k,d)=>{try{const v=JSON.parse(LS.getItem(k));return v==null?d:v}catch(e){return d}};
const wr=(k,v)=>Store.set.call(LS,k,JSON.stringify(v));
const Store={set:Storage.prototype.setItem,rm:Storage.prototype.removeItem};
const S=window.XPSync={mode:'local',state:'local',pending:0,rev:0,lastOk:null,error:'',transport:null,auth:false,setup:false,
  get token(){return SS.getItem(K.tok)||SS.getItem(K.csrf)},get userId(){return SS.getItem(K.uid)},get mustChange(){return SS.getItem(K.must)==='1'}};
const EMPTY=()=>({version:1,users:[],classes:[],assignments:[],attempts:[],messages:[],customQuizzes:[],paperScores:{},created:new Date().toISOString()});

function cfg(){return rd(K.cfg,{mode:'auto'})}
S.cfg=cfg;
S.setCfg=c=>{wr(K.cfg,c)};

/* ---------- transports ---------- */
async function j(url,opt){opt=Object.assign({cache:'no-store'},opt||{});
  // School server: bearer token. Cloud LMS: HttpOnly session cookie (sent automatically) plus a CSRF token on writes.
  if(/\/api\//.test(url)&&!/\/rest\/v1\//.test(url)){const bt=SS.getItem(K.tok),ct=SS.getItem(K.csrf);
    if(bt)opt.headers=Object.assign({},opt.headers||{},{Authorization:'Bearer '+bt});
    else if(ct&&opt.method&&opt.method!=='GET')opt.headers=Object.assign({},opt.headers||{},{'X-CSRF-Token':ct});
    opt.credentials='same-origin'}
  const r=await fetch(url,opt);
  if(!r.ok){const t=await r.text().catch(()=>'');let msg=t.slice(0,160);try{msg=JSON.parse(t).error||msg}catch(e){}const e=new Error(msg||String(r.status));e.status=r.status;
    if(r.status===401&&S.auth&&S.token&&!/\/api\/(login|password)/.test(url))authLost();throw e}
  const t=await r.text();return t?JSON.parse(t):null}
function ServerT(base){base=(base||'').replace(/\/+$/,'');const P=(p,b)=>j(base+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
  return{id:'server:'+(base||location.origin),base,
    hello:()=>j(base+'/api/hello'),
    rev:()=>j(base+'/api/rev'),doc:()=>j(base+'/api/doc'),push:ops=>P('/api/ops',{ops}),
    get:p=>j(base+p),post:P,
    kvList:pre=>j(base+'/api/kv?prefix='+encodeURIComponent(pre)),kvSet:(k,v)=>P('/api/kv',{k,v})}}
function SupaT(url,key,school){url=url.replace(/\/+$/,'')+'/rest/v1/';const sc=encodeURIComponent(school);
  const H=(x)=>Object.assign({apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},x||{});
  const get=q=>j(url+q,{headers:H()});
  const doc=async()=>{const r=await get('lms_docs?school=eq.'+sc+'&select=rev,doc');return r&&r[0]?{rev:+r[0].rev,doc:r[0].doc}:{rev:0,doc:null}};
  return{id:'supabase:'+url+'#'+school,
    rev:async()=>{const r=await get('lms_docs?school=eq.'+sc+'&select=rev');return r&&r[0]?{rev:+r[0].rev,empty:false}:{rev:0,empty:true}},
    doc,
    push:async ops=>{for(let i=0;i<8;i++){const d=await doc();const nd=Core.apply(Core.clone(d.doc),ops);if(!nd)return{rev:d.rev};
        if(!d.doc){try{await j(url+'lms_docs',{method:'POST',headers:H({Prefer:'return=minimal'}),body:JSON.stringify({school,rev:1,doc:nd})});return{rev:1}}catch(e){if(e.status===409)continue;throw e}}
        const rows=await j(url+'lms_docs?school=eq.'+sc+'&rev=eq.'+d.rev,{method:'PATCH',headers:H({Prefer:'return=representation'}),body:JSON.stringify({rev:d.rev+1,doc:nd,updated_at:new Date().toISOString()})});
        if(rows&&rows.length)return{rev:d.rev+1};
        await new Promise(r=>setTimeout(r,100+Math.random()*300))}
      throw new Error('Busy: too many simultaneous saves, will retry')},
    kvList:async pre=>{const r=await get('lms_kv?school=eq.'+sc+'&k=like.'+encodeURIComponent(pre+'*')+'&select=k,v');const o={};(r||[]).forEach(x=>o[x.k]=x.v);return o},
    kvSet:(k,v)=>v==null?j(url+'lms_kv?school=eq.'+sc+'&k=eq.'+encodeURIComponent(k),{method:'DELETE',headers:H()}):
      j(url+'lms_kv?on_conflict=school,k',{method:'POST',headers:H({Prefer:'resolution=merge-duplicates,return=minimal'}),body:JSON.stringify({school,k,v:String(v),updated_at:new Date().toISOString()})})}}
S.ServerT=ServerT;S.SupaT=SupaT;

/* ---------- engine ---------- */
let T=null,pending=rd(K.pend,[]),base=null,busy=false,dirtyUI=false,timer=null,kvTimer=null,liveUntil=0;
const pendKv=new Map();
const live=()=>!!T&&(!S.auth||!!S.token);
function setState(st,err){S.state=st;S.error=err||'';S.pending=pending.length;pill()}
function snapshot(){base=Core.clone(DB.data);wr(K.base,base)}

const origSave=DB.save.bind(DB);
DB.save=function(){origSave();if(!live())return;const ops=Core.diff(base,DB.data);if(!ops.length)return;pending=pending.concat(ops);wr(K.pend,pending);wr(K.owner,S.userId||'');snapshot();S.pending=pending.length;pill();flush()};
['reset','importJSON'].forEach(f=>{const o=DB[f].bind(DB);DB[f]=function(){
  if(T&&S.auth)throw new Error((f==='reset'?'Resetting':'Restoring a backup')+' is done on the school server computer (see README: --import).');
  if(T&&!window.confirm('This is the SHARED school database. '+(f==='reset'?'Resetting':'Importing a backup')+' replaces the data on EVERY connected device. Continue?'))throw new Error('Cancelled');
  const r=o.apply(null,arguments);if(T)DB.save();return r}});

async function flush(){if(!live()||busy||!pending.length)return;busy=true;const n=pending.length;
  try{const r=await T.push(pending.slice(0,n));pending=pending.slice(n);wr(K.pend,pending);busy=false;
    if(r&&r.rejected){S.rejected=(S.rejected||0)+r.rejected;if(window.App&&App.toast)App.toast('Some changes were not allowed for your account and were undone.',1)}
    await pull()}
  catch(e){busy=false;setState(S.auth&&!S.token?'signin':'offline',e.message)}}
async function pull(){if(!live())return;
  const r=await T.doc();if(!r.doc){setState('ok');return}
  const doc=Core.apply(Core.clone(r.doc),pending);
  DB.replaceData(doc);snapshot();S.rev=r.rev;wr(K.rev,r.rev);S.lastOk=new Date();setState(pending.length?'pending':'ok');refresh()}
function safeToRender(){return !document.querySelector('.modal,.player,.ply,#player,[data-playing]')&&!(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))}
function refresh(){dirtyUI=true;if(window.App&&App.render&&safeToRender()){dirtyUI=false;App.render()}}
async function tick(){if(!live())return;try{
    if(pending.length)await flush();
    const r=await T.rev();if(r.rev!==S.rev&&!busy)await pull();else setState(pending.length?'pending':'ok');
    if(dirtyUI&&safeToRender()){dirtyUI=false;App.render()}
  }catch(e){if(live())setState('offline',e.message)}}

/* ---------- sign-in (school server) ---------- */
function wipeLocal(){pending=[];wr(K.pend,pending);DB.replaceData(EMPTY());snapshot();S.rev=-1;
  for(let i=LS.length-1;i>=0;i--){const k=LS.key(i);if(k&&k.startsWith('xpLive.'))Store.rm.call(LS,k)}}
function authLost(){progressOn=false;[K.tok,K.uid,K.must,K.csrf].forEach(k=>SS.removeItem(k));SS.removeItem('xpLMS.session');wipeLocal();setState('signin','Signed out');
  if(window.App&&App.render){App.tab=null;App.child=null;App.render()}}
S.signIn=async function(r){   // r = server reply {token,user,mustChange} (school server) or {csrf,user,mustChange} (cloud)
  if(rd(K.owner,'')!==r.user.id){pending=[];wr(K.pend,pending);if(r.csrf)wipeLessons()}   // never replay or show someone else's work
  if(r.token)SS.setItem(K.tok,r.token);else SS.removeItem(K.tok);if(r.csrf)SS.setItem(K.csrf,r.csrf);else SS.removeItem(K.csrf);SS.setItem(K.uid,r.user.id);SS.setItem('xpLMS.session',r.user.id);if(r.mustChange)SS.setItem(K.must,'1');else SS.removeItem(K.must);
  wr(K.owner,r.user.id);DB.replaceData(EMPTY());snapshot();S.rev=-1;setState('connecting');
  await pull();liveUntil=0;if(r.csrf)await pullProgress();return r.user};
S.signOut=async function(){try{if(pending.length)await flush()}catch(e){}try{await T.post('/api/logout',{})}catch(e){}authLost()};
S.passwordChanged=()=>SS.removeItem(K.must);
S.api=(p,b)=>{if(!T||!T.post)return Promise.reject(new Error('Not connected to the school server'));return b===undefined?T.get(p):T.post(p,b)};

/* ---------- lesson progress (cloud LMS): xa.lesson.* follows the learner across devices ---------- */
let progressOn=false;const progTimers=new Map();
const LESSON_KEYS=/^xa\.(lesson|iws|kp|video)\./;
function wipeLessons(){for(let i=LS.length-1;i>=0;i--){const k=LS.key(i);if(k&&LESSON_KEYS.test(k))Store.rm.call(LS,k)}}
// Key Points state (xa.kp.<user>.<lesson>) is stored on the server as "kp--<lesson>" for the signed-in learner.
const KP_PRE='kp--';
const kpKey=id=>'xa.kp.'+(S.userId||'guest')+'.'+id;
function progId(k){const videoPrefix='xa.video.'+(S.userId||'guest')+'.';
  if(k.startsWith(videoPrefix))return 'vid--'+k.slice(videoPrefix.length);
  if(k.startsWith('xa.lesson.')){
    const parts=k.slice(10).split('.video-workflow.');
    return parts[1]===encodeURIComponent(S.userId||'guest')?parts[0]:null;
  }const p='xa.kp.'+(S.userId||'guest')+'.';return k.startsWith(p)?KP_PRE+k.slice(p.length):null}
function progPush(k){const id=progId(k);if(!progressOn||!T||!T.post||!id)return;const owner=S.userId;clearTimeout(progTimers.get(k));
  progTimers.set(k,setTimeout(()=>{progTimers.delete(k);if(owner!==S.userId)return;let st=null;try{st=JSON.parse(LS.getItem(k))}catch(e){}
    if(st&&typeof st==='object'&&!Array.isArray(st))T.post('/api/progress',{lessonId:id,state:st}).catch(()=>{})},600))}
async function pullProgress(){if(!T||!T.get)return;let r;try{r=await T.get('/api/progress')}catch(e){progressOn=false;return}
  progressOn=true;const server=(r&&r.progress)||{};let changed=false;
  Object.keys(server).forEach(id=>{if(id.startsWith('release--')||!/^[a-z0-9-]{3,80}$/.test(id))return;const kp=id.startsWith(KP_PRE),video=id.startsWith('vid--'),k=kp?kpKey(id.slice(KP_PRE.length)):video?'xa.video.'+S.userId+'.'+id.slice(5):'xa.lesson.'+id+'.video-workflow.'+encodeURIComponent(S.userId),at=kp||video?'updatedAt':'lastAccessedAt';let local=null;try{local=JSON.parse(LS.getItem(k))}catch(e){}
    const sv=server[id].state||{};
    if(!local||String(local[at]||'')<String(sv[at]||'')){Store.set.call(LS,k,JSON.stringify(sv));changed=true}
    else if(JSON.stringify(local)!==JSON.stringify(sv))progPush(k)});
  for(let i=0;i<LS.length;i++){const k=LS.key(i),id=k&&progId(k);if(id&&!(id in server))progPush(k)}
  if(changed)refresh()}
S.pullProgress=pullProgress;
window.addEventListener('online',function(){if(S.token&&T)pullProgress();});

/* ---------- live-game keys (xpLive.*) mirrored through the server ---------- */
const chain=new Map();
Storage.prototype.setItem=function(k,v){Store.set.call(this,k,v);if(live()&&this===LS&&String(k).startsWith('xpLive.'))kvPush(k,String(v));if(progressOn&&this===LS&&/^xa\.(lesson|kp|video)\./.test(String(k)))progPush(String(k))};
Storage.prototype.removeItem=function(k){Store.rm.call(this,k);if(live()&&this===LS&&String(k).startsWith('xpLive.'))kvPush(k,null)};
function kvPush(k,v){liveUntil=Date.now()+2*3600e3;pendKv.set(k,(pendKv.get(k)||0)+1);
  const p=(chain.get(k)||Promise.resolve()).then(()=>T.kvSet(k,v)).catch(()=>{}).finally(()=>{const n=pendKv.get(k)-1;if(n>0)pendKv.set(k,n);else pendKv.delete(k)});chain.set(k,p)}
async function kvPull(){if(live()){try{const rem=await T.kvList('xpLive.');
    Object.keys(rem).forEach(k=>{if(!pendKv.has(k)&&LS.getItem(k)!==rem[k])Store.set.call(LS,k,rem[k])});
    for(let i=LS.length-1;i>=0;i--){const k=LS.key(i);if(k&&k.startsWith('xpLive.')&&!(k in rem)&&!pendKv.has(k))Store.rm.call(LS,k)}
    if(Object.keys(rem).length)liveUntil=Math.max(liveUntil,Date.now()+60e3);
  }catch(e){}}
  kvTimer=setTimeout(kvPull,Date.now()<liveUntil?1000:3000)}

/* ---------- start ---------- */
async function probe(t){try{const h=await t.hello();if(h&&h.auth)return{t,auth:true,setup:!!h.setup}}catch(e){if(e.status!==404)return null}
  try{const r=await t.rev();return r&&typeof r.rev==='number'?{t,auth:false}:null}catch(e){return null}}
async function start(){
  const c=cfg();let found=null;
  if(c.mode==='server'&&c.url)found=await probe(ServerT(c.url))||{t:ServerT(c.url),auth:true,unreachable:true};
  else if(c.mode==='supabase'&&c.url&&c.key&&c.school)found={t:SupaT(c.url,c.key,c.school),auth:false};
  else if((c.mode==='auto'||!c.mode)&&/^https?:/.test(location.protocol))found=await probe(ServerT(''));
  if(!found){S.mode='local';setState('local');return}
  const t=found.t;S.mode=t.id.split(':')[0];S.auth=found.auth;S.setup=!!found.setup;
  const prev=rd(K.target,null);
  if(prev!==t.id){pending=[];wr(K.pend,pending);}     // new school database: adopt it (this device's local data is not merged)
  T=S.transport=t;wr(K.target,t.id);
  if(S.auth){
    if(!S.token){let r=null;try{r=await t.get('/api/session')}catch(e){}   // cloud LMS: a valid session cookie signs this tab in
      if(r&&r.csrf&&r.user){if(rd(K.owner,'')!==r.user.id){pending=[];wr(K.pend,pending);wipeLessons()}SS.setItem(K.csrf,r.csrf);SS.setItem(K.uid,r.user.id);SS.setItem('xpLMS.session',r.user.id);if(r.mustChange)SS.setItem(K.must,'1');wr(K.owner,r.user.id)}}
    if(!S.token){wipeLocal();setState('signin');}     // nobody signed in on this tab: keep no school data on screen
    else{base=rd(K.base,null);if(!base)snapshot();setState('connecting');
      try{if(rd(K.owner,'')!==S.userId){pending=[];wr(K.pend,pending)}S.rev=-1;await pull();if(SS.getItem(K.csrf))await pullProgress()}catch(e){if(S.token)setState('offline',e.message)}}
  }else{
    base=rd(K.base,null);if(!base||prev!==t.id)snapshot();setState('connecting');
    try{const r=await t.rev();if(r.empty){await t.push([{op:'init',doc:DB.data}])}S.rev=-1;await pull()}catch(e){setState('offline',e.message)}
  }
  timer=setInterval(tick,3000);kvPull();
  window.addEventListener('online',tick);
}
S.flush=flush;S.pull=pull;S.tick=tick;S.ready=start();

/* ---------- status pill + settings ---------- */
function pill(){let p=document.getElementById('xpSyncPill');if(!p){if(!document.body)return;p=document.createElement('div');p.id='xpSyncPill';p.className='noprint';
    p.style.cssText='position:fixed;left:12px;bottom:12px;z-index:50;padding:6px 12px;border-radius:999px;font:600 12px system-ui;cursor:pointer;box-shadow:0 2px 10px #0003;user-select:none';
    p.title='Sync settings';p.onclick=openSettings;document.body.appendChild(p)}
  const M={local:['#e9ecf5','#334','💾 This device only'],connecting:['#fff3c4','#664','⏳ Connecting…'],ok:['#c9f7dc','#164',(S.auth?'🔒 ':'☁ ')+'Synced'],pending:['#fff3c4','#664','⏳ Saving '+pending.length+'…'],offline:['#ffd6dd','#822','⚠ Offline · '+pending.length+' waiting'],signin:['#e3e8ff','#334','🔒 Sign in to sync']}[S.state]||['#eee','#333',S.state];
  p.style.background=M[0];p.style.color=M[1];p.textContent=M[2]+(S.mode!=='local'&&S.state!=='local'?' · '+S.mode:'');p.title=S.error?'Sync: '+S.error:'Sync settings'}
document.addEventListener('DOMContentLoaded',pill);setTimeout(pill,0);

function openSettings(){const c=cfg();const e=s=>String(s||'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="box" style="max-width:520px"><h3>☁ Sync & devices</h3>
  <p class="small">Status: <b>${e(S.state)}</b> ${S.mode!=='local'?'· '+e(S.mode)+' · rev '+S.rev:''} ${S.auth?'· 🔒 sign-in required':''} ${S.error?'<br><span style="color:#c33">'+e(S.error)+'</span>':''}</p>
  <label><input type="radio" name="sm" value="auto" ${(!c.mode||c.mode==='auto')?'checked':''}> Automatic (sync when opened from the school server)</label><br>
  <label><input type="radio" name="sm" value="local" ${c.mode==='local'?'checked':''}> This device only</label><br>
  <label><input type="radio" name="sm" value="server" ${c.mode==='server'?'checked':''}> School server</label>
  <input id="sv" placeholder="http://192.168.1.20:8080" value="${e(c.mode==='server'?c.url:'')}" style="width:100%"><br>
  <label><input type="radio" name="sm" value="supabase" ${c.mode==='supabase'?'checked':''}> Supabase cloud (pilot only: no per-person sign-in yet)</label>
  <input id="su" placeholder="https://xxxx.supabase.co" value="${e(c.mode==='supabase'?c.url:'')}" style="width:100%">
  <input id="sk" placeholder="anon public key" value="${e(c.key)}" style="width:100%"><input id="ss" placeholder="school id, e.g. xplorers-katy" value="${e(c.school)}" style="width:100%">
  <p class="small">Switching to a new school database replaces this device's local data with the school's. Export a backup first if you need it.</p>
  <div class="row"><button class="btn" id="sgo">Save & reconnect</button><button class="btn" data-x>Close</button></div></div>`;
  document.body.appendChild(m);m.onclick=ev=>{if(ev.target===m||ev.target.hasAttribute('data-x'))m.remove()};
  m.querySelector('#sgo').onclick=()=>{const mode=m.querySelector('[name=sm]:checked').value;const n={mode};
    if(mode==='server')n.url=m.querySelector('#sv').value.trim();
    if(mode==='supabase'){n.url=m.querySelector('#su').value.trim();n.key=m.querySelector('#sk').value.trim();n.school=m.querySelector('#ss').value.trim()}
    if((mode==='server'&&!n.url)||(mode==='supabase'&&!(n.url&&n.key&&n.school))){alert('Please fill in the connection details.');return}
    S.setCfg(n);location.reload()}}
S.openSettings=openSettings;
})();
