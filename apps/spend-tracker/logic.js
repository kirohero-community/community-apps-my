// Spend Tracker rules, kept free of the DOM so node --test can load them.
(function (root) {
  'use strict';

  var KEY = 'ca.spend-tracker.settings.v1';
  var DB_NAME = 'ca.spend-tracker.db';
  var MAX_PHOTO = 1000;
  var JPEG_QUALITY = 0.82;
  var MAX_CENTS = 999999999999;
  var DEFAULT_CATEGORIES = ['Food', 'Transport', 'Bills', 'Shopping', 'Health', 'Fun', 'Other'];
  var CURRENCIES = ['MYR', 'USD', 'PKR', 'SGD', 'IDR', 'INR', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY', 'CNY', 'THB', 'PHP', 'BDT', 'LKR', 'NPR', 'AED', 'SAR'];

  function cleanText(value, max) {
    if (typeof value !== 'string' && typeof value !== 'number') return '';
    return String(value).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 100);
  }

  function integer(value) {
    var n = typeof value === 'number' ? value : Number(value);
    return isFinite(n) && Math.floor(n) === n ? n : null;
  }

  function validCents(value, allowZero) {
    var n = integer(value);
    if (n === null || n < (allowZero ? 0 : 1) || n > MAX_CENTS) return null;
    return n;
  }

  // Parse a typed amount without doing money maths in floating point.
  function parseAmount(value) {
    if (typeof value === 'number') {
      if (!isFinite(value) || value <= 0) return null;
      return validCents(Math.round(value * 100), false);
    }
    if (typeof value !== 'string') return null;
    var s = value.trim().replace(/^(?:RM|MYR|USD|PKR|SGD|IDR|INR|EUR|GBP|AUD|CAD|JPY|CNY|THB|PHP|BDT|LKR|NPR|AED|SAR)\s*/i, '')
      .replace(/^[$€£₹₨]\s*/, '').replace(/\s+/g, '');
    if (!/^(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?|\.\d{1,2})$/.test(s)) return null;
    s = s.replace(/,/g, '');
    var parts = s.split('.');
    var whole = parts[0] || '0';
    var fraction = (parts[1] || '').padEnd(2, '0');
    var cents = Number(whole) * 100 + Number(fraction || 0);
    return validCents(cents, false);
  }

  function centsToDecimal(cents) {
    var n = validCents(cents, true);
    if (n === null) return '0.00';
    var whole = Math.floor(n / 100);
    var fraction = String(n % 100).padStart(2, '0');
    return whole + '.' + fraction;
  }

  function formatMoney(cents, currency, locale) {
    var n = validCents(cents, true);
    var code = CURRENCIES.indexOf(currency) >= 0 ? currency : 'MYR';
    if (n === null) n = 0;
    try {
      return new Intl.NumberFormat(locale || undefined, { style: 'currency', currency: code }).format(n / 100);
    } catch (e) {
      return code + ' ' + centsToDecimal(n);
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

  function isMonth(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}$/.test(value)) return false;
    var m = +value.slice(5, 7);
    return m >= 1 && m <= 12;
  }

  function previousMonth(month) {
    if (!isMonth(month)) return '';
    var y = +month.slice(0, 4), m = +month.slice(5, 7) - 1;
    if (m === 0) { y--; m = 12; }
    if (y < 1000) return '';
    return y + '-' + String(m).padStart(2, '0');
  }

  function monthLabel(month, locale) {
    if (!isMonth(month)) return '';
    try {
      return new Intl.DateTimeFormat(locale || undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' })
        .format(new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7) - 1, 1)));
    } catch (e) {
      return month;
    }
  }

  function cleanCategory(value) {
    return cleanText(value, 30);
  }

  function normalizeCategories(raw) {
    var out = DEFAULT_CATEGORIES.slice();
    var seen = {};
    out.forEach(function (c) { seen[c.toLowerCase()] = true; });
    (Array.isArray(raw) ? raw : []).forEach(function (value) {
      var c = cleanCategory(value);
      if (!c || seen[c.toLowerCase()] || out.length >= 50) return;
      seen[c.toLowerCase()] = true;
      out.push(c);
    });
    return out;
  }

  function normalizeGoal(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var id = cleanText(raw.id, 80);
    var name = cleanText(raw.name, 60);
    var target = validCents(raw.targetCents, false);
    var saved = validCents(raw.savedCents, true);
    if (!id || !name || target === null || saved === null) return null;
    return { id: id, name: name, targetCents: target, savedCents: saved };
  }

  function normalizeSettings(raw) {
    raw = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    var currency = CURRENCIES.indexOf(raw.currency) >= 0 ? raw.currency : 'MYR';
    var categories = normalizeCategories(raw.categories);
    var rawBudgets = raw.budgets && typeof raw.budgets === 'object' && !Array.isArray(raw.budgets) ? raw.budgets : {};
    var overall = validCents(rawBudgets.overall, true);
    var byCategory = {};
    var source = rawBudgets.byCategory && typeof rawBudgets.byCategory === 'object' && !Array.isArray(rawBudgets.byCategory)
      ? rawBudgets.byCategory : {};
    Object.keys(source).slice(0, 60).forEach(function (key) {
      var category = cleanCategory(key);
      var cents = validCents(source[key], true);
      if (category && cents !== null && cents > 0) byCategory[category] = cents;
    });
    var seen = {};
    var goals = [];
    (Array.isArray(raw.goals) ? raw.goals : []).forEach(function (item) {
      var goal = normalizeGoal(item);
      if (!goal || seen[goal.id]) return;
      seen[goal.id] = true;
      goals.push(goal);
    });
    return {
      currency: currency,
      categories: categories,
      budgets: { overall: overall === null ? 0 : overall, byCategory: byCategory },
      goals: goals.slice(0, 100)
    };
  }

  function normalizeSpend(raw, fallbackDate) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var id = cleanText(raw.id, 80);
    var amountCents = validCents(raw.amountCents, false);
    if (amountCents === null && raw.amountCents === undefined) amountCents = parseAmount(raw.amount);
    var date = isDate(raw.date) ? raw.date : (isDate(fallbackDate) ? fallbackDate : '');
    if (!id || amountCents === null || !date) return null;
    var created = integer(raw.createdAt);
    var updated = integer(raw.updatedAt);
    var photoId = cleanText(raw.photoId, 80);
    return {
      id: id,
      amountCents: amountCents,
      category: cleanCategory(raw.category) || 'Other',
      note: cleanText(raw.note, 200),
      date: date,
      photoId: photoId || null,
      createdAt: created !== null && created >= 0 ? created : 0,
      updatedAt: updated !== null && updated >= 0 ? updated : 0
    };
  }

  function normalizeSpends(raw, fallbackDate) {
    var out = [], seen = {};
    (Array.isArray(raw) ? raw : []).forEach(function (item) {
      var spend = normalizeSpend(item, fallbackDate);
      if (!spend || seen[spend.id]) return;
      seen[spend.id] = true;
      out.push(spend);
    });
    return out;
  }

  function normalizePhoto(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var id = cleanText(raw.id, 80);
    var data = typeof raw.data === 'string' ? raw.data : '';
    if (!id || data.length > 8000000 || !/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=\s]+$/i.test(data)) return null;
    var width = validCents(raw.width, true);
    var height = validCents(raw.height, true);
    return {
      id: id,
      data: data.replace(/\s+/g, ''),
      type: /^data:image\/png/i.test(data) ? 'image/png' : (/^data:image\/webp/i.test(data) ? 'image/webp' : 'image/jpeg'),
      width: width === null ? 0 : width,
      height: height === null ? 0 : height,
      createdAt: validCents(raw.createdAt, true) || 0
    };
  }

  function guessCategory(note) {
    var s = String(note || '').toLowerCase();
    var groups = [
      ['Food', /\b(lunch|dinner|breakfast|food|cafe|coffee|tea|grocer(?:y|ies)|restaurant|nasi|makan|snack)\b/],
      ['Transport', /\b(grab|taxi|bus|train|fuel|petrol|parking|toll|transport|ride)\b/],
      ['Bills', /\b(bill|electric|water|internet|phone|rent|utility|wifi)\b/],
      ['Shopping', /\b(shop|shopping|clothes|shoes|shirt|dress|mall)\b/],
      ['Health', /\b(health|doctor|clinic|pharmacy|medicine|gym|dental)\b/],
      ['Fun', /\b(fun|movie|cinema|concert|holiday|trip)\b/]
    ];
    for (var i = 0; i < groups.length; i++) if (groups[i][1].test(s)) return groups[i][0];
    return 'Other';
  }

  var NUMBER = '(?:(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d{1,2})?|\\.\d{1,2})';
  var CURRENCY = '(?:RM|MYR|USD|PKR|SGD|IDR|INR|EUR|GBP|AUD|CAD|JPY|CNY|THB|PHP|BDT|LKR|NPR|AED|SAR|[$€£₹₨])';
  var END_RE = new RegExp('^(.*?)(?:\\s+)(' + CURRENCY + '?\\s*' + NUMBER + ')$', 'i');
  var START_RE = new RegExp('^(' + CURRENCY + '?\\s*' + NUMBER + ')(?:\\s+(.*))?$', 'i');

  // Lines can be "lunch 12.50" or "12.50 grab". Bad lines are reported, not saved.
  function parsePaste(text, date) {
    var day = isDate(date) ? date : todayISO();
    var items = [], skipped = [];
    String(typeof text === 'string' ? text : '').split(/\r?\n/).forEach(function (line, index) {
      var original = line;
      line = line.trim();
      if (!line) return;
      var end = END_RE.exec(line);
      var start = end ? null : START_RE.exec(line);
      var match = end || start;
      var note = '', amountText = '';
      if (end) {
        note = end[1];
        amountText = end[2];
      } else if (start) {
        amountText = start[1];
        note = start[2] || '';
      }
      var cents = amountText ? parseAmount(amountText) : null;
      if (!match || cents === null) {
        skipped.push({ line: index + 1, text: original, reason: 'No amount found' });
        return;
      }
      note = cleanText(note, 120);
      items.push({
        note: note || 'Pasted spend',
        amountCents: cents,
        category: guessCategory(note),
        date: day
      });
    });
    return { items: items, skipped: skipped };
  }

  function monthlyTotals(spends, month) {
    var byCategory = {}, totalCents = 0, count = 0;
    (Array.isArray(spends) ? spends : []).forEach(function (raw) {
      var spend = normalizeSpend(raw);
      if (!spend || spend.date.slice(0, 7) !== month) return;
      totalCents += spend.amountCents;
      count++;
      byCategory[spend.category] = (byCategory[spend.category] || 0) + spend.amountCents;
    });
    var categories = Object.keys(byCategory).map(function (category) {
      return { category: category, cents: byCategory[category] };
    }).sort(function (a, b) { return b.cents - a.cents || a.category.localeCompare(b.category); });
    return { month: month, totalCents: totalCents, count: count, byCategory: byCategory, categories: categories };
  }

  function compareMonths(spends, month) {
    var current = monthlyTotals(spends, month);
    var previous = previousMonth(month);
    var before = monthlyTotals(spends, previous);
    var delta = current.totalCents - before.totalCents;
    return {
      month: month,
      previousMonth: previous,
      totalCents: current.totalCents,
      previousCents: before.totalCents,
      deltaCents: delta,
      percent: before.totalCents ? Math.round(delta * 1000 / before.totalCents) / 10 : null
    };
  }

  function budgetState(spentCents, budgetCents) {
    var spent = validCents(spentCents, true) || 0;
    var budget = validCents(budgetCents, true) || 0;
    if (!budget) return { state: 'none', spentCents: spent, budgetCents: 0, remainingCents: 0, percent: 0 };
    var percent = Math.floor(spent * 100 / budget);
    return {
      state: spent > budget ? 'over' : (percent >= 80 ? 'near' : 'ok'),
      spentCents: spent,
      budgetCents: budget,
      remainingCents: budget - spent,
      percent: percent
    };
  }

  function goalProgress(goal) {
    var g = normalizeGoal(goal);
    if (!g) return { targetCents: 0, savedCents: 0, remainingCents: 0, percent: 0, complete: false };
    return {
      targetCents: g.targetCents,
      savedCents: g.savedCents,
      remainingCents: Math.max(0, g.targetCents - g.savedCents),
      percent: Math.min(100, Math.floor(g.savedCents * 100 / g.targetCents)),
      complete: g.savedCents >= g.targetCents
    };
  }

  function buildExport(settings, spends, photos, exportedAt) {
    var cleanSettings = normalizeSettings(settings);
    var cleanSpends = normalizeSpends(spends);
    var cleanPhotos = [];
    var seen = {};
    (Array.isArray(photos) ? photos : []).forEach(function (raw) {
      var photo = normalizePhoto(raw);
      if (!photo || seen[photo.id]) return;
      seen[photo.id] = true;
      cleanPhotos.push(photo);
    });
    return {
      app: 'spend-tracker',
      version: 1,
      exportedAt: typeof exportedAt === 'string' ? exportedAt : new Date().toISOString(),
      settings: cleanSettings,
      spends: cleanSpends,
      photos: cleanPhotos
    };
  }

  function exportJSON(settings, spends, photos, exportedAt) {
    return JSON.stringify(buildExport(settings, spends, photos, exportedAt), null, 2);
  }

  function parseImport(text) {
    var raw;
    try { raw = JSON.parse(text); } catch (e) { return { ok: false, error: 'This file is not valid JSON.' }; }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'This file is not a Spend Tracker backup.' };
    if (raw.app && raw.app !== 'spend-tracker') return { ok: false, error: 'This backup belongs to another app.' };
    if (!Array.isArray(raw.spends)) return { ok: false, error: 'This backup has no spends list.' };
    var data = buildExport(raw.settings, raw.spends, raw.photos, raw.exportedAt);
    return {
      ok: true,
      data: { settings: data.settings, spends: data.spends, photos: data.photos },
      skipped: raw.spends.length - data.spends.length + (Array.isArray(raw.photos) ? raw.photos.length - data.photos.length : 0)
    };
  }

  function csvCell(value) {
    var s = String(value === undefined || value === null ? '' : value);
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function exportCSV(spends, currency) {
    var rows = [['Date', 'Amount', 'Currency', 'Category', 'Note', 'Receipt']];
    normalizeSpends(spends).slice().sort(function (a, b) {
      return a.date.localeCompare(b.date) || a.createdAt - b.createdAt || a.id.localeCompare(b.id);
    }).forEach(function (spend) {
      rows.push([spend.date, centsToDecimal(spend.amountCents), currency || 'MYR', spend.category, spend.note, spend.photoId ? 'Yes' : 'No']);
    });
    return rows.map(function (row) { return row.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }

  function outputSize(width, height, max) {
    var w = Number(width), h = Number(height), limit = max || MAX_PHOTO;
    if (!isFinite(w) || !isFinite(h) || w <= 0 || h <= 0) return { w: 0, h: 0 };
    var scale = Math.min(1, limit / Math.max(w, h));
    return { w: Math.max(1, Math.round(w * scale)), h: Math.max(1, Math.round(h * scale)) };
  }

  function storageMessage(error) {
    var name = error && error.name ? error.name : '';
    if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || (error && error.code === 22)) {
      return 'Storage is full. Delete old spends or receipt photos, then try again.';
    }
    return 'Could not save on this device. Try again.';
  }

  var AppLogic = {
    KEY: KEY,
    DB_NAME: DB_NAME,
    MAX_PHOTO: MAX_PHOTO,
    JPEG_QUALITY: JPEG_QUALITY,
    MAX_CENTS: MAX_CENTS,
    DEFAULT_CATEGORIES: DEFAULT_CATEGORIES,
    CURRENCIES: CURRENCIES,
    cleanText: cleanText,
    parseAmount: parseAmount,
    centsToDecimal: centsToDecimal,
    formatMoney: formatMoney,
    isDate: isDate,
    todayISO: todayISO,
    isMonth: isMonth,
    previousMonth: previousMonth,
    monthLabel: monthLabel,
    normalizeCategories: normalizeCategories,
    normalizeSettings: normalizeSettings,
    normalizeSpend: normalizeSpend,
    normalizeSpends: normalizeSpends,
    normalizePhoto: normalizePhoto,
    guessCategory: guessCategory,
    parsePaste: parsePaste,
    monthlyTotals: monthlyTotals,
    compareMonths: compareMonths,
    budgetState: budgetState,
    goalProgress: goalProgress,
    buildExport: buildExport,
    exportJSON: exportJSON,
    parseImport: parseImport,
    exportCSV: exportCSV,
    outputSize: outputSize,
    storageMessage: storageMessage
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = AppLogic;
  else root.AppLogic = AppLogic;
})(typeof window !== 'undefined' ? window : globalThis);