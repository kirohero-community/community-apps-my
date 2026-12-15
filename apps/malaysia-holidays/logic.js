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
  var SCHOOL_YEARS = Object.keys(Data.school.years).map(Number).sort();
  var GROUPS = {
    A: Data.school.groups.A.slice(),
    B: Data.school.groups.B.slice()
  };

  function stateById(id) {
    for (var i = 0; i < STATES.length; i++) if (STATES[i].id === id) return STATES[i];
    return null;
  }

  // Saved state is untrusted. Only a known state id survives.
  function normalizeState(raw) {
    var id = typeof raw === 'string' ? raw : raw && typeof raw.state === 'string' ? raw.state : '';
    return stateById(id) ? id : DEFAULT_STATE;
  }

  function groupForState(id) {
    var state = normalizeState(id);
    return GROUPS.A.indexOf(state) >= 0 ? 'A' : 'B';
  }

  // A saved group is A or B; anything else follows the chosen state.
  function normalizeGroup(raw) {
    var g = typeof raw === 'string' ? raw : raw && typeof raw.group === 'string' ? raw.group : '';
    if (g === 'A' || g === 'B') return g;
    return groupForState(raw);
  }

  function normalize(raw) {
    return { state: normalizeState(raw), group: normalizeGroup(raw) };
  }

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

  // The calendar opens on this month in the current year, and on January in
  // every other year. The month is zero-based, like Date.getMonth().
  function startMonth(year, now) {
    var today = now || new Date();
    return Number(year) === today.getFullYear() ? today.getMonth() : 0;
  }

  // Chinese lunar month/day from the browser's own calendar data. No library
  // and no network. Older browsers without it return null, and the UI hides
  // the lunar line.
  var lunarFormat;
  var lunarReady = false;
  function lunarParts(date) {
    if (!lunarReady) {
      lunarReady = true;
      try {
        if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
          var f = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' });
          if (f.resolvedOptions().calendar === 'chinese') lunarFormat = f;
        }
      } catch (e) { lunarFormat = null; }
    }
    if (!lunarFormat) return null;
    try {
      var parts = lunarFormat.formatToParts(date);
      var month = '', day = '';
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === 'month') month = parts[i].value;
        if (parts[i].type === 'day') day = parts[i].value;
      }
      if (!month || !day) return null;
      return { month: month, day: day, leap: /bis/i.test(month) };
    } catch (e) { return null; }
  }

  function lunarLabel(date) {
    var p = lunarParts(date);
    return p ? p.month + '/' + p.day : null;
  }

  function festivalsOn(date) {
    var out = [];
    var p = lunarParts(date);
    if (p && !p.leap) {
      Data.lunarFestivals.forEach(function (f) {
        if (String(f.m) === p.month && String(f.d) === p.day) out.push(f.n);
      });
    }
    var key = dayKey(date);
    var terms = Data.solarTerms.dates[Number(key.slice(0, 4))] || [];
    terms.forEach(function (t) { if (t.d === key) out.push(t.n); });
    return out;
  }

  function festivalMap(years) {
    var map = {};
    years.forEach(function (y) {
      var start = new Date(y, 0, 1);
      var end = new Date(y, 11, 31);
      for (var d = start; d <= end; d = addDays(d, 1)) {
        var names = festivalsOn(d);
        if (names.length) map[dayKey(d)] = names;
      }
    });
    return map;
  }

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

  // School terms come from Data.school. A year with no published KPM table
  // is not announced, so the UI can say so instead of guessing.
  function schoolHolidays(group, year) {
    var g = group === 'B' ? 'B' : 'A';
    var y = Number(year);
    var published = Data.school.years[y];
    if (!published || !Array.isArray(published[g])) {
      return {
        announced: false,
        group: g,
        year: y,
        items: [],
        source: Data.school.source,
        checked: Data.school.checked
      };
    }
    return {
      announced: true,
      group: g,
      year: y,
      items: published[g].map(function (r) {
        return { name: r.n, start: r.s, end: r.e, group: g };
      }),
      source: Data.school.source,
      checked: Data.school.checked
    };
  }

  function schoolMap(group, years) {
    var map = {};
    years.forEach(function (y) {
      var info = schoolHolidays(group, y);
      if (!info.announced) return;
      info.items.forEach(function (r) {
        datesBetween(r.start, r.end).forEach(function (k) {
          if (!map[k]) map[k] = [];
          map[k].push(r);
        });
      });
    });
    return map;
  }

  function schoolUpcoming(group, from, limit) {
    var max = limit === undefined ? 6 : Math.max(0, Number(limit));
    var fromKey = typeof from === 'string' ? from.slice(0, 10) : dayKey(from || new Date());
    var fromDate = parseDay(fromKey);
    var out = [];
    SCHOOL_YEARS.forEach(function (y) {
      var info = schoolHolidays(group, y);
      if (!info.announced) return;
      info.items.forEach(function (r) {
        if (r.end < fromKey) return;
        out.push({
          date: r.start,
          end: r.end,
          name: 'School holiday: ' + r.name,
          school: true,
          group: info.group,
          tentative: false,
          national: false,
          daysAway: Math.round((parseDay(r.start) - fromDate) / DAY_MS)
        });
      });
    });
    out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    return out.slice(0, max);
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

  function upcomingWithSchool(state, group, from, limit) {
    var max = limit === undefined ? 6 : Math.max(0, Number(limit));
    var pub = upcoming(state, from, 1000).map(function (h) {
      h.school = false;
      return h;
    });
    var school = schoolUpcoming(group, from, 1000);
    var all = pub.concat(school);
    all.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      if (!!a.school !== !!b.school) return a.school ? 1 : -1;
      return 0;
    });
    return all.slice(0, max);
  }

  var AppLogic = {
    STATES: STATES,
    DEFAULT_STATE: DEFAULT_STATE,
    YEARS: YEARS,
    SCHOOL_YEARS: SCHOOL_YEARS,
    GROUPS: GROUPS,
    stateById: stateById,
    normalizeState: normalizeState,
    normalizeGroup: normalizeGroup,
    groupForState: groupForState,
    normalize: normalize,
    dayKey: dayKey,
    parseDay: parseDay,
    addDays: addDays,
    sameDay: sameDay,
    startMonth: startMonth,
    holidaysFor: holidaysFor,
    holidayMap: holidayMap,
    longWeekends: longWeekends,
    upcoming: upcoming,
    schoolHolidays: schoolHolidays,
    schoolMap: schoolMap,
    schoolUpcoming: schoolUpcoming,
    upcomingWithSchool: upcomingWithSchool,
    lunarParts: lunarParts,
    lunarLabel: lunarLabel,
    festivalsOn: festivalsOn,
    festivalMap: festivalMap
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AppLogic;
  else root.AppLogic = AppLogic;
})(typeof window !== 'undefined' ? window : globalThis);