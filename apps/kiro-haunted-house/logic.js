// Kiro Haunted House rules. No DOM here, so node --test can load this file.
(function (root) {
  'use strict';

  var COLS = 8;
  var ROWS = 8;
  var TILE_W = 64;
  var TILE_H = 32;
  var DEFAULT_SEED = 30;
  var TYPES = [
    { id: 'ghost', name: 'Ghost' },
    { id: 'pumpkin', name: 'Pumpkin' },
    { id: 'bat', name: 'Bat' },
    { id: 'door', name: 'Door' },
    { id: 'wall', name: 'Wall' },
    { id: 'gravestone', name: 'Gravestone' },
    { id: 'kiro-statue', name: 'Kiro statue' },
    { id: 'candle', name: 'Candle' },
    { id: 'fence', name: 'Fence' },
    { id: 'tree', name: 'Tree' },
    { id: 'lantern', name: 'Lantern' },
    { id: 'cat', name: 'Cat' },
    { id: 'cauldron', name: 'Cauldron' },
    { id: 'arch', name: 'Arch' },
    { id: 'well', name: 'Well' }
  ];
  var TYPE_IDS = {};
  TYPES.forEach(function (t) { TYPE_IDS[t.id] = true; });

  function create() {
    return { props: [], seed: DEFAULT_SEED };
  }

  function whole(value) {
    var n = Math.floor(Number(value));
    return isFinite(n) ? n : null;
  }

  function onBoard(x, y) {
    return x >= 0 && x < COLS && y >= 0 && y < ROWS;
  }

  function rotOf(value) {
    var n = whole(value);
    if (n === null) return 0;
    return ((n % 4) + 4) % 4;
  }

  function seedOf(value) {
    var n = whole(value);
    if (n === null || n < 0 || n > 999999) return DEFAULT_SEED;
    return n;
  }

  // Saved data is untrusted: keep only known props on whole tiles, one per tile.
  function normalize(raw) {
    var out = create();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    out.seed = seedOf(raw.seed);
    if (!Array.isArray(raw.props)) return out;
    var used = {};
    for (var i = 0; i < raw.props.length && out.props.length < COLS * ROWS; i++) {
      var p = raw.props[i];
      if (!p || typeof p !== 'object' || Array.isArray(p)) continue;
      if (typeof p.type !== 'string' || !TYPE_IDS[p.type]) continue;
      var x = whole(p.x);
      var y = whole(p.y);
      if (x === null || y === null || !onBoard(x, y)) continue;
      var key = x + ',' + y;
      if (used[key]) continue;
      used[key] = true;
      out.props.push({ type: p.type, x: x, y: y, rot: rotOf(p.rot) });
    }
    return out;
  }

  function indexOf(state, x, y) {
    for (var i = state.props.length - 1; i >= 0; i--) {
      if (state.props[i].x === x && state.props[i].y === y) return i;
    }
    return -1;
  }

  function place(state, type, x, y, rot) {
    x = whole(x);
    y = whole(y);
    if (typeof type !== 'string' || !TYPE_IDS[type] || x === null || y === null || !onBoard(x, y)) return -1;
    if (indexOf(state, x, y) !== -1) return -1;
    state.props.push({ type: type, x: x, y: y, rot: rotOf(rot) });
    return state.props.length - 1;
  }

  function move(state, index, x, y) {
    x = whole(x);
    y = whole(y);
    if (!state.props[index] || x === null || y === null || !onBoard(x, y)) return false;
    var other = indexOf(state, x, y);
    if (other !== -1 && other !== index) return false;
    state.props[index].x = x;
    state.props[index].y = y;
    return true;
  }

  function rotate(state, index) {
    if (!state.props[index]) return false;
    state.props[index].rot = (state.props[index].rot + 1) % 4;
    return true;
  }

  function remove(state, index) {
    if (!state.props[index]) return false;
    state.props.splice(index, 1);
    return true;
  }

  function clear(state) {
    state.props = [];
    return state.props;
  }

  // Isometric tile math. tileToScreen returns the tile's top corner.
  function tileToScreen(x, y, origin) {
    origin = origin || { x: 0, y: 0 };
    return {
      x: origin.x + (x - y) * (TILE_W / 2),
      y: origin.y + (x + y) * (TILE_H / 2)
    };
  }

  function screenToTile(px, py, origin) {
    origin = origin || { x: 0, y: 0 };
    var dx = (px - origin.x) / (TILE_W / 2);
    var dy = (py - origin.y) / (TILE_H / 2);
    return { x: Math.floor((dy + dx) / 2), y: Math.floor((dy - dx) / 2) };
  }

  function tileCenter(x, y, origin) {
    var top = tileToScreen(x, y, origin);
    return { x: top.x, y: top.y + TILE_H / 2 };
  }

  // Back to front: smaller x+y is farther away. Index keeps equal tiles stable.
  function drawOrder(props) {
    var order = [];
    for (var i = 0; i < props.length; i++) order.push(i);
    order.sort(function (a, b) {
      var pa = props[a];
      var pb = props[b];
      return (pa.x + pa.y) - (pb.x + pb.y) || pa.x - pb.x || a - b;
    });
    return order;
  }

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffled(list, rand) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  // Same seed, same house. The app passes a saved seed and then advances it.
  function randomHouse(state, seed) {
    var rand = rng(seedOf(seed));
    var props = [];
    var used = {};
    function add(type, x, y, rot) {
      if (!onBoard(x, y) || used[x + ',' + y]) return;
      used[x + ',' + y] = true;
      props.push({ type: type, x: x, y: y, rot: rotOf(rot) });
    }

    // A little house at the back, with a door, a side wall and a gate.
    add('wall', 1, 1, 0);
    add('wall', 2, 1, 0);
    add('door', 3, 1, 0);
    add('wall', 4, 1, 0);
    add('wall', 5, 1, 0);
    add('wall', 1, 2, 1);
    add('wall', 1, 3, 1);
    add('arch', 5, 2, 1);
    add('arch', 5, 3, 1);
    add('wall', 1, 4, 1);

    var bag = [
      'kiro-statue', 'candle', 'candle', 'pumpkin', 'pumpkin', 'ghost',
      'bat', 'bat', 'gravestone', 'gravestone', 'fence', 'tree',
      'lantern', 'cat', 'cauldron', 'well', 'wall', 'door'
    ];
    var free = [];
    for (var y = 0; y < ROWS; y++) {
      for (var x = 0; x < COLS; x++) {
        if (!used[x + ',' + y]) free.push({ x: x, y: y });
      }
    }
    free = shuffled(free, rand);
    bag = shuffled(bag, rand);
    for (var i = 0; i < bag.length && i < free.length; i++) {
      add(bag[i], free[i].x, free[i].y, Math.floor(rand() * 4));
    }

    state.props = props;
    state.seed = seedOf(seed);
    return state.props;
  }

  var AppLogic = {
    COLS: COLS,
    ROWS: ROWS,
    TILE_W: TILE_W,
    TILE_H: TILE_H,
    DEFAULT_SEED: DEFAULT_SEED,
    TYPES: TYPES,
    create: create,
    normalize: normalize,
    indexOf: indexOf,
    place: place,
    move: move,
    rotate: rotate,
    remove: remove,
    clear: clear,
    tileToScreen: tileToScreen,
    screenToTile: screenToTile,
    tileCenter: tileCenter,
    drawOrder: drawOrder,
    randomHouse: randomHouse
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AppLogic;
  else root.AppLogic = AppLogic;
})(typeof window !== 'undefined' ? window : globalThis);