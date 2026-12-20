'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assets = require('../server/public-assets');
const root = path.join(__dirname, '..'), storage = new Map();
const ctx = {
  location: {pathname:'/lms/',search:''}, URLSearchParams,
  localStorage:{getItem:key=>storage.get(key)}, addEventListener(){},
  Player:{esc:String}, App:{me:()=>({id:'student'})}, setTimeout(){}
};
ctx.window=ctx;
vm.createContext(ctx);
for(const file of ['generated-public/curriculum/grade-3-elar.js','js/curriculum-runtime.js'])
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);

const api=ctx.XACurriculum;
const lessons=api.lessons().filter(x=>x.grade==='grade-3'&&x.subject==='elar');
assert.equal(lessons.length,12);
const files=new Set();
for(const [i,lesson] of lessons.entries()){
  assert.equal(lesson.order,i+1);
  assert.equal(lesson.videoStatus,'available');
  assert.match(lesson.video.url,/^\/lms\/videos\/grade3-elar-[a-z0-9-]+\.mp4$/);
  assert.equal(assets.resolve(lesson.video.url).kind,'video');
  assert.ok(fs.statSync(assets.resolve(lesson.video.url).file).size>0);
  assert.ok(Math.abs(lesson.durationSeconds-109.6)<0.02);
  assert.match(api.render({grade:'grade-3',subject:'elar',slug:lesson.slug},ctx.App.me()),/1:50/);
  const key='xa.lesson.'+lesson.id+'.video-workflow.student';
  storage.set(key,JSON.stringify({completedVideos:[]}));
  assert.equal(api.progress(lesson).videoWatched,false);
  storage.set(key,JSON.stringify({completedVideos:[lesson.video.url]}));
  assert.equal(api.progress(lesson).videoWatched,true);
  files.add(lesson.video.url);
}
assert.equal(files.size,12);
console.log('PASS Grade 3 ELAR: 12 lesson links, durations, public assets and video completion gates');
