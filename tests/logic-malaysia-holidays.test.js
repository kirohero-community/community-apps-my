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
  assert.deepEqual(L.normalize({ state: 'not-a-state' }), { state: 'kul' });
  assert.deepEqual(L.normalize(null), { state: 'kul' });
  assert.deepEqual(L.normalize({ state: 'jhr' }), { state: 'jhr' });
  assert.equal(L.normalizeState('jhr'), 'jhr');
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