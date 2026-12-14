/* Key Points decks for Grade 2 Math Lessons 1–9 (Draft — Needs Review).
   Built from each lesson's objective and TEKS strand (lms/data/content.js, G2-Q1 … G2-Q9), which have no
   written key points yet. Each card teaches one idea with a visual model (base-ten blocks, number lines,
   fraction tiles, coins, arrays, shapes and solids, clocks, graphs), then a short activity; the deck ends
   with a two-question check. Grade 2 decks (level g2) finish only after every card's activity and the check.
   Ungraded, no score. Every picture and every choice has a word label. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var nums = function (list) { return list.map(function (n) { return o(String(n)); }); };
  var REVIEW = 'Grade 2 Math Key Points written from the lesson objective and TEKS strand; no prior key points existed. Needs academic review.';
  function deck(title, intro, points, check, vocabulary, mistake, remember, home) {
    return {level: 'g2', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: points.map(function (p) { return {icon: p[0], title: p[1], text: p[2], demo: p[3], tryIt: p[4]}; }),
      check: check, vocabulary: vocabulary, mistake: mistake, remember: remember, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-2-math-lesson-1': deck('Place value helps us build, compare, and order numbers to 1,200.', 'I can build, write, compare, and order numbers up to 1,200.', [
      ['🧱', 'Thousands, hundreds, tens, and ones', 'Ten ones make a ten. Ten tens make a hundred. Ten hundreds make a thousand.',
        {type: 'tiles', tiles: ['1 thousand', '1 hundred', '3 tens', '4 ones'], result: '1 thousand, 1 hundred, 3 tens, and 4 ones make 1,134.'},
        choose('Which number has 6 hundreds, 2 tens, and 5 ones?', nums(['625', '652', '265']), 0, '6 hundreds, 2 tens, and 5 ones make 625.')],
      ['✍️', 'One number, three forms', 'We can write a number with digits, with words, or as a sum of its parts.',
        {type: 'steps', steps: ['Digits: 408', 'Words: four hundred eight', 'Parts: 400 + 8'], result: 'All three name the same number, 408.'},
        choose('Which sum shows 350 broken into parts?', nums(['300 + 50', '300 + 5', '30 + 50']), 0, '3 hundreds and 5 tens: 300 + 50.')],
      ['⚖️', 'Compare from the biggest place', 'Compare the biggest place first. Move right only when the digits match.',
        {type: 'tiles', tiles: ['815', '<', '851'], result: 'Same hundreds. 1 ten is less than 5 tens, so 815 < 851.'},
        choose('Which sign makes this true? 1,040 ___ 1,004', [o('> greater than'), o('< less than'), o('= equal to')], 0, '4 tens is more than 0 tens, so 1,040 > 1,004.')],
      ['📏', 'Numbers live on a number line', 'Equal jumps on a number line help us name each mark.',
        {type: 'numberline', from: 1190, to: 1200, start: 1190, step: 2, count: 5, result: 'Jumps of 2: 1,192, 1,194, 1,196, 1,198, 1,200.'},
        sequence('Tap the numbers from least to greatest.', [o('989'), o('1,098'), o('1,109')], 'You put them in order!')]
    ], [{q: 'In 1,076, what does the 7 mean?', options: ['7 tens', '7 hundreds'], answer: 0}, {q: 'Count on by tens: 485, 495, ___', options: ['505', '595'], answer: 0}],
    [['digit', 'one of the symbols 0 to 9', '🔢'], ['place value', 'what a digit is worth because of its place', '🏠'], ['expanded form', 'a number written as a sum of its parts, like 400 + 8', '➕']],
    {text: 'Writing four hundred eight as 4008.', fix: 'Four hundred eight is 4 hundreds, 0 tens, and 8 ones: 408.'}, 'Look at the place of each digit to know its value.',
    'Find a three-digit number on a box or sign with a grown-up. Say how many hundreds, tens, and ones it has.'),

    'grade-2-math-lesson-2': deck('Equal parts of a whole have names.', 'I can name halves, fourths, and eighths and count parts past one whole.', [
      ['✂️', 'Equal parts are the same size', 'Halves are 2 equal parts. Fourths are 4 equal parts. Eighths are 8 equal parts.',
        {type: 'tiles', tiles: ['one-fourth', 'one-fourth', 'one-fourth', 'one-fourth'], result: 'Four equal fourths make one whole.'},
        select('Tap every one that shows halves.', [ok('A pie cut into 2 same-size parts', '🥧'), o('A pie cut into 1 big part and 1 small part', '🥧'), ok('A paper strip folded into 2 matching parts', '📄')], 'Halves are always the same size.')],
      ['🍕', 'More parts, smaller parts', 'Cut the same whole into more parts. Each part gets smaller.',
        {type: 'steps', steps: ['Cut a strip into 2 parts: halves', 'Cut a same-size strip into 4 parts: fourths', 'Cut a same-size strip into 8 parts: eighths'], result: 'More cuts make smaller parts.'},
        choose('Two same-size pizzas. Which slice is bigger?', [o('one-fourth of a pizza'), o('one-eighth of a pizza')], 0, 'Fewer equal parts means bigger parts.')],
      ['🔢', 'Count the parts', 'Say how many parts, then name their size, like 3 fourths.',
        {type: 'tiles', tiles: ['1 fourth', '2 fourths', '3 fourths'], result: '3 parts that are each one-fourth make 3 fourths.'},
        choose('A pan has 8 equal pieces. 5 are eaten. How much is eaten?', [o('5 eighths'), o('5 fourths'), o('3 eighths')], 0, '5 pieces, each one-eighth: 5 eighths.')],
      ['➕', 'Count past one whole', 'Four fourths make one whole. Keep counting: 5 fourths, 6 fourths.',
        {type: 'tiles', tiles: ['1 fourth', '2 fourths', '3 fourths', '4 fourths = 1 whole', '5 fourths'], result: '5 fourths is one whole and 1 more fourth.'},
        choose('How many halves make one whole?', nums(['2', '4', '8']), 0, '2 halves make 1 whole.')]
    ], [{q: 'A sandwich is cut into 2 parts that are not the same size. Are the parts halves?', options: ['Yes', 'No'], answer: 1}, {q: 'In two same-size wholes, which part is smaller?', options: ['one-half', 'one-eighth'], answer: 1}],
    [['equal parts', 'parts that are all the same size', '🟰'], ['fourths', '4 equal parts of one whole', '🍕'], ['eighths', '8 equal parts of one whole', '🧩']],
    {text: 'Thinking eighths are bigger than halves because 8 is more than 2.', fix: 'More parts in the same whole means each part is smaller.'}, 'Check for equal size first. Then count and name the parts.',
    'Fold a paper napkin into halves, then fourths, then eighths with a grown-up. Count the parts each time.'),

    'grade-2-math-lesson-3': deck('Facts and place value help us add and subtract within 1,000.', 'I can add and subtract using facts, place value, and story clues.', [
      ['⚡', 'Make a ten to add fast', 'Move some from one number to fill a ten. 8 + 5 is 10 + 3.',
        {type: 'tenframe', n: 13, frames: 2, result: '8 + 5 = 10 + 3 = 13.'},
        choose('To add 9 + 6, which helps make a ten?', [o('Move 1 from the 6 to the 9'), o('Move 6 from the 9 to the 6')], 0, '10 + 5 = 15.')],
      ['🧱', 'Add tens, then ones', 'For 36 + 27, add the tens: 50. Add the ones: 13. Then combine.',
        {type: 'blocks', tens: 6, ones: 3, result: '50 + 13 = 63, so 36 + 27 = 63.'},
        choose('What is 25 + 14?', nums(['39', '49', '311']), 0, '20 + 10 = 30 and 5 + 4 = 9, so 39.')],
      ['🔄', 'Trade when you need more ones', 'For 52 − 18, there are not enough ones. Trade 1 ten for 10 ones.',
        {type: 'blocks', tens: 4, ones: 12, result: '52 is now 4 tens and 12 ones. Take away 18: 34 is left.'},
        choose('For 61 − 25, what do you trade first?', [o('1 ten for 10 ones'), o('1 one for 10 tens')], 0, 'Trade 1 ten for 10 ones, then subtract.')],
      ['📖', 'Find the action in a story', 'Joining means add. Taking away or comparing means subtract.',
        {type: 'steps', steps: ['Read the story', 'Find the numbers', 'Join or separate?', 'Solve and check'], result: 'Read, plan, solve, and check.'},
        choose('A shop had 450 cups and sold 120. Add or subtract?', [o('Add', '➕'), o('Subtract', '➖')], 1, 'Selling cups takes them away, so subtract.')]
    ], [{q: 'What is 40 + 30 + 20 + 10?', options: ['100', '90'], answer: 0}, {q: 'What is 300 − 100?', options: ['200', '400'], answer: 0}],
    [['sum', 'the answer when you add', '➕'], ['difference', 'the answer when you subtract', '➖'], ['regroup', 'trade 10 of one place for 1 of the next place', '🔄']],
    {text: 'Taking the smaller ones digit from the bigger one: 52 − 18 = 46.', fix: 'When there are not enough ones, trade 1 ten for 10 ones first.'}, 'Line up the places. Trade when a place needs more.',
    'Add two prices on a store receipt with a grown-up. Add the tens, then the ones.'),

    'grade-2-math-lesson-4': deck('Count coins from the greatest value to the least.', 'I can find the value of coins up to one dollar and write it with ¢ or $.', [
      ['🪙', 'Know each coin', 'A penny is 1¢, a nickel 5¢, a dime 10¢, and a quarter 25¢.',
        {type: 'scene', items: [o('penny 1¢', 'coin:penny'), o('nickel 5¢', 'coin:nickel'), o('dime 10¢', 'coin:dime'), o('quarter 25¢', 'coin:quarter')], result: 'Four coins, four values.'},
        choose('Which coin is worth the most?', [o('quarter', 'coin:quarter'), o('dime', 'coin:dime'), o('nickel', 'coin:nickel')], 0, 'A quarter is worth 25¢.')],
      ['➕', 'Start with the biggest coin', 'Count quarters first. Then count dimes, nickels, and pennies.',
        {type: 'tiles', tiles: ['25¢', '50¢', '60¢', '65¢', '66¢'], result: '2 quarters, 1 dime, 1 nickel, and 1 penny make 66¢.'},
        choose('1 quarter and 2 dimes make…', nums(['45¢', '27¢', '35¢']), 0, '25, 35, 45: that is 45¢.')],
      ['💲', 'Cents and dollars', 'We can write cents with ¢ or with a dollar sign and decimal point.',
        {type: 'tiles', tiles: ['45¢', '=', '$0.45'], result: 'Both show forty-five cents.'},
        choose('Which shows 8 cents?', nums(['$0.08', '$0.80', '$8.00']), 0, '8 cents is $0.08.')],
      ['💵', 'Make one dollar', 'One dollar is 100¢. Four quarters or ten dimes make one dollar.',
        {type: 'tiles', tiles: ['25¢', '50¢', '75¢', '$1.00'], result: '4 quarters make $1.00.'},
        select('Tap every group worth one dollar.', [ok('10 dimes', 'coin:dime'), ok('4 quarters', 'coin:quarter'), o('5 dimes', 'coin:dime')], 'Both groups make 100¢.')]
    ], [{q: 'How many pennies have the same value as one dime?', options: ['10', '5'], answer: 0}, {q: 'Which is worth more: 3 dimes or 1 quarter?', options: ['3 dimes', '1 quarter'], answer: 0}],
    [['cent', 'one penny’s worth; we write ¢', '🪙'], ['dollar', '100 cents; we write $1.00', '💵'], ['decimal point', 'the dot between dollars and cents', '⏺️']],
    {text: 'Counting every coin as one.', fix: 'Count each coin by its value: quarters by 25s, dimes by 10s, nickels by 5s.'}, 'Biggest coin first, then count on.',
    'Empty a coin jar with a grown-up. Make a pile worth exactly one dollar.'),

    'grade-2-math-lesson-5': deck('Equal groups can be joined or shared.', 'I can join equal groups and share objects into equal groups.', [
      ['🧺', 'Equal groups', 'Equal groups have the same number in each group.',
        {type: 'tiles', tiles: ['3 eggs', '3 eggs', '3 eggs', '3 eggs'], result: '4 groups of 3 eggs make 12 eggs.'},
        choose('Which shows equal groups?', [o('3 baskets with 2 apples in each'), o('3 baskets with 1, 2, and 4 apples')], 0, 'Each basket has the same number.')],
      ['➕', 'Add the same number again', 'Add the group size once for each group: 5 + 5 + 5 = 15.',
        {type: 'numberline', from: 0, to: 15, start: 0, step: 5, count: 3, result: '3 jumps of 5 land on 15.'},
        choose('Which adds 4 groups of 2?', [o('2 + 2 + 2 + 2'), o('4 + 2'), o('2 + 4 + 2')], 0, '2 four times makes 8.')],
      ['🔲', 'Arrays show equal rows', 'An array puts equal groups in rows. Count by rows.',
        {type: 'chart', kind: 'picture', rows: [['Row 1', 4], ['Row 2', 4], ['Row 3', 4]], result: '3 rows of 4 make 12.'},
        choose('An array has 2 rows of 5. How many in all?', nums(['10', '7', '25']), 0, '5 + 5 = 10.')],
      ['🤝', 'Share fairly', 'To share, give one at a time until none are left.',
        {type: 'steps', steps: ['Start with 12 grapes', 'Give 1 to each of 3 friends', 'Keep going until none are left', 'Each friend has 4'], result: '12 shared by 3 friends is 4 each.'},
        choose('10 crackers are shared by 2 friends. How many does each get?', nums(['5', '8', '12']), 0, 'Each friend gets 5.')]
    ], [{q: '2 groups of 6 make…', options: ['12', '8'], answer: 0}, {q: '8 pencils are shared by 4 kids. How many each?', options: ['2', '4'], answer: 0}],
    [['equal groups', 'groups with the same number in each', '🧺'], ['array', 'objects in equal rows', '🔲'], ['share', 'split a group fairly into equal parts', '🤝']],
    {text: 'Counting the groups instead of the objects.', fix: 'Count every object, or add the group size once for each group.'}, 'Same number in every group.',
    'Share a snack fairly with your family. Count how many each person gets.'),

    'grade-2-math-lesson-6': deck('Pairs, place value, and patterns help us find numbers.', 'I can tell odd from even, find 10 or 100 more or less, and find missing numbers.', [
      ['👟', 'Pair up to test odd or even', 'Make pairs. One left over means odd. None left over means even.',
        {type: 'tenframe', n: 7, frames: 1, result: '7 makes 3 pairs and 1 left over, so 7 is odd.'},
        choose('Is 12 odd or even?', [o('odd'), o('even')], 1, '12 makes 6 pairs with none left over: even.')],
      ['🔟', '10 more or 100 more', '10 more changes the tens digit. 100 more changes the hundreds digit.',
        {type: 'tiles', tiles: ['452', '10 more', '462', '100 more', '562'], result: 'Only one digit changes each time.'},
        choose('What is 100 more than 318?', nums(['418', '328', '319']), 0, '318 + 100 = 418.')],
      ['🔁', 'Patterns follow a rule', 'Find the rule. Then use it to find the next number.',
        {type: 'tiles', tiles: ['540', '530', '520', '510'], result: 'The rule is take away 10.'},
        sequence('Tap the numbers to make a pattern that adds 100.', [o('215'), o('315'), o('415')], 'Each number is 100 more.')],
      ['❓', 'Find a missing number', 'For 25 + ? = 40, count up from 25 to 40.',
        {type: 'numberline', from: 25, to: 40, start: 25, step: 5, count: 3, result: '3 jumps of 5 is 15, so 25 + 15 = 40.'},
        choose('? − 10 = 30. What is the missing number?', nums(['40', '20', '3']), 0, '30 + 10 = 40.')]
    ], [{q: 'Is 21 odd or even?', options: ['odd', 'even'], answer: 0}, {q: 'What is 10 less than 300?', options: ['290', '200'], answer: 0}],
    [['even', 'makes pairs with none left over', '👟'], ['odd', 'has one left over after making pairs', '🧦'], ['missing number', 'the unknown part of a number sentence', '❓']],
    {text: 'Changing the ones digit when finding 10 more.', fix: '10 more changes the tens digit. The ones digit stays the same.'}, 'Use pairs for odd and even. Use place value for 10 and 100 more.',
    'Count shoes or socks at home in pairs with a grown-up. Is the total odd or even?'),

    'grade-2-math-lesson-7': deck('Sides, vertices, and faces help us name shapes.', 'I can sort flat shapes and solids by their parts and make new shapes.', [
      ['🔷', 'Count sides and vertices', 'A polygon is a closed shape with straight sides. Count sides to name it.',
        {type: 'scene', items: [o('triangle: 3 sides', 'shape:triangle'), o('quadrilateral: 4 sides', 'shape:square'), o('hexagon: 6 sides', 'shape:hexagon')], result: 'The number of sides gives the polygon its name.'},
        choose('Which polygon has 8 sides?', [o('octagon'), o('hexagon'), o('decagon')], 0, 'Octo- means eight.')],
      ['🧊', 'Solids have faces', 'Flat faces, edges, and vertices describe a solid.',
        {type: 'scene', items: [o('cube: 6 square faces', 'solid:cube'), o('cylinder: 2 circle faces', 'solid:cylinder'), o('sphere: no flat faces', 'solid:sphere')], result: 'Count the flat faces to sort solids.'},
        choose('Which solid has no flat faces?', [o('sphere', 'solid:sphere'), o('cube', 'solid:cube'), o('cone', 'solid:cone')], 0, 'A sphere is curved all over.')],
      ['📦', 'A cube is a special prism', 'A cube is a rectangular prism whose faces are all squares.',
        {type: 'scene', items: [o('rectangular prism', 'solid:prism'), o('cube', 'solid:cube')], result: 'Both have 6 faces, 12 edges, and 8 vertices.'},
        select('Tap every solid with 6 flat faces.', [ok('cube', 'solid:cube'), ok('rectangular prism', 'solid:prism'), o('cylinder', 'solid:cylinder')], 'Cubes and rectangular prisms both have 6 faces.')],
      ['🧩', 'Put shapes together and take them apart', 'Cut a shape to make new shapes. Join shapes to make a bigger one.',
        {type: 'steps', steps: ['Draw a square', 'Cut it corner to corner', 'Get 2 matching triangles', 'Slide them back together: a square again'], result: 'Shapes can be split apart and joined again.'},
        choose('Six matching triangles fit together around one point. What shape do they make?', [o('hexagon', 'shape:hexagon'), o('square', 'shape:square'), o('circle', 'shape:circle')], 0, 'Six triangles make a hexagon.')]
    ], [{q: 'How many vertices does a triangle have?', options: ['3', '4'], answer: 0}, {q: 'Which solid can roll and has 2 flat faces?', options: ['cylinder', 'cube'], answer: 0}],
    [['polygon', 'a closed flat shape with straight sides', '🔷'], ['vertex', 'a corner where sides or edges meet', '📍'], ['face', 'a flat surface of a solid', '🧊']],
    {text: 'Calling every 4-sided shape a square.', fix: 'Every 4-sided polygon is a quadrilateral. A square also has 4 equal sides and square corners.'}, 'Count sides for flat shapes. Count faces for solids.',
    'Find a box, a can, and a ball at home. Count the flat faces on each one.'),

    'grade-2-math-lesson-8': deck('We measure length, area, and time with units.', 'I can measure length, find area with square units, and read time to the minute.', [
      ['📏', 'Measure with a ruler', 'Count the spaces from where an object starts to where it ends.',
        {type: 'numberline', from: 0, to: 10, start: 3, step: 1, count: 5, result: 'From the 3 mark to the 8 mark is 5 spaces: 5 inches.'},
        choose('A leaf goes from the 1 mark to the 6 mark. How long is it?', nums(['5 inches', '6 inches', '7 inches']), 0, '6 − 1 = 5 inches.')],
      ['📐', 'Bigger units, fewer units', 'A long unit fits fewer times than a short unit.',
        {type: 'chart', kind: 'bar', rows: [['paper clips', 12], ['pencils', 3]], result: 'The same table is 12 paper clips or 3 pencils long.'},
        choose('Which unit fits a long hallway best?', [o('yards'), o('inches')], 0, 'Yards are long units for long distances.')],
      ['🟩', 'Area counts square units', 'Cover a shape with squares. Leave no gaps or overlaps. Count them.',
        {type: 'tenframe', n: 10, frames: 1, result: '2 rows of 5 squares cover 10 square units.'},
        choose('A rectangle has 3 rows of 3 squares. What is its area?', nums(['9 square units', '6 square units', '3 square units']), 0, '3 + 3 + 3 = 9 square units.')],
      ['🕒', 'Read time to the minute', 'Count minutes by fives, then by ones. Add a.m. or p.m.',
        {type: 'scene', items: [o('clock showing 2:23', 'clock:2,23')], result: 'The long hand is 3 marks past the 4: the time is 2:23.'},
        choose('Dinner is at 6:15 in the evening. How do we write it?', [o('6:15 p.m.'), o('6:15 a.m.')], 0, 'Evening times are p.m.')]
    ], [{q: 'Which unit is better for measuring a pencil?', options: ['centimeters', 'meters'], answer: 0}, {q: 'School starts at 8:05 in the morning. Is that a.m. or p.m.?', options: ['a.m.', 'p.m.'], answer: 0}],
    [['length', 'how long something is', '📏'], ['area', 'how many square units cover a shape', '🟩'], ['a.m. and p.m.', 'a.m. is before noon; p.m. is after noon', '🕒']],
    {text: 'Counting the marks on a ruler instead of the spaces.', fix: 'Count the spaces between marks, starting where the object begins.'}, 'Use same-size units with no gaps.',
    'Measure a table with spoons, then with forks, with a grown-up. Which needs more units?'),

    'grade-2-math-lesson-9': deck('Graphs answer questions, and smart money choices plan ahead.', 'I can read graphs, solve data problems, and explain saving, borrowing, lending, and costs.', [
      ['📊', 'Read a bar graph', 'Find where each bar stops on the scale. Then compare.',
        {type: 'chart', kind: 'bar', rows: [['Tacos', 8], ['Pizza', 6], ['Salad', 2]], result: 'Tacos got the most votes: 8.'},
        choose('How many more votes did pizza get than salad?', nums(['4', '8', '2']), 0, '6 − 2 = 4 more votes.')],
      ['⭐', 'Pictographs use a key', 'A key tells how much one picture stands for.',
        {type: 'chart', kind: 'picture', rows: [['Red', 3], ['Blue', 2]], result: 'If each star stands for 2 votes, Red has 6 votes.'},
        choose('Each star stands for 2 votes. Blue has 2 stars. How many votes?', nums(['4', '2', '6']), 0, '2 + 2 = 4 votes.')],
      ['🏦', 'Deposits and withdrawals', 'A deposit puts money in. A withdrawal takes money out.',
        {type: 'steps', steps: ['Start with $10 saved', 'Deposit $5: now $15', 'Withdraw $3: now $12'], result: 'Deposits make savings grow; withdrawals make them smaller.'},
        choose('Lily takes $4 out of her bank account. What is that called?', [o('a withdrawal'), o('a deposit')], 0, 'Taking money out is a withdrawal.')],
      ['🤝', 'Borrow and lend responsibly', 'A lender lets someone use something. A responsible borrower gives it back.',
        {type: 'steps', steps: ['Ben asks to borrow a pencil', 'Ana lends him the pencil', 'Ben uses it with care', 'Ben returns it on time'], result: 'Ana is the lender. Ben is a responsible borrower.'},
        select('Tap every responsible borrowing choice.', [ok('Return a library book on time'), ok('Pay back money you borrowed'), o('Keep a toy you borrowed')], 'Responsible borrowers return what they borrow.')],
      ['🍋', 'Producers and costs', 'Producers make goods. Add every supply cost to find the cost to make it.',
        {type: 'tiles', tiles: ['$4 lemons', '+', '$2 sugar', '+', '$1 cups', '=', '$7'], result: 'It costs $7 to make the lemonade.'},
        choose('Who is a producer?', [o('A farmer who grows corn', '🌽'), o('A shopper who buys corn', '🛒')], 0, 'The farmer makes the corn, so the farmer is a producer.')]
    ], [{q: 'Saving $2 a week for 3 weeks makes…', options: ['$6', '$5'], answer: 0}, {q: 'Money put into a bank account is a…', options: ['deposit', 'withdrawal'], answer: 0}],
    [['deposit', 'money put into an account', '🏦'], ['withdrawal', 'money taken out of an account', '💸'], ['producer', 'someone who makes goods or gives services', '🧑‍🌾'], ['consumer', 'someone who buys or uses goods and services', '🛒']],
    {text: 'Counting each picture in a pictograph as 1 when the key says 2.', fix: 'Read the key first. Count by the key’s number for each picture.'}, 'Read the key and the scale before you count.',
    'Ask your family their favorite fruit. Make a tally, then draw a bar graph together.')
  });
}());
