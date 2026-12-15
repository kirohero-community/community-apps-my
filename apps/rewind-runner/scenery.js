// Rewind Runner backdrop: low-poly mountain depths and the parallax maths.
// No DOM, so node --test can load this file. Drawing lives in app.js.
(function (root) {
  'use strict';

  // Far to near. Each layer repeats over `span` and drifts at its own speed.
  // Ridges start and end at the same height so tiles join seamlessly.
  var LAYERS = [
    {
      id: 'far',
      speed: 0.06,
      span: 480,
      base: 224,
      ridge: [
        { x: 0, y: 176 }, { x: 52, y: 132 }, { x: 108, y: 166 },
        { x: 176, y: 104 }, { x: 244, y: 162 }, { x: 318, y: 118 },
        { x: 386, y: 168 }, { x: 480, y: 176 }
      ],
      colors: ['#d8cfee', '#cdc3e6', '#c2b8dc'],
      snow: '#f4effb'
    },
    {
      id: 'mid',
      speed: 0.16,
      span: 480,
      base: 244,
      ridge: [
        { x: 0, y: 196 }, { x: 64, y: 150 }, { x: 132, y: 190 },
        { x: 214, y: 126 }, { x: 292, y: 184 }, { x: 366, y: 142 },
        { x: 430, y: 192 }, { x: 480, y: 196 }
      ],
      colors: ['#b7a9d6', '#a899cc', '#9c8dc2'],
      snow: '#e9e2f6'
    },
    {
      id: 'near',
      speed: 0.3,
      span: 480,
      base: 262,
      ridge: [
        { x: 0, y: 224 }, { x: 70, y: 178 }, { x: 142, y: 218 },
        { x: 226, y: 164 }, { x: 310, y: 214 }, { x: 392, y: 176 },
        { x: 448, y: 220 }, { x: 480, y: 224 }
      ],
      colors: ['#9488bd', '#8579ad', '#786b9e'],
      snow: null
    }
  ];

  function spanOf(span) {
    var n = Number(span);
    return isFinite(n) && n > 0 ? n : 1;
  }

  // Wrapped camera travel: 0 for a still camera, then -1, -2, ... as it moves.
  function parallaxOffset(cameraX, speed, span) {
    var s = spanOf(span);
    var shift = (Number(cameraX) || 0) * (Number(speed) || 0);
    var at = shift % s;
    if (at < 0) at += s;
    return at === 0 ? 0 : -at;
  }

  // Reduced motion pins the whole skyline: same ridges, no drift.
  function layerOffset(cameraX, layer, reducedMotion) {
    if (reducedMotion) return 0;
    return parallaxOffset(cameraX, layer.speed, layer.span);
  }

  var Scenery = {
    LAYERS: LAYERS,
    parallaxOffset: parallaxOffset,
    layerOffset: layerOffset
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Scenery;
  else root.AppScenery = Scenery;
})(typeof window !== 'undefined' ? window : globalThis);