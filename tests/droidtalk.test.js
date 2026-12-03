'use strict';
// app/droidtalk.js: who among the chatter droids speaks, and what. Each droid
// keeps to its beat: R2 and T3 the ship, HK-47 combat and skill checks, B1
// and B2 a double act.
const test = require('node:test');
const assert = require('node:assert/strict');
const Talk = require('../app/droidtalk.js');

const ALL = ['r2', 't3', 'hk47', 'b1', 'b2'];
const seq = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };

test('every in-the-moment topic has lines from each droid whose beat it is', () => {
  for (const [topic, owners] of Object.entries(Talk.OWNERS)) {
    for (const o of owners) {
      if (o === 'duo') assert.ok((Talk.DUO[topic] || []).length, `duo: ${topic}`);
      else assert.ok(((Talk.TIPS[o] || {})[topic] || []).length, `${o}: ${topic}`);
    }
  }
  // The topics the app raises: dice rolls, a crew station tab, ship damage,
  // a new turn, a new round, a Critical Injury.
  for (const t of ['attack-hit', 'attack-miss', 'skill-fail', 'skill-adv', 'triumph', 'despair', 'turn', 'round', 'crit',
    'shipattack', 'shiphit', 'ship-pilot', 'ship-gunner', 'ship-shields', 'ship-engineer', 'ship-crew']) {
    assert.ok(Talk.OWNERS[t], t);
  }
});

test('lines have the right shape: astromechs beep and translate, the rest talk', () => {
  const check = (who, line, where) => {
    if (Talk.BEEPS.has(who)) assert.ok(Array.isArray(line) && line.length === 2 && line[0] && line[1], where);
    else assert.equal(typeof line, 'string', where);
    assert.ok(String(Talk.BEEPS.has(who) ? line[1] : line).length <= 190, `${where}: short enough to read in a bubble`);
  };
  for (const [who, topics] of Object.entries(Talk.TIPS)) for (const [t, ls] of Object.entries(topics)) ls.forEach((l, i) => check(who, l, `tip ${who} ${t} ${i}`));
  for (const [who, topics] of Object.entries(Talk.FLAVOR)) for (const [t, ls] of Object.entries(topics)) ls.forEach((l, i) => check(who, l, `flavour ${who} ${t} ${i}`));
  for (const [t, exs] of Object.entries(Talk.DUO)) exs.forEach(ex => assert.ok(ex.length >= 2 && ex.length <= 3 && ex.every(x => typeof x === 'string'), `duo ${t}`));
});

test('each droid keeps to its beat', () => {
  assert.equal(Talk.pick('ship-pilot', ['hk47', 'b1', 'b2']), null, 'no astromech aboard, no ship tip');
  assert.equal(Talk.pick('attack-hit', ['r2', 't3']), null, 'no HK-47 aboard, no combat tip');
  assert.equal(Talk.pick('ship-gunner', ['t3', 'hk47'], seq(0)).lines[0].who, 't3');
  const hk = Talk.pick('attack-miss', ALL, seq(0));
  assert.equal(hk.lines[0].who, 'hk47');
  assert.equal(hk.tip, true, 'on its beat a specialist mostly gives tips');
  assert.equal(Talk.pick('attack-miss', ['hk47'], seq(0, 0.9, 0)).tip, false, 'and now and then a joke');
});

test('B1 and B2: a double act when both are aboard, B1 first', () => {
  const ex = Talk.pick('market', ['b1', 'b2'], seq(0));
  assert.ok(ex.lines.length >= 2);
  ex.lines.forEach((l, i) => assert.equal(l.who, i % 2 ? 'b2' : 'b1'));
  const solo = Talk.pick('market', ['b1'], seq(0));
  assert.equal(solo.lines.length, 1);
  assert.equal(solo.lines[0].who, 'b1');
  assert.ok(Talk.pick('hello', ['b1', 'b2']), 'the pair still says hello, one at a time');
  assert.equal(Talk.pick('anything', []), null, 'nobody aboard, nothing said');
});

test('a line is not repeated until the pool has been heard', () => {
  const used = {};
  const pool = Talk.TIPS.hk47.turn;
  const heard = new Set();
  for (let i = 0; i < pool.length; i++) heard.add(Talk.pick('turn', ['hk47'], () => 0.1, used).lines[0].line);
  assert.equal(heard.size, pool.length);
});

test('with tips switched off a specialist only jokes, and no more often', () => {
  const off = { noTips: true };
  assert.equal(Talk.pick('attack-hit', ['hk47'], seq(0, 0.1), {}, off), null, 'where a tip would have gone, silence');
  const joke = Talk.pick('attack-hit', ['hk47'], seq(0, 0.9, 0), {}, off);
  assert.equal(joke.tip, false);
  assert.ok(!Talk.TIPS.hk47['attack-hit'].includes(joke.lines[0].line));
  assert.ok(Talk.pick('market', ['b1', 'b2'], seq(0), {}, off), 'the comedy is untouched');
});
