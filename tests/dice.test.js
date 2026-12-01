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
