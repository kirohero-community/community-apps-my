// Browser checks for Spend Tracker: phone layouts, money flows, local saves,
// exports, offline use and no outside requests. Dev-only.
// Run: NODE_PATH=<dir with node_modules/playwright> E2E_CHROME=<chromium> node tests/e2e-spend-tracker.js
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tests', 'out-spend-tracker');
const SHOTS = path.join(OUT, 'shots');
let PORT = +process.env.E2E_PORT || 8700 + Math.floor(Math.random() * 100);
if (PORT === 8765) PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/${path.basename(ROOT)}/`;
const APP = BASE + 'apps/spend-tracker/';
const BG = { light: 'rgb(235, 235, 232)', dark: 'rgb(18, 18, 18)' };
let failures = 0;
function check(ok, msg) {
  console.log((ok ? 'PASS ' : 'FAIL ') + msg);
  if (!ok) failures++;
}
const open = async (page, title) => page.locator('summary', { hasText: title }).click();
const spends = (page) => page.evaluate(() => new Promise((resolve, reject) => {
  const open = indexedDB.open('ca.spend-tracker.db');
  open.onsuccess = () => {
    const req = open.result.transaction('spends', 'readonly').objectStore('spends').getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  };
  open.onerror = () => reject(open.error);
}));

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
  await page.waitForSelector('#amount');
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  check(await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content').then((c) => /connect-src 'none'/.test(c) && /img-src 'self' data: blob:/.test(c)),
    'CSP blocks connections and allows only local receipt images');
  check(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'reduced motion is on');

  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('ca.theme.v1', t), theme);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(APP);
      await page.waitForSelector('#amount');
      const fit = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        right: Math.max(0, ...[...document.querySelectorAll('button, input, select, summary, .bar a, .app-foot a')]
          .filter((x) => !!(x.offsetWidth || x.offsetHeight))
          .map((x) => x.getBoundingClientRect().right)),
        small: [...document.querySelectorAll('button, input, select, summary, .bar a, .app-foot a')]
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

  const photoBase64 = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8f8f6';
    ctx.fillRect(0, 0, 1200, 800);
    ctx.fillStyle = '#24548a';
    ctx.fillRect(100, 100, 1000, 500);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  const photoPath = path.join(OUT, 'receipt.png');
  fs.writeFileSync(photoPath, Buffer.from(photoBase64, 'base64'));

  await page.fill('#amount', '12.50');
  await page.selectOption('#category', 'Food');
  await page.fill('#note', 'Lunch');
  await page.setInputFiles('#receipt', photoPath);
  await page.waitForSelector('#photo-preview[src^="data:image/jpeg"]');
  await page.click('#save-spend');
  await page.waitForFunction(() => document.querySelectorAll('#spend-list .entry').length === 1);
  check((await page.textContent('#daily-total')).includes('12.50'), 'add: daily total uses the amount');
  let saved = await spends(page);
  check(saved.length === 1 && saved[0].amountCents === 1250 && saved[0].note === 'Lunch' && saved[0].photoId,
    'add: spend and receipt link are in IndexedDB with integer cents');
  const photo = await page.evaluate((id) => new Promise((resolve, reject) => {
    const open = indexedDB.open('ca.spend-tracker.db');
    open.onsuccess = () => {
      const req = open.result.transaction('photos', 'readonly').objectStore('photos').get(id);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    };
    open.onerror = () => reject(open.error);
  }), saved[0].photoId);
  check(photo && photo.width === 1000 && photo.height === 667 && /^data:image\/jpeg;base64,/.test(photo.data),
    'receipt photo shrinks to a 1000 px JPEG before saving');

  await page.click('#spend-list .entry button[aria-label^="Edit "]');
  await page.fill('#amount', '15');
  await page.click('#save-spend');
  await page.waitForFunction(() => (document.getElementById('daily-total') || {}).textContent.includes('15.00'));
  saved = await spends(page);
  check(saved[0].amountCents === 1500 && saved[0].photoId === photo.id, 'edit: amount changes and receipt stays');
  page.once('dialog', (dialog) => dialog.accept());
  await page.click('#spend-list .entry button[aria-label^="Delete "]');
  await page.waitForFunction(() => document.querySelectorAll('#spend-list .entry').length === 0);
  check(await page.isVisible('#day-empty'), 'delete: confirm removes the spend');

  await open(page, 'Quick paste');
  await page.fill('#paste-input', 'lunch 12.50\n12.50 grab\nnot money');
  await page.click('#preview-paste');
  check(await page.locator('#paste-preview li').count() === 2 && (await page.textContent('#paste-preview')).includes('1 line skipped'),
    'paste: preview shows two spends and one skipped line');
  await page.click('#save-paste');
  await page.waitForFunction(() => document.querySelectorAll('#spend-list .entry').length === 2);
  check((await page.textContent('#daily-total')).includes('25.00'), 'paste: both entries save together');

  await open(page, 'Edit budgets');
  await page.fill('#overall-budget', '30');
  await page.click('#budget-form button[type="submit"]');
  check((await page.textContent('#overall-budget-status')).includes('Near budget'), 'budget: 80% warning shows');
  check(await page.getAttribute('#overall-budget-status', 'class').then((c) => c.includes('near')), 'budget: warning has the near state');
  await page.fill('input[data-category="Food"]', '15');
  await page.click('#budget-form button[type="submit"]');
  check((await page.textContent('#monthly-categories')).includes('Near budget'), 'budget: per-category warning shows too');

  await open(page, 'Your categories');
  await page.fill('#new-category', 'Coffee');
  await page.click('#category-form button[type="submit"]');
  check((await page.textContent('#custom-categories')).includes('Coffee') &&
    await page.locator('#category option[value="Coffee"]').count() === 1, 'categories: a custom category can be added');

  await open(page, 'Savings goals');
  await page.fill('#goal-name', 'New phone');
  await page.fill('#goal-target', '100');
  await page.fill('#goal-saved', '25');
  await page.click('#save-goal');
  await page.waitForSelector('#goal-list progress');
  check(await page.getAttribute('#goal-list progress', 'aria-valuetext') === '25% saved', 'goal: progress bar starts at 25%');
  await page.click('button[aria-label="Edit savings goal New phone"]');
  await page.fill('#goal-saved', '50');
  await page.click('#save-goal');
  check(await page.getAttribute('#goal-list progress', 'aria-valuetext') === '50% saved', 'goal: editing saved amount updates the bar');

  await page.selectOption('#currency', 'USD');
  check((await page.textContent('#daily-total')).includes('25.00'), 'currency: amount stays the same without conversion');
  await page.reload();
  await page.waitForFunction(() => document.querySelectorAll('#spend-list .entry').length === 2);
  check(await page.getAttribute('#goal-list progress', 'aria-valuetext') === '50% saved' &&
    (await page.inputValue('#currency')) === 'USD' && (await page.textContent('#overall-budget-status')).includes('Near budget'),
    'reload: spends, budget, goal and currency survive');

  await open(page, 'Your data');
  const [jsonDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#export-json')
  ]);
  const json = JSON.parse(fs.readFileSync(await jsonDownload.path(), 'utf8'));
  check(/spend-tracker-.*\.json$/.test(jsonDownload.suggestedFilename()) && json.app === 'spend-tracker' && json.spends.length === 2 && json.settings.currency === 'USD',
    'export: JSON download has spends and settings');
  const [csvDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#export-csv')
  ]);
  const csv = fs.readFileSync(await csvDownload.path(), 'utf8');
  check(/spend-tracker-.*\.csv$/.test(csvDownload.suggestedFilename()) && csv.includes('12.50') && csv.includes('USD'),
    'export: CSV download has spend rows');

  page.once('dialog', (dialog) => dialog.accept());
  await page.setInputFiles('#import-json', await jsonDownload.path());
  await page.waitForFunction(() => (document.getElementById('app-status') || {}).textContent.includes('Backup imported'));
  check(await page.inputValue('#currency') === 'USD' && await page.locator('#spend-list .entry').count() === 2,
    'import: a JSON backup restores settings and spends');

  await page.reload();
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  await context.setOffline(true);
  await page.goto(APP);
  await page.waitForSelector('#amount');
  await page.fill('#amount', '3');
  await page.selectOption('#category', 'Transport');
  await page.fill('#note', 'Bus');
  await page.click('#save-spend');
  await page.waitForFunction(() => document.querySelectorAll('#spend-list .entry').length === 3);
  check(await page.isVisible('#amount') && (await page.textContent('#daily-total')).includes('28.00'), 'offline: app opens and saves');
  await context.setOffline(false);

  page.once('dialog', (dialog) => dialog.accept());
  await open(page, 'Your data');
  await page.click('#delete-all');
  await page.waitForFunction(() => document.querySelectorAll('#spend-list .entry').length === 0);
  const afterDelete = await spends(page);
  check(afterDelete.length === 0 && await page.evaluate(() => localStorage.getItem('ca.spend-tracker.settings.v1') === null),
    'delete all: confirm clears IndexedDB spends and local settings');

  const external = [...requested].filter((u) => !u.startsWith(`http://127.0.0.1:${PORT}/`) && !u.startsWith('data:') && !u.startsWith('blob:'));
  check(external.length === 0, 'no external requests' + (external.length ? ': ' + external : ''));
  const realErrors = errors.filter((e) => !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e));
  check(realErrors.length === 0, 'no page errors' + (realErrors.length ? ': ' + realErrors.join(' | ') : ''));

  await browser.close();
  server.kill();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });