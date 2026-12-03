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
