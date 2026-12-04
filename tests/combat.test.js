'use strict';
// The Game Master's combat tools (app/gm.js): damage against soak, minion
// groups, Critical Injuries, rounds, conditions and undo.

const test = require('node:test');
const assert = require('node:assert/strict');

// The few things gm.js asks of the browser while doing combat sums.
global.Sheet = { companionStats: r => r.stats, cleanCompStats: x => x };
global.Engine = { getGear: () => null };
global.SW = { criticalInjuries: [{ min: 1, max: 200, name: 'Test Injury' }], adversaries: [] };
const GM = require('../app/gm.js');

const foe = (stats, extra) => Object.assign({ id: 'f', name: 'Foe', itemKey: '', size: 1, wCur: 0, sCur: 0, crits: [], conds: [], stats }, extra);
const rival = () => foe({ tier: 'rival', soak: 5, wounds: 14, strain: null, skills: [] });
const nemesis = () => foe({ tier: 'nemesis', soak: 4, wounds: 16, strain: 12, skills: [] });
const squad = size => foe({ tier: 'minion', soak: 5, wounds: 5, strain: null, skills: [['Melee', null]] }, { size });

test('a hit loses soak first; pierce and "no soak" get through it', () => {
  const f = rival();
  GM.applyHit(f, { kind: 'wound', amount: 9 });
  assert.equal(f.wCur, 4);
  GM.applyHit(f, { kind: 'wound', amount: 9, pierce: 3 });
  assert.equal(f.wCur, 11);
  GM.applyHit(f, { kind: 'wound', amount: 2, ignore: true });
  assert.equal(f.wCur, 13);
  assert.equal(GM.isDown(f), false);
  GM.applyHit(f, { kind: 'wound', amount: 3 });          // all soaked
  assert.equal(f.wCur, 13);
  assert.match(GM.applyHit(f, { kind: 'wound', amount: 40 }), /Out of the fight/);
  assert.equal(f.wCur, 15, 'no further than one past the threshold');
  GM.applyHit(f, { kind: 'heal', amount: 5 });
  assert.equal(f.wCur, 10);
  assert.equal(GM.isDown(f), false);
});

test('stun is strain for a Nemesis and wounds for anyone without a strain threshold', () => {
  const n = nemesis();
  GM.applyHit(n, { kind: 'stun', amount: 10 });
  assert.deepEqual([n.sCur, n.wCur], [6, 0]);
  GM.applyHit(n, { kind: 'stun', amount: 20 });
  assert.equal(GM.isDown(n), true, 'past the strain threshold');
  const r = rival();
  GM.applyHit(r, { kind: 'stun', amount: 8 });
  assert.deepEqual([r.sCur, r.wCur], [0, 3]);
});

test('a minion drops when wounds pass its share, not when they reach it', () => {
  const g = squad(3);
  assert.equal(GM.foeView(g).stats.wounds, 15);
  GM.applyHit(g, { kind: 'wound', amount: 10 });          // 5 through soak
  assert.equal(GM.foeView(g).group.standing, 3);
  assert.match(GM.applyHit(g, { kind: 'wound', amount: 6 }), /1 minion down/);
  assert.equal(GM.foeView(g).group.standing, 2);
  assert.equal(GM.foeView(g).stats.skills[0][1], 1, 'group skill rank: standing beyond the first');
  GM.applyHit(g, { kind: 'wound', amount: 10, ignore: true });   // 16: past all three
  assert.equal(GM.foeView(g).group.standing, 0);
  assert.equal(GM.isDown(g), true);
});

test('a Critical Injury takes one minion from a group, and is rolled for others', () => {
  const g = squad(3);
  GM.critFoe(g, 'c1', 50);
  assert.equal(GM.foeView(g).group.standing, 2);
  assert.equal(g.crits.length, 0);
  GM.critFoe(g, 'c2', 50);
  GM.critFoe(g, 'c3', 50);
  assert.equal(GM.foeView(g).group.standing, 0);
  const r = rival();
  GM.critFoe(r, 'a', 40);
  assert.match(GM.critFoe(r, 'b', 40), /Critical Injury 50, Test Injury/);
  assert.deepEqual(r.crits.map(c => c.roll), [40, 50]);
});

test('a new round clears acted marks and counts conditions down', () => {
  const f = foe({ tier: 'rival', soak: 0, wounds: 10, strain: null }, { acted: true, conds: [{ id: '1', name: 'Staggered', rounds: 1 }, { id: '2', name: 'Prone', rounds: null }, { id: '3', name: 'Burning', rounds: 3 }] });
  const enc = { id: 'e', foes: [f], round: 1, seen: 0 };
  GM.tickRound(enc, 1);
  assert.equal(f.acted, false);
  assert.deepEqual(f.conds.map(c => [c.name, c.rounds]), [['Prone', null], ['Burning', 2]]);
});

test('at a table the round is followed once, forward only', () => {
  const f = foe({ tier: 'rival', soak: 0, wounds: 10 }, { conds: [{ id: '1', name: 'Burning', rounds: 5 }] });
  const enc = { id: 'e', foes: [f], round: 1, seen: 0 };
  const at = round => ({ round, slots: [{}] });
  GM.followRound(enc, at(1));
  GM.followRound(enc, at(3));
  assert.equal(f.conds[0].rounds, 3);
  GM.followRound(enc, at(2));                              // stepped back
  GM.followRound(enc, at(3));                              // and forward again
  assert.equal(f.conds[0].rounds, 3);
  GM.followRound(enc, { round: 1, slots: [] });            // fight ended
  GM.followRound(enc, at(1));
  GM.followRound(enc, at(2));
  assert.equal(f.conds[0].rounds, 2);
});

test('saved fights keep conditions, acted marks and the round', () => {
  const d = GM.tidy({ encounters: [{ id: 'e', round: 4, seen: 2, foes: [{ id: 'f', name: 'A', size: 2, acted: true, conds: [{ id: 'c', name: 'Prone', rounds: 0 }, { bad: 1 }], init: { s: '2', a: 1 } }] }] });
  const e = d.encounters[0];
  assert.deepEqual([e.round, e.seen], [4, 2]);
  assert.deepEqual(e.foes[0].conds, [{ id: 'c', name: 'Prone', rounds: null }]);
  assert.deepEqual([e.foes[0].acted, e.foes[0].init], [true, { s: 2, a: 1 }]);
});

test('the encounter opened on the Table is kept only while it exists', () => {
  const enc = id => ({ id, name: id, notes: '', foes: [] });
  const both = GM.tidy({ encounters: [enc('e1'), enc('e2')], active: 'e2', live: 'e1' });
  assert.deepEqual([both.active, both.live], ['e2', 'e1'], 'the one being built and the one being fought are separate');
  assert.equal(GM.tidy({ encounters: [enc('e1')], live: 'gone' }).live, '', 'a deleted one is not on the table');
  assert.equal(GM.tidy({ encounters: [enc('e1')] }).live, '', 'an older save has nothing on the table');
});
