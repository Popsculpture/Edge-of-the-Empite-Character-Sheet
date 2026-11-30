'use strict';
// A GM's table (app/cloud.js createTable), played out with a pretend cloud
// that applies the same access rules as firestore.rules: a GM, two players,
// and a stranger who only has the code.
const test = require('node:test');
const assert = require('node:assert/strict');

global.Sync = require('../app/sync.js');
const Cloud = require('../app/cloud.js');
const { FakeCloud } = require('./fake-cloud.js');

const tick = () => new Promise(r => setTimeout(r, 0));

// One person at one device.
function person(cloud, uid, name, character) {
  const p = { uid, name, char: character || null, notes: [], changes: 0, saved: null };
  p.seat = Cloud.createTable({
    backend: cloud.as(uid),
    me: { uid, name },
    local: {
      card: () => ({
        member: { charId: p.char.id, charName: p.char.name, wound: p.char.wound, woundMax: 14, strain: p.char.strain || 0, strainMax: 12, portrait: p.char.portrait || '' },
        sheet: JSON.stringify(p.char),
      }),
    },
    ui: { changed: () => { p.changes++; }, note: t => p.notes.push(t) },
    remember: { get: () => p.saved, set: v => { p.saved = v; } },
    rand: p.rand,
  });
  p.view = () => p.seat.view();
  p.names = () => p.view().members.map(m => m.charName);
  return p;
}

test('a join code is eight unmistakable characters, shown in two halves', () => {
  for (let i = 0; i < 50; i++) assert.match(Cloud.newCode(), /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/);
  assert.equal(Cloud.showCode('K7M2QX9P'), 'K7M2-QX9P');
  assert.equal(Cloud.tidyCode(' k7m2-qx9p '), 'K7M2QX9P');
});

test('a GM starts a table and players join with the code', async () => {
  const cloud = new FakeCloud();
  const gm = person(cloud, 'gm', 'Brandon');
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 2, portrait: 'PIC-A' });
  const bo = person(cloud, 'bo', 'Bo', { id: 'c2', name: 'Zed', wound: 0 });

  const code = await gm.seat.create('  Friday   night ');
  assert.equal(gm.view().table.name, 'Friday night');
  assert.equal(gm.view().table.role, 'gm');
  assert.deepEqual(gm.saved, { id: code, role: 'gm' });

  assert.equal(await ann.seat.join(code.slice(0, 4).toLowerCase() + '-' + code.slice(4)), 'player');
  await bo.seat.join(code);
  await tick();
  assert.deepEqual(gm.names(), ['Mannix', 'Zed']);
  assert.deepEqual(ann.names(), ['Mannix', 'Zed'], 'players see the party');
  assert.equal(ann.view().table.gmName, 'Brandon');
  const seat = gm.view().members.find(m => m.uid === 'ann');
  assert.equal(seat.name, 'Ann');
  assert.equal(seat.wound, 2);
  assert.equal(seat.portrait, 'PIC-A');
});

test('a bad or unknown code is refused with words a player can use', async () => {
  const cloud = new FakeCloud();
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 0 });
  await assert.rejects(ann.seat.join('ABC'), /8 letters and numbers/);
  await assert.rejects(ann.seat.join('ZZZZ-ZZZZ'), /No table has that code/);
  assert.equal(ann.view().table, null);
  const gm = person(cloud, 'gm', 'Brandon');
  await assert.rejects(gm.seat.create('   '), /Give the table a name/);
});

test('a change to the character reaches the table; an unchanged one is not sent again', async () => {
  const cloud = new FakeCloud();
  const gm = person(cloud, 'gm', 'Brandon');
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 2, portrait: 'PIC-A' });
  const code = await gm.seat.create('Table');
  await ann.seat.join(code);
  const before = cloud.writes;
  assert.equal(await ann.seat.publish(), false, 'nothing changed');
  assert.equal(cloud.writes, before);
  ann.char.wound = 9;
  assert.equal(await ann.seat.publish(), true);
  await tick();
  const seat = gm.view().members.find(m => m.uid === 'ann');
  assert.equal(seat.wound, 9);
  assert.equal(seat.portrait, 'PIC-A', 'the portrait is not resent, and is not lost');
});

test('the GM can read a player\'s whole sheet, live; another player cannot', async () => {
  const cloud = new FakeCloud();
  const gm = person(cloud, 'gm', 'Brandon');
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 2, secret: 'owes the Hutts' });
  const bo = person(cloud, 'bo', 'Bo', { id: 'c2', name: 'Zed', wound: 0 });
  const code = await gm.seat.create('Table');
  await ann.seat.join(code);
  await bo.seat.join(code);
  const seen = [];
  const stop = gm.seat.openSheet('ann', json => seen.push(json && JSON.parse(json)));
  await tick();
  assert.equal(seen.at(-1).secret, 'owes the Hutts');
  ann.char.wound = 5;
  await ann.seat.publish();
  await tick();
  assert.equal(seen.at(-1).wound, 5, 'the open sheet follows the player');
  stop();
  // A player asking for another player's sheet gets nothing.
  const peek = [];
  bo.seat.openSheet('ann', json => peek.push(json));
  cloud.as('bo').watchSheet(code, 'ann', json => peek.push(json));
  await tick();
  assert.deepEqual(peek, [null]);
  // And what the party sees of Ann carries no sheet.
  assert.equal('secret' in bo.view().members.find(m => m.uid === 'ann'), false);
});

test('someone with only the code can see the table exists, and nothing else', async () => {
  const cloud = new FakeCloud();
  const gm = person(cloud, 'gm', 'Brandon');
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 2 });
  const code = await gm.seat.create('Table');
  await ann.seat.join(code);
  const stranger = cloud.as('nobody');
  assert.equal((await stranger.getTable(code)).name, 'Table');
  await assert.rejects(stranger.getMember(code, 'ann'), { code: 'permission-denied' });
  let gone = false, got = false;
  stranger.watchMembers(code, () => { got = true; }, () => { gone = true; });
  await tick();
  assert.equal(got, false);
  assert.equal(gone, true);
  await assert.rejects(stranger.removeMember(code, 'ann'), { code: 'permission-denied' });
  await assert.rejects(stranger.closeTable(code, ['ann']), { code: 'permission-denied' });
});

test('leaving, being removed, and the table closing', async () => {
  const cloud = new FakeCloud();
  const gm = person(cloud, 'gm', 'Brandon');
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 2 });
  const bo = person(cloud, 'bo', 'Bo', { id: 'c2', name: 'Zed', wound: 0 });
  const cy = person(cloud, 'cy', 'Cy', { id: 'c3', name: 'Vex', wound: 0 });
  const code = await gm.seat.create('Table');
  await ann.seat.join(code); await bo.seat.join(code); await cy.seat.join(code);
  await tick();
  // Ann leaves.
  await ann.seat.leave();
  await tick();
  assert.equal(ann.view().table, null);
  assert.equal(ann.saved, null);
  assert.deepEqual(gm.names(), ['Vex', 'Zed']);
  assert.equal(cloud.db.sheets[code].ann, undefined, 'her sheet goes with her');
  // The GM removes Bo.
  await gm.seat.remove('bo');
  await tick();
  assert.equal(bo.view().table, null);
  assert.match(bo.notes.at(-1), /no longer at that table/);
  assert.equal(bo.notes.length, 1, 'told once');
  // A player cannot remove another, or close the table.
  await cy.seat.remove('gm');
  await cy.seat.close();
  assert.ok(cloud.db.tables[code], 'still open');
  // The GM closes it.
  await gm.seat.close();
  await tick();
  assert.equal(gm.view().table, null);
  assert.equal(cy.view().table, null);
  assert.equal(cy.notes.length, 1);
  assert.equal(cloud.db.tables[code], undefined);
  assert.deepEqual(cloud.db.members[code], {});
});

test('a device comes back to its table, unless the seat or the table is gone', async () => {
  const cloud = new FakeCloud();
  const gm = person(cloud, 'gm', 'Brandon');
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 2 });
  const code = await gm.seat.create('Table');
  await ann.seat.join(code);
  // Ann reloads the page: a new seat with the same memory, and a wound taken meanwhile.
  const again = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 6 });
  again.saved = ann.saved;
  await again.seat.resume();
  await tick();
  assert.equal(again.view().table.role, 'player');
  assert.equal(gm.view().members[0].wound, 6, 'and shows the table how she stands now');
  // The GM reloads too.
  const gm2 = person(cloud, 'gm', 'Brandon');
  gm2.saved = gm.saved;
  await gm2.seat.resume();
  assert.equal(gm2.view().table.role, 'gm');
  // Removed while away: no seat to come back to, and she is not put back.
  await gm.seat.remove('ann');
  const later = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 6 });
  later.saved = { id: code, role: 'player' };
  await later.seat.resume();
  assert.equal(later.view().table, null);
  assert.equal(later.saved, null);
  assert.equal(cloud.db.members[code].ann, undefined);
  // The GM opening their own code sits down as GM, not as a player.
  const gm3 = person(cloud, 'gm', 'Brandon', { id: 'c9', name: 'GM PC', wound: 0 });
  assert.equal(await gm3.seat.join(code), 'gm');
  assert.equal(cloud.db.members[code].gm, undefined);
});
