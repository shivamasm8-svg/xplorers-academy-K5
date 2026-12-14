/* Key Points decks for Pre-K Science Lessons 1–15 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word. Activities, practice and
   checks reuse only that lesson's key points, vocabulary word, objective and misconception
   (lms/curriculum/production/pre-k-science.js); nothing new is taught. These lessons have one
   vocabulary word and no worked example, so every deck is flagged for academic review. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var yn = function () { return [o('Yes', '✅'), o('No', '❌')]; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var HABIT = {q: 'Science ideas are learned by…', options: ['Observing, asking questions, and checking evidence', 'Guessing once'], answer: 0};
  var REVIEW = 'One vocabulary word and no worked example in this lesson; activities use key point wording only.';
  // One deck: points[i] = [icon, demo pictures, Try It]; the card title is key point i.
  function deck(title, objective, kps, vocab, points, rounds, check1) {
    return {
      status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: objective,
      points: points.map(function (p, i) { return {icon: p[0], title: kps[i], text: '', demo: {type: 'scene', items: p[1], result: kps[i]}, tryIt: p[2]}; }),
      practice: {type: 'rounds', title: 'Science practice', gate: 'Finish the science practice', done: kps[0], rounds: rounds},
      check: [check1, HABIT],
      vocabulary: [vocab],
      mistake: {text: 'Science ideas are learned by observing, asking questions, and checking evidence—not by guessing once.'},
      remember: kps[0]
    };
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'pre-k-science-lesson-1': deck('Exploring With Our Senses', 'I can use my senses to notice and describe the world.',
      ['Our eyes help us see.', 'Our ears help us hear.', 'We can use more than one sense to observe.'], ['sense', 'a way our body learns about something', '🖐️'], [
        ['👀', [o('eyes', '👀'), o('see', '🔎')], choose('Which help us see?', [o('eyes', '👀'), o('ears', '👂')], 0, 'Our eyes help us see.')],
        ['👂', [o('ears', '👂'), o('hear', '🔔')], choose('Which help us hear?', [o('eyes', '👀'), o('ears', '👂')], 1, 'Our ears help us hear.')],
        ['🖐️', [o('eyes', '👀'), o('ears', '👂')], choose('Can we use more than one sense to observe?', yn(), 0, 'We can use more than one sense to observe.')]
      ], [choose('Our eyes help us…', [o('see', '👀'), o('hear', '👂')], 0, 'Our eyes help us see.'), choose('Our ears help us…', [o('hear', '👂'), o('see', '👀')], 0, 'Our ears help us hear.')],
      {q: 'What is a sense?', options: ['A way our body learns about something', 'Guessing once'], answer: 0}),
    'pre-k-science-lesson-2': deck('Living and Nonliving Things', 'I can tell about living and nonliving things.',
      ['Living things grow and need water, air, or food.', 'A rock is nonliving.', 'We can observe living things safely.'], ['living', 'something that is alive', '🌱'], [
        ['🌱', [o('water', '💧'), o('air', '🌬️'), o('food', '🍎')], select('What do living things need? Tap water, air, and food.', [ok('water', '💧'), ok('air', '🌬️'), ok('food', '🍎'), o('rock', '🪨')], 'Living things need water, air, or food.')],
        ['🪨', [o('rock: nonliving', '🪨')], choose('Is a rock living or nonliving?', [o('living', '🌱'), o('nonliving', '🪨')], 1, 'A rock is nonliving.')],
        ['🔎', [o('observe safely', '🔎')], choose('Should we observe living things safely?', yn(), 0, 'We can observe living things safely.')]
      ], [choose('Do living things grow?', yn(), 0, 'Living things grow.'), choose('Which is nonliving?', [o('a rock', '🪨'), o('a living thing', '🌱')], 0, 'A rock is nonliving.')],
      {q: 'What does “living” mean?', options: ['Something that is alive', 'A rock'], answer: 0}),
    'pre-k-science-lesson-3': deck('What Plants Need', 'I can describe what plants need to grow.',
      ['Plants need water.', 'Plants use light and air.', 'Soil can help hold a plant’s roots.'], ['need', 'something important for growth', '🌱'], [
        ['💧', [o('plant', '🌱'), o('water', '💧')], choose('What do plants need?', [o('water', '💧'), o('roots', '🌿')], 0, 'Plants need water.')],
        ['☀️', [o('light', '☀️'), o('air', '🌬️')], choose('Do plants use light and air?', yn(), 0, 'Plants use light and air.')],
        ['🪴', [o('soil', '🟫'), o('roots', '🌿')], choose('What can soil help hold?', [o('a plant’s roots', '🌿'), o('light', '☀️')], 0, 'Soil can help hold a plant’s roots.')]
      ], [choose('What is a need?', [o('something important for growth', '🌱'), o('light', '☀️')], 0, 'A need is something important for growth.'), choose('Soil can help hold…', [o('roots', '🌿'), o('air', '🌬️')], 0, 'Soil can help hold a plant’s roots.')],
      {q: 'Plants need water. Is this true?', options: ['Yes', 'No'], answer: 0}),
    'pre-k-science-lesson-4': deck('Animals and Their Needs', 'I can describe what animals need and how they live.',
      ['Animals need water, air, and food.', 'Animals need safe places to live.', 'We observe animals without harming them.'], ['shelter', 'a safe place to live', '🏠'], [
        ['🐾', [o('water', '💧'), o('air', '🌬️'), o('food', '🍎')], select('What do animals need? Tap all three.', [ok('water', '💧'), ok('air', '🌬️'), ok('food', '🍎')], 'Animals need water, air, and food.')],
        ['🏠', [o('safe place to live', '🏠')], choose('What is a shelter?', [o('a safe place to live', '🏠'), o('food', '🍎')], 0, 'Animals need safe places to live.')],
        ['🔎', [o('observe', '🔎')], choose('How do we observe animals?', [o('without harming them', '🔎'), o('by harming them', '✋')], 0, 'We observe animals without harming them.')]
      ], [choose('Animals need water, air, and…', [o('food', '🍎'), o('harming', '✋')], 0, 'Animals need water, air, and food.'), choose('Do animals need safe places to live?', yn(), 0, 'Animals need safe places to live.')],
      {q: 'Should we harm animals when we observe them?', options: ['Yes', 'No'], answer: 1}),
    'pre-k-science-lesson-5': deck('Weather Watchers', 'I can observe and describe the weather.',
      ['We can observe clouds, wind, rain, and sunshine.', 'Weather can change.', 'A weather chart helps us record observations.'], ['weather', 'what the air and sky are like', '🌦️'], [
        ['☁️', [o('clouds', '☁️'), o('wind', '🌬️'), o('rain', '🌧️'), o('sunshine', '☀️')], select('Tap the weather we can observe.', [ok('clouds', '☁️'), ok('wind', '🌬️'), ok('rain', '🌧️'), ok('sunshine', '☀️'), o('chart', '📊')], 'We can observe clouds, wind, rain, and sunshine.')],
        ['🔄', [o('rain', '🌧️'), o('sunshine', '☀️')], choose('Can weather change?', yn(), 0, 'Weather can change.')],
        ['📊', [o('weather chart', '📊')], choose('What helps us record observations?', [o('a weather chart', '📊'), o('rain', '🌧️')], 0, 'A weather chart helps us record observations.')]
      ], [choose('What is weather?', [o('what the air and sky are like', '🌦️'), o('a chart', '📊')], 0, 'Weather is what the air and sky are like.'),
        {type: 'sequence', prompt: 'First observe the weather, then record it.', steps: [o('observe the weather', '👀'), o('record on a weather chart', '📊')], done: 'A weather chart helps us record observations.'}],
      {q: 'A weather chart helps us…', options: ['Record observations', 'Change the weather'], answer: 0}),
    'pre-k-science-lesson-6': deck('Seasons Change', 'I can notice changes that happen in seasons.',
      ['Seasons can bring changes in weather.', 'Plants and animals may change with seasons.', 'We can observe seasonal changes.'], ['season', 'a part of the year with weather patterns', '🍂'], [
        ['🍂', [o('seasons', '🍂'), o('weather', '🌦️')], choose('Can seasons bring changes in weather?', yn(), 0, 'Seasons can bring changes in weather.')],
        ['🌳', [o('plants', '🌳'), o('animals', '🐻')], select('What may change with seasons? Tap both.', [ok('plants', '🌳'), ok('animals', '🐻')], 'Plants and animals may change with seasons.')],
        ['🔎', [o('observe', '🔎')], choose('How can we learn about seasonal changes?', [o('observe', '🔎'), o('guess once', '❓')], 0, 'We can observe seasonal changes.')]
      ], [choose('What is a season?', [o('a part of the year with weather patterns', '🍂'), o('an animal', '🐻')], 0, 'A season is a part of the year with weather patterns.'), choose('Do plants and animals change with seasons?', yn(), 0, 'Plants and animals may change with seasons.')],
      {q: 'Can we observe seasonal changes?', options: ['Yes', 'No'], answer: 0}),
    'pre-k-science-lesson-7': deck('Day and Night', 'I can describe things I notice in day and night.',
      ['The sky can look different in day and night.', 'The Sun gives us daylight.', 'We can observe shadows and sky changes.'], ['day', 'the time when there is light', '☀️'], [
        ['🌗', [o('day', '☀️'), o('night', '🌙')], choose('Does the sky look different in day and night?', yn(), 0, 'The sky can look different in day and night.')],
        ['☀️', [o('Sun', '☀️'), o('daylight', '🌤️')], choose('What gives us daylight?', [o('the Sun', '☀️'), o('night', '🌙')], 0, 'The Sun gives us daylight.')],
        ['👤', [o('shadows', '👤'), o('sky changes', '🌅')], select('What can we observe? Tap both.', [ok('shadows', '👤'), ok('sky changes', '🌅')], 'We can observe shadows and sky changes.')]
      ], [choose('What is day?', [o('the time when there is light', '☀️'), o('night', '🌙')], 0, 'Day is the time when there is light.'), choose('The Sun gives us…', [o('daylight', '🌤️'), o('night', '🌙')], 0, 'The Sun gives us daylight.')],
      {q: 'When is there light?', options: ['Day', 'Night'], answer: 0}),
    'pre-k-science-lesson-8': deck('Sun, Moon, and Stars', 'I can identify common objects in the sky.',
      ['The Sun is a bright object in the sky.', 'The Moon can look different on different nights.', 'Stars are bright points we may see at night.'], ['sky', 'the space we see above us', '🌌'], [
        ['☀️', [o('Sun', '☀️'), o('sky', '🌌')], choose('Is the Sun a bright object in the sky?', yn(), 0, 'The Sun is a bright object in the sky.')],
        ['🌙', [o('Moon', '🌙'), o('Moon', '🌓')], choose('Can the Moon look different on different nights?', yn(), 0, 'The Moon can look different on different nights.')],
        ['⭐', [o('stars', '⭐'), o('night', '🌃')], choose('When may we see stars?', [o('at night', '🌃'), o('the Sun', '☀️')], 0, 'Stars are bright points we may see at night.')]
      ], [choose('What is the sky?', [o('the space we see above us', '🌌'), o('a star', '⭐')], 0, 'The sky is the space we see above us.'), select('Tap the objects we see in the sky.', [ok('Sun', '☀️'), ok('Moon', '🌙'), ok('stars', '⭐')], 'The Sun, Moon, and stars are in the sky.')],
      {q: 'Stars are bright points we may see at…', options: ['Night', 'The Moon'], answer: 0}),
    'pre-k-science-lesson-9': deck('Properties of Objects', 'I can describe what objects are like.',
      ['Objects can be hard or soft.', 'Objects can have different colors, shapes, and textures.', 'We can use our senses to compare objects.'], ['property', 'a way to describe an object', '🧱'], [
        ['🧱', [o('hard', '🧱'), o('soft', '🧸')], choose('Objects can be hard or…', [o('soft', '🧸'), o('colors', '🎨')], 0, 'Objects can be hard or soft.')],
        ['🎨', [o('colors', '🎨'), o('shapes', '🔷'), o('textures', '🧶')], select('Tap the ways objects can be different.', [ok('colors', '🎨'), ok('shapes', '🔷'), ok('textures', '🧶')], 'Objects can have different colors, shapes, and textures.')],
        ['🖐️', [o('senses', '🖐️')], choose('What can we use to compare objects?', [o('our senses', '🖐️'), o('guessing once', '❓')], 0, 'We can use our senses to compare objects.')]
      ], [choose('What is a property?', [o('a way to describe an object', '🧱'), o('an object', '📦')], 0, 'A property is a way to describe an object.'), choose('Hard and soft describe…', [o('objects', '📦'), o('senses', '🖐️')], 0, 'Objects can be hard or soft.')],
      {q: 'Can objects have different colors and shapes?', options: ['Yes', 'No'], answer: 0}),
    'pre-k-science-lesson-10': deck('Sort Objects by Properties', 'I can sort objects by how they are alike.',
      ['We can sort by color, shape, size, or texture.', 'Objects in one group share a property.', 'We can explain why objects belong together.'], ['sort', 'put things into groups', '🗂️'], [
        ['🗂️', [o('color', '🎨'), o('shape', '🔷'), o('size', '📏'), o('texture', '🧶')], select('Tap the ways we can sort.', [ok('color', '🎨'), ok('shape', '🔷'), ok('size', '📏'), ok('texture', '🧶')], 'We can sort by color, shape, size, or texture.')],
        ['🧺', [o('one group', '🧺')], choose('Do objects in one group share a property?', yn(), 0, 'Objects in one group share a property.')],
        ['💬', [o('explain', '💬')], choose('Can we explain why objects belong together?', yn(), 0, 'We can explain why objects belong together.')]
      ], [choose('What does “sort” mean?', [o('put things into groups', '🗂️'), o('explain', '💬')], 0, 'Sort means put things into groups.'), choose('We can sort by color, shape, size, or…', [o('texture', '🧶'), o('group', '🧺')], 0, 'We can sort by texture too.')],
      {q: 'Objects in one group…', options: ['Share a property', 'No property'], answer: 0}),
    'pre-k-science-lesson-11': deck('Pushes, Pulls, and Movement', 'I can describe how pushes and pulls move objects.',
      ['A push can move an object away.', 'A pull can bring an object closer.', 'Objects can move fast, slow, straight, or around.'], ['push', 'move something away', '👐'], [
        ['👐', [o('push', '👐'), o('away', '➡️')], choose('A push can move an object…', [o('away', '➡️'), o('closer', '⬅️')], 0, 'A push can move an object away.')],
        ['🧲', [o('pull', '🧲'), o('closer', '⬅️')], choose('A pull can bring an object…', [o('closer', '⬅️'), o('away', '➡️')], 0, 'A pull can bring an object closer.')],
        ['🔄', [o('fast', '⚡'), o('slow', '🐢'), o('straight', '⬆️'), o('around', '🔄')], select('How can objects move? Tap all four.', [ok('fast', '⚡'), ok('slow', '🐢'), ok('straight', '⬆️'), ok('around', '🔄')], 'Objects can move fast, slow, straight, or around.')]
      ], [choose('Which moves something away?', [o('a push', '👐'), o('a pull', '🧲')], 0, 'A push moves something away.'), choose('Which brings an object closer?', [o('a pull', '🧲'), o('a push', '👐')], 0, 'A pull can bring an object closer.')],
      {q: 'What does “push” mean?', options: ['Move something away', 'Bring something closer'], answer: 0}),
    'pre-k-science-lesson-12': deck('Water, Soil, and Rocks', 'I can observe and describe water, soil, and rocks.',
      ['Water, soil, and rocks are earth materials.', 'Earth materials can look and feel different.', 'Plants can use soil and water to grow.'], ['earth material', 'a material found in nature', '🪨'], [
        ['🪨', [o('water', '💧'), o('soil', '🟫'), o('rocks', '🪨')], select('Tap the earth materials.', [ok('water', '💧'), ok('soil', '🟫'), ok('rocks', '🪨'), o('plants', '🌱')], 'Water, soil, and rocks are earth materials.')],
        ['🖐️', [o('look', '👀'), o('feel', '🖐️')], choose('Can earth materials look and feel different?', yn(), 0, 'Earth materials can look and feel different.')],
        ['🌱', [o('soil', '🟫'), o('water', '💧'), o('plants', '🌱')], select('What can plants use to grow? Tap both.', [ok('soil', '🟫'), ok('water', '💧'), o('rocks', '🪨')], 'Plants can use soil and water to grow.')]
      ], [choose('What is an earth material?', [o('a material found in nature', '🪨'), o('a plant', '🌱')], 0, 'An earth material is a material found in nature.'), choose('Is water an earth material?', yn(), 0, 'Water is an earth material.')],
      {q: 'Plants can use soil and water to…', options: ['Grow', 'Feel different'], answer: 0}),
    'pre-k-science-lesson-13': deck('Natural Resources', 'I can name natural materials and ways people use them.',
      ['Nature gives us water, soil, wood, rocks, and air.', 'People use natural materials in many ways.', 'We should use resources carefully.'], ['resource', 'something useful', '🌳'], [
        ['🌳', [o('water', '💧'), o('soil', '🟫'), o('wood', '🪵'), o('rocks', '🪨'), o('air', '🌬️')], select('Tap what nature gives us.', [ok('water', '💧'), ok('soil', '🟫'), ok('wood', '🪵'), ok('rocks', '🪨'), ok('air', '🌬️')], 'Nature gives us water, soil, wood, rocks, and air.')],
        ['🧑‍🤝‍🧑', [o('people', '🧑‍🤝‍🧑'), o('natural materials', '🪵')], choose('Do people use natural materials in many ways?', yn(), 0, 'People use natural materials in many ways.')],
        ['💧', [o('carefully', '💧')], choose('Should we use resources carefully?', yn(), 0, 'We should use resources carefully.')]
      ], [choose('What is a resource?', [o('something useful', '🌳'), o('nature', '🏞️')], 0, 'A resource is something useful.'), choose('Does nature give us wood?', yn(), 0, 'Nature gives us water, soil, wood, rocks, and air.')],
      {q: 'Nature gives us water, soil, wood, rocks, and…', options: ['Air', 'People'], answer: 0}),
    'pre-k-science-lesson-14': deck('Caring for Earth', 'I can choose actions that care for Earth.',
      ['We can put trash in the right place.', 'We can save water and paper.', 'Caring for Earth helps people, plants, and animals.'], ['care', 'help keep something safe and healthy', '💚'], [
        ['🗑️', [o('trash', '🗑️'), o('right place', '✅')], choose('Should we put trash in the right place?', yn(), 0, 'We can put trash in the right place.')],
        ['💧', [o('water', '💧'), o('paper', '📄')], select('What can we save? Tap both.', [ok('water', '💧'), ok('paper', '📄'), o('trash', '🗑️')], 'We can save water and paper.')],
        ['🌍', [o('people', '🧑'), o('plants', '🌱'), o('animals', '🐦')], select('Caring for Earth helps… Tap all three.', [ok('people', '🧑'), ok('plants', '🌱'), ok('animals', '🐦')], 'Caring for Earth helps people, plants, and animals.')]
      ], [choose('What does “care” mean?', [o('help keep something safe and healthy', '💚'), o('trash', '🗑️')], 0, 'Care means help keep something safe and healthy.'), choose('We can save…', [o('water and paper', '💧'), o('trash', '🗑️')], 0, 'We can save water and paper.')],
      {q: 'Does caring for Earth help people, plants, and animals?', options: ['Yes', 'No'], answer: 0}),
    'pre-k-science-lesson-15': deck('Science Investigations and Safety', 'I can ask, observe, and investigate safely.',
      ['Scientists ask questions.', 'Scientists observe and describe what happens.', 'We use tools and materials safely with an adult.'], ['investigate', 'look closely to learn', '🔍'], [
        ['❓', [o('scientist', '🧑‍🔬'), o('questions', '❓')], choose('What do scientists ask?', [o('questions', '❓'), o('tools', '🔧')], 0, 'Scientists ask questions.')],
        ['🔍', [o('observe', '👀'), o('describe', '💬')], {type: 'sequence', prompt: 'Put the scientist’s steps in order.', steps: [o('ask questions', '❓'), o('observe', '👀'), o('describe what happens', '💬')], done: 'Scientists observe and describe what happens.'}],
        ['🧑‍🏫', [o('tools', '🔧'), o('adult', '🧑‍🏫')], choose('Who helps us use tools and materials safely?', [o('an adult', '🧑‍🏫'), o('no one', '🚫')], 0, 'We use tools and materials safely with an adult.')]
      ], [choose('What does “investigate” mean?', [o('look closely to learn', '🔍'), o('use tools', '🔧')], 0, 'Investigate means look closely to learn.'), choose('Do scientists observe and describe what happens?', yn(), 0, 'Scientists observe and describe what happens.')],
      {q: 'We use tools and materials safely with…', options: ['An adult', 'No one'], answer: 0})
  });
}());
