'use strict';
// What a character's talents offer one roll (Engine.checkOptions) and what an
// attack's weapon brings to its damage (Engine.attackProfile).

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, plain } = require('./helpers');

const app = loadApp();
const { Engine, SW } = app;

// Just the parts of a derived character the options read.
function who(talents, extra) {
  return Object.assign({
    talents: Object.entries(talents).map(([name, rank]) => ({ name, rank })),
    skill_ranks: {}, characteristics: { brawn: 3, agility: 4, intellect: 2, cunning: 3, willpower: 2, presence: 2 },
    force_available: 0, talent_choice_slots: [],
  }, extra || {});
}
const ids = o => plain(o.opts.map(x => x.id).sort());
const find = (o, id) => { const x = o.opts.find(it => it.id === id); return x ? plain(x) : undefined; };

test('Sleight of Mind waits on Stealth, ticked, a boost die per rank', () => {
  const d = who({ 'Sleight of Mind': 2 });
  const o = Engine.checkOptions(d, 'Stealth', { seeded: true });
  const s = find(o, 'Sleight of Mind');
  assert.deepEqual(s.fx, [['boost', 2]]);
  assert.equal(s.auto, true);
  assert.match(s.when, /immune to Force powers/);
  assert.equal(Engine.checkOptions(d, 'Perception', { seeded: true }).opts.length, 0);
});

test('a Force talent owned without a Force rating offers nothing', () => {
  const d = who({}, { talents: [{ name: 'Sleight of Mind', rank: 1, inert: true }] });
  assert.equal(Engine.checkOptions(d, 'Stealth', {}).opts.length, 0);
});

test('the always-on boosts are marked as already in a skill row, and offered on an attack', () => {
  const d = who({ Stalker: 1, 'Combat Veteran': 2 }, { skill_ranks: { BRAWL: 1 } });
  assert.equal(find(Engine.checkOptions(d, 'Stealth', { seeded: true }), 'Stalker').included, true);
  const atk = find(Engine.checkOptions(d, 'Brawl', { combat: true, scale: 'personal' }), 'Combat Veteran');
  assert.equal(atk.included, undefined);
  assert.deepEqual(atk.fx, [['boost', 2]]);
  assert.equal(atk.auto, true);
});

test('setback removers come ready ticked for their skills', () => {
  const d = who({ 'Keen Eyed': 2, Researcher: 1 });
  assert.deepEqual(find(Engine.checkOptions(d, 'Perception', {}), 'Keen Eyed').fx, [['setback', 2]]);
  assert.ok(find(Engine.checkOptions(d, 'Xenology', {}), 'Researcher'), 'every Knowledge skill');
});

test('attack talents show only on attacks, and only with the right weapons', () => {
  const d = who({ 'Point Blank': 2, Barrage: 1, 'Targeted Blow': 1, 'Quick Strike': 1, 'Dead to Rights': 1 });
  const pistol = Engine.checkOptions(d, 'Ranged - Light', { combat: true, scale: 'personal' });
  assert.deepEqual(ids(pistol), ['Aim', 'Point Blank', 'Quick Strike', 'Targeted Blow']);
  assert.deepEqual(find(pistol, 'Point Blank').fx, [['damage', 2]]);
  assert.deepEqual(find(pistol, 'Targeted Blow').fx, [['damage', 4]], 'Agility 4');
  const rifle = Engine.checkOptions(d, 'Ranged - Heavy', { combat: true, scale: 'personal' });
  assert.ok(ids(rifle).includes('Barrage'));
  const turret = Engine.checkOptions(d, 'Gunnery', { combat: true, scale: 'vehicle' });
  assert.deepEqual(ids(turret), ['Aim', 'Dead to Rights', 'Quick Strike'], 'Barrage and Targeted Blow are personal-scale only');
  assert.deepEqual(find(turret, 'Dead to Rights').fx, [['damage', 2]], 'half of Agility 4');
  // A skill check is not an attack.
  assert.equal(Engine.checkOptions(d, 'Ranged - Light', {}).opts.length, 0);
});

test('the improved Dead to Rights replaces the plain one', () => {
  const d = who({ 'Dead to Rights': 1, 'Improved Dead to Rights': 1 });
  const o = Engine.checkOptions(d, 'Gunnery', { combat: true, scale: 'vehicle' });
  assert.deepEqual(ids(o), ['Aim', 'Improved Dead to Rights']);
  assert.deepEqual(find(o, 'Improved Dead to Rights').fx, [['damage', 4]]);
});

test('Deadly Accuracy adds the ranks of the skill it was aimed at', () => {
  const d = who({ 'Deadly Accuracy': 1 }, {
    skill_ranks: { RANGLT: 3, MELEE: 2 },
    talent_choice_slots: [{ talent: 'Deadly Accuracy', chosen: 'RANGLT' }],
  });
  assert.deepEqual(find(Engine.checkOptions(d, 'Ranged - Light', { combat: true, scale: 'personal' }), 'Deadly Accuracy').fx, [['damage', 3]]);
  assert.equal(find(Engine.checkOptions(d, 'Melee', { combat: true, scale: 'personal' }), 'Deadly Accuracy'), undefined);
});

test('a talent whose number would be zero is left out; "up to your ranks" is a stepper', () => {
  const d = who({ Ambush: 1, 'Frenzied Attack': 3 }, { skill_ranks: { STEAL: 0 } });
  const o = Engine.checkOptions(d, 'Melee', { combat: true, scale: 'personal' });
  assert.equal(find(o, 'Ambush'), undefined, 'no Stealth ranks, no extra damage');
  const f = find(o, 'Frenzied Attack');
  assert.equal(f.max, 3);
  assert.deepEqual(f.fx, [['upgrade', 1]]);
  assert.equal(f.cost, '1 strain each');
});

test('initiative talents show on initiative checks only', () => {
  const d = who({ 'Rapid Reaction': 2, 'Get The Drop': 1 }, { skill_ranks: { STEAL: 2 } });
  assert.deepEqual(ids(Engine.checkOptions(d, 'Vigilance', { init: true, seeded: true })), ['Get The Drop', 'Rapid Reaction']);
  assert.equal(Engine.checkOptions(d, 'Vigilance', { seeded: true }).opts.length, 0);
});

test('other owned talents that name the skill are listed to read, but not ones used against you', () => {
  const owned = ['Lose Them', 'Baleful Gaze', 'Sleight of Mind'].filter(n => SW.talents.some(t => t.name === n));
  assert.equal(owned.length, 3, 'the test talents exist in the data');
  const d = who({ 'Lose Them': 1, 'Baleful Gaze': 1, 'Sleight of Mind': 1 });
  assert.deepEqual(plain(Engine.checkOptions(d, 'Stealth', {}).info), ['Lose Them']);
  assert.deepEqual(plain(Engine.checkOptions(d, 'Coercion', {}).info), [], 'Baleful Gaze is used when you are attacked');
});

test('a weapon that adds Brawn counts it, and its qualities come along', () => {
  const dagger = SW.weapons.find(w => w.key === 'AKRABDAG');
  const p = plain(Engine.attackProfile(who({}), dagger, { scale: 'personal' }));
  assert.equal(p.base, 4, 'Brawn 3 + 1');
  assert.deepEqual(p.parts, [['Brawn', 3], ['Weapon', 1]]);
  assert.equal(p.pierce, 3);
  assert.equal(p.vehicle, false);
  const launcher = SW.vehicleWeapons.find(w => w.key === 'AFCML');
  const v = plain(Engine.attackProfile(who({}), launcher, { scale: 'vehicle' }));
  assert.deepEqual([v.base, v.breach, v.blast, v.vehicle], [6, 4, 4, true]);
  assert.equal(Engine.attackProfile(who({}), { damage: '-' }, {}), null);
});

test('an attack brings its Crit rating, every quality, and Lethal Blows for the crit roll', () => {
  const flamer = SW.weapons.find(w => w.key === 'FIRECALLFLAMEPROJ');
  const p = plain(Engine.attackProfile(who({ 'Lethal Blows': 2 }), flamer, { scale: 'personal' }));
  assert.equal(p.crit, 2);
  assert.deepEqual(p.quals, [['BLAST', 2], ['BURN', 2], ['PIERCE', 2], ['VICIOUS', 3]]);
  assert.deepEqual(p.critPlus, [['Lethal Blows', 20]]);
  const launcher = SW.vehicleWeapons.find(w => w.key === 'AFCML');
  const v = plain(Engine.attackProfile(who({ 'Lethal Blows': 2 }), launcher, { scale: 'vehicle' }));
  assert.equal(v.crit, 3);
  assert.deepEqual(v.critPlus, [], 'Lethal Blows is for Critical Injuries, not ship hits');
});

test('every quality the dice tray can price after a hit is a real quality', () => {
  const keys = new Set(Object.keys(SW.weaponQualities));
  for (const k of ['AUTOFIRE', 'LINKED', 'BLAST', 'BURN', 'CONCUSSIVE', 'DISORIENT', 'ENSNARE', 'GUIDED', 'KNOCKDOWN',
    'STUN', 'STUNDROID', 'SUNDER', 'TRACTOR', 'LIMITEDAMMO', 'SLOWFIRING', 'VICIOUS', 'VICIOUSDROID']) assert.ok(keys.has(k), k);
  for (const [k, q] of Object.entries(SW.weaponQualities)) if (k !== 'STAGGER') assert.ok(q.desc, `${k} has a description`);
});
