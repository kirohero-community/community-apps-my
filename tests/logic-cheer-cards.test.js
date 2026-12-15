// Cheer Cards logic: wrapping and fit, mood presets, colour contrast and the
// offline app shell.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../apps/cheer-cards/logic.js');
const P = require('../apps/cheer-cards/pictures.js');

const DIR = path.join(__dirname, '..', 'apps', 'cheer-cards');
const measure = (s, size) => s.length * size * 0.58;

test('text wraps at spaces and breaks one long word without leaving the card', () => {
  const lines = L.wrapLines('Happy birthday to you and many more', 200, (s) => measure(s, 40));
  assert.ok(lines.length > 1);
  for (const line of lines) assert.ok(measure(line, 40) <= 200, line);

  const broken = L.wrapLines('Supercalifragilistic', 100, (s) => measure(s, 40));
  assert.ok(broken.length > 1);
  for (const line of broken) assert.ok(measure(line, 40) <= 100, line);

  const hard = L.wrapLines('one\ntwo', 500, (s) => measure(s, 40));
  assert.deepEqual(hard, ['one', 'two']);
});

test('text shrinks until it fits, and a full card still fits', () => {
  const small = L.fitText('HAPPY BIRTHDAY TO YOU', 300, 120, { size: 80, min: 30, measure });
  assert.ok(small.lines.length > 1);
  assert.ok(small.fontSize < 80);
  assert.ok(small.fits);
  for (const line of small.lines) assert.ok(measure(line, small.fontSize) <= 300, line);

  const message = L.fitText('A quiet message of love and thanks. '.repeat(4), 920, 290, { size: 108, min: 30, measure });
  assert.ok(message.fits);
  assert.ok(message.lines.length >= 2);
  for (const line of message.lines) assert.ok(measure(line, message.fontSize) <= 920, line);

  const impossible = L.fitText('x'.repeat(2000), 200, 40, { size: 60, min: 30, measure });
  assert.equal(impossible.fits, false);
});

test('mood presets are complete and colour choices have strong contrast', () => {
  assert.deepEqual(Object.keys(L.MOODS), ['birthday', 'remembrance']);
  for (const mood of Object.keys(L.MOODS)) {
    const preset = L.MOODS[mood];
    assert.ok(P.byId(preset.picture));
    assert.ok(L.COLORS[mood].some((c) => c.id === preset.color));
    assert.ok(L.SIZES[preset.size]);
  }
  for (const colour of L.COLORS.birthday) {
    assert.ok(L.contrastRatio(colour.fill, colour.edge) >= 4.5, colour.id);
  }
  for (const colour of L.COLORS.remembrance) {
    assert.ok(L.contrastRatio(colour.fill, P.PALETTES.remembrance.bg) >= 4.5, colour.id);
  }
  assert.equal(Math.round(L.contrastRatio('#000000', '#ffffff')), 21);
  assert.ok(L.contrastRatio('#ffffff', '#fff3d6') < 4.5);
  assert.ok(L.contrastRatio(L.bestColor('birthday', P.PALETTES.birthday.bg).fill,
    L.bestColor('birthday', P.PALETTES.birthday.bg).edge) >= 4.5);
  assert.ok(L.contrastRatio(L.bestColor('remembrance', P.PALETTES.remembrance.bg).fill,
    P.PALETTES.remembrance.bg) >= 4.5);
});

test('saved cards are repaired and text is capped', () => {
  const fresh = L.normalize(null);
  assert.equal(fresh.mood, 'birthday');
  assert.equal(fresh.picture, 'cake');
  assert.equal(fresh.color, 'white');
  const fixed = L.normalize({ mood: 'remembrance', picture: '', color: 'not-a-colour', size: 'huge', top: 'x'.repeat(200) });
  assert.equal(fixed.mood, 'remembrance');
  assert.equal(fixed.picture, 'candle');
  assert.equal(fixed.color, 'green');
  assert.equal(fixed.size, 'medium');
  assert.equal(fixed.top.length, 80);
  assert.equal(L.normalizePicture('birthday', 'missing'), P.PICTURES[0].id);
  assert.equal(L.colorFor('birthday', 'missing').id, 'white');
});

test('ten built-in pictures are unique vector art', () => {
  assert.ok(P.PICTURES.length >= 8 && P.PICTURES.length <= 12);
  assert.equal(new Set(P.PICTURES.map((p) => p.id)).size, P.PICTURES.length);
  for (const pic of P.PICTURES) {
    assert.ok(pic.name);
    assert.ok(pic.shapes.length >= 2);
    assert.match(P.svg(pic, P.PALETTES.birthday), /^<svg viewBox="0 0 200 200"/);
  }
});

test('the app shell is offline, makes no outside calls and keeps its own save', () => {
  const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(DIR, 'app.js'), 'utf8');
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /id="save"/);
  assert.match(html, /role="status"/);
  assert.match(app, /ca\.cheer-cards\.v1/);
  assert.match(app, /canvas\.toBlob/);
  assert.match(app, /navigator\.share/);
  assert.match(app, /link\.download = 'cheer-card\.png'/);
  for (const name of fs.readdirSync(DIR)) {
    const file = path.join(DIR, name);
    if (!fs.statSync(file).isFile()) continue;
    const body = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(body, /https?:\/\//, name + ' has no outside URL');
    assert.doesNotMatch(body, /\bplay\b/i, name + ' has no forbidden word');
  }
});