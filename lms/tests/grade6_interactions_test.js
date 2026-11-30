(async function () {
  const report=document.querySelector('#report'), frame=document.querySelector('#app');
  function assert(v,m){if(!v)throw Error(m)}
  try {
    await new Promise(resolve=>{frame.onload=resolve;frame.src='../academic-hub/grade-6/math/lesson-1?dev=1'});
    let w=frame.contentWindow,d=w.document;const found={};
    for(const subject of ['math','elar','science']) {
      const lesson=w.XACurriculum.lessons().find(l=>l.id==='grade-6-'+subject+'-lesson-1');
      for(const question of lesson.quiz.questions) if(!found[question.type]) found[question.type]={lesson,question};
    }
    for(const lesson of w.XACurriculum.lessons().filter(l=>l.grade==='grade-6'&&l.subject==='elar')){const ids=lesson.quiz.questions.map(q=>q.id);assert(new Set(ids).size===ids.length,'duplicate IDs in '+lesson.id)}
    function start(type){d.querySelector('.front-page-quiz-root')?.remove();const x=found[type];assert(x,'missing '+type);w.FrontPageInteractiveQuiz.open({lesson:Object.assign({},x.lesson,{quiz:{questions:[x.question]}}),onUpdate:r=>{w.testResult=r},onFinish:()=>{}});return x.question}
    function activate(el,mode){assert(el,'missing control');if(mode==='keyboard'){el.focus();assert(d.activeElement===el,'control is not keyboard focusable');el.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));if(el.tagName==='BUTTON')el.click()}else if(mode==='touch'){el.dispatchEvent(new w.PointerEvent('click',{pointerType:'touch',bubbles:true}))}else el.click()}
    function pick(selector,mode){activate(d.querySelector(selector),mode)}
    function input(value){const el=d.querySelector('.fpi-ans');el.value=value;el.dispatchEvent(new w.Event('input',{bubbles:true}))}
    function respond(q,mode,wrong){const type=q.type;if(type==='mc')pick('.fpi-opts [data-k="'+(wrong?(q.answer+1)%q.options.length:q.answer)+'"]',mode);
      else if(type==='tf')pick('.fpi-opts [data-k="'+String(wrong?!q.answer:!!q.answer)+'"]',mode);
      else if(type==='input'){activate(d.querySelector('.fpi-ans'),mode);input(wrong?'incorrect':String(q.answer).split('|')[0])}
      else if(type==='short'){activate(d.querySelector('.fpi-ans'),mode);input('   ');assert(d.querySelector('.fpi-check').disabled,'whitespace accepted');input('My observation')}
      else if(type==='multiple'){let a=q.answer.slice();if(wrong)a.push(q.options.findIndex((_,i)=>!a.includes(i)));a.forEach(i=>pick('.fpi-opts [data-k="'+i+'"]',mode))}
      else if(type==='order'){let row=()=>[...d.querySelectorAll('.fpi-orow .fpi-chip')],a=row();activate(a[0],mode);activate(a[1],mode);for(let i=0;i<a.length;i++){a=row();let j=a.findIndex(x=>+x.dataset.i===i);if(j!==i){activate(a[i],mode);activate(a[j],mode)}}if(wrong){a=row();activate(a[0],mode);activate(a[1],mode)}}
      else if(type==='match')q.pairs.forEach((_,i)=>{pick('.fpi-mpool [data-i="'+(wrong?(i+1)%q.pairs.length:i)+'"]',mode);pick('.fpi-mslot[data-i="'+i+'"]',mode)});
    }
    for(const type of ['mc','tf','input','order','match','multiple','short'])for(const mode of ['mouse','keyboard','touch'])for(const wrong of type==='short'?[false]:[false,true]){
      const q=start(type),check=d.querySelector('.fpi-check'),next=d.querySelector('.fpi-next');assert(check.disabled&&next.disabled,type+' initial gating');respond(q,mode,wrong);assert(!check.disabled&&next.disabled,type+' response gating');activate(check,mode);assert(!next.disabled,type+' next gating');
      if(type==='short'){assert(!d.querySelector('.fpi-good,.fpi-bad'),'short auto-graded');assert(!d.querySelector('.fpi-qcard').textContent.includes(q.explanation),'guidance exposed');assert(d.querySelector('.fpi-explain').textContent.includes('teacher review'),'pending feedback')}
      else {assert(d.querySelector(wrong?'.fpi-bad':'.fpi-good'),type+' feedback '+mode);assert(d.querySelector('.fpi-explain').textContent.includes(q.explain||q.explanation),type+' explanation')}
      activate(next,mode);if(type==='short'){assert(w.testResult.responses[0].correct===null&&w.testResult.responses[0].reviewStatus==='pending'&&w.testResult.total===0,'pending record or score');assert(d.querySelector('#fpi-retry').hidden,'pending retry')}
      assert(!d.body.innerText.includes('[object Object]'),'object output');
    }
    const x=found.multiple,q=start('multiple');assert(q.answer.length===1,'unexpected Grade 6 multiple-select data');assert(d.querySelector('.fpi-check').disabled,'missing answer enabled');
    for(const [subject,numbers] of [['math',[1,5,10]],['elar',[1,6,12]],['science',[1,8,16]]])for(const number of numbers){
      const key='xa.lesson.grade-6-'+subject+'-lesson-'+number,old=w.localStorage.getItem(key);
      try{
        w.localStorage.removeItem(key);
        await new Promise(resolve=>{frame.onload=resolve;frame.src='../academic-hub/grade-6/'+subject+'/lesson-'+number+'?dev=1'});
        const v=frame.contentWindow,doc=v.document;w=v;d=doc;v.App.me=()=>({id:'grade6-test',role:'student'});v.DB.recordAttempt=()=>null;v.Player.open=()=>{throw Error('legacy player called')};v.App.render();await new Promise(r=>setTimeout(r,30));
        const lesson=v.XACurriculum.lessons().find(l=>l.id==='grade-6-'+subject+'-lesson-'+number),questions=lesson.quiz.questions;
        doc.querySelector('#start-quiz').click();assert(doc.querySelector('.front-page-quiz-root'),'canonical renderer');assert(!doc.body.innerText.includes('[object Object]'),'object output');
        if(subject==='elar')assert(doc.querySelector('.fpi-passage').textContent.includes(lesson.passage.paragraphs[0]),'passage missing');
        for(const width of [1280,390]){frame.style.width=width+'px';frame.style.height=width===390?'844px':'900px';assert(doc.documentElement.scrollWidth<=width&&doc.querySelector('.front-page-quiz-root').scrollWidth<=width,'horizontal overflow '+subject+' '+number)}
        if(new URLSearchParams(location.search).get('viewport')==='desktop'){frame.style.width='1280px';frame.style.height='900px'}
        const wrong=questions.map((item,i)=>item.type==='short'?-1:i).filter(i=>i>=0).slice(0,2);
        questions.forEach((item,i)=>{respond(item,'mouse',wrong.includes(i));doc.querySelector('.fpi-check').click();doc.querySelector('.fpi-next').click()});
        let p=JSON.parse(v.localStorage.getItem(key));assert((p.quizIncorrectQuestionIds||[]).length===wrong.length,'wrong IDs '+key);const pending=p.quizResponses.filter(r=>r.reviewStatus==='pending');assert(pending.every(r=>r.correct===null),'pending score '+key);
        doc.querySelector('#fpi-done').click();await new Promise(r=>setTimeout(r,30));
        if(wrong.length){doc.querySelector('#retry').click();assert(doc.querySelector('.fpi-lvhead').textContent.includes('1/'+wrong.length),'retry length '+key);wrong.forEach(i=>{doc.querySelectorAll('.fpi-opts [aria-pressed="true"]').forEach(el=>el.click());respond(questions[i],'mouse',false);doc.querySelector('.fpi-check').click();doc.querySelector('.fpi-next').click()});p=JSON.parse(v.localStorage.getItem(key));assert(p.quizScore===100&&!p.quizIncorrectQuestionIds,'retry result '+key);doc.querySelector('#fpi-done').click();await new Promise(r=>setTimeout(r,30))}else assert(doc.querySelector('#quiz-step').textContent.includes('Not auto-scored'),'pending only '+key);
        await new Promise(resolve=>{frame.onload=resolve;frame.src='../academic-hub/grade-6/'+subject+'/lesson-'+number+'?dev=1'});const saved=JSON.parse(frame.contentWindow.localStorage.getItem(key));assert(saved.quizSubmitted===true&&saved.quizScore===p.quizScore&&saved.quizAttempts===p.quizAttempts&&saved.quizPendingReview===p.quizPendingReview&&JSON.stringify(saved.quizResponses)===JSON.stringify(p.quizResponses),'refresh '+key);
      }finally{if(old===null)w.localStorage.removeItem(key);else w.localStorage.setItem(key,old)}
    }
    const soundKey='xa.frontPageQuiz.soundMuted',soundBefore=w.localStorage.getItem(soundKey);
    try{
      let v=frame.contentWindow;v.App.me=()=>({id:'grade6-test',role:'student'});v.App.render();await new Promise(r=>setTimeout(r,30));v.document.querySelector('#start-quiz, #retry').click();let button=v.document.querySelector('.fpi-sound');button.click();const chosen=button.getAttribute('aria-pressed');assert(v.localStorage.getItem(soundKey)===(chosen==='true'?'1':'0'),'sound preference not saved');
      await new Promise(resolve=>{frame.onload=resolve;frame.src='../academic-hub/grade-6/science/lesson-10?dev=1'});v=frame.contentWindow;v.App.me=()=>({id:'grade6-test',role:'student'});v.App.render();await new Promise(r=>setTimeout(r,30));v.document.querySelector('#start-quiz, #retry').click();assert(v.document.querySelector('.fpi-sound').getAttribute('aria-pressed')===chosen,'sound preference lost on refresh');
    }finally{if(soundBefore===null)w.localStorage.removeItem(soundKey);else w.localStorage.setItem(soundKey,soundBefore)}
    report.textContent='PASS Grade 6 mouse, keyboard and simulated touch interaction matrix';report.dataset.status='pass';
  } catch(e){report.textContent='FAIL '+e.stack;report.dataset.status='fail'}
}());
