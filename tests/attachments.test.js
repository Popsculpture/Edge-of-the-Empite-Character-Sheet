'use strict';
// Attachments on hard points: which ones an item is offered (EotE Core
// p.187-195), what stops one going on, and that taking one off gives the
// hard points and the item's printed numbers back.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers.js');

const app = loadApp();
const { Engine, SW } = app;

const byName = (list, name) => {
  const it = list.find(x => x.name === name);
  assert.ok(it, `${name} is in the catalogue`);
  return it;
};
const att = key => {
  const def = Engine.getAttachment(key);
  assert.ok(def, `${key} is an attachment`);
  return def;
};
const weapon = name => byName(SW.weapons, name);
const armor = name => byName(SW.armor, name);
const suits = (cat, item, key) => Engine.attachmentSuits(cat, item, att(key));
// Copied into this realm: deepEqual compares prototypes, and the engine runs in a vm.
const offered = (cat, item) => Array.from(Engine.attachmentChoices(cat, item).fit, d => d.key);
const suiting = (cat, item) => Array.from(SW.attachments.filter(d => Engine.attachmentSuits(cat, item, d)), d => d.key);

// One specific weapon or suit carrying attachments, as the Gear page makes it.
function instance(cat, base, keys = []) {
  return Engine.rebuildInstance({
    key: 'INST-test', cat, name: base.name, baseKey: base.key, baseSnapshot: null,
    attachments: keys.map(key => ({ key, mods: {}, burned: {} })), instance: true,
  });
}
// The same for something built at the bench, which carries a snapshot.
function craftedInstance(templateKey, options = [], keys = []) {
  const found = Engine.craftTemplate(templateKey);
  assert.ok(found, `${templateKey} is a crafting template`);
  const base = Engine.applyCraftOptions(
    Engine.craftedItemFrom(found.template, found.category, 'CRAFT-test', found.template.name),
    options.map(name => ({ name, text: '', kind: 'imp' })));
  return Engine.rebuildInstance({
    key: 'INST-test', cat: base.cat, name: base.name, baseKey: null, baseSnapshot: base,
    attachments: keys.map(key => ({ key, mods: {}, burned: {} })), instance: true,
    crafted: true, templateKey: base.templateKey, categoryKey: base.categoryKey, craftOptions: base.craftOptions,
  });
}

test('every attachment rule names things the catalogue actually has', () => {
  const cats = new Set();
  for (const w of SW.weapons) for (const c of w.categories) cats.add(c);
  for (const a of SW.armor) for (const c of a.categories) cats.add(c);
  const skills = new Set(SW.weapons.map(w => w.skillKey));
  const types = new Set(SW.weapons.map(w => w.type));
  const keys = new Set(SW.weapons.map(w => w.key));
  const slots = SW.attachmentKinds.slots;
  for (const def of SW.attachments) {
    assert.ok(def.fits, `${def.name} says in words what it fits`);
    if (def.slot) assert.ok(slots[def.slot], `${def.name}: slot ${def.slot} is named`);
    for (const c of (def.on || [])) {
      for (const k of [...(c.cat || []), ...(c.allCat || []), ...(c.notCat || [])]) assert.ok(cats.has(k), `${def.name}: category ${k}`);
      for (const k of (c.skill || [])) assert.ok(skills.has(k), `${def.name}: skill ${k}`);
      for (const k of [...(c.type || []), ...(c.notType || [])]) assert.ok(types.has(k), `${def.name}: type ${k}`);
      for (const k of [...(c.key || []), ...(c.notKey || [])]) assert.ok(keys.has(k), `${def.name}: item ${k}`);
    }
  }
  for (const [k, more] of Object.entries(SW.attachmentKinds.implies)) {
    for (const c of [k, ...more]) assert.ok(cats.has(c), `implied category ${c}`);
  }
});

test('a riot shield is not offered a Bipod Mount, or anything else built for a gun or a blade', () => {
  const shield = weapon('Riot Shield');
  assert.equal(suits('weapon', shield, 'ATT_BIPOD'), false);
  assert.ok(!offered('weapon', shield).includes('ATT_BIPOD'));
  const fitsAShield = suiting('weapon', shield).sort();
  assert.deepEqual(fitsAShield, ['ATT_SUPWPNCUSTOM', 'ATT_WEIGHTEDHEAD']);
  // It has one hard point, so the two-point Weighted Head suits it but waits.
  assert.deepEqual(offered('weapon', shield), ['ATT_SUPWPNCUSTOM']);
  for (const s of SW.weapons.filter(w => w.categories.includes('Shield'))) {
    for (const key of ['ATT_BIPOD', 'ATT_BALANCEDHILT', 'ATT_TELESCOPIC', 'ATT_MONOEDGE', 'ATT_WPNSLING']) {
      assert.equal(suits('weapon', s, key), false, `${key} on ${s.name}`);
    }
  }
});

test('a blaster rifle is offered what a rifle takes and nothing made for pistols, blades or armor', () => {
  const rifle = weapon('Blaster Rifle');
  const list = offered('weapon', rifle);
  for (const key of ['ATT_BIPOD', 'ATT_FOREARMGRIP', 'ATT_SPINBARREL', 'ATT_MARKSMANBARREL', 'ATT_SPREADBARREL',
    'ATT_TELESCOPIC', 'ATT_MULTIOPTIC', 'ATT_WPNSLING', 'ATT_UBGRENADE', 'ATT_SUPWPNCUSTOM']) {
    assert.ok(list.includes(key), `${key} is offered`);
  }
  for (const key of ['ATT_ACTUATING', 'ATT_FILEDSIGHT', 'ATT_SHORTBARREL', 'ATT_BALANCEDHILT', 'ATT_MONOEDGE',
    'ATT_SERRATED', 'ATT_WEIGHTEDHEAD', 'ATT_BOWRECOCK', 'ATT_TRIPOD', 'ATT_CORTOSIS']) {
    assert.ok(!list.includes(key), `${key} is not offered`);
  }
});

test('each weapon limit in the book holds', () => {
  const pistol = weapon('Blaster Pistol'), heavyRifle = weapon('Heavy Blaster Rifle');
  const carbine = weapon('Blaster Carbine'), sword = weapon('Vibrosword'), club = weapon('Truncheon');
  const slug = weapon('Slugthrower Rifle');
  // Pistols.
  assert.ok(suits('weapon', pistol, 'ATT_ACTUATING'));
  assert.ok(suits('weapon', weapon('Holdout Blaster'), 'ATT_ACTUATING'), 'a holdout is a blaster pistol');
  assert.ok(!suits('weapon', weapon('Disruptor Pistol'), 'ATT_ACTUATING'), 'not a blaster');
  assert.ok(suits('weapon', pistol, 'ATT_FILEDSIGHT') && suits('weapon', pistol, 'ATT_SHORTBARREL'));
  assert.ok(!suits('weapon', pistol, 'ATT_BIPOD') && !suits('weapon', pistol, 'ATT_WPNSLING'));
  // Long arms.
  assert.ok(suits('weapon', heavyRifle, 'ATT_SPINBARREL') && suits('weapon', heavyRifle, 'ATT_BIPOD'));
  assert.ok(!suits('weapon', heavyRifle, 'ATT_FOREARMGRIP'), 'no forearm grip on a heavy rifle');
  assert.ok(!suits('weapon', heavyRifle, 'ATT_MARKSMANBARREL'), 'the marksman barrel is for blaster rifles alone');
  assert.ok(suits('weapon', carbine, 'ATT_SPREADBARREL') && !suits('weapon', carbine, 'ATT_SPINBARREL'));
  assert.ok(suits('weapon', slug, 'ATT_BIPOD') && !suits('weapon', slug, 'ATT_SPINBARREL'), 'a slugthrower has no blaster barrel');
  assert.ok(suits('weapon', weapon('Light Repeating Blaster'), 'ATT_BIPOD'));
  assert.ok(suits('weapon', weapon('Light Repeating Blaster'), 'ATT_TRIPOD'));
  assert.ok(suits('weapon', weapon('Heavy Repeating Blaster'), 'ATT_TRIPOD'));
  assert.ok(!suits('weapon', weapon('Blaster Rifle'), 'ATT_TRIPOD'));
  assert.ok(suits('weapon', weapon('GALAAR-15 Blaster Carbine'), 'ATT_FOREARMGRIP'), 'its categories were empty');
  // Bowcasters.
  assert.ok(suits('weapon', weapon('Bowcaster'), 'ATT_BOWRECOCK') && !suits('weapon', slug, 'ATT_BOWACCEL'));
  // Sights go on anything that shoots, short of a thrown weapon or a flamer.
  assert.ok(suits('weapon', pistol, 'ATT_TELESCOPIC') && !suits('weapon', sword, 'ATT_TELESCOPIC'));
  assert.ok(!suits('weapon', weapon('Flame Projector'), 'ATT_TELESCOPIC'));
  assert.ok(!suits('weapon', weapon('Voss Warspear (thrown)'), 'ATT_MULTIOPTIC'));
  // Melee.
  assert.ok(suits('weapon', sword, 'ATT_MONOEDGE') && suits('weapon', sword, 'ATT_SERRATED') && suits('weapon', sword, 'ATT_BALANCEDHILT'));
  assert.ok(!suits('weapon', sword, 'ATT_WEIGHTEDHEAD'));
  assert.ok(suits('weapon', club, 'ATT_WEIGHTEDHEAD') && !suits('weapon', club, 'ATT_MONOEDGE'));
  assert.ok(suits('weapon', weapon('Shock Gloves'), 'ATT_WEIGHTEDHEAD') && !suits('weapon', weapon('Shock Gloves'), 'ATT_BALANCEDHILT'));
  // A lightsaber takes none of the conventional weapon fittings.
  const saber = weapon('Basic Lightsaber');
  assert.deepEqual(suiting('weapon', saber), ['ATT_SUPWPNCUSTOM']);
  // Nor does a one-shot munition.
  assert.ok(!suits('weapon', weapon('Anti-Armor Micro-Rocket'), 'ATT_WPNSLING'));
});

test('armor attachments go on armor only, and weapon attachments on weapons only', () => {
  const rifle = weapon('Blaster Rifle'), laminate = armor('Laminate');
  for (const def of SW.attachments) {
    if (def.cat === 'armor') assert.equal(Engine.attachmentSuits('weapon', rifle, def), false, `${def.name} on a rifle`);
    else assert.equal(Engine.attachmentSuits('armor', laminate, def), false, `${def.name} on a suit`);
  }
  assert.ok(offered('weapon', rifle).every(k => att(k).cat === 'weapon'));
  assert.ok(offered('armor', laminate).every(k => att(k).cat === 'armor'));
});

test('each armor limit in the book holds', () => {
  const laminate = armor('Laminate'), padded = armor('Padded Armor'), enviro = armor('Enviro-suit');
  for (const key of ['ATT_CORTOSIS', 'ATT_OPTICSUITE', 'ATT_OPTICALCAMO', 'ATT_SUPARMCUSTOM']) {
    assert.ok(suits('armor', padded, key) && suits('armor', laminate, key), `${key} goes on any armor`);
  }
  for (const key of ['ATT_THERMSHIELD', 'ATT_HEATING', 'ATT_STRENGTHSYS', 'ATT_VACUUMSEAL']) {
    assert.ok(suits('armor', laminate, key), `${key} on laminate`);
    assert.ok(!suits('armor', padded, key), `${key} on padded armor`);
  }
  assert.ok(suits('armor', enviro, 'ATT_HEATING'), 'a sealed full-body suit takes a heating system');
  assert.ok(!suits('armor', enviro, 'ATT_STRENGTHSYS'), 'but it is no hard suit');
  assert.ok(!suits('armor', enviro, 'ATT_VACUUMSEAL'), 'and it is sealed already');
});

test('hard points, one of each, and one attachment per spot', () => {
  const rifle = weapon('Blaster Rifle');           // 4 hard points
  assert.equal(rifle.hp, 4);
  assert.equal(Engine.attachmentBlock('weapon', instance('weapon', rifle), att('ATT_BIPOD')), null);
  const withBipod = instance('weapon', rifle, ['ATT_BIPOD']);
  assert.equal(Engine.attachmentBlock('weapon', withBipod, att('ATT_BIPOD')).code, 'fitted');
  assert.equal(Engine.attachmentBlock('weapon', withBipod, att('ATT_FOREARMGRIP')).code, 'slot', 'one thing under the barrel');
  assert.equal(Engine.attachmentBlock('weapon', withBipod, att('ATT_TELESCOPIC')), null);
  const twoBarrels = Engine.attachmentBlock('weapon', instance('weapon', rifle, ['ATT_SPINBARREL']), att('ATT_MARKSMANBARREL'));
  assert.equal(twoBarrels.code, 'slot');
  const full = instance('weapon', rifle, ['ATT_SPINBARREL', 'ATT_UBGRENADE']);   // 2 + 2
  assert.equal(Engine.hardPointsFree(full), 0);
  assert.equal(Engine.attachmentBlock('weapon', full, att('ATT_TELESCOPIC')).code, 'hp');
  const choices = Engine.attachmentChoices('weapon', full);
  assert.equal(choices.fit.length, 0);
  assert.ok(choices.waiting.some(w => w.def.key === 'ATT_TELESCOPIC'), 'what would fit with room is still named');
  assert.ok(!choices.waiting.some(w => w.def.key === 'ATT_SPINBARREL'), 'what is already on is not');
  assert.equal(Engine.attachmentBlock('weapon', full, att('ATT_SHORTBARREL')).code, 'kind');
  // A suit holds one environmental system.
  const suit = instance('armor', armor('Heavy Battle Armor'), ['ATT_HEATING']);
  assert.equal(Engine.attachmentBlock('armor', suit, att('ATT_THERMSHIELD')).code, 'slot');
});

test('the three piles account for every attachment of that kind', () => {
  for (const [cat, list] of [['weapon', SW.weapons], ['armor', SW.armor]]) {
    const total = Engine.attachmentsFor(cat).length;
    for (const it of list.filter(x => (x.hp || 0) > 0)) {
      const c = Engine.attachmentChoices(cat, it);
      assert.equal(c.fit.length + c.waiting.length + c.other, total, it.name);
      for (const def of c.fit) assert.ok((def.hp || 0) <= it.hp, `${def.name} fits ${it.name}`);
    }
  }
});

test('crafted items are read by what their template stands for', () => {
  const blade = craftedInstance('CRAFT_BLADE');
  assert.ok(suits('weapon', blade, 'ATT_SERRATED') && !suits('weapon', blade, 'ATT_BIPOD'));
  const shield = craftedInstance('CRAFT_SHIELD');
  assert.ok(!suits('weapon', shield, 'ATT_BALANCEDHILT') && suits('weapon', shield, 'ATT_SUPWPNCUSTOM'));
  const rifle = craftedInstance('CRAFT_ENERGYRIF');
  assert.ok(suits('weapon', rifle, 'ATT_MARKSMANBARREL') && suits('weapon', rifle, 'ATT_BIPOD'));
  assert.ok(!suits('weapon', craftedInstance('CRAFT_SOLIDRIF'), 'ATT_MARKSMANBARREL'));
  const plain = craftedInstance('CRAFT_ARM_CUSTOM');
  assert.ok(suits('armor', plain, 'ATT_CORTOSIS') && !suits('armor', plain, 'ATT_VACUUMSEAL'));
  const sealable = craftedInstance('CRAFT_ARM_CUSTOM', ['Sealable']);
  assert.ok(suits('armor', sealable, 'ATT_VACUUMSEAL') && suits('armor', sealable, 'ATT_HEATING'));
  assert.ok(suits('armor', craftedInstance('CRAFT_ARM_SEG'), 'ATT_STRENGTHSYS'));
});

test('taking an attachment off gives back its hard points and undoes its numbers', () => {
  const rifle = weapon('Blaster Rifle');
  const inst = instance('weapon', rifle, ['ATT_SPINBARREL', 'ATT_TELESCOPIC']);
  assert.equal(Engine.hardPointsFree(inst), 1);
  assert.equal(inst.damage, rifle.damage + 1);
  assert.ok(!offered('weapon', inst).includes('ATT_SPREADBARREL'), 'the barrel is taken');
  // What the Remove button does: drop the entry and rebuild.
  inst.attachments.splice(0, 1);
  const after = Engine.rebuildInstance(inst);
  assert.equal(Engine.hardPointsFree(after), 3);
  assert.equal(after.damage, rifle.damage);
  assert.deepEqual(after.attachments.map(a => a.key), ['ATT_TELESCOPIC']);
  assert.ok(offered('weapon', after).includes('ATT_SPREADBARREL'), 'and the barrel is free again');
  assert.ok(offered('weapon', after).includes('ATT_SPINBARREL'), 'it can go straight back on');
  after.attachments.splice(0, 1);
  const bare = Engine.rebuildInstance(after);
  assert.equal(Engine.hardPointsFree(bare), rifle.hp);
  assert.equal(Engine.hardPointsUsed(bare), 0);
});

test('an attachment fitted before the limits existed stays on, and can come off', () => {
  const shield = weapon('Riot Shield');
  const inst = instance('weapon', shield, ['ATT_BIPOD']);
  assert.deepEqual(inst.attachments.map(a => a.key), ['ATT_BIPOD'], 'rebuilding does not strip it');
  assert.equal(Engine.hardPointsFree(inst), 0, 'and it still holds its hard point');
  assert.equal(suits('weapon', inst, 'ATT_BIPOD'), false, 'the panel can mark it as out of place');
  inst.attachments.splice(0, 1);
  assert.equal(Engine.hardPointsFree(Engine.rebuildInstance(inst)), shield.hp);
});

// ── Superior (EotE Core p.157) ──────────────────────────────────────────────
test('Superior Weapon Customization adds 1 damage and an automatic Advantage, and takes both away again', () => {
  for (const name of ['Blaster Rifle', 'Vibrosword']) {
    const base = weapon(name);
    assert.equal(Engine.weaponAutoAdvantage(base), 0);
    const inst = instance('weapon', base, ['ATT_SUPWPNCUSTOM']);
    assert.equal(inst.damage, base.damage + 1, `${name} damage`);
    assert.ok(inst.qualities.some(q => q.key === 'SUPERIOR'));
    assert.equal(Engine.weaponAutoAdvantage(inst), 1);
    inst.attachments.splice(0, 1);
    const bare = Engine.rebuildInstance(inst);
    assert.equal(bare.damage, base.damage);
    assert.equal(Engine.weaponAutoAdvantage(bare), 0);
  }
  // A weapon printed as Superior rolls the Advantage too; its damage is as printed.
  const ryyk = weapon('Ryyk Blade');
  assert.equal(Engine.weaponAutoAdvantage(ryyk), 1);
});

test('Superior Armor Customization adds 1 soak and takes 1 off encumbrance, down to nothing', () => {
  const laminate = armor('Laminate');
  const suit = instance('armor', laminate, ['ATT_SUPARMCUSTOM']);
  assert.equal(suit.soak, laminate.soak + 1);
  assert.equal(suit.encumbrance, laminate.encumbrance - 1);
  assert.equal(suit.defense, laminate.defense);
  const coveralls = armor('Pit Crew Coveralls');            // encumbrance 1
  assert.equal(instance('armor', coveralls, ['ATT_SUPARMCUSTOM']).encumbrance, 0);
  const vest = armor('A/KT Tracker Utility Vest');          // encumbrance 0 already
  const fine = instance('armor', vest, ['ATT_SUPARMCUSTOM']);
  assert.equal(fine.encumbrance, 0, 'never below nothing, and never heavier');
  assert.equal(fine.soak, vest.soak + 1);
  suit.attachments.splice(0, 1);
  const plain = Engine.rebuildInstance(suit);
  assert.equal(plain.soak, laminate.soak);
  assert.equal(plain.encumbrance, laminate.encumbrance);
});

test('a worn suit made Superior raises the character\'s soak by 1', () => {
  const { makeCharacter } = require('./helpers.js');
  const laminate = armor('Laminate');
  const s = makeCharacter(app);
  s.equipment.armor[laminate.key] = { qty: 1, carry: true, show: true, equip: true };
  const before = Engine.derive(s);
  assert.ok(before, 'the test character derives');
  const worn = instance('armor', laminate, ['ATT_SUPARMCUSTOM']);
  delete s.equipment.armor[laminate.key];
  s.customItems = { [worn.key]: worn };
  s.equipment.armor[worn.key] = { qty: 1, carry: true, show: true, equip: true };
  Engine.setCustomItems(s.customItems);
  try {
    const after = Engine.derive(s);
    assert.equal(after.soak, before.soak + 1);
  } finally {
    Engine.setCustomItems({});
  }
});

test('an encumbrance mod still stops at 1', () => {
  const knife = weapon('Vibroknife');                        // encumbrance 1, 2 hard points
  assert.equal(knife.encumbrance, 1);
  const inst = Engine.rebuildInstance({
    key: 'INST-test', cat: 'weapon', name: knife.name, baseKey: knife.key, baseSnapshot: null,
    attachments: [{ key: 'ATT_BALANCEDHILT', mods: { 1: 1 }, burned: {} }], instance: true,
  });
  assert.equal(att('ATT_BALANCEDHILT').mods[1].text, 'Reduce encumbrance by 1, to a minimum of 1');
  assert.equal(inst.encumbrance, 1);
});
