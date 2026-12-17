// Credits Tracker UI: hand-entered credits saved only on this device.
(function () {
  'use strict';
  var L = window.AppLogic;
  var KEY = L.KEY;
  var state = load();
  var editingId = null;

  var form = document.getElementById('credit-form');
  var formTitle = document.getElementById('form-h');
  var labelInput = document.getElementById('label');
  var amountInput = document.getElementById('amount');
  var expiryInput = document.getElementById('expiry');
  var saveBtn = document.getElementById('save-credit');
  var cancelBtn = document.getElementById('cancel-edit');
  var formError = document.getElementById('form-error');
  var listEl = document.getElementById('credit-list');
  var emptyEl = document.getElementById('credits-empty');
  var countEl = document.getElementById('credit-count');
  var totalEl = document.getElementById('valid-total');
  var warningEl = document.getElementById('soon-warning');
  var statusEl = document.getElementById('app-status');
  var sortEl = document.getElementById('sort');
  var soonInput = document.getElementById('soon-days');

  function load() {
    try { return L.normalize(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return L.create(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage blocked: keep going */ }
  }
  function today() { return L.todayISO(); }
  function money(cents) { return L.formatAmount(cents); }
  function newId() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
  }
  function creditById(id) {
    for (var i = 0; i < state.credits.length; i++) if (state.credits[i].id === id) return state.credits[i];
    return null;
  }
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function soonMessage(count, days) {
    if (days === 0) return count === 1 ? '1 credit expires today.' : count + ' credits expire today.';
    return count + (count === 1 ? ' credit expires' : ' credits expire') + ' within ' + days + (days === 1 ? ' day.' : ' days.');
  }

  function drawTotal() {
    var total = L.validTotalCents(state.credits, today());
    totalEl.textContent = money(total);
    totalEl.setAttribute('aria-label', 'Total of credits still valid: ' + money(total));
  }

  function drawWarning() {
    var soon = L.soonCredits(state.credits, state.soonDays, today());
    warningEl.hidden = soon.length === 0;
    warningEl.textContent = soon.length ? soonMessage(soon.length, state.soonDays) : '';
  }

  function creditRow(credit) {
    var days = L.daysLeft(credit.expiry, today());
    var expired = days !== null && days < 0;
    var soon = !expired && days !== null && days <= state.soonDays;
    var item = el('li', 'credit-row' + (expired ? ' is-expired' : ''));
    item.setAttribute('data-id', credit.id);

    var main = el('div', 'credit-main');
    var top = el('div', 'credit-top');
    top.appendChild(el('span', 'credit-label', credit.label));
    top.appendChild(el('span', 'credit-amount', money(credit.amountCents)));
    main.appendChild(top);

    var meta = el('p', 'credit-meta');
    meta.appendChild(document.createTextNode('Expires ' + credit.expiry + ' · ' + L.daysText(days)));
    if (expired) meta.appendChild(el('span', 'badge expired', 'Expired'));
    else if (soon) meta.appendChild(el('span', 'badge soon', 'Soon'));
    main.appendChild(meta);

    var actions = el('div', 'credit-actions');
    var editBtn = el('button', 'btn small', 'Edit');
    editBtn.type = 'button';
    editBtn.setAttribute('data-action', 'edit');
    editBtn.setAttribute('aria-label', 'Edit ' + credit.label);
    var deleteBtn = el('button', 'btn small danger-button', 'Delete');
    deleteBtn.type = 'button';
    deleteBtn.setAttribute('data-action', 'delete');
    deleteBtn.setAttribute('aria-label', 'Delete ' + credit.label);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    item.appendChild(main);
    item.appendChild(actions);
    return item;
  }

  function drawList() {
    var sorted = L.sortCredits(state.credits, state.sort, today());
    listEl.textContent = '';
    sorted.forEach(function (credit) { listEl.appendChild(creditRow(credit)); });
    emptyEl.hidden = sorted.length > 0;
    countEl.textContent = String(sorted.length);
  }

  function draw() {
    drawTotal();
    drawWarning();
    drawList();
  }

  function resetForm() {
    editingId = null;
    form.reset();
    formTitle.textContent = 'Add a credit';
    saveBtn.textContent = 'Add credit';
    cancelBtn.hidden = true;
    formError.hidden = true;
  }

  function startEdit(id) {
    var credit = creditById(id);
    if (!credit) return;
    editingId = id;
    labelInput.value = credit.label;
    amountInput.value = (credit.amountCents / 100).toFixed(2);
    expiryInput.value = credit.expiry;
    formTitle.textContent = 'Edit credit';
    saveBtn.textContent = 'Save changes';
    cancelBtn.hidden = false;
    formError.hidden = true;
    labelInput.focus();
  }

  function deleteCredit(id) {
    var credit = creditById(id);
    if (!credit) return;
    if (!window.confirm('Delete "' + credit.label + '"? This cannot be undone.')) return;
    state.credits = state.credits.filter(function (item) { return item.id !== id; });
    if (editingId === id) resetForm();
    save();
    draw();
    statusEl.textContent = 'Credit deleted.';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var label = L.cleanText(labelInput.value, 80);
    var amountCents = L.parseAmount(amountInput.value);
    var expiry = expiryInput.value;
    var error = '';
    if (!label) error = 'Enter a label for this credit.';
    else if (amountCents === null) error = 'Enter an amount of 0 or more.';
    else if (!L.isDate(expiry)) error = 'Choose a valid expiry date.';
    if (error) {
      formError.textContent = error;
      formError.hidden = false;
      return;
    }
    formError.hidden = true;
    if (editingId) {
      var existing = creditById(editingId);
      if (existing) {
        existing.label = label;
        existing.amountCents = amountCents;
        existing.expiry = expiry;
        existing.updatedAt = Date.now();
        statusEl.textContent = 'Credit updated.';
      }
    } else {
      state.credits.push({
        id: newId(),
        label: label,
        amountCents: amountCents,
        expiry: expiry,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
      statusEl.textContent = 'Credit added.';
    }
    save();
    resetForm();
    draw();
  });

  cancelBtn.addEventListener('click', function () {
    resetForm();
    labelInput.focus();
  });

  listEl.addEventListener('click', function (event) {
    var button = event.target.closest ? event.target.closest('button[data-action]') : null;
    if (!button) return;
    var row = button.closest('li[data-id]');
    if (!row) return;
    if (button.getAttribute('data-action') === 'edit') startEdit(row.getAttribute('data-id'));
    else deleteCredit(row.getAttribute('data-id'));
  });

  sortEl.addEventListener('change', function () {
    state.sort = L.SORTS.indexOf(sortEl.value) >= 0 ? sortEl.value : 'expiry';
    save();
    draw();
    statusEl.textContent = 'Sort order saved.';
  });

  soonInput.addEventListener('change', function () {
    state.soonDays = L.normalizeSoonDays(soonInput.value);
    soonInput.value = String(state.soonDays);
    save();
    draw();
    statusEl.textContent = 'Warning window saved.';
  });

  // The shared Exit control fires this before it opens the menu.
  document.addEventListener('ca:exit', save);
  window.addEventListener('pagehide', save);

  sortEl.value = state.sort;
  soonInput.value = String(state.soonDays);
  draw();
})();