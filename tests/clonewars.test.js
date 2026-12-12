'use strict';
// The Clone Wars era careers (Rise of the Separatists, Collapse of the
// Republic): Jedi and Clone Soldier, their trees, and the rules that are
// theirs alone.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadApp, makeCharacter } = require('./helpers');

const app = loadApp();
const { Engine: E, SW } = app;

const TREES = {
  Jedi: ['padawan', 'knight', 'general', 'master'],
  'Clone Soldier': ['clone_trooper', 'clone_pilot', 'clone_officer', 'clone_commander', 'clone_veteran', 'arc_trooper'],
};

test('both era careers exist and Creation offers them', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'app', 'wizard.js'), 'utf8');
  const m = /const ERA_CAREERS = \[([^\]]*)\]/.exec(src);
  assert.ok(m, 'ERA_CAREERS is declared');
  const names = m[1].split(',').map(s => s.trim().replace(/'/g, ''));
  assert.deepEqual(names.sort(), ['Clone Soldier', 'Jedi']);
  for (const n of names) assert.ok(SW.careers.some(c => c.name === n), n);
});

test('each era career has its full set of trees, all complete', () => {
  for (const [career, keys] of Object.entries(TREES)) {
    const mine = SW.specializations.filter(s => s.careers.includes(career)).map(s => s.key).sort();
    assert.deepEqual([...mine], [...keys].sort(), career);
    for (const k of keys) {
      const sp = E.getSpec(k);
      const names = E.treeTalentNames(sp);
      assert.equal(names.length, 20, k);
      for (const n of names) assert.ok(E.getTalent(n), `${k}: ${n}`);
      const st = makeCharacter(app, { career, specKey: k });
      assert.equal(E.specStatus(st, k), 'career', k);
      assert.equal(E.specBonusSkillKeys(sp, st).filter(Boolean).length, 4, `${k} bonus skills`);
      assert.equal(E.specConnections(sp).length, 20, `${k} links`);
    }
  }
});

test('a Jedi starts at Force rating 1 and picks three of six career skills', () => {
  const jedi = makeCharacter(app, { career: 'Jedi', specKey: 'padawan' });
  assert.equal(E.getCareer('JEDI').career_skill_keys.length, 6);
  assert.equal(E.careerPickCount(jedi), 3);
  assert.equal(E.derive(jedi).force_rating, 1);
  const clone = makeCharacter(app, { career: 'Clone Soldier', specKey: 'clone_trooper' });
  assert.equal(E.careerPickCount(clone), 4);
  assert.equal(E.derive(clone).force_rating, 0);
  // The Force and Destiny careers work the same way (F&D Core p.65, p.71).
  for (const name of ['Consular', 'Guardian', 'Mystic', 'Seeker', 'Sentinel', 'Warrior']) {
    assert.equal(E.careerPickCount(makeCharacter(app, { game: 'fad', career: name, specKey: 'healer' })), 3, name);
  }
});

test('Knight, General and Master ask for a Force rating', () => {
  assert.equal(E.specForceReq('padawan'), 0);
  assert.equal(E.specForceReq('knight'), 2);
  assert.equal(E.specForceReq('general'), 2);
  assert.equal(E.specForceReq('master'), 3);

  const jedi = makeCharacter(app, { career: 'Jedi', specKey: 'padawan' });
  assert.equal(E.specForceShort(jedi, 'padawan'), 0);
  assert.equal(E.specForceShort(jedi, 'knight'), 2);
  assert.equal(E.specForceShort(jedi, 'master'), 3);

  // The Padawan tree's Force Rating talent lifts the character to 2.
  const names = E.treeTalentNames(E.getSpec('padawan'));
  const bought = names.map(() => false);
  bought[names.indexOf('Force Rating')] = true;
  jedi.talentPurchases = { padawan: bought };
  assert.equal(E.derive(jedi).force_rating, 2);
  assert.equal(E.specForceShort(jedi, 'knight'), 0);
  assert.equal(E.specForceShort(jedi, 'general'), 0);
  assert.equal(E.specForceShort(jedi, 'master'), 3);

  // No Force rating at all: a clone cannot take Knight.
  const clone = makeCharacter(app, { career: 'Clone Soldier', specKey: 'clone_trooper' });
  assert.equal(E.specForceShort(clone, 'knight'), 2);
});

test('Clone Pilot: Supreme Barrel Roll and Toughened are not linked', () => {
  const c = E.specConnections(E.getSpec('clone_pilot'));
  assert.equal(c[15] & 2, 0, 'no line down from Supreme Barrel Roll');
  assert.equal(c[19] & 1, 0, 'no line up from Toughened');
  assert.ok(c[19] & 4, 'Toughened links left to Master Pilot');
});

test('each era career has its signature ability', () => {
  const by = k => E.signaturesForCareer(k).map(s => s.name);
  assert.deepEqual([...by('JEDI')], ['Peerless Interception']);
  assert.deepEqual([...by('CLONE')], ['Unmatched Teamwork']);
});
