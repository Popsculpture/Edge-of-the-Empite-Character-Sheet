'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, plain, makeCharacter } = require('./helpers');

const app = loadApp();
const { Engine: E } = app;

test('raising a characteristic costs ten times the new rank', () => {
  assert.equal(E.xpToRaise(2), 30);
  assert.equal(E.xpToRaise(4), 50);
});

test('totalCharXp sums every rank bought above the species base', () => {
  const base = { brawn: 2, agility: 2, intellect: 2, cunning: 2, willpower: 2, presence: 2 };
  assert.equal(E.totalCharXp(base, base), 0);
  assert.equal(E.totalCharXp(base, { ...base, brawn: 3 }), 30);
  assert.equal(E.totalCharXp(base, { ...base, brawn: 4 }), 30 + 40);
  assert.equal(E.totalCharXp(base, { ...base, brawn: 3, agility: 4 }), 30 + 30 + 40);
  // A species that starts at 1 pays for rank 2 as well.
  assert.equal(E.totalCharXp({ ...base, presence: 1 }, { ...base, presence: 3 }), 20 + 30);
});

test('skill ranks cost five times the new rank, plus 5 off-career', () => {
  assert.equal(E.skillCostToRaise(1, true), 5);
  assert.equal(E.skillCostToRaise(3, true), 15);
  assert.equal(E.skillCostToRaise(1, false), 10);
  assert.equal(E.skillCostToRaise(5, false), 30);
});

test('free picks give ranks, and a skill picked from both lists gets two', () => {
  const s = makeCharacter(app);
  s.freeCareerSkillPicks = ['PILOTSP', 'COOL'];
  s.specBonusSkillPicks = ['PILOTSP'];
  assert.equal(E.skillFreeRanks(s, 'PILOTSP'), 2);
  assert.equal(E.skillFreeRanks(s, 'COOL'), 1);
  assert.equal(E.skillFreeRanks(s, 'MECH'), 0);
  assert.equal(E.skillOwnedRank(s, 'PILOTSP'), 2);
});

test('next skill rank is priced by career status and stops at the cap', () => {
  const s = makeCharacter(app);
  const career = E.careerSkillSet(s);
  assert.ok(career.has('PILOTSP'), 'Piloting (Space) is an Ace career skill');
  const offCareer = app.SW.skills.find(k => !career.has(k.key)).key;

  assert.equal(E.skillNextCost(s, 'PILOTSP', true), 5);
  assert.equal(E.skillNextCost(s, offCareer, true), 10);

  s.skillPurchases = { PILOTSP: [5, 10] };
  assert.equal(E.skillOwnedRank(s, 'PILOTSP'), 2);
  assert.equal(E.skillNextCost(s, 'PILOTSP', true), null, 'rank 2 is the creation cap');
  assert.equal(E.skillNextCost(s, 'PILOTSP', false), 15, 'play mode may go on to rank 3');

  s.skillPurchases = { PILOTSP: [5, 10, 15, 20, 25] };
  assert.equal(E.skillOwnedRank(s, 'PILOTSP'), 5);
  assert.equal(E.skillNextCost(s, 'PILOTSP', false), null, 'rank 5 is the ceiling');
});

test('skill XP spent is the sum of what each rank cost when bought', () => {
  const s = makeCharacter(app);
  s.skillPurchases = { PILOTSP: [5, 10], MECH: [5] };
  assert.equal(E.skillXpSpent(s), 20);
  assert.equal(E.skillBoughtRanks(s, 'PILOTSP'), 2);
});

test('old saves with a bare rank count migrate to per-rank prices', () => {
  const s = makeCharacter(app);
  const career = E.careerSkillSet(s);
  const offCareer = app.SW.skills.find(k => !career.has(k.key)).key;
  s.freeCareerSkillPicks = ['COOL'];
  s.skillPurchases = { PILOTSP: 2, COOL: 1, [offCareer]: 1, MECH: 0 };
  E.migrateSkillPurchases(s);
  assert.deepEqual(plain(s.skillPurchases), {
    PILOTSP: [5, 10],
    COOL: [10],            // already rank 1 from the free pick, so this bought rank 2
    [offCareer]: [10],
  });
  // Running it again changes nothing.
  const before = plain(s.skillPurchases);
  E.migrateSkillPurchases(s);
  assert.deepEqual(plain(s.skillPurchases), before);
});

test('extra Obligation or Duty buys credits at the 5 and 10 point steps', () => {
  assert.equal(E.creditBonusFor(0), 0);
  assert.equal(E.creditBonusFor(4), 0);
  assert.equal(E.creditBonusFor(5), 1000);
  assert.equal(E.creditBonusFor(10), 2500);
});

test('each game line uses its own mechanic unless the character overrides it', () => {
  assert.equal(E.activeMechanic({ game: 'eote' }), 'obligation');
  assert.equal(E.activeMechanic({ game: 'aor' }), 'duty');
  assert.equal(E.activeMechanic({ game: 'fad' }), 'morality');
  assert.equal(E.activeMechanic({ game: 'fad', mechanic: 'obligation' }), 'obligation');
});

test('+ Morality runs alongside Obligation only with a Force rating', () => {
  assert.equal(E.usesMorality({ game: 'fad' }), true);
  const plain = makeCharacter(app);
  assert.equal(E.canAddMorality(plain), false);
  assert.equal(E.usesMorality(plain), false);
  const forceful = makeCharacter(app, { specKey: 'force_sensitive_emergent' });
  assert.equal(E.usesMorality(forceful), true, 'on by default');
  assert.equal(E.activeMechanic(forceful), 'obligation');
  forceful.moralityOn = false;
  assert.equal(E.usesMorality(forceful), false, 'the player can switch it off');
  forceful.moralityOn = true;
  E.setMoralityRule(() => false);
  assert.equal(E.usesMorality(forceful), false, 'and so can the GM');
  E.setMoralityRule(() => true);
});

test('skill display names resolve to keys despite punctuation and wiki markup', () => {
  assert.equal(E.nameToKey('Astrogation'), 'ASTRO');
  assert.equal(E.nameToKey('Piloting (Space)'), 'PILOTSP');
  assert.equal(E.nameToKey('Piloting - Space'), 'PILOTSP');
  assert.equal(E.nameToKey('and Cool'), 'COOL');
  assert.equal(E.nameToKey('[[Cool (skill)|Cool]]'), 'COOL');
  assert.equal(E.nameToKey(''), null);
  assert.equal(E.nameToKey('Basket Weaving'), null);
});

test("a group's mentor takes 5 XP off a basic Force power bought in play, never off upgrades", () => {
  const s = makeCharacter(app);
  const p = app.SW.forcePowers.find(x => x.key === 'fp_bind');
  // No mentor: full price, in creation or in play.
  assert.equal(E.fpBaseCost(s, 'fp_bind', true), p.baseXp);
  s.groupResource = { key: 'mentor' };
  assert.equal(E.fpBaseCost(s, 'fp_bind', false), p.baseXp, 'creation pays full price');
  assert.equal(E.fpBaseCost(s, 'fp_bind', true), p.baseXp - 5, 'play pays 5 less');
  // Owned at full price (bought in creation): it stays at what was paid.
  s.forcePowers = { fp_bind: { base: true, upgrades: p.cells.map(() => false) } };
  assert.equal(E.fpBaseCost(s, 'fp_bind', true), p.baseXp);
  assert.equal(E.fpXpSpent(s), p.baseXp);
  // Owned with the discount: 5 less, and an upgrade still costs its full XP.
  s.forcePowers.fp_bind.mentor = true;
  assert.equal(E.fpXpSpent(s), p.baseXp - 5);
  s.forcePowers.fp_bind.upgrades[0] = true;
  assert.equal(E.fpXpSpent(s), p.baseXp - 5 + p.cells[0].xp);
  // The discount that was paid is kept even if the group resource changes.
  s.groupResource = null;
  assert.equal(E.fpBaseCost(s, 'fp_bind', true), p.baseXp - 5);
});

test("a group's Jedi holocron lists its two skills for the sheet", () => {
  const s = makeCharacter(app);
  assert.deepEqual(plain(E.derive(s).group_skill_keys), []);
  s.groupResource = { key: 'holocron', skills: ['LORE', 'LTSABER'] };
  assert.deepEqual(plain(E.derive(s).group_skill_keys), ['LORE', 'LTSABER']);
  s.groupResource = { key: 'mentor' };
  assert.deepEqual(plain(E.derive(s).group_skill_keys), []);
});
