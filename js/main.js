(function () {
  var p = new URLSearchParams(location.search);
  var role = p.get('r');
  var code = p.get('g');
  var local = p.get('local') === '1' || !window.Peer;

  if (!code) {
    BB.Display.start(local);                // Projektor
  } else if (role === 'a' || role === 'b') {
    BB.Client.team(role, code, local);      // Team-Buzzer
  } else if (role === 'm') {
    BB.Client.master(code, local);          // Spielleiter
  } else {
    BB.Client.chooser(code, local);
  }
})();
