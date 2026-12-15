// Event Contacts rules, kept free of the DOM so node --test can load them.
(function (root) {
  'use strict';

  var KEY = 'ca.event-contacts.settings.v1';
  var DB_NAME = 'ca.event-contacts.db';
  var DB_VERSION = 1;
  var MAX_EVENTS = 500;
  var MAX_PEOPLE = 5000;
  var STATES = ['pending', 'overdue', 'done'];

  function cleanText(value, max) {
    if (typeof value !== 'string' && typeof value !== 'number') return '';
    return String(value).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 100);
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

  function cleanTags(value) {
    var list = Array.isArray(value) ? value : (typeof value === 'string' ? value.split(',') : []);
    var out = [], seen = {};
    list.forEach(function (item) {
      var tag = cleanText(item, 30);
      var key = tag.toLowerCase();
      if (!tag || seen[key] || out.length >= 20) return;
      seen[key] = true;
      out.push(tag);
    });
    return out;
  }

  function normalizeEvent(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var id = cleanText(raw.id, 80);
    var name = cleanText(raw.name, 80);
    var date = isDate(raw.date) ? raw.date : '';
    if (!id || !name || !date) return null;
    var created = Number(raw.createdAt);
    var updated = Number(raw.updatedAt);
    return {
      id: id,
      name: name,
      organizer: cleanText(raw.organizer, 80),
      venue: cleanText(raw.venue, 120),
      date: date,
      createdAt: isFinite(created) && created >= 0 ? Math.floor(created) : 0,
      updatedAt: isFinite(updated) && updated >= 0 ? Math.floor(updated) : 0
    };
  }

  function normalizePerson(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    var id = cleanText(raw.id, 80);
    var eventId = cleanText(raw.eventId, 80);
    var name = cleanText(raw.name, 80);
    if (!id || !eventId || !name) return null;
    var created = Number(raw.createdAt);
    var updated = Number(raw.updatedAt);
    return {
      id: id,
      eventId: eventId,
      name: name,
      role: cleanText(raw.role, 80),
      company: cleanText(raw.company, 80),
      email: cleanText(raw.email, 160),
      phone: cleanText(raw.phone, 60),
      linkedin: cleanText(raw.linkedin, 240),
      website: cleanText(raw.website, 240),
      notes: cleanText(raw.notes, 1200),
      tags: cleanTags(raw.tags),
      followUpDate: isDate(raw.followUpDate) ? raw.followUpDate : '',
      followUpDone: raw.followUpDone === true,
      createdAt: isFinite(created) && created >= 0 ? Math.floor(created) : 0,
      updatedAt: isFinite(updated) && updated >= 0 ? Math.floor(updated) : 0
    };
  }

  function normalizeData(raw) {
    raw = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    var events = [], people = [], eventIds = {}, personIds = {};
    (Array.isArray(raw.events) ? raw.events : []).slice(0, MAX_EVENTS).forEach(function (item) {
      var event = normalizeEvent(item);
      if (!event || eventIds[event.id]) return;
      eventIds[event.id] = true;
      events.push(event);
    });
    (Array.isArray(raw.people) ? raw.people : []).slice(0, MAX_PEOPLE).forEach(function (item) {
      var person = normalizePerson(item);
      if (!person || personIds[person.id] || !eventIds[person.eventId]) return;
      personIds[person.id] = true;
      people.push(person);
    });
    return { events: events, people: people };
  }

  // No date means no follow-up. Today is still pending; yesterday is overdue.
  function followUpState(person, today) {
    var raw = person && typeof person === 'object' ? person : {};
    if (raw.followUpDone === true) return 'done';
    var date = isDate(raw.followUpDate) ? raw.followUpDate : '';
    if (!date) return 'none';
    var day = isDate(today) ? today : todayISO();
    return date < day ? 'overdue' : 'pending';
  }

  function followUpLabel(state) {
    return state === 'done' ? 'Done' : (state === 'overdue' ? 'Overdue' : (state === 'pending' ? 'Pending' : ''));
  }

  function countFollowUps(people, today) {
    var counts = { pending: 0, overdue: 0, done: 0, none: 0 };
    (Array.isArray(people) ? people : []).forEach(function (person) {
      counts[followUpState(person, today)]++;
    });
    return counts;
  }

  function collectTags(people) {
    var seen = {}, tags = [];
    (Array.isArray(people) ? people : []).forEach(function (raw) {
      var person = normalizePerson(raw);
      if (!person) return;
      person.tags.forEach(function (tag) {
        var key = tag.toLowerCase();
        if (seen[key]) return;
        seen[key] = true;
        tags.push(tag);
      });
    });
    return tags.sort(function (a, b) { return a.localeCompare(b); });
  }

  function eventMap(events) {
    var map = {};
    (Array.isArray(events) ? events : []).forEach(function (event) {
      if (event && event.id) map[event.id] = event;
    });
    return map;
  }

  // options may be a query string. Event name, person fields and tags are searched.
  function searchPeople(people, events, options) {
    var opts = typeof options === 'string' ? { query: options } : (options && typeof options === 'object' ? options : {});
    var query = cleanText(opts.query, 100).toLowerCase();
    var wantedEvent = cleanText(opts.eventId, 80);
    var wantedTag = cleanText(opts.tag, 30).toLowerCase();
    var wantedState = cleanText(opts.state || opts.followUp, 20).toLowerCase();
    var today = isDate(opts.today) ? opts.today : todayISO();
    var eventsById = eventMap(events);
    return (Array.isArray(people) ? people : []).map(normalizePerson).filter(function (person) {
      if (!person) return false;
      if (wantedEvent && person.eventId !== wantedEvent) return false;
      if (wantedTag && !person.tags.some(function (tag) { return tag.toLowerCase() === wantedTag; })) return false;
      if (wantedState && wantedState !== 'all' && followUpState(person, today) !== wantedState) return false;
      if (!query) return true;
      var event = eventsById[person.eventId];
      var haystack = [
        person.name, person.role, person.company, person.email, person.phone,
        person.linkedin, person.website, person.notes, person.tags.join(' '),
        event ? event.name : '', event ? event.organizer : '', event ? event.venue : ''
      ].join(' ').toLowerCase();
      return haystack.indexOf(query) >= 0;
    }).sort(function (a, b) {
      return a.name.localeCompare(b.name) || a.company.localeCompare(b.company) || a.id.localeCompare(b.id);
    });
  }

  function buildExport(data, exportedAt) {
    var clean = normalizeData(data);
    return {
      app: 'event-contacts',
      version: 1,
      exportedAt: typeof exportedAt === 'string' ? exportedAt : new Date().toISOString(),
      events: clean.events,
      people: clean.people
    };
  }

  function exportJSON(data, exportedAt) {
    return JSON.stringify(buildExport(data, exportedAt), null, 2);
  }

  function parseImport(text) {
    var raw;
    try { raw = JSON.parse(text); } catch (e) { return { ok: false, error: 'This file is not valid JSON.' }; }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { ok: false, error: 'This file is not an Event Contacts backup.' };
    }
    if (raw.app && raw.app !== 'event-contacts') return { ok: false, error: 'This backup belongs to another app.' };
    if (!Array.isArray(raw.events) || !Array.isArray(raw.people)) {
      return { ok: false, error: 'This backup needs both an events list and a people list.' };
    }
    var data = normalizeData(raw);
    return {
      ok: true,
      data: data,
      skipped: raw.events.length - data.events.length + raw.people.length - data.people.length
    };
  }

  function storageMessage(error) {
    var name = error && error.name ? error.name : '';
    if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || (error && error.code === 22)) {
      return 'Storage is full. Export a backup, delete old events, then try again.';
    }
    return 'Could not save on this device. Try again.';
  }

  var AppLogic = {
    KEY: KEY,
    DB_NAME: DB_NAME,
    DB_VERSION: DB_VERSION,
    MAX_EVENTS: MAX_EVENTS,
    MAX_PEOPLE: MAX_PEOPLE,
    STATES: STATES,
    cleanText: cleanText,
    isDate: isDate,
    todayISO: todayISO,
    cleanTags: cleanTags,
    normalizeEvent: normalizeEvent,
    normalizePerson: normalizePerson,
    normalizeData: normalizeData,
    followUpState: followUpState,
    followUpLabel: followUpLabel,
    countFollowUps: countFollowUps,
    collectTags: collectTags,
    searchPeople: searchPeople,
    buildExport: buildExport,
    exportJSON: exportJSON,
    parseImport: parseImport,
    storageMessage: storageMessage
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = AppLogic;
  else root.AppLogic = AppLogic;
})(typeof window !== 'undefined' ? window : globalThis);