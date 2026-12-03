'use strict';
// app/craftplan.js: the crafting difficulty, build time, crafter-side
// results and the droid two-step (Special Modifications p.74-83).
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers.js');

const app = loadApp();
global.window = { SW: app.SW };
const Craft = require('../app/craftplan.js');
const droidCat = () => app.SW.crafting.categories.find(c => c.key === 'droid');
const chassis = key => droidCat().templates.find(t => t.key === key);
const directive = key => droidCat().directives.find(t => t.key === key);
const opts = (...names) => names.map(name => ({ name }));

test('schematics and a lesson learned ease the check, never below Simple', () => {
  const t = { key: 'X', difficulty: 3 };
  assert.equal(Craft.difficulty(t, {}).diff, 3);
  assert.equal(Craft.difficulty(t, { craftSchematics: { X: 1 } }).diff, 2);
  assert.equal(Craft.difficulty(t, { craftSchematics: { X: 1 }, craftLessons: 1 }).diff, 1);
  assert.equal(Craft.difficulty(t, { craftSchematics: { X: 2 }, craftLessons: 3 }).diff, 0);
  assert.equal(Craft.difficulty(t, { craftSchematics: { Y: 2 } }).diff, 3, 'a schematic is for its own template only');
});

test('each success past the first saves 2 hours, to a minimum of 1', () => {
  const uni = app.SW.crafting.universal;
  assert.equal(Craft.hours({ hours: 24 }, 1, uni), 24);
  assert.equal(Craft.hours({ hours: 24 }, 3, uni), 20);
  assert.equal(Craft.hours({ hours: 4 }, 9, uni), 1);
  assert.equal(Craft.hours({ hours: 8 }, 0, uni), 8, 'no successes: the printed time');
});

test('results that land on the crafter', () => {
  const fx = Craft.crafterEffects(opts('Efficient Construction', 'Supply Shortage', 'Exhausting Effort', 'Exhausting Effort',
    'Schematic', 'Lessons Learned', 'Duplicate', 'Wear and Tear', 'Practice Makes Perfect'), { price: 250 });
  assert.equal(fx.refund, 125);
  assert.equal(fx.extraCost, 63);
  assert.equal(fx.strain, 6);
  assert.equal(fx.schematic, 1);
  assert.equal(fx.lessons, 1);
  assert.equal(fx.copies, 1);
  assert.equal(fx.notes.length, 2);
  assert.ok(Craft.isCrafterSide('Program Pattern'));
  assert.ok(!Craft.isCrafterSide('Lethal'));
});

test('every crafter-side name and every choice is real', () => {
  const names = new Set();
  for (const c of app.SW.crafting.categories) {
    for (const g of [...c.improvements, ...c.flaws, ...(c.programImprovements || []), ...(c.programFlaws || [])]) {
      for (const o of g.options) {
        names.add(o.name);
        if (o.pick && o.pick !== 'skill:have' && o.pick !== 'talent:have') {
          assert.ok(Craft.pickChoices(o.pick, app.SW.skills).length > 1, `${c.key}: ${o.name}: ${o.pick}`);
        }
      }
    }
  }
  for (const n of ['Practice Makes Perfect', 'Lessons Learned', 'Efficient Construction', 'Schematic', 'Armor Schematic',
    'Chassis Schematic', 'Program Pattern', 'Exhausting Effort', 'Wear and Tear', 'Supply Shortage', 'Duplicate', 'Doppelganger']) {
    assert.ok(names.has(n), n);
  }
});

test('a chassis becomes a droid with its results folded in', () => {
  const st = Craft.droidFromChassis(chassis('CRAFT_DROID_SPEC'),
    opts('Reinforced Chassis', 'Reinforced Chassis', 'Deflective Carapace', 'Deflective Carapace', 'Deflective Carapace',
      'Armor Plating', 'Unusual Size', 'Superior Hardware', 'Volatile Power Core'),
    { 'Unusual Size': ['smaller'], 'Superior Hardware': ['int'] });
  assert.equal(st.tier, 'rival');
  assert.equal(st.wounds, 13);
  assert.equal(st.defM, 2, 'melee defense stops at 2');
  assert.equal(st.soak, 4);
  assert.equal(st.silhouette, 0);
  assert.equal(st.ch.int, 3);
  assert.equal(st.programmed, false, 'a shell until programmed');
  assert.ok(st.abilities.some(a => a.name === 'Volatile Power Core'));
  const mono = Craft.droidFromChassis(chassis('CRAFT_DROID_MONO'), opts('Unusual Size'), { 'Unusual Size': ['smaller'] });
  assert.equal(mono.silhouette, 0, 'never below silhouette 0');
  const adv = Craft.droidFromChassis(chassis('CRAFT_DROID_ADVCOMBAT'), [], {});
  assert.deepEqual([adv.tier, adv.strain, adv.defR], ['nemesis', 10, 1]);
});

test('programming: a minion takes group skills; Elimination makes a nemesis', () => {
  const labor = Craft.droidFromChassis(chassis('CRAFT_DROID_LABOR'), [], {});
  const rep = Craft.programDroid(labor, directive('DIR_REPAIR'), [], opts('Adaptive Programming'), { 'Adaptive Programming': ['Mechanics'] });
  assert.deepEqual(rep.skills, [['Computers', null], ['Mechanics', null]]);
  assert.deepEqual(rep.talents, [['Gearhead', 1], ['Solid Repairs', 1]]);
  assert.equal(rep.programmed, true);
  assert.equal(labor.programmed, false, 'the shell it came from is untouched');

  const spec = Craft.droidFromChassis(chassis('CRAFT_DROID_SPEC'), [], {});
  const elim = Craft.programDroid(spec, directive('DIR_ELIM'), ['Brawl', 'Melee', 'Ranged (Light)'],
    opts('Adaptive Programming', 'Behavioral Optimization'), { 'Adaptive Programming': ['Stealth'], 'Behavioral Optimization': ['Adversary'] });
  assert.equal(elim.tier, 'nemesis');
  assert.equal(elim.strain, elim.wounds);
  assert.deepEqual(elim.skills.find(s => s[0] === 'Ranged (Light)'), ['Ranged (Light)', 4]);
  assert.deepEqual(elim.skills.find(s => s[0] === 'Stealth'), ['Stealth', 3]);
  assert.deepEqual(elim.talents.find(t => t[0] === 'Adversary'), ['Adversary', 3]);
  assert.equal(Craft.directiveSlots(directive('DIR_ELIM')).length, 3);
});

test('personality traits roll on d100', () => {
  assert.equal(Craft.rollTrait('pos', () => 0)[0].name, 'Loyal');
  assert.equal(Craft.rollTrait('neg', () => 0.85)[0].name, 'Unhinged');
  const seq = [0.93, 0.2];
  let i = 0;
  const gm = Craft.rollTrait('pos', () => seq[i++]);
  assert.equal(gm.length, 1);
  assert.match(gm[0].text, /GM/);
  i = 0;
  const again = Craft.rollTrait('pos', () => [0.97, 0.2][i++]);
  assert.equal(again.length, 2, '96-100: choose one and roll again');
  assert.equal(again[1].name, 'Patient');
});

test('every skill and talent a directive grants is real', () => {
  const skills = new Set(app.SW.skills.map(s => Craft.compSkillName(s)));
  const talents = new Set(app.SW.talents.map(t => t.name));
  // Kill with Kindness comes from a book the app's talent list does not cover yet.
  const notYet = new Set(['Kill with Kindness']);
  for (const d of droidCat().directives) {
    assert.deepEqual([...d.skills], ['Computers'], `${d.name} is a Computers check`);
    for (const [s] of d.grants || []) assert.ok(skills.has(s), `${d.name}: ${s}`);
    for (const [t] of d.talents || []) assert.ok(talents.has(t) || notYet.has(t), `${d.name}: ${t}`);
  }
  assert.ok(talents.has('Indistinguishable'));
  const found = app.Engine.craftDirective('DIR_REPAIR');
  assert.equal(found.template.name, 'Repair Directives');
  assert.ok(found.category.improvements.length && found.category.flaws.length);
});
