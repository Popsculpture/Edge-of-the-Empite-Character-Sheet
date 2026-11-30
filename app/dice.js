'use strict';

// Narrative dice roller console, integrated with the character sheet.
// Builds a fixed bottom console that is shown only on the Sheet step (via the
// body.on-sheet class). Skill and weapon roll buttons feed Ability/Proficiency
// dice into the pool; the player sets difficulty and rolls. Dice face definitions
// are the canonical FFG Star Wars narrative dice.
const Dice = (() => {

  // s=success a=advantage f=failure h=threat tr=triumph de=despair lt=light dk=dark
  const DICE = {
    boost:       { label: 'Boost', faces: [{}, {}, { a: 2 }, { a: 1 }, { s: 1, a: 1 }, { s: 1 }] },
    ability:     { label: 'Ability', faces: [{}, { s: 1 }, { s: 1 }, { s: 2 }, { a: 1 }, { a: 1 }, { s: 1, a: 1 }, { a: 2 }] },
    proficiency: { label: 'Prof', faces: [{}, { s: 1 }, { s: 1 }, { s: 2 }, { s: 2 }, { a: 1 }, { s: 1, a: 1 }, { s: 1, a: 1 }, { s: 1, a: 1 }, { a: 2 }, { a: 2 }, { tr: 1 }] },
    setback:     { label: 'Setback', faces: [{}, {}, { f: 1 }, { f: 1 }, { h: 1 }, { h: 1 }] },
    difficulty:  { label: 'Diff', faces: [{}, { f: 1 }, { f: 2 }, { h: 1 }, { h: 1 }, { h: 1 }, { h: 2 }, { f: 1, h: 1 }] },
    challenge:   { label: 'Chal', faces: [{}, { f: 1 }, { f: 1 }, { f: 2 }, { f: 2 }, { h: 1 }, { h: 1 }, { f: 1, h: 1 }, { f: 1, h: 1 }, { h: 2 }, { h: 2 }, { de: 1 }] },
    force:       { label: 'Force', faces: [{ dk: 1 }, { dk: 1 }, { dk: 1 }, { dk: 1 }, { dk: 1 }, { dk: 1 }, { dk: 2 }, { lt: 1 }, { lt: 1 }, { lt: 2 }, { lt: 2 }, { lt: 2 }] },
  };
  const ORDER = ['boost', 'ability', 'proficiency', 'setback', 'difficulty', 'challenge', 'force'];
  // Tray chip outlines, drawn to the proportions of the Dice Array artwork:
  // six-sided dice are squares, eight-sided are diamonds, twelve-sided are hexagons.
  const SHAPE_D6 = '<rect x="10.5" y="10.5" width="103" height="103"/>';
  const SHAPE_D8 = '<polygon points="62 2.6 121.4 62 62 121.4 2.6 62"/>';
  const SHAPE_D12 = '<polygon points="2.6 62 32.3 10.6 91.7 10.6 121.4 62 91.7 113.4 32.3 113.4"/>';
  const DIE_SHAPE = {
    boost: SHAPE_D6, setback: SHAPE_D6,
    ability: SHAPE_D8, difficulty: SHAPE_D8,
    proficiency: SHAPE_D12, challenge: SHAPE_D12, force: SHAPE_D12,
  };
  const DIFFS = ['Simple', 'Easy', 'Average', 'Hard', 'Daunting', 'Formidable'];

  const pool = { boost: 0, ability: 0, proficiency: 0, setback: 0, difficulty: 0, challenge: 0, force: 0 };
  let labelText = '';
  // Automatic advantage the seeding check carries (an implant like the Q-22
  // retinal tracker). Not a die, so it lives beside the pool and is added to
  // the tally when the pool is rolled.
  let autoAdv = 0;
  // Bonuses gear is lending this check (an implant's rank or Advantage, a
  // cybernetic characteristic), named so the player can see why the pool is
  // what it is. Shown under the label while the check is in the tray.
  let gearNote = '';
  // What kind of check seeded the pool: 'combat' (attack buttons), 'skill'
  // (sheet skill dice, with the skill name), or 'generic' (pool built by hand
  // in the tray). Drives which spend-your-results tips a roll offers.
  let ctxType = 'generic';
  let ctxSkill = '';
  let ctxCraft = '';   // crafting template key, when the pool came from a build
  let ctxSfx = '';     // the weapon's sound for an attack roll (sound.js weapon kinds)

  // What leftover symbols can buy, compressed from the EotE Core Rulebook
  // (combat: Tables 6-2 and 6-3, p.206-207; general play: the dice symbol
  // rules, p.12-24 and p.23-24; skills: the Chapter 3 skill entries). The
  // Reference tab carries the full rules text; these are prompts at the
  // table, not an exhaustive list, and the GM narrates Threat and Despair.
  const SPEND = {
    combat: {
      a: [
        { c: 1, t: 'Recover 1 strain (repeatable)' },
        { c: 1, t: 'Add a boost die to the next allied character\'s check' },
        { c: 1, t: 'Notice an important point in the conflict: a control panel, a weak spot' },
        { c: 1, t: 'On a damaging hit: activate a weapon quality, or a Critical Injury for the weapon\'s Crit rating' },
        { c: 2, t: 'Perform an immediate free maneuver (two-maneuver limit still applies)' },
        { c: 2, t: 'Add a setback die to the target\'s next check' },
        { c: 2, t: 'Add a boost die to any ally\'s next check, including your own' },
        { c: 3, t: 'Negate the target\'s defense (cover, equipment, Guarded Stance) this round' },
        { c: 3, t: 'Ignore penalizing environmental effects until the end of your next turn' },
        { c: 3, t: 'Disable the opponent or one piece of their gear instead of dealing wounds' },
        { c: 3, t: 'Gain +1 melee or ranged defense until the end of your next turn' },
        { c: 3, t: 'Force the target to drop a wielded weapon' },
      ],
      tr: [
        { c: 1, t: 'On a damaging hit: inflict a Critical Injury or activate any weapon quality, whatever its cost' },
        { c: 1, t: 'Upgrade the difficulty of the target\'s next check' },
        { c: 1, t: 'Upgrade any ally\'s next check, including your own' },
        { c: 1, t: 'Do something vital: shoot the blast door controls shut' },
        { c: 2, t: 'Destroy a piece of equipment the target is using' },
      ],
      h: [
        { c: 1, t: 'You suffer 1 strain (repeatable)' },
        { c: 1, t: 'You lose the benefit of a prior maneuver (cover, Guarded Stance) until repeated' },
        { c: 2, t: 'An opponent performs an immediate free maneuver' },
        { c: 2, t: 'Add a boost die to the target\'s next check' },
        { c: 2, t: 'You or an ally suffer a setback die on the next action' },
        { c: 3, t: 'You fall prone' },
        { c: 3, t: 'You hand the enemy a significant advantage in the encounter' },
      ],
      de: [
        { c: 1, t: 'Your ranged weapon runs out of ammo for the encounter' },
        { c: 1, t: 'Your tool or melee weapon is damaged' },
        { c: 1, t: 'Upgrade the difficulty of an ally\'s next check' },
      ],
    },
    generic: {
      a: [
        { c: 1, t: 'Recover 1 strain (repeatable)' },
        { c: 1, t: 'Add a boost die to an ally\'s next check' },
        { c: 1, t: 'Notice a useful detail, shortcut, or opening others missed' },
        { c: 2, t: 'Finish the task faster, quieter, or better than expected' },
        { c: 2, t: 'Create an opportunity: an extra maneuver, a foothold for the next check' },
      ],
      tr: [
        { c: 1, t: 'A potent boon: trigger a powerful effect, or even recover a wound' },
        { c: 1, t: 'Upgrade an ally\'s next check, or do something vital to the scene' },
      ],
      h: [
        { c: 1, t: 'You suffer 1 strain (repeatable)' },
        { c: 1, t: 'The task takes longer than expected' },
        { c: 2, t: 'An opponent gains an opening or a boost die' },
        { c: 2, t: 'You lose the benefit of a prior maneuver or of your position' },
        { c: 3, t: 'A real complication: fall prone, an alarm, an environmental effect' },
      ],
      de: [
        { c: 1, t: 'A potent setback: gear breaks or jams, wounds instead of strain, the plan leaks' },
        { c: 1, t: 'Upgrade the difficulty of an ally\'s next check' },
      ],
    },
    // Skill-specific color from the Chapter 3 entries, shown above the
    // general options when that skill seeded the pool.
    skills: {
      'Charm':       { a: 'Sway bystanders beyond your original target', tr: 'The target becomes a recurring ally predisposed to help', h: 'Fewer people influenced, or some turn against you', de: 'One NPC becomes a minor recurring adversary' },
      'Coercion':    { a: '2: Cow onlookers who witnessed the attempt', tr: 'Break the subject\'s will; their allegiance shifts to you', h: 'The subject grows to despise you', de: 'You reveal your own goals and motives to the target' },
      'Deception':   { a: 'Increase the value of the goods or services gained', tr: 'The target now trusts you; future lies to them are unopposed', h: 'Part of the lie slips; the target grows suspicious', de: 'Word of the deceit spreads; your reputation suffers' },
      'Leadership':  { a: 'Bystanders follow the order too', tr: 'The target becomes a faithful recurring follower', h: 'Orders are carried out slowly or poorly', de: 'Your authority is undermined; the target may turn others against you' },
      'Negotiation': { a: 'Earn an unrelated concession or boon from the other side', tr: 'The other party becomes a regular client or vendor', h: 'Worse prices, shorter terms', de: 'The deal is sabotaged: counterfeit goods, poisoned terms' },
      'Computers':   { a: 'Uncover extra information in the system', tr: 'Cover your tracks: each Triumph adds a success against later trace attempts', h: 'Security is alerted; hunters get boost dice on your trail', de: 'You leave traces that expose your own system' },
      'Cool':        { a: 'Spot a complication early, or something you can exploit', tr: 'Recover 3 strain per Triumph', h: 'You miss a vital detail or event', de: 'Staggered for a round, overwhelmed by the chaos' },
    },
  };

  // Result symbols drawn with the Edge of the Empire symbol font (see .es /
  // @font-face in the stylesheet). Each entry is [glyph letter, canonical
  // colour]. The letters are fixed by the font: s Success, a Advantage,
  // f Failure, t Threat, x Triumph, y Despair, z Force pip.
  const GLYPH = {
    s:  ['s', '#e9c84a'], a:  ['a', '#4fc0e8'], f:  ['f', '#e0674f'],
    h:  ['t', '#e0952f'], tr: ['x', '#ffd24a'], de: ['y', '#d6493a'],
    lt: ['z', '#f4f7fa'], dk: ['z', '#3a3a3a'],
  };

  // One result glyph. Size is set in CSS by context (.dc-tchip vs .dc-perdie).
  // Totals chips sit on a neutral background, so each glyph is coloured by symbol.
  // Per-die boxes ('die' mode) sit on the die's own colour, so the glyph inherits
  // a contrasting monochrome set per die in CSS. Force pips carry a marker class
  // (dc-lt / dc-dk) in both modes so light and dark stay distinct: on the white
  // die and on the dark totals chip alike.
  function sym(t, mode) {
    const g = GLYPH[t];
    if (!g) return '';
    const pip = t === 'lt' ? ' dc-lt' : t === 'dk' ? ' dc-dk' : '';
    if (mode === 'die') return `<span class="es dc-sym${pip}">${g[0]}</span>`;
    return `<span class="es dc-sym${pip}" style="color:${g[1]}">${g[0]}</span>`;
  }

  // The collapse tab shows an arrow plus the dice icon (falling back to the word
  // "Dice" if the Sheet module isn't loaded); `min` = tray collapsed.
  function setToggle(btn, min) {
    if (!btn) return;
    const icon = (typeof Sheet !== 'undefined' && Sheet.DICE_ICON) || 'Dice';
    btn.innerHTML = `<span class="dc-arrow">${min ? '&#9652;' : '&#9662;'}</span>${icon}`;
    const label = min ? 'Show the dice tray' : 'Hide the dice tray';
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-expanded', min ? 'false' : 'true');
  }

  function buildConsole() {
    if (document.getElementById('dc-console')) return;
    const el = document.createElement('div');
    el.className = 'dc-console';
    el.id = 'dc-console';
    el.innerHTML = `
      <button class="dc-collapse" data-dc="toggle"></button>
      <div class="dc-inner">
        <div class="dc-label" id="dc-label"></div>
        <div class="dc-gear-note" id="dc-gear-note" style="display:none"></div>
        <div class="dc-top">
          <div class="dc-pool" id="dc-pool"></div>
          <div class="dc-diff" id="dc-diff">
            <span class="dc-diff-lab"><button type="button" class="dc-diff-rule" data-rule="difficulty" aria-label="Rules: Difficulty" title="Rules: Difficulty">Difficulty</button></span>
            ${DIFFS.map((d, i) => `<button data-dc-diff="${i}">${d}</button>`).join('')}
          </div>
          <div class="dc-odds" id="dc-odds" hidden></div>
          <div class="dc-actions">
            <button class="dc-btn" data-dc="clear">Clear</button>
            <button class="dc-btn dc-roll" data-dc="roll">ROLL</button>
          </div>
        </div>
        <div class="dc-results" id="dc-results"></div>
      </div>`;
    document.body.appendChild(el);
    // In mobile layout the tray starts collapsed so it does not cover the sheet;
    // tapping a skill or weapon die (setPoolFromUpgrade -> flash) expands it. The
    // vp-mobile class is set on <html> before this runs (inline head script).
    if (document.documentElement.classList.contains('vp-mobile')) el.classList.add('min');
    setToggle(el.querySelector('[data-dc="toggle"]'), el.classList.contains('min'));
    renderPool();
  }

  function renderPool() {
    const el = document.getElementById('dc-pool');
    if (!el) return;
    const total = ORDER.reduce((a, d) => a + pool[d], 0);
    let h = ORDER.map(d => `
      <div class="dc-step">
        <div class="dc-chip" data-dc-die="${d}" data-add="1" title="Add ${DICE[d].label} (tap the minus to remove one)">
          <svg class="dc-shape" viewBox="0 0 124 124" aria-hidden="true" focusable="false">${DIE_SHAPE[d]}</svg>
          <span class="dc-cnt">${pool[d]}</span>
          <span class="dc-mn" data-dc-die="${d}" data-add="-1">&minus;</span>
        </div>
        <span class="dc-die-lbl">${DICE[d].label}</span>
      </div>`).join('');
    if (total === 0) {
      h = `<span class="dc-empty">Hit the die on a skill or weapon to build a pool, or click a die to add it.</span>` + h;
    }
    el.innerHTML = h;
    const lbl = document.getElementById('dc-label');
    if (lbl) lbl.textContent = labelText;
    const gn = document.getElementById('dc-gear-note');
    if (gn) { gn.textContent = gearNote ? 'From gear: ' + gearNote : ''; gn.style.display = gearNote ? '' : 'none'; }
    renderOdds();
  }

  // "Never tell me the odds." The chances for the pool as it stands, worked
  // out exactly: every face of every die is combined, not sampled. Success
  // and advantage are tallied apart (each die's faces as a spread of net
  // successes, and of net advantage); a Triumph counts as a success and a
  // Despair as a failure, as they do in a roll. Force dice make no successes,
  // so they are counted only for the chance of a Force point. The player can
  // switch the readout off from the tray itself (remembered on the device).
  function oddsOn() {
    try { return localStorage.getItem('sw_dice_odds') !== 'off'; } catch (e) { return true; }
  }
  function poolOdds() {
    const conv = (dist, step) => {
      const out = new Map();
      for (const [v, p] of dist) for (const [dv, dp] of step) out.set(v + dv, (out.get(v + dv) || 0) + p * dp);
      return out;
    };
    let S = new Map([[0, 1]]), A = new Map([[autoAdv, 1]]);
    let noTr = 1, noDe = 1, noLt = 1, n = 0, nForce = 0;
    ORDER.forEach(d => {
      if (!pool[d]) return;
      const faces = DICE[d].faces, w = 1 / faces.length;
      const sStep = new Map(), aStep = new Map();
      let tr = 0, de = 0, lt = 0;
      faces.forEach(f => {
        const ds = (f.s || 0) + (f.tr || 0) - (f.f || 0) - (f.de || 0), da = (f.a || 0) - (f.h || 0);
        sStep.set(ds, (sStep.get(ds) || 0) + w);
        aStep.set(da, (aStep.get(da) || 0) + w);
        if (f.tr) tr += w;
        if (f.de) de += w;
        if (f.lt) lt += w;
      });
      for (let i = 0; i < pool[d]; i++) {
        if (d === 'force') { noLt *= 1 - lt; nForce++; continue; }
        S = conv(S, sStep); A = conv(A, aStep);
        noTr *= 1 - tr; noDe *= 1 - de; n++;
      }
    });
    const sum = (m, keep) => { let p = 0; for (const [v, q] of m) if (keep(v)) p += q; return p; };
    return {
      n, nForce,
      success: sum(S, v => v > 0), advantage: sum(A, v => v > 0), threat: sum(A, v => v < 0),
      triumph: 1 - noTr, despair: 1 - noDe, force: 1 - noLt,
    };
  }
  function renderOdds() {
    const el = document.getElementById('dc-odds');
    if (!el) return;
    const o = poolOdds();
    if (!o.n && !o.nForce) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    if (!oddsOn()) {
      el.className = 'dc-odds off';
      el.innerHTML = '<button type="button" class="dc-odds-btn" data-dc="odds">Tell me the odds</button>';
      return;
    }
    const pct = p => p <= 0 ? '0%' : p >= 1 ? '100%' : p < 0.005 ? '&lt;1%' : p > 0.995 ? '&gt;99%' : Math.round(p * 100) + '%';
    const main = o.n ? o.success : o.force;
    const subs = [];
    if (o.n) {
      subs.push(`Advantage ${pct(o.advantage)}`, `Threat ${pct(o.threat)}`);
      if (o.triumph > 0) subs.push(`Triumph ${pct(o.triumph)}`);
      if (o.despair > 0) subs.push(`Despair ${pct(o.despair)}`);
      if (o.nForce) subs.push(`Force point ${pct(o.force)}`);
    }
    const open = o.n && !pool.difficulty && !pool.challenge && ctxType !== 'recover' && ctxType !== 'init';
    el.className = 'dc-odds';
    el.innerHTML = `
      <div class="dc-odds-main"><b>${pct(main)}</b> ${o.n ? 'chance of success' : 'chance of a Force point'}${open ? ' <span class="dc-odds-open">before any difficulty</span>' : ''}</div>
      <div class="dc-odds-bar" role="img" aria-label="${Math.round(main * 100)} percent"><i style="width:${(main * 100).toFixed(1)}%"></i></div>
      <div class="dc-odds-foot">${subs.length ? `<span class="dc-odds-sub">${subs.join(' &middot; ')}</span>` : '<span></span>'}
        <button type="button" class="dc-odds-btn" data-dc="odds" title="Hide the odds">Never tell me the odds</button></div>`;
  }

  function setPoolFromUpgrade(label, ability, prof, difficulty, context, skill, boost, force, adv, note) {
    autoAdv = Math.max(0, adv | 0);
    gearNote = note || '';
    labelText = (label || '') + (autoAdv ? ` (+${autoAdv} automatic Advantage)` : '');
    // Remember what kind of check this is so the results can offer the right
    // spend options. A hand-built pool (no seeding button) stays generic.
    ctxCraft = '';
    ctxSfx = '';
    if (context && context.slice(0, 6) === 'craft:') { ctxType = 'craft'; ctxCraft = context.slice(6); }
    else ctxType = context === 'combat' || context === 'skill' || context === 'force' || context === 'recover' || context === 'init' ? context : 'generic';
    ctxSkill = skill || '';
    // Start a clean check: this skill/weapon's Ability + Proficiency, no leftover
    // context dice from a previous roll. The player then adds difficulty/boost/etc.
    // An optional starting difficulty seeds two-weapon penalty dice, and an
    // optional boost seeds the dice an always-on talent grants this skill.
    pool.ability = Math.max(0, ability | 0);
    pool.proficiency = Math.max(0, prof | 0);
    pool.setback = pool.challenge = 0;
    pool.boost = Math.max(0, boost | 0);
    // A Force power check is "a dice pool that consists solely of a number of
    // Force dice equal to his Force rating" (EotE Core p.286), so this seeds
    // rather than always clearing.
    pool.force = Math.max(0, force | 0);
    pool.difficulty = Math.max(0, difficulty | 0);
    renderPool();
    const r = document.getElementById('dc-results');
    if (r) r.classList.remove('show');
    flash();
  }

  function addDie(type, n) {
    if (!(type in pool)) return;
    pool[type] = Math.max(0, pool[type] + (n | 0));
    renderPool();
  }
  function setDifficulty(n) { pool.difficulty = Math.max(0, n | 0); renderPool(); }
  function clearPool() {
    for (const k in pool) pool[k] = 0;
    labelText = '';
    autoAdv = 0;
    gearNote = '';
    ctxType = 'generic';
    ctxSkill = '';
    ctxCraft = '';
    ctxSfx = '';
    renderPool();
    const r = document.getElementById('dc-results');
    if (r) r.classList.remove('show');
  }

  function flash() {
    const c = document.getElementById('dc-console');
    if (!c) return;
    c.classList.remove('min');
    // Keep the collapse toggle's glyph in sync now that the tray is expanded.
    setToggle(c.querySelector('[data-dc="toggle"]'), false);
    c.classList.add('dc-flash');
    setTimeout(() => c.classList.remove('dc-flash'), 350);
  }

  function roll() {
    const total = ORDER.reduce((a, d) => a + pool[d], 0);
    if (total === 0) return;
    const tally = { s: 0, a: 0, f: 0, h: 0, tr: 0, de: 0, lt: 0, dk: 0 };
    const perDie = [];
    ORDER.forEach(d => {
      for (let i = 0; i < pool[d]; i++) {
        const f = DICE[d].faces[Math.floor(Math.random() * DICE[d].faces.length)];
        for (const k in f) tally[k] += f[k];
        perDie.push({ d, f });
      }
    });
    tally.a += autoAdv;   // automatic results join the tally before cancelling
    if (typeof Sound !== 'undefined') {
      Sound.play('dice', { n: total });
      // An attack: the weapon sounds as the last die lands.
      if (ctxType === 'combat' && ctxSfx) {
        const land = Math.min(Math.max(total - 1, 0), MAX_STAGGERED) * DIE_STAGGER_MS + DIE_TUMBLE_MS;
        Sound.play('weapon', { kind: ctxSfx, delay: Math.max(0, land / 1000 - 0.05) });
      }
    }
    renderResults(tally, perDie);
  }

  // The targeting computer: a small scope beside the verdict of an attack
  // roll. Its bars close in while the dice tumble; when they land it locks on
  // a hit, or the target slips away on a miss (see "Targeting computer" in
  // style.css). Switched off in Settings > Effects.
  function scopeOn() {
    try { return localStorage.getItem('sw_fx_scope') !== 'off'; } catch (e) { return true; }
  }
  function scopeHtml(hit) {
    return `<svg class="dc-scope ${hit ? 'hit' : 'miss'}" viewBox="0 0 60 60" role="img" aria-label="Targeting computer: ${hit ? 'target locked' : 'no lock'}">
        <rect class="sc-frame" x="1" y="1" width="58" height="58" rx="3"/>
        <path class="sc-grid" d="M1 1L24 24M59 1L36 24M1 59L24 36M59 59L36 36M24 24H36V36H24ZM12.5 12.5H47.5V47.5H12.5ZM30 1V9M30 51V59M1 30H9M51 30H59"/>
        <path class="sc-bar l" d="M8 7V53"/><path class="sc-bar r" d="M52 7V53"/>
        <g class="sc-target"><path d="M30 24.5L35.5 30L30 35.5L24.5 30Z"/><circle cx="30" cy="30" r="1.5"/></g>
        <circle class="sc-ring" cx="30" cy="30" r="11"/>
      </svg>`;
  }

  function tchip(type, count, label) {
    const hot = type === 'tr' ? ' tri' : type === 'de' ? ' des' : type === 'lt' ? ' lt' : type === 'dk' ? ' dk' : '';
    return `<span class="dc-tchip${hot}">${sym(type)} <span class="dc-c">${count}</span> ${label}</span>`;
  }

  // Dice drama. Each rolled die tumbles in and lands in turn (CSS, staggered
  // by the --i set on it); the verdict and totals hold back until the last
  // die has settled (--land). A Triumph flashes the tray gold and a Despair
  // flashes it red and shakes it, timed to that same moment. The classes come
  // off again afterwards so the next roll can replay them.
  const DIE_STAGGER_MS = 45, DIE_TUMBLE_MS = 520, MAX_STAGGERED = 16;
  let _dramaTimer = 0;
  // A roll of Force dice alone washes the tray pale blue when the light side
  // answers (at least as many light results as dark), red when the dark does.
  function dramatize(t, land, forceOnly) {
    const c = document.getElementById('dc-console');
    if (!c) return;
    clearTimeout(_dramaTimer);
    c.classList.remove('dc-triumph', 'dc-despair', 'dc-light', 'dc-dark');
    if (typeof Sound !== 'undefined') {
      if (t.tr) Sound.play('triumph', { delay: land / 1000 });
      if (t.de) Sound.play('despair', { delay: land / 1000 + (t.tr ? 0.6 : 0) });
    }
    const side = !forceOnly ? '' : t.lt && t.lt >= t.dk ? 'dc-light' : t.dk ? 'dc-dark' : '';
    if (!t.tr && !t.de && !side) return;
    void c.offsetWidth;   // restart the flash when back-to-back rolls both earn one
    c.style.setProperty('--land', land + 'ms');
    if (t.tr) c.classList.add('dc-triumph');
    if (t.de) c.classList.add('dc-despair');
    if (side) c.classList.add(side);
    _dramaTimer = setTimeout(() => c.classList.remove('dc-triumph', 'dc-despair', 'dc-light', 'dc-dark'), land + 2200);
  }

  // A crafting check spends its results on that template's own lists: the
  // crafter takes improvements with advantage and triumph, the GM imposes
  // flaws with threat and despair. A triumph pays any advantage cost outright,
  // and a despair any threat cost, exactly as the printed tables read.
  function craftTipsHtml(t, netA) {
    // Engine is a top-level const, not a window property, so probe it by name.
    const found = typeof Engine !== 'undefined' && Engine.craftTemplate
      ? Engine.craftTemplate(ctxCraft) : null;
    if (!found) return '';
    const netH = -netA;
    const groups = (list, kind) => (list || []).filter(g => {
      if (kind === 'imp') return (g.adv && (netA >= g.adv || t.tr >= 1)) || (g.tri && t.tr >= g.tri);
      return (g.thr && (netH >= g.thr || t.de >= 1)) || (g.des && t.de >= g.des);
    }).map(g => {
      const n = g.adv || g.tri || g.thr || g.des;
      const noun = g.tri ? 'Triumph' : g.des ? 'Despair' : kind === 'imp' ? 'Advantage' : 'Threat';
      const own = `${n} ${noun}${n > 1 ? 's' : ''}`;
      return `<div class="dc-tip-sec"><div class="dc-tip-h">${sym(kind === 'imp' ? (g.tri ? 'tr' : 'a') : (g.des ? 'de' : 'h'))} ${own}</div>
        <ul class="dc-tip-list">${g.options.map(o =>
          `<li><i class="dc-tip-cost">${kind === 'imp' ? '+' : '!'}</i><strong>${o.name}.</strong>&nbsp;${o.text}</li>`).join('')}</ul></div>`;
    }).join('');

    const imp = groups(found.category.improvements, 'imp');
    const flaw = groups(found.category.flaws, 'flaw');
    if (!imp && !flaw) return '';
    return `<div class="dc-tips">
      <div class="dc-tip-note">Building: ${found.template.name}</div>
      ${imp}${flaw}
      <div class="dc-tip-note">Each success past the first cuts 2 hours off the build, to a minimum of 1.</div>
    </div>`;
  }

  // Spend-your-results tips: only the options this roll can actually afford,
  // colored by what seeded the pool (combat, a specific skill, or generic).
  // The player narrates Advantage and Triumph; the GM narrates Threat and
  // Despair, so those sections are framed as what the GM may do.
  // A Force check generates resources rather than successes: every light side
  // result is one Force point, and dark side results generate none and are
  // disregarded unless the user deliberately takes them. In Edge of the Empire
  // that costs a Destiny Point flipped from light to dark plus strain equal to
  // the number used (EotE Core p.286); Force and Destiny characters take
  // Conflict for it instead.
  function forceTipsHtml(t) {
    const lt = t.lt || 0, dk = t.dk || 0;
    const rows = [];
    rows.push(`<li><strong>${lt}</strong> Force point${lt === 1 ? '' : 's'} to spend on the power.</li>`);
    if (dk) {
      rows.push(`<li><strong>${dk}</strong> dark side, generating nothing on ${dk === 1 ? 'its' : 'their'} own.`
        + ` To use ${dk === 1 ? 'it' : 'them'}: flip a Destiny Point from light to dark and suffer ${dk} strain.`
        + ` A Force and Destiny character takes Conflict instead.</li>`);
    }
    if (!lt && !dk) rows.push('<li>Nothing generated.</li>');
    rows.push('<li>An ongoing effect commits dice rather than spending points, and a committed die is unavailable until you end it.</li>');
    return `<div class="dc-tips"><div class="dc-tip-sec"><div class="dc-tip-h">Force</div><ul class="dc-tip-list">${rows.join('')}</ul></div></div>`;
  }

  // The end-of-encounter check to recover strain (the Medbay's Cool and
  // Discipline buttons): each net success is 1 strain back, and the button
  // hands that number to the sheet (wizard.js listens for sw:dice-apply).
  function recoverTipsHtml(t) {
    const n = Math.max(0, t.s + t.tr - t.f - t.de);
    return `<div class="dc-tips"><div class="dc-tip-sec"><div class="dc-tip-h">Recover strain</div>
      ${n ? `<button type="button" class="dc-btn dc-apply" data-dc-apply="strain" data-n="${n}" data-done="Recovered">Recover ${n} strain</button>`
          : '<div class="dc-tip-note">No successes, so no strain comes back this time.</div>'}
      <div class="dc-tip-note">Each success recovers 1 strain. One check after each encounter.</div></div></div>`;
  }

  // An initiative check (the HUD's Initiative panel): its net successes and
  // advantage become the character's slot.
  function initTipsHtml(t) {
    const s = t.s + t.tr - t.f - t.de, a = t.a - t.h;
    return `<div class="dc-tips"><div class="dc-tip-sec"><div class="dc-tip-h">Initiative</div>
      <button type="button" class="dc-btn dc-apply" data-dc-apply="init" data-s="${s}" data-a="${a}" data-done="Added to the order">Use as my slot: ${s} success${Math.abs(s) === 1 ? '' : 'es'}, ${a} advantage</button>
      <div class="dc-tip-note">Initiative is a Simple check: no difficulty dice. The HUD's Initiative panel puts your slot in order.</div></div></div>`;
  }

  function tipsHtml(t, netA) {
    if (ctxType === 'craft') return craftTipsHtml(t, netA);
    if (ctxType === 'init') return initTipsHtml(t);
    if (ctxType === 'force') return forceTipsHtml(t);
    if (ctxType === 'recover') return recoverTipsHtml(t);
    const lib = ctxType === 'combat' ? SPEND.combat : SPEND.generic;
    const skill = ctxType === 'skill' ? SPEND.skills[ctxSkill] : null;
    const netH = -netA;

    const list = (opts, budget, skillTip) => {
      const rows = opts.filter(o => o.c <= budget)
        .map(o => `<li><i class="dc-tip-cost">${o.c}</i>${o.t}</li>`);
      if (skillTip) rows.unshift(`<li class="dc-tip-skill"><i class="dc-tip-cost">&#9733;</i>${skillTip}</li>`);
      return rows.length ? `<ul class="dc-tip-list">${rows.join('')}</ul>` : '';
    };
    const section = (type, title, body, note) => body
      ? `<div class="dc-tip-sec"><div class="dc-tip-h">${sym(type)} ${title}</div>${body}${note ? `<div class="dc-tip-note">${note}</div>` : ''}</div>`
      : '';

    const out = [];
    if (netA > 0) {
      out.push(section('a', `Spend ${netA} Advantage`,
        list(lib.a, netA, skill && skill.a ? `${ctxSkill}: ${skill.a}` : '')));
    }
    if (t.tr > 0) {
      out.push(section('tr', `Spend ${t.tr} Triumph`,
        list(lib.tr, t.tr, skill && skill.tr ? `${ctxSkill}: ${skill.tr}` : ''),
        ctxType === 'combat' ? 'A Triumph can also buy any Advantage option, whatever its cost.' : ''));
    }
    if (netH > 0) {
      out.push(section('h', `${netH} Threat (the GM spends)`,
        list(lib.h, netH, skill && skill.h ? `${ctxSkill}: ${skill.h}` : '')));
    }
    if (t.de > 0) {
      out.push(section('de', `${t.de} Despair (the GM spends)`,
        list(lib.de, t.de, skill && skill.de ? `${ctxSkill}: ${skill.de}` : '')));
    }
    const body = out.filter(Boolean).join('');
    if (!body) return '';
    return `<div class="dc-tips">${body}<div class="dc-tip-note">Prompts, not limits: invent other spends with the GM. Full rules on the Holocron tab.</div></div>`;
  }

  function renderResults(t, perDie) {
    const succ = t.s + t.tr, fail = t.f + t.de;
    const netS = succ - fail, netA = t.a - t.h;

    let vmain, cls;
    if (netS > 0) { vmain = `Success (${netS})`; cls = 's'; }
    else if (netS < 0) { vmain = `Failure (${Math.abs(netS)})`; cls = 'f'; }
    else { vmain = 'No net successes'; cls = ''; }

    // Force dice on their own make Force points, not successes: say so.
    const forceOnly = perDie.length > 0 && perDie.every(p => p.d === 'force');
    if (forceOnly) {
      vmain = t.lt ? `${t.lt} Force point${t.lt === 1 ? '' : 's'}` : 'No Force points';
      cls = t.lt ? 'lt' : 'dk';
    }

    const extras = [];
    if (forceOnly && t.dk > 0) extras.push(`${t.dk} dark side`);
    if (netA > 0) extras.push(`${netA} Advantage`);
    if (netA < 0) extras.push(`${Math.abs(netA)} Threat`);
    if (t.tr > 0) extras.push(`${t.tr} Triumph`);
    if (t.de > 0) extras.push(`${t.de} Despair`);

    const chips = [
      netS !== 0 && tchip(netS > 0 ? 's' : 'f', Math.abs(netS), netS > 0 ? 'Net success' : 'Net failure'),
      netA !== 0 && tchip(netA > 0 ? 'a' : 'h', Math.abs(netA), netA > 0 ? 'Net advantage' : 'Net threat'),
      t.tr > 0 && tchip('tr', t.tr, 'Triumph'),
      t.de > 0 && tchip('de', t.de, 'Despair'),
      t.lt > 0 && tchip('lt', t.lt, 'Light'),
      t.dk > 0 && tchip('dk', t.dk, 'Dark'),
    ].filter(Boolean).join('');

    const strip = perDie.map((p, ix) => {
      const keys = Object.keys(p.f);
      const inner = keys.map(k => { let o = ''; for (let i = 0; i < p.f[k]; i++) o += sym(k, 'die'); return o; }).join('');
      const hot = p.f.tr ? ' tri' : p.f.de ? ' des' : p.f.lt ? ' lt' : p.f.dk ? ' dk' : '';
      return `<div class="dc-pd ${keys.length ? '' : 'blank'}${hot}" data-dc-die="${p.d}" style="--i:${Math.min(ix, MAX_STAGGERED)}">${inner}</div>`;
    }).join('');
    // When the last die has landed: the cue for the verdict and any flash.
    const land = Math.min(Math.max(perDie.length - 1, 0), MAX_STAGGERED) * DIE_STAGGER_MS + DIE_TUMBLE_MS;

    const res = document.getElementById('dc-results');
    // An attack roll gets the targeting computer beside its verdict.
    const scope = ctxType === 'combat' && !forceOnly && scopeOn() ? scopeHtml(netS > 0) : '';
    res.innerHTML = `
      <div class="dc-vrow">${scope}
      <div class="dc-verdict">
        <span class="dc-vmain ${cls}">${vmain}</span>
        ${extras.length ? `<span class="dc-vsub">with ${extras.join(' · ')}</span>` : ''}
      </div></div>
      ${chips ? `<div class="dc-totals">${chips}</div>` : '<div class="dc-totals"><span class="dc-tchip">Wash — nothing happens</span></div>'}
      <div class="dc-perdie">${strip}</div>
      <div class="dc-hint">${forceOnly ? `Force ${t.lt} light / ${t.dk} dark` : `Successes ${t.s + t.tr} · Advantages ${t.a} · Failures ${t.f + t.de} · Threats ${t.h}${(t.lt || t.dk) ? ` · Force ${t.lt} light / ${t.dk} dark` : ''}`}</div>
      ${tipsHtml(t, netA)}`;
    res.style.setProperty('--land', land + 'ms');
    res.classList.add('show');
    dramatize(t, land, forceOnly);
  }

  // Click delegation for the console + any [data-dice-ability] roll buttons on the sheet.
  function wire() {
    document.addEventListener('click', e => {
      const roller = e.target.closest('[data-dice-ability],[data-dice-force]');
      if (roller) {
        setPoolFromUpgrade(roller.dataset.diceLabel || '', +roller.dataset.diceAbility || 0, +roller.dataset.diceProf || 0, +roller.dataset.diceDifficulty || 0,
                           roller.dataset.diceContext || '', roller.dataset.diceSkill || '', +roller.dataset.diceBoost || 0,
                           +roller.dataset.diceForce || 0, +roller.dataset.diceAdv || 0,
                           roller.dataset.diceNote || '');
        ctxSfx = roller.dataset.diceSfx || '';
        return;
      }
      // A result the sheet can take in one tap (strain recovered).
      const ap = e.target.closest('[data-dc-apply]');
      if (ap) {
        if (ap.disabled) return;
        document.dispatchEvent(new CustomEvent('sw:dice-apply', { detail: { kind: ap.dataset.dcApply, n: +ap.dataset.n || 0, s: +ap.dataset.s || 0, a: +ap.dataset.a || 0 } }));
        ap.disabled = true;
        ap.textContent = ap.dataset.done || 'Done';
        return;
      }
      const t = e.target.closest('[data-dc],[data-dc-die],[data-dc-diff]');
      if (!t) return;
      if (t.dataset.dc === 'odds') {
        try { localStorage.setItem('sw_dice_odds', oddsOn() ? 'off' : 'on'); } catch (err) { /* private mode: the readout stays as it is */ }
        renderOdds();
        return;
      }
      if (t.dataset.dc === 'roll') roll();
      else if (t.dataset.dc === 'clear') clearPool();
      else if (t.dataset.dc === 'toggle') {
        const c = document.getElementById('dc-console');
        c.classList.toggle('min');
        setToggle(t, c.classList.contains('min'));
      } else if (t.dataset.dcDiff !== undefined) setDifficulty(+t.dataset.dcDiff);
      else if (t.dataset.dcDie !== undefined && t.classList.contains('dc-mn')) addDie(t.dataset.dcDie, t.dataset.add);
      else if (t.dataset.dcDie !== undefined && t.classList.contains('dc-chip')) addDie(t.dataset.dcDie, t.dataset.add);
    });
    document.addEventListener('contextmenu', e => {
      const c = e.target.closest('.dc-chip');
      if (c) { e.preventDefault(); addDie(c.dataset.dcDie, -1); }
    });
  }

  function init() { buildConsole(); wire(); }

  // Tray controls for the phone menu's Dice bar.
  function isOpen() {
    const c = document.getElementById('dc-console');
    return !!c && !c.classList.contains('min') && getComputedStyle(c).display !== 'none';
  }
  function close() {
    const c = document.getElementById('dc-console');
    if (!c) return;
    c.classList.add('min');
    setToggle(c.querySelector('[data-dc="toggle"]'), true);
  }

  // A roll made without the tray (every enemy's initiative at once):
  // successes (a Triumph counts as one) and advantage.
  function quickRoll(ability, proficiency) {
    const out = { s: 0, a: 0, tr: 0 };
    [['ability', ability], ['proficiency', proficiency]].forEach(([kind, n]) => {
      const faces = DICE[kind].faces;
      for (let i = 0; i < Math.max(0, n | 0); i++) {
        const f = faces[Math.floor(Math.random() * faces.length)];
        out.s += (f.s || 0) + (f.tr || 0); out.a += f.a || 0; out.tr += f.tr || 0;
      }
    });
    return out;
  }

  return { init, setPoolFromUpgrade, addDie, clearPool, open: flash, close, isOpen, quickRoll };
})();

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', Dice.init);
else Dice.init();
