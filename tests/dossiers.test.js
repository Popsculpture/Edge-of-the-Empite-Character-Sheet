'use strict';
// The Dossiers (app/dossiers.js and app/gm.js): three lists of people, each
// with a story card and, for adversaries always, a stat block; the name
// generator, the personality roller and the quick build.

const test = require('node:test');
const assert = require('node:assert/strict');

global.window = global;
global.SW = {};
require('../data/weapons.js');
global.Sheet = { companionStats: r => r.stats, cleanCompStats: x => (x ? JSON.parse(JSON.stringify(x)) : null), cardToggle: () => ({ open: true }), toggleCard() {}, compEditing: new Set() };
global.Engine = { getGear: () => null };
const Dossiers = require('../app/dossiers.js');

// A repeatable roll.
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function freshGm(store) {
  const mem = Object.assign({}, store || {});
  global.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  delete require.cache[require.resolve('../app/gm.js')];
  const GM = require('../app/gm.js');
  let n = 0;
  GM.init({ desk: () => 'campA', changed() {}, redraw() {}, notice() {}, genId: () => 'id' + (++n) });
  return { GM, mem };
}

test('the name generator gives names in each style, and the same roll gives the same names', () => {
  for (const s of Dossiers.STYLES) {
    const list = Dossiers.names(s.key, 6, seeded(7));
    assert.equal(list.length, 6, `${s.key} gives six different names`);
    list.forEach(n => assert.ok(n.length > 1 && n.length <= 60, `${s.key}: "${n}"`));
  }
  assert.deepEqual(Dossiers.names('core', 5, seeded(3)), Dossiers.names('core', 5, seeded(3)));
  Dossiers.names('droid', 10, seeded(11)).forEach(n => assert.match(n, /^[A-Z0-9]+-[A-Z0-9]+/, 'a droid has a designation'));
  assert.equal(Dossiers.styleFor('Twi\'lek'), 'twilek');
  assert.equal(Dossiers.styleFor('Corellian Human'), 'core');
  assert.equal(Dossiers.styleFor('Ithorian'), 'ithorian');
  assert.equal(Dossiers.styleFor('Klatooinian'), 'alien');
  assert.equal(Dossiers.styleFor(''), '');
});

test('every people a quick build can pick has its own names, rolled a part at a time', () => {
  const species = [...new Set(Dossiers.STYLES.map(s => s.species).filter(Boolean).concat(Dossiers.MORE_SPECIES))];
  species.forEach(sp => assert.notEqual(Dossiers.styleFor(sp), 'alien', `${sp} has a style of its own`));
  // A Hutt can carry a given name, a clan, a family and a title: four dice.
  const hutt = Dossiers.names('hutt', 40, seeded(5));
  assert.ok(hutt.some(n => n.split(' ').length >= 3), 'some Hutts have clan and family names');
  assert.ok(hutt.some(n => !n.includes(' ')), 'and some go by one name');
  // A part's pool belongs to its people: no Twi'lek gets a Wookiee's name.
  const wook = new Set(Dossiers.STYLES.find(s => s.key === 'wookiee').parts[0].pool);
  Dossiers.names('twilek', 30, seeded(8)).forEach(n => assert.ok(!wook.has(n.split(' ')[0]), n));
  // Never the same word twice in a row (an old family's double name).
  Dossiers.names('core', 60, seeded(2)).forEach(n => assert.doesNotMatch(n, /\b(\w+)-\1\b/));
});

test('a rolled personality has a demeanour, a quirk and a secret, and a want and an offer beside it', () => {
  const p = Dossiers.persona(seeded(5));
  assert.match(p.text, /^[A-Z].*\. [A-Z].*\. Secret: [a-z].*\.$/);
  assert.ok(p.wants && p.offers);
});

test('a quick build follows the tier: minions roll as a group, a nemesis has strain and a sidearm', () => {
  const minion = Dossiers.build({ tier: 'minion', role: 'soldier', species: 'Human' }, seeded(1)).stats;
  assert.equal(minion.tier, 'minion');
  assert.ok(minion.skills.every(([, r]) => r === null), 'group skills have no ranks of their own');
  assert.equal(minion.strain, null);
  assert.equal(minion.weapons.length, 1);
  assert.equal(minion.soak, minion.ch.br + 2, 'armour adds to Brawn');

  const nem = Dossiers.build({ tier: 'nemesis', role: 'brute' }, seeded(2)).stats;
  assert.equal(nem.ch.br, 4, 'the role\'s main characteristic');
  assert.ok(nem.strain > 0);
  assert.deepEqual(nem.talents, [['Adversary', 2]]);
  assert.equal(nem.weapons.length, 2);
  const axe = nem.weapons.find(w => w.skill === 'Melee' && /ax/i.test(w.name));
  assert.equal(axe.dmg, nem.ch.br + 3, 'melee damage is shown with Brawn added');
  assert.ok(nem.wounds > minion.wounds);

  const ally = Dossiers.build({ tier: '', list: 'ally' }, seeded(4));
  assert.equal(ally.stats, null, 'no stat block when none is asked for');
  assert.ok(ally.name && ally.persona && ally.wants && ally.offers && ally.role && ally.species);
  assert.equal(Dossiers.build({ species: 'Droid' }, seeded(9)).kind, 'droid');
  // Every role's weapons are in the weapon list.
  Dossiers.ROLES.forEach(r => r.weapons.forEach(k => assert.ok(Dossiers.weaponFor(k, 2), `${r.key}: ${k}`)));
});

test('the library files everyone under a list; an adversary always has numbers, an ally may not', () => {
  const old = { rev: 9, npcs: [{ id: 'a', name: 'Old thug', stats: { tier: 'minion', ch: {}, wounds: 4 } }, { id: 'b', name: 'Lost numbers' },
    { id: 'c', name: 'Mira', list: 'ally', role: 'Mechanic', face: 'javascript:alert(1)' }, { id: 'd', name: 'Clerk', list: 'npc', face: 'data:image/jpeg;base64,AAAA' }] };
  const { GM } = freshGm({ sw_gm_lib: JSON.stringify(old), sw_gm_split: '1' });
  const d = GM.get();
  assert.deepEqual(d.npcs.map(r => r.list), ['adv', 'adv', 'ally', 'npc'], 'entries from before are adversaries');
  assert.ok(d.npcs[1].stats, 'an adversary that had no numbers is given some');
  assert.equal(d.npcs[2].stats, null);
  assert.equal(d.npcs[2].role, 'Mechanic');
  assert.equal(d.npcs[2].face, '', 'only a picture is kept as a face');
  assert.equal(d.npcs[3].face, 'data:image/jpeg;base64,AAAA');
  assert.equal(GM.fights(d.npcs[2]), false, 'an ally with no stat block cannot be put in a fight');
  assert.deepEqual(GM.dossiers('npc').map(r => r.name), ['Clerk']);
});

test('a fight gets a copy of the stat block, and the story card stays in the Dossiers', () => {
  const { GM } = freshGm({ sw_gm_split: '1' });
  const rec = Object.assign(GM.newNpc('', 'ally'), { name: 'Bodyguard', persona: 'Loyal', face: 'data:image/jpeg;base64,AAAA', stats: { tier: 'rival', ch: { br: 3 }, wounds: 12, skills: [] } });
  assert.ok(GM.addNpc(rec));
  const enc = GM.buildEncounter('Ambush', []);
  GM.get().encounters.find(e => e.id === enc).foes.push(Object.assign({}, rec, { id: 'f1' }));
  GM.save();
  const foe = GM.tidy(GM.get()).encounters[0].foes[0];
  assert.equal(foe.name, 'Bodyguard');
  assert.equal(foe.face, undefined, 'no picture is copied into a fight');
  assert.equal(foe.persona, undefined);
});

test('pictures stop before the Dossiers grow too big to sync', () => {
  const { GM } = freshGm({ sw_gm_split: '1' });
  const a = GM.newNpc('', 'npc'), b = GM.newNpc('', 'npc');
  GM.addNpc(a); GM.addNpc(b);
  const big = 'data:image/jpeg;base64,' + 'A'.repeat(500000);
  assert.equal(GM.setFace(a, big), true);
  assert.equal(GM.setFace(b, big), false, 'a second big picture would not fit');
  assert.equal(GM.setFace(a, big.slice(0, 1000)), true, 'replacing a picture counts the old one as gone');
});
