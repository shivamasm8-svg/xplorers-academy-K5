/* Key Points decks for Grade 5 Science Lessons 1–10 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word (lms/curriculum/production/grade-5-science.js).
   The published Grade 5 lessons share the same three key points, vocabulary and misconception, and give only
   placeholder TEKS statements, so card text, models, activities and the two-question check apply those key points
   to each lesson's own TEKS codes (TEA Chapter 112, Grade 5, adopted 2021; codes and topics need academic review).
   Safety follows the lessons' notes: hands-on and home activities are “with an adult”; students never heat, cut,
   taste or handle unknown materials, never use flames, sharp tools, wall outlets or lasers, never handle wild
   animals, and never look at the Sun. Every picture has a word label. Grade 5 decks finish only after every
   card's activity and the check. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var tf = ['true', 'false'];
  var REVIEW = 'Grade 5 Science: card titles are the lesson’s key points (the same three in every published lesson); examples, models and activities follow each lesson’s TEKS codes, are new, and need academic review. Several lesson titles do not match their TEKS codes.';
  // The published key points, vocabulary, misconception and reminder (identical in all ten lessons).
  var KP = ['Science explanations use observations, measurements, models, and evidence.', 'Safe investigations use appropriate tools, materials, and adult guidance.',
    'Patterns, systems, cause and effect, and structure and function help explain the natural world.'];
  var VOCAB = [['evidence', 'an observation or measurement that supports an explanation', '🔍'], ['model', 'a representation used to explain or test an idea', '🧩'], ['system', 'a whole made of parts that interact', '⚙️']];
  var MISTAKE = 'A guess is evidence, or a model is exactly the same as the real object.';
  var REMEMBER = 'Ask, plan safely, observe, record, explain, and check the evidence.';
  function deck(title, intro, cards, check, extraWord, fix, home) {
    return {level: 'g5', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: cards.map(function (c, i) { return {icon: c[0], title: KP[i], text: c[1], demo: c[2], tryIt: c[3]}; }),
      check: check, vocabulary: VOCAB.concat([extraWord]), mistake: {text: MISTAKE, fix: fix}, remember: REMEMBER, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-5-science-lesson-1': deck('Questions, Safety, and Evidence', 'I can ask questions, investigate safely, and use evidence.', [
        ['🔍', 'A fair experiment changes one variable, measures another, and keeps everything else the same.', {type: 'steps', steps: ['Ask: Does ramp height change how far a car rolls?', 'Change: the ramp height only', 'Measure: the distance in centimeters', 'Repeat: three trials at each height'], result: 'Repeated measurements become reliable evidence.'},
          choose('In the ramp test, which variable is measured?', [o('the distance the car rolls', '📏'), o('the height of the ramp', '📐')], 0, 'You change the height and measure the distance.')],
        ['🦺', 'Choose the right tool, wear safety equipment when directed, and follow your adult’s directions.', {type: 'scene', items: [o('volume: graduated cylinder', '🧪'), o('mass: balance', '⚖️'), o('force: spring scale', '🪝'), o('eyes: goggles', '🥽')], result: 'Each tool measures one kind of property.'},
          select('Tap every safe choice.', [ok('wear goggles when directed', '🥽'), ok('wipe up spills right away', '🧽'), o('taste a solution to identify it', '👅')], 'Goggles and quick clean-up keep everyone safe.')],
        ['📊', 'Measurements recorded in a table can reveal a cause-and-effect pattern.', {type: 'chart', kind: 'bar', rows: [['Low ramp (cm rolled)', 80], ['Middle ramp (cm rolled)', 150], ['High ramp (cm rolled)', 220]], result: 'Higher ramps made the car roll farther.'},
          choose('What pattern does the ramp chart show?', [o('higher ramp, longer roll', '📈'), o('higher ramp, shorter roll', '📉')], 0, 'The distance grew as the ramp got higher.')]
      ], [{q: 'A guess counts as evidence.', options: tf, answer: 1}, {q: 'Which tool measures the volume of a liquid?', options: ['graduated cylinder', 'spring scale'], answer: 0}],
      ['variable', 'a factor that can change in an experiment', '🔀'],
      'Evidence comes from repeated observations and measurements. A model helps explain, but it is not the real object.',
      'With an adult, roll a toy car down a book ramp at two heights. Measure each roll three times and compare.'),

    'grade-5-science-lesson-2': deck('Models, Data, and Design', 'I can use models, data, and criteria to improve a design.', [
        ['🧩', 'Every model has advantages and limitations, such as its size, scale, and materials.', {type: 'scene', items: [o('model: lamp and globe', '🌐'), o('advantage: shows day and night', '🌗'), o('limitation: far too close together', '📏'), o('limitation: plastic, not rock', '🧱')], result: 'A model helps explain, but it is not exact.'},
          choose('A globe sits 1 meter from a lamp. What limitation does this show?', [o('the real Sun is much farther away', '🔭'), o('the globe is round', '⚪')], 0, 'The scale of distance is wrong in the model.')],
        ['🦺', 'Test a prototype safely, step by step, with approved materials and an adult.', {type: 'steps', steps: ['Build a lunch box from approved materials', 'Put in a cold pack', 'Read a thermometer every 30 minutes', 'Record the temperatures in a table'], result: 'Careful, repeated readings give data to judge the design.'},
          sequence('Put the prototype test in order.', [o('Build the prototype', '🛠️'), o('Measure the temperature', '🌡️'), o('Record the data', '📝')], 'Build, measure, record!')],
        ['📈', 'Calculations such as averages help compare trials and spot errors.', {type: 'chart', kind: 'bar', rows: [['Trial 1 (cm)', 120], ['Trial 2 (cm)', 130], ['Trial 3 (cm)', 140]], result: 'The mean distance is 130 cm.'},
          choose('Trial 4 rolled only 20 cm because the car hit a shoe. What is that?', [o('a source of error', '⚠️'), o('a new pattern', '📈')], 0, 'An accident in the setup is a source of error.')]
      ], [{q: 'A model is exactly the same as the real object.', options: tf, answer: 1}, {q: 'Which display best shows a change over time?', options: ['a line graph', 'a Venn diagram'], answer: 0}],
      ['prototype', 'a first working version of a design that can be tested', '🛠️'],
      'A claim needs data as evidence. A model or prototype is useful, but it has limits compared with the real thing.',
      'With an adult, wrap one ice cube in a cloth and leave one bare. Check every 10 minutes and record which lasts longer.'),

    'grade-5-science-lesson-3': deck('Science in Society and Patterns', 'I can use patterns, evidence, and communication in science.', [
        ['🗣️', 'Explain results with data, then share them in a format that suits your audience.', {type: 'scene', items: [o('talk: share with the class', '🗣️'), o('poster: chart and title', '🖼️'), o('notebook: written explanation', '📓')], result: 'The same evidence can be shared in many formats.'},
          choose('Which statement uses evidence?', [o('Filter Y cleared the water in 90 seconds.', '⏱️'), o('Filter Y is the coolest one.', '😎')], 0, 'A measured time is evidence.')],
        ['🦺', 'Judge a design by its criteria, and never drink water from a filter test.', {type: 'scene', items: [o('criterion: water looks clear', '💧'), o('criterion: under 2 minutes', '⏱️'), o('criterion: 5 tokens or less', '🪙'), o('safety: never drink test water', '🚫')], result: 'A good design meets every criterion safely.'},
          choose('Filter Z is fast but the water stays cloudy. Does it meet the criteria?', [o('no, the water is not clear', '❌'), o('yes, because it is fast', '✅')], 0, 'A design must meet every criterion.')],
        ['💡', 'Discoveries cause changes in science and in everyday life.', {type: 'steps', steps: ['Discovery: microscopes show tiny living things', 'Science: some microbes cause disease', 'Society: people wash hands and clean water'], result: 'One discovery changed health habits around the world.'},
          choose('Which habit came from learning about germs?', [o('washing hands with soap', '🧼'), o('wearing a hat', '🧢')], 0, 'Soap removes germs you cannot see.')]
      ], [{q: 'In a science discussion, how do you respond to an idea you disagree with?', options: ['ask for the evidence politely', 'talk louder than the speaker'], answer: 0}, {q: 'A strong explanation is supported by data.', options: tf, answer: 0}],
      ['criteria', 'the goals a design must meet to be successful', '✅'],
      'An explanation needs evidence, not a guess. A model or plan helps, but it is not the real result.',
      'Ask an adult about a discovery or invention that changed their life. Talk about life before and after it.'),

    'grade-5-science-lesson-4': deck('Matter and Its Properties', 'I can classify matter using observable properties.', [
        ['🔌', 'Testing many objects can reveal a pattern in their properties.', {type: 'scene', items: [o('copper wire: bulb lit', '🔌'), o('aluminum foil: bulb lit', '🥫'), o('plastic straw: no light', '🥤'), o('wooden stick: no light', '🪵')], result: 'The metal objects conducted electricity; the others did not.'},
          choose('What pattern do the circuit results show?', [o('metals conducted electricity', '🔌'), o('long objects conducted electricity', '📏')], 0, 'Every object that lit the bulb was metal.')],
        ['👩‍🔬', 'Scientists and engineers use tools and safety rules to test materials.', {type: 'scene', items: [o('materials engineer: tests properties', '🧪'), o('hydrologist: studies water', '💧'), o('geologist: studies rocks', '🪨'), o('everyone: follows safety rules', '🦺')], result: 'STEM workers test and measure matter every day.'},
          choose('Which STEM worker studies rocks and landforms?', [o('a geologist', '🪨'), o('a pilot', '✈️')], 0, 'Geologists study rocks and landforms.')],
        ['⚙️', 'A system works because its parts depend on each other.', {type: 'steps', steps: ['System: a sealed jar terrarium', 'Parts: soil, plants, water, light', 'Cause: no light for weeks', 'Effect: plants cannot make food'], result: 'Changing one part changed the whole system.'},
          choose('The terrarium’s soil dries out. Predict the effect.', [o('the plants wilt', '🥀'), o('the jar gets heavier', '🏋️')], 0, 'Plants need water held in the soil.')]
      ], [{q: 'Mass and volume are physical properties you can measure.', options: tf, answer: 0}, {q: 'On a map, 1 cm stands for 10 m. What does 3 cm stand for?', options: ['30 m', '3 m'], answer: 0}],
      ['property', 'a feature of matter you can observe, measure, or test', '🔎'],
      'Test properties to get evidence instead of guessing. A model of a system shows its parts but is not the real system.',
      'With an adult, collect five safe objects. Test which ones a magnet pulls and record your results in a table.'),

    'grade-5-science-lesson-5': deck('Changes in Matter', 'I can explain how heating, cooling, and force change materials.', [
        ['🧲', 'Mixtures keep the properties of their parts, so we can separate them.', {type: 'steps', steps: ['Mix iron filings and sand', 'Put a magnet inside a plastic bag', 'Pass it over the mixture', 'Iron sticks; sand stays behind'], result: 'Iron kept its magnetism inside the mixture.'},
          choose('Why does a magnet separate iron filings from sand?', [o('iron keeps its magnetic property', '🧲'), o('sand turns into iron', '🔄')], 0, 'Each part of a mixture keeps its properties.')],
        ['🦺', 'Test conductors and insulators with a battery kit, never a wall outlet.', {type: 'scene', items: [o('conductor: copper wire', '🔌'), o('conductor: aluminum foil', '🥫'), o('insulator: rubber glove', '🧤'), o('insulator: wooden spoon', '🥄')], result: 'Metals conduct; rubber and wood insulate.'},
          select('Tap every insulator.', [ok('rubber glove', '🧤'), ok('wooden spoon', '🥄'), o('copper wire', '🔌')], 'Rubber and wood slow electricity and heat.')],
        ['♻️', 'In a closed system, matter cycles but the total mass stays the same.', {type: 'chart', kind: 'bar', rows: [['Sealed jar, day 1 (g)', 500], ['Sealed jar, day 7 (g)', 500]], result: 'Water moved inside the jar, but no mass was lost.'},
          choose('Water drops form on the lid of a sealed jar. Where did they come from?', [o('water that evaporated from the soil', '💧'), o('new water made from nothing', '✨')], 0, 'The water cycled; it did not appear from nothing.')]
      ], [{q: 'A floating block is less dense than water.', options: tf, answer: 0}, {q: 'Which material is a good conductor of electricity?', options: ['copper', 'rubber'], answer: 0}],
      ['mixture', 'two or more substances combined that keep their own properties', '🥣'],
      'Test properties for evidence before you classify. A drawing of particles is a model, not the real material.',
      'With an adult, stir sand into a jar of water. Watch for five minutes and record what the sand does.'),

    'grade-5-science-lesson-6': deck('Forces and Motion', 'I can investigate gravity, magnetism, pushes, and pulls.', [
        ['⚖️', 'Dissolved salt is still there, so a solution’s mass equals the parts added together.', {type: 'tiles', tiles: ['200 g water', '+', '10 g salt', '=', '210 g salt water'], result: 'Matter is conserved when a solution forms.'},
          choose('You dissolve 5 g of sugar in 100 g of water. What is the total mass?', [o('105 g', '⚖️'), o('100 g', '🚫')], 0, 'The sugar’s mass is still there.')],
        ['🪢', 'Balanced forces cause no change in motion; unbalanced forces change it.', {type: 'scene', items: [o('equal pulls: rope stays still', 'arrow:pull'), o('book on table: stays still', '📕'), o('kick: ball speeds up', 'arrow:push'), o('gravity: pulls objects down', '⬇️')], result: 'Only unbalanced forces change motion.'},
          choose('Both teams pull a rope equally hard. What happens?', [o('the rope stays still', '🟰'), o('the rope moves to one side', '➡️')], 0, 'Equal, opposite forces are balanced.')],
        ['⚡', 'Energy changes form as it moves through a system.', {type: 'steps', steps: ['Light energy from the Sun', 'Electrical energy in the solar panel wires', 'Motion energy in the spinning fan'], result: 'The energy changed form at each step.'},
          sequence('Put the flashlight energy changes in order.', [o('chemical energy in the battery', '🔋'), o('electrical energy in the wires', '🔌'), o('light energy from the bulb', '💡')], 'Battery, wires, bulb!')]
      ], [{q: 'When salt dissolves in water, the salt’s mass disappears.', options: tf, answer: 1}, {q: 'A ball at rest is kicked and speeds away. The forces were…', options: ['unbalanced', 'balanced'], answer: 0}],
      ['balanced forces', 'equal forces in opposite directions that cause no change in motion', '🪢'],
      'Measure before and after a change for evidence. A drawn force arrow is a model, not the real push or pull.',
      'With an adult, make a balloon rocket on a string. Try two amounts of air and measure how far it goes.'),

    'grade-5-science-lesson-7': deck('Sound and Light', 'I can explain vibrations, sound, and light.', [
        ['💡', 'A bulb lights only when the circuit makes a closed, complete path.', {type: 'steps', steps: ['Battery', 'Wire to the bulb', 'Bulb', 'Wire back to the battery'], result: 'A closed loop lets electricity flow, so the bulb lights.'},
          choose('One wire comes loose from the battery. What happens?', [o('the bulb goes out', '🌑'), o('the bulb gets brighter', '🔆')], 0, 'An open circuit stops the flow.')],
        ['🔦', 'Light travels in straight lines and can be reflected, refracted, or absorbed. Never use lasers.', {type: 'scene', items: [o('reflected: mirror', '🪞'), o('refracted: straw in water', '🥤'), o('absorbed: dark shirt warms', '👕'), o('straight lines: sharp shadow', '🧱')], result: 'Light behaves in a few predictable ways.'},
          choose('A pencil looks bent in a glass of water. What is light doing?', [o('refracting', '🥤'), o('being absorbed', '👕')], 0, 'Light bends as it passes from water into air.')],
        ['🌍', 'Earth rotates once about every 24 hours, causing day, night, and moving shadows.', {type: 'chart', kind: 'bar', rows: [['9 a.m. shadow (cm)', 150], ['Noon shadow (cm)', 40], ['3 p.m. shadow (cm)', 120]], result: 'Shadows are shortest when the Sun is highest.'},
          choose('Why does the Sun seem to move across the sky?', [o('Earth spins on its axis', '🌍'), o('the Sun circles Earth each day', '☀️')], 0, 'Earth’s rotation makes the Sun appear to move.')]
      ], [{q: 'The Sun and the ocean work together to drive the water cycle.', options: tf, answer: 0}, {q: 'A bulb lights in an open circuit.', options: tf, answer: 1}],
      ['refraction', 'the bending of light as it passes from one material into another', '🥤'],
      'Use observations and data as evidence. A lamp-and-globe model shows rotation but not the real distances.',
      'With an adult, mark a stick’s shadow outside at three times on one sunny day. Measure each shadow. Never look at the Sun.'),

    'grade-5-science-lesson-8': deck('Sun, Sky, and Weather', 'I can model sky objects and use weather data.', [
        ['🪨', 'Layers of sediment pressed together over time form sedimentary rock.', {type: 'steps', steps: ['Wind and water break rock into sediment', 'Water carries sediment and drops it in layers', 'New layers press down on old layers', 'Layers cement into sedimentary rock'], result: 'Sedimentary rock forms slowly, layer by layer.'},
          sequence('Put rock formation in order.', [o('break rock into sediment', '🌬️'), o('drop sediment in layers', '🌊'), o('press layers into rock', '🪨')], 'Break, drop, press!')],
        ['🦺', 'Model erosion safely in a stream table with an adult and slow-moving water.', {type: 'scene', items: [o('canyon: water wears rock away', '🏜️'), o('delta: river drops sediment', '🌊'), o('sand dune: wind piles sand', '🏖️'), o('stream table: tilt gently, pour slowly', '🧑‍🏫')], result: 'Wind and water shape landforms over time.'},
          choose('In a stream table, sand piles up at the low end. Which landform does that model?', [o('a delta', '🌊'), o('a canyon', '🏜️')], 0, 'Dropped sediment at the end of a river builds a delta.')],
        ['♻️', 'Data show how conservation solutions protect natural resources.', {type: 'chart', kind: 'bar', rows: [['Paper thrown away before (kg)', 12], ['Paper thrown away after (kg)', 5]], result: 'The recycling plan cut paper waste by 7 kg a week.'},
          select('Tap every renewable resource.', [ok('sunlight', '☀️'), ok('wind', '🌬️'), o('coal', '⛏️')], 'Sunlight and wind are replaced by nature.')]
      ], [{q: 'Coal formed from ancient plants buried for millions of years.', options: tf, answer: 0}, {q: 'Which resource is nonrenewable?', options: ['natural gas', 'wind'], answer: 0}],
      ['sediment', 'small pieces of rock, soil, or shells moved by wind, water, or ice', '🏖️'],
      'Use measured data as evidence. A stream table is a model of a river, but it is much smaller and faster.',
      'With an adult, read your water meter on two days. Try one water-saving habit and compare the readings.'),

    'grade-5-science-lesson-9': deck('Earth Resources and Weathering', 'I can explain moving soil, severe weather, and conservation.', [
        ['🕸️', 'A food web shows how energy flows, so we can predict effects of a change.', {type: 'tiles', tiles: ['Sun', '→', 'grass', '→', 'rabbit', '→', 'coyote'], result: 'Energy flows from the Sun to plants, then to animals.'},
          choose('Most rabbits die from a disease. What happens to the coyotes?', [o('they have less food', '🦊'), o('they have more food', '🍖')], 0, 'Coyotes get energy by eating rabbits.')],
        ['🦺', 'Observe ecosystems from a safe distance; never touch wild animals or nests.', {type: 'scene', items: [o('biotic: birds and insects', '🐦'), o('abiotic: sunlight and water', '☀️'), o('tool: binoculars', '🔭'), o('rule: look, do not touch', '🚫')], result: 'Safe observers record interactions without disturbing them.'},
          select('Tap every abiotic (nonliving) factor.', [ok('sunlight', '☀️'), ok('water', '💧'), o('frog', '🐸')], 'Sunlight and water are nonliving factors.')],
        ['🦷', 'Structures and behaviors help different species survive in the same environment.', {type: 'scene', items: [o('rabbit: flat teeth grind plants', '🐇'), o('coyote: pointed teeth tear meat', '🦊'), o('instinct: spider spins a web', '🕷️'), o('learned: raccoon opens a lid', '🦝')], result: 'Each structure or behavior matches how the animal survives.'},
          choose('A baby sea turtle crawls to the ocean without being taught. That behavior is…', [o('instinctual', '🐢'), o('learned', '🎓')], 0, 'Animals are born knowing instinctual behaviors.')]
      ], [{q: 'Planting native trees along a creek can help the ecosystem.', options: tf, answer: 0}, {q: 'Which is a biotic factor?', options: ['algae', 'sunlight'], answer: 0}],
      ['abiotic', 'a nonliving part of an ecosystem, such as water, sunlight, or soil', '☀️'],
      'Observe real organisms for evidence. A food web is a model; real ecosystems have even more connections.',
      'With an adult, watch a bird feeder or tree for 10 minutes. List the living and nonliving things you see.'),

    'grade-5-science-lesson-10': deck('Ecosystems and Adaptations', 'I can explain ecosystem relationships and adaptations.', [
        ['🐇', 'Inherited traits that fit the environment help organisms survive.', {type: 'scene', items: [o('white hare: hidden in snow', '❄️'), o('cactus: thick stem stores water', '🌵'), o('fennec fox: big ears release heat', '🦊')], result: 'Each adaptation fits the place the organism lives.'},
          choose('How do white winter coats help hares in a snowy forest?', [o('they hide hares from predators', '❄️'), o('they make hares faster', '🏃')], 0, 'Camouflage makes hares harder to find.')],
        ['🦺', 'Observe insect life cycles with an adult, using a classroom habitat and clean hands.', {type: 'steps', steps: ['Set up a classroom butterfly habitat', 'Observe each day without touching', 'Record each stage with a drawing', 'Wash hands afterward'], result: 'Careful daily records show each life cycle stage.'},
          sequence('Put the butterfly life cycle in order.', [o('egg', '🥚'), o('larva (caterpillar)', '🐛'), o('pupa (chrysalis)', '🫘'), o('adult', '🦋')], 'Egg, larva, pupa, adult!')],
        ['🔁', 'Complete metamorphosis has a pupa stage; incomplete metamorphosis has nymphs instead.', {type: 'tiles', tiles: ['egg', '→', 'nymph', '→', 'adult grasshopper'], result: 'A grasshopper goes through incomplete metamorphosis.'},
          choose('Which insect goes through incomplete metamorphosis?', [o('grasshopper', '🦗'), o('butterfly', '🦋')], 0, 'Grasshoppers hatch as nymphs and have no pupa.')]
      ], [{q: 'A scar is an inherited trait.', options: tf, answer: 1}, {q: 'Which stage does complete metamorphosis include?', options: ['pupa', 'nymph'], answer: 0}],
      ['adaptation', 'an inherited trait that helps an organism survive in its environment', '🐇'],
      'Observe real organisms for evidence. A life cycle diagram is a model, not the living insect.',
      'With an adult, look for insects in a garden without touching them. Draw one and guess its life cycle stage.')
  });
}());
