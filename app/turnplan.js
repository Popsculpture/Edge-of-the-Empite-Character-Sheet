'use strict';
// A turn in a fight, worked out: what a character may still do this turn and
// what each extra maneuver costs, and the everyday maneuvers, actions and
// incidentals in our own words (EotE Core Rulebook, "Actions in combat",
// p.199-204). No DOM here: the HUD's My turn panel (app/sheet.js) draws it
// and wizard.js keeps the turn's log in state.turn.
//
// The rules it counts by:
//   one action and one free maneuver a turn, and incidentals within reason;
//   a second maneuver costs 2 strain, or the action given up for it;
//   never more than two maneuvers in a turn, however they are paid for;
//   carrying more than the encumbrance threshold by Brawn or more loses the
//   free maneuver (the paid ones are still there).
const TurnPlan = (() => {
  // The log of one turn: [{k: 'a' | 'm', what, pay?: 'strain' | 'action'}].
  const log = turn => (turn && Array.isArray(turn.log) ? turn.log : []);

  // Where the turn stands. opt.noFree: the free maneuver is lost.
  function budget(turn, opt) {
    const L = log(turn);
    const acted = L.some(x => x.k === 'a');
    const traded = L.some(x => x.k === 'm' && x.pay === 'action');
    const moves = L.filter(x => x.k === 'm').length;
    const freeMoves = opt && opt.noFree ? 0 : 1;
    const freeUsed = L.filter(x => x.k === 'm' && !x.pay).length;
    return {
      action: acted ? 'used' : traded ? 'traded' : 'free',
      moves,
      // What the next maneuver costs: nothing, a price to choose, or no more.
      next: moves >= 2 ? 'none' : freeUsed < freeMoves ? 'free' : 'pay',
      canTrade: !acted && !traded,
    };
  }

  // Try to log a step. pay ('strain' | 'action') answers a maneuver's price.
  // Returns {ok, need?: 'pay', why?, entry?}.
  function add(turn, k, what, pay, opt) {
    const b = budget(turn, opt);
    if (k === 'a') {
      if (b.action === 'used') return { ok: false, why: 'You have already taken your action this turn.' };
      if (b.action === 'traded') return { ok: false, why: 'You gave up your action for a maneuver this turn.' };
      return { ok: true, entry: { k, what } };
    }
    if (b.next === 'none') return { ok: false, why: 'Two maneuvers is the most anyone gets in a turn.' };
    if (b.next === 'free') return { ok: true, entry: { k, what } };
    if (pay === 'action' && !b.canTrade) return { ok: false, why: 'Your action is already spent.' };
    if (pay !== 'strain' && pay !== 'action') return { ok: false, need: 'pay' };
    return { ok: true, entry: { k, what, pay } };
  }

  // The everyday options. `t` is what the step does, in plain words.
  const MANEUVERS = [
    { what: 'Aim', t: 'A Boost die on your next attack, two if you aim twice in a row. Lost if you move or do anything else first, or take damage past soak. Tick Aim in the dice tray.' },
    { what: 'Move', t: 'Engage or disengage, move within short range, or go between short and medium. Medium to long takes two.' },
    { what: 'Take cover', t: 'Ranged defense 1 while you stay behind it (more for solid cover).' },
    { what: 'Guarded stance', t: 'Melee defense 1 until the end of your next turn, but your own attacks take a Setback die.' },
    { what: 'Manage gear', t: 'Draw, holster or reload a weapon, or get something out of your pack.' },
    { what: 'Drop prone or stand up', t: 'Prone: ranged attacks at you take a Setback die, melee attacks at you gain a Boost die.' },
    { what: 'Interact', t: 'Open a door, flip a switch, climb onto a ledge, push something over.' },
    { what: 'Assist', t: 'Help an ally you are engaged with: they add a Boost die to their next check, if they make it on their next turn.' },
    { what: 'Use a stimpack', t: 'Heal yourself or an engaged ally. The Medbay panel counts the doses.' },
    { what: 'Mount or dismount', t: 'Get on or off a speeder or a beast, or into a vehicle seat.' },
  ];
  const INCIDENTALS = [
    'Say a few words or shout a warning',
    'Drop what you are holding, or let go of someone',
    'Take a step, look around, duck your head',
  ];

  // An owned talent's place in a turn, from TalentPlan's reading of it:
  // 'a' (an action), 'm' (a maneuver), 'i' (an incidental on your turn),
  // 'o' (out of turn), or '' when it is not used during a fight's turns.
  function talentSlot(p) {
    if (!p || !p.active) return '';
    if (p.outOfTurn) return 'o';
    return p.timing === 'Action' ? 'a' : p.timing === 'Maneuver' ? 'm' : p.timing === 'Incidental' ? 'i' : '';
  }

  // Over the encumbrance threshold by Brawn or more: no free maneuver.
  function noFree(d) {
    const brawn = (d && d.characteristics && d.characteristics.brawn) || 0;
    return !!d && brawn > 0 && (d.encumbrance || 0) - (d.encumbrance_threshold || 0) >= brawn;
  }

  return { budget, add, talentSlot, noFree, MANEUVERS, INCIDENTALS };
})();
if (typeof module !== 'undefined') module.exports = TurnPlan;
