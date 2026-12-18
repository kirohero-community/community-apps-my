// Browser checks for Event Contacts: event and people flows, filters,
// follow-ups, backups, offline use and no outside requests. Dev-only.
// Run: NODE_PATH=<dir with node_modules/playwright> E2E_CHROME=<chromium> node tests/e2e-event-contacts.js
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tests', 'out-event-contacts');
const SHOTS = path.join(OUT, 'shots');
let PORT = +process.env.E2E_PORT || 8700 + Math.floor(Math.random() * 100);
if (PORT === 8765) PORT = 8766;
const BASE = `http://127.0.0.1:${PORT}/${path.basename(ROOT)}/`;
const APP = BASE + 'apps/event-contacts/';
const BG = { light: 'rgb(235, 235, 232)', dark: 'rgb(18, 18, 18)' };
let failures = 0;
function check(ok, msg) {
  console.log((ok ? 'PASS ' : 'FAIL ') + msg);
  if (!ok) failures++;
}
const stored = (page) => page.evaluate(() => new Promise((resolve, reject) => {
  const open = indexedDB.open('ca.event-contacts.db');
  open.onsuccess = () => {
    const db = open.result;
    const tx = db.transaction(['events', 'people', 'photos'], 'readonly');
    const events = tx.objectStore('events').getAll();
    const people = tx.objectStore('people').getAll();
    const photos = tx.objectStore('photos').getAll();
    tx.oncomplete = () => resolve({
      events: events.result,
      people: people.result,
      photos: photos.result.map((p) => ({
        id: p.id, personId: p.personId, kind: p.kind, type: p.type,
        width: p.width, height: p.height, size: p.blob ? p.blob.size : 0, isBlob: p.blob instanceof Blob
      }))
    });
    tx.onerror = () => reject(tx.error);
  };
  open.onerror = () => reject(open.error);
}));
const dayOffset = (page, offset) => page.evaluate((n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}, offset);

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const photoPath = path.join(OUT, 'tiny.png');
  fs.writeFileSync(photoPath, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAFgwJ/lK3W6wAAAABJRU5ErkJggg==', 'base64'));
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
  await page.waitForSelector('#tab-events');
  await page.waitForFunction(() => (document.getElementById('app-status') || { textContent: '' }).textContent.includes('Saved'), null, { timeout: 15000 });
  check(await page.getAttribute('meta[http-equiv="Content-Security-Policy"]', 'content').then((c) => /connect-src 'none'/.test(c)),
    'CSP blocks every connection');
  check(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), 'reduced motion is on');

  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('ca.theme.v1', t), theme);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(APP);
      await page.waitForSelector('#tab-events');
      const fit = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        right: Math.max(0, ...[...document.querySelectorAll('button, input, select, textarea, .bar a, .app-foot a, .file-btn')]
          .filter((x) => !!(x.offsetWidth || x.offsetHeight))
          .map((x) => x.getBoundingClientRect().right)),
        small: [...document.querySelectorAll('button, input:not([type="checkbox"]), select, textarea, .bar a, .app-foot a, .file-btn')]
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
  await page.goto(APP);
  await page.waitForSelector('#tab-events');

  await page.click('#tab-events');
  await page.click('#add-event');
  await page.fill('#event-name', 'Web Meetup');
  await page.fill('#event-organizer', 'Dev Group');
  await page.fill('#event-venue', 'Kuala Lumpur');
  await page.fill('#event-date', await dayOffset(page, -5));
  await page.click('#save-event');
  await page.waitForFunction(() => document.querySelectorAll('.event-card').length === 1);
  let saved = await stored(page);
  check(saved.events.length === 1 && saved.events[0].name === 'Web Meetup' && saved.events[0].venue === 'Kuala Lumpur',
    'add event: name, organizer, venue and date are in IndexedDB');

  await page.click('button[aria-label="Add person to Web Meetup"]');
  await page.fill('#person-name', 'Ada Lovelace');
  await page.fill('#person-role', 'Engineer');
  await page.fill('#person-company', 'Analytical Ltd');
  await page.fill('#person-email', 'ada@example.com');
  await page.fill('#person-phone', '+60123456789');
  await page.fill('#person-linkedin', 'linkedin.com/in/ada');
  await page.fill('#person-website', 'ada.example');
  await page.fill('#person-notes', 'Testing and gardens');
  await page.fill('#person-tags', 'Engineering, Gardens');
  await page.fill('#person-followup-date', await dayOffset(page, -1));
  await page.click('#save-person');
  await page.waitForFunction(() => document.querySelectorAll('.person-card').length >= 1);
  saved = await stored(page);
  check(saved.people.length === 1 && saved.people[0].name === 'Ada Lovelace' &&
    saved.people[0].followUpDone === false && saved.people[0].tags.length === 2,
    'add person: contact details, notes, tags and follow-up are in IndexedDB');
  check((await page.textContent('.person-card')).includes('Overdue'), 'follow-up: yesterday shows Overdue');

  await page.click('#events-list button[aria-label="Edit Ada Lovelace"]');
  await page.setInputFiles('#person-photo-cardFront', photoPath);
  await page.waitForFunction(() => {
    const img = document.getElementById('photo-preview-cardFront');
    return img && !img.hidden && /^data:image\/jpeg/.test(img.src);
  });
  await page.click('#save-person');
  await page.waitForFunction(() => document.getElementById('app-status').textContent.includes('Person updated'));
  await page.waitForFunction(() => {
    const img = document.querySelector('.photo-strip img');
    return img && img.complete && img.naturalWidth > 0;
  });
  saved = await stored(page);
  check(saved.photos.length === 1 && saved.photos[0].isBlob && saved.photos[0].size > 0 &&
    saved.photos[0].type === 'image/jpeg' && saved.photos[0].width <= 1000 && saved.photos[0].height <= 1000 &&
    saved.people.find((p) => p.name === 'Ada Lovelace').photos.cardFront === saved.photos[0].id,
    'photo: a small card front is shrunk to JPEG, stored as a Blob and linked to the contact');

  page.once('dialog', (dialog) => dialog.accept());
  await page.click('#events-list button[aria-label="Remove Name card front for Ada Lovelace"]');
  await page.waitForFunction(() => document.getElementById('app-status').textContent.includes('Photo removed'));
  await page.waitForFunction(() => document.querySelectorAll('.photo-strip img').length === 0);
  saved = await stored(page);
  check(saved.photos.length === 0 && saved.people.find((p) => p.name === 'Ada Lovelace').photos.cardFront === '',
    'photo: remove deletes the Blob and clears the contact reference');

  await page.click('#events-list button[aria-label="Edit Ada Lovelace"]');
  await page.setInputFiles('#person-photo-cardBack', photoPath);
  await page.waitForFunction(() => {
    const img = document.getElementById('photo-preview-cardBack');
    return img && !img.hidden && /^data:image\/jpeg/.test(img.src);
  });
  await page.click('#save-person');
  await page.waitForFunction(() => document.getElementById('app-status').textContent.includes('Person updated'));
  await page.waitForFunction(() => document.querySelectorAll('.photo-strip img').length >= 1);

  await page.click('#tab-events');
  await page.click('#add-event');
  await page.fill('#event-name', 'Design Day');
  await page.fill('#event-organizer', 'Makers');
  await page.fill('#event-venue', 'Penang');
  await page.fill('#event-date', await dayOffset(page, -10));
  await page.click('#save-event');
  await page.waitForFunction(() => document.querySelectorAll('.event-card').length === 2);
  await page.click('button[aria-label="Add person to Design Day"]');
  await page.fill('#person-name', 'Grace Hopper');
  await page.fill('#person-role', 'Admiral');
  await page.fill('#person-company', 'Navy');
  await page.fill('#person-notes', 'Compilers and future projects');
  await page.fill('#person-tags', 'History, Computing');
  await page.fill('#person-followup-date', await dayOffset(page, 3));
  await page.click('#save-person');
  await page.waitForFunction(() => document.querySelectorAll('.person-card').length >= 2);

  await page.click('#tab-people');
  await page.fill('#people-search', 'compilers');
  await page.waitForFunction(() => document.querySelectorAll('#people-list .person-card').length === 1);
  check((await page.textContent('#people-list')).includes('Grace Hopper') && (await page.textContent('#people-count')) === '1 person',
    'search: finds notes across all events');
  await page.fill('#people-search', '');
  await page.selectOption('#event-filter', { label: 'Design Day' });
  await page.waitForFunction(() => document.querySelectorAll('#people-list .person-card').length === 1);
  check((await page.textContent('#people-list')).includes('Grace Hopper'), 'filter: view people by event');
  await page.selectOption('#event-filter', '');
  await page.selectOption('#tag-filter', { label: 'Gardens' });
  await page.waitForFunction(() => document.querySelectorAll('#people-list .person-card').length === 1);
  check((await page.textContent('#people-list')).includes('Ada Lovelace'), 'filter: tag narrows the list');
  await page.selectOption('#tag-filter', '');
  await page.selectOption('#people-state-filter', 'overdue');
  await page.waitForFunction(() => document.querySelectorAll('#people-list .person-card').length === 1);
  check((await page.textContent('#people-list')).includes('Ada Lovelace'), 'filter: overdue state narrows the list');
  await page.selectOption('#people-state-filter', '');

  await page.click('#tab-events');
  await page.click('button[aria-label="Edit event Web Meetup"]');
  await page.fill('#event-name', 'Web Meetup 2026');
  await page.fill('#event-venue', 'KL Sentral');
  await page.click('#save-event');
  await page.waitForFunction(() => (document.querySelector('.event-card h3') || {}).textContent === 'Web Meetup 2026');
  saved = await stored(page);
  check(saved.events.find((e) => e.name === 'Web Meetup 2026').venue === 'KL Sentral', 'edit event: changed name and venue survive');

  await page.click('#add-event');
  await page.fill('#event-name', 'Temporary Event');
  await page.fill('#event-date', await dayOffset(page, 1));
  await page.click('#save-event');
  await page.waitForFunction(() => document.querySelectorAll('.event-card').length === 3);
  page.once('dialog', (dialog) => dialog.accept());
  await page.click('button[aria-label="Delete event Temporary Event"]');
  await page.waitForFunction(() => document.querySelectorAll('.event-card').length === 2);
  check(!(await page.textContent('#events-list')).includes('Temporary Event'), 'delete event: confirm removes it');

  await page.click('#tab-followups');
  check((await page.textContent('#overdue-count')) === '1' && (await page.textContent('#pending-count')) === '1',
    'follow-up counts: one overdue and one pending');
  await page.selectOption('#followup-filter', 'overdue');
  await page.waitForFunction(() => document.querySelectorAll('#followup-list .follow-card').length === 1);
  check((await page.textContent('#followup-list')).includes('Ada Lovelace'), 'follow-ups: overdue filter shows the right person');
  await page.click('#followup-list button[aria-label="Mark Ada Lovelace done"]');
  await page.waitForFunction(() => document.querySelectorAll('#followup-list .follow-card').length === 0);
  await page.selectOption('#followup-filter', 'done');
  await page.waitForFunction(() => document.querySelectorAll('#followup-list .follow-card').length === 1);
  check((await page.textContent('#followup-list')).includes('Done'), 'mark done: person moves to the Done state');
  saved = await stored(page);
  check(saved.people.find((p) => p.name === 'Ada Lovelace').followUpDone === true, 'mark done: Done is in IndexedDB');

  await page.reload();
  await page.waitForSelector('#tab-events');
  await page.waitForFunction(() => (document.getElementById('app-status') || { textContent: '' }).textContent.includes('Saved'), null, { timeout: 15000 });
  saved = await stored(page);
  check(saved.events.length === 2 && saved.people.length === 2 && saved.people.find((p) => p.name === 'Ada Lovelace').followUpDone &&
    saved.photos.length === 1, 'reload: events, people, tags, notes, follow-up state and photos survive');

  await page.click('#tab-data');
  const [jsonDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#export-json')
  ]);
  const jsonPath = await jsonDownload.path();
  const backup = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  check(/event-contacts-.*\.json$/.test(jsonDownload.suggestedFilename()) && backup.app === 'event-contacts' &&
    backup.events.length === 2 && backup.people.length === 2 &&
    backup.people.every((p) => p.photos && !p.photos.cardFront && !p.photos.cardBack && !p.photos.person),
    'export: JSON has every event and person, with photo references left out');

  page.once('dialog', (dialog) => dialog.accept());
  await page.click('#delete-all');
  await page.waitForFunction(() => (document.getElementById('app-status') || { textContent: '' }).textContent.includes('deleted'));
  saved = await stored(page);
  check(saved.events.length === 0 && saved.people.length === 0 && saved.photos.length === 0, 'delete all: confirm clears events, people and photos');

  await page.setInputFiles('#import-json', jsonPath);
  await page.waitForFunction(() => (document.getElementById('app-status') || { textContent: '' }).textContent.includes('Backup imported'));
  saved = await stored(page);
  check(saved.events.length === 2 && saved.people.length === 2 && saved.people.find((p) => p.name === 'Grace Hopper'),
    'import: the JSON backup restores everything');

  await page.reload();
  await page.waitForFunction(() => (document.getElementById('offline-status') || { textContent: '' }).textContent.includes('Ready'), null, { timeout: 15000 });
  await context.setOffline(true);
  await page.goto(APP);
  await page.waitForSelector('#tab-events');
  await page.waitForFunction(() => (document.getElementById('app-status') || { textContent: '' }).textContent.includes('Saved'), null, { timeout: 15000 });
  saved = await stored(page);
  check(saved.events.length === 2 && saved.people.length === 2, 'offline: app opens with all saved data');
  await context.setOffline(false);

  const external = [...requested].filter((u) => !u.startsWith(`http://127.0.0.1:${PORT}/`) && !u.startsWith('data:') && !u.startsWith('blob:'));
  check(external.length === 0, 'no external requests' + (external.length ? ': ' + external : ''));
  const realErrors = errors.filter((e) => !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e));
  check(realErrors.length === 0, 'no page errors' + (realErrors.length ? ': ' + realErrors.join(' | ') : ''));

  await browser.close();
  server.kill();
  console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });