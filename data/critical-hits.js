'use strict';
window.SW = window.SW || {};

// The Critical Hit table for ships and vehicles (Edge of the Empire Core
// Rulebook, Table 7-9), summarised in our own words. A Critical Hit is rolled
// on d100, plus 10 for each Critical Hit the ship is still suffering (and any
// weapon bonus). `sev` is the difficulty of the Mechanics check to repair it
// (the Damage Control action), in Difficulty dice: 1 Easy, 2 Average, 3 Hard,
// 4 Daunting; 0 means there is nothing left to repair. A ship counts as
// suffering a Critical Hit until it is repaired, even one whose effect only
// lasted a round, and a failed repair can be tried again.
window.SW.criticalHits = [
  { min: 1,   max: 9,    sev: 1, name: 'Mechanical Stress',        effect: 'Take 1 system strain.' },
  { min: 10,  max: 18,   sev: 1, name: 'Jostled',                  effect: 'Everyone aboard takes 1 strain and is disoriented for a round.' },
  { min: 19,  max: 27,   sev: 1, name: 'Losing Power to Shields',  effect: 'The zone that was hit loses 1 defense until repaired. A ship with no defense takes 1 system strain instead.' },
  { min: 28,  max: 36,   sev: 1, name: 'Knocked Off Course',       effect: 'On the next turn the pilot takes no maneuvers and must make a Piloting check to regain control; the faster the ship, the harder it is.' },
  { min: 37,  max: 45,   sev: 1, name: 'Tailspin',                 effect: 'Until the end of the pilot\'s next turn, the ship\'s attacks take two Setback dice and the whole crew is immobilized.' },
  { min: 46,  max: 54,   sev: 1, name: 'Component Hit',            effect: 'One system of the attacker\'s choice goes offline until the end of the next round.' },
  { min: 55,  max: 63,   sev: 2, name: 'Shields Failing',          effect: 'Every zone loses 1 defense until repaired. A ship with no defense takes 2 system strain instead.' },
  { min: 64,  max: 72,   sev: 2, name: 'Navicomputer Failure',     effect: 'No jumps to hyperspace until repaired. Without a hyperdrive, navigation fails and the ship runs blind.' },
  { min: 73,  max: 81,   sev: 2, name: 'Power Fluctuations',       effect: 'Until repaired, the pilot cannot choose to take system strain, for an extra maneuver or anything else.' },
  { min: 82,  max: 90,   sev: 3, name: 'Shields Down',             effect: 'The zone that was hit drops to 0 defense and every other zone loses 1 until repaired; points can still be angled into it. A ship with no defense takes 4 system strain instead.' },
  { min: 91,  max: 99,   sev: 3, name: 'Engine Damaged',           effect: 'Top speed drops by 1, but not below 1, until repaired.' },
  { min: 100, max: 108,  sev: 3, name: 'Shield Overload',          effect: 'Every zone drops to 0 defense and the ship takes 2 system strain. It cannot be repaired before the encounter ends. A ship with no defense loses 1 armor instead.' },
  { min: 109, max: 117,  sev: 3, name: 'Engines Down',             effect: 'Top speed drops to 0 and the ship takes no maneuvers until repaired, though it drifts on along its course.' },
  { min: 118, max: 126,  sev: 3, name: 'Major System Failure',     effect: 'One system of the attacker\'s choice is wrecked until repaired.' },
  { min: 127, max: 133,  sev: 4, name: 'Major Hull Breach',        effect: 'The hull tears open and air rushes out: a ship of silhouette 4 or less empties in as many rounds as its silhouette, a bigger one loses sections at that rate. In an atmosphere it counts as Destabilized instead.' },
  { min: 134, max: 138,  sev: 4, name: 'Destabilized',             effect: 'Hull trauma and system strain thresholds are halved until repaired.' },
  { min: 139, max: 144,  sev: 4, name: 'Fire!',                    effect: 'Take 2 system strain at once, and anyone in the flames is burned. Putting it out takes quick thinking (Cool or Vigilance, as the GM sees fit) and a round for every 2 points of silhouette.' },
  { min: 145, max: 153,  sev: 4, name: 'Breaking Up',              effect: 'The ship comes apart at the end of the next round. Everyone aboard has one round to get to a pod or a hatch.' },
  { min: 154, max: 9999, sev: 0, name: 'Vaporized',                effect: 'Destroyed outright in a great fireball. Nothing survives.' },
];
