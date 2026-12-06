/*
 * Verbindung zwischen Projektor (Host) und Handys (Clients).
 *
 *  - Normalmodus: WebRTC über PeerJS (kostenloser öffentlicher Vermittlungsserver,
 *    danach laufen die Daten direkt zwischen den Geräten – kein eigener Server nötig).
 *  - Testmodus (?local=1): BroadcastChannel – mehrere Browser-Tabs auf EINEM Rechner
 *    spielen miteinander. Praktisch zum Ausprobieren ohne Handys.
 *
 * Protokoll (alles JSON):
 *   Client -> Host: {t:'hi', role, name}   (beim Verbinden und alle paar Sekunden als Herzschlag)
 *                   {t:'act', ...aktion}   (Spielleiter-Aktionen, 'buzz', 'rename')
 *   Host -> Client: {t:'state', s:{...}}   (kompletter Zustand, rollenabhängig)
 */
(function (root) {
  var PREFIX = 'blockbusters-';

  function rid(n) {
    var abc = 'abcdefghjkmnpqrstuvwxyz23456789', s = '';
    for (var i = 0; i < n; i++) s += abc[Math.floor(Math.random() * abc.length)];
    return s;
  }

  /* ---------------- Host ---------------- */
  function host(code, local, h) {
    // h: onMsg(cid, msg), onLeave(cid), onStatus(text, ok)
    if (local) {
      var ch = new BroadcastChannel(PREFIX + code);
      ch.onmessage = function (e) {
        var d = e.data;
        if (d && d.to === 'host') h.onMsg(d.from, d.msg);
      };
      h.onStatus('Testmodus (lokal)', true);
      return {
        send: function (cid, msg) { ch.postMessage({ to: cid, msg: msg }); },
        broadcast: function (msg) { ch.postMessage({ to: '*', msg: msg }); }
      };
    }

    var conns = {}; // cid -> DataConnection
    var peer = null, retry = null, dead = false;

    function start() {
      if (dead) return;
      h.onStatus('Verbinde mit Vermittlungsserver …', false);
      peer = new Peer(PREFIX + code, { debug: 1 });
      peer.on('open', function () { h.onStatus('Bereit', true); });
      peer.on('connection', function (conn) {
        var myCid = null;
        conn.on('data', function (msg) {
          if (msg && msg.cid) { myCid = msg.cid; conns[myCid] = conn; }
          if (myCid) h.onMsg(myCid, msg);
        });
        conn.on('close', function () { if (myCid && conns[myCid] === conn) { delete conns[myCid]; h.onLeave(myCid); } });
        conn.on('error', function () { });
      });
      peer.on('disconnected', function () {
        h.onStatus('Verbindung zum Vermittlungsserver verloren – versuche erneut …', false);
        try { peer.reconnect(); } catch (e) { }
      });
      peer.on('error', function (err) {
        if (err.type === 'unavailable-id') {
          // alte Sitzung hängt noch beim Server – kurz warten und nochmal
          h.onStatus('Code noch belegt, neuer Versuch …', false);
          try { peer.destroy(); } catch (e) { }
          clearTimeout(retry); retry = setTimeout(start, 3000);
        } else if (err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error' || err.type === 'socket-closed') {
          h.onStatus('Netzwerkproblem – versuche erneut …', false);
          try { peer.destroy(); } catch (e) { }
          clearTimeout(retry); retry = setTimeout(start, 3000);
        }
      });
    }
    start();

    return {
      send: function (cid, msg) { var c = conns[cid]; if (c && c.open) { try { c.send(msg); } catch (e) { } } },
      broadcast: function (msg) {
        for (var cid in conns) { var c = conns[cid]; if (c && c.open) { try { c.send(msg); } catch (e) { } } }
      }
    };
  }

  /* ---------------- Client ---------------- */
  function client(code, local, h) {
    // h: onMsg(msg), onStatus(text, ok)
    var cid = (function () {
      try {
        var k = sessionStorage.getItem('bb_cid');
        if (!k) { k = rid(10); sessionStorage.setItem('bb_cid', k); }
        return k;
      } catch (e) { return rid(10); }
    })();

    if (local) {
      var ch = new BroadcastChannel(PREFIX + code);
      ch.onmessage = function (e) {
        var d = e.data;
        if (d && (d.to === cid || d.to === '*')) { h.onStatus('Verbunden', true); h.onMsg(d.msg); }
      };
      h.onStatus('Testmodus (lokal)', true);
      return {
        cid: cid,
        send: function (msg) { msg.cid = cid; ch.postMessage({ to: 'host', from: cid, msg: msg }); }
      };
    }

    var peer = null, conn = null, retry = null, open = false, gen = 0;

    function start() {
      var my = ++gen;
      open = false;
      try { if (conn) conn.close(); } catch (e) { }
      try { if (peer) peer.destroy(); } catch (e) { }
      h.onStatus('Verbinde …', false);
      peer = new Peer({ debug: 1 });
      peer.on('open', function () {
        if (my !== gen) return;
        conn = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' });
        conn.on('open', function () {
          if (my !== gen) return;
          open = true; h.onStatus('Verbunden', true); h.onOpen && h.onOpen();
        });
        conn.on('data', function (msg) { if (my === gen) h.onMsg(msg); });
        conn.on('close', function () { if (my === gen) lost('Verbindung getrennt – verbinde neu …'); });
        conn.on('error', function () { if (my === gen) lost('Verbindungsfehler – verbinde neu …'); });
      });
      peer.on('error', function (err) {
        if (my !== gen) return;
        if (err.type === 'peer-unavailable') lost('Spiel nicht gefunden – läuft der Projektor? Neuer Versuch …');
        else lost('Netzwerkproblem – verbinde neu …');
      });
      peer.on('disconnected', function () {
        // Verbindung zum Vermittler weg, bestehende Datenverbindung bleibt meist erhalten
        if (my === gen && !open) lost('Verbinde neu …');
      });
    }
    function lost(text) {
      open = false;
      h.onStatus(text, false);
      clearTimeout(retry); retry = setTimeout(start, 2500);
    }
    start();

    return {
      cid: cid,
      isOpen: function () { return open; },
      send: function (msg) {
        msg.cid = cid;
        if (conn && open) { try { conn.send(msg); } catch (e) { } }
      }
    };
  }

  root.BB = root.BB || {};
  root.BB.Transport = { host: host, client: client, rid: rid, PREFIX: PREFIX };
})(window);
