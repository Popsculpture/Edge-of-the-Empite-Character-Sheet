'use strict';
// Storefronts: the shops a GM stocks and opens to the players.
//
// A shop: {id, name, kind, blurb, adjust, items, from}
//   kind     'legal' | 'shady' | 'illegal'
//   adjust   a shop-wide change to the listed price, in percent (-90 to +400)
//   items    [{cat, key, price}]: cat is weapon, armor, gear or ship (a key
//            in SW.weapons, SW.armor, SW.gear or SW.vehicles); price is the
//            GM's own figure for that item (null: the list price, adjusted)
//   from     the ready-made vendor it was started from ('' for none)
// Stock never runs out. The GM keeps shops in the library (app/gm.js), so
// every campaign has them, and opens some to a campaign's players through
// the table's shared state (state/shops).
//
// The ready-made vendors pick their stock from the catalogue by rule, so
// new books' items find their way in. Every name and line here is this
// app's own.
const Shops = (() => {
  const KINDS = [
    { key: 'legal', name: 'Legal', about: 'A licensed business that keeps to the law.' },
    { key: 'shady', name: 'Shady', about: 'Not quite above board: no questions asked, and some goods with a past.' },
    { key: 'illegal', name: 'Illegal', about: 'Contraband: a black market that would close if the authorities found it.' },
  ];
  const CATS = ['weapon', 'armor', 'gear', 'ship'];
  const LIMITS = { name: 60, blurb: 300, items: 120 };
  const MAX_DEPLOYED = 8;
  const str = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
  const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v) || 0));

  // ── The catalogue ──────────────────────────────────────────────────────
  const SW_ = () => (typeof SW !== 'undefined' ? SW : {});
  const LISTS = { weapon: 'weapons', armor: 'armor', gear: 'gear', ship: 'vehicles' };
  const listOf = cat => SW_()[LISTS[cat]] || [];
  const itemOf = (cat, key) => listOf(cat).find(it => it.key === key) || null;
  const priced = it => typeof it.price === 'number' && it.price > 0;
  const rar = it => (typeof it.rarity === 'number' ? it.rarity : 10);
  const type = t => it => it.type === t;
  const types = (...t) => it => t.includes(it.type);
  const skill = (...s) => it => s.includes(it.skill);
  const armorHas = c => it => (it.categories || []).includes(c);
  const and = (...f) => it => f.every(g => g(it));
  const not = f => it => !f(it);
  const legalOnly = it => !it.restricted;
  const upTo = n => it => rar(it) <= n;

  // The ready-made vendors. Each group is one part of the stock; they take
  // turns, so every part shows. size: how many items the shop carries.
  const VENDORS = [
    { key: 'general', name: 'Dockside Provisions', kind: 'legal', adjust: 0, size: 24,
      blurb: 'Everything a crew forgets to pack: ration bars, glow rods, comlinks and spare power packs.',
      groups: [['gear', and(types('Survival', 'Carrying/Storage'), legalOnly, upTo(4))], ['gear', and(type('Communications'), legalOnly, upTo(4))],
        ['gear', and(types('Medical', 'Reloads/Ammo'), legalOnly, upTo(3))]] },
    { key: 'arms', name: 'Licensed Arms Counter', kind: 'legal', adjust: 0, size: 20,
      blurb: 'Sidearms and rifles, every one with its permit stamped. The clerk checks your papers twice.',
      groups: [['weapon', and(skill('Ranged - Light'), types('Energy Weapon', 'Slugthrower'), legalOnly, upTo(6))],
        ['weapon', and(skill('Ranged - Heavy'), types('Energy Weapon', 'Slugthrower'), legalOnly, upTo(6))],
        ['gear', and(type('Reloads/Ammo'), legalOnly)]] },
    { key: 'blades', name: 'The Honest Edge', kind: 'legal', adjust: 0, size: 16,
      blurb: 'Knives, staves, knuckle-dusters and vibro-weapons, sharpened while you wait.',
      groups: [['weapon', and(skill('Melee'), not(type('Lightsaber')), legalOnly, upTo(7))], ['weapon', and(skill('Brawl'), legalOnly, upTo(7))],
        ['weapon', and(type('Thrown'), legalOnly)]] },
    { key: 'armour', name: 'Plate and Weave', kind: 'legal', adjust: 0, size: 16,
      blurb: 'Padded jackets, blast vests and the odd suit of plate, fitted on the spot.',
      groups: [['armor', and(legalOnly, upTo(5), not(armorHas('Heavy')))], ['armor', and(legalOnly, upTo(7))]] },
    { key: 'clinic', name: 'Bacta Bay Clinic Supply', kind: 'legal', adjust: 10, size: 18,
      blurb: 'Medpacs, stimpacks, antidotes and replacement limbs, sold by a droid with a gentle voice.',
      groups: [['gear', and(types('Medical', 'Antidotes'), legalOnly)], ['gear', and(type('Cybernetics'), legalOnly, upTo(6))]] },
    { key: 'tech', name: 'Circuit and Spanner', kind: 'legal', adjust: 0, size: 24,
      blurb: 'Toolkits, scanners, datapads and remotes, with a workbench out back for repairs.',
      groups: [['gear', and(type('Tools/Electronics'), legalOnly, upTo(5))], ['gear', and(types('Construction/Salvage Tools', 'Remotes'), legalOnly)],
        ['gear', and(type('Detection/Surveillance Devices'), legalOnly, upTo(5))]] },
    { key: 'droids', name: 'Second-Hand Droid Lot', kind: 'legal', adjust: -10, size: 14,
      blurb: 'Rows of droids with fresh memory wipes and only a few dents. Restraining bolts included.',
      groups: [['gear', and(type('Droids'), legalOnly, upTo(7))]] },
    { key: 'outfitter', name: 'Trailhead Outfitters', kind: 'legal', adjust: 5, size: 20,
      blurb: 'For the wilds: tents, breath masks, hunting rifles, and mounts in the pen behind the shop.',
      groups: [['gear', and(types('Survival', 'Carrying/Storage'), legalOnly)], ['weapon', and(type('Slugthrower'), legalOnly, upTo(5))],
        ['gear', and(types('Riding Beasts', 'Trainable Beasts'), legalOnly, upTo(6))]] },
    { key: 'speeders', name: 'Speeder Row', kind: 'legal', adjust: 0, size: 14,
      blurb: 'Landspeeders, swoops and speeder bikes, each one test-flown by the owner. Mostly.',
      groups: [['ship', and(types('Landspeeder', 'Speeder Bike', 'Swoop'), legalOnly, priced)], ['ship', and(types('Airspeeder', 'Personal Speeder', 'Speeder Truck'), legalOnly, priced)]] },
    { key: 'shipyard', name: 'Starport Used Ships', kind: 'legal', adjust: -5, size: 12,
      blurb: 'Freighters, shuttles and a starfighter or two, with clean registrations and honest logbooks.',
      groups: [['ship', and(types('Light Freighter', 'Freighter', 'Shuttle'), legalOnly, priced)], ['ship', and(types('Starfighter', 'Yacht', 'Scout Ship', 'Courier'), legalOnly, priced)]] },
    { key: 'hunters', name: 'The Bounty Board Armoury', kind: 'shady', adjust: 15, size: 20,
      blurb: 'Binders, trackers and rifles for people who bring others in. The owner never asks who.',
      groups: [['gear', and(types('Security/Espionage', 'Detection/Surveillance Devices'), upTo(7))], ['weapon', and(skill('Ranged - Heavy', 'Ranged - Light'), upTo(7))],
        ['armor', upTo(6)]] },
    { key: 'fence', name: 'No Questions Pawn', kind: 'shady', adjust: -20, size: 24,
      blurb: 'A bit of everything at a fair price. Some of it is still warm from its last owner.',
      groups: [['weapon', and(skill('Ranged - Light', 'Melee'), upTo(6))], ['gear', and(types('Tools/Electronics', 'Communications', 'Entertainment', 'Luxury Items'), upTo(6))],
        ['armor', upTo(5)], ['gear', and(type('Droids'), upTo(6))]] },
    { key: 'surplus', name: 'Military Surplus Depot', kind: 'shady', adjust: 10, size: 20,
      blurb: 'Crates from a war nobody admits to. Heavy blasters, grenades and armour with the markings scraped off.',
      groups: [['weapon', and(skill('Ranged - Heavy'), upTo(7))], ['weapon', and(type('Explosives/Other'), not(skill('Gunnery')), upTo(7))],
        ['armor', and(armorHas('Heavy'), upTo(7))]] },
    { key: 'backroom', name: 'The Back-Room Armoury', kind: 'illegal', adjust: 50, size: 20,
      blurb: 'Through the curtain and down the stairs: the weapons no permit will cover.',
      groups: [['weapon', and(it => it.restricted, not(skill('Gunnery')), not(type('Lightsaber')))], ['armor', it => it.restricted],
        ['gear', and(type('Reloads/Ammo'))]] },
    { key: 'ghost', name: 'Ghost Circuit', kind: 'illegal', adjust: 40, size: 18,
      blurb: 'Slicing rigs, spike kits and jammers, sold by someone who never gives their real name.',
      groups: [['gear', types('Slicing Tools', 'Security/Espionage')], ['gear', and(types('Tools/Electronics', 'Detection/Surveillance Devices'), it => it.restricted)],
        ['gear', type('Black Market')]] },
    { key: 'smoke', name: 'The Sweet Smoke', kind: 'illegal', adjust: 30, size: 16,
      blurb: 'Spice, stims and quieter poisons, weighed out in a back booth that smells of incense.',
      groups: [['gear', type('Drugs and Consumables')], ['gear', types('Poisons', 'Black Market')]] },
  ];

  // A vendor's whole pool, group by group, best known first: core items,
  // then the commoner ones, then the cheaper ones.
  function pool(v) {
    const seen = new Set();
    return v.groups.map(([cat, test]) => listOf(cat).filter(it => {
      if (!it || !it.key || !test(it)) return false;
      const id = cat + ':' + it.key;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    }).sort((a, b) => (b.core ? 1 : 0) - (a.core ? 1 : 0) || rar(a) - rar(b) || (a.price || 0) - (b.price || 0) || a.name.localeCompare(b.name))
      .map(it => ({ cat, key: it.key })));
  }
  // The groups take turns until the shop is full.
  function deal(groups, size) {
    const out = [];
    const at = groups.map(() => 0);
    while (out.length < size && groups.some((g, i) => at[i] < g.length)) {
      groups.forEach((g, i) => { if (out.length < size && at[i] < g.length) out.push(g[at[i]++]); });
    }
    return out;
  }
  const shuffle = (list, rnd) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  // A shop from a ready-made vendor, ready to save.
  function fromVendor(key, id) {
    const v = VENDORS.find(x => x.key === key);
    if (!v) return null;
    return tidyShop({ id, name: v.name, kind: v.kind, blurb: v.blurb, adjust: v.adjust, from: v.key,
      items: deal(pool(v), v.size).map(x => ({ cat: x.cat, key: x.key, price: null })) });
  }

  // ── The randomiser ─────────────────────────────────────────────────────
  const NAME_PARTS = {
    legal: [['Dockside', 'Starport', 'Outer Rim', 'Coreward', 'Bright Lantern', 'Twin Suns', 'Orbital', 'Hyperlane', 'Spacer\'s', 'Landing Pad'],
      ['Provisions', 'Trading Post', 'Emporium', 'Supply', 'Exchange', 'Outfitters', 'Goods', 'Mercantile', 'Depot']],
    shady: [['Lucky', 'Crooked', 'Rusty', 'Quiet', 'Back-Alley', 'Tumbledown', 'Half-Price', 'Second Chance', 'Dented'],
      ['Pawn', 'Salvage', 'Swap', 'Bargains', 'Junk Shop', 'Exchange', 'Odds and Ends', 'Resale']],
    illegal: [['Shadow', 'Ghost', 'Red Moon', 'Blind', 'Nightside', 'Smuggler\'s', 'Undercity', 'Hollow', 'Silent'],
      ['Den', 'Cache', 'Market', 'Hold', 'Backroom', 'Vault', 'Hideaway', 'Stash']],
  };
  const OWNERS = ['Grakk', 'Mother Tull', 'Vessa', 'Old Doran', 'Pell Oxx', 'Kinza', 'Bariss Ulm', 'Teeka', 'Mook', 'Sallo', 'Jhee', 'Captain Rusk'];
  const FLAVOUR = {
    legal: ['Prices are posted and the owner sticks to them.', 'A security droid watches the door.', 'Open from first shift to last.', 'The owner is proud of the shop and keeps it spotless.'],
    shady: ['Cash only, and no receipts.', 'The owner haggles hard and remembers faces.', 'Half the stock has serial numbers filed off.', 'Bring your own bag; nobody wants to be seen carrying theirs.'],
    illegal: ['You need a password to get in, and it changes every week.', 'A bouncer pats everyone down at the door.', 'If the law comes, the shop is gone in a minute.', 'The owner deals only with people someone vouches for.'],
  };
  const ADJUST = { legal: [-10, 15], shady: [-25, 25], illegal: [20, 100] };
  const KIND_ODDS = ['legal', 'legal', 'legal', 'shady', 'shady', 'illegal'];
  const one = (list, rnd) => list[Math.floor(rnd() * list.length)];
  function rollName(kind, rnd) {
    const [a, b] = NAME_PARTS[kind] || NAME_PARTS.legal;
    return rnd() < 0.3 ? `${one(OWNERS, rnd)}'s ${one(b, rnd)}` : `${one(a, rnd)} ${one(b, rnd)}`;
  }
  // A random shop: of the kind asked for (or any), on a random theme of that
  // kind, with a random share of the theme's stock.
  function roll(opts, rnd) {
    rnd = rnd || Math.random;
    const o = opts || {};
    const kind = KINDS.some(k => k.key === o.kind) ? o.kind : one(KIND_ODDS, rnd);
    const theme = VENDORS.find(v => v.key === o.theme) || one(VENDORS.filter(v => v.kind === kind), rnd);
    const [lo, hi] = ADJUST[kind];
    const adjust = Math.round((lo + rnd() * (hi - lo)) / 5) * 5;
    const size = Math.max(8, Math.round(theme.size * (0.6 + rnd() * 0.4)));
    // Take a random half of each group's best, so a roll differs from the
    // ready-made shop and from the last roll.
    const groups = pool(theme).map(g => shuffle(g.slice(0, Math.max(size, 30)), rnd));
    return tidyShop({ id: o.id, name: rollName(kind, rnd), kind, adjust, from: '',
      blurb: `${theme.blurb.split('. ')[0].replace(/\.$/, '')}. ${one(FLAVOUR[kind], rnd)}`,
      items: deal(groups, size).map(x => ({ cat: x.cat, key: x.key, price: null })) });
  }

  // ── What is saved ──────────────────────────────────────────────────────
  function tidyItem(x) {
    if (!x || typeof x !== 'object' || !CATS.includes(x.cat)) return null;
    const key = String(x.key || '');
    if (!/^[\w.-]{1,60}$/.test(key)) return null;
    const p = x.price;
    return { cat: x.cat, key, price: p === null || p === undefined || p === '' || !isFinite(+p) ? null : int(p, 0, 99999999) };
  }
  function tidyShop(s) {
    if (!s || typeof s !== 'object' || !s.id) return null;
    const seen = new Set();
    const items = (Array.isArray(s.items) ? s.items : []).map(tidyItem).filter(x => {
      if (!x) return false;
      const id = x.cat + ':' + x.key;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    }).slice(0, LIMITS.items);
    return {
      id: str(s.id, 40), name: str(s.name, LIMITS.name) || 'Unnamed shop', kind: KINDS.some(k => k.key === s.kind) ? s.kind : 'legal',
      blurb: str(s.blurb, LIMITS.blurb), adjust: int(s.adjust, -90, 400), items, from: str(s.from, 20),
    };
  }
  const tidy = list => (Array.isArray(list) ? list : []).map(tidyShop).filter(Boolean).slice(0, 60);

  // ── Prices ─────────────────────────────────────────────────────────────
  // What one item costs in this shop: the GM's own figure, or the list
  // price moved by the shop's adjustment. null: neither is known.
  function priceIn(shop, entry, item) {
    if (entry && typeof entry.price === 'number') return entry.price;
    const it = item || (entry && itemOf(entry.cat, entry.key));
    if (!it || typeof it.price !== 'number') return null;
    return Math.max(0, Math.round(it.price * (100 + ((shop && shop.adjust) || 0)) / 100));
  }
  const kindName = k => (KINDS.find(x => x.key === k) || KINDS[0]).name;
  const adjustWords = a => (!a ? 'List prices' : a > 0 ? `${a}% over list` : `${-a}% under list`);
  // The shops in a table's shared state (state/shops), tidied, with items
  // that are not in this app's catalogue left out.
  function deployed(raw) {
    const list = raw && Array.isArray(raw.list) ? raw.list : [];
    return tidy(list).slice(0, MAX_DEPLOYED).map(s => Object.assign(s, { items: s.items.filter(x => itemOf(x.cat, x.key)) }));
  }

  return { KINDS, CATS, VENDORS, LIMITS, MAX_DEPLOYED, pool, fromVendor, roll, rollName, tidyShop, tidyItem, tidy, priceIn, itemOf, listOf, kindName, adjustWords, deployed };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Shops;
