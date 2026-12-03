'use strict';
// app/forceplan.js: what each part of a Force power costs, read from its
// plain wording, and what a set of choices adds up to.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, makeCharacter } = require('./helpers.js');

const app = loadApp();
global.window = { SW: app.SW };
const ForcePlan = require('../app/forceplan.js');
const power = key => app.SW.forcePowers.find(p => p.key === key);

test('costs are read from the wording', () => {
  assert.deepEqual(
    (({ fp, commit, strain }) => ({ fp, commit, strain }))(ForcePlan.cost('Spend [FORCEPOINT][FORCEPOINT]: hold one more target.')),
    { fp: 2, commit: 0, strain: 0 });
  assert.equal(ForcePlan.cost('Commit [FORCE][FORCE][FORCE] to keep every held target held.').commit, 3);
  const many = ForcePlan.cost('Commit one or more [FORCE]: attacks against you add [THREAT] for each die committed.');
  assert.equal(many.commitVar, true);
  assert.equal(ForcePlan.cost('Suffer 4 strain: the power works at planetary scale.').strain, 4);
  assert.equal(ForcePlan.cost('The power also works on solid ground.').passive, true);
});

test('only the user\'s own checks are picked up', () => {
  assert.deepEqual(ForcePlan.cost('Add an Easy ([DIFFICULTY]) Leadership check to the roll.').check,
    { skills: ['Leadership'], diff: 1, level: 'Easy', opposed: false });
  assert.equal(ForcePlan.cost('With dark side pips: anyone affected must pass an Easy ([DIFFICULTY]) Discipline check to refuse.').check, null);
  assert.deepEqual(ForcePlan.cost('Roll this together with a Vigilance or Perception check.').check.skills, ['Vigilance', 'Perception']);
  assert.equal(ForcePlan.cost('Add an opposed Discipline check against the target.').check.opposed, true);
});

test('every skill a power names for its check is a real skill', () => {
  const names = new Set(app.SW.skills.map(s => s.name));
  const bad = [];
  for (const p of app.SW.forcePowers) {
    for (const t of [p.baseText, ...p.cells.map(c => c.text)]) {
      const c = ForcePlan.cost(t).check;
      for (const s of c ? c.skills : []) if (!names.has(s)) bad.push(`${p.name}: ${s}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('a plan adds up points, dark side pips, range and committed dice', () => {
  const s = makeCharacter(app);
  s.game = 'fad';
  const bind = power('fp_bind');
  const idx = name => bind.cells.findIndex(c => c.name === name);
  s.forcePowers = { fp_bind: { base: true, upgrades: bind.cells.map((c, i) => i === idx('Range') || i === idx('Duration')) } };
  const p = ForcePlan.plan(bind, s, { force_rating: 3, force_available: 3, characteristics: s.characteristics });
  assert.equal(p.band, 1);   // short range
  const range = p.rows.find(r => r.name === 'Range'), dur = p.rows.find(r => r.name === 'Duration');
  const t = ForcePlan.tally(p, { lt: 1, dk: 2 }, { base: 1, [range.id]: 1, [dur.id]: 1 }, 1);
  assert.equal(t.points, 2);
  assert.equal(t.spent, 2);
  assert.equal(t.left, 0);
  assert.equal(t.rangeTo, 'medium');
  assert.equal(t.commit, 3);
  assert.equal(t.strain, 1);
  assert.equal(t.conflict, 1);   // a Force and Destiny character
  assert.equal(t.flip, true);
  assert.equal(ForcePlan.tally(p, { lt: 0, dk: 0 }, { base: 1 }, 0).over, true);
});

test('picks stop at the Force points rolled and the dice free to commit', () => {
  const s = makeCharacter(app);
  const bind = power('fp_bind');
  const idx = name => bind.cells.findIndex(c => c.name === name);
  s.forcePowers = { fp_bind: { base: true, upgrades: bind.cells.map((c, i) => i === idx('Range') || i === idx('Duration')) } };
  const p = ForcePlan.plan(bind, s, { force_rating: 2, force_available: 2, characteristics: s.characteristics });
  const range = p.rows.find(r => r.name === 'Range'), dur = p.rows.find(r => r.name === 'Duration');
  const roll = { lt: 1, dk: 1 };
  // Upgrades need the basic power used first, and it stays while they do.
  assert.equal(ForcePlan.canAdd(p, { lt: 3, dk: 0 }, {}, 0, range), false);
  assert.equal(ForcePlan.canDrop(p, { base: 1, [range.id]: 1 }, p.base), false);
  // One light pip pays for the basic power and nothing more.
  assert.equal(ForcePlan.canAdd(p, roll, {}, 0, p.base), true);
  assert.equal(ForcePlan.canAdd(p, roll, { base: 1 }, 0, p.base), false);
  assert.equal(ForcePlan.canAdd(p, roll, { base: 1 }, 0, range), false);
  // A dark pip taken adds one more point, and can't be put back while spent.
  assert.equal(ForcePlan.canAdd(p, roll, { base: 1 }, 1, range), true);
  assert.equal(ForcePlan.canDropDark(p, roll, { base: 1, [range.id]: 1 }, 1), false);
  assert.equal(ForcePlan.canDropDark(p, roll, { base: 1 }, 1), true);
  // Duration commits dice: only while that many are free, and only once.
  assert.equal(ForcePlan.canAdd(p, roll, { base: 1 }, 0, dur), dur.commit <= 2);
  assert.equal(ForcePlan.canAdd(p, roll, { base: 1, [dur.id]: 1 }, 0, dur), false);
});

test('effects drop the price and fill in the numbers', () => {
  assert.equal(ForcePlan.effectText('Spend [FORCEPOINT][FORCEPOINT]: hold one more target.'), 'Hold one more target.');
  assert.equal(ForcePlan.effectText('Heal (light side users only): spend [FORCEPOINT] to heal.'), 'Heal (light side users only): spend [FORCEPOINT] to heal.');
  const s = makeCharacter(app);
  const hh = power('fp_heal_harm');
  assert.ok(hh);
  const mi = hh.cells.findIndex(c => c.name === 'Magnitude');
  s.forcePowers = { [hh.key]: { base: true, upgrades: hh.cells.map((c, i) => i === mi) } };
  const p = ForcePlan.plan(hh, s, { force_rating: 2, force_available: 2, characteristics: s.characteristics });
  const mag = p.rows.find(r => r.name === 'Magnitude');
  const E = ForcePlan.effects(p, { lt: 5, dk: 0 }, { base: 1, [mag.id]: 2 }, 0);
  const line = E.lines.find(l => l.name === 'Magnitude');
  // One Magnitude upgrade, used twice: two more targets.
  assert.match(line.text, /\b2 more targets\b/);
  assert.doesNotMatch(line.text, /^Spend|upgrade you own/);
  assert.equal(line.times, 0);
  // Wording with no number to multiply keeps the total in brackets.
  const fool = { ranks: { Magnitude: 1 }, stats: { Presence: 2 }, rating: 2, base: { id: 'base', fp: 1, name: 'B', commit: 0, strain: 0,
    text: 'Spend [FORCEPOINT]: fool more targets, as many again as your Presence for each Magnitude upgrade you own.' }, rows: [], band: -1, free: 2 };
  assert.match(ForcePlan.effects(fool, { lt: 3, dk: 0 }, { base: 2 }, 0).lines[0].text, /^Fool more targets, as many again as your Presence \(2\) \(×2\)\.$/);
});

test('effects total their plain numbers over the uses', () => {
  const s = makeCharacter(app);
  s.characteristics = Object.assign({}, s.characteristics, { intellect: 3 });
  // Influence's basic power can be used again and again: 1 strain each time.
  const inf = power('fp_influence');
  s.forcePowers = { fp_influence: { base: true, upgrades: inf.cells.map(() => false) } };
  const ip = ForcePlan.plan(inf, s, { force_rating: 3, force_available: 3, characteristics: s.characteristics });
  assert.deepEqual(ForcePlan.effects(ip, { lt: 3, dk: 0 }, { base: 3 }, 0).lines[0].sum, [{ sec: '', items: ['3 strain suffered'] }]);
  // Bind's extra wound counts Force points spent, and only with dark pips used.
  const bind = power('fp_bind');
  s.forcePowers = { fp_bind: { base: true, upgrades: bind.cells.map(() => false) } };
  const b = ForcePlan.plan(bind, s, { force_rating: 3, force_available: 3, characteristics: s.characteristics });
  assert.deepEqual(ForcePlan.effects(b, { lt: 2, dk: 1 }, { base: 1 }, 0).lines[0].sum, []);
  assert.deepEqual(ForcePlan.effects(b, { lt: 2, dk: 1 }, { base: 1 }, 1).lines[0].sum, [{ sec: '', items: ['1 wound suffered'] }]);
});

test('Heal or Harm: each use is one side, once', () => {
  const s = makeCharacter(app);
  s.game = 'fad';
  s.characteristics = Object.assign({}, s.characteristics, { intellect: 3, brawn: 2 });
  const hh = power('fp_heal_harm');
  s.forcePowers = { fp_heal_harm: { base: true, upgrades: hh.cells.map(() => true) } };
  const d = { force_rating: 3, force_available: 3, characteristics: s.characteristics };
  const heal = ForcePlan.plan(hh, s, d);
  assert.deepEqual(heal.sides, ['Heal', 'Harm']);
  assert.equal(heal.side, 'Heal');
  assert.doesNotMatch(heal.base.text, /Harm/);
  assert.equal(heal.base.once, true);
  assert.equal(ForcePlan.canAdd(heal, { lt: 3, dk: 0 }, { base: 1 }, 0, heal.base), false);
  assert.deepEqual(ForcePlan.effects(heal, { lt: 3, dk: 0 }, { base: 1 }, 0).lines[0].sum, [{ sec: '', items: ['3 wounds healed'] }]);
  const harm = ForcePlan.plan(hh, s, d, 'Harm');
  assert.equal(harm.base.name, 'Harm');
  assert.doesNotMatch(harm.base.text, /^Heal/);
  // Harm's own Conflict is paid on Apply by a Morality character.
  assert.equal(ForcePlan.tally(harm, { lt: 1, dk: 0 }, { base: 1 }, 0).conflict, 1);
  // Upgrades show their Harm wording only.
  assert.ok(harm.rows.every(r => !/^Heal:/.test(r.text)));
  // Range, Magnitude and Strength can still repeat.
  assert.equal(harm.rows.find(r => r.name === 'Magnitude').once, false);
  // The target's side: Harm ignores soak, and its Control check is opposed by Resilience.
  const ctl = harm.rows.find(r => /opposed by Resilience/.test(r.text));
  const res = ForcePlan.resist(harm, { lt: 3, dk: 0 }, { base: 1, [ctl.id]: 1 }, 0);
  assert.ok(res.some(l => /ignore soak/.test(l)));
  assert.ok(res.some(l => /Medicine.*Resilience.*Brawn/.test(l)));
  assert.ok(!res.some(l => /GM makes this an opposed check/.test(l)));
});

test('resisting scales with the upgrades used', () => {
  const s = makeCharacter(app);
  s.characteristics = Object.assign({}, s.characteristics, { willpower: 3 });
  const bind = power('fp_bind');
  s.forcePowers = { fp_bind: { base: true, upgrades: bind.cells.map(() => true) } };
  const p = ForcePlan.plan(bind, s, { force_rating: 3, force_available: 3, characteristics: s.characteristics });
  const st = p.rows.find(r => r.name === 'Strength');
  const res = ForcePlan.resist(p, { lt: 3, dk: 0 }, { base: 1, [st.id]: 2 }, 0);
  assert.ok(res.some(l => new RegExp(`Disoriented for ${2 * p.ranks.Strength} rounds`).test(l)));
  // No opposed check picked: the note on PCs, nemeses and rivals.
  assert.ok(res.some(l => /nemesis/.test(l)));
  const sup = power('fp_suppress');
  s.forcePowers = { fp_suppress: { base: true, upgrades: sup.cells.map(() => true) } };
  const sp = ForcePlan.plan(sup, s, { force_rating: 3, force_available: 3, characteristics: s.characteristics });
  const sst = sp.rows.find(r => r.name === 'Strength');
  assert.ok(ForcePlan.resist(sp, { lt: 3, dk: 0 }, { base: 1, [sst.id]: 1 }, 0).some(l => new RegExp(`add ${1 + sp.ranks.Strength} automatic`).test(l)));
});
