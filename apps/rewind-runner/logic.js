// Rewind Runner rules, with no DOM so node --test can load this file.
// Motion uses a fixed 1/60 s step. The rewind history stores the runner's
// motion only; the opened gate stays open until the next attempt.
(function (root) {
  'use strict';

  var STEP = 1 / 60;
  var STEP_MS = 1000 / 60;
  var WIDTH = 480;
  var HEIGHT = 300;
  var RUNNER_W = 14;
  var RUNNER_H = 22;
  var RUN_SPEED = 112;
  var GRAVITY = 780;
  var JUMP_SPEED = 285;
  var MAX_FALL = 390;
  var SAVE_KEY = 'ca.rewind-runner.v1';
  var MAX_BEST_MS = 24 * 60 * 60 * 1000;
  // Spike traps run on whole fixed steps. The current tick lives in each
  // rewind snapshot, so rewinding restores the whole beat exactly.
  var SPIKE_TIMING = { down: 90, warn: 24, rise: 12, up: 42, retract: 18 };
  var SPIKE_PERIOD = SPIKE_TIMING.down + SPIKE_TIMING.warn + SPIKE_TIMING.rise +
    SPIKE_TIMING.up + SPIKE_TIMING.retract;

  var BASE_GROUNDS = [
    { x: 0, y: 260, w: 520, h: 40 },
    { x: 568, y: 260, w: 332, h: 40 },
    { x: 948, y: 260, w: 412, h: 40 },
    { x: 1410, y: 260, w: 390, h: 40 },
    { x: 1850, y: 260, w: 450, h: 40 }
  ];
  var BASE_LEDGES = [
    { x: 176, y: 210, w: 82, h: 12 },
    { x: 330, y: 176, w: 72, h: 12 },
    { x: 632, y: 206, w: 84, h: 12 },
    { x: 796, y: 166, w: 72, h: 12 },
    { x: 1038, y: 208, w: 100, h: 12 },
    { x: 1236, y: 172, w: 82, h: 12 },
    { x: 1492, y: 208, w: 90, h: 12 },
    { x: 1668, y: 164, w: 82, h: 12 },
    { x: 1950, y: 208, w: 92, h: 12 }
  ];
  var BASE_HAZARDS = [
    { x: 392, y: 250, w: 36, h: 10 },
    { x: 700, y: 250, w: 32, h: 10 },
    { x: 1184, y: 250, w: 40, h: 10 },
    { x: 1566, y: 250, w: 32, h: 10 }
  ];
  // Spike traps sit on the ground, away from the existing hazard strips.
  var BASE_SPIKES = [
    { x: 460, y: 260, w: 36, h: 20, offset: 0 },
    { x: 1080, y: 260, w: 36, h: 20, offset: 62 },
    { x: 1930, y: 260, w: 40, h: 20, offset: 124 }
  ];
  // Moving platforms. loop paths return to their first point; other paths
  // travel back and forth. Positions live in the rewound state.
  var BASE_PLATFORMS = [
    { w: 64, h: 10, speed: 60, loop: false, points: [{ x: 496, y: 222 }, { x: 858, y: 222 }] },
    {
      w: 56, h: 10, speed: 48, loop: true,
      points: [{ x: 1334, y: 214 }, { x: 1454, y: 214 }, { x: 1454, y: 250 }, { x: 1334, y: 250 }]
    }
  ];
  var LAPS = 4;
  var LAP_WIDTH = 2300;
  var GROUNDS = [];
  var LEDGES = [];
  var HAZARDS = [];
  var SPIKES = [];
  var PLATFORMS = [];
  var CHECKPOINT_ZONES = [];
  var CHECKPOINTS = [{ x: 24, y: 238 }];
  for (var lap = 0; lap < LAPS; lap++) {
    var dx = lap * LAP_WIDTH;
    BASE_GROUNDS.forEach(function (r) { GROUNDS.push({ x: r.x + dx, y: r.y, w: r.w, h: r.h }); });
    BASE_LEDGES.forEach(function (r) { LEDGES.push({ x: r.x + dx, y: r.y, w: r.w, h: r.h }); });
    BASE_HAZARDS.forEach(function (r) { HAZARDS.push({ x: r.x + dx, y: r.y, w: r.w, h: r.h }); });
    BASE_SPIKES.forEach(function (s) {
      SPIKES.push({
        x: s.x + dx, y: s.y, w: s.w, h: s.h,
        offset: (s.offset + lap * 31) % SPIKE_PERIOD
      });
    });
    BASE_PLATFORMS.forEach(function (p) { PLATFORMS.push(makePlatformDef(p, dx)); });
    [1040, 1424].forEach(function (x) {
      CHECKPOINT_ZONES.push({ x: x + dx, y: 200, w: 34, h: 60 });
      CHECKPOINTS.push({ x: x + dx + 28, y: 238 });
    });
  }
  // Final approach: the last ground starts 230 px after the gate ground, so
  // the runner must ride the loop platform. Hold Rewind to call it back.
  var lastGround = GROUNDS[GROUNDS.length - 1];
  lastGround.x = 8930;
  lastGround.w = 270;
  var lastLedge = LEDGES[LEDGES.length - 1];
  lastLedge.x = 9020;
  PLATFORMS.push(makePlatformDef({
    w: 64, h: 10, speed: 60, loop: true,
    points: [{ x: 8702, y: 222 }, { x: 8860, y: 222 }, { x: 8860, y: 268 }, { x: 8702, y: 268 }]
  }, 0));
  var SOLIDS = GROUNDS.concat(LEDGES);
  var GATE = { x: (LAPS - 1) * LAP_WIDTH + 1780, y: 180, w: 16, h: 80 };
  var REWIND_ZONE = { x: (LAPS - 1) * LAP_WIDTH + 1610, y: 180, w: 140, h: 80 };
  var GOAL = { x: (LAPS - 1) * LAP_WIDTH + 2180, y: 214, w: 30, h: 46 };
  var PUZZLE = { x: 8700, y: 150, w: 230, h: 120 };
  var LEVEL = {
    width: LAPS * LAP_WIDTH,
    height: HEIGHT,
    grounds: GROUNDS,
    ledges: LEDGES,
    solids: SOLIDS,
    hazards: HAZARDS,
    spikes: SPIKES,
    platforms: PLATFORMS,
    checkpoints: CHECKPOINTS,
    checkpointZones: CHECKPOINT_ZONES,
    gate: GATE,
    rewindZone: REWIND_ZONE,
    goal: GOAL,
    puzzle: PUZZLE
  };

  function makePlatformDef(def, dx) {
    var points = def.points.map(function (p) { return { x: p.x + dx, y: p.y }; });
    var lengths = [];
    var total = 0;
    var count = def.loop ? points.length : points.length - 1;
    for (var i = 0; i < count; i++) {
      var a = points[i];
      var b = points[(i + 1) % points.length];
      var len = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
      lengths.push(len);
      total += len;
    }
    return {
      x: points[0].x, y: points[0].y, w: def.w, h: def.h,
      speed: def.speed, loop: !!def.loop,
      points: points, lengths: lengths, total: total
    };
  }

  function platformPosition(def, distance) {
    var at = distance;
    if (def.loop) {
      at = at % def.total;
      if (at < 0) at += def.total;
    } else {
      at = Math.max(0, Math.min(def.total, at));
    }
    for (var i = 0; i < def.lengths.length; i++) {
      var len = def.lengths[i];
      if (at <= len || i === def.lengths.length - 1) {
        var t = len ? at / len : 0;
        var a = def.points[i];
        var b = def.points[(i + 1) % def.points.length];
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      }
      at -= len;
    }
    return { x: def.points[0].x, y: def.points[0].y };
  }

  function createPlatforms() {
    return LEVEL.platforms.map(function (def) {
      return { x: def.points[0].x, y: def.points[0].y, d: 0, dir: 1 };
    });
  }

  function movePlatforms(state) {
    if (!state.platforms) return;
    for (var i = 0; i < state.platforms.length; i++) {
      var p = state.platforms[i];
      var def = LEVEL.platforms[i];
      if (def.loop) {
        p.d += def.speed * STEP;
        if (p.d >= def.total) p.d -= def.total;
      } else {
        var next = p.d + def.speed * STEP * p.dir;
        if (next > def.total) {
          next = def.total - (next - def.total);
          p.dir = -1;
        } else if (next < 0) {
          next = -next;
          p.dir = 1;
        }
        p.d = Math.max(0, Math.min(def.total, next));
      }
      var pos = platformPosition(def, p.d);
      p.x = pos.x;
      p.y = pos.y;
    }
  }

  function platformIndexUnder(state, platforms) {
    var foot = state.y + RUNNER_H;
    for (var i = 0; i < platforms.length; i++) {
      var p = platforms[i];
      var def = LEVEL.platforms[i];
      if (Math.abs(foot - p.y) <= 0.75 && state.x + RUNNER_W > p.x && state.x < p.x + def.w) return i;
    }
    return -1;
  }

  function create() {
    return {
      x: CHECKPOINTS[0].x,
      y: CHECKPOINTS[0].y,
      vx: 0,
      vy: 0,
      onGround: true,
      facing: 1,
      coyote: 0.1,
      jumpBuffer: 0,
      jumpHeld: false,
      checkpoint: 0,
      deaths: 0,
      won: false,
      spikeTick: 0,
      platforms: createPlatforms()
    };
  }

  function cloneState(s) {
    return {
      x: s.x, y: s.y, vx: s.vx, vy: s.vy,
      onGround: s.onGround, facing: s.facing,
      coyote: s.coyote, jumpBuffer: s.jumpBuffer, jumpHeld: s.jumpHeld,
      checkpoint: s.checkpoint, deaths: s.deaths, won: s.won,
      spikeTick: s.spikeTick || 0,
      platforms: (s.platforms || []).map(function (p) {
        return { x: p.x, y: p.y, d: p.d, dir: p.dir };
      })
    };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + RUNNER_W > b.x && a.y < b.y + b.h && a.y + RUNNER_H > b.y;
  }

  function approach(value, target, amount) {
    if (value < target) return Math.min(value + amount, target);
    if (value > target) return Math.max(value - amount, target);
    return target;
  }

  function respawn(state) {
    var p = CHECKPOINTS[state.checkpoint] || CHECKPOINTS[0];
    state.x = p.x;
    state.y = p.y;
    state.vx = 0;
    state.vy = 0;
    state.onGround = false;
    state.coyote = 0;
    state.jumpBuffer = 0;
    state.deaths += 1;
    return state;
  }

  function advanceSpikes(state) {
    state.spikeTick = (state.spikeTick || 0) + 1;
  }

  // Phase and rise fraction for one trap. `rise` is 0 at ground level and 1
  // fully up; only the `up` phase harms the runner.
  function spikeInfo(index, tick) {
    var def = LEVEL.spikes[index];
    if (!def) return null;
    var at = (Math.floor(Number(tick) || 0) + def.offset) % SPIKE_PERIOD;
    if (at < 0) at += SPIKE_PERIOD;
    var t = SPIKE_TIMING;
    var warnAt = t.down;
    var riseAt = warnAt + t.warn;
    var upAt = riseAt + t.rise;
    var retractAt = upAt + t.up;
    if (at < warnAt) return { phase: 'down', rise: 0, at: at };
    if (at < riseAt) return { phase: 'warn', rise: 0, at: at };
    if (at < upAt) return { phase: 'rise', rise: (at - riseAt) / t.rise, at: at };
    if (at < retractAt) return { phase: 'up', rise: 1, at: at };
    return { phase: 'retract', rise: 1 - (at - retractAt) / t.retract, at: at };
  }

  function spikeOverlaps(state, index) {
    var info = spikeInfo(index, state.spikeTick);
    if (!info || info.phase !== 'up') return false;
    var d = LEVEL.spikes[index];
    return overlaps(state, { x: d.x + 2, y: d.y - d.h + 2, w: d.w - 4, h: d.h - 2 });
  }

  // One fixed step. gateOpen is a one-way puzzle latch owned by the UI.
  function step(state, input, gateOpen) {
    var result = { hit: false, checkpoint: false, finished: false };
    if (state.won) return result;
    input = input || {};
    var left = !!input.left;
    var right = !!input.right;
    var jump = !!input.jump;
    var dir = (right ? 1 : 0) - (left ? 1 : 0);
    var wasGrounded = state.onGround;

    advanceSpikes(state);

    // Platforms advance before the runner. A runner standing on one is
    // carried by the same delta, so riding stays exact through a rewind.
    var oldPlatforms = (state.platforms || []).map(function (p) { return { x: p.x, y: p.y }; });
    var riding = wasGrounded ? platformIndexUnder(state, oldPlatforms) : -1;
    movePlatforms(state);
    if (riding >= 0) {
      state.x += state.platforms[riding].x - oldPlatforms[riding].x;
      state.y += state.platforms[riding].y - oldPlatforms[riding].y;
    }

    if (jump && !state.jumpHeld) state.jumpBuffer = 0.12;
    else state.jumpBuffer = Math.max(0, state.jumpBuffer - STEP);
    state.jumpHeld = jump;

    if (wasGrounded) state.coyote = 0.1;
    else state.coyote = Math.max(0, state.coyote - STEP);

    if (dir) {
      state.facing = dir;
      state.vx = approach(state.vx, dir * RUN_SPEED, (wasGrounded ? 900 : 620) * STEP);
    } else {
      state.vx = approach(state.vx, 0, (wasGrounded ? 1100 : 180) * STEP);
    }

    if (state.jumpBuffer > 0 && state.coyote > 0) {
      state.vy = -JUMP_SPEED;
      state.onGround = false;
      state.coyote = 0;
      state.jumpBuffer = 0;
    }

    var gravity = GRAVITY;
    if (!jump && state.vy < 0) gravity *= 1.8;
    state.vy = Math.min(MAX_FALL, state.vy + gravity * STEP);

    var solids = gateOpen ? GROUNDS : GROUNDS.concat([GATE]);
    var i;
    var box;
    state.x += state.vx * STEP;
    if (state.x < 0) { state.x = 0; state.vx = 0; }
    if (state.x > LEVEL.width - RUNNER_W) { state.x = LEVEL.width - RUNNER_W; state.vx = 0; }
    for (i = 0; i < solids.length; i++) {
      box = solids[i];
      if (!overlaps(state, box)) continue;
      if (state.vx > 0) state.x = box.x - RUNNER_W;
      else if (state.vx < 0) state.x = box.x + box.w;
      state.vx = 0;
    }

    var oldY = state.y;
    state.y += state.vy * STEP;
    state.onGround = false;
    for (i = 0; i < solids.length; i++) {
      box = solids[i];
      if (!overlaps(state, box)) continue;
      if (state.vy > 0) {
        state.y = box.y - RUNNER_H;
        state.vy = 0;
        state.onGround = true;
      } else if (state.vy < 0) {
        state.y = box.y + box.h;
        state.vy = 0;
      }
    }
    // Ledges are jump-through: land only while falling from above.
    if (state.vy >= 0) {
      for (i = 0; i < LEDGES.length; i++) {
        box = LEDGES[i];
        if (oldY + RUNNER_H <= box.y + 0.5 && overlaps(state, box)) {
          state.y = box.y - RUNNER_H;
          state.vy = 0;
          state.onGround = true;
          break;
        }
      }
    }
    // Moving platforms are jump-through too, and carry a standing runner.
    if (state.vy >= 0 && state.platforms) {
      for (i = 0; i < state.platforms.length; i++) {
        var plat = state.platforms[i];
        var pdef = LEVEL.platforms[i];
        var pbox = { x: plat.x, y: plat.y, w: pdef.w, h: pdef.h };
        if (oldY + RUNNER_H <= plat.y + 0.5 && overlaps(state, pbox)) {
          state.y = plat.y - RUNNER_H;
          state.vy = 0;
          state.onGround = true;
          break;
        }
      }
    }

    for (i = 0; i < HAZARDS.length; i++) {
      if (overlaps(state, HAZARDS[i])) {
        respawn(state);
        result.hit = true;
        break;
      }
    }
    if (!result.hit) {
      for (i = 0; i < LEVEL.spikes.length; i++) {
        if (spikeOverlaps(state, i)) {
          respawn(state);
          result.hit = true;
          break;
        }
      }
    }
    if (!result.hit && state.y > HEIGHT + 60) {
      respawn(state);
      result.hit = true;
    }

    if (!result.hit && state.checkpoint < CHECKPOINT_ZONES.length) {
      if (overlaps(state, CHECKPOINT_ZONES[state.checkpoint])) {
        state.checkpoint += 1;
        result.checkpoint = true;
      }
    }

    if (!result.hit && gateOpen && overlaps(state, GOAL)) {
      state.won = true;
      result.finished = true;
    }
    return result;
  }

  function inRewindZone(state) {
    return overlaps(state, REWIND_ZONE);
  }

  // Bounded circular history. cursor counts snapshots on the undo side.
  function createHistory(limit) {
    var n = Math.max(2, Math.floor(Number(limit) || 600));
    return { limit: n, slots: new Array(n), start: 0, length: 0, cursor: 0 };
  }

  function record(history, state) {
    history.length = history.cursor;
    if (history.length === history.limit) {
      history.start = (history.start + 1) % history.limit;
      history.length -= 1;
      history.cursor -= 1;
    }
    var at = (history.start + history.length) % history.limit;
    history.slots[at] = cloneState(state);
    history.length += 1;
    history.cursor = history.length;
    return history;
  }

  function rewind(history) {
    if (history.cursor <= 1) return null;
    history.cursor -= 1;
    var at = (history.start + history.cursor - 1) % history.limit;
    return cloneState(history.slots[at]);
  }

  function historyInfo(history) {
    return { limit: history.limit, size: history.length, cursor: history.cursor };
  }

  function normalizeSave(raw) {
    var n = raw && typeof raw === 'object' ? raw.bestMs : NaN;
    if (typeof n !== 'number' || !isFinite(n) || n <= 0 || n > MAX_BEST_MS) return { bestMs: 0 };
    return { bestMs: Math.floor(n) };
  }

  function validTime(ms) {
    return typeof ms === 'number' && isFinite(ms) && ms > 0 && ms <= MAX_BEST_MS;
  }

  function recordBest(save, ms) {
    var current = normalizeSave(save).bestMs;
    if (!validTime(ms)) return { save: { bestMs: current }, improved: false };
    var time = Math.floor(ms);
    if (!current || time < current) return { save: { bestMs: time }, improved: true };
    return { save: { bestMs: current }, improved: false };
  }

  function elapsedMs(ticks) {
    var n = Math.max(0, Math.floor(Number(ticks) || 0));
    return Math.round(n * STEP_MS);
  }

  function formatTime(ms) {
    var n = validTime(ms) ? Math.floor(ms / 100) : 0;
    var tenths = n % 10;
    var seconds = Math.floor(n / 10) % 60;
    var minutes = Math.floor(n / 600);
    return minutes + ':' + (seconds < 10 ? '0' : '') + seconds + '.' + tenths;
  }

  var AppLogic = {
    STEP: STEP,
    STEP_MS: STEP_MS,
    WIDTH: WIDTH,
    HEIGHT: HEIGHT,
    RUNNER_W: RUNNER_W,
    RUNNER_H: RUNNER_H,
    SAVE_KEY: SAVE_KEY,
    LEVEL: LEVEL,
    SPIKE_TIMING: SPIKE_TIMING,
    SPIKE_PERIOD: SPIKE_PERIOD,
    create: create,
    cloneState: cloneState,
    overlaps: overlaps,
    step: step,
    respawn: respawn,
    spikeInfo: spikeInfo,
    spikeOverlaps: spikeOverlaps,
    inRewindZone: inRewindZone,
    createHistory: createHistory,
    record: record,
    rewind: rewind,
    historyInfo: historyInfo,
    normalizeSave: normalizeSave,
    recordBest: recordBest,
    elapsedMs: elapsedMs,
    formatTime: formatTime
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AppLogic;
  else root.AppLogic = AppLogic;
})(typeof window !== 'undefined' ? window : globalThis);