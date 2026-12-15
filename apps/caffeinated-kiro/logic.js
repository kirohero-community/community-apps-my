// Caffeinated Kiro rules. No DOM here, so node --test can load this file.
(function (root) {
  'use strict';

  var KEY = 'ca.caffeinated-kiro.v1';
  var DB_NAME = 'ca.caffeinated-kiro.db';
  var MAX_PHOTO = 800;
  var JPEG_QUALITY = 0.8;
  var DEFAULT_TYPES = [
    'Black, hot', 'Black, cold', 'White, hot', 'White, cold',
    'Affogato', 'Orange espresso', 'Vienna coffee'
  ];
  var FIELDS = ['type', 'bean', 'cafe'];

  function text(value, max) {
    if (typeof value !== 'string') return '';
    return value.trim().replace(/\s+/g, ' ').slice(0, max || 80);
  }

  function whole(value) {
    var n = Math.floor(Number(value));
    return isFinite(n) ? n : 0;
  }

  function isDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    var parts = value.split('-').map(Number);
    var d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.getFullYear() === parts[0] && d.getMonth() === parts[1] - 1 && d.getDate() === parts[2];
  }

  function todayISO(now) {
    var d = now || new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function makeId(prefix, now, random) {
    var t = Math.floor(now === undefined ? Date.now() : now).toString(36);
    var r = Math.floor((random === undefined ? Math.random() : random) * 1e9).toString(36);
    return (prefix || 'entry') + '-' + t + '-' + r;
  }

  // A saved record is untrusted. Only a complete entry with a type, a real
  // date and two whole 1-5 scores survives.
  function normalizeEntry(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var type = text(raw.type, 60);
    if (!type || !isDate(raw.date)) return null;
    var liked = whole(raw.liked);
    var back = whole(raw.back);
    if (liked < 1 || liked > 5 || back < 1 || back > 5) return null;
    var created = Number(raw.createdAt);
    return {
      id: text(raw.id, 80),
      type: type,
      bean: text(raw.bean, 80),
      cafe: text(raw.cafe, 80),
      date: raw.date,
      liked: liked,
      back: back,
      photo: text(raw.photo, 100) || null,
      createdAt: isFinite(created) && created > 0 ? created : 0
    };
  }

  function normalizeEntries(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = Object.create(null);
    var out = [];
    raw.forEach(function (item) {
      var entry = normalizeEntry(item);
      if (!entry || (entry.id && seen[entry.id])) return;
      if (entry.id) seen[entry.id] = true;
      out.push(entry);
    });
    return out;
  }

  function validateEntry(input) {
    var raw = input && typeof input === 'object' ? input : {};
    var errors = {};
    var type = text(raw.type, 60);
    if (!type) errors.type = 'Enter the coffee type.';
    if (!isDate(raw.date)) errors.date = 'Choose a real date.';
    var liked = whole(raw.liked);
    var back = whole(raw.back);
    if (liked < 1 || liked > 5) errors.liked = 'Choose a Liked it score from 1 to 5.';
    if (back < 1 || back > 5) errors.back = 'Choose a Would go back score from 1 to 5.';
    if (text(raw.bean, 200).length > 80) errors.bean = 'Keep the bean name under 80 characters.';
    if (text(raw.cafe, 200).length > 80) errors.cafe = 'Keep the cafe name under 80 characters.';
    return {
      ok: Object.keys(errors).length === 0,
      errors: errors,
      value: {
        type: type,
        bean: text(raw.bean, 80),
        cafe: text(raw.cafe, 80),
        date: isDate(raw.date) ? raw.date : '',
        liked: liked >= 1 && liked <= 5 ? liked : 0,
        back: back >= 1 && back <= 5 ? back : 0
      }
    };
  }

  function compareEntries(a, b) {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    if (a.createdAt !== b.createdAt) return b.createdAt - a.createdAt;
    return String(b.id).localeCompare(String(a.id));
  }

  function sortEntries(entries) {
    return (Array.isArray(entries) ? entries.slice() : []).sort(compareEntries);
  }

  function filterEntries(entries, filters) {
    var f = filters || {};
    var day = isDate(f.day) ? f.day : '';
    var cafe = text(f.cafe, 80).toLowerCase();
    var type = text(f.type, 60).toLowerCase();
    return (Array.isArray(entries) ? entries : []).filter(function (entry) {
      if (!entry || typeof entry !== 'object') return false;
      if (day && entry.date !== day) return false;
      if (cafe && String(entry.cafe || '').toLowerCase() !== cafe) return false;
      if (type && String(entry.type || '').toLowerCase() !== type) return false;
      return true;
    });
  }

  function uniqueValues(entries, field) {
    if (FIELDS.indexOf(field) < 0) return [];
    var seen = Object.create(null);
    var out = [];
    (Array.isArray(entries) ? entries : []).forEach(function (entry) {
      var value = entry && text(entry[field], field === 'type' ? 60 : 80);
      if (!value) return;
      var key = value.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      out.push(value);
    });
    return out.sort(function (a, b) { return a.toLowerCase().localeCompare(b.toLowerCase()); });
  }

  function typeSuggestions(entries) {
    var seen = Object.create(null);
    var out = [];
    DEFAULT_TYPES.concat(uniqueValues(entries, 'type')).forEach(function (value) {
      var key = value.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      out.push(value);
    });
    return out;
  }

  function prettyDate(iso) {
    if (!isDate(iso)) return '';
    var p = iso.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString(undefined, {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  }

  function stars(score) {
    var n = whole(score);
    if (n < 1) n = 0;
    if (n > 5) n = 5;
    return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
  }

  function storageMessage(error) {
    var name = error && error.name;
    var code = error && error.code;
    if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || code === 22 || code === 1014) {
      return 'Storage is full. Delete an old entry or its photo, then try again.';
    }
    return 'Could not save on this device. Check browser storage, then try again.';
  }

  function clamp(value, low, high) {
    var n = Number(value);
    if (!isFinite(n)) n = low;
    return Math.min(high, Math.max(low, n));
  }

  // Rect from two drag points, in view pixels. Always inside the view.
  function dragRect(a, b, width, height) {
    var w = Math.max(1, Number(width) || 1);
    var h = Math.max(1, Number(height) || 1);
    var x1 = clamp(a && a.x, 0, w);
    var y1 = clamp(a && a.y, 0, h);
    var x2 = clamp(b && b.x, 0, w);
    var y2 = clamp(b && b.y, 0, h);
    return {
      x: Math.min(x1, x2),
      y: Math.min(y1, y2),
      w: Math.abs(x2 - x1),
      h: Math.abs(y2 - y1)
    };
  }

  // Map a crop rect on the shown image back to source photo pixels.
  function sourceRect(rect, viewW, viewH, srcW, srcH) {
    if (!(viewW > 0 && viewH > 0 && srcW > 0 && srcH > 0) || !rect) return null;
    var r = dragRect(
      { x: rect.x, y: rect.y },
      { x: Number(rect.x) + Number(rect.w), y: Number(rect.y) + Number(rect.h) },
      viewW, viewH
    );
    var sx = srcW / viewW;
    var sy = srcH / viewH;
    var x = clamp(Math.floor(r.x * sx), 0, srcW - 1);
    var y = clamp(Math.floor(r.y * sy), 0, srcH - 1);
    var right = clamp(Math.ceil((r.x + r.w) * sx), x + 1, srcW);
    var bottom = clamp(Math.ceil((r.y + r.h) * sy), y + 1, srcH);
    return { x: x, y: y, w: right - x, h: bottom - y };
  }

  function outputSize(width, height, max) {
    var w = Math.floor(Number(width));
    var h = Math.floor(Number(height));
    var limit = Math.max(1, Math.floor(Number(max) || MAX_PHOTO));
    if (!(w > 0 && h > 0)) return { w: 0, h: 0 };
    var scale = Math.min(1, limit / w, limit / h);
    return {
      w: Math.max(1, Math.round(w * scale)),
      h: Math.max(1, Math.round(h * scale))
    };
  }

  var AppLogic = {
    KEY: KEY,
    DB_NAME: DB_NAME,
    MAX_PHOTO: MAX_PHOTO,
    JPEG_QUALITY: JPEG_QUALITY,
    DEFAULT_TYPES: DEFAULT_TYPES,
    isDate: isDate,
    todayISO: todayISO,
    makeId: makeId,
    normalizeEntry: normalizeEntry,
    normalizeEntries: normalizeEntries,
    validateEntry: validateEntry,
    sortEntries: sortEntries,
    filterEntries: filterEntries,
    uniqueValues: uniqueValues,
    typeSuggestions: typeSuggestions,
    prettyDate: prettyDate,
    stars: stars,
    storageMessage: storageMessage,
    dragRect: dragRect,
    sourceRect: sourceRect,
    outputSize: outputSize
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AppLogic;
  else root.AppLogic = AppLogic;
})(typeof window !== 'undefined' ? window : globalThis);