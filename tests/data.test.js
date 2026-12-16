'use strict';
// Checks that the catalog data hangs together: every cross-reference the
// engine follows actually lands on something.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers');

const { Engine: E, SW } = loadApp();

function duplicates(list) {
  const seen = new Set(), dup = new Set();
  for (const k of list) (seen.has(k) ? dup : seen).add(k);
  return [...dup];
}

// Asserts a list of problems is empty, printing the problems when it is not.
// Copies into a local array first: lists built by the vm-loaded data carry a
// foreign Array prototype, which deepStrictEqual treats as a mismatch.
function none(problems) {
  assert.deepEqual([...problems], []);
}

// Checks that fail on the data as it stands today. `todo` keeps them visible
// in the report without failing the run; delete an entry once it is fixed.
const KNOWN = {
};
const known = reason => (reason ? { todo: reason } : {});

for (const name of ['species', 'skills', 'careers', 'specializations', 'weapons', 'armor', 'gear', 'vehicles']) {
  test(`${name} keys are unique`, known(KNOWN[name]), () => {
    none(duplicates(SW[name].map(x => x.key)));
  });
}

test('talent names are unique', known(KNOWN.talents), () => {
  none(duplicates(SW.talents.map(t => t.name.toLowerCase())));
});

// The sheet's book chip shows a talent's source and, on a tap, its page.
// Six companion and homebrew talents have no printed source on file.
test('talent sources name a book and a page', () => {
  const bad = [];
  for (const t of SW.talents) {
    for (const s of t.sources || []) {
      if (!s.book || !s.page) bad.push(`${t.name}: ${JSON.stringify(s)}`);
    }
  }
  none(bad);
  assert.ok(SW.talents.filter(t => (t.sources || []).length).length >= 700);
});

test('careers have eight career skills (six for Force careers), all real', () => {
  const bad = [];
  for (const c of SW.careers) {
    const n = c.career_skill_keys.length;
    const force = c.game === 'fad' || c.name === 'Jedi';
    if (n !== (force ? 6 : 8)) bad.push(`${c.name}: ${n} skills`);
    // Six-skill careers give three free ranks, the rest the usual four.
    if ((c.career_skill_picks || 4) !== (force ? 3 : 4)) bad.push(`${c.name}: ${c.career_skill_picks} picks`);
    for (const k of c.career_skill_keys) if (!E.getSkill(k)) bad.push(`${c.name}: unknown skill ${k}`);
  }
  none(bad);
});

test('every specialization names careers that exist', () => {
  const names = new Set(SW.careers.map(c => c.name));
  const bad = [];
  for (const s of SW.specializations) for (const c of s.careers) if (!names.has(c)) bad.push(`${s.name}: ${c}`);
  none(bad);
});

test('every career has at least one specialization that names it', () => {
  none(SW.careers
    .filter(c => !SW.specializations.some(s => s.careers.includes(c.name)))
    .map(c => c.name));
});

test('every specialization bonus skill resolves to a real skill', known(KNOWN.bonusSkills), () => {
  const bad = [];
  for (const s of SW.specializations) {
    // A "choose any one" slot resolves through the character's pick instead.
    const choice = E.specSkillChoice(s);
    (s.bonus_career_skills || []).forEach((n, i) => {
      if (choice && i === choice.index) return;
      if (!E.nameToKey(n)) bad.push(`${s.name}: ${n}`);
    });
  }
  none(bad);
});

test('every talent tree is five rows of four, costing 5 to 25', () => {
  const bad = [];
  for (const s of SW.specializations) {
    const rows = s.talent_tree || [];
    if (rows.length !== 5) { bad.push(`${s.name}: ${rows.length} rows`); continue; }
    rows.forEach((row, r) => {
      if (row.cost !== (r + 1) * 5) bad.push(`${s.name} row ${r + 1}: cost ${row.cost}`);
      if ((row.talents || []).length !== 4) bad.push(`${s.name} row ${r + 1}: ${(row.talents || []).length} talents`);
    });
  }
  none(bad);
});

test('every talent printed on a tree has a talent entry', known(KNOWN.treeTalents), () => {
  const bad = new Set();
  for (const s of SW.specializations) {
    for (const n of E.treeTalentNames(s)) if (!n || !E.getTalent(n)) bad.add(`${s.name}: ${JSON.stringify(n)}`);
  }
  none(bad);
});

test('tree routing, where present, is a valid 20-box array', () => {
  const bad = SW.specializations.filter(s => s.connections && !E.isConnArray(s.connections)).map(s => s.name);
  none(bad);
});

test('every weapon uses a skill that exists', () => {
  const bad = SW.weapons.filter(w => w.skillKey && !E.getSkill(w.skillKey)).map(w => `${w.name}: ${w.skillKey}`);
  none(bad);
});

// "+N" damage means "Brawn + N", which only makes sense for a weapon swung or
// thrown by hand. A ranged or vehicle weapon reading "+0" is one whose printed
// damage was lost when the catalog was extracted. A weapon that really does no
// damage (a net, a tractor beam) is recorded with no damage (null) instead.
test('no ranged or vehicle weapon has "+0" damage', known(KNOWN.zeroDamage), () => {
  const handSkills = new Set(['MELEE', 'BRAWL', 'LTSABER']);
  none(SW.weapons
    .filter(w => w.damageType === 'add' && w.damage === 0 && !handSkills.has(w.skillKey))
    .map(w => w.name));
});

// A flat 0 is only right where the table really prints "0" (the ink and net
// mini-torpedoes, the Stokhli Spray Stick). A dash or "NA" is null. Lightsaber
// hilts read 0 because the fitted crystal supplies the damage.
test('only weapons printed with 0 damage are recorded as a flat 0', () => {
  const printedZero = new Set(['MINTORPINK', 'MINTORPNET', 'STOKHLI']);
  none(SW.weapons
    .filter(w => w.damageType !== 'add' && w.damage === 0 && w.skillKey !== 'LTSABER' && !printedZero.has(w.key))
    .map(w => w.name)
    .concat(SW.vehicleWeapons.filter(w => w.damage === 0).map(w => `${w.name} (vehicle)`)));
});

// No printed weapon has a crit of 0: the tables print a dash or NA (null) when
// there is none. Bare lightsaber hilts are the exception, since a fitted
// crystal adds its crit to the hilt's 0.
test('no weapon has a crit of 0 except bare lightsaber hilts', () => {
  none(SW.weapons
    .filter(w => w.crit === 0 && !(w.skillKey === 'LTSABER' && w.damage === 0))
    .map(w => w.name)
    .concat(SW.vehicleWeapons.filter(w => w.crit === 0).map(w => `${w.name} (vehicle)`)));
});

test('every weapon mounted on a vehicle is in the vehicle weapon list', () => {
  const known = new Set(SW.vehicleWeapons.map(w => w.key));
  const bad = [];
  for (const v of SW.vehicles) {
    for (const w of v.weapons || []) if (!known.has(w.key)) bad.push(`${v.name}: ${w.key}`);
  }
  none(bad);
});

test('every species has six characteristics, thresholds and starting XP', () => {
  const bad = [];
  for (const sp of SW.species) {
    for (const stat of E.CHAR_STATS) {
      if (!Number.isInteger(sp[stat]) || sp[stat] < 1 || sp[stat] > 5) bad.push(`${sp.name}: ${stat}=${sp[stat]}`);
    }
    for (const f of ['wound_threshold', 'strain_threshold', 'starting_xp']) {
      if (!Number.isInteger(sp[f]) || sp[f] <= 0) bad.push(`${sp.name}: ${f}=${sp[f]}`);
    }
  }
  none(bad);
});

test('Force power links point at cells that exist', () => {
  const bad = [];
  for (const p of E.forcePowerList()) {
    const max = (p.cells || []).length;
    for (const [a, b] of p.links || []) {
      if (![a, b].every(n => Number.isInteger(n) && n >= 0 && n <= max)) bad.push(`${p.name}: ${a}-${b}`);
    }
  }
  none(bad);
});

test('weapon mount overrides are numbers and known ranges', () => {
  const ranges = ['Engaged', 'Short', 'Medium', 'Long', 'Extreme', 'Close'];
  const bad = [];
  for (const v of SW.vehicles) {
    for (const m of v.weapons || []) {
      for (const f of ['damage', 'crit']) if (m[f] !== undefined && !Number.isInteger(m[f])) bad.push(`${v.name}: ${f}`);
      if (m.range !== undefined && !ranges.includes(m.range)) bad.push(`${v.name}: range ${m.range}`);
    }
  }
  none(bad);
});

test('vehicle weapon option groups have at least two labelled choices', () => {
  const bad = [];
  for (const v of SW.vehicles) {
    for (const [g, idx] of Object.entries(E.vehicleWeaponOptions(v))) {
      if (idx.length < 2) bad.push(`${v.name}: ${g} has one option`);
      for (const i of idx) if (!v.weapons[i].optionLabel) bad.push(`${v.name}: ${g}[${i}] has no label`);
    }
  }
  none(bad);
});

// data/force-powers.js carries our own plain wording for every power and
// upgrade box, each opening with its cost, and no book text.
test('every Force power and upgrade has its plain-words text', () => {
  const missing = [];
  const TOKENS = new Set(['FORCEPOINT', 'FORCE', 'LIGHT', 'DARK', 'DIFFICULTY', 'SETBACK', 'BOOST', 'SUCCESS',
    'FAILURE', 'ADVANTAGE', 'THREAT', 'TRIUMPH', 'DESPAIR']);
  for (const p of SW.forcePowers) {
    if (!p.summary || !p.baseText || 'bookText' in p) missing.push(`${p.name}: basic power`);
    for (const [i, c] of p.cells.entries()) {
      if (!c.text || 'bookText' in c) missing.push(`${p.name}: box ${i} (${c.name})`);
      for (const m of String(c.text).matchAll(/\[([A-Z]+)\]/g)) if (!TOKENS.has(m[1])) missing.push(`${p.name}: box ${i} unknown symbol ${m[0]}`);
    }
    for (const m of String(p.baseText).matchAll(/\[([A-Z]+)\]/g)) if (!TOKENS.has(m[1])) missing.push(`${p.name}: unknown symbol ${m[0]}`);
  }
  none(missing);
});

test('the creation roll tables are whole and name real Motivations', () => {
  const T = SW.creationTables;
  // Twelve results of eight each fill 01-96 of a d100.
  assert.equal(T.obligation.length, 12);
  assert.equal(T.duty.length, 12);
  assert.equal(T.morality.length, 12);
  none(duplicates([...T.obligation]));
  none(duplicates([...T.duty]));
  none(duplicates(T.morality.map(p => p[0])));
  const problems = [];
  for (const game of ['eote', 'aor', 'fad']) {
    const types = T.motivation[game];
    if (!types || types.length !== 3) { problems.push(`${game}: needs three Motivation types`); continue; }
    for (const [type, list] of types) {
      if (!SW.motivations.some(m => m.name === type)) problems.push(`${game}: no Motivation type "${type}"`);
      if (list.length !== 10) problems.push(`${game} ${type}: ${list.length} results, not 10`);
      for (const name of list) {
        if (!SW.specificMotivations.some(s => s.parent === type && s.name === name)) problems.push(`${game} ${type}: no "${name}"`);
      }
    }
  }
  none(problems);
});

test('the owner\'s icons are all present and draw as one filled path', () => {
  for (const name of ['compass', 'holonet', 'galaxy', 'gm', 'newchar', 'campaigns']) {
    assert.ok(SW.icons[name], name);
    const svg = SW.icon(name, 'x');
    assert.match(svg, /^<svg class="x" viewBox="[-\d. ]+"/, name);
    assert.ok(svg.includes('fill="currentColor"'), name);
  }
  assert.equal(SW.icon('nope'), '');
});

// A chip with an unknown quality opens an empty pop-out.
test('every item quality is one the app can explain', () => {
  const bad = [];
  for (const cat of ['weapons', 'armor', 'gear'])
    for (const it of SW[cat]) for (const q of it.qualities || [])
      if (!SW.weaponQualities[q.key]) bad.push(`${it.name}: ${q.key}`);
  none(bad);
});

// The species cards read starting skills out of the ability text, one tag for
// each skill, and each tag opens that skill's description.
test('every starting skill on a species card is a real skill', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'app/wizard.js'), 'utf8');
  const from = src.indexOf('function parseSpeciesCard');
  const parse = new Function(`return (${src.slice(from).match(/^[\s\S]*?\n  \}/)[0]})`)();
  const bad = [];
  for (const sp of SW.species.concat(...SW.species.map(x => x.subspecies || []))) for (const str of parse(sp).skills) for (const s of str.split(/\s+or\s+/))
    if (/\band\b/.test(s) || !E.getSkill(E.nameToKey(s))) bad.push(`${sp.name || sp.label}: ${s}`);
  none(bad);
});
