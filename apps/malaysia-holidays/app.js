// Malaysia Holidays UI. The chosen state and year stay on this device.
(function () {
  'use strict';
  var KEY = 'ca.malaysia-holidays.v1';
  var L = window.AppLogic;
  var D = window.HolidayData;
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];
  var SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var now = new Date();
  var saved = loadState();
  var state = saved.state;
  var group = saved.group;
  var year = Math.min(2028, Math.max(2026, now.getFullYear()));
  var stateSelect = document.getElementById('state');
  var calendarTitle = document.getElementById('calendar-title');
  var calendarEl = document.getElementById('calendar');
  var upcomingEl = document.getElementById('upcoming-list');
  var schoolNote = document.getElementById('school-note');
  var groupNote = document.getElementById('group-note');
  var yearButtons = document.querySelectorAll('.mh-year');
  var groupButtons = document.querySelectorAll('.mh-group-btn');

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function loadState() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* bad JSON */ }
    return L.normalize(raw);
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ state: state, group: group })); } catch (e) { /* storage blocked */ }
  }

  function shortDate(key) {
    var d = L.parseDay(key);
    return d.getDate() + ' ' + SHORT_MONTHS[d.getMonth()];
  }

  function reducedMotion() {
    return typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function scrollToMonth(month) {
    var section = calendarEl.children[month];
    if (!section || !section.scrollIntoView) return;
    section.scrollIntoView({
      behavior: reducedMotion() ? 'auto' : 'smooth',
      block: 'start'
    });
  }

  function fullDate(key) {
    var d = L.parseDay(key);
    return DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + SHORT_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  function rangeText(run) {
    var s = L.parseDay(run.start);
    var e = L.parseDay(run.end);
    var left = s.getDate() + ' ' + SHORT_MONTHS[s.getMonth()];
    var right = e.getDate() + ' ' + SHORT_MONTHS[e.getMonth()];
    if (s.getFullYear() !== e.getFullYear()) right += ' ' + e.getFullYear();
    if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
      return s.getDate() + '–' + right;
    }
    return left + ' – ' + right;
  }

  function buildStatePicker() {
    var states = el('optgroup');
    states.label = 'States';
    var territories = el('optgroup');
    territories.label = 'Federal territories';
    L.STATES.forEach(function (s, i) {
      var option = el('option', '', s.name);
      option.value = s.id;
      (i < 13 ? states : territories).appendChild(option);
    });
    stateSelect.appendChild(states);
    stateSelect.appendChild(territories);
    stateSelect.value = state;
  }

  function buildMarks(longs) {
    var marks = {};
    longs.forEach(function (run) {
      run.dates.forEach(function (k) {
        if (!marks[k]) marks[k] = { long: false, bridge: false, leave: false };
        if (run.leaveDays === 0) marks[k].long = true;
        else marks[k].bridge = true;
      });
      if (run.leaveDate) {
        if (!marks[run.leaveDate]) marks[run.leaveDate] = { long: false, bridge: false, leave: false };
        marks[run.leaveDate].leave = true;
      }
    });
    return marks;
  }

  function monthBreaks(longs, y, month) {
    var first = y + '-' + (month + 1 < 10 ? '0' : '') + (month + 1) + '-01';
    var lastDate = new Date(y, month + 1, 0);
    var last = L.dayKey(lastDate);
    return longs.filter(function (run) { return run.start <= last && run.end >= first; });
  }

  function renderUpcoming() {
    upcomingEl.textContent = '';
    var list = L.upcomingWithSchool(state, group, new Date(), 6);
    if (!list.length) {
      upcomingEl.appendChild(el('li', 'mh-none', 'No more dates in this calendar.'));
      return;
    }
    var todayKey = L.dayKey(new Date());
    list.forEach(function (h) {
      var li = el('li');
      var when = h.date === todayKey ? 'Today'
        : h.school && h.date < todayKey ? 'Now'
        : h.daysAway === 1 ? 'Tomorrow'
        : 'In ' + h.daysAway + ' days';
      var range = h.school && h.end !== h.date ? ' – ' + shortDate(h.end) : '';
      li.appendChild(el('span', 'mh-date', fullDate(h.date) + range + ' · '));
      li.appendChild(el('span', 'mh-name', h.name + ' '));
      if (h.school) {
        var schoolBadge = el('span', 'mh-badge mh-badge-school', 'Group ' + h.group);
        schoolBadge.setAttribute('aria-label', 'School holiday group ' + h.group);
        li.appendChild(schoolBadge);
      } else if (h.tentative) {
        var badge = el('span', 'mh-badge', 'Tentative');
        badge.setAttribute('aria-label', 'Tentative date');
        li.appendChild(badge);
      }
      li.appendChild(el('span', 'mh-when', ' · ' + when));
      upcomingEl.appendChild(li);
    });
  }

  function renderMonth(y, month, monthHolidays, marks, longs, todayKey, schoolByDate, festivalByDate) {
    var thisMonth = y === now.getFullYear() && month === now.getMonth();
    var section = el('section', 'mh-month' + (thisMonth ? ' mh-this-month' : ''));
    var heading = el('h3');
    heading.appendChild(document.createTextNode(MONTHS[month]));
    if (thisMonth) {
      heading.appendChild(document.createTextNode(' '));
      heading.appendChild(el('span', 'mh-badge mh-badge-month', 'This month'));
    }
    section.appendChild(heading);

    var grid = el('div', 'mh-grid');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', MONTHS[month] + ' ' + y);
    WEEKDAYS.forEach(function (name) {
      var head = el('div', 'mh-dow', name);
      head.setAttribute('role', 'columnheader');
      grid.appendChild(head);
    });

    var first = new Date(y, month, 1);
    var offset = (first.getDay() + 6) % 7;
    var days = new Date(y, month + 1, 0).getDate();
    var info = L.stateById(state);
    var weekend = info ? info.weekend : [0, 6];
    var i;
    for (i = 0; i < offset; i++) {
      var empty = el('div', 'mh-day mh-empty');
      empty.setAttribute('aria-hidden', 'true');
      grid.appendChild(empty);
    }
    for (var day = 1; day <= days; day++) {
      var date = new Date(y, month, day);
      var key = L.dayKey(date);
      var hols = monthHolidays[key] || [];
      var mark = marks[key] || {};
      var school = schoolByDate[key] || [];
      var fest = festivalByDate[key] || [];
      var lunar = L.lunarLabel(date);
      var classes = ['mh-day'];
      if (weekend.indexOf(date.getDay()) >= 0) classes.push('mh-weekend');
      if (hols.length) classes.push('mh-holiday');
      if (school.length) classes.push('mh-school');
      if (fest.length) classes.push('mh-festival');
      if (mark.long) classes.push('mh-long');
      if (mark.bridge) classes.push('mh-bridge');
      if (mark.leave) classes.push('mh-leave');
      if (key === todayKey) classes.push('mh-today');
      var cell = el('div', classes.join(' '));
      cell.setAttribute('role', 'gridcell');
      var label = fullDate(key);
      if (hols.length) label += ': ' + hols.map(function (h) { return h.name + (h.tentative ? ' (tentative)' : ''); }).join(', ');
      if (school.length) label += '. School holiday: ' + school.map(function (r) { return r.name; }).join(', ');
      if (fest.length) label += '. ' + fest.join(', ');
      if (lunar) label += '. Lunar ' + lunar;
      if (mark.long) label += '. Long break';
      if (mark.leave) label += '. Take one leave day';
      cell.setAttribute('aria-label', label);
      cell.appendChild(el('span', '', String(day)));
      if (lunar) cell.appendChild(el('span', 'mh-lunar', lunar)).setAttribute('aria-hidden', 'true');
      if (hols.length) cell.appendChild(el('span', 'mh-dot')).setAttribute('aria-hidden', 'true');
      if (fest.length) cell.appendChild(el('span', 'mh-fest-dot')).setAttribute('aria-hidden', 'true');
      if (mark.leave) cell.appendChild(el('span', 'mh-leave-mark', 'L')).setAttribute('aria-hidden', 'true');
      grid.appendChild(cell);
    }
    section.appendChild(grid);

    var list = el('ul', 'mh-list');
    var monthDays = Object.keys(monthHolidays).sort();
    if (!monthDays.length) {
      section.appendChild(el('p', 'mh-none', 'No listed holidays.'));
    } else {
      monthDays.forEach(function (key) {
        monthHolidays[key].forEach(function (h) {
          var li = el('li');
          li.appendChild(el('span', 'mh-date', shortDate(key) + ' · '));
          li.appendChild(el('span', 'mh-name', h.name + ' '));
          if (h.tentative) li.appendChild(el('span', 'mh-badge', 'Tentative'));
          list.appendChild(li);
        });
      });
      section.appendChild(list);
    }

    var breaks = monthBreaks(longs, y, month);
    if (breaks.length) {
      var breakList = el('ul', 'mh-breaks');
      breaks.forEach(function (run) {
        var li = el('li');
        var text = run.leaveDays
          ? 'Take ' + shortDate(run.leaveDate) + ' off · ' + rangeText(run) + ' · ' + run.days + ' days'
          : (run.days >= 4 ? 'Long break · ' : 'Long weekend · ') + rangeText(run) + ' · ' + run.days + ' days';
        li.appendChild(el('span', '', text));
        if (run.holidays.length) li.appendChild(el('span', 'mh-break-names', ' · ' + run.holidays.join(', ')));
        breakList.appendChild(li);
      });
      section.appendChild(breakList);
    }
    return section;
  }

  function render() {
    stateSelect.value = state;
    calendarTitle.textContent = year + ' calendar';
    document.title = 'Malaysia Holidays · ' + year;
    yearButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', button.getAttribute('data-year') === String(year) ? 'true' : 'false');
    });
    groupButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', button.getAttribute('data-group') === group ? 'true' : 'false');
    });
    groupNote.textContent = group === 'A'
      ? 'Group A: Kedah, Kelantan, Terengganu.'
      : 'Group B: Johor and all other states and federal territories.';
    var schoolInfo = L.schoolHolidays(group, year);
    schoolNote.textContent = schoolInfo.announced
      ? 'School holidays: Group ' + group + ' dates from the official calendar.'
      : 'School holidays ' + year + ': Not announced yet.';
    schoolNote.className = 'mh-school-note' + (schoolInfo.announced ? '' : ' mh-not-announced');

    var byMonth = {};
    var i;
    for (i = 0; i < 12; i++) byMonth[i] = {};
    L.holidaysFor(state, year).forEach(function (h) {
      var month = Number(h.date.slice(5, 7)) - 1;
      if (!byMonth[month][h.date]) byMonth[month][h.date] = [];
      byMonth[month][h.date].push(h);
    });

    var longs = L.longWeekends(state, year);
    var marks = buildMarks(longs);
    var schoolByDate = L.schoolMap(group, [year]);
    var festivalByDate = L.festivalMap([year]);
    var todayKey = L.dayKey(new Date());
    calendarEl.textContent = '';
    for (i = 0; i < 12; i++) {
      calendarEl.appendChild(renderMonth(year, i, byMonth[i], marks, longs, todayKey, schoolByDate, festivalByDate));
    }
    renderUpcoming();
    document.getElementById('checked').textContent = D.checked;
    document.getElementById('school-checked').textContent = D.school.checked;
  }

  stateSelect.addEventListener('change', function () {
    state = L.normalizeState(stateSelect.value);
    group = L.groupForState(state);
    save();
    render();
  });
  groupButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      group = L.normalizeGroup(button.getAttribute('data-group'));
      save();
      render();
    });
  });
  yearButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      year = Number(button.getAttribute('data-year'));
      render();
      calendarTitle.setAttribute('tabindex', '-1');
      calendarTitle.focus();
      scrollToMonth(L.startMonth(year, now));
    });
  });
  document.addEventListener('ca:exit', save);
  window.addEventListener('pagehide', save);

  buildStatePicker();
  render();
  scrollToMonth(L.startMonth(year, now));
})();