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
  let gearNote = '', noteLabel = '', nextNoteLabel = '';
  // A check the GM called for, while the tray holds it (app/calls.js):
  // {id, title, text, send(roll) -> promise, onLeave()}. The roll that
  // answers it, and how many other calls wait.
  let call = null, callRoll = null, pendingN = 0, onPending = null;
  // How the player spends that roll's Advantage and Triumph (Calls.pickHtml).
  let callLists = null, callPick = { a: {}, tr: {} }, callBudget = { a: 0, tr: 0 };
  // What kind of check seeded the pool: 'combat' (attack buttons), 'skill'
  // (sheet skill dice, with the skill name), or 'generic' (pool built by hand
  // in the tray). Drives which spend-your-results tips a roll offers.
  let ctxType = 'generic';
  let ctxSkill = '';
  let ctxCraft = '';   // crafting template key, when the pool came from a build
  let ctxSfx = '';     // the weapon's sound for an attack roll (sound.js weapon kinds)

  // Talents and choices that could change this check (Engine.checkOptions,
  // handed over by the button that seeded the pool). Ticked ones reshape the
  // pool the player sees and rolls; the pool object itself stays what the
  // player built, so unticking puts it back exactly.
  let opts = [];       // [{id, name, fx: [[kind, n]], max, auto, included, when, cost}]
  let optInfo = [];    // names of other owned talents that mention the skill
  let optOn = {};      // id -> how many steps are ticked (0..max)
  let hit = null;      // an attack's damage profile (Engine.attackProfile)
  // The target's soak (personal weapons) and armor (ship weapons), each kept
  // from attack to attack so a fight against one foe needs it typed once.
  const soakIn = { p: '', v: '' };
  const soakKey = () => (hit && hit.vehicle ? 'v' : 'p');
  let lastNet = null;  // the shown roll's {s, a, tr}, for the damage line
  let lastCraft = null; // the last crafting roll {key, s, a, tr, de}, for the finish form
  // A Critical Injury (or a ship's Critical Hit) from the shown attack: how
  // many the target already has (typed, kept per scale like soak), whether
  // it is a droid (for droid-only Vicious), how many times this hit bought
  // it, and the d100 rolled. The last two start over with every roll.
  const critIn = { p: '', v: '' };
  let critDroid = false, critTimes = 1, critRes = null;
  // A Force power check from a power's own button: its plan (ForcePlan.plan,
  // through the provider wizard.js sets), and what the player picks to spend
  // the rolled Force points on. Cleared by any other check.
  let fpProvider = null;
  let fp = null;       // {plan, roll: {lt, dk}, picks: {rowId: n}, dark, netS, mixed, paid}
  let fpKey = '';
  // The target's numbers for working out an opposed check or a Force attack,
  // typed into the effect box and kept from roll to roll (one foe at a time).
  const tgtIn = { stat: '', ranks: '', def: '', soak: '', sil: '' };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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
    // Starship and vehicle combat (Tables 7-5 and 7-6, p.243-244), for an
    // attack with a ship's weapon.
    ship: {
      a: [
        { c: 1, t: 'Add a boost die to the next allied Piloting, Gunnery, Computers or Mechanics check' },
        { c: 1, t: 'Notice a weak point: a flaw in an enemy\'s course, a soft spot on a speeder' },
        { c: 1, t: 'On a hit past armor: activate a weapon quality, or a Critical Hit for the weapon\'s Crit rating' },
        { c: 2, t: 'Perform a free maneuver (two-maneuver limit still applies)' },
        { c: 2, t: 'Add a setback die to the target\'s next Piloting or Gunnery check' },
        { c: 2, t: 'Add a boost die to any ally\'s next Piloting, Gunnery, Computers or Mechanics check, your own included' },
        { c: 3, t: 'Knock out a component (shields, engines, a weapon) for a while instead of dealing damage' },
        { c: 3, t: 'Ignore terrain or stellar hazards until the end of your next turn' },
        { c: 3, t: 'If piloting: a free Pilot Only maneuver, within the ship\'s limit' },
        { c: 3, t: 'Make the target veer off, breaking its Aim or Stay on Target' },
      ],
      tr: [
        { c: 1, t: 'On a hit: inflict a Critical Hit or activate any weapon quality, whatever its cost' },
        { c: 1, t: 'Upgrade the difficulty of the target\'s next Piloting or Gunnery check' },
        { c: 1, t: 'Upgrade any ally\'s next Piloting, Gunnery, Computers or Mechanics check' },
        { c: 1, t: 'Do something that turns the battle: a capital ship\'s shield generator, losing a pursuer' },
        { c: 2, t: 'Destroy a component (engines, hyperdrive, a weapon) instead of dealing damage' },
      ],
      h: [
        { c: 1, t: 'If piloting: the ship slows down by 1' },
        { c: 1, t: 'You lose the benefit of a prior maneuver (Evasive maneuvers, Aim)' },
        { c: 1, t: 'Your ship takes 1 system strain (repeatable)' },
        { c: 2, t: 'An opponent performs a free maneuver' },
        { c: 2, t: 'Add a boost die to the target\'s next Piloting or Gunnery check' },
        { c: 2, t: 'You or an ally suffer a setback die on the next action' },
        { c: 3, t: 'Your initiative slot drops to last' },
        { c: 3, t: 'You give the enemy an opening: checks against your ship are one step easier until your next turn' },
        { c: 3, t: 'Your weapon (or the ship\'s main one) is knocked out, as a Component Hit' },
      ],
      de: [
        { c: 1, t: 'Your weapon (or the ship\'s main one) is knocked out, as a Component Hit' },
        { c: 1, t: 'Upgrade the difficulty of an ally\'s next Gunnery, Piloting, Computers or Mechanics check' },
        { c: 1, t: 'A minor collision with an enemy at close range, or with the terrain; a major one on a failed check' },
      ],
    },
    generic: {
      a: [
        { c: 1, t: 'Recover 1 strain (repeatable)', fx: 'strain' },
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

  // A check's spends as pick-lists (app/calls.js pickHtml): the general
  // ones, with the skill's own first. "(repeatable)" ones take a count. fx
  // says what the app can do itself: 'strain' is strain recovered, per
  // pick (3 for Cool's Triumph).
  const TIP_FX = { 'Cool:tr': { fx: 'strain', per: 3 } };
  function spendLists(skill) {
    const lib = SPEND.generic, sk = SPEND.skills[skill] || {};
    const tip = k => {
      const v = sk[k];
      if (!v) return [];
      const m = /^(\d+):\s*(.*)$/.exec(v);
      return [Object.assign({ c: m ? +m[1] : 1, t: `${skill}: ${m ? m[2] : v}` }, TIP_FX[skill + ':' + k] || {})];
    };
    const mark = list => list.map(o => Object.assign({}, o, { rep: /\(repeatable\)/.test(o.t), t: o.t.replace(/\s*\(repeatable\)/, '') }));
    return { a: mark(tip('a').concat(lib.a)), tr: mark(tip('tr').concat(lib.tr)), h: mark(tip('h').concat(lib.h)), de: mark(tip('de').concat(lib.de)) };
  }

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
        <div class="dc-call" id="dc-call" hidden></div>
        <div class="dc-label" id="dc-label"></div>
        <div class="dc-gear-note" id="dc-gear-note" style="display:none"></div>
        <div class="dc-opts-host" id="dc-opts"></div>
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
    // The tray starts collapsed on every screen so it does not cover the sheet;
    // tapping a skill or weapon die (setPoolFromUpgrade -> flash) expands it.
    el.classList.add('min');
    setToggle(el.querySelector('[data-dc="toggle"]'), el.classList.contains('min'));
    renderPool();
  }

  // ── Talent options ────────────────────────────────────────────────────
  // What the ticked options add up to, by kind. Steps multiply a stepper's
  // per-step amount; options already in the seeded pool add nothing more.
  function fxSum(kind) {
    let n = 0;
    for (const op of opts) {
      const k = optOn[op.id] || 0;
      if (!k || op.included) continue;
      for (const [fk, a] of op.fx) if (fk === kind) n += a * k;
    }
    return n;
  }
  function fxHas(kind) {
    return opts.some(op => !op.included && optOn[op.id] && op.fx.some(f => f[0] === kind));
  }
  // The pool as it will be rolled: the player's dice reshaped by the ticks.
  // An upgrade with no ability die left adds one, the next upgrade turns it
  // yellow; a downgrade with no challenge die does nothing. Two Force talents
  // do not stack: each adds dice up to the Force rating, so the larger wins.
  function effPool() {
    const p = Object.assign({}, pool);
    p.boost += fxSum('boost');
    let force = 0;
    for (const op of opts) {
      if (!optOn[op.id] || op.included) continue;
      for (const [fk, a] of op.fx) if (fk === 'force') force = Math.max(force, a);
    }
    p.force += force;
    p.setback = Math.max(0, p.setback - fxSum('setback'));
    for (let i = fxSum('upgrade'); i > 0; i--) {
      if (p.ability > 0) { p.ability--; p.proficiency++; } else p.ability++;
    }
    for (let i = fxSum('downgrade'); i > 0 && p.challenge > 0; i--) { p.challenge--; p.difficulty++; }
    p.difficulty = Math.max(0, p.difficulty - fxSum('easier'));
    return p;
  }

  const FX_WORDS = {
    boost: n => `+${n} boost`, setback: n => `−${n} setback`, upgrade: n => `upgrade ${n}×`,
    downgrade: n => `downgrade difficulty ${n}×`, easier: n => `−${n} difficulty`,
    adv: n => `+${n} advantage`, success: n => `+${n} success${n === 1 ? '' : 'es'}`,
    force: n => `+${n} Force ${n === 1 ? 'die' : 'dice'}`, damage: n => `+${n} damage`,
    strain: () => 'damage as strain', nosoak: () => 'ignores soak',
  };
  function optsOpen() {
    try { return localStorage.getItem('sw_dc_opts') !== 'closed'; } catch (e) { return true; }
  }
  function renderOpts() {
    const host = document.getElementById('dc-opts');
    if (!host) return;
    if (!opts.length && !optInfo.length) { host.innerHTML = ''; return; }
    const on = opts.filter(op => optOn[op.id]).length;
    const rows = opts.map((op, i) => {
      const k = optOn[op.id] || 0;
      const name = op.generic
        ? `<span class="dc-opt-name">${esc(op.name)}</span>`
        : `<button type="button" class="dc-opt-name" data-tip-type="talent" data-tip-name="${esc(op.name)}" title="What ${esc(op.name)} does">${esc(op.name)}</button>`;
      const words = op.fx.map(([fk, a]) => (FX_WORDS[fk] || (() => fk))(a)).join(', ') + (op.max > 1 ? ' each' : '');
      const notes = [op.included ? 'Already in the pool' : '', op.when, op.cost].filter(Boolean)
        .map((t, j) => `<span class="dc-opt-${j === 0 && op.included ? 'in' : 'note'}">${esc(t)}</span>`).join('');
      const body = `<span class="dc-opt-body"><span class="dc-opt-main">${name}<span class="dc-opt-fx">${esc(words)}</span></span>${notes ? `<span class="dc-opt-notes">${notes}</span>` : ''}</span>`;
      if (op.max > 1) {
        return `<div class="dc-opt dc-opt-stepper${k ? ' on' : ''}">
          <span class="dc-opt-step"><button type="button" data-dc-opt="${i}" data-d="-1" aria-label="One less ${esc(op.name)}"${k ? '' : ' disabled'}>&minus;</button><b>${k}</b><button type="button" data-dc-opt="${i}" data-d="1" aria-label="One more ${esc(op.name)}"${k < op.max ? '' : ' disabled'}>+</button></span>
          ${body}</div>`;
      }
      return `<label class="dc-opt${k ? ' on' : ''}${op.included ? ' in' : ''}"><input type="checkbox" data-dc-opt="${i}"${k ? ' checked' : ''}${op.included ? ' disabled' : ''}>${body}</label>`;
    }).join('');
    const info = optInfo.length ? `<div class="dc-opt-info"><span class="dc-opt-info-lbl">Also yours, check whether they fit:</span>${optInfo.map(n =>
      `<button type="button" class="qual-chip" data-tip-type="talent" data-tip-name="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : '';
    host.innerHTML = `<details class="dc-opts"${optsOpen() ? ' open' : ''}>
      <summary><span class="fold-lbl">Talents for this check</span>${opts.length ? ` <span class="dc-opts-count">${on} of ${opts.length} on</span>` : ''}</summary>
      ${rows ? `<div class="dc-opt-list">${rows}</div>` : ''}${info}</details>`;
  }
  // A tick or a step changed: reshape the pool, and the damage if it is up.
  function setOpt(i, count) {
    const op = opts[i];
    if (!op || op.included) return;
    optOn[op.id] = Math.max(0, Math.min(op.max, count));
    renderPool();
    renderOpts();
    renderDamage();
  }
  function setOptions(o, h) {
    opts = o && Array.isArray(o.opts) ? o.opts.slice() : [];
    optInfo = o && Array.isArray(o.info) ? o.info : [];
    hit = h || null;
    if (hit && hit.stunSet) {
      opts.push({ id: 'Stun setting', name: 'Stun setting', generic: true, fx: [['strain', 0]], max: 1,
        when: 'Short range at most; the hit deals strain' });
    }
    optOn = {};
    for (const op of opts) optOn[op.id] = op.included || op.auto ? op.max : 0;
    renderPool();
    renderOpts();
  }

  // ── Damage ────────────────────────────────────────────────────────────
  // A hit deals the weapon's damage plus one per net success (a Triumph
  // counts as one), plus what the ticked talents add to that hit. Soak, or a
  // vehicle's armor, comes off it; Pierce ignores soak point for point, and
  // Breach ignores a point of armor, or ten of soak, per rank.
  // The sums, kept apart from the page so they can be checked on their own.
  // h: the weapon's profile; s: net successes; ticked: [{name, fx, k}];
  // soak: the target's soak or armor, or null when not given.
  function hitDamage(h, s, ticked, soak) {
    if (!h || s <= 0) return null;
    let total = h.base + s;
    const parts = (h.parts || []).filter(p => p[1]).map(p => [p[0], p[1]]);
    parts.push([`net success${s === 1 ? '' : 'es'}`, s]);
    let asStrain = false, ignore = false;
    for (const op of ticked) {
      for (const [fk, a] of op.fx) {
        if (fk === 'damage' && a) { total += a * op.k; parts.push([op.name, a * op.k]); }
        if (fk === 'strain') asStrain = true;
        if (fk === 'nosoak') ignore = true;
      }
    }
    const strain = !h.vehicle && (!!h.stun || asStrain);
    const unit = h.vehicle ? (h.ion ? 'system strain' : 'hull trauma') : strain ? 'strain' : 'wounds';
    const off = h.vehicle ? (h.breach || 0) + Math.floor((h.pierce || 0) / 10) : (h.pierce || 0) + 10 * (h.breach || 0);
    const out = { total, parts, strain, unit, off: ignore ? 0 : off, ignore, dealt: null, next: h.base + s };
    if (soak != null) out.dealt = Math.max(0, total - (ignore ? 0 : Math.max(0, soak - off)));
    return out;
  }
  // ── Weapon qualities after the roll ───────────────────────────────────
  // What a player can pay for once an attack is rolled, in our own words
  // from the EotE Core Rulebook's item qualities (p.160-164). Most cost 2
  // Advantage; a Triumph pays for any one of them. The ones that only shape
  // the damage (Pierce, Breach, Stun Damage, Ion) are in the sums above.
  // hit(n, h, s, next) on a hit, miss(n) on a miss: {c: Advantage, more?, t}.
  // after(n): a reminder for the next shot, hit or miss.
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const DIFF_WORD = ['Simple', 'Easy', 'Average', 'Hard', 'Daunting', 'Formidable'];
  const QUAL = {
    AUTOFIRE: { name: 'Auto-fire', hit: (n, h, s, next) => ({ c: 2,
      t: `Another hit for ${next} damage. Buy it as often as you can pay; extra hits can go to other targets you named before rolling.` }) },
    LINKED: { name: 'Linked', hit: (n, h, s, next) => ({ c: 2, t: `Another hit on the same target for ${next} damage, up to ${n} more.` }) },
    BLAST: { name: 'Blast',
      hit: (n, h, s) => ({ c: 2, t: `Everyone engaged with the target takes ${n + s} damage.` }),
      miss: n => ({ c: 3, t: `The target and everyone engaged with it take ${n} damage.` }) },
    BURN: { name: 'Burn', hit: (n, h) => ({ c: 2,
      t: `The target takes ${h.base} damage again at the start of each of its turns for ${plural(n, 'round')}. It can put the fire out with an Average Coordination check as its action (Easy on soft ground), or by diving into water.` }) },
    CONCUSSIVE: { name: 'Concussive', hit: n => ({ c: 2, t: `The target is staggered for ${plural(n, 'round')}: it can't take actions.` }) },
    DISORIENT: { name: 'Disorient', hit: n => ({ c: 2, t: `The target is disoriented for ${plural(n, 'round')}: a Setback die on each of its checks.` }) },
    ENSNARE: { name: 'Ensnare', hit: n => ({ c: 2,
      t: `The target is immobilized for ${plural(n, 'round')}: no maneuvers. It can try a Hard Athletics check as its action to break free.` }) },
    GUIDED: { name: 'Guided', miss: n => ({ c: 3,
      t: `At the end of the round it attacks again with ${n} Ability dice; the difficulty comes from comparing silhouette 0 with the target's. That roll can pay to keep tracking.` }) },
    KNOCKDOWN: { name: 'Knockdown', hit: () => ({ c: 2, more: '+1 per silhouette above 1', t: 'The target falls prone.' }) },
    STUN: { name: 'Stun', hit: n => ({ c: 2, t: `The target suffers ${n} strain.` }) },
    STUNDROID: { name: 'Stun (droids only)', hit: n => ({ c: 2, t: `A droid target suffers ${n} strain.` }) },
    SUNDER: { name: 'Sunder', hit: () => ({ c: 1,
      t: 'An item the target is holding gets one step worse: minor, moderate, major damage, then destroyed. You can pay again on the same item.' }) },
    TRACTOR: { name: 'Tractor', hit: n => ({ c: 0, t: `Held: it can't move unless its pilot passes a ${DIFF_WORD[Math.min(n, 5)]} Piloting check.` }) },
    LIMITEDAMMO: { name: 'Limited Ammo', after: n => `Limited Ammo ${n}: ${n === 1 ? 'one shot' : `${n} shots`}, then a maneuver to reload.` },
    SLOWFIRING: { name: 'Slow-Firing', after: n => `Slow-Firing ${n}: wait ${plural(n, 'round')} before it fires again.` },
  };
  // The weapon's qualities this roll can buy. roll: {s, a, tr} (net).
  function hitQualities(h, roll) {
    const rows = [], after = [];
    if (!h) return { rows, after };
    const s = roll.s, next = h.base + Math.max(0, s);
    for (const [key, n] of h.quals || []) {
      const r = QUAL[key];
      if (!r) continue;
      if (r.after) { after.push(r.after(n || 1)); continue; }
      const f = s > 0 ? r.hit : r.miss;
      if (!f) continue;
      const o = f(n || 1, h, s, next);
      rows.push({ key, name: r.name + (n ? ` ${n}` : ''), c: o.c, more: o.more || '', t: o.t });
    }
    return { rows, after };
  }
  // What adds to the d100 of a Critical Injury (Hit, on a ship) from this
  // attack: Vicious and Lethal Blows, +10 for each one the target already
  // has, and +10 for each extra time this hit bought it (EotE Core p.217).
  // ex: {crits, times, droid}.
  function critPlan(h, ex) {
    const plus = [];
    for (const [key, n] of h.quals || []) {
      if (key === 'VICIOUS') plus.push([`Vicious ${n}`, 10 * n]);
      if (key === 'VICIOUSDROID' && ex.droid) plus.push([`Vicious ${n}, droid`, 10 * n]);
    }
    for (const p of h.critPlus || []) plus.push(p);
    if (ex.crits > 0) plus.push([`${ex.crits} already on them`, 10 * ex.crits]);
    if (ex.times > 1) plus.push([`bought ${ex.times} times`, 10 * (ex.times - 1)]);
    return { cost: h.crit, plus, add: plus.reduce((a, p) => a + p[1], 0) };
  }
  function critTable() {
    const SW = (typeof window !== 'undefined' && window.SW) || {};
    return (hit && hit.vehicle ? SW.criticalHits : SW.criticalInjuries) || [];
  }
  const critRow = n => critTable().find(r => n >= r.min && n <= r.max) || null;

  // The shown attack's damage against the soak typed so far.
  function curDamage() {
    const ticked = opts.filter(op => optOn[op.id]).map(op => ({ name: op.name, fx: op.fx, k: optOn[op.id] }));
    const typed = soakIn[soakKey()];
    const soak = typed === '' ? null : Math.max(0, Math.floor(+typed) || 0);
    return { d: hitDamage(hit, lastNet.s, ticked, soak), soak };
  }
  // What the roll's Advantage and Triumph can buy from the weapon.
  function qualsHtml() {
    const { rows, after } = hitQualities(hit, lastNet);
    if (!rows.length && !after.length) return '';
    const a = Math.max(0, lastNet.a), tr = lastNet.tr;
    const li = rows.map(r => {
      const can = r.c <= a || tr > 0;
      return `<li class="${can ? '' : 'off'}"><i class="dc-tip-cost">${r.c || '&#10003;'}</i><span><b>${esc(r.name)}</b>${r.more ? ` <em>(${esc(r.more)})</em>` : ''}: ${esc(r.t)}</span></li>`;
    }).join('');
    const pay = [a ? `${a} Advantage` : '', tr ? plural(tr, 'Triumph') : ''].filter(Boolean).join(' and ');
    return `<div class="dc-q">
      ${rows.length ? `<div class="dc-q-h">${lastNet.s > 0 ? 'Weapon qualities' : 'Even on a miss'} <span>${pay ? `${pay} to spend` : 'Nothing to spend'}</span></div>
      <ul class="dc-tip-list dc-q-list">${li}</ul>
      <div class="dc-tip-note">The number is the Advantage it costs${rows.some(r => !r.c) ? ' (&#10003;: free on a hit)' : ''}. A Triumph pays for any one. Each is bought once per attack unless it says otherwise.</div>` : ''}
      ${after.length ? `<ul class="dc-q-after">${after.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    </div>`;
  }
  // The Critical Injury box: its cost, whether this hit can buy it, and a d100.
  function critOutHtml() {
    const ship = hit.vehicle, what = ship ? 'Critical Hit' : 'Critical Injury';
    const { d } = curDamage();
    const crits = Math.max(0, Math.floor(+critIn[soakKey()]) || 0);
    const P = critPlan(hit, { crits, times: critTimes, droid: critDroid });
    const a = Math.max(0, lastNet.a), tr = lastNet.tr;
    const afford = Math.floor(a / P.cost) + tr;
    const blocked = d && d.dealt === 0;
    const why = blocked ? `<div class="dc-crit-why no">Not from this hit: it didn't get past ${ship ? 'armor' : 'soak'}.</div>`
      : d && d.dealt == null ? `<div class="dc-crit-why">Only if the hit gets past ${ship ? 'armor' : 'soak'}.</div>` : '';
    const sum = P.plus.length ? ` + ${P.add} <span>(${P.plus.map(p => `${esc(p[0])} +${p[1]}`).join(', ')})</span>` : '';
    let res = '';
    if (critRes) {
      const r = critRow(critRes.total);
      const sev = r ? (ship && !r.sev ? 'nothing to repair' : `${DIFF_WORD[r.sev] || 'Daunting'} to ${ship ? 'repair' : 'heal'}`) : '';
      res = `<div class="dc-crit-res"><div class="dc-crit-n">${critRes.d100}${critRes.add ? ` + ${critRes.add} = <b>${critRes.total}</b>` : ''}</div>
        ${r ? `<div><b>${esc(r.name)}</b> <span class="dc-crit-sev">${esc(sev)}</span></div><div>${esc(r.effect)}</div>
          <div class="dc-crit-sev">The table speaks to the one hurt: "you" is your target.</div>` : `<div>No result on the table for ${critRes.total}.</div>`}</div>`;
    }
    return `${why}
      <div class="dc-crit-row">
        <span class="dc-crit-times">Bought <button type="button" class="dc-stepb" data-dc-crit="less" aria-label="Fewer"${critTimes <= 1 ? ' disabled' : ''}>&minus;</button>
          <b>${critTimes}</b> <button type="button" class="dc-stepb" data-dc-crit="more" aria-label="More">+</button></span>
        <button type="button" class="dc-btn dc-crit-roll" data-dc-crit="roll"${blocked ? ' disabled' : ''}>Roll d100${sum ? ` +${P.add}` : ''}</button>
      </div>
      <div class="dc-crit-sum">d100${sum}${critTimes > afford ? ` <em class="no">(${afford ? `this roll pays for ${afford}` : 'this roll can\'t pay for it'})</em>` : ''}</div>
      ${res}`;
  }
  function renderCrit() {
    const el = document.getElementById('dc-dmg');
    const box = el && el.querySelector('.dc-crit');
    if (!box) return;
    box.hidden = !(lastNet && lastNet.s > 0 && hit.crit);
    const out = box.querySelector('.dc-crit-out');
    if (out && !box.hidden) out.innerHTML = critOutHtml();
  }
  function critAct(what) {
    if (what === 'more') critTimes = Math.min(9, critTimes + 1);
    if (what === 'less') critTimes = Math.max(1, critTimes - 1);
    if (what === 'roll') {
      const crits = Math.max(0, Math.floor(+critIn[soakKey()]) || 0);
      const add = critPlan(hit, { crits, times: critTimes, droid: critDroid }).add;
      const d100 = 1 + Math.floor(Math.random() * 100);
      critRes = { d100, add, total: d100 + add };
    }
    renderCrit();
  }

  function damageHtml() {
    const s = lastNet.s;
    if (s <= 0) return '<div class="dc-dmg-miss">Miss: no damage</div>';
    const { d, soak } = curDamage();
    const parts = d.parts.map(([l, n]) => /^net success/.test(l) ? `${n} ${l}` : `${esc(l)} ${n}`);
    let dealt = '';
    if (d.dealt != null) {
      const why = d.off && soak ? ` <span>(${[hit.pierce ? `Pierce ${hit.pierce}` : '', hit.breach ? `Breach ${hit.breach}` : ''].filter(Boolean).join(', ')} ignores ${Math.min(d.off, soak)} of it)</span>` : '';
      dealt = `<div class="dc-dmg-dealt">${d.dealt ? `<b>${d.dealt}</b> ${d.unit}` : `All ${hit.vehicle ? 'stopped by armor' : 'soaked'}: no ${d.unit}`}${why}</div>`;
    }
    // Auto-fire, Linked and Blast are in the weapon qualities list below.
    const extra = [];
    if (d.strain) extra.push('Dealt as strain: soak still applies');
    if (d.ignore) extra.push('Soak does not reduce it');
    return `<div class="dc-dmg-main"><span class="dc-dmg-n">${d.total}</span><span class="dc-dmg-lbl">damage</span></div>
      <div class="dc-dmg-parts">${parts.join(' + ')}</div>${dealt}
      ${extra.length ? `<ul class="dc-dmg-extra">${extra.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`;
  }
  function renderDamage() {
    const el = document.getElementById('dc-dmg');
    if (!el || !hit || !lastNet) return;
    if (!el.querySelector('[data-dc-soak]')) {
      el.innerHTML = `<div class="dc-dmg-out"></div>
        <label class="dc-soak">${hit.vehicle ? 'Target armor' : 'Target soak'}
          <input type="number" min="0" max="99" inputmode="numeric" data-dc-soak value="${esc(soakIn[soakKey()])}" placeholder="?"></label>
        <div class="dc-q-out"></div>
        <div class="dc-crit" hidden>
          <div class="dc-q-h">${hit.vehicle ? 'Critical Hit' : 'Critical Injury'} <span>Crit ${hit.crit}: ${hit.crit} Advantage or a Triumph</span></div>
          <div class="dc-crit-in">
            <label class="dc-soak">${hit.vehicle ? 'Crit Hits the ship has' : 'Crits they already have'}
              <input type="number" min="0" max="20" inputmode="numeric" data-dc-crits value="${esc(critIn[soakKey()])}" placeholder="0"></label>
            ${(hit.quals || []).some(q => q[0] === 'VICIOUSDROID') ? `<label class="dc-crit-droid"><input type="checkbox" data-dc-droid${critDroid ? ' checked' : ''}> Target is a droid</label>` : ''}
          </div>
          <div class="dc-crit-out"></div>
        </div>`;
    }
    const out = el.querySelector('.dc-dmg-out'), lbl = el.querySelector('.dc-soak'), q = el.querySelector('.dc-q-out');
    if (out) out.innerHTML = damageHtml();
    if (lbl) lbl.hidden = lastNet.s <= 0;
    if (q) q.innerHTML = qualsHtml();
    renderCrit();
  }

  function renderPool() {
    const el = document.getElementById('dc-pool');
    if (!el) return;
    const eff = effPool();
    const total = ORDER.reduce((a, d) => a + eff[d], 0);
    let h = ORDER.map(d => `
      <div class="dc-step">
        <div class="dc-chip${eff[d] !== pool[d] ? ' dc-chip-mod' : ''}" data-dc-die="${d}" data-add="1" title="Add ${DICE[d].label} (tap the minus to remove one)${eff[d] !== pool[d] ? `. Talents make it ${eff[d]} instead of ${pool[d]}` : ''}">
          <svg class="dc-shape" viewBox="0 0 124 124" aria-hidden="true" focusable="false">${DIE_SHAPE[d]}</svg>
          <span class="dc-cnt">${eff[d]}</span>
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
    if (gn) { gn.textContent = gearNote ? (noteLabel || 'From gear') + ': ' + gearNote : ''; gn.style.display = gearNote ? '' : 'none'; }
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
    const pool = effPool();
    let S = new Map([[fxSum('success'), 1]]), A = new Map([[autoAdv + fxSum('adv'), 1]]);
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
    const eff = effPool();
    const open = o.n && !eff.difficulty && !eff.challenge && ctxType !== 'recover' && ctxType !== 'init';
    el.className = 'dc-odds';
    el.innerHTML = `
      <div class="dc-odds-main"><b>${pct(main)}</b> ${o.n ? 'chance of success' : 'chance of a Force point'}${open ? ' <span class="dc-odds-open">before any difficulty</span>' : ''}</div>
      <div class="dc-odds-bar" role="img" aria-label="${Math.round(main * 100)} percent"><i style="width:${(main * 100).toFixed(1)}%"></i></div>
      <div class="dc-odds-foot">${subs.length ? `<span class="dc-odds-sub">${subs.join(' &middot; ')}</span>` : '<span></span>'}
        <button type="button" class="dc-odds-btn" data-dc="odds" title="Hide the odds">Never tell me the odds</button></div>`;
  }

  // ── A check the GM called for ──
  // The tray holds one at a time: it says what was called and, once the
  // dice are rolled, offers to send the roll to the GM. Seeding another
  // check, or "Later", sets it aside; it waits under "Pending call".
  function renderCall() {
    const el = document.getElementById('dc-call');
    if (!el) return;
    if (call) {
      el.hidden = false;
      el.className = 'dc-call';
      el.innerHTML = `<div class="dc-call-h"><span class="dc-call-tag">The GM calls for</span> <b>${esc(call.title)}</b>
          <button type="button" class="dc-call-later" data-dc="call-later" title="Set this check aside: it waits under Pending call">Later</button></div>
        ${call.text ? `<div class="dc-call-text">${esc(call.text)}</div>` : ''}
        ${pendingN > 0 ? `<div class="dc-call-more">${pendingN === 1 ? 'One more call waits' : pendingN + ' more calls wait'} after this one.</div>` : ''}`;
    } else if (pendingN > 0) {
      el.hidden = false;
      el.className = 'dc-call dc-call-wait';
      el.innerHTML = `<button type="button" class="dc-btn dc-call-open" data-dc="call-open">Pending call${pendingN === 1 ? '' : 's'} from the GM: ${pendingN}</button>`;
    } else { el.hidden = true; el.innerHTML = ''; }
  }
  function leaveCall() {
    const was = call;
    call = null; callRoll = null;
    renderCall();
    const b = document.querySelector('.dc-call-send');
    if (b) b.remove();
    if (was && was.onLeave) was.onLeave();
  }
  // info: {id, title, text, send, onLeave}. Call it after seeding the pool.
  function holdCall(info) {
    call = info || null; callRoll = null;
    renderCall();
    flash();
  }
  function setPending(n, open) {
    pendingN = Math.max(0, n | 0);
    onPending = typeof open === 'function' ? open : null;
    renderCall();
  }
  const heldCall = () => (call ? call.id : '');
  // The GM took the call back (or it was answered on another device).
  function dropCall(id) { if (call && call.id === id) leaveCall(); }
  const pk = () => (typeof Calls !== 'undefined' ? Calls : null);
  function spendBoxHtml() {
    const C = pk();
    if (!C || !callLists) return '';
    return C.pickHtml('tray', 'a', 'Spend your Advantage', callLists.a, callBudget.a, callPick.a)
      + C.pickHtml('tray', 'tr', 'Spend your Triumph', callLists.tr, callBudget.tr, callPick.tr);
  }
  function paintSpend() {
    const el = document.getElementById('dc-cspend');
    if (el) el.innerHTML = spendBoxHtml();
  }
  function sendCall(btn) {
    if (!call || !callRoll || btn.disabled) return;
    const was = call, out = callRoll, C = pk();
    const spend = C && callLists ? C.pickWords('Advantage', callLists.a, callPick.a).concat(C.pickWords('Triumph', callLists.tr, callPick.tr)) : [];
    const strain = C && callLists ? C.pickStrain(callLists.a, callPick.a) + C.pickStrain(callLists.tr, callPick.tr) : 0;
    btn.disabled = true;
    btn.textContent = 'Sending…';
    Promise.resolve().then(() => was.send(out, spend)).then(() => {
      btn.textContent = 'Sent to the GM';
      // The picks are fixed now; what the app can do, it does.
      const box = document.getElementById('dc-cspend');
      if (box) box.innerHTML = spend.length ? `<div class="pk-done">${spend.map(esc).join('<br>')}</div>` : '';
      if (strain > 0) document.dispatchEvent(new CustomEvent('sw:dice-apply', { detail: { kind: 'strain', n: strain } }));
      if (call === was) { call = null; callRoll = null; renderCall(); }
      if (was.onLeave) was.onLeave();
    }, err => {
      btn.disabled = false;
      btn.textContent = 'Send to the GM';
      const why = btn.parentNode && btn.parentNode.querySelector('.dc-call-err');
      if (why) why.textContent = (err && err.message) || 'That did not go through. Try again.';
    });
  }

  function setPoolFromUpgrade(label, ability, prof, difficulty, context, skill, boost, force, adv, note) {
    // Another check takes the tray: a call it held waits for later.
    if (call) leaveCall();
    autoAdv = Math.max(0, adv | 0);
    gearNote = note || '';
    // What the note is headed with: a button may say (a scene's check says
    // what success buys); otherwise it comes from gear.
    noteLabel = nextNoteLabel; nextNoteLabel = '';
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
    // A new check starts with no talent options until its button hands some over.
    opts = []; optInfo = []; optOn = {}; hit = null; lastNet = null;
    fp = null; fpKey = '';
    renderOpts();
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
    opts = []; optInfo = []; optOn = {}; hit = null; lastNet = null;
    fp = null; fpKey = '';
    renderOpts();
    renderPool();
    const r = document.getElementById('dc-results');
    if (r) r.classList.remove('show');
  }

  function flash() {
    const c = document.getElementById('dc-console');
    if (!c) return;
    c.classList.remove('min');
    // The tray has a place of its own only on the HUD and Crafting tabs.
    // Anything that fills it anywhere else (a companion's attack, a ship's
    // weapon or station, a mod check on the Gear tab, an enemy's initiative)
    // shows it on that tab, until the tab is left (app/wizard.js clears
    // body.dc-anywhere).
    if (typeof getComputedStyle === 'function' && getComputedStyle(c).display === 'none') document.body.classList.add('dc-anywhere');
    // Keep the collapse toggle's glyph in sync now that the tray is expanded.
    setToggle(c.querySelector('[data-dc="toggle"]'), false);
    c.classList.add('dc-flash');
    setTimeout(() => c.classList.remove('dc-flash'), 350);
  }

  function roll() {
    const pool = effPool();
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
    // Automatic results, from gear and ticked talents, join the tally before cancelling.
    tally.a += autoAdv + fxSum('adv');
    tally.s += fxSum('success');
    if (typeof Sound !== 'undefined') {
      Sound.play('dice', { n: total });
      // An attack: the weapon sounds as the last die lands.
      if (ctxType === 'combat' && ctxSfx) {
        const land = Math.min(Math.max(total - 1, 0), MAX_STAGGERED) * DIE_STAGGER_MS + DIE_TUMBLE_MS;
        const hit = tally.s + tally.tr - tally.f - tally.de > 0;
        Sound.play('weapon', { kind: ctxSfx, delay: Math.max(0, land / 1000 - 0.05), hit });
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
  function craftTipsHtml(t, netA, netS) {
    // Engine is a top-level const, not a window property, so probe it by name.
    const found = typeof Engine !== 'undefined' && Engine.craftTemplate
      ? (Engine.craftTemplate(ctxCraft) || (Engine.craftDirective && Engine.craftDirective(ctxCraft))) : null;
    if (!found) return '';
    const programming = found.template.key.slice(0, 4) === 'DIR_';
    // A failed check builds nothing, so there is nothing to improve or flaw.
    if (netS <= 0) {
      return `<div class="dc-tips"><div class="dc-tip-note">${programming ? 'Programming' : 'Building'}: ${found.template.name}</div>
        <div class="dc-tip-sec"><ul class="dc-tip-list"><li>${programming
          ? 'The check failed. Only the time is lost: the shell is unharmed and you can try again.'
          : 'The check failed. Nothing is built and the materials are lost.'}
          Record it with <b>It failed</b> on the Crafting tab.</li></ul></div></div>`;
    }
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
      <div class="dc-tip-note">${programming ? 'Programming' : 'Building'}: ${found.template.name}</div>
      ${imp}${flaw}
      <div class="dc-tip-note">Each success past the first cuts 2 hours off the job, to a minimum of 1. Record what you take with <b>It worked</b> on the Crafting tab.</div>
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

  // ── Force power spend panel ─────────────────────────────────────────────
  // A power's own Roll button hands its key over (data-dice-fp); when the dice
  // land, the panel lists the basic power and each owned upgrade with its
  // cost, the player picks what to use, and it adds up what that costs and
  // what it does. Apply hands the price to the sheet (sw:force-apply).
  function setForceProvider(fn) { fpProvider = typeof fn === 'function' ? fn : null; }
  // hadDiff: the roll already had difficulty or challenge dice in it, so the
  // target's dice are counted and aren't rolled again.
  function fpStart(t, netS, mixed, hadDiff) {
    fp = null;
    if (ctxType !== 'force' || !fpKey || !fpProvider || typeof ForcePlan === 'undefined') return;
    const plan = fpProvider(fpKey);
    if (!plan) return;
    const roll = { lt: t.lt || 0, dk: t.dk || 0 };
    fp = { plan, roll, picks: fpFirstPicks(plan, roll), dark: 0, netS, mixed, hadDiff: !!hadDiff, paid: false, vsRoll: null };
  }
  // The basic power starts picked when the light pips pay for it.
  const fpFirstPicks = (plan, roll) => ({ base: ForcePlan.canAdd(plan, roll, {}, 0, plan.base) ? 1 : 0 });
  const fpSym = s => (typeof Reference !== 'undefined' && Reference.symbols) ? Reference.symbols(esc(s)) : esc(s);
  // The same for markup already built here (escaped where it needs to be).
  const fpSymHtml = h => (typeof Reference !== 'undefined' && Reference.symbols) ? Reference.symbols(h) : h;
  function fpCostChips(r) {
    const c = [];
    if (r.fp) c.push(`<i class="fps-chip">${r.fp} FP</i>`);
    if (r.commit) c.push(`<i class="fps-chip commit">commit ${r.commitVar ? '1+' : r.commit}</i>`);
    if (r.strain) c.push(`<i class="fps-chip strain">${r.strain} strain</i>`);
    if (r.check) c.push(`<i class="fps-chip check">${esc(r.check.skills.join(' / '))}${r.check.opposed ? ' opposed' : ''} check</i>`);
    return c.join('');
  }
  // Why a part can't be used (more), for the control's tooltip.
  function fpWhy(r, p) {
    const needBase = r.id !== 'base' && !p.base.passive && !(fp.picks.base | 0);
    return needBase ? 'Use the basic power first' : r.once && (fp.picks[r.id] | 0) ? 'Once per check'
      : r.commit && !r.fp ? 'Not enough free Force dice to commit'
      : r.fp ? 'Not enough Force points left' : 'Once per check';
  }
  // A part whose only price is a fixed number of committed dice (Duration,
  // mostly) is a tick box: commit them or don't.
  const fpIsTick = r => !!r.commit && !r.fp && !r.commitVar;
  function fpTickHtml(r, p, withName) {
    const on = (fp.picks[r.id] | 0) > 0;
    const ok = !fp.paid && (on ? ForcePlan.canDrop(p, fp.picks, r) : ForcePlan.canAdd(p, fp.roll, fp.picks, fp.dark, r));
    const dice = `${r.commit} Force ${r.commit === 1 ? 'die' : 'dice'}`;
    return `<label class="fps-tick${on ? ' on' : ''}${ok ? '' : ' off'}"${ok || on ? '' : ` title="${fpWhy(r, p)}"`}>
        <input type="checkbox" data-dc-fp="tick" data-id="${r.id}"${on ? ' checked' : ''}${ok ? '' : ' disabled'}>
        <span>Commit ${dice}${withName ? ` <i>(${esc(r.name)})</i>` : ''}</span></label>`;
  }
  function fpRowHtml(r, p) {
    const k = fp.picks[r.id] | 0;
    const more = !fp.paid && ForcePlan.canAdd(p, fp.roll, fp.picks, fp.dark, r);
    const less = !fp.paid && ForcePlan.canDrop(p, fp.picks, r);
    const ctl = fpIsTick(r) ? fpTickHtml(r, p, false) : `<div class="fps-ctl">
          <button type="button" class="dc-mini" data-dc-fp="step" data-id="${r.id}" data-d="-1" aria-label="Use ${esc(r.name)} less"${less ? '' : ' disabled'}>&minus;</button>
          <b>${k}</b>
          <button type="button" class="dc-mini" data-dc-fp="step" data-id="${r.id}" data-d="1" aria-label="Use ${esc(r.name)} more"${more ? '' : ` disabled title="${fpWhy(r, p)}"`}>+</button>
        </div>`;
    return `<div class="fps-row${k ? ' on' : ''}${fpIsTick(r) ? ' tick' : ''}">
        ${ctl}
        <div class="fps-txt"><span class="fps-name">${esc(r.name)}${r.n > 1 ? ` <b>&times;${r.n}</b>` : ''}${fpCostChips(r)}</span>
          <span class="fps-words">${fpSym(ForcePlan.words(r, p))}</span></div>
      </div>`;
  }
  function fpPanelHtml() {
    const p = fp.plan, T = ForcePlan.tally(p, fp.roll, fp.picks, fp.dark);
    const active = [p.base, ...p.rows].filter(r => !r.passive);
    const always = [p.base, ...p.rows].filter(r => r.passive);
    const out = [];
    out.push(`<div class="dc-tip-h fps-head">Spend on ${esc(p.name)}
      <span class="fps-budget${T.over ? ' over' : ''}"><b>${T.left}</b> of ${T.points} Force point${T.points === 1 ? '' : 's'} left</span></div>`);
    if (fp.mixed) {
      const ok = fp.netS > 0;
      out.push(`<div class="fps-check ${ok ? 'ok' : 'no'}">${ok ? 'The check succeeded' : 'The check failed'}: anything that needs it ${ok ? 'works' : 'does not happen'}. Force points are still yours to spend on the rest.</div>`);
    }
    if (fp.roll.dk) {
      out.push(`<div class="fps-dark">
        <span class="fps-dark-l">Dark side pips used</span>
        <span class="fps-ctl"><button type="button" class="dc-mini" data-dc-fp="dark" data-d="-1" aria-label="Use fewer dark side pips"${!fp.paid && ForcePlan.canDropDark(p, fp.roll, fp.picks, fp.dark) ? '' : ' disabled'}>&minus;</button>
          <b>${fp.dark}</b> of ${fp.roll.dk}
          <button type="button" class="dc-mini" data-dc-fp="dark" data-d="1" aria-label="Use more dark side pips"${!fp.paid && fp.dark < fp.roll.dk ? '' : ' disabled'}>+</button></span>
        <span class="fps-dark-note">${fp.dark
          ? `Costs a light Destiny Point flipped to dark, ${fp.dark} strain${p.fad ? ` and ${fp.dark} Conflict` : ''}.`
          : `Each one used is another Force point, at a price: a Destiny Point flipped to dark, 1 strain${p.fad ? ' and 1 Conflict' : ''} per pip.`}</span>
      </div>`);
    }
    out.push(`<div class="fps-rows">${active.map(r => fpRowHtml(r, p)).join('')}</div>`);
    if (always.length) {
      out.push(`<details class="fps-always"><summary><span class="fold-lbl">Always on (${always.length})</span></summary><ul>${always.map(r =>
        `<li><b>${esc(r.name)}</b> ${fpSym(ForcePlan.words(r, p))}</li>`).join('')}</ul></details>`);
    }
    return out.join('');
  }
  // The price of the picks, in words: what Commit will do to the sheet.
  function fpPrice(T) {
    const price = [];
    if (T.flip) price.push('a light Destiny Point flips to dark');
    if (T.strain) price.push(`you suffer ${T.strain} strain`);
    if (T.conflict) price.push(`you gain ${T.conflict} Conflict`);
    if (T.commit) price.push(`${T.commit} Force ${T.commit === 1 ? 'die stays' : 'dice stay'} committed`);
    return price;
  }
  // Beside the dice: what the power does with the picks as they stand, and
  // a tick box for each part that commits dice, and the Apply button that
  // settles it all (green until pressed, then grey).
  function fpFxHtml() {
    const p = fp.plan;
    const E = ForcePlan.effects(p, fp.roll, fp.picks, fp.dark, fp.mixed ? fp.netS > 0 : undefined);
    const T = E.T;
    // The plain numbers each part comes to, under its wording.
    const sumHtml = l => l.sum && l.sum.length && !l.fails
      ? `<span class="fpx-sum">${l.sum.map(g => `<span class="fpx-sum-g">${g.sec ? `<b>${esc(g.sec)}${l.times ? ` &times;${l.times}` : ''}:</b> ` : ''}${esc(g.items.join(', '))}</span>`).join('')}</span>` : '';
    const lines = E.lines.map(l => `<li class="${l.fails ? 'fails' : ''}"><b>${esc(l.name)}${l.times ? ` &times;${l.times}` : ''}</b>
        ${fpSym(l.text)}${l.fails ? ' <em>Does not happen: the check failed.</em>' : ''}${sumHtml(l)}</li>`);
    if (T.rangeTo) lines.push(`<li class="reach"><b>Reach</b> ${T.rangeTo === T.rangeFrom ? `${esc(T.rangeTo)} range` : `${esc(T.rangeFrom)} &rarr; ${esc(T.rangeTo)} range`}</li>`);
    const price = fpPrice(T);
    const warn = [];
    if (T.over) warn.push(`That needs ${T.spent - T.points} more Force point${T.spent - T.points === 1 ? '' : 's'}.`);
    if (T.overCommit) warn.push(`Only ${p.free} Force ${p.free === 1 ? 'die is' : 'dice are'} free to commit.`);
    const blocked = T.over || T.overCommit;
    const label = fp.paid ? 'Applied &#10003;' : 'Apply';
    const ticks = [p.base, ...p.rows].filter(fpIsTick);
    // A power with a choice (Heal or Harm): each use is one or the other.
    const sides = p.sides && p.sides.length ? `<div class="fpx-sides" role="group" aria-label="Use ${esc(p.name)} as">
        ${p.sides.map(s => `<button type="button" class="fpx-side${s === p.side ? ' on' : ''}" data-dc-fp="side" data-side="${esc(s)}"
          aria-pressed="${s === p.side}"${fp.paid ? ' disabled' : ''}>${esc(s)}</button>`).join('')}
        <span class="fpx-sides-note">One or the other each time</span></div>` : '';
    // What the target needs to resist it, scaled by what is picked.
    const res = ForcePlan.resist(p, fp.roll, fp.picks, fp.dark);
    return `<div class="fpx-h">${esc(p.name)}: effect</div>
      ${sides}
      ${lines.length ? `<ul class="fpx-list">${lines.join('')}</ul>` : '<div class="fpx-none">Nothing used: the power does nothing this time.</div>'}
      ${res.length ? `<div class="fpx-res"><div class="fpx-res-h">Target</div><ul>${res.map(r => `<li>${fpSym(r)}</li>`).join('')}</ul>${fpVsHtml(p)}</div>` : ''}
      ${ticks.length ? `<div class="fpx-ticks">${ticks.map(r => fpTickHtml(r, p, true)).join('')}</div>` : ''}
      ${price.length ? `<div class="fpx-price"><b>Cost:</b> ${price.join(', ')}.</div>` : ''}
      ${warn.map(w => `<div class="fps-warn">${w}</div>`).join('')}
      <button type="button" class="fpx-apply${fp.paid ? ' done' : ''}" data-dc-fp="apply"${fp.paid || blocked ? ' disabled' : ''}
        title="${fp.paid ? 'Done' : price.length ? 'Pay the cost and finish the power' : 'Finish the power'}">${label}</button>`;
  }
  // ── The target's side, worked out (optional) ──
  // An opposed check or a Force attack: the player types the target's numbers
  // and the box says which dice they come to. Rolling them now and adding
  // them to the check gives the same odds as rolling them with it, so "Roll
  // their dice" folds them in, with the player's own skill dice too when the
  // power was rolled on its own Force dice.
  const fpNum = v => (v === '' || v == null ? null : Math.max(0, Math.floor(+v) || 0));
  function fpRollSet(set) {
    const t = { s: 0, a: 0, f: 0, h: 0, tr: 0, de: 0, lt: 0, dk: 0 }, perDie = [];
    ORDER.forEach(d => {
      for (let i = 0; i < (set[d] | 0); i++) {
        const f = DICE[d].faces[Math.floor(Math.random() * DICE[d].faces.length)];
        for (const k in f) t[k] += f[k];
        perDie.push({ d, f });
      }
    });
    return { t, perDie };
  }
  // What "Roll their dice" would roll for this contest, or why it can't yet.
  function fpVsSet(p, v) {
    const set = {}, parts = [];
    const add = (d, n) => { if (n > 0) set[d] = (set[d] || 0) + n; };
    if (v.kind === 'attack') {
      const def = fpNum(tgtIn.def);
      // A hurled object: its silhouette is the difficulty (F&D Core p.298).
      if (v.sil && fpNum(tgtIn.sil) == null) return { need: true };
      if (!fp.hadDiff) add('difficulty', v.sil ? fpNum(tgtIn.sil) : (v.diff || 0));
      add('setback', def || 0);
    } else {
      const st = fpNum(tgtIn.stat), rk = fpNum(tgtIn.ranks);
      if (st == null && rk == null) return { need: true };
      if (!fp.hadDiff) { const o = ForcePlan.oppDice(st || 0, rk || 0); add('difficulty', o.difficulty); add('challenge', o.challenge); }
    }
    // Rolled on Force dice alone: the player's own skill joins in.
    if (!fp.mixed) {
      const sp = ForcePlan.skillPool(v.mine, p.d, p.state);
      if (sp) { add('ability', sp.ability); add('proficiency', sp.prof); add('boost', sp.boost); parts.push(`your ${v.mine}`); }
    }
    return { set, mine: parts.length > 0 };
  }
  const fpDiceWords = set => ['difficulty', 'challenge', 'setback'].filter(d => set[d])
    .map(d => fpSym(`[${d.toUpperCase()}]`.repeat(set[d]))).join('');
  function fpVsOut(p, v) {
    if (fp.vsRoll) {
      const r = fp.vsRoll, net = fp.netS;
      const strip = r.perDie.map(x => `<span class="dc-pd fpx-pd${Object.keys(x.f).length ? '' : ' blank'}" data-dc-die="${x.d}">${Object.keys(x.f).map(k => sym(k, 'die').repeat(x.f[k])).join('')}</span>`).join('');
      let verdict;
      if (v.kind === 'attack') {
        const sil = fpNum(tgtIn.sil) || 0;
        const baseDmg = v.sil ? (sil ? 10 * sil : 5) : v.damage;
        if (net <= 0) verdict = '<b class="no">Miss</b>: no damage.';
        else {
          const dmg = baseDmg + net, soak = fpNum(tgtIn.soak);
          verdict = `<b class="ok">Hit: ${dmg} damage</b> (${baseDmg} + ${net} net [SUCCESS])${soak != null ? `, <b>${Math.max(0, dmg - soak)} wounds</b> after soak ${soak}` : ''}.`
            + (v.crit ? ` Crit ${v.crit}: spend that many [ADVANTAGE] for a Critical Injury.` : v.sil ? ' The object takes the damage too.' : '');
        }
      } else {
        verdict = net > 0 ? `<b class="ok">You win the opposed check</b> (${net} net [SUCCESS]).`
          : `<b class="no">They resist</b>: ${v.gm ? 'the power does not take hold' : `${esc(v.why)} does not happen`}.`;
      }
      return `<div class="fpx-vs-dice">${strip}</div><div class="fpx-vs-v">${fpSymHtml(verdict)}</div>`;
    }
    const S = fpVsSet(p, v);
    if (S.need) return `<div class="fpx-vs-note">${v.sil ? 'Type the object&rsquo;s silhouette to see the difficulty.' : 'Type their numbers to see the difficulty.'}</div>`;
    const theirs = fpDiceWords(S.set);
    const note = fp.hadDiff ? `<div class="fpx-vs-note">Your roll already had difficulty dice, so they're counted${theirs ? '; this adds the rest' : ''}.</div>` : '';
    const what = theirs ? `Their dice: ${theirs}` : (v.kind === 'attack' ? 'No extra dice for their defence.' : 'No difficulty dice: an easy win.');
    const any = Object.values(S.set).some(n => n > 0);
    return `<div class="fpx-vs-dice-l">${what}</div>${note}
      ${any ? `<button type="button" class="fpx-vs-roll" data-dc-fp="vsroll">Roll ${S.mine ? `your ${esc(v.mine)} and ` : ''}their dice</button>` : ''}`;
  }
  function fpVsHtml(p) {
    const v = ForcePlan.contest(p, fp.roll, fp.picks, fp.dark)[0];
    if (!v) return '';
    const locked = fp.vsRoll ? ' disabled' : '';
    const box = (key, label) => `<label>${label} <input type="number" min="0" max="20" inputmode="numeric" data-dc-tgt="${key}" value="${esc(tgtIn[key])}" placeholder="?"${key === 'soak' ? '' : locked}></label>`;
    const ins = v.kind === 'attack'
      ? (v.sil ? box('sil', 'Object silhouette') : '') + box('def', 'Their ranged defence') + box('soak', 'Their soak')
      : box('stat', `Their ${v.stat ? esc(v.stat) : 'characteristic'}`) + box('ranks', `${v.theirs ? esc(v.theirs) : 'Their skill'} ranks`);
    const head = v.kind === 'attack' ? (v.sil ? 'The throw and their defence' : 'Their defence') : `Opposed: your ${esc(v.mine)} against their ${v.theirs ? esc(v.theirs) : 'skill (the GM picks)'}`;
    return `<div class="fpx-vs" id="fpx-vs"><div class="fpx-vs-h">${head} <span>optional</span></div>
      <div class="fpx-vs-in">${ins}</div><div class="fpx-vs-out" id="fpx-vs-out">${fpVsOut(p, v)}</div></div>`;
  }
  function fpVsRefresh() {
    if (!fp) return;
    const el = document.getElementById('fpx-vs-out');
    const v = ForcePlan.contest(fp.plan, fp.roll, fp.picks, fp.dark)[0];
    if (el && v) el.innerHTML = fpVsOut(fp.plan, v);
  }

  function fpRedraw() {
    if (!fp) return;
    const el = document.getElementById('dc-fp');
    if (el) el.innerHTML = fpPanelHtml();
    const fx = document.getElementById('dc-fpfx');
    if (fx) fx.innerHTML = fpFxHtml();
  }
  function fpAct(btn) {
    if (!fp || btn.disabled) return;
    const act = btn.dataset.dcFp;
    if (fp.paid) return;
    const p = fp.plan;
    if (act === 'step') {
      const id = btn.dataset.id, d = +btn.dataset.d || 0;
      const row = [p.base, ...p.rows].find(r => r.id === id);
      if (!row) return;
      if (d > 0 && !ForcePlan.canAdd(p, fp.roll, fp.picks, fp.dark, row)) return;
      if (d < 0 && !ForcePlan.canDrop(p, fp.picks, row)) return;
      fp.picks[id] = Math.max(0, (fp.picks[id] | 0) + (d > 0 ? 1 : -1));
    } else if (act === 'dark') {
      const d = +btn.dataset.d || 0;
      if (d < 0 && !ForcePlan.canDropDark(p, fp.roll, fp.picks, fp.dark)) return;
      fp.dark = Math.max(0, Math.min(fp.roll.dk, fp.dark + (d > 0 ? 1 : -1)));
    } else if (act === 'side') {
      const side = btn.dataset.side;
      if (!side || side === p.side) return;
      const next = fpProvider(fpKey, side);
      if (!next) return;
      fp.plan = next;
      fp.picks = fpFirstPicks(next, fp.roll);
      fp.dark = 0;
    } else if (act === 'tick') {
      const id = btn.dataset.id;
      const row = [p.base, ...p.rows].find(r => r.id === id);
      if (!row) return;
      const on = (fp.picks[id] | 0) > 0;
      if (!on && ForcePlan.canAdd(p, fp.roll, fp.picks, fp.dark, row)) fp.picks[id] = 1;
      else if (on && ForcePlan.canDrop(p, fp.picks, row)) fp.picks[id] = 0;
    } else if (act === 'vsroll') {
      const v = ForcePlan.contest(p, fp.roll, fp.picks, fp.dark)[0];
      if (!v || fp.vsRoll) return;
      const S = fpVsSet(p, v);
      if (S.need) return;
      const r = fpRollSet(S.set);
      if (typeof Sound !== 'undefined') Sound.play('dice', { n: r.perDie.length });
      const add = r.t.s + r.t.tr - r.t.f - r.t.de;
      fp.netS = (fp.mixed ? fp.netS : 0) + add;
      fp.mixed = true;
      fp.vsRoll = { perDie: r.perDie, t: r.t, kind: v.kind };
    } else if (act === 'apply') {
      const E = ForcePlan.effects(p, fp.roll, fp.picks, fp.dark, fp.mixed ? fp.netS > 0 : undefined);
      const T = E.T;
      if (T.over || T.overCommit) return;
      // What the cast does, kept with any dice it commits so the held-effects
      // bar can say what they are holding.
      const fx = E.lines.filter(l => !l.fails).map(l => {
        const sum = (l.sum || []).map(g => (g.sec ? g.sec + ' ' : '') + g.items.join(', ')).join('; ');
        const head = `${l.name}${l.times ? ` ×${l.times}` : ''}: `;
        const tail = sum ? ` (${sum.slice(0, 120)})` : '';
        return (head + l.text).slice(0, 300 - tail.length) + tail;
      });
      if (T.rangeTo && T.rangeTo !== T.rangeFrom) fx.push(`Reach: ${T.rangeTo} range`);
      ForcePlan.resist(p, fp.roll, fp.picks, fp.dark).forEach(r => fx.push(`Target: ${r}`.slice(0, 300)));
      if (fp.vsRoll) fx.unshift(fp.netS > 0 ? `Check won: ${fp.netS} net success${fp.netS === 1 ? '' : 'es'}` : 'Check lost: the target resisted');
      const sustain = E.lines.filter(l => l.commit && !l.fails).map(l => ({
        label: l.id === 'base' ? p.name : `${p.name}${p.side ? ` (${p.side})` : ''}: ${l.name}`, n: l.commit, fx: fx.slice(0, 6),
      }));
      document.dispatchEvent(new CustomEvent('sw:force-apply', { detail: {
        key: p.key, name: p.name, strain: T.strain, conflict: T.conflict, flip: T.flip, sustain } }));
      fp.paid = true;
    }
    fpRedraw();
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

  // called: the roll answers the GM's call, whose own pick-list covers
  // Advantage and Triumph.
  function tipsHtml(t, netA, netS, called) {
    if (ctxType === 'craft') return craftTipsHtml(t, netA, netS);
    if (ctxType === 'init') return initTipsHtml(t);
    if (ctxType === 'force') return fp ? `<div class="dc-tips dc-fp" id="dc-fp">${fpPanelHtml()}</div>` : forceTipsHtml(t);
    if (ctxType === 'recover') return recoverTipsHtml(t);
    const lib = ctxType === 'combat' ? (hit && hit.vehicle ? SPEND.ship : SPEND.combat) : SPEND.generic;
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
    if (netA > 0 && !called) {
      out.push(section('a', `Spend ${netA} Advantage`,
        list(lib.a, netA, skill && skill.a ? `${ctxSkill}: ${skill.a}` : '')));
    }
    if (t.tr > 0 && !called) {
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
    fpStart(t, netS, !forceOnly, perDie.some(x => x.d === 'difficulty' || x.d === 'challenge'));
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
    // An attack with a known weapon says how much damage it does.
    const dmgBox = ctxType === 'combat' && !forceOnly && !!hit;
    lastNet = dmgBox ? { s: netS, a: netA, tr: t.tr } : null;
    if (ctxType === 'craft' && !forceOnly) lastCraft = { key: ctxCraft, s: netS, a: netA, tr: t.tr || 0, de: t.de || 0 };
    // Every roll is announced (app/wizard.js): the chatter droids offer a
    // tip, and the character keeps its last few rolls for the GM to see.
    if (typeof window !== 'undefined' && typeof window.CustomEvent === 'function') {
      const dice = {};
      perDie.forEach(p => { dice[p.d] = (dice[p.d] || 0) + 1; });
      window.dispatchEvent(new CustomEvent('sw-roll', { detail: { ctx: ctxType, s: netS, a: netA, tr: t.tr || 0, de: t.de || 0,
        lt: t.lt || 0, dk: t.dk || 0, force: forceOnly, label: labelText, skill: ctxSkill, dice, vehicle: !!(hit && hit.vehicle) } }));
    }
    critTimes = 1; critRes = null;
    // A roll that answers the GM's call: what goes back, and the button.
    let callBox = '';
    if (call) {
      const dice = {};
      perDie.forEach(p => { dice[p.d] = (dice[p.d] || 0) + 1; });
      callRoll = { s: netS, a: netA, tr: t.tr || 0, de: t.de || 0, lt: t.lt || 0, dk: t.dk || 0, dice, label: labelText.slice(0, 80) };
      callLists = spendLists(ctxSkill);
      callPick = { a: {}, tr: {} };
      callBudget = { a: Math.max(0, netA), tr: t.tr || 0 };
      callBox = `<div class="dc-cspend" id="dc-cspend">${spendBoxHtml()}</div><div class="dc-call-send"><button type="button" class="dc-btn dc-roll" data-dc="call-send">Send to the GM</button>
        <span class="dc-call-err" role="status"></span></div>`;
    }
    const main = `
      <div class="dc-vrow">${scope}
      <div class="dc-verdict">
        <span class="dc-vmain ${cls}">${vmain}</span>
        ${extras.length ? `<span class="dc-vsub">with ${extras.join(' · ')}</span>` : ''}
      </div></div>
      ${dmgBox ? '<div class="dc-dmg" id="dc-dmg"></div>' : ''}
      ${chips ? `<div class="dc-totals">${chips}</div>` : '<div class="dc-totals"><span class="dc-tchip">Wash: nothing happens</span></div>'}
      <div class="dc-perdie">${strip}</div>
      <div class="dc-hint">${forceOnly ? `Force ${t.lt} light / ${t.dk} dark` : `Successes ${t.s + t.tr} · Advantages ${t.a} · Failures ${t.f + t.de} · Threats ${t.h}${(t.lt || t.dk) ? ` · Force ${t.lt} light / ${t.dk} dark` : ''}`}</div>${callBox}`;
    // A Force power's roll puts its effect and Commit button beside the dice.
    res.innerHTML = (fp && ctxType === 'force'
      ? `<div class="dc-fpgrid"><div class="dc-fpmain">${main}</div><div class="dc-fpfx" id="dc-fpfx">${fpFxHtml()}</div></div>`
      : main) + tipsHtml(t, netA, netS, !!call);
    res.style.setProperty('--land', land + 'ms');
    renderDamage();
    res.classList.add('show');
    // On a phone a tall tray scrolls inside: bring the result into view.
    const inner = res.closest ? res.closest('.dc-inner') : null;
    if (inner && inner.scrollHeight > inner.clientHeight + 1) {
      inner.scrollTop += res.getBoundingClientRect().top - inner.getBoundingClientRect().top - 6;
    }
    dramatize(t, land, forceOnly);
  }

  // Click delegation for the console + any [data-dice-ability] roll buttons on the sheet.
  function wire() {
    document.addEventListener('click', e => {
      const roller = e.target.closest('[data-dice-ability],[data-dice-force]');
      if (roller) {
        nextNoteLabel = roller.dataset.diceNoteLabel || '';
        setPoolFromUpgrade(roller.dataset.diceLabel || '', +roller.dataset.diceAbility || 0, +roller.dataset.diceProf || 0, +roller.dataset.diceDifficulty || 0,
                           roller.dataset.diceContext || '', roller.dataset.diceSkill || '', +roller.dataset.diceBoost || 0,
                           +roller.dataset.diceForce || 0, +roller.dataset.diceAdv || 0,
                           roller.dataset.diceNote || '');
        // A ship's poor handling seeds Setback dice on a Piloting check.
        if (+roller.dataset.diceSetback > 0) addDie('setback', +roller.dataset.diceSetback);
        ctxSfx = roller.dataset.diceSfx || '';
        fpKey = roller.dataset.diceFp || '';
        const parse = s => { try { return s ? JSON.parse(s) : null; } catch (err) { return null; } };
        const o = parse(roller.dataset.diceOpts), h = parse(roller.dataset.diceHit);
        if (o || h) setOptions(o, h);
        return;
      }
      // A talent option ticked up or down (the stepper buttons).
      const stepBtn = e.target.closest('button[data-dc-opt]');
      if (stepBtn) {
        const i = +stepBtn.dataset.dcOpt;
        setOpt(i, (optOn[(opts[i] || {}).id] || 0) + (+stepBtn.dataset.d || 0));
        return;
      }
      // The Force power spend panel's steppers and its Apply button.
      const fb = e.target.closest('[data-dc-fp]');
      if (fb) { fpAct(fb); return; }
      // The Critical Injury box: times bought, and its d100.
      const cb = e.target.closest('button[data-dc-crit]');
      if (cb) { if (!cb.disabled) critAct(cb.dataset.dcCrit); return; }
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
      if (t.dataset.dc === 'call-send') { sendCall(t); return; }
      if (t.dataset.dc === 'call-later') { leaveCall(); return; }
      if (t.dataset.dc === 'call-open') { if (onPending) onPending(); return; }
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
    // Tick boxes, the target's soak, and whether the talent list is open.
    document.addEventListener('change', e => {
      const box = e.target.closest && e.target.closest('input[type="checkbox"][data-dc-opt]');
      if (box) setOpt(+box.dataset.dcOpt, box.checked ? 1 : 0);
      if (e.target.matches && e.target.matches('[data-dc-droid]')) { critDroid = e.target.checked; renderCrit(); }
    });
    // The target's numbers in a Force power's effect box.
    document.addEventListener('input', e => {
      if (!e.target.matches || !e.target.matches('[data-dc-tgt]')) return;
      tgtIn[e.target.dataset.dcTgt] = e.target.value.trim();
      fpVsRefresh();
    });
    document.addEventListener('input', e => {
      if (!e.target.matches || !e.target.matches('[data-dc-soak]')) return;
      soakIn[soakKey()] = e.target.value.trim();
      renderDamage();
    });
    document.addEventListener('input', e => {
      if (!e.target.matches || !e.target.matches('[data-dc-crits]')) return;
      critIn[soakKey()] = e.target.value.trim();
      renderCrit();
    });
    document.addEventListener('toggle', e => {
      if (!e.target.classList || !e.target.classList.contains('dc-opts')) return;
      try { localStorage.setItem('sw_dc_opts', e.target.open ? 'open' : 'closed'); } catch (err) { /* remembered for this visit only */ }
    }, true);
    document.addEventListener('contextmenu', e => {
      const c = e.target.closest('.dc-chip');
      if (c) { e.preventDefault(); addDie(c.dataset.dcDie, -1); }
    });
  }

  function init() {
    buildConsole(); wire();
    // The call's pick-list (app/calls.js runs one listener for them all).
    const C = pk();
    if (C) C.onPick('tray', (scope, kind, i, d, set) => {
      if (!callLists || !callLists[kind] || !callRoll) return;
      C.pickSet(callLists[kind], callPick[kind], i, d, callBudget[kind], set);
      paintSpend();
    });
  }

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

  return { lastCraft: () => lastCraft, init, setPoolFromUpgrade, addDie, clearPool, open: flash, close, isOpen, quickRoll,
    setOptions, setOpt, effective: effPool, hitDamage, hitQualities, critPlan, setForceProvider,
    holdCall, setPending, heldCall, dropCall,
    // What the tray holds now: for the GM's Call for Roll (app/gmcalls.js).
    context: () => ({ skill: ctxSkill, difficulty: pool.difficulty, note: gearNote, label: labelText }), spendLists };
})();

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', Dice.init);
else Dice.init();
