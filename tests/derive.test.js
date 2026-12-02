'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, plain, makeCharacter } = require('./helpers');

const app = loadApp();
const { Engine: E, SW } = app;

const flags = (...on) => { const a = Array(20).fill(false); for (const i of on) a[i] = true; return a; };

test('nothing is derived until a species is chosen', () => {
  assert.equal(E.derive(app.defaultState()), null);
});

test('a fresh Human starts at the printed thresholds, XP and credits', () => {
  const d = E.derive(makeCharacter(app));
  assert.equal(d.wound_threshold, 12);    // 10 + Brawn 2
  assert.equal(d.strain_threshold, 12);   // 10 + Willpower 2
  assert.equal(d.soak, 2);                // Brawn 2, no armor
  assert.equal(d.starting_xp, 110);
  assert.equal(d.xp_spent, 0);
  assert.equal(d.xp_remaining, 110);
  assert.equal(d.starting_credits, 500);
  assert.equal(d.credits_remaining, 500);
  assert.equal(d.encumbrance_threshold, 7);   // Brawn 2 + 5
  assert.equal(d.force_rating, 0);
});

test('every species derives thresholds from its own base and governing stat', () => {
  for (const sp of SW.species) {
    const d = E.derive(makeCharacter(app, { speciesKey: sp.key }));
    assert.ok(d, sp.key + ' derives');
    const wt = sp[(sp.wound_threshold_stat || 'Brawn').toLowerCase()];
    const st = sp[(sp.strain_threshold_stat || 'Willpower').toLowerCase()];
    assert.equal(d.wound_threshold - d.talent_stat_bonuses.wound, sp.wound_threshold + wt, sp.key + ' wounds');
    assert.equal(d.strain_threshold - d.talent_stat_bonuses.strain, sp.strain_threshold + st, sp.key + ' strain');
    assert.equal(d.starting_xp, sp.starting_xp, sp.key + ' starting XP');
    assert.equal(d.xp_spent, 0, sp.key + ' has spent nothing yet');
  }
});

test('raising Brawn costs XP and lifts wounds, soak and encumbrance', () => {
  const s = makeCharacter(app);
  s.characteristics.brawn = 3;
  const d = E.derive(s);
  assert.equal(d.xp_spent, 30);
  assert.equal(d.xp_remaining, 80);
  assert.equal(d.wound_threshold, 13);
  assert.equal(d.soak, 3);
  assert.equal(d.encumbrance_threshold, 8);
  assert.equal(d.strain_threshold, 12, 'strain follows Willpower, not Brawn');
});

test('XP spent adds up characteristics, skills, talents and specializations', () => {
  const s = makeCharacter(app);
  s.characteristics.agility = 3;                    // 30
  s.skillPurchases = { PILOTSP: [5, 10] };          // 15
  s.talentPurchases = { pilot: flags(0, 4) };       // 5 + 10
  s.extraSpecKeys = ['gunner'];                     // 20
  const d = E.derive(s);
  assert.equal(d.talent_xp, 15);
  assert.equal(d.skill_xp, 15);
  assert.equal(d.spec_xp, 20);
  assert.equal(d.xp_spent, 80);
  assert.equal(d.xp_remaining, 30);
});

test('XP awarded in play is spendable on top of the starting allotment', () => {
  const s = makeCharacter(app);
  s.xpAdjustment = 25;
  const d = E.derive(s);
  assert.equal(d.starting_xp, 110);
  assert.equal(d.xp_remaining, 135);
});

test('extra Obligation buys XP or credits, whichever was chosen', () => {
  const s = makeCharacter(app);
  s.obligation = { type: 'Debt', magnitude: 20, bonusType: 'xp', detail: '' };
  let d = E.derive(s);
  assert.equal(d.starting_xp, 120);
  assert.equal(d.starting_credits, 500);

  s.obligation.bonusType = 'credits';
  d = E.derive(s);
  assert.equal(d.starting_xp, 110);
  assert.equal(d.starting_credits, 3000);

  s.obligation.magnitude = 15;
  assert.equal(E.derive(s).starting_credits, 1500);

  s.obligation.bonusType = '';
  d = E.derive(s);
  assert.equal(d.starting_xp, 110);
  assert.equal(d.starting_credits, 500);
});

test('extra Duty buys XP on an Age of Rebellion character', () => {
  const s = makeCharacter(app, { game: 'aor' });
  s.duty = { type: 'Combat Victory', deficit: 10, bonusType: 'xp' };
  assert.equal(E.derive(s).starting_xp, 120);
});

test('starting Obligation and Duty follow the size of the party', () => {
  assert.equal(E.startingOmsValue(2), 20);
  assert.equal(E.startingOmsValue(3), 15);
  assert.equal(E.startingOmsValue(4), 10);
  assert.equal(E.startingOmsValue(5), 10);
  assert.equal(E.startingOmsValue(6), 5);
  assert.equal(E.startingOmsValue(undefined), 10);
});

test('the Obligation options can be combined, each granting its own bonus', () => {
  const s = makeCharacter(app);
  s.obligation = { type: 'Debt', base: 20, magnitude: 40, options: ['xp10', 'cr2500'], bonusType: '', detail: '' };
  let d = E.derive(s);
  assert.equal(d.starting_xp, 120);
  assert.equal(d.starting_credits, 3000);
  assert.equal(E.omsOptionsCost(s.obligation.options), 20);

  s.obligation.options = ['xp5', 'cr1000'];
  d = E.derive(s);
  assert.equal(d.starting_xp, 115);
  assert.equal(d.starting_credits, 1500);

  s.obligation.options = [];
  d = E.derive(s);
  assert.equal(d.starting_xp, 110);
  assert.equal(d.starting_credits, 500);
});

test('a Force and Destiny character takes one Morality option', () => {
  const s = makeCharacter(app, { game: 'fad', career: 'Mystic', specKey: 'advisor' });
  const base = E.derive(s).starting_xp;
  const cases = { xp10: [10, 500], cr2500: [0, 3000], both: [5, 1500], light: [0, 500], dark: [0, 500], '': [0, 500] };
  for (const [option, [xp, credits]] of Object.entries(cases)) {
    s.morality = { strength: '', weakness: '', score: 50, option };
    const d = E.derive(s);
    assert.equal(d.starting_xp, base + xp, option);
    assert.equal(d.starting_credits, credits, option);
  }
});

test('Knight-level play adds 150 XP, a higher skill cap, and gear or a lightsaber', () => {
  const s = makeCharacter(app);
  assert.equal(E.skillCreationMax(s), 2);
  s.knightLevel = true;
  s.knightGear = 'credits';
  let d = E.derive(s);
  assert.equal(d.starting_xp, 260);
  assert.equal(d.starting_credits, 9500);
  assert.equal(E.skillCreationMax(s), 3);
  s.knightGear = 'saber';
  d = E.derive(s);
  assert.equal(d.starting_xp, 260);
  assert.equal(d.starting_credits, 500);
});

test('group resources: a base adds credits, a holocron adds career skills', () => {
  const s = makeCharacter(app, { game: 'aor' });
  s.groupResource = { key: 'base' };
  assert.equal(E.derive(s).starting_credits, 1500);
  s.groupResource = { key: 'holocron', skills: ['XEN', 'SURV'] };
  assert.equal(E.derive(s).starting_credits, 500);
  const set = E.careerSkillSet(s);
  assert.ok(set.has('XEN') && set.has('SURV'));
  for (const pair of SW.creationTables.holocron) {
    for (const name of pair) assert.ok(SW.skills.some(sk => sk.name === name), name);
  }
});

test('Toughened adds 2 wounds and Grit 1 strain per rank', () => {
  const s = makeCharacter(app, { game: 'fad', career: 'Mystic', specKey: 'advisor' });
  const names = E.treeTalentNames(E.getSpec('advisor'));
  const idx = n => names.map((x, i) => (x === n ? i : -1)).filter(i => i >= 0);
  const toughened = idx('Toughened'), grit = idx('Grit');
  assert.ok(toughened.length && grit.length);

  const base = E.derive(s);
  s.talentPurchases = { advisor: flags(...toughened, ...grit) };
  const d = E.derive(s);
  assert.equal(d.wound_threshold, base.wound_threshold + 2 * toughened.length);
  assert.equal(d.strain_threshold, base.strain_threshold + grit.length);
  assert.equal(d.talent_stat_bonuses.wound, 2 * toughened.length);
  assert.equal(d.talent_stat_bonuses.strain, grit.length);
});

// -- Equipment ---------------------------------------------------------------
const plainArmor = () => SW.armor.find(a =>
  a.soak >= 1 && typeof a.price === 'number' && a.price > 0 && a.price <= 500 && !a.defense);

test('armor adds soak only while equipped', () => {
  const armor = plainArmor();
  assert.ok(armor, 'expected a cheap soak-only armor in the catalog');
  const s = makeCharacter(app);

  s.equipment.armor[armor.key] = { qty: 1, equip: false };
  let d = E.derive(s);
  assert.equal(d.armor_soak, 0);
  assert.equal(d.worn_armor, null);

  s.equipment.armor[armor.key].equip = true;
  d = E.derive(s);
  assert.equal(d.worn_armor, armor.key);
  assert.equal(d.armor_soak, armor.soak);
  assert.equal(d.soak, 2 + armor.soak);
});

test('creation purchases come off starting credits, free items do not', () => {
  const armor = plainArmor();
  const s = makeCharacter(app);
  s.equipment.armor[armor.key] = { qty: 2 };
  let d = E.derive(s);
  assert.equal(d.credits_spent, armor.price * 2);
  assert.equal(d.credits_remaining, 500 - armor.price * 2);

  s.equipment.armor[armor.key].free = true;
  d = E.derive(s);
  assert.equal(d.credits_spent, 0);
});

test('items bought in play are owned but not re-charged against starting credits', () => {
  const armor = plainArmor();
  const s = makeCharacter(app);
  s.playEquipment.armor[armor.key] = { qty: 1, equip: true };
  const d = E.derive(s);
  assert.equal(d.credits_spent, 0);
  assert.equal(d.armor_soak, armor.soak);
});

test('play-mode quantities layer over creation stock and never go below zero', () => {
  const s = makeCharacter(app);
  s.equipment.gear.X = { qty: 2, carry: false, nickname: 'Old' };
  s.playEquipment.gear.X = { qty: -1 };
  assert.deepEqual(plain(E.mergedLine(s, 'gear', 'X')),
    { qty: 1, free: false, carry: false, show: true, equip: false, nickname: 'Old' });

  // A play-line flag wins only where the play line actually sets one.
  s.playEquipment.gear.X = { qty: 1, nickname: 'New' };
  const line = E.mergedLine(s, 'gear', 'X');
  assert.equal(line.qty, 3);
  assert.equal(line.nickname, 'New');
  assert.equal(line.carry, false);

  s.playEquipment.gear.X = { qty: -5 };
  assert.equal(E.mergedLine(s, 'gear', 'X').qty, 0);
  assert.deepEqual(plain(E.mergedEquipment(s).gear), {}, 'sold-out lines drop out of the inventory');
  assert.equal(E.mergedLine(s, 'gear', 'NOPE'), null);
});

test('the fleet is creation ships not yet sold, then ships bought in play', () => {
  const s = makeCharacter(app);
  s.vehicles = [{ id: 'a', key: 'K1' }, { id: 'b', key: 'K2', soldInPlay: true }];
  s.playVehicles = [{ id: 'c', key: 'K3' }];
  assert.deepEqual(plain(E.mergedFleet(s)), [
    { source: 'creation', id: 'a', key: 'K1' },
    { source: 'play', purchased: true, id: 'c', key: 'K3' },
  ]);
});

test('a mount\'s quality values replace the weapon\'s, and 0 removes one', () => {
  const weapon = { qualities: [{ key: 'LINKED', count: 3 }, { key: 'LIMITEDAMMO', count: 3 }, { key: 'ION' }] };
  const mount = { qualities: [{ key: 'LIMITEDAMMO', count: 8 }, { key: 'LINKED', count: 0 }, { key: 'BREACH', count: 4 }] };
  assert.deepEqual(plain(E.mountQualities(weapon, mount)),
    [{ key: 'LIMITEDAMMO', count: 8 }, { key: 'ION' }, { key: 'BREACH', count: 4 }]);
  assert.deepEqual(plain(E.mountQualities(weapon, {})), plain(weapon.qualities));
});

test('a mount can override its weapon\'s damage, crit and range', () => {
  const weapon = { name: 'Gun', damage: 7, crit: 4, range: 'Medium', qualities: [{ key: 'ION' }] };
  const p = E.mountProfile(weapon, { damage: 8, range: 'Long', qualities: [] });
  assert.deepEqual(plain([p.name, p.damage, p.crit, p.range]), ['Gun', 8, 4, 'Long']);
  assert.equal(weapon.damage, 7);   // the shared weapon is left alone
  assert.equal(E.mountProfile(weapon, {}).damage, 7);
});

test('a vehicle with alternative weapons carries only the one chosen', () => {
  const v = E.getVehicle('M3ASCYK');
  const groups = E.vehicleWeaponOptions(v);
  assert.equal(groups.forward.length, 4);
  const first = E.activeVehicleMounts(v, {});
  assert.equal(first.length, 1);
  assert.equal(first[0].mount.key, 'LASERLT');
  assert.equal(first[0].choices.length, 4);
  const torp = E.activeVehicleMounts(v, { weaponChoices: { forward: groups.forward[2] } });
  assert.equal(torp[0].mount.key, 'PTL');
  // A stale or foreign pick falls back to the first option.
  assert.equal(E.activeVehicleMounts(v, { weaponChoices: { forward: 99 } })[0].mount.key, 'LASERLT');
  // Fixed mounts are always present.
  const petard = E.activeVehicleMounts(E.getVehicle('T2EPETARD'), {});
  assert.deepEqual(plain(petard.map(x => x.mount.key)), ['DEMOGUN', 'AUTOBLAST', 'TRACTLT']);
});
