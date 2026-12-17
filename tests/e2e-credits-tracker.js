// Playwright test for Credits Tracker: add, edit, delete, sort, total, soon
// warning, offline use, 390 px and 320 px. Dev-only, not shipped.
// Run: NODE_PATH=<dir with node_modules/playwright> [E2E_CHROME=<chromium>] node tests/e2e-credits-tracker.js [outDir]
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tests', 'out-credits-tracker');
const SHOTS = path.join(OUT, 'shots');
let PORT = +process.env.E2E_PORT || 8700 + Math.floor(Math.random() * 100);
if (PORT === 8765) PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/${path.basename(ROOT)}/`;
const APP = BASE + 'apps/credits-tracker/';
const KEY = 'ca.credits-tracker.v1';
const BG = { light: 'rgb(235, 235, 232)', dark: 'rgb(18, 18, 18)' };
let failures = 0;
function check(ok, msg) {
  console.log((ok ? 'PASS ' : 'FAIL ') + msg);
  if (!ok) failures++;
}
function iso(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function amount(text) {
  return Number(String(text).replace(/[^0-9.-]/g, ''));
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
  page.on('dialog', (d) => d.accept());

  for (let i = 0; i < 20; i++) {
    const res = await page.goto(BASE).catch(() => null);
    if (res && res.ok()) break;
    await new Promise((r) => setTimeout(r, 250));
  }
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  check(await page.locator('#mine-list a[href*="credits-tracker"]').count() === 0, 'My apps does not include the new app before it is added');

  await page.goto(APP);
  await page.waitForSelector('#credit-form');
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  check(await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content').then((c) => /connect-src 'none'/.test(c)), 'app CSP blocks every connection');
  check(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'reduced motion is on for the test browser');
  check(await page.textContent('#valid-total') === '0.00' && await page.isVisible('#credits-empty'), 'empty app shows zero total and the empty state');
  check(await page.isVisible('#soon-warning') === false, 'no warning with no credits');
  check(await page.locator('input').evaluateAll((els) => els.every((e) => !/code/i.test(e.name + ' ' + e.id + ' ' + e.placeholder))), 'no field asks for a credit code');
  check(await page.textContent('.note') !== null && (await page.locator('.note', { hasText: 'Do not store real credit codes here.' }).count()) === 1, 'the no-codes note is shown');

  await page.fill('#label', 'Bookshop');
  await page.fill('#amount', '20.00');
  await page.fill('#expiry', iso(5));
  await page.click('#save-credit');
  await page.waitForSelector('li.credit-row');
  check(await page.textContent('.credit-label') === 'Bookshop' && amount(await page.textContent('.credit-amount')) === 20, 'Add credit shows the label and amount');
  check((await page.textContent('.credit-meta')).includes('5 days left'), 'the row shows days left');
  check(amount(await page.textContent('#valid-total')) === 20, 'total shows the valid credit');
  check(await page.isVisible('#soon-warning') && (await page.textContent('#soon-warning')).includes('within 30 days'), 'opening warning uses the default 30 day window');
  check(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).credits.length, KEY) === 1, 'credit is saved on this device');

  await page.fill('#label', 'Old gift');
  await page.fill('#amount', '99.00');
  await page.fill('#expiry', iso(-2));
  await page.click('#save-credit');
  await page.waitForFunction(() => document.querySelectorAll('li.credit-row').length === 2);
  check(await page.locator('li.is-expired').count() === 1 && (await page.textContent('li.is-expired')).includes('Expired'), 'an expired credit is marked expired');
  check(amount(await page.textContent('#valid-total')) === 20, 'expired credits do not count in the total');
  check((await page.textContent('#soon-warning')).includes('1 credit'), 'expired credits do not count in the warning');

  await page.fill('#label', 'Later');
  await page.fill('#amount', '7.50');
  await page.fill('#expiry', iso(40));
  await page.click('#save-credit');
  await page.waitForFunction(() => document.querySelectorAll('li.credit-row').length === 3);
  check(amount(await page.textContent('#valid-total')) === 27.5, 'total adds both valid credits');
  check((await page.textContent('#soon-warning')).includes('1 credit'), '40 days is outside the default window');

  await page.fill('#soon-days', '60');
  await page.dispatchEvent('#soon-days', 'change');
  check((await page.textContent('#soon-warning')).includes('2 credits expire within 60 days'), 'the user can widen the soon window');
  check(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).soonDays, KEY) === 60, 'the soon window is saved');

  await page.selectOption('#sort', 'amount');
  check(amount(await page.textContent('li.credit-row:first-child .credit-amount')) === 99, 'sort by amount puts the largest first');
  await page.selectOption('#sort', 'days');
  check((await page.textContent('li.credit-row:first-child .credit-label')) === 'Old gift', 'sort by days left puts expired credits first');
  await page.selectOption('#sort', 'expiry');
  check((await page.textContent('li.credit-row:first-child .credit-label')) === 'Old gift', 'sort by expiry date starts with the oldest');
  check(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).sort, KEY) === 'expiry', 'the sort choice is saved');

  const editButton = page.locator('li.credit-row:has-text("Bookshop") [data-action="edit"]');
  await editButton.scrollIntoViewIfNeeded();
  await editButton.click();
  if (await page.textContent('#form-h') !== 'Edit credit') await editButton.click();
  check(await page.textContent('#form-h') === 'Edit credit' && await page.isVisible('#cancel-edit'), 'Edit opens the same form in edit mode');
  check(await page.inputValue('#label') === 'Bookshop' && await page.inputValue('#amount') === '20.00', 'edit fills the saved values');
  await page.fill('#label', 'Bookshop credit');
  await page.fill('#amount', '25');
  await page.click('#save-credit');
  check((await page.textContent('li.credit-row:has-text("Bookshop credit") .credit-label')) === 'Bookshop credit', 'Save changes updates the label');
  check(amount(await page.textContent('#valid-total')) === 32.5, 'total uses the edited amount');
  check(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).credits.filter((c) => c.label === 'Bookshop credit').length, KEY) === 1, 'the edit is saved');

  const deleteButton = page.locator('li.credit-row:has-text("Old gift") [data-action="delete"]');
  await deleteButton.scrollIntoViewIfNeeded();
  await deleteButton.click();
  if (await page.locator('li.credit-row:has-text("Old gift")').count()) await deleteButton.click();
  await page.waitForFunction(() => document.querySelectorAll('li.credit-row').length === 2);
  check(await page.locator('li.credit-row:has-text("Old gift")').count() === 0, 'Delete removes the credit after confirmation');
  check(amount(await page.textContent('#valid-total')) === 32.5, 'deleting an expired credit does not change the total');

  await page.reload();
  await page.waitForSelector('li.credit-row');
  check(await page.locator('li.credit-row').count() === 2 && amount(await page.textContent('#valid-total')) === 32.5, 'credits survive a reload');
  check(await page.inputValue('#soon-days') === '60' && await page.inputValue('#sort') === 'expiry', 'settings survive a reload');

  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('ca.theme.v1', t), theme);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(APP);
      await page.waitForSelector('li.credit-row');
      const fit = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        theme: document.documentElement.getAttribute('data-theme'),
        bg: getComputedStyle(document.body).backgroundColor,
        right: Math.max(...[...document.querySelectorAll('.bar .btn, .credits-app .btn:not([hidden]), .app-foot a')].map((x) => x.getBoundingClientRect().right)),
        small: [...document.querySelectorAll('.bar .btn, .credits-app .btn:not([hidden]), .app-foot a')].filter((x) => x.getBoundingClientRect().height < 44).length
      }));
      check(fit.theme === theme && fit.bg === BG[theme] && fit.sw <= width && fit.right <= width && fit.small === 0,
        `${theme} ${width}px: theme, no sideways scroll, 44 px controls (${fit.sw}, ${fit.right})`);
      await page.screenshot({ path: path.join(SHOTS, `app-${theme}-${width}.png`), fullPage: true });
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(APP);
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  await page.reload();
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('li.credit-row');
  check(await page.locator('li.credit-row').count() === 2, 'offline: app opens with its saved credits');
  await page.fill('#label', 'Offline credit');
  await page.fill('#amount', '1');
  await page.fill('#expiry', iso(1));
  await page.click('#save-credit');
  await page.waitForFunction(() => document.querySelectorAll('li.credit-row').length === 3);
  check((await page.textContent('li.credit-row:has-text("Offline credit") .credit-label')) === 'Offline credit', 'offline: a new credit still saves');
  await context.setOffline(false);

  const external = [...requested].filter((u) => !u.startsWith(`http://127.0.0.1:${PORT}/`));
  check(external.length === 0, 'no external requests' + (external.length ? ': ' + external : ''));
  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

  await browser.close();
  server.kill();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });