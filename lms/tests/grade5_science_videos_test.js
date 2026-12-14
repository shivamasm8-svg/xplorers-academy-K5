const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assets = require('../server/public-assets');
const root = path.join(__dirname, '..');
const storage = new Map();
const ctx = {
  location: {pathname:'/lms/',search:''}, URLSearchParams,
  localStorage:{getItem:key=>storage.get(key)}, addEventListener(){},
  Player:{esc:String}, App:{me:()=>({id:'student'})}, setTimeout(){}
};
ctx.window=ctx;
vm.createContext(ctx);
for(const file of ['generated-public/curriculum/grade-5-science.js','js/curriculum-runtime.js']){
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
}
const api=ctx.XACurriculum, lessons=api.lessons();
assert.equal(lessons.length,10);
const urls=new Set();
for(const [i,lesson] of lessons.entries()){
  assert.equal(lesson.id,'grade-5-science-lesson-'+(i+1));
  assert.equal(lesson.videoStatus,'available');
  assert.equal(assets.resolve(lesson.video.url).kind,'video');
  urls.add(lesson.video.url);
  assert.ok(lesson.durationSeconds>0);
  const render=()=>api.render({grade:'grade-5',subject:'science',slug:lesson.slug},ctx.App.me());
  assert.match(render(),i<2?/1:38/:/1:50/);
  assert.doesNotMatch(render(),/id="start-quiz"|Mark as watched/);
  const key='xa.lesson.'+lesson.id+'.video-workflow.student';
  storage.set(key,JSON.stringify({videoWatched:true}));
  assert.equal(api.progress(lesson).videoWatched,false);
  storage.set(key,JSON.stringify({completedVideos:[lesson.video.url]}));
  assert.match(render(),/id="start-quiz"/);
}
assert.equal(urls.size,10);
const first=lessons[0];
first.videos=[first.video,lessons[1].video];
assert.equal(api.progress(first).videoWatched,false);
storage.set('xa.lesson.'+first.id+'.video-workflow.student',JSON.stringify({completedVideos:first.videos.map(v=>v.url)}));
assert.equal(api.progress(first).videoWatched,true);
console.log('PASS all Grade 5 Science video links, durations and quiz gates');
