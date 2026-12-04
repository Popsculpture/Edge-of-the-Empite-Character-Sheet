'use strict';
// Checks the GM calls for. The GM picks a skill, a difficulty and who
// rolls; each player's dice tray opens with that check loaded from their
// own sheet (skill, ranks, talents, the difficulty), and the roll goes
// straight back to the GM. The cloud side is in app/cloud.js (callCheck,
// answerCall, dropCall); the tray side in app/dice.js (holdCall).
//
// A call waits for a player who is away. One the player set aside, or
// closed the tray on, comes back from the tray's "Pending call" button.
const Calls = (() => {
  const DIFFS = ['Simple', 'Easy', 'Average', 'Hard', 'Daunting', 'Formidable'];
  const diffName = n => DIFFS[Math.max(0, Math.min(5, n | 0))];
  // "Average Piloting (Planetary) check"
  function title(c) {
    return `${diffName(c && c.difficulty)} ${String((c && c.skill) || 'skill')} check`;
  }
  // What a roll came to, in a line: "Success (2), 1 Threat, 1 Triumph".
  function summary(r) {
    if (!r) return '';
    const bits = [r.s > 0 ? `Success (${r.s})` : r.s < 0 ? `Failure (${-r.s})` : 'No net successes'];
    if (r.a > 0) bits.push(`${r.a} Advantage`);
    if (r.a < 0) bits.push(`${-r.a} Threat`);
    if (r.tr > 0) bits.push(`${r.tr} Triumph`);
    if (r.de > 0) bits.push(`${r.de} Despair`);
    return bits.join(', ');
  }
  // The dice rolled, in a line: "2 Ability, 1 Proficiency, 2 Difficulty".
  const DICE_ORDER = [['proficiency', 'Proficiency'], ['ability', 'Ability'], ['boost', 'Boost'], ['challenge', 'Challenge'],
    ['difficulty', 'Difficulty'], ['setback', 'Setback'], ['force', 'Force']];
  function diceLine(dice) {
    return DICE_ORDER.filter(([k]) => dice && dice[k] > 0).map(([k, w]) => `${dice[k]} ${w}`).join(', ');
  }
  // The calls waiting for this player's character, oldest first.
  function waiting(view, charId) {
    if (!view || !view.table || view.table.role !== 'player') return [];
    return (view.calls || []).filter(c => c.to === view.me && c.status === 'waiting' && (!charId || c.charId === charId))
      .sort((a, b) => (a.at || 0) - (b.at || 0));
  }

  // ── The GM's log ──
  // Each roll that comes back is kept on the campaign's desk (app/gm.js,
  // 'rolls'), newest last; the call itself is then cleared from the cloud.
  // A roll from a scene's check names it in src ('scene:<scene>:<check>'),
  // and shows under that check.
  const LOG_MAX = 80;
  const s = (v, n) => String(v == null ? '' : v).slice(0, n);
  const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v) || 0));
  function tidyEntry(e) {
    if (!e || typeof e !== 'object' || !e.id || !e.result || typeof e.result !== 'object') return null;
    const r = e.result, dice = {};
    DICE_ORDER.forEach(([k]) => { const n = int((r.dice || {})[k], 0, 30); if (n) dice[k] = n; });
    return {
      id: s(e.id, 40), src: s(e.src, 80), group: s(e.group, 40), who: s(e.who, 80), uid: s(e.uid, 128),
      skill: s(e.skill, 40), difficulty: int(e.difficulty, 0, 5), text: s(e.text, 200),
      result: { s: int(r.s, -99, 99), a: int(r.a, -99, 99), tr: int(r.tr, 0, 30), de: int(r.de, 0, 30), lt: int(r.lt, 0, 30), dk: int(r.dk, 0, 30), dice, label: s(r.label, 80) },
      at: int(e.at, 0, 1e14), rolledAt: int(e.rolledAt, 0, 1e14),
    };
  }
  function tidyLog(list) {
    const seen = new Set(), out = [];
    (Array.isArray(list) ? list : []).forEach(e => { const t = tidyEntry(e); if (t && !seen.has(t.id)) { seen.add(t.id); out.push(t); } });
    return out.slice(-LOG_MAX);
  }
  // A rolled call, as the log keeps it.
  function entryOf(c) {
    return tidyEntry({ id: c.id, src: c.src, group: c.group, who: c.charName, uid: c.to, skill: c.skill, difficulty: c.difficulty,
      text: c.text, result: c.result, at: c.at, rolledAt: c.rolledAt });
  }
  // Add the rolled calls the log does not have yet. Gives back the ids of
  // every rolled call now in the log (to clear from the cloud).
  function logRolled(log, calls) {
    const have = new Set(log.map(e => e.id)), kept = [];
    (calls || []).filter(c => c && c.status === 'rolled' && c.result).forEach(c => {
      if (!have.has(c.id)) { const e = entryOf(c); if (!e) return; log.push(e); have.add(c.id); }
      kept.push(c.id);
    });
    if (log.length > LOG_MAX) log.splice(0, log.length - LOG_MAX);
    return kept;
  }

  // ── The player's side, in the browser ──
  // hooks: view() (Cloud.table.view), playing() (in Play mode),
  // charId() (the character on this device), seed(skill) (its dice for a
  // skill: Sheet.skillSeed), answer(id, roll) -> promise, show() (let the
  // tray show on any tab).
  let hooks = null;
  const SEEN_KEY = 'sw_calls_seen';
  const seen = () => { try { return JSON.parse(localStorage.getItem(SEEN_KEY)) || []; } catch (e) { return []; } };
  function markSeen(id) {
    const list = seen().filter(x => x !== id).concat(id).slice(-60);
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(list)); } catch (e) { /* this visit only */ }
  }
  function mine() {
    if (!hooks || !hooks.playing()) return [];
    return waiting(hooks.view(), hooks.charId());
  }
  // Load one call into the tray.
  let opening = false;
  function open(c) {
    if (!c || typeof Dice === 'undefined') return;
    markSeen(c.id);
    const s = hooks.seed(c.skill) || { name: c.skill, abil: 0, prof: 0, boost: 0, adv: 0, note: '', opts: null };
    if (hooks.show) hooks.show();
    opening = true;   // seeding sets aside a call the tray held: count it once this one is in
    try {
      Dice.setPoolFromUpgrade(`${s.name} check`, s.abil, s.prof, c.difficulty, 'skill', s.name, s.boost, 0, s.adv, s.note);
      if (s.opts) Dice.setOptions(s.opts, null);
      Dice.holdCall({ id: c.id, title: title(c), text: c.text || '', send: roll => hooks.answer(c.id, roll), onLeave: update });
    } finally { opening = false; }
    update();
  }
  // The cloud changed: open a new call at once (unless the tray already
  // holds one), let go of one the GM took back, and keep the count of the
  // rest on the tray's "Pending call" button.
  function update() {
    if (!hooks || opening || typeof Dice === 'undefined') return;
    const list = mine(), held = Dice.heldCall();
    if (held && !list.some(c => c.id === held)) Dice.dropCall(held);
    const now = Dice.heldCall();
    if (!now) {
      const was = seen(), fresh = list.find(c => !was.includes(c.id));
      if (fresh) { open(fresh); return; }
    }
    const rest = list.filter(c => c.id !== Dice.heldCall());
    Dice.setPending(rest.length, () => open(mine().filter(c => c.id !== Dice.heldCall())[0]));
  }
  function init(h) { hooks = h; update(); }

  const api = { DIFFS, LOG_MAX, title, summary, diceLine, waiting, tidyLog, entryOf, logRolled, init, update, open };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  return api;
})();
