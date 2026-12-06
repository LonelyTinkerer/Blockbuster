/* Projektor-Ansicht = Host. Hält den Spielzustand, spielt Töne, zeigt Spielfeld + QR-Codes. */
(function (root) {
  var G = root.BB.Game, T = root.BB.Transport, S = root.BB.Sound, B = root.BB.Board;
  var MASTER_ACTIONS = { pick: 1, cancelPick: 1, hint: 1, skip: 1, correct: 1, wrong: 1, none: 1, buzzReset: 1, buzzToggle: 1, turn: 1, resetHex: 1, rename: 1, undo: 1, newgame: 1 };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

  function start(local) {
    var app = document.getElementById('app');
    var code = load('bb_code');
    if (!code) { code = T.rid(5); save('bb_code', code); }
    var used = []; try { used = JSON.parse(load('bb_used') || '[]'); } catch (e) { }
    var st = null;
    try {
      var saved = JSON.parse(load('bb_state') || 'null');
      if (saved && saved.v === 1 && saved.code === code && saved.board && saved.board.length === G.N) st = saved;
    } catch (e) { }
    if (!st) st = G.newGame({ code: code, used: used });
    var history = [];
    var clients = {}; // cid -> {role, name, last}
    var netStatus = { text: 'Starte …', ok: false };

    var base = location.origin + location.pathname;
    function link(role) { return base + '?g=' + code + '&r=' + role + (local ? '&local=1' : ''); }

    /* ---------- Gerüst ---------- */
    app.innerHTML =
      '<div class="display">' +
      '<header class="d-head"><div class="logo">BLOCK<span>BUSTERS</span></div><div id="d-status" class="d-status"></div><div id="d-conn" class="d-conn"></div></header>' +
      '<main class="d-main">' +
      '<aside id="d-A" class="d-team team-A"></aside>' +
      '<section class="d-board"><svg id="d-svg" xmlns="http://www.w3.org/2000/svg"></svg></section>' +
      '<aside id="d-B" class="d-team team-B"></aside>' +
      '</main>' +
      '<div id="d-buzz" class="buzz-banner" hidden></div>' +
      '<div id="d-result" class="result-banner" hidden></div>' +
      '<div id="d-win" class="win-banner" hidden></div>' +
      '<div id="d-confetti" class="confetti-box"></div>' +
      '<div class="d-tools"><button id="t-sound" title="Ton">🔊 Ton aktivieren</button><button id="t-qr" title="QR-Codes (Q)">QR</button><button id="t-full" title="Vollbild (F)">⛶</button></div>' +
      '<div id="d-qr" class="qr-overlay" hidden></div>' +
      '</div>';

    var el = {
      status: document.getElementById('d-status'), conn: document.getElementById('d-conn'),
      A: document.getElementById('d-A'), B: document.getElementById('d-B'),
      svg: document.getElementById('d-svg'), buzz: document.getElementById('d-buzz'),
      result: document.getElementById('d-result'), win: document.getElementById('d-win'),
      confetti: document.getElementById('d-confetti'), qr: document.getElementById('d-qr'),
      sound: document.getElementById('t-sound')
    };

    /* ---------- QR-Overlay ---------- */
    function qrImg(url) {
      var q = qrcode(0, 'M'); q.addData(url); q.make();
      return '<img alt="QR" src="' + q.createDataURL(8, 2) + '">';
    }
    function renderQR() {
      var roles = [['a', 'Team A', 'A'], ['b', 'Team B', 'B'], ['m', 'Spielleiter', 'M']];
      var html = '<div class="qr-inner"><h1>Handy-Kamera drauf – und los!</h1>' +
        (local ? '<p class="warn">Testmodus: Die Links funktionieren nur in Tabs dieses Browsers.</p>' : '') +
        '<div class="qr-cards">';
      roles.forEach(function (r) {
        var cnt = count(r[0]);
        var name = r[0] === 'm' ? 'Spielleiter' : st.names[r[2]];
        html += '<div class="qr-card c-' + r[2] + '"><h2>' + esc(name) + '</h2>' + qrImg(link(r[0])) +
          '<div class="qr-n">' + (cnt ? '📱 ' + cnt + ' verbunden' : 'noch niemand') + '</div>' +
          '<a class="qr-link" href="' + esc(link(r[0])) + '" target="_blank">' + esc(link(r[0])) + '</a></div>';
      });
      html += '</div><div class="qr-actions"><button id="qr-start" class="btn-big">' + (st.started ? 'Weiter spielen' : 'Spiel starten') + '</button></div></div>';
      el.qr.innerHTML = html;
      document.getElementById('qr-start').onclick = function () {
        S.unlock();
        if (!st.started) dispatch({ a: 'start' });
        el.qr.hidden = true;
      };
    }
    function showQR(on) {
      if (on) renderQR();
      el.qr.hidden = !on;
    }

    /* ---------- Verbindungen ---------- */
    function count(role) {
      var n = 0, now = Date.now();
      for (var c in clients) if (clients[c].role === role && now - clients[c].last < 13000) n++;
      return n;
    }

    /* ---------- Zeichnen ---------- */
    var lastPhase = null, resultTimer = null, lastQRKey = '';

    function score(t) { return st.owner.filter(function (o) { return o === t; }).length; }

    function teamPanel(t) {
      var dir = t === 'A' ? '↔ verbindet links und rechts' : '↕ verbindet oben und unten';
      var badge = '';
      if (st.phase === 'pick' && st.turn === t) badge = '<div class="badge">wählt den Buchstaben</div>';
      if (st.phase === 'question' && st.buzzed === t) badge = '<div class="badge hot">hat gebuzzert!</div>';
      if (st.phase === 'question' && st.locked.indexOf(t) >= 0) badge = '<div class="badge out">raus bei dieser Frage</div>';
      if (st.phase === 'won' && st.winner === t) badge = '<div class="badge hot">🏆 Gewonnen!</div>';
      return '<div class="d-name">' + esc(st.names[t]) + '</div>' +
        '<div class="d-score">' + score(t) + '<small> Felder</small></div>' +
        '<div class="d-dir">' + dir + '</div>' + badge +
        '<div class="d-phones">📱 ' + count(t.toLowerCase()) + '</div>';
    }

    function render() {
      // Status
      var s = '';
      if (st.phase === 'pick') s = '<b class="t' + st.turn + '">' + esc(st.names[st.turn]) + '</b> wählt einen Buchstaben';
      else if (st.phase === 'question') s = 'Frage zu <b class="bigl">' + esc(st.board[st.sel]) + '</b> · Hinweis ' + st.hint + ' von 3' + (st.buzzOpen ? ' · <span class="open">Buzzer offen</span>' : '');
      else s = '🏆 <b class="t' + st.winner + '">' + esc(st.names[st.winner]) + '</b> hat gewonnen!';
      el.status.innerHTML = s;
      el.conn.innerHTML = '<span class="' + (count('m') ? 'ok' : 'no') + '">Spielleiter</span> · <span class="' + (netStatus.ok ? 'ok' : 'no') + '">' + esc(netStatus.text) + '</span>';

      el.A.innerHTML = teamPanel('A');
      el.B.innerHTML = teamPanel('B');
      el.A.classList.toggle('turn', st.phase === 'pick' && st.turn === 'A');
      el.B.classList.toggle('turn', st.phase === 'pick' && st.turn === 'B');
      el.A.classList.toggle('hotteam', st.buzzed === 'A');
      el.B.classList.toggle('hotteam', st.buzzed === 'B');

      B.render(el.svg, G.publicView(st), {});

      // Buzzer-Banner
      if (st.phase === 'question' && st.buzzed) {
        el.buzz.hidden = false;
        el.buzz.className = 'buzz-banner c-' + st.buzzed;
        el.buzz.innerHTML = '<span>⚡ ' + esc(st.names[st.buzzed]) + '</span> hat gebuzzert!';
      } else el.buzz.hidden = true;

      // Ergebnis-Banner (kurz einblenden)
      clearTimeout(resultTimer);
      var l = st.last, age = l ? Date.now() - l.ts : 1e9;
      if (l && st.phase === 'pick' && age < 5500) {
        el.result.hidden = false;
        el.result.className = 'result-banner ' + (l.kind === 'correct' ? 'c-' + l.team : 'c-none');
        el.result.innerHTML = (l.kind === 'correct'
          ? '✅ <b>Richtig!</b> ' + esc(st.names[l.team]) + ' holt sich das ' + esc(l.letter) + '.'
          : '❌ <b>Niemand wusste es.</b>') + '<div class="ans">Antwort: ' + esc(l.answer) + '</div>';
        resultTimer = setTimeout(render, 5600 - age);
      } else el.result.hidden = true;

      // Sieg
      if (st.phase === 'won') {
        el.win.hidden = false;
        el.win.className = 'win-banner c-' + st.winner;
        el.win.innerHTML = '🏆 ' + esc(st.names[st.winner]) + ' gewinnt!';
        if (lastPhase !== 'won') confetti();
      } else { el.win.hidden = true; el.confetti.innerHTML = ''; }
      lastPhase = st.phase;

      // QR-Overlay live aktualisieren, wenn offen (Verbindungszähler)
      if (!el.qr.hidden) {
        var key = [count('a'), count('b'), count('m'), st.names.A, st.names.B, st.started].join('|');
        if (key !== lastQRKey) { lastQRKey = key; renderQR(); }
      }
      el.sound.style.display = S.isRunning() ? 'none' : '';
    }

    function confetti() {
      var colors = ['#ffb020', '#36b6ff', '#fff', '#ff5d8f', '#7cf29a'], h = '';
      for (var i = 0; i < 90; i++) {
        h += '<i style="left:' + Math.random() * 100 + '%;background:' + colors[i % colors.length] +
          ';animation-delay:' + (Math.random() * 2.5).toFixed(2) + 's;animation-duration:' + (3 + Math.random() * 3).toFixed(2) + 's;transform:rotate(' + Math.floor(Math.random() * 360) + 'deg)"></i>';
      }
      el.confetti.innerHTML = h;
    }

    /* ---------- Zustand + Netzwerk ---------- */
    function persist() {
      save('bb_state', JSON.stringify(st));
      save('bb_used', JSON.stringify(st.used));
    }

    function viewFor(role) { return role === 'm' ? G.masterView(st) : G.publicView(st); }
    function sendState(cid) {
      var c = clients[cid]; if (!c) return;
      tr.send(cid, { t: 'state', s: viewFor(c.role) });
    }
    function pushAll() { for (var cid in clients) sendState(cid); }

    function playEvents(ev) {
      (ev || []).forEach(function (e) {
        if (e === 'buzz') S.buzz(st.buzzed);
        else if (e === 'correct') S.correct();
        else if (e === 'wrong') S.wrong();
        else if (e === 'none') S.none();
        else if (e === 'win') S.win();
      });
    }

    function dispatch(a) {
      if (a.a === 'undo') {
        var snap = history.pop();
        if (!snap) return false;
        var names = st.names, rev = st.rev;
        st = JSON.parse(snap); st.names = names; st.rev = rev + 1; st.started = true;
        S.none();
      } else if (a.a === 'newgame') {
        history = [];
        st = G.newGame({ code: code, started: true, names: st.names, used: st.used });
      } else {
        var snapNow = G.UNDOABLE[a.a] ? JSON.stringify(st) : null;
        var r = G.apply(st, a);
        if (!r.ok) return false;
        if (snapNow) { history.push(snapNow); if (history.length > 40) history.shift(); }
        playEvents(r.events);
      }
      persist(); render(); pushAll();
      return true;
    }

    var tr = T.host(code, local, {
      onMsg: function (cid, msg) {
        var now = Date.now();
        if (msg.t === 'hi') {
          var role = msg.role;
          if (role !== 'a' && role !== 'b' && role !== 'm') return;
          var isNew = !clients[cid] || clients[cid].role !== role;
          clients[cid] = { role: role, name: msg.name || '', last: now };
          if (isNew || msg.rev !== st.rev) sendState(cid);
          if (isNew) render();
        } else if (msg.t === 'act' && clients[cid]) {
          clients[cid].last = now;
          var c = clients[cid], a = { a: msg.a, i: msg.i, team: msg.team, name: msg.name };
          if (c.role === 'm') {
            if (MASTER_ACTIONS[a.a]) dispatch(a);
          } else {
            var mine = c.role.toUpperCase();
            if (a.a === 'buzz') dispatch({ a: 'buzz', team: mine });
            else if (a.a === 'rename') dispatch({ a: 'rename', team: mine, name: a.name });
          }
        }
      },
      onLeave: function (cid) { delete clients[cid]; render(); },
      onStatus: function (text, ok) { netStatus = { text: text, ok: ok }; render(); }
    });

    // Verbindungszähler aktuell halten, tote Clients entfernen
    setInterval(function () {
      var now = Date.now(), changed = false;
      for (var c in clients) if (now - clients[c].last > 13000) { delete clients[c]; changed = true; }
      if (changed) render(); else el.sound.style.display = S.isRunning() ? 'none' : '';
    }, 3000);

    /* ---------- Bedienung am Projektor ---------- */
    document.getElementById('t-qr').onclick = function () { showQR(el.qr.hidden); };
    el.sound.onclick = function () { S.unlock(); S.correct(); setTimeout(render, 300); };
    function toggleFull() {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    }
    document.getElementById('t-full').onclick = toggleFull;
    document.addEventListener('keydown', function (e) {
      if (e.key === 'q' || e.key === 'Q') showQR(el.qr.hidden);
      else if (e.key === 'f' || e.key === 'F') toggleFull();
      else if (e.key === 'Escape' && !el.qr.hidden && st.started) el.qr.hidden = true;
    });
    document.addEventListener('click', function () { if (!S.isRunning()) { S.unlock(); setTimeout(render, 200); } });

    render();
    if (!st.started) showQR(true);
    else el.qr.hidden = true;
  }

  root.BB.Display = { start: start, esc: esc };
})(window);
