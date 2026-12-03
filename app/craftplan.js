'use strict';
// Crafting worked out: the difficulty after schematics and lessons, the
// build time from the roll, what the crafter-side results do to the
// character, and the droid two-step (chassis, then directives), in our own
// words from Special Modifications (Crafting, p.74-85). No DOM here: the
// Crafting tab (app/wizard.js) draws from it.
const CraftPlan = (() => {
  // Results that land on the crafter or the workshop rather than the item.
  // They are applied to the character and kept off the item's own list.
  const CRAFTER = new Set(['Practice Makes Perfect', 'Lessons Learned', 'Efficient Construction',
    'Schematic', 'Armor Schematic', 'Chassis Schematic', 'Program Pattern', 'Exhausting Effort',
    'Wear and Tear', 'Supply Shortage', 'Duplicate', 'Doppelganger']);
  const isCrafterSide = name => CRAFTER.has(name);

  // A template's difficulty for this character: the printed one, less any
  // schematic made for it, less a lesson learned on the last build. Never
  // below Simple.
  function difficulty(t, st) {
    const base = (t && t.difficulty) | 0;
    const schematic = ((st && st.craftSchematics) || {})[t && t.key] | 0;
    const lessons = (st && st.craftLessons) | 0;
    const diff = Math.max(0, base - schematic - lessons);
    return { base, schematic, lessons: Math.min(lessons, Math.max(0, base - schematic)), diff };
  }

  // Hours a build takes: each success past the first saves timePerSuccess,
  // never below minHours.
  function hours(t, successes, uni) {
    const per = (uni && uni.timePerSuccess) || 2, min = (uni && uni.minHours) || 1;
    const h = (t && t.hours) | 0;
    const extra = Math.max(0, (successes | 0) - 1);
    return Math.max(Math.min(min, h), h - per * extra);
  }

  // How many of each option name were taken.
  function tally(chosen) {
    const n = {};
    for (const c of chosen || []) n[c.name] = (n[c.name] || 0) + 1;
    return n;
  }

  // What the crafter-side results do. price is the template's material price.
  function crafterEffects(chosen, t) {
    const n = tally(chosen), price = (t && t.price) | 0;
    const out = { refund: 0, extraCost: 0, strain: 0, schematic: 0, lessons: 0, copies: 0, notes: [] };
    if (n['Efficient Construction']) out.refund = Math.floor(price / 2);
    if (n['Supply Shortage']) out.extraCost = Math.ceil(price / 4);
    out.strain = 3 * (n['Exhausting Effort'] | 0);
    out.schematic = (n['Schematic'] | 0) + (n['Armor Schematic'] | 0) + (n['Chassis Schematic'] | 0) + (n['Program Pattern'] | 0);
    out.lessons = n['Lessons Learned'] | 0;
    out.copies = (n['Duplicate'] | 0) + (n['Doppelganger'] | 0);
    if (n['Practice Makes Perfect']) out.notes.push('Practice Makes Perfect: add a Boost die to your next check with the same skill this session.');
    if (n['Wear and Tear']) out.notes.push(`Wear and Tear: the tools you used are damaged ${n['Wear and Tear'] > 1 ? n['Wear and Tear'] + ' steps' : 'one step'} (destroyed if already at major).`);
    return out;
  }

  // ── Droids ───────────────────────────────────────────────────────────
  // A skill name as a companion stat block writes it: "Piloting (Space)",
  // "Knowledge (Xenology)".
  function compSkillName(sk) {
    if (!sk) return '';
    if (sk.type === 'Knowledge') return `Knowledge (${sk.name})`;
    return sk.name.replace(/ - (.+)$/, ' ($1)');
  }
  const CHAR_NAME = { br: 'Brawn', ag: 'Agility', int: 'Intellect', cun: 'Cunning', will: 'Willpower', pr: 'Presence' };
  const DROID = { name: 'Droid', text: 'Needs no air, food or water; works in vacuum and underwater; immune to poison and toxins.' };

  // Give the droid a skill: a minion only lists it in its group skills; a
  // rival or nemesis adds the ranks to what it already has.
  function addSkill(st, name, ranks) {
    if (!name) return;
    const have = st.skills.find(p => p[0] === name);
    if (st.tier === 'minion') { if (!have) st.skills.push([name, null]); return; }
    if (have) have[1] = (have[1] | 0) + (ranks | 0);
    else st.skills.push([name, ranks | 0]);
  }
  function addTalent(st, name, ranks) {
    const have = st.talents.find(p => p[0] === name);
    if (have) have[1] = (have[1] | 0) + (ranks | 0);
    else st.talents.push([name, ranks | 0]);
  }
  const ability = (st, name, text) => st.abilities.push({ name, text });

  // The droid a finished chassis becomes: the chassis's numbers with the
  // chassis results folded in. picks: {optionName: [choice, ...]} for the
  // results that need one (which characteristic, larger or smaller).
  function droidFromChassis(t, chosen, picks) {
    const d = (t && t.profile && t.profile.droid) || {};
    const st = {
      tier: d.tier || 'minion', ch: Object.assign({ br: 1, ag: 1, int: 1, cun: 1, will: 1, pr: 1 }, d.ch),
      soak: d.soak | 0, wounds: d.wounds | 0, strain: d.strain || null,
      defM: d.defM | 0, defR: d.defR | 0, silhouette: d.silhouette == null ? 1 : d.silhouette,
      skills: [], talents: [], abilities: [Object.assign({}, DROID)], weapons: [], gear: [],
      programmed: false, chassis: t && t.name,
    };
    const n = tally(chosen), pk = picks || {};
    st.wounds += n['Reinforced Chassis'] | 0;
    if (n['Unobtrusive']) addTalent(st, 'Indistinguishable', 1);
    st.defM = Math.min(Math.max(st.defM, 2), st.defM + (n['Deflective Carapace'] | 0));
    st.defR = Math.min(Math.max(st.defR, 2), st.defR + (n['Narrow Profile'] | 0));
    if (n['Armor Plating']) st.soak += 1;
    if (n['Unusual Size']) st.silhouette = Math.max(0, st.silhouette + ((pk['Unusual Size'] || [])[0] === 'smaller' ? -1 : 1));
    for (let i = 0; i < (n['Superior Hardware'] | 0); i++) {
      const k = (pk['Superior Hardware'] || [])[i] || (pk['Superior Hardware'] || [])[0];
      if (CHAR_NAME[k]) st.ch[k] = Math.min(6, st.ch[k] + 1);
    }
    if (n['Modular Hardware']) ability(st, 'Modular Hardware', 'Came off the bench with one cybernetic implant of your choice already fitted, at no cost.');
    if (n['Specialized Hardware']) ability(st, 'Specialized Hardware', 'Adds a Setback die to checks with any skill it has no ranks in.');
    if (n['Difficult to Customize']) ability(st, 'Difficult to Customize', `Installing cybernetics in it is ${n['Difficult to Customize']} difficulty harder.`);
    if (n['Delicate Mechanisms']) ability(st, 'Delicate Mechanisms', `Checks to repair it are ${n['Delicate Mechanisms']} difficulty harder.`);
    if (n['Erratic Power Core']) ability(st, 'Erratic Power Core', 'Once a session the GM can spend a Despair from one of its checks to shut it down for the rest of the encounter.');
    if (n['Volatile Power Core']) ability(st, 'Volatile Power Core', 'Its Critical Injuries roll +50. If one destroys it, it explodes and everyone engaged with it suffers 10 damage.');
    return st;
  }

  // The skill choices a directive asks for, as [{type, ranks}] one per slot.
  function directiveSlots(dir) {
    const out = [];
    for (const p of (dir && dir.pick) || []) for (let i = 0; i < (p.n || 1); i++) out.push({ type: p.type, ranks: p.ranks });
    return out;
  }

  // Positive and negative traits, d100 (Table 3-11), in our own words.
  const TRAITS = {
    pos: [['Loyal', 'Puts its maker first and helps without being asked.'],
      ['Resourceful', 'Adapts quickly instead of sticking to its narrow programming.'],
      ['Patient', 'Content to wait almost forever.'],
      ['Enthusiastic', 'Spots opportunities everywhere and points them out.'],
      ['Compassionate', 'Cares about the people around it and helps them grow.'],
      ['Efficient', 'Hates waste and always takes the quickest, neatest way.'],
      ['Well-Mannered', 'Polite and correct, even to people it dislikes.'],
      ['Cheerful', 'Upbeat about everything, or at least says so.'],
      ['Reliable', 'Always comes through for its maker and friends.']],
    neg: [['Cowardly', 'Puts its own survival first and backs away from danger.'],
      ['Overly Literal', 'Takes every instruction at its exact word.'],
      ['Arrogant', 'Believes it is better than other droids, or than anyone.'],
      ['Impulsive', 'Acts on every opportunity it sees, without warning anyone.'],
      ['Ruthless', 'Removes whatever gets in its way, coldly or out of spite.'],
      ['Lazy', 'Avoids the work it was built for whenever it can.'],
      ['Abrasive', 'Sarcastic or cutting with everyone it deals with.'],
      ['Pessimistic', 'Expects disaster and says so at every turn.'],
      ['Unhinged', 'Nobody can predict what it will decide.']],
  };
  // One roll on the table: a trait, or a choice (and on 96-100 a choice and
  // another roll). rnd returns [0, 1).
  function rollTrait(kind, rnd, depth) {
    const r = 1 + Math.floor((rnd || Math.random)() * 100);
    const list = TRAITS[kind === 'neg' ? 'neg' : 'pos'];
    if (r <= 90) { const [name, text] = list[Math.floor((r - 1) / 10)]; return [{ name, text, roll: r }]; }
    const gm = kind === 'neg' ? r >= 96 : r <= 95;
    const pick = { name: kind === 'neg' ? 'Negative trait' : 'Positive trait', text: gm ? 'The GM chooses or invents one.' : 'You choose or invent one.', roll: r };
    if (r <= 95 || (depth | 0) >= 3) return [pick];
    return [pick].concat(rollTrait(kind, rnd, (depth | 0) + 1));
  }
  // A rolled choice ("the GM chooses one") is named only by its kind.
  const traitAbility = (st, kind, tr, how) => {
    const label = `${kind === 'neg' ? 'Negative' : 'Positive'} trait`;
    ability(st, tr.name === label ? label : `${label}: ${tr.name}`, tr.text + (how ? ` (${how})` : ''));
  };

  // A programmed droid: the directive's skills and talents (slots are the
  // skill names chosen for its open choices), then the programming results.
  // picks: {optionName: [choice]} for results that name a skill, talent or
  // trait. Returns a new stat block; the old one is untouched.
  function programDroid(stats, dir, slots, chosen, picks, rnd) {
    const st = JSON.parse(JSON.stringify(stats || {}));
    st.skills = st.skills || []; st.talents = st.talents || []; st.abilities = st.abilities || [];
    // Elimination makes a nemesis of any chassis, with strain equal to wounds.
    if (dir.nemesis && st.tier !== 'nemesis') { st.tier = 'nemesis'; st.strain = st.wounds; st.skills = st.skills.map(([s, r]) => [s, r | 0]); }
    directiveSlots(dir).forEach((sl, i) => addSkill(st, (slots || [])[i], sl.ranks));
    for (const [s, r] of dir.grants || []) addSkill(st, s, r);
    for (const [t, r] of dir.talents || []) addTalent(st, t, r);
    const n = tally(chosen), pk = picks || {};
    const first = k => (pk[k] || [])[0];
    if (n['Archival Functions']) addSkill(st, first('Archival Functions'), 1);
    if (n['Broad Utility']) addSkill(st, first('Broad Utility'), 1);
    if (n['Defense Programming']) addSkill(st, first('Defense Programming'), 1);
    for (let i = 0; i < (n['Adaptive Programming'] | 0); i++) {
      if (st.tier === 'minion') break;
      const k = (pk['Adaptive Programming'] || [])[i] || first('Adaptive Programming');
      const have = st.skills.find(p => p[0] === k);
      if (have) have[1] = (have[1] | 0) + 1;
    }
    if (n['Behavioral Optimization']) {
      const have = st.talents.find(p => p[0] === first('Behavioral Optimization'));
      if (have) have[1] = (have[1] | 0) + 1;
    }
    if (n['Random Positive Quirk']) for (const tr of rollTrait('pos', rnd)) traitAbility(st, 'pos', tr, `rolled ${tr.roll}`);
    if (n['Positive Quirk']) traitAbility(st, 'pos', traitNamed('pos', first('Positive Quirk')), 'chosen');
    if (n['"Eccentric"']) for (const tr of rollTrait('neg', rnd)) traitAbility(st, 'neg', tr, `rolled ${tr.roll}`);
    if (n['Negative Quirk']) traitAbility(st, 'neg', traitNamed('neg', first('Negative Quirk')), 'the GM\'s choice');
    if (n['Poor Listening Skills']) ability(st, 'Poor Listening Skills', 'Checks to give it orders add 2 Setback dice.');
    if (n['Limited Programming']) ability(st, 'Limited Programming', 'Checks with any skill it has no ranks in are upgraded once.');
    if (n['Unknown Flaw']) ability(st, 'Unknown flaw', 'The GM holds a secret negative trait and decides when it shows.');
    st.programmed = true;
    st.directive = dir.name;
    return st;
  }
  function traitNamed(kind, name) {
    const hit = TRAITS[kind].find(([n]) => n === name);
    return hit ? { name: hit[0], text: hit[1] } : { name: name || 'To be decided', text: kind === 'neg' ? 'Chosen by the GM.' : 'Chosen by you.' };
  }

  // The choices a result option needs, for a select: [[value, label]].
  // skills: SW.skills; stats: the droid as it stands (for "a skill it has").
  function pickChoices(pick, skills, stats) {
    if (!pick) return [];
    if (pick === 'char') return Object.entries(CHAR_NAME);
    if (pick === 'size') return [['larger', 'Larger (+1)'], ['smaller', 'Smaller (-1, not below 0)']];
    if (pick === 'trait:pos' || pick === 'trait:neg') return TRAITS[pick.slice(6)].map(([n]) => [n, n]);
    if (pick === 'skill:have') return ((stats && stats.skills) || []).map(([s]) => [s, s]);
    if (pick === 'talent:have') return ((stats && stats.talents) || []).filter(([, r]) => r).map(([t]) => [t, t]);
    if (pick.slice(0, 6) === 'skill:') {
      const type = pick.slice(6);
      return (skills || []).filter(s => s.type === type).map(s => [compSkillName(s), compSkillName(s)]);
    }
    return [];
  }

  return { isCrafterSide, difficulty, hours, crafterEffects, droidFromChassis, directiveSlots,
    programDroid, rollTrait, pickChoices, compSkillName, TRAITS };
})();
if (typeof module !== 'undefined') module.exports = CraftPlan;
