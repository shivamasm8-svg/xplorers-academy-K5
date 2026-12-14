/* Answer keys: a teacher-dashboard tab listing the protected Math answer keys. The list and every file come from
   the online LMS server, which checks the teacher role on each request (/api/answer-keys, /api/files/<id>).
   Files open in a new tab through that authenticated route only; no storage address ever reaches the browser. */
(function () {
  'use strict';
  var T = window.App && App.views && App.views.teacher; if (!T) return;
  var esc = App.esc;
  var S = {keys: null, loading: false, error: '', grade: ''};
  var el = null;
  T.tabs.push(['keys', '🔑 Answer keys']);

  function server() { var X = window.XPSync; return X && X.transport && String(X.transport.id || '').indexOf('server:') === 0 && X.token ? X.transport : null; }
  var original = T.render;
  T.render = function (tab, view, me) {
    if (tab !== 'keys') return original.apply(this, arguments);
    el = view; render();
    if (S.keys === null && !S.loading && server()) load();
  };
  function load() {
    var X = server(); if (!X) return render();
    S.loading = true; S.error = ''; render();
    X.get('/api/answer-keys').then(function (r) { S.keys = r.keys || []; S.loading = false; render(); })
      .catch(function (e) {
        S.loading = false; S.keys = null;
        S.error = e && e.status === 404 ? 'Answer keys are available on the online LMS.' : e && e.status === 403 ? 'Only teachers can open answer keys.' : e && e.status === 401 ? 'Please sign in again.' : 'Could not load the answer keys. Try again.';
        render();
      });
  }
  function render() {
    if (!el) return;
    var grades = [], seen = {};
    (S.keys || []).forEach(function (k) { if (!seen[k.grade]) { seen[k.grade] = 1; grades.push(k.grade); } });
    var list = (S.keys || []).filter(function (k) { return !S.grade || k.grade === S.grade; });
    var groups = {};
    list.forEach(function (k) { var g = k.grade + '|' + k.title; (groups[g] = groups[g] || {grade: k.grade, title: k.title, files: []}).files.push(k); });
    el.innerHTML = '<h2>🔑 Answer keys</h2><p class="mut">Teacher-only Math answer keys. They open in a new tab and are never shown to students or families.</p>' +
      (!server() ? '<div class="card">Sign in on the online LMS to open answer keys.</div>' :
        S.loading ? '<div class="card" role="status">Loading answer keys…</div>' :
        S.error ? '<div class="card" role="alert">' + esc(S.error) + ' <button class="btn sm" id="ak-retry">Try again</button></div>' :
        '<label for="ak-grade">Grade</label><select id="ak-grade"><option value="">All grades</option>' + grades.map(function (g) { return '<option' + (g === S.grade ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select>' +
        (Object.keys(groups).length ? '<div class="list" style="margin-top:12px">' + Object.keys(groups).map(function (g) {
          var x = groups[g];
          return '<div class="row between card"><span><b>' + esc(x.grade) + '</b> · ' + esc(x.title) + '</span><span class="row">' + x.files.map(function (f) {
            return '<a class="btn sm" target="_blank" rel="noopener" href="/api/files/' + encodeURIComponent(f.id) + '" aria-label="Open ' + esc(x.grade + ' ' + x.title) + ' as ' + (f.format === 'pdf' ? 'PDF' : 'web page') + '">' + (f.format === 'pdf' ? '📄 PDF' : '🌐 Web page') + '</a>';
          }).join(' ') + '</span></div>';
        }).join('') + '</div>' : '<div class="card">No answer keys have been added yet.</div>'));
    var sel = el.querySelector('#ak-grade'); if (sel) sel.onchange = function () { S.grade = sel.value; render(); var s2 = el.querySelector('#ak-grade'); if (s2) s2.focus(); };
    var rt = el.querySelector('#ak-retry'); if (rt) rt.onclick = load;
  }
})();
