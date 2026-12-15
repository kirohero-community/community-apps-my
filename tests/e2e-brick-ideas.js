// Playwright test for Brick Ideas: add bricks, unlock a build, open its
// steps and colour ideas, keep the inventory, use it offline, and check
// 390/320 px light/dark layouts with reduced motion.
// Run: NODE_PATH=<dir with node_modules/playwright> [E2E_CHROME=<chromium>] node tests/e2e-brick-ideas.js [outDir]
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const L = require('../apps/brick-ideas/logic.js');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tests', 'out-brick-ideas');
const SHOTS = path.join(OUT, 'shots');
let PORT = +process.env.E2E_PORT || 8700 + Math.floor(Math.random() * 100);
if (PORT === 8765) PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/${path.basename(ROOT)}/`;
const APP = BASE + 'apps/brick-ideas/';
const BG = { light: 'rgb(235, 235, 232)', dark: 'rgb(18, 18, 18)' };
const TEST_BUILD = 'green-buggy';
let failures = 0;
function check(ok, msg) {
  console.log((ok ? 'PASS ' : 'FAIL ') + msg);
  if (!ok) failures++;
}

async function addPart(page, part) {
  await page.click(`[data-size="${part.size}"]`);
  for (let i = 0; i < part.count; i++) {
    await page.click(`[data-color="${part.color}"] [data-delta="1"]`);
  }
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
  check(await page.locator('a[href*="_template"]').count() === 0, 'home does not link to _template');
  check(await page.locator('a[href*="brick-ideas"]').count() > 0, 'home menu has Brick Ideas');

  await page.goto(APP);
  await page.waitForSelector('#brick-list .brick-row');
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  check(await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content').then((c) => /connect-src 'none'/.test(c)), 'app CSP blocks every connection');
  check(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'reduced motion is on for the test browser');
  check(await page.textContent('#inventory-summary') === 'No bricks yet', 'inventory starts empty');
  check(await page.textContent('#build-summary') === '0 of 12 ready', 'all 12 build ideas start not ready');
  check(await page.locator('.build-card').count() === 12, 'all 12 build cards are shown');
  check(await page.getAttribute('#build-summary', 'role') === 'status' && await page.getAttribute('#inventory-summary', 'aria-live') === 'polite', 'inventory and build counts are announced');
  check(await page.getAttribute('.bar .exit', 'aria-label') === 'Exit to menu', 'Exit has an aria label');

  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('ca.theme.v1', t), theme);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(APP);
      await page.waitForSelector('#brick-list .brick-row');
      const fit = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        theme: document.documentElement.getAttribute('data-theme'),
        bg: getComputedStyle(document.body).backgroundColor,
        right: Math.max(...[...document.querySelectorAll('.bar .btn, .brick-app .btn, .app-foot a, .app-foot button')].map((x) => x.getBoundingClientRect().right)),
        small: [...document.querySelectorAll('.bar .btn, .brick-app .btn, .app-foot a, .app-foot button')].filter((x) => x.getBoundingClientRect().height < 44).length
      }));
      check(fit.theme === theme && fit.bg === BG[theme] && fit.sw <= width && fit.right <= width && fit.small === 0,
        `${theme} ${width}px: theme, no sideways scroll, 44 px controls (${fit.sw}, ${fit.right})`);
      await page.screenshot({ path: path.join(SHOTS, `app-${theme}-${width}.png`), fullPage: true });
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => localStorage.removeItem('ca.brick-ideas.v1'));
  await page.goto(APP);
  await page.waitForSelector('#brick-list .brick-row');
  const build = L.buildById(TEST_BUILD);
  const parts = L.requiredFor(build);
  check(parts.length >= 3, 'the chosen build has a brick list');

  await page.click('[data-size="2x4"]');
  await page.click('[data-color="green"] [data-delta="1"]');
  const card = `[data-build="${TEST_BUILD}"]`;
  const afterOne = await page.textContent(card + ' .missing-text');
  check(afterOne.includes('Missing:') && !afterOne.includes('You have every brick'), 'missing list shows what is still needed');

  for (const part of parts) {
    const already = part.size === '2x4' && part.color === 'green' ? 1 : 0;
    for (let i = already; i < part.count; i++) {
      await page.click(`[data-size="${part.size}"]`);
      await page.click(`[data-color="${part.color}"] [data-delta="1"]`);
    }
  }
  check(await page.textContent(card + ' .badge') === 'Ready', 'adding the listed bricks makes the build ready');
  check(await page.textContent(card + ' .missing-text') === 'You have every brick for this build.', 'ready card says the inventory is enough');
  check(await page.textContent('#build-summary') === '1 of 12 ready', 'ready count updates');

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ca.brick-ideas.v1')));
  const restored = L.normalize(saved);
  let savedTotal = 0;
  let countsMatch = true;
  for (const part of parts) {
    if (L.getCount(restored, part.size, part.color) !== part.count) countsMatch = false;
    savedTotal += part.count;
  }
  check(countsMatch && L.totalBricks(restored) === savedTotal, 'the inventory is saved under the app key');

  await page.click(card + ' [data-open-build]');
  check(await page.isVisible('#build-dialog'), 'steps open in a dialog');
  check(await page.textContent('#dialog-title') === build.name, 'dialog names the build');
  check(await page.locator('#dialog-body .steps li').count() === 3, 'all three step pictures are shown');
  check(await page.locator('#dialog-body .step-art').count() === 3, 'each step has its own SVG picture');
  check(await page.locator('#dialog-body .parts li').count() >= 3, 'dialog lists the needed bricks');
  check(await page.locator('#dialog-body [data-variant]').count() >= 3, 'build has a few colour ideas');
  await page.click('#dialog-body [data-variant="1"]');
  check(await page.getAttribute('#dialog-body [data-variant="1"]', 'aria-pressed') === 'true', 'a colour idea can be chosen');
  check(await page.textContent('#dialog-body .dialog-status') !== '', 'colour idea updates the readiness text');
  await page.keyboard.press('Escape');
  check(!(await page.isVisible('#build-dialog')), 'Escape closes the steps');

  await page.reload();
  await page.waitForSelector('#brick-list .brick-row');
  check(await page.textContent('#build-summary') === '1 of 12 ready', 'inventory and ready count survive a reload');
  await page.click(`[data-size="${parts[0].size}"]`);
  const firstCount = await page.textContent(`[data-color="${parts[0].color}"] .count-value`);
  check(Number(firstCount) === parts[0].count, 'the saved count is shown after a reload');

  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('#brick-list .brick-row');
  check(await page.textContent('#build-summary') === '1 of 12 ready', 'offline: app opens with the saved inventory');
  await page.click('[data-size="1x2"]');
  await page.click('[data-color="red"] [data-delta="1"]');
  check(await page.textContent('[data-color="red"] .count-value') === '1', 'offline: inventory buttons still work');
  await page.click(card + ' [data-open-build]');
  check(await page.locator('#dialog-body .step-art').count() === 3, 'offline: step pictures still open');
  await context.setOffline(false);

  const external = [...requested].filter((u) => !u.startsWith(`http://127.0.0.1:${PORT}/`));
  check(external.length === 0, 'no external requests' + (external.length ? ': ' + external : ''));
  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

  await browser.close();
  server.kill();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });