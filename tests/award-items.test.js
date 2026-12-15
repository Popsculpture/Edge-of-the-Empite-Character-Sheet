'use strict';
// Items in a GM's award (app/cloud.js award and tidyAwardItems), under the
// pretend cloud's copy of the rules: Market items by key, and story items
// the GM types in.
const test = require('node:test');
const assert = require('node:assert/strict');

global.Sync = require('../app/sync.js');
const Cloud = require('../app/cloud.js');
const { FakeCloud } = require('./fake-cloud.js');

const tick = async (n = 3) => { for (let i = 0; i < n; i++) await new Promise(r => setTimeout(r, 0)); };
function person(cloud, uid, name, character) {
  const p = { uid, char: character || null, got: [] };
  p.seat = Cloud.createTable({
    backend: cloud.as(uid), me: { uid, name },
    local: {
      has: id => !!p.char && p.char.id === id,
      receive: a => { p.got.push(a); },
      card: () => ({ member: { charId: p.char.id, charName: p.char.name, wound: 0, woundMax: 12, strain: 0, strainMax: 12 }, sheet: JSON.stringify(p.char) }),
    },
    ui: { changed() {}, note() {}, gone() {} },
  });
  p.view = () => p.seat.view();
  return p;
}
async function table() {
  const cloud = new FakeCloud();
  const gm = person(cloud, 'gm', 'Gina');
  const id = await gm.seat.create('Items');
  await tick();
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix' });
  await ann.seat.joinInvite(gm.view().invite);
  await ann.seat.open(id);
  await tick();
  return { cloud, gm, ann, id };
}

test('the item list is tidied: Market items by key, story items by name, ten at most', () => {
  const out = Cloud.tidyAwardItems([
    { cat: 'weapon', key: 'BLASTPIS', name: 'Blaster Pistol', qty: 2 },
    { cat: 'story', name: '  Data   chip ', text: 'Coordinates to a buried ship', qty: '3' },
    { cat: 'gear', key: 'bad key!', name: 'Nope' },
    { cat: 'story', name: '   ' },
    { cat: 'vehicle', key: 'XWING', name: 'Not an item' },
    { cat: 'armor', key: 'PADDED', qty: 500 },
    null,
  ]);
  assert.deepEqual(out, [
    { cat: 'weapon', key: 'BLASTPIS', name: 'Blaster Pistol', qty: 2 },
    { cat: 'story', name: 'Data chip', text: 'Coordinates to a buried ship', qty: 3 },
    { cat: 'armor', key: 'PADDED', name: 'PADDED', qty: 99 },
  ]);
  const many = Array.from({ length: 14 }, (_, i) => ({ cat: 'story', name: 'Thing ' + i }));
  assert.equal(Cloud.tidyAwardItems(many).length, Cloud.AWARD_ITEMS);
});

test('the GM sends items, with or without XP and credits, and the player collects them', async () => {
  const { gm, ann } = await table();
  const items = [{ cat: 'gear', key: 'MEDPAC', name: 'Medpac', qty: 2 }, { cat: 'story', name: 'Key card', text: 'Opens the vault on level 3', qty: 1 }];
  assert.equal(await gm.seat.award(['ann'], 0, 0, 'For the job', items), 1);
  await tick();
  assert.equal(ann.got.length, 1);
  assert.deepEqual(ann.got[0].items, items);
  assert.deepEqual([ann.got[0].xp, ann.got[0].credits, ann.got[0].note], [0, 0, 'For the job']);
  await gm.seat.award(['ann'], 5, 0, '');
  await tick();
  assert.equal(ann.got[1].items, undefined, 'an award with no items carries no list');
  await assert.rejects(gm.seat.award(['ann'], 0, 0, '', []), /Enter some XP, credits or a Morality change, or add an item/);
  await assert.rejects(gm.seat.award(['ann'], 0, 0, '', Array.from({ length: 11 }, () => ({ cat: 'story', name: 'x' }))), /Up to 10 items/);
});

test('the rules keep the item list short, and only the GM sends one', async () => {
  const { cloud, id } = await table();
  const a = extra => Object.assign({ to: 'ann', charId: 'c1', charName: 'Mannix', xp: 0, credits: 0, note: '', from: 'x', at: 1 }, extra);
  const no = { code: 'permission-denied' };
  await assert.rejects(cloud.as('gm').sendAward(id, a({ items: Array.from({ length: 11 }, () => ({ cat: 'story', name: 'x' })) })), no);
  await assert.rejects(cloud.as('gm').sendAward(id, a({ items: 'a medpac' })), no);
  await assert.rejects(cloud.as('ann').sendAward(id, a({ items: [] })), no);
  await cloud.as('gm').sendAward(id, a({ items: [{ cat: 'story', name: 'x' }] }));
});

test('a contact from the Dossiers travels as an award item, with its note and nothing else', async () => {
  assert.deepEqual(Cloud.tidyAwardItems([{ cat: 'contact', name: '  Vosk   Tarren ', text: ' Fixer. Found at the cantina. ', qty: 7, secret: 'works for the Hutts' }, { cat: 'contact', name: '' }]),
    [{ cat: 'contact', name: 'Vosk Tarren', text: 'Fixer. Found at the cantina.', qty: 1 }]);
  const { gm, ann } = await table();
  assert.equal(await gm.seat.award(['ann'], 0, 0, '', [{ cat: 'contact', name: 'Vosk Tarren', text: 'Fixer.', qty: 1 }]), 1);
  await tick();
  assert.equal(ann.got.length, 1);
  assert.deepEqual(ann.got[0].items, [{ cat: 'contact', name: 'Vosk Tarren', text: 'Fixer.', qty: 1 }]);
  assert.deepEqual([ann.got[0].xp, ann.got[0].credits], [0, 0]);
});

test('the GM sends a Morality change, alone or with the rest, within -100 to 100', async () => {
  const { cloud, gm, ann, id } = await table();
  assert.equal(await gm.seat.award(['ann'], 0, 0, 'A correction', [], -10), 1);
  await tick();
  assert.deepEqual([ann.got[0].xp, ann.got[0].credits, ann.got[0].morality, ann.got[0].note], [0, 0, -10, 'A correction']);
  await gm.seat.award(['ann'], 5, 0, '', [], '7');
  await tick();
  assert.deepEqual([ann.got[1].xp, ann.got[1].morality], [5, 7]);
  // No change asked for: the award carries no Morality at all.
  await gm.seat.award(['ann'], 5, 0, '', [], 0);
  await tick();
  assert.equal('morality' in ann.got[2], false);
  await assert.rejects(gm.seat.award(['ann'], 0, 0, '', [], 101), /Morality change must be a whole number/);
  await assert.rejects(gm.seat.award(['ann'], 0, 0, '', [], 2.5), /Morality change must be a whole number/);
  // The cloud refuses one out of range, or one that is not a whole number.
  const base = { to: 'ann', charId: 'c1', charName: 'Mannix', xp: 0, credits: 0, note: '', from: 'Gina', at: 1 };
  await assert.rejects(cloud.as('gm').sendAward(id, Object.assign({}, base, { morality: 500 })), { code: 'permission-denied' });
  await assert.rejects(cloud.as('gm').sendAward(id, Object.assign({}, base, { morality: 'lots' })), { code: 'permission-denied' });
});
