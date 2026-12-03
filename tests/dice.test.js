'use strict';
// The dice tray (app/dice.js): pressing ROLL must show a result.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Just enough of a page for the tray: the elements it fills, and its listeners.
function loadTray() {
  const els = {}, on = {};
  const el = id => els[id] || (els[id] = { id, innerHTML: '', textContent: '', style: { setProperty() {} },
    offsetWidth: 0, querySelector: () => null, classList: { add() {}, remove() {}, toggle() {}, contains: () => false } });
  const document = {
    readyState: 'complete', documentElement: el('html'),
    addEventListener: (type, fn) => { on[type] = fn; },
    // The console already exists, so init() only wires the clicks.
    getElementById: el,
  };
  const ctx = vm.createContext({ document, setTimeout: () => 0, clearTimeout() {} });
  const src = fs.readFileSync(path.join(__dirname, '..', 'app', 'dice.js'), 'utf8');
  const Dice = vm.runInContext(src + '\n;Dice', ctx);
  const press = data => on.click({ target: { closest: sel => (sel.startsWith('[data-dc]') ? { dataset: data } : null) } });
  return { Dice, els, press };
}

test('pressing ROLL shows a result for the pool', () => {
  const { Dice, els, press } = loadTray();
  Dice.setPoolFromUpgrade('Initiative (Cool)', 2, 1, 0, 'init', 'Cool');
  press({ dc: 'roll' });
  assert.match(els['dc-results'].innerHTML, /dc-verdict/);
  assert.match(els['dc-results'].innerHTML, /data-dc-apply="init"/);
});

test('a roll made without the tray still counts its results', () => {
  const { Dice } = loadTray();
  const r = Dice.quickRoll(2, 1);
  assert.deepEqual(Object.keys(r).sort(), ['a', 's', 'tr']);
});

// Talent options reshape the pool that is shown and rolled, and give back
// the player's own pool when unticked.
test('ticked talents reshape the pool; unticked, it is the player\'s again', () => {
  const { Dice } = loadTray();
  const plain = v => JSON.parse(JSON.stringify(v));
  Dice.setPoolFromUpgrade('Stealth check', 2, 1, 0, 'skill', 'Stealth');
  Dice.addDie('setback', 2);
  Dice.addDie('difficulty', 2);
  Dice.addDie('challenge', 1);
  Dice.setOptions({ opts: [
    { id: 'Sleight of Mind', name: 'Sleight of Mind', fx: [['boost', 2]], max: 1, auto: true },
    { id: 'Keen Eyed', name: 'Keen Eyed', fx: [['setback', 1]], max: 1, auto: true },
    { id: 'Frenzied Attack', name: 'Frenzied Attack', fx: [['upgrade', 1]], max: 3 },
    { id: 'Congenial', name: 'Congenial', fx: [['downgrade', 1]], max: 2 },
    { id: 'Stalker', name: 'Stalker', fx: [['boost', 1]], max: 1, auto: true, included: true },
  ], info: [] }, null);
  let p = plain(Dice.effective());
  assert.deepEqual([p.boost, p.setback], [2, 1], 'auto ones start ticked; one already in the pool adds nothing');
  Dice.setOpt(2, 3);                       // upgrade three times: two greens, then one more added
  Dice.setOpt(3, 2);                       // downgrade twice: one challenge, then nothing to downgrade
  p = plain(Dice.effective());
  assert.deepEqual([p.ability, p.proficiency], [1, 3]);
  assert.deepEqual([p.difficulty, p.challenge], [3, 0]);
  Dice.setOpt(0, 0); Dice.setOpt(1, 0); Dice.setOpt(2, 0); Dice.setOpt(3, 0);
  p = plain(Dice.effective());
  assert.deepEqual([p.ability, p.proficiency, p.boost, p.setback, p.difficulty, p.challenge], [2, 1, 0, 2, 2, 1]);
});

test('damage: weapon, successes and talents, then what soak lets through', () => {
  const { Dice } = loadTray();
  const blaster = { base: 6, parts: [['Weapon', 6]], pierce: 0, breach: 0 };
  assert.equal(Dice.hitDamage(blaster, 0, [], null), null, 'a miss deals nothing');
  let d = Dice.hitDamage(blaster, 3, [{ name: 'Point Blank', fx: [['damage', 2]], k: 1 }], 5);
  assert.deepEqual([d.total, d.dealt, d.unit], [11, 6, 'wounds']);
  // Pierce cuts soak point for point; Breach by ten a rank; neither below zero.
  d = Dice.hitDamage(Object.assign({}, blaster, { pierce: 3 }), 1, [], 5);
  assert.equal(d.dealt, 5);
  d = Dice.hitDamage(Object.assign({}, blaster, { breach: 1 }), 1, [], 12);
  assert.equal(d.dealt, 5);
  // Stun damage is strain, soak still counts; Momentum steps multiply.
  d = Dice.hitDamage(Object.assign({}, blaster, { stun: true }), 2, [{ name: 'Momentum', fx: [['damage', 1]], k: 2 }], 4);
  assert.deepEqual([d.total, d.dealt, d.unit], [10, 6, 'strain']);
  // A ship weapon meets armor; Breach takes a point of it per rank.
  d = Dice.hitDamage({ base: 6, parts: [['Weapon', 6]], vehicle: true, breach: 2 }, 2, [], 3);
  assert.deepEqual([d.total, d.dealt, d.unit], [8, 7, 'hull trauma']);
  // Extra hits from Auto-fire or Linked deal the weapon and the successes only.
  assert.equal(Dice.hitDamage(blaster, 2, [{ name: 'Point Blank', fx: [['damage', 2]], k: 1 }], null).next, 8);
});

test('after a hit: the qualities the roll can buy, with their numbers', () => {
  const { Dice } = loadTray();
  const plain = v => JSON.parse(JSON.stringify(v));
  const flamer = { base: 5, parts: [['Weapon', 5]], crit: 2,
    quals: [['BLAST', 2], ['BURN', 2], ['PIERCE', 2], ['VICIOUS', 3], ['KNOCKDOWN', 0], ['SUNDER', 0], ['LIMITEDAMMO', 1]] };
  const hit = plain(Dice.hitQualities(flamer, { s: 3, a: 2, tr: 0 }));
  const by = k => hit.rows.find(r => r.key === k);
  assert.deepEqual(hit.rows.map(r => r.key), ['BLAST', 'BURN', 'KNOCKDOWN', 'SUNDER'], 'passive qualities are not on the list');
  assert.equal(by('BLAST').c, 2);
  assert.match(by('BLAST').t, /takes 5 damage/, 'Blast 2 plus 3 net successes');
  assert.match(by('BURN').t, /takes 5 damage .* for 2 rounds/);
  assert.equal(by('SUNDER').c, 1);
  assert.match(by('KNOCKDOWN').more, /silhouette/);
  assert.deepEqual(hit.after, ['Limited Ammo 1: one shot, then a maneuver to reload.']);
  // A miss can still buy Blast (for 3) and Guided, and nothing else.
  const miss = plain(Dice.hitQualities(Object.assign({}, flamer, { quals: flamer.quals.concat([['GUIDED', 3]]) }), { s: 0, a: 3, tr: 0 }));
  assert.deepEqual(miss.rows.map(r => [r.key, r.c]), [['BLAST', 3], ['GUIDED', 3]]);
  assert.match(miss.rows[0].t, /take 2 damage/);
  assert.match(miss.rows[1].t, /3 Ability dice/);
});

test('a Critical Injury roll adds Vicious, Lethal Blows, old crits and extra buys', () => {
  const { Dice } = loadTray();
  const plain = v => JSON.parse(JSON.stringify(v));
  const h = { base: 5, crit: 2, quals: [['VICIOUS', 3], ['VICIOUSDROID', 2]], critPlus: [['Lethal Blows', 20]] };
  let p = plain(Dice.critPlan(h, { crits: 0, times: 1, droid: false }));
  assert.deepEqual([p.cost, p.add], [2, 50], 'Vicious 3 and Lethal Blows 2; droid-only Vicious left out');
  p = plain(Dice.critPlan(h, { crits: 2, times: 3, droid: true }));
  assert.equal(p.add, 30 + 20 + 20 + 20 + 20, 'plus droid Vicious 2, two old crits, two extra buys');
  assert.equal(plain(Dice.critPlan({ crit: 3, quals: [] }, { crits: 0, times: 1 })).add, 0);
});
