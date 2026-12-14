'use strict';
// What a table shares (app/cloud.js createTable): the Destiny Pool, the
// initiative order, the session roll, shared ships and companions, crew
// seats, and requests to change someone else's ship. Played out with a
// pretend cloud that applies the same rules as firestore.rules.
const test = require('node:test');
const assert = require('node:assert/strict');

global.Sync = require('../app/sync.js');
const Cloud = require('../app/cloud.js');
const { FakeCloud } = require('./fake-cloud.js');

const tick = async (n = 3) => { for (let i = 0; i < n; i++) await new Promise(r => setTimeout(r, 0)); };

// One person at one device, with ships and companions they may share.
function person(cloud, uid, name, character) {
  const p = {
    uid, name, char: character || { id: 'c-' + uid, name: name + "'s PC", wound: 0 },
    ships: {}, comps: {}, asked: [], answer: null, applied: [], merged: [], notes: [], saved: null,
  };
  p.seat = Cloud.createTable({
    backend: cloud.as(uid), me: { uid, name },
    local: {
      card: () => ({ member: { charId: p.char.id, charName: p.char.name, wound: p.char.wound || 0 }, sheet: JSON.stringify(p.char) }),
      has: () => false, receive: () => {},
      shares: () => ({
        vehicles: Object.values(p.ships).filter(s => s.shared).map(s => ({ entryId: s.id, doc: { key: s.key, nickname: s.nickname || '', htCur: s.htCur || 0, ssCur: s.ssCur || 0, notes: s.notes || '' } })),
        companions: Object.values(p.comps).filter(c => c.shared).map(c => ({ entryId: c.id, doc: { itemKey: c.itemKey, name: c.name, notes: c.notes || '', wCur: c.wCur || 0, crits: c.crits || [] } })),
      }),
      merge: (kind, entryId, live) => { p.merged.push([entryId, live]); Object.assign((kind === 'companion' ? p.comps : p.ships)[entryId] || {}, live); },
      apply: r => { p.applied.push(r); const t = (r.kind === 'companion' ? p.comps : p.ships)[r.entryId]; if (t) Object.assign(t, r.change); },
      ask: r => { p.asked.push(r); return p.answer; },
    },
    ui: { changed: () => {}, note: t => p.notes.push(t) },
  });
  p.v = () => p.seat.view();
  p.sh = () => p.v().shared;
  return p;
}
async function table() {
  const cloud = new FakeCloud();
  const gm = person(cloud, 'gm', 'Brandon');
  const ann = person(cloud, 'ann', 'Ann');
  const bo = person(cloud, 'bo', 'Bo');
  const code = await gm.seat.create('Table');
  await tick();
  const join = async p => { await p.seat.joinInvite(gm.v().invite); await p.seat.open(code); await tick(); };
  await join(ann);
  await join(bo);
  return { cloud, gm, ann, bo, code, join };
}

test('the Destiny Pool is shared, and follows the rules for flipping', async () => {
  const { gm, ann, bo, cloud, code } = await table();
  await assert.rejects(ann.seat.setDestiny(3, 1), /Only the GM/);
  await gm.seat.setDestiny(2, 1);
  await tick();
  assert.deepEqual(ann.sh().state.destiny, { id: 'destiny', light: 2, dark: 1 });
  // A player spends light: it turns dark, for everyone.
  assert.equal(await ann.seat.flipDestiny(), true);
  await tick();
  assert.deepEqual([bo.sh().state.destiny.light, bo.sh().state.destiny.dark], [1, 2]);
  // The GM spends dark: it turns light.
  assert.equal(await gm.seat.flipDestiny(), true);
  await tick();
  assert.deepEqual([ann.sh().state.destiny.light, ann.sh().state.destiny.dark], [2, 1]);
  // Nothing light left to spend: refused, not taken below zero.
  await gm.seat.setDestiny(0, 3);
  assert.equal(await ann.seat.flipDestiny(), false);
  // A player going round the app cannot set the pool, or turn dark to light.
  await assert.rejects(cloud.as('ann').setShared(code, 'state', 'destiny', { light: 5, dark: 0 }, false), { code: 'permission-denied' });
  await assert.rejects(cloud.as('ann').flipDestiny(code, false), { code: 'permission-denied' });
});

test('initiative: each player rolls their own slot; the GM adds the rest and runs the round', async () => {
  const { gm, ann, bo, cloud, code } = await table();
  await ann.seat.initRoll(2, 1, "Ann's PC");
  await bo.seat.initRoll(1, 3, "Bo's PC");
  await gm.seat.initAdd({ side: 'npc', label: 'Stormtroopers', s: 2, a: 0 });
  await tick();
  const slots = ann.sh().initiative;
  assert.equal(slots.length, 3);
  assert.deepEqual(slots.find(s => s.id === 'ann'), { id: 'ann', side: 'pc', label: "Ann's PC", s: 2, a: 1, by: 'ann', n: slots.find(s => s.id === 'ann').n });
  // A player re-rolls: their slot is replaced, not doubled.
  await ann.seat.initRoll(0, 0, "Ann's PC");
  await tick();
  assert.equal(gm.sh().initiative.length, 3);
  // Only the GM moves the round on, adds enemy slots, or removes another's slot.
  await assert.rejects(ann.seat.initTurn(1, 1), /Only the GM/);
  await assert.rejects(ann.seat.initAdd({ side: 'npc', s: 9 }), /Only the GM/);
  await assert.rejects(ann.seat.initRemove('bo'), /Only the GM/);
  await assert.rejects(cloud.as('ann').setShared(code, 'initiative', 'bo', { side: 'pc', s: 9, a: 9, by: 'ann' }, false), { code: 'permission-denied' });
  await assert.rejects(cloud.as('ann').setShared(code, 'initiative', 'ann', { side: 'npc', s: 9, a: 9, by: 'ann' }, false), { code: 'permission-denied' });
  await gm.seat.initTurn(2, 1);
  await tick();
  assert.deepEqual([bo.sh().state.initiative.round, bo.sh().state.initiative.cur], [2, 1]);
  await gm.seat.initEnd();
  await tick();
  assert.equal(ann.sh().initiative.length, 0);
  assert.equal(ann.sh().state.initiative, undefined);
});

test('the GM rolls the session check for the table', async () => {
  const { gm, ann } = await table();
  await assert.rejects(ann.seat.sessionRoll(40), /Only the GM/);
  await assert.rejects(gm.seat.sessionRoll(0), /1 to 100/);
  await gm.seat.sessionRoll(37);
  await tick();
  assert.equal(ann.sh().state.session.roll, 37);
  // The GM ends the session, for everyone; a player cannot.
  await assert.rejects(ann.seat.sessionEnd(), /Only the GM/);
  await gm.seat.sessionEnd();
  await tick();
  assert.equal(ann.sh().state.session.roll, 0);
});

test('a shared ship: everyone sees it; damage and seats are free, refits wait for the owner', async () => {
  const { gm, ann, bo, cloud, code, join } = await table();
  ann.ships.s1 = { id: 's1', key: 'YT1300', nickname: 'Rusty Mynock', shared: true, htCur: 0, ssCur: 0 };
  ann.ships.s2 = { id: 's2', key: 'XWING', nickname: 'Not shared' };
  await ann.seat.publish();
  await tick();
  const ship = bo.sh().vehicles;
  assert.equal(ship.length, 1, 'only the shared one');
  assert.deepEqual([ship[0].id, ship[0].owner, ship[0].ownerName, ship[0].nickname], ['ann_s1', 'ann', 'Ann', 'Rusty Mynock']);
  // Bo hits it: that changes at once, and comes back to Ann's own copy.
  await bo.seat.shipLive('ann_s1', { htCur: 4, nickname: 'ignored' });
  await tick();
  assert.equal(gm.sh().vehicles[0].htCur, 4);
  assert.equal(gm.sh().vehicles[0].nickname, 'Rusty Mynock', 'a rename is not a live change');
  assert.equal(ann.ships.s1.htCur, 4);
  // Going round the app: a non-owner cannot rename it directly.
  await assert.rejects(cloud.as('bo').setShared(code, 'vehicles', 'ann_s1', { nickname: 'Mine now' }, true), { code: 'permission-denied' });
  // Seats: Bo takes the pilot's seat; Ann's other player cannot push him out; the owner can.
  await bo.seat.seat('ann_s1', 'pilot', 'pc:bo');
  await tick();
  await assert.rejects(gm.seat.seat('ann_s1', 'pilot', 'pc:gm').then(() => { throw new Error('the GM can, as owner stand-in'); }), /the GM can/);
  await gm.seat.seat('ann_s1', 'pilot', 'pc:bo');   // the GM may move people; put Bo back
  const carl = person(cloud, 'carl', 'Carl');
  await join(carl);
  await assert.rejects(carl.seat.seat('ann_s1', 'pilot', 'pc:carl'), /Only the ship's owner/);
  await bo.seat.seat('ann_s1', 'pilot', '');           // Bo gets out of his own seat
  await tick();
  assert.equal(carl.sh().vehicles[0].crew.pilot, '');
  await carl.seat.seat('ann_s1', 'pilot', 'pc:carl');
  await ann.seat.seat('ann_s1', 'pilot', '');          // the owner ejects him
  await tick();
  assert.equal(bo.sh().vehicles[0].crew.pilot, '');
  // A refit request: it waits for Ann, who allows it.
  ann.answer = 'allow';
  await bo.seat.ask('vehicle', 'ann_s1', { nickname: 'Lucky Mynock' }, 'Rename to Lucky Mynock');
  await tick(6);
  assert.equal(ann.asked.length, 1);
  assert.equal(ann.asked[0].fromName, 'Bo');
  assert.equal(ann.ships.s1.nickname, 'Lucky Mynock', 'applied on the owner\'s device');
  assert.equal(gm.sh().requests.length, 0, 'and cleared');
  await ann.seat.publish(); await tick();
  assert.equal(bo.sh().vehicles[0].nickname, 'Lucky Mynock', 'which shares it again');
  // Refused: nothing changes.
  ann.answer = 'refuse';
  await bo.seat.ask('vehicle', 'ann_s1', { notes: 'Bo was here' }, 'New notes');
  await tick(6);
  assert.equal(ann.ships.s1.notes, undefined);
  assert.equal(gm.sh().requests.length, 0);
  // Asking about your own ship is pointless, and refused.
  await assert.rejects(ann.seat.ask('vehicle', 'ann_s1', { nickname: 'x' }, ''), /It is yours/);
});

test('the owner is away: a request waits, and the GM can allow it in their place', async () => {
  const { cloud, gm, ann, bo, code } = await table();
  ann.ships.s1 = { id: 's1', key: 'YT1300', nickname: 'Rusty Mynock', shared: true };
  await ann.seat.publish();
  await tick();
  ann.seat.stop();                                  // Ann closes the app
  await bo.seat.ask('vehicle', 'ann_s1', { nickname: 'GM-approved name' }, 'Rename');
  await tick();
  assert.equal(gm.sh().requests[0].status, 'pending');
  await assert.rejects(bo.seat.decide(gm.sh().requests[0].id, true), /Only the owner or the GM/);
  await gm.seat.decide(gm.sh().requests[0].id, true);
  await tick();
  assert.equal(gm.sh().requests[0].status, 'approved', 'waiting for the owner\'s app to apply it');
  // Ann comes back: her device applies it and clears it, without asking.
  const back = person(cloud, 'ann', 'Ann', ann.char);
  back.ships = ann.ships;
  await back.seat.open(code);
  await tick(6);
  assert.equal(back.asked.length, 0);
  assert.equal(back.ships.s1.nickname, 'GM-approved name');
  assert.equal(gm.sh().requests.length, 0);
});

test('companions are shared too, and only their owner changes them', async () => {
  const { cloud, ann, bo, code } = await table();
  ann.comps.k1 = { id: 'k1', itemKey: 'DROIDASTRO', name: 'R5-K9', shared: true };
  await ann.seat.publish();
  await tick();
  assert.deepEqual(bo.sh().companions.map(c => [c.id, c.name, c.owner]), [['ann_k1', 'R5-K9', 'ann']]);
  await assert.rejects(cloud.as('bo').setShared(code, 'companions', 'ann_k1', { name: 'Stolen' }, true), { code: 'permission-denied' });
  // Unsharing takes it away.
  ann.comps.k1.shared = false;
  await ann.seat.publish();
  await tick();
  assert.equal(bo.sh().companions.length, 0);
});

test('a shared companion: anyone marks its damage; new stats wait for the owner', async () => {
  const { cloud, gm, ann, bo, code } = await table();
  ann.comps.k1 = { id: 'k1', itemKey: 'DROIDASTRO', name: 'R5-K9', shared: true };
  await ann.seat.publish();
  await tick();
  // Bo marks wounds and a Critical Injury: everyone sees it, and Ann's copy takes it.
  await bo.seat.compLive('ann_k1', { wCur: 4, crits: [{ id: 'x', roll: 42 }] });
  await tick();
  assert.equal(gm.sh().companions[0].wCur, 4);
  assert.equal(ann.comps.k1.wCur, 4);
  assert.deepEqual(ann.comps.k1.crits, [{ id: 'x', roll: 42 }]);
  // Only the live fields go through without asking.
  await assert.rejects(cloud.as('bo').setShared(code, 'companions', 'ann_k1', { wCur: 1, name: 'Mine now' }, true), { code: 'permission-denied' });
  // A stat change is a request; Ann allows it and her copy changes.
  ann.answer = 'allow';
  await bo.seat.ask('companion', 'ann_k1', { stats: { tier: 'rival', soak: 5 } }, "change R5-K9's stats");
  await tick(6);
  assert.equal(ann.asked.length, 1);
  assert.equal(ann.comps.k1.stats.soak, 5);
  assert.equal(gm.sh().requests.length, 0);
});

test('a GM\'s prep follows them between devices: the newest copy wins', async () => {
  const cloud = new FakeCloud();
  const device = (rev, json) => { const d = { rev, json, got: [] }; d.local = { get: () => ({ rev: d.rev, json: d.json }), set: (j, r) => { d.got.push(d.json); d.json = j; d.rev = r; } }; return d; };
  const desk = device(100, '{"npcs":["Stormtrooper"]}'), phone = device(0, '{}');
  assert.equal(await Cloud.syncGmOnce(cloud.as('gm'), desk.local), 'sent');
  assert.equal(await Cloud.syncGmOnce(cloud.as('gm'), phone.local), 'took');
  assert.equal(phone.json, desk.json);
  assert.equal(phone.rev, 100);
  // The phone edits later; the desk takes that and keeps what it had, once.
  phone.rev = 200; phone.json = '{"npcs":["Stormtrooper","Hutt"]}';
  assert.equal(await Cloud.syncGmOnce(cloud.as('gm'), phone.local), 'sent');
  assert.equal(await Cloud.syncGmOnce(cloud.as('gm'), desk.local), 'took');
  assert.equal(desk.json, phone.json);
  assert.deepEqual(desk.got, ['{"npcs":["Stormtrooper"]}']);
  assert.equal(await Cloud.syncGmOnce(cloud.as('gm'), desk.local), 'same');
  // Nobody else can read it.
  assert.equal(await cloud.as('bo').readGm(), null);
});

test('a player can only share as themself', async () => {
  const { cloud, code } = await table();
  await assert.rejects(cloud.as('bo').setShared(code, 'vehicles', 'ann_fake', { owner: 'ann', key: 'X' }, false), { code: 'permission-denied' });
  await assert.rejects(cloud.as('bo').setShared(code, 'vehicles', 'ann_fake', { owner: 'bo', key: 'X' }, false), { code: 'permission-denied' });
  await assert.rejects(cloud.as('bo').setShared(code, 'requests', 'r1', { from: 'ann', owner: 'gm', status: 'pending' }, false), { code: 'permission-denied' });
});

test('leaving takes your shares and slot with you; closing clears everything', async () => {
  const { cloud, gm, ann, bo, code } = await table();
  ann.ships.s1 = { id: 's1', key: 'YT1300', shared: true };
  await ann.seat.publish();
  await ann.seat.initRoll(1, 1, 'A');
  await bo.seat.initRoll(1, 1, 'B');
  await tick();
  await ann.seat.leaveCampaign(code);
  await tick();
  assert.equal(gm.sh().vehicles.length, 0);
  assert.deepEqual(gm.sh().initiative.map(s => s.id), ['bo']);
  await gm.seat.setDestiny(2, 2);
  await gm.seat.close();
  const left = cloud.db.shared[code];
  assert.deepEqual(Object.values(left).map(col => Object.keys(col).length), Object.values(left).map(() => 0));
});

test('a ship left at the table under an old id goes when its owner next publishes', async () => {
  const { gm, ann, cloud, code } = await table();
  ann.ships.s1 = { id: 's1', key: 'LAAT', shared: true };
  await ann.seat.publish();
  // An older copy of the same ship, under an id this device no longer has.
  await cloud.as('ann').setShared(code, 'vehicles', 'ann_old', { owner: 'ann', ownerName: 'Ann', key: 'LAAT', entryId: 'old' }, false);
  await cloud.as('ann').setShared(code, 'companions', 'ann_oldc', { owner: 'ann', ownerName: 'Ann', itemKey: 'DROID', entryId: 'oldc' }, false);
  await tick();
  assert.equal(gm.sh().vehicles.length, 2);
  await ann.seat.publish();
  await tick();
  assert.deepEqual(gm.sh().vehicles.map(v => v.id), ['ann_s1']);
  assert.equal(gm.sh().companions.length, 0);
});

test('the GM shares ships and companions too, and players ask to change them', async () => {
  const { gm, ann, cloud, code } = await table();
  gm.ships.s1 = { id: 's1', key: 'YT1300', shared: true };
  gm.comps.c1 = { id: 'c1', itemKey: 'DROID', name: 'Rip', shared: true };
  await gm.seat.publish();
  await tick();
  assert.deepEqual(ann.sh().vehicles.map(v => [v.id, v.owner, v.ownerName]), [['gm_s1', 'gm', 'Brandon']]);
  assert.equal(ann.sh().companions.length, 1);
  // A player damages it at once, and the GM's own copy takes it in.
  await ann.seat.shipLive('gm_s1', { htCur: 4 });
  await tick();
  assert.equal(gm.ships.s1.htCur, 4);
  // A rename waits for the GM, as owner.
  gm.answer = 'allow';
  await ann.seat.ask('vehicle', 'gm_s1', { nickname: 'Lucky' }, 'rename it Lucky');
  await tick(8);
  assert.equal(gm.ships.s1.nickname, 'Lucky');
  // The GM may ask a player for a change as well.
  ann.comps.c2 = { id: 'c2', itemKey: 'DROID', name: 'Bit', shared: true };
  await ann.seat.publish();
  await tick();
  await gm.seat.ask('companion', 'ann_c2', { nickname: 'Byte' }, 'rename it Byte');
  await tick();
  assert.equal(ann.asked.length, 1);
  // Unsharing takes it back; closing the table clears the rest.
  gm.ships.s1.shared = false;
  await gm.seat.publishShares();
  await tick();
  assert.equal(ann.sh().vehicles.length, 0);
  await gm.seat.close();
  assert.deepEqual(Object.values(cloud.db.shared[code].companions || {}), []);
});

test('a new table gets what the GM already shares', async () => {
  const cloud = new FakeCloud();
  const gm = person(cloud, 'gm', 'Brandon');
  gm.ships.s1 = { id: 's1', key: 'YT1300', shared: true };
  await gm.seat.create('Table');
  await tick();
  assert.equal(gm.sh().vehicles.length, 1);
});
