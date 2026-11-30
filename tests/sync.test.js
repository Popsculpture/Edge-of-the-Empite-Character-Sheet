'use strict';
// The rules that decide which copy of a character wins when the same one
// lives on several devices (app/sync.js). No network and no page: just the
// decisions.
const test = require('node:test');
const assert = require('node:assert/strict');
const Sync = require('../app/sync.js');

test('one character: which copy to keep', () => {
  // local rev, cloud rev, rev last in step, expected
  const cases = [
    [0, 0, 0, 'same'],          // nothing anywhere
    [100, 0, 0, 'push'],        // only on this device
    [0, 100, 0, 'pull'],        // only in the cloud
    [100, 100, 100, 'same'],    // in step
    [100, 100, 0, 'same'],      // same stamp, never recorded: still the same copy
    [200, 100, 100, 'push'],    // changed here since the last sync
    [100, 200, 100, 'pull'],    // changed on another device since
    [200, 300, 100, 'conflict'],// changed on both
    [300, 200, 100, 'conflict'],
    [200, 300, 0, 'conflict'],  // both exist, differ, and were never in step
    [50, 80, 100, 'pull'],      // stamps behind the record: keep the newer
    [80, 50, 100, 'push'],
  ];
  for (const [l, r, s, want] of cases) {
    assert.equal(Sync.decide(l, r, s), want, `local ${l}, cloud ${r}, synced ${s}`);
  }
});

test('missing or nonsense stamps count as no copy', () => {
  assert.equal(Sync.decide(undefined, 100, undefined), 'pull');
  assert.equal(Sync.decide(100, null, NaN), 'push');
  assert.equal(Sync.decide('abc', -5, 0), 'same');
});

test('a whole roster: one row per character, conflicts first', () => {
  const rows = Sync.plan(
    [{ id: 'a', rev: 200 }, { id: 'b', rev: 100 }, { id: 'c', rev: 300 }, { id: 'e', rev: 100 }],
    [{ id: 'b', rev: 100 }, { id: 'c', rev: 400 }, { id: 'd', rev: 100 }, { id: 'e', rev: 250 }],
    { b: 100, c: 100, e: 100 });
  assert.deepEqual(rows.map(r => r.id + ':' + r.action), ['c:conflict', 'd:pull', 'e:pull', 'a:push', 'b:same']);
  assert.deepEqual(rows.find(r => r.id === 'c'), { id: 'c', local: 300, remote: 400, action: 'conflict' });
});

test('an empty roster on either side', () => {
  assert.deepEqual(Sync.plan([], [], {}), []);
  assert.deepEqual(Sync.plan(null, [{ id: 'x', rev: 5 }]).map(r => r.action), ['pull']);
  assert.deepEqual(Sync.plan([{ id: 'x', rev: 5 }], undefined).map(r => r.action), ['push']);
});

test('the open tab stays on its own device', () => {
  const here = { id: 'a', name: 'Mannix', step: 7, rev: 10, woundCur: 2 };
  const sent = Sync.pack(here);
  assert.equal('step' in sent, false);
  assert.equal(sent.woundCur, 2);
  assert.equal(here.step, 7, 'packing must not change the working copy');
  // Taking the cloud copy keeps this device's tab, not the sender's.
  const got = Sync.unpack({ id: 'a', name: 'Mannix', woundCur: 5, rev: 20, step: 3 }, { step: 7 });
  assert.equal(got.step, 7);
  assert.equal(got.woundCur, 5);
  assert.equal('step' in Sync.unpack({ id: 'a' }, null), false);
});

test('same contents under different stamps is not a conflict', () => {
  const a = { id: 'a', name: 'Mannix', rev: 100, step: 2, skills: { COOL: 1, DISC: 2 }, list: [1, { x: 1, y: 2 }] };
  const b = { list: [1, { y: 2, x: 1 }], skills: { DISC: 2, COOL: 1 }, step: 9, rev: 900, name: 'Mannix', id: 'a' };
  assert.equal(Sync.sameContent(a, b), true);
  assert.equal(Sync.sameContent(a, { ...b, name: 'Mannix V.' }), false);
  assert.equal(Sync.sameContent(a, { ...b, list: [{ x: 1, y: 2 }, 1] }), false, 'list order matters');
});

test('roster entry and size limit', () => {
  assert.deepEqual(Sync.entry({ id: 'a', name: '  Mannix ', game: 'eote', rev: 42 }, 'Bothan'),
    { id: 'a', name: 'Mannix', species: 'Bothan', line: 'eote', rev: 42 });
  assert.equal(Sync.entry({ id: 'b' }).name, 'Unnamed');
  assert.equal(Sync.fits({ id: 'a', portrait: 'x'.repeat(50 * 1024) }), true);
  assert.equal(Sync.fits({ id: 'a', portrait: 'x'.repeat(950 * 1024) }), false);
  // Bytes, not characters: three-byte symbols count for three.
  assert.equal(Sync.size({ n: '☃' }), JSON.stringify({ n: 'x' }).length + 2);
});
