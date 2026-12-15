// Playwright checks for Malaysia Holidays: offline use, state saves,
// 390 px and 320 px, light and dark, reduced motion and no outside requests.
// Run: NODE_PATH=<dir with node_modules/playwright> E2E_CHROME=<chromium> node tests/e2e-malaysia-holidays.js [outDir]
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const L = require('../apps/malaysia-holidays/logic.js');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tests', 'out-malaysia-holidays');
const SHOTS = path.join(OUT, 'shots');
let PORT = +process.env.E2E_PORT || 8700 + Math.floor(Math.random() * 100);
if (PORT === 8765) PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/${path.basename(ROOT)}/`;
const APP = BASE + 'apps/malaysia-holidays/';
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
  await page.goto(BASE + '#categories');
  check(await page.locator('#groups a[data-game="malaysia-holidays"]').count() === 1, 'menu lists Malaysia Holidays in Categories');

  await page.goto(APP);
  await page.waitForSelector('#state');
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  check(await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content').then((c) => /connect-src 'none'/.test(c)), 'app CSP blocks every connection');
  check(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'reduced motion is on for the test browser');
  check(await page.locator('#state option').count() === 16, 'state picker has 13 states and 3 federal territories');
  check(await page.getAttribute('#state', 'aria-label') === 'State or federal territory', 'state picker has an aria label');
  check(await page.getAttribute('.bar .exit', 'aria-label') === 'Exit to menu', 'Exit has an aria label');

  await page.selectOption('#state', 'jhr');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('ca.malaysia-holidays.v1')).state) === 'jhr', 'choosing Johor saves the state');
  await page.reload();
  await page.waitForSelector('#state');
  check(await page.inputValue('#state') === 'jhr', 'saved state survives a reload');
  check(await page.getAttribute('.mh-group-btn[data-group="B"]', 'aria-pressed') === 'true', 'Johor defaults to school group B');
  await page.click('.mh-group-btn[data-group="B"]');
  check(await page.getAttribute('.mh-group-btn[data-group="B"]', 'aria-pressed') === 'true', 'group switch selects B');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('ca.malaysia-holidays.v1')).group) === 'B', 'choosing a group saves it');
  await page.reload();
  await page.waitForSelector('#state');
  check(await page.getAttribute('.mh-group-btn[data-group="B"]', 'aria-pressed') === 'true', 'saved group survives a reload');
  await page.click('.mh-group-btn[data-group="A"]');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('ca.malaysia-holidays.v1')).group) === 'A', 'choosing Group A saves it');
  await page.reload();
  await page.waitForSelector('#state');
  check(await page.getAttribute('.mh-group-btn[data-group="A"]', 'aria-pressed') === 'true', 'a saved Group A choice stays for Johor');
  check(await page.textContent('#group-note') === 'Group A: Kedah, Kelantan, Terengganu.', 'Group A lists the official KPM states');
  check((await page.textContent('#calendar')).includes("Sultan of Johor's Birthday"), 'Johor sees its own holiday');
  check(!(await page.textContent('#calendar')).includes('Federal Territory Day'), 'Johor does not see Federal Territory Day');
  check(await page.locator('.mh-day.mh-school').count() > 0, 'school holidays show on the calendar');

  await page.click('.mh-year[data-year="2027"]');
  check(await page.textContent('#calendar-title') === '2027 calendar', 'year button shows 2027');
  check(await page.getAttribute('.mh-year[data-year="2027"]', 'aria-pressed') === 'true', 'year button exposes its selected state');
  check((await page.textContent('#calendar')).includes('Chinese New Year'), '2027 shows its built-in holidays');

  await page.click('.mh-year[data-year="2028"]');
  check(await page.textContent('#calendar-title') === '2028 calendar', 'year button shows 2028');
  check((await page.textContent('#school-note')).includes('Not announced yet'), '2028 school holidays say they are not announced');
  check(await page.locator('.mh-day.mh-school').count() === 0, '2028 does not invent school holidays');

  await page.click('.mh-year[data-year="2026"]');
  check(/^\d+(bis)?\/\d+$/.test(await page.locator('.mh-lunar').first().textContent()), 'day cells show a lunar month/day label');
  const cnyCell = page.locator('.mh-day[aria-label^="Tue, 17 Feb 2026"]');
  check(await cnyCell.locator('.mh-lunar').textContent() === '1/1', 'Chinese New Year day shows lunar 1/1');
  check(await page.locator('.mh-fest-dot').count() > 0, 'lunar festivals are marked on the calendar');

  await page.evaluate(() => localStorage.setItem('ca.malaysia-holidays.v1', JSON.stringify({ state: 'jhr' })));
  await page.reload();
  const expected = L.upcomingWithSchool('jhr', 'B', new Date(), 6)[0];
  const upcomingText = await page.textContent('#upcoming-list');
  check(expected && upcomingText.includes(expected.name), 'Upcoming starts with the next holiday from today');
  check((await page.textContent('#calendar')).includes('Long'), 'calendar marks long breaks');
  check((await page.textContent('#calendar')).includes('Tentative'), 'calendar marks tentative dates');

  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('ca.theme.v1', t), theme);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(APP);
      await page.waitForSelector('#state');
      const fit = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        theme: document.documentElement.getAttribute('data-theme'),
        bg: getComputedStyle(document.body).backgroundColor,
        right: Math.max(...[...document.querySelectorAll('.mh-controls select, .mh-year, .bar .btn, .app-foot a')].map((x) => x.getBoundingClientRect().right)),
        small: [...document.querySelectorAll('.mh-controls select, .mh-year, .bar .btn, .app-foot a')].filter((x) => x.getBoundingClientRect().height < 44).length,
        cellOverflow: Math.max(0, ...[...document.querySelectorAll('.mh-day')].map((x) => x.scrollWidth - x.clientWidth))
      }));
      check(fit.theme === theme && fit.bg === BG[theme] && fit.sw <= width && fit.right <= width && fit.small === 0 && fit.cellOverflow === 0,
        `${theme} ${width}px: theme, no sideways scroll, 44 px controls (${fit.sw}, ${fit.right}, cell ${fit.cellOverflow})`);
      await page.screenshot({ path: path.join(SHOTS, `app-${theme}-${width}.png`), fullPage: true });
    }
  }

  await page.evaluate(() => localStorage.setItem('ca.malaysia-holidays.v1', JSON.stringify({ state: 'jhr' })));
  await page.reload();
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('#state');
  check(await page.inputValue('#state') === 'jhr', 'offline: saved state survives');
  await page.click('.mh-year[data-year="2027"]');
  check((await page.textContent('#calendar-title')) === '2027 calendar', 'offline: year switch still works');
  await context.setOffline(false);

  const badContext = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await badContext.addInitScript(() => {
    try { localStorage.setItem('ca.malaysia-holidays.v1', JSON.stringify({ state: 'bad-state' })); } catch (e) { /* storage blocked */ }
  });
  const badPage = await badContext.newPage();
  await badPage.goto(APP);
  await badPage.waitForSelector('#state');
  check(await badPage.inputValue('#state') === 'kul', 'bad saved state falls back to Kuala Lumpur');
  check((await badPage.textContent('#calendar')).includes('Federal Territory Day'), 'fallback state shows its own holiday');
  await badContext.close();

  const clockContext = await browser.newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, colorScheme: 'light', reducedMotion: 'reduce'
  });
  const clockPage = await clockContext.newPage();
  await clockPage.clock.setFixedTime(new Date(2026, 5, 15, 9, 0, 0));
  await clockPage.goto(APP);
  await clockPage.waitForSelector('#state');
  const monthBox = (locator) => locator.evaluate((node) => {
    const r = node.getBoundingClientRect();
    return { top: Math.round(r.top), bottom: Math.round(r.bottom) };
  });
  const january = clockPage.locator('.mh-month').first();
  const june = clockPage.locator('.mh-month').nth(5);
  const janBox = await monthBox(january);
  const juneBox = await monthBox(june);
  check(await clockPage.locator('.mh-month.mh-this-month').count() === 1
    && await june.evaluate((n) => n.classList.contains('mh-this-month')),
    'fixed clock on 15 June 2026 marks only June as this month');
  check((await june.locator('h3').textContent()).includes('This month'), 'current month heading has a This month badge');
  check(await june.evaluate((n) => getComputedStyle(n).outlineStyle === 'solid'), 'current month has an outline');
  check(juneBox.top >= 0 && juneBox.top < 844 && janBox.bottom < 0,
    `load scrolls June into view and leaves January above (${juneBox.top}, January ${janBox.bottom})`);
  await clockPage.click('.mh-year[data-year="2027"]');
  const nextJan = await monthBox(clockPage.locator('.mh-month').first());
  check(nextJan.top >= 0 && nextJan.top < 844, `switching to 2027 starts at January (${nextJan.top})`);
  check(await clockPage.locator('.mh-this-month').count() === 0, '2027 has no This month mark');
  await clockContext.close();

  const appFiles = ['index.html', 'template.css', 'data.js', 'logic.js', 'app.js'];
  const wordHits = appFiles.filter((f) => /\bplay\b/i.test(fs.readFileSync(path.join(ROOT, 'apps', 'malaysia-holidays', f), 'utf8')));
  check(wordHits.length === 0, 'app files avoid the banned word' + (wordHits.length ? ': ' + wordHits.join(', ') : ''));

  const external = [...requested].filter((u) => !u.startsWith(`http://127.0.0.1:${PORT}/`));
  check(external.length === 0, 'no external requests' + (external.length ? ': ' + external : ''));
  const realErrors = errors.filter((e) => !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e));
  check(realErrors.length === 0, 'no page errors' + (realErrors.length ? ': ' + realErrors.join(' | ') : ''));

  await browser.close();
  server.kill();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });