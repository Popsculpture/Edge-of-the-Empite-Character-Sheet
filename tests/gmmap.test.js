'use strict';
// The GM's side of the Galaxy Map (app/gmmap.js): points of interest, what
// of them the players get, and pings; and sending both through the table's
// shared state (app/cloud.js putMap, putPings) under the pretend cloud's
// copy of the rules.
const test = require('node:test');
const assert = require('node:assert/strict');

global.Sync = require('../app/sync.js');
global.GMMap = require('../app/gmmap.js');
const GMMap = global.GMMap;
const Cloud = require('../app/cloud.js');
const { FakeCloud } = require('./fake-cloud.js');
const tick = async (n = 3) => { for (let i = 0; i < n; i++) await new Promise(r => setTimeout(r, 0)); };

const shown = { id: 'a', kind: 'danger', title: 'Pirate fleet', note: 'Three corvettes.', secret: 'They work for the Hutts.', x: 50.04, y: 60, world: '', shown: true, t: 5 };
const hidden = { id: 'b', kind: 'goal', title: 'Palace vault', note: 'Where the treaty is.', secret: 'It was moved.', x: 145, y: 165, world: 'Naboo', shown: false, t: 6 };

test('points are tidied: kinds known, places on the map, texts of a fair length', () => {
  const [p] = GMMap.tidy([{ id: 'x', kind: 'nope', title: 'T'.repeat(90), note: 'n'.repeat(900), x: 400, y: -3 }]);
  assert.equal(p.kind, 'goal');
  assert.equal(p.title.length, 40);
  assert.equal(p.note.length, 600);
  assert.deepEqual([p.x, p.y], [210, 0]);
  assert.equal(p.shown, false, 'hidden unless it says it is shown');
  assert.deepEqual(GMMap.tidy([null, {}, { id: 'y', x: 'no', y: 1 }, 'z']), []);
  assert.deepEqual(GMMap.tidy(undefined), []);
});

test('players get only the points shown, and never the GM\'s own notes', () => {
  const out = GMMap.outgoing([shown, hidden]);
  assert.deepEqual(out, [{ id: 'a', kind: 'danger', title: 'Pirate fleet', note: 'Three corvettes.', x: 50, y: 60, world: '' }]);
  assert.ok(!JSON.stringify(out).includes('Hutts'));
  const got = GMMap.incoming({ list: out });
  assert.equal(got.length, 1);
  assert.ok(got[0].color && got[0].d, 'with the badge to draw');
  assert.ok(!('secret' in got[0]));
  assert.deepEqual(GMMap.incoming(null), []);
});

test('a ping shows for a minute from when it arrives, whatever the clocks say', () => {
  const w = GMMap.pingWatch(), t = 1e12;
  assert.deepEqual(w.read({ list: [] }, t), { fresh: [], live: [] });
  // The GM's clock is ten minutes slow.
  const doc = { list: [{ id: 'p', x: 10, y: 20, label: 'Meet here', at: t - 600000 }] };
  const a = w.read(doc, t + 20000);
  assert.deepEqual(a.fresh.map(p => p.label), ['Meet here']);
  assert.equal(a.fresh[0].until, t + 20000 + GMMap.PING_MS);
  const b = w.read(doc, t + 40000);
  assert.equal(b.fresh.length, 0, 'it is news once');
  assert.equal(b.live.length, 1);
  assert.equal(w.read(doc, t + 81000).live.length, 0, 'then it is over');
  assert.equal(w.read({ list: [] }, t + 82000).live.length, 0);
});

test('an old ping does not come back when the app is opened', () => {
  const t = 1e12, old = { list: [{ id: 'p', x: 1, y: 1, at: t - 3600000 }] };
  const w = GMMap.pingWatch();
  assert.deepEqual(w.read(old, t), { fresh: [], live: [] });
  const late = GMMap.pingWatch();
  late.read(null, t);   // the table opens a moment before its state arrives
  assert.deepEqual(late.read(old, t + 2000), { fresh: [], live: [] });
  const half = GMMap.pingWatch().read({ list: [{ id: 'q', x: 1, y: 1, at: t - 30000 }] }, t);
  assert.equal(half.live[0].until, t + 30000, 'one sent half a minute ago has half a minute left');
});

function person(cloud, uid, name) {
  const p = { char: { id: 'c-' + uid, name } };
  p.seat = Cloud.createTable({
    backend: cloud.as(uid), me: { uid, name },
    local: { has: id => p.char.id === id, receive: () => {}, card: () => ({ member: { charId: p.char.id, charName: name, wound: 0, woundMax: 10, strain: 0, strainMax: 10, portrait: '' }, sheet: '{}' }) },
    ui: { changed: () => {}, note: () => {}, gone: () => {} },
  });
  return p.seat;
}

test('the table: the GM puts points and pings on the map, the players read them', async () => {
  const cloud = new FakeCloud(), gm = person(cloud, 'gm', 'Gee'), ann = person(cloud, 'ann', 'Ann');
  const id = await gm.create('Campaign');
  await tick();
  await ann.joinInvite(gm.view().invite);
  await ann.open(id);
  await tick();
  await gm.putMap(GMMap.outgoing([shown, hidden]));
  await gm.putPings([{ id: 'p', x: 12, y: 34, label: 'Here', at: 7 }]);
  await tick();
  const s = ann.view().shared.state;
  assert.deepEqual(GMMap.incoming(s.map).map(p => p.title), ['Pirate fleet']);
  assert.deepEqual(GMMap.tidyPings(s.pings.list).map(p => p.label), ['Here']);
  assert.ok(!JSON.stringify(cloud.db.shared).includes('Hutts'), 'the secret never left');
  // Even if a whole point is handed over by mistake.
  await gm.putMap([shown]);
  assert.ok(!JSON.stringify(cloud.db.shared).includes('Hutts'));
  await assert.rejects(ann.putMap([]), /Only the GM/);
  await assert.rejects(ann.putPings([]), /Only the GM/);
  await assert.rejects(Promise.resolve().then(() => cloud.as('ann').setShared(id, 'state', 'map', { list: [] }, false)), /permission/i, 'nor by going round the app');
  await gm.putMap([]);
  await tick();
  assert.deepEqual(GMMap.incoming(ann.view().shared.state.map), []);
});
