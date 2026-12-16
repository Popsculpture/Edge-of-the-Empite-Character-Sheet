'use strict';
// Species that start with free skill ranks: the data that lists them, the
// engine that counts them, and how they sit with picks, purchases and the
// creation ceiling.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadApp, makeCharacter } = require('./helpers');

const app = loadApp();
const { Engine: E, SW } = app;
const skillKeys = new Set(SW.skills.map(s => s.key));
const POOLS = new Set(['any', 'noncareer', 'Combat', 'Knowledge', 'General']);

// Every species, and every subspecies with ranks of its own.
const kinds = SW.species.concat(...SW.species.map(sp => (sp.subspecies || []).map(x => ({ free_skill_ranks: [], ...x, key: `${sp.key}/${x.key}` }))));

test('every species free-rank grant names real skills or a known pool', () => {
  for (const sp of kinds) {
    assert.ok(Array.isArray(sp.free_skill_ranks), `${sp.key} lists its free skill ranks`);
    for (const g of sp.free_skill_ranks) {
      if (g.skill) { assert.ok(skillKeys.has(g.skill), `${sp.key}: ${g.skill}`); continue; }
      for (const o of E.speciesGrantOptions(g)) {
        assert.ok(Number.isInteger(o.pick) && o.pick > 0, `${sp.key}: pick count`);
        if (Array.isArray(o.from)) for (const k of o.from) assert.ok(skillKeys.has(k), `${sp.key}: ${k}`);
        else assert.ok(POOLS.has(o.from), `${sp.key}: pool ${o.from}`);
      }
    }
  }
});

test('species.js and species.json carry the same free ranks', () => {
  const json = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'species.json'), 'utf8'));
  for (const sp of SW.species) {
    const twin = json.find(s => s.key === sp.key);
    assert.deepEqual(twin.free_skill_ranks, JSON.parse(JSON.stringify(sp.free_skill_ranks)), sp.key);
    assert.deepEqual(twin.creation_skill_max, sp.creation_skill_max && JSON.parse(JSON.stringify(sp.creation_skill_max)), sp.key);
  }
});

test('a species whose text grants a skill rank has data for it', () => {
  // Talent ranks ("one rank in the Durable talent") are handled elsewhere, and
  // droids get extra career and specialization picks rather than a species rank.
  for (const sp of kinds) {
    if (sp.key === 'droid') continue;
    const text = (sp.special_abilities || []).join(' ')
      .replace(/(?:one|two) ranks? (?:in|of) the [^.]*? talents?/gi, '');
    if (/\b(?:one|two)(?: free)? ranks?\b[^.]*\b(?:in|of|each)\b/i.test(text)) {
      assert.ok(sp.free_skill_ranks.length, `${sp.key} should list free skill ranks`);
    }
  }
});

test('a Wookiee starts at Brawl rank 1 and pays rank-2 prices for the next', () => {
  const s = makeCharacter(app, { speciesKey: 'wookiee' });
  const d = E.derive(s);
  assert.equal(d.skill_ranks.BRAWL, 1);
  assert.deepEqual({ ...d.species_skill_ranks }, { BRAWL: 1 });
  assert.equal(E.skillFreeRanks(s, 'BRAWL'), 1);
  assert.equal(E.skillOwnedRank(s, 'BRAWL'), 1);
  assert.ok(!E.careerSkillSet(s).has('BRAWL'), 'Brawl is not an Ace career skill');
  assert.equal(E.skillNextCost(s, 'BRAWL', true), 15, 'rank 2 off-career: 10 + 5');
  assert.equal(d.skill_xp, 0, 'the free rank costs nothing');
  assert.equal(d.bought_skill_ranks.BRAWL, undefined, 'and is not a bought rank');
});

test('the dice pool reads the species rank', () => {
  const s = makeCharacter(app, { speciesKey: 'wookiee' });
  const d = E.derive(s);
  // Wookiee Brawn 3, Brawl 1: one proficiency upgrade over Brawn.
  assert.equal(d.skill_ranks.BRAWL, 1);
  assert.equal(d.characteristics.brawn, 3);
});

test('a save made before species ranks counted picks them up once', () => {
  // An old Wookiee save: no speciesSkillPicks field, and a bought Brawl rank.
  const s = makeCharacter(app, { speciesKey: 'wookiee' });
  delete s.speciesSkillPicks;
  s.skillPurchases = { BRAWL: [10] };
  let d = E.derive(s);
  assert.equal(d.skill_ranks.BRAWL, 2, 'species rank plus the rank bought');
  assert.equal(d.skill_xp, 10, 'what was paid stays paid');
  // Deriving again, or round-tripping the save, never adds it twice.
  d = E.derive(JSON.parse(JSON.stringify(s)));
  assert.equal(d.skill_ranks.BRAWL, 2);
  assert.equal(s.speciesSkillPicks, undefined, 'fixed ranks are never written into the save');
});

test('legacy rank counts are priced as the app charged them, without species ranks', () => {
  const s = makeCharacter(app, { speciesKey: 'wookiee' });
  s.skillPurchases = { BRAWL: 1 };
  E.migrateSkillPurchases(s);
  assert.deepEqual([...s.skillPurchases.BRAWL], [10]);
});

test('free ranks from every source stop at the creation ceiling', () => {
  const s = makeCharacter(app, { speciesKey: 'wookiee', career: 'Hired Gun', specKey: 'bodyguard' });
  const career = E.getCareer(s.careerKey);
  assert.ok(career.career_skill_keys.includes('BRAWL'), 'Brawl is a Hired Gun career skill');
  s.freeCareerSkillPicks = ['BRAWL'];
  assert.equal(E.skillFreeRanks(s, 'BRAWL'), 2);
  assert.equal(E.skillNextCost(s, 'BRAWL', true), null, 'rank 2 is the creation cap');
  s.specBonusSkillPicks = ['BRAWL'];
  assert.equal(E.skillFreeRanks(s, 'BRAWL'), 2, 'a third free rank is capped away');
  assert.equal(E.derive(s).skill_ranks.BRAWL, 2);
});

test('a choice species counts only the picks it allows', () => {
  const s = makeCharacter(app, { speciesKey: 'twi_lek' });
  assert.equal(E.speciesPicksComplete(s), false);
  assert.deepEqual({ ...E.speciesSkillRanks(s) }, {});
  s.speciesSkillPicks = { 0: ['CHARM'] };
  assert.equal(E.speciesPicksComplete(s), true);
  assert.equal(E.derive(s).skill_ranks.CHARM, 1);
  s.speciesSkillPicks = { 0: ['CHARM', 'DECEP'] };
  assert.deepEqual({ ...E.speciesSkillRanks(s) }, { CHARM: 1 }, 'one pick only');
  s.speciesSkillPicks = { 0: ['BRAWL'] };
  assert.deepEqual({ ...E.speciesSkillRanks(s) }, {}, 'not on the list');
});

test('Humans take two different non-career skills', () => {
  const s = makeCharacter(app);   // Human Ace
  const career = E.careerSkillSet(s);
  const strict = E.speciesPoolKeys('noncareer', s, true);
  assert.ok(strict.length && strict.every(k => !career.has(k)));
  s.speciesSkillPicks = { 0: ['MED'] };
  assert.equal(E.speciesPicksComplete(s), false, 'one of two');
  s.speciesSkillPicks = { 0: ['MED', 'MED'] };
  assert.equal(E.speciesPicksComplete(s), false, 'the same skill twice is one pick');
  s.speciesSkillPicks = { 0: ['MED', 'STEAL'] };
  assert.equal(E.speciesPicksComplete(s), true);
  const d = E.derive(s);
  assert.equal(d.skill_ranks.MED, 1);
  assert.equal(d.skill_ranks.STEAL, 1);
});

test('one-of grants: the picks decide the option', () => {
  const s = makeCharacter(app, { speciesKey: 'mandalorian_human' });
  s.speciesSkillPicks = { 0: ['LORE'] };
  assert.equal(E.speciesGrantState(s, 0).option, 1, 'Knowledge option');
  assert.equal(E.speciesPicksComplete(s), false, 'that option wants two');
  s.speciesSkillPicks = { 0: ['LORE', 'XEN'] };
  assert.equal(E.speciesPicksComplete(s), true);
  s.speciesSkillPicks = { 0: ['MELEE'] };
  assert.equal(E.speciesGrantState(s, 0).option, 0, 'Combat option');
  assert.equal(E.speciesPicksComplete(s), true);
  s.speciesSkillPicks = { 0: ['MELEE', 'LORE'] };
  assert.deepEqual({ ...E.speciesSkillRanks(s) }, {}, 'options do not mix');

  // Aqualish: Brawl always, and one subspecies' skill.
  const q = makeCharacter(app, { speciesKey: 'aqualish' });
  assert.deepEqual({ ...E.speciesSkillRanks(q) }, { BRAWL: 1 });
  assert.equal(E.speciesPicksComplete(q), false);
  q.speciesSkillPicks = { 1: ['PERC'] };
  assert.deepEqual({ ...E.speciesSkillRanks(q) }, { BRAWL: 1, PERC: 1 });
  assert.equal(E.speciesPicksComplete(q), true);
});

test('fixed-only species need no picks; a species with none is complete', () => {
  assert.equal(E.speciesPicksComplete(makeCharacter(app, { speciesKey: 'wookiee' })), true);
  assert.equal(E.speciesPicksComplete(makeCharacter(app, { speciesKey: 'droid' })), true);
  const clone = makeCharacter(app, { speciesKey: 'clone' });
  assert.deepEqual({ ...E.speciesSkillRanks(clone) }, { WARF: 1, RESIL: 1 });
});

test('Corellians may take Piloting to rank 3 while being built', () => {
  const s = makeCharacter(app, { speciesKey: 'corellian_human' });
  assert.equal(E.skillCreationMax(s), 2);
  assert.equal(E.skillCreationMax(s, 'PILOTSP'), 3);
  assert.equal(E.skillCreationMax(s, 'MECH'), 2);
  s.speciesSkillPicks = { 0: ['PILOTSP'] };
  s.freeCareerSkillPicks = ['PILOTSP'];
  s.specBonusSkillPicks = ['PILOTSP'];
  assert.equal(E.skillFreeRanks(s, 'PILOTSP'), 3);
  assert.equal(E.skillNextCost(s, 'PILOTSP', true), null);
  assert.equal(E.skillNextCost(s, 'PILOTSP', false), 20, 'rank 4 career in play');
});

test('droids take free ranks in six career skills and three specialization skills', () => {
  const droid = makeCharacter(app, { speciesKey: 'droid' });
  const spec = E.getSpec(droid.specKey);
  assert.equal(E.careerPickCount(droid), 6);
  assert.equal(E.specPickCount(droid), 3);
  assert.equal(E.specPickCount(droid, spec), 3);
  const human = makeCharacter(app);
  assert.equal(E.careerPickCount(human), 4);
  assert.equal(E.specPickCount(human, spec), 2);

  const career = E.getCareer(droid.careerKey);
  droid.freeCareerSkillPicks = career.career_skill_keys.slice(0, 6);
  droid.specBonusSkillPicks = E.specBonusSkillKeys(spec, droid).slice(0, 3);
  const d = E.derive(droid);
  for (const k of droid.freeCareerSkillPicks) assert.ok(d.skill_ranks[k] >= 1, k);
  for (const k of droid.specBonusSkillPicks) assert.ok(d.skill_ranks[k] >= 1, k);
  assert.equal(d.skill_xp, 0, 'every pick is free');
});

test('a specialization with fewer bonus skills offers only what it has', () => {
  const droid = makeCharacter(app, { speciesKey: 'droid' });
  const thin = SW.specializations.find(s => {
    const n = new Set(E.specBonusSkillKeys(s, droid)).size;
    return n > 0 && n < 3;
  });
  if (!thin) return;   // no such tree in the data today
  assert.equal(E.specPickCount(droid, thin), new Set(E.specBonusSkillKeys(thin, droid)).size);
});

test('a Mustafarian has the talent of the subspecies they took, and only that one', () => {
  const s = makeCharacter(app, { speciesKey: 'mustafarian' });
  const named = st => E.derive(st).talents.filter(t => t.source === 'species').map(t => `${t.name} ${t.rank}`).join();
  const text = st => E.ownSpecies(st).special_abilities.join(' ');
  assert.equal(E.subspeciesChosen(s), false);
  assert.equal(named(s), '');
  const soak = E.derive(s).soak;
  s.subspeciesKey = 'northern';
  assert.equal(E.subspeciesChosen(s), true);
  assert.equal(named(s), 'Eye for Detail 1');
  assert.equal(E.derive(s).soak, soak);
  assert.match(text(s), /heat or dry.*Northern/);
  s.subspeciesKey = 'southern';
  assert.equal(named(s), 'Enduring 1');
  assert.equal(E.derive(s).soak, soak + 1);
  assert.doesNotMatch(text(s), /Northern/);
});

test('a subspecies only counts for the species it belongs to', () => {
  const s = makeCharacter(app, { speciesKey: 'wookiee', subspeciesKey: 'southern' });
  assert.equal(E.getSubspecies(s), null);
  assert.equal(E.subspeciesChosen(s), true);
  assert.equal(E.subspeciesChosen(makeCharacter(app, { speciesKey: 'mustafarian', subspeciesKey: 'eastern' })), false);
});

test('species.js and species.json carry the same subspecies', () => {
  const json = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'species.json'), 'utf8'));
  for (const sp of SW.species) {
    const twin = json.find(x => x.key === sp.key);
    assert.deepEqual(twin.subspecies, sp.subspecies && JSON.parse(JSON.stringify(sp.subspecies)), sp.key);
    for (const x of sp.subspecies || []) {
      assert.ok(x.key && x.label && x.special_abilities.length, sp.key);
    }
  }
});

test('each Nikto subspecies gives its own skill, and only what it should', () => {
  const s = makeCharacter(app, { speciesKey: 'nikto' });
  const got = () => {
    const d = E.derive(s);
    return [Object.keys(E.speciesSkillRanks(s)).join(), d.talents.filter(t => t.source === 'species').map(t => t.name).join(),
      E.ownSpecies(s).special_abilities.slice(1).map(a => a.split(':')[0]).join()];
  };
  assert.deepEqual(got(), ['', '', '']);
  const want = { red: ['RESIL', '', ''], green: ['COORD', '', 'Claws'], mountain: ['SURV', 'Natural Outdoorsman', ''],
    pale: ['ATHL', '', 'Swimmer'], southern: ['PERC', '', ''] };
  assert.deepEqual([...E.getSpecies('nikto').subspecies.map(x => x.key)], Object.keys(want));
  for (const [k, w] of Object.entries(want)) {
    s.subspeciesKey = k;
    assert.deepEqual(got(), w, k);
    assert.equal(E.skillFreeRanks(s, w[0]), 1, k);
  }
});
