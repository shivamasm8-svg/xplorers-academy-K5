/* Xplorers LMS data layer. All reads/writes go through DB so a cloud adapter (Firebase/Supabase) can replace LocalAdapter later. */
(function(){
const KEY='xpLMS.v1';
const C=window.XP_CONTENT;
const uid=p=>p+Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-3);
const code6=()=>Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
const today=()=>new Date().toISOString().slice(0,10);
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};

const LocalAdapter={load(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}},save(d){localStorage.setItem(KEY,JSON.stringify(d))},clear(){localStorage.removeItem(KEY)}};

// index content
const QUIZ={},WS={},GRADE={};
C.grades.forEach(g=>{GRADE[g.id]=g;g.quizzes.forEach(q=>{q.gradeId=g.id;QUIZ[q.id]=q});g.worksheets.forEach(w=>{w.gradeId=g.id;WS[w.id]=w})});

function seed(){
  const d={version:1,users:[],classes:[],assignments:[],attempts:[],messages:[],customQuizzes:[],paperScores:{},created:new Date().toISOString()};
  const T={id:'t1',role:'teacher',name:'Ms. Anwar',pin:'1234',avatar:'👩‍🏫',email:'rafeeqanwar2016@gmail.com'};
  d.users.push(T);
  const kids=[['s1','Aiden Lopez','🦊','3','1111'],['s2','Maya Chen','🐼','3','2222'],['s3','Zoe Patel','🦄','3','3333'],
              ['s4','Omar Hassan','🚀','6','4444'],['s5','Lily Nguyen','🐬','6','5555'],['s6','Noah Smith','🦖','6','6666']];
  kids.forEach(k=>d.users.push({id:k[0],role:'student',name:k[1],avatar:k[2],grade:k[3],pin:k[4],xp:0,streak:0,lastDay:'',badges:[],familyCode:code6(),acc:{readAloud:false,extraTime:k[0]==='s3',reducedChoices:k[0]==='s3'}}));
  d.users.push({id:'p1',role:'parent',name:'Mr. Lopez',avatar:'👨',pin:'7777',childIds:['s1']});
  d.users.push({id:'p2',role:'parent',name:'Mrs. Hassan',avatar:'👩',pin:'8888',childIds:['s4','s2']});
  d.classes.push({id:'c1',name:'Grade 3 Explorers',grade:'3',teacherId:'t1',joinCode:code6(),studentIds:['s1','s2','s3']});
  d.classes.push({id:'c2',name:'Grade 6 Navigators',grade:'6',teacherId:'t1',joinCode:code6(),studentIds:['s4','s5','s6']});
  const mk=(cls,refId,kind,mode,due)=>{const it=kind==='quiz'?QUIZ[refId]:WS[refId];const a={id:uid('a'),classId:cls,kind,refId,gradeId:it.gradeId,title:it.title,teks:it.teks||it.unit,mode,due,timer:mode==='test'?10:0,redemption:mode!=='test',created:addDays(today(),-6)};d.assignments.push(a);return a};
  const A=[mk('c1','G3-Q1','quiz','homework',addDays(today(),-2)),mk('c1','G3-Q2','quiz','selfpaced',addDays(today(),-1)),mk('c1','G3-Q3','quiz','homework',addDays(today(),3)),mk('c1','G3-W1','worksheet','homework',addDays(today(),4)),
           mk('c2','G6-Q1','quiz','homework',addDays(today(),-3)),mk('c2','G6-Q2','quiz','test',addDays(today(),-1)),mk('c2','G6-Q3','quiz','homework',addDays(today(),2)),mk('c2','G6-W2','worksheet','paper',addDays(today(),5))];
  // simulated history so dashboards have data
  let s=7;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280};
  const skill={s1:.9,s2:.7,s3:.5,s4:.85,s5:.65,s6:.45};
  const sim=(sid,a,daysAgo)=>{const q=QUIZ[a.refId];const resp=q.questions.map((x,i)=>({i,type:x.type,correct:rnd()<skill[sid]}));const sc=resp.filter(r=>r.correct).length;
    d.attempts.push({id:uid('at'),studentId:sid,assignmentId:a.id,kind:'quiz',refId:q.id,gradeId:q.gradeId,teks:q.teks,mode:a.mode,score:sc,total:resp.length,pct:Math.round(sc/resp.length*100),responses:resp,ts:new Date(Date.now()-daysAgo*864e5).toISOString(),secs:120+Math.floor(rnd()*300)});
    const u=d.users.find(u=>u.id===sid);u.xp+=sc*10+20;};
  ['s1','s2','s3'].forEach(sid=>{sim(sid,A[0],4);sim(sid,A[1],2)});['s4','s5','s6'].forEach(sid=>{sim(sid,A[4],5);if(sid!=='s6')sim(sid,A[5],1)});
  d.users.filter(u=>u.role==='student').forEach(u=>{u.streak=u.id==='s1'||u.id==='s4'?3:1;u.lastDay=addDays(today(),-1);u.badges=['first']});
  d.messages.push({id:uid('m'),from:'t1',to:'c1',text:'Welcome to Xplorers LMS! Finish Challenge 3 by Friday. 🚀',ts:new Date().toISOString()});
  d.messages.push({id:uid('m'),from:'t1',to:'p2',text:'Omar is doing great on integers. Please encourage him to try the Ratio Rainforest quiz.',ts:new Date().toISOString()});
  return d;
}

let D=LocalAdapter.load();if(!D||D.version!==1){D=seed();LocalAdapter.save(D)}

const DB={
  get data(){return D},save(){LocalAdapter.save(D)},
  reset(){D=seed();LocalAdapter.save(D)},
replaceData(x){D=x;LocalAdapter.save(D)},
  exportJSON(){return JSON.stringify(D,null,1)},
  importJSON(t){const x=JSON.parse(t);if(!x.users||!x.classes)throw new Error('Not an Xplorers LMS backup');D=x;LocalAdapter.save(D)},
  uid,code6,today,addDays,QUIZ,WS,GRADE,C,
  user(id){return D.users.find(u=>u.id===id)},
  quiz(id){return QUIZ[id]||D.customQuizzes.find(q=>q.id===id)},
  item(a){return a.kind==='worksheet'?WS[a.refId]:a.kind==='game'?GRADE[a.gradeId]:DB.quiz(a.refId)},
  classesOfTeacher(tid){return D.classes.filter(c=>c.teacherId===tid)},
  classesOfStudent(sid){return D.classes.filter(c=>c.studentIds.includes(sid))},
  studentsOf(cls){return cls.studentIds.map(DB.user).filter(Boolean)},
  assignmentsForStudent(sid){const cids=DB.classesOfStudent(sid).map(c=>c.id);return D.assignments.filter(a=>cids.includes(a.classId)&&(!a.studentIds||a.studentIds.includes(sid)))},
  attemptsOf(sid){return D.attempts.filter(t=>t.studentId===sid)},
  bestFor(sid,aid){const xs=D.attempts.filter(t=>t.studentId===sid&&t.assignmentId===aid);const paper=D.paperScores[aid+'|'+sid];if(paper!=null)xs.push({pct:paper,paper:true});return xs.length?xs.reduce((a,b)=>b.pct>a.pct?b:a):null},
  status(sid,a){const b=DB.bestFor(sid,a.id);if(b)return{k:'done',pct:b.pct};return a.due<today()?{k:'late'}:{k:'todo'}},
  // mastery: average of the last 3 attempts per TEKS (quiz + worksheet)
  mastery(sid){const m={};DB.attemptsOf(sid).forEach(t=>{const k=t.teks||'Other';const x=(m[k]=m[k]||{s:0,t:0,n:0});x.s+=t.score;x.t+=t.total;x.n++});
    const out={};Object.keys(m).forEach(k=>out[k]=m[k].t?Math.round(m[k].s/m[k].t*100):null);return out},
  provisional(sid,k){const xs=DB.attemptsOf(sid).filter(t=>(t.teks||'Other')===k);return xs.length<2||xs.reduce((a,b)=>a+b.total,0)<5},
  level(p){return p==null?0:p>=80?3:p>=60?2:1},
  levelName(p){return['Not started','Needs help','Developing','Mastered'][DB.level(p)]},
  accuracy(sid){const xs=DB.attemptsOf(sid);return xs.length?Math.round(xs.reduce((a,b)=>a+b.pct,0)/xs.length):null},
  LEVELS:[0,100,250,500,900,1400,2000,2800,3800,5000],
  xpLevel(xp){const L=DB.LEVELS;let i=0;while(i<L.length-1&&xp>=L[i+1])i++;let lo=L[i],hi=L[i+1];if(i===L.length-1){const over=xp-L[i];const step=1500;const extra=Math.floor(over/step);return{lvl:10+extra,into:over%step,need:step,pct:Math.round(over%step/step*100)}}return{lvl:i+1,into:xp-lo,need:hi-lo,pct:Math.round((xp-lo)/(hi-lo)*100)}},
  recordAttempt(t){t.id=uid('at');t.ts=new Date().toISOString();D.attempts.push(t);const u=DB.user(t.studentId);
    const gained=(t.xp!=null?t.xp:t.score*10)+20;u.xp=(u.xp||0)+gained;
    const td=today();if(u.lastDay!==td){u.streak=u.lastDay===addDays(td,-1)?(u.streak||0)+1:1;u.lastDay=td}
    const nb=DB.checkBadges(u);DB.save();return{gained,newBadges:nb}},
  BADGES:{first:['🌟','First Quest','Finish your first activity'],perfect:['💯','Perfect!','Score 100% on a quiz'],streak3:['🔥','On Fire','3-day streak'],five:['🏅','High Five','Finish 5 activities'],
    boss:['🐉','Boss Slayer','Beat a Boss Battle'],master3:['🧠','Mastermind','Master 3 TEKS skills'],sheets:['📝','Worksheet Warrior','Finish 3 worksheets'],xp1k:['💎','XP Legend','Earn 1000 XP']},
  checkBadges(u){const xs=DB.attemptsOf(u.id);const has=new Set(u.badges||[]);const add=[];const g=(k,c)=>{if(c&&!has.has(k)){has.add(k);add.push(k)}};
    g('first',xs.length>0);g('perfect',xs.some(t=>t.kind==='quiz'&&t.pct===100));g('streak3',u.streak>=3);g('five',xs.length>=5);
    g('boss',xs.some(t=>/BOSS/.test(t.refId)&&t.pct>=70));g('master3',Object.values(DB.mastery(u.id)).filter(p=>p>=80).length>=3);
    g('sheets',xs.filter(t=>t.kind==='worksheet').length>=3);g('xp1k',u.xp>=1000);u.badges=[...has];return add},
  messagesFor(uid_){const u=DB.user(uid_);let targets=[uid_];if(u.role==='student')targets=targets.concat(DB.classesOfStudent(uid_).map(c=>c.id));
    if(u.role==='parent')targets=targets.concat(...u.childIds.map(k=>DB.classesOfStudent(k).map(c=>c.id)));
    return D.messages.filter(m=>targets.includes(m.to)||m.from===uid_).sort((a,b)=>a.ts<b.ts?1:-1)},
  csv(rows){return rows.map(r=>r.map(v=>{v=v==null?'':String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\n')},
  download(name,text,type){const b=new Blob([text],{type:type||'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
};
window.DB=DB;
})();
