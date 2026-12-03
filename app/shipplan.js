'use strict';
// A ship's turn in a fight, worked out: what each crew station can do, the
// speed and silhouette each option needs, what it costs, and the check it
// calls for with its difficulty, in our own words from the EotE Core
// Rulebook's starship combat rules (p.240-245: starship maneuvers and
// actions, Table 7-2 Damage Control, 7-3 Speed Advantage, 7-4 Silhouette
// Comparison, 7-7 Additional Starship and Vehicle Actions). No DOM here: the
// ship card (app/sheet.js) draws the Ship's turn box from it.
const ShipPlan = (() => {
  const DIFF_WORD = ['Simple', 'Easy', 'Average', 'Hard', 'Daunting', 'Formidable'];

  // Table 7-4: firing at a target, by how the silhouettes compare. Range
  // does not change it; the target only has to be within the weapon's range.
  function silDiff(mine, theirs) {
    const d = (mine | 0) - (theirs | 0);
    if (d <= -2) return 1;
    if (d <= 1) return 2;
    return d === 2 ? 3 : d === 3 ? 4 : 5;
  }
  // Table 7-3: Gain the Advantage, by how the speeds compare.
  function speedDiff(mine, theirs) {
    const d = (mine | 0) - (theirs | 0);
    return d >= 1 ? 1 : d === 0 ? 2 : d === -1 ? 3 : 4;
  }
  // Table 7-2: Damage Control, by how much of the threshold is taken.
  function repairDiff(cur, max) {
    if (!max) return 0;
    return cur > max ? 3 : cur * 2 >= max ? 2 : 1;
  }
  // Fly/Drive: what one starship maneuver covers at this speed.
  function flyText(speed) {
    const s = speed | 0;
    if (s <= 0) return 'At speed 0 the ship cannot move: accelerate first.';
    if (s === 1) return 'One maneuver moves within close range; two go from close to short, or back.';
    if (s <= 4) return 'One maneuver moves within close range or between close and short; two go from close to medium, or back.';
    return 'One maneuver moves within close range or between close and medium; two go from close to long, or back.';
  }
  // The Piloting skill this vehicle takes.
  const pilotSkill = v => (v && v.starship ? 'PILOTSP' : 'PILOTPL');

  // What a Pilot Only option needs: [ok, why not].
  function needs(v, speed, o) {
    const sil = (v && v.silhouette) | 0;
    if (o.sil4 && sil > 4) return [false, 'Silhouette 4 or smaller only'];
    if (o.speed && (speed | 0) < o.speed) return [false, `Needs speed ${o.speed} or more`];
    return [true, ''];
  }

  // The options at each station, ready to draw. ctx: {v, speed, max,
  // tSil, tSpeed, ss, ht} (current speed, the target's silhouette and speed,
  // system strain and hull trauma taken). Each option: {name, kind:
  // 'maneuver' | 'action', pilot, ok, why, t, checks: [{skill, diff, label}],
  // cost}.
  function station(key, ctx) {
    const v = ctx.v || {}, speed = ctx.speed | 0, max = (v.speed | 0);
    const sil = v.silhouette | 0;
    const out = [];
    const add = (o, need) => {
      const [ok, why] = need ? needs(v, speed, need) : [true, ''];
      out.push(Object.assign({ checks: [], cost: '', ok, why }, o));
    };
    if (key === 'pilot') {
      add({ name: 'Accelerate or decelerate', kind: 'maneuver', pilot: true, t: `Speed up or slow down by 1 (now ${speed}, top speed ${max}).` });
      add({ name: 'Fly or drive', kind: 'maneuver', pilot: true, t: flyText(speed) });
      add({ name: 'Evasive maneuvers', kind: 'maneuver', pilot: true,
        t: 'Until the end of your next turn, every attack at the ship is one upgrade harder, and so is every attack the ship makes.' }, { sil4: true, speed: 3 });
      add({ name: 'Stay on target', kind: 'maneuver', pilot: true,
        t: 'Until the end of your next turn, the ship\'s attacks upgrade their Ability dice once, and so do attacks at the ship.' }, { sil4: true, speed: 3 });
      add({ name: 'Punch it', kind: 'maneuver', pilot: true, cost: max > speed ? `${max - speed} system strain` : '',
        t: max > speed ? `Jump straight to top speed ${max}; the ship takes ${max - speed} system strain (1 per point of speed gained).` : 'Already at top speed.' }, { sil4: true });
      add({ name: 'Gain the advantage', kind: 'action', pilot: true,
        t: 'Win the dogfight against one ship: until the end of next round you ignore Evasive maneuvers, yours and theirs, and choose the defense zone you hit. Each time it changes hands, the next try is one step harder.',
        checks: [{ skill: pilotSkill(v), diff: ctx.tSpeed == null ? 2 : speedDiff(speed, ctx.tSpeed), label: 'Gain the advantage', byTarget: 'speed' }] }, { sil4: true, speed: 4 });
    }
    if (key === 'gunner') {
      add({ name: 'Aim', kind: 'maneuver', t: 'A Boost die on your next shot, two if you aim twice; lost if you do anything else first.' });
      add({ name: 'Fire your weapon', kind: 'action',
        t: `The difficulty comes from the silhouettes${ctx.tSil == null ? '' : `: ${sil} against ${ctx.tSil} is ${DIFF_WORD[silDiff(sil, ctx.tSil)]}`}; range only decides whether the target can be hit. Each weapon fires once a round. Evasive maneuvers on either ship upgrade it once.${sil <= 4 ? '' : ' Against a big ship, where you are decides which defense zone you hit.'}` });
    }
    if (key === 'shields') {
      add({ name: 'Angle deflector shields', kind: 'maneuver', t: 'Move 1 point of defense from one zone to another: tap the shields on the schematic below.' });
      add({ name: 'Boost shields', kind: 'action', cost: '1 system strain',
        t: 'On a success the ship takes 1 system strain and one defense zone gets +1 until the start of your next turn; each extra Triumph keeps it a round longer.',
        checks: [{ skill: 'MECH', diff: 3, label: 'Boost shields' }] });
    }
    if (key === 'engineer') {
      const ssD = repairDiff(ctx.ss | 0, v.systemStrain | 0), htD = repairDiff(ctx.ht | 0, v.hullTrauma | 0);
      add({ name: 'Damage control: system strain', kind: 'action',
        t: (ctx.ss | 0) ? `A success takes 1 system strain off (${ctx.ss | 0} taken). Repeat as often as needed, one action each.` : 'No system strain to repair.',
        checks: (ctx.ss | 0) ? [{ skill: 'MECH', diff: ssD, label: 'Damage control (system strain)' }] : [] });
      add({ name: 'Damage control: hull trauma', kind: 'action',
        t: (ctx.ht | 0) ? `A success takes 1 hull trauma off (${ctx.ht | 0} taken). Once per encounter, and only if the GM agrees it can be reached.` : 'No hull trauma to repair.',
        checks: (ctx.ht | 0) ? [{ skill: 'MECH', diff: htD, label: 'Damage control (hull trauma)' }] : [] });
      add({ name: 'Manual repairs', kind: 'action',
        t: 'With the GM\'s leave and the right tools, patch the hull by hand: 1 hull trauma off, plus 1 for each 2 extra successes. Counts as the encounter\'s one hull repair.',
        checks: (ctx.ht | 0) ? [{ skill: 'ATHL', diff: 3, label: 'Manual repairs' }] : [] });
    }
    if (key === 'crew') {
      add({ name: 'Copilot', kind: 'action', t: 'Each success makes the pilot\'s next Piloting check one step easier.', checks: [{ skill: pilotSkill(v), diff: 2, label: 'Copilot' }] });
      add({ name: 'Plot a course', kind: 'action', t: 'Each success takes away one Setback die the ship suffers for rough terrain or space.',
        checks: [{ skill: 'ASTRO', diff: 2, label: 'Plot a course' }, { skill: 'PERC', diff: 3, label: 'Plot a course' }] });
      add({ name: 'Jamming', kind: 'action', t: 'Enemy ships need an Average Computers check to use their comms; one step harder per 2 extra successes, one more ship per Advantage.',
        checks: [{ skill: 'COMP', diff: 2, label: 'Jamming' }] });
      add({ name: 'Fire discipline', kind: 'action', t: 'The next crewmember to fire adds a Boost die, and one more for each 2 extra successes. With 3 Advantage, every hit from the ship also deals 1 system strain until your next turn.',
        checks: [{ skill: 'LEAD', diff: 3, label: 'Fire discipline' }, { skill: 'DISC', diff: 3, label: 'Fire discipline' }] });
      add({ name: 'Scan the enemy', kind: 'action', t: 'Learn a ship\'s weapons, modifications and thresholds; with 2 Advantage, its current system strain and hull trauma too.',
        checks: [{ skill: 'PERC', diff: 3, label: 'Scan the enemy' }] });
      add({ name: 'Slice their systems', kind: 'action', t: 'Lower one of the target\'s defense zones for a round per success. A Triumph shuts down a weapon for a round; 2 Advantage deals 1 system strain.',
        checks: [{ skill: 'COMP', diff: 3, label: 'Slice their systems' }] });
      add({ name: 'Spoof missiles', kind: 'action', t: 'Until your next turn, Guided attacks at the ship are one upgrade harder, plus one per extra 2 Advantage.',
        checks: [{ skill: 'COMP', diff: 2, label: 'Spoof missiles' }, { skill: 'VIGIL', diff: 3, label: 'Spoof missiles' }] });
    }
    return out;
  }

  // The rule for Pilot Only maneuvers, for the pilot's box.
  function pilotRule(v) {
    return (v && (v.silhouette | 0) >= 5)
      ? 'A ship this size gets one Pilot Only maneuver a round, and one Pilot Only action.'
      : 'The ship gets one Pilot Only maneuver a round, a second if it takes 2 system strain, and one Pilot Only action. The pilot pays for a second maneuver of their own as usual: 2 strain or their action.';
  }

  return { silDiff, speedDiff, repairDiff, flyText, pilotSkill, station, pilotRule, DIFF_WORD };
})();
if (typeof module !== 'undefined') module.exports = ShipPlan;
