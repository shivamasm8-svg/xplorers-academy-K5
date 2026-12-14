/* Key Points decks for Kindergarten ELAR Lessons 1–8 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word (lms/curriculum/production/kindergarten-elar.js).
   Card text, models, activities and the two-question check use that lesson's objective, vocabulary,
   misconception and “remember” line, in very short sentences for Kindergarten. Letter tiles, word tiles,
   numbered steps and labelled pictures show each idea; every picture has a word label.
   Kindergarten decks finish only after every card's activity and the check. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var tf = ['true', 'false'];
  var REVIEW = 'Kindergarten ELAR: card titles are the lesson’s key points; examples and activities are new and need academic review.';
  function deck(title, intro, kps, cards, check, vocab, mistake, remember, home) {
    return {level: 'k', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: cards.map(function (c, i) { return {icon: c[0], title: kps[i], text: c[1], demo: c[2], tryIt: c[3]}; }),
      check: check, vocabulary: vocab, mistake: mistake, remember: remember, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'kindergarten-elar-lesson-1': deck('Listen, Ask, and Take Turns', 'I can listen, ask a question, and take turns when I talk with others.',
      ['Good listeners look toward the speaker.', 'A question helps us learn more.', 'Taking turns gives everyone time to speak.'], [
        ['👀', 'Turn your eyes to the person who is talking.', {type: 'scene', items: [o('eyes on the talker', '👀'), o('ears ready', '👂'), o('quiet mouth', '🤫')], result: 'Eyes, ears, and a quiet mouth help us listen.'},
          choose('Ana is talking. Where do your eyes go?', [o('to Ana', '🧒'), o('to the window', '🪟')], 0, 'Eyes on Ana! You are listening.')],
        ['❓', 'Ask a question when you want to know more.', {type: 'tiles', tiles: ['Who?', 'What?', 'Where?', 'Why?'], result: 'These words start a question.'},
          choose('Which one asks a question?', [o('What is your dog’s name?', '❓'), o('I have a dog.', '🐶')], 0, 'It asks. It wants an answer.')],
        ['🔁', 'One friend talks. Then the next friend talks.', {type: 'steps', steps: ['Sam talks', 'Lily listens', 'Lily talks', 'Sam listens'], result: 'Sam had a turn. Lily had a turn.'},
          sequence('Put the turns in order.', [o('Sam talks', '🧒'), o('Lily listens', '👂'), o('Lily talks', '👧')], 'Everyone got a turn to speak!')]
      ], [{q: 'What does listen mean?', options: ['pay attention to what someone says', 'talk very loud'], answer: 0}, {q: 'Talking over a friend helps the talk.', options: tf, answer: 1}],
      [['listen', 'pay attention to what someone says', '👂'], ['question', 'something we ask to learn', '❓']],
      {text: 'Talking over someone helps the conversation.', fix: 'Wait for your turn. Then share your idea.'},
      'Listen first, then share.', 'At dinner, take turns telling one thing about your day. Each person asks one question.'),

    'kindergarten-elar-lesson-2': deck('Rhyme and Beginning Sounds', 'I can hear rhyming words and words that begin with the same sound.',
      ['Rhyming words sound alike at the end.', 'Alliteration repeats a beginning sound.', 'Say words slowly to hear their sounds.'], [
        ['🎵', 'Pig and dig rhyme. They end with the same sound.', {type: 'tiles', tiles: ['p + ig', 'd + ig'], result: 'pig, dig: both end with -ig.', say: 'pig, dig'},
          choose('Which word rhymes with pig?', [o('wig', '💇'), o('cup', '🥤')], 0, 'pig, wig. They rhyme!')],
        ['🐍', 'Silly snakes sing. Each word starts with /s/.', {type: 'tiles', tiles: ['Silly', 'snakes', 'sing'], result: 'Same first sound: /s/.', say: 'silly snakes sing'},
          select('Tap the words that start with /t/.', [ok('top', '🔝'), ok('toes', '🦶'), o('bed', '🛏️')], 'top and toes start with /t/.')],
        ['🐢', 'Say a word slowly. You can hear each sound.', {type: 'tiles', tiles: ['/c/', '/u/', '/p/'], result: 'c – u – p: cup has three sounds.', say: 'c, u, p, cup'},
          choose('Say fan slowly. What is the first sound?', [o('/f/', '🪭'), o('/n/', '🔤')], 0, 'fan starts with /f/.')]
      ], [{q: 'What is a rhyme?', options: ['words with the same ending sound', 'words that look the same'], answer: 0}, {q: 'Which two words rhyme?', options: ['sock and rock', 'sock and sun'], answer: 0}],
      [['rhyme', 'words with the same ending sound', '🎵'], ['beginning sound', 'the first sound in a word', '🔤']],
      {text: 'Words rhyme because they look alike.', fix: 'Listen to the end sound. Rhymes sound alike at the end.'},
      'Listen to the beginning and ending sounds.', 'Play a rhyme game: say a word, then take turns saying words that rhyme with it.'),

    'kindergarten-elar-lesson-3': deck('Letters and Their Sounds', 'I can match letters to sounds and use sounds to read simple words.',
      ['Letters represent sounds.', 'Stretching a word helps us hear each sound.', 'CVC words have a consonant, vowel, and consonant.'], [
        ['🔤', 'Each letter stands for a sound. The letter b says /b/.', {type: 'scene', items: [o('b says /b/, like ball', '⚽'), o('s says /s/, like sock', '🧦'), o('t says /t/, like top', '🔝')], result: 'Letters stand for sounds.'},
          choose('Which letter makes the first sound in dog?', [o('d', '🐶'), o('b', '⚽')], 0, 'd says /d/, like dog.')],
        ['🪢', 'Stretch a word slowly, like a rubber band.', {type: 'tiles', tiles: ['f', 'i', 'n'], result: 'fff – iii – nnn. Fin!', say: 'f, i, n, fin'},
          choose('Stretch the word mop. What is the last sound?', [o('/p/', '🧹'), o('/m/', '🔤')], 0, 'm – o – p. The last sound is /p/.')],
        ['🧱', 'A CVC word has three parts. Consonant, vowel, consonant.', {type: 'tiles', tiles: ['h (consonant)', 'e (vowel)', 'n (consonant)'], result: 'h – e – n makes hen.', say: 'h, e, n, hen'},
          select('Tap the CVC words.', [ok('pig', '🐷'), ok('bed', '🛏️'), o('star', '⭐')], 'pig and bed are CVC words.')]
      ], [{q: 'What does decode mean?', options: ['use letters and sounds to read a word', 'guess from the picture'], answer: 0}, {q: 'Which word is a CVC word?', options: ['jam', 'frog'], answer: 0}],
      [['letter', 'a written symbol for a sound', '🔤'], ['decode', 'use letters and sounds to read a word', '🔍']],
      {text: 'Guessing from the picture is the same as decoding.', fix: 'Look at the letters. Say each sound. Blend the word.'},
      'Look at the letters, say the sounds, blend the word.', 'Write three short words, like hen, mop and pig. Say each sound together, then blend.'),

    'kindergarten-elar-lesson-4': deck('Picture Clues and New Words', 'I can use a picture or a heard sentence to understand a new word.',
      ['Pictures can give meaning clues.', 'Action words tell what someone does.', 'Location words tell where something is.'], [
        ['🖼️', 'Look at the picture to learn a new word.', {type: 'scene', items: [o('word: kitten', '📖'), o('picture: a baby cat', '🐱')], result: 'The picture shows that a kitten is a baby cat.'},
          choose('The picture shows a dog covered in dirt. What does muddy mean?', [o('covered in mud', '🟤'), o('very happy', '😀')], 0, 'Muddy means covered in mud.')],
        ['🏃', 'An action word tells what someone does.', {type: 'scene', items: [o('run', '🏃'), o('hop', '🐇'), o('sing', '🎤')], result: 'Run, hop, and sing are things we do.'},
          select('Tap the action words.', [ok('clap', '👏'), ok('swim', '🏊'), o('red', '🔴')], 'Clap and swim are actions.')],
        ['📍', 'A location word tells where. In, on, and under tell where.', {type: 'scene', items: [o('cat in the box', '📦'), o('cat on the bed', '🛏️'), o('cat under the table', '⬇️')], result: 'In, on, and under tell where the cat is.'},
          choose('The ball is on the chair. Which word tells where?', [o('on', '⬆️'), o('ball', '⚽')], 0, 'On tells where the ball is.')]
      ], [{q: 'What is a clue?', options: ['a detail that helps us understand', 'a kind of game piece'], answer: 0}, {q: 'Which is a location word?', options: ['beside', 'jump'], answer: 0}],
      [['action', 'something someone or something does', '🏃'], ['location', 'where something is', '📍'], ['clue', 'a detail that helps us understand', '🔎']],
      {text: 'A picture clue always tells every meaning of a word.', fix: 'Use the picture, the sentence, and a grown-up together.'},
      'Use the picture, sentence, and other clues together.', 'Play “Where is it?”: hide a toy, then give clues like under, beside, or on.'),

    'kindergarten-elar-lesson-5': deck('Ask Questions and Find Clues', 'I can use clues from a text or picture to make a reasonable idea.',
      ['Readers look for details.', 'An inference uses clues and thinking.', 'Good answers can point to evidence.'], [
        ['🔎', 'Look closely. Small details tell a lot.', {type: 'scene', items: [o('muddy shoes', '👟'), o('a wet dog', '🐕'), o('a puddle', '💧')], result: 'Details are small clues we can see.'},
          select('A boy holds a bat and a mitt. Tap the details.', [ok('bat', '🏏'), ok('mitt', '🧤'), o('fish', '🐟')], 'The bat and the mitt are details.')],
        ['🧠', 'A clue plus what I know makes an inference.', {type: 'tiles', tiles: ['clue', '+', 'what I know', '=', 'my idea'], result: 'Clue + what I know = an inference.'},
          choose('A boy shivers and puts on a hat. What can you infer?', [o('He is cold.', '🥶'), o('He is hot.', '🥵')], 0, 'Shivering is a clue. He is cold.')],
        ['👉', 'Point to the clue that shows your idea.', {type: 'steps', steps: ['Say my idea', 'Point to a clue', 'Tell how the clue shows it'], result: 'Evidence backs up my idea.'},
          choose('Idea: The dog is happy. Which clue shows it?', [o('The dog wags its tail.', '🐕'), o('The dog is brown.', '🟤')], 0, 'A wagging tail is the evidence.')]
      ], [{q: 'What does infer mean?', options: ['make an idea from clues', 'guess with no clues'], answer: 0}, {q: 'Evidence is a detail that supports an idea.', options: tf, answer: 0}],
      [['evidence', 'a detail that supports an idea', '👉'], ['infer', 'make an idea from clues', '🧠']],
      {text: 'An inference is only a random guess.', fix: 'An inference uses a clue plus what you know.'},
      'Use a clue plus your thinking.', 'Look at a picture book page together. Ask: what is happening? What clue tells you?'),

    'kindergarten-elar-lesson-6': deck('Characters, Events, and Settings', 'I can name a character, describe where a story happens, and retell important events.',
      ['Characters take part in events.', 'The setting tells where a story happens.', 'A resolution tells how a problem is solved.'], [
        ['🐻', 'A character is a person or animal in a story. Characters do things.', {type: 'scene', items: [o('Ben the bear', '🐻'), o('flies a kite', '🪁')], result: 'Ben is a character. He flies a kite.'},
          choose('Ben the bear flies a kite. Who is the character?', [o('Ben the bear', '🐻'), o('the kite', '🪁')], 0, 'Ben is the character.')],
        ['🏞️', 'The setting is where a story happens. It can tell when, too.', {type: 'scene', items: [o('a park', '🏞️'), o('a windy day', '🌬️')], result: 'The setting is a park on a windy day.'},
          choose('Ben flies his kite at the park. What is the setting?', [o('the park', '🏞️'), o('the moon', '🌙')], 0, 'The park is the setting.')],
        ['🧩', 'Something goes wrong. Then a character fixes it.', {type: 'steps', steps: ['Problem: the kite gets stuck in a tree', 'Ben asks Mom for help', 'Resolution: Mom gets the kite down'], result: 'The problem is solved!'},
          sequence('Put the story in order.', [o('The kite gets stuck', '🌳'), o('Ben asks for help', '🙋'), o('Mom gets the kite down', '🪁')], 'Problem, help, solved!')]
      ], [{q: 'What is a setting?', options: ['where and when a story happens', 'the main character'], answer: 0}, {q: 'What is a resolution?', options: ['how a story problem is solved', 'the first page'], answer: 0}],
      [['character', 'a person or animal in a story', '🐻'], ['setting', 'where and when a story happens', '🏞️'], ['resolution', 'how a story problem is solved', '🧩']],
      {text: 'The setting is the same as the main character.', fix: 'The character is who. The setting is where and when.'},
      'Who, where, what happened, and how was it solved?', 'After a bedtime story, ask: Who was in it? Where was it? How was the problem solved?'),

    'kindergarten-elar-lesson-7': deck('Main Idea and Steps', 'I can tell what an informational text is mostly about and put steps in order.',
      ['A main idea tells the big topic.', 'Details support the main idea.', 'Steps must be followed in order.'], [
        ['⭐', 'The main idea is what a text is mostly about.', {type: 'scene', items: [o('title: All About Bees', '🐝'), o('big topic: bees', '⭐')], result: 'This text is all about bees.'},
          choose('Bees make honey. Bees live in a hive. Bees can sting. What is the big topic?', [o('bees', '🐝'), o('honey', '🍯')], 0, 'Every sentence tells about bees.')],
        ['🧱', 'Details tell more about the main idea.', {type: 'scene', items: [o('Bees make honey.', '🍯'), o('Bees live in a hive.', '🏠'), o('Bees can sting.', '⚠️')], result: 'Each detail tells about bees.'},
          select('Main idea: bees. Tap the details that fit.', [ok('Bees fly to flowers.', '🌸'), ok('Bees buzz.', '🐝'), o('Cars have wheels.', '🚗')], 'Those details tell about bees.')],
        ['🔢', 'Do the steps in order. First, next, last.', {type: 'steps', steps: ['First, wet your hands', 'Next, scrub with soap', 'Last, rinse and dry'], result: 'Clean hands, step by step!'},
          sequence('Put the toast steps in order.', [o('Put bread in the toaster', '🍞'), o('Wait for it to pop', '⏳'), o('Add butter', '🧈')], 'Bread, wait, butter. In order!')]
      ], [{q: 'What is a step?', options: ['one action in a sequence', 'the title of a book'], answer: 0}, {q: 'The first sentence is always the main idea.', options: tf, answer: 1}],
      [['main idea', 'what a text is mostly about', '⭐'], ['step', 'one action in a sequence', '👣'], ['sequence', 'the order things happen', '🔢']],
      {text: 'The first detail is always the main idea.', fix: 'The main idea fits all the details, not just the first one.'},
      'Find the big idea, then order the steps.', 'Make a snack together. Say each step out loud: first, next, last.'),

    'kindergarten-elar-lesson-8': deck('Plan a Question and a Drawing', 'I can ask a question, draw an idea, and share what I learned.',
      ['A question guides an investigation.', 'A drawing can show an idea before writing.', 'Sharing helps others understand our learning.'], [
        ['❓', 'Start with a question. It tells you what to find out.', {type: 'tiles', tiles: ['I wonder…', 'Why do leaves fall?'], result: 'My question guides what I look for.'},
          choose('You want to learn about worms. Which question helps?', [o('Where do worms live?', '🪱'), o('I like red.', '🔴')], 0, 'That question guides your learning.')],
        ['🖍️', 'Draw your idea first. A drawing helps you plan.', {type: 'steps', steps: ['Think of my idea', 'Draw it', 'Add words later'], result: 'A drawing shows my idea.'},
          choose('You will write about your cat. What can you do first?', [o('Draw my cat', '🖍️'), o('Throw away my paper', '🗑️')], 0, 'A drawing helps you plan.')],
        ['🎤', 'Share what you learned. Then others learn too.', {type: 'scene', items: [o('show my drawing', '🖼️'), o('tell my idea', '🗣️'), o('friends listen', '👂')], result: 'Sharing helps others understand.'},
          select('Tap the ways to share.', [ok('Show my picture', '🖼️'), ok('Tell the class', '🗣️'), o('Hide my work', '🙈')], 'Showing and telling share your learning.')]
      ], [{q: 'What is a plan?', options: ['think about what to do before starting', 'the last page of a book'], answer: 0}, {q: 'A plan must be perfect.', options: tf, answer: 1}],
      [['plan', 'think about what to do before starting', '🗺️'], ['inquiry', 'a process of asking and finding out', '🔍']],
      {text: 'A plan must be a perfect final product.', fix: 'A plan is a first try. You can change it.'},
      'Ask, draw, and share.', 'Ask your child one thing they wonder about. Draw it together, then let them tell a family member.')
  });
}());
