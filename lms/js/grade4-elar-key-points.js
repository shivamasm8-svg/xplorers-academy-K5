/* Key Points decks for Grade 4 ELAR Lessons 1–12 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word (lms/curriculum/production/grade-4-elar.js).
   Every Grade 4 ELAR lesson currently shares the same three key points, vocabulary, misconception and “remember”
   line, and most lesson titles do not match their TEKS tags, so the big idea, card text, models, activities and the
   two-question check are written to each lesson's own TEKS tags (the published objective is kept as the intro).
   Word tiles, numbered steps, labelled scenes and charts show each idea; every picture has a word label.
   Grade 4 decks finish only after every card's activity and the check. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var tf = ['true', 'false'];
  var REVIEW = 'Grade 4 ELAR: card titles are the lesson’s key points (shared by every Grade 4 ELAR lesson); the big idea, examples, models and activities are new, written to this lesson’s TEKS tags (which often differ from the lesson title), and need academic review.';
  var KP = ['Readers cite details, infer meaning, and explain how authors organize and craft texts.', 'Writers plan for purpose and audience, develop ideas, and revise for clarity.', 'Researchers evaluate sources, paraphrase responsibly, and communicate findings.'];
  var WORDS = [['evidence', 'a detail that supports an idea', '🔎'], ['inference', 'a conclusion based on clues and prior knowledge', '🧠'], ['revise', 'to improve ideas, organization, or details', '🔁']];
  var MISCONCEPTION = 'A first draft is finished, or an opinion is automatically evidence.';
  var REMEMBER = 'Read closely, explain your thinking, and revise for your audience.';
  function deck(title, big, intro, cards, check, word, fix, home) {
    return {level: 'g4', requireTry: true, status: 'Draft — Needs Review', review: REVIEW + ' Published title: ' + title + '.', bigIdea: big, intro: intro,
      points: cards.map(function (c, i) { return {icon: c[0], title: KP[i], text: c[1], demo: c[2], tryIt: c[3]}; }),
      check: check, vocabulary: WORDS.concat([word]), mistake: {text: MISCONCEPTION, fix: fix}, remember: REMEMBER, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-4-elar-lesson-1': deck('Reading and Discussion Routines', 'Strong discussions and careful decoding both help us understand what we hear and read.',
      'I can discuss a text, listen actively, and support ideas with evidence.', [
      ['👂', 'Active listeners use a speaker’s details as evidence. They ask questions to clarify and add comments that fit.',
        {type: 'steps', steps: ['Listen to the whole idea', 'Name one detail you heard', 'Ask a question or add a comment about it'], result: 'Clarifying questions and pertinent comments grow from what the speaker said.'},
        choose('Jada says the school garden floods after storms. Which question asks her to clarify?', [o('Which part of the garden floods first?', '🌱'), o('What movie did you watch?', '🎬')], 0, 'It asks about Jada’s own detail: the flooding garden.')],
      ['🗣️', 'Speakers plan an opinion and support it with accurate facts. Then they deliver it clearly to the audience.',
        {type: 'scene', items: [o('opinion plus a fact', '💬'), o('eye contact', '👀'), o('steady rate', '🐢'), o('clear volume', '🔊')], result: 'A supported opinion, spoken clearly, convinces listeners.'},
        select('Tap the parts of a strong spoken opinion.', [ok('a fact that supports it', '📊'), ok('eye contact with listeners', '👀'), o('mumbling very fast', '🤐')], 'Facts and clear delivery make an opinion strong.')],
      ['🔤', 'Readers decode long words by syllable type. Plural rules matter too: leaf becomes leaves.',
        {type: 'tiles', tiles: ['muf', 'fin', '→', 'muf-fin'], result: 'Two closed syllables: split between the middle consonants.', say: 'muf, fin, muffin'},
        choose('Which plural is correct?', [o('knives', '🔪'), o('knifes', '🔪')], 0, 'Change f to v and add -es: knives.')]
    ], [{q: 'Which syllable type ends with a vowel, like the first part of pa-per?', options: ['open', 'closed'], answer: 0}, {q: 'A fair group plan gives each member a clear job.', options: tf, answer: 0}],
    ['clarify', 'to make an idea clearer by asking or explaining', '❓'], 'Before you share an opinion, check it against a fact, and plan who does each group job.',
    'At dinner, each person shares an opinion and one fact that supports it. Others ask one clarifying question.'),

    'grade-4-elar-lesson-2': deck('Word Study and Fluency', 'Prefixes, suffixes, and spelling patterns unlock long words.',
      'I can use word knowledge, context, and fluency to understand texts.', [
      ['🧩', 'Readers decode with affixes. A prefix changes meaning; a suffix can change the base word’s spelling.',
        {type: 'tiles', tiles: ['re', '+ build', '= rebuild'], result: 're- means again, so rebuild means build again.'},
        choose('What is the base word in hurried?', [o('hurry'), o('hurri')], 0, 'The y changed to i before -ed, so the base word is hurry.')],
      ['✏️', 'Writers spell homophones by meaning. Compound words, contractions, and abbreviations each follow rules.',
        {type: 'scene', items: [o('compound: sun + flower', '🌻'), o('contraction: did not → didn’t', '✂️'), o('abbreviation: Street → St.', '🛣️')], result: 'Each short form has a spelling rule.'},
        choose('The wind ___ the hat off my head. Which word fits?', [o('blew', '🌬️'), o('blue', '🔵')], 0, 'Blew is the action of the wind.')],
      ['👏', 'Clap syllables to check a spelling. Each syllable has one vowel sound.',
        {type: 'steps', steps: ['Say the word slowly', 'Clap each syllable', 'Spell one syllable at a time'], result: 'Syllables help you spell long words correctly.'},
        sequence('Build the word wonderful. Put the syllables in order.', [o('won'), o('der'), o('ful')], 'won-der-ful: three syllables, three vowel sounds.')]
    ], [{q: 'What does the prefix un- usually mean?', options: ['not', 'again'], answer: 0}, {q: 'Homophones sound the same but have different meanings.', options: tf, answer: 0}],
    ['affix', 'a prefix or suffix added to a base word', '🧩'], 'After you spell a word, check it against a rule or a dictionary before you call it finished.',
    'Find three long words on a cereal box. Clap and spell each one by syllables together.'),

    'grade-4-elar-lesson-3': deck('Text Evidence and Inference', 'Word parts, context, and reference tools help us spell and understand new words.',
      'I can infer ideas and explain how details support my thinking.', [
      ['🔍', 'Readers infer a word’s meaning from context. Clues can sit in nearby sentences, not just one.',
        {type: 'steps', steps: ['Find the unfamiliar word', 'Read the sentences before and after', 'Test a meaning that fits all of them'], result: 'Context beyond the sentence is evidence for meaning.'},
        choose('The pond was murky. We could not see the fish below. What does murky mean?', [o('cloudy and dark', '🌫️'), o('clear and bright', '✨')], 0, 'Not seeing the fish is the clue: murky means cloudy.')],
      ['➕', 'Writers build exact words with affixes and roots. Prefixes like mis- and suffixes like -ment change meaning.',
        {type: 'tiles', tiles: ['tele', '+ graph', '= telegraph'], result: 'tele means far and graph means write: writing sent far away.'},
        choose('What does misread mean?', [o('read wrongly'), o('read again')], 0, 'mis- means wrongly.')],
      ['📕', 'Researchers check a dictionary or glossary. Entries are in ABC order and show syllables and pronunciation.',
        {type: 'scene', items: [o('meaning', '💡'), o('syllables: com-pare', '👏'), o('pronunciation: kuhm-PAIR', '🗣️')], result: 'A dictionary entry gives meaning, syllables, and how to say it.'},
        sequence('Put these words in ABC order.', [o('cabin'), o('cable'), o('cactus')], 'The third letters b, b, c and then the fourth letters i and l decide the order.')]
    ], [{q: 'Which root means measure, as in thermometer?', options: ['meter', 'auto'], answer: 0}, {q: 'Cursive joins the letters inside each word.', options: tf, answer: 0}],
    ['context', 'the words and sentences around a word that help explain it', '🔍'], 'Check a new word with context and a dictionary; your first guess is only a draft.',
    'Pick a word from a recipe or a sign. Look it up together, clap its syllables, and say it aloud.'),

    'grade-4-elar-lesson-4': deck('Literary Elements', 'Readers set a purpose, ask questions, picture the text, and make connections.',
      'I can analyze plot, characters, setting, theme, and poetic elements.', [
      ['🔮', 'Readers predict with text features and genre. Evidence then confirms or corrects each prediction.',
        {type: 'steps', steps: ['Set a purpose for reading', 'Predict from headings, pictures, and genre', 'Read on and confirm or correct'], result: 'Predictions are checked with evidence from the text.'},
        choose('A book has the heading “How to Care for a Puppy.” Which prediction fits?', [o('It gives steps for puppy care.', '🐶'), o('It is a poem about the moon.', '🌙')], 0, 'The heading is evidence: it teaches puppy care.')],
      ['🖼️', 'Writers choose words that help readers make mental images. Readers connect texts to life and society.',
        {type: 'scene', items: [o('mental image: what I picture', '🖼️'), o('connection: my life', '🧒'), o('connection: another text', '📚'), o('connection: society', '🏙️')], result: 'Pictures in your mind and connections deepen understanding.'},
        select('Tap the connections to society.', [ok('Sharing ideas helps a town fix problems.', '🏙️'), ok('Libraries help whole communities learn.', '📚'), o('I had cereal today.', '🥣')], 'Both connect the text to the wider world.')],
      ['❓', 'Readers ask questions before, during, and after reading. Fluent reading uses expression and a steady rate.',
        {type: 'steps', steps: ['Before: What do I expect to learn?', 'During: What does this part mean?', 'After: What do I still wonder?'], result: 'Questions keep readers thinking about the text.'},
        choose('Which question would a reader ask after reading?', [o('What do I still wonder about this topic?', '🤔'), o('What does the cover show?', '📕')], 0, 'Wondering what is still unknown comes after reading.')]
    ], [{q: 'Prosody means reading with expression.', options: tf, answer: 0}, {q: 'Which homophone means to rule as a king or queen?', options: ['reign', 'rain'], answer: 0}],
    ['prediction', 'a thoughtful guess about what will come next, based on evidence', '🔮'], 'Treat a prediction as a draft: check it against the text and change it when the evidence shows something new.',
    'Before reading tonight, look at the cover and headings and make a prediction. Check it together afterward.'),

    'grade-4-elar-lesson-5': deck('Informational Text Structures', 'Readers infer, combine sources, and respond with evidence.',
      'I can identify structures and explain ideas in informational texts.', [
      ['🧠', 'Readers join a text clue with what they know to infer. Key details point to the most important idea.',
        {type: 'tiles', tiles: ['text clue', '+', 'what I know', '=', 'inference'], result: 'Clue plus knowledge makes an inference.'},
        choose('Text: Ana packed an umbrella and rain boots. What can you infer?', [o('She expects rain.', '🌧️'), o('She is going swimming.', '🏊')], 0, 'Umbrella and boots are clues for rain.')],
      ['📝', 'Writers respond to texts with evidence. They compare ideas across sources and summarize in order.',
        {type: 'steps', steps: ['State your idea', 'Quote or paraphrase evidence', 'Explain how it supports your idea'], result: 'A strong response is backed by text evidence.'},
        choose('Which is a summary of a story about a lost dog found by a neighbor?', [o('A dog got lost, and a neighbor found it.'), o('Dogs have four legs.')], 0, 'It tells the key events in order.')],
      ['🔗', 'Researchers synthesize two sources into a new understanding. When meaning breaks down, they reread.',
        {type: 'scene', items: [o('source 1: a map of puddles', '🗺️'), o('source 2: rain gardens soak water', '🌿'), o('new idea: plant gardens where puddles form', '💡')], result: 'Two sources together build a new idea.'},
        select('Tap the fix-up strategies.', [ok('reread the part', '🔁'), ok('use what I already know', '🧠'), o('skip the whole chapter', '⏭️')], 'Rereading and background knowledge repair meaning.')]
    ], [{q: 'An inference needs a clue from the text.', options: tf, answer: 0}, {q: 'Which word means to put ideas from two sources together?', options: ['synthesize', 'erase'], answer: 0}],
    ['synthesize', 'to combine ideas from sources into a new understanding', '🔗'], 'An opinion is not evidence: back each response with a detail from the text.',
    'Read two short news items or labels. Together, say one new idea you get from both.'),

    'grade-4-elar-lesson-6': deck('Author Choices and Perspective', 'Stories grow from characters, plot, setting, and theme.',
      'I can explain how authors use language, point of view, and craft.', [
      ['💡', 'Readers infer a theme from what characters do. A theme is a lesson; a topic is one or two words.',
        {type: 'tiles', tiles: ['topic: honesty', '→', 'theme: Telling the truth builds trust.'], result: 'A topic names a subject; a theme states a lesson.'},
        choose('Which one is a theme?', [o('Teamwork helps people reach a goal.', '🤝'), o('basketball', '🏀')], 0, 'It states a lesson in a full sentence.')],
      ['📈', 'Writers build plot with rising action, a climax, falling action, and a resolution.',
        {type: 'chart', rows: [['rising action', 2], ['climax', 5], ['falling action', 3], ['resolution', 1]], result: 'Tension rises to the climax, then falls to the resolution.'},
        sequence('Order the hikers’ story from rising action to resolution.', [o('A storm traps hikers in a cave', '⛈️'), o('Water rises fast at the entrance', '🌊'), o('They climb out a back tunnel', '🧗'), o('They reach home safely', '🏠')], 'Rising action, climax, falling action, resolution.')],
      ['📚', 'Readers recognize genres. Tall tales exaggerate, fables teach morals, and myths explain nature.',
        {type: 'scene', items: [o('tall tale: a giant hero', '🤠'), o('fable: animals and a moral', '🦊'), o('myth: explains nature', '⚡'), o('legend: a hero from history', '🏹')], result: 'Each genre has features readers can spot.'},
        choose('A story explains why the sun crosses the sky. What genre is it most likely?', [o('myth', '☀️'), o('tall tale', '🤠')], 0, 'Myths often explain events in nature.')]
    ], [{q: 'Characters can change because of how they interact with others.', options: tf, answer: 0}, {q: 'A setting in the past can shape what characters are able to do.', options: tf, answer: 0}],
    ['climax', 'the turning point of greatest tension in a plot', '📈'], 'Do not stop at a topic: state the theme and give the event that shows it.',
    'After a story or show, ask: How did a character change? What was the climax? What lesson did it teach?'),

    'grade-4-elar-lesson-7': deck('Media and Source Evaluation', 'Poems, plays, informational texts, and arguments each have their own structure.',
      'I can compare media and evaluate the reliability of sources.', [
      ['🎭', 'Readers explain figurative language in poems and structure in plays. Each choice creates an image or guides actors.',
        {type: 'scene', items: [o('simile: bright as a lamp', '💡'), o('metaphor: the moon is a coin', '🌕'), o('personification: wind whispers', '🌬️'), o('stage directions: [She sits.]', '🎭')], result: 'Poets build images; playwrights guide actors.'},
        choose('“The stars are diamonds.” What is it?', [o('metaphor', '💎'), o('simile', '🔗')], 0, 'It says one thing is another without like or as.')],
      ['📣', 'Arguments state a claim, use facts for support, and speak to an audience.',
        {type: 'steps', steps: ['Claim: Our park needs more benches.', 'Fact: 40 people visit each evening, but there are 3 benches.', 'Audience: the city council'], result: 'Facts support the claim for a chosen audience.'},
        choose('Which sentence is a fact the writer could use?', [o('The park has three benches.'), o('Benches are the best.')], 0, 'It can be checked, so it is a fact.')],
      ['📊', 'Informational texts organize facts. Diagrams, pronunciation guides, and compare-contrast patterns support understanding.',
        {type: 'chart', kind: 'tchart', rows: [['frogs: smooth skin', 1], ['toads: bumpy skin', 1]], result: 'A T-chart compares and contrasts two topics.'},
        choose('A text tells how frogs and toads are alike and different. Which pattern is it?', [o('compare and contrast'), o('time order')], 0, 'Alike and different signal compare and contrast.')]
    ], [{q: 'A character tag in a play shows who is speaking.', options: tf, answer: 0}, {q: 'The claim is the main point an argument wants readers to accept.', options: tf, answer: 0}],
    ['claim', 'the main point a writer argues', '📣'], 'An opinion alone is not support: check that a claim is backed by facts before you accept it.',
    'Read an ad or a sign together. Name its claim, one fact it uses, and who its audience is.'),

    'grade-4-elar-lesson-8': deck('Writing Effective Responses', 'Authors choose structure, features, language, and point of view for a purpose.',
      'I can write a focused response with evidence and clear organization.', [
      ['🧭', 'Readers explain the author’s purpose and message. Structure, like problem and solution, supports that purpose.',
        {type: 'steps', steps: ['Problem: the creek is full of trash', 'Action: students hold a cleanup day', 'Solution: the creek is clean again'], result: 'Problem-solution structure shows how a problem gets solved.'},
        choose('Why would an author use problem and solution?', [o('to show how an issue was fixed', '🛠️'), o('to make words rhyme', '🎵')], 0, 'The structure leads readers from problem to fix.')],
      ['✨', 'Writers use imagery, sound devices, and voice. Alliteration repeats beginning sounds.',
        {type: 'scene', items: [o('alliteration: silly snakes slither', '🐍'), o('imagery: crunchy golden leaves', '🍂'), o('anecdote: a short true story', '📖')], result: 'Craft choices make writing vivid and personal.'},
        choose('Which phrase uses alliteration?', [o('big brown bears'), o('one tall tree')], 0, 'Big, brown and bears all begin with b.')],
      ['💻', 'Researchers read print, graphic, and digital features. Links, videos, and maps present ideas clearly.',
        {type: 'scene', items: [o('bold word: key term', '🅱️'), o('map: shows where', '🗺️'), o('link: opens more information', '🔗'), o('video: shows action', '🎬')], result: 'Features help readers find and understand information.'},
        select('Tap features you find in digital texts.', [ok('a link', '🔗'), ok('a video you can play', '🎬'), o('a paper bookmark', '🔖')], 'Links and videos belong to digital texts.')]
    ], [{q: 'Which pronoun signals first-person point of view?', options: ['we', 'they'], answer: 0}, {q: 'An anecdote is a short story used to make a point.', options: tf, answer: 0}],
    ['anecdote', 'a short, true story used to make a point', '📖'], 'Name the exact words that show the author’s craft, then explain their purpose; a first guess is only a draft.',
    'Find an example of alliteration or imagery in a song, an ad, or a book. Explain its purpose together.'),

    'grade-4-elar-lesson-9': deck('Personal Narratives and Poetry', 'Writers plan, draft, revise, and edit sentences, verbs, nouns, and adjectives.',
      'I can develop a narrative or poem with purposeful details.', [
      ['🗺️', 'Writers plan a first draft by choosing a genre for their topic, purpose, and audience.',
        {type: 'scene', items: [o('brainstorm list', '📝'), o('story map', '🗺️'), o('freewrite for five minutes', '⏱️')], result: 'Planning tools turn ideas into a draft.'},
        choose('You want to tell a true story from your life. Which genre fits?', [o('personal narrative', '🧒'), o('how-to text', '🛠️')], 0, 'A personal narrative tells a real event from your life.')],
      ['🔁', 'Writers revise by adding, deleting, combining, and rearranging. Transitions connect ideas clearly.',
        {type: 'tiles', tiles: ['The cat ran.', '+', 'The cat hid.', '→', 'The cat ran and hid.'], result: 'Combining sentences makes writing smoother.'},
        choose('Which transition shows an ending?', [o('Finally'), o('First')], 0, 'Finally signals the last event.')],
      ['✅', 'Writers edit with conventions. Avoid run-ons and use irregular past tense verbs correctly.',
        {type: 'steps', steps: ['Check: does each sentence have a subject and verb?', 'Check: are irregular verbs correct (ran, wrote, took)?', 'Check: are comparisons right (taller, tallest)?'], result: 'Editing makes writing correct and clear.'},
        choose('Which is the past tense of take?', [o('took'), o('taked')], 0, 'Take is irregular: today I take, yesterday I took.')]
    ], [{q: 'Which word is a proper noun?', options: ['Austin', 'city'], answer: 0}, {q: 'What is the superlative form of bright?', options: ['brightest', 'brighter'], answer: 0}],
    ['transition', 'a word or phrase that connects ideas, such as next or finally', '➡️'], 'A first draft is a start. Revise it for clarity, then edit it for conventions.',
    'Tell a family member about your day using three transitions: first, next, finally.'),

    'grade-4-elar-lesson-10': deck('Informational and Opinion Writing', 'Writers edit with conventions, then publish for an audience.',
      'I can write informative and opinion pieces for an audience.', [
      ['🔠', 'Readers notice capitals for historical events, documents, languages, and book titles.',
        {type: 'tiles', tiles: ['the', 'Civil War', 'and', 'the', 'Bill of Rights'], result: 'Historical events and documents begin with capital letters.'},
        choose('Which is capitalized correctly?', [o('She speaks French.', '🗣️'), o('She speaks french.', '🗣️')], 0, 'Languages are proper nouns.')],
      ['✅', 'Writers edit with a checklist: adverbs, prepositions, pronouns, conjunctions, punctuation, and spelling.',
        {type: 'steps', steps: ['Adverbs: often (how often), very (how much)', 'Pronouns: himself, themselves', 'Commas: items in a series and compound sentences', 'Apostrophes: the dog’s bowl, can’t'], result: 'Editing makes writing correct and clear.'},
        choose('Which sentence uses a reflexive pronoun?', [o('The twins made lunch themselves.'), o('The twins made lunch.')], 0, 'Themselves points back to the twins.')],
      ['📢', 'Writers publish for an audience. Choose a clear, neat format that fits your readers.',
        {type: 'scene', items: [o('class newsletter', '📰'), o('poster', '🖼️'), o('slide show', '💻'), o('letter', '✉️')], result: 'Publishing shares writing with real readers.'},
        select('Tap good ways to publish writing.', [ok('post it in a class newsletter', '📰'), ok('read it aloud to families', '🎤'), o('crumple it up', '🗑️')], 'Newsletters and readings share writing.')]
    ], [{q: 'Which word is an adverb of frequency?', options: ['sometimes', 'very'], answer: 0}, {q: 'Use a comma before and when it joins two complete sentences.', options: tf, answer: 0}],
    ['publish', 'to share a final, edited piece with an audience', '📢'], 'Do not publish a first draft: reread and edit with a checklist first.',
    'Write a shopping list as one sentence with commas. Then check each comma and apostrophe together.'),

    'grade-4-elar-lesson-11': deck('Research and Presentation', 'Writers compose in many genres, and researchers plan and gather from sources.',
      'I can gather, paraphrase, cite, and present information responsibly.', [
      ['🗂️', 'Readers learn genre features from models: narratives, poems, informational texts, opinions, and letters.',
        {type: 'scene', items: [o('narrative: I tell a true story', '🧒'), o('poem: lines and images', '📜'), o('informational: central idea and facts', '📘'), o('letter: asks for information', '✉️')], result: 'Genre features tell readers what kind of text it is.'},
        choose('A text asks, “Could you please send us a park map?” What genre is it?', [o('a letter requesting information', '✉️'), o('a poem', '📜')], 0, 'It politely asks a reader for information.')],
      ['🎯', 'Writers match genre to purpose. An opinion essay gives an opinion, reasons, and a conclusion.',
        {type: 'steps', steps: ['Purpose: persuade', 'Genre: opinion essay', 'Parts: opinion, reasons, conclusion'], result: 'The purpose decides the genre.'},
        choose('You want to teach facts about armadillos. Which genre fits?', [o('informational text', '📘'), o('tall tale', '🤠')], 0, 'Informational texts teach facts.')],
      ['🔎', 'Researchers ask clear questions, follow a plan, and gather relevant information from primary and secondary sources.',
        {type: 'steps', steps: ['Ask a clear question', 'Plan where to look with an adult', 'Gather notes from several sources', 'Sort primary and secondary sources'], result: 'A plan keeps research focused.'},
        choose('Which is a primary source about a school event?', [o('a photo taken at the event', '📷'), o('an article written years later', '📚')], 0, 'A photo from the event is firsthand.')]
    ], [{q: 'Which is a clear research question?', options: ['How do bats find food at night?', 'Bats?'], answer: 0}, {q: 'An opinion essay needs reasons that support the opinion.', options: tf, answer: 0}],
    ['primary source', 'information made by someone who was there', '📷'], 'An opinion is not automatically evidence: gather facts from sources before you write.',
    'Write a short letter together to a library or museum asking for one piece of information.'),

    'grade-4-elar-lesson-12': deck('Revision, Editing, and Publication', 'Researchers show understanding, give credit, list sources, and present clearly.',
      'I can revise, edit, publish, and reflect on my writing.', [
      ['🔎', 'Readers show understanding by restating what they learned in their own words.',
        {type: 'steps', steps: ['Read the source', 'Cover it', 'Say the idea in your own words', 'Check it against the source'], result: 'Restating shows you understand the information.'},
        choose('Source: “Owls can turn their heads very far.” Which restatement shows understanding?', [o('An owl can rotate its head a long way.', '🦉'), o('Owls are tiny birds.', '🐦')], 0, 'It keeps the meaning in new words.')],
      ['✍️', 'Writers paraphrase and give credit. Plagiarism copies someone’s words without credit.',
        {type: 'scene', items: [o('paraphrase: own words plus credit', '✅'), o('plagiarism: copied words, no credit', '❌')], result: 'Paraphrase and always give credit.'},
        choose('Which one is plagiarism?', [o('pasting a paragraph into your report as your own', '❌'), o('writing the idea in your words and naming the source', '✅')], 0, 'Copying without credit is plagiarism.')],
      ['🎤', 'Researchers list sources in a bibliography. Then they choose a mode of delivery that fits.',
        {type: 'steps', steps: ['Author’s last name', 'Title', 'Publisher or website', 'Date'], result: 'Bibliography entries follow the same order every time.'},
        select('Tap the parts of a bibliography entry.', [ok('author', '✍️'), ok('title', '📕'), o('your favorite snack', '🍿')], 'Entries list the author and the title.')]
    ], [{q: 'A bibliography lists the sources you used.', options: tf, answer: 0}, {q: 'Which presentation mode shows movement best?', options: ['a video or demonstration', 'one written sentence'], answer: 0}],
    ['bibliography', 'a list of the sources used in research', '📚'], 'A first draft of a report is not finished: check each paraphrase and add every source before you present.',
    'Read a short article together. Each person paraphrases one fact and names the source.')
  });
}());
