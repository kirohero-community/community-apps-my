// Playwright checks for Kiro Glide: offline load, Space and tap flaps,
// game over with Try again, a saved best score, both themes at 390 px and
// 320 px, and no outside requests. Dev-only, not shipped.
// Run: NODE_PATH=<dir with node_modules/playwright> [E2E_CHROME=<chromium>] node tests/e2e-kiro-glide.js [outDir]
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tests', 'out-kiro-glide');
const SHOTS = path.join(OUT, 'shots');
let PORT = +process.env.E2E_PORT || 8700 + Math.floor(Math.random() * 100);
if (PORT === 8765) PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/${path.basename(ROOT)}/`;
const APP = BASE + 'apps/kiro-glide/';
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
  await page.waitForSelector('#flap');
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  check(await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content').then((c) => /connect-src 'none'/.test(c)), 'app CSP blocks every connection');
  check(await page.isVisible('#start') && await page.textContent('#start') === 'Tap to start', 'start screen says Tap to start');
  check(await page.isHidden('#over'), 'game over panel starts hidden');
  check(await page.getAttribute('#game', 'data-started') === 'no', 'the round waits for the first flap');
  check(await page.evaluate(() => window.KiroGlide.audioState()) === 'idle', 'sound waits for the first tap or key');
  check(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'reduced motion is on for the test browser');

  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('ca.theme.v1', t), theme);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(APP);
      const fit = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        theme: document.documentElement.getAttribute('data-theme'),
        bg: getComputedStyle(document.body).backgroundColor,
        right: Math.max(...[...document.querySelectorAll('.bar .btn, .glide .btn, .app-foot a')].map((x) => x.getBoundingClientRect().right)),
        small: [...document.querySelectorAll('.bar .btn, .glide .btn, .app-foot a')].filter((x) => x.getClientRects().length > 0 && x.getBoundingClientRect().height < 44).length
      }));
      check(fit.theme === theme && fit.bg === BG[theme] && fit.sw <= width && fit.right <= width && fit.small === 0,
        `${theme} ${width}px: theme, no sideways scroll, 44 px controls (${fit.sw}, ${fit.right})`);
      await page.screenshot({ path: path.join(SHOTS, `app-${theme}-${width}.png`), fullPage: true });
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    localStorage.setItem('ca.kiro-glide.v1', JSON.stringify({ best: 5 }));
  });
  await page.goto(APP);
  check(await page.textContent('#best') === 'Best 5', 'a saved best score is read back');
  await page.keyboard.press('Space');
  await page.waitForFunction(() => document.getElementById('game').getAttribute('data-started') === 'yes', null, { timeout: 5000 });
  check(await page.isHidden('#start'), 'the first Space starts the round');
  await page.waitForFunction(() => window.KiroGlide.audioState() === 'running', null, { timeout: 5000 });
  check(true, 'the first key starts sound');
  await page.waitForFunction(() => document.getElementById('game').getAttribute('data-over') === 'yes', null, { timeout: 10000 });
  check(await page.isVisible('#over') && await page.isVisible('#again'), 'game over shows Try again');
  check(await page.textContent('#again') === 'Try again', 'the restart button is labelled Try again');
  const finalText = await page.textContent('#final');
  check(/Score \d+/.test(finalText) && /Best 5/.test(finalText), 'game over shows score and best: ' + finalText);
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('ca.kiro-glide.v1')).best) === 5, 'the saved best survives the round');

  await page.click('#again');
  check(await page.isHidden('#over') && await page.getAttribute('#game', 'data-started') === 'yes', 'Try again starts a fresh round');
  await page.evaluate(() => window.KiroGlide.reset());
  await page.tap('#game');
  await page.waitForFunction(() => document.getElementById('game').getAttribute('data-started') === 'yes', null, { timeout: 5000 });
  const tapped = await page.evaluate(() => window.KiroGlide.getState());
  check(tapped.started && (tapped.vy < 0 || tapped.y < 226.8), 'a tap on the course flaps the ghost');

  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForFunction(() => document.getElementById('game').getAttribute('data-paused') === 'yes', null, { timeout: 5000 });
  check(await page.evaluate(() => window.KiroGlide.isPaused()), 'a hidden tab pauses the round');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForFunction(() => document.getElementById('game').getAttribute('data-paused') === 'no', null, { timeout: 5000 });
  check(true, 'a visible tab resumes the round');

  await page.reload();
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('#flap');
  check(await page.isVisible('#start') && await page.textContent('#start') === 'Tap to start', 'offline: the app opens from the cache');
  await page.tap('#flap');
  await page.waitForFunction(() => document.getElementById('game').getAttribute('data-started') === 'yes', null, { timeout: 5000 });
  check(true, 'offline: a tap still flaps');
  await context.setOffline(false);

  const muteBox = await page.$eval('#mute', (b) => {
    const r = b.getBoundingClientRect();
    return { w: r.width, h: r.height };
  });
  check(muteBox.w >= 44 && muteBox.h >= 44, `mute button is a 44 px tap target (${muteBox.w}x${muteBox.h})`);
  check(await page.getAttribute('#mute', 'aria-pressed') === 'false' && await page.textContent('#mute') === 'Sound on', 'mute button starts with sound on');
  await page.click('#mute');
  check(await page.getAttribute('#mute', 'aria-pressed') === 'true' && await page.textContent('#mute') === 'Sound off', 'mute button toggles sound off');
  check(await page.evaluate(() => localStorage.getItem('ca.kiro-glide.muted.v1')) === 'true', 'the mute choice is saved');
  await page.reload();
  await page.waitForSelector('#mute');
  check(await page.getAttribute('#mute', 'aria-pressed') === 'true' && await page.textContent('#mute') === 'Sound off', 'the mute choice survives a reload');
  await page.click('#mute');
  check(await page.getAttribute('#mute', 'aria-pressed') === 'false' && await page.textContent('#mute') === 'Sound on', 'mute button toggles sound back on');
  check(await page.evaluate(() => localStorage.getItem('ca.kiro-glide.muted.v1')) === 'false', 'the unmute choice is saved');

  const noAudio = await context.newPage();
  const noAudioErrors = [];
  noAudio.on('pageerror', (e) => noAudioErrors.push(String(e)));
  noAudio.on('console', (m) => { if (m.type() === 'error') noAudioErrors.push(m.text()); });
  await noAudio.addInitScript(() => {
    for (const name of ['AudioContext', 'webkitAudioContext']) {
      try { Object.defineProperty(window, name, { configurable: true, value: undefined }); } catch (e) { /* already fixed */ }
    }
  });
  await noAudio.goto(APP);
  await noAudio.waitForSelector('#flap');
  check(await noAudio.evaluate(() => window.KiroGlide.audioState()) === 'unsupported', 'the app notices audio is unavailable');
  await noAudio.tap('#flap');
  await noAudio.waitForFunction(() => document.getElementById('game').getAttribute('data-started') === 'yes', null, { timeout: 5000 });
  check(await noAudio.evaluate(() => window.KiroGlide.getState().started), 'the game still starts with audio unavailable');
  check(noAudioErrors.length === 0, 'no page errors with audio unavailable' + (noAudioErrors.length ? ': ' + noAudioErrors.join(' | ') : ''));
  await noAudio.close();

  const external = [...requested].filter((u) => !u.startsWith(`http://127.0.0.1:${PORT}/`));
  check(external.length === 0, 'no external requests' + (external.length ? ': ' + external : ''));
  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

  await browser.close();
  server.kill();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });