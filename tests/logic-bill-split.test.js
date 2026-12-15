// Bill Split logic: integer sen, the Malaysian service tax order, 5 sen
// rounding and leftovers, even and per-item splits, shared items and bad input.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../apps/bill-split/logic.js');

const DIR = path.join(__dirname, '..', 'apps', 'bill-split');

test('money and rates are parsed without floating-point money', () => {
  assert.equal(L.parseAmount('12.50'), 1250);
  assert.equal(L.parseAmount('RM 8'), 800);
  assert.equal(L.parseAmount('1,234.56'), 123456);
  assert.equal(L.parseAmount('.5'), 50);
  assert.equal(L.parseAmount(12.5), 1250);
  assert.equal(L.parseAmount('0'), null);
  assert.equal(L.parseAmount('-2.00'), null);
  assert.equal(L.parseAmount('1.234'), null);
  assert.equal(L.parseAmount('free'), null);
  assert.equal(L.parseRate('10'), 1000);
  assert.equal(L.parseRate('6'), 600);
  assert.equal(L.parseRate('8.5'), 850);
  assert.equal(L.parseRate('0'), 0);
  assert.equal(L.parseRate('100'), 10000);
  assert.equal(L.parseRate('100.01'), null);
  assert.equal(L.parseRate('-1'), null);
  assert.equal(L.parseRate('6.123'), null);
});

test('rates have safe defaults and remember valid settings', () => {
  assert.deepEqual(L.normalizeSettings({}), {
    serviceOn: true, serviceRate: 10, sstOn: true, sstRate: 6
  });
  assert.deepEqual(L.normalizeSettings({ serviceOn: false, serviceRate: '8.5', sstOn: false, sstRate: '0' }), {
    serviceOn: false, serviceRate: 8.5, sstOn: false, sstRate: 0
  });
  assert.deepEqual(L.normalizeSettings({ serviceRate: 'bad', sstRate: -3 }), {
    serviceOn: true, serviceRate: 10, sstOn: true, sstRate: 6
  });
});

test('service charge and SST are both worked out on the subtotal only', () => {
  const bill = L.calcBill(10000);
  assert.equal(bill.subtotalSen, 10000);
  assert.equal(bill.serviceSen, 1000);
  assert.equal(bill.sstSen, 600);
  assert.equal(bill.totalSen, 11600);
  assert.notEqual(bill.totalSen, 11660); // SST is not charged on service charge.
  assert.equal(bill.sstSen, L.percentOf(bill.subtotalSen, 6));

  const noService = L.calcBill(10000, { serviceOn: false });
  assert.equal(noService.serviceSen, 0);
  assert.equal(noService.sstSen, 600);
  assert.equal(noService.totalSen, 10600);

  const noSst = L.calcBill(10000, { sstOn: false });
  assert.equal(noSst.serviceSen, 1000);
  assert.equal(noSst.sstSen, 0);
  assert.equal(noSst.totalSen, 11000);

  const neither = L.calcBill(10000, { serviceOn: false, sstOn: false });
  assert.equal(neither.totalSen, 10000);
  assert.equal(L.calcBill(0), null);
});

test('5 sen rounding follows the Malaysian 5 sen steps', () => {
  assert.equal(L.round5(0), 0);
  assert.equal(L.round5(1), 0);
  assert.equal(L.round5(2), 0);
  assert.equal(L.round5(3), 5);
  assert.equal(L.round5(4), 5);
  assert.equal(L.round5(5), 5);
  assert.equal(L.round5(6), 5);
  assert.equal(L.round5(7), 5);
  assert.equal(L.round5(8), 10);
  assert.equal(L.round5(9), 10);
  assert.equal(L.round5(2.5), 5);
  assert.equal(L.round5(7.5), 10);
  assert.equal(L.round5(33.33), 35);
  assert.equal(L.round5(386), 385);
  assert.equal(L.formatMoney(1250), 'RM 12.50');
  assert.equal(L.formatMoney(-5), '-RM 0.05');
  assert.equal(L.formatRate(10), '10');
  assert.equal(L.formatRate(8.5), '8.5');
});

test('even splits show any 5 sen rounding leftover', () => {
  assert.deepEqual(L.splitEven(1000, 2), {
    totalSen: 1000, count: 2, shares: [500, 500], roundedTotalSen: 1000, leftoverSen: 0
  });
  const three = L.splitEven(100, 3);
  assert.deepEqual(three.shares, [35, 35, 35]);
  assert.equal(three.roundedTotalSen, 105);
  assert.equal(three.leftoverSen, -5);
  const odd = L.splitEven(1001, 2);
  assert.deepEqual(odd.shares, [500, 500]);
  assert.equal(odd.leftoverSen, 1);
  assert.equal(L.splitEven(1000, 0), null);
  assert.equal(L.splitEven(1000, 21), null);
  assert.equal(L.splitEven(-5, 2), null);
  assert.equal(L.splitEven(null, 2), null);
});

test('integer allocation always adds back to the amount', () => {
  assert.deepEqual(L.allocate(100, [1, 1, 1]), [34, 33, 33]);
  assert.deepEqual(L.allocate(5, [1, 1]), [3, 2]);
  assert.deepEqual(L.allocate(100, [1, 0, 1]), [50, 0, 50]);
  assert.deepEqual(L.allocate(0, [1, 1]), [0, 0]);
  assert.equal(L.allocate(100, [0, 0]), null);
  assert.equal(L.allocate(100, [-1, 2]), null);
  assert.equal(L.allocate(100, []), null);
});

test('item splits give each person their own items and share the rest', () => {
  const result = L.splitItems([
    { priceSen: 1000, assigned: [0, 1] },
    { priceSen: 500, assigned: [1] }
  ], 2, { serviceOn: false, sstOn: false });
  assert.equal(result.bill.subtotalSen, 1500);
  assert.deepEqual(result.people.map((p) => p.baseSen), [500, 1000]);
  assert.deepEqual(result.people.map((p) => p.roundedSen), [500, 1000]);
  assert.equal(result.leftoverSen, 0);
});

test('shared items split evenly and charges follow each person subtotal', () => {
  const result = L.splitItems([
    { priceSen: 1000, assigned: [0, 1] },
    { priceSen: 1000, assigned: [0, 1, 2] }
  ], 3);
  assert.deepEqual(result.people.map((p) => p.baseSen), [834, 833, 333]);
  assert.equal(result.bill.serviceSen, 200);
  assert.equal(result.bill.sstSen, 120);
  assert.equal(result.bill.totalSen, 2320);
  assert.equal(result.people.reduce((sum, p) => sum + p.serviceSen, 0), 200);
  assert.equal(result.people.reduce((sum, p) => sum + p.sstSen, 0), 120);
  assert.equal(result.people.reduce((sum, p) => sum + p.exactSen, 0), 2320);
  assert.equal(result.people.reduce((sum, p) => sum + p.roundedSen, 0), result.roundedTotalSen);
  assert.equal(result.leftoverSen, 2320 - result.roundedTotalSen);
  assert.ok(result.people.every((p) => p.roundedSen % 5 === 0));
});

test('a shared item can leave a rounding leftover', () => {
  const result = L.splitItems([{ priceSen: 1000, assigned: [0, 1, 2] }], 3, { serviceOn: false, sstOn: false });
  assert.deepEqual(result.people.map((p) => p.baseSen), [334, 333, 333]);
  assert.deepEqual(result.people.map((p) => p.roundedSen), [335, 335, 335]);
  assert.equal(result.roundedTotalSen, 1005);
  assert.equal(result.leftoverSen, -5);
});

test('bad item splits are refused', () => {
  assert.equal(L.splitItems([], 2, {}), null);
  assert.equal(L.splitItems([{ priceSen: 1000, assigned: [] }], 2, {}), null);
  assert.equal(L.splitItems([{ priceSen: 1000, assigned: [2] }], 2, {}), null);
  assert.equal(L.splitItems([{ priceSen: 0, assigned: [0] }], 2, {}), null);
  assert.equal(L.splitItems([{ priceSen: 1000, assigned: [0] }], 0, {}), null);
  const duplicate = L.splitItems([{ priceSen: 1000, assigned: [0, 0, 1] }], 2, { serviceOn: false, sstOn: false });
  assert.deepEqual(duplicate.people.map((p) => p.baseSen), [500, 500]);
});

test('the app shell is offline, private and uses its own saved rates key', () => {
  const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(DIR, 'app.js'), 'utf8');
  const logic = fs.readFileSync(path.join(DIR, 'logic.js'), 'utf8');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
  assert.ok(csp);
  assert.match(csp[1], /connect-src 'none'/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/);
  assert.doesNotMatch(html, /<style[ >]/);
  assert.match(html, /id="total"[^>]*inputmode="decimal"/);
  assert.match(html, /id="people-count"[^>]*inputmode="numeric"/);
  assert.match(app, /L\.KEY/);
  assert.equal(L.KEY, 'ca.bill-split.v1');
  assert.match(logic, /EXCLUDING service charge/);
  assert.match(logic, /https:\/\/mysst\.customs\.gov\.my\/industry-guides\//);
  assert.match(logic, /19 April 2024/);
  for (const file of ['index.html', 'app.js', 'logic.js', 'template.css']) {
    const text = fs.readFileSync(path.join(DIR, file), 'utf8');
    assert.doesNotMatch(text, /\bplay\b/i, file + ' must not use that word');
  }
});