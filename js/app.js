(function () {
  var $ = function (id) { return document.getElementById(id); };
  var data = Store.data, shown = data;
  function el(parent, tag, text, cls) {
    var e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    parent.appendChild(e);
    return e;
  }
  function chart(root, title, weeks, key, max, bars) {
    root = el(root, 'div', undefined, 'card');
    el(root, 'h2', title);
    var list = weeks.slice(-8), step = 320 / list.length, path = '', pen = 'M', out = '';
    list.forEach(function (k, i) {
      var x = 20 + step * i + step / 2, v = k[key];
      out += '<text x="' + x + '" y="134" text-anchor="middle">' + k.week.slice(5).replace('-', '/') + '</text>';
      if (bars) out += '<path class="goal" d="M' + (x - 16) + ' ' + (115 - 100 * k.goal / max) + 'h32"/>';
      if (v === null) { pen = 'M'; return; }
      var y = 115 - 100 * v / max;
      if (bars) out += '<rect x="' + (x - 11) + '" y="' + y + '" width="22" height="' + (115 - y) + '"/>';
      else { path += pen + x + ' ' + y; pen = 'L'; out += '<circle cx="' + x + '" cy="' + y + '" r="3"/>'; }
      out += '<text x="' + x + '" y="' + (y - 5) + '" text-anchor="middle">' + Math.round(v * 10) / 10 + '</text>';
    });
    var label = title + '. ' + list.map(function (k) { return 'Week of ' + k.week + ': ' + (k[key] === null ? 'none' : Math.round(k[key] * 10) / 10); }).join('; ');
    el(root, 'div').innerHTML = '<svg viewBox="0 0 360 140" role="img" aria-label="' + label + '">' + out + (path ? '<path class="line" d="' + path + '"/>' : '') + '</svg>';
  }
  function report(root, d) {
    var s = Calc.summary(d);
    root.textContent = '';
    var tiles = el(root, 'div', undefined, 'tiles');
    [[s.adherence === null ? '–' : s.adherence + '%', 'adherence'], [s.streak, 'week streak'], [s.longest, 'longest streak']].forEach(function (t) {
      var tile = el(tiles, 'div', undefined, 'card');
      el(tile, 'b', t[0]); el(tile, 'span', t[1]);
    });
    if (!d.sessions.length) { el(root, 'p', 'No sessions yet. Log one to see your trends.'); return s; }
    var top = Math.max.apply(null, s.weeks.map(function (k) { return Math.max(k.count, k.goal); }));
    chart(root, 'Sessions per week (dashed line is the goal)', s.weeks, 'count', top, true);
    chart(root, 'Average difficulty (1–5)', s.weeks, 'difficulty', 5);
    chart(root, 'Average discomfort (0–10)', s.weeks, 'discomfort', 10);
    var rec = s.weeks.filter(function (k) { return k.recovery !== null; });
    if (rec.length) chart(root, 'Simulated recovery time (seconds)', rec, 'recovery', Math.max.apply(null, rec.map(function (k) { return k.recovery; })) || 1);
    el(root, 'h2', 'Sessions with cues, by region');
    var map = el(root, 'div');
    BodyDiagram(map);
    var n = {}, most = 1;
    d.sessions.forEach(function (x) { x.cuedRegions.forEach(function (r) { n[r] = (n[r] || 0) + 1; most = Math.max(most, n[r]); }); });
    map.querySelectorAll('button').forEach(function (b) {
      var c = n[b.dataset.id] || 0;
      b.disabled = true; b.removeAttribute('aria-pressed');
      b.className = 'heat' + (c ? Math.ceil(3 * c / most) : 0);
      b.setAttribute('aria-label', b.getAttribute('aria-label') + ': ' + c + ' sessions');
      el(b, 'div', c + '×');
    });
    return s;
  }
  function stats() {
    var s = report($('statsBody'), data), g = $('game');
    var mood = s.ratio >= 0.8 ? ['Thriving', 'M32 34C22 34 14 26 14 16c12 0 18 8 18 18c0-12 8-22 20-22c0 14-8 22-20 22'] : s.ratio >= 0.4 ? ['Doing okay', 'M32 36C22 40 14 36 10 28c10-4 18 0 22 8c4-8 12-12 22-8c-4 8-12 12-22 8'] : ['Resting, waiting for you', 'M32 40C22 36 16 40 14 50c10 2 16-2 18-10c2 8 8 12 18 10c-2-10-8-14-18-10'];
    g.innerHTML = '<svg class="buddy" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 60V34M18 60h28' + mood[1] + '"/></svg>';
    el(g, 'p', mood[0] + '. ' + s.xp + ' XP.');
    el(g, 'p', 'Badges: ' + ([1, 4, 8].filter(function (w) { return s.longest >= w; }).map(function (w) { return w + '-week streak'; }).join(', ') || 'your first comes after one full week at goal.'));
    var week = s.weeks[s.weeks.length - 1];
    $('goal').value = week.goal;
  }
  function physio() {
    var root = $('physioBody'), s = report(root, shown);
    el(root, 'h2', 'Flagged weeks');
    var flagged = s.weeks.filter(function (k) { return k.flags.length && shown.sessions.length; });
    if (!flagged.length) el(root, 'p', 'None.');
    flagged.forEach(function (k) { el(root, 'p', 'Week of ' + k.week + ': ' + k.flags.join(', ')); });
    el(root, 'h2', 'Raw log');
    var table = el(el(root, 'div', undefined, 'scroll'), 'table');
    [['Date', 'Exercise', 'Min', 'Regions', 'Diff.', 'Disc.', 'Note']].concat(rows(shown)).forEach(function (r) {
      var tr = el(table, 'tr');
      r.forEach(function (c) { el(tr, 'td', c); });
    });
  }
  function rows(d) {
    return d.sessions.slice().sort(function (a, b) { return b.startedAt.localeCompare(a.startedAt); }).map(function (s) {
      var x = d.exercises.find(function (e) { return e.id === s.exerciseId; });
      return [s.startedAt.slice(0, 16), x ? x.label : 'Unknown', s.durationMin, s.cuedRegions.join(' '), s.difficulty, s.discomfort, (s.entryMethod === 'simulated' ? '[SIMULATED] ' : '') + s.note];
    });
  }
  function check(d) {
    function int(v, a, b) { return Number.isInteger(v) && v >= a && v <= b; }
    var ok = d && Array.isArray(d.sessions) && Array.isArray(d.exercises) &&
      d.exercises.every(function (x) { return x && typeof x.id === 'string' && typeof x.label === 'string'; }) &&
      (d.goals === undefined || Array.isArray(d.goals) && d.goals.every(function (g) { return g && typeof g.from === 'string' && int(g.perWeek, 1, 14); })) &&
      d.sessions.every(function (s) {
        return s && /^20\d\d-\d\d-\d\dT\d\d:\d\d/.test(s.startedAt) && !isNaN(Date.parse(s.startedAt)) && int(s.durationMin, 1, 180) &&
          int(s.difficulty, 1, 5) && int(s.discomfort, 0, 10) && typeof s.note === 'string' &&
          Array.isArray(s.cuedRegions) && s.cuedRegions.every(function (r) { return /^R[1-8]$/.test(r); }) &&
          (s.events === undefined || Number.isFinite(s.meanRecovery) && Array.isArray(s.events) && s.events.every(function (e) {
            return e && /^R[1-8]$/.test(e.region) && Number.isFinite(e.t) && e.t >= 0 && Number.isFinite(e.secs) && e.secs >= 0;
          }));
      });
    if (!ok) throw new Error('not a RESTORE file');
    return d;
  }
  function parseCsv(text) {
    var all = [], row = [], cell = '', q = false;
    text = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += c; i++; } else q = false; }
      else if (c === '"') q = true;
      else if (c === ',' || c === '\n') { row.push(cell); cell = ''; if (c === '\n') { all.push(row); row = []; } }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); all.push(row); }
    var ex = [], sessions = all.slice(1).map(function (r) {
      ex.push({ id: r[1], label: r[1] });
      return { startedAt: r[0], exerciseId: r[1], durationMin: Number(r[2]), cuedRegions: r[3] ? r[3].split(' ') : [],
        difficulty: Number(r[4]), discomfort: Number(r[5]), note: (r[6] || '').replace(/^'/, '') };
    });
    return { sessions: sessions, exercises: ex };
  }
  function read(input, done, fail) {
    var f = input.files[0];
    if (!f) return;
    f.text().then(function (t) {
      done(check(/\.csv$/i.test(f.name) ? parseCsv(t) : JSON.parse(t)), f.name);
    }).catch(function () { fail('That file could not be read as RESTORE data.'); });
    input.value = '';
  }
  function download(name, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click();
  }
  function confirmed(button, action) {
    var label, armed = false;
    button.onclick = function () {
      if (!armed) { armed = true; label = button.textContent; button.textContent = 'Click again to confirm'; return; }
      action();
    };
    button.onblur = function () { if (armed) button.textContent = label; armed = false; };
  }
  function route() {
    var page = location.hash.slice(1);
    if (['live', 'diary', 'stats', 'physio', 'data'].indexOf(page) < 0) page = 'log';
    if (page !== 'log' && LogForm.isEditing()) LogForm.reset();
    if (page !== 'live') Live.stop();
    document.querySelectorAll('main section').forEach(function (x) { x.hidden = x.id !== page; });
    document.querySelectorAll('nav a').forEach(function (a) {
      if (a.hash === '#' + page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (page === 'diary') renderDiary();
    if (page === 'stats') stats();
    if (page === 'physio') physio();
    window.scrollTo(0, 0);
  }
  $('goal').onchange = function () {
    var v = Number($('goal').value), week = Calc.monday(Calc.today());
    if (!Number.isInteger(v) || v < 1 || v > 14) return stats();
    data.goals = (data.goals || []).filter(function (g) { return g.from !== week; }).concat({ from: week, perWeek: v });
    $('goalStatus').textContent = Store.save() ? 'Goal saved from this week on.' : 'Goal could not be saved.';
    stats();
  };
  $('physioFile').onchange = function () {
    read(this, function (d, name) { shown = d; $('source').textContent = 'Showing file: ' + name; physio(); },
      function (m) { $('source').textContent = m; });
  };
  $('print').onclick = function () { window.print(); };
  $('expJson').onclick = function () { download('restore-' + Store.mode + '.json', JSON.stringify(data, null, 2)); };
  $('expCsv').onclick = function () {
    var table = [['startedAt', 'exercise', 'minutes', 'regions', 'difficulty', 'discomfort', 'note']].concat(rows(data));
    download('restore-' + Store.mode + '.csv', '\uFEFF' + table.map(function (r) {
      return r.map(function (c) { return '"' + String(c).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""') + '"'; }).join(',');
    }).join('\n'));
  };
  var pending;
  $('impFile').onchange = function () {
    read(this, function (d, name) { pending = d; $('impGo').hidden = false; $('dataStatus').textContent = name + ': ' + d.sessions.length + ' sessions.'; },
      function (m) { $('dataStatus').textContent = m; });
  };
  $('impGo').onclick = function () { Store.replaceReal(pending); };
  var isDemo = Store.mode === 'demo';
  $('banner').hidden = !isDemo;
  $('fresh').onclick = function () { Store.setMode('real'); };
  $('demo').textContent = isDemo ? 'Switch to my data' : 'Show demo data';
  $('demo').onclick = function () { Store.setMode(isDemo ? 'real' : 'demo'); };
  $('resetDemo').onclick = function () { Store.resetDemo(); };
  confirmed($('wipe'), function () { Store.wipe(); });
  window.addEventListener('hashchange', route);
  route();
})();
