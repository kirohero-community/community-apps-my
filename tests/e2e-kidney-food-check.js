// Playwright end-to-end test for Kidney Food Check. Dev-only.
// Run: NODE_PATH=<dir with node_modules/playwright> [E2E_CHROME=<chromium>] node tests/e2e-kidney-food-check.js [outDir]
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const Data = require('../apps/kidney-food-check/data.js');
const L = require('../apps/kidney-food-check/logic.js');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tests', 'out-kidney-food-check');
const SHOTS = path.join(OUT, 'shots');
let PORT = +process.env.E2E_PORT || 8700 + Math.floor(Math.random() * 100);
if (PORT === 8765) PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/${path.basename(ROOT)}/`;
const APP = BASE + 'apps/kidney-food-check/';
const BG = { light: 'rgb(235, 235, 232)', dark: 'rgb(18, 18, 18)' };
let failures = 0;
function check(ok, msg) {
  console.log((ok ? 'PASS ' : 'FAIL ') + msg);
  if (!ok) failures++;
}

async function choose(page, query, name) {
  await page.fill('#search', query);
  await page.waitForSelector('#suggestions:not([hidden])');
  await page.locator('#suggestions li', { hasText: name }).first().click();
  await page.waitForSelector('#result:not([hidden])');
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
  await page.waitForSelector('#search');
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  check(await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content').then((c) => /connect-src 'none'/.test(c)), 'app CSP blocks every connection');

  await choose(page, 'nasi lemak', 'Nasi Lemak');
  check(await page.textContent('#result h2') === 'Nasi Lemak', 'search finds Nasi Lemak');
  check(await page.locator('#result .badge').textContent() === 'No High mark', 'Nasi Lemak has no High mark');
  check(await page.locator('#result .disclaimer').textContent() === 'General guide only. Ask your doctor or dietitian.', 'every result has the doctor and dietitian note');
  const nasiText = await page.textContent('#result table');
  check(nasiText.includes('Sodium') && nasiText.includes('Potassium') && nasiText.includes('Phosphorus') && nasiText.includes('Protein'), 'result shows all four nutrients');
  check(nasiText.includes('Not on dialysis') && nasiText.includes('On dialysis'), 'protein is shown for both dialysis cases');
  check((await page.textContent('#status')).includes('Nasi Lemak'), 'the result is announced');
  check(await page.getAttribute('#search', 'role') === 'combobox' && await page.getAttribute('#search', 'aria-expanded') === 'false', 'accessible combobox closes after a pick');

  await choose(page, 'spinach', 'Bayam (Spinach)');
  check(await page.textContent('#result h2') === 'Bayam (Spinach)', 'raw search finds Bayam (Spinach)');
  check((await page.textContent('#result .meta')).includes('Raw ingredient'), 'raw item shows the Raw ingredient type');
  check((await page.textContent('#result .source')).includes('MyFCD'), 'raw item shows its official source');

  await choose(page, 'mee goreng', 'Mee Goreng');
  check(await page.locator('#result .badge').textContent() === 'Avoid', 'a High nutrient marks Mee Goreng Avoid');
  const altButtons = page.locator('#result .alternatives button');
  check(await altButtons.count() > 0, 'Avoid shows lower-rated alternatives');
  const altNames = await altButtons.allTextContents();
  const own = L.byId('myfcd-600');
  for (const text of altNames) {
    const name = text.replace(/ · .*$/, '');
    const item = Data.items.find((i) => i.name === name);
    check(!!item && item.type === 'food' && !L.isAvoid(item, 'nonDialysis'), 'alternative is a lower-rated food: ' + name);
  }

  await page.check('input[name="mode"][value="dialysis"]');
  check(await page.locator('#result .badge').textContent() === 'Avoid', 'dialysis mode still shows Avoid for high sodium');

  await page.click('#about summary');
  const about = await page.textContent('#about');
  check(about.includes('American Kidney Fund') && about.includes('KDOQI') && about.includes('140 mg'), 'About lists the cut-offs and their source');
  check(about.includes('Malaysian Food Composition Database') && about.includes('maintenance'), 'About lists the food source and archive note');
  check(!(/\bplay\b/i.test(await page.textContent('body'))), 'the page never uses the banned word');

  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('ca.theme.v1', t), theme);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(APP);
      await choose(page, 'nasi lemak', 'Nasi Lemak');
      const fit = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        theme: document.documentElement.getAttribute('data-theme'),
        bg: getComputedStyle(document.body).backgroundColor,
        right: Math.max(...[...document.querySelectorAll('.bar .btn, #search, .choice, .about summary, #result button, .app-foot a')].map((x) => x.getBoundingClientRect().right)),
        small: [...document.querySelectorAll('.bar .btn, #search, .choice, .about summary, #result button, .app-foot a')].filter((x) => x.getBoundingClientRect().height < 44).length
      }));
      check(fit.theme === theme && fit.bg === BG[theme] && fit.sw <= width && fit.right <= width && fit.small === 0,
        `${theme} ${width}px: theme, no sideways scroll, 44 px controls (${fit.sw}, ${fit.right}, small ${fit.small})`);
      await page.screenshot({ path: path.join(SHOTS, `app-${theme}-${width}.png`), fullPage: true });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto(APP);
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('#search');
  await choose(page, 'kuih', 'Kuih');
  check(await page.isVisible('#result h2'), 'offline: search and result still work');
  check((await page.textContent('#result .disclaimer')).includes('General guide only'), 'offline: the doctor and dietitian note is still shown');
  await context.setOffline(false);

  const external = [...requested].filter((u) => !u.startsWith(`http://127.0.0.1:${PORT}/`));
  check(external.length === 0, 'no external requests' + (external.length ? ': ' + external : ''));
  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

  await browser.close();
  server.kill();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
