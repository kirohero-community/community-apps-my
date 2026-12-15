// Malaysia Holidays rules. No DOM here, so node --test can load this file.
// Holiday dates come from data.js, which mirrors the official JPM tables.
(function (root) {
  'use strict';

  var Data = typeof module !== 'undefined' && module.exports
    ? require('./data.js')
    : root.HolidayData;
  var STATES = Data.states;
  var DEFAULT_STATE = 'kul';
  var DAY_MS = 86400000;
  var YEARS = [];
  Data.holidays.forEach(function (h) {
    var y = Number(h.d.slice(0, 4));
    if (YEARS.indexOf(y) < 0) YEARS.push(y);
  });
  YEARS.sort();

  function stateById(id) {
    for (var i = 0; i < STATES.length; i++) if (STATES[i].id === id) return STATES[i];
    return null;
  }

  // Saved state is untrusted. Only a known state id survives.
  function normalizeState(raw) {
    var id = typeof raw === 'string' ? raw : raw && typeof raw.state === 'string' ? raw.state : '';
    return stateById(id) ? id : DEFAULT_STATE;
  }

  function normalize(raw) { return { state: normalizeState(raw) }; }

  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function dayKey(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }
  function parseDay(text) {
    var p = String(text).slice(0, 10).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function addDays(date, n) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
  }
  function sameDay(a, b) { return dayKey(a) === dayKey(b); }

  function applies(h, id) { return h.s === 'all' || h.s.indexOf(id) >= 0; }

  function holidaysFor(state, year) {
    var id = normalizeState(state);
    var y = Number(year);
    var seen = {};
    var out = [];
    Data.holidays.forEach(function (h) {
      if (Number(h.d.slice(0, 4)) !== y || !applies(h, id)) return;
      var k = h.d + '|' + h.n;
      if (seen[k]) return;
      seen[k] = true;
      out.push({ date: h.d, name: h.n, tentative: !!h.t, national: h.s === 'all' });
    });
    out.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      if (a.national !== b.national) return a.national ? -1 : 1;
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
    });
    return out;
  }

  function holidayMap(state, years) {
    var map = {};
    years.forEach(function (y) {
      holidaysFor(state, y).forEach(function (h) {
        if (!map[h.date]) map[h.date] = [];
        map[h.date].push(h);
      });
    });
    return map;
  }

  function isWeekend(date, weekend) { return weekend.indexOf(date.getDay()) >= 0; }

  function uniqueNames(map, dates) {
    var seen = {};
    var names = [];
    dates.forEach(function (k) {
      (map[k] || []).forEach(function (h) {
        if (!seen[h.name]) { seen[h.name] = true; names.push(h.name); }
      });
    });
    return names;
  }

  function datesBetween(start, end) {
    var out = [];
    for (var d = parseDay(start); d <= parseDay(end); d = addDays(d, 1)) out.push(dayKey(d));
    return out;
  }

  // A long weekend is a run of at least three days off with a holiday in it.
  // A bridge adds one leave day to make at least four days off. Kedah,
  // Kelantan and Terengganu use Friday/Saturday weekends; the rest use
  // Saturday/Sunday.
  function longWeekends(state, year) {
    var id = normalizeState(state);
    var y = Number(year);
    var info = stateById(id);
    var weekend = info ? info.weekend : [0, 6];
    var years = [y - 1, y, y + 1];
    var map = holidayMap(id, years);
    var yearStart = y + '-01-01';
    var yearEnd = y + '-12-31';

    function off(date) { return isWeekend(date, weekend) || !!map[dayKey(date)]; }
    function inYear(run) { return run.end >= yearStart && run.start <= yearEnd; }

    var natural = [];
    var run = null;
    for (var d = new Date(y - 1, 11, 20); d <= new Date(y + 1, 0, 15); d = addDays(d, 1)) {
      if (off(d)) {
        if (!run) run = { start: dayKey(d), end: dayKey(d), dates: [], hasHoliday: false };
        run.end = dayKey(d);
        run.dates.push(dayKey(d));
        if (map[dayKey(d)]) run.hasHoliday = true;
      } else if (run) {
        if (run.hasHoliday && run.dates.length >= 3) natural.push(run);
        run = null;
      }
    }
    if (run && run.hasHoliday && run.dates.length >= 3) natural.push(run);

    var results = [];
    var seenRuns = {};
    natural.forEach(function (r) {
      if (!inYear(r)) return;
      var k = r.start + '|' + r.end;
      if (seenRuns[k]) return;
      seenRuns[k] = true;
      results.push({
        start: r.start,
        end: r.end,
        days: r.dates.length,
        leaveDays: 0,
        leaveDate: null,
        holidays: uniqueNames(map, r.dates),
        dates: r.dates
      });
    });

    // Try one leave day next to each holiday. Keep it only when it joins
    // days off into four or more, includes a weekend, and no natural run
    // of four or more already exists inside that span.
    var candidates = {};
    years.forEach(function (yy) {
      holidaysFor(id, yy).forEach(function (h) {
        var hd = parseDay(h.date);
        for (var n = -3; n <= 3; n++) {
          var c = addDays(hd, n);
          if (!off(c)) candidates[dayKey(c)] = true;
        }
      });
    });

    Object.keys(candidates).sort().forEach(function (leaveKey) {
      var leave = parseDay(leaveKey);
      var s = leave;
      var e = leave;
      while (off(addDays(s, -1))) s = addDays(s, -1);
      while (off(addDays(e, 1))) e = addDays(e, 1);
      var dates = datesBetween(dayKey(s), dayKey(e));
      if (dates.length < 4) return;
      var hasWeekend = false;
      var hasHoliday = false;
      dates.forEach(function (k) {
        if (isWeekend(parseDay(k), weekend)) hasWeekend = true;
        if (map[k]) hasHoliday = true;
      });
      if (!hasWeekend || !hasHoliday) return;

      var naturalLong = false;
      var stretch = 0;
      dates.forEach(function (k) {
        if (k === leaveKey) { stretch = 0; return; }
        if (off(parseDay(k))) {
          stretch++;
          if (stretch >= 4) naturalLong = true;
        } else stretch = 0;
      });
      if (naturalLong) return;

      var runKey = dayKey(s) + '|' + dayKey(e);
      if (seenRuns[runKey]) return;
      seenRuns[runKey] = true;
      if (!inYear({ start: dayKey(s), end: dayKey(e) })) return;
      results.push({
        start: dayKey(s),
        end: dayKey(e),
        days: dates.length,
        leaveDays: 1,
        leaveDate: leaveKey,
        holidays: uniqueNames(map, dates),
        dates: dates
      });
    });

    results.sort(function (a, b) {
      if (a.start !== b.start) return a.start < b.start ? -1 : 1;
      return a.leaveDays - b.leaveDays;
    });
    return results;
  }

  function upcoming(state, from, limit) {
    var id = normalizeState(state);
    var max = limit === undefined ? 6 : Math.max(0, Number(limit));
    var fromKey = typeof from === 'string' ? from.slice(0, 10) : dayKey(from || new Date());
    var fromDate = parseDay(fromKey);
    var all = [];
    YEARS.forEach(function (y) { all = all.concat(holidaysFor(id, y)); });
    all.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      if (a.national !== b.national) return a.national ? -1 : 1;
      return a.name < b.name ? -1 : 1;
    });
    var out = [];
    for (var i = 0; i < all.length && out.length < max; i++) {
      if (all[i].date < fromKey) continue;
      var h = all[i];
      out.push({
        date: h.date,
        name: h.name,
        tentative: h.tentative,
        national: h.national,
        daysAway: Math.round((parseDay(h.date) - fromDate) / DAY_MS)
      });
    }
    return out;
  }

  var AppLogic = {
    STATES: STATES,
    DEFAULT_STATE: DEFAULT_STATE,
    YEARS: YEARS,
    stateById: stateById,
    normalizeState: normalizeState,
    normalize: normalize,
    dayKey: dayKey,
    parseDay: parseDay,
    addDays: addDays,
    sameDay: sameDay,
    holidaysFor: holidaysFor,
    holidayMap: holidayMap,
    longWeekends: longWeekends,
    upcoming: upcoming
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AppLogic;
  else root.AppLogic = AppLogic;
})(typeof window !== 'undefined' ? window : globalThis);