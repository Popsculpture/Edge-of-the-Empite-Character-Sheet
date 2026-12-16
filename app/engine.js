'use strict';

const Engine = (() => {
  const CHAR_STATS = ['brawn', 'agility', 'intellect', 'cunning', 'willpower', 'presence'];

  const CHAR_ABBR = {
    brawn: 'BR', agility: 'AG', intellect: 'INT',
    cunning: 'CUN', willpower: 'WIL', presence: 'PR',
  };

  // Cost to raise a characteristic from currentRank to currentRank+1
  function xpToRaise(currentRank) {
    return (currentRank + 1) * 10;
  }

  // Total XP spent raising characteristics from species base to current values
  function totalCharXp(speciesChars, currentChars) {
    let total = 0;
    for (const stat of CHAR_STATS) {
      const base = speciesChars[stat] || 1;
      const cur  = currentChars[stat]  || base;
      for (let rank = base + 1; rank <= cur; rank++) {
        total += rank * 10;
      }
    }
    return total;
  }

  // Normalize a skill name for fuzzy matching
  // "Ranged (Light)" / "Ranged - Light" / "ranged light" -> "rangedlight"
  function normSkillName(name) {
    return name.toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  // Build a map: normalized name -> skill key
  function buildSkillNameMap() {
    const map = {};
    for (const skill of SW.skills) {
      map[normSkillName(skill.name)] = skill.key;
    }
    return map;
  }

  let _skillNameMap = null;
  function skillNameMap() {
    if (!_skillNameMap) _skillNameMap = buildSkillNameMap();
    return _skillNameMap;
  }

  // Resolve a skill display name (from wiki) to a skill key.
  // Handles "Knowledge (Underworld)" -> Underworld and scraped wiki markup
  // like "and [[Vigilance (Will)|Vigilance]]".
  function nameToKey(displayName) {
    if (!displayName) return null;
    const map = skillNameMap();
    const clean = String(displayName)
      .replace(/\[\[[^\]|]*\|/g, '')   // drop "[[target|" from wiki links
      .replace(/[\[\]]/g, '')          // drop remaining brackets
      .replace(/^\s*and\s+/i, '')      // drop a leading "and "
      .trim();

    function resolve(s) {
      const norm = normSkillName(s);
      if (!norm) return null;
      if (map[norm]) return map[norm];
      for (const [n, k] of Object.entries(map)) {
        if (n.startsWith(norm) || norm.startsWith(n)) return k;
      }
      return null;
    }

    let key = resolve(clean);
    if (key) return key;
    // "Knowledge (Education)" -> "Education"
    const m = clean.match(/Knowledge\s*\(([^)]+)\)/i);
    if (m) { key = resolve(m[1]); if (key) return key; }
    // generic leading "Knowledge" prefix
    const norm = normSkillName(clean);
    if (norm.startsWith('knowledge') && norm.length > 9) {
      key = resolve(norm.slice(9));
      if (key) return key;
    }
    return null;
  }

  function getSpecies(key)  { return SW.species.find(s => s.key === key); }
  // Some species come in kinds with abilities of their own (species.subspecies),
  // and the player takes one. state.subspeciesKey holds it.
  function getSubspecies(state) {
    const sp = state ? getSpecies(state.speciesKey) : null;
    return ((sp && sp.subspecies) || []).find(x => x.key === state.subspeciesKey) || null;
  }
  function subspeciesChosen(state) {
    const sp = state ? getSpecies(state.speciesKey) : null;
    return !(sp && sp.subspecies && sp.subspecies.length) || !!getSubspecies(state);
  }
  // The species as this character has it: what every one of them shares, plus
  // the abilities of the subspecies taken.
  function ownSpecies(state) {
    const sp = state ? getSpecies(state.speciesKey) : null, sub = getSubspecies(state);
    return sub ? Object.assign({}, sp, {
      special_abilities: [...(sp.special_abilities || []), ...sub.special_abilities],
      free_skill_ranks: [...(sp.free_skill_ranks || []), ...(sub.free_skill_ranks || [])],
    }) : sp;
  }
  function getCareer(key)   { return SW.careers.find(c => c.key === key); }
  function getSpec(key)     { return SW.specializations.find(s => s.key === key); }
  function getSkill(key)    { return SW.skills.find(s => s.key === key); }
  function getTalent(name)  { return SW.talents.find(t => t.name.toLowerCase() === name.toLowerCase()); }

  // Talents that flatly, always-on modify a printed character-sheet stat per rank.
  // Verified against EotE/AoR/FaD rules; conditional/active talents are deliberately
  // excluded (they are resolved at the table, not baked into the sheet).
  const TALENT_EFFECTS = {
    'Toughened':         { stat: 'wound',         delta: 2 },
    'Grit':              { stat: 'strain',        delta: 1 },
    'Enduring':          { stat: 'soak',          delta: 1 },
    'Superior Reflexes': { stat: 'defenseMelee',  delta: 1 },
    'Sixth Sense':       { stat: 'defenseRanged', delta: 1 },
    'Force Rating':      { stat: 'forceRating',   delta: 1 },
    'Witchcraft':        { stat: 'forceRating',   delta: 1 },
    'Dedication':        { stat: 'characteristic', delta: 1, needsChoice: true },
  };
  function talentEffect(name) { return TALENT_EFFECTS[name] || null; }

  // Force talents "can only be used by individuals who have a Force rating of 1
  // or higher" (EotE Core p.286). The data carries no flag for them; the only
  // marker is the description opening with "Force talent.", which 142 of the
  // 709 talents do. Three of those mention the phrase a second time in an
  // errata note, but all three already carry the leading prefix, so testing the
  // prefix and testing for the substring agree.
  // The books that print a talent, cut to the ones that matter where it is
  // being read: one core rulebook (the character's own game first), then the
  // supplement each specialization comes from. SPEC_BOOK lists only the
  // specializations a supplement added; the rest are core rulebook ones.
  const CORE_BOOK = {
    eote: 'Edge of the Empire Core Rulebook',
    aor:  'Age of Rebellion Core Rulebook',
    fad:  'Force and Destiny Core Rulebook',
  };
  const SPEC_BOOK = {};
  for (const [book, keys] of Object.entries({
    'Enter the Unknown':        'archaeologist big_game_hunter',
    'Dangerous Covenants':      'demolitionist enforcer',
    'Far Horizons':             'entrepreneur marshal performer',
    'Fly Casual':               'charmer gambler gunslinger',
    'Special Modifications':    'cyber_tech droid_tech modder',
    'No Disintegrations':       'martial_artist operator skip_tracer',
    'Stay on Target':           'beast_rider hotshot rigger',
    'Desperate Allies':         'advocate analyst propagandist',
    'Lead by Example':          'figurehead instructor strategist',
    'Forged in Battle':         'trailblazer vanguard',
    'Fully Operational':        'droid_specialist sapper shipwright',
    'Cyphers and Masks':        'courier interrogator sleeper_agent',
    'Savage Spirits':           'executioner hermit navigator',
    'Keeping the Peace':        'armorer warden warleader',
    'Disciples of Harmony':     'arbiter ascetic teacher',
    'Endless Vigil':            'investigator racer sentry',
    'Unlimited Power':          'alchemist magus prophet',
    'Knights of Fate':          'colossus juyo_berserker steel_hand_adept',
    'Rise of the Separatists':  'clone_officer clone_pilot clone_trooper knight padawan force_sensitive_outcast republic_navy_officer republic_representative republic_diplomat scavenger',
    'Collapse of the Republic': 'arc_trooper clone_commander clone_veteran general master death_watch_warrior nightsister senator separatist_commander',
    'Dawn of Rebellion':        'force_adherent imperial_academy_cadet padawan_survivor pirate retired_clone_trooper ship_captain',
  })) for (const k of keys.split(' ')) SPEC_BOOK[k] = [book];
  // Two specializations are shared by careers of different games, and each
  // game prints them in a book of its own.
  function specBooks(key, game) {
    if (key === 'heavy')  return game === 'eote' ? ['Dangerous Covenants', 'Forged in Battle'] : ['Forged in Battle', 'Dangerous Covenants'];
    if (key === 'driver') return game === 'eote' ? ['Enter the Unknown'] : [];   // Age of Rebellion's is in its core rulebook
    return SPEC_BOOK[key] || [];
  }
  // specs: the specialization keys the talent is being read on. Leave it out
  // where there is no such thing (a species ability, a piece of gear) and only
  // the core rulebooks are cut to one. If nothing is left, every supplement
  // stays, so an entry never loses its source altogether.
  function sourcesFor(sources, game, specs) {
    const list = (sources || []).filter(s => s && s.book);
    const cores = Object.values(CORE_BOOK);
    const specGames = (specs || []).flatMap(k => ((getSpec(k) || {}).games) || []);
    const core = [game, ...specGames].map(g => CORE_BOOK[g] && list.find(s => s.book === CORE_BOOK[g])).find(Boolean)
      || list.find(s => cores.includes(s.book));
    const extra = list.filter(s => !cores.includes(s.book));
    const mine = new Set();
    for (const k of specs || []) {
      const b = specBooks(k, game).find(x => extra.some(s => s.book === x));
      if (b) mine.add(b);
    }
    const out = (core ? [core] : []).concat(specs ? extra.filter(s => mine.has(s.book)) : extra);
    return out.length ? out : extra;
  }
  // The specializations whose trees the character bought this talent in.
  function talentSpecs(state, name) {
    return Object.entries((state && state.talentPurchases) || {}).filter(([k, bought]) => {
      const sp = getSpec(k);
      return sp && treeTalentNames(sp).some((n, i) => n === name && bought && bought[i]);
    }).map(([k]) => k);
  }

  function isForceTalent(name) {
    const t = name && getTalent(name);
    if (t && typeof t.force === 'boolean') return t.force;
    return !!t && /^\s*Force talent\./.test(t.description || '');
  }

  // Every Force talent the character has actually bought, with the tree and box
  // it sits in. Used to warn when a build loses the Force rating that made them
  // legal; it never changes anything.
  function forceTalentsOwned(state) {
    const out = [];
    if (!state) return out;
    const bought = state.talentPurchases || {};
    for (const specKey of ownedSpecKeys(state)) {
      const flags = bought[specKey];
      if (!flags) continue;
      const names = treeTalentNames(getSpec(specKey));
      for (let i = 0; i < 20; i++) {
        if (flags[i] && isForceTalent(names[i])) out.push({ specKey, index: i, name: names[i] });
      }
    }
    return out;
  }

  // Talents that remove setback dice from EVERY check of a named skill, per rank
  // (verified whole-skill removers; conditional-subset removers are excluded so
  // they do not paint a blanket glyph). 'ALL_KNOWLEDGE' = every Knowledge skill.
  const SETBACK_SKILL_TALENTS = {
    'Commanding Presence':   ['Leadership', 'Cool'],
    'Conditioned':           ['Athletics', 'Coordination'],
    'Convincing Demeanor':   ['Deception', 'Skulduggery'],
    'Galaxy Mapper':         ['Astrogation'],
    'Gearhead':              ['Mechanics'],
    'Iron Body':             ['Coordination', 'Resilience'],
    'Keen Eyed':             ['Perception', 'Vigilance'],
    'Kill With Kindness':    ['Charm', 'Leadership'],
    'Leverage':              ['Cool', 'Negotiation'],
    'Plausible Deniability': ['Coercion', 'Deception'],
    'Researcher':            ['ALL_KNOWLEDGE'],
    'Savvy Negotiator':      ['Negotiation', 'Streetwise'],
    'Secret Lore':           ['Lore'],
    'Skilled Jockey':        ['Piloting - Planetary', 'Piloting - Space'],
    'Steady Nerves':         ['Cool', 'Skulduggery'],
    'Street Smarts':         ['Streetwise', 'Underworld'],
  };

  // Talents that add boost dice to EVERY check of a named skill, per rank. Same
  // bar as the setback list: always on, no trigger, no spend, and the whole
  // skill rather than a named subset of its checks. Sleight of Mind is the
  // instructive exclusion, since its boost lapses against anything immune to
  // Force powers, which is a call for the table and not a number for the sheet.
  const BOOST_SKILL_TALENTS = {
    'Combat Veteran':    ['Brawl', 'Discipline'],
    'Command':           ['Leadership'],
    'Physical Training': ['Athletics', 'Resilience'],
    'Savvy':             ['Charm', 'Negotiation'],
    'Stalker':           ['Coordination', 'Stealth'],
    'Uncanny Reactions': ['Vigilance'],
    'Uncanny Senses':    ['Perception'],
  };

  // Talents that permanently turn named skills into career skills. A talent
  // that lets the player pick instead carries a count, and the pick is stored
  // on the character rather than guessed here. 'Well Traveled' is in the data
  // twice under two spellings, so both are listed.
  const CAREER_SKILL_TALENTS = {
    'Basic Combat Training':        ['Brawl', 'Ranged - Light'],
    'Improved Secrets of the Jedi': ['Discipline'],
    'Insight':                      ['Perception', 'Discipline'],
    'Pilot Training':               ['Piloting - Planetary', 'Piloting - Space'],
    'Secrets of the Force':         ['Lore', 'Lightsaber'],
    'Secrets of the Jedi':          ['Lightsaber'],
    'Tactical Combat Training':     ['Melee', 'Ranged - Heavy'],
    'Vehicle Combat Training':      ['Gunnery', 'Piloting - Planetary'],
    'Well Traveled':                ['Core Worlds', 'Outer Rim'],
    'Well-Traveled':                ['Core Worlds', 'Outer Rim'],
    'Well Read':                    { choose: 3, from: 'Knowledge' },
    'Well Rounded':                 { choose: 2 },
  };

  // How many skills a talent lets the player pick, at its current rank. A
  // ranked talent grants its pick again for every rank.
  function careerSkillPickCount(name, rank) {
    const spec = CAREER_SKILL_TALENTS[name];
    if (!spec || Array.isArray(spec) || !spec.choose) return 0;
    const t = getTalent(name);
    return spec.choose * (t && t.ranked ? Math.max(1, rank) : 1);
  }

  // The skills a pick may be made from, honouring any restriction on the talent.
  function careerSkillPickPool(name) {
    const spec = CAREER_SKILL_TALENTS[name];
    const from = (!spec || Array.isArray(spec)) ? '' : (spec.from || '');
    return (SW.skills || []).filter(s => !from || (s.type || '') === from);
  }

  // ── Specializations owned ────────────────────────────────────────────────
  // A character starts with one specialization (state.specKey, the only one that
  // ever grants free skill ranks) and may buy more (state.extraSpecKeys, in
  // purchase order). Everything talent-related reads the whole list.
  function ownedSpecKeys(state) {
    const out = [];
    for (const k of [state && state.specKey].concat((state && state.extraSpecKeys) || [])) {
      if (k && getSpec(k) && !out.includes(k)) out.push(k);
    }
    return out;
  }

  // Where a specialization sits relative to the character's career, which is
  // what its price depends on (EotE Core p.93, p.275):
  //   career    - one of your own career's specializations
  //   universal - belongs to no career (Force Sensitive Exile and the era-book
  //               specializations); priced like a career spec, no surcharge
  //   other     - another career's specialization; costs 10 XP extra
  function specStatus(state, specKey) {
    const spec = getSpec(specKey);
    if (!spec) return 'other';
    const careers = spec.careers || [];
    if (!careers.length) return 'universal';
    const career = getCareer(state && state.careerKey);
    return career && careers.includes(career.name) ? 'career' : 'other';
  }

  // Cost of the extra specialization at position i (0-based) in extraSpecKeys:
  // ten times the number of specializations owned once it is bought (the free
  // starting one counts), plus a flat 10 if it belongs to another career. The
  // surcharge is added after the multiply, never folded into the count, so a
  // universal specialization prices as 10 x N with nothing added.
  function specCost(state, specKey, i) {
    return 10 * (i + 2) + (specStatus(state, specKey) === 'other' ? 10 : 0);
  }
  // What buying one more specialization would cost right now.
  function nextSpecCost(state, specKey) {
    return specCost(state, specKey, ((state && state.extraSpecKeys) || []).length);
  }
  function specXpSpent(state) {
    const extras = (state && state.extraSpecKeys) || [];
    let xp = 0;
    for (let i = 0; i < extras.length; i++) if (getSpec(extras[i])) xp += specCost(state, extras[i], i);
    return xp;
  }

  // The 20 talent names of a tree, row-major (4 columns x 5 rows).
  function treeTalentNames(spec) {
    const names = [];
    if (spec && spec.talent_tree) for (const row of spec.talent_tree) for (const n of (row.talents || [])) names.push(n);
    return names;
  }
  function isRankedTalent(name) {
    const t = getTalent(name);
    return t ? !!t.ranked : false;
  }

  // An unranked talent you already own from another tree is acquired on this
  // tree automatically, for free, and still links further purchases below it
  // (EotE Core p.128). Ranked talents must be bought box by box.
  function talentAutoOwned(state, specKey, name) {
    if (!name || isRankedTalent(name)) return false;
    for (const k of ownedSpecKeys(state)) {
      if (k === specKey) continue;
      const bought = (state.talentPurchases || {})[k];
      if (!bought) continue;
      const names = treeTalentNames(getSpec(k));
      for (let i = 0; i < names.length; i++) if (bought[i] && names[i] === name) return true;
    }
    return false;
  }

  // XP sunk into talents across every owned tree. Row costs are 5/10/15/20/25
  // and apply independently in each tree; auto-acquired duplicates are never
  // flagged as purchased, so they cost nothing here.
  function talentXpSpent(state) {
    let xp = 0;
    for (const k of ownedSpecKeys(state)) {
      const bought = (state.talentPurchases || {})[k];
      if (!bought) continue;
      for (let i = 0; i < bought.length; i++) if (bought[i]) xp += (Math.floor(i / 4) + 1) * 5;
    }
    return xp;
  }

  // Every purchased Dedication box across the owned trees, in a stable order.
  // Each carries the characteristic the player picked for it, keyed by tree and
  // position so choices survive buying or dropping other specializations.
  function dedicationNodes(state) {
    const out = [];
    for (const k of ownedSpecKeys(state)) {
      const bought = (state.talentPurchases || {})[k];
      if (!bought) continue;
      const names = treeTalentNames(getSpec(k));
      for (let i = 0; i < names.length; i++) {
        if (bought[i] && names[i] === 'Dedication') out.push({ specKey: k, index: i, id: k + ':' + i });
      }
    }
    return out;
  }

  // Count purchased talent ranks across every owned specialization tree.
  // Ranked talents stack tree to tree; an unranked talent is one rank however
  // many trees carry it (EotE Core p.128).
  function purchasedTalentCounts(state) {
    const counts = {};
    for (const k of ownedSpecKeys(state)) {
      const bought = (state.talentPurchases || {})[k];
      if (!bought) continue;
      const names = treeTalentNames(getSpec(k));
      for (let i = 0; i < names.length; i++) {
        const n = names[i];
        if (!bought[i] || !n) continue;
        counts[n] = isRankedTalent(n) ? (counts[n] || 0) + 1 : 1;
      }
    }
    // Unranked talents inherited free from another tree still count as owned.
    for (const k of ownedSpecKeys(state)) {
      for (const n of treeTalentNames(getSpec(k))) {
        if (n && !counts[n] && talentAutoOwned(state, k, n)) counts[n] = 1;
      }
    }
    return counts;
  }

  // Universal Force specializations hand out a Force rating of 1 on purchase if
  // the character has none yet (EotE Core p.276 and its AoR/FaD counterparts).
  // Specializations whose tree header reads "Gain Force Rating 1". Without the
  // full list a character built on one of these alone reads as Force rating 0
  // and loses every Force talent and power on the sheet. Nightsister is
  // deliberately absent: its tree earns the rating through Witchcraft and the
  // Force Rating talent rather than off the header.
  const FORCE_RATING_SPECS = new Set([
    'force_sensitive_exile', 'force_sensitive_emergent', 'force_sensitive_outcast',
    'padawan_survivor', 'force_adherent',
  ]);

  // Careers that are Force sensitive in their own right, so every character in
  // them starts at Force rating 1 with no specialization needed. Every Force
  // and Destiny career works this way, so they are matched by game line rather
  // than listed, and the crossover Jedi career joins them.
  const FORCE_RATING_CAREER_KEYS = new Set(['JEDI']);
  function careerGrantsForceRating(careerKey) {
    if (FORCE_RATING_CAREER_KEYS.has(careerKey)) return true;
    const c = getCareer(careerKey);
    return !!c && c.game === 'fad';
  }

  // A specialization can ask for a Force rating before it may be taken: the
  // Jedi Knight asks for 2 (Rise of the Separatists p.25). specForceShort is
  // the rating still needed, or 0 when the character may take it.
  function specForceReq(specKey) {
    const sp = getSpec(specKey);
    return sp && Number.isInteger(sp.force_rating_required) ? sp.force_rating_required : 0;
  }
  function specForceShort(state, specKey) {
    const need = specForceReq(specKey);
    if (!need) return 0;
    const d = state && state.speciesKey ? derive(state) : null;
    const have = d ? (d.force_rating || 0) : (careerGrantsForceRating(state && state.careerKey) ? 1 : 0);
    return have >= need ? 0 : need;
  }

  // Routing drawn in the app's editor, keyed by spec key. It overrides whatever
  // shipped in the data file so a tree can be corrected, or supplied for the
  // first time, without waiting on a rebuild of specializations.js.
  let _routing = {};
  function setRouting(map) { _routing = map && typeof map === 'object' ? map : {}; }
  function isConnArray(a) { return Array.isArray(a) && a.length === 20 && a.every(n => Number.isInteger(n) && n >= 0 && n <= 15); }

  // Both boxes on a link should carry it, but four shipped trees record one
  // side only. Copying the missing half changes nothing (treeLinker already
  // accepts either side) and keeps anything derived from the array honest.
  const _normCache = new WeakMap();
  function normalizeConns(a) {
    const hit = _normCache.get(a);
    if (hit) return hit;
    const out = a.slice();
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 4; c++) {
        const i = r * 4 + c;
        if (c < 3) { const j = i + 1;     if ((out[i] & 8) || (out[j] & 4)) { out[i] |= 8; out[j] |= 4; } }
        if (r < 4) { const j = i + 4;     if ((out[i] & 2) || (out[j] & 1)) { out[i] |= 2; out[j] |= 1; } }
      }
    }
    _normCache.set(a, out);
    return out;
  }

  // The 20 link bitmasks in force for a tree, or null when none are on file.
  // A tree with no links at all is the same thing as a tree with no routing:
  // there is nothing to enforce either way, and reporting it as routed would
  // lock every box below the top row while claiming the layout is known.
  function specConnections(spec) {
    if (!spec) return null;
    const drawn = _routing[spec.key];
    const raw = isConnArray(drawn) ? drawn
              : isConnArray(spec.connections) ? spec.connections : null;
    if (!raw || raw.every(n => n === 0)) return null;
    return normalizeConns(raw);
  }

  // Does this tree carry connector routing at all? Seventeen official
  // specializations came from books the extraction never covered, so their
  // connections array is missing. There is no honest default for a tree's
  // wiring, so the app says so rather than inventing one.
  function treeRoutingKnown(spec) { return !!specConnections(spec); }

  // Connection helpers for a tree's 20 boxes. The bitmask per box is
  // up=1, down=2, left=4, right=8. Callers must check treeRoutingKnown first;
  // without routing every box reads as unlinked and prerequisites go unenforced.
  function treeLinker(spec) {
    const conns = specConnections(spec);
    const conn = (r, c) => conns ? conns[r * 4 + c] : 0;
    return function linked(r1, c1, r2, c2) {
      if (r1 === r2 && c2 === c1 + 1) return !!(conn(r1,c1) & 8) || !!(conn(r2,c2) & 4);
      if (r1 === r2 && c2 === c1 - 1) return !!(conn(r1,c1) & 4) || !!(conn(r2,c2) & 8);
      if (c1 === c2 && r2 === r1 + 1) return !!(conn(r1,c1) & 2) || !!(conn(r2,c2) & 1);
      if (c1 === c2 && r2 === r1 - 1) return !!(conn(r1,c1) & 1) || !!(conn(r2,c2) & 2);
      return false;
    };
  }

  // Which owned talents in this tree are no longer legally reachable? A talent
  // is eligible only from the top row or through a link to one already owned
  // (EotE Core p.93), and an inherited free talent is granted outright wherever
  // it sits, so it roots a chain of its own. Returns the set of stranded box
  // indices, empty when the tree is legal.
  function strandedTalents(state, specKey) {
    const spec = getSpec(specKey);
    const bought = (state.talentPurchases || {})[specKey];
    const out = new Set();
    if (!spec || !bought) return out;
    // No printed routing on file means no adjacency rule to break.
    if (!treeRoutingKnown(spec)) return out;
    const names = treeTalentNames(spec);
    const linked = treeLinker(spec);
    const owned = [];
    for (let i = 0; i < 20; i++) owned[i] = !!bought[i] || talentAutoOwned(state, specKey, names[i]);
    const visited = new Set(), queue = [];
    for (let i = 0; i < 20; i++) {
      if (owned[i] && (i < 4 || !bought[i])) { visited.add(i); queue.push(i); }
    }
    while (queue.length) {
      const i = queue.shift(), r = Math.floor(i / 4), c = i % 4;
      for (const [nr, nc] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]]) {
        if (nr < 0 || nr >= 5 || nc < 0 || nc >= 4) continue;
        const ni = nr * 4 + nc;
        if (visited.has(ni) || !owned[ni] || !linked(r, c, nr, nc)) continue;
        visited.add(ni); queue.push(ni);
      }
    }
    for (let i = 0; i < 20; i++) if (owned[i] && !visited.has(i)) out.add(i);
    return out;
  }

  // Checking this per tree is what makes a refund safe: the talent being given
  // up may be the free link that some OTHER tree was built through.
  function treeConnected(state, specKey) { return strandedTalents(state, specKey).size === 0; }

  // Would refunding one box make any owned tree worse? The test is that no
  // talent which is reachable now becomes stranded, rather than that every tree
  // ends up perfect. The difference matters when a tree is already broken:
  // routing drawn after the fact can strand talents bought while the tree had
  // none, and demanding a legal end state would then refuse every refund and
  // leave the XP locked up with no way to unwind it. Copies the purchase flags
  // so the probe never touches the real character.
  function refundIsSafe(state, specKey, index) {
    const flags = ((state.talentPurchases || {})[specKey] || []).slice();
    flags[index] = false;
    const probe = Object.assign({}, state, {
      talentPurchases: Object.assign({}, state.talentPurchases, { [specKey]: flags }),
    });
    return ownedSpecKeys(state).every(k => {
      const after = strandedTalents(probe, k);
      if (!after.size) return true;
      const before = strandedTalents(state, k);
      for (const i of after) if (!before.has(i)) return false;
      return true;
    });
  }

  // Talent ranks a species grants for free, parsed from its special-abilities text
  // (e.g. "one rank in the Convincing Demeanor talent"). Names are canonicalized
  // to match talents.js. These are free (no XP) but still apply their effects.
  const NUM_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
  function speciesTalentGrants(species) {
    const out = {};
    if (!species) return out;
    const re = /(\w+)\s+ranks?\s+(?:of|in)\s+(?:the\s+)?(.+?)\s+talent\b/i;
    for (const ab of (species.special_abilities || [])) {
      for (const sentence of String(ab).split('.')) {
        const m = sentence.match(re);
        if (!m) continue;
        const n = NUM_WORDS[m[1].toLowerCase()] || parseInt(m[1], 10) || 1;
        const t = getTalent(m[2].trim());
        const name = t ? t.name : m[2].trim();
        out[name] = (out[name] || 0) + n;
      }
    }
    return out;
  }

  // Equipment lookups (lazy key maps for speed across ~1,100 items)
  let _eqMaps = null;
  function eqMaps() {
    if (!_eqMaps) {
      const idx = list => { const m = {}; for (const it of (list || [])) m[it.key] = it; return m; };
      _eqMaps = { weapon: idx(SW.weapons), armor: idx(SW.armor), gear: idx(SW.gear) };
    }
    return _eqMaps;
  }
  // Player-built items live on the character, not in the catalog, so they are
  // held in an overlay the lookups check first. wizard.js refreshes it from
  // state.customItems whenever the character changes.
  let _customItems = {};
  function setCustomItems(map) { _customItems = map || {}; }
  function customItem(cat, key) {
    const it = _customItems[key];
    return it && it.cat === cat ? it : null;
  }
  // The item as owned, before any Jury Rigged tinkering.
  function baseItem(cat, key) {
    return customItem(cat, key) || eqMaps()[cat][key] || null;
  }

  // ── Attachments ──────────────────────────────────────────────────────────
  // Attachments belong to one specific weapon or suit, so an item carrying
  // them is an INSTANCE: its own entry in customItems, with a baseKey naming
  // the catalog entry it was promoted from. The instance's stats are the base
  // stats with every attachment's base modifiers folded in.
  const RANGE_BANDS = ['Engaged', 'Short', 'Medium', 'Long', 'Extreme'];

  // Move an item up or down the range track. Some modifications stop short of
  // the ends: a shortened barrel bottoms out at short range rather than putting
  // the muzzle in a fist, and a crafted range increase caps at extreme.
  function shiftRange(item, delta, floorBand, ceilBand) {
    if (!item || !item.range || typeof delta !== 'number') return;
    const i = RANGE_BANDS.indexOf(item.range);
    if (i < 0) return;
    const lo = Math.max(0, RANGE_BANDS.indexOf(floorBand || RANGE_BANDS[0]));
    const ceilIdx = RANGE_BANDS.indexOf(ceilBand || '');
    const hi = ceilIdx >= 0 ? ceilIdx : RANGE_BANDS.length - 1;
    item.range = RANGE_BANDS[Math.min(hi, Math.max(lo, i + delta))];
  }
  function attachmentList() { return SW.attachments || []; }
  function getAttachment(key) { return attachmentList().find(a => a.key === key) || null; }
  function attachmentsFor(cat) { return attachmentList().filter(a => a.cat === cat); }

  // Hard points an item has spent and how many it started with.
  function hardPointsUsed(item) {
    return ((item && item.attachments) || []).reduce((n, a) => {
      const def = getAttachment(a.key);
      return n + (def ? (def.hp || 0) : 0);
    }, 0);
  }
  function hardPointsFree(item) {
    return Math.max(0, ((item && item.hp) || 0) - hardPointsUsed(item));
  }

  // What an item counts as when an attachment asks what it can go on: its
  // catalog categories, or for something built at the bench the categories
  // its template stands for, widened by the narrow-implies-broad table (a
  // heavy blaster rifle is also a heavy rifle and a rifle).
  function attachKinds(item) {
    const kinds = new Set((item && item.categories) || []);
    if (item && item.crafted && item.templateKey) {
      const found = craftTemplate(item.templateKey);
      for (const c of ((found && found.template.fitsAs) || [])) kinds.add(c);
      // Armor built Sealable covers the whole body and can be sealed.
      if ((item.craftOptions || []).some(o => o.name === 'Sealable')) { kinds.add('Sealable'); kinds.add('Full Body'); }
    }
    const implies = (SW.attachmentKinds && SW.attachmentKinds.implies) || {};
    for (const k of Array.from(kinds)) for (const more of (implies[k] || [])) kinds.add(more);
    return kinds;
  }
  // Is this attachment made for this kind of item at all? Hard points and
  // what is already fitted are a separate question (attachmentBlock).
  function attachmentSuits(cat, item, def) {
    if (!item || !def || def.cat !== cat) return false;
    const kinds = attachKinds(item);
    const cfg = SW.attachmentKinds || {};
    if (cat === 'weapon') {
      if (kinds.has('Shield') && !def.shields) return false;
      if ((cfg.oneUse || []).some(k => kinds.has(k)) && def.on) return false;
    }
    if (!def.on) return true;
    const key = item.baseKey || item.key;
    const any = (list, has) => !list || list.some(has);
    return def.on.some(c =>
      any(c.skill, s => s === item.skillKey) &&
      any(c.type, t => t === item.type) &&
      any(c.key, k => k === key) &&
      any(c.cat, k => kinds.has(k)) &&
      (c.allCat || []).every(k => kinds.has(k)) &&
      !(c.notCat || []).some(k => kinds.has(k)) &&
      !(c.notType || []).includes(item.type) &&
      !(c.notKey || []).includes(key));
  }
  // Why an attachment cannot go on this item right now, or null when it can.
  //   kind   : not made for this sort of item
  //   fitted : it is already on, and nothing goes on twice
  //   slot   : another attachment holds the one spot it needs
  //   hp     : not enough hard points left
  function attachmentBlock(cat, item, def) {
    if (!attachmentSuits(cat, item, def)) return { code: 'kind', text: 'Made for something else: ' + def.fits + '.' };
    const fitted = ((item && item.attachments) || []).map(a => getAttachment(a.key)).filter(Boolean);
    if (fitted.some(f => f.key === def.key)) return { code: 'fitted', text: 'Already fitted.' };
    const rival = def.slot && fitted.find(f => f.slot === def.slot);
    if (rival) {
      const spot = ((SW.attachmentKinds && SW.attachmentKinds.slots) || {})[def.slot] || def.slot;
      return { code: 'slot', text: `Only one ${spot}: the ${rival.name} is on.` };
    }
    const free = hardPointsFree(item);
    if ((def.hp || 0) > free) {
      return { code: 'hp', text: `Needs ${def.hp} hard point${def.hp === 1 ? '' : 's'}; ${free} free.` };
    }
    return null;
  }
  // The picker's three piles for one item: what can go on now, what suits it
  // but has no room or no spot, and how many are made for something else.
  function attachmentChoices(cat, item) {
    const out = { fit: [], waiting: [], other: 0 };
    for (const def of attachmentsFor(cat)) {
      const why = attachmentBlock(cat, item, def);
      if (!why) out.fit.push(def);
      else if (why.code === 'kind') out.other++;
      else if (why.code !== 'fitted') out.waiting.push({ def, why: why.text });
    }
    return out;
  }

  // What a mod costs and rolls, given how many are already in that attachment
  // (EotE Core p.187). Gearhead halves the credits.
  function modCost(installedCount, gearheadRanks) {
    const cfg = SW.attachmentMods || {};
    const credits = (cfg.baseCredits || 100) + (cfg.stepCredits || 100) * installedCount;
    return {
      credits: gearheadRanks > 0 ? Math.floor(credits / 2) : credits,
      difficulty: (cfg.baseDifficulty || 3) + (cfg.stepDifficulty || 1) * installedCount,
    };
  }

  // What an installed modification option does to the item. The printed mod
  // options are formulaic, so one table by text covers every attachment.
  // Options naming a skill or a talent have no numeric field to change and
  // are left to the table.
  const MOD_APPLY = {
    'Damage +1':        { damage: 1 },
    'Accurate +1':      { quality: ['ACCURATE', 'Accurate', 1] },
    'Pierce +1':        { quality: ['PIERCE', 'Pierce', 1] },
    'Blast +1':         { quality: ['BLAST', 'Blast', 1] },
    'Concussive +1':    { quality: ['CONCUSSIVE', 'Concussive', 1] },
    'Limited Ammo +1':  { quality: ['LIMITEDAMMO', 'Limited Ammo', 1] },
    'Cumbersome -1':    { qualityAdjust: ['CUMBERSOME', -1] },
    'Auto-fire':        { quality: ['AUTOFIRE', 'Auto-fire'] },
    'Reduce encumbrance by 1, to a minimum of 1': { encumbrance: -1 },
    // Options that hand the wielder a talent rank or a skill rank rather than
    // changing a printed number. They only count while the item is equipped.
    'Brace':             { grantTalent: 'Brace' },
    'Quick Draw':        { grantTalent: 'Quick Draw' },
    'Sniper Shot':       { grantTalent: 'Sniper Shot' },
    'Point Blank +1':    { grantTalent: 'Point Blank' },
    'Master of Shadows': { grantTalent: 'Master of Shadows' },
    'Athletics +1':      { grantSkill: 'Athletics' },
    'Perception +1':     { grantSkill: 'Perception' },
    'Stealth +1':        { grantSkill: 'Stealth' },
    'Vigilance +1':      { grantSkill: 'Vigilance' },
  };

  // Fold one attachment's base modifiers into an item being assembled.
  function applyAttachmentBase(item, def) {
    applySpec(item, def && def.apply);
  }
  function applySpec(item, ap) {
    if (!ap) return;
    if (typeof ap.damage === 'number' && typeof item.damage === 'number') item.damage += ap.damage;
    if (typeof ap.crit === 'number' && typeof item.crit === 'number') item.crit = Math.max(1, item.crit + ap.crit);
    if (typeof ap.encumbrance === 'number') {
      // Reductions floor at 1 unless the modifier says otherwise; something
      // always weighs something. A reduction never makes an item heavier, so
      // one already at or under the floor is left alone.
      const cur = item.encumbrance || 0;
      const floor = typeof ap.encumbranceFloor === 'number' ? ap.encumbranceFloor : 1;
      item.encumbrance = ap.encumbrance < 0
        ? Math.min(cur, Math.max(floor, cur + ap.encumbrance))
        : cur + ap.encumbrance;
    }
    if (typeof ap.soak === 'number' && typeof item.soak === 'number') item.soak += ap.soak;
    if (typeof ap.range === 'number') shiftRange(item, ap.range, ap.rangeFloor, ap.rangeMax);
    if (ap.grantTalent) {
      item.grantsTalents = item.grantsTalents || {};
      item.grantsTalents[ap.grantTalent] = (item.grantsTalents[ap.grantTalent] || 0) + 1;
    }
    if (ap.grantSkill) {
      item.grantsSkills = item.grantsSkills || {};
      item.grantsSkills[ap.grantSkill] = (item.grantsSkills[ap.grantSkill] || 0) + 1;
    }
    if (!Array.isArray(item.qualities)) item.qualities = [];
    // quality / quality2 / ... let one modifier grant more than one quality.
    for (const field of ['quality', 'quality2', 'quality3']) {
      if (!ap[field]) continue;
      const [key, name, count] = ap[field];
      const have = item.qualities.find(q => q.key === key);
      if (have) { if (count) have.count = (have.count || 0) + count; }
      else item.qualities.push(count ? { key, name, count } : { key, name });
    }
    if (ap.qualityAdjust) {
      const [key, delta] = ap.qualityAdjust;
      const have = item.qualities.find(q => q.key === key);
      if (have) {
        have.count = (have.count || 0) + delta;
        if (have.count <= 0) item.qualities = item.qualities.filter(q => q !== have);
      }
    }
  }

  // Automatic Advantage a weapon adds to every check made with it. Superior is
  // the one quality that does (EotE Core p.157); its +1 damage is a number on
  // the item, folded in where the quality is granted.
  function weaponAutoAdvantage(weapon) {
    return ((weapon && weapon.qualities) || []).some(q => q.key === 'SUPERIOR') ? 1 : 0;
  }

  // Rebuild an instance's stats from its base item plus everything bolted on.
  // Called whenever attachments change so the stored item always reflects them.
  function rebuildInstance(instance) {
    const src = instance.baseKey ? (eqMaps()[instance.cat] || {})[instance.baseKey] : null;
    const from = src || instance.baseSnapshot;
    if (!from) return instance;
    const kept = { key: instance.key, cat: instance.cat, name: instance.name,
                   baseKey: instance.baseKey, baseSnapshot: instance.baseSnapshot,
                   attachments: instance.attachments || [], instance: true,
                   crafted: instance.crafted, templateKey: instance.templateKey,
                   categoryKey: instance.categoryKey, craftOptions: instance.craftOptions };
    const built = Object.assign({}, from, kept, {
      qualities: (from.qualities || []).map(q => Object.assign({}, q)),
      // Rebuilt from scratch every time, so grants never accumulate.
      grantsTalents: {}, grantsSkills: {},
    });
    for (const a of built.attachments) {
      const def = getAttachment(a.key);
      if (!def) continue;
      applyAttachmentBase(built, def);
      // Then every modification option actually installed in it, as many
      // times as it was taken.
      for (const [mi, n] of Object.entries(a.mods || {})) {
        const opt = (def.mods || [])[mi];
        const spec = opt && MOD_APPLY[opt.text];
        for (let i = 0; i < n && spec; i++) applySpec(built, spec);
      }
    }
    return built;
  }

  // ── Jury Rigged ──────────────────────────────────────────────────────────
  // One weapon or piece of armor per rank gets a single permanent tweak. The
  // item-shaped effects are pre-applied into an overlay so every reader (the
  // sheet, the gear list, encumbrance) sees the tuned item without knowing the
  // talent exists. Defense is not an item field the app can split by arc, so
  // that effect is added in derive instead.
  const JURY_EFFECTS = {
    damage:   { label: 'Increase damage by 1', cats: ['weapon'] },
    crit:     { label: 'Reduce critical rating by 1 (min 1)', cats: ['weapon'] },
    advantage:{ label: 'Reduce one quality’s advantage cost by 1 (min 1)', cats: ['weapon'], noteOnly: true },
    defMelee: { label: 'Increase melee defense by 1', cats: ['armor'] },
    defRanged:{ label: 'Increase ranged defense by 1', cats: ['armor'] },
    encumbrance: { label: 'Reduce encumbrance by 2 (min 1)', cats: ['weapon', 'armor'] },
  };
  let _juryItems = {};
  function juryEntries(state) {
    const rank = purchasedTalentCounts(state)['Jury Rigged'] || 0;
    return ((state && state.juryRigged) || []).slice(0, rank);
  }
  function setJuryRig(state) {
    _juryItems = {};
    for (const e of juryEntries(state)) {
      const spec = e && JURY_EFFECTS[e.effect];
      if (!e || !e.key || !spec || !spec.cats.includes(e.cat)) continue;
      // Build on whatever this item already carries from an earlier rank, not
      // on the pristine base, or a second rank aimed at the same item would
      // quietly wipe the first one's work.
      const prior = _juryItems[e.key];
      const base = prior || baseItem(e.cat, e.key);
      if (!base) continue;
      // Catalog entries carry no cat field (only crafted ones do), so stamp it
      // here or the overlay lookup will not match a bought weapon or suit.
      const it = Object.assign({}, base, {
        cat: e.cat,
        qualities: (base.qualities || []).map(q => Object.assign({}, q)),
      });
      if (e.effect === 'damage' && typeof it.damage === 'number') it.damage += 1;
      if (e.effect === 'crit' && typeof it.crit === 'number') it.crit = Math.max(1, it.crit - 1);
      if (e.effect === 'encumbrance') it.encumbrance = Math.max(1, (it.encumbrance || 0) - 2);
      it.juryRig = prior ? prior.juryRig + '; ' + spec.label : spec.label;
      _juryItems[e.key] = it;
    }
  }
  // Defense the worn armor gains from Jury Rigged, split by arc.
  function juryDefense(state, wornKey) {
    const out = { melee: 0, ranged: 0 };
    if (!wornKey) return out;
    for (const e of juryEntries(state)) {
      if (e.key !== wornKey || e.cat !== 'armor') continue;
      if (e.effect === 'defMelee') out.melee += 1;
      if (e.effect === 'defRanged') out.ranged += 1;
    }
    return out;
  }

  function juryItem(cat, key) {
    const it = _juryItems[key];
    return it && it.cat === cat ? it : null;
  }
  function getWeapon(key) { return juryItem('weapon', key) || baseItem('weapon', key); }
  function getArmor(key)  { return juryItem('armor', key)  || baseItem('armor', key); }
  function getGear(key)   { return juryItem('gear', key)   || baseItem('gear', key); }
  function getItem(cat, key) {
    return cat === 'weapon' ? getWeapon(key) : cat === 'armor' ? getArmor(key) : getGear(key);
  }

  // ── Crafting ─────────────────────────────────────────────────────────────
  const DIFFICULTY_NAMES = ['Simple', 'Easy', 'Average', 'Hard', 'Daunting', 'Formidable'];
  function craftingCategories() { return (SW.crafting && SW.crafting.categories) || []; }
  function craftCategory(key)   { return craftingCategories().find(c => c.key === key) || null; }
  function craftTemplate(key) {
    for (const c of craftingCategories()) {
      const t = (c.templates || []).find(x => x.key === key);
      if (t) return { template: t, category: c };
    }
    return null;
  }
  // A droid directive set (Step 4 of droid crafting), shaped like a template
  // lookup so the dice tray can offer the programming results as spend tips.
  function craftDirective(key) {
    for (const c of craftingCategories()) {
      const t = (c.directives || []).find(x => x.key === key);
      if (t) return { template: t, category: { key: c.key, label: c.label, improvements: c.programImprovements, flaws: c.programFlaws } };
    }
    return null;
  }
  // Mod difficulty escalates without limit, so past Formidable name the
  // overflow rather than silently capping the label at the top of the table.
  function difficultyName(n) {
    const i = Math.max(0, n | 0);
    return i <= 5 ? (DIFFICULTY_NAMES[i] || 'Average') : `Formidable +${i - 5}`;
  }

  // What each improvement or flaw does to the finished item, keyed by the
  // option name (the names repeat across categories, so one table covers them
  // all). Options absent here have no number to change: they are recorded on
  // the item as written and resolved at the table.
  const CRAFT_APPLY = {
    'Two-Handed':          { damage: 1, encumbrance: 2, hands: 'Two-handed' },
    'Lightweight':         { encumbrance: -1 },
    'Heavy':               { encumbrance: 1 },
    'Destructive':         { damage: 1 },
    'Lethal':              { crit: -1 },
    'Customizable':        { hp: 1 },
    'Extra Hard Point':    { hp: 1 },
    'Integral Attachment': { hp: 1 },
    'Extra Soak':          { soak: 1 },
    'Knockdown':      { quality: ['KNOCKDOWN', 'Knockdown'] },
    'Sunder':         { quality: ['SUNDER', 'Sunder'] },
    'Auto-fire':      { quality: ['AUTOFIRE', 'Auto-fire'] },
    'Ion':            { quality: ['ION', 'Ion'] },
    'Stun Setting':   { quality: ['STUNSETTING', 'Stun Setting'] },
    'Defensive':      { quality: ['DEFENSIVE', 'Defensive', 1] },
    'Deflection':     { quality: ['DEFLECTION', 'Deflection', 1] },
    'Pierce':         { quality: ['PIERCE', 'Pierce', 1] },
    'Vicious':        { quality: ['VICIOUS', 'Vicious', 1] },
    'Stun':           { quality: ['STUN', 'Stun', 1] },
    'Ensnare':        { quality: ['ENSNARE', 'Ensnare', 1] },
    'Accurate':       { quality: ['ACCURATE', 'Accurate', 1] },
    'Concussive':     { quality: ['CONCUSSIVE', 'Concussive', 1] },
    'Burn':           { quality: ['BURN', 'Burn', 1] },
    'Disorient':      { quality: ['DISORIENT', 'Disorient', 1] },
    'Blast':          { quality: ['BLAST', 'Blast', 5] },
    'Cumbersome':     { quality: ['CUMBERSOME', 'Cumbersome', 1] },
    'Inaccurate':     { quality: ['INACCURATE', 'Inaccurate', 1] },
    'Prepare':        { quality: ['PREPARE', 'Prepare', 1] },
    'Slow-Firing':    { quality: ['SLOWFIRING', 'Slow-Firing', 1] },
    'Limited Ammo':   { quality: ['LIMITEDAMMO', 'Limited Ammo', 3] },
    // Numeric options that print a number on the item rather than a quality.
    'Increased Range':      { range: 1, rangeMax: 'Extreme' },
    'Extra Melee Defense':  { defMelee: 1 },
    'Extra Ranged Defense': { defRanged: 1 },
  };

  // Fold the options taken on the construction check into a crafted item.
  // chosen is [{name, text, kind:'imp'|'flaw'}], possibly with repeats where
  // the player took a stacking option more than once.
  function applyCraftOptions(item, chosen) {
    for (const c of (chosen || [])) {
      const rule = CRAFT_APPLY[c.name];
      if (!rule) continue;
      if (typeof rule.damage === 'number' && typeof item.damage === 'number') item.damage += rule.damage;
      if (typeof rule.crit === 'number' && typeof item.crit === 'number') item.crit = Math.max(1, item.crit + rule.crit);
      if (typeof rule.encumbrance === 'number') {
        item.encumbrance = rule.encumbrance < 0
          ? Math.max(1, (item.encumbrance || 0) + rule.encumbrance)
          : (item.encumbrance || 0) + rule.encumbrance;
      }
      if (typeof rule.hp === 'number') item.hp = (item.hp || 0) + rule.hp;
      if (typeof rule.soak === 'number') item.soak = (item.soak || 0) + rule.soak;
      if (typeof rule.range === 'number' && item.range) shiftRange(item, rule.range, null, rule.rangeMax);
      // Armor prints one Defense, but these two improvements name an arc, so
      // they ride alongside it and derive adds them to that arc only.
      if (typeof rule.defMelee  === 'number') item.defMelee  = (item.defMelee  || 0) + rule.defMelee;
      if (typeof rule.defRanged === 'number') item.defRanged = (item.defRanged || 0) + rule.defRanged;
      if (rule.hands) item.hands = rule.hands;
      if (rule.quality && Array.isArray(item.qualities)) {
        const [key, qname, count] = rule.quality;
        const have = item.qualities.find(q => q.key === key);
        if (have) { if (count) have.count = (have.count || 0) + count; }
        else item.qualities.push(count ? { key, name: qname, count } : { key, name: qname });
      }
    }
    // Everything taken is recorded on the item, numbers or not, so the player
    // can always see what this build actually earned.
    item.craftOptions = (chosen || []).map(c => ({ name: c.name, text: c.text, kind: c.kind }));
    return item;
  }

  // The item a finished template becomes, shaped like a catalog entry so the
  // rest of the app treats it as ordinary equipment.
  function craftedItemFrom(template, category, id, name, charChoice) {
    const p = template.profile || {};
    const base = {
      key: id, cat: category.produces, name: name || template.name,
      price: template.price, rarity: template.rarity, restricted: !!template.restricted,
      encumbrance: p.encumbrance || 0, hp: p.hp || 0,
      crafted: true, templateKey: template.key, categoryKey: category.key,
      description: (template.note || '') || (p.effect || ''),
      sources: [],
    };
    if (category.produces === 'weapon') {
      return Object.assign(base, {
        skillKey: p.skillKey, skill: p.skill, damage: p.damage, damageType: p.damageType,
        crit: p.crit, range: p.range, qualities: (p.qualities || []).slice(),
        categories: ['Crafted'], hands: p.hands || '',
      });
    }
    if (category.produces === 'armor') {
      return Object.assign(base, { soak: p.soak || 0, defense: p.defense || 0, categories: ['Crafted'] });
    }
    const gear = Object.assign(base, { type: category.label, short: p.effect || '' });
    // A cybernetic limb raises one characteristic; derive only reads charMod,
    // so the choice made at the bench has to land in that field.
    if (p.charModChoice && charChoice) gear.charMod = { [charChoice]: 1 };
    return gear;
  }

  // Vehicle lookups (lazy key maps)
  let _vehMaps = null;
  function vehMaps() {
    if (!_vehMaps) {
      const idx = list => { const m = {}; for (const it of (list || [])) m[it.key] = it; return m; };
      _vehMaps = { vehicle: idx(SW.vehicles), vehWeapon: idx(SW.vehicleWeapons) };
    }
    return _vehMaps;
  }
  function getVehicle(key)        { return vehMaps().vehicle[key]    || null; }
  function getVehicleWeapon(key)  { return vehMaps().vehWeapon[key]  || null; }
  function getVehicleWeaponMap()  { return vehMaps().vehWeapon; }
  // Weapon mounts a vehicle offers as alternatives ("fit one of these"):
  // option group -> the indexes in v.weapons that belong to it, in order.
  function vehicleWeaponOptions(v) {
    const groups = {};
    (v && v.weapons || []).forEach((m, i) => {
      if (m.option) (groups[m.option] = groups[m.option] || []).push(i);
    });
    return groups;
  }
  // The mounts an owned ship actually carries: every fixed mount, and for each
  // option group only the one the fleet entry chose (the first by default).
  // Returns [{mount, index, group, choices}] where choices lists the group's
  // alternatives as {index, label} for a selector.
  function activeVehicleMounts(v, entry) {
    const groups = vehicleWeaponOptions(v);
    const picks = (entry && entry.weaponChoices) || {};
    const out = [];
    (v && v.weapons || []).forEach((m, i) => {
      if (!m.option) { out.push({ mount: m, index: i, group: null, choices: null }); return; }
      const idx = groups[m.option];
      const chosen = idx.includes(picks[m.option]) ? picks[m.option] : idx[0];
      if (i !== chosen) return;
      out.push({ mount: m, index: i, group: m.option,
        choices: idx.map(n => ({ index: n, label: v.weapons[n].optionLabel || v.weapons[n].key })) });
    });
    return out;
  }
  // A mounted weapon's qualities: the weapon's own, with the mount's values
  // replacing any it restates. A mount count of 0 removes the quality.
  function mountQualities(weapon, mount) {
    const out = new Map();
    for (const q of (weapon && weapon.qualities) || []) out.set(q.key, q);
    for (const q of (mount && mount.qualities) || []) {
      if (q.count === 0) out.delete(q.key);
      else out.set(q.key, q);
    }
    return [...out.values()];
  }
  // The profile a weapon has on one particular mount. Some ships print their
  // own damage, critical or range, which the mount records.
  function mountProfile(weapon, mount) {
    const out = Object.assign({}, weapon);
    for (const f of ['damage', 'crit', 'range']) {
      if (mount && mount[f] !== undefined) out[f] = mount[f];
    }
    out.qualities = mountQualities(weapon, mount);
    return out;
  }

  // ── Play-layer merge ─────────────────────────────────────────────────
  // Creation purchases live in state.equipment and are priced against the
  // starting credits. Play-mode commerce lives in state.playEquipment as
  // deltas (qty may be negative: net sold out of the creation stock) and
  // settles into creditsAdjustment at transaction time. The merged view is
  // what the character actually owns right now.
  const COMPANION_TYPES = new Set(['Droids', 'Riding Beasts', 'Trainable Beasts']);
  function isCompanionItem(cat, item) {
    return cat === 'gear' && !!item && COMPANION_TYPES.has(item.type);
  }
  // Cybernetic gear is "installed" rather than worn, through the line's equip
  // flag. Every item the catalogue types as Cybernetics qualifies, so implants
  // added to the data later get the toggle without a per-item flag.
  function isCybernetic(item) {
    return !!item && item.type === 'Cybernetics';
  }

  // Merge one item line across the two layers. Elections supersede PER
  // PROPERTY: a play-line flag wins only where the play line actually has
  // one, so buying more of an item during play never resets the flags the
  // player chose at creation.
  function mergedLine(state, cat, key) {
    const cLine = ((state.equipment     || {})[cat] || {})[key];
    const pLine = ((state.playEquipment || {})[cat] || {})[key];
    if (!cLine && !pLine) return null;
    const qty = Math.max(0, ((cLine && cLine.qty) || 0) + ((pLine && pLine.qty) || 0));
    const pick = (prop, dflt) => {
      if (pLine && prop in pLine) return pLine[prop];
      if (cLine && prop in cLine) return cLine[prop];
      return dflt;
    };
    return {
      qty,
      free:     !!(cLine && cLine.free),
      carry:    pick('carry', true),
      show:     pick('show', true),
      equip:    pick('equip', false),
      nickname: pick('nickname', ''),
    };
  }

  // The full owned inventory: union of both layers, lines with qty > 0 only.
  function mergedEquipment(state) {
    const out = { weapon: {}, armor: {}, gear: {} };
    for (const cat of ['weapon', 'armor', 'gear']) {
      const keys = new Set([
        ...Object.keys((state.equipment     || {})[cat] || {}),
        ...Object.keys((state.playEquipment || {})[cat] || {}),
      ]);
      for (const key of keys) {
        const line = mergedLine(state, cat, key);
        if (line && line.qty > 0) out[cat][key] = line;
      }
    }
    return out;
  }

  // The owned fleet: creation ships not sold during play, then play-bought
  // ships. Play ships are always owned outright (paid at purchase time).
  function mergedFleet(state) {
    const out = [];
    for (const e of (state.vehicles || [])) {
      if (!e.soldInPlay) out.push(Object.assign({ source: 'creation' }, e));
    }
    for (const e of (state.playVehicles || [])) {
      out.push(Object.assign({ source: 'play', purchased: true }, e));
    }
    return out;
  }

  // Additional starting credits granted by extra Obligation / Duty (core rulebooks)
  function creditBonusFor(extra) {
    if (extra >= 10) return 2500;
    if (extra >= 5)  return 1000;
    return 0;
  }
  const BASE_STARTING_CREDITS = 500;

  // ── Starting Obligation and Duty by party size ───────────────────────────
  // "Recommended default starting Obligation per player" (EotE Core p.40,
  // Table 2-2) and the same figures for Duty (AoR Core p.46, Table 2-1).
  function startingOmsValue(players) {
    const n = +players || 4;
    return n <= 2 ? 20 : n === 3 ? 15 : n <= 5 ? 10 : 5;
  }
  // What a character may take for more Obligation, or less Duty (EotE Core
  // p.40, Table 2-3; AoR Core p.46, Table 2-2). Each may be chosen once, and
  // together they may not cost more than the starting value.
  const OMS_OPTIONS = {
    xp5:    { cost: 5,  xp: 5 },
    xp10:   { cost: 10, xp: 10 },
    cr1000: { cost: 5,  credits: 1000 },
    cr2500: { cost: 10, credits: 2500 },
  };
  function omsOptionsCost(options) {
    return (options || []).reduce((n, k) => n + (OMS_OPTIONS[k] ? OMS_OPTIONS[k].cost : 0), 0);
  }
  // A Force and Destiny character takes one of these (FaD Core p.49): more
  // XP, more credits, some of each, or a Morality of 71 or 29.
  const MORALITY_OPTIONS = {
    xp10:   { xp: 10 },
    cr2500: { credits: 2500 },
    both:   { xp: 5, credits: 1000 },
    light:  { score: 71 },
    dark:   { score: 29 },
  };
  // Knight-level play (FaD Core p.104): 150 more XP, none of it for
  // characteristics, skills to rank 3, and a basic lightsaber or 9,000
  // credits of gear.
  const KNIGHT_XP = 150, KNIGHT_CREDITS = 9000, KNIGHT_SKILL_MAX = 3;
  // An Age of Rebellion group that takes a base of operations instead of a
  // ship gives each character 1,000 more credits of gear (AoR Core p.111).
  const BASE_OF_OPERATIONS_CREDITS = 1000;

  // Extra starting XP and credits from every source above.
  function startingBonus(state) {
    let xp = 0, credits = 0;
    const take = o => { if (o) { xp += o.xp || 0; credits += o.credits || 0; } };
    const mech = activeMechanic(state);
    if (mech === 'obligation' || mech === 'duty') {
      const rec = state[mech] || {};
      if (Array.isArray(rec.options)) rec.options.forEach(k => take(OMS_OPTIONS[k]));
      else {
        // A character saved before the options could be combined: one extra
        // amount, traded whole for XP or for credits.
        const extra = mech === 'obligation' ? (rec.magnitude || 10) - 10 : (rec.deficit || 0);
        if (rec.bonusType === 'xp') xp += extra;
        else if (rec.bonusType === 'credits') credits += creditBonusFor(extra);
      }
    } else if (mech === 'morality') {
      const m = state.morality || {};
      if (typeof m.option === 'string') take(MORALITY_OPTIONS[m.option]);
      else {
        // Saved under the app's earlier reading, where the score was traded for XP.
        const score = m.score || 50;
        if (score <= 30) xp += 10;
        else if (score >= 70) xp -= 10;
      }
    }
    if (state.knightLevel) {
      xp += KNIGHT_XP;
      if (state.knightGear !== 'saber') credits += KNIGHT_CREDITS;
    }
    if (state.groupResource && state.groupResource.key === 'base') credits += BASE_OF_OPERATIONS_CREDITS;
    return { xp, credits };
  }

  // The campaign mechanic a character actually uses. Defaults to the game line's
  // native mechanic, but a character may override it (e.g. a Force and Destiny PC
  // running on Obligation so a mixed-line party can share one mechanic).
  const NATIVE_MECHANIC = { eote: 'obligation', aor: 'duty', fad: 'morality' };
  function activeMechanic(state) {
    return (state && state.mechanic) || NATIVE_MECHANIC[state && state.game] || 'obligation';
  }
  // "+ Morality": a character with a Force rating runs Morality alongside
  // Obligation or Duty, unless the player switches it off (state.moralityOn
  // false) or the campaign's GM does (setMoralityRule; wizard.js).
  let moralityRule = () => true;
  const setMoralityRule = fn => { moralityRule = fn; };
  function canAddMorality(state) {
    if (!state || activeMechanic(state) === 'morality' || !moralityRule(state)) return false;
    const d = derive(state);
    return !!(d && d.force_sensitive);
  }
  function moralityAlongside(state) {
    return !!state && state.moralityOn !== false && canAddMorality(state);
  }
  // A character's Morality score, 0 to 100. 50 when none is on file; a real
  // 0 (the dark side's floor) stays 0.
  function moralityScore(state) {
    const v = state && state.morality ? state.morality.score : null;
    const n = v === '' || v == null ? NaN : +v;
    return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 50;
  }
  // Morality is in play as the campaign mechanic, or added alongside it.
  function usesMorality(state) {
    return !!state && (activeMechanic(state) === 'morality' || moralityAlongside(state));
  }

  // Get spec bonus skill keys (converting display names to keys)

  // Career skills granted by talents, including the ones the player picks.
  // Shared by derive and by skill pricing so the two never disagree.
  function talentCareerSkillTotals(state) {
    const counts = purchasedTalentCounts(state);
    for (const [n, r] of Object.entries(speciesTalentGrants(ownSpecies(state)))) {
      counts[n] = (counts[n] || 0) + r;
    }
    const keys = [], slots = [];
    const picks = state.talentSkillChoices || {};
    for (const [tname, spec] of Object.entries(CAREER_SKILL_TALENTS)) {
      const rank = counts[tname] || 0;
      if (!rank) continue;
      for (const sn of (Array.isArray(spec) ? spec : [])) {
        const k = nameToKey(sn);
        if (k && !keys.includes(k)) keys.push(k);
      }
      const n = careerSkillPickCount(tname, rank);
      for (let i = 0; i < n; i++) {
        const id = tname + ':' + i;
        const k = picks[id];
        slots.push({ id, talent: tname, chosen: k || '' });
        if (k && !keys.includes(k)) keys.push(k);
      }
    }
    return { keys, slots };
  }
  function talentCareerSkillKeys(state) { return talentCareerSkillTotals(state).keys; }

  // ── Talents that name a thing when you take them ─────────────────────────
  // A handful of talents ask the player to pick something permanent the moment
  // the talent is acquired, and the pick has to live on the character or the
  // talent means nothing later. Only choices that are made once and then stand
  // belong here; choosing a target or choosing to suffer strain is a decision
  // for the table, not a field on the sheet.
  //
  // perRank: a fresh pick for every rank, rather than one pick however many
  // ranks are owned ("when a character FIRST acquires this talent").
  // distinct: two slots of the same talent may not name the same thing.
  const TALENT_CHOICES = {
    'Smooth Talker':            { kind: 'skill', perRank: false,
                                  pool: ['Charm', 'Coercion', 'Negotiation', 'Deception'],
                                  label: 'applies to' },
    'Knowledge Specialization': { kind: 'skill', perRank: false, poolType: 'Knowledge',
                                  label: 'applies to' },
    'Deadly Accuracy':          { kind: 'skill', perRank: true, distinct: true, poolType: 'Combat',
                                  label: 'adds damage to' },
    'Renegade Form':            { kind: 'characteristic', perRank: false,
                                  label: 'uses this instead of Brawn for Lightsaber' },
  };

  // The options one of these talents may be pointed at.
  function talentChoicePool(name) {
    const spec = TALENT_CHOICES[name];
    if (!spec) return [];
    if (spec.kind === 'characteristic') {
      return CHAR_STATS.map(st => ({ value: st, label: st.charAt(0).toUpperCase() + st.slice(1) }));
    }
    const named = spec.pool
      ? spec.pool.map(n => getSkill(nameToKey(n))).filter(Boolean)
      : (SW.skills || []).filter(sk => !spec.poolType || (sk.type || '') === spec.poolType);
    return named.map(sk => ({ value: sk.key, label: sk.name }));
  }

  // One row per pick the character has earned but may not have made yet.
  function talentChoiceSlots(state) {
    if (!state) return [];
    const counts = purchasedTalentCounts(state);
    for (const [n, r] of Object.entries(speciesTalentGrants(ownSpecies(state)))) {
      counts[n] = (counts[n] || 0) + r;
    }
    const picks = state.talentChoices || {};
    const out = [];
    for (const [name, spec] of Object.entries(TALENT_CHOICES)) {
      const rank = counts[name] || 0;
      if (!rank) continue;
      const n = spec.perRank ? rank : 1;
      for (let i = 0; i < n; i++) {
        const id = name + ':' + i;
        out.push({ id, talent: name, kind: spec.kind, label: spec.label,
                   distinct: !!spec.distinct, chosen: picks[id] || '' });
      }
    }
    return out;
  }

  // Skills whose dice pool is rolled off a different characteristic because a
  // talent says so. Renegade Form is the only one so far.
  function skillCharOverrides(state) {
    const out = {};
    const picks = (state && state.talentChoices) || {};
    const rf = picks['Renegade Form:0'];
    if (rf && CHAR_STATS.includes(rf)) {
      const k = nameToKey('Lightsaber');
      if (k) out[k] = rf;
    }
    return out;
  }

  // ── Force powers ─────────────────────────────────────────────────────────
  // A power is bought in its basic form first, then upgrades, each of which
  // "may only be purchased if it connects to the basic form or a previously
  // purchased upgrade" (EotE Core p.287). A power also has a Force rating
  // prerequisite, and since Force rating is what a power is rolled with, a
  // character who is not Force sensitive cannot use one at all.
  function forcePowerList() { return (SW.forcePowers || []); }
  function getForcePower(key) { return forcePowerList().find(p => p.key === key) || null; }
  function fpRec(state, key) {
    const bag = (state && state.forcePowers) || {};
    const r = bag[key];
    return r && typeof r === 'object' ? r : null;
  }
  function fpBaseOwned(state, key) { const r = fpRec(state, key); return !!(r && r.base); }
  function fpUpgradeOwned(state, key, i) {
    const r = fpRec(state, key);
    return !!(r && Array.isArray(r.upgrades) && r.upgrades[i]);
  }
  // Links index 0 as the basic power and 1..n as the upgrade cells.
  function fpAdjacency(power) {
    const adj = {};
    for (const [a, b] of (power.links || [])) {
      (adj[a] = adj[a] || []).push(b);
      (adj[b] = adj[b] || []).push(a);
    }
    return adj;
  }
  function fpNodeOwned(state, key, node) {
    return node === 0 ? fpBaseOwned(state, key) : fpUpgradeOwned(state, key, node - 1);
  }
  function fpCanBuyBase(state, key, rating) {
    const p = getForcePower(key);
    if (!p || fpBaseOwned(state, key)) return false;
    return (rating || 0) >= (p.prereqRating || 1);
  }
  function fpCanBuyUpgrade(state, key, i) {
    const p = getForcePower(key);
    if (!p || !fpBaseOwned(state, key) || fpUpgradeOwned(state, key, i)) return false;
    return (fpAdjacency(p)[i + 1] || []).some(n => fpNodeOwned(state, key, n));
  }
  // A refund may not cut an owned upgrade off from the basic power.
  function fpRefundSafe(state, key, i) {
    const p = getForcePower(key);
    if (!p) return false;
    const owned = n => (n === (i + 1) ? false : fpNodeOwned(state, key, n));
    const adj = fpAdjacency(p);
    const seen = new Set([0]), queue = [0];
    while (queue.length) {
      const n = queue.shift();
      for (const m of (adj[n] || [])) {
        if (!seen.has(m) && owned(m)) { seen.add(m); queue.push(m); }
      }
    }
    for (let n = 1; n <= p.cells.length; n++) if (owned(n) && !seen.has(n)) return false;
    return true;
  }
  // A group's mentor takes 5 XP off the basic form of a Force power bought
  // once play has begun; upgrades cost what they cost (FaD Core p.109).
  const MENTOR_DISCOUNT = 5;
  function hasMentor(state) {
    const gr = state && state.groupResource;
    return !!(gr && gr.key === 'mentor');
  }
  // What a power's basic form costs. One already owned costs what was paid
  // (its record keeps mentor: true when the discount was used); one not yet
  // owned gets the discount only when inPlay says play has begun.
  function fpBaseCost(state, key, inPlay) {
    const p = getForcePower(key);
    if (!p) return 0;
    const full = p.baseXp || 0, r = fpRec(state, key);
    const off = (r && r.base) ? !!r.mentor : !!(inPlay && hasMentor(state));
    return off ? Math.max(0, full - MENTOR_DISCOUNT) : full;
  }
  function fpXpSpent(state) {
    let total = 0;
    for (const p of forcePowerList()) {
      const r = fpRec(state, p.key);
      if (!r || !r.base) continue;
      total += fpBaseCost(state, p.key);
      (p.cells || []).forEach((c, i) => { if (fpUpgradeOwned(state, p.key, i)) total += c.xp || 0; });
    }
    return total;
  }

  // ── Signature abilities ──────────────────────────────────────────────────
  // A signature ability is attached to the bottom of one in-career
  // specialization tree, then bought: the basic form first, then upgrades that
  // must connect to it or to an upgrade already owned. Attaching needs every
  // bottom-row talent of the destination tree that lines up with one of the
  // ability's active nodes (Enter the Unknown p.34).
  function signatureList() { return (SW.signatureAbilities || []); }
  function getSignature(key) { return signatureList().find(a => a.key === key) || null; }
  function signaturesForCareer(careerKey) {
    return signatureList().filter(a => a.careerKey === careerKey);
  }
  // What the character has going on, keyed by ability.
  function sigState(state, key) {
    const bag = (state && state.signatureAbilities) || {};
    const rec = bag[key];
    return rec && typeof rec === 'object' ? rec : null;
  }
  function sigAttachedSpec(state, key) {
    const rec = sigState(state, key);
    return rec && rec.specKey ? rec.specKey : '';
  }
  // Which ability, if any, is already attached to this tree. A tree takes one.
  function sigOnSpec(state, specKey) {
    for (const a of signatureList()) {
      if (sigAttachedSpec(state, a.key) === specKey) return a.key;
    }
    return '';
  }
  // The bottom-row talents a tree must already own for this ability to attach.
  function sigRequiredTalents(sig, spec) {
    const out = [];
    if (!sig || !spec) return out;
    const names = treeTalentNames(spec);
    sig.nodes.forEach((on, c) => { if (on) out.push({ index: 16 + c, name: names[16 + c] || '' }); });
    return out;
  }
  function sigMissingTalents(state, sigKey, specKey) {
    const sig = getSignature(sigKey), spec = getSpec(specKey);
    const bought = ((state.talentPurchases || {})[specKey]) || [];
    return sigRequiredTalents(sig, spec).filter(r => !bought[r.index]);
  }
  // In-career only, one ability per tree, and the nodes must line up.
  function sigCanAttach(state, sigKey, specKey) {
    const sig = getSignature(sigKey);
    if (!sig || sig.careerKey !== state.careerKey) return false;
    if (!ownedSpecKeys(state).includes(specKey)) return false;
    if (specStatus(state, specKey) !== 'career') return false;
    if (sigOnSpec(state, specKey)) return false;
    if (sigAttachedSpec(state, sigKey)) return false;
    return sigMissingTalents(state, sigKey, specKey).length === 0;
  }
  function sigBaseOwned(state, key) {
    const rec = sigState(state, key);
    return !!(rec && rec.base);
  }
  function sigUpgradeOwned(state, key, i) {
    const rec = sigState(state, key);
    return !!(rec && Array.isArray(rec.upgrades) && rec.upgrades[i]);
  }
  // Upgrade boxes 0 to 3 are the first row, 4 to 7 the second.
  function sigAdjacency(sig) {
    const adj = {}; for (let i = 0; i < 8; i++) adj[i] = [];
    const L = sig.links || {};
    for (let c = 0; c < 3; c++) {
      if ((L.row1h || [])[c]) { adj[c].push(c + 1); adj[c + 1].push(c); }
      if ((L.row2h || [])[c]) { adj[4 + c].push(5 + c); adj[5 + c].push(4 + c); }
    }
    for (let c = 0; c < 4; c++) {
      if ((L.row1to2 || [])[c]) { adj[c].push(4 + c); adj[4 + c].push(c); }
    }
    return adj;
  }
  function sigCanBuyUpgrade(state, key, i) {
    const sig = getSignature(key);
    if (!sig || !sigBaseOwned(state, key) || sigUpgradeOwned(state, key, i)) return false;
    if (i < 4 && (sig.links.baseDown || [])[i]) return true;
    const adj = sigAdjacency(sig);
    return adj[i].some(n => sigUpgradeOwned(state, key, n));
  }
  // Refunding may not orphan an upgrade that is still owned.
  function sigRefundSafe(state, key, i) {
    const sig = getSignature(key);
    if (!sig) return false;
    const rec = sigState(state, key);
    if (!rec) return false;
    const owned = (Array.isArray(rec.upgrades) ? rec.upgrades.slice() : new Array(8).fill(false));
    owned[i] = false;
    const adj = sigAdjacency(sig);
    const seen = new Set(), queue = [];
    for (let n = 0; n < 4; n++) {
      if (owned[n] && (sig.links.baseDown || [])[n]) { seen.add(n); queue.push(n); }
    }
    while (queue.length) {
      const n = queue.shift();
      for (const m of adj[n]) if (owned[m] && !seen.has(m)) { seen.add(m); queue.push(m); }
    }
    for (let n = 0; n < 8; n++) if (owned[n] && !seen.has(n)) return false;
    return true;
  }
  function sigXpSpent(state) {
    let total = 0;
    for (const a of signatureList()) {
      const rec = sigState(state, a.key);
      if (!rec || !rec.specKey) continue;
      if (rec.base) total += a.baseXp || 0;
      (a.upgrades || []).forEach((u, i) => { if (sigUpgradeOwned(state, a.key, i)) total += u.xp || 0; });
    }
    return total;
  }

  // ── Skill training ───────────────────────────────────────────────────────
  // "Each skill has five ranks of training available", and "no skill can be
  // raised higher than rank 2 during character creation" (EotE Core p.100).
  const SKILL_MAX = 5;
  const SKILL_CREATION_MAX = 2;
  // Knight-level characters may train to rank 3 while being built, and a few
  // species may take one particular skill higher (Corellians and Piloting).
  // Pass a skill key to get that skill's own ceiling.
  function skillCreationMax(state, key) {
    const base = state && state.knightLevel ? KNIGHT_SKILL_MAX : SKILL_CREATION_MAX;
    if (!key || !state) return base;
    const sp = getSpecies(state.speciesKey);
    const own = sp && sp.creation_skill_max ? sp.creation_skill_max[key] : 0;
    return Math.max(base, Number.isInteger(own) ? own : 0);
  }

  // "Training a career skill to the next highest rank costs five times the rank
  // it is being raised to", and "each rank of a non-career skill costs 5
  // additional experience points" (EotE Core p.100 and p.101).
  function skillCostToRaise(newRank, isCareer) {
    return 5 * newRank + (isCareer ? 0 : 5);
  }

  // Every skill that counts as a career skill for this character: the career's
  // own eight, every owned specialization's bonus skills, and any a talent
  // grants. Career status is read as it stands now, so a specialization or
  // talent taken later makes the ranks already bought cheaper, the same way
  // specialization prices already re-reckon.
  function careerSkillSet(state) {
    const out = new Set();
    if (!state) return out;
    const career = getCareer(state.careerKey);
    for (const k of (career ? (career.career_skill_keys || []) : [])) out.add(k);
    for (const key of ownedSpecKeys(state)) {
      for (const sk of specBonusSkillKeys(getSpec(key), state)) out.add(sk);
    }
    for (const k of talentCareerSkillKeys(state)) out.add(k);
    // A group's Jedi holocron makes two skills career skills (FaD Core p.109).
    const gr = state.groupResource;
    if (gr && gr.key === 'holocron') for (const k of (gr.skills || [])) out.add(k);
    return out;
  }

  // ── Species starting skill ranks ─────────────────────────────────────────
  // Many species start with a rank in a skill. species.free_skill_ranks lists
  // them, one entry per grant:
  //   { skill: 'BRAWL' }                     a rank in that skill, always
  //   { pick: n, from: [...] | pool }        n different skills from a list or
  //                                          a pool: 'any', 'noncareer', or a
  //                                          skill type such as 'Combat'
  //   { oneOf: [{ label, pick, from }, ...] } take one of these options
  // The player's choices live in state.speciesSkillPicks, keyed by the grant's
  // position. Fixed grants are never stored, so a save made before this
  // existed picks them up as it loads and can never count them twice.
  function speciesSkillGrants(state) {
    const sp = ownSpecies(state);
    return (sp && Array.isArray(sp.free_skill_ranks)) ? sp.free_skill_ranks : [];
  }
  function speciesGrantOptions(grant) {
    if (!grant || grant.skill) return [];
    return Array.isArray(grant.oneOf) ? grant.oneOf : [grant];
  }
  // The skills an option may draw from. 'noncareer' means outside the
  // character's career skills when the pick is made; strict asks for that
  // check. Once picked the rank stays even if the skill later becomes a career
  // skill (a new specialization, say), so reading picks back is not strict.
  function speciesPoolKeys(from, state, strict) {
    if (Array.isArray(from)) return from.filter(k => getSkill(k));
    if (from === 'any') return SW.skills.map(s => s.key);
    if (from === 'noncareer') {
      if (!strict) return SW.skills.map(s => s.key);
      const career = careerSkillSet(state);
      return SW.skills.map(s => s.key).filter(k => !career.has(k));
    }
    return SW.skills.filter(s => s.type === from).map(s => s.key);
  }
  // Which option of a grant the stored picks fit, and the picks that count.
  // A one-of grant's options draw on separate skills, so the picks show which
  // option was taken.
  function speciesGrantState(state, index) {
    const grant = speciesSkillGrants(state)[index];
    if (!grant) return { option: null, keys: [] };
    if (grant.skill) return { option: null, keys: getSkill(grant.skill) ? [grant.skill] : [] };
    const raw = ((state.speciesSkillPicks || {})[index]);
    const picked = Array.isArray(raw) ? [...new Set(raw.filter(k => getSkill(k)))] : [];
    if (!picked.length) return { option: null, keys: [] };
    const options = speciesGrantOptions(grant);
    for (let i = 0; i < options.length; i++) {
      const pool = new Set(speciesPoolKeys(options[i].from, state, false));
      if (picked.every(k => pool.has(k))) return { option: i, keys: picked.slice(0, options[i].pick || 1) };
    }
    return { option: null, keys: [] };
  }
  // Skill key -> ranks the species gives, fixed grants and picks together.
  function speciesSkillRanks(state) {
    const out = {};
    speciesSkillGrants(state).forEach((g, i) => {
      for (const k of speciesGrantState(state, i).keys) out[k] = (out[k] || 0) + 1;
    });
    return out;
  }
  // Every choice the species offers has been made in full.
  function speciesPicksComplete(state) {
    return speciesSkillGrants(state).every((g, i) => {
      if (g.skill) return true;
      const st = speciesGrantState(state, i);
      if (st.option === null) return false;
      return st.keys.length === (speciesGrantOptions(g)[st.option].pick || 1);
    });
  }

  // How many career skills and specialization skills get a free rank: four and
  // two, unless the species says otherwise (droids take six and three). A
  // specialization with fewer bonus skills than that offers only what it has.
  // Four free career skill ranks, unless the species says otherwise (a droid
  // takes six) or the career does: a career with six skills gives three (the
  // Force and Destiny careers, F&D Core p.65 on, and the Jedi, Rise of the
  // Separatists p.24).
  function careerPickCount(state) {
    const sp = state ? getSpecies(state.speciesKey) : null;
    if (sp && Number.isInteger(sp.career_skill_picks)) return sp.career_skill_picks;
    const career = state ? getCareer(state.careerKey) : null;
    return career && Number.isInteger(career.career_skill_picks) ? career.career_skill_picks : 4;
  }
  function specPickCount(state, spec) {
    const sp = state ? getSpecies(state.speciesKey) : null;
    const n = sp && Number.isInteger(sp.spec_skill_picks) ? sp.spec_skill_picks : 2;
    if (!spec) return n;
    return Math.min(n, new Set(specBonusSkillKeys(spec, state).filter(Boolean)).size);
  }

  // Ranks from the career and specialization picks alone: one per pick, and
  // two if the same skill was picked from both lists.
  function skillPickRanks(state, key) {
    if (!state) return 0;
    return ((state.freeCareerSkillPicks || []).includes(key) ? 1 : 0)
         + ((state.specBonusSkillPicks  || []).includes(key) ? 1 : 0);
  }
  // Ranks a skill has before any XP is spent on it: the career and
  // specialization picks plus whatever the species gives. Free ranks are all
  // part of building the character, so together they never pass the creation
  // ceiling.
  function skillFreeRanks(state, key) {
    if (!state) return 0;
    const n = skillPickRanks(state, key) + (speciesSkillRanks(state)[key] || 0);
    return Math.min(n, skillCreationMax(state, key));
  }
  // What was paid for each bought rank, oldest first. The price of a rank is
  // fixed when it is bought: the book never refunds XP because a skill became a
  // career skill later, nor charges more because it stopped being one.
  function skillPaidList(state, key) {
    const v = (state && state.skillPurchases || {})[key];
    return Array.isArray(v) ? v.filter(n => Number.isInteger(n) && n >= 0) : [];
  }
  function skillBoughtRanks(state, key) { return skillPaidList(state, key).length; }
  // The rank a skill sits at from picks plus purchases. Ranks an item lends
  // while equipped are deliberately outside this: they are not owned, so they
  // neither cost XP nor make the next rank dearer.
  function skillOwnedRank(state, key) {
    return Math.min(SKILL_MAX, skillFreeRanks(state, key) + skillBoughtRanks(state, key));
  }
  // What the next rank of this skill would cost, or null at the ceiling. Pass a
  // prebuilt career set when pricing a whole table, so it is not rebuilt per row.
  function skillNextCost(state, key, creating, careerSet) {
    const cap = creating ? skillCreationMax(state, key) : SKILL_MAX;
    const at  = skillOwnedRank(state, key);
    if (at >= cap) return null;
    const set = careerSet || careerSkillSet(state);
    return skillCostToRaise(at + 1, set.has(key));
  }
  // Total XP tied up in trained skills: simply what was paid, summed.
  function skillXpSpent(state) {
    let total = 0;
    for (const key of Object.keys((state && state.skillPurchases) || {})) {
      for (const n of skillPaidList(state, key)) total += n;
    }
    return total;
  }

  // Turn an older save's plain rank count into the per-rank prices it would have
  // paid, so a character built before prices were recorded still adds up.
  function migrateSkillPurchases(state) {
    const bag = (state && state.skillPurchases) || {};
    const career = careerSkillSet(state);
    for (const key of Object.keys(bag)) {
      const v = bag[key];
      if (Array.isArray(v)) continue;
      const n = Number.isInteger(v) && v > 0 ? v : 0;
      if (!n) { delete bag[key]; continue; }
      // Species ranks are left out: these saves were priced before the app
      // counted them, so this rebuilds what was actually charged.
      const free = skillPickRanks(state, key);
      const paid = [];
      for (let i = 0; i < n; i++) paid.push(skillCostToRaise(free + i + 1, career.has(key)));
      bag[key] = paid;
    }
    return bag;
  }

  // A bonus skill printed as a group to pick from, e.g. the Republic
  // Representative's "Knowledge (choose any one)". Returns the slot's position
  // in bonus_career_skills and the skills it may become, or null.
  function specSkillChoice(spec) {
    if (!spec) return null;
    const names = spec.bonus_career_skills || [];
    const index = names.findIndex(n => /choose any one/i.test(String(n)));
    if (index < 0) return null;
    const type = (/^\s*(\w+)\s*\(/.exec(String(names[index])) || [])[1] || '';
    const options = SW.skills.filter(s => s.type === type).map(s => s.key);
    return options.length ? { index, type, label: `${type} (choose any one)`, options } : null;
  }

  // The skills a specialization makes career skills. A "choose any one" slot
  // counts only once the character has picked for it (state.specSkillChoices).
  function specBonusSkillKeys(spec, state) {
    if (!spec) return [];
    const choice = specSkillChoice(spec);
    const picked = choice && state && (state.specSkillChoices || {})[spec.key];
    return (spec.bonus_career_skills || [])
      .map((name, i) => (choice && i === choice.index)
        ? (choice.options.includes(picked) ? picked : null)
        : nameToKey(name))
      .filter(Boolean);
  }

  // Compute all derived values for a character state
  function derive(state) {
    const species = ownSpecies(state);
    if (!species) return null;

    const chars  = state.characteristics || {};
    const career = getCareer(state.careerKey);
    const spec   = getSpec(state.specKey);

    const wtStat = (species.wound_threshold_stat  || 'Brawn').toLowerCase();
    const stStat = (species.strain_threshold_stat || 'Willpower').toLowerCase();

    const mech = activeMechanic(state);
    const start = startingBonus(state);
    const startingXp = (species.starting_xp || 100) + start.xp;

    // Talents across every owned tree, plus what the extra specializations
    // themselves cost to unlock.
    const talentXp = talentXpSpent(state);
    const specXp   = specXpSpent(state);

    const skillXp     = skillXpSpent(state);
    const sigXp       = sigXpSpent(state);
    const forceXp     = fpXpSpent(state);
    const xpSpent     = totalCharXp(species, chars) + talentXp + specXp + skillXp + sigXp + forceXp;
    // Play mode's "Add XP" control banks session awards here, on top of the
    // starting allotment; it is real spendable XP, not just a display figure.
    const xpRemaining = startingXp - xpSpent + (state.xpAdjustment || 0);

    // ── Starting credits + equipment spend ───────────────────────────────
    const startingCredits = BASE_STARTING_CREDITS + start.credits;

    // Pricing walks the CREATION layer only: play-mode commerce settles into
    // creditsAdjustment at transaction time (buys at full price, sells at
    // half), so play quantity deltas must never be re-priced here.
    const eq = state.equipment || {};
    let creditsSpent = 0;
    const creditsByCat = { weapon: 0, armor: 0, gear: 0, vehicle: 0 };
    for (const cat of ['weapon', 'armor', 'gear']) {
      const bag = eq[cat] || {};
      for (const key of Object.keys(bag)) {
        const line = bag[key];
        if (!line || !line.qty) continue;
        const item = getItem(cat, key);
        if (!item) continue;
        const price = typeof item.price === 'number' ? item.price : 0;
        if (!line.free) { creditsSpent += price * line.qty; creditsByCat[cat] += price * line.qty; }
      }
    }
    // Stats walk the MERGED inventory: what the character owns and carries
    // right now, including play-mode acquisitions and sales.
    const owned = mergedEquipment(state);
    let encumbrance = 0, wornArmor = null, wornArmorLine = null;
    // Talents and skill ranks contributed by equipped gear.
    const gearTalents = {}, gearSkills = {};
    let wpnDefMelee = 0, wpnDefRanged = 0, encThresholdBonus = 0, cyberSoak = 0;
    const cyberChar = {};   // characteristic -> flat bonus from installed cybernetics
    let cyberInstalled = 0; // implants counted against the Brawn cap
    let cyberCapBonus = 0;  // biofeedback regulator
    const cyberAdv = {};    // skill key -> automatic advantage from installed implants
    // Every bonus gear is handing the character right now, with the item it
    // came from, so the sheet can list it and the dice tray can name it.
    // Entries: { source, cat, key, kind, amount, char? skillKey? talent? }.
    const gearBonuses = [];
    // Weapons built into installed implants (repulsor fist, blaster arm),
    // each resolved to a full weapon profile the sheet can draw as a card.
    const implantWeapons = [];
    const noteBonus = (item, cat, key, kind, amount, extra) =>
      gearBonuses.push(Object.assign({ source: item.name, cat, key, kind, amount }, extra));
    for (const cat of ['weapon', 'armor', 'gear']) {
      const bag = owned[cat];
      for (const key of Object.keys(bag)) {
        const line = bag[key];
        const item = getItem(cat, key);
        if (!item) continue;
        const enc = typeof item.encumbrance === 'number' ? item.encumbrance : 0;
        if (line.carry !== false) {
          encumbrance += enc * line.qty;
          // Worn carrying gear (utility belt, wizard pouch) raises the encumbrance threshold.
          if (cat === 'gear' && typeof item.encThreshold === 'number') encThresholdBonus += item.encThreshold * line.qty;
        }
        // Installed cybernetics grant always-on flat bonuses (EotE Core p.172-174): a soak
        // bonus and/or a characteristic bonus. Applied once per implant (bonuses never stack
        // from owning multiples), and cyberlegs only count when a full pair is installed.
        // "Installed" is the line's equip flag: an implant bought but not yet fitted
        // sits in inventory doing nothing, the same as an unworn suit of armor.
        if (cat === 'gear' && isCybernetic(item) && line.equip) {
          if (typeof item.soakMod === 'number') {
            cyberSoak += item.soakMod;
            noteBonus(item, cat, key, 'soak', item.soakMod);
          }
          if (item.charMod && (item.charModPair ? line.qty >= 2 : line.qty >= 1)) {
            for (const ck of Object.keys(item.charMod)) {
              cyberChar[ck] = (cyberChar[ck] || 0) + item.charMod[ck];
              noteBonus(item, cat, key, 'char', item.charMod[ck], { char: ck });
            }
          }
          // The rest of an implant's always-on effects, as its book prints
          // them: skill ranks (cybernetic eyes), talent ranks (adrenal
          // implant, cybernetic reflexes and others), and automatic advantage
          // on given skills (the Q-22 retinal tracker). They feed the same
          // pipelines equipped gear already uses, so the sheet marks them as
          // coming from gear.
          for (const [n, r] of Object.entries(item.grantsTalents || {})) {
            gearTalents[n] = (gearTalents[n] || 0) + r;
            noteBonus(item, cat, key, 'talent', r, { talent: n });
          }
          for (const [n, r] of Object.entries(item.grantsSkills  || {})) {
            gearSkills[n]  = (gearSkills[n]  || 0) + r;
            noteBonus(item, cat, key, 'skill', r, { skillKey: nameToKey(n) });
          }
          for (const [k, n] of Object.entries(item.autoAdvantage || {})) {
            cyberAdv[k] = (cyberAdv[k] || 0) + n;
            noteBonus(item, cat, key, 'adv', n, { skillKey: k });
          }
          if (item.implantCapBonus) noteBonus(item, cat, key, 'cap', item.implantCapBonus);
          if (item.implantWeapon) {
            const iw = item.implantWeapon;
            const base = iw.profile ? baseItem('weapon', iw.profile) : null;
            implantWeapons.push(Object.assign({}, base || {}, iw, {
              key: key, name: item.name, implant: true, profileName: base ? base.name : '',
            }));
            noteBonus(item, cat, key, 'weapon', 1, { profileName: base ? base.name : '' });
          }
          // Toward the implant cap: one per implant, with cyberlegs counted
          // per pair since they are bought and fitted as one. A biofeedback
          // regulator does not count, and instead raises the cap by two; a
          // character can only have one, so its bonus is taken once.
          if (item.implantCapExempt) cyberCapBonus = Math.max(cyberCapBonus, item.implantCapBonus || 0);
          else cyberInstalled += item.charModPair ? Math.ceil(line.qty / 2) : line.qty;
        }
        // A wielded weapon grants defense via its Defensive (melee) / Deflection (ranged)
        // qualities (EotE Core p.156). You benefit from the best of each, not the sum.
        if (cat === 'weapon' && line.equip) {
          for (const q of (item.qualities || [])) {
            if (q.key === 'DEFENSIVE')  wpnDefMelee  = Math.max(wpnDefMelee,  q.count || 1);
            if (q.key === 'DEFLECTION') wpnDefRanged = Math.max(wpnDefRanged, q.count || 1);
          }
        }
        if (cat === 'armor' && line.equip && (!wornArmor || (item.soak || 0) > (wornArmor.soak || 0))) { wornArmor = item; wornArmorLine = line; }
        // Attachment modifications can hand the wielder a talent or a skill
        // rank. They belong to the item, not the character, so they only count
        // while it is actually equipped, and they leave when it does.
        if ((cat === 'weapon' || cat === 'armor') && line.equip) {
          for (const [n, r] of Object.entries(item.grantsTalents || {})) {
            gearTalents[n] = (gearTalents[n] || 0) + r;
            noteBonus(item, cat, key, 'talent', r, { talent: n });
          }
          for (const [n, r] of Object.entries(item.grantsSkills  || {})) {
            gearSkills[n]  = (gearSkills[n]  || 0) + r;
            noteBonus(item, cat, key, 'skill', r, { skillKey: nameToKey(n) });
          }
        }
      }
    }
    // A worn suit of armor has its encumbrance reduced by 3, min 0 (EotE Core p.165).
    // The loop counted the worn suit in full above, so back out the reduction once.
    if (wornArmor && wornArmorLine && wornArmorLine.carry !== false) {
      const wornEnc = typeof wornArmor.encumbrance === 'number' ? wornArmor.encumbrance : 0;
      encumbrance -= Math.min(3, wornEnc);
    }
    for (const entry of (state.vehicles || [])) {
      if (!entry.purchased) continue;
      const vd = getVehicle(entry.key);
      if (vd && typeof vd.price === 'number') { creditsSpent += vd.price; creditsByCat.vehicle += vd.price; }
    }
    // Play mode's deposit/withdraw control adjusts this on top of the starting
    // allotment, so looted or spent credits actually change what you can afford.
    const creditsRemaining = startingCredits - creditsSpent + (state.creditsAdjustment || 0);
    const armorSoak    = wornArmor ? (wornArmor.soak    || 0) : 0;
    const armorDefense = wornArmor ? (wornArmor.defense || 0) : 0;
    // Crafted armor can carry defense that applies to one arc only, which the
    // single printed Defense value has no room for.
    const armorDefMelee  = wornArmor ? (wornArmor.defMelee  || 0) : 0;
    const armorDefRanged = wornArmor ? (wornArmor.defRanged || 0) : 0;
    // Jury Rigged can add defense to the worn suit, and the rules let it pick
    // one arc, which the single armor defense field cannot express.
    const juryDef = juryDefense(state, wornArmor ? wornArmor.key : null);

    const careerSkillKeys = career ? (career.career_skill_keys || []) : [];
    // Every owned specialization marks its skills as career skills, but only the
    // starting one ever grants the two free ranks (EotE Core p.93, p.35).
    const bonusSkillKeys  = [];
    for (const k of ownedSpecKeys(state)) {
      for (const sk of specBonusSkillKeys(getSpec(k), state)) if (!bonusSkillKeys.includes(sk)) bonusSkillKeys.push(sk);
    }
    const primaryBonusSkillKeys = specBonusSkillKeys(spec, state);
    const freePickKeys    = state.freeCareerSkillPicks || [];
    const bonusPickKeys   = state.specBonusSkillPicks  || [];  // the 2 chosen for a free rank

    // Compute skill ranks: one free rank per chosen career pick and per chosen
    // specialization pick, plus any the species gives; together they stop at
    // the creation ceiling (see skillFreeRanks).
    const speciesRanks = speciesSkillRanks(state);
    const skillRanks = {};
    for (const key of new Set([...freePickKeys, ...bonusPickKeys, ...Object.keys(speciesRanks)])) {
      const n = skillFreeRanks(state, key);
      if (n) skillRanks[key] = n;
    }
    // Ranks bought with XP sit on top of the free picks and are the character's
    // own, so they set the price of the next rank.
    const boughtSkillKeys = {};
    for (const key of Object.keys(state.skillPurchases || {})) {
      const n = skillBoughtRanks(state, key);
      if (!n) continue;
      skillRanks[key] = Math.min(SKILL_MAX, (skillRanks[key] || 0) + n);
      boughtSkillKeys[key] = n;
    }
    // Ranks from equipped gear stack on top of the picks rather than competing
    // with the rank-2 ceiling those picks share.
    const gearSkillKeys = {};
    for (const [name, r] of Object.entries(gearSkills)) {
      const key = nameToKey(name);
      if (!key) continue;
      skillRanks[key] = (skillRanks[key] || 0) + r;
      gearSkillKeys[key] = (gearSkillKeys[key] || 0) + r;
    }

    // ── Talent stat bonuses (always-on passive talents) ───────────────────
    // Character's talents = specialization-tree purchases + species-granted ranks.
    const treeCounts  = purchasedTalentCounts(state);
    const grantCounts = speciesTalentGrants(species);
    const talentCounts = {};
    for (const [n, r] of Object.entries(treeCounts))  talentCounts[n] = (talentCounts[n] || 0) + r;
    for (const [n, r] of Object.entries(grantCounts)) talentCounts[n] = (talentCounts[n] || 0) + r;
    for (const [n, r] of Object.entries(gearTalents))  talentCounts[n] = (talentCounts[n] || 0) + r;

    // Becoming Force sensitive never comes from a Force talent, so this is
    // settled before any talent effect is read and there is no circularity:
    // a specialization or career grants the rating outright, and Witchcraft
    // (which is not itself a Force talent) grants it as a floor, matching its
    // own text and EotE Core p.284: "If he already has a Force rating of 1 or
    // higher, there is no effect."
    const forceSpecBase = (ownedSpecKeys(state).some(k => FORCE_RATING_SPECS.has(k))
      || careerGrantsForceRating(state.careerKey)) ? 1 : 0;
    const forceBase = Math.max(forceSpecBase, (talentCounts['Witchcraft'] || 0) > 0 ? 1 : 0);
    const forceSensitive = forceBase >= 1;

    // A Force talent works only for a character with a Force rating
    // (EotE Core p.286). Owning one is legal; using it is not. So
    // they are bought like any other talent and simply contribute nothing while
    // the character has no rating, rather than being blocked at the till. The
    // raw counts survive for display so the sheet can still list them.
    const inertTalents = forceSensitive ? [] : Object.keys(talentCounts).filter(isForceTalent);
    const effCounts = Object.assign({}, talentCounts);
    for (const n of inertTalents) delete effCounts[n];
    const rk = name => effCounts[name] || 0;

    // Dedication: +1 to a chosen characteristic per rank (capped at 6). Applied
    // to an effective copy so it flows into soak and skill dice. It does NOT
    // flow into wound or strain threshold: those are set from the characteristic
    // as it stood at character creation (see the thresholds below).
    const effChars = Object.assign({}, chars);
    const dedTotal  = rk('Dedication');
    // Each purchased Dedication box carries its own characteristic pick, keyed
    // by tree and position. Any surplus rank (a species grant, in principle)
    // falls back to a positional id so it still gets a pick.
    const dedNodes  = dedicationNodes(state);
    const dedIds    = dedNodes.map(n => n.id);
    for (let i = dedIds.length; i < dedTotal; i++) dedIds.push('species:' + i);
    const dedMap    = state.dedicationChoices || {};
    const charBonuses = {};    // characteristic -> total flat bonus (for the sheet to flag)
    const charBonusSrc = {};   // characteristic -> label of the bonus source(s)
    for (const id of dedIds) {
      const ck = dedMap[id];
      if (!ck) continue;
      // A characteristic cannot pass 6, and a rank spent against that ceiling
      // must not be reported as a bonus it never granted.
      const before = effChars[ck] || 0;
      effChars[ck] = Math.min(6, before + 1);
      const applied = effChars[ck] - before;
      if (applied > 0) { charBonuses[ck] = (charBonuses[ck] || 0) + applied; charBonusSrc[ck] = 'Dedication'; }
    }
    // Implant cap: a character may buy and install as many cybernetic
    // enhancements and replacements as their Brawn rating (EotE Core p.173).
    // Read here, after Dedication but before cybernetics apply, so an implant
    // that raises Brawn cannot raise the very limit that allows it. Some
    // species change the cap, and say so in their special abilities: droids
    // use a flat 6, and one species adds a flat bonus to Brawn.
    const cyberCap = (() => {
      const text = (species.special_abilities || []).join(' ');
      const fixed = text.match(/cybernetic implant cap of (\d+) instead of/i);
      if (fixed) return +fixed[1] + cyberCapBonus;
      const plus = text.match(/cybernetic implant cap of (\d+) plus Brawn/i);
      return (effChars.brawn || 0) + (plus ? +plus[1] : 0) + cyberCapBonus;
    })();
    // Cybernetic characteristic enhancements apply after Dedication and may raise a
    // characteristic to a maximum of 7 (one above the normal cap; EotE Core p.172).
    for (const ck of Object.keys(cyberChar)) {
      const before = effChars[ck] || 0;
      effChars[ck] = Math.min(7, before + cyberChar[ck]);
      const applied = effChars[ck] - before;
      if (applied > 0) {
        charBonuses[ck] = (charBonuses[ck] || 0) + applied;
        charBonusSrc[ck] = charBonusSrc[ck] ? charBonusSrc[ck] + ' + Cybernetics' : 'Cybernetics';
      }
    }

    const woundBonus  = rk('Toughened') * 2;
    const strainBonus = rk('Grit');
    const soakBonus   = rk('Enduring');
    const defMBonus   = rk('Superior Reflexes');
    const defRBonus   = rk('Sixth Sense');
    // Becoming Force sensitive grants a Force rating of 1, which Force Rating
    // talents then build on. It is a floor rather than a bonus: the spec
    // sets the rating to 1 only if it is below 1 (EotE Core p.284), so
    // a second source adds nothing; the Force Rating talent then builds on it,
    // and reads 0 here when the character is not Force sensitive because rk
    // sees the suppressed counts.
    const forceRating = forceBase + rk('Force Rating');
    // Dice committed to an ongoing effect "may not be used in any future
    // checks" while it is maintained, so the usable pool shrinks by that many
    // (EotE Core p.287). Clamped here so a stale save cannot go negative.
    const forceCommitted = Math.max(0, Math.min(forceRating, (state.forceCommitted | 0)));

    // Per-skill setback dice removed by always-on whole-skill talents. Resolved
    // to skill keys so the sheet can draw a "removed setback" glyph on each row.
    const skillSetbackRemoved = {};
    const knowledgeKeys = (SW.skills || []).filter(s => (s.type || '') === 'Knowledge').map(s => s.key);
    for (const [tname, skillNames] of Object.entries(SETBACK_SKILL_TALENTS)) {
      const amount = rk(tname);   // perRank is 1 for every confirmed talent
      if (!amount) continue;
      for (const sn of skillNames) {
        const keys = sn === 'ALL_KNOWLEDGE' ? knowledgeKeys : [nameToKey(sn)].filter(Boolean);
        for (const k of keys) skillSetbackRemoved[k] = (skillSetbackRemoved[k] || 0) + amount;
      }
    }

    // Per-skill boost dice added by always-on whole-skill talents, same shape.
    const skillBoostAdded = {};
    for (const [tname, skillNames] of Object.entries(BOOST_SKILL_TALENTS)) {
      const amount = rk(tname);
      if (!amount) continue;
      for (const sn of skillNames) {
        const keys = sn === 'ALL_KNOWLEDGE' ? knowledgeKeys : [nameToKey(sn)].filter(Boolean);
        for (const k of keys) skillBoostAdded[k] = (skillBoostAdded[k] || 0) + amount;
      }
    }

    // Skills a talent turns into career skills. Talents that let the player
    // pick read their choice off the character; anything unchosen is simply
    // absent until it is picked.
    const _tcs = talentCareerSkillTotals(state);
    const talentSkillKeys  = _tcs.keys;
    const talentSkillSlots = _tcs.slots;

    // Talent list for the sheet (name, rank, source, activation, effect, setback).
    const talentList = Object.keys(talentCounts).sort().map(name => {
      const t    = getTalent(name);
      const eff  = TALENT_EFFECTS[name];
      const rank = talentCounts[name];
      const fromTree    = !!treeCounts[name];
      const fromSpecies = !!grantCounts[name];
      const fromGear    = !!gearTalents[name];
      const inert       = inertTalents.indexOf(name) >= 0;
      const setbackSkills = SETBACK_SKILL_TALENTS[name] || null;
      const boostSkills   = BOOST_SKILL_TALENTS[name]   || null;
      const careerSpec    = CAREER_SKILL_TALENTS[name]  || null;
      return {
        name, rank,
        ranked:      t ? !!t.ranked : false,
        activation:  t ? (t.activation  || '') : '',
        description: t ? (t.description || '') : '',
        errata:      t ? (t.errata || '') : '',    // what the errata changed, for the Errata chip
        sources:     t ? (t.sources || []) : [],   // books that print it: [{book, page}]
        use:         t ? t.use : undefined,     // limits, strain, checks worked out ahead (TalentPlan.parse)
        force:       t ? !!t.force : false,
        source:      fromGear && !fromTree && !fromSpecies ? 'gear'
                   : fromTree && fromSpecies ? 'both' : fromSpecies ? 'species' : 'tree',
        fromGear:    fromGear,
        inert:       inert,   // a Force talent owned without a Force rating
        effect: eff ? { stat: eff.stat, delta: eff.delta, total: eff.delta * rank, needsChoice: !!eff.needsChoice } : null,
        setback: setbackSkills ? { skills: setbackSkills, perRank: 1, total: rank } : null,
        boost:   boostSkills   ? { skills: boostSkills,   perRank: 1, total: rank } : null,
        careerSkills: careerSpec
          ? { skills: Array.isArray(careerSpec) ? careerSpec : (careerSpec.skills || []),
              choose: Array.isArray(careerSpec) ? 0 : (careerSpec.choose || 0) }
          : null,
        choices: TALENT_CHOICES[name]
          ? { label: TALENT_CHOICES[name].label,
              picked: talentChoiceSlots(state).filter(x => x.talent === name).map(x => {
                if (!x.chosen) return '';
                const opt = talentChoicePool(name).find(o => o.value === x.chosen);
                return opt ? opt.label : x.chosen;
              }) }
          : null,
      };
    });

    // Thresholds read the creation-time characteristic (chars), not the
    // effective one. Once the starting value is set, raising Brawn no longer
    // raises wound threshold, and raising Willpower no longer raises strain
    // threshold; both improve through talents such as Toughened and Grit
    // instead (EotE Core p.31). Dedication and cybernetics
    // are exactly such later increases. That includes cybernetics bought as
    // starting gear: derived attributes are fixed at creation step 7 (p.94),
    // before gear is bought at step 9 (p.97), and the cybernetics rules on
    // p.173 make no exception. Soak is the opposite case: p.31 says increases
    // to Brawn DO raise it, so soak keeps using effChars.
    // A session's Obligation or Duty check can shift a threshold until the
    // session ends (Play mode HUD; see sessionBlock in sheet.js).
    const sessMod = (state.sessMod && typeof state.sessMod === 'object') ? state.sessMod : {};
    return {
      wound_threshold:  (species.wound_threshold  || 10) + (chars[wtStat]  || 2) + woundBonus + (+sessMod.wound || 0),
      strain_threshold: Math.max(1, (species.strain_threshold || 10) + (chars[stStat] || 2) + strainBonus + (+sessMod.strain || 0)),
      soak:             (effChars.brawn || 1) + armorSoak + soakBonus + cyberSoak,
      defense_ranged:   armorDefense + armorDefRanged + defRBonus + wpnDefRanged + juryDef.ranged,
      defense_melee:    armorDefense + armorDefMelee  + defMBonus + wpnDefMelee  + juryDef.melee,
      force_rating:     forceRating,
      force_committed:  forceCommitted,
      force_sensitive:  forceSensitive,
      inert_talents:    inertTalents,
      force_available:  Math.max(0, forceRating - forceCommitted),
      armor_soak:       armorSoak,
      cyber_installed:  cyberInstalled,
      cyber_cap:        cyberCap,
      skill_auto_advantage: cyberAdv,
      gear_bonuses:     gearBonuses,
      implant_weapons:  implantWeapons,
      cyber_soak:       cyberSoak,
      armor_defense:    armorDefense,
      defense_weapon_melee:  wpnDefMelee,
      defense_weapon_ranged: wpnDefRanged,
      soak_brawn:       (effChars.brawn || 1),
      starting_xp:      startingXp,
      xp_spent:         xpSpent,
      char_xp:          totalCharXp(species, chars),
      xp_remaining:     xpRemaining,
      talent_xp:        talentXp,
      skill_xp:         skillXp,
      signature_xp:     sigXp,
      force_power_xp:   forceXp,
      bought_skill_ranks: boughtSkillKeys,
      species_skill_ranks: speciesRanks,
      spec_xp:         specXp,
      spec_keys:        ownedSpecKeys(state),
      dedication_ids:   dedIds,
      starting_credits:  startingCredits,
      credits_spent:     creditsSpent,
      credits_by_cat:    creditsByCat,
      credits_remaining: creditsRemaining,
      encumbrance:           encumbrance,
      encumbrance_threshold: (effChars.brawn || 0) + 5 + encThresholdBonus,
      enc_threshold_bonus:   encThresholdBonus,
      worn_armor:        wornArmor ? wornArmor.key : null,
      career_skill_keys: careerSkillKeys,
      // The two skills a group's Jedi holocron makes career skills.
      group_skill_keys: (state.groupResource && state.groupResource.key === 'holocron' ? (state.groupResource.skills || []).filter(Boolean) : []),
      bonus_skill_keys:  bonusSkillKeys,
      primary_bonus_skill_keys: primaryBonusSkillKeys,
      skill_ranks:       skillRanks,
      skill_setback_removed: skillSetbackRemoved,
      skill_boost_added:     skillBoostAdded,
      gear_skill_ranks:      gearSkillKeys,
      gear_talents:          gearTalents,
      talent_skill_keys:     talentSkillKeys,
      talent_skill_slots:    talentSkillSlots,
      talent_choice_slots:   talentChoiceSlots(state),
      skill_char_overrides:  skillCharOverrides(state),
      characteristics:   effChars,
      talents:           talentList,
      talent_stat_bonuses: { wound: woundBonus, strain: strainBonus, soak: soakBonus,
                             defenseRanged: defRBonus, defenseMelee: defMBonus,
                             // Every sibling here is a talent-derived delta, so this must be
                             // too: a rating that came off a specialization header is not a
                             // talent bonus and must not be annotated as one.
                             forceRating: forceRating - forceSpecBase },
      characteristic_bonuses: charBonuses,
      characteristic_bonus_src: charBonusSrc,
      dedication_total:  dedTotal,
    };
  }

  // ── Check options: what the character's talents offer one roll ───────────
  // The dice tray lists these beside the pool. 'auto' ones start ticked and
  // the player unticks them when they do not apply; the rest wait for a tick,
  // since only the table knows the range, the target, or whether a Destiny
  // Point is spent. Fields:
  //   on      skill names the talent works with, or 'ANY'
  //   combat  true: attacks only. false or absent: any check of those skills
  //   init    true: initiative checks only
  //   scale   'personal' or 'vehicle': only attacks with that kind of weapon
  //   fx      [kind, amount] pairs. Kinds: boost, setback (dice removed),
  //           upgrade (ability), downgrade (difficulty), easier (one less
  //           difficulty die), adv, success, force (Force dice), damage,
  //           strain (the hit deals strain), nosoak
  //   amount  a number, 'rank', 'force' (Force dice free), 'skill:Name'
  //           (ranks; '*' is the skill rolled), 'char:x', or 'half:x'
  //   max     a stepper from 0 to this instead of a tick box, fx per step
  //   when / cost  short notes in the tray
  const CHECK_TALENTS = [
    // Skill checks.
    { t: 'Sleight of Mind', on: ['Stealth'], fx: [['boost', 'rank']], auto: true, when: 'Untick if the one searching is immune to Force powers' },
    { t: 'Sense Emotions', on: ['Charm', 'Coercion', 'Deception'], fx: [['boost', 1]], auto: true, when: 'Untick if the target is immune to Force powers' },
    { t: 'Fancy Paint Job', on: ['Charm', 'Deception', 'Negotiation'], fx: [['upgrade', 1]], when: 'Your Signature Vehicle is right there' },
    { t: 'Signature Vehicle', on: ['Mechanics'], fx: [['upgrade', 1]], when: 'Working on your Signature Vehicle' },
    { t: 'Congenial', on: ['Charm', 'Negotiation'], fx: [['downgrade', 1]], max: 'rank', cost: '1 strain each' },
    { t: 'Intimidating', on: ['Coercion'], fx: [['downgrade', 1]], max: 'rank', cost: '1 strain each' },
    { t: 'Bypass Security', on: ['Skulduggery', 'Computers'], fx: [['setback', 'rank']], when: 'Beating a lock or a security system' },
    { t: 'Codebreaker', on: ['Computers'], fx: [['setback', 'rank'], ['easier', 1]], when: 'Breaking a code or decrypting a message' },
    { t: 'Expert Handler', on: ['Survival'], fx: [['setback', 'rank']], when: 'Riding a beast' },
    { t: 'Expert Tracker', on: ['Survival'], fx: [['setback', 'rank']], when: 'Finding or following tracks' },
    { t: 'Forager', on: ['Survival'], fx: [['setback', 2]], when: 'Looking for food, water or shelter' },
    { t: 'Planet Mapper', on: ['Streetwise', 'Survival'], fx: [['setback', 'rank']], when: 'Finding your way around a world' },
    { t: 'Utinni!', on: ['Perception', 'Negotiation'], fx: [['setback', 'rank']], when: 'Finding or scavenging gear' },
    { t: 'Knows the Ropes', on: ['Athletics', 'Coordination', 'Skulduggery'], fx: [['boost', 'skill:Underworld']], when: 'Getting out of binders or restraints' },
    { t: 'Secret Lore', on: ['Lore'], fx: [['easier', 1]], auto: true },
    { t: 'Fearsome Rep', on: ['Coercion'], fx: [['adv', 'rank']], auto: true },
    { t: 'Mission Critical', on: ['Piloting - Planetary', 'Piloting - Space'], fx: [['success', 'skill:*']], cost: '1 Destiny Point, once a session', when: 'Trade any of the successes for advantage' },
    { t: 'Hunter', on: 'ANY', fx: [['boost', 'rank']], when: 'Dealing with wild beasts or animals' },
    { t: 'Force Connection', on: ['Survival', 'Xenology'], fx: [['force', 'force']], when: 'A Force point buys a success or an advantage' },
    { t: 'Intuitive Navigation', on: ['Astrogation', 'Outer Rim'], fx: [['force', 'force']], when: 'A Force point buys a success or an advantage' },
    { t: 'Enhanced Leader', on: ['Leadership'], fx: [['force', 'force']], when: 'A Force point buys a success or an advantage' },
    // Initiative.
    { t: 'Get The Drop', on: 'ANY', init: true, fx: [['success', 'skill:Stealth']], cost: 'Once a session', when: 'Your stealthy approach catches them off guard; allies may add it too' },
    { t: 'Rapid Reaction', on: ['Cool', 'Vigilance'], init: true, fx: [['success', 1]], max: 'rank', cost: '1 strain each' },
    { t: 'Ready for Anything', on: ['Cool', 'Vigilance'], init: true, fx: [['setback', 'rank']], auto: true },
    // Attacks: the dice.
    { t: 'Quick Strike', on: 'ANY', combat: true, fx: [['boost', 'rank']], when: 'The target has not acted yet this encounter' },
    { t: 'Persistent Targeting', on: 'ANY', combat: true, fx: [['boost', 1]], when: 'You have already hit this target this encounter' },
    { t: "Duelist's Training", on: ['Melee', 'Lightsaber'], combat: true, fx: [['boost', 1]], when: 'Engaged with just one opponent' },
    { t: 'Multiple Opponents', on: ['Brawl', 'Melee', 'Lightsaber'], combat: true, fx: [['boost', 1]], when: 'Engaged with more than one opponent' },
    { t: 'Prescient Shot', on: ['Ranged - Light'], combat: true, fx: [['boost', 1]], auto: true, when: 'Untick if the target is immune to Force powers' },
    { t: 'Frenzied Attack', on: ['Brawl', 'Melee'], combat: true, fx: [['upgrade', 1]], max: 'rank', cost: '1 strain each' },
    { t: 'True Aim', on: ['Ranged - Light', 'Ranged - Heavy', 'Gunnery'], combat: true, fx: [['upgrade', 'rank'], ['boost', 1]], cost: 'A maneuver, once a round', when: 'Counts as aiming too, so leave Aim off' },
    { t: 'By the Book', on: 'ANY', combat: true, fx: [['adv', 'rank']], cost: '2 strain, once an encounter' },
    { t: 'Blind Spot', on: 'ANY', combat: true, fx: [['adv', 1]], when: 'You are in cover' },
    { t: 'Marked for Death', on: 'ANY', combat: true, fx: [['adv', 2]], when: 'Attacking the target you marked' },
    { t: 'Intuitive Shot', on: ['Ranged - Light', 'Ranged - Heavy'], combat: true, fx: [['force', 'force']], when: 'A Force point buys a success or an advantage' },
    { t: 'Intuitive Strike', on: 'ANY', combat: true, scale: 'vehicle', fx: [['force', 'force']], when: 'Two Force points buy a success or an advantage' },
    { t: 'Ravage', on: 'ANY', combat: true, fx: [['force', 'force']], cost: '3 strain, once an encounter', when: 'The target is engaged with you' },
    // Attacks: the damage.
    { t: 'Feral Strength', on: ['Brawl', 'Melee'], combat: true, fx: [['damage', 'rank']], auto: true },
    { t: 'Point Blank', on: ['Ranged - Light', 'Ranged - Heavy'], combat: true, fx: [['damage', 'rank']], when: 'At short range or engaged' },
    { t: 'Barrage', on: ['Ranged - Heavy', 'Gunnery'], combat: true, scale: 'personal', fx: [['damage', 'rank']], when: 'At long or extreme range' },
    { t: 'Prey on the Weak', on: 'ANY', combat: true, fx: [['damage', 'rank']], when: 'The target is disoriented' },
    { t: 'Momentum', on: ['Brawl', 'Melee', 'Lightsaber'], combat: true, fx: [['damage', 1]], max: 4, when: 'One for each range band you moved this round' },
    { t: 'Ambush', on: 'ANY', combat: true, scale: 'personal', fx: [['damage', 'skill:Stealth']], cost: 'The Ambush maneuver, from cover', when: 'The target is within short range' },
    { t: 'Martial Grace', on: ['Brawl'], combat: true, fx: [['damage', 'skill:Coordination']], cost: '2 strain, once a round' },
    { t: 'Falling Avalanche', on: ['Lightsaber'], combat: true, fx: [['damage', 'char:brawn']], cost: '2 strain, once a round' },
    { t: 'Walk the Walk', on: ['Brawl'], combat: true, fx: [['damage', 'skill:Streetwise']], cost: '1 Destiny Point' },
    { t: 'Temple Training', on: ['Lightsaber'], combat: true, fx: [['damage', 'skill:Lore']], cost: '1 Destiny Point' },
    { t: 'Targeted Blow', on: 'ANY', combat: true, scale: 'personal', fx: [['damage', 'char:agility']], cost: '1 Destiny Point' },
    { t: 'Soft Spot', on: 'ANY', combat: true, scale: 'personal', fx: [['damage', 'char:cunning']], cost: '1 Destiny Point' },
    { t: 'Deathblow', on: 'ANY', combat: true, scale: 'personal', fx: [['damage', 'char:willpower']], cost: '1 Destiny Point' },
    { t: 'Anatomy Lessons', on: 'ANY', combat: true, scale: 'personal', fx: [['damage', 'char:intellect']], cost: '1 Destiny Point' },
    { t: 'Dead to Rights', on: 'ANY', combat: true, scale: 'vehicle', fx: [['damage', 'half:agility']], cost: '1 Destiny Point',
      unless: ['Improved Dead to Rights', 'Dead to Rights (Improved)'] },
    { t: 'Improved Dead to Rights', on: 'ANY', combat: true, scale: 'vehicle', fx: [['damage', 'char:agility']], cost: '1 Destiny Point' },
    { t: 'Dead to Rights (Improved)', on: 'ANY', combat: true, scale: 'vehicle', fx: [['damage', 'char:agility']], cost: '1 Destiny Point',
      unless: ['Improved Dead to Rights'] },
    { t: 'Stunning Blow', on: ['Melee'], combat: true, fx: [['strain', 0]], when: 'Deal the damage as strain; soak still applies' },
  ];
  // Owned talents worth a reminder on any attack, though no number captures them.
  const COMBAT_INFO = ['Crippling Blow', 'Disorient', 'Bring It Down', 'Clanker Killer', 'Embrace Your Hate',
    "Call 'Em", 'Sniper Shot', 'Precise Aim', 'Exceed Specifications', 'Powerful Blast', 'Hindering Shot',
    'Fire Support', "Scrap 'Em!", 'Knockdown', 'Sunder (Improved)', 'Improved Sunder', 'Lethal Blows',
    'Imbue Item', 'Debilitating Shot', 'Pin', 'Suppressing Fire', 'Natural Marksman', 'Natural Brawler', 'Natural Blademaster'];
  const NOT_YOUR_CHECK = /targeted by|targeting (the character|them|him|her)|against the character|after being hit|suffers a hit/;

  // Text that names a skill, the way the talent descriptions write it.
  const _mentionRe = {};
  function mentionRe(sk) {
    if (_mentionRe[sk.key]) return _mentionRe[sk.key];
    const pats = [sk.name];
    const m = sk.name.match(/^(.+?) - (.+)$/);
    if (m) pats.push(`${m[1]} (${m[2]})`);
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return (_mentionRe[sk.key] = new RegExp('(?<![\\w-])(' + pats.map(esc).join('|') + ')(?![\\w])'));
  }

  // ctx: { combat, init, scale: 'personal' | 'vehicle', seeded: the sheet
  // already put this skill's always-on boost dice in the pool }.
  // Returns { opts, info }: tickable options, and the names of other owned
  // talents that mention the skill, for the player to read.
  function checkOptions(derived, skillName, ctx) {
    ctx = ctx || {};
    const out = { opts: [], info: [] };
    if (!derived) return out;
    const sk = getSkill(nameToKey(skillName || '') || '') || null;
    const skKey = sk ? sk.key : '';
    const owned = {};
    for (const t of derived.talents || []) if (!t.inert) owned[t.name] = t.rank || 1;
    const ranks = derived.skill_ranks || {}, chars = derived.characteristics || {};
    const amount = (spec, rank) => {
      if (typeof spec === 'number') return spec;
      if (spec === 'rank') return rank;
      if (spec === 'force') return derived.force_available || 0;
      const [k, arg] = String(spec).split(':');
      if (k === 'skill') return ranks[arg === '*' ? skKey : nameToKey(arg)] || 0;
      if (k === 'char') return chars[arg] || 0;
      if (k === 'half') return Math.ceil((chars[arg] || 0) / 2);
      return 0;
    };
    const fits = d => {
      if (d.combat && !ctx.combat) return false;
      if (d.init && !ctx.init) return false;
      if (d.scale && ctx.scale && d.scale !== ctx.scale) return false;
      if (d.scale && !ctx.scale) return false;
      if (d.on === 'ANY') return true;
      return !!skKey && d.on.some(n => nameToKey(n) === skKey);
    };
    const push = (d, rank, extra) => {
      const fx = d.fx.map(([k, a]) => [k, amount(a, rank)]);
      // Nothing to add: a talent whose number comes from a skill without ranks.
      if (!fx.some(([k, n]) => n > 0 || k === 'strain' || k === 'nosoak')) return;
      const max = d.max == null ? 1 : Math.max(0, amount(d.max, rank));
      if (!max) return;
      out.opts.push(Object.assign({ id: d.t, name: d.t, fx, max, auto: !!d.auto,
        when: d.when || '', cost: d.cost || '' }, extra || {}));
    };
    const curated = new Set();
    for (const d of CHECK_TALENTS) {
      curated.add(d.t);
      const rank = owned[d.t];
      if (!rank || !fits(d)) continue;
      if ((d.unless || []).some(n => owned[n])) continue;
      push(d, rank);
    }
    // Deadly Accuracy: the ranks of the combat skill each rank was aimed at.
    curated.add('Deadly Accuracy');
    if (ctx.combat && ctx.scale !== 'vehicle' && skKey && (derived.talent_choice_slots || [])
      .some(s => s.talent === 'Deadly Accuracy' && s.chosen === skKey)) {
      push({ t: 'Deadly Accuracy', on: 'ANY', fx: [['damage', 'skill:*']], auto: true }, 1);
    }
    // The always-on whole-skill talents the sheet knows. Their boost dice are
    // already in a skill row's pool; an attack button does not seed them.
    for (const [tname, skills] of Object.entries(BOOST_SKILL_TALENTS)) {
      curated.add(tname);
      if (!owned[tname] || !skKey || !skills.some(n => nameToKey(n) === skKey)) continue;
      push({ t: tname, on: 'ANY', fx: [['boost', 'rank']], auto: true }, owned[tname], ctx.seeded ? { included: true } : null);
    }
    for (const [tname, skills] of Object.entries(SETBACK_SKILL_TALENTS)) {
      curated.add(tname);
      if (!owned[tname] || !sk) continue;
      const hit = skills.some(n => n === 'ALL_KNOWLEDGE' ? (sk.type || '') === 'Knowledge' : nameToKey(n) === skKey);
      if (hit) push({ t: tname, on: 'ANY', fx: [['setback', 'rank']], auto: true }, owned[tname]);
    }
    // Aiming is open to anyone making an attack.
    if (ctx.combat) {
      out.opts.push({ id: 'Aim', name: 'Aim', generic: true, fx: [['boost', 1]], max: 2, auto: false,
        when: 'One maneuver for 1 boost, two for 2', cost: 'A maneuver each' });
    }
    // Everything else owned that names this skill, for the player to judge.
    const re = sk ? mentionRe(sk) : null;
    for (const name of Object.keys(owned).sort()) {
      if (curated.has(name) || CAREER_SKILL_TALENTS[name] || TALENT_CHOICES[name]) continue;
      const t = getTalent(name);
      if (!t) continue;
      const text = t.description || '';
      // talent.use.mentions lists the skills the talent works with, worked out
      // ahead so the short wording need not name them the book's way.
      const mentions = t.use && Array.isArray(t.use.mentions) ? t.use.mentions : null;
      const names = mentions ? (sk && mentions.includes(sk.key)) : (re && re.test(text) && !NOT_YOUR_CHECK.test(text));
      const named = names && !/Out of Turn/i.test(t.activation || '');
      if (named || (ctx.combat && COMBAT_INFO.includes(name))) out.info.push(name);
    }
    return out;
  }

  // An attack's damage before successes: the weapon's own number (with
  // Brawn for the weapons that add it) and the qualities that change what a
  // hit does. weapon is an item from getWeapon or a vehicle mount profile.
  function attackProfile(derived, weapon, ctx) {
    if (!weapon) return null;
    const dmg = typeof weapon.damage === 'number' ? weapon.damage : parseInt(weapon.damage, 10);
    if (!Number.isFinite(dmg)) return null;
    const vehicle = !!(ctx && ctx.scale === 'vehicle');
    const brawn = ((derived && derived.characteristics) || {}).brawn || 0;
    const adds = weapon.damageType === 'add';
    const q = key => {
      const x = (weapon.qualities || []).find(it => it.key === key);
      return x ? Math.max(1, x.count || 1) : 0;
    };
    const parts = adds ? [['Brawn', brawn], ['Weapon', dmg]] : [['Weapon', dmg]];
    // What the dice tray offers once the attack lands: the Crit rating, every
    // quality with its rating, and what adds to a Critical Injury roll
    // (Lethal Blows, +10 a rank, on people only).
    const critN = parseInt(weapon.crit, 10);
    const quals = (weapon.qualities || []).filter(x => x && x.key)
      .map(x => [x.key, x.count ? Math.max(1, x.count) : 0]);
    let lethal = 0;
    if (!vehicle) for (const t of (derived && derived.talents) || []) if (!t.inert && t.name === 'Lethal Blows') lethal += t.rank || 1;
    return {
      base: dmg + (adds ? brawn : 0), parts, vehicle,
      pierce: q('PIERCE'), breach: q('BREACH'), autofire: !!q('AUTOFIRE'), linked: q('LINKED'),
      stun: !!q('STUNDAMAGE'), stunSet: !!q('STUNSETTING'), ion: !!q('ION'), blast: q('BLAST'),
      crit: Number.isFinite(critN) && critN > 0 ? critN : 0, quals,
      critPlus: lethal ? [['Lethal Blows', 10 * lethal]] : [],
    };
  }

  return {
    checkOptions, attackProfile, CHECK_TALENTS,
    CHAR_STATS, CHAR_ABBR,
    xpToRaise, totalCharXp,
    SKILL_MAX, SKILL_CREATION_MAX, skillCreationMax, skillCostToRaise, careerSkillSet,
    startingOmsValue, OMS_OPTIONS, omsOptionsCost, MORALITY_OPTIONS, KNIGHT_XP, KNIGHT_CREDITS, startingBonus,
    skillFreeRanks, skillPickRanks, skillBoughtRanks, skillOwnedRank, skillNextCost, skillXpSpent,
    speciesSkillGrants, speciesGrantOptions, speciesPoolKeys, speciesGrantState,
    getSubspecies, subspeciesChosen, ownSpecies, speciesSkillRanks, speciesPicksComplete, careerPickCount, specPickCount,
    skillPaidList, migrateSkillPurchases,
    TALENT_CHOICES, talentChoicePool, talentChoiceSlots, skillCharOverrides,
    nameToKey, skillNameMap,
    getSpecies, getCareer, getSpec, getSkill, getTalent,
    getWeapon, getArmor, getGear, getItem,
    getVehicle, getVehicleWeapon, getVehicleWeaponMap, mountQualities, mountProfile,
    vehicleWeaponOptions, activeVehicleMounts,
    COMPANION_TYPES, isCompanionItem, isCybernetic,
    mergedLine, mergedEquipment, mergedFleet,
    talentEffect, purchasedTalentCounts, isForceTalent, forceTalentsOwned, sourcesFor, talentSpecs,
    careerSkillPickCount, careerSkillPickPool,
    creditBonusFor, activeMechanic, usesMorality, moralityScore, canAddMorality, moralityAlongside, setMoralityRule,
    specBonusSkillKeys, specSkillChoice, talentCareerSkillKeys,
    ownedSpecKeys, specStatus, specCost, nextSpecCost, specXpSpent, specForceReq, specForceShort,
    treeTalentNames, isRankedTalent, talentAutoOwned, talentXpSpent, dedicationNodes,
    treeConnected, refundIsSafe, treeRoutingKnown, specConnections, setRouting, isConnArray,
    strandedTalents, normalizeConns,
    forcePowerList, getForcePower, fpRec, fpBaseOwned, fpUpgradeOwned, fpAdjacency,
    fpNodeOwned, fpCanBuyBase, fpCanBuyUpgrade, fpRefundSafe, fpXpSpent, fpBaseCost, hasMentor, MENTOR_DISCOUNT,
    signatureList, getSignature, signaturesForCareer, sigState, sigAttachedSpec, sigOnSpec,
    sigRequiredTalents, sigMissingTalents, sigCanAttach, sigBaseOwned, sigUpgradeOwned,
    sigAdjacency, sigCanBuyUpgrade, sigRefundSafe, sigXpSpent,
    setCustomItems, setJuryRig, juryEntries, JURY_EFFECTS, baseItem,
    attachmentList, getAttachment, attachmentsFor,
    hardPointsUsed, hardPointsFree, modCost, rebuildInstance,
    attachKinds, attachmentSuits, attachmentBlock, attachmentChoices, weaponAutoAdvantage,
    craftingCategories, craftCategory, craftTemplate, craftDirective, difficultyName, craftedItemFrom,
    applyCraftOptions,
    derive,
  };
})();
