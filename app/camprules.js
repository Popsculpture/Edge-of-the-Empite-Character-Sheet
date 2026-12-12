'use strict';
// A campaign's optional rules: what the GM has switched on or off for
// everyone in it. Kept in the table's shared state (state/rules), which the
// GM writes and every player reads.
//
//   features   parts of the app the GM can take away from the players:
//              the HoloNet, the Job Board, the Galaxy Map and the open
//              market (the Market's whole catalogue). On unless
//              the GM switches them off.
//   rules      optional rules from the books. Off unless the GM switches
//              them on. The app does not play them for anyone: a rule
//              that is on is listed for the players as in force. The ones
//              marked `house` go against the books, and the app does
//              follow those (sigSwap: wizard.js, sigCanChange).
//
// A player who is in no campaign, or whose campaign says nothing, has every
// feature. The summaries are this app's own words.
const CampRules = (() => {
  const FEATURES = [
    { key: 'holonet', name: 'HoloNet', about: 'Messages at the table: a channel for everyone and a private line between any two people.' },
    { key: 'jobs', name: 'Job Board', about: 'The jobs you post, on a tab of their own in each player\'s app.' },
    { key: 'map', name: 'Galaxy Map', about: 'Each character\'s map of the galaxy, with their jumps, their star logs and the points and pings you send from GM mode.' },
    { key: 'market', name: 'Open market', about: 'The whole catalogue in each player\'s Market. Switched off, they buy only from the shops you open to them.' },
    { key: 'moralityPlus', name: '+ Morality', about: 'Characters with a Force rating track Morality alongside their Obligation or Duty.' },
  ];
  const RULES = [
    { key: 'passive', name: 'Passive checks', source: 'Edge of the Empire Core Rulebook, p. 322',
      about: 'For an easy, low-stakes task, a character with more ranks in the skill than the check has difficulty dice can pass without rolling.' },
    { key: 'passiveInit', name: 'Passive initiative', source: 'Edge of the Empire Core Rulebook, p. 322',
      about: 'The turn order comes from ranks in Cool or Vigilance instead of a roll. Players win ties.' },
    { key: 'initOnce', name: 'Initiative once a session', source: 'Edge of the Empire Core Rulebook, pp. 322-323',
      about: 'Each player rolls Cool and Vigilance at the start of the session, and those results stand for every fight in it.' },
    { key: 'quickFight', name: 'One-check fights', source: 'Edge of the Empire Core Rulebook, p. 323',
      about: 'A fight the party is sure to win can be settled with one check each. The results only decide what it cost them and what they got out of it.' },
    { key: 'nemesisTwice', name: 'A lone Nemesis acts twice', source: 'Game Master\'s Kit',
      about: 'A Nemesis with no allies in the fight takes a second turn each round, at the end of the order.' },
    { key: 'socialStrain', name: 'Social strain', source: 'Far Horizons',
      about: 'Going past the strain threshold in an argument or negotiation means giving in to the other side, not passing out.' },
    { key: 'moralityRoll', name: 'Morality in the spotlight', source: 'Force and Destiny Core Rulebook, p. 323',
      about: 'At the start of a session the GM rolls d100. The character whose Morality is nearest the roll has their strength and weakness brought into play, and their Morality moves twice as far that session.' },
    { key: 'knights', name: 'Seasoned heroes', source: 'Force and Destiny Core Rulebook, p. 321',
      about: 'New characters start with 150 extra XP, for a campaign that begins with experienced characters.' },
    { key: 'sigSwap', house: true, name: 'Change signature abilities', source: 'House rule. Enter the Unknown, p. 34, makes the choice permanent',
      about: 'A character can unlearn a signature ability after spending XP on it, get that XP back, and choose again. Without this, a choice can only be taken back before any XP is spent on it, and XP spent on a signature ability cannot be refunded.' },
  ];
  // What is stored: every feature as true or false, and the keys of the
  // rules that are on, in the catalogue's order.
  function tidy(raw) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const f = r.features && typeof r.features === 'object' ? r.features : {};
    const on = new Set(Array.isArray(r.rules) ? r.rules : []);
    const features = {};
    FEATURES.forEach(x => { features[x.key] = f[x.key] !== false; });
    return { features, rules: RULES.filter(x => on.has(x.key)).map(x => x.key) };
  }
  const all = () => tidy(null);
  // One switch flipped: the new rules, ready to store.
  function flip(raw, key, on) {
    const t = tidy(raw);
    if (FEATURES.some(x => x.key === key)) t.features[key] = !!on;
    else if (RULES.some(x => x.key === key)) {
      const set = new Set(t.rules);
      if (on) set.add(key); else set.delete(key);
      t.rules = RULES.filter(x => set.has(x.key)).map(x => x.key);
    }
    return t;
  }
  const feature = (raw, key) => tidy(raw).features[key] !== false;
  const rulesOn = raw => tidy(raw).rules.map(k => RULES.find(x => x.key === k));
  const featuresOff = raw => { const t = tidy(raw); return FEATURES.filter(x => !t.features[x.key]); };
  return { FEATURES, RULES, tidy, all, flip, feature, rulesOn, featuresOff };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = CampRules;
