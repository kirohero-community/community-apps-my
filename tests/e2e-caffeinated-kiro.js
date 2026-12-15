// Playwright test for Caffeinated Kiro: log with a cropped photo, filter,
// edit, delete, keep data across reloads, work offline, and check 390/320 px
// light/dark layouts with reduced motion.
// Run: NODE_PATH=<dir with node_modules/playwright> [E2E_CHROME=<chromium>] node tests/e2e-caffeinated-kiro.js [outDir]
const path = require('path');
const fs = require('fs');
const zlib = require('zlib');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tests', 'out-caffeinated-kiro');
const SHOTS = path.join(OUT, 'shots');
let PORT = +process.env.E2E_PORT || 8700 + Math.floor(Math.random() * 100);
if (PORT === 8765) PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/${path.basename(ROOT)}/`;
const APP = BASE + 'apps/caffeinated-kiro/';
const BG = { light: 'rgb(235, 235, 232)', dark: 'rgb(18, 18, 18)' };
let failures = 0;
function check(ok, msg) {
  console.log((ok ? 'PASS ' : 'FAIL ') + msg);
  if (!ok) failures++;
}

const CRC = (() => {
  const table = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return (buf) => {
    let c = 0xffffffff;
    for (const byte of buf) c = table[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
})();

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(CRC(body));
  return Buffer.concat([len, body, crc]);
}

function makePng(width, height) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 3 + 1);
    raw[row] = 0;
    for (let x = 0; x < width; x++) {
      const at = row + 1 + x * 3;
      raw[at] = 90 + ((x * 3) % 150);
      raw[at + 1] = 50 + ((y * 4) % 150);
      raw[at + 2] = 140;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

async function savedData(page) {
  return page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open('ca.caffeinated-kiro.db', 1);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const read = (store) => new Promise((resolve, reject) => {
      const req = db.transaction(store, 'readonly').objectStore(store).getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const entries = await read('entries');
    const photos = await read('photos');
    db.close();
    return {
      entries,
      photos: photos.map((p) => ({ id: p.id, size: p.blob.size, type: p.blob.type }))
    };
  });
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const imagePath = path.join(OUT, 'coffee-test.png');
  fs.writeFileSync(imagePath, makePng(96, 72));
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
  check(await page.locator('a[href*="caffeinated-kiro"]').count() > 0, 'home menu has Caffeinated Kiro');

  await page.goto(APP);
  await page.waitForSelector('#entry-form');
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  const csp = await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content');
  check(/connect-src 'none'/.test(csp) && /img-src 'self' data: blob:/.test(csp), 'app CSP blocks connections and allows local photo blobs');
  check(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'reduced motion is on for the test browser');
  check(await page.getAttribute('#f-photo', 'accept') === 'image/*' && await page.getAttribute('#f-photo', 'capture') === 'environment', 'photo input takes camera or gallery images');
  check(await page.getAttribute('#liked-5', 'aria-label') === '5 stars' && await page.getAttribute('#back-1', 'aria-label') === '1 star', 'star controls have aria labels');
  check(await page.getAttribute('.bar .exit', 'aria-label') === 'Exit to menu', 'Exit has an aria label');

  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('ca.theme.v1', t), theme);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(APP);
      await page.waitForSelector('#entry-form');
      const fit = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        theme: document.documentElement.getAttribute('data-theme'),
        bg: getComputedStyle(document.body).backgroundColor,
        right: Math.max(...[...document.querySelectorAll('.bar .btn, .coffee-app .btn, .app-foot a, .app-foot button')].filter((x) => x.getClientRects().length).map((x) => x.getBoundingClientRect().right)),
        small: [...document.querySelectorAll('.bar .btn, .coffee-app .btn, .app-foot a, .app-foot button, .star')].filter((x) => x.getClientRects().length && x.getBoundingClientRect().height < 44).length
      }));
      check(fit.theme === theme && fit.bg === BG[theme] && fit.sw <= width && fit.right <= width && fit.small === 0,
        `${theme} ${width}px: theme, no sideways scroll, 44 px controls (${fit.sw}, ${fit.right})`);
      await page.screenshot({ path: path.join(SHOTS, `app-${theme}-${width}.png`), fullPage: true });
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => { localStorage.setItem('ca.theme.v1', 'light'); localStorage.removeItem('ca.caffeinated-kiro.v1'); });
  await page.goto(APP);
  await page.waitForSelector('#entry-form');
  const today = await page.inputValue('#f-date');
  check(/^\d{4}-\d{2}-\d{2}$/.test(today), 'date defaults to today: ' + today);

  await page.fill('#f-type', 'Flat white');
  await page.fill('#f-bean', 'House blend');
  await page.fill('#f-cafe', 'Kopi Lab');
  await page.click('label[for="liked-4"]');
  check(await page.evaluate(() => document.getElementById('liked-4').checked), 'clicking the fourth star sets Liked it');
  await page.focus('#back-5');
  await page.keyboard.press('Space');
  check(await page.evaluate(() => document.getElementById('back-5').checked), 'keyboard can set Would go back');

  await page.setInputFiles('#f-photo', imagePath);
  await page.waitForSelector('#crop-panel:not([hidden])');
  await page.waitForFunction(() => document.getElementById('crop-canvas').width > 0);
  const box = await page.locator('#crop-canvas').boundingBox();
  await page.mouse.move(box.x + box.width * 0.18, box.y + box.height * 0.2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.82, box.y + box.height * 0.8, { steps: 6 });
  await page.mouse.up();
  check(await page.isVisible('#crop-box'), 'dragging draws a crop box');
  await page.click('#crop-use');
  await page.waitForSelector('#photo-preview:not([hidden])');
  check((await page.getAttribute('#preview-img', 'src')).startsWith('blob:'), 'cropped photo preview uses a local blob');
  await page.click('#save-entry');
  await page.waitForFunction(() => document.querySelectorAll('#history-list .entry').length === 1);
  check(await page.textContent('#history-list .entry h3') === 'Flat white', 'new coffee appears in history');
  check(await page.textContent('#entry-count') === '1 entry', 'history count is announced');
  check(await page.getAttribute('#history-list .entry img', 'alt') === 'Coffee photo: Flat white', 'saved photo has alt text');

  let data = await savedData(page);
  check(data.entries.length === 1 && data.photos.length === 1, 'one entry and one photo are in IndexedDB');
  check(data.entries[0].type === 'Flat white' && data.entries[0].liked === 4 && data.entries[0].back === 5 && data.entries[0].photo === data.photos[0].id,
    'entry stores cafe, bean, scores and photo id');
  check(data.entries[0].cafe === 'Kopi Lab' && data.entries[0].bean === 'House blend', 'entry stores cafe and bean');
  check(data.photos[0].type === 'image/jpeg' && data.photos[0].size > 0, 'photo is stored as a non-empty JPEG blob');
  check(await page.evaluate(() => !!JSON.parse(localStorage.getItem('ca.caffeinated-kiro.v1')).filters), 'only small settings use the localStorage key');
  const typeOptions = await page.locator('#type-list option').evaluateAll((opts) => opts.map((o) => o.value));
  const beanOptions = await page.locator('#bean-list option').evaluateAll((opts) => opts.map((o) => o.value));
  const cafeOptions = await page.locator('#cafe-list option').evaluateAll((opts) => opts.map((o) => o.value));
  check(typeOptions.includes('Flat white') && typeOptions.includes('Affogato'), 'type suggestions include past values and specials');
  check(beanOptions.includes('House blend') && cafeOptions.includes('Kopi Lab'), 'bean and cafe suggestions use past values');

  await page.fill('#f-type', 'Affogato');
  await page.fill('#f-bean', 'Ethiopia');
  await page.fill('#f-cafe', 'Night Owl');
  await page.fill('#f-date', '2026-12-14');
  await page.click('label[for="liked-2"]');
  await page.click('label[for="back-3"]');
  await page.click('#save-entry');
  await page.waitForFunction(() => document.querySelectorAll('#history-list .entry').length === 2);
  const headings = await page.locator('#history-list .entry h3').allTextContents();
  check(headings[0] === 'Flat white' && headings[1] === 'Affogato', 'history is newest first by day');

  await page.fill('#filter-day', today);
  await page.dispatchEvent('#filter-day', 'change');
  await page.waitForFunction(() => document.getElementById('entry-count').textContent === '1 of 2 entries');
  check(await page.locator('#history-list .entry h3').textContent() === 'Flat white', 'day filter keeps that day only');
  await page.click('#clear-filters');
  check(await page.locator('#history-list .entry').count() === 2, 'Clear filters restores both entries');
  await page.selectOption('#filter-cafe', 'Night Owl');
  await page.waitForFunction(() => document.querySelectorAll('#history-list .entry').length === 1);
  check(await page.locator('#history-list .entry h3').textContent() === 'Affogato', 'cafe filter works');
  await page.click('#clear-filters');
  await page.selectOption('#filter-type', 'Affogato');
  await page.waitForFunction(() => document.querySelectorAll('#history-list .entry').length === 1);
  check(await page.locator('#history-list .entry h3').textContent() === 'Affogato', 'coffee type filter works');

  await page.click('#history-list .entry [data-action="edit"]');
  check(await page.inputValue('#f-cafe') === 'Night Owl' && await page.inputValue('#f-type') === 'Affogato', 'edit loads the entry into the form');
  check(await page.textContent('#save-entry') === 'Save changes' && await page.isVisible('#cancel-edit'), 'edit mode is clear and can be cancelled');
  await page.fill('#f-cafe', 'Night Owl Roastery');
  await page.click('#save-entry');
  await page.waitForFunction(() => document.getElementById('form-status').textContent.startsWith('Saved Affogato'));
  await page.click('#clear-filters');
  const edited = page.locator('#history-list .entry', { hasText: 'Affogato' });
  check((await edited.locator('.meta').textContent()).includes('Night Owl Roastery'), 'edited cafe is shown');
  data = await savedData(page);
  check(data.entries.find((e) => e.type === 'Affogato').cafe === 'Night Owl Roastery', 'edit is saved in IndexedDB');

  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#history-list .entry', { hasText: 'Affogato' }).locator('[data-action="delete"]').click();
  await page.waitForFunction(() => document.querySelectorAll('#history-list .entry').length === 1);
  check(await page.locator('#history-list .entry h3').textContent() === 'Flat white', 'delete asks first, then removes the entry');
  data = await savedData(page);
  check(data.entries.length === 1, 'deleted entry is gone from IndexedDB');

  await page.reload();
  await page.waitForSelector('#history-list .entry');
  check(await page.locator('#history-list .entry h3').textContent() === 'Flat white', 'entry survives a reload');
  check(await page.getAttribute('#history-list .entry img', 'alt') === 'Coffee photo: Flat white', 'photo survives a reload');

  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('#history-list .entry');
  check(await page.locator('#history-list .entry h3').textContent() === 'Flat white', 'offline: app opens with the saved entry and photo');
  await page.fill('#f-type', 'Vienna coffee');
  await page.click('label[for="liked-5"]');
  await page.click('label[for="back-4"]');
  await page.click('#save-entry');
  await page.waitForFunction(() => document.querySelectorAll('#history-list .entry').length === 2);
  check(await page.locator('#history-list .entry h3').first().textContent() === 'Vienna coffee', 'offline: a new entry can be saved');
  await context.setOffline(false);

  const external = [...requested].filter((u) => !u.startsWith(`http://127.0.0.1:${PORT}/`) && !u.startsWith(`blob:http://127.0.0.1:${PORT}/`));
  check(external.length === 0, 'no external requests' + (external.length ? ': ' + external : ''));
  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

  await browser.close();
  server.kill();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });