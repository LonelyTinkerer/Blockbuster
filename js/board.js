/* Zeichnet das Hexagon-Spielfeld als SVG (Projektor + Handy des Spielleiters). */
(function (root) {
  var G = root.BB.Game;
  var R = 50, SQ = Math.sqrt(3);
  var W = 8 * R, H = 4.5 * SQ * R;

  function center(i) {
    var c = i % G.COLS, r = Math.floor(i / G.COLS);
    return { x: c * 1.5 * R + R, y: r * SQ * R + (c % 2 ? SQ * R / 2 : 0) + SQ * R / 2 };
  }

  function hexPoints(cx, cy, rr) {
    var pts = [];
    for (var k = 0; k < 6; k++) {
      var ang = Math.PI / 3 * k;
      pts.push((cx + rr * Math.cos(ang)).toFixed(1) + ',' + (cy + rr * Math.sin(ang)).toFixed(1));
    }
    return pts.join(' ');
  }

  /*
   * render(svg, st, opts)
   *   st   : publicView/masterView
   *   opts : {onClick(i), pickable:boolean}
   */
  function render(svg, st, opts) {
    opts = opts || {};
    var pad = 0.7 * R;
    svg.setAttribute('viewBox', [-pad, -pad, W + 2 * pad, H + 2 * pad].join(' '));
    var pathSet = {};
    (st.path || []).forEach(function (i) { pathSet[i] = true; });

    var out = '';
    // Randbalken: Team A links/rechts, Team B oben/unten
    var b = 0.32 * R, g = 0.18 * R;
    out += '<rect class="edge edge-A" x="' + (-g - b) + '" y="0" width="' + b + '" height="' + H + '" rx="6"/>';
    out += '<rect class="edge edge-A" x="' + (W + g) + '" y="0" width="' + b + '" height="' + H + '" rx="6"/>';
    out += '<rect class="edge edge-B" x="0" y="' + (-g - b) + '" width="' + W + '" height="' + b + '" rx="6"/>';
    out += '<rect class="edge edge-B" x="0" y="' + (H + g) + '" width="' + W + '" height="' + b + '" rx="6"/>';

    for (var i = 0; i < G.N; i++) {
      var p = center(i);
      var o = st.owner[i];
      var cls = 'hex ' + (o ? 'own-' + o : 'free');
      if (st.sel === i) cls += ' sel';
      if (pathSet[i]) cls += ' path';
      if (opts.pickable && !o && st.phase === 'pick') cls += ' pickable';
      if (opts.pickable && o && st.phase !== 'question') cls += ' resettable';
      out += '<g class="' + cls + '" data-i="' + i + '">' +
        '<polygon points="' + hexPoints(p.x, p.y, R * 0.94) + '"/>' +
        '<text x="' + p.x + '" y="' + (p.y + 2) + '">' + st.board[i] + '</text></g>';
    }
    svg.innerHTML = out;

    if (opts.onClick) {
      svg.onclick = function (e) {
        var n = e.target;
        while (n && n !== svg) {
          if (n.getAttribute && n.getAttribute('data-i') !== null) { opts.onClick(parseInt(n.getAttribute('data-i'), 10)); return; }
          n = n.parentNode;
        }
      };
    } else svg.onclick = null;
  }

  root.BB.Board = { render: render };
})(window);
