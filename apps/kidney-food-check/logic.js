// Kidney Food Check rules. No DOM here, so node --test can load this file.
(function (root) {
  'use strict';

  var Data = typeof module !== 'undefined' && module.exports
    ? require('./data.js')
    : root.KidneyData;
  var ITEMS = Data.items;
  var CUTS = Data.cutoffs.nutrients;
  var TYPES = ['food', 'drink', 'snack', 'raw'];
  var BAND_RANK = { Low: 0, Medium: 1, High: 2 };

  function normalizeMode(mode) { return mode === 'dialysis' ? 'dialysis' : 'nonDialysis'; }

  function byId(id) {
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i];
    return null;
  }

  function fold(text) {
    return String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function termsFor(item) {
    return fold([item.name].concat(item.aliases || []).join(' '));
  }

  // Every word in the query must appear in the English or Malay name.
  // Exact name, then name prefix, then name substring, then alias match.
  function search(query, limit) {
    var q = fold(query);
    if (!q) return [];
    var words = q.split(' ');
    var max = limit === undefined ? 8 : limit;
    var hits = [];
    ITEMS.forEach(function (item) {
      var name = fold(item.name);
      var terms = termsFor(item);
      for (var i = 0; i < words.length; i++) {
        if (terms.indexOf(words[i]) < 0) return;
      }
      var rank = 3;
      if (name === q) rank = 0;
      else if (name.indexOf(q) === 0) rank = 1;
      else if (name.indexOf(q) >= 0) rank = 2;
      hits.push({ item: item, rank: rank });
    });
    hits.sort(function (a, b) { return a.rank - b.rank || a.item.name.localeCompare(b.item.name); });
    return hits.slice(0, max).map(function (h) { return h.item; });
  }

  function band(nutrient, value, mode) {
    var c = CUTS[nutrient];
    if (!c) return null;
    if (nutrient === 'protein') c = mode === 'dialysis' ? c.dialysis : c.nonDialysis;
    var n = Number(value);
    if (!isFinite(n) || n < 0) return null;
    if (n <= c.lowMax) return 'Low';
    if (n <= c.mediumMax) return 'Medium';
    return 'High';
  }

  function rate(item, mode) {
    var m = normalizeMode(mode);
    var v = item.values;
    return {
      sodium: band('sodium', v.sodium, m),
      potassium: band('potassium', v.potassium, m),
      phosphorus: band('phosphorus', v.phosphorus, m),
      protein: band('protein', v.protein, m)
    };
  }

  function isAvoid(item, mode) {
    var r = rate(item, mode);
    return r.sodium === 'High' || r.potassium === 'High' || r.phosphorus === 'High' || r.protein === 'High';
  }

  function score(rating) {
    return (BAND_RANK[rating.sodium] || 0) + (BAND_RANK[rating.potassium] || 0) +
      (BAND_RANK[rating.phosphorus] || 0) + (BAND_RANK[rating.protein] || 0);
  }

  // Same type, not Avoid, no rating worse than the chosen food, and at least
  // one rating better. Sorted by the lowest total first.
  function alternatives(item, mode, limit) {
    var m = normalizeMode(mode);
    var own = rate(item, m);
    var ownScore = score(own);
    var max = limit === undefined ? 3 : limit;
    var out = [];
    ITEMS.forEach(function (candidate) {
      if (candidate.id === item.id || candidate.type !== item.type || isAvoid(candidate, m)) return;
      var r = rate(candidate, m);
      var better = false;
      var keys = ['sodium', 'potassium', 'phosphorus', 'protein'];
      for (var i = 0; i < keys.length; i++) {
        var a = BAND_RANK[r[keys[i]]], b = BAND_RANK[own[keys[i]]];
        if (a > b) return;
        if (a < b) better = true;
      }
      if (!better && score(r) >= ownScore) return;
      out.push({ item: candidate, score: score(r) });
    });
    out.sort(function (a, b) { return a.score - b.score || a.item.name.localeCompare(b.item.name); });
    return out.slice(0, max).map(function (x) { return x.item; });
  }

  var AppLogic = {
    Data: Data,
    ITEMS: ITEMS,
    TYPES: TYPES,
    normalizeMode: normalizeMode,
    byId: byId,
    fold: fold,
    search: search,
    band: band,
    rate: rate,
    isAvoid: isAvoid,
    score: score,
    alternatives: alternatives
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AppLogic;
  else root.AppLogic = AppLogic;
})(typeof window !== 'undefined' ? window : globalThis);
