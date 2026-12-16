window.SW = window.SW || {};
// Talents. The description is a short summary of each rule in this site's own
// words, with dice and results as [BOOST]-style tokens. Read the books for the
// full rules: sources gives book and page. force marks Force talents; use holds
// the costs, limits and checks the HUD's Use box works from. errata is the note
// behind the Errata chip, kept out of the description.
window.SW.talents = [
  {
    "key": "ASTEPAHEAD",
    "name": "A Step Ahead",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: suffer 2 strain to treat your Cunning as 1 higher until the encounter ends.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 30
      }
    ],
    "use": {
      "limit": "session",
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "ACKLAYSCST",
    "name": "Acklay's Scything Strike",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Your Brawl attacks gain Pierce equal to your Force rating. If they already have Pierce, add your Force rating to it.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "BRAWL"
      ]
    }
  },
  {
    "key": "ADAPT",
    "name": "Adaptable",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "On a check using a skill you have no ranks in, spend a Destiny Point to cancel one [DESPAIR], or to cancel [THREAT] equal to your ranks in Cool.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 37
      }
    ],
    "use": {
      "destiny": 1,
      "mentions": [
        "COOL"
      ]
    }
  },
  {
    "key": "ADV",
    "name": "Adversary",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Combat checks against you are upgraded once per rank ([DIFFICULTY] becomes [CHALLENGE]).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 142
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 138
      }
    ]
  },
  {
    "key": "AAO",
    "name": "Against All Odds",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "Once per session, you can take this action even while incapacitated from exceeding your wound threshold. Make a Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Resilience check, rolling [FORCE] equal to your Force rating. Heal 1 wound per [SUCCESS]. Each [FORCEPOINT] you spend adds [SUCCESS].",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 138
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Resilience"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": true
      },
      "mentions": [
        "RESIL"
      ]
    }
  },
  {
    "key": "AGGRNEG",
    "name": "Aggressive Negotiations",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "Once per session: make a Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Lightsaber check. If you pass, your Negotiation checks drop 2 difficulty ([DIFFICULTY][DIFFICULTY]), to a minimum of Simple, for the rest of the encounter.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 28
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Lightsaber"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "LTSABER",
        "NEG"
      ]
    }
  },
  {
    "key": "ALCARTS",
    "name": "Alchemical Arts",
    "ranked": true,
    "activation": "Incidental",
    "force": true,
    "description": "After a crafting check for a potion or talisman, you may suffer strain up to 2 per rank. Every 2 strain adds one [LIGHT] or [DARK] to the result. Each [DARK] added also gives you 1 Conflict.",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 32
      }
    ]
  },
  {
    "key": "ALLTERDRIV",
    "name": "All-Terrain Driver",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Difficult terrain gives you no penalties while you drive with Piloting (Planetary).",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 142
      },
      {
        "book": "No Disintegrations",
        "page": 34
      },
      {
        "book": "Enter the Unknown",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "PILOTPL"
      ]
    }
  },
  {
    "key": "ALTEREDDEAL",
    "name": "Altered Deal",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Once per session, as the Altered Deal action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Coercion check. Pass: a deal already struck changes sharply in your favor. Explain how you arranged it and what the new terms are.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 111
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Coercion"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "COERC"
      ]
    }
  },
  {
    "key": "AMBUSH",
    "name": "Ambush",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per round, while in cover, as a maneuver: before your turn ends, add damage equal to your ranks in Stealth to one hit of your next successful attack on a target in short range, using a personal weapon.",
    "sources": [
      {
        "book": "Forged in Battle",
        "page": 34
      }
    ],
    "use": {
      "limit": "round",
      "mentions": [
        "STEAL"
      ]
    }
  },
  {
    "key": "ANALYZEDATA",
    "name": "Analyze Data",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, after you capture or steal data on an opponent: Average ([DIFFICULTY][DIFFICULTY]) Knowledge (Warfare) check. Pass: once before the session ends, add [SUCCESS] equal to your ranks in Knowledge (Warfare) on one check tied to that data. The GM decides which checks qualify.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 30
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Warfare"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "WARF"
      ]
    }
  },
  {
    "key": "ANAT",
    "name": "Anatomy Lessons",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "After you hit with a personal weapon, spend a Destiny Point: one hit deals extra damage equal to your Intellect.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 142
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 138
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "ANIMALBOND",
    "name": "Animal Bond",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Outside structured encounters, bond with one animal you are dealing with. Its silhouette can be no more than half your Force rating, rounded down. The bond lasts while you want it to, unless abuse or other reasons break it (GM's call). The animal stays near you and the player sets its general behavior, though it still acts like an animal. In structured encounters, once per round, spend a maneuver to have it take one action and one maneuver, if it can see and hear you (about medium range). Otherwise it stays out of the fight.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": "138-139"
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "ANIMALBONDIMP",
    "name": "Animal Bond (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "When you spend a maneuver directing your bonded animal, you can also suffer 1 strain so its next check gains [BOOST].",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": "138-139"
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "ANIMALEMP",
    "name": "Animal Empathy",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "When you handle, tame or control an animal, add [FORCE] up to your Force rating. Each [FORCEPOINT] spent adds your choice of [SUCCESS] or [ADVANTAGE].",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 139
      }
    ]
  },
  {
    "key": "ANTREAS",
    "name": "Another's Treasure",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "An item's condition never lowers the price you get when selling it, and you can always find someone to buy it, however worthless it looks. The GM sets the details, and a buyer may take time to find.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 37
      }
    ]
  },
  {
    "key": "ARM",
    "name": "Armor Master",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "+1 soak while you wear armor.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 142
      },
      {
        "book": "Collapse of the Republic",
        "page": 37
      },
      {
        "book": "Rise of the Separatists",
        "page": 37
      },
      {
        "book": "Keeping the Peace",
        "page": 30
      }
    ]
  },
  {
    "key": "ARMIMP",
    "name": "Armor Master (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "+1 defense while you wear armor with soak 2 or more.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 142
      },
      {
        "book": "Collapse of the Republic",
        "page": 37
      },
      {
        "book": "Rise of the Separatists",
        "page": 37
      },
      {
        "book": "Keeping the Peace",
        "page": 30
      }
    ]
  },
  {
    "key": "ARMSUP",
    "name": "Armor Master (Supreme)",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Once per round, when you suffer a Critical Injury, suffer 3 strain: lower the Critical Injury roll by 10 per point of your soak (never below 1).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 142
      },
      {
        "book": "Collapse of the Republic",
        "page": 37
      },
      {
        "book": "Rise of the Separatists",
        "page": 37
      },
      {
        "book": "Keeping the Peace",
        "page": 30
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 3
      }
    }
  },
  {
    "key": "ASTHEFORCEWI",
    "name": "As the Force Wills It",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "To heal strain after an encounter, you can roll Easy ([DIFFICULTY]) Knowledge (Lore) in place of Discipline or Cool. Spend [TRIUMPH] to heal all your strain.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 111
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Lore"
        ],
        "char": "",
        "diff": 1,
        "level": "Easy",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "COOL",
        "DISC",
        "LORE"
      ]
    }
  },
  {
    "key": "ASSAULTDR",
    "name": "Assault Drop",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session, while you pilot a vehicle or starship: every passenger aboard, and every ally engaged with it, may embark or disembark at once as an incidental, even out of turn.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 37
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "ATANYCOST",
    "name": "At Any Cost",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Force a reroll of a Mass Combat check by suffering a Critical Injury. The GM may ask you to give up an item, vehicle or person that matters to you instead.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 37
      }
    ]
  },
  {
    "key": "ATARU",
    "name": "Ataru Technique",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Roll Lightsaber checks with Agility in place of Brawn.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 139
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "BACKROOM",
    "name": "Backroom Deal",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per encounter: take the Backroom Deal action, a Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Negotiation check. Pass: reveal a hidden deal you made earlier that changes this scene and gives the PCs a real edge (GM has final say). Fail with [DESPAIR]: the GM may have the deal backfire badly.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 37
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Negotiation"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "NEG"
      ]
    }
  },
  {
    "key": "BACT",
    "name": "Bacta Specialist",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Patients you supervise in a bacta tank, under supervised medical care or in long-term care heal 1 extra wound per rank whenever they heal.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      }
    ]
  },
  {
    "key": "BADCOP",
    "name": "Bad Cop",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Spend [ADVANTAGE][ADVANTAGE] from a Coercion or Deception check: one ally's next social skill check against that same target this encounter is upgraded once per rank. A check can gain this only once.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 30
      },
      {
        "book": "Keeping the Peace",
        "page": 30
      },
      {
        "book": "Far Horizons",
        "page": 32
      }
    ],
    "use": {
      "mentions": [
        "COERC",
        "DECEP"
      ]
    }
  },
  {
    "key": "BADM",
    "name": "Bad Motivator",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session: take the Bad Motivator action, a Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Mechanics check. Pass: one device (GM approves) breaks down. You decide whether you caused it or just spotted it about to fail.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Mechanics"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "BADPRESS",
    "name": "Bad Press",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, not in combat: pick one organization and make a Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Deception check, as the Bad Press action. Pass: its members have -1 wound threshold, plus -1 more per 3 extra [SUCCESS] (minimum threshold 1), until the session ends. Explain how you spread the story. The group must be tight enough for bad publicity to hurt, such as the Imperial Navy or one kajidic, not the whole Empire or all Hutts. You need time and a way to spread it.",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 32
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Deception"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "DECEP"
      ]
    }
  },
  {
    "key": "BAL",
    "name": "Balance",
    "ranked": false,
    "activation": "Maneuver",
    "force": true,
    "description": "When you recover strain at the end of an encounter, roll [FORCE] up to your Force rating. Recover 1 extra strain per [LIGHT].",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 139
      },
      {
        "book": "Collapse of the Republic",
        "page": 37
      }
    ]
  },
  {
    "key": "BALEGAZE",
    "name": "Baleful Gaze",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": true,
    "description": "When an enemy within medium range targets you with a combat check, spend a Destiny Point: upgrade its difficulty once per rank you have in Coercion. You gain 1 Conflict at the start of every session while you own this talent.",
    "sources": [
      {
        "book": "Keeping the Peace",
        "page": 30
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "BAR",
    "name": "Barrage",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "At long or extreme range, your Gunnery and Ranged (Heavy) attacks with personal weapons deal +1 damage per rank to one hit.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Gadgets and Gear",
        "page": 6
      },
      {
        "book": "Forged in Battle",
        "page": 34
      }
    ],
    "use": {
      "mentions": [
        "GUNN",
        "RANGHVY"
      ]
    }
  },
  {
    "key": "BARREL",
    "name": "Barrel Roll",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Once per attack, when the vehicle you pilot (silhouette 3 or lower) is hit: after damage is worked out but before armor, it takes 3 system strain and that hit loses damage equal to your ranks in the Piloting skill you are using.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 37
      }
    ]
  },
  {
    "key": "BARRELIMP",
    "name": "Barrel Roll (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Barrel Roll lowers the damage of every hit of the attack, not just one.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 37
      }
    ]
  },
  {
    "key": "BARRELSUP",
    "name": "Barrel Roll (Supreme)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When Barrel Roll lowers damage from an Auto-fire, Blast or Guided weapon, spend [DESPAIR] or [THREAT][THREAT][THREAT]: after the attack, deal one hit at that attack's base damage to the attacker, or to another enemy vehicle in close range.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 37
      }
    ]
  },
  {
    "key": "BASICTRAIN",
    "name": "Basic Combat Training",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Gain Ranged (Light) and Brawl as career skills.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      }
    ],
    "use": {
      "mentions": [
        "BRAWL",
        "RANGLT"
      ]
    }
  },
  {
    "key": "MOUNTBURDEN",
    "name": "Beast of Burden",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "+1 per rank to your mount's encumbrance threshold.",
    "sources": []
  },
  {
    "key": "BEASTWRANG",
    "name": "Beast Wrangler",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Add [BOOST] per rank to your checks to tame or wrangle creatures.",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 32
      }
    ]
  },
  {
    "key": "BEGLUCK",
    "name": "Beginner's Luck",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per session, on a check: add 1 [SUCCESS] per [LIGHT] Destiny Point in the pool.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 37
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "BETTERLUCK",
    "name": "Better Luck Next Time",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, in a race or chase, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Cool check. Pass: disaster strikes one rival racer, at the least a major crash into an obstacle (GM approves the details).",
    "sources": [
      {
        "book": "Endless Vigil",
        "page": 30
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Cool"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "COOL"
      ]
    }
  },
  {
    "key": "BIGGESTFAN",
    "name": "Biggest Fan",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session: take the Biggest Fan action, a Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Charm check. Pass: one NPC you pick in this encounter is your self-declared biggest fan. Depending on the NPC, that can mean much easier social checks against them, favors small or large, or a lasting ally. The GM can rule out NPCs the plot needs as foes, or ones who could not care, such as beasts, labor droids and stormtroopers.",
    "sources": [
      {
        "book": "Far Horizons",
        "page": 32
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Charm"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "CHARM"
      ]
    }
  },
  {
    "key": "BLA",
    "name": "Black Market Contacts",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "When buying black market, exotic or illegal goods, lower an item's rarity by 1 per rank. Each step lowered adds 50% of its base cost to the price.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Dawn of Rebellion",
        "page": 111
      }
    ]
  },
  {
    "key": "BLACKMAIL",
    "name": "Blackmail",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "When an NPC goes past their strain threshold by anything other than a combat check, spend a Destiny Point: before they drop, they do one simple task for you. You must be able to talk to them, and you explain the leverage. In structured play the task must fit in one turn. It can be unwelcome but not suicidal or against their deepest values. GM has the final say.",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 32
      }
    ]
  },
  {
    "key": "BLATHER",
    "name": "Blather",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Take the Blather action, a Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Charm or Deception check. Pass: one enemy within medium range per [SUCCESS] is disoriented for rounds equal to your Presence. Spend [TRIUMPH] to also stagger one of them for 1 round.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 37
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Charm",
          "Deception"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "CHARM",
        "DECEP"
      ]
    }
  },
  {
    "key": "BLINDSPOT",
    "name": "Blind Spot",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "While in cover, you and every ally within short range add [ADVANTAGE] to combat checks.",
    "sources": [
      {
        "book": "Forged in Battle",
        "page": 34
      },
      {
        "book": "Keeping the Peace",
        "page": 30
      }
    ]
  },
  {
    "key": "BLO",
    "name": "Blooded",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Add [BOOST] per rank to checks against, or to recover from, poisons, venoms and toxins. Ongoing toxin effects last 1 round less per rank, to a minimum of 1.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      },
      {
        "book": "Gadgets and Gear",
        "page": 6
      },
      {
        "book": "Unlimited Power",
        "page": 32
      }
    ]
  },
  {
    "key": "BLOIMP",
    "name": "Blooded (Improved)",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Take the Improved Blooded action: a Resilience check, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) minus 1 step per rank of Blooded (Simple at best). Pass: shake off every poison and every drug side effect or aftereffect.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      },
      {
        "book": "Gadgets and Gear",
        "page": 6
      },
      {
        "book": "Unlimited Power",
        "page": 32
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Resilience"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "RESIL"
      ]
    }
  },
  {
    "key": "BOD",
    "name": "Body Guard",
    "ranked": true,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per round on your turn, as a maneuver, protect one engaged ally: suffer strain up to your ranks in Body Guard. Until your next turn, combat checks against that ally are upgraded once per strain suffered.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "max": {
          "ranksIn": "Body Guard"
        }
      }
    }
  },
  {
    "key": "BODIMP",
    "name": "Body Guard (Improved)",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Once per session, if an ally under your Body Guard would be hit by a combat check, take that hit yourself.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "BODSUP",
    "name": "Body Guard (Supreme)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Body Guard can protect engaged characters up to your ranks in Resilience, not just one.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      }
    ],
    "use": {
      "mentions": [
        "RESIL"
      ]
    }
  },
  {
    "key": "BODYGUARD",
    "name": "Bodyguard",
    "ranked": true,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per round on your turn, as a maneuver, protect one engaged ally: suffer strain up to your ranks in Body Guard. Until your next turn, combat checks against that ally are upgraded once per strain suffered.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "max": {
          "ranksIn": "Body Guard"
        }
      }
    }
  },
  {
    "key": "BOLSTARMOR",
    "name": "Bolstered Armor",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Your Signature Vehicle gets +1 armor per rank.",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 32
      }
    ]
  },
  {
    "key": "BOUGHT",
    "name": "Bought Info",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Instead of making a Knowledge check, pay 50 credits × the check's difficulty and count as passing with 1 [SUCCESS]. The GM can rule it out when the information is too rare to buy or you have no way to buy it (no HoloNet access, say).",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      },
      {
        "book": "No Disintegrations",
        "page": 34
      },
      {
        "book": "Far Horizons",
        "page": 32
      }
    ]
  },
  {
    "key": "BOUNDTOGETHE",
    "name": "Bound Together",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": true,
    "description": "Take the Bound Together maneuver. Until your next turn, whenever you or any ally in short range suffer strain you did not choose, reduce it by 1 per [LIGHT] Destiny Point in the pool.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 37
      }
    ]
  },
  {
    "key": "BRA",
    "name": "Brace",
    "ranked": true,
    "activation": "Maneuver",
    "force": false,
    "description": "As a maneuver, brace yourself: remove [SETBACK] per rank from your next check that is hampered by conditions such as bad weather, unstable footing, zero or heavy gravity, or similar physical obstacles.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      },
      {
        "book": "Gadgets and Gear",
        "page": 6
      },
      {
        "book": "Rise of the Separatists",
        "page": 37
      }
    ]
  },
  {
    "key": "BRAIMP",
    "name": "Brace (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you Brace, name one environmental condition. Brace applies against it for the rest of the encounter. Bracing again does not stack, but you can name another condition each time.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      },
      {
        "book": "Gadgets and Gear",
        "page": 6
      },
      {
        "book": "Rise of the Separatists",
        "page": 37
      }
    ]
  },
  {
    "key": "BRASUP",
    "name": "Brace (Supreme)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you Brace, every ally within short range gets the benefit too.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      },
      {
        "book": "Gadgets and Gear",
        "page": 6
      },
      {
        "book": "Rise of the Separatists",
        "page": 37
      }
    ]
  },
  {
    "key": "BRI",
    "name": "Brilliant Evasion",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per encounter while piloting a vehicle or starship: take the Brilliant Evasion action. Pick one opponent and roll Piloting (Planetary) or Piloting (Space), opposed. Pass: their vehicle cannot attack yours for rounds equal to your Agility.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 144
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Piloting - Planetary",
          "Piloting - Space"
        ],
        "char": "",
        "diff": 0,
        "level": "Opposed",
        "opposed": true,
        "force": false
      }
    }
  },
  {
    "key": "BRNGITDWN",
    "name": "Bring It Down",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per attack, spend a Destiny Point: one hit deals extra damage equal to the target's Brawn.",
    "sources": [
      {
        "book": "Enter the Unknown",
        "page": 30
      }
    ]
  },
  {
    "key": "BURLY",
    "name": "Burly",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Weapons you wield or carry have Cumbersome and encumbrance lowered by your ranks in Burly (minimum 1).",
    "sources": [
      {
        "book": "Forged in Battle",
        "page": 34
      },
      {
        "book": "Dangerous Covenants",
        "page": 32
      }
    ]
  },
  {
    "key": "BYTHEBOOK",
    "name": "By the Book",
    "ranked": true,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Once per encounter, before a combat check: suffer 2 strain to add [ADVANTAGE] per rank to the result.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 111
      }
    ],
    "use": {
      "limit": "encounter",
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "BYP",
    "name": "Bypass Security",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Computers and Skulduggery checks to disable security devices or open locks.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 133
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 144
      }
    ],
    "use": {
      "mentions": [
        "COMP",
        "SKUL"
      ]
    }
  },
  {
    "key": "CALLEM",
    "name": "Call 'Em",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "The Aim maneuver never adds [SETBACK] to your combat checks.",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 32
      }
    ]
  },
  {
    "key": "CALMCOMM",
    "name": "Calm Commander",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you lead a force in mass combat, use your ranks in Cool in place of Leadership to upgrade your side's check (or the difficulty, if you lead the enemy force).",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 34
      }
    ],
    "use": {
      "mentions": [
        "COOL",
        "LEAD"
      ]
    }
  },
  {
    "key": "CALMAURA",
    "name": "Calming Aura",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "When an opponent targets you with a Force power, after they generate [FORCEPOINT], cut their total by 1, to a minimum of 0.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      }
    ]
  },
  {
    "key": "CALMAURAIMP",
    "name": "Calming Aura (Improved)",
    "ranked": false,
    "activation": "Maneuver",
    "force": true,
    "description": "Maneuver, plus 2 strain: until your next turn starts, Calming Aura also covers allies in short range, up to your Willpower in number.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "CAREPLAN",
    "name": "Careful Planning",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session: add a fact or extra context to the story, just as spending a Destiny Point would.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 144
      },
      {
        "book": "Rise of the Separatists",
        "page": 38
      },
      {
        "book": "Keeping the Peace",
        "page": 30
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "CENTBEING",
    "name": "Center of Being",
    "ranked": true,
    "activation": "Maneuver",
    "force": true,
    "description": "Once per round, wielding a lightsaber, as a maneuver: until your next turn starts, enemy melee attacks on you treat their weapon's Crit rating as 1 higher per rank.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      },
      {
        "book": "Collapse of the Republic",
        "page": 37
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "CENTBEINGIMP",
    "name": "Center of Being (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Suffer 1 strain to use Center of Being without spending a maneuver (it becomes an incidental).",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      },
      {
        "book": "Collapse of the Republic",
        "page": 37
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "CHANAG",
    "name": "Channel Agony",
    "ranked": true,
    "activation": "Incidental",
    "force": true,
    "description": "After you roll [FORCE], suffer wounds up to 2 per rank. Every 2 wounds add one [DARK] to the result. You gain 1 Conflict per rank of this talent at the start of each session.",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 32
      }
    ]
  },
  {
    "key": "CIRCLESHELTER",
    "name": "Circle of Shelter",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "When an engaged ally is hit by a combat check, you can use Parry or Reflect to cut that hit's damage, though you were not the target.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      },
      {
        "book": "Rise of the Separatists",
        "page": 38
      }
    ]
  },
  {
    "key": "CLANKILL",
    "name": "Clanker Killer",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "Before rolling a combat check against a droid (or a vehicle that is a droid or has a droid pilot): take out up to 1 [BOOST] per rank from the pool and add the same number of [SUCCESS] and/or [ADVANTAGE], in any mix.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 37
      },
      {
        "book": "Rise of the Separatists",
        "page": 38
      }
    ]
  },
  {
    "key": "CLEVCOMM",
    "name": "Clever Commander",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you lead a force in mass combat, use your ranks in Knowledge (Warfare) in place of Leadership to upgrade your side's check (or the difficulty, if you lead the enemy force).",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 38
      },
      {
        "book": "Lead by Example",
        "page": 34
      }
    ],
    "use": {
      "mentions": [
        "LEAD",
        "WARF"
      ]
    }
  },
  {
    "key": "CLEVERSOLN",
    "name": "Clever Solution",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: roll one skill check with Cunning in place of its usual characteristic. Explain how your wits beat this problem.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 144
      },
      {
        "book": "Endless Vigil",
        "page": 30
      },
      {
        "book": "Keeping the Peace",
        "page": 30
      },
      {
        "book": "Fly Casual",
        "page": 32
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "COD",
    "name": "Codebreaker",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Breaking codes or decrypting messages: remove [SETBACK] per rank, and Computers or Intellect checks for it are 1 step easier ([DIFFICULTY] fewer). That step does not grow with more ranks.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 133
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 144
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      }
    ],
    "use": {
      "mentions": [
        "COMP"
      ]
    }
  },
  {
    "key": "COMBATPROG",
    "name": "Combat Programming",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per encounter, working on a droid: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Computers check. Pass: until the encounter ends, the droid gains rank 1 in two combat skills of your choice, or +1 rank in two it already has (max 5). A droid can do this to itself.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 30
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Computers"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "COMP"
      ]
    }
  },
  {
    "key": "COMBATVETERA",
    "name": "Combat Veteran",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Add [BOOST] per rank to Brawl and Discipline checks.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 38
      },
      {
        "book": "Dawn of Rebellion",
        "page": 111
      }
    ],
    "use": {
      "mentions": [
        "BRAWL",
        "DISC"
      ]
    }
  },
  {
    "key": "COM",
    "name": "Command",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Add [BOOST] per rank to Leadership checks and other checks to lead, rally or inspire. For the next 24 hours, those you inspire add [BOOST] to Discipline checks (only one, however many ranks you have).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 133
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 144
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      }
    ],
    "use": {
      "mentions": [
        "DISC",
        "LEAD"
      ]
    }
  },
  {
    "key": "COMMPRES",
    "name": "Commanding Presence",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Cool and Leadership checks.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 144
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      },
      {
        "book": "Collapse of the Republic",
        "page": 38
      },
      {
        "book": "Rise of the Separatists",
        "page": 38
      },
      {
        "book": "Dawn of Rebellion",
        "page": 111
      }
    ],
    "use": {
      "mentions": [
        "COOL",
        "LEAD"
      ]
    }
  },
  {
    "key": "COMMPRESIMP",
    "name": "Commanding Presence (Improved)",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action: pick a minion, minion group or rival, then roll Cool, opposed by its Discipline. Pass: it stands down for the encounter. It takes no hostile or overt action and will not engage the PCs, but defends itself if attacked, and an attack on it ends the effect. Works in social scenes too, such as waving a guard aside or getting a rival to quit a debate. The GM sets the details.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 144
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      },
      {
        "book": "Collapse of the Republic",
        "page": 38
      },
      {
        "book": "Rise of the Separatists",
        "page": 38
      },
      {
        "book": "Dawn of Rebellion",
        "page": 111
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "COOL",
        "DISC"
      ]
    }
  },
  {
    "key": "COMPTECH",
    "name": "Comprehend Technology",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "Once per session, as an action: Average ([DIFFICULTY][DIFFICULTY]) Knowledge (Education) check to grasp one weapon, armor or other personal item. Pass: until the encounter ends, when you use or repair it, your ranks in the skill involved count as your Force rating. For example, Mechanics to fix a lightsaber, or Ranged (Light) to fire a blaster pistol.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 141
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Education"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "EDU",
        "MECH",
        "RANGLT"
      ]
    }
  },
  {
    "key": "COMRADESINAR",
    "name": "Comrades in Arms",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Once per encounter, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Discipline check. Pass: you and 1 ally in medium range per [SUCCESS] get +1 defense for the encounter. An ally who leaves medium range loses it.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 111
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Discipline"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "DISC"
      ]
    }
  },
  {
    "key": "CONDITIONED",
    "name": "Conditioned",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Athletics and Coordination checks. Falls deal 1 less damage and 1 less strain per rank.",
    "errata": "Uses the errata wording.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 141
      },
      {
        "book": "Collapse of the Republic",
        "page": 38
      },
      {
        "book": "Dawn of Rebellion",
        "page": 111
      },
      {
        "book": "Forged in Battle",
        "page": 34
      },
      {
        "book": "Lead by Example",
        "page": 34
      }
    ],
    "use": {
      "mentions": [
        "ATHL",
        "COORD"
      ]
    }
  },
  {
    "key": "CONF",
    "name": "Confidence",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Discipline checks against fear are 1 step easier per rank. At zero difficulty, skip the check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 133
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 144
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 141
      },
      {
        "book": "Dawn of Rebellion",
        "page": 111
      }
    ],
    "use": {
      "mentions": [
        "DISC"
      ]
    }
  },
  {
    "key": "CONFIMP",
    "name": "Confidence (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Spend [TRIUMPH] from your fear check to steady your allies: each ally in short range making that fear check adds [SUCCESS] equal to your ranks in Confidence.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 133
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 144
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 141
      },
      {
        "book": "Dawn of Rebellion",
        "page": 111
      }
    ]
  },
  {
    "key": "CONGENIAL",
    "name": "Congenial",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "Making a Charm or Negotiation check: suffer strain up to your ranks in Congenial and downgrade its difficulty once per strain. Targeted by one: suffer strain up to your ranks in Congenial and upgrade its difficulty once per strain.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 38
      },
      {
        "book": "Unlimited Power",
        "page": 32
      },
      {
        "book": "Disciples of Harmony",
        "page": 28
      },
      {
        "book": "Fly Casual",
        "page": 32
      },
      {
        "book": "Far Horizons",
        "page": 32
      }
    ],
    "use": {
      "strain": {
        "max": {
          "ranksIn": "Congenial"
        }
      },
      "mentions": [
        "CHARM",
        "NEG"
      ]
    }
  },
  {
    "key": "CONCOPT",
    "name": "Consider our Options",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Negotiation check. Pass: until your next turn starts, any enemy attacking you first suffers 2 strain, +1 per 2 extra [SUCCESS]. If that strain takes an enemy out, the GM may have them just quit the fight. Ends at once if you deal damage to an enemy.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 38
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Negotiation"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "NEG"
      ]
    }
  },
  {
    "key": "CONCOPTIMP",
    "name": "Consider our Options (Improved)",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "When you use Consider Our Options, it can also cover attacks on allies within short range. It ends for everyone if you or any covered ally damages an enemy.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 38
      }
    ]
  },
  {
    "key": "CONSTVIGIL",
    "name": "Constant Vigilance",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "You can always roll Vigilance for Initiative.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 111
      },
      {
        "book": "Endless Vigil",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "VIGIL"
      ]
    }
  },
  {
    "key": "CONSTSPEC",
    "name": "Construction Specialist",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from checks to build bases, defenses, fortifications, positions, tunnels, bunkers and other combat engineering works.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 30
      }
    ]
  },
  {
    "key": "CONTPLAN",
    "name": "Contingency Plan",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Spend a Destiny Point: recover strain equal to your Cunning.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 141
      },
      {
        "book": "Desperate Allies",
        "page": 33
      }
    ],
    "use": {
      "destiny": 1,
      "recover": {
        "stat": "Cunning"
      }
    }
  },
  {
    "key": "CONT",
    "name": "Contraption",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Mechanics check. Pass: build a gadget from the tools and parts you have that solves the problem at hand. The GM approves it, it works only this encounter, and the tools are used up. Spend [TRIUMPH] to save the tools.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 133
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 144
      },
      {
        "book": "Rise of the Separatists",
        "page": 38
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Mechanics"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "CONV",
    "name": "Convincing Demeanor",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Deception and Skulduggery checks.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 133
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      }
    ],
    "use": {
      "mentions": [
        "DECEP",
        "SKUL"
      ]
    }
  },
  {
    "key": "COORDASS",
    "name": "Coordinated Assault",
    "ranked": true,
    "activation": "Maneuver",
    "force": false,
    "description": "As a maneuver: allies engaged with you, up to your ranks in Leadership, add [ADVANTAGE] to combat checks until your next turn starts. Each rank after the first extends the reach by one range band.",
    "errata": "Uses the errata wording.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      },
      {
        "book": "Rise of the Separatists",
        "page": 38
      },
      {
        "book": "Keeping the Peace",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "COORDODGE",
    "name": "Coordination Dodge",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "When a combat check targets you, spend a Destiny Point: add [FAILURE] equal to your ranks in Coordination to it.",
    "sources": [
      {
        "book": "No Disintegrations",
        "page": 34
      },
      {
        "book": "Far Horizons",
        "page": 32
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "CORSEND",
    "name": "Corellian Sendoff",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Piloting a vehicle or starship, as an action: pick two enemy vehicles at close range, each your silhouette or smaller. Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Cool check. Pass: the two collide (a minor collision).",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 32
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Cool"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "COOL"
      ]
    }
  },
  {
    "key": "CORSENDIMP",
    "name": "Corellian Sendoff (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Corellian Sendoff causes a major collision, not a minor one.",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 32
      }
    ]
  },
  {
    "key": "COUNTERST",
    "name": "Counterstrike",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "When an attack misses you, spend [THREAT][THREAT] or [DESPAIR]: upgrade once your next Lightsaber (Cunning) combat check against that attacker on your next turn.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 141
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "COVEN",
    "name": "Coven",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": true,
    "description": "Take the Coven maneuver: on your next Force power check, reroll one [FORCE] per ally in short range who also has Coven.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 38
      }
    ]
  },
  {
    "key": "CREATDES",
    "name": "Creative Design",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "When a crafting check passes, also apply an effect as if you had spent [ADVANTAGE] equal to your ranks in Creative Design. Then the GM applies an effect as if spending that many [THREAT].",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 30
      }
    ]
  },
  {
    "key": "CREATKILL",
    "name": "Creative Killer",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Improvised weapons you wield get Crit rating -2 (minimum 1).",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      }
    ]
  },
  {
    "key": "CRIPV",
    "name": "Crippling Blow",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Add one [DIFFICULTY] to a combat check by choice. If it passes and deals wounds, the target suffers 1 strain each time it moves until the encounter ends.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 133
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 141
      }
    ]
  },
  {
    "key": "CRUCPOINT",
    "name": "Crucial Point",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session, in an encounter driven by Negotiation (anything from a summit to haggling over pay, but not Charm, Coercion or Deception scenes): name one concrete concession the other side will do almost anything to get, such as a trade deal or a trade-in. Player and GM agree on it. What they offer in return depends on the scene, from a big price cut to a cease-fire. At the least, further Negotiation checks get easier. Some things no sane person will agree to, such as suicide, selling a world into slavery, or handing the Rebellion to the Empire (GM's call).",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 28
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "CHARM",
        "COERC",
        "DECEP",
        "NEG"
      ]
    }
  },
  {
    "key": "CRUELCOMMAND",
    "name": "Cruel Commander",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you lead a force in mass combat, use your ranks in Coercion in place of Leadership to upgrade your side's check (or the difficulty, if you lead the enemy force).",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 38
      }
    ],
    "use": {
      "mentions": [
        "COERC",
        "LEAD"
      ]
    }
  },
  {
    "key": "CUNNPERSON",
    "name": "Cunning Persona",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Suffer 2 strain: roll a Charm check with Cunning, not Presence.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 30
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "CHARM"
      ]
    }
  },
  {
    "key": "CUNNSNARE",
    "name": "Cunning Snare",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per encounter, as an action: rig a trap from what is around you, within short range. Anyone who moves to engaged with it rolls Vigilance opposed by your Survival. If they fail, they take wounds equal to your Cunning +1 per [FAILURE], ignoring soak. You can spend [THREAT] to disorient them 1 round each, [THREAT][THREAT][THREAT] or [DESPAIR] to immobilize them 1 round, and [DESPAIR] to stagger them 1 round. The trap works once, though the GM may let you spend [DESPAIR] to keep it for one more use. You can disarm it with an action. Anyone else who knows of it can spend a few minutes on a Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Survival check to disarm it, and springs it on a failure.",
    "sources": [
      {
        "book": "Forged in Battle",
        "page": "34-35"
      }
    ],
    "use": {
      "limit": "encounter"
    }
  },
  {
    "key": "CUSTLOAD",
    "name": "Custom Loadout",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Your Signature Vehicle gains 2 hard points.",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 34
      }
    ]
  },
  {
    "key": "CUSTCOOL",
    "name": "Customized Cooling Unit",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Your Signature Vehicle's system strain threshold goes up by 2 per rank.",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 32
      }
    ]
  },
  {
    "key": "CUTQUEST",
    "name": "Cutting Question",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per encounter: roll one Coercion check using your Deception skill and Willpower. Explain how your deceit is wearing down their resolve.",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 33
      }
    ],
    "use": {
      "limit": "encounter",
      "mentions": [
        "COERC",
        "DECEP"
      ]
    }
  },
  {
    "key": "CYBERNETICIST",
    "name": "Cyberneticist",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from checks to build, repair or install cybernetics. Cybernetics, and materials to craft them, cost you half price (does not grow with ranks).",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 34
      }
    ]
  },
  {
    "key": "DEAD",
    "name": "Dead to Rights",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Spend a Destiny Point: one hit of your successful attack with a ship or vehicle weapon deals extra damage equal to half your Agility, rounded up.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 134
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "DEADIMP",
    "name": "Dead to Rights (Improved)",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Dead to Rights now adds damage equal to your Agility, not half of it.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 134
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "DEADACC",
    "name": "Deadly Accuracy",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Each rank, pick a different combat skill. With personal-scale weapons, one hit of a successful attack using that skill deals extra damage equal to your ranks in it.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 134
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      },
      {
        "book": "Rise of the Separatists",
        "page": 39
      }
    ]
  },
  {
    "key": "DEATHFROMABO",
    "name": "Death From Above",
    "ranked": true,
    "activation": "Active (Action)",
    "force": false,
    "description": "Once per encounter, wearing a jetpack, as an action: the jetpack takes 1 system strain and you roll a Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Piloting (Planetary) check. Pass: knock prone 1 enemy of silhouette 0 or 1 in short range per [SUCCESS]. Spend [TRIUMPH] to stagger one of them until the end of its next turn.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 38
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Piloting - Planetary"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "PILOTPL"
      ]
    }
  },
  {
    "key": "DEATHBLOW",
    "name": "Deathblow",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "After a successful attack with a personal weapon, spend a Destiny Point: one hit deals extra damage equal to your Willpower.",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 30
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "DEPSHOT",
    "name": "Debilitating Shot",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "After a successful attack with a vehicle or starship weapon, spend [ADVANTAGE][ADVANTAGE]: the target's top speed drops by 1 (minimum 1) until the end of next round. If it was going flat out, its speed drops to match.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      },
      {
        "book": "No Disintegrations",
        "page": 34
      }
    ]
  },
  {
    "key": "DECEPTAUNT",
    "name": "Deceptive Taunt",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action: Deception check opposed by one NPC in medium range. Pass: on its next turn the NPC must attack you. If it cannot, it spends its turns moving to where it can attack you in melee or at range. It is free once it has attacked you, or once you are down or out of the encounter. Outside combat, the GM may let it pick a non-lethal attack, such as a punch at a party rather than a blaster shot.",
    "sources": [
      {
        "book": "Far Horizons",
        "page": 33
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Deception"
        ],
        "char": "",
        "diff": 0,
        "level": "Opposed",
        "opposed": true,
        "force": false
      }
    }
  },
  {
    "key": "DEDI",
    "name": "Dedication",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Each rank: +1 to one characteristic of your choice, permanently. No characteristic can go above 6.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 134
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 141
      }
    ]
  },
  {
    "key": "DEFCIRCLE",
    "name": "Defensive Circle",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "Wielding a lightsaber, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Lightsaber (Intellect) check. Pass: you and 1 ally in short range per [SUCCESS] gain melee and ranged defense until your next turn starts, equal to 1 + 1 per [ADVANTAGE][ADVANTAGE].",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 141
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Lightsaber"
        ],
        "char": "Intellect",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "DEFDRI",
    "name": "Defensive Driving",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Vehicles you pilot get +1 defense per rank in every zone.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 134
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      },
      {
        "book": "Dawn of Rebellion",
        "page": 112
      }
    ]
  },
  {
    "key": "DEFSLI",
    "name": "Defensive Slicing",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "When someone tries to slice a computer system you defend, own or programmed, add [SETBACK] per rank to their checks.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 134
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 141
      }
    ]
  },
  {
    "key": "DEFSLIIMP",
    "name": "Defensive Slicing (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "In place of the usual [SETBACK], upgrade the difficulty of intruders' checks once per rank of Defensive Slicing.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 134
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 141
      }
    ]
  },
  {
    "key": "DEFSTA",
    "name": "Defensive Stance",
    "ranked": true,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per round on your turn, as a maneuver: suffer strain up to your ranks in Defensive Stance. Until your next turn, melee attacks against you are upgraded once per strain suffered.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 134
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 141
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "max": {
          "ranksIn": "Defensive Stance"
        }
      }
    }
  },
  {
    "key": "DEFTRAIN",
    "name": "Defensive Training",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Your Brawl, Lightsaber and Melee weapons have Defensive equal to your ranks in Defensive Training, in place of any Defensive they already have.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 141
      }
    ],
    "use": {
      "mentions": [
        "BRAWL",
        "LTSABER",
        "MELEE"
      ]
    }
  },
  {
    "key": "DEFTMAKER",
    "name": "Deft Maker",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from checks to build, repair, modify or program droids. Materials to craft droids cost you half price (does not grow with ranks).",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 34
      }
    ]
  },
  {
    "key": "DESFLAW",
    "name": "Design Flaw",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "Combat checks with personal-scale weapons against droids: add [ADVANTAGE] per rank.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 30
      }
    ]
  },
  {
    "key": "DESPREP",
    "name": "Desperate Repairs",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Mechanics check on one engaged droid. Pass: it is staggered and immobilized until its next turn ends. Then it heals all its strain plus one Critical Injury of severity Hard or lower. A droid can do this to itself.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 30
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Mechanics"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "DIPLOMATICIM",
    "name": "Diplomatic Immunity",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "Once per encounter, spend a Destiny Point: until your next turn is over, enemies cannot target you with combat checks. Ends if you make a combat check.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 38
      }
    ],
    "use": {
      "limit": "encounter",
      "destiny": 1
    }
  },
  {
    "key": "DISARMSMILE",
    "name": "Disarming Smile",
    "ranked": true,
    "activation": "Action",
    "force": false,
    "description": "As an action: Charm check opposed by one target in short range. Pass: until the encounter ends, its melee and ranged defense drop by your ranks in Disarming Smile (minimum 0).",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 32
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Charm"
        ],
        "char": "",
        "diff": 0,
        "level": "Opposed",
        "opposed": true,
        "force": false
      },
      "mentions": [
        "CHARM"
      ]
    }
  },
  {
    "key": "DISCIPLEOFLO",
    "name": "Disciple of Lore",
    "ranked": true,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Once per round, suffer 1 strain: your next Knowledge (Lore) check is 1 step easier per rank, to Simple at best.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 112
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 1
      },
      "mentions": [
        "LORE"
      ]
    }
  },
  {
    "key": "DISCIPLINEDS",
    "name": "Disciplined Soul",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "After a Discipline check, spend a Destiny Point: treat [THREAT] as [ADVANTAGE], up to your ranks in Knowledge (Lore).",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 112
      }
    ],
    "use": {
      "destiny": 1,
      "mentions": [
        "DISC",
        "LORE"
      ]
    }
  },
  {
    "key": "DISCREDIT",
    "name": "Discredit",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per encounter, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Deception check. Pass: until the encounter ends, one character you pick has their social checks upgraded once, +1 more per [ADVANTAGE][ADVANTAGE].",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 33
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Deception"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "DECEP"
      ]
    }
  },
  {
    "key": "DISOR",
    "name": "Disorient",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "After a hit, spend [ADVANTAGE][ADVANTAGE]: the target is disoriented (adds [SETBACK] to all checks) for rounds equal to your ranks in Disorient.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      },
      {
        "book": "Rise of the Separatists",
        "page": 39
      }
    ]
  },
  {
    "key": "DISORIENTING",
    "name": "Disorienting Strike",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "After a Lightsaber combat check misses, spend [ADVANTAGE][ADVANTAGE] or [TRIUMPH]: the foe is disoriented (adds [SETBACK] to all checks) for 3 rounds.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 112
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "DISRUPSTRIKE",
    "name": "Disruptive Strike",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "As an action: attack one engaged target with Lightsaber (Cunning), adding [FORCE] up to your Force rating. Spend [FORCEPOINT] to add [FAILURE] to that target's next combat check this encounter.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "DISBEH",
    "name": "Distracting Behavior",
    "ranked": true,
    "activation": "Maneuver",
    "force": false,
    "description": "As a maneuver, suffer strain up to your ranks in Cunning: that many engaged enemies or NPCs add [THREAT] to their checks until your next turn starts. Each rank extends the reach by one range band. You pick who is affected and can leave out NPC allies, who know your act by now.",
    "sources": [
      {
        "book": "Far Horizons",
        "page": "32-33"
      }
    ],
    "use": {
      "strain": {
        "max": {
          "ranksIn": "Cunning"
        }
      }
    }
  },
  {
    "key": "DISBEHIMP",
    "name": "Distracting Behavior (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "NPCs under Distracting Behavior add [THREAT][THREAT], not [THREAT], to checks that target your allies.",
    "sources": [
      {
        "book": "Far Horizons",
        "page": "32-33"
      }
    ]
  },
  {
    "key": "DJEMSODEFL",
    "name": "Djem So Deflection",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": true,
    "description": "Once per round, after you use Reflect, spend a Destiny Point: take a Move maneuver out of turn, as an incidental, to close on or engage an opponent.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      }
    ],
    "use": {
      "limit": "round",
      "destiny": 1
    }
  },
  {
    "key": "DOCKEXP",
    "name": "Dockyard Expertise",
    "ranked": true,
    "activation": "Action",
    "force": false,
    "description": "At a dry dock with fitting staff and gear, as an action: Average ([DIFFICULTY][DIFFICULTY]) Knowledge (Education) check to repair a starship or fit attachments or mods to it. Pass: cost and time drop 20% per rank, to no less than 100 credits and 1 day.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 30
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Education"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "EDU"
      ]
    }
  },
  {
    "key": "DODGE",
    "name": "Dodge",
    "ranked": true,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "When an attack (melee or ranged) targets you, suffer strain up to your ranks in Dodge: upgrade its difficulty once per strain.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      }
    ],
    "use": {
      "strain": {
        "max": {
          "ranksIn": "Dodge"
        }
      }
    }
  },
  {
    "key": "DODGEIMP",
    "name": "Dodge (Improved)",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "After Dodge, once the attack is resolved, take a Move maneuver out of turn as an incidental.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      }
    ]
  },
  {
    "key": "MOUNTDOMEST",
    "name": "Domesticable",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Checks to train this mount: downgrade difficulty 1 per rank.",
    "sources": []
  },
  {
    "key": "MOUNTDOMESTED",
    "name": "Domesticated",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Checks to train this beast are never upgraded.",
    "sources": []
  },
  {
    "key": "DONTSHOOT",
    "name": "Don't Shoot!",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Charm check. Pass: no one can target you with combat checks until the encounter ends or you make one yourself. Explain how you talk your way clear of your party's fighters. The GM decides if the ruse holds.",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 32
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Charm"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "CHARM"
      ]
    }
  },
  {
    "key": "DOUBLEORNOTHING",
    "name": "Double or Nothing",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Once per check, suffer 2 strain: add one [DIFFICULTY]. After canceling, double your remaining [ADVANTAGE].",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 32
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "DOUBLEORNOTHINGIMP",
    "name": "Double or Nothing (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Double or Nothing also doubles your remaining [SUCCESS] after canceling.",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 32
      }
    ]
  },
  {
    "key": "DOUBLEORNOTHINGSUP",
    "name": "Double or Nothing (Supreme)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Double or Nothing also doubles [TRIUMPH] and [DESPAIR].",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 32
      }
    ]
  },
  {
    "key": "DOUBLETALK",
    "name": "Double-Talk",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Spend [ADVANTAGE][ADVANTAGE] or [TRIUMPH] from a passed Charm or Deception check: disorient opponents in short range, up to your Presence in number, for this round and the next 2.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 112
      }
    ],
    "use": {
      "mentions": [
        "CHARM",
        "DECEP"
      ]
    }
  },
  {
    "key": "DRAWCLOSER",
    "name": "Draw Closer",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "As an action: melee attack with Lightsaber (Willpower) on one target of silhouette 1 or less in medium range, adding [FORCE] up to your Force rating. Before the check resolves, spend [FORCEPOINT] to pull it in by one range band per point (short to engaged counts), or to add [SUCCESS]. If you cannot pull it into engaged range, the attack misses.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "DRIVEBACK",
    "name": "Drive Back",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "No summary yet. See the source book and page for this talent's rule.",
    "sources": [
      {
        "book": "Nexus of Power",
        "page": 139
      }
    ]
  },
  {
    "key": "DROIDCOMMAND",
    "name": "Droid Commander",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Once per encounter: use Field Commander as a maneuver, not an action. Every ally it affects must be a droid.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 38
      }
    ],
    "use": {
      "limit": "encounter"
    }
  },
  {
    "key": "DUELTRAIN",
    "name": "Duelist's Training",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Add [BOOST] to Lightsaber and Melee checks while engaged with only one opponent. A minion group counts as several opponents.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      }
    ],
    "use": {
      "mentions": [
        "LTSABER",
        "MELEE"
      ]
    }
  },
  {
    "key": "DURA",
    "name": "Durable",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Lower any Critical Injury roll you suffer by 10 per rank (never below 1).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      }
    ]
  },
  {
    "key": "DYNFIRE",
    "name": "Dynamic Fire",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "When you shoot while engaged, suffer 2 strain: the engaged penalty drops by 1 [DIFFICULTY]. So Ranged (Heavy) adds just 1, and Ranged (Light) adds none.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "RANGHVY",
        "RANGLT"
      ]
    }
  },
  {
    "key": "EMBHATE",
    "name": "Embrace Your Hate",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "After a passed combat check with Brawl, Lightsaber or Melee, spend a Destiny Point and gain Conflict equal to the [DARK] Destiny Points in the pool: one hit deals that much extra damage. Usable once per encounter per rank. You gain 1 Conflict at the start of each session while you own this talent.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 30
      }
    ],
    "use": {
      "limit": "encounter",
      "destiny": 1,
      "mentions": [
        "BRAWL",
        "LTSABER",
        "MELEE"
      ]
    }
  },
  {
    "key": "EMPTYSOUL",
    "name": "Empty Soul",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "While what you carry totals no more than 2 encumbrance (after reductions such as worn armor), add [LIGHT] and [DARK] to every Force power check. The GM may deny this if you just dropped your usual gear for the moment.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 28
      }
    ]
  },
  {
    "key": "ENCCOMM",
    "name": "Encoded Communique",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Checks to decrypt your coded messages without the cipher are upgraded once per rank you have in Computers.",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 33
      }
    ],
    "use": {
      "mentions": [
        "COMP"
      ]
    }
  },
  {
    "key": "ENCODEDCOMMU",
    "name": "Encoded Communiqué",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Checks to decrypt your coded messages without the cipher are upgraded once per rank you have in Computers.",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 33
      }
    ],
    "use": {
      "mentions": [
        "COMP"
      ]
    }
  },
  {
    "key": "ENCWORD",
    "name": "Encouraging Words",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "When an ally in short range fails a check, you may suffer 1 strain: you can assist the next ally check this encounter out of turn, as an incidental, not a maneuver. If you are farther than engaged, the GM decides which checks can be helped.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 112
      },
      {
        "book": "Disciples of Harmony",
        "page": 28
      },
      {
        "book": "Lead by Example",
        "page": 34
      },
      {
        "book": "Desperate Allies",
        "page": 33
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "ENDUR",
    "name": "Enduring",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "+1 soak per rank.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      }
    ]
  },
  {
    "key": "ENDURINGPRES",
    "name": "Enduring Presence",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Once per session: upgrade a Mass Combat check's ability (when you lead the acting force) or its difficulty (when you lead the enemy force), even if you are absent or cut off from your troops.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 39
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "ENERGTRANS",
    "name": "Energy Transfer",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "Needs at least one cybernetic. Maneuver, plus 1 strain: power a suitable dead device (a datapad, droid or door, say) until the encounter ends, or recharge an energy weapon so you can ignore a [DESPAIR] that would empty it.",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 34
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "ENGREDUN",
    "name": "Engineered Redundancies",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Emergency repair patches work on you as on a droid (still 5 stim packs and/or patches a day in total), and others can heal you with Mechanics as if you were a droid.",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 34
      }
    ],
    "use": {
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "ENHLEAD",
    "name": "Enhanced Leader",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "On Leadership checks, add [FORCE] up to your Force rating. Each [FORCEPOINT] spent adds your choice of [SUCCESS] or [ADVANTAGE].",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      },
      {
        "book": "Collapse of the Republic",
        "page": 39
      }
    ],
    "use": {
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "ESSENKILL",
    "name": "Essential Kill",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "On combat checks that are not Gunnery and do not use a starship or vehicle weapon, add [FORCE] up to your Force rating. Spend [FORCEPOINT] for [ADVANTAGE], or [FORCEPOINT][FORCEPOINT][FORCEPOINT] for [TRIUMPH]. Advantage gained this way cannot recover strain.",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "GUNN"
      ]
    }
  },
  {
    "key": "EXCEEDSPEC",
    "name": "Exceed Specifications",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Before a check using an item: add [BOOST]. The GM can spend [THREAT][THREAT] to damage it by one step, or [DESPAIR] to wreck it, plus other effects that fit the item.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 39
      }
    ]
  },
  {
    "key": "EXCEEDSPECIMP",
    "name": "Exceed Specifications (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Exceed Specifications upgrades the check once in place of adding [BOOST].",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 39
      }
    ]
  },
  {
    "key": "EXCEEDSPECSUP",
    "name": "Exceed Specifications (Supreme)",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "If a check boosted by Exceed Specifications rolls [TRIUMPH], you can damage the item by one step to roll one more [PROFICIENCY] and add it. If it rolls [DESPAIR], roll a [CHALLENGE] and add it.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 39
      }
    ]
  },
  {
    "key": "EXEMPLAROFTH",
    "name": "Exemplar Of The Republic",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": true,
    "description": "On a Mass Combat check where you command or play a leading part in the battle, add [FORCE] up to your Force rating. Each [FORCEPOINT] spent adds your choice of [SUCCESS] or [ADVANTAGE].",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 39
      }
    ]
  },
  {
    "key": "EXHPORT",
    "name": "Exhaust Port",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Before attacking a vehicle or starship, spend a Destiny Point: ignore Massive for that attack.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      }
    ]
  },
  {
    "key": "EXHAUSTQUEST",
    "name": "Exhaustive Questioning",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Each passed social check you make against a captured enemy in short range lowers their strain threshold by 2 until the session ends. You can also spend [ADVANTAGE] to deal them 1 strain.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 30
      }
    ]
  },
  {
    "key": "EXHANDLER",
    "name": "Expert Handler",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Survival checks to ride beasts.",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 32
      }
    ],
    "use": {
      "mentions": [
        "SURV"
      ]
    }
  },
  {
    "key": "EXTRACK",
    "name": "Expert Tracker",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank when finding or following tracks. Tracking with Survival takes half the usual time (does not grow with ranks).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      }
    ],
    "use": {
      "mentions": [
        "SURV"
      ]
    }
  },
  {
    "key": "EXTENDEDREAC",
    "name": "Extended Reach",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Holding a two-handed melee weapon, suffer 1 strain: attack a target up to short range away with it, not just engaged. Difficulty stays Average ([DIFFICULTY][DIFFICULTY]).",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 112
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      },
      "mentions": [
        "MELEE"
      ]
    }
  },
  {
    "key": "EYEDET",
    "name": "Eye for Detail",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "After rolling a Computers or Mechanics check, before reading it: suffer strain up to your ranks in Eye for Detail and turn that many [SUCCESS] into [ADVANTAGE]. You still need 1 [SUCCESS] left to pass.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 30
      },
      {
        "book": "Special Modifications",
        "page": 34
      }
    ],
    "use": {
      "strain": {
        "max": {
          "ranksIn": "Eye"
        }
      },
      "mentions": [
        "COMP",
        "MECH"
      ]
    }
  },
  {
    "key": "FALLBACK",
    "name": "Fall Back!",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "While engaged with an opponent, suffer strain up to your ranks in Leadership: that many allies disengage from it at once, out of turn.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 39
      }
    ],
    "use": {
      "strain": {
        "max": {
          "ranksIn": "Leadership"
        }
      },
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "FALLAVAL",
    "name": "Falling Avalanche",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per round, suffer 2 strain: one hit of a passed Lightsaber combat check deals extra damage equal to your Brawn.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "FAMSUNS",
    "name": "Familiar Suns",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per session, as a maneuver: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Knowledge (Core Worlds) or Knowledge (Outer Rim) check. Pass: you know this kind of world, whether it is likely settled and where, plus odd hazards, dangerous predators and chances for profit.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      },
      {
        "book": "Dawn of Rebellion",
        "page": 112
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Outer Rim",
          "Core Worlds"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "CORE",
        "OUT"
      ]
    }
  },
  {
    "key": "FANCPAINT",
    "name": "Fancy Paint Job",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Upgrade Charm, Deception and Negotiation checks once when made in sight of your Signature Vehicle.",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 34
      },
      {
        "book": "Stay on Target",
        "page": 32
      }
    ],
    "use": {
      "mentions": [
        "CHARM",
        "DECEP",
        "NEG"
      ]
    }
  },
  {
    "key": "FARSTRIKE",
    "name": "Far Strike",
    "ranked": true,
    "activation": "Action",
    "force": true,
    "description": "As an action: a Brawl attack made at range, against one target short range or farther away, adding [FORCE] up to your Force rating. Each [FORCEPOINT] spent extends the attack's reach by one range band, up to long. Against a target at medium or farther, you need both enough reach and a pass to hit.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "BRAWL"
      ]
    }
  },
  {
    "key": "FEARSHAD",
    "name": "Fear the Shadows",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "As an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Deception check against one rival or minion group in long range. Pass: they flee the encounter, unless the GM rules they cannot (no way out, or the only way out would kill them). You gain 1 Conflict at the start of each session while you own this talent.",
    "sources": [
      {
        "book": "Endless Vigil",
        "page": 30
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Deception"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "DECEP"
      ]
    }
  },
  {
    "key": "FEARSOME",
    "name": "Fearsome",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "When an enemy becomes engaged with you, you can make it take a fear check with difficulty equal to your ranks in Fearsome. The GM may rule some enemies immune.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      },
      {
        "book": "Dangerous Covenants",
        "page": 32
      }
    ]
  },
  {
    "key": "FEARSOMEREP",
    "name": "Fearsome Rep",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Add [ADVANTAGE] per rank to Coercion checks.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 112
      }
    ],
    "use": {
      "mentions": [
        "COERC"
      ]
    }
  },
  {
    "key": "FEINT",
    "name": "Feint",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "When a Brawl, Lightsaber or Melee attack misses, spend [TRIUMPH] or [ADVANTAGE][ADVANTAGE][ADVANTAGE]: that opponent's next attack on you this encounter is upgraded once per rank.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 142
      }
    ]
  },
  {
    "key": "FERSTR",
    "name": "Feral Strength",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "+1 damage per rank to one hit of passed Brawl and Melee attacks.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      }
    ],
    "use": {
      "mentions": [
        "BRAWL",
        "MELEE"
      ]
    }
  },
  {
    "key": "FLDCOMM",
    "name": "Field Commander",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "As an action: Average ([DIFFICULTY][DIFFICULTY]) Leadership check. Pass: allies up to your Presence in number may each suffer 1 strain to take a maneuver right away. It does not count toward their maneuvers for their turn. You decide the order they go in.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 143
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Leadership"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "FLDCOMMIMP",
    "name": "Field Commander (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Field Commander reaches allies up to twice your Presence. Spend [TRIUMPH] from the check to let one ally suffer 1 strain and take an action in place of a maneuver.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 143
      }
    ],
    "use": {
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "FINETUN",
    "name": "Fine Tuning",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Repair 1 extra system strain per rank whenever you repair system strain on a vehicle or starship.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 147
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 143
      }
    ]
  },
  {
    "key": "FIRECON",
    "name": "Fire Control",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Aboard a vehicle or starship, as a maneuver: until your next turn starts, the craft's combat checks treat their target's silhouette as 1 higher. Does not stack with itself.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 147
      }
    ]
  },
  {
    "key": "FIRESUP",
    "name": "Fire Support",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "After you pass a combat check with a vehicle weapon, add [BOOST] per rank to whichever ally checks next.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 39
      }
    ]
  },
  {
    "key": "FIREREADY",
    "name": "Fire When Ready",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "As an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Leadership check. Pass: pick crew aboard your ship up to your Presence in number. Their next Gunnery check is downgraded once, +1 per 2 extra [SUCCESS].",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 39
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Leadership"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "GUNN",
        "LEAD"
      ]
    }
  },
  {
    "key": "FIRSTBRO",
    "name": "First Among Brothers",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "When a check you make ends with no [THREAT] left, add [ADVANTAGE] per rank. Spend those only on effects for allied clones.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 39
      },
      {
        "book": "Rise of the Separatists",
        "page": 39
      }
    ]
  },
  {
    "key": "FLOWSTHROUGH",
    "name": "Flows Through All Things",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": true,
    "description": "Once per round, as a maneuver: recover strain equal to your Force rating.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 39
      }
    ],
    "use": {
      "limit": "round",
      "recover": {
        "force": true
      }
    }
  },
  {
    "key": "MOUNTFLY",
    "name": "Flyer",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "This mount can fly. Speed 1 while on the ground.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 202
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 214
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 208
      }
    ]
  },
  {
    "key": "FONTPOW",
    "name": "Font of Power",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "Once per session, as an action: until the encounter ends, whenever another Force user in medium range rolls [FORCE], add [LIGHT] to the result if you follow the light side, or [DARK] if you follow the dark side.",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 32
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "FORREP",
    "name": "For the Republic!",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Once per encounter, out of turn, when an ally goes down or dies: Daunting ([DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY]) Leadership check. Pass: that fate waits until the end of next round. If their wounds or strain drop back under threshold by then, they stay up.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 39
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Leadership"
        ],
        "char": "",
        "diff": 4,
        "level": "Daunting",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "FORAG",
    "name": "Forager",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Remove up to [SETBACK][SETBACK] when looking for food, water or shelter. Foraging with Survival takes half the time.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 147
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 143
      }
    ],
    "use": {
      "mentions": [
        "SURV"
      ]
    }
  },
  {
    "key": "FORCEASSAULT",
    "name": "Force Assault",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Needs the Move power. When a Lightsaber (Willpower) attack misses, spend [TRIUMPH] or [ADVANTAGE][ADVANTAGE][ADVANTAGE]: this turn, use a Move power action in place of a maneuver (still no more than 2 maneuvers, and you must be able to take one).",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 143
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "FORCECONN",
    "name": "Force Connection",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "On Survival and Knowledge (Xenology) checks, add [FORCE] up to your Force rating. Each [FORCEPOINT] spent adds your choice of [SUCCESS] or [ADVANTAGE].",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "SURV",
        "XEN"
      ]
    }
  },
  {
    "key": "FORCEWILL",
    "name": "Force of Will",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: roll one skill check with Willpower in place of its usual characteristic. Explain how sheer will gets you through.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 147
      },
      {
        "book": "Collapse of the Republic",
        "page": 39
      },
      {
        "book": "Dawn of Rebellion",
        "page": 112
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "FORCEPROT",
    "name": "Force Protection",
    "ranked": true,
    "activation": "Maneuver",
    "force": true,
    "description": "Maneuver, plus 1 strain: commit [FORCE] up to your Force rating or your ranks in Force Protection, whichever is lower, and gain +1 soak per die. Suffer 1 strain at the start of each turn you keep them committed.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 143
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "FORCERAT",
    "name": "Force Rating",
    "ranked": true,
    "activation": "Passive",
    "force": true,
    "description": "+1 Force rating per rank, permanently.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 147
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 143
      }
    ]
  },
  {
    "key": "FOREWARN",
    "name": "Forewarning",
    "ranked": true,
    "activation": "Action",
    "force": true,
    "description": "As an action: allies in medium range gain melee and ranged defense equal to your Force rating until their first turn of the encounter. No effect on anyone who has already had a turn.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 143
      },
      {
        "book": "Collapse of the Republic",
        "page": 39
      }
    ]
  },
  {
    "key": "FORMONME",
    "name": "Form On Me",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you Gain the Advantage, allied vehicles in close range, up to your ranks in Leadership, share it against that target. They keep it until they leave close range of you or you lose it.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 147
      }
    ],
    "use": {
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "FORMATIONTAC",
    "name": "Formation Tactics",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "As an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Leadership check. Pass: pick 1 ally in short range per [SUCCESS]. Attacks on them are upgraded once until your next turn ends. Does not stack.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 39
      },
      {
        "book": "Dawn of Rebellion",
        "page": 112
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Leadership"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "FORTVAC",
    "name": "Fortified Vacuum Seal",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Your Signature Vehicle gets +1 hull trauma threshold per rank.",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 32
      }
    ]
  },
  {
    "key": "FORTFAVORBOLD",
    "name": "Fortune Favors the Bold",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session, out of turn: suffer 2 strain to flip a [DARK] Destiny Point to [LIGHT]. You cannot use it to interrupt someone spending a Destiny Point.",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 32
      }
    ],
    "use": {
      "limit": "session",
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "FREERUN",
    "name": "Freerunning",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, before a Move maneuver, suffer 1 strain: that Move can take you anywhere in short range, vertical included, if there is a surface to cross or a route to follow.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 30
      },
      {
        "book": "Endless Vigil",
        "page": 30
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "FREERUNIMP",
    "name": "Freerunning (Improved)",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, before a Move maneuver, suffer 4 strain: that Move can take you anywhere in medium range, vertical included, if there is a surface to cross or a route to follow.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 30
      },
      {
        "book": "Endless Vigil",
        "page": 30
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 4
      }
    }
  },
  {
    "key": "FRENZ",
    "name": "Frenzied Attack",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "On a Brawl or Melee combat check, suffer strain up to your ranks in Frenzied Attack: upgrade the check once per strain.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 147
      }
    ],
    "use": {
      "strain": {
        "max": {
          "ranksIn": "Frenzied Attack"
        }
      },
      "mentions": [
        "BRAWL",
        "MELEE"
      ]
    }
  },
  {
    "key": "FULLSTOP",
    "name": "Full Stop",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "Piloting a vehicle or starship, as a maneuver: drop to speed 0 at once. The craft takes 1 system strain per point of speed it lost.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 147
      },
      {
        "book": "Enter the Unknown",
        "page": 30
      }
    ]
  },
  {
    "key": "FULLTH",
    "name": "Full Throttle",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "As an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Piloting check. Pass: your craft's top speed is +1 for rounds equal to your Cunning. It still cannot do things it normally could not (such as actions with a minimum speed).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": "135-136"
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 147
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 143
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Piloting - Planetary",
          "Piloting - Space"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      }
    }
  },
  {
    "key": "FULLTHIMP",
    "name": "Full Throttle (Improved)",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Suffer 1 strain to use Full Throttle as a maneuver. Its check drops to Average ([DIFFICULTY][DIFFICULTY]).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": "135-136"
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 147
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 143
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "FULLTHSUP",
    "name": "Full Throttle (Supreme)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Full Throttle raises top speed by 2, not 1.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": "135-136"
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 147
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 143
      }
    ]
  },
  {
    "key": "GALMAP",
    "name": "Galaxy Mapper",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Astrogation checks. Astrogation takes half the usual time (does not grow with ranks).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 136
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 148
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 144
      }
    ],
    "use": {
      "mentions": [
        "ASTRO"
      ]
    }
  },
  {
    "key": "GEARHD",
    "name": "Gearhead",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Mechanics checks. Adding mods to attachments costs half the credits (does not grow with ranks).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 136
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 148
      },
      {
        "book": "Keeping the Peace",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "GETTHEDROP",
    "name": "Get The Drop",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Once per session: you and any allies in the encounter add [SUCCESS] equal to your ranks in Stealth to Initiative checks. Explain how your quiet approach catches the enemy off guard.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 40
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "STEAL"
      ]
    }
  },
  {
    "key": "GOWITHOUT",
    "name": "Go Without",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: your next check this turn counts as having the right tools.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 28
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "GOODCOP",
    "name": "Good Cop",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Spend [ADVANTAGE][ADVANTAGE] from a Negotiation or Charm check: one ally's next social skill check against that same target this encounter is upgraded once per rank. A check can gain this only once.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 30
      },
      {
        "book": "No Disintegrations",
        "page": 34
      },
      {
        "book": "Far Horizons",
        "page": 33
      }
    ],
    "use": {
      "mentions": [
        "CHARM",
        "NEG"
      ]
    }
  },
  {
    "key": "GRAPPLE",
    "name": "Grapple",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per round, as a maneuver: until your next turn starts, enemies need 2 maneuvers, not 1, to move from engaged with you to short range.",
    "sources": [
      {
        "book": "No Disintegrations",
        "page": 34
      },
      {
        "book": "Keeping the Peace",
        "page": 30
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "GREASE",
    "name": "Greased Palms",
    "ranked": true,
    "activation": "Maneuver",
    "force": false,
    "description": "Before a social check, as a maneuver: pay 50 credits per upgrade, up to 1 upgrade per rank. The money can be bribes, gifts or bought information.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 148
      },
      {
        "book": "Dawn of Rebellion",
        "page": 113
      },
      {
        "book": "Far Horizons",
        "page": 33
      }
    ]
  },
  {
    "key": "GRIT",
    "name": "Grit",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "+1 strain threshold per rank.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 136
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 148
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 144
      }
    ]
  },
  {
    "key": "GUARDREP",
    "name": "Guardian of the Republic",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "After you use Parry or Reflect to cut damage to an ally, nobody can target that ally with combat checks for the rest of the round.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 39
      }
    ]
  },
  {
    "key": "GUNSBLAZING",
    "name": "Guns Blazing",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "When you attack with two Ranged (Light) weapons at once, suffer 2 strain to skip the extra difficulty for two weapons.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 40
      },
      {
        "book": "Fly Casual",
        "page": 33
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "RANGLT"
      ]
    }
  },
  {
    "key": "HARASS",
    "name": "Harass",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "When your bonded animal hits with a combat check, you can have it deal no damage. If you do, the target's next check is upgraded once. Stacks across several creatures on one target.",
    "errata": "Counts as a Force talent, per the errata.",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 30
      }
    ]
  },
  {
    "key": "HARDHD",
    "name": "Hard Headed",
    "ranked": true,
    "activation": "Action",
    "force": false,
    "description": "On a turn you are staggered or disoriented, you can still take this action: Daunting ([DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY]) Discipline check, 1 step easier per additional rank, to Easy at best. Pass: no longer staggered or disoriented.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 136
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 148
      },
      {
        "book": "Knights of Fate",
        "page": 30
      },
      {
        "book": "Dawn of Rebellion",
        "page": 113
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Discipline"
        ],
        "char": "",
        "diff": 4,
        "level": "Daunting",
        "opposed": false,
        "force": false,
        "perRank": "additional",
        "rankOf": "Hard Headed"
      },
      "mentions": [
        "DISC"
      ]
    }
  },
  {
    "key": "HARDHDIMP",
    "name": "Hard Headed (Improved)",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "If your strain put you out, on your next turn use Hard Headed: Formidable ([DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY]) Discipline check, 1 step easier per rank of Hard Headed past the first, to Easy at best. Pass: your strain drops to 1 under your threshold.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 136
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 148
      },
      {
        "book": "Knights of Fate",
        "page": 30
      },
      {
        "book": "Dawn of Rebellion",
        "page": 113
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Discipline"
        ],
        "char": "",
        "diff": 5,
        "level": "Formidable",
        "opposed": false,
        "force": false,
        "perRank": "each",
        "rankOf": "Hard Headed after the first"
      },
      "mentions": [
        "DISC"
      ]
    }
  },
  {
    "key": "HARDBOILED",
    "name": "Hard-Boiled",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "On your end-of-encounter strain recovery check, spend [ADVANTAGE] to heal 1 wound each, up to your ranks in Hard-Boiled.",
    "sources": [
      {
        "book": "No Disintegrations",
        "page": 34
      }
    ]
  },
  {
    "key": "HAWKSWOOP",
    "name": "Hawk Bat Swoop",
    "ranked": true,
    "activation": "Action",
    "force": true,
    "description": "As an action: melee attack with Lightsaber (Agility) on one target in short range, adding [FORCE] up to your Force rating. Before the check resolves, spend [FORCEPOINT] to engage the target at once, and spend [FORCEPOINT] to add [ADVANTAGE]. If you cannot reach it, the attack misses.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 144
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "HEADBUTT",
    "name": "Headbutt",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per encounter, suffer 2 wounds: one engaged target (not a vehicle) up to 1 silhouette bigger than you is knocked prone and disoriented until the end of next round.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 30
      }
    ],
    "use": {
      "limit": "encounter"
    }
  },
  {
    "key": "HEALTRANCE",
    "name": "Healing Trance",
    "ranked": true,
    "activation": "Action",
    "force": true,
    "description": "As an action, commit [FORCE]. Each full encounter it stays committed, heal 1 wound per rank, on top of normal healing. Where there are no set encounters, the GM can apply this every 12 hours.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 144
      }
    ]
  },
  {
    "key": "HEALTRANCEIMP",
    "name": "Healing Trance (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Whenever Healing Trance heals you and you have a Critical Injury, roll Resilience at a difficulty equal to its severity. Pass: that injury is gone. With several, you pick which one to try.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 144
      }
    ],
    "use": {
      "mentions": [
        "RESIL"
      ]
    }
  },
  {
    "key": "HEAVYHITTER",
    "name": "Heavy Hitter",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session, spend [TRIUMPH] on a passed Gunnery or Ranged (Heavy) check: the attack gains Breach 1, or +1 Breach if it has some.",
    "sources": [
      {
        "book": "Forged in Battle",
        "page": 35
      },
      {
        "book": "Dangerous Covenants",
        "page": 32
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "GUNN",
        "RANGHVY"
      ]
    }
  },
  {
    "key": "HEIGHT",
    "name": "Heightened Awareness",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Allies in short range add [BOOST] to Perception and Vigilance checks. Engaged allies add [BOOST][BOOST].",
    "errata": "Not ranked, per the errata.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 136
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 148
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 145
      }
    ],
    "use": {
      "mentions": [
        "PERC",
        "VIGIL"
      ]
    }
  },
  {
    "key": "HERO",
    "name": "Heroic Fortitude",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Spend a Destiny Point: until the encounter ends, your ongoing Critical Injuries do not affect Brawn or Agility checks. You still have the injuries.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 148
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 145
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "HEROICRES",
    "name": "Heroic Resilience",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Right after a combat check hits you, before damage is worked out, spend a Destiny Point: gain soak equal to your ranks in Resilience against it.",
    "sources": [
      {
        "book": "Forged in Battle",
        "page": 35
      },
      {
        "book": "Dangerous Covenants",
        "page": 32
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "HIDD",
    "name": "Hidden Storage",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Your large gear, vehicles and droids have hidden smuggling compartments. You choose how many, but together they hold no more than your ranks in Hidden Storage in encumbrance. Size scales with the host: a humanoid droid can hide a one-handed weapon, a silhouette 4 ship could hide people. Spotting them is Formidable ([DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY]).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": "148-149"
      }
    ]
  },
  {
    "key": "HIDDIMP",
    "name": "Hidden Storage (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Hidden Storage can also hide an item inside your own body, if it has been altered for it (cybernetics, surgery or prosthetics).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": "148-149"
      }
    ]
  },
  {
    "key": "HIGHGTRAIN",
    "name": "High-G Training",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "When a craft you pilot would take system strain, by choice or not, suffer strain up to your ranks in High-G Training: the craft takes that much less (minimum 0).",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 39
      },
      {
        "book": "Stay on Target",
        "page": 32
      }
    ],
    "use": {
      "strain": {
        "max": {
          "ranksIn": "High"
        }
      }
    }
  },
  {
    "key": "HINDERSHOT",
    "name": "Hindering Shot",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Add one [DIFFICULTY] to a Gunnery attack by choice. If it passes and deals hull trauma, then until the encounter ends, each time the target vehicle moves it takes system strain equal to its speed at that moment.",
    "sources": [
      {
        "book": "No Disintegrations",
        "page": 34
      }
    ],
    "use": {
      "mentions": [
        "GUNN"
      ]
    }
  },
  {
    "key": "HITANDRUN",
    "name": "Hit And Run",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Wearing a jetpack: after you attack an opponent you are engaged with, disengage right away as an incidental.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 40
      }
    ]
  },
  {
    "key": "HOLDTOG",
    "name": "Hold Together",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Right after a vehicle you repaired this encounter takes hull trauma, spend a Destiny Point: explain why the damage only looked bad. That damage becomes system strain.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 149
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "HOLNAV",
    "name": "Holistic Navigation",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "On an Astrogation check, spend a Destiny Point to cancel one [DESPAIR], or to cancel [THREAT] equal to your ranks in Perception.",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 30
      }
    ],
    "use": {
      "destiny": 1,
      "mentions": [
        "ASTRO",
        "PERC"
      ]
    }
  },
  {
    "key": "HUNT",
    "name": "Hunter",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Add [BOOST] per rank to all checks dealing with wild beasts and animals, combat included. +10 per rank to your Critical Injury rolls against animals.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 145
      }
    ]
  },
  {
    "key": "HUNTERQUARRY",
    "name": "Hunter's Quarry",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "As an action, against an opponent in long range: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Survival check. Pass: until your next turn ends, every attack on that target is upgraded once.",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 30
      },
      {
        "book": "Enter the Unknown",
        "page": 30
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Survival"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "SURV"
      ]
    }
  },
  {
    "key": "HUNTQIMP",
    "name": "Hunter's Quarry (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Suffer 2 strain to use Hunter's Quarry as a maneuver.",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 30
      },
      {
        "book": "Enter the Unknown",
        "page": 30
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "HYPASSAULT",
    "name": "Hyperspace Assault",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you pilot or command a starship in an encounter, roll Initiative with Astrogation or Knowledge (Warfare). Spend [TRIUMPH] from it to place every allied ship at the start.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 39
      }
    ],
    "use": {
      "mentions": [
        "ASTRO",
        "WARF"
      ]
    }
  },
  {
    "key": "ICHORBLADE",
    "name": "Ichor Blade",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you buy this, pick one low-tech Brawl or Melee weapon you own (a sword or staff, not a vibroknife or electrostaff). It gains Cortosis and Pierce 2, and its Crit rating drops by 1 (minimum 1). Anyone else using it adds [SETBACK]. If it is lost or destroyed, apply this to a new one. Out of your hands for more than a scene or encounter, it loses these effects until you get it back.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 40
      }
    ],
    "use": {
      "mentions": [
        "BRAWL",
        "MELEE"
      ]
    }
  },
  {
    "key": "ICHORRESERVE",
    "name": "Ichor Reserve",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": true,
    "description": "Once per session, as a maneuver, suffer 2 strain: +1 Force rating until the scene or encounter ends. The GM may require trips back to Dathomir to restock the ichor.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 40
      }
    ],
    "use": {
      "limit": "session",
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "ICHORTRANSFU",
    "name": "Ichor Transfusion",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": false,
    "description": "Once per encounter, as a maneuver: heal any number of wounds by suffering that much strain +1, or heal any amount of strain by suffering that many wounds +1.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 40
      }
    ],
    "use": {
      "limit": "encounter"
    }
  },
  {
    "key": "IDEALIST",
    "name": "Idealist",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "No summary yet. See the source book and page for this talent's rule.",
    "sources": []
  },
  {
    "key": "IDING",
    "name": "Identify Ingredients",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": true,
    "description": "After contact with an unknown substance, out of turn: roll [FORCE] up to your Force rating. Spend [FORCEPOINT][FORCEPOINT] to know what it is made of and what it does. The GM may grant [BOOST] when you later try to make it.",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 32
      }
    ]
  },
  {
    "key": "IMBUEITEM",
    "name": "Imbue Item",
    "ranked": false,
    "activation": "Maneuver",
    "force": true,
    "description": "Maneuver, plus 1 strain: commit [FORCE] to enhance one weapon or item in short range with one of: +1 weapon damage; the [ADVANTAGE] cost of its Crit or another single effect drops by 1 (minimum 1); armor gets +1 melee or ranged defense; or encumbrance -2 (minimum 1). Suffer 1 strain at the start of each turn you keep the die committed.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 145
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "IMPOSFALL",
    "name": "Impossible Fall",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": true,
    "description": "Once per session, while falling, out of turn: make a Force power check. Spend [FORCEPOINT] to land somewhere safe, like a heap of empty crates or a patch of mud. Each extra [FORCEPOINT] treats the fall as one range band shorter.",
    "sources": [
      {
        "book": "Endless Vigil",
        "page": 31
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "IMPROVEDANIM",
    "name": "Improved Animal Bond",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "When you spend a maneuver directing your bonded animal, you can also suffer 1 strain so its next check gains [BOOST].",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 30
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "IMPROVEDARMO",
    "name": "Improved Armor Master",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "+1 defense while you wear armor with soak 2 or more.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 132
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 143
      },
      {
        "book": "Collapse of the Republic",
        "page": 37
      },
      {
        "book": "Rise of the Separatists",
        "page": 37
      },
      {
        "book": "Keeping the Peace",
        "page": 30
      }
    ]
  },
  {
    "key": "IMPROVEDBARR",
    "name": "Improved Barrel Roll",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Barrel Roll lowers the damage of every hit of the attack, not just one.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 37
      }
    ]
  },
  {
    "key": "IMPROVEDBLOO",
    "name": "Improved Blooded",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Take the Improved Blooded action: a Resilience check, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) minus 1 step per rank of Blooded (Simple at best). Pass: shake off every poison and every drug side effect or aftereffect.",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 32
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Resilience"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "RESIL"
      ]
    }
  },
  {
    "key": "IMPROVEDBODY",
    "name": "Improved Body Guard",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "Once per session, if an ally under your Body Guard would be hit by a combat check, take that hit yourself.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      },
      {
        "book": "Forged in Battle",
        "page": 34
      },
      {
        "book": "Lead by Example",
        "page": 34
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "IMPROVEDBODY",
    "name": "Improved Bodyguard",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "Once per session, if an ally under your Body Guard would be hit by a combat check, take that hit yourself.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      },
      {
        "book": "Forged in Battle",
        "page": 34
      },
      {
        "book": "Lead by Example",
        "page": 34
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "IMPROVEDBRAC",
    "name": "Improved Brace",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you Brace, name one environmental condition. Brace applies against it for the rest of the encounter. Bracing again does not stack, but you can name another condition each time.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 38
      }
    ]
  },
  {
    "key": "IMPROVEDCALM",
    "name": "Improved Calming Aura",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": true,
    "description": "Maneuver, plus 2 strain: until your next turn starts, Calming Aura also covers allies in short range, up to your Willpower in number.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "IMPROVEDCENT",
    "name": "Improved Center of Being",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Suffer 1 strain to use Center of Being without spending a maneuver (it becomes an incidental).",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 140
      },
      {
        "book": "Collapse of the Republic",
        "page": 37
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "IMPROVEDCLAN",
    "name": "Improved Clanker Killer",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Brawl and Melee attacks on droids: the weapon's Crit rating counts as lower by your ranks in Clanker Killer (minimum 1).",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 37
      }
    ],
    "use": {
      "mentions": [
        "BRAWL",
        "MELEE"
      ]
    }
  },
  {
    "key": "IMPROVEDCOMM",
    "name": "Improved Commanding Presence",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Once per session, as an action: pick a minion, minion group or rival, then roll Cool, opposed by its Discipline. Pass: it stands down for the encounter. It takes no hostile or overt action and will not engage the PCs, but defends itself if attacked, and an attack on it ends the effect. Works in social scenes too, such as waving a guard aside or getting a rival to quit a debate. The GM sets the details.",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 34
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "COOL",
        "DISC"
      ]
    }
  },
  {
    "key": "IMPROVEDCOMR",
    "name": "Improved Comrades in Arms",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you use Comrades in Arms, spend [ADVANTAGE][ADVANTAGE][ADVANTAGE] or [TRIUMPH] to give yourself or one affected ally +1 soak as well.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 111
      }
    ]
  },
  {
    "key": "IMPROVEDCONF",
    "name": "Improved Confidence",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Spend [TRIUMPH] from your fear check to steady your allies: each ally in short range making that fear check adds [SUCCESS] equal to your ranks in Confidence.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 38
      },
      {
        "book": "Lead by Example",
        "page": 34
      }
    ]
  },
  {
    "key": "IMPROVEDCONS",
    "name": "Improved Consider Our Options",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "When you use Consider Our Options, it can also cover attacks on allies within short range. It ends for everyone if you or any covered ally damages an enemy.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 38
      }
    ]
  },
  {
    "key": "IMPROVEDCORE",
    "name": "Improved Corellian Sendoff",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Corellian Sendoff causes a major collision, not a minor one.",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 32
      }
    ]
  },
  {
    "key": "IMPROVEDDEAD",
    "name": "Improved Dead to Rights",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Dead to Rights now adds damage equal to your Agility, not half of it.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 134
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "IMPROVEDDEFE",
    "name": "Improved Defensive Slicing",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "In place of the usual [SETBACK], upgrade the difficulty of intruders' checks once per rank of Defensive Slicing.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 134
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 145
      }
    ]
  },
  {
    "key": "IMPROVEDDIST",
    "name": "Improved Distracting Behavior",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "NPCs under Distracting Behavior add [THREAT][THREAT], not [THREAT], to checks that target your allies.",
    "sources": [
      {
        "book": "Far Horizons",
        "page": 33
      }
    ]
  },
  {
    "key": "IMPROVEDDODG",
    "name": "Improved Dodge",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "After Dodge, once the attack is resolved, take a Move maneuver out of turn as an incidental.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 30
      }
    ]
  },
  {
    "key": "IMPROVEDDOUB",
    "name": "Improved Double or Nothing",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Double or Nothing also doubles your remaining [SUCCESS] after canceling.",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 32
      }
    ]
  },
  {
    "key": "IMPROVEDEXCE",
    "name": "Improved Exceed Specifications",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Exceed Specifications upgrades the check once in place of adding [BOOST].",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 39
      }
    ]
  },
  {
    "key": "IMPROVEDFIEL",
    "name": "Improved Field Commander",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Field Commander reaches allies up to twice your Presence. Spend [TRIUMPH] from the check to let one ally suffer 1 strain and take an action in place of a maneuver.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 135
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 146
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 143
      }
    ],
    "use": {
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "IMPROVEDFORM",
    "name": "Improved Formation Tactics",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": false,
    "description": "Formation Tactics needs only an Average ([DIFFICULTY][DIFFICULTY]) check. Spend [TRIUMPH] or 6 [ADVANTAGE] to make its effect last all encounter.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 40
      },
      {
        "book": "Dawn of Rebellion",
        "page": 113
      }
    ]
  },
  {
    "key": "IMPROVEDFREE",
    "name": "Improved Freerunning",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Once per round, before a Move maneuver, suffer 4 strain: that Move can take you anywhere in medium range, vertical included, if there is a surface to cross or a route to follow.",
    "sources": [
      {
        "book": "Endless Vigil",
        "page": 30
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 4
      }
    }
  },
  {
    "key": "IMPROVEDFULL",
    "name": "Improved Full Throttle",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": false,
    "description": "Suffer 1 strain to use Full Throttle as a maneuver. Its check drops to Average ([DIFFICULTY][DIFFICULTY]).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 136
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 148
      },
      {
        "book": "Endless Vigil",
        "page": 30
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "IMPROVEDHARD",
    "name": "Improved Hard Headed",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "If your strain put you out, on your next turn use Hard Headed: Formidable ([DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY]) Discipline check, 1 step easier per rank of Hard Headed past the first, to Easy at best. Pass: your strain drops to 1 under your threshold.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 136
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 148
      },
      {
        "book": "Knights of Fate",
        "page": 30
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Discipline"
        ],
        "char": "",
        "diff": 5,
        "level": "Formidable",
        "opposed": false,
        "force": false,
        "perRank": "each",
        "rankOf": "Hard Headed after the first"
      },
      "mentions": [
        "DISC"
      ]
    }
  },
  {
    "key": "IMPROVEDHEAL",
    "name": "Improved Healing Trance",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Whenever Healing Trance heals you and you have a Critical Injury, roll Resilience at a difficulty equal to its severity. Pass: that injury is gone. With several, you pick which one to try.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 144
      }
    ],
    "use": {
      "mentions": [
        "RESIL"
      ]
    }
  },
  {
    "key": "IMPROVEDHIDD",
    "name": "Improved Hidden Storage",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Hidden Storage can also hide an item inside your own body, if it has been altered for it (cybernetics, surgery or prosthetics).",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 30
      }
    ]
  },
  {
    "key": "IMPROVEDHUNT",
    "name": "Improved Hunter's Quarry",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Suffer 2 strain to use Hunter's Quarry as a maneuver.",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 30
      },
      {
        "book": "Enter the Unknown",
        "page": 30
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "IMPROVEDICHO",
    "name": "Improved Ichor Blade",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Your Ichor Blade weapon also gains Sunder and Defensive 1, and +2 damage.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 40
      }
    ]
  },
  {
    "key": "IMPROVEDIMPR",
    "name": "Improved Improvised Detonation",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Improvised Detonation needs only an Average ([DIFFICULTY][DIFFICULTY]) check. Its damage becomes your ranks in Intellect + twice your ranks in Mechanics + [SUCCESS] on the check, early blasts from [DESPAIR] included.",
    "sources": [
      {
        "book": "Dangerous Covenants",
        "page": 32
      }
    ],
    "use": {
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "IMPROVEDINTH",
    "name": "Improved In the Know",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Once per session, as an action: Deception check opposed by the Vigilance of an NPC you name (they need not be here), downgraded as many times as your ranks in In the Know. Pass: invent one simple false fact, such as a fake base location, a supposed traitor or a sham battle plan. The NPC already believes it and does not know it came from you. Explain how you leaked it to them.",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 33
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Deception"
        ],
        "char": "",
        "diff": 0,
        "level": "Opposed",
        "opposed": true,
        "force": false
      },
      "mentions": [
        "DECEP",
        "VIGIL"
      ]
    }
  },
  {
    "key": "IMPROVEDINDI",
    "name": "Improved Indistinguishable",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Indistinguishable also covers allies in short range, up to your ranks in Deception in number.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "DECEP"
      ]
    }
  },
  {
    "key": "IMPROVEDINSP",
    "name": "Improved Inspiring Rhetoric",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Allies helped by Inspiring Rhetoric add [BOOST] to all checks for rounds equal to your ranks in Leadership. Does not stack with itself.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 149
      },
      {
        "book": "Collapse of the Republic",
        "page": 40
      },
      {
        "book": "Unlimited Power",
        "page": 32
      }
    ],
    "use": {
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "IMPROVEDKNOW",
    "name": "Improved Know Their Weakness",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Know Their Weakness also covers enemies in short range, up to your Presence in number.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 31
      }
    ]
  },
  {
    "key": "IMPROVEDKNOW",
    "name": "Improved Known Programming",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Allies under Known Programming also upgrade their checks against the chosen droid model once.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 41
      }
    ]
  },
  {
    "key": "IMPROVEDNOBO",
    "name": "Improved Nobody's Fool",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "When you are the target of a Coercion, Charm or Deception check, spend [DESPAIR] or [THREAT][THREAT][THREAT] from it: the one who made it suffers strain equal to your ranks in Nobody's Fool.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 42
      }
    ]
  },
  {
    "key": "IMPROVEDOVER",
    "name": "Improved Overcharge",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Once per round, when you Overcharge, spend [ADVANTAGE][ADVANTAGE] or [TRIUMPH] from its Mechanics check to take one more action right away.",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 35
      }
    ],
    "use": {
      "limit": "round",
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "IMPROVEDOVER",
    "name": "Improved Overwhelming Aura",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "While Overwhelming Aura is up, those it affects add [FAILURE] to fear checks you cause and [SUCCESS] to fear checks you do not. You gain 1 Conflict at the start of each session while you own this talent.",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 33
      }
    ]
  },
  {
    "key": "IMPROVEDPARR",
    "name": "Improved Parry",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "After an engaged enemy's combat check resolves, spend [THREAT][THREAT][THREAT] or [DESPAIR] from it to disarm them. Take the weapon, or have it land somewhere in short range of your choosing.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      },
      {
        "book": "Rise of the Separatists",
        "page": 41
      }
    ]
  },
  {
    "key": "IMPROVEDPLAU",
    "name": "Improved Plausible Deniability",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "As an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Coercion check. Pass: bystanders with no part in events, 1 per rank of Plausible Deniability, leave without asking questions. If asked later, they saw nothing, or forgot anything that mattered.",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 34
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Coercion"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "COERC"
      ]
    }
  },
  {
    "key": "IMPROVEDPOSI",
    "name": "Improved Positive Spin",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Once per session, while no PC has had Duty trigger: as an action, Daunting ([DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY]) Charm check, 1 step easier per rank of Positive Spin. Pass: another PC you pick has their Duty count as triggered this session (mechanics only; the GM sets the story impact). Explain the event you staged to show off their work for the cause.",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 34
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Charm"
        ],
        "char": "",
        "diff": 4,
        "level": "Daunting",
        "opposed": false,
        "force": false,
        "perRank": "each",
        "rankOf": "Positive Spin"
      },
      "mentions": [
        "CHARM"
      ]
    }
  },
  {
    "key": "IMPROVEDPREC",
    "name": "Improved Precision Strike",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "Once per round, when your Brawl or Melee weapon inflicts a Critical Injury, suffer 2 strain: swap it for any Average-severity Critical Injury.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 31
      },
      {
        "book": "No Disintegrations",
        "page": 35
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "BRAWL",
        "MELEE"
      ]
    }
  },
  {
    "key": "IMPROVEDPRID",
    "name": "Improved Pride and Joy",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Aboard your Pride and Joy, recover 1 extra strain whenever you recover strain. On a strain recovery check, spend [ADVANTAGE] to let an ally aboard recover 1 strain.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 115
      }
    ]
  },
  {
    "key": "IMPROVEDQUIC",
    "name": "Improved Quick Draw",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Quick Draw works twice per round, not once.",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 33
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "IMPROVEDREAD",
    "name": "Improved Ready For Anything",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "On a Cool or Vigilance check for Initiative, spend [TRIUMPH] to add [SUCCESS] equal to your ranks in Ready for Anything.",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 35
      }
    ],
    "use": {
      "mentions": [
        "COOL",
        "VIGIL"
      ]
    }
  },
  {
    "key": "IMPROVEDREFL",
    "name": "Improved Reflect",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": true,
    "description": "When a Gunnery, Ranged (Heavy) or Ranged (Light) hit strikes you and you Reflect it, after the attack spend [DESPAIR] or [THREAT][THREAT][THREAT]: automatically hit one target in medium range for the same damage. The shot must be one you can send back (usually blaster or other energy fire; the GM rules on the rest). Not usable if the attack puts you down.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 150
      },
      {
        "book": "Rise of the Separatists",
        "page": 42
      }
    ]
  },
  {
    "key": "IMPROVEDRESE",
    "name": "Improved Researcher",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "After a passed Knowledge check to learn something, you and your allies add [ADVANTAGE] per rank of Researcher on checks that act on it, until your next turn ends.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 43
      },
      {
        "book": "Lead by Example",
        "page": 35
      },
      {
        "book": "Desperate Allies",
        "page": 34
      }
    ]
  },
  {
    "key": "IMPROVEDRESI",
    "name": "Improved Resist Questioning",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When an opposed social check targets an ally in short range, you can use Resist Questioning on that check. If it fails, you can spend [DESPAIR] to say the ally gave false or misleading answers that were believed.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 31
      }
    ]
  },
  {
    "key": "IMPROVEDSABE",
    "name": "Improved Saber Throw",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Saber Throw can target anything in long range. If you do, spend [FORCEPOINT][FORCEPOINT] for the weapon to return to your hand.",
    "sources": [
      {
        "book": "Endless Vigil",
        "page": 31
      }
    ]
  },
  {
    "key": "IMPROVEDSAVV",
    "name": "Improved Savvy Negotiator",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "During a debate or argument, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Negotiation check. Pass: bystanders, 1 per rank of Savvy Negotiator, see one opposing point you pick as spitefully unreasonable. The GM rules on what those listeners could believe and may offer a toned-down version (an Imperial officer will not oppose beating the Rebels, but might call the Death Star barbaric).",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 30
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Negotiation"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "NEG"
      ]
    }
  },
  {
    "key": "IMPROVEDSCAT",
    "name": "Improved Scathing Tirade",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Enemies hit by Scathing Tirade add [SETBACK] to all checks for rounds equal to your ranks in Coercion. Does not stack with itself.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 155
      },
      {
        "book": "Collapse of the Republic",
        "page": 43
      }
    ],
    "use": {
      "mentions": [
        "COERC"
      ]
    }
  },
  {
    "key": "IMPROVEDSCRA",
    "name": "Improved Scrap 'Em!",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Scrap 'Em! affects allies up to twice your ranks in Leadership, and they add [BOOST][BOOST] to combat checks, not [BOOST].",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 42
      }
    ],
    "use": {
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "IMPROVEDSECR",
    "name": "Improved Secrets of the Jedi",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Gain Discipline as a career skill. Also use Secrets of the Jedi when you install lightsaber mods.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 115
      }
    ],
    "use": {
      "mentions": [
        "DISC"
      ]
    }
  },
  {
    "key": "IMPROVEDSHOR",
    "name": "Improved Shortcut",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "In a chase or race, suffer 2 strain: add [SUCCESS] equal to your ranks in Shortcut.",
    "errata": "Activation per the errata.",
    "sources": [
      {
        "book": "No Disintegrations",
        "page": 36
      },
      {
        "book": "Endless Vigil",
        "page": 31
      },
      {
        "book": "Savage Spirits",
        "page": 31
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "IMPROVEDSIDE",
    "name": "Improved Side Step",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "After you Side Step, until your next turn starts, spend [THREAT][THREAT][THREAT] or [DESPAIR] from an attack on you: hit that attacker once with the Ranged (Light) or Ranged (Heavy) weapon you hold, for its base damage plus any talents or abilities that add to it. Not usable if the attack puts you down.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 43
      }
    ]
  },
  {
    "key": "IMPROVEDSPEA",
    "name": "Improved Speaks Binary",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "An NPC droid you direct to assist a check adds one more [BOOST] beyond the normal assist.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 43
      },
      {
        "book": "Special Modifications",
        "page": 35
      }
    ]
  },
  {
    "key": "IMPROVEDSPUR",
    "name": "Improved Spur",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": false,
    "description": "Suffer 1 strain to use Spur as a maneuver. Its check drops to Average ([DIFFICULTY][DIFFICULTY]).",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 33
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "IMPROVEDSTAN",
    "name": "Improved Stand Firm!",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Allies under Stand Firm! also gain strain threshold equal to your Presence. Does not stack with repeat uses.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 44
      }
    ]
  },
  {
    "key": "IMPROVEDSTIM",
    "name": "Improved Stim Application",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "When you use Stim Application, you can raise its Medicine check to Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]). If you do, the target suffers 1 strain, not 4.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 143
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Unlimited Power",
        "page": 33
      }
    ],
    "use": {
      "mentions": [
        "MED"
      ]
    }
  },
  {
    "key": "IMPROVEDSTRE",
    "name": "Improved Street Smarts",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Once per session, as an action: Formidable ([DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY]) Streetwise or Knowledge (Underworld) check, 1 step easier per rank of Street Smarts. Pass: the GM gives you one key clue to a mystery you are working on. It may be something you could not learn otherwise, need not solve it, and should clear a false lead or move things forward. Flavor it to the skill: street urchins for Streetwise, your own grasp of the criminal world for Underworld.",
    "sources": [
      {
        "book": "No Disintegrations",
        "page": 36
      },
      {
        "book": "Endless Vigil",
        "page": 31
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Streetwise",
          "Underworld"
        ],
        "char": "",
        "diff": 5,
        "level": "Formidable",
        "opposed": false,
        "force": false,
        "perRank": "each",
        "rankOf": "Street Smarts"
      },
      "mentions": [
        "SW",
        "UND"
      ]
    }
  },
  {
    "key": "IMPROVEDSTUN",
    "name": "Improved Stunning Blow",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "When you deal strain damage with a Brawl or Melee check, spend [TRIUMPH] to stagger the target 1 round per [TRIUMPH] spent.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 144
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      }
    ],
    "use": {
      "mentions": [
        "BRAWL",
        "MELEE"
      ]
    }
  },
  {
    "key": "IMPROVEDSUND",
    "name": "Improved Sunder",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Each [ADVANTAGE] spent on a weapon's Sunder damages the target item 2 steps, not 1.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 30
      }
    ]
  },
  {
    "key": "IMPROVEDTACT",
    "name": "Improved Tactical Advance",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "Pay for Tactical Advance with [ADVANTAGE][ADVANTAGE] from any check you make, or [THREAT][THREAT] from an attack on you, in place of strain.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 43
      }
    ]
  },
  {
    "key": "IMPROVEDTERR",
    "name": "Improved Terrify",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Terrify needs only an Average ([DIFFICULTY][DIFFICULTY]) check. Spend [TRIUMPH] from it to stagger one affected target through the end of next round.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      }
    ]
  },
  {
    "key": "IMPROVEDTIME",
    "name": "Improved Time to Go",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "When you use Time to Go, one ally engaged with you can also take a Move maneuver out of turn, as an incidental, to reach cover or get clear of a blast. They do it after learning the blast would hit them, before damage.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Dangerous Covenants",
        "page": 33
      }
    ]
  },
  {
    "key": "IMPROVEDTOUG",
    "name": "Improved Toughened",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Once per session: heal wounds equal to your ranks in Toughened.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 31
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "IMPROVEDUNRE",
    "name": "Improved Unrelenting Skeptic",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "When a Deception check against you fails, spend a Destiny Point to add [DESPAIR] to its results after the fact.",
    "sources": [
      {
        "book": "Far Horizons",
        "page": 33
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "IMPROVEDUTIL",
    "name": "Improved Utility Belt",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Once per session, Utility Belt can produce up to 5 identical items in place of one.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 43
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "IMPROVEDWISE",
    "name": "Improved Wise Warrior",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "When you use Wise Warrior, one ally in short range can roll their next combat check before your next turn ends with the characteristic you chose.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 30
      }
    ]
  },
  {
    "key": "IMPCONC",
    "name": "Improvised Concoction",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "Once per encounter (action): Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Knowledge (Xenology) check, plus [FORCE] up to your Force rating. Pass: brew 1 dose of a drug, poison or potion from what is at hand. Its rarity can be no more than your Intellect + [SUCCESS] + [FORCEPOINT] spent.",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 32
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Xenology"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": true
      },
      "mentions": [
        "XEN"
      ]
    }
  },
  {
    "key": "IMPDEF",
    "name": "Improvised Defenses",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "As an action: Average ([DIFFICULTY][DIFFICULTY]) Survival check to throw up small defenses from scrap. Pass: up to 4 characters get cover from it for the encounter. Spend [ADVANTAGE][ADVANTAGE] or [TRIUMPH] to raise its ranged defense to 2.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 30
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Survival"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "SURV"
      ]
    }
  },
  {
    "key": "IMPDET",
    "name": "Improvised Detonation",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Mechanics check to rig a bomb from what is at hand. Set it off any sensible way (timer, pressure plate, fuse). Damage and Blast rating both equal your ranks in Intellect + ranks in Mechanics + [SUCCESS] rolled. [TRIUMPH] adds 2 damage. [DESPAIR] blows it up in your face at once: full damage if the check passed, or just Intellect + Mechanics ranks if it failed.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 30
      },
      {
        "book": "Dangerous Covenants",
        "page": 32
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Mechanics"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "IMPDETIMP",
    "name": "Improvised Detonation (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Improvised Detonation needs only an Average ([DIFFICULTY][DIFFICULTY]) check. Its damage becomes your ranks in Intellect + twice your ranks in Mechanics + [SUCCESS] on the check, early blasts from [DESPAIR] included.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 30
      },
      {
        "book": "Dangerous Covenants",
        "page": 32
      }
    ],
    "use": {
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "IMPPOS",
    "name": "Improvised Position",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Mechanics check and 12 hours' work: build a secure position for your group and its vehicles (silhouettes totaling 4 or less). It gives cover, plus whatever else the GM allows. Spend [ADVANTAGE][ADVANTAGE] or [TRIUMPH] to raise its ranged defense to 2.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 31
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Mechanics"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "INKNOW",
    "name": "In The Know",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from checks to gather information from people or spread news. Minions who question you do not work out your allegiance unless you state or show it.",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 33
      }
    ]
  },
  {
    "key": "INKNOWIMP",
    "name": "In The Know (Improved)",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action: Deception check opposed by the Vigilance of an NPC you name (they need not be here), downgraded as many times as your ranks in In the Know. Pass: invent one simple false fact, such as a fake base location, a supposed traitor or a sham battle plan. The NPC already believes it and does not know it came from you. Explain how you leaked it to them.",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 33
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Deception"
        ],
        "char": "",
        "diff": 0,
        "level": "Opposed",
        "opposed": true,
        "force": false
      },
      "mentions": [
        "DECEP",
        "VIGIL"
      ]
    }
  },
  {
    "key": "INCITEDIST",
    "name": "Incite Distraction",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "In a crowd or busy place, as an action: Average ([DIFFICULTY][DIFFICULTY]) Deception check. Pass: for enemies, the area is difficult terrain until the encounter ends. Spend [TRIUMPH] to make it impassable to them.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 30
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Deception"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "DECEP"
      ]
    }
  },
  {
    "key": "INCITE",
    "name": "Incite Rebellion",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Coercion check. Pass: beings up to your ranks in Coercion turn on an authority that has power over them for the rest of the encounter, stirred by you or by grudges they already held.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 149
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Coercion"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "COERC"
      ]
    }
  },
  {
    "key": "INDIS",
    "name": "Indistinguishable",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Your look is so ordinary that checks to identify you are upgraded once per rank.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 149
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 145
      }
    ]
  },
  {
    "key": "INDISIMP",
    "name": "Indistinguishable (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Indistinguishable also covers allies in short range, up to your ranks in Deception in number.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 149
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 145
      }
    ],
    "use": {
      "mentions": [
        "DECEP"
      ]
    }
  },
  {
    "key": "INDWILL",
    "name": "Indomitable Will",
    "ranked": false,
    "activation": "Maneuver",
    "force": true,
    "description": "Once per encounter, as a maneuver, suffer 3 strain: commit [FORCE] up to your Force rating. While they stay committed, cut all damage you take by the number committed, and suffer 1 strain at the start of each of your turns.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 30
      }
    ],
    "use": {
      "limit": "encounter",
      "strain": {
        "fixed": 3
      }
    }
  },
  {
    "key": "INFORM",
    "name": "Informant",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: produce a contact who knows about a subject you choose. Explain how you know them and why they can help. They are reachable, but the GM sets their price.",
    "sources": [
      {
        "book": "No Disintegrations",
        "page": 34
      },
      {
        "book": "Desperate Allies",
        "page": 33
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "INGRAINEDLOY",
    "name": "Ingrained Loyalty",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": false,
    "description": "On a Leadership check that targets only clones: change one [CHALLENGE] to any face that is not blank.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 40
      }
    ],
    "use": {
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "INNERPEACE",
    "name": "Inner Peace",
    "ranked": true,
    "activation": "Incidental",
    "force": true,
    "description": "Once per encounter: flip [DARK] Destiny Points to [LIGHT], up to your ranks in Inner Peace. At session end, gain 1 less Conflict, plus 1 less per point flipped.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 31
      }
    ],
    "use": {
      "limit": "encounter"
    }
  },
  {
    "key": "INSIDEKNOW",
    "name": "Inside Knowledge",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, inside an enemy base or ship, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Skulduggery check. Pass: find a personal-scale weapon or device you hid there earlier (rarity up to your Cunning +2), or learn something useful: door codes, where the commander's office is, staff quirks, which cameras are down, hidden rooms and the like.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": "30-31"
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Skulduggery"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "SKUL"
      ]
    }
  },
  {
    "key": "INSIDEPERSON",
    "name": "Inside Person",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session, spend a Destiny Point: reveal you once worked undercover in a named enemy base or large vessel. For the rest of the session, checks by you and your allies tied to that place (attacking it, or talking to its staff) add [ADVANTAGE][ADVANTAGE].",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 31
      }
    ],
    "use": {
      "limit": "session",
      "destiny": 1
    }
  },
  {
    "key": "INSIGHT",
    "name": "Insight",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Gain Discipline and Perception as career skills.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 149
      }
    ],
    "use": {
      "mentions": [
        "DISC",
        "PERC"
      ]
    }
  },
  {
    "key": "INSPIRINGKIL",
    "name": "Inspiring Kill",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": true,
    "description": "Right after an attack that takes the target out or gives it a Critical Injury, spend a Destiny Point (maneuver): roll [FORCE] up to your Force rating. Each [FORCEPOINT] spent heals 2 strain on allies in medium range. You gain 1 Conflict at the start of each session while you own this talent.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 40
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "INSPIRINGLEA",
    "name": "Inspiring Leadership",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "As an action: Average ([DIFFICULTY][DIFFICULTY]) Leadership check. Pass: allies in short range, up to your Presence in number, add [SUCCESS] to their next check.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 113
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Leadership"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "INSPRHET",
    "name": "Inspiring Rhetoric",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "As an action: Average ([DIFFICULTY][DIFFICULTY]) Leadership check. Each [SUCCESS] lets one ally in close range recover 1 strain. Each [ADVANTAGE] gives one of those allies 1 more.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 149
      },
      {
        "book": "Collapse of the Republic",
        "page": 40
      },
      {
        "book": "Unlimited Power",
        "page": 32
      },
      {
        "book": "Dawn of Rebellion",
        "page": 113
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Leadership"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "INSPRHETIMP",
    "name": "Inspiring Rhetoric (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Allies helped by Inspiring Rhetoric add [BOOST] to all checks for rounds equal to your ranks in Leadership. Does not stack with itself.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 149
      },
      {
        "book": "Collapse of the Republic",
        "page": 40
      },
      {
        "book": "Unlimited Power",
        "page": 32
      },
      {
        "book": "Dawn of Rebellion",
        "page": 113
      }
    ],
    "use": {
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "INSPRHETSUP",
    "name": "Inspiring Rhetoric (Supreme)",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Suffer 1 strain to use Inspiring Rhetoric as a maneuver, not an action.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 149
      },
      {
        "book": "Collapse of the Republic",
        "page": 40
      },
      {
        "book": "Unlimited Power",
        "page": 32
      },
      {
        "book": "Dawn of Rebellion",
        "page": 113
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "INTENSFOC",
    "name": "Intense Focus",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "Maneuver before a check, plus 1 strain: upgrade that check once.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 150
      },
      {
        "book": "Disciples of Harmony",
        "page": 28
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "INTENSPRE",
    "name": "Intense Presence",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Spend a Destiny Point: recover strain equal to your Presence.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 150
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 145
      }
    ],
    "use": {
      "destiny": 1,
      "recover": {
        "stat": "Presence"
      }
    }
  },
  {
    "key": "INTERJECT",
    "name": "Interjection",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Out of turn, after someone else's social check: suffer 3 strain and roll Average ([DIFFICULTY][DIFFICULTY]) Vigilance. For each [SUCCESS] you roll, add [SUCCESS] or [FAILURE] to their check. For each [ADVANTAGE] you roll, add [ADVANTAGE] or [THREAT].",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 34
      }
    ],
    "use": {
      "strain": {
        "fixed": 3
      },
      "check": {
        "skills": [
          "Vigilance"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "VIGIL"
      ]
    }
  },
  {
    "key": "INTIM",
    "name": "Intimidating",
    "ranked": true,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Making a Coercion check: suffer strain up to your ranks in Intimidating and downgrade its difficulty once per strain. Targeted by one: suffer strain up to your ranks in Intimidating and upgrade its difficulty once per strain.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 150
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 145
      }
    ],
    "use": {
      "strain": {
        "max": {
          "ranksIn": "Intimidating"
        }
      },
      "mentions": [
        "COERC"
      ]
    }
  },
  {
    "key": "INTUITEVA",
    "name": "Intuitive Evasion",
    "ranked": true,
    "activation": "Maneuver",
    "force": true,
    "description": "Flying a vehicle no bigger than silhouette 5, maneuver plus 1 strain: commit [FORCE] up to your Force rating or your ranks in Intuitive Evasion, whichever is lower. Attacks on your vehicle are upgraded once per die. Suffer 1 strain at the start of each turn you keep them committed.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 145
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "INTUITIMP",
    "name": "Intuitive Improvements",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Repairing or crafting an item that is not a vehicle or starship: add [FORCE] up to your Force rating. Spend [FORCEPOINT][FORCEPOINT] to give it +1 hard point for good (up to +2 total). An item can only be improved this way once.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 145
      }
    ]
  },
  {
    "key": "INTUITNAV",
    "name": "Intuitive Navigation",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "On Astrogation and Knowledge (Outer Rim) checks, add [FORCE] up to your Force rating. Each [FORCEPOINT] spent adds your choice of [SUCCESS] or [ADVANTAGE].",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "ASTRO",
        "OUT"
      ]
    }
  },
  {
    "key": "INTUITSHOT",
    "name": "Intuitive Shot",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "On Ranged (Light) and Ranged (Heavy) attacks, add [FORCE] up to your Force rating. Each [FORCEPOINT] spent adds your choice of [SUCCESS] or [ADVANTAGE].",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 145
      }
    ],
    "use": {
      "mentions": [
        "RANGHVY",
        "RANGLT"
      ]
    }
  },
  {
    "key": "INTUITSTRIKE",
    "name": "Intuitive Strike",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "On attacks with vehicle weapons, add [FORCE] up to your Force rating. Spend [FORCEPOINT][FORCEPOINT] to add your choice of [SUCCESS] or [ADVANTAGE].",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 145
      }
    ]
  },
  {
    "key": "INVENT",
    "name": "Inventor",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "When building new items or modding attachments, per rank either add [BOOST] or remove [SETBACK].",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 150
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 146
      }
    ]
  },
  {
    "key": "INVIG",
    "name": "Invigorate",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": true,
    "description": "Once per encounter, out of turn, when an ally in short range makes a Brawn or Agility check: roll one [FORCE]. Each [LIGHT] adds [SUCCESS] to their check, but each [DARK] adds [THREAT].",
    "errata": "Activation per the errata.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 150
      }
    ],
    "use": {
      "limit": "encounter"
    }
  },
  {
    "key": "IRONBODY",
    "name": "Iron Body",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Coordination and Resilience checks. Your unarmed attacks get Crit rating -1 per rank (minimum 1).",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 31
      },
      {
        "book": "No Disintegrations",
        "page": 34
      }
    ],
    "use": {
      "mentions": [
        "COORD",
        "RESIL"
      ]
    }
  },
  {
    "key": "IRONSOUL",
    "name": "Iron Soul",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "While what you carry totals no more than 2 encumbrance (after reductions such as worn armor), heal all your strain at the end of each encounter. The GM may deny this if you just dropped your usual gear for the moment.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 28
      }
    ]
  },
  {
    "key": "ITSNOTTHATBAD",
    "name": "It's Not that Bad",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, just before an ally takes a Critical Injury: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Medicine check. Pass: they do not get the injury or any of its effects.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 150
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Medicine"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "MED"
      ]
    }
  },
  {
    "key": "JETPACKEXPER",
    "name": "Jetpack Expertise",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Spend [ADVANTAGE] from any of your checks to clear 1 system strain from the jetpack you wear, as often as you like.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 41
      }
    ]
  },
  {
    "key": "JUMP",
    "name": "Jump Up",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round on your turn: stand up from prone or seated as an incidental.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 138
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 150
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 146
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "JURY",
    "name": "Jury Rigged",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Per rank, pick one personal weapon or armor you own and give it one of: +1 weapon damage; the [ADVANTAGE] cost of its Crit or another single effect -1 (minimum 1); +1 melee or ranged defense for armor; or encumbrance -2 (minimum 1). Works only while you use it. If it is lost or destroyed, apply this to a new item.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 138
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 150
      },
      {
        "book": "Gadgets and Gear",
        "page": 6
      },
      {
        "book": "Rise of the Separatists",
        "page": 40
      }
    ]
  },
  {
    "key": "JUSTKID",
    "name": "Just Kidding!",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, when you or an ally in short range rolls [DESPAIR] on a social check, spend a Destiny Point: turn one [DESPAIR] into [FAILURE]. Say how you smooth over the gaffe.",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 33
      }
    ],
    "use": {
      "limit": "round",
      "destiny": 1
    }
  },
  {
    "key": "JUYOSAV",
    "name": "Juyo Savagery",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "When your Lightsaber attack inflicts a Critical Injury, +5 to the roll for each [DARK] Destiny Point in the pool. You gain 1 Conflict at the start of each session while you own this talent.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 31
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "KEENEYED",
    "name": "Keen Eyed",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Perception and Vigilance checks. Searching an area takes half the usual time (does not grow with ranks).",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 146
      }
    ],
    "use": {
      "mentions": [
        "PERC",
        "VIGIL"
      ]
    }
  },
  {
    "key": "KILL",
    "name": "Kill With Kindness",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Charm and Leadership checks.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 138
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 150
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 146
      }
    ],
    "use": {
      "mentions": [
        "CHARM",
        "LEAD"
      ]
    }
  },
  {
    "key": "KNOCK",
    "name": "Knockdown",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "After a melee hit, spend [TRIUMPH] to knock the target prone. Bigger targets cost one more [TRIUMPH] per silhouette above yours.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 138
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 150
      },
      {
        "book": "Collapse of the Republic",
        "page": 41
      }
    ]
  },
  {
    "key": "KNOWSOM",
    "name": "Know Somebody",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session, buying a legal item: lower its rarity by 1 per rank.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 138
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 150
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 146
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "KNOWTHEENEMY",
    "name": "Know the Enemy",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "You can roll Knowledge (Warfare) for Initiative.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 113
      }
    ],
    "use": {
      "mentions": [
        "WARF"
      ]
    }
  },
  {
    "key": "KNOWWEAK",
    "name": "Know Their Weakness",
    "ranked": true,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action, pick one target in short range: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Perception check. Pass: your social checks against them are downgraded once per rank.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 31
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Perception"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "PERC"
      ]
    }
  },
  {
    "key": "KNOWWEAKIMP",
    "name": "Know Their Weakness (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Know Their Weakness also covers enemies in short range, up to your Presence in number.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 31
      }
    ]
  },
  {
    "key": "KNOWALL",
    "name": "Know-It-All",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session, as if spending a Destiny Point: recall one key fact you learned before, exactly. If the player has forgotten the details, the GM fills them in (as long as the character really came across it).",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 34
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "KNOWPOW",
    "name": "Knowledge is Power",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per session, for one check: your Force rating counts as your ranks in Knowledge (Lore). (It is a Force talent, as the career trees show.)",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 146
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "LORE"
      ]
    }
  },
  {
    "key": "KNOWLEDGEISS",
    "name": "Knowledge Is Strength",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": true,
    "description": "Once per session, for one check: add your ranks in Knowledge (Warfare) to your Force rating. You gain 1 Conflict at the start of each session while you own this talent.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 41
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "WARF"
      ]
    }
  },
  {
    "key": "KNOWSPEC",
    "name": "Knowledge Specialization",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "When you buy this, pick one Knowledge skill. On checks with it, spend [TRIUMPH] to add [SUCCESS] equal to your ranks in Knowledge Specialization.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 138
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 150
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 146
      }
    ]
  },
  {
    "key": "KNOWHEAL",
    "name": "Knowledgeable Healing",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "After your Medicine check heals an ally, spend a Destiny Point: they heal extra wounds equal to your ranks in Knowledge (Xenology).",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 146
      }
    ],
    "use": {
      "destiny": 1,
      "mentions": [
        "MED",
        "XEN"
      ]
    }
  },
  {
    "key": "KNOWNPROGRAM",
    "name": "Known Programming",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Once per session, as an action: name a droid model you have met before and roll Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Vigilance. Pass: for the encounter, that model's minion and rival droids upgrade their checks against you once, and against 1 more ally per extra [SUCCESS].",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 41
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Vigilance"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      }
    }
  },
  {
    "key": "KNOWSCH",
    "name": "Known Schematic",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per session, as a maneuver: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Knowledge (Education) check. Pass: you know the layout of this building or capital ship: where its key systems and rooms are, where you are, and odd routes around obstacles. Extra [SUCCESS], [ADVANTAGE] or [TRIUMPH] can reveal more (GM's call).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 138
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 151
      },
      {
        "book": "Rise of the Separatists",
        "page": 40
      },
      {
        "book": "Dawn of Rebellion",
        "page": 114
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Education"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "EDU"
      ]
    }
  },
  {
    "key": "KNOWSTHEROPE",
    "name": "Knows the Ropes",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Bound in binders or other restraints, add [BOOST] equal to your ranks in Knowledge (Underworld) to escape. Spend [TRIUMPH] to free every other bound character in short range.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 114
      }
    ],
    "use": {
      "mentions": [
        "UND"
      ]
    }
  },
  {
    "key": "KOITURN",
    "name": "Koiogran Turn",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "Piloting a vehicle or starship at speed 4 or more, maneuver plus 2 strain: cancel every Gain the Advantage enemies hold on your craft.",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 32
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "LARGEPROJ",
    "name": "Larger Project",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Your Signature Vehicle can be 1 silhouette larger per rank.",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 34
      },
      {
        "book": "Stay on Target",
        "page": 32
      }
    ]
  },
  {
    "key": "LATTHINK",
    "name": "Lateral Thinking",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Once per encounter, when an enemy passes a check against you, spend a Destiny Point (free against droids): they must reroll it.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 40
      }
    ],
    "use": {
      "limit": "encounter",
      "destiny": 1
    }
  },
  {
    "key": "LEADFROMTHEB",
    "name": "Lead From The Back",
    "ranked": true,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "Once per round, when an enemy's combat check hits you, spend a Destiny Point: one allied NPC who answers to you in short range becomes the target instead. The GM may allow one farther away if they stand between you and the attacker.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 41
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "LEADFROMTHEF",
    "name": "Lead From The Front",
    "ranked": true,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "After you pass a check to lead, rally or inspire (Leadership or otherwise), spend a Destiny Point: each ally in short range upgrades their next combat check once.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 41
      }
    ],
    "use": {
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "LEARNOPP",
    "name": "Learning Opportunity",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, spend [ADVANTAGE][ADVANTAGE][ADVANTAGE] from a check you failed: upgrade your next check once.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 40
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "LETSRIDE",
    "name": "Let's Ride",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round on your turn: mount or dismount a beast or vehicle, or drop into a cockpit or gunnery station, as an incidental, not a maneuver.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 138
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 151
      },
      {
        "book": "Rise of the Separatists",
        "page": 40
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "LETHALBL",
    "name": "Lethal Blows",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "+10 per rank to Critical Injury rolls you inflict on opponents.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 138
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 151
      },
      {
        "book": "Collapse of the Republic",
        "page": 41
      },
      {
        "book": "Knights of Fate",
        "page": 31
      },
      {
        "book": "Savage Spirits",
        "page": 30
      }
    ]
  },
  {
    "key": "LEVER",
    "name": "Leverage",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Cool and Negotiation checks.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 40
      }
    ],
    "use": {
      "mentions": [
        "COOL",
        "NEG"
      ]
    }
  },
  {
    "key": "LOOM",
    "name": "Loom",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When an engaged ally passes a Charm, Deception or Negotiation check, add [ADVANTAGE] to it equal to your ranks in Coercion.",
    "sources": [
      {
        "book": "Dangerous Covenants",
        "page": 32
      }
    ],
    "use": {
      "mentions": [
        "CHARM",
        "COERC",
        "DECEP",
        "NEG"
      ]
    }
  },
  {
    "key": "LOSETHEM",
    "name": "Lose Them",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "When followed or chased, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Stealth check. Pass: checks to follow you add [SETBACK][SETBACK] for the encounter. Spend [TRIUMPH] to shake them off entirely.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 31
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Stealth"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "STEAL"
      ]
    }
  },
  {
    "key": "MACHMEND",
    "name": "Machine Mender",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "When you heal someone with Mechanics (usually a droid), they heal 1 extra wound per rank.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 31
      },
      {
        "book": "Special Modifications",
        "page": 34
      }
    ],
    "use": {
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "MADEYOUTALK",
    "name": "Made You Talk",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action: opposed social check against a captured enemy in short range, adding [BOOST] per 2 strain they have suffered this encounter. Pass against a minion: PCs add [BOOST] to Initiative next time they fight its group. Against a rival: PCs add [BOOST] to all checks against that rival and its group in the next encounter. Against a nemesis: next session each PC gets one personal [LIGHT] Destiny Point, discarded once spent rather than flipped.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 31
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "MAKFIN",
    "name": "Makashi Finish",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "As an action: attack an engaged target with Lightsaber (Presence), adding [FORCE] up to your Force rating. Each [FORCEPOINT] spent adds +10 to a Critical Injury roll this attack causes.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 146
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "MAKFLOUR",
    "name": "Makashi Flourish",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "Once per encounter, as an action: Average ([DIFFICULTY][DIFFICULTY]) Lightsaber (Presence) check. Pass: one engaged foe takes 1 strain per [SUCCESS] (soak does not apply), and you recover that much strain. Spend [ADVANTAGE][ADVANTAGE][ADVANTAGE] or [TRIUMPH] to stagger them until their next turn ends.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 146
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Lightsaber"
        ],
        "char": "Presence",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "MAKTECH",
    "name": "Makashi Technique",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Roll Lightsaber checks with Presence in place of Brawn.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 146
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "MARKDEATH",
    "name": "Marked for Death",
    "ranked": false,
    "activation": "Maneuver",
    "force": true,
    "description": "As a maneuver, pick one target and commit [FORCE]: add [ADVANTAGE][ADVANTAGE] to combat checks against it while the die stays committed. You cannot mark again until you uncommit, the target goes down, or the session ends. Advantage gained this way cannot recover strain.",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 30
      }
    ]
  },
  {
    "key": "MARTIALGRACE",
    "name": "Martial Grace",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, suffer 2 strain: one hit of a passed Brawl attack deals extra damage equal to your ranks in Coordination.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 31
      },
      {
        "book": "No Disintegrations",
        "page": 35
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "BRAWL",
        "COORD"
      ]
    }
  },
  {
    "key": "MASTART",
    "name": "Master Artisan",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, suffer 2 strain: your next Mechanics check, or next check to craft or modify an item, is 1 step easier (Easy at best).",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 146
      },
      {
        "book": "Fully Operational",
        "page": 31
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "MASTDEMO",
    "name": "Master Demolitionist",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Resolving an attack with a personal explosive or ordnance, spend [ADVANTAGE] or [TRIUMPH]: its Blast hits everyone in short range, not just engaged. If it already reaches short range, it now reaches medium.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 31
      }
    ]
  },
  {
    "key": "MASDOC",
    "name": "Master Doctor",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, suffer 2 strain: your next Medicine check is 1 step easier (Easy at best).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 138
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 151
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "MED"
      ]
    }
  },
  {
    "key": "MASDRIV",
    "name": "Master Driver",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, driving with Piloting (Planetary), suffer 2 strain: take any action as a maneuver.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 151
      },
      {
        "book": "Enter the Unknown",
        "page": 30
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "PILOTPL"
      ]
    }
  },
  {
    "key": "MASGREN",
    "name": "Master Grenadier",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Blast costs 1 fewer [ADVANTAGE] to trigger on any weapon you use (minimum 1), on a miss too.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 151
      },
      {
        "book": "Dangerous Covenants",
        "page": 32
      }
    ]
  },
  {
    "key": "MASINST",
    "name": "Master Instructor",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Once per round, out of turn, suffer 2 strain: an ally in short range uses your Discipline ranks for their next Discipline check.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 29
      },
      {
        "book": "Lead by Example",
        "page": 34
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "DISC"
      ]
    }
  },
  {
    "key": "MASLEAD",
    "name": "Master Leader",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, suffer 2 strain: your next Leadership check is 1 step easier (Easy at best).",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 151
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "MASMERC",
    "name": "Master Merchant",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Before a check to buy or sell (or to take on or pay off Obligation), suffer 2 strain. Pass: sell for 25% over base cost, buy for 25% under, pay off 1 more Obligation, or take on 1 less.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 138
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 151
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "MASSHAD",
    "name": "Master of Shadows",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, suffer 2 strain: your next Skulduggery or Stealth check is 1 step easier (Easy at best).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 138
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 151
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 146
      },
      {
        "book": "Dawn of Rebellion",
        "page": 114
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "SKUL",
        "STEAL"
      ]
    }
  },
  {
    "key": "MASTEROFTHEO",
    "name": "Master Of The Order",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": true,
    "description": "You can spend up to 2 Destiny Points in a single action.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 41
      }
    ],
    "use": {
      "destiny": 2
    }
  },
  {
    "key": "MASPIL",
    "name": "Master Pilot",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, flying a starship with Piloting (Space), suffer 2 strain: take any action as a maneuver.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 138
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 151
      },
      {
        "book": "Rise of the Separatists",
        "page": 40
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "MASSLIC",
    "name": "Master Slicer",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, suffer 2 strain: your next Computers or other slicing check is 1 step easier (Easy at best).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 151
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "COMP"
      ]
    }
  },
  {
    "key": "MASSTAR",
    "name": "Master Starhopper",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, suffer 2 strain: your next Astrogation check is 1 step easier (Easy at best).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 151
      },
      {
        "book": "Savage Spirits",
        "page": 31
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "ASTRO"
      ]
    }
  },
  {
    "key": "MASSTRAT",
    "name": "Master Strategist",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Once per mass combat phase, out of turn, suffer 2 strain: the next Mass Combat check is 1 step easier.",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 34
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "MEDTRANCE",
    "name": "Meditative Trance",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Suffocating costs you 1 strain a round, not 3. Vacuum costs 1 wound a round, not 3.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 29
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "MENACE",
    "name": "Menace",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per round on your turn, spend a maneuver: a fearsome bonded animal (Animal Bond) of silhouette 2 or more, within short range of an enemy, uses Menace on it. That enemy adds [SETBACK] to its next attack on you this encounter. Enemies immune to fear are immune to this, and the GM decides if the beast can cow that foe.",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 31
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "MENTBOND",
    "name": "Mental Bond",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "As an action, commit [FORCE]: while it stays committed, talk mind to mind with your bonded animal, see and hear what it does, and direct it in structured encounters out to extreme range.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 147
      }
    ]
  },
  {
    "key": "MENTFOR",
    "name": "Mental Fortress",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Spend a Destiny Point: until the encounter ends, your ongoing Critical Injuries do not affect Intellect or Cunning checks. You still have the injuries.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 151
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 147
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "MENTTOOLS",
    "name": "Mental Tools",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Your Mechanics checks always count as having the right tools.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 147
      }
    ],
    "use": {
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "MINDBLEED",
    "name": "Mind Bleed",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": true,
    "description": "Out of turn, after an attack on you resolves, while what you carry totals no more than 2 encumbrance (after reductions such as worn armor): suffer strain equal to the wounds it dealt you, and the attacker takes that many wounds. You gain 1 Conflict at the start of each session while you own this talent.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 29
      }
    ],
    "use": {
      "strain": {
        "max": null
      }
    }
  },
  {
    "key": "MINDMAT",
    "name": "Mind Over Matter",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Spend a Destiny Point: recover strain equal to your Willpower.",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 33
      },
      {
        "book": "No Disintegrations",
        "page": 35
      },
      {
        "book": "Savage Spirits",
        "page": 31
      }
    ],
    "use": {
      "destiny": 1,
      "recover": {
        "stat": "Willpower"
      }
    }
  },
  {
    "key": "MISSCRIT",
    "name": "Mission Critical",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session, once you have rolled a Piloting check (Planetary or Space) but before resolving it: spend a Destiny Point for [SUCCESS] and/or [ADVANTAGE], in any mix, totaling your ranks in that skill.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 40
      }
    ],
    "use": {
      "limit": "session",
      "destiny": 1,
      "mentions": [
        "PILOTPL",
        "PILOTSP"
      ]
    }
  },
  {
    "key": "MOMENTUM",
    "name": "Momentum",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Melee attacks deal extra damage equal to the range bands you moved this round.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 41
      }
    ]
  },
  {
    "key": "MOREMACH",
    "name": "More Machine Than Man",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "+1 cybernetics cap per rank.",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 34
      }
    ]
  },
  {
    "key": "MOSTIMPRESSI",
    "name": "Most Impressive",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Spend [TRIUMPH] from any check: allies in short range, up to your Presence in number, add [ADVANTAGE] to their next check.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 114
      }
    ]
  },
  {
    "key": "MOVTARGET",
    "name": "Moving Target",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Once you have acted this round, +1 ranged defense per rank.",
    "sources": [
      {
        "book": "Forged in Battle",
        "page": 35
      }
    ]
  },
  {
    "key": "MULTOPP",
    "name": "Multiple Opponents",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Add [BOOST] to Brawl, Lightsaber and Melee attacks while engaged with more than one opponent, a single minion group included.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 147
      },
      {
        "book": "Collapse of the Republic",
        "page": 41
      }
    ],
    "use": {
      "mentions": [
        "BRAWL",
        "LTSABER",
        "MELEE"
      ]
    }
  },
  {
    "key": "MUSEUMWORTHY",
    "name": "Museum Worthy",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Knowledge (Education) check about one relic, ruin or bit of galactic history (GM approves). Pass: the more [SUCCESS], the more you know about it.",
    "sources": [
      {
        "book": "Enter the Unknown",
        "page": 30
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Education"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "EDU"
      ]
    }
  },
  {
    "key": "NATATHL",
    "name": "Natural Athlete",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Coordination or Athletics check.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 31
      },
      {
        "book": "Far Horizons",
        "page": 33
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "ATHL",
        "COORD"
      ]
    }
  },
  {
    "key": "NATBLADE",
    "name": "Natural Blademaster",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Melee or Lightsaber check.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 147
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "LTSABER",
        "MELEE"
      ]
    }
  },
  {
    "key": "NATBRAW",
    "name": "Natural Brawler",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Melee or Brawl check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "BRAWL",
        "MELEE"
      ]
    }
  },
  {
    "key": "NATURALCHAMP",
    "name": "Natural Champion",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Once per session: reroll one Lightsaber or Leadership check.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 41
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "LEAD",
        "LTSABER"
      ]
    }
  },
  {
    "key": "NATCHARM",
    "name": "Natural Charmer",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Charm or Deception check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 147
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "CHARM",
        "DECEP"
      ]
    }
  },
  {
    "key": "NATURALCOMMA",
    "name": "Natural Commando",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Once per session: reroll one Stealth or Ranged (Light) check.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 42
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "RANGLT",
        "STEAL"
      ]
    }
  },
  {
    "key": "NATDOC",
    "name": "Natural Doctor",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Medicine check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 148
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "MED"
      ]
    }
  },
  {
    "key": "NATDRIV",
    "name": "Natural Driver",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Gunnery or Piloting (Planetary) check.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      },
      {
        "book": "Enter the Unknown",
        "page": 30
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "GUNN",
        "PILOTPL"
      ]
    }
  },
  {
    "key": "NATENF",
    "name": "Natural Enforcer",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Streetwise or Coercion check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "COERC",
        "SW"
      ]
    }
  },
  {
    "key": "NATHUN",
    "name": "Natural Hunter",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Vigilance or Perception check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 148
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "PERC",
        "VIGIL"
      ]
    }
  },
  {
    "key": "NATINST",
    "name": "Natural Instructor",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Leadership or Discipline check.",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 34
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "DISC",
        "LEAD"
      ]
    }
  },
  {
    "key": "NATLEAD",
    "name": "Natural Leader",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Leadership or Cool check.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 148
      },
      {
        "book": "Rise of the Separatists",
        "page": 40
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "COOL",
        "LEAD"
      ]
    }
  },
  {
    "key": "NATMAR",
    "name": "Natural Marksman",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Ranged (Heavy) or Ranged (Light) check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      },
      {
        "book": "Gadgets and Gear",
        "page": 6
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "RANGHVY",
        "RANGLT"
      ]
    }
  },
  {
    "key": "NATMERCH",
    "name": "Natural Merchant",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Negotiation or Streetwise check.",
    "sources": [
      {
        "book": "Far Horizons",
        "page": 33
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "NEG",
        "SW"
      ]
    }
  },
  {
    "key": "NATMYSTIC",
    "name": "Natural Mystic",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per session: reroll one Force power check.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 148
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "NATNEG",
    "name": "Natural Negotiator",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Negotiation or Cool check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 148
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "COOL",
        "NEG"
      ]
    }
  },
  {
    "key": "NATOP",
    "name": "Natural Operator",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Piloting (Space) or Piloting (Planetary) check.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 40
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "PILOTPL",
        "PILOTSP"
      ]
    }
  },
  {
    "key": "NATOUT",
    "name": "Natural Outdoorsman",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Survival or Resilience check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 148
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "RESIL",
        "SURV"
      ]
    }
  },
  {
    "key": "NATPIL",
    "name": "Natural Pilot",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Gunnery or Piloting (Space) check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "GUNN",
        "PILOTSP"
      ]
    }
  },
  {
    "key": "NATPRO",
    "name": "Natural Programmer",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Astrogation or Computers check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "ASTRO",
        "COMP"
      ]
    }
  },
  {
    "key": "NATROG",
    "name": "Natural Rogue",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Stealth or Skulduggery check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      },
      {
        "book": "Dawn of Rebellion",
        "page": 114
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "SKUL",
        "STEAL"
      ]
    }
  },
  {
    "key": "NATSCH",
    "name": "Natural Scholar",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one check with any Knowledge skill.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      },
      {
        "book": "Dawn of Rebellion",
        "page": 114
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "NATTIN",
    "name": "Natural Tinkerer",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Mechanics check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 139
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 148
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "NATTROOP",
    "name": "Natural Trooper",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: reroll one Ranged (Heavy) or Gunnery check.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 40
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "GUNN",
        "RANGHVY"
      ]
    }
  },
  {
    "key": "NIMTECH",
    "name": "Niman Technique",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Roll Lightsaber checks with Willpower in place of Brawn.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 148
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "NOESC",
    "name": "No Escape",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Spend [ADVANTAGE][ADVANTAGE] from a Coercion check: one enemy in short range loses its free maneuver next turn. When a foe in short range rolls a fear check, spend [THREAT][THREAT] from it for the same effect on that foe.",
    "sources": [
      {
        "book": "Keeping the Peace",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "COERC"
      ]
    }
  },
  {
    "key": "NOBFOOL",
    "name": "Nobody's Fool",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Charm, Coercion and Deception checks against you are upgraded once per rank.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": "139-141"
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 153
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 148
      }
    ]
  },
  {
    "key": "NOTTODAY",
    "name": "Not Today",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session, when your Signature Vehicle would be destroyed: it survives, for one Destiny Point. If a Critical Hit would destroy it, you still take the Critical Hit but ignore its effect. For anything else, player and GM decide how it pulls through.",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 33
      }
    ],
    "use": {
      "limit": "session",
      "destiny": 1
    }
  },
  {
    "key": "NOWMAST",
    "name": "Now the Master",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per session: pick anyone in this encounter and a single Force power or talent they have. Until the encounter ends you have it too, with their number of ranks, or their upgrades for a power.",
    "errata": "Counts as a Force talent, per the errata.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 29
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "NOWYOUSEE",
    "name": "Now You See Me",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "Once per session, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Deception check. Pass: NPCs in medium range, up to your Cunning in number, forget everything they did with you in the past half hour. Several [THREAT] or [DESPAIR] may leave them with side effects (GM's call): bad dreams, confusion, or a nagging sense they forgot something.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": "148-149"
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Deception"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "DECEP"
      ]
    }
  },
  {
    "key": "OFFDRIVE",
    "name": "Offensive Driving",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "As a maneuver: give your vehicle system strain up to its highest defense, and pick a vehicle in close range. That vehicle's pilot has their next Piloting check this encounter upgraded once per strain you took.",
    "sources": [
      {
        "book": "No Disintegrations",
        "page": 35
      }
    ],
    "use": {
      "mentions": [
        "PILOTPL",
        "PILOTSP"
      ]
    }
  },
  {
    "key": "ONORDER",
    "name": "On My Order",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "As an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Leadership check. Pass: pick crew aboard your ship up to your Presence in number. Their next Gunnery check is upgraded once, +1 per 2 extra [SUCCESS].",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 40
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Leadership"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "GUNN",
        "LEAD"
      ]
    }
  },
  {
    "key": "ONCELEARN",
    "name": "Once A Learner",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "As an action, suffer 4 strain: one ally in short range adds your current Force rating to theirs until your next turn ends. You cannot make Force power checks until your next turn is over.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 29
      }
    ],
    "use": {
      "strain": {
        "fixed": 4
      }
    }
  },
  {
    "key": "ONETRASH",
    "name": "One Person's Trash",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "As an action, searching a battlefield, wreck, junkyard or other salvage site: Perception check for a specific item, difficulty equal to half its rarity, rounded down. Pass: you find it free, but it needs moderate repairs.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 40
      }
    ],
    "use": {
      "mentions": [
        "PERC"
      ]
    }
  },
  {
    "key": "ONENAT",
    "name": "One with Nature",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "In the wilderness, recover strain after an encounter with a Simple Survival check in place of Discipline or Cool.",
    "sources": [
      {
        "book": "Forged in Battle",
        "page": 35
      },
      {
        "book": "Savage Spirits",
        "page": 31
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Survival"
        ],
        "char": "",
        "diff": 0,
        "level": "Simple",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "COOL",
        "DISC",
        "SURV"
      ]
    }
  },
  {
    "key": "ONEUNI",
    "name": "One With The Universe",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "Once per session, after a few minutes of meditation, as an action: Average ([DIFFICULTY][DIFFICULTY]) Astrogation check. Pass: in the next encounter, add [LIGHT] to all your Force power checks. If the pass came with [THREAT], add [DARK] instead.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Astrogation"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "ASTRO"
      ]
    }
  },
  {
    "key": "ORDSAT",
    "name": "Ordnance Saturation",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you trigger Blast on a planetary-scale weapon, or an ally does while under your Fire When Ready or On My Order, every vehicle in close range of the target takes damage equal to the Blast rating (+1 per extra [SUCCESS], as normal).",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 41
      }
    ]
  },
  {
    "key": "OUTDOOR",
    "name": "Outdoorsman",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from checks to cross terrain or deal with terrain and the elements. Overland travel takes half as long (does not grow with ranks).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      }
    ]
  },
  {
    "key": "OUTMAN",
    "name": "Outmaneuver",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "As an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Knowledge (Warfare) check. Pass: pick 1 enemy vehicle in the encounter per [SUCCESS]. Until your next turn ends, they need one extra maneuver to move or change range relative to your ship or your allies.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 42
      },
      {
        "book": "Rise of the Separatists",
        "page": 41
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Warfare"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "WARF"
      ]
    }
  },
  {
    "key": "OVERBAL",
    "name": "Overbalance",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "After an engaged enemy's combat check resolves, spend [DESPAIR] or [THREAT][THREAT][THREAT] from it: stagger them until their next turn ends.",
    "sources": [
      {
        "book": "No Disintegrations",
        "page": 35
      },
      {
        "book": "Keeping the Peace",
        "page": 31
      }
    ]
  },
  {
    "key": "OVERCHARGE",
    "name": "Overcharge",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per encounter, as an action: pick a cybernetic of yours that gives +1 to a characteristic, a skill rank or a ranked talent rank, and roll Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Mechanics. Pass: until the encounter ends, it gives +1 more to each of those (characteristics max 7, skills max 5). The GM can spend [DESPAIR] to burn it out once the encounter is over; then it does nothing until you spend a few hours on an Average ([DIFFICULTY][DIFFICULTY]) Mechanics check to fix it.",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 35
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Mechanics"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "OVERCHARGEIMP",
    "name": "Overcharge (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Once per round, when you Overcharge, spend [ADVANTAGE][ADVANTAGE] or [TRIUMPH] from its Mechanics check to take one more action right away.",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 35
      }
    ],
    "use": {
      "limit": "round",
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "OVERAMMO",
    "name": "Overstocked Ammo",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Weapons on your Signature Vehicle get +1 Limited Ammo per rank.",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 33
      }
    ]
  },
  {
    "key": "OVERDEF",
    "name": "Overwhelm Defenses",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "After a missed attack with a vehicle or starship weapon, spend up to 2 [ADVANTAGE] per rank: the targeted defense zone loses 1 defense per [ADVANTAGE][ADVANTAGE] spent, until the encounter ends.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "No Disintegrations",
        "page": 35
      }
    ]
  },
  {
    "key": "OVEREM",
    "name": "Overwhelm Emotions",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "On Charm, Coercion and Deception checks, add [FORCE] equal to your Force rating. Each [LIGHT] adds [SUCCESS] to Charm; each [DARK] adds [SUCCESS] to Coercion or Deception. But every 2 [LIGHT] add [FAILURE] to Coercion or Deception, and every 2 [DARK] add [FAILURE] to Charm. No effect on targets immune to Force powers.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      }
    ],
    "use": {
      "mentions": [
        "CHARM",
        "COERC",
        "DECEP"
      ]
    }
  },
  {
    "key": "OVERWAURA",
    "name": "Overwhelming Aura",
    "ranked": true,
    "activation": "Maneuver",
    "force": true,
    "description": "Maneuver, plus 1 strain: commit [FORCE] up to your Force rating or your ranks in Overwhelming Aura, whichever is lower. Your social checks add 1 [ADVANTAGE] per die committed, and opponents in short range add 1 [THREAT] per die to theirs.",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 33
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "OVERWAURAIMP",
    "name": "Overwhelming Aura (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "While Overwhelming Aura is up, those it affects add [FAILURE] to fear checks you cause and [SUCCESS] to fear checks you do not. You gain 1 Conflict at the start of each session while you own this talent.",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 33
      }
    ]
  },
  {
    "key": "PARRY",
    "name": "Parry",
    "ranked": true,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "While you hold a Melee or Lightsaber weapon, when a Brawl, Lightsaber or Melee attack hits you, after damage is worked out but before soak: suffer 3 strain to cut that hit's damage by 2 + your ranks in Parry. Once per hit.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      },
      {
        "book": "Gadgets and Gear",
        "page": 6
      },
      {
        "book": "Collapse of the Republic",
        "page": 42
      },
      {
        "book": "Rise of the Separatists",
        "page": 41
      },
      {
        "book": "Dawn of Rebellion",
        "page": 114
      },
      {
        "book": "No Disintegrations",
        "page": 35
      }
    ],
    "use": {
      "strain": {
        "fixed": 3
      }
    }
  },
  {
    "key": "PARRYIMP",
    "name": "Parry (Improved)",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "When you Parry a Brawl, Lightsaber or Melee hit, after the attack spend [DESPAIR] or [THREAT][THREAT][THREAT]: the attacker takes one automatic hit from your Brawl, Lightsaber or Melee weapon, for its base damage plus any talents or abilities that add to it. Not usable if the attack puts you down.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      },
      {
        "book": "Gadgets and Gear",
        "page": 6
      },
      {
        "book": "Collapse of the Republic",
        "page": 42
      },
      {
        "book": "Rise of the Separatists",
        "page": 41
      },
      {
        "book": "Dawn of Rebellion",
        "page": 114
      },
      {
        "book": "No Disintegrations",
        "page": 35
      }
    ]
  },
  {
    "key": "PARRYSUP",
    "name": "Parry (Supreme)",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "If you made no combat check on your last turn, Parry costs 1 strain, not 3.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      },
      {
        "book": "Gadgets and Gear",
        "page": 6
      },
      {
        "book": "Collapse of the Republic",
        "page": 42
      },
      {
        "book": "Rise of the Separatists",
        "page": 41
      },
      {
        "book": "Dawn of Rebellion",
        "page": 114
      },
      {
        "book": "No Disintegrations",
        "page": 35
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "PERSISTENTTA",
    "name": "Persistent Targeting",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Once you have hit a target with a combat check, add [BOOST] to your combat checks against it for the rest of the encounter.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 114
      }
    ]
  },
  {
    "key": "PHYSTRAIN",
    "name": "Physical Training",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Add [BOOST] per rank to Athletics and Resilience checks.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "Collapse of the Republic",
        "page": 42
      },
      {
        "book": "Rise of the Separatists",
        "page": 41
      },
      {
        "book": "Disciples of Harmony",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "ATHL",
        "RESIL"
      ]
    }
  },
  {
    "key": "PHYSICIAN",
    "name": "Physician",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "When you heal someone's wounds with Medicine, they also recover 1 strain per rank.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      }
    ],
    "use": {
      "mentions": [
        "MED"
      ]
    }
  },
  {
    "key": "PILOTTRAIN",
    "name": "Pilot Training",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Gain Piloting (Space) and Piloting (Planetary) as career skills.",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 31
      }
    ],
    "use": {
      "mentions": [
        "PILOTPL",
        "PILOTSP"
      ]
    }
  },
  {
    "key": "PIN",
    "name": "Pin",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "As an action: Athletics check opposed by an engaged opponent. Pass: they are immobilized until your next turn ends. Each [TRIUMPH] you spend adds 1 round.",
    "sources": [
      {
        "book": "Enter the Unknown",
        "page": 30
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Athletics"
        ],
        "char": "",
        "diff": 0,
        "level": "Opposed",
        "opposed": true,
        "force": false
      },
      "mentions": [
        "ATHL"
      ]
    }
  },
  {
    "key": "PLANMAP",
    "name": "Planet Mapper",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Streetwise or Survival checks to find your way on a planet. Those checks take half as long (does not grow with ranks).",
    "sources": [
      {
        "book": "Gadgets and Gear",
        "page": 6
      },
      {
        "book": "No Disintegrations",
        "page": 35
      },
      {
        "book": "Savage Spirits",
        "page": 31
      }
    ],
    "use": {
      "mentions": [
        "SW",
        "SURV"
      ]
    }
  },
  {
    "key": "PLAUSDEN",
    "name": "Plausible Deniability",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Coercion and Deception checks.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      }
    ],
    "use": {
      "mentions": [
        "COERC",
        "DECEP"
      ]
    }
  },
  {
    "key": "PLAUSDENIMP",
    "name": "Plausible Deniability (Improved)",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "As an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Coercion check. Pass: bystanders with no part in events, 1 per rank of Plausible Deniability, leave without asking questions. If asked later, they saw nothing, or forgot anything that mattered.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Coercion"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "COERC"
      ]
    }
  },
  {
    "key": "POINTBL",
    "name": "Point Blank",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "At short range or engaged, your Ranged (Light) and Ranged (Heavy) attacks deal +1 damage per rank to one hit.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "Gadgets and Gear",
        "page": 6
      },
      {
        "book": "Collapse of the Republic",
        "page": 42
      }
    ],
    "use": {
      "mentions": [
        "RANGHVY",
        "RANGLT"
      ]
    }
  },
  {
    "key": "POSSPIN",
    "name": "Positive Spin",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Whenever any character's Duty goes up, it goes up 1 more per rank.",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 35
      },
      {
        "book": "Desperate Allies",
        "page": 34
      }
    ]
  },
  {
    "key": "POSSPINIMP",
    "name": "Positive Spin (Improved)",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, while no PC has had Duty trigger: as an action, Daunting ([DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY]) Charm check, 1 step easier per rank of Positive Spin. Pass: another PC you pick has their Duty count as triggered this session (mechanics only; the GM sets the story impact). Explain the event you staged to show off their work for the cause.",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 35
      },
      {
        "book": "Desperate Allies",
        "page": 34
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Charm"
        ],
        "char": "",
        "diff": 4,
        "level": "Daunting",
        "opposed": false,
        "force": false,
        "perRank": "each",
        "rankOf": "Positive Spin"
      },
      "mentions": [
        "CHARM"
      ]
    }
  },
  {
    "key": "POWPAIN",
    "name": "Power From Pain",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per session, spend a Destiny Point: +1 Force rating per Critical Injury you have, until the encounter ends. You gain 1 Conflict at the start of each session while you own this talent.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 31
      }
    ],
    "use": {
      "limit": "session",
      "destiny": 1
    }
  },
  {
    "key": "POWDARK",
    "name": "Power of Darkness",
    "ranked": false,
    "activation": "Maneuver",
    "force": true,
    "description": "Once per session, as a maneuver: until the encounter ends, +1 wound threshold and +1 strain threshold per [DARK] Destiny Point in the pool. You gain 1 Conflict at the start of each session while you own this talent.",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 33
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "POWERFULALLY",
    "name": "Powerful Ally",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": true,
    "description": "Spend a Destiny Point: use the basic form of a Force power you have not bought, or add one control upgrade you have not bought to a power you have.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 42
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "PWRBLST",
    "name": "Powerful Blast",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "+1 Blast damage per rank with grenades, explosives and explosive weapons.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "Dawn of Rebellion",
        "page": 114
      },
      {
        "book": "Dangerous Covenants",
        "page": 32
      }
    ]
  },
  {
    "key": "PRACTICEDSTR",
    "name": "Practiced Strategist",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Once per session, in combat or mass combat, as an action: Knowledge (Warfare) check opposed by the enemy leader's Knowledge (Warfare). Pass: reveal an edge your planning set up, such as reinforcements arriving on time, sabotaged enemy gear or a spy in their ranks. The GM has the final word, but it should be a big help.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 42
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Warfare"
        ],
        "char": "",
        "diff": 0,
        "level": "Opposed",
        "opposed": true,
        "force": false
      },
      "mentions": [
        "WARF"
      ]
    }
  },
  {
    "key": "PREEMPTIVEAV",
    "name": "Pre-emptive Avoidance",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": true,
    "description": "Right after an opponent engages you, spend a Destiny Point: disengage from them out of turn.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "PRECAIM",
    "name": "Precise Aim",
    "ranked": true,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per round on your turn, as a maneuver before an attack: suffer strain up to your ranks in Precise Aim. For that attack, the target's melee and ranged defense drop by 1 per strain.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Gadgets and Gear",
        "page": 6
      },
      {
        "book": "Savage Spirits",
        "page": 31
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "max": {
          "ranksIn": "Precise Aim"
        }
      }
    }
  },
  {
    "key": "PRECSTR",
    "name": "Precision Strike",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "When your Brawl, Lightsaber or Melee weapon inflicts a Critical Injury, suffer 1 strain: swap it for any Easy-severity Critical Injury. You can always take down a minion or rival without killing them, however hard the situation makes it.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 31
      },
      {
        "book": "Dawn of Rebellion",
        "page": 114
      },
      {
        "book": "No Disintegrations",
        "page": 35
      },
      {
        "book": "Keeping the Peace",
        "page": 31
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      },
      "mentions": [
        "BRAWL",
        "LTSABER",
        "MELEE"
      ]
    }
  },
  {
    "key": "PRECSTRIMP",
    "name": "Precision Strike (Improved)",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Once per round, when your Brawl or Melee weapon inflicts a Critical Injury, suffer 2 strain: swap it for any Average-severity Critical Injury.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 31
      },
      {
        "book": "Dawn of Rebellion",
        "page": 114
      },
      {
        "book": "No Disintegrations",
        "page": 35
      },
      {
        "book": "Keeping the Peace",
        "page": 31
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      },
      "mentions": [
        "BRAWL",
        "MELEE"
      ]
    }
  },
  {
    "key": "PRECSTRSUP",
    "name": "Precision Strike (Supreme)",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Once per session, when your unarmed attack inflicts a Critical Injury, suffer 3 strain: swap it for any Hard-severity Critical Injury. No weapons at all.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 31
      },
      {
        "book": "Dawn of Rebellion",
        "page": 114
      },
      {
        "book": "No Disintegrations",
        "page": 35
      },
      {
        "book": "Keeping the Peace",
        "page": 31
      }
    ],
    "use": {
      "limit": "session",
      "strain": {
        "fixed": 3
      }
    }
  },
  {
    "key": "PREEMAVOID",
    "name": "Preemptive Avoidance",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": true,
    "description": "Right after an opponent engages you, spend a Destiny Point: disengage from them out of turn.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "PREEMPTIVEIN",
    "name": "Preemptive Intervention",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": true,
    "description": "Right after an opponent engages one of your allies in short range of you, spend a Destiny Point: engage that opponent out of turn.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 42
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "PREPARETOBEB",
    "name": "Prepare to be Boarded!",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Once per encounter, as an action: Coercion check opposed by an enemy captain's Discipline (comms count; you need not meet in person). Pass: they suffer 1 strain per net [SUCCESS]. Spend [TRIUMPH] or 4 [ADVANTAGE] for extra strain equal to your ranks in Coercion. If this takes them past their strain threshold, they surrender the ship to you.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 115
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Coercion"
        ],
        "char": "",
        "diff": 0,
        "level": "Opposed",
        "opposed": true,
        "force": false
      },
      "mentions": [
        "COERC",
        "DISC"
      ]
    }
  },
  {
    "key": "PRESSHOT",
    "name": "Prescient Shot",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Add [BOOST] to Ranged (Light) attacks. Targets immune to Force powers are not affected.",
    "sources": [
      {
        "book": "Keeping the Peace",
        "page": 31
      }
    ],
    "use": {
      "mentions": [
        "RANGLT"
      ]
    }
  },
  {
    "key": "PRESPNT",
    "name": "Pressure Point",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "On an unarmed Brawl check against a living foe, you may deal its damage as strain, not wounds, plus extra strain equal to your ranks in Medicine. Soak does not reduce this strain.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Cyphers and Masks",
        "page": 31
      }
    ],
    "use": {
      "mentions": [
        "BRAWL",
        "MED"
      ]
    }
  },
  {
    "key": "PREYWEAK",
    "name": "Prey on the Weak",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "+1 damage per rank to one hit of passed attacks on disoriented targets.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      },
      {
        "book": "Rise of the Separatists",
        "page": 41
      },
      {
        "book": "Forged in Battle",
        "page": 35
      }
    ]
  },
  {
    "key": "PRIDEANDJOY",
    "name": "Pride and Joy",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Choose one starship or vehicle you own, silhouette 4 or more. Upgrade your social checks once while within short range of it. If it is lost or destroyed, pick a new one that qualifies (refitting may take time, GM's call). No two characters can share one.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 115
      }
    ]
  },
  {
    "key": "PRIMEPOS",
    "name": "Prime Positions",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "When you or an ally in short range take cover, whoever took it gets +1 soak per rank against ranged attacks while they stay there.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 41
      },
      {
        "book": "Forged in Battle",
        "page": 35
      },
      {
        "book": "Keeping the Peace",
        "page": 31
      }
    ]
  },
  {
    "key": "PROPAIM",
    "name": "Prophetic Aim",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "While you benefit from aiming, [DESPAIR] on your Ranged (Light) and Ranged (Heavy) checks cannot be spent to hit your allies engaged with the target.",
    "sources": [
      {
        "book": "Keeping the Peace",
        "page": 31
      }
    ],
    "use": {
      "mentions": [
        "RANGHVY",
        "RANGLT"
      ]
    }
  },
  {
    "key": "PUSHASIDE",
    "name": "Push Aside",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "After you pass a Brawl, Lightsaber or Melee attack on an engaged foe, out of turn: push them to short range, in a direction they pick. Spend [TRIUMPH] to also knock them prone.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 115
      }
    ],
    "use": {
      "mentions": [
        "BRAWL",
        "LTSABER",
        "MELEE"
      ]
    }
  },
  {
    "key": "PUSHSPEC",
    "name": "Push the Specs",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Aboard a starship or vehicle, as an action: Average ([DIFFICULTY][DIFFICULTY]) Knowledge (Education) check. Pass: top speed +1 for rounds equal to your Intellect. Each [ADVANTAGE] spent, plus 2 system strain to the craft, adds 1 more round. It still cannot do things it normally could not (such as actions with a minimum speed).",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 31
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Education"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "EDU"
      ]
    }
  },
  {
    "key": "QUICKDR",
    "name": "Quick Draw",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round on your turn: draw or stow an easy-to-reach item or weapon as an incidental, not a maneuver. Weapons that take several maneuvers to ready or stow take 1 fewer.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "QUICKDRIMP",
    "name": "Quick Draw (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Quick Draw works twice per round, not once.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "QUICKFIX",
    "name": "Quick Fix",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: roll one skill check with Agility in place of its usual characteristic. Explain how speed and dexterity win the day.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "QUICKMOVE",
    "name": "Quick Movement",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "In structured play, before a check that is not a Force power check, suffer 2 strain: add [FORCE] up to your Force rating. Spend [FORCEPOINT][FORCEPOINT] to Move once for free when the check is done, even as a third maneuver this turn.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 150
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "QUICKST",
    "name": "Quick Strike",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Add [BOOST] per rank to combat checks against a target that has not acted yet this encounter.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 150
      }
    ]
  },
  {
    "key": "RAINDEATH",
    "name": "Rain of Death",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "As a maneuver: your attacks this turn get no extra difficulty from Auto-fire.",
    "sources": [
      {
        "book": "Forged in Battle",
        "page": 35
      },
      {
        "book": "Dangerous Covenants",
        "page": 32
      }
    ]
  },
  {
    "key": "RAPIDFIRE",
    "name": "Rapid Fire",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Before a Ranged (Light) attack with a weapon lacking Limited Ammo: the attack gains Auto-fire, and the weapon is out of ammo afterward.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 42
      }
    ],
    "use": {
      "mentions": [
        "RANGLT"
      ]
    }
  },
  {
    "key": "RAPREA",
    "name": "Rapid Reaction",
    "ranked": true,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "On a Cool or Vigilance check for Initiative, suffer strain up to your ranks in Rapid Reaction: add 1 [SUCCESS] per strain.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 150
      }
    ],
    "use": {
      "strain": {
        "max": null
      },
      "mentions": [
        "COOL",
        "VIGIL"
      ]
    }
  },
  {
    "key": "RAPREC",
    "name": "Rapid Recovery",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Recover 1 extra strain per rank when you recover strain after an encounter.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 150
      }
    ]
  },
  {
    "key": "RAVAGE",
    "name": "Ravage",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per encounter, suffer 3 strain: add [FORCE] up to your Force rating to an attack on an engaged foe. Each [FORCEPOINT] spent adds [SUCCESS] or [ADVANTAGE]. You gain 1 Conflict at the start of each session while you own this talent.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 41
      }
    ],
    "use": {
      "limit": "encounter",
      "strain": {
        "fixed": 3
      }
    }
  },
  {
    "key": "READANY",
    "name": "Ready for Anything",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Cool or Vigilance checks for Initiative, and from mass combat checks when you are part of the acting force.",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 35
      }
    ],
    "use": {
      "mentions": [
        "COOL",
        "VIGIL"
      ]
    }
  },
  {
    "key": "READANYIMP",
    "name": "Ready for Anything (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "On a Cool or Vigilance check for Initiative, spend [TRIUMPH] to add [SUCCESS] equal to your ranks in Ready for Anything.",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 35
      }
    ],
    "use": {
      "mentions": [
        "COOL",
        "VIGIL"
      ]
    }
  },
  {
    "key": "RECSCENE",
    "name": "Reconstruct the Scene",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, at a crime scene or similar, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Perception check. Pass: for each [SUCCESS], learn the main physical traits of one person who was there in the past 24 hours.",
    "sources": [
      {
        "book": "No Disintegrations",
        "page": 36
      },
      {
        "book": "Endless Vigil",
        "page": 31
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Perception"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "PERC"
      ]
    }
  },
  {
    "key": "REDUNSYS",
    "name": "Redundant Systems",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action: Easy ([DIFFICULTY]) Mechanics check. Pass: strip parts from a working device to fix a broken one, and the working one still works. You need no spares, materials or repair kit (and take no penalty for lacking one). The donor must be at least as big and as advanced as what you fix (a hold-out blaster won't fix a freighter).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Mechanics"
        ],
        "char": "",
        "diff": 1,
        "level": "Easy",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "REFLECT",
    "name": "Reflect",
    "ranked": true,
    "activation": "Incidental (Out of Turn)",
    "force": true,
    "description": "While you hold a lightsaber, when a Gunnery, Ranged (Heavy) or Ranged (Light) attack hits you, after damage is worked out but before soak: suffer 3 strain to cut that hit's damage by 2 + your ranks in Reflect. Once per hit.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 150
      },
      {
        "book": "Gadgets and Gear",
        "page": 7
      },
      {
        "book": "Collapse of the Republic",
        "page": "42-43"
      },
      {
        "book": "Rise of the Separatists",
        "page": 42
      },
      {
        "book": "Dawn of Rebellion",
        "page": 115
      }
    ],
    "use": {
      "strain": {
        "fixed": 3
      }
    }
  },
  {
    "key": "REFLECTIMP",
    "name": "Reflect (Improved)",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": true,
    "description": "When a Gunnery, Ranged (Heavy) or Ranged (Light) hit strikes you and you Reflect it, after the attack spend [DESPAIR] or [THREAT][THREAT][THREAT]: automatically hit one target in medium range for the same damage. The shot must be one you can send back (usually blaster or other energy fire; the GM rules on the rest). Not usable if the attack puts you down.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 150
      },
      {
        "book": "Gadgets and Gear",
        "page": 7
      },
      {
        "book": "Collapse of the Republic",
        "page": "42-43"
      },
      {
        "book": "Rise of the Separatists",
        "page": 42
      },
      {
        "book": "Dawn of Rebellion",
        "page": 115
      }
    ]
  },
  {
    "key": "REFLECTSUP",
    "name": "Reflect (Supreme)",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "If you made no combat check on your last turn, Reflect costs 1 strain, not 3.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 150
      },
      {
        "book": "Gadgets and Gear",
        "page": 7
      },
      {
        "book": "Collapse of the Republic",
        "page": "42-43"
      },
      {
        "book": "Rise of the Separatists",
        "page": 42
      },
      {
        "book": "Dawn of Rebellion",
        "page": 115
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "REINITEM",
    "name": "Reinforce Item",
    "ranked": false,
    "activation": "Maneuver",
    "force": true,
    "description": "As a maneuver, commit [FORCE][FORCE]: one weapon or armor you are engaged with has Cortosis while they stay committed. Suffer 3 strain at the start of each turn you keep them committed.",
    "sources": [
      {
        "book": "Keeping the Peace",
        "page": 31
      }
    ]
  },
  {
    "key": "REINFRAME",
    "name": "Reinforced Frame",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Your Signature Vehicle gains Massive 1 (weapons attacking it count their Crit rating as 1 higher).",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 33
      }
    ]
  },
  {
    "key": "RENFORM",
    "name": "Renegade Form",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "When you buy this, pick a characteristic. You can roll Lightsaber checks with it in place of Brawn.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 42
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "REPPATCHSPEC",
    "name": "Repair Patch Specialization",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Emergency repair patches you use heal 1 extra wound per rank. The daily limit of 5 still applies. A droid can use this on itself.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 31
      }
    ]
  },
  {
    "key": "REROUTEPROC",
    "name": "Reroute Processors",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per encounter, on an engaged droid, as an action: Average ([DIFFICULTY][DIFFICULTY]) Computers check. Pass: until the encounter ends, one of its characteristics drops by 1 (min 0) and another rises by 1 (max 7). A droid can do this to itself.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 31
      },
      {
        "book": "Special Modifications",
        "page": 35
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Computers"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "COMP"
      ]
    }
  },
  {
    "key": "RESEARCH",
    "name": "Researcher",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Knowledge checks. Research takes half the time (does not grow with ranks).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 150
      }
    ]
  },
  {
    "key": "RESEARCHIMP",
    "name": "Researcher (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "After a passed Knowledge check to learn something, you and your allies add [ADVANTAGE] per rank of Researcher on checks that act on it, until your next turn ends.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 141
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 154
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 150
      }
    ]
  },
  {
    "key": "RESDISARM",
    "name": "Resist Disarm",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "When you would be disarmed, or your weapon damaged or destroyed, suffer 2 strain to ignore it.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 151
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "RESISTQUEST",
    "name": "Resist Questioning",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "When an opposed social check targets you, suffer 2 strain: add [SETBACK] to it. If it fails, you can spend [DESPAIR] to say you gave false or misleading answers they believe.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 43
      },
      {
        "book": "Cyphers and Masks",
        "page": 31
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "RESISTQUESTIMP",
    "name": "Resist Questioning (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When an opposed social check targets an ally in short range, you can use Resist Questioning on that check. If it fails, you can spend [DESPAIR] to say the ally gave false or misleading answers that were believed.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 43
      },
      {
        "book": "Cyphers and Masks",
        "page": 31
      }
    ]
  },
  {
    "key": "RESOLVE",
    "name": "Resolve",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Strain you suffer against your will is 1 less per rank, to a minimum of 1. Strain you choose to take is not reduced.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 155
      },
      {
        "book": "Collapse of the Republic",
        "page": 43
      },
      {
        "book": "Unlimited Power",
        "page": 33
      },
      {
        "book": "Dawn of Rebellion",
        "page": 115
      }
    ]
  },
  {
    "key": "RESOURCEALLO",
    "name": "Resource Allocation",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "At the start of a mass combat, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Charm or Negotiation check. Pass: your force is one step stronger for the encounter. Spend [TRIUMPH] to also upgrade its first Mass Combat check once.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 43
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Charm",
          "Negotiation"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "CHARM",
        "NEG"
      ]
    }
  },
  {
    "key": "RESOURCEREFIT",
    "name": "Resourceful Refit",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "As an action, rework an attachment already on one of your items or vehicles: Average ([DIFFICULTY][DIFFICULTY]) Mechanics check. Pass: scrap it, and the next attachment you buy and fit to that item costs that much less (minimum 0). You still have to find the new one (rarity, location and so on apply).",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 35
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Mechanics"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "RESPDEL",
    "name": "Respected Delegate",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Social checks with government institutions beyond your homeworld are downgraded once per rank.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 43
      },
      {
        "book": "Rise of the Separatists",
        "page": 42
      }
    ]
  },
  {
    "key": "RESPSCHOL",
    "name": "Respected Scholar",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Checks dealing with schools and other learned institutions are downgraded once per rank.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 155
      }
    ]
  },
  {
    "key": "SABERSW",
    "name": "Saber Swarm",
    "ranked": false,
    "activation": "Maneuver",
    "force": true,
    "description": "Maneuver, plus 1 strain: your next Lightsaber (Agility) attack this turn gains Linked equal to your Force rating.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 151
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      },
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "SABERTHROW",
    "name": "Saber Throw",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "As an action: Lightsaber attack at range on one target in medium range, adding [FORCE] up to your Force rating. To hit you need a pass and must spend [FORCEPOINT]. Spend another [FORCEPOINT] to have it fly back to your hand.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 151
      },
      {
        "book": "Gadgets and Gear",
        "page": 7
      },
      {
        "book": "Rise of the Separatists",
        "page": 42
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "SABERTHROWIMP",
    "name": "Saber Throw (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Saber Throw can target anything in long range. If you do, spend [FORCEPOINT][FORCEPOINT] for the weapon to return to your hand.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 151
      },
      {
        "book": "Gadgets and Gear",
        "page": 7
      },
      {
        "book": "Rise of the Separatists",
        "page": 42
      }
    ]
  },
  {
    "key": "SAPITHSUND",
    "name": "Sapith Sundering",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "On a Brawl attack, add [FORCE] up to your Force rating. The attack gains Sunder, and you can spend a [FORCEPOINT] as an [ADVANTAGE] to trigger it.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 31
      }
    ],
    "use": {
      "mentions": [
        "BRAWL"
      ]
    }
  },
  {
    "key": "SARSWEEP",
    "name": "Sarlacc Sweep",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "As an action: Lightsaber attack on one engaged target with +1 [DIFFICULTY]. For each [ADVANTAGE][ADVANTAGE] spent, hit one more engaged target (once each). You must start with the engaged foe that has the highest difficulty and defense (GM breaks ties).",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 151
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "SAVVY",
    "name": "Savvy",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Add [BOOST] per rank to Charm and Negotiation checks.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 43
      }
    ],
    "use": {
      "mentions": [
        "CHARM",
        "NEG"
      ]
    }
  },
  {
    "key": "SAVVYNEG",
    "name": "Savvy Negotiator",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Negotiation and Streetwise checks.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "NEG",
        "SW"
      ]
    }
  },
  {
    "key": "SAVVYNEGIMP",
    "name": "Savvy Negotiator (Improved)",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "During a debate or argument, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Negotiation check. Pass: bystanders, 1 per rank of Savvy Negotiator, see one opposing point you pick as spitefully unreasonable. The GM rules on what those listeners could believe and may offer a toned-down version (an Imperial officer will not oppose beating the Rebels, but might call the Death Star barbaric).",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 30
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Negotiation"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "NEG"
      ]
    }
  },
  {
    "key": "SCATH",
    "name": "Scathing Tirade",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "As an action: Average ([DIFFICULTY][DIFFICULTY]) Coercion check. Each [SUCCESS] deals 1 strain to one enemy in short range. Each [ADVANTAGE] deals 1 more strain to an enemy already hit.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 155
      },
      {
        "book": "Collapse of the Republic",
        "page": 43
      },
      {
        "book": "Unlimited Power",
        "page": 33
      },
      {
        "book": "Keeping the Peace",
        "page": 31
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Coercion"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "COERC"
      ]
    }
  },
  {
    "key": "SCATHIMP",
    "name": "Scathing Tirade (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Enemies hit by Scathing Tirade add [SETBACK] to all checks for rounds equal to your ranks in Coercion. Does not stack with itself.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 155
      },
      {
        "book": "Collapse of the Republic",
        "page": 43
      },
      {
        "book": "Unlimited Power",
        "page": 33
      },
      {
        "book": "Keeping the Peace",
        "page": 31
      }
    ],
    "use": {
      "mentions": [
        "COERC"
      ]
    }
  },
  {
    "key": "SCATHSUP",
    "name": "Scathing Tirade (Supreme)",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Suffer 1 strain to use Scathing Tirade as a maneuver, not an action.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 155
      },
      {
        "book": "Collapse of the Republic",
        "page": 43
      },
      {
        "book": "Unlimited Power",
        "page": 33
      },
      {
        "book": "Keeping the Peace",
        "page": 31
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "SCRAPEM",
    "name": "Scrap 'Em!",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "After you pass a combat check, suffer 2 strain: allies up to your ranks in Leadership add [BOOST] to combat checks against your target until your next turn starts.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 42
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "SCRAPEMIMP",
    "name": "Scrap 'Em! (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Scrap 'Em! affects allies up to twice your ranks in Leadership, and they add [BOOST][BOOST] to combat checks, not [BOOST].",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 42
      }
    ],
    "use": {
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "SECCHANCE",
    "name": "Second Chances",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "Once per encounter, after rolling a check but before resolving it: reroll positive dice up to your ranks in Second Chances (not [FORCE]). The new roll stands.",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 33
      },
      {
        "book": "Stay on Target",
        "page": 33
      }
    ],
    "use": {
      "limit": "encounter"
    }
  },
  {
    "key": "SECWIND",
    "name": "Second Wind",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "Once per encounter: recover 1 strain per rank.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 155
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 151
      }
    ],
    "use": {
      "limit": "encounter",
      "recover": {
        "ranksIn": "Second Wind"
      }
    }
  },
  {
    "key": "SECRETLORE",
    "name": "Secret Lore",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Knowledge (Lore) checks. All Knowledge (Lore) checks are 1 step easier (does not grow with ranks).",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 33
      }
    ],
    "use": {
      "mentions": [
        "LORE"
      ]
    }
  },
  {
    "key": "SECRETFORCE",
    "name": "Secrets of the Force",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Gain Lightsaber and Knowledge (Lore) as career skills.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 42
      }
    ],
    "use": {
      "mentions": [
        "LTSABER",
        "LORE"
      ]
    }
  },
  {
    "key": "SECRETSOFTHE",
    "name": "Secrets of the Jedi",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Gain Lightsaber as a career skill. Checks to build or repair lightsaber hilts (not to fit mods) are easier by half your Knowledge (Lore) ranks, round up, to Easy at best.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 115
      }
    ],
    "use": {
      "mentions": [
        "LTSABER",
        "LORE"
      ]
    }
  },
  {
    "key": "SEENALOTOFTH",
    "name": "Seen A Lot of Things",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you fail a Knowledge check, spend [ADVANTAGE][ADVANTAGE][ADVANTAGE] to try it again on your next turn.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 115
      }
    ]
  },
  {
    "key": "SEIZEINIT",
    "name": "Seize the Initiative",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per session, as a maneuver, make a bold distraction: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Athletics check. Pass: any other PCs who have not acted this round can take their turns now, as if that many PC slots came next. They count as having acted this round. Normal order resumes next round.",
    "sources": [
      {
        "book": "Forged in Battle",
        "page": 35
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Athletics"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "ATHL"
      ]
    }
  },
  {
    "key": "SELDETON",
    "name": "Selective Detonation",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "With Blast weapons or explosives, spend [ADVANTAGE] per target to leave it out of the blast, up to your ranks in Selective Detonation. Or spend one [TRIUMPH] to leave out several, up to the same limit.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 155
      },
      {
        "book": "Dangerous Covenants",
        "page": "32-33"
      }
    ]
  },
  {
    "key": "SENSEADV",
    "name": "Sense Advantage",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": true,
    "description": "Once per session, out of turn: add [SETBACK][SETBACK] to one check by an NPC in extreme range.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 151
      },
      {
        "book": "Collapse of the Republic",
        "page": 43
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "SENSDANG",
    "name": "Sense Danger",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per session: remove [SETBACK][SETBACK] from one check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 155
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 151
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "SENSDEMO",
    "name": "Sense Emotions",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Add [BOOST] to Charm, Coercion and Deception checks. Targets immune to Force powers are not affected.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 151
      },
      {
        "book": "Rise of the Separatists",
        "page": 42
      }
    ],
    "use": {
      "mentions": [
        "CHARM",
        "COERC",
        "DECEP"
      ]
    }
  },
  {
    "key": "SENSESCENE",
    "name": "Sense the Scene",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "Once per session, at a crime scene or similar, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Perception check, adding [FORCE] up to your Force rating. Pass with a [FORCEPOINT]: learn how one person involved felt (culprit, victim and so on). Each further [FORCEPOINT] spent covers one more person.",
    "sources": [
      {
        "book": "Endless Vigil",
        "page": 31
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Perception"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": true
      },
      "mentions": [
        "PERC"
      ]
    }
  },
  {
    "key": "SHAREPAIN",
    "name": "Share Pain",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": true,
    "description": "When your bonded animal takes wounds, out of turn: halve them (round up the amount removed) and take the removed wounds yourself.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 151
      }
    ]
  },
  {
    "key": "SHIENTECH",
    "name": "Shien Technique",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Roll Lightsaber checks with Cunning in place of Brawn.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 151
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "SHORTCUT",
    "name": "Shortcut",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "In a chase, add [BOOST] per rank to checks to catch or escape someone.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 155
      },
      {
        "book": "Endless Vigil",
        "page": 31
      },
      {
        "book": "Savage Spirits",
        "page": 31
      }
    ]
  },
  {
    "key": "SHORTCUTIMP",
    "name": "Shortcut (Improved)",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "In a chase or race, suffer 2 strain: add [SUCCESS] equal to your ranks in Shortcut.",
    "errata": "Activation per the errata.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 155
      },
      {
        "book": "Endless Vigil",
        "page": 31
      },
      {
        "book": "Savage Spirits",
        "page": 31
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "SHOWBOAT",
    "name": "Showboat",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round while piloting, suffer 2 strain: if your next check passes, add [TRIUMPH]; if it fails, add [DESPAIR]. These add only the symbol's special effect, not its [SUCCESS] or [FAILURE].",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 33
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "SHROUD",
    "name": "Shroud",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per session, spend a Destiny Point: until the encounter ends, Force senses (such as the Sense power) cannot find you, and your own powers go unnoticed or get blamed on something else. Player and GM work out the details; the GM may rule something blatant (lifting an X-wing) still gets noticed, but working controls, moving small things or affecting a mind or body slips by.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 151
      }
    ],
    "use": {
      "limit": "session",
      "destiny": 1
    }
  },
  {
    "key": "SIDEBYSIDE",
    "name": "Side by Side",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "While you wield a lightsaber and are engaged with allies who also wield one, attacks on you or them add [THREAT]. Stacks if several of you have this talent.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 42
      }
    ]
  },
  {
    "key": "SIDESTEP",
    "name": "Side Step",
    "ranked": true,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per round on your turn, as a maneuver: suffer strain up to your ranks in Side Step. Until your next turn, ranged attacks against you are upgraded once per strain suffered.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 156
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 151
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "max": {
          "ranksIn": "Side Step"
        }
      }
    }
  },
  {
    "key": "SIGVEH",
    "name": "Signature Vehicle",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Choose one starship or vehicle you own, silhouette 3 or less. Upgrade Mechanics checks to work on it once. If it is lost or destroyed, pick a new one that qualifies (refitting may take time, GM's call). No two characters can share one.",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 35
      },
      {
        "book": "Stay on Target",
        "page": 33
      }
    ],
    "use": {
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "SINFLAT",
    "name": "Sincerest Flattery",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per encounter, when you use a skill someone else already used this encounter: add [BOOST][BOOST].",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 42
      }
    ],
    "use": {
      "limit": "encounter"
    }
  },
  {
    "key": "SITAWARE",
    "name": "Situational Awareness",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Aboard a vehicle or starship with working comms: allies in short range add [BOOST] to Perception and Vigilance checks, and allies in close range add [BOOST][BOOST]. Uses planetary-scale ranges.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 156
      }
    ],
    "use": {
      "mentions": [
        "PERC",
        "VIGIL"
      ]
    }
  },
  {
    "key": "SIXSENSE",
    "name": "Sixth Sense",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "+1 ranged defense.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 156
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 152
      }
    ]
  },
  {
    "key": "SKILLJOCK",
    "name": "Skilled Jockey",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Piloting (Space) and Piloting (Planetary) checks.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 156
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 152
      }
    ],
    "use": {
      "mentions": [
        "PILOTPL",
        "PILOTSP"
      ]
    }
  },
  {
    "key": "SKILLSLIC",
    "name": "Skilled Slicer",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "On a Computers check, spend [TRIUMPH] to take partial control of the target system. Further Computers checks in it take only a maneuver.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 156
      }
    ],
    "use": {
      "mentions": [
        "COMP"
      ]
    }
  },
  {
    "key": "SKILLEDTEACH",
    "name": "Skilled Teacher",
    "ranked": true,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Before an ally in short range makes a check with a skill where they have fewer ranks than you, suffer strain up to your ranks in Skilled Teacher: add 1 [SUCCESS] per strain to their check.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 30
      }
    ],
    "use": {
      "strain": {
        "max": null
      }
    }
  },
  {
    "key": "SLEIGHTMIND",
    "name": "Sleight of Mind",
    "ranked": true,
    "activation": "Passive",
    "force": true,
    "description": "Add [BOOST] per rank to Stealth checks, except against someone immune to Force powers.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 156
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 152
      }
    ],
    "use": {
      "mentions": [
        "STEAL"
      ]
    }
  },
  {
    "key": "SLIPMIND",
    "name": "Slippery Minded",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "On a turn you are under a Force power, you can take this action even if the power forbids actions: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Deception check. Pass: the power's effect on you ends.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 152
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Deception"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "DECEP"
      ]
    }
  },
  {
    "key": "SMARTHAND",
    "name": "Smart Handling",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, on a starship no smaller than silhouette 4, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Knowledge (Education) check. Pass: until next round starts, the ship's handling is +2, +1 more per [ADVANTAGE] (to +4 at most). Spend [TRIUMPH] to make it last the encounter.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 31
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Education"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "EDU"
      ]
    }
  },
  {
    "key": "SMOOTHTALK",
    "name": "Smooth Talker",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "When you buy this, pick Charm, Coercion, Deception or Negotiation. On checks with it, spend [TRIUMPH] to add [SUCCESS] equal to your ranks in Smooth Talker.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 142
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 156
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 152
      }
    ],
    "use": {
      "mentions": [
        "CHARM",
        "COERC",
        "DECEP",
        "NEG"
      ]
    }
  },
  {
    "key": "SNIPSHOT",
    "name": "Sniper Shot",
    "ranked": true,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per round, as a maneuver before a ranged attack (not a thrown weapon): extend your weapon's maximum range by up to 1 band per rank. Each band past its normal maximum upgrades the check once, on top of the usual range difficulty.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": "142-143"
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 156
      },
      {
        "book": "Gadgets and Gear",
        "page": 7
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "SOFTSP",
    "name": "Soft Spot",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "After a passed attack with a personal weapon, spend a Destiny Point: one hit deals extra damage equal to your Cunning.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 143
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 156
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 152
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "SOLREP",
    "name": "Solid Repairs",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Repair 1 extra hull trauma per rank whenever you repair hull trauma on a vehicle or starship.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 143
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 156
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 152
      }
    ]
  },
  {
    "key": "SOMEPROVE",
    "name": "Something to Prove",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session, suffer 4 strain: reroll a check you failed. Heal 4 strain if the reroll passes.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 42
      }
    ],
    "use": {
      "limit": "session",
      "strain": {
        "fixed": 4
      }
    }
  },
  {
    "key": "SOOTHTONE",
    "name": "Soothing Tone",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per encounter, riding a beast, as an action: Average ([DIFFICULTY][DIFFICULTY]) Knowledge (Xenology) check. Pass: your mount recovers 1 strain per [SUCCESS] (or heals that many wounds if it has no strain threshold).",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 31
      },
      {
        "book": "Stay on Target",
        "page": 33
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Xenology"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "XEN"
      ]
    }
  },
  {
    "key": "SORESUTECH",
    "name": "Soresu Technique",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Roll Lightsaber checks with Intellect in place of Brawn.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 152
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "SORRYMESS",
    "name": "Sorry About the Mess",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Against targets that have not acted yet this encounter, your personal weapons get Crit rating -1 (minimum 1).",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 43
      },
      {
        "book": "Fly Casual",
        "page": 33
      }
    ]
  },
  {
    "key": "SOUNDINV",
    "name": "Sound Investments",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "At the start of each session, gain 100 credits per rank. Player and GM decide where it comes from (investments, deals, a side business). The GM can rule the money out of reach given current events.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 156
      },
      {
        "book": "Far Horizons",
        "page": 33
      }
    ]
  },
  {
    "key": "SPARECL",
    "name": "Spare Clip",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "[DESPAIR] never empties your weapon. Weapons with Limited Ammo still run out as normal.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 143
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Dawn of Rebellion",
        "page": 115
      }
    ]
  },
  {
    "key": "SPKBIN",
    "name": "Speaks Binary",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "NPC droids you direct get [BOOST] per rank on the tasks you give them.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 143
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Collapse of the Republic",
        "page": 43
      }
    ]
  },
  {
    "key": "SPKBINIMP",
    "name": "Speaks Binary (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "An NPC droid you direct to assist a check adds one more [BOOST] beyond the normal assist.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 143
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Collapse of the Republic",
        "page": 43
      }
    ]
  },
  {
    "key": "SPKBINSUP",
    "name": "Speaks Binary (Supreme)",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per encounter, as a maneuver, name a skill: until your next turn starts, NPC droids that are not minions, up to your ranks in Speaks Binary, use your ranks in that skill in place of their own.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 143
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Collapse of the Republic",
        "page": 43
      }
    ],
    "use": {
      "limit": "encounter"
    }
  },
  {
    "key": "SPITFIRE",
    "name": "Spitfire",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "After a passed attack with two Ranged (Light) weapons, you can send each extra hit to any other target in the weapon's range.",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 33
      }
    ],
    "use": {
      "mentions": [
        "RANGLT"
      ]
    }
  },
  {
    "key": "SPUR",
    "name": "Spur",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Riding a beast, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Survival check. Pass: its top speed is +1. At the start of each of your turns, end it or keep it going for 2 strain to the beast. It still cannot do things it normally could not (such as actions with a minimum speed).",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 33
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Survival"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "SURV"
      ]
    }
  },
  {
    "key": "SPURIMP",
    "name": "Spur (Improved)",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "Suffer 1 strain to use Spur as a maneuver. Its check drops to Average ([DIFFICULTY][DIFFICULTY]).",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 33
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "SPURSUP",
    "name": "Spur (Supreme)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Keeping Spur going costs your mount 1 strain, not 2.",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 33
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "STALK",
    "name": "Stalker",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Add [BOOST] per rank to Coordination and Stealth checks.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 143
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Gadgets and Gear",
        "page": 7
      }
    ],
    "use": {
      "mentions": [
        "COORD",
        "STEAL"
      ]
    }
  },
  {
    "key": "STANDFIRM",
    "name": "Stand Firm!",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Once per encounter, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Leadership check. Pass: pick 1 ally in medium range per [SUCCESS]. They gain wound threshold equal to your Presence until the encounter ends. Does not stack with repeat uses.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 44
      }
    ],
    "use": {
      "limit": "encounter",
      "check": {
        "skills": [
          "Leadership"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "LEAD"
      ]
    }
  },
  {
    "key": "STEADYAIM",
    "name": "Steady Aim",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "You keep your Aim bonus when you take other maneuvers or actions, moving included. It ends with the encounter.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 116
      }
    ]
  },
  {
    "key": "STEADYNERVES",
    "name": "Steady Nerves",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Cool or Skulduggery checks.",
    "sources": [
      {
        "book": "Dangerous Covenants",
        "page": 33
      }
    ],
    "use": {
      "mentions": [
        "COOL",
        "SKUL"
      ]
    }
  },
  {
    "key": "STNERV",
    "name": "Steely Nerves",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Spend a Destiny Point: until the encounter ends, your ongoing Critical Injuries do not affect Presence or Willpower checks. You still have the injuries.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 143
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 152
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "STIMAP",
    "name": "Stim Application",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Needs drugs, a medpac or stimpacks. As an action: Average ([DIFFICULTY][DIFFICULTY]) Medicine check. Pass: one engaged ally (or you) gets +1 to a characteristic you pick for the encounter, and suffers 4 strain. Each characteristic of a character can gain this only once per encounter.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 143
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Unlimited Power",
        "page": 33
      }
    ],
    "use": {
      "strain": {
        "fixed": 4
      },
      "check": {
        "skills": [
          "Medicine"
        ],
        "char": "",
        "diff": 2,
        "level": "Average",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "MED"
      ]
    }
  },
  {
    "key": "STIMAPIMP",
    "name": "Stim Application (Improved)",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "When you use Stim Application, you can raise its Medicine check to Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]). If you do, the target suffers 1 strain, not 4.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 143
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Unlimited Power",
        "page": 33
      }
    ],
    "use": {
      "mentions": [
        "MED"
      ]
    }
  },
  {
    "key": "STIMAPSUP",
    "name": "Stim Application (Supreme)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you use Stim Application, each [TRIUMPH] can raise one more characteristic by 1.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 143
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Unlimited Power",
        "page": 33
      }
    ]
  },
  {
    "key": "STIMSPEC",
    "name": "Stimpack Specialization",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Stimpacks you use heal 1 extra wound per rank. The daily limit of 5 still applies.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 152
      },
      {
        "book": "Dawn of Rebellion",
        "page": 116
      }
    ]
  },
  {
    "key": "STRATFORM",
    "name": "Strategic Form",
    "ranked": false,
    "activation": "Action",
    "force": true,
    "description": "Wielding a lightsaber, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Lightsaber (Intellect) check, adding [FORCE] up to your Force rating. Each [SUCCESS] picks one target in short range who, until the end of next round, can only attack you. Each [FORCEPOINT] spent keeps one target locked 1 round longer. Ends if you go down.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 152
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Lightsaber"
        ],
        "char": "Intellect",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": true
      },
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "STRSMART",
    "name": "Street Smarts",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from Knowledge (Underworld) and Streetwise checks.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 144
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 152
      }
    ],
    "use": {
      "mentions": [
        "SW",
        "UND"
      ]
    }
  },
  {
    "key": "STRSMARTIMP",
    "name": "Street Smarts (Improved)",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action: Formidable ([DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY]) Streetwise or Knowledge (Underworld) check, 1 step easier per rank of Street Smarts. Pass: the GM gives you one key clue to a mystery you are working on. It may be something you could not learn otherwise, need not solve it, and should clear a false lead or move things forward. Flavor it to the skill: street urchins for Streetwise, your own grasp of the criminal world for Underworld.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 144
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 152
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Streetwise",
          "Underworld"
        ],
        "char": "",
        "diff": 5,
        "level": "Formidable",
        "opposed": false,
        "force": false,
        "perRank": "each",
        "rankOf": "Street Smarts"
      },
      "mentions": [
        "SW",
        "UND"
      ]
    }
  },
  {
    "key": "STRGEN",
    "name": "Stroke of Genius",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: roll one skill check with Intellect in place of its usual characteristic. Explain how your brains crack it.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 144
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "STRONG",
    "name": "Strong Arm",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Thrown weapons reach one range band farther, up to medium.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 144
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      }
    ]
  },
  {
    "key": "MOUNTSTUBBORN",
    "name": "Stubborn",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Checks to train this mount: upgrade difficulty 1 per rank.",
    "sources": []
  },
  {
    "key": "STUDPLOT",
    "name": "Studious Plotting",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Roll Streetwise or Survival checks to find your way on a planet with Intellect in place of Cunning.",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 31
      }
    ],
    "use": {
      "mentions": [
        "SW",
        "SURV"
      ]
    }
  },
  {
    "key": "STUNBL",
    "name": "Stunning Blow",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "On Melee checks, you can deal damage as strain, not wounds. Soak still applies.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 144
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      }
    ],
    "use": {
      "mentions": [
        "MELEE"
      ]
    }
  },
  {
    "key": "STUNBLIMP",
    "name": "Stunning Blow (Improved)",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "When you deal strain damage with a Brawl or Melee check, spend [TRIUMPH] to stagger the target 1 round per [TRIUMPH] spent.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 144
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      }
    ],
    "use": {
      "mentions": [
        "BRAWL",
        "MELEE"
      ]
    }
  },
  {
    "key": "SUMDJEM",
    "name": "Sum Djem",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "After a passed Lightsaber attack, spend [TRIUMPH] or [ADVANTAGE][ADVANTAGE] to disarm the foe (GM approves). You pick where in short range the weapon lands.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": "152-153"
      },
      {
        "book": "Collapse of the Republic",
        "page": 44
      }
    ],
    "use": {
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "SUMMONITEM",
    "name": "Summon Item",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": false,
    "description": "When you buy this, pick one item you own with encumbrance no higher than 4. Spend a maneuver to call it to your hand or send it away to Dathomir's depths, wherever you are. Once per session, spend an hour of ritual to bind a different item instead. Only one item at a time.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 44
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "SUNDERIMP",
    "name": "Sunder (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Each [ADVANTAGE] spent on a weapon's Sunder damages the target item 2 steps, not 1.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 30
      }
    ]
  },
  {
    "key": "SUPHUMAN",
    "name": "Superhuman Reflexes",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per session, when you roll [DESPAIR] on a Piloting check (Planetary or Space): cancel it and add [SUCCESS] equal to your ranks in Cool.",
    "sources": [
      {
        "book": "Endless Vigil",
        "page": 31
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "COOL",
        "PILOTPL",
        "PILOTSP"
      ]
    }
  },
  {
    "key": "SUPREF",
    "name": "Superior Reflexes",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "+1 melee defense.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 144
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      },
      {
        "book": "Dawn of Rebellion",
        "page": 116
      }
    ]
  },
  {
    "key": "SUPPEVI",
    "name": "Supporting Evidence",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "When you assist an ally's Leadership, Charm, Negotiation or Deception check, add [ADVANTAGE] per rank to it.",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 34
      }
    ],
    "use": {
      "mentions": [
        "CHARM",
        "DECEP",
        "LEAD",
        "NEG"
      ]
    }
  },
  {
    "key": "SUPPRFIRE",
    "name": "Suppressing Fire",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "You and each ally in short range can spend [ADVANTAGE] on a failed attack to deal 1 strain per rank to its target. Each character can do this once per round.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 43
      },
      {
        "book": "Forged in Battle",
        "page": 35
      },
      {
        "book": "Keeping the Peace",
        "page": 31
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "SUPREMEARMOR",
    "name": "Supreme Armor Master",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "Once per round, when you suffer a Critical Injury, suffer 3 strain: lower the Critical Injury roll by 10 per point of your soak (never below 1).",
    "sources": [
      {
        "book": "Keeping the Peace",
        "page": 30
      }
    ],
    "use": {
      "limit": "round",
      "strain": {
        "fixed": 3
      }
    }
  },
  {
    "key": "SUPREMEBARRE",
    "name": "Supreme Barrel Roll",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "When Barrel Roll lowers damage from an Auto-fire, Blast or Guided weapon, spend [DESPAIR] or [THREAT][THREAT][THREAT]: after the attack, deal one hit at that attack's base damage to the attacker, or to another enemy vehicle in close range.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 37
      }
    ]
  },
  {
    "key": "SUPREMEBODYG",
    "name": "Supreme Body Guard",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Body Guard can protect engaged characters up to your ranks in Resilience, not just one.",
    "sources": [
      {
        "book": "Forged in Battle",
        "page": 34
      }
    ],
    "use": {
      "mentions": [
        "RESIL"
      ]
    }
  },
  {
    "key": "SUPREMEBRACE",
    "name": "Supreme Brace",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you Brace, every ally within short range gets the benefit too.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 38
      }
    ]
  },
  {
    "key": "SUPREMECENTE",
    "name": "Supreme Center Of Being",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "During Center of Being, ranged weapons attacking you also count their Crit rating as higher by your ranks in Center of Being.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 37
      }
    ]
  },
  {
    "key": "SUPREMEDOUBL",
    "name": "Supreme Double or Nothing",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Double or Nothing also doubles [TRIUMPH] and [DESPAIR].",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 32
      }
    ]
  },
  {
    "key": "SUPREMEEXCEE",
    "name": "Supreme Exceed Specifications",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "If a check boosted by Exceed Specifications rolls [TRIUMPH], you can damage the item by one step to roll one more [PROFICIENCY] and add it. If it rolls [DESPAIR], roll a [CHALLENGE] and add it.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 39
      }
    ]
  },
  {
    "key": "SUPREMEFULLT",
    "name": "Supreme Full Throttle",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Full Throttle raises top speed by 2, not 1.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 136
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 148
      },
      {
        "book": "Endless Vigil",
        "page": 31
      }
    ]
  },
  {
    "key": "SUPREMEINSPI",
    "name": "Supreme Inspiring Rhetoric",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Suffer 1 strain to use Inspiring Rhetoric as a maneuver, not an action.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 137
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 149
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "OVERCHARGESUP",
    "name": "Supreme Overcharge",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Overcharge can boost any number of your cybernetics. Upgrade its Mechanics check once per cybernetic past the first. The GM can spend [DESPAIR] to have any one of them burn out at encounter end.",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 35
      }
    ],
    "use": {
      "mentions": [
        "MECH"
      ]
    }
  },
  {
    "key": "SUPREMEPARRY",
    "name": "Supreme Parry",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "If you made no combat check on your last turn, Parry costs 1 strain, not 3.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 149
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "SUPREMEPRECI",
    "name": "Supreme Precision Strike",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "Once per session, when your unarmed attack inflicts a Critical Injury, suffer 3 strain: swap it for any Hard-severity Critical Injury. No weapons at all.",
    "sources": [
      {
        "book": "No Disintegrations",
        "page": 36
      }
    ],
    "use": {
      "limit": "session",
      "strain": {
        "fixed": 3
      }
    }
  },
  {
    "key": "SUPREMEPRIDE",
    "name": "Supreme Pride and Joy",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Once per session, aboard your Pride and Joy: it counts as 2 silhouette smaller (minimum 0) for combat and movement, for this round and the next. Its real size does not change.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 115
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "SUPREMEREFLE",
    "name": "Supreme Reflect",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "If you made no combat check on your last turn, Reflect costs 1 strain, not 3.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 150
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "SUPREMESCATH",
    "name": "Supreme Scathing Tirade",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Suffer 1 strain to use Scathing Tirade as a maneuver, not an action.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 155
      },
      {
        "book": "Collapse of the Republic",
        "page": 43
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "SUPREMESPEAK",
    "name": "Supreme Speaks Binary",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": false,
    "description": "Once per encounter, as a maneuver, name a skill: until your next turn starts, NPC droids that are not minions, up to your ranks in Speaks Binary, use your ranks in that skill in place of their own.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 44
      },
      {
        "book": "Special Modifications",
        "page": 35
      }
    ],
    "use": {
      "limit": "encounter"
    }
  },
  {
    "key": "SUPREMESPUR",
    "name": "Supreme Spur",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Keeping Spur going costs your mount 1 strain, not 2.",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 33
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "SUPREMESTIMA",
    "name": "Supreme Stim Application",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "When you use Stim Application, each [TRIUMPH] can raise one more characteristic by 1.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 143
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 157
      }
    ]
  },
  {
    "key": "SURG",
    "name": "Surgeon",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "When you heal someone's wounds with Medicine, they heal 1 extra wound per rank.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 144
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      }
    ],
    "use": {
      "mentions": [
        "MED"
      ]
    }
  },
  {
    "key": "SURVFIT",
    "name": "Survival of the Fittest",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per session, for one check: your Force rating counts as your ranks in Survival.",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 31
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "SURV"
      ]
    }
  },
  {
    "key": "SURVIVORSINS",
    "name": "Survivor's Instincts",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "Once per session, when you suffer a Critical Injury but before it is rolled, spend a Destiny Point: the attacker rolls twice and you pick which result applies.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 44
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "SWIFT",
    "name": "Swift",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Difficult terrain costs you nothing extra: no penalty, no extra maneuvers.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 144
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      },
      {
        "book": "Knights of Fate",
        "page": 31
      }
    ]
  },
  {
    "key": "TACTADV",
    "name": "Tactical Advance",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "In cover, suffer 2 strain: until your next turn ends, you and allies in short range keep cover's benefits even after leaving it.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 43
      }
    ],
    "use": {
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "TACTADVIMP",
    "name": "Tactical Advance (Improved)",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "Pay for Tactical Advance with [ADVANTAGE][ADVANTAGE] from any check you make, or [THREAT][THREAT] from an attack on you, in place of strain.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 43
      }
    ]
  },
  {
    "key": "TACTTRAIN",
    "name": "Tactical Combat Training",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Gain Ranged (Heavy) and Melee as career skills.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Dawn of Rebellion",
        "page": 116
      }
    ],
    "use": {
      "mentions": [
        "MELEE",
        "RANGHVY"
      ]
    }
  },
  {
    "key": "TACTICALEVAS",
    "name": "Tactical Evasion",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Ranged attacks on you are upgraded once per maneuver you spent moving this round.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 44
      }
    ]
  },
  {
    "key": "TACTICALPLAN",
    "name": "Tactical Planning",
    "ranked": false,
    "activation": "Active (Incidental)",
    "force": false,
    "description": "Once per session: use Knowledge (Warfare) in place of whatever skill a task calls for. Explain how planning ahead gets you through.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 44
      }
    ],
    "use": {
      "limit": "session",
      "mentions": [
        "WARF"
      ]
    }
  },
  {
    "key": "TALKTALK",
    "name": "Talk the Talk",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "When a Knowledge check is needed, spend a Destiny Point to roll Streetwise or Knowledge (Underworld) in its place. The GM may give what you learn a criminal slant.",
    "sources": [
      {
        "book": "Endless Vigil",
        "page": 31
      },
      {
        "book": "Dangerous Covenants",
        "page": 33
      }
    ],
    "use": {
      "destiny": 1,
      "mentions": [
        "SW",
        "UND"
      ]
    }
  },
  {
    "key": "TARGBL",
    "name": "Targeted Blow",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "After a passed attack in combat with a personal weapon, spend a Destiny Point: one hit deals extra damage equal to your Agility.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 144
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "TARGETEDFIRE",
    "name": "Targeted Firepower",
    "ranked": false,
    "activation": "Active (Action)",
    "force": false,
    "description": "Once per session, as an action: name one enemy you have detected (a person, vehicle, ship or structure) and roll Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Knowledge (Warfare). Pass: for the encounter, allies in short range of you add 1 [ADVANTAGE] per [SUCCESS] you rolled to their attacks on that target.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 116
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Warfare"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "WARF"
      ]
    }
  },
  {
    "key": "TECHAPT",
    "name": "Technical Aptitude",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Computer tasks take 25% less time per rank.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      }
    ]
  },
  {
    "key": "TEMPLETR",
    "name": "Temple Training",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Before a Lightsaber check, spend a Destiny Point: the attack deals extra damage equal to your ranks in Knowledge (Lore).",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 43
      },
      {
        "book": "Dawn of Rebellion",
        "page": 116
      }
    ],
    "use": {
      "destiny": 1,
      "mentions": [
        "LTSABER",
        "LORE"
      ]
    }
  },
  {
    "key": "TERRIFY",
    "name": "Terrify",
    "ranked": false,
    "activation": "Maneuver",
    "force": true,
    "description": "Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Coercion check, adding [FORCE] up to your Force rating. Pass: 1 target in medium range per [SUCCESS] is disoriented through the end of next round. Spend [ADVANTAGE][ADVANTAGE] to stretch that 1 round for all of them, and [FORCEPOINT] to immobilize one through the end of next round. You gain 1 Conflict at the start of each session while you own this talent.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Coercion"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": true
      },
      "mentions": [
        "COERC"
      ]
    }
  },
  {
    "key": "TERRIFYIMP",
    "name": "Terrify (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": true,
    "description": "Terrify needs only an Average ([DIFFICULTY][DIFFICULTY]) check. Spend [TRIUMPH] from it to stagger one affected target through the end of next round.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      }
    ]
  },
  {
    "key": "TERRKILL",
    "name": "Terrifying Kill",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Right after an attack that takes the target out or gives it a Critical Injury, spend a Destiny Point for this maneuver (normal maneuver limits apply): roll [FORCE] up to your Force rating. Each [FORCEPOINT] spent deals 1 strain to everyone in short range of that target. You gain 1 Conflict at the start of each session while you own this talent.",
    "sources": [
      {
        "book": "Savage Spirits",
        "page": 31
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "THATHOWDONE",
    "name": "That's How It's Done",
    "ranked": true,
    "activation": "Incidental",
    "force": false,
    "description": "After you pass a check, suffer 1 strain: allies in short range, up to your Willpower in number, add [ADVANTAGE] to that same skill until your next turn starts. Each rank past the first extends the reach by one range band.",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 35
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "FORCEALLY",
    "name": "The Force Is My Ally",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per session, suffer 2 strain: take a Force power action in place of a maneuver.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      },
      {
        "book": "Collapse of the Republic",
        "page": 44
      }
    ],
    "use": {
      "limit": "session",
      "strain": {
        "fixed": 2
      }
    }
  },
  {
    "key": "THEREISNOTRY",
    "name": "There Is No Try",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": true,
    "description": "Once per session, before an ally rolls a check, spend a Destiny Point: they pass automatically with exactly 1 [SUCCESS] and nothing else.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 44
      }
    ],
    "use": {
      "limit": "session",
      "destiny": 1
    }
  },
  {
    "key": "THORASS",
    "name": "Thorough Assessment",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, as an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) check with whichever Knowledge skill fits (player and GM agree). Pass: hand out [BOOST] for one check by someone who could use the knowledge, +1 more check per extra [SUCCESS]. Max one per check. Unused ones are lost when the encounter ends.",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 35
      },
      {
        "book": "Desperate Allies",
        "page": 34
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "THROWCRED",
    "name": "Throwing Credits",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "At the start of a session, after the Obligation roll, spend 100 credits: ignore any strain threshold penalty from Obligation. Your own triggered Obligation can still cause story trouble. Think of it as paying off a problem for now, or a night out to forget it.",
    "sources": [
      {
        "book": "Far Horizons",
        "page": 33
      }
    ]
  },
  {
    "key": "TIME2GO",
    "name": "Time to Go",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "Spend a Destiny Point: Move out of turn, as an incidental, to reach cover or get clear of a blast. You do it after learning the blast would hit you, before damage.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Dangerous Covenants",
        "page": 33
      }
    ]
  },
  {
    "key": "TIME2GOIMP",
    "name": "Time to Go (Improved)",
    "ranked": false,
    "activation": "Maneuver",
    "force": false,
    "description": "When you use Time to Go, one ally engaged with you can also take a Move maneuver out of turn, as an incidental, to reach cover or get clear of a blast. They do it after learning the blast would hit them, before damage.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Dangerous Covenants",
        "page": 33
      }
    ]
  },
  {
    "key": "TINK",
    "name": "Tinkerer",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Per rank, give one piece of gear +1 hard point (once per item). If you lose it, move the bonus to a new item.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Rise of the Separatists",
        "page": 43
      },
      {
        "book": "Keeping the Peace",
        "page": 31
      }
    ]
  },
  {
    "key": "TOTHEDEATH",
    "name": "To The Death!",
    "ranked": false,
    "activation": "Active (Maneuver)",
    "force": false,
    "description": "Once per session, as a maneuver: suffer strain up to your Willpower. Each strain adds +10 to Critical Injury rolls you inflict and that you take, until the encounter ends.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 44
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "TOUCH",
    "name": "Touch of Fate",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per session: add [BOOST][BOOST] to one check.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "TOUGH",
    "name": "Toughened",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "+2 wound threshold per rank.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      }
    ]
  },
  {
    "key": "TOUGHIMP",
    "name": "Toughened (Improved)",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: heal wounds equal to your ranks in Toughened.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "MOUNTTRAINED",
    "name": "Trained Mount",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "A rider on this mount adds [BOOST] per rank to Survival checks.",
    "sources": [],
    "use": {
      "mentions": [
        "SURV"
      ]
    }
  },
  {
    "key": "TRANSERR",
    "name": "Translation Error",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per encounter: remove one [DESPAIR] from a social check you make.",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 43
      }
    ],
    "use": {
      "limit": "encounter"
    }
  },
  {
    "key": "TRANSMOG",
    "name": "Transmogrify",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "On crafting checks, add [FORCE] up to your Force rating. Spend [FORCEPOINT] for [SUCCESS], or [FORCEPOINT][FORCEPOINT] for [ADVANTAGE].",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 33
      }
    ]
  },
  {
    "key": "TRICK",
    "name": "Tricky Target",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Vehicles you pilot count as 1 silhouette smaller when attacked (minimum 0).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      }
    ]
  },
  {
    "key": "TRUEAIM",
    "name": "True Aim",
    "ranked": true,
    "activation": "Maneuver",
    "force": false,
    "description": "Once per round, as a maneuver before a ranged attack: get every benefit of aiming, and upgrade the attack once per rank.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "TRUSTNOONE",
    "name": "Trust No One",
    "ranked": false,
    "activation": "Active (Incidental, Out of Turn)",
    "force": false,
    "description": "When a social check targets you, suffer 1 strain: add [FAILURE] to it. If it fails with [DESPAIR], take a maneuver right away, out of turn.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 116
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "TRUSTTHECAPT",
    "name": "Trust the Captain",
    "ranked": true,
    "activation": "Active (Action)",
    "force": false,
    "description": "As an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Leadership check. Pass: for the encounter, allies in short range gain Discipline ranks equal to your ranks in Trust the Captain.",
    "sources": [
      {
        "book": "Dawn of Rebellion",
        "page": 116
      }
    ],
    "use": {
      "check": {
        "skills": [
          "Leadership"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "DISC",
        "LEAD"
      ]
    }
  },
  {
    "key": "TUNEDTHRUST",
    "name": "Tuned Maneuvering Thrusters",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Your Signature Vehicle gets +1 handling per rank.",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 33
      }
    ]
  },
  {
    "key": "TWISTWORD",
    "name": "Twisted Words",
    "ranked": false,
    "activation": "Incidental (Out of Turn)",
    "force": false,
    "description": "When a social check targets you, spend [DESPAIR] or [THREAT][THREAT] from it and suffer 1 strain: the one who made it suffers strain equal to your ranks in Coercion.",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 33
      },
      {
        "book": "Desperate Allies",
        "page": 34
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      }
    }
  },
  {
    "key": "UNARMPARRY",
    "name": "Unarmed Parry",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "You can Parry with no weapon. Unarmed, Parry costs 1 less strain (minimum 1).",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 31
      },
      {
        "book": "No Disintegrations",
        "page": 36
      }
    ]
  },
  {
    "key": "UNCANREAC",
    "name": "Uncanny Reactions",
    "ranked": true,
    "activation": "Passive",
    "force": true,
    "description": "Add [BOOST] per rank to Vigilance checks.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      }
    ],
    "use": {
      "mentions": [
        "VIGIL"
      ]
    }
  },
  {
    "key": "UNCANSENS",
    "name": "Uncanny Senses",
    "ranked": true,
    "activation": "Passive",
    "force": true,
    "description": "Add [BOOST] per rank to Perception checks.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 158
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      }
    ],
    "use": {
      "mentions": [
        "PERC"
      ]
    }
  },
  {
    "key": "UNITYASSAULT",
    "name": "Unity Assault",
    "ranked": false,
    "activation": "Maneuver",
    "force": true,
    "description": "When an attack misses but rolls [TRIUMPH] or [ADVANTAGE][ADVANTAGE][ADVANTAGE], spend it to use, as a maneuver, a Force power action aimed at one or more allies (normal maneuver limits apply).",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      }
    ]
  },
  {
    "key": "UNRELSKEP",
    "name": "Unrelenting Skeptic",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Deception checks against you add [FAILURE] equal to your ranks in Vigilance.",
    "sources": [
      {
        "book": "Endless Vigil",
        "page": 31
      },
      {
        "book": "Far Horizons",
        "page": 33
      }
    ]
  },
  {
    "key": "UNRELSKEPIMP",
    "name": "Unrelenting Skeptic (Improved)",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "When a Deception check against you fails, spend a Destiny Point to add [DESPAIR] to its results after the fact.",
    "sources": [
      {
        "book": "Endless Vigil",
        "page": 31
      },
      {
        "book": "Far Horizons",
        "page": 33
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "UNSTOP",
    "name": "Unstoppable",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "If your Critical Injury roll is 1, or is lowered to 1, you take no injury and none of its effects.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 159
      },
      {
        "book": "Knights of Fate",
        "page": 31
      }
    ]
  },
  {
    "key": "UPANTE",
    "name": "Up the Ante",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Gambling wins pay 10% more per rank.",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 33
      }
    ]
  },
  {
    "key": "UTIL",
    "name": "Utility Belt",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Spend a Destiny Point: pull a small, essential tool of rarity 4 or less from your belt, bag or pockets, one nobody knew you had. No weapons, unless it has Limited Ammo 1.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 159
      },
      {
        "book": "Rise of the Separatists",
        "page": 43
      }
    ],
    "use": {
      "destiny": 1
    }
  },
  {
    "key": "UTILIMP",
    "name": "Utility Belt (Improved)",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Once per session, Utility Belt can produce up to 5 identical items in place of one.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 159
      },
      {
        "book": "Rise of the Separatists",
        "page": 43
      }
    ],
    "use": {
      "limit": "session"
    }
  },
  {
    "key": "UTINNI",
    "name": "Utinni!",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Remove [SETBACK] per rank from checks to find or scavenge gear (Negotiation, Perception or others, GM's call). They take half the time (does not grow with ranks).",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Rise of the Separatists",
        "page": 43
      }
    ],
    "use": {
      "mentions": [
        "NEG",
        "PERC"
      ]
    }
  },
  {
    "key": "VAAPADCONT",
    "name": "Vaapad Control",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "On a Lightsaber attack, suffer 1 strain: downgrade the difficulty once per [LIGHT] Destiny Point in the pool.",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 31
      }
    ],
    "use": {
      "strain": {
        "fixed": 1
      },
      "mentions": [
        "LTSABER"
      ]
    }
  },
  {
    "key": "VALFACT",
    "name": "Valuable Facts",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per encounter, as an action: Average ([DIFFICULTY][DIFFICULTY]) check with whichever Knowledge skill fits (player and GM agree). Pass: add [TRIUMPH] to one later check by an ally this encounter. That check should tie to what you learned, or the player explains why it helps.",
    "sources": [
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      },
      {
        "book": "Rise of the Separatists",
        "page": 43
      },
      {
        "book": "Desperate Allies",
        "page": 34
      }
    ],
    "use": {
      "limit": "encounter"
    }
  },
  {
    "key": "VEHTRAIN",
    "name": "Vehicle Combat Training",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Gain Piloting (Planetary) and Gunnery as career skills.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 159
      },
      {
        "book": "Dawn of Rebellion",
        "page": 116
      }
    ],
    "use": {
      "mentions": [
        "GUNN",
        "PILOTPL"
      ]
    }
  },
  {
    "key": "WALKWALK",
    "name": "Walk the Walk",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Spend a Destiny Point: one hit of a passed Brawl check deals extra damage equal to your ranks in Streetwise.",
    "sources": [
      {
        "book": "Dangerous Covenants",
        "page": 33
      }
    ],
    "use": {
      "destiny": 1,
      "mentions": [
        "BRAWL",
        "SW"
      ]
    }
  },
  {
    "key": "WEAKFOUND",
    "name": "Weak Foundation",
    "ranked": false,
    "activation": "Action",
    "force": false,
    "description": "Once per session, pick a bunker, gun emplacement or other fixed defense (GM approves). As an action: Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Knowledge (Warfare) check. Pass: until the encounter ends, you and every ally add either [ADVANTAGE][ADVANTAGE] or [SUCCESS] (attacker's choice) to attacks on it.",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 31
      }
    ],
    "use": {
      "limit": "session",
      "check": {
        "skills": [
          "Warfare"
        ],
        "char": "",
        "diff": 3,
        "level": "Hard",
        "opposed": false,
        "force": false
      },
      "mentions": [
        "WARF"
      ]
    }
  },
  {
    "key": "WELLREAD",
    "name": "Well Read",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Pick 3 Knowledge skills. They are career skills for good.",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 35
      }
    ]
  },
  {
    "key": "WELLROUND",
    "name": "Well Rounded",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Pick 2 skills. They are career skills for good.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 159
      },
      {
        "book": "Force and Destiny Core Rulebook",
        "page": 153
      }
    ]
  },
  {
    "key": "WELLTRAV",
    "name": "Well Traveled",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Gain Knowledge (Outer Rim) and Knowledge (Core Worlds) as career skills.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 159
      },
      {
        "book": "Collapse of the Republic",
        "page": 44
      },
      {
        "book": "Disciples of Harmony",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "CORE",
        "OUT"
      ]
    }
  },
  {
    "key": "WELLTRAVELED",
    "name": "Well-Traveled",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "Gain Knowledge (Outer Rim) and Knowledge (Core Worlds) as career skills.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 159
      },
      {
        "book": "Collapse of the Republic",
        "page": 44
      },
      {
        "book": "Disciples of Harmony",
        "page": 30
      }
    ],
    "use": {
      "mentions": [
        "CORE",
        "OUT"
      ]
    }
  },
  {
    "key": "WHEEL",
    "name": "Wheel and Deal",
    "ranked": true,
    "activation": "Passive",
    "force": false,
    "description": "Selling legal goods to a legitimate buyer earns 10% more per rank, based on the original sale price.",
    "sources": [
      {
        "book": "Edge of the Empire Core Rulebook",
        "page": 145
      },
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 159
      },
      {
        "book": "Dawn of Rebellion",
        "page": 116
      }
    ]
  },
  {
    "key": "WILLFORCE",
    "name": "Will of the Force",
    "ranked": false,
    "activation": "Incidental",
    "force": true,
    "description": "Once per round, after you fail a check: flip one [DARK] Destiny Point to [LIGHT].",
    "sources": [
      {
        "book": "Rise of the Separatists",
        "page": 43
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "WISEWAR",
    "name": "Wise Warrior",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per round, on a combat check, spend a Destiny Point: roll it with any characteristic.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 30
      }
    ],
    "use": {
      "limit": "round"
    }
  },
  {
    "key": "WISEWARIMP",
    "name": "Wise Warrior (Improved)",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "When you use Wise Warrior, one ally in short range can roll their next combat check before your next turn ends with the characteristic you chose.",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 30
      }
    ]
  },
  {
    "key": "WITCHCRAFT",
    "name": "Witchcraft",
    "ranked": false,
    "activation": "Passive",
    "force": false,
    "description": "You gain Force rating 1. No effect if you already have 1 or more.",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 44
      }
    ]
  },
  {
    "key": "WORKLIKECHARM",
    "name": "Works Like a Charm",
    "ranked": false,
    "activation": "Incidental",
    "force": false,
    "description": "Once per session: roll one skill check with Presence in place of its usual characteristic. Explain how your charm wins through.",
    "sources": [
      {
        "book": "Age of Rebellion Core Rulebook",
        "page": 159
      },
      {
        "book": "Fly Casual",
        "page": 33
      }
    ],
    "use": {
      "limit": "session"
    }
  }
];
