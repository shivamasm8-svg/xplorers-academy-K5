/* Key Points decks for Grade 4 Science Lessons 1–10 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word (lms/curriculum/production/grade-4-science.js).
   The published Grade 4 lessons share the same three key points, vocabulary and misconception, so card text,
   models, activities and the two-question check apply those key points to each lesson's own TEKS codes.
   Several lesson TEKS codes do not match the 2024 Grade 4 Science TEKS; where a code allows it, examples use
   Grade 4 content (mixtures, friction, conductors, food webs, renewable resources, inherited traits).
   Safety follows the lessons' notes: hands-on and home activities are “with an adult”; students never heat, cut,
   taste or handle unknown materials, never use flames, never handle wild animals, and never look at the Sun.
   Every picture has a word label. Grade 4 decks finish only after every card's activity and the check. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var tf = ['true', 'false'];
  var REVIEW = 'Grade 4 Science: card titles are the lesson’s key points (the same three in every published lesson); examples, models and activities follow each lesson’s TEKS, are new, and need academic review. Several lesson TEKS codes differ from the 2024 Grade 4 TEKS.';
  // The published key points, vocabulary, misconception and reminder (identical in all ten lessons).
  var KP = ['Science explanations use observations, measurements, models, and evidence.', 'Safe investigations use appropriate tools, materials, and adult guidance.',
    'Patterns, systems, cause and effect, and structure and function help explain the natural world.'];
  var VOCAB = [['evidence', 'an observation or measurement that supports an explanation', '🔍'], ['model', 'a representation used to explain or test an idea', '🧩'], ['system', 'a whole made of parts that interact', '⚙️']];
  var MISTAKE = 'A guess is evidence, or a model is exactly the same as the real object.';
  var REMEMBER = 'Ask, plan safely, observe, record, explain, and check the evidence.';
  function deck(title, intro, cards, check, extraWord, fix, home) {
    return {level: 'g4', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: cards.map(function (c, i) { return {icon: c[0], title: KP[i], text: c[1], demo: c[2], tryIt: c[3]}; }),
      check: check, vocabulary: VOCAB.concat([extraWord]), mistake: {text: MISTAKE, fix: fix}, remember: REMEMBER, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-4-science-lesson-1': deck('Questions, Safety, and Evidence', 'I can ask questions, investigate safely, and use evidence.', [
        ['🔍', 'A testable question leads to measurements, and measurements become evidence.', {type: 'steps', steps: ['Ask: Which towel holds the most water?', 'Plan: dip each towel for 10 seconds', 'Measure: squeeze each towel into a graduated cylinder', 'Explain using the milliliters you measured'], result: 'The measurements, not a guess, are the evidence.'},
          choose('Which question can you test with measurements?', [o('Which towel holds more water?', '📏'), o('Which towel is the prettiest?', '🎨')], 0, 'You can measure the water each towel holds.')],
        ['🦺', 'Choose the right metric tool and follow your adult’s safety directions.', {type: 'scene', items: [o('volume: graduated cylinder', '🧪'), o('mass: balance', '⚖️'), o('temperature: Celsius thermometer', '🌡️'), o('eyes: safety goggles', '🥽')], result: 'The right tool gives accurate data, and goggles protect your eyes.'},
          select('Tap every safe lab habit.', [ok('wear goggles when directed', '🥽'), ok('report a spill to an adult', '🧑‍🏫'), o('sniff a mystery liquid', '👃')], 'Goggles and reporting spills keep everyone safe.')],
        ['📊', 'Organizing data in a table or graph helps you compare results.', {type: 'chart', kind: 'bar', rows: [['Towel A (mL)', 25], ['Towel B (mL)', 40], ['Towel C (mL)', 32]], result: 'Towel B held the most water in this test.'},
          choose('How much more did Towel B hold than Towel A?', [o('15 mL', '➖'), o('65 mL', '➕')], 0, '40 mL minus 25 mL is 15 mL.')]
      ], [{q: 'A guess is the same as evidence.', options: tf, answer: 1}, {q: 'Which tool measures the volume of a liquid?', options: ['graduated cylinder', 'meter stick'], answer: 0}],
      ['data', 'facts, numbers or observations that are collected and recorded', '📊'],
      'Evidence comes from observations and measurements. A model shows an idea, but it is not the real object.',
      'With an adult, test two kitchen sponges. Use a measuring cup to find which holds more water, and record it in a table.'),

    'grade-4-science-lesson-2': deck('Models, Data, and Design', 'I can use models, data, and criteria to improve a design.', [
        ['🧩', 'A model helps us explain things, but every model has limits.', {type: 'scene', items: [o('real: Earth', '🌍'), o('model: globe', '🌐'), o('can show: oceans and land', '✅'), o('cannot show: moving weather', '🚫')], result: 'A globe is useful, but it is smaller and simpler than Earth.'},
          choose('What is one limit of a globe?', [o('it cannot show moving clouds', '☁️'), o('it shows the oceans', '🌊')], 0, 'Models leave out some details of the real thing.')],
        ['🦺', 'Test designs with approved materials, fair steps, and an adult watching.', {type: 'steps', steps: ['Build three paper parachutes', 'Drop each one from the same height', 'Time each fall with a stopwatch', 'Record the seconds in a table'], result: 'The same height for every drop keeps the test fair.'},
          sequence('Put the parachute test in order.', [o('Build the parachutes', '🪂'), o('Drop and time each one', '⏱️'), o('Record the results', '📝')], 'Build, test, record!')],
        ['📈', 'Patterns in data help us predict and support a claim.', {type: 'chart', kind: 'bar', rows: [['Ramp 10 cm: distance (cm)', 50], ['Ramp 20 cm: distance (cm)', 100], ['Ramp 30 cm: distance (cm)', 150]], result: 'Each 10 cm of ramp height added 50 cm of distance.'},
          choose('Use the pattern. About how far might a 40 cm ramp send the car?', [o('about 200 cm', '📏'), o('about 20 cm', '🤏')], 0, 'The pattern adds 50 cm each time.')]
      ], [{q: 'A model is exactly the same as the real object.', options: tf, answer: 1}, {q: 'A data value that does not fit the others may be…', options: ['an error to check', 'the best result'], answer: 0}],
      ['claim', 'a statement you support with evidence', '📣'],
      'A claim needs evidence from data. A model is useful, but it is simpler than the real thing.',
      'With an adult, roll a toy car down a book ramp. Add one book at a time, measure the distance, and look for a pattern.'),

    'grade-4-science-lesson-3': deck('Science in Society and Patterns', 'I can use patterns, evidence, and communication in science.', [
        ['🗣️', 'Explain results with data, then share them in a format your audience understands.', {type: 'scene', items: [o('say it: a short talk', '🗣️'), o('show it: a bar graph', '📊'), o('draw it: a labelled diagram', '✏️')], result: 'The same evidence can be shared in many formats.'},
          choose('Which explanation uses data?', [o('Filter B cleaned the water in 4 minutes.', '⏱️'), o('Filter B looks the coolest.', '😎')], 0, 'Numbers from a test are data.')],
        ['🦺', 'A good design meets its criteria, stays within its constraints, and is safe.', {type: 'scene', items: [o('criterion: water comes out clearer', '✅'), o('constraint: four materials at most', '📏'), o('safety: never drink test water', '🚫')], result: 'Judge a design by its criteria and constraints.'},
          choose('The rule says, “Finish in 20 minutes.” What kind of rule is that?', [o('a constraint', '📏'), o('a criterion', '✅')], 0, 'A limit on time is a constraint.')],
        ['🛰️', 'Discoveries and inventions cause changes in how people live and work.', {type: 'steps', steps: ['Problem: storms arrive without warning', 'Invention: weather satellites', 'Effect: people get warnings days early'], result: 'An invention caused a change in society.'},
          choose('LED bulbs use less electricity. What is one effect?', [o('families can save energy', '💡'), o('rooms become darker', '🌑')], 0, 'An innovation changed how people use energy.')]
      ], [{q: 'In a science argument, what should you ask about a claim?', options: ['what evidence supports it', 'who said it loudest'], answer: 0}, {q: 'A strong explanation is supported by data.', options: tf, answer: 0}],
      ['constraint', 'a limit on a design, such as materials, time, or cost', '📏'],
      'An explanation needs evidence, not a guess. A model or plan helps, but it is not the real result.',
      'Ask an adult about an invention they use every day. Talk about how life was different before it.'),

    'grade-4-science-lesson-4': deck('Matter and Its Properties', 'I can classify matter using observable properties.', [
        ['⚖️', 'We describe matter by measuring mass, volume, and temperature with metric tools.', {type: 'scene', items: [o('mass: balance, 75 g', '⚖️'), o('volume: graduated cylinder, 50 mL', '🧪'), o('temperature: thermometer, 22 °C', '🌡️')], result: 'Measurements are evidence about an object’s properties.'},
          choose('Which unit records the mass of a rock?', [o('grams', '⚖️'), o('milliliters', '🧪')], 0, 'Mass is measured in grams.')],
        ['👩‍🔬', 'Scientists and engineers use the right tools and follow safety rules.', {type: 'scene', items: [o('geologist: studies rocks', '🪨'), o('electrical engineer: designs circuits', '🔌'), o('marine biologist: studies ocean life', '🐠')], result: 'STEM workers use tools and safety rules every day.'},
          choose('Which STEM worker studies rocks and minerals?', [o('a geologist', '🪨'), o('a pilot', '✈️')], 0, 'Geologists study rocks.')],
        ['⚙️', 'A system is parts working together; changing one part can cause an effect.', {type: 'steps', steps: ['Whole: a circuit', 'Parts: battery, wires, switch, bulb', 'Cause: a wire comes loose', 'Effect: the bulb goes out'], result: 'Breaking one part of the path stopped the whole system.'},
          choose('The switch is opened. Predict the effect.', [o('the bulb turns off', '💡'), o('the battery gets bigger', '🔋')], 0, 'An open switch breaks the path.')]
      ], [{q: 'Guessing an object’s mass is as good as measuring it on a balance.', options: tf, answer: 1}, {q: 'What is a system?', options: ['a whole made of parts that interact', 'one loose part by itself'], answer: 0}],
      ['mass', 'the amount of matter in an object, measured with a balance', '⚖️'],
      'Measure properties with tools for evidence. A model of a system shows its parts but is not the real object.',
      'With an adult, test five safe objects in a bowl of water. Predict sink or float first, then record what happens.'),

    'grade-4-science-lesson-5': deck('Changes in Matter', 'I can explain how heating, cooling, and force change materials.', [
        ['🧲', 'Test properties like magnetism and state to classify matter with evidence.', {type: 'scene', items: [o('solid: wooden block', '🪵'), o('liquid: juice', '🧃'), o('gas: air in a balloon', '🎈'), o('magnetic: iron nail', '🔩')], result: 'Test results give evidence for sorting matter.'},
          select('Tap every object a magnet would attract.', [ok('iron nail', '🔩'), ok('steel paper clip', '📎'), o('aluminum can', '🥫'), o('copper wire', '➰')], 'Magnets attract objects that contain iron, like steel.')],
        ['🦺', 'You may fold, crumple, or press materials; only adults heat or cut them.', {type: 'steps', steps: ['Crumple foil: its shape changes', 'Sand wood: its surface gets smoother', 'An adult warms butter: it melts', 'Cool the butter: it hardens again'], result: 'Heating, cooling, sanding, and force can change materials.'},
          choose('Which change can you safely make yourself?', [o('crumple a sheet of foil', '📄'), o('heat wax on a stove', '🔥')], 0, 'Crumpling is safe; heating is for adults.')],
        ['⚡', 'Energy shows up as light, sound, thermal, and mechanical energy in everyday events.', {type: 'scene', items: [o('light: a flashlight', '🔦'), o('sound: a guitar', '🎸'), o('thermal: a toaster', '🍞'), o('mechanical: a rolling bike', '🚲')], result: 'Energy is present in many everyday events.'},
          choose('Which material is an insulator that blocks electricity?', [o('plastic', '🛡️'), o('copper', '➰')], 0, 'Plastic covers wires to keep people safe.')]
      ], [{q: 'Crumpling foil changes its shape, but it is still foil.', options: tf, answer: 0}, {q: 'Which form of energy does a toaster give off?', options: ['thermal energy', 'sound energy only'], answer: 0}],
      ['property', 'a feature you can observe or measure, like state or magnetism', '🔎'],
      'Test a property to get evidence instead of guessing. A model shows a change but is not the real material.',
      'With an adult, use a fridge magnet to test ten safe objects at home. Sort them into magnetic and not magnetic.'),

    'grade-4-science-lesson-6': deck('Forces and Motion', 'I can investigate gravity, magnetism, pushes, and pulls.', [
        ['🧂', 'Measurements show a mixture has the same total mass as its parts.', {type: 'steps', steps: ['Water: 200 g', 'Salt: 30 g', 'Stir until the salt cannot be seen', 'Salt water: 230 g'], result: 'The salt is still there, so matter is conserved.'},
          choose('200 g of water and 30 g of salt are mixed. What is the total mass?', [o('230 g', '⚖️'), o('200 g', '🚫')], 0, 'No matter was lost, so the masses add up.')],
        ['➡️', 'Test forces safely with ramps, magnets, and toy cars, with an adult nearby.', {type: 'scene', items: [o('gravity: pulls a ball down', '⬇️'), o('magnetism: pulls a paper clip', '🧲'), o('friction: slows a book on carpet', '🟫'), o('stronger pull: car goes farther', 'arrow:pull')], result: 'Gravity, magnetism, friction, pushes, and pulls are forces.'},
          choose('A car rolls on carpet and on smooth tile. Where does friction stop it sooner?', [o('on carpet', '🟫'), o('on tile', '⬜')], 0, 'Rough carpet creates more friction.')],
        ['🥁', 'Vibrations cause sound; changing the vibration changes the sound.', {type: 'steps', steps: ['Tap a metal pan near a bowl', 'Sound waves travel through the air', 'Plastic wrap on the bowl vibrates', 'Rice grains on top bounce'], result: 'Vibrating matter makes and carries sound.'},
          choose('What happens if you tap the pan harder?', [o('the sound is louder', '🔊'), o('the sound stops', '🔇')], 0, 'Bigger vibrations make a louder sound.')]
      ], [{q: 'When salt dissolves in water, the salt is gone forever.', options: tf, answer: 1}, {q: 'Which force slows a book sliding across a rug?', options: ['friction', 'magnetism'], answer: 0}],
      ['friction', 'a force that slows motion when two surfaces rub together', '🟫'],
      'Measure before and after a change for evidence. A drawn force arrow is a model, not the real push.',
      'With an adult, slide a toy car across a rug, tile, and wood. Measure how far it goes on each surface.'),

    'grade-4-science-lesson-7': deck('Sound and Light', 'I can explain vibrations, sound, and light.', [
        ['☎️', 'Test a cup phone, then use evidence to judge which string carries sound best.', {type: 'chart', kind: 'bar', rows: [['Yarn (meters heard)', 5], ['Cotton string (meters heard)', 8], ['Fishing line (meters heard)', 12]], result: 'Fishing line carried the message the farthest.'},
          choose('Which string worked best in this test?', [o('fishing line', '🎣'), o('yarn', '🧶')], 0, 'The message was heard 12 meters away.')],
        ['🔭', 'The Sun is our closest star. Never look at it, even with a tool.', {type: 'scene', items: [o('Sun: closest star, light and heat', '☀️'), o('other stars: far away, look tiny', '✨'), o('telescope: Moon and planets, with an adult', '🔭'), o('never look at the Sun', '🚫')], result: 'The Sun looks big and bright because it is close to Earth.'},
          choose('Why do other stars look so small?', [o('they are much farther away', '✨'), o('they are much colder', '🥶')], 0, 'Distance makes stars look tiny.')],
        ['🔦', 'Light reflects off surfaces and refracts as it passes into a new material.', {type: 'scene', items: [o('reflect: mirror bounces light', '🪞'), o('refract: straw looks bent in water', '🥤'), o('refract: hand lens bends light', '🔍')], result: 'Light bounces off some surfaces and bends through others.'},
          choose('A straw looks broken in a glass of water. What is happening?', [o('light is refracting', '🥤'), o('light is reflecting', '🪞')], 0, 'Light bends as it moves from water to air.')]
      ], [{q: 'Moving water can carry sand and soil to a new place.', options: tf, answer: 0}, {q: 'A mirror shows your face because light…', options: ['reflects', 'refracts'], answer: 0}],
      ['refraction', 'the bending of light as it passes from one material into another', '🥤'],
      'Evidence comes from testing the device. A cup phone is a model of a real phone, not the same thing.',
      'With an adult, put a pencil in a clear glass of water. Look from the side and draw how the pencil appears.'),

    'grade-4-science-lesson-8': deck('Sun, Sky, and Weather', 'I can model sky objects and use weather data.', [
        ['🌡️', 'Weather data show patterns we can use to predict.', {type: 'chart', kind: 'bar', rows: [['Monday °C', 12], ['Tuesday °C', 15], ['Wednesday °C', 18], ['Thursday °C', 21]], result: 'Each day was 3 °C warmer: a warming pattern.'},
          choose('Use the pattern. What might Friday be?', [o('about 24 °C', '🌡️'), o('about 10 °C', '🥶')], 0, 'The pattern adds 3 °C each day.')],
        ['⛈️', 'Severe weather is dangerous, so follow your adult’s safety plan.', {type: 'scene', items: [o('hurricane: leave when told to', '🌀'), o('flash flood: turn around', '↩️'), o('lightning: go indoors', '⚡')], result: 'Safety plans protect people in severe weather.'},
          choose('Floodwater covers the road. What is the safe choice?', [o('turn around and find another way', '↩️'), o('walk through it', '🚶')], 0, 'Moving water can sweep people away.')],
        ['♻️', 'Reducing, reusing, recycling, and safe disposal help conserve resources.', {type: 'scene', items: [o('renewable: wind and sunlight', '🌬️'), o('nonrenewable: coal and oil', '⚫'), o('reuse: jar becomes a pencil cup', '🔁'), o('recycle: cans become new cans', '♻️')], result: 'Conserving resources protects Earth.'},
          select('Tap every renewable resource.', [ok('wind', '🌬️'), ok('sunlight', '☀️'), o('coal', '⚫')], 'Wind and sunlight are replaced by nature.')]
      ], [{q: '“Summers here are usually hot” describes climate.', options: tf, answer: 0}, {q: 'Which is made by people?', options: ['nylon', 'cotton'], answer: 0}],
      ['climate', 'the usual weather pattern of a place over many years', '📅'],
      'Use measured data as evidence. A weather map is a model that helps us predict, but it is not the real storm.',
      'With an adult, read an outdoor thermometer at the same time each day for a week. Record the temperatures and look for a pattern.'),

    'grade-4-science-lesson-9': deck('Earth Resources and Weathering', 'I can explain moving soil, severe weather, and conservation.', [
        ['🔗', 'A food web is a model that shows how energy moves among organisms.', {type: 'tiles', tiles: ['Sun', '→', 'grass', '→', 'mouse', '→', 'snake', '→', 'hawk', '·', 'decomposers recycle matter'], result: 'Energy moves from the Sun to producers, then to consumers.'},
          sequence('Build the pond food chain in order.', [o('Sun', '☀️'), o('algae', '🌿'), o('tadpole', '🐸'), o('heron', '🦩')], 'Sun → algae → tadpole → heron!')],
        ['🦺', 'Observe plants and animals with a hand lens; never touch wild animals.', {type: 'scene', items: [o('hand lens: look at leaves', '🔍'), o('binoculars: watch birds from far away', '🔭'), o('no tasting: seeds or berries', '🚫'), o('adult: guides the walk', '🧑‍🏫')], result: 'Look closely, keep a safe distance, and never taste.'},
          select('Tap every safe choice outdoors.', [ok('watch a lizard from far away', '👀'), ok('use a hand lens on a leaf', '🔍'), o('pick up a snake', '🐍')], 'Watching and using a hand lens are safe.')],
        ['🌵', 'Structures and behaviors help living things survive changes in their environment.', {type: 'scene', items: [o('waxy leaves: keep water in', '🍃'), o('deep roots: reach water', '🌳'), o('armadillo shell: protection', '🛡️'), o('hiding in a burrow: escape heat', '🕳️')], result: 'Each structure or behavior fits the environment.'},
          choose('Snakes disappear from a field. What happens to the mice they ate?', [o('the mice increase', '📈'), o('the mice decrease', '📉')], 0, 'Fewer predators means more mice survive.')]
      ], [{q: 'Plants get their food by eating soil.', options: tf, answer: 1}, {q: 'Which one is a decomposer?', options: ['a mushroom', 'a deer'], answer: 0}],
      ['decomposer', 'a living thing that breaks down dead plants and animals', '🍄'],
      'A food web is a model: it shows who eats whom, but a real ecosystem has many more connections.',
      'With an adult, look at a fallen log or leaf pile. Draw the living things you see without touching them.'),

    'grade-4-science-lesson-10': deck('Ecosystems and Adaptations', 'I can explain ecosystem relationships and adaptations.', [
        ['🦊', 'Adaptations are traits that help a living thing survive where it lives.', {type: 'scene', items: [o('desert fox: big ears release heat', '🦊'), o('polar bear: thick fat and fur', '🐻‍❄️'), o('heron: long legs for wading', '🦩')], result: 'Each adaptation fits an environment.'},
          choose('Which adaptation helps an animal survive in the Arctic?', [o('thick fur and fat', '🧥'), o('very large thin ears', '👂')], 0, 'Fur and fat hold in body heat.')],
        ['🦺', 'Watch life cycles safely: observe, do not touch, and wash your hands.', {type: 'steps', steps: ['egg', 'larva (caterpillar)', 'pupa (chrysalis)', 'adult butterfly'], result: 'A monarch butterfly goes through four stages.'},
          sequence('Put the bean plant life cycle in order.', [o('seed', '🫘'), o('seedling', '🌱'), o('adult plant with flowers', '🌼'), o('new seeds in pods', '🫛')], 'Seed, seedling, adult plant, new seeds!')],
        ['🧬', 'Some traits are inherited from parents; others are acquired during life.', {type: 'scene', items: [o('inherited: puppy’s spots like its parent', '🐕'), o('inherited: petal shape', '🌸'), o('acquired: scar from a fall', '🩹'), o('acquired: strong muscles from practice', '💪')], result: 'Parents pass on inherited traits; life experiences cause acquired traits.'},
          choose('A girl learns to swim and builds strong arm muscles. That trait is…', [o('acquired', '💪'), o('inherited', '🧬')], 0, 'It came from practice, not from her parents.')]
      ], [{q: 'A scar from a scraped knee is an inherited trait.', options: tf, answer: 1}, {q: 'What stage comes after the larva in a butterfly’s life cycle?', options: ['pupa', 'egg'], answer: 0}],
      ['adaptation', 'a trait that helps a living thing survive in its environment', '🦊'],
      'Observe real living things for evidence. A drawing of a life cycle is a model, not the living organism.',
      'With an adult, plant a bean seed in a cup of soil. Measure and record its height every two days.')
  });
}());
