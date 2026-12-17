// Credits Tracker rules, kept free of the DOM so node --test can load them.
(function (root) {
  'use strict';

  var KEY = 'ca.credits-tracker.v1';
  var DEFAULT_SOON_DAYS = 30;
  var MAX_SOON_DAYS = 3650;
  var MAX_CREDITS = 500;
  var MAX_CENTS = 999999999999;
  var SORTS = ['expiry', 'amount', 'days'];
  var DAY_MS = 24 * 60 * 60 * 1000;

  function cleanText(value, max) {
    if (typeof value !== 'string' && typeof value !== 'number') return '';
    return String(value).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 100);
  }

  function validCents(value) {
    var n = typeof value === 'number' ? value : Number(value);
    return isFinite(n) && Math.floor(n) === n && n >= 0 && n <= MAX_CENTS ? n : null;
  }

  // Typed amounts become whole cents, so totals never use float money maths.
  function parseAmount(value) {
    if (typeof value === 'number') {
      if (!isFinite(value) || value < 0) return null;
      return validCents(Math.round(value * 100));
    }
    if (typeof value !== 'string') return null;
    var s = value.trim().replace(/,/g, '');
    if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(s)) return null;
    var parts = s.split('.');
    var whole = parts[0] || '0';
    var fraction = (parts[1] || '').padEnd(2, '0');
    return validCents(Number(whole) * 100 + Number(fraction || 0));
  }

  function formatAmount(cents, locale) {
    var n = validCents(cents);
    if (n === null) n = 0;
    try {
      return new Intl.NumberFormat(locale || undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(n / 100);
    } catch (e) {
      return (n / 100).toFixed(2);
    }
  }

  function isDate(value) {
    if (typeof value !== 'string') return false;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!m) return false;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (y < 1000 || mo < 1 || mo > 12 || d < 1 || d > 31) return false;
    var dt = new Date(Date.UTC(y, mo - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
  }

  function todayISO(now) {
    var d = now || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function dayNumber(iso) {
    return Math.floor(Date.parse(iso + 'T00:00:00Z') / DAY_MS);
  }

  // The expiry date itself still counts: 0 is "expires today", negative is expired.
  function daysLeft(expiry, today) {
    if (!isDate(expiry)) return null;
    var base = isDate(today) ? today : todayISO();
    return dayNumber(expiry) - dayNumber(base);
  }

  function daysText(days) {
    if (days === null) return '';
    if (days < 0) return 'Expired';
    if (days === 0) return 'Expires today';
    if (days === 1) return '1 day left';
    return days + ' days left';
  }

  function isExpired(credit, today) {
    var expiry = typeof credit === 'string' ? credit : (credit && credit.expiry);
    var days = daysLeft(expiry, today);
    return days === null || days < 0;
  }

  function normalizeSoonDays(raw) {
    if (raw === undefined || raw === null || raw === '') return DEFAULT_SOON_DAYS;
    var n = Math.floor(Number(raw));
    if (!isFinite(n) || n < 0) return DEFAULT_SOON_DAYS;
    return Math.min(n, MAX_SOON_DAYS);
  }

  function isExpiringSoon(credit, soonDays, today) {
    var expiry = typeof credit === 'string' ? credit : (credit && credit.expiry);
    var days = daysLeft(expiry, today);
    if (days === null || days < 0) return false;
    return days <= normalizeSoonDays(soonDays);
  }

  function normalizeCredit(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var id = cleanText(raw.id, 80);
    var label = cleanText(raw.label, 80);
    var amountCents = validCents(raw.amountCents);
    if (amountCents === null) amountCents = parseAmount(raw.amount);
    var expiry = isDate(raw.expiry) ? raw.expiry : '';
    if (!id || !label || amountCents === null || !expiry) return null;
    var created = Number(raw.createdAt);
    var updated = Number(raw.updatedAt);
    return {
      id: id,
      label: label,
      amountCents: amountCents,
      expiry: expiry,
      createdAt: isFinite(created) && created >= 0 ? Math.floor(created) : 0,
      updatedAt: isFinite(updated) && updated >= 0 ? Math.floor(updated) : 0
    };
  }

  function create() {
    return { credits: [], soonDays: DEFAULT_SOON_DAYS, sort: 'expiry' };
  }

  function normalize(raw) {
    raw = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    var out = [], seen = {};
    (Array.isArray(raw.credits) ? raw.credits : []).forEach(function (item) {
      var credit = normalizeCredit(item);
      if (!credit || seen[credit.id] || out.length >= MAX_CREDITS) return;
      seen[credit.id] = true;
      out.push(credit);
    });
    return {
      credits: out,
      soonDays: normalizeSoonDays(raw.soonDays),
      sort: SORTS.indexOf(raw.sort) >= 0 ? raw.sort : 'expiry'
    };
  }

  function sortCredits(credits, sort, today) {
    var key = SORTS.indexOf(sort) >= 0 ? sort : 'expiry';
    var base = isDate(today) ? today : todayISO();
    return (Array.isArray(credits) ? credits : []).slice().sort(function (a, b) {
      if (key === 'amount') {
        return b.amountCents - a.amountCents || String(a.expiry).localeCompare(b.expiry) || a.label.localeCompare(b.label);
      }
      if (key === 'days') {
        return daysLeft(a.expiry, base) - daysLeft(b.expiry, base) || b.amountCents - a.amountCents || a.label.localeCompare(b.label);
      }
      return String(a.expiry).localeCompare(b.expiry) || b.amountCents - a.amountCents || a.label.localeCompare(b.label);
    });
  }

  function validTotalCents(credits, today) {
    var base = isDate(today) ? today : todayISO();
    var total = 0;
    (Array.isArray(credits) ? credits : []).forEach(function (credit) {
      if (!credit || typeof credit !== 'object') return;
      var cents = validCents(credit.amountCents);
      if (cents === null || isExpired(credit, base)) return;
      total += cents;
    });
    return total;
  }

  function soonCredits(credits, soonDays, today) {
    var base = isDate(today) ? today : todayISO();
    return (Array.isArray(credits) ? credits : []).filter(function (credit) {
      return credit && !isExpired(credit, base) && isExpiringSoon(credit, soonDays, base);
    });
  }

  var AppLogic = {
    KEY: KEY,
    DEFAULT_SOON_DAYS: DEFAULT_SOON_DAYS,
    MAX_SOON_DAYS: MAX_SOON_DAYS,
    MAX_CREDITS: MAX_CREDITS,
    SORTS: SORTS,
    cleanText: cleanText,
    parseAmount: parseAmount,
    formatAmount: formatAmount,
    isDate: isDate,
    todayISO: todayISO,
    daysLeft: daysLeft,
    daysText: daysText,
    isExpired: isExpired,
    normalizeSoonDays: normalizeSoonDays,
    isExpiringSoon: isExpiringSoon,
    normalizeCredit: normalizeCredit,
    create: create,
    normalize: normalize,
    sortCredits: sortCredits,
    validTotalCents: validTotalCents,
    soonCredits: soonCredits
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = AppLogic;
  else root.AppLogic = AppLogic;
})(typeof window !== 'undefined' ? window : globalThis);