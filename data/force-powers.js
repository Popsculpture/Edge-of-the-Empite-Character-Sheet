window.SW = window.SW || {};
// Force powers. The tree layout (rows, boxes, XP, links) follows the printed
// trees; the wording of every power and upgrade is our own, written in plain
// words that open with the cost ("Spend [FORCEPOINT]: ...", "Commit [FORCE] ..."),
// which app/forceplan.js reads. Book and page are in source/page. Box 0 of
// links is the basic power; the rest index into cells. An upgrade may only be
// bought if it links to the basic power or to an upgrade already owned.
window.SW.forcePowers = [
  {
    "key": "fp_alter",
    "name": "Alter",
    "summary": "Reshape the ground and the air around you.",
    "prereqRating": 1,
    "source": "Unlimited Power 42",
    "page": 174,
    "baseXp": 15,
    "baseText": "You must be touching the ground, and it only works on loose natural ground such as dirt, sand, mud or thick plants. Difficult: spend [FORCEPOINT] to turn all the ground within short range of you into difficult terrain until the end of your next turn. Normal: spend [FORCEPOINT] to make all the ground within short range of you normal terrain until the end of your next turn.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 5,
        "text": "Spend [FORCEPOINT] and pass an Average ([DIFFICULTY][DIFFICULTY]) Survival check: you find food, water or other vital supplies within extreme range at once."
      },
      {
        "row": 0,
        "col": 1,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 0,
        "col": 2,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: everyone within short range of you gains concealment while the power lasts. Ranged attacks and Perception checks against them add [SETBACK]; their Stealth checks add [BOOST]."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: share the senses of the animals in the area. Add [BOOST] to your Perception and Vigilance checks, plus whatever else the GM allows."
      },
      {
        "row": 1,
        "col": 1,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "The power also works on solid ground: packed earth, stone or ice."
      },
      {
        "row": 1,
        "col": 2,
        "span": 1,
        "name": "Duration",
        "xp": 10,
        "text": "After the power works, commit [FORCE] to keep the effect going for as long as you stay in range of the area."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Strength",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: choose one target for each Strength upgrade you own. They ignore the power's effects."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 2,
        "col": 1,
        "span": 1,
        "name": "Control",
        "xp": 15,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: a patch of ground inside the area, up to 3 meters across, becomes impassable while the power lasts. You can do this again for another patch."
      },
      {
        "row": 2,
        "col": 2,
        "span": 1,
        "name": "Strength",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: choose one target for each Strength upgrade you own. They ignore the power's effects."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Control",
        "xp": 15,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: the air in a spot up to 3 meters across inside the area turns corrosive while the power lasts, with a rating equal to your Force rating. You can do this again for another spot."
      },
      {
        "row": 3,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 20,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: upgrade the difficulty of every check your opponents make inside the area once. You can pay for this only once per check."
      },
      {
        "row": 3,
        "col": 1,
        "span": 2,
        "name": "Mastery",
        "xp": 25,
        "text": "If you used no dark side pips, add [LIGHT] to every other Force power check made inside the area. If you used no light side pips, add [DARK] to them instead."
      },
      {
        "row": 3,
        "col": 3,
        "span": 1,
        "name": "Strength",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: choose one target for each Strength upgrade you own. They ignore the power's effects."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        2
      ],
      [
        0,
        3
      ],
      [
        1,
        4
      ],
      [
        2,
        5
      ],
      [
        3,
        6
      ],
      [
        3,
        7
      ],
      [
        4,
        8
      ],
      [
        5,
        9
      ],
      [
        6,
        10
      ],
      [
        7,
        11
      ],
      [
        8,
        9
      ],
      [
        8,
        12
      ],
      [
        9,
        13
      ],
      [
        10,
        13
      ],
      [
        11,
        14
      ],
      [
        13,
        14
      ]
    ]
  },
  {
    "key": "fp_battle_meditation",
    "name": "Battle Meditation",
    "summary": "Link your allies' minds so they fight as one.",
    "prereqRating": 2,
    "source": "Force and Destiny core 284",
    "page": 175,
    "baseXp": 15,
    "baseText": "Spend [FORCEPOINT]: choose engaged allies, up to your Presence (you are not one of them). Each adds one automatic [SUCCESS] to every check until the end of your next turn. If you used any dark side pips, each of them has Willpower 1 lower (minimum 1) for the rest of the encounter.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: affect more allies, as many again as your Presence for each Magnitude upgrade you own."
      },
      {
        "row": 0,
        "col": 1,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 0,
        "col": 2,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Add an Easy ([DIFFICULTY]) Leadership check to the roll. If the power works and the check succeeds, you can also send simple orders to everyone affected."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: affect more allies, as many again as your Presence for each Magnitude upgrade you own."
      },
      {
        "row": 1,
        "col": 1,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 1,
        "col": 2,
        "span": 2,
        "name": "Strength",
        "xp": 10,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: affected allies add a second automatic [SUCCESS]."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: affect more allies, as many again as your Presence for each Magnitude upgrade you own."
      },
      {
        "row": 2,
        "col": 1,
        "span": 1,
        "name": "Range",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 2,
        "col": 2,
        "span": 2,
        "name": "Duration",
        "xp": 25,
        "text": "Commit [FORCE][FORCE][FORCE] to keep the effect on each ally for as long as they stay in range."
      },
      {
        "row": 3,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 20,
        "text": "Spend [FORCEPOINT]: affect more allies, as many again as your Presence for each Magnitude upgrade you own."
      },
      {
        "row": 3,
        "col": 1,
        "span": 1,
        "name": "Control",
        "xp": 20,
        "text": "Suffer 4 strain before you roll: for this use only, the power starts at close range on the planetary scale instead of engaged, and each Range upgrade adds planetary-scale range bands."
      },
      {
        "row": 3,
        "col": 2,
        "span": 2,
        "name": "Mastery",
        "xp": 25,
        "text": "With no dark side pips: pick one skill, and everyone affected counts as having as many ranks in it as the best of them. With dark side pips: anyone affected must pass an Easy ([DIFFICULTY]) Discipline check to refuse your orders."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        2
      ],
      [
        1,
        4
      ],
      [
        2,
        3
      ],
      [
        2,
        5
      ],
      [
        3,
        6
      ],
      [
        4,
        5
      ],
      [
        4,
        7
      ],
      [
        5,
        8
      ],
      [
        6,
        9
      ],
      [
        7,
        10
      ],
      [
        8,
        9
      ],
      [
        8,
        11
      ],
      [
        11,
        12
      ]
    ]
  },
  {
    "key": "fp_bind",
    "name": "Bind",
    "summary": "Hold an enemy in place.",
    "prereqRating": 2,
    "source": "Force and Destiny core 286",
    "page": 176,
    "baseXp": 15,
    "baseText": "Spend [FORCEPOINT]: one target within short range is immobilized (it cannot take maneuvers) until the end of your next turn. If you used any dark side pips, it also suffers 1 wound, ignoring soak, for each Force point you spent.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 0,
        "col": 1,
        "span": 1,
        "name": "Magnitude",
        "xp": 15,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: hold one more target in range for each Magnitude upgrade you own."
      },
      {
        "row": 0,
        "col": 2,
        "span": 1,
        "name": "Strength",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the target is also disoriented, for one round per Strength upgrade you own."
      },
      {
        "row": 0,
        "col": 3,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: each time a held target takes an action, it suffers strain equal to your Willpower."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 1,
        "col": 1,
        "span": 1,
        "name": "Magnitude",
        "xp": 20,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: hold one more target in range for each Magnitude upgrade you own."
      },
      {
        "row": 1,
        "col": 2,
        "span": 1,
        "name": "Strength",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: the target is also disoriented, for one round per Strength upgrade you own."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Duration",
        "xp": 15,
        "text": "After the power works, commit [FORCE][FORCE][FORCE]: every target you immobilized or staggered stays that way for as long as the dice stay committed and it stays in range."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: move the target one range band closer or further away."
      },
      {
        "row": 2,
        "col": 1,
        "span": 1,
        "name": "Magnitude",
        "xp": 25,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: hold one more target in range for each Magnitude upgrade you own."
      },
      {
        "row": 2,
        "col": 2,
        "span": 2,
        "name": "Strength",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: the target is also disoriented, for one round per Strength upgrade you own."
      },
      {
        "row": 3,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 20,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 3,
        "col": 1,
        "span": 3,
        "name": "Mastery",
        "xp": 25,
        "text": "If the check is not already opposed, you may add an opposed Discipline check against one target. If the power works and you win: with no dark side pips the target is staggered until the end of your next turn; with any dark side pips it suffers a Critical Injury, +10 to the roll for each Force point spent."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        2
      ],
      [
        0,
        3
      ],
      [
        0,
        4
      ],
      [
        1,
        5
      ],
      [
        2,
        6
      ],
      [
        3,
        7
      ],
      [
        5,
        9
      ],
      [
        6,
        10
      ],
      [
        7,
        8
      ],
      [
        8,
        11
      ],
      [
        9,
        12
      ],
      [
        10,
        13
      ],
      [
        11,
        13
      ],
      [
        12,
        13
      ]
    ]
  },
  {
    "key": "fp_conjure",
    "name": "Conjure",
    "summary": "Call a weapon or a tool out of thin air.",
    "prereqRating": 1,
    "source": "Unlimited Power 40",
    "page": 177,
    "baseXp": 20,
    "baseText": "Spend [FORCEPOINT]: a spectral Brawl or Melee weapon appears within engaged range of you. It has Damage +3, Critical 3, Range Engaged and Cortosis, and works like a normal weapon. It vanishes at the end of your next turn, or at once if it goes beyond short range of you. If the GM agrees, you can make a simple low-tech tool or item of encumbrance 1 or less instead.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Duration",
        "xp": 15,
        "text": "After the power works, commit [FORCE]: one conjured item for each Duration upgrade you own stays in existence for as long as it remains within short range of you. Any that goes further vanishes."
      },
      {
        "row": 0,
        "col": 1,
        "span": 1,
        "name": "Number",
        "xp": 10,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: create one more identical copy for each Number upgrade you own."
      },
      {
        "row": 0,
        "col": 2,
        "span": 2,
        "name": "Magnitude",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: the item can have 2 more encumbrance for each Magnitude upgrade you own. When conjuring a creature with Mastery, it can instead be one silhouette larger for each Magnitude upgrade you own."
      },
      {
        "row": 1,
        "col": 0,
        "span": 2,
        "name": "Magnitude",
        "xp": 20,
        "text": "Spend [FORCEPOINT]: the item can have 2 more encumbrance for each Magnitude upgrade you own. When conjuring a creature with Mastery, it can instead be one silhouette larger for each Magnitude upgrade you own."
      },
      {
        "row": 1,
        "col": 2,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: one conjured weapon gains Defensive 1, Deflection 1 or Stun 4. You can do this again for a different one of these qualities, but not the same one twice."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Duration",
        "xp": 15,
        "text": "After the power works, commit [FORCE]: one conjured item for each Duration upgrade you own stays in existence for as long as it remains within short range of you. Any that goes further vanishes."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Number",
        "xp": 10,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: create one more identical copy for each Number upgrade you own."
      },
      {
        "row": 2,
        "col": 1,
        "span": 1,
        "name": "Control",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: one conjured weapon gains Burn 3, Pierce 3 or Vicious 3. You can do this again for a different one of these qualities, but not the same one twice."
      },
      {
        "row": 2,
        "col": 2,
        "span": 1,
        "name": "Range",
        "xp": 20,
        "text": "Spend [FORCEPOINT]: conjure and keep the item one range band further away, out to extreme."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Duration",
        "xp": 15,
        "text": "After the power works, commit [FORCE]: one conjured item for each Duration upgrade you own stays in existence for as long as it remains within short range of you. Any that goes further vanishes."
      },
      {
        "row": 3,
        "col": 0,
        "span": 2,
        "name": "Mastery",
        "xp": 20,
        "text": "Spend [FORCEPOINT][FORCEPOINT][FORCEPOINT]: conjure a creature of silhouette 1 or smaller instead of an item, using the profile of a minion of your choice. It obeys you until the end of your next turn; spend a maneuver to have it take an action and a maneuver. If you have a corpse of silhouette 1 or smaller, you can animate it instead with its own profile, and it then lasts until the end of the encounter, but you gain 7 Conflict."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        2
      ],
      [
        0,
        3
      ],
      [
        1,
        2
      ],
      [
        1,
        4
      ],
      [
        2,
        4
      ],
      [
        3,
        5
      ],
      [
        3,
        6
      ],
      [
        4,
        7
      ],
      [
        4,
        8
      ],
      [
        5,
        6
      ],
      [
        5,
        9
      ],
      [
        7,
        8
      ],
      [
        7,
        11
      ],
      [
        8,
        9
      ],
      [
        9,
        10
      ]
    ]
  },
  {
    "key": "fp_ebb_flow",
    "name": "Ebb/Flow",
    "summary": "Drain your enemies' energy, or restore your own.",
    "prereqRating": 1,
    "source": "Disciples of Harmony 38",
    "page": 178,
    "baseXp": 10,
    "baseText": "Roll this together with any skill check, choosing Ebb or Flow. Ebb: spend [FORCEPOINT] to suffer 1 strain and deal 1 strain to everyone else engaged with you. Flow: spend [FORCEPOINT] to recover 1 strain. Either can be done only once per check.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: leave out one target for each Magnitude upgrade you own, so your friends are spared."
      },
      {
        "row": 0,
        "col": 1,
        "span": 2,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: affect everyone within short range, not only those engaged with you. This widens the strain only: the Threat and Failure upgrades still reach engaged opponents."
      },
      {
        "row": 0,
        "col": 3,
        "span": 1,
        "name": "Strength",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: the strain dealt or recovered goes up by 1. The strain you suffer yourself from Ebb stays at 1."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Once per encounter, spend [FORCEPOINT][FORCEPOINT][FORCEPOINT]: ask the GM one yes-or-no question about current events. The GM must answer truthfully, though the answer can still mislead."
      },
      {
        "row": 1,
        "col": 1,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Ebb: spend [FORCEPOINT] to add [THREAT] to every check made by engaged opponents until the end of your next turn. Flow: spend [FORCEPOINT] to add [ADVANTAGE] to your own checks with the same skill until the end of your next turn."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Strength",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: the [THREAT] or [ADVANTAGE] added by the upgrade before this one goes up by 1."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: leave out one target for each Magnitude upgrade you own, so your friends are spared."
      },
      {
        "row": 2,
        "col": 1,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Ebb: spend [FORCEPOINT] to add [FAILURE] to every check made by engaged opponents until the end of your next turn. Flow: spend [FORCEPOINT] to add [SUCCESS] to your own checks with the same skill until the end of your next turn."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Strength",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: the [SUCCESS] or [FAILURE] added by the upgrade before this one goes up by 1."
      },
      {
        "row": 3,
        "col": 0,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Commit [FORCE] for the rest of the encounter: roll a Force die with every skill check. Each pip, light or dark, adds [SUCCESS] or [ADVANTAGE]. Each dark pip also costs you 1 strain and 1 Conflict."
      },
      {
        "row": 3,
        "col": 2,
        "span": 2,
        "name": "Mastery",
        "xp": 20,
        "text": "Once per session for each side. Ebb: if one use of this power dealt 5 or more strain to a character, you may add an automatic [DESPAIR] to that character's next skill check. Flow: if one use of it recovered 5 or more of your strain, you may add an automatic [TRIUMPH] to your next skill check."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        2
      ],
      [
        0,
        3
      ],
      [
        1,
        4
      ],
      [
        2,
        5
      ],
      [
        4,
        5
      ],
      [
        4,
        7
      ],
      [
        5,
        6
      ],
      [
        5,
        8
      ],
      [
        7,
        8
      ],
      [
        8,
        9
      ],
      [
        8,
        10
      ],
      [
        8,
        11
      ]
    ]
  },
  {
    "key": "fp_endure",
    "name": "Endure",
    "summary": "Push through a Critical Injury as if it were not there.",
    "prereqRating": 1,
    "source": "Knights of Fate 36",
    "page": 179,
    "baseXp": 10,
    "baseText": "When you suffer a Critical Injury of Easy ([DIFFICULTY]) severity, you can commit [FORCE] at once, even out of turn, to ignore it: it has no effect and does not add +10 to later injury rolls. When you take the die back, the injury hits you in full, unless it has been treated.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Strength",
        "xp": 5,
        "text": "Endure works on injuries one severity step worse for each Strength upgrade you own. The Dead result box is not one of these steps."
      },
      {
        "row": 0,
        "col": 1,
        "span": 1,
        "name": "Control",
        "xp": 5,
        "text": "Commit one more [FORCE] to ignore one more Critical Injury, once for each Control upgrade you own."
      },
      {
        "row": 0,
        "col": 2,
        "span": 2,
        "name": "Duration",
        "xp": 10,
        "text": "As an incidental, use Endure on an injury you already have, if it is one Endure could affect."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Commit one more [FORCE] to ignore one more Critical Injury, once for each Control upgrade you own."
      },
      {
        "row": 1,
        "col": 1,
        "span": 1,
        "name": "Strength",
        "xp": 10,
        "text": "Endure works on injuries one severity step worse for each Strength upgrade you own. The Dead result box is not one of these steps."
      },
      {
        "row": 1,
        "col": 2,
        "span": 2,
        "name": "Magnitude",
        "xp": 10,
        "text": "Use Endure for an ally within short range. It ends if they move further away."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Strength",
        "xp": 15,
        "text": "Endure works on injuries one severity step worse for each Strength upgrade you own. The Dead result box is not one of these steps."
      },
      {
        "row": 2,
        "col": 1,
        "span": 1,
        "name": "Control",
        "xp": 15,
        "text": "Commit one more [FORCE] to ignore one more Critical Injury, once for each Control upgrade you own."
      },
      {
        "row": 2,
        "col": 2,
        "span": 1,
        "name": "Strength",
        "xp": 5,
        "text": "Endure can also hold off a Dead result, but only until the end of the encounter or until you take the die back. A Dead result can't be treated or healed."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Use Endure for an ally within medium range. It ends if they move further away."
      },
      {
        "row": 3,
        "col": 1,
        "span": 2,
        "name": "Mastery",
        "xp": 20,
        "text": "When you use Endure you may roll a Discipline check instead of committing [FORCE]: its difficulty is the injury's severity, with Force dice added up to your Force rating. If it succeeds and you roll at least as many Force points as the severity has [DIFFICULTY], you never suffer the injury. This can't stop a Dead result."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        2,
        3
      ],
      [
        2,
        5
      ],
      [
        4,
        5
      ],
      [
        4,
        7
      ],
      [
        5,
        6
      ],
      [
        6,
        10
      ],
      [
        7,
        8
      ],
      [
        8,
        9
      ],
      [
        9,
        11
      ]
    ]
  },
  {
    "key": "fp_enhance",
    "name": "Enhance",
    "summary": "Let the Force power your body: run, leap and react beyond your limits.",
    "prereqRating": 1,
    "source": "Age of Rebellion core 298, Force and Destiny core 288",
    "page": 180,
    "baseXp": 10,
    "baseText": "Roll this together with an Athletics check. Spend [FORCEPOINT] to add [SUCCESS] or [ADVANTAGE] (your choice) to the check, once for every point you have.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 5,
        "text": "Enhance also works with Coordination checks."
      },
      {
        "row": 0,
        "col": 1,
        "span": 1,
        "name": "Control",
        "xp": 5,
        "text": "Enhance also works with Resilience checks."
      },
      {
        "row": 0,
        "col": 2,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Force Leap: as an action, roll your Force dice. Spend [FORCEPOINT] to jump across to anywhere within short range."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 5,
        "text": "Enhance also works with Piloting (Planetary) checks."
      },
      {
        "row": 1,
        "col": 1,
        "span": 1,
        "name": "Control",
        "xp": 5,
        "text": "Enhance also works with Brawl checks."
      },
      {
        "row": 1,
        "col": 2,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Force Leap can go straight up as well as across."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 5,
        "text": "Enhance also works with Piloting (Space) checks."
      },
      {
        "row": 2,
        "col": 1,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Commit [FORCE]: your Brawn is 1 higher (up to 6) for as long as you hold it. It adds to other bonuses, but not to itself."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: Force Leap reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 3,
        "col": 0,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Commit [FORCE]: your Agility is 1 higher (up to 6) for as long as you hold it. It adds to other bonuses, but not to itself."
      },
      {
        "row": 3,
        "col": 2,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Force Leap takes a maneuver instead of an action."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        2
      ],
      [
        0,
        3
      ],
      [
        1,
        4
      ],
      [
        2,
        5
      ],
      [
        3,
        6
      ],
      [
        4,
        7
      ],
      [
        5,
        8
      ],
      [
        6,
        9
      ],
      [
        7,
        10
      ],
      [
        9,
        11
      ]
    ]
  },
  {
    "key": "fp_farsight",
    "name": "Farsight",
    "summary": "See what eyes alone cannot.",
    "prereqRating": 1,
    "source": "Savage Spirits 36",
    "page": 181,
    "baseXp": 5,
    "baseText": "Spend [FORCEPOINT]: ignore darkness or blindness and see normally out to medium range for the rest of the round (about a minute outside a fight).",
    "rows": 3,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: see microscopic detail on one object within reach."
      },
      {
        "row": 0,
        "col": 1,
        "span": 1,
        "name": "Control",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: see through one object within medium range."
      },
      {
        "row": 0,
        "col": 2,
        "span": 1,
        "name": "Control",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: make out fine detail on one object within medium range."
      },
      {
        "row": 0,
        "col": 3,
        "span": 1,
        "name": "Duration",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the sight lasts one more round (or minute) for each Duration upgrade you own."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: see one range band further for each Range upgrade you own."
      },
      {
        "row": 1,
        "col": 1,
        "span": 1,
        "name": "Duration",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the sight lasts one more round (or minute) for each Duration upgrade you own."
      },
      {
        "row": 1,
        "col": 2,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Roll this together with a Vigilance or Perception check. Spend [FORCEPOINT] to add [SUCCESS] or [ADVANTAGE] to it."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: see one range band further for each Range upgrade you own."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 15,
        "text": "After the power works, commit [FORCE]: you gain 1 rank in Perception (to a maximum of 5) for as long as you hold the die. It adds to other bonuses, but not to itself."
      },
      {
        "row": 2,
        "col": 1,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: see in every direction at once."
      },
      {
        "row": 2,
        "col": 2,
        "span": 2,
        "name": "Mastery",
        "xp": 20,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: see as if you stood somewhere else, anywhere within close range at planetary scale, far beyond normal sight."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        3
      ],
      [
        1,
        5
      ],
      [
        2,
        3
      ],
      [
        2,
        6
      ],
      [
        3,
        4
      ],
      [
        3,
        7
      ],
      [
        6,
        7
      ],
      [
        6,
        10
      ],
      [
        7,
        8
      ],
      [
        7,
        11
      ],
      [
        8,
        11
      ],
      [
        9,
        10
      ],
      [
        10,
        11
      ]
    ]
  },
  {
    "key": "fp_foresee",
    "name": "Foresee",
    "summary": "Glimpse what is about to happen.",
    "prereqRating": 1,
    "source": "Age of Rebellion core 300, Force and Destiny core 290",
    "page": 182,
    "baseXp": 10,
    "baseText": "Spend [FORCEPOINT]: gain vague hints about your own future, up to a day ahead.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 3,
        "name": "Control",
        "xp": 10,
        "text": "Roll this together with your initiative check. Spend [FORCEPOINT] to add [SUCCESS] to it."
      },
      {
        "row": 0,
        "col": 3,
        "span": 1,
        "name": "Strength",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: pick out one specific detail for each Strength upgrade you own."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: share the benefit with one engaged ally for each Magnitude upgrade you own. They get everything it gives you, the vision included."
      },
      {
        "row": 1,
        "col": 1,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: reach allies one range band further away for each Range upgrade you own."
      },
      {
        "row": 1,
        "col": 2,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "When rolled with initiative, everyone affected has +2 melee and ranged defense in the first round of combat."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Duration",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: see one more day ahead for each Duration upgrade you own."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: share the benefit with one engaged ally for each Magnitude upgrade you own. They get everything it gives you, the vision included."
      },
      {
        "row": 2,
        "col": 1,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: reach allies one range band further away for each Range upgrade you own."
      },
      {
        "row": 2,
        "col": 2,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: reach allies one range band further away for each Range upgrade you own."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Strength",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: pick out one specific detail for each Strength upgrade you own."
      },
      {
        "row": 3,
        "col": 0,
        "span": 3,
        "name": "Control",
        "xp": 15,
        "text": "When rolled with initiative, spend [FORCEPOINT]: everyone affected takes one free maneuver before the first round starts."
      },
      {
        "row": 3,
        "col": 3,
        "span": 1,
        "name": "Duration",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: see one more day ahead for each Duration upgrade you own."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        2
      ],
      [
        1,
        3
      ],
      [
        1,
        4
      ],
      [
        1,
        5
      ],
      [
        2,
        6
      ],
      [
        3,
        7
      ],
      [
        4,
        8
      ],
      [
        6,
        10
      ],
      [
        7,
        11
      ],
      [
        8,
        9
      ],
      [
        9,
        11
      ],
      [
        10,
        12
      ]
    ]
  },
  {
    "key": "fp_heal_harm",
    "name": "Heal/Harm",
    "summary": "Mend a living body, or tear at it.",
    "prereqRating": 1,
    "source": "Force and Destiny core 292",
    "page": 183,
    "baseXp": 15,
    "baseText": "Heal (light side users only): spend [FORCEPOINT] to heal wounds equal to your Intellect on one living creature you are engaged with, or on yourself. This counts as one stimpack use on that target. Harm: spend [FORCEPOINT] to deal wounds equal to your Intellect, ignoring soak, to one engaged living target. Harm gives you 1 Conflict.",
    "rows": 3,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 0,
        "col": 1,
        "span": 1,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: affect one more target in range for each Magnitude upgrade you own."
      },
      {
        "row": 0,
        "col": 2,
        "span": 1,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: affect one more target in range for each Magnitude upgrade you own."
      },
      {
        "row": 0,
        "col": 3,
        "span": 1,
        "name": "Control",
        "xp": 20,
        "text": "Heal: if you used no dark side pips, the target also recovers strain equal to the wounds healed. Harm: if you used any dark side pips, you recover strain equal to the wounds you dealt to one target."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 20,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 1,
        "col": 1,
        "span": 1,
        "name": "Magnitude",
        "xp": 10,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: affect one more target in range for each Magnitude upgrade you own."
      },
      {
        "row": 1,
        "col": 2,
        "span": 1,
        "name": "Strength",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: heal or deal 1 more wound for each Strength upgrade you own."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Control",
        "xp": 20,
        "text": "Heal: spend [FORCEPOINT] to end staggered, immobilized or disoriented on one target. Harm: spend [FORCEPOINT] to heal one engaged living creature (you may pick yourself) by the wounds you dealt to one target; it counts as a stimpack use and that character gains 1 Conflict. Each use must heal someone different."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 20,
        "text": "Heal or deal extra wounds equal to your ranks in Medicine."
      },
      {
        "row": 2,
        "col": 1,
        "span": 1,
        "name": "Control",
        "xp": 20,
        "text": "Heal: add a Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Medicine check to the roll. If you heal a target at least 1 wound and the check succeeds, that target also loses one Critical Injury. Harm: if the check is not already opposed, add an opposed Medicine check against the target's Resilience. If you wound the target and win, it also suffers a Critical Injury, +10 to the roll for each [ADVANTAGE][ADVANTAGE] you spend."
      },
      {
        "row": 2,
        "col": 2,
        "span": 1,
        "name": "Mastery",
        "xp": 20,
        "text": "Once per session. Heal: spend [FORCEPOINT][FORCEPOINT][FORCEPOINT][FORCEPOINT] to revive one target of the power who died since the end of your last turn; the injury that killed them is removed. Harm: when this power kills a sentient living target, revive one engaged character who died this encounter; the injury that killed them is removed, and you and they each gain 7 Conflict."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Strength",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: heal or deal 1 more wound for each Strength upgrade you own."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        2
      ],
      [
        0,
        3
      ],
      [
        0,
        4
      ],
      [
        1,
        5
      ],
      [
        2,
        6
      ],
      [
        4,
        8
      ],
      [
        5,
        6
      ],
      [
        5,
        9
      ],
      [
        6,
        7
      ],
      [
        6,
        10
      ],
      [
        7,
        8
      ],
      [
        7,
        11
      ],
      [
        8,
        12
      ],
      [
        11,
        12
      ]
    ]
  },
  {
    "key": "fp_imbue",
    "name": "Imbue",
    "summary": "Lend an ally your strength for a moment.",
    "prereqRating": 2,
    "source": "Disciples of Harmony 36",
    "page": 184,
    "baseXp": 15,
    "baseText": "Spend [FORCEPOINT][FORCEPOINT]: raise one characteristic of another engaged character by 1 (up to 6) until the end of your next turn. One character per check, and each character once per encounter. If you used dark side pips, raise a second characteristic too, but you and the target each suffer 3 strain.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 2,
        "name": "Strength",
        "xp": 5,
        "text": "With no dark side pips: Critical Injuries the target suffers or deals roll 10 lower for each Strength upgrade you own. With no light side pips: they roll 10 higher instead."
      },
      {
        "row": 0,
        "col": 2,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: while the boost lasts, the target counts as having your ranks in one skill that uses the characteristic you raised."
      },
      {
        "row": 0,
        "col": 3,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 1,
        "col": 0,
        "span": 2,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 1,
        "col": 2,
        "span": 2,
        "name": "Range",
        "xp": 15,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 2,
        "col": 0,
        "span": 2,
        "name": "Strength",
        "xp": 10,
        "text": "With no dark side pips: Critical Injuries the target suffers or deals roll 10 lower for each Strength upgrade you own. With no light side pips: they roll 10 higher instead."
      },
      {
        "row": 2,
        "col": 2,
        "span": 1,
        "name": "Mastery",
        "xp": 25,
        "text": "The boost is +2 (up to 7) instead of +1."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Duration",
        "xp": 10,
        "text": "After the power works, commit [FORCE][FORCE] to keep the boost going for as long as the target stays in range."
      },
      {
        "row": 3,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 15,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 3,
        "col": 1,
        "span": 2,
        "name": "Strength",
        "xp": 20,
        "text": "With no dark side pips: Critical Injuries the target suffers or deals roll 10 lower for each Strength upgrade you own. With no light side pips: they roll 10 higher instead."
      },
      {
        "row": 3,
        "col": 3,
        "span": 1,
        "name": "Duration",
        "xp": 20,
        "text": "Keeping the boost going takes only [FORCE] committed instead of [FORCE][FORCE]."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        3
      ],
      [
        1,
        4
      ],
      [
        2,
        5
      ],
      [
        3,
        5
      ],
      [
        4,
        5
      ],
      [
        4,
        6
      ],
      [
        5,
        8
      ],
      [
        6,
        9
      ],
      [
        7,
        10
      ],
      [
        8,
        11
      ],
      [
        9,
        10
      ]
    ]
  },
  {
    "key": "fp_influence",
    "name": "Influence",
    "summary": "Touch another mind: calm it, frighten it, or bend it.",
    "prereqRating": 1,
    "source": "Edge of the Empire core 282, Force and Destiny core 294",
    "page": 185,
    "baseXp": 10,
    "baseText": "Spend [FORCEPOINT]: one living target you are engaged with suffers 1 strain. When you shape feelings, light side pips can only stir good ones (calm, friendship) and dark side pips only bad ones (fear, rage, hatred). Either can cause confusion.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 0,
        "col": 1,
        "span": 1,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: affect one more target for each Magnitude upgrade you own."
      },
      {
        "row": 0,
        "col": 2,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Add an opposed Discipline check against the target. If it succeeds and you spend [FORCEPOINT], the target feels an emotion you choose or believes something untrue, for 1 round or 5 minutes."
      },
      {
        "row": 1,
        "col": 0,
        "span": 3,
        "name": "Control",
        "xp": 15,
        "text": "Roll this together with a Coercion, Charm, Deception, Leadership or Negotiation check. Spend [FORCEPOINT] to add [SUCCESS] or [ADVANTAGE] (your choice) to it."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Strength",
        "xp": 10,
        "text": "The basic power deals 2 strain instead of 1."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 2,
        "col": 1,
        "span": 1,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: affect one more target for each Magnitude upgrade you own."
      },
      {
        "row": 2,
        "col": 2,
        "span": 1,
        "name": "Duration",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the effect lasts one more round (or minute) for each Duration upgrade you own."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Duration",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the effect lasts one more round (or minute) for each Duration upgrade you own."
      },
      {
        "row": 3,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 3,
        "col": 1,
        "span": 1,
        "name": "Magnitude",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: affect one more target for each Magnitude upgrade you own."
      },
      {
        "row": 3,
        "col": 2,
        "span": 1,
        "name": "Duration",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the effect lasts one more round (or minute) for each Duration upgrade you own."
      },
      {
        "row": 3,
        "col": 3,
        "span": 1,
        "name": "Duration",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the effect lasts one more round (or minute) for each Duration upgrade you own."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        2
      ],
      [
        0,
        3
      ],
      [
        1,
        4
      ],
      [
        2,
        4
      ],
      [
        3,
        5
      ],
      [
        4,
        6
      ],
      [
        4,
        7
      ],
      [
        5,
        9
      ],
      [
        6,
        10
      ],
      [
        7,
        11
      ],
      [
        8,
        9
      ],
      [
        8,
        12
      ],
      [
        9,
        13
      ],
      [
        12,
        13
      ]
    ]
  },
  {
    "key": "fp_manipulate",
    "name": "Manipulate",
    "summary": "Mend machines with a thought.",
    "prereqRating": 1,
    "source": "Endless Vigil 36",
    "page": 186,
    "baseXp": 10,
    "baseText": "Spend [FORCEPOINT]: one vehicle or starship you are engaged with recovers 1 system strain. You can do this several times in one use.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 5,
        "text": "Commit [FORCE]: one damaged weapon or item works as if undamaged for as long as the die stays committed. Commit another [FORCE] for each further item."
      },
      {
        "row": 0,
        "col": 1,
        "span": 1,
        "name": "Strength",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the target recovers 1 more strain or system strain, or heals 1 more wound, for each Strength upgrade you own."
      },
      {
        "row": 0,
        "col": 2,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Commit [FORCE]: the system strain threshold of one engaged vehicle is 3 higher for each die committed."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Roll this together with a Mechanics check. Spend [FORCEPOINT] to add [SUCCESS] or [ADVANTAGE] to it."
      },
      {
        "row": 1,
        "col": 1,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 1,
        "col": 2,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: an engaged droid heals wounds equal to your Intellect. This counts as one use of an emergency repair patch on that droid."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "When you attack a droid, vehicle or other machine at engaged range, spend [FORCEPOINT] to deal 1 extra strain or system strain."
      },
      {
        "row": 2,
        "col": 0,
        "span": 2,
        "name": "Control",
        "xp": 15,
        "text": "Commit [FORCE]: the hull trauma threshold of one engaged vehicle is 3 higher for each die committed."
      },
      {
        "row": 2,
        "col": 2,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Strength",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: the target recovers 1 more strain or system strain, or heals 1 more wound, for each Strength upgrade you own."
      },
      {
        "row": 3,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 15,
        "text": "Commit [FORCE]: upgrade your Computers and Mechanics checks once for as long as you hold it."
      },
      {
        "row": 3,
        "col": 1,
        "span": 1,
        "name": "Range",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 3,
        "col": 2,
        "span": 2,
        "name": "Mastery",
        "xp": 20,
        "text": "When rolled with a Mechanics check, spend [FORCEPOINT][FORCEPOINT] to add [TRIUMPH] to it."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        3
      ],
      [
        1,
        4
      ],
      [
        2,
        3
      ],
      [
        2,
        5
      ],
      [
        3,
        6
      ],
      [
        3,
        7
      ],
      [
        4,
        8
      ],
      [
        5,
        6
      ],
      [
        5,
        8
      ],
      [
        6,
        9
      ],
      [
        7,
        10
      ],
      [
        8,
        12
      ],
      [
        9,
        10
      ],
      [
        9,
        13
      ],
      [
        11,
        12
      ],
      [
        12,
        13
      ]
    ]
  },
  {
    "key": "fp_misdirect",
    "name": "Misdirect",
    "summary": "Hide things in plain sight, or show what is not there.",
    "prereqRating": 1,
    "source": "Force and Destiny core 296",
    "page": 187,
    "baseXp": 15,
    "baseText": "Spend [FORCEPOINT]: one living target within short range stops perceiving one person or object of silhouette 1 or smaller that it could otherwise see. It can't see or sense it in any way until the start of your next turn.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 0,
        "col": 1,
        "span": 1,
        "name": "Duration",
        "xp": 5,
        "text": "Commit [FORCE][FORCE] to keep the illusion going for as long as the fooled target stays in range."
      },
      {
        "row": 0,
        "col": 2,
        "span": 1,
        "name": "Strength",
        "xp": 5,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: hide or create something one silhouette larger for each Strength upgrade you own."
      },
      {
        "row": 0,
        "col": 3,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Change how the person or object looks, instead of hiding it."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: fool more targets, as many again as your Presence for each Magnitude upgrade you own."
      },
      {
        "row": 1,
        "col": 1,
        "span": 1,
        "name": "Magnitude",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: fool more targets, as many again as your Presence for each Magnitude upgrade you own."
      },
      {
        "row": 1,
        "col": 2,
        "span": 1,
        "name": "Strength",
        "xp": 10,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: hide or create something one silhouette larger for each Strength upgrade you own."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Control",
        "xp": 15,
        "text": "Instead of hiding something, show the target a phantom person, creature or object of silhouette 1 or smaller. Add an opposed Deception check against the target's Vigilance to the roll; the illusion works only if you also win it. If you used dark side pips, each target also suffers 1 strain for each Force point you spent."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 2,
        "col": 1,
        "span": 1,
        "name": "Control",
        "xp": 15,
        "text": "Commit one or more [FORCE]: attacks against you add [THREAT] for each die committed."
      },
      {
        "row": 2,
        "col": 2,
        "span": 1,
        "name": "Strength",
        "xp": 15,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: hide or create something one silhouette larger for each Strength upgrade you own."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Mastery",
        "xp": 20,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: hide or create extra things, as many as your Cunning plus your ranks in Deception."
      },
      {
        "row": 3,
        "col": 0,
        "span": 2,
        "name": "Range",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 3,
        "col": 2,
        "span": 2,
        "name": "Strength",
        "xp": 15,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: hide or create something one silhouette larger for each Strength upgrade you own."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        4
      ],
      [
        1,
        2
      ],
      [
        1,
        5
      ],
      [
        2,
        3
      ],
      [
        2,
        6
      ],
      [
        3,
        7
      ],
      [
        4,
        8
      ],
      [
        5,
        9
      ],
      [
        6,
        10
      ],
      [
        7,
        8
      ],
      [
        7,
        11
      ],
      [
        9,
        10
      ],
      [
        9,
        13
      ],
      [
        11,
        12
      ],
      [
        11,
        14
      ]
    ]
  },
  {
    "key": "fp_move",
    "name": "Move",
    "summary": "Lift, push and throw things without touching them.",
    "prereqRating": 1,
    "source": "Age of Rebellion core 296, Edge of the Empire core 284, Force and Destiny core 298",
    "page": 188,
    "baseXp": 10,
    "baseText": "Spend [FORCEPOINT]: move one object of silhouette 0 (something a person could carry) that is within short range to anywhere within the power's range. The range starts at short. This can be done once per check; Magnitude moves more.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: move one more object for each Magnitude upgrade you own."
      },
      {
        "row": 0,
        "col": 1,
        "span": 1,
        "name": "Strength",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: move objects one silhouette larger for each Strength upgrade you own."
      },
      {
        "row": 0,
        "col": 2,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 0,
        "col": 3,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: move one more object for each Magnitude upgrade you own."
      },
      {
        "row": 1,
        "col": 1,
        "span": 1,
        "name": "Strength",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: move objects one silhouette larger for each Strength upgrade you own."
      },
      {
        "row": 1,
        "col": 2,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Hurl objects as a ranged attack: add a Discipline check to the roll, with difficulty equal to the object's silhouette instead of the range difficulty. You need enough Force points to move the object to the target, and you must succeed. It hits for 10 damage per silhouette (5 for silhouette 0) plus net [SUCCESS], and the object is damaged too. Ranged defense, aiming and soak work as normal; several objects at several targets use the Auto-fire rules."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: move one more object for each Magnitude upgrade you own."
      },
      {
        "row": 2,
        "col": 1,
        "span": 1,
        "name": "Strength",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: move objects one silhouette larger for each Strength upgrade you own."
      },
      {
        "row": 2,
        "col": 2,
        "span": 1,
        "name": "Control",
        "xp": 5,
        "text": "Pull objects out of secure mountings, or out of someone's grip."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Range",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 3,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: move one more object for each Magnitude upgrade you own."
      },
      {
        "row": 3,
        "col": 1,
        "span": 1,
        "name": "Strength",
        "xp": 20,
        "text": "Spend [FORCEPOINT]: move objects one silhouette larger for each Strength upgrade you own."
      },
      {
        "row": 3,
        "col": 2,
        "span": 2,
        "name": "Control",
        "xp": 15,
        "text": "Fine control: do anything at range that you could do with your hands."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        2
      ],
      [
        0,
        3
      ],
      [
        0,
        4
      ],
      [
        1,
        5
      ],
      [
        2,
        6
      ],
      [
        3,
        7
      ],
      [
        4,
        7
      ],
      [
        5,
        8
      ],
      [
        6,
        9
      ],
      [
        7,
        10
      ],
      [
        7,
        11
      ],
      [
        8,
        12
      ],
      [
        9,
        13
      ],
      [
        10,
        14
      ],
      [
        11,
        14
      ]
    ]
  },
  {
    "key": "fp_protect_unleash",
    "name": "Protect/Unleash",
    "summary": "Turn energy aside, or hurl it at your enemies.",
    "prereqRating": 3,
    "source": "Force and Destiny core 300",
    "page": 189,
    "baseXp": 20,
    "baseText": "Protect: choose yourself or an engaged ally (dark side users: only yourself). Roll your Force dice with an Average ([DIFFICULTY][DIFFICULTY]) Discipline check, spend [FORCEPOINT][FORCEPOINT] and pass the check. Until the start of your next turn, the first energy hit on that character (blaster, lightsaber, Force power and the like) loses damage equal to your Willpower plus 1 for each [SUCCESS]. Unleash: roll your Force dice as a ranged attack, with an Average ([DIFFICULTY][DIFFICULTY]) Discipline check in place of the range difficulty. It hits only if the check succeeds and you spend [FORCEPOINT][FORCEPOINT]: short range, base damage equal to your Willpower plus net [SUCCESS], Crit 4. Unleash gives you 1 Conflict.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 0,
        "col": 1,
        "span": 1,
        "name": "Strength",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: Protect blocks 1 more damage, or Unleash deals 1 more, for each Strength upgrade you own."
      },
      {
        "row": 0,
        "col": 2,
        "span": 1,
        "name": "Strength",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: Protect blocks 1 more damage, or Unleash deals 1 more, for each Strength upgrade you own."
      },
      {
        "row": 0,
        "col": 3,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Protect: for each [ADVANTAGE] you spend from the Discipline check, you gain +1 ranged and melee defense until the start of your next turn. Unleash: for each [ADVANTAGE] you spend from the Discipline check, the target suffers 1 strain, and soak doesn't reduce it."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 1,
        "col": 1,
        "span": 1,
        "name": "Magnitude",
        "xp": 10,
        "text": "Protect: spend [FORCEPOINT] to shield one more character for each Magnitude upgrade you own; it still cuts the damage of only one hit among them all. Unleash: spend [FORCEPOINT] to also hit one more enemy engaged with your target for each Magnitude upgrade you own, for the same damage; each enemy can be hit only once."
      },
      {
        "row": 1,
        "col": 2,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT][FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Control",
        "xp": 15,
        "text": "Protect: spend [FORCEPOINT] to guard against every kind of attack, not only energy. Unleash: spend [FORCEPOINT] to give the attack Ensnare 2."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Magnitude",
        "xp": 20,
        "text": "Protect: spend [FORCEPOINT] to shield one more character for each Magnitude upgrade you own; it still cuts the damage of only one hit among them all. Unleash: spend [FORCEPOINT] to also hit one more enemy engaged with your target for each Magnitude upgrade you own, for the same damage; each enemy can be hit only once."
      },
      {
        "row": 2,
        "col": 1,
        "span": 1,
        "name": "Strength",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: Protect blocks 1 more damage, or Unleash deals 1 more, for each Strength upgrade you own."
      },
      {
        "row": 2,
        "col": 2,
        "span": 1,
        "name": "Strength",
        "xp": 20,
        "text": "Spend [FORCEPOINT]: Protect blocks 1 more damage, or Unleash deals 1 more, for each Strength upgrade you own."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Duration",
        "xp": 15,
        "text": "Protect: if you used no dark side pips, the barrier cuts every energy attack that hits the target before the start of your next turn, not just the first. Unleash: spend [FORCEPOINT] to give the attack Burn 2."
      },
      {
        "row": 3,
        "col": 0,
        "span": 2,
        "name": "Control",
        "xp": 25,
        "text": "Once per session, by spending a Destiny point: light side users may use Protect out of turn as an incidental; dark side users may use Unleash as a maneuver."
      },
      {
        "row": 3,
        "col": 2,
        "span": 2,
        "name": "Mastery",
        "xp": 25,
        "text": "Protect (light side users): spend [FORCEPOINT][FORCEPOINT]: every attack this power brings to 0 damage, counted before soak, rebounds on its attacker for the damage it would have done before your reduction. Unleash (dark side users): spend [FORCEPOINT] to lower the attack's Crit rating to 1."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        2
      ],
      [
        0,
        4
      ],
      [
        1,
        5
      ],
      [
        2,
        3
      ],
      [
        2,
        6
      ],
      [
        3,
        4
      ],
      [
        3,
        7
      ],
      [
        4,
        8
      ],
      [
        5,
        6
      ],
      [
        5,
        9
      ],
      [
        6,
        7
      ],
      [
        6,
        10
      ],
      [
        7,
        8
      ],
      [
        8,
        12
      ],
      [
        9,
        13
      ],
      [
        10,
        11
      ],
      [
        12,
        14
      ]
    ]
  },
  {
    "key": "fp_seek",
    "name": "Seek",
    "summary": "Let the Force lead you to what is lost or hidden.",
    "prereqRating": 1,
    "source": "Force and Destiny core 302",
    "page": 190,
    "baseXp": 10,
    "baseText": "Spend [FORCEPOINT][FORCEPOINT]: learn roughly where a person or object you know of is, or which way it lies, however far away. Or spend [FORCEPOINT] and pass an Average ([DIFFICULTY][DIFFICULTY]) Vigilance check rolled with the power to see through every trick fooling your senses: holograms, cloaking, Force illusions, even disguises if the GM allows (not lies). If another Force user made the illusion, your Vigilance is opposed by their Discipline instead.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 2,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: learn one more detail about where the target is for each Magnitude upgrade you own."
      },
      {
        "row": 0,
        "col": 2,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Commit [FORCE]: upgrade your Vigilance and Perception checks once for as long as you hold it."
      },
      {
        "row": 1,
        "col": 0,
        "span": 1,
        "name": "Strength",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: dispel one Force illusion for each Strength upgrade you own."
      },
      {
        "row": 1,
        "col": 1,
        "span": 2,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: learn one more detail about where the target is for each Magnitude upgrade you own."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: learn one more detail about where the target is for each Magnitude upgrade you own."
      },
      {
        "row": 2,
        "col": 0,
        "span": 1,
        "name": "Control",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: track one more target."
      },
      {
        "row": 2,
        "col": 1,
        "span": 2,
        "name": "Strength",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: dispel one Force illusion for each Strength upgrade you own."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Magnitude",
        "xp": 15,
        "text": "Spend [FORCEPOINT]: learn one more detail about where the target is for each Magnitude upgrade you own."
      },
      {
        "row": 3,
        "col": 0,
        "span": 1,
        "name": "Duration",
        "xp": 20,
        "text": "Commit [FORCE] to keep tracking the target as it moves."
      },
      {
        "row": 3,
        "col": 1,
        "span": 2,
        "name": "Control",
        "xp": 15,
        "text": "Commit [FORCE][FORCE][FORCE]: your attacks gain Pierce equal to your Cunning plus your ranks in Perception, or add that much to a Pierce rating they already have."
      },
      {
        "row": 3,
        "col": 3,
        "span": 1,
        "name": "Mastery",
        "xp": 20,
        "text": "Roll your Force dice and spend [FORCEPOINT][FORCEPOINT][FORCEPOINT]: add [TRIUMPH] to your attacks against one target for the rest of the encounter."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        2
      ],
      [
        1,
        3
      ],
      [
        2,
        5
      ],
      [
        3,
        6
      ],
      [
        4,
        5
      ],
      [
        4,
        7
      ],
      [
        6,
        7
      ],
      [
        6,
        9
      ],
      [
        7,
        8
      ],
      [
        7,
        10
      ],
      [
        8,
        11
      ]
    ]
  },
  {
    "key": "fp_sense",
    "name": "Sense",
    "summary": "Feel the living things, and the feelings, around you.",
    "prereqRating": 1,
    "source": "Edge of the Empire core 280, Force and Destiny core 304",
    "page": 191,
    "baseXp": 10,
    "baseText": "Spend [FORCEPOINT]: sense every living thing within short range. Or spend [FORCEPOINT] to feel the current emotions of one living target you are engaged with.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Commit [FORCE]: once per round, when you are attacked, upgrade the difficulty of that attack once."
      },
      {
        "row": 0,
        "col": 2,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: read the surface thoughts of one living target you are engaged with."
      },
      {
        "row": 1,
        "col": 0,
        "span": 2,
        "name": "Duration",
        "xp": 10,
        "text": "Each committed effect of Sense can trigger one more time per round."
      },
      {
        "row": 1,
        "col": 2,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: you sense living things one range band further for each Range upgrade you own."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Magnitude",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: sense the emotions or thoughts of one more target for each Magnitude upgrade you own."
      },
      {
        "row": 2,
        "col": 0,
        "span": 2,
        "name": "Strength",
        "xp": 10,
        "text": "The committed effects of Sense upgrade twice instead of once."
      },
      {
        "row": 2,
        "col": 2,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: you sense living things one range band further for each Range upgrade you own."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Magnitude",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: sense the emotions or thoughts of one more target for each Magnitude upgrade you own."
      },
      {
        "row": 3,
        "col": 0,
        "span": 2,
        "name": "Control",
        "xp": 10,
        "text": "Commit [FORCE]: once per round, when you make an attack, upgrade it once."
      },
      {
        "row": 3,
        "col": 2,
        "span": 1,
        "name": "Range",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: you sense living things one range band further for each Range upgrade you own."
      },
      {
        "row": 3,
        "col": 3,
        "span": 1,
        "name": "Magnitude",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: sense the emotions or thoughts of one more target for each Magnitude upgrade you own."
      }
    ],
    "links": [
      [
        0,
        1
      ],
      [
        0,
        2
      ],
      [
        1,
        3
      ],
      [
        2,
        4
      ],
      [
        2,
        5
      ],
      [
        3,
        6
      ],
      [
        4,
        7
      ],
      [
        5,
        8
      ],
      [
        6,
        9
      ],
      [
        7,
        10
      ],
      [
        8,
        11
      ]
    ]
  },
  {
    "key": "fp_suppress",
    "name": "Suppress",
    "summary": "Smother other Force users' powers.",
    "prereqRating": 1,
    "source": "Keeping the Peace 39",
    "page": 192,
    "baseXp": 10,
    "baseText": "Spend [FORCEPOINT]: until the end of your next turn, an enemy who makes a skill check as part of a Force power check against you or any ally within short range adds one automatic [FAILURE] to it.",
    "rows": 4,
    "cells": [
      {
        "row": 0,
        "col": 0,
        "span": 2,
        "name": "Strength",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: add one more automatic [FAILURE] for each Strength upgrade you own."
      },
      {
        "row": 0,
        "col": 2,
        "span": 1,
        "name": "Duration",
        "xp": 5,
        "text": "Commit [FORCE] to keep the effect on each protected ally while they stay in range."
      },
      {
        "row": 0,
        "col": 3,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 1,
        "col": 0,
        "span": 3,
        "name": "Control",
        "xp": 10,
        "text": "Commit one or more [FORCE]: when an enemy uses a Force power on you, it has 1 fewer Force point for each die committed."
      },
      {
        "row": 1,
        "col": 3,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 2,
        "col": 0,
        "span": 2,
        "name": "Strength",
        "xp": 10,
        "text": "Spend [FORCEPOINT]: add one more automatic [FAILURE] for each Strength upgrade you own."
      },
      {
        "row": 2,
        "col": 2,
        "span": 1,
        "name": "Control",
        "xp": 10,
        "text": "Once per session, spend a Destiny point to use Suppress out of turn, as an incidental."
      },
      {
        "row": 2,
        "col": 3,
        "span": 1,
        "name": "Range",
        "xp": 5,
        "text": "Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own."
      },
      {
        "row": 3,
        "col": 0,
        "span": 2,
        "name": "Mastery",
        "xp": 20,
        "text": "Add an opposed Discipline check against another Force user within short range. If it succeeds and you spend [FORCEPOINT][FORCEPOINT], the target takes back all its committed Force dice and everything they were sustaining ends."
      },
      {
        "row": 3,
        "col": 2,
        "span": 2,
        "name": "Control",
        "xp": 15,
        "text": "When an enemy targets you or anyone else under your Suppress with a hostile Force power and uses dark side pips to generate Force points, that enemy suffers strain equal to your ranks in Discipline."
      }
    ],
    "links": [
      [
        0,
        2
      ],
      [
        1,
        2
      ],
      [
        1,
        4
      ],
      [
        2,
        3
      ],
      [
        2,
        4
      ],
      [
        4,
        5
      ],
      [
        4,
        6
      ],
      [
        4,
        7
      ],
      [
        6,
        9
      ],
      [
        7,
        8
      ],
      [
        7,
        10
      ]
    ]
  }
];
