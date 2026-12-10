/* Interactive worksheet: start screen, one question at a time, review, submit and results.
   Works with touch, mouse, pen and keyboard. The page never holds correct answers: the
   school server grades a complete submission and returns only correct/incorrect status,
   the score and completion (see lms/server/interactive-worksheets.js). */
(function () {
  'use strict';
  var LESSONS = {'pre-k-math-lesson-1': true};
  var NUMBERS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
  // Friendly pictures for the shapes and story nouns used in the printed problems.
  var NOUN_EMOJI = {dots: '🔴', dot: '🔴', stars: '⭐', star: '⭐', squares: '🟦', square: '🟦', circles: '🟢', circle: '🟢', carefully: '🔵',
    cows: '🐄', cow: '🐄', birds: '🐦', bird: '🐦', crayons: '🖍️', crayon: '🖍️', apples: '🍎', apple: '🍎', fish: '🐟', ducks: '🦆', duck: '🦆'};
  var SHAPE_EMOJI = {'●': '🔴', '★': '⭐', '■': '🟦', '▲': '🔺', '◆': '🔷', '♥': '❤️'};
  // Hints teach the counting strategy from the Key Points; they never contain an answer.
  var HINTS = {
    count: 'Touch each picture as you count it. Say one number for each one. The last number you say tells how many.',
    choice: 'Say the number word out loud. Then find the number that matches it.',
    dots: 'Draw one dot at a time. Say a number for each dot you draw. Stop when you reach the number in the question.',
    story: 'Tap each picture as you count it, or show the number with your fingers. Then choose that number.',
    challenge: 'Count slowly. Touch each one only once, and do not skip any.'
  };
  var MINUTES_PER_QUESTION = 1;
  var justSubmitted = {};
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
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var reduceMotion = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };

  function server() {
    var S = window.XPSync;
    return S && S.transport && String(S.transport.id || '').indexOf('server:') === 0 && S.token ? S.transport : null;
  }
  function readLocal(k) { try { return JSON.parse(localStorage.getItem(k)) || null; } catch (_) { return null; } }
  function writeLocal(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  // Turn transport errors into messages a teacher or parent can act on.
  function friendly(e, action) {
    var s = e && e.status;
    if (s === 404) return 'The school server needs a restart to turn on worksheet ' + action + '. Your answers are saved on this device.';
    if (s === 401) return 'Please sign in again to ' + action.replace(/ing$/, '') + '. Your answers are saved on this device.';
    if (s === 400 && e.message) return e.message;
    if (s === 409) return 'This worksheet was already submitted.';
    if (!s) return 'Cannot reach the school server. Check the Wi-Fi, then try again. Your answers are saved on this device.';
    return (e && e.message) || 'Something went wrong. Try again.';
  }

  // Turn a printed problem into an on-screen activity. Problems carry no answers.
  function activity(p, i) {
    var q = String(p.q || ''), section = p.section || '', m;
    var it = {index: i, section: section, prompt: q, speak: q, kind: 'pad', tag: '🔢 Count', hint: HINTS.count, objects: null};
    if ((m = q.match(/^(Circle the number for [^:]+):\s*([\d,\s]+)\.?$/i))) {
      it.kind = 'choice'; it.tag = '🎯 Find the number'; it.hint = HINTS.choice; it.prompt = m[1] + '.'; it.speak = it.prompt;
      it.choices = m[2].split(/\s*,\s*/).filter(Boolean);
    } else if (/^Draw \d+ dots?\b/i.test(q)) {
      it.kind = 'dots'; it.tag = '✏️ Draw'; it.hint = HINTS.dots;
    } else if ((m = q.match(/^(.*?):\s*([●★■▲◆♥](?:\s+[●★■▲◆♥])*)\s*\.?$/))) {
      var noun = (m[1].match(/(\w+)\s*$/) || [])[1] || '', shapes = m[2].split(/\s+/);
      it.prompt = m[1] + '.'; it.speak = m[1];
      it.objects = shapes.map(function (s) { return NOUN_EMOJI[noun.toLowerCase()] || SHAPE_EMOJI[s] || s; });
    } else if ((m = q.match(/\b(\d+)\s+([a-z]+)\b/i)) && NOUN_EMOJI[m[2].toLowerCase()]) {
      it.tag = '📖 Story problem'; it.hint = HINTS.story;
      it.objects = Array.apply(null, Array(Math.min(+m[1], 12))).map(function () { return NOUN_EMOJI[m[2].toLowerCase()]; });
    }
    if (/challenge/i.test(section)) { it.tag = '🏆 Challenge'; it.hint = HINTS.challenge; }
    return it;
  }

  function mount(opts) {
    var l = opts.lesson, root = opts.root, keySlot = opts.keySlot, me = opts.me || {};
    var problems = (l.worksheet && l.worksheet.problems) || [];
    var items = problems.map(activity), n = items.length;
    var localKey = 'xa.iws.' + (me.id || 'guest') + '.' + l.id, doneKey = localKey + '.submitted';
    var st = readLocal(localKey) || {};
    st.answers = Array.isArray(st.answers) && st.answers.length === n ? st.answers.map(String) : items.map(function () { return ''; });
    st.flags = Array.isArray(st.flags) && st.flags.length === n ? st.flags.map(Boolean) : items.map(function () { return false; });
    st.dots = st.dots && typeof st.dots === 'object' ? st.dots : {};
    st.started = !!st.started;
    st.step = typeof st.step === 'number' ? Math.min(Math.max(st.step, 0), n) : 0;
    var shownStep = -1, counted = {}, hintOpen = {}, submitted = readLocal(doneKey), busy = false, timer = null, submitError = '', celebrate = !!justSubmitted[l.id];
    delete justSubmitted[l.id];

    function firstOpen() { for (var i = 0; i < n; i++) if (!st.answers[i]) return i; return n; }
    function answered() { return st.answers.filter(Boolean).length; }
    function saveLocal() { st.updatedAt = new Date().toISOString(); writeLocal(localKey, {answers: st.answers, flags: st.flags, dots: st.dots, step: st.step, started: st.started, updatedAt: st.updatedAt}); }

    // Focus to carry over if this mount replaces a worksheet that had focus.
    root.setAttribute('data-focus-key', 'iws:' + l.id);
    /* ---------- persistent shell: header, live regions and body ---------- */
    root.innerHTML = '<div class="iws-head"><b class="iws-title">✏️ Worksheet · ' + esc(l.title) + '</b><span class="iws-status" role="status" aria-live="polite"></span></div>' +
      '<p class="iws-alert-live sr-only" role="alert" aria-live="assertive"></p><div class="iws-body"></div>';
    var body = root.querySelector('.iws-body'), statusEl = root.querySelector('.iws-status'), alertEl = root.querySelector('.iws-alert-live');
    function setStatus(text, tone) { statusEl.textContent = text; statusEl.className = 'iws-status ' + (tone || ''); }
    function announce(text) { alertEl.textContent = ''; setTimeout(function () { alertEl.textContent = text; }, 30); }
    function offline() { setStatus('📴 Offline — saved on this device', 'warn'); }

    function sync() {
      clearTimeout(timer);
      saveLocal();
      var T = server();
      if (!T) return offline();
      setStatus('💾 Saving…');
      timer = setTimeout(function () {
        T.post('/api/worksheet/draft', {lessonId: l.id, answers: st.answers, flags: st.flags}).then(function () { setStatus('✅ Saved', 'ok'); }).catch(offline);
      }, 400);
    }
    function speak(text) {
      if (!('speechSynthesis' in window)) { announce('Read aloud is not available on this device.'); return; }
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text).replace(/[●★■▲◆♥]/g, '')); u.rate = 0.9; speechSynthesis.speak(u);
    }

    /* ---------- screens ---------- */
    function progressBar() {
      var done = answered(), pct = Math.round(done / n * 100);
      return '<div class="iws-progress"><div class="iws-bar" role="progressbar" aria-label="Questions answered" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + done + '" aria-valuetext="' + done + ' of ' + n + ' answered"><span style="width:' + pct + '%"></span></div>' +
        '<span class="iws-progress-text">' + done + ' of ' + n + ' answered</span></div>';
    }
    function stepButtons() {
      return '<nav class="iws-steps" aria-label="Worksheet questions">' + items.map(function (it, i) {
        var a = !!st.answers[i], f = st.flags[i], cur = i === st.step;
        return '<button type="button" class="iws-step' + (a ? ' done' : '') + (f ? ' flagged' : '') + '" data-jump="' + i + '"' + (cur ? ' aria-current="step"' : '') +
          ' aria-label="Question ' + (i + 1) + (a ? ', answered' : ', not answered') + (f ? ', flagged for review' : '') + '">' + (f ? '🚩' : a && !cur ? '✓' : i + 1) + '</button>';
      }).join('') + '<button type="button" class="iws-step review" data-review' + (st.step === n ? ' aria-current="step"' : '') + ' aria-label="Review answers">📋</button></nav>';
    }
    function optionTile(value, a, extra, k, i) {
      var sel = a === value;
      return '<button type="button" class="iws-opt' + (extra || '') + (sel ? ' sel' : '') + '" style="--i:' + k + '" aria-pressed="' + sel + '" data-val="' + esc(value) + '" aria-label="Answer ' + esc(value) + ' for question ' + (i + 1) + '">' +
        '<span class="iws-opt-v" aria-hidden="true">' + esc(value) + '</span>' + (sel ? '<span class="iws-opt-check" aria-hidden="true">✓</span>' : '') + '</button>';
    }
    function answerZone(it) {
      var a = st.answers[it.index], q = it.index + 1, inner;
      if (it.kind === 'choice') inner = '<div class="iws-choices" role="group" aria-label="Choose a number for question ' + q + '">' + it.choices.map(function (c, k) { return optionTile(c, a, ' big', k, it.index); }).join('') + '</div>';
      else if (it.kind === 'dots') {
        var dots = st.dots[it.index] || [], want = +a || 0;
        if (dots.length !== want) { dots = []; for (var k = 0; k < want; k++) dots.push([8 + (k % 8) * 12, 30 + Math.floor(k / 8) * 35]); st.dots[it.index] = dots; }
        inner = '<div class="iws-canvas" data-canvas tabindex="0" role="button" aria-label="Drawing space for question ' + q + '. Tap, or press Enter, to draw a dot. ' + dots.length + ' drawn.">' +
          (dots.length ? '' : '<span class="iws-canvas-empty">Tap here to draw ✏️</span>') +
          dots.map(function (d) { return '<span class="iws-drawn" style="left:' + d[0] + '%;top:' + d[1] + '%"></span>'; }).join('') + '</div>' +
          '<div class="iws-row"><span class="iws-count">Dots drawn: <b>' + dots.length + '</b></span><button type="button" class="btn iws-tool" data-undo aria-label="Undo the last dot in question ' + q + '">↶ Undo dot</button></div>';
      } else inner = '<div class="iws-pad" role="group" aria-label="Choose a number for question ' + q + '">' + NUMBERS.map(function (x, k) { return optionTile(x, a, '', k, it.index); }).join('') + '</div>';
      return '<div class="iws-answer-zone"><p class="iws-answer-label">' + (it.kind === 'dots' ? '✏️ Draw your answer' : '👇 Choose your answer') + '</p>' + inner +
        '<div class="iws-row iws-picked-row"><p class="iws-picked">' + (a ? '<span class="iws-pill-ans">Your answer: ' + esc(a) + '</span>' : '<span class="iws-pending">Not answered yet</span>') + '</p>' +
        '<button type="button" class="btn iws-tool" data-clear' + (a ? '' : ' disabled') + ' aria-label="Clear the answer to question ' + q + '">🧽 Clear Answer</button></div></div>';
    }
    function startScreen() {
      var any = answered() > 0, mins = Math.max(5, n * MINUTES_PER_QUESTION);
      return '<section class="iws-card iws-start" aria-labelledby="iws-start-title"><p class="iws-kicker">✏️ Practice worksheet</p>' +
        '<h3 id="iws-start-title" class="iws-heading" tabindex="-1">' + esc(l.title) + '</h3>' +
        (l.objective ? '<p class="iws-objective"><b>Goal:</b> ' + esc(l.objective) + '</p>' : '') +
        '<ul class="iws-facts"><li><span aria-hidden="true">📝</span> ' + n + ' questions</li><li><span aria-hidden="true">⏱️</span> About ' + mins + ' minutes</li><li><span aria-hidden="true">👆</span> Count, tap and draw</li></ul>' +
        (any ? '<p class="iws-resume">You have answered ' + answered() + ' of ' + n + '. Your work is saved.</p>' : '') +
        '<div class="iws-actions"><button type="button" class="btn pri iws-big" data-start>' + (any ? '▶ Continue Worksheet' : '▶ Start Worksheet') + '</button>' +
        '<button type="button" class="btn iws-big" data-print>🖨️ Print Blank Worksheet</button>' +
        '<button type="button" class="btn iws-big" data-download>⬇️ Download Blank Worksheet</button></div>' +
        '<p class="iws-note">The blank copy has no answers.</p></section>';
    }
    function questionScreen() {
      var it = items[st.step], q = it.index + 1, list = counted[it.index] || [], has = !!st.answers[it.index], last = st.step === n - 1, entering = shownStep !== st.step && !reduceMotion();
      shownStep = st.step;
      var tray = it.objects ? '<div class="iws-tray" role="group" aria-label="Pictures to count for question ' + q + '">' + it.objects.map(function (s, k) {
        var at = list.indexOf(k);
        return '<button type="button" class="iws-obj' + (at >= 0 ? ' counted' : '') + '" style="--i:' + k + '" data-obj="' + k + '" aria-pressed="' + (at >= 0) + '" aria-label="Picture ' + (k + 1) + ' of ' + it.objects.length + (at >= 0 ? ', counted as ' + (at + 1) : '') + '"><span aria-hidden="true">' + esc(s) + '</span>' + (at >= 0 ? '<b class="iws-obj-n" aria-hidden="true">' + (at + 1) + '</b>' : '') + '</button>';
      }).join('') + '</div><p class="iws-tip">👆 Tap each picture as you count' + (list.length ? ' · counted <b>' + list.length + '</b>' : '') + '</p>' : '';
      return '<p class="iws-qnum">Question ' + q + ' of ' + n + '</p>' + progressBar() + stepButtons() +
        '<section class="iws-card iws-qcard' + (entering ? ' iws-enter' : '') + '" aria-labelledby="iws-q-heading"><div class="iws-qtop"><span class="iws-tag">' + esc(it.tag) + '</span>' + (st.flags[it.index] ? '<span class="iws-flag-pill">🚩 Flagged</span>' : '') + '</div>' +
        '<h3 class="iws-heading iws-prompt" id="iws-q-heading" tabindex="-1">' + esc(it.prompt) + '</h3>' + tray +
        '<div class="iws-tools"><button type="button" class="btn iws-tool" data-speak aria-label="Read question ' + q + ' aloud">🔊 Read Aloud</button>' +
        '<button type="button" class="btn iws-tool" data-hint aria-expanded="' + !!hintOpen[it.index] + '" aria-controls="iws-hint" aria-label="' + (hintOpen[it.index] ? 'Hide the hint for question ' : 'Show a hint for question ') + q + '">💡 Hint</button>' +
        '<button type="button" class="btn iws-tool' + (st.flags[it.index] ? ' on' : '') + '" data-flag aria-pressed="' + !!st.flags[it.index] + '" aria-label="' + (st.flags[it.index] ? 'Remove the review flag from question ' : 'Flag question ') + q + (st.flags[it.index] ? '' : ' for review') + '">🚩 ' + (st.flags[it.index] ? 'Flagged' : 'Flag for Review') + '</button></div>' +
        '<p class="iws-hint" id="iws-hint" role="status"' + (hintOpen[it.index] ? '' : ' hidden') + '>💡 ' + esc(it.hint) + '</p></section>' +
        answerZone(it) +
        '<p class="iws-error" id="iws-error" tabindex="-1"' + (submitError ? '' : ' hidden') + '>' + esc(submitError) + '</p>' +
        '<div class="iws-nav"><button type="button" class="btn iws-big" data-prev aria-label="' + (st.step ? 'Back to question ' + st.step : 'Back to the worksheet start') + '">← Back</button>' +
        '<button type="button" class="btn pri iws-big" data-next aria-disabled="' + !has + '" aria-describedby="iws-error" aria-label="' + (last ? 'Continue to review' : 'Continue to question ' + (q + 1)) + '">' + (last ? 'Review Answers 📋' : 'Continue →') + '</button></div>';
    }
    function reviewScreen() {
      var left = n - answered(), T = server(), ready = !left && T && !busy, flagged = st.flags.filter(Boolean).length;
      var group = function (title, cls, list, empty) {
        return '<section class="iws-review-group ' + cls + '"><h4>' + title + ' <span class="iws-count-pill">' + list.length + '</span></h4>' + (list.length ? '<ul class="iws-review">' + list.map(function (i) {
          return '<li><span class="iws-review-n">' + (i + 1) + '</span><span class="iws-review-q">' + esc(items[i].prompt) + '</span>' + (st.answers[i] ? '<span class="iws-pill-ans">' + esc(st.answers[i]) + '</span>' : '<span class="iws-pending">No answer</span>') +
            '<button type="button" class="btn iws-tool" data-jump="' + i + '" aria-label="Edit answer to question ' + (i + 1) + (cls === 'flagged' ? ' (flagged)' : '') + '">✏️ Edit Answer</button></li>';
        }).join('') + '</ul>' : '<p class="iws-empty">' + empty + '</p>') + '</section>';
      };
      var idx = items.map(function (_, i) { return i; });
      return '<p class="iws-qnum">Review</p>' + progressBar() + stepButtons() +
        '<section class="iws-card" aria-labelledby="iws-review-title"><h3 class="iws-heading" id="iws-review-title" tabindex="-1">' + (left ? 'Almost there!' : 'Great job! Check your answers.') + '</h3>' +
        '<p class="iws-sub">' + answered() + ' answered · ' + left + ' unanswered · ' + flagged + ' flagged</p></section>' +
        group('⬜ Unanswered', 'missing', idx.filter(function (i) { return !st.answers[i]; }), 'None — every question has an answer.') +
        group('🚩 Flagged for review', 'flagged', idx.filter(function (i) { return st.flags[i]; }), 'No questions flagged.') +
        group('✅ Answered', 'answered', idx.filter(function (i) { return st.answers[i]; }), 'No answers yet.') +
        (T ? '' : '<p class="iws-alert warn">🔐 Sign in to the school server to submit. Your answers are saved on this device.</p>') +
        '<p class="iws-error" id="iws-error" tabindex="-1"' + (submitError || left ? '' : ' hidden') + '>' + esc(submitError || (left ? 'Answer every question before you submit (' + left + ' left).' : '')) + '</p>' +
        '<div class="iws-nav"><button type="button" class="btn iws-big" data-prev aria-label="Back to question ' + n + '">← Back</button>' +
        '<button type="button" class="btn pri iws-big iws-submit' + (ready ? ' ready' : '') + '" data-submit' + (ready ? '' : ' disabled') + ' aria-describedby="iws-error">' + (busy ? '⏳ Submitting…' : submitError ? '🔁 Try Submitting Again' : '🚀 Submit Worksheet') + '</button></div>';
    }
    function confetti() {
      if (!celebrate || reduceMotion()) return '';
      var bits = ['🎉', '⭐', '🌟', '🎈', '✨', '🎊'], out = '';
      for (var i = 0; i < 18; i++) out += '<span style="left:' + (i * 5.5 + 2) + '%;animation-delay:' + (i % 6) * 0.12 + 's">' + bits[i % bits.length] + '</span>';
      return '<div class="iws-confetti" aria-hidden="true">' + out + '</div>';
    }
    function resultScreen() {
      var s = submitted, scored = typeof s.correct === 'number' && typeof s.total === 'number', stars = !scored ? 0 : s.score >= 90 ? 3 : s.score >= 60 ? 2 : 1;
      return '<section class="iws-card iws-result" aria-labelledby="iws-result-title">' + confetti() +
        '<p class="iws-kicker">🎉 Worksheet submitted</p><h3 class="iws-heading" id="iws-result-title" tabindex="-1">Great work on ' + esc(l.title) + '!</h3>' +
        (scored ? '<div class="iws-stars" role="img" aria-label="' + stars + ' of 3 stars">' + [0, 1, 2].map(function (k) { return '<span class="' + (k < stars ? 'on' : '') + '" style="--i:' + k + '">★</span>'; }).join('') + '</div>' : '') +
        '<dl class="iws-summary"><div><dt>Questions completed</dt><dd>' + (s.answers || []).filter(Boolean).length + ' of ' + n + '</dd></div>' +
        (scored ? '<div><dt>Score</dt><dd>' + s.correct + ' of ' + s.total + ' correct</dd></div>' : '') +
        (s.pendingReview ? '<div><dt>Pending review</dt><dd>' + s.pendingReview + ' for your teacher</dd></div>' : '') + '</dl></section>' +
        (Array.isArray(s.results) ? '<ol class="iws-marks" aria-label="Your answers">' + s.results.map(function (ok, i) {
          return '<li class="' + (ok ? 'ok' : 'bad') + '"><span class="iws-mark" aria-hidden="true">' + (ok ? '✓' : '↻') + '</span><span>Question ' + (i + 1) + '</span><span class="iws-pill-ans">' + esc((s.answers || [])[i]) + '</span><span class="sr-only">' + (ok ? 'correct' : 'not correct yet') + '</span></li>';
        }).join('') + '</ol>' : '') +
        '<div class="iws-actions"><button type="button" class="btn pri iws-big" data-retry>🔁 Try Again</button><button type="button" class="btn iws-big" data-print-work>🖨️ Print My Work</button>' +
        '<button type="button" class="btn iws-big" data-return>↩ Return to Lesson</button>' +
        (me.role === 'teacher' ? '<button type="button" class="btn iws-tool" data-reset aria-label="Reset my attempt (teacher testing)">Reset (teacher testing)</button>' : '') + '</div>';
    }
    function keyMarkup() {
      return '<div class="iws-locked"><b>🔒 Answer keys require authenticated Teacher/Parent access in the full LMS.</b>' +
        '<p>' + (submitted ? 'Your results above show which answers were correct.' : 'Finish and submit the worksheet to see which answers were correct.') + '</p></div>';
    }

    /* ---------- printable pages (never contain correct answers) ---------- */
    var PRINT_CSS = 'body{font-family:"Segoe UI",system-ui,sans-serif;color:#1d1b3a;margin:24px auto;max-width:760px;padding:0 16px;background:#fff}' +
      'h1{font-size:24px;margin:0 0 4px}.meta{color:#555;margin:0 0 12px}.name{display:flex;gap:24px;flex-wrap:wrap;margin:12px 0 18px;font-size:16px}' +
      '.howto{background:#f3f0ff;border:2px dashed #7c5cff;border-radius:12px;padding:10px 14px;margin-bottom:16px}' +
      'ol{padding-left:22px}li{margin:0 0 18px;padding:12px 14px;border:1px solid #d8d4ee;border-radius:12px;break-inside:avoid;page-break-inside:avoid}' +
      '.tag{margin:0;font-size:12px;font-weight:700;color:#6a4cf0;text-transform:uppercase;letter-spacing:.05em}.q{font-size:20px;font-weight:700;margin:4px 0 8px}' +
      '.pics{font-size:34px;letter-spacing:6px;margin:4px 0 8px}.opts{display:flex;gap:14px}.opt{display:inline-grid;place-items:center;width:56px;height:56px;border:2px solid #1d1b3a;border-radius:50%;font-size:24px;font-weight:800}' +
      '.note{color:#555;font-size:13px;margin:6px 0 0}.draw{height:120px;border:2px dashed #888;border-radius:12px}.write{font-size:18px;display:flex;align-items:center;gap:10px}.box{display:inline-block;width:80px;height:44px;border:2px solid #1d1b3a;border-radius:8px}' +
      '.mine{font-size:18px;font-weight:700}.ok{color:#15803d}.bad{color:#b45309}@media print{body{margin:0}li{border-color:#999}}';
    function page(title, inner) { return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(title) + '</title><style>' + PRINT_CSS + '</style></head><body>' + inner + '</body></html>'; }
    // Blank printable worksheet built only from the questions, so it can never contain answers.
    function blankWorksheet() {
      var rows = items.map(function (it) {
        var pics = it.objects ? '<div class="pics">' + it.objects.map(esc).join(' ') + '</div>' : '';
        var space = it.kind === 'choice' ? '<div class="opts">' + it.choices.map(function (c) { return '<span class="opt">' + esc(c) + '</span>'; }).join('') + '</div><p class="note">Circle the right number.</p>'
          : it.kind === 'dots' ? '<div class="draw"></div>'
          : '<div class="write">Answer: <span class="box"></span></div>';
        return '<li><p class="tag">' + esc(it.tag) + '</p><p class="q">' + esc(it.prompt) + '</p>' + pics + space + '</li>';
      }).join('');
      return page(l.title + ' · Worksheet', '<h1>✏️ ' + esc(l.title) + '</h1><p class="meta">Pre-K Mathematics · Practice worksheet · ' + n + ' questions</p>' +
        '<div class="name"><span>Name: ______________________</span><span>Date: ____________</span></div>' +
        '<div class="howto">Read each question aloud with your child. Count, circle, draw, or write the answer.</div><ol>' + rows + '</ol>');
    }
    // The learner's own answers with correct/not-yet status only.
    function myWork() {
      var s = submitted, rows = items.map(function (it, i) {
        var ok = s.results && s.results[i];
        return '<li><p class="tag">' + esc(it.tag) + '</p><p class="q">' + esc(it.prompt) + '</p><p class="mine">My answer: ' + esc((s.answers || [])[i]) + ' <span class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓ Correct' : '↻ Not yet') + '</span></p></li>';
      }).join('');
      return page(l.title + ' · My work', '<h1>✏️ ' + esc(l.title) + ' — My work</h1><p class="meta">' + esc(me.name || '') + ' · ' + (s.correct != null ? s.correct + ' of ' + s.total + ' correct · ' : '') + new Date(s.at || Date.now()).toLocaleDateString() + '</p><ol>' + rows + '</ol>');
    }
    function download(html, name) {
      var blob = new Blob([html], {type: 'text/html;charset=utf-8'}), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    }
    function printPage(html, name) {
      var w = window.open('', '_blank');
      if (!w) { announce('Pop-ups are blocked, so the page was downloaded instead.'); return download(html, name); }
      w.document.open(); w.document.write(html); w.document.close();
      w.focus(); setTimeout(function () { w.print(); }, 400);
    }

    // Selector for the focused control, so a background re-render can restore focus.
    function focusedSel() {
      var a = document.activeElement; if (!a || !body.contains(a)) return null;
      if (a.id) return '#' + a.id;
      for (var i = 0; i < a.attributes.length; i++) { var at = a.attributes[i]; if (/^data-/.test(at.name)) return '[' + at.name + (at.value ? '="' + at.value + '"' : '') + ']'; }
      return null;
    }
    function render(focusSel) {
      if (focusSel === undefined) focusSel = focusedSel();
      var screen = submitted ? resultScreen() : !st.started ? startScreen() : st.step >= n ? reviewScreen() : questionScreen();
      body.innerHTML = screen;
      if (keySlot) keySlot.innerHTML = keyMarkup();
      celebrate = false;
      if (focusSel) {
        var el = body.querySelector(focusSel) || body.querySelector('.iws-heading');
        if (el) el.focus({preventScroll: true});
        // Scroll only when the worksheet top is out of view, so the page does not jump on every step.
        var top = root.getBoundingClientRect().top;
        if (focusSel === '.iws-heading' && (top < -40 || top > window.innerHeight * 0.6)) root.scrollIntoView({block: 'start'});
      }
    }
    function go(step) { st.step = Math.min(Math.max(step, 0), n); submitError = ''; saveLocal(); render('.iws-heading'); }
    function setAnswer(i, v, focusSel) { st.answers[i] = v === '' || v == null ? '' : String(v); submitError = ''; sync(); render(focusSel); }

    function submit() {
      var T = server();
      if (busy) return;
      if (answered() < n) { submitError = 'Answer every question before you submit (' + (n - answered()) + ' left).'; render('#iws-error'); return announce(submitError); }
      if (!T) { submitError = 'Sign in to the school server to submit.'; render('#iws-error'); return announce(submitError); }
      busy = true; submitError = ''; render('[data-submit]');
      T.post('/api/worksheet/submit', {lessonId: l.id, answers: st.answers}).then(function (r) {
        busy = false; submitted = r.submitted; writeLocal(doneKey, submitted); writeLocal(localKey, null);
        setStatus('✅ Submitted', 'ok'); announce('Worksheet submitted.');
        justSubmitted[l.id] = true;
        // Record lesson completion right away; the lesson re-renders and remounts this worksheet.
        if (opts.onSubmitted) opts.onSubmitted(submitted, true);
        if (root.isConnected) { celebrate = true; render('.iws-heading'); }
      }).catch(function (e) { busy = false; submitError = friendly(e, 'submitting'); setStatus('⚠️ Not submitted yet', 'bad'); render('#iws-error'); announce(submitError); });
    }
    function retry() {
      var T = server();
      var reset = function () {
        submitted = null; writeLocal(doneKey, null);
        st.answers = items.map(function () { return ''; }); st.flags = items.map(function () { return false; }); st.dots = {}; counted = {}; hintOpen = {};
        st.step = 0; st.started = true; saveLocal(); setStatus('🔁 New attempt started'); render('.iws-heading');
      };
      if (!T) return reset();
      T.post('/api/worksheet/retry', {lessonId: l.id}).then(reset).catch(function (e) { setStatus(friendly(e, 'retrying'), 'bad'); announce(friendly(e, 'retrying')); });
    }

    /* ---------- events (one delegated handler for touch, mouse and pen) ---------- */
    function onClick(e) {
      var t = e.target.closest('button,[data-canvas]'); if (!t || !body.contains(t) || t.disabled) return;
      var it = items[st.step];
      if (t.hasAttribute('data-canvas')) {
        if (!it || it.kind !== 'dots' || st.dots[it.index] && st.dots[it.index].length >= 20) return;
        var r = t.getBoundingClientRect(), x = Math.round((e.clientX - r.left) / r.width * 1000) / 10, y = Math.round((e.clientY - r.top) / r.height * 1000) / 10;
        if (!isFinite(x) || !isFinite(y)) { var c = (st.dots[it.index] || []).length; x = 10 + (c % 8) * 11; y = 25 + Math.floor(c / 8) * 30; }
        (st.dots[it.index] = st.dots[it.index] || []).push([Math.min(Math.max(x, 4), 96), Math.min(Math.max(y, 6), 94)]);
        return setAnswer(it.index, st.dots[it.index].length, '[data-canvas]');
      }
      if (t.hasAttribute('data-val')) return setAnswer(it.index, t.getAttribute('data-val'), '[data-val="' + t.getAttribute('data-val') + '"]');
      if (t.hasAttribute('data-start')) { st.started = true; if (st.step >= n || st.step < 0) st.step = firstOpen() < n ? firstOpen() : 0; saveLocal(); return render('.iws-heading'); }
      if (t.hasAttribute('data-download')) return download(blankWorksheet(), l.id + '-worksheet.html');
      if (t.hasAttribute('data-print')) return printPage(blankWorksheet(), l.id + '-worksheet.html');
      if (t.hasAttribute('data-print-work')) return printPage(myWork(), l.id + '-my-work.html');
      if (t.hasAttribute('data-speak')) return speak(it.speak);
      if (t.hasAttribute('data-hint')) { hintOpen[it.index] = !hintOpen[it.index]; return render('[data-hint]'); }
      if (t.hasAttribute('data-flag')) { st.flags[it.index] = !st.flags[it.index]; sync(); render('[data-flag]'); return announce(st.flags[it.index] ? 'Question ' + (it.index + 1) + ' flagged for review.' : 'Flag removed.'); }
      if (t.hasAttribute('data-obj')) {
        var list = counted[it.index] = counted[it.index] || [], k = +t.getAttribute('data-obj'), at = list.indexOf(k);
        if (at >= 0) list.splice(at, 1); else list.push(k);
        return render('[data-obj="' + k + '"]');
      }
      if (t.hasAttribute('data-undo')) { var d = st.dots[it.index] || []; d.pop(); st.dots[it.index] = d; return setAnswer(it.index, d.length ? d.length : '', d.length ? '[data-undo]' : '[data-canvas]'); }
      if (t.hasAttribute('data-clear')) { st.dots[it.index] = []; counted[it.index] = []; setAnswer(it.index, '', it.kind === 'dots' ? '[data-canvas]' : '.iws-opt'); return announce('Answer cleared.'); }
      if (t.hasAttribute('data-jump')) { st.started = true; return go(+t.getAttribute('data-jump')); }
      if (t.hasAttribute('data-review')) return go(n);
      if (t.hasAttribute('data-prev')) { if (st.step === 0) { st.started = false; saveLocal(); return render('[data-start]'); } return go(st.step - 1); }
      if (t.hasAttribute('data-next')) {
        if (!st.answers[it.index]) {
          submitError = it.kind === 'dots' ? 'Draw your answer for question ' + (it.index + 1) + ' before you continue.' : 'Choose an answer for question ' + (it.index + 1) + ' before you continue.';
          render('#iws-error'); announce(submitError); submitError = ''; return;
        }
        return go(st.step + 1);
      }
      if (t.hasAttribute('data-submit')) return submit();
      if (t.hasAttribute('data-retry')) return retry();
      if (t.hasAttribute('data-return')) {
        var top = document.querySelector('#curriculum-body h1') || document.querySelector('#curriculum-body');
        if (top) { top.setAttribute('tabindex', '-1'); top.focus({preventScroll: true}); top.scrollIntoView({behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start'}); }
        return;
      }
      if (t.hasAttribute('data-reset')) {
        var T = server(); if (!T) return;
        T.post('/api/worksheet/reset', {lessonId: l.id}).then(function () { submitted = null; writeLocal(doneKey, null); st.answers = items.map(function () { return ''; }); st.flags = items.map(function () { return false; }); st.dots = {}; counted = {}; st.step = 0; st.started = false; saveLocal(); setStatus('Attempt reset'); render('.iws-heading'); })
          .catch(function (e2) { setStatus(friendly(e2, 'resetting'), 'bad'); });
      }
    }
    function onKey(e) {
      if (submitted || e.target.closest('input,textarea')) return;
      var c = e.target.closest('[data-canvas]');
      if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return onClick({target: c, clientX: NaN, clientY: NaN}); }
    }
    body.addEventListener('click', onClick);
    body.addEventListener('keydown', onKey);

    if (!server() && submitted && opts.restoreCompletion && opts.onSubmitted) {
      setTimeout(function () {
        if (root.isConnected && submitted) opts.onSubmitted(submitted, false);
      }, 0);
    }
    if (submitted) setStatus('✅ Submitted', 'ok'); else if (server()) setStatus('🔐 Connected to school server', 'ok'); else offline();
    render(celebrate ? '.iws-heading' : null);
    if (!celebrate) restoreFocus(body, 'iws:' + l.id);
    if (celebrate) root.scrollIntoView({block: 'start'});

    // Pull the latest state from the server so work continues on any signed-in device.
    var T0 = server();
    if (T0) T0.get('/api/worksheet?lessonId=' + encodeURIComponent(l.id)).then(function (r) {
      var changed = false;
      if (r.submitted) {
        var fresh = !submitted; changed = fresh;
        submitted = r.submitted; writeLocal(doneKey, submitted); writeLocal(localKey, null);
        // A submission made on another device still completes the lesson here.
        if ((fresh || opts.restoreCompletion) && opts.onSubmitted) opts.onSubmitted(submitted, false);
      } else {
        if (submitted) { submitted = null; writeLocal(doneKey, null); changed = true; }
        if (r.draft && (!st.updatedAt || r.draft.updatedAt > st.updatedAt) && r.draft.answers.length === n) {
          st.answers = r.draft.answers.map(String); if (Array.isArray(r.draft.flags) && r.draft.flags.length === n) st.flags = r.draft.flags.map(Boolean);
          st.updatedAt = r.draft.updatedAt; if (st.started) st.step = Math.min(st.step, n); saveLocal(); changed = true; setStatus('☁️ Restored your saved work', 'ok');
        }
      }
      if (root.isConnected && changed) render();
    }).catch(function () { if (!submitted) offline(); });
  }

  window.XAInteractiveWorksheet = {supports: function (l) { return !!(l && LESSONS[l.id] && l.worksheet && (l.worksheet.problems || []).length); }, mount: mount};
}());
