/* Key Points decks for Grade 1 Science Lessons 1–10 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word (lms/curriculum/production/grade-1-science.js).
   Card text, models, activities and the two-question check use that lesson's objective, vocabulary, misconception
   and safety notes. Every picture has a word label. Grade 1 decks finish only after every card's activity and the check. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var tf = ['true', 'false'];
  var REVIEW = 'Grade 1 Science: card titles are the lesson’s key points; examples and activities are new and need academic review.';
  function deck(title, intro, kps, cards, check, vocab, mistake, remember, home) {
    return {level: 'g1', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: cards.map(function (c, i) { return {icon: c[0], title: kps[i], text: c[1], demo: c[2], tryIt: c[3]}; }),
      check: check, vocabulary: vocab, mistake: mistake, remember: remember, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-1-science-lesson-1': deck('Ask, Plan, and Investigate Safely', 'I can ask a question, investigate safely, use a model, and share evidence.',
      ['Questions guide investigations.', 'Evidence comes from observations and measurements.', 'Models and communication help people solve problems.'], [
        ['❓', 'Scientists start with a question they can test, then make a plan.', {type: 'steps', steps: ['Ask a question', 'Make a plan', 'Observe safely', 'Share what you found'], result: 'A question guides the investigation.'},
          choose('Which question can you test?', [o('Which ball bounces higher?', '⚽'), o('I like red balls.', '🔴')], 0, 'You can test which ball bounces higher.')],
        ['🔍', 'Evidence is what you observe with your senses or measure with tools — not a guess.', {type: 'scene', items: [o('observe: hand lens', '🔍'), o('measure: ruler', '📏'), o('record: notebook', '📓')], result: 'Observations and measurements are evidence.'},
          choose('Which is evidence?', [o('The plant is 5 cubes tall.', '📏'), o('I guess it is tall.', '🤷')], 0, 'A measurement is evidence.')],
        ['🧩', 'A model shows an idea. Sharing it helps people solve problems together.', {type: 'scene', items: [o('model: drawing of a bridge', '🌉'), o('share: tell your team', '🗣️')], result: 'Models and sharing solve problems.'},
          choose('A drawing of a playground plan is a…', [o('model', '🧩'), o('measurement', '📏')], 0, 'A drawing that shows an idea is a model.')]
      ], [{q: 'A guess is the same as evidence.', options: tf, answer: 1}, {q: 'What is a model?', options: ['a representation of an object, process, or solution', 'a secret password'], answer: 0}],
      [['question', 'what we want to find out', '❓'], ['evidence', 'an observation or measurement that supports an idea', '🔍'], ['model', 'a representation of an object, process, or solution', '🧩']],
      {text: 'A guess is the same as evidence.', fix: 'Evidence comes from what you observe or measure.'}, 'Ask, plan, observe, record, explain, and listen.',
      'With an adult, ask a question about two cups of water (which is warmer?) and check with your hands only if it is safe, or with a thermometer.'),

    'grade-1-science-lesson-2': deck('Properties and Classification', 'I can compare observable properties and classify objects using a rule.',
      ['Objects have observable properties.', 'A sorting rule explains why objects belong together.', 'Data can be recorded in words, pictures, or simple graphs.'], [
        ['🎨', 'Properties are things you can observe: color, shape, size, texture, and weight.', {type: 'scene', items: [o('color: red', '🔴'), o('shape: round', '⚪'), o('texture: soft', '🧸')], result: 'Objects have many properties.'},
          select('Tap every property you can observe.', [ok('color', '🎨'), ok('texture', '🧶'), o('a secret wish', '💭')], 'Color and texture can be observed.')],
        ['🗂️', 'A sorting rule tells why objects go together, like “all are smooth”.', {type: 'scene', items: [o('smooth: marble', '⚪'), o('smooth: spoon', '🥄'), o('rough: bark', '🪵')], result: 'Sort by one rule at a time.'},
          choose('A marble and a spoon go together. What is the rule?', [o('both are smooth'), o('both are red')], 0, 'The rule is smooth.')],
        ['📊', 'You can record groups with words, pictures, or a simple graph.', {type: 'chart', kind: 'picture', rows: [['Smooth', 3], ['Rough', 2]], result: '3 smooth, 2 rough.'},
          choose('The graph shows smooth: 3 and rough: 2. Which group has more?', [o('smooth'), o('rough')], 0, 'Smooth has more: 3.')]
      ], [{q: 'An object can be sorted only one way.', options: tf, answer: 1}, {q: 'What does classify mean?', options: ['sort into groups using a rule', 'make something heavier'], answer: 0}],
      [['property', 'a feature that can be observed', '🔎'], ['classify', 'sort into groups using a rule', '🗂️'], ['attribute', 'a feature used for comparison', '📐']],
      {text: 'An object has only one property or can be sorted only one way.', fix: 'Objects have many properties, so they can be sorted in many ways.'}, 'Name the property, compare fairly, and explain the rule.',
      'Sort the spoons and forks in a drawer, then sort them again by size. Say the rule each time.'),

    'grade-1-science-lesson-3': deck('Heating, Cooling, and Material Changes', 'I can describe how heating and cooling change materials and identify safe uses of heat.',
      ['Heating and cooling can change materials.', 'Some changes can be reversed and some cannot.', 'Heat is useful, but adults must supervise it.'], [
        ['🌡️', 'Heating can melt things. Cooling can freeze things.', {type: 'steps', steps: ['Water in a tray', 'Cool it in the freezer', 'It becomes ice', 'Warm it: it melts again'], result: 'Heating and cooling change materials.'},
          choose('What happens to chocolate in a hot car?', [o('it melts', '🫠'), o('it freezes', '🧊')], 0, 'Heat melts chocolate.')],
        ['🔁', 'Ice can melt and freeze again (reversible). A cooked egg cannot become raw again.', {type: 'scene', items: [o('reversible: ice ↔ water', '🧊'), o('not reversible: cooked egg', '🍳')], result: 'Some changes go back; some do not.'},
          choose('Which change can be reversed?', [o('water freezing into ice', '🧊'), o('toast burning', '🍞')], 0, 'Ice can melt back into water.')],
        ['🦺', 'Heat helps us cook and stay warm. Only adults use heat in class.', {type: 'scene', items: [o('useful: cooking', '🍲'), o('useful: warm house', '🏠'), o('safe: adult only', '🧑‍🔬')], result: 'Heat is useful when adults supervise.'},
          choose('Who should use a hot plate in class?', [o('an adult', '🧑‍🔬'), o('a student alone', '🧒')], 0, 'Only adults use heat in class.')]
      ], [{q: 'Every heat change can be undone.', options: tf, answer: 1}, {q: 'What does reversible mean?', options: ['able to change back', 'very hot'], answer: 0}],
      [['heat', 'energy that can make a material warmer', '🔥'], ['reversible', 'able to change back', '🔁'], ['irreversible', 'not able to return to the original state', '🚫']],
      {text: 'Every heat change can be undone.', fix: 'Some changes, like cooking an egg, cannot go back.'}, 'Observe the starting material, the change, and whether it reverses.',
      'With an adult, freeze juice in a cup, then let it melt. Talk about whether the change went back.'),

    'grade-1-science-lesson-4': deck('Systems, Parts, and Functions', 'I can model a whole object as a system of organized parts.',
      ['A system is a whole made of connected parts.', 'Parts have functions that help the whole work.', 'Models have useful limits.'], [
        ['⚙️', 'A system is a whole thing made of parts that work together.', {type: 'scene', items: [o('whole: flashlight', '🔦'), o('part: bulb', '💡'), o('part: battery', '🔋')], result: 'Parts connect to make a system.'},
          choose('Which is a whole system?', [o('a bicycle', '🚲'), o('one bolt', '🔩')], 0, 'A bicycle is made of many parts.')],
        ['🔧', 'Each part has a function — a job that helps the whole work.', {type: 'steps', steps: ['Battery: gives power', 'Switch: turns it on', 'Bulb: makes light'], result: 'Every part has a job.'},
          choose('What is the function of a backpack strap?', [o('to carry it on your back', '🎒'), o('to make light', '💡')], 0, 'The strap helps you carry the backpack.')],
        ['📐', 'A model helps us learn, but it is not exactly like the real thing.', {type: 'scene', items: [o('model car: small, cannot drive', '🧸'), o('real car: big, can drive', '🚗')], result: 'Models have limits.'},
          choose('A toy airplane is a model. What is one limit?', [o('it cannot carry people', '✈️'), o('it has wings', '🪽')], 0, 'A model cannot do everything the real thing does.')]
      ], [{q: 'A system is just one part by itself.', options: tf, answer: 1}, {q: 'What is a function?', options: ['what a part does', 'the color of a part'], answer: 0}],
      [['system', 'a whole made of organized parts', '⚙️'], ['structure', 'a part or form of something', '🧱'], ['function', 'what a part does', '🔧']],
      {text: 'A system is just one part by itself.', fix: 'A system is the whole, made of parts that work together.'}, 'Name the whole, identify parts, and explain each function.',
      'Look at a chair or a pen at home. Name its parts and what each part does.'),

    'grade-1-science-lesson-5': deck('Pushes, Pulls, and Motion', 'I can predict and record how pushes and pulls change motion.',
      ['Pushes and pulls can start, stop, or change motion.', 'A stronger or different-direction force can change motion.', 'Predictions can be checked with recorded evidence.'], [
        ['➡️', 'A push moves something away. A pull moves something closer. Both can start or stop motion.', {type: 'scene', items: [o('push: away from you', 'arrow:push'), o('pull: toward you', 'arrow:pull')], result: 'Pushes and pulls change motion.'},
          choose('You open a door toward you. Is that a push or a pull?', [o('pull', 'arrow:pull'), o('push', 'arrow:push')], 0, 'Moving it toward you is a pull.')],
        ['💪', 'A stronger push moves an object faster or farther. A push from the side changes its direction.', {type: 'steps', steps: ['Gentle push: rolls a little', 'Strong push: rolls far', 'Side push: changes direction'], result: 'Strength and direction change motion.'},
          choose('Which push makes a ball roll farther?', [o('a strong push', '💪'), o('a gentle push', '🤏')], 0, 'A stronger push moves it farther.')],
        ['🔮', 'Predict first, then test and record what happens.', {type: 'steps', steps: ['Predict', 'Push or pull safely', 'Observe', 'Record'], result: 'Check predictions with evidence.'},
          sequence('Tap the steps in order.', [o('Predict', '🔮'), o('Test safely', '🧪'), o('Record', '📝')], 'Predict, test, record!')]
      ], [{q: 'Motion can change without any push or pull.', options: tf, answer: 1}, {q: 'What is a force?', options: ['a push or pull', 'a kind of color'], answer: 0}],
      [['force', 'a push or pull', '➡️'], ['motion', 'a change in position', '🏃'], ['predict', 'state what may happen before testing', '🔮']],
      {text: 'Motion changes without any force or interaction.', fix: 'A push or pull is needed to start, stop, or change motion.'}, 'Predict, push or pull safely, observe, and record.',
      'Roll a ball on the floor with an adult. Push gently, then harder. Talk about which went farther.'),

    'grade-1-science-lesson-6': deck('Seasons and Repeating Patterns', 'I can describe and predict the repeating pattern of seasons.',
      ['Seasons follow a repeating order.', 'Weather and living things can change with seasons.', 'Patterns help us make reasonable predictions.'], [
        ['🔁', 'Spring, summer, fall, winter — then spring again. The order repeats every year.', {type: 'tiles', tiles: ['spring', 'summer', 'fall', 'winter'], result: 'The seasons repeat in order.'},
          sequence('Tap the seasons in order, starting with spring.', [o('spring', '🌷'), o('summer', '☀️'), o('fall', '🍂'), o('winter', '❄️')], 'Spring, summer, fall, winter!')],
        ['🌳', 'In fall many leaves change color and drop. In spring many plants grow new leaves.', {type: 'scene', items: [o('spring: new leaves', '🌱'), o('summer: hot days', '☀️'), o('fall: falling leaves', '🍂'), o('winter: cold days', '❄️')], result: 'Seasons bring changes.'},
          choose('In which season do many leaves fall?', [o('fall', '🍂'), o('spring', '🌷')], 0, 'Many leaves fall in fall.')],
        ['🔮', 'Because seasons repeat, we can predict what comes next.', {type: 'steps', steps: ['Notice the season now', 'Remember the order', 'Predict the next season'], result: 'Patterns help us predict.'},
          choose('It is summer. Which season comes next?', [o('fall', '🍂'), o('spring', '🌷')], 0, 'Fall comes after summer.')]
      ], [{q: 'Weather is exactly the same every day of a season.', options: tf, answer: 1}, {q: 'What is a pattern?', options: ['something that repeats in a recognizable way', 'a single cloud'], answer: 0}],
      [['pattern', 'something that repeats in a recognizable way', '🔁'], ['season', 'a part of the year with weather and nature patterns', '🌦️'], ['predict', 'say what may happen next', '🔮']],
      {text: 'A season happens only once and has exactly the same weather everywhere.', fix: 'Seasons repeat every year, and weather can change from day to day.'}, 'Observe a pattern, record it, and use it to predict.',
      'Look at a tree near home each month. Draw it and talk about how it changes with the seasons.'),

    'grade-1-science-lesson-7': deck('Soil, Water Movement, and Weather', 'I can compare Earth materials, observe moving water, and describe weather.',
      ['Soils can differ in color, texture, and particle size.', 'Water can move soil and rock particles.', 'Weather observations help us make daily choices.'], [
        ['🪨', 'Soils can be dark or light, smooth or gritty, with tiny or big pieces.', {type: 'scene', items: [o('sand: gritty', '🏖️'), o('clay: smooth and sticky', '🟫'), o('pebbles: big pieces', '🪨')], result: 'Soils have different properties.'},
          choose('Which soil feels gritty?', [o('sand', '🏖️'), o('clay', '🟫')], 0, 'Sand feels gritty.')],
        ['💧', 'Moving water can carry small pieces of soil and rock to a new place.', {type: 'steps', steps: ['Rain falls on a hill', 'Water flows down', 'It carries soil along', 'Soil lands in a new place'], result: 'Water moves soil.'},
          choose('After a big rain, muddy water runs down a hill. What is it carrying?', [o('soil', '🟫'), o('sunlight', '☀️')], 0, 'Moving water carries soil.')],
        ['🌦️', 'We observe weather to choose what to wear and do.', {type: 'scene', items: [o('rainy: umbrella', '☔'), o('sunny: hat', '🧢'), o('cold: coat', '🧥')], result: 'Weather helps us choose.'},
          choose('It is rainy. What should you take outside?', [o('an umbrella', '☔'), o('sunglasses', '🕶️')], 0, 'An umbrella keeps you dry.')]
      ], [{q: 'All bodies of water have the same size and saltiness.', options: tf, answer: 1}, {q: 'What is erosion?', options: ['movement of soil or rock by water or wind', 'a kind of cloud'], answer: 0}],
      [['soil', 'a mixture of earth materials where plants may grow', '🟫'], ['erosion', 'movement of soil or rock particles by water or wind', '💧'], ['weather', 'what the air and sky are like now', '🌦️']],
      {text: 'All water bodies have the same properties and size.', fix: 'Puddles, ponds, rivers and oceans differ in size, and oceans are salty.'}, 'Compare properties, observe movement, and record weather evidence.',
      'With an adult, look at soil from two places with a hand lens. Compare color and texture.'),

    'grade-1-science-lesson-8': deck('Earth Resources and Water Conservation', 'I can explain how people use Earth resources and design a way to conserve water.',
      ['Rocks, soil, and water support life and daily activities.', 'Water is limited and should be conserved.', 'Small choices can protect water sources.'], [
        ['🌍', 'We use rocks to build, soil to grow food, and water to drink and wash.', {type: 'scene', items: [o('rocks: build walls', '🧱'), o('soil: grow food', '🥕'), o('water: drink', '💧')], result: 'Earth resources support life.'},
          choose('What do plants grow in?', [o('soil', '🟫'), o('glass', '🪟')], 0, 'Plants grow in soil.')],
        ['🚰', 'Clean water is limited, so we use only what we need.', {type: 'steps', steps: ['Turn the tap on', 'Use the water', 'Turn it off right away'], result: 'Conserve water: use only what you need.'},
          choose('Which choice conserves water?', [o('turn off the tap while brushing', '🚰'), o('let the tap run', '💦')], 0, 'Turning off the tap saves water.')],
        ['🛡️', 'Keeping trash out of streams and fixing drips protect our water.', {type: 'scene', items: [o('pick up trash', '🗑️'), o('fix a drip', '🔧'), o('use a rain barrel', '🛢️')], result: 'Small choices protect water.'},
          select('Tap every choice that protects water.', [ok('pick up trash near a creek', '🗑️'), ok('fix a dripping tap', '🔧'), o('pour paint in a drain', '🎨')], 'Those choices protect water.')]
      ], [{q: 'Conservation means never using a resource.', options: tf, answer: 1}, {q: 'What does conserve mean?', options: ['use carefully so it lasts', 'use as much as you want'], answer: 0}],
      [['resource', 'something from nature that people, plants, or animals use', '🌍'], ['conserve', 'use carefully so it lasts', '🚰'], ['protect', 'keep something safe from harm', '🛡️']],
      {text: 'Conservation means never using a resource.', fix: 'Conservation means using a resource carefully so it lasts.'}, 'Name the resource, explain its use, and propose a practical solution.',
      'Count how many seconds the tap runs while brushing teeth. Try to make it fewer tomorrow.'),

    'grade-1-science-lesson-9': deck('Living Things, Environments, and Food Chains', 'I can classify living things, describe environmental dependence, and model a simple food chain.',
      ['Living things have basic needs and can produce young.', 'Living and nonliving parts of an environment interact.', 'Food chains show dependence among organisms.'], [
        ['🌱', 'Living things need food, water and air, they grow, and they can have young.', {type: 'scene', items: [o('living: tree', '🌳'), o('living: rabbit', '🐇'), o('nonliving: rock', '🪨')], result: 'Living things grow and have young.'},
          choose('Which is living?', [o('a duck', '🦆'), o('a toy duck', '🧸')], 0, 'A real duck is living.')],
        ['🌞', 'Plants need sunlight, water and soil. Animals need water, air and shelter.', {type: 'scene', items: [o('sunlight', '☀️'), o('water', '💧'), o('soil', '🟫'), o('plant', '🌱')], result: 'Living things depend on nonliving things.'},
          choose('What nonliving thing does a plant need?', [o('sunlight', '☀️'), o('a pencil', '✏️')], 0, 'Plants need sunlight.')],
        ['🔗', 'A food chain shows who eats what: sun → plant → animal.', {type: 'tiles', tiles: ['sun', '→', 'grass', '→', 'cow'], result: 'Energy moves along the food chain.'},
          sequence('Build the food chain in order.', [o('sun', '☀️'), o('leaf', '🍃'), o('caterpillar', '🐛')], 'Sun → leaf → caterpillar!')]
      ], [{q: 'Anything that moves is living.', options: tf, answer: 1}, {q: 'What does a food chain show?', options: ['who gets food energy from whom', 'the color of animals'], answer: 0}],
      [['living', 'something with basic needs that can produce young', '🌱'], ['nonliving', 'a part of an environment without life processes', '🪨'], ['food chain', 'a model showing who gets food energy from whom', '🔗']],
      {text: 'Anything that moves is living.', fix: 'A rolling ball moves but is not living. Living things grow, need food, and have young.'}, 'Look for basic needs, life processes, and connections in the environment.',
      'On a walk, find two living and two nonliving things. Talk about how they depend on each other.'),

    'grade-1-science-lesson-10': deck('Animal Structures, Life Cycles, and Resemblance', 'I can connect animal structures to survival and compare animal life cycles and family traits.',
      ['Animal structures help animals meet basic needs.', 'Birds, mammals, and fish have life-cycle stages.', 'Young animals may resemble parents in some ways.'], [
        ['🦉', 'Body parts help animals survive: eyes see, ears hear, legs and wings move.', {type: 'scene', items: [o('eyes: see', '👀'), o('ears: hear', '👂'), o('wings: fly', '🪽'), o('fins: swim', '🐟')], result: 'Structures help animals meet needs.'},
          choose('What helps a fish swim?', [o('fins', '🐟'), o('feathers', '🪶')], 0, 'Fins help a fish swim.')],
        ['🐣', 'Animals grow and change: egg → chick → hen. A kitten grows into a cat.', {type: 'steps', steps: ['egg', 'chick', 'hen'], result: 'Animals have life-cycle stages.'},
          sequence('Put the frog life cycle in order.', [o('egg', '🥚'), o('tadpole', '〰️'), o('frog', '🐸')], 'Egg, tadpole, frog!')],
        ['👪', 'Young animals look like their parents in some ways, but not exactly.', {type: 'scene', items: [o('puppy: small, spotted', '🐶'), o('dog: big, spotted', '🐕')], result: 'Alike in some ways, different in others.'},
          choose('A puppy and its mother both have spots. How are they different?', [o('the puppy is smaller', '🐶'), o('they both have spots', '🐕')], 0, 'The puppy is smaller.')]
      ], [{q: 'All young animals look exactly like adult animals.', options: tf, answer: 1}, {q: 'What is a life cycle?', options: ['changes a living thing goes through', 'a kind of bicycle'], answer: 0}],
      [['structure', 'a body part with a form and function', '🦉'], ['life cycle', 'changes a living thing goes through', '🐣'], ['resemble', 'look like or share features with', '👪']],
      {text: 'All young animals look exactly like adult animals.', fix: 'Young animals may look like their parents in some ways but are not exactly the same.'}, 'Name the structure, its function, the life-cycle change, and the resemblance.',
      'Look at family photos or animal pictures. Find one way a young one looks like its parent and one way it looks different.')
  });
}());
