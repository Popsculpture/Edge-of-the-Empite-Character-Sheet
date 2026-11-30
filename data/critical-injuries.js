'use strict';
window.SW = window.SW || {};

// The Critical Injury table (Edge of the Empire Core Rulebook, Table 6-10),
// summarised in our own words. A Critical Injury is rolled on d100, plus 10
// for each Critical Injury the character already has (and any weapon bonus,
// such as Vicious). `sev` is the difficulty of the Medicine check to heal it,
// in Difficulty dice: 1 Easy, 2 Average, 3 Hard, 4 Daunting.
// `stat: true` marks the two results that pick a characteristic with a d10.
window.SW.criticalInjuries = [
  { min: 1,   max: 5,   sev: 1, name: 'Minor Nick',          effect: 'Take 1 strain.' },
  { min: 6,   max: 10,  sev: 1, name: 'Slowed Down',         effect: 'On your next turn you can only act in the last allied initiative slot.' },
  { min: 11,  max: 15,  sev: 1, name: 'Sudden Jolt',         effect: 'You drop whatever you are holding.' },
  { min: 16,  max: 20,  sev: 1, name: 'Distracted',          effect: 'No free maneuver on your next turn.' },
  { min: 21,  max: 25,  sev: 1, name: 'Off-Balance',         effect: 'Add a Setback die to your next skill check.' },
  { min: 26,  max: 30,  sev: 1, name: 'Discouraging Wound',  effect: 'Flip one light side Destiny point to the dark side.' },
  { min: 31,  max: 35,  sev: 1, name: 'Stunned',             effect: 'Staggered until the end of your next turn.' },
  { min: 36,  max: 40,  sev: 1, name: 'Stinger',             effect: 'Your next check is one step harder.' },
  { min: 41,  max: 45,  sev: 2, name: 'Bowled Over',         effect: 'Knocked prone, and take 1 strain.' },
  { min: 46,  max: 50,  sev: 2, name: 'Head Ringer',         effect: 'Intellect and Cunning checks are one step harder for the rest of the encounter.' },
  { min: 51,  max: 55,  sev: 2, name: 'Fearsome Wound',      effect: 'Presence and Willpower checks are one step harder for the rest of the encounter.' },
  { min: 56,  max: 60,  sev: 2, name: 'Agonizing Wound',     effect: 'Brawn and Agility checks are one step harder for the rest of the encounter.' },
  { min: 61,  max: 65,  sev: 2, name: 'Slightly Dazed',      effect: 'Disoriented for the rest of the encounter.' },
  { min: 66,  max: 70,  sev: 2, name: 'Scattered Senses',    effect: 'No Boost dice on your skill checks for the rest of the encounter.' },
  { min: 71,  max: 75,  sev: 2, name: 'Hamstrung',           effect: 'No free maneuver for the rest of the encounter.' },
  { min: 76,  max: 80,  sev: 2, name: 'Overpowered',         effect: 'Your attacker may at once make another free attack on you with the same dice.' },
  { min: 81,  max: 85,  sev: 2, name: 'Winded',              effect: 'For the rest of the encounter you cannot choose to take strain to power abilities or gain maneuvers.' },
  { min: 86,  max: 90,  sev: 2, name: 'Compromised',         effect: 'All skill checks are one step harder for the rest of the encounter.' },
  { min: 91,  max: 95,  sev: 3, name: 'At the Brink',        effect: 'Take 1 strain every time you perform an action.' },
  { min: 96,  max: 100, sev: 3, name: 'Crippled',            effect: 'One limb (the GM picks) is out of action until healed or replaced; checks that need it are one step harder.' },
  { min: 101, max: 105, sev: 3, name: 'Maimed',              effect: 'One limb (the GM picks) is lost for good. Without a cybernetic replacement you cannot do what needs it, and every other action adds a Setback die.' },
  { min: 106, max: 110, sev: 3, name: 'Horrific Injury',     effect: 'Until healed, treat one characteristic as one lower.', stat: true },
  { min: 111, max: 115, sev: 3, name: 'Temporarily Lame',    effect: 'Until healed, you can take no more than one maneuver a turn.' },
  { min: 116, max: 120, sev: 3, name: 'Blinded',             effect: 'You cannot see. Upgrade the difficulty of every check twice, and of Perception and Vigilance checks three times.' },
  { min: 121, max: 125, sev: 3, name: 'Knocked Senseless',   effect: 'Staggered for the rest of the encounter.' },
  { min: 126, max: 130, sev: 4, name: 'Gruesome Injury',     effect: 'One characteristic drops by one for good (never below 1).', stat: true },
  { min: 131, max: 140, sev: 4, name: 'Bleeding Out',        effect: 'At the start of each of your turns take 1 wound and 1 strain; every 5 wounds past your threshold brings another Critical Injury.' },
  { min: 141, max: 150, sev: 4, name: 'The End Is Nigh',     effect: 'You will die after the last initiative slot of the next round.' },
  { min: 151, max: 9999, sev: 4, name: 'Dead',               effect: 'Killed outright.' },
];
// For Horrific and Gruesome Injury: the d10 that picks the characteristic.
window.SW.criticalInjuryStat = d10 =>
  d10 <= 3 ? 'Brawn' : d10 <= 6 ? 'Agility' : d10 === 7 ? 'Intellect' : d10 === 8 ? 'Cunning' : d10 === 9 ? 'Presence' : 'Willpower';
