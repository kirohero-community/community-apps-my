// Event Contacts logic: dates, search, tags, backups, bad data and shell.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../apps/event-contacts/logic.js');

const DIR = path.join(__dirname, '..', 'apps', 'event-contacts');
const event = (extra) => Object.assign({
  id: 'e1', name: 'Web Meetup', organizer: 'Dev Group', venue: 'Kuala Lumpur', date: '2026-12-10',
  createdAt: 100, updatedAt: 100
}, extra || {});
const person = (extra) => Object.assign({
  id: 'p1', eventId: 'e1', name: 'Ada Lovelace', role: 'Engineer', company: 'Analytical Ltd',
  email: 'ada@example.com', phone: '+60123456789', linkedin: 'linkedin.com/in/ada', website: 'ada.example',
  notes: 'Talked about testing and gardens', tags: ['Engineering', 'Gardens'],
  followUpDate: '2026-12-20', followUpDone: false, createdAt: 100, updatedAt: 100
}, extra || {});

test('follow-up state is pending today and ahead, overdue before today, done when marked', () => {
  const today = '2026-12-15';
  assert.equal(L.followUpState(person({ followUpDate: today }), today), 'pending');
  assert.equal(L.followUpState(person({ followUpDate: '2026-12-16' }), today), 'pending');
  assert.equal(L.followUpState(person({ followUpDate: '2026-12-14' }), today), 'overdue');
  assert.equal(L.followUpState(person({ followUpDate: '2026-12-14', followUpDone: true }), today), 'done');
  assert.equal(L.followUpState(person({ followUpDate: '' }), today), 'none');
  assert.equal(L.followUpState(person({ followUpDate: 'bad' }), today), 'none');
  assert.deepEqual(L.countFollowUps([
    person({ id: 'a', followUpDate: '2026-12-16' }),
    person({ id: 'b', followUpDate: '2026-12-01' }),
    person({ id: 'c', followUpDate: '', followUpDone: false }),
    person({ id: 'd', followUpDate: '2026-12-01', followUpDone: true })
  ], today), { pending: 1, overdue: 1, done: 1, none: 1 });
});

test('events and people are cleaned, and bad saved rows are dropped', () => {
  const clean = L.normalizeData({
    events: [event(), null, { id: 'bad', name: 'No date' }, event({ id: 'e1', name: 'Duplicate' })],
    people: [
      person(),
      person({ id: 'p2', eventId: 'missing', name: 'Orphan' }),
      person({ id: '', name: 'No id' }),
      null
    ]
  });
  assert.deepEqual(clean.events.map((e) => e.id), ['e1']);
  assert.deepEqual(clean.people.map((p) => p.id), ['p1']);
  assert.equal(L.normalizeData(null).events.length, 0);
  assert.equal(L.normalizeEvent({ id: 'x', name: 'Bad date', date: '2026-02-30' }), null);
  const badText = L.normalizePerson(person({ name: '  Ada\u0000  ', tags: 'One, two, one', notes: { bad: true } }));
  assert.equal(badText.name, 'Ada');
  assert.deepEqual(badText.tags, ['One', 'two']);
  assert.equal(badText.notes, '');
});

test('search covers every event and matches person, event, notes and tags', () => {
  const events = [event(), event({ id: 'e2', name: 'Design Day', organizer: 'Makers', venue: 'Penang', date: '2026-11-01' })];
  const people = [
    person({ followUpDate: '2026-12-14' }),
    person({ id: 'p2', eventId: 'e2', name: 'Grace Hopper', role: 'Admiral', company: 'Navy', notes: 'Compilers', tags: ['History'] }),
    person({ id: 'p3', eventId: 'e1', name: 'Alan Turing', role: 'Researcher', company: 'Bletchley', notes: 'Machines', tags: ['Maths'] })
  ];
  assert.deepEqual(L.searchPeople(people, events, 'grace').map((p) => p.id), ['p2']);
  assert.deepEqual(L.searchPeople(people, events, 'design day').map((p) => p.id), ['p2']);
  assert.deepEqual(L.searchPeople(people, events, 'gardens').map((p) => p.id), ['p1']);
  assert.deepEqual(L.searchPeople(people, events, { eventId: 'e1' }).map((p) => p.id), ['p1', 'p3']);
  assert.deepEqual(L.searchPeople(people, events, { tag: 'history' }).map((p) => p.id), ['p2']);
  assert.deepEqual(L.searchPeople(people, events, { state: 'overdue', today: '2026-12-15' }).map((p) => p.id), ['p1']);
  assert.deepEqual(L.searchPeople(people, events, { state: 'done', today: '2026-12-15' }), []);
  assert.deepEqual(L.collectTags(people), ['Engineering', 'Gardens', 'History', 'Maths']);
});

test('JSON export and import round trip all events and people', () => {
  const data = { events: [event()], people: [person()] };
  const text = L.exportJSON(data, '2026-12-15T10:00:00.000Z');
  const parsed = L.parseImport(text);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.skipped, 0);
  assert.deepEqual(parsed.data, data);
  assert.equal(JSON.parse(text).app, 'event-contacts');
  assert.equal(JSON.parse(text).version, 1);
});

test('bad backups are refused and invalid entries are skipped', () => {
  assert.equal(L.parseImport('{').ok, false);
  assert.equal(L.parseImport('{}').ok, false);
  assert.equal(L.parseImport(JSON.stringify({ app: 'other', events: [], people: [] })).ok, false);
  assert.equal(L.parseImport(JSON.stringify({ app: 'event-contacts', events: [] })).ok, false);
  const result = L.parseImport(JSON.stringify({
    app: 'event-contacts',
    events: [event(), event({ id: 'bad', name: '' })],
    people: [person(), person({ id: 'orphan', eventId: 'nope' }), null]
  }));
  assert.equal(result.ok, true);
  assert.equal(result.data.events.length, 1);
  assert.equal(result.data.people.length, 1);
  assert.equal(result.skipped, 3);
});

test('the app shell is private, offline, IndexedDB-backed and versioned', () => {
  const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(DIR, 'app.js'), 'utf8');
  const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  const changelog = fs.readFileSync(path.join(__dirname, '..', 'js', 'changelog.js'), 'utf8');
  const menu = fs.readFileSync(path.join(__dirname, '..', 'js', 'menu.js'), 'utf8');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/);
  assert.ok(csp);
  assert.match(csp[1], /connect-src 'none'/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/);
  assert.doesNotMatch(html, /<style[ >]/);
  assert.match(app, /indexedDB\.open/);
  assert.equal(L.KEY, 'ca.event-contacts.settings.v1');
  assert.equal(L.DB_NAME, 'ca.event-contacts.db');
  assert.match(sw, /CACHE_VERSION = 'v0\.22\.0'/);
  assert.match(sw, /'\.\/apps\/event-contacts\/'/);
  assert.match(changelog, /current: 'v0\.22\.0'/);
  assert.match(changelog, /New: Event Contacts/);
  assert.match(menu, /id: 'event-contacts', group: 'tools', name: 'Event Contacts'/);
  assert.doesNotMatch(html + app, /\bplay\b/i);
});