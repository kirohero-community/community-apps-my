// Browser test for the empty app shell: My apps, Categories, theme, offline,
// 390 px and 320 px. Dev-only, not shipped.
// Run: NODE_PATH=<dir with node_modules/playwright> [E2E_CHROME=<chromium>] node tests/e2e-menu.js [outDir]
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const Menu = require('../js/menu.js');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tests', 'out-menu');
const SHOTS = path.join(OUT, 'shots');
let PORT = +process.env.E2E_PORT || 8700 + Math.floor(Math.random() * 100);
if (PORT === 8765) PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/${path.basename(ROOT)}/`;
const ISSUE = 'https://github.com/kirohero-community/community-apps-my/issues/new?template=new-app.yml';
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
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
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
  check(await page.isVisible('#view-mine') && !(await page.isVisible('#view-cats')), 'My apps is the first view');
  check(await page.getAttribute('#tab-mine', 'aria-current') === 'page' && !(await page.getAttribute('#tab-cats', 'aria-current')), 'My apps tab is selected');
  check(await page.isVisible('#mine-empty') && (await page.getAttribute('#mine-empty a', 'href')) === ISSUE, 'My apps has a friendly empty state and New app link');
  check(await page.isVisible('#add-more') === false && await page.isVisible('#mine-edit') === false, 'empty My apps hides Add and Edit');
  check(!(await page.isVisible('#today')) && !(await page.isVisible('#continue-wrap')), 'no Today or Continue with no apps');
  check((await page.locator('#mine-list a').count()) === 0 && Menu.GAMES.length === 13 && Menu.GAMES[12].id === 'credits-tracker',
    'My apps starts empty and all thirteen apps are registered');

  await page.click('#tab-cats');
  check(page.url().endsWith('#categories') && await page.isVisible('#view-cats') && !(await page.isVisible('#view-mine')), 'Categories opens at #categories');
  check(!(await page.isVisible('#cats-empty')), 'Categories hides the empty state once an app exists');
  check((await page.locator('#groups .group').count()) === 4 && (await page.locator('#groups a[data-game="focus-timer"]').count()) === 1 &&
    (await page.locator('#groups a[data-game="rewind-runner"]').count()) === 1 &&
    (await page.locator('#groups a[data-game="kiro-glide"]').count()) === 1 &&
    (await page.locator('#groups a[data-game="malaysia-holidays"]').count()) === 1 &&
    (await page.locator('#groups a[data-game="brick-ideas"]').count()) === 1 &&
    (await page.locator('#groups a[data-game="caffeinated-kiro"]').count()) === 1 &&
    (await page.locator('#groups a[data-game="spend-tracker"]').count()) === 1 &&
    (await page.locator('#groups a[data-game="cheer-cards"]').count()) === 1 &&
    (await page.locator('#groups a[data-game="bill-split"]').count()) === 1 &&
    (await page.locator('#groups a[data-game="credits-tracker"]').count()) === 1,
    'Focus Timer, Rewind Runner, Kiro Glide, Malaysia Holidays, Brick Ideas, Caffeinated Kiro, Spend Tracker, Cheer Cards, Bill Split and Credits Tracker each appear in one category');
  await page.goBack();
  await page.waitForTimeout(150);
  check(await page.isVisible('#view-mine') && !page.url().includes('#categories'), 'Back returns to My apps');

  const swInfo = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    const names = await caches.keys();
    const cache = await caches.open(names[0]);
    return { scope: reg.scope, names, keys: (await cache.keys()).map((r) => r.url) };
  });
  check(swInfo.scope === BASE, 'service worker scope is the site root: ' + swInfo.scope);
  check(swInfo.names.length === 1 && swInfo.names[0] === 'community-apps-my-v0.24.0', 'one versioned cache: ' + swInfo.names.join(','));
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const precache = JSON.parse(swSrc.match(/const PRECACHE = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));
  const missing = precache.map((p) => new URL(p, BASE).href).filter((u) => !swInfo.keys.includes(u));
  check(missing.length === 0, `all ${precache.length} precache entries are cached` + (missing.length ? ': ' + missing : ''));
  check(await page.textContent('#app-version') === 'Version v0.24.0', 'footer shows version 0.24.0');

  const JOIN = 'https://github.com/kirohero-community/community-apps-my/issues';
  const join = await page.$eval('#join-us', (a) => ({ href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel') }));
  check(join.href === JOIN && join.target === '_blank' && join.rel === 'noopener noreferrer', 'Join us links to the issues page in a safe new tab');
  check(await page.getAttribute('#install-help', 'aria-label') === 'How to add this app to your home screen', 'the ? button is labelled');
  const helpBox = await page.$eval('#install-help', (b) => { const r = b.getBoundingClientRect(); return { w: r.width, h: r.height }; });
  check(helpBox.w >= 44 && helpBox.h >= 44, `the ? button is a 44 px tap target (${helpBox.w}x${helpBox.h})`);
  await page.click('#install-help');
  check(await page.isVisible('#install-guide') && await page.evaluate(() => document.activeElement.closest('#install-guide') !== null), 'the ? opens the guide and moves focus into it');
  check(await page.evaluate(() => document.querySelector('#install-guide').getAttribute('aria-labelledby')) === 'help-title', 'the guide is labelled');
  await page.keyboard.press('Escape');
  check(!(await page.isVisible('#install-guide')), 'Esc closes the guide');
  check(await page.evaluate(() => document.activeElement.id) === 'install-help', 'focus returns to the ? button');
  await page.focus('#install-help');
  await page.keyboard.press('Enter');
  check(await page.isVisible('#install-guide'), 'keyboard opens the guide');
  await page.keyboard.press('Tab');
  check(await page.evaluate(() => document.activeElement.closest('#install-guide') !== null), 'Tab stays inside the guide');
  await page.keyboard.press('Escape');
  check(!(await page.isVisible('#install-guide')), 'keyboard closes the guide');

  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('ca.theme.v1', t), theme);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(BASE);
      const fit = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        right: Math.max(...[...document.querySelectorAll('.tab, #mine-empty, footer .btn:not([hidden])')].map((x) => x.getBoundingClientRect().right)),
        small: [...document.querySelectorAll('.tab, footer .btn:not([hidden])')].filter((x) => x.getBoundingClientRect().height < 44).length,
        theme: document.documentElement.getAttribute('data-theme')
      }));
      check(fit.theme === theme && fit.sw <= width && fit.right <= width && fit.small === 0,
        `${theme} ${width}px My apps: no sideways scroll, 44 px controls (${fit.sw}, ${fit.right})`);
      await page.screenshot({ path: path.join(SHOTS, `home-${theme}-${width}.png`), fullPage: true });
      await page.goto(BASE + '#categories');
      const cat = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        right: Math.max(...[...document.querySelectorAll('#groups .card, #groups .c-add')].map((x) => x.getBoundingClientRect().right))
      }));
      check(cat.sw <= width && cat.right <= width, `${theme} ${width}px Categories fits`);
      await page.screenshot({ path: path.join(SHOTS, `categories-${theme}-${width}.png`), fullPage: true });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => localStorage.removeItem('ca.theme.v1'));

  await context.setOffline(true);
  await page.goto(BASE);
  check(await page.isVisible('#mine-empty'), 'offline: My apps still draws its empty state');
  await page.click('#tab-cats');
  check(await page.locator('#groups a[data-game="focus-timer"]').isVisible(), 'offline: Categories still lists Focus Timer');
  await page.goto(BASE);
  await page.click('#install-help');
  check(await page.isVisible('#install-guide'), 'offline: the home-screen guide opens from the cache');
  await page.keyboard.press('Escape');
  await context.setOffline(false);

  const external = [...requested].filter((u) => !u.startsWith(`http://127.0.0.1:${PORT}/`));
  check(external.length === 0, 'no external requests' + (external.length ? ': ' + external : ''));
  const notPre = [...requested].filter((u) => u.startsWith(BASE) && !u.includes('?') && !u.includes('#') && !u.endsWith('sw.js'))
    .map((u) => './' + u.slice(BASE.length)).filter((p) => !swSrc.includes(`'${p}'`));
  check(notPre.length === 0, 'every file the shell loads is precached' + (notPre.length ? ': ' + notPre : ''));
  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

  await browser.close();
  server.kill();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });