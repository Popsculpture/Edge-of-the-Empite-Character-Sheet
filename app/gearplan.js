'use strict';
// The Gear page's sums, worked out away from the page: where each owned item
// is, what the character is carrying against what they can carry, saved
// loadouts, and what a pair of weapons rolls together. No DOM here: the
// Inventory > Gear page (app/play.js) draws it and wizard.js keeps the state.
//
// Where an item is, in the player's words:
//   Equipped  in hand or worn, ready to use (Installed, for an implant);
//   Carried   on the character, in a pack or a holster;
//   Stowed    left on the ship or at home, so it weighs nothing.
// Underneath these are the two flags the engine already reads on every line:
// carry (counts toward encumbrance) and equip (wielded, worn or installed).
//
// The rules it counts by (EotE Core Rulebook, encumbrance p.152-153, armor
// p.165, cybernetics p.173, two-weapon combat p.210), in our own words:
//   the limit is 5 + Brawn, plus whatever carrying gear adds;
//   armor being worn weighs 3 less, never less than nothing;
//   over the limit, every point over is a Setback on Brawn and Agility
//   checks, and over by Brawn or more the free maneuver is lost;
//   two weapons roll the lower characteristic and the lower skill rank, one
//   step harder on the same skill and two steps harder on different ones.
const GearPlan = (() => {
  const E = () => (typeof Engine !== 'undefined' ? Engine : globalThis.Engine);

  const PLACES = ['stowed', 'carried', 'equipped'];
  const CATS = ['weapon', 'armor', 'gear'];
  const idOf = (cat, key) => cat + ':' + key;

  // Equipped wins: the engine counts an equipped item as in use whatever its
  // carry flag says, so the page files it the same way (and the wizard sets
  // the carry flag right the next time the Gear page opens).
  function placeOf(line) {
    if (!line) return 'stowed';
    if (line.equip) return 'equipped';
    return line.carry === false ? 'stowed' : 'carried';
  }
  function flagsFor(place) {
    return { carry: place !== 'stowed', equip: place === 'equipped' };
  }
  const isImplant = (cat, item) => cat === 'gear' && E().isCybernetic(item);
  // Weapons and armor always; gear only when it is worn or installed.
  function canEquip(cat, item) {
    if (cat === 'weapon' || cat === 'armor') return true;
    return cat === 'gear' && !!item && (!!item.equippable || E().isCybernetic(item));
  }

  // Everything owned, in catalogue order: weapons, then armor, then gear.
  // Droids and beasts are left out; the Companions page looks after them.
  function items(state) {
    const owned = E().mergedEquipment(state), out = [];
    for (const cat of CATS) {
      for (const key of Object.keys(owned[cat])) {
        const item = E().getItem(cat, key);
        if (!item || E().isCompanionItem(cat, item)) continue;
        const line = owned[cat][key], implant = isImplant(cat, item);
        out.push({ id: idOf(cat, key), cat, key, line, item, implant,
          place: placeOf(line), installed: implant && !!line.equip });
      }
    }
    return out;
  }

  // What is being carried against what can be carried. With an arrangement
  // ({'cat:key': place}) it answers for that arrangement instead of today's,
  // which is how a loadout shows its load before anyone switches to it.
  // It walks the same lines the engine does, the same way, so with no
  // arrangement its total is the engine's own encumbrance.
  function load(state, d, arrangement) {
    const owned = E().mergedEquipment(state);
    const byCat = { weapon: 0, armor: 0, gear: 0 }, rows = [], bonus = [];
    let total = 0, worn = null;
    for (const cat of CATS) {
      for (const key of Object.keys(owned[cat])) {
        const line = owned[cat][key], item = E().getItem(cat, key);
        if (!item) continue;
        const to = arrangement && arrangement[idOf(cat, key)];
        const f = to ? flagsFor(to) : { carry: line.carry !== false, equip: !!line.equip };
        const enc = typeof item.encumbrance === 'number' ? item.encumbrance : 0;
        if (f.carry) {
          total += enc * line.qty;
          byCat[cat] += enc * line.qty;
          if (enc * line.qty > 0) rows.push({ id: idOf(cat, key), cat, key, name: line.nickname || item.name, enc, qty: line.qty, total: enc * line.qty });
          if (cat === 'gear' && typeof item.encThreshold === 'number') bonus.push({ name: item.name, amount: item.encThreshold * line.qty });
        }
        if (cat === 'armor' && f.equip && (!worn || (item.soak || 0) > (worn.item.soak || 0))) worn = { item, carry: f.carry, key };
      }
    }
    // The suit being worn weighs 3 less, down to nothing.
    let armorCut = 0;
    if (worn && worn.carry) {
      armorCut = Math.min(3, typeof worn.item.encumbrance === 'number' ? worn.item.encumbrance : 0);
      total -= armorCut;
      byCat.armor -= armorCut;
      const row = rows.find(r => r.id === idOf('armor', worn.key));
      if (row) row.total -= armorCut;
    }
    const bonusTotal = bonus.reduce((n, b) => n + b.amount, 0);
    // The limit without any carrying gear is the engine's, less what today's
    // carrying gear adds: Brawn (implants included) plus 5.
    const bare = d ? (d.encumbrance_threshold || 0) - (d.enc_threshold_bonus || 0) : 5;
    const brawn = Math.max(0, bare - 5);
    const limit = bare + bonusTotal;
    const excess = Math.max(0, total - limit);
    rows.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
    return {
      total, limit, brawn, bonus, bonusTotal, byCat, armorCut,
      wornName: worn && worn.carry ? worn.item.name : '',
      heaviest: rows.filter(r => r.total > 0).slice(0, 4),
      spare: Math.max(0, limit - total), over: excess > 0, excess,
      noFree: excess > 0 && brawn > 0 && excess >= brawn,
    };
  }

  // ── Loadouts ───────────────────────────────────────────────────────────
  // A loadout is a name and where each item was when it was saved:
  // {id, name, items: {'cat:key': place}}. Implants stay out of it: an
  // installed implant is not something to swap between scenes.
  function snapshot(state) {
    const out = {};
    for (const it of items(state)) if (!it.implant) out[it.id] = it.place;
    return out;
  }
  // Where a loadout would put what is owned today. Items bought since it was
  // saved stay where they are; things it lists that are gone are skipped; and
  // only one suit of armor is ever worn.
  function arrangement(state, loadout) {
    const want = (loadout && loadout.items) || {}, out = {};
    let suit = false;
    for (const it of items(state)) {
      if (it.implant) continue;
      let to = PLACES.includes(want[it.id]) ? want[it.id] : it.place;
      if (to === 'equipped' && !canEquip(it.cat, it.item)) to = 'carried';
      if (to === 'equipped' && it.cat === 'armor') {
        if (suit) to = 'carried';
        suit = true;
      }
      out[it.id] = to;
    }
    return out;
  }
  // What switching to a loadout would move: [{id, cat, key, name, from, to}].
  function changes(state, loadout) {
    const to = arrangement(state, loadout);
    return items(state).filter(it => !it.implant && to[it.id] !== it.place)
      .map(it => ({ id: it.id, cat: it.cat, key: it.key, name: it.line.nickname || it.item.name, from: it.place, to: to[it.id] }));
  }
  const matches = (state, loadout) => changes(state, loadout).length === 0;
  // The first saved loadout the gear is arranged as right now, if any.
  function active(state) {
    return (Array.isArray(state.loadouts) ? state.loadouts : []).find(l => matches(state, l)) || null;
  }
  function cleanName(name) {
    return String(name == null ? '' : name).replace(/\s+/g, ' ').trim().slice(0, 30);
  }
  // Saved loadouts as they should be kept: well formed, named, at most 12.
  function tidy(list) {
    const seen = new Set(), out = [];
    for (const l of Array.isArray(list) ? list : []) {
      if (!l || typeof l !== 'object' || !l.id || seen.has(l.id)) continue;
      const name = cleanName(l.name);
      if (!name) continue;
      const kept = {};
      for (const [id, place] of Object.entries(l.items && typeof l.items === 'object' ? l.items : {})) {
        if (PLACES.includes(place)) kept[id] = place;
      }
      seen.add(l.id);
      out.push({ id: String(l.id), name, items: kept });
      if (out.length >= MAX_LOADOUTS) break;
    }
    return out;
  }
  const MAX_LOADOUTS = 12;

  // ── Two weapons at once ────────────────────────────────────────────────
  // Skills whose weapons can usually be held in one hand. The catalogue does
  // not say how many hands a weapon takes, so this goes by skill: anything
  // else (a rifle, a repeating blaster) can still be paired if a GM allows
  // it, but the page says so.
  const ONE_HAND = new Set(['RANGLT', 'MELEE', 'BRAWL', 'LTSABER']);
  function oneHanded(w) {
    const sk = skillOf(w);
    return !!sk && ONE_HAND.has(sk.key);
  }

  function skillOf(w) {
    if (!w) return null;
    let sk = w.skillKey ? E().getSkill(w.skillKey) : null;
    if (!sk && w.skill) {
      const all = (typeof window !== 'undefined' && window.SW && window.SW.skills) || [];
      sk = all.find(s => s.name === w.skill) || null;
    }
    return sk;
  }
  // What a main-hand and off-hand weapon roll together. Mirrors the HUD's
  // two-weapon card, so the preview here is the pool the card will roll.
  function pair(state, d, a, b) {
    const wa = E().getWeapon(a), wb = E().getWeapon(b);
    if (!wa || !wb) return { ok: false, why: 'Pick a weapon for each hand.' };
    const owned = E().mergedEquipment(state).weapon;
    const qty = k => (owned[k] && owned[k].qty) || 0;
    if (a === b ? qty(a) < 2 : (qty(a) < 1 || qty(b) < 1)) {
      return { ok: false, why: a === b ? `You need two of ${wa.name} to hold one in each hand.` : 'You no longer own both of these.' };
    }
    const chars = (d && d.characteristics) || {}, ranks = (d && d.skill_ranks) || {};
    const info = w => {
      const sk = skillOf(w);
      return { sk, charVal: sk ? (chars[sk.characteristic.toLowerCase()] || 0) : 0, rk: sk ? (ranks[sk.key] || 0) : 0 };
    };
    const ia = info(wa), ib = info(wb);
    const lowRank = Math.min(ia.rk, ib.rk), lowChar = Math.min(ia.charVal, ib.charVal);
    const prof = Math.min(lowChar, lowRank), abil = Math.max(lowChar, lowRank) - prof;
    const sameSkill = !!(ia.sk && ib.sk && ia.sk.key === ib.sk.key);
    const used = (ia.rk <= ib.rk ? ia.sk : ib.sk) || ia.sk || ib.sk;
    const exists = (state.equipment && Array.isArray(state.equipment.weaponSets) ? state.equipment.weaponSets : [])
      .some(s => (s.a === a && s.b === b) || (s.a === b && s.b === a));
    return {
      ok: true, main: wa, off: wb, prof, abil, lowChar, lowRank, sameSkill,
      penalty: sameSkill ? 1 : 2,
      skillName: used ? used.name : '',
      twoHanded: [wa, wb].filter(w => !oneHanded(w)).map(w => w.name),
      exists,
    };
  }

  return { PLACES, MAX_LOADOUTS, idOf, placeOf, flagsFor, canEquip, isImplant, items, load,
    snapshot, arrangement, changes, matches, active, cleanName, tidy, oneHanded, pair };
})();
if (typeof module !== 'undefined') module.exports = GearPlan;
