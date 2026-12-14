/* Teacher Review: a tab on the teacher dashboard for teacher-reviewed worksheet answers (Pre-K and Grade 1).
   All data comes from the school server, which checks the teacher's role and classes on every
   request (lms/server/interactive-worksheets.js). Nothing here decides who may see what. */
(function () {
  'use strict';
  var T = window.App && App.views && App.views.teacher; if (!T) return;
  var esc = App.esc;
  var SUBJECT = {math: 'Math', elar: 'ELAR', science: 'Science'}, GRADE = {'pre-k': 'Pre-K', kindergarten: 'Kindergarten', 'grade-1': 'Grade 1', 'grade-2': 'Grade 2', 'grade-3': 'Grade 3', 'grade-4': 'Grade 4', 'grade-5': 'Grade 5'};
  var STATUS = {pending: '⏳ Pending', reviewed: '✅ Reviewed', 'needs-follow-up': '🔁 Needs follow-up'};
  var S = {view: 'queue', items: null, counts: null, loading: false, error: '', current: null, detail: null, choice: null, saving: false, msg: '', msgBad: false,
    f: {subject: '', lesson: '', student: '', status: '', q: '', sort: 'newest'}};
  var el = null;
  T.tabs.push(['review', '📝 Review']);

  function server() { var X = window.XPSync; return X && X.transport && String(X.transport.id || '').indexOf('server:') === 0 && X.token ? X.transport : null; }
  function when(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString([], {dateStyle: 'medium', timeStyle: 'short'}); }
  function friendly(e) { var s = e && e.status; return s === 401 ? 'Please sign in again.' : s === 403 ? 'You can only review students in your classes.' : !s ? 'Cannot reach the school server. Check the Wi-Fi, then try again.' : 'Something went wrong. Please try again.'; }
  // Dashboard tabs are clickable boxes; make every one reachable and usable with the keyboard.
  function keyboardTabs() {
    document.querySelectorAll('.tabs .tab').forEach(function (t) {
      if (t._xaKey) return; t._xaKey = true; t.tabIndex = 0; t.setAttribute('role', 'button');
      t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.click(); } });
    });
    var on = document.querySelector('.tabs .tab.on'); if (on) on.setAttribute('aria-current', 'page');
  }

  var original = T.render;
  T.render = function (tab, view, me) {
    keyboardTabs();
    if (tab !== 'review') return original.apply(this, arguments);
    el = view; render();
    if (S.items === null && !S.loading && server()) load();
  };

  /* ---------- data ---------- */
  function load(keepFocus) {
    var X = server(); if (!X) return render();
    S.loading = true; S.error = ''; render();
    X.get('/api/worksheet/reviews').then(function (r) {
      S.items = r.items || []; S.counts = r.counts || {}; S.loading = false; render(keepFocus);
    }).catch(function (e) { S.loading = false; S.error = friendly(e); render('#trv-retry'); });
  }
  function filtered() {
    var f = S.f, q = f.q.trim().toLowerCase();
    var list = (S.items || []).filter(function (x) {
      return (!f.subject || x.subject === f.subject) && (!f.lesson || x.lessonId === f.lesson) && (!f.student || x.studentId === f.student) && (!f.status || x.status === f.status) &&
        (!q || [x.studentName, x.lessonTitle, x.worksheetTitle, x.prompt, SUBJECT[x.subject]].join(' ').toLowerCase().indexOf(q) >= 0);
    });
    // Newest or oldest submission first; within one submission, questions always in order.
    return list.sort(function (a, b) {
      if (a.submittedAt !== b.submittedAt) return (a.submittedAt < b.submittedAt ? -1 : 1) * (f.sort === 'oldest' ? 1 : -1);
      return a.studentName < b.studentName ? -1 : a.studentName > b.studentName ? 1 : a.question - b.question;
    });
  }
  function open(id) {
    var X = server(); if (!X) return;
    S.view = 'review'; S.current = id; S.detail = null; S.msg = ''; S.error = ''; render('#trv-title');
    X.get('/api/worksheet/review?id=' + encodeURIComponent(id)).then(function (r) {
      S.detail = r.item; S.choice = r.item.review.status; render('#trv-title');
    }).catch(function (e) { S.error = friendly(e); render('#trv-back'); });
  }
  function save() {
    var X = server(), d = S.detail; if (!X || !d || S.saving) return;
    var note = el.querySelector('#trv-note'), fb = el.querySelector('#trv-feedback');
    S.saving = true; S.msg = 'Saving…'; S.msgBad = false; status();
    X.post('/api/worksheet/review', {id: d.id, status: S.choice, privateNote: note.value, feedback: fb.value}).then(function (r) {
      S.saving = false; d.review.status = r.status; d.review.privateNote = note.value.trim(); d.review.feedback = fb.value.trim(); d.review.updatedAt = r.updatedAt;
      var it = (S.items || []).filter(function (x) { return x.id === d.id; })[0];
      if (it && it.status !== r.status) { S.counts[it.status]--; S.counts[r.status] = (S.counts[r.status] || 0) + 1; it.status = r.status; }
      S.msg = 'Saved. Status: ' + STATUS[r.status].replace(/^\S+\s/, '') + '.'; render('#trv-save');
      var m = el.querySelector('#trv-msg'); if (m) { m.textContent = ''; setTimeout(function () { m.textContent = S.msg; }, 60); }  // announce after the rebuild
    }).catch(function (e) { S.saving = false; S.msg = 'Not saved. ' + friendly(e); S.msgBad = true; status(); });
  }

  /* ---------- screens ---------- */
  function render(focus) {
    if (!el || !el.isConnected) return;
    el.innerHTML = '<section class="trv" aria-labelledby="trv-h">' + (S.view === 'review' ? reviewScreen() : queueScreen()) + '</section>';
    if (S.view === 'review') paint();
    wire();
    var f = focus && el.querySelector(focus); if (f) f.focus({preventScroll: false});
  }
  function status() { var s = el && el.querySelector('#trv-msg'); if (s) { s.textContent = S.msg; s.className = 'trv-msg' + (S.msgBad ? ' bad' : ''); } }
  function options(list, value, all) { return '<option value="">' + all + '</option>' + list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === value ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function uniq(key, label) { var seen = {}, out = []; (S.items || []).forEach(function (x) { if (!seen[x[key]]) { seen[x[key]] = 1; out.push([x[key], x[label]]); } }); return out.sort(function (a, b) { return a[1] < b[1] ? -1 : 1; }); }
  function queueScreen() {
    var head = '<h2 id="trv-h">📝 Teacher Review</h2><p class="trv-sub">Drawings, explanations and tell-a-grown-up answers from your Pre-K and Grade 1 students. Look at each child’s work and leave kind feedback.</p>';
    if (!server()) return head + '<div class="card trv-empty"><p><b>Teacher review needs the school server.</b></p><p>Sign in to the school server to see your students’ worksheet answers. Review is not available in this offline copy.</p></div>';
    if (S.error && !S.items) return head + '<div class="card trv-error" role="alert"><p>' + esc(S.error) + '</p><button type="button" class="btn" id="trv-retry">Try again</button></div>';
    if (S.items === null) return head + '<div class="card trv-loading" role="status" aria-live="polite">Loading student work…</div>';
    var c = S.counts || {}, list = filtered(), f = S.f;
    return head +
      '<div class="trv-stats" role="group" aria-label="Review counts"><div class="card stat"><small>Pending review</small><b>' + (c.pending || 0) + '</b></div>' +
        '<div class="card stat"><small>Reviewed</small><b>' + (c.reviewed || 0) + '</b></div><div class="card stat"><small>Needs follow-up</small><b>' + (c['needs-follow-up'] || 0) + '</b></div></div>' +
      '<form class="card trv-filters" id="trv-filters" role="search" aria-label="Filter student work" onsubmit="return false">' +
        '<label>Subject<select data-f="subject">' + options([['math', 'Math'], ['elar', 'ELAR'], ['science', 'Science']], f.subject, 'All subjects') + '</select></label>' +
        '<label>Lesson<select data-f="lesson">' + options(uniq('lessonId', 'lessonTitle'), f.lesson, 'All lessons') + '</select></label>' +
        '<label>Student<select data-f="student">' + options(uniq('studentId', 'studentName'), f.student, 'All students') + '</select></label>' +
        '<label>Status<select data-f="status">' + options([['pending', 'Pending'], ['reviewed', 'Reviewed'], ['needs-follow-up', 'Needs follow-up']], f.status, 'Any status') + '</select></label>' +
        '<label>Search<input type="search" data-f="q" value="' + esc(f.q) + '" placeholder="Name, lesson or question"></label>' +
        '<label>Sort<select data-f="sort">' + options([['newest', 'Newest first'], ['oldest', 'Oldest first']], f.sort, '').replace('<option value="">' + '' + '</option>', '') + '</select></label>' +
        '<button type="button" class="btn sm" id="trv-refresh">↻ Refresh</button></form>' +
      '<p class="trv-count" id="trv-count" role="status" aria-live="polite">' + list.length + (list.length === 1 ? ' answer' : ' answers') + ' shown</p>' +
      '<div id="trv-list">' + listMarkup(list) + '</div>';
  }
  function listMarkup(list) {
    if (!(S.items || []).length) return '<div class="card trv-empty"><p><b>Nothing to review yet.</b></p><p>When your students finish a worksheet with drawing or tell-a-grown-up questions, their work will appear here.</p></div>';
    if (!list.length) return '<div class="card trv-empty"><p><b>No answers match these filters.</b></p><p>Try a different subject, student or status.</p></div>';
    return '<ul class="trv-list">' + list.map(function (x) {
      return '<li class="card trv-item"><div class="trv-item-top"><b class="trv-name">' + esc(x.studentName) + '</b><span class="pill trv-subj">' + esc((GRADE[x.grade] ? GRADE[x.grade] + ' ' : '') + (SUBJECT[x.subject] || x.subject)) + '</span>' +
        '<span class="trv-status s-' + esc(x.status) + '">' + STATUS[x.status] + '</span></div>' +
        '<p class="trv-lesson">' + esc(x.lessonTitle) + ' · <span>' + esc(x.worksheetTitle) + '</span></p>' +
        (x.promptLabel ? '<p class="trv-version">' + esc(x.promptLabel) + '</p>' : '') +
        '<p class="trv-q">Question ' + x.question + ': ' + esc(x.prompt) + '</p>' +
        '<p class="trv-meta"><span>' + esc(x.responseType) + '</span><span>Submitted ' + esc(when(x.submittedAt)) + '</span>' + (x.attempt > 1 ? '<span>Attempt ' + x.attempt + '</span>' : '') + '</p>' +
        '<button type="button" class="btn pri trv-open" data-open="' + esc(x.id) + '" aria-label="Open review: ' + esc(x.studentName) + ', ' + esc(x.lessonTitle) + ', question ' + x.question + '">Open Review</button></li>';
    }).join('') + '</ul>';
  }
  function reviewScreen() {
    var list = filtered(), i = list.map(function (x) { return x.id; }).indexOf(S.current), d = S.detail;
    var nav = '<div class="trv-nav"><button type="button" class="btn" id="trv-back">← Back to Review Queue</button>' +
      '<span class="sp"></span><button type="button" class="btn" id="trv-prev"' + (i > 0 ? '' : ' disabled') + ' aria-label="Previous submission">← Previous</button>' +
      '<button type="button" class="btn" id="trv-next"' + (i >= 0 && i < list.length - 1 ? '' : ' disabled') + ' aria-label="Next submission">Next →</button></div>';
    if (S.error) return '<h2 id="trv-h" class="sr-only">Review</h2>' + nav + '<div class="card trv-error" role="alert"><p>' + esc(S.error) + '</p></div>';
    if (!d) return '<h2 id="trv-h" class="sr-only">Review</h2>' + nav + '<div class="card trv-loading" role="status" aria-live="polite">Loading this answer…</div>';
    var r = d.response || {}, rv = d.review || {}, lines = (r.drawing || []).length;
    var choice = function (val, label) { return '<button type="button" class="btn trv-choice' + (S.choice === val ? ' on' : '') + '" data-choice="' + val + '" aria-pressed="' + (S.choice === val) + '">' + label + '</button>'; };
    return nav +
      '<article class="card trv-review" aria-labelledby="trv-title">' +
        '<p class="trv-kicker">' + esc((GRADE[d.grade] ? GRADE[d.grade] + ' ' : '') + (SUBJECT[d.subject] || d.subject)) + ' · ' + esc(d.lessonTitle) + ' · ' + esc(d.worksheetTitle) + '</p>' +
        '<h2 id="trv-h" class="sr-only">Review</h2><h3 id="trv-title" tabindex="-1">' + esc(d.studentName) + ' — Question ' + d.question + '</h3>' +
        (d.promptLabel ? '<p class="trv-version">' + esc(d.promptLabel) + '</p>' : '') +
        '<p class="trv-prompt"><b>Question:</b> ' + esc(d.prompt) + '</p>' +
        '<p class="trv-meta"><span>' + esc(d.responseType) + '</span><span>Submitted ' + esc(when(d.submittedAt)) + '</span>' + (d.attempt > 1 ? '<span>Attempt ' + d.attempt + '</span>' : '') + '<span>' + STATUS[rv.status] + '</span></p>' +
        '<h4>Student work</h4>' +
        '<div class="trv-work"><div class="trv-draw-wrap">' + (lines ? '<canvas id="trv-canvas" width="640" height="320" role="img" aria-label="' + esc(d.studentName) + '’s drawing, ' + lines + (lines === 1 ? ' line' : ' lines') + '"></canvas>' : '<p class="trv-none">No drawing for this answer.</p>') + '</div>' +
          '<div class="trv-note-box"><p class="trv-label">' + (d.grade !== 'pre-k' ? 'Written answer' : 'Grown-up note') + '</p><p class="trv-note">' + (r.note ? esc(r.note) : '<span class="trv-none">' + (d.grade !== 'pre-k' ? 'No written answer.' : 'No note was written.') + '</span>') + '</p></div></div>' +
      '</article>' +
      '<section class="card trv-controls" aria-labelledby="trv-ctl-h"><h3 id="trv-ctl-h">Your review</h3>' +
        '<div class="trv-choices" role="group" aria-label="Review status">' + choice('reviewed', '✅ Mark Reviewed') + choice('needs-follow-up', '🔁 Needs Follow-up') + choice('pending', '⏳ Return to Pending') + '</div>' +
        '<label class="trv-field">Feedback for the student <small>(the child and family will see this — keep it kind and simple)</small>' +
          '<textarea id="trv-feedback" maxlength="500" rows="3" placeholder="Great drawing! I can see the bell and your ears.">' + esc(rv.feedback || '') + '</textarea></label>' +
        '<label class="trv-field">Private teacher note <small>(only teachers see this)</small><textarea id="trv-note" maxlength="1000" rows="3">' + esc(rv.privateNote || '') + '</textarea></label>' +
        '<div class="trv-save-row"><button type="button" class="btn pri" id="trv-save">💾 Save</button><p class="trv-msg' + (S.msgBad ? ' bad' : '') + '" id="trv-msg" role="status" aria-live="polite">' + esc(S.msg) + '</p></div>' +
        (rv.updatedAt ? '<p class="trv-meta">Last saved ' + esc(when(rv.updatedAt)) + (rv.reviewedBy ? ' by ' + esc(rv.reviewedBy) : '') + '</p>' : '') +
      '</section>';
  }
  // The learner's own strokes (points 0–100), drawn on a plain canvas.
  function paint() {
    var c = el.querySelector('#trv-canvas'), d = S.detail; if (!c || !d || !c.getContext) return;
    var x = c.getContext('2d'), W = c.width, H = c.height;
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 7; x.strokeStyle = '#1f1b3d'; x.fillStyle = '#1f1b3d';
    (d.response.drawing || []).forEach(function (s) {
      if (!s.length) return;
      if (s.length === 1) { x.beginPath(); x.arc(s[0][0] / 100 * W, s[0][1] / 100 * H, 5, 0, 7); x.fill(); return; }
      x.beginPath(); x.moveTo(s[0][0] / 100 * W, s[0][1] / 100 * H);
      for (var k = 1; k < s.length; k++) x.lineTo(s[k][0] / 100 * W, s[k][1] / 100 * H);
      x.stroke();
    });
  }
  function wire() {
    var q = function (s) { return el.querySelector(s); };
    if (q('#trv-retry')) q('#trv-retry').onclick = function () { load('#trv-h'); };
    if (q('#trv-refresh')) q('#trv-refresh').onclick = function () { S.items = null; load('#trv-refresh'); };
    el.querySelectorAll('[data-f]').forEach(function (inp) {
      var ev = inp.tagName === 'SELECT' ? 'change' : 'input';
      inp.addEventListener(ev, function () {
        S.f[inp.getAttribute('data-f')] = inp.value;
        var list = filtered(); q('#trv-list').innerHTML = listMarkup(list);
        q('#trv-count').textContent = list.length + (list.length === 1 ? ' answer' : ' answers') + ' shown';
        wireOpen();
      });
    });
    wireOpen();
    if (q('#trv-back')) q('#trv-back').onclick = function () { var id = S.current; S.view = 'queue'; S.detail = null; S.error = ''; render(); var b = el.querySelector('[data-open="' + id + '"]'); (b || el.querySelector('#trv-h')).focus(); };
    var step = function (dir) { var list = filtered(), i = list.map(function (x) { return x.id; }).indexOf(S.current); if (list[i + dir]) open(list[i + dir].id); };
    if (q('#trv-prev')) q('#trv-prev').onclick = function () { step(-1); };
    if (q('#trv-next')) q('#trv-next').onclick = function () { step(1); };
    el.querySelectorAll('[data-choice]').forEach(function (b) {
      b.onclick = function () { S.choice = b.getAttribute('data-choice'); el.querySelectorAll('[data-choice]').forEach(function (o) { var on = o === b; o.classList.toggle('on', on); o.setAttribute('aria-pressed', String(on)); }); };
    });
    if (q('#trv-save')) q('#trv-save').onclick = save;
  }
  function wireOpen() { el.querySelectorAll('[data-open]').forEach(function (b) { b.onclick = function () { open(b.getAttribute('data-open')); }; }); }
}());
