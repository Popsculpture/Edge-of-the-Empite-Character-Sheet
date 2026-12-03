window.SW = window.SW || {};
window.SW.weaponQualities = {
  "ACCURATE": {
    "name": "Accurate",
    "ranked": true,
    "desc": "Add [BOOST] per rank to combat checks made with this weapon."
  },
  "AUTOFIRE": {
    "name": "Auto-Fire",
    "ranked": false,
    "desc": "Optional: using it adds a difficulty die to the attack. On a hit, each [ADVANTAGE][ADVANTAGE] buys another hit for the weapon's damage plus the net successes, as often as you can pay. Extra hits can go to other targets named before the roll, and each hit can trigger its own Critical Injury."
  },
  "BLAST": {
    "name": "Blast",
    "ranked": true,
    "desc": "On a hit, [ADVANTAGE][ADVANTAGE] deals the Blast rating plus the net successes to everyone engaged with the target. On a miss, [ADVANTAGE][ADVANTAGE][ADVANTAGE] deals the Blast rating to the target and everyone engaged with it."
  },
  "BREACH": {
    "name": "Breach",
    "ranked": true,
    "desc": "Ignores 1 point of armor per rank, which is 10 points of soak."
  },
  "BURN": {
    "name": "Burn",
    "ranked": true,
    "desc": "On a hit, [ADVANTAGE][ADVANTAGE] sets the target alight: it takes the weapon's base damage at the start of each of its turns for rounds equal to the rating. An Average Coordination check as an action (Easy on soft ground), or diving into water, puts it out."
  },
  "CONCUSSIVE": {
    "name": "Concussive",
    "ranked": true,
    "desc": "On a hit, [ADVANTAGE][ADVANTAGE] staggers the target for rounds equal to the rating: it can't take actions."
  },
  "CORTOSIS": {
    "name": "Cortosis",
    "ranked": false,
    "desc": "A cortosis weapon is immune to Sunder. Cortosis armor's soak can't be ignored by Pierce or Breach."
  },
  "CUMBERSOME": {
    "name": "Cumbersome",
    "ranked": true,
    "desc": "Needs Brawn equal to the rating; each point short makes checks with it one step harder."
  },
  "DEFENSIVE": {
    "name": "Defensive",
    "ranked": true,
    "desc": "Adds its rating to the wielder's melee defense."
  },
  "DEFLECTION": {
    "name": "Deflection",
    "ranked": true,
    "desc": "Adds its rating to the wielder's ranged defense."
  },
  "DISORIENT": {
    "name": "Disorient",
    "ranked": true,
    "desc": "On a hit, [ADVANTAGE][ADVANTAGE] disorients the target for rounds equal to the rating: [SETBACK] on each of its checks."
  },
  "ENSNARE": {
    "name": "Ensnare",
    "ranked": true,
    "desc": "On a hit, [ADVANTAGE][ADVANTAGE] immobilizes the target for rounds equal to the rating: no maneuvers. It can try a Hard Athletics check as its action to break free."
  },
  "GUIDED": {
    "name": "Guided",
    "ranked": true,
    "desc": "On a miss, [ADVANTAGE][ADVANTAGE][ADVANTAGE] lets the shot attack again at the end of the round with Ability dice equal to the rating, its difficulty set by comparing silhouette 0 with the target's. That roll can pay to try again."
  },
  "INACCURATE": {
    "name": "Inaccurate",
    "ranked": true,
    "desc": "Add [SETBACK] per rank to combat checks made with this weapon."
  },
  "INFERIOR": {
    "name": "Inferior",
    "ranked": false,
    "desc": "Poorly made: an automatic [THREAT] on checks with it, and 1 less damage."
  },
  "ION": {
    "name": "Ion",
    "ranked": false,
    "desc": "Damage is dealt as system strain (strain to droids) rather than hull trauma or wounds. Armor and soak still reduce it."
  },
  "KNOCKDOWN": {
    "name": "Knockdown",
    "ranked": false,
    "desc": "On a hit, [ADVANTAGE][ADVANTAGE] knocks the target prone, plus [ADVANTAGE] for each silhouette above 1."
  },
  "LIMITEDAMMO": {
    "name": "Limited Ammo",
    "ranked": true,
    "desc": "Can make attacks equal to the rating, then needs a maneuver to reload."
  },
  "LINKED": {
    "name": "Linked",
    "ranked": true,
    "desc": "On a hit, each [ADVANTAGE][ADVANTAGE] buys another hit on the same target, up to the rating, for the weapon's damage plus the net successes."
  },
  "PIERCE": {
    "name": "Pierce",
    "ranked": true,
    "desc": "Ignores points of soak equal to the rating."
  },
  "PREPARE": {
    "name": "Prepare",
    "ranked": true,
    "desc": "Needs preparation maneuvers equal to the rating before it can attack."
  },
  "SLOWFIRING": {
    "name": "Slow Firing",
    "ranked": true,
    "desc": "After firing, wait rounds equal to the rating before it fires again."
  },
  "STAGGER": {
    "name": "Stagger",
    "ranked": true,
    "desc": ""
  },
  "STUN": {
    "name": "Stun",
    "ranked": true,
    "desc": "On a hit, [ADVANTAGE][ADVANTAGE] deals strain equal to the Stun rating."
  },
  "STUNDAMAGE": {
    "name": "Stun Damage",
    "ranked": false,
    "desc": "Deals its damage as strain instead of wounds; soak still reduces it."
  },
  "STUNDAMAGEDROID": {
    "name": "Stun Damage (Droid Only)",
    "ranked": false,
    "desc": "Against droids only, deals its damage as strain instead of wounds; soak still reduces it."
  },
  "STUNDROID": {
    "name": "Stun (Droid Only)",
    "ranked": true,
    "desc": "Against droids only: on a hit, [ADVANTAGE][ADVANTAGE] deals strain equal to the rating."
  },
  "STUNSETTING": {
    "name": "Stun Setting",
    "ranked": false,
    "desc": "As a free action, switch to stun: the weapon deals strain instead of wounds (soak still applies), and its range drops to short."
  },
  "SUNDER": {
    "name": "Sunder",
    "ranked": false,
    "desc": "On a hit, [ADVANTAGE] damages an item the target is holding by one step (minor, moderate, major, then destroyed). Can be bought again on the same item."
  },
  "SUPERIOR": {
    "name": "Superior",
    "ranked": false,
    "desc": "Finely made: an automatic [ADVANTAGE] on checks with it, and 1 more damage."
  },
  "TRACTOR": {
    "name": "Tractor",
    "ranked": true,
    "desc": "Once it hits, the target can't move unless its pilot passes a Piloting check whose difficulty is the rating."
  },
  "UNWIELDY": {
    "name": "Unwieldy",
    "ranked": true,
    "desc": "Needs Agility equal to the rating; each point short makes checks with it one step harder."
  },
  "VICIOUS": {
    "name": "Vicious",
    "ranked": true,
    "desc": "Add +10 per rank to any Critical Injury result inflicted by this weapon."
  },
  "VICIOUSDROID": {
    "name": "Vicious (Droid Only)",
    "ranked": true,
    "desc": "Against droids only: adds 10 per rank to any Critical Injury it inflicts."
  }
};
