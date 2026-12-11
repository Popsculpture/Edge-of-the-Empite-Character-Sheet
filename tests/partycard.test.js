// The party card: the trimmed copy of a character the rest of a campaign may
// read (Sync.card), and how a seat puts it up and takes it down.
const test = require('node:test');
const assert = require('node:assert');
const Sync = require('../app/sync.js');
global.Sync = Sync;
const Cloud = require('../app/cloud.js');
const { FakeCloud } = require('./fake-cloud.js');

const tick = async (n = 3) => { for (let i = 0; i < n; i++) await new Promise(r => setTimeout(r, 0)); };

const hero = () => ({
  id: 'c1', name: 'Mira', speciesKey: 'TWI', careerKey: 'SMUG', specKey: 'SCOUND', characteristics: { brawn: 2 },
  skillPurchases: { COOL: 2 }, talentPurchases: { 'SCOUND:0': true }, forcePowers: {}, woundCur: 3, strainCur: 1,
  crits: [{ id: 'x', roll: 40 }], motivation: 'Ambition', motivationText: 'A long private story',
  obligation: { type: 'Debt', magnitude: 10, detail: 'Owes a Hutt, who must never know where she is' },
  duty: { type: '', deficit: 0 }, morality: { strength: 'Bravery', weakness: 'Anger', score: 62 },
  background: 'Secret past', notes: 'Session notes', contacts: [{ id: 'k', name: 'Fixer' }],
  ledger: [{ amount: 500 }], rolls: [{ s: 1 }], creditsAdjustment: 9000, xpAdjustment: 45, portrait: 'data:image/png;base64,AAAA',
  journal: [{ note: 'x' }], jobs: [{ title: 'x' }], vehicles: [{ key: 'YT' }], companions: [{ id: 'd' }], campaign: 'camp',
  equipment: { weapon: {}, armor: {}, gear: {}, weaponSets: [{ a: 'BLASTER', b: 'KNIFE' }, { a: 'BLASTER', b: 'RIFLE' }] },
  customItems: { CRAFTED: { key: 'CRAFTED', name: 'Made it' }, HIDDEN: { key: 'HIDDEN', name: 'Stowed thing' } },
  juryRigged: [{ cat: 'weapon', key: 'BLASTER' }, { cat: 'weapon', key: 'RIFLE' }],
});
const gear = () => ({
  weapon: { BLASTER: { qty: 1, carry: true, show: true, equip: true, nickname: 'Old Reliable', free: true },
            KNIFE: { qty: 1, carry: true, show: true, equip: false, nickname: '' },
            RIFLE: { qty: 1, carry: false, show: true, equip: false, nickname: '' } },
  armor: { VEST: { qty: 1, carry: true, show: true, equip: true, nickname: '' } },
  gear: { CRAFTED: { qty: 2, carry: true, show: true, equip: false, nickname: '' },
          HIDDEN: { qty: 1, carry: true, show: false, equip: false, nickname: '' },
          GONE: { qty: 0, carry: true, show: true } },
});

test('a card holds who the character is and what they carry, and nothing private', () => {
  const c = Sync.card(hero(), gear());
  assert.equal(c.name, 'Mira');
  assert.deepEqual(c.skillPurchases, { COOL: 2 });
  assert.equal(c.woundCur, 3);
  assert.equal(c.crits.length, 1);
  assert.equal(c.motivation, 'Ambition');
  assert.deepEqual(c.obligation, { type: 'Debt', magnitude: 10, bonusType: '', detail: '' });
  assert.deepEqual(c.morality, { strength: 'Bravery', weakness: 'Anger', score: 62 });
  for (const k of ['background', 'notes', 'contacts', 'ledger', 'rolls', 'creditsAdjustment', 'xpAdjustment', 'portrait',
    'journal', 'jobs', 'vehicles', 'companions', 'campaign', 'motivationText', 'playEquipment', 'player']) {
    assert.equal(k in c, false, k + ' stays on the device');
  }
  assert.equal(JSON.stringify(c).includes('Hutt'), false);
  assert.equal(JSON.stringify(c).includes('9000'), false);
});

test('gear on a card is what is carried and shown, as one layer', () => {
  const c = Sync.card(hero(), gear());
  assert.deepEqual(Object.keys(c.equipment.weapon).sort(), ['BLASTER', 'KNIFE']);
  assert.deepEqual(c.equipment.weapon.BLASTER, { qty: 1, equip: true, nickname: 'Old Reliable' });
  assert.deepEqual(Object.keys(c.equipment.gear), ['CRAFTED']);
  assert.deepEqual(c.equipment.weaponSets, [{ a: 'BLASTER', b: 'KNIFE' }]);
  assert.deepEqual(Object.keys(c.customItems), ['CRAFTED']);
  assert.deepEqual(c.juryRigged, [{ cat: 'weapon', key: 'BLASTER' }]);
});

test('a card with nothing to go on is still a card', () => {
  const c = Sync.card({}, null);
  assert.deepEqual(c.equipment, { weapon: {}, armor: {}, gear: {}, weaponSets: [] });
  assert.deepEqual(c.customItems, {});
});

// A GM and two players at a campaign; each player's card is whatever p.party is.
async function table() {
  const cloud = new FakeCloud();
  const people = {};
  const sit = (uid, name) => {
    const p = { uid, char: { id: 'c-' + uid, name: name + "'s PC" }, party: undefined };
    p.seat = Cloud.createTable({ backend: cloud.as(uid), me: { uid, name }, ui: { changed() {}, note() {} },
      local: { card: () => ({ member: { charId: p.char.id, charName: p.char.name }, sheet: '{}', party: p.party }),
        has: () => false, receive() {}, shares: () => ({ vehicles: [], companions: [] }), merge() {}, apply() {}, ask: () => null } });
    return p;
  };
  const gm = sit('gm', 'Gil'), ann = sit('ann', 'Ann'), bo = sit('bo', 'Bo');
  const id = await gm.seat.create('The Job');
  await tick();
  for (const p of [ann, bo]) { await p.seat.joinInvite(gm.seat.view().invite); await p.seat.open(id); }
  await tick();
  return { cloud, id, gm, ann, bo };
}

test('a seat puts its card up, the party reads it, and private takes it down', async () => {
  const { cloud, id, gm, ann, bo } = await table();
  assert.equal((cloud.db.cards[id] || {}).ann, undefined, 'no card is sent unless the app gives one');
  ann.party = '{"name":"Mira"}';
  await ann.seat.publish();
  assert.equal(cloud.db.cards[id].ann, '{"name":"Mira"}');
  const seen = [], gmSeen = [];
  const stop = bo.seat.openCard('ann', j => seen.push(j));
  gm.seat.openCard('ann', j => gmSeen.push(j));
  await tick();
  assert.equal(seen[seen.length - 1], '{"name":"Mira"}');
  assert.equal(gmSeen[gmSeen.length - 1], '{"name":"Mira"}');
  ann.party = '{"name":"Mira","woundCur":4}';
  await ann.seat.publish(); await tick();
  assert.equal(seen[seen.length - 1], '{"name":"Mira","woundCur":4}', 'it follows the card live');
  ann.party = '';
  await ann.seat.publish(); await tick();
  assert.equal(cloud.db.cards[id].ann, undefined);
  assert.equal(seen[seen.length - 1], null);
  stop();
});

test('nobody outside the campaign reads a card, and it leaves with its owner', async () => {
  const { cloud, id, gm, ann } = await table();
  ann.party = '{"name":"Mira"}';
  await ann.seat.publish();
  const peek = [];
  cloud.as('zed').watchCard(id, 'ann', j => peek.push(j));
  await tick();
  assert.deepEqual(peek, [null]);
  await assert.rejects(cloud.as('zed').putCard(id, '{}'), { code: 'permission-denied' });
  await assert.rejects(cloud.as('ann').putCard(id, 'x'.repeat(200001)), { code: 'permission-denied' });
  await ann.seat.leaveCampaign(id);
  assert.equal((cloud.db.cards[id] || {}).ann, undefined);
});

test('a card the cloud refuses never holds up the seat', async () => {
  const { cloud, id, ann } = await table();
  ann.party = 'x'.repeat(200001);
  ann.char.name = 'Renamed';
  assert.equal(await ann.seat.publish(), true);
  assert.equal(cloud.db.members[id].ann.charName, 'Renamed');
  assert.equal((cloud.db.cards[id] || {}).ann, undefined);
});
