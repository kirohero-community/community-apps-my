// Browser checks for Cheer Cards: mood switch, pictures, wrapping, PNG save,
// phone layouts, offline use and no outside requests. Dev-only.
// Run: NODE_PATH=<dir with node_modules/playwright> E2E_CHROME=<chromium> node tests/e2e-cheer-cards.js
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tests', 'out-cheer-cards');
const SHOTS = path.join(OUT, 'shots');
let PORT = +process.env.E2E_PORT || 8700 + Math.floor(Math.random() * 100);
if (PORT === 8765) PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/${path.basename(ROOT)}/`;
const APP = BASE + 'apps/cheer-cards/';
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
    viewport: { width: 390, height: 844 }, hasTouch: true, colorScheme: 'light', reducedMotion: 'reduce',
    acceptDownloads: true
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
  await page.waitForSelector('#card');
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });

  check(await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content').then((c) => /connect-src 'none'/.test(c)),
    'CSP blocks every connection');
  check(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'reduced motion is on');
  check(await page.locator('.pic').count() === 10, 'ten built-in pictures are offered');
  check(await page.locator('.mood').count() === 2, 'two moods are offered');
  check(await page.getAttribute('#card', 'aria-label') === 'Live preview of your card', 'preview has an aria label');

  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('ca.theme.v1', t), theme);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(APP);
      await page.waitForSelector('#card');
      const fit = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        right: Math.max(0, ...[...document.querySelectorAll('button, input, select, textarea, .bar a, .app-foot a')]
          .filter((x) => !!(x.offsetWidth || x.offsetHeight))
          .map((x) => x.getBoundingClientRect().right)),
        small: [...document.querySelectorAll('button, input, select, textarea, .bar a, .app-foot a')]
          .filter((x) => !!(x.offsetWidth || x.offsetHeight) && x.getBoundingClientRect().height < 44).length,
        canvasRight: document.getElementById('card').getBoundingClientRect().right,
        theme: document.documentElement.getAttribute('data-theme'),
        bg: getComputedStyle(document.body).backgroundColor
      }));
      check(fit.theme === theme && fit.bg === BG[theme] && fit.sw <= width && fit.right <= width &&
        fit.canvasRight <= width && fit.small === 0,
      `${theme} ${width}px: theme, no sideways scroll, 44 px controls (${fit.sw}, ${fit.right})`);
      await page.screenshot({ path: path.join(SHOTS, `app-${theme}-${width}.png`), fullPage: true });
    }
  }

  // Mood switch: calm card, message box, no meme controls, soft palette.
  await page.click('[data-mood="remembrance"]');
  check(await page.getAttribute('#card', 'data-mood') === 'remembrance', 'switch to Remembrance');
  check(await page.isVisible('#message') && !await page.isVisible('#top') && !await page.isVisible('#bottom'),
    'Remembrance uses one short message');
  check(await page.locator('#colours .colour').count() === 4, 'Remembrance has its own colour presets');

  await page.click('[data-picture="lantern"]');
  check(await page.getAttribute('#card', 'data-picture') === 'lantern' &&
    await page.getAttribute('[data-picture="lantern"]', 'aria-pressed') === 'true', 'pick the lantern picture');

  await page.fill('#message', 'In quiet memory, with love and thanks.');
  check(await page.evaluate(() => +document.getElementById('card').dataset.messageLines >= 1), 'message is drawn on the card');

  await page.click('[data-mood="birthday"]');
  await page.click('[data-picture="cake"]');
  await page.click('[data-color="yellow"]');
  check(await page.getAttribute('[data-color="yellow"]', 'aria-pressed') === 'true', 'pick a text colour');
  await page.selectOption('#size', 'large');
  const longTop = 'Happy birthday to you and many more sunny days ahead';
  await page.fill('#top', longTop);
  await page.fill('#bottom', 'Make a wish and share some cake');
  const wrapped = await page.evaluate(() => {
    const canvas = document.getElementById('card');
    const ctx = canvas.getContext('2d');
    const L = window.AppLogic;
    const text = document.getElementById('top').value.toUpperCase();
    const layout = L.fitText(text, 960, 180, {
      size: L.SIZES[document.getElementById('size').value], min: 30,
      measure: (s, size) => { ctx.font = '900 ' + size + 'px system-ui, sans-serif'; return ctx.measureText(s).width; }
    });
    return {
      lines: +canvas.dataset.topLines,
      fits: layout.lines.every((line) => { ctx.font = '900 ' + layout.fontSize + 'px system-ui, sans-serif'; return ctx.measureText(line).width <= 960; }),
      state: JSON.parse(localStorage.getItem('ca.cheer-cards.v1'))
    };
  });
  check(wrapped.lines > 1 && wrapped.fits, 'long top line wraps inside the card');
  check(wrapped.state.top === longTop && wrapped.state.mood === 'birthday' && wrapped.state.picture === 'cake' &&
    wrapped.state.color === 'yellow' && wrapped.state.size === 'large', 'choices are saved on this device');

  // Save image: a real PNG download with the card dimensions.
  let download = null;
  try {
    [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      page.click('#save')
    ]);
  } catch (e) { /* checked below */ }
  if (download) {
    const file = await download.path();
    const data = file ? fs.readFileSync(file) : Buffer.alloc(0);
    check(download.suggestedFilename() === 'cheer-card.png', 'save offers cheer-card.png');
    check(data.length > 2000 && data.slice(0, 8).toString('hex') === '89504e470d0a1a0a' &&
      data.readUInt32BE(16) === 1080 && data.readUInt32BE(20) === 1080,
    'save downloads a 1080 x 1080 PNG (' + data.length + ' bytes)');
  } else {
    check(false, 'save produces a PNG download');
  }
  check((await page.textContent('#status')).includes('Image saved'), 'save is announced');

  // One online visit is enough; then the app opens and works with the network off.
  await page.reload();
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('#card');
  check(await page.isVisible('#card') && await page.getAttribute('#card', 'data-picture') === 'cake', 'offline: app opens with its saved card');
  await page.fill('#bottom', 'Still here offline');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('ca.cheer-cards.v1')).bottom) === 'Still here offline',
    'offline: edits still save on the device');
  await context.setOffline(false);

  const external = [...requested].filter((u) => /^https?:/.test(u) && !u.startsWith(`http://127.0.0.1:${PORT}/`));
  check(external.length === 0, 'no outside requests' + (external.length ? ': ' + external : ''));
  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

  await browser.close();
  server.kill();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });