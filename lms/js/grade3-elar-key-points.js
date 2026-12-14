/* Key Points decks for Grade 3 ELAR Lessons 1–12 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word (lms/curriculum/production/grade-3-elar.js).
   Every Grade 3 ELAR lesson currently shares the same three key points, vocabulary, misconception and “remember”
   line, so the card text, models, activities and the two-question check are written to each lesson's own
   objective and TEKS. Word tiles, numbered steps, labelled scenes and charts show each idea; every picture has a
   word label. Grade 3 decks finish only after every card's activity and the check. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var tf = ['true', 'false'];
  var REVIEW = 'Grade 3 ELAR: card titles are the lesson’s key points (shared by every Grade 3 ELAR lesson); examples, models and activities are new, written to this lesson’s TEKS, and need academic review.';
  var KP = ['Readers use evidence and craft knowledge to build understanding.', 'Writers plan, revise, edit, and match genre to purpose and audience.', 'Researchers check sources and present ideas clearly.'];
  var WORDS = [['evidence', 'a detail that supports an idea', '🔎'], ['coherence', 'ideas that fit together clearly', '🧩'], ['source', 'a place information comes from', '📚']];
  var MISCONCEPTION = 'A first response is complete without evidence, revision, or source checking.';
  var REMEMBER = 'Read closely, explain your thinking, and check your evidence.';
  function deck(title, intro, cards, check, word, fix, home) {
    return {level: 'g3', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: cards.map(function (c, i) { return {icon: c[0], title: KP[i], text: c[1], demo: c[2], tryIt: c[3]}; }),
      check: check, vocabulary: WORDS.concat([word]), mistake: {text: MISCONCEPTION, fix: fix}, remember: REMEMBER, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-3-elar-lesson-1': deck('Speak, Listen, and Collaborate', 'I can listen, speak clearly, and collaborate.', [
      ['👂', 'Good listeners use what a speaker says as evidence. They notice a key detail, then ask a question about it.',
        {type: 'steps', steps: ['Listen to the speaker', 'Notice a key detail', 'Ask a question about that detail'], result: 'Relevant questions grow from what the speaker said.'},
        choose('Kai says the class garden needs more shade. Which question is relevant?', [o('Where could we add shade?', '🌳'), o('What is your favorite game?', '🎮')], 0, 'It asks about Kai’s idea: shade for the garden.')],
      ['🗣️', 'Speakers plan what to say and how to say it. Look at listeners, keep a steady rate, and speak clearly.',
        {type: 'scene', items: [o('eye contact', '👀'), o('steady rate', '🐢'), o('loud enough', '🔊'), o('clear words', '🗣️')], result: 'Clear delivery helps listeners follow your ideas.'},
        select('Tap the habits of a clear speaker.', [ok('looks at the audience', '👀'), ok('speaks at a steady rate', '🐢'), o('mumbles very fast', '🤐')], 'Eye contact and a steady rate make speech clear.')],
      ['🤝', 'Groups check facts and share ideas politely. Follow the group’s rules: take turns and build on ideas.',
        {type: 'steps', steps: ['Take turns speaking', 'Build on a partner’s idea', 'Disagree politely and give a reason'], result: 'Good group rules help everyone share clearly.'},
        choose('Your partner shares a fact you think is wrong. What is a polite reply?', [o('Can we check that in our book together?', '📖'), o('You are wrong!', '😠')], 0, 'Checking a source together is polite and fair.')]
    ], [{q: 'Which word uses eigh to spell the long a sound?', options: ['eight', 'light'], answer: 0}, {q: 'What does coherence mean?', options: ['ideas that fit together clearly', 'talking as fast as you can'], answer: 0}],
    ['protocol', 'an agreed way a group does something', '🤝'], 'Before you speak, listen to others, check your facts, and add evidence.',
    'At dinner, take turns sharing one idea. Each person asks one relevant question about another person’s idea.'),

    'grade-3-elar-lesson-2': deck('Decode and Spell Multisyllabic Words', 'I can decode and spell words using patterns and syllables.', [
      ['🧩', 'Readers use clues inside a word. Find the vowels, then split the word into syllables.',
        {type: 'tiles', tiles: ['pic', 'nic'], result: 'VCCV: split between the two consonants: pic-nic.', say: 'pic, nic, picnic'},
        choose('Where does tiger split? The i says its name.', [o('ti-ger'), o('tig-er')], 0, 'The first syllable is open, so the i is long: ti-ger.')],
      ['✏️', 'Writers edit spelling with rules. Some suffixes change how the base word is spelled.',
        {type: 'steps', steps: ['make + ing = making (drop the e)', 'cry + ed = cried (change y to i)', 'stop + ed = stopped (double the p)'], result: 'Suffix rules change the spelling of base words.'},
        choose('Add -ed to carry. Which spelling is right?', [o('carried'), o('carryed')], 0, 'Change y to i, then add -ed: carried.')],
      ['📖', 'When a spelling is unclear, check a source like a dictionary. Homophones sound alike but have different meanings.',
        {type: 'scene', items: [o('their: belongs to them', '👪'), o('there: a place', '📍'), o('they’re: they are', '➕')], result: 'Meaning tells you which homophone to spell.'},
        choose('The wind ___ the leaves away. Which word fits?', [o('blew', '🌬️'), o('blue', '🔵')], 0, 'Blew is the action of the wind.')]
    ], [{q: 'Which word has a prefix?', options: ['replay', 'player'], answer: 0}, {q: 'A syllable is a word part with one vowel sound.', options: tf, answer: 0}],
    ['syllable', 'a word part with one vowel sound', '👏'], 'Check each spelling with a rule or a dictionary before you call a word finished.',
    'Find three long words on a food box. Clap and split each one into syllables together.'),

    'grade-3-elar-lesson-3': deck('Build Vocabulary and Fluency', 'I can use resources, context, and fluency to understand text.', [
      ['🔍', 'Readers use context as evidence. The words around a new word can explain it.',
        {type: 'steps', steps: ['Find the new word', 'Reread the words around it', 'Test a meaning in the sentence'], result: 'Context clues are evidence for a word’s meaning.'},
        choose('The trail was so steep that we climbed slowly. What does steep mean?', [o('sharply sloped', '⛰️'), o('flat and smooth', '➖')], 0, 'Climbing slowly is the clue: steep means sharply sloped.')],
      ['➕', 'Writers build exact words with affixes. A prefix or suffix changes a word’s meaning.',
        {type: 'tiles', tiles: ['dis', '+ agree', '= disagree'], result: 'dis- means not, so disagree means not agree.'},
        choose('Which word means “the state of being kind”?', [o('kindness'), o('unkind')], 0, 'The suffix -ness turns kind into a noun: kindness.')],
      ['📕', 'Researchers check a dictionary. An entry shows meaning, syllables, and how to say the word.',
        {type: 'scene', items: [o('meaning', '💡'), o('syllables: riv-er', '👏'), o('how to say it: RIV-er', '🗣️')], result: 'A dictionary entry gives meaning, syllables, and pronunciation.'},
        sequence('Dictionaries use ABC order. Put these words in order.', [o('pebble'), o('pencil'), o('pepper')], 'The third letters b, n and p decide the order.')]
    ], [{q: 'What does the prefix pre- mean?', options: ['before', 'again'], answer: 0}, {q: 'Context clues are words near a new word that help explain it.', options: tf, answer: 0}],
    ['context', 'the words around a word that help explain it', '🔍'], 'Check a new word with context clues and a dictionary before you decide what it means.',
    'Pick a word from a recipe or a sign. Look it up together and clap its syllables.'),

    'grade-3-elar-lesson-4': deck('Read with Purpose and Monitor Meaning', 'I can choose a purpose and repair comprehension.', [
      ['🔮', 'Readers set a purpose and make predictions. Text evidence confirms or corrects each prediction.',
        {type: 'steps', steps: ['Set a purpose for reading', 'Predict from the title and headings', 'Read on and confirm or correct'], result: 'Predictions are checked with evidence from the text.'},
        choose('A book is titled “Saving the Sea Turtles.” Which prediction fits?', [o('It tells how people help sea turtles.', '🐢'), o('It is about race cars.', '🏎️')], 0, 'The title is evidence: the book is about helping sea turtles.')],
      ['🔤', 'Writers choose exact words for their audience. Synonyms, antonyms, and idioms each do a job.',
        {type: 'scene', items: [o('synonyms: big and large', '🟰'), o('antonyms: hot and cold', '↔️'), o('idiom: under the weather means sick', '🤒')], result: 'Word choice shapes what readers understand.'},
        choose('Which word is an antonym of ancient?', [o('modern'), o('old')], 0, 'Ancient means very old, so modern is its opposite.')],
      ['❓', 'Researchers ask questions before, during, and after reading a source.',
        {type: 'steps', steps: ['Before: What do I expect to learn?', 'During: What does this part mean?', 'After: What do I still wonder?'], result: 'Questions help readers learn from a source.'},
        select('Tap the questions that help you understand a source about volcanoes.', [ok('What makes a volcano erupt?', '🌋'), ok('Where are most volcanoes found?', '🗺️'), o('What is for lunch?', '🥪')], 'Both questions are about volcanoes.')]
    ], [{q: 'A homograph is spelled the same as another word but has a different meaning, like bat.', options: tf, answer: 0}, {q: 'What should you do with a prediction as you read?', options: ['confirm or correct it with evidence', 'forget about it'], answer: 0}],
    ['prediction', 'a thoughtful guess about what will come next', '🔮'], 'Check each prediction against the text, and change it when the evidence shows something new.',
    'Before reading tonight, look at the cover and make a prediction. After reading, check it together.'),

    'grade-3-elar-lesson-5': deck('Infer and Support Ideas', 'I can infer ideas and support them with evidence.', [
      ['🧠', 'An inference joins a text clue with what you know. Evidence shows your inference makes sense.',
        {type: 'tiles', tiles: ['text clue', '+', 'what I know', '=', 'inference'], result: 'Clue plus knowledge makes an inference.'},
        choose('Text: Max yawned and rubbed his eyes. What can you infer?', [o('Max is tired.', '😴'), o('Max is hungry.', '🍎')], 0, 'Yawning and rubbing eyes are clues that Max is tired.')],
      ['📝', 'Writers respond with an idea, then support it. A paraphrase keeps the meaning in new words.',
        {type: 'steps', steps: ['State your idea', 'Quote or paraphrase evidence', 'Explain how the evidence supports your idea'], result: 'A strong response is supported by evidence.'},
        choose('Which paraphrase keeps the meaning of “The puppy dashed across the yard”?', [o('The puppy ran quickly across the yard.'), o('The puppy slept in the yard.')], 0, 'Dashed means ran quickly, so the meaning stays the same.')],
      ['🔁', 'Researchers check that they understand a source. When meaning breaks down, they use a fix-up strategy.',
        {type: 'scene', items: [o('reread', '🔁'), o('ask a question', '❓'), o('annotate: jot a note', '📝'), o('use what I know', '🧠')], result: 'Fix-up strategies repair meaning.'},
        select('Tap the fix-up strategies.', [ok('reread the part', '🔁'), ok('write a note in the margin', '📝'), o('skip the whole page', '⏭️')], 'Rereading and notes help repair meaning.')]
    ], [{q: 'An inference needs a clue from the text.', options: tf, answer: 0}, {q: 'What does paraphrase mean?', options: ['say it in your own words and keep the meaning', 'copy it word for word'], answer: 0}],
    ['inference', 'an idea built from text clues and what you know', '🧠'], 'Back up each inference with a text detail, and reread to check that it fits.',
    'Read a short message or story together. Make one inference and name the clue that supports it.'),

    'grade-3-elar-lesson-6': deck('Respond, Retell, and Paraphrase', 'I can respond to sources while preserving meaning.', [
      ['💡', 'Readers find the theme, the lesson a story teaches. A topic only names what the story is about.',
        {type: 'tiles', tiles: ['topic: friendship', '→', 'theme: Good friends help each other.'], result: 'A topic names a subject; a theme states a lesson.'},
        choose('Which one is a theme?', [o('Hard work pays off.', '🏆'), o('soccer', '⚽')], 0, 'It states a lesson in a full sentence.')],
      ['📚', 'Writers build plots with a conflict and a resolution. The setting can shape what happens.',
        {type: 'steps', steps: ['Beginning: meet the characters and setting', 'Middle: the conflict grows', 'End: the resolution solves the problem'], result: 'A plot moves from conflict to resolution.'},
        sequence('Put this plot in order.', [o('A kite gets stuck in a tree', '🪁'), o('Two friends build a long hook', '🪝'), o('The kite comes free', '🎉')], 'Conflict, event, resolution: the plot is in order.')],
      ['📝', 'Researchers take notes and paraphrase. Good notes keep the source’s meaning in your own words.',
        {type: 'scene', items: [o('note: key words', '📝'), o('annotate: mark the text', '🖍️'), o('sketch: draw the idea', '✏️')], result: 'Notes help you remember and retell a source.'},
        choose('Source: “Bees carry pollen from flower to flower.” Which note keeps the meaning?', [o('bees move pollen between flowers', '🐝'), o('bees are yellow', '🟡')], 0, 'The note keeps the main idea in a few words.')]
    ], [{q: 'A fable often ends with a lesson called a moral.', options: tf, answer: 0}, {q: 'What is the conflict in a story?', options: ['the problem the characters face', 'the last page'], answer: 0}],
    ['theme', 'the lesson or message of a story', '💡'], 'Check your retelling against the text so it keeps the meaning and the order.',
    'After a story or movie, ask: What was the problem? How was it solved? What was the lesson?'),

    'grade-3-elar-lesson-7': deck('Analyze Theme, Characters, and Plot', 'I can analyze theme, characters, plot, and setting.', [
      ['🎭', 'Readers notice the craft in poems and plays. Rhyme, stanzas, and dialogue each do a job.',
        {type: 'scene', items: [o('poem: lines and stanzas', '📜'), o('rhyme scheme: AABB', '🎵'), o('drama: dialogue and acts', '🎭')], result: 'Each genre has its own structure.'},
        choose('A group of lines in a poem is called a ___.', [o('stanza', '📜'), o('chapter', '📖')], 0, 'Poems are built from stanzas.')],
      ['📣', 'Arguments state a claim for an audience. Facts can be checked, but opinions tell feelings.',
        {type: 'steps', steps: ['Claim: We need a crosswalk by the park.', 'Fact: Many cars pass the park each hour.', 'Audience: the city council'], result: 'An argument has a claim, support, and an audience.'},
        choose('Which sentence is an opinion?', [o('Recess is the best part of the day.'), o('Recess lasts 20 minutes.')], 0, '“Best” tells a feeling, so it is an opinion.')],
      ['📊', 'Informational texts organize facts. Graphs and timelines present ideas clearly.',
        {type: 'chart', rows: [['Monday rain (cm)', 2], ['Tuesday rain (cm)', 5], ['Wednesday rain (cm)', 3]], result: 'The graph shows Tuesday was the rainiest day.'},
        choose('Which day had the most rain on the graph?', [o('Tuesday'), o('Monday')], 0, 'Tuesday has the longest bar: 5 cm.')]
    ], [{q: 'Rain fell, so the river rose. Which part is the cause?', options: ['Rain fell', 'The river rose'], answer: 0}, {q: 'A claim is the main point a writer argues.', options: tf, answer: 0}],
    ['claim', 'the main point a writer argues', '📣'], 'Check the facts and evidence in a text before you name its central idea or claim.',
    'Read a short poem together. Clap where the lines rhyme and name the rhyme scheme.'),

    'grade-3-elar-lesson-8': deck('Explore Genres and Text Structures', 'I can recognize genre features, structures, claims, and evidence.', [
      ['✨', 'Readers use craft knowledge. Similes, onomatopoeia, and hyperbole each create an effect.',
        {type: 'scene', items: [o('simile: fast as a cheetah', '🐆'), o('onomatopoeia: buzz', '🐝'), o('hyperbole: I could sleep for a year', '😴')], result: 'Figurative language helps readers see and feel.'},
        choose('Which word is onomatopoeia?', [o('Crash!', '💥'), o('Quiet.', '🤫')], 0, 'Crash sounds like the noise it names.')],
      ['🧭', 'Writers choose a structure and a point of view that fit their purpose.',
        {type: 'steps', steps: ['Purpose: inform, entertain, or persuade', 'Structure: time order, compare, or problem and solution', 'Point of view: first person (I) or third person (she, he)'], result: 'Craft choices match the author’s purpose.'},
        choose('A narrator says she and he and is not in the story. Which point of view is it?', [o('third person'), o('first person')], 0, 'An outside narrator using she and he is third person.')],
      ['🖼️', 'Researchers read print features and digital media. Bold words, captions, and videos present ideas clearly.',
        {type: 'scene', items: [o('bold word: a key term', '🅱️'), o('caption: explains a picture', '🖼️'), o('video: shows it in action', '🎬')], result: 'Features help readers find and understand information.'},
        select('Tap the text features.', [ok('caption', '🖼️'), ok('heading', '🔠'), o('a sneeze', '🤧')], 'Captions and headings are text features.')]
    ], [{q: 'Hyperbole is an exaggeration that is not meant to be true.', options: tf, answer: 0}, {q: 'Which pronoun signals first-person point of view?', options: ['I', 'they'], answer: 0}],
    ['simile', 'a comparison that uses like or as', '🔗'], 'Point to the exact words that show the author’s craft, then explain their purpose.',
    'Find a simile or a hyperbole in a song, an ad, or a book. Explain what it really means.'),

    'grade-3-elar-lesson-9': deck('Explain Author Craft and Point of View', 'I can explain author purpose and craft choices.', [
      ['🏗️', 'Readers notice how authors build ideas. An opening, details, and a closing make writing coherent.',
        {type: 'steps', steps: ['Introduction: hook the reader', 'Body: relevant details', 'Conclusion: wrap up the idea'], result: 'A purposeful structure makes writing coherent.'},
        choose('Which part wraps up a paragraph?', [o('conclusion'), o('introduction')], 0, 'The conclusion closes the idea.')],
      ['🔁', 'Writers revise by adding, deleting, combining, or moving ideas. Then they edit the grammar.',
        {type: 'tiles', tiles: ['The dog ran.', '+', 'The dog barked.', '→', 'The dog ran and barked.'], result: 'Combining sentences makes writing smoother.'},
        choose('Which verb agrees? The birds ___ south.', [o('fly'), o('flies')], 0, 'Birds is plural, so the verb is fly.')],
      ['🕸️', 'Researchers and writers gather ideas first. A brainstorm helps you plan a clear draft.',
        {type: 'scene', items: [o('brainstorm list', '📝'), o('idea web', '🕸️'), o('quick sketch', '✏️')], result: 'Planning tools turn ideas into a clear draft.'},
        select('Tap good ways to plan a first draft.', [ok('make an idea web', '🕸️'), ok('list details', '📝'), o('start with no ideas at all', '🚫')], 'Webs and lists help you plan.')]
    ], [{q: 'Which word is a proper noun?', options: ['Texas', 'state'], answer: 0}, {q: 'What is the comparative form of tall?', options: ['taller', 'tallest'], answer: 0}],
    ['revise', 'change a draft to make the ideas clearer', '🔁'], 'A first draft is a start. Revise it for clarity, then edit it for grammar.',
    'Write two short sentences together. Then combine them into one smooth sentence.'),

    'grade-3-elar-lesson-10': deck('Plan, Revise, and Edit Writing', 'I can plan, revise, edit, publish, and share writing.', [
      ['🔠', 'Readers notice conventions. Capitals and punctuation guide how a text is read.',
        {type: 'tiles', tiles: ['Dr. Lee', 'visited', 'Austin', 'on', 'Labor Day.'], result: 'Titles, places, and holidays start with capital letters.'},
        choose('Which place name is capitalized correctly?', [o('Mount Bonnell', '⛰️'), o('mount bonnell', '⛰️')], 0, 'Each word in a place name starts with a capital.')],
      ['✅', 'Writers edit with a checklist. They check capitals, punctuation, spelling, and grammar.',
        {type: 'steps', steps: ['Capitals: names, places, holidays', 'Punctuation: commas and apostrophes', 'Spelling: check tricky words', 'Grammar: pronouns and verbs'], result: 'Editing makes writing correct and clear.'},
        choose('Which sentence uses an apostrophe correctly?', [o('The dog’s bowl is empty.'), o('The dogs bowl’s is empty.')], 0, 'The apostrophe shows the bowl belongs to the dog.')],
      ['📢', 'Writers publish for an audience. Choose a clear, neat way to share your work.',
        {type: 'scene', items: [o('poster', '🖼️'), o('class book', '📘'), o('slide show', '💻')], result: 'Publishing shares writing with real readers.'},
        select('Tap ways to publish writing.', [ok('read it aloud to the class', '🎤'), ok('add it to a class book', '📘'), o('hide it in a drawer', '🗄️')], 'Reading aloud and class books share writing.')]
    ], [{q: 'Which word is an adverb that tells when?', options: ['yesterday', 'quickly'], answer: 0}, {q: 'Use a comma before and when it joins two complete sentences.', options: tf, answer: 0}],
    ['edit', 'fix capitals, punctuation, spelling, and grammar', '✅'], 'Reread and edit with a checklist before you publish.',
    'Write a shopping list as one sentence with commas. Check each comma together.'),

    'grade-3-elar-lesson-11': deck('Compose Across Genres', 'I can compose literary, informational, argumentative, and correspondence texts.', [
      ['🗂️', 'Readers learn genre features from model texts. Each genre has parts that readers expect.',
        {type: 'scene', items: [o('narrative: I tell a true story', '🧒'), o('poem: lines and rhythm', '📜'), o('letter: greeting and closing', '✉️'), o('opinion: claim and reasons', '📣')], result: 'Genre features tell readers what kind of text it is.'},
        choose('A text starts “Dear Grandpa,” and ends “Love, Ana.” What genre is it?', [o('a letter', '✉️'), o('a poem', '📜')], 0, 'A greeting and a closing show it is a letter.')],
      ['🎯', 'Writers match genre to purpose and audience. To persuade, write an opinion with reasons.',
        {type: 'steps', steps: ['Purpose: persuade', 'Genre: opinion essay', 'Parts: opinion, reasons, conclusion'], result: 'The purpose decides the genre.'},
        choose('You want to teach facts about bats. Which genre fits?', [o('informational text', '🦇'), o('fairy tale', '🏰')], 0, 'Informational texts teach facts.')],
      ['📔', 'Researchers use primary and secondary sources. A primary source comes from someone who was there.',
        {type: 'scene', items: [o('primary: a diary from the event', '📔'), o('primary: a photo from that day', '📷'), o('secondary: a book written later', '📚')], result: 'Primary sources are firsthand; secondary sources retell.'},
        choose('Which is a secondary source?', [o('an encyclopedia article', '📚'), o('a letter written by someone who was there', '✉️')], 0, 'An encyclopedia retells events later, so it is secondary.')]
    ], [{q: 'An opinion essay needs reasons that support the opinion.', options: tf, answer: 0}, {q: 'Which is a research question?', options: ['How do rivers carve canyons?', 'I like canyons.'], answer: 0}],
    ['genre', 'a kind of text, such as a poem or a letter', '🗂️'], 'Plan for your genre, revise for your audience, and check that your sources are relevant.',
    'Write a thank-you note together to someone who helped your family this week.'),

    'grade-3-elar-lesson-12': deck('Research, Cite, and Present', 'I can research, avoid plagiarism, cite, and present learning.', [
      ['🔎', 'Readers show understanding by restating what they learned in their own words.',
        {type: 'steps', steps: ['Read the source', 'Cover it', 'Say the idea in your own words', 'Check it against the source'], result: 'Restating shows you understand the information.'},
        choose('Source: “Hummingbirds can fly backward.” Which restatement shows understanding?', [o('Hummingbirds are able to fly in reverse.', '🐦'), o('Hummingbirds are big birds.', '🦅')], 0, 'It keeps the meaning in new words.')],
      ['✍️', 'Writers give credit. Paraphrasing uses your own words, but plagiarism copies without credit.',
        {type: 'scene', items: [o('paraphrase: own words plus credit', '✅'), o('plagiarism: copied words, no credit', '❌')], result: 'Paraphrase and always give credit.'},
        choose('Which one is plagiarism?', [o('copying a paragraph and calling it yours', '❌'), o('writing the idea in your words and naming the book', '✅')], 0, 'Copying without credit is plagiarism.')],
      ['🎤', 'Researchers list sources on a works cited page. Then they pick a clear way to present.',
        {type: 'scene', items: [o('written report', '📄'), o('oral talk', '🎤'), o('multimodal slide show', '💻')], result: 'Choose the mode that fits your audience.'},
        select('Tap the parts of a works cited entry.', [ok('author', '✍️'), ok('title', '📕'), o('your favorite color', '🎨')], 'Entries list the author and the title.')]
    ], [{q: 'A works cited page lists the sources you used.', options: tf, answer: 0}, {q: 'Which presentation is multimodal?', options: ['a slide show with pictures and speech', 'one written sentence'], answer: 0}],
    ['plagiarism', 'using someone’s words or ideas without giving credit', '🚫'], 'Check each source, paraphrase it, and give credit before you present.',
    'Read a short article together. Each person paraphrases one fact and names the source.')
  });
}());
