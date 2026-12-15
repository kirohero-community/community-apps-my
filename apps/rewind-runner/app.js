// Rewind Runner UI: fixed-step motion, touch and keyboard controls, one
// best time in localStorage, and no network calls.
(function () {
  'use strict';
  var L = window.AppLogic;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var timeEl = document.getElementById('time');
  var bestEl = document.getElementById('best');
  var gateEl = document.getElementById('gate-state');
  var progressEl = document.getElementById('progress');
  var statusEl = document.getElementById('status');
  var resetBtn = document.getElementById('reset');
  var buttons = {
    left: document.getElementById('left'),
    right: document.getElementById('right'),
    jump: document.getElementById('jump'),
    rewind: document.getElementById('rewind')
  };
  var state = L.create();
  var history = L.createHistory(600);
  var best = loadBest();
  var keys = { left: false, right: false, jump: false, rewind: false };
  var heldButtons = { left: false, right: false, jump: false, rewind: false };
  var pointerActions = new Map();
  var tapUntil = { left: 0, right: 0, jump: 0, rewind: 0 };
  var input = { left: false, right: false, jump: false, rewind: false };
  var gateOpen = false;
  var started = false;
  var paused = false;
  var runMs = 0;
  var accumulator = 0;
  var last = performance.now();
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  L.record(history, state);

  function loadBest() {
    try { return L.normalizeSave(JSON.parse(localStorage.getItem(L.SAVE_KEY))); }
    catch (e) { return { bestMs: 0 }; }
  }

  function saveBest() {
    try { localStorage.setItem(L.SAVE_KEY, JSON.stringify({ bestMs: best.bestMs })); }
    catch (e) { /* storage blocked: the result still shows */ }
  }

  function announce(text) {
    statusEl.textContent = text;
  }

  function clearInputs() {
    keys.left = keys.right = keys.jump = keys.rewind = false;
    heldButtons.left = heldButtons.right = heldButtons.jump = heldButtons.rewind = false;
    pointerActions.clear();
    tapUntil.left = tapUntil.right = tapUntil.jump = tapUntil.rewind = 0;
    syncInput();
  }

  function syncInput() {
    var now = performance.now();
    input.left = keys.left || heldButtons.left || now < tapUntil.left;
    input.right = keys.right || heldButtons.right || now < tapUntil.right;
    input.jump = keys.jump || heldButtons.jump || now < tapUntil.jump;
    input.rewind = keys.rewind || heldButtons.rewind || now < tapUntil.rewind;
  }

  function pulse(action, ms) {
    tapUntil[action] = performance.now() + ms;
    syncInput();
  }

  function reset(autoStart) {
    state = L.create();
    history = L.createHistory(600);
    L.record(history, state);
    gateOpen = false;
    runMs = 0;
    accumulator = 0;
    started = !!autoStart;
    clearInputs();
    announce(started ? 'Run started. Reach the beacon.' : 'Run right. At the gate, hold Rewind, then release and go through.');
    draw();
  }

  function finish() {
    var was = best.bestMs;
    var result = L.recordBest(best, runMs);
    best = result.save;
    if (result.improved) saveBest();
    if (result.improved) {
      announce('Finished in ' + L.formatTime(runMs) + '. New best time!');
    } else {
      announce('Finished in ' + L.formatTime(runMs) + '. Best ' + L.formatTime(was) + '.');
    }
  }

  function fixedUpdate() {
    if (paused || state.won) return;
    syncInput();
    if (!started) {
      if (!(input.left || input.right || input.jump)) return;
      started = true;
      runMs = 0;
      announce('Run started. Reach the beacon.');
    }

    runMs += L.STEP_MS;
    if (input.rewind) {
      var previous = L.rewind(history);
      if (previous) state = previous;
      if (!gateOpen && L.inRewindZone(state)) {
        gateOpen = true;
        announce('The gate is open. Release Rewind and run through.');
      }
      return;
    }

    var result = L.step(state, input, gateOpen);
    if (result.hit) announce('Back to the last checkpoint. Try that jump again.');
    else if (result.checkpoint) announce('Checkpoint reached.');
    if (result.finished) finish();
    L.record(history, state);
  }

  function frame(now) {
    var delta = Math.min(120, Math.max(0, now - last));
    last = now;
    if (!paused && !state.won) {
      accumulator += delta;
      var loops = 0;
      while (accumulator >= L.STEP_MS && loops < 8) {
        fixedUpdate();
        accumulator -= L.STEP_MS;
        loops += 1;
      }
      if (loops === 8) accumulator = 0;
    }
    draw();
    requestAnimationFrame(frame);
  }

  function color(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function draw() {
    var w = canvas.width;
    var h = canvas.height;
    var cam = Math.max(0, Math.min(L.LEVEL.width - w, state.x + L.RUNNER_W / 2 - w * 0.42));
    var bg = color('--bg');
    var fg = color('--fg');
    var muted = color('--muted');
    var card = color('--card-2');
    var pencil = color('--pencil');
    var spot = color('--spot');
    var ok = color('--ok');
    var danger = color('--danger');

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Quiet hills give the course depth without outside art.
    ctx.fillStyle = card;
    var offset = -((cam * 0.18) % 240);
    for (var hx = offset - 240; hx < w + 240; hx += 240) {
      ctx.beginPath();
      ctx.moveTo(hx, 260);
      ctx.lineTo(hx + 120, 100);
      ctx.lineTo(hx + 240, 260);
      ctx.closePath();
      ctx.fill();
    }

    L.LEVEL.solids.forEach(function (r) {
      ctx.fillStyle = card;
      ctx.fillRect(Math.round(r.x - cam), r.y, r.w, r.h);
      ctx.fillStyle = fg;
      ctx.fillRect(Math.round(r.x - cam), r.y, r.w, 2);
    });

    // Moving platforms: blue decks with a pale stripe. Their positions come
    // from the rewound state, so Rewind carries them back exactly.
    state.platforms.forEach(function (p, i) {
      var def = L.LEVEL.platforms[i];
      var px = Math.round(p.x - cam);
      var py = Math.round(p.y);
      ctx.fillStyle = pencil;
      ctx.fillRect(px, py, def.w, def.h);
      ctx.fillStyle = bg;
      ctx.fillRect(px + 4, py + 3, def.w - 8, 2);
      ctx.fillStyle = pencil;
      ctx.fillRect(px + 4, py + def.h - 3, def.w - 8, 2);
    });

    // The last gap needs the loop platform. Rewind brings it back.
    var puzzle = L.LEVEL.puzzle;
    ctx.fillStyle = muted;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('REWIND CALLS IT BACK', puzzle.x + puzzle.w / 2 - cam, puzzle.y);

    // Rewind zone: hold Rewind here to open the gate.
    var zone = L.LEVEL.rewindZone;
    ctx.strokeStyle = pencil;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.strokeRect(Math.round(zone.x - cam), zone.y, zone.w, zone.h);
    ctx.setLineDash([]);
    ctx.fillStyle = pencil;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('REWIND ZONE', zone.x - cam + zone.w / 2, zone.y - 8);

    L.LEVEL.hazards.forEach(function (r) {
      ctx.fillStyle = danger;
      var x = r.x - cam;
      for (var i = 0; i < r.w; i += 12) {
        ctx.beginPath();
        ctx.moveTo(x + i, r.y + r.h);
        ctx.lineTo(x + i + 6, r.y);
        ctx.lineTo(x + i + 12, r.y + r.h);
        ctx.closePath();
        ctx.fill();
      }
    });

    // Spike traps: a glint warns before the rise. Reduced motion keeps the
    // glint and skips the wobble; only the fully up phase is harmful.
    L.LEVEL.spikes.forEach(function (s, i) {
      var x = s.x - cam;
      if (x + s.w < 0 || x > w) return;
      var info = L.spikeInfo(i, state.spikeTick);
      var base = s.y;
      var wobble = info.phase === 'warn' && !reduceMotion.matches
        ? Math.sin(info.at * 1.7) * 1.5
        : 0;
      if (info.phase === 'warn') {
        ctx.fillStyle = spot;
        ctx.fillRect(Math.round(x + wobble), base - 3, s.w, 3);
        var gx = Math.round(x + wobble + s.w / 2);
        ctx.fillRect(gx - 1, base - 12, 2, 8);
        ctx.fillRect(gx - 4, base - 9, 8, 2);
        return;
      }
      var h = Math.round(s.h * info.rise);
      if (h <= 0) return;
      var teeth = Math.max(1, Math.round(s.w / 12));
      var tw = s.w / teeth;
      ctx.fillStyle = danger;
      ctx.beginPath();
      for (var tooth = 0; tooth < teeth; tooth++) {
        var tx = x + tooth * tw;
        ctx.moveTo(tx, base);
        ctx.lineTo(tx + tw / 2, base - h);
        ctx.lineTo(tx + tw, base);
      }
      ctx.closePath();
      ctx.fill();
    });

    L.LEVEL.checkpointZones.forEach(function (r, i) {
      var x = r.x - cam;
      ctx.strokeStyle = i < state.checkpoint ? ok : muted;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, 260);
      ctx.lineTo(x, 210);
      ctx.stroke();
      ctx.fillStyle = i < state.checkpoint ? ok : muted;
      ctx.beginPath();
      ctx.moveTo(x, 210);
      ctx.lineTo(x + 20, 217);
      ctx.lineTo(x, 224);
      ctx.closePath();
      ctx.fill();
    });

    var gate = L.LEVEL.gate;
    var gx = gate.x - cam;
    if (!gateOpen) {
      ctx.fillStyle = pencil;
      ctx.fillRect(gx, gate.y, gate.w, gate.h);
      ctx.fillStyle = bg;
      for (var gy = gate.y + 8; gy < gate.y + gate.h; gy += 16) ctx.fillRect(gx + 3, gy, gate.w - 6, 3);
    } else {
      ctx.strokeStyle = pencil;
      ctx.lineWidth = 2;
      ctx.strokeRect(gx, gate.y, gate.w, gate.h);
      ctx.fillStyle = pencil;
      ctx.font = '10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OPEN', gx + gate.w / 2, gate.y - 8);
    }

    var goal = L.LEVEL.goal;
    var goalX = goal.x - cam;
    ctx.fillStyle = ok;
    ctx.fillRect(goalX + 13, goal.y, 4, goal.h);
    ctx.beginPath();
    ctx.moveTo(goalX + 17, goal.y);
    ctx.lineTo(goalX + 46, goal.y + 10);
    ctx.lineTo(goalX + 17, goal.y + 22);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(goalX + 15, goal.y - 4, 7, 0, Math.PI * 2);
    ctx.fill();

    if (input.rewind && !reduceMotion.matches && history.cursor > 1) {
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = pencil;
      for (var e = 1; e <= 3; e++) {
        var at = (history.start + Math.max(0, history.cursor - 1 - e * 8)) % history.limit;
        var old = history.slots[at];
        if (old) ctx.fillRect(Math.round(old.x - cam), Math.round(old.y), L.RUNNER_W, L.RUNNER_H);
      }
      ctx.globalAlpha = 1;
    }

    var rx = Math.round(state.x - cam);
    var ry = Math.round(state.y);
    ctx.fillStyle = spot;
    ctx.fillRect(rx, ry, L.RUNNER_W, L.RUNNER_H);
    ctx.fillStyle = bg;
    var eyeX = state.facing > 0 ? rx + 9 : rx + 3;
    ctx.fillRect(eyeX, ry + 5, 2, 2);
    ctx.fillStyle = fg;
    ctx.fillRect(rx + 2, ry + L.RUNNER_H - 3, 4, 3);
    ctx.fillRect(rx + L.RUNNER_W - 6, ry + L.RUNNER_H - 3, 4, 3);

    timeEl.textContent = L.formatTime(runMs);
    bestEl.textContent = best.bestMs ? 'Best ' + L.formatTime(best.bestMs) : 'Best —';
    gateEl.textContent = gateOpen ? 'Gate open' : 'Gate closed';
    progressEl.max = L.LEVEL.goal.x;
    progressEl.value = Math.min(L.LEVEL.goal.x, Math.max(0, state.x));
    buttons.rewind.setAttribute('aria-pressed', String(input.rewind));
    canvas.setAttribute('data-x', state.x.toFixed(1));
    canvas.setAttribute('data-gate', gateOpen ? 'open' : 'closed');
    canvas.setAttribute('data-started', started ? 'yes' : 'no');
    canvas.setAttribute('data-paused', paused ? 'yes' : 'no');
  }

  function keyAction(code) {
    if (code === 'ArrowLeft' || code === 'KeyA') return 'left';
    if (code === 'ArrowRight' || code === 'KeyD') return 'right';
    if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') return 'jump';
    if (code === 'KeyR' || code === 'ShiftLeft' || code === 'ShiftRight') return 'rewind';
    return null;
  }

  function isButton(target) {
    return !!(target && target.closest && target.closest('button'));
  }

  window.addEventListener('keydown', function (e) {
    var action = keyAction(e.code);
    if (!action) return;
    if (isButton(e.target) && (e.code === 'Space' || e.code === 'Enter')) return;
    e.preventDefault();
    keys[action] = true;
    syncInput();
  });
  window.addEventListener('keyup', function (e) {
    var action = keyAction(e.code);
    if (!action) return;
    if (isButton(e.target) && (e.code === 'Space' || e.code === 'Enter')) return;
    e.preventDefault();
    keys[action] = false;
    syncInput();
  });
  window.addEventListener('blur', clearInputs);

  Object.keys(buttons).forEach(function (action) {
    var b = buttons[action];
    b.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      e.preventDefault();
      pointerActions.set(e.pointerId, action);
      heldButtons[action] = true;
      try { b.setPointerCapture(e.pointerId); } catch (err) { /* older browser */ }
      syncInput();
    });
    function release(e) {
      var had = pointerActions.get(e.pointerId);
      if (!had) return;
      pointerActions.delete(e.pointerId);
      heldButtons[had] = false;
      for (var entry of pointerActions.values()) {
        if (entry === had) {
          heldButtons[had] = true;
          break;
        }
      }
      syncInput();
    }
    b.addEventListener('pointerup', release);
    b.addEventListener('pointercancel', release);
    b.addEventListener('lostpointercapture', release);
    b.addEventListener('click', function (e) {
      e.preventDefault();
      pulse(action, action === 'rewind' ? 350 : 140);
    });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    b.addEventListener('keydown', function (e) {
      if (e.code !== 'Space' && e.code !== 'Enter') return;
      e.preventDefault();
      e.stopPropagation();
      heldButtons[action] = true;
      syncInput();
    });
    b.addEventListener('keyup', function (e) {
      if (e.code !== 'Space' && e.code !== 'Enter') return;
      e.preventDefault();
      e.stopPropagation();
      heldButtons[action] = false;
      syncInput();
    });
    b.addEventListener('blur', function () {
      heldButtons[action] = false;
      syncInput();
    });
  });

  resetBtn.addEventListener('click', function () { reset(true); });
  document.addEventListener('ca:exit', clearInputs);
  window.addEventListener('pagehide', clearInputs);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      paused = true;
      clearInputs();
      accumulator = 0;
      announce('Paused while this tab is hidden.');
    } else {
      paused = false;
      last = performance.now();
      accumulator = 0;
      announce('Go when ready.');
    }
  });
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', draw);

  window.RewindRunner = {
    getState: function () { return L.cloneState(state); },
    getPlatforms: function () {
      return state.platforms.map(function (p) { return { x: p.x, y: p.y }; });
    },
    getRunMs: function () { return Math.floor(runMs); },
    getBest: function () { return { bestMs: best.bestMs }; },
    isGateOpen: function () { return gateOpen; },
    isPaused: function () { return paused; },
    getSpikeClock: function () { return state.spikeTick; },
    getSpikes: function () {
      return L.LEVEL.spikes.map(function (s, i) {
        var info = L.spikeInfo(i, state.spikeTick);
        var warning = info.phase === 'warn';
        return {
          x: s.x,
          y: s.y,
          w: s.w,
          h: s.h,
          tick: state.spikeTick,
          phase: info.phase,
          height: Math.round(s.h * info.rise * 100) / 100,
          harm: info.phase === 'up',
          glint: warning,
          wobble: warning && !reduceMotion.matches ? Math.sin(info.at * 1.7) * 1.5 : 0
        };
      });
    },
    historyInfo: function () { return L.historyInfo(history); }
  };

  reset(false);
  requestAnimationFrame(frame);
})();