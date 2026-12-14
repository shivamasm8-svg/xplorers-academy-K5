/* Key Points decks for Grade 2 Science Lessons 1–10 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word (lms/curriculum/production/grade-2-science.js).
   The published Grade 2 key points are the same three statements in every lesson, so each card's text, model and
   activity apply that statement to the lesson's own Grade 2 TEKS, objective, misconception and safety notes.
   Every picture has a word label. Grade 2 decks finish only after every card's activity and the check.
   Safety: hands-on and home activities are done with an adult; no heat, sharp tools, tasting or looking at the Sun. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var tf = ['true', 'false'];
  var REVIEW = 'Grade 2 Science: card titles are the lesson’s key points (the same three in every lesson); examples and activities are new, follow the lesson’s TEKS, and need academic review.';
  // The three published key points, identical in all ten Grade 2 Science lessons.
  var KP = ['Science ideas are supported by observations, measurements, models, and evidence.',
    'Safe investigations use appropriate tools and adult guidance.',
    'Patterns, systems, and cause and effect help explain the natural world.'];
  function deck(title, intro, cards, check, vocab, mistake, remember, home) {
    return {level: 'g2', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: cards.map(function (c, i) { return {icon: c[0], title: KP[i], text: c[1], demo: c[2], tryIt: c[3]}; }),
      check: check, vocabulary: vocab, mistake: mistake, remember: remember, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-2-science-lesson-1': deck('Investigate Safely and Use Evidence', 'I can ask a question, investigate safely, and use evidence.', [
        ['🔍', 'Evidence is what you observe or measure. A guess is not evidence.', {type: 'scene', items: [o('observe: the leaf is green', '🍃'), o('measure: the leaf is 6 cm long', '📏'), o('guess: maybe it is old', '🤷')], result: 'Observations and measurements are evidence. A guess is not.'},
          choose('Which one is evidence?', [o('The cup holds 2 scoops of sand.', '🥄'), o('I think the cup is pretty.', '💭')], 0, 'Counting scoops is a measurement, so it is evidence.')],
        ['🥽', 'Pick the right tool. Follow an adult’s directions every time.', {type: 'steps', steps: ['Ask an adult first', 'Put on goggles if told', 'Use the right tool', 'Clean up and wash hands'], result: 'Safe scientists follow steps and use the right tools.'},
          select('Tap every tool that helps you observe or measure.', [ok('hand lens', '🔍'), ok('ruler', '📏'), ok('thermometer', '🌡️'), o('candy', '🍬')], 'A hand lens, a ruler and a thermometer help scientists.')],
        ['🔁', 'Ask a question and test it. The test can show cause and effect.', {type: 'steps', steps: ['Ask: does the floor change the bounce?', 'Test: drop a ball on tile and on carpet', 'Observe: it bounces higher on tile', 'Explain: the floor caused the change'], result: 'A fair test shows what caused a change.'},
          sequence('Put the investigation steps in order.', [o('Ask a question', '❓'), o('Plan and test safely', '🧪'), o('Record what happened', '📝'), o('Share the evidence', '🗣️')], 'Ask, test, record, share!')]
      ], [{q: 'A guess is the same as evidence.', options: tf, answer: 1}, {q: 'What is evidence?', options: ['an observation or measurement that supports an explanation', 'a wish about what might happen'], answer: 0}],
      [['evidence', 'an observation or measurement that supports an explanation', '🔍'], ['investigate', 'find out by observing and testing safely', '🧪'], ['tool', 'something that helps you observe or measure', '📏']],
      {text: 'A guess is evidence.', fix: 'Evidence comes from what you observe or measure.'}, 'Ask, plan safely, observe, record, explain, and check the evidence.',
      'With an adult, drop a ball on two kinds of floor. Watch which bounce is higher and say why.'),

    'grade-2-science-lesson-2': deck('Models, Data, and Design', 'I can analyze data, use models, and evaluate a design.', [
        ['🧩', 'A model helps us study an idea. It is not exactly like the real thing.', {type: 'scene', items: [o('model: paper bridge', '🌉'), o('real: steel bridge', '🏗️'), o('limit: the model is tiny', '📐')], result: 'Models are useful, but they have limits.'},
          choose('A globe is a model of Earth. What is one limit?', [o('it is much smaller than Earth', '🌍'), o('it shows land and water', '🗺️')], 0, 'A globe is much smaller than the real Earth.')],
        ['🛠️', 'Build prototypes with safe materials. An adult does any cutting.', {type: 'steps', steps: ['Choose safe materials: paper, tape, blocks', 'An adult cuts anything', 'Build the prototype', 'Test it and record'], result: 'Safe building uses safe materials and adult help.'},
          choose('Your bridge needs a paper strip cut. What should you do?', [o('ask an adult to cut it', '🧑‍🏫'), o('use a sharp knife yourself', '🔪')], 0, 'An adult does the cutting.')],
        ['📊', 'Graphs show data. Look for the pattern in the bars.', {type: 'chart', kind: 'bar', rows: [['Day 1 (cm)', 3], ['Day 5 (cm)', 5], ['Day 10 (cm)', 8]], result: 'The bean plant grew taller over time: 3, then 5, then 8 centimeters.'},
          choose('The bean plant graph shows 3, 5 and 8 cm. When was it tallest?', [o('Day 10', '📅'), o('Day 1', '📅')], 0, 'Day 10, at 8 centimeters.')]
      ], [{q: 'A model is exactly the same as the real object.', options: tf, answer: 1}, {q: 'What is a prototype?', options: ['a first model of a design that you can test', 'the last page of a book'], answer: 0}],
      [['model', 'a representation used to explain or test an idea', '🧩'], ['data', 'facts and measurements we collect', '📊'], ['prototype', 'a first model of a design that you can test', '🛠️']],
      {text: 'A model is exactly the same as the real object.', fix: 'A model shows some parts of the real thing, but it has limits.'}, 'Record data, look for patterns, and tell what a model can and cannot show.',
      'With an adult, build a paper bridge between two books. Count how many coins it holds before it bends.'),

    'grade-2-science-lesson-3': deck('Science, Society, and Patterns', 'I can connect science, innovation, patterns, and systems.', [
        ['🗣️', 'A good explanation uses evidence. Share it clearly and listen to others.', {type: 'steps', steps: ['Claim: Towel A soaks up more water', 'Evidence: 8 spoons for A, 3 spoons for B', 'Share it clearly', 'Listen to a classmate'], result: 'Explanations use evidence, and good scientists listen.'},
          choose('Which explanation uses evidence?', [o('The sponge held 5 spoons of water, so it soaks well.', '🧽'), o('The sponge is blue, so it is the best.', '💙')], 0, 'The spoon count is evidence.')],
        ['✅', 'Test a design with an adult. Check it against the criteria.', {type: 'scene', items: [o('criterion: keeps food cold', '❄️'), o('criterion: easy to carry', '🎒'), o('test: with an adult', '🧑‍🏫')], result: 'Criteria tell us if a design works.'},
          choose('A paper boat must float and hold 10 pennies. It floats with 12 pennies. Does it meet the criteria?', [o('yes', '✅'), o('no', '❌')], 0, 'It floats and holds more than 10, so it meets them.')],
        ['💡', 'Problems cause people to invent solutions. Inventions help society.', {type: 'scene', items: [o('problem: blurry eyes → eyeglasses', '👓'), o('problem: food spoils → refrigerator', '🧊'), o('problem: bumped heads → bike helmet', '⛑️')], result: 'Each invention solves a problem.'},
          select('Tap every invention that helps keep people safe.', [ok('bike helmet', '⛑️'), ok('seat belt', '🚗'), o('a cloud', '☁️')], 'A helmet and a seat belt keep people safe.')]
      ], [{q: 'Talking over a classmate is respectful listening.', options: tf, answer: 1}, {q: 'What are criteria?', options: ['the things a design must do to work well', 'the colors of a design'], answer: 0}],
      [['criteria', 'what a design must do to be successful', '✅'], ['explanation', 'telling how or why, using evidence', '🗣️'], ['innovation', 'a new idea or invention that helps people', '💡']],
      {text: 'A guess is evidence.', fix: 'An explanation needs evidence, like data you measured.'}, 'Use evidence, check the criteria, share clearly, and listen respectfully.',
      'With an adult, find one invention at home. Talk about the problem it solves.'),

    'grade-2-science-lesson-4': deck('Matter and Its Properties', 'I can classify matter and explain how processes change materials.', [
        ['📏', 'Measure objects to describe them. Size and amount are evidence.', {type: 'chart', kind: 'bar', rows: [['pencil (cm)', 15], ['crayon (cm)', 9], ['eraser (cm)', 5]], result: 'The pencil is the longest: 15 centimeters.'},
          choose('Which object is the shortest?', [o('eraser', '🧽'), o('pencil', '✏️')], 0, 'The eraser is only 5 centimeters.')],
        ['👩‍🔬', 'Scientists and engineers use tools safely. They follow safety rules, just like you.', {type: 'scene', items: [o('scientist: studies rocks with a hand lens', '🔍'), o('engineer: designs a bridge', '🌉'), o('safety: goggles on', '🥽')], result: 'STEM workers use tools safely.'},
          choose('Who designs solutions, like bridges and machines?', [o('an engineer', '👷'), o('a weather report', '📻')], 0, 'Engineers design solutions.')],
        ['🔁', 'Patterns, causes, and parts explain how matter behaves.', {type: 'steps', steps: ['Pattern: metal spoons feel cool', 'Cause: very cold night air', 'Effect: the puddle froze', 'System: a pencil has wood, lead, and an eraser'], result: 'Patterns, cause and effect, and systems explain matter.'},
          choose('A puddle froze overnight. What caused it?', [o('very cold air', '🥶'), o('a loud noise', '📢')], 0, 'Cold air froze the water.')]
      ], [{q: 'An engineer never builds or designs anything.', options: tf, answer: 1}, {q: 'What is a system?', options: ['a whole made of parts that work together', 'one part all by itself'], answer: 0}],
      [['pattern', 'something that repeats in a way you can notice', '🔁'], ['cause and effect', 'what happens and why it happens', '➡️'], ['system', 'a whole made of parts that interact', '⚙️']],
      {text: 'A guess is evidence.', fix: 'Measure the object. The numbers you measure are evidence.'}, 'Measure, look for patterns, find causes, and name the parts.',
      'With an adult, measure three spoons with a ruler. Put them in order from shortest to longest.'),

    'grade-2-science-lesson-5': deck('Forces, Magnets, and Motion', 'I can describe forces and investigate changes in motion.', [
        ['🧱', 'Describe matter by texture, flexibility, temperature, and solid or liquid.', {type: 'scene', items: [o('rough: sandpaper', '🟫'), o('flexible: rubber band', '➰'), o('cold: ice cube', '🧊'), o('liquid: water', '💧')], result: 'Observed properties are evidence for sorting matter.'},
          choose('Which object is flexible?', [o('a rubber band', '➰'), o('a brick', '🧱')], 0, 'A rubber band bends without breaking.')],
        ['✂️', 'Folding, sanding, cutting and freezing change materials. An adult does any cutting.', {type: 'steps', steps: ['Fold paper: its shape changes', 'Sand wood: it feels smoother', 'Adult cuts paper: pieces get smaller', 'Freeze water: it becomes solid'], result: 'Processes change properties. Adults handle sharp tools.'},
          choose('Who should cut the cardboard?', [o('an adult', '🧑‍🏫'), o('you, with a sharp knife', '🔪')], 0, 'An adult does the cutting.')],
        ['➡️', 'A push or pull causes motion to change. Round wheels help things roll.', {type: 'scene', items: [o('push: the ball rolls away', 'arrow:push'), o('pull: the wagon comes closer', 'arrow:pull'), o('round wheels roll easily', '🛞')], result: 'Forces change motion, and shape helps things move.'},
          choose('A ball sits still. What will start it rolling?', [o('a push', 'arrow:push'), o('nothing at all', '⏸️')], 0, 'A push starts the motion.')]
      ], [{q: 'Folding paper changes its shape.', options: tf, answer: 0}, {q: 'What does flexible mean?', options: ['able to bend without breaking', 'very hot'], answer: 0}],
      [['texture', 'how something feels when you touch it', '🖐️'], ['flexible', 'able to bend without breaking', '➰'], ['force', 'a push or a pull', '➡️']],
      {text: 'A guess about a material is evidence.', fix: 'Look, touch and bend safely. Your observations are the evidence.'}, 'Observe properties, notice changes, and name the force.',
      'With an adult, sort five safe objects from home into flexible and not flexible.'),

    'grade-2-science-lesson-6': deck('Sound and Communication', 'I can explain vibration, sound levels, and a communication device.', [
        ['🎵', 'Sound is made when matter vibrates. You can feel and see vibrations.', {type: 'steps', steps: ['Pluck a rubber band', 'It vibrates back and forth', 'You hear a sound', 'It stops, and the sound stops'], result: 'Vibrating matter makes sound.'},
          choose('Hum and gently touch your throat. What do you feel?', [o('vibrations', '〰️'), o('nothing moving', '⏸️')], 0, 'Your throat vibrates when you hum.')],
        ['🔊', 'Keep sounds at safe levels. Cover your ears near very loud sounds.', {type: 'chart', kind: 'bar', rows: [['whisper', 1], ['talking', 3], ['fire alarm', 5]], result: 'Sound levels go from soft to loud. Loud alarms warn us.'},
          choose('Why is a fire alarm loud?', [o('so everyone hears the warning', '🚨'), o('so it can play music', '🎶')], 0, 'A loud alarm warns everyone.')],
        ['🧲', 'Forces cause motion. Magnets pull some metals, and gravity pulls things down.', {type: 'scene', items: [o('magnet: pulls a paper clip', '🧲'), o('gravity: pulls a ball down', '⬇️'), o('strong push: rolls farther', 'arrow:push')], result: 'Forces change how things move.'},
          select('Tap every object a magnet will pull.', [ok('steel paper clip', '📎'), ok('steel bottle cap', '⚙️'), o('wooden block', '🪵'), o('plastic cup', '🥤')], 'Magnets pull steel objects.')]
      ], [{q: 'Sound is made by vibrating matter.', options: tf, answer: 0}, {q: 'What does vibrate mean?', options: ['move back and forth quickly', 'stay perfectly still'], answer: 0}],
      [['vibrate', 'move back and forth quickly', '〰️'], ['volume', 'how loud or soft a sound is', '🔊'], ['magnet', 'an object that pulls some metals', '🧲']],
      {text: 'A model is exactly the same as the real object.', fix: 'A cup telephone models a real phone, but it only works along a short string.'}, 'Vibrations make sound, choose safe sound levels, and forces change motion.',
      'With an adult, stretch a rubber band around an open box. Pluck it gently and watch it vibrate.'),

    'grade-2-science-lesson-7': deck('Sun, Moon, and Sky Tools', 'I can model the Sun-Moon relationship and compare sky observations.', [
        ['☀️', 'The Sun is a star that makes its own light. The Moon reflects sunlight.', {type: 'scene', items: [o('Sun: a star that makes light', '☀️'), o('Moon: reflects sunlight', '🌕'), o('model: flashlight and ball', '🔦')], result: 'In the model, the flashlight is the Sun and the ball is the Moon.'},
          choose('Where does moonlight come from?', [o('sunlight bouncing off the Moon', '☀️'), o('the Moon makes its own light', '🌕')], 0, 'The Moon reflects sunlight.')],
        ['🔭', 'Use binoculars or a telescope at night with an adult. Never look at the Sun.', {type: 'scene', items: [o('eyes only: a few stars', '👀'), o('telescope: Moon craters', '🔭'), o('never: look at the Sun', '🚫')], result: 'Tools show more in the night sky. Never look at the Sun.'},
          choose('Which is the safe choice?', [o('look at the Moon with an adult and binoculars', '🌙'), o('look at the Sun through binoculars', '☀️')], 0, 'Only look at the night sky, with an adult.')],
        ['🌧️', 'Weather data show patterns. Wind and water also move soil and rocks.', {type: 'chart', kind: 'bar', rows: [['Monday rain (mm)', 1], ['Tuesday rain (mm)', 12], ['Wednesday rain (mm)', 4]], result: 'Tuesday had the most rain: 12 millimeters.'},
          choose('Which day had the most rain?', [o('Tuesday', '🌧️'), o('Monday', '🌤️')], 0, 'Tuesday had 12 millimeters.')]
      ], [{q: 'The Moon makes its own light.', options: tf, answer: 1}, {q: 'Which tool measures how much rain fell?', options: ['a rain gauge', 'a hand lens'], answer: 0}],
      [['star', 'a huge ball of hot gas that makes its own light', '⭐'], ['reflect', 'bounce light off a surface', '🌕'], ['rain gauge', 'a tool that measures how much rain fell', '🌧️']],
      {text: 'A model is exactly the same as the real object.', fix: 'The flashlight-and-ball model shows how the Moon gets light, but the real Sun is far bigger.'}, 'The Sun makes light, the Moon reflects it, and tools help us observe safely.',
      'With an adult, look at the Moon at night for a week and draw its shape each time. Never look at the Sun.'),

    'grade-2-science-lesson-8': deck('Weather, Soil, and Severe Weather', 'I can analyze soil movement, weather data, and severe weather.', [
        ['🌧️', 'Rainfall data help explain where plants and animals live.', {type: 'chart', kind: 'bar', rows: [['rainforest (cm)', 250], ['grassland (cm)', 75], ['desert (cm)', 20]], result: 'The rainforest gets the most rain, so many plants grow there.'},
          choose('A cactus stores water. Which place gets very little rain?', [o('desert', '🌵'), o('rainforest', '🌴')], 0, 'The desert gets very little rain.')],
        ['⛈️', 'Severe weather can be dangerous. Follow an adult’s safety plan.', {type: 'scene', items: [o('thunderstorm: go indoors', '⛈️'), o('tornado: go to an inside room', '🌪️'), o('flood: stay away from deep water', '🌊')], result: 'Know the safe action for each kind of severe weather.'},
          choose('You hear thunder at the park. What should you do?', [o('go indoors with an adult', '🏠'), o('stand under a tall tree', '🌳')], 0, 'Go indoors when you hear thunder.')],
        ['♻️', 'Natural resources come from nature. Recycling cuts down on trash.', {type: 'scene', items: [o('natural: wood from trees', '🌳'), o('manmade: paper made from wood', '📄'), o('choice: recycle the paper', '♻️')], result: 'Using resources wisely protects the Earth.'},
          select('Tap every resource that comes from nature.', [ok('water', '💧'), ok('rocks', '🪨'), o('plastic bottle', '🧴')], 'Water and rocks come from nature.')]
      ], [{q: 'Recycling paper helps save trees.', options: tf, answer: 0}, {q: 'What is a natural resource?', options: ['something from nature that people use', 'something made only in a factory'], answer: 0}],
      [['severe weather', 'dangerous weather, like tornadoes, floods, or strong storms', '🌪️'], ['natural resource', 'something from nature that people use', '🌳'], ['manmade', 'made by people', '🏭']],
      {text: 'A guess is evidence.', fix: 'Use rainfall data, not a guess, to explain what lives in a place.'}, 'Use weather data, know your safety plan, and use resources wisely.',
      'With an adult, talk about your family’s safe place during a storm. Then sort trash into recycling and garbage.'),

    'grade-2-science-lesson-9': deck('Resources and Conservation', 'I can identify resources and choose conservation actions.', [
        ['🔗', 'A food chain shows who eats whom. Producers make food, and consumers eat.', {type: 'tiles', tiles: ['sun', '→', 'grass', '→', 'grasshopper', '→', 'bird'], result: 'Grass is the producer. The grasshopper and bird are consumers.'},
          sequence('Build the food chain in order.', [o('sun', '☀️'), o('clover', '☘️'), o('rabbit', '🐇'), o('fox', '🦊')], 'Sun, clover, rabbit, fox!')],
        ['🐝', 'Watch plants and bees from a safe distance, with an adult. Animals, wind and water move pollen and seeds.', {type: 'scene', items: [o('bee: carries pollen', '🐝'), o('wind: blows dandelion seeds', '🌬️'), o('water: carries coconuts', '🥥'), o('safety: look, do not touch', '👀')], result: 'Plants depend on animals, wind, and water.'},
          choose('A bee is on a flower. What is the safe choice?', [o('watch from a distance', '👀'), o('pick up the bee', '✋')], 0, 'Watch bees from a safe distance.')],
        ['🦆', 'Body parts and behaviors help living things survive. Groups help animals too.', {type: 'scene', items: [o('roots: take in water', '🌱'), o('thorns: protect a rose', '🌹'), o('webbed feet: help a duck swim', '🦆'), o('school of fish: safety in a group', '🐟')], result: 'Structures and groups help plants and animals meet needs.'},
          choose('Why do wolves hunt in a pack?', [o('a group can catch food more easily', '🐺'), o('to sleep longer', '💤')], 0, 'Working together helps wolves get food.')]
      ], [{q: 'A plant is a consumer.', options: tf, answer: 1}, {q: 'What is a producer?', options: ['a living thing that makes its own food', 'an animal that eats only meat'], answer: 0}],
      [['producer', 'a living thing that makes its own food, like a plant', '🌱'], ['consumer', 'a living thing that eats other living things', '🐇'], ['pollinate', 'move pollen from flower to flower', '🐝']],
      {text: 'A model is exactly the same as the real object.', fix: 'A food chain model shows who eats whom, but real animals eat many kinds of food.'}, 'Producers make food, consumers eat, and structures help living things survive.',
      'With an adult, look at flowers outside. Watch from a distance for a bee or a butterfly.'),

    'grade-2-science-lesson-10': deck('Ecosystems, Structures, and Life Cycles', 'I can explain environmental dependence, food chains, structures, and life cycles.', [
        ['🦋', 'Watch a butterfly grow. Each stage you observe is evidence.', {type: 'steps', steps: ['egg', 'caterpillar (larva)', 'chrysalis (pupa)', 'butterfly (adult)'], result: 'A butterfly changes in four stages.'},
          sequence('Put the butterfly stages in order.', [o('egg', '🥚'), o('caterpillar', '🐛'), o('chrysalis', '🫘'), o('butterfly', '🦋')], 'Egg, caterpillar, chrysalis, butterfly!')],
        ['🧼', 'Observe living things gently with an adult. Wash your hands afterward.', {type: 'steps', steps: ['Ask an adult first', 'Look with a hand lens, do not squeeze', 'Leave wild frogs and eggs in the pond', 'Wash hands with soap'], result: 'Safe observing protects you and the animal.'},
          choose('You see a frog at a pond. What should you do?', [o('watch it with an adult', '👀'), o('take it home in a jar', '🫙')], 0, 'Watch it and leave it in its home.')],
        ['🐸', 'Life cycles repeat. Young frogs and butterflies do not look like their parents.', {type: 'steps', steps: ['egg', 'tadpole', 'froglet', 'adult frog', 'the adult lays eggs'], result: 'The cycle repeats when adults lay eggs.'},
          choose('Does a tadpole look like its parent frog?', [o('no, it has a tail and no legs', '〰️'), o('yes, exactly the same', '🐸')], 0, 'A tadpole looks very different from a frog.')]
      ], [{q: 'A caterpillar looks just like an adult butterfly.', options: tf, answer: 1}, {q: 'What is a life cycle?', options: ['the stages a living thing goes through as it grows', 'a kind of weather'], answer: 0}],
      [['life cycle', 'the stages a living thing goes through as it grows', '🦋'], ['larva', 'the young stage of an insect, like a caterpillar', '🐛'], ['tadpole', 'a young frog that lives in water', '〰️']],
      {text: 'A model is exactly the same as the real object.', fix: 'A life-cycle picture is a model. Real stages take days or weeks.'}, 'Egg, young, adult — and the cycle repeats. Young may not look like their parents.',
      'With an adult, look at pictures of a frog or butterfly life cycle. Name each stage.')
  });
}());
