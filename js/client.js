/* Handy-Ansichten: Team A / Team B (Buzzer) und Spielleiter. */
(function (root) {
  var G = root.BB.Game, T = root.BB.Transport, B = root.BB.Board;
  var esc = root.BB.Display.esc;

  function keepAwake() {
    var lock = null;
    function req() {
      try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () { }); } catch (e) { }
    }
    req();
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') req(); });
  }
  function buzzFeel(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }

  function connect(role, code, local, onState, onStatus) {
    var s = null;
    var cl = T.client(code, local, {
      onMsg: function (m) { if (m.t === 'state') { s = m.s; onState(m.s); } },
      onStatus: onStatus,
      onOpen: function () { hi(); }
    });
    var name = '';
    function hi() { cl.send({ t: 'hi', role: role, name: name, rev: s ? s.rev : -1 }); }
    setInterval(hi, 4000);
    hi();
    return {
      act: function (a) { a.t = 'act'; cl.send(a); },
      hi: hi
    };
  }

  /* ======================= Team ======================= */
  function team(role, code, local) {
    var app = document.getElementById('app');
    var T_ = role.toUpperCase();
    var S = null, status = { text: 'Verbinde …', ok: false }, pending = false;
    app.innerHTML =
      '<div class="t t-' + T_ + '">' +
      '<div class="t-head"><button id="t-name" class="t-name"></button><span id="t-dot" class="dot"></span></div>' +
      '<div id="t-info" class="t-info"></div>' +
      '<button id="t-buzz" class="bigbuzz" disabled></button>' +
      '<div class="t-foot"><svg id="t-map" xmlns="http://www.w3.org/2000/svg"></svg><div id="t-status" class="t-status"></div></div>' +
      '</div>';
    var el = {
      name: document.getElementById('t-name'), dot: document.getElementById('t-dot'), info: document.getElementById('t-info'),
      buzz: document.getElementById('t-buzz'), map: document.getElementById('t-map'), status: document.getElementById('t-status')
    };

    var conn = connect(role, code, local, function (s) {
      var prevBuzz = S && S.buzzed;
      S = s; pending = false;
      if (s.buzzed === T_ && prevBuzz !== T_) buzzFeel([60, 40, 60]);
      render();
    }, function (text, ok) { status = { text: text, ok: ok }; render(); });

    function render() {
      el.dot.className = 'dot ' + (status.ok ? 'ok' : 'no');
      el.status.textContent = status.ok ? (S ? '' : 'Verbunden – warte auf Spiel …') : status.text;
      if (!S) {
        el.name.innerHTML = 'Team ' + T_;
        el.info.innerHTML = '<div>' + esc(status.text) + '</div>';
        el.buzz.textContent = '…'; el.buzz.disabled = true; el.buzz.className = 'bigbuzz idle';
        return;
      }
      var other = G.other(T_), me = S.names[T_];
      el.name.innerHTML = esc(me) + ' <span>✎</span>';
      var label = 'WARTEN', info = '', cls = 'idle', enabled = false;
      if (S.phase === 'pick') {
        info = S.turn === T_ ? 'Ihr wählt den nächsten Buchstaben – sagt ihn dem Spielleiter!' : esc(S.names[S.turn]) + ' wählt den nächsten Buchstaben.';
      } else if (S.phase === 'question') {
        info = 'Frage zu <b>' + esc(S.letter) + '</b> · Hinweis ' + S.hint + ' von 3';
        if (S.buzzed === T_) { label = 'IHR SEID DRAN!'; cls = 'mine'; }
        else if (S.buzzed) { label = 'ZU LANGSAM'; cls = 'other'; info = esc(S.names[S.buzzed]) + ' war schneller.'; }
        else if (S.locked.indexOf(T_) >= 0) { label = 'RAUS'; cls = 'out'; info = 'Falsche Antwort – bei dieser Frage seid ihr raus.'; }
        else if (pending) { label = '…'; cls = 'pending'; }
        else if (S.buzzOpen) { label = 'BUZZ!'; cls = 'ready'; enabled = true; }
        else { label = 'GESPERRT'; cls = 'idle'; }
      } else if (S.phase === 'won') {
        if (S.winner === T_) { label = 'GEWONNEN! 🎉'; cls = 'mine'; info = 'Glückwunsch!'; }
        else { label = 'VERLOREN'; cls = 'out'; info = esc(S.names[S.winner]) + ' hat gewonnen.'; }
      }
      el.info.innerHTML = '<div>' + info + '</div>';
      el.buzz.innerHTML = label;
      el.buzz.className = 'bigbuzz ' + cls;
      el.buzz.disabled = !enabled;
      B.render(el.map, S, {});
    }

    function doBuzz(e) {
      if (e) e.preventDefault();
      if (!S || el.buzz.disabled) return;
      pending = true; buzzFeel(40);
      el.buzz.disabled = true; el.buzz.className = 'bigbuzz pending'; el.buzz.textContent = '…';
      conn.act({ a: 'buzz' });
      // falls keine Antwort kommt (Verbindung weg), Knopf nach kurzer Zeit wieder freigeben
      setTimeout(function () { if (pending) { pending = false; render(); } }, 2500);
    }
    el.buzz.addEventListener('pointerdown', doBuzz);
    el.buzz.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') doBuzz(e); });
    el.name.onclick = function () {
      if (!S) return;
      var n = prompt('Teamname:', S.names[T_]);
      if (n !== null) conn.act({ a: 'rename', name: n });
    };
    keepAwake();
    render();
  }

  /* ======================= Spielleiter ======================= */
  function master(code, local) {
    var app = document.getElementById('app');
    var S = null, status = { text: 'Verbinde …', ok: false };
    app.innerHTML = '<div class="m"><div id="m-body"></div></div>';
    var body = document.getElementById('m-body');
    var conn = connect('m', code, local, function (s) {
      var prev = S; S = s;
      if (s.buzzed && (!prev || prev.buzzed !== s.buzzed)) buzzFeel([200, 80, 200]);
      render();
    }, function (text, ok) { status = { text: text, ok: ok }; render(); });

    function act(a) { conn.act(a); }
    function score(t) { return S.owner.filter(function (o) { return o === t; }).length; }

    function top() {
      return '<div class="m-top"><span class="dot ' + (status.ok ? 'ok' : 'no') + '"></span><b>Spielleiter</b>' +
        '<span class="m-st">' + (status.ok ? '' : esc(status.text)) + '</span>' +
        '<button class="mini" data-do="undo" title="Letzte Aktion rückgängig">↩ Rückgängig</button></div>';
    }
    function teams() {
      var h = '<div class="m-teams">';
      ['A', 'B'].forEach(function (t) {
        var cls = 'm-team c-' + t + (S.phase === 'pick' && S.turn === t ? ' turn' : '');
        h += '<div class="' + cls + '"><button class="nm" data-rename="' + t + '">' + esc(S.names[t]) + ' ✎</button>' +
          '<div class="sc">' + score(t) + ' Felder</div>' +
          '<div class="dr">' + (t === 'A' ? '↔ links–rechts' : '↕ oben–unten') + '</div>' +
          (S.phase === 'pick' ? '<button class="mini" data-turn="' + t + '">' + (S.turn === t ? '● am Zug' : 'am Zug setzen') + '</button>' : '') + '</div>';
      });
      return h + '</div>';
    }

    function render() {
      if (!S) { body.innerHTML = top() + '<p class="m-wait">' + esc(status.text) + '</p>'; bind(); return; }
      var h = top() + teams();

      if (S.phase === 'pick') {
        h += '<p class="m-hint">Welchen Buchstaben haben <b>' + esc(S.names[S.turn]) + '</b> gewählt? Tippe auf das Feld.</p>';
        if (S.last) {
          h += '<div class="m-last">' + (S.last.kind === 'correct'
            ? '✅ ' + esc(S.names[S.last.team]) + ' (' + esc(S.last.letter) + '): ' + esc(S.last.answer)
            : '❌ Niemand (' + esc(S.last.letter) + '): ' + esc(S.last.answer)) + '</div>';
        }
        h += '<svg id="m-svg" class="m-board" xmlns="http://www.w3.org/2000/svg"></svg>';
        h += '<p class="m-small">Falsches Feld vergeben? Zugewiesenes Feld antippen, um es wieder freizugeben.</p>';
      } else if (S.phase === 'question' && S.q) {
        var q = S.q;
        h += '<div class="m-qhead"><div class="bigl">' + esc(S.letter) + '</div><div class="m-qinfo">Hinweis ' + S.hint + ' von 3</div></div>';
        h += '<div class="m-hints">';
        for (var k = 0; k < 3; k++) {
          h += '<div class="m-h ' + (k < S.hint ? 'read' : 'unread') + '"><i>' + (k + 1) + '</i><span>' + esc(q.h[k]) + '</span></div>';
        }
        h += '</div>';
        if (S.hint < 3) h += '<button class="btn-next" data-do="hint">Nächster Hinweis vorgelesen ▸</button>';
        h += '<div class="m-answer">Antwort: <b>' + esc(q.a) + '</b>' + (q.alt && q.alt.length ? '<small> auch: ' + esc(q.alt.join(', ')) + '</small>' : '') + '</div>';

        var bs;
        if (S.buzzed) bs = '<div class="m-buzz hot c-' + S.buzzed + '">⚡ ' + esc(S.names[S.buzzed]) + ' hat gebuzzert!</div>';
        else if (S.buzzOpen) bs = '<div class="m-buzz open">Buzzer offen – warte auf ein Team …</div>';
        else if (S.locked.length >= 2) bs = '<div class="m-buzz closed">Beide Teams lagen falsch – bitte auflösen.</div>';
        else bs = '<div class="m-buzz closed">Buzzer gesperrt</div>';
        h += bs;

        h += '<div class="m-judge">';
        ['A', 'B'].forEach(function (t) {
          var out = S.locked.indexOf(t) >= 0, hot = S.buzzed === t;
          h += '<div class="jcol c-' + t + (hot ? ' hot' : '') + '"><div class="jn">' + esc(S.names[t]) + (out ? ' (raus)' : '') + '</div>' +
            '<button class="ok" data-team="' + t + '" data-do="correct"' + (out ? ' disabled' : '') + '>✅ Richtig</button>' +
            '<button class="bad" data-team="' + t + '" data-do="wrong"' + (out ? ' disabled' : '') + '>❌ Falsch</button></div>';
        });
        h += '</div>';
        h += '<div class="m-sec">' +
          '<button data-do="skip">Frage überspringen</button>' +
          '<button data-do="none"' + (S.locked.length >= 2 ? ' class="attn"' : '') + '>Niemand weiß es</button>' +
          (S.buzzed ? '<button data-do="buzzReset">Buzz zurücksetzen</button>' : '<button data-do="buzzToggle">' + (S.buzzOpen ? 'Buzzer sperren' : 'Buzzer öffnen') + '</button>') +
          '<button data-do="cancelPick">Anderes Feld</button></div>';
      } else if (S.phase === 'won') {
        h += '<div class="m-win c-' + S.winner + '">🏆 ' + esc(S.names[S.winner]) + ' hat gewonnen!</div>';
        h += '<svg id="m-svg" class="m-board" xmlns="http://www.w3.org/2000/svg"></svg>';
        h += '<p class="m-small">Falsch gewertet? Mit „Rückgängig“ oder durch Antippen eines Feldes korrigieren.</p>';
      }
      h += '<div class="m-foot"><button class="mini danger" data-do="newgame">Neues Spiel</button></div>';
      body.innerHTML = h;

      var svg = document.getElementById('m-svg');
      if (svg) B.render(svg, S, {
        pickable: true,
        onClick: function (i) {
          if (S.phase === 'pick') {
            if (S.owner[i] === null) act({ a: 'pick', i: i });
            else if (confirm('Feld ' + S.board[i] + ' wieder freigeben?')) act({ a: 'resetHex', i: i });
          } else if (S.phase === 'won' && S.owner[i] !== null) {
            if (confirm('Feld ' + S.board[i] + ' wieder freigeben?')) act({ a: 'resetHex', i: i });
          }
        }
      });
      bind();
    }

    function bind() {
      Array.prototype.forEach.call(body.querySelectorAll('[data-do]'), function (b) {
        b.onclick = function () {
          var d = b.getAttribute('data-do');
          if (d === 'newgame' && !confirm('Wirklich ein neues Spiel starten? Der aktuelle Stand geht verloren.')) return;
          act({ a: d, team: b.getAttribute('data-team') || undefined });
        };
      });
      Array.prototype.forEach.call(body.querySelectorAll('[data-turn]'), function (b) {
        b.onclick = function () { act({ a: 'turn', team: b.getAttribute('data-turn') }); };
      });
      Array.prototype.forEach.call(body.querySelectorAll('[data-rename]'), function (b) {
        b.onclick = function () {
          var t = b.getAttribute('data-rename');
          var n = prompt('Teamname:', S.names[t]);
          if (n !== null) act({ a: 'rename', team: t, name: n });
        };
      });
    }
    keepAwake();
    render();
  }

  /* ======================= Rollenwahl ======================= */
  function chooser(code, local) {
    var app = document.getElementById('app');
    var base = location.pathname + '?g=' + encodeURIComponent(code) + (local ? '&local=1' : '') + '&r=';
    app.innerHTML = '<div class="choose"><h1>BLOCK<span>BUSTERS</span></h1><p>Wer bist du?</p>' +
      '<a class="c-A" href="' + base + 'a">Team A</a><a class="c-B" href="' + base + 'b">Team B</a><a class="c-M" href="' + base + 'm">Spielleiter</a></div>';
  }

  root.BB.Client = { team: team, master: master, chooser: chooser };
})(window);
