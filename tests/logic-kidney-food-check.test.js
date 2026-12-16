// Kidney Food Check logic tests. Run with the shell logic suite.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const Data = require('../apps/kidney-food-check/data.js');
const L = require('../apps/kidney-food-check/logic.js');

const keys = ['sodium', 'potassium', 'phosphorus', 'protein'];

function fake(values) {
  return { id: 'fake', name: 'Fake', type: 'food', serving: '100 g', values: values, source: { name: 'test', foodId: '0', url: 'x', note: 'test' } };
}

test('the food list is baked in with official values and sources', () => {
  assert.ok(Data.items.length >= 50, 'at least 50 sourced items');
  const seen = new Set();
  for (const item of Data.items) {
    assert.ok(!seen.has(item.id), item.id + ' is unique');
    seen.add(item.id);
    assert.ok(L.TYPES.includes(item.type), item.id + ' has a valid type');
    assert.ok(item.name.length > 1, item.id + ' has a name');
    assert.ok(item.serving.length > 1, item.id + ' has a serving');
    assert.ok(Array.isArray(item.aliases) && item.aliases.length > 0, item.id + ' has search aliases');
    assert.ok(item.source && item.source.name && item.source.foodId && item.source.url, item.id + ' has a source');
    for (const k of keys) {
      assert.equal(typeof item.values[k], 'number', item.id + ' ' + k + ' is a number');
      assert.ok(isFinite(item.values[k]) && item.values[k] >= 0, item.id + ' ' + k + ' is not negative');
    }
  }
  assert.ok(Data.items.some((i) => i.type === 'snack'), 'snacks are included');
  assert.ok(Data.items.some((i) => i.type === 'drink'), 'drinks are included');
  assert.ok(Data.items.some((i) => i.type === 'food'), 'foods are included');
});

test('search and autocomplete match English and Malay names', () => {
  const names = (q) => L.search(q, 8).map((i) => i.name);
  assert.ok(names('nasi lemak').includes('Nasi Lemak'));
  assert.ok(names('NASI LEMAK').includes('Nasi Lemak'));
  assert.ok(names('mee goreng').includes('Mee Goreng'));
  assert.ok(names('burger ayam').includes('Burger Ayam (Chicken Burger)'));
  assert.ok(names('teh tarik').includes('Teh Tarik (Tea with Milk)'));
  assert.ok(names('kuih').length > 0);
  assert.ok(L.search('kuih', 8).every((i) => (i.name + ' ' + i.aliases.join(' ')).toLowerCase().includes('kuih')));
  assert.ok(names('roti canai').includes('Roti Canai'));
  assert.deepEqual(L.search('', 8), []);
  assert.deepEqual(L.search('zzzznotafood', 8), []);
  assert.ok(L.search('nasi', 3).length <= 3, 'limit is respected');
});

test('snack search understands brands, apostrophes and common words', () => {
  const names = (q) => L.search(q, 50).map((i) => i.name);
  assert.ok(names('mister potato').includes('Keropok Ubi Kentang (Potato Chips)'));
  assert.ok(names('lays').includes('Keropok Ubi Kentang (Potato Chips)'));
  assert.ok(names('lay\'s').includes('Keropok Ubi Kentang (Potato Chips)'));
  assert.ok(names('potato chips').includes('Keropok Ubi Kentang (Potato Chips)'));
  assert.ok(names('jacobs').includes('Biskut Krim Kraker (Cream Crackers)'));
  assert.ok(names('jacob\'s').includes('Biskut Krim Kraker (Cream Crackers)'));
  assert.ok(names('hup seng').includes('Biskut Krim Kraker (Cream Crackers)'));
  assert.ok(names('marie').includes('Biskut Marie (Marie Biscuits)'));
  const kerepek = L.search('kerepek', 50);
  assert.ok(kerepek.length >= 8, 'the generic word finds every chip-like snack');
  assert.ok(kerepek.every((i) => (i.name + ' ' + i.aliases.join(' ')).toLowerCase().includes('kerepek')));
});

test('the snack list has at least 70 sourced items', () => {
  const snacks = Data.items.filter((i) => i.type === 'snack');
  assert.ok(Data.items.length >= 191, 'at least 191 sourced items');
  assert.ok(snacks.length >= 70, 'at least 70 snacks');
});

test('the raw ingredient group has 42 items with official values', () => {
  const count = (type) => Data.items.filter((i) => i.type === type).length;
  assert.equal(count('raw'), 42);
  assert.equal(count('food'), 65);
  assert.equal(count('drink'), 11);
  assert.equal(count('snack'), 73);
  assert.equal(Data.items.length, 191);
  const raw = Data.items.filter((i) => i.type === 'raw');
  for (const item of raw) {
    assert.equal(item.serving, '100 g', item.id + ' is weighed raw');
    assert.ok(item.source.foodId && item.source.url, item.id + ' has a source');
    assert.ok(L.TYPES.includes('raw'), 'raw is a valid type');
  }
});

test('raw ingredients are found by English and Malay names', () => {
  for (const q of ['spinach', 'bayam', 'cucumber', 'timun', 'tomato', 'potato', 'chicken', 'beef']) {
    const hits = L.search(q, 8);
    assert.ok(hits.some((i) => i.type === 'raw'), q + ' finds a raw ingredient in the first 8 results');
  }
  assert.ok(L.search('spinach', 8).some((i) => i.name === 'Bayam (Spinach)'));
  assert.ok(L.search('cucumber', 8).some((i) => i.name === 'Timun (Cucumber)'));
  assert.ok(L.search('tomato', 8).some((i) => i.name === 'Tomato'));
  assert.ok(L.search('potato', 8).some((i) => i.name === 'Ubi Kentang (Potato)'));
  assert.ok(L.search('chicken', 8).some((i) => i.name === 'Ayam (Chicken Breast)'));
  assert.ok(L.search('beef', 8).some((i) => i.name === 'Daging Lembu (Beef)'));
});

test('Low, Medium and High cut-offs use the published edges', () => {
  assert.equal(L.band('sodium', 140), 'Low');
  assert.equal(L.band('sodium', 141), 'Medium');
  assert.equal(L.band('sodium', 399), 'Medium');
  assert.equal(L.band('sodium', 400), 'High');
  assert.equal(L.band('potassium', 300), 'Low');
  assert.equal(L.band('potassium', 301), 'Medium');
  assert.equal(L.band('potassium', 599), 'Medium');
  assert.equal(L.band('potassium', 600), 'High');
  assert.equal(L.band('phosphorus', 150), 'Low');
  assert.equal(L.band('phosphorus', 151), 'Medium');
  assert.equal(L.band('phosphorus', 299), 'Medium');
  assert.equal(L.band('phosphorus', 300), 'High');
  assert.equal(L.band('protein', 8, 'nonDialysis'), 'Low');
  assert.equal(L.band('protein', 8.1, 'nonDialysis'), 'Medium');
  assert.equal(L.band('protein', 20, 'nonDialysis'), 'Medium');
  assert.equal(L.band('protein', 20.1, 'nonDialysis'), 'High');
  assert.equal(L.band('protein', 16, 'dialysis'), 'Low');
  assert.equal(L.band('protein', 16.1, 'dialysis'), 'Medium');
  assert.equal(L.band('protein', 40, 'dialysis'), 'Medium');
  assert.equal(L.band('protein', 40.1, 'dialysis'), 'High');
  assert.equal(L.band('protein', 30, 'nonDialysis'), 'High');
  assert.equal(L.band('protein', 30, 'dialysis'), 'Medium');
});

test('any High nutrient marks Avoid in the selected protein mode', () => {
  const highSodium = fake({ sodium: 400, potassium: 0, phosphorus: 0, protein: 0 });
  const highProtein = fake({ sodium: 0, potassium: 0, phosphorus: 0, protein: 30 });
  const medium = fake({ sodium: 399, potassium: 599, phosphorus: 299, protein: 20 });
  assert.equal(L.isAvoid(highSodium, 'nonDialysis'), true);
  assert.equal(L.isAvoid(highProtein, 'nonDialysis'), true);
  assert.equal(L.isAvoid(highProtein, 'dialysis'), false);
  assert.equal(L.isAvoid(medium, 'nonDialysis'), false);
  assert.equal(L.isAvoid(medium, 'dialysis'), false);
  assert.equal(L.isAvoid(L.byId('myfcd-600'), 'nonDialysis'), true, 'Mee Goreng is Avoid for sodium');
  assert.equal(L.isAvoid(L.byId('myfcd-609'), 'nonDialysis'), false, 'Nasi Lemak has no High mark');
});

test('alternatives are the same type, lower rated, and not Avoid', () => {
  const mee = L.byId('myfcd-600');
  const alt = L.alternatives(mee, 'nonDialysis', 3);
  assert.ok(alt.length > 0, 'an Avoid food has alternatives');
  const rank = { Low: 0, Medium: 1, High: 2 };
  for (const item of alt) {
    assert.equal(item.type, mee.type);
    assert.notEqual(item.id, mee.id);
    assert.equal(L.isAvoid(item, 'nonDialysis'), false);
    const own = L.rate(mee, 'nonDialysis');
    const r = L.rate(item, 'nonDialysis');
    for (const k of keys) assert.ok(rank[r[k]] <= rank[own[k]], item.id + ' is not worse on ' + k);
  }
  for (const item of Data.items) {
    for (const mode of ['nonDialysis', 'dialysis']) {
      if (!L.isAvoid(item, mode)) continue;
      for (const other of L.alternatives(item, mode, 3)) {
        assert.equal(other.type, item.type);
        assert.equal(L.isAvoid(other, mode), false);
      }
    }
  }
});

test('the app files never use the banned word and keep the disclaimer', () => {
  for (const file of ['index.html', 'logic.js', 'app.js', 'data.js', 'template.css']) {
    const text = fs.readFileSync(path.join(ROOT, 'apps/kidney-food-check', file), 'utf8');
    assert.doesNotMatch(text, /\bplay\b/i, file + ' has no banned word');
  }
  const html = fs.readFileSync(path.join(ROOT, 'apps/kidney-food-check/index.html'), 'utf8');
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /General guide only\. Ask your doctor or dietitian\./);
});
