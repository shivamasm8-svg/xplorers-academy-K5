/* Shared visual models for Key Points and interactive worksheets (Pre-K and Grade 1).
   Every model is drawn as inline SVG or plain markup, marked aria-hidden: the caller always shows a
   visible word label or a text description, so nothing depends on a picture, an emoji or colour alone.
   Picture codes (XAVisuals.pic):
     shape:<circle|triangle|square|rectangle|hexagon|rhombus|trapezoid>[:<colour>]
     solid:<sphere|cube|cylinder|cone|prism>
     coin:<penny|nickel|dime|quarter>          drawn with its value written on it
     clock:<hour>,<minute>                     an analog clock face (hour 1–12, minute 0–59)
     tens:<tens>,<ones>                        base-ten rods and unit cubes
     arrow:<push|pull>                         a force arrow with a hand
   Anything else is shown as a picture character. */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var INK = '#1f1b3d';
  var FILL = {red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#facc15', purple: '#a78bfa', orange: '#fb923c'};
  var SHAPES = {
    circle: '<circle cx="24" cy="24" r="19"/>', triangle: '<polygon points="24,5 44,42 4,42"/>',
    square: '<rect x="6" y="6" width="36" height="36"/>', rectangle: '<rect x="2" y="12" width="44" height="26"/>',
    hexagon: '<polygon points="14,6 34,6 45,24 34,42 14,42 3,24"/>', rhombus: '<polygon points="24,3 43,24 24,45 5,24"/>',
    trapezoid: '<polygon points="14,10 34,10 45,40 3,40"/>'
  };
  var SOLIDS = {
    sphere: '<circle cx="24" cy="24" r="19" fill="#93c5fd"/><ellipse cx="24" cy="24" rx="19" ry="6" fill="none" stroke-dasharray="3 3"/>',
    cube: '<polygon points="8,16 30,16 30,40 8,40" fill="#fcd34d"/><polygon points="8,16 18,7 40,7 30,16" fill="#fde68a"/><polygon points="30,16 40,7 40,31 30,40" fill="#f59e0b"/>',
    cylinder: '<path d="M8 12 v24 a16 6 0 0 0 32 0 v-24" fill="#86efac"/><ellipse cx="24" cy="12" rx="16" ry="6" fill="#bbf7d0"/>',
    cone: '<path d="M24 4 L40 38 a16 6 0 0 1 -32 0 Z" fill="#f9a8d4"/><ellipse cx="24" cy="38" rx="16" ry="6" fill="#fbcfe8"/>',
    prism: '<polygon points="4,18 30,18 30,40 4,40" fill="#c4b5fd"/><polygon points="4,18 16,8 42,8 30,18" fill="#ddd6fe"/><polygon points="30,18 42,8 42,30 30,40" fill="#8b5cf6"/>'
  };
  var COINS = {penny: {r: 15, v: '1¢', f: '#d97706'}, nickel: {r: 17, v: '5¢', f: '#cbd5e1'}, dime: {r: 13, v: '10¢', f: '#e2e8f0'}, quarter: {r: 20, v: '25¢', f: '#cbd5e1'}};
  function svg(inner, cls, vb) { return '<svg class="xv ' + (cls || '') + '" viewBox="' + (vb || '0 0 48 48') + '" aria-hidden="true" focusable="false">' + inner + '</svg>'; }
  function clock(h, m) {
    h = ((+h || 12) % 12); m = Math.min(Math.max(+m || 0, 0), 59);
    var ha = (h + m / 60) * 30 * Math.PI / 180, ma = m * 6 * Math.PI / 180;
    var ticks = ''; for (var i = 1; i <= 12; i++) { var a = i * 30 * Math.PI / 180; ticks += '<text x="' + (24 + 15.5 * Math.sin(a)).toFixed(1) + '" y="' + (24 - 15.5 * Math.cos(a) + 2.6).toFixed(1) + '" font-size="6.5" text-anchor="middle" fill="' + INK + '" stroke="none">' + i + '</text>'; }
    return svg('<circle cx="24" cy="24" r="21" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' + ticks +
      '<line x1="24" y1="24" x2="' + (24 + 9 * Math.sin(ha)).toFixed(1) + '" y2="' + (24 - 9 * Math.cos(ha)).toFixed(1) + '" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<line x1="24" y1="24" x2="' + (24 + 14 * Math.sin(ma)).toFixed(1) + '" y2="' + (24 - 14 * Math.cos(ma)).toFixed(1) + '" stroke="#2563eb" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="24" r="1.8" fill="' + INK + '"/>', 'xv-clock');
  }
  function tens(t, o) {
    t = Math.min(+t || 0, 12); o = Math.min(+o || 0, 19);
    var w = 6 + t * 7 + (o ? 4 + Math.ceil(o / 5) * 7 : 0), s = '';
    for (var i = 0; i < t; i++) { s += '<rect x="' + (3 + i * 7) + '" y="3" width="5" height="42" rx="1" fill="#60a5fa" stroke="' + INK + '" stroke-width="1"/>'; for (var k = 1; k < 10; k++) s += '<line x1="' + (3 + i * 7) + '" x2="' + (8 + i * 7) + '" y1="' + (3 + k * 4.2) + '" y2="' + (3 + k * 4.2) + '" stroke="' + INK + '" stroke-width=".4"/>'; }
    for (var j = 0; j < o; j++) s += '<rect x="' + (7 + t * 7 + Math.floor(j / 5) * 7) + '" y="' + (40 - (j % 5) * 7) + '" width="5" height="5" fill="#fbbf24" stroke="' + INK + '" stroke-width="1"/>';
    return svg(s, 'xv-tens', '0 0 ' + Math.max(w, 20) + ' 48');
  }
  function arrow(kind) {
    var push = kind !== 'pull';
    return svg('<text x="' + (push ? 6 : 40) + '" y="30" font-size="14" text-anchor="middle" stroke="none">✋</text>' +
      '<line x1="' + (push ? 14 : 34) + '" y1="24" x2="' + (push ? 42 : 6) + '" y2="24" stroke="' + INK + '" stroke-width="3"/>' +
      '<polygon points="' + (push ? '44,24 36,19 36,29' : '4,24 12,19 12,29') + '" fill="' + INK + '"/>', 'xv-arrow');
  }
  // One picture code -> markup (always decorative; callers label it).
  function pic(p) {
    var m;
    if ((m = /^shape:(\w+)(?::(\w+))?$/.exec(p || '')) && SHAPES[m[1]]) return svg('<g fill="' + (FILL[m[2]] || FILL.purple) + '" stroke="' + INK + '" stroke-width="3">' + SHAPES[m[1]] + '</g>', 'kp-svg iws-svg');
    if ((m = /^solid:(\w+)$/.exec(p || '')) && SOLIDS[m[1]]) return svg('<g stroke="' + INK + '" stroke-width="2">' + SOLIDS[m[1]] + '</g>', 'kp-svg iws-svg');
    if ((m = /^coin:(\w+)$/.exec(p || '')) && COINS[m[1]]) { var c = COINS[m[1]]; return svg('<circle cx="24" cy="24" r="' + c.r + '" fill="' + c.f + '" stroke="' + INK + '" stroke-width="2"/><text x="24" y="28" font-size="' + (c.r > 14 ? 11 : 9) + '" font-weight="700" text-anchor="middle" fill="' + INK + '">' + c.v + '</text>', 'kp-svg iws-svg xv-coin'); }
    if ((m = /^clock:(\d{1,2}),(\d{1,2})$/.exec(p || ''))) return clock(m[1], m[2]);
    if ((m = /^tens:(\d{1,2}),(\d{1,2})$/.exec(p || ''))) return tens(m[1], m[2]);
    if ((m = /^arrow:(push|pull)$/.exec(p || ''))) return arrow(m[1]);
    return '<span class="kp-emo" aria-hidden="true">' + esc(p) + '</span>';
  }
  // Plain words for a picture code, used in accessible names and printed worksheets.
  function words(p) {
    var m;
    if ((m = /^shape:(\w+)(?::(\w+))?$/.exec(p || ''))) return (m[2] ? m[2] + ' ' : '') + m[1];
    if ((m = /^solid:(\w+)$/.exec(p || ''))) return m[1] === 'prism' ? 'rectangular prism' : m[1];
    if ((m = /^coin:(\w+)$/.exec(p || ''))) return m[1];
    if ((m = /^clock:/.exec(p || ''))) return 'clock';
    if ((m = /^tens:(\d+),(\d+)$/.exec(p || ''))) return m[1] + ' tens rods and ' + m[2] + ' ones cubes';
    if ((m = /^arrow:(\w+)$/.exec(p || ''))) return m[1] + ' arrow';
    return p || '';
  }
  var known = function (p) { return /^(shape|solid|coin|clock|tens|arrow):/.test(p || ''); };

  /* ---------- models used by Key Points examples; lit one part at a time (class kp-o) ---------- */
  // Ten frame(s): n counters in frames of ten.
  function tenFrame(n, frames) {
    frames = frames || Math.max(1, Math.ceil(n / 10)); var out = '';
    for (var f = 0; f < frames; f++) {
      out += '<span class="xv-frame">';
      for (var i = 0; i < 10; i++) { var k = f * 10 + i; out += k < n ? '<span class="kp-o xv-cell"><span class="xv-dot"></span><b class="kp-badge"></b></span>' : '<span class="xv-cell xv-empty"></span>'; }
      out += '</span>';
    }
    return '<div class="xv-frames" aria-hidden="true">' + out + '</div>';
  }
  // Number line from..to with labelled ticks; hops from `start` by `step`, `count` times (lit in order).
  function numberLine(from, to, start, step, count) {
    var ticks = '', hops = '', n = to - from;
    for (var v = from; v <= to; v++) ticks += '<span class="xv-tick' + (v === start ? ' xv-start' : '') + '" style="left:' + ((v - from) / n * 100) + '%"><i></i><b>' + v + '</b></span>';
    for (var h = 0; h < count; h++) { var a = start + h * step, b = a + step; hops += '<span class="kp-o xv-hop" style="left:' + ((Math.min(a, b) - from) / n * 100) + '%;width:' + (Math.abs(step) / n * 100) + '%"><b class="kp-badge"></b></span>'; }
    return '<div class="xv-line" aria-hidden="true"><div class="xv-axis"></div>' + ticks + hops + '</div>';
  }
  // Base-ten blocks: rods then cubes, each lit as it is counted.
  function blocks(t, o) {
    var out = '';
    for (var i = 0; i < t; i++) out += '<span class="kp-o xv-rod"><b class="kp-badge"></b></span>';
    for (var j = 0; j < o; j++) out += '<span class="kp-o xv-cube"><b class="kp-badge"></b></span>';
    return '<div class="xv-blocks" aria-hidden="true">' + out + '</div>';
  }
  // Letter or word tiles lit left to right (blending sounds, building a sentence).
  function tiles(list) { return '<div class="xv-tiles" aria-hidden="true">' + list.map(function (t) { return '<span class="kp-o xv-tile">' + esc(t) + '</span>'; }).join('') + '</div>'; }
  // Numbered steps lit in order (directions, sequence, investigation steps).
  function steps(list) { return '<ol class="xv-steps" aria-hidden="true">' + list.map(function (t, i) { return '<li class="kp-o xv-step"><b class="xv-num">' + (i + 1) + '</b><span>' + esc(t) + '</span></li>'; }).join('') + '</ol>'; }
  // Data: a bar graph or picture graph with each row labelled and its count written.
  function chart(rows, kind) {
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1]));
    return '<div class="xv-chart xv-' + (kind || 'bar') + '" aria-hidden="true">' + rows.map(function (r) {
      var body = kind === 'picture' ? Array(r[1] + 1).join('★') : '<span class="xv-bar" style="width:' + Math.round(r[1] / max * 100) + '%"></span>';
      return '<div class="kp-o xv-row"><span class="xv-lbl">' + esc(r[0]) + '</span><span class="xv-val">' + body + '</span><b class="xv-n">' + r[1] + '</b></div>';
    }).join('') + '</div>';
  }
  // Text description of a model, for screen readers (the visual itself is aria-hidden).
  function describe(d) {
    if (d.type === 'tenframe') return d.n + ' counters in ' + (d.frames || Math.max(1, Math.ceil(d.n / 10))) + ' ten frame' + ((d.frames || Math.ceil(d.n / 10)) > 1 ? 's' : '') + '.';
    if (d.type === 'numberline') return 'A number line from ' + d.from + ' to ' + d.to + '. Start at ' + d.start + ' and make ' + d.count + ' jump' + (d.count === 1 ? '' : 's') + ' of ' + Math.abs(d.step) + (d.step < 0 ? ' back.' : '.');
    if (d.type === 'blocks') return d.tens + ' tens rods and ' + d.ones + ' ones cubes.';
    if (d.type === 'tiles') return 'Tiles: ' + d.tiles.join(', ') + '.';
    if (d.type === 'steps') return 'Steps: ' + d.steps.map(function (s, i) { return (i + 1) + '. ' + s; }).join(' ');
    if (d.type === 'chart') return (d.kind === 'picture' ? 'Picture graph' : d.kind === 'tchart' ? 'T-chart' : 'Bar graph') + ': ' + d.rows.map(function (r) { return r[0] + ' ' + r[1]; }).join(', ') + '.';
    return '';
  }
  function model(d) {
    var body = d.type === 'tenframe' ? tenFrame(d.n, d.frames) : d.type === 'numberline' ? numberLine(d.from, d.to, d.start, d.step, d.count)
      : d.type === 'blocks' ? blocks(d.tens, d.ones) : d.type === 'tiles' ? tiles(d.tiles) : d.type === 'steps' ? steps(d.steps) : d.type === 'chart' ? chart(d.rows, d.kind) : null;
    return body === null ? null : body + '<p class="sr-only">' + esc(describe(d)) + '</p>';
  }
  window.XAVisuals = {pic: pic, words: words, known: known, model: model, describe: describe, chart: chart, esc: esc};
}());
