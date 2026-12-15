// Brick Ideas logic: build matching, missing bricks, saved inventory and
// safe handling of stored values.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../apps/brick-ideas/logic.js');

function stocked(build, variant) {
  const state = L.create();
  for (const part of L.requiredFor(build, variant || 0)) {
    L.setCount(state, part.size, part.color, part.count);
  }
  return state;
}

test('there are 12 small builds across animals, cars and houses', () => {
  assert.equal(L.BUILDS.length, 12);
  assert.deepEqual(L.BUILDS.map((b) => b.group), [
    'Animals', 'Animals', 'Animals', 'Animals',
    'Cars', 'Cars', 'Cars', 'Cars',
    'Houses', 'Houses', 'Houses', 'Houses'
  ]);
  for (const build of L.BUILDS) {
    assert.ok(L.requiredFor(build).length >= 3, build.name + ' has its own brick list');
    assert.equal(build.stepNames.length, 3);
    assert.ok(build.variants.length >= 3, build.name + ' has a few colour ideas');
    assert.ok(build.pieces.every((piece) => L.SIZES.includes(piece.size)));
    assert.ok(build.pieces.every((piece) => piece.step >= 1 && piece.step <= 3));
  }
});

test('requiredFor adds up each build brick list from its step pieces', () => {
  const cat = L.buildById('ginger-cat');
  assert.deepEqual(L.requiredFor(cat), [
    { size: '1x2', color: 'orange', count: 2 },
    { size: '1x2', color: 'white', count: 2 },
    { size: '1x2', color: 'black', count: 2 },
    { size: '2x2', color: 'yellow', count: 1 },
    { size: '2x4', color: 'orange', count: 3 }
  ]);
});

test('a build is ready only when size, colour and count all match', () => {
  const cat = L.buildById('ginger-cat');
  assert.equal(L.canBuild(cat, stocked(cat)), true);

  const wrongColour = L.create();
  L.setCount(wrongColour, '1x2', 'orange', 2);
  L.setCount(wrongColour, '1x2', 'white', 2);
  L.setCount(wrongColour, '1x2', 'blue', 2);
  L.setCount(wrongColour, '2x2', 'yellow', 1);
  L.setCount(wrongColour, '2x4', 'orange', 3);
  assert.equal(L.canBuild(cat, wrongColour), false, 'blue does not stand in for black');

  const wrongSize = L.create();
  L.setCount(wrongSize, '1x2', 'orange', 2);
  L.setCount(wrongSize, '1x2', 'white', 2);
  L.setCount(wrongSize, '1x2', 'black', 2);
  L.setCount(wrongSize, '2x4', 'yellow', 1);
  L.setCount(wrongSize, '2x4', 'orange', 3);
  assert.equal(L.canBuild(cat, wrongSize), false, 'a 2x4 is not a 2x2');

  const tooFew = stocked(cat);
  L.addCount(tooFew, '2x4', 'orange', -1);
  assert.equal(L.canBuild(cat, tooFew), false);
});

test('missingFor lists the shortfall with the saved count', () => {
  const cat = L.buildById('ginger-cat');
  const state = L.create();
  L.setCount(state, '2x4', 'orange', 1);
  L.setCount(state, '1x2', 'white', 1);
  const missing = L.missingFor(cat, state);
  assert.deepEqual(missing, [
    { size: '1x2', color: 'orange', need: 2, have: 0, missing: 2 },
    { size: '1x2', color: 'white', need: 2, have: 1, missing: 1 },
    { size: '1x2', color: 'black', need: 2, have: 0, missing: 2 },
    { size: '2x2', color: 'yellow', need: 1, have: 0, missing: 1 },
    { size: '2x4', color: 'orange', need: 3, have: 1, missing: 2 }
  ]);
  const status = L.statusFor(cat, state);
  assert.equal(status.canBuild, false);
  assert.deepEqual(status.missing, missing);
});

test('a colour idea changes the required bricks', () => {
  const cat = L.buildById('ginger-cat');
  const blue = L.requiredFor(cat, 1);
  assert.ok(blue.some((part) => part.size === '2x4' && part.color === 'blue' && part.count === 3));
  assert.ok(!blue.some((part) => part.color === 'orange'));
  assert.equal(L.canBuild(cat, stocked(cat, 1), 1), true);
  assert.equal(L.canBuild(cat, stocked(cat, 0), 1), false);
});

test('all 12 builds can be stocked for every colour idea', () => {
  for (const build of L.BUILDS) {
    for (let variant = 0; variant < build.variants.length; variant++) {
      assert.equal(L.canBuild(build, stocked(build, variant), variant), true, build.id + ' idea ' + variant);
    }
  }
});

test('saved inventory survives a JSON round trip', () => {
  const state = L.create();
  L.setCount(state, '1x2', 'red', 4);
  L.setCount(state, '2x4', 'blue', 7);
  const restored = L.normalize(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(restored, state);
  assert.equal(L.getCount(restored, '1x2', 'red'), 4);
  assert.equal(L.totalBricks(restored), 11);
  assert.equal(L.totalTypes(restored), 2);
});

test('addCount uses whole steps, stops at zero and caps at 99', () => {
  const state = L.create();
  assert.equal(L.addCount(state, '2x2', 'green', 1), 1);
  assert.equal(L.addCount(state, '2x2', 'green', 2), 3);
  assert.equal(L.addCount(state, '2x2', 'green', -2), 1);
  assert.equal(L.addCount(state, '2x2', 'green', -5), 0);
  assert.equal(L.getCount(state, '2x2', 'green'), 0);
  L.setCount(state, '2x2', 'green', 200);
  assert.equal(L.getCount(state, '2x2', 'green'), L.MAX_COUNT);
  assert.equal(L.addCount(state, '2x2', 'green', 1), L.MAX_COUNT);
});

test('bad stored values are dropped instead of reaching the inventory', () => {
  assert.deepEqual(L.normalize(null), { counts: {} });
  assert.deepEqual(L.normalize('nope'), { counts: {} });
  assert.deepEqual(L.normalize({ counts: [] }), { counts: {} });
  const restored = L.normalize({ counts: {
    '1x2|red': 3,
    '2x4|blue': '4',
    '1x2|green': -2,
    '2x2|yellow': 1.5,
    '2x2|orange': Infinity,
    '2x4|purple': NaN,
    '3x3|red': 2,
    '1x2|pink': 2,
    '1x2|black': 1000
  } });
  assert.deepEqual(restored, { counts: { '1x2|red': 3, '1x2|black': 99 } });
});

test('the app shell keeps connections off and points at its own save key', () => {
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'apps/brick-ideas/index.html'), 'utf8');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
  assert.ok(csp);
  assert.match(csp[1], /connect-src 'none'/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/);
  assert.doesNotMatch(html, /<style[ >]/);
  const app = fs.readFileSync(path.join(root, 'apps/brick-ideas/app.js'), 'utf8');
  assert.match(app, /L\.KEY/);
  assert.equal(L.KEY, 'ca.brick-ideas.v1');
});