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
