/* Interactive worksheet: start screen, one question at a time, review, submit and results.
   Works with touch, mouse, pen and keyboard. The page never holds correct answers: the
   school server grades a complete submission and returns only correct/incorrect status,
   the score and completion (see lms/server/interactive-worksheets.js). */
(function () {
  'use strict';
  // Lesson 1 uses the built-in parser below; other lessons use js/prek-worksheet-items.js.
  var LESSONS = {'pre-k-math-lesson-1': true};
  var table = function (l) { var t = window.XA_WORKSHEET_ITEMS; return l && t && t[l.id] || null; };
  var NUMBERS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
  var SVG = {circle: '<circle cx="24" cy="24" r="19"/>', triangle: '<polygon points="24,5 44,42 4,42"/>', square: '<rect x="6" y="6" width="36" height="36"/>', rectangle: '<rect x="2" y="12" width="44" height="26"/>'};
  var FILL = {red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#facc15'};
  // A picture: "shape:circle[:red]" draws an SVG shape; anything else is a picture character.
  function picture(p, cls) {
    if (window.XAVisuals && XAVisuals.known(p) && !/^shape:/.test(p || '')) return XAVisuals.pic(p);
    var m = /^shape:(\w+)(?::(\w+))?$/.exec(p || '');
    if (m && SVG[m[1]]) return '<svg class="iws-svg ' + (cls || '') + '" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><g fill="' + (FILL[m[2]] || '#a78bfa') + '" stroke="#1f1b3d" stroke-width="3">' + SVG[m[1]] + '</g></svg>';
    return '<span aria-hidden="true">' + esc(p) + '</span>';
  }
  var picText = function (p) { if (window.XAVisuals && XAVisuals.known(p)) return XAVisuals.words(p); var m = /^shape:(\w+)(?::(\w+))?$/.exec(p || ''); return m ? (m[2] ? m[2] + ' ' : '') + m[1] : p; };
  var GRADE_NAME = {'pre-k': 'Pre-K', kindergarten: 'Kindergarten', 'grade-1': 'Grade 1', 'grade-2': 'Grade 2', 'grade-3': 'Grade 3', 'grade-4': 'Grade 4', 'grade-5': 'Grade 5', 'grade-6':'Grade 6','grade-7':'Grade 7','grade-8':'Grade 8'};
  var SUBJECT_NAME = {math: 'Mathematics', elar: 'English', science: 'Science'};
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
    challenge: 'Count slowly. Touch each one only once, and do not skip any.',
    compare: 'Count each group and say the numbers. Then compare: which group has more, and which has fewer?',
    compareNum: 'Count up from 0. A number you say later is bigger. A number you say earlier is smaller.',
    same: 'Count each group. If both groups end on the same number, they are the same.',
    order: 'Find the smallest number first and tap it. Then find the next number, and keep going.',
    shape: 'Look at the shape’s sides and corners. Trace the sides with your finger and count them.',
    position: 'Find the first thing. Then look where the other thing is: on top, under, above, below, or next to it.',
    measure: 'Picture both things side by side. Think: which is bigger, longer, taller, heavier, or holds more?',
    pattern: 'Say the pattern out loud. Listen for the part that repeats, then say what comes next.',
    sort: 'Touch only the pictures that match the question. Count them as you touch them.',
    add: 'Show the first group with your fingers. Add the new ones, then count them all.',
    take: 'Show the whole group with your fingers. Fold down the ones that leave, then count what is left.',
    drawShapes: 'Draw one shape first. Then draw the other shape where the question tells you.',
    open: 'Think about what you learned in the Key Points. Draw your answer, or tell a grown-up who can write it for you.',
    write: 'Think about what you learned in the Key Points. Write or draw your answer, or tell a grown-up who can type it for you.'
  };
  var REVIEW_NOTE = 'Teacher review required';
  // A teacher-reviewed answer as the learner sees it: status and the teacher's feedback (never private notes).
  function teacherReview(s, i) {
    var r = s && Array.isArray(s.reviews) && s.reviews[i] || {}, st = r.status || 'pending';
    return st === 'reviewed' ? {icon: '✅', label: 'Reviewed by your teacher', feedback: r.feedback || ''}
      : st === 'needs-follow-up' ? {icon: '🔁', label: 'Needs follow-up — your teacher will help you', feedback: r.feedback || ''}
      : {icon: '⏳', label: REVIEW_NOTE, feedback: ''};
  }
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
  // While the learner is touching, clicking, drawing or typing, mark the worksheet [data-playing] so the
  // app's background sync (js/sync.js safeToRender) waits to re-render; released after two idle seconds.
  function holdRenders(el) {
    if (!el || el._xaHold) return; el._xaHold = true;
    var t = null, mark = function () { el.setAttribute('data-playing', ''); clearTimeout(t); t = setTimeout(function () { el.removeAttribute('data-playing'); }, 2000); };
    ['pointerdown', 'keydown', 'input'].forEach(function (ev) { el.addEventListener(ev, mark, true); });
  }
  function restoreFocus(container, key) {
    var a = document.activeElement;
    if (FM.owner !== key || !FM.sel || (a && a !== document.body && a !== document.documentElement)) return;
    var el = container.querySelector(FM.sel); if (!el) return;
    el.focus({preventScroll: true});
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') try { el.setSelectionRange(el.value.length, el.value.length); } catch (_) {}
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

  // A table entry (js/prek-worksheet-items.js) turned into an on-screen item. Entries carry no answers.
  function tableItem(e, p, i) {
    var q = String(p.q || '');
    // Ordering tiles: plain values ("4") or labelled pictures ({v, label, pic}); the answer is the values joined in order.
    var vals = (e.values || e.items || null);
    if (vals) vals = vals.map(function (v) { return typeof v === 'object' ? {v: String(v.v), label: v.label || String(v.v), pic: v.pic || ''} : {v: String(v), label: String(v), pic: ''}; });
    return {index: i, section: p.section || '', prompt: q, speak: q.replace(/_{2,}/g, 'blank'), kind: e.kind, tag: e.tag || '✏️ Question', hint: e.hintText || HINTS[e.hint] || HINTS.open,
      objects: e.objects || null, options: e.options || null, values: vals, pictured: !!e.items, parts: e.parts || null, join: e.join || 'plain',
      chart: e.chart || null, pic: e.pic || null, mode: e.responseMode || null, placeholder: e.placeholder || '',
      review: e.kind === 'open' || e.requiresTeacherReview === true};
  }
  // Authored worksheets (Pre-K ELAR) publish each question's kind, choices and hint — never its answer.
  function authoredItems(l) {
    var qs = (l.worksheet && l.worksheet.questions) || [];
    if (!qs.length || !qs.every(function (q) { return q && q.kind; })) return null;
    return qs.map(function (q, i) {
      return tableItem({kind: q.kind, tag: q.tag, hintText: q.hint, options: q.options, items: q.items, parts: q.parts, join: q.join, chart: q.chart, objects: q.objects, pic: q.pic,
        responseMode: q.responseMode, placeholder: q.placeholder, requiresTeacherReview: q.requiresTeacherReview}, {q: q.prompt}, i);
    });
  }
  // Science worksheets list prompts only (no answer choices exist), so every prompt is a
  // draw-or-tell response that the teacher reviews. No score is calculated for these.
  function problemsOf(l) {
    var w = l.worksheet || {};
    if ((w.problems || []).length) return w.problems;
    return (w.questions || []).map(function (q) { return {q: typeof q === 'string' ? q : q && q.prompt, section: ''}; });
  }
  function itemsFor(l) {
    var t = table(l), problems = problemsOf(l), authored = authoredItems(l);
    if (authored) return authored;
    if (t) return problems.map(function (p, i) { return tableItem(t[i], p, i); });
    if (/^grade-[678]$/.test(l.grade)) return problems.map(function(p,i){
      return tableItem({kind:'open',tag:'Written response ? Teacher review',responseMode:'write',requiresTeacherReview:true},p,i);
    });
    if (l.subject === 'science') {
      // Science activities are open observations: each carries its own activity type and hint (never an answer).
      var sq = (l.worksheet && l.worksheet.questions) || [];
      return problems.map(function (p, i) {
        var q = sq[i] || {};
        return tableItem({kind: 'open', tag: '🔬 ' + (q.activityType || 'Observe') + ' · Teacher review', hint: 'open', hintText: q.hint, requiresTeacherReview: true}, p, i);
      });
    }
    return problems.map(activity);
  }
  var DRAWN = '✏️ Drawing';   // the saved answer when a draw-or-tell response is a drawing only

  function mount(opts) {
    var l = opts.lesson, root = opts.root, keySlot = opts.keySlot, me = opts.me || {};
    var items = itemsFor(l), n = items.length;
    var localKey = 'xa.iws.' + (me.id || 'guest') + '.' + l.id, doneKey = localKey + '.submitted';
    var st = readLocal(localKey) || {};
    st.answers = Array.isArray(st.answers) && st.answers.length === n ? st.answers.map(String) : items.map(function () { return ''; });
    st.flags = Array.isArray(st.flags) && st.flags.length === n ? st.flags.map(Boolean) : items.map(function () { return false; });
    st.dots = st.dots && typeof st.dots === 'object' ? st.dots : {};
    st.parts = st.parts && typeof st.parts === 'object' ? st.parts : {};     // order / two-part picks in progress
    st.sketch = st.sketch && typeof st.sketch === 'object' ? st.sketch : {};  // drawing strokes for draw-or-tell answers
    st.notes = st.notes && typeof st.notes === 'object' ? st.notes : {};     // what a grown-up wrote down
    // A saved draft from an earlier version of this worksheet is not applied to new activities.
    var wsVersion = (l.worksheet && l.worksheet.version) || '', wsPrevious = (l.worksheet && l.worksheet.previousVersion) || '';
    if (wsVersion && (st.version || (wsPrevious ? wsPrevious : wsVersion)) !== wsVersion) {
      st.answers = items.map(function () { return ''; }); st.flags = items.map(function () { return false; });
      st.dots = {}; st.parts = {}; st.sketch = {}; st.notes = {}; st.step = 0; st.started = false; st.updatedAt = null;
    }
    st.version = wsVersion;
    st.started = !!st.started;
    st.step = typeof st.step === 'number' ? Math.min(Math.max(st.step, 0), n) : 0;
    var confirming = false, shownStep = -1, counted = {}, hintOpen = {}, submitted = readLocal(doneKey), busy = false, timer = null, submitError = '', celebrate = !!justSubmitted[l.id];
    delete justSubmitted[l.id];

    function firstOpen() { for (var i = 0; i < n; i++) if (!st.answers[i]) return i; return n; }
    function answered() { return st.answers.filter(Boolean).length; }
    function saveLocal() { st.updatedAt = new Date().toISOString(); writeLocal(localKey, {answers: st.answers, flags: st.flags, dots: st.dots, parts: st.parts, sketch: st.sketch, notes: st.notes, step: st.step, started: st.started, version: st.version, updatedAt: st.updatedAt}); }
    function sketches() { return items.map(function (it) { return it.review ? st.sketch[it.index] || [] : []; }); }

    // Focus to carry over if this mount replaces a worksheet that had focus.
    root.setAttribute('data-focus-key', 'iws:' + l.id);
    holdRenders(root);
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
        T.post('/api/worksheet/draft', {lessonId: l.id, answers: st.answers, flags: st.flags, sketches: sketches()}).then(function () { setStatus('✅ Saved', 'ok'); }).catch(offline);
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
    // A choice with a picture and a word label.
    function picTile(o, picked, attrs, label, k) {
      return '<button type="button" class="iws-opt iws-opt-pic' + (picked ? ' sel' : '') + '" style="--i:' + k + '" aria-pressed="' + picked + '" ' + attrs + ' aria-label="' + esc(label) + '">' +
        (o.pic ? '<span class="iws-opt-img">' + picture(o.pic) + '</span>' : '') + '<span class="iws-opt-v" aria-hidden="true">' + esc(o.label) + '</span>' + (picked ? '<span class="iws-opt-check" aria-hidden="true">✓</span>' : '') + '</button>';
    }
    function partsOf(it) { var p = st.parts[it.index]; return Array.isArray(p) ? p : []; }
    // Multi-select: the chosen values, kept in option order, saved as one answer ("a, b").
    function multiOf(it) { var p = partsOf(it); return it.options.map(function (o) { return o.v; }).filter(function (v) { return p.indexOf(v) >= 0; }); }
    function answerZone(it) {
      var a = st.answers[it.index], q = it.index + 1, inner, label = '👇 Choose your answer';
      if (it.kind === 'choice' && it.options) inner = '<div class="iws-choices" role="group" aria-label="Choose an answer for question ' + q + '">' + it.options.map(function (o, k) {
        return picTile(o, a === o.v, 'data-val="' + esc(o.v) + '"', 'Answer ' + o.label + ' for question ' + q, k); }).join('') + '</div>';
      else if (it.kind === 'choice') inner = '<div class="iws-choices" role="group" aria-label="Choose a number for question ' + q + '">' + it.choices.map(function (c, k) { return optionTile(c, a, ' big', k, it.index); }).join('') + '</div>';
      else if (it.kind === 'order') {
        var ord = partsOf(it), word = it.pictured ? 'cards' : 'numbers'; label = '👇 Tap the ' + word + ' in order';
        inner = '<div class="iws-choices" role="group" aria-label="Tap the ' + word + ' in order for question ' + q + '">' + it.values.map(function (v, k) {
          var at = ord.indexOf(k), placed = at >= 0 ? ', placed ' + (at + 1) + ' of ' + it.values.length : '';
          return '<button type="button" class="iws-opt ' + (it.pictured ? 'iws-opt-pic' : 'big') + (at >= 0 ? ' sel' : '') + '" data-ord="' + k + '" aria-pressed="' + (at >= 0) + '" aria-label="' + (it.pictured ? '' : 'Number ') + esc(v.label) + placed + ' for question ' + q + '">' +
            (it.pictured && v.pic ? '<span class="iws-opt-img">' + picture(v.pic) + '</span>' : '') + '<span class="iws-opt-v" aria-hidden="true">' + esc(v.label) + '</span>' + (at >= 0 ? '<b class="iws-obj-n" aria-hidden="true">' + (at + 1) + '</b>' : '') + '</button>';
        }).join('') + '</div><p class="iws-tip">Your order: <b>' + (ord.length ? ord.map(function (k) { return esc(it.values[k].label); }).join(' → ') : '—') + '</b></p>';
      } else if (it.kind === 'slots') {
        var sp = partsOf(it); label = '👇 Choose both answers';
        inner = it.parts.map(function (part, p) {
          return '<div class="iws-slot"><p class="iws-slot-lbl">' + esc(part.label || part.key) + '</p><div class="iws-choices" role="group" aria-label="' + esc(part.label || part.key) + ' for question ' + q + '">' + part.options.map(function (o, k) {
            return picTile(o, sp[p] === o.v, 'data-slot="' + p + '" data-slot-opt="' + k + '"', (part.label || part.key) + ': ' + o.label + ' for question ' + q, k); }).join('') + '</div></div>';
        }).join('');
      } else if (it.kind === 'multi') {
        var chosen = multiOf(it); label = '👇 Choose every answer that fits';
        inner = '<div class="iws-choices" role="group" aria-label="Choose every answer that fits for question ' + q + '">' + it.options.map(function (o, k) {
          return picTile(o, chosen.indexOf(o.v) >= 0, 'data-multi="' + k + '"', 'Answer ' + o.label + (chosen.indexOf(o.v) >= 0 ? ', chosen' : '') + ' for question ' + q, k); }).join('') + '</div>' +
          '<p class="iws-tip">Chosen: <b>' + (chosen.length ? chosen.length : 'none yet') + '</b></p>';
      } else if (it.kind === 'number' || it.kind === 'text') {
        var num = it.kind === 'number'; label = num ? '🔢 Type your number' : '⌨️ Type your answer';
        inner = '<label class="iws-in-lbl" for="iws-in-' + it.index + '">' + (num ? 'Your number for question ' : 'Your answer for question ') + q + '</label>' +
          '<input class="iws-in' + (num ? ' iws-in-num' : '') + '" id="iws-in-' + it.index + '" data-input type="text" autocomplete="off" spellcheck="false"' + (num ? ' inputmode="numeric" pattern="[0-9]*" maxlength="4"' : ' maxlength="40" autocapitalize="off"') +
          (it.placeholder ? ' placeholder="' + esc(it.placeholder) + '"' : '') + ' value="' + esc(a || '') + '">';
      } else if (it.kind === 'open') {
        var lines = (st.sketch[it.index] || []).length, older = l.grade !== 'pre-k';
        label = older ? (it.mode === 'draw' ? '✏️ Draw your answer, and tell about it' : '✏️ Write or say your answer') : '✏️ Draw your answer, or tell a grown-up';
        inner = '<div class="iws-sketch-wrap"><canvas class="iws-sketch" data-sketch width="640" height="320" role="img" aria-label="Drawing space for question ' + q + '. Draw with a finger, mouse or pen. ' + lines + (lines === 1 ? ' line' : ' lines') + ' drawn."></canvas>' +
          (lines ? '' : '<span class="iws-canvas-empty" aria-hidden="true">Draw here ✏️</span>') + '</div>' +
          '<div class="iws-row"><span class="iws-count">Lines drawn: <b>' + lines + '</b></span><button type="button" class="btn iws-tool" data-sketch-undo' + (lines ? '' : ' disabled') + ' aria-label="Undo the last line in question ' + q + '">↶ Undo line</button></div>' +
          '<label class="iws-note-lbl" for="iws-note-' + it.index + '">' + (older ? '⌨️ Type your answer, or have a grown-up type what you say' + (it.mode === 'draw' ? ' (optional if you draw)' : '') : '👪 Grown-up: type what your child says (optional)') + '</label>' +
          '<textarea class="iws-note-in" id="iws-note-' + it.index + '" data-note rows="2" maxlength="280">' + esc(st.notes[it.index] || '') + '</textarea>' +
          '<p class="iws-review-note">⏳ ' + REVIEW_NOTE + ' — your teacher will look at this answer.</p>';
      } else if (it.kind === 'dots') {
        var dots = st.dots[it.index] || [], want = +a || 0;
        if (dots.length !== want) { dots = []; for (var k = 0; k < want; k++) dots.push([8 + (k % 8) * 12, 30 + Math.floor(k / 8) * 35]); st.dots[it.index] = dots; }
        inner = '<div class="iws-canvas" data-canvas tabindex="0" role="button" aria-label="Drawing space for question ' + q + '. Tap, or press Enter, to draw a dot. ' + dots.length + ' drawn.">' +
          (dots.length ? '' : '<span class="iws-canvas-empty">Tap here to draw ✏️</span>') +
          dots.map(function (d) { return '<span class="iws-drawn" style="left:' + d[0] + '%;top:' + d[1] + '%"></span>'; }).join('') + '</div>' +
          '<div class="iws-row"><span class="iws-count">Dots drawn: <b>' + dots.length + '</b></span><button type="button" class="btn iws-tool" data-undo aria-label="Undo the last dot in question ' + q + '">↶ Undo dot</button></div>';
      } else inner = '<div class="iws-pad" role="group" aria-label="Choose a number for question ' + q + '">' + NUMBERS.map(function (x, k) { return optionTile(x, a, '', k, it.index); }).join('') + '</div>';
      return '<div class="iws-answer-zone"><p class="iws-answer-label">' + (it.kind === 'dots' ? '✏️ Draw your answer' : label) + '</p>' + inner +
        '<div class="iws-row iws-picked-row"><p class="iws-picked">' + (a ? '<span class="iws-pill-ans">Your answer: ' + esc(a) + '</span>' : '<span class="iws-pending">Not answered yet</span>') + '</p>' +
        '<button type="button" class="btn iws-tool" data-clear' + (a ? '' : ' disabled') + ' aria-label="Clear the answer to question ' + q + '">🧽 Clear Answer</button></div></div>';
    }
    function startScreen() {
      var any = answered() > 0, mins = (l.worksheet && +l.worksheet.estimatedMinutes) || Math.max(5, n * MINUTES_PER_QUESTION);
      return '<section class="iws-card iws-start" aria-labelledby="iws-start-title"><p class="iws-kicker">✏️ Practice worksheet</p>' +
        '<h3 id="iws-start-title" class="iws-heading" tabindex="-1">' + esc(l.title) + '</h3>' +
        (l.objective ? '<p class="iws-objective"><b>Goal:</b> ' + esc(l.objective) + '</p>' : '') +
        '<ul class="iws-facts"><li><span aria-hidden="true">📝</span> ' + n + ' questions</li><li><span aria-hidden="true">⏱️</span> About ' + mins + ' minutes</li><li><span aria-hidden="true">👆</span> ' + (items.every(function (it) { return it.review; }) ? (l.grade === 'pre-k' ? 'Draw, or tell a grown-up · Teacher review' : 'Write, draw or tell · Teacher review') : l.grade === 'pre-k' ? 'Count, tap and draw' : 'Tap, type, draw and explain') + '</li>' +
        (items.some(function (it) { return it.review; }) && !items.every(function (it) { return it.review; }) ? '<li><span aria-hidden="true">⏳</span> ' + items.filter(function (it) { return it.review; }).length + ' for teacher review</li>' : '') + '</ul>' +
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
        return '<button type="button" class="iws-obj' + (at >= 0 ? ' counted' : '') + '" style="--i:' + k + '" data-obj="' + k + '" aria-pressed="' + (at >= 0) + '" aria-label="Picture ' + (k + 1) + ' of ' + it.objects.length + (/^shape:/.test(s) ? ', ' + picText(s) : '') + (at >= 0 ? ', counted as ' + (at + 1) : '') + '">' + picture(s) + (at >= 0 ? '<b class="iws-obj-n" aria-hidden="true">' + (at + 1) + '</b>' : '') + '</button>';
      }).join('') + '</div><p class="iws-tip">👆 Tap each picture as you count' + (list.length ? ' · counted <b>' + list.length + '</b>' : '') + '</p>' : '';
      var stim = (it.pic ? '<div class="iws-stim" aria-hidden="true">' + picture(it.pic) + '</div><p class="sr-only">Picture: ' + esc(picText(it.pic)) + '</p>' : '') +
        (it.chart && window.XAVisuals ? '<div class="iws-stim iws-chart">' + XAVisuals.model({type: 'chart', rows: it.chart.rows, kind: it.chart.kind}) + (it.chart.key ? '<p class="iws-tip">' + esc(it.chart.key) + '</p>' : '') + '</div>' : '');
      return '<p class="iws-qnum">Question ' + q + ' of ' + n + '</p>' + progressBar() + stepButtons() +
        '<section class="iws-card iws-qcard' + (entering ? ' iws-enter' : '') + '" aria-labelledby="iws-q-heading"><div class="iws-qtop"><span class="iws-tag">' + esc(it.tag) + '</span>' + (st.flags[it.index] ? '<span class="iws-flag-pill">🚩 Flagged</span>' : '') + '</div>' +
        '<h3 class="iws-heading iws-prompt" id="iws-q-heading" tabindex="-1">' + esc(it.prompt) + '</h3>' + stim + tray +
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
        (confirming && ready ? confirmPanel() :
        '<div class="iws-nav"><button type="button" class="btn iws-big" data-prev aria-label="Back to question ' + n + '">← Back</button>' +
        '<button type="button" class="btn pri iws-big iws-submit' + (ready ? ' ready' : '') + '" data-submit' + (ready ? '' : ' disabled') + ' aria-describedby="iws-error">' + (busy ? '⏳ Submitting…' : submitError ? '🔁 Try Submitting Again' : '🚀 Submit Worksheet') + '</button></div>');
    }
    // Submit confirmation: answers cannot be changed after submitting.
    function confirmPanel() {
      var rv = items.filter(function (it) { return it.review; }).length, fl = st.flags.filter(Boolean).length;
      return '<section class="iws-card iws-confirm" role="alertdialog" aria-modal="false" aria-labelledby="iws-confirm-title" aria-describedby="iws-confirm-text">' +
        '<h4 id="iws-confirm-title" class="iws-heading" tabindex="-1">Submit your worksheet?</h4>' +
        '<p id="iws-confirm-text">You can’t change your answers after you submit.' + (fl ? ' You still have ' + fl + ' flagged question' + (fl === 1 ? '' : 's') + '.' : '') +
        (rv ? ' Your teacher will review ' + rv + ' answer' + (rv === 1 ? '' : 's') + '.' : '') + '</p>' +
        '<div class="iws-nav"><button type="button" class="btn iws-big" data-cancel-submit>← Keep Checking</button>' +
        '<button type="button" class="btn pri iws-big iws-submit ready" data-confirm-submit>✅ Yes, Submit</button></div></section>';
    }
    function confetti() {
      if (!celebrate || reduceMotion()) return '';
      var bits = ['🎉', '⭐', '🌟', '🎈', '✨', '🎊'], out = '';
      for (var i = 0; i < 18; i++) out += '<span style="left:' + (i * 5.5 + 2) + '%;animation-delay:' + (i % 6) * 0.12 + 's">' + bits[i % bits.length] + '</span>';
      return '<div class="iws-confetti" aria-hidden="true">' + out + '</div>';
    }
    function resultScreen() {
      var s = submitted, scored = typeof s.correct === 'number' && typeof s.total === 'number' && s.total > 0, stars = !scored ? 0 : s.score >= 90 ? 3 : s.score >= 60 ? 2 : 1;
      return '<section class="iws-card iws-result" aria-labelledby="iws-result-title">' + confetti() +
        '<p class="iws-kicker">🎉 Worksheet submitted</p><h3 class="iws-heading" id="iws-result-title" tabindex="-1">Great work on ' + esc(l.title) + '!</h3>' +
        (s.historical ? '<p class="iws-review-note iws-hist">' + esc(s.versionLabel || 'Earlier worksheet version') + ' — your answers below go with the activities you did then.</p>' : '') +
        (scored ? '<div class="iws-stars" role="img" aria-label="' + stars + ' of 3 stars">' + [0, 1, 2].map(function (k) { return '<span class="' + (k < stars ? 'on' : '') + '" style="--i:' + k + '">★</span>'; }).join('') + '</div>' : '') +
        '<dl class="iws-summary"><div><dt>Questions completed</dt><dd>' + (s.answers || []).filter(Boolean).length + ' of ' + n + '</dd></div>' +
        (scored ? '<div><dt>Score</dt><dd>' + s.correct + ' of ' + s.total + ' correct</dd></div>' : '') +
        (s.pendingReview ? '<div><dt>Pending review</dt><dd>' + s.pendingReview + ' for your teacher</dd></div>' : '') + '</dl>' +
        (!scored && s.pendingReview ? '<p class="iws-review-note">⏳ ' + REVIEW_NOTE + '. Your answers are saved for your teacher. No score is given until your teacher reviews them.</p>' : '') + '</section>' +
        (Array.isArray(s.results) ? '<ol class="iws-marks" aria-label="Your answers">' + s.results.map(function (ok, i) {
          var rv = ok === null, tr = rv ? teacherReview(s, i) : null;
          return '<li class="' + (rv ? 'rv' : ok ? 'ok' : 'bad') + '"><span class="iws-mark" aria-hidden="true">' + (rv ? tr.icon : ok ? '✓' : '↻') + '</span><span>Question ' + (i + 1) + '</span><span class="iws-pill-ans">' + esc((s.answers || [])[i]) + '</span>' +
            (s.historical ? '<span class="iws-rv iws-hist-q">' + esc(shownPrompt(s, items[i] || {}, i)) + '</span>' : '') +
            (rv ? '<span class="iws-rv">' + tr.label + '</span>' + (tr.feedback ? '<span class="iws-feedback">💬 Your teacher says: ' + esc(tr.feedback) + '</span>' : '') : '<span class="sr-only">' + (ok ? 'correct' : 'not correct yet') + '</span>') + '</li>';
        }).join('') + '</ol>' : '') +
        '<div class="iws-actions"><button type="button" class="btn pri iws-big" data-retry>🔁 Try Again</button><button type="button" class="btn iws-big" data-print-work>🖨️ Print My Work</button>' +
        '<button type="button" class="btn iws-big" data-return>↩ Return to Lesson</button>' +
        (me.role === 'teacher' ? '<button type="button" class="btn iws-tool" data-reset aria-label="Reset my attempt (teacher testing)">Reset (teacher testing)</button>' : '') + '</div>';
    }
    function keyMarkup() {
      return '<p class="iws-locked">?? Answer key will be shared by your teacher after you submit the worksheet.</p>';
    }

    /* ---------- printable pages (never contain correct answers) ---------- */
    var PRINT_CSS = 'body{font-family:"Segoe UI",system-ui,sans-serif;color:#1d1b3a;margin:24px auto;max-width:760px;padding:0 16px;background:#fff}' +
      'h1{font-size:24px;margin:0 0 4px}.meta{color:#555;margin:0 0 12px}.name{display:flex;gap:24px;flex-wrap:wrap;margin:12px 0 18px;font-size:16px}' +
      '.howto{background:#f3f0ff;border:2px dashed #7c5cff;border-radius:12px;padding:10px 14px;margin-bottom:16px}' +
      'ol{padding-left:22px}li{margin:0 0 18px;padding:12px 14px;border:1px solid #d8d4ee;border-radius:12px;break-inside:avoid;page-break-inside:avoid}' +
      '.tag{margin:0;font-size:12px;font-weight:700;color:#6a4cf0;text-transform:uppercase;letter-spacing:.05em}.q{font-size:20px;font-weight:700;margin:4px 0 8px}' +
      '.pics{font-size:34px;letter-spacing:6px;margin:4px 0 8px}.opts{display:flex;gap:14px}.opt{display:inline-grid;place-items:center;width:56px;height:56px;border:2px solid #1d1b3a;border-radius:50%;font-size:24px;font-weight:800}' +
      '.note{color:#555;font-size:13px;margin:6px 0 0}.draw{height:120px;border:2px dashed #888;border-radius:12px}.write{font-size:18px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px}.box{display:inline-block;width:80px;height:44px;border:2px solid #1d1b3a;border-radius:8px}.box.wide{width:260px}' +
      '.optw{display:inline-block;padding:8px 14px;border:2px solid #1d1b3a;border-radius:99px;font-size:18px;font-weight:700;margin:0 8px 8px 0}.opts{flex-wrap:wrap}' +
      '.stim .xv,.stim svg{width:90px;height:90px}.chart{border-collapse:collapse;margin:6px 0}.chart th,.chart td{border:1px solid #888;padding:4px 12px;font-size:16px;text-align:left}' +
      '.mine{font-size:18px;font-weight:700}.ok{color:#15803d}.bad{color:#b45309}@media print{body{margin:0}li{border-color:#999}}';
    function page(title, inner) { return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(title) + '</title><style>' + PRINT_CSS + '</style></head><body>' + inner + '</body></html>'; }
    // Blank printable worksheet built only from the questions, so it can never contain answers.
    function blankWorksheet() {
      var PRINT_SHAPE = {circle: '●', square: '■', triangle: '▲', rectangle: '▬'};
      var printPic = function (p) { var m = /^shape:(\w+)(?::(\w+))?$/.exec(p || ''); return m ? (m[2] ? m[2] + ' ' : '') + (PRINT_SHAPE[m[1]] || m[1]) : p; };
      var words = function (list) { return '<div class="opts">' + list.map(function (o) { return '<span class="optw">' + esc(o.label) + '</span>'; }).join('') + '</div>'; };
      var rows = items.map(function (it) {
        var pics = it.objects ? '<div class="pics">' + it.objects.map(function (p) { return esc(printPic(p)); }).join(' ') + '</div>' : '';
        if (it.pic) pics += '<div class="stim">' + picture(it.pic) + '<p class="note">' + esc(picText(it.pic)) + '</p></div>';
        if (it.chart) pics += '<table class="chart"><tbody>' + it.chart.rows.map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td>' + (it.chart.kind === 'picture' ? Array(r[1] + 1).join('★') : r[1]) + '</td></tr>'; }).join('') + '</tbody></table>' + (it.chart.key ? '<p class="note">' + esc(it.chart.key) + '</p>' : '');
        var space = it.kind === 'choice' && it.options ? words(it.options) + '<p class="note">Circle the answer.</p>'
          : it.kind === 'choice' ? '<div class="opts">' + it.choices.map(function (c) { return '<span class="opt">' + esc(c) + '</span>'; }).join('') + '</div><p class="note">Circle the right number.</p>'
          : it.kind === 'order' && it.pictured ? words(it.values) + '<div class="write">Write 1, 2, 3 under the cards to show the order.</div>'
          : it.kind === 'order' ? '<div class="write">Write the numbers in order: ' + it.values.map(function () { return '<span class="box"></span>'; }).join(' ') + '</div>'
          : it.kind === 'slots' ? it.parts.map(function (p) { return '<p class="note"><b>' + esc(p.label || p.key) + ':</b></p>' + words(p.options); }).join('') + '<p class="note">Circle one answer in each row.</p>'
          : it.kind === 'multi' ? words(it.options) + '<p class="note">Circle every answer that fits.</p>'
          : it.kind === 'number' ? '<div class="write">Answer: <span class="box"></span></div>'
          : it.kind === 'text' ? '<div class="write">Answer: <span class="box wide"></span></div>'
          : it.kind === 'open' && l.grade !== 'pre-k' ? (it.mode === 'draw' ? '<div class="draw"></div>' : '') + '<div class="write">Write: <span class="box wide"></span></div><div class="write"><span class="box wide"></span></div>'
          : it.kind === 'open' ? '<div class="draw"></div><div class="write">Tell a grown-up, or write: <span class="box wide"></span></div>'
          : it.kind === 'dots' ? '<div class="draw"></div>'
          : '<div class="write">Answer: <span class="box"></span></div>';
        return '<li><p class="tag">' + esc(it.tag) + '</p><p class="q">' + esc(it.prompt) + '</p>' + pics + space + '</li>';
      }).join('');
      return page(l.title + ' · Worksheet', '<h1>✏️ ' + esc(l.title) + '</h1><p class="meta">' + (GRADE_NAME[l.grade] || l.gradeName || '') + ' ' + (SUBJECT_NAME[l.subject] || '') + ' · Practice worksheet · ' + n + ' questions</p>' +
        (l.objective ? '<p class="meta"><b>Goal:</b> ' + esc(l.objective) + '</p>' : '') +
        '<div class="name"><span>Name: ______________________</span><span>Date: ____________</span></div>' +
        '<div class="howto">' + (l.grade === 'pre-k' ? 'Read each question aloud with your child. Count, circle, draw, or write the answer.' : esc((l.worksheet && l.worksheet.instructions) || 'Read each question. Circle, write, or draw your answer.')) + '</div><ol>' + rows + '</ol>');
    }
    // The learner's own answers with correct/not-yet status only.
    // Earlier-version work shows the prompt the student actually answered (sent by the server), never the replacement.
    function shownPrompt(s, it, i) {
      if (!s || !s.historical) return it.prompt;
      var p = (s.prompts || [])[i];
      return p && p.prompt || 'Original activity prompt unavailable.';
    }
    function shownTag(s, it, i) { if (!s || !s.historical) return it.tag; var p = (s.prompts || [])[i]; return p && p.activityType || 'Earlier activity'; }
    function myWork() {
      var s = submitted, rows = items.map(function (it, i) {
        var ok = s.results && s.results[i], rv = s.results && s.results[i] === null;
        var tr = rv ? teacherReview(s, i) : null;
        return '<li><p class="tag">' + esc(shownTag(s, it, i)) + '</p><p class="q">' + esc(shownPrompt(s, it, i)) + '</p><p class="mine">My answer: ' + esc((s.answers || [])[i]) + ' <span class="' + (rv ? '' : ok ? 'ok' : 'bad') + '">' + (rv ? tr.icon + ' ' + tr.label : ok ? '✓ Correct' : '↻ Not yet') + '</span></p>' +
          (tr && tr.feedback ? '<p class="note">Your teacher says: ' + esc(tr.feedback) + '</p>' : '') + '</li>';
      }).join('');
      return page(l.title + ' · My work', '<h1>✏️ ' + esc(l.title) + ' — My work</h1><p class="meta">' + esc(me.name || '') + ' · ' + (s.correct != null && s.total ? s.correct + ' of ' + s.total + ' correct · ' : '') + (s.pendingReview ? s.pendingReview + ' for teacher review · ' : '') + new Date(s.at || Date.now()).toLocaleDateString() + '</p>' +
        (s.historical ? '<p class="howto"><b>' + esc(s.versionLabel || 'Earlier worksheet version') + '</b> — these are the activities you answered then.</p>' : '') + '<ol>' + rows + '</ol>');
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
      paintSketch();
      if (keySlot) keySlot.innerHTML = keyMarkup();
      celebrate = false;
      if (focusSel) {
        var el = body.querySelector(focusSel) || body.querySelector('.iws-heading');
        if (el) el.focus({preventScroll: true});
        if (el && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT')) try { el.setSelectionRange(el.value.length, el.value.length); } catch (_) {}
        // Scroll only when the worksheet top is out of view, so the page does not jump on every step.
        var top = root.getBoundingClientRect().top;
        if (focusSel === '.iws-heading' && (top < -40 || top > window.innerHeight * 0.6)) root.scrollIntoView({block: 'start'});
      }
    }
    function go(step) { st.step = Math.min(Math.max(step, 0), n); submitError = ''; confirming = false; saveLocal(); render('.iws-heading'); }
    function setAnswer(i, v, focusSel) { st.answers[i] = v === '' || v == null ? '' : String(v); submitError = ''; sync(); render(focusSel); }
    function joinParts(it, sp) { return it.join === 'labeled' ? it.parts.map(function (pt, j) { return pt.key + ': ' + sp[j]; }).join('; ') : sp.join(' '); }
    // Draw-or-tell: the grown-up's note when there is one, otherwise a marker that a drawing was made.
    function openAnswer(i) { var note = String(st.notes[i] || '').trim(); return note || ((st.sketch[i] || []).length ? DRAWN : ''); }

    /* ---------- drawing space for draw-or-tell answers (finger, mouse or pen) ---------- */
    var drawing = null;
    function paintSketch(extra) {
      var c = body.querySelector('[data-sketch]'), it = items[st.step]; if (!c || !it || !c.getContext) return;
      var ctx = c.getContext('2d'), W = c.width, H = c.height;
      ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = '#1f1b3d'; ctx.fillStyle = '#1f1b3d';
      (st.sketch[it.index] || []).concat(extra ? [extra] : []).forEach(function (s) {
        if (!s.length) return;
        if (s.length === 1) { ctx.beginPath(); ctx.arc(s[0][0] / 100 * W, s[0][1] / 100 * H, 5, 0, 7); ctx.fill(); return; }
        ctx.beginPath(); ctx.moveTo(s[0][0] / 100 * W, s[0][1] / 100 * H);
        for (var k = 1; k < s.length; k++) ctx.lineTo(s[k][0] / 100 * W, s[k][1] / 100 * H);
        ctx.stroke();
      });
    }
    function pointOn(c, e) {
      var r = c.getBoundingClientRect(), clamp = function (v) { return Math.min(Math.max(Math.round(v * 10) / 10, 0), 100); };
      return [clamp((e.clientX - r.left) / r.width * 100), clamp((e.clientY - r.top) / r.height * 100)];
    }
    body.addEventListener('pointerdown', function (e) {
      var c = e.target.closest && e.target.closest('[data-sketch]'), it = items[st.step];
      if (!c || submitted || !it || it.kind !== 'open' || (st.sketch[it.index] || []).length >= 40) return;
      // Touch scrolling is already off on the drawing space (CSS touch-action:none); only stop mouse text selection.
      if (e.pointerType === 'mouse') e.preventDefault();
      if (c.setPointerCapture) try { c.setPointerCapture(e.pointerId); } catch (_) {}
      drawing = {id: e.pointerId, c: c, pts: [pointOn(c, e)]}; paintSketch(drawing.pts);
    });
    body.addEventListener('pointermove', function (e) {
      if (!drawing || e.pointerId !== drawing.id) return;
      if (drawing.pts.length < 300) drawing.pts.push(pointOn(drawing.c, e));
      paintSketch(drawing.pts);
    });
    function endStroke(e) {
      if (!drawing || e.pointerId !== drawing.id) return;
      var it = items[st.step], pts = drawing.pts, c = drawing.c; drawing = null;
      if (c.releasePointerCapture) try { c.releasePointerCapture(e.pointerId); } catch (_) {}
      (st.sketch[it.index] = st.sketch[it.index] || []).push(pts);
      // Update in place: the drawing space is never rebuilt under the finger, so the next tap lands normally.
      st.answers[it.index] = openAnswer(it.index); submitError = ''; sync(); refreshOpen(it); paintSketch();
    }
    body.addEventListener('pointerup', endStroke);
    body.addEventListener('pointercancel', endStroke);
    // Draw-or-tell answers update the page in place (no rebuild) while drawing or typing.
    function refreshOpen(it) {
      var a = st.answers[it.index], lines = (st.sketch[it.index] || []).length, q = it.index + 1;
      var next = body.querySelector('[data-next]'), clear = body.querySelector('[data-clear]'), picked = body.querySelector('.iws-picked');
      if (next) next.setAttribute('aria-disabled', String(!a));
      if (clear) clear.disabled = !a;
      if (picked) picked.innerHTML = a ? '<span class="iws-pill-ans">Your answer: ' + esc(a) + '</span>' : '<span class="iws-pending">Not answered yet</span>';
      var count = body.querySelector('.iws-count b'), undo = body.querySelector('[data-sketch-undo]'), canvas = body.querySelector('[data-sketch]'), empty = body.querySelector('.iws-sketch-wrap .iws-canvas-empty');
      if (count) count.textContent = lines;
      if (undo) undo.disabled = !lines;
      if (canvas) canvas.setAttribute('aria-label', 'Drawing space for question ' + q + '. Draw with a finger, mouse or pen. ' + lines + (lines === 1 ? ' line' : ' lines') + ' drawn.');
      if (empty && lines) empty.remove();
      var pr = body.querySelector('.iws-progress'), steps = body.querySelector('.iws-steps');
      if (pr) pr.outerHTML = progressBar(); if (steps) steps.outerHTML = stepButtons();
    }
    body.addEventListener('input', function (e) {
      var inp = e.target.closest && e.target.closest('[data-input]'), cur = items[st.step];
      if (inp && cur) {
        var v = cur.kind === 'number' ? inp.value.replace(/[^0-9]/g, '').slice(0, 4) : inp.value.slice(0, 40);
        if (v !== inp.value) inp.value = v;
        st.answers[cur.index] = v.trim(); submitError = ''; sync(); refreshOpen(cur); return;
      }
      var ta = e.target.closest && e.target.closest('[data-note]'), it = items[st.step]; if (!ta || !it) return;
      st.notes[it.index] = ta.value.slice(0, 280); st.answers[it.index] = openAnswer(it.index); submitError = ''; sync(); refreshOpen(it);
    });

    function submit() {
      var T = server();
      if (busy) return;
      if (answered() < n) { submitError = 'Answer every question before you submit (' + (n - answered()) + ' left).'; render('#iws-error'); return announce(submitError); }
      if (!T) { submitError = 'Sign in to the school server to submit.'; render('#iws-error'); return announce(submitError); }
      busy = true; submitError = ''; render('[data-submit]');
      T.post('/api/worksheet/submit', {lessonId: l.id, answers: st.answers, sketches: sketches()}).then(function (r) {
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
        st.answers = items.map(function () { return ''; }); st.flags = items.map(function () { return false; }); st.dots = {}; st.parts = {}; st.sketch = {}; st.notes = {}; counted = {}; hintOpen = {};
        st.step = 0; st.started = true; saveLocal(); setStatus('🔁 New attempt started'); render('.iws-heading');
        if(opts.onRetry)opts.onRetry();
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
      if (t.hasAttribute('data-val')) return setAnswer(it.index, t.getAttribute('data-val'), '[data-val="' + t.getAttribute('data-val').replace(/"/g, '') + '"]');
      if (t.hasAttribute('data-ord')) {
        // Tap numbers in order; tapping a placed number takes it (and the ones after it) back.
        var ok = +t.getAttribute('data-ord'), ord = partsOf(it).slice(), at0 = ord.indexOf(ok);
        if (at0 >= 0) ord = ord.slice(0, at0); else ord.push(ok);
        st.parts[it.index] = ord;
        return setAnswer(it.index, ord.length === it.values.length ? ord.map(function (k) { return it.values[k].v; }).join(', ') : '', '[data-ord="' + ok + '"]');
      }
      if (t.hasAttribute('data-slot')) {
        var p = +t.getAttribute('data-slot'), so = +t.getAttribute('data-slot-opt'), sp = partsOf(it).slice();
        sp[p] = it.parts[p].options[so].v; st.parts[it.index] = sp;
        var full = it.parts.every(function (_, j) { return sp[j]; });
        return setAnswer(it.index, full ? joinParts(it, sp) : '', '[data-slot="' + p + '"][data-slot-opt="' + so + '"]');
      }
      if (t.hasAttribute('data-multi')) {
        var mo = it.options[+t.getAttribute('data-multi')].v, mp = partsOf(it).slice(), mi = mp.indexOf(mo);
        if (mi >= 0) mp.splice(mi, 1); else mp.push(mo);
        st.parts[it.index] = mp;
        return setAnswer(it.index, multiOf(it).join(', '), '[data-multi="' + t.getAttribute('data-multi') + '"]');
      }
      if (t.hasAttribute('data-sketch-undo')) { (st.sketch[it.index] || []).pop(); return setAnswer(it.index, openAnswer(it.index), (st.sketch[it.index] || []).length ? '[data-sketch-undo]' : '[data-note]'); }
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
      if (t.hasAttribute('data-clear')) {
        st.dots[it.index] = []; counted[it.index] = []; delete st.parts[it.index]; delete st.sketch[it.index]; delete st.notes[it.index];
        setAnswer(it.index, '', it.kind === 'dots' ? '[data-canvas]' : it.kind === 'open' ? '[data-note]' : it.kind === 'number' || it.kind === 'text' ? '[data-input]' : '.iws-opt'); return announce('Answer cleared.');
      }
      if (t.hasAttribute('data-jump')) { st.started = true; return go(+t.getAttribute('data-jump')); }
      if (t.hasAttribute('data-review')) return go(n);
      if (t.hasAttribute('data-prev')) { if (st.step === 0) { st.started = false; saveLocal(); return render('[data-start]'); } return go(st.step - 1); }
      if (t.hasAttribute('data-next')) {
        if (!st.answers[it.index]) {
          var qn = it.index + 1;
          submitError = it.kind === 'dots' ? 'Draw your answer for question ' + qn + ' before you continue.'
            : it.kind === 'open' ? 'Draw your answer, or have a grown-up type what you say, for question ' + qn + ' before you continue.'
            : it.kind === 'order' ? 'Tap all the ' + (it.pictured ? 'cards' : 'numbers') + ' in order for question ' + qn + ' before you continue.'
            : it.kind === 'slots' ? 'Choose both answers for question ' + qn + ' before you continue.'
            : it.kind === 'multi' ? 'Choose at least one answer for question ' + qn + ' before you continue.'
            : it.kind === 'number' ? 'Type a number for question ' + qn + ' before you continue.'
            : it.kind === 'text' ? 'Type your answer for question ' + qn + ' before you continue.'
            : 'Choose an answer for question ' + qn + ' before you continue.';
          render('#iws-error'); announce(submitError); submitError = ''; return;
        }
        return go(st.step + 1);
      }
      if (t.hasAttribute('data-submit')) { if (answered() < n || !server()) return submit(); confirming = true; return render('#iws-confirm-title'); }
      if (t.hasAttribute('data-cancel-submit')) { confirming = false; return render('[data-submit]'); }
      if (t.hasAttribute('data-confirm-submit')) { confirming = false; return submit(); }
      if (t.hasAttribute('data-retry')) return retry();
      if (t.hasAttribute('data-return')) {
        var top = document.querySelector('#curriculum-body h1') || document.querySelector('#curriculum-body');
        if (top) { top.setAttribute('tabindex', '-1'); top.focus({preventScroll: true}); top.scrollIntoView({behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start'}); }
        return;
      }
      if (t.hasAttribute('data-reset')) {
        var T = server(); if (!T) return;
        T.post('/api/worksheet/reset', {lessonId: l.id}).then(function () { submitted = null; writeLocal(doneKey, null); st.answers = items.map(function () { return ''; }); st.flags = items.map(function () { return false; }); st.dots = {}; st.parts = {}; st.sketch = {}; st.notes = {}; counted = {}; st.step = 0; st.started = false; saveLocal(); setStatus('Attempt reset'); render('.iws-heading'); })
          .catch(function (e2) { setStatus(friendly(e2, 'resetting'), 'bad'); });
      }
    }
    function onKey(e) {
      if (!submitted && e.key === 'Enter' && e.target.closest('[data-input]')) { e.preventDefault(); var nx = body.querySelector('[data-next]'); if (nx) onClick({target: nx}); return; }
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
        var view = function (x) { x = x || {}; return JSON.stringify([x.reviews || null, x.prompts || null, !!x.historical, x.versionLabel || '']); };
        var fresh = !submitted; changed = fresh || view(submitted) !== view(r.submitted);  // new teacher feedback or historical prompts
        submitted = r.submitted; writeLocal(doneKey, submitted); writeLocal(localKey, null);
        // A submission made on another device still completes the lesson here.
        if ((fresh || opts.restoreCompletion) && opts.onSubmitted) opts.onSubmitted(submitted, false);
      } else {
        if (submitted) { submitted = null; writeLocal(doneKey, null); changed = true; }
        if (r.draft && (!st.updatedAt || r.draft.updatedAt > st.updatedAt) && r.draft.answers.length === n) {
          st.answers = r.draft.answers.map(String); if (Array.isArray(r.draft.flags) && r.draft.flags.length === n) st.flags = r.draft.flags.map(Boolean);
          if (Array.isArray(r.draft.sketches)) r.draft.sketches.forEach(function (s, i) { if (Array.isArray(s) && s.length) st.sketch[i] = s; });
          items.forEach(function (it, i) { if (it.review && st.answers[i] && st.answers[i] !== DRAWN) st.notes[i] = st.answers[i]; if (it.kind === 'multi') st.parts[i] = st.answers[i] ? st.answers[i].split(/\s*,\s*/) : []; });
          st.updatedAt = r.draft.updatedAt; if (st.started) st.step = Math.min(st.step, n); saveLocal(); changed = true; setStatus('☁️ Restored your saved work', 'ok');
        }
      }
      if (root.isConnected && changed) render();
    }).catch(function () { if (!submitted) offline(); });
  }

  // Pre-K worksheets with an on-screen format (Science prompts become draw-or-tell answers for teacher review),
  // and Grade 1 authored worksheets.
  var SUBJECTS = {math: true, science: true, elar: true};
  function supports(l) {
    if(l && /^grade-[678]$/.test(l.grade)) return !!(SUBJECTS[l.subject] && problemsOf(l).length);
    // Kindergarten to Grade 5: authored worksheets only (each question carries its kind; answers stay on the server).
    if (l && l.grade !== 'pre-k' && GRADE_NAME[l.grade]) return !!(SUBJECTS[l.subject] && l.worksheet && l.worksheetStatus === 'available' && authoredItems(l));
    if (!l || l.grade !== 'pre-k' || !SUBJECTS[l.subject] || !l.worksheet || l.worksheetStatus !== 'available') return false;
    var n = problemsOf(l).length, t = table(l);
    return n > 0 && (LESSONS[l.id] || (t && t.length === n) || l.subject === 'science' || !!authoredItems(l));
  }
  window.XAInteractiveWorksheet = {supports: supports, mount: mount};
}());
