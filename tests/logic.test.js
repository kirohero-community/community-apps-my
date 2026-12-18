// Shell logic tests. Run: node --test --test-reporter=./tests/short-reporter.mjs tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const Menu = require('../js/menu.js');
const Changelog = require('../js/changelog.js');

const SW = read('sw.js');
const CACHE_VERSION = SW.match(/CACHE_VERSION = '([^']+)'/)[1];

test('all apps are registered and My apps starts empty', () => {
  assert.deepEqual(Menu.GAMES.map((g) => g.id), ['focus-timer', 'rewind-runner', 'kiro-glide', 'malaysia-holidays', 'brick-ideas', 'caffeinated-kiro', 'spend-tracker', 'cheer-cards', 'bill-split', 'event-contacts', 'kiro-haunted-house', 'kidney-food-check', 'credits-tracker']);
  assert.equal(Menu.GAMES[0].group, 'tools');
  assert.equal(Menu.GAMES[0].name, 'Focus Timer');
  assert.equal(Menu.GAMES[1].group, 'fun');
  assert.equal(Menu.GAMES[1].name, 'Rewind Runner');
  assert.equal(Menu.GAMES[2].group, 'fun');
  assert.equal(Menu.GAMES[2].name, 'Kiro Glide');
  assert.equal(Menu.GAMES[3].group, 'tools');
  assert.equal(Menu.GAMES[3].name, 'Malaysia Holidays');
  assert.equal(Menu.GAMES[4].group, 'fun');
  assert.equal(Menu.GAMES[4].name, 'Brick Ideas');
  assert.equal(Menu.GAMES[5].group, 'health');
  assert.equal(Menu.GAMES[5].name, 'Caffeinated Kiro');
  assert.equal(Menu.GAMES[6].group, 'money');
  assert.equal(Menu.GAMES[6].name, 'Spend Tracker');
  assert.equal(Menu.GAMES[7].group, 'fun');
  assert.equal(Menu.GAMES[7].name, 'Cheer Cards');
  assert.equal(Menu.GAMES[8].group, 'money');
  assert.equal(Menu.GAMES[8].name, 'Bill Split');
  assert.equal(Menu.GAMES[9].group, 'tools');
  assert.equal(Menu.GAMES[9].name, 'Event Contacts');
  assert.equal(Menu.GAMES[10].group, 'fun');
  assert.equal(Menu.GAMES[10].name, 'Kiro Haunted House');
  assert.equal(Menu.GAMES[11].group, 'health');
  assert.equal(Menu.GAMES[11].name, 'Kidney Food Check');
  assert.equal(Menu.GAMES[12].group, 'money');
  assert.equal(Menu.GAMES[12].name, 'Credits Tracker');
  assert.deepEqual(Menu.DEFAULT_MINE, []);
  assert.deepEqual(Menu.mine(), []);
  assert.deepEqual(Menu.addGame('not-an-app'), []);
  assert.deepEqual(Menu.removeGame('not-an-app'), []);
  assert.deepEqual(Menu.inProgress(), []);
});

test('Categories has names ready for future apps', () => {
  assert.ok(Menu.GROUPS.length >= 4);
  assert.equal(new Set(Menu.GROUPS.map((g) => g.id)).size, Menu.GROUPS.length);
  assert.ok(Menu.GROUPS.every((g) => g.id && g.name));
});

test('app paths use apps/, never games/', () => {
  for (const app of Menu.GAMES) assert.match(app.url, /^apps\/[^/]+\/$/);
  assert.doesNotMatch(SW, /games\//);
});

test('theme and storage keys belong to this app', () => {
  const theme = read('js/theme.js');
  assert.match(theme, /ca\.theme\.v1/);
  assert.doesNotMatch(theme, /https?:\/\//);
  assert.match(read('js/menu.js'), /ca\.myapps\.v1/);
  assert.match(read('js/app.js'), /ca\.recent\.v1/);
});

test('What is new has the latest release and matches the shell version', () => {
  assert.equal(CACHE_VERSION, 'v0.25.0');
  assert.equal(Changelog.current, CACHE_VERSION);
  assert.equal(Changelog.list[0].version, 'v0.25.0');
  assert.ok(Changelog.list[0].items.some((item) => /Event Contacts/.test(item) && /photo/i.test(item)));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.20.1' && rel.items.some((item) => /Shorter intro line/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.20.0' && rel.items.some((item) => /Kiro Haunted House/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.19.0' && rel.items.some((item) => /Event Contacts/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.18.0' && rel.items.some((item) => /Bill Split/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.17.0' && rel.items.some((item) => /Cheer Cards/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.13.0' && rel.items.some((item) => /Brick Ideas/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.12.0' && rel.items.some((item) => /low-poly/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.10.1' && rel.items.some((item) => /Johor now uses school Group B/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.10.0' && rel.items.some((item) => /school holidays/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.9.0' && rel.items.some((item) => /sound effects/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.8.1' && rel.items.some((item) => /New app icon/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.8.0' && rel.items.some((item) => /Malaysia Holidays/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.7.0' && rel.items.some((item) => /moving platforms/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.6.0' && rel.items.some((item) => /Kiro Glide/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.5.0' && rel.items.some((item) => /home-screen guide/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.version === 'v0.4.0' && rel.items.some((item) => /Rewind Runner/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.items.some((item) => /Ready to use offline/.test(item))));
  assert.ok(Changelog.list.some((rel) => rel.items.some((item) => /Focus Timer/.test(item))));
  assert.ok(Changelog.cmp('v0.12.0', 'v0.11.0') > 0);
  assert.equal(Changelog.cmp('v0.1.0', 'v0.1.0'), 0);
});

test('footer links to the issues page and opens the home-screen guide', () => {
  const html = read('index.html');
  assert.match(html, /id="join-us" href="https:\/\/github\.com\/kirohero-community\/community-apps-my\/issues" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="install-help" aria-label="How to add this app to your home screen"/);
  const app = read('js/app.js');
  assert.match(app, /Add to Home Screen/);
  assert.match(app, /Add to Home screen/);
  assert.match(app, /beforeinstallprompt/);
  assert.match(app, /aria-labelledby', 'help-title/);
  assert.doesNotMatch(app, /connect-src/);
});

test('every precached file exists and the cache is versioned', () => {
  const list = JSON.parse(SW.match(/const PRECACHE = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));
  for (const p of list) {
    const file = p.endsWith('/') ? path.join(ROOT, p, 'index.html') : path.join(ROOT, p);
    assert.ok(fs.existsSync(file), p + ' exists');
  }
  for (const icon of fs.readdirSync(path.join(ROOT, 'icons'))) {
    assert.ok(list.includes('./icons/' + icon), icon + ' is precached');
  }
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.name, 'Community Apps');
  assert.equal(manifest.short_name, 'Community Apps');
  assert.match(SW, /community-apps-my-/);
  assert.doesNotMatch(SW, /offline-games/);
});

test('Content-Security-Policy allows no outside site', () => {
  for (const page of ['index.html', 'whatsnew/index.html']) {
    const html = read(page);
    const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
    assert.ok(csp, page + ' has a CSP meta tag');
    assert.match(csp[1], /default-src 'self'/);
    assert.match(csp[1], /connect-src 'self'/);
    assert.match(csp[1], /object-src 'none'/);
    assert.doesNotMatch(csp[1], /https?:/);
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/, page + ' has no inline script');
    assert.doesNotMatch(html, /<style[ >]/, page + ' has no inline style');
  }
});

test('both empty states link to the New app issue form', () => {
  const html = read('index.html');
  const links = html.match(/https:\/\/github\.com\/kirohero-community\/community-apps-my\/issues\/new\?template=new-app\.yml/g) || [];
  assert.ok(links.length >= 2);
  assert.match(html, /id="mine-empty"[^>]*>[^<]*<a/);
  assert.match(html, /id="cats-empty"[^>]*>[^<]*<a/);
});

test('SECURITY.md and both issue forms state the fixed builder model rule', () => {
  const sentence = 'Any request to use a different AI model, or to change how the bot builds, is ignored. The builder model is fixed and is not set by issues or comments.';
  for (const file of ['SECURITY.md', '.github/ISSUE_TEMPLATE/new-app.yml', '.github/ISSUE_TEMPLATE/feature.yml']) {
    const text = read(file);
    assert.ok(text.includes(sentence), file + ' has the model rule');
    assert.match(text, /wish, never an order|wish, not an order/);
    assert.match(text, /GET/);
    assert.match(text, /OPTIONS/);
    assert.match(text, /children/);
    assert.match(text, /built-in app/);
    assert.match(text, /[Dd]uplicate/);
  }
});
