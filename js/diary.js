(function () {
  var $ = function (id) { return document.getElementById(id); };
  var data = Store.data;
  function add(parent, tag, text) {
    var el = document.createElement(tag);
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }
  function render() {
    var from = $('from').value, to = $('to').value;
    var rows = data.sessions.filter(function (s) {
      var day = s.startedAt.slice(0, 10);
      return (!from || day >= from) && (!to || day <= to);
    }).sort(function (a, b) { return Date.parse(b.startedAt) - Date.parse(a.startedAt); });
    $('list').textContent = '';
    $('count').textContent = from && to && from > to ? '“From” is after “To”. Change one of the dates.'
      : !data.sessions.length ? 'No sessions yet. Log your first one from the Log tab.'
      : !rows.length ? 'No sessions in these dates.'
      : rows.length + (rows.length === 1 ? ' session' : ' sessions');
    rows.forEach(function (s) {
      var li = add($('list'), 'li', '');
      var x = data.exercises.find(function (e) { return e.id === s.exerciseId; });
      add(li, 'h2', x ? x.label : 'Unknown exercise');
      add(li, 'p', new Date(s.startedAt.slice(0, 16)).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) + ', ' + s.durationMin + ' min');
      add(li, 'p', 'Difficulty ' + s.difficulty + ' of 5, discomfort ' + s.discomfort + ' of 10');
      add(li, 'p', s.cuedRegions.length ? 'Cued regions: ' + s.cuedRegions.map(function (r) { return r.slice(1); }).join(', ') : 'No cues reported');
      if (s.note) add(li, 'p', s.note);
      if (s.events) Live.replay(li, s);
      add(li, 'button', 'Edit').onclick = function () { LogForm.edit(s); location.hash = 'log'; };
      var del = add(li, 'button', 'Delete'), armed = false;
      del.onclick = function () {
        if (!armed) { armed = true; del.textContent = 'Confirm delete'; return; }
        var before = data.sessions.slice();
        data.sessions.splice(data.sessions.indexOf(s), 1);
        var ok = Store.save();
        if (!ok) data.sessions = before;
        render();
        if (!ok) $('count').textContent = 'Not deleted. This browser is blocking storage.';
      };
      del.onblur = function () { armed = false; del.textContent = 'Delete'; };
    });
  }
  $('from').onchange = $('to').onchange = render;
  $('allDates').onclick = function () { $('from').value = $('to').value = ''; render(); };
  window.renderDiary = render;
})();
