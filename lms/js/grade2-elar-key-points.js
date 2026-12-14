/* Key Points decks for Grade 2 ELAR Lessons 1–12 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word (lms/curriculum/production/grade-2-elar.js).
   All twelve lessons share the same three generic key points, so each card's main idea, model and activity apply
   that key point to the lesson's own Grade 2 TEKS. The check, word bank, mistake and “remember” line use the lesson's
   vocabulary, misconception and remember text. Letter and word tiles, numbered steps and labelled pictures show
   each idea; every picture has a word label. Examples are original and do not reuse quiz or worksheet items.
   Grade 2 decks finish only after every card's activity and the check. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var tf = ['true', 'false'];
  var REVIEW = 'Grade 2 ELAR: card titles are the lesson’s key points (the same three for every lesson); examples and activities apply them to the lesson’s TEKS, are new, and need academic review.';
  var KPS = ['Readers and writers practice one skill at a time.', 'Evidence, examples, and revision make thinking clearer.', 'Readers can use context, text features, and resources to solve problems.'];
  var VOCAB = [['evidence', 'a detail that supports an idea', '🔎'], ['revise', 'change writing to make it clearer', '✏️'], ['source', 'a place information comes from', '📚']];
  var MISTAKE = 'A first idea or first reading is always finished and complete.';
  var REMEMBER = 'Pause, notice the skill, use evidence, and check your work.';
  function deck(title, intro, cards, check, fix, home) {
    return {level: 'g2', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: cards.map(function (c, i) { return {icon: c[0], title: KPS[i], text: c[1], demo: c[2], tryIt: c[3]}; }),
      check: check, vocabulary: VOCAB, mistake: {text: MISTAKE, fix: fix}, remember: REMEMBER, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-2-elar-lesson-1': deck('Listen, Speak, and Collaborate', 'I can listen, speak clearly, and build on a classmate’s idea.', [
      ['👂', 'Today we practice listening. Look at the speaker, then ask a question that fits.', {type: 'steps', steps: ['Look at the speaker', 'Listen to the whole idea', 'Ask a question that fits'], result: 'Listen first, then ask.'},
        choose('Omar talks about his new puppy. Which question fits?', [o('What is your puppy’s name?', '🐶'), o('Do you like pizza?', '🍕')], 0, 'It asks about Omar’s topic.')],
      ['🗣️', 'Build on a friend’s idea with an example. If your words are unclear, say them again.', {type: 'tiles', tiles: ['Friend’s idea', '+', 'my example', '=', 'a stronger talk'], result: 'Adding an example builds on an idea.'},
        choose('Ana says, “Plants need sun.” Which reply builds on her idea?', [o('Yes, my bean grew toward the window.', '🌱'), o('I have red shoes.', '👟')], 0, 'It adds an example to Ana’s idea.')],
      ['🔤', 'Use sound clues to solve word puzzles. Rhymes end the same. Long vowels say their name.', {type: 'tiles', tiles: ['pine', 'line', 'shine'], result: 'pine, line and shine rhyme.'},
        select('Tap the words that rhyme with pine.', [ok('line'), ok('mine'), o('pin')], 'line and mine end like pine.')]
    ], [{q: 'What does revise mean?', options: ['change something to make it clearer', 'read very fast'], answer: 0}, {q: '“Please pass the glue.” is an asking sentence.', options: tf, answer: 1}],
      'Good talkers listen again, add to their idea, and say it more clearly.', 'At dinner, take turns. Each person adds one idea to the last person’s idea.'),

    'grade-2-elar-lesson-2': deck('Build and Decode Words', 'I can use sound and syllable patterns to read unfamiliar words.', [
      ['🧩', 'Decode one part at a time. Look for blends, vowel teams and silent letters.', {type: 'tiles', tiles: ['thr', 'ee'], result: 'thr + ee = three.', say: 'thr, ee, three'},
        choose('Which letter is silent in comb?', [o('b'), o('m')], 0, 'You see the b in comb, but you do not hear it.')],
      ['🔁', 'Check your first try. If a word sounds wrong, split it and try again.', {type: 'steps', steps: ['Split the word into syllables', 'Read each syllable', 'Blend them and check the meaning'], result: 'nap + kin = napkin.'},
        sequence('Tap the syllables of napkin in order.', [o('nap'), o('kin')], 'nap + kin = napkin.')],
      ['🔎', 'Word parts are clues. A prefix comes first. An ending comes last.', {type: 'tiles', tiles: ['re', '+', 'paint', '=', 'repaint'], result: 're- means again: paint again.'},
        choose('What does unhappy mean?', [o('not happy', '😟'), o('happy again', '😀')], 0, 'un- means not.')]
    ], [{q: 'Is can’t a contraction?', options: ['Yes', 'No'], answer: 0}, {q: 'Your first try at a hard word is always right.', options: tf, answer: 1}],
      'Check your first try. Split the word, read each part, and try again.', 'Find three long words on a cereal box. Clap and read each part together.'),

    'grade-2-elar-lesson-3': deck('Spell, Alphabetize, and Write', 'I can spell, alphabetize, and write words clearly.', [
      ['✏️', 'Spell one syllable at a time. Say it, write it, and read it back.', {type: 'steps', steps: ['Say kitten slowly', 'Write kit, then ten', 'Read it back: kitten'], result: 'kit + ten = kitten.'},
        choose('Which spelling is right?', [o('jacket', '🧥'), o('jakit', '🧥')], 0, 'jack + et = jacket.')],
      ['🔁', 'Proofread your spelling. Fix a word that looks wrong, then reread it.', {type: 'tiles', tiles: ['nite', '→', 'night'], result: 'The letters gh are silent in night.'},
        choose('Which word has a silent k?', [o('knee', '🦵'), o('kite', '🪁')], 0, 'You do not hear the k in knee.')],
      ['🔤', 'ABC order helps you find words in a dictionary or a glossary.', {type: 'tiles', tiles: ['ant', 'bee', 'cat', 'dog'], result: 'a, b, c, d: ABC order.'},
        sequence('Tap these words in ABC order.', [o('fish', '🐟'), o('goat', '🐐'), o('horse', '🐴')], 'f, g, h: ABC order!')]
    ], [{q: 'Guide words are at the top of a dictionary page.', options: tf, answer: 0}, {q: 'Which word comes first in ABC order?', options: ['milk', 'juice'], answer: 1}],
      'Proofread every word. A first spelling may need a fix.', 'Write five family names on cards. Put them in ABC order together.'),

    'grade-2-elar-lesson-4': deck('Grow Vocabulary and Fluency', 'I can use context and resources to understand words and read fluently.', [
      ['🎯', 'Set a purpose before you read. Ask yourself why you are reading.', {type: 'scene', items: [o('to learn facts', '📘'), o('to enjoy a story', '😄'), o('to follow steps', '🪜')], result: 'A purpose guides your reading.'},
        choose('You read a recipe. What is your purpose?', [o('to follow steps', '🪜'), o('to laugh', '😄')], 0, 'A recipe gives steps to follow.')],
      ['🔎', 'Use clue words around a new word. Then check that the meaning makes sense.', {type: 'tiles', tiles: ['The', 'gigantic', 'whale', 'was', 'bigger', 'than', 'a', 'bus.'], result: 'Clue: bigger than a bus. Gigantic means huge.'},
        choose('“The timid puppy hid behind Mom.” What does timid mean?', [o('shy'), o('loud')], 0, 'Hiding is a clue: timid means shy.')],
      ['📚', 'A dictionary, a glossary and word parts help you solve new words.', {type: 'tiles', tiles: ['pre', '+', 'view', '=', 'see before'], result: 'pre- means before.'},
        select('Tap the pairs that are synonyms.', [ok('big – large'), ok('quick – fast'), o('hot – cold')], 'Synonyms mean almost the same thing.')]
    ], [{q: 'Reading fluently means reading as fast as you can.', options: tf, answer: 1}, {q: 'What is a synonym?', options: ['a word with almost the same meaning', 'a word that rhymes'], answer: 0}],
      'Reread and check. A second reading is smoother and makes more sense.', 'Read a page aloud twice. The second time, make it sound like talking.'),

    'grade-2-elar-lesson-5': deck('Read Independently and Monitor Meaning', 'I can choose a purpose, read independently, and repair confusion.', [
      ['🔮', 'Predict, then read to check. Titles and pictures give clues.', {type: 'steps', steps: ['Look at the title and pictures', 'Make a prediction', 'Read, then confirm or change it'], result: 'Predict, read, check.'},
        choose('A book is called Bear’s Long Nap. What will it likely be about?', [o('a bear who sleeps', '🐻'), o('a car race', '🏎️')], 0, 'The title gives the clue: a nap.')],
      ['🧠', 'An inference is a smart guess. Back it up with evidence from the text.', {type: 'tiles', tiles: ['text clue', '+', 'what I know', '=', 'inference'], result: 'Clue + what I know = inference.'},
        choose('Leo’s boots are wet and muddy. What can you infer?', [o('Leo walked outside in the rain.', '🌧️'), o('Leo slept all day.', '🛏️')], 0, 'Wet, muddy boots are the evidence.')],
      ['🛠️', 'When meaning breaks down, fix it. Reread, read on, or check a picture.', {type: 'scene', items: [o('reread', '🔁'), o('read on', '➡️'), o('check the picture', '🖼️')], result: 'Good readers fix confusion.'},
        select('Tap the fix-up strategies.', [ok('reread'), ok('read on'), o('close the book forever')], 'Rereading and reading on fix confusion.')]
    ], [{q: 'Good readers stop and fix it when they get confused.', options: tf, answer: 0}, {q: 'What is an inference?', options: ['a smart guess using clues', 'the title of a book'], answer: 0}],
      'Notice when you are confused. Reread or read on until it makes sense.', 'Read together. Stop halfway and predict what will happen next.'),

    'grade-2-elar-lesson-6': deck('Ask Questions and Make Inferences', 'I can ask questions, predict, infer, and connect ideas.', [
      ['🔁', 'Retell one part at a time: beginning, middle and end.', {type: 'steps', steps: ['Beginning: who and where', 'Middle: the problem', 'End: how it is solved'], result: 'Beginning, middle, end.'},
        sequence('Retell “The Lost Mitten” in order.', [o('Kai lost his mitten', '🧤'), o('He looked under the slide', '🛝'), o('He found it and smiled', '😊')], 'You retold it in order!')],
      ['🔎', 'Use evidence to describe a character. Actions show inside traits.', {type: 'tiles', tiles: ['Pia shares her snack', '→', 'Pia is generous'], result: 'An action is evidence for a trait.'},
        choose('Max helps a friend pick up spilled crayons. Which trait fits?', [o('helpful', '🤝'), o('lazy', '😴')], 0, 'Helping is the evidence.')],
      ['💡', 'A theme is a story’s big lesson. The problem and solution help you find it.', {type: 'scene', items: [o('problem', '❗'), o('solution', '✅'), o('big lesson', '💡')], result: 'Problem + solution point to the theme.'},
        choose('A rabbit keeps trying until it climbs the hill. What is the lesson?', [o('Keep trying.', '🐇'), o('Hills are tall.', '⛰️')], 0, 'The rabbit never gives up.')]
    ], [{q: 'Retelling means mixing up the order of events.', options: tf, answer: 1}, {q: 'What is a theme?', options: ['a story’s big lesson', 'the title'], answer: 0}],
      'Reread to check your retelling. Revise it so the order is clear.', 'After a bedtime story, ask: what was the problem? How was it solved?'),

    'grade-2-elar-lesson-7': deck('Respond with Evidence', 'I can respond to sources using evidence and clear vocabulary.', [
      ['📖', 'Each genre has its own clues. Fables end with a lesson.', {type: 'scene', items: [o('fable: a lesson', '🦊'), o('poem: lines and rhythm', '🎵'), o('play: lines to speak', '🎭')], result: 'Genre clues tell what you are reading.'},
        choose('A text has a cast list and lines to speak. What is it?', [o('a play', '🎭'), o('a recipe', '🥣')], 0, 'Plays have characters and dialogue.')],
      ['🧱', 'Find the central idea. Then find the details that support it.', {type: 'steps', steps: ['Read the whole text', 'Ask: what is it mostly about?', 'Find details that support it'], result: 'Central idea + supporting details.'},
        choose('Owls hunt at night. They see well in the dark. What is it mostly about?', [o('Owls are night hunters.', '🦉'), o('Owls have feathers.', '🪶')], 0, 'Both sentences tell about hunting at night.')],
      ['🗺️', 'Text features help you find facts fast. Headings, captions and maps guide you.', {type: 'scene', items: [o('heading', '🔠'), o('caption', '🖼️'), o('map', '🗺️')], result: 'Features help readers find information.'},
        select('Tap the text features.', [ok('heading'), ok('caption'), o('the author’s pet')], 'Headings and captions are text features.')]
    ], [{q: 'A fable often ends with a lesson.', options: tf, answer: 0}, {q: 'What does setting mean?', options: ['where and when a story happens', 'the main character'], answer: 0}],
      'Look back for evidence. Revise your answer if the text says something different.', 'Look at a cereal box together. Find a heading, a picture and a caption.'),

    'grade-2-elar-lesson-8': deck('Study Literary Elements', 'I can describe characters, plot, setting, and theme.', [
      ['✍️', 'Authors write to inform, entertain or persuade. Look for their purpose.', {type: 'scene', items: [o('inform: facts', '📘'), o('entertain: fun', '😄'), o('persuade: do this', '📣')], result: 'Every author has a purpose.'},
        choose('A poster says, “Join the reading club today!” What is its purpose?', [o('to persuade', '📣'), o('to entertain', '😄')], 0, 'It wants you to do something.')],
      ['⚖️', 'A fact can be checked. An opinion tells a feeling. Look for evidence.', {type: 'tiles', tiles: ['Dogs have four legs: fact', 'Dogs are the best: opinion'], result: 'Facts can be checked. Opinions are feelings.'},
        choose('Which is an opinion?', [o('Pizza is the best food.', '🍕'), o('Pizza has cheese.', '🧀')], 0, '“The best” tells a feeling.')],
      ['👀', 'Notice who tells the story. I and me mean first person. He and she mean third person.', {type: 'tiles', tiles: ['I', 'me', 'my', '→', 'first person'], result: 'I, me, my: first person.'},
        choose('“She ran to the bus.” Which point of view is it?', [o('third person'), o('first person')], 0, 'She is a third-person word.')]
    ], [{q: 'Repeating words can help readers remember an idea.', options: tf, answer: 0}, {q: 'Which is figurative language?', options: ['as busy as a bee', 'the bee is yellow'], answer: 0}],
      'Reread and look again at the author’s words. A second look finds more.', 'Find one ad or sign together. Talk about what it wants you to do.'),

    'grade-2-elar-lesson-9': deck('Explore Genres and Text Structures', 'I can identify genre features, organization, and persuasive choices.', [
      ['💭', 'Plan before you draft. List ideas, pick one, then write.', {type: 'steps', steps: ['List three ideas', 'Pick the best one', 'Jot the beginning, middle and end'], result: 'A plan makes drafting easier.'},
        sequence('Tap the writing steps in order.', [o('plan', '💭'), o('draft', '✏️'), o('revise', '🔁')], 'Plan, draft, then revise.')],
      ['✏️', 'Revise by adding a detail, cutting extra words, or moving words.', {type: 'tiles', tiles: ['The dog ran.', '→', 'The muddy dog ran home.'], result: 'Details make writing clearer.'},
        choose('Which sentence has a better detail?', [o('The red kite flew high.', '🪁'), o('The kite flew.', '🪁')], 0, 'Red and high add details.')],
      ['✅', 'Edit with a checklist. Check verbs, nouns and describing words.', {type: 'steps', steps: ['Subject and verb agree', 'Verb tense is right', 'Names start with capitals'], result: 'A checklist helps you edit.'},
        choose('Which sentence is edited well?', [o('The birds sing.', '🐦'), o('The birds sings.', '🐦')], 0, 'Birds sing: subject and verb agree.')]
    ], [{q: 'Revise means change writing to make it clearer.', options: tf, answer: 0}, {q: 'Which verb is past tense?', options: ['jumped', 'will jump'], answer: 0}],
      'A first draft is a start. Revise and edit to make it better.', 'Write a grocery list together. Add a describing word to each item.'),

    'grade-2-elar-lesson-10': deck('Notice Author Choices', 'I can explain an author’s purpose, craft, and point of view.', [
      ['🔠', 'Days, months and names begin with capital letters.', {type: 'tiles', tiles: ['Monday', 'June', 'Dear Ana,'], result: 'Days, months and greetings get capitals.'},
        choose('Which is written correctly?', [o('Friday'), o('friday')], 0, 'Days of the week start with a capital.')],
      ['🔁', 'Reread and edit. Fix pronouns, joining words and end marks.', {type: 'tiles', tiles: ['Sam ran.', 'Lee ran.', '→', 'Sam and Lee ran.'], result: 'And joins two subjects.'},
        choose('“Ben lost ___ hat.” Which pronoun fits?', [o('his'), o('he')], 0, 'His shows the hat belongs to Ben.')],
      ['📣', 'Publish neat, edited writing. Then share it with readers.', {type: 'steps', steps: ['Edit your draft', 'Copy it neatly', 'Share it with a reader'], result: 'Edit, copy, share.'},
        select('Tap the ways to publish.', [ok('read it to the class', '🎤'), ok('hang it on the wall', '🖼️'), o('throw it away', '🗑️')], 'Reading aloud and posting share your writing.')]
    ], [{q: 'An apostrophe can show that something belongs to someone.', options: tf, answer: 0}, {q: 'Which date is correct?', options: ['June 5, 2026', 'june 5 2026'], answer: 0}],
      'Reread your writing to edit. Fix capitals, pronouns and marks before you publish.', 'Write a short note to a relative. Check capitals and end marks together.'),

    'grade-2-elar-lesson-11': deck('Plan, Revise, and Edit Writing', 'I can plan, draft, revise, edit, publish, and share writing.', [
      ['📝', 'Pick a form that fits: a story, a poem, a how-to, or a letter.', {type: 'scene', items: [o('story', '📖'), o('poem', '🎵'), o('how-to', '🪜'), o('letter', '✉️')], result: 'Choose the form that fits your purpose.'},
        choose('You want to thank Grandma for a gift. Which form fits?', [o('a letter', '✉️'), o('a poem about the sea', '🌊')], 0, 'A thank-you letter fits.')],
      ['🔎', 'Research starts with a question. Gather facts from sources that fit.', {type: 'steps', steps: ['Ask a question', 'Find sources', 'Take notes'], result: 'Question, sources, notes.'},
        choose('Which question could you answer in a book about bees?', [o('How do bees make honey?', '🐝'), o('What did I eat today?', '🍽️')], 0, 'A bee book can answer it.')],
      ['📚', 'A primary source comes from someone who was there. A secondary source retells it.', {type: 'scene', items: [o('primary: a diary', '📔'), o('secondary: a book about it', '📗')], result: 'Primary sources come from people who were there.'},
        choose('A letter written by someone at a parade is a…', [o('primary source', '📔'), o('secondary source', '📗')], 0, 'The writer was there.')]
    ], [{q: 'A thank-you note has a greeting and a closing.', options: tf, answer: 0}, {q: 'What is a source?', options: ['a place information comes from', 'a kind of poem'], answer: 0}],
      'Reread your draft and your notes. Revise until your ideas are clear.', 'Write a thank-you note together to someone who helped your family.'),

    'grade-2-elar-lesson-12': deck('Research and Share Learning', 'I can research a question, evaluate sources, and present results.', [
      ['📌', 'Cite your sources. Write the title and the author.', {type: 'tiles', tiles: ['Title', '+', 'Author', '=', 'Citation'], result: 'Title plus author names a source.'},
        choose('Which names a source?', [o('Ocean Life by Tom Lee', '📘'), o('a good book', '📘')], 0, 'It gives the title and the author.')],
      ['🔁', 'Check facts before you share. Revise anything that is not clear.', {type: 'steps', steps: ['Read your notes again', 'Check each fact in the source', 'Fix anything unclear'], result: 'Checked facts make clear results.'},
        choose('A fact in your notes does not match the book. What should you do?', [o('fix it'), o('keep it')], 0, 'Fix it so it matches the source.')],
      ['🎤', 'Choose a way to present: a poster, a talk, or slides.', {type: 'scene', items: [o('poster', '🖼️'), o('talk', '🎤'), o('slides', '💻')], result: 'Results can be shared many ways.'},
        select('Tap good ways to present results.', [ok('a poster', '🖼️'), ok('a short talk', '🎤'), o('a secret note', '🤐')], 'Posters and talks share results.')]
    ], [{q: 'Citing a source tells where facts came from.', options: tf, answer: 0}, {q: 'Which is a way to present results?', options: ['a short talk', 'hiding your notes'], answer: 0}],
      'Check your facts against the source and revise before you present.', 'Ask your child to teach you one fact they learned and name its source.')
  });
}());
