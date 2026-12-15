// Bill Split rules, kept free of the DOM so node --test can load them.
//
// Malaysian service tax rule used here:
// Royal Malaysian Customs Department, "Panduan Makanan & Minuman" V7,
// 19 April 2024, paragraph 12 and FAQ 8: service tax is worked out on the
// actual price EXCLUDING service charge, and service charge is not subject
// to service tax. So both rates below apply to the food/drink subtotal only.
// Source page: https://mysst.customs.gov.my/industry-guides/
// (Food and Beverages guide, Malay version, checked 2026-12-15.)
(function (root) {
  'use strict';

  var KEY = 'ca.bill-split.v1';
  var MAX_CENTS = 100000000; // RM 1,000,000.00 is plenty for a makan bill.
  var MAX_PEOPLE = 20;
  var MAX_ITEMS = 100;
  var DEFAULT_SERVICE_RATE = 10;
  var DEFAULT_SST_RATE = 6;

  function cleanText(value, max) {
    if (typeof value !== 'string' && typeof value !== 'number') return '';
    return String(value).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 60);
  }

  function integer(value) {
    if (value === null || value === undefined || typeof value === 'boolean') return null;
    if (typeof value === 'string' && !value.trim()) return null;
    var n = typeof value === 'number' ? value : Number(value);
    return isFinite(n) && Math.floor(n) === n ? n : null;
  }

  function validCents(value, allowZero) {
    var n = integer(value);
    if (n === null || n < (allowZero ? 0 : 1) || n > MAX_CENTS) return null;
    return n;
  }

  // Typed money becomes integer sen, never a floating-point amount.
  function parseAmount(value) {
    if (typeof value === 'number') {
      if (!isFinite(value) || value <= 0) return null;
      return validCents(Math.round(value * 100), false);
    }
    if (typeof value !== 'string') return null;
    var s = value.trim().replace(/^(?:RM|MYR)\s*/i, '').replace(/\s+/g, '');
    if (!/^(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?|\.\d{1,2})$/.test(s)) return null;
    s = s.replace(/,/g, '');
    var parts = s.split('.');
    var cents = Number(parts[0] || '0') * 100 + Number((parts[1] || '').padEnd(2, '0') || 0);
    return validCents(cents, false);
  }

  // Rates are entered as percent (10 means 10%). Internally the parser returns
  // hundredths of a percent so the maths stays integer: 10% is 1000.
  function parseRate(value) {
    if (typeof value === 'number') {
      if (!isFinite(value) || value < 0 || value > 100) return null;
      return Math.round(value * 100);
    }
    if (typeof value !== 'string') return null;
    var s = value.trim().replace(/%$/, '').trim();
    if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(s)) return null;
    var parts = s.split('.');
    var hundredths = Number(parts[0] || '0') * 100 + Number((parts[1] || '').padEnd(2, '0') || 0);
    return hundredths >= 0 && hundredths <= 10000 ? hundredths : null;
  }

  function normalizeSettings(raw) {
    raw = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    var service = parseRate(raw.serviceRate);
    var sst = parseRate(raw.sstRate);
    return {
      serviceOn: raw.serviceOn !== false,
      serviceRate: service === null ? DEFAULT_SERVICE_RATE : service / 100,
      sstOn: raw.sstOn !== false,
      sstRate: sst === null ? DEFAULT_SST_RATE : sst / 100
    };
  }

  function peopleCount(value) {
    var n = integer(value);
    return n !== null && n >= 1 && n <= MAX_PEOPLE ? n : null;
  }

  function percentOf(baseSen, ratePercent) {
    var rate = parseRate(ratePercent);
    if (rate === null) return 0;
    return Math.round(baseSen * rate / 10000);
  }

  // The tax order is deliberate: service charge and SST are both worked out
  // on the subtotal. SST is NOT charged on the service charge.
  function calcBill(subtotalSen, rawSettings) {
    var subtotal = validCents(subtotalSen, false);
    if (subtotal === null) return null;
    var settings = normalizeSettings(rawSettings);
    var serviceSen = settings.serviceOn ? percentOf(subtotal, settings.serviceRate) : 0;
    var sstSen = settings.sstOn ? percentOf(subtotal, settings.sstRate) : 0;
    return {
      subtotalSen: subtotal,
      serviceSen: serviceSen,
      sstSen: sstSen,
      totalSen: subtotal + serviceSen + sstSen,
      settings: settings
    };
  }

  // Malaysian 5 sen rounding: 1 and 2 sen round down, 3 and 4 round up.
  // A tie on 2.5 sen rounds up. Input may be an exact fractional share.
  function round5(sen) {
    var n = typeof sen === 'number' ? sen : Number(sen);
    if (!isFinite(n) || n < 0) return null;
    return Math.round(n / 5) * 5;
  }

  function formatMoney(sen) {
    var n = integer(sen);
    if (n === null) n = 0;
    var sign = n < 0 ? '-' : '';
    var abs = Math.abs(n);
    return sign + 'RM ' + Math.floor(abs / 100) + '.' + String(abs % 100).padStart(2, '0');
  }

  function formatRate(ratePercent) {
    var rate = parseRate(ratePercent);
    if (rate === null) return '0';
    var text = (rate / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    return text;
  }

  // Split an integer sen amount by weights. The parts always add back to the
  // amount: floor each share, then hand the leftover sen to the largest
  // fractions (ties go to the earlier person). Equal weights mean equal shares.
  function allocate(totalSen, weights) {
    var total = validCents(totalSen, true);
    if (total === null || !Array.isArray(weights) || !weights.length) return null;
    var clean = [], sum = 0;
    for (var i = 0; i < weights.length; i++) {
      var w = integer(weights[i]);
      if (w === null || w < 0) return null;
      clean.push(w);
      sum += w;
    }
    if (!sum) return null;
    var out = [], fractions = [], used = 0;
    for (var j = 0; j < clean.length; j++) {
      var raw = total * (clean[j] / sum);
      var base = Math.floor(raw);
      out.push(base);
      used += base;
      fractions.push({ index: j, fraction: raw - base });
    }
    var remainder = total - used;
    fractions.sort(function (a, b) { return b.fraction - a.fraction || a.index - b.index; });
    for (var k = 0; k < remainder; k++) out[fractions[k % fractions.length].index] += 1;
    return out;
  }

  function splitEven(totalSen, count) {
    var total = validCents(totalSen, true);
    var n = peopleCount(count);
    if (total === null || n === null) return null;
    var shares = [];
    for (var i = 0; i < n; i++) shares.push(round5(total / n));
    var roundedTotal = shares.reduce(function (sum, share) { return sum + share; }, 0);
    return {
      totalSen: total,
      count: n,
      shares: shares,
      roundedTotalSen: roundedTotal,
      leftoverSen: total - roundedTotal
    };
  }

  // items: [{ priceSen, assigned: [person indexes] }]. Shared items are split
  // evenly between the people they are assigned to. Service charge and SST are
  // then shared in proportion to each person's item subtotal, so the parts add
  // back to the bill exactly.
  function splitItems(items, count, rawSettings) {
    var n = peopleCount(count);
    if (n === null || !Array.isArray(items) || !items.length || items.length > MAX_ITEMS) return null;
    var clean = [];
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (!item || typeof item !== 'object') return null;
      var price = validCents(item.priceSen, false);
      if (price === null || !Array.isArray(item.assigned) || !item.assigned.length) return null;
      var seen = {};
      var assigned = [];
      for (var j = 0; j < item.assigned.length; j++) {
        var person = integer(item.assigned[j]);
        if (person === null || person < 0 || person >= n) return null;
        if (seen[person]) continue;
        seen[person] = true;
        assigned.push(person);
      }
      if (!assigned.length) return null;
      clean.push({ priceSen: price, assigned: assigned });
    }

    var subtotal = clean.reduce(function (sum, item) { return sum + item.priceSen; }, 0);
    var bill = calcBill(subtotal, rawSettings);
    if (!bill) return null;

    var bases = [], p;
    for (p = 0; p < n; p++) bases.push(0);
    clean.forEach(function (item) {
      var weights = item.assigned.map(function () { return 1; });
      var parts = allocate(item.priceSen, weights);
      item.assigned.forEach(function (person, index) { bases[person] += parts[index]; });
    });

    var serviceParts = allocate(bill.serviceSen, bases) || bases.map(function () { return 0; });
    var sstParts = allocate(bill.sstSen, bases) || bases.map(function () { return 0; });
    var people = [];
    var roundedTotal = 0;
    for (p = 0; p < n; p++) {
      var exact = bases[p] + serviceParts[p] + sstParts[p];
      var rounded = round5(exact);
      roundedTotal += rounded;
      people.push({
        index: p,
        baseSen: bases[p],
        serviceSen: serviceParts[p],
        sstSen: sstParts[p],
        exactSen: exact,
        roundedSen: rounded
      });
    }
    return {
      bill: bill,
      people: people,
      roundedTotalSen: roundedTotal,
      leftoverSen: bill.totalSen - roundedTotal
    };
  }

  var AppLogic = {
    KEY: KEY,
    MAX_CENTS: MAX_CENTS,
    MAX_PEOPLE: MAX_PEOPLE,
    MAX_ITEMS: MAX_ITEMS,
    DEFAULT_SERVICE_RATE: DEFAULT_SERVICE_RATE,
    DEFAULT_SST_RATE: DEFAULT_SST_RATE,
    cleanText: cleanText,
    parseAmount: parseAmount,
    parseRate: parseRate,
    normalizeSettings: normalizeSettings,
    peopleCount: peopleCount,
    percentOf: percentOf,
    calcBill: calcBill,
    round5: round5,
    formatMoney: formatMoney,
    formatRate: formatRate,
    allocate: allocate,
    splitEven: splitEven,
    splitItems: splitItems
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = AppLogic;
  else root.AppLogic = AppLogic;
})(typeof window !== 'undefined' ? window : globalThis);