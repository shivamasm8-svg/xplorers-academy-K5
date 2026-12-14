/* Key Points decks for Grade 1 ELAR Lessons 1–10 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word (lms/curriculum/production/grade-1-elar.js).
   Card text, models, activities and the two-question check use that lesson's objective, vocabulary word,
   misconception and “remember” line. Letter tiles, word tiles, numbered steps and labelled pictures show each idea;
   every picture has a word label. Grade 1 decks finish only after every card's activity and the check. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var tf = ['true', 'false'];
  var REVIEW = 'Grade 1 ELAR: card titles are the lesson’s key points; examples and activities are new and need academic review.';
  function deck(title, intro, kps, cards, check, vocab, mistake, remember, home) {
    return {level: 'g1', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: cards.map(function (c, i) { return {icon: c[0], title: kps[i], text: c[1], demo: c[2], tryIt: c[3]}; }),
      check: check, vocabulary: [vocab], mistake: mistake, remember: remember, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-1-elar-lesson-1': deck('Talk, Listen, and Follow Directions', 'I can listen, ask a clear question, and follow a short set of directions.',
      ['Good listeners pay attention.', 'Questions help clarify ideas.', 'Directions tell actions in order.'], [
        ['👂', 'Look at the speaker, keep your body calm, and wait for your turn to talk.', {type: 'scene', items: [o('eyes on the speaker', '👀'), o('quiet mouth', '🤫'), o('wait for a turn', '✋')], result: 'Good listeners pay attention.'},
          choose('Which shows paying attention?', [o('Eyes on the speaker', '👀'), o('Looking out the window', '🪟')], 0, 'Eyes on the speaker shows you are listening.')],
        ['❓', 'When something is not clear, ask a question. Question words help: who, what, where, when, why, how.', {type: 'tiles', tiles: ['Who', 'What', 'Where', 'When', 'Why', 'How'], result: 'Question words start questions.'},
          choose('Which one is a question?', [o('Where is the library?'), o('The library is big.')], 0, '“Where is the library?” asks a question.')],
        ['🪜', 'Directions tell what to do, step by step. Listen for first, next and last.', {type: 'steps', steps: ['First, open your book', 'Next, find page 3', 'Last, read the title'], result: 'First, next, last.'},
          sequence('Tap the steps in order.', [o('open your book', '📖'), o('find page 3', '🔢'), o('read the title', '🔤')], 'You followed the directions in order!')]
      ], [{q: 'What does clarify mean?', options: ['make something clear', 'make something loud'], answer: 0}, {q: 'Talking while a classmate speaks shows good listening.', options: tf, answer: 1}],
      ['clarify', 'make something clear', '💡'], {text: 'Talking while a classmate speaks shows active listening.', fix: 'Good listeners wait, look at the speaker, and ask questions after.'},
      'Listen, ask, follow, and share.', 'Give your child a three-step direction at home (“Get your shoes, put them on, wait by the door”). Ask them to say it back first.'),

    'grade-1-elar-lesson-2': deck('Hear Sounds and Build Words', 'I can blend, segment, and change sounds in one-syllable words.',
      ['Words are made of sounds.', 'Blending puts sounds together.', 'Changing one sound can change a word.'], [
        ['🔤', 'Say a word slowly and you can hear each sound. Map has three sounds: m, a, p.', {type: 'tiles', tiles: ['m', 'a', 'p'], result: 'm – a – p: three sounds make map.', say: 'm, a, p, map'},
          choose('How many sounds are in sun?', [o('3'), o('5')], 0, 's – u – n: three sounds.')],
        ['🔗', 'Say the sounds, then push them together quickly to read the word.', {type: 'tiles', tiles: ['f', 'i', 'sh'], result: 'f + i + sh = fish.', say: 'f, i, sh, fish'},
          choose('Blend d – o – g. What word is it?', [o('dog', '🐶'), o('dig', '⛏️')], 0, 'd – o – g makes dog.')],
        ['🔁', 'Change one sound and you can make a new word: hat becomes hot when a changes to o.', {type: 'tiles', tiles: ['h', 'a → o', 't'], result: 'hat → hot.'},
          choose('Change the m in mat to c. What word do you make?', [o('cat', '🐱'), o('mop', '🧹')], 0, 'mat → cat.')]
      ], [{q: 'What is a phoneme?', options: ['a single speech sound', 'a whole sentence'], answer: 0}, {q: 'Can changing one sound change a word?', options: ['Yes', 'No'], answer: 0}],
      ['phoneme', 'a single speech sound', '🔊'], {text: 'A word’s sounds never affect meaning.', fix: 'Changing one sound can make a new word with a new meaning: pin → pan.'},
      'Say it slowly, blend it, and check the word.', 'Play “I say it slowly”: say a word in sounds (c – u – p) and let your child blend it.'),

    'grade-1-elar-lesson-3': deck('Decode, Spell, and Read Common Words', 'I can use common patterns, endings, and high-frequency words to read and spell.',
      ['Letter patterns help readers decode.', 'Endings can change words.', 'Spelling uses sounds and known patterns.'], [
        ['🧩', 'Some letters work together. In ship, the letters s and h make one sound.', {type: 'tiles', tiles: ['sh', 'i', 'p'], result: 'sh + i + p = ship.'},
          choose('Which letters make one sound in chin?', [o('ch'), o('in')], 0, 'c and h work together: ch.')],
        ['➕', 'An ending changes a word: jump + ed = jumped. It happened before.', {type: 'tiles', tiles: ['jump', '+ ed', '= jumped'], result: 'The ending -ed means it already happened.'},
          choose('Add -ing to read. Which word do you get?', [o('reading'), o('readed')], 0, 'read + ing = reading.')],
        ['✏️', 'To spell a word, say it slowly, write a letter for each sound, then check the pattern.', {type: 'steps', steps: ['Say the word slowly', 'Write a letter for each sound', 'Check the pattern'], result: 'Sounds plus patterns help you spell.'},
          choose('A cat makes a soft sound. Which spelling of that sound is right?', [o('purr'), o('pur')], 0, 'purr ends with two r letters.')]
      ], [{q: 'Readers should guess a word from its first letter only.', options: tf, answer: 1}, {q: 'What is a pattern?', options: ['a repeated way letters or sounds work', 'a kind of book'], answer: 0}],
      ['pattern', 'a repeated way letters or sounds work', '🧩'], {text: 'Every word can be read by guessing from its first letter.', fix: 'Look through the whole word, left to right, and use its pattern.'},
      'Look through the whole word and use its pattern.', 'Hunt for words with sh, ch or th in a favorite book together.'),

    'grade-1-elar-lesson-4': deck('Books, Fluency, and Word Meaning', 'I can use book parts, picture clues, and smooth reading to understand text.',
      ['Book parts give information.', 'Pictures and resources clarify words.', 'Fluent reading is accurate and smooth.'], [
        ['📕', 'The cover and title page tell the title and author. Page numbers help you find your place.', {type: 'scene', items: [o('cover: title', '📕'), o('title page: author', '📄'), o('page number: find a page', '🔢')], result: 'Each book part gives information.'},
          choose('Which book part shows the book’s name on the outside?', [o('the cover', '📕'), o('the page number', '🔢')], 0, 'The cover shows the title.')],
        ['🖼️', 'When you meet a new word, a picture or a picture dictionary can help you learn what it means.', {type: 'scene', items: [o('picture clue', '🖼️'), o('picture dictionary', '📖'), o('ask a grown-up', '🧑‍🏫')], result: 'Pictures and resources clarify words.'},
          choose('You do not know a word. What can help?', [o('a picture dictionary', '📖'), o('closing the book', '📕')], 0, 'A picture dictionary can clarify a word.')],
        ['🎵', 'Fluent readers read the right words, smoothly, with expression.', {type: 'steps', steps: ['Read each word correctly', 'Read smoothly, like talking', 'Read with expression'], result: 'Accurate, smooth, with expression.'},
          choose('Which is fluent reading?', [o('smooth and correct'), o('very fast with mistakes')], 0, 'Fluent reading is smooth and correct.')]
      ], [{q: 'What is fluency?', options: ['reading accurately and smoothly', 'reading as fast as you can'], answer: 0}, {q: 'Reading quickly is the only part of fluency.', options: tf, answer: 1}],
      ['fluency', 'reading accurately and smoothly', '🎵'], {text: 'Reading quickly is the only part of fluency.', fix: 'Fluency means accurate, smooth reading with expression, not just speed.'},
      'Read accurately, smoothly, and with meaning.', 'Read a short page aloud together twice. The second time, read it smoothly like talking.'),

    'grade-1-elar-lesson-5': deck('Find Evidence in a Passage', 'I can ask questions, make an inference, and use a passage detail as evidence.',
      ['Readers ask questions.', 'Inferences combine clues and thinking.', 'Evidence comes from the text.'], [
        ['❓', 'Ask questions before, during and after reading: Who? What? Why?', {type: 'tiles', tiles: ['Who?', 'What?', 'Why?'], result: 'Questions help you think about the text.'},
          choose('Which is a question about a story?', [o('Why did the boy smile?'), o('The boy smiled.')], 0, '“Why did the boy smile?” is a question.')],
        ['🔎', 'Find a clue in the text, add what you know, and make an inference.', {type: 'steps', steps: ['Find a clue in the text', 'Add what you know', 'Make an inference'], result: 'Clue + thinking = inference.'},
          choose('Clue: Ben wore a coat and mittens. What can you infer?', [o('It is cold', '🥶'), o('It is hot', '🥵')], 0, 'A coat and mittens are clues that it is cold.')],
        ['📄', 'Evidence is a detail from the text that supports your answer.', {type: 'scene', items: [o('your answer', '💬'), o('detail from the text', '📄')], result: 'Answer with an idea and a text detail.'},
          choose('Where does evidence come from?', [o('the text', '📄'), o('a wild guess', '🎲')], 0, 'Evidence comes from the text.')]
      ], [{q: 'An inference is a guess with no clue.', options: tf, answer: 1}, {q: 'What is evidence?', options: ['a detail that supports an answer', 'a picture you like'], answer: 0}],
      ['evidence', 'a detail that supports an answer', '📄'], {text: 'An inference is a guess with no clue.', fix: 'An inference uses a clue from the text plus what you know.'},
      'Answer with an idea and a text detail.', 'After a story, ask “How do you know?” and help your child point to the words that show it.'),

    'grade-1-elar-lesson-6': deck('Main Idea, Details, and Sequence', 'I can identify a main idea, supporting details, and the order of steps.',
      ['A main idea tells the big point.', 'Details support it.', 'Chronological order shows first, next, and last.'], [
        ['🌳', 'The main idea is what the whole text is mostly about.', {type: 'scene', items: [o('main idea: the big point', '🌳'), o('details: the smaller parts', '🌿')], result: 'Find the big point first.'},
          choose('Plants need care. Plants need water. Plants need light. Which sentence tells the big point?', [o('Plants need care.'), o('Plants need water.')], 0, '“Plants need care” is the big point.')],
        ['🧱', 'Details tell more about the main idea and support it.', {type: 'steps', steps: ['Main idea: Dogs make good pets.', 'Detail: Dogs are friendly.', 'Detail: Dogs like to play.'], result: 'Details support the main idea.'},
          select('Main idea: Dogs make good pets. Tap the details that support it.', [ok('Dogs are friendly.', '🐶'), ok('Dogs like to play.', '🎾'), o('Cars are fast.', '🚗')], 'Those details support the main idea.')],
        ['🪜', 'Order words show when things happen: first, next, last.', {type: 'steps', steps: ['First, mix the paint', 'Next, paint a picture', 'Last, let it dry'], result: 'First, next, last.'},
          sequence('Tap the order words in order.', [o('First', '1️⃣'), o('Next', '2️⃣'), o('Last', '3️⃣')], 'First, next, last!')]
      ], [{q: 'The first sentence is always the main idea.', options: tf, answer: 1}, {q: 'What is a sequence?', options: ['the order events happen', 'a kind of animal'], answer: 0}],
      ['sequence', 'the order events happen', '🪜'], {text: 'The first sentence is always the main idea.', fix: 'Read the whole text, then ask: what is it mostly about?'},
      'Find the big idea, then track order.', 'Cook or build something together and name the steps: first, next, last.'),

    'grade-1-elar-lesson-7': deck('Author Purpose and Craft', 'I can tell why an author wrote and notice words or features that help readers.',
      ['Authors write to inform, entertain, or persuade.', 'Text structure supports purpose.', 'Words and graphics help readers imagine or learn.'], [
        ['✍️', 'Some authors teach facts, some tell fun stories, and some try to get you to do something.', {type: 'scene', items: [o('inform: teach facts', '📘'), o('entertain: a fun story', '🎭'), o('persuade: ask you to act', '📣')], result: 'Ask why the author wrote.'},
          choose('A book tells facts about sharks. Why did the author write it?', [o('to inform', '📘'), o('to entertain', '🎭')], 0, 'Facts inform the reader.')],
        ['🏗️', 'How a text is built helps its purpose: a how-to uses steps; a story has a beginning, middle and end.', {type: 'steps', steps: ['How-to texts use steps', 'Stories have a beginning, middle, and end', 'Fact books use headings'], result: 'Structure helps the purpose.'},
          choose('Which kind of text uses numbered steps?', [o('a how-to text'), o('a poem')], 0, 'How-to texts use steps.')],
        ['✨', 'Describing words help you picture things. Labels and pictures help you learn.', {type: 'scene', items: [o('describing words', '✨'), o('labeled picture', '🏷️')], result: 'Words and graphics help readers.'},
          choose('Which word helps you picture a puppy?', [o('fuzzy'), o('is')], 0, '“Fuzzy” helps you picture the puppy.')]
      ], [{q: 'Every text has the same purpose.', options: tf, answer: 1}, {q: 'What is purpose?', options: ['the reason an author writes', 'the title of a book'], answer: 0}],
      ['purpose', 'the reason an author writes', '🎯'], {text: 'Every text has the same purpose.', fix: 'Authors write to inform, entertain, or persuade. Ask why each one was written.'},
      'Ask why the author wrote and how the text helps.', 'Look at a cereal box or poster together. Ask: is it trying to teach, entertain, or get us to buy something?'),

    'grade-1-elar-lesson-8': deck('Write, Revise, and Edit', 'I can plan, draft, revise, and edit a short piece of writing.',
      ['Writers plan before drafting.', 'Revision adds useful details.', 'Editing checks conventions and spelling.'], [
        ['💭', 'Before writing, plan: draw or list your ideas. Then write your draft.', {type: 'steps', steps: ['Plan: draw or list ideas', 'Draft: write it down', 'Revise and edit'], result: 'Plan, then draft.'},
          choose('What do writers do first?', [o('plan their ideas', '💭'), o('fix the spelling', '✔️')], 0, 'Writers plan first.')],
        ['🔁', 'Revising makes writing better. Add a detail that tells what kind, where, or how.', {type: 'tiles', tiles: ['The dog ran.', '→', 'The little dog ran fast.'], result: 'A detail makes the sentence clearer.'},
          choose('Which sentence adds a detail to “The cat sat.”?', [o('The gray cat sat on a mat.'), o('The cat sat.')], 0, 'Gray and on a mat are details.')],
        ['✅', 'Editing checks capital letters, end marks, spaces and spelling.', {type: 'scene', items: [o('capital letter', '🔠'), o('end mark', '❗'), o('spelling', '✔️')], result: 'Edit before you share.'},
          select('Tap the things that editing checks.', [ok('capital letters', '🔠'), ok('end marks', '❗'), o('the book cover', '📕')], 'Editing checks capitals and end marks.')]
      ], [{q: 'Revision means erasing everything.', options: tf, answer: 1}, {q: 'What does revise mean?', options: ['make writing better by adding or changing', 'throw writing away'], answer: 0}],
      ['revise', 'make writing better by adding or changing', '🔁'], {text: 'Revision means erasing everything.', fix: 'Revising means adding or changing a part to make it better.'},
      'Plan, draft, add detail, edit, and share.', 'Write a two-sentence note to a family member together. Then add one detail and check the capitals.'),

    'grade-1-elar-lesson-9': deck('Research a Question', 'I can ask a question, gather information, and share what I learned.',
      ['A question guides research.', 'Researchers use relevant sources.', 'Results can be shared with words, drawings, or speech.'], [
        ['❓', 'Research starts with a question you want to answer.', {type: 'tiles', tiles: ['What', 'do', 'frogs', 'eat', '?'], result: 'A question guides research.'},
          choose('Which question could you research about bees?', [o('How do bees make honey?', '🐝'), o('I like bees.', '💛')], 0, '“How do bees make honey?” is a research question.')],
        ['📚', 'Use sources about your topic: books, experts, or websites with an adult.', {type: 'scene', items: [o('book about the topic', '📗'), o('an expert', '🧑‍🔬'), o('website with an adult', '💻')], result: 'Choose sources that fit the question.'},
          choose('You are researching sharks. Which source fits?', [o('a book about sharks', '🦈'), o('a book about cars', '🚗')], 0, 'A shark book fits the question.')],
        ['🎤', 'Share what you learned by writing, drawing, or speaking.', {type: 'scene', items: [o('words', '✏️'), o('drawings', '🖍️'), o('speech', '🎤')], result: 'Share results in different ways.'},
          select('Tap the ways to share your results.', [ok('a poster', '🖼️'), ok('a talk', '🎤'), o('keeping it secret', '🤐')], 'Posters and talks share results.')]
      ], [{q: 'What is a source?', options: ['a place information comes from', 'a kind of question'], answer: 0}, {q: 'Any information is useful, even if it does not answer the question.', options: tf, answer: 1}],
      ['source', 'a place information comes from', '📚'], {text: 'Any information is useful even if it does not answer the question.', fix: 'Keep only the facts that answer your research question.'},
      'Ask, plan, gather, understand, and share.', 'Pick an animal together, ask one question, and find the answer in a library book.'),

    'grade-1-elar-lesson-10': deck('Connect Ideas Across Texts', 'I can compare ideas in texts and explain my thinking with evidence.',
      ['Readers connect ideas across texts.', 'Evidence supports a response.', 'A clear response names an idea and support.'], [
        ['🔗', 'Readers notice how two texts are alike or different.', {type: 'scene', items: [o('text 1', '📗'), o('text 2', '📘'), o('connection', '🔗')], result: 'Connect ideas across texts.'},
          choose('Two books are about seeds growing. What connects them?', [o('both are about plants growing', '🌱'), o('both are about trucks', '🚚')], 0, 'Both are about plants growing.')],
        ['📄', 'Support your idea with a detail from the text.', {type: 'steps', steps: ['Say your idea', 'Find a detail in the text', 'Tell how the detail shows your idea'], result: 'Evidence supports a response.'},
          choose('Idea: Sam is kind. Which detail supports it?', [o('Sam shared his snack.'), o('Sam has a blue hat.')], 0, 'Sharing shows kindness.')],
        ['💬', 'A clear response names an idea and gives support for it.', {type: 'tiles', tiles: ['idea', '+', 'detail', '=', 'clear answer'], result: 'Idea + support = clear response.'},
          choose('Which is a clear response?', [o('I think Mara is careful because she watered the bean each day.'), o('Mara.')], 0, 'It names an idea and gives support.')]
      ], [{q: 'Comparing means naming only one text.', options: tf, answer: 1}, {q: 'What does compare mean?', options: ['tell how things are alike or different', 'read very fast'], answer: 0}],
      ['compare', 'tell how things are alike or different', '⚖️'], {text: 'Comparing means naming only one text.', fix: 'Comparing looks at two texts and tells how they are alike or different.'},
      'Connect, compare, support, and explain.', 'Read two books about the same topic. Ask: how are they alike? How are they different?')
  });
}());
