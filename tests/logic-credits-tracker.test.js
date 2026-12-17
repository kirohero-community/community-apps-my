// Credits Tracker logic tests. Run: node --test --test-reporter=./tests/short-reporter.mjs tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../apps/credits-tracker/logic.js');

const TODAY = '2026-12-17';

test('days left counts calendar days, with the expiry day itself at zero', () => {
  assert.equal(L.daysLeft('2026-12-17', TODAY), 0);
  assert.equal(L.daysLeft('2026-12-18', TODAY), 1);
  assert.equal(L.daysLeft('2026-12-16', TODAY), -1);
  assert.equal(L.daysLeft('2027-01-16', TODAY), 30);
  assert.equal(L.daysLeft('not-a-date', TODAY), null);
  assert.equal(L.daysText(0), 'Expires today');
  assert.equal(L.daysText(1), '1 day left');
  assert.equal(L.daysText(12), '12 days left');
  assert.equal(L.daysText(-2), 'Expired');
});

test('expired starts the day after the expiry date', () => {
  assert.equal(L.isExpired({ expiry: '2026-12-17' }, TODAY), false);
  assert.equal(L.isExpired({ expiry: '2026-12-16' }, TODAY), true);
  assert.equal(L.isExpired({ expiry: 'bad' }, TODAY), true);
});

test('sort by expiry date, amount and days left leaves the input alone', () => {
  const credits = [
    { id: 'a', label: 'A', amountCents: 500, expiry: '2027-01-01' },
    { id: 'b', label: 'B', amountCents: 1200, expiry: '2026-12-20' },
    { id: 'c', label: 'C', amountCents: 700, expiry: '2026-12-01' }
  ];
  assert.deepEqual(L.sortCredits(credits, 'expiry', TODAY).map((c) => c.id), ['c', 'b', 'a']);
  assert.deepEqual(L.sortCredits(credits, 'amount', TODAY).map((c) => c.id), ['b', 'c', 'a']);
  assert.deepEqual(L.sortCredits(credits, 'days', TODAY).map((c) => c.id), ['c', 'b', 'a']);
  assert.deepEqual(credits.map((c) => c.id), ['a', 'b', 'c']);
});

test('total counts valid credits and leaves expired ones out', () => {
  const credits = [
    { amountCents: 1000, expiry: '2026-12-17' },
    { amountCents: 2500, expiry: '2026-12-31' },
    { amountCents: 9999, expiry: '2026-12-16' }
  ];
  assert.equal(L.validTotalCents(credits, TODAY), 3500);
  assert.equal(L.validTotalCents([], TODAY), 0);
});

test('soon window defaults to 30 days and excludes expired credits', () => {
  assert.equal(L.normalizeSoonDays(undefined), 30);
  assert.equal(L.normalizeSoonDays(0), 0);
  assert.equal(L.normalizeSoonDays('7'), 7);
  assert.equal(L.normalizeSoonDays(-3), 30);
  const credits = [
    { id: 'today', expiry: '2026-12-17' },
    { id: 'soon', expiry: '2026-12-25' },
    { id: 'later', expiry: '2027-01-20' },
    { id: 'old', expiry: '2026-12-16' }
  ];
  assert.deepEqual(L.soonCredits(credits, 30, TODAY).map((c) => c.id), ['today', 'soon']);
  assert.deepEqual(L.soonCredits(credits, 7, TODAY).map((c) => c.id), ['today']);
  assert.deepEqual(L.soonCredits(credits, 0, TODAY).map((c) => c.id), ['today']);
  assert.equal(L.isExpiringSoon({ expiry: '2026-12-16' }, 30, TODAY), false);
});

test('normalize drops bad credits, keeps settings and reads typed amounts', () => {
  const state = L.normalize({
    soonDays: '14',
    sort: 'amount',
    credits: [
      { id: 'x', label: ' Shop ', amount: '12.50', expiry: '2026-12-20' },
      { id: '', label: 'no id', amount: 5, expiry: '2026-12-20' },
      { id: 'y', label: 'bad date', amount: 5, expiry: '2026-02-30' },
      { id: 'x', label: 'duplicate', amount: 5, expiry: '2026-12-20' }
    ]
  });
  assert.deepEqual(state.credits.map((c) => c.id), ['x']);
  assert.equal(state.credits[0].label, 'Shop');
  assert.equal(state.credits[0].amountCents, 1250);
  assert.equal(state.soonDays, 14);
  assert.equal(state.sort, 'amount');
  assert.deepEqual(L.normalize(null), { credits: [], soonDays: 30, sort: 'expiry' });
});

test('app files are private, offline and free of the banned word', () => {
  const dir = path.join(__dirname, '..', 'apps', 'credits-tracker');
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');
  const logic = fs.readFileSync(path.join(dir, 'logic.js'), 'utf8');
  const css = fs.readFileSync(path.join(dir, 'template.css'), 'utf8');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
  assert.ok(csp);
  assert.match(csp[1], /connect-src 'none'/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/);
  assert.doesNotMatch(html, /<style[ >]/);
  assert.doesNotMatch(html + app + logic + css, /\bplay\b/i);
  assert.match(html, /Do not store real credit codes here\./);
  assert.match(app, /localStorage/);
  assert.doesNotMatch(app + logic, /\bfetch\s*\(/);
  assert.equal(L.KEY, 'ca.credits-tracker.v1');
});

test('amounts are parsed and formatted without float money maths', () => {
  assert.equal(L.parseAmount('12.50'), 1250);
  assert.equal(L.parseAmount('1,234.5'), 123450);
  assert.equal(L.parseAmount('0'), 0);
  assert.equal(L.parseAmount('-1'), null);
  assert.equal(L.parseAmount('1.234'), null);
  assert.equal(L.formatAmount(1250, 'en-US'), '12.50');
  assert.equal(L.formatAmount(0, 'en-US'), '0.00');
});