// Bill Split UI: total or item splits, Malaysian 5 sen rounding and local rates.
(function () {
  'use strict';
  var L = window.AppLogic;
  var KEY = L.KEY;

  var totalEl = document.getElementById('total');
  var totalWrap = document.getElementById('total-wrap');
  var itemsWrap = document.getElementById('items-wrap');
  var modeTotalBtn = document.getElementById('mode-total');
  var modeItemsBtn = document.getElementById('mode-items');
  var itemForm = document.getElementById('item-form');
  var itemNameEl = document.getElementById('item-name');
  var itemPriceEl = document.getElementById('item-price');
  var itemListEl = document.getElementById('item-list');
  var itemsEmptyEl = document.getElementById('items-empty');
  var peopleCountEl = document.getElementById('people-count');
  var peopleNamesEl = document.getElementById('people-names');
  var serviceOnEl = document.getElementById('service-on');
  var serviceRateEl = document.getElementById('service-rate');
  var sstOnEl = document.getElementById('sst-on');
  var sstRateEl = document.getElementById('sst-rate');
  var splitBtn = document.getElementById('split-button');
  var errorEl = document.getElementById('split-error');
  var resultsEl = document.getElementById('results');
  var sharesListEl = document.getElementById('shares-list');
  var statusEl = document.getElementById('split-status');

  var state = {
    mode: 'total',
    names: ['', ''],
    items: [],
    nextId: 1,
    settings: loadSettings()
  };

  function loadSettings() {
    try { return L.normalizeSettings(JSON.parse(localStorage.getItem(KEY))); }
    catch (e) { return L.normalizeSettings({}); }
  }
  function saveSettings() {
    try { localStorage.setItem(KEY, JSON.stringify(state.settings)); } catch (e) { /* storage blocked */ }
  }
  function personName(index) {
    var name = state.names[index] ? state.names[index].trim() : '';
    return name || 'Person ' + (index + 1);
  }
  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
  }
  function clearError() {
    errorEl.textContent = '';
    errorEl.hidden = true;
  }

  function writeSettingsInputs() {
    serviceOnEl.checked = state.settings.serviceOn;
    serviceRateEl.value = L.formatRate(state.settings.serviceRate);
    sstOnEl.checked = state.settings.sstOn;
    sstRateEl.value = L.formatRate(state.settings.sstRate);
  }

  // Reads the rate controls. An invalid rate blocks the split only when that
  // tax is switched on; otherwise the last valid rate is kept.
  function readSettings(showErrors) {
    var serviceRate = L.parseRate(serviceRateEl.value);
    var sstRate = L.parseRate(sstRateEl.value);
    if (serviceOnEl.checked && serviceRate === null) {
      if (showErrors) showError('Service charge must be between 0 and 100.');
      return null;
    }
    if (sstOnEl.checked && sstRate === null) {
      if (showErrors) showError('SST must be between 0 and 100.');
      return null;
    }
    if (serviceRate === null) serviceRate = L.parseRate(state.settings.serviceRate);
    if (sstRate === null) sstRate = L.parseRate(state.settings.sstRate);
    state.settings = L.normalizeSettings({
      serviceOn: serviceOnEl.checked,
      serviceRate: serviceRate / 100,
      sstOn: sstOnEl.checked,
      sstRate: sstRate / 100
    });
    saveSettings();
    return state.settings;
  }

  function setMode(mode) {
    state.mode = mode;
    var totalMode = mode === 'total';
    modeTotalBtn.setAttribute('aria-pressed', String(totalMode));
    modeItemsBtn.setAttribute('aria-pressed', String(!totalMode));
    totalWrap.hidden = !totalMode;
    itemsWrap.hidden = totalMode;
    resultsEl.hidden = true;
    clearError();
  }

  function renderNames() {
    peopleNamesEl.textContent = '';
    state.names.forEach(function (name, index) {
      var wrap = document.createElement('div');
      wrap.className = 'person-name';
      var label = document.createElement('label');
      label.setAttribute('for', 'person-name-' + index);
      label.textContent = 'Person ' + (index + 1) + ' name (optional)';
      var input = document.createElement('input');
      input.className = 'field';
      input.id = 'person-name-' + index;
      input.type = 'text';
      input.maxLength = 24;
      input.autocomplete = 'off';
      input.placeholder = 'Person ' + (index + 1);
      input.value = name;
      input.addEventListener('input', function () {
        state.names[index] = input.value.slice(0, 24);
        refreshNameLabels();
      });
      wrap.appendChild(label);
      wrap.appendChild(input);
      peopleNamesEl.appendChild(wrap);
    });
  }

  function refreshNameLabels() {
    var labels = peopleNamesEl.querySelectorAll('[data-person-label]');
    Array.prototype.forEach.call(labels, function (label) {
      var index = Number(label.getAttribute('data-person-label'));
      label.textContent = personName(index);
    });
  }

  function renderItems() {
    itemListEl.textContent = '';
    itemsEmptyEl.hidden = state.items.length > 0;
    state.items.forEach(function (item) {
      var li = document.createElement('li');
      li.className = 'item-card';
      var head = document.createElement('div');
      head.className = 'item-head';
      var name = document.createElement('strong');
      name.textContent = item.name;
      var price = document.createElement('span');
      price.textContent = L.formatMoney(item.priceSen);
      head.appendChild(name);
      head.appendChild(price);

      var fieldset = document.createElement('fieldset');
      fieldset.className = 'assign';
      var legend = document.createElement('legend');
      legend.textContent = 'Shared by';
      fieldset.appendChild(legend);
      var grid = document.createElement('div');
      grid.className = 'assign-grid';
      state.names.forEach(function (unused, person) {
        var label = document.createElement('label');
        label.className = 'check-label';
        var box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = item.assigned[person] !== false;
        box.setAttribute('data-item-id', String(item.id));
        box.setAttribute('data-person', String(person));
        box.setAttribute('aria-label', personName(person) + ' shares ' + item.name);
        var text = document.createElement('span');
        text.setAttribute('data-person-label', String(person));
        text.textContent = personName(person);
        label.appendChild(box);
        label.appendChild(text);
        grid.appendChild(label);
      });
      fieldset.appendChild(grid);

      var remove = document.createElement('button');
      remove.className = 'btn remove-item';
      remove.type = 'button';
      remove.setAttribute('data-remove', String(item.id));
      remove.setAttribute('aria-label', 'Remove ' + item.name);
      remove.textContent = 'Remove';

      li.appendChild(head);
      li.appendChild(fieldset);
      li.appendChild(remove);
      itemListEl.appendChild(li);
    });
  }

  function applyPeopleCount(count) {
    while (state.names.length < count) state.names.push('');
    if (state.names.length > count) state.names.length = count;
    state.items.forEach(function (item) {
      while (item.assigned.length < count) item.assigned.push(true);
      if (item.assigned.length > count) item.assigned.length = count;
    });
    peopleCountEl.value = String(count);
    renderNames();
    renderItems();
  }

  function addItem(event) {
    event.preventDefault();
    clearError();
    var name = L.cleanText(itemNameEl.value, 40);
    var price = L.parseAmount(itemPriceEl.value);
    if (!name) { showError('Name the item, like Nasi lemak.'); itemNameEl.focus(); return; }
    if (price === null) { showError('Enter a price like 12.50.'); itemPriceEl.focus(); return; }
    if (state.items.length >= L.MAX_ITEMS) { showError('That is enough items for one bill.'); return; }
    state.items.push({
      id: state.nextId++,
      name: name,
      priceSen: price,
      assigned: state.names.map(function () { return true; })
    });
    itemNameEl.value = '';
    itemPriceEl.value = '';
    renderItems();
    itemNameEl.focus();
  }

  function rateLabel(name, on, rate) {
    return on ? name + ' (' + L.formatRate(rate) + '%)' : name + ' (off)';
  }

  function renderResults(result, count) {
    var bill = result.bill;
    document.getElementById('subtotal').textContent = L.formatMoney(bill.subtotalSen);
    document.getElementById('service-label').textContent = rateLabel('Service charge', bill.settings.serviceOn, bill.settings.serviceRate);
    document.getElementById('service-total').textContent = L.formatMoney(bill.serviceSen);
    document.getElementById('sst-label').textContent = rateLabel('SST', bill.settings.sstOn, bill.settings.sstRate);
    document.getElementById('sst-total').textContent = L.formatMoney(bill.sstSen);
    document.getElementById('grand-total').textContent = L.formatMoney(bill.totalSen);

    sharesListEl.textContent = '';
    result.people.forEach(function (person) {
      var li = document.createElement('li');
      var nameWrap = document.createElement('span');
      nameWrap.className = 'share-name';
      var name = document.createElement('strong');
      name.textContent = personName(person.index);
      nameWrap.appendChild(name);
      if (state.mode === 'items') {
        var detail = document.createElement('small');
        detail.textContent = 'Items ' + L.formatMoney(person.baseSen) +
          ' + service ' + L.formatMoney(person.serviceSen) +
          ' + SST ' + L.formatMoney(person.sstSen);
        nameWrap.appendChild(detail);
      }
      var amount = document.createElement('output');
      amount.className = 'share-amount';
      amount.id = 'share-' + person.index;
      amount.setAttribute('aria-label', personName(person.index) + ' pays');
      amount.textContent = L.formatMoney(person.roundedSen);
      li.appendChild(nameWrap);
      li.appendChild(amount);
      sharesListEl.appendChild(li);
    });

    document.getElementById('rounded-total').textContent = L.formatMoney(result.roundedTotalSen);
    var leftoverEl = document.getElementById('leftover');
    if (result.leftoverSen === 0) {
      leftoverEl.textContent = 'No rounding leftover. The shares match the total.';
    } else if (result.leftoverSen > 0) {
      leftoverEl.textContent = 'Rounding leftover: ' + L.formatMoney(result.leftoverSen) +
        '. Add it to one share so the total matches.';
    } else {
      leftoverEl.textContent = 'Rounded shares are ' + L.formatMoney(Math.abs(result.leftoverSen)) +
        ' over the total. Take it off one share.';
    }
    statusEl.textContent = 'Bill split for ' + count + (count === 1 ? ' person' : ' people') +
      '. Total ' + L.formatMoney(bill.totalSen) + '.';
    resultsEl.hidden = false;
  }

  function split() {
    clearError();
    var settings = readSettings(true);
    if (!settings) { resultsEl.hidden = true; return; }
    var count = L.peopleCount(peopleCountEl.value);
    if (count === null) {
      showError('Use between 1 and ' + L.MAX_PEOPLE + ' people.');
      resultsEl.hidden = true;
      peopleCountEl.focus();
      return;
    }
    if (count !== state.names.length) applyPeopleCount(count);

    if (state.mode === 'total') {
      var total = L.parseAmount(totalEl.value);
      if (total === null) {
        showError('Enter the bill total, like 88.50.');
        resultsEl.hidden = true;
        totalEl.focus();
        return;
      }
      var bill = L.calcBill(total, settings);
      var even = L.splitEven(bill.totalSen, count);
      renderResults({
        bill: bill,
        people: even.shares.map(function (share, index) {
          return { index: index, roundedSen: share };
        }),
        roundedTotalSen: even.roundedTotalSen,
        leftoverSen: even.leftoverSen
      }, count);
      return;
    }

    if (!state.items.length) {
      showError('Add at least one item.');
      resultsEl.hidden = true;
      itemNameEl.focus();
      return;
    }
    var payload = [];
    for (var i = 0; i < state.items.length; i++) {
      var item = state.items[i];
      var assigned = [];
      item.assigned.forEach(function (on, person) { if (on) assigned.push(person); });
      if (!assigned.length) {
        showError('Give "' + item.name + '" at least one person.');
        resultsEl.hidden = true;
        return;
      }
      payload.push({ priceSen: item.priceSen, assigned: assigned });
    }
    var result = L.splitItems(payload, count, settings);
    if (!result) {
      showError('Check the items and people, then try again.');
      resultsEl.hidden = true;
      return;
    }
    renderResults(result, count);
  }

  modeTotalBtn.addEventListener('click', function () { setMode('total'); });
  modeItemsBtn.addEventListener('click', function () { setMode('items'); });
  itemForm.addEventListener('submit', addItem);
  splitBtn.addEventListener('click', split);
  itemListEl.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-remove]');
    if (!button) return;
    var id = Number(button.getAttribute('data-remove'));
    state.items = state.items.filter(function (item) { return item.id !== id; });
    resultsEl.hidden = true;
    renderItems();
  });
  itemListEl.addEventListener('change', function (event) {
    var box = event.target;
    if (!box.matches || !box.matches('input[data-item-id][data-person]')) return;
    var id = Number(box.getAttribute('data-item-id'));
    var person = Number(box.getAttribute('data-person'));
    state.items.forEach(function (item) {
      if (item.id === id) item.assigned[person] = box.checked;
    });
    resultsEl.hidden = true;
  });
  peopleCountEl.addEventListener('change', function () {
    var count = L.peopleCount(peopleCountEl.value);
    if (count === null) {
      showError('Use between 1 and ' + L.MAX_PEOPLE + ' people.');
      peopleCountEl.value = String(state.names.length);
      return;
    }
    clearError();
    applyPeopleCount(count);
    resultsEl.hidden = true;
  });
  serviceOnEl.addEventListener('change', function () { readSettings(false); });
  sstOnEl.addEventListener('change', function () { readSettings(false); });
  serviceRateEl.addEventListener('change', function () { readSettings(false); });
  sstRateEl.addEventListener('change', function () { readSettings(false); });
  document.addEventListener('ca:exit', saveSettings);
  window.addEventListener('pagehide', saveSettings);

  writeSettingsInputs();
  renderNames();
  renderItems();
  setMode('total');
})();