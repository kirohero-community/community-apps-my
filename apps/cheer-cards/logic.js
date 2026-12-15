// Cheer Cards rules, with no DOM so node --test can require them.
(function (root) {
  'use strict';

  var MOODS = {
    birthday: { name: 'Birthday', picture: 'cake', color: 'white', size: 'medium' },
    remembrance: { name: 'Remembrance', picture: 'candle', color: 'green', size: 'medium' }
  };
  var SIZES = { small: 62, medium: 84, large: 108 };
  var MAX_CHARS = { top: 80, bottom: 80, message: 160 };

  var COLORS = {
    birthday: [
      { id: 'white', name: 'White', fill: '#ffffff', edge: '#161616' },
      { id: 'yellow', name: 'Yellow', fill: '#ffd23f', edge: '#161616' },
      { id: 'pink', name: 'Pink', fill: '#ff7aa2', edge: '#161616' },
      { id: 'black', name: 'Black', fill: '#171717', edge: '#ffffff' },
      { id: 'sky', name: 'Sky', fill: '#a2d2ff', edge: '#161616' }
    ],
    remembrance: [
      { id: 'green', name: 'Deep green', fill: '#2f4438', edge: '#edf0ea' },
      { id: 'charcoal', name: 'Charcoal', fill: '#333333', edge: '#edf0ea' },
      { id: 'navy', name: 'Navy', fill: '#2c3e50', edge: '#edf0ea' },
      { id: 'brown', name: 'Brown', fill: '#5a4632', edge: '#edf0ea' }
    ]
  };

  function create() {
    return {
      mood: 'birthday', picture: 'cake', top: 'HAPPY BIRTHDAY', bottom: 'Have a great day!',
      message: 'In loving memory', size: 'medium', color: 'white'
    };
  }

  function text(value, max) {
    return String(value == null ? '' : value).replace(/\s+\n/g, '\n').slice(0, max);
  }

  function colorFor(mood, id) {
    var list = COLORS[mood] || COLORS.birthday;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  function normalize(raw) {
    var base = create();
    if (!raw || typeof raw !== 'object') return base;
    var mood = raw.mood === 'remembrance' ? 'remembrance' : 'birthday';
    var size = SIZES[raw.size] ? raw.size : 'medium';
    return {
      mood: mood,
      picture: typeof raw.picture === 'string' && raw.picture ? raw.picture : MOODS[mood].picture,
      top: raw.top == null ? base.top : text(raw.top, MAX_CHARS.top),
      bottom: raw.bottom == null ? base.bottom : text(raw.bottom, MAX_CHARS.bottom),
      message: raw.message == null ? base.message : text(raw.message, MAX_CHARS.message),
      size: size,
      color: colorFor(mood, raw.color).id
    };
  }

  function normalizePicture(mood, id) {
    var P = root.CheerPictures;
    if (!P && typeof require !== 'undefined') {
      try { P = require('./pictures.js'); } catch (e) { P = null; }
    }
    if (P && P.byId) return P.byId(id).id;
    return id || MOODS[mood].picture;
  }

  // Split on spaces and hard breaks, then break any single word too wide.
  function wrapLines(value, maxWidth, measure) {
    var lines = [];
    String(value == null ? '' : value).split('\n').forEach(function (para) {
      var words = para.split(/\s+/).filter(Boolean);
      if (!words.length) { lines.push(''); return; }
      var line = '';
      words.forEach(function (word) {
        var parts = breakWord(word, maxWidth, measure);
        parts.forEach(function (part, index) {
          if (index > 0) { lines.push(line); line = part; return; }
          var next = line ? line + ' ' + part : part;
          if (line && measure(next) > maxWidth) { lines.push(line); line = part; }
          else line = next;
        });
      });
      lines.push(line);
    });
    return lines;
  }

  function breakWord(word, maxWidth, measure) {
    if (measure(word) <= maxWidth) return [word];
    var parts = [], rest = word;
    while (rest && measure(rest) > maxWidth) {
      var n = rest.length;
      while (n > 1 && measure(rest.slice(0, n)) > maxWidth) n--;
      parts.push(rest.slice(0, n));
      rest = rest.slice(n);
    }
    if (rest) parts.push(rest);
    return parts;
  }

  // Shrink the type until every wrapped line fits the box, then report it.
  function fitText(value, maxWidth, maxHeight, options) {
    var opts = options || {};
    var measure = opts.measure || function (s) { return s.length * 10; };
    var size = opts.size || 84;
    var min = opts.min || 32;
    var step = opts.step || 4;
    var lines, lineHeight, height;
    while (true) {
      lines = wrapLines(value, maxWidth, function (s) { return measure(s, size); });
      lineHeight = Math.round(size * 1.2);
      height = lines.length * lineHeight;
      if (height <= maxHeight || size <= min) break;
      size = Math.max(min, size - step);
    }
    return { lines: lines, fontSize: size, lineHeight: lineHeight, height: height, fits: height <= maxHeight };
  }

  function channel(value) {
    var c = parseInt(value, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }

  function luminance(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return 0.2126 * channel(h.slice(0, 2)) + 0.7152 * channel(h.slice(2, 4)) + 0.0722 * channel(h.slice(4, 6));
  }

  function contrastRatio(a, b) {
    var x = luminance(a), y = luminance(b);
    var hi = Math.max(x, y), lo = Math.min(x, y);
    return (hi + 0.05) / (lo + 0.05);
  }

  // Choose the preset with the strongest edge contrast on this mood's card.
  function bestColor(mood, background) {
    var list = COLORS[mood] || COLORS.birthday;
    var best = list[0], bestScore = -1;
    list.forEach(function (c) {
      var score = mood === 'remembrance' ? contrastRatio(c.fill, background) : contrastRatio(c.fill, c.edge);
      if (score > bestScore) { bestScore = score; best = c; }
    });
    return best;
  }

  var AppLogic = {
    MOODS: MOODS, SIZES: SIZES, COLORS: COLORS, MAX_CHARS: MAX_CHARS,
    create: create, normalize: normalize, normalizePicture: normalizePicture,
    colorFor: colorFor, wrapLines: wrapLines, fitText: fitText,
    contrastRatio: contrastRatio, bestColor: bestColor
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AppLogic;
  else root.AppLogic = AppLogic;
})(typeof window !== 'undefined' ? window : globalThis);