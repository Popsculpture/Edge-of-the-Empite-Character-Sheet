'use strict';
// The Dossiers tab's tools (drawn by app/gm.js): everything here makes
// things up, and nothing is kept here.
//
//   names(style, n)      names in the sound of a people (or a droid's
//                        designation), made from syllables
//   persona()            a demeanour, a quirk and a secret; plus a want and
//                        what an ally can offer the party
//   build(opts)          a whole dossier at once: a name, a personality and,
//                        unless asked for none, a stat block for the tier and
//                        role picked (minion, rival or nemesis; brute,
//                        soldier, slicer...), armed from the weapon list
//
// Every word of the tables is this app's own. Each maker takes an optional
// rnd() (0 to 1) so the tests can repeat a roll.
const Dossiers = (() => {
  const pickOf = (rnd, list) => list[Math.floor(rnd() * list.length) % list.length];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  // ── Names ──────────────────────────────────────────────────────────────
  // Each style: parts joined in order. An array in `first` or `last` is a
  // list of syllable lists, one picked from each.
  const STYLES = [
    { key: 'core', name: 'Human (Core Worlds)', species: 'Human',
      first: [['Ar', 'Bel', 'Cor', 'Da', 'El', 'Fen', 'Ga', 'Hal', 'Is', 'Jor', 'Ka', 'Le', 'Mar', 'Nel', 'Or', 'Pe', 'Ral', 'Sa', 'Te', 'Va', 'Wes', 'Ya', 'Zan'],
        ['', '', 'a', 'e', 'i', 'o', 'ri', 'la', 'ne'], ['n', 's', 'x', 'ra', 'ric', 'lin', 'na', 'dan', 'sa', 'ek', 'to', 'lle', 'vin', 'th']],
      last: [['Ast', 'Bran', 'Cald', 'Dar', 'Ev', 'Gall', 'Hart', 'Ivo', 'Kell', 'Lorr', 'Mott', 'Norr', 'Pell', 'Quin', 'Rask', 'Sorr', 'Tarr', 'Vex', 'Wynn', 'Brae'],
        ['', 'en', 'is', 'ov', 'ane', 'ick', 'ley', 'ari', 'ow', 'ett', 'os', 'ura']] },
    { key: 'rim', name: 'Human (Outer Rim)', species: 'Human', nick: 0.35,
      first: [['Bo', 'Cy', 'Dax', 'Edd', 'Fy', 'Gil', 'Hux', 'Jet', 'Kip', 'Lux', 'Mo', 'Nix', 'Pip', 'Rook', 'Sy', 'Tam', 'Vee', 'Wix', 'Zed', 'Ash'],
        ['', '', '', 'a', 'o', 'y', 'ie', 'en']],
      last: [['Dray', 'Fosk', 'Grell', 'Hask', 'Jandt', 'Kolb', 'Mudd', 'Noll', 'Pask', 'Rudd', 'Skeel', 'Tobb', 'Varn', 'Wexx', 'Yull'], ['', '', 'er', 'o', 'by', 'en']] },
    { key: 'twilek', name: 'Twi\'lek', species: 'Twi\'lek',
      first: [['Ay', 'Bi', 'Cha', 'Ha', 'La', 'Ni', 'Oo', 'Re', 'Se', 'Ty', 'Vi', 'Ze', 'Nu', 'Ka'], ['\''], ['la', 'ra', 'sa', 'na', 'ka', 'li', 'ri', 'ta', 'ndra', 'lla', 'mi', 'tes']] },
    { key: 'rodian', name: 'Rodian', species: 'Rodian',
      first: [['Gre', 'Ne', 'Pa', 'To', 'Wee', 'Ree', 'Do', 'Kee', 'Nee', 'Sko', 'Tii', 'Vee'], ['do', 'ko', 'vo', 'bo', 'tak', 'dak', 'lo', 'reet', 'nok', 'deel']] },
    { key: 'trando', name: 'Trandoshan', species: 'Trandoshan',
      first: [['Ss', 'Ks', 'Gr', 'Ts', 'Zr', 'Hss', 'Bos', 'Kr', 'Vss'], ['ak', 'ik', 'orr', 'esk', 'ash', 'ith', 'ok', 'ar'], ['', '', 'k', 'ssk', 'ul']] },
    { key: 'wookiee', name: 'Wookiee', species: 'Wookiee',
      first: [['Wa', 'Ra', 'Ka', 'Cho', 'Lo', 'Gr', 'Ro', 'Ta', 'Mu', 'Ha'], ['rr', 'aa', 'wh', 'kk', 'r'], ['akka', 'ooh', 'ikka', 'rr', 'ow', 'yyk', 'arr', 'ahh']] },
    { key: 'hutt', name: 'Hutt', species: 'Hutt',
      first: [['Bor', 'Go', 'Ja', 'Mo', 'Ne', 'Ra', 'Zo', 'Dur', 'Sor', 'Ko', 'Ul'], ['ga', 'ba', 'da', 'rra', 'mba', 'lla', 'sha'], ['', '', 'ro', 'ic', 'ilo']],
      last: [['Desi', 'Gorr', 'Anj', 'Besa', 'Shada', 'Kadu', 'Tagga'], ['lic', 'jic', 'dii', 'rra', 'ma']] },
    { key: 'mando', name: 'Mandalorian', species: 'Mandalorian Human',
      first: [['Ka', 'Ra', 'Ve', 'Bo', 'Ji', 'Ta', 'Ur', 'Sa', 'Mer', 'Tor'], ['rn', 'vok', 'den', 'ra', 'ss', 'lo', 'ran', 'ika', 'ek']],
      last: [['Vel', 'Kad', 'Bral', 'Tov', 'Skir', 'Vhett', 'Rau', 'Gher', 'Kyr'], ['ar', 'enn', 'ik', 'os', 'ad', 'ira', 'an']] },
    { key: 'alien', name: 'Other aliens', species: '',
      first: [['Bo', 'Kru', 'Ma', 'Te', 'Vo', 'Qa', 'Ul', 'Iss', 'Ny', 'Oxa', 'Phe', 'Xi', 'Yor', 'Gha', 'Ze'], ['', 'ren', 'loq', 'vash', 'dor', 'min', 'tal', 'zek', 'nu', 'thi'], ['', '', 'a', 'i', 'ux', 'ol']] },
    { key: 'droid', name: 'Droid', species: 'Droid' },
  ];
  // Spacer nicknames, for the Outer Rim (and any name, now and then).
  const NICKS = ['Two-Shot', 'Patch', 'Spanner', 'Red', 'Sixes', 'Chalk', 'Grit', 'Scrap', 'Smiles', 'Lucky', 'Dusty', 'Quiet', 'Slip', 'Hatch', 'Boots', 'Fuse', 'Ledger', 'Coil', 'Ember', 'Static'];
  // Other aliens to put a face on a quick build, beside the styles above.
  const MORE_SPECIES = ['Duros', 'Bothan', 'Zabrak', 'Gran', 'Weequay', 'Aqualish', 'Sullustan', 'Ithorian', 'Gand', 'Nikto', 'Devaronian', 'Kel Dor'];
  const LETTERS = 'ABCDEGHKLMRTVXZ';
  function droidName(rnd) {
    const L = () => LETTERS[Math.floor(rnd() * LETTERS.length) % LETTERS.length], D = () => Math.floor(rnd() * 10);
    const forms = [() => `${L()}${L()}-${D()}${D()}`, () => `${L()}${D()}-${L()}${D()}`, () => `${L()}${L()}-${D()}${L()}${D()}`, () => `${L()}-${D()}${D()}${D()}`];
    const id = pickOf(rnd, forms)();
    return rnd() < 0.3 ? `${id} ("${pickOf(rnd, NICKS)}")` : id;
  }
  const join = (rnd, parts) => cap(parts.map(list => pickOf(rnd, list)).join('').toLowerCase().replace(/^'+/, ''));
  const style = key => STYLES.find(s => s.key === key) || null;
  // The style that fits a species ('' when none does).
  function styleFor(species) {
    const s = String(species || '').toLowerCase();
    if (!s) return '';
    if (/droid/.test(s)) return 'droid';
    if (/mandalorian/.test(s)) return 'mando';
    if (/human|corellian/.test(s)) return 'core';
    const hit = STYLES.find(x => x.species && x.species.toLowerCase() === s);
    return hit ? hit.key : 'alien';
  }
  function name(key, rnd) {
    rnd = rnd || Math.random;
    const s = style(key) || pickOf(rnd, STYLES);
    if (s.key === 'droid') return droidName(rnd);
    let out = join(rnd, s.first);
    if (s.last && (s.key !== 'hutt' || rnd() < 0.5)) out += ' ' + join(rnd, s.last);
    if (rnd() < (s.nick || 0.08)) {
      const nick = `"${pickOf(rnd, NICKS)}"`;
      out = out.includes(' ') ? out.replace(' ', ` ${nick} `) : `${out} ${nick}`;
    }
    return out.slice(0, 60);
  }
  function names(key, n, rnd) {
    rnd = rnd || Math.random;
    const out = new Set();
    for (let i = 0; out.size < (n || 8) && i < 60; i++) out.add(name(key, rnd));
    return [...out];
  }

  // ── Personality ────────────────────────────────────────────────────────
  const DEMEANOUR = ['Gruff and short with everyone', 'Warm, chatty and hard to get away from', 'Nervous, always watching the door', 'Cold and precise',
    'Cheerfully crooked', 'Proud, and quick to take offence', 'Tired of all of it', 'Polite in a way that feels like a threat', 'Loud, boastful and generous',
    'Suspicious of every new face', 'Quietly kind', 'Ambitious and impatient', 'Deeply superstitious', 'Dry and sarcastic', 'Devout to a faith nobody else has heard of',
    'Easily bored', 'Fussy about every detail', 'Reckless, and proud of it', 'Grieving someone, and hiding it badly', 'Fearless, or very good at acting it'];
  const QUIRK = ['Counts credits out loud', 'Calls everyone "friend"', 'Never sits with their back to a door', 'Hums old spacer songs', 'Cleans a blaster while they talk',
    'Keeps a trinket from every deal', 'Refuses to shake hands', 'Tells long stories that go nowhere', 'Talks about themselves by name', 'Is always eating something',
    'Keeps a small pet in a pocket', 'Answers questions with questions', 'Quotes their mother constantly', 'Laughs at the wrong moments', 'Taps a rhythm on anything nearby',
    'Never gives a straight price', 'Corrects everyone\'s pronunciation', 'Lets a droid do the talking', 'Chews a stim-stick when nervous', 'Wears far too much jewellery'];
  const SECRET = ['Informs for the Empire', 'Owes a Hutt more than they could ever repay', 'Is not who their papers say', 'Skims from their employer',
    'Has a price on their head in another sector', 'Quietly helps the Rebellion', 'Is Force-sensitive and terrified of it', 'Once sold out a crew to save themselves',
    'Plans to betray their boss', 'Keeps a family hidden on another world', 'Made the last person who asked too many questions disappear', 'Is going broke and hiding it'];
  const WANTS = ['To pay off a debt before the wrong people collect it', 'A way off this planet', 'Revenge on a former partner', 'To keep a younger sibling safe',
    'A cut of whatever the party is up to', 'To be left alone', 'Respect from the local crime boss', 'To find a ship that went missing', 'To buy back a family heirloom',
    'Proof that a rival cheated them', 'To stay out of the Empire\'s sight', 'A cure for a sick friend', 'To win one big bet', 'A new identity', 'To keep an old secret buried',
    'To see the Empire bleed', 'Enough credits to retire', 'A seat at the table with the big players', 'To get even with a crooked official', 'To make a name for themselves'];
  const OFFERS = ['A safe place to lie low', 'Repairs at cost, no questions asked', 'Forged transponder codes', 'News of who is hiring', 'A buyer for hot cargo',
    'Medical help off the books', 'A quiet landing berth', 'Introductions to the local underworld', 'Slicing work at a fair price', 'Weapons, if the price is right',
    'A ride out of the system', 'Old star charts and back-door hyperspace routes', 'Word of Imperial patrols', 'Spare parts from a scrapyard', 'A loan, at a steep rate',
    'Someone to vouch for the party'];
  function persona(rnd) {
    rnd = rnd || Math.random;
    return { text: `${pickOf(rnd, DEMEANOUR)}. ${pickOf(rnd, QUIRK)}. Secret: ${pickOf(rnd, SECRET).replace(/^./, c => c.toLowerCase())}.`,
      wants: pickOf(rnd, WANTS), offers: pickOf(rnd, OFFERS) };
  }

  // ── Quick build ────────────────────────────────────────────────────────
  // Each role: the characteristics it leans on, its skills (best first), its
  // weapons by key in the weapon list (a sidearm for a nemesis), its armour
  // (soak it adds) and what else it carries.
  const ROLES = [
    { key: 'brute', name: 'Brute', about: 'Muscle that hits hard up close and shrugs off damage.', ch: ['br', 'will'],
      skills: ['Brawl', 'Melee', 'Coercion', 'Athletics', 'Resilience'], weapons: ['TRUNCH', 'VIBAX'], armour: 2, gear: ['Heavy padded jacket (+2 soak)'] },
    { key: 'soldier', name: 'Soldier', about: 'A trained trooper who fights as part of a squad.', ch: ['ag', 'br'],
      skills: ['Ranged - Heavy', 'Discipline', 'Athletics', 'Vigilance', 'Ranged - Light'], weapons: ['BLASTRIF', 'BLASTPIS'], armour: 2, gear: ['Combat armour (+2 soak)', 'Comlink', 'Two ration packs'] },
    { key: 'sharpshooter', name: 'Sharpshooter', about: 'Picks targets off from long range, then moves.', ch: ['ag', 'cun'],
      skills: ['Ranged - Heavy', 'Perception', 'Stealth', 'Vigilance', 'Cool'], weapons: ['SLUGRIF', 'BLASTHOLD'], armour: 1, gear: ['Camouflage cloak (+1 soak)', 'Macrobinoculars'] },
    { key: 'hunter', name: 'Bounty hunter', about: 'Tracks a mark across the sector and brings them in.', ch: ['ag', 'cun'],
      skills: ['Ranged - Light', 'Streetwise', 'Perception', 'Coercion', 'Survival'], weapons: ['BLASTPISHVY', 'VIBKN'], armour: 2, gear: ['Armoured flight suit (+2 soak)', 'Binders', 'Scanner goggles'] },
    { key: 'slicer', name: 'Slicer', about: 'Breaks into systems; avoids a fair fight.', ch: ['int', 'cun'],
      skills: ['Computers', 'Skulduggery', 'Mechanics', 'Streetwise', 'Ranged - Light'], weapons: ['BLASTHOLD', 'VIBKN'], armour: 0, gear: ['Slicer gear', 'Datapad', 'A spare identity chip'] },
    { key: 'pilot', name: 'Pilot', about: 'Happiest behind the controls of anything fast.', ch: ['ag', 'int'],
      skills: ['Piloting - Space', 'Piloting - Planetary', 'Gunnery', 'Cool', 'Astrogation'], weapons: ['BLASTPIS', 'VIBKN'], armour: 1, gear: ['Padded flight suit (+1 soak)', 'Ship\'s codes'] },
    { key: 'officer', name: 'Officer', about: 'Gives the orders, and makes others fight better.', ch: ['pr', 'will'],
      skills: ['Leadership', 'Discipline', 'Ranged - Light', 'Cool', 'Warfare'], weapons: ['BLASTPIS', 'VIBKN'], armour: 1, def: 1, gear: ['Uniform with a light vest (+1 soak)', 'Code cylinder', 'Comlink'] },
    { key: 'fixer', name: 'Fixer', about: 'Knows everyone, owes no one, and has a deal for you.', ch: ['pr', 'cun'],
      skills: ['Negotiation', 'Deception', 'Charm', 'Streetwise', 'Underworld'], weapons: ['BLASTHOLD', 'VIBKN'], armour: 0, gear: ['Fine clothes', 'Credit chips', 'A dozen comm codes'] },
    { key: 'scout', name: 'Scout', about: 'At home in the wilds, and hard to sneak up on.', ch: ['cun', 'ag'],
      skills: ['Survival', 'Perception', 'Stealth', 'Athletics', 'Ranged - Heavy'], weapons: ['BLASTCARB', 'VIBKN'], armour: 1, gear: ['Weatherproof gear (+1 soak)', 'Survival kit', 'Glow rod'] },
    { key: 'medic', name: 'Medic', about: 'Patches up the wounded, friend or foe.', ch: ['int', 'will'],
      skills: ['Medicine', 'Xenology', 'Cool', 'Vigilance', 'Ranged - Light'], weapons: ['BLASTHOLD', 'VIBKN'], armour: 0, gear: ['Medpac', 'Three stimpacks'] },
    { key: 'official', name: 'Official', about: 'Paperwork, permits and power: a bureaucrat or noble.', ch: ['pr', 'int'],
      skills: ['Negotiation', 'Charm', 'Core Worlds', 'Leadership', 'Cool'], weapons: ['BLASTHOLD', 'VIBKN'], armour: 0, gear: ['Fine robes', 'Official seal', 'Datapad of permits'] },
  ];
  const TIERS = { minion: 'Minion', rival: 'Rival', nemesis: 'Nemesis' };
  const CHS = ['br', 'ag', 'int', 'cun', 'will', 'pr'];
  // One of the weapon list's weapons as a stat block carries it: melee and
  // brawl damage is added to Brawn, so the block shows the total.
  function weaponFor(key, br) {
    const w = ((typeof SW !== 'undefined' && SW.weapons) || []).find(x => x.key === key);
    if (!w) return null;
    const dmg = w.damageType === 'add' ? br + (+w.damage || 0) : +w.damage || 0;
    return { name: w.name, skill: w.skill || '', dmg, crit: w.crit == null ? null : w.crit, range: w.range || '',
      qualities: (w.qualities || []).map(q => (q.name || q.key) + (q.count ? ' ' + q.count : '')).join(', ') };
  }
  function statsFor(tier, role, rnd) {
    const ch = {};
    CHS.forEach(k => { ch[k] = 2; });
    const [main, second] = role.ch;
    const others = CHS.filter(k => !role.ch.includes(k));
    if (tier === 'minion') { ch[main] = 3; ch[pickOf(rnd, others)] = 1; }
    else if (tier === 'rival') { ch[main] = 3; ch[second] = 3; ch[pickOf(rnd, others)] = 1; }
    else { ch[main] = 4; ch[second] = 3; ch[pickOf(rnd, others)] = 3; }
    const ranks = tier === 'minion' ? [null, null, null] : tier === 'rival' ? [2, 2, 1, 1] : [3, 3, 2, 2, 2];
    const skills = role.skills.slice(0, ranks.length).map((s, i) => [s, ranks[i]]);
    if (tier === 'nemesis' && !role.skills.includes('Vigilance')) skills.push(['Vigilance', 2]);
    const weapons = (tier === 'nemesis' ? role.weapons : role.weapons.slice(0, 1)).map(k => weaponFor(k, ch.br)).filter(Boolean);
    return {
      tier, ch,
      soak: ch.br + (role.armour || 0),
      wounds: tier === 'minion' ? ch.br + 2 : tier === 'rival' ? 9 + ch.br : 12 + ch.br + ch.will,
      strain: tier === 'nemesis' ? 10 + ch.will : null,
      defM: (role.def || 0) + (tier === 'nemesis' ? 1 : 0), defR: (role.def || 0) + (tier === 'nemesis' ? 1 : 0),
      silhouette: null, skills,
      talents: tier === 'nemesis' ? [['Adversary', 2]] : tier === 'rival' && role.armour >= 2 ? [['Adversary', 1]] : [],
      abilities: [], weapons, gear: role.gear.slice(),
    };
  }
  // A new dossier, all at once. opts: tier ('' for no stat block), role and
  // species (each '' for any). Gives the record's fields, without an id.
  function build(opts, rnd) {
    rnd = rnd || Math.random;
    opts = opts || {};
    const role = ROLES.find(r => r.key === opts.role) || pickOf(rnd, ROLES);
    let species = String(opts.species || '');
    if (!species) {
      const pool = STYLES.filter(s => s.species).map(s => s.species).concat(['Human', 'Human', 'Human'], MORE_SPECIES);
      species = pickOf(rnd, pool);
    }
    const p = persona(rnd);
    const tier = TIERS[opts.tier] ? opts.tier : '';
    return {
      name: name(styleFor(species), rnd), species, role: role.name, kind: /droid/i.test(species) ? 'droid' : 'living',
      persona: p.text, wants: p.wants, offers: opts.list === 'ally' ? p.offers : '',
      stats: tier ? statsFor(tier, role, rnd) : null,
    };
  }
  return { STYLES, ROLES, TIERS, MORE_SPECIES, name, names, styleFor, persona, build, statsFor, weaponFor };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Dossiers;
