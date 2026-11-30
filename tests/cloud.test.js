'use strict';
// The cloud sync engine (app/cloud.js createEngine), run with pretend
// devices and a pretend cloud: no Firebase, no page. Each "device" is a
// working character plus a roster of saved ones, as in the app.
const test = require('node:test');
const assert = require('node:assert/strict');

global.Sync = require('../app/sync.js');
const Cloud = require('../app/cloud.js');

// A pretend cloud: the index and the character documents.
function fakeCloud() {
  const index = { chars: {}, gone: {} };
  const docs = {};
  let writes = 0;
  return {
    index, docs,
    get writes() { return writes; },
    backend: {
      async readIndex() { return JSON.parse(JSON.stringify(index)); },
      async readChar(id) { return docs[id] ? JSON.parse(JSON.stringify(docs[id])) : null; },
      async writeChar(id, meta, json, prune) {
        writes++;
        docs[id] = Object.assign({}, meta, { data: json });
        index.chars[id] = meta;
        delete index.gone[id];
        (prune || []).forEach(k => delete index.gone[k]);
      },
      async deleteChar(id, at, prune) {
        delete docs[id];
        delete index.chars[id];
        index.gone[id] = at;
        (prune || []).forEach(k => delete index.gone[k]);
      },
    },
  };
}

// A pretend device.
function device(cloud, working, opts = {}) {
  let clock = opts.clock || { t: 1000 };
  const d = {
    working: working || { id: 'blank-' + Math.random().toString(36).slice(2), rev: 0, name: '' },
    roster: {},          // id -> state
    syncedMap: {},
    notes: [], statuses: [], asked: [],
    answer: opts.answer || 'mine',
    opened: null,
  };
  const local = {
    list() {
      return [{ id: d.working.id, rev: d.working.rev || 0, working: true }]
        .concat(Object.keys(d.roster).filter(id => id !== d.working.id).map(id => ({ id, rev: d.roster[id].rev || 0, working: false })));
    },
    read(id) { return id === d.working.id ? d.working : d.roster[id] || null; },
    write(id, st) { if (id === d.working.id) d.working = Object.assign({ step: d.working.step }, st); else d.roster[id] = st; },
    restamp(id, rev) { (id === d.working.id ? d.working : d.roster[id]).rev = rev; },
    remove(id) { delete d.roster[id]; },
    stash(st) { const id = 'copy-' + Object.keys(d.roster).length + '-' + st.id; d.roster[id] = Object.assign({}, st, { id, name: (st.name || 'Unnamed') + ' (other copy)', rev: ++clock.t }); },
    entry(st) { return { name: st.name || 'Unnamed', species: st.species || '', line: st.game || '' }; },
    synced() { return Object.assign({}, d.syncedMap); },
    setSynced(m) { d.syncedMap = Object.assign({}, m); },
    blankWorking() { return !d.working.rev; },
    open(id) { d.opened = id; d.working = Object.assign({}, d.roster[id]); },
  };
  d.engine = Cloud.createEngine({
    local, backend: cloud.backend, now: () => ++clock.t,
    ui: {
      status: (s, detail) => d.statuses.push(s),
      note: text => d.notes.push(text),
      conflict: async info => { d.asked.push(info); return d.answer; },
    },
  });
  d.edit = (patch) => { Object.assign(d.working, patch, { rev: ++clock.t }); };
  return d;
}

test('first sign-in sends this device\'s characters up', async () => {
  const cloud = fakeCloud();
  const a = device(cloud, { id: 'mannix', rev: 500, name: 'Mannix', step: 4, woundCur: 1 });
  a.roster.zed = { id: 'zed', rev: 300, name: 'Zed' };
  await a.engine.syncAll();
  assert.deepEqual(Object.keys(cloud.index.chars).sort(), ['mannix', 'zed']);
  assert.equal(cloud.index.chars.mannix.rev, 500);
  assert.equal(cloud.index.chars.mannix.name, 'Mannix');
  const sent = JSON.parse(cloud.docs.mannix.data);
  assert.equal(sent.woundCur, 1);
  assert.equal('step' in sent, false, 'the open tab is not sent');
  assert.deepEqual(a.syncedMap, { mannix: 500, zed: 300 });
  assert.equal(a.statuses.at(-1), 'synced');
});

test('a second, empty device gets them and opens the one played last', async () => {
  const cloud = fakeCloud();
  const a = device(cloud, { id: 'mannix', rev: 500, name: 'Mannix' });
  a.roster.zed = { id: 'zed', rev: 300, name: 'Zed' };
  await a.engine.syncAll();
  const b = device(cloud);
  await b.engine.syncAll();
  assert.deepEqual(Object.keys(b.roster).sort(), ['mannix', 'zed']);
  assert.equal(b.opened, 'mannix');
  assert.equal(b.working.name, 'Mannix');
  assert.equal(Object.keys(cloud.index.chars).length, 2, 'the blank character was not sent up');
});

test('a change on one device reaches the other, and nothing bounces back', async () => {
  const cloud = fakeCloud();
  const clock = { t: 1000 };
  const a = device(cloud, { id: 'mannix', rev: 500, name: 'Mannix', woundCur: 0 }, { clock });
  await a.engine.syncAll();
  const b = device(cloud, null, { clock });
  await b.engine.syncAll();
  a.edit({ woundCur: 3 });
  await a.engine.pushWorking();
  assert.equal(b.engine.indexChanged(cloud.index), true, 'B is told there is news');
  await b.engine.syncAll();
  assert.equal(b.working.woundCur, 3);
  assert.equal(b.asked.length, 0, 'no question: only one side changed');
  // Back on A, nothing is new.
  const before = cloud.writes;
  assert.equal(a.engine.indexChanged(cloud.index), false);
  await a.engine.syncAll();
  await b.engine.syncAll();
  assert.equal(cloud.writes, before, 'no further writes once in step');
});

test('pushWorking does nothing when nothing changed', async () => {
  const cloud = fakeCloud();
  const a = device(cloud, { id: 'mannix', rev: 500, name: 'Mannix' });
  await a.engine.syncAll();
  const before = cloud.writes;
  await a.engine.pushWorking();
  assert.equal(cloud.writes, before);
});

test('both devices changed it: the player is asked, and the other copy is kept', async () => {
  for (const answer of ['mine', 'theirs']) {
    const cloud = fakeCloud();
    const clock = { t: 1000 };
    const a = device(cloud, { id: 'mannix', rev: 500, name: 'Mannix', woundCur: 0 }, { clock });
    await a.engine.syncAll();
    const b = device(cloud, null, { clock, answer });
    await b.engine.syncAll();
    a.edit({ woundCur: 3 });
    await a.engine.pushWorking();
    b.edit({ woundCur: 7 });               // B was offline and changed it too
    await b.engine.pushWorking();          // sees the cloud moved: full pass, which asks
    assert.equal(b.asked.length, 1, answer);
    assert.equal(b.asked[0].name, 'Mannix');
    const kept = answer === 'mine' ? 7 : 3, other = answer === 'mine' ? 3 : 7;
    assert.equal(b.working.woundCur, kept, answer);
    assert.equal(JSON.parse(cloud.docs.mannix.data).woundCur, kept, answer + ': the cloud agrees');
    const copy = Object.values(b.roster).find(s => / \(other copy\)$/.test(s.name));
    assert.ok(copy, answer + ': the losing copy is set aside');
    assert.equal(copy.woundCur, other);
    assert.ok(cloud.index.chars[copy.id], answer + ': and the copy is sent up as its own character');
    // A takes B's decision without being asked.
    await a.engine.syncAll();
    assert.equal(a.working.woundCur, kept, answer);
    assert.equal(a.asked.length, 0);
  }
});

test('same contents under different stamps: no question', async () => {
  const cloud = fakeCloud();
  const a = device(cloud, { id: 'mannix', rev: 500, name: 'Mannix', woundCur: 2 });
  await a.engine.syncAll();
  // B has the very same character from before sync existed, stamped at a different moment.
  const b = device(cloud, { id: 'mannix', rev: 800, name: 'Mannix', woundCur: 2, step: 9 });
  await b.engine.syncAll();
  assert.equal(b.asked.length, 0);
  assert.equal(cloud.index.chars.mannix.rev, 800, 'they agree on the later stamp');
  assert.equal(b.working.step, 9);
});

test('a character deleted on one device goes from the other, but never the one being played', async () => {
  const cloud = fakeCloud();
  const clock = { t: 1000 };
  const a = device(cloud, { id: 'mannix', rev: 500, name: 'Mannix' }, { clock });
  a.roster.zed = { id: 'zed', rev: 300, name: 'Zed' };
  await a.engine.syncAll();
  const b = device(cloud, null, { clock });
  await b.engine.syncAll();
  assert.ok(b.roster.zed);
  // A deletes Zed.
  delete a.roster.zed;
  await a.engine.remove('zed');
  assert.equal(cloud.index.chars.zed, undefined);
  assert.ok(cloud.index.gone.zed);
  assert.equal(b.engine.indexChanged(cloud.index), true);
  await b.engine.syncAll();
  assert.equal(b.roster.zed, undefined, 'gone from B too');
  assert.equal(cloud.index.chars.zed, undefined, 'and B did not send it back');
  // A deletes Mannix's cloud copy while B is playing Mannix: B keeps playing.
  await a.engine.remove('mannix');
  await b.engine.syncAll();
  assert.equal(b.working.name, 'Mannix');
  assert.equal(cloud.index.chars.mannix, undefined, 'still deleted: B has not changed it since');
  b.edit({ woundCur: 1 });
  await b.engine.pushWorking();
  await b.engine.syncAll();
  assert.ok(cloud.index.chars.mannix, 'changed after the deletion, so it is saved again');
});

test('an oversized character stays local and the player is told', async () => {
  const cloud = fakeCloud();
  const a = device(cloud, { id: 'big', rev: 500, name: 'Big', portrait: 'x'.repeat(950 * 1024) });
  await a.engine.syncAll();
  assert.equal(cloud.index.chars.big, undefined);
  assert.equal(a.notes.length, 1);
  assert.match(a.notes[0], /Big is too large/);
});

test('the cloud holds a limited number of characters', async () => {
  const cloud = fakeCloud();
  const a = device(cloud, { id: 'c0', rev: 500, name: 'C0' });
  for (let i = 1; i <= Cloud.MAX_CHARS + 2; i++) a.roster['c' + i] = { id: 'c' + i, rev: 100 + i, name: 'C' + i };
  await a.engine.syncAll();
  assert.equal(Object.keys(cloud.index.chars).length, Cloud.MAX_CHARS);
  assert.ok(a.notes.some(n => /at most/.test(n)));
});

test('a failed connection is reported as offline, and the next pass recovers', async () => {
  const cloud = fakeCloud();
  const a = device(cloud, { id: 'mannix', rev: 500, name: 'Mannix' });
  const real = cloud.backend.readIndex;
  cloud.backend.readIndex = async () => { throw Object.assign(new Error('Failed to fetch'), { code: 'unavailable' }); };
  await assert.rejects(a.engine.syncAll());
  assert.equal(a.statuses.at(-1), 'offline');
  cloud.backend.readIndex = real;
  await a.engine.syncAll();
  assert.equal(a.statuses.at(-1), 'synced');
  assert.ok(cloud.index.chars.mannix);
});
