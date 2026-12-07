'use strict';
// A campaign's optional rules (app/camprules.js): features are on unless
// switched off, book rules off unless switched on; only the GM sets them,
// and every player at the table reads them.

const test = require('node:test');
const assert = require('node:assert/strict');
const CampRules = require('../app/camprules.js');
const Cloud = require('../app/cloud.js');
const { FakeCloud } = require('./fake-cloud.js');

test('with nothing stored, every feature is on and no book rule is', () => {
  const t = CampRules.tidy(undefined);
  assert.deepEqual(t.features, { holonet: true, jobs: true, map: true, market: true, moralityPlus: true });
  assert.deepEqual(t.rules, []);
  assert.equal(CampRules.feature({ features: { jobs: false } }, 'holonet'), true, 'a feature not mentioned stays on');
  assert.equal(CampRules.feature({ features: { jobs: false } }, 'jobs'), false);
});

test('flipping a switch changes only that one, and unknown keys are dropped', () => {
  let r = CampRules.flip(null, 'map', false);
  r = CampRules.flip(r, 'socialStrain', true);
  r = CampRules.flip(r, 'passive', true);
  r = CampRules.flip(r, 'made-up', true);
  assert.deepEqual(r.features, { holonet: true, jobs: true, map: false, market: true, moralityPlus: true });
  assert.deepEqual(r.rules, ['passive', 'socialStrain'], 'in the catalogue\'s order');
  r = CampRules.flip(r, 'passive', false);
  assert.deepEqual(r.rules, ['socialStrain']);
  assert.deepEqual(CampRules.rulesOn(r).map(x => x.name), ['Social strain']);
  assert.deepEqual(CampRules.featuresOff(r).map(x => x.name), ['Galaxy Map']);
  assert.deepEqual(CampRules.tidy({ rules: ['nope', 'knights'] }).rules, ['knights']);
});

test('every rule says what it does and where it comes from', () => {
  const keys = new Set();
  for (const x of CampRules.FEATURES.concat(CampRules.RULES)) {
    assert.ok(x.key && !keys.has(x.key), `${x.key} is unique`);
    keys.add(x.key);
    assert.ok(x.name && x.about && x.about.length < 240, `${x.key} has a short summary`);
  }
  CampRules.RULES.forEach(x => assert.ok(x.source, `${x.key} names its book`));
});

test('only the GM sets the rules, and the players see them', async () => {
  const cloud = new FakeCloud();
  const seat = (uid, name, card) => Cloud.createTable({ backend: cloud.as(uid), me: { uid, name },
    local: card ? { card: () => ({ member: card, sheet: '{}' }), has: () => true, receive() {} } : {}, ui: { changed() {} } });
  const gm = seat('gm', 'GM');
  const id = await gm.create('Rules test');
  const ann = seat('ann', 'Ann', { charId: 'c1', charName: 'Mannix' });
  await ann.joinInvite(gm.view().invite);
  await ann.open(id);
  await gm.setRules(CampRules.flip(CampRules.flip(null, 'jobs', false), 'passive', true));
  await new Promise(r => setTimeout(r, 20));
  const seen = CampRules.tidy(ann.view().shared.state.rules);
  assert.equal(seen.features.jobs, false);
  assert.deepEqual(seen.rules, ['passive']);
  await assert.rejects(ann.setRules({ features: { jobs: true } }), /Only the GM/);
  await assert.rejects(cloud.as('ann').setShared(id, 'state', 'rules', { features: {}, rules: [] }, false), { code: 'permission-denied' });
});

test('changing signature abilities is a house rule, off until the GM allows it', () => {
  const r = CampRules.RULES.find(x => x.key === 'sigSwap');
  assert.equal(r.house, true);
  assert.deepEqual(CampRules.tidy(undefined).rules, []);
  assert.deepEqual(CampRules.flip(null, 'sigSwap', true).rules, ['sigSwap']);
});
