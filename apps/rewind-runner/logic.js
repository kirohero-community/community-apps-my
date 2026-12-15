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
  var LAPS = 4;
  var LAP_WIDTH = 2300;
  var GROUNDS = [];
  var LEDGES = [];
  var HAZARDS = [];
  var CHECKPOINT_ZONES = [];
  var CHECKPOINTS = [{ x: 24, y: 238 }];
  for (var lap = 0; lap < LAPS; lap++) {
    var dx = lap * LAP_WIDTH;
    BASE_GROUNDS.forEach(function (r) { GROUNDS.push({ x: r.x + dx, y: r.y, w: r.w, h: r.h }); });
    BASE_LEDGES.forEach(function (r) { LEDGES.push({ x: r.x + dx, y: r.y, w: r.w, h: r.h }); });
    BASE_HAZARDS.forEach(function (r) { HAZARDS.push({ x: r.x + dx, y: r.y, w: r.w, h: r.h }); });
    [1040, 1424].forEach(function (x) {
      CHECKPOINT_ZONES.push({ x: x + dx, y: 200, w: 34, h: 60 });
      CHECKPOINTS.push({ x: x + dx + 28, y: 238 });
    });
  }
  var SOLIDS = GROUNDS.concat(LEDGES);
  var GATE = { x: (LAPS - 1) * LAP_WIDTH + 1780, y: 180, w: 16, h: 80 };
  var REWIND_ZONE = { x: (LAPS - 1) * LAP_WIDTH + 1610, y: 180, w: 140, h: 80 };
  var GOAL = { x: (LAPS - 1) * LAP_WIDTH + 2180, y: 214, w: 30, h: 46 };
  var LEVEL = {
    width: LAPS * LAP_WIDTH,
    height: HEIGHT,
    grounds: GROUNDS,
    ledges: LEDGES,
    solids: SOLIDS,
    hazards: HAZARDS,
    checkpoints: CHECKPOINTS,
    checkpointZones: CHECKPOINT_ZONES,
    gate: GATE,
    rewindZone: REWIND_ZONE,
    goal: GOAL
  };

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
      won: false
    };
  }

  function cloneState(s) {
    return {
      x: s.x, y: s.y, vx: s.vx, vy: s.vy,
      onGround: s.onGround, facing: s.facing,
      coyote: s.coyote, jumpBuffer: s.jumpBuffer, jumpHeld: s.jumpHeld,
      checkpoint: s.checkpoint, deaths: s.deaths, won: s.won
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

    for (i = 0; i < HAZARDS.length; i++) {
      if (overlaps(state, HAZARDS[i])) {
        respawn(state);
        result.hit = true;
        break;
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
    create: create,
    cloneState: cloneState,
    overlaps: overlaps,
    step: step,
    respawn: respawn,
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