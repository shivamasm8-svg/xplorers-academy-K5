/* Canonical visual quiz used by the standalone QuestBuilder front page. */
(function () {
  var esc = Player.esc;
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var norm = function (s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, '').replace(/[.!]+$/, ''); };
  var answerText = function (q) {
    if (q.type === 'order') return (q.items || []).join(' → ');
    if (q.type === 'match') return (q.pairs || []).map(function (p) { return p[0] + ' = ' + p[1]; }).join(', ');
    if (q.type === 'tf') return q.answer ? 'True' : 'False';
    if (q.type === 'input') return String(q.answer || '').split('|')[0];
    return (q.options || [])[q.answer];
  };
  var normalize = function (q) { var n = Object.assign({}, q); n.type = q.type || q.questionType || 'mc'; n.options = q.options || q.choices; n.answer = q.answer !== undefined ? q.answer : q.correctAnswer; n.explain = q.explain || q.explanation || ''; return n; };
  var media = function (s) { return s ? '<div class="fpi-emedia">' + esc(s) + '</div>' : ''; };
  var questionBody = function (q) {
    if (q.type === 'input') return '<div class="fpi-inrow"><input class="fpi-ans" placeholder="Type your answer" autocomplete="off"><button class="fpi-opt fpi-check">Check ✅</button></div>';
    if (q.type === 'order') return '<div class="fpi-dnd-hint">👆 Drag the tiles into the right order (or tap two tiles to swap them)</div><div class="fpi-orow">' + shuffle((q.items || []).map(function (x, i) { return '<div class="fpi-chip" data-i="' + i + '">' + esc(x) + '</div>'; })).join('') + '</div><div class="fpi-inrow"><button class="fpi-opt fpi-check">Check ✅</button></div>';
    if (q.type === 'match') return '<div class="fpi-dnd-hint">👆 Drag each answer onto its partner (or tap an answer, then a box)</div><div class="fpi-mgrid">' + (q.pairs || []).map(function (p, i) { return '<div class="fpi-mslot" data-i="' + i + '"><div class="fpi-mleft">' + esc(p[0]) + '</div><div class="fpi-mdrop"></div></div>'; }).join('') + '</div><div class="fpi-mpool">' + shuffle((q.pairs || []).map(function (p, i) { return '<div class="fpi-chip" data-i="' + i + '">' + esc(p[1]) + '</div>'; })).join('') + '</div><div class="fpi-inrow"><button class="fpi-opt fpi-check" disabled>Check ✅</button></div>';
    var opts = q.type === 'tf' ? [{ k: 'true', h: '✅ True' }, { k: 'false', h: '❌ False' }] : (q.options || []).map(function (x, i) { return { k: String(i), h: x }; });
    return '<div class="fpi-opts">' + opts.map(function (o) { return '<button class="fpi-opt" data-k="' + esc(o.k) + '">' + esc(o.h) + '</button>'; }).join('') + '</div><div class="fpi-inrow"><button class="fpi-opt fpi-check" disabled>Check ✅</button></div>';
  };
  function open(o) {
    var qs = o.lesson.quiz.questions.map(normalize), state = { i: 0, score: 0, responses: [], started: Date.now(), selected: null, checked: false }, root = document.createElement('div');
    root.className = 'front-page-quiz-root';
    document.body.appendChild(root);
    function close() { root.remove(); }
    function results() {
      var total = qs.length, pct = Math.round(state.score / total * 100);
      root.innerHTML = hud() + '<div class="fpi-shell"><div class="fpi-card fpi-results fpi-pop-in"><h1>' + (pct === 100 ? '🌟 LEGENDARY!' : pct >= 70 ? '🎉 Great job!' : '✅ Level complete!') + '</h1><div class="fpi-bigstars"><span class="on">★</span><span class="' + (pct >= 70 ? 'on' : '') + '">★</span><span class="' + (pct === 100 ? 'on' : '') + '">★</span></div><p>✅ ' + state.score + '/' + total + ' correct</p><p>⭐ ' + (state.score * 10) + ' XP earned</p><div class="fpi-row"><button class="fpi-btn" id="fpi-retry">🔁 Play again</button><button class="fpi-btn fpi-primary" id="fpi-done">🗺️ Return to lesson</button></div></div></div>';
      root.querySelector('#fpi-retry').onclick = function () { state = { i: 0, score: 0, responses: [], started: Date.now(), selected: null, checked: false }; render(); };
      root.querySelector('#fpi-done').onclick = function () { close(); o.onFinish({ score: state.score, total: total, pct: pct, responses: state.responses, secs: Math.round((Date.now() - state.started) / 1000), xp: state.score * 10 }); };
    }
    function render() {
      if (state.i >= qs.length) return results();
      var q = qs[state.i]; state.selected = null; state.checked = false;
      root.innerHTML = hud() + '<div class="fpi-shell"><div class="fpi-lvhead"><button class="fpi-back">⬅ Lesson</button><h2>' + esc(o.lesson.icon || '⭐') + ' ' + esc(o.lesson.title) + '</h2><div class="fpi-prog"><div style="width:' + (state.i / qs.length * 100) + '%"></div></div><span>Q ' + (state.i + 1) + '/' + qs.length + '</span><button class="fpi-exit">✕ Exit</button></div><div class="fpi-card fpi-qcard fpi-pop-in"><div class="fpi-prompt">' + esc(q.prompt) + '</div>' + media(q.media) + questionBody(q) + '<div class="fpi-explain"></div><button class="fpi-next" disabled>Next Question ➜</button></div></div>';
      root.querySelector('.fpi-back').onclick = root.querySelector('.fpi-exit').onclick = close;
      var card = root.querySelector('.fpi-qcard'), check = root.querySelector('.fpi-check'), next = root.querySelector('.fpi-next'), explain = root.querySelector('.fpi-explain');
      function selectedValue() { if (q.type === 'input') return root.querySelector('.fpi-ans').value.trim(); if (q.type === 'tf') return state.selected; if (q.type === 'mc') return state.selected; return null; }
      function checkAnswer() {
        if (state.checked) return;
        var ok = false, answer = selectedValue();
        if (q.type === 'mc') ok = String(answer) === String(q.answer);
        else if (q.type === 'tf') ok = String(answer) === String(!!q.answer);
        else if (q.type === 'input') ok = String(q.answer || '').split('|').some(function (x) { return norm(x) === norm(answer); });
        else if (q.type === 'order') ok = Array.prototype.every.call(root.querySelectorAll('.fpi-orow .fpi-chip'), function (el, i) { return String(el.dataset.i) === String(i); });
        else if (q.type === 'match') ok = Array.prototype.every.call(root.querySelectorAll('.fpi-mslot'), function (slot) { var chip = slot.querySelector('.fpi-chip'); return chip && chip.dataset.i === slot.dataset.i; });
        state.checked = true; if (ok) state.score++; state.responses.push({ i: state.i, type: q.type, correct: ok, given: answer }); card.classList.add(ok ? 'fpi-good' : 'fpi-bad');
        root.querySelectorAll('.fpi-opt').forEach(function (b) { b.disabled = true; });
        explain.innerHTML = ok ? '🎉 Awesome! You got it!' : '💡 ' + (q.explain ? esc(q.explain) : 'The answer is <b>' + esc(answerText(q)) + '</b>.'); explain.classList.add('show'); next.disabled = false;
      }
      function select(btn) { if (state.checked) return; root.querySelectorAll('.fpi-opts .fpi-opt').forEach(function (b) { b.classList.remove('fpi-sel'); }); btn.classList.add('fpi-sel'); state.selected = btn.dataset.k; check.disabled = false; }
      if (q.type === 'mc' || q.type === 'tf') root.querySelectorAll('.fpi-opts .fpi-opt').forEach(function (b) { b.onclick = function () { select(b); }; });
      if (q.type === 'input') { var inp = root.querySelector('.fpi-ans'); inp.oninput = function () { check.disabled = !inp.value.trim(); }; inp.onkeydown = function (e) { if (e.key === 'Enter') checkAnswer(); }; }
      if (check) check.onclick = checkAnswer;
      if (q.type === 'order') wireOrder(root, check);
      if (q.type === 'match') wireMatch(root, check);
      next.onclick = function () { state.i++; render(); };
    }
    function hud() { return '<header class="fpi-hud"><div class="fpi-brand">Texas Math Quest: Pre-K</div><div class="fpi-level">Lv 1 <span class="fpi-xpbar"><i></i></span><small>0/100 XP</small></div><div class="fpi-pill">🪙 0</div><div class="fpi-pill">🔥 x0</div><span class="fpi-sound">🔊</span></header>'; }
    function wireOrder(scope, check) { var chips = scope.querySelectorAll('.fpi-orow .fpi-chip'), selected = null; chips.forEach(function (chip) { chip.onclick = function () { if (selected === chip) { chip.classList.remove('fpi-sel'); selected = null; return; } if (!selected) { selected = chip; chip.classList.add('fpi-sel'); return; } var p = chip.parentNode, marker = document.createElement('i'); p.replaceChild(marker, selected); p.replaceChild(selected, chip); p.replaceChild(chip, marker); selected.classList.remove('fpi-sel'); chip.classList.remove('fpi-sel'); selected = null; check.disabled = false; }; }); }
    function wireMatch(scope, check) { var selected = null; scope.querySelectorAll('.fpi-chip').forEach(function (chip) { chip.onclick = function () { if (selected) selected.classList.remove('fpi-sel'); selected = chip; chip.classList.add('fpi-sel'); }; }); scope.querySelectorAll('.fpi-mslot').forEach(function (slot) { slot.onclick = function () { if (!selected) return; var old = slot.querySelector('.fpi-chip'); if (old) scope.querySelector('.fpi-mpool').appendChild(old); slot.querySelector('.fpi-mdrop').appendChild(selected); selected.classList.remove('fpi-sel'); selected = null; check.disabled = !!scope.querySelector('.fpi-mpool .fpi-chip'); }; }); }
    render(); return true;
  }
  window.FrontPageInteractiveQuiz = { open: open };
}());
