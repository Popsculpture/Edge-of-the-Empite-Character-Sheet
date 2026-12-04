'use strict';
// app/gearplan.js: where each owned item is, what is carried against what
// can be carried, saved loadouts, and what two weapons roll together.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, makeCharacter } = require('./helpers.js');

const app = loadApp();
global.window = { SW: app.SW };
global.Engine = app.Engine;
const GP = require('../app/gearplan.js');
const { Engine, SW } = app;

const byName = (list, name) => {
  const it = list.find(x => x.name === name);
  assert.ok(it, `${name} is in the catalogue`);
  return it;
};
const PISTOL = byName(SW.weapons, 'Blaster Pistol');
const RIFLE = byName(SW.weapons, 'Blaster Rifle');
const VIBRO = byName(SW.weapons, 'Vibroknife');
const PADDED = byName(SW.armor, 'Padded Armor');
const HEAVY = byName(SW.armor, 'Heavy Battle Armor');
const PACK = byName(SW.gear, 'Backpack');
const COMLINK = byName(SW.gear, 'Comlink (handheld)');
const ARM = SW.gear.find(g => g.type === 'Cybernetics' && g.charMod && !g.charModPair);

// A human with a mixed bag: lines are {qty, carry, equip}.
function hero(lines) {
  const s = makeCharacter(app);
  for (const [cat, item, flags] of lines) {
    s.equipment[cat][item.key] = Object.assign({ qty: 1, carry: true, show: true, equip: false }, flags);
  }
  return s;
}
const derive = s => {
  const d = Engine.derive(s);
  assert.ok(d, 'the test character derives');
  return d;
};

test('an item is stowed, carried or equipped, and the two flags follow', () => {
  assert.equal(GP.placeOf({ carry: true, equip: false }), 'carried');
  assert.equal(GP.placeOf({ equip: false }), 'carried', 'carried unless said otherwise');
  assert.equal(GP.placeOf({ carry: false, equip: false }), 'stowed');
  assert.equal(GP.placeOf({ carry: true, equip: true }), 'equipped');
  assert.equal(GP.placeOf({ carry: false, equip: true }), 'equipped', 'the engine counts it as in use, so the page does too');
  for (const place of GP.PLACES) assert.equal(GP.placeOf(GP.flagsFor(place)), place, place + ' round-trips');
  assert.deepEqual(GP.flagsFor('stowed'), { carry: false, equip: false });
  assert.deepEqual(GP.flagsFor('equipped'), { carry: true, equip: true }, 'equipped is always on you');
});

test('weapons and armor can be equipped; gear only when it is worn or installed', () => {
  assert.equal(GP.canEquip('weapon', PISTOL), true);
  assert.equal(GP.canEquip('armor', PADDED), true);
  assert.equal(GP.canEquip('gear', PACK), true, 'a backpack is worn');
  assert.equal(GP.canEquip('gear', COMLINK), false);
  assert.ok(ARM, 'the catalogue has a cybernetic limb');
  assert.equal(GP.canEquip('gear', ARM), true);
  assert.equal(GP.isImplant('gear', ARM), true);
  assert.equal(GP.isImplant('gear', PACK), false);
});

test('with no arrangement the load is the engine\'s own encumbrance', () => {
  const s = hero([
    ['weapon', PISTOL, { equip: true }], ['weapon', RIFLE, {}], ['weapon', VIBRO, { carry: false }],
    ['armor', HEAVY, { equip: true }], ['armor', PADDED, {}],
    ['gear', PACK, { equip: true }], ['gear', COMLINK, { qty: 3 }],
  ]);
  const d = derive(s), L = GP.load(s, d);
  assert.equal(L.total, d.encumbrance);
  assert.equal(L.limit, d.encumbrance_threshold);
  assert.equal(L.byCat.weapon + L.byCat.armor + L.byCat.gear, L.total, 'the parts add up');
  assert.equal(L.armorCut, 3, 'worn armor weighs 3 less');
  assert.equal(L.wornName, HEAVY.name);
  assert.equal(L.bonusTotal, d.enc_threshold_bonus);
  assert.deepEqual(L.bonus.map(b => b.name), [PACK.name]);
  assert.equal(L.limit, 5 + L.brawn + L.bonusTotal, 'the limit is 5 + Brawn + carrying gear');
  assert.ok(L.heaviest.length && L.heaviest[0].total >= L.heaviest[L.heaviest.length - 1].total, 'heaviest first');
  assert.ok(!L.heaviest.some(r => r.key === VIBRO.key), 'a stowed item is not among what is carried');
});

test('stowing sheds weight, and stowing the pack shrinks the limit', () => {
  const s = hero([['weapon', RIFLE, {}], ['armor', HEAVY, { equip: true }], ['gear', PACK, {}]]);
  const d = derive(s), now = GP.load(s, d);
  const light = GP.load(s, d, { ['weapon:' + RIFLE.key]: 'stowed' });
  assert.equal(light.total, now.total - RIFLE.encumbrance);
  const noPack = GP.load(s, d, { ['gear:' + PACK.key]: 'stowed' });
  assert.equal(noPack.limit, now.limit - PACK.encThreshold);
  const unworn = GP.load(s, d, { ['armor:' + HEAVY.key]: 'carried' });
  assert.equal(unworn.total, now.total + 3, 'armor carried rather than worn weighs its full amount');
  assert.equal(unworn.armorCut, 0);
});

test('over the limit: Setback for each point, and the free maneuver at Brawn over', () => {
  const s = hero([['weapon', RIFLE, { qty: 2 }], ['armor', HEAVY, {}]]);
  const d = derive(s), L = GP.load(s, d);
  assert.equal(L.over, L.total > L.limit);
  assert.equal(L.excess, Math.max(0, L.total - L.limit));
  assert.equal(L.noFree, L.excess > 0 && L.excess >= L.brawn);
  const heavy = hero([['weapon', RIFLE, { qty: 6 }]]);
  const H = GP.load(heavy, derive(heavy));
  assert.equal(H.over, true);
  assert.equal(H.noFree, true);
  assert.equal(H.spare, 0);
  const none = hero([]);
  const N = GP.load(none, derive(none));
  assert.equal(N.total, 0);
  assert.equal(N.over, false);
  assert.equal(N.spare, N.limit);
});

test('a loadout remembers where everything was, and says what a switch would move', () => {
  const s = hero([
    ['weapon', PISTOL, { equip: true }], ['weapon', RIFLE, { carry: false }],
    ['armor', PADDED, { equip: true }], ['gear', COMLINK, {}],
  ]);
  const town = { id: 'a', name: 'In town', items: GP.snapshot(s) };
  assert.deepEqual(town.items, {
    ['weapon:' + PISTOL.key]: 'equipped', ['weapon:' + RIFLE.key]: 'stowed',
    ['armor:' + PADDED.key]: 'equipped', ['gear:' + COMLINK.key]: 'carried',
  });
  assert.equal(GP.matches(s, town), true);
  // Arm for a fight: rifle out, pistol holstered.
  s.equipment.weapon[RIFLE.key] = { qty: 1, carry: true, equip: true };
  s.equipment.weapon[PISTOL.key] = { qty: 1, carry: true, equip: false };
  const fight = { id: 'b', name: 'Combat', items: GP.snapshot(s) };
  s.loadouts = [town, fight];
  assert.equal(GP.active(s).id, 'b');
  const moves = GP.changes(s, town);
  assert.deepEqual(moves.map(m => [m.key, m.from, m.to]).sort(), [
    [PISTOL.key, 'carried', 'equipped'], [RIFLE.key, 'equipped', 'stowed'],
  ].sort());
  const d = derive(s);
  const there = GP.load(s, d, GP.arrangement(s, town));
  assert.equal(there.total, GP.load(s, d).total - RIFLE.encumbrance, 'its load is known before switching');
});

test('a loadout copes with gear bought and sold since it was saved', () => {
  const s = hero([['weapon', PISTOL, { equip: true }], ['armor', PADDED, { equip: true }]]);
  const lo = { id: 'a', name: 'Combat', items: GP.snapshot(s) };
  lo.items['weapon:GONE'] = 'equipped';
  s.equipment.weapon[RIFLE.key] = { qty: 1, carry: false, equip: false };
  assert.equal(GP.matches(s, lo), true, 'a new item stays where it is, so nothing moves');
  assert.equal(GP.arrangement(s, lo)['weapon:' + RIFLE.key], 'stowed');
  assert.ok(!('weapon:GONE' in GP.arrangement(s, lo)), 'what is no longer owned is skipped');
  // Two suits both listed as worn: only the first is put on.
  s.equipment.armor[HEAVY.key] = { qty: 1, carry: true, equip: false };
  lo.items['armor:' + HEAVY.key] = 'equipped';
  const to = GP.arrangement(s, lo);
  assert.equal(Object.keys(to).filter(id => id.startsWith('armor:') && to[id] === 'equipped').length, 1);
  // Gear that cannot be worn is carried, whatever the loadout says.
  s.equipment.gear[COMLINK.key] = { qty: 1, carry: true, equip: false };
  lo.items['gear:' + COMLINK.key] = 'equipped';
  assert.equal(GP.arrangement(s, lo)['gear:' + COMLINK.key], 'carried');
});

test('implants stay out of loadouts', () => {
  const s = hero([['weapon', PISTOL, {}], ['gear', ARM, { equip: true }]]);
  assert.ok(!(('gear:' + ARM.key) in GP.snapshot(s)));
  const row = GP.items(s).find(r => r.key === ARM.key);
  assert.equal(row.implant, true);
  assert.equal(row.installed, true);
  const lo = { id: 'a', name: 'X', items: { ['gear:' + ARM.key]: 'stowed' } };
  assert.equal(GP.matches(s, lo), true, 'a loadout cannot pull an implant out');
});

test('saved loadouts are kept tidy', () => {
  const out = GP.tidy([
    { id: 'a', name: '  Combat   ready ', items: { 'weapon:X': 'equipped', 'gear:Y': 'floating' } },
    { id: 'a', name: 'Twice', items: {} },
    { id: 'b', name: '   ', items: {} },
    null, 'junk', { name: 'No id' },
    { id: 'c', name: 'x'.repeat(80), items: null },
  ]);
  assert.deepEqual(out.map(l => l.id), ['a', 'c']);
  assert.equal(out[0].name, 'Combat ready');
  assert.deepEqual(out[0].items, { 'weapon:X': 'equipped' });
  assert.equal(out[1].name.length, 30);
  assert.deepEqual(GP.tidy(undefined), []);
  const many = Array.from({ length: 20 }, (_, i) => ({ id: 'n' + i, name: 'L' + i, items: {} }));
  assert.equal(GP.tidy(many).length, GP.MAX_LOADOUTS);
});

test('two weapons: lower characteristic and rank, 1 harder on one skill, 2 on two', () => {
  const s = hero([['weapon', PISTOL, { qty: 2 }], ['weapon', VIBRO, {}], ['weapon', RIFLE, {}]]);
  const d = { characteristics: { agility: 4, brawn: 2 }, skill_ranks: { RANGLT: 1, MELEE: 3, RANGHVY: 2 } };
  const light = Engine.getSkill('RANGLT'), melee = Engine.getSkill('MELEE');
  assert.ok(light && melee, 'the skill keys this test leans on exist');
  const same = GP.pair(s, d, PISTOL.key, PISTOL.key);
  assert.equal(same.ok, true);
  assert.equal(same.sameSkill, true);
  assert.equal(same.penalty, 1);
  assert.equal(same.prof, 1);
  assert.equal(same.abil, 3);
  const mixed = GP.pair(s, d, PISTOL.key, VIBRO.key);
  assert.equal(mixed.penalty, 2);
  assert.equal(mixed.lowChar, 2, 'Brawn 2 is lower than Agility 4');
  assert.equal(mixed.lowRank, 1);
  assert.equal(mixed.prof + mixed.abil, 2);
  assert.equal(mixed.skillName, light.name, 'the lower-ranked skill is the one rolled');
  assert.deepEqual(mixed.twoHanded, []);
  assert.deepEqual(GP.pair(s, d, PISTOL.key, RIFLE.key).twoHanded, [RIFLE.name], 'a rifle normally takes two hands');
  assert.equal(GP.pair(s, d, VIBRO.key, VIBRO.key).ok, false, 'one knife cannot be in both hands');
  assert.equal(GP.pair(s, d, PISTOL.key, 'NOPE').ok, false);
  s.equipment.weaponSets = [{ a: VIBRO.key, b: PISTOL.key }];
  assert.equal(GP.pair(s, d, PISTOL.key, VIBRO.key).exists, true, 'the same pair the other way round is already saved');
});
