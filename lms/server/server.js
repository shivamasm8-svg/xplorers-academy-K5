/* Xplorers LMS school server — zero dependencies (Node 18+).
   Serves only allowlisted student-safe files (see public-assets.js) and a sync API so every device on the school Wi-Fi shares one database.
   Everyone signs in: teachers with email + password, students with class code + PIN, parents with family code + PIN.
   Each person only receives (and may only change) the records they are allowed to see.
   Run:  node lms/server/server.js   (or double-click Start-LMS-Server.cmd)
   Admin tools (run with the server stopped):
     node lms/server/server.js --import backup.json         replace the school database with a backup file
     node lms/server/server.js --reset-password you@x.com   print a temporary password for a teacher
     node lms/server/server.js --setup-key                  show the key needed to create teacher accounts */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const Core=require('../js/sync-core.js');
const Auth=require('./auth.js');
const PublicAssets=require('./public-assets.js');

const args=process.argv.slice(2);
const PORT=+(process.env.XP_PORT||args.find(a=>/^\d+$/.test(a))||8080);
const ROOT=path.resolve(__dirname,'..','..');            // Xplorers Academy folder
const DATA_DIR=process.env.XP_DATA||path.join(__dirname,'data');
const DOC_FILE=path.join(DATA_DIR,'school.json');
const KV_TTL=6*3600e3;
// Teacher review: a teacher may review a student in one of their classes (admin teachers: every class,
// matching auth.scope). Students and parents never can. Checked on the server for every request.
const Worksheets=require('./interactive-worksheets.js').create(DATA_DIR,{
  canReview:(me,sid)=>!!(me&&me.role==='teacher'&&state.doc&&state.doc.users.some(u=>u.id===sid&&u.role==='student')&&(me.admin||state.doc.classes.some(c=>c.teacherId===me.id&&c.studentIds.includes(sid)))),
  userName:id=>{const u=state.doc&&state.doc.users.find(x=>x.id===id);return u?u.name:''}});
fs.mkdirSync(DATA_DIR,{recursive:true});

let state={rev:0,doc:null};
try{state=JSON.parse(fs.readFileSync(DOC_FILE,'utf8'))}catch(e){}
const auth=Auth(DATA_DIR);
let saveTimer=null;
function writeDoc(){const tmp=DOC_FILE+'.tmp';fs.writeFileSync(tmp,JSON.stringify(state));fs.renameSync(tmp,DOC_FILE)}
function persist(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>{writeDoc();
  const day=new Date().toISOString().slice(0,10);const bk=path.join(DATA_DIR,'backup-'+day+'.json');if(!fs.existsSync(bk))fs.copyFileSync(DOC_FILE,bk);   // daily backup copy
},200)}
const emptyDoc=()=>({version:1,users:[],classes:[],assignments:[],attempts:[],messages:[],customQuizzes:[],paperScores:{},created:new Date().toISOString()});
const users=()=>state.doc?state.doc.users:[];
const byId=id=>users().find(u=>u.id===id);
const code6=()=>Array.from(require('crypto').randomBytes(6)).map(b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');

/* ---------- admin command line ---------- */
async function cli(){
  if(args.includes('--setup-key')){console.log('Teacher setup key: '+auth.setupKey);return true}
  const ri=args.indexOf('--reset-password');
  if(ri>=0){const em=String(args[ri+1]||'').toLowerCase();const u=users().find(x=>x.role==='teacher'&&String(x.email||'').toLowerCase()===em);
    if(!u){console.log('No teacher with email '+em);return true}
    const tmp=auth.rid('',8)+'!'+Math.floor(Math.random()*90+10);await auth.setSecret(u.id,tmp,true);auth.endSessionsOf(u.id);auth.save(true);
    console.log('Temporary password for '+u.name+': '+tmp+'\n(They will be asked to choose a new one when they sign in.)');return true}
  const ii=args.indexOf('--import');
  if(ii>=0){const f=args[ii+1];const x=JSON.parse(fs.readFileSync(f,'utf8'));const doc=x.doc&&x.doc.users?x.doc:x;if(!doc.users||!doc.classes)throw new Error('Not an Xplorers LMS backup');
    if(state.doc)fs.writeFileSync(path.join(DATA_DIR,'before-import-'+Date.now()+'.json'),JSON.stringify(state));
    const n=await auth.migrate(doc);state={rev:(state.rev||0)+1,doc};writeDoc();console.log('Imported '+doc.users.length+' users ('+n+' PINs secured). Restart the server.');return true}
  return false;
}

/* ---------- live-game keys ---------- */
const kv=new Map(); // k -> {v,t}
function kvSweep(){const now=Date.now();kv.forEach((x,k)=>{if(now-x.t>KV_TTL)kv.delete(k)})}

const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.pdf':'application/pdf','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.gif':'image/gif','.webp':'image/webp','.mp3':'audio/mpeg','.wav':'audio/wav','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8','.md':'text/plain; charset=utf-8'};

function send(res,code,obj,type){const body=typeof obj==='string'||Buffer.isBuffer(obj)?obj:JSON.stringify(obj);
  res.writeHead(code,{'Content-Type':type||'application/json','Cache-Control':'no-store','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'GET,POST,DELETE,OPTIONS','X-Content-Type-Options':'nosniff'});res.end(body)}
function body(req){return new Promise((ok,bad)=>{let s='';req.setEncoding('utf8');req.on('data',d=>{s+=d;if(s.length>20e6){bad(new Error('too large'));req.destroy()}});req.on('end',()=>{try{ok(s?JSON.parse(s):{})}catch(e){bad(e)}})})}
const ipOf=req=>req.socket.remoteAddress||'?';
const str=(v,n)=>String(v==null?'':v).trim().slice(0,n||80);

function who(req){const h=req.headers.authorization||'';const tok=h.startsWith('Bearer ')?h.slice(7):'';const s=auth.session(tok);if(!s)return null;const u=byId(s.uid);if(!u)return null;return{u,tok,key:s.key}}
function sessionReply(u,extra){const tok=auth.newSession(u.id);const sec=auth.secret(u.id)||{};return Object.assign({token:tok,user:auth.strip(u),mustChange:!!sec.mustChange},extra||{})}

async function api(req,res,u){
  const p=u.pathname,ip=ipOf(req),M=req.method;
  /* ---- public ---- */
  if(p==='/api/hello')return send(res,200,{auth:true,name:'Xplorers LMS school server',setup:!users().some(x=>x.role==='teacher')});
  if(p==='/api/login'&&M==='POST'){const b=await body(req);
    let cand=[],key='',secret='';
    if(b.kind==='teacher'){const em=str(b.email,200).toLowerCase();key='T:'+em;secret=String(b.password||'');cand=users().filter(x=>x.role==='teacher'&&String(x.email||'').toLowerCase()===em)}
    else if(b.kind==='student'){const cls=state.doc&&state.doc.classes.find(c=>c.joinCode===str(b.code,12).toUpperCase());key='S:'+str(b.userId,40);secret=String(b.pin||'');
      if(cls&&cls.studentIds.includes(b.userId))cand=[byId(b.userId)].filter(Boolean)}
    else if(b.kind==='parent'){const fc=str(b.familyCode,12).toUpperCase();key='P:'+fc;secret=String(b.pin||'');const kid=users().find(x=>x.role==='student'&&x.familyCode===fc);
      if(kid)cand=users().filter(x=>x.role==='parent'&&(x.childIds||[]).includes(kid.id))}
    else return send(res,400,{error:'Choose student, parent or teacher.'});
    const ipKey='ip:'+ip,ipLock=auth.locked(ipKey),lk=auth.locked(key);
    if(b.kind!=='teacher'&&ipLock)return send(res,429,{error:'Too many tries from this device. Wait '+ipLock+' seconds.'});
    if(b.kind!=='teacher'&&lk)return send(res,429,{error:'Too many wrong tries. Wait '+lk+' seconds or ask your teacher.'});
    for(const c of cand){if(await auth.verify(secret,auth.secret(c.id))){auth.okKey(key);auth.okKey(ipKey);return send(res,200,sessionReply(c))}}
    if(lk)return send(res,429,{error:'Too many wrong tries. Wait '+lk+' seconds. A correct password can still sign in.'});
    if(ipLock)return send(res,429,{error:'Too many tries from this device. Wait '+ipLock+' seconds. A correct password can still sign in.'});
    auth.fail(key);auth.fail(ipKey,15);
    return send(res,401,{error:b.kind==='teacher'?'Email or password is wrong.':'That PIN is not right.'})}
  if(p==='/api/roster'){if(auth.throttle(ip,30,60e3))return send(res,429,{error:'Slow down a little.'});
    const cls=state.doc&&state.doc.classes.find(c=>c.joinCode===str(u.searchParams.get('code'),12).toUpperCase());
    if(!cls)return send(res,404,{error:'Class code not found.'});
    return send(res,200,{class:{name:cls.name,grade:cls.grade},students:cls.studentIds.map(byId).filter(Boolean).map(s=>({id:s.id,name:s.name,avatar:s.avatar}))})}
  if(p==='/api/join'&&M==='POST'){if(auth.throttle(ip,10,600e3))return send(res,429,{error:'Too many new accounts from this device. Ask your teacher.'});
    const b=await body(req);const cls=state.doc&&state.doc.classes.find(c=>c.joinCode===str(b.code,12).toUpperCase());const nm=str(b.name,60);
    if(!cls)return send(res,404,{error:'Class code not found.'});if(!nm||!auth.validPin(b.pin))return send(res,400,{error:'Enter a name and a 4–6 digit PIN.'});
    if(cls.studentIds.map(byId).some(s=>s&&s.name.toLowerCase()===nm.toLowerCase()))return send(res,409,{error:'Someone in this class already has that name. Pick your name from the list, or add your last initial.'});
    const s={id:auth.rid('s'),role:'student',name:nm,avatar:str(b.avatar,8)||'🙂',grade:cls.grade,xp:0,streak:0,lastDay:'',badges:[],familyCode:code6(),acc:{}};
    await auth.setSecret(s.id,b.pin);state.doc.users.push(s);cls.studentIds.push(s.id);state.rev++;persist();return send(res,200,sessionReply(s,{welcome:cls.name}))}
  if(p==='/api/parent-join'&&M==='POST'){if(auth.throttle(ip,10,600e3))return send(res,429,{error:'Too many new accounts from this device.'});
    const b=await body(req);const fc=str(b.familyCode,12).toUpperCase();const kid=users().find(x=>x.role==='student'&&x.familyCode===fc);const nm=str(b.name,60);
    if(auth.locked('P:'+fc))return send(res,429,{error:'Too many tries. Wait a few minutes.'});
    if(!kid){auth.fail('ip:'+ip,15);return send(res,404,{error:'Family code not found.'})}
    if(!nm||!auth.validPin(b.pin))return send(res,400,{error:'Enter your name and a 4–6 digit PIN.'});
    const pa={id:auth.rid('p'),role:'parent',name:nm,avatar:'🧑',childIds:[kid.id]};await auth.setSecret(pa.id,b.pin);state.doc.users.push(pa);state.rev++;persist();return send(res,200,sessionReply(pa))}
  if(p==='/api/teacher-signup'&&M==='POST'){const b=await body(req),lockKey='setup:'+ip,lk=auth.locked(lockKey);
    if(lk)return send(res,429,{error:'Too many tries. Wait '+lk+' seconds.'});
    const em=str(b.email,200).toLowerCase(),nm=str(b.name,60);
    if(!nm||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return send(res,400,{error:'Enter your name and a valid email.'});
    if(!auth.validPw(b.password))return send(res,400,{error:'Password must be at least 8 characters.'});
    const existingTeachers=users().filter(x=>x.role==='teacher');
    if(existingTeachers.length){const adminEmail=str(b.adminEmail,200).toLowerCase(),admin=existingTeachers.find(x=>x.admin&&String(x.email||'').toLowerCase()===adminEmail);
      if(!admin||!await auth.verify(String(b.adminPassword||'').slice(0,200),auth.secret(admin.id))){auth.fail(lockKey);return send(res,403,{error:'School admin email or password is incorrect.'})}auth.okKey(lockKey)}
    else if(str(b.setupKey,40).toUpperCase()!==auth.setupKey){auth.fail(lockKey);return send(res,403,{error:'The first teacher needs the school setup key.'})}
    if(users().some(x=>String(x.email||'').toLowerCase()===em))return send(res,409,{error:'That email already has an account.'});
    if(!state.doc)state.doc=emptyDoc();
    const t={id:auth.rid('t'),role:'teacher',name:nm,avatar:'🧑‍🏫',email:em};if(!existingTeachers.length)t.admin=true;
    await auth.setSecret(t.id,b.password);state.doc.users.push(t);state.rev++;persist();return send(res,200,sessionReply(t))}

  /* ---- signed in ---- */
  const W=who(req);if(!W)return send(res,401,{error:'Please sign in again.'});
  const me=W.u;
  if(p==='/api/me')return send(res,200,{user:auth.strip(me),mustChange:!!(auth.secret(me.id)||{}).mustChange});
  if(p==='/api/logout'&&M==='POST'){auth.endSession(W.tok);return send(res,200,{ok:true})}
  if(p==='/api/rev')return send(res,200,{rev:state.rev,empty:!state.doc});
  if(p==='/api/doc')return send(res,200,{rev:state.rev,doc:auth.scope(state.doc,me)});
  if(p==='/api/ops'&&M==='POST'){const b=await body(req);const r=auth.filterOps(state.doc,me,Array.isArray(b.ops)?b.ops:[]);
    for(const[uid,sec]of r.secrets){await auth.setSecret(uid,sec,false);auth.endSessionsOf(uid)}
    if(r.ops.length){state.doc=Core.apply(state.doc,r.ops);state.rev++;persist()}
    return send(res,200,{rev:state.rev,rejected:r.rejected})}
  if(p==='/api/password'&&M==='POST'){const b=await body(req);
    if(auth.locked('pw:'+me.id))return send(res,429,{error:'Too many tries. Wait a few minutes.'});
    if(!await auth.verify(String(b.old||''),auth.secret(me.id))){auth.fail('pw:'+me.id);return send(res,401,{error:'Current '+(me.role==='teacher'?'password':'PIN')+' is wrong.'})}
    const ok=me.role==='teacher'?auth.validPw(b.new):auth.validPin(b.new);if(!ok)return send(res,400,{error:me.role==='teacher'?'New password must be at least 8 characters.':'New PIN must be 4–6 digits.'});
    if(String(b.new)===String(b.old))return send(res,400,{error:'Choose something different from the old one.'});
    await auth.setSecret(me.id,b.new,false);auth.endSessionsOf(me.id,W.key);return send(res,200,{ok:true})}
  if(p==='/api/setpin'&&M==='POST'){const b=await body(req);const t=byId(b.userId);
    if(me.role!=='teacher'||!t)return send(res,403,{error:'Not allowed.'});
    const mine=me.admin||(t.role==='student'&&state.doc.classes.some(c=>c.teacherId===me.id&&c.studentIds.includes(t.id)))||(t.role==='parent'&&state.doc.classes.some(c=>c.teacherId===me.id&&c.studentIds.some(i=>(t.childIds||[]).includes(i))));
    if(!mine||t.id===me.id||(t.role==='teacher'&&!me.admin))return send(res,403,{error:'Not allowed.'});
    if(t.role==='teacher'){if(!auth.validPw(b.pin))return send(res,400,{error:'Temporary password must be at least 8 characters.'});await auth.setSecret(t.id,b.pin,true)}
    else{if(!auth.validPin(b.pin))return send(res,400,{error:'PIN must be 4–6 digits.'});await auth.setSecret(t.id,b.pin,false)}
    auth.endSessionsOf(t.id);auth.okKey('S:'+t.id);return send(res,200,{ok:true})}
  if(p==='/api/link-child'&&M==='POST'){const b=await body(req);if(me.role!=='parent')return send(res,403,{error:'Only parents can link a child.'});
    const fc=str(b.familyCode,12).toUpperCase();if(auth.locked('P:'+fc)||auth.locked('ip:'+ip))return send(res,429,{error:'Too many tries. Wait a few minutes.'});
    const kid=users().find(x=>x.role==='student'&&x.familyCode===fc);if(!kid){auth.fail('ip:'+ip,15);return send(res,404,{error:'Family code not found.'})}
    me.childIds=me.childIds||[];if(!me.childIds.includes(kid.id))me.childIds.push(kid.id);state.rev++;persist();return send(res,200,{ok:true,child:kid.name})}
  if(p==='/api/kv'&&M==='GET'){const pre=u.searchParams.get('prefix')||'';const out={};kv.forEach((x,k)=>{if(k.startsWith(pre))out[k]=x.v});return send(res,200,out)}
  if(p==='/api/kv'&&M==='POST'){const b=await body(req);if(typeof b.k!=='string'||!b.k.startsWith('xpLive.')||b.k.length>200)return send(res,400,{error:'bad key'});
    if(b.v==null)kv.delete(b.k);else{const v=String(b.v);if(v.length>200e3)return send(res,400,{error:'too large'});kv.set(b.k,{v,t:Date.now()})}return send(res,200,{ok:true})}
  {const w=await Worksheets.handle(p,M,me,u,()=>body(req));if(w)return send(res,w.code,w.body)}
  if(p==='/api/info')return send(res,200,{name:'Xplorers LMS school server',rev:state.rev,users:users().length,addresses:me.role==='teacher'?lan():[]});
  send(res,404,{error:'not found'});
}

function lan(){const out=[];Object.values(os.networkInterfaces()).forEach(l=>(l||[]).forEach(a=>{if(a.family==='IPv4'&&!a.internal)out.push('http://'+a.address+':'+PORT+'/lms/')}));return out}

function serveLessonVideo(req,res,file){
  const size=fs.statSync(file).size;
  const headers={'Content-Type':'video/mp4','Accept-Ranges':'bytes','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'};
  let start=0,end=size-1,status=200;
  if(req.headers.range){
    const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if(!range||(!range[1]&&!range[2]))return res.writeHead(416,{'Content-Range':'bytes */'+size}).end();
    start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
    end=range[1]&&range[2]?Math.min(end,Number(range[2])):end;
    if(start>=size||start>end)return res.writeHead(416,{'Content-Range':'bytes */'+size}).end();
    status=206;
    headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
  }
  headers['Content-Length']=end-start+1;
  res.writeHead(status,headers);
  if(req.method==='HEAD')return res.end();
  const stream=fs.createReadStream(file,{start,end});
  stream.on('error',function(error){res.destroy(error);});
  res.on('close',function(){stream.destroy();});
  stream.pipe(res);
}

const server=http.createServer(async(req,res)=>{
  try{
    const u=new URL(req.url,'http://x');
    if(req.method==='OPTIONS')return send(res,204,'');
    if(u.pathname.startsWith('/api/'))return await api(req,res,u);
    let rel;try{rel=decodeURIComponent(u.pathname)}catch(_){return send(res,400,'Bad request','text/plain')}
    if(rel.endsWith('/'))rel+='index.html';   // / is the platform home page
    // Allowlist only: source curriculum, answer keys, PDFs, server files, data, Git and env files are never served.
    const asset=PublicAssets.resolve(rel);
    if(asset&&asset.kind==='video')return serveLessonVideo(req,res,asset.file);
    const data=asset&&PublicAssets.read(asset);
    if(data){res.writeHead(200,{'Content-Type':MIME[path.extname(asset.file).toLowerCase()]||'application/octet-stream','Content-Length':data.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});return res.end(data)}
    // History routes use the LMS shell; the client validates the grade, subject, and lesson.
    if(/^\/(?:lms\/)?(?:academic-hub(?:\/(pre-k|kindergarten|grade-[1-8]))?(\/(math|elar|science)(\/[^/]+)?)?|(?:pre-k|kindergarten|grade-[1-8])(\/(math|elar|science)(\/[^/]+)?)?)\/?$/.test(u.pathname)){const shell=fs.readFileSync(path.join(ROOT,'lms','index.html'));res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':shell.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});return res.end(shell)}
    return send(res,404,'Not found','text/plain');
  }catch(e){send(res,500,{error:String(e.message||e)})}
});

(async()=>{
  if(await cli())return;
  if(state.doc&&state.doc.users.some(u=>u.pin!=null||u.password!=null)){
    fs.writeFileSync(path.join(DATA_DIR,'pre-auth-backup.json'),JSON.stringify(state));
    const n=await auth.migrate(state.doc);state.rev++;writeDoc();console.log('Secured '+n+' plain PINs (hashed into auth.json).');
  }
  setInterval(kvSweep,600e3).unref();setInterval(auth.sweep,3600e3).unref();
  server.listen(PORT,'0.0.0.0',()=>{
    console.log('Xplorers LMS school server running.');
    console.log('  This computer:  http://localhost:'+PORT+'/lms/');
    lan().forEach(a=>console.log('  Other devices:  '+a));
    console.log('  Database file:  '+DOC_FILE+'   (rev '+state.rev+')');
    console.log('  Teacher setup key (needed to create teacher accounts): '+auth.setupKey);
    console.log('Keep this window open while class is running. Press Ctrl+C to stop.');
  });
})().catch(e=>{console.error(e);process.exit(1)});
module.exports=server;
