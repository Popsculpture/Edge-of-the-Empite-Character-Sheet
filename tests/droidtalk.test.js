'use strict';
// app/droidtalk.js: who among the chatter droids speaks, and what. Each droid
// keeps to its beat: R2 and T3 the ship, HK-47 combat, K-2SO skill checks
// and their odds, the R5 whatever breaks, BB-9E Obligation, Duty, Morality
// and Destiny, the Gonk droid gear, B1 and B2 a double act.
const test = require('node:test');
const assert = require('node:assert/strict');
const Talk = require('../app/droidtalk.js');

const ALL = ['r2', 't3', 'r5', 'skippy', 'bb8', 'bb9e', 'hk47', 'k2', 'c3po', 'c3px', 'gonk', 'pit', 'b1', 'b2'];
const OLD = ['r2', 't3', 'hk47', 'b1', 'b2'];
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
    'shipattack', 'shiphit', 'ship-pilot', 'ship-gunner', 'ship-shields', 'ship-engineer', 'ship-crew',
    'skill-triumph', 'threat', 'gear', 'gear-market', 'craft', 'craft-win', 'craft-fail', 'social-check', 'init', 'sneak', 'oms-obligation', 'oms-duty', 'oms-morality', 'destiny-tip']) {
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
  Talk.PAIRS.forEach(pr => pr.lines.forEach((ex, n) => {
    assert.ok(ex.length >= 2 && ex.length <= 3, `pair ${pr.cast} ${n}`);
    ex.forEach((l, i) => check(pr.cast[i % 2], l, `pair ${pr.cast} ${n} ${i}`));
  }));
  for (const who of Talk.CAST) assert.ok(Talk.hello(who), `${who} says hello`);
});

test('the four later droids keep to their beats', () => {
  assert.equal(Talk.pick('skill-fail', ALL, seq(0)).lines[0].who, 'k2', 'K-2SO takes skill checks');
  assert.equal(Talk.pick('skill-fail', OLD, seq(0)).lines[0].who, 'hk47', 'and HK-47 covers them while he is away');
  assert.equal(Talk.pick('skill-triumph', ['hk47'], seq(0)).tip, true);
  assert.equal(Talk.pick('attack-hit', ['k2']), null, 'attacks stay with HK-47');
  assert.equal(Talk.pick('threat', ALL, seq(0)).lines[0].who, 'r5');
  assert.equal(Talk.pick('threat', OLD), null);
  for (const t of ['oms-obligation', 'oms-duty', 'oms-morality', 'destiny-tip']) {
    assert.equal(Talk.pick(t, ALL, seq(0)).lines[0].who, 'bb9e', t);
    assert.equal(Talk.pick(t, OLD), null, `${t}: nobody else keeps the file`);
  }
  for (const t of ['gear', 'gear-market']) {
    const g = Talk.pick(t, ALL, seq(0));
    assert.equal(g.lines[0].who, 'gonk');
    assert.match(g.lines[0].line[0], /^Go+nk/, 'what everyone hears');
  }
  for (const [t, ls] of Object.entries(Talk.FLAVOR.gonk)) ls.forEach(l => assert.match(l[0], /^Go+nk/, `gonk ${t}`));
});

test('a pair trades lines only when both are aboard, and never on an event', () => {
  const said = new Set();
  for (let i = 0; i < 40; i++) {
    const p = Talk.pick('market', ['k2', 'hk47'], seq(0.99, i / 40), {});
    if (p.lines.length > 1) { said.add('pair'); p.lines.forEach((l, n) => assert.equal(l.who, n % 2 ? 'hk47' : 'k2')); }
  }
  assert.ok(said.has('pair'));
  for (let i = 0; i < 20; i++) assert.equal(Talk.pick('market', ['k2'], seq(i / 20, 0.3), {}).lines.length, 1);
  for (let i = 0; i < 20; i++) assert.equal(Talk.pick('jump', ['gonk', 'k2'], seq(i / 20, 0.3), {}).lines.length, 1);
});

test('the pit droids crew the workbench and argue among themselves', () => {
  for (const t of ['craft', 'craft-win', 'craft-fail']) {
    assert.equal(Talk.pick(t, ALL, seq(0)).lines[0].who, 'pit', t);
    assert.equal(Talk.pick(t, OLD), null, `${t}: nobody else builds`);
  }
  let argued = false;
  for (let i = 0; i < 40; i++) {
    const p = Talk.pick('market', ['pit'], seq(0.99, i / 40), {});
    if (p.lines.length > 1) { argued = true; p.lines.forEach(l => assert.equal(l.who, 'pit')); }
  }
  assert.ok(argued, 'alone aboard, they still have each other');
});

test('C-3PO takes social checks and C-3PX initiative and stealth', () => {
  assert.equal(Talk.pick('social-check', ALL, seq(0)).lines[0].who, 'c3po');
  for (const t of ['init', 'sneak']) assert.equal(Talk.pick(t, ALL, seq(0)).lines[0].who, 'c3px', t);
  for (const t of ['social-check', 'init', 'sneak']) assert.equal(Talk.pick(t, OLD), null, t);
  assert.ok(!Talk.BEEPS.has('c3po') && !Talk.BEEPS.has('c3px'), 'both talk');
});

test('K-2SO quotes the real chance a pool had', () => {
  assert.equal(Talk.successChance({ ability: 1, difficulty: 1 }), 22 / 64);
  assert.equal(Talk.successChance({ ability: 1 }), 0.5);
  assert.equal(Talk.successChance({ difficulty: 2 }), 0, 'nothing to succeed with');
  assert.ok(Math.abs(Talk.successChance({ proficiency: 1, challenge: 1 }) - (6 * 5 + 2 * 10) / 144) < 1e-12);
  assert.ok(Talk.successChance({ ability: 3, boost: 1, difficulty: 2 }) > Talk.successChance({ ability: 3, difficulty: 2 }));
  assert.ok(Talk.successChance({ ability: 3, difficulty: 2, setback: 1 }) < Talk.successChance({ ability: 3, difficulty: 2 }));
  assert.match(Talk.oddsLine({ ability: 1, difficulty: 1 }, false, seq(0), {}), /34%/);
  assert.match(Talk.oddsLine({ ability: 1, difficulty: 1 }, true, seq(0), {}), /34%/);
  assert.equal(Talk.oddsLine({ force: 2 }, true), null, 'no pool, no odds');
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

test('Skippy takes the Force: Force dice rolls, dark results and the Force tab', () => {
  for (const t of ['force-roll', 'force-dark', 'force-tip']) {
    const p = Talk.pick(t, ALL, seq(0));
    assert.equal(p.lines[0].who, 'skippy', t);
    assert.equal(p.tip, true, t);
    assert.equal(Talk.pick(t, OLD), null, `${t}: nobody else speaks for the Force`);
  }
  assert.ok(Talk.BEEPS.has('skippy'), 'he is an astromech: sound and translation');
});

test('BB-8 navigates: the Galaxy Map, Astrogation checks and jumps', () => {
  for (const t of ['map-tip', 'astro', 'jump-tip']) {
    const p = Talk.pick(t, ALL, seq(0));
    assert.equal(p.lines[0].who, 'bb8', t);
    assert.equal(p.tip, true, t);
    assert.equal(Talk.pick(t, OLD), null, `${t}: nobody else navigates`);
  }
  assert.ok(Talk.BEEPS.has('bb8'));
});
