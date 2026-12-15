// Playwright checks for Rewind Runner: offline use, phone layouts, touch target
// sizes, keyboard motion, rewind, hidden-tab pause, and no outside requests.
// Run: NODE_PATH=<dir with node_modules/playwright> [E2E_CHROME=<chromium>] node tests/e2e-rewind-runner.js [outDir]
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tests', 'out-rewind-runner');
const SHOTS = path.join(OUT, 'shots');
let PORT = +process.env.E2E_PORT || 8700 + Math.floor(Math.random() * 100);
if (PORT === 8765) PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/${path.basename(ROOT)}/`;
const APP = BASE + 'apps/rewind-runner/';
const BG = { light: 'rgb(235, 235, 232)', dark: 'rgb(18, 18, 18)' };
let failures = 0;
function check(ok, msg) {
  console.log((ok ? 'PASS ' : 'FAIL ') + msg);
  if (!ok) failures++;
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1',
    '--directory', path.dirname(ROOT)], { stdio: 'ignore' });
  process.on('exit', () => server.kill());
  await new Promise((r) => setTimeout(r, 800));
  const browser = await chromium.launch(process.env.E2E_CHROME ? { executablePath: process.env.E2E_CHROME } : {});
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, colorScheme: 'light', reducedMotion: 'reduce'
  });
  await context.addInitScript(() => {
    let hidden = false;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    window.__setHidden = (value) => { hidden = value; document.dispatchEvent(new Event('visibilitychange')); };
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
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  await page.goto(APP);
  await page.waitForSelector('#game');
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  check(await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content').then((c) => /connect-src 'none'/.test(c)), 'CSP blocks every connection');
  check(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'reduced motion is on for the test browser');
  check(await page.getAttribute('#left', 'aria-label') === 'Move left' &&
    await page.getAttribute('#right', 'aria-label') === 'Move right' &&
    await page.getAttribute('#jump', 'aria-label') === 'Jump' &&
    await page.getAttribute('#rewind', 'aria-label') === 'Hold to rewind', 'controls have aria labels');

  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('ca.theme.v1', t), theme);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(APP);
      const fit = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        theme: document.documentElement.getAttribute('data-theme'),
        bg: getComputedStyle(document.body).backgroundColor,
        right: Math.max(...[...document.querySelectorAll('.bar .btn, .control, #reset, .app-foot a')].map((x) => x.getBoundingClientRect().right)),
        small: [...document.querySelectorAll('.control, .bar .btn, #reset, .app-foot a')].filter((x) => {
          const r = x.getBoundingClientRect();
          return r.width < 44 || r.height < 44;
        }).length
      }));
      check(fit.theme === theme && fit.bg === BG[theme] && fit.sw <= width && fit.right <= width && fit.small === 0,
        `${theme} ${width}px: theme, no sideways scroll, 44 px controls (${fit.sw}, ${fit.right}, ${fit.small})`);
      await page.screenshot({ path: path.join(SHOTS, `app-${theme}-${width}.png`), fullPage: true });
    }
  }

  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(APP);
  const wide = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    right: Math.max(...[...document.querySelectorAll('.control, #reset')].map((x) => x.getBoundingClientRect().right))
  }));
  check(wide.sw <= 844 && wide.right <= 844 && await page.isVisible('#rewind'), 'landscape: no sideways scroll and controls remain available');
  await page.screenshot({ path: path.join(SHOTS, 'app-landscape.png'), fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => localStorage.removeItem('ca.rewind-runner.v1'));
  await page.goto(APP);
  await page.waitForSelector('#game');
  const startX = await page.evaluate(() => window.RewindRunner.getState().x);
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction((x) => window.RewindRunner.getState().x > x + 20, startX, { timeout: 5000 });
  await page.keyboard.up('ArrowRight');
  check(true, 'keyboard right moves the runner');
  const scenery = await page.evaluate(() => window.RewindRunner.getScenery());
  check(scenery.layers.length >= 3 && scenery.reducedMotion &&
    scenery.layers.every((layer) => layer.offset === 0),
  'reduced motion: every low-poly backdrop layer stays still');
  const paint = await page.evaluate(() => {
    const c = document.getElementById('game');
    const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const colours = new Set();
    for (let i = 0; i < data.length; i += 4 * 17) colours.add(data[i] + ',' + data[i + 1] + ',' + data[i + 2]);
    return colours.size;
  });
  check(paint > 20, `canvas renders the faceted scene (${paint} sampled colours)`);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => window.RewindRunner.getState().x > 300, null, { timeout: 10000 });
  await page.keyboard.up('ArrowRight');
  const drift = await page.evaluate(() => window.RewindRunner.getScenery());
  check(!drift.reducedMotion && drift.layers.every((layer) => layer.offset < 0) &&
    new Set(drift.layers.map((layer) => layer.offset)).size === drift.layers.length,
  'moving camera drifts each mountain layer at its own depth');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const held = await page.evaluate(() => window.RewindRunner.getScenery());
  check(held.reducedMotion && held.layers.every((layer) => layer.offset === 0),
    'reduced motion again pins the layers after the camera moved');
  await page.click('#reset');
  await page.waitForFunction(() => window.RewindRunner.getState().x === 24);

  const rightBox = await page.locator('#right').boundingBox();
  const heldX = await page.evaluate(() => window.RewindRunner.getState().x);
  await page.mouse.move(rightBox.x + rightBox.width / 2, rightBox.y + rightBox.height / 2);
  await page.mouse.down();
  await page.waitForFunction((x) => window.RewindRunner.getState().x > x + 12, heldX, { timeout: 5000 });
  await page.mouse.up();
  check(true, 'holding the Right touch button moves the runner');

  await page.locator('#game').focus();
  await page.keyboard.down('Space');
  await page.waitForFunction(() => window.RewindRunner.getState().y < 237, null, { timeout: 5000 });
  await page.keyboard.up('Space');
  check(true, 'Space jumps');

  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(900);
  await page.keyboard.up('ArrowRight');
  const before = await page.evaluate(() => ({ state: window.RewindRunner.getState(), history: window.RewindRunner.historyInfo() }));
  await page.keyboard.down('KeyR');
  await page.waitForTimeout(500);
  await page.keyboard.up('KeyR');
  const after = await page.evaluate(() => ({ state: window.RewindRunner.getState(), history: window.RewindRunner.historyInfo() }));
  check(after.state.x < before.state.x - 5 && after.history.cursor < before.history.cursor,
    `rewind key restores earlier motion (${before.state.x.toFixed(1)} -> ${after.state.x.toFixed(1)})`);

  const rewindBox = await page.locator('#rewind').boundingBox();
  const touchBefore = await page.evaluate(() => window.RewindRunner.getState().x);
  await page.mouse.move(rewindBox.x + rewindBox.width / 2, rewindBox.y + rewindBox.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(450);
  await page.mouse.up();
  const touchAfter = await page.evaluate(() => window.RewindRunner.getState().x);
  check(touchAfter < touchBefore - 5, `holding Rewind restores earlier motion (${touchBefore.toFixed(1)} -> ${touchAfter.toFixed(1)})`);
  await page.locator('#game').focus();

  const platformStart = await page.evaluate(() => window.RewindRunner.getPlatforms());
  check(platformStart.length > 0 && platformStart.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)),
    `moving platforms are exposed (${platformStart.length})`);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(400);
  await page.keyboard.up('ArrowRight');
  const platformMoved = await page.evaluate(() => window.RewindRunner.getPlatforms());
  check(platformMoved.some((p, i) => Math.abs(p.x - platformStart[i].x) > 0.1 || Math.abs(p.y - platformStart[i].y) > 0.1),
    'moving platforms travel while the run is going');
  await page.keyboard.down('KeyR');
  await page.waitForTimeout(400);
  await page.keyboard.up('KeyR');
  const platformRewound = await page.evaluate(() => window.RewindRunner.getPlatforms());
  check(platformRewound.some((p, i) => Math.abs(p.x - platformMoved[i].x) > 0.1 || Math.abs(p.y - platformMoved[i].y) > 0.1),
    'rewind moves platforms back too');
  await page.locator('#game').focus();

  const spikeStart = await page.evaluate(() => window.RewindRunner.getSpikes());
  check(spikeStart.length >= 3 && spikeStart.every((s) => Number.isFinite(s.tick) && s.w >= 30 && s.h >= 16),
    `spike traps are exposed (${spikeStart.length})`);
  await page.waitForFunction(() => window.RewindRunner.getSpikes()[0].phase === 'warn', null, { timeout: 6000 });
  const warning = await page.evaluate(() => window.RewindRunner.getSpikes().filter((s) => s.phase === 'warn'));
  check(warning.length > 0 && warning.every((s) => s.glint && s.wobble === 0),
    'reduced motion: warning uses a still glint, no shake');
  const spikeClockBefore = await page.evaluate(() => window.RewindRunner.getSpikeClock());
  await page.keyboard.down('KeyR');
  await page.waitForTimeout(400);
  await page.keyboard.up('KeyR');
  const spikeClockAfter = await page.evaluate(() => window.RewindRunner.getSpikeClock());
  check(spikeClockAfter < spikeClockBefore && spikeClockAfter > 0,
    `rewind restores the spike clock (${spikeClockBefore} -> ${spikeClockAfter})`);
  await page.locator('#game').focus();

  await page.evaluate(() => window.__setHidden(true));
  check(await page.evaluate(() => window.RewindRunner.isPaused()), 'hidden tab pauses the run');
  const pausedAt = await page.evaluate(() => window.RewindRunner.getRunMs());
  await page.waitForTimeout(400);
  check(await page.evaluate(() => window.RewindRunner.getRunMs()) === pausedAt, 'paused time does not advance');
  await page.evaluate(() => window.__setHidden(false));
  check(!(await page.evaluate(() => window.RewindRunner.isPaused())), 'visible tab resumes');

  await page.evaluate(() => localStorage.setItem('ca.rewind-runner.v1', '{not json'));
  await page.goto(APP);
  check(await page.evaluate(() => window.RewindRunner.getBest().bestMs) === 0, 'bad saved data falls back to no best time');
  await page.evaluate(() => localStorage.setItem('ca.rewind-runner.v1', JSON.stringify({ bestMs: 'fast' })));
  await page.goto(APP);
  check(await page.evaluate(() => window.RewindRunner.getBest().bestMs) === 0, 'bad best-time type falls back to no best time');
  await page.evaluate(() => localStorage.setItem('ca.rewind-runner.v1', JSON.stringify({ bestMs: 123456 })));
  await page.goto(APP);
  check(await page.textContent('#best') === 'Best 2:03.4', 'a valid best time is shown');

  await page.reload();
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  await context.setOffline(true);
  await page.goto(APP);
  await page.waitForSelector('#game');
  check(await page.isVisible('#rewind') && await page.isVisible('#left'), 'offline: the app and controls still load');
  const offlineX = await page.evaluate(() => window.RewindRunner.getState().x);
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction((x) => window.RewindRunner.getState().x > x + 10, offlineX, { timeout: 5000 });
  await page.keyboard.up('ArrowRight');
  check(true, 'offline: the runner still moves');
  await context.setOffline(false);

  const external = [...requested].filter((u) => !u.startsWith(`http://127.0.0.1:${PORT}/`));
  check(external.length === 0, 'no external requests' + (external.length ? ': ' + external : ''));
  const realErrors = errors.filter((e) => !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e));
  check(realErrors.length === 0, 'no page errors' + (realErrors.length ? ': ' + realErrors.join(' | ') : ''));

  await browser.close();
  server.kill();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });