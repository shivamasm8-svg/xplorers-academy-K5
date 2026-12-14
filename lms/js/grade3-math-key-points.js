/* Key Points decks for Grade 3 Math Lessons 1–8 (Draft — Needs Review).
   Built from each lesson's objective and TEKS strand (lms/data/content.js, G3-Q1 … G3-Q8), which have no
   written key points yet. Each card teaches one idea with a visual model (place-value tiles, number lines,
   arrays, fraction tiles, strip diagrams, solids, graphs, steps), then a short activity; the deck ends with a
   two-question check. Grade 3 decks (level g3) finish only after every card's activity and the check.
   Ungraded, no score. No quiz wording is reused. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var nums = function (list) { return list.map(function (n) { return o(String(n)); }); };
  var REVIEW = 'Grade 3 Math Key Points written from the lesson objective and TEKS strand; no prior key points existed. Needs academic review.';
  function deck(title, intro, points, check, vocabulary, mistake, remember, home) {
    return {level: 'g3', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: points.map(function (p) { return {icon: p[0], title: p[1], text: p[2], demo: p[3], tryIt: p[4]}; }),
      check: check, vocabulary: vocabulary, mistake: mistake, remember: remember, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-3-math-lesson-1': deck('Place value tells what each digit is worth.', 'I can build, break apart, compare, order, and round whole numbers up to 100,000.', [
      ['🏰', 'Each place is worth ten times more', 'Moving one place to the left makes a digit worth ten times as much.',
        {type: 'tiles', tiles: ['6 ones = 6', '6 tens = 60', '6 hundreds = 600', '6 thousands = 6,000'], result: '600 is ten times 60, and 6,000 is ten times 600.'},
        choose('In 52,300, what is the 5 worth?', nums(['50,000', '5,000', '500']), 0, 'The 5 is in the ten thousands place, so it is worth 50,000.')],
      ['🧩', 'Expanded form breaks a number apart', 'Expanded form adds up the value of every digit.',
        {type: 'tiles', tiles: ['30,000', '+ 4,000', '+ 500', '+ 20', '+ 1'], result: '30,000 + 4,000 + 500 + 20 + 1 = 34,521.'},
        choose('Which number is 20,000 + 600 + 9?', nums(['20,609', '2,609', '26,009']), 0, 'Zeros hold the empty thousands and tens places: 20,609.')],
      ['⚖️', 'Compare from the greatest place', 'Line up the digits. Compare from the left until two digits are different.',
        {type: 'steps', steps: ['Line up 45,812 and 45,281', 'Ten thousands: 4 and 4 are the same', 'Thousands: 5 and 5 are the same', 'Hundreds: 8 is more than 2', 'So 45,812 > 45,281'], result: '45,812 is greater than 45,281.'},
        sequence('Tap these numbers from least to greatest.', [o('13,950'), o('15,390'), o('19,035')], 'You compared the thousands digits first!')],
      ['🎯', 'Round to the closer number', 'Find the two tens a number sits between. Then choose the one it is closer to.',
        {type: 'numberline', from: 40, to: 50, start: 40, step: 1, count: 7, result: '47 is closer to 50 than to 40, so 47 rounds to 50.'},
        choose('Round 8,463 to the nearest hundred.', nums(['8,400', '8,500', '8,460']), 1, '63 is past halfway to the next hundred, so 8,463 rounds to 8,500.')]
    ], [{q: 'What is the 7 worth in 37,105?', options: ['7,000', '700', '70,000'], answer: 0}, {q: 'Which number is greater?', options: ['60,099', '60,909'], answer: 1}],
    [['digit', 'one of the symbols 0 to 9', '🔢'], ['place value', 'what a digit is worth because of its place', '🏰'], ['expanded form', 'a number written as a sum of place values', '🧩'], ['round', 'change a number to a nearby, easier number', '🎯']],
    {text: 'Rounding 47,362 to the nearest hundred by looking only at the hundreds digit.', fix: 'Look at the digit just right of the rounding place. 6 tens is 5 or more, so round up to 47,400.'},
    'Find the place, then the value. Compare and round from the left.',
    'Find a big number on a receipt or a sign. Tell a grown-up what each digit is worth.'),

    'grade-3-math-lesson-2': deck('A fraction names equal parts of a whole.', 'I can show fractions with pictures and number lines, find equivalent fractions, and compare equal parts of a whole.', [
      ['🍕', 'Equal parts make a fraction', 'The bottom number counts the equal parts. The top number counts the parts we mean.',
        {type: 'tiles', tiles: ['1/4', '1/4', '1/4', '1/4'], result: 'Four equal parts. Each part is 1/4, and three parts are 3/4.'},
        choose('A strip has 5 equal parts, and 2 are shaded. Which fraction is shaded?', nums(['2/5', '5/2', '2/3']), 0, '2 shaded parts out of 5 equal parts is 2/5.')],
      ['📏', 'Fractions live on number lines', 'Cut the space from 0 to 1 into equal jumps. Each jump is one unit fraction.',
        {type: 'tiles', tiles: ['0', '1/4', '2/4', '3/4', '1'], result: 'Three jumps of 1/4 from 0 land on 3/4.'},
        choose('A line from 0 to 1 has 3 equal jumps. Where do 2 jumps from 0 land?', nums(['2/3', '1/3', '3/2']), 0, 'Each jump is 1/3, so 2 jumps land on 2/3.')],
      ['⚖️', 'Compare same-size or same-count parts', 'With same-size parts, more parts is more. With the same count, bigger parts are more.',
        {type: 'steps', steps: ['3/8 and 5/8 have the same size parts', '5 parts is more than 3 parts', 'So 5/8 > 3/8', '1/3 and 1/6: thirds are bigger pieces', 'So 1/3 > 1/6'], result: '5/8 > 3/8 and 1/3 > 1/6.'},
        choose('Which is greater: 2/4 or 2/8?', [o('2/4'), o('2/8'), o('They are equal')], 0, 'Fourths are bigger than eighths, so 2/4 is greater.')],
      ['🟰', 'Equivalent fractions name the same amount', 'Two fractions are equivalent when they cover the same part of the same whole.',
        {type: 'tiles', tiles: ['1/2', '=', '2/4', '=', '4/8'], result: '1/2, 2/4 and 4/8 all cover half of the whole.'},
        select('Tap every fraction that equals 1/2.', [ok('3/6'), ok('4/8'), o('1/3'), o('2/6')], '3/6 and 4/8 both cover half.')],
      ['🍪', 'Sharing makes fractions too', 'Sharing objects equally gives each person a fraction of the whole set.',
        {type: 'tiles', tiles: ['Share 1: 4 grapes', 'Share 2: 4 grapes', 'Share 3: 4 grapes'], result: '12 grapes shared by 3: each gets 4 grapes, which is 1/3 of the set.'},
        choose('15 crackers are shared equally by 5 friends. What fraction of the crackers does each friend get?', nums(['1/5', '1/3', '5/1']), 0, 'Each friend gets one of 5 equal shares: 1/5.')]
    ], [{q: 'A whole has 6 equal parts. What is one part?', options: ['1/6', '6/1'], answer: 0}, {q: 'Which is greater?', options: ['1/4', '3/4'], answer: 1}],
    [['numerator', 'the top number: parts we count', '⬆️'], ['denominator', 'the bottom number: equal parts in the whole', '⬇️'], ['unit fraction', 'one equal part, like 1/3', '1️⃣'], ['equivalent', 'naming the same amount', '🟰']],
    {text: 'Thinking 1/8 is bigger than 1/4 because 8 is bigger than 4.', fix: 'More equal parts means each part is smaller. So 1/4 is bigger than 1/8.'},
    'Equal parts first. Then count the parts you mean.',
    'Fold a sheet of paper into halves, then fourths, then eighths. Show a grown-up that 1/2 = 2/4 = 4/8.'),

    'grade-3-math-lesson-3': deck('Strategies help us add, subtract, multiply, and divide.', 'I can add, subtract, estimate, multiply, divide, count money, and solve problems using number strategies.', [
      ['➕', 'Regroup when a place reaches ten', 'Add each place. Ten ones make a ten, and ten tens make a hundred.',
        {type: 'steps', steps: ['Add 356 + 278', 'Ones: 6 + 8 = 14. Write 4, regroup 1 ten', 'Tens: 5 + 7 + 1 = 13. Write 3, regroup 1 hundred', 'Hundreds: 3 + 2 + 1 = 6', 'Answer: 634'], result: '356 + 278 = 634.'},
        choose('Estimate 512 + 289 by rounding each number to hundreds first.', nums(['800', '700', '900']), 0, '500 + 300 = 800, so the sum is about 800.')],
      ['✖️', 'Multiplication is equal groups', 'An array shows equal rows. Rows times the number in each row gives the product.',
        {type: 'tiles', tiles: ['Row 1: 6', 'Row 2: 6', 'Row 3: 6', 'Row 4: 6'], result: '4 rows of 6 make 4 × 6 = 24.'},
        choose('Which equation matches 3 rows of 8 chairs?', nums(['3 × 8 = 24', '3 + 8 = 11', '8 − 3 = 5']), 0, '3 equal rows of 8 is 3 × 8 = 24.')],
      ['➗', 'Division uses a fact family', 'Multiplication and division undo each other. Use a times fact to divide.',
        {type: 'tiles', tiles: ['5 × 7 = 35', '7 × 5 = 35', '35 ÷ 7 = 5', '35 ÷ 5 = 7'], result: 'One fact family: 5, 7 and 35.'},
        choose('What is 40 ÷ 8?', nums(['5', '6', '32']), 0, '8 × 5 = 40, so 40 ÷ 8 = 5.')],
      ['💵', 'Count money from the greatest value', 'Start with bills. Then count quarters, dimes, nickels, and pennies.',
        {type: 'steps', steps: ['$1 bill: $1.00', 'Quarter: $1.25', 'Dime: $1.35', 'Penny: $1.36'], result: 'The money adds up to $1.36.'},
        choose('A $5 bill and 2 dimes make…', nums(['$5.20', '$5.02', '$7.00']), 0, '$5.00 + 20 cents = $5.20.')]
    ], [{q: 'Is 38 even or odd?', options: ['even', 'odd'], answer: 0}, {q: 'What is 7 × 6?', options: ['42', '36', '13'], answer: 0}],
    [['product', 'the answer to a multiplication', '✖️'], ['quotient', 'the answer to a division', '➗'], ['array', 'objects in equal rows and columns', '🔲'], ['regroup', 'trade 10 of one place for 1 of the next place', '🔄']],
    {text: 'Forgetting to add the regrouped ten.', fix: 'Write the regrouped 1 above the next place, then add it in.'},
    'Pick a strategy, solve, then check with an estimate.',
    'Find rows of things at home, like eggs in a carton. Say the multiplication fact for the rows.'),

    'grade-3-math-lesson-4': deck('Equations and patterns help us find unknown numbers.', 'I can use equations, arrays, strip diagrams, unknown numbers, and input-output tables to solve math mysteries.', [
      ['📊', 'Strip diagrams show equal parts', 'Equal boxes in a strip diagram show equal groups and their total.',
        {type: 'tiles', tiles: ['7', '7', '7', '7', 'Total: 28'], result: '4 boxes of 7 make 28, so 4 × 7 = 28.'},
        choose('A strip has 3 equal boxes and a total of 27. What is in each box?', nums(['9', '24', '30']), 0, '27 ÷ 3 = 9, so each box is 9.')],
      ['❓', 'Find the unknown with a related fact', 'Use the opposite operation to find a missing number.',
        {type: 'steps', steps: ['8 × ? = 56', 'Think: 56 ÷ 8', 'The unknown is 7', 'Check: 8 × 7 = 56'], result: 'The missing factor is 7.'},
        choose('? ÷ 4 = 9. What is the unknown number?', nums(['36', '13', '5']), 0, '9 × 4 = 36, so 36 ÷ 4 = 9.')],
      ['🔁', 'Input-output tables follow one rule', 'The same rule changes every input into its output.',
        {type: 'tiles', tiles: ['1 → 5', '2 → 10', '3 → 15', '4 → 20'], result: 'Each output is the input times 5.'},
        choose('The rule is add 6. What is the output for an input of 9?', nums(['15', '54', '3']), 0, '9 + 6 = 15.')],
      ['📈', 'Times as many means multiply', 'A comparison like 3 times as many is solved by multiplying.',
        {type: 'numberline', from: 0, to: 18, start: 0, step: 6, count: 3, result: 'Three jumps of 6 land on 18. 3 times 6 is 18.'},
        choose('Kim has 5 shells. Lee has 4 times as many. How many shells does Lee have?', nums(['20', '9', '1']), 0, '4 × 5 = 20 shells.')]
    ], [{q: '6 × ? = 30. What is the missing number?', options: ['5', '24', '36'], answer: 0}, {q: 'The rule is add 3. An input of 7 gives…', options: ['10', '21'], answer: 0}],
    [['equation', 'a number sentence with an equal sign', '🟰'], ['unknown', 'a missing number we solve for', '❓'], ['strip diagram', 'a bar split into parts to show a problem', '📊'], ['input-output table', 'a table where one rule changes each input', '🔁']],
    {text: 'Adding when a story says “times as many.”', fix: '“Times as many” means multiply.'},
    'Draw it, write an equation, then solve and check.',
    'Make a number machine game with a grown-up. One person picks a secret rule; the other guesses it from outputs.'),

    'grade-3-math-lesson-5': deck('Shapes have attributes, and area counts square units.', 'I can identify and classify shapes, find areas, and divide shapes into equal-area parts.', [
      ['🔷', 'Quadrilaterals have four sides', 'Some quadrilaterals have special names because of their sides and angles.',
        {type: 'steps', steps: ['Square: 4 equal sides and 4 right angles', 'Rectangle: 4 right angles', 'Rhombus: 4 equal sides', 'Trapezoid: a pair of parallel sides'], result: 'A square is also a rectangle and a rhombus.'},
        select('Tap every name that fits a square.', [ok('rectangle', 'shape:rectangle'), ok('rhombus', 'shape:rhombus'), ok('quadrilateral'), o('triangle', 'shape:triangle'), o('hexagon', 'shape:hexagon')], 'A square is a rectangle, a rhombus and a quadrilateral.')],
      ['🧊', 'Solids have faces, edges, and vertices', 'We name solid figures by their faces, edges, and vertices.',
        {type: 'scene', items: [o('cube: 6 square faces', 'solid:cube'), o('cylinder: 2 circle bases', 'solid:cylinder'), o('cone: 1 circle base', 'solid:cone'), o('sphere: no flat faces', 'solid:sphere')], result: 'Faces and bases help us name each solid.'},
        choose('Which solid has 6 faces that are all squares?', [o('cube', 'solid:cube'), o('cylinder', 'solid:cylinder'), o('cone', 'solid:cone')], 0, 'A cube has 6 square faces.')],
      ['⬛', 'Area counts square units', 'Area is the number of unit squares that cover a flat shape.',
        {type: 'tiles', tiles: ['Row 1: ■■■■■', 'Row 2: ■■■■■', 'Row 3: ■■■■■'], result: '3 rows of 5 squares: area = 3 × 5 = 15 square units.'},
        choose('A rectangle is 6 units long and 4 units wide. What is its area?', [o('24 square units'), o('10 square units'), o('20 square units')], 0, '6 × 4 = 24 square units.')],
      ['✂️', 'Split a shape, then add the areas', 'Break an L-shape into rectangles. Find each area, then add them.',
        {type: 'steps', steps: ['Split the L-shape into two rectangles', 'Rectangle 1: 5 × 2 = 10', 'Rectangle 2: 3 × 3 = 9', 'Total: 10 + 9 = 19 square units'], result: 'The L-shape has an area of 19 square units.'},
        sequence('Put the steps for an L-shape in order.', [o('Split it into rectangles'), o('Find each area'), o('Add the areas')], 'Split, find, add!')],
      ['½', 'Equal parts can look different', 'Parts with equal area are equal parts, even when their shapes are different.',
        {type: 'tiles', tiles: ['Square cut down the middle: 2 rectangles', 'Same square cut corner to corner: 2 triangles', 'Each part = 1/2'], result: 'A rectangle half and a triangle half have the same area.'},
        choose('A square is cut into 4 parts with equal area. Each part is…', [o('1/4 of the square'), o('1/2 of the square'), o('4 squares')], 0, 'Four equal-area parts are fourths.')]
    ], [{q: 'Which shape always has 4 right angles?', options: ['rectangle', 'rhombus'], answer: 0}, {q: 'A rectangle is 3 units by 7 units. What is its area?', options: ['21 square units', '10 square units'], answer: 0}],
    [['quadrilateral', 'a shape with 4 sides', '🔷'], ['vertex', 'a corner where sides or edges meet', '📐'], ['area', 'the number of square units inside a shape', '⬛'], ['square unit', 'a square with 1-unit sides', '🟦']],
    {text: 'Adding the length and the width to find area.', fix: 'Area counts squares. Multiply the rows by the squares in each row.'},
    'Name shapes by sides and angles. Find area by counting rows of squares.',
    'Measure a tabletop with sticky notes as square units. Count the rows and multiply.'),

    'grade-3-math-lesson-6': deck('We choose the right tool and unit to measure.', 'I can measure fractional distances, perimeter, elapsed time, liquid capacity, and weight using the correct tools and units.', [
      ['📏', 'Perimeter is the distance around', 'Add the lengths of all the sides to find the perimeter.',
        {type: 'steps', steps: ['A rectangle is 6 cm by 2 cm', 'Add every side: 6 + 2 + 6 + 2', 'Perimeter = 16 cm'], result: 'The perimeter is 16 cm.'},
        choose('A square has sides of 5 inches. What is its perimeter?', [o('20 inches'), o('25 inches'), o('10 inches')], 0, '5 + 5 + 5 + 5 = 20 inches.')],
      ['🕒', 'Count on to find elapsed time', 'Jump to the next hour first. Then count the rest of the minutes.',
        {type: 'steps', steps: ['Start at 2:45', 'Add 15 minutes to reach 3:00', 'Add 20 minutes to reach 3:20', 'Total: 35 minutes'], result: 'From 2:45 to 3:20 is 35 minutes.'},
        choose('Lunch starts at 11:50 and lasts 25 minutes. When does it end?', nums(['12:15', '12:25', '11:75']), 0, '10 minutes to 12:00, then 15 more makes 12:15.')],
      ['🥛', 'Pick units for liquid and weight', 'Liters measure liquid. Pounds and grams measure how heavy something is.',
        {type: 'scene', items: [o('bathtub water: liters', '🛁'), o('spoon of medicine: milliliters', '🥄'), o('dog: pounds', '🐕'), o('paper clip: grams', '📎')], result: 'Big amounts use big units. Small amounts use small units.'},
        choose('Which unit fits the weight of a backpack?', [o('pounds'), o('liters'), o('inches')], 0, 'Weight is measured in pounds.')],
      ['📍', 'Fractions can name distances', 'A fraction can tell how far a point is from 0 on a number line.',
        {type: 'tiles', tiles: ['0', '1/3', '2/3', '1'], result: 'Two jumps of 1/3 from 0 land 2/3 of the way.'},
        choose('A path is split into 4 equal parts. You walk 3 parts. How far have you walked?', [o('3/4 of the path'), o('4/3 of the path'), o('1/4 of the path')], 0, '3 of 4 equal parts is 3/4.')]
    ], [{q: 'What is the perimeter of a rectangle 4 cm by 3 cm?', options: ['14 cm', '12 cm', '7 cm'], answer: 0}, {q: 'Which unit measures how much juice a jug holds?', options: ['liters', 'grams'], answer: 0}],
    [['perimeter', 'the distance around a shape', '📏'], ['elapsed time', 'how much time passes', '🕒'], ['capacity', 'how much liquid a container holds', '🥛'], ['weight', 'how heavy something is', '⚖️']],
    {text: 'Adding only two sides for the perimeter of a rectangle.', fix: 'A rectangle has four sides. Add all four.'},
    'Choose the tool, choose the unit, then measure.',
    'Time a chore with a clock. Write the start and end times, then find the elapsed time together.'),

    'grade-3-math-lesson-7': deck('Graphs and tables organize data so we can answer questions.', 'I can organize data into tables and graphs, read scaled intervals, and solve problems using information from data displays.', [
      ['📋', 'Frequency tables count data', 'A frequency table shows how many times each answer appears.',
        {type: 'chart', kind: 'tchart', rows: [['Soccer', 6], ['Tennis', 3], ['Swimming', 5]], result: 'Soccer was chosen 6 times.'},
        choose('Votes: cat, dog, dog, fish, dog. How many votes are for dog?', nums(['3', '2', '5']), 0, 'Dog appears 3 times.')],
      ['🖼️', 'Read the pictograph key first', 'In a pictograph, each picture may stand for more than one.',
        {type: 'chart', kind: 'picture', rows: [['Art', 3], ['Music', 2]], result: 'Key: each star = 2 votes. Art has 3 stars, so art has 6 votes.'},
        choose('Each star stands for 5 votes. A row has 4 stars. How many votes is that?', nums(['20', '9', '4']), 0, '5, 10, 15, 20: that is 20 votes.')],
      ['📊', 'Scaled bar graphs skip count', 'A scale can count by 2s, 5s, or 10s. Read where each bar ends.',
        {type: 'chart', kind: 'bar', rows: [['Red', 10], ['Blue', 15], ['Green', 5]], result: 'The scale counts by 5s: red 10, blue 15, green 5.'},
        choose('On a scale counting by 10s, a bar stops halfway between 10 and 20. What does it show?', nums(['15', '12', '20']), 0, 'Halfway between 10 and 20 is 15.')],
      ['🔵', 'Dot plots show one dot per value', 'A dot plot puts one dot above a number each time it appears.',
        {type: 'tiles', tiles: ['1 pet: ● ●', '2 pets: ● ● ●', '3 pets: ●'], result: 'Six students answered. Most have 2 pets.'},
        choose('Above the 5 on a dot plot there are 4 dots. How many times did 5 appear?', nums(['4', '5', '9']), 0, 'Each dot is one value, so 5 appeared 4 times.')]
    ], [{q: 'Each picture stands for 2 votes. 3 pictures show…', options: ['6 votes', '3 votes'], answer: 0}, {q: 'Which display uses one dot for each data value?', options: ['dot plot', 'bar graph'], answer: 0}],
    [['data', 'facts or numbers we collect', '📋'], ['frequency table', 'a table showing how often each answer appears', '🗂️'], ['scale', 'the numbers that mark a graph’s axis', '📏'], ['dot plot', 'a number line with a dot for each value', '🔵'], ['pictograph', 'a graph that uses pictures and a key', '🖼️']],
    {text: 'Counting the pictures but ignoring the key.', fix: 'Multiply the number of pictures by the value in the key.'},
    'Read the title, the labels, and the key before you answer.',
    'Survey your family about a favorite food. Make a frequency table and a bar graph together.'),

    'grade-3-math-lesson-8': deck('Smart money choices: earn, plan, save, borrow carefully, and give.', 'I can explain how people earn money, make smart spending choices, use credit responsibly, save for goals, and help others.', [
      ['💼', 'Work and skills earn income', 'People earn income by working. Skills they learn, called human capital, help them earn.',
        {type: 'steps', steps: ['Learn a skill', 'Do a job', 'Earn income'], result: 'Skills plus work lead to income.'},
        choose('A baker takes a class to learn new cake skills. This builds…', [o('human capital'), o('credit'), o('scarcity')], 0, 'New skills are human capital.')],
      ['📉', 'Scarcity can raise prices', 'When there is little of something and many people want it, the price may go up.',
        {type: 'scene', items: [o('only a few seats', '🎟️'), o('many fans want them', '👥'), o('price may go up', '📈')], result: 'Few items and many buyers can mean a higher price.'},
        choose('Only 3 kites are left, and 20 children want one. The price may…', [o('go up'), o('go down')], 0, 'Scarce items can cost more.')],
      ['💳', 'Credit costs extra', 'Credit means borrowing money now and paying it back later, often with interest.',
        {type: 'tiles', tiles: ['Borrow $20', '+ $2 interest', 'Repay $22'], result: 'Paying back $22 costs $2 more than borrowing.'},
        choose('You borrow $30 and pay $3 in interest. How much do you repay?', nums(['$33', '$30', '$27']), 0, '$30 + $3 = $33.')],
      ['🐷', 'Plan to spend, save, and give', 'A money plan sets aside money for needs, savings, and charitable giving.',
        {type: 'chart', kind: 'bar', rows: [['Spend', 6], ['Save', 3], ['Give', 1]], result: 'Out of $10: spend $6, save $3, and give $1.'},
        select('Tap every smart part of a money plan.', [ok('pay for needs first'), ok('save for a goal'), ok('give to help others'), o('borrow for every want')], 'Needs, saving and giving make a strong plan.')]
    ], [{q: 'Money earned from a job is called…', options: ['income', 'interest'], answer: 0}, {q: 'Which choice helps you reach a goal later?', options: ['saving some money each week', 'spending it all today'], answer: 0}],
    [['income', 'money earned from work', '💵'], ['human capital', 'skills and knowledge people use to work', '🧠'], ['scarcity', 'not enough of something for everyone who wants it', '📉'], ['credit', 'borrowing money to pay back later', '💳'], ['interest', 'the extra cost of borrowing money', '➕'], ['charitable giving', 'giving money to help others', '🤝']],
    {text: 'Thinking credit is free money.', fix: 'Borrowed money must be paid back, often with interest.'},
    'Earn, plan, save, and give. Borrow only with a plan to pay back.',
    'With a grown-up, plan how to split $10 into spend, save, and give. Talk about a goal to save for.')
  });
}());
