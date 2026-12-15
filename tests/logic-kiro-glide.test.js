// Kiro Glide rules: gravity and flap, wall and ground hits, gap scoring,
// and the one saved best score.
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../apps/kiro-glide/logic.js');

function run(state, steps) {
  let result = null;
  for (let i = 0; i < steps; i++) result = L.step(state);
  return result;
}

test('create starts above the ground, not moving, with no walls', () => {
  const s = L.create();
  assert.equal(s.y, L.HEIGHT * 0.42);
  assert.equal(s.vy, 0);
  assert.equal(s.score, 0);
  assert.equal(s.started, false);
  assert.equal(s.over, false);
  assert.deepEqual(s.walls, []);
  assert.equal(L.SAVE_KEY, 'ca.kiro-glide.v1');
});

test('gravity pulls the ghost down once the round starts', () => {
  const s = L.create();
  const y = s.y;
  L.step(s);
  assert.equal(s.y, y, 'no motion before the start');
  L.start(s);
  L.step(s);
  assert.ok(s.vy > 0);
  assert.ok(s.y > y);
});

test('a flap sets upward speed and the ghost rises on the next step', () => {
  const s = L.create();
  L.start(s);
  run(s, 10);
  const y = s.y;
  L.flap(s);
  assert.equal(s.vy, L.FLAP_VY);
  L.step(s);
  assert.ok(s.y < y);
});

test('the ghost stops at the top edge instead of leaving the course', () => {
  const s = L.create();
  L.start(s);
  s.y = L.GHOST_R + 0.1;
  s.vy = -500;
  L.step(s);
  assert.equal(s.y, L.GHOST_R);
  assert.equal(s.vy, 0);
});

test('wall hit test covers both wall parts and leaves the gap open', () => {
  const s = L.create();
  const wall = { x: L.GHOST_X - 6, gapY: 80, passed: false };
  s.walls = [wall];
  s.y = 40;
  assert.equal(L.hitsWall(s), true, 'inside the top wall');
  s.y = wall.gapY + L.GAP_H + 20;
  assert.equal(L.hitsWall(s), true, 'inside the bottom wall');
  s.y = wall.gapY + L.GAP_H / 2;
  assert.equal(L.hitsWall(s), false, 'inside the gap');
});

test('a wall or the ground ends the round', () => {
  const hit = L.create();
  L.start(hit);
  hit.y = 50;
  hit.walls = [{ x: L.GHOST_X - 20, gapY: 60, passed: false }];
  let result = L.step(hit);
  assert.equal(result.over, true);
  assert.equal(hit.over, true);

  const ground = L.create();
  L.start(ground);
  ground.y = L.HEIGHT - L.GROUND_H - L.GHOST_R + 1;
  result = L.step(ground);
  assert.equal(result.over, true);
  assert.equal(ground.over, true);
  assert.equal(L.hitsGround(ground), true);
});

test('a gap fully past the ghost scores once', () => {
  const s = L.create();
  L.start(s);
  s.y = 80 + L.GAP_H / 2;
  s.walls = [{ x: L.GHOST_X - L.WALL_W - 1, gapY: 80, passed: false }];
  let result = L.step(s);
  assert.equal(result.scored, true);
  assert.equal(s.score, 1);
  result = run(s, 30);
  assert.equal(s.score, 1, 'the same gap does not score again');
});

test('walls spawn in reach and stay inside the gap limits', () => {
  const s = L.create();
  L.start(s);
  L.step(s);
  assert.equal(s.walls.length, 1, 'the first wall enters on the first step');
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < 200; i++) {
    L.addWall(s, 400 + i * 10);
    const wall = s.walls[s.walls.length - 1];
    minY = Math.min(minY, wall.gapY);
    maxY = Math.max(maxY, wall.gapY);
    assert.ok(wall.gapY >= 64);
    assert.ok(wall.gapY + L.GAP_H <= L.HEIGHT - L.GROUND_H - 64);
  }
  assert.ok(maxY > minY, 'gap heights vary');
  assert.equal(L.GAP_H, 150, 'the gap stays wide enough for the ghost');
});

test('saved best values survive only as a whole score in range', () => {
  assert.deepEqual(L.normalizeSave(null), { best: 0 });
  assert.deepEqual(L.normalizeSave({}), { best: 0 });
  assert.deepEqual(L.normalizeSave({ best: '7' }), { best: 0 });
  assert.deepEqual(L.normalizeSave({ best: -3 }), { best: 0 });
  assert.deepEqual(L.normalizeSave({ best: NaN }), { best: 0 });
  assert.deepEqual(L.normalizeSave({ best: Infinity }), { best: 0 });
  assert.deepEqual(L.normalizeSave({ best: 1.9 }), { best: 1 });
  assert.deepEqual(L.normalizeSave({ best: 1e9 }), { best: 999999 });
  assert.deepEqual(L.normalizeSave({ best: 12 }), { best: 12 });
});

test('recordBest saves only a higher score', () => {
  let result = L.recordBest({ best: 4 }, 7);
  assert.deepEqual(result, { save: { best: 7 }, improved: true });
  result = L.recordBest(result.save, 7);
  assert.deepEqual(result, { save: { best: 7 }, improved: false });
  result = L.recordBest({ best: 4 }, 2);
  assert.deepEqual(result, { save: { best: 4 }, improved: false });
  result = L.recordBest({ best: 0 }, 0);
  assert.deepEqual(result, { save: { best: 0 }, improved: false });
  result = L.recordBest({ best: 'bad' }, 3);
  assert.deepEqual(result, { save: { best: 3 }, improved: true });
});

function fakeStorage() {
  const data = {};
  return {
    data,
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key, value) {
      data[key] = String(value);
    }
  };
}

test('mute setting defaults to sound on and saves both states', () => {
  const storage = fakeStorage();
  assert.equal(L.MUTE_KEY, 'ca.kiro-glide.muted.v1');
  assert.equal(L.loadMute(storage), false);
  assert.equal(L.saveMute(storage, true), true);
  assert.equal(storage.data[L.MUTE_KEY], 'true');
  assert.equal(L.loadMute(storage), true);
  assert.equal(L.saveMute(storage, false), true);
  assert.equal(storage.data[L.MUTE_KEY], 'false');
  assert.equal(L.loadMute(storage), false);
});

test('bad stored mute values fall back to sound on', () => {
  for (const stored of ['not json', '"yes"', '1', '{}', '[]', 'null']) {
    assert.equal(L.loadMute({ getItem: () => stored }), false, stored);
  }
  assert.equal(L.loadMute({ getItem: () => { throw new Error('blocked'); } }), false);
  assert.equal(L.saveMute({ setItem: () => { throw new Error('blocked'); } }, true), false);
});