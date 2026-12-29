(function () {
  var REAL = 'restore.real.v1', DEMO = 'restore.demo.v1', mode = 'demo';
  try { mode = localStorage.getItem('restore.mode') || (localStorage.getItem(REAL) ? 'real' : 'demo'); } catch (e) {}
  var KEY = mode === 'demo' ? DEMO : REAL;
  var names = ['Standing sail', 'Corrected standing', 'Pezziball sitting', 'On all fours', 'Muscle cylinder'];
  function fresh() {
    return { schemaVersion: 1, sessions: [], exercises: names.map(function (n, i) {
      return { id: 'ex_0' + (i + 1), label: n, archived: false };
    }) };
  }
  var data = fresh(), writable = true;
  if (mode === 'demo') data.sessions = Calc.demo();
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.sessions) || !Array.isArray(parsed.exercises)) throw new Error('bad data');
      data = parsed;
    }
  } catch (e) { writable = false; } // never overwrite data we could not read
  window.Store = {
    mode: mode,
    setMode: function (m) { localStorage.setItem('restore.mode', m); location.reload(); },
    replaceReal: function (d) { localStorage.setItem(REAL, JSON.stringify(d)); this.setMode('real'); },
    resetDemo: function () { localStorage.removeItem(DEMO); this.setMode('demo'); },
    wipe: function () { localStorage.removeItem(REAL); localStorage.removeItem(DEMO); this.setMode('real'); },
    data: data,
    writable: function () { return writable; },
    save: function () {
      if (!writable) return false;
      try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
      catch (e) { return false; }
    }
  };
})();
