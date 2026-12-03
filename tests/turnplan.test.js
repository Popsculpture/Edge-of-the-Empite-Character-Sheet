'use strict';
// app/turnplan.js: one action, one free maneuver, a second one for 2 strain
// or the action, never more than two; and talents sorted into a turn.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers.js');

const app = loadApp();
global.window = { SW: app.SW };
const TP = require('../app/talentplan.js');
const Turn = require('../app/turnplan.js');

const play = (steps, opt) => {
  const turn = { log: [] }, out = [];
  for (const [k, what, pay] of steps) {
    const r = Turn.add(turn, k, what, pay, opt);
    if (r.ok) turn.log.push(r.entry);
    out.push(r.ok ? 'ok' : r.need || 'no');
  }
  return { turn, out, b: Turn.budget(turn, opt) };
};

test('one action, one free maneuver, a second one for a price', () => {
  let r = play([['m', 'Aim'], ['a', 'Attack'], ['a', 'Attack again']]);
  assert.deepEqual(r.out, ['ok', 'ok', 'no'], 'only one action');
  assert.equal(r.b.next, 'pay');
  r = play([['m', 'Aim'], ['m', 'Aim']]);
  assert.deepEqual(r.out, ['ok', 'pay'], 'the second maneuver asks for its price');
  r = play([['m', 'Aim'], ['m', 'Aim', 'strain'], ['a', 'Attack']]);
  assert.deepEqual(r.out, ['ok', 'ok', 'ok'], 'paid in strain, the action is still there');
  r = play([['m', 'Move'], ['m', 'Move', 'action'], ['a', 'Attack']]);
  assert.deepEqual(r.out, ['ok', 'ok', 'no'], 'paid with the action, there is none left');
  assert.equal(r.b.action, 'traded');
  r = play([['a', 'Attack'], ['m', 'Aim'], ['m', 'Move', 'action']]);
  assert.deepEqual(r.out, ['ok', 'ok', 'no'], 'a spent action cannot buy a maneuver');
  r = play([['m', 'Aim'], ['m', 'Aim', 'strain'], ['m', 'Move', 'strain']]);
  assert.deepEqual(r.out, ['ok', 'ok', 'no'], 'two maneuvers at most');
  assert.equal(r.b.next, 'none');
});

test('over-encumbered by Brawn: no free maneuver, but paid ones still work', () => {
  const opt = { noFree: true };
  const r = play([['m', 'Move'], ['m', 'Move', 'strain'], ['m', 'Aim', 'strain']], opt);
  assert.deepEqual(r.out, ['pay', 'ok', 'ok']);
  const d = { characteristics: { brawn: 3 }, encumbrance: 11, encumbrance_threshold: 8 };
  assert.equal(Turn.noFree(d), true);
  assert.equal(Turn.noFree(Object.assign({}, d, { encumbrance: 10 })), false, 'over by less than Brawn');
});

test('talents land in the part of the turn they use', () => {
  const slot = name => Turn.talentSlot(TP.parse(app.SW.talents.find(t => t.name === name)));
  assert.equal(slot('Dodge'), 'o');
  assert.equal(slot('Second Wind'), 'i');
  assert.equal(slot('Inspiring Rhetoric'), 'a');
  assert.equal(slot('Side Step'), 'm');
  assert.equal(slot('Grit'), '', 'passive');
});
