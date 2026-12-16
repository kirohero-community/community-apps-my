// Kiro Haunted House: a small offline isometric build space.
(function () {
  'use strict';

  var KEY = 'ca.kiro-haunted-house.v1';
  var L = window.AppLogic;
  var A = window.HauntedArt;
  var DESIGN_W = 576;
  var DESIGN_H = 372;
  var ORIGIN = { x: 288, y: 100 };

  var canvas = document.getElementById('floor');
  var ctx = canvas.getContext('2d');
  var stage = document.getElementById('stage');
  var propsEl = document.getElementById('props');
  var statusEl = document.getElementById('status');
  var rotateBtn = document.getElementById('rotate');
  var removeBtn = document.getElementById('remove');
  var randomBtn = document.getElementById('random');
  var clearBtn = document.getElementById('clear');

  var state = load();
  var selected = -1;
  var armed = null;
  var drag = null;

  function load() {
    try {
      return L.normalize(JSON.parse(localStorage.getItem(KEY)));
    } catch (e) {
      return L.create();
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ props: state.props, seed: state.seed }));
    } catch (e) { /* storage blocked: keep building */ }
  }

  function typeName(id) {
    for (var i = 0; i < L.TYPES.length; i++) {
      if (L.TYPES[i].id === id) return L.TYPES[i].name;
    }
    return id;
  }

  function say(text) {
    statusEl.textContent = text;
  }

  function tilePath(x, y) {
    var top = L.tileToScreen(x, y, ORIGIN);
    return [
      { x: top.x, y: top.y },
      { x: top.x + L.TILE_W / 2, y: top.y + L.TILE_H / 2 },
      { x: top.x, y: top.y + L.TILE_H },
      { x: top.x - L.TILE_W / 2, y: top.y + L.TILE_H / 2 }
    ];
  }

  function drawTile(points, fill, stroke, width) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (var i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function draw() {
    ctx.setTransform(canvas.width / DESIGN_W, 0, 0, canvas.height / DESIGN_H, 0, 0);
    ctx.clearRect(0, 0, DESIGN_W, DESIGN_H);
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var colors = dark
      ? { a: '#34463e', b: '#304039', edge: '#52645a', pick: '#e6c46a' }
      : { a: '#b9cba8', b: '#b1c3a1', edge: '#8da27d', pick: '#8a5a00' };

    for (var sum = 0; sum <= (L.COLS - 1) + (L.ROWS - 1); sum++) {
      for (var x = 0; x < L.COLS; x++) {
        var y = sum - x;
        if (y < 0 || y >= L.ROWS) continue;
        drawTile(tilePath(x, y), (x + y) % 2 ? colors.a : colors.b, colors.edge, 1);
      }
    }

    if (selected >= 0 && state.props[selected]) {
      var chosen = state.props[selected];
      drawTile(tilePath(chosen.x, chosen.y), dark ? 'rgba(230,196,106,.22)' : 'rgba(255,244,180,.42)', colors.pick, 3);
    }

    var order = L.drawOrder(state.props);
    for (var i = 0; i < order.length; i++) {
      var p = state.props[order[i]];
      var c = L.tileCenter(p.x, p.y, ORIGIN);
      A.draw(ctx, p, { x: c.x, y: c.y, s: 1 });
    }

    if (selected >= 0 && state.props[selected]) {
      var s = state.props[selected];
      var sc = L.tileCenter(s.x, s.y, ORIGIN);
      ctx.beginPath();
      ctx.arc(sc.x, sc.y - 28, 35, 0, Math.PI * 2);
      ctx.strokeStyle = colors.pick;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    canvas.setAttribute('data-props', String(state.props.length));
    canvas.setAttribute('data-seed', String(state.seed));
    canvas.setAttribute('data-selected', selected >= 0 && state.props[selected] ? state.props[selected].type : '');
    canvas.setAttribute('data-rot', selected >= 0 && state.props[selected] ? String(state.props[selected].rot) : '');
    updateButtons();
  }

  function fit() {
    var cssW = Math.max(1, stage.clientWidth);
    var cssH = Math.round(cssW * DESIGN_H / DESIGN_W);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.height = cssH + 'px';
    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
    draw();
  }

  function updateButtons() {
    var has = selected >= 0 && !!state.props[selected];
    rotateBtn.disabled = !has;
    removeBtn.disabled = !has;
    var buttons = propsEl.querySelectorAll('button[data-type]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', buttons[i].getAttribute('data-type') === armed ? 'true' : 'false');
    }
  }

  function select(index) {
    selected = index;
    if (index >= 0 && state.props[index]) {
      say(typeName(state.props[index].type) + ' selected. Drag to move, or use Rotate and Remove.');
    }
    draw();
  }

  function pointFrom(event) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - r.left) * DESIGN_W / r.width,
      y: (event.clientY - r.top) * DESIGN_H / r.height
    };
  }

  function tileAt(point) {
    var t = L.screenToTile(point.x, point.y, ORIGIN);
    if (t.x < 0 || t.x >= L.COLS || t.y < 0 || t.y >= L.ROWS) return null;
    return t;
  }

  function propAt(point) {
    var order = L.drawOrder(state.props);
    for (var i = order.length - 1; i >= 0; i--) {
      var index = order[i];
      var p = state.props[index];
      var c = L.tileCenter(p.x, p.y, ORIGIN);
      if (point.x >= c.x - 34 && point.x <= c.x + 34 && point.y >= c.y - 96 && point.y <= c.y + 18) return index;
    }
    return -1;
  }

  function addAt(tile) {
    if (!armed) {
      selected = -1;
      draw();
      return;
    }
    var index = L.place(state, armed, tile.x, tile.y, 0);
    if (index === -1) {
      say('That tile is taken. Pick another tile.');
      draw();
      return;
    }
    selected = index;
    save();
    say(typeName(armed) + ' placed. Tap another tile to add more, or drag it to move.');
    draw();
  }

  function makePalette() {
    L.TYPES.forEach(function (t) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'prop';
      button.setAttribute('data-type', t.id);
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', 'Place ' + t.name);
      var thumb = document.createElement('canvas');
      thumb.width = 56;
      thumb.height = 56;
      thumb.setAttribute('aria-hidden', 'true');
      var tctx = thumb.getContext('2d');
      A.draw(tctx, { type: t.id, rot: 0 }, { x: 28, y: 43, s: 0.42 });
      var label = document.createElement('span');
      label.textContent = t.name;
      button.appendChild(thumb);
      button.appendChild(label);
      button.addEventListener('click', function () {
        armed = armed === t.id ? null : t.id;
        selected = -1;
        say(armed ? t.name + ' ready. Tap a tile on the floor.' : 'Prop choice cleared. Tap a prop on the floor to move it.');
        draw();
      });
      propsEl.appendChild(button);
    });
  }

  canvas.addEventListener('pointerdown', function (event) {
    if (event.button !== undefined && event.button !== 0) return;
    canvas.focus();
    var point = pointFrom(event);
    var hit = propAt(point);
    var tile = tileAt(point);
    // With a prop armed, an empty tile is a place target even when a tall
    // neighbour's picture hangs over it. Tapping an occupied tile still
    // selects that prop so it can be dragged.
    if (armed && tile && L.indexOf(state, tile.x, tile.y) === -1) {
      addAt(tile);
    } else if (hit !== -1) {
      selected = hit;
      drag = { index: hit, moved: false, pointerId: event.pointerId };
      try { canvas.setPointerCapture(event.pointerId); } catch (e) { /* older browser */ }
      select(hit);
    } else if (tile) {
      addAt(tile);
    } else {
      selected = -1;
      draw();
    }
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', function (event) {
    if (!drag) return;
    var tile = tileAt(pointFrom(event));
    if (!tile) return;
    var p = state.props[drag.index];
    if (!p || (p.x === tile.x && p.y === tile.y)) return;
    if (L.move(state, drag.index, tile.x, tile.y)) {
      drag.moved = true;
      selected = drag.index;
      draw();
    }
  });

  function endDrag(event) {
    if (!drag) return;
    if (drag.moved) {
      save();
      say('Prop moved.');
    }
    if (event && event.pointerId !== undefined) {
      try { canvas.releasePointerCapture(event.pointerId); } catch (e) { /* already released */ }
    }
    drag = null;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  rotateBtn.addEventListener('click', function () {
    if (selected < 0 || !state.props[selected]) return;
    L.rotate(state, selected);
    save();
    say(typeName(state.props[selected].type) + ' turned.');
    draw();
  });

  removeBtn.addEventListener('click', function () {
    if (selected < 0 || !state.props[selected]) return;
    var name = typeName(state.props[selected].type);
    L.remove(state, selected);
    selected = -1;
    save();
    say(name + ' removed.');
    draw();
  });

  randomBtn.addEventListener('click', function () {
    var seed = state.seed;
    L.randomHouse(state, seed);
    state.seed = seed >= 999999 ? L.DEFAULT_SEED : seed + 1;
    selected = -1;
    armed = null;
    save();
    say('Random house ready. Seed ' + seed + '.');
    draw();
  });

  clearBtn.addEventListener('click', function () {
    if (!window.confirm('Clear your haunted house?')) {
      say('Clear cancelled.');
      return;
    }
    L.clear(state);
    selected = -1;
    save();
    say('House cleared.');
    draw();
  });

  var ARROWS = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1]
  };

  document.addEventListener('keydown', function (event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    var tag = (event.target && event.target.tagName ? event.target.tagName : '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (event.target && event.target.isContentEditable)) return;
    if (event.key === 'r' || event.key === 'R') {
      if (selected < 0 || !state.props[selected]) return;
      L.rotate(state, selected);
      save();
      say(typeName(state.props[selected].type) + ' turned.');
      draw();
      event.preventDefault();
      return;
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      if (selected < 0 || !state.props[selected]) return;
      var name = typeName(state.props[selected].type);
      L.remove(state, selected);
      selected = -1;
      save();
      say(name + ' removed.');
      draw();
      event.preventDefault();
      return;
    }
    var step = ARROWS[event.key];
    if (step && selected >= 0 && state.props[selected]) {
      var p = state.props[selected];
      if (L.move(state, selected, p.x + step[0], p.y + step[1])) {
        save();
        say(typeName(p.type) + ' moved to tile ' + (p.x + 1) + ', ' + (p.y + 1) + '.');
        draw();
      } else {
        say('That move is off the floor or onto another prop.');
      }
      event.preventDefault();
    }
  });

  window.addEventListener('resize', fit);
  document.addEventListener('ca:exit', save);
  window.addEventListener('pagehide', save);

  makePalette();
  fit();
  say('Pick a prop, then tap a tile. Drag a prop to move it.');
})();