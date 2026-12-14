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
  const WS=[
 [
  [
   "Draw what you see",
   "draw",
   "Look out a window. Draw one thing your eyes see.",
   "Look slowly. Pick one thing you like."
  ],
  [
   "Tell a grown-up",
   "tell",
   "Sit very still for one minute and listen. Tell a grown-up two sounds you heard.",
   "Close your eyes to help you listen."
  ],
  [
   "Compare two objects",
   "tell",
   "Hold a sock and a spoon with a grown-up. Tell how they feel different.",
   "Is one soft? Is one smooth?"
  ],
  [
   "Draw and explain",
   "draw",
   "Draw something you can see and hear at the same time.",
   "Think of something that moves and makes a sound."
  ],
  [
   "Record a picture",
   "draw",
   "Draw your face. Show the parts you use to notice the world.",
   "Start with a big circle for your face."
  ]
 ],
 [
  [
   "Sort into groups",
   "draw",
   "Draw one living thing and one nonliving thing from your home or school.",
   "Living things grow. Nonliving things do not."
  ],
  [
   "Draw what you observed",
   "draw",
   "Look at a plant or a pet with a grown-up. Draw it.",
   "Look gently. Do not pull or squeeze."
  ],
  [
   "Compare two objects",
   "tell",
   "Pick a toy and a plant. Tell a grown-up one way they are different.",
   "Think about which one grows."
  ],
  [
   "Tell a grown-up",
   "tell",
   "Tell a grown-up what a living thing you know needs every day.",
   "Think about what you need every day too."
  ],
  [
   "Before and after",
   "draw",
   "Draw a seed. Then draw what it might look like after it grows.",
   "Make the second picture bigger than the first."
  ]
 ],
 [
  [
   "Draw and label",
   "draw",
   "Draw a plant. Show its roots, its stem, and its leaves.",
   "Roots go down into the soil."
  ],
  [
   "Predict what might happen",
   "draw",
   "A plant gets no water for many days. Draw what might happen to it.",
   "Think about how the leaves might look."
  ],
  [
   "Before and after",
   "draw",
   "With a grown-up, water a plant. Draw it today. Draw it again in three days.",
   "Look at the leaves each time."
  ],
  [
   "Tell a grown-up",
   "tell",
   "Walk around your home with a grown-up. Tell where a plant could get light.",
   "Look for a window."
  ],
  [
   "Explain with a drawing",
   "draw",
   "Draw a happy, growing plant and the things around it that help it.",
   "Think about what you give a plant to help it."
  ]
 ],
 [
  [
   "Draw and explain",
   "draw",
   "Draw an animal and a safe home where it could live.",
   "Think about where it sleeps at night."
  ],
  [
   "Tell a grown-up",
   "tell",
   "Tell a grown-up what a pet or a wild animal eats.",
   "Pick an animal you know well."
  ],
  [
   "Draw what you observed",
   "draw",
   "Watch a bird, a bug, or a pet from far away with a grown-up. Draw what it was doing.",
   "Stay still and quiet so you do not scare it."
  ],
  [
   "Compare two animals",
   "draw",
   "Draw two different animals. Tell a grown-up one way their homes are not the same.",
   "One might live in water, and one might live on land."
  ],
  [
   "Draw and explain",
   "draw",
   "Draw one way you can help an animal stay safe and well.",
   "Think about being gentle and giving it space."
  ]
 ],
 [
  [
   "Record an observation",
   "draw",
   "Look at the sky today. Draw the weather you see.",
   "Look up, then look at the ground and the trees."
  ],
  [
   "Before and after",
   "draw",
   "Draw the weather in the morning. Draw it again after lunch.",
   "Look out the same window both times."
  ],
  [
   "Tell a grown-up",
   "tell",
   "Tell a grown-up what you would wear outside today and why.",
   "Think about how warm or cold it feels."
  ],
  [
   "Predict what might happen",
   "tell",
   "Look at the clouds with a grown-up. Tell what the weather might do next.",
   "Dark clouds and strong wind can be clues."
  ],
  [
   "Draw what you observed",
   "draw",
   "With a grown-up, watch a tree or a flag outside. Draw how the wind moves it.",
   "Watch the leaves or the cloth for a little while."
  ]
 ],
 [
  [
   "Before and after",
   "draw",
   "Draw the same tree in two different seasons.",
   "Think about what the leaves look like."
  ],
  [
   "Tell a grown-up",
   "tell",
   "Tell a grown-up your favorite season and one thing that happens then.",
   "Think about weather, clothes, or plants."
  ],
  [
   "Compare two pictures",
   "draw",
   "Draw clothes for a hot day and clothes for a cold day.",
   "Make two pictures side by side."
  ],
  [
   "Record an observation",
   "draw",
   "Look out a window. Draw one sign of the season right now.",
   "Look at the trees, the sky, and what people wear."
  ],
  [
   "Predict what might happen",
   "draw",
   "Draw what an animal might do when the weather gets cold.",
   "Some animals sleep a lot, and some find a warm place."
  ]
 ],
 [
  [
   "Compare two pictures",
   "draw",
   "Draw the sky in the daytime. Then draw the sky at night.",
   "Make two boxes, one for each picture."
  ],
  [
   "Tell a grown-up",
   "tell",
   "Tell a grown-up one thing you do in the day and one thing you do at night.",
   "Think about breakfast and bedtime."
  ],
  [
   "Draw what you observed",
   "draw",
   "Stand outside with a grown-up on a sunny day. Draw your shadow. Do not look at the Sun.",
   "Look on the ground near your feet."
  ],
  [
   "Record an observation",
   "draw",
   "At bedtime, look out a window with a grown-up. Draw what you see in the sky.",
   "Look for the Moon, clouds, or lights."
  ],
  [
   "Explain with a drawing",
   "draw",
   "Draw what helps you see when it is dark inside your home.",
   "Think about what you switch on at home."
  ]
 ],
 [
  [
   "Before and after",
   "draw",
   "Draw the Moon on one night. Draw it again a few nights later.",
   "Look with a grown-up. Never look straight at the Sun."
  ],
  [
   "Tell a grown-up",
   "tell",
   "Tell a grown-up where you saw the Moon. Was it high or low?",
   "Point to the place in the sky."
  ],
  [
   "Sort into groups",
   "draw",
   "Draw things you can see in the daytime sky and things you can see in the night sky.",
   "Make two groups on your paper."
  ],
  [
   "Draw and explain",
   "draw",
   "Draw a safe way to play outside on a very sunny day.",
   "Think about shade, hats, and water."
  ],
  [
   "Record an observation",
   "draw",
   "Look at the night sky with a grown-up. Draw the stars you can see.",
   "Count slowly, one at a time."
  ]
 ],
 [
  [
   "Compare two objects",
   "draw",
   "Find something hard and something soft. Draw them both.",
   "Press gently to check."
  ],
  [
   "Tell a grown-up",
   "tell",
   "Pick a toy. Tell a grown-up its color, its shape, and how it feels.",
   "Use your eyes and your fingers."
  ],
  [
   "Record an observation",
   "draw",
   "With a grown-up, put paper over something bumpy and rub a crayon on top. Draw what you see.",
   "Press softly and move the crayon back and forth."
  ],
  [
   "Sort into groups",
   "draw",
   "Draw two objects that have the same shape.",
   "Look for round things or box shapes."
  ],
  [
   "Draw and explain",
   "draw",
   "Pick a safe object. Draw it, then tell a grown-up two ways to describe it.",
   "How does it look? How does it feel?"
  ]
 ],
 [
  [
   "Sort into groups",
   "draw",
   "Gather some toys. Sort them into two groups. Draw your groups.",
   "You could sort by size or by shape."
  ],
  [
   "Tell a grown-up",
   "tell",
   "Tell a grown-up why the things in one of your groups belong together.",
   "What is the same about them?"
  ],
  [
   "Compare two groups",
   "draw",
   "Draw a group of soft things and a group of hard things.",
   "Draw two big circles, one for each group."
  ],
  [
   "Sort a new way",
   "draw",
   "Sort the same toys a new way. Draw your new groups.",
   "Try a different rule this time."
  ],
  [
   "Draw and explain",
   "draw",
   "Draw three things that go together and one that does not. Tell a grown-up why.",
   "Pick one way three of them are alike."
  ]
 ],
 [
  [
   "Draw and explain",
   "draw",
   "Draw yourself pushing something.",
   "Think about a door, a swing, or a cart."
  ],
  [
   "Try and tell",
   "tell",
   "With a grown-up, tie a soft toy to a string and pull it across the floor. Tell what happened.",
   "Pull slowly and watch where the toy goes."
  ],
  [
   "Compare two tries",
   "tell",
   "With a grown-up, roll a ball gently, then a little harder. Tell how it moved each time.",
   "Watch how far it goes."
  ],
  [
   "Predict what might happen",
   "tell",
   "Will a toy car roll farther on a rug or on a smooth floor? Tell your guess, then try it with a grown-up.",
   "Make your guess before you try."
  ],
  [
   "Draw the path",
   "draw",
   "Draw a ball that rolls straight. Then draw a ball that rolls around in a curve.",
   "Use lines and arrows to show where it goes."
  ]
 ],
 [
  [
   "Draw what you observed",
   "draw",
   "With a grown-up, look at some soil, a rock, and a cup of water. Draw each one.",
   "Look closely. Wash your hands after."
  ],
  [
   "Compare two objects",
   "tell",
   "Tell a grown-up how a rock and some soil feel different.",
   "Use words like rough, smooth, crumbly, or hard."
  ],
  [
   "Before and after",
   "draw",
   "With a grown-up, pour a little water on some soil. Draw it before and after.",
   "Watch where the water goes."
  ],
  [
   "Sort into groups",
   "draw",
   "Draw rocks lined up from small to big.",
   "Start with the smallest one."
  ],
  [
   "Explain with a drawing",
   "draw",
   "Draw a plant in soil. Show where the water goes after it rains.",
   "Draw the roots under the ground."
  ]
 ],
 [
  [
   "Find and draw",
   "draw",
   "Look around your home. Draw something made from wood.",
   "Look at tables, chairs, or toys."
  ],
  [
   "Tell a grown-up",
   "tell",
   "Tell a grown-up two ways your family uses water.",
   "Think about the kitchen and the bathroom."
  ],
  [
   "Sort into groups",
   "draw",
   "Draw things that come from nature and things that people make.",
   "Did it grow, or come from the ground?"
  ],
  [
   "Draw and explain",
   "draw",
   "Draw one way to use water carefully at home.",
   "Think about the sink when you brush your teeth."
  ],
  [
   "Find and draw",
   "draw",
   "Draw a place where people use rocks or stones.",
   "Look at paths, walls, or gardens."
  ]
 ],
 [
  [
   "Draw what you observed",
   "draw",
   "Draw the place where trash goes at your school or home.",
   "Look for the bins."
  ],
  [
   "Draw and explain",
   "draw",
   "Draw a new way to use an old box or jar.",
   "Could it hold toys or grow a seed?"
  ],
  [
   "Tell a grown-up",
   "tell",
   "Tell a grown-up one way you can save paper.",
   "Think about drawing on both sides."
  ],
  [
   "Draw and explain",
   "draw",
   "Draw a clean park with people, plants, and animals enjoying it.",
   "Show what makes it clean and safe."
  ],
  [
   "Draw and explain",
   "draw",
   "Draw one way to help an animal that lives outside.",
   "Think about bird water or a clean pond."
  ]
 ],
 [
  [
   "Tell a grown-up",
   "tell",
   "Go outside with a grown-up. Tell one question you wonder about.",
   "Start with the words, I wonder."
  ],
  [
   "Draw and explain",
   "draw",
   "Draw a tool that helps you look closely. Draw what you would look at with it.",
   "Think about something that makes small things look bigger."
  ],
  [
   "Match safe steps",
   "draw",
   "Draw two things you do to stay safe before you use a science tool.",
   "Think about asking a grown-up first."
  ],
  [
   "Draw what you observed",
   "draw",
   "With a grown-up, look very closely at a leaf. Draw what you notice.",
   "Look at the lines and the edges."
  ],
  [
   "Explain with a drawing",
   "draw",
   "Draw something you found out today. Tell a grown-up about it.",
   "Show the most important part."
  ]
 ]
];
  const lessons=rows.map((r,i)=>{const id='pre-k-science-lesson-'+(i+1),prev=i?'pre-k-science-lesson-'+i:null,next=i<rows.length-1?'pre-k-science-lesson-'+(i+2):null,questions=r[6].map((x,n)=>q(id,n+1,r[3],x[0],x[1],x[2],x[4],x[5],x[6]));const worksheetQuestions=WS[i].map((w,n)=>({id:id+'-ws'+(n+1),activityType:w[0],responseMode:w[1],prompt:w[2],hint:w[3],requiresTeacherReview:true,teacherGuidance:'Review the observation with the learner.'}));const v=videos[i];return {id,grade:'pre-k',subject:'science',gradeName:'Pre-K',subjectName:'Science',displaySubject:'Science',order:i+1,lessonNumber:i+1,slug:'lesson-'+(i+1),title:r[0],shortDescription:r[1],description:r[1],objective:r[1],learningObjective:r[1],domain:r[2],strand:r[2],guidelineIdentifiers:r[3],standardIds:r[3].map(standardId),teksTags:r[3].map(x=>'Texas Prekindergarten Guideline '+x),standardsVersion:'2022 Texas Prekindergarten Guidelines',standardsSource:source,standardsVerifiedAt:verifiedAt,prerequisiteSkills:i?['Observe and describe familiar objects or living things']:['Curiosity and safe classroom participation'],prerequisiteLessonIds:prev?[prev]:[],previousLessonId:prev,nextLessonId:next,vocabulary:[r[4]],duration:v?v.minutes:undefined,estimatedDuration:v?v.minutes:18,estimatedDurationMinutes:v?v.minutes:18,contentStatus:'draft',verificationStatus:'needs-review',status:'Published',developmentOnly:false,videoStatus:v?'available':'coming-soon',video:v?{title:r[0],url:'/lms/videos/'+v.file,transcript:r[5].join(' '),captions:''}:{title:'Lesson Video Coming Soon',url:'',transcript:'Lesson Video Coming Soon. Continue with the quiz, Key Points, worksheet, and answer key.',captions:''},videoTranscript:v?r[5].join(' '):'Lesson Video Coming Soon. Continue with the quiz, Key Points, worksheet, and answer key.',keyPoints:r[5],remember:r[5][0],misconception:'Science ideas are learned by observing, asking questions, and checking evidence—not by guessing once.',quizStatus:'available',passingScore:80,quiz:{passingScore:80,questions},worksheetStatus:'available',worksheet:{version:'pre-k-science-v2',previousVersion:'pre-k-science-v1',contentStatus:'draft',verificationStatus:'needs-review',instructions:'Do each activity with a grown-up. Draw what you notice, or tell a grown-up.',questions:worksheetQuestions,accessibilityText:'Pre-K Science worksheet with five read-aloud observation activities; children draw or tell, and a teacher reviews the work.',printable:true,downloadable:false},answerKeyStatus:'available',answerKey:{lookFors:worksheetQuestions.map(x=>x.teacherGuidance),teacherNotes:'Teacher or parent may read prompts aloud. Use real objects or pictures when available. Review safety directions before investigations. These activities have many good responses; there is no single correct answer.',rubric:'Teacher review: notice what the child observed, drew, or said. No numerical score.'},progressConfiguration:{videoRequired:false,quizRequired:true,keyPointsRequired:true,worksheetRequired:true},progressConfig:{videoRequired:false,quizRequired:true,keyPointsRequired:true,worksheetRequired:true}};});
  window.XA_PRODUCTION_STANDARDS=(window.XA_PRODUCTION_STANDARDS||[]).concat(standards);
  window.XA_PRODUCTION_LESSONS=(window.XA_PRODUCTION_LESSONS||[]).concat(lessons);
}());
