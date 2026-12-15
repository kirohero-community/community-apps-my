// Caffeinated Kiro UI: entries and photos live in IndexedDB; localStorage
// keeps only the small filter setting (ca.caffeinated-kiro.v1).
(function () {
  'use strict';
  var L = window.AppLogic;
  var KEY = L.KEY;
  var form = document.getElementById('entry-form');
  var typeInput = document.getElementById('f-type');
  var beanInput = document.getElementById('f-bean');
  var cafeInput = document.getElementById('f-cafe');
  var dateInput = document.getElementById('f-date');
  var photoInput = document.getElementById('f-photo');
  var cropPanel = document.getElementById('crop-panel');
  var cropStage = document.getElementById('crop-stage');
  var cropCanvas = document.getElementById('crop-canvas');
  var cropBox = document.getElementById('crop-box');
  var previewWrap = document.getElementById('photo-preview');
  var previewImg = document.getElementById('preview-img');
  var statusEl = document.getElementById('form-status');
  var saveBtn = document.getElementById('save-entry');
  var cancelEditBtn = document.getElementById('cancel-edit');
  var addTitle = document.getElementById('add-title');
  var listEl = document.getElementById('history-list');
  var emptyEl = document.getElementById('history-empty');
  var countEl = document.getElementById('entry-count');
  var dayFilter = document.getElementById('filter-day');
  var cafeFilter = document.getElementById('filter-cafe');
  var typeFilter = document.getElementById('filter-type');

  var db = null;
  var entries = [];
  var photoUrls = Object.create(null);
  var editingId = null;
  var currentPhotoId = null;
  var removedPhotoId = null;
  var pendingPhoto = null;
  var cropImage = null;
  var cropRect = null;
  var dragStart = null;
  var previewUrl = null;
  var previewOwned = false;
  var settings = loadSettings();

  var CUP_ART = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 24h36v14c0 10-8 18-18 18S12 48 12 38V24Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M48 29h4a8 8 0 0 1 0 16h-5M22 18c-4-6 4-7 0-12M36 18c-4-6 4-7 0-12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function cleanSetting(value, max) {
    return typeof value === 'string' ? value.trim().slice(0, max) : '';
  }

  function loadSettings() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY));
      var f = raw && raw.filters && typeof raw.filters === 'object' ? raw.filters : {};
      return {
        filters: {
          day: L.isDate(f.day) ? f.day : '',
          cafe: cleanSetting(f.cafe, 80),
          type: cleanSetting(f.type, 60)
        }
      };
    } catch (e) {
      return { filters: { day: '', cafe: '', type: '' } };
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        filters: { day: dayFilter.value, cafe: cafeFilter.value, type: typeFilter.value }
      }));
    } catch (e) { /* small settings only: the entries still save in IndexedDB */ }
  }

  function setStatus(message, kind) {
    statusEl.textContent = message || '';
    statusEl.className = 'status' + (kind ? ' ' + kind : '');
  }

  function openDB() {
    return new Promise(function (resolve, reject) {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB is unavailable'));
        return;
      }
      var req = indexedDB.open(L.DB_NAME, 1);
      req.onupgradeneeded = function () {
        var database = req.result;
        if (!database.objectStoreNames.contains('entries')) database.createObjectStore('entries', { keyPath: 'id' });
        if (!database.objectStoreNames.contains('photos')) database.createObjectStore('photos', { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
      req.onblocked = function () { reject(new Error('IndexedDB is blocked')); };
    });
  }

  function readAll(store) {
    return new Promise(function (resolve, reject) {
      var req = db.transaction(store, 'readonly').objectStore(store).getAll();
      req.onsuccess = function () { resolve(Array.isArray(req.result) ? req.result : []); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function saveRecord(entry, photoBlob, removePhotoIds) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(['entries', 'photos'], 'readwrite');
      tx.objectStore('entries').put(entry);
      if (photoBlob && entry.photo) tx.objectStore('photos').put({ id: entry.photo, blob: photoBlob });
      (removePhotoIds || []).forEach(function (id) {
        if (id && id !== entry.photo) tx.objectStore('photos').delete(id);
      });
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error); };
      tx.onabort = function () { reject(tx.error || new Error('Save aborted')); };
    });
  }

  function deleteRecord(entry) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(['entries', 'photos'], 'readwrite');
      tx.objectStore('entries').delete(entry.id);
      if (entry.photo) tx.objectStore('photos').delete(entry.photo);
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error); };
      tx.onabort = function () { reject(tx.error || new Error('Delete aborted')); };
    });
  }

  function currentScore(name) {
    var checked = form.querySelector('input[name="' + name + '"]:checked');
    return checked ? Number(checked.value) : 0;
  }

  function paintStars(name, value) {
    Array.prototype.forEach.call(form.querySelectorAll('input[name="' + name + '"]'), function (input) {
      var label = form.querySelector('label[for="' + input.id + '"]');
      if (label) label.setAttribute('data-on', String(Number(input.value) <= value));
    });
  }

  function fillDataList(id, values) {
    var list = document.getElementById(id);
    list.textContent = '';
    values.forEach(function (value) {
      var option = document.createElement('option');
      option.value = value;
      list.appendChild(option);
    });
  }

  function renderSuggestions() {
    fillDataList('type-list', L.typeSuggestions(entries));
    fillDataList('bean-list', L.uniqueValues(entries, 'bean'));
    fillDataList('cafe-list', L.uniqueValues(entries, 'cafe'));
  }

  function setOptions(select, values, allLabel) {
    var current = select.value;
    select.textContent = '';
    var all = el('option', null, allLabel);
    all.value = '';
    select.appendChild(all);
    values.forEach(function (value) {
      var option = el('option', null, value);
      option.value = value;
      select.appendChild(option);
    });
    select.value = values.indexOf(current) >= 0 ? current : '';
  }

  function renderFilterOptions() {
    setOptions(cafeFilter, L.uniqueValues(entries, 'cafe'), 'All cafes');
    setOptions(typeFilter, L.uniqueValues(entries, 'type'), 'All types');
  }

  function clearPreview() {
    if (previewUrl && previewOwned) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    previewOwned = false;
    previewImg.removeAttribute('src');
    previewWrap.hidden = true;
  }

  function showPreview(url, owned) {
    clearPreview();
    previewUrl = url;
    previewOwned = !!owned;
    previewImg.src = url;
    previewWrap.hidden = false;
  }

  function hideCrop() {
    cropPanel.hidden = true;
    cropBox.hidden = true;
    cropImage = null;
    cropRect = null;
    dragStart = null;
  }

  function resetForm() {
    form.reset();
    dateInput.value = L.todayISO();
    editingId = null;
    currentPhotoId = null;
    removedPhotoId = null;
    pendingPhoto = null;
    hideCrop();
    clearPreview();
    paintStars('liked', 0);
    paintStars('back', 0);
    saveBtn.textContent = 'Save coffee';
    saveBtn.disabled = false;
    cancelEditBtn.hidden = true;
    addTitle.textContent = 'Log a coffee';
  }

  function startEdit(id) {
    var entry = null;
    for (var i = 0; i < entries.length; i++) if (entries[i].id === id) entry = entries[i];
    if (!entry) return;
    editingId = id;
    currentPhotoId = entry.photo;
    removedPhotoId = null;
    pendingPhoto = null;
    hideCrop();
    typeInput.value = entry.type;
    beanInput.value = entry.bean;
    cafeInput.value = entry.cafe;
    dateInput.value = entry.date;
    var liked = form.querySelector('input[name="liked"][value="' + entry.liked + '"]');
    var back = form.querySelector('input[name="back"][value="' + entry.back + '"]');
    if (liked) liked.checked = true;
    if (back) back.checked = true;
    paintStars('liked', entry.liked);
    paintStars('back', entry.back);
    if (entry.photo && photoUrls[entry.photo]) showPreview(photoUrls[entry.photo], false);
    else clearPreview();
    saveBtn.textContent = 'Save changes';
    saveBtn.disabled = false;
    cancelEditBtn.hidden = false;
    addTitle.textContent = 'Edit coffee';
    setStatus('Editing ' + entry.type + '.');
    if (form.scrollIntoView) form.scrollIntoView({ block: 'start' });
    typeInput.focus({ preventScroll: true });
  }

  function entryNode(entry) {
    var item = el('li', 'entry');
    item.setAttribute('data-id', entry.id);
    if (entry.photo && photoUrls[entry.photo]) {
      var img = el('img', 'entry-photo');
      img.src = photoUrls[entry.photo];
      img.alt = 'Coffee photo: ' + entry.type;
      img.loading = 'lazy';
      item.appendChild(img);
    } else {
      var art = el('div', 'entry-art');
      art.setAttribute('aria-hidden', 'true');
      art.innerHTML = CUP_ART;
      item.appendChild(art);
    }
    var body = el('div', 'entry-body');
    body.appendChild(el('h3', null, entry.type));
    var bits = [L.prettyDate(entry.date), entry.cafe, entry.bean].filter(Boolean);
    body.appendChild(el('p', 'meta', bits.join(' · ')));
    var scores = el('div', 'score-line');
    [
      { label: 'Liked it', value: entry.liked },
      { label: 'Would go back', value: entry.back }
    ].forEach(function (score) {
      var wrap = el('span');
      wrap.appendChild(document.createTextNode(score.label + ' '));
      var stars = el('span', 'stars-display', L.stars(score.value));
      stars.setAttribute('role', 'img');
      stars.setAttribute('aria-label', score.label + ': ' + score.value + ' out of 5');
      wrap.appendChild(stars);
      scores.appendChild(wrap);
    });
    body.appendChild(scores);
    item.appendChild(body);

    var actions = el('div', 'entry-actions');
    var edit = el('button', 'btn', 'Edit');
    edit.type = 'button';
    edit.setAttribute('data-action', 'edit');
    edit.setAttribute('data-id', entry.id);
    edit.setAttribute('aria-label', 'Edit ' + entry.type);
    var del = el('button', 'btn danger-btn', 'Delete');
    del.type = 'button';
    del.setAttribute('data-action', 'delete');
    del.setAttribute('data-id', entry.id);
    del.setAttribute('aria-label', 'Delete ' + entry.type);
    actions.appendChild(edit);
    actions.appendChild(del);
    item.appendChild(actions);
    return item;
  }

  function render() {
    renderFilterOptions();
    var filtered = L.filterEntries(entries, {
      day: dayFilter.value,
      cafe: cafeFilter.value,
      type: typeFilter.value
    });
    listEl.textContent = '';
    filtered.forEach(function (entry) { listEl.appendChild(entryNode(entry)); });
    if (!entries.length) {
      emptyEl.textContent = 'No coffee logged yet. Add your first cup above.';
      emptyEl.hidden = false;
    } else if (!filtered.length) {
      emptyEl.textContent = 'No coffee matches these filters.';
      emptyEl.hidden = false;
    } else {
      emptyEl.hidden = true;
    }
    countEl.textContent = !entries.length
      ? 'No coffee yet'
      : filtered.length === entries.length
        ? entries.length + (entries.length === 1 ? ' entry' : ' entries')
        : filtered.length + ' of ' + entries.length + ' entries';
    renderSuggestions();
  }

  function canvasPoint(event) {
    var rect = cropCanvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * cropCanvas.width / rect.width,
      y: (event.clientY - rect.top) * cropCanvas.height / rect.height
    };
  }

  function drawCropBox() {
    if (!cropRect || cropPanel.hidden) return;
    var scale = cropCanvas.clientWidth / cropCanvas.width;
    cropBox.hidden = false;
    cropBox.style.left = (cropRect.x * scale) + 'px';
    cropBox.style.top = (cropRect.y * scale) + 'px';
    cropBox.style.width = (cropRect.w * scale) + 'px';
    cropBox.style.height = (cropRect.h * scale) + 'px';
  }

  function fullCrop() {
    if (!cropImage) return;
    cropRect = { x: 0, y: 0, w: cropCanvas.width, h: cropCanvas.height };
    drawCropBox();
  }

  function showCrop(image) {
    cropImage = image;
    cropPanel.hidden = false;
    var stageWidth = cropStage.clientWidth || 320;
    var width = Math.max(1, Math.round(Math.min(stageWidth, 640, image.naturalWidth)));
    var scale = width / image.naturalWidth;
    cropCanvas.width = width;
    cropCanvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    var ctx = cropCanvas.getContext('2d');
    ctx.drawImage(image, 0, 0, cropCanvas.width, cropCanvas.height);
    fullCrop();
  }

  function useCrop() {
    if (!cropImage || !cropRect) return;
    if (cropRect.w < 3 || cropRect.h < 3) {
      setStatus('Drag a bigger box around the coffee.', 'error');
      return;
    }
    var source = L.sourceRect(cropRect, cropCanvas.width, cropCanvas.height, cropImage.naturalWidth, cropImage.naturalHeight);
    if (!source) {
      setStatus('Could not read that crop. Try the whole photo.', 'error');
      return;
    }
    var size = L.outputSize(source.w, source.h, L.MAX_PHOTO);
    var out = document.createElement('canvas');
    out.width = size.w;
    out.height = size.h;
    out.getContext('2d').drawImage(cropImage, source.x, source.y, source.w, source.h, 0, 0, size.w, size.h);
    setStatus('Preparing photo…');
    out.toBlob(function (blob) {
      if (!blob) {
        setStatus('Could not prepare that photo. Try another one.', 'error');
        return;
      }
      pendingPhoto = { id: L.makeId('photo'), blob: blob };
      showPreview(URL.createObjectURL(blob), true);
      hideCrop();
      photoInput.value = '';
      setStatus('Photo cropped. Save the coffee to keep it.', 'ok');
    }, 'image/jpeg', L.JPEG_QUALITY);
  }

  photoInput.addEventListener('change', function () {
    var file = photoInput.files && photoInput.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      setStatus('Choose an image file for the photo.', 'error');
      photoInput.value = '';
      return;
    }
    var url = URL.createObjectURL(file);
    var image = new Image();
    image.onload = function () {
      URL.revokeObjectURL(url);
      showCrop(image);
      setStatus('Drag a box around the coffee, then choose Use crop.');
    };
    image.onerror = function () {
      URL.revokeObjectURL(url);
      setStatus('Could not open that image. Try another one.', 'error');
      photoInput.value = '';
    };
    image.src = url;
  });

  cropStage.addEventListener('pointerdown', function (event) {
    if (!cropImage || cropPanel.hidden) return;
    event.preventDefault();
    dragStart = canvasPoint(event);
    cropRect = { x: dragStart.x, y: dragStart.y, w: 0, h: 0 };
    drawCropBox();
    try { cropStage.setPointerCapture(event.pointerId); } catch (e) { /* mouse still works */ }
  });
  cropStage.addEventListener('pointermove', function (event) {
    if (!dragStart || !cropImage) return;
    event.preventDefault();
    cropRect = L.dragRect(dragStart, canvasPoint(event), cropCanvas.width, cropCanvas.height);
    drawCropBox();
  });
  function endDrag(event) {
    if (!dragStart) return;
    dragStart = null;
    if (event && event.pointerId !== undefined) {
      try { cropStage.releasePointerCapture(event.pointerId); } catch (e) { /* already released */ }
    }
    if (cropRect && (cropRect.w < 3 || cropRect.h < 3)) fullCrop();
  }
  cropStage.addEventListener('pointerup', endDrag);
  cropStage.addEventListener('pointercancel', endDrag);
  window.addEventListener('resize', drawCropBox);

  document.getElementById('crop-use').addEventListener('click', useCrop);
  document.getElementById('crop-whole').addEventListener('click', function () {
    fullCrop();
    setStatus('Whole photo selected. Choose Use crop to keep it.');
  });
  document.getElementById('crop-cancel').addEventListener('click', function () {
    hideCrop();
    photoInput.value = '';
    setStatus('Photo choice cancelled.');
  });
  document.getElementById('photo-remove').addEventListener('click', function () {
    if (currentPhotoId) {
      removedPhotoId = currentPhotoId;
      currentPhotoId = null;
    }
    pendingPhoto = null;
    clearPreview();
    photoInput.value = '';
    setStatus('Photo removed. Save the coffee to keep the change.');
  });

  ['liked', 'back'].forEach(function (name) {
    form.addEventListener('change', function (event) {
      if (event.target && event.target.name === name) paintStars(name, Number(event.target.value));
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var existing = null;
    for (var i = 0; i < entries.length; i++) if (entries[i].id === editingId) existing = entries[i];
    var result = L.validateEntry({
      type: typeInput.value,
      bean: beanInput.value,
      cafe: cafeInput.value,
      date: dateInput.value,
      liked: currentScore('liked'),
      back: currentScore('back')
    });
    if (!result.ok) {
      var order = ['type', 'date', 'liked', 'back'];
      var first = order.filter(function (key) { return result.errors[key]; })[0];
      setStatus(result.errors[first], 'error');
      var focusTo = first === 'type' ? typeInput : first === 'date' ? dateInput : document.getElementById(first + '-1');
      if (focusTo) focusTo.focus();
      return;
    }
    var entry = {
      id: existing ? existing.id : L.makeId('ck'),
      type: result.value.type,
      bean: result.value.bean,
      cafe: result.value.cafe,
      date: result.value.date,
      liked: result.value.liked,
      back: result.value.back,
      photo: pendingPhoto ? pendingPhoto.id : currentPhotoId,
      createdAt: existing ? existing.createdAt : Date.now()
    };
    var removeIds = [];
    if (removedPhotoId) removeIds.push(removedPhotoId);
    if (pendingPhoto && currentPhotoId && currentPhotoId !== pendingPhoto.id) removeIds.push(currentPhotoId);
    if (!entry.photo && currentPhotoId) removeIds.push(currentPhotoId);

    saveBtn.disabled = true;
    setStatus('Saving…');
    if (!db) {
      setStatus(L.storageMessage(new Error('IndexedDB is unavailable')), 'error');
      saveBtn.disabled = false;
      return;
    }
    saveRecord(entry, pendingPhoto ? pendingPhoto.blob : null, removeIds).then(function () {
      removeIds.forEach(function (id) {
        if (photoUrls[id]) {
          URL.revokeObjectURL(photoUrls[id]);
          delete photoUrls[id];
        }
      });
      if (pendingPhoto) photoUrls[pendingPhoto.id] = URL.createObjectURL(pendingPhoto.blob);
      var replaced = false;
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].id === entry.id) { entries[i] = entry; replaced = true; break; }
      }
      if (!replaced) entries.push(entry);
      entries = L.sortEntries(entries);
      var message = 'Saved ' + entry.type + '.';
      saveSettings();
      resetForm();
      render();
      setStatus(message, 'ok');
    }, function (error) {
      setStatus(L.storageMessage(error), 'error');
      saveBtn.disabled = false;
    });
  });

  cancelEditBtn.addEventListener('click', function () {
    resetForm();
    setStatus('Edit cancelled.');
  });

  listEl.addEventListener('click', function (event) {
    var button = event.target && event.target.closest ? event.target.closest('button[data-action]') : null;
    if (!button) return;
    var id = button.getAttribute('data-id');
    if (button.getAttribute('data-action') === 'edit') {
      startEdit(id);
      return;
    }
    var entry = null;
    for (var i = 0; i < entries.length; i++) if (entries[i].id === id) entry = entries[i];
    if (!entry) return;
    if (!window.confirm('Delete this coffee entry? This cannot be undone.')) return;
    if (!db) {
      setStatus(L.storageMessage(new Error('IndexedDB is unavailable')), 'error');
      return;
    }
    deleteRecord(entry).then(function () {
      entries = entries.filter(function (item) { return item.id !== entry.id; });
      if (entry.photo && photoUrls[entry.photo]) {
        URL.revokeObjectURL(photoUrls[entry.photo]);
        delete photoUrls[entry.photo];
      }
      if (editingId === entry.id) resetForm();
      render();
      setStatus('Entry deleted.', 'ok');
    }, function (error) {
      setStatus(L.storageMessage(error), 'error');
    });
  });

  [dayFilter, cafeFilter, typeFilter].forEach(function (control) {
    control.addEventListener('change', function () { saveSettings(); render(); });
  });
  document.getElementById('clear-filters').addEventListener('click', function () {
    dayFilter.value = '';
    cafeFilter.value = '';
    typeFilter.value = '';
    saveSettings();
    render();
  });

  dateInput.value = L.todayISO();
  paintStars('liked', 0);
  paintStars('back', 0);
  render();

  openDB().then(function (database) {
    db = database;
    return Promise.all([readAll('entries'), readAll('photos')]);
  }).then(function (result) {
    entries = L.sortEntries(L.normalizeEntries(result[0]));
    result[1].forEach(function (record) {
      if (!record || typeof record.id !== 'string' || !record.blob) return;
      photoUrls[record.id] = URL.createObjectURL(record.blob);
    });
    dayFilter.value = settings.filters.day;
    cafeFilter.value = settings.filters.cafe;
    typeFilter.value = settings.filters.type;
    render();
  }).catch(function () {
    setStatus('Saved entries could not be opened here. Check browser storage; new saves may not work.', 'error');
  });
})();