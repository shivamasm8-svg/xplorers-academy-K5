/* Key Points decks for Grade 4 Math Lessons 1–9 (Draft — Needs Review).
   Built from each lesson's objective and TEKS strand (lms/data/content.js, G4-Q1 … G4-Q9), which have no
   written key points yet. Each card teaches one idea with a visual model (place-value tiles, number lines,
   fraction tiles, area-model tiles, steps, tables and graphs), then a short activity; the deck ends with a
   two-question check. Grade 4 decks (level g4) finish only after every card's activity and the check.
   Ungraded, no score. No quiz wording is reused. */
(function () {
  var o = function (label, pic) { return {label: label, pic: pic || ''}; };
  var ok = function (label, pic) { return {label: label, pic: pic || '', ok: true}; };
  var choose = function (prompt, options, answer, done) { return {type: 'choose', prompt: prompt, options: options, answer: answer, done: done}; };
  var select = function (prompt, options, done) { return {type: 'select', prompt: prompt, options: options, done: done}; };
  var sequence = function (prompt, steps, done) { return {type: 'sequence', prompt: prompt, steps: steps, done: done}; };
  var nums = function (list) { return list.map(function (n) { return o(String(n)); }); };
  var REVIEW = 'Grade 4 Math Key Points written from the lesson objective and TEKS strand; no prior key points existed. Needs academic review.';
  function deck(title, intro, points, check, vocabulary, mistake, remember, home) {
    return {level: 'g4', requireTry: true, status: 'Draft — Needs Review', review: REVIEW, bigIdea: title, intro: intro,
      points: points.map(function (p) { return {icon: p[0], title: p[1], text: p[2], demo: p[3], tryIt: p[4]}; }),
      check: check, vocabulary: vocabulary, mistake: mistake, remember: remember, home: home};
  }
  window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
    'grade-4-math-lesson-1': deck('Place value names every digit, from billions down to hundredths.', 'I can read, write, compare, order, and round whole numbers up to one billion and decimals to the hundredths place.', [
      ['🏰', 'Each place is worth ten times the place to its right', 'Moving one place to the left makes a digit worth ten times as much.',
        {type: 'tiles', tiles: ['4 hundredths = 0.04', '4 tenths = 0.4', '4 ones = 4', '4 tens = 40'], result: '0.4 is ten times 0.04, and 4 is ten times 0.4.'},
        choose('In 3,509,214, what is the 5 worth?', nums(['500,000', '50,000', '5,000,000']), 0, 'The 5 is in the hundred thousands place, so it is worth 500,000.')],
      ['🧩', 'Expanded notation shows each digit’s value', 'Write each digit as its value. Then join the values with plus signs.',
        {type: 'tiles', tiles: ['20,000,000', '+ 700,000', '+ 3,000', '+ 50', '+ 1'], result: '20,000,000 + 700,000 + 3,000 + 50 + 1 = 20,703,051.'},
        choose('Which number is 6 + 0.4 + 0.02?', nums(['6.42', '6.24', '64.2']), 0, '6 ones, 4 tenths and 2 hundredths make 6.42.')],
      ['💯', 'Decimals and fractions name the same amount', 'Tenths and hundredths can be written as decimals or as fractions.',
        {type: 'tiles', tiles: ['0.3 = 3/10', '0.30 = 30/100', '0.07 = 7/100'], result: '3 tenths and 30 hundredths are the same amount.'},
        choose('Which decimal names 45/100?', nums(['0.45', '4.5', '0.045']), 0, '45 hundredths is written 0.45.')],
      ['⚖️', 'Compare decimals place by place', 'Give the decimals the same number of places. Then compare from the left.',
        {type: 'steps', steps: ['Compare 0.7 and 0.68', 'Write 0.7 as 0.70', 'Tenths: 7 is more than 6', 'So 0.70 > 0.68'], result: '0.7 is greater than 0.68.'},
        sequence('Tap these decimals from least to greatest.', [o('0.29'), o('0.4'), o('0.52')], 'You compared the tenths first!')],
      ['🎯', 'Round to the closer benchmark', 'Find the two benchmark numbers around a number. Then choose the closer one.',
        {type: 'numberline', from: 30, to: 40, start: 30, step: 1, count: 6, result: 'Each mark is one thousand. 36 thousand is closer to 40 thousand than to 30 thousand.'},
        choose('Round 2,481,600 to the nearest million.', nums(['2,000,000', '3,000,000', '2,500,000']), 0, '481,600 is less than halfway to the next million, so it rounds down.')]
    ], [{q: 'What is the 8 worth in 2.83?', options: ['8 tenths', '8 hundredths', '8 ones'], answer: 0}, {q: 'Which is greater?', options: ['0.5', '0.45'], answer: 0}],
    [['place value', 'what a digit is worth because of its place', '🏰'], ['expanded notation', 'a number written as a sum of its digits’ values', '🧩'], ['tenth', 'one of 10 equal parts of a whole: 0.1', '🔟'], ['hundredth', 'one of 100 equal parts of a whole: 0.01', '💯'], ['benchmark', 'a friendly number used to compare or round', '🎯']],
    {text: 'Thinking 0.45 is greater than 0.5 because 45 is more than 5.', fix: 'Write 0.5 as 0.50. Fifty hundredths is more than 45 hundredths.'},
    'Line up the places. Compare and round from the left.',
    'Find prices on a receipt. Read one aloud in dollars and cents, then as a decimal.'),

    'grade-4-math-lesson-2': deck('Fractions can be broken apart, renamed, compared, added, and subtracted.', 'I can decompose fractions, find equivalent fractions, compare fractions, add and subtract fractions, and show fractions on number lines.', [
      ['🧩', 'Break a fraction into parts', 'A fraction can be split into a sum of fractions with the same denominator.',
        {type: 'tiles', tiles: ['1/6', '1/6', '1/6', '1/6'], result: '4/6 = 1/6 + 1/6 + 1/6 + 1/6, and also 4/6 = 1/6 + 3/6.'},
        choose('Which addition sentence makes 3/5?', nums(['1/5 + 2/5', '1/5 + 1/5', '2/5 + 2/5']), 0, '1 fifth plus 2 fifths is 3 fifths.')],
      ['🟰', 'Equivalent fractions cover the same amount', 'Multiply the top and the bottom by the same number to rename a fraction.',
        {type: 'tiles', tiles: ['1/4', '=', '2/8', '=', '3/12'], result: 'One fourth covers the same space as 2 eighths and 3 twelfths.'},
        select('Tap every fraction that names the same amount as 2/5.', [ok('4/10'), ok('6/15'), o('2/10'), o('5/2')], '4/10 and 6/15 both match 2/5.')],
      ['⚖️', 'Compare with a common denominator or a benchmark', 'Rename both fractions with one denominator, or compare each with 1/2.',
        {type: 'steps', steps: ['Compare 2/3 and 5/8', 'Rename: 2/3 = 16/24 and 5/8 = 15/24', '16 twenty-fourths is more than 15', 'So 2/3 > 5/8'], result: '2/3 is greater than 5/8.'},
        choose('Which is greater: 3/8 or 3/5?', [o('3/8'), o('3/5'), o('They are equal')], 1, 'Fifths are bigger pieces than eighths, so 3/5 is greater.')],
      ['➕', 'Add and subtract like units', 'When denominators match, add or subtract the numerators. The denominator stays the same.',
        {type: 'numberline', from: 0, to: 8, start: 2, step: 1, count: 3, result: 'Each mark is one eighth. Start at 2/8 and jump 3 eighths to land on 5/8.'},
        choose('What is 7/10 − 4/10?', nums(['3/10', '3/0', '11/10']), 0, '7 tenths take away 4 tenths leaves 3 tenths.')],
      ['📏', 'Fractions greater than one', 'Past 1 on a number line, a fraction can also be written as a mixed number.',
        {type: 'numberline', from: 0, to: 6, start: 0, step: 1, count: 5, result: 'Each mark is one third. Five jumps of 1/3 land on 5/3, which is 1 2/3.'},
        choose('Which mixed number names 9/4?', nums(['2 1/4', '1 9/4', '4 1/2']), 0, '8 fourths make 2 wholes, with 1 fourth left: 2 1/4.')]
    ], [{q: 'Which fraction names the same amount as 1/2?', options: ['3/6', '3/5'], answer: 0}, {q: 'What is 2/9 + 5/9?', options: ['7/9', '7/18', '3/9'], answer: 0}],
    [['numerator', 'the top number: how many parts we count', '⬆️'], ['denominator', 'the bottom number: how many equal parts make a whole', '⬇️'], ['equivalent fractions', 'fractions that name the same amount', '🟰'], ['mixed number', 'a whole number and a fraction together, like 1 2/3', '➕'], ['benchmark fraction', 'a friendly fraction such as 1/2 used to compare', '🎯']],
    {text: 'Adding the denominators: 2/8 + 3/8 = 5/16.', fix: 'The parts stay eighths. Add only the numerators: 5/8.'},
    'Same-size parts first. Then compare, add, or subtract.',
    'Fold a paper circle into eighths. Show a grown-up that 4/8 covers the same space as 1/2.'),

    'grade-4-math-lesson-3': deck('Place-value strategies help us add, subtract, multiply, and divide.', 'I can add, subtract, multiply, divide, estimate answers, and solve multi-step problems with whole numbers and decimals.', [
      ['➕', 'Line up places to add and subtract', 'Line up the places and the decimal points. Regroup when a place goes past nine.',
        {type: 'steps', steps: ['Add 5,348 + 2,775', 'Ones: 8 + 5 = 13. Write 3, regroup 1 ten', 'Tens: 4 + 7 + 1 = 12. Write 2, regroup 1 hundred', 'Hundreds: 3 + 7 + 1 = 11. Write 1, regroup 1 thousand', 'Thousands: 5 + 2 + 1 = 8'], result: '5,348 + 2,775 = 8,123.'},
        choose('What is 12.60 − 4.35?', nums(['8.25', '8.35', '16.95']), 0, 'Line up the decimal points: 12.60 − 4.35 = 8.25.')],
      ['✖️', 'Area models break multiplication apart', 'Split each factor by place value. Multiply the parts, then add the partial products.',
        {type: 'tiles', tiles: ['23 × 14', '20 × 10 = 200', '20 × 4 = 80', '3 × 10 = 30', '3 × 4 = 12'], result: '200 + 80 + 30 + 12 = 322, so 23 × 14 = 322.'},
        choose('What is 6 × 1,203?', nums(['7,218', '6,218', '7,208']), 0, '6,000 + 1,200 + 18 = 7,218.')],
      ['➗', 'Divide one place at a time', 'Share the greatest place first. Then bring down the next place and keep sharing.',
        {type: 'steps', steps: ['Divide 852 ÷ 4', '8 hundreds ÷ 4 = 2 hundreds', '5 tens ÷ 4 = 1 ten, with 1 ten left over', '12 ones ÷ 4 = 3 ones', 'Quotient: 213'], result: '852 ÷ 4 = 213.'},
        choose('What is 95 ÷ 4?', nums(['23 R3', '24 R1', '22 R7']), 0, '4 × 23 = 92, and 3 are left over.')],
      ['🧭', 'Decide what a remainder means', 'Ask what the leftover means in the story. Round up, leave it out, or report it.',
        {type: 'tiles', tiles: ['50 kids, 6 kids in each car', '50 ÷ 6 = 8 R2', '2 kids still need a ride', 'Use 9 cars'], result: 'This story needs the next whole number: 9 cars.'},
        choose('46 cookies go into bags of 5. How many bags can be filled?', nums(['9', '10', '41']), 0, '46 ÷ 5 = 9 R1. The extra cookie cannot fill a bag.')],
      ['🎯', 'Estimate to check an answer', 'Round the numbers first. Then see if the exact answer is close.',
        {type: 'steps', steps: ['Multiply 612 × 5', 'Round 612 to 600', '600 × 5 = 3,000', 'Exact answer 3,060 is close to 3,000'], result: 'The estimate shows 3,060 makes sense.'},
        choose('Which is the best estimate for 49 × 21?', nums(['1,000', '100', '10,000']), 0, '50 × 20 = 1,000.')]
    ], [{q: 'What is 30 × 40?', options: ['1,200', '120', '12,000'], answer: 0}, {q: '17 ÷ 5 gives…', options: ['3 R2', '2 R7'], answer: 0}],
    [['product', 'the answer to a multiplication', '✖️'], ['quotient', 'the answer to a division', '➗'], ['remainder', 'the amount left over after dividing', '🧩'], ['partial products', 'the smaller products added to finish a multiplication', '⬛'], ['estimate', 'a close answer found with rounded numbers', '🎯']],
    {text: 'Adding 4.5 + 2.35 without lining up the decimal points.', fix: 'Write 4.5 as 4.50. Line up the points, then add: 6.85.'},
    'Estimate, solve, then check that your answer is close.',
    'At the store, estimate the total of three prices. Then compare with the receipt.'),

    'grade-4-math-lesson-4': deck('Equations, patterns, and formulas help us find unknown values.', 'I can solve equations with unknown numbers, find rules in number patterns, and use formulas for perimeter and area.', [
      ['❓', 'A letter can stand for an unknown', 'Use the opposite operation to find the number a letter stands for.',
        {type: 'steps', steps: ['n + 56 = 130', 'Subtract 56 from 130', 'n = 74', 'Check: 74 + 56 = 130'], result: 'The letter n stands for 74.'},
        choose('8 × n = 96. What number is n?', nums(['12', '88', '104']), 0, '96 ÷ 8 = 12.')],
      ['🔁', 'Input-output tables follow one rule', 'One rule changes every input into its output. Test the rule on each pair.',
        {type: 'tiles', tiles: ['1 → 5', '2 → 8', '3 → 11', '4 → 14'], result: 'Each output is 3 times the input, plus 2.'},
        choose('The rule is multiply by 2, then add 1. What is the output for 6?', nums(['13', '14', '9']), 0, '6 × 2 = 12, and 12 + 1 = 13.')],
      ['📏', 'Perimeter formulas', 'For a rectangle, P = 2 × length + 2 × width. For a square, P = 4 × side.',
        {type: 'steps', steps: ['A rectangle is 9 cm by 4 cm', '2 × 9 = 18', '2 × 4 = 8', 'P = 18 + 8 = 26 cm'], result: 'The perimeter is 26 cm.'},
        choose('A square has sides of 7 meters. What is its perimeter?', [o('28 meters'), o('49 meters'), o('14 meters')], 0, '4 × 7 = 28 meters.')],
      ['⬛', 'Area is length times width', 'Area counts unit squares. For a rectangle, A = length × width.',
        {type: 'tiles', tiles: ['Row 1: ■■■■■■', 'Row 2: ■■■■■■', 'Row 3: ■■■■■■', 'Row 4: ■■■■■■'], result: '4 rows of 6 squares: A = 4 × 6 = 24 square units.'},
        choose('A rectangle has an area of 40 square feet and a width of 5 feet. What is its length?', [o('8 feet'), o('35 feet'), o('200 feet')], 0, '40 ÷ 5 = 8 feet.')]
    ], [{q: 'n − 15 = 30. What number is n?', options: ['45', '15'], answer: 0}, {q: 'Which formula finds the area of a rectangle?', options: ['length × width', '2 × length + 2 × width'], answer: 0}],
    [['equation', 'a number sentence with an equal sign', '🟰'], ['unknown', 'a missing number, often shown by a letter', '❓'], ['input-output table', 'a table where one rule changes each input', '🔁'], ['perimeter', 'the distance around a shape', '📏'], ['area', 'the number of square units that cover a shape', '⬛'], ['formula', 'a rule written with letters and symbols', '🧮']],
    {text: 'Using the area formula when a problem asks for fence around a yard.', fix: 'A fence goes around the edge. That is perimeter, so add all the sides.'},
    'Write an equation, use the opposite operation, then check.',
    'Measure a table or rug with a grown-up. Find its perimeter and its area.'),

    'grade-4-math-lesson-5': deck('We name figures by their endpoints, angles, sides, and symmetry.', 'I can identify lines, rays, angles, and symmetry and classify triangles and quadrilaterals using their properties.', [
      ['📍', 'Points, lines, rays, and segments', 'A segment has two endpoints. A ray has one. A line has none and goes on forever.',
        {type: 'scene', items: [o('point: an exact spot', '•'), o('line segment: two endpoints', '—'), o('ray: one endpoint', '→'), o('line: no endpoints', '↔')], result: 'Count the endpoints to name the figure.'},
        choose('A laser beam starts at a pointer and goes on forever in one direction. It models a…', [o('ray'), o('line segment'), o('angle')], 0, 'One endpoint and no end: a ray.')],
      ['🛤️', 'Parallel and perpendicular lines', 'Parallel lines never meet. Perpendicular lines meet at a right angle.',
        {type: 'scene', items: [o('parallel: train tracks', '🛤️'), o('perpendicular: a plus sign', '➕'), o('intersecting: the letter X', '✖️')], result: 'Perpendicular lines always make square corners.'},
        select('Tap every capital letter that has perpendicular segments.', [ok('T'), ok('L'), o('V'), o('O')], 'T and L each have a square corner.')],
      ['📐', 'Classify angles and triangles', 'Compare each angle with a right angle. A triangle is named by its greatest angle.',
        {type: 'steps', steps: ['Acute angle: less than 90°', 'Right angle: exactly 90°', 'Obtuse angle: between 90° and 180°', 'A triangle with a 110° angle is an obtuse triangle'], result: 'One obtuse angle makes an obtuse triangle.'},
        choose('A triangle has angles of 30°, 40°, and 110°. How is it classified?', [o('obtuse'), o('acute'), o('right')], 0, '110° is more than 90°, so it is an obtuse triangle.')],
      ['🪞', 'Lines of symmetry make matching halves', 'A line of symmetry folds a figure so both halves match exactly.',
        {type: 'tiles', tiles: ['Letter A: 1 line', 'Letter H: 2 lines', 'Regular hexagon: 6 lines', 'Letter F: 0 lines'], result: 'Some figures have many lines of symmetry, and some have none.'},
        choose('How many lines of symmetry does the capital letter M have?', nums(['1', '2', '0']), 0, 'A fold down the middle matches the two halves of M.')],
      ['🔷', 'Classify quadrilaterals by sides and angles', 'Parallel sides, equal sides, and right angles give quadrilaterals their names.',
        {type: 'steps', steps: ['Parallelogram: two pairs of parallel sides', 'Rectangle: a parallelogram with 4 right angles', 'Rhombus: a parallelogram with 4 equal sides', 'Square: both a rectangle and a rhombus'], result: 'A square fits every name on this list.'},
        select('Tap every name that always fits a rectangle.', [ok('parallelogram'), ok('quadrilateral'), o('triangle'), o('rhombus')], 'Every rectangle is a parallelogram and a quadrilateral.')]
    ], [{q: 'Lines that meet at a right angle are…', options: ['perpendicular', 'parallel'], answer: 0}, {q: 'An angle of 150° is…', options: ['obtuse', 'acute'], answer: 0}],
    [['ray', 'part of a line with one endpoint', '→'], ['line segment', 'part of a line with two endpoints', '📏'], ['parallel', 'always the same distance apart; never meeting', '🛤️'], ['perpendicular', 'meeting to form right angles', '➕'], ['line of symmetry', 'a fold line that makes two matching halves', '🪞'], ['obtuse angle', 'an angle greater than 90° and less than 180°', '📐']],
    {text: 'Calling any line through a shape a line of symmetry.', fix: 'Fold along the line. The two halves must match exactly.'},
    'Count endpoints, compare angles with 90°, and fold to test symmetry.',
    'Hunt for parallel and perpendicular lines at home, like window frames and floor tiles.'),

    'grade-4-math-lesson-6': deck('Angles measure turns in degrees, and angle parts add up to the whole.', 'I can measure and draw angles in degrees, use a protractor, and find missing angle measures using addition and subtraction.', [
      ['⭕', 'Angles measure turns', 'A full turn is 360°. Any part of a turn is that fraction of 360°.',
        {type: 'tiles', tiles: ['1/8 turn = 45°', '1/4 turn = 90°', '1/3 turn = 120°', 'full turn = 360°'], result: 'Find a fraction of 360° to name a turn.'},
        choose('How many degrees is 1/10 of a full turn?', nums(['36', '10', '360']), 0, '360 ÷ 10 = 36 degrees.')],
      ['📐', 'Read a protractor from zero', 'Put the vertex on the center mark. Line one ray up with 0, then read that same scale.',
        {type: 'steps', steps: ['Put the center mark on the vertex', 'Line one ray up with 0', 'Follow the scale that starts at 0', 'Read where the other ray crosses'], result: 'Starting at 0 keeps you on the right scale.'},
        sequence('Put the protractor steps in order.', [o('Center the protractor on the vertex'), o('Line up one ray with 0'), o('Read the same scale')], 'Center, line up, read!')],
      ['➕', 'Angle parts add to the whole', 'When angles share a side and do not overlap, their measures add up.',
        {type: 'tiles', tiles: ['40°', '+ 35°', '= 75°'], result: 'Angles of 40° and 35° side by side make a 75° angle.'},
        choose('A 90° corner is split into two angles. One is 62°. What is the other?', [o('28°'), o('38°'), o('152°')], 0, '90 − 62 = 28.')],
      ['➖', 'Subtract to find a missing angle', 'Subtract the known part from the whole: 90° for a right angle, 180° for a straight angle.',
        {type: 'steps', steps: ['Straight angle: 180°', 'Known part: 125°', '180 − 125 = 55', 'Missing part: 55°'], result: 'The missing angle is 55°.'},
        choose('Two angles sit along a straight line. One is 70°. What is the other?', [o('110°'), o('20°'), o('250°')], 0, '180 − 70 = 110.')]
    ], [{q: 'How many degrees are in a half turn?', options: ['180', '90', '360'], answer: 0}, {q: 'A 50° angle and a 30° angle side by side make…', options: ['80°', '20°'], answer: 0}],
    [['degree', 'the unit for measuring angles; a full turn is 360°', '⭕'], ['protractor', 'a tool for measuring and drawing angles', '📐'], ['vertex', 'the point where the two rays of an angle meet', '📍'], ['right angle', 'an angle of exactly 90°', '⬛'], ['straight angle', 'an angle of exactly 180°', '➖']],
    {text: 'Reading the wrong scale and getting 130° for a small angle.', fix: 'Check first: if the angle looks smaller than a right angle, its measure is less than 90°.'},
    'Start at 0, read one scale, and add or subtract the parts.',
    'Open a door or a book to different angles. Guess each one: acute, right, or obtuse?'),

    'grade-4-math-lesson-7': deck('We convert units and solve measurement, time, and money problems.', 'I can convert customary and metric measurements and solve problems involving length, weight, capacity, time, and money.', [
      ['📏', 'Bigger units hold more small units', 'To change a bigger unit into a smaller unit, multiply by how many fit.',
        {type: 'chart', kind: 'tchart', rows: [['Feet in 1 yard', 3], ['Inches in 1 foot', 12], ['Ounces in 1 pound', 16], ['Cups in 1 pint', 2]], result: 'Multiply by these numbers to convert to the smaller unit.'},
        choose('How many inches are in 3 feet?', nums(['36', '15', '4']), 0, '3 × 12 = 36 inches.')],
      ['🧪', 'Metric units grow by place value', 'Metric conversions multiply by 10, 100, or 1,000.',
        {type: 'tiles', tiles: ['1 m = 100 cm', '1 km = 1,000 m', '1 kg = 1,000 g', '1 L = 1,000 mL'], result: 'Metric units grow like place value.'},
        choose('How many grams are in 6 kilograms?', nums(['6,000', '600', '60']), 0, '6 × 1,000 = 6,000 grams.')],
      ['🕒', 'Count elapsed time in chunks', 'Jump to the next hour first. Then count whole hours and the leftover minutes.',
        {type: 'steps', steps: ['Start at 1:40 PM', 'Add 20 minutes to reach 2:00 PM', 'Add 1 hour to reach 3:00 PM', 'Add 25 minutes to reach 3:25 PM', 'Total: 1 hour 45 minutes'], result: 'From 1:40 PM to 3:25 PM is 1 hour 45 minutes.'},
        choose('A movie starts at 6:50 PM and lasts 1 hour 20 minutes. When does it end?', nums(['8:10 PM', '7:70 PM', '8:20 PM']), 0, '6:50 plus 1 hour is 7:50, and 20 more minutes is 8:10.')],
      ['💵', 'Money problems use decimals', 'Add or multiply prices with decimals. Keep the decimal points lined up.',
        {type: 'steps', steps: ['2 books cost $6.25 each', '$6.25 + $6.25 = $12.50', 'Add a $1.75 bookmark', '$12.50 + $1.75 = $14.25'], result: 'The total is $14.25.'},
        choose('3 juice boxes cost $1.20 each. What is the total?', nums(['$3.60', '$3.20', '$4.20']), 0, '$1.20 × 3 = $3.60.')]
    ], [{q: 'Which is longer?', options: ['2 yards', '5 feet'], answer: 0}, {q: 'How many minutes are in 3 hours?', options: ['180', '300'], answer: 0}],
    [['convert', 'change a measurement to a different unit', '🔄'], ['customary units', 'inches, feet, yards, ounces, pounds, cups, quarts, gallons', '📏'], ['metric units', 'centimeters, meters, grams, kilograms, milliliters, liters', '🧪'], ['capacity', 'how much liquid a container holds', '🥛'], ['elapsed time', 'how much time passes from start to end', '🕒']],
    {text: 'Dividing instead of multiplying to change feet into inches.', fix: 'Inches are smaller, so you need more of them. Multiply by 12.'},
    'Big unit to small unit: multiply. Count time in chunks.',
    'Read a recipe with a grown-up. Change one amount into a different unit.'),

    'grade-4-math-lesson-8': deck('Tables, dot plots, and stem-and-leaf plots organize data so we can solve problems.', 'I can organize and interpret data using frequency tables, dot plots, and stem-and-leaf plots with whole numbers, fractions, and decimals.', [
      ['📋', 'Frequency tables count each category', 'A frequency table lists each category and how many times it happened.',
        {type: 'chart', kind: 'tchart', rows: [['Kayak', 6], ['Hike', 9], ['Fish', 4]], result: 'Nine people chose hiking, and 19 people answered in all.'},
        choose('From the table, how many more people chose hike than kayak?', nums(['3', '15', '9']), 0, '9 − 6 = 3.')],
      ['🔵', 'Dot plots show values on a number line', 'A dot plot puts one dot above a value each time it appears. Values can be fractions or decimals.',
        {type: 'tiles', tiles: ['1/4: ● ●', '2/4: ● ● ● ●', '3/4: ●'], result: 'There are 7 values in all, and 2/4 appears most often.'},
        choose('Above 1.5 there are 3 dots, and above 2.5 there are 5 dots. How many values in all?', nums(['8', '4', '2']), 0, '3 + 5 = 8 values.')],
      ['🌿', 'Stem-and-leaf plots split tens and ones', 'The stem is the tens digit. Each leaf is a ones digit.',
        {type: 'tiles', tiles: ['Stem 5 | leaves 1 4 7', 'means 51, 54, 57', 'Stem 6 | leaf 2', 'means 62'], result: 'The plot shows four values: 51, 54, 57, and 62.'},
        choose('Stem 8 with leaf 3 stands for…', nums(['83', '8.3', '38']), 0, 'Stem 8 is 8 tens and leaf 3 is 3 ones: 83.')],
      ['🧮', 'Use data to solve problems', 'Read the display. Pick the values you need, then add or subtract.',
        {type: 'steps', steps: ['How many more walked 1/2 mile than 1/4 mile?', '1/2 mile: 5 dots', '1/4 mile: 2 dots', '5 − 2 = 3 more'], result: 'Three more students walked 1/2 mile.'},
        choose('A dot plot shows 1/2 hour with 3 dots and 1 hour with 2 dots. How many students in all?', nums(['5', '1', '6']), 0, '3 + 2 = 5 students.')]
    ], [{q: 'In a stem-and-leaf plot, 4 | 6 stands for…', options: ['46', '64'], answer: 0}, {q: 'Each dot in a dot plot stands for…', options: ['one data value', 'ten data values'], answer: 0}],
    [['data', 'facts or numbers we collect', '📋'], ['frequency table', 'a table showing how often each answer appears', '🗂️'], ['dot plot', 'a number line with a dot for each data value', '🔵'], ['stem-and-leaf plot', 'a display that splits each number into a stem and a leaf', '🌿'], ['key', 'a note that tells what the display’s symbols mean', '🔑']],
    {text: 'Adding the numbers under a dot plot instead of counting the dots.', fix: 'Each dot is one data value. Count the dots to find how many.'},
    'Read the title, the key, and the labels before you answer.',
    'Record how many minutes you read each day for a week. Make a dot plot together.'),

    'grade-4-math-lesson-9': deck('Smart money choices: know your expenses, find profit, use a bank, and plan.', 'I can identify fixed and variable expenses, calculate profit, compare saving options, plan an allowance, and explain how banks help people.', [
      ['🏠', 'Fixed and variable expenses', 'A fixed expense costs the same each time. A variable expense changes.',
        {type: 'chart', kind: 'tchart', rows: [['Rent each month', 900], ['Water bill in May', 42], ['Water bill in June', 55]], result: 'Rent stays the same, so it is fixed. The water bill changes, so it is variable.'},
        choose('A phone plan costs $35 every month. This is a…', [o('fixed expense'), o('variable expense')], 0, 'The cost stays the same, so it is fixed.')],
      ['📈', 'Profit is revenue minus costs', 'Revenue is the money taken in. Subtract the costs to find the profit.',
        {type: 'steps', steps: ['Sell 20 cups of lemonade at $2: revenue $40', 'Costs: $14', 'Profit: $40 − $14 = $26'], result: 'The stand made a profit of $26.'},
        choose('A stand takes in $50 and spends $32. What is the profit?', nums(['$18', '$82', '$32']), 0, '$50 − $32 = $18.')],
      ['🏦', 'Banks keep money safe and lend it', 'Banks keep deposits safe, may pay interest, and lend money to borrowers.',
        {type: 'scene', items: [o('deposit: put money in', '📥'), o('withdrawal: take money out', '📤'), o('interest: money a bank may add to savings', '➕'), o('loan: money a bank lends', '🤝')], result: 'Saving in a bank can be safer than keeping cash in a jar.'},
        select('Tap every way a bank can help people.', [ok('keeps deposits safe'), ok('may pay interest on savings'), ok('lends money for big purchases'), o('gives away free money')], 'Banks keep, grow, and lend money.')],
      ['🐷', 'Plan an allowance before spending', 'A plan splits money among saving, spending, and sharing before you spend.',
        {type: 'chart', kind: 'bar', rows: [['Save', 10], ['Spend', 8], ['Share', 2]], result: 'A $20 allowance: save $10, spend $8, and share $2.'},
        choose('You get $16 and save 1/4 of it. How much do you save?', nums(['$4', '$12', '$8']), 0, '16 ÷ 4 = 4, so you save $4.')]
    ], [{q: 'Revenue is $30 and costs are $12. The profit is…', options: ['$18', '$42'], answer: 0}, {q: 'A grocery bill that changes each week is a…', options: ['variable expense', 'fixed expense'], answer: 0}],
    [['fixed expense', 'a cost that stays the same each time', '🏠'], ['variable expense', 'a cost that changes', '🔀'], ['revenue', 'money taken in from selling', '💵'], ['profit', 'revenue minus costs', '📈'], ['deposit', 'money put into a bank account', '📥'], ['interest', 'money a bank may pay you for saving', '➕']],
    {text: 'Calling all the money taken in “profit.”', fix: 'Profit is what is left after the costs: revenue minus costs.'},
    'Know your expenses, save some first, then spend with a plan.',
    'With a grown-up, list three household expenses. Sort them into fixed and variable.')
  });
}());
