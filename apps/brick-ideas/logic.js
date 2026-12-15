// Brick Ideas rules. No DOM here, so node --test can load this file.
(function (root) {
  'use strict';

  var KEY = 'ca.brick-ideas.v1';
  var MAX_COUNT = 99;
  var SIZES = ['1x2', '2x2', '2x4'];
  var COLORS = [
    { id: 'red', name: 'Red', hex: '#c9433c' },
    { id: 'orange', name: 'Orange', hex: '#d9762b' },
    { id: 'yellow', name: 'Yellow', hex: '#e3b832' },
    { id: 'green', name: 'Green', hex: '#4c8b57' },
    { id: 'blue', name: 'Blue', hex: '#4179ad' },
    { id: 'purple', name: 'Purple', hex: '#8561a8' },
    { id: 'white', name: 'White', hex: '#f1efe7' },
    { id: 'black', name: 'Black', hex: '#303033' }
  ];
  var DIMS = {
    '1x2': { w: 16, h: 16, studs: 1 },
    '2x2': { w: 24, h: 16, studs: 2 },
    '2x4': { w: 40, h: 16, studs: 4 }
  };

  function p(size, color, x, y, step) {
    return { size: size, color: color, x: x, y: y, step: step };
  }
  function v(name, colors) {
    return { name: name, colors: colors || {} };
  }

  // Each build is a small stack of plain bricks. Steps 1, 2 and 3 add the
  // pieces in order; the app draws the same pieces as its step pictures.
  var BUILDS = [
    {
      id: 'ginger-cat', name: 'Ginger Cat', group: 'Animals',
      note: 'A sitting cat with tall ears and a curled-up tail.',
      stepNames: ['Body and paws', 'Head, ears and tail', 'Eyes'],
      variants: [v('Ginger'), v('Blue', { orange: 'blue', yellow: 'white' }), v('Dark', { orange: 'black', white: 'yellow' })],
      pieces: [
        p('2x4', 'orange', 32, 48, 1), p('2x4', 'orange', 32, 32, 1),
        p('1x2', 'white', 32, 64, 1), p('1x2', 'white', 56, 64, 1),
        p('2x4', 'orange', 32, 16, 2),
        p('1x2', 'orange', 32, 0, 2), p('1x2', 'orange', 56, 0, 2),
        p('2x2', 'yellow', 72, 32, 2),
        p('1x2', 'black', 36, 16, 3), p('1x2', 'black', 56, 16, 3)
      ]
    },
    {
      id: 'little-fox', name: 'Little Fox', group: 'Animals',
      note: 'A pointy-eared fox with a white front.',
      stepNames: ['Paws and body', 'Head and ears', 'Face and tail'],
      variants: [v('Rust'), v('Berry', { orange: 'purple', white: 'yellow' }), v('Night', { orange: 'blue', white: 'white' })],
      pieces: [
        p('2x4', 'orange', 32, 48, 1), p('1x2', 'orange', 32, 64, 1),
        p('1x2', 'orange', 56, 64, 1), p('1x2', 'white', 44, 48, 1),
        p('2x4', 'orange', 32, 16, 2),
        p('1x2', 'orange', 32, 0, 2), p('1x2', 'orange', 56, 0, 2),
        p('2x2', 'orange', 72, 32, 2),
        p('1x2', 'black', 36, 16, 3), p('1x2', 'black', 56, 16, 3),
        p('1x2', 'white', 48, 32, 3)
      ]
    },
    {
      id: 'blue-whale', name: 'Blue Whale', group: 'Animals',
      note: 'A round whale with a little tail and a white belly.',
      stepNames: ['Body', 'Tail and top fin', 'Eye and belly'],
      variants: [v('Ocean'), v('Grape', { blue: 'purple' }), v('Sunset', { blue: 'red', white: 'yellow' })],
      pieces: [
        p('2x4', 'blue', 24, 40, 1), p('2x4', 'blue', 64, 40, 1),
        p('2x4', 'blue', 32, 24, 1),
        p('2x2', 'blue', 8, 32, 2), p('1x2', 'blue', 0, 16, 2),
        p('2x2', 'blue', 48, 8, 2),
        p('1x2', 'black', 80, 32, 3), p('1x2', 'white', 40, 48, 3),
        p('1x2', 'white', 64, 48, 3)
      ]
    },
    {
      id: 'green-dino', name: 'Green Dino', group: 'Animals',
      note: 'A small dinosaur with a long neck and back plates.',
      stepNames: ['Feet and body', 'Neck and head', 'Tail, eye and plates'],
      variants: [v('Leaf'), v('Berry', { green: 'purple', yellow: 'white' }), v('Sand', { green: 'orange', yellow: 'red' })],
      pieces: [
        p('2x4', 'green', 32, 48, 1), p('1x2', 'green', 32, 64, 1),
        p('1x2', 'green', 56, 64, 1),
        p('2x2', 'green', 64, 32, 2), p('2x4', 'green', 64, 16, 2),
        p('2x2', 'green', 8, 40, 3), p('1x2', 'green', 0, 24, 3),
        p('1x2', 'black', 80, 16, 3),
        p('1x2', 'yellow', 40, 32, 3), p('1x2', 'yellow', 56, 32, 3)
      ]
    },
    {
      id: 'red-racer', name: 'Red Racer', group: 'Cars',
      note: 'A low red car with blue windows and dark wheels.',
      stepNames: ['Wheels and base', 'Body and cabin', 'Windows'],
      variants: [v('Red'), v('Blue', { red: 'blue' }), v('Yellow', { red: 'yellow', blue: 'black' })],
      pieces: [
        p('2x2', 'black', 24, 56, 1), p('2x2', 'black', 72, 56, 1),
        p('2x4', 'red', 16, 40, 1), p('2x4', 'red', 56, 40, 1),
        p('2x4', 'red', 32, 24, 2), p('1x2', 'red', 16, 24, 2),
        p('1x2', 'blue', 40, 24, 3), p('1x2', 'blue', 56, 24, 3),
        p('1x2', 'white', 72, 40, 3)
      ]
    },
    {
      id: 'yellow-taxi', name: 'Yellow Taxi', group: 'Cars',
      note: 'A boxy taxi with a sign on top.',
      stepNames: ['Wheels and base', 'Cab and bonnet', 'Windows and sign'],
      variants: [v('Taxi'), v('Lime', { yellow: 'green' }), v('Berry', { yellow: 'purple', blue: 'white' })],
      pieces: [
        p('2x2', 'black', 24, 56, 1), p('2x2', 'black', 72, 56, 1),
        p('2x4', 'yellow', 16, 40, 2), p('2x4', 'yellow', 56, 40, 2),
        p('2x4', 'yellow', 32, 24, 2),
        p('1x2', 'blue', 40, 24, 3), p('1x2', 'blue', 56, 24, 3),
        p('2x2', 'yellow', 44, 8, 3)
      ]
    },
    {
      id: 'green-buggy', name: 'Green Buggy', group: 'Cars',
      note: 'A tiny open buggy with orange side panels.',
      stepNames: ['Wheels and floor', 'Seats and sides', 'Front and back'],
      variants: [v('Meadow'), v('Ocean', { green: 'blue', orange: 'yellow' }), v('Plum', { green: 'purple', orange: 'white' })],
      pieces: [
        p('2x2', 'black', 16, 56, 1), p('2x2', 'black', 72, 56, 1),
        p('2x4', 'green', 32, 48, 1),
        p('2x2', 'green', 32, 32, 2), p('2x2', 'green', 56, 32, 2),
        p('1x2', 'orange', 16, 32, 3), p('1x2', 'orange', 80, 32, 3),
        p('1x2', 'green', 48, 16, 3)
      ]
    },
    {
      id: 'purple-van', name: 'Purple Van', group: 'Cars',
      note: 'A tall van with a white stripe and big windows.',
      stepNames: ['Wheels and base', 'Tall body', 'Windows and stripe'],
      variants: [v('Plum'), v('Cherry', { purple: 'red' }), v('Sky', { purple: 'blue', white: 'yellow' })],
      pieces: [
        p('2x2', 'black', 24, 56, 1), p('2x2', 'black', 72, 56, 1),
        p('2x4', 'purple', 16, 40, 2), p('2x4', 'purple', 56, 40, 2),
        p('2x4', 'purple', 24, 24, 2), p('2x4', 'purple', 64, 24, 2),
        p('1x2', 'blue', 32, 24, 3), p('1x2', 'blue', 56, 24, 3),
        p('1x2', 'white', 48, 40, 3), p('1x2', 'white', 64, 40, 3)
      ]
    },
    {
      id: 'cozy-house', name: 'Cozy House', group: 'Houses',
      note: 'A small house with a red roof and a blue door.',
      stepNames: ['Walls', 'Roof', 'Door and windows'],
      variants: [v('Classic'), v('Garden', { red: 'green', blue: 'yellow' }), v('Night', { red: 'blue', white: 'yellow' })],
      pieces: [
        p('2x4', 'white', 16, 48, 1), p('2x4', 'white', 56, 48, 1),
        p('2x4', 'white', 24, 32, 1),
        p('2x4', 'red', 8, 24, 2), p('2x4', 'red', 48, 24, 2),
        p('2x2', 'red', 36, 8, 2),
        p('1x2', 'blue', 48, 48, 3), p('1x2', 'yellow', 24, 40, 3),
        p('1x2', 'yellow', 72, 40, 3)
      ]
    },
    {
      id: 'blue-cottage', name: 'Blue Cottage', group: 'Houses',
      note: 'A wide cottage with a blue roof and a warm door.',
      stepNames: ['Walls', 'Roof', 'Door and windows'],
      variants: [v('Sky'), v('Rose', { blue: 'red', yellow: 'white' }), v('Forest', { blue: 'green', yellow: 'orange' })],
      pieces: [
        p('2x4', 'white', 16, 48, 1), p('2x4', 'white', 56, 48, 1),
        p('2x4', 'white', 16, 32, 1), p('2x4', 'white', 56, 32, 1),
        p('2x4', 'blue', 8, 16, 2), p('2x4', 'blue', 48, 16, 2),
        p('2x2', 'blue', 36, 0, 2),
        p('1x2', 'yellow', 48, 48, 3), p('1x2', 'blue', 24, 40, 3),
        p('1x2', 'blue', 72, 40, 3)
      ]
    },
    {
      id: 'tree-house', name: 'Tree House', group: 'Houses',
      note: 'A green hideaway on orange trunk bricks.',
      stepNames: ['Trunk and floor', 'Walls', 'Roof and window'],
      variants: [v('Woodland'), v('Autumn', { green: 'orange', orange: 'yellow' }), v('Berry', { green: 'purple', orange: 'red' })],
      pieces: [
        p('2x2', 'orange', 24, 56, 1), p('2x2', 'orange', 64, 56, 1),
        p('2x4', 'orange', 32, 48, 1),
        p('2x4', 'green', 24, 32, 2), p('2x4', 'green', 64, 32, 2),
        p('2x4', 'green', 16, 16, 3), p('2x4', 'green', 56, 16, 3),
        p('2x2', 'yellow', 44, 32, 3)
      ]
    },
    {
      id: 'fire-station', name: 'Fire Station', group: 'Houses',
      note: 'A red station with a wide white door and a small tower.',
      stepNames: ['Walls and base', 'Roof and tower', 'Door and windows'],
      variants: [v('Station'), v('Harbour', { red: 'blue' }), v('Garden', { red: 'green', blue: 'yellow' })],
      pieces: [
        p('2x4', 'red', 16, 48, 1), p('2x4', 'red', 56, 48, 1),
        p('2x4', 'red', 16, 32, 1), p('2x4', 'red', 56, 32, 1),
        p('2x4', 'red', 8, 16, 2), p('2x4', 'red', 48, 16, 2),
        p('2x2', 'red', 44, 0, 2),
        p('2x4', 'white', 40, 48, 3), p('1x2', 'blue', 24, 32, 3),
        p('1x2', 'blue', 72, 32, 3)
      ]
    }
  ];

  function colorById(id) {
    for (var i = 0; i < COLORS.length; i++) if (COLORS[i].id === id) return COLORS[i];
    return null;
  }
  function buildById(id) {
    for (var i = 0; i < BUILDS.length; i++) if (BUILDS[i].id === id) return BUILDS[i];
    return null;
  }
  function keyOf(size, color) { return size + '|' + color; }
  function validPair(size, color) {
    return SIZES.indexOf(size) !== -1 && !!colorById(color);
  }
  function create() { return { counts: {} }; }

  // Saved data is untrusted. Keep only known size/colour pairs with a whole
  // count from 1 to 99; drop everything else, including bad JSON from load().
  function normalize(raw) {
    var out = create();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    var counts = raw.counts;
    if (!counts || typeof counts !== 'object' || Array.isArray(counts)) return out;
    Object.keys(counts).forEach(function (key) {
      var parts = key.split('|');
      if (parts.length !== 2 || !validPair(parts[0], parts[1])) return;
      var n = counts[key];
      if (typeof n !== 'number' || !isFinite(n) || Math.floor(n) !== n || n < 1) return;
      out.counts[key] = Math.min(MAX_COUNT, n);
    });
    return out;
  }

  function getCount(state, size, color) {
    if (!state || !state.counts || !validPair(size, color)) return 0;
    return state.counts[keyOf(size, color)] || 0;
  }
  function setCount(state, size, color, count) {
    if (!state || !state.counts || !validPair(size, color)) return 0;
    var n = Math.floor(Number(count));
    if (!isFinite(n) || n < 1) n = 0;
    if (n > MAX_COUNT) n = MAX_COUNT;
    if (n) state.counts[keyOf(size, color)] = n;
    else delete state.counts[keyOf(size, color)];
    return n;
  }
  function addCount(state, size, color, by) {
    var step = by === undefined ? 1 : Math.floor(Number(by));
    if (!isFinite(step) || step === 0) step = 1;
    return setCount(state, size, color, getCount(state, size, color) + step);
  }
  function totalBricks(state) {
    if (!state || !state.counts) return 0;
    return Object.keys(state.counts).reduce(function (sum, k) { return sum + state.counts[k]; }, 0);
  }
  function totalTypes(state) {
    if (!state || !state.counts) return 0;
    return Object.keys(state.counts).filter(function (k) { return state.counts[k] > 0; }).length;
  }

  function variantOf(build, index) {
    var i = Math.floor(Number(index));
    if (!isFinite(i) || i < 0 || i >= build.variants.length) i = 0;
    return build.variants[i];
  }
  function piecesFor(build, variantIndex, throughStep) {
    if (typeof build === 'string') build = buildById(build);
    if (!build) return [];
    var variant = variantOf(build, variantIndex);
    var last = throughStep === undefined ? 99 : Number(throughStep);
    return build.pieces.filter(function (piece) {
      return piece.step <= last;
    }).map(function (piece) {
      return {
        size: piece.size,
        color: variant.colors[piece.color] || piece.color,
        x: piece.x,
        y: piece.y,
        step: piece.step
      };
    });
  }
  function aggregate(pieces) {
    var found = {};
    var order = [];
    pieces.forEach(function (piece) {
      var key = keyOf(piece.size, piece.color);
      if (!found[key]) {
        found[key] = { size: piece.size, color: piece.color, count: 0 };
        order.push(key);
      }
      found[key].count++;
    });
    order.sort(function (a, b) {
      var pa = found[a], pb = found[b];
      var s = SIZES.indexOf(pa.size) - SIZES.indexOf(pb.size);
      if (s) return s;
      return COLORS.findIndex(function (c) { return c.id === pa.color; }) -
        COLORS.findIndex(function (c) { return c.id === pb.color; });
    });
    return order.map(function (key) { return found[key]; });
  }
  function requiredFor(build, variantIndex) {
    if (typeof build === 'string') build = buildById(build);
    return build ? aggregate(piecesFor(build, variantIndex)) : [];
  }
  function statusFor(build, inventory, variantIndex) {
    if (typeof build === 'string') build = buildById(build);
    if (!build) return { canBuild: false, required: [], missing: [] };
    var required = requiredFor(build, variantIndex);
    var missing = [];
    required.forEach(function (need) {
      var have = getCount(inventory, need.size, need.color);
      if (have < need.count) {
        missing.push({ size: need.size, color: need.color, need: need.count, have: have, missing: need.count - have });
      }
    });
    return { canBuild: missing.length === 0, required: required, missing: missing };
  }
  function canBuild(build, inventory, variantIndex) {
    return statusFor(build, inventory, variantIndex).canBuild;
  }
  function missingFor(build, inventory, variantIndex) {
    return statusFor(build, inventory, variantIndex).missing;
  }
  function buildableCount(inventory) {
    return BUILDS.filter(function (build) { return canBuild(build, inventory, 0); }).length;
  }

  var AppLogic = {
    KEY: KEY,
    MAX_COUNT: MAX_COUNT,
    SIZES: SIZES,
    COLORS: COLORS,
    DIMS: DIMS,
    BUILDS: BUILDS,
    create: create,
    normalize: normalize,
    colorById: colorById,
    buildById: buildById,
    getCount: getCount,
    setCount: setCount,
    addCount: addCount,
    totalBricks: totalBricks,
    totalTypes: totalTypes,
    piecesFor: piecesFor,
    requiredFor: requiredFor,
    statusFor: statusFor,
    canBuild: canBuild,
    missingFor: missingFor,
    buildableCount: buildableCount
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AppLogic;
  else root.AppLogic = AppLogic;
})(typeof window !== 'undefined' ? window : globalThis);