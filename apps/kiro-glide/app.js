// Kiro Glide UI: fixed-step motion, touch and keyboard flaps, one best score
// in localStorage, and no network calls.
(function () {
  'use strict';
  var L = window.AppLogic;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var scoreEl = document.getElementById('score');
  var bestEl = document.getElementById('best');
  var statusEl = document.getElementById('status');
  var startEl = document.getElementById('start');
  var overEl = document.getElementById('over');
  var finalEl = document.getElementById('final');
  var flapBtn = document.getElementById('flap');
  var againBtn = document.getElementById('again');
  var muteBtn = document.getElementById('mute');
  var state = L.create();
  var best = loadBest();
  var paused = false;
  var finished = false;
  var shake = 0;
  var accumulator = 0;
  var last = performance.now();
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var muted = L.loadMute(localStorage);
  var sound = createSound(window, muted);
  var gestureSeen = false;

  function createSound(win, initialMuted) {
    var AC = win.AudioContext || win.webkitAudioContext;
    var ctx = null;
    var master = null;
    var muted = initialMuted === true;
    var unavailable = typeof AC !== 'function';

    function ensure() {
      if (unavailable) return null;
      if (!ctx) {
        try {
          ctx = new AC();
          master = ctx.createGain();
          master.gain.value = muted ? 0 : 1;
          master.connect(ctx.destination);
        } catch (e) {
          unavailable = true;
          return null;
        }
      }
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        try {
          var resuming = ctx.resume();
          if (resuming && resuming.catch) resuming.catch(function () {});
        } catch (e) { /* the next gesture tries again */ }
      }
      return ctx;
    }

    function tone(from, to, duration, type, volume, delay) {
      if (!ctx || ctx.state === 'closed' || muted) return;
      var t = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + duration);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(volume, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    }

    return {
      ensure: ensure,
      setMuted: function (value) {
        muted = value === true;
        if (master && ctx) master.gain.setValueAtTime(muted ? 0 : 1, ctx.currentTime);
      },
      flap: function () {
        if (ctx) tone(320, 620, 0.09, 'triangle', 0.12, 0);
      },
      score: function () {
        if (!ctx) return;
        tone(660, 880, 0.08, 'sine', 0.12, 0);
        tone(880, 1040, 0.1, 'sine', 0.1, 0.07);
      },
      crash: function () {
        if (ctx) tone(180, 45, 0.28, 'sawtooth', 0.16, 0);
      },
      state: function () {
        if (unavailable) return 'unsupported';
        return ctx ? ctx.state : 'idle';
      }
    };
  }

  function loadBest() {
    try { return L.normalizeSave(JSON.parse(localStorage.getItem(L.SAVE_KEY))); }
    catch (e) { return { best: 0 }; }
  }

  function saveBest() {
    try { localStorage.setItem(L.SAVE_KEY, JSON.stringify({ best: best.best })); }
    catch (e) { /* storage blocked: the score still shows */ }
  }

  function announce(text) {
    statusEl.textContent = text;
  }

  function syncHud() {
    scoreEl.textContent = 'Score ' + state.score;
    bestEl.textContent = 'Best ' + best.best;
  }

  function syncMute() {
    muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    muteBtn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
    muteBtn.textContent = muted ? 'Sound off' : 'Sound on';
  }

  function toggleMute() {
    muted = !muted;
    L.saveMute(localStorage, muted);
    sound.setMuted(muted);
    if (!muted) {
      sound.ensure();
      sound.flap();
    }
    syncMute();
    announce(muted ? 'Sound off.' : 'Sound on.');
  }

  function noteGesture() {
    if (gestureSeen) return;
    gestureSeen = true;
    if (!muted) sound.ensure();
  }

  function resetRound(autoStart) {
    state = L.create();
    finished = false;
    shake = 0;
    accumulator = 0;
    overEl.hidden = true;
    if (autoStart) {
      L.flap(state);
      startEl.hidden = true;
      announce('Flap through the gaps.');
    } else {
      startEl.hidden = false;
      announce('Tap to start. Then tap or press Space to flap.');
    }
    syncHud();
    draw();
  }

  function flap() {
    if (paused || state.over) return;
    if (!state.started) {
      startEl.hidden = true;
      announce('Flap through the gaps.');
    }
    L.flap(state);
    sound.flap();
  }

  function finishRound() {
    if (finished) return;
    finished = true;
    sound.crash();
    var was = best.best;
    var result = L.recordBest(best, state.score);
    best = result.save;
    if (result.improved) saveBest();
    finalEl.textContent = 'Score ' + state.score + ' · Best ' + best.best;
    overEl.hidden = false;
    if (!reduceMotion.matches) shake = 7;
    syncHud();
    announce('Round over. Score ' + state.score + '. ' +
      (result.improved ? 'New best!' : 'Best ' + was + '.'));
    againBtn.focus();
  }

  function fixedUpdate() {
    if (paused || state.over) return;
    var result = L.step(state);
    if (result.scored) {
      syncHud();
      sound.score();
    }
    if (result.over) finishRound();
  }

  function frame(now) {
    var delta = Math.min(120, Math.max(0, now - last));
    last = now;
    if (!paused && !state.over) {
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

  function drawGhost(x, y) {
    var r = L.GHOST_R;
    var tilt = Math.max(-0.45, Math.min(0.7, state.vy / 900));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.fillStyle = '#a78bfa';
    ctx.beginPath();
    ctx.ellipse(-r + 1, 2, 6, 4, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f3ff';
    ctx.beginPath();
    ctx.moveTo(-r, 8);
    ctx.lineTo(-r, 0);
    ctx.arc(0, 0, r, Math.PI, 0);
    ctx.lineTo(r, 8);
    ctx.quadraticCurveTo(r - 2, 14, r - 6, 8);
    ctx.quadraticCurveTo(0, 13, -r + 6, 8);
    ctx.quadraticCurveTo(-r + 2, 14, -r, 8);
    ctx.fill();
    ctx.fillStyle = '#241640';
    ctx.beginPath();
    ctx.arc(-4, -2, 1.8, 0, Math.PI * 2);
    ctx.arc(4, -2, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawWall(wall) {
    var rects = L.wallRects(wall);
    ctx.fillStyle = '#5b21b6';
    ctx.fillRect(rects[0].x, 0, rects[0].w, rects[0].h);
    ctx.fillRect(rects[1].x, rects[1].y, rects[1].w, rects[1].h);
    ctx.fillStyle = '#a78bfa';
    ctx.fillRect(wall.x, wall.gapY - 6, L.WALL_W, 6);
    ctx.fillRect(wall.x, wall.gapY + L.GAP_H, L.WALL_W, 6);
    ctx.fillStyle = '#7c3aed';
    for (var y = 12; y < wall.gapY - 8; y += 22) ctx.fillRect(wall.x + 8, y, L.WALL_W - 16, 3);
    for (y = wall.gapY + L.GAP_H + 18; y < L.HEIGHT - L.GROUND_H; y += 22) {
      ctx.fillRect(wall.x + 8, y, L.WALL_W - 16, 3);
    }
  }

  function draw() {
    ctx.save();
    if (shake > 0 && !reduceMotion.matches) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      shake = Math.max(0, shake - 0.6);
    }
    ctx.fillStyle = '#121018';
    ctx.fillRect(0, 0, L.WIDTH, L.HEIGHT);
    ctx.fillStyle = '#241640';
    for (var i = 0; i < 18; i++) {
      var sx = (i * 83) % L.WIDTH;
      var sy = (i * 47) % (L.HEIGHT - L.GROUND_H);
      ctx.fillRect(sx, sy, 2, 2);
    }
    for (i = 0; i < state.walls.length; i++) drawWall(state.walls[i]);
    ctx.fillStyle = '#1b1430';
    ctx.fillRect(0, L.HEIGHT - L.GROUND_H, L.WIDTH, L.GROUND_H);
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(0, L.HEIGHT - L.GROUND_H, L.WIDTH, 3);
    drawGhost(L.GHOST_X, state.y);
    ctx.restore();

    canvas.setAttribute('data-score', String(state.score));
    canvas.setAttribute('data-y', state.y.toFixed(1));
    canvas.setAttribute('data-started', state.started ? 'yes' : 'no');
    canvas.setAttribute('data-over', state.over ? 'yes' : 'no');
    canvas.setAttribute('data-paused', paused ? 'yes' : 'no');
  }

  function isButton(target) {
    return !!(target && target.closest && target.closest('button'));
  }

  flapBtn.addEventListener('click', flap);
  muteBtn.addEventListener('click', toggleMute);
  document.addEventListener('pointerdown', noteGesture, true);
  document.addEventListener('keydown', noteGesture, true);
  againBtn.addEventListener('click', function () {
    resetRound(true);
    canvas.focus();
  });
  canvas.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    flap();
  });
  window.addEventListener('keydown', function (e) {
    if (e.code !== 'Space' || isButton(e.target)) return;
    e.preventDefault();
    if (!e.repeat) flap();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      paused = true;
      accumulator = 0;
      announce('Paused while this tab is hidden.');
    } else {
      paused = false;
      last = performance.now();
      accumulator = 0;
      announce(state.started && !state.over ? 'Tap or press Space to keep going.' : 'Tap to start. Then tap or press Space to flap.');
    }
  });
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', draw);

  window.KiroGlide = {
    getState: function () {
      return {
        y: state.y,
        vy: state.vy,
        score: state.score,
        started: state.started,
        over: state.over,
        walls: state.walls.map(function (w) { return { x: w.x, gapY: w.gapY, passed: w.passed }; })
      };
    },
    getBest: function () { return { best: best.best }; },
    isPaused: function () { return paused; },
    audioState: function () { return sound.state(); },
    isMuted: function () { return muted; },
    flap: flap,
    reset: function () { resetRound(false); }
  };

  syncMute();
  resetRound(false);
  requestAnimationFrame(frame);
})();