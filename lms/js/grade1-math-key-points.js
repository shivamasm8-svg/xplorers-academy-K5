/* Key Points decks for Grade 1 Math Lessons 1–8 (Draft — Needs Review).
   Built from each lesson's objective and TEKS strand (lms/data/content.js, G1-Q1 … G1-Q8), which have no
   written key points yet. Each card teaches one idea with a visual model (ten frames, number lines, base-ten
   blocks, coins, clocks, shapes, graphs), then a short activity; the deck ends with a two-question check.
   Grade 1 decks (level g1) finish only after every card's activity and the check. Ungraded, no score. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var nums = function (list) { return list.map(function (n) { return o(String(n)); }); };
  var REVIEW = 'Grade 1 Math Key Points written from the lesson objective and TEKS strand; no prior key points existed. Needs academic review.';
  function deck(title, intro, points, check, vocabulary, mistake, remember, home) {
    return {level: 'g1', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: points.map(function (p) { return {icon: p[0], title: p[1], text: p[2], demo: p[3], tryIt: p[4]}; }),
      check: check, vocabulary: vocabulary, mistake: mistake, remember: remember, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-1-math-lesson-1': deck('Tens and ones build every number to 120.', 'I can count, build, compare, and order numbers up to 120 using tens and ones.', [
      ['🧱', 'Ten ones make one ten', 'When we have 10 single cubes, we can trade them for 1 rod of ten.',
        {type: 'tenframe', n: 10, result: '10 ones make 1 ten.'}, choose('How many ones make 1 ten?', nums([5, 10, 20]), 1, '10 ones make 1 ten.')],
      ['🔢', 'Digits tell tens and ones', 'In 36, the 3 means 3 tens and the 6 means 6 ones.',
        {type: 'blocks', tens: 3, ones: 6, result: '3 tens and 6 ones make 36.'}, choose('Which model shows 24?', [o('2 tens and 4 ones', 'tens:2,4'), o('4 tens and 2 ones', 'tens:4,2')], 0, '2 tens and 4 ones make 24.')],
      ['⚖️', 'Compare the tens first', 'To compare 52 and 47, look at the tens. 5 tens is more than 4 tens, so 52 > 47.',
        {type: 'tiles', tiles: ['52', '>', '47'], result: '52 is greater than 47.'}, choose('Which sign makes this true? 61 ___ 16', [o('> greater than'), o('< less than'), o('= equal to')], 0, '61 is greater than 16.')],
      ['📈', 'Keep counting past 100', 'After 99 comes 100. We keep counting: 101, 102, 103… all the way to 120.',
        {type: 'numberline', from: 98, to: 104, start: 98, step: 1, count: 5, result: '98, 99, 100, 101, 102, 103.'}, sequence('Tap the numbers in counting order.', [o('99'), o('100'), o('101')], 'You counted past 100!')]
    ], [{q: 'What does the 4 in 47 mean?', options: ['4 tens', '4 ones'], answer: 0}, {q: 'Which number is greater: 38 or 83?', options: ['38', '83'], answer: 1}],
    [['tens', 'groups of ten ones', '🧱'], ['ones', 'single units', '🟨'], ['greater than', 'more than; the sign >', '➡️']],
    {text: 'Reading 47 as 7 tens and 4 ones.', fix: 'The left digit tells the tens. The right digit tells the ones.'}, 'Count the tens first, then the ones.',
    'Make bundles of 10 straws or spoons with a grown-up. Build a number like 34 and say how many tens and ones.'),

    'grade-1-math-lesson-2': deck('Adding and subtracting within 20 is easier with ten.', 'I can add and subtract numbers within 20, make 10, and solve math stories.', [
      ['🔟', 'Make a ten to add', 'To add 9 + 4, move 1 from the 4 to make 10. Then 10 + 3 = 13.',
        {type: 'tenframe', n: 13, frames: 2, result: '9 + 4 = 10 + 3 = 13.'}, choose('To add 8 + 3, how many go to the 8 to make 10?', nums([1, 2, 3]), 1, '8 + 2 = 10, then 1 more makes 11.')],
      ['➖', 'Subtract by counting back', 'For 14 − 5, start at 14 and make 5 jumps back.',
        {type: 'numberline', from: 8, to: 15, start: 14, step: -1, count: 5, result: '14 − 5 = 9.'}, choose('Start at 12 and count back 3. Where do you land?', nums([9, 10, 15]), 0, '12 − 3 = 9.')],
      ['🔗', 'Adding and subtracting are related', 'If 6 + 7 = 13, then 13 − 7 = 6. The same three numbers work together.',
        {type: 'tiles', tiles: ['6', '+', '7', '=', '13'], result: 'So 13 − 7 = 6.'}, choose('5 + 8 = 13. So 13 − 8 = ?', nums([5, 8, 13]), 0, '13 − 8 = 5.')],
      ['📖', 'A story tells you what to do', 'Joining groups means add. Taking some away means subtract.',
        {type: 'steps', steps: ['Read the story', 'Find the numbers', 'Join or take away?', 'Solve and check'], result: 'Read, think, solve, check.'},
        choose('Ben has 11 grapes and eats 4. Do you join or take away?', [o('Join (add)', '➕'), o('Take away (subtract)', '➖')], 1, 'Eating some grapes takes them away.')]
    ], [{q: 'Which pair makes 10?', options: ['6 and 4', '6 and 3'], answer: 0}, {q: 'What is 12 − 5?', options: ['7', '8'], answer: 0}],
    [['sum', 'the answer when you add', '➕'], ['difference', 'the answer when you subtract', '➖'], ['make ten', 'move some to fill a ten', '🔟']],
    {text: 'Counting the starting number again when counting on.', fix: 'Say the first number, then count on from the next number.'}, 'Look for a ten, then add or take away.',
    'Use 20 small toys. Make a story with a grown-up: “I had 9, I got 5 more.” Make a ten to find how many.'),

    'grade-1-math-lesson-3': deck('Each coin has a value, and we can count coins.', 'I can name coins, find their values, and skip count by 2s, 5s, and 10s.', [
      ['🪙', 'Know each coin', 'A penny is 1¢. A nickel is 5¢. A dime is 10¢. A quarter is 25¢.',
        {type: 'scene', items: [o('penny 1¢', 'coin:penny'), o('nickel 5¢', 'coin:nickel'), o('dime 10¢', 'coin:dime'), o('quarter 25¢', 'coin:quarter')], result: 'Four coins, four values.'},
        choose('Which coin is worth 1¢?', [o('penny', 'coin:penny'), o('dime', 'coin:dime'), o('quarter', 'coin:quarter')], 0, 'A penny is worth 1¢.')],
      ['🖐️', 'Count nickels by 5s', 'Three nickels: 5, 10, 15. That is 15¢.',
        {type: 'tiles', tiles: ['5¢', '10¢', '15¢'], result: '3 nickels make 15¢.'}, choose('Count 4 nickels by 5s. How many cents?', nums(['9¢', '20¢', '40¢']), 1, '5, 10, 15, 20: 4 nickels make 20¢.')],
      ['🔟', 'Count dimes by 10s', 'Four dimes: 10, 20, 30, 40. That is 40¢.',
        {type: 'tiles', tiles: ['10¢', '20¢', '30¢', '40¢'], result: '4 dimes make 40¢.'}, choose('How many cents are 2 dimes?', nums(['2¢', '12¢', '20¢']), 2, '10, 20: 2 dimes make 20¢.')],
      ['➕', 'Start with the coin worth the most', 'For 1 dime, 1 nickel and 2 pennies, count 10, 15, 16, 17. That is 17¢.',
        {type: 'scene', items: [o('dime: 10', 'coin:dime'), o('nickel: 15', 'coin:nickel'), o('penny: 16', 'coin:penny'), o('penny: 17', 'coin:penny')], result: '17¢ in all.'},
        choose('1 dime and 3 pennies make…', nums(['13¢', '4¢', '31¢']), 0, '10, 11, 12, 13: that is 13¢.')]
    ], [{q: 'How many pennies make the same value as 1 dime?', options: ['10', '5'], answer: 0}, {q: 'Which is worth more: a nickel or a dime?', options: ['a nickel', 'a dime'], answer: 1}],
    [['cent', 'a unit of money; we write ¢', '🪙'], ['value', 'how much a coin is worth', '💰'], ['skip count', 'count by 2s, 5s or 10s', '🔁']],
    {text: 'Thinking a bigger coin is always worth more.', fix: 'A dime is smaller than a nickel but is worth more: 10¢.'}, 'Name the coin, know its value, then count.',
    'Sort coins at home into pennies, nickels and dimes. Count each pile by 1s, 5s or 10s.'),

    'grade-1-math-lesson-4': deck('Number patterns and equal signs help us solve.', 'I can find number patterns, add or subtract 10, and solve equations with missing numbers.', [
      ['🔁', 'Skip counting makes a pattern', 'Counting by 2s, 5s or 10s adds the same amount each time.',
        {type: 'numberline', from: 0, to: 10, start: 0, step: 2, count: 5, result: '2, 4, 6, 8, 10.'}, choose('What comes next? 15, 20, 25, ___', nums([26, 30, 35]), 1, 'Counting by 5s: 30 comes next.')],
      ['🔟', '10 more and 10 less', 'Adding 10 changes the tens digit by 1: 34 becomes 44. Taking away 10: 34 becomes 24.',
        {type: 'blocks', tens: 3, ones: 4, result: '34 + 10 = 44. One more rod!'}, choose('What is 10 more than 61?', nums([62, 71, 60]), 1, '61 + 10 = 71.')],
      ['🟰', 'The equal sign means the same amount', 'In 5 + 3 = 4 + 4, both sides make 8, so the equation is true.',
        {type: 'tiles', tiles: ['5 + 3', '=', '4 + 4'], result: 'Both sides make 8.'}, choose('Is 6 + 2 = 5 + 3 true?', [o('Yes', '✅'), o('No', '❌')], 0, 'Both sides make 8, so it is true.')],
      ['❓', 'Find the missing number', 'For 6 + ? = 10, count up from 6 to 10. You need 4 more.',
        {type: 'tenframe', n: 6, frames: 1, result: '6 + 4 = 10: four boxes are empty.'}, choose('7 + ? = 10. What is the missing number?', nums([2, 3, 17]), 1, '7 + 3 = 10.')]
    ], [{q: 'What is 10 less than 50?', options: ['40', '49'], answer: 0}, {q: '4 + 4 = 3 + ?', options: ['5', '4'], answer: 0}],
    [['pattern', 'something that repeats or grows the same way', '🔁'], ['equal sign', '= means both sides are the same amount', '🟰'], ['equation', 'a number sentence with =', '🧮']],
    {text: 'Thinking the equal sign means “write the answer next”.', fix: 'The equal sign means both sides have the same amount.'}, 'Find the rule, then use it.',
    'On a hundred chart, put a finger on any number. Move down one row to add 10 and up one row to take 10 away.'),

    'grade-1-math-lesson-5': deck('Shapes have parts we can name, count, and share.', 'I can name flat and solid shapes, describe their parts, and find halves and fourths.', [
      ['🔷', 'Sides and vertices name a shape', 'A triangle has 3 sides and 3 vertices. A square has 4. A hexagon has 6.',
        {type: 'scene', items: [o('triangle: 3 sides', 'shape:triangle'), o('square: 4 sides', 'shape:square'), o('hexagon: 6 sides', 'shape:hexagon')], result: 'Count sides and vertices to name a shape.'},
        choose('Which shape has 4 equal sides?', [o('square', 'shape:square'), o('triangle', 'shape:triangle'), o('hexagon', 'shape:hexagon')], 0, 'A square has 4 equal sides.')],
      ['🧊', 'Solid shapes have faces', 'A cube has 6 square faces. A cylinder has 2 circle faces. A sphere has no flat faces.',
        {type: 'scene', items: [o('cube', 'solid:cube'), o('cylinder', 'solid:cylinder'), o('sphere', 'solid:sphere'), o('cone', 'solid:cone')], result: 'Faces help us name solids.'},
        select('Tap every solid that can roll because it has a curved surface.', [ok('sphere', 'solid:sphere'), ok('cylinder', 'solid:cylinder'), o('cube', 'solid:cube'), o('rectangular prism', 'solid:prism')], 'Spheres and cylinders have curved surfaces.')],
      ['½', 'Equal parts: halves and fourths', '2 equal parts are halves. 4 equal parts are fourths. Equal parts are the same size.',
        {type: 'scene', items: [o('1 whole', 'shape:square'), o('2 equal parts: halves', '½'), o('4 equal parts: fourths', '¼')], result: 'Halves and fourths are equal parts.'},
        choose('A pizza is cut into 4 equal slices. Each slice is…', [o('one-half'), o('one-fourth')], 1, 'Each of 4 equal parts is one-fourth.')],
      ['🧩', 'Shapes can make new shapes', 'Two matching triangles can make a square. Shapes join to make bigger shapes.',
        {type: 'scene', items: [o('triangle', 'shape:triangle'), o('triangle', 'shape:triangle'), o('square', 'shape:square')], result: '2 triangles can make 1 square.'},
        choose('Two matching triangles can make a…', [o('square', 'shape:square'), o('circle', 'shape:circle')], 0, 'Two triangles can make a square.')]
    ], [{q: 'How many vertices does a triangle have?', options: ['3', '4'], answer: 0}, {q: 'What are 4 equal parts called?', options: ['fourths', 'halves'], answer: 0}],
    [['vertex', 'a corner where sides meet', '📐'], ['face', 'a flat surface of a solid', '🧊'], ['fourths', '4 equal parts of a whole', '¼']],
    {text: 'Calling any 2 pieces “halves”.', fix: 'Halves must be 2 equal parts, the same size.'}, 'Count sides, vertices and faces; check that parts are equal.',
    'Find shapes at home: a can (cylinder), a ball (sphere), a box (prism). Fold a paper square into halves, then fourths.'),

    'grade-1-math-lesson-6': deck('We measure with same-size units and read clocks.', 'I can compare and measure lengths with equal units and tell time to the hour and half hour.', [
      ['📏', 'Line up units with no gaps', 'Put same-size units end to end. No gaps and no overlaps.',
        {type: 'steps', steps: ['Start at one end', 'Line up the units', 'No gaps, no overlaps', 'Count the units'], result: 'Count the units to find the length.'},
        choose('Which way of measuring is correct?', [o('Cubes touching end to end', '🧱'), o('Cubes with gaps between', '⬜')], 0, 'Units must touch end to end.')],
      ['🔢', 'A length is a number and a unit', 'A pencil that is 7 cubes long: 7 is the number and cubes is the unit.',
        {type: 'tiles', tiles: ['1', '2', '3', '4', '5', '6', '7'], result: '7 cubes long.'}, choose('Which tells a length?', [o('6 paper clips'), o('6')], 0, 'A length needs a number and a unit.')],
      ['🕒', 'Time to the hour', 'When the long hand points to 12, it is o’clock. The short hand shows the hour.',
        {type: 'scene', items: [o('3:00, three o’clock', 'clock:3,0')], result: 'Long hand on 12, short hand on 3: 3:00.'},
        choose('The long hand points to 12 and the short hand points to 8. What time is it?', [o('8:00', 'clock:8,0'), o('12:40', 'clock:12,40')], 0, 'It is 8:00, eight o’clock.')],
      ['🕧', 'Half past the hour', 'When the long hand points to 6, it is half past. 4:30 is half past four.',
        {type: 'scene', items: [o('4:30, half past four', 'clock:4,30')], result: 'Long hand on 6: half past.'},
        choose('The long hand points to 6. The short hand is between 1 and 2. What time is it?', [o('1:30', 'clock:1,30'), o('2:30', 'clock:2,30'), o('6:00', 'clock:6,0')], 0, 'It is 1:30, half past one.')]
    ], [{q: 'Gaps between cubes make a measurement…', options: ['wrong', 'right'], answer: 0}, {q: 'Half past seven is…', options: ['7:30', '7:00'], answer: 0}],
    [['length', 'how long something is', '📏'], ['unit', 'the same-size thing we count to measure', '🧱'], ['half past', '30 minutes after the hour', '🕧']],
    {text: 'Reading the long hand as the hour.', fix: 'The short hand shows the hour. The long hand shows minutes.'}, 'Same-size units, no gaps, count; short hand for the hour.',
    'Measure a spoon and a shoe with paper clips at home. Look at a clock at lunch and dinner and say the time.'),

    'grade-1-math-lesson-7': deck('Charts and graphs help us answer questions.', 'I can read and make T-charts, picture graphs, and bar graphs and answer questions about data.', [
      ['🗂️', 'A T-chart sorts and counts', 'A T-chart lists each group and how many are in it.',
        {type: 'chart', kind: 'tchart', rows: [['Cats', 4], ['Dogs', 3]], result: '4 cats and 3 dogs.'}, choose('In this T-chart, how many dogs are there?', nums([3, 4, 7]), 0, 'The chart shows 3 dogs.')],
      ['★', 'Picture graphs use symbols', 'In a picture graph, each picture stands for one vote.',
        {type: 'chart', kind: 'picture', rows: [['Red', 3], ['Blue', 5]], result: 'Blue has 5 votes.'}, choose('Which color got more votes?', [o('Red'), o('Blue')], 1, 'Blue has more stars: 5 votes.')],
      ['📊', 'Bar graphs use bars', 'The longer the bar, the more votes.',
        {type: 'chart', kind: 'bar', rows: [['Apples', 6], ['Grapes', 2], ['Pears', 4]], result: 'Apples have the longest bar.'}, choose('Which fruit has the fewest votes?', [o('Apples', '🍎'), o('Grapes', '🍇'), o('Pears', '🍐')], 1, 'Grapes have the shortest bar: 2 votes.')],
      ['❓', 'Data answers questions', 'We can ask “How many more?” and “How many in all?”.',
        {type: 'chart', kind: 'bar', rows: [['Tag', 5], ['Swings', 3]], result: '5 − 3 = 2 more votes for tag.'}, choose('Tag has 5 votes and swings have 3. How many votes in all?', nums([8, 2, 53]), 0, '5 + 3 = 8 votes in all.')]
    ], [{q: 'A longer bar means…', options: ['more votes', 'fewer votes'], answer: 0}, {q: 'Each ★ is 1 vote. 4 stars means…', options: ['4 votes', '1 vote'], answer: 0}],
    [['data', 'facts we collect, like votes', '📋'], ['T-chart', 'a chart with two columns', '🗂️'], ['bar graph', 'a graph that uses bars to show amounts', '📊']],
    {text: 'Counting only one row to answer “how many in all”.', fix: 'For “in all”, add every row.'}, 'Read the labels, count, then answer the question.',
    'Ask family members their favorite fruit. Make tally marks, then draw a picture graph together.'),

    'grade-1-math-lesson-8': deck('We earn, spend, save, and give money.', 'I can explain earning, spending, saving, needs, wants, and giving money to help others.', [
      ['💵', 'Income is money earned', 'People earn income by doing a job.',
        {type: 'steps', steps: ['Do a job', 'Get paid', 'That money is income'], result: 'Money earned by working is income.'}, choose('A dad is paid for his work. That money is…', [o('income'), o('a want')], 0, 'Money earned from work is income.')],
      ['🛒', 'Needs and wants', 'Needs keep us safe and healthy. Wants are nice to have.',
        {type: 'scene', items: [o('need: food', '🍎'), o('need: a home', '🏠'), o('want: a toy', '🧸')], result: 'Choose needs before wants.'},
        select('Tap every need.', [ok('food', '🍎'), ok('water', '💧'), o('video game', '🎮'), o('stickers', '⭐')], 'Food and water are needs.')],
      ['🐷', 'Spend or save', 'Spending uses money now. Saving keeps money for later.',
        {type: 'steps', steps: ['Earn $5', 'Spend $2', 'Save $3'], result: '$2 spent + $3 saved = $5.'}, choose('Putting money in a piggy bank is…', [o('saving'), o('spending')], 0, 'Keeping money for later is saving.')],
      ['🤝', 'Giving helps others', 'Charitable giving means sharing money to help people or animals.',
        {type: 'scene', items: [o('food bank', '🥫'), o('animal shelter', '🐶')], result: 'Giving helps our community.'}, choose('Giving $1 to an animal shelter is…', [o('charitable giving'), o('income')], 0, 'Sharing money to help is charitable giving.')]
    ], [{q: 'Which is a need?', options: ['water', 'a toy car'], answer: 0}, {q: 'Saving means…', options: ['keeping money for later', 'spending it all now'], answer: 0}],
    [['income', 'money you earn', '💵'], ['save', 'keep money for later', '🐷'], ['charity', 'giving to help others', '🤝']],
    {text: 'Thinking saving means never using money.', fix: 'Saving means keeping money now so you can use it later.'}, 'Earn, then choose: spend, save or give.',
    'Make a three-jar plan with a grown-up: Spend, Save and Give. Put pretend coins in each jar.')
  });
}());
