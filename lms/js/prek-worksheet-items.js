/* On-screen formats for Pre-K worksheet questions (Draft — Needs Review).
   One entry per printed problem, in order. Entries hold NO answers: only the response type,
   the choices (taken from the problem's own words, or from the lesson slides for shape and
   position names), pictures and the hint category. Grading happens on the school server
   (lms/server/interactive-worksheets.js). Pre-K Math Lesson 1 uses the built-in parser.
   Kinds: pad (numbers 0–10), choice, order (tap in order), slots (two picks), open (teacher review). */
window.XA_WORKSHEET_ITEMS = Object.assign(window.XA_WORKSHEET_ITEMS || {}, (function () {
  var o = function (v, pic, label) { return {v: String(v), pic: pic || '', label: label || String(v)}; };
  var nums = function (list) { return list.map(function (v) { return o(v); }); };
  var SHAPES = [o('Circle', 'shape:circle'), o('Triangle', 'shape:triangle'), o('Square', 'shape:square'), o('Rectangle', 'shape:rectangle')];
  var PLACES = [o('On', '⬆️'), o('Under', '⬇️'), o('Above', '🔼'), o('Below', '🔽'), o('Next to', '↔️')];
  var C = '⚖️ Compare', S = '🟰 Same?', ORD = '🔢 Order', ADD = '➕ Put together', TAKE = '➖ Take away';
  var rep = function (n, p) { var a = []; for (var i = 0; i < n; i++) a.push(p); return a; };
  var sq = 'shape:square', ci = 'shape:circle';
  return {
    'pre-k-math-lesson-2': [
      {kind: 'choice', tag: C, hint: 'compare', options: [o('First group', '●●●', 'First group (3 dots)'), o('Second group', '●●', 'Second group (2 dots)')]},
      {kind: 'choice', tag: C, hint: 'compareNum', options: nums([3, 6])},
      {kind: 'choice', tag: C, hint: 'compareNum', options: nums([5, 8])},
      {kind: 'choice', tag: S, hint: 'same', options: [o('Yes', '✅'), o('No', '❌')]},
      {kind: 'choice', tag: '🎯 Find the number', hint: 'choice', options: nums([0, 2, 4])},
      {kind: 'order', tag: ORD, hint: 'order', values: ['4', '1', '3']},
      {kind: 'choice', tag: C, hint: 'compare', options: [o('Dogs', '🐶'), o('Cats', '🐱')]},
      {kind: 'choice', tag: C, hint: 'compare', options: [o('Ducks', '🦆'), o('Chickens', '🐔')]},
      {kind: 'choice', tag: S, hint: 'same', options: [o('Yes', '✅'), o('No', '❌')]},
      {kind: 'order', tag: '🏆 Challenge', hint: 'order', values: ['10', '2', '7', '0']}
    ],
    'pre-k-math-lesson-3': [
      {kind: 'pad', tag: '🔢 Count', hint: 'count', objects: ['🔴', '🔴', '🔴']},
      {kind: 'pad', tag: ADD, hint: 'add'}, {kind: 'pad', tag: ADD, hint: 'add'},
      {kind: 'pad', tag: TAKE, hint: 'take'}, {kind: 'pad', tag: TAKE, hint: 'take'},
      {kind: 'pad', tag: ADD, hint: 'add'},
      {kind: 'pad', tag: '📖 Story problem', hint: 'add'}, {kind: 'pad', tag: '📖 Story problem', hint: 'take'},
      {kind: 'pad', tag: '📖 Story problem', hint: 'add'}, {kind: 'pad', tag: '🏆 Challenge', hint: 'take'}
    ],
    'pre-k-math-lesson-4': [
      {kind: 'choice', tag: '🔷 Shapes', hint: 'shape', options: SHAPES}, {kind: 'choice', tag: '🔷 Shapes', hint: 'shape', options: SHAPES},
      {kind: 'choice', tag: '🔷 Shapes', hint: 'shape', options: SHAPES}, {kind: 'choice', tag: '🔷 Shapes', hint: 'shape', options: SHAPES},
      {kind: 'choice', tag: '📍 Position', hint: 'position', options: PLACES}, {kind: 'choice', tag: '📍 Position', hint: 'position', options: PLACES},
      {kind: 'choice', tag: '📍 Position', hint: 'position', options: PLACES}, {kind: 'choice', tag: '📍 Position', hint: 'position', options: PLACES},
      {kind: 'choice', tag: '📍 Position', hint: 'position', options: PLACES},
      {kind: 'open', tag: '✏️ Draw · Teacher review', hint: 'drawShapes'}
    ],
    'pre-k-math-lesson-5': [
      {kind: 'choice', tag: '📏 Measure', hint: 'measure', options: [o('Elephant', '🐘'), o('Mouse', '🐭')]},
      {kind: 'choice', tag: '📏 Measure', hint: 'measure', options: [o('3 blocks', '🧱'), o('6 blocks', '🧱')]},
      {kind: 'choice', tag: '📏 Measure', hint: 'measure', options: [o('Tree', '🌳', '7-block tree'), o('Plant', '🌱', '2-block plant')]},
      {kind: 'choice', tag: '📏 Measure', hint: 'measure', options: [o('Rock', '🪨'), o('Feather', '🪶')]},
      {kind: 'choice', tag: '📏 Measure', hint: 'measure', options: [o('Cup A', '🥤', 'Cup A: full'), o('Cup B', '🫙', 'Cup B: no water')]},
      {kind: 'choice', tag: '📏 Measure', hint: 'measure', options: [o('8 scoops', '🥄'), o('4 scoops', '🥄')]},
      {kind: 'choice', tag: '📖 Story problem', hint: 'measure', options: [o('Tree', '🌳'), o('Flower', '🌼')]},
      {kind: 'choice', tag: '📖 Story problem', hint: 'measure', options: [o('Mia\'s ribbon', '🎀'), o('Sam\'s ribbon', '🎀')]},
      {kind: 'choice', tag: '📖 Story problem', hint: 'measure', options: [o('Bucket', '🪣'), o('Jug', '🫗')]},
      {kind: 'slots', tag: '🏆 Challenge', hint: 'measure', join: 'labeled', parts: [
        {key: 'Shortest', options: [o('2 blocks'), o('5 blocks'), o('8 blocks')]}, {key: 'longest', label: 'Longest', options: [o('2 blocks'), o('5 blocks'), o('8 blocks')]}]}
    ],
    'pre-k-math-lesson-6': [
      {kind: 'choice', tag: '🔁 Pattern', hint: 'pattern', options: [o('●', ci, 'circle'), o('■', sq, 'square')]},
      {kind: 'choice', tag: '🔁 Pattern', hint: 'pattern', options: [o('A'), o('B')]},
      {kind: 'choice', tag: '🔁 Pattern', hint: 'pattern', options: [o('★', '⭐', 'star'), o('●', ci, 'circle')]},
      {kind: 'pad', tag: '🗂️ Sort and count', hint: 'sort', objects: [ci, sq, ci, ci, sq]},
      {kind: 'pad', tag: '🗂️ Sort and count', hint: 'sort', objects: [sq, ci, sq, sq, ci]},
      {kind: 'pad', tag: '🗂️ Sort and count', hint: 'sort', objects: ['shape:circle:red', 'shape:circle:blue', 'shape:circle:red', 'shape:circle:red']},
      {kind: 'choice', tag: '📖 Story problem', hint: 'compare', options: [o('Cars', '🚗'), o('Bears', '🧸')]},
      {kind: 'choice', tag: '📖 Story problem', hint: 'compare', options: [o('Red blocks', 'shape:square:red'), o('Blue blocks', 'shape:square:blue')]},
      {kind: 'choice', tag: '📖 Story problem', hint: 'pattern', options: [o('Big', '🐘'), o('Small', '🐭')]},
      {kind: 'slots', tag: '🏆 Challenge', hint: 'pattern', join: 'plain', parts: [
        {key: 'First space', options: [o('●', ci, 'circle'), o('■', sq, 'square')]}, {key: 'Second space', options: [o('●', ci, 'circle'), o('■', sq, 'square')]}]}
    ]
  };
}()));
