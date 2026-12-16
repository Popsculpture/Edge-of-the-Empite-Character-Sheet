'use strict';

// The rules for keeping a character the same on every device. Nothing here
// talks to the network or the page: it only decides, from three numbers,
// which copy of a character is the one to keep. The cloud layer (to come)
// carries those decisions out.
//
// Each character carries `rev`, the time it last really changed (set by
// wizard.js saveState; opening the app or changing tab does not count). A
// device also remembers, for each character, the rev it last had in step
// with the cloud (`synced`). Comparing the three says what happened since:
//
//   only this device changed it   push   send this copy up
//   only the cloud copy changed   pull   take the cloud's copy
//   both changed                  conflict   ask the player which to keep
//   neither                       same   nothing to do
const Sync = (() => {
  const num = v => (Number.isFinite(+v) && +v > 0 ? +v : 0);

  // What to do about one character. local and remote are the two copies'
  // revs (0 or missing = no such copy); synced is the rev this device last
  // had in step with the cloud (0 = never).
  function decide(local, remote, synced) {
    const l = num(local), r = num(remote), s = num(synced);
    if (!l && !r) return 'same';
    if (!r) return 'push';
    if (!l) return 'pull';
    if (l === r) return 'same';
    const mine = l > s, theirs = r > s;
    if (mine && theirs) return 'conflict';
    if (mine) return 'push';
    if (theirs) return 'pull';
    // Neither moved past the last sync, yet they differ: the stamps are out
    // of order somehow. Keep whichever is newer.
    return l > r ? 'push' : 'pull';
  }

  // The same decision for a whole roster. locals and remotes are lists of
  // {id, rev}; synced maps id to the rev last in step. Gives one row per
  // character, {id, action, local, remote}, with conflicts first so they
  // are the first thing the player is asked about.
  function plan(locals, remotes, synced) {
    const L = new Map((locals || []).filter(x => x && x.id).map(x => [x.id, num(x.rev)]));
    const R = new Map((remotes || []).filter(x => x && x.id).map(x => [x.id, num(x.rev)]));
    const S = synced || {};
    const rows = [...new Set([...L.keys(), ...R.keys()])].map(id => ({
      id, local: L.get(id) || 0, remote: R.get(id) || 0, action: decide(L.get(id), R.get(id), S[id]),
    }));
    const rank = { conflict: 0, pull: 1, push: 2, same: 3 };
    return rows.sort((a, b) => rank[a.action] - rank[b.action] || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  }

  // The copy of a character that is sent to the cloud. Which tab is open is
  // this device's business, so it stays behind; everything else goes.
  const DEVICE_ONLY = ['step'];
  function pack(state) {
    const out = {};
    for (const k of Object.keys(state || {})) if (!DEVICE_ONLY.includes(k)) out[k] = state[k];
    return out;
  }
  // Putting a cloud copy to work on this device: it keeps this device's own
  // tab rather than whatever tab the other device had open.
  function unpack(remote, here) {
    const out = Object.assign({}, remote || {});
    for (const k of DEVICE_ONLY) {
      if (here && k in here) out[k] = here[k];
      else delete out[k];
    }
    return out;
  }

  // Whether two copies hold the same character, ignoring the stamp and the
  // device-only fields. Two devices that were both merely opened after an
  // app update can end up with different stamps and identical contents;
  // that is not a conflict worth asking about.
  function sameContent(a, b) {
    const canon = s => {
      const o = pack(s);
      delete o.rev;
      return stable(o);
    };
    return canon(a) === canon(b);
  }
  // JSON with every object's keys in order, so two equal characters give
  // the same text whatever order their fields were written in.
  function stable(v) {
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    if (v && typeof v === 'object') {
      return '{' + Object.keys(v).sort().filter(k => v[k] !== undefined)
        .map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}';
    }
    return JSON.stringify(v === undefined ? null : v);
  }

  // The one-line entry a roster shows for a character.
  function entry(state, speciesName) {
    return {
      id: state.id,
      name: String(state.name || '').trim() || 'Unnamed',
      species: speciesName || '',
      line: state.game || '',
      rev: num(state.rev),
    };
  }

  // A stored character must fit in one cloud document (1 MB), with room to
  // spare. The portrait is the only thing that could ever push it over.
  const MAX_BYTES = 900 * 1024;
  function size(state) {
    const text = JSON.stringify(pack(state));
    // Count bytes, not characters: accented names and symbols take more.
    let n = 0;
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i);
      n += c < 0x80 ? 1 : c < 0x800 ? 2 : (c >= 0xd800 && c <= 0xdbff) ? (i++, 4) : 3;
    }
    return n;
  }
  const fits = state => size(state) <= MAX_BYTES;

  // The party card: the part of a character the rest of a campaign may read
  // (the GM reads the whole sheet). Only what is named here ever leaves the
  // device this way: who the character is, what they can do, what they have
  // on them and how hurt they are. Credits, XP and both ledgers, notes,
  // the written background, contacts, rolls, ships, companions and anything
  // stowed stay behind. eq is the character's gear as it stands now
  // (Engine.mergedEquipment).
  const CARD_KEYS = ['id', 'game', 'mechanic', 'name', 'speciesKey', 'subspeciesKey', 'careerKey', 'specKey', 'extraSpecKeys', 'characteristics',
    'freeCareerSkillPicks', 'specBonusSkillPicks', 'speciesSkillPicks', 'skillPurchases', 'specSkillChoices',
    'talentPurchases', 'dedicationChoices', 'talentSkillChoices', 'talentChoices', 'signatureAbilities',
    'forcePowers', 'forceCommitted', 'fpSustain', 'knightLevel', 'groupResource', 'juryRigged', 'cyberInstallV1',
    'woundCur', 'strainCur', 'sessMod', 'crits', 'moralityOn',
    'motivation', 'motivationType', 'motivationSpecific', 'crystal', 'crystal2', 'saber'];
  const CARD_MAX = 200000;   // the rules' ceiling on a card, in characters
  function card(state, eq) {
    const s = state || {}, out = {};
    for (const k of CARD_KEYS) if (s[k] !== undefined) out[k] = s[k];
    // Obligation, Duty and Morality: what kind and how much, not the story.
    const ob = s.obligation || {}, du = s.duty || {}, mo = s.morality || {};
    out.obligation = { type: ob.type || '', magnitude: num(ob.magnitude), bonusType: '', detail: '' };
    out.duty = { type: du.type || '', deficit: num(du.deficit), bonusType: '' };
    if (du.base != null) out.duty.base = num(du.base);
    if (du.value != null) out.duty.value = num(du.value);
    out.morality = { strength: mo.strength || '', weakness: mo.weakness || '', score: mo.score == null ? 50 : num(mo.score) };
    // Gear: what is carried and shown, as one layer. Stowed things and
    // anything the player keeps off their sheet are left out.
    const gear = { weapon: {}, armor: {}, gear: {}, weaponSets: [] }, kept = new Set();
    for (const cat of ['weapon', 'armor', 'gear']) {
      const bag = (eq && eq[cat]) || {};
      for (const key of Object.keys(bag)) {
        const l = bag[key];
        if (!l || !(l.qty > 0) || l.carry === false || l.show === false) continue;
        gear[cat][key] = { qty: l.qty, equip: !!l.equip, nickname: String(l.nickname || '') };
        kept.add(key);
      }
    }
    const sets = (s.equipment && Array.isArray(s.equipment.weaponSets)) ? s.equipment.weaponSets : [];
    gear.weaponSets = sets.filter(x => x && gear.weapon[x.a] && gear.weapon[x.b]);
    out.equipment = gear;
    // The player's own items (crafted or changed), only those on the card.
    const own = s.customItems || {};
    out.customItems = {};
    for (const key of Object.keys(own)) if (kept.has(key)) out.customItems[key] = own[key];
    out.juryRigged = (Array.isArray(s.juryRigged) ? s.juryRigged : []).filter(j => j && kept.has(j.key));
    return out;
  }

  return { decide, plan, pack, unpack, sameContent, stable, entry, size, fits, MAX_BYTES, card, CARD_KEYS, CARD_MAX };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Sync;
