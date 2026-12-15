// Rewind Runner rules: fixed-step motion, collisions, bounded rewind history,
// checkpoints, the goal, and the one saved best time.
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../apps/rewind-runner/logic.js');

function run(state, input, gateOpen, steps) {
  let result = null;
  for (let i = 0; i < steps; i++) result = L.step(state, input, gateOpen);
  return result;
}

test('create starts at the first checkpoint on the ground', () => {
  const s = L.create();
  assert.equal(s.x, 24);
  assert.equal(s.y, 238);
  assert.equal(s.onGround, true);
  assert.equal(s.won, false);
  assert.equal(s.checkpoint, 0);
  assert.equal(L.SAVE_KEY, 'ca.rewind-runner.v1');
});

test('fixed steps run right and stay on the ground', () => {
  const s = L.create();
  run(s, { right: true }, false, 30);
  assert.ok(s.x > 45, 'x is ' + s.x);
  assert.equal(s.facing, 1);
  assert.equal(s.onGround, true);
  assert.ok(s.vx > 0);
  run(s, {}, false, 30);
  assert.equal(s.onGround, true);
  assert.equal(s.y, 238);
});

test('left input turns and moves the runner back', () => {
  const s = L.create();
  run(s, { right: true }, false, 20);
  const x = s.x;
  run(s, { left: true }, false, 20);
  assert.ok(s.x < x);
  assert.equal(s.facing, -1);
});

test('a closed gate is solid and an open gate lets the runner through', () => {
  const s = L.create();
  s.x = L.LEVEL.gate.x - L.RUNNER_W - 1;
  s.y = 238;
  run(s, { right: true }, false, 3);
  assert.ok(Math.abs(s.x - (L.LEVEL.gate.x - L.RUNNER_W)) < 0.01, 'x is ' + s.x);
  run(s, { right: true }, true, 30);
  assert.ok(s.x > L.LEVEL.gate.x);
});

test('jump rises from the ground and cannot jump again in mid-air', () => {
  const s = L.create();
  L.step(s, { jump: true }, false);
  assert.ok(s.vy < 0);
  const y = s.y;
  L.step(s, {}, false);
  assert.ok(s.y < y);
  const falling = L.create();
  falling.onGround = false;
  falling.coyote = 0;
  falling.y = 100;
  L.step(falling, { jump: true }, false);
  assert.ok(falling.vy > 0, 'no second jump without coyote time');
});

test('a fall lands on a ledge top', () => {
  const s = L.create();
  s.x = 190;
  s.y = 150;
  s.onGround = false;
  run(s, {}, false, 60);
  assert.equal(s.onGround, true);
  assert.equal(s.y, 188);
});

test('hazards and falls return the runner to the checkpoint', () => {
  const s = L.create();
  s.x = 400;
  let r = L.step(s, {}, false);
  assert.equal(r.hit, true);
  assert.equal(s.deaths, 1);
  assert.equal(s.x, L.LEVEL.checkpoints[0].x);
  s.x = 530;
  s.y = L.LEVEL.height + 61;
  r = L.step(s, {}, false);
  assert.equal(r.hit, true);
  assert.equal(s.deaths, 2);
});

test('checkpoint zones advance and set the next respawn point', () => {
  const s = L.create();
  s.x = 1042;
  let r = L.step(s, {}, false);
  assert.equal(r.checkpoint, true);
  assert.equal(s.checkpoint, 1);
  s.x = 1426;
  r = L.step(s, {}, false);
  assert.equal(r.checkpoint, true);
  assert.equal(s.checkpoint, 2);
  s.y = L.LEVEL.height + 61;
  L.step(s, {}, false);
  assert.equal(s.x, L.LEVEL.checkpoints[2].x);
});

test('rewind restores the exact prior motion state', () => {
  const h = L.createHistory(8);
  const a = L.create();
  const b = L.cloneState(a);
  b.x = 73.25;
  b.y = 191.5;
  b.vx = -17;
  b.vy = 42;
  b.onGround = false;
  b.facing = -1;
  b.coyote = 0.04;
  b.jumpBuffer = 0.08;
  b.jumpHeld = true;
  b.deaths = 2;
  L.record(h, a);
  L.record(h, b);
  const c = L.cloneState(b);
  c.x = 91.75;
  L.record(h, c);
  assert.deepEqual(L.rewind(h), b);
  assert.deepEqual(L.rewind(h), a);
  assert.equal(L.rewind(h), null, 'the first state has no earlier state');
});

test('rewind history is bounded and keeps the newest states', () => {
  const h = L.createHistory(3);
  for (let x = 0; x < 5; x++) {
    const s = L.create();
    s.x = x;
    L.record(h, s);
  }
  assert.deepEqual(L.historyInfo(h), { limit: 3, size: 3, cursor: 3 });
  assert.equal(L.rewind(h).x, 3);
  assert.equal(L.rewind(h).x, 2);
  assert.equal(L.rewind(h), null);
});

test('a new forward step replaces states that were undone', () => {
  const h = L.createHistory(10);
  const a = L.create();
  const b = L.create();
  const c = L.create();
  b.x = 50;
  c.x = 90;
  L.record(h, a);
  L.record(h, b);
  L.record(h, c);
  assert.deepEqual(L.rewind(h), b);
  const d = L.create();
  d.x = 60;
  L.record(h, d);
  assert.deepEqual(L.rewind(h), b);
  assert.deepEqual(L.rewind(h), a);
});

test('the rewind zone covers the approach to the gate', () => {
  const s = L.create();
  s.x = L.LEVEL.rewindZone.x + 4;
  s.y = 238;
  assert.equal(L.inRewindZone(s), true);
  s.x = 24;
  assert.equal(L.inRewindZone(s), false);
});

test('the goal completes only when the gate is open', () => {
  const s = L.create();
  s.x = L.LEVEL.goal.x - 4;
  s.y = L.LEVEL.goal.y;
  let r = L.step(s, {}, false);
  assert.equal(r.finished, false);
  assert.equal(s.won, false);
  r = L.step(s, {}, true);
  assert.equal(r.finished, true);
  assert.equal(s.won, true);
  assert.deepEqual(L.step(s, { right: true }, true), { hit: false, checkpoint: false, finished: false });
});

test('saved best time keeps only a positive finite number', () => {
  assert.deepEqual(L.normalizeSave(null), { bestMs: 0 });
  assert.deepEqual(L.normalizeSave('{bad'), { bestMs: 0 });
  assert.deepEqual(L.normalizeSave({ bestMs: -2 }), { bestMs: 0 });
  assert.deepEqual(L.normalizeSave({ bestMs: 0 }), { bestMs: 0 });
  assert.deepEqual(L.normalizeSave({ bestMs: '1200' }), { bestMs: 0 });
  assert.deepEqual(L.normalizeSave({ bestMs: Infinity }), { bestMs: 0 });
  assert.deepEqual(L.normalizeSave({ bestMs: 1234.9 }), { bestMs: 1234 });
});

test('the first finish saves, slower runs keep the best, faster runs improve it', () => {
  let r = L.recordBest({ bestMs: 0 }, 125000);
  assert.deepEqual(r, { save: { bestMs: 125000 }, improved: true });
  r = L.recordBest(r.save, 130000);
  assert.deepEqual(r, { save: { bestMs: 125000 }, improved: false });
  r = L.recordBest(r.save, 99000.9);
  assert.deepEqual(r, { save: { bestMs: 99000 }, improved: true });
  r = L.recordBest(r.save, NaN);
  assert.deepEqual(r, { save: { bestMs: 99000 }, improved: false });
});

test('elapsed ticks and displayed times use the fixed step', () => {
  assert.equal(L.elapsedMs(60), 1000);
  assert.equal(L.elapsedMs(6), 100);
  assert.equal(L.formatTime(0), '0:00.0');
  assert.equal(L.formatTime(61500), '1:01.5');
  assert.equal(L.formatTime('bad'), '0:00.0');
});

test('moving platforms travel their set paths and turn at the ends', () => {
  const s = L.create();
  const def = L.LEVEL.platforms[0];
  const startX = s.platforms[0].x;
  assert.equal(startX, def.points[0].x);
  let maxX = startX;
  let turned = false;
  let previous = startX;
  let direction = 1;
  for (let i = 0; i < 420; i++) {
    L.step(s, {}, false);
    const x = s.platforms[0].x;
    if (x > maxX) maxX = x;
    if (direction === 1 && x < previous) { direction = -1; turned = true; }
    previous = x;
  }
  assert.ok(maxX >= def.points[1].x - 0.01, 'reached the far point');
  assert.equal(turned, true, 'turned back');
  assert.ok(s.platforms[0].x < maxX, 'came back from the far point');
});

test('loop platforms return to their first point after one circuit', () => {
  const s = L.create();
  const def = L.LEVEL.platforms[1];
  const start = { x: s.platforms[1].x, y: s.platforms[1].y };
  const steps = Math.round((def.total / def.speed) * 60);
  run(s, {}, false, steps);
  assert.ok(Math.abs(s.platforms[1].x - start.x) < 0.01, 'x is ' + s.platforms[1].x);
  assert.ok(Math.abs(s.platforms[1].y - start.y) < 0.01, 'y is ' + s.platforms[1].y);
});

test('a runner standing on a platform rides it', () => {
  const s = L.create();
  const def = L.LEVEL.platforms[0];
  s.x = def.points[0].x + 8;
  s.y = def.points[0].y - L.RUNNER_H;
  s.onGround = true;
  const px = s.platforms[0].x;
  L.step(s, {}, false);
  assert.ok(s.platforms[0].x > px, 'the platform moved');
  assert.equal(s.x, def.points[0].x + 8 + (s.platforms[0].x - px));
  assert.equal(s.y, s.platforms[0].y - L.RUNNER_H);
  assert.equal(s.onGround, true);
});

test('a rider follows a platform down a vertical leg', () => {
  const s = L.create();
  const def = L.LEVEL.platforms[1];
  s.platforms[1].d = def.lengths[0];
  s.platforms[1].x = def.points[1].x;
  s.platforms[1].y = def.points[1].y;
  s.x = def.points[1].x + 8;
  s.y = def.points[1].y - L.RUNNER_H;
  s.onGround = true;
  const py = s.platforms[1].y;
  L.step(s, {}, false);
  assert.ok(s.platforms[1].y > py, 'the platform moved down');
  assert.equal(s.y, s.platforms[1].y - L.RUNNER_H);
});

test('rewind restores platform positions exactly, including a ridden platform', () => {
  const h = L.createHistory(120);
  const s = L.create();
  const def = L.LEVEL.platforms[0];
  s.x = def.points[0].x + 8;
  s.y = def.points[0].y - L.RUNNER_H;
  s.onGround = true;
  L.record(h, s);
  run(s, {}, false, 40);
  L.record(h, s);
  const expected = L.cloneState(s);
  const expectedPlatform = { x: s.platforms[0].x, y: s.platforms[0].y };
  run(s, {}, false, 30);
  L.record(h, s);
  assert.notDeepEqual(s.platforms[0], expectedPlatform);
  const back = L.rewind(h);
  assert.deepEqual(back.platforms, expected.platforms);
  assert.deepEqual(back, expected);
  assert.equal(back.platforms[0].x, expectedPlatform.x);
});

test('the final gap is too wide to jump and a loop platform crosses it', () => {
  const grounds = L.LEVEL.grounds;
  const last = grounds[grounds.length - 1];
  const before = grounds[grounds.length - 2];
  const gap = last.x - (before.x + before.w);
  assert.ok(gap > 150, 'final gap is ' + gap);
  const puzzle = L.LEVEL.platforms[L.LEVEL.platforms.length - 1];
  assert.equal(puzzle.loop, true);
  assert.ok(puzzle.points[0].x >= before.x + before.w);
  assert.ok(puzzle.points[1].x + puzzle.w <= last.x + 10);
  assert.ok(L.LEVEL.goal.x > last.x);
});