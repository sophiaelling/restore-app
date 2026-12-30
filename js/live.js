// A real device bridge would call cue(region) and recover(region), as the simulator does.
window.Live = (function () {
  var $ = function (id) { return document.getElementById(id); };
  var map = $('liveMap'), diagram = BodyDiagram(map);
  var timer = null, start, open, next, events;
  function lock(root) { root.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); }
  lock(map);
  function seconds() { return (Date.now() - start) / 1000; }
  function cue(region) {
    open = { region: region, t: Math.round(seconds() * 10) / 10 };
    diagram.set([region]);
    $('liveStatus').textContent = 'Cue at region ' + region.slice(1) + '. Adjust your posture.';
  }
  function recover() {
    if (!open) return;
    open.secs = Math.round((seconds() - open.t) * 10) / 10;
    events.push(open);
    $('liveStatus').textContent = 'Corrected in ' + open.secs + ' s. ' + events.length + ' cues so far.';
    open = null; diagram.set([]);
  }
  function tick() {
    var t = seconds();
    $('liveClock').textContent = Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
    if (t < next) return;
    if (open) { recover(); next = t + 2 + Math.random() * 3; }
    else { cue('R' + (5 + Math.floor(Math.random() * 4))); next = t + 1 + Math.random() * 3; }
  }
  function stop() {
    clearInterval(timer); timer = null; open = null; diagram.set([]);
    $('liveBtn').textContent = 'Start simulated session';
    $('liveStatus').textContent = ''; $('liveClock').textContent = '0:00';
  }
  $('liveBtn').onclick = function () {
    if (Store.mode !== 'demo') {
      $('liveStatus').textContent = 'Simulated sessions are kept out of your real log. Go to Data, choose “Show demo data”, then start.';
      return;
    }
    if (!timer) {
      start = Date.now(); events = []; open = null; next = 2;
      timer = setInterval(tick, 200);
      $('liveBtn').textContent = 'End session';
      $('liveStatus').textContent = 'Session running.';
      return;
    }
    var total = seconds(), done = events.slice();
    stop();
    if (!done.length) { $('liveStatus').textContent = 'No completed cues, so nothing to save.'; return; }
    LogForm.draft({
      events: done, durationMin: Math.min(180, Math.max(1, Math.round(total / 60))),
      meanRecovery: done.reduce(function (sum, e) { return sum + e.secs; }, 0) / done.length
    });
    location.hash = 'log';
  };
  function replay(li, s) {
    var length = s.events.reduce(function (m, e) { return Math.max(m, e.t + e.secs); }, 1);
    var note = document.createElement('p');
    note.textContent = 'Simulated session: ' + s.events.length + ' cues, mean recovery ' + s.meanRecovery.toFixed(1) + ' s';
    li.appendChild(note);
    li.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 300 16" role="img" aria-label="Timeline of cues">' + s.events.map(function (e) {
      return '<rect x="' + 300 * e.t / length + '" width="' + Math.max(2, 300 * e.secs / length) + '" height="16"/>';
    }).join('') + '</svg>');
    var button = document.createElement('button'), view = document.createElement('div');
    button.textContent = 'Replay (4× speed)';
    li.appendChild(button); li.appendChild(view);
    var body;
    button.onclick = function () {
      if (!body) { body = BodyDiagram(view); lock(view); }
      button.disabled = true;
      s.events.forEach(function (e) {
        setTimeout(function () { body.set([e.region]); }, e.t * 250);
        setTimeout(function () { body.set([]); }, (e.t + e.secs) * 250);
      });
      setTimeout(function () { button.disabled = false; }, length * 250);
    };
  }
  return { stop: stop, replay: replay };
})();
