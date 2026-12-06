/*
 * Spiellogik (läuft nur auf dem Projektor-Rechner = "Host").
 * Reine Funktionen auf einem State-Objekt, damit sie sich leicht testen lassen.
 */
(function (root) {
  var COLS = 5, ROWS = 4, N = COLS * ROWS;
  var LETTERS = 'ABCDEFGHIJKLMNOPRSTUVWZ'.split(''); // ohne Q, X, Y

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function other(t) { return t === 'A' ? 'B' : 'A'; }

  // Sechseck-Nachbarn (flache Hexagone, ungerade Spalten nach unten versetzt)
  function neighbors(i) {
    var c = i % COLS, r = Math.floor(i / COLS);
    var d = (c % 2 === 0)
      ? [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]]
      : [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]];
    var out = [];
    for (var k = 0; k < d.length; k++) {
      var nc = c + d[k][0], nr = r + d[k][1];
      if (nc >= 0 && nc < COLS && nr >= 0 && nr < ROWS) out.push(nr * COLS + nc);
    }
    return out;
  }

  // Team A: links -> rechts (Spalte 0 bis COLS-1). Team B: oben -> unten (Zeile 0 bis ROWS-1).
  function findPath(owner, team) {
    var isSrc = function (i) { return team === 'A' ? (i % COLS === 0) : (Math.floor(i / COLS) === 0); };
    var isDst = function (i) { return team === 'A' ? (i % COLS === COLS - 1) : (Math.floor(i / COLS) === ROWS - 1); };
    var prev = {}, queue = [];
    for (var i = 0; i < N; i++) if (owner[i] === team && isSrc(i)) { prev[i] = -1; queue.push(i); }
    while (queue.length) {
      var cur = queue.shift();
      if (isDst(cur)) {
        var path = [];
        for (var p = cur; p !== -1; p = prev[p]) path.unshift(p);
        return path;
      }
      var nb = neighbors(cur);
      for (var k = 0; k < nb.length; k++) {
        var n = nb[k];
        if (owner[n] === team && !(n in prev)) { prev[n] = cur; queue.push(n); }
      }
    }
    return null;
  }

  function newGame(opts) {
    opts = opts || {};
    var names = opts.names || { A: 'Team A', B: 'Team B' };
    return {
      v: 1,
      code: opts.code || '',
      started: !!opts.started,
      names: { A: names.A, B: names.B },
      board: shuffle(LETTERS).slice(0, N),
      owner: new Array(N).fill(null),
      phase: 'pick',          // pick | question | won
      turn: 'A',              // wer wählt als Nächstes den Buchstaben
      sel: null,              // gewähltes Feld
      q: null,                // aktuelle Frage {id,l,a,alt,h}
      hint: 1,                // wie viele Hinweise schon vorgelesen sind
      buzzOpen: false,
      buzzed: null,           // 'A' | 'B' | null
      locked: [],             // Teams, die bei dieser Frage schon falsch lagen
      last: null,             // {kind:'correct'|'none', team, answer, letter, ts}
      winner: null,
      path: null,
      used: (opts.used || []).slice(),   // schon gestellte Fragen
      rev: 0
    };
  }

  function drawQuestion(st, letter, avoidId) {
    var all = root.BB.QUESTIONS;
    var pool = all.filter(function (q) { return q.l === letter && st.used.indexOf(q.id) < 0 && q.id !== avoidId; });
    if (!pool.length) {
      // alle Fragen dieses Buchstabens schon gestellt: wieder freigeben
      st.used = st.used.filter(function (id) { return all[id].l !== letter; });
      pool = all.filter(function (q) { return q.l === letter && q.id !== avoidId; });
      if (!pool.length) pool = all.filter(function (q) { return q.l === letter; });
    }
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function clearQuestion(st) {
    st.q = null; st.sel = null; st.hint = 1;
    st.buzzOpen = false; st.buzzed = null; st.locked = [];
  }

  /*
   * apply(state, action) -> {ok, events[]}
   * Verändert state direkt. events = Dinge, auf die der Projektor mit Ton reagiert.
   */
  function apply(st, a) {
    var ev = [];
    var team = a.team;
    switch (a.a) {
      case 'start':
        st.started = true; break;

      case 'pick': {
        if (st.phase !== 'pick' || st.owner[a.i] !== null || a.i < 0 || a.i >= N) return { ok: false };
        var q = drawQuestion(st, st.board[a.i]);
        if (!q) return { ok: false };
        st.sel = a.i; st.q = q; st.used.push(q.id);
        st.hint = 1; st.phase = 'question';
        st.buzzOpen = true; st.buzzed = null; st.locked = []; st.last = null;
        break;
      }

      case 'cancelPick': // falsches Feld erwischt
        if (st.phase !== 'question') return { ok: false };
        if (st.q) st.used = st.used.filter(function (id) { return id !== st.q.id; });
        st.phase = 'pick'; clearQuestion(st);
        break;

      case 'hint':
        if (st.phase !== 'question') return { ok: false };
        st.hint = Math.min(3, st.hint + 1);
        break;

      case 'skip': { // Frage taugt nichts -> neue Frage zum selben Buchstaben
        if (st.phase !== 'question') return { ok: false };
        var nq = drawQuestion(st, st.board[st.sel], st.q && st.q.id);
        if (!nq) return { ok: false };
        st.q = nq; st.used.push(nq.id);
        st.hint = 1; st.buzzed = null; st.locked = []; st.buzzOpen = true;
        break;
      }

      case 'correct': {
        if (st.phase !== 'question' || !team) return { ok: false };
        st.owner[st.sel] = team;
        st.turn = team;
        st.last = { kind: 'correct', team: team, answer: st.q.a, letter: st.board[st.sel], ts: Date.now() };
        clearQuestion(st);
        var p = findPath(st.owner, team);
        if (p) { st.phase = 'won'; st.winner = team; st.path = p; ev.push('win'); }
        else { st.phase = 'pick'; ev.push('correct'); }
        break;
      }

      case 'wrong': {
        if (st.phase !== 'question' || !team) return { ok: false };
        if (st.locked.indexOf(team) < 0) st.locked.push(team);
        st.buzzed = null;
        st.buzzOpen = st.locked.length < 2;
        ev.push('wrong');
        break;
      }

      case 'none': { // niemand weiß es -> auflösen
        if (st.phase !== 'question') return { ok: false };
        st.last = { kind: 'none', team: null, answer: st.q.a, letter: st.board[st.sel], ts: Date.now() };
        st.turn = other(st.turn);
        st.phase = 'pick'; clearQuestion(st);
        ev.push('none');
        break;
      }

      case 'buzz': {
        if (st.phase !== 'question' || !st.buzzOpen || st.buzzed || !team) return { ok: false };
        if (st.locked.indexOf(team) >= 0) return { ok: false };
        st.buzzed = team; st.buzzOpen = false;
        ev.push('buzz');
        break;
      }

      case 'buzzReset': // Fehl-Buzz zurücknehmen
        if (st.phase !== 'question') return { ok: false };
        st.buzzed = null; st.buzzOpen = st.locked.length < 2;
        break;

      case 'buzzToggle':
        if (st.phase !== 'question' || st.buzzed) return { ok: false };
        st.buzzOpen = !st.buzzOpen;
        break;

      case 'turn':
        if (team !== 'A' && team !== 'B') return { ok: false };
        st.turn = team; break;

      case 'resetHex':
        if (st.phase === 'question' || st.owner[a.i] === null) return { ok: false };
        st.owner[a.i] = null;
        if (st.phase === 'won') { st.phase = 'pick'; st.winner = null; st.path = null; }
        break;

      case 'rename': {
        if (team !== 'A' && team !== 'B') return { ok: false };
        var nm = String(a.name || '').replace(/\s+/g, ' ').trim().slice(0, 24);
        st.names[team] = nm || ('Team ' + team);
        break;
      }

      default: return { ok: false };
    }
    st.rev++;
    return { ok: true, events: ev };
  }

  // Aktionen, die rückgängig gemacht werden können
  var UNDOABLE = { pick: 1, correct: 1, wrong: 1, none: 1, skip: 1, resetHex: 1, cancelPick: 1 };

  // Was ein Team-Handy / der Projektor sieht: keine Antworten, keine Hinweise
  function publicView(st) {
    return {
      v: st.v, code: st.code, started: st.started, names: st.names, board: st.board, owner: st.owner,
      phase: st.phase, turn: st.turn, sel: st.sel,
      letter: st.sel === null ? null : st.board[st.sel],
      hint: st.hint, buzzOpen: st.buzzOpen, buzzed: st.buzzed, locked: st.locked,
      last: st.last, winner: st.winner, path: st.path, rev: st.rev
    };
  }

  function masterView(st) {
    var v = publicView(st);
    v.q = st.q;
    return v;
  }

  root.BB = root.BB || {};
  root.BB.Game = {
    COLS: COLS, ROWS: ROWS, N: N, LETTERS: LETTERS,
    neighbors: neighbors, findPath: findPath, newGame: newGame, apply: apply,
    UNDOABLE: UNDOABLE, publicView: publicView, masterView: masterView, other: other
  };
  if (typeof module !== 'undefined') module.exports = root.BB.Game;
})(typeof window !== 'undefined' ? window : globalThis);
