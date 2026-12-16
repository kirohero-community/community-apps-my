// All Kiro Haunted House pictures are drawn here with canvas shapes.
// No copied art, no images, no network.
(function (root) {
  'use strict';

  var INK = '#332a3d';
  var WHITE = '#f7f3ff';

  function poly(ctx, points, fill, stroke, width) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (var i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width || 2; ctx.stroke(); }
  }

  function ell(ctx, x, y, rx, ry, fill, stroke, width) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width || 2; ctx.stroke(); }
  }

  function strokeLine(ctx, points, color, width) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (var i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function arc(ctx, x, y, r, from, to, color, width) {
    ctx.beginPath();
    ctx.arc(x, y, r, from, to);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  // A point on the tile floor: u and v run along the two tile edges, h is up.
  function gp(u, v, h, rot) {
    var a = ((rot || 0) % 4 + 4) % 4;
    var x = u;
    var y = v;
    if (a === 1) { x = -v; y = u; }
    else if (a === 2) { x = -u; y = -v; }
    else if (a === 3) { x = v; y = -u; }
    return { x: (x - y) * 32, y: (x + y) * 16 - (h || 0) };
  }

  function shadow(ctx) {
    ell(ctx, 0, 5, 27, 8, 'rgba(27, 19, 41, .20)');
  }

  function ghost(ctx, rot) {
    shadow(ctx);
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.bezierCurveTo(-22, -20, -18, -46, 0, -52);
    ctx.bezierCurveTo(18, -46, 22, -20, 18, 0);
    ctx.lineTo(12, -6);
    ctx.lineTo(6, 0);
    ctx.lineTo(0, -6);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-12, -6);
    ctx.closePath();
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (rot !== 2) {
      var look = rot === 1 ? 4 : (rot === 3 ? -4 : 0);
      ell(ctx, -6 + look, -31, 2.4, 3.4, INK);
      ell(ctx, 6 + look, -31, 2.4, 3.4, INK);
      arc(ctx, look, -24, 5, 0.2, Math.PI - 0.2, INK, 2);
    } else {
      arc(ctx, 0, -28, 8, 0.3, Math.PI - 0.3, '#c9beda', 2);
    }
  }

  function pumpkin(ctx, rot) {
    shadow(ctx);
    strokeLine(ctx, [{ x: 0, y: -25 }, { x: 2, y: -36 }], '#4d6b35', 5);
    ell(ctx, 0, -17, 22, 18, '#e88937', INK, 2);
    ell(ctx, -10, -17, 8, 17, '#f2a14a');
    ell(ctx, 10, -17, 8, 17, '#f2a14a');
    arc(ctx, 0, -17, 8, -1.3, 1.3, '#c86b28', 2);
    if (rot !== 2) {
      var look = rot === 1 ? 4 : (rot === 3 ? -4 : 0);
      poly(ctx, [{ x: -11 + look, y: -20 }, { x: -5 + look, y: -20 }, { x: -8 + look, y: -15 }], INK);
      poly(ctx, [{ x: 5 + look, y: -20 }, { x: 11 + look, y: -20 }, { x: 8 + look, y: -15 }], INK);
      arc(ctx, look, -12, 7, 0.2, Math.PI - 0.2, INK, 2);
    }
  }

  function bat(ctx, rot) {
    shadow(ctx);
    var look = rot === 1 ? 3 : (rot === 3 ? -3 : 0);
    var wing = '#7560a8';
    ctx.beginPath();
    ctx.moveTo(-5, -22);
    ctx.lineTo(-28, -34);
    ctx.lineTo(-23, -15);
    ctx.lineTo(-31, -17);
    ctx.lineTo(-18, -2);
    ctx.lineTo(-7, -8);
    ctx.closePath();
    ctx.fillStyle = wing;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(5, -22);
    ctx.lineTo(28, -34);
    ctx.lineTo(23, -15);
    ctx.lineTo(31, -17);
    ctx.lineTo(18, -2);
    ctx.lineTo(7, -8);
    ctx.closePath();
    ctx.fillStyle = wing;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ell(ctx, 0, -20, 10, 14, '#4a3b67', INK, 2);
    poly(ctx, [{ x: -8, y: -29 }, { x: -7, y: -39 }, { x: -1, y: -31 }], '#4a3b67', INK, 2);
    poly(ctx, [{ x: 8, y: -29 }, { x: 7, y: -39 }, { x: 1, y: -31 }], '#4a3b67', INK, 2);
    if (rot !== 2) {
      ell(ctx, -3.5 + look, -23, 1.8, 2.5, WHITE);
      ell(ctx, 3.5 + look, -23, 1.8, 2.5, WHITE);
      arc(ctx, look, -17, 4, 0.25, Math.PI - 0.25, WHITE, 1.5);
    }
  }

  function door(ctx, rot) {
    shadow(ctx);
    var a = gp(-0.36, 0, 0, rot);
    var b = gp(0.36, 0, 0, rot);
    var at = gp(-0.36, 0, 42, rot);
    var bt = gp(0.36, 0, 42, rot);
    var top = gp(0, 0, 56, rot);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(bt.x, bt.y);
    ctx.quadraticCurveTo(top.x, top.y, at.x, at.y);
    ctx.closePath();
    ctx.fillStyle = '#96603d';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    strokeLine(ctx, [gp(-0.2, 0, 10, rot), gp(0.2, 0, 10, rot)], '#6d412b', 2);
    strokeLine(ctx, [gp(-0.2, 0, 24, rot), gp(0.2, 0, 24, rot)], '#6d412b', 2);
    var knob = gp(0.2, 0, 28, rot);
    ell(ctx, knob.x, knob.y, 2.6, 2.6, '#f4cf5a', INK, 1);
  }

  function wall(ctx, rot) {
    shadow(ctx);
    var a = gp(-0.48, 0, 0, rot);
    var b = gp(0.48, 0, 0, rot);
    var c = gp(0.48, 0.16, 0, rot);
    var d = gp(-0.48, 0.16, 0, rot);
    var at = gp(-0.48, 0, 44, rot);
    var bt = gp(0.48, 0, 44, rot);
    var ct = gp(0.48, 0.16, 44, rot);
    var dt = gp(-0.48, 0.16, 44, rot);
    poly(ctx, [a, b, bt, at], '#a89bb0', INK, 2);
    poly(ctx, [b, c, ct, bt], '#84768e', INK, 2);
    poly(ctx, [at, bt, ct, dt], '#c5b9cc', INK, 2);
    strokeLine(ctx, [gp(-0.48, 0, 15, rot), gp(0.48, 0, 15, rot)], '#75677e', 1.5);
    strokeLine(ctx, [gp(-0.48, 0, 30, rot), gp(0.48, 0, 30, rot)], '#75677e', 1.5);
    strokeLine(ctx, [gp(0, 0, 0, rot), gp(0, 0, 15, rot)], '#75677e', 1.5);
    strokeLine(ctx, [gp(-0.25, 0, 15, rot), gp(-0.25, 0, 30, rot)], '#75677e', 1.5);
    strokeLine(ctx, [gp(0.25, 0, 30, rot), gp(0.25, 0, 44, rot)], '#75677e', 1.5);
  }

  function gravestone(ctx, rot) {
    shadow(ctx);
    poly(ctx, [{ x: -21, y: 2 }, { x: 21, y: 2 }, { x: 17, y: -5 }, { x: -17, y: -5 }], '#8d8296', INK, 2);
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(-14, -27);
    ctx.quadraticCurveTo(-14, -43, 0, -43);
    ctx.quadraticCurveTo(14, -43, 14, -27);
    ctx.lineTo(14, -4);
    ctx.closePath();
    ctx.fillStyle = '#aaa0b2';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (rot !== 2) {
      var look = rot === 1 ? 3 : (rot === 3 ? -3 : 0);
      strokeLine(ctx, [{ x: look, y: -33 }, { x: look, y: -17 }], '#62576c', 2.5);
      strokeLine(ctx, [{ x: look - 6, y: -27 }, { x: look + 6, y: -27 }], '#62576c', 2.5);
    }
  }

  function kiroStatue(ctx, rot) {
    shadow(ctx);
    poly(ctx, [{ x: -22, y: 3 }, { x: 22, y: 3 }, { x: 17, y: -7 }, { x: -17, y: -7 }], '#9b8eaa', INK, 2);
    poly(ctx, [{ x: -15, y: -7 }, { x: 15, y: -7 }, { x: 12, y: -16 }, { x: -12, y: -16 }], '#b7a9c2', INK, 2);
    ctx.beginPath();
    ctx.moveTo(-14, -15);
    ctx.lineTo(-14, -47);
    ctx.quadraticCurveTo(-14, -62, 0, -64);
    ctx.quadraticCurveTo(14, -62, 14, -47);
    ctx.lineTo(14, -15);
    ctx.lineTo(8, -21);
    ctx.lineTo(3, -15);
    ctx.lineTo(-3, -21);
    ctx.lineTo(-8, -15);
    ctx.closePath();
    ctx.fillStyle = '#d7cbe2';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (rot !== 2) {
      var look = rot === 1 ? 3 : (rot === 3 ? -3 : 0);
      ell(ctx, -5 + look, -46, 2.2, 3, INK);
      ell(ctx, 5 + look, -46, 2.2, 3, INK);
      arc(ctx, look, -39, 5, 0.2, Math.PI - 0.2, INK, 1.8);
    }
  }

  function candle(ctx, rot) {
    shadow(ctx);
    ell(ctx, 0, 0, 15, 5, '#b5a6bd', INK, 2);
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(-7, -35);
    ctx.quadraticCurveTo(0, -39, 7, -35);
    ctx.lineTo(8, 0);
    ctx.closePath();
    ctx.fillStyle = '#f5e8bd';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    strokeLine(ctx, [{ x: -3, y: -34 }, { x: -3, y: -24 }], '#d9c48d', 2);
    var lean = rot === 1 ? 4 : (rot === 3 ? -4 : 0);
    strokeLine(ctx, [{ x: 0, y: -37 }, { x: lean, y: -43 }], '#4a3826', 1.5);
    ctx.beginPath();
    ctx.moveTo(lean, -54);
    ctx.quadraticCurveTo(lean + 8, -44, lean, -40);
    ctx.quadraticCurveTo(lean - 8, -44, lean, -54);
    ctx.fillStyle = '#f6b73c';
    ctx.fill();
    ctx.strokeStyle = '#c87424';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function fence(ctx, rot) {
    shadow(ctx);
    strokeLine(ctx, [gp(-0.46, 0, 11, rot), gp(0.46, 0, 11, rot)], '#d9d2c4', 5);
    strokeLine(ctx, [gp(-0.46, 0, 21, rot), gp(0.46, 0, 21, rot)], '#d9d2c4', 5);
    [-0.4, 0, 0.4].forEach(function (u) {
      var top = gp(u, 0, 31, rot);
      var left = gp(u - 0.07, 0, 25, rot);
      var right = gp(u + 0.07, 0, 25, rot);
      var footL = gp(u - 0.07, 0, 0, rot);
      var footR = gp(u + 0.07, 0, 0, rot);
      poly(ctx, [footL, footR, right, top, left], '#eee8dc', INK, 1.6);
    });
  }

  function tree(ctx, rot) {
    shadow(ctx);
    var lean = rot === 1 ? 7 : (rot === 3 ? -7 : 0);
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.quadraticCurveTo(-5, -25, -4 + lean, -47);
    ctx.lineTo(5 + lean, -47);
    ctx.quadraticCurveTo(6, -25, 10, 0);
    ctx.closePath();
    ctx.fillStyle = '#76513c';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    strokeLine(ctx, [{ x: lean, y: -38 }, { x: -15 + lean, y: -54 }], '#76513c', 5);
    strokeLine(ctx, [{ x: 2 + lean, y: -40 }, { x: 18 + lean, y: -59 }], '#76513c', 5);
    ell(ctx, -13 + lean, -58, 19, 16, '#526b50', INK, 2);
    ell(ctx, 14 + lean, -64, 20, 18, '#455d49', INK, 2);
    ell(ctx, 1 + lean, -76, 22, 18, '#5f7b58', INK, 2);
    if (rot === 2) arc(ctx, lean, -62, 8, 0.2, Math.PI - 0.2, '#344634', 2);
  }

  function lantern(ctx, rot) {
    shadow(ctx);
    var look = rot === 1 ? 4 : (rot === 3 ? -4 : 0);
    ell(ctx, 0, 0, 13, 4, '#675a73', INK, 2);
    strokeLine(ctx, [{ x: 0, y: -3 }, { x: 0, y: -52 }], '#51445d', 5);
    strokeLine(ctx, [{ x: -8, y: -52 }, { x: 8, y: -52 }], INK, 2);
    poly(ctx, [{ x: -11, y: -52 }, { x: 11, y: -52 }, { x: 8, y: -73 }, { x: -8, y: -73 }], '#3d344b', INK, 2);
    ell(ctx, look, -62, 6, 8, '#ffd76a');
    strokeLine(ctx, [{ x: 0, y: -74 }, { x: 0, y: -80 }], INK, 2);
    ell(ctx, 0, -80, 3, 3, '#f5c94f', INK, 1);
  }

  function cat(ctx, rot) {
    shadow(ctx);
    var side = rot === 1 ? 1 : (rot === 3 ? -1 : 1);
    ctx.beginPath();
    ctx.moveTo(side * 12, -8);
    ctx.quadraticCurveTo(side * 30, -20, side * 24, -34);
    ctx.quadraticCurveTo(side * 18, -22, side * 7, -20);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = '#3a3147';
    ctx.lineWidth = 4;
    ctx.stroke();
    ell(ctx, 0, -13, 15, 13, '#3a3147', INK, 2);
    ell(ctx, 0, -31, 12, 11, '#443852', INK, 2);
    poly(ctx, [{ x: -11, y: -36 }, { x: -9, y: -48 }, { x: -2, y: -39 }], '#443852', INK, 2);
    poly(ctx, [{ x: 11, y: -36 }, { x: 9, y: -48 }, { x: 2, y: -39 }], '#443852', INK, 2);
    if (rot !== 2) {
      var look = rot === 1 ? 3 : (rot === 3 ? -3 : 0);
      ell(ctx, -4 + look, -32, 2, 2.6, '#b9e38f');
      ell(ctx, 4 + look, -32, 2, 2.6, '#b9e38f');
      poly(ctx, [{ x: -2 + look, y: -27 }, { x: 2 + look, y: -27 }, { x: look, y: -24 }], '#e8a5a0');
    }
  }

  function cauldron(ctx, rot) {
    shadow(ctx);
    var lean = rot === 1 ? 8 : (rot === 3 ? -8 : 3);
    strokeLine(ctx, [{ x: lean, y: -27 }, { x: lean + 6, y: -54 }], '#6b4a36', 4);
    ell(ctx, -12, 0, 6, 4, '#3b4c42', INK, 2);
    ell(ctx, 12, 0, 6, 4, '#3b4c42', INK, 2);
    ctx.beginPath();
    ctx.moveTo(-21, -25);
    ctx.quadraticCurveTo(-18, 1, 0, 0);
    ctx.quadraticCurveTo(18, 1, 21, -25);
    ctx.closePath();
    ctx.fillStyle = '#435d4c';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ell(ctx, 0, -25, 21, 6, '#2c3a35', INK, 2);
    ell(ctx, -5, -27, 7, 3, '#8fcf72');
    ell(ctx, 8, -26, 5, 2.5, '#a5df85');
    ell(ctx, -10 + lean, -38, 5, 5, '#8fcf72', INK, 1.2);
    ell(ctx, 7 + lean, -46, 3.5, 3.5, '#a5df85', INK, 1.2);
  }

  function arch(ctx, rot) {
    shadow(ctx);
    var left = gp(-0.38, 0, 0, rot);
    var right = gp(0.38, 0, 0, rot);
    var leftTop = gp(-0.38, 0, 47, rot);
    var rightTop = gp(0.38, 0, 47, rot);
    strokeLine(ctx, [{ x: left.x, y: left.y - 4 }, { x: left.x, y: leftTop.y }], INK, 17);
    strokeLine(ctx, [{ x: left.x, y: left.y - 4 }, { x: left.x, y: leftTop.y }], '#a99bb1', 12);
    strokeLine(ctx, [{ x: right.x, y: right.y - 4 }, { x: right.x, y: rightTop.y }], INK, 17);
    strokeLine(ctx, [{ x: right.x, y: right.y - 4 }, { x: right.x, y: rightTop.y }], '#a99bb1', 12);
    strokeLine(ctx, [leftTop, rightTop], INK, 18);
    strokeLine(ctx, [leftTop, rightTop], '#b8a9c0', 12);
    strokeLine(ctx, [{ x: left.x, y: leftTop.y + 12 }, { x: right.x, y: rightTop.y + 12 }], '#7f7189', 2);
  }

  function well(ctx, rot) {
    shadow(ctx);
    var shift = rot === 1 ? 6 : (rot === 3 ? -6 : 0);
    ell(ctx, 0, -3, 24, 10, '#96899e', INK, 2);
    ell(ctx, 0, -11, 23, 9, '#b3a6bb', INK, 2);
    ell(ctx, 0, -12, 14, 5, '#394758', INK, 1.5);
    ell(ctx, -3, -13, 7, 2, '#6f93a3');
    strokeLine(ctx, [{ x: -15 + shift, y: -12 }, { x: -15 + shift, y: -52 }], '#72553f', 5);
    strokeLine(ctx, [{ x: 15 + shift, y: -12 }, { x: 15 + shift, y: -52 }], '#72553f', 5);
    poly(ctx, [
      { x: -26 + shift, y: -50 }, { x: 26 + shift, y: -50 },
      { x: 17 + shift, y: -66 }, { x: -17 + shift, y: -66 }
    ], '#76547b', INK, 2);
    strokeLine(ctx, [{ x: 0 + shift, y: -51 }, { x: 0 + shift, y: -34 }], '#8b7b81', 1.5);
    ell(ctx, shift, -32, 6, 5, '#c89c62', INK, 1.5);
  }

  var DRAW = {
    ghost: ghost,
    pumpkin: pumpkin,
    bat: bat,
    door: door,
    wall: wall,
    gravestone: gravestone,
    'kiro-statue': kiroStatue,
    candle: candle,
    fence: fence,
    tree: tree,
    lantern: lantern,
    cat: cat,
    cauldron: cauldron,
    arch: arch,
    well: well
  };

  function draw(ctx, prop, options) {
    var fn = DRAW[prop.type];
    if (!fn) return;
    options = options || {};
    ctx.save();
    ctx.translate(options.x || 0, options.y || 0);
    var s = options.s || 1;
    ctx.scale(s, s);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    fn(ctx, ((prop.rot || 0) % 4 + 4) % 4);
    ctx.restore();
  }

  var HauntedArt = { draw: draw, types: Object.keys(DRAW) };
  if (typeof module !== 'undefined' && module.exports) module.exports = HauntedArt;
  else root.HauntedArt = HauntedArt;
})(typeof window !== 'undefined' ? window : globalThis);