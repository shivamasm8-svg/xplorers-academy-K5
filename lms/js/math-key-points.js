/* Key Points content for Math lessons, keyed by lesson ID.
   `points` drive the one-at-a-time cards in js/key-points.js. Each point has an animated
   example (`demo`) and a short hands-on activity (`tryIt`) built from the same example.
   `check` is an ungraded understanding check that reuses the points' own wording. */
window.XA_KEY_POINTS = Object.assign(window.XA_KEY_POINTS || {}, {
  'pre-k-math-lesson-1': {
    bigIdea: 'Counting tells us how many.',
    intro: 'When we count, we say one number for each thing. The last number we say tells how many there are.',
    points: [
      {icon: '👆', title: 'One touch, one number', text: 'Touch each thing one time and say one number. Do not skip any, and do not count any thing twice.',
        demo: {type: 'count', item: '🍎', n: 5, result: '5 apples'},
        tryIt: {type: 'tap', item: '🍎', noun: 'apple', n: 5, prompt: 'Touch each apple one time and say one number.', done: '5 apples'}},
      {icon: '🔢', title: 'Numbers always go in the same order', text: 'We always count 1, 2, 3, 4, 5, 6, 7, 8, 9, 10. The order never changes.',
        demo: {type: 'strip', n: 10, result: 'Count to 10!'},
        tryIt: {type: 'order', n: 10, prompt: 'Tap the numbers in counting order: 1, 2, 3…', done: 'Count to 10!'}},
      {icon: '🏁', title: 'The last number tells how many', text: 'When you finish counting, the last number you said is how many there are.',
        demo: {type: 'count', item: '🦆', n: 4, result: '4 ducks', stressLast: true},
        tryIt: {type: 'howMany', item: '🦆', noun: 'ducks', n: 4, choices: [3, 4, 5], prompt: 'Count the ducks. How many are there?', done: '4 ducks'}},
      {icon: '🔀', title: 'Start anywhere — the total stays the same', text: 'You can count from the left, the right, or the middle. You still get the same number.',
        demo: {type: 'count', item: '⭐', n: 3, order: 'rtl', result: 'Still 3 stars'},
        tryIt: {type: 'tap', item: '⭐', noun: 'star', n: 3, prompt: 'Start with any star. Touch each star one time.', done: 'Still 3 stars'}},
      {icon: '🔟', title: 'A number shows an amount', text: 'The number 7 means seven things. The number 0 means none at all.',
        demo: {type: 'match', numeral: 7, item: '🐞', result: '7 means seven ladybugs'},
        tryIt: {type: 'howMany', item: '🐞', noun: 'ladybugs', n: 7, choices: [6, 7, 8], prompt: 'Which number shows how many ladybugs?', done: '7 means seven ladybugs'}}
    ],
    vocabulary: [
      ['count', 'say numbers in order, one for each thing', '🗣️'],
      ['number', 'a word or symbol that tells how many', '🔢'],
      ['how many', 'the total when we finish counting', '❓'],
      ['zero', 'none — nothing to count', '0️⃣']
    ],
    mistake: {text: 'Counting the same thing twice, or skipping one.', fix: 'Move or tap each thing after you count it, so you know it is done.'},
    practice: {item: '🐟', n: 6, noun: 'fish', prompt: 'Your turn! Tap each fish as you count.'},
    check: [
      {q: 'When you finish counting, which number tells how many?', options: ['The first number', 'The last number'], answer: 1},
      {q: 'What does the number 0 mean?', options: ['None at all', 'One thing'], answer: 0}
    ],
    home: 'Count real things together every day: stairs, snacks, shoes, or cars. Ask, “How many?” after each count.',
    remember: 'One touch, one number — the last number tells how many.'
  }
});

/* Pre-K Math Lessons 2–6 (Draft — Needs Review). Card titles and text are the existing lesson
   slides from "Pre-K Texas Math/prek-texas.quest.json" (Worlds 2–6), word for word. Activities,
   practice rounds and checks reuse only those slides and each worksheet\'s warm-up example. */
(function () {
  var rep = function (n, it) { var a = []; for (var i = 0; i < n; i++) a.push(it); return a; };
  var dog = {pic: '🐶', label: 'dog'}, cat = {pic: '🐱', label: 'cat'}, apple = {pic: '🍎', label: 'apple'}, banana = {pic: '🍌', label: 'banana'};
  var frog = {pic: '🐸', label: 'frog'}, flower = {pic: '🌼', label: 'flower'}, plus = {pic: '➕', label: 'and'};
  var num = function (v, w) { return {pic: String(v), label: w}; };
  var shape = function (s, c) { return {pic: 'shape:' + s + (c ? ':' + c : ''), label: c ? c + ' ' + s : s}; };
  var opt = function (label, p) { return {label: label, pic: p || ''}; };
  var nums = function (list) { return list.map(function (v) { return {label: String(v), pic: ''}; }); };
  var D = 'Draft — Needs Review';
  Object.assign(window.XA_KEY_POINTS, {
    'pre-k-math-lesson-2': {
      status: D, source: 'prek-texas.quest.json World 2: Number Safari',
      bigIdea: 'I can compare groups and recognize numbers.', intro: 'Compare groups and recognize numerals from 0 to 10.',
      points: [
        {icon: '🐾', title: 'More or Fewer?', text: 'Look at these cute animals! We have 4 dogs. We have 2 cats. Which group has more? The dogs have more! The cats have fewer!',
          demo: {type: 'scene', items: rep(4, dog).concat(rep(2, cat)), result: 'The dogs have more! The cats have fewer!'},
          tryIt: {type: 'choose', prompt: 'Which group has more?', scene: rep(4, dog).concat(rep(2, cat)), sceneLabel: '4 dogs and 2 cats',
            options: [opt('Dogs', '🐶'), opt('Cats', '🐱')], answer: 0, done: 'The dogs have more!'}},
        {icon: '🍎', title: 'Same Number!', text: 'Look at both fruit groups. There are 3 apples. There are 3 bananas. Both groups have the same number! Three is the same as three.',
          demo: {type: 'scene', items: rep(3, apple).concat(rep(3, banana)), result: 'Three is the same as three.'},
          tryIt: {type: 'choose', prompt: 'Do both groups have the same number?', scene: rep(3, apple).concat(rep(3, banana)), sceneLabel: '3 apples and 3 bananas',
            options: [opt('Yes'), opt('No')], answer: 0, done: 'Both groups have the same number!'}},
        {icon: '🔢', title: 'Find the Number!', text: 'Let\'s find our number friends! 0 means none. 1 means one. 5 means five. 10 means ten. Point to each number! You are a Number Hero!',
          demo: {type: 'scene', items: [num(0, 'none'), num(1, 'one'), num(5, 'five'), num(10, 'ten')], result: 'Point to each number!'},
          tryIt: {type: 'choose', prompt: 'Which number means none?', options: nums([0, 1, 5, 10]), answer: 0, done: '0 means none.'}}
      ],
      practice: {type: 'rounds', title: 'Number Safari practice', gate: 'Finish the Number Safari practice', done: 'You are a Number Hero!', rounds: [
        {type: 'choose', prompt: 'Count the dogs. How many?', scene: rep(4, dog), options: nums([3, 4, 5]), answer: 1, done: 'We have 4 dogs.'},
        {type: 'choose', prompt: 'Which group has fewer?', scene: rep(4, dog).concat(rep(2, cat)), sceneLabel: '4 dogs and 2 cats', options: [opt('Dogs', '🐶'), opt('Cats', '🐱')], answer: 1, done: 'The cats have fewer!'},
        {type: 'choose', prompt: 'Dogs: 4. Cats: 2. Which has more?', options: [opt('Dogs', '🐶'), opt('Cats', '🐱')], answer: 0, done: 'Dogs.'}
      ]},
      check: [
        {q: 'What does 0 mean?', options: ['None', 'Ten'], answer: 0},
        {q: '3 apples and 3 bananas. Are the groups the same?', options: ['Yes, the same number', 'No'], answer: 0}
      ],
      vocabulary: [['0', 'means none', '0️⃣'], ['10', 'means ten', '🔟'], ['same', 'Three is the same as three.', '🟰']],
      remember: 'Both groups have the same number! Three is the same as three.'
    },
    'pre-k-math-lesson-3': {
      status: D, source: 'prek-texas.quest.json World 3: Little Math Garden',
      bigIdea: 'I can add and take away up to 5.', intro: 'Join and take away objects within 5.',
      points: [
        {icon: '➕', title: 'Let\'s Put Together!', text: 'We have 2 red apples. One more apple comes. Now we have 3 apples! 2 and 1 make 3. Let\'s count them together!',
          demo: {type: 'scene', items: [apple, apple, plus, apple], result: '2 and 1 make 3.'},
          tryIt: {type: 'choose', prompt: 'Count all the apples. How many now?', scene: rep(3, apple), options: nums([2, 3, 4]), answer: 1, done: 'Now we have 3 apples!'}},
        {icon: '🐸', title: 'Let\'s Take Away!', text: 'Five frogs sit by water. Two frogs hop away. Three frogs are still here! 5 take away 2 leaves 3.',
          demo: {type: 'scene', items: rep(5, frog), result: '5 take away 2 leaves 3.'},
          tryIt: {type: 'choose', prompt: 'Five frogs sit by water. Two frogs hop away. How many are still here?', scene: rep(3, frog), sceneLabel: 'The frogs still here', options: nums([2, 3, 5]), answer: 1, done: 'Three frogs are still here!'}},
        {icon: '🌼', title: 'Our Texas Flower Garden!', text: 'Three flowers grow in Texas. Two more flowers grow nearby. Now there are 5 flowers! We can join and count. We can take away too!',
          demo: {type: 'scene', items: [flower, flower, flower, plus, flower, flower], result: 'Now there are 5 flowers!'},
          tryIt: {type: 'choose', prompt: 'Three flowers and two more flowers. How many flowers now?', scene: rep(5, flower), options: nums([4, 5, 6]), answer: 1, done: 'Now there are 5 flowers!'}}
      ],
      practice: {type: 'rounds', title: 'Little Math Garden practice', gate: 'Finish the Little Math Garden practice', done: 'We can join and count. We can take away too!', rounds: [
        {type: 'choose', prompt: 'Two apples join one apple. How many?', scene: [apple, apple, plus, apple], options: nums([2, 3, 4]), answer: 1, done: '2 + 1 = 3.'},
        {type: 'choose', prompt: '5 take away 2 leaves…', scene: rep(5, frog), options: nums([2, 3, 5]), answer: 1, done: '5 take away 2 leaves 3.'}
      ]},
      check: [
        {q: '2 and 1 make…', options: ['3', '4'], answer: 0},
        {q: '5 take away 2 leaves…', options: ['3', '7'], answer: 0}
      ],
      vocabulary: [['2 and 1', 'make 3', '➕'], ['5 take away 2', 'leaves 3', '➖']],
      remember: 'We can join and count. We can take away too!'
    },
    'pre-k-math-lesson-4': {
      status: D, source: 'prek-texas.quest.json World 4: Shape and Position Town',
      bigIdea: 'I can name shapes and tell positions.', intro: 'Name shapes and describe positions.',
      points: [
        {icon: '🔷', title: 'Meet Our Shape Friends!', text: 'A circle is round. A triangle has 3 sides. A square has 4 equal sides. A rectangle has 4 sides. Let\'s find shapes around us!',
          demo: {type: 'scene', items: [shape('circle'), shape('triangle'), shape('square'), shape('rectangle')], result: 'Let\'s find shapes around us!'},
          tryIt: {type: 'choose', prompt: 'Which shape is round?', options: [shape('circle'), shape('triangle'), shape('square'), shape('rectangle')], answer: 0, done: 'A circle is round.'}},
        {icon: '🧸', title: 'On and Under!', text: 'Put the bear on the box. Now put it under the box. On means at the top. Under means down below. Let\'s move our teddy bear!',
          demo: {type: 'scene', items: [{pic: '🧸', label: 'bear on the box'}, {pic: '📦', label: 'box'}], result: 'On means at the top.'},
          tryIt: {type: 'choose', prompt: 'The bear is at the top of the box. Where is the bear?', scene: [{pic: '🧸', label: 'bear'}, {pic: '📦', label: 'box'}], sceneLabel: 'The bear is at the top of the box.',
            options: [opt('On'), opt('Under')], answer: 0, done: 'On means at the top.'}},
        {icon: '🐦', title: 'Next To, Above, Below!', text: 'The bird flies above the tree. The puppy sits below the bird. A flower grows next to the tree. Tell where each thing is!',
          demo: {type: 'scene', items: [{pic: '🐦', label: 'bird above'}, {pic: '🌳', label: 'tree'}, {pic: '🐶', label: 'puppy below'}], result: 'Tell where each thing is!'},
          tryIt: {type: 'choose', prompt: 'The bird flies ___ the tree.', options: [opt('Above'), opt('Below'), opt('Next to')], answer: 0, done: 'The bird flies above the tree.'}}
      ],
      practice: {type: 'rounds', title: 'Shape and Position Town practice', gate: 'Finish the Shape and Position Town practice', done: 'Tell where each thing is!', rounds: [
        {type: 'choose', prompt: 'A shape has 3 straight sides. Which shape is it?', options: [shape('circle'), shape('triangle'), shape('square')], answer: 1, done: 'Triangle.'},
        {type: 'choose', prompt: 'Which shape has 4 equal sides?', options: [shape('triangle'), shape('square'), shape('circle')], answer: 1, done: 'A square has 4 equal sides.'},
        {type: 'choose', prompt: 'A flower grows ___ the tree.', options: [opt('Above'), opt('Below'), opt('Next to')], answer: 2, done: 'A flower grows next to the tree.'}
      ]},
      check: [
        {q: 'What does “under” mean?', options: ['Down below', 'At the top'], answer: 0},
        {q: 'How many sides does a triangle have?', options: ['3', '4'], answer: 0}
      ],
      vocabulary: [['on', 'at the top', '⬆️'], ['under', 'down below', '⬇️'], ['circle', 'is round', '⚪']],
      remember: 'A circle is round. A triangle has 3 sides. A square has 4 equal sides.'
    },
    'pre-k-math-lesson-5': {
      status: D, source: 'prek-texas.quest.json World 5: Measurement Mountain',
      bigIdea: 'I can compare size, length, weight, and fullness.', intro: 'Compare size, length, height, weight, and capacity.',
      points: [
        {icon: '🐘', title: 'Big and Small!', text: 'An elephant is very big. A mouse is very small. A long ribbon is longer. A short ribbon is shorter. Let\'s compare our toys!',
          demo: {type: 'scene', items: [{pic: '🐘', label: 'very big'}, {pic: '🐭', label: 'very small'}], result: 'An elephant is very big. A mouse is very small.'},
          tryIt: {type: 'choose', prompt: 'Which is very big?', options: [opt('Elephant', '🐘'), opt('Mouse', '🐭')], answer: 0, done: 'An elephant is very big.'}},
        {icon: '🌳', title: 'Tall and Heavy!', text: 'A tree is tall. A small plant is short. A large rock is heavy. A little feather is light. Let\'s compare different things!',
          demo: {type: 'scene', items: [{pic: '🌳', label: 'tall'}, {pic: '🌱', label: 'short'}, {pic: '🪨', label: 'heavy'}, {pic: '🪶', label: 'light'}], result: 'Let\'s compare different things!'},
          tryIt: {type: 'choose', prompt: 'Which is light?', options: [opt('Large rock', '🪨'), opt('Little feather', '🪶')], answer: 1, done: 'A little feather is light.'}},
        {icon: '🥤', title: 'Full and Empty!', text: 'A full cup holds water. An empty cup holds none. A big bucket holds more water. A tiny cup holds less. Let\'s pour and compare!',
          demo: {type: 'scene', items: [{pic: '🥤', label: 'full cup'}, {pic: '🫙', label: 'empty cup'}, {pic: '🪣', label: 'big bucket'}], result: 'Let\'s pour and compare!'},
          tryIt: {type: 'choose', prompt: 'Which cup holds none?', options: [opt('Full cup', '🥤'), opt('Empty cup', '🫙')], answer: 1, done: 'An empty cup holds none.'}}
      ],
      practice: {type: 'rounds', title: 'Measurement Mountain practice', gate: 'Finish the Measurement Mountain practice', done: 'Let\'s pour and compare!', rounds: [
        {type: 'choose', prompt: 'A ribbon is 5 blocks long. Another is 2 blocks long. Which is longer?', options: [opt('5-block ribbon', '🎀'), opt('2-block ribbon', '🎀')], answer: 0, done: 'The 5-block ribbon is longer.'},
        {type: 'choose', prompt: 'Which is tall?', options: [opt('Tree', '🌳'), opt('Small plant', '🌱')], answer: 0, done: 'A tree is tall.'},
        {type: 'choose', prompt: 'Which holds more water?', options: [opt('Big bucket', '🪣'), opt('Tiny cup', '🥤')], answer: 0, done: 'A big bucket holds more water.'}
      ]},
      check: [
        {q: 'A long ribbon is…', options: ['Longer', 'Shorter'], answer: 0},
        {q: 'A large rock is…', options: ['Heavy', 'Light'], answer: 0}
      ],
      vocabulary: [['full cup', 'holds water', '🥤'], ['empty cup', 'holds none', '🫙']],
      remember: 'Let\'s compare different things!'
    },
    'pre-k-math-lesson-6': {
      status: D, source: 'prek-texas.quest.json World 6: Sorting and Pattern Parade',
      bigIdea: 'I can sort objects and finish patterns.', intro: 'Sort objects and complete AB and ABB patterns.',
      points: [
        {icon: '🎨', title: 'Let\'s Sort by Color!', text: 'Put red shapes together. Put blue shapes together. Put green shapes together. We can sort by color. Sorting makes happy groups!',
          demo: {type: 'scene', items: [shape('circle', 'red'), shape('circle', 'blue'), shape('circle', 'red'), shape('circle', 'blue'), shape('circle', 'green')], result: 'We can sort by color.'},
          tryIt: {type: 'select', prompt: 'Put red shapes together. Tap all the red shapes.', options: [
            {label: 'red circle', pic: 'shape:circle:red', ok: true}, {label: 'blue circle', pic: 'shape:circle:blue'}, {label: 'red triangle', pic: 'shape:triangle:red', ok: true}, {label: 'green circle', pic: 'shape:circle:green'}],
            done: 'Put red shapes together.'}},
        {icon: '🔺', title: 'Sort by Size and Shape!', text: 'Put circles with circles. Put triangles with triangles. Put big toys together. Put small toys together. We can sort many ways!',
          demo: {type: 'scene', items: [shape('circle', 'red'), shape('circle', 'red'), shape('triangle', 'red'), shape('triangle', 'red'), {pic: '🐘', label: 'big toy'}, {pic: '🐭', label: 'small toy'}], result: 'We can sort many ways!'},
          tryIt: {type: 'select', prompt: 'Put circles with circles. Tap all the circles.', options: [
            {label: 'circle', pic: 'shape:circle', ok: true}, {label: 'triangle', pic: 'shape:triangle'}, {label: 'circle', pic: 'shape:circle', ok: true}, {label: 'triangle', pic: 'shape:triangle'}].map(function (o, i) { o.label += ' ' + (i + 1); return o; }),
            done: 'Put circles with circles.'}},
        {icon: '🔁', title: 'Pattern Party!', text: 'Patterns repeat again and again. Red, blue, red, blue. That is an AB pattern! Yellow, green, green. That is an ABB pattern! What color comes next?',
          demo: {type: 'scene', items: [shape('circle', 'red'), shape('circle', 'blue'), shape('circle', 'red'), shape('circle', 'blue')], result: 'Red, blue, red, blue. That is an AB pattern!'},
          tryIt: {type: 'choose', prompt: 'Red, blue, red, blue… What color comes next?', scene: [shape('circle', 'red'), shape('circle', 'blue'), shape('circle', 'red'), shape('circle', 'blue')],
            options: [{label: 'Red', pic: 'shape:circle:red'}, {label: 'Blue', pic: 'shape:circle:blue'}], answer: 0, done: 'Patterns repeat again and again.'}}
      ],
      practice: {type: 'rounds', title: 'Pattern Parade practice', gate: 'Finish the Pattern Parade practice', done: 'Patterns repeat again and again.', rounds: [
        {type: 'choose', prompt: 'Finish the pattern: A B A B ___', options: [opt('A'), opt('B')], answer: 0, done: 'A.'},
        {type: 'choose', prompt: 'Yellow, green, green, yellow, green, green… What color comes next?', options: [{label: 'Yellow', pic: 'shape:circle:yellow'}, {label: 'Green', pic: 'shape:circle:green'}], answer: 0, done: 'That is an ABB pattern!'},
        {type: 'select', prompt: 'Put big toys together. Tap the big toys.', options: [{label: 'big toy', pic: '🐘', ok: true}, {label: 'small toy', pic: '🐭'}], done: 'Put big toys together.'}
      ]},
      check: [
        {q: 'Red, blue, red, blue is an…', options: ['AB pattern', 'ABB pattern'], answer: 0},
        {q: 'Yellow, green, green is an…', options: ['AB pattern', 'ABB pattern'], answer: 1}
      ],
      vocabulary: [['AB pattern', 'red, blue, red, blue', '🔁'], ['ABB pattern', 'yellow, green, green', '🔁']],
      remember: 'Patterns repeat again and again.'
    }
  });
}());
