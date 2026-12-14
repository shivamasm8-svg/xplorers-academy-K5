const fs=require('fs'),{chromium}=require('playwright'),assert=require('assert');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try{
for(const width of [390,1366]){
 const page=await browser.newPage({viewport:{width,height:844},hasTouch:width<500});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('http://localhost/**',r=>r.fulfill({body:'<body></body>',contentType:'text/html'}));
 await page.route('**/*.mp4',r=>{
  const buf=fs.readFileSync('.'+new URL(r.request().url()).pathname);
  const start=Number((r.request().headers().range||'').match(/[0-9]+/)?.[0]||0);
  return r.fulfill({status:206,headers:{'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+(buf.length-1)+'/'+buf.length},body:buf.subarray(start),contentType:'video/mp4'});
 });
 await page.goto('http://localhost/lms/');
 await page.addStyleTag({path:'lms/styles.css'});
 await page.evaluate(()=>{window.App={me:()=>({id:'test',role:'student'}),render:()=>{},esc:String};window.Player={esc:String}});
 for(let m of fs.readFileSync('lms/index.html','utf8').matchAll(/'((?:generated-public\/curriculum\/|js\/)[\w-]+\.js)"/g)){
  const p=m[1];if(p.startsWith('js/')&&!/key-points|interactive-worksheet|worksheet-items|curriculum-runtime|visual-models|front-page-quiz|legacy-math-adapter|lesson-release/.test(p))continue;
  await page.addScriptTag({path:'lms/'+p});
 }
 const counts=await page.evaluate(()=>{
  window.DB={C:XP_CONTENT};
  window.lessons=XACurriculum.lessons();
  let done=0;
  for(const l of lessons){
   if(!XAKeyPoints.has(l)||!XAInteractiveWorksheet.supports(l)||!PreKQuizAdapter.available(l))throw Error(l.id);
   const panel=document.createElement('div');
   panel.innerHTML=XAKeyPoints.render(l,{done:false});
   if(!panel.querySelector('#open-points'))throw Error('points '+l.id);
   const rows=panel.querySelectorAll('.kp-words li');
   if(!rows.length)throw Error('Empty word bank '+l.id);
   for(const row of rows){
     if(!row.querySelector('b')?.textContent.trim()||!row.lastElementChild.textContent.trim())throw Error('Missing definition '+l.id);
   }
   if(/^grade-[678]-math-/.test(l.id)){
     if(rows.length!==4)throw Error('Incomplete math word bank '+l.id);
     document.body.append(panel);
     panel.querySelector('details.kp-more').open=true;
     for(const row of rows)if(row.scrollWidth>row.clientWidth+1)throw Error('Word bank overflow '+l.id);
     panel.remove();
   }
   let root=document.createElement('div');
   XAInteractiveWorksheet.mount({root,lesson:l,me:App.me()});
   if(!root.querySelector('[data-start]'))throw Error('worksheet '+l.id);
   done++;
  }
  window.showLesson=(id,n)=>{
    const l=lessons.find(l=>l.id===id);
    const state={completedVideos:n>=1?[l.video.url]:[],quizSubmitted:n>=2,keyPointsOpened:n>=3,worksheetCompleted:n>=4};
    localStorage.setItem('xa.lesson.'+l.id+'.video-workflow.test',JSON.stringify(state));
    document.body.innerHTML=XACurriculum.render({grade:l.grade,subject:l.subject,slug:'lesson-'+l.order},App.me());
  };
  return done;
 });
 assert.equal(counts,314);
 console.log(width,counts);
 await page.evaluate(()=>{
   App.render=()=>{document.body.innerHTML=XACurriculum.render({grade:'grade-5',subject:'science',slug:'lesson-1'},App.me())};
   showLesson('grade-5-science-lesson-1',0);
 });
 await page.waitForFunction(()=>document.querySelector('video')?.readyState>0,null,{timeout:10000});
 await page.evaluate(async()=>{const v=document.querySelector('video');v.muted=true;v.currentTime=v.duration-.45;await v.play()});
 await page.waitForTimeout(900);
 assert.equal(await page.locator('#start-quiz').count(),0);
 await page.evaluate(async()=>{const v=document.querySelector('video');v.currentTime=0;v.playbackRate=12;await v.play()});
 await page.waitForFunction(()=>!!document.querySelector('#start-quiz'),null,{timeout:30000});
 console.log('PASS skip locked and playback unlocked',width);
 await page.evaluate(()=>{App.render=()=>{};});

 for(const id of ['pre-k-math-lesson-1','grade-5-science-lesson-10','grade-8-elar-lesson-1']){
 for(let i=0;i<=4;i++){
 await page.evaluate(([id,i])=>showLesson(id,i),[id,i]);await page.waitForTimeout(50);
 const flags=await page.evaluate(()=>['#start-quiz','#open-points','[data-start]','#complete-lesson:enabled'].map(x=>!!document.querySelector(x)));
 assert.deepEqual(flags,[i<2&&(i>0||id.includes('grade-8')),i===2,i>=3,i>=4],id+' '+i+' '+flags);
 }}
 await page.evaluate(()=>document.body.innerHTML='<div class="fpi-emedia">⭐⭐⭐⭐⭐⭐⭐⭐⭐</div>');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);
 console.log('PASS gates and picture layout',width);
 await page.close();
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
