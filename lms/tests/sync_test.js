/* Node tests for sync: core merge, school server with two devices, Supabase transport against a mock PostgREST.
   Run: node lms/tests/sync_test.js */
const assert=require('assert'),http=require('http'),path=require('path'),os=require('os'),fs=require('fs'),cp=require('child_process');
const Core=require('../js/sync-core.js');
let pass=0,fail=0;const ok=(n,c,x)=>{if(c)pass++;else fail++;console.log((c?'PASS ':'FAIL ')+n+(x&&!c?' :: '+x:''))};
const clone=x=>JSON.parse(JSON.stringify(x));
const base=()=>({version:1,users:[{id:'t1',role:'teacher',name:'T',pin:'1'},{id:'s1',role:'student',name:'A',xp:0,badges:[]}],
  classes:[{id:'c1',name:'G3',studentIds:['s1']}],assignments:[{id:'a1',classId:'c1',title:'Q1'}],attempts:[],messages:[],customQuizzes:[],paperScores:{}});

(async()=>{
/* ---- core ---- */
{const a=base(),b=clone(a);b.users[1].xp=50;b.classes[0].studentIds.push('s2');b.users.push({id:'s2',role:'student',name:'B'});b.assignments=[];b.paperScores['a1|s1']=90;
 const ops=Core.diff(a,b);ok('diff produces ops',ops.length===5,JSON.stringify(ops));
 const r=Core.apply(clone(a),ops);ok('apply(diff) reproduces target',JSON.stringify(r)===JSON.stringify(b));
 ok('apply is idempotent',JSON.stringify(Core.apply(clone(r),ops))===JSON.stringify(b));}
{const a=base();const d1=clone(a),d2=clone(a);
 d1.users.push({id:'s2',name:'B'});d1.classes[0].studentIds.push('s2');
 d2.users.push({id:'s3',name:'C'});d2.classes[0].studentIds.push('s3');
 const srv=Core.apply(Core.apply(clone(a),Core.diff(a,d1)),Core.diff(a,d2));
 ok('concurrent class joins both kept',srv.classes[0].studentIds.join()==='s1,s2,s3',srv.classes[0].studentIds.join());
 ok('both new users kept',srv.users.length===4);}
{const a=base();const d1=clone(a),d2=clone(a);d1.users[1].xp=30;d2.users[1].badges=['first'];
 const srv=Core.apply(Core.apply(clone(a),Core.diff(a,d1)),Core.diff(a,d2));
 ok('field-level merge (xp + badges from different devices)',srv.users[1].xp===30&&srv.users[1].badges[0]==='first');}
{const a=base();const d=clone(a);d.assignments=[];const late=[{op:'patch',c:'assignments',id:'a1',set:{title:'x'},arr:{}}];
 const srv=Core.apply(Core.apply(clone(a),Core.diff(a,d)),late);ok('patch after delete ignored',srv.assignments.length===0);}
{const r=Core.apply(null,[{op:'init',doc:base()}]);ok('init seeds empty doc',r&&r.users.length===2);
 const r2=Core.apply(base(),[{op:'init',doc:{users:[{id:'zz'}]}}]);ok('init ignored when doc exists',r2.users.length===2);}
{const a=base(),b=clone(a);delete b.users[1].badges;b.users[1].acc={readAloud:true};
 ok('removed + object fields',JSON.stringify(Core.apply(clone(a),Core.diff(a,b)))===JSON.stringify(b));}

/* ---- school server (signed-in mode) ---- */
const dataDir=fs.mkdtempSync(path.join(os.tmpdir(),'xpsrv'));const PORT=18765;
const seedDoc={version:1,users:[
  {id:'t1',role:'teacher',name:'Ms. A',email:'a@school.org',pin:'1234'},{id:'t2',role:'teacher',name:'Mr. B',email:'b@school.org',pin:'4321'},
  {id:'s1',role:'student',name:'Aiden',pin:'1111',xp:0,badges:[],familyCode:'FAMAAA',grade:'3'},{id:'s2',role:'student',name:'Maya',pin:'2222',xp:5,badges:[],familyCode:'FAMBBB',grade:'3'},
  {id:'s3',role:'student',name:'Omar',pin:'3333',xp:0,badges:[],familyCode:'FAMCCC',grade:'6'},{id:'p1',role:'parent',name:'Mr. L',pin:'7777',childIds:['s1']}],
  classes:[{id:'c1',name:'G3',grade:'3',teacherId:'t1',joinCode:'JOINC1',studentIds:['s1','s2']},{id:'c2',name:'G6',grade:'6',teacherId:'t2',joinCode:'JOINC2',studentIds:['s3']}],
  assignments:[{id:'a1',classId:'c1',title:'Q1',refId:'G3-Q1'},{id:'a2',classId:'c2',title:'Q6',refId:'G6-Q1'}],
  attempts:[{id:'at1',studentId:'s1',assignmentId:'a1',pct:90},{id:'at2',studentId:'s3',assignmentId:'a2',pct:50},{id:'at3',studentId:'s2',assignmentId:'a1',pct:40}],
  messages:[{id:'m1',from:'t1',to:'c1',text:'hi c1'},{id:'m2',from:'t2',to:'c2',text:'hi c2'},{id:'m3',from:'t1',to:'p1',text:'hi parent'}],customQuizzes:[],paperScores:{'a1|s1':80,'a2|s3':70}};
fs.writeFileSync(path.join(dataDir,'school.json'),JSON.stringify({rev:5,doc:seedDoc}));
const startSrv=(dir,port)=>{const p=cp.spawn(process.execPath,[path.join(__dirname,'..','server','server.js'),String(port)],{env:Object.assign({},process.env,{XP_DATA:dir}),stdio:'pipe'});
  return new Promise(r=>{p.stdout.on('data',d=>{if(/running/.test(d))r(p)});setTimeout(()=>r(p),5000)})};
const srv=await startSrv(dataDir,PORT);
const U='http://127.0.0.1:'+PORT;
const J=async(p,b,tok)=>{const h={};if(tok)h.Authorization='Bearer '+tok;const o=b?{method:'POST',headers:Object.assign(h,{'Content-Type':'application/json'}),body:JSON.stringify(b)}:{headers:h};
  const r=await fetch(U+p,o);return{status:r.status,body:(r.headers.get('content-type')||'').includes('json')?await r.json():await r.text()}};
const noSecrets=d=>!JSON.stringify(d).match(/"(pin|password|passwordHash)"/);
try{
  const sj=JSON.parse(fs.readFileSync(path.join(dataDir,'school.json'),'utf8'));const aj=fs.readFileSync(path.join(dataDir,'auth.json'),'utf8');
  ok('migration: no plain PINs left in database',noSecrets(sj.doc)&&sj.rev===6);
  ok('migration: auth file holds hashes, not PINs',!/"1111"|"1234"/.test(aj)&&JSON.parse(aj).secrets.s1.h.length===64);
  ok('migration: first teacher became admin',sj.doc.users.find(u=>u.id==='t1').admin===true&&!sj.doc.users.find(u=>u.id==='t2').admin);
  ok('pre-auth backup kept',fs.existsSync(path.join(dataDir,'pre-auth-backup.json')));
  let r=await J('/api/hello');ok('hello says sign-in required',r.body.auth===true&&r.body.setup===false);
  r=await J('/api/doc');ok('doc needs sign-in',r.status===401);
  r=await J('/api/rev');ok('rev needs sign-in',r.status===401);
  r=await J('/api/kv?prefix=xpLive.');ok('live keys need sign-in',r.status===401);
  r=await J('/api/ops',{ops:[{op:'del',c:'users',id:'s1'}]});ok('anonymous writes refused',r.status===401);
  r=await J('/api/login',{kind:'teacher',email:'a@school.org',password:'9999'});ok('wrong teacher password refused',r.status===401);
  r=await J('/api/login',{kind:'teacher',email:'A@School.org',password:'1234'});const tA=r.body.token;ok('teacher signs in with email + old PIN, must change',r.status===200&&r.body.mustChange===true&&noSecrets(r.body));
  r=await J('/api/login',{kind:'teacher',email:'b@school.org',password:'4321'});const tB=r.body.token;ok('second teacher signs in',r.status===200);
  r=await J('/api/doc',null,tA);ok('admin teacher sees whole school',r.body.doc.users.length===6&&r.body.doc.classes.length===2&&noSecrets(r.body.doc));
  r=await J('/api/doc',null,tB);const dB=r.body.doc;
  ok('teacher B sees only own class + students',dB.classes.length===1&&dB.classes[0].id==='c2'&&!dB.users.some(u=>u.id==='s1')&&dB.users.some(u=>u.id==='s3'));
  ok('teacher B sees only own attempts/messages/scores',dB.attempts.length===1&&dB.messages.every(m=>m.id==='m2')&&Object.keys(dB.paperScores).join()==='a2|s3',JSON.stringify(dB.messages));
  r=await J('/api/roster?code=joinc1');ok('roster by class code',r.status===200&&r.body.students.length===2&&!('familyCode'in r.body.students[0]));
  r=await J('/api/roster?code=NOPE00');ok('bad class code 404',r.status===404);
  r=await J('/api/login',{kind:'student',code:'JOINC1',userId:'s3',pin:'3333'});ok('student cannot sign in through another class code',r.status===401);
  r=await J('/api/login',{kind:'student',code:'JOINC1',userId:'s1',pin:'1111'});const tS=r.body.token;ok('student signs in (code + name + PIN)',r.status===200&&!r.body.mustChange);
  r=await J('/api/doc',null,tS);const dS=r.body.doc;
  ok('student sees self + classmates only',dS.users.some(u=>u.id==='s1'&&u.familyCode)&&dS.users.some(u=>u.id==='s2')&&!dS.users.some(u=>u.id==='s3'||u.id==='p1'));
  ok('classmate profile is public-only (no family code)',!('familyCode'in dS.users.find(u=>u.id==='s2')));
  ok('student sees only own attempts + scores',dS.attempts.length===1&&dS.attempts[0].id==='at1'&&Object.keys(dS.paperScores).join()==='a1|s1');
  ok('student does not get join codes or other class',dS.classes.length===1&&!dS.classes[0].joinCode&&dS.assignments.length===1);
  r=await J('/api/ops',{ops:[{op:'patch',c:'users',id:'s2',set:{xp:9999},arr:{}},{op:'patch',c:'users',id:'s1',set:{role:'teacher'},arr:{}},{op:'put',c:'assignments',rec:{id:'aX',classId:'c1'}},
    {op:'del',c:'attempts',id:'at3'},{op:'map',c:'paperScores',k:'a1|s1',v:100},{op:'put',c:'attempts',rec:{id:'atX',studentId:'s2',assignmentId:'a1',pct:100}}]},tS);
  ok('student forbidden changes all rejected',r.body.rejected===6,JSON.stringify(r.body));
  r=await J('/api/ops',{ops:[{op:'patch',c:'users',id:'s1',set:{xp:120,lastDay:'2026-11-23'},arr:{badges:{add:['first'],rem:[]}}},{op:'put',c:'attempts',rec:{id:'atS',studentId:'s1',assignmentId:'a1',pct:70}},
    {op:'put',c:'messages',rec:{id:'mS',from:'s1',to:'t1',text:'help'}}]},tS);
  ok('student own progress, attempt, message accepted',r.body.rejected===0,JSON.stringify(r.body));
  r=await J('/api/doc',null,tA);let full=r.body.doc;
  ok('server state: s2 untouched, s1 updated',full.users.find(u=>u.id==='s2').xp===5&&full.users.find(u=>u.id==='s1').xp===120&&full.attempts.length===4&&full.paperScores['a1|s1']===80);
  r=await J('/api/ops',{ops:[{op:'patch',c:'classes',id:'c1',set:{name:'hacked'},arr:{}},{op:'put',c:'users',rec:{id:'tX',role:'teacher',name:'x'}},{op:'patch',c:'users',id:'t2',set:{admin:true},arr:{}},
    {op:'put',c:'classes',rec:{id:'cX',teacherId:'t1',studentIds:[]}},{op:'del',c:'users',id:'s1'}]},tB);
  ok('teacher B cannot touch teacher A\'s class/students or make admins',r.body.rejected===5,JSON.stringify(r.body));
  r=await J('/api/setpin',{userId:'s1',pin:'5555'},tB);ok('teacher B cannot reset A\'s student PIN',r.status===403);
  r=await J('/api/ops',{ops:[{op:'put',c:'users',rec:{id:'s9',role:'student',name:'New Kid',pin:'9090',xp:0,badges:[],familyCode:'FAMNEW'}},{op:'patch',c:'classes',id:'c2',set:{},arr:{studentIds:{add:['s9'],rem:[]}}},
    {op:'put',c:'assignments',rec:{id:'a9',classId:'c2',title:'New'}},{op:'map',c:'paperScores',k:'a2|s3',v:95}]},tB);
  ok('teacher B manages own class (add student w/ PIN, assign, score)',r.body.rejected===0,JSON.stringify(r.body));
  full=(await J('/api/doc',null,tA)).body.doc;ok('new student PIN was hashed, not stored',full.users.some(u=>u.id==='s9')&&noSecrets(full)&&!/9090/.test(fs.readFileSync(path.join(dataDir,'auth.json'),'utf8')));
  r=await J('/api/login',{kind:'student',code:'JOINC2',userId:'s9',pin:'9090'});ok('new student signs in with teacher-set PIN',r.status===200);
  for(let i=0;i<5;i++)r=await J('/api/login',{kind:'student',code:'JOINC1',userId:'s2',pin:'000'+i});
  r=await J('/api/login',{kind:'student',code:'JOINC1',userId:'s2',pin:'2222'});ok('PIN guessing locks the account',r.status===429);
  r=await J('/api/setpin',{userId:'s2',pin:'2468'},tA);ok('teacher resets PIN (and clears lock)',r.status===200);
  r=await J('/api/login',{kind:'student',code:'JOINC1',userId:'s2',pin:'2468'});ok('student signs in with reset PIN',r.status===200,JSON.stringify(r.body));const tS2=r.body.token;
  await J('/api/setpin',{userId:'s2',pin:'1357'},tA);r=await J('/api/doc',null,tS2);ok('PIN reset signs out that student\'s devices',r.status===401);
  r=await J('/api/login',{kind:'parent',familyCode:'famaaa',pin:'7777'});const tP=r.body.token;ok('parent signs in with family code + PIN',r.status===200,JSON.stringify(r.body));
  r=await J('/api/doc',null,tP);ok('parent sees own child only',r.body.doc.users.some(u=>u.id==='s1'&&u.familyCode)&&!r.body.doc.users.some(u=>u.id==='s3')&&r.body.doc.attempts.every(t=>t.studentId==='s1')&&r.body.doc.messages.some(m=>m.id==='m3'));
  r=await J('/api/link-child',{familyCode:'FAMCCC'},tP);ok('parent links 2nd child by family code',r.status===200);
  r=await J('/api/doc',null,tP);ok('parent now sees both children',r.body.doc.users.some(u=>u.id==='s3'&&u.familyCode));
  r=await J('/api/join',{code:'JOINC1',name:'Zoe',pin:'4444',avatar:'Z'});ok('student self-joins with class code',r.status===200&&r.body.welcome==='G3');
  r=await J('/api/join',{code:'JOINC1',name:'zoe',pin:'4444'});ok('duplicate name in class refused',r.status===409);
  r=await J('/api/parent-join',{familyCode:'FAMBBB',name:'Mrs. C',pin:'8080'});ok('parent self-registers',r.status===200);
  r=await J('/api/teacher-signup',{setupKey:'WRONGKEY',name:'Eve',email:'eve@x.org',password:'longpassword'});ok('teacher signup needs setup key',r.status===403);
  r=await J('/api/teacher-signup',{name:'Cara',email:'cara@x.org',password:'short'},tA);ok('weak teacher password refused',r.status===400);
  r=await J('/api/teacher-signup',{name:'Cara',email:'cara@x.org',password:'longpassword'},tA);ok('signed-in admin creates teacher without key and stays signed in',r.status===200&&r.body.ok&&!r.body.user.admin&&(await J('/api/me',null,tA)).status===200);
  r=await J('/api/teacher-signup',{name:'Nobody',email:'nobody@x.org',password:'longpassword'});ok('anonymous cannot create teacher',r.status===403);
  r=await J('/api/password',{old:'1234',new:'short'},tA);ok('weak new password refused',r.status===400);
  const tA2=(await J('/api/login',{kind:'teacher',email:'a@school.org',password:'1234'})).body.token;
  r=await J('/api/password',{old:'1234',new:'Explorers-2026'},tA);ok('teacher changes password',r.status===200);
  r=await J('/api/me',null,tA);ok('must-change cleared, session kept',r.status===200&&r.body.mustChange===false);
  r=await J('/api/doc',null,tA2);ok('password change signs out other devices',r.status===401);
  r=await J('/api/login',{kind:'teacher',email:'a@school.org',password:'1234'});ok('old PIN no longer works',r.status===401);
  const A=(await J('/api/doc',null,tA)).body.doc;const B=clone(A);
  const A2=clone(A);A2.classes.find(c=>c.id==='c1').studentIds.push('s2x');A2.users.push({id:'s2x',role:'student',name:'X'});
  const B2=clone(B);B2.users.push({id:'s3x',role:'student',name:'Y'});B2.classes.find(c=>c.id==='c1').studentIds.push('s3x');
  await Promise.all([J('/api/ops',{ops:Core.diff(A,A2)},tA),J('/api/ops',{ops:Core.diff(B,B2)},tA)]);
  r=await J('/api/doc',null,tA);ok('two devices saving at once both land',r.body.doc.classes.find(c=>c.id==='c1').studentIds.filter(i=>/x$/.test(i)).length===2);
  await J('/api/kv',{k:'xpLive.123.state',v:'{"status":"lobby"}'},tA);await J('/api/kv',{k:'xpLive.123.p.s1',v:'{"score":5}'},tS);
  r=await J('/api/kv?prefix=xpLive.123',null,tS);ok('live keys shared',Object.keys(r.body).length===2);
  await J('/api/kv',{k:'xpLive.123.p.s1',v:null},tS);r=await J('/api/kv?prefix=xpLive.',null,tA);ok('live key removed',Object.keys(r.body).length===1);
  r=await J('/api/kv',{k:'other',v:'x'},tA);ok('non-live kv rejected',r.status===400);
  r=await J('/api/logout',{},tS);r=await J('/api/doc',null,tS);ok('logout ends session',r.status===401);
  r=await J('/lms/index.html');ok('serves LMS',r.status===200&&/auth-ui\.js/.test(r.body));
  r=await J('/lms/generated-public/curriculum/math-content.js');ok('serves sanitized content',r.status===200&&/XP_CONTENT/.test(r.body));
  r=await J('/lms/data/content.js');ok('unsanitized content not served',r.status===404);
  r=await J('/lms/server/data/school.json');ok('database file not served',r.status===403||r.status===404);
  r=await J('/lms/server/data/auth.json');ok('auth file not served',r.status===403||r.status===404);
  r=await J('/..%2f..%2fWindows/win.ini');ok('path traversal blocked',r.status===403||r.status===404);
  await new Promise(r=>setTimeout(r,500));const disk=JSON.parse(fs.readFileSync(path.join(dataDir,'school.json'),'utf8'));ok('database persisted, still no secrets',disk.doc.users.some(u=>u.id==='s9')&&noSecrets(disk.doc));
}catch(e){ok('server tests',false,e.stack)}
srv.kill();
{const d2=fs.mkdtempSync(path.join(os.tmpdir(),'xpsrv'));const s2=await startSrv(d2,PORT+5);const U2='http://127.0.0.1:'+(PORT+5);
  try{const h=await (await fetch(U2+'/api/hello')).json();ok('empty server asks for setup',h.setup===true);
    const key=JSON.parse(fs.readFileSync(path.join(d2,'auth.json'),'utf8')).setupKey;
    const r=await (await fetch(U2+'/api/teacher-signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({setupKey:key,name:'Boss',email:'boss@x.org',password:'longpassword'})})).json();
    ok('first teacher on empty server is admin',!!r.user&&r.user.admin===true,JSON.stringify(r));
    const d=await (await fetch(U2+'/api/doc',{headers:{Authorization:'Bearer '+r.token}})).json();ok('empty school doc created',d.doc.users.length===1&&d.doc.classes.length===0);
  }catch(e){ok('fresh server',false,e.stack)}s2.kill()}

/* ---- Supabase transport against a mock PostgREST ---- */
const docs=new Map(),kvs=new Map();let patchCount=0;
const mock=http.createServer((req,res)=>{let s='';req.on('data',d=>s+=d);req.on('end',()=>{
  const u=new URL(req.url,'http://x');const q=u.searchParams;const eq=k=>(q.get(k)||'').replace(/^eq\./,'');const out=(c,o)=>{res.writeHead(c,{'Content-Type':'application/json'});res.end(o==null?'':JSON.stringify(o))};
  if(req.headers.apikey!=='anon')return out(401,{message:'no key'});
  if(u.pathname==='/rest/v1/lms_docs'){const sc=eq('school');
    if(req.method==='GET'){const d=docs.get(sc);return out(200,d?[{rev:d.rev,doc:d.doc}]:[])}
    if(req.method==='POST'){const b=JSON.parse(s);if(docs.has(b.school))return out(409,{message:'dup'});docs.set(b.school,{rev:b.rev,doc:b.doc});return out(201)}
    if(req.method==='PATCH'){patchCount++;const d=docs.get(sc);const b=JSON.parse(s);if(!d||String(d.rev)!==eq('rev'))return out(200,[]);docs.set(sc,{rev:b.rev,doc:b.doc});return out(200,[b])}}
  if(u.pathname==='/rest/v1/lms_kv'){const sc=eq('school');
    if(req.method==='GET'){const pre=(q.get('k')||'').replace(/^like\./,'').replace(/\*$/,'');return out(200,[...kvs].filter(([k])=>k.startsWith(sc+'|'+pre)).map(([k,v])=>({k:k.split('|')[1],v})))}
    if(req.method==='POST'){const b=JSON.parse(s);kvs.set(b.school+'|'+b.k,b.v);return out(201)}
    if(req.method==='DELETE'){kvs.delete(sc+'|'+eq('k'));return out(204)}}
  out(404,{})})});
await new Promise(r=>mock.listen(18766,r));
try{
  global.window={XPSyncCore:Core};global.location={origin:'http://x',protocol:'file:'};
  // load SupaT from sync.js without running the browser engine
  const src=fs.readFileSync(path.join(__dirname,'..','js','sync.js'),'utf8');
  const m=src.match(/async function j\([\s\S]*?\n(?=function ServerT)/)[0]+src.match(/function SupaT[\s\S]*?\n(?=S\.ServerT)/)[0];
  const SupaT=new Function('Core','S','authLost',m+';return SupaT')(Core,{auth:false,token:null},()=>{});
  const t1=SupaT('http://127.0.0.1:18766','anon','xplorers-test'),t2=SupaT('http://127.0.0.1:18766','anon','xplorers-test');
  let r=await t1.rev();ok('supabase: empty school',r.empty===true);
  await t1.push([{op:'init',doc:base()}]);r=await t2.doc();ok('supabase: seeded + visible to device 2',r.doc&&r.doc.users.length===2&&r.rev===1);
  const D=clone(r.doc),A2=clone(D),B2=clone(D);A2.users.push({id:'s2'});A2.classes[0].studentIds.push('s2');B2.users.push({id:'s3'});B2.classes[0].studentIds.push('s3');
  await Promise.all([t1.push(Core.diff(D,A2)),t2.push(Core.diff(D,B2))]);
  r=await t1.doc();ok('supabase: concurrent saves merged via rev check',r.doc.classes[0].studentIds.length===3&&r.rev===3,JSON.stringify(r.doc.classes[0])+' rev '+r.rev+' patches '+patchCount);
  await t1.kvSet('xpLive.9.state','{"status":"q"}');let k=await t2.kvList('xpLive.');ok('supabase: live keys shared',k['xpLive.9.state']==='{"status":"q"}');
  await t1.kvSet('xpLive.9.state',null);k=await t2.kvList('xpLive.');ok('supabase: live key deleted',!k['xpLive.9.state']);
  const bad=SupaT('http://127.0.0.1:18766','wrong','x');let err=null;try{await bad.rev()}catch(e){err=e}ok('supabase: bad key reports error',err&&err.status===401);
}catch(e){ok('supabase tests',false,e.stack)}
mock.close();
console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})();
