// Built-in card art, drawn here as vector paths. No photos, no outside images.
// Each picture uses four colour roles, so each mood gets its own palette.
(function (root) {
  'use strict';

  var PALETTES = {
    birthday: { bg: '#fff3d6', a: '#ef476f', b: '#ffd166', c: '#06a77d', line: '#382a22' },
    remembrance: { bg: '#edf0ea', a: '#8fa69a', b: '#c7b8a3', c: '#93a8b5', line: '#454a45' }
  };

  var PICTURES = [
    {
      id: 'cake', name: 'Cake',
      shapes: [
        { d: 'M15 168 H185', stroke: 'line', w: 8 },
        { d: 'M45 90 H155 V158 Q155 170 143 170 H57 Q45 170 45 158 Z', fill: 'a', stroke: 'line', w: 5 },
        { d: 'M45 90 H155 V110 Q140 126 125 110 Q110 126 95 110 Q80 126 65 110 Q50 126 45 110 Z', fill: 'b', stroke: 'line', w: 5 },
        { d: 'M95 48 H105 V88 H95 Z', fill: 'c', stroke: 'line', w: 4 },
        { d: 'M100 44 C90 35 99 25 100 22 C101 25 110 35 100 44 Z', fill: 'b', stroke: 'line', w: 4 }
      ]
    },
    {
      id: 'balloons', name: 'Balloons',
      shapes: [
        { d: 'M60 100 Q72 140 60 182 M120 90 Q108 140 126 182 M105 145 Q94 166 105 186', stroke: 'line', w: 4 },
        { d: 'M60 32 C32 32 34 88 60 100 C86 88 88 32 60 32 Z', fill: 'a', stroke: 'line', w: 5 },
        { d: 'M120 22 C92 22 94 78 120 90 C146 78 148 22 120 22 Z', fill: 'b', stroke: 'line', w: 5 },
        { d: 'M105 88 C83 88 85 132 105 145 C125 132 127 88 105 88 Z', fill: 'c', stroke: 'line', w: 5 }
      ]
    },
    {
      id: 'confetti', name: 'Confetti',
      shapes: [
        { d: 'M30 40 l16 9 M55 22 l-5 18 M150 28 l13 11 M172 60 l-18 4 M38 120 l18 0 M148 132 l16 -11 M90 52 l0 20 M108 148 l13 9 M28 170 l16 -7 M164 166 l12 -13', stroke: 'line', w: 8 },
        { d: 'M82 26 a7 7 0 1 0 .1 0 M176 108 a7 7 0 1 0 .1 0 M52 160 a7 7 0 1 0 .1 0 M132 76 a7 7 0 1 0 .1 0', fill: 'a', stroke: 'line', w: 3 },
        { d: 'M30 80 l20 0 M146 172 l20 0 M104 104 l18 0 M70 70 l14 0', stroke: 'c', w: 8 }
      ]
    },
    {
      id: 'gift', name: 'Gift',
      shapes: [
        { d: 'M40 82 H160 V164 H40 Z', fill: 'a', stroke: 'line', w: 5 },
        { d: 'M32 58 H168 V88 H32 Z', fill: 'b', stroke: 'line', w: 5 },
        { d: 'M91 58 H109 V164 H91 Z', fill: 'c' },
        { d: 'M100 58 C72 60 60 42 73 31 C88 19 100 41 100 58 C100 41 112 19 127 31 C140 42 128 60 100 58 Z', fill: 'c', stroke: 'line', w: 5 }
      ]
    },
    {
      id: 'candle', name: 'Candle',
      shapes: [
        { d: 'M60 168 H140', stroke: 'line', w: 8 },
        { d: 'M75 86 H125 V162 Q125 168 119 168 H81 Q75 168 75 162 Z', fill: 'b', stroke: 'line', w: 5 },
        { d: 'M75 86 C75 74 125 74 125 86', fill: 'a', stroke: 'line', w: 5 },
        { d: 'M100 70 C85 53 96 33 100 23 C104 33 115 53 100 70 Z', fill: 'a', stroke: 'line', w: 5 },
        { d: 'M100 54 C96 47 99 39 100 36 C101 39 104 47 100 54 Z', fill: 'b' }
      ]
    },
    {
      id: 'flowers', name: 'Flowers',
      shapes: [
        { d: 'M100 176 Q94 126 100 82 M68 176 Q80 130 70 100 M132 176 Q120 132 134 104', stroke: 'line', w: 5 },
        { d: 'M96 134 Q62 118 54 148 Q84 158 96 134 Z', fill: 'c', stroke: 'line', w: 4 },
        { d: 'M104 146 Q138 130 146 158 Q116 168 104 146 Z', fill: 'c', stroke: 'line', w: 4 },
        { d: 'M100 20 a16 16 0 1 0 .1 0 M136 44 a16 16 0 1 0 .1 0 M136 80 a16 16 0 1 0 .1 0 M100 104 a16 16 0 1 0 .1 0 M64 80 a16 16 0 1 0 .1 0 M64 44 a16 16 0 1 0 .1 0', fill: 'a', stroke: 'line', w: 4 },
        { d: 'M100 50 a13 13 0 1 0 .1 0', fill: 'b', stroke: 'line', w: 4 }
      ]
    },
    {
      id: 'lantern', name: 'Lantern',
      shapes: [
        { d: 'M85 32 Q85 10 100 10 Q115 10 115 32', stroke: 'line', w: 6 },
        { d: 'M73 28 H127 L137 50 H63 Z', fill: 'c', stroke: 'line', w: 5 },
        { d: 'M63 50 H137 L147 138 Q149 154 132 154 H68 Q51 154 53 138 Z', fill: 'a', stroke: 'line', w: 5 },
        { d: 'M80 66 H120 L128 134 H72 Z', fill: 'b' },
        { d: 'M68 154 H132 L126 172 H74 Z', fill: 'c', stroke: 'line', w: 5 }
      ]
    },
    {
      id: 'dove', name: 'Dove',
      shapes: [
        { d: 'M34 122 C66 92 118 92 150 114 C132 154 72 162 34 122 Z', fill: 'b', stroke: 'line', w: 5 },
        { d: 'M66 118 Q96 60 152 78 Q128 118 78 136 Z', fill: 'a', stroke: 'line', w: 5 },
        { d: 'M144 96 a15 15 0 1 0 .1 0', fill: 'b', stroke: 'line', w: 5 },
        { d: 'M157 94 l22 8 -22 8 Z', fill: 'c', stroke: 'line', w: 4 },
        { d: 'M149 93 a2.5 2.5 0 1 0 .1 0', fill: 'line' },
        { d: 'M172 120 Q152 148 118 152', stroke: 'line', w: 4 },
        { d: 'M158 132 Q142 126 138 140 Q152 146 158 132 Z M140 146 Q126 140 122 152 Q136 158 140 146 Z', fill: 'c', stroke: 'line', w: 3 }
      ]
    },
    {
      id: 'tree', name: 'Tree',
      shapes: [
        { d: 'M91 108 H109 L116 174 H84 Z', fill: 'b', stroke: 'line', w: 5 },
        { d: 'M100 44 a40 40 0 1 0 .1 0 M58 86 a35 35 0 1 0 .1 0 M142 86 a35 35 0 1 0 .1 0', fill: 'a', stroke: 'line', w: 5 },
        { d: 'M38 176 H162', stroke: 'line', w: 8 }
      ]
    },
    {
      id: 'heart', name: 'Heart',
      shapes: [
        { d: 'M100 172 C80 152 30 126 30 81 C30 46 70 30 100 66 C130 30 170 46 170 81 C170 126 120 152 100 172 Z', fill: 'a', stroke: 'line', w: 6 },
        { d: 'M58 70 C60 54 78 48 88 60', stroke: 'b', w: 9 }
      ]
    }
  ];

  function byId(id) {
    for (var i = 0; i < PICTURES.length; i++) if (PICTURES[i].id === id) return PICTURES[i];
    return PICTURES[0];
  }

  function svg(pic, palette) {
    var body = pic.shapes.map(function (s) {
      var fill = s.fill ? (s.fill === 'none' ? 'none' : palette[s.fill]) : 'none';
      var stroke = s.stroke ? palette[s.stroke] : 'none';
      return '<path d="' + s.d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (s.w || 0) +
        '" stroke-linecap="round" stroke-linejoin="round"/>';
    }).join('');
    return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  // Browser only: paint the same paths on a 200 x 200 area scaled to size.
  function draw(ctx, pic, x, y, size, palette) {
    if (typeof Path2D === 'undefined') return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 200, size / 200);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    pic.shapes.forEach(function (s) {
      var path = new Path2D(s.d);
      if (s.fill && s.fill !== 'none') {
        ctx.fillStyle = palette[s.fill];
        ctx.fill(path);
      }
      if (s.stroke) {
        ctx.strokeStyle = palette[s.stroke];
        ctx.lineWidth = s.w || 1;
        ctx.stroke(path);
      }
    });
    ctx.restore();
  }

  var api = { PALETTES: PALETTES, PICTURES: PICTURES, byId: byId, svg: svg, draw: draw };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CheerPictures = api;
})(typeof window !== 'undefined' ? window : globalThis);