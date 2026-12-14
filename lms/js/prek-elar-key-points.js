/* Key Points decks for Pre-K English (ELAR) Lessons 1–10 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word. Card text, pictures,
   activities, practice and checks reuse only that lesson's own example, vocabulary,
   misconception and objective (lms/curriculum/production/pre-k-elar.js); nothing new is taught.
   `review` lists lessons whose existing content is too thin for varied activities. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var yn = function () { return [o('Yes', '✅'), o('No', '❌')]; };
  var D = 'Draft — Needs Review';
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'pre-k-elar-lesson-1': {
      status: D, bigIdea: 'Listen and Follow Directions', intro: 'I can listen carefully and follow directions in order.',
      points: [
        {icon: '👂', title: 'Listening helps us know what to do.', text: 'Listen: to use your ears and pay attention.',
          demo: {type: 'scene', items: [o('ears', '👂'), o('pay attention', '👀')], result: 'Listening helps us know what to do.'},
          tryIt: {type: 'choose', prompt: 'What do we use to listen?', options: [o('ears', '👂'), o('head', '🙆')], answer: 0, done: 'We use our ears and pay attention.'}},
        {icon: '🪜', title: 'Directions may have steps that go in order.', text: 'First touch your head, then clap twice, then sit down.',
          demo: {type: 'scene', items: [o('touch your head', '🙆'), o('clap twice', '👏'), o('sit down', '🪑')], result: 'First touch your head, then clap twice, then sit down.'},
          tryIt: {type: 'sequence', prompt: 'Put the steps in order.', steps: [o('touch your head', '🙆'), o('clap twice', '👏'), o('sit down', '🪑')], done: 'First touch your head, then clap twice, then sit down.'}},
        {icon: '👏', title: 'We can show understanding by doing the action.', text: 'Careful listening also helps us respond.',
          demo: {type: 'scene', items: [o('clap twice', '👏')], result: 'We can show understanding by doing the action.'},
          tryIt: {type: 'choose', prompt: 'The direction says “clap twice.” Which action shows it?', options: [o('clap twice', '👏'), o('sit down', '🪑')], answer: 0, done: 'We show understanding by doing the action.'}}
      ],
      practice: {type: 'rounds', title: 'Word practice', gate: 'Finish the word practice', done: 'Listening helps us know what to do.', rounds: [
        {type: 'choose', prompt: 'Which word means “the beginning step”?', options: [o('first', '1️⃣'), o('direction', '🗣️')], answer: 0, done: 'First is the beginning step.'},
        {type: 'choose', prompt: 'What are “words that tell you what to do”?', options: [o('direction', '🗣️'), o('listen', '👂')], answer: 0, done: 'A direction tells you what to do.'}
      ]},
      check: [
        {q: 'Listening means…', options: ['Only hearing sounds', 'Paying attention so we can respond'], answer: 1},
        {q: 'What does “first” mean?', options: ['The beginning step', 'Words that tell you what to do'], answer: 0}
      ],
      vocabulary: [['listen', 'to use your ears and pay attention', '👂'], ['direction', 'words that tell you what to do', '🗣️'], ['first', 'the beginning step', '1️⃣']],
      mistake: {text: 'Listening means only hearing sounds; careful listening also helps us respond.'},
      remember: 'Listening helps us know what to do.'
    },
    'pre-k-elar-lesson-2': {
      status: D, bigIdea: 'Talk and Take Turns', intro: 'I can talk, listen, and take turns in a conversation.',
      points: [
        {icon: '🗣️', title: 'Good conversations have talking and listening.', text: 'A conversation is talking and listening with someone.',
          demo: {type: 'scene', items: [o('talking', '🗣️'), o('listening', '👂')], result: 'Good conversations have talking and listening.'},
          tryIt: {type: 'select', prompt: 'Tap the two parts of a good conversation.', options: [{label: 'talking', pic: '🗣️', ok: true}, {label: 'listening', pic: '👂', ok: true}, {label: 'interrupting', pic: '✋'}], done: 'Good conversations have talking and listening.'}},
        {icon: '🔁', title: 'Friends take turns instead of interrupting.', text: 'A turn is a time when one person talks.',
          demo: {type: 'scene', items: [o('one person talks', '🧒'), o('friend listens', '👂')], result: 'Friends take turns instead of interrupting.'},
          tryIt: {type: 'choose', prompt: 'One person is talking. What should a friend do?', options: [o('take turns and listen', '👂'), o('interrupt', '✋')], answer: 0, done: 'Friends take turns instead of interrupting.'}},
        {icon: '💬', title: 'A helpful response connects to what someone said.', text: '“I built a tower.” “I see it! I built a bridge.”',
          demo: {type: 'scene', items: [o('“I built a tower.”', '🗼'), o('“I see it! I built a bridge.”', '🌉')], result: 'A helpful response connects to what someone said.'},
          tryIt: {type: 'sequence', prompt: 'Put the conversation in order.', steps: [o('“I built a tower.”', '🗼'), o('“I see it! I built a bridge.”', '🌉')], done: 'The response connects to what someone said.'}}
      ],
      practice: {type: 'rounds', title: 'Word practice', gate: 'Finish the word practice', done: 'Good conversations have talking and listening.', rounds: [
        {type: 'choose', prompt: 'What does “respond” mean?', options: [o('to answer or react', '💬'), o('a time when one person talks', '🧒')], answer: 0, done: 'Respond means to answer or react.'},
        {type: 'choose', prompt: 'What is a “turn”?', options: [o('a time when one person talks', '🧒'), o('to answer or react', '💬')], answer: 0, done: 'A turn is a time when one person talks.'}
      ]},
      check: [
        {q: 'Is talking the most the same as having a conversation?', options: ['Yes', 'No'], answer: 1},
        {q: 'Friends take turns instead of…', options: ['Interrupting', 'Listening'], answer: 0}
      ],
      vocabulary: [['conversation', 'talking and listening with someone', '🗣️'], ['turn', 'a time when one person talks', '🔁'], ['respond', 'to answer or react', '💬']],
      mistake: {text: 'Talking the most is not the same as having a conversation.'},
      remember: 'Good conversations have talking and listening.'
    },
    'pre-k-elar-lesson-3': {
      status: D, bigIdea: 'Words That Describe', intro: 'I can use words to name and describe people, places, objects, and actions.',
      points: [
        {icon: '🏷️', title: 'Words help us name what we see and do.', text: '“The tiny, smooth stone is gray.”',
          demo: {type: 'scene', items: [o('stone', '🪨')], result: 'Stone names what we see.'},
          tryIt: {type: 'choose', prompt: 'Which word names the thing in “The tiny, smooth stone is gray”?', options: [o('stone', '🪨'), o('tiny', '🤏'), o('gray', '⚪')], answer: 0, done: 'Stone names what we see.'}},
        {icon: '🎨', title: 'Describing words tell about size, color, shape, or feeling.', text: '“The tiny, smooth stone is gray.”',
          demo: {type: 'scene', items: [o('tiny', '🤏'), o('smooth', '✋'), o('gray', '⚪')], result: 'Tiny, smooth, and gray describe the stone.'},
          tryIt: {type: 'select', prompt: 'Tap the describing words in “The tiny, smooth stone is gray.”', options: [{label: 'tiny', pic: '🤏', ok: true}, {label: 'smooth', pic: '✋', ok: true}, {label: 'stone', pic: '🪨'}, {label: 'gray', pic: '⚪', ok: true}], done: 'Tiny, smooth, and gray describe the stone.'}},
        {icon: '🌱', title: 'New words grow when we use them in play and stories.', text: 'Describe: tell what something is like.',
          demo: {type: 'scene', items: [o('play', '🧸'), o('stories', '📖')], result: 'New words grow when we use them in play and stories.'},
          tryIt: {type: 'choose', prompt: 'What does “tiny” mean?', options: [o('very small', '🤏'), o('not rough', '✋')], answer: 0, done: 'Tiny means very small.'}}
      ],
      practice: {type: 'rounds', title: 'Word practice', gate: 'Finish the word practice', done: 'Words help us name what we see and do.', rounds: [
        {type: 'choose', prompt: 'What does “smooth” mean?', options: [o('not rough', '✋'), o('very small', '🤏')], answer: 0, done: 'Smooth means not rough.'},
        {type: 'choose', prompt: 'Which word tells the color of the stone?', options: [o('gray', '⚪'), o('tiny', '🤏')], answer: 0, done: 'Gray tells the color.'}
      ]},
      check: [
        {q: 'Can a description include more than a color?', options: ['Yes', 'No'], answer: 0},
        {q: 'Which word tells size?', options: ['Tiny', 'Gray'], answer: 0}
      ],
      vocabulary: [['describe', 'tell what something is like', '🎨'], ['smooth', 'not rough', '✋'], ['tiny', 'very small', '🤏']],
      mistake: {text: 'A description can include more than a color.'},
      remember: 'Words help us name what we see and do.'
    },
    'pre-k-elar-lesson-4': {
      status: D, review: 'Only one rhyming pair (cat/hat) exists in this lesson; more examples need authoring.',
      bigIdea: 'Rhyme Time', intro: 'I can hear when two words rhyme.',
      points: [
        {icon: '🎵', title: 'Rhyming words have matching ending sounds.', text: 'Cat and hat rhyme because they end with /at/.',
          demo: {type: 'scene', items: [o('cat', '🐱'), o('hat', '🎩')], result: 'Cat and hat rhyme because they end with /at/.'},
          tryIt: {type: 'choose', prompt: 'Do cat and hat rhyme?', options: yn(), answer: 0, done: 'Cat and hat rhyme because they end with /at/.'}},
        {icon: '👂', title: 'We can listen for the end of a word.', text: 'Cat and hat both end with /at/.',
          demo: {type: 'scene', items: [o('c-at', '🐱'), o('h-at', '🎩')], result: 'They end with /at/.'},
          tryIt: {type: 'choose', prompt: 'Listen to the end of cat and hat. Is the ending sound the same?', options: yn(), answer: 0, done: 'They end with the same sound: /at/.'}},
        {icon: '🖼️', title: 'Pictures can help us compare words we hear.', text: 'Look at the cat and the hat. Say each word.',
          demo: {type: 'scene', items: [o('cat', '🐱'), o('hat', '🎩')], result: 'Pictures can help us compare words we hear.'},
          tryIt: {type: 'select', prompt: 'Tap the two pictures that rhyme.', options: [{label: 'cat', pic: '🐱', ok: true}, {label: 'hat', pic: '🎩', ok: true}], done: 'Cat and hat rhyme.'}}
      ],
      practice: {type: 'rounds', title: 'Word practice', gate: 'Finish the word practice', done: 'Rhyming words have matching ending sounds.', rounds: [
        {type: 'choose', prompt: 'What does “rhyme” mean?', options: [o('words that end with the same sound', '🎵'), o('what we hear', '👂')], answer: 0, done: 'Rhyming words end with the same sound.'},
        {type: 'choose', prompt: 'Do words need to start with the same sound to rhyme?', options: yn(), answer: 1, done: 'Words do not need to start with the same sound to rhyme.'}
      ]},
      check: [
        {q: 'Rhyming words have matching…', options: ['Ending sounds', 'Pictures'], answer: 0},
        {q: 'What does “same” mean?', options: ['Not different', 'What we hear'], answer: 0}
      ],
      vocabulary: [['rhyme', 'words that end with the same sound', '🎵'], ['same', 'not different', '🟰'], ['sound', 'what we hear', '👂']],
      mistake: {text: 'Words do not need to start with the same sound to rhyme.'},
      remember: 'Rhyming words have matching ending sounds.'
    },
    'pre-k-elar-lesson-5': {
      status: D, bigIdea: 'Clap the Syllables', intro: 'I can clap and hear the parts in a word.',
      points: [
        {icon: '🥁', title: 'Words can have one, two, or more beats.', text: 'Sun-shine has two beats.',
          demo: {type: 'scene', items: [o('sun', '☀️'), o('shine', '✨')], result: 'Sun-shine has two beats.'},
          tryIt: {type: 'choose', prompt: 'How many beats does sun-shine have?', options: [o('one', '1️⃣'), o('two', '2️⃣')], answer: 1, done: 'Sun-shine has two beats.'}},
        {icon: '👏', title: 'Clapping helps us hear word parts.', text: 'Clap: to tap hands together.',
          demo: {type: 'scene', items: [o('sun', '👏'), o('shine', '👏')], result: 'Clapping helps us hear word parts.'},
          tryIt: {type: 'sequence', prompt: 'Clap each beat: tap “sun”, then “shine”.', steps: [o('sun', '👏'), o('shine', '👏')], done: 'Clapping helps us hear word parts.'}},
        {icon: '🧩', title: 'We can blend parts to say the whole word.', text: 'Blend: put parts together.',
          demo: {type: 'scene', items: [o('sun', '☀️'), o('shine', '✨'), o('sunshine', '🌞')], result: 'Sun + shine = sunshine.'},
          tryIt: {type: 'choose', prompt: 'Blend sun + shine. What is the whole word?', options: [o('sunshine', '🌞'), o('sun', '☀️')], answer: 0, done: 'Sun-shine blends to make sunshine.'}}
      ],
      practice: {type: 'rounds', title: 'Word practice', gate: 'Finish the word practice', done: 'Words can have one, two, or more beats.', rounds: [
        {type: 'choose', prompt: 'What is a syllable?', options: [o('a beat or part in a word', '🥁'), o('just a letter', '🔤')], answer: 0, done: 'A syllable is a beat or part in a word.'},
        {type: 'choose', prompt: 'What does “blend” mean?', options: [o('put parts together', '🧩'), o('to tap hands together', '👏')], answer: 0, done: 'Blend means put parts together.'}
      ]},
      check: [
        {q: 'Is a syllable just a letter?', options: ['Yes', 'No'], answer: 1},
        {q: 'Clapping helps us hear…', options: ['Word parts', 'A letter'], answer: 0}
      ],
      vocabulary: [['syllable', 'a beat or part in a word', '🥁'], ['clap', 'to tap hands together', '👏'], ['blend', 'put parts together', '🧩']],
      mistake: {text: 'A syllable is a beat in a word, not just a letter.'},
      remember: 'Words can have one, two, or more beats.'
    },
    'pre-k-elar-lesson-6': {
      status: D, review: 'Only one word pair (moon/map) exists in this lesson; more examples need authoring.',
      bigIdea: 'Beginning Sounds', intro: 'I can notice words that start with the same sound.',
      points: [
        {icon: '🌙', title: 'Words can share a beginning sound.', text: 'Moon and map both begin with /m/.',
          demo: {type: 'scene', items: [o('moon', '🌙'), o('map', '🗺️')], result: 'Moon and map both begin with /m/.'},
          tryIt: {type: 'choose', prompt: 'Do moon and map share a beginning sound?', options: yn(), answer: 0, done: 'Moon and map both begin with /m/.'}},
        {icon: '🖼️', title: 'Pictures help us listen for first sounds.', text: 'Say “moon” and “map”. Listen for the first sound.',
          demo: {type: 'scene', items: [o('moon', '🌙'), o('map', '🗺️')], result: 'The first sound is /m/.'},
          tryIt: {type: 'select', prompt: 'Tap the pictures that begin with /m/.', options: [{label: 'moon', pic: '🌙', ok: true}, {label: 'map', pic: '🗺️', ok: true}], done: 'Moon and map begin with /m/.'}},
        {icon: '🗂️', title: 'We can group words that start alike.', text: 'Moon and map start alike.',
          demo: {type: 'scene', items: [o('moon', '🌙'), o('map', '🗺️')], result: 'Moon and map go in the same group.'},
          tryIt: {type: 'choose', prompt: 'Moon and map start alike. Do they go in the same group?', options: yn(), answer: 0, done: 'We can group words that start alike.'}}
      ],
      practice: {type: 'rounds', title: 'Word practice', gate: 'Finish the word practice', done: 'Words can share a beginning sound.', rounds: [
        {type: 'choose', prompt: 'What does “beginning” mean?', options: [o('the first part', '1️⃣'), o('what we hear', '👂')], answer: 0, done: 'Beginning means the first part.'},
        {type: 'choose', prompt: '“Beginning sound” means…', options: [o('the first sound we hear', '👂'), o('the first letter name', '🔤')], answer: 0, done: 'The beginning sound is the first sound we hear.'}
      ]},
      check: [
        {q: 'Do moon and map begin with the same sound?', options: ['Yes', 'No'], answer: 0},
        {q: 'What does “same” mean?', options: ['Matching', 'The first part'], answer: 0}
      ],
      vocabulary: [['beginning', 'the first part', '1️⃣'], ['sound', 'what we hear', '👂'], ['same', 'matching', '🟰']],
      mistake: {text: 'Beginning sound means the first sound we hear, not the first letter name.'},
      remember: 'Words can share a beginning sound.'
    },
    'pre-k-elar-lesson-7': {
      status: D, review: 'Only the letter B/b is used in this lesson; more letter examples need authoring.',
      bigIdea: 'Letters and Their Sounds', intro: 'I can recognize letters and connect some letters to sounds.',
      points: [
        {icon: '🔤', title: 'Letters have names and can represent sounds.', text: 'B is the letter name; /b/ is the sound in ball.',
          demo: {type: 'scene', items: [o('letter name: B', 'B'), o('/b/ in ball', '⚽')], result: 'B is the letter name; /b/ is the sound in ball.'},
          tryIt: {type: 'choose', prompt: 'What is the sound in ball?', options: [o('/b/', '⚽'), o('B, the letter name', 'B')], answer: 0, done: '/b/ is the sound in ball.'}},
        {icon: '🔠', title: 'Uppercase and lowercase letters can match.', text: 'Uppercase B and lowercase b.',
          demo: {type: 'scene', items: [o('uppercase B', 'B'), o('lowercase b', 'b')], result: 'B and b match.'},
          tryIt: {type: 'choose', prompt: 'Do uppercase B and lowercase b match?', options: yn(), answer: 0, done: 'Uppercase and lowercase letters can match.'}},
        {icon: '📚', title: 'We can find letters in names, books, and signs.', text: 'Look for letters around you.',
          demo: {type: 'scene', items: [o('names', '📛'), o('books', '📚'), o('signs', '🪧')], result: 'We can find letters in names, books, and signs.'},
          tryIt: {type: 'select', prompt: 'Where can we find letters? Tap all three.', options: [{label: 'names', pic: '📛', ok: true}, {label: 'books', pic: '📚', ok: true}, {label: 'signs', pic: '🪧', ok: true}], done: 'We can find letters in names, books, and signs.'}}
      ],
      practice: {type: 'rounds', title: 'Word practice', gate: 'Finish the word practice', done: 'Letters have names and can represent sounds.', rounds: [
        {type: 'choose', prompt: 'What is a letter?', options: [o('a written symbol', '🔤'), o('what we call a letter', '🏷️')], answer: 0, done: 'A letter is a written symbol.'},
        {type: 'choose', prompt: 'Are a letter name and a letter sound the same thing?', options: yn(), answer: 1, done: 'They are related, but they are not the same thing.'}
      ]},
      check: [
        {q: 'B is the letter…', options: ['Name', 'Sound'], answer: 0},
        {q: '/b/ is the…', options: ['Sound in ball', 'Letter name'], answer: 0}
      ],
      vocabulary: [['letter', 'a written symbol', '🔤'], ['name', 'what we call a letter', '🏷️'], ['sound', 'what a letter can represent', '👂']],
      mistake: {text: 'A letter name and a letter sound are related but are not the same thing.'},
      remember: 'Letters have names and can represent sounds.'
    },
    'pre-k-elar-lesson-8': {
      status: D, bigIdea: 'Books, Pictures, and Print', intro: 'I can tell pictures and print apart and show where reading starts.',
      points: [
        {icon: '🖼️', title: 'Pictures show images; print is made of letters and words.', text: 'A cover has a picture and a title made of print.',
          demo: {type: 'scene', items: [o('picture', '🖼️'), o('print', '🔤')], result: 'A cover has a picture and a title made of print.'},
          tryIt: {type: 'choose', prompt: 'Which is made of letters and words?', options: [o('print', '🔤'), o('picture', '🖼️')], answer: 0, done: 'Print is made of letters and words.'}},
        {icon: '📖', title: 'Books begin at the front and pages turn in order.', text: 'Start at the front cover. Turn the pages in order.',
          demo: {type: 'scene', items: [o('front cover', '📕'), o('pages', '📄')], result: 'Books begin at the front and pages turn in order.'},
          tryIt: {type: 'sequence', prompt: 'Put the book in order: what comes first?', steps: [o('front cover', '📕'), o('pages', '📄')], done: 'Books begin at the front.'}},
        {icon: '➡️', title: 'English print usually moves left to right and top to bottom.', text: 'Directionality: the way print moves across a page.',
          demo: {type: 'scene', items: [o('left', '⬅️'), o('right', '➡️'), o('top to bottom', '⬇️')], result: 'Print moves left to right and top to bottom.'},
          tryIt: {type: 'sequence', prompt: 'Where does reading start? Tap left, then right.', steps: [o('left', '⬅️'), o('right', '➡️')], done: 'English print moves left to right.'}}
      ],
      practice: {type: 'rounds', title: 'Word practice', gate: 'Finish the word practice', done: 'Pictures show images; print is made of letters and words.', rounds: [
        {type: 'choose', prompt: 'What is “directionality”?', options: [o('the way print moves across a page', '➡️'), o('an image that shows something', '🖼️')], answer: 0, done: 'Directionality is the way print moves across a page.'},
        {type: 'choose', prompt: 'A cover has a picture and a title made of…', options: [o('print', '🔤'), o('pictures', '🖼️')], answer: 0, done: 'A title is made of print.'}
      ]},
      check: [
        {q: 'Are pictures and print the same?', options: ['Yes', 'No'], answer: 1},
        {q: 'English print usually moves…', options: ['Left to right', 'Right to left'], answer: 0}
      ],
      vocabulary: [['print', 'letters and words we can see', '🔤'], ['picture', 'an image that shows something', '🖼️'], ['directionality', 'the way print moves across a page', '➡️']],
      mistake: {text: 'Pictures and print work together, but they are not the same.'},
      remember: 'Pictures show images; print is made of letters and words.'
    },
    'pre-k-elar-lesson-9': {
      status: D, bigIdea: 'Story Beginning, Middle, and End', intro: 'I can tell what happened first, next, and last in a story.',
      points: [
        {icon: '📚', title: 'Stories have a beginning, middle, and end.', text: 'First Maya finds a seed. Next she plants it. Last a sprout grows.',
          demo: {type: 'scene', items: [o('Maya finds a seed', '🌰'), o('she plants it', '🪴'), o('a sprout grows', '🌱')], result: 'First, next, last.'},
          tryIt: {type: 'sequence', prompt: 'Put Maya’s story in order.', steps: [o('Maya finds a seed', '🌰'), o('she plants it', '🪴'), o('a sprout grows', '🌱')], done: 'First Maya finds a seed. Next she plants it. Last a sprout grows.'}},
        {icon: '👧', title: 'Characters do things that make events happen.', text: 'Character: a person or animal in a story.',
          demo: {type: 'scene', items: [o('Maya', '👧'), o('finds a seed', '🌰')], result: 'Maya finds a seed. That is an event.'},
          tryIt: {type: 'choose', prompt: 'Who is the character in the story?', options: [o('Maya', '👧'), o('a seed', '🌰')], answer: 0, done: 'Maya is the character.'}},
        {icon: '🔍', title: 'Pictures and details help us answer questions and predict.', text: 'Maya plants a seed. What happens last?',
          demo: {type: 'scene', items: [o('she plants it', '🪴'), o('a sprout grows', '🌱')], result: 'Last a sprout grows.'},
          tryIt: {type: 'choose', prompt: 'Maya plants a seed. What happens last?', options: [o('a sprout grows', '🌱'), o('Maya finds a seed', '🌰')], answer: 0, done: 'Last a sprout grows.'}}
      ],
      practice: {type: 'rounds', title: 'Word practice', gate: 'Finish the word practice', done: 'Stories have a beginning, middle, and end.', rounds: [
        {type: 'choose', prompt: 'What is an “event”?', options: [o('something that happens', '⭐'), o('a person or animal in a story', '👧')], answer: 0, done: 'An event is something that happens.'},
        {type: 'choose', prompt: 'What is a “sequence”?', options: [o('the order things happen', '🔢'), o('something that happens', '⭐')], answer: 0, done: 'A sequence is the order things happen.'}
      ]},
      check: [
        {q: 'Is the biggest picture always the beginning of a story?', options: ['Yes', 'No'], answer: 1},
        {q: 'What happens first?', options: ['Maya finds a seed', 'A sprout grows'], answer: 0}
      ],
      vocabulary: [['character', 'a person or animal in a story', '👧'], ['event', 'something that happens', '⭐'], ['sequence', 'the order things happen', '🔢']],
      mistake: {text: 'The biggest picture is not always the beginning of a story.'},
      remember: 'Stories have a beginning, middle, and end.'
    },
    'pre-k-elar-lesson-10': {
      status: D, review: 'No name-writing example exists in this lesson; a letter-order activity needs authoring.',
      bigIdea: 'Draw, Write, and Sign My Name', intro: 'I can use marks, letters, and my name to share an idea.',
      points: [
        {icon: '✏️', title: 'Drawing and writing can share ideas.', text: 'I draw a family and add marks or letters to tell about it.',
          demo: {type: 'scene', items: [o('draw a family', '👪'), o('add marks or letters', '🔤')], result: 'Drawing and writing can share ideas.'},
          tryIt: {type: 'choose', prompt: 'How can we share an idea?', options: [o('drawing and writing', '✏️'), o('only perfect spelling', '💯')], answer: 0, done: 'Drawing and writing can share ideas.'}},
        {icon: '📛', title: 'Names use letters in a special order.', text: 'Name: the word that identifies you.',
          demo: {type: 'scene', items: [o('name', '📛'), o('letters', '🔤')], result: 'Names use letters in a special order.'},
          tryIt: {type: 'choose', prompt: 'What is a name?', options: [o('the word that identifies you', '📛'), o('marks', '〰️')], answer: 0, done: 'A name is the word that identifies you.'}},
        {icon: '➡️', title: 'English writing usually moves from left to right.', text: 'Left: the side where English writing begins.',
          demo: {type: 'scene', items: [o('left', '⬅️'), o('right', '➡️')], result: 'English writing moves from left to right.'},
          tryIt: {type: 'sequence', prompt: 'Where does English writing begin? Tap left, then right.', steps: [o('left', '⬅️'), o('right', '➡️')], done: 'English writing moves from left to right.'}}
      ],
      practice: {type: 'rounds', title: 'Word practice', gate: 'Finish the word practice', done: 'Drawing and writing can share ideas.', rounds: [
        {type: 'choose', prompt: 'Is writing only perfect spelling?', options: yn(), answer: 1, done: 'Marks, drawings, letters, and letter strings are writing too.'},
        {type: 'choose', prompt: 'What does “write” mean?', options: [o('make marks or letters to share meaning', '✏️'), o('the side where English writing begins', '⬅️')], answer: 0, done: 'Write means make marks or letters to share meaning.'}
      ]},
      check: [
        {q: 'English writing begins on the…', options: ['Left', 'Right'], answer: 0},
        {q: 'Can marks and drawings share an idea?', options: ['Yes', 'No'], answer: 0}
      ],
      vocabulary: [['write', 'make marks or letters to share meaning', '✏️'], ['name', 'the word that identifies you', '📛'], ['left', 'the side where English writing begins', '⬅️']],
      mistake: {text: 'Emergent writing includes meaningful marks, drawings, letters, and letter strings—not only perfect spelling.'},
      remember: 'Drawing and writing can share ideas.'
    }
  });
}());
