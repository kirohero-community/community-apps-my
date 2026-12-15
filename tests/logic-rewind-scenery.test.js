// Rewind Runner backdrop: parallax wraps, layers move at different depths,
// and reduced motion pins the whole skyline.
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../apps/rewind-runner/scenery.js');

test('parallax offset wraps within one mountain tile', () => {
  assert.equal(S.parallaxOffset(0, 0.1, 480), 0);
  assert.equal(S.parallaxOffset(100, 0.1, 480), -10);
  assert.equal(S.parallaxOffset(5000, 0.1, 480), -20);
  assert.equal(S.parallaxOffset(-100, 0.1, 480), -470);
});

test('at least three layers drift at different speeds', () => {
  assert.ok(S.LAYERS.length >= 3);
  const offsets = S.LAYERS.map((layer) => S.layerOffset(1200, layer, false));
  assert.equal(new Set(offsets).size, S.LAYERS.length);
  assert.ok(offsets.every((offset) => offset < 0));
});

test('reduced motion holds every background layer still', () => {
  for (const layer of S.LAYERS) {
    assert.equal(S.layerOffset(0, layer, true), 0);
    assert.equal(S.layerOffset(1200, layer, true), 0);
    assert.equal(S.layerOffset(8800, layer, true), 0);
  }
});