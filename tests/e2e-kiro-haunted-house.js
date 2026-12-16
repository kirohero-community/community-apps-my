// Browser checks for Kiro Haunted House: phone layouts, building, seeded
// random house, saves, offline use and no outside requests. Dev-only.
// Run: NODE_PATH=<dir with node_modules/playwright> E2E_CHROME=<chromium> node tests/e2e-kiro-haunted-house.js
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tests', 'out-kiro-haunted-house');
const SHOTS = path.join(OUT, 'shots');
const REPORT_SHOT = '/home/kuettai/.kiro/crew/workspace-member-ergocommunity/reports/build-30-haunted-house.png';
let PORT = +process.env.E2E_PORT || 8700 + Math.floor(Math.random() * 100);
if (PORT === 8765) PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/${path.basename(ROOT)}/`;
const APP = BASE + 'apps/kiro-haunted-house/';
const KEY = 'ca.kiro-haunted-house.v1';
const BG = { light: 'rgb(235, 235, 232)', dark: 'rgb(18, 18, 18)' };
let failures = 0;
function check(ok, msg) {
  console.log((ok ? 'PASS ' : 'FAIL ') + msg);
  if (!ok) failures++;
}
const ready = (page) => page.waitForFunction(
  () => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'),
  null, { timeout: 15000 });
const saved = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEY);

async function tilePoint(page, x, y) {
  return page.evaluate(({ x, y }) => {
    const L = window.AppLogic;
    const c = L.tileCenter(x, y, { x: 288, y: 100 });
    const r = document.getElementById('floor').getBoundingClientRect();
    return { x: r.left + c.x * r.width / 576, y: r.top + c.y * r.height / 372 };
  }, { x, y });
}

async function tapTile(page, x, y) {
  await page.locator('#floor').scrollIntoViewIfNeeded();
  const p = await tilePoint(page, x, y);
  await page.touchscreen.tap(p.x, p.y);
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.mkdirSync(path.dirname(REPORT_SHOT), { recursive: true });
  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1',
    '--directory', path.dirname(ROOT)], { stdio: 'ignore' });
  process.on('exit', () => server.kill());
  await new Promise((r) => setTimeout(r, 800));
  const browser = await chromium.launch(process.env.E2E_CHROME ? { executablePath: process.env.E2E_CHROME } : {});
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, colorScheme: 'light', reducedMotion: 'reduce'
  });
  const page = await context.newPage();
  const errors = [], requested = new Set();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  context.on('request', (r) => requested.add(r.url()));

  for (let i = 0; i < 20; i++) {
    const res = await page.goto(BASE).catch(() => null);
    if (res && res.ok()) break;
    await new Promise((r) => setTimeout(r, 250));
  }
  await ready(page);
  await page.goto(APP);
  await page.waitForSelector('#floor');
  await ready(page);
  check(await page.locator('#props button[data-type]').count() === 15, '15 props are ready to place');
  check(await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content').then((c) => /connect-src 'none'/.test(c)), 'app CSP blocks every connection');
  check(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'reduced motion is on for the test browser');
  check(await page.getAttribute('#rotate', 'aria-label') === null && await page.locator('#rotate').isDisabled() && await page.locator('#remove').isDisabled(), 'rotate and remove start disabled');

  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('ca.theme.v1', t), theme);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(APP);
      await page.waitForSelector('#floor');
      const fit = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        theme: document.documentElement.getAttribute('data-theme'),
        bg: getComputedStyle(document.body).backgroundColor,
        right: Math.max(...[...document.querySelectorAll('.bar .btn, .actions .btn, .prop, .app-foot a')].map((x) => x.getBoundingClientRect().right)),
        small: [...document.querySelectorAll('.bar .btn, .actions .btn, .prop, .app-foot a')].filter((x) => x.getBoundingClientRect().height < 44).length
      }));
      check(fit.theme === theme && fit.bg === BG[theme] && fit.sw <= width && fit.right <= width && fit.small === 0,
        `${theme} ${width}px: theme, no sideways scroll, 44 px controls (${fit.sw}, ${fit.right})`);
      await page.screenshot({ path: path.join(SHOTS, `app-${theme}-${width}.png`), fullPage: true });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate((key) => localStorage.removeItem(key), KEY);
  await page.goto(APP);
  await page.waitForSelector('#floor');
  await page.click('#props button[data-type="ghost"]');
  check(await page.getAttribute('#props button[data-type="ghost"]', 'aria-pressed') === 'true', 'tapping a prop arms it');
  await tapTile(page, 2, 2);
  let house = await saved(page);
  check(house.props.length === 1 && house.props[0].type === 'ghost' && house.props[0].x === 2 && house.props[0].y === 2,
    'tap a prop then a tile places it');
  check(await page.getAttribute('#floor', 'data-props') === '1' && await page.getAttribute('#floor', 'data-selected') === 'ghost', 'canvas state shows the placed prop');

  await page.locator('#floor').scrollIntoViewIfNeeded();
  const from = await tilePoint(page, 2, 2);
  const to = await tilePoint(page, 4, 3);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
  house = await saved(page);
  check(house.props.length === 1 && house.props[0].x === 4 && house.props[0].y === 3, 'drag moves the prop to another tile');

  await page.click('#rotate');
  house = await saved(page);
  check(house.props[0].rot === 1, 'Rotate button turns the selected prop');
  await page.focus('#floor');
  await page.keyboard.press('r');
  house = await saved(page);
  check(house.props[0].rot === 2, 'R turns the selected prop');
  await page.keyboard.press('ArrowRight');
  house = await saved(page);
  check(house.props[0].x === 5 && house.props[0].y === 3, 'arrow key moves the selected prop');
  await page.keyboard.press('Delete');
  house = await saved(page);
  check(house.props.length === 0, 'Delete removes the selected prop');

  await page.click('#props button[data-type="pumpkin"]');
  await tapTile(page, 6, 5);
  house = await saved(page);
  check(house.props.length === 1 && house.props[0].type === 'pumpkin', 'a second prop can be placed');
  await page.reload();
  await page.waitForSelector('#floor');
  await ready(page);
  house = await saved(page);
  check(house.props.length === 1 && house.props[0].type === 'pumpkin' && house.props[0].x === 6 && house.props[0].y === 5,
    'the house is saved and loads after a reload');

  await page.click('#random');
  house = await saved(page);
  check(house.props.length >= 20 && house.seed === 31, 'Random house fills the floor and advances its seed');
  const randomCount = house.props.length;
  check(house.props.some((p) => p.type === 'kiro-statue') && house.props.some((p) => p.type === 'door'), 'the random house has Kiro and a door');
  await page.reload();
  await page.waitForSelector('#floor');
  house = await saved(page);
  check(house.props.length === randomCount, 'the random house persists after reload');

  await page.evaluate(() => { window.confirm = () => false; });
  await page.click('#clear');
  house = await saved(page);
  check(house.props.length === randomCount, 'Clear keeps the house when the confirm is cancelled');
  await page.evaluate(() => { window.confirm = () => true; });
  await page.click('#clear');
  house = await saved(page);
  check(house.props.length === 0, 'Clear empties the house after the confirm');

  // Leave a real house in the screenshot and the saved state.
  await page.click('#random');
  await page.locator('#floor').scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  await page.screenshot({ path: REPORT_SHOT, fullPage: false });
  await page.screenshot({ path: path.join(SHOTS, 'app-random-390.png'), fullPage: true });

  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('#floor');
  await ready(page);
  check(await page.locator('#props button[data-type]').count() === 15 && await page.getAttribute('#floor', 'data-props') === String(randomCount),
    'offline: app opens from cache with its saved house');
  await page.click('#props button[data-type="bat"]');
  const freeTile = await page.evaluate((key) => {
    const s = JSON.parse(localStorage.getItem(key));
    const used = new Set(s.props.map((p) => p.x + ',' + p.y));
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if (!used.has(x + ',' + y)) return { x, y };
      }
    }
    return null;
  }, KEY);
  check(!!freeTile, 'offline: there is a free tile for one more prop');
  await tapTile(page, freeTile.x, freeTile.y);
  house = await saved(page);
  check(house.props.some((p) => p.type === 'bat' && p.x === freeTile.x && p.y === freeTile.y), 'offline: placing still works and saves');
  await context.setOffline(false);

  const external = [...requested].filter((u) => !u.startsWith(`http://127.0.0.1:${PORT}/`));
  check(external.length === 0, 'no external requests' + (external.length ? ': ' + external : ''));
  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

  await browser.close();
  server.kill();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });