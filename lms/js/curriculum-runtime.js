/* Shared Grade -> Subject -> Lesson workflow with the preserved Math adapter. */
(function () {
  var grades={'pre-k':'Pre-K',kindergarten:'Kindergarten','grade-1':'Grade 1','grade-2':'Grade 2','grade-3':'Grade 3','grade-4':'Grade 4','grade-5':'Grade 5','grade-6':'Grade 6','grade-7':'Grade 7','grade-8':'Grade 8'},subjects={math:'Mathematics',elar:'English Language Arts and Reading',science:'Science'},esc=Player.esc,dev=new URLSearchParams(location.search).has('dev')||localStorage.xaCurriculumDev==='1';
  var get=function(id){try{return JSON.parse(localStorage.getItem('xa.lesson.'+id))||{};}catch(_){return {};}};
  var save=function(id,patch){localStorage.setItem('xa.lesson.'+id,JSON.stringify(Object.assign({},get(id),patch,{lastAccessedAt:new Date().toISOString()})));};
  // Container durations in seconds, measured with ffprobe.
  var durations = {
    "grade4-math-billion-number-castle.mp4": 98.541667,
    "grade4-math-fraction-bridge.mp4": 98.541667,
    "grade4-math-operation-arena.mp4": 98.541667,
    "grade4-math-equation-robot-lab.mp4": 98.541667,
    "grade4-math-shape-architect.mp4": 98.541667,
    "grade4-math-protractor-palace.mp4": 98.541667,
    "grade4-math-measurement-expedition.mp4": 98.541667,
    "grade4-math-data-detective.mp4": 98.541667,
    "grade4-math-money-master.mp4": 98.541667,
    "grade1-math-pattern-robot.mp4": 97.416667,
    "pre-k-math-animal-number-safari.mp4": 110.208333,
    "grade2-math-number-castle.mp4": 98.541667,
    "grade2-math-fraction-party.mp4": 98.541667,
    "grade2-math-operation-heroes.mp4": 98.541667,
    "grade2-math-coin-collector.mp4": 98.541667,
    "grade2-math-ranch-roundup.mp4": 98.541667,
    "grade2-math-robot-pattern-lab.mp4": 98.541667,
    "grade2-math-shape-explorer.mp4": 98.541667,
    "grade2-math-measurement-masters.mp4": 98.541667,
    "grade2-math-data-and-dollar-detectives.mp4": 98.541667,
    "grade5-math-decimal-castle.mp4": 97.625,
    "grade5-math-operation-arena.mp4": 100.416667,
    "grade5-math-decimal-treasure-dive.mp4": 98.208333,
    "grade5-math-fraction-champions.mp4": 96.0,
    "grade5-math-algebra-robot-lab.mp4": 97.208333,
    "grade5-math-cube-builder-battle.mp4": 93.0,
    "grade5-math-shape-family-challenge.mp4": 95.833333,
    "grade5-math-coordinate-explorer.mp4": 95.0,
    "grade5-math-data-detective.mp4": 95.416667,
    "grade5-math-financial-hero-academy.mp4": 92.625,
    "animals-and-their-needs.mp4": 95.416667,
    "beginning-sounds.mp4": 86.625,
    "books-pictures-and-print.mp4": 90.833333,
    "caring-for-earth.mp4": 90.416667,
    "clap-the-syllables.mp4": 82.958333,
    "counting-stars.mp4": 109.6,
    "day-and-night.mp4": 90.416667,
    "draw-write-and-sign-my-name.mp4": 93.625,
    "exploring-with-our-senses.mp4": 95.208333,
    "grade1-math-addition-adventure.mp4": 93.0,
    "grade1-math-coin-treasure-hunt.mp4": 93.041667,
    "grade1-math-data-detective.mp4": 93.416667,
    "grade1-math-measurement-mission.mp4": 93.25,
    "grade1-math-money-hero.mp4": 95.625,
    "grade1-math-number-castle.mp4": 92.416667,
    "grade1-math-shape-explorer.mp4": 96.916667,
    "grade3-math-data-detective.mp4": 94.208333,
    "grade3-math-fraction-adventure.mp4": 94.208333,
    "grade3-math-measurement-mission.mp4": 102.541667,
    "grade3-math-money-master.mp4": 95.416667,
    "grade3-math-number-castle.mp4": 98.5,
    "grade3-math-operation-arena.mp4": 99.75,
    "grade3-math-robot-equation-lab.mp4": 95.625,
    "grade3-math-shape-architect.mp4": 99.166667,
    "kindergarten-math-addition-garden.mp4": 106.458333,
    "kindergarten-math-coin-treasure-hunt.mp4": 106.458333,
    "kindergarten-math-counting-castle.mp4": 106.458333,
    "kindergarten-math-data-and-money-heroes.mp4": 98.541667,
    "kindergarten-math-measurement-mission.mp4": 98.541667,
    "kindergarten-math-number-builders.mp4": 106.458333,
    "kindergarten-math-number-safari.mp4": 106.458333,
    "kindergarten-math-shape-explorer.mp4": 106.458333,
    "letters-and-their-sounds.mp4": 89.625,
    "listen-and-follow-directions.mp4": 79.541667,
    "little-garden-math.mp4": 69.125,
    "living-and-nonliving.mp4": 95.416667,
    "measurement-mission.mp4": 77.416667,
    "natural-resources.mp4": 90.416667,
    "pattern-parade.mp4": 76.083333,
    "properties-of-objects.mp4": 90.416667,
    "pushes-pulls-and-movement.mp4": 90.416667,
    "rhyme-time.mp4": 76.5,
    "science-investigations-and-safety.mp4": 90.416667,
    "seasons-change.mp4": 90.416667,
    "shape-town.mp4": 76.916667,
    "sort-objects-by-properties.mp4": 90.416667,
    "story-beginning-middle-end.mp4": 86.25,
    "sun-moon-and-stars.mp4": 90.416667,
    "talk-and-take-turns.mp4": 81.333333,
    "water-soil-and-rocks.mp4": 90.416667,
    "weather-watchers.mp4": 90.416667,
    "what-plants-need.mp4": 95.416667,
    "words-that-describe.mp4": 80.333333,
    "grade5-science-questions-safety-evidence.mp4": 98.218,
    "grade5-science-models-data-and-design.mp4": 98.218,
    "grade5-science-in-society-and-patterns.mp4": 109.61,
    "grade5-science-matter-and-its-properties.mp4": 109.61,
    "grade5-science-changes-in-matter.mp4": 109.61,
    "grade5-science-forces-and-motion.mp4": 109.61,
    "grade5-science-sound-and-light.mp4": 109.61,
    "grade5-science-sun-sky-and-weather.mp4": 109.61,
    "grade5-science-earth-resources-and-weathering.mp4": 109.61,
    "grade5-science-ecosystems-and-adaptations.mp4": 109.61,
    "grade4-science-questions-safety-evidence.mp4": 98.541667,
    "grade4-science-models-data-and-design.mp4": 98.541667,
    "grade4-science-in-society-and-patterns.mp4": 98.541667,
    "grade4-science-matter-and-its-properties.mp4": 98.541667,
    "grade4-science-changes-in-matter.mp4": 98.541667,
    "grade4-science-forces-and-motion.mp4": 98.541667,
    "grade4-science-sound-and-light.mp4": 98.541667,
    "grade4-science-sun-sky-and-weather.mp4": 98.541667,
    "grade4-science-earth-resources-and-weathering.mp4": 98.541667,
    "grade4-science-ecosystems-and-adaptations.mp4": 98.541667,
    "grade4-elar-reading-and-discussion-routines.mp4": 98.541667,
    "grade4-elar-word-study-and-fluency.mp4": 98.541667,
    "grade4-elar-text-evidence-and-inference.mp4": 98.541667,
    "grade4-elar-literary-elements.mp4": 98.541667,
    "grade4-elar-informational-text-structures.mp4": 98.541667,
    "grade4-elar-author-choices-and-perspective.mp4": 98.541667,
    "grade4-elar-media-and-source-evaluation.mp4": 98.541667,
    "grade4-elar-writing-effective-responses.mp4": 98.541667,
    "grade4-elar-personal-narratives-and-poetry.mp4": 98.541667,
    "grade4-elar-informational-and-opinion-writing.mp4": 98.541667,
    "grade4-elar-research-and-presentation.mp4": 98.541667,
    "grade4-elar-revision-editing-and-publication.mp4": 98.541667,
    "grade2-elar-listen-speak-collaborate.mp4": 98.540,
    "grade2-elar-build-and-decode-words.mp4": 98.540,
    "grade2-elar-spell-alphabetize-write.mp4": 98.540,
    "grade2-elar-grow-vocabulary-and-fluency.mp4": 98.540,
    "grade2-elar-read-independently-monitor-meaning.mp4": 98.540,
    "grade2-elar-ask-questions-and-make-inferences.mp4": 98.540,
    "grade2-elar-respond-with-evidence.mp4": 98.540,
    "grade2-elar-study-literary-elements.mp4": 98.540,
    "grade2-elar-explore-genres-and-text-structures.mp4": 98.540,
    "grade2-elar-notice-author-choices.mp4": 98.540,
    "grade2-elar-plan-revise-edit-writing.mp4": 98.540,
    "grade2-elar-research-and-share-learning.mp4": 98.540,
    "grade5-elar-reading-and-discussion.mp4": 109.600,
    "grade5-elar-word-knowledge-and-fluency.mp4": 109.600,
    "grade5-elar-evidence-and-inference.mp4": 109.630,
    "grade5-elar-literary-elements-and-theme.mp4": 109.600,
    "grade5-elar-informational-text-structures.mp4": 117.500,
    "grade5-elar-author-craft-and-perspective.mp4": 109.600,
    "grade5-elar-media-and-source-evaluation.mp4": 109.600,
    "grade5-elar-evidence-based-responses.mp4": 109.600,
    "grade5-elar-narrative-and-poetic-writing.mp4": 109.600,
    "grade5-elar-informative-and-opinion-writing.mp4": 109.600,
    "grade5-elar-research-and-presentation.mp4": 109.600,
    "grade5-elar-revision-editing-and-publication.mp4": 109.610,
    "grade3-elar-speak-listen-and-collaborate.mp4": 109.61,
    "grade3-elar-decode-and-spell-multisyllabic-words.mp4": 109.61,
    "grade3-elar-build-vocabulary-and-fluency.mp4": 109.61,
    "grade3-elar-read-with-purpose-and-monitor-meaning.mp4": 109.61,
    "grade3-elar-infer-and-support-ideas.mp4": 109.61,
    "grade3-elar-respond-retell-and-paraphrase.mp4": 109.60,
    "grade3-elar-analyze-theme-characters-and-plot.mp4": 109.60,
    "grade3-elar-explore-genres-and-text-structures.mp4": 109.61,
    "grade3-elar-explain-author-craft-and-point-of-view.mp4": 109.61,
    "grade3-elar-plan-revise-and-edit-writing.mp4": 109.61,
    "grade3-elar-compose-across-genres.mp4": 109.60,
    "grade3-elar-research-cite-and-present.mp4": 109.61,


  };
  var scienceFiles = [
    "grade5-science-questions-safety-evidence.mp4",
    "grade5-science-models-data-and-design.mp4",
    "grade5-science-in-society-and-patterns.mp4",
    "grade5-science-matter-and-its-properties.mp4",
    "grade5-science-changes-in-matter.mp4",
    "grade5-science-forces-and-motion.mp4",
    "grade5-science-sound-and-light.mp4",
    "grade5-science-sun-sky-and-weather.mp4",
    "grade5-science-earth-resources-and-weathering.mp4",
    "grade5-science-ecosystems-and-adaptations.mp4"
  ];
  var grade3ElarFiles = [
    "grade3-elar-speak-listen-and-collaborate.mp4",
    "grade3-elar-decode-and-spell-multisyllabic-words.mp4",
    "grade3-elar-build-vocabulary-and-fluency.mp4",
    "grade3-elar-read-with-purpose-and-monitor-meaning.mp4",
    "grade3-elar-infer-and-support-ideas.mp4",
    "grade3-elar-respond-retell-and-paraphrase.mp4",
    "grade3-elar-analyze-theme-characters-and-plot.mp4",
    "grade3-elar-explore-genres-and-text-structures.mp4",
    "grade3-elar-explain-author-craft-and-point-of-view.mp4",
    "grade3-elar-plan-revise-and-edit-writing.mp4",
    "grade3-elar-compose-across-genres.mp4",
    "grade3-elar-research-cite-and-present.mp4"
  ];
  function lessonVideos(l){
    return (l.videos || [l.video]).filter(function(v){return v && v.url;});
  }
  function attachVideos(l){
    var file = l.grade==='grade-3' && l.subject==='elar' ? grade3ElarFiles[l.order-1] : l.grade==='grade-5' && l.subject==='science' && scienceFiles[l.order-1];
    if(file){
      l.video={title:l.title,url:base+'videos/'+file};
      l.videoStatus='available';
    }
    var videos=lessonVideos(l);
    if(videos.length){
      l.durationSeconds=videos.reduce(function(total,v){
        v.durationSeconds=durations[v.url.split('/').pop()];
        return total+v.durationSeconds;
      },0);
      l.duration=l.durationSeconds/60;
    }
    return l;
  }
  function durationLabel(l){
    if(!l.durationSeconds)return lessonVideos(l).length?'Duration unavailable':'No video yet';
    var seconds=Math.round(l.durationSeconds);
    return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  }
  function progressId(l){
    var me=App.me&&App.me();
    return l.id+'.video-workflow.'+encodeURIComponent(me&&me.id||'guest');
  }
  function lessonData(l){
    var sheet=(window.XA_AUTHORED_WORKSHEETS||{})[l.id]||(window.XA_PREK_ELAR_WORKSHEETS||{})[l.id];
    if(sheet) l.worksheet=sheet;
    if(/^grade-[678]$/.test(l.grade)){
      if(!window.XA_KEY_POINTS[l.id]){
        var questions=l.quiz.questions.filter(function(q){
          return Array.isArray(q.options)&&Number.isInteger(q.answer)&&q.options[q.answer]!=null;
        });
        var ideas=(l.keyPoints||[]).slice();
        if(!ideas.length)ideas=[l.objective].concat(questions.map(function(q){return q.explain||q.explanation;}).filter(Boolean).slice(0,3));
        var review=function(q){return {q:q.prompt,options:q.options.map(String),answer:q.answer};};
        var checks=questions.slice(-2).map(review);
        if(checks.length===1){
          var other=window.XA_PRODUCTION_LESSONS.find(function(x){return x.grade===l.grade&&x.subject!==l.subject&&x.objective;});
          checks.push({q:'Which objective belongs to this lesson?',options:[other.objective,l.objective],answer:1});
        }
        window.XA_KEY_POINTS[l.id]={
          bigIdea:l.title,intro:l.objective,requireTry:true,remember:ideas[0],
          vocabulary:window.XA_MATH_WORD_BANKS?.[l.id] || (l.vocabulary||[]).map(function(v){
            if(Array.isArray(v))return v;
            return typeof v==='string'?[v,'']:[v.term||v.word||'',v.definition||''];
          }),
          home:'Explain this lesson in your own words. Give an example and describe how you checked it.',
          points:ideas.map(function(text,i){
            var q=questions[i%questions.length];
            return {title:'Key point '+(i+1),text:text,icon:'??',demo:{type:'scene',items:[{label:text,pic:'??'}]},
              tryIt:{type:'choose',prompt:q.prompt,options:q.options.map(function(x){return {label:String(x)};}),answer:q.answer,done:q.explain||q.explanation||'Correct!'}};
          }),check:checks
        };
      }
      l.keyPoints=XAKeyPoints.points(l);
    }
    return attachVideos(l);
  }
  function saveProgress(l,patch){save(progressId(l),patch);}
  function legacy(){if(!window.DB||!DB.C)return [];var map={PK:'pre-k',K:'kindergarten','1':'grade-1','2':'grade-2','3':'grade-3','4':'grade-4','5':'grade-5','6':'grade-6','7':'grade-7','8':'grade-8'},out=[];(DB.C.grades||[]).forEach(function(g){var grade=map[g.id];if(!grade)return;(g.quizzes||[]).filter(function(q){return q.kind!=='boss';}).forEach(function(q,i){var w=(g.worksheets||[])[i]||null,folder=g.folder,file=function(v){return v?'/dist/'+folder+'/'+v.replace('../'+folder+'/',''):null;},key=g.id==='PK'?'PreK':g.id==='K'?'Kindergarten':'Grade'+g.id;out.push({id:grade+'-math-lesson-'+(i+1),grade:grade,subject:'math',order:i+1,title:q.title,shortDescription:q.desc||'',objective:w&&w.objective||'',teksTags:q.teks?[q.teks]:[],videoStatus:'coming-soon',video:{title:'Lesson video coming soon.',transcript:'No transcript is available until the video is reviewed.'},quiz:{questions:q.questions||[]},legacyQuizId:q.id,quizStatus:q.questions&&q.questions.length?'available':'missing',worksheet:w?{html:w.html,pdf:w.pdf,problems:w.problems||[],questions:(w.problems||[]).map(function(x){return x.q;}),instructions:w.objective||'Complete the practice problems.'}:null,worksheetStatus:w?'available':'missing',worksheetUrl:w&&file(w.html||w.pdf),answerKeyStatus:'available',keyPoints:window.XAKeyPoints?XAKeyPoints.points({id:grade+'-math-lesson-'+(i+1)}):[],remember:w&&w.objective||'Show your thinking.',status:'Published',developmentOnly:false});});});
    var legacyMathVideos={
      'grade-4-math-lesson-1':'grade4-math-billion-number-castle.mp4',
      'grade-4-math-lesson-2':'grade4-math-fraction-bridge.mp4',
      'grade-4-math-lesson-3':'grade4-math-operation-arena.mp4',
      'grade-4-math-lesson-4':'grade4-math-equation-robot-lab.mp4',
      'grade-4-math-lesson-5':'grade4-math-shape-architect.mp4',
      'grade-4-math-lesson-6':'grade4-math-protractor-palace.mp4',
      'grade-4-math-lesson-7':'grade4-math-measurement-expedition.mp4',
      'grade-4-math-lesson-8':'grade4-math-data-detective.mp4',
      'grade-4-math-lesson-9':'grade4-math-money-master.mp4',
      'grade-1-math-lesson-4':'grade1-math-pattern-robot.mp4',
      'pre-k-math-lesson-2':'pre-k-math-animal-number-safari.mp4',
      'grade-2-math-lesson-1':'grade2-math-number-castle.mp4',
      'grade-2-math-lesson-2':'grade2-math-fraction-party.mp4',
      'grade-2-math-lesson-3':'grade2-math-operation-heroes.mp4',
      'grade-2-math-lesson-4':'grade2-math-coin-collector.mp4',
      'grade-2-math-lesson-5':'grade2-math-ranch-roundup.mp4',
      'grade-2-math-lesson-6':'grade2-math-robot-pattern-lab.mp4',
      'grade-2-math-lesson-7':'grade2-math-shape-explorer.mp4',
      'grade-2-math-lesson-8':'grade2-math-measurement-masters.mp4',
      'grade-2-math-lesson-9':'grade2-math-data-and-dollar-detectives.mp4',
      'grade-5-math-lesson-1':'grade5-math-decimal-castle.mp4',
      'grade-5-math-lesson-2':'grade5-math-operation-arena.mp4',
      'grade-5-math-lesson-3':'grade5-math-decimal-treasure-dive.mp4',
      'grade-5-math-lesson-4':'grade5-math-fraction-champions.mp4',
      'grade-5-math-lesson-5':'grade5-math-algebra-robot-lab.mp4',
      'grade-5-math-lesson-6':'grade5-math-cube-builder-battle.mp4',
      'grade-5-math-lesson-7':'grade5-math-shape-family-challenge.mp4',
      'grade-5-math-lesson-8':'grade5-math-coordinate-explorer.mp4',
      'grade-5-math-lesson-9':'grade5-math-data-detective.mp4',
      'grade-5-math-lesson-10':'grade5-math-financial-hero-academy.mp4',
      'pre-k-math-lesson-1':'counting-stars.mp4',
      'pre-k-math-lesson-3':'little-garden-math.mp4',
      'pre-k-math-lesson-4':'shape-town.mp4',
      'pre-k-math-lesson-5':'measurement-mission.mp4',
      'pre-k-math-lesson-6':'pattern-parade.mp4',
      'grade-1-math-lesson-1':'grade1-math-number-castle.mp4',
      'grade-1-math-lesson-2':'grade1-math-addition-adventure.mp4',
      'grade-1-math-lesson-3':'grade1-math-coin-treasure-hunt.mp4',
      'grade-1-math-lesson-5':'grade1-math-shape-explorer.mp4',
      'grade-1-math-lesson-6':'grade1-math-measurement-mission.mp4',
      'grade-1-math-lesson-7':'grade1-math-data-detective.mp4',
      'grade-1-math-lesson-8':'grade1-math-money-hero.mp4',
      'grade-3-math-lesson-1':'grade3-math-number-castle.mp4',
      'grade-3-math-lesson-2':'grade3-math-fraction-adventure.mp4',
      'grade-3-math-lesson-3':'grade3-math-operation-arena.mp4',
      'grade-3-math-lesson-4':'grade3-math-robot-equation-lab.mp4',
      'grade-3-math-lesson-5':'grade3-math-shape-architect.mp4',
      'grade-3-math-lesson-6':'grade3-math-measurement-mission.mp4',
      'grade-3-math-lesson-7':'grade3-math-data-detective.mp4',
      'grade-3-math-lesson-8':'grade3-math-money-master.mp4',
      'kindergarten-math-lesson-1':'kindergarten-math-counting-castle.mp4',
      'kindergarten-math-lesson-2':'kindergarten-math-number-safari.mp4',
      'kindergarten-math-lesson-3':'kindergarten-math-number-builders.mp4',
      'kindergarten-math-lesson-4':'kindergarten-math-addition-garden.mp4',
      'kindergarten-math-lesson-5':'kindergarten-math-coin-treasure-hunt.mp4',
      'kindergarten-math-lesson-6':'kindergarten-math-shape-explorer.mp4',
      'kindergarten-math-lesson-7':'kindergarten-math-measurement-mission.mp4',
      'kindergarten-math-lesson-8':'kindergarten-math-data-and-money-heroes.mp4'
    };
    out.forEach(function(l){
      var file=legacyMathVideos[l.id];
      if(!file)return;
      Object.assign(l,{
        status:'Published',
        developmentOnly:false,
        videoStatus:'available',
        video:{title:l.title,url:base+'videos/'+file}
      });
    });
    return dev?out:out.filter(function(l){return l.status==='Published';});
  }
  function all(){var m=new Map();(window.XA_PILOTS||[]).concat(window.XA_PRODUCTION_LESSONS||[]).forEach(function(x){if(x.status==='Published'||(dev&&x.developmentOnly))m.set(x.id,x);});legacy().forEach(function(x){m.set(x.id,x);});return Array.from(m.values()).map(lessonData);}
  var route=function(p){return window.XACurriculumRoutes&&XACurriculumRoutes.matchCurriculumRoute(p);},base=(location.pathname.indexOf('/lms/')>=0?location.pathname.slice(0,location.pathname.indexOf('/lms/')+5):'/lms/'),url=function(g,s,l){return base+'academic-hub/'+g+'/'+s+(l?'/'+l:'')+(dev?'?dev=1':'');},go=function(t){history.pushState({},'',t);App.render();};
  function progress(l){var p=Object.assign({videoWatched:false,quizSubmitted:false,quizScore:null,quizAttempts:0,keyPointsOpened:false,worksheetCompleted:false,lessonCompleted:false},get(progressId(l)));
    var videos=lessonVideos(l);
    if(videos.length){
      // Only Counting Stars tracked actual playback before the multi-video player.
      if(l.id==='pre-k-math-lesson-1' && p.videoWatched && !p.completedVideos){
        p.completedVideos=['/lms/videos/counting-stars.mp4'];
      }
      p.videoWatched=videos.every(function(v){return (p.completedVideos||[]).includes(v.url);});
    }
    if(videos.length&&!p.videoWatched)p.quizSubmitted=false;
    if(!p.quizSubmitted)p.keyPointsOpened=false;
    if(!p.keyPointsOpened)p.worksheetCompleted=false;
    if(!p.worksheetCompleted)p.lessonCompleted=false;
    var req=[videos.length>0,l.quizStatus!=='missing',!!(l.keyPoints||[]).length,!!l.worksheet],done=[p.videoWatched,p.quizSubmitted,p.keyPointsOpened,p.worksheetCompleted];p.completion=Math.round(done.filter(function(x,i){return req[i]&&x;}).length/Math.max(1,req.filter(Boolean).length)*100);return p;}
  function finish(l){var p=progress(l),ready=(!lessonVideos(l).length||p.videoWatched)&&(l.quizStatus==='missing'||p.quizSubmitted)&&(!(l.keyPoints||[]).length||p.keyPointsOpened)&&(!l.worksheet||p.worksheetCompleted);if(ready&&!p.lessonCompleted)saveProgress(l,{lessonCompleted:true,completedAt:new Date().toISOString()});}
  function shell(title,body){return '<div class="curriculum-shell"><div class="curriculum-top"><b class="academy-mark">✦ Xplorers <span>Academy</span></b><button class="btn sm" id="curr-home">⌂ Home</button><button class="btn sm pri">🎓 Academic Hub</button><span class="sp"></span><button class="btn sm" id="curr-back">Back</button></div><div id="curriculum-body"><h2>'+title+'</h2>'+body+'</div></div>';}
  function wire(){document.querySelector('#curr-home')?.addEventListener('click',function(){go(base+'academic-hub');});document.querySelector('#curr-back')?.addEventListener('click',function(){history.back();});}
  function hub(r){var g=r.grade||'grade-1',chips=Object.keys(grades).map(function(x){return '<button class="grade-chip '+(x===g?'on':'')+'" data-grade="'+x+'">'+grades[x]+'</button>';}).join(''),cards=['math','elar','science'].map(function(s){var ls=all().filter(function(x){return x.grade===g&&x.subject===s;});return '<article class="subject-card subject-'+s+'"><h2>'+subjects[s]+'</h2><p>'+grades[g]+' · '+(dev?'Development preview':'Published lessons')+'</p><b>'+ls.length+'</b> lessons <button class="btn pri" data-go="'+url(g,s)+'">Explore '+subjects[s]+' →</button></article>';}).join(''),out=shell('Academic Hub','<header class="hub-hero"><h1>Academic Hub</h1><p>Choose your grade and start exploring.</p></header><nav class="grade-selector">'+chips+'</nav><h2>Choose a Subject</h2><div class="subject-grid">'+cards+'</div>');setTimeout(function(){wire();document.querySelectorAll('[data-go]').forEach(/** @param {HTMLElement} b */ function(b){b.onclick=function(){go(b.dataset.go);};});document.querySelectorAll('[data-grade]').forEach(/** @param {HTMLElement} b */ function(b){b.onclick=function(){go('/academic-hub/'+b.dataset.grade+(dev?'?dev=1':''));};});},0);return out;}
  function card(l){var p=progress(l),label=p.lessonCompleted?'Review':p.completion?'Continue':'Start';return '<article class="lesson-card"><span class="pill info">Lesson '+l.order+'</span><span class="pill">'+p.completion+'%</span><h3>'+esc(l.title)+'</h3><p>'+esc(l.shortDescription)+'</p><div class="tag-row">'+(l.teksTags||[]).map(function(t){return '<span class="pill">'+esc(t)+'</span>';}).join('')+'</div><p>'+durationLabel(l)+' · Video '+(l.videoStatus==='coming-soon'?'coming soon':'available')+' · '+(p.quizSubmitted?'Quiz '+p.quizScore+'%':'Quiz not started')+'</p><button class="btn pri" data-go="'+url(l.grade,l.subject,'lesson-'+l.order)+'">'+label+'</button></article>';}
  function subject(r){var list=all().filter(function(x){return x.grade===r.grade&&x.subject===r.subject;}),out=shell(esc(subjects[r.subject]),'<div class="curr-header"><h1>'+grades[r.grade]+' · '+subjects[r.subject]+'</h1><p>'+(dev&&r.subject==='math'?'Original Math resources are preserved as Draft development fixtures.':'Reusable subject learning path.')+'</p></div><input id="ls" placeholder="Search lessons" aria-label="Search lessons"><div class="lesson-list" id="lesson-list">'+(list.length?list.map(card).join(''):'<div class="empty">No published lessons yet.</div>')+'</div>');setTimeout(function(){wire();var render=function(){var q=((/** @type {HTMLInputElement} */ (document.querySelector('#ls')))?.value||'').toLowerCase(),rows=list.filter(function(x){return (x.title+' '+x.shortDescription).toLowerCase().includes(q);});document.querySelector('#lesson-list').innerHTML=rows.map(card).join('')||'<div class="empty">No lessons match.</div>';document.querySelectorAll('[data-go]').forEach(/** @param {HTMLElement} b */ function(b){b.onclick=function(){go(b.dataset.go);};});};document.querySelector('#ls')?.addEventListener('input',render);document.querySelectorAll('[data-go]').forEach(/** @param {HTMLElement} b */ function(b){b.onclick=function(){go(b.dataset.go);};});},0);return out;}
  function vocabMarkup(v){var term=Array.isArray(v)?v[0]:v&&typeof v==='object'?(v.term||v.word):v,meaning=Array.isArray(v)?v[1]:v&&typeof v==='object'?(v.definition||v.meaning):'';return '<li><b>'+esc(term)+'</b>'+(meaning?' — '+esc(meaning):'')+'</li>';}
  // Reference box printed at the top of every worksheet: word bank, key points, and a worked example or reminder.
  function referenceMarkup(l){var v=(l.vocabulary||[]).filter(Boolean),k=l.keyPoints||[],parts=[],tip=l.example?['Example',l.example]:(l.remember&&k.indexOf(l.remember)<0?['Remember',l.remember]:null);if(v.length)parts.push('<div><h4>Word Bank</h4><ul>'+v.map(vocabMarkup).join('')+'</ul></div>');if(k.length)parts.push('<div><h4>Key Points</h4><ul>'+k.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></div>');if(tip)parts.push('<div><h4>'+tip[0]+'</h4><p>'+esc(tip[1])+'</p></div>');return parts.length?'<aside class="worksheet-ref" aria-label="Reference"><h3>Reference</h3><div class="worksheet-ref-grid">'+parts.join('')+'</div></aside>':'';}
  function worksheetQuestionMarkup(q,i){var o=q&&typeof q==='object'?q:{prompt:q},c=Array.isArray(o.choices)?o.choices:[],order=o.response==='order',space=c.length?'<div class="worksheet-choices">'+c.map(function(x){return '<span class="worksheet-choice">'+(order?'<span class="order-box"></span>':'')+esc(x)+'</span>';}).join('')+'</div>':o.response==='draw'?'<div class="draw-box"></div>':'<div class="answer-line"></div>';return '<div class="worksheet-q"><b>'+(i+1)+'.</b> '+esc(o.prompt||o.question||o.text||'')+space+'</div>';}
  function worksheetMarkup(l){var w=l.worksheet;if(!w)return '<p>Worksheet Coming Soon</p>';var rows=(w.questions||[]).map(worksheetQuestionMarkup).join('');return '<div class="worksheet-print"><p><b>'+esc(grades[l.grade])+' · '+esc(subjects[l.subject])+' · '+esc(l.title)+'</b></p><p>Name: ____________________ Date: __________</p>'+referenceMarkup(l)+'<p>'+esc(w.instructions||'Complete each activity.')+'</p>'+rows+'</div>'+(l.worksheetUrl?'<p><a href="'+esc(l.worksheetUrl)+'" target="_blank">Download worksheet</a></p>':'');}
  function answerMarkup(l){var a=l.answerKey;if(!a)return '<p>Answer Key Coming Soon</p>';return '<div class="answer-key"><ol>'+a.answers.map(function(x,i){return '<li><b>'+esc(x)+'</b><br>'+esc(a.explanations&&a.explanations[i]||'')+'</li>';}).join('')+'</ol><p>'+esc(a.teacherNotes||'')+'</p></div>';}
  function retryData(l,p){return (l.grade==='pre-k'||l.grade==='kindergarten'||l.grade==='grade-1'||l.grade==='grade-2'||l.grade==='grade-3'||l.grade==='grade-4'||l.grade==='grade-5'||l.grade==='grade-6'||l.grade==='grade-7'||l.grade==='grade-8')&&window.FrontPageInteractiveQuiz&&FrontPageInteractiveQuiz.retryData?FrontPageInteractiveQuiz.retryData(l,p):null;}
  function videoMarkup(l,p){
    return lessonVideos(l).map(function(v,i){
      var done=(p.completedVideos||[]).includes(v.url);
      return '<div class="lesson-media"><video controls playsinline preload="'+(i?'metadata':'auto')+'" id="lesson-video'+(i||'')+'" aria-label="'+esc(v.title||l.title)+'" aria-describedby="video-status'+(i||'')+'" src="'+esc(v.url)+'"></video>'+
        '<p role="status" id="video-status'+(i||'')+'">'+(done?'Video complete.':'Watch to the end to unlock the quiz.')+'</p>'+
        '<button type="button" class="btn" id="reload-video'+(i||'')+'" hidden>Reload video</button></div>';
    }).join('');
  }
  function wireVideo(l,v,i){
    var suffix=i||'',video=/** @type {HTMLVideoElement} */ (document.querySelector('#lesson-video'+suffix));
    if(!video)return;
    var status=document.querySelector('#video-status'+suffix),reload=document.getElementById('reload-video'+suffix);
    function watched(){return (progress(l).completedVideos||[]).includes(v.url);}
    function showError(){
      status.textContent='The video could not load. Try reloading it.';
      reload.hidden=false;
    }
    video.addEventListener('error',showError);
    if(video.error)showError();
    reload.addEventListener('click',function(){
      reload.hidden=true;
      status.textContent='Loading video...';
      video.load();
    });
    // Count the seconds actually watched (pauses, buffering, replays and refreshes are fine; skipping ahead is not).
    // Watched spans and the last position are kept on this device, so a refresh resumes instead of starting over.
    var key='xa.video.'+((App.me&&App.me()&&App.me().id)||'guest')+'.'+l.id+'--'+i,saved={};
    try{saved=JSON.parse(localStorage.getItem(key))||{};}catch(e){saved={};}
    var spans=Array.isArray(saved.spans)?saved.spans.filter(function(s){return Array.isArray(s)&&s.length===2&&s[1]>s[0];}):[],last=null,lastSave=0;
    // The browser's own record of what was played (skips are not in it) plus what this device saved before a refresh.
    function playedRanges(){var out=[],p=video.played;try{for(var i=0;p&&i<p.length;i++)if(p.end(i)>p.start(i))out.push([p.start(i),p.end(i)]);}catch(e){}return out;}
    function merged(){var s=spans.concat(playedRanges()).sort(function(a,b){return a[0]-b[0];}),out=[];s.forEach(function(x){var t=out[out.length-1];if(t&&x[0]<=t[1])t[1]=Math.max(t[1],x[1]);else out.push([x[0],x[1]]);});return out;}
    function watchedSeconds(){return merged().reduce(function(n,x){return n+(x[1]-x[0]);},0);}
    function remember(force){spans=merged();var now=Date.now();if(!force&&now-lastSave<2000)return;lastSave=now;try{localStorage.setItem(key,JSON.stringify({updatedAt:new Date().toISOString(),spans:spans,pos:video.currentTime||0}));}catch(e){}}
    function pct(){return video.duration&&isFinite(video.duration)?Math.min(100,Math.round(watchedSeconds()/video.duration*100)):0;}
    function complete(){
      var d=video.duration;if(!d||!isFinite(d))return false;
      var m=merged(),startOk=m.some(function(x){return x[0]<=1.5;}),endOk=m.some(function(x){return x[1]>=d-1.5;});
      return startOk&&endOk&&watchedSeconds()>=d*0.95;
    }
    function finishWatch(){
      if(watched()||!video.isConnected)return;
      if(!complete()){status.textContent='You have watched '+pct()+'% of the video. Watch the parts you skipped to unlock the quiz.';return;}
      remember(true);
      var completed=(progress(l).completedVideos||[]).concat(v.url);
      var allDone=lessonVideos(l).every(function(item){return completed.includes(item.url);});
      saveProgress(l,{completedVideos:completed,videoWatched:allDone});
      status.textContent='Video complete.';
      if(!allDone){video.removeAttribute('data-playing');return;}
      setNext(l,'quiz');
      video.removeAttribute('data-playing');
      App.render();
      document.getElementById('start-quiz')?.focus();
    }
    video.addEventListener('loadedmetadata',function(){
      if(!watched()&&saved.pos>2&&saved.pos<video.duration-2)video.currentTime=saved.pos;
      status.textContent=watched()?'Video complete. You can watch it again.':watchedSeconds()>1?'Welcome back! You have watched '+pct()+'% of the video. Keep going to unlock the quiz.':'Watch the whole video to unlock the quiz.';
    });
    // Add the stretch from the last position to t, when it was normal forward playback (a bigger jump is a skip).
    function credit(t){if(last!==null&&t>last&&t-last<=2*Math.max(1,video.playbackRate||1))spans.push([last,t]);}
    video.addEventListener('playing',function(){var t=video.currentTime;credit(t);last=t;video.setAttribute('data-playing','');});
    video.addEventListener('pause',function(){if(!video.seeking)credit(video.currentTime);last=null;remember(true);});   // stays [data-playing] while paused mid-video, so background sync does not rebuild the player
    video.addEventListener('seeking',function(){last=null;});
    video.addEventListener('timeupdate',function(){
      var t=video.currentTime;
      // Only normal forward playback counts: a jump of more than 2 seconds is a skip, not watching.
      if(!video.seeking&&(!video.paused||video.ended))credit(t);
      last=(video.paused&&!video.ended)||video.seeking?null:t;
      remember(false);
      if(!watched()&&video.duration&&t>=video.duration-0.2&&complete())finishWatch();
    });
    video.addEventListener('ended',function(){video.removeAttribute('data-playing');if(video.duration)credit(video.duration);last=null;remember(true);finishWatch();});
  }
  function lesson(r,l){var p=progress(l),retry=retryData(l,p),next=all().find(function(x){return x.grade===l.grade&&x.subject===l.subject&&x.order===l.order+1;}),prev=all().find(function(x){return x.grade===l.grade&&x.subject===l.subject&&x.order===l.order-1;}),unlock=!lessonVideos(l).length||p.videoWatched,body='<nav class="breadcrumbs">'+grades[l.grade]+' → '+subjects[l.subject]+' → '+esc(l.title)+'</nav><section class="lesson-header"><h1>'+esc(l.title)+'</h1><p>'+esc(l.shortDescription)+'</p><p>Objective: '+esc(l.objective||'')+' · '+durationLabel(l)+'</p><div class="tag-row">'+(l.teksTags||[]).map(function(t){return '<span class="pill">'+esc(t)+'</span>';}).join('')+'</div><b>'+p.completion+'% complete</b></section><div class="lesson-progress"><span>Video</span><span>Quiz</span><span>Key Points</span><span>Worksheet</span><span>Complete</span></div>';
    body+='<section class="lesson-step"><h2>1. Video</h2><div class="video-box">'+(lessonVideos(l).length?videoMarkup(l,p):'<div class="video-coming">Lesson Video Coming Soon</div>')+
      (l.video&&l.video.transcript?'<details><summary>Transcript and accessible text alternative</summary><p>'+esc(l.video.transcript)+'</p></details>':'')+'</div></section>';
    body+='<section class="lesson-step"><h2>2. Quiz</h2><div id="quiz-step">'+(!unlock?'<p>Watch at least 95% of each video through the end to unlock the quiz.</p>':p.quizSubmitted?'<p>Score: <b>'+(p.quizScore===null?'Not auto-scored':p.quizScore+'%')+'</b> · Attempts: '+p.quizAttempts+'</p><button class="btn" id="retry">'+((l.grade==='pre-k'||l.grade==='kindergarten'||l.grade==='grade-1'||l.grade==='grade-2'||l.grade==='grade-3'||l.grade==='grade-4'||l.grade==='grade-5'||l.grade==='grade-6'||l.grade==='grade-7'||l.grade==='grade-8')?(retry?'Retry incorrect questions':(p.quizPendingReview?'Completed — teacher review pending':'Restart Quiz')):'Retry incorrect questions')+'</button>':l.quizStatus!=='available'?'<p>Interactive Quiz Coming Soon</p>':'<button class="btn pri" id="start-quiz">Start Quiz</button>')+'</div></section>';
    var kpRich=window.XAKeyPoints&&XAKeyPoints.has(l);
    body+='<section class="lesson-step"><h2>3. Key Points</h2>'+(kpRich?(p.quizSubmitted?XAKeyPoints.render(l,{done:p.keyPointsOpened}):XAKeyPoints.renderLocked(l)):l.keyPoints&&l.keyPoints.length?(p.quizSubmitted?'<ul>'+l.keyPoints.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul><button class="btn" id="open-points">Open Key Points</button>':'<p>Submit the quiz to open Key Points.</p>'):'<p>Key Points are coming soon for this preserved Math resource.</p>')+'</section>';
    var iws=window.XAInteractiveWorksheet&&XAInteractiveWorksheet.supports(l);
    body+='<section class="lesson-step"><h2>4. Worksheet</h2>'+(l.worksheetStatus!=='available'?'<p>Worksheet Coming Soon</p>':(p.keyPointsOpened||!l.keyPoints.length?iws?'<div id="iws-root" class="iws"></div>':worksheetMarkup(l)+'<button class="btn" id="print-worksheet">Print</button> <button class="btn pri" id="worksheet-done">Mark Complete</button>':'<p>Open Key Points to unlock the worksheet.</p>'))+'</section>';
    var me=App.me&&App.me(),allowed=me&&(me.role==='teacher'||me.role==='parent');body+='<section class="lesson-step"><h2>Answer Key</h2>'+(iws?'<div id="iws-key"></div><div id="key-release"></div>':allowed?(l.answerKeyStatus==='available'?(l.answerKey?answerMarkup(l)+'<p class="pill warn">Teacher/Parent mode. Client-side role checks are not production-secure.</p>':'<p class="answer-key-protected">🔒 Answer keys require authenticated Teacher/Parent access in the full LMS.</p>'):'<p>Answer Key Coming Soon</p>'):l.answerKeyStatus==='available'&&!l.answerKey?'<p class="answer-key-protected">🔒 Answer keys require authenticated Teacher/Parent access in the full LMS.</p>':'<p>Answer key is available in permitted Teacher or Parent Mode only.</p>')+'</section><section class="lesson-step"><h2>5. Complete Lesson</h2><p>'+(p.lessonCompleted?'<span class="pill ok">? Lesson complete!</span>':'<button class="btn pri" id="complete-lesson" '+(p.worksheetCompleted&&p.keyPointsOpened&&p.quizSubmitted&&unlock?'':'disabled')+'>Complete Lesson</button>')+'</p></section><nav class="lesson-nav"><button class="btn" id="prev" '+(prev?'':'disabled')+'>Previous Lesson</button><button class="btn" id="subject">Back to Subject</button><button class="btn pri" id="next" '+(p.lessonCompleted&&next?'':'disabled')+'>Next Lesson</button></nav>';
    var out=shell(esc(l.title),body);setTimeout(function(){wireLesson(l,prev,next);},0);return out;}
  // Guided sequence: when a step finishes, remember the next step for this lesson; after the page re-renders,
  // bring the learner to it (scroll, focus, announce). Video complete opens the quiz automatically.
  function setNext(l,step){try{sessionStorage.setItem('xa.next.'+l.id,step);}catch(e){}}
  var lastLesson=null;
  var guided=null;   // the step just shown: re-applied if the page re-renders right after (e.g. when the quiz window closes)
  function guideNext(l){
    var entering=lastLesson!==l.id;
    lastLesson=l.id;
    setTimeout(function(){
      if(lastLesson!==l.id)return;
      if(entering&&!sessionStorage.getItem('xa.next.'+l.id)){
        var p=progress(l);
        var step=p.worksheetCompleted?'Complete':p.keyPointsOpened?'Worksheet':p.quizSubmitted?'Key Points':p.videoWatched?'Quiz':null;
        if(step){
          var h=Array.from(document.querySelectorAll('.lesson-step h2')).find(function(el){return el.textContent.includes(step);});
          if(h)h.scrollIntoView({block:'start'});
        }
      }
      showNext(l);
    },250);
  }
  function showNext(l){
    var key='xa.next.'+l.id,step=null;try{step=sessionStorage.getItem(key);}catch(e){}
    var again=!step&&guided&&guided.id===l.id&&Date.now()<guided.until;
    if(!step&&!again)return;
    // Other steps wait until the quiz window closes; the quiz step's own note may be shown while the quiz is open.
    if(document.querySelector('.front-page-quiz-root')&&(step||guided.step)!=='quiz')return setTimeout(function(){showNext(l);},600);
    if(step){try{sessionStorage.removeItem(key);}catch(e){}guided={id:l.id,step:step,until:Date.now()+(step==='quiz'?6000:2500)};}else step=guided.step;
    var steps=[].slice.call(document.querySelectorAll('#curriculum-body .lesson-step')),find=function(t){return steps.filter(function(x){var h=x.querySelector('h2');return h&&h.textContent.indexOf(t)>=0;})[0];};
    var sec=step==='quiz'?find('Quiz'):step==='kp'?find('Key Points'):step==='worksheet'?find('Worksheet'):step==='complete'?find('Complete'):null;
    if(!sec)return;
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,h=sec.querySelector('h2');
    if(!again||step!=='quiz')sec.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});
    if(h&&!(document.activeElement&&sec.contains(document.activeElement)&&document.activeElement!==document.body)){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}
    var note=sec.querySelector('.next-step-note')||document.createElement('p');note.className='next-step-note';note.setAttribute('role','status');
    note.textContent=step==='quiz'?'Great watching! The quiz is open now.':step==='kp'?'Quiz done! Next: Key Points.':step==='worksheet'?'Key Points done! Next: the worksheet.':progress(l).lessonCompleted?'Great work! This lesson is complete.':'Worksheet submitted. Select Complete Lesson to finish.';
    if(h&&!note.parentNode)h.insertAdjacentElement('afterend',note);
    if(step==='quiz'&&!again&&!progress(l).quizSubmitted&&document.querySelector('#start-quiz'))setTimeout(function(){if(lastLesson===l.id&&document.querySelector('#start-quiz')&&!document.querySelector('.front-page-quiz-root'))quiz(l);},900);
  }
  function wireLesson(l,prev,next){wire();
    document.getElementById('complete-lesson')?.addEventListener('click',function(){finish(l);App.render();});
    if(window.XARelease)window.XARelease.mount(l);
    lessonVideos(l).forEach(function(v,i){wireVideo(l,v,i);});document.querySelector('#open-points')?.addEventListener('click',function(){if(window.XAKeyPoints&&XAKeyPoints.has(l)&&!XAKeyPoints.ready(l))return;setNext(l,'worksheet');saveProgress(l,{keyPointsOpened:true});App.render();setTimeout(function(){var w=document.querySelector('#iws-root');if(w)w.scrollIntoView({block:'start'});},0);});document.querySelector('#worksheet-done')?.addEventListener('click',function(){setNext(l,'complete');saveProgress(l,{worksheetCompleted:true});App.render();});document.querySelector('#print-worksheet')?.addEventListener('click',function(){print();});if(window.XAKeyPoints)XAKeyPoints.wire(document.querySelector('#curriculum-body'),l);var iwsRoot=document.querySelector('#iws-root');if(iwsRoot)XAInteractiveWorksheet.mount({root:iwsRoot,keySlot:document.querySelector('#iws-key'),lesson:l,restoreCompletion:true,onRetry:function(){
      saveProgress(l,{worksheetCompleted:false,lessonCompleted:false});
      App.render();
    },me:App.me&&App.me(),onSubmitted:function(){if(!iwsRoot.isConnected)return;var p=progress(l);if(p.worksheetCompleted)return;setNext(l,'complete');saveProgress(l,{worksheetCompleted:true});App.render();}});document.querySelector('#subject')?.addEventListener('click',function(){go(url(l.grade,l.subject));});document.querySelector('#prev')?.addEventListener('click',function(){if(prev)go(url(prev.grade,prev.subject,'lesson-'+prev.order));});document.querySelector('#next')?.addEventListener('click',function(){if(next)go(url(next.grade,next.subject,'lesson-'+next.order));});document.querySelector('#start-quiz')?.addEventListener('click',function(){quiz(l);});document.querySelector('#retry')?.addEventListener('click',function(){quiz(l,true);});guideNext(l);}
  function quiz(l,wantRetry){
    if(lessonVideos(l).length&&!progress(l).videoWatched)return;
    var me=App.me&&App.me();
    if(l.grade==='pre-k'||l.grade==='kindergarten'||l.grade==='grade-1'||l.grade==='grade-2'||l.grade==='grade-3'||l.grade==='grade-4'||l.grade==='grade-5'||l.grade==='grade-6'||l.grade==='grade-7'||l.grade==='grade-8'){
      if(!window.PreKQuizAdapter||!PreKQuizAdapter.available(l)){var errorBox=document.querySelector('#quiz-step');if(errorBox)errorBox.textContent='Development error: the Interactive quiz adapter or quiz data is unavailable.';console.error('Interactive quiz adapter or data unavailable for '+l.id);return;}
      var savedAttempt=null;
      PreKQuizAdapter.open(l,me,null,function(res){if(!progress(l).quizSubmitted)setNext(l,'kp');var p=progress(l),incorrect=res.responses.filter(function(r){return r.correct===false;}).map(function(r){return r.id;});saveProgress(l,{quizSubmitted:true,quizScore:res.pct,quizBestScore:res.pct===null?(p.quizBestScore??null):Math.max(Number(p.quizBestScore)||0,Number(p.quizScore)||0,res.pct),quizPendingReview:res.pendingReview||0,quizAttempts:p.quizAttempts+(savedAttempt===res.run?0:1),quizResponses:res.responses,quizIncorrectQuestionIds:incorrect.length?incorrect:undefined});savedAttempt=res.run;},wantRetry?retryData(l,progress(l)):null);
      return;
    }
    if(l.legacyQuizId&&window.LegacyMathQuizAdapter&&LegacyMathQuizAdapter.available(l)){
      LegacyMathQuizAdapter.open(l,me,function(res){if(!progress(l).quizSubmitted)setNext(l,'kp');var p=progress(l);saveProgress(l,{quizSubmitted:true,quizScore:res.pct,quizAttempts:p.quizAttempts+1});});
      return;
    }
    if(window.SharedQuizAdapter&&SharedQuizAdapter.available(l)){
      SharedQuizAdapter.open(l,me,function(res){if(!progress(l).quizSubmitted)setNext(l,'kp');var p=progress(l);saveProgress(l,{quizSubmitted:true,quizScore:res.pct,quizAttempts:p.quizAttempts+1});});
      return;
    }
    var box=document.querySelector('#quiz-step');
    if(box)box.innerHTML='<div class="empty"><h3>Interactive Quiz Coming Soon</h3><p>This lesson does not have a published quiz yet.</p></div>';
  }
  function render(r,me){if(!r.slug)lastLesson=null;if(!me)return null;if(r.kind==='academic-hub'&&!r.subject)return hub(r);if(!r.subject)return shell(grades[r.grade],'<p>Select a subject.</p>');var l=r.slug&&all().find(function(x){return x.grade===r.grade&&x.subject===r.subject&&('lesson-'+x.order===r.slug||x.id===r.slug);});if(r.slug&&!l)return shell('Not found','<div class="empty"><h3>Lesson not found</h3><p>This grade, subject, or lesson is unavailable.</p></div>');return r.slug?lesson(r,l):subject(r);}
  window.XACurriculum={match:route,render:render,lessons:all,progress:progress,navigate:go,href:url,grades:grades,subjects:subjects,DEV:dev};window.addEventListener('popstate',function(){App.render();});
}());
