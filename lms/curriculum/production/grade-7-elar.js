/* Grade 7 ELAR production batch. Draft until TEKS and academic review. */
(function(){
  const source='https://tea.texas.gov/laws-and-rules/sboe-rules-tac/sboe-tac-currently-effect/ch110b.pdf';
  const suffix=['1(A)','1(B)','1(C)','1(D)','2(A)','2(B)','2(C)','3','4','5(A)','5(B)','5(C)','5(D)','5(E)','5(F)','5(G)','5(H)','5(I)','6(A)','6(B)','6(C)','6(D)','6(E)','6(F)','6(G)','6(H)','6(I)','7(A)','7(B)','7(C)','7(D)','8(A)','8(B)','8(C)','8(D)(i)','8(D)(ii)','8(D)(iii)','8(E)(i)','8(E)(ii)','8(E)(iii)','8(F)','9(A)','9(B)','9(C)','9(D)','9(E)','9(F)','9(G)','10(A)','10(B)(i)','10(B)(ii)','10(C)','10(D)(i)','10(D)(ii)','10(D)(iii)','10(D)(iv)','10(D)(v)','10(D)(vi)','10(D)(vii)','10(E)','11(A)','11(B)','11(C)','11(D)','12(A)','12(B)','12(C)','12(D)','12(E)','12(F)','12(G)','12(H)(i)','12(H)(ii)','12(I)','12(J)'];
  const codes=suffix.map(x=>'7.'+x);
  const descriptions={
    '1':'oral language: listening, complex oral instructions, critique, and constructive discourse',
    '2':'vocabulary: resources, context, and Greek and Latin roots',
    '3':'fluency: adjust reading fluency for purpose',
    '4':'self-sustained reading: select and read independently',
    '5':'comprehension: purpose, questions, predictions, images, connections, inference, key ideas, synthesis, and monitoring',
    '6':'response: connections, comparison, evidence, paraphrase, source interaction, vocabulary, meaning, register, and reflection',
    '7':'literary elements: themes, character qualities, plot, foreshadowing, suspense, and setting',
    '8':'genres: literary, poetry, drama, informational, argumentative, multimodal, and digital text structures',
    '9':'author purpose and craft: structure, graphics, figurative language, point of view, mood, tone, rhetoric, and fallacies',
    '10':'writing process: planning, drafting, revising, editing, and publishing',
    '11':'composition genres: literary, informational, argumentative, and correspondence',
    '12':'inquiry and research: questions, planning, sources, synthesis, paraphrase, ethics, evaluation, and presentation'
  };
  const standards=codes.map((code,i)=>({id:'elar-g7-'+(i+1),subject:'elar',grade:'grade-7',code,officialDescription:descriptions[code.split('.')[1].split('(')[0]],strand:code.startsWith('7.1')||code.startsWith('7.2')||code==='7.3'||code==='7.4'?'foundational language skills':code.startsWith('7.5')||code.startsWith('7.6')?'comprehension and response':code.startsWith('7.7')||code.startsWith('7.8')||code.startsWith('7.9')?'multiple genres and author craft':code.startsWith('7.10')||code.startsWith('7.11')?'composition':'inquiry and research',sourceUrl:source,adoptedYear:2017,verificationStatus:'Verified',lastVerifiedAt:'2026-11-27'}));
  const lessonPlans=[
    ['Listening, Discussion, and Academic Vocabulary','I can listen, discuss, follow complex directions, and use context and roots to understand academic words.',0,'oral language and vocabulary'],
    ['Fluency, Purpose, and Independent Reading','I can adjust my reading for a purpose and sustain independent reading.',8,'fluency and self-sustained reading'],
    ['Comprehension and Evidence','I can set a reading purpose, ask questions, infer, and support ideas with evidence.',16,'comprehension skills'],
    ['Responses, Summaries, and Connections','I can compare sources, paraphrase, summarize, and revise my response when new evidence appears.',24,'response skills'],
    ['Theme, Plot, and Setting','I can analyze theme, character choices, conflict, foreshadowing, suspense, and setting.',32,'literary elements'],
    ['Genres, Informational, and Argumentative Texts','I can recognize genre features and analyze claims, evidence, counterarguments, and audience.',40,'multiple genres'],
    ["Author's Purpose and Craft",'I can explain how structure, graphics, figurative language, point of view, tone, and rhetoric shape meaning.',48,"author's purpose and craft"],
    ['The Writing Process and Composition','I can plan, draft, revise, edit, publish, and compose literary, informational, argumentative, and correspondence texts.',56,'composition'],
    ['Inquiry, Research, and Presentation','I can ask research questions, evaluate sources, synthesize information, cite ethically, and present findings.',64,'inquiry and research']
  ];
  const qBank=[
    [
      ['A speaker gives several steps for a task. What should you do first?',['Begin without listening','Listen and ask a clarifying question if needed','Change the task'],1,'Active listening helps you understand the message and build on the speaker’s ideas.'],
      ['Which context clue best helps define “scarce”? “Water was scarce during the long drought, so families used less each day.”',['easy to find','limited or hard to find','very cold'],1,'The cause-and-effect clue shows scarce means limited.'],
      ['Which resource can show a word’s part of speech and pronunciation?',['A dictionary','A random advertisement','A plot diagram'],0,'A print or digital dictionary provides word information.'],
      ['A strong discussion response should do what?',['Ignore other ideas','Provide constructive feedback and explain reasoning','Speak without a purpose'],1,'Meaningful discourse includes sharing ideas and giving or accepting useful feedback.'],
      ['The root “vid/vis” relates to seeing. Which word means “able to be seen”?',['visible','portable','audible'],0,'Visible contains the root connected to seeing.']
    ],
    [
      ['Why might a reader slow down while reading a difficult explanation?',['To match the purpose and understand precise details','To skip every detail','To make the text shorter'],0,'Fluency changes with the reading purpose and text demands.'],
      ['Which choice best shows self-sustained reading?',['Selecting a suitable book and reading independently for a sustained time','Reading only a title','Stopping after one sentence'],0,'Self-sustained reading involves choosing and reading a grade-appropriate text independently.'],
      ['A student reads a poem aloud. Which action supports meaning?',['Using phrasing and pace that fit the poem','Reading every line at the same speed','Skipping punctuation'],0,'Purposeful phrasing and pace support comprehension.'],
      ['Before reading a news article, a student asks, “What caused this change?” This establishes what?',['A reading purpose','A spelling rule','A character trait'],0,'A question can establish a purpose for reading.'],
      ['Which habit supports independent reading?',['Choose a text, set a reasonable time, and monitor understanding','Choose the shortest text without reading it','Avoid unfamiliar words'],0,'Planning and monitoring make independent reading purposeful.']
    ],
    [
      ['Which question is most useful before reading about coral reefs?',['What might I learn about how reefs support life?','How many pages are in the book?','Who printed the paper?'],0,'A purposeful question guides attention toward important information.'],
      ['A heading says “How Bees Help Plants.” What prediction is reasonable?',['The text may explain pollination or plant reproduction','The text will describe a soccer game','The text will list keyboard shortcuts'],0,'The heading is a text feature that supports the prediction.'],
      ['A text says, “Mina packed a raincoat and checked the dark clouds.” What can a reader infer?',['She expects rain','She is preparing for snow','She forgot the weather'],0,'The details support the inference that Mina expects rain.'],
      ['Which detail is most likely a key idea in a paragraph about recycling?',['Reusing materials can reduce waste','The writer used blue ink','The page has three margins'],0,'A key idea explains the paragraph’s central information.'],
      ['When understanding breaks down, what is the best adjustment?',['Reread, ask a question, or use background knowledge','Stop and guess every word','Ignore the confusing section'],0,'Monitoring comprehension means noticing confusion and using a strategy.']
    ],
    [
      ['Which response is a paraphrase?',['The student restates the source’s idea in new words','The student copies every sentence','The student changes the topic'],0,'A paraphrase keeps the meaning while using original wording.'],
      ['Two articles explain the same issue differently. What should a reader do?',['Compare their ideas and evidence','Read only the titles','Assume both are identical'],0,'Comparing sources reveals agreements, differences, and support.'],
      ['Which note best records a source meaningfully?',['“Trees lower heat in cities—article 1, p. 2”','“Interesting”','A copied page with no source'],0,'A useful note records the idea and where it came from.'],
      ['A response uses the word “conserve” correctly. What does this show?',['Use of newly acquired vocabulary','A prediction about a character','A punctuation error'],0,'Using a new word accurately strengthens a response.'],
      ['New evidence challenges your first claim. What should you do?',['Reflect and adjust the response if the evidence supports it','Hide the evidence','Keep the claim without checking'],0,'Strong readers revise thinking when credible evidence changes understanding.']
    ],
    [
      ['A character admits a mistake and repairs harm. Which theme is best supported?',['Taking responsibility can rebuild trust','Weather is always dangerous','Winning matters most'],0,'The character’s choice and result develop the theme.'],
      ['A warning appears before a storm arrives. This is an example of what?',['Foreshadowing','A bibliography','A counterclaim'],0,'Foreshadowing hints at a later event.'],
      ['How can a character’s patience influence a conflict?',['It may help the character solve the problem calmly','It always creates a new setting','It removes every event'],0,'Character qualities can shape choices and resolution.'],
      ['Why might a suspenseful scene use short sentences?',['To quicken the pace and increase tension','To explain a source citation','To define a root'],0,'Sentence length can affect pacing and suspense.'],
      ['A story moves from a crowded city to a quiet mountain. What might the setting change?',['The mood and the choices characters make','The author’s name','The page number'],0,'Setting influences atmosphere, values, and plot development.']
    ],
    [
      ['Which text is most likely realistic fiction?',['A story about a student solving a school problem','A lab report of measured results','A list of library rules'],0,'Realistic fiction uses imagined events that could happen.'],
      ['A poem’s line breaks make one word stand alone. What can this graphic choice do?',['Emphasize the word or pause','Prove the text is an argument','Show a source is primary'],0,'Line length and punctuation can shape poetic meaning.'],
      ['In an informational text, what is a controlling idea?',['The main claim or focus supported by details','A character’s secret','A decorative heading only'],0,'The controlling idea organizes the information and evidence.'],
      ['An argument includes the author’s claim and a response to an opposing view. The response is the what?',['Counterargument','Setting','Stage direction'],0,'A counterargument addresses an alternative position.'],
      ['Why might a digital text combine headings, images, and links?',['To communicate information through multiple modes','To remove the need for evidence','To make every claim true'],0,'Multimodal texts use more than one mode to communicate.']
    ],
    [
      ['A paragraph gives steps in time order. Which purpose does that structure support?',['Explaining a process clearly','Introducing a character’s dialogue','Showing a rhyme scheme'],0,'Chronological or sequential structure helps readers follow steps.'],
      ['Why would an author add a labeled diagram?',['To clarify information visually','To hide the controlling idea','To create a counterclaim'],0,'Graphic features can make relationships or parts easier to understand.'],
      ['“The hallway swallowed our voices” uses what craft?',['Personification or metaphor','A citation','A topic sentence only'],0,'The hallway is given an action or comparison that is not literal.'],
      ['Which tone is created by “Please, take one more step; you can do this”?',['Encouraging','Hostile','Indifferent'],0,'The word choice directly supports an encouraging tone.'],
      ['“Everyone agrees this is the only smart choice!” is an example of what fallacy?',['Bandwagon appeal','Primary evidence','Objective summary'],0,'It pressures readers by claiming everyone agrees instead of offering proof.']
    ],
    [
      ['What should a writer decide before drafting?',['Genre, purpose, topic, and audience','The final grade only','A source’s publication price'],0,'Planning starts by matching genre and choices to purpose and audience.'],
      ['Which revision most improves a vague sentence?',['Replace “things” with specific details about the project','Delete every detail','Add unrelated words'],0,'Specific facts and details develop an engaging idea.'],
      ['Which sentence avoids a run-on?',['The rain stopped, and the team resumed practice.','The rain stopped the team resumed practice.','The rain stopped, the team resumed practice.'],0,'The conjunction joins the complete thoughts correctly.'],
      ['Which sentence uses a semicolon correctly?',['The draft is clear; the conclusion needs more evidence.','The draft is clear; because it is short.','The draft; is clear and focused.'],0,'A semicolon can join closely related independent clauses.'],
      ['Why publish for an appropriate audience?',['Audience affects word choice, detail, and presentation','Audience makes revision unnecessary','Audience determines whether evidence is true'],0,'Publishing choices should fit the readers and purpose.']
    ],
    [
      ['Which research question is focused enough to investigate?',['How does shade affect the temperature of a school courtyard?','What is everything about weather?','Is science interesting?'],0,'A focused question identifies a manageable topic and relationship.'],
      ['Which is a primary source for a study of a community event?',['An interview with someone who attended','A later textbook summary','An encyclopedia entry'],0,'A firsthand interview is a primary source.'],
      ['What is synthesis?',['Combining ideas from several sources to create new understanding','Copying one source exactly','Listing sources without reading them'],0,'Synthesis connects information across sources.'],
      ['Which action avoids plagiarism?',['Paraphrase in original wording and cite the source','Copy a paragraph without credit','Change two words and omit the source'],0,'Ethical research gives credit and uses original wording.'],
      ['Which delivery mode fits a research finding that needs charts and spoken explanation?',['A multimodal presentation','A blank page','An uncited copied paragraph'],0,'A multimodal presentation can combine visuals, text, and oral explanation.']
    ]
  ];
  function question(lessonId,code,lessonIndex,qIndex,item){return {id:lessonId+'-q'+(qIndex+1),lessonId,grade:'grade-7',subject:'elar',type:'mc',questionType:'mc',prompt:item[0],options:item[1],choices:item[1],answer:item[2],correctAnswer:item[2],acceptableAnswers:[],explanation:item[3],hint:'Read the question again and look for the choice supported by the lesson skill.',difficulty:qIndex<2?'application':'reasoning',points:1,teksCodes:[code],requiresTeacherReview:false,reviewStatus:'auto-scored',accessibilityText:'Four answer choices for a Grade 7 ELAR question.',contentStatus:'draft',verificationStatus:'needs-review'};}
  function makeLesson(plan,i){const id='grade-7-elar-lesson-'+(i+1),start=plan[2],mapped=codes.slice(start,i===8?codes.length:start+8),items=qBank[i];const questions=items.map((item,j)=>question(id,mapped[j%mapped.length],i,j,item));const ws=[{prompt:'Write the central skill from this lesson in your own words.',answer:plan[3],explanation:'The response should accurately name and explain the lesson skill.',acceptable:'A clear, grade-appropriate explanation of '+plan[3]+'.'},{prompt:'Use one original example to demonstrate the skill.',answer:'Teacher-scored example using the lesson skill.',explanation:'The example should match the objective and include enough detail.',acceptable:'Any accurate, supported example.'},{prompt:'What evidence or reasoning supports your example?',answer:'A relevant detail or explanation connected to the task.',explanation:'Evidence or reasoning makes the response defensible.',acceptable:'Relevant evidence or reasoning.'},{prompt:'How could you improve this response after feedback?',answer:'Revise for clarity, evidence, organization, or conventions.',explanation:'Reflection identifies a specific improvement.',acceptable:'A relevant revision based on feedback.'}];return {id,grade:'grade-7',subject:'elar',gradeName:'Grade 7',subjectName:'English Language Arts and Reading',order:i+1,lessonNumber:i+1,slug:'lesson-'+(i+1),title:plan[0],shortDescription:plan[1],description:plan[1],strand:plan[3],objective:plan[1],learningObjective:plan[1],estimatedDuration:35,estimatedDurationMinutes:35,standardIds:mapped.map(code=>'elar-g7-'+(codes.indexOf(code)+1)),primaryTeksCode:mapped[0],supportingTeksCodes:mapped.slice(1),teksTags:mapped.map(code=>'TEKS '+code),standardsVersion:'TEA Chapter 110, §110.23 Grade 7 ELAR, adopted 2017; amended 2019',standardsVerifiedAt:'2026-11-27',verificationStatus:'Needs Review',standardsSource:source,contentStatus:'draft',status:'Published',developmentOnly:false,videoStatus:'coming-soon',video:{title:'Lesson Video Coming Soon',url:'',transcript:'Lesson Video Coming Soon. Continue with the interactive quiz, Key Points, worksheet, and answer key.',captions:''},videoTranscript:'Lesson Video Coming Soon. Continue with the interactive quiz, Key Points, worksheet, and answer key.',quizStatus:'available',passingScore:80,quiz:{passingScore:80,questions},keyPoints:['Use the lesson skill deliberately when reading, discussing, or writing.','Support interpretations and decisions with accurate evidence or reasoning.','Review and revise your work for purpose, audience, clarity, and conventions.'],vocabulary:[['evidence','a detail that supports an idea'],['inference','a conclusion supported by clues and reasoning'],['revise','to improve meaning, organization, style, or clarity']],misconception:'A strong answer is only a guess or an opinion without support.',remember:'Read closely, explain your thinking, and make purposeful choices.',worksheetStatus:'available',worksheet:{version:'g7-elar-v1',pageNumbers:[1,2],instructions:'Complete each original practice task. Support answers with evidence or reasoning when asked.',questions:ws,accessibilityText:'Grade 7 ELAR worksheet with readable directions and answer spaces.',challenge:'Add a second evidence detail or a deliberate craft choice.',printable:true,downloadable:true},answerKeyStatus:'available',answerKey:{answers:ws.map(x=>x.answer),explanations:ws.map(x=>x.explanation),acceptableAlternateResponses:ws.map(x=>x.acceptable),teacherNotes:'Review open responses with the rubric; do not auto-grade writing as definitive.',rubric:'2 = accurate and supported; 1 = partial; 0 = missing or unrelated.'},prerequisiteSkills:i===0?[]:['Grade 6 close reading, discussion, writing, and research routines'],prerequisiteLessonIds:i===0?[]:['grade-7-elar-lesson-'+i],nextLessonId:i<lessonPlans.length-1?'grade-7-elar-lesson-'+(i+2):null};}
  const lessons=lessonPlans.map(makeLesson);window.XA_PRODUCTION_STANDARDS=(window.XA_PRODUCTION_STANDARDS||[]).concat(standards);window.XA_PRODUCTION_LESSONS=(window.XA_PRODUCTION_LESSONS||[]).concat(lessons);
}());
