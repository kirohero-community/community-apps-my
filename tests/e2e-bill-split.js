// Browser checks for Bill Split: phone layouts, total and item splits, rate
// saves, offline use and no outside requests. Dev-only.
// Run: NODE_PATH=<dir with node_modules/playwright> E2E_CHROME=<chromium> node tests/e2e-bill-split.js
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tests', 'out-bill-split');
const SHOTS = path.join(OUT, 'shots');
let PORT = +process.env.E2E_PORT || 8700 + Math.floor(Math.random() * 100);
if (PORT === 8765) PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/${path.basename(ROOT)}/`;
const APP = BASE + 'apps/bill-split/';
const BG = { light: 'rgb(235, 235, 232)', dark: 'rgb(18, 18, 18)' };
let failures = 0;
function check(ok, msg) {
  console.log((ok ? 'PASS ' : 'FAIL ') + msg);
  if (!ok) failures++;
}
const ready = (page) => page.waitForFunction(
  () => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'),
  null, { timeout: 15000 });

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
  await ready(page);
  await page.goto(APP);
  await page.waitForSelector('#total');
  await ready(page);
  check(await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content')
    .then((c) => /connect-src 'none'/.test(c)), 'CSP blocks every connection');
  check(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'reduced motion is on');

  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('ca.theme.v1', t), theme);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(APP);
      await page.waitForSelector('#total');
      const fit = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        right: Math.max(0, ...[...document.querySelectorAll('button, input:not([type=checkbox]), select, .check-label, .bar a, .app-foot a')]
          .filter((x) => !!(x.offsetWidth || x.offsetHeight))
          .map((x) => x.getBoundingClientRect().right)),
        small: [...document.querySelectorAll('button, input:not([type=checkbox]), select, .check-label, .bar a, .app-foot a')]
          .filter((x) => !!(x.offsetWidth || x.offsetHeight) && x.getBoundingClientRect().height < 44).length,
        theme: document.documentElement.getAttribute('data-theme'),
        bg: getComputedStyle(document.body).backgroundColor
      }));
      check(fit.theme === theme && fit.bg === BG[theme] && fit.sw <= width && fit.right <= width && fit.small === 0,
        `${theme} ${width}px: theme, no sideways scroll, 44 px controls (${fit.sw}, ${fit.right})`);
      await page.screenshot({ path: path.join(SHOTS, `app-${theme}-${width}.png`), fullPage: true });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => localStorage.removeItem('ca.bill-split.v1'));
  await page.goto(APP);
  await page.waitForSelector('#total');

  await page.fill('#total', '100.00');
  await page.fill('#people-count', '2');
  await page.click('#split-button');
  await page.waitForSelector('#share-0');
  check(await page.textContent('#subtotal') === 'RM 100.00' &&
    await page.textContent('#service-total') === 'RM 10.00' &&
    await page.textContent('#sst-total') === 'RM 6.00' &&
    await page.textContent('#grand-total') === 'RM 116.00',
  'total: subtotal, 10% service charge and 6% SST on the subtotal');
  check(await page.textContent('#share-0') === 'RM 58.00' && await page.textContent('#share-1') === 'RM 58.00',
    'total: two equal shares');
  check((await page.textContent('#leftover')).includes('No rounding leftover'), 'total: exact shares say there is no leftover');
  check(await page.getAttribute('#share-0', 'aria-label') === 'Person 1 pays', 'share outputs have aria labels');
  check((await page.textContent('#split-status')).includes('2 people'), 'split result is announced');

  await page.uncheck('#service-on');
  await page.fill('#sst-rate', '8');
  await page.click('#split-button');
  await page.waitForFunction(() => document.getElementById('grand-total').textContent === 'RM 108.00');
  check(await page.textContent('#service-total') === 'RM 0.00' && await page.textContent('#sst-total') === 'RM 8.00',
    'rates: service charge can be off and SST can be edited');
  check(await page.textContent('#sst-label') === 'SST (8%)', 'rates: SST label shows the edited rate');

  await page.check('#service-on');
  await page.fill('#service-rate', '12.5');
  await page.uncheck('#sst-on');
  await page.click('#split-button');
  await page.waitForFunction(() => document.getElementById('grand-total').textContent === 'RM 112.50');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('ca.bill-split.v1')).serviceRate) === 12.5,
    'rates: service rate is saved on this device');
  await page.reload();
  await page.waitForSelector('#total');
  check(await page.inputValue('#service-rate') === '12.5' && await page.isChecked('#service-on') &&
    !(await page.isChecked('#sst-on')), 'rates: last-used rates return after a reload');

  await page.click('#mode-items');
  await page.uncheck('#service-on');
  await page.fill('#item-name', 'Nasi lemak');
  await page.fill('#item-price', '20.00');
  await page.click('#add-item');
  await page.fill('#item-name', 'Teh tarik');
  await page.fill('#item-price', '10.00');
  await page.click('#add-item');
  await page.waitForFunction(() => document.querySelectorAll('#item-list .item-card').length === 2);
  await page.click('#split-button');
  await page.waitForSelector('#share-0');
  check(await page.textContent('#grand-total') === 'RM 30.00' &&
    await page.textContent('#share-0') === 'RM 15.00' && await page.textContent('#share-1') === 'RM 15.00',
  'items: two items shared by two people split evenly');

  const nasi = page.locator('#item-list .item-card', { hasText: 'Nasi lemak' });
  await nasi.locator('input[data-person="1"]').uncheck();
  await page.click('#split-button');
  await page.waitForFunction(() => document.getElementById('share-0').textContent === 'RM 25.00');
  check(await page.textContent('#share-1') === 'RM 5.00', 'items: unticking one person makes an uneven split');
  check((await page.textContent('#share-0')).includes('RM 25.00'), 'items: the person with the extra item pays more');

  await page.fill('#item-name', 'Bad price');
  await page.fill('#item-price', 'free');
  await page.click('#add-item');
  check((await page.textContent('#split-error')).includes('price'), 'items: a bad price is refused with a clear message');

  await page.click('#mode-total');
  await page.check('#service-on');
  await page.fill('#service-rate', '10');
  await page.check('#sst-on');
  await page.fill('#sst-rate', '6');
  await page.fill('#total', '100.00');
  await page.click('#split-button');
  await page.waitForFunction(() => document.getElementById('grand-total').textContent === 'RM 116.00');
  await page.reload();
  await ready(page);
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('#total');
  check(await page.isVisible('#total') && await page.isVisible('#split-button'), 'offline: app opens with the network off');
  await page.fill('#total', '100.00');
  await page.click('#split-button');
  await page.waitForSelector('#share-0');
  check(await page.textContent('#grand-total') === 'RM 116.00' && await page.textContent('#share-0') === 'RM 58.00',
    'offline: saved rates still split the bill');
  await context.setOffline(false);

  const external = [...requested].filter((u) => !u.startsWith(`http://127.0.0.1:${PORT}/`));
  check(external.length === 0, 'no external requests' + (external.length ? ': ' + external : ''));
  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

  await browser.close();
  server.kill();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });