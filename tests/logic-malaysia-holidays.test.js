// Malaysia Holidays logic tests. Run with the shell logic suite.
const test = require('node:test');
const assert = require('node:assert/strict');

const Data = require('../apps/malaysia-holidays/data.js');
const L = require('../apps/malaysia-holidays/logic.js');

const namesOn = (state, year, date) => L.holidaysFor(state, year)
  .filter((h) => h.date === date).map((h) => h.name);

test('data covers both official years, 13 states and 3 federal territories', () => {
  assert.equal(L.STATES.length, 16);
  assert.deepEqual(L.YEARS, [2026, 2027]);
  assert.equal(Data.checked, '2026-12-15');
  assert.match(Data.source, /^https:\/\/www\.kabinet\.gov\.my\/hari-kelepasan-am\/$/);
  assert.deepEqual(Data.files.map((f) => f.year), [2026, 2027]);
  for (const h of Data.holidays) {
    assert.match(h.d, /^202[67]-\d{2}-\d{2}$/);
    assert.ok(h.n.length > 2);
    assert.ok(h.s === 'all' || (Array.isArray(h.s) && h.s.length > 0));
  }
});

test('state filtering keeps national holidays and adds that state only', () => {
  assert.ok(namesOn('kul', 2026, '2026-02-01').includes('Federal Territory Day'));
  assert.ok(!namesOn('jhr', 2026, '2026-02-01').includes('Federal Territory Day'));
  assert.ok(namesOn('swk', 2026, '2026-06-01').includes('Gawai Dayak'));
  assert.ok(!namesOn('kul', 2026, '2026-06-01').includes('Gawai Dayak'));
  assert.ok(namesOn('sbh', 2026, '2026-04-03').includes('Good Friday'));
  assert.ok(namesOn('swk', 2026, '2026-04-03').includes('Good Friday'));
  assert.ok(namesOn('ktn', 2026, '2026-05-28').includes('Hari Raya Haji (Day 2)'));
  assert.ok(!namesOn('kul', 2026, '2026-05-28').includes('Hari Raya Haji (Day 2)'));
  assert.ok(namesOn('jhr', 2026, '2026-03-23').includes("Sultan of Johor's Birthday"));
  assert.ok(!namesOn('mlk', 2026, '2026-03-23').includes("Sultan of Johor's Birthday"));
});

test('official exceptions and tentative marks are kept', () => {
  assert.ok(!namesOn('swk', 2026, '2026-11-08').includes('Deepavali'));
  assert.ok(namesOn('lbn', 2026, '2026-11-08').includes('Deepavali'));
  assert.ok(!namesOn('swk', 2027, '2027-10-28').includes('Deepavali'));
  const raya = L.holidaysFor('kul', 2027).find((h) => h.date === '2027-03-10');
  assert.equal(raya.tentative, true);
  const national = L.holidaysFor('kul', 2027).find((h) => h.date === '2027-08-31');
  assert.equal(national.tentative, false);
  assert.equal(L.holidaysFor('kul', 2026).find((h) => h.date === '2026-06-17').tentative, true);
});

test('a bad saved state falls back to Kuala Lumpur', () => {
  assert.equal(L.normalizeState('not-a-state'), 'kul');
  assert.deepEqual(L.normalize({ state: 'not-a-state' }), { state: 'kul', group: 'B' });
  assert.deepEqual(L.normalize(null), { state: 'kul', group: 'B' });
  assert.deepEqual(L.normalize({ state: 'jhr' }), { state: 'jhr', group: 'B' });
  assert.deepEqual(L.normalize({ state: 'jhr', group: 'A' }), { state: 'jhr', group: 'A' });
  assert.deepEqual(L.normalize({ state: 'jhr', group: 'B' }), { state: 'jhr', group: 'B' });
  assert.deepEqual(L.normalize({ state: 'jhr', group: 'bad' }), { state: 'jhr', group: 'B' });
  assert.equal(L.normalizeState('jhr'), 'jhr');
});

test('school groups follow the official KPM state mapping', () => {
  assert.deepEqual(L.GROUPS.A, ['kdh', 'ktn', 'trg']);
  assert.deepEqual(L.GROUPS.B, ['jhr', 'mlk', 'nsn', 'phg', 'prk', 'pls', 'png', 'sbh', 'swk', 'sgr', 'kul', 'lbn', 'pjy']);
  assert.deepEqual(L.GROUPS.A.concat(L.GROUPS.B).sort(), L.STATES.map((s) => s.id).sort());
  for (const id of L.GROUPS.A) assert.equal(L.groupForState(id), 'A');
  for (const id of L.GROUPS.B) assert.equal(L.groupForState(id), 'B');
  assert.equal(L.normalizeGroup('A'), 'A');
  assert.equal(L.normalizeGroup('B'), 'B');
  assert.equal(L.normalizeGroup({ state: 'jhr' }), 'B');
  assert.equal(L.normalizeGroup({ state: 'kul' }), 'B');
});

test('school holidays use the official KPM tables and mark 2028 unannounced', () => {
  assert.deepEqual(L.SCHOOL_YEARS, [2026, 2027, 2028]);
  assert.equal(Data.school.checked, '2026-12-15');
  assert.match(Data.school.source, /^https:\/\/www\.moe\.gov\.my\/kalendar-akademik-semasa$/);
  const a = L.schoolHolidays('A', 2026);
  const b = L.schoolHolidays('B', 2026);
  assert.equal(a.announced, true);
  assert.equal(a.items[0].start, '2026-03-20');
  assert.equal(a.items[0].end, '2026-03-28');
  assert.equal(b.items[0].start, '2026-03-21');
  assert.equal(a.items[3].start, '2026-12-04');
  assert.equal(b.items[3].start, '2026-12-05');
  assert.equal(L.schoolHolidays('A', 2027).items[1].start, '2027-05-21');
  assert.equal(L.schoolHolidays('B', 2027).items[2].start, '2027-08-28');
  for (const group of ['A', 'B']) {
    const later = L.schoolHolidays(group, 2028);
    assert.equal(later.announced, false);
    assert.deepEqual(later.items, []);
  }
  assert.ok(L.schoolMap('B', [2026])['2026-12-05']);
  assert.equal(L.schoolMap('B', [2026])['2026-12-04'], undefined);
  assert.ok(L.schoolMap('A', [2027])['2027-03-13']);
});

test('lunar labels use the browser Chinese calendar', () => {
  assert.equal(L.lunarLabel(new Date(2026, 1, 17)), '1/1');
  assert.equal(L.lunarLabel(new Date(2026, 1, 18)), '1/2');
  assert.equal(L.lunarLabel(new Date(2026, 4, 1)), '3/15');
  assert.equal(L.lunarLabel(new Date(2028, 6, 20)), '5bis/28');
  assert.equal(L.lunarParts(new Date(2026, 1, 17)).leap, false);
  assert.equal(L.lunarParts(new Date(2028, 6, 20)).leap, true);
});

test('festival marks come from lunar dates and solar terms', () => {
  assert.deepEqual(L.festivalsOn(new Date(2026, 1, 17)), ['Chinese New Year']);
  assert.deepEqual(L.festivalsOn(new Date(2026, 2, 3)), ['Chap Goh Mei']);
  assert.deepEqual(L.festivalsOn(new Date(2026, 5, 19)), ['Dragon Boat Festival']);
  assert.deepEqual(L.festivalsOn(new Date(2026, 7, 27)), ['Hungry Ghost Festival']);
  assert.deepEqual(L.festivalsOn(new Date(2026, 8, 25)), ['Mid-Autumn Festival']);
  assert.deepEqual(L.festivalsOn(new Date(2026, 3, 5)), ['Qingming']);
  assert.deepEqual(L.festivalsOn(new Date(2026, 11, 22)), ['Dongzhi']);
  assert.deepEqual(L.festivalsOn(new Date(2028, 3, 4)), ['Qingming']);
  assert.deepEqual(L.festivalsOn(new Date(2028, 11, 21)), ['Dongzhi']);
  const map = L.festivalMap([2026]);
  assert.deepEqual(map['2026-02-17'], ['Chinese New Year']);
  assert.deepEqual(map['2026-12-22'], ['Dongzhi']);
});

test('upcoming can include school breaks and keeps them sorted', () => {
  const list = L.upcomingWithSchool('kul', 'B', '2026-12-15', 6);
  assert.equal(list[0].school, true);
  assert.equal(list[0].name, 'School holiday: Year-end break');
  assert.equal(list[0].group, 'B');
  assert.equal(list[0].date, '2026-12-05');
  assert.equal(list[0].end, '2026-12-31');
  assert.ok(list.every((h, i) => i === 0 || list[i - 1].date <= h.date));
  assert.ok(list.some((h) => h.name === 'Christmas Day'));
});

test('long-weekend detection finds natural breaks', () => {
  const runs = L.longWeekends('kul', 2026);
  const labour = runs.find((r) => r.leaveDays === 0 && r.holidays.includes('Labour Day'));
  assert.ok(labour);
  assert.equal(labour.start, '2026-05-01');
  assert.equal(labour.end, '2026-05-03');
  assert.equal(labour.days, 3);
});

test('one leave day bridges a weekend and Chinese New Year', () => {
  const run = L.longWeekends('kul', 2026).find((r) => r.leaveDays === 1 && r.leaveDate === '2026-02-16');
  assert.ok(run);
  assert.equal(run.start, '2026-02-14');
  assert.equal(run.end, '2026-02-18');
  assert.equal(run.days, 5);
  assert.ok(run.holidays.includes('Chinese New Year'));
});

test('one leave day after Wesak makes a four-day break', () => {
  const run = L.longWeekends('kul', 2027).find((r) => r.leaveDays === 1 && r.leaveDate === '2027-05-21');
  assert.ok(run);
  assert.equal(run.start, '2027-05-20');
  assert.equal(run.end, '2027-05-23');
  assert.equal(run.days, 4);
  assert.ok(run.holidays.includes('Wesak Day'));
});

test('Friday/Saturday weekends change the break', () => {
  const kelantan = L.longWeekends('ktn', 2026);
  assert.ok(kelantan.some((r) => r.leaveDays === 0 && r.start === '2026-01-01' && r.end === '2026-01-03'));
  const kl = L.longWeekends('kul', 2026);
  assert.ok(!kl.some((r) => r.leaveDays === 0 && r.start === '2026-01-01'));
});

test('upcoming starts on the given day and stays sorted', () => {
  const list = L.upcoming('kul', '2026-12-15', 6);
  assert.equal(list[0].date, '2026-12-25');
  assert.equal(list[0].name, 'Christmas Day');
  assert.equal(list[0].daysAway, 10);
  assert.ok(list.every((h) => h.date >= '2026-12-15'));
  assert.ok(list.every((h, i) => i === 0 || list[i - 1].date <= h.date));
  assert.ok(L.upcoming('jhr', '2026-03-23', 4).some((h) => h.name === "Sultan of Johor's Birthday"));
  assert.deepEqual(L.upcoming('kul', '2028-01-01', 6), []);
  assert.deepEqual(L.upcoming('kul', '2026-12-15', 0), []);
});

test('start month is this month in the current year and January elsewhere', () => {
  const december = new Date(2026, 11, 15);
  assert.equal(L.startMonth(2026, december), 11);
  assert.equal(L.startMonth('2026', december), 11);
  assert.equal(L.startMonth(2027, december), 0);
  assert.equal(L.startMonth(2025, december), 0);
  assert.equal(L.startMonth(2026, new Date(2026, 0, 1)), 0);
});