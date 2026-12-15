// Spend Tracker logic: paste parsing, cents, reports, budgets, goals,
// backups, bad saved data and the offline app shell.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../apps/spend-tracker/logic.js');

const DIR = path.join(__dirname, '..', 'apps', 'spend-tracker');
const spend = (extra) => Object.assign({
  id: 's1', amountCents: 1250, category: 'Food', note: 'Lunch', date: '2026-12-15',
  photoId: null, createdAt: 100, updatedAt: 100
}, extra || {});
const PHOTO = {
  id: 'p1',
  data: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2w==',
  type: 'image/jpeg', width: 1, height: 1, createdAt: 100
};

test('money is parsed as integer cents, never floating point', () => {
  assert.equal(L.parseAmount('12.50'), 1250);
  assert.equal(L.parseAmount('.5'), 50);
  assert.equal(L.parseAmount('1,234.56'), 123456);
  assert.equal(L.parseAmount('RM 8'), 800);
  assert.equal(L.parseAmount('$2.05'), 205);
  assert.equal(L.parseAmount(12.5), 1250);
  assert.equal(L.parseAmount('0'), null);
  assert.equal(L.parseAmount('-2.00'), null);
  assert.equal(L.parseAmount('1.234'), null);
  assert.equal(L.parseAmount('12,34'), null);
  assert.equal(L.parseAmount('free'), null);
  assert.equal(L.centsToDecimal(1250), '12.50');
  assert.equal(L.centsToDecimal(5), '0.05');
  assert.match(L.formatMoney(1250, 'MYR', 'en-MY'), /12\.50/);
  assert.match(L.formatMoney(1250, 'USD', 'en-US'), /12\.50/);
});

test('quick paste reads both line orders and reports lines it cannot read', () => {
  const parsed = L.parsePaste('lunch 12.50\n12.50 grab\nRM 4.20 coffee\nbus 2\nnot money\n\n2026-12-15', '2026-12-14');
  assert.deepEqual(parsed.items.map((x) => [x.note, x.amountCents, x.category, x.date]), [
    ['lunch', 1250, 'Food', '2026-12-14'],
    ['grab', 1250, 'Transport', '2026-12-14'],
    ['coffee', 420, 'Food', '2026-12-14'],
    ['bus', 200, 'Transport', '2026-12-14']
  ]);
  assert.deepEqual(parsed.skipped.map((x) => x.line), [5, 7]);
  assert.equal(L.parsePaste('', '2026-12-15').items.length, 0);
  assert.equal(L.guessCategory('Doctor visit'), 'Health');
  assert.equal(L.guessCategory('mystery'), 'Other');
});

test('dates and month boundaries are real calendar values', () => {
  assert.equal(L.isDate('2028-02-29'), true);
  assert.equal(L.isDate('2026-02-29'), false);
  assert.equal(L.isDate('2026-13-01'), false);
  assert.equal(L.previousMonth('2026-01'), '2025-12');
  assert.equal(L.previousMonth('2026-12'), '2026-11');
  assert.equal(L.todayISO(new Date(2026, 0, 2)), '2026-01-02');
});

test('bad saved spends are dropped, and duplicate ids collapse', () => {
  const good = spend();
  const restored = L.normalizeSpends([
    null, [], {}, { id: 'x' },
    spend({ id: 'bad-amount', amountCents: 0 }),
    spend({ id: 'bad-date', date: '2026-02-30' }),
    spend({ id: 'bad-id', id: '' }),
    spend({ id: 'bad-note', note: { evil: true }, amountCents: '1250' }),
    good,
    spend({ id: 's1', note: 'duplicate' })
  ]);
  assert.deepEqual(restored.map((x) => x.id), ['bad-note', 's1']);
  assert.equal(restored[0].note, '');
  assert.deepEqual(L.normalizeSpends(null), []);
  assert.equal(L.normalizeSpend({ id: 'x', amountCents: 100, date: 'bad' }), null);
});

test('monthly totals, category totals and month comparison use cents', () => {
  const all = [
    spend({ id: 'a', amountCents: 1000, category: 'Food', date: '2026-12-01' }),
    spend({ id: 'b', amountCents: 250, category: 'Food', date: '2026-12-15' }),
    spend({ id: 'c', amountCents: 500, category: 'Transport', date: '2026-12-15' }),
    spend({ id: 'd', amountCents: 1000, category: 'Food', date: '2026-11-30' }),
    spend({ id: 'e', amountCents: 9999, category: 'Fun', date: '2027-01-01' })
  ];
  const totals = L.monthlyTotals(all, '2026-12');
  assert.equal(totals.totalCents, 1750);
  assert.equal(totals.count, 3);
  assert.deepEqual(totals.byCategory, { Food: 1250, Transport: 500 });
  assert.deepEqual(totals.categories.map((x) => x.category), ['Food', 'Transport']);
  const cmp = L.compareMonths(all, '2026-12');
  assert.equal(cmp.previousMonth, '2026-11');
  assert.equal(cmp.previousCents, 1000);
  assert.equal(cmp.deltaCents, 750);
  assert.equal(cmp.percent, 75);
  assert.equal(L.compareMonths([], '2026-12').percent, null);
});

test('budget warnings start at 80 percent and go over above the limit', () => {
  assert.deepEqual(L.budgetState(0, 0), { state: 'none', spentCents: 0, budgetCents: 0, remainingCents: 0, percent: 0 });
  assert.equal(L.budgetState(7999, 10000).state, 'ok');
  assert.equal(L.budgetState(8000, 10000).state, 'near');
  assert.equal(L.budgetState(10000, 10000).state, 'near');
  assert.equal(L.budgetState(10001, 10000).state, 'over');
  assert.equal(L.budgetState(10001, 10000).remainingCents, -1);
});

test('savings goal progress clamps the bar and shows what remains', () => {
  assert.deepEqual(L.goalProgress({ id: 'g', name: 'Phone', targetCents: 200000, savedCents: 50000 }), {
    targetCents: 200000, savedCents: 50000, remainingCents: 150000, percent: 25, complete: false
  });
  assert.equal(L.goalProgress({ id: 'g', name: 'Phone', targetCents: 100, savedCents: 150 }).percent, 100);
  assert.equal(L.goalProgress({ id: 'g', name: 'Phone', targetCents: 100, savedCents: 150 }).complete, true);
  assert.equal(L.goalProgress({ id: 'g', name: '', targetCents: 0, savedCents: 0 }).targetCents, 0);
});

test('settings normalize currency, ready categories, custom values, budgets and goals', () => {
  const settings = L.normalizeSettings({
    currency: 'USD',
    categories: ['Food', 'Coffee', 'coffee', ''],
    budgets: { overall: 50000, byCategory: { Food: 20000, Coffee: 5000, Bad: -1 } },
    goals: [{ id: 'g1', name: 'Phone', targetCents: 200000, savedCents: 2500 }]
  });
  assert.equal(settings.currency, 'USD');
  assert.deepEqual(settings.categories, L.DEFAULT_CATEGORIES.concat(['Coffee']));
  assert.deepEqual(settings.budgets, { overall: 50000, byCategory: { Food: 20000, Coffee: 5000 } });
  assert.equal(settings.goals[0].savedCents, 2500);
  assert.equal(L.normalizeSettings({ currency: 'NOPE' }).currency, 'MYR');
});

test('JSON export and import round trip spends, settings and receipt photos', () => {
  const settings = L.normalizeSettings({
    currency: 'PKR',
    categories: ['Coffee'],
    budgets: { overall: 50000, byCategory: { Food: 20000 } },
    goals: [{ id: 'g1', name: 'Phone', targetCents: 200000, savedCents: 2500 }]
  });
  const spends = [spend({ photoId: 'p1' })];
  const text = L.exportJSON(settings, spends, [PHOTO], '2026-12-15T00:00:00.000Z');
  const parsed = L.parseImport(text);
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.data.settings, settings);
  assert.deepEqual(parsed.data.spends, spends);
  assert.deepEqual(parsed.data.photos, [PHOTO]);
  assert.equal(parsed.skipped, 0);
});

test('bad backups are refused and CSV escapes cells', () => {
  assert.equal(L.parseImport('{').ok, false);
  assert.equal(L.parseImport('{}').ok, false);
  assert.equal(L.parseImport(JSON.stringify({ app: 'other', spends: [] })).ok, false);
  const partial = L.parseImport(JSON.stringify({ app: 'spend-tracker', spends: [null, spend()], photos: [null] }));
  assert.equal(partial.ok, true);
  assert.equal(partial.data.spends.length, 1);
  assert.equal(partial.skipped, 2);
  const csv = L.exportCSV([spend({ note: 'Lunch, "team"', category: '=Food' })], 'MYR');
  assert.match(csv, /^Date,Amount,Currency,Category,Note,Receipt/);
  assert.match(csv, /12\.50/);
  assert.match(csv, /"Lunch, ""team"""/);
  assert.match(csv, /'=/);
});

test('receipt sizing caps the long side at 1000 px and storage errors are clear', () => {
  assert.deepEqual(L.outputSize(2000, 1000, 1000), { w: 1000, h: 500 });
  assert.deepEqual(L.outputSize(1000, 2000, 1000), { w: 500, h: 1000 });
  assert.deepEqual(L.outputSize(640, 480, 1000), { w: 640, h: 480 });
  assert.deepEqual(L.outputSize(0, 10, 1000), { w: 0, h: 0 });
  assert.equal(L.MAX_PHOTO, 1000);
  assert.match(L.storageMessage({ name: 'QuotaExceededError' }), /Storage is full/);
  assert.match(L.storageMessage(new Error('other')), /Could not save/);
});

test('the app shell is private, offline, IndexedDB-backed and uses its own keys', () => {
  const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(DIR, 'app.js'), 'utf8');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
  assert.ok(csp);
  assert.match(csp[1], /connect-src 'none'/);
  assert.match(csp[1], /img-src 'self' data: blob:/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/);
  assert.doesNotMatch(html, /<style[ >]/);
  assert.match(app, /indexedDB\.open/);
  assert.match(app, /L\.KEY/);
  assert.equal(L.KEY, 'ca.spend-tracker.settings.v1');
  assert.equal(L.DB_NAME, 'ca.spend-tracker.db');
});