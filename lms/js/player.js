/* Xplorers quiz player: mc, tf, input, order, match | modes: practice, homework, selfpaced, game, test, live */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>String(s).toLowerCase().replace(/[\s,$]/g,'').replace(/^\+/,'').replace(/\.0+$/,'');
const num=s=>{s=norm(s);let m=s.match(/^(-?\d+)\s*\/\s*(\d+)$/);if(m)return +m[1]/+m[2];m=s.match(/^(-?\d+)(\d)\/(\d+)$/);return /^-?\d*\.?\d+$/.test(s)?parseFloat(s):NaN};
function inputOk(given,answer){const g=norm(given);if(!g)return false;return String(answer).split('|').some(a=>{if(norm(a)===g)return true;const x=num(a),y=num(given);return !isNaN(x)&&!isNaN(y)&&Math.abs(x-y)<1e-9})}
const CHEERS=['🎉 Nailed it!','🚀 To the moon!','🔥 On fire!','🧠 Big brain move!','⭐ Superstar!','🙌 Too easy!'];
const OOPS=['😅 So close!','🤔 Not quite, keep going!','💪 Shake it off!','🌱 Every mistake helps you grow!'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const speak=t=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.95;speechSynthesis.speak(u)}catch(e){}};

function open(o){
  const acc=o.acc||{};const gamey=['game','live'].includes(o.mode);const feedback=o.mode!=='test';
  const S={i:0,list:o.questions.map((q,i)=>({q,i})),resp:[],score:0,xp:0,run:0,fifty:gamey?1:0,dbl:gamey?1:0,dblOn:false,redeem:false,warn:0,t0:Date.now(),left:o.timerMin?Math.round(o.timerMin*60*(acc.extraTime?1.5:1)):0,done:false,answers:{},checked:{}};
  const el=document.createElement('div');el.className='player';document.body.appendChild(el);
  let timer=null,livePoll=null;
  const onVis=()=>{if(document.hidden&&o.mode==='test'){S.warn++}};document.addEventListener('visibilitychange',onVis);
  if(o.mode==='test'&&document.documentElement.requestFullscreen){document.documentElement.requestFullscreen().catch(()=>{})}
  function liveWrite(){if(!o.live)return;localStorage.setItem('xpLive.'+o.live.code+'.p.'+o.live.sid,JSON.stringify({sid:o.live.sid,name:o.live.name,avatar:o.live.avatar,score:S.xp,correct:S.resp.filter(r=>r.correct).length,answered:S.resp.length,total:o.questions.length,ts:Date.now()}))}
  function liveState(){try{return JSON.parse(localStorage.getItem('xpLive.'+o.live.code+'.state'))||{}}catch(e){return{}}}
  function close(){clearInterval(timer);clearInterval(livePoll);document.removeEventListener('visibilitychange',onVis);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});speechSynthesis&&speechSynthesis.cancel();el.remove()}
  function head(){const n=S.list.length;return `<div class="ph"><b>${esc(o.title)}</b><span class="pill info">${esc(o.mode)}${S.redeem?' · redemption':''}</span><span class="sp" style="flex:1"></span>
    ${S.left?`<span class="timer" id="tm">⏱ ${fmt(S.left)}</span>`:''}${gamey?`<span class="pill warn">⚡ ${S.xp} pts</span>${S.run>=2?`<span class="pill bad">🔥 x${S.run}</span>`:''}`:''}
    <span class="mut">Q ${Math.min(S.i+1,n)}/${n}</span>${o.mode==='test'&&S.warn?`<span class="pill bad">⚠ ${S.warn} tab switch</span>`:''}<button class="btn sm" id="quit">✕ Exit</button></div>`}
  const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  if(S.left){timer=setInterval(()=>{S.left--;const t=el.querySelector('#tm');if(t)t.textContent='⏱ '+fmt(S.left);if(S.left<=0){clearInterval(timer);finish(true)}},1000)}

  function render(){
    if(S.i>=S.list.length)return results();
    const {q}=S.list[S.i];let body='';
    if(q.type==='mc'||q.type==='multiple'){let hide=new Set();const wrong=q.options.map((_,k)=>k).filter(k=>Array.isArray(q.answer)?!q.answer.includes(k):k!==q.answer);
      if(acc.reducedChoices&&q.options.length>3)hide.add(wrong[wrong.length-1]);if(S.fiftyNow)shuffle(wrong.filter(k=>!hide.has(k))).slice(0,2).forEach(k=>hide.add(k));
      body=`<div class="opts" role="${q.type==='multiple'?'group':'radiogroup'}">${q.options.map((op,k)=>`<div class="opt ${hide.has(k)?'gone':''}" data-k="${k}" tabindex="0" role="${q.type==='multiple'?'checkbox':'radio'}" aria-checked="false">${esc(op)}</div>`).join('')}</div>`}
    else if(q.type==='tf')body=`<div class="opts"><div class="opt" data-k="true" tabindex="0">✅ True</div><div class="opt" data-k="false" tabindex="0">❌ False</div></div>`;
    else if(q.type==='input'||q.type==='short'||q.type==='numeric')body=`<div class="row" style="justify-content:center"><input id="ans" style="font-size:22px;width:280px;text-align:center" autocomplete="off" placeholder="Type your answer"></div>`;
    else if(q.type==='order'){S.pool=S.pool||shuffle(q.items.map((t,k)=>k));S.seq=S.seq||[];
      body=`<p class="mut" style="text-align:center">Tap items in the correct order.</p><div class="seq" id="seq">${S.seq.map(k=>`<span class="chip" data-s="${k}">${esc(q.items[k])}</span>`).join('')||'<span class="mut">your order goes here</span>'}</div>
      <div class="seq" style="border-style:solid">${S.pool.filter(k=>!S.seq.includes(k)).map(k=>`<span class="chip" data-p="${k}">${esc(q.items[k])}</span>`).join('')}</div><div style="text-align:center"><button class="btn pri" id="sub" ${S.seq.length<q.items.length?'disabled':''}>Submit</button></div>`}
    else if(q.type==='match'){S.rights=S.rights||shuffle(q.pairs.map(p=>p[1]));
      body=`<table>${q.pairs.map((p,k)=>`<tr><td style="font-size:18px;font-weight:700">${esc(p[0])}</td><td><select data-m="${k}" style="font-size:17px;min-width:200px"><option value="">— choose —</option>${S.rights.map(r=>`<option>${esc(r)}</option>`).join('')}</select></td></tr>`).join('')}</table><div style="text-align:center;margin-top:12px"><button class="btn pri" id="sub">Submit</button></div>`}
    const passage=o.deferredCheck&&q.passage?`<aside class="passage-card"><h3>${esc(q.passage.title||'Passage')}</h3>${(q.passage.paragraphs||[]).map((p,i)=>`<p><span class="passage-number">${i+1}</span>${esc(p)}</p>`).join('')}</aside>`:'';
    const action=o.deferredCheck&&['mc','multiple','tf','input','short','numeric'].includes(q.type)?`<div class="quiz-actions"><button class="btn pri" id="check-answer" disabled>Check Answer</button>${S.i>0?'<button class="btn" id="prevq">Previous Question</button>':''}</div>`:'';
    el.innerHTML=head()+`<div class="pb"><div class="qcard"><div class="row between"><span class="pill">${esc(q.type.toUpperCase())}</span><div class="pu">
      <button class="btn sm" id="say" title="Read aloud">🔊</button>${S.fifty&&q.type==='mc'?'<button class="btn sm" id="p50">✂️ 50/50</button>':''}${S.dbl&&!S.dblOn?'<button class="btn sm" id="p2x">✨ 2x points</button>':''}${S.dblOn?'<span class="pill warn">✨ 2x active</span>':''}</div></div>
      ${passage}<div class="qmedia">${esc(q.media||'')}</div><div class="qtext">${esc(q.prompt)}</div>${body}${action}<div id="fb"></div></div></div>`;
    wire(q);if(o.deferredCheck){const saved=S.answers[S.list[S.i].i];if(Array.isArray(saved))el.querySelectorAll('.opt').forEach(b=>{if(saved.includes(+b.dataset.k)){b.classList.add('sel');b.setAttribute('aria-checked','true')}});else if(saved!=null){const inp=el.querySelector('#ans');if(inp)inp.value=saved;el.querySelectorAll('.opt').forEach(b=>{if((q.type==='tf'?b.dataset.k==='true':+b.dataset.k)===saved){b.classList.add('sel');b.setAttribute('aria-checked','true')}})}}if(acc.readAloud)say(q);
  }
  function say(q){speak(q.prompt+(q.options?'. Choices: '+q.options.join(', '):''))}
  function wire(q){
    el.querySelector('#quit').onclick=()=>{if(confirm('Exit? Progress on this activity will not be saved.'))close()};
    el.querySelector('#say').onclick=()=>say(q);
    const p50=el.querySelector('#p50');if(p50)p50.onclick=()=>{S.fifty=0;S.fiftyNow=true;render()};
    const p2=el.querySelector('#p2x');if(p2)p2.onclick=()=>{S.dbl=0;S.dblOn=true;render()};
    el.querySelectorAll('.opt').forEach(b=>{const go=()=>{if(S.locked||S.checked[S.list[S.i].i])return;const k=b.dataset.k;if(o.deferredCheck){let v=q.type==='multiple'?(Array.isArray(S.answers[S.list[S.i].i])?S.answers[S.list[S.i].i].slice():[]):null;if(q.type==='multiple'){const n=+k;v.includes(n)?v.splice(v.indexOf(n),1):v.push(n);S.answers[S.list[S.i].i]=v;b.classList.toggle('sel',v.includes(n));b.setAttribute('aria-checked',String(v.includes(n)))}else{S.answers[S.list[S.i].i]=q.type==='tf'?k==='true':+k;el.querySelectorAll('.opt').forEach(x=>{x.classList.remove('sel');x.setAttribute('aria-checked','false')});b.classList.add('sel');b.setAttribute('aria-checked','true')}const ck=el.querySelector('#check-answer');if(ck)ck.disabled=q.type==='multiple'?!(v&&v.length):false}else{b.classList.add('sel');answer(q,q.type==='tf'?k==='true':+k,k)}};b.onclick=go;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
    const checkBtn=el.querySelector('#check-answer');if(checkBtn)checkBtn.onclick=()=>{const v=S.answers[S.list[S.i].i];if(v==null||(Array.isArray(v)&&!v.length))return;answer(q,v,Array.isArray(v)?v.join(','):v)};
    const prev=el.querySelector('#prevq');if(prev)prev.onclick=()=>{S.locked=false;S.i=Math.max(0,S.i-1);render()};
    if(q.type==='input'||q.type==='short'||q.type==='numeric'){const i=el.querySelector('#ans');i.focus();const go=()=>{if(!S.locked&&i.value.trim())o.deferredCheck?(S.answers[S.list[S.i].i]=i.value,el.querySelector('#check-answer').disabled=false):answer(q,i.value,i.value)};const sub=el.querySelector('#sub');if(sub)sub.onclick=go;i.oninput=()=>{if(o.deferredCheck){S.answers[S.list[S.i].i]=i.value;el.querySelector('#check-answer').disabled=!i.value.trim()}};i.onkeydown=e=>{if(e.key==='Enter')go()}}
    if(q.type==='order'){el.querySelectorAll('[data-p]').forEach(c=>c.onclick=()=>{if(S.locked)return;S.seq.push(+c.dataset.p);render()});el.querySelectorAll('[data-s]').forEach(c=>c.onclick=()=>{if(S.locked)return;S.seq=S.seq.filter(k=>k!==+c.dataset.s);render()});
      el.querySelector('#sub').onclick=()=>{if(!S.locked)answer(q,S.seq.slice(),S.seq.map(k=>q.items[k]).join(' → '))}}
    if(q.type==='match')el.querySelector('#sub').onclick=()=>{if(S.locked)return;const v=[...el.querySelectorAll('[data-m]')].map(s=>s.value);if(v.some(x=>!x)){alert('Match every item first.');return}answer(q,v,v.join('; '))};
  }
  function check(q,v){if(q.type==='mc')return v===q.answer;if(q.type==='multiple')return Array.isArray(v)&&Array.isArray(q.answer)&&v.length===q.answer.length&&v.every(x=>q.answer.includes(x));if(q.type==='tf')return v===q.answer;if(q.type==='input'||q.type==='short'||q.type==='numeric')return inputOk(v,q.answer);
    if(q.type==='order')return v.every((k,i)=>k===i);if(q.type==='match')return v.every((x,i)=>x===q.pairs[i][1]);return false}
  function rightText(q){return q.type==='mc'?q.options[q.answer]:q.type==='multiple'?q.answer.map(k=>q.options[k]).join(', '):q.type==='tf'?(q.answer?'True':'False'):(q.type==='input'||q.type==='short'||q.type==='numeric')?String(q.answer).split('|')[0]:q.type==='order'?q.items.join(' → '):q.pairs.map(p=>p[0]+' = '+p[1]).join('; ')}
  function answer(q,v,given){
    S.locked=true;const review=!!q.requiresTeacherReview;const ok=!review&&check(q,v);const ent=S.list[S.i];S.checked[ent.i]=true;
    if(ok){S.run++;let pts=S.redeem?5:10;if(gamey)pts=Math.round(pts*(1+Math.min(S.run-1,4)*.25));if(S.dblOn)pts*=2;S.xp+=pts}else S.run=0;
    S.dblOn=false;S.fiftyNow=false;
    let credit=ok?1:0;if(!ok&&q.type==='order'&&v.length>1){let c=0;for(let k=0;k<v.length-1;k++)if(v[k+1]===v[k]+1)c++;credit=c/(v.length-1)}
    if(!ok&&q.type==='match')credit=v.filter((x,k)=>x===q.pairs[k][1]).length/q.pairs.length;credit=Math.round(credit*100)/100;
    if(S.redeem){const r=S.resp.find(r=>r.i===ent.i);r.redeemed=ok?'correct':'wrong'}
    else{S.resp.push({i:ent.i,type:q.type,correct:review?null:ok,reviewStatus:review?'teacher-review':undefined,credit:review?0:credit,given:String(given).slice(0,120)});S.score+=review?0:credit}
    liveWrite();
    if(q.type==='mc'||q.type==='tf'||q.type==='multiple'){el.querySelectorAll('.opt').forEach(b=>{const k=q.type==='tf'?b.dataset.k==='true':+b.dataset.k;if(feedback&&!review){if(Array.isArray(q.answer)?q.answer.includes(k):k===q.answer)b.classList.add('right');else if(q.type!=='multiple'||(Array.isArray(v)&&v.includes(k)))b.classList.add('wrong')}})}
    const fb=el.querySelector('#fb');
    if(feedback){fb.innerHTML=`<div class="fb ${review?'review':ok?'ok':'bad'}" role="status" aria-live="polite">${review?'Submitted for teacher review.':ok?pick(CHEERS):pick(OOPS)+' Answer: <b>'+esc(rightText(q))+'</b>'}<div class="small" style="margin-top:6px;font-weight:400">${esc(q.explain||'')}</div><div style="margin-top:10px"><button class="btn pri" id="nx">${S.i===S.list.length-1?'Submit Quiz':'Next Question'} ➜</button></div></div>`;
      const nx=el.querySelector('#nx');nx.focus();nx.onclick=next}
    else next();
  }
  function next(){S.locked=false;S.pool=null;S.seq=null;S.rights=null;S.i++;render()}
  function results(){
    const total=o.questions.length;const pct=Math.round(S.score/total*100);const wrong=S.resp.filter(r=>!r.correct);
    clearInterval(timer);
    el.innerHTML=head()+`<div class="pb"><div class="qcard" style="text-align:center"><div style="font-size:64px">${pct>=80?'🏆':pct>=60?'🌟':'💪'}</div>
      <h2>${pct>=80?'Mastered!':pct>=60?'Good work!':'Keep practicing!'}</h2><div class="code" style="letter-spacing:2px">${pct}%</div>
      <p class="mut">${Math.round(S.score*100)/100} / ${total} points · redemption earns XP only${S.warn?` · ${S.warn} tab switch warning(s)`:''}</p>
      <div class="row" style="justify-content:center">${o.redemption&&!S.redeem&&wrong.length&&!S.timeUp?`<button class="btn" id="rd">🔁 Redemption round (${wrong.length})</button>`:''}<button class="btn pri" id="fin">${o.onFinish?'Save & finish':'Close'}</button></div></div></div>`;
    const rd=el.querySelector('#rd');if(rd)rd.onclick=()=>{S.redeem=true;S.list=wrong.map(r=>({q:o.questions[r.i],i:r.i}));S.i=0;render()};
    el.querySelector('#fin').onclick=()=>finish(false);
    el.querySelector('#quit').onclick=()=>finish(false);
  }
  function finish(timeUp){if(S.done)return;if(timeUp&&S.i<S.list.length){S.timeUp=true;for(let k=S.i;k<S.list.length;k++){if(!S.redeem)S.resp.push({i:S.list[k].i,type:S.list[k].q.type,correct:false,given:'(time up)'})}S.i=S.list.length;return results()}
    S.done=true;const total=o.questions.length;const res={score:Math.round(S.score*100)/100,total,pct:Math.round(S.score/total*100),responses:S.resp,xp:S.xp,secs:Math.round((Date.now()-S.t0)/1000),warnings:S.warn,reviewCount:S.resp.filter(r=>r.reviewStatus==='teacher-review').length};
    if(o.live)localStorage.setItem('xpLive.'+o.live.code+'.p.'+o.live.sid,JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('xpLive.'+o.live.code+'.p.'+o.live.sid)||'{}'),{finished:true})));
    close();o.onFinish&&o.onFinish(res)}
  if(o.live){const wait=()=>{const st=liveState();if(st.status==='running'){clearInterval(livePoll);livePoll=null;render()}else if(st.status==='ended'){close();alert('This live game has ended.')}
      else el.innerHTML=`<div class="ph"><b>${esc(o.title)}</b><span style="flex:1"></span><button class="btn sm" id="quit">✕ Leave</button></div><div class="pb"><div class="qcard" style="text-align:center"><div style="font-size:60px">${esc(o.live.avatar)}</div><h2>You're in, ${esc(o.live.name)}!</h2><p class="mut">Waiting for your teacher to start the game…</p><div class="code">${esc(o.live.code)}</div></div></div>`,
      el.querySelector('#quit').onclick=close};
    liveWrite();wait();livePoll=setInterval(()=>{if(livePoll)wait()},1000)}
  else render();
}
window.Player={open,inputOk,esc,shuffle};
})();
