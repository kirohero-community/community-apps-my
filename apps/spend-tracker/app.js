// Spend Tracker UI. Spends and receipt photos live in IndexedDB; only small
// settings live in localStorage. There are no network calls.
(function () {
  'use strict';

  var L = window.AppLogic;
  var $ = function (id) { return document.getElementById(id); };
  var spendForm = $('spend-form');
  var amountInput = $('amount');
  var categoryInput = $('category');
  var noteInput = $('note');
  var spendDateInput = $('spend-date');
  var receiptInput = $('receipt');
  var saveSpendButton = $('save-spend');
  var appStatus = $('app-status');
  var viewDateInput = $('view-date');
  var reportMonthInput = $('report-month');
  var state = {
    settings: L.normalizeSettings(null),
    spends: [],
    viewDate: L.todayISO(),
    month: L.todayISO().slice(0, 7)
  };
  var db = null;
  var ready = false;
  var editingId = null;
  var draftPhoto = null;
  var removePhoto = false;
  var photoTask = null;
  var saving = false;
  var pasteItems = [];
  var goalEditingId = null;

  function node(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function button(label, className, text) {
    var b = node('button', className || 'btn', text);
    b.type = 'button';
    if (label) b.setAttribute('aria-label', label);
    return b;
  }

  function money(cents) {
    return L.formatMoney(cents, state.settings.currency);
  }

  function announce(message, isError) {
    appStatus.textContent = message || '';
    appStatus.classList.toggle('error', !!isError);
    appStatus.setAttribute('role', isError ? 'alert' : 'status');
  }

  function storageError(error) {
    announce(L.storageMessage(error), true);
  }

  function newId(prefix) {
    var random = '';
    try {
      var values = new Uint32Array(2);
      window.crypto.getRandomValues(values);
      random = values[0].toString(36) + values[1].toString(36);
    } catch (e) {
      random = Math.random().toString(36).slice(2);
    }
    return prefix + '-' + Date.now().toString(36) + '-' + random;
  }

  function loadSettings() {
    try {
      return L.normalizeSettings(JSON.parse(localStorage.getItem(L.KEY)));
    } catch (e) {
      return L.normalizeSettings(null);
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(L.KEY, JSON.stringify(state.settings));
      return true;
    } catch (e) {
      storageError(e);
      return false;
    }
  }

  function openDatabase() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB is not available'));
        return;
      }
      var request = window.indexedDB.open(L.DB_NAME, 1);
      request.onupgradeneeded = function () {
        var database = request.result;
        if (!database.objectStoreNames.contains('spends')) database.createObjectStore('spends', { keyPath: 'id' });
        if (!database.objectStoreNames.contains('photos')) database.createObjectStore('photos', { keyPath: 'id' });
      };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error); };
      request.onblocked = function () { reject(new Error('Saved data is blocked by another tab')); };
    });
  }

  function transactionDone(tx) {
    return new Promise(function (resolve, reject) {
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error); };
      tx.onabort = function () { reject(tx.error || new Error('Storage transaction stopped')); };
    });
  }

  function readAll(store) {
    return new Promise(function (resolve, reject) {
      var request = db.transaction(store, 'readonly').objectStore(store).getAll();
      request.onsuccess = function () { resolve(request.result || []); };
      request.onerror = function () { reject(request.error); };
    });
  }

  function readOne(store, id) {
    return new Promise(function (resolve, reject) {
      var request = db.transaction(store, 'readonly').objectStore(store).get(id);
      request.onsuccess = function () { resolve(request.result || null); };
      request.onerror = function () { reject(request.error); };
    });
  }

  function putOne(store, value) {
    var tx = db.transaction(store, 'readwrite');
    var done = transactionDone(tx);
    tx.objectStore(store).put(value);
    return done;
  }

  function putMany(store, values) {
    var tx = db.transaction(store, 'readwrite');
    var done = transactionDone(tx);
    values.forEach(function (value) { tx.objectStore(store).put(value); });
    return done;
  }

  function deleteOne(store, id) {
    var tx = db.transaction(store, 'readwrite');
    var done = transactionDone(tx);
    tx.objectStore(store).delete(id);
    return done;
  }

  function replaceAll(spends, photos) {
    var tx = db.transaction(['spends', 'photos'], 'readwrite');
    var done = transactionDone(tx);
    tx.objectStore('spends').clear();
    tx.objectStore('photos').clear();
    spends.forEach(function (spend) { tx.objectStore('spends').put(spend); });
    photos.forEach(function (photo) { tx.objectStore('photos').put(photo); });
    return done;
  }

  function clearDatabase() {
    var tx = db.transaction(['spends', 'photos'], 'readwrite');
    var done = transactionDone(tx);
    tx.objectStore('spends').clear();
    tx.objectStore('photos').clear();
    return done;
  }

  function fillCategories(selected) {
    var categories = state.settings.categories.slice();
    if (selected && categories.indexOf(selected) < 0) categories.push(selected);
    var current = selected || categoryInput.value;
    categoryInput.textContent = '';
    categories.forEach(function (category) {
      var option = node('option', null, category);
      option.value = category;
      categoryInput.appendChild(option);
    });
    if (categories.indexOf(current) >= 0) categoryInput.value = current;
  }

  function renderDaily() {
    state.viewDate = L.isDate(viewDateInput.value) ? viewDateInput.value : L.todayISO();
    var list = $('spend-list');
    var daily = state.spends.filter(function (spend) { return spend.date === state.viewDate; });
    var total = daily.reduce(function (sum, spend) { return sum + spend.amountCents; }, 0);
    $('daily-total').textContent = money(total);
    list.textContent = '';
    $('day-empty').hidden = daily.length > 0;
    daily.slice().sort(function (a, b) {
      return b.createdAt - a.createdAt || b.id.localeCompare(a.id);
    }).forEach(function (spend) {
      var li = node('li', 'entry');
      li.setAttribute('data-id', spend.id);
      var head = node('div', 'entry-head');
      head.appendChild(node('strong', 'entry-amount', money(spend.amountCents)));
      head.appendChild(node('span', 'entry-category', spend.category));
      li.appendChild(head);
      if (spend.note) li.appendChild(node('p', 'entry-note', spend.note));
      var meta = spend.photoId ? 'Receipt attached' : '';
      if (meta) li.appendChild(node('p', 'entry-meta', meta));
      var actions = node('div', 'entry-actions');
      var edit = button('Edit ' + spend.category + ' spend of ' + money(spend.amountCents), 'btn', 'Edit');
      var del = button('Delete ' + spend.category + ' spend of ' + money(spend.amountCents), 'btn danger-button', 'Delete');
      edit.addEventListener('click', function () { startEdit(spend.id); });
      del.addEventListener('click', function () { removeSpend(spend.id, del); });
      actions.appendChild(edit);
      actions.appendChild(del);
      li.appendChild(actions);
      list.appendChild(li);
    });
  }

  function budgetLine(spent, budget, category) {
    var wrap = node('div');
    if (!budget) return wrap;
    var status = L.budgetState(spent, budget);
    var progress = node('progress');
    progress.max = 100;
    progress.value = Math.min(100, status.percent);
    progress.setAttribute('aria-label', category + ' monthly budget used');
    progress.setAttribute('aria-valuetext', status.percent + '%');
    wrap.appendChild(progress);
    var text = '';
    if (status.state === 'over') text = 'Over by ' + money(spent - budget) + ' (' + status.percent + '% of ' + money(budget) + ').';
    else if (status.state === 'near') text = 'Near budget: ' + money(spent) + ' of ' + money(budget) + ' (' + status.percent + '%).';
    else text = money(status.remainingCents) + ' left of ' + money(budget) + '.';
    var p = node('p', 'category-budget ' + status.state, text);
    wrap.appendChild(p);
    return wrap;
  }

  function renderMonthly() {
    var month = L.isMonth(reportMonthInput.value) ? reportMonthInput.value : state.month;
    state.month = month;
    reportMonthInput.value = month;
    var totals = L.monthlyTotals(state.spends, month);
    var comparison = L.compareMonths(state.spends, month);
    $('month-total').textContent = money(totals.totalCents);
    var compare = $('month-compare');
    if (!totals.totalCents && !comparison.previousCents) compare.textContent = 'No spends in this month or last month.';
    else if (!comparison.previousCents) compare.textContent = 'No spending last month. This month: ' + money(totals.totalCents) + '.';
    else if (!comparison.deltaCents) compare.textContent = 'Same as last month: ' + money(totals.totalCents) + '.';
    else compare.textContent = (comparison.deltaCents > 0 ? 'Up ' : 'Down ') + money(Math.abs(comparison.deltaCents)) +
      ' from last month (' + Math.abs(comparison.percent) + '%). Last month: ' + money(comparison.previousCents) + '.';

    var names = totals.categories.map(function (row) { return row.category; });
    Object.keys(state.settings.budgets.byCategory).forEach(function (category) {
      if (names.indexOf(category) < 0) names.push(category);
    });
    var host = $('monthly-categories');
    host.textContent = '';
    names.forEach(function (category) {
      var spent = totals.byCategory[category] || 0;
      var budget = state.settings.budgets.byCategory[category] || 0;
      if (!spent && !budget) return;
      var li = node('li');
      var head = node('div', 'category-head');
      head.appendChild(node('strong', null, category));
      head.appendChild(node('span', null, money(spent)));
      li.appendChild(head);
      if (budget) li.appendChild(budgetLine(spent, budget, category));
      host.appendChild(li);
    });
    $('month-empty').hidden = totals.count > 0;

    var overall = state.settings.budgets.overall;
    var status = L.budgetState(totals.totalCents, overall);
    var overallText = $('overall-budget-status');
    var overallProgress = $('overall-budget-progress');
    overallText.className = 'budget-status' + (status.state === 'near' || status.state === 'over' ? ' ' + status.state : '');
    overallProgress.hidden = !overall;
    if (!overall) {
      overallText.textContent = 'No overall budget set.';
      overallProgress.value = 0;
      overallProgress.removeAttribute('aria-valuetext');
    } else {
      if (status.state === 'over') overallText.textContent = 'Over budget by ' + money(totals.totalCents - overall) + ' (' + status.percent + '% used).';
      else if (status.state === 'near') overallText.textContent = 'Near budget: ' + money(totals.totalCents) + ' of ' + money(overall) + ' (' + status.percent + '%).';
      else overallText.textContent = money(status.remainingCents) + ' left of ' + money(overall) + ' (' + status.percent + '% used).';
      overallProgress.value = Math.min(100, status.percent);
      overallProgress.setAttribute('aria-valuetext', status.percent + '%');
    }
    $('overall-budget').value = overall ? L.centsToDecimal(overall) : '';

    var editor = $('category-budgets');
    editor.textContent = '';
    var budgetCategories = state.settings.categories.slice();
    Object.keys(state.settings.budgets.byCategory).forEach(function (category) {
      if (budgetCategories.indexOf(category) < 0) budgetCategories.push(category);
    });
    budgetCategories.forEach(function (category) {
      var wrap = node('div');
      var label = node('label', null, category + ' monthly budget');
      var input = node('input', 'field');
      input.type = 'text';
      input.inputMode = 'decimal';
      input.autocomplete = 'off';
      input.placeholder = 'No budget';
      input.value = state.settings.budgets.byCategory[category] ? L.centsToDecimal(state.settings.budgets.byCategory[category]) : '';
      input.setAttribute('data-category', category);
      input.setAttribute('aria-label', category + ' monthly budget');
      wrap.appendChild(label);
      wrap.appendChild(input);
      editor.appendChild(wrap);
    });
  }

  function renderGoals() {
    var host = $('goal-list');
    host.textContent = '';
    $('goal-empty').hidden = state.settings.goals.length > 0;
    state.settings.goals.forEach(function (goal) {
      var progress = L.goalProgress(goal);
      var li = node('li');
      var head = node('div', 'goal-head');
      head.appendChild(node('strong', null, goal.name));
      head.appendChild(node('span', null, money(goal.savedCents) + ' / ' + money(goal.targetCents)));
      li.appendChild(head);
      var bar = node('progress');
      bar.max = 100;
      bar.value = progress.percent;
      bar.setAttribute('aria-label', goal.name + ' savings progress');
      bar.setAttribute('aria-valuetext', progress.percent + '% saved');
      li.appendChild(bar);
      li.appendChild(node('p', 'goal-note', progress.complete
        ? 'Goal reached. ' + money(goal.savedCents) + ' saved.'
        : progress.percent + '% saved. ' + money(progress.remainingCents) + ' to go.'));
      var actions = node('div', 'goal-actions');
      var edit = button('Edit savings goal ' + goal.name, 'btn', 'Edit');
      var del = button('Delete savings goal ' + goal.name, 'btn danger-button', 'Delete');
      edit.addEventListener('click', function () { startGoalEdit(goal.id); });
      del.addEventListener('click', function () { removeGoal(goal.id); });
      actions.appendChild(edit);
      actions.appendChild(del);
      li.appendChild(actions);
      host.appendChild(li);
    });
  }

  function renderCustomCategories() {
    var host = $('custom-categories');
    host.textContent = '';
    var custom = state.settings.categories.filter(function (category) {
      return L.DEFAULT_CATEGORIES.indexOf(category) < 0;
    });
    $('category-empty').hidden = custom.length > 0;
    custom.forEach(function (category) {
      var li = node('li');
      li.appendChild(node('span', null, category));
      var del = button('Remove category ' + category, 'btn danger-button', 'Remove');
      del.addEventListener('click', function () { removeCategory(category); });
      li.appendChild(del);
      host.appendChild(li);
    });
  }

  function renderAll() {
    fillCategories(categoryInput.value);
    renderDaily();
    renderMonthly();
    renderGoals();
    renderCustomCategories();
  }

  function showPhoto(data) {
    $('photo-preview').src = data;
    $('photo-preview-wrap').hidden = false;
  }

  function clearPhotoPreview() {
    $('photo-preview').removeAttribute('src');
    $('photo-preview-wrap').hidden = true;
  }

  function resetSpendForm() {
    editingId = null;
    draftPhoto = null;
    removePhoto = false;
    spendForm.reset();
    spendDateInput.value = L.todayISO();
    fillCategories(state.settings.categories[0]);
    clearPhotoPreview();
    $('form-h').textContent = 'Add a spend';
    saveSpendButton.textContent = 'Add spend';
    $('cancel-edit').hidden = true;
  }

  function startEdit(id) {
    var spend = state.spends.find(function (item) { return item.id === id; });
    if (!spend) return;
    editingId = id;
    draftPhoto = null;
    removePhoto = false;
    fillCategories(spend.category);
    amountInput.value = L.centsToDecimal(spend.amountCents);
    categoryInput.value = spend.category;
    noteInput.value = spend.note;
    spendDateInput.value = spend.date;
    receiptInput.value = '';
    clearPhotoPreview();
    $('form-h').textContent = 'Edit spend';
    saveSpendButton.textContent = 'Save changes';
    $('cancel-edit').hidden = false;
    if (spend.photoId) {
      readOne('photos', spend.photoId).then(function (photo) {
        if (editingId === id && photo && photo.data) showPhoto(photo.data);
      }).catch(function () { /* the record still says a photo was attached */ });
    }
    amountInput.focus();
  }

  async function removeSpend(id, control) {
    var spend = state.spends.find(function (item) { return item.id === id; });
    if (!spend || !db) return;
    if (!window.confirm('Delete this spend?')) return;
    control.disabled = true;
    try {
      await deleteOne('spends', id);
      if (spend.photoId) {
        try { await deleteOne('photos', spend.photoId); } catch (e) { /* the spend is gone */ }
      }
      state.spends = state.spends.filter(function (item) { return item.id !== id; });
      if (editingId === id) resetSpendForm();
      renderAll();
      announce('Spend deleted.');
    } catch (error) {
      control.disabled = false;
      storageError(error);
    }
  }

  function outputSize(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read that photo')); };
      reader.onload = function () {
        var image = new Image();
        image.onerror = function () { reject(new Error('Could not read that photo. Choose a JPEG, PNG or WebP image.')); };
        image.onload = function () {
          var size = L.outputSize(image.naturalWidth, image.naturalHeight, L.MAX_PHOTO);
          if (!size.w || !size.h) {
            reject(new Error('Could not read that photo'));
            return;
          }
          var canvas = document.createElement('canvas');
          canvas.width = size.w;
          canvas.height = size.h;
          var context = canvas.getContext('2d');
          if (!context) {
            reject(new Error('Could not shrink that photo'));
            return;
          }
          context.drawImage(image, 0, 0, size.w, size.h);
          var data = canvas.toDataURL('image/jpeg', L.JPEG_QUALITY);
          if (!/^data:image\/jpeg;base64,/.test(data)) {
            reject(new Error('Could not shrink that photo'));
            return;
          }
          resolve({ data: data, type: 'image/jpeg', width: size.w, height: size.h });
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function shrinkPhoto(file) {
    if (!file || !/^image\//.test(file.type)) return Promise.reject(new Error('Choose an image file'));
    if (file.size > 25 * 1024 * 1024) return Promise.reject(new Error('That photo is too large. Choose one under 25 MB.'));
    return outputSize(file);
  }

  function readFileText(file) {
    if (file && typeof file.text === 'function') return file.text();
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(reader.error); };
      reader.onload = function () { resolve(String(reader.result || '')); };
      reader.readAsText(file);
    });
  }

  function download(name, content, type) {
    var blob = new Blob([content], { type: type });
    var url = URL.createObjectURL(blob);
    var link = node('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function resetPastePreview() {
    pasteItems = [];
    $('paste-preview').textContent = '';
    $('save-paste').disabled = true;
    $('save-paste').textContent = 'Save pasted spends';
  }

  function resetGoalForm() {
    goalEditingId = null;
    $('goal-form').reset();
    $('save-goal').textContent = 'Add goal';
    $('cancel-goal-edit').hidden = true;
  }

  function startGoalEdit(id) {
    var goal = state.settings.goals.find(function (item) { return item.id === id; });
    if (!goal) return;
    goalEditingId = id;
    $('goal-name').value = goal.name;
    $('goal-target').value = L.centsToDecimal(goal.targetCents);
    $('goal-saved').value = L.centsToDecimal(goal.savedCents);
    $('save-goal').textContent = 'Save goal';
    $('cancel-goal-edit').hidden = false;
    $('goal-name').focus();
  }

  function removeGoal(id) {
    var goal = state.settings.goals.find(function (item) { return item.id === id; });
    if (!goal || !window.confirm('Delete the savings goal "' + goal.name + '"?')) return;
    state.settings.goals = state.settings.goals.filter(function (item) { return item.id !== id; });
    if (goalEditingId === id) resetGoalForm();
    var saved = saveSettings();
    renderAll();
    if (saved) announce('Savings goal deleted.');
  }

  function removeCategory(category) {
    var used = state.spends.some(function (spend) { return spend.category.toLowerCase() === category.toLowerCase(); });
    if (used) {
      announce('This category is used by a spend. Edit those spends first.', true);
      return;
    }
    if (!window.confirm('Remove the category "' + category + '"?')) return;
    state.settings.categories = state.settings.categories.filter(function (item) { return item !== category; });
    delete state.settings.budgets.byCategory[category];
    var saved = saveSettings();
    renderAll();
    if (saved) announce('Category removed.');
  }

  function parseBudget(value) {
    if (!String(value || '').trim() || Number(String(value).replace(/,/g, '')) === 0) return 0;
    return L.parseAmount(value);
  }

  spendForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (saving || !ready) return;
    if (!db) {
      announce('Saved data is unavailable. Check browser storage settings and reload.', true);
      return;
    }
    var cents = L.parseAmount(amountInput.value);
    if (cents === null) {
      announce('Enter an amount greater than zero, with at most two decimal places.', true);
      amountInput.focus();
      return;
    }
    if (!L.isDate(spendDateInput.value)) {
      announce('Choose a real date.', true);
      spendDateInput.focus();
      return;
    }
    var category = L.cleanText(categoryInput.value, 30);
    if (!category) {
      announce('Choose a category.', true);
      return;
    }
    var existing = editingId ? state.spends.find(function (item) { return item.id === editingId; }) : null;
    if (editingId && !existing) {
      announce('That spend is no longer here.', true);
      resetSpendForm();
      return;
    }
    saving = true;
    saveSpendButton.disabled = true;
    var newPhotoId = null;
    try {
      if (photoTask) await photoTask;
      if (draftPhoto) {
        newPhotoId = newId('photo');
        var photo = L.normalizePhoto({
          id: newPhotoId,
          data: draftPhoto.data,
          type: draftPhoto.type,
          width: draftPhoto.width,
          height: draftPhoto.height,
          createdAt: Date.now()
        });
        if (!photo) throw new Error('Could not save that photo');
        await putOne('photos', photo);
      }
      var now = Date.now();
      var photoId = draftPhoto ? newPhotoId : (removePhoto ? null : (existing ? existing.photoId : null));
      var spend = {
        id: existing ? existing.id : newId('spend'),
        amountCents: cents,
        category: category,
        note: L.cleanText(noteInput.value, 200),
        date: spendDateInput.value,
        photoId: photoId || null,
        createdAt: existing ? existing.createdAt : now,
        updatedAt: now
      };
      await putOne('spends', spend);
      if (existing && existing.photoId && existing.photoId !== photoId) {
        try { await deleteOne('photos', existing.photoId); } catch (e) { /* old photo can remain */ }
      }
      if (existing) {
        state.spends = state.spends.map(function (item) { return item.id === spend.id ? spend : item; });
      } else {
        state.spends.push(spend);
      }
      state.viewDate = spend.date;
      viewDateInput.value = spend.date;
      state.month = spend.date.slice(0, 7);
      reportMonthInput.value = state.month;
      resetSpendForm();
      renderAll();
      announce(existing ? 'Spend updated.' : 'Spend added.');
    } catch (error) {
      if (newPhotoId) {
        try { await deleteOne('photos', newPhotoId); } catch (e) { /* nothing else to do */ }
      }
      storageError(error);
    } finally {
      saving = false;
      saveSpendButton.disabled = false;
    }
  });

  $('cancel-edit').addEventListener('click', function () {
    resetSpendForm();
    announce('Edit cancelled.');
  });

  receiptInput.addEventListener('change', function () {
    var file = receiptInput.files && receiptInput.files[0];
    if (!file) return;
    draftPhoto = null;
    removePhoto = true;
    saveSpendButton.disabled = true;
    announce('Shrinking photo…');
    photoTask = shrinkPhoto(file).then(function (photo) {
      draftPhoto = photo;
      showPhoto(photo.data);
      announce('Photo ready. Save the spend to keep it.');
    }).catch(function (error) {
      draftPhoto = null;
      removePhoto = false;
      receiptInput.value = '';
      clearPhotoPreview();
      announce(error.message || 'Could not read that photo.', true);
    }).then(function () {
      photoTask = null;
      saveSpendButton.disabled = false;
    });
  });

  $('remove-photo').addEventListener('click', function () {
    draftPhoto = null;
    removePhoto = true;
    receiptInput.value = '';
    clearPhotoPreview();
    announce('Photo removed. Save the spend to keep this change.');
  });

  viewDateInput.addEventListener('change', renderDaily);
  $('today-button').addEventListener('click', function () {
    viewDateInput.value = L.todayISO();
    renderDaily();
  });
  reportMonthInput.addEventListener('change', renderMonthly);

  $('currency').addEventListener('change', function (event) {
    state.settings.currency = L.CURRENCIES.indexOf(event.target.value) >= 0 ? event.target.value : 'MYR';
    var saved = saveSettings();
    renderAll();
    if (saved) announce('Currency set to ' + state.settings.currency + '. Amounts were not converted.');
  });

  $('preview-paste').addEventListener('click', function () {
    var result = L.parsePaste($('paste-input').value, L.todayISO());
    pasteItems = result.items;
    var host = $('paste-preview');
    host.textContent = '';
    if (result.items.length) {
      var list = node('ul');
      result.items.forEach(function (item) {
        var li = node('li');
        li.appendChild(node('strong', null, money(item.amountCents)));
        li.appendChild(document.createTextNode(' · ' + item.category + ' · ' + item.note + ' · ' + item.date));
        list.appendChild(li);
      });
      host.appendChild(list);
    }
    if (result.skipped.length) {
      var skipped = node('p', 'skipped', result.skipped.length + (result.skipped.length === 1 ? ' line skipped: ' : ' lines skipped: ') +
        result.skipped.map(function (item) { return 'line ' + item.line + ' "' + item.text.trim() + '"'; }).join('; '));
      host.appendChild(skipped);
    }
    if (!result.items.length && !result.skipped.length) host.appendChild(node('p', 'note', 'Paste at least one line first.'));
    $('save-paste').disabled = !result.items.length;
    $('save-paste').textContent = result.items.length ? 'Save ' + result.items.length + (result.items.length === 1 ? ' spend' : ' spends') : 'Save pasted spends';
  });

  $('paste-input').addEventListener('input', resetPastePreview);

  $('save-paste').addEventListener('click', async function () {
    if (!pasteItems.length || !db || saving) return;
    saving = true;
    $('save-paste').disabled = true;
    var now = Date.now();
    var records = pasteItems.map(function (item, index) {
      return {
        id: newId('spend'),
        amountCents: item.amountCents,
        category: item.category,
        note: item.note,
        date: item.date,
        photoId: null,
        createdAt: now + index,
        updatedAt: now + index
      };
    });
    try {
      await putMany('spends', records);
      state.spends = state.spends.concat(records);
      $('paste-input').value = '';
      resetPastePreview();
      renderAll();
      announce(records.length + (records.length === 1 ? ' spend' : ' spends') + ' saved.');
    } catch (error) {
      storageError(error);
      $('save-paste').disabled = false;
    } finally {
      saving = false;
    }
  });

  $('budget-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var overall = parseBudget($('overall-budget').value);
    if (overall === null) {
      announce('Enter a valid overall budget, or leave it blank.', true);
      return;
    }
    var byCategory = {};
    var inputs = $('category-budgets').querySelectorAll('input[data-category]');
    for (var i = 0; i < inputs.length; i++) {
      var cents = parseBudget(inputs[i].value);
      if (cents === null) {
        announce('Enter a valid budget for ' + inputs[i].getAttribute('data-category') + ', or leave it blank.', true);
        inputs[i].focus();
        return;
      }
      if (cents > 0) byCategory[inputs[i].getAttribute('data-category')] = cents;
    }
    state.settings.budgets = { overall: overall, byCategory: byCategory };
    var saved = saveSettings();
    renderAll();
    if (saved) announce('Budgets saved.');
  });

  $('goal-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var name = L.cleanText($('goal-name').value, 60);
    var target = L.parseAmount($('goal-target').value);
    var savedText = $('goal-saved').value;
    var saved = 0;
    if (String(savedText || '').trim() && Number(String(savedText).replace(/,/g, '')) !== 0) saved = L.parseAmount(savedText);
    if (!name) {
      announce('Name this savings goal.', true);
      return;
    }
    if (target === null) {
      announce('Enter a target greater than zero.', true);
      $('goal-target').focus();
      return;
    }
    if (saved === null) {
      announce('Enter a valid saved amount, or leave it blank.', true);
      $('goal-saved').focus();
      return;
    }
    if (goalEditingId) {
      state.settings.goals = state.settings.goals.map(function (goal) {
        return goal.id === goalEditingId ? { id: goal.id, name: name, targetCents: target, savedCents: saved } : goal;
      });
    } else {
      state.settings.goals.push({ id: newId('goal'), name: name, targetCents: target, savedCents: saved });
    }
    var wasEditing = !!goalEditingId;
    resetGoalForm();
    var saved = saveSettings();
    renderAll();
    if (saved) announce(wasEditing ? 'Savings goal updated.' : 'Savings goal added.');
  });

  $('cancel-goal-edit').addEventListener('click', function () {
    resetGoalForm();
    announce('Goal edit cancelled.');
  });

  $('category-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var input = $('new-category');
    var category = L.cleanText(input.value, 30);
    if (!category) return;
    var duplicate = state.settings.categories.some(function (item) { return item.toLowerCase() === category.toLowerCase(); });
    if (duplicate) {
      announce('That category is already here.', true);
      return;
    }
    state.settings.categories.push(category);
    input.value = '';
    var saved = saveSettings();
    renderAll();
    if (saved) announce('Category added.');
  });

  $('export-json').addEventListener('click', async function () {
    if (!db) {
      announce('Saved data is unavailable, so there is nothing to export.', true);
      return;
    }
    try {
      var photos = await readAll('photos');
      var json = L.exportJSON(state.settings, state.spends, photos, new Date().toISOString());
      download('spend-tracker-' + L.todayISO() + '.json', json, 'application/json');
      announce('JSON backup exported.');
    } catch (error) {
      storageError(error);
    }
  });

  $('export-csv').addEventListener('click', function () {
    download('spend-tracker-' + L.todayISO() + '.csv', L.exportCSV(state.spends, state.settings.currency), 'text/csv;charset=utf-8');
    announce('Spends CSV exported.');
  });

  $('import-json').addEventListener('change', async function (event) {
    var file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file || !db) return;
    if (file.size > 20 * 1024 * 1024) {
      announce('That backup is too large to import.', true);
      return;
    }
    try {
      var parsed = L.parseImport(await readFileText(file));
      if (!parsed.ok) {
        announce(parsed.error, true);
        return;
      }
      if (!window.confirm('Replace all spends and settings with this backup?')) {
        announce('Import cancelled.');
        return;
      }
      await replaceAll(parsed.data.spends, parsed.data.photos);
      state.spends = parsed.data.spends;
      state.settings = parsed.data.settings;
      var saved = saveSettings();
      $('currency').value = state.settings.currency;
      resetSpendForm();
      resetPastePreview();
      resetGoalForm();
      renderAll();
      if (saved) announce('Backup imported.' + (parsed.skipped ? ' ' + parsed.skipped + ' unreadable record(s) skipped.' : ''));
    } catch (error) {
      storageError(error);
    }
  });

  $('delete-all').addEventListener('click', async function () {
    if (!db) return;
    if (!window.confirm('Delete all Spend Tracker data? This cannot be undone.')) return;
    try {
      await clearDatabase();
      try { localStorage.removeItem(L.KEY); } catch (e) { /* database is already clear */ }
      state.spends = [];
      state.settings = L.normalizeSettings(null);
      $('currency').value = 'MYR';
      resetSpendForm();
      resetPastePreview();
      resetGoalForm();
      renderAll();
      announce('All Spend Tracker data deleted.');
    } catch (error) {
      storageError(error);
    }
  });

  document.addEventListener('ca:exit', saveSettings);
  window.addEventListener('pagehide', saveSettings);

  async function init() {
    L.CURRENCIES.forEach(function (currency) {
      var option = node('option', null, currency);
      option.value = currency;
      $('currency').appendChild(option);
    });
    state.settings = loadSettings();
    $('currency').value = state.settings.currency;
    viewDateInput.value = state.viewDate;
    reportMonthInput.value = state.month;
    resetSpendForm();
    renderAll();
    saveSpendButton.disabled = true;
    try {
      db = await openDatabase();
      var raw = await readAll('spends');
      state.spends = L.normalizeSpends(raw);
      ready = true;
      if (raw.length !== state.spends.length) announce('Some unreadable saved spends were skipped.', true);
      else announce('Saved spends are ready.');
    } catch (error) {
      ready = true;
      announce('Saved data is unavailable. Check browser storage settings and reload.', true);
    }
    saveSpendButton.disabled = false;
    renderAll();
  }

  init();
})();