// Event Contacts UI. Data stays in IndexedDB; the shared theme owns its small setting.
(function () {
  'use strict';
  var L = window.AppLogic;
  var dbPromise = null;
  var state = { events: [], people: [] };
  var photoRecords = {};
  var photoUrls = {};
  var photoTarget = null;
  var pendingPhotos = {};
  var removedPhotos = {};
  var writeQueue = Promise.resolve();
  var editingEventId = null;
  var editingPersonId = null;

  function $(id) { return document.getElementById(id); }
  function node(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }
  function button(className, label, text) {
    var b = node('button', className, text);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    return b;
  }
  function eventName(id) {
    for (var i = 0; i < state.events.length; i++) if (state.events[i].id === id) return state.events[i].name;
    return 'Unknown event';
  }
  function formatDate(date) {
    try {
      return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' })
        .format(new Date(date + 'T00:00:00Z'));
    } catch (e) { return date; }
  }
  function newId() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
  function announce(text) { $('app-status').textContent = text; }

  function blobToURL(blob) {
    return new Promise(function (resolve) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || '')); };
      reader.onerror = function () { resolve(''); };
      reader.readAsDataURL(blob);
    });
  }

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('IndexedDB is unavailable')); return; }
      var req = window.indexedDB.open(L.DB_NAME, L.DB_VERSION);
      req.onupgradeneeded = function () { L.upgradeDB(req.result); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('Could not open storage')); };
      req.onblocked = function () { reject(new Error('Storage is blocked by another tab')); };
    });
    return dbPromise;
  }

  function readStore(name) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var req = db.transaction(name, 'readonly').objectStore(name).getAll();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function writeData(data) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(['events', 'people'], 'readwrite');
        var eventStore = tx.objectStore('events');
        var peopleStore = tx.objectStore('people');
        eventStore.clear();
        peopleStore.clear();
        data.events.forEach(function (event) { eventStore.put(event); });
        data.people.forEach(function (person) { peopleStore.put(person); });
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
        tx.onabort = function () { reject(tx.error || new Error('Save was cancelled')); };
      });
    });
  }

  function writePhotoChanges(puts, deletes) {
    if (!puts.length && !deletes.length) return Promise.resolve();
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction('photos', 'readwrite');
        var store = tx.objectStore('photos');
        deletes.forEach(function (id) { store.delete(id); });
        puts.forEach(function (record) { store.put(record); });
        tx.oncomplete = function () {
          deletes.forEach(function (id) { delete photoRecords[id]; delete photoUrls[id]; });
          puts.forEach(function (record) { photoRecords[record.id] = record; delete photoUrls[record.id]; });
          resolve();
        };
        tx.onerror = function () { reject(tx.error); };
        tx.onabort = function () { reject(tx.error || new Error('Photo save was cancelled')); };
      });
    });
  }

  function clearPhotos() {
    photoRecords = {};
    photoUrls = {};
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction('photos', 'readwrite');
        tx.objectStore('photos').clear();
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
        tx.onabort = function () { reject(tx.error || new Error('Photo clear was cancelled')); };
      });
    });
  }

  function photoURL(id) {
    if (photoUrls[id]) return Promise.resolve(photoUrls[id]);
    var record = photoRecords[id];
    if (!record || !record.blob) return Promise.resolve('');
    return blobToURL(record.blob).then(function (url) {
      if (url) photoUrls[id] = url;
      return url;
    });
  }

  function shrinkPhoto(file) {
    if (!file || !/^image\//.test(file.type)) return Promise.reject(new Error('Choose an image file.'));
    if (file.size > 25 * 1024 * 1024) return Promise.reject(new Error('That photo is too large. Choose one under 25 MB.'));
    return blobToURL(file).then(function (url) {
      return new Promise(function (resolve, reject) {
        if (!url) { reject(new Error('Could not read that photo.')); return; }
        var image = new Image();
        image.onload = function () {
          var size = L.photoSize(image.naturalWidth, image.naturalHeight, L.MAX_PHOTO_SIDE);
          if (!size.w || !size.h) { reject(new Error('Could not read that photo.')); return; }
          var canvas = document.createElement('canvas');
          canvas.width = size.w;
          canvas.height = size.h;
          var context = canvas.getContext('2d');
          if (!context || !canvas.toBlob) { reject(new Error('Could not shrink that photo.')); return; }
          context.drawImage(image, 0, 0, size.w, size.h);
          canvas.toBlob(function (blob) {
            if (!blob) { reject(new Error('Could not shrink that photo.')); return; }
            resolve({ blob: blob, type: 'image/jpeg', width: size.w, height: size.h });
          }, 'image/jpeg', L.JPEG_QUALITY);
        };
        image.onerror = function () { reject(new Error('Could not open that image. Try another one.')); };
        image.src = url;
      });
    });
  }

  function commit(next, message) {
    state = L.normalizeData(next);
    render();
    var snapshot = { events: state.events.slice(), people: state.people.slice() };
    writeQueue = writeQueue.catch(function () {}).then(function () { return writeData(snapshot); });
    writeQueue.then(function () { announce(message); }, function (error) { announce(L.storageMessage(error)); });
    return writeQueue;
  }

  function contactItem(list, label, value, scheme) {
    if (!value) return;
    var li = node('li');
    li.appendChild(node('span', 'contact-label', label + ': '));
    if (scheme) {
      var a = node('a', null, value);
      a.href = scheme + value;
      li.appendChild(a);
    } else {
      li.appendChild(document.createTextNode(value));
    }
    list.appendChild(li);
  }

  function stateBadge(person, today) {
    var stateName = L.followUpState(person, today);
    if (stateName === 'none') return null;
    return node('span', 'state-badge ' + stateName, L.followUpLabel(stateName));
  }

  function followUpText(person) {
    if (!person.followUpDate) return '';
    return (person.followUpDone ? 'Done' : 'Follow up') + ' ' + formatDate(person.followUpDate);
  }

  function photoStrip(person) {
    var strip = node('div', 'photo-strip');
    strip.setAttribute('aria-label', 'Photos');
    L.PHOTO_KINDS.forEach(function (kind) {
      var id = person.photos ? person.photos[kind] : '';
      if (!id || !photoRecords[id]) return;
      var label = L.photoLabel(kind);
      var item = node('div', 'photo-item');
      var open = button('photo-thumb', 'View ' + label + ' for ' + person.name);
      open.dataset.viewPhoto = id;
      var img = node('img');
      img.alt = label + ' for ' + person.name;
      photoURL(id).then(function (url) { if (url) img.src = url; });
      open.appendChild(img);
      item.appendChild(open);
      var actions = node('div', 'photo-actions');
      var replace = button('btn small', 'Replace ' + label + ' for ' + person.name, 'Replace');
      replace.dataset.replacePhoto = kind;
      replace.dataset.personId = person.id;
      var remove = button('btn small danger-text', 'Remove ' + label + ' for ' + person.name, 'Remove');
      remove.dataset.removePhoto = kind;
      remove.dataset.personId = person.id;
      actions.appendChild(replace);
      actions.appendChild(remove);
      item.appendChild(actions);
      strip.appendChild(item);
    });
    return strip.children.length ? strip : null;
  }

  function personCard(person) {
    var today = L.todayISO();
    var card = node('article', 'person-card');
    card.dataset.personId = person.id;
    var head = node('div', 'card-head');
    head.appendChild(node('h3', null, person.name));
    var badge = stateBadge(person, today);
    if (badge) head.appendChild(badge);
    card.appendChild(head);
    var role = [person.role, person.company].filter(Boolean).join(' · ');
    if (role) card.appendChild(node('p', 'person-role', role));
    card.appendChild(node('p', 'event-ref', eventName(person.eventId)));
    if (person.followUpDate) card.appendChild(node('p', 'follow-date', followUpText(person)));
    if (person.notes) card.appendChild(node('p', 'notes', person.notes));

    var contacts = node('ul', 'contact-list');
    contactItem(contacts, 'Email', person.email, 'mailto:');
    contactItem(contacts, 'Phone', person.phone, 'tel:');
    contactItem(contacts, 'LinkedIn', person.linkedin, '');
    contactItem(contacts, 'Website', person.website, '');
    if (contacts.children.length) card.appendChild(contacts);

    if (person.tags.length) {
      var tags = node('ul', 'tag-list');
      tags.setAttribute('aria-label', 'Tags');
      person.tags.forEach(function (tag) { tags.appendChild(node('li', 'tag', tag)); });
      card.appendChild(tags);
    }

    var photos = photoStrip(person);
    if (photos) card.appendChild(photos);

    var actions = node('div', 'card-actions');
    var edit = button('btn small', 'Edit ' + person.name, 'Edit');
    edit.dataset.editPerson = person.id;
    var del = button('btn small danger-text', 'Delete ' + person.name, 'Delete');
    del.dataset.deletePerson = person.id;
    actions.appendChild(edit);
    actions.appendChild(del);
    if (person.followUpDate) {
      var done = button('btn small', (person.followUpDone ? 'Reopen ' : 'Mark ') + person.name + (person.followUpDone ? '' : ' done'),
        person.followUpDone ? 'Reopen' : 'Mark done');
      done.dataset.toggleDone = person.id;
      actions.appendChild(done);
    }
    card.appendChild(actions);
    return card;
  }

  function followUpCard(person) {
    var today = L.todayISO();
    var stateName = L.followUpState(person, today);
    var card = node('article', 'person-card follow-card');
    card.dataset.personId = person.id;
    var head = node('div', 'card-head');
    head.appendChild(node('h3', null, person.name));
    var badge = stateBadge(person, today);
    if (badge) head.appendChild(badge);
    card.appendChild(head);
    card.appendChild(node('p', 'event-ref', eventName(person.eventId)));
    if (person.followUpDate) card.appendChild(node('p', 'follow-date', formatDate(person.followUpDate)));
    if (stateName === 'overdue') card.appendChild(node('p', 'overdue-note', 'This follow-up is past its date.'));
    var actions = node('div', 'card-actions');
    var edit = button('btn small', 'Edit ' + person.name, 'Edit');
    edit.dataset.editPerson = person.id;
    actions.appendChild(edit);
    if (person.followUpDate) {
      var label = (person.followUpDone ? 'Reopen ' : 'Mark ') + person.name + (person.followUpDone ? '' : ' done');
      var done = button('btn small primary', label, person.followUpDone ? 'Reopen' : 'Mark done');
      done.dataset.toggleDone = person.id;
      actions.appendChild(done);
    }
    card.appendChild(actions);
    return card;
  }

  function renderCounts() {
    var counts = L.countFollowUps(state.people);
    $('pending-count').textContent = String(counts.pending);
    $('overdue-count').textContent = String(counts.overdue);
    $('done-count').textContent = String(counts.done);
  }

  function renderFilterOptions() {
    var eventFilter = $('event-filter');
    var selectedEvent = eventFilter.value;
    eventFilter.textContent = '';
    eventFilter.appendChild(new Option('All events', ''));
    state.events.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || a.name.localeCompare(b.name); })
      .forEach(function (event) { eventFilter.appendChild(new Option(event.name, event.id)); });
    eventFilter.value = state.events.some(function (event) { return event.id === selectedEvent; }) ? selectedEvent : '';

    var tagFilter = $('tag-filter');
    var selectedTag = tagFilter.value;
    var tags = L.collectTags(state.people);
    tagFilter.textContent = '';
    tagFilter.appendChild(new Option('All tags', ''));
    tags.forEach(function (tag) { tagFilter.appendChild(new Option(tag, tag)); });
    tagFilter.value = tags.indexOf(selectedTag) >= 0 ? selectedTag : '';

    var personEvent = $('person-event');
    var selectedPersonEvent = personEvent.value;
    personEvent.textContent = '';
    state.events.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || a.name.localeCompare(b.name); })
      .forEach(function (event) { personEvent.appendChild(new Option(event.name, event.id)); });
    if (state.events.some(function (event) { return event.id === selectedPersonEvent; })) personEvent.value = selectedPersonEvent;
  }

  function renderFollowUps() {
    var filter = $('followup-filter').value;
    var list = state.people.filter(function (person) {
      var s = L.followUpState(person);
      if (filter === 'open') return s === 'pending' || s === 'overdue';
      if (filter === 'all') return true;
      return s === filter;
    });
    var order = { overdue: 0, pending: 1, done: 2, none: 3 };
    list.sort(function (a, b) {
      var sa = L.followUpState(a), sb = L.followUpState(b);
      return order[sa] - order[sb] || (a.followUpDate || '9999').localeCompare(b.followUpDate || '9999') || a.name.localeCompare(b.name);
    });
    var host = $('followup-list');
    host.textContent = '';
    list.forEach(function (person) { host.appendChild(followUpCard(person)); });
    $('followups-empty').hidden = list.length !== 0;
  }

  function renderPeople() {
    var matches = L.searchPeople(state.people, state.events, {
      query: $('people-search').value,
      eventId: $('event-filter').value,
      tag: $('tag-filter').value,
      state: $('people-state-filter').value
    });
    var host = $('people-list');
    host.textContent = '';
    matches.forEach(function (person) { host.appendChild(personCard(person)); });
    $('people-count').textContent = matches.length + (matches.length === 1 ? ' person' : ' people');
    $('people-empty').hidden = matches.length !== 0;
  }

  function renderEvents() {
    var host = $('events-list');
    host.textContent = '';
    var events = state.events.slice().sort(function (a, b) { return b.date.localeCompare(a.date) || a.name.localeCompare(b.name); });
    events.forEach(function (event) {
      var card = node('article', 'event-card');
      card.dataset.eventId = event.id;
      card.appendChild(node('h3', null, event.name));
      var details = [formatDate(event.date), event.organizer, event.venue].filter(Boolean).join(' · ');
      card.appendChild(node('p', 'event-meta', details));
      var people = L.searchPeople(state.people, state.events, { eventId: event.id });
      card.appendChild(node('p', 'event-count', people.length + (people.length === 1 ? ' person' : ' people')));
      var actions = node('div', 'card-actions');
      var add = button('btn small primary', 'Add person to ' + event.name, 'Add person');
      add.dataset.addPersonEvent = event.id;
      var edit = button('btn small', 'Edit event ' + event.name, 'Edit');
      edit.dataset.editEvent = event.id;
      var del = button('btn small danger-text', 'Delete event ' + event.name, 'Delete');
      del.dataset.deleteEvent = event.id;
      actions.appendChild(add);
      actions.appendChild(edit);
      actions.appendChild(del);
      card.appendChild(actions);
      var nested = node('div', 'event-people');
      if (!people.length) nested.appendChild(node('p', 'empty-small', 'No people saved for this event yet.'));
      people.forEach(function (person) { nested.appendChild(personCard(person)); });
      card.appendChild(nested);
      host.appendChild(card);
    });
    $('events-empty').hidden = events.length !== 0;
  }

  function render() {
    renderCounts();
    renderFilterOptions();
    renderFollowUps();
    renderPeople();
    renderEvents();
  }

  function showView(name) {
    ['followups', 'people', 'events', 'data'].forEach(function (view) {
      $('view-' + view).hidden = view !== name;
      $('tab-' + view).setAttribute('aria-selected', String(view === name));
    });
  }

  function showDialog(dialog) {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }
  function closeDialog(dialog) {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  function openEventDialog(event) {
    editingEventId = event ? event.id : null;
    $('event-dialog-title').textContent = event ? 'Edit event' : 'Add event';
    $('event-form').reset();
    if (event) {
      $('event-name').value = event.name;
      $('event-organizer').value = event.organizer;
      $('event-venue').value = event.venue;
      $('event-date').value = event.date;
    }
    showDialog($('event-dialog'));
    $('event-name').focus();
  }

  function openPersonDialog(person, preferredEventId) {
    if (!state.events.length) {
      announce('Add an event before adding a person.');
      showView('events');
      openEventDialog(null);
      return;
    }
    editingPersonId = person ? person.id : null;
    pendingPhotos = {};
    removedPhotos = {};
    $('person-dialog-title').textContent = person ? 'Edit person' : 'Add person';
    $('person-form').reset();
    renderFilterOptions();
    var wanted = person ? person.eventId : (preferredEventId || $('event-filter').value || state.events[0].id);
    $('person-event').value = wanted;
    if (person) {
      $('person-name').value = person.name;
      $('person-role').value = person.role;
      $('person-company').value = person.company;
      $('person-email').value = person.email;
      $('person-phone').value = person.phone;
      $('person-linkedin').value = person.linkedin;
      $('person-website').value = person.website;
      $('person-notes').value = person.notes;
      $('person-tags').value = person.tags.join(', ');
      $('person-followup-date').value = person.followUpDate;
      $('person-follow-up-done').checked = person.followUpDone;
    }
    renderPhotoFields();
    showDialog($('person-dialog'));
    $('person-name').focus();
  }

  function findPerson(id) {
    for (var i = 0; i < state.people.length; i++) if (state.people[i].id === id) return state.people[i];
    return null;
  }
  function findEvent(id) {
    for (var i = 0; i < state.events.length; i++) if (state.events[i].id === id) return state.events[i];
    return null;
  }

  function newPhotoId() { return 'photo-' + newId(); }

  function photoDialogState(kind) {
    if (pendingPhotos[kind]) return pendingPhotos[kind];
    if (removedPhotos[kind]) return null;
    var person = editingPersonId ? findPerson(editingPersonId) : null;
    var id = person && person.photos ? person.photos[kind] : '';
    return id && photoRecords[id] ? { id: id } : null;
  }

  function renderPhotoField(kind) {
    var preview = $('photo-preview-' + kind);
    var remove = $('photo-remove-' + kind);
    var current = photoDialogState(kind);
    if (!current) {
      preview.hidden = true;
      preview.removeAttribute('src');
      remove.hidden = true;
      return;
    }
    remove.hidden = false;
    var ready = current.url ? Promise.resolve(current.url) : (current.blob ? blobToURL(current.blob) : photoURL(current.id));
    ready.then(function (url) {
      if (!url) { preview.hidden = true; return; }
      preview.src = url;
      preview.hidden = false;
    });
  }

  function renderPhotoFields() {
    L.PHOTO_KINDS.forEach(renderPhotoField);
  }

  function openPhotoViewer(photoId) {
    var record = photoRecords[photoId];
    if (!record) return;
    photoURL(photoId).then(function (url) {
      if (!url) { announce('Could not open that photo.'); return; }
      $('photo-viewer-title').textContent = L.photoLabel(record.kind);
      $('photo-viewer-img').src = url;
      $('photo-viewer-img').alt = L.photoLabel(record.kind);
      showDialog($('photo-viewer'));
    });
  }

  function startPhotoPick(personId, kind) {
    photoTarget = { personId: personId, kind: kind };
    var picker = $('photo-picker');
    picker.value = '';
    picker.setAttribute('capture', kind === 'person' ? 'user' : 'environment');
    picker.click();
  }

  function replacePhoto(file) {
    var target = photoTarget;
    photoTarget = null;
    if (!target || !file) return;
    var person = findPerson(target.personId);
    if (!person) return;
    announce('Preparing photo…');
    shrinkPhoto(file).then(function (result) {
      var oldId = person.photos[target.kind];
      var record = {
        id: newPhotoId(), personId: person.id, kind: target.kind, blob: result.blob,
        type: result.type, width: result.width, height: result.height, createdAt: Date.now()
      };
      return writePhotoChanges([record], oldId ? [oldId] : []).then(function () {
        var people = state.people.map(function (item) {
          if (item.id !== person.id) return item;
          var copy = Object.assign({}, item, { photos: Object.assign({}, item.photos) });
          copy.photos[target.kind] = record.id;
          return copy;
        });
        return commit({ events: state.events, people: people }, 'Photo saved.');
      });
    }).catch(function (error) { announce(error.message || 'Could not save that photo.'); });
  }

  function removePhoto(personId, kind) {
    var person = findPerson(personId);
    if (!person) return;
    var id = person.photos[kind];
    if (!id || !window.confirm('Remove this photo? This cannot be undone.')) return;
    writePhotoChanges([], [id]).then(function () {
      var people = state.people.map(function (item) {
        if (item.id !== personId) return item;
        var copy = Object.assign({}, item, { photos: Object.assign({}, item.photos) });
        copy.photos[kind] = '';
        return copy;
      });
      return commit({ events: state.events, people: people }, 'Photo removed.');
    }).catch(function (error) { announce(L.storageMessage(error)); });
  }

  function applyPhotoChanges(person, previous) {
    var puts = [], deletes = [];
    L.PHOTO_KINDS.forEach(function (kind) {
      var oldId = previous ? previous.photos[kind] : '';
      var pending = pendingPhotos[kind];
      if (pending) {
        if (oldId && oldId !== pending.id) deletes.push(oldId);
        person.photos[kind] = pending.id;
        puts.push({
          id: pending.id, personId: person.id, kind: kind, blob: pending.blob,
          type: pending.type || 'image/jpeg', width: pending.width, height: pending.height,
          createdAt: Date.now()
        });
      } else if (removedPhotos[kind] && oldId) {
        deletes.push(oldId);
        person.photos[kind] = '';
      }
    });
    return writePhotoChanges(puts, deletes);
  }

  function toggleDone(id) {
    var person = findPerson(id);
    if (!person) return;
    var now = Date.now();
    var people = state.people.map(function (item) {
      if (item.id !== id) return item;
      var copy = Object.assign({}, item, { followUpDone: !item.followUpDone, updatedAt: now });
      return copy;
    });
    commit({ events: state.events, people: people }, person.followUpDone ? 'Follow-up reopened.' : 'Follow-up marked done.');
  }

  function deletePerson(id) {
    var person = findPerson(id);
    if (!person || !window.confirm('Delete ' + person.name + '? This cannot be undone.')) return;
    var photoIds = L.photoIdsForPeople([person]);
    commit({
      events: state.events,
      people: state.people.filter(function (item) { return item.id !== id; })
    }, 'Person deleted.').then(function () {
      return writePhotoChanges([], photoIds);
    }).catch(function (error) { announce(L.storageMessage(error)); });
  }

  function deleteEvent(id) {
    var event = findEvent(id);
    if (!event || !window.confirm('Delete ' + event.name + ' and its people? This cannot be undone.')) return;
    var removedPeople = state.people.filter(function (item) { return item.eventId === id; });
    var photoIds = L.photoIdsForPeople(removedPeople);
    commit({
      events: state.events.filter(function (item) { return item.id !== id; }),
      people: state.people.filter(function (item) { return item.eventId !== id; })
    }, 'Event and its people deleted.').then(function () {
      return writePhotoChanges([], photoIds);
    }).catch(function (error) { announce(L.storageMessage(error)); });
  }

  function exportData() {
    var data = L.buildExport(state);
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = node('a');
    a.href = url;
    a.download = 'event-contacts-' + L.todayISO() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    announce('Backup exported. Keep the JSON file somewhere safe.');
  }

  function importData(file) {
    if (!file) return;
    file.text().then(function (text) {
      var result = L.parseImport(text);
      if (!result.ok) { announce(result.error); return; }
      return commit(result.data, 'Backup imported. ' + (result.skipped ? result.skipped + ' invalid entries skipped.' : 'All entries restored.')).then(function () {
        return clearPhotos();
      });
    }).catch(function () { announce('Could not read that backup file.'); });
  }

  function deleteAll() {
    if (!window.confirm('Delete all Event Contacts data on this device? This cannot be undone.')) return;
    try { localStorage.removeItem(L.KEY); } catch (e) { /* storage blocked */ }
    commit({ events: [], people: [] }, 'All Event Contacts data deleted.').then(function () {
      return clearPhotos();
    }).catch(function (error) { announce(L.storageMessage(error)); });
  }

  $('event-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var existing = editingEventId ? findEvent(editingEventId) : null;
    var now = Date.now();
    var item = L.normalizeEvent({
      id: existing ? existing.id : newId(),
      name: $('event-name').value,
      organizer: $('event-organizer').value,
      venue: $('event-venue').value,
      date: $('event-date').value,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now
    });
    if (!item) { announce('Add an event name and a valid date.'); return; }
    var events = state.events.filter(function (e) { return e.id !== item.id; }).concat([item]);
    closeDialog($('event-dialog'));
    commit({ events: events, people: state.people }, existing ? 'Event updated.' : 'Event saved.');
  });

  $('person-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var existing = editingPersonId ? findPerson(editingPersonId) : null;
    var now = Date.now();
    var person = L.normalizePerson({
      id: existing ? existing.id : newId(),
      eventId: $('person-event').value,
      name: $('person-name').value,
      role: $('person-role').value,
      company: $('person-company').value,
      email: $('person-email').value,
      phone: $('person-phone').value,
      linkedin: $('person-linkedin').value,
      website: $('person-website').value,
      notes: $('person-notes').value,
      tags: $('person-tags').value,
      followUpDate: $('person-followup-date').value,
      followUpDone: $('person-follow-up-done').checked,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now
    });
    if (!person) { announce('Add a name and choose an event.'); return; }
    closeDialog($('person-dialog'));
    applyPhotoChanges(person, existing).then(function () {
      var people = state.people.filter(function (p) { return p.id !== person.id; }).concat([person]);
      return commit({ events: state.events, people: people }, existing ? 'Person updated.' : 'Person saved.');
    }).catch(function (error) { announce(L.storageMessage(error)); });
  });

  document.addEventListener('click', function (event) {
    var t = event.target.closest('button');
    if (!t) return;
    if (t.dataset.view) showView(t.dataset.view);
    if (t.id === 'add-event') openEventDialog(null);
    if (t.id === 'add-person' || t.id === 'add-person-followups') openPersonDialog(null, $('event-filter').value);
    if (t.id === 'cancel-event') closeDialog($('event-dialog'));
    if (t.id === 'cancel-person') closeDialog($('person-dialog'));
    if (t.id === 'export-json') exportData();
    if (t.id === 'delete-all') deleteAll();
    if (t.id === 'close-photo-viewer') closeDialog($('photo-viewer'));
    if (t.dataset.addPersonEvent) openPersonDialog(null, t.dataset.addPersonEvent);
    if (t.dataset.editEvent) openEventDialog(findEvent(t.dataset.editEvent));
    if (t.dataset.deleteEvent) deleteEvent(t.dataset.deleteEvent);
    if (t.dataset.editPerson) openPersonDialog(findPerson(t.dataset.editPerson));
    if (t.dataset.deletePerson) deletePerson(t.dataset.deletePerson);
    if (t.dataset.toggleDone) toggleDone(t.dataset.toggleDone);
    if (t.dataset.viewPhoto) openPhotoViewer(t.dataset.viewPhoto);
    if (t.dataset.replacePhoto) startPhotoPick(t.dataset.personId, t.dataset.replacePhoto);
    if (t.dataset.removePhoto) removePhoto(t.dataset.personId, t.dataset.removePhoto);
    if (t.dataset.dialogRemovePhoto) {
      var removeKind = t.dataset.dialogRemovePhoto;
      delete pendingPhotos[removeKind];
      removedPhotos[removeKind] = true;
      renderPhotoField(removeKind);
      announce('Photo marked for removal. Save the person to remove it.');
    }
  });

  ['people-search', 'event-filter', 'tag-filter', 'people-state-filter'].forEach(function (id) {
    $(id).addEventListener(id === 'people-search' ? 'input' : 'change', renderPeople);
  });
  $('followup-filter').addEventListener('change', renderFollowUps);
  $('import-json').addEventListener('change', function () {
    importData(this.files && this.files[0]);
    this.value = '';
  });
  $('event-dialog').addEventListener('close', function () { editingEventId = null; });
  $('person-dialog').addEventListener('close', function () { editingPersonId = null; });
  L.PHOTO_KINDS.forEach(function (kind) {
    $('person-photo-' + kind).addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      if (!file) return;
      shrinkPhoto(file).then(function (result) {
        return blobToURL(result.blob).then(function (url) {
          pendingPhotos[kind] = {
            id: newPhotoId(), blob: result.blob, type: result.type,
            width: result.width, height: result.height, url: url
          };
          removedPhotos[kind] = false;
          renderPhotoField(kind);
          announce('Photo ready. Save the person to keep it.');
        });
      }).catch(function (error) { announce(error.message || 'Could not read that photo.'); });
    });
  });
  $('photo-picker').addEventListener('change', function () {
    var file = this.files && this.files[0];
    this.value = '';
    if (file) replacePhoto(file);
  });
  $('photo-viewer').addEventListener('close', function () { $('photo-viewer-img').removeAttribute('src'); });

  openDB().then(function () {
    return Promise.all([readStore('events'), readStore('people'), readStore('photos')]);
  }).then(function (rows) {
    var raw = { events: rows[0], people: rows[1] };
    photoRecords = {};
    rows[2].forEach(function (row) {
      var record = L.normalizePhotoRecord(row);
      if (record) photoRecords[record.id] = record;
    });
    state = L.normalizeData(raw);
    render();
    var skipped = raw.events.length - state.events.length + raw.people.length - state.people.length;
    announce(skipped > 0 ? 'Some saved data was not valid and was skipped.' : 'Saved on this device.');
  }).catch(function (error) {
    render();
    announce(L.storageMessage(error));
  });
})();