/* Interactive Key Points: one card at a time with an animated example and a short
   "Try it" activity, a practice activity, and an ungraded understanding check.
   The "continue to worksheet" button unlocks only after every card is viewed, the
   practice is finished and the check is answered. Progress is saved per learner.
   One shared component for every Pre-K subject. Content (window.XA_KEY_POINTS, keyed by lesson ID):
   js/math-key-points.js, js/prek-elar-key-points.js, js/prek-science-key-points.js.
   Activity types: tap, order, howMany (counting) and choose, sequence, select (all subjects).
   Pictures always carry a visible word label, so no instruction depends on an emoji alone. */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var reduceMotion = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  var canSpeak = 'speechSynthesis' in window;
  // The app re-renders the whole page after background sync. One shared tracker remembers which
  // block (Key Points or worksheet) last had focus and which control, so keyboard and
  // screen-reader users keep their place when that block is rebuilt.
  var FM = window.__xaFocusMemo = window.__xaFocusMemo || {owner: null, sel: null};
  function selectorFor(el) {
    if (!el || !el.getAttribute) return null;
    if (el.id) return '#' + el.id;
    var parts = '';
    for (var i = 0; i < el.attributes.length; i++) { var at = el.attributes[i]; if (/^data-/.test(at.name) && at.name !== 'data-focus-key') parts += '[' + at.name + (at.value ? '="' + at.value.replace(/"/g, '') + '"' : '') + ']'; }
    return parts || null;
  }
  if (!FM.listening) {
    FM.listening = true;
    document.addEventListener('focusin', function (e) {
      var block = e.target.closest && e.target.closest('[data-focus-key]'), sel = block && selectorFor(e.target);
      if (block && sel) { FM.owner = block.getAttribute('data-focus-key'); FM.sel = sel; }
      else if (e.target !== document.body) { FM.owner = null; FM.sel = null; }
    }, true);
  }
  // While the learner is touching, clicking or typing in a block, mark it [data-playing] so the
  // app's background sync (js/sync.js safeToRender) waits to re-render. A re-render between press
  // and release would otherwise swallow the tap. Released after two idle seconds.
  function holdRenders(el) {
    if (!el || el._xaHold) return; el._xaHold = true;
    var t = null, mark = function () { el.setAttribute('data-playing', ''); clearTimeout(t); t = setTimeout(function () { el.removeAttribute('data-playing'); }, 2000); };
    ['pointerdown', 'keydown', 'input'].forEach(function (ev) { el.addEventListener(ev, mark, true); });
  }
  function restoreFocus(container, key) {
    var a = document.activeElement;
    if (FM.owner !== key || !FM.sel || (a && a !== document.body && a !== document.documentElement)) return;
    var el = container.querySelector(FM.sel); if (el) el.focus({preventScroll: true});
  }
  function data(l) { return l && window.XA_KEY_POINTS && window.XA_KEY_POINTS[l.id] || null; }
  function speak(text) { if (!canSpeak) return false; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.rate = 0.9; speechSynthesis.speak(u); return true; }
  function times(n, f) { var out = ''; for (var i = 0; i < n; i++) out += f(i); return out; }
  function userId() { var me = window.App && App.me && App.me(); return me && me.id || 'guest'; }
  function storeKey(l) { return 'xa.kp.' + userId() + '.' + l.id; }
  function load(l, k) {
    var s = null; try { s = JSON.parse(localStorage.getItem(storeKey(l))); } catch (_) {}
    s = s && typeof s === 'object' ? s : {};
    var n = k.points.length;
    if (!k.practice) s.practiceDone = true;
    return {card: Math.min(Math.max(+s.card || 0, 0), n - 1), viewed: (Array.isArray(s.viewed) ? s.viewed : []).filter(function (i) { return i >= 0 && i < n; }),
      tried: s.tried && typeof s.tried === 'object' ? s.tried : {}, practice: Array.isArray(s.practice) ? s.practice.filter(function (i) { return k.practice && i >= 0 && i < k.practice.n; }) : [],
      practiceDone: !!s.practiceDone, check: s.check && typeof s.check === 'object' ? s.check : {},
      updatedAt: s.updatedAt || null, pround: k.practice && k.practice.rounds ? Math.min(Math.max(+s.pround || 0, 0), k.practice.rounds.length - 1) : 0};
  }
  // updatedAt lets the cloud LMS keep the newest copy when the same learner uses two devices (js/sync.js).
  function persist(l, st) { st.updatedAt = new Date().toISOString(); try { localStorage.setItem(storeKey(l), JSON.stringify(st)); } catch (_) {} }
  function checkDone(k, st) { return k.check.every(function (q, i) { return st.check[i] === q.answer; }); }
  // Grade 1 decks (requireTry) finish only after the activity on every card; practice is optional.
  function triedAll(k, st) { return !k.requireTry || k.points.every(function (p, i) { return !p.tryIt || st.tried[i] === true; }); }
  function triedCount(k, st) { return k.points.filter(function (p, i) { return p.tryIt && st.tried[i] === true; }).length; }
  function ready(k, st) { return st.viewed.length === k.points.length && triedAll(k, st) && (!k.practice || st.practiceDone) && checkDone(k, st); }
  var isRounds = function (k) { return k.practice && k.practice.type === 'rounds'; };

  /* ---------- pictures: inline SVG shapes or a picture character, always with a visible word ---------- */
  var SHAPES = {
    circle: '<circle cx="24" cy="24" r="19"/>', triangle: '<polygon points="24,5 44,42 4,42"/>',
    square: '<rect x="6" y="6" width="36" height="36"/>', rectangle: '<rect x="2" y="12" width="44" height="26"/>'
  };
  var COLORS = {red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#facc15'};
  // "shape:circle", "shape:circle:red" -> SVG; anything else is a picture character.
  function pic(p) {
    if (window.XAVisuals && XAVisuals.known(p)) return XAVisuals.pic(p);
    var m = /^shape:(\w+)(?::(\w+))?$/.exec(p || '');
    if (m && SHAPES[m[1]]) return '<svg class="kp-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><g fill="' + (COLORS[m[2]] || '#a78bfa') + '" stroke="#1f1b3d" stroke-width="3">' + SHAPES[m[1]] + '</g></svg>';
    return '<span class="kp-emo" aria-hidden="true">' + esc(p) + '</span>';
  }
  function figure(it, cls) { return '<span class="kp-o kp-fig' + (cls || '') + '">' + pic(it.pic) + '<span class="kp-lbl">' + esc(it.label) + '</span><b class="kp-badge"></b></span>'; }

  /* ---------- markup ---------- */
  function demoMarkup(d) {
    var model = window.XAVisuals && XAVisuals.model(d); if (model) return model;
    if (d.type === 'scene') return '<div class="kp-row kp-scene">' + d.items.map(function (it) { return figure(it); }).join('') + '</div>';
    if (d.type === 'strip') return '<div class="kp-row kp-strip">' + times(d.n, function (i) { return '<span class="kp-o kp-numtile">' + (i + 1) + '</span>'; }) + '</div>';
    if (d.type === 'match') return '<div class="kp-match"><span class="kp-numeral">' + d.numeral + '</span><span class="kp-eq" aria-hidden="true">=</span><div class="kp-row">' + times(d.numeral, function () { return '<span class="kp-o">' + esc(d.item) + '<b class="kp-badge"></b></span>'; }) + '</div></div>';
    return '<div class="kp-row">' + times(d.n, function () { return '<span class="kp-o">' + esc(d.item) + '<b class="kp-badge"></b></span>'; }) + '</div>';
  }
  // Generic activities shared by Try It and practice rounds. `where` makes every accessible name unique.
  var GENERIC = {choose: 1, sequence: 1, select: 1};
  function seqOrder(a) { if (a.show) return a.show; var n = a.steps.length, out = []; for (var i = 0; i < n; i++) out.push((i + 1) % n); return out; }
  function actOptions(a) { return a.type === 'sequence' ? seqOrder(a).map(function (j) { return {k: j, it: a.steps[j]}; }) : a.options.map(function (o, j) { return {k: j, it: o}; }); }
  function actBody(a, as, where, scope) {
    var scene = a.scene ? '<div class="kp-row kp-scene" aria-hidden="true">' + a.scene.map(function (it) { return figure(it, ' lit'); }).join('') + '</div>' +
      (a.sceneLabel ? '<p class="kp-scene-lbl">' + esc(a.sceneLabel) + '</p>' : '') : '';
    var opts = actOptions(a).map(function (o) {
      var on = a.type === 'choose' ? as.pick === o.k : a.type === 'sequence' ? as.seq.indexOf(o.k) >= 0 : as.sel.indexOf(o.k) >= 0;
      var cls = a.type === 'choose' && on ? (o.k === a.answer ? ' good' : ' bad') : on ? ' lit' : '';
      var badge = a.type === 'sequence' && on ? as.seq.indexOf(o.k) + 1 : '';
      return '<button type="button" class="kp-o kp-fig kp-pick kp-act-opt' + cls + '" data-act="' + scope + '" data-act-opt="' + o.k + '" aria-pressed="' + on + '" aria-label="' + esc(o.it.label) + (badge ? ', step ' + badge : '') + ' (' + where + ')">' +
        pic(o.it.pic) + '<span class="kp-lbl">' + esc(o.it.label) + '</span><b class="kp-badge">' + badge + '</b></button>';
    }).join('');
    return scene + '<div class="kp-row kp-acts" role="group" aria-label="' + esc(a.prompt) + '">' + opts + '</div>';
  }
  function newAct() { return {pick: null, seq: [], sel: []}; }
  function tryMarkup(p, i, st, as) {
    var t = p.tryIt, done = st.tried[i] === true, n = i + 1, body;
    if (GENERIC[t.type]) body = actBody(t, as || newAct(), 'key point ' + n, 'try');
    else if (t.type === 'order') body = '<div class="kp-row kp-order">' + times(t.n, function (j) { return '<button type="button" class="kp-o kp-numtile kp-pick" data-try-order="' + (j + 1) + '" aria-label="Number ' + (j + 1) + ' (key point ' + n + ')">' + (j + 1) + '</button>'; }) + '</div>';
    else if (t.type === 'howMany') body = '<div class="kp-row" aria-hidden="true">' + times(t.n, function () { return '<span class="kp-o">' + esc(t.item) + '</span>'; }) + '</div>' +
      '<div class="kp-row kp-choices" role="group" aria-label="Choose how many">' + t.choices.map(function (c) { return '<button type="button" class="kp-choice" data-try-choice="' + c + '" aria-label="' + c + ' ' + esc(t.noun) + ' (key point ' + n + ')">' + c + '</button>'; }).join('') + '</div>';
    else body = '<div class="kp-row">' + times(t.n, function (j) { return '<button type="button" class="kp-o kp-pick" data-try-tap="' + j + '" aria-pressed="false" aria-label="' + esc(t.noun) + ' ' + (j + 1) + ' of ' + t.n + ' (key point ' + n + ')">' + esc(t.item) + '<b class="kp-badge"></b></button>'; }) + '</div>';
    return '<div class="kp-try" data-try="' + i + '"><p class="kp-try-q">✋ ' + esc(t.prompt) + '</p>' + body +
      '<p class="kp-feedback' + (done ? ' good' : as && as.msg ? (as.bad ? ' bad' : ' good') : '') + '" role="status" aria-live="polite">' + (done ? '🎉 Great job! ' + esc(t.done) : as && as.msg ? esc(as.msg) : '') + '</p></div>';
  }
  function cardMarkup(k, st, showTry, as) {
    var i = st.card, p = k.points[i], n = k.points.length;
    return '<article class="kp-card" data-card="' + i + '" aria-labelledby="kp-title-' + i + '">' +
      '<div class="kp-card-top"><span class="kp-icon" aria-hidden="true">' + esc(p.icon) + '</span><p class="kp-count">Key Point ' + (i + 1) + ' of ' + n + '</p>' + '<span class="kp-progress" role="progressbar" aria-label="Key Points progress" aria-valuemin="1" aria-valuemax="' + n + '" aria-valuenow="' + (i + 1) + '" aria-valuetext="Key Point ' + (i + 1) + ' of ' + n + '"><span style="width:' + Math.round((i + 1) / n * 100) + '%"></span></span>' + (st.tried[i] === true ? '<span class="kp-tick" title="Tried">✓ Tried</span>' : '') + '</div>' +
      '<h3 class="kp-title" id="kp-title-' + i + '" tabindex="-1">' + esc(p.title) + '</h3>' + (p.text ? '<p class="kp-text">' + esc(p.text) + '</p>' : '') +
      '<div class="kp-demo" data-demo="' + i + '">' + demoMarkup(p.demo) + '<p class="kp-res" aria-live="polite"></p></div>' +
      '<div class="kp-tools">' +
        '<button type="button" class="kp-tool" data-kp-say="' + i + '" aria-label="Listen to key point ' + (i + 1) + '">🔊 Listen</button>' +
        '<button type="button" class="kp-tool" data-kp-play="' + i + '" aria-label="Replay example for key point ' + (i + 1) + '">↻ Replay Example</button>' +
        '<button type="button" class="kp-tool kp-tool-try" data-kp-try="' + i + '" aria-expanded="' + !!showTry + '" aria-label="Try it: key point ' + (i + 1) + '">✋ Try It</button>' +
      '</div>' + (showTry ? tryMarkup(p, i, st, as) : '') + '</article>' +
      '<div class="kp-nav">' +
        '<button type="button" class="btn kp-navbtn" data-kp-go="-1"' + (i === 0 ? ' disabled' : '') + ' aria-label="Previous key point">← Previous</button>' +
        '<div class="kp-dots">' + k.points.map(function (q, j) { return '<button type="button" class="kp-dot' + (st.viewed.indexOf(j) >= 0 ? ' seen' : '') + '" data-kp-card="' + j + '"' + (j === i ? ' aria-current="step"' : '') + ' aria-label="Go to key point ' + (j + 1) + (st.viewed.indexOf(j) >= 0 ? ', viewed' : '') + '">' + (j + 1) + '</button>'; }).join('') + '</div>' +
        '<button type="button" class="btn pri kp-navbtn" data-kp-go="1"' + (i === n - 1 ? ' disabled' : '') + ' aria-label="Next key point">Next →</button>' +
      '</div>';
  }
  // Practice made of short rounds, one at a time, using the same activities as Try It.
  function roundsMarkup(k, st, as) {
    var pr = k.practice, R = pr.rounds.length, r = Math.min(st.pround || 0, R - 1), a = pr.rounds[r];
    var msg = st.practiceDone ? '🎉 Great job! ' + esc(pr.done) : as.msg || '';
    return '<h3>🎮 ' + esc(pr.title) + '</h3>' +
      (st.practiceDone ? '' : '<p class="kp-round">Round ' + (r + 1) + ' of ' + R + '</p><p class="kp-try-q">✋ ' + esc(a.prompt) + '</p>' + actBody(a, as, 'practice round ' + (r + 1), 'pr')) +
      '<div class="kp-foot"><p class="kp-feedback' + (st.practiceDone ? ' good' : as.bad ? ' bad' : as.msg ? ' good' : '') + '" role="status" aria-live="polite">' + msg + '</p><button type="button" class="btn kp-navbtn" data-kp-reset aria-label="Start the practice over">↺ Start over</button></div>';
  }
  function practiceMarkup(k, st, as) {
    if (isRounds(k)) return roundsMarkup(k, st, as || newAct());
    var pr = k.practice, c = st.practice.length;
    var msg = st.practiceDone ? '🎉 Great job! ' + pr.n + ' ' + pr.noun + '! The last number you said was ' + pr.n + ', so there are ' + pr.n + '.' : c ? 'You counted ' + c + '… keep going!' : 'Tap the first one to start.';
    return '<h3>🎮 ' + esc(pr.prompt) + '</h3><div class="kp-row kp-tray">' + times(pr.n, function (i) {
      var at = st.practice.indexOf(i);
      return '<button type="button" class="kp-o kp-pick' + (at >= 0 ? ' lit' : '') + '" data-kp-tap="' + i + '" aria-pressed="' + (at >= 0) + '" aria-label="Fish ' + (i + 1) + ' of ' + pr.n + (at >= 0 ? ', counted as ' + (at + 1) : '') + '">' + esc(pr.item) + '<b class="kp-badge">' + (at >= 0 ? at + 1 : '') + '</b></button>';
    }) + '</div><div class="kp-foot"><p class="kp-feedback' + (st.practiceDone ? ' good' : '') + '" role="status" aria-live="polite">' + msg + '</p><button type="button" class="btn kp-navbtn" data-kp-reset aria-label="Start the fish counting over">↺ Start over</button></div>';
  }
  function checkMarkup(k, st) {
    return '<h3>🧠 Check My Understanding</h3>' + k.check.map(function (q, i) {
      var picked = st.check[i], answered = picked !== undefined, good = picked === q.answer;
      return '<fieldset class="kp-q"><legend>' + (i + 1) + '. ' + esc(q.q) + '</legend><div class="kp-row kp-choices">' + q.options.map(function (o, j) {
        return '<button type="button" class="kp-choice kp-choice-wide' + (picked === j ? (good ? ' good' : ' bad') : '') + '" data-kp-check="' + i + '" data-kp-opt="' + j + '" aria-pressed="' + (picked === j) + '" aria-label="Question ' + (i + 1) + ': ' + esc(o) + '">' + esc(o) + '</button>';
      }).join('') + '</div><p class="kp-feedback' + (answered ? (good ? ' good' : ' bad') : '') + '" role="status" aria-live="polite">' + (answered ? (good ? '🎉 Great job!' : '🔁 Let’s try again.') : '') + '</p></fieldset>';
    }).join('');
  }
  function gateMarkup(k, st) {
    var item = function (ok, text) { return '<li class="' + (ok ? 'ok' : '') + '"><span aria-hidden="true">' + (ok ? '✅' : '⬜') + '</span> ' + text + (ok ? '<span class="sr-only"> — done</span>' : '<span class="sr-only"> — not done yet</span>') + '</li>'; };
    var acts = k.points.filter(function (p) { return p.tryIt; }).length;
    return '<ul class="kp-gate-list">' + item(st.viewed.length === k.points.length, 'View all ' + k.points.length + ' key points (' + st.viewed.length + ' of ' + k.points.length + ')') +
      (k.requireTry ? item(triedAll(k, st), 'Do the activity on every card (' + triedCount(k, st) + ' of ' + acts + ')') : '') +
      (k.practice ? item(st.practiceDone, esc(k.practice.gate || 'Finish the fish counting')) : '') + item(checkDone(k, st), 'Answer Check My Understanding') + '</ul>';
  }

  // Open Try It panel and in-progress activities survive the app's background re-renders.
  var UI = {};
  function ui(l) { return UI[l.id] || (UI[l.id] = {showTry: false, tryState: {tap: [], order: 0}, tryAct: newAct(), prAct: newAct()}); }
  function render(l, opts) {
    var k = data(l); if (!k) return '';
    opts = opts || {};
    var st = load(l, k);
    if (st.viewed.indexOf(st.card) < 0) st.viewed.push(st.card);
    var ok = ready(k, st), vocab = (k.vocabulary || []).map(function (v) { return '<li><span class="kp-vicon" aria-hidden="true">' + esc(v[2] || '📌') + '</span><b>' + esc(v[0]) + '</b><span>' + esc(v[1]) + '</span></li>'; }).join('');
    var steps = 1 + (k.requireTry ? 1 : 0) + (k.practice ? 1 : 0) + 1, stepWord = ['', 'one', 'two', 'three', 'four'][steps] || steps;
    return '<div class="kp' + (k.level ? ' kp-' + esc(k.level) : '') + '" data-kp>' +
      '<div class="kp-hero"><div><span class="kp-tag">🌟 Big idea</span><p class="kp-big">' + esc(k.bigIdea) + '</p><p class="kp-intro">' + esc(k.intro) + '</p></div>' +
        '<button type="button" class="kp-tool kp-tool-light" data-kp-say="hero" aria-label="Listen to the big idea">🔊 Listen</button></div>' +
      '<section class="kp-deck" aria-roledescription="carousel" aria-label="Key points, one at a time" data-kp-deck>' + cardMarkup(k, st, ui(l).showTry, ui(l).tryAct) + '</section>' +
      (k.practice ? '<section class="kp-panel kp-practice' + (st.practiceDone ? ' done' : '') + '" data-practice aria-label="' + esc(isRounds(k) ? k.practice.title : 'Fish counting practice') + '">' + practiceMarkup(k, st, ui(l).prAct) + '</section>' : '') +
      '<section class="kp-panel kp-check" data-kp-checkbox aria-label="Check My Understanding">' + checkMarkup(k, st) + '</section>' +
      '<details class="kp-panel kp-more"><summary>📚 Word bank' + (k.mistake ? ', tips' : '') + (k.home ? ' and home practice' : '') + '</summary><div class="kp-more-grid">' +
        (vocab ? '<div><h4>Word bank</h4><ul class="kp-words">' + vocab + '</ul></div>' : '') +
        (k.mistake ? '<div><h4>⚠️ Watch out</h4>' + (k.mistake.fix ? '<p class="kp-wrong">✗ ' + esc(k.mistake.text) + '</p><p class="kp-right">✓ ' + esc(k.mistake.fix) + '</p>' : '<p>' + esc(k.mistake.text) + '</p>') + '</div>' : '') +
        (k.home ? '<div><h4>👪 Try at home</h4><p>' + esc(k.home) + '</p></div>' : '') + '</div></details>' +
      (k.remember ? '<p class="kp-remember">💡 <b>Remember:</b> ' + esc(k.remember) + '</p>' : '') +
      '<section class="kp-panel kp-gate" aria-label="Finish Key Points"><div data-kp-gate>' + gateMarkup(k, st) + '</div>' +
        (opts.done ? '<p class="kp-done">✅ Key Points done — the worksheet is unlocked below.</p>'
          : '<p class="kp-gate-msg" id="kp-gate-msg" role="status" aria-live="polite">' + (ok ? 'All done! You can continue.' : 'Finish the ' + stepWord + ' steps above to continue.') + '</p>' +
            '<button type="button" class="btn pri kp-unlock" id="open-points"' + (ok ? '' : ' disabled') + ' aria-describedby="kp-gate-msg">✅ I learned these — continue to worksheet</button>') +
      '</section></div>';
  }

  // Shown before the quiz is submitted: the titles, locked.
  function renderLocked(l) {
    var k = data(l); if (!k) return '';
    return '<div class="kp-locked"><p>🔒 Submit the quiz to open these Key Points:</p><ol>' + k.points.map(function (p) { return '<li><span aria-hidden="true">' + esc(p.icon) + '</span> ' + esc(p.title) + '</li>'; }).join('') + '</ol></div>';
  }

  function play(box, d, instant) {
    var demo = box.querySelector('.kp-demo'); if (!demo) return;
    var res = demo.querySelector('.kp-res');
    (demo._timers || []).forEach(clearTimeout); demo._timers = [];
    var els = Array.prototype.slice.call(demo.querySelectorAll('.kp-o'));
    els.forEach(function (e) { e.classList.remove('lit', 'last'); var b = e.querySelector('.kp-badge'); if (b) b.textContent = ''; });
    demo.classList.remove('done'); res.textContent = '';
    var order = d.order === 'rtl' ? els.slice().reverse() : els, step = instant || reduceMotion() ? 0 : 550;
    var light = function (e, i) { e.classList.add('lit'); var b = e.querySelector('.kp-badge'); if (b) b.textContent = i + 1; if (d.stressLast && i === order.length - 1) e.classList.add('last'); };
    var finish = function () { demo.classList.add('done'); res.textContent = '🎉 ' + d.result; };
    if (!step) { order.forEach(light); return finish(); }
    order.forEach(function (e, i) { demo._timers.push(setTimeout(function () { light(e, i); }, step * (i + 1))); });
    demo._timers.push(setTimeout(finish, step * (order.length + 1)));
  }

  function wire(root, l) {
    var k = data(l), box = root && root.querySelector('[data-kp]'); if (!k || !box) return;
    var st = load(l, k), u = ui(l);
    if (st.viewed.indexOf(st.card) < 0) st.viewed.push(st.card);
    persist(l, st);
    var deck = box.querySelector('[data-kp-deck]'), practice = box.querySelector('[data-practice]'), check = box.querySelector('[data-kp-checkbox]');
    var gate = box.querySelector('[data-kp-gate]'), unlock = box.querySelector('#open-points'), gateMsg = box.querySelector('#kp-gate-msg');

    function refreshGate() {
      gate.innerHTML = gateMarkup(k, st);
      if (unlock) {
        var ok = ready(k, st), was = !unlock.disabled;
        unlock.disabled = !ok;
        if (gateMsg && ok !== was) gateMsg.textContent = ok ? 'All done! You can continue to the worksheet.' : 'Finish the ' + (['', 'one', 'two', 'three', 'four'][1 + (k.requireTry ? 1 : 0) + (k.practice ? 1 : 0) + 1]) + ' steps above to continue.';
      }
    }
    function focusSel(container, sel) { var e = container.querySelector(sel); if (e) e.focus({preventScroll: false}); }
    function drawDeck(focus) {
      deck.innerHTML = cardMarkup(k, st, u.showTry, u.tryAct);
      if (u.showTry) restoreTry();
      play(deck, k.points[st.card].demo); u.played = st.card;
      if (focus) focusSel(deck, focus);
    }
    // Apply one tap to a generic activity. Returns 'done', 'good' (progress), 'bad' or ''.
    function stepAct(a, as, j) {
      if (a.type === 'choose') { as.pick = j; return j === a.answer ? 'done' : 'bad'; }
      if (a.type === 'sequence') {
        if (as.seq.indexOf(j) >= 0) return '';
        if (j !== as.seq.length) return 'bad';
        as.seq.push(j); return as.seq.length === a.steps.length ? 'done' : 'good';
      }
      if (!a.options[j].ok) return 'bad';
      if (as.sel.indexOf(j) < 0) as.sel.push(j);
      return as.sel.length === a.options.filter(function (o) { return o.ok; }).length ? 'done' : 'good';
    }
    var AGAIN = {choose: 'Let’s try again.', sequence: 'Let’s try again. What comes next?', select: 'Let’s try again. Look for the ones that match.'};
    function onAct(t) {
      var scope = t.getAttribute('data-act'), j = +t.getAttribute('data-act-opt'), sel = '[data-act="' + scope + '"][data-act-opt="' + j + '"]';
      if (scope === 'try') {
        var a = k.points[st.card].tryIt, r = stepAct(a, u.tryAct, j), area = deck.querySelector('.kp-try');
        if (area) { area.outerHTML = tryMarkup(k.points[st.card], st.card, st, u.tryAct); focusSel(deck, sel); }
        if (r === 'done') tried(a);
        else if (r === 'bad') { tryFeedback('🔁 ' + AGAIN[a.type], false); speak('Let’s try again.'); }
        else if (r === 'good') tryFeedback(a.type === 'sequence' ? 'Step ' + u.tryAct.seq.length + ' — keep going!' : 'Yes! Keep going.', true);
        return;
      }
      if (st.practiceDone) return;
      var R = k.practice.rounds, cur = R[st.pround], res = stepAct(cur, u.prAct, j), focus = sel;
      if (res === 'done') {
        if (st.pround < R.length - 1) { st.pround++; u.prAct = newAct(); u.prAct.msg = '🎉 Great job! ' + (cur.done || '') + ' Next round!'; focus = '[data-act="pr"]'; speak('Great job!'); }
        else { st.practiceDone = true; focus = '[data-kp-reset]'; speak('Great job! ' + (k.practice.done || '')); }
        persist(l, st);
      } else if (res === 'bad') { u.prAct.bad = true; u.prAct.msg = '🔁 ' + AGAIN[cur.type]; speak('Let’s try again.'); }
      else if (res === 'good') { u.prAct.bad = false; u.prAct.msg = cur.type === 'sequence' ? 'Step ' + u.prAct.seq.length + ' — keep going!' : 'Yes! Keep going.'; }
      practice.innerHTML = practiceMarkup(k, st, u.prAct); practice.classList.toggle('done', st.practiceDone);
      focusSel(practice, focus);
      refreshGate();
    }
    function goCard(i) {
      st.card = Math.min(Math.max(i, 0), k.points.length - 1); u.showTry = false; u.tryState = {tap: [], order: 0}; u.tryAct = newAct();
      if (st.viewed.indexOf(st.card) < 0) st.viewed.push(st.card);
      persist(l, st); drawDeck('#kp-title-' + st.card); refreshGate();
    }
    function restoreTry() {
      var t = k.points[st.card].tryIt, area = deck.querySelector('.kp-try'); if (!area) return;
      if (t.type === 'tap') area.querySelectorAll('[data-try-tap]').forEach(function (b) {
        var at = u.tryState.tap.indexOf(+b.getAttribute('data-try-tap'));
        b.classList.toggle('lit', at >= 0); b.setAttribute('aria-pressed', at >= 0); b.querySelector('.kp-badge').textContent = at >= 0 ? at + 1 : '';
      });
      if (t.type === 'order') area.querySelectorAll('[data-try-order]').forEach(function (b) { b.classList.toggle('lit', +b.getAttribute('data-try-order') <= u.tryState.order); });
    }
    function tryFeedback(text, good) {
      u.tryAct.msg = text; u.tryAct.bad = !good;   // kept so a background re-render shows the same message
      var f = deck.querySelector('.kp-try .kp-feedback'); if (!f) return;
      f.className = 'kp-feedback ' + (good ? 'good' : 'bad'); f.textContent = text;
    }
    function tried(t) {
      st.tried[st.card] = true; persist(l, st); tryFeedback('🎉 Great job! ' + t.done, true); speak('Great job! ' + t.done); refreshGate();
      var top = deck.querySelector('.kp-card-top'); if (top && !top.querySelector('.kp-tick')) top.insertAdjacentHTML('beforeend', '<span class="kp-tick">✓ Tried</span>');
    }

    box.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t || !box.contains(t) || t.disabled) return;
      if (t.hasAttribute('data-kp-say')) {
        var key = t.getAttribute('data-kp-say'), pt = k.points[+key];
        var said = key === 'hero' ? k.bigIdea + ' ' + k.intro : pt.title + '. ' + (pt.text || '') + (pt.demo && pt.demo.say ? ' ' + pt.demo.say : '');
        if (!speak(said)) t.setAttribute('title', 'Read aloud is not available on this device');
        return;
      }
      if (t.hasAttribute('data-kp-play')) return play(deck, k.points[+t.getAttribute('data-kp-play')].demo);
      if (t.hasAttribute('data-kp-try')) { u.showTry = !u.showTry; u.tryState = {tap: [], order: 0}; u.tryAct = newAct(); return drawDeck(u.showTry ? '.kp-try .kp-pick, .kp-try .kp-choice' : '[data-kp-try]'); }
      if (t.hasAttribute('data-kp-go')) return goCard(st.card + +t.getAttribute('data-kp-go'));
      if (t.hasAttribute('data-kp-card')) return goCard(+t.getAttribute('data-kp-card'));
      if (t.hasAttribute('data-act-opt')) return onAct(t);
      if (t.hasAttribute('data-kp-reset') && isRounds(k)) {
        st.pround = 0; st.practiceDone = false; u.prAct = newAct(); persist(l, st);
        practice.innerHTML = practiceMarkup(k, st, u.prAct); practice.classList.remove('done');
        focusSel(practice, '[data-act="pr"]'); return refreshGate();
      }
      var tt = k.points[st.card].tryIt;
      if (t.hasAttribute('data-try-tap')) {
        var j = +t.getAttribute('data-try-tap'), at = u.tryState.tap.indexOf(j);
        if (at >= 0) u.tryState.tap.splice(at, 1); else u.tryState.tap.push(j);
        restoreTry();
        if (u.tryState.tap.length === tt.n) tried(tt); else tryFeedback(u.tryState.tap.length ? 'You counted ' + u.tryState.tap.length + '… keep going!' : '', true);
        return;
      }
      if (t.hasAttribute('data-try-order')) {
        var v = +t.getAttribute('data-try-order');
        if (v === u.tryState.order + 1) { u.tryState.order = v; restoreTry(); if (v === tt.n) tried(tt); else tryFeedback(String(v), true); }
        else tryFeedback('🔁 Let’s try again. Which number comes after ' + u.tryState.order + '?', false);
        return;
      }
      if (t.hasAttribute('data-try-choice')) {
        var right = +t.getAttribute('data-try-choice') === tt.n;
        deck.querySelectorAll('[data-try-choice]').forEach(function (b) { b.classList.remove('good', 'bad'); b.setAttribute('aria-pressed', b === t); });
        t.classList.add(right ? 'good' : 'bad');
        if (right) tried(tt); else { tryFeedback('🔁 Let’s try again. Count each one, then choose.', false); speak('Let’s try again.'); }
        return;
      }
      if (t.hasAttribute('data-kp-tap') || t.hasAttribute('data-kp-reset')) {
        if (t.hasAttribute('data-kp-reset')) { st.practice = []; st.practiceDone = false; }
        else if (!st.practiceDone) { var f = +t.getAttribute('data-kp-tap'), pos = st.practice.indexOf(f); if (pos >= 0) st.practice.splice(pos, 1); else st.practice.push(f); }
        if (st.practice.length === k.practice.n && !st.practiceDone) { st.practiceDone = true; speak('Great job! There are ' + k.practice.n + '!'); }
        persist(l, st);
        var focusTap = t.getAttribute('data-kp-tap');
        practice.innerHTML = practiceMarkup(k, st); practice.classList.toggle('done', st.practiceDone);
        focusSel(practice, focusTap !== null ? '[data-kp-tap="' + focusTap + '"]' : '[data-kp-reset]');
        return refreshGate();
      }
      if (t.hasAttribute('data-kp-check')) {
        var qi = +t.getAttribute('data-kp-check'), oi = +t.getAttribute('data-kp-opt');
        st.check[qi] = oi; persist(l, st);
        check.innerHTML = checkMarkup(k, st);
        focusSel(check, '[data-kp-check="' + qi + '"][data-kp-opt="' + oi + '"]');
        speak(oi === k.check[qi].answer ? 'Great job!' : 'Let’s try again.');
        return refreshGate();
      }
    });
    // Arrow keys move between cards while focus is on the card (not inside an activity).
    deck.addEventListener('keydown', function (e) {
      if (e.target.closest('.kp-try') || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault(); goCard(st.card + (e.key === 'ArrowRight' ? 1 : -1));
    });
    if (u.showTry) restoreTry();
    // A background re-render shows an example that already played in its finished state instead of restarting it.
    play(deck, k.points[st.card].demo, u.played === st.card); u.played = st.card;
    refreshGate();
    box.setAttribute('data-focus-key', 'kp:' + l.id);
    holdRenders(box);
    restoreFocus(box, 'kp:' + l.id);
  }

  window.XAKeyPoints = {
    has: function (l) { return !!data(l); },
    points: function (l) { var k = data(l); return k ? k.points.map(function (p) { return p.text ? p.title + ': ' + p.text : p.title; }) : []; },
    ready: function (l) { var k = data(l); return !!k && ready(k, load(l, k)); },
    render: render, renderLocked: renderLocked, wire: wire
  };
}());
