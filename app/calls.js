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
  // A contested one: "Stealth check vs. ZE-27's Vigilance".
  function title(c) {
    if (c && c.vs) return `${String(c.skill || 'skill')} check vs. ${vsWho(c.vs)}`;
    return `${diffName(c && c.difficulty)} ${String((c && c.skill) || 'skill')} check`;
  }
  function vsWho(v) {
    const n = String(v.name || '').trim(), k = String(v.skill || '').trim();
    return n && k ? `${n}'s ${k}` : n || (k ? `an opposing ${k}` : 'an opposed roll');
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

  // ── Spending what a roll made ──
  // A pick-list: options {c (cost), t, rep (takes a count), fx, per},
  // a budget (the Advantage, Triumph, Threat or Despair to spend) and the
  // picks so far ({index: count}). The player picks Advantage and Triumph
  // before sending; the GM picks Threat and Despair on the roll that came
  // back. Buttons and boxes carry data-pick="scope|kind|index".
  const SPEND_MAX = 12;
  const escH = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function pickUsed(opts, picks) {
    return Object.keys(picks || {}).reduce((n, i) => n + (opts[i] ? opts[i].c * (picks[i] || 0) : 0), 0);
  }
  // Change one pick (d: +1 / -1; a box: 1 or 0 is set outright), within budget.
  function pickSet(opts, picks, i, d, budget, set) {
    const o = opts[i];
    if (!o) return picks;
    const now = picks[i] || 0, next = Math.max(0, set ? (d ? 1 : 0) : now + d);
    if (!o.rep && next > 1) return picks;
    if (next > now && pickUsed(opts, picks) + o.c * (next - now) > budget) return picks;
    if (next) picks[i] = next; else delete picks[i];
    return picks;
  }
  function pickHtml(scope, kind, title, opts, budget, picks) {
    if (!(budget > 0)) return '';
    picks = picks || {};
    const left = budget - pickUsed(opts, picks);
    const at = i => `data-pick="${escH(scope)}|${kind}|${i}"`;
    return `<div class="pk"><div class="pk-h">${escH(title)} <span class="pk-left">${left} of ${budget} left</span></div><ul class="pk-list">${opts.map((o, i) => {
      const n = picks[i] || 0, can = o.c <= left;
      if (o.rep) {
        return `<li class="pk-row${n ? ' on' : ''}"><span class="pk-step"><button type="button" ${at(i)} data-d="-1"${n ? '' : ' disabled'} aria-label="One less">&minus;</button><b>${n}</b>`
          + `<button type="button" ${at(i)} data-d="1"${can ? '' : ' disabled'} aria-label="One more">+</button></span><i class="pk-cost">${o.c}</i><span>${escH(o.t)}</span></li>`;
      }
      return `<li class="pk-row${n ? ' on' : ''}"><label><input type="checkbox" ${at(i)}${n ? ' checked' : ''}${n || can ? '' : ' disabled'}>`
        + `<i class="pk-cost">${o.c}</i><span>${escH(o.t)}</span></label></li>`;
    }).join('')}</ul></div>`;
  }
  // The picks in words, for the log: "Advantage: Recover 1 strain ×2".
  function pickWords(label, opts, picks) {
    return Object.keys(picks || {}).map(Number).sort((a, b) => a - b).filter(i => opts[i] && picks[i] > 0)
      .map(i => `${label}: ${opts[i].t}${picks[i] > 1 ? ' ×' + picks[i] : ''}`.slice(0, 120));
  }
  // What the app does itself: strain recovered.
  function pickStrain(opts, picks) {
    return Object.keys(picks || {}).reduce((n, i) => n + (opts[i] && opts[i].fx === 'strain' ? (opts[i].per || 1) * picks[i] : 0), 0);
  }
  function tidySpend(list) {
    return (Array.isArray(list) ? list : []).map(x => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, 120)).filter(Boolean).slice(0, SPEND_MAX);
  }
  // One listener for every pick-list on the page; each scope ('tray', or
  // 'gm:<roll id>') has its handler: fn(kind, index, d, set).
  const pickers = {};
  function onPick(prefix, fn) { pickers[prefix] = fn; }
  function pickFire(el, d, set) {
    const [scope, kind, i] = String(el.dataset.pick || '').split('|');
    const fn = pickers[scope.split(':')[0]];
    if (fn) fn(scope, kind, +i, d, set);
  }
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('button[data-pick]');
      if (b && !b.disabled) pickFire(b, +b.dataset.d || 0, false);
    });
    document.addEventListener('change', e => {
      const b = e.target.closest && e.target.closest('input[data-pick]');
      if (b) pickFire(b, b.checked ? 1 : 0, true);
    });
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
    const out = {
      id: s(e.id, 40), src: s(e.src, 80), group: s(e.group, 40), who: s(e.who, 80), uid: s(e.uid, 128),
      skill: s(e.skill, 40), difficulty: int(e.difficulty, 0, 5), text: s(e.text, 200),
      result: { s: int(r.s, -99, 99), a: int(r.a, -99, 99), tr: int(r.tr, 0, 30), de: int(r.de, 0, 30), lt: int(r.lt, 0, 30), dk: int(r.dk, 0, 30), dice, label: s(r.label, 80) },
      at: int(e.at, 0, 1e14), rolledAt: int(e.rolledAt, 0, 1e14),
      spend: tidySpend(e.spend), gmSpend: tidySpend(e.gmSpend),
    };
    if (e.vs && typeof e.vs === 'object') out.vs = { name: s(e.vs.name, 80), skill: s(e.vs.skill, 40), d: int(e.vs.d, 0, 6), c: int(e.vs.c, 0, 6) };
    return out;
  }
  function tidyLog(list) {
    const seen = new Set(), out = [];
    (Array.isArray(list) ? list : []).forEach(e => { const t = tidyEntry(e); if (t && !seen.has(t.id)) { seen.add(t.id); out.push(t); } });
    return out.slice(-LOG_MAX);
  }
  // A rolled call, as the log keeps it.
  function entryOf(c) {
    return tidyEntry({ id: c.id, src: c.src, group: c.group, who: c.charName, uid: c.to, skill: c.skill, difficulty: c.difficulty,
      text: c.text, result: c.result, at: c.at, rolledAt: c.rolledAt, spend: c.spend, gmSpend: c.gmSpend, vs: c.vs });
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

  // ── Spends on a logged roll, as the GM sees it ──
  // What the player spent, what the GM spent, and (for a roll with Threat
  // or Despair) the GM's own pick-list, one roll at a time. Drawn in a box
  // (data-gmspend-box) under the roll, wherever the roll is listed; the
  // GM's buttons carry data-gmspend="open|save|cancel" and data-id.
  let gmEdit = null;   // {id, lists, picks: {h, de}, budget: {h, de}}
  const threatOf = e => ({ h: Math.max(0, -((e.result && e.result.a) || 0)), de: Math.max(0, (e.result && e.result.de) || 0) });
  function gmSpendBox(e) {
    const t = threatOf(e), lines = [];
    (e.spend || []).forEach(x => lines.push(`<span class="pk-line pk-mine">${escH(x)}</span>`));
    (e.gmSpend || []).forEach(x => lines.push(`<span class="pk-line pk-gm">${escH(x)}</span>`));
    let h = lines.length ? `<div class="pk-lines">${lines.join('')}</div>` : '';
    if (!t.h && !t.de) return h;
    if (gmEdit && gmEdit.id === e.id) {
      h += pickHtml('gm:' + e.id, 'h', 'Spend the Threat', gmEdit.lists.h, gmEdit.budget.h, gmEdit.picks.h)
        + pickHtml('gm:' + e.id, 'de', 'Spend the Despair', gmEdit.lists.de, gmEdit.budget.de, gmEdit.picks.de)
        + `<div class="pk-acts"><button type="button" class="btn btn-primary btn-sm" data-gmspend="save" data-id="${escH(e.id)}">Keep</button>
          <button type="button" class="btn btn-secondary btn-sm" data-gmspend="cancel" data-id="${escH(e.id)}">Cancel</button></div>`;
    } else {
      h += `<button type="button" class="pk-open" data-gmspend="open" data-id="${escH(e.id)}">${(e.gmSpend || []).length ? 'Change the Threat spent' : `Spend the ${t.h ? 'Threat' : 'Despair'}`}</button>`;
    }
    return h;
  }
  function spendBoxHtml(e) {
    return `<div class="sc-spend" data-gmspend-box="${escH(e.id)}">${gmSpendBox(e)}</div>`;
  }
  function paintGmBoxes(e) {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('[data-gmspend-box]').forEach(b => { if (b.dataset.gmspendBox === e.id) b.innerHTML = gmSpendBox(e); });
  }
  // Start, change or drop the GM's picks for one roll (lists: Dice.spendLists).
  function gmSpendOpen(e, lists) {
    gmEdit = { id: e.id, lists: { h: lists.h, de: lists.de }, picks: { h: {}, de: {} }, budget: threatOf(e) };
    paintGmBoxes(e);
  }
  function gmSpendPick(e, kind, i, d, set) {
    if (!gmEdit || gmEdit.id !== e.id || !gmEdit.lists[kind]) return;
    pickSet(gmEdit.lists[kind], gmEdit.picks[kind], i, d, gmEdit.budget[kind], set);
    paintGmBoxes(e);
  }
  // The picks in words (to keep), and the box closed.
  function gmSpendDone(e, keep) {
    const out = keep && gmEdit && gmEdit.id === e.id
      ? pickWords('Threat', gmEdit.lists.h, gmEdit.picks.h).concat(pickWords('Despair', gmEdit.lists.de, gmEdit.picks.de)) : null;
    gmEdit = null;
    return out;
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
      // A contested check sets the opposing dice: Difficulty, some upgraded to Challenge.
      Dice.setPoolFromUpgrade(`${s.name} check`, s.abil, s.prof, c.vs ? (c.vs.d | 0) : c.difficulty, 'skill', s.name, s.boost, 0, s.adv, s.note);
      if (c.vs && c.vs.c > 0) Dice.addDie('challenge', c.vs.c | 0);
      if (s.opts) Dice.setOptions(s.opts, null);
      Dice.holdCall({ id: c.id, title: title(c), text: c.text || '', send: (roll, spend) => hooks.answer(c.id, roll, spend), onLeave: update });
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

  const api = { DIFFS, LOG_MAX, SPEND_MAX, title, summary, diceLine, waiting, tidyLog, entryOf, logRolled, init, update, open,
    pickUsed, pickSet, pickHtml, pickWords, pickStrain, tidySpend, onPick,
    spendBoxHtml, gmSpendOpen, gmSpendPick, gmSpendDone, editing: () => (gmEdit ? gmEdit.id : '') };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  return api;
})();
