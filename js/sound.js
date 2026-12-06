/* Töne mit WebAudio (keine Audiodateien nötig). Browser erlauben Ton erst nach einem Klick. */
(function (root) {
  var ctx = null;

  function ensure() {
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { } }
    return ctx;
  }

  function tone(freq, start, dur, type, vol, slideTo) {
    var c = ensure(); if (!c) return;
    var t0 = c.currentTime + start;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  root.BB = root.BB || {};
  root.BB.Sound = {
    unlock: function () { ensure(); },
    isRunning: function () { return !!ctx && ctx.state === 'running'; },
    // Team A tiefer, Team B höher – man hört, wer es war
    buzz: function (team) {
      var f = team === 'A' ? 150 : 220;
      tone(f, 0, 0.7, 'sawtooth', 0.28);
      tone(f * 1.01, 0, 0.7, 'square', 0.14);
      tone(f * 2, 0, 0.35, 'square', 0.07);
    },
    correct: function () { tone(660, 0, 0.18, 'triangle', 0.25); tone(990, 0.16, 0.4, 'triangle', 0.25); },
    wrong: function () { tone(220, 0, 0.5, 'sawtooth', 0.22, 110); },
    none: function () { tone(330, 0, 0.25, 'triangle', 0.2); tone(262, 0.22, 0.45, 'triangle', 0.2); },
    win: function () {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * 0.16, i === 6 ? 0.9 : 0.22, 'triangle', 0.28); });
    }
  };
})(window);
