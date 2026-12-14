/* Key Points decks for Kindergarten Math Lessons 1–8 (Draft — Needs Review).
   Built from each lesson's objective and TEKS strand (lms/data/content.js, GK-Q1 … GK-Q8), which have no
   written key points yet. Kindergarten style sits between Pre-K and Grade 1: one concrete idea per card,
   very short sentences, real things before numbers. Each card shows a visual model (counters, ten frames,
   number lines, coins, shapes, graphs), then one small activity; the deck ends with a two-question check.
   Kindergarten decks (level k) finish only after every card's activity and the check. Ungraded, no score.
   Every picture has a word label; nothing depends on colour or an emoji alone. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var rep = function (n, it) { var a = []; for (var i = 0; i < n; i++) a.push(it); return a; };
  var choose = function (prompt, options, answer, done, scene) { var t = {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; if (scene) t.scene = scene; return t; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var nums = function (list) { return list.map(function (n) { return o(String(n)); }); };
  var REVIEW = 'Kindergarten Math Key Points written from the lesson objective and TEKS strand; no prior key points existed. Needs academic review.';
  function deck(title, intro, points, check, vocabulary, mistake, remember, home) {
    return {level: 'k', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: points.map(function (p) { return {icon: p[0], title: p[1], text: p[2], demo: p[3], tryIt: p[4]}; }),
      check: check, vocabulary: vocabulary, mistake: mistake, remember: remember, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'kindergarten-math-lesson-1': deck('Counting tells how many.', 'I can count to 20, name numbers, and find one more or one less.', [
      ['👆', 'One touch, one number', 'Touch each thing once. Say one number for each.',
        {type: 'tenframe', n: 6, result: 'We counted 6. The last number tells how many.'},
        choose('Count the frogs. How many frogs?', nums([4, 5, 6]), 1, 'There are 5 frogs.', rep(5, o('frog', '🐸')))],
      ['🔤', 'Numbers have names', 'We can say a number or write it. Twelve and 12 match.',
        {type: 'tiles', tiles: ['twelve', '=', '12'], result: 'The word twelve and the number 12 mean the same.'},
        choose('Tap the number for the word fifteen.', nums([5, 15, 50]), 1, 'Fifteen is 15.')],
      ['➡️', 'One more is the next number', 'Count up one step. That number is one more.',
        {type: 'numberline', from: 5, to: 10, start: 7, step: 1, count: 1, result: '7 and one more is 8.'},
        choose('Start at 14. Jump one step forward. Where do you land?', nums([13, 15, 16]), 1, 'One more than 14 is 15.')],
      ['⬅️', 'One less is the number before', 'Count back one step. That number is one less.',
        {type: 'numberline', from: 7, to: 12, start: 10, step: -1, count: 1, result: '10 and one less is 9.'},
        sequence('Count back. Tap 20, then 19, then 18.', [o('20'), o('19'), o('18')], 'You counted back from 20!')]
    ], [{q: 'You count 6 ducks. The last number you say is 6. How many ducks?', options: ['6', '1'], answer: 0}, {q: 'Count back one step from 5. Where do you land?', options: ['4', '6'], answer: 0}],
    [['count', 'say one number for each thing', '👆'], ['one more', 'the next number when you count up', '➕'], ['one less', 'the number just before', '➖']],
    {text: 'Counting the same thing two times.', fix: 'Touch or move each thing once as you count.'}, 'Touch once, say one number. The last number tells how many.',
    'Count stairs, socks, or spoons with a grown-up. Then say one more and one less.'),

    'kindergarten-math-lesson-2': deck('We can compare groups and numbers.', 'I can tell which group has more, less, or the same and put numbers in order.', [
      ['⚖️', 'Match to see more', 'Line up two groups. The group with extras has more.',
        {type: 'chart', kind: 'picture', rows: [['Frogs', 6], ['Fish', 4]], result: '6 frogs is more than 4 fish.'},
        choose('Are there more bees or more ants?', [o('more bees', '🐝'), o('more ants', '🐜')], 1, '7 ants is more than 3 bees.', rep(3, o('bee', '🐝')).concat(rep(7, o('ant', '🐜'))))],
      ['🟰', 'Same number means equal', 'Two groups can have the same number. They are equal.',
        {type: 'chart', kind: 'picture', rows: [['Cups', 5], ['Plates', 5]], result: '5 cups and 5 plates. They are equal.'},
        choose('4 hats and 4 coats. Are they the same number?', [o('Yes, the same', '✅'), o('No', '❌')], 0, '4 and 4 are equal.')],
      ['📏', 'Later numbers are greater', 'When we count, greater numbers come later.',
        {type: 'numberline', from: 0, to: 10, start: 3, step: 1, count: 5, result: '8 comes after 3. So 8 is greater.'},
        choose('Tap the greater number: 6 or 9.', nums([6, 9]), 1, '9 comes after 6, so 9 is greater.')],
      ['🪜', 'Put numbers in order', 'Start with the smallest. End with the biggest.',
        {type: 'tiles', tiles: ['2', '5', '11', '17'], result: '2, 5, 11, 17: smallest to biggest.'},
        sequence('Tap the smallest number first. Then tap the next one.', [o('3'), o('10'), o('16')], '3, 10, 16 is the right order!')]
    ], [{q: 'You have 2 cats and 5 dogs. Which group has fewer?', options: ['cats', 'dogs'], answer: 0}, {q: 'Which number comes later when you count: 12 or 7?', options: ['12', '7'], answer: 0}],
    [['more', 'a bigger amount', '⬆️'], ['fewer', 'a smaller amount of things', '⬇️'], ['equal', 'the same amount', '🟰']],
    {text: 'Thinking big pictures mean more.', fix: 'Count each group. The bigger number means more.'}, 'Count both groups, then compare.',
    'Put forks and spoons in two rows at dinner. Ask: more, fewer, or the same?'),

    'kindergarten-math-lesson-3': deck('Numbers are made of smaller parts.', 'I can make and break apart numbers up to 10.', [
      ['🧱', 'Two parts make a whole', 'Put two groups together. You make a bigger number.',
        {type: 'tiles', tiles: ['3', 'and', '2', 'make', '5'], result: '3 cubes and 2 cubes make 5 cubes.'},
        choose('4 cubes and 1 cube make how many cubes?', nums([3, 5, 6]), 1, '4 and 1 make 5.')],
      ['✂️', 'Break a number apart', 'A number can split into two parts. 6 is 5 and 1.',
        {type: 'tenframe', n: 6, frames: 1, result: '6 is 5 and 1 more.'},
        choose('7 is 5 and how many more?', nums([1, 2, 3]), 1, '5 and 2 make 7.')],
      ['🔟', 'Find ways to make 10', 'Fill a ten frame. Count the empty boxes.',
        {type: 'tenframe', n: 7, frames: 1, result: '7 dots and 3 empty boxes. 7 and 3 make 10.'},
        choose('A ten frame has 8 dots. How many boxes are empty?', nums([1, 2, 3]), 1, '8 and 2 make 10.')],
      ['🔄', 'Turn the parts around', 'Swap the parts. The whole stays the same.',
        {type: 'tiles', tiles: ['2 and 5', '=', '5 and 2'], result: 'Both make 7.'},
        choose('3 and 6 make 9. What do 6 and 3 make?', nums([3, 6, 9]), 2, 'Swapping the parts still makes 9.')]
    ], [{q: 'Which two parts make 4?', options: ['3 and 1', '3 and 3'], answer: 0}, {q: 'A ten frame has 6 dots. How many more make 10?', options: ['4', '5'], answer: 0}],
    [['part', 'one piece of a number', '🧩'], ['whole', 'all the parts together', '⭕'], ['ten frame', 'a box with 10 spaces', '🔟']],
    {text: 'Thinking a number can split only one way.', fix: 'Try many splits: 5 is 4 and 1, 3 and 2, or 5 and 0.'}, 'Two parts make a whole. Many parts can make the same number.',
    'Hide some of 6 pennies under a cup. Ask how many are hiding.'),

    'kindergarten-math-lesson-4': deck('We add to join and subtract to take away.', 'I can add and take away numbers up to 10.', [
      ['➕', 'Adding joins groups', 'Put groups together. Count them all.',
        {type: 'numberline', from: 0, to: 8, start: 4, step: 1, count: 3, result: '4 and 3 more make 7.'},
        choose('Two bees are on a flower. Three more come. How many bees now?', nums([4, 5, 6]), 1, '2 and 3 more make 5.', rep(2, o('bee', '🐝')).concat(rep(3, o('new bee', '🐝'))))],
      ['➖', 'Subtracting takes away', 'Start with a group. Take some away. Count what is left.',
        {type: 'numberline', from: 0, to: 8, start: 8, step: -1, count: 3, result: '8 take away 3 leaves 5.'},
        choose('There are 6 grapes on a plate. Eat 2 of them. Count the grapes still there.', nums([3, 4, 8]), 1, '6 take away 2 leaves 4.')],
      ['📖', 'Story words tell what to do', 'Come and get mean add. Eat and fly away mean take away.',
        {type: 'steps', steps: ['Listen to the story', 'Show it with counters', 'Join or take away?', 'Count to answer'], result: 'Listen, show, decide, count.'},
        select('Tap every story word that means take away.', [ok('eat', '🍽️'), ok('fly away', '🕊️'), o('join', '🤝'), o('get more', '🛍️')], 'Eat and fly away mean take away.')],
      ['🗣️', 'Tell how you solved it', 'Use fingers, counters, or a drawing. Then tell a friend.',
        {type: 'tenframe', n: 9, frames: 1, result: '5 and 4 more make 9.'},
        sequence('Tap the steps: first, next, last.', [o('Show 5 counters'), o('Add 4 more'), o('Count all 9')], 'Show, add, count!')]
    ], [{q: 'Five birds sit. Two fly away. Do you add or take away?', options: ['take away', 'add'], answer: 0}, {q: 'What is 3 and 3 more?', options: ['6', '5'], answer: 0}],
    [['add', 'join groups to make more', '➕'], ['take away', 'remove some from a group', '➖'], ['left', 'how many are still there', '👀']],
    {text: 'Adding when a story takes some away.', fix: 'Listen for words like eat, give, or fly away.'}, 'Join to add. Take away to subtract. Count to check.',
    'Make snack stories: “You have 5 crackers and eat 2.” Count what is left.'),

    'kindergarten-math-lesson-5': deck('Every coin has a name.', 'I can name pennies, nickels, dimes, and quarters.', [
      ['🪙', 'Four coins to know', 'We use four coins. Each coin has a name.',
        {type: 'scene', items: [o('penny', 'coin:penny'), o('nickel', 'coin:nickel'), o('dime', 'coin:dime'), o('quarter', 'coin:quarter')], result: 'Penny, nickel, dime, quarter.'},
        choose('Look for 10¢ on a coin. Which coin shows it?', [o('dime', 'coin:dime'), o('nickel', 'coin:nickel')], 0, 'The 10¢ coin is a dime.')],
      ['🟤', 'Penny and nickel', 'A penny is copper-colored. A nickel is silver and bigger.',
        {type: 'scene', items: [o('penny: copper-colored', 'coin:penny'), o('nickel: silver, bigger', 'coin:nickel')], result: 'Look at color and size.'},
        choose('Find the coin that looks like copper.', [o('penny', 'coin:penny'), o('nickel', 'coin:nickel')], 0, 'The penny is copper-colored.')],
      ['🔍', 'Dime and quarter', 'A dime is the smallest coin. A quarter is the biggest.',
        {type: 'scene', items: [o('dime: smallest', 'coin:dime'), o('quarter: biggest', 'coin:quarter')], result: 'Small dime, big quarter.'},
        choose('Tap the biggest coin.', [o('dime', 'coin:dime'), o('quarter', 'coin:quarter')], 1, 'The quarter is the biggest coin.')],
      ['🗂️', 'Sort coins by name', 'Put the same coins together. Then count each pile.',
        {type: 'chart', kind: 'tchart', rows: [['Pennies', 3], ['Dimes', 2]], result: '3 pennies and 2 dimes.'},
        choose('A pile has a dime, a penny, and a dime. How many dimes?', nums([1, 2, 3]), 1, 'There are 2 dimes.')]
    ], [{q: 'Which coin is the biggest?', options: ['quarter', 'penny'], answer: 0}, {q: 'Ana finds a coin. It looks like copper. It is a…', options: ['penny', 'dime'], answer: 0}],
    [['coin', 'a small round piece of money', '🪙'], ['penny', 'a copper-colored coin', '🟤'], ['quarter', 'the biggest of the four coins', '🔵']],
    {text: 'Thinking a bigger coin is always worth more.', fix: 'A dime is small, but it is worth more than a nickel.'}, 'Look at size, color, and the words on the coin.',
    'Sort a handful of coins at home into piles. Name each pile.'),

    'kindergarten-math-lesson-6': deck('Shapes have sides, corners, and faces.', 'I can name flat and solid shapes and tell about their sides and corners.', [
      ['🔺', 'Flat shapes have sides and corners', 'Count the sides. Count the corners.',
        {type: 'scene', items: [o('triangle: 3 sides', 'shape:triangle'), o('square: 4 sides', 'shape:square'), o('rectangle: 4 sides', 'shape:rectangle')], result: 'Count sides and corners to name a shape.'},
        choose('Touch each corner of a rectangle. How many corners?', nums([3, 4, 5]), 1, 'A rectangle has 4 corners.')],
      ['⭕', 'A circle is round', 'A circle has no sides. It has no corners.',
        {type: 'scene', items: [o('circle: round, no corners', 'shape:circle'), o('plate', '🍽️'), o('clock', '🕒')], result: 'Plates and clocks can be circles.'},
        select('Tap every round thing.', [ok('plate', '🍽️'), ok('clock', '🕒'), o('book', '📘'), o('door', '🚪')], 'Plates and clocks are round.')],
      ['🧊', 'Solid shapes are not flat', 'You can hold a solid shape. Some solids roll.',
        {type: 'scene', items: [o('cube: a block', 'solid:cube'), o('sphere: an orange', 'solid:sphere'), o('cylinder: a drum', 'solid:cylinder'), o('cone: a traffic cone', 'solid:cone')], result: 'Solids are all around us.'},
        choose('A drum is shaped like a…', [o('cylinder', 'solid:cylinder'), o('sphere', 'solid:sphere')], 0, 'A drum is a cylinder.')],
      ['🔍', 'Faces of solids are flat shapes', 'Trace a face of a cube. You get a square.',
        {type: 'scene', items: [o('cube', 'solid:cube'), o('square face', 'shape:square')], result: 'A cube has square faces.'},
        choose('Trace the bottom of a can. What shape do you get?', [o('circle', 'shape:circle'), o('triangle', 'shape:triangle')], 0, 'The bottom of a can is a circle.')]
    ], [{q: 'Trace a triangle. Count its sides. How many?', options: ['3', '4'], answer: 0}, {q: 'Which shape can roll: a ball or a block?', options: ['a ball', 'a block'], answer: 0}],
    [['side', 'a straight edge of a shape', '📏'], ['corner', 'where two sides meet', '📐'], ['solid', 'a shape you can hold', '🧊']],
    {text: 'Thinking a turned square is a new shape.', fix: 'Turn it any way. It still has 4 equal sides.'}, 'Count sides and corners. Look for flat faces.',
    'Go on a shape hunt at home. Find a circle, a square, and a cylinder.'),

    'kindergarten-math-lesson-7': deck('We can compare length, weight, and how much holds.', 'I can compare how long, tall, heavy, or full things are.', [
      ['📏', 'Longer or shorter', 'Line up the ends. Look at the other end.',
        {type: 'chart', kind: 'bar', rows: [['Pencil', 7], ['Crayon', 4]], result: 'The pencil is longer.'},
        choose('A spoon is 5 cubes long. A fork is 6 cubes long. Which is longer?', [o('spoon', '🥄'), o('fork', '🍴')], 1, '6 cubes is longer than 5 cubes.')],
      ['🧱', 'Measure with no gaps', 'Put cubes end to end. Leave no gaps.',
        {type: 'steps', steps: ['Start at one end', 'Line up the cubes', 'No gaps', 'Count the cubes'], result: 'Count the cubes to compare.'},
        choose('Which way is right?', [o('Cubes touching end to end', '🧱'), o('Cubes with gaps', '⬜')], 0, 'Cubes must touch end to end.')],
      ['⚖️', 'Heavier or lighter', 'On a balance, the heavier side goes down.',
        {type: 'scene', items: [o('watermelon: heavier, goes down', '🍉'), o('grape: lighter, goes up', '🍇')], result: 'The watermelon is heavier.'},
        choose('The shoe side goes down. Which is heavier?', [o('shoe', '👟'), o('sock', '🧦')], 0, 'The shoe is heavier.')],
      ['🥛', 'Holds more or less', 'Some containers hold more. Count the scoops to check.',
        {type: 'chart', kind: 'bar', rows: [['Pot', 9], ['Cup', 2]], result: 'The pot holds more scoops.'},
        choose('A bathtub or a cup: which holds more?', [o('bathtub', '🛁'), o('cup', '☕')], 0, 'A bathtub holds much more.')]
    ], [{q: 'A balance side goes up. That thing is…', options: ['lighter', 'heavier'], answer: 0}, {q: 'More cubes long means…', options: ['longer', 'shorter'], answer: 0}],
    [['longer', 'more length', '📏'], ['heavier', 'more weight', '⚖️'], ['holds more', 'has room for more', '🥛']],
    {text: 'Not lining up the ends before comparing.', fix: 'Start both things at the same line.'}, 'Line up, look, then compare.',
    'Compare two shoes or two cups at home. Which is longer? Which holds more?'),

    'kindergarten-math-lesson-8': deck('Data and money help us make choices.', 'I can sort things, read picture graphs, and learn about earning, spending, and saving money.', [
      ['🗂️', 'Sort into groups', 'Put things that are alike in one group.',
        {type: 'chart', kind: 'tchart', rows: [['Fruit', 4], ['Toys', 3]], result: '4 fruit and 3 toys.'},
        select('Tap every fruit.', [ok('apple', '🍎'), ok('banana', '🍌'), o('car', '🚗'), o('ball', '⚽')], 'Apples and bananas are fruit.')],
      ['📊', 'Picture graphs show how many', 'Each picture stands for one. Count the pictures.',
        {type: 'chart', kind: 'picture', rows: [['Swings', 4], ['Slide', 6]], result: 'Slide has 6 votes. That is more.'},
        choose('Swings got 4 votes. Slide got 6. Which got more?', [o('Swings'), o('Slide')], 1, 'Slide got more votes.')],
      ['💵', 'Jobs earn income', 'People work at jobs. They are paid money.',
        {type: 'steps', steps: ['Do a job', 'Get paid', 'That money is income'], result: 'Money from work is income.'},
        choose('A baker sells bread and gets paid. That money is…', [o('income', '💵'), o('a want', '🧸')], 0, 'Money from work is income.')],
      ['🛒', 'Needs and wants', 'Needs keep us safe and well. Wants are extras.',
        {type: 'scene', items: [o('need: food', '🍞'), o('need: a home', '🏠'), o('want: a toy', '🧸')], result: 'Needs come first.'},
        select('Tap every need.', [ok('food', '🍞'), ok('a home', '🏠'), o('a toy', '🧸'), o('candy', '🍬')], 'Food and a home are needs.')],
      ['🐷', 'Save some money', 'Put money away now. Use it another day.',
        {type: 'steps', steps: ['Get 5 dollars', 'Spend 2 dollars', 'Save 3 dollars'], result: 'Spend 2 and save 3.'},
        choose('Mia keeps coins in a jar for next week. She is…', [o('saving', '🐷'), o('spending', '🛒')], 0, 'Keeping money for later is saving.')]
    ], [{q: 'Each picture in a picture graph stands for…', options: ['one', 'ten'], answer: 0}, {q: 'Which is a want?', options: ['a toy car', 'water'], answer: 0}],
    [['sort', 'put alike things together', '🗂️'], ['income', 'money people earn from work', '💵'], ['save', 'keep money to use later', '🐷']],
    {text: 'Thinking every want is a need.', fix: 'Ask: do we need it to be safe and well?'}, 'Sort, count, then choose: spend or save.',
    'Make a picture graph of family snacks. Then talk about needs and wants at the store.')
  });
}());
