'use strict';

// Holocron tab: the rules at a glance, written in plain words and checked
// against the three core rulebooks (summaries in our own words, never the
// books' text). The rules are grouped, each rule folds open like a card, and a
// search box finds one by any word in it.
//
// Other screens link here: Reference.link('crit') draws a small ? button that
// opens that rule in a pop-up (wizard.js openRule), and Reference.open('crit')
// lands on the Holocron with that rule unfolded.
//
// Symbols use the game's own symbol font (see .es / @font-face in the
// stylesheet). Exposed as a top-level const (like Sheet / Engine).
const Reference = (() => {

  // A single glyph from the EotE Symbol font, in the given color.
  function es(letter, color, cls) {
    return `<span class="es ${cls || ''}" style="color:${color}">${letter}</span>`;
  }

  // Result symbols (letter mapping fixed by the font; colors match the roller).
  const SUC = c => es('s', '#e9c84a', c);   // Success  (gold)
  const FAI = c => es('f', '#e0674f', c);   // Failure  (salmon)
  const ADV = c => es('a', '#4fc0e8', c);   // Advantage (cyan)
  const THR = c => es('t', '#e0952f', c);   // Threat   (orange)
  const TRI = c => es('x', '#ffd24a', c);   // Triumph  (bright gold)
  const DES = c => es('y', '#d6493a', c);   // Despair  (red)
  // inline versions for use inside sentences
  const i = f => f('es-inline');

  // Token processor: @SUCCESS@, @BOOST@, @DIFFICULTY@, etc. become an inline
  // colored glyph. Lets the rules below be written as plain HTML with symbol
  // tokens instead of hand-built spans.
  const TOKENS = {
    SUCCESS: ['s', '#e9c84a'], FAILURE: ['f', '#e0674f'], ADVANTAGE: ['a', '#4fc0e8'],
    THREAT:  ['t', '#e0952f'], TRIUMPH: ['x', '#ffd24a'], DESPAIR:   ['y', '#d6493a'],
    BOOST: ['b', '#90D5FF'], ABILITY: ['d', '#0BDA51'], PROFICIENCY: ['c', '#FBEC5D'],
    SETBACK: ['b', '#353839'], DIFFICULTY: ['d', '#51158C'], CHALLENGE: ['c', '#FA5053'],
    FORCE: ['F', '#FAFAFA'], LIGHT: ['z', '#FAFAFA'], DARK: ['z', '#3a3a3a'],
    // A Force point is the pip you spend, as opposed to FORCE, the die you
    // commit. The books draw it as the white pip, the same as a light side
    // result, so the two deliberately render alike.
    FORCEPOINT: ['z', '#FAFAFA'],
  };
  function fmt(html) {
    return String(html).replace(/@([A-Z]+)@/g, (m, k) =>
      TOKENS[k] ? `<span class="es es-inline" style="color:${TOKENS[k][1]}">${TOKENS[k][0]}</span>` : m);
  }

  // Public token converter shared with the rest of the app. Turns dice/result
  // symbol tokens in EITHER notation into inline glyphs: the reference content
  // uses @BOOST@, while the weapon-quality data uses [BOOST]. Unknown tokens are
  // left untouched so a typo stays visible instead of vanishing.
  // Each glyph is a role="img" with a spoken name, so a screen reader says
  // "boost die" rather than the font's bare letter "b".
  const SPOKEN = {
    SUCCESS: 'success', FAILURE: 'failure', ADVANTAGE: 'advantage', THREAT: 'threat',
    TRIUMPH: 'triumph', DESPAIR: 'despair', BOOST: 'boost die', ABILITY: 'ability die',
    PROFICIENCY: 'proficiency die', SETBACK: 'setback die', DIFFICULTY: 'difficulty die',
    CHALLENGE: 'challenge die', FORCE: 'Force die', LIGHT: 'light side point',
    DARK: 'dark side point', FORCEPOINT: 'Force point',
  };
  function symbols(text) {
    return String(text || '').replace(/@([A-Z]+)@|\[([A-Z]+)\]/g, (m, a, b) => {
      const k = a || b;
      return TOKENS[k] ? `<span class="es es-inline" role="img" aria-label="${SPOKEN[k]}" style="color:${TOKENS[k][1]}">${TOKENS[k][0]}</span>` : m;
    });
  }

  // The seven dice. Boost/Setback share a shape (b), Ability/Difficulty share
  // one (d), and Proficiency/Challenge/Force share one (c); color tells them
  // apart, exactly as the physical dice do.
  const DICE_POS = [
    { name: 'Boost',       letter: 'b', color: '#90D5FF', role: 'A bonus die for something in your favour: aiming, a good tool, a helping hand.' },
    { name: 'Ability',     letter: 'd', color: '#0BDA51', role: 'Your raw capability, from a characteristic or a trained skill.' },
    { name: 'Proficiency', letter: 'c', color: '#FBEC5D', role: 'Real training. The only positive die that can roll a Triumph.' },
  ];
  const DICE_NEG = [
    { name: 'Setback',    letter: 'b', color: '#353839', role: 'A small hindrance: poor light, bad footing, cover in the way.' },
    { name: 'Difficulty', letter: 'd', color: '#51158C', role: 'How hard the task itself is (see Difficulty).' },
    { name: 'Challenge',  letter: 'c', color: '#FA5053', role: 'Serious, skilled opposition. The only die that can roll a Despair.' },
  ];
  const DIE_FORCE = { name: 'Force', letter: 'F', color: '#FAFAFA', role: 'Rolled for Force powers and the Destiny pool. Shows light and dark side pips.' };

  function dieItem(d) {
    return `<div class="ref-item">${es(d.letter, d.color)}
      <div><div class="ref-item-name">${d.name}</div><div class="ref-item-desc">${d.role}</div></div></div>`;
  }
  function symItem(glyph, name, desc) {
    return `<div class="ref-item">${glyph}
      <div><div class="ref-item-name">${name}</div><div class="ref-item-desc">${desc}</div></div></div>`;
  }

  // ── Small builders for the rules text ─────────────────────────────────
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const D = n => '@DIFFICULTY@'.repeat(n);
  const A = n => '@ADVANTAGE@'.repeat(n);
  const TH = n => '@THREAT@'.repeat(n);
  const p = t => `<p class="ref-p">${t}</p>`;
  const lead = t => `<p class="ref-lead">${t}</p>`;
  const sub = t => `<div class="ref-sub">${t}</div>`;
  const ul = items => `<ul class="ref-list">${items.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const ol = items => `<ol class="ref-steps">${items.map(x => `<li>${x}</li>`).join('')}</ol>`;
  function tbl(head, rows) {
    return `<table class="ref-table"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${
      rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
  }
  // "On this datapad": where the app does the rule for you.
  const app = t => `<div class="ref-app"><span class="ref-app-tag">On this datapad</span> ${t}</div>`;
  // A cross-reference to another rule (opens it in the pop-up).
  const see = (id, label) => `<button type="button" class="ref-see" data-rule="${id}">${label}</button>`;

  const GROUPS = [
    { id: 'dice',      title: 'Dice & Checks',     blurb: 'How every roll in the game works.' },
    { id: 'combat',    title: 'Combat',            blurb: 'Turns, attacks, damage and getting back up.' },
    { id: 'character', title: 'Your Character',    blurb: 'Skills, talents, XP, gear and what drives you.' },
    { id: 'force',     title: 'The Force',         blurb: 'Force dice, powers and the pull of the dark side.' },
    { id: 'ships',     title: 'Ships & Vehicles',  blurb: 'Flying, fighting and fixing them.' },
    { id: 'gm',        title: 'Running the Game',  blurb: 'Enemies, fear and quick rulings.' },
    { id: 'tools',     title: 'Tools',             blurb: 'Handy things for the table.' },
  ];

  // The Aurebesh alphabet, for the decoder (worked by wizard.js).
  const AUREK = [['a', 'Aurek'], ['b', 'Besh'], ['c', 'Cresh'], ['d', 'Dorn'], ['e', 'Esk'], ['f', 'Forn'], ['g', 'Grek'],
    ['h', 'Herf'], ['i', 'Isk'], ['j', 'Jenth'], ['k', 'Krill'], ['l', 'Leth'], ['m', 'Mern'], ['n', 'Nern'], ['o', 'Osk'],
    ['p', 'Peth'], ['q', 'Qek'], ['r', 'Resh'], ['s', 'Senth'], ['t', 'Trill'], ['u', 'Usk'], ['v', 'Vev'], ['w', 'Wesk'],
    ['x', 'Xesh'], ['y', 'Yirt'], ['z', 'Zerek']];

  // The rules. body may be a string or a function (for tables built from the
  // app's own data). tags are extra words the search should find a rule by.
  const SECTIONS = [
    // ── Dice & Checks ───────────────────────────────────────────────────
    { id: 'dice', group: 'dice', title: 'The Narrative Dice', tags: 'boost setback ability difficulty proficiency challenge force die',
      body: () => `
        ${lead('A check mixes <strong>positive</strong> dice (your side) with <strong>negative</strong> dice (what stands against you). Roll them all together, cancel the matching symbols, and read what is left.')}
        ${sub('Positive dice: your side')}
        <div class="ref-legend">${DICE_POS.map(dieItem).join('')}</div>
        ${sub('Negative dice: the opposition')}
        <div class="ref-legend">${DICE_NEG.map(dieItem).join('')}</div>
        ${sub('Special')}
        <div class="ref-legend">${dieItem(DIE_FORCE)}</div>` },
    { id: 'symbols', group: 'dice', title: 'Reading the Symbols', tags: 'success failure advantage threat triumph despair cancel',
      body: () => `
        ${lead('Each good symbol cancels one of its bad twin. Whatever survives is the result.')}
        <div class="ref-legend">
          ${symItem(SUC(), 'Success', 'Cancels Failure. One or more left over means the check succeeds.')}
          ${symItem(FAI(), 'Failure', 'Cancels Success. If Failures win, or it is a tie, the check fails.')}
          ${symItem(ADV(), 'Advantage', 'Cancels Threat. Spend it on good side effects, win or lose.')}
          ${symItem(THR(), 'Threat', 'Cancels Advantage. The GM spends it on complications, win or lose.')}
          ${symItem(TRI(), 'Triumph', 'Counts as a Success, and also triggers something great. The great part is never cancelled.')}
          ${symItem(DES(), 'Despair', 'Counts as a Failure, and also triggers something terrible. The terrible part is never cancelled.')}
        </div>
        ${p(`<strong>Success</strong> ${i(SUC)} and <strong>Failure</strong> ${i(FAI)} answer "did it work?" <strong>Advantage</strong> ${i(ADV)} and <strong>Threat</strong> ${i(THR)} answer "what else happened?" and they land either way: you can fail with Advantage or succeed with Threat.`)}
        ${app('The dice tray does the cancelling for you and shows the net result.')}` },
    { id: 'check', group: 'dice', title: 'Making a Check', tags: 'skill check pool roll build unskilled characteristic',
      body: `
        ${ol([
          '<strong>Pick the skill</strong> and the characteristic it uses. Ranged (Light) uses Agility, Charm uses Presence, Computers uses Intellect.',
          '<strong>Build your dice.</strong> Compare the characteristic with your ranks in the skill. The higher number is how many dice you roll; the lower number is how many of them are yellow @PROFICIENCY@ instead of green @ABILITY@. Agility 4 with Ranged (Light) 2 is @PROFICIENCY@@PROFICIENCY@@ABILITY@@ABILITY@.',
          '<strong>Add the difficulty</strong>: purple @DIFFICULTY@ dice for how hard the task is (see ' + see('difficulty', 'Difficulty') + ').',
          '<strong>Upgrade</strong> if something makes it better or more dangerous (see ' + see('upgrade', 'Upgrading') + ').',
          '<strong>Add @BOOST@ and @SETBACK@</strong> for things that help or hinder.',
          '<strong>Roll and cancel.</strong> One or more @SUCCESS@ left over means you succeed. Leftover @ADVANTAGE@, @THREAT@, @TRIUMPH@ and @DESPAIR@ add side effects.',
        ])}
        ${p('<strong>No ranks in the skill?</strong> You can still try. You roll green @ABILITY@ dice equal to the characteristic, with no yellow dice.')}
        ${app('Tap a skill or a weapon\'s Attack button on the HUD and its dice go into the tray. Add the difficulty, then roll.')}` },
    { id: 'difficulty', group: 'dice', title: 'Difficulty', tags: 'easy average hard daunting formidable impossible simple',
      body: `
        ${tbl(['Difficulty', 'Dice', 'Use for'], [
          ['Simple', '-', 'Routine. Usually no roll unless a @SETBACK@ or two is in play.'],
          ['Easy', D(1), 'A minor obstacle with little pressure.'],
          ['Average', D(2), 'A normal task with real stakes.'],
          ['Hard', D(3), 'Demanding. Needs real skill.'],
          ['Daunting', D(4), 'Very tough. Few succeed.'],
          ['Formidable', D(5), 'Close to the limit of what anyone can do.'],
          ['Impossible', D(5) + ' and a Destiny point', 'Only allowed if the player spends a Destiny point to try at all.'],
        ])}
        ${sub('Common examples')}
        ${tbl(['Task', 'Difficulty'], [
          ['Ranged attack at short range', 'Easy ' + D(1)],
          ['Ranged attack at medium range', 'Average ' + D(2)],
          ['Ranged attack at long range', 'Hard ' + D(3)],
          ['Melee, Brawl or Lightsaber attack', 'Average ' + D(2)],
          ['Treating someone with light wounds', 'Easy ' + D(1)],
          ['Picking a good lock, slicing a secure system', 'Hard ' + D(3)],
          ['Recovering strain after a fight', 'Simple (no dice)'],
        ])}` },
    { id: 'upgrade', group: 'dice', title: 'Upgrading & Downgrading Dice', tags: 'upgrade downgrade proficiency challenge',
      body: `
        ${lead('Upgrading swaps a die for a better one of the same family. Downgrading does the reverse.')}
        ${ul([
          '<strong>Upgrade your dice:</strong> a green @ABILITY@ becomes a yellow @PROFICIENCY@. If there is no green die left to swap, add a new green @ABILITY@ instead.',
          '<strong>Upgrade the difficulty:</strong> a purple @DIFFICULTY@ becomes a red @CHALLENGE@. If there is no purple die left, add a new purple @DIFFICULTY@ instead.',
          '<strong>Downgrade:</strong> a @PROFICIENCY@ drops back to an @ABILITY@, or a @CHALLENGE@ drops back to a @DIFFICULTY@. With nothing to downgrade, nothing happens.',
        ])}
        ${sub('When it happens')}
        ${tbl(['Situation', 'Effect'], [
          ['You spend a Destiny point', 'Upgrade one of your dice'],
          ['The GM spends a Destiny point', 'Upgrade the difficulty once'],
          ['The target has the Adversary talent', 'Upgrade the difficulty of attacks on it once per rank'],
          ['Shooting at someone engaged with your ally', 'Upgrade the difficulty once'],
          ['A talent or piece of gear says so', 'As written'],
        ])}` },
    { id: 'opposed', group: 'dice', title: 'Opposed, Competitive & Assisted Checks', tags: 'opposed competitive assist help contest',
      body: `
        ${sub('Opposed checks')}
        ${p('When someone actively resists you (lying to a guard, sneaking past a sentry), their characteristic and skill set the difficulty the same way yours set your dice: the higher of the two is the number of purple @DIFFICULTY@ dice, and the lower is how many of them become red @CHALLENGE@.')}
        ${sub('Competitive checks')}
        ${p('In a race or contest everyone makes the same check. The most @SUCCESS@ wins. A tie goes to whoever has more @TRIUMPH@, then more @ADVANTAGE@.')}
        ${sub('Helping')}
        ${ul([
          '<strong>Skilled help:</strong> use one character\'s characteristic and the other\'s skill ranks, whichever mix gives the better pool.',
          '<strong>Any other help:</strong> add one @BOOST@ per helper who is able to pitch in.',
        ])}` },
    { id: 'advantage', group: 'dice', title: 'Spending Advantage & Triumph', tags: 'advantage triumph spend strain boost maneuver crit',
      body: `
        ${lead('Leftover @ADVANTAGE@ buys good side effects whether the check passed or failed. A @TRIUMPH@ can buy anything on the list, or something bigger.')}
        ${tbl(['Cost', 'In a fight you can...'], [
          [A(1) + ' or @TRIUMPH@', 'Recover 1 strain (as many times as you like).'],
          ['', 'Add @BOOST@ to the next ally\'s check.'],
          ['', 'Notice one important detail, such as a weak point or a door control.'],
          ['', 'Trigger a weapon quality or a Critical Injury (the cost depends on the weapon).'],
          [A(2) + ' or @TRIUMPH@', 'Take an extra maneuver right now (still no more than two a turn).'],
          ['', 'Add @SETBACK@ to the target\'s next check.'],
          ['', 'Add @BOOST@ to any ally\'s next check, or your own.'],
          [A(3) + ' or @TRIUMPH@', 'Cancel the target\'s defence from cover, armour or a guarded stance until the round ends.'],
          ['', 'Ignore bad conditions (weather, zero gravity) until the end of your next turn.'],
          ['', 'Disable the target or one piece of its gear instead of dealing damage, if the GM agrees.'],
          ['', 'Gain +1 melee or ranged defence until the end of your next turn.'],
          ['', 'Make the target drop a weapon.'],
          ['@TRIUMPH@', 'Upgrade the difficulty of the target\'s next check, or upgrade an ally\'s next check.'],
          ['', 'Do something vital to the scene, such as sealing a blast door.'],
          ['@TRIUMPH@@TRIUMPH@', 'Destroy a piece of gear the target is using.'],
        ])}
        ${p('Outside a fight the same idea applies: a little @ADVANTAGE@ is a small bonus (time saved, a useful detail), a lot is a real edge, and a @TRIUMPH@ is a lucky break.')}` },
    { id: 'threat', group: 'dice', title: 'Spending Threat & Despair', tags: 'threat despair spend complication ammo prone',
      body: `
        ${lead('The GM spends leftover @THREAT@ on complications whether the check passed or failed. A @DESPAIR@ can buy anything on the list, or something worse.')}
        ${tbl(['Cost', 'In a fight the GM can...'], [
          [TH(1) + ' or @DESPAIR@', 'Give you 1 strain.'],
          ['', 'Take away the benefit of your last maneuver (cover, a guarded stance) until you do it again.'],
          [TH(2) + ' or @DESPAIR@', 'Give an opponent a free maneuver right now.'],
          ['', 'Add @BOOST@ to the target\'s next check.'],
          ['', 'Add @SETBACK@ to your next action, or an ally\'s.'],
          [TH(3) + ' or @DESPAIR@', 'Knock you prone.'],
          ['', 'Hand the enemy a real advantage in the scene.'],
          ['@DESPAIR@', 'Your ranged weapon runs out of ammunition for the rest of the encounter.'],
          ['', 'Upgrade the difficulty of an ally\'s next check, or yours.'],
          ['', 'The tool or melee weapon you are using is damaged.'],
        ])}` },
    { id: 'destiny', group: 'dice', title: 'Destiny Points', tags: 'destiny pool light dark side flip token',
      body: `
        ${lead('A shared pool of light side and dark side points. Players spend light, the GM spends dark, and every point spent flips over to the other side.')}
        ${p('<strong>Building the pool:</strong> at the start of each session every player rolls one @FORCE@ Force die. Each @LIGHT@ adds a light side point and each @DARK@ adds a dark side point.')}
        ${tbl(['A point can...', 'Players (light side)', 'GM (dark side)'], [
          ['Change the dice', 'Upgrade one of your dice before you roll', 'Upgrade the difficulty of a player\'s check'],
          ['Raise the stakes', 'Upgrade the difficulty of an enemy\'s check against you', 'Upgrade an enemy\'s own dice'],
          ['Power an ability', 'Use a talent or ability that needs one', 'The same, for enemies'],
          ['Bend the story', 'Make a small helpful fact true ("good thing I packed a breath mask")', 'Add a complication'],
        ])}
        ${p('Each side can spend only one point on any one check.')}
        ${app('The Destiny Pool on the HUD rolls the pool for your group size. Tap a token to flip it when someone spends it. Folded, the small tokens beside the title still flip.')}` },

    // ── Combat ──────────────────────────────────────────────────────────
    { id: 'turn', group: 'combat', title: 'Your Turn', tags: 'action maneuver incidental turn round aim move',
      body: `
        ${lead('On your turn you get <strong>one action</strong>, <strong>one maneuver</strong>, and as many small incidentals as the GM thinks reasonable.')}
        ${tbl(['Type', 'How many', 'Examples'], [
          ['Action', '1', 'Attack, make a skill check, use a Force power, use an ability that takes an action'],
          ['Maneuver', '1 free', 'Move, aim, take cover, draw or stow an item, stand up, drop prone, open a door, help an ally'],
          ['Incidental', 'A few', 'Speak, drop what you are holding, glance around'],
        ])}
        ${ul([
          '<strong>A second maneuver</strong> costs 2 strain, or you can give up your action and use it as a maneuver.',
          '<strong>Never more than two maneuvers</strong> in one turn, however you get them.',
        ])}` },
    { id: 'initiative', group: 'combat', title: 'Initiative', tags: 'initiative cool vigilance slot order surprise',
      body: `
        ${ul([
          'Roll <strong>Cool</strong> if you saw the fight coming, or <strong>Vigilance</strong> if you were caught off guard.',
          'Rank the results by @SUCCESS@, breaking ties with @ADVANTAGE@; if a player and an enemy are still tied, the player goes first. Each result becomes a <strong>slot</strong> in the order, marked as a player slot or an enemy slot.',
          'A slot belongs to the side, not to the person who rolled it. Each round the players decide who acts in each player slot, so whoever is best placed can go first.',
        ])}
        ${app("The HUD's Initiative panel rolls your Cool or Vigilance check, takes the GM's slots, sorts them by these rules and steps through each round.")}` },
    { id: 'range', group: 'combat', title: 'Range & Movement', tags: 'range band engaged short medium long extreme move',
      body: `
        ${lead('Distance is measured in rough bands, not metres.')}
        ${tbl(['Band', 'Roughly'], [
          ['Engaged', 'Close enough to touch or strike'],
          ['Short', 'A few metres: the same room'],
          ['Medium', 'Across a large room or a street'],
          ['Long', 'Down the block: you would have to shout'],
          ['Extreme', 'As far as you can see and shoot'],
        ])}
        ${tbl(['Move', 'Cost'], [
          ['Engage or disengage with someone at short range', '1 maneuver'],
          ['Move about within short range', '1 maneuver'],
          ['Short to medium, or back', '1 maneuver'],
          ['Medium to long, or back', '2 maneuvers'],
          ['Long to extreme, or back', '2 maneuvers'],
        ])}` },
    { id: 'attack', group: 'combat', title: 'Making an Attack', tags: 'attack combat check ranged melee brawl difficulty engaged',
      body: `
        ${lead('An attack is a skill check. Melee attacks are always Average; ranged attacks get harder with distance.')}
        ${tbl(['Attack', 'Skill', 'Difficulty'], [
          ['Fists, claws, grappling', 'Brawl', 'Average ' + D(2)],
          ['Knives, clubs, vibro-weapons', 'Melee', 'Average ' + D(2)],
          ['Lightsabers', 'Lightsaber', 'Average ' + D(2)],
          ['Ranged, short range', 'Ranged or Gunnery', 'Easy ' + D(1)],
          ['Ranged, medium range', '', 'Average ' + D(2)],
          ['Ranged, long range', '', 'Hard ' + D(3)],
          ['Ranged, extreme range', '', 'Daunting ' + D(4)],
        ])}
        ${sub('Shooting while engaged')}
        ${ul([
          'A pistol (Ranged Light) fired at someone you are engaged with: one step harder, so Average ' + D(2) + '.',
          'A rifle (Ranged Heavy) fired at someone you are engaged with: two steps harder, so Hard ' + D(3) + '.',
          'Gunnery weapons cannot be fired at an engaged target.',
          'Shooting at a target who is engaged with your ally: upgrade the difficulty once. A @DESPAIR@ means you hit the ally.',
        ])}
        ${p('Then add @SETBACK@ for the target\'s defence and cover, and @BOOST@ for aiming (see ' + see('defense', 'Defence, Cover & Aiming') + ').')}
        ${app('Each weapon card on the HUD has an Attack button that puts the right dice in the tray. You add the difficulty.')}` },
    { id: 'defense', group: 'combat', title: 'Defence, Cover & Aiming', tags: 'defense defence cover aim guarded stance prone setback boost',
      body: `
        ${ul([
          '<strong>Defence:</strong> each point adds one @SETBACK@ to attacks against you. Melee defence works against Brawl, Melee and Lightsaber attacks; ranged defence against the rest. Defence from different sources does not add up: use the best one.',
          '<strong>Cover:</strong> gives ranged defence 1 (more for very good cover). Taking cover is a maneuver.',
          '<strong>Aiming:</strong> spend a maneuver to add @BOOST@ to your next attack. Aim twice for @BOOST@@BOOST@. Or aim at a specific spot or item: the attack takes @SETBACK@@SETBACK@ (one @SETBACK@ if you aimed twice).',
          '<strong>Guarded stance:</strong> a maneuver. Until the end of your next turn you have melee defence 1, but your own attacks take @SETBACK@.',
          '<strong>Prone:</strong> ranged attacks against you take @SETBACK@, melee attacks against you gain @BOOST@, and your own melee attacks take @SETBACK@. Standing up is a maneuver.',
        ])}` },
    { id: 'damage', group: 'combat', title: 'Damage, Soak, Wounds & Strain', tags: 'damage soak wounds strain threshold incapacitated knocked out',
      body: `
        ${lead('<strong>Damage</strong> = the weapon\'s damage + 1 for each leftover @SUCCESS@. Subtract the target\'s <strong>soak</strong>. What is left becomes wounds.')}
        ${sub('Worked example')}
        ${ul([
          'A blaster pistol does 6 damage.',
          'The roll leaves 2 @SUCCESS@, so the hit does 8.',
          'The target has soak 3, so it takes 8 &minus; 3 = 5 wounds.',
        ])}
        ${p('<strong>Soak</strong> is your Brawn plus armour, plus anything talents and gear add. It comes off every hit.')}
        ${tbl(['Track', 'What it is', 'Go over your threshold and...'], [
          ['Wounds', 'Physical harm', 'You are incapacitated until healed back to the threshold or below, and you suffer a Critical Injury.'],
          ['Strain', 'Stress, fatigue, stun', 'You are knocked out until your strain drops back to the threshold or below.'],
        ])}
        ${p('Stun damage is dealt as strain, and soak still reduces it. You can also choose to take strain: 2 strain buys a second maneuver.')}
        ${app('The HUD\'s Wounds and Strain trackers turn red and frame the screen when you go over a threshold, and offer to roll the Critical Injury.')}` },
    { id: 'crit', group: 'combat', title: 'Critical Injuries', tags: 'critical injury crit d100 vicious severity table lethal',
      body: () => {
        const SEV = ['', 'Easy ' + D(1), 'Average ' + D(2), 'Hard ' + D(3), 'Daunting ' + D(4)];
        const rows = (window.SW && window.SW.criticalInjuries || []).map(c =>
          [c.max >= 9999 ? c.min + '+' : c.min + '-' + c.max,
           `<strong>${esc(c.name)}</strong><span class="ref-cell-note">Heal: ${SEV[c.sev] || ''}</span>`, esc(c.effect)]);
        return `
        ${lead('A lasting injury on top of wounds. It stays until someone heals it, even after the wounds are gone.')}
        ${sub('When you get one')}
        ${ul([
          'A hit gets at least 1 damage past your soak, and the attacker spends @ADVANTAGE@ equal to the weapon\'s <strong>Crit</strong> rating (or a @TRIUMPH@).',
          'Your wounds go over your wound threshold.',
        ])}
        ${sub('The roll')}
        ${p('Roll d100 and add:')}
        ${ul([
          '<strong>+10</strong> for each Critical Injury you already have.',
          '<strong>+10</strong> for each rank of the weapon\'s Vicious quality.',
          '<strong>+10</strong> each extra time the attacker paid the Crit cost on the same hit.',
        ])}
        ${sub('Healing one')}
        ${p('A Medicine check against the injury\'s severity, one try a week per injury. A week of rest allows a Resilience check instead. (See ' + see('healing', 'Healing & Recovery') + '.)')}
        ${app('Critical Injuries on the HUD rolls for you, adds the +10s, shows the effect and the healing difficulty, and keeps each injury until you mark it Healed.')}
        ${rows.length ? sub('The table') + `<div class="ref-scroll">${tbl(['d100', 'Injury', 'Effect'], rows)}</div>` : ''}`;
      } },
    { id: 'healing', group: 'combat', title: 'Healing & Recovery', tags: 'heal medicine stimpack bacta rest recover strain droid repair',
      body: `
        ${sub('Strain')}
        ${ul([
          'After each encounter, make a Simple Cool or Discipline check (no difficulty dice): recover 1 strain for each @SUCCESS@.',
          'A good night\'s rest clears all strain.',
          'In a fight, each @ADVANTAGE@ you spend recovers 1 strain.',
        ])}
        ${sub('Wounds')}
        ${tbl(['Medicine check', 'Difficulty'], [
          ['Wounds at half the threshold or less', 'Easy ' + D(1)],
          ['Wounds over half the threshold', 'Average ' + D(2)],
          ['Wounds over the threshold', 'Hard ' + D(3)],
          ['A Critical Injury', 'Its severity'],
        ])}
        ${ul([
          'Each @SUCCESS@ heals 1 wound and each @ADVANTAGE@ heals 1 strain. One check per patient per encounter.',
          'Treating yourself is two steps harder. Without a medpac, any Medicine check is one step harder.',
          '<strong>Rest:</strong> a night\'s sleep heals 1 wound. After a full week you may make a Resilience check against one Critical Injury\'s severity to shake it off.',
          '<strong>Bacta tank:</strong> 1 wound every 2 hours (every 6 hours if you are incapacitated), and a Resilience check each day against one Critical Injury.',
          '<strong>Droids</strong> are repaired with Mechanics instead of Medicine, at the same difficulties. A droid repairing itself is only one step harder.',
        ])}
        ${sub('Stimpacks')}
        ${p('A maneuver to use. Each one used in the same day heals less. The count resets after a night\'s rest or 24 hours.')}
        ${tbl(['Stimpack today', '1st', '2nd', '3rd', '4th', '5th', '6th+'], [['Wounds healed', '5', '4', '3', '2', '1', '0']])}
        ${p('<strong>Droids</strong> use emergency repair patches instead: each mends 3 wounds, up to five a day, and the sixth does nothing. An oil bath mends 1 wound an hour.')}
        ${app('The HUD\'s Medbay counts your stimpacks for the day and takes them from your gear, sends the strain-recovery check to the dice tray, and works out a night\'s rest or hours in bacta. The odds shown in the dice tray are exact for the pool as it stands.')}` },
    { id: 'conditions', group: 'combat', title: 'Conditions', tags: 'staggered immobilized disoriented prone condition status',
      body: `
        ${tbl(['Condition', 'Effect'], [
          ['Staggered', 'Cannot take actions (and cannot trade an action for a maneuver).'],
          ['Immobilized', 'Cannot take maneuvers, even by spending strain.'],
          ['Disoriented', 'Adds @SETBACK@ to every check.'],
          ['Prone', 'Ranged attacks against you take @SETBACK@; melee attacks against you gain @BOOST@. Standing up is a maneuver.'],
          ['Incapacitated', 'Wounds over the threshold: out of the fight until healed.'],
          ['Knocked out', 'Strain over the threshold: unconscious until it drops back.'],
        ])}
        ${p('The same condition from two sources does not get worse, but it lasts as long as the longer one.')}` },
    { id: 'qualities', group: 'combat', title: 'Weapon Qualities', tags: 'quality accurate pierce breach vicious auto-fire blast burn stun linked sunder knockdown',
      body: `
        ${lead('Special traits on a weapon. <strong>Passive</strong> ones always apply. <strong>Active</strong> ones must be paid for with @ADVANTAGE@ from the attack, usually ' + A(2) + '.')}
        ${tbl(['Quality', 'Kind', 'What it does'], [
          ['Accurate', 'Passive', 'Adds @BOOST@ per rank to the attack.'],
          ['Inaccurate', 'Passive', 'Adds @SETBACK@ per rank to the attack.'],
          ['Pierce', 'Passive', 'Ignores soak equal to its rank.'],
          ['Breach', 'Passive', 'Ignores 1 point of vehicle armour per rank, which is 10 soak on a person.'],
          ['Vicious', 'Passive', 'Adds +10 per rank to any Critical Injury roll it causes.'],
          ['Stun Damage', 'Passive', 'Deals its damage as strain. Soak still applies.'],
          ['Stun Setting', 'Passive', 'Can be switched to stun as an incidental. Stun shots reach short range only.'],
          ['Defensive', 'Passive', 'Adds its rank to your melee defence.'],
          ['Deflection', 'Passive', 'Adds its rank to your ranged defence.'],
          ['Cumbersome', 'Passive', 'Needs Brawn equal to its rank. Each point short makes attacks one step harder.'],
          ['Unwieldy', 'Passive', 'Needs Agility equal to its rank. Each point short makes attacks one step harder.'],
          ['Limited Ammo', 'Passive', 'Can be fired this many times before reloading (a maneuver).'],
          ['Slow-Firing', 'Passive', 'Must wait this many rounds between shots.'],
          ['Cortosis', 'Passive', 'Cannot be Sundered; cortosis armour ignores Pierce and Breach.'],
          ['Ion', 'Passive', 'Damage is dealt as system strain to vehicles, and as strain to droids.'],
          ['Auto-fire', 'Active', 'Make the attack one step harder. Then each ' + A(2) + ' scores another hit, on the same or another target.'],
          ['Linked', 'Active', A(2) + ' scores another hit on the same target, up to its rank.'],
          ['Blast', 'Active', A(2) + ': everyone engaged with the target takes damage equal to the rank. Can trigger on a miss for ' + A(3) + '.'],
          ['Burn', 'Active', A(2) + ': the target keeps taking the weapon\'s damage each round for rounds equal to the rank.'],
          ['Concussive', 'Active', A(2) + ': the target is staggered for rounds equal to the rank.'],
          ['Disorient', 'Active', A(2) + ': the target is disoriented for rounds equal to the rank.'],
          ['Ensnare', 'Active', A(2) + ': the target is immobilized for rounds equal to the rank.'],
          ['Knockdown', 'Active', A(2) + ' (more against bigger targets): the target is knocked prone.'],
          ['Sunder', 'Active', A(1) + ': damage an item the target is holding, one step per use.'],
          ['Guided', 'Active', A(3) + ' on a miss: the shot tries again next round using its Guided rank.'],
          ['Tractor', 'Passive', 'On a hit, holds a ship in place if its silhouette is no bigger than the rank.'],
        ])}
        ${app('Tap a quality on any weapon card to read what it does.')}` },
    { id: 'twoweapon', group: 'combat', title: 'Fighting with Two Weapons', tags: 'two weapon dual wield paired secondary',
      body: `
        ${ol([
          'Pick which weapon is <strong>primary</strong>. You attack with both in one check.',
          'If the two weapons use different skills or characteristics, use the <strong>lower</strong> characteristic and the <strong>lower</strong> skill rank of the two.',
          'Take the harder of the two attacks\' difficulties and make it <strong>one step harder</strong> (two steps if the weapons use different skills).',
          'If the check succeeds, the primary weapon hits. Spend ' + A(2) + ' or a @TRIUMPH@ and the second weapon hits too. Each deals its own damage plus the leftover @SUCCESS@.',
        ])}
        ${app('Pair two one-handed weapons under Inventory › Gear and the HUD shows the set under Two-Weapon Sets with its combined dice.')}` },

    // ── Your Character ──────────────────────────────────────────────────
    { id: 'skills', group: 'character', title: 'Skills', tags: 'skill list career general combat knowledge',
      body: `
        ${lead('A skill\'s rank turns green dice yellow. <strong>Career skills</strong> (from your career and specializations) are cheaper to raise.')}
        ${sub('Combat skills')}
        ${tbl(['Skill', 'Used for'], [
          ['Brawl (Brawn)', 'Fists, claws and grappling.'],
          ['Melee (Brawn)', 'Hand weapons: knives, clubs, vibro-axes.'],
          ['Lightsaber (Brawn)', 'Lightsabers. Some talents let it use another characteristic.'],
          ['Ranged (Light) (Agility)', 'Pistols, thrown weapons, anything fired one-handed.'],
          ['Ranged (Heavy) (Agility)', 'Rifles and other two-handed guns.'],
          ['Gunnery (Agility)', 'Mounted and vehicle weapons, heavy repeaters.'],
        ])}
        ${sub('General skills')}
        ${tbl(['Skill', 'Used for'], [
          ['Astrogation (Intellect)', 'Plotting hyperspace jumps.'],
          ['Athletics (Brawn)', 'Climbing, swimming, jumping, running.'],
          ['Charm (Presence)', 'Winning people over honestly.'],
          ['Coercion (Willpower)', 'Threats and intimidation.'],
          ['Computers (Intellect)', 'Slicing, programming, data systems.'],
          ['Cool (Presence)', 'Keeping calm; initiative when you are ready.'],
          ['Coordination (Agility)', 'Balance, tumbling, slipping bonds.'],
          ['Deception (Cunning)', 'Lies, bluffs, disguises.'],
          ['Discipline (Willpower)', 'Mental strength; resisting fear and the Force.'],
          ['Leadership (Presence)', 'Directing and inspiring others.'],
          ['Mechanics (Intellect)', 'Repairs, modifications, building things.'],
          ['Medicine (Intellect)', 'Healing wounds and Critical Injuries.'],
          ['Negotiation (Presence)', 'Deals and bargaining.'],
          ['Perception (Cunning)', 'Noticing things.'],
          ['Piloting (Planetary) (Agility)', 'Speeders, walkers, atmospheric craft.'],
          ['Piloting (Space) (Agility)', 'Starships.'],
          ['Resilience (Brawn)', 'Endurance; resisting poison, cold, exhaustion.'],
          ['Skulduggery (Cunning)', 'Locks, traps, pickpocketing.'],
          ['Stealth (Agility)', 'Hiding and moving unseen.'],
          ['Streetwise (Cunning)', 'Finding your way around the underworld.'],
          ['Survival (Cunning)', 'Wilderness travel, tracking, handling animals.'],
          ['Vigilance (Willpower)', 'Being ready; initiative when surprised.'],
        ])}
        ${sub('Knowledge skills (all Intellect)')}
        ${tbl(['Skill', 'Covers'], [
          ['Core Worlds', 'The rich, settled centre of the galaxy.'],
          ['Education', 'Schooling: science, history, politics.'],
          ['Lore', 'Legends, ancient history, the Force and the Jedi.'],
          ['Outer Rim', 'Frontier worlds and lawless space.'],
          ['Underworld', 'Crime syndicates, black markets, gangs.'],
          ['Warfare', 'Tactics, militaries, fortifications. (Age of Rebellion)'],
          ['Xenology', 'Alien species, their biology and customs.'],
        ])}
        ${app('Tap any skill on the HUD or under Character › Skills to read what it does and send its dice to the tray.')}` },
    { id: 'social', group: 'character', title: 'Social Checks', tags: 'social charm coercion deception negotiation leadership opposed',
      body: `
        ${lead('Pick the skill that matches how you are going about it. The other person\'s skill sets the difficulty (see ' + see('opposed', 'Opposed checks') + ').')}
        ${tbl(['Your approach', 'Skill', 'Resisted with'], [
          ['Friendly persuasion', 'Charm', 'Cool'],
          ['Threats', 'Coercion', 'Discipline'],
          ['Lying', 'Deception', 'Discipline'],
          ['Bargaining', 'Negotiation', 'Negotiation or Cool'],
          ['Giving orders', 'Leadership', 'Discipline'],
        ])}
        ${sub('Reading the result')}
        ${tbl(['Result', 'Meaning'], [
          ['@SUCCESS@ with @ADVANTAGE@', 'They agree, and warm to you.'],
          ['@SUCCESS@ with @THREAT@', 'They agree, at a cost.'],
          ['@FAILURE@ with @ADVANTAGE@', 'They refuse, but let something useful slip.'],
          ['@FAILURE@ with @THREAT@', 'They refuse, and things get worse.'],
          ['@TRIUMPH@', 'A big concession, or a new ally.'],
          ['@DESPAIR@', 'An insult, a betrayal, or a trap.'],
        ])}` },
    { id: 'talents', group: 'character', title: 'Talents & Specializations', tags: 'talent tree specialization ranked passive active dedication force talent',
      body: `
        ${lead('Each specialization has a tree of 20 talents: five rows of four. You buy your way down it.')}
        ${ul([
          '<strong>Cost by row:</strong> 5, 10, 15, 20 and 25 XP from top to bottom.',
          '<strong>Follow the lines:</strong> any talent in the top row can be bought. Below that, you need a line to a talent you already own.',
          '<strong>Ranked talents</strong> (Toughened, Grit) can be bought again wherever they appear, in any tree, and each purchase adds a rank.',
          '<strong>Unranked talents</strong> are bought once. If another of your trees has the same one, it is already yours there at no cost.',
          '<strong>Passive</strong> talents are always on. <strong>Active</strong> talents say what they cost to use: an incidental, a maneuver or an action.',
          '<strong>Force talents</strong> only do anything once you have a Force rating.',
          '<strong>Dedication</strong>, at the bottom of every tree, raises one characteristic by 1. After creation it is the main way to raise one.',
        ])}
        ${sub('A new specialization')}
        ${p('Costs 10 XP times the number of specializations you will then have. One from outside your career costs 10 XP more. Its bonus career skills become career skills for you.')}
        ${app('Under Character › Talents, lit boxes are owned, outlined boxes can be bought now, and dim boxes are not yet reachable. Each tree\'s tab shows the XP you have put into it.')}` },
    { id: 'xp', group: 'character', title: 'Spending XP', tags: 'xp experience cost skill rank characteristic specialization force power',
      body: `
        ${tbl(['Buying', 'Cost'], [
          ['A career skill rank', '5 XP &times; the new rank (rank 3 costs 15)'],
          ['A non-career skill rank', 'The same, plus 5 XP'],
          ['A talent', '5 to 25 XP, by its row in the tree'],
          ['A new specialization', '10 XP &times; your new number of specializations (+10 if outside your career)'],
          ['A Force power', 'The cost printed on the power, then each upgrade\'s own cost'],
          ['A characteristic (creation only)', '10 XP &times; the new rating, one step at a time'],
        ])}
        ${ul([
          'Skills must be bought one rank at a time, and cannot go above rank 2 during character creation or above rank 5 ever.',
          'Characteristics cannot go above 5 at creation or above 6 ever. After creation the Dedication talent raises them, not XP.',
          'The GM usually awards 10 to 20 XP a session.',
        ])}
        ${app('The XP bar shows your balance on every tab where you spend it. Tap it to see where your XP went and every award and purchase.')}` },
    { id: 'gear', group: 'character', title: 'Gear, Encumbrance & Shopping', tags: 'gear encumbrance carry rarity restricted buy sell price hard points attachment equipped carried stowed loadout implant',
      body: `
        ${sub('Where your gear is')}
        ${ul([
          '<strong>Equipped</strong>: in hand or worn, ready to use. It counts toward encumbrance.',
          '<strong>Carried</strong>: on you, in a pack or a holster. It counts toward encumbrance.',
          '<strong>Stowed</strong>: left on the ship or at home. It weighs nothing, and you do not have it with you.',
          'An implant is <strong>Installed</strong> or not. Installed implants weigh nothing, and you can have one for each point of Brawn.',
          'On the Inventory tab, save an arrangement as a <strong>loadout</strong> (Combat, In town) and switch between them in one tap.',
        ])}
        ${sub('How much you can carry')}
        ${ul([
          'Your <strong>encumbrance threshold</strong> is 5 + Brawn, plus anything a backpack or similar adds.',
          'Armour you are wearing counts 3 less than its listed encumbrance.',
          'Over the threshold: add @SETBACK@ to every Brawn and Agility check for each point over. Over by your Brawn or more, and you also lose your free maneuver.',
        ])}
        ${sub('Finding and buying')}
        ${p('Common items can simply be bought. For anything rare, someone makes a Negotiation check (or Streetwise for the black market) against the item\'s rarity:')}
        ${tbl(['Rarity', '0-1', '2-3', '4-5', '6-7', '8-9', '10'], [
          ['Difficulty', 'Simple', 'Easy ' + D(1), 'Average ' + D(2), 'Hard ' + D(3), 'Daunting ' + D(4), 'Formidable ' + D(5)],
        ])}
        ${p('Remote or lawless places make things rarer. <strong>Restricted</strong> items (marked R) are illegal and always black market.')}
        ${sub('Selling')}
        ${p('By the book, a Negotiation check gets a quarter of the price with one @SUCCESS@, half with two, and three-quarters with three or more.')}
        ${sub('Attachments')}
        ${p('Weapons and armour have <strong>hard points</strong>. Each attachment uses some, and each is made for certain kinds of weapon or armour: a bipod goes on a rifle, not a shield. Mods on an attachment are added with Mechanics checks.')}
        ${app('The Market sells back at half price to keep things quick. The credit bar shows your balance; tap it for the full history. On the Gear page, an item\'s HP button lists only the attachments made for it; Remove takes one off again, frees its hard points, and asks whether it is refunded in full or sold used at half.')}` },
    { id: 'oms', group: 'character', title: 'Obligation, Duty & Morality', tags: 'obligation duty morality conflict session check d100 trigger paragon dark side contribution',
      body: `
        ${lead('Each game gives your character a tie to the wider story, checked every session.')}
        ${sub('Obligation (Edge of the Empire)')}
        ${ul([
          'What you owe: a debt, a bounty, a family, an oath. Each character has a value, and the group\'s values are added up into a chart of ranges.',
          'Before each session the GM rolls d100. <strong>Over the group\'s total:</strong> nothing happens.',
          '<strong>At or under the total:</strong> everyone\'s strain threshold is 1 lower this session. The character whose range was rolled loses 2 instead.',
          '<strong>Doubles</strong> (11, 22, 33...) double it: 2 for everyone, 4 for that character.',
          'Taking on more Obligation can buy extra XP or credits at creation, or favours in play. Paying it down is a goal in itself.',
        ])}
        ${sub('Duty (Age of Rebellion)')}
        ${ul([
          'What you do for the Alliance. It works like Obligation in reverse: it goes up as you succeed.',
          'Before each session the GM rolls d100 against the group\'s total Duty. <strong>At or under it:</strong> everyone\'s wound threshold is 1 higher this session, and 2 higher for the character whose range was rolled. Doubles double it.',
          'When the group\'s total passes 100, it resets to 0 and the group\'s <strong>Contribution rank</strong> goes up, bringing rewards from the Alliance.',
        ])}
        ${sub('Morality (Force and Destiny)')}
        ${ul([
          'A score from 0 to 100, starting at 50, with an emotional strength and weakness.',
          'During a session you earn <strong>Conflict</strong> for dark side pips you use and for acts against your conscience.',
          'At the end of the session roll d10 and subtract your Conflict. Positive: Morality goes up by that much. Negative: it goes down.',
          'If the GM triggered your Morality this session and you played to it, the change is doubled.',
          '<strong>Above 70</strong> you are a light side paragon, which helps the Destiny pool and your strain threshold. <strong>Below 30</strong> you fall to the dark side: your Force dice work in reverse, the Destiny pool suffers, and under 20 and 10 your strain threshold drops while your wound threshold rises.',
        ])}
        ${app('The session check panel on the HUD rolls d100 for Obligation or Duty and applies the threshold change until you end the session. For Morality it counts Conflict and rolls the d10.')}` },

    // ── The Force ───────────────────────────────────────────────────────
    { id: 'force', group: 'force', title: 'Force Rating & the Force Die', tags: 'force rating die pips light dark sensitive',
      body: `
        ${lead('Your <strong>Force rating</strong> is how many white @FORCE@ Force dice you roll. Most Force users start at 1.')}
        ${ul([
          'A Force die has 12 faces. Seven show dark side pips (six with one @DARK@, one with two) and five show light side pips (two with one @LIGHT@, three with two).',
          'So the dark side comes up more often, but the light side gives more when it does.',
          'You get a Force rating from a Force-sensitive career or specialization. It goes up only through the <strong>Force Rating</strong> talent, found deep in some trees.',
          'A Force die is never cancelled by other dice. You just read its pips.',
        ])}` },
    { id: 'forcepower', group: 'force', title: 'Using a Force Power', tags: 'force power check points activate action spend',
      body: `
        ${ol([
          'Using a power is an <strong>action</strong>. Roll Force dice equal to your Force rating (less any you have committed).',
          'Each @LIGHT@ gives you one <strong>Force point</strong> @FORCEPOINT@. Dark pips give nothing unless you choose to draw on them (see ' + see('darkside', 'The Dark Side') + ').',
          'Spend the points on the power: usually one or more for its <strong>basic effect</strong>, then more for each <strong>upgrade</strong> you own and want to add (extra range, more targets, more strength).',
          'Most upgrades can be paid for several times in one use if you have the points.',
        ])}
        ${ul([
          'Rolling no usable points just means nothing happens. You cannot "fail" beyond that.',
          'Some uses also need a skill check, rolled together with the Force dice: hurling an object with Move is a Discipline check, and swaying a mind with Influence is opposed by the target\'s Discipline. Both the check and the points must come through.',
        ])}
        ${app('Character › Force lists every power in plain words, with what each upgrade does and what it costs. The die on the HUD\'s Force Pool rolls the dice you have free.')}` },
    { id: 'darkside', group: 'force', title: 'The Dark Side: Strain & Conflict', tags: 'dark side pips strain conflict destiny flip temptation',
      body: `
        ${lead('Dark pips are always there for the taking, at a price.')}
        ${p('To use one or more @DARK@ as Force points, a light side character must:')}
        ${ul([
          'Flip one light side Destiny point to dark. If there is none to flip, you cannot use dark pips at all.',
          'Suffer <strong>strain</strong> equal to the number of dark pips used.',
          'In Force and Destiny, also take <strong>Conflict</strong> equal to the number of dark pips used.',
        ])}
        ${p('A character who has fallen to the dark side works the other way round: dark pips are free, and it is light pips that cost a Destiny point and strain.')}
        ${app('Count Conflict on the HUD\'s Morality panel during the session; End session rolls the d10 against it.')}` },
    { id: 'commit', group: 'force', title: 'Committing Force Dice', tags: 'commit force dice ongoing sustain enhance sense',
      body: `
        ${lead('Some effects stay on for as long as you hold part of your power in reserve.')}
        ${ul([
          'An ongoing effect says "commit @FORCE@". You set that many Force dice aside without rolling them.',
          'While they are committed your Force rating counts as that much lower, so you roll fewer dice for everything else.',
          'You can end the effect and take the dice back at the end of any of your turns.',
        ])}
        ${app('The Force Pool on the HUD tracks committed dice with its &minus; and + buttons, and its die only rolls the ones you have free.')}` },
    { id: 'upgrades', group: 'force', title: 'Power Upgrades', tags: 'upgrade strength magnitude duration range control mastery force power tree',
      body: `
        ${lead('A power is a small tree. Buy the basic power first, then upgrades that connect to something you own. Owning an upgrade lets you spend Force points on it when you use the power.')}
        ${tbl(['Upgrade', 'What it adds'], [
          ['Strength', 'A bigger effect: heavier objects, more wounds healed, a stronger push.'],
          ['Magnitude', 'More targets at once.'],
          ['Range', 'Reach one range band further.'],
          ['Duration', 'The effect lasts longer, or can be kept up.'],
          ['Control', 'A new way to use the power.'],
          ['Mastery', 'The power\'s capstone: its most dramatic use.'],
        ])}
        ${p('Each upgrade has its own XP cost, shown on its box, and usually costs one Force point each time you add it to a use of the power.')}` },

    // ── Ships & Vehicles ────────────────────────────────────────────────
    { id: 'vehicles', group: 'ships', title: 'Vehicle Stats', tags: 'vehicle ship silhouette speed handling defense armor hull trauma system strain',
      body: `
        ${tbl(['Stat', 'Meaning'], [
          ['Silhouette', 'Size. A speeder bike is 2, a starfighter 3, a light freighter 4, a capital ship 5 and up.'],
          ['Speed', 'Top speed, 0 to 6. Current speed can be anything up to it.'],
          ['Handling', 'Adds @BOOST@ (positive) or @SETBACK@ (negative) to piloting checks.'],
          ['Defence', 'Shields, by zone: fore and aft, plus port and starboard on big ships. Adds @SETBACK@ to attacks from that side.'],
          ['Armour', 'Soak for vehicles. One point is worth 10 soak on a person.'],
          ['Hull trauma', 'The vehicle\'s wounds.'],
          ['System strain', 'The vehicle\'s strain: overloaded systems and stressed engines.'],
          ['Hard points', 'Room for attachments.'],
        ])}
        ${p('<strong>Scale:</strong> vehicle weapons and armour work at ten times personal scale. One point of vehicle damage is 10 damage to a person, and a blaster rifle needs to do 10 damage to mark 1 on a speeder.')}` },
    { id: 'piloting', group: 'ships', title: 'Piloting: Maneuvers & Actions', tags: 'pilot maneuver action evasive stay on target punch it gain the advantage damage control',
      body: `
        ${sub('Pilot maneuvers')}
        ${tbl(['Maneuver', 'What it does'], [
          ['Accelerate / Decelerate', 'Change current speed by 1.'],
          ['Fly / Drive', 'Move. How far depends on speed.'],
          ['Evasive Maneuvers', 'Silhouette 1 to 4, speed 3+. Until your next turn, attacks against you are one upgrade harder, and so are your own attacks.'],
          ['Stay on Target', 'Silhouette 1 to 4, speed 3+. Until your next turn, your attacks gain one upgrade, and so do attacks against you.'],
          ['Punch It', 'Silhouette 1 to 4. Jump straight to top speed, taking 1 system strain for each point of speed gained.'],
        ])}
        ${p('A pilot gets one free pilot maneuver a turn. A second one costs the ship 2 system strain (silhouette 1 to 4) and the pilot 2 strain.')}
        ${sub('Crew maneuvers and actions')}
        ${tbl(['Who does what', 'Result'], [
          ['Angle Deflector Shields (maneuver)', 'Move 1 point of defence from one zone to another (see ' + see('deflectors', 'Deflector Shields') + ').'],
          ['Gain the Advantage (pilot action)', 'A piloting check to get on an enemy\'s tail: ignore its evasive penalties and choose which zone your shots hit.'],
          ['Damage Control (action)', 'A Mechanics check to remove 1 system strain per @SUCCESS@, or to patch hull trauma (once per encounter).'],
          ['Additional actions', 'Plot a course, co-pilot, jam comms, boost shields, scan the enemy, slice its systems, spoof missiles: each a skill check that helps the crew.'],
        ])}
        ${tbl(['Damage control', 'Difficulty'], [
          ['Strain or trauma at half the threshold or less', 'Easy ' + D(1)],
          ['Over half the threshold', 'Average ' + D(2)],
          ['Over the threshold', 'Hard ' + D(3)],
        ])}` },
    { id: 'deflectors', group: 'ships', title: 'Deflector Shields', tags: 'shield shields defense defence zone angle deflector fore aft port starboard',
      body: `
        ${lead('A ship\'s defence is split into zones. Each point in a zone adds @SETBACK@ to attacks that hit that side.')}
        ${ul([
          '<strong>Small craft</strong> (silhouette 4 and under) have two zones: fore and aft. The defender chooses which zone an attack hits.',
          '<strong>Big ships</strong> (silhouette 5 and up) have four: fore, aft, port and starboard. Where the two ships are decides which zone is hit.',
          'No zone can hold more than <strong>4</strong> points.',
          '<strong>Angle Deflector Shields</strong> is a maneuver for anyone at the shield controls: move 1 point of defence from one zone to another.',
        ])}
        ${app('Open a ship in the Hangar and tap a shield on its display to draw a point from it, then tap the shield to send it to. Reset shields puts them back to the factory setting.')}` },
    { id: 'hyperspace', group: 'ships', title: 'Hyperspace Travel', tags: 'hyperspace hyperdrive class jump travel time astrogation navicomputer route',
      body: `
        ${lead('How long a jump takes depends on how far it is and how fast the hyperdrive is. The GM sets the time; this table is the guide.')}
        ${tbl(['Distance', 'Time with a Class 1 hyperdrive'], [
          ['Within a sector', '10 to 24 hours'],
          ['Within a region', '10 to 72 hours'],
          ['Between regions', '3 days to 1 week'],
          ['Across the galaxy', '1 to 3 weeks'],
        ])}
        ${ul([
          '<strong>Multiply by the drive\'s class.</strong> Lower is faster: a Class 2 drive takes twice as long, a Class 3 three times.',
          'Most ships carry a slow <strong>backup hyperdrive</strong> for when the main one fails.',
          'Plotting the jump is an <strong>Astrogation</strong> check. A poor result, old charts or a troubled route can add time.',
        ])}
        ${app('On the Galaxy Map (Crew, then Galaxy Map), press Plot a jump and tap a world, or open a world and press Plot a jump here. The jump plan estimates the distance from the map, takes the hyperdrive from a ship in your Hangar, and shows the time. You can change either. Logging the jump writes the time into the journal. The Hyperspace map style shows the trade routes and the worlds on them.')}` },
    { id: 'shipcombat', group: 'ships', title: 'Vehicle Combat & Damage', tags: 'vehicle combat gunnery silhouette critical hit hull trauma breach crippled',
      body: `
        ${lead('Shooting from a vehicle is a Gunnery check. The difficulty comes from comparing sizes, not from range.')}
        ${tbl(['Your ship compared with the target', 'Difficulty'], [
          ['Two or more sizes smaller', 'Easy ' + D(1)],
          ['Same size, or one size either way', 'Average ' + D(2)],
          ['Two sizes larger', 'Hard ' + D(3)],
          ['Three sizes larger', 'Daunting ' + D(4)],
          ['Four or more sizes larger', 'Formidable ' + D(5)],
        ])}
        ${ul([
          'Add @SETBACK@ for the target\'s defence on the side you are shooting at.',
          'Damage = weapon damage + leftover @SUCCESS@, minus the target\'s armour. What is left is hull trauma.',
          'A <strong>Critical Hit</strong> works like a Critical Injury: pay the weapon\'s Crit rating in @ADVANTAGE@, roll d100, +10 for each one the ship already has.',
          '<strong>Hull trauma over the threshold:</strong> the ship takes a Critical Hit and is crippled: powerless and adrift. (Minor ships with nobody important aboard are simply destroyed.)',
          '<strong>System strain over the threshold:</strong> systems shut down. Speed drops to 0, shields fall and weapons go quiet until strain is brought back down.',
        ])}
        ${sub('Critical Hits')}
        ${ul([
          'Rolled on d100 when an attack pays the weapon\'s Crit rating, +10 for each Critical Hit the ship already has.',
          'The ship suffers it until it is repaired, even when the effect itself only lasted a round.',
          'Repair it with Damage Control: a Mechanics check at the difficulty the result lists. A failed repair can be tried again.',
        ])}
        ${app('Each ship card in the Hangar tracks hull trauma and system strain, and shows a breach or systems-down alert when one goes over its threshold. Open a card for its damage report, where Critical Hits are rolled and repaired, and its crew stations. Its shield display can be angled (see ' + see('deflectors', 'Deflector Shields') + ').')}` },

    // ── Running the Game ────────────────────────────────────────────────
    { id: 'adversaries', group: 'gm', title: 'Adversary Types', tags: 'minion rival nemesis adversary enemy npc group',
      body: `
        ${tbl(['Type', 'How they work'], [
          ['Minions', 'Stormtroopers, thugs, vermin. They act as one group in one initiative slot and share one pool of wounds: every time the damage passes another minion\'s threshold, one drops. The group\'s skill rank is the number of minions beyond the first. A Critical Injury just removes one minion. Strain counts as wounds.'],
          ['Rivals', 'Named, capable enemies. They have wounds but no strain track (strain counts as wounds) and go down when they pass their threshold.'],
          ['Nemeses', 'The villains. Built like player characters: wounds, strain, talents, and often the Adversary talent.'],
        ])}
        ${p('<strong>Adversary</strong> (a talent on tougher enemies): upgrade the difficulty of every attack against them once per rank.')}` },
    { id: 'fear', group: 'gm', title: 'Fear', tags: 'fear check discipline cool frightened terror',
      body: `
        ${lead('When something truly frightening happens, the GM can call for a fear check: usually Discipline, or Cool if you had time to brace for it.')}
        ${tbl(['How frightening', 'Difficulty'], [
          ['A little afraid: a tense standoff, a threat', 'Easy ' + D(1)],
          ['Afraid: outnumbered, a dangerous beast', 'Average ' + D(2)],
          ['Very afraid: death looks likely', 'Hard ' + D(3)],
          ['In mortal terror: a Sith Lord, a horror', 'Daunting ' + D(4) + ' or more, often upgraded'],
        ])}
        ${ul([
          '<strong>Fail:</strong> add @SETBACK@ to your checks for the scene, or worse on @THREAT@ and @DESPAIR@ (strain, hesitation, flight).',
          '<strong>Succeed:</strong> you hold your nerve. @ADVANTAGE@ can steady an ally with a @BOOST@.',
          'In Force and Destiny, a Force user who fails may take Conflict instead of the usual penalty.',
        ])}` },
    { id: 'gmtools', group: 'gm', title: 'GM Quick Tools', tags: 'gm ruling improvise boost setback upgrade',
      body: `
        ${lead('To rule on anything fast, set five things: the skill, the characteristic, the difficulty, any @BOOST@ or @SETBACK@, and what @THREAT@ or @DESPAIR@ would mean.')}
        ${tbl(['Adjust', 'When'], [
          ['Add @BOOST@', 'Good tools or a good plan, help from an ally, a distracted target, friendly ground, earlier @ADVANTAGE@ that set it up.'],
          ['Add @SETBACK@', 'Darkness, smoke or rain, bad footing, poor tools, injury or fear, haste, cover, missing information.'],
          ['Upgrade the difficulty', 'Failure would be dangerous, the opposition is highly trained, the attempt is reckless, or a Destiny point is spent.'],
        ])}
        ${ul([
          '<strong>Small facts:</strong> @ADVANTAGE@ can make a small thing true ("there is a control panel nearby") but not solve the scene. Save the big turns for @TRIUMPH@ and Destiny points.',
          '<strong>Keep it moving:</strong> success with @THREAT@ still succeeds, with a complication. Failure with @ADVANTAGE@ still fails, with a consolation. Every roll should change something.',
        ])}` },

    // ── Tools ───────────────────────────────────────────────────────────
    { id: 'aurebesh', group: 'tools', title: 'Aurebesh Decoder', tags: 'aurebesh alphabet script letters translate decode',
      body: () => `
        ${lead('The common script of the galaxy. Type to see your words in Aurebesh, or tap the letters below to spell out a sign you have seen and read it back.')}
        <div class="aure-io">
          <input class="contact-input aure-in" data-aure-in maxlength="48" placeholder="Type, or tap the letters" aria-label="Text to show in Aurebesh" autocomplete="off" spellcheck="false">
          <div class="aure-out" data-aure-out aria-hidden="true"></div>
        </div>
        <div class="aure-keys">${AUREK.map(([l, n]) =>
          `<button type="button" class="aure-key" data-aure-key="${l}" aria-label="${n} (${l.toUpperCase()})"><span class="aure-glyph" aria-hidden="true">${l}</span><span class="aure-name">${n}</span><span class="aure-lat" aria-hidden="true">${l.toUpperCase()}</span></button>`).join('')}
          <button type="button" class="aure-key aure-wide" data-aure-key=" ">Space</button>
          <button type="button" class="aure-key aure-wide" data-aure-key="back" aria-label="Delete the last letter">&#9003;</button>
        </div>` },
  ];

  const BY_ID = {};
  SECTIONS.forEach(s => { BY_ID[s.id] = s; });

  function bodyHtml(s) {
    return fmt(typeof s.body === 'function' ? s.body() : s.body);
  }
  // One rule, for the pop-up: its title, its group and its HTML (or null).
  function section(id) {
    const s = BY_ID[id];
    if (!s) return null;
    const g = GROUPS.find(x => x.id === s.group);
    return { id: s.id, title: s.title, group: g ? g.title : '', html: bodyHtml(s) };
  }
  // The small ? button other screens use to open a rule.
  function link(id, label) {
    const s = BY_ID[id];
    if (!s) return '';
    return `<button type="button" class="rule-link" data-rule="${id}" aria-label="Rules: ${esc(label || s.title)}" title="Rules: ${esc(label || s.title)}">?</button>`;
  }

  // Which rules are unfolded is kept by Sheet's card state (keyed "ref:id"),
  // like every other folding card, so it survives a redraw.
  const key = id => 'ref:' + id;
  let _scrollTo = '';
  // Land on the Holocron with this rule unfolded (the caller switches tabs).
  function open(id) {
    if (!BY_ID[id]) return;
    if (!Sheet.cardToggle(key(id)).open) Sheet.toggleCard(key(id));
    _scrollTo = id;
  }

  const plain = h => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').toLowerCase();

  function render(container) {
    const groups = GROUPS.map(g => {
      const secs = SECTIONS.filter(s => s.group === g.id).map(s => {
        const tg = Sheet.cardToggle(key(s.id), { inner: true });
        const html = bodyHtml(s);
        return `
          <div class="ref-sec${tg.cls}" id="ref-${s.id}"${tg.attrs} data-ref-text="${esc(plain(s.title + ' ' + (s.tags || '') + ' ' + html))}">
            <div class="ref-sec-title"><span>${s.title}</span>${tg.chev}</div>
            <div class="card-detail ref-body" data-no-toggle>${html}</div>
          </div>`;
      }).join('');
      return `<div class="sheet-panel ref-group" data-ref-group="${g.id}">
        <div class="sheet-panel-title">${g.title}</div>
        <p class="ref-group-blurb">${g.blurb}</p>
        ${secs}
      </div>`;
    }).join('');

    container.innerHTML = `
      <div class="step-header"><h2>Holocron</h2>
        <p>The rules at a glance, in plain words. Tap a rule to open it, or search for any word.</p></div>
      <div class="ref-search-row">
        <input type="search" class="contact-input ref-search" data-ref-search placeholder="Search the rules: soak, stimpack, doubles..." aria-label="Search the rules" autocomplete="off">
        <button type="button" class="btn btn-secondary btn-sm ref-fold-all" data-ref-fold>Fold all</button>
      </div>
      <div class="ref-none" hidden>No rule mentions that. Try another word.</div>
      <div class="ref-root">${groups}</div>`;

    const root = container.querySelector('.ref-root');
    const box = container.querySelector('[data-ref-search]');
    const none = container.querySelector('.ref-none');
    // Search: show only the rules that mention every word typed, unfolded.
    const search = () => {
      const words = box.value.toLowerCase().split(/\s+/).filter(Boolean);
      root.classList.toggle('ref-searching', words.length > 0);
      let shown = 0;
      root.querySelectorAll('.ref-group').forEach(g => {
        let any = false;
        g.querySelectorAll('.ref-sec').forEach(sec => {
          const hit = words.every(w => sec.dataset.refText.includes(w));
          sec.hidden = words.length > 0 && !hit;
          if (!sec.hidden) { any = true; shown++; }
        });
        g.hidden = !any;
      });
      none.hidden = shown > 0;
    };
    box.addEventListener('input', search);
    container.querySelector('[data-ref-fold]').addEventListener('click', () => {
      SECTIONS.forEach(s => { if (Sheet.cardToggle(key(s.id)).open) Sheet.toggleCard(key(s.id)); });
      root.querySelectorAll('.ref-sec.open').forEach(el => el.classList.remove('open'));
      box.value = '';
      search();
    });

    if (_scrollTo) {
      const el = container.querySelector('#ref-' + _scrollTo);
      _scrollTo = '';
      if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
    }
  }

  return { render, symbols, section, link, open };
})();
