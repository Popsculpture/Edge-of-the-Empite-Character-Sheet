'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, plain, makeCharacter } = require('./helpers');

const app = loadApp();
const { Engine: E, SW } = app;

const flags = (...on) => { const a = Array(20).fill(false); for (const i of on) a[i] = true; return a; };

// A spec belonging to a career other than the given one.
function otherCareerSpec(careerName) {
  return SW.specializations.find(s => s.careers.length && !s.careers.includes(careerName));
}
const universalSpec = () => SW.specializations.find(s => !s.careers.length);

test('owned specializations list the starting one first, without repeats or unknowns', () => {
  const s = makeCharacter(app);
  s.extraSpecKeys = ['gunner', 'pilot', 'not_a_spec', 'gunner'];
  assert.deepEqual(plain(E.ownedSpecKeys(s)), ['pilot', 'gunner']);
});

test('a specialization is career, universal or other relative to the character', () => {
  const s = makeCharacter(app);
  assert.equal(E.specStatus(s, 'gunner'), 'career');
  assert.equal(E.specStatus(s, universalSpec().key), 'universal');
  assert.equal(E.specStatus(s, otherCareerSpec('Ace').key), 'other');
});

test('a "choose any one" bonus skill becomes a career skill once picked', () => {
  const rep = E.getSpec('republic_representative');
  const choice = E.specSkillChoice(rep);
  assert.equal(choice.type, 'Knowledge');
  assert.deepEqual(plain(choice.options).sort(), plain(SW.skills.filter(k => k.type === 'Knowledge').map(k => k.key)).sort());
  assert.equal(E.specSkillChoice(E.getSpec('pilot')), null);

  const s = makeCharacter(app);
  s.extraSpecKeys = ['republic_representative'];
  const pick = choice.options.find(k => !E.careerSkillSet(s).has(k));
  assert.equal(E.specBonusSkillKeys(rep, s).length, 3);
  assert.equal(E.careerSkillSet(s).has(pick), false);

  s.specSkillChoices = { republic_representative: pick };
  assert.equal(E.specBonusSkillKeys(rep, s).length, 4);
  assert.equal(E.careerSkillSet(s).has(pick), true);

  // A pick outside the group is ignored.
  s.specSkillChoices = { republic_representative: 'GUNN' };
  assert.equal(E.specBonusSkillKeys(rep, s).length, 3);
});

test('extra specializations cost 10 x total owned, plus 10 outside the career', () => {
  const s = makeCharacter(app);
  const other = otherCareerSpec('Ace').key;
  const universal = universalSpec().key;

  assert.equal(E.nextSpecCost(s, 'gunner'), 20);
  assert.equal(E.nextSpecCost(s, universal), 20);
  assert.equal(E.nextSpecCost(s, other), 30);

  s.extraSpecKeys = ['gunner'];
  assert.equal(E.nextSpecCost(s, 'driver'), 30);
  assert.equal(E.nextSpecCost(s, other), 40);

  s.extraSpecKeys = ['gunner', other];
  assert.equal(E.specXpSpent(s), 20 + 40);
  assert.equal(E.derive(s).spec_xp, 60);
});

test('talents cost 5 per row, counted per purchased box', () => {
  const s = makeCharacter(app);
  s.talentPurchases = { pilot: flags(0, 4, 8, 12, 16) };
  assert.equal(E.talentXpSpent(s), 5 + 10 + 15 + 20 + 25);
  // Purchases in a tree the character does not own are ignored.
  s.talentPurchases.gunner = flags(0);
  assert.equal(E.talentXpSpent(s), 75);
});

test('ranked talents stack; each purchased box is one rank', () => {
  const s = makeCharacter(app, { game: 'fad', career: 'Mystic', specKey: 'advisor' });
  const names = E.treeTalentNames(E.getSpec('advisor'));
  const grit = names.map((n, i) => (n === 'Grit' ? i : -1)).filter(i => i >= 0);
  assert.ok(grit.length >= 2, 'Advisor prints Grit more than once');
  assert.ok(E.isRankedTalent('Grit'));
  s.talentPurchases = { advisor: flags(...grit) };
  assert.equal(E.purchasedTalentCounts(s).Grit, grit.length);
});

test('an unranked talent owned in one tree is free and owned in another', () => {
  // Find two trees that share an unranked talent.
  let found = null;
  outer:
  for (const a of SW.specializations) {
    const an = E.treeTalentNames(a);
    for (const b of SW.specializations) {
      if (a === b) continue;
      const bn = E.treeTalentNames(b);
      const i = an.findIndex(n => n && !E.isRankedTalent(n) && E.getTalent(n) && bn.includes(n));
      if (i >= 0) { found = { a, b, i, name: an[i] }; break outer; }
    }
  }
  assert.ok(found, 'expected some unranked talent to appear in two trees');

  const s = makeCharacter(app, { specKey: found.a.key });
  s.extraSpecKeys = [found.b.key];
  assert.equal(E.talentAutoOwned(s, found.b.key, found.name), false, 'not owned until bought');

  s.talentPurchases = { [found.a.key]: flags(found.i) };
  assert.equal(E.talentAutoOwned(s, found.b.key, found.name), true);
  assert.equal(E.talentAutoOwned(s, found.a.key, found.name), false, 'bought here, not inherited');
  assert.equal(E.purchasedTalentCounts(s)[found.name], 1);
  assert.equal(E.talentXpSpent(s), (Math.floor(found.i / 4) + 1) * 5, 'paid for once only');
});

test('Dedication boxes are listed with a stable id per tree position', () => {
  const s = makeCharacter(app, { game: 'fad', career: 'Mystic', specKey: 'advisor' });
  const i = E.treeTalentNames(E.getSpec('advisor')).indexOf('Dedication');
  assert.ok(i >= 0);
  s.talentPurchases = { advisor: flags(i) };
  assert.deepEqual(plain(E.dedicationNodes(s)), [{ specKey: 'advisor', index: i, id: 'advisor:' + i }]);
});

// -- Tree connectivity -------------------------------------------------------
// Box bitmask: up=1, down=2, left=4, right=8.
function verticalLink(spec) {
  const conns = E.specConnections(spec);
  for (let c = 0; c < 4; c++) if ((conns[c] & 2) || (conns[4 + c] & 1)) return c;
  return -1;
}

test('a top-row talent is always reachable; a lone lower one is stranded', () => {
  const s = makeCharacter(app);
  assert.ok(E.treeRoutingKnown(E.getSpec('pilot')));
  s.talentPurchases = { pilot: flags(0) };
  assert.equal(E.treeConnected(s, 'pilot'), true);
  s.talentPurchases = { pilot: flags(16) };
  assert.deepEqual([...E.strandedTalents(s, 'pilot')], [16]);
  assert.equal(E.treeConnected(s, 'pilot'), false);
});

test('a talent linked to an owned one above it is reachable', () => {
  const s = makeCharacter(app);
  const c = verticalLink(E.getSpec('pilot'));
  assert.ok(c >= 0, 'Pilot links some top-row box to the one below');
  s.talentPurchases = { pilot: flags(c, 4 + c) };
  assert.equal(E.treeConnected(s, 'pilot'), true);
});

test('a refund is refused when it would strand a talent, allowed otherwise', () => {
  const s = makeCharacter(app);
  const c = verticalLink(E.getSpec('pilot'));
  s.talentPurchases = { pilot: flags(c, 4 + c) };
  assert.equal(E.refundIsSafe(s, 'pilot', c), false, 'the box below hangs off this one');
  assert.equal(E.refundIsSafe(s, 'pilot', 4 + c), true, 'a leaf can always go');
  assert.deepEqual(plain(s.talentPurchases.pilot), flags(c, 4 + c), 'probing must not change the character');
});

test('a refund is allowed in a tree that is already broken, if it strands nothing new', () => {
  const s = makeCharacter(app);
  s.talentPurchases = { pilot: flags(0, 16) };   // 16 is already stranded
  assert.equal(E.refundIsSafe(s, 'pilot', 16), true);
  assert.equal(E.refundIsSafe(s, 'pilot', 0), true);
});

test('routing arrays are validated: 20 integers from 0 to 15', () => {
  assert.equal(E.isConnArray(Array(20).fill(0)), true);
  assert.equal(E.isConnArray(Array(19).fill(0)), false);
  assert.equal(E.isConnArray(Array(20).fill(16)), false);
  assert.equal(E.isConnArray(Array(20).fill(1.5)), false);
  assert.equal(E.isConnArray('nope'), false);
});

// -- Force powers ------------------------------------------------------------
test('a Force power needs the rating, then upgrades must link back to it', () => {
  const p = E.forcePowerList().find(x => (x.links || []).length && (x.cells || []).length > 1);
  assert.ok(p, 'expected a Force power with upgrades');
  const s = makeCharacter(app, { game: 'fad' });
  const need = p.prereqRating || 1;

  assert.equal(E.fpCanBuyBase(s, p.key, need - 1), false);
  assert.equal(E.fpCanBuyBase(s, p.key, need), true);
  assert.equal(E.fpXpSpent(s), 0);

  const adj = E.fpAdjacency(p);
  const linked = adj[0][0] - 1;                                  // an upgrade touching the basic power
  const unlinked = p.cells.findIndex((_, i) => !(adj[0] || []).includes(i + 1));

  assert.equal(E.fpCanBuyUpgrade(s, p.key, linked), false, 'no upgrades before the basic power');

  s.forcePowers = { [p.key]: { base: true, upgrades: [] } };
  assert.equal(E.fpCanBuyBase(s, p.key, need), false, 'already owned');
  assert.equal(E.fpXpSpent(s), p.baseXp || 0);
  assert.equal(E.fpCanBuyUpgrade(s, p.key, linked), true);
  if (unlinked >= 0) assert.equal(E.fpCanBuyUpgrade(s, p.key, unlinked), false);

  s.forcePowers[p.key].upgrades[linked] = true;
  assert.equal(E.fpXpSpent(s), (p.baseXp || 0) + (p.cells[linked].xp || 0));
  assert.equal(E.fpCanBuyUpgrade(s, p.key, linked), false, 'already owned');
  assert.equal(E.fpRefundSafe(s, p.key, linked), true, 'nothing hangs off it yet');
});

test('every talent in a tree is spelled exactly as the talent list spells it', () => {
  const names = new Set(SW.talents.map(t => t.name));
  const off = [];
  for (const sp of SW.specializations) {
    for (const t of E.treeTalentNames(sp)) if (t && !names.has(t)) off.push(`${sp.name}: ${t}`);
  }
  assert.deepEqual(off, [], 'a different capital letter hides what the talent does');
});

test('Secrets of the Force makes both Lore and Lightsaber career skills', () => {
  const s = makeCharacter(app);
  const spec = SW.specializations.find(x => x.key === 'force_sensitive_outcast');
  const at = E.treeTalentNames(spec).indexOf('Secrets of the Force');
  assert.ok(at >= 0);
  s.extraSpecKeys = [spec.key];
  s.talentPurchases = { [spec.key]: flags(at) };
  const career = new Set(E.careerSkillSet(s));
  for (const k of ['LORE', 'LTSABER']) assert.ok(career.has(k), k);
});
