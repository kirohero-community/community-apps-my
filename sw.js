// The ONE service worker for the whole app.
// Bump CACHE_VERSION whenever any file changes, so users get the new files.
const CACHE_VERSION = 'v0.24.0';
const CACHE_PREFIX = 'community-apps-my-';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;

// Every file the shell and each real app needs. Paths are relative to this
// file, so the app works from a subfolder host (GitHub Pages /<repo>/).
// apps/_template/ is a builder starter, not a user app: never list it here.
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/common.css',
  './css/menu.css',
  './js/theme.js',
  './js/menu.js',
  './js/changelog.js',
  './js/whatsnew-card.js',
  './js/app.js',
  './whatsnew/',
  './whatsnew/index.html',
  './whatsnew/whatsnew.css',
  './whatsnew/whatsnew.js',
  './icons/icon.svg',
  './icons/icon-maskable.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './apps/focus-timer/',
  './apps/focus-timer/index.html',
  './apps/focus-timer/template.css',
  './apps/focus-timer/logic.js',
  './apps/focus-timer/app.js',
  './apps/rewind-runner/',
  './apps/rewind-runner/index.html',
  './apps/rewind-runner/template.css',
  './apps/rewind-runner/logic.js',
  './apps/rewind-runner/scenery.js',
  './apps/rewind-runner/app.js',
  './apps/kiro-glide/',
  './apps/kiro-glide/index.html',
  './apps/kiro-glide/template.css',
  './apps/kiro-glide/logic.js',
  './apps/kiro-glide/app.js',
  './apps/malaysia-holidays/',
  './apps/malaysia-holidays/index.html',
  './apps/malaysia-holidays/template.css',
  './apps/malaysia-holidays/data.js',
  './apps/malaysia-holidays/logic.js',
  './apps/malaysia-holidays/app.js',
  './apps/brick-ideas/',
  './apps/brick-ideas/index.html',
  './apps/brick-ideas/template.css',
  './apps/brick-ideas/logic.js',
  './apps/brick-ideas/app.js',
  './apps/caffeinated-kiro/',
  './apps/caffeinated-kiro/index.html',
  './apps/caffeinated-kiro/template.css',
  './apps/caffeinated-kiro/logic.js',
  './apps/caffeinated-kiro/app.js',
  './apps/spend-tracker/',
  './apps/spend-tracker/index.html',
  './apps/spend-tracker/template.css',
  './apps/spend-tracker/logic.js',
  './apps/spend-tracker/app.js',
  './apps/cheer-cards/',
  './apps/cheer-cards/index.html',
  './apps/cheer-cards/template.css',
  './apps/cheer-cards/logic.js',
  './apps/cheer-cards/pictures.js',
  './apps/cheer-cards/app.js',
  './apps/bill-split/',
  './apps/bill-split/index.html',
  './apps/bill-split/template.css',
  './apps/bill-split/logic.js',
  './apps/bill-split/app.js',
  './apps/event-contacts/',
  './apps/event-contacts/index.html',
  './apps/event-contacts/template.css',
  './apps/event-contacts/logic.js',
  './apps/event-contacts/app.js',
  './apps/kiro-haunted-house/',
  './apps/kiro-haunted-house/index.html',
  './apps/kiro-haunted-house/template.css',
  './apps/kiro-haunted-house/logic.js',
  './apps/kiro-haunted-house/art.js',
  './apps/kiro-haunted-house/app.js',
  './apps/kidney-food-check/',
  './apps/kidney-food-check/index.html',
  './apps/kidney-food-check/template.css',
  './apps/kidney-food-check/data.js',
  './apps/kidney-food-check/logic.js',
  './apps/kidney-food-check/app.js',
  './apps/credits-tracker/',
  './apps/credits-tracker/index.html',
  './apps/credits-tracker/template.css',
  './apps/credits-tracker/logic.js',
  './apps/credits-tracker/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE.map((url) => new Request(url, { cache: 'reload' }))))
  );
});

// SKIP_WAITING: the page asks for this only when the user taps "Reload" on the banner.
// GET_VERSION: the menu footer shows which version is really cached.
self.addEventListener('message', (event) => {
  const type = event.data && event.data.type;
  if (type === 'SKIP_WAITING') self.skipWaiting();
  if (type === 'GET_VERSION' && event.ports[0]) event.ports[0].postMessage({ version: CACHE_VERSION });
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(handle(req, url));
});

async function handle(req, url) {
  const cache = await caches.open(CACHE_NAME);
  // Cache-first. ignoreSearch so "?x=1" still hits the precached page.
  const cached = await cache.match(req, { ignoreSearch: true });
  if (cached) return cached;

  try {
    const res = await fetch(req);
    if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
    return res;
  } catch (err) {
    if (req.mode === 'navigate') {
      // Offline navigation fallback: try "<dir>/index.html", then the menu.
      const dirIndex = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname + '/';
      const fallback = await cache.match(dirIndex, { ignoreSearch: true });
      if (fallback) return fallback;
      if (await cache.match('./')) return Response.redirect(new URL('./', self.registration.scope).href, 302);
    }
    throw err;
  }
}
