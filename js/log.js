(function () {
  var $ = function (id) { return document.getElementById(id); };
  var data = Store.data, diagram = BodyDiagram($('diagram'));
  function scale(name, from, to) {
    for (var i = from; i <= to; i++) {
      $(name).insertAdjacentHTML('beforeend', '<label><input type="radio" name="' + name + '" value="' + i + '" required><span>' + i + '</span></label>');
    }
  }
  scale('difficulty', 1, 5);
  scale('discomfort', 0, 10);

  function pad(n) { return String(n).padStart(2, '0'); }
  function localNow() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function withOffset(local) {
    var m = -new Date(local).getTimezoneOffset(), a = Math.abs(m);
    return local + ':00' + (m >= 0 ? '+' : '-') + pad(Math.floor(a / 60)) + ':' + pad(a % 60);
  }
  function exercises(selected) {
    $('exercise').innerHTML = '';
    data.exercises.filter(function (x) { return !x.archived; }).forEach(function (x) {
      $('exercise').add(new Option(x.label, x.id, false, x.id === selected));
    });
  }
  function current() {
    return data.exercises.find(function (x) { return x.id === $('exercise').value; });
  }
  function say(text) { $('status').textContent = text; }
  function persist(okText) {
    say(Store.save() ? okText : 'Not saved. This browser is blocking storage or the stored data is unreadable.');
  }

  $('exAdd').onclick = function () {
    var label = $('exName').value.trim();
    if (!label) return;
    var id = 'ex_' + Date.now();
    data.exercises.push({ id: id, label: label, archived: false });
    exercises(id); $('exName').value = ''; persist('Exercise added.');
  };
  $('exRename').onclick = function () {
    var label = $('exName').value.trim(), x = current();
    if (!label || !x) return;
    x.label = label; exercises(x.id); $('exName').value = ''; persist('Exercise renamed.');
  };
  $('exRemove').onclick = function () {
    var x = current();
    if (!x) return;
    x.archived = true; exercises(); persist('Exercise removed. Past sessions keep its name.');
  };

  var last = data.sessions[data.sessions.length - 1];
  exercises(last && last.exerciseId);
  $('duration').value = last ? last.durationMin : 20;
  $('when').value = localNow();
  if (!Store.writable()) say('Saved data could not be read, so saving is off to protect it.');

  var editing = null, pending = null;
  function reset() {
    var prev = data.sessions[data.sessions.length - 1];
    editing = null; pending = null;
    $('form').reset(); diagram.set([]); exercises(prev && prev.exerciseId);
    $('duration').value = prev ? prev.durationMin : 20; $('when').value = localNow();
    $('title').textContent = 'How did it go?'; $('save').textContent = 'Save session';
    $('cancel').hidden = true; say('');
  }
  window.LogForm = {
    reset: reset,
    isEditing: function () { return !!(editing || pending); },
    draft: function (extra) {
      reset(); pending = extra;
      diagram.set(extra.events.map(function (e) { return e.region; }));
      $('duration').value = extra.durationMin;
      $('title').textContent = 'Finish simulated session'; $('cancel').hidden = false;
    },
    edit: function (s) {
      reset(); editing = s;
      var x = data.exercises.find(function (e) { return e.id === s.exerciseId; });
      exercises(s.exerciseId);
      if (x && x.archived) $('exercise').add(new Option(x.label + ' (removed)', x.id, true, true));
      $('when').value = s.startedAt.slice(0, 16);
      $('duration').value = s.durationMin;
      $('note').value = s.note;
      $('form').elements.difficulty.value = s.difficulty;
      $('form').elements.discomfort.value = s.discomfort;
      diagram.set(s.cuedRegions);
      $('title').textContent = 'Edit session'; $('save').textContent = 'Save changes';
      $('cancel').hidden = false;
    }
  };
  $('cancel').onclick = function () { reset(); location.hash = 'diary'; };

  $('form').onsubmit = function (e) {
    e.preventDefault();
    var f = $('form'), now = new Date().toISOString();
    var entry = {
      id: 's_' + Date.now(),
      startedAt: withOffset($('when').value),
      exerciseId: $('exercise').value,
      durationMin: Number($('duration').value),
      cuedRegions: diagram.selected(),
      difficulty: Number(f.elements.difficulty.value),
      discomfort: Number(f.elements.discomfort.value),
      note: $('note').value.trim(),
      entryMethod: 'manual',
      createdAt: now,
      updatedAt: now
    };
    var extra = pending || (editing && editing.events && { events: editing.events, meanRecovery: editing.meanRecovery });
    if (extra) { entry.events = extra.events; entry.meanRecovery = extra.meanRecovery; }
    if (pending) entry.entryMethod = 'simulated';
    var before = data.sessions.slice();
    if (editing) {
      entry.id = editing.id;
      entry.createdAt = editing.createdAt;
      entry.entryMethod = editing.entryMethod;
      if ($('when').value === editing.startedAt.slice(0, 16)) entry.startedAt = editing.startedAt;
      data.sessions[data.sessions.indexOf(editing)] = entry;
    } else data.sessions.push(entry);
    if (!Store.save()) {
      data.sessions = before;
      say('Not saved. This browser is blocking storage or the stored data is unreadable.');
      return;
    }
    if (editing) { reset(); location.hash = 'diary'; return; }
    reset();
    say('Session saved. ' + data.sessions.length + ' logged on this device.');
  };
})();
