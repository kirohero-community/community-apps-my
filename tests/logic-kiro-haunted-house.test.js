// Kiro Haunted House logic tests: iso math, building, draw order, seeds, saves.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const L = require('../apps/kiro-haunted-house/logic.js');
const DIR = path.join(__dirname, '..', 'apps', 'kiro-haunted-house');

test('new house is empty with a stable seed', () => {
  const s = L.create();
  assert.deepEqual(s, { props: [], seed: 30 });
  assert.equal(L.TYPES.length, 15);
  assert.equal(new Set(L.TYPES.map((t) => t.id)).size, 15);
});

test('iso tile to screen and back agrees for every tile', () => {
  const origin = { x: 288, y: 100 };
  for (let y = 0; y < L.ROWS; y++) {
    for (let x = 0; x < L.COLS; x++) {
      const top = L.tileToScreen(x, y, origin);
      const c = L.tileCenter(x, y, origin);
      assert.deepEqual(L.screenToTile(top.x, top.y, origin), { x, y });
      assert.deepEqual(L.screenToTile(c.x, c.y, origin), { x, y });
      assert.equal(c.y, top.y + L.TILE_H / 2);
    }
  }
  const a = L.tileToScreen(2, 3, origin);
  const b = L.tileToScreen(3, 2, origin);
  assert.equal(a.y, b.y);
  assert.notEqual(a.x, b.x);
});

test('place, move, rotate and remove a prop', () => {
  const s = L.create();
  const i = L.place(s, 'pumpkin', 2, 3, 0);
  assert.equal(i, 0);
  assert.deepEqual(s.props[0], { type: 'pumpkin', x: 2, y: 3, rot: 0 });
  assert.equal(L.place(s, 'ghost', 2, 3), -1, 'one prop per tile');
  assert.equal(L.place(s, 'not-a-prop', 1, 1), -1);
  assert.equal(L.place(s, 'ghost', 99, 1), -1);
  assert.equal(L.move(s, i, 4, 5), true);
  assert.deepEqual([s.props[i].x, s.props[i].y], [4, 5]);
  assert.equal(L.move(s, i, -1, 5), false);
  assert.equal(L.rotate(s, i), true);
  assert.equal(s.props[i].rot, 1);
  L.rotate(s, i); L.rotate(s, i); L.rotate(s, i);
  assert.equal(s.props[i].rot, 0);
  assert.equal(L.remove(s, i), true);
  assert.deepEqual(s.props, []);
  assert.equal(L.remove(s, i), false);
});

test('move cannot land on another prop', () => {
  const s = L.create();
  L.place(s, 'tree', 1, 1);
  L.place(s, 'cat', 2, 2);
  assert.equal(L.move(s, 1, 1, 1), false);
  assert.deepEqual([s.props[1].x, s.props[1].y], [2, 2]);
  assert.equal(L.move(s, 1, 2, 2), true);
});

test('draw order is back to front', () => {
  const props = [
    { type: 'ghost', x: 6, y: 6, rot: 0 },
    { type: 'tree', x: 1, y: 1, rot: 0 },
    { type: 'cat', x: 4, y: 2, rot: 0 },
    { type: 'bat', x: 2, y: 4, rot: 0 }
  ];
  const order = L.drawOrder(props);
  assert.deepEqual(order, [1, 3, 2, 0]);
  const sums = order.map((i) => props[i].x + props[i].y);
  assert.deepEqual(sums, [2, 6, 6, 12]);
  assert.deepEqual(L.drawOrder(props), order, 'stable across calls');
});

test('random house is seeded and repeatable', () => {
  const a = L.create();
  const b = L.create();
  L.randomHouse(a, 30);
  L.randomHouse(b, 30);
  assert.deepEqual(a.props, b.props);
  assert.equal(a.seed, 30);
  assert.ok(a.props.length >= 20);
  assert.ok(a.props.some((p) => p.type === 'kiro-statue'));
  assert.ok(a.props.some((p) => p.type === 'door'));
  assert.ok(a.props.some((p) => p.type === 'wall'));
  const tiles = new Set(a.props.map((p) => p.x + ',' + p.y));
  assert.equal(tiles.size, a.props.length, 'no stacked props');
  for (const p of a.props) {
    assert.ok(L.TYPES.some((t) => t.id === p.type));
    assert.ok(p.x >= 0 && p.x < L.COLS && p.y >= 0 && p.y < L.ROWS);
    assert.ok(p.rot >= 0 && p.rot < 4);
  }
  const c = L.create();
  L.randomHouse(c, 31);
  assert.notDeepEqual(c.props, a.props, 'a new seed makes a new house');
});

test('save round trip and bad stored data', () => {
  const s = L.create();
  L.place(s, 'ghost', 0, 0, 1);
  L.place(s, 'well', 7, 7, 3);
  s.seed = 44;
  const loaded = L.normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(loaded, s);

  for (const bad of [null, undefined, 3, 'nope', [], {}, { props: 'no' }, { props: [null, 4, {}] }]) {
    assert.deepEqual(L.normalize(bad), { props: [], seed: 30 });
  }
  const messy = L.normalize({
    seed: -5,
    props: [
      { type: 'ghost', x: 1.9, y: 2.8, rot: 5 },
      { type: 'ghost', x: 1, y: 2, rot: 0 },
      { type: 'dragon', x: 3, y: 3, rot: 0 },
      { type: 'cat', x: -1, y: 2, rot: 0 },
      { type: 'cat', x: 9, y: 2, rot: 0 },
      { type: 'cat', x: '4', y: '4', rot: -1 },
      { type: 'bat', x: 4, y: 4, rot: 0 }
    ]
  });
  assert.deepEqual(messy, {
    seed: 30,
    props: [
      { type: 'ghost', x: 1, y: 2, rot: 1 },
      { type: 'cat', x: 4, y: 4, rot: 3 }
    ]
  });
});

test('app files keep the offline and word rules', () => {
  const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /id="floor"/);
  assert.match(html, /id="random"/);
  assert.match(html, /id="clear"/);
  const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  for (const file of ['index.html', 'template.css', 'logic.js', 'art.js', 'app.js']) {
    assert.ok(sw.includes(`'./apps/kiro-haunted-house/${file}'`), file + ' is precached');
  }
  const menu = fs.readFileSync(path.join(__dirname, '..', 'js', 'menu.js'), 'utf8');
  assert.match(menu, /id: 'kiro-haunted-house', group: 'fun', name: 'Kiro Haunted House'/);
  const files = fs.readdirSync(DIR);
  for (const file of files) {
    const text = fs.readFileSync(path.join(DIR, file), 'utf8');
    assert.doesNotMatch(text, /https?:\/\//, file + ' has no outside URL');
  }
});