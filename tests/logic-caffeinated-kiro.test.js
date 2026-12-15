// Caffeinated Kiro logic: entry validation, history order and filters,
// suggestions, crop-rect maths, safe stored values and the app shell.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../apps/caffeinated-kiro/logic.js');

function entry(extra) {
  return Object.assign({
    id: 'ck-1', type: 'Flat white', bean: 'House blend', cafe: 'Corner cafe',
    date: '2026-12-15', liked: 4, back: 5, photo: null, createdAt: 100
  }, extra || {});
}

test('coffee types cover black, white, hot, cold and the named specials', () => {
  for (const name of ['Black, hot', 'Black, cold', 'White, hot', 'White, cold', 'Affogato', 'Orange espresso', 'Vienna coffee']) {
    assert.ok(L.DEFAULT_TYPES.includes(name), name);
  }
});

test('entry validation needs a type, a real date and both 1-5 scores', () => {
  const ok = L.validateEntry(entry({ liked: '4', back: 5 }));
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.value, { type: 'Flat white', bean: 'House blend', cafe: 'Corner cafe', date: '2026-12-15', liked: 4, back: 5 });

  const missing = L.validateEntry({ type: '  ', bean: '', cafe: '', date: '2026-02-30', liked: 0, back: 6 });
  assert.equal(missing.ok, false);
  assert.deepEqual(Object.keys(missing.errors).sort(), ['back', 'date', 'liked', 'type']);
  assert.equal(L.isDate('2028-02-29'), true);
  assert.equal(L.isDate('2026-02-29'), false);
  assert.equal(L.isDate('15/12/2026'), false);
  assert.equal(L.todayISO(new Date(2026, 0, 2)), '2026-01-02');
});

test('bad stored entries are dropped and duplicates collapse', () => {
  const good = entry();
  const restored = L.normalizeEntries([
    null, 'nope', [], {},
    entry({ id: 'bad-type', type: '' }),
    entry({ id: 'bad-date', date: '2026-13-01' }),
    entry({ id: 'bad-liked', liked: 0 }),
    entry({ id: 'bad-back', back: 9 }),
    entry({ id: 'bad-photo', photo: 42 }),
    good,
    entry({ id: 'ck-1', type: 'Duplicate id' })
  ]);
  assert.deepEqual(restored, [entry({ id: 'bad-photo', photo: null }), good]);
  assert.deepEqual(L.normalizeEntries(null), []);
  assert.deepEqual(L.normalizeEntry({ type: 'Flat white', date: '2026-12-15', liked: '4', back: '5', cafe: 7 }), {
    id: '', type: 'Flat white', bean: '', cafe: '', date: '2026-12-15', liked: 4, back: 5, photo: null, createdAt: 0
  });
});

test('history is newest first by day, then by creation', () => {
  const sorted = L.sortEntries([
    entry({ id: 'old', date: '2026-12-13', createdAt: 900 }),
    entry({ id: 'same-day-early', date: '2026-12-15', createdAt: 100 }),
    entry({ id: 'new', date: '2026-12-15', createdAt: 300 }),
    entry({ id: 'mid', date: '2026-12-14', createdAt: 200 })
  ]);
  assert.deepEqual(sorted.map((e) => e.id), ['new', 'same-day-early', 'mid', 'old']);
  assert.deepEqual(L.sortEntries(null), []);
});

test('filters combine day, cafe and coffee type', () => {
  const all = [
    entry({ id: 'a', date: '2026-12-15', cafe: 'Kopi Lab', type: 'Flat white' }),
    entry({ id: 'b', date: '2026-12-15', cafe: 'Kopi Lab', type: 'Affogato' }),
    entry({ id: 'c', date: '2026-12-14', cafe: 'Night Owl', type: 'Black, cold' })
  ];
  assert.deepEqual(L.filterEntries(all, {}).map((e) => e.id), ['a', 'b', 'c']);
  assert.deepEqual(L.filterEntries(all, { day: '2026-12-15' }).map((e) => e.id), ['a', 'b']);
  assert.deepEqual(L.filterEntries(all, { cafe: 'kopi lab' }).map((e) => e.id), ['a', 'b']);
  assert.deepEqual(L.filterEntries(all, { type: 'affogato' }).map((e) => e.id), ['b']);
  assert.deepEqual(L.filterEntries(all, { day: '2026-12-15', cafe: 'Night Owl' }), []);
  assert.deepEqual(L.filterEntries(all, { day: 'not-a-day', cafe: 'Kopi Lab' }).length, 2);
});

test('suggestions use past values once, case-insensitively, plus the common types', () => {
  const all = [
    entry({ type: 'Flat white', bean: 'House blend', cafe: 'Kopi Lab' }),
    entry({ id: 'b', type: 'flat white', bean: 'House Blend', cafe: 'kopi lab' }),
    entry({ id: 'c', type: 'Orange espresso', bean: 'Ethiopia', cafe: 'Night Owl' })
  ];
  assert.deepEqual(L.uniqueValues(all, 'type'), ['Flat white', 'Orange espresso']);
  assert.deepEqual(L.uniqueValues(all, 'bean'), ['Ethiopia', 'House blend']);
  assert.deepEqual(L.uniqueValues(all, 'cafe'), ['Kopi Lab', 'Night Owl']);
  assert.deepEqual(L.uniqueValues(all, 'other'), []);
  const types = L.typeSuggestions(all);
  assert.ok(types.includes('Affogato'));
  assert.equal(types.filter((t) => t.toLowerCase() === 'flat white').length, 1);
  assert.equal(types.length, L.DEFAULT_TYPES.length + 1);
});

test('crop rects clamp to the view and map to source pixels', () => {
  assert.deepEqual(L.dragRect({ x: -10, y: 20 }, { x: 120, y: 200 }, 100, 100), { x: 0, y: 20, w: 100, h: 80 });
  assert.deepEqual(L.dragRect({ x: 60, y: 70 }, { x: 20, y: 10 }, 100, 100), { x: 20, y: 10, w: 40, h: 60 });
  const src = L.sourceRect({ x: 25, y: 10, w: 50, h: 30 }, 100, 80, 400, 320);
  assert.deepEqual(src, { x: 100, y: 40, w: 200, h: 120 });
  assert.deepEqual(L.sourceRect({ x: 0, y: 0, w: 100, h: 80 }, 100, 80, 400, 320), { x: 0, y: 0, w: 400, h: 320 });
  assert.deepEqual(L.sourceRect({ x: 200, y: 0, w: 20, h: 20 }, 100, 80, 400, 320), { x: 399, y: 0, w: 1, h: 80 });
  assert.equal(L.sourceRect({ x: 0, y: 0, w: 1, h: 1 }, 0, 80, 400, 320), null);
});

test('saved photos shrink to at most 800 px and keep their shape', () => {
  assert.deepEqual(L.outputSize(1600, 1200, 800), { w: 800, h: 600 });
  assert.deepEqual(L.outputSize(1200, 1600, 800), { w: 600, h: 800 });
  assert.deepEqual(L.outputSize(640, 480, 800), { w: 640, h: 480 });
  assert.deepEqual(L.outputSize(0, 10, 800), { w: 0, h: 0 });
  assert.equal(L.JPEG_QUALITY, 0.8);
  assert.equal(L.MAX_PHOTO, 800);
  assert.match(L.storageMessage({ name: 'QuotaExceededError' }), /Storage is full/);
  assert.match(L.storageMessage(new Error('other')), /Could not save/);
});

test('stars and pretty dates render for history', () => {
  assert.equal(L.stars(4), '★★★★☆');
  assert.equal(L.stars(0), '☆☆☆☆☆');
  assert.equal(L.stars(9), '★★★★★');
  assert.equal(L.prettyDate('2026-12-15').includes('2026'), true);
  assert.equal(L.prettyDate('bad'), '');
});

test('the app shell keeps connections off, uses IndexedDB and our own save key', () => {
  const root = path.join(__dirname, '..');
  const dir = path.join(root, 'apps/caffeinated-kiro');
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
  assert.ok(csp);
  assert.match(csp[1], /connect-src 'none'/);
  assert.match(csp[1], /img-src 'self' data: blob:/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/);
  assert.doesNotMatch(html, /<style[ >]/);
  assert.match(html, /accept="image\/\*" capture="environment"/);
  assert.match(html, /id="liked-5"/);
  assert.match(html, /id="back-5"/);
  assert.equal(L.KEY, 'ca.caffeinated-kiro.v1');
  assert.equal(L.DB_NAME, 'ca.caffeinated-kiro.db');
  const app = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');
  assert.match(app, /indexedDB\.open/);
  assert.match(app, /L\.KEY/);
  for (const file of fs.readdirSync(dir)) {
    const text = fs.readFileSync(path.join(dir, file), 'utf8');
    assert.doesNotMatch(text, /\bplay(?:s|ed|ing|able)?\b/i, file + ' avoids the banned word');
  }
});