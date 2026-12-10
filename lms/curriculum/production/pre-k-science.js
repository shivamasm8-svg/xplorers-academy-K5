(function(){
  const source='https://tea.texas.gov/educators/early-childhood-education/2022-texas-pkg-comprehensive-guide.pdf',verifiedAt='2026-11-27';
  const standards=[
    ['PK4.VI.A.1','Physical Science','Child observes, investigates, describes, and discusses characteristics of common objects.'],
    ['PK4.VI.A.2','Physical Science','Child observes, investigates, describes, and discusses position and motion of objects.'],
    ['PK4.VI.A.3','Physical Science','Child uses simple scientific tools to learn about objects.'],
    ['PK4.VI.A.4','Physical Science','Child observes, investigates, describes, and discusses sources of energy including light, heat, and electricity.'],
    ['PK4.VI.B.1','Life Science','Child observes, investigates, describes, and discusses the characteristics of organisms.'],
    ['PK4.VI.B.2','Life Science','Child observes, describes, and discusses the life cycles of organisms.'],
    ['PK4.VI.B.3','Life Science','Child observes, investigates, describes, and discusses the relationship of organisms in their environments.'],
    ['PK4.VI.C.1','Earth and Space Science','Child observes, investigates, describes, and discusses earth materials, and their properties and uses.'],
    ['PK4.VI.C.2','Earth and Space Science','Child identifies, observes, describes, and discusses objects in the sky.'],
    ['PK4.VI.C.3','Earth and Space Science','Child observes and describes what happens during changes in the earth and sky.'],
    ['PK4.VI.C.4','Earth and Space Science','Child demonstrates an understanding of the importance of caring for our environment and our planet.']
  ].map((x,i)=>({id:'pre-k-science-standard-'+(i+1),code:x[0],grade:'pre-k',subject:'science',domain:x[1],officialDescription:x[2],sourceUrl:source,verificationStatus:'Verified',sourceStatus:'official-2022-texas-prekindergarten-guidelines',lastVerifiedAt:verifiedAt}));
  const standardId=code=>standards.find(s=>s.code===code).id;
  const videos=[
    {file:'exploring-with-our-senses.mp4',minutes:2},
    {file:'living-and-nonliving.mp4',minutes:2},
    {file:'what-plants-need.mp4',minutes:2},
    {file:'animals-and-their-needs.mp4',minutes:2},
    {file:'weather-watchers.mp4',minutes:2},
    {file:'seasons-change.mp4',minutes:2},
    {file:'day-and-night.mp4',minutes:2},
    {file:'sun-moon-and-stars.mp4',minutes:2},
    {file:'properties-of-objects.mp4',minutes:2},
    {file:'sort-objects-by-properties.mp4',minutes:2},
    {file:'pushes-pulls-and-movement.mp4',minutes:2},
    {file:'water-soil-and-rocks.mp4',minutes:2},
    {file:'natural-resources.mp4',minutes:2},
    {file:'caring-for-earth.mp4',minutes:2},
    {file:'science-investigations-and-safety.mp4',minutes:2}
  ];
  function q(id,n,c,p,choices,a,ex,h,media){return {id:id+'-q'+n,lessonId:id,guidelineIdentifiers:c,questionType:'mc',type:'mc',prompt:p,media:media||'',choices,options:choices,correctAnswer:a,answer:a,acceptableAnswers:[],explanation:ex,explain:ex,hint:h,difficulty:'foundational',points:1,requiresTeacherReview:false,accessibilityText:'Three answer choices for an orally administered Pre-K Science question about '+p.toLowerCase(),contentStatus:'draft',verificationStatus:'needs-review',reviewStatus:'pending'};}
  const rows=[
    ['Exploring With Our Senses','I can use my senses to notice and describe the world.','Physical Science',['PK4.VI.A.1'],['sense','a way our body learns about something'],['Our eyes help us see.','Our ears help us hear.','We can use more than one sense to observe.'],[
      ['Which sense helps you notice a bell ringing?',['👂 Hearing','👀 Seeing','👃 Smelling'],0,'Ears help us hear a ringing bell.','Think about the body part that notices sound.','🔔'],
      ['Which sense helps you notice a lemon scent?',['👃 Smelling','✋ Touching','👂 Hearing'],0,'Your nose helps you notice smells.','Think about what you use for a scent.','🍋'],
      ['Which sense helps you notice that ice is cold?',['✋ Touching','👀 Seeing','👂 Hearing'],0,'Touch can help you notice that ice feels cold.','Think about the sense that notices temperature.','🧊'],
      ['Which sense helps you look at a red ball?',['👀 Seeing','👃 Smelling','👅 Tasting'],0,'Eyes help you see the ball’s color.','Think about the body part used for looking.','🔴'],
      ['What is a good way to observe a leaf?',['Look at it and describe it','Throw it without looking','Hide it right away'],0,'Looking closely and describing the leaf is an observation.','Choose the action that helps you learn.','🍃']]],
    ['Living and Nonliving Things','I can tell about living and nonliving things.','Life Science',['PK4.VI.B.1','PK4.VI.B.3'],['living','something that is alive'],['Living things grow and need water, air, or food.','A rock is nonliving.','We can observe living things safely.'],[
      ['Which thing is living?',['🌱 Plant','🪨 Rock','🧸 Toy'],0,'A plant is living and grows.','Look for something that grows.','🌱'],
      ['Which thing is nonliving?',['🪨 Rock','🐶 Dog','🌳 Tree'],0,'A rock is nonliving.','Choose the thing that does not grow or need food.','🪨'],
      ['What does a living plant need?',['Water and light','A remote control','A pillow only'],0,'Plants need water and light to grow.','Think about what helps a plant grow.','☀️🌱'],
      ['Which is a safe way to observe a bug?',['Look gently without touching','Chase and squeeze it','Take it home without asking'],0,'Looking gently keeps the bug and child safe.','Choose the careful observation.','🐞'],
      ['Which pair has two living things?',['Bird and tree','Rock and cup','Shoe and spoon'],0,'A bird and a tree are both living things.','Find the pair that grows or needs care.','🐦🌳']]],
    ['What Plants Need','I can describe what plants need to grow.','Life Science',['PK4.VI.B.1','PK4.VI.C.1'],['need','something important for growth'],['Plants need water.','Plants use light and air.','Soil can help hold a plant’s roots.'],[
      ['What should we give a plant to help it grow?',['Water','A toy car','A shoe'],0,'Water is a need of a growing plant.','Choose what a plant can use.','💧🌱'],
      ['What helps a plant make food?',['Light','A loud song','A blanket'],0,'Plants use light as they grow.','Think about what comes from the Sun.','☀️'],
      ['Where can a plant’s roots grow?',['In soil','In a book','In a hat'],0,'Roots can grow in soil.','Choose the earth material that holds roots.','🌱🟤'],
      ['Which shows a plant growing?',['A seed becomes a sprout','A rock rolls','A cup tips'],0,'A seed changing into a sprout is plant growth.','Look for a change in a living plant.','🌰➡️🌱'],
      ['How can we care for a classroom plant?',['Water it as an adult directs','Pull off all its leaves','Leave it in a dark box'],0,'Following an adult’s watering direction helps care for a plant.','Choose the gentle, helpful action.','🪴']]],
    ['Animals and Their Needs','I can describe what animals need and how they live.','Life Science',['PK4.VI.B.1','PK4.VI.B.3'],['shelter','a safe place to live'],['Animals need water, air, and food.','Animals need safe places to live.','We observe animals without harming them.'],[
      ['What does a dog need to drink?',['Water','Sand','A crayon'],0,'Animals need water to live.','Choose the drink an animal needs.','🐶💧'],
      ['Which is a safe animal shelter?',['A bird nest','A puddle of paint','A lunch box'],0,'A nest can be a safe place for a bird.','Think about a place where an animal can live.','🐦🪺'],
      ['What should we do when watching a wild animal?',['Watch from a safe distance','Grab it','Chase it'],0,'A safe distance protects the animal and the observer.','Choose the gentle choice.','🦋'],
      ['Which animal lives in water?',['Fish','Cat','Rabbit'],0,'Fish live in water.','Think about where the animal moves and breathes.','🐟'],
      ['What do animals use air for?',['Breathing','Writing','Building a chair'],0,'Animals use air for breathing.','Choose what living animals do with air.','🐢']]],
    ['Weather Watchers','I can observe and describe the weather.','Earth and Space Science',['PK4.VI.C.3'],['weather','what the air and sky are like'],['We can observe clouds, wind, rain, and sunshine.','Weather can change.','A weather chart helps us record observations.'],[
      ['Which picture shows rain?',['🌧️ Rain','☀️ Sunshine','🌙 Night'],0,'Rain is water falling from clouds.','Look for drops falling from the sky.','🌧️'],
      ['What can wind move?',['Leaves','A mountain','The Sun'],0,'Wind can move light leaves.','Think about something light that can blow.','🍃'],
      ['What tool can help measure temperature?',['Thermometer','Spoon','Book'],0,'A thermometer helps measure temperature.','Choose the science tool.','🌡️'],
      ['What should we do to record today’s weather?',['Draw or mark what we observe','Guess and never look','Hide the chart'],0,'A drawing or mark can record an observation.','Choose the action that saves what you see.','📋'],
      ['Which sky looks cloudy?',['☁️ Clouds','⭐ Stars only','🌈 Rainbow only'],0,'Clouds make the sky look cloudy.','Look for the group of clouds.','☁️']]],
    ['Seasons Change','I can notice changes that happen in seasons.','Earth and Space Science',['PK4.VI.B.3','PK4.VI.C.3'],['season','a part of the year with weather patterns'],['Seasons can bring changes in weather.','Plants and animals may change with seasons.','We can observe seasonal changes.'],[
      ['Which change can happen in fall?',['Leaves change color','Snow melts every day','The Sun disappears forever'],0,'Some leaves change color in fall.','Choose the seasonal change that can be observed.','🍂'],
      ['Which clothing may help on a cold day?',['A warm coat','Swim goggles only','Sandals only'],0,'A warm coat helps keep a person comfortable in cold weather.','Think about clothing for cold air.','🧥'],
      ['What might we observe in spring?',['New plants growing','Every tree losing all leaves','No daylight'],0,'New plants may grow in spring.','Look for a sign of new growth.','🌼'],
      ['What can change from one season to another?',['Weather','A person’s name','A book’s letters'],0,'Weather can change across seasons.','Choose what we observe outside.','🌦️'],
      ['How can we learn about seasonal change?',['Observe and record it','Never look outside','Erase every observation'],0,'Careful observations and records help us notice change.','Choose the action of a scientist.','📝']]],
    ['Day and Night','I can describe things I notice in day and night.','Earth and Space Science',['PK4.VI.C.2','PK4.VI.C.3'],['day','the time when there is light'],['The sky can look different in day and night.','The Sun gives us daylight.','We can observe shadows and sky changes.'],[
      ['What do we often see in the sky during the day?',['Sun','Stars only','A pillow'],0,'We often see the Sun during the day.','Choose the bright sky object.','☀️'],
      ['What do we often see at night?',['Moon and stars','A lunch tray','A rainbow every night'],0,'The Moon and stars are often seen at night.','Think about the darker sky.','🌙⭐'],
      ['When can a shadow appear outside?',['When light shines on an object','Only inside a drawer','When there is no light'],0,'A shadow can appear when light shines on an object.','Think about light and an object together.','🌞🧍'],
      ['Which sky shows night?',['Dark sky with stars','Bright sky with Sun','Cloudy noon only'],0,'A dark sky with stars shows night.','Look for the night clues.','🌌'],
      ['What can we do to learn about day and night?',['Observe the sky at safe times','Look at the Sun directly','Never ask questions'],0,'Safe observations help us learn about sky changes.','Choose the safe science action.','👀🌤️']]],
    ['Sun, Moon, and Stars','I can identify common objects in the sky.','Earth and Space Science',['PK4.VI.C.2'],['sky','the space we see above us'],['The Sun is a bright object in the sky.','The Moon can look different on different nights.','Stars are bright points we may see at night.'],[
      ['Which object gives us daylight?',['Sun','Moon only','A rock'],0,'The Sun gives us daylight.','Choose the bright daytime object.','☀️'],
      ['Which object can look like a curved shape?',['Moon','Tree trunk','Shoe'],0,'The Moon can look like a curved shape.','Think about an object in the night sky.','🌙'],
      ['Which picture shows stars?',['⭐ Stars','🌱 Plant','🪨 Rocks'],0,'Stars are bright points in the sky.','Look for points of light above us.','⭐'],
      ['Where do we see the Sun, Moon, and stars?',['In the sky','Under a shoe','Inside a cup'],0,'The Sun, Moon, and stars are objects in the sky.','Choose their location.','🌌'],
      ['What is a safe way to observe the Sun?',['Use an adult-approved safe method','Look straight at it','Touch it'],0,'The Sun should only be observed with safe adult guidance.','Choose the safe choice.','☀️🕶️']]],
    ['Properties of Objects','I can describe what objects are like.','Physical Science',['PK4.VI.A.1'],['property','a way to describe an object'],['Objects can be hard or soft.','Objects can have different colors, shapes, and textures.','We can use our senses to compare objects.'],[
      ['Which object is soft?',['🧸 Stuffed toy','🪨 Rock','🧱 Brick'],0,'A stuffed toy is soft to touch.','Choose the object that feels soft.','🧸'],
      ['Which word describes a red apple?',['Color','Sound','Smell only'],0,'Red tells the color of the apple.','Choose the kind of property described by red.','🍎'],
      ['Which object is hard?',['🪨 Rock','🪶 Feather','🧽 Sponge'],0,'A rock is hard.','Choose the object that does not squish easily.','🪨'],
      ['What can you use to look closely at a small object?',['Magnifying glass','Blanket','Drum'],0,'A magnifying glass helps us see details.','Choose the science tool for looking closely.','🔍'],
      ['Which pair has the same shape?',['Two round balls','A ball and a book','A spoon and a square'],0,'Two round balls share a shape.','Look for the matching shape.','⚽⚪']]],
    ['Sort Objects by Properties','I can sort objects by how they are alike.','Physical Science',['PK4.VI.A.1'],['sort','put things into groups'],['We can sort by color, shape, size, or texture.','Objects in one group share a property.','We can explain why objects belong together.'],[
      ['Which objects belong in a soft group?',['🧸 Toy and 🧽 sponge','🪨 Rock and 🧱 brick','🥄 Spoon and 🪙 coin'],0,'A stuffed toy and sponge can both feel soft.','Choose the pair with the same property.','🧸🧽'],
      ['How could you sort these objects?',['By a property they share','By guessing a secret rule','By hiding them'],0,'Sorting uses a property that objects share.','Choose the science way to sort.','🔵🔴🟩'],
      ['Which group is sorted by color?',['Red things together','Big things together','Things that roll together'],0,'Red things together are sorted by color.','Listen for a color word.','🔴🍎'],
      ['Which group is sorted by shape?',['Round objects together','Blue objects together','Soft objects together'],0,'Round objects together are sorted by shape.','Listen for a shape word.','⚪🔵'],
      ['What should you do after sorting?',['Tell why the objects match','Mix them up without looking','Throw them away'],0,'Scientists explain the property used for a group.','Choose the action that shares your thinking.','🗂️']]],
    ['Pushes, Pulls, and Movement','I can describe how pushes and pulls move objects.','Physical Science',['PK4.VI.A.2'],['push','move something away'],['A push can move an object away.','A pull can bring an object closer.','Objects can move fast, slow, straight, or around.'],[
      ['What can make a toy car move away from you?',['A push','A nap','A picture'],0,'A push can move the car away.','Choose the action that moves something away.','🚗➡️'],
      ['What can bring a wagon closer?',['A pull','A cloud','A color'],0,'A pull can bring a wagon closer.','Choose the action that brings something toward you.','🛒⬅️'],
      ['Which object can roll?',['⚽ Ball','📖 Book standing still','🧸 Stuffed toy sitting'],0,'A ball can roll when it is pushed.','Choose the object with a round shape.','⚽'],
      ['What can change how a toy car moves?',['The surface it rolls on','Its name','A song title'],0,'A surface can affect how a car moves.','Think about what the wheels touch.','🚗🛣️'],
      ['What should you do in a movement investigation?',['Watch and describe what happens','Push people','Use unsafe tools'],0,'Watching and describing helps us learn safely.','Choose the careful science action.','👀🚗']]],
    ['Water, Soil, and Rocks','I can observe and describe water, soil, and rocks.','Earth and Space Science',['PK4.VI.C.1'],['earth material','a material found in nature'],['Water, soil, and rocks are earth materials.','Earth materials can look and feel different.','Plants can use soil and water to grow.'],[
      ['Which is an earth material?',['Rock','Plastic toy','Paper book'],0,'A rock is an earth material.','Choose something found in nature.','🪨'],
      ['What does water feel like when it is poured?',['Wet','Dry','Sharp'],0,'Water is wet.','Think about touching water safely.','💧'],
      ['What can soil help a plant do?',['Hold its roots','Make a toy','Sing a song'],0,'Soil can hold plant roots.','Choose the way soil helps plants.','🟤🌱'],
      ['Which object is rough?',['Rock','Glass of water','Smooth balloon'],0,'Many rocks feel rough.','Choose the object that may have a bumpy texture.','🪨'],
      ['How can we observe a rock safely?',['Look at it and use a magnifier','Put it in our mouth','Throw it at a friend'],0,'Looking carefully is a safe way to observe a rock.','Choose the safe observation.','🔍🪨']]],
    ['Natural Resources','I can name natural materials and ways people use them.','Earth and Space Science',['PK4.VI.C.1'],['resource','something useful'],['Nature gives us water, soil, wood, rocks, and air.','People use natural materials in many ways.','We should use resources carefully.'],[
      ['Which is a natural resource?',['Water','A plastic button','A toy train'],0,'Water comes from nature and is a natural resource.','Choose what comes from nature.','💧'],
      ['What can wood be used to make?',['A table','A cloud','A rainbow'],0,'Wood can be used to make tables.','Choose an object people can make from wood.','🪵🪑'],
      ['What can soil help us grow?',['Plants','Shoes','Toys'],0,'Soil can help plants grow.','Choose something that grows.','🟤🌱'],
      ['Why do people use rocks?',['For building or paths','To make sunlight','To breathe air'],0,'Rocks can be used for building or paths.','Choose a useful way to use rocks.','🪨🛤️'],
      ['How should we use water?',['Use only what we need','Leave every tap running','Pour it on books'],0,'Using only what we need helps conserve water.','Choose the careful action.','🚰']]],
    ['Caring for Earth','I can choose actions that care for Earth.','Earth and Space Science',['PK4.VI.C.4'],['care','help keep something safe and healthy'],['We can put trash in the right place.','We can save water and paper.','Caring for Earth helps people, plants, and animals.'],[
      ['Where should a piece of paper trash go?',['In a trash or recycling bin','On the ground','In a plant pot'],0,'The right bin keeps the space clean.','Choose the place for trash.','🗑️'],
      ['How can we save water while washing hands?',['Turn off the tap when not needed','Let it run forever','Use a whole bucket for one hand'],0,'Turning off the tap saves water.','Choose the action that uses less water.','🚰💧'],
      ['What can we do with clean paper that can be reused?',['Use the other side','Tear it into the air','Hide it outside'],0,'Using the other side helps save paper.','Choose the action that uses a resource carefully.','📄'],
      ['Why do we keep parks and school yards clean?',['To help living things and people','To make more trash','To hide plants'],0,'Clean places help people, plants, and animals.','Choose the caring reason.','🌳'],
      ['Which action cares for an animal?',['Watch gently and leave its home safe','Chase it','Take its nest'],0,'Gentle observation protects animals and their homes.','Choose the kind, safe action.','🐦🌿']]],
    ['Science Investigations and Safety','I can ask, observe, and investigate safely.','Physical Science',['PK4.VI.A.1','PK4.VI.A.3'],['investigate','look closely to learn'],['Scientists ask questions.','Scientists observe and describe what happens.','We use tools and materials safely with an adult.'],[
      ['What can a scientist do first?',['Ask a question','Guess without looking','Run away'],0,'A question helps begin an investigation.','Choose the action that starts learning.','❓🔍'],
      ['Which tool helps you look at a tiny detail?',['Magnifying glass','Fork','Shoe'],0,'A magnifying glass helps us see small details.','Choose the looking tool.','🔍'],
      ['What should you do before using a new tool?',['Listen to the adult’s directions','Put it in your mouth','Use it near someone’s face'],0,'Adult directions help us use tools safely.','Choose the safe first step.','👩‍🔬'],
      ['What is an observation?',['Something you notice with your senses','A made-up answer only','A toy name'],0,'An observation is something you notice or describe.','Choose what you notice while looking or feeling.','👀'],
      ['What should you do after an investigation?',['Tell or draw what happened','Hide all the materials','Forget the question'],0,'Sharing what happened helps communicate findings.','Choose the action that shows learning.','📝']]]
  ];
  const lessons=rows.map((r,i)=>{const id='pre-k-science-lesson-'+(i+1),prev=i?'pre-k-science-lesson-'+i:null,next=i<rows.length-1?'pre-k-science-lesson-'+(i+2):null,questions=r[6].map((x,n)=>q(id,n+1,r[3],x[0],x[1],x[2],x[4],x[5],x[6]));const worksheetQuestions=questions.map(x=>({prompt:x.prompt,answer:x.options[x.answer],explanation:x.explanation,acceptable:x.options[x.answer]}));const v=videos[i];return {id,grade:'pre-k',subject:'science',gradeName:'Pre-K',subjectName:'Science',displaySubject:'Science',order:i+1,lessonNumber:i+1,slug:'lesson-'+(i+1),title:r[0],shortDescription:r[1],description:r[1],objective:r[1],learningObjective:r[1],domain:r[2],strand:r[2],guidelineIdentifiers:r[3],standardIds:r[3].map(standardId),teksTags:r[3].map(x=>'Texas Prekindergarten Guideline '+x),standardsVersion:'2022 Texas Prekindergarten Guidelines',standardsSource:source,standardsVerifiedAt:verifiedAt,prerequisiteSkills:i?['Observe and describe familiar objects or living things']:['Curiosity and safe classroom participation'],prerequisiteLessonIds:prev?[prev]:[],previousLessonId:prev,nextLessonId:next,vocabulary:[r[4]],duration:v?v.minutes:undefined,estimatedDuration:v?v.minutes:18,estimatedDurationMinutes:v?v.minutes:18,contentStatus:'draft',verificationStatus:'needs-review',status:'Published',developmentOnly:false,videoStatus:v?'available':'coming-soon',video:v?{title:r[0],url:'/lms/videos/'+v.file,transcript:r[5].join(' '),captions:''}:{title:'Lesson Video Coming Soon',url:'',transcript:'Lesson Video Coming Soon. Continue with the quiz, Key Points, worksheet, and answer key.',captions:''},videoTranscript:v?r[5].join(' '):'Lesson Video Coming Soon. Continue with the quiz, Key Points, worksheet, and answer key.',keyPoints:r[5],remember:r[5][0],misconception:'Science ideas are learned by observing, asking questions, and checking evidence—not by guessing once.',quizStatus:'available',passingScore:80,quiz:{passingScore:80,questions},worksheetStatus:'available',worksheet:{version:'pre-k-science-v1',instructions:'Listen to each question with an adult. Point, circle, draw, or tell your answer.',questions:worksheetQuestions,accessibilityText:'Pre-K Science worksheet with five short, orally administered prompts and large response spaces.',printable:true,downloadable:false},answerKeyStatus:'available',answerKey:{answers:worksheetQuestions.map(x=>x.answer),explanations:worksheetQuestions.map(x=>x.explanation),acceptableAlternateResponses:worksheetQuestions.map(x=>x.acceptable),teacherNotes:'Teacher or parent may read prompts aloud. Use real objects or pictures when available. Review safety directions before investigations.',rubric:'1 = accurate age-appropriate response; 0 = not yet demonstrated.'},progressConfiguration:{videoRequired:false,quizRequired:true,keyPointsRequired:true,worksheetRequired:true},progressConfig:{videoRequired:false,quizRequired:true,keyPointsRequired:true,worksheetRequired:true}};});
  window.XA_PRODUCTION_STANDARDS=(window.XA_PRODUCTION_STANDARDS||[]).concat(standards);
  window.XA_PRODUCTION_LESSONS=(window.XA_PRODUCTION_LESSONS||[]).concat(lessons);
}());
