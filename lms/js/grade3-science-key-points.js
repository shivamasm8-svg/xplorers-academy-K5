/* Key Points decks for Grade 3 Science Lessons 1–10 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word (lms/curriculum/production/grade-3-science.js).
   The published Grade 3 lessons share the same three key points, vocabulary and misconception, so card text,
   models, activities and the two-question check apply those key points to each lesson's own TEKS codes.
   Safety follows the lessons' notes: hands-on and home activities are “with an adult”; students never heat, cut,
   taste or handle unknown materials, never handle wild animals, and never look at the Sun.
   Every picture has a word label. Grade 3 decks finish only after every card's activity and the check. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var tf = ['true', 'false'];
  var REVIEW = 'Grade 3 Science: card titles are the lesson’s key points (the same three in every published lesson); examples, models and activities follow each lesson’s TEKS, are new, and need academic review.';
  // The published key points, vocabulary, misconception and reminder (identical in all ten lessons).
  var KP = ['Science explanations use observations, measurements, models, and evidence.', 'Safe investigations use appropriate tools, materials, and adult guidance.',
    'Patterns, systems, cause and effect, and structure and function help explain the natural world.'];
  var VOCAB = [['evidence', 'an observation or measurement that supports an explanation', '🔍'], ['model', 'a representation used to explain or test an idea', '🧩'], ['system', 'a whole made of parts that interact', '⚙️']];
  var MISTAKE = 'A guess is evidence, or a model is exactly the same as the real object.';
  var REMEMBER = 'Ask, plan safely, observe, record, explain, and check the evidence.';
  function deck(title, intro, cards, check, extraWord, fix, home) {
    return {level: 'g3', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: cards.map(function (c, i) { return {icon: c[0], title: KP[i], text: c[1], demo: c[2], tryIt: c[3]}; }),
      check: check, vocabulary: VOCAB.concat([extraWord]), mistake: {text: MISTAKE, fix: fix}, remember: REMEMBER, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-3-science-lesson-1': deck('Questions, Safety, and Evidence', 'I can ask a question, investigate safely, and use evidence.', [
        ['🔍', 'Evidence comes from what you observe and measure, not from a guess.', {type: 'steps', steps: ['Ask: Which paper towel soaks up more water?', 'Plan: give each towel the same water', 'Measure: towel A 30 mL, towel B 18 mL', 'Explain using the measurements'], result: 'The measurements are the evidence.'},
          choose('Which sentence is evidence?', [o('Towel A soaked up 30 mL.', '📏'), o('I think towel A is nicer.', '💭')], 0, 'A measurement is evidence.')],
        ['🦺', 'Pick the right tool, use approved materials, and follow your adult’s directions.', {type: 'scene', items: [o('length: ruler', '📏'), o('liquid: measuring cup', '🥛'), o('eyes: goggles', '🥽'), o('ask first: adult', '🧑‍🏫')], result: 'The right tools and an adult keep investigations safe.'},
          select('Tap every safe choice.', [ok('wear goggles when directed', '🥽'), ok('use teacher-approved materials', '✅'), o('taste a mystery powder', '👅')], 'Goggles and approved materials keep you safe.')],
        ['📊', 'Organizing data in a chart helps you see a pattern.', {type: 'chart', kind: 'bar', rows: [['Day 1 (cm)', 2], ['Day 3 (cm)', 4], ['Day 5 (cm)', 6]], result: 'The bean plant grew taller each time: a pattern.'},
          choose('What pattern does the bean plant chart show?', [o('it gets taller each time', '📈'), o('it gets shorter each time', '📉')], 0, 'The plant grew 2 cm every two days.')]
      ], [{q: 'A guess is the same as evidence.', options: tf, answer: 1}, {q: 'Which tool measures how long a leaf is?', options: ['ruler', 'thermometer'], answer: 0}],
      ['data', 'facts, numbers or observations that are collected and recorded', '📊'],
      'Evidence comes from observations and measurements. A model shows an idea but is not the real object.',
      'With an adult, test two sponges. Use a measuring cup to see which holds more water, and record your results.'),

    'grade-3-science-lesson-2': deck('Models, Data, and Design', 'I can use models, data, and criteria to explain or improve a design.', [
        ['🧩', 'A model stands for something real, so we can explain it or test an idea.', {type: 'scene', items: [o('real: hill and river', '🏞️'), o('model: sand hill in a tray', '🧩'), o('test: pour water gently', '💧')], result: 'A model lets us test ideas about the real thing.'},
          choose('A globe is a model of Earth. How is it different from Earth?', [o('it is much smaller', '🌐'), o('it is round', '⚪')], 0, 'A model is smaller and simpler than the real thing.')],
        ['🦺', 'Test designs with approved materials, careful steps, and an adult watching.', {type: 'steps', steps: ['Choose approved materials: paper, tape, books', 'Build a paper bridge', 'Add pennies one at a time', 'Record how many it holds'], result: 'Safe, careful steps give fair data.'},
          sequence('Put the bridge test in order.', [o('Build the bridge', '🌉'), o('Add pennies to test it', '🪙'), o('Record the result', '📝')], 'Build, test, record!')],
        ['📈', 'Patterns in data help us predict and support a claim.', {type: 'chart', kind: 'bar', rows: [['1 fold (pennies)', 10], ['2 folds (pennies)', 20], ['3 folds (pennies)', 30]], result: 'Each extra fold held 10 more pennies.'},
          choose('Use the pattern. About how many pennies might 4 folds hold?', [o('about 40', '🪙'), o('about 5', '🤏')], 0, 'The pattern adds 10 each time, so about 40.')]
      ], [{q: 'A model is exactly the same as the real object.', options: tf, answer: 1}, {q: 'What makes a claim scientific?', options: ['it is supported by evidence', 'it is said loudly'], answer: 0}],
      ['claim', 'a statement you support with evidence', '📣'],
      'A claim needs evidence from data. A model is useful, but it is simpler than the real thing.',
      'With an adult, fold paper strips into bridges between two books. Count how many coins each holds and look for a pattern.'),

    'grade-3-science-lesson-3': deck('Science in Society and Patterns', 'I can use patterns, evidence, and respectful communication in science.', [
        ['🗣️', 'Explain with data, then share it in words, drawings, or charts.', {type: 'scene', items: [o('say it: tell the class', '🗣️'), o('write it: science notebook', '📓'), o('show it: a chart', '📊')], result: 'Evidence can be shared in many formats.'},
          choose('Which explanation uses data?', [o('Design Y kept ice solid 10 minutes longer.', '⏱️'), o('Design Y is the prettiest.', '🎀')], 0, 'Numbers from a test are data.')],
        ['🦺', 'A good design meets its criteria, stays within its constraints, and is safe.', {type: 'scene', items: [o('criterion: ice stays solid 30 minutes', '✅'), o('constraint: one cup and one sheet of foil', '📏'), o('safe: teacher-approved materials', '🦺')], result: 'Judge a design by its criteria and constraints.'},
          choose('The rule says, “Use only 10 straws.” What is that rule?', [o('a constraint', '📏'), o('a criterion', '✅')], 0, 'A limit on materials is a constraint.')],
        ['💡', 'Discoveries and inventions cause changes in how people live.', {type: 'steps', steps: ['Problem: food spoils quickly', 'Invention: the refrigerator', 'Effect: food stays fresh longer'], result: 'An invention caused a change in society.'},
          choose('Telephones let people talk far apart. What effect did that have?', [o('families could talk across long distances', '📞'), o('people stopped talking', '🤐')], 0, 'An invention changed how people communicate.')]
      ], [{q: 'In a science talk, how do you show respectful listening?', options: ['look at the speaker and wait your turn', 'talk over other people'], answer: 0}, {q: 'A strong explanation is supported by data.', options: tf, answer: 0}],
      ['constraint', 'a limit on a design, such as materials, time, or cost', '📏'],
      'An explanation needs evidence, not a guess. A model or plan helps, but it is not the real result.',
      'Ask an adult about an invention they use every day. Talk about how life was different before it.'),

    'grade-3-science-lesson-4': deck('Matter and Its Properties', 'I can classify matter using observable properties.', [
        ['⚖️', 'We describe objects by measuring their size, mass, and temperature.', {type: 'scene', items: [o('size: ruler, 15 cm', '📏'), o('mass: balance, 40 g', '⚖️'), o('temperature: thermometer, 22 °C', '🌡️')], result: 'Measurements are evidence about an object’s properties.'},
          choose('Which tool measures mass?', [o('balance', '⚖️'), o('ruler', '📏')], 0, 'A balance measures mass.')],
        ['👩‍🔬', 'Scientists and engineers choose the right tools and follow safety rules.', {type: 'scene', items: [o('chemist: wears goggles', '🥽'), o('engineer: tests designs', '👷'), o('meteorologist: reads weather tools', '🌦️')], result: 'STEM workers use tools and safety rules every day.'},
          choose('Which STEM worker studies the weather?', [o('a meteorologist', '🌦️'), o('a bus driver', '🚌')], 0, 'Meteorologists study weather.')],
        ['⚙️', 'A system is parts working together; changing one part can cause an effect.', {type: 'steps', steps: ['Whole: a flashlight', 'Parts: battery, switch, bulb', 'Cause: take out the battery', 'Effect: no light'], result: 'Removing one part changed the whole system.'},
          choose('A bike chain comes off. Predict the effect.', [o('pedaling no longer turns the wheel', '🚲'), o('the bike changes color', '🎨')], 0, 'The chain connects the pedals to the wheel.')]
      ], [{q: 'Guessing an object’s mass is as good as measuring it on a balance.', options: tf, answer: 1}, {q: 'What is a system?', options: ['a whole made of parts that interact', 'one loose part by itself'], answer: 0}],
      ['mass', 'the amount of matter in an object, measured with a balance', '⚖️'],
      'Measure properties with tools for evidence. A model of a system shows its parts but is not the real object.',
      'With an adult, find three objects at home. Guess their order from lightest to heaviest, then check with a kitchen scale.'),

    'grade-3-science-lesson-5': deck('Changes in Matter', 'I can explain how heating, cooling, and force change materials.', [
        ['🧲', 'Test properties like magnetism and floating to classify matter with evidence.', {type: 'scene', items: [o('floats: cork', '🍾'), o('sinks: coin', '🪙'), o('magnetic: steel paper clip', '📎'), o('flexible: rubber band', '➰')], result: 'Test results give evidence for sorting matter.'},
          select('Tap every object a magnet would pull.', [ok('steel paper clip', '📎'), ok('steel bolt', '🔩'), o('wooden block', '🪵'), o('plastic spoon', '🥄')], 'Magnets pull objects that contain iron, like steel.')],
        ['🦺', 'You may fold, bend, or press materials; only adults heat or cut them.', {type: 'steps', steps: ['Fold paper: its shape changes', 'Press clay: force flattens it', 'An adult warms butter: it melts', 'Cool the butter: it hardens again'], result: 'Heating, cooling, and force can change materials.'},
          choose('Which change can you safely make yourself?', [o('fold a sheet of paper', '📄'), o('heat wax on a stove', '🔥')], 0, 'Folding is safe; heating is for adults.')],
        ['⚡', 'Energy is in everyday events, and it can cause matter to change.', {type: 'scene', items: [o('light: a lamp', '💡'), o('sound: a drum', '🥁'), o('motion: a rolling ball', '⚽'), o('heat: a warm sidewalk', '☀️')], result: 'Energy shows up as light, sound, motion, and heat.'},
          choose('Which shows motion energy?', [o('a rolling ball', '⚽'), o('a sleeping cat', '😴')], 0, 'A moving object has motion energy.')]
      ], [{q: 'Folding paper changes its shape, but it is still paper.', options: tf, answer: 0}, {q: 'Which material is flexible?', options: ['a rubber band', 'a glass marble'], answer: 0}],
      ['property', 'a feature you can observe or measure, like texture or magnetism', '🔎'],
      'Test a property to get evidence instead of guessing. A model shows a change but is not the real material.',
      'With an adult, test five safe kitchen objects in a bowl of water. Sort them into sink and float.'),

    'grade-3-science-lesson-6': deck('Forces and Motion', 'I can investigate gravity, magnetism, pushes, and pulls.', [
        ['🧊', 'Measurements show melting ice keeps the same mass, so matter is conserved.', {type: 'steps', steps: ['Ice cube in a sealed bag: 50 g', 'It melts at room temperature', 'Water in the sealed bag: 50 g'], result: 'The state changed, but the mass stayed the same.'},
          choose('A 50 g ice cube melts in a sealed bag. What is the water’s mass?', [o('50 g', '⚖️'), o('0 g', '🚫')], 0, 'No matter was lost, so the mass stays 50 g.')],
        ['➡️', 'Test forces safely with magnets, balls, and gentle pushes, with an adult nearby.', {type: 'scene', items: [o('gentle push: rolls a short way', 'arrow:push'), o('pull: comes toward you', 'arrow:pull'), o('gravity: pulls the ball down', '⬇️'), o('magnet: pulls a paper clip', '🧲')], result: 'Pushes, pulls, gravity, and magnets are forces.'},
          choose('You push a toy car harder than before. What happens?', [o('it goes farther', '📈'), o('it goes less far', '📉')], 0, 'A stronger push moves it farther.')],
        ['🥁', 'Vibrations cause sound; changing the vibration changes the sound.', {type: 'steps', steps: ['Pluck a rubber band gently', 'It vibrates back and forth', 'You hear a sound', 'Stretch it tighter: the pitch gets higher'], result: 'Vibrating matter makes sound.'},
          choose('What causes the sound when you tap a drum?', [o('the drum skin vibrates', '〰️'), o('the drum gets colder', '🥶')], 0, 'Vibrations make sound.')]
      ], [{q: 'When ice melts, some of the matter disappears.', options: tf, answer: 1}, {q: 'Which force pulls a dropped ball to the ground?', options: ['gravity', 'magnetism'], answer: 0}],
      ['force', 'a push or a pull, such as gravity or magnetism', '🧲'],
      'Measure before and after a change for evidence. A drawn force arrow is a model, not the real push.',
      'With an adult, stretch rubber bands over an open box. Pluck them gently and listen to how the sounds differ.'),

    'grade-3-science-lesson-7': deck('Sound and Communication', 'I can explain vibrations and design a sound communication device.', [
        ['☎️', 'Test a cup phone, then use evidence to judge how well it carries sound.', {type: 'steps', steps: ['Join two cups with string', 'Pull the string tight', 'Speak softly into one cup', 'Your partner records what they heard'], result: 'The tight string carries the vibrations.'},
          choose('Which change should help the cup phone work better?', [o('pull the string tight', '🧵'), o('let the string sag', '〰️')], 0, 'A tight string carries vibrations well.')],
        ['🔭', 'The Sun is a star, and the Moon reflects its light. Never look at the Sun.', {type: 'scene', items: [o('Sun: a star with light and heat', '☀️'), o('Moon: reflects sunlight', '🌙'), o('binoculars: Moon only, with an adult', '🔭'), o('never look at the Sun', '🚫')], result: 'The Sun makes its own light; the Moon reflects it.'},
          choose('Which sky object makes its own light?', [o('the Sun', '☀️'), o('the Moon', '🌙')], 0, 'The Sun is a star and makes its own light.')],
        ['🌦️', 'Weather data show patterns we can use to predict.', {type: 'chart', kind: 'bar', rows: [['Monday °C', 18], ['Tuesday °C', 20], ['Wednesday °C', 22], ['Thursday °C', 24]], result: 'Each day was 2 °C warmer: a warming pattern.'},
          choose('Use the pattern. What might Friday be?', [o('about 26 °C', '🌡️'), o('about 10 °C', '🥶')], 0, 'The pattern adds 2 °C each day.')]
      ], [{q: 'Moving water can carry soil from one place to another.', options: tf, answer: 0}, {q: 'The Moon makes its own light.', options: tf, answer: 1}],
      ['vibration', 'a quick back-and-forth movement that makes sound', '〰️'],
      'Evidence comes from testing the device. A cup phone is a model of a real phone, not the same thing.',
      'With an adult, read an outdoor thermometer at the same time each day for a week. Record the temperatures and look for a pattern.'),

    'grade-3-science-lesson-8': deck('Sun, Moon, and Weather', 'I can model sky objects and use weather data to find patterns.', [
        ['🌱', 'Data show how rainfall and temperature affect plant growth.', {type: 'chart', kind: 'bar', rows: [['No water (cm)', 1], ['Some water (cm)', 6], ['Daily water (cm)', 10]], result: 'These bean plants grew more when they got more water.'},
          choose('In this test, what caused the most growth?', [o('more water', '💧'), o('less water', '🏜️')], 0, 'The plants with daily water grew most.')],
        ['⛈️', 'Severe weather is dangerous, so follow your adult’s safety plan.', {type: 'scene', items: [o('tornado: go to an inside room', '🌪️'), o('flood: move to high ground', '🌊'), o('lightning: go indoors', '⚡')], result: 'Safety plans protect people in severe weather.'},
          choose('Thunder is booming outside. What is the safe choice?', [o('go indoors with an adult', '🏠'), o('stand under a tall tree', '🌳')], 0, 'Go indoors when you hear thunder.')],
        ['♻️', 'Natural resources come from Earth; reducing, reusing, and recycling help conserve them.', {type: 'scene', items: [o('natural: wood and water', '🌳'), o('made by people: plastic', '🧴'), o('reuse: refill a bottle', '🔁'), o('recycle: old cans to new cans', '♻️')], result: 'Conserving resources protects Earth.'},
          select('Tap every natural resource.', [ok('water', '💧'), ok('wood', '🪵'), o('plastic bottle', '🧴')], 'Water and wood come from nature.')]
      ], [{q: 'Reusing a jar is one way to conserve resources.', options: tf, answer: 0}, {q: 'Which is made by people?', options: ['plastic', 'soil'], answer: 0}],
      ['conserve', 'to use a resource carefully so it lasts', '♻️'],
      'Use data from a test as evidence. A weather map is a model that helps us predict, but it is not the real storm.',
      'With an adult, count the bottles and cans your family recycles in one week. Talk about one thing you could reuse.'),

    'grade-3-science-lesson-9': deck('Earth Resources and Weathering', 'I can explain moving soil, severe weather, and resource conservation.', [
        ['🔗', 'A food chain is a model that shows how energy moves between organisms.', {type: 'tiles', tiles: ['Sun', '→', 'grass', '→', 'grasshopper', '→', 'frog', '→', 'hawk'], result: 'Energy moves from the Sun to plants, then to animals.'},
          sequence('Build the ocean food chain in order.', [o('Sun', '☀️'), o('seaweed', '🌿'), o('fish', '🐟'), o('seal', '🦭')], 'Sun → seaweed → fish → seal!')],
        ['🦺', 'Observe flowers and seeds with a hand lens; never taste seeds or touch bees.', {type: 'scene', items: [o('hand lens: look closely', '🔍'), o('stay back: bees and wasps', '🐝'), o('no tasting: seeds or berries', '🚫'), o('adult: guides the walk', '🧑‍🏫')], result: 'Look closely, keep a safe distance, and never taste.'},
          select('Tap every safe choice outdoors.', [ok('watch a bee from far away', '👀'), ok('use a hand lens on a flower', '🔍'), o('eat a wild berry', '🍒')], 'Watching and using a hand lens are safe.')],
        ['🐝', 'Plants depend on living and nonliving things to pollinate flowers and spread seeds.', {type: 'scene', items: [o('living: bee carries pollen', '🐝'), o('nonliving: wind carries seeds', '🌬️'), o('nonliving: water carries a coconut', '🥥'), o('living: bird drops seeds', '🐦')], result: 'Living and nonliving things help plants make new plants.'},
          choose('A dandelion seed floats away on a breeze. What spread it?', [o('wind, a nonliving thing', '🌬️'), o('a bird, a living thing', '🐦')], 0, 'Wind is nonliving and spreads many seeds.')]
      ], [{q: 'In a food chain, each arrow points to the organism that gets the energy.', options: tf, answer: 0}, {q: 'Which nonliving thing can spread seeds?', options: ['wind', 'a squirrel'], answer: 0}],
      ['food chain', 'a model showing how energy passes from one organism to another', '🔗'],
      'A food chain is a model: it shows who eats whom, but a real ecosystem has many more connections.',
      'With an adult, watch flowers outside from a safe distance. Count how many insects visit in five minutes.'),

    'grade-3-science-lesson-10': deck('Ecosystems and Plant and Animal Structures', 'I can explain ecosystem relationships and structures that help organisms survive.', [
        ['🌵', 'Plant structures help each plant survive where it lives.', {type: 'scene', items: [o('cactus: thick stem stores water', '🌵'), o('water lily: wide leaves float', '🪷'), o('oak tree: deep roots reach water', '🌳')], result: 'Each structure fits its environment.'},
          choose('Which structure helps a cactus survive dry weather?', [o('a thick stem that stores water', '🌵'), o('wide floating leaves', '🪷')], 0, 'A thick stem stores water for dry times.')],
        ['🦺', 'Observe animals from a safe distance and never handle wild animals.', {type: 'steps', steps: ['Pick a safe spot with an adult', 'Watch quietly from far away', 'Use binoculars to see details', 'Record behaviors in a notebook'], result: 'Safe watching protects you and the animal.'},
          choose('You see a squirrel. How should you observe it?', [o('watch from far away', '👀'), o('try to pick it up', '✋')], 0, 'Watch wild animals from a distance.')],
        ['🦫', 'Animal structures and behaviors help survival, and animals can change their environment.', {type: 'scene', items: [o('structure: duck’s webbed feet', '🦆'), o('behavior: birds fly south in winter', '🕊️'), o('changes environment: beaver dam makes a pond', '🦫')], result: 'Structures, behaviors, and changes help animals survive.'},
          choose('A beaver builds a dam. How does that help it?', [o('it makes a deep pond for safety', '🏞️'), o('it helps the beaver fly', '🪽')], 0, 'The pond protects the beaver’s home.')]
      ], [{q: 'A bird flying south for the winter is a behavior.', options: tf, answer: 0}, {q: 'What do a duck’s webbed feet help it do?', options: ['swim', 'climb trees'], answer: 0}],
      ['structure', 'a body part of a plant or animal with a job', '🦆'],
      'Observe real plants and animals for evidence. A drawing of a cactus is a model, not a living plant.',
      'With an adult, watch a bird or squirrel from a window. Record one structure and one behavior that help it survive.')
  });
}());
