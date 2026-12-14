/* Key Points decks for Grade 5 Math Lessons 1–10 (Draft — Needs Review).
   Built from each lesson's objective and TEKS strand (lms/data/content.js, G5-Q1 … G5-Q10 and G5-W1 … G5-W10),
   which have no written key points yet. Each card teaches one idea with a visual model (place-value tiles,
   number lines, area models, fraction tiles, layers of cubes, coordinate steps, graphs, steps), then a short
   activity; the deck ends with a two-question check. Grade 5 decks (level g5) finish only after every card's
   activity and the check. Ungraded, no score. No quiz wording is reused. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var nums = function (list) { return list.map(function (n) { return o(String(n)); }); };
  var REVIEW = 'Grade 5 Math Key Points written from the lesson objective and TEKS strand; no prior key points existed. Needs academic review.';
  function deck(title, intro, points, check, vocabulary, mistake, remember, home) {
    return {level: 'g5', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: points.map(function (p) { return {icon: p[0], title: p[1], text: p[2], demo: p[3], tryIt: p[4]}; }),
      check: check, vocabulary: vocabulary, mistake: mistake, remember: remember, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-5-math-lesson-1': deck('Each decimal place is worth one tenth of the place to its left.', 'I can represent, compare, order, and round decimals through thousandths using place value, expanded notation, and number lines.', [
      ['🏰', 'Places after the decimal point', 'Tenths, hundredths, and thousandths get ten times smaller with each step to the right.',
        {type: 'tiles', tiles: ['1 one = 1', '1 tenth = 0.1', '1 hundredth = 0.01', '1 thousandth = 0.001'], result: 'Each place is one tenth of the place on its left.'},
        choose('In 6.248, which digit is in the thousandths place?', nums(['8', '4', '2']), 0, 'The third digit after the point, 8, is in the thousandths place.')],
      ['🧩', 'Expanded notation shows each value', 'Expanded notation adds up the value of every digit in the decimal.',
        {type: 'tiles', tiles: ['2', '+ 0.5', '+ 0.03', '+ 0.007'], result: '2 + 0.5 + 0.03 + 0.007 = 2.537.'},
        choose('Which decimal is 7 + 0.06 + 0.002?', nums(['7.062', '7.62', '7.602']), 0, 'There are no tenths, so a 0 holds the tenths place: 7.062.')],
      ['⚖️', 'Compare from the left', 'Line up the decimal points. Compare digits from the left until two are different.',
        {type: 'steps', steps: ['Line up 3.482 and 3.428', 'Ones: 3 and 3 are the same', 'Tenths: 4 and 4 are the same', 'Hundredths: 8 is more than 2', 'So 3.482 > 3.428'], result: '3.482 is greater than 3.428.'},
        sequence('Three snails crawled 0.36 m, 0.4 m, and 0.405 m. Tap the distances from shortest to longest.', [o('0.36'), o('0.4'), o('0.405')], 'You compared the tenths first, then the hundredths!')],
      ['🎯', 'Round to the nearer neighbor', 'Find the two neighbors. Look one place to the right to choose the nearer one.',
        {type: 'tiles', tiles: ['4.6', '4.63', '4.65 is halfway', '4.7'], result: '4.63 is less than halfway, so it rounds to 4.6.'},
        choose('A jar holds 9.574 liters. What is that to the closest hundredth of a liter?', nums(['9.57', '9.58', '9.6']), 0, 'The thousandths digit is 4, less than 5, so it stays 9.57.')]
    ], [{q: 'What is the 3 worth in 5.136?', options: ['3 hundredths', '3 tenths'], answer: 0}, {q: 'Which decimal is greater?', options: ['0.5', '0.48'], answer: 0}],
    [['tenth', 'one of 10 equal parts of a whole', '🔟'], ['hundredth', 'one of 100 equal parts of a whole', '💯'], ['thousandth', 'one of 1,000 equal parts of a whole', '🧊'], ['expanded notation', 'a number written as the sum of its digit values', '🧩']],
    {text: 'Thinking 0.45 is greater than 0.5 because 45 is greater than 5.', fix: 'Compare place by place. 0.5 has 5 tenths, but 0.45 has only 4 tenths.'},
    'Line up the decimal points. Compare and round from the left.',
    'Find two prices or race times with decimals. Tell a grown-up which is greater and why.'),

    'grade-5-math-lesson-2': deck('Break big numbers into parts to multiply and divide.', 'I can multiply three-digit numbers by two-digit numbers, divide whole numbers by two-digit divisors, estimate products and quotients, and interpret remainders.', [
      ['✖️', 'Partial products', 'Break the two-digit factor into tens and ones. Multiply each part, then add.',
        {type: 'steps', steps: ['213 × 24', '213 × 20 = 4,260', '213 × 4 = 852', '4,260 + 852 = 5,112'], result: '213 × 24 = 5,112.'},
        choose('Which two products add up to 142 × 23?', [o('142 × 20 and 142 × 3'), o('142 × 2 and 142 × 3'), o('100 × 23 and 42 × 3')], 0, 'Split 23 into 20 + 3 and multiply 142 by each part.')],
      ['🎯', 'Estimate first', 'Round each factor to a friendly number. The estimate shows whether an answer makes sense.',
        {type: 'tiles', tiles: ['489 is about 500', '31 is about 30', '500 × 30 = 15,000'], result: '489 × 31 should be close to 15,000.'},
        choose('About how much is 702 × 19?', nums(['14,000', '1,400', '140,000']), 0, '700 × 20 = 14,000.')],
      ['➗', 'Divide with multiples of the divisor', 'Use easy multiples of the divisor to build up to the dividend.',
        {type: 'steps', steps: ['1,248 ÷ 26', '26 × 40 = 1,040', '1,248 − 1,040 = 208', '26 × 8 = 208', '40 + 8 = 48'], result: '1,248 ÷ 26 = 48.'},
        choose('Which fact is a good first step for 1,600 ÷ 32?', nums(['32 × 50 = 1,600', '32 × 5 = 160', '32 × 500 = 16,000']), 0, '32 × 50 is exactly 1,600, so the quotient is 50.')],
      ['🚐', 'Make sense of remainders', 'A remainder can mean one more group, some left over, or nothing extra.',
        {type: 'tiles', tiles: ['130 riders ÷ 12 seats', '= 10 R10', '10 full vans', '+ 1 van for 10 riders', '= 11 vans'], result: '130 ÷ 12 = 10 R10, so 11 vans carry everyone.'},
        select('Tap every true sentence about a remainder.', [ok('It is less than the divisor'), ok('It can mean one more group is needed'), o('It is always thrown away'), o('It can be larger than the divisor')], 'A remainder is less than the divisor, and the story tells you what to do with it.')]
    ], [{q: 'Which is a good start for 34 × 26?', options: ['34 × 20 and 34 × 6', '34 + 26'], answer: 0}, {q: '78 students ride in vans that hold 10 each. How many vans are needed?', options: ['8', '7'], answer: 0}],
    [['product', 'the answer to a multiplication', '✖️'], ['quotient', 'the answer to a division', '➗'], ['divisor', 'the number you divide by', '🔢'], ['remainder', 'the amount left after making equal groups', '🧺'], ['estimate', 'a close answer found with friendly numbers', '🎯']],
    {text: 'Writing 213 × 2 instead of 213 × 20 for the tens part of 213 × 24.', fix: 'The 2 in 24 means 2 tens, so multiply by 20.'},
    'Break apart, multiply or divide each part, then check with an estimate.',
    'Estimate the cost of 12 items that cost $48 each. Then find the exact cost with a grown-up.'),

    'grade-5-math-lesson-3': deck('Decimal operations work like whole-number operations, with careful place value.', 'I can add, subtract, multiply, and divide decimals using place value, models, standard algorithms, and estimation.', [
      ['➕', 'Line up the decimal points', 'Line up the points to add or subtract. Then tenths sit under tenths.',
        {type: 'steps', steps: ['12.40 + 3.75', 'Hundredths: 0 + 5 = 5', 'Tenths: 4 + 7 = 11, regroup 1 one', 'Ones and tens: 12 + 3 + 1 = 16', 'Sum: 16.15'], result: '12.40 + 3.75 = 16.15.'},
        choose('What is 6.5 − 2.75?', nums(['3.75', '4.25', '3.85']), 0, 'Write 6.5 as 6.50, then subtract: 3.75.')],
      ['🟦', 'Area models show decimal products', 'A rectangle 0.3 by 0.6 covers 18 hundredths of a whole square.',
        {type: 'tiles', tiles: ['0.3 = 3 tenths', '0.6 = 6 tenths', '3 × 6 = 18 small squares', 'each small square = 0.01', '0.3 × 0.6 = 0.18'], result: 'Tenths times tenths makes hundredths: 0.18.'},
        choose('What is 0.4 × 0.7?', nums(['0.28', '2.8', '0.028']), 0, '4 × 7 = 28, and tenths times tenths gives hundredths: 0.28.')],
      ['📍', 'Place the decimal point', 'Multiply as whole numbers. Then count the decimal places in both factors.',
        {type: 'steps', steps: ['1.6 × 2.3', '16 × 23 = 368', '1 place + 1 place = 2 places', '1.6 × 2.3 = 3.68'], result: '1.6 × 2.3 = 3.68, close to the estimate 2 × 2 = 4.'},
        choose('Estimate to check: 4.9 × 3.1 is about…', nums(['15', '1.5', '150']), 0, '5 × 3 = 15, so the product is near 15.')],
      ['➗', 'Divide by sharing each place', 'Share the ones, then the tenths, then the hundredths. Keep the decimal point lined up.',
        {type: 'steps', steps: ['8.46 ÷ 3', '8 ones ÷ 3 = 2 ones, 2 ones left', '24 tenths ÷ 3 = 8 tenths', '6 hundredths ÷ 3 = 2 hundredths', 'Quotient: 2.82'], result: '8.46 ÷ 3 = 2.82.'},
        choose('A 4.8-meter rope is cut into 6 equal pieces. How long is each piece?', nums(['0.8 m', '8 m', '0.08 m']), 0, '48 tenths ÷ 6 = 8 tenths, which is 0.8 meter.')]
    ], [{q: 'What is 0.5 × 0.3?', options: ['0.15', '1.5'], answer: 0}, {q: 'Which is a good estimate for 19.8 ÷ 4?', options: ['about 5', 'about 50'], answer: 0}],
    [['decimal point', 'the dot between the ones and the tenths', '📍'], ['regroup', 'trade 10 of one place for 1 of the next place', '🔁'], ['area model', 'a rectangle that shows a product', '🟦'], ['estimate', 'a close answer found with friendly numbers', '🎯']],
    {text: 'Lining up 4.5 + 1.25 by the right edge, like whole numbers.', fix: 'Line up the decimal points: 4.50 + 1.25 = 5.75.'},
    'Line up points to add and subtract. Count places to multiply. Estimate to check.',
    'Add two store prices with a grown-up. Estimate first, then find the exact total.'),

    'grade-5-math-lesson-4': deck('Use same-size parts to add and subtract fractions; use groups and sharing to multiply and divide.', 'I can add and subtract fractions with unlike denominators, multiply whole numbers by fractions, and divide whole numbers and unit fractions.', [
      ['🧩', 'Rename to a common denominator', 'Fractions need same-size parts before you add or subtract them.',
        {type: 'tiles', tiles: ['1/4 = 3/12', '1/3 = 4/12', '3/12 + 4/12 = 7/12'], result: '1/4 + 1/3 = 7/12.'},
        choose('Which common denominator works for 2/3 + 1/5?', nums(['15', '8', '5']), 0, 'Both 3 and 5 divide 15 evenly.')],
      ['🔁', 'Mixed numbers and regrouping', 'Add or subtract the wholes and the parts. Regroup a whole when the parts run out.',
        {type: 'steps', steps: ['4 1/5 − 1 3/5', 'Not enough fifths to subtract', 'Regroup: 4 1/5 = 3 6/5', '3 6/5 − 1 3/5 = 2 3/5'], result: '4 1/5 − 1 3/5 = 2 3/5.'},
        choose('What is 2 1/3 + 1 1/3?', nums(['3 2/3', '3 1/3', '3 2/6']), 0, 'Add the wholes to get 3, and the thirds to get 2/3.')],
      ['✖️', 'A whole number times a fraction', 'Multiplying by a whole number makes equal groups of the fraction.',
        {type: 'tiles', tiles: ['2/5', '2/5', '2/5', '= 6/5', '= 1 1/5'], result: '3 × 2/5 = 6/5 = 1 1/5.'},
        choose('What is 4 × 3/10?', nums(['12/10', '7/10', '12/40']), 0, 'Four groups of 3 tenths is 12 tenths.')],
      ['🍕', 'Divide with unit fractions', 'Dividing by a unit fraction counts pieces. Dividing a unit fraction by a whole number shares it.',
        {type: 'steps', steps: ['3 ÷ 1/2: count the halves in 3 wholes', '3 wholes hold 6 halves', '1/2 ÷ 3: share one half among 3', 'Each share is 1/6 of the whole'], result: '3 ÷ 1/2 = 6 and 1/2 ÷ 3 = 1/6.'},
        choose('How many 1/3-cup scoops are in 2 cups?', nums(['6', '5', '2/3']), 0, 'Each cup has 3 thirds, so 2 cups have 6 thirds.')]
    ], [{q: 'Which is equal to 1/2 + 1/4?', options: ['3/4', '2/6'], answer: 0}, {q: 'What is 1/4 ÷ 2?', options: ['1/8', '1/2'], answer: 0}],
    [['common denominator', 'a denominator shared by two fractions', '🧩'], ['mixed number', 'a whole number and a fraction together', '🔁'], ['unit fraction', 'a fraction with 1 on top, like 1/6', '1️⃣'], ['equivalent fractions', 'fractions that name the same amount', '🟰']],
    {text: 'Adding tops and bottoms: 2/5 + 1/2 = 3/7.', fix: 'Rename to tenths first: 4/10 + 5/10 = 9/10.'},
    'Same-size parts to add and subtract. Equal groups to multiply. Pieces or shares to divide.',
    'Use measuring cups with a grown-up. How many 1/4 cups fill 2 cups?'),

    'grade-5-math-lesson-5': deck('Factors, grouping symbols, and rules help us solve equations and describe patterns.', 'I can identify prime and composite numbers, use the order of operations, write numerical expressions, solve equations, and find number pattern rules.', [
      ['🔢', 'Prime or composite', 'A prime number has exactly two factors. A composite number has more than two.',
        {type: 'tiles', tiles: ['13: 1 × 13 → prime', '15: 1 × 15 and 3 × 5 → composite', '1: only one factor → neither'], result: '13 is prime, 15 is composite, and 1 is neither.'},
        select('Tap every prime number.', [ok('17'), ok('23'), o('21'), o('25')], '17 and 23 each have exactly two factors.')],
      ['🧠', 'Grouping symbols come first', 'Work inside parentheses, then brackets. Then multiply or divide, then add or subtract.',
        {type: 'steps', steps: ['40 − [3 × (2 + 4)]', 'Parentheses: 2 + 4 = 6', 'Brackets: 3 × 6 = 18', 'Subtract: 40 − 18 = 22'], result: '40 − [3 × (2 + 4)] = 22.'},
        sequence('Tap the steps for 2 × (9 − 4) + 1 in order.', [o('9 − 4 = 5'), o('2 × 5 = 10'), o('10 + 1 = 11')], 'Parentheses first, then multiply, then add.')],
      ['⚖️', 'Solve with a letter for the unknown', 'A letter stands for an unknown number. Undo the operations in reverse order to find it.',
        {type: 'steps', steps: ['3 × n + 5 = 26', 'Undo + 5: 26 − 5 = 21', 'Undo × 3: 21 ÷ 3 = 7', 'Check: 3 × 7 + 5 = 26'], result: 'n = 7 makes the equation true.'},
        choose('If 2 × n − 4 = 10, what number is n?', nums(['7', '3', '12']), 0, '10 + 4 = 14, and 14 ÷ 2 = 7.')],
      ['🤖', 'Additive and multiplicative patterns', 'An additive rule adds the same amount. A multiplicative rule multiplies by the same number.',
        {type: 'chart', kind: 'tchart', rows: [['x is 1, y is', 5], ['x is 2, y is', 10], ['x is 3, y is', 15]], result: 'Each y is 5 times x, so the rule y = 5 × x is multiplicative.'},
        choose('Which rule makes 3, 7, 11, 15?', [o('add 4'), o('multiply by 4'), o('add 3')], 0, 'Each number is 4 more than the one before.')]
    ], [{q: 'Is 9 prime or composite?', options: ['composite', 'prime'], answer: 0}, {q: 'What is 2 × (3 + 4)?', options: ['14', '10'], answer: 0}],
    [['prime number', 'a number with exactly two factors, 1 and itself', '🔢'], ['composite number', 'a number with more than two factors', '🧱'], ['factor', 'a number that multiplies to make another number', '✖️'], ['parentheses and brackets', 'symbols that show which part to do first', '🧠'], ['variable', 'a letter that stands for an unknown number', '❓']],
    {text: 'Working left to right in 20 − 2 × 5 to get 90.', fix: 'Multiply before subtracting: 2 × 5 = 10, so 20 − 10 = 10.'},
    'Group first, then multiply or divide, then add or subtract. Undo steps to solve.',
    'Make a pattern using a rule like add 4 or multiply by 2. Ask a grown-up to find your rule.'),

    'grade-5-math-lesson-6': deck('Volume counts the unit cubes that fill a solid.', 'I can calculate the volume of rectangular prisms using unit cubes and formulas, find missing dimensions, and distinguish area, perimeter, and volume.', [
      ['🧊', 'A unit cube is one cubic unit', 'Volume is the number of unit cubes that fill a solid with no gaps or overlaps.',
        {type: 'tiles', tiles: ['1 unit cube', '= 1 cubic unit', '12 unit cubes', '= 12 cubic units'], result: 'A solid filled by 12 unit cubes has a volume of 12 cubic units.'},
        choose('A box is filled by 20 unit cubes with no gaps. What is its volume?', nums(['20 cubic units', '20 square units', '20 units']), 0, 'Volume is measured in cubic units.')],
      ['🧱', 'Layers times cubes in a layer', 'Find the cubes in one layer, the base. Multiply by the number of layers.',
        {type: 'steps', steps: ['One layer: 3 rows of 5 = 15 cubes', 'The prism is 4 layers tall', '15 × 4 = 60 cubes'], result: 'The volume is 60 cubic units.'},
        choose('A prism has a base of 2 rows of 6 cubes and is 3 layers tall. What is its volume?', nums(['36 cubic units', '11 cubic units', '12 cubic units']), 0, '2 × 6 = 12 cubes in a layer, and 12 × 3 = 36.')],
      ['📐', 'Volume formulas', 'Use V = l × w × h, or V = B × h, where B is the base area.',
        {type: 'tiles', tiles: ['l = 5', 'w = 2', 'h = 4', 'B = 5 × 2 = 10', 'V = 10 × 4 = 40'], result: 'V = 40 cubic units.'},
        choose('A box has a base area of 30 square cm and a height of 2 cm. What is V?', nums(['60 cubic cm', '32 cubic cm', '15 cubic cm']), 0, 'V = B × h = 30 × 2 = 60.')],
      ['🧭', 'Area, perimeter, or volume?', 'Perimeter measures around. Area covers a flat surface. Volume fills a solid.',
        {type: 'chart', kind: 'tchart', rows: [['Perimeter of a 6 by 4 base, in units', 20], ['Area of the base, in square units', 24], ['Volume 2 units tall, in cubic units', 48]], result: 'One box: perimeter 20 units, base area 24 square units, volume 48 cubic units.'},
        select('Tap every job that needs volume.', [ok('filling a fish tank with water'), ok('packing cubes into a box'), o('putting a fence around a yard'), o('covering a floor with tiles')], 'Filling and packing measure the space inside a solid.')]
    ], [{q: 'Volume is measured in…', options: ['cubic units', 'square units'], answer: 0}, {q: 'A prism is 2 by 3 by 5 units. What is its volume?', options: ['30 cubic units', '10 cubic units'], answer: 0}],
    [['volume', 'the space inside a solid, in cubic units', '🧊'], ['unit cube', 'a cube with sides 1 unit long', '🎲'], ['base area', 'the area of the bottom layer of a prism', '🟫'], ['layer', 'one level of cubes in a prism', '🧱'], ['perimeter', 'the distance around a flat shape', '📏']],
    {text: 'Adding the length, width, and height to find volume.', fix: 'Multiply them: a 2 by 3 by 4 prism has 2 × 3 × 4 = 24 cubic units.'},
    'Count the cubes in one layer, then multiply by the number of layers.',
    'Find a box at home. Estimate how many sugar cubes or dice would fill it.'),

    'grade-5-math-lesson-7': deck('Shapes belong to families, and smaller families fit inside bigger ones.', 'I can classify triangles and quadrilaterals by their attributes and explain how geometric shapes belong to larger and smaller groups.', [
      ['🌳', 'The quadrilateral family tree', 'Each smaller family keeps every rule of the bigger family above it and adds one more.',
        {type: 'steps', steps: ['Quadrilateral: 4 sides', 'Parallelogram: 2 pairs of parallel sides', 'Rectangle: also 4 right angles', 'Rhombus: also 4 equal sides', 'Square: both 4 right angles and 4 equal sides'], result: 'A square has every property in the tree.'},
        choose('Which family does every rhombus belong to?', [o('parallelograms'), o('rectangles'), o('squares')], 0, 'A rhombus has two pairs of parallel sides, so it is a parallelogram.')],
      ['🔺', 'Triangles by sides', 'Equilateral has 3 equal sides, isosceles has at least 2, and scalene has none.',
        {type: 'tiles', tiles: ['sides 5, 5, 5 → equilateral', 'sides 5, 5, 8 → isosceles', 'sides 4, 6, 7 → scalene'], result: 'Count the equal side lengths to name the triangle.'},
        choose('A triangle has sides of 3 in, 8 in, and 8 in. Which name fits?', [o('isosceles'), o('scalene'), o('equilateral')], 0, 'Two sides are 8 inches, so it is isosceles.')],
      ['📐', 'Triangles by angles', 'Acute has 3 angles under 90°. Right has one 90° angle. Obtuse has one angle over 90°.',
        {type: 'tiles', tiles: ['60°, 60°, 60° → acute', '30°, 60°, 90° → right', '120°, 30°, 30° → obtuse'], result: 'The largest angle names the triangle.'},
        choose('Angles of 25°, 45°, and 110° make which triangle?', [o('obtuse'), o('right'), o('acute')], 0, '110° is more than 90°, so it is obtuse.')],
      ['🧩', 'Always, sometimes, or never', 'A family statement is always true only if every member of the family fits.',
        {type: 'steps', steps: ['A square is a rectangle: always', 'A rectangle is a square: sometimes', 'A triangle is a quadrilateral: never'], result: 'Check every member before you say always.'},
        select('Tap each sentence that fits every member of the family.', [ok('Rectangles are parallelograms'), ok('Squares are rhombuses'), o('Rhombuses are squares'), o('Parallelograms are rectangles')], 'Smaller families always fit inside bigger ones, not the other way.')]
    ], [{q: 'A shape has 4 equal sides and no right angles. It is a…', options: ['rhombus', 'rectangle'], answer: 0}, {q: 'Is every rectangle a square?', options: ['no', 'yes'], answer: 0}],
    [['parallel', 'lines that never meet', '🛤️'], ['right angle', 'a square corner of 90 degrees', '📐'], ['parallelogram', 'a quadrilateral with 2 pairs of parallel sides', '▱'], ['rhombus', 'a parallelogram with 4 equal sides', '🔷'], ['isosceles', 'a triangle with at least 2 equal sides', '🔺'], ['scalene', 'a triangle with no equal sides', '📏']],
    {text: 'Saying a square is not a rectangle because it looks different.', fix: 'A square has 4 right angles, so it meets the rectangle rule.'},
    'Name a shape by its properties. Smaller families fit inside bigger ones.',
    'Find shapes at home, like tiles or windows. Name every family each shape belongs to.'),

    'grade-5-math-lesson-8': deck('Convert units within one system, and graph ordered pairs on a coordinate grid.', 'I can convert measurements within the same system, graph ordered pairs in the first quadrant, and use input-output patterns to find coordinates.', [
      ['📏', 'Convert within a system', 'To change to a smaller unit, multiply. To change to a larger unit, divide.',
        {type: 'tiles', tiles: ['1 m = 100 cm', '1 kg = 1,000 g', '1 L = 1,000 mL', '1 yd = 3 ft', '1 mi = 5,280 ft'], result: 'Smaller units need more of them, so multiply.'},
        choose('How many centimeters are in 4.2 meters?', nums(['420', '42', '4,200']), 0, '4.2 × 100 = 420 centimeters.')],
      ['🗺️', 'Parts of the coordinate plane', 'The x-axis and y-axis are number lines that meet at the origin, (0, 0).',
        {type: 'steps', steps: ['Start at the origin (0, 0)', 'Move right along the x-axis', 'Move up, parallel to the y-axis', 'Mark the point'], result: 'Every point is found right first, then up.'},
        sequence('Tap the steps to graph (3, 5) in order.', [o('Start at (0, 0)'), o('Move 3 right'), o('Move 5 up'), o('Mark the point')], 'Right 3, then up 5.')],
      ['📍', 'Read an ordered pair', 'In (x, y), x tells how far right and y tells how far up.',
        {type: 'numberline', from: 0, to: 8, start: 0, step: 1, count: 6, result: 'Six jumps right along the x-axis reach x = 6.'},
        choose('A bird lands 2 squares right and 7 squares up from (0, 0). Name its point.', nums(['(2, 7)', '(7, 2)', '(2, 0)']), 0, 'x comes first: (2, 7).')],
      ['📈', 'Graph a rule from a table', 'Each input and its output make an ordered pair. Graph the pairs to see the pattern.',
        {type: 'chart', kind: 'tchart', rows: [['x is 1, y is', 4], ['x is 2, y is', 8], ['x is 3, y is', 12]], result: 'The rule y = 4 × x makes (1, 4), (2, 8), and (3, 12).'},
        choose('The rule is y = x + 2. Which pair belongs on the graph?', nums(['(3, 5)', '(5, 3)', '(3, 6)']), 0, '3 + 2 = 5, so the pair is (3, 5).')]
    ], [{q: 'How many grams are in 3 kilograms?', options: ['3,000', '300'], answer: 0}, {q: 'In (6, 1), how far up do you move?', options: ['1', '6'], answer: 0}],
    [['convert', 'change a measurement to a different unit', '🔁'], ['origin', 'the point (0, 0) where the axes meet', '🎯'], ['x-axis', 'the number line that goes across', '↔️'], ['y-axis', 'the number line that goes up', '↕️'], ['ordered pair', 'two numbers (x, y) that name a point', '📍']],
    {text: 'Graphing (2, 5) by moving up 2 and right 5.', fix: 'Move right first for x, then up for y.'},
    'Multiply to change to smaller units. Go right for x, then up for y.',
    'Draw a grid map of your room with a grown-up. Name the ordered pair for your bed.'),

    'grade-5-math-lesson-9': deck('Choose a data display that fits the data, then use it to answer questions.', 'I can organize and interpret data using frequency tables, dot plots, stem-and-leaf plots, and scatterplots, and solve one-step and two-step data problems.', [
      ['📋', 'Frequency tables and bar graphs', 'Categories go in a frequency table or bar graph, with a count for each one.',
        {type: 'chart', kind: 'bar', rows: [['Soccer', 8], ['Swimming', 5], ['Track', 6]], result: '19 students answered: soccer 8, swimming 5, track 6.'},
        choose('How many more students chose soccer than swimming?', nums(['3', '13', '5']), 0, '8 − 5 = 3.')],
      ['⚫', 'Dot plots for measurements', 'A dot plot stacks one dot for each measurement, even fractions or decimals.',
        {type: 'chart', kind: 'picture', rows: [['0.5 hour', 2], ['1 hour', 4], ['1.5 hours', 3]], result: '9 practices: two of 0.5 hour, four of 1 hour, and three of 1.5 hours.'},
        choose('How many practices lasted 1 hour or more?', nums(['7', '4', '9']), 0, '4 + 3 = 7 practices.')],
      ['🍃', 'Stem-and-leaf plots', 'A stem shows the first digit or digits. Each leaf shows the last digit.',
        {type: 'tiles', tiles: ['stem 4, leaves 2 and 7', '→ 42 and 47', 'stem 5, leaves 0 and 3', '→ 50 and 53'], result: 'The data are 42, 47, 50, and 53.'},
        choose('With tens as stems and ones as leaves, stem 6 with leaf 8 shows which number?', nums(['68', '86', '14']), 0, 'The stem is the tens digit and the leaf is the ones digit, so 68.')],
      ['📍', 'Scatterplots show paired data', 'Each point pairs two numbers, like hours practiced and points scored.',
        {type: 'chart', kind: 'tchart', rows: [['1 hour practiced, points', 4], ['2 hours practiced, points', 6], ['3 hours practiced, points', 8]], result: 'Points go up by 2 for each extra hour of practice.'},
        choose('Pairs (1, 3), (2, 5), and (3, 7) follow which pattern?', [o('y goes up by 2'), o('y goes up by 3'), o('y stays the same')], 0, '3, 5, 7: each y is 2 more.')]
    ], [{q: 'Which display stacks a dot for each value?', options: ['dot plot', 'scatterplot'], answer: 0}, {q: 'Which display shows paired data?', options: ['scatterplot', 'frequency table'], answer: 0}],
    [['frequency table', 'a table that counts each category', '📋'], ['dot plot', 'dots stacked above a number line, one per value', '⚫'], ['stem-and-leaf plot', 'a display that splits each number into a stem and a leaf', '🍃'], ['scatterplot', 'points that show pairs of numbers', '📍'], ['data', 'facts or numbers collected to answer a question', '📊']],
    {text: 'Adding the numbers under a dot plot instead of counting the dots.', fix: 'Each dot is one data value. Count the dots to find how many.'},
    'Categories: table or bar graph. Measurements: dot plot or stem-and-leaf plot. Pairs: scatterplot.',
    'Ask 8 family members or friends a question. Make a frequency table of their answers.'),

    'grade-5-math-lesson-10': deck('Smart money choices start with knowing income, taxes, payments, records, and budgets.', 'I can identify types of taxes, calculate gross and net income, compare payment methods, create balanced budgets, and use financial records to make smart decisions.', [
      ['🧾', 'Four kinds of taxes', 'Income and payroll taxes come from pay. Sales tax adds to prices. Property tax is on what people own.',
        {type: 'tiles', tiles: ['income tax: on earnings', 'payroll tax: from wages', 'sales tax: on purchases', 'property tax: on homes and land'], result: 'Each tax is paid at a different time.'},
        choose('A family pays a tax each year on the value of its house. Which tax is it?', [o('property tax'), o('sales tax'), o('payroll tax')], 0, 'A tax on the value of a home is property tax.')],
      ['💵', 'Gross and net income', 'Gross income is pay before deductions. Net income is what is left after them.',
        {type: 'steps', steps: ['Gross pay: $600', 'Deductions: − $90', 'Net pay: $510'], result: '$600 − $90 = $510 net pay.'},
        choose('Gross pay is $400 and deductions are $60. How much is net pay?', nums(['$340', '$460', '$60']), 0, '$400 − $60 = $340.')],
      ['💳', 'Ways to pay', 'Cash, checks, debit cards, and credit cards each have advantages and disadvantages.',
        {type: 'tiles', tiles: ['Debit card: uses money in your account', 'Credit card: borrowed, paid back later', 'Check: a written order to your bank', 'Cash: paid right away'], result: 'Credit can cost extra if it is not paid back on time.'},
        select('Tap every true sentence.', [ok('A debit card spends money already in an account'), ok('Credit card money must be paid back'), o('A credit card is free money'), o('A check is paid with coins')], 'Debit spends your own money. Credit borrows money.')],
      ['📒', 'Records and a balanced budget', 'Receipts and statements track spending. A balanced budget spends and saves no more than the income.',
        {type: 'chart', kind: 'bar', rows: [['Income', 900], ['Expenses', 750], ['Saving', 150]], result: '$750 + $150 = $900, so the budget is balanced.'},
        choose('Income is $500. Planned spending is $560. Which action balances the budget?', [o('spend $60 less'), o('buy one more thing'), o('stop keeping receipts')], 0, 'Spending $60 less makes spending equal the income.')]
    ], [{q: 'Pay before deductions is called…', options: ['gross income', 'net income'], answer: 0}, {q: 'Which card takes money straight from a bank account?', options: ['debit card', 'credit card'], answer: 0}],
    [['gross income', 'pay before taxes and deductions', '💵'], ['net income', 'pay after taxes and deductions', '👛'], ['deduction', 'money taken out of pay', '➖'], ['sales tax', 'tax added to the price of things you buy', '🧾'], ['budget', 'a plan for spending and saving income', '📒'], ['financial records', 'receipts and statements that track money', '🗂️']],
    {text: 'Using gross pay to plan a budget.', fix: 'Plan with net pay, the money you actually take home.'},
    'Know your net income, pay wisely, keep records, and spend no more than you earn.',
    'Look at a store receipt with a grown-up. Find the sales tax and the total.')
  });
}());
