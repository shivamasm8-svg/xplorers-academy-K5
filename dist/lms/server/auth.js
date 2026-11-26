/* Xplorers LMS school server — authentication, per-role data scoping and write rules.
   Secrets (PIN/password hashes) and sessions live in data/auth.json and are never sent to browsers.
   Teachers: email + password.  Students: class code + pick name + PIN.  Parents: child's family code + PIN. */
const crypto=require('crypto'),fs=require('fs'),path=require('path');

const TTL=12*3600e3;                      // session lifetime (sliding)
const SECRET_FIELDS=['pin','password','passwordHash','secret'];
const clone=x=>x==null?x:JSON.parse(JSON.stringify(x));
const sha=t=>crypto.createHash('sha256').update(String(t)).digest('hex');
const rid=(p,n)=>p+crypto.randomBytes(n||6).toString('base64url').replace(/[-_]/g,'').slice(0,8)+Date.now().toString(36).slice(-3);

function hash(secret){return new Promise((ok,bad)=>{const s=crypto.randomBytes(16);crypto.scrypt(String(secret),s,32,{N:16384},(e,k)=>e?bad(e):ok({s:s.toString('hex'),h:k.toString('hex')}))})}
function verify(secret,rec){return new Promise(ok=>{if(!rec||!rec.s)return ok(false);crypto.scrypt(String(secret),Buffer.from(rec.s,'hex'),32,{N:16384},(e,k)=>{if(e)return ok(false);const h=Buffer.from(rec.h,'hex');ok(h.length===k.length&&crypto.timingSafeEqual(h,k))})})}
const validPin=p=>/^\d{4,6}$/.test(String(p||''));
const validPw=p=>typeof p==='string'&&p.length>=8&&p.length<=200;

function Auth(dataDir){
  const FILE=path.join(dataDir,'auth.json');
  let A={setupKey:null,secrets:{},sessions:{}};
  try{A=Object.assign(A,JSON.parse(fs.readFileSync(FILE,'utf8')))}catch(e){}
  if(!A.setupKey){A.setupKey=Array.from(crypto.randomBytes(8)).map(b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');}
  let t=null;const save=now=>{clearTimeout(t);const w=()=>{const tmp=FILE+'.tmp';fs.writeFileSync(tmp,JSON.stringify(A));fs.renameSync(tmp,FILE)};if(now)w();else t=setTimeout(w,300)};
  save(true);

  /* ---- brute-force protection: per account and per device address ---- */
  const fails=new Map();   // key -> {n,until}
  function locked(key){const f=fails.get(key);return f&&f.until>Date.now()?Math.ceil((f.until-Date.now())/1000):0}
  function fail(key,limit){limit=limit||5;const f=fails.get(key)||{n:0,until:0};f.n++;if(f.n>=limit)f.until=Date.now()+Math.min(30*60e3,60e3*Math.pow(2,f.n-limit));fails.set(key,f)}
  function okKey(key){fails.delete(key)}
  const hits=new Map();    // ip -> [timestamps]  (roster/join/signup throttling)
  function throttle(ip,max,winMs){const now=Date.now();const l=(hits.get(ip)||[]).filter(x=>now-x<winMs);l.push(now);hits.set(ip,l);return l.length>max}

  /* ---- sessions ---- */
  function newSession(uid){const tok=crypto.randomBytes(32).toString('base64url');A.sessions[sha(tok)]={uid,exp:Date.now()+TTL};save();return tok}
  function session(tok){if(!tok)return null;const k=sha(tok);const s=A.sessions[k];if(!s)return null;if(s.exp<Date.now()){delete A.sessions[k];save();return null}
    if(s.exp-Date.now()<TTL-60e3){s.exp=Date.now()+TTL;save()}return Object.assign({key:k},s)}
  function endSession(tok){delete A.sessions[sha(tok)];save()}
  function endSessionsOf(uid,exceptKey){Object.keys(A.sessions).forEach(k=>{if(A.sessions[k].uid===uid&&k!==exceptKey)delete A.sessions[k]});save()}
  function sweep(){const n=Date.now();Object.keys(A.sessions).forEach(k=>{if(A.sessions[k].exp<n)delete A.sessions[k]});save()}

  async function setSecret(uid,secret,mustChange){A.secrets[uid]=Object.assign(await hash(secret),mustChange?{mustChange:true}:{});save()}

  /* ---- move any plain PINs found in the document into hashed secrets (runs at start-up and on import) ---- */
  async function migrate(doc){
    if(!doc||!doc.users)return 0;let n=0;
    for(const u of doc.users){for(const f of SECRET_FIELDS){if(u[f]!=null&&u[f]!==''){if(f==='pin'||f==='password'){if(!A.secrets[u.id])await setSecret(u.id,u[f],u.role==='teacher');}delete u[f];n++}}}
    const teachers=doc.users.filter(u=>u.role==='teacher');
    if(teachers.length&&!teachers.some(u=>u.admin)){teachers[0].admin=true;n++}
    save(true);return n;
  }

  /* ---- what each person may SEE ---- */
  const pub=u=>u?{id:u.id,role:u.role,name:u.name,avatar:u.avatar}:null;
  const pubKid=u=>u?Object.assign(pub(u),{grade:u.grade,xp:u.xp||0,badges:u.badges||[],streak:u.streak||0}):null;
  function strip(u){u=clone(u);SECRET_FIELDS.forEach(f=>delete u[f]);return u}
  function ctx(doc,me){
    const D=doc,U=new Map(D.users.map(u=>[u.id,u]));const c={me,U};
    if(me.role==='teacher'){
      c.admin=!!me.admin;
      c.classes=c.admin?D.classes:D.classes.filter(x=>x.teacherId===me.id);
      c.stu=new Set();c.classes.forEach(x=>x.studentIds.forEach(i=>c.stu.add(i)));
      if(c.admin)D.users.forEach(u=>{if(u.role==='student')c.stu.add(u.id)});
    }else if(me.role==='student'){
      c.classes=D.classes.filter(x=>x.studentIds.includes(me.id));c.stu=new Set([me.id]);
    }else{
      c.kids=new Set((me.childIds||[]).filter(i=>U.has(i)));c.classes=D.classes.filter(x=>x.studentIds.some(i=>c.kids.has(i)));c.stu=c.kids;
    }
    c.cids=new Set(c.classes.map(x=>x.id));
    c.teachers=new Set(c.classes.map(x=>x.teacherId));
    c.asg=D.assignments.filter(a=>c.cids.has(a.classId)&&(me.role==='teacher'||!a.studentIds||a.studentIds.some(i=>c.stu.has(i))));
    c.aids=new Set(c.asg.map(a=>a.id));
    return c;
  }
  function scope(doc,me){
    if(!doc)return null;const c=ctx(doc,me),D=doc;
    const out={version:D.version||1,created:D.created,users:[],classes:[],assignments:[],attempts:[],messages:[],customQuizzes:[],paperScores:{}};
    const add=new Map();const put=u=>{if(u&&!add.has(u.id))add.set(u.id,u)};
    put(strip(me));
    D.users.filter(u=>u.role==='teacher').forEach(u=>put(c.admin?strip(u):pub(u)));
    if(me.role==='teacher'){
      D.users.forEach(u=>{if(u.role==='student'&&c.stu.has(u.id))put(strip(u))});
      D.users.forEach(u=>{if(u.role==='parent'&&(c.admin||(u.childIds||[]).some(i=>c.stu.has(i)))){const p=strip(u);if(!c.admin)p.childIds=p.childIds.filter(i=>c.stu.has(i));put(p)}});
    }else if(me.role==='student'){
      c.classes.forEach(x=>x.studentIds.forEach(i=>{if(i!==me.id)put(pubKid(c.U.get(i)))}));
    }else{
      c.kids.forEach(i=>put(strip(c.U.get(i))));
      c.classes.forEach(x=>x.studentIds.forEach(i=>{if(!c.kids.has(i))put(pubKid(c.U.get(i)))}));
    }
    out.users=[...add.values()].filter(Boolean);
    out.classes=clone(c.classes).map(x=>{if(me.role!=='teacher')delete x.joinCode;return x});
    out.assignments=clone(c.asg);
    out.attempts=clone(D.attempts.filter(t=>c.stu.has(t.studentId)));
    const vis=new Set([me.id,...c.cids]);if(me.role==='parent')c.kids.forEach(i=>vis.add(i));
    if(me.role==='teacher')out.users.forEach(u=>vis.add(u.id));
    out.messages=clone(D.messages.filter(m=>c.admin||m.from===me.id||vis.has(m.to)));
    const refs=new Set(c.asg.map(a=>a.refId));
    out.customQuizzes=clone(me.role==='teacher'?D.customQuizzes:D.customQuizzes.filter(q=>refs.has(q.id)));
    Object.keys(D.paperScores||{}).forEach(k=>{const[aid,sid]=k.split('|');if(c.aids.has(aid)&&c.stu.has(sid))out.paperScores[k]=D.paperScores[k]});
    return out;
  }

  /* ---- what each person may CHANGE. Returns {ops, rejected, secrets:[[uid,pin]]} ---- */
  const STUDENT_SELF=['avatar','xp','streak','lastDay','badges'];
  const PARENT_SELF=['avatar','name'];
  const TEACHER_SELF=['avatar','name'];
  function filterOps(doc,me,ops){
    const out=[],secrets=[];let rejected=0;if(!doc){return{ops:[],rejected:(ops||[]).length,secrets}}
    const c=ctx(doc,me),U=c.U;const created=new Map();   // records created earlier in this same batch
    const userRec=id=>created.get('users:'+id)||U.get(id);
    const classRec=id=>created.get('classes:'+id)||doc.classes.find(x=>x.id===id);
    const asgRec=id=>created.get('assignments:'+id)||doc.assignments.find(x=>x.id===id);
    const ownClass=id=>{const x=classRec(id);return !!x&&(c.admin||x.teacherId===me.id)};
    const takeSecret=(uid,obj)=>{if(!obj)return;SECRET_FIELDS.forEach(f=>{if(obj[f]!=null){if((f==='pin'&&validPin(obj[f]))||(f==='password'&&validPw(obj[f])))secrets.push([uid,obj[f]]);delete obj[f]}})};
    const onlyKeys=(o,keys)=>Object.keys(o.set||{}).every(k=>keys.includes(k))&&Object.keys(o.arr||{}).every(k=>keys.includes(k));
    for(const raw of ops||[]){
      const o=clone(raw);let ok=false;
      try{
        if(o.op==='init'){ok=false}
        else if(o.op==='map'){const[aid,sid]=String(o.k).split('|');const a=asgRec(aid);ok=me.role==='teacher'&&!!a&&ownClass(a.classId)&&(o.v==null||(typeof o.v==='number'&&o.v>=0&&o.v<=100))&&!!sid}
        else if(me.role==='teacher'){
          if(o.c==='users'){
            if(o.op==='put'){const ex=U.get(o.rec.id);
              if(!ex){ok=(o.rec.role==='student'||(c.admin&&o.rec.role==='parent'))&&!o.rec.admin;if(ok){takeSecret(o.rec.id,o.rec);created.set('users:'+o.rec.id,o.rec)}}
              else if(ex.id===me.id){ok=false}
              else{ok=ex.role==='student'&&c.stu.has(ex.id)&&o.rec.role==='student'&&!o.rec.admin;if(ok)takeSecret(ex.id,o.rec)}}
            else if(o.op==='patch'){const ex=userRec(o.id);
              if(!ex)ok=false;
              else if(ex.id===me.id){takeSecret(ex.id,o.set);ok=onlyKeys(o,TEACHER_SELF)}
              else if(ex.role==='student'&&(c.stu.has(ex.id)||created.has('users:'+ex.id))){takeSecret(ex.id,o.set);ok=!('role'in(o.set||{}))&&!('admin'in(o.set||{}))&&!('id'in(o.set||{}))}
              else if(c.admin&&ex.role==='parent'){takeSecret(ex.id,o.set);ok=!('role'in(o.set||{}))&&!('admin'in(o.set||{}))}
              else ok=false}
            else if(o.op==='del'){const ex=U.get(o.id);ok=!!ex&&ex.id!==me.id&&(ex.role==='student'&&c.stu.has(ex.id)||(c.admin&&ex.role==='parent'))}
          }
          else if(o.c==='classes'){
            if(o.op==='put'){const ex=doc.classes.find(x=>x.id===o.rec.id);ok=(c.admin||o.rec.teacherId===me.id)&&(!ex||c.admin||ex.teacherId===me.id);if(ok)created.set('classes:'+o.rec.id,o.rec)}
            else if(o.op==='patch'){ok=ownClass(o.id)&&(c.admin||!('teacherId'in(o.set||{})))}
            else if(o.op==='del')ok=ownClass(o.id)}
          else if(o.c==='assignments'){
            if(o.op==='put'){const ex=doc.assignments.find(x=>x.id===o.rec.id);ok=ownClass(o.rec.classId)&&(!ex||ownClass(ex.classId));if(ok)created.set('assignments:'+o.rec.id,o.rec)}
            else{const ex=asgRec(o.id);ok=!!ex&&ownClass(ex.classId)&&(o.op!=='patch'||!('classId'in(o.set||{}))||ownClass(o.set.classId))}}
          else if(o.c==='attempts'){
            const ex=o.op==='put'?o.rec:doc.attempts.find(x=>x.id===o.id);ok=!!ex&&(c.stu.has(ex.studentId)||created.has('users:'+ex.studentId))}
          else if(o.c==='messages'){
            if(o.op==='put')ok=o.rec.from===me.id&&!doc.messages.some(x=>x.id===o.rec.id);
            else{const ex=doc.messages.find(x=>x.id===o.id);ok=!!ex&&(ex.from===me.id||c.admin)}}
          else if(o.c==='customQuizzes'){
            if(o.op==='put'){const ex=doc.customQuizzes.find(x=>x.id===o.rec.id);ok=(!ex||c.admin||!ex.createdBy||ex.createdBy===me.id)&&(!o.rec.createdBy||o.rec.createdBy===me.id||c.admin)}
            else{const ex=doc.customQuizzes.find(x=>x.id===o.id);ok=!!ex&&(c.admin||!ex.createdBy||ex.createdBy===me.id)}}
        }
        else if(me.role==='student'){
          if(o.c==='users'&&o.op==='patch'&&o.id===me.id){takeSecret(me.id,o.set);ok=onlyKeys(o,STUDENT_SELF);secrets.length=0}
          else if(o.c==='attempts'&&o.op==='put')ok=o.rec.studentId===me.id&&!doc.attempts.some(x=>x.id===o.rec.id)&&(!o.rec.assignmentId||c.aids.has(o.rec.assignmentId));
          else if(o.c==='messages'&&o.op==='put')ok=o.rec.from===me.id&&(c.cids.has(o.rec.to)||c.teachers.has(o.rec.to))&&!doc.messages.some(x=>x.id===o.rec.id)&&String(o.rec.text||'').length<=2000;
        }
        else if(me.role==='parent'){
          if(o.c==='users'&&o.op==='patch'&&o.id===me.id){takeSecret(me.id,o.set);ok=onlyKeys(o,PARENT_SELF);secrets.length=0}
          else if(o.c==='messages'&&o.op==='put')ok=o.rec.from===me.id&&(c.cids.has(o.rec.to)||c.teachers.has(o.rec.to))&&!doc.messages.some(x=>x.id===o.rec.id)&&String(o.rec.text||'').length<=2000;
        }
      }catch(e){ok=false}
      if(ok){if(o.op==='patch'&&!Object.keys(o.set||{}).length&&!Object.keys(o.arr||{}).length)continue;out.push(o)}else rejected++;
    }
    return{ops:out,rejected,secrets};
  }

  return{A,save,hash,verify,setSecret,migrate,scope,filterOps,newSession,session,endSession,endSessionsOf,sweep,locked,fail,okKey,throttle,validPin,validPw,rid,strip,
    get setupKey(){return A.setupKey},secret:uid=>A.secrets[uid]};
}
module.exports=Auth;
