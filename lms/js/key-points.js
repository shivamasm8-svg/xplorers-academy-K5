/* Interactive Key Points: one card at a time with an animated example and a short
   "Try it" activity, the fish-counting practice, and an ungraded understanding check.
   The "continue to worksheet" button unlocks only after every card is viewed, the
   practice is finished and the check is answered. Progress is saved per learner.
   Content: js/math-key-points.js. */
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
    return {card: Math.min(Math.max(+s.card || 0, 0), n - 1), viewed: (Array.isArray(s.viewed) ? s.viewed : []).filter(function (i) { return i >= 0 && i < n; }),
      tried: s.tried && typeof s.tried === 'object' ? s.tried : {}, practice: Array.isArray(s.practice) ? s.practice.filter(function (i) { return i >= 0 && i < k.practice.n; }) : [],
      practiceDone: !!s.practiceDone, check: s.check && typeof s.check === 'object' ? s.check : {}};
  }
  function persist(l, st) { try { localStorage.setItem(storeKey(l), JSON.stringify(st)); } catch (_) {} }
  function checkDone(k, st) { return k.check.every(function (q, i) { return st.check[i] === q.answer; }); }
  function ready(k, st) { return st.viewed.length === k.points.length && st.practiceDone && checkDone(k, st); }

  /* ---------- markup ---------- */
  function demoMarkup(d) {
    if (d.type === 'strip') return '<div class="kp-row kp-strip">' + times(d.n, function (i) { return '<span class="kp-o kp-numtile">' + (i + 1) + '</span>'; }) + '</div>';
    if (d.type === 'match') return '<div class="kp-match"><span class="kp-numeral">' + d.numeral + '</span><span class="kp-eq" aria-hidden="true">=</span><div class="kp-row">' + times(d.numeral, function () { return '<span class="kp-o">' + esc(d.item) + '<b class="kp-badge"></b></span>'; }) + '</div></div>';
    return '<div class="kp-row">' + times(d.n, function () { return '<span class="kp-o">' + esc(d.item) + '<b class="kp-badge"></b></span>'; }) + '</div>';
  }
  function tryMarkup(p, i, st) {
    var t = p.tryIt, done = st.tried[i] === true, n = i + 1, body;
    if (t.type === 'order') body = '<div class="kp-row kp-order">' + times(t.n, function (j) { return '<button type="button" class="kp-o kp-numtile kp-pick" data-try-order="' + (j + 1) + '" aria-label="Number ' + (j + 1) + ' (key point ' + n + ')">' + (j + 1) + '</button>'; }) + '</div>';
    else if (t.type === 'howMany') body = '<div class="kp-row" aria-hidden="true">' + times(t.n, function () { return '<span class="kp-o">' + esc(t.item) + '</span>'; }) + '</div>' +
      '<div class="kp-row kp-choices" role="group" aria-label="Choose how many">' + t.choices.map(function (c) { return '<button type="button" class="kp-choice" data-try-choice="' + c + '" aria-label="' + c + ' ' + esc(t.noun) + ' (key point ' + n + ')">' + c + '</button>'; }).join('') + '</div>';
    else body = '<div class="kp-row">' + times(t.n, function (j) { return '<button type="button" class="kp-o kp-pick" data-try-tap="' + j + '" aria-pressed="false" aria-label="' + esc(t.noun) + ' ' + (j + 1) + ' of ' + t.n + ' (key point ' + n + ')">' + esc(t.item) + '<b class="kp-badge"></b></button>'; }) + '</div>';
    return '<div class="kp-try" data-try="' + i + '"><p class="kp-try-q">✋ ' + esc(t.prompt) + '</p>' + body +
      '<p class="kp-feedback' + (done ? ' good' : '') + '" role="status" aria-live="polite">' + (done ? '🎉 Great job! ' + esc(t.done) : '') + '</p></div>';
  }
  function cardMarkup(k, st, showTry) {
    var i = st.card, p = k.points[i], n = k.points.length;
    return '<article class="kp-card" data-card="' + i + '" aria-labelledby="kp-title-' + i + '">' +
      '<div class="kp-card-top"><span class="kp-icon" aria-hidden="true">' + esc(p.icon) + '</span><p class="kp-count">Key Point ' + (i + 1) + ' of ' + n + '</p>' + (st.tried[i] === true ? '<span class="kp-tick" title="Tried">✓ Tried</span>' : '') + '</div>' +
      '<h3 class="kp-title" id="kp-title-' + i + '" tabindex="-1">' + esc(p.title) + '</h3><p class="kp-text">' + esc(p.text) + '</p>' +
      '<div class="kp-demo" data-demo="' + i + '">' + demoMarkup(p.demo) + '<p class="kp-res" aria-live="polite"></p></div>' +
      '<div class="kp-tools">' +
        '<button type="button" class="kp-tool" data-kp-say="' + i + '" aria-label="Listen to key point ' + (i + 1) + '">🔊 Listen</button>' +
        '<button type="button" class="kp-tool" data-kp-play="' + i + '" aria-label="Replay example for key point ' + (i + 1) + '">↻ Replay Example</button>' +
        '<button type="button" class="kp-tool kp-tool-try" data-kp-try="' + i + '" aria-expanded="' + !!showTry + '" aria-label="Try it: key point ' + (i + 1) + '">✋ Try It</button>' +
      '</div>' + (showTry ? tryMarkup(p, i, st) : '') + '</article>' +
      '<div class="kp-nav">' +
        '<button type="button" class="btn kp-navbtn" data-kp-go="-1"' + (i === 0 ? ' disabled' : '') + ' aria-label="Previous key point">← Previous</button>' +
        '<div class="kp-dots">' + k.points.map(function (q, j) { return '<button type="button" class="kp-dot' + (st.viewed.indexOf(j) >= 0 ? ' seen' : '') + '" data-kp-card="' + j + '"' + (j === i ? ' aria-current="step"' : '') + ' aria-label="Go to key point ' + (j + 1) + (st.viewed.indexOf(j) >= 0 ? ', viewed' : '') + '">' + (j + 1) + '</button>'; }).join('') + '</div>' +
        '<button type="button" class="btn pri kp-navbtn" data-kp-go="1"' + (i === n - 1 ? ' disabled' : '') + ' aria-label="Next key point">Next →</button>' +
      '</div>';
  }
  function practiceMarkup(k, st) {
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
    return '<ul class="kp-gate-list">' + item(st.viewed.length === k.points.length, 'View all ' + k.points.length + ' key points (' + st.viewed.length + ' of ' + k.points.length + ')') +
      item(st.practiceDone, 'Finish the fish counting') + item(checkDone(k, st), 'Answer Check My Understanding') + '</ul>';
  }

  function render(l, opts) {
    var k = data(l); if (!k) return '';
    opts = opts || {};
    var st = load(l, k);
    if (st.viewed.indexOf(st.card) < 0) st.viewed.push(st.card);
    var ok = ready(k, st), vocab = (k.vocabulary || []).map(function (v) { return '<li><span class="kp-vicon" aria-hidden="true">' + esc(v[2] || '📌') + '</span><b>' + esc(v[0]) + '</b><span>' + esc(v[1]) + '</span></li>'; }).join('');
    return '<div class="kp" data-kp>' +
      '<div class="kp-hero"><div><span class="kp-tag">🌟 Big idea</span><p class="kp-big">' + esc(k.bigIdea) + '</p><p class="kp-intro">' + esc(k.intro) + '</p></div>' +
        '<button type="button" class="kp-tool kp-tool-light" data-kp-say="hero" aria-label="Listen to the big idea">🔊 Listen</button></div>' +
      '<section class="kp-deck" aria-roledescription="carousel" aria-label="Key points, one at a time" data-kp-deck>' + cardMarkup(k, st, false) + '</section>' +
      '<section class="kp-panel kp-practice' + (st.practiceDone ? ' done' : '') + '" data-practice aria-label="Fish counting practice">' + practiceMarkup(k, st) + '</section>' +
      '<section class="kp-panel kp-check" data-kp-checkbox aria-label="Check My Understanding">' + checkMarkup(k, st) + '</section>' +
      '<details class="kp-panel kp-more"><summary>📚 Word bank, tips and home practice</summary><div class="kp-more-grid">' +
        (vocab ? '<div><h4>Word bank</h4><ul class="kp-words">' + vocab + '</ul></div>' : '') +
        (k.mistake ? '<div><h4>⚠️ Watch out</h4><p class="kp-wrong">✗ ' + esc(k.mistake.text) + '</p><p class="kp-right">✓ ' + esc(k.mistake.fix) + '</p></div>' : '') +
        (k.home ? '<div><h4>👪 Try at home</h4><p>' + esc(k.home) + '</p></div>' : '') + '</div></details>' +
      (k.remember ? '<p class="kp-remember">💡 <b>Remember:</b> ' + esc(k.remember) + '</p>' : '') +
      '<section class="kp-panel kp-gate" aria-label="Finish Key Points"><div data-kp-gate>' + gateMarkup(k, st) + '</div>' +
        (opts.done ? '<p class="kp-done">✅ Key Points done — the worksheet is unlocked below.</p>'
          : '<p class="kp-gate-msg" id="kp-gate-msg" role="status" aria-live="polite">' + (ok ? 'All done! You can continue.' : 'Finish the three steps above to continue.') + '</p>' +
            '<button type="button" class="btn pri kp-unlock" id="open-points"' + (ok ? '' : ' disabled') + ' aria-describedby="kp-gate-msg">✅ I learned these — continue to worksheet</button>') +
      '</section></div>';
  }

  // Shown before the quiz is submitted: the titles, locked.
  function renderLocked(l) {
    var k = data(l); if (!k) return '';
    return '<div class="kp-locked"><p>🔒 Submit the quiz to open these Key Points:</p><ol>' + k.points.map(function (p) { return '<li><span aria-hidden="true">' + esc(p.icon) + '</span> ' + esc(p.title) + '</li>'; }).join('') + '</ol></div>';
  }

  function play(box, d) {
    var demo = box.querySelector('.kp-demo'); if (!demo) return;
    var res = demo.querySelector('.kp-res');
    (demo._timers || []).forEach(clearTimeout); demo._timers = [];
    var els = Array.prototype.slice.call(demo.querySelectorAll('.kp-o'));
    els.forEach(function (e) { e.classList.remove('lit', 'last'); var b = e.querySelector('.kp-badge'); if (b) b.textContent = ''; });
    demo.classList.remove('done'); res.textContent = '';
    var order = d.order === 'rtl' ? els.slice().reverse() : els, step = reduceMotion() ? 0 : 550;
    var light = function (e, i) { e.classList.add('lit'); var b = e.querySelector('.kp-badge'); if (b) b.textContent = i + 1; if (d.stressLast && i === order.length - 1) e.classList.add('last'); };
    var finish = function () { demo.classList.add('done'); res.textContent = '🎉 ' + d.result; };
    if (!step) { order.forEach(light); return finish(); }
    order.forEach(function (e, i) { demo._timers.push(setTimeout(function () { light(e, i); }, step * (i + 1))); });
    demo._timers.push(setTimeout(finish, step * (order.length + 1)));
  }

  function wire(root, l) {
    var k = data(l), box = root && root.querySelector('[data-kp]'); if (!k || !box) return;
    var st = load(l, k), showTry = false, tryState = {tap: [], order: 0};
    if (st.viewed.indexOf(st.card) < 0) st.viewed.push(st.card);
    persist(l, st);
    var deck = box.querySelector('[data-kp-deck]'), practice = box.querySelector('[data-practice]'), check = box.querySelector('[data-kp-checkbox]');
    var gate = box.querySelector('[data-kp-gate]'), unlock = box.querySelector('#open-points'), gateMsg = box.querySelector('#kp-gate-msg');

    function refreshGate() {
      gate.innerHTML = gateMarkup(k, st);
      if (unlock) {
        var ok = ready(k, st), was = !unlock.disabled;
        unlock.disabled = !ok;
        if (gateMsg && ok !== was) gateMsg.textContent = ok ? 'All done! You can continue to the worksheet.' : 'Finish the three steps above to continue.';
      }
    }
    function focusSel(container, sel) { var e = container.querySelector(sel); if (e) e.focus({preventScroll: false}); }
    function drawDeck(focus) {
      deck.innerHTML = cardMarkup(k, st, showTry);
      if (showTry) restoreTry();
      play(deck, k.points[st.card].demo);
      if (focus) focusSel(deck, focus);
    }
    function goCard(i) {
      st.card = Math.min(Math.max(i, 0), k.points.length - 1); showTry = false; tryState = {tap: [], order: 0};
      if (st.viewed.indexOf(st.card) < 0) st.viewed.push(st.card);
      persist(l, st); drawDeck('#kp-title-' + st.card); refreshGate();
    }
    function restoreTry() {
      var t = k.points[st.card].tryIt, area = deck.querySelector('.kp-try'); if (!area) return;
      if (t.type === 'tap') area.querySelectorAll('[data-try-tap]').forEach(function (b) {
        var at = tryState.tap.indexOf(+b.getAttribute('data-try-tap'));
        b.classList.toggle('lit', at >= 0); b.setAttribute('aria-pressed', at >= 0); b.querySelector('.kp-badge').textContent = at >= 0 ? at + 1 : '';
      });
      if (t.type === 'order') area.querySelectorAll('[data-try-order]').forEach(function (b) { b.classList.toggle('lit', +b.getAttribute('data-try-order') <= tryState.order); });
    }
    function tryFeedback(text, good) {
      var f = deck.querySelector('.kp-try .kp-feedback'); if (!f) return;
      f.className = 'kp-feedback ' + (good ? 'good' : 'bad'); f.textContent = text;
    }
    function tried(t) {
      st.tried[st.card] = true; persist(l, st); tryFeedback('🎉 Great job! ' + t.done, true); speak('Great job! ' + t.done);
      var top = deck.querySelector('.kp-card-top'); if (top && !top.querySelector('.kp-tick')) top.insertAdjacentHTML('beforeend', '<span class="kp-tick">✓ Tried</span>');
    }

    box.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t || !box.contains(t) || t.disabled) return;
      if (t.hasAttribute('data-kp-say')) {
        var key = t.getAttribute('data-kp-say'), pt = k.points[+key];
        if (!speak(key === 'hero' ? k.bigIdea + ' ' + k.intro : pt.title + '. ' + pt.text)) t.setAttribute('title', 'Read aloud is not available on this device');
        return;
      }
      if (t.hasAttribute('data-kp-play')) return play(deck, k.points[+t.getAttribute('data-kp-play')].demo);
      if (t.hasAttribute('data-kp-try')) { showTry = !showTry; tryState = {tap: [], order: 0}; return drawDeck(showTry ? '.kp-try .kp-pick, .kp-try .kp-choice' : '[data-kp-try]'); }
      if (t.hasAttribute('data-kp-go')) return goCard(st.card + +t.getAttribute('data-kp-go'));
      if (t.hasAttribute('data-kp-card')) return goCard(+t.getAttribute('data-kp-card'));
      var tt = k.points[st.card].tryIt;
      if (t.hasAttribute('data-try-tap')) {
        var j = +t.getAttribute('data-try-tap'), at = tryState.tap.indexOf(j);
        if (at >= 0) tryState.tap.splice(at, 1); else tryState.tap.push(j);
        restoreTry();
        if (tryState.tap.length === tt.n) tried(tt); else tryFeedback(tryState.tap.length ? 'You counted ' + tryState.tap.length + '… keep going!' : '', true);
        return;
      }
      if (t.hasAttribute('data-try-order')) {
        var v = +t.getAttribute('data-try-order');
        if (v === tryState.order + 1) { tryState.order = v; restoreTry(); if (v === tt.n) tried(tt); else tryFeedback(String(v), true); }
        else tryFeedback('🔁 Let’s try again. Which number comes after ' + tryState.order + '?', false);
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
    play(deck, k.points[st.card].demo);
    refreshGate();
    box.setAttribute('data-focus-key', 'kp:' + l.id);
    restoreFocus(box, 'kp:' + l.id);
  }

  window.XAKeyPoints = {
    has: function (l) { return !!data(l); },
    points: function (l) { var k = data(l); return k ? k.points.map(function (p) { return p.title + ': ' + p.text; }) : []; },
    ready: function (l) { var k = data(l); return !!k && ready(k, load(l, k)); },
    render: render, renderLocked: renderLocked, wire: wire
  };
}());
