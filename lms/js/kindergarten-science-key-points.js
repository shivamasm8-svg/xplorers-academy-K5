/* Key Points decks for Kindergarten Science Lessons 1–10 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word (lms/curriculum/production/kindergarten-science.js).
   Card text, models, activities and the two-question check use that lesson's objective, vocabulary, misconception
   and safety notes, in very short sentences. Every picture has a word label. Kindergarten decks finish only after
   every card's activity and the check. Safety: hands-on and home activities are done with an adult; no heat, sharp
   tools, unknown materials or tasting for children. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var yn = ['yes', 'no'];
  var REVIEW = 'Kindergarten Science: card titles are the lesson’s key points; examples and activities are new and need academic review.';
  function deck(title, intro, kps, cards, check, vocab, mistake, remember, home) {
    return {level: 'k', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: cards.map(function (c, i) { return {icon: c[0], title: kps[i], text: c[1], demo: c[2], tryIt: c[3]}; }),
      check: check, vocabulary: vocab, mistake: mistake, remember: remember, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'kindergarten-science-lesson-1': deck('Safe Scientists Ask and Observe', 'I can ask a science question, observe safely, and record what I notice.',
      ['Scientists ask questions.', 'Safe scientists use tools carefully.', 'Observations are evidence we can record.'], [
        ['❓', 'Scientists wonder. They ask questions they can find out.', {type: 'steps', steps: ['I wonder…', 'Ask a question', 'Look and find out'], result: 'A question starts a science hunt.'},
          choose('Which one is a question?', [o('How big is the shell?', '🐚'), o('The shell is mine.', '🙋')], 0, '“How big is the shell?” is a question.')],
        ['🔍', 'Use tools gently. Ask an adult first. Never taste.', {type: 'scene', items: [o('hand lens: look closer', '🔍'), o('goggles: keep eyes safe', '🥽'), o('ask an adult', '🧑‍🏫')], result: 'Tools help us observe safely.'},
          select('Which ones keep a scientist safe? Tap them.', [ok('look with a hand lens', '🔍'), ok('ask an adult first', '🧑‍🏫'), o('taste a mystery powder', '👅')], 'Those choices keep you safe.')],
        ['📝', 'What you notice is evidence. Draw it or tell it.', {type: 'scene', items: [o('see: gray', '👀'), o('feel: bumpy', '✋'), o('draw it', '✏️')], result: 'We record what we observe.'},
          choose('Which is an observation?', [o('The rock is gray.', '🪨'), o('I wish it was gold.', '💭')], 0, 'You can see the rock is gray.')]
      ], [{q: 'Should scientists touch everything they see?', options: yn, answer: 1}, {q: 'What does observe mean?', options: ['use your senses to notice details', 'guess with your eyes closed'], answer: 0}],
      [['observe', 'use senses to notice details', '👀'], ['evidence', 'a detail that supports an idea', '🔍'], ['tool', 'an object that helps us observe or measure', '🧰']],
      {text: 'Science means touching every object we see.', fix: 'Look first. Ask an adult before you touch.'}, 'Ask, observe safely, and record evidence.',
      'With an adult, look at a leaf with a hand lens. Tell one thing you notice.'),

    'kindergarten-science-lesson-2': deck('Sort Objects by Properties', 'I can describe properties and sort objects using a rule.',
      ['Objects have observable properties.', 'A classification rule tells why objects are grouped.', 'One object can fit more than one group.'], [
        ['🎨', 'Properties are what we see and feel. Color, shape, size, texture.', {type: 'scene', items: [o('color: red', '🔴'), o('shape: round', '⚪'), o('texture: soft', '🧸'), o('size: big', '🐘')], result: 'Properties are things we can observe.'},
          choose('A pillow feels soft. Soft is its…', [o('texture', '🧶'), o('color', '🎨')], 0, 'Soft is a texture.')],
        ['🗂️', 'A rule tells why things go together.', {type: 'chart', kind: 'picture', rows: [['Red', 3], ['Blue', 2]], result: 'The rule is color: 3 red, 2 blue.'},
          choose('A leaf, a frog and a crayon are all green. What is the rule?', [o('all are green', '🟩'), o('all are big', '📏')], 0, 'The rule is color. All are green.')],
        ['🔀', 'One thing can go in two groups.', {type: 'scene', items: [o('red ball', '🔴'), o('fits: red group', '🟥'), o('fits: round group', '⚪')], result: 'A red ball fits the red group and the round group.'},
          select('A yellow ball. Tap every group it fits.', [ok('yellow things', '🟨'), ok('round things', '⚪'), o('square things', '🟦')], 'It fits yellow and round!')]
      ], [{q: 'Can we sort with no rule?', options: yn, answer: 1}, {q: 'What does classify mean?', options: ['sort into groups using a rule', 'paint a picture'], answer: 0}],
      [['property', 'a feature we can observe', '🔎'], ['classify', 'sort into groups using a rule', '🗂️'], ['texture', 'how something feels or looks', '🧶']],
      {text: 'A classification group is made by guessing with no rule.', fix: 'Pick one property. Use it as your rule.'}, 'Name the property, then explain the sorting rule.',
      'With an adult, sort socks by color. Then sort them again by size.'),

    'kindergarten-science-lesson-3': deck('Parts Make a Whole System', 'I can identify parts of a whole and explain what a part helps do.',
      ['A system is a whole made of parts.', 'Parts can have different functions.', 'A model can show how parts fit together.'], [
        ['🧩', 'A whole thing is made of parts. The parts work together.', {type: 'scene', items: [o('whole: bike', '🚲'), o('part: wheel', '🛞'), o('part: seat', '💺'), o('part: bell', '🔔')], result: 'The parts make the whole bike.'},
          choose('Which is the whole?', [o('a robot toy', '🤖'), o('one robot arm', '🦾')], 0, 'The robot toy is the whole.')],
        ['🔧', 'Each part has a job.', {type: 'steps', steps: ['Wheel: rolls', 'Seat: holds you', 'Bell: rings'], result: 'Different parts do different jobs.'},
          choose('What does a cup handle do?', [o('helps you hold it', '✋'), o('makes it sing', '🎵')], 0, 'The handle helps you hold the cup.')],
        ['🏗️', 'A model shows how parts fit together.', {type: 'steps', steps: ['Big block on the bottom', 'Small block on top', 'Roof on top'], result: 'A block model shows a house.'},
          sequence('Build a snowman model. Tap from bottom to top.', [o('big ball', '⚪'), o('middle ball', '⚪'), o('small head', '⛄')], 'Big, middle, small: a snowman!')]
      ], [{q: 'Is one wheel a whole bike?', options: yn, answer: 1}, {q: 'What is a function?', options: ['what a part does', 'the color of a part'], answer: 0}],
      [['system', 'a whole made of connected parts', '🧩'], ['structure', 'a part or form of something', '🧱'], ['function', 'what a part does', '🔧']],
      {text: 'A system has only one part.', fix: 'A system is a whole. It has many parts.'}, 'Name the whole, its parts, and what a part does.',
      'With an adult, look at a chair. Name two parts and their jobs.'),

    'kindergarten-science-lesson-4': deck('Pushes, Pulls, and Motion', 'I can describe how a push or pull changes motion.',
      ['A push or pull can start motion.', 'A force can stop or change motion.', 'Predictions can be checked by observing.'], [
        ['➡️', 'A push moves things away. A pull brings them close.', {type: 'scene', items: [o('push: away from you', 'arrow:push'), o('pull: toward you', 'arrow:pull')], result: 'Pushes and pulls make things move.'},
          choose('You pull a wagon. Where does it go?', [o('toward you', 'arrow:pull'), o('away from you', 'arrow:push')], 0, 'A pull brings it toward you.')],
        ['🛑', 'A push or pull can stop a thing. It can turn it, too.', {type: 'steps', steps: ['A ball rolls', 'A hand blocks it: it stops', 'A side push: it turns'], result: 'Forces stop and turn moving things.'},
          choose('A ball rolls to you. How can you stop it?', [o('put out your hands gently', '🙌'), o('just look at it', '👀')], 0, 'Your hands push on it. It stops.')],
        ['🔮', 'First predict. Then try it and watch.', {type: 'steps', steps: ['Predict', 'Push gently', 'Observe', 'Record'], result: 'We check a prediction by observing.'},
          sequence('Tap the steps in order.', [o('Predict', '🔮'), o('Try it', '✋'), o('Watch', '👀')], 'Predict, try, watch!')]
      ], [{q: 'A ball sits still. Will it start rolling by itself?', options: yn, answer: 1}, {q: 'What is a force?', options: ['a push or a pull', 'a loud sound'], answer: 0}],
      [['force', 'a push or pull', '➡️'], ['motion', 'a change in position', '🏃'], ['predict', 'say what may happen before it happens', '🔮']],
      {text: 'A moving object changes motion without a push or pull.', fix: 'A push or pull changes how a thing moves.'}, 'Predict, push or pull, observe, and record.',
      'With an adult, roll a ball on the floor. Push it softly, then a bit harder. Watch.'),

    'kindergarten-science-lesson-5': deck('Light, Heat, and Changes', 'I can describe how light helps us see and how heat can change materials.',
      ['Objects are easier to see when a light source is present.', 'Some materials let light pass through.', 'Heat can cause observable changes; adults handle heat.'], [
        ['💡', 'A light source gives off light. Light helps us see.', {type: 'scene', items: [o('Sun', '☀️'), o('lamp', '💡'), o('flashlight', '🔦')], result: 'Light sources help us see.'},
          choose('Which one is a light source?', [o('flashlight', '🔦'), o('teddy bear', '🧸')], 0, 'A flashlight gives off light.')],
        ['🪟', 'Light goes through clear things. Blocked light makes a shadow.', {type: 'scene', items: [o('window: light goes through', '🪟'), o('wood door: light is blocked', '🚪'), o('shadow: a dark spot', '🌑')], result: 'Some things let light through.'},
          select('Tap every thing you can see through.', [ok('window', '🪟'), ok('glass jar', '🫙'), o('wood block', '🧱')], 'Light goes through the window and the jar.')],
        ['🌡️', 'Heat can melt things. Only adults use heat.', {type: 'steps', steps: ['Ice cube in the sun', 'It gets warm', 'It melts into water'], result: 'Heat makes changes we can see.'},
          choose('Who uses the hot stove?', [o('an adult', '🧑‍🍳'), o('a kid', '🧒')], 0, 'Only adults use heat.')]
      ], [{q: 'Can a cooked egg become raw again?', options: yn, answer: 1}, {q: 'What is a light source?', options: ['something that gives off light', 'something that is dark'], answer: 0}],
      [['light source', 'something that gives off light', '💡'], ['shadow', 'a dark area made when light is blocked', '🌑'], ['change', 'when something becomes different', '🔁']],
      {text: 'Every change caused by heat can be undone.', fix: 'Some changes cannot go back. A cooked egg stays cooked.'}, 'Look for the light source, the blocked light, and the change.',
      'With an adult, shine a flashlight on your hand. Make a shadow on the wall.'),

    'kindergarten-science-lesson-6': deck('Patterns in the Sky and Weather', 'I can describe patterns in day and night, the sky, and weather.',
      ['Day and night repeat in a pattern.', 'The sky has observable objects and clouds.', 'Weather can change and affect daily choices.'], [
        ['🌗', 'Day, then night, then day again. It repeats.', {type: 'tiles', tiles: ['day', 'night', 'day', 'night'], result: 'Day and night repeat.'},
          choose('It is night now. What comes next?', [o('day', '☀️'), o('another night', '🌙')], 0, 'Day comes after night.')],
        ['☁️', 'We see the Sun, Moon, stars, and clouds. Never stare at the Sun.', {type: 'scene', items: [o('day: Sun', '☀️'), o('day: clouds', '☁️'), o('night: Moon', '🌙'), o('night: stars', '⭐')], result: 'The sky has things to observe.'},
          choose('Look up at bedtime. Which one shines?', [o('stars', '⭐'), o('a rainbow', '🌈')], 0, 'Stars shine at night.')],
        ['🌦️', 'Weather changes. It helps us choose what to wear.', {type: 'chart', kind: 'picture', rows: [['Sunny', 3], ['Rainy', 1], ['Cloudy', 1]], result: 'This week had 3 sunny days.'},
          choose('It is snowy. What do you wear?', [o('a warm coat', '🧥'), o('shorts', '🩳')], 0, 'A coat keeps you warm.')]
      ], [{q: 'Does the weather change from day to day?', options: yn, answer: 0}, {q: 'What is a pattern?', options: ['something that repeats', 'something that never comes back'], answer: 0}],
      [['pattern', 'something that repeats', '🔁'], ['weather', 'what the air and sky are like now', '🌦️'], ['season', 'a part of the year with weather patterns', '🍂']],
      {text: 'Weather is always the same each day.', fix: 'Weather can change from day to day.'}, 'Observe the pattern and record what you notice.',
      'With an adult, look at the sky each morning for a week. Draw the weather.'),

    'kindergarten-science-lesson-7': deck('Rocks, Soil, Water, and Air', 'I can describe Earth materials and explain how people, plants, or animals use them.',
      ['Earth materials have observable properties.', 'Rocks, soil, and water are useful resources.', 'Air is around us and wind is moving air.'], [
        ['🪨', 'Rocks, soil, and water look and feel different.', {type: 'scene', items: [o('rock: hard', '🪨'), o('soil: crumbly', '🟫'), o('water: wet', '💧')], result: 'We can observe Earth materials.'},
          choose('Which one feels hard?', [o('rock', '🪨'), o('water', '💧')], 0, 'A rock feels hard.')],
        ['🌍', 'We use Earth materials every day.', {type: 'scene', items: [o('rocks: build', '🧱'), o('soil: grow food', '🥕'), o('water: drink', '🚰')], result: 'Earth materials are resources.'},
          select('Tap every job water can do for us.', [ok('drinking', '🚰'), ok('washing hands', '🧼'), o('building a wall', '🧱')], 'We drink and wash with water.')],
        ['🌬️', 'Air is all around us. Wind is moving air.', {type: 'steps', steps: ['Air is around us', 'Wind moves the air', 'A kite flies up'], result: 'We see what the wind moves.'},
          choose('How can you tell it is windy?', [o('leaves blow', '🍃'), o('rocks are gray', '🪨')], 0, 'Blowing leaves show wind.')]
      ], [{q: 'Can air be there when we cannot see it?', options: yn, answer: 0}, {q: 'What is soil?', options: ['material where plants can grow', 'a kind of cloud'], answer: 0}],
      [['resource', 'something useful from nature', '🌍'], ['soil', 'material where plants can grow', '🟫'], ['wind', 'moving air', '🌬️']],
      {text: 'Air cannot be present unless we can see it.', fix: 'Air is all around us. We cannot see it.'}, 'Observe the material, record evidence, and think about its use.',
      'With an adult, hold a ribbon outside. Watch the wind move it.'),

    'kindergarten-science-lesson-8': deck('Living and Nonliving Things', 'I can classify living and nonliving things and describe basic needs.',
      ['Living things have basic needs.', 'Nonliving parts can help form an environment.', 'Living things depend on one another and their surroundings.'], [
        ['🌱', 'Living things need food, water, and air. They grow.', {type: 'scene', items: [o('living: dog', '🐕'), o('living: tree', '🌳'), o('nonliving: ball', '⚽')], result: 'Living things have needs.'},
          choose('Which one needs food and water?', [o('a kitten', '🐱'), o('a toy kitten', '🧸')], 0, 'A real kitten is living.')],
        ['🏞️', 'Water, rocks, and sunlight help make a home.', {type: 'scene', items: [o('water', '💧'), o('rocks', '🪨'), o('sunlight', '☀️'), o('frog', '🐸')], result: 'Nonliving parts help make the pond.'},
          select('Tap the nonliving parts of the pond.', [ok('water', '💧'), ok('rock', '🪨'), o('frog', '🐸')], 'Water and rocks are nonliving.')],
        ['🔗', 'Living things need each other. They need their home, too.', {type: 'steps', steps: ['The Sun shines', 'Grass grows', 'A rabbit eats the grass'], result: 'The rabbit depends on the grass.'},
          choose('A bee visits flowers to get…', [o('food', '🌼'), o('a bed', '🛏️')], 0, 'Bees get food from flowers.')]
      ], [{q: 'A wind-up toy moves. Does it need food?', options: yn, answer: 1}, {q: 'What does depend mean?', options: ['need or rely on something', 'run very fast'], answer: 0}],
      [['living', 'something with basic needs that can produce young', '🌱'], ['nonliving', 'a part of the environment without basic needs', '🪨'], ['depend', 'need or rely on something', '🔗']],
      {text: 'Anything that moves is living.', fix: 'Moving is not enough. Living things grow and have needs.'}, 'Look for needs and life processes, not movement alone.',
      'With an adult, walk outside. Find two living and two nonliving things.'),

    'kindergarten-science-lesson-9': deck('Plant Parts and Plant Needs', 'I can name plant parts, describe plant needs, and order a plant life cycle.',
      ['Plants need air, sunlight, water, soil nutrients, and space.', 'Roots, stems, and leaves have different roles.', 'A plant changes through stages in a life cycle.'], [
        ['☀️', 'Plants need air, sun, water, good soil, and space.', {type: 'scene', items: [o('air', '🌬️'), o('sunlight', '☀️'), o('water', '💧'), o('soil', '🟫'), o('space', '↔️')], result: 'Plants have needs.'},
          select('Tap the things that help a plant live.', [ok('water', '💧'), ok('sunlight', '☀️'), o('a sock', '🧦')], 'Plants need water and sunlight.')],
        ['🌿', 'Roots hold and drink. Stems hold up. Leaves catch light.', {type: 'steps', steps: ['Roots: hold on and take in water', 'Stem: holds the plant up', 'Leaves: catch sunlight'], result: 'Each part has a job.'},
          choose('Which part grows under the ground?', [o('roots', '🫚'), o('leaves', '🍃')], 0, 'Roots grow under the ground.')],
        ['🌻', 'A plant grows in stages.', {type: 'steps', steps: ['seed', 'sprout', 'young plant', 'plant with a flower'], result: 'Plants change as they grow.'},
          sequence('Tap the stages in order.', [o('seed', '🫘'), o('sprout', '🌱'), o('big plant', '🪴')], 'Seed, sprout, big plant!')]
      ], [{q: 'Are roots just for decoration?', options: yn, answer: 1}, {q: 'What do we call the stages a plant grows through?', options: ['a life cycle', 'a shadow'], answer: 0}],
      [['root', 'part that helps anchor and take in water', '🫚'], ['stem', 'part that supports and carries water', '🌿'], ['life cycle', 'changes a living thing goes through', '🔄']],
      {text: 'Plant roots are only for decoration.', fix: 'Roots hold the plant. They take in water.'}, 'Name the part, its job, and the life-cycle stage.',
      'With an adult, plant a bean seed in a cup. Water it and watch it grow.'),

    'kindergarten-science-lesson-10': deck('Animal Structures and Life Cycles', 'I can describe how animal structures help animals and compare young animals with parents.',
      ['Animal structures help animals see, hear, move, or grasp.', 'Animals have life-cycle changes.', 'Young animals may resemble their parents in some ways.'], [
        ['🦉', 'Body parts help animals. Eyes see. Ears hear. Legs move.', {type: 'scene', items: [o('eyes: see', '👀'), o('ears: hear', '👂'), o('legs: move', '🦵'), o('hands: grasp', '🖐️')], result: 'Body parts help animals live.'},
          choose('What helps a bird fly?', [o('wings', '🪽'), o('ears', '👂')], 0, 'Wings help a bird fly.')],
        ['🦋', 'Animals grow and change.', {type: 'steps', steps: ['egg', 'caterpillar', 'chrysalis', 'butterfly'], result: 'A butterfly changes as it grows.'},
          sequence('Tap the chicken stages in order.', [o('egg', '🥚'), o('chick', '🐤'), o('hen', '🐔')], 'Egg, chick, hen!')],
        ['👪', 'Babies look like parents in some ways. Not in every way.', {type: 'scene', items: [o('kitten: small, striped', '🐱'), o('cat: big, striped', '🐈')], result: 'Same stripes. Different size.'},
          choose('A calf and its mother cow. How are they different?', [o('the calf is smaller', '🐄'), o('both have four legs', '🦵')], 0, 'The calf is smaller.')]
      ], [{q: 'Do all baby animals look just like adults?', options: yn, answer: 1}, {q: 'What does resemble mean?', options: ['look like', 'eat a lot'], answer: 0}],
      [['structure', 'a body part', '🦵'], ['survive', 'stay alive and meet basic needs', '❤️'], ['resemble', 'look like or share features with', '👪']],
      {text: 'All young animals look exactly like adult animals.', fix: 'Young animals can look different. Many change as they grow.'}, 'Notice the structure, its function, and the life-cycle change.',
      'With an adult, look at animal pictures. Find a baby and its parent.')
  });
}());
