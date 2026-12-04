'use strict';
// The Dossiers tab's tools (drawn by app/gm.js): everything here makes
// things up, and nothing is kept here.
//
//   names(style, n)      names in the sound of a people (or a droid's
//                        designation), each rolled part by part from that
//                        people's own pools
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
  // Each people has its own pools, and a name is rolled one part at a time,
  // a die for each: the given name, then a family or clan name, and for
  // some a third or fourth part (a Hutt's clan and family, an Ithorian's
  // herd, a spacer's nickname). A part with a `chance` is only there when
  // its die comes up; `sep` is what joins it to the name so far (a space
  // unless said). A pool of lists is syllables, one picked from each.
  // Every name here is this app's own invention.
  const NICKS = ['Two-Shot', 'Patch', 'Spanner', 'Red', 'Sixes', 'Chalk', 'Grit', 'Scrap', 'Smiles', 'Lucky', 'Dusty', 'Quiet', 'Slip', 'Hatch', 'Boots', 'Fuse', 'Ledger', 'Coil', 'Ember', 'Static',
    'Knuckles', 'Rivet', 'Snake-Eyes', 'Tinker', 'Hush', 'Cinders', 'Ratchet', 'Longshot'];
  const W = s => s.split(' ');
  const CORE_LAST = W('Asterly Bramwell Calloway Daventry Everholt Faraday Grantham Holloway Iversen Kestrel Lockridge Marlow Northam Pellham Ravensworth Sterling Thorne Vantress Whitlock Ashgrove Corvane Delacourt Merriden Tallis');
  const STYLES = [
    { key: 'core', name: 'Human (Core Worlds)', species: 'Human', nick: 0.04, parts: [
      { pool: W('Alder Brannick Celise Darian Elsbeth Ferris Gavrel Halden Isolde Jorran Kesia Lysander Maren Nevin Orsella Perrin Quillon Rhosan Seren Talia Varek Wynne Aurel Cassia Edric Liora') },
      { pool: CORE_LAST },
      { pool: CORE_LAST, chance: 0.15, sep: '-' }] },          // an old family's double name
    { key: 'rim', name: 'Human (Outer Rim)', species: 'Human', nick: 0.35, parts: [
      { pool: W('Bodie Cass Dax Edda Fitch Gil Hask Jessa Kip Lark Mags Nyle Pell Rook Sully Tam Vex Wren Zeke Ashe Bram Dell Jory Tibb') },
      { pool: W('Drayby Fosk Grell Haskett Jandt Kolby Mudd Nollan Pask Ruddock Skeel Tobbin Varn Wexley Yull Cobb Dunmore Garrow Brack Sallow Tulley Rusk') }] },
    { key: 'aqualish', name: 'Aqualish', species: 'Aqualish', parts: [
      { pool: W('Gorvo Ploon Dukka Bisso Tavvo Mubba Krell Snoob Vadda Huggo Okko Rubbo Glubb Tossk Wabbo Drekk') },
      { pool: W('Baboss Gattro Mullen Ployk Serrab Tunkko Vogga Wubbin Kroddo Sulgar Pobbet Grummel'), chance: 0.7 }] },
    { key: 'bothan', name: 'Bothan', species: 'Bothan', parts: [
      { pool: W('Kevrik Tarsa Melk Ashka Vorr Dren Tylla Breska Korlo Essen Haskin Sorra Ivrek Javva Nolla Teskan Rilla Fenn') },
      { pool: W("Bel'tra Fey'shan Kres'ta Vor'lyn Mel'sor Dar'kesh Tey'lan Sor'veth Ko'rissa Ash'val Bre'kor Lan'tessa Ves'kar Tor'ella") }] },
    { key: 'devaronian', name: 'Devaronian', species: 'Devaronian', parts: [
      { pool: W('Vilmar Kessic Torvin Dhessa Merrik Gavron Ilyss Rakes Saveen Thorrek Volka Zaron Brisk Nethis Orvane Kavrin') },
      { pool: W('Grevassa Taalkor Morrovic Dravoss Kelvane Sarnath Ulvarre Bexton Haddrix Sorrovel Vantik Feyrass') }] },
    { key: 'duros', name: 'Duros', species: 'Duros', parts: [
      { pool: W('Cadro Bannik Teem Ondo Vessik Kaddar Ruul Sorrak Neep Tallo Boshk Iddik Vemm Lorvo Doshk Ebbin') },
      { pool: W('Tarbane Nesh Vorral Kesk Bodari Lekko Murro Sabane Teshik Vandrel Orrik Pesk Delvane Gorrane') }] },
    { key: 'gand', name: 'Gand', species: 'Gand', parts: [
      { pool: W('Zuvvo Ghessk Tuuk Orvek Rhaask Vyrr Kesst Puusk Iskko Thuuz Moovek Garrsk Zhoot Ulvvik') },
      { pool: W('Zhannar Uskivv Teroszk Vaank Hrooz Kessirr Ozzhal Druusk Phaazz Yuvvek'), chance: 0.5 },
      { pool: ['the Seeker', 'Who-Watches', 'the Patient', 'of the Mists', 'the Tracker', 'Far-Seer'], chance: 0.2 }] },   // a title earned on the hunt
    { key: 'gran', name: 'Gran', species: 'Gran', parts: [
      { pool: W('Tobbo Neerik Gaavo Hobbal Mutto Rebbo Seelo Dovvan Kaabo Lomma Peevo Teeba Vobbin Wenno') },
      { pool: W('Hoddrin Kaaboss Meelor Nobbrik Rakkovan Seebol Tarrok Voomar Gebbish Lummok Paavon Deebo') }] },
    { key: 'hutt', name: 'Hutt', species: 'Hutt', parts: [
      { pool: W('Gorrba Zoruga Mobba Neshka Ragga Dulla Sorrbo Kodda Ulgar Bogga Jirro Mozzo Tagra Grubba Vorra Shabba Oggra Dezzo') },
      { pool: W('Dolorrga Vensadii Kurbaraa Hessilic Morradii Talgunja Ursiddic Belloga Zhadaal Orramic Gruddalic Pashadii'), chance: 0.75 },   // the clan
      { pool: W('Tiraa Gorrdu Mazzic Volla Rennu Dhassa Kubba Orruk Sabba Juuro'), chance: 0.5 },   // the family within it
      { pool: ['the Hutt', 'the Magnificent', 'the Elder', 'the Generous'], chance: 0.15 }] },
    { key: 'ithorian', name: 'Ithorian', species: 'Ithorian', parts: [
      { pool: W('Aalu Ooren Taamo Lehwa Muunar Saleeh Waavi Eelon Hooli Nuuma Raahan Ulaan Ommeli Fawaan') },
      { pool: W('Nedaan Toowa Halaal Moorun Saawey Leethan Vuulan Ohran Teelowa Mahaali') },
      { pool: ['of the Ommaraa herd', 'of the Teeluun herd', 'of the Waahra herd', 'of the Saalvo herd', 'of the Hollowind herd', 'of the Greenrise herd'], chance: 0.3 }] },
    { key: 'keldor', name: 'Kel Dor', species: 'Kel Dor', parts: [
      { pool: W('Pho Tal Gev Ruun Kosh Dal Mev Sil Bok Voh Lun Tek Ahn Zeel') },
      { pool: W('Taakon Ruveen Soshaan Maakor Kelleen Dhoon Vaasko Lorkhan Teshaal Baraan') }] },
    { key: 'mando', name: 'Mandalorian', species: 'Mandalorian Human', parts: [
      { pool: W('Kaern Ravok Veden Borra Jiska Taran Urros Sarika Merrek Torvan Aldra Davik Gerra Kyrisa Ressa Tovan Vhenna Brask') },
      { pool: W('Vellar Kadros Bralen Tovik Skiradd Vhettan Rauvik Gherrin Kyrsar Ordessa Dravek Haalen Kotyr Bevrin') },
      { pool: ['of Clan Vellar', 'of Clan Kadros', 'of Clan Skiradd', 'of Clan Ordessa', 'of Clan Kotyr', 'of House Bevrin'], chance: 0.12 }] },
    { key: 'nikto', name: 'Nikto', species: 'Nikto', parts: [
      { pool: W('Kurrk Vessk Morg Tuhr Gekko Rusk Saal Drogg Phurr Kenn Varg Ozz Thakk Brool') },
      { pool: W('Morrnik Tesskar Grull Vonnak Duur Kaazh Rekkot Shuul Vagga Toorsk'), chance: 0.6 }] },
    { key: 'rodian', name: 'Rodian', species: 'Rodian', parts: [
      { pool: W('Neebo Pakko Tevdo Weeska Reesko Dovok Keelan Navreet Skotto Tiidak Veebo Hoddak Leelo Bryko Saddo Wekko Nuvvo Teevik') },
      { pool: W("Taaneek Rees'dak Vodaan Kittoro Boshaav Nedoro Pelleek Tavrosk Deekon Muuvo Sarreet Gweebo"), chance: 0.7 }] },
    { key: 'sullustan', name: 'Sullustan', species: 'Sullustan', parts: [
      { pool: W('Dunno Tebb Lanna Mirrin Sunn Beebo Nessa Turrn Ebbo Kibbs Rennu Dabbi Sibbo Tunna') },
      { pool: W('Nubbik Daruun Tessb Mennol Sorrb Bayyo Livvik Tunn Gubbet Hennib') }] },
    { key: 'trando', name: 'Trandoshan', species: 'Trandoshan', parts: [
      { pool: W('Ssarik Kessk Grosh Tsavik Zrakka Hssiss Krasht Vssorr Gaarsk Tsillok Rrask Sskeer Drassk Kossak Thrakk Ussak') },
      { pool: W('Ssalaka Krevvik Hossk Tarrsk Vozzak Grissak Sskolar Zhavek'), chance: 0.35 }] },
    { key: 'twilek', name: 'Twi\'lek', species: 'Twi\'lek', parts: [
      { pool: W("Aleela Bri'sa Chalaya Dren'ka Eshla Hessa Ilani Kesh'ra Lyshaa Mi'thra Nalla Oryssa Rhyla Sen'ta Tayli Vessra Yennil Zhora Kalec Ro'mah") },
      { pool: W('Venari Dossla Kreyan Nissar Oronne Selvhar Talasq Vashti Lekkuran Ryllai Coviss Eldaro'), chance: 0.6 }] },   // the clan
    { key: 'weequay', name: 'Weequay', species: 'Weequay', parts: [
      { pool: W('Dorrak Khegg Lutt Morrak Ruuk Sekka Tuvvo Yarrgh Brakk Joggo Narsk Ottra Hekk Vurro') },
      { pool: W('Arrkosh Daggrin Fesskar Ghuul Korrvat Oskaar Treggun Vashh'), chance: 0.4 }] },
    { key: 'wookiee', name: 'Wookiee', species: 'Wookiee', parts: [
      { pool: W('Rawrrak Gorrowa Tarrakk Lowwrah Chorrba Wahrrok Mulakka Hrrowan Rookarr Kallahh Arrhuun Yowwakka Grrallo Tahwoor Shyrrba Wurrakk Okkarrah Rawhaan') },
      { pool: W('Akkaruu Hrrunnak Woorlakk Tchowa Rrrgan Kowarra Ahrrnu Gwahhr'), chance: 0.35 }] },   // the family line
    { key: 'zabrak', name: 'Zabrak', species: 'Zabrak', parts: [
      { pool: W('Maarek Kessra Dovan Rianna Tarvik Saalo Edrek Valla Koros Nyssa Garrik Hessa Jorek Tyrra Zarel Breya') },
      { pool: W('Varo Toreth Kandir Morrovan Iskar Desharo Valkis Orvanne Teroth Dralis Ruvak Saarkos') }] },
    { key: 'alien', name: 'Other aliens', species: '', parts: [
      { pool: [['Bo', 'Kru', 'Ma', 'Te', 'Vo', 'Qa', 'Ul', 'Iss', 'Ny', 'Oxa', 'Phe', 'Xi', 'Yor', 'Gha', 'Ze'], ['', 'ren', 'loq', 'vash', 'dor', 'min', 'tal', 'zek', 'nu', 'thi'], ['', '', 'a', 'i', 'ux', 'ol']] },
      { pool: [['Ta', 'Vro', 'Ess', 'Mo', 'Ki', 'Durr', 'Sa', 'Yl'], ['ven', 'qor', 'ith', 'ma', 'zul', 'rak']], chance: 0.5 }] },
    { key: 'droid', name: 'Droid', species: 'Droid' },
  ];
  // Other aliens to put a face on a quick build, beside the peoples above.
  const MORE_SPECIES = [];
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
  // One roll of a style's dice: each part in turn, then perhaps a nickname
  // after the given name.
  function name(key, rnd) {
    rnd = rnd || Math.random;
    const s = style(key) || pickOf(rnd, STYLES);
    if (s.key === 'droid') return droidName(rnd);
    const got = [];
    for (const p of s.parts) {
      if (p.chance != null && rnd() >= p.chance) continue;
      const word = Array.isArray(p.pool[0]) ? join(rnd, p.pool) : pickOf(rnd, p.pool);
      if (got.length && got[got.length - 1].word === word) continue;   // no "Thorne-Thorne"
      got.push({ word, sep: p.sep || ' ' });
    }
    let out = got.map((g, i) => (i ? g.sep : '') + g.word).join('');
    if (rnd() < (s.nick != null ? s.nick : 0.05)) {
      const nick = `"${pickOf(rnd, NICKS)}"`, first = got[0].word;
      out = got.length > 1 ? first + ' ' + nick + out.slice(first.length) : `${out} ${nick}`;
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
      name: name(/^human$/i.test(species) && rnd() < 0.4 ? 'rim' : styleFor(species), rnd), species, role: role.name, kind: /droid/i.test(species) ? 'droid' : 'living',
      persona: p.text, wants: p.wants, offers: opts.list === 'ally' ? p.offers : '',
      stats: tier ? statsFor(tier, role, rnd) : null,
    };
  }
  return { STYLES, ROLES, TIERS, MORE_SPECIES, name, names, styleFor, persona, build, statsFor, weaponFor };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Dossiers;
