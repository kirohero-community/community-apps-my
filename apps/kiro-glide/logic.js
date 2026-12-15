// Kiro Glide rules, with no DOM so node --test can load this file.
// Motion uses a fixed 1/60 s step. Walls scroll left; a gap fully past the
// ghost scores one. A wall hit or the ground ends the round.
(function (root) {
  'use strict';

  var STEP = 1 / 60;
  var STEP_MS = 1000 / 60;
  var WIDTH = 360;
  var HEIGHT = 540;
  var GROUND_H = 52;
  var GHOST_X = 84;
  var GHOST_R = 12;
  var GRAVITY = 1400;
  var FLAP_VY = -420;
  var MAX_FALL = 720;
  var WALL_W = 62;
  var GAP_H = 150;
  var SPACING = 205;
  var SCROLL = 125;
  var FIRST_X = WIDTH + 70;
  var GAP_MIN = 64;
  var GAP_MAX = HEIGHT - GROUND_H - GAP_H - 64;
  var SAVE_KEY = 'ca.kiro-glide.v1';
  var MUTE_KEY = 'ca.kiro-glide.muted.v1';
  var MAX_BEST = 999999;

  function create() {
    return {
      y: HEIGHT * 0.42,
      vy: 0,
      walls: [],
      score: 0,
      started: false,
      over: false,
      seed: 1
    };
  }

  function start(state) {
    if (!state.over) state.started = true;
    return state;
  }

  function flap(state) {
    if (state.over) return state;
    state.started = true;
    state.vy = FLAP_VY;
    return state;
  }

  // Small deterministic generator so tests can repeat a round.
  function random(state) {
    state.seed = (state.seed * 1664525 + 1013904223) >>> 0;
    return state.seed / 4294967296;
  }

  function addWall(state, x) {
    var gapY = Math.round(GAP_MIN + random(state) * (GAP_MAX - GAP_MIN));
    state.walls.push({ x: x, gapY: gapY, passed: false });
  }

  function wallRects(wall) {
    return [
      { x: wall.x, y: 0, w: WALL_W, h: wall.gapY },
      { x: wall.x, y: wall.gapY + GAP_H, w: WALL_W, h: HEIGHT - GROUND_H - wall.gapY - GAP_H }
    ];
  }

  function circleHitsRect(cx, cy, radius, rect) {
    var nx = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    var ny = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    var dx = cx - nx;
    var dy = cy - ny;
    return dx * dx + dy * dy < radius * radius;
  }

  function hitsWall(state) {
    for (var i = 0; i < state.walls.length; i++) {
      var rects = wallRects(state.walls[i]);
      if (circleHitsRect(GHOST_X, state.y, GHOST_R, rects[0]) ||
          circleHitsRect(GHOST_X, state.y, GHOST_R, rects[1])) return true;
    }
    return false;
  }

  function hitsGround(state) {
    return state.y + GHOST_R >= HEIGHT - GROUND_H;
  }

  // One fixed step. Returns what happened on this step.
  function step(state) {
    var result = { scored: false, over: false };
    if (state.over || !state.started) return result;

    state.vy = Math.min(MAX_FALL, state.vy + GRAVITY * STEP);
    state.y += state.vy * STEP;
    if (state.y < GHOST_R) {
      state.y = GHOST_R;
      if (state.vy < 0) state.vy = 0;
    }

    for (var i = 0; i < state.walls.length; i++) state.walls[i].x -= SCROLL * STEP;
    if (!state.walls.length) {
      addWall(state, FIRST_X);
    } else {
      var last = state.walls[state.walls.length - 1];
      if (last.x <= WIDTH - SPACING) addWall(state, last.x + SPACING);
    }
    while (state.walls.length && state.walls[0].x + WALL_W < -20) state.walls.shift();

    if (hitsWall(state) || hitsGround(state)) {
      state.over = true;
      result.over = true;
      return result;
    }

    for (i = 0; i < state.walls.length; i++) {
      var wall = state.walls[i];
      if (!wall.passed && wall.x + WALL_W < GHOST_X) {
        wall.passed = true;
        state.score += 1;
        result.scored = true;
      }
    }
    return result;
  }

  // Saved data is untrusted: only a whole score from 0 to MAX_BEST survives.
  function normalizeSave(raw) {
    var n = raw && typeof raw === 'object' ? raw.best : raw;
    if (typeof n !== 'number' || !isFinite(n) || n < 0) return { best: 0 };
    return { best: Math.min(MAX_BEST, Math.floor(n)) };
  }

  // The mute choice is stored as JSON true or false. Bad storage reads fall
  // back to sound on, so a broken value never silences the app.
  function normalizeMute(raw) {
    return raw === true;
  }

  function loadMute(storage) {
    try {
      var raw = storage.getItem(MUTE_KEY);
      return raw === null ? false : normalizeMute(JSON.parse(raw));
    } catch (e) {
      return false;
    }
  }

  function saveMute(storage, muted) {
    try {
      storage.setItem(MUTE_KEY, JSON.stringify(muted === true));
      return true;
    } catch (e) {
      return false;
    }
  }

  function recordBest(save, score) {
    var current = normalizeSave(save).best;
    var n = typeof score === 'number' && isFinite(score) && score > 0 ? Math.floor(score) : 0;
    if (n > current) return { save: { best: n }, improved: true };
    return { save: { best: current }, improved: false };
  }

  var AppLogic = {
    STEP: STEP,
    STEP_MS: STEP_MS,
    WIDTH: WIDTH,
    HEIGHT: HEIGHT,
    GROUND_H: GROUND_H,
    GHOST_X: GHOST_X,
    GHOST_R: GHOST_R,
    GRAVITY: GRAVITY,
    FLAP_VY: FLAP_VY,
    WALL_W: WALL_W,
    GAP_H: GAP_H,
    SPACING: SPACING,
    SAVE_KEY: SAVE_KEY,
    MUTE_KEY: MUTE_KEY,
    create: create,
    start: start,
    flap: flap,
    addWall: addWall,
    wallRects: wallRects,
    circleHitsRect: circleHitsRect,
    hitsWall: hitsWall,
    hitsGround: hitsGround,
    step: step,
    normalizeSave: normalizeSave,
    recordBest: recordBest,
    normalizeMute: normalizeMute,
    loadMute: loadMute,
    saveMute: saveMute
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AppLogic;
  else root.AppLogic = AppLogic;
})(typeof window !== 'undefined' ? window : globalThis);