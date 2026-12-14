/* Key Points decks for Grade 5 ELAR Lessons 1–12 (Draft — Needs Review).
   Card titles are each lesson's existing key points, word for word (lms/curriculum/production/grade-5-elar.js).
   Every Grade 5 ELAR lesson currently shares the same three key points, vocabulary, misconception and “remember”
   line, and several lesson titles do not match their TEKS tags, so the big idea, card text, models, activities and
   the two-question check are written to each lesson's own TEKS tags (intro = the lesson's objective). Word tiles,
   numbered steps, labelled scenes and charts show each idea; every picture has a word label. Grade 5 decks finish
   only after every card's activity and the check. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var tf = ['true', 'false'];
  var REVIEW = 'Grade 5 ELAR: card titles are the lesson’s key points (shared by every Grade 5 ELAR lesson); the big idea, examples, models and activities are new, written to this lesson’s TEKS tags, and need academic review.';
  var KP = ['Readers cite details, infer meaning, and explain how authors organize and craft texts.', 'Writers plan for purpose and audience, develop ideas, and revise for clarity.',
    'Researchers evaluate sources, paraphrase responsibly, and communicate findings.'];
  var WORDS = [['evidence', 'a detail that supports an idea', '🔎'], ['inference', 'a conclusion based on clues and prior knowledge', '💭'], ['revise', 'to improve ideas, organization, or details', '✏️']];
  var MISCONCEPTION = 'A first draft is finished, or an opinion is automatically evidence.';
  var REMEMBER = 'Read closely, explain your thinking, and revise for your audience.';
  function deck(bigIdea, intro, cards, check, word, fix, home) {
    return {level: 'g5', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: bigIdea, intro: intro,
      points: cards.map(function (c, i) { return {icon: c[0], title: KP[i], text: c[1], demo: c[2], tryIt: c[3]}; }),
      check: check, vocabulary: WORDS.concat([word]), mistake: {text: MISCONCEPTION, fix: fix}, remember: REMEMBER, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-5-elar-lesson-1': deck('Listen, Speak, Collaborate, and Decode Long Words', 'I can discuss texts and support ideas with evidence.', [
      ['🔤', 'Readers break long words into syllables. Some sounds change when a suffix is added.',
        {type: 'tiles', tiles: ['se', 'lec', 'tion'], result: 'The t in select says /sh/ in selection.', say: 'se, lec, tion, selection'},
        choose('The u and the i in fluid make separate sounds. Where does fluid divide?', [o('flu-id'), o('fl-uid')], 0, 'Split between two vowels that keep their own sounds: flu-id.')],
      ['🗣️', 'Speakers plan an organized talk for their audience. Open with your idea, give reasons, then close.',
        {type: 'steps', steps: ['Opening: state your idea', 'Reasons: two clear points', 'Closing: restate and thank the audience'], result: 'An organized plan helps the audience follow you.'},
        sequence('Put the parts of a short talk in order.', [o('Opening: I recommend the river trail.'), o('Reason: It has shade and water stops.'), o('Closing: That is why the river trail is best.')],
          'Opening, reason, closing: your audience can follow along.')],
      ['🤝', 'Research teams share the work. A plan names each task, who does it, and when to check in.',
        {type: 'chart', kind: 'tchart', rows: [['Find two sources: Ana', 1], ['Draw the map: Ben', 1], ['Write captions: Cy', 1]], result: 'Each member has one clear job in the plan.'},
        select('Tap the parts of a good group plan.', [ok('a list of tasks', '📋'), ok('a name beside each task', '🙋'), ok('a check-in time', '⏰'), o('one person does everything', '😩')], 'Tasks, owners, and a check-in time keep a team on track.')]
    ], [{q: 'A listener crosses her arms and frowns. What might that non-verbal message show?', options: ['doubt or disagreement', 'excitement to begin'], answer: 0},
      {q: 'Disagreeing politely means naming the other idea, giving your reason, and inviting more talk.', options: tf, answer: 0}],
    ['pertinent', 'closely connected to the topic being discussed', '🎯'], 'Before you share a view, listen for evidence, ask a question, and give your own reason.',
    'At dinner, take turns giving one-minute talks with an opening, a reason, and a closing. Listeners ask one question each.'),

    'grade-5-elar-lesson-2': deck('Decode and Spell Multisyllabic Words', 'I can use word knowledge and fluency to understand texts.', [
      ['🧩', 'Readers use word parts as evidence. Prefixes and suffixes change a base word’s meaning.',
        {type: 'tiles', tiles: ['un', '+ predict', '+ able', '= unpredictable'], result: 'un- means not, and -able means can be: not able to be predicted.'},
        choose('What does unbreakable mean?', [o('not able to be broken', '🛡️'), o('broken again', '💥')], 0, 'un- means not, and -able means can be. So it cannot be broken.')],
      ['✏️', 'Writers spell long words one syllable at a time. Each syllable has one vowel sound.',
        {type: 'tiles', tiles: ['pho', 'tog', 'ra', 'pher'], result: 'Spell each syllable in turn: pho-tog-ra-pher.', say: 'pho, tog, ra, pher, photographer'},
        sequence('Tap the syllables of community in order.', [o('com'), o('mu'), o('ni'), o('ty')], 'com-mu-ni-ty: four syllables, four vowel sounds.')],
      ['🎶', 'Some word pairs change sounds but keep spelling. Music and musician both keep the letter c.',
        {type: 'scene', items: [o('music → musician: c says /sh/', '🎵'), o('magic → magician: c says /sh/', '🎩'), o('crime → criminal: long i to short i', '⚖️')], result: 'Related words share a spelling even when a sound changes.'},
        choose('Politic plus -ian names a person who works in government. How is that word spelled?', [o('politician'), o('politishan')], 0, 'Politic keeps its c: politician.')]
    ], [{q: 'How many syllables are in information?', options: ['four', 'three'], answer: 0},
      {q: 'A suffix comes at the end of a base word.', options: tf, answer: 0}],
    ['syllable', 'a word part with one vowel sound', '👏'], 'Check each syllable and word part before you call a spelling finished.',
    'Find three long words on a cereal box or sign. Clap and split each one, then circle any prefix or suffix.'),

    'grade-5-elar-lesson-3': deck('Spell with Word Parts, Write in Cursive, and Unlock Word Meanings', 'I can infer ideas and explain supporting details.', [
      ['🔍', 'Readers use context as evidence. Clues around a new word help you infer its meaning.',
        {type: 'steps', steps: ['Find the unfamiliar word', 'Reread the sentences around it', 'Infer a meaning and test it in the sentence'], result: 'Context clues are evidence for a word’s meaning.'},
        choose('“The desert was so arid that no rain fell for a year.” What does arid mean?', [o('very dry', '🏜️'), o('very cold', '❄️')], 0, 'No rain for a year is the clue: arid means very dry.')],
      ['🏛️', 'Writers build precise words from Greek and Latin roots and affixes.',
        {type: 'scene', items: [o('geo = earth', '🌍'), o('photo = light', '💡'), o('trans- = across', '➡️'), o('-logy = study of', '📘')], result: 'Roots and affixes unlock the meanings of many words.'},
        choose('What does geology most likely mean?', [o('the study of the earth', '🪨'), o('a picture of light', '📷')], 0, 'geo means earth and -logy means study of.')],
      ['📕', 'Researchers check a dictionary for meaning, syllables, pronunciation, and word origin.',
        {type: 'scene', items: [o('meaning', '💡'), o('syllables: ar-chive', '👏'), o('pronunciation: AR-kive', '🗣️'), o('origin: from Greek', '🏺')], result: 'One entry answers four questions about a word.'},
        select('Tap what a dictionary entry can tell you.', [ok('how to say the word', '🗣️'), ok('where the word came from', '🏺'), o('who will win the game', '🏆')], 'Pronunciation and origin are part of an entry.')]
    ], [{q: 'What does the prefix super- mean?', options: ['above or beyond', 'under'], answer: 0},
      {q: 'Cursive letters in a word are joined together.', options: tf, answer: 0}],
    ['context', 'the words around a word that help explain it', '🔍'], 'Check a new word with context, word parts, and a dictionary before you decide what it means.',
    'Pick a word from a news story. Look up its origin together and find two other words with the same root.'),

    'grade-5-elar-lesson-4': deck('Read Fluently with Purpose, Questions, and Predictions', 'I can analyze literary elements, theme, and poetic craft.', [
      ['🔮', 'Readers set a purpose and predict. Then they confirm or correct with text evidence.',
        {type: 'steps', steps: ['Set a purpose for reading', 'Predict from the title, headings, and genre', 'Read on, then confirm or correct'], result: 'Evidence from the text checks every prediction.'},
        choose('A chapter is titled “Lost in the Fog.” Which prediction fits?', [o('Someone will lose the way in thick fog.', '🌫️'), o('Someone will win a cooking contest.', '🍰')], 0, 'The title is the clue for this prediction.')],
      ['💬', 'Writers use adages and puns for effect. Readers infer what these sayings mean.',
        {type: 'scene', items: [o('adage: The early bird catches the worm. (Starting early pays off.)', '🐦'), o('pun: I used to be a banker, but I lost interest.', '🏦')], result: 'Adages teach lessons; puns play with double meanings.'},
        choose('“Actions speak louder than words.” What does this adage mean?', [o('What you do shows more than what you say.', '🤲'), o('Loud people act more.', '📢')], 0, 'Deeds prove more than promises.')],
      ['❓', 'Researchers ask questions before, during, and after reading. They make connections to self, texts, and society.',
        {type: 'steps', steps: ['Before: What do I expect to learn?', 'During: What does this part mean?', 'After: How does this connect to my world?'], result: 'Questions and connections deepen understanding.'},
        select('Tap the questions that would deepen understanding of an article about wildfires.', [ok('What causes most wildfires?', '🔥'), ok('How do communities prepare?', '🏘️'), o('What is my favorite cereal?', '🥣')], 'Both questions are about the article’s topic.')]
    ], [{q: 'Fluent reading includes accuracy, rate, and expression.', options: tf, answer: 0},
      {q: 'Picturing a scene in your mind while you read is called…', options: ['creating mental images', 'skimming'], answer: 0}],
    ['prosody', 'reading with expression, phrasing, and feeling', '🎭'], 'Check each prediction against the text, and change it when the evidence shows something new.',
    'Before reading tonight, make a prediction from the cover. Read aloud for a few pages, then check the prediction together.'),

    'grade-5-elar-lesson-5': deck('Infer, Synthesize, and Respond with Evidence', 'I can explain structures and ideas in informational texts.', [
      ['💭', 'Readers combine text clues with what they know to infer. Then they cite the clue.',
        {type: 'tiles', tiles: ['text clue', '+ what I know', '= inference'], result: 'An inference needs a clue from the text and your own knowledge.'},
        choose('Text: “Jo wiped her muddy boots and shook out her wet umbrella.” What can you infer?', [o('It was raining outside.', '🌧️'), o('It was a sunny beach day.', '🏖️')], 0, 'Wet umbrella plus muddy boots shows rain.')],
      ['📝', 'Writers summarize by keeping key ideas in logical order. They leave out small details.',
        {type: 'steps', steps: ['Find the central idea', 'Keep the most important details', 'Retell them in order in your own words'], result: 'A summary keeps meaning and order in a few sentences.'},
        choose('Which is a better summary of a story about a girl who trains all year and wins a race?', [o('After a year of training, Ana wins the big race.', '🏅'), o('Ana has red shoes.', '👟')], 0, 'It keeps the key events in order.')],
      ['🧠', 'Researchers synthesize. They join ideas from two sources into a new understanding.',
        {type: 'scene', items: [o('source 1: bees pollinate crops', '🐝'), o('source 2: bee numbers are falling', '📉'), o('new idea: falling bee numbers could hurt crops', '🌾')], result: 'Two sources together can show something neither says alone.'},
        choose('Source 1: Coral reefs shelter many fish. Source 2: Warm water harms coral. What new idea can you synthesize?', [o('Warmer oceans could put many fish at risk.', '🐠'), o('Fish like warm water best.', '🌡️')], 0, 'Joining both facts shows the risk to fish.')]
    ], [{q: 'When you get confused while reading, rereading is a good fix-up strategy.', options: tf, answer: 0},
      {q: 'A paraphrase keeps the meaning but uses…', options: ['your own words', 'the exact same words'], answer: 0}],
    ['synthesize', 'to combine ideas to build a new understanding', '🧠'], 'Back every inference with a text clue, and test your idea against the evidence.',
    'Read a short news article together. Each person states one inference and the clue that supports it.'),

    'grade-5-elar-lesson-6': deck('Analyze Theme, Characters, Plot, and Setting', 'I can explain how authors use language and point of view.', [
      ['🎭', 'Readers infer more than one theme. Each theme needs text evidence from the story.',
        {type: 'chart', kind: 'tchart', rows: [['Theme: speaking up protects others (evidence count)', 2], ['Theme: teamwork repairs what breaks (evidence count)', 1]], result: 'One story can support several themes, each with evidence.'},
        choose('Which is a theme, not a topic?', [o('Courage can mean speaking up when others doubt you.', '🦁'), o('bridges', '🌉')], 0, 'A theme is a full sentence about life.')],
      ['📈', 'Writers build plot with rising action, a climax, falling action, and a resolution.',
        {type: 'steps', steps: ['Rising action: problems build', 'Climax: the moment of greatest tension', 'Falling action: events wind down', 'Resolution: the problem is solved'], result: 'Plot elements show how tension rises and falls.'},
        sequence('Put these plot elements in order.', [o('rising action'), o('climax'), o('falling action'), o('resolution')], 'Tension builds, peaks, then settles.')],
      ['🏞️', 'Researchers of literature notice how setting, including history and culture, shapes the plot.',
        {type: 'scene', items: [o('setting: river village in spring floods', '🌊'), o('influence: the old bridge becomes dangerous', '⚠️'), o('plot: a rescue during a storm', '🏮')], result: 'Change the setting and the events would change too.'},
        choose('A story set during a long drought would most likely include…', [o('a struggle to find water', '💧'), o('a flood that fills the town', '🌊')], 0, 'A drought setting makes water scarce, which shapes the plot.')]
    ], [{q: 'A conflict between two characters can change their relationship.', options: tf, answer: 0},
      {q: 'Which genre features a larger-than-life hero with wild exaggeration?', options: ['tall tale', 'fable'], answer: 0}],
    ['climax', 'the turning point of greatest tension in a plot', '⛰️'], 'Support each theme with evidence from the story before you call it the message.',
    'After a movie or book, name the climax together and debate one theme with evidence.'),

    'grade-5-elar-lesson-7': deck('Recognize Poetry, Drama, Informational, and Argumentative Texts', 'I can compare media and evaluate source reliability.', [
      ['📜', 'Readers tell the poet from the speaker. They explain sound devices and figurative language.',
        {type: 'scene', items: [o('poet: the person who wrote the poem', '✍️'), o('speaker: the voice saying I', '🗣️'), o('onomatopoeia: crash, hiss', '🌊'), o('personification: a lighthouse that talks', '🏠')], result: 'The speaker can be very different from the poet.'},
        choose('A poem begins “I am the old oak in the park.” Who is the speaker?', [o('the oak tree', '🌳'), o('the poet’s teacher', '👩‍🏫')], 0, 'The voice saying I is the oak tree.')],
      ['🎬', 'Writers of drama use character tags, acts, scenes, and stage directions.',
        {type: 'tiles', tiles: ['[Scene 1. A garden.]', 'LENA:', '(whispering)', 'Look!'], result: 'Setting, character tag, stage direction, then dialogue.'},
        choose('In a script, what does (laughing) tell an actor?', [o('how to say the line', '😄'), o('what scene comes next', '🎬')], 0, 'Stage directions guide actors.')],
      ['⚖️', 'Researchers find the claim in an argument, check its facts, and name the intended audience.',
        {type: 'steps', steps: ['Claim: what the writer wants', 'Facts for and against the claim', 'Audience: who the writer is trying to convince'], result: 'Strong readers test an argument’s claim and facts.'},
        select('A letter argues for a longer recess. Tap the facts that support it.', [ok('Exercise helps students focus.', '🏃'), ok('Our recess is only 15 minutes.', '⏱️'), o('Recess is the best thing ever.', '😀')], 'Facts can be checked; “best thing ever” is an opinion.')]
    ], [{q: 'Which text feature shows events with dates in order?', options: ['a timeline', 'a sidebar'], answer: 0},
      {q: 'Order of importance is one way to organize informational text.', options: tf, answer: 0}],
    ['claim', 'the main point a writer argues for', '📣'], 'Check whether each statement is a fact or an opinion before you treat it as evidence.',
    'Find an ad or a letter to the editor. Together, name its claim, one fact, and its audience.'),

    'grade-5-elar-lesson-8': deck('Explain Author’s Purpose and Craft', 'I can write a focused response with evidence and organization.', [
      ['🎯', 'Readers explain an author’s purpose and message, using evidence from the text.',
        {type: 'chart', kind: 'tchart', rows: [['inform: teach facts (examples)', 3], ['persuade: convince (examples)', 2], ['entertain: tell a story (examples)', 2]], result: 'Purpose and structure work together to deliver a message.'},
        choose('An article lists reasons kids should bike to school. What is its main purpose?', [o('to persuade', '📣'), o('to entertain', '🎭')], 0, 'Reasons to do something show a persuasive purpose.')],
      ['🎨', 'Writers use imagery, similes, metaphors, and sound devices to create voice and effect.',
        {type: 'scene', items: [o('simile: quiet as a mouse', '🐭'), o('metaphor: the moon was a silver coin', '🌕'), o('onomatopoeia: buzz', '🐝'), o('imagery: the sharp smell of pine', '🌲')], result: 'Craft choices help readers see, hear, and feel.'},
        choose('Which sentence uses a metaphor?', [o('The classroom was a zoo after recess.', '🦁'), o('The classroom was noisy after recess.', '🔊')], 0, 'It calls the classroom a zoo without like or as.')],
      ['🖼️', 'Researchers notice print and graphic features, point of view, hyperbole, anecdotes, and stereotypes.',
        {type: 'scene', items: [o('bold word: a key term', '🅱️'), o('diagram: shows a process', '📊'), o('anecdote: a short true story', '🗨️'), o('hyperbole: a huge exaggeration', '🎈')], result: 'Each feature or device has a purpose a reader can explain.'},
        choose('“I’m so hungry I could eat a horse.” What is this?', [o('hyperbole', '🎈'), o('an anecdote', '🗨️')], 0, 'It is a huge exaggeration not meant to be true.')]
    ], [{q: 'A narrator who says I and me is telling the story in…', options: ['first person', 'third person'], answer: 0},
      {q: 'A stereotype makes an unfair claim about a whole group of people.', options: tf, answer: 0}],
    ['voice', 'how a writer sounds, shown through word choice and style', '🎤'], 'Name the craft choice, then explain its purpose with evidence from the text.',
    'Read a picture book or comic together. Find one simile or metaphor and explain why the author used it.'),

    'grade-5-elar-lesson-9': deck('Plan, Draft, Revise, and Edit Sentences', 'I can develop a narrative or poem for an audience.', [
      ['🧭', 'Readers of drafts check structure: an introduction, transitions, and a conclusion.',
        {type: 'steps', steps: ['Introduction: hook and topic', 'Body: details joined by transitions', 'Conclusion: wrap up the idea'], result: 'A clear structure helps readers follow the draft.'},
        choose('Which word is a transition?', [o('Furthermore', '➡️'), o('Skate park', '🛹')], 0, 'Furthermore links one idea to the next.')],
      ['🎯', 'Writers choose a genre for their topic, purpose, and audience. Then they plan by brainstorming.',
        {type: 'scene', items: [o('topic: a new skate park', '🛹'), o('purpose: persuade', '📣'), o('audience: city council', '🏛️'), o('genre: persuasive letter', '✉️')], result: 'Purpose and audience decide the genre.'},
        choose('You want to share a funny family memory with classmates. Which genre fits?', [o('personal narrative', '📖'), o('research report', '📑')], 0, 'A true story from your life is a personal narrative.')],
      ['🛠️', 'Writers revise and edit. They fix run-ons, fragments, verb tenses, and adjective forms.',
        {type: 'tiles', tiles: ['We skated all day,', 'we went home.', '→', 'We skated all day, and then we went home.'], result: 'Adding a conjunction fixes the comma splice.'},
        choose('Tap the group of words that expresses a whole thought on its own.', [o('The ramp was wet, so we waited.', '✅'), o('Because the ramp was wet.', '❌')], 0, 'It has a subject, a verb, and a complete thought.')]
    ], [{q: 'What is the past tense of swim?', options: ['swam', 'swimmed'], answer: 0},
      {q: 'Team and flock are collective nouns.', options: tf, answer: 0}],
    ['transition', 'a word or phrase that links ideas', '🔗'], 'Treat your first draft as a start: revise for clarity, then edit for conventions.',
    'Write a three-sentence note to a family member. Read it aloud together and revise one sentence.'),

    'grade-5-elar-lesson-10': deck('Edit for Grammar, Capitals, and Punctuation, Then Publish', 'I can write informative and opinion pieces clearly.', [
      ['🔗', 'Readers notice how conjunctions build sentences. Subordinating conjunctions make complex sentences.',
        {type: 'tiles', tiles: ['Although it rained,', 'we finished the mural.'], result: 'Although begins a part that cannot stand alone; a comma follows it.'},
        choose('Which word is a subordinating conjunction?', [o('because', '🔗'), o('and', '➕')], 0, 'Because begins a dependent clause.')],
      ['✅', 'Writers edit with a checklist: agreement, capitals, punctuation, and spelling.',
        {type: 'steps', steps: ['Agreement: subjects match verbs', 'Capitals: acronyms, initials, organizations', 'Punctuation: dialogue and commas', 'Spelling: check tricky words'], result: 'A checklist catches errors before publishing.'},
        choose('Which is punctuated correctly?', [o('“We did it!” shouted Ray.', '🎉'), o('“We did it! shouted Ray.”', '❌')], 0, 'The closing quotation mark comes right after the spoken words.')],
      ['📢', 'Writers publish for an audience. They choose a clear, neat way to share their work.',
        {type: 'scene', items: [o('class blog', '💻'), o('school newsletter', '📰'), o('read-aloud to younger students', '🎤')], result: 'Publishing shares finished writing with real readers.'},
        select('Tap fitting ways to publish an article about recycling for your school.', [ok('the school newsletter', '📰'), ok('a hallway poster', '🖼️'), o('a note hidden in a drawer', '🗄️')], 'Both reach readers at your school.')]
    ], [{q: 'Everybody ___ a library card. Which verb fits?', options: ['has', 'have'], answer: 0},
      {q: 'In handwriting, you underline a book title.', options: tf, answer: 0}],
    ['conjunctive adverb', 'a word like however or therefore that links two ideas', '🔀'], 'Edit with a checklist, then publish only after you reread the final copy.',
    'Edit a grocery list or text message together. Fix capitals, commas, and spelling, then send the clean copy.'),

    'grade-5-elar-lesson-11': deck('Compose Across Genres and Start Research', 'I can gather, paraphrase, cite, and present information.', [
      ['🗂️', 'Readers learn genre features from models. Each genre has parts readers expect.',
        {type: 'scene', items: [o('narrative: a true story told with I', '🧒'), o('informational: a central idea with facts', '📘'), o('argument: a claim with reasons', '📣'), o('letter: a request for information', '✉️')], result: 'Genre features tell readers what kind of text it is.'},
        choose('A text begins “Dear Museum Staff,” and asks about tour times. Which genre is it?', [o('a letter requesting information', '✉️'), o('a poem', '📜')], 0, 'A greeting and a request show correspondence.')],
      ['❓', 'Writers of research begin with a focused question and a plan.',
        {type: 'steps', steps: ['Write a focused question', 'Plan where to look, with an adult', 'Gather relevant facts and record sources', 'Share what you learned'], result: 'A plan keeps research on track.'},
        choose('You are researching shade in your town. Pick the question sources could answer best.', [o('How do city trees lower summer temperatures?', '🌳'), o('What about trees?', '❔')], 0, 'It names a clear topic that sources can answer.')],
      ['📔', 'Researchers judge credibility. They know primary sources come from people who were there.',
        {type: 'chart', kind: 'tchart', rows: [['primary: diary, photo, interview', 3], ['secondary: encyclopedia, textbook', 2]], result: 'Primary sources are firsthand; secondary sources explain later.'},
        choose('Which is a primary source about a 1930s dust storm?', [o('a farmer’s letter written that week', '✉️'), o('a textbook chapter from 2010', '📚')], 0, 'The letter comes from someone who was there.')]
    ], [{q: 'An opinion essay needs reasons supported by facts.', options: tf, answer: 0},
      {q: 'Which source is more credible for science facts?', options: ['a university report', 'an unsigned comment online'], answer: 0}],
    ['credible', 'able to be trusted because it comes from a reliable source', '✅'], 'Choose your genre for your purpose, and test every source before you use it.',
    'Choose a question you wonder about. Together, find one primary and one secondary source that could help answer it.'),

    'grade-5-elar-lesson-12': deck('Understand Sources, Paraphrase, Cite, and Present', 'I can revise, edit, publish, and reflect on writing.', [
      ['🔎', 'Readers show understanding by restating gathered information accurately in their own words.',
        {type: 'steps', steps: ['Read the source', 'Cover it', 'Say the idea in your own words', 'Check it against the source'], result: 'Restating shows you understand the information.'},
        choose('Source: “Octopuses can change color in less than a second.” Which restatement shows understanding?', [o('An octopus can switch colors almost instantly.', '🐙'), o('Octopuses are always red.', '🔴')], 0, 'It keeps the meaning in new words.')],
      ['✍️', 'Writers give credit. Paraphrasing uses your own words with a citation; plagiarism copies without credit.',
        {type: 'scene', items: [o('paraphrase: own words plus a citation', '✅'), o('quotation: exact words in quotation marks plus a citation', '💬'), o('plagiarism: copied words, no credit', '❌')], result: 'Paraphrase or quote, and always cite the source.'},
        choose('Which one is plagiarism?', [o('copying a paragraph into your report with no credit', '❌'), o('restating the idea and naming the book', '✅')], 0, 'Copying without credit is plagiarism.')],
      ['🎤', 'Researchers list sources in a bibliography. Then they choose a fitting way to present results.',
        {type: 'tiles', tiles: ['Okafor, Grace.', 'City Trees.', 'Green Leaf Press,', '2022.'], result: 'Author, title, publisher, year: one bibliography entry.'},
        select('Tap modes you could use to present research.', [ok('written report', '📄'), ok('oral talk with a poster', '🎤'), ok('slide show with a graph', '💻'), o('a secret you keep to yourself', '🤐')], 'Written, oral, and multimodal modes all share results.')]
    ], [{q: 'A bibliography lists the sources you used.', options: tf, answer: 0},
      {q: 'Entries in a bibliography are usually in what order?', options: ['alphabetical by author’s last name', 'by page count'], answer: 0}],
    ['bibliography', 'a list of the sources used in research', '📚'], 'Before you present, check that every fact is paraphrased or quoted and cited.',
    'Read a short article together. Each person paraphrases one fact aloud and names the source.')
  });
}());
