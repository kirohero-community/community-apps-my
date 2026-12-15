// Shared bootstrap: registers the ONE root service worker from any page.
// Each page sets data-root on this script tag to the relative path of the app root.
// When a new version has installed and is waiting, shows a small banner; the
// new worker takes over only when the user taps "Reload".
(function () {
  'use strict';
  var script = document.currentScript;
  var root = (script && script.dataset.root) || './';

  // v1.34.0 (#2): no zoom on game boards (.no-zoom). CSS touch-action stops double-tap zoom; this stops a pinch
  // that starts on a board (iOS: gesturestart; others: a 2-finger touchmove). Page text elsewhere stays zoomable.
  function onBoard(e) { var t = e.target; return !!(t && t.closest && t.closest('.no-zoom')); }
  document.addEventListener('gesturestart', function (e) { if (onBoard(e)) e.preventDefault(); }, { passive: false });
  document.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1 && onBoard(e)) e.preventDefault(); }, { passive: false });
  document.addEventListener('dblclick', function (e) { if (onBoard(e)) e.preventDefault(); });

  // An app page: note when it was last open, so the menu's Continue picks the latest game.
  var gameId = (/\/apps\/([^/]+)\/(?:index\.html)?$/.exec(location.pathname) || [])[1];

  // Footer help: Join us link + circled ? opening the Add-to-Home-Screen guide.
  // Home has the markup in index.html; app pages get it here in the shared chrome.
  var ISSUES_URL = 'https://github.com/kirohero-community/community-apps-my/issues';
  var deferredInstall = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstall = e;
    var b = document.getElementById('install-now');
    if (b) b.hidden = false;
  });

  function setupGuide(btn) {
    var dialog = document.getElementById('install-guide');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'install-guide';
      dialog.className = 'help-dialog';
      dialog.setAttribute('aria-labelledby', 'help-title');
      dialog.innerHTML =
        '<div class="help-panel">' +
        '<h2 id="help-title">Add this app to your home screen</h2>' +
        '<button type="button" class="help-x" data-close aria-label="Close guide">\u00d7</button>' +
        '<h3>iPhone or iPad (Safari)</h3>' +
        '<ol><li>Tap Share.</li><li>Tap \u201cAdd to Home Screen\u201d, then Add.</li></ol>' +
        '<h3>Android (Chrome)</h3>' +
        '<ol><li>Tap the menu (three dots).</li><li>Tap \u201cAdd to Home screen\u201d or \u201cInstall app\u201d, then Install.</li></ol>' +
        '<p>After that it opens like an app and works offline.</p>' +
        '<button type="button" class="btn primary" id="install-now" hidden>Install app</button>' +
        '<div class="help-actions"><button type="button" class="btn" data-close>Close</button></div>' +
        '</div>';
      document.body.appendChild(dialog);
    }
    var installBtn = dialog.querySelector('#install-now');
    if (deferredInstall && installBtn) installBtn.hidden = false;
    btn.addEventListener('click', function () {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      var x = dialog.querySelector('.help-x');
      if (x) x.focus();
    });
    Array.prototype.forEach.call(dialog.querySelectorAll('[data-close]'), function (b) {
      b.addEventListener('click', function () {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      });
    });
    dialog.addEventListener('click', function (e) {
      if (e.target !== dialog) return;
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    });
    dialog.addEventListener('close', function () { btn.focus(); });
    if (installBtn) installBtn.addEventListener('click', function () {
      if (!deferredInstall) return;
      deferredInstall.prompt();
      deferredInstall.userChoice.then(function () {
        deferredInstall = null;
        installBtn.hidden = true;
      }, function () { installBtn.hidden = true; });
    });
  }

  function setupFooterHelp() {
    var footer = document.querySelector('footer');
    if (!footer) {
      if (!gameId) return; // home and app pages have footers; nothing elsewhere
      footer = document.createElement('footer');
      footer.className = 'app-foot';
      var main = document.querySelector('main');
      if (main && main.parentNode) main.parentNode.insertBefore(footer, main.nextSibling);
      else document.body.appendChild(footer);
    }
    var row = footer.querySelector('[data-footer-help]');
    if (!row) {
      row = document.createElement('div');
      row.className = 'f-help';
      row.setAttribute('data-footer-help', '');
      row.innerHTML =
        '<p class="f-join">Have an idea? <a class="f-join-link" id="join-us" href="' + ISSUES_URL + '" target="_blank" rel="noopener noreferrer">Join us</a> and ask for an app.</p>' +
        '<button type="button" class="help-btn" id="install-help" aria-label="How to add this app to your home screen" aria-haspopup="dialog" aria-controls="install-guide">?</button>';
      footer.appendChild(row);
    }
    setupGuide(row.querySelector('#install-help'));
  }

  setupFooterHelp();

  function markRecent() {
    try {
      var r = JSON.parse(localStorage.getItem('ca.recent.v1')) || {};
      r[gameId] = Date.now();
      localStorage.setItem('ca.recent.v1', JSON.stringify(r));
    } catch (e) { /* storage blocked: Continue falls back to menu order */ }
  }
  // Exit: the same control, top-left of every app's header. A page without one gets it here.
  // Tapping it fires 'ca:exit' on document (each game saves and pauses there, as when the
  // page is hidden), then opens the menu. Nothing is lost, so no confirm.
  var EXIT_ICON = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M9 8l-4 4 4 4M5 12h10"/></svg>';
  function setupExit() {
    var bar = document.querySelector('header.bar');
    if (!bar) return;
    var a = bar.querySelector('a[data-exit]');
    if (!a) {
      a = document.createElement('a');
      a.innerHTML = EXIT_ICON + ' Exit';
      var old = bar.firstElementChild;
      if (old && old.tagName === 'SPAN' && !old.textContent) bar.replaceChild(a, old);
      else bar.insertBefore(a, bar.firstChild);
    }
    a.className = 'btn back exit';
    a.setAttribute('data-exit', '');
    // Every Exit on the page (Sea Battle's cover has one too) works the same way.
    Array.prototype.forEach.call(document.querySelectorAll('a[data-exit]'), function (x) {
      x.setAttribute('aria-label', 'Exit to menu');
      x.href = root;
      x.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        try { document.dispatchEvent(new Event('ca:exit')); } catch (err) { /* still go */ }
        markRecent();
        location.href = x.href;
      });
    });
  }

  if (gameId) {
    markRecent();
    setupExit();
    window.addEventListener('pagehide', markRecent);
    // ?daily (the menu's Today chips) opens today's puzzle: the page's own Daily button.
    var qs = new URLSearchParams(location.search), dailyBtn = document.getElementById('daily');
    if (qs.has('daily') && dailyBtn) {
      qs.delete('daily');
      var rest = qs.toString();
      try { history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '')); } catch (e) { /* ignore */ }
      dailyBtn.click();
    }
  }

  if (!('serviceWorker' in navigator)) return;

  var sw = navigator.serviceWorker;
  var reloading = false;
  var banner = null;

  function showBanner(reg) {
    if (banner) return;
    banner = document.createElement('div');
    banner.id = 'update-banner';
    banner.className = 'update-banner';
    banner.setAttribute('role', 'status');
    banner.innerHTML = '<span>New version ready</span>' +
      '<button type="button" class="btn primary" id="update-reload">Reload</button>' +
      '<button type="button" class="update-x" id="update-dismiss" aria-label="Dismiss"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
    document.body.appendChild(banner);
    document.getElementById('update-reload').addEventListener('click', function () {
      if (reg.waiting) {
        reloading = true;
        reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      } else {
        // Another tab already switched versions; this page just needs a reload.
        location.reload();
      }
    });
    document.getElementById('update-dismiss').addEventListener('click', function () {
      banner.remove();
      banner = null;
    });
  }

  // Reload once, and only after this page asked for the switch.
  sw.addEventListener('controllerchange', function () {
    if (!reloading) return;
    reloading = false;
    location.reload();
  });

  function watch(reg) {
    // A waiting worker only matters if an older one controls this page.
    if (reg.waiting && sw.controller) showBanner(reg);
    reg.addEventListener('updatefound', function () {
      var nw = reg.installing;
      if (!nw) return;
      nw.addEventListener('statechange', function () {
        if (nw.state === 'installed' && sw.controller) showBanner(reg);
      });
    });
    // An installed app may stay open for days: check again when it comes back.
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') reg.update().catch(function () {});
    });
  }

  // Ask the worker in charge which CACHE_VERSION it serves. Blank if it does not answer.
  function showVersion(reg) {
    var el = document.getElementById('app-version');
    var worker = sw.controller || reg.active;
    if (!el || !worker) return;
    var ch = new MessageChannel();
    ch.port1.onmessage = function (e) {
      // The menu's version is a link to What's new (v1.13.0): keep that text when blank.
      el.textContent = e.data && e.data.version ? 'Version ' + e.data.version : (el.tagName === 'A' ? 'What\u2019s new' : '');
    };
    worker.postMessage({ type: 'GET_VERSION' }, [ch.port2]);
  }

  // Menu footer: "Check for updates" button (only index.html has it).
  function setupCheck(reg) {
    var btn = document.getElementById('check-update');
    var out = document.getElementById('update-status');
    if (!btn || !out) return;
    var OFFLINE = "You're offline. Try again when online.";
    btn.hidden = false;
    btn.addEventListener('click', function () {
      if (!navigator.onLine) { out.textContent = OFFLINE; return; }
      btn.disabled = true;
      out.textContent = 'Checking\u2026';
      // update() fetches sw.js past the HTTP cache (default updateViaCache 'imports'),
      // so a fresh deploy is seen even while the host caches sw.js.
      reg.update().then(function () {
        if (reg.installing || reg.waiting) {
          out.textContent = 'New version found';
          if (reg.waiting && sw.controller) showBanner(reg);
        } else {
          out.textContent = 'You have the latest version';
        }
      }, function (err) {
        // A failed fetch of sw.js is a TypeError: treat it as offline.
        out.textContent = (!navigator.onLine || (err && err.name === 'TypeError')) ? OFFLINE :
          "Couldn't check. Try again later.";
      }).then(function () { btn.disabled = false; });
    });
  }

  window.addEventListener('load', function () {
    var regd;
    // Default updateViaCache ('imports'): sw.js itself is never read from the HTTP cache.
    sw.register(root + 'sw.js', { scope: root }).then(function (reg) {
      regd = reg;
      watch(reg);
      return sw.ready;
    }).then(function () {
      var el = document.getElementById('offline-status');
      if (el) el.textContent = 'Ready to use offline';
      showVersion(regd);
      setupCheck(regd);
    }).catch(function (err) {
      console.warn('Service worker registration failed:', err);
    });
  });
})();
