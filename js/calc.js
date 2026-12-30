window.Calc = (function () {
  function iso(d) { return d.toISOString().slice(0, 10); }
  function shift(day, n) { var d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
  function today() { var d = new Date(); return iso(new Date(d - d.getTimezoneOffset() * 60000)); }
  function monday(day) { return shift(day, -((new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7)); }
  function goalFor(data, week) {
    return (data.goals || []).reduce(function (g, x) { return x.from <= week ? x.perWeek : g; }, 3);
  }
  function avg(list, key) {
    return list.length ? list.reduce(function (t, s) { return t + s[key]; }, 0) / list.length : null;
  }
  function summary(data) {
    var now = monday(today()), days = data.sessions.map(function (s) { return s.startedAt.slice(0, 10); }).sort();
    var weeks = [], w = days.length && monday(days[0]) < now ? monday(days[0]) : now, prev = null;
    for (; w <= now; w = shift(w, 7)) {
      var list = data.sessions.filter(function (s) { return monday(s.startedAt.slice(0, 10)) === w; });
      var k = { week: w, count: list.length, goal: goalFor(data, w), difficulty: avg(list, 'difficulty'), recovery: avg(list.filter(function (s) { return s.events && s.events.length; }), 'meanRecovery'), discomfort: avg(list, 'discomfort'), flags: [] };
      if (w < now && k.count < k.goal) k.flags.push('missed goal (' + k.count + ' of ' + k.goal + ')');
      if (prev !== null && k.discomfort !== null && k.discomfort - prev >= 1.5) k.flags.push('rising discomfort');
      if (list.some(function (s) { return s.discomfort >= 7; })) k.flags.push('discomfort 7 or higher');
      prev = k.discomfort;
      weeks.push(k);
    }
    var run = 0, longest = 0, done = 0, goal = 0;
    weeks.forEach(function (k) {
      if (k.count >= k.goal) run++; else if (k.week < now) run = 0;
      longest = Math.max(longest, run);
      if (k.week < now) { done += Math.min(k.count, k.goal); goal += k.goal; }
    });
    var perDay = {};
    days.forEach(function (x) { perDay[x] = Math.min((perDay[x] || 0) + 1, 2); });
    var recent = days.filter(function (x) { return x > shift(today(), -14) && x <= today(); }).length;
    return { weeks: weeks, streak: run, longest: longest, adherence: goal ? Math.round(100 * done / goal) : null,
      xp: 10 * Object.keys(perDay).reduce(function (t, x) { return t + perDay[x]; }, 0),
      ratio: recent / (2 * goalFor(data, now)) };
  }
  function demo() {
    var out = [], start = shift(monday(today()), -49);
    [3, 3, 2, 3, 4, 1, 3, 2].forEach(function (n, w) {
      for (var i = 0; i < n; i++) {
        var day = shift(start, w * 7 + i * (n > 3 ? 1 : 2));
        if (day > today()) continue;
        out.push({ id: 'demo_' + w + '_' + i, startedAt: day + 'T18:00:00', exerciseId: 'ex_0' + (1 + (w + i) % 5),
          durationMin: 15 + 5 * (i % 3), cuedRegions: i % 2 ? ['R5', 'R7'] : ['R5', 'R' + (1 + w % 8)].filter(function (v, j, a) { return a.indexOf(v) === j; }),
          difficulty: w < 4 ? 3 + i % 2 : 2 + i % 2, discomfort: w === 5 ? 6 : 2 + i % 2, note: '', entryMethod: 'demo', createdAt: day, updatedAt: day });
      }
    });
    return out;
  }
  return { summary: summary, monday: monday, today: today, demo: demo };
})();
