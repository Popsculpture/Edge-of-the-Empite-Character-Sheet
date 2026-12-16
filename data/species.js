window.SW = window.SW || {};
window.SW.species = [
  {
    "key": "aleena",
    "name": "Aleena",
    "brawn": 1,
    "agility": 3,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 8,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 95,
    "special_abilities": [
      "Special Abilities: Start with one rank in Coordination. Max rank 2 in it at creation. Silhouette 0.",
      "Sturdy Frame: Start with one rank in the Durable talent."
    ],
    "free_skill_ranks": [
      {
        "skill": "COORD"
      }
    ],
    "sources": [
      "Nexus of Power: A Sourcebook of Worlds Strong in the Force (Page 98)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "anx",
    "name": "Anx",
    "brawn": 3,
    "agility": 1,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 13,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 85,
    "special_abilities": [
      "Special Abilities: Start with one rank in the Kill with Kindness talent.",
      "Anatomical Knowledge: Start with one rank in the Lethal Blows talent.",
      "Mood Indicator: While your head-crest is uncovered, upgrade the difficulty of your Deception checks once."
    ],
    "free_skill_ranks": [],
    "sources": [
      "Savage Spirits: A Sourcebook for Seekers (Page 18-19)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "aqualish",
    "name": "Aqualish",
    "brawn": 3,
    "agility": 2,
    "intellect": 1,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 8,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Can breathe underwater. Start with one rank in Brawl. Max rank 2 in it at creation.",
      "Sub-Species Options: Pick one sub-species below. Whichever you pick, no skill goes above rank 2 at creation.",
      "Aquala: Start with one rank in Resilience. Remove [SETBACK] added by cold or wet conditions.",
      "Ualaq: Start with one rank in Survival or one rank in Perception. Remove [SETBACK] added by darkness, but add [SETBACK] to Perception checks in bright light.",
      "Quara: Start with one rank in Athletics or one rank in Coercion. Remove [SETBACK] when tracking through natural terrain."
    ],
    "free_skill_ranks": [
      {
        "skill": "BRAWL"
      },
      {
        "oneOf": [
          {
            "label": "Aquala",
            "pick": 1,
            "from": [
              "RESIL"
            ]
          },
          {
            "label": "Ualaq",
            "pick": 1,
            "from": [
              "SURV",
              "PERC"
            ]
          },
          {
            "label": "Quara",
            "pick": 1,
            "from": [
              "ATHL",
              "COERC"
            ]
          }
        ]
      }
    ],
    "sources": [
      "Dangerous Covenants: A Sourcebook for Hired Guns (Page 19-20)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "arcona",
    "name": "Arcona",
    "brawn": 1,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Vigilance. Max rank 2 in it at creation. Remove [SETBACK] added by hot or dry conditions.",
      "Mood Readers: Add [ADVANTAGE] to your Charm and Negotiation checks."
    ],
    "free_skill_ranks": [
      {
        "skill": "VIGIL"
      }
    ],
    "sources": [
      "Far Horizons: A Sourcebook for Colonists (Page 19-20)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "arkanian",
    "name": "Arkanian",
    "brawn": 2,
    "agility": 2,
    "intellect": 3,
    "cunning": 2,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Medicine. Max rank 2 in it at creation.",
      "Dark Vision: Remove up to [SETBACK][SETBACK] added by darkness."
    ],
    "free_skill_ranks": [
      {
        "skill": "MED"
      }
    ],
    "sources": [
      "Disciples of Harmony: A Sourcebook for Consulars (Page 16-17)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "balosar",
    "name": "Balosar",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 3,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Streetwise. Max rank 2 in it at creation.",
      "Antennapalps: Add [ADVANTAGE][ADVANTAGE] to your Vigilance checks."
    ],
    "free_skill_ranks": [
      {
        "skill": "SW"
      }
    ],
    "sources": [
      "Cyphers and Masks: A Sourcebook for Spies (Page 19-20)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "bardottan",
    "name": "Bardottan",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 1,
    "willpower": 3,
    "presence": 2,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 105,
    "special_abilities": [
      "Special Abilities: Start with one rank in Knowledge (Lore). Max rank 2 in it at creation."
    ],
    "free_skill_ranks": [
      {
        "skill": "LORE"
      }
    ],
    "sources": [
      "Nexus of Power: A Sourcebook of Worlds Strong in the Force (Page 98-100)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "besalisk",
    "name": "Besalisk",
    "brawn": 3,
    "agility": 1,
    "intellect": 2,
    "cunning": 1,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 12,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 7,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 85,
    "special_abilities": [
      "Special Abilities: Start with one rank in Resilience. Max rank 2 in it at creation.",
      "Additional Limbs: Gain one extra free maneuver each turn. The limit of two maneuvers a turn still applies."
    ],
    "free_skill_ranks": [
      {
        "skill": "RESIL"
      }
    ],
    "sources": [
      "Special Modifications: A Sourcebook for Technicians (Page 20-21)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "bith",
    "name": "Bith",
    "brawn": 1,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 3,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Perception. Max rank 2 in it at creation.",
      "Sensitive Hearing: Add [BOOST] to Perception checks that rely on hearing. Strain from loud noise (sonic weapons, say) is doubled. Ear protection cancels both."
    ],
    "free_skill_ranks": [
      {
        "skill": "PERC"
      }
    ],
    "sources": [
      "Fully Operational: A Sourcebook for Engineers (Page 18-19)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "bothan",
    "name": "Bothan",
    "brawn": 1,
    "agility": 2,
    "intellect": 2,
    "cunning": 3,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Streetwise. Max rank 2 in it at creation. Also start with one rank in the Convincing Demeanor talent."
    ],
    "free_skill_ranks": [
      {
        "skill": "SW"
      }
    ],
    "sources": [
      "Star Wars Age of Rebellion Roleplaying Game: Core Rulebook (Page 51-52)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "caamasi",
    "name": "Caamasi",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 1,
    "willpower": 3,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in either Charm or Discipline. Max rank 2 in it at creation.",
      "Memnii: Once per session, store one scene or encounter as a perfect memory (a memnis). You can recall any memnis you hold at will, and pass it to a Force-sensitive or to another Caamasi."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "CHARM",
          "DISC"
        ]
      }
    ],
    "sources": [
      "Desperate Allies: A Sourcebook for Diplomats (Page 19-20)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "cerean",
    "name": "Cerean",
    "brawn": 2,
    "agility": 1,
    "intellect": 3,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 13,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Vigilance. Max rank 2 in it at creation.",
      "Binary Processing: Every Knowledge skill is a career skill for you."
    ],
    "free_skill_ranks": [
      {
        "skill": "VIGIL"
      }
    ],
    "sources": [
      "Star Wars Force and Destiny Roleplaying Game: Core Rulebook (Page 54-55)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "chadra_fan",
    "name": "Chadra-Fan",
    "brawn": 1,
    "agility": 3,
    "intellect": 3,
    "cunning": 2,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Silhouette 0. Start with one rank in Mechanics. Max rank 2 in it at creation.",
      "Acute Senses: Remove up to [SETBACK][SETBACK] from your Perception checks."
    ],
    "free_skill_ranks": [
      {
        "skill": "MECH"
      }
    ],
    "sources": [
      "Stay on Target: A Sourcebook for Aces (Page 20-22)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "chagrian",
    "name": "Chagrian",
    "brawn": 2,
    "agility": 1,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 2,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Resilience. Max rank 2 in it at creation.",
      "Amphibious: Breathe underwater with no penalty, and take no movement penalty in water.",
      "Knowledge Specialization: Start with one rank in the Knowledge Specialization talent."
    ],
    "free_skill_ranks": [
      {
        "skill": "RESIL"
      }
    ],
    "sources": [
      "Lead by Example: A Sourcebook for Commanders (Page 19-20)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "chevin",
    "name": "Chevin",
    "brawn": 3,
    "agility": 1,
    "intellect": 2,
    "cunning": 3,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 80,
    "special_abilities": [
      "Special Abilities: Start with one rank in Negotiation. Max rank 2 in it at creation.",
      "Advanced Olfaction: Add [BOOST] to Perception checks that use smell.",
      "Thick Hide: Start with one rank in the Durable talent."
    ],
    "free_skill_ranks": [
      {
        "skill": "NEG"
      }
    ],
    "sources": [
      "Far Horizons: A Sourcebook for Colonists (Page 21-22)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "chiss",
    "name": "Chiss",
    "brawn": 2,
    "agility": 2,
    "intellect": 3,
    "cunning": 2,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Cool. Max rank 2 in it at creation.",
      "Infravision: Remove up to [SETBACK] added by lighting."
    ],
    "free_skill_ranks": [
      {
        "skill": "COOL"
      }
    ],
    "sources": [
      "Enter the Unknown: A Sourcebook for Explorers (Page 20-21)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "clawdite",
    "name": "Clawdite",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 3,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 9,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 95,
    "special_abilities": [
      "Special Abilities: Start with one rank in Resilience. Max rank 2 in it at creation.",
      "Changeling: As an action, suffer 3 strain for an Average ([DIFFICULTY][DIFFICULTY]) Resilience check. Pass: take on the look of a silhouette 1 person you have seen. Spotting the fake is Perception vs your Deception, with [BOOST] or [SETBACK] as the GM sees fit (wrong clothes, or close study of the target's habits)."
    ],
    "free_skill_ranks": [
      {
        "skill": "RESIL"
      }
    ],
    "sources": [
      "No Disintegrations: A Sourcebook for Bounty Hunters (Page 20-22)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "clone",
    "name": "Clone",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Knowledge (Warfare) and one rank in Resilience. Max rank 2 in each at creation.",
      "Kamino Training: Start with one rank in the Physical Training talent."
    ],
    "free_skill_ranks": [
      {
        "skill": "WARF"
      },
      {
        "skill": "RESIL"
      }
    ],
    "sources": [
      "Collapse of the Republic: An Era Sourcebook (Page 11-12)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "corellian_human",
    "name": "Corellian Human",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 110,
    "special_abilities": [
      "Special Abilities: Start with one rank in Piloting (Planetary) or Piloting (Space). You may train Piloting to rank 3 at creation."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "PILOTPL",
          "PILOTSP"
        ]
      }
    ],
    "creation_skill_max": {
      "PILOTPL": 3,
      "PILOTSP": 3
    },
    "sources": [
      "Suns of Fortune: A Sourcebook for the Corellian Sector (Page 93-94)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "cosian",
    "name": "Cosian",
    "brawn": 1,
    "agility": 2,
    "intellect": 3,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 95,
    "special_abilities": [
      "Special Abilities: Start with one rank in Knowledge (Lore). Max rank 2 in it at creation.",
      "Strong Backed: Encumbrance threshold 10 + Brawn."
    ],
    "free_skill_ranks": [
      {
        "skill": "LORE"
      }
    ],
    "sources": [
      "Disciples of Harmony: A Sourcebook for Consulars (Page 18-19)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "dathomirian",
    "name": "Dathomirian",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Coercion and one rank in Survival. Max rank 2 in each at creation.",
      "Harsh Upbringing: Start with one rank in the Outdoorsman talent."
    ],
    "free_skill_ranks": [
      {
        "skill": "COERC"
      },
      {
        "skill": "SURV"
      }
    ],
    "sources": [
      "Collapse of the Republic: An Era Sourcebook (Page 12-13)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "devaronian",
    "name": "Devaronian",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 3,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 95,
    "special_abilities": [
      "Special Abilities: Start with one rank in Survival or Deception. Max rank 2 in it at creation.",
      "Resilient Metabolism: Add [SUCCESS] to your Resilience checks."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "SURV",
          "DECEP"
        ]
      }
    ],
    "sources": [
      "No Disintegrations: A Sourcebook for Bounty Hunters (Page 23-24)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "dowutin",
    "name": "Dowutin",
    "brawn": 3,
    "agility": 1,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 15,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 8,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 85,
    "special_abilities": [
      "Special Abilities: Start with one rank in Resilience. Max rank 2 in it at creation.",
      "Large: Pick silhouette 1 or 2 at creation.",
      "Immovable: When you would be immobilized, knocked prone or moved against your will, suffer 3 strain (1 at silhouette 2) as an out-of-turn incidental to ignore it."
    ],
    "free_skill_ranks": [
      {
        "skill": "RESIL"
      }
    ],
    "sources": [
      "Knights of Fate: A Sourcebook for Warriors(Page 18-19)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "drabatan",
    "name": "Drabatan",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 1,
    "willpower": 2,
    "presence": 3,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in either Charm or Leadership. Max rank 2 in it at creation.",
      "Big Noise: On a Leadership or Coercion check, spend [ADVANTAGE][ADVANTAGE] to reach one extra character, or to reach one range band farther."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "CHARM",
          "LEAD"
        ]
      }
    ],
    "sources": [
      "Dawn of Rebellion: An Era Sourcebook (Page 92-93)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "drall",
    "name": "Drall",
    "brawn": 1,
    "agility": 1,
    "intellect": 4,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 8,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 12,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Knowledge (Education). Max rank 2 in it at creation. When you give skilled assistance, also add [BOOST]."
    ],
    "free_skill_ranks": [
      {
        "skill": "EDU"
      }
    ],
    "sources": [
      "Suns of Fortune: A Sourcebook for the Corellian Sector (Page 90-91)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "dressellian",
    "name": "Dressellian",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 1,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 110,
    "special_abilities": [
      "Special Abilities: Start with one rank in Survival. Max rank 2 in it at creation.",
      "Primitive: Upgrade the difficulty of checks with advanced technology (anything not found on your homeworld) once. The GM may waive this for gear you have used a long time. Pay 10 XP at creation to drop this for good."
    ],
    "free_skill_ranks": [
      {
        "skill": "SURV"
      }
    ],
    "sources": [
      "Stay on Target: A Sourcebook for Aces (Page 22-23)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "droid",
    "name": "Droid",
    "brawn": 1,
    "agility": 1,
    "intellect": 1,
    "cunning": 1,
    "willpower": 1,
    "presence": 1,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 175,
    "special_abilities": [
      "Special Abilities: You never eat, sleep or breathe, and poisons and toxins do not affect you. Droids have a cybernetic implant cap of 6 instead of Brawn. After choosing a career, train six of its eight career skills (not four). After choosing a specialization, train three of its four bonus skills (not two).",
      "Inorganic: Bacta, stimpacks and Medicine do not heal you. You still heal by resting. Others repair you with Mechanics, at the same difficulties as Medicine, and repair patches work like stimpacks. Start with one rank in the Enduring talent.",
      "Mechanical Being: You can never gain a Force rating or use Force powers, and mind-affecting Force powers do not work on you."
    ],
    "free_skill_ranks": [],
    "career_skill_picks": 6,
    "spec_skill_picks": 3,
    "sources": [
      "Star Wars Age of Rebellion Roleplaying Game: Core Rulebook (Page 53-54)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "dug",
    "name": "Dug",
    "brawn": 2,
    "agility": 3,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 8,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Brawl. Max rank 2 in it at creation.",
      "Born to Ride: Start with one rank in the Defensive Driving talent."
    ],
    "free_skill_ranks": [
      {
        "skill": "BRAWL"
      }
    ],
    "sources": [
      "Special Modifications: A Sourcebook for Technicians (Page 22-24)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "duros",
    "name": "Duros",
    "brawn": 1,
    "agility": 2,
    "intellect": 3,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Piloting (Space). Max rank 2 in it at creation.",
      "Intuitive Navigation: Add [ADVANTAGE] to your Astrogation checks."
    ],
    "free_skill_ranks": [
      {
        "skill": "PILOTSP"
      }
    ],
    "sources": [
      "Star Wars Age of Rebellion Roleplaying Game: Core Rulebook (Page 55)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "elom",
    "name": "Elom",
    "brawn": 3,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 9,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Resilience. Max rank 2 in it at creation.",
      "Digging Claws: Spend a maneuver to dig, then a move maneuver to pass through loose soil or similar ground. The GM may let it leave a low tunnel others can use."
    ],
    "free_skill_ranks": [
      {
        "skill": "RESIL"
      }
    ],
    "sources": [
      "Forged in Battle: A Sourcebook for Soldiers (Page 18-21)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "elomin",
    "name": "Elomin",
    "brawn": 2,
    "agility": 2,
    "intellect": 3,
    "cunning": 2,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 105,
    "special_abilities": [
      "Special Abilities: Start with one rank in Charm and one rank in Knowledge (Education). Max rank 2 in each at creation."
    ],
    "free_skill_ranks": [
      {
        "skill": "CHARM"
      },
      {
        "skill": "EDU"
      }
    ],
    "sources": [
      "Forged in Battle: A Sourcebook for Soldiers (Page 18-21)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "ewok",
    "name": "Ewok",
    "brawn": 1,
    "agility": 2,
    "intellect": 2,
    "cunning": 3,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 120,
    "special_abilities": [
      "Special Abilities: Silhouette 0. Start with one rank in either Stealth or Survival. Max rank 2 in it at creation.",
      "Acute Senses: Add [BOOST] to Perception and Vigilance checks.",
      "Low-Tech Users: Upgrade the difficulty of checks with advanced technology from off your homeworld once. The GM may waive this for gear you have used a long time. With GM approval, pay 10 XP to drop it."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "STEAL",
          "SURV"
        ]
      }
    ],
    "sources": [
      "Allies and Adversaries: The Essential Collection of Heroes and Villains (Page 119)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "falleen",
    "name": "Falleen",
    "brawn": 1,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 3,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 12,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Charm. Max rank 2 in it at creation.",
      "Beguiling Pheromones: As an incidental, once per check, suffer 2 strain to upgrade the ability of a Charm, Deception or Negotiation check once against a living being in short range. No effect on targets in breath masks or that do not breathe."
    ],
    "free_skill_ranks": [
      {
        "skill": "CHARM"
      }
    ],
    "sources": [
      "Fly Casual: A Sourcebook for Smugglers (Page 18-20)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "gand",
    "name": "Gand",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 1,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Discipline. Max rank 2 in it at creation.",
      "Ammonia Breathers: Choose at creation. Lungless: immune to suffocation (vacuum wounds still apply). With lungs: start with an ammonia respirator, treat oxygen as a dangerous atmosphere (rating 8), and gain +10 starting XP."
    ],
    "free_skill_ranks": [
      {
        "skill": "DISC"
      }
    ],
    "sources": [
      "Endless Vigil: A Sourcebook for Sentinels (Page 18-20)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "gank",
    "name": "Gank",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 110,
    "special_abilities": [
      "Special Abilities: Start with one rank in Coercion or Vigilance. Max rank 2 in it at creation.",
      "Cyborg: Start with up to two cybernetics worth up to 5,000 credits in total; credits from extra Obligation at creation can add to that budget. Ganks have a cybernetic implant cap of 3 plus Brawn."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "COERC",
          "VIGIL"
        ]
      }
    ],
    "sources": [
      "Lords of Nal Hutta: A Sourcebook for Hutt Space (Page 95-96)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "geonosian",
    "name": "Geonosian",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 1,
    "willpower": 1,
    "presence": 1,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 9,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 140,
    "special_abilities": [
      "Special Abilities: Start with one rank in a skill of your choice. Max rank 2 in it at creation.",
      "Industrious: When you assist, also add [BOOST] and heal 1 strain.",
      "Winged: You can fly."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": "any"
      }
    ],
    "sources": [
      "Rise of the Separatists: An Era Sourcebook (Page 12-13)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "gigoran",
    "name": "Gigoran",
    "brawn": 3,
    "agility": 2,
    "intellect": 1,
    "cunning": 2,
    "willpower": 2,
    "presence": 3,
    "wound_threshold": 12,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Brawl. Max rank 2 in it at creation.",
      "Adapted to the Cold: Remove [SETBACK] added by cold or snow.",
      "Low-Tech: Upgrade the difficulty once on Mechanics checks with advanced technology."
    ],
    "free_skill_ranks": [
      {
        "skill": "BRAWL"
      }
    ],
    "sources": [
      "Dawn of Rebellion: An Era Sourcebook (Page 93-94)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "gossam",
    "name": "Gossam",
    "brawn": 1,
    "agility": 2,
    "intellect": 2,
    "cunning": 3,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Deception. Max rank 2 in it at creation.",
      "Small: Silhouette 0."
    ],
    "free_skill_ranks": [
      {
        "skill": "DECEP"
      }
    ],
    "sources": [
      "Desperate Allies: A Sourcebook for Diplomats (Page 22-23)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "gotal",
    "name": "Gotal",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 3,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 8,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Perception. Max rank 2 in it at creation.",
      "Energy Sensitivity: Once per encounter, as a maneuver, sense every living being in short range and its current mood."
    ],
    "free_skill_ranks": [
      {
        "skill": "PERC"
      }
    ],
    "sources": [
      "Fly Casual: A Sourcebook for Smugglers (Page 21-22)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "gran",
    "name": "Gran",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 1,
    "willpower": 2,
    "presence": 3,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 9,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Charm or Negotiation. Max rank 2 in it at creation.",
      "Enhanced Vision: On ranged combat and Perception checks, remove up to [SETBACK][SETBACK] from surroundings or concealment (not from defense)."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "CHARM",
          "NEG"
        ]
      }
    ],
    "sources": [
      "Far Horizons: A Sourcebook for Colonists (Page 22-23)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "gungan",
    "name": "Gungan",
    "brawn": 2,
    "agility": 2,
    "intellect": 1,
    "cunning": 2,
    "willpower": 2,
    "presence": 3,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Athletics. Max rank 2 in it at creation.",
      "Amphibious: Breathe underwater with no penalty, and take no movement penalty in water."
    ],
    "free_skill_ranks": [
      {
        "skill": "ATHL"
      }
    ],
    "sources": [
      "Nexus of Power: A Sourcebook of Worlds Strong in the Force (Page 101)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "harch",
    "name": "Harch",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 3,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 75,
    "special_abilities": [
      "Special Abilities: Start with one rank in Perception. Max rank 2 in it at creation.",
      "Additional Limbs: Gain one extra free maneuver each turn. The limit of two maneuvers a turn still applies.",
      "Venomous Fangs: Your Brawl attacks have Stun 3."
    ],
    "free_skill_ranks": [
      {
        "skill": "PERC"
      }
    ],
    "sources": [
      "Collapse of the Republic: An Era Sourcebook (Page 14-15)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "human",
    "name": "Human",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 110,
    "special_abilities": [
      "Special Abilities: Start with one rank each in two different non-career skills you choose. Max rank 2 in each at creation."
    ],
    "free_skill_ranks": [
      {
        "pick": 2,
        "from": "noncareer"
      }
    ],
    "sources": [
      "Star Wars Force and Destiny Roleplaying Game: Core Rulebook (Page 55-57)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "hutt",
    "name": "Hutt",
    "brawn": 3,
    "agility": 1,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 2,
    "wound_threshold": 13,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 70,
    "special_abilities": [
      "Special Abilities: Start with one rank in the Enduring talent and one rank in the Nobody's Fool talent. Start with one rank in Coercion or Discipline. Max rank 2 in it at creation.",
      "Ponderous: At most one of your maneuvers each turn can be spent moving."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "COERC",
          "DISC"
        ]
      }
    ],
    "sources": [
      "Lords of Nal Hutta: A Sourcebook for Hutt Space (Page 94)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "iakaru",
    "name": "Iakaru",
    "brawn": 2,
    "agility": 3,
    "intellect": 2,
    "cunning": 2,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Piloting (Space). Max rank 2 in it at creation.",
      "Brachiation: Jungle and similar terrain does not slow you. Add [BOOST] to Athletics and Coordination checks to climb, swing or balance."
    ],
    "free_skill_ranks": [
      {
        "skill": "PILOTSP"
      }
    ],
    "sources": [
      "Dawn of Rebellion: An Era Sourcebook (Page 94-95)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "iktotchi",
    "name": "Iktotchi",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 1,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 12,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Vigilance. Max rank 2 in it at creation.",
      "Precognition: The GM may grant you glimpses of the future. On an Initiative check, spend [TRIUMPH] to take a free maneuver, or let an ally in short range take one, before the encounter starts."
    ],
    "free_skill_ranks": [
      {
        "skill": "VIGIL"
      }
    ],
    "sources": [
      "Keeping the Peace: A Sourcebook for Guardians (Page 18-19)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "ishi_tib",
    "name": "Ishi Tib",
    "brawn": 2,
    "agility": 2,
    "intellect": 3,
    "cunning": 2,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 12,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Discipline. Max rank 2 in it at creation.",
      "Amphibious: Breathe underwater with no penalty, and take no movement penalty in water.",
      "Water Dependence: Wound threshold -2 until you are soaked in salt water, if 24 hours pass without it."
    ],
    "free_skill_ranks": [
      {
        "skill": "DISC"
      }
    ],
    "sources": [
      "Lead by Example: A Sourcebook for Commanders (Page 21-22)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "ithorian",
    "name": "Ithorian",
    "brawn": 2,
    "agility": 1,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 2,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 12,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Survival. Max rank 2 in it at creation.",
      "Ithorian Bellow: A natural attack you can use for 3 strain each time (Resilience; Damage 6; Critical 4; Range [Short]; Blast 3, Concussive 1, Slow-Firing 2, Stun Damage)."
    ],
    "free_skill_ranks": [
      {
        "skill": "SURV"
      }
    ],
    "sources": [
      "Savage Spirits: A Sourcebook for Seekers (Page 20-21)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "jawa",
    "name": "Jawa",
    "brawn": 1,
    "agility": 2,
    "intellect": 2,
    "cunning": 3,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 8,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 8,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 120,
    "special_abilities": [
      "Special Abilities: Start with one rank in Negotiation or Skulduggery. Max rank 2 in it at creation.",
      "Clever Negotiators: Use Cunning in place of Presence for Negotiation checks."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "NEG",
          "SKUL"
        ]
      }
    ],
    "sources": [
      "Allies and Adversaries: The Essential Collection of Heroes and Villains (Page 92)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "kalleran",
    "name": "Kalleran",
    "brawn": 3,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 8,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 12,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Streetwise. Max rank 2 in it at creation.",
      "Hypersensitive Antennae: Start with the Heightened Awareness talent."
    ],
    "free_skill_ranks": [
      {
        "skill": "SW"
      }
    ],
    "sources": [
      "No Disintegrations: A Sourcebook for Bounty Hunters (Page 25-26)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "kaminoan",
    "name": "Kaminoan",
    "brawn": 1,
    "agility": 2,
    "intellect": 3,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Medicine. Max rank 2 in it at creation. Also start with one rank in the Researcher talent.",
      "Expressionless: Add [SETBACK] to your Charm checks. Others add [SETBACK] to social checks that target you."
    ],
    "free_skill_ranks": [
      {
        "skill": "MED"
      }
    ],
    "sources": [
      "Rise of the Separatists: An Era Sourcebook (Page 14-15)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "karkarodon",
    "name": "Karkarodon",
    "brawn": 3,
    "agility": 2,
    "intellect": 1,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 12,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Athletics. Max rank 2 in it at creation.",
      "Amphibious: Breathe underwater with no penalty, and take no movement penalty in water.",
      "Jaws: Your Brawl attacks deal +1 damage with Critical 3."
    ],
    "free_skill_ranks": [
      {
        "skill": "ATHL"
      }
    ],
    "sources": [
      "Collapse of the Republic: An Era Sourcebook (Page 15-16)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "kel_dor",
    "name": "Kel Dor",
    "brawn": 1,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Knowledge (Education). Max rank 2 in it at creation.",
      "Dark Vision: Remove up to [SETBACK][SETBACK] added by darkness.",
      "Atmospheric Requirement: Off your homeworld you need a mask to breathe and see. Start with an antitox breath mask; oxygen is a dangerous atmosphere for you (rating 8). You last up to five minutes in vacuum before it affects you."
    ],
    "free_skill_ranks": [
      {
        "skill": "EDU"
      }
    ],
    "sources": [
      "Star Wars Force and Destiny Roleplaying Game: Core Rulebook (Page 57-58)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "klatooinian",
    "name": "Klatooinian",
    "brawn": 2,
    "agility": 3,
    "intellect": 2,
    "cunning": 2,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in either Brawl or Ranged (Heavy) or Ranged (Light), plus one rank in a non-career skill you choose. Max rank 2 in each at creation."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "BRAWL",
          "RANGHVY",
          "RANGLT"
        ]
      },
      {
        "pick": 1,
        "from": "noncareer"
      }
    ],
    "sources": [
      "Dangerous Covenants: A Sourcebook for Hired Guns (Page 20-22)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "kubaz",
    "name": "Kubaz",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 1,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Stealth or Survival. Max rank 2 in it at creation.",
      "Enhanced Vision: On ranged combat and Perception checks, remove up to [SETBACK][SETBACK] from concealment or surroundings (not from defense)."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "STEAL",
          "SURV"
        ]
      }
    ],
    "sources": [
      "Cyphers and Masks: A Sourcebook for Spies (Page 20-21)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "kyuzo",
    "name": "Kyuzo",
    "brawn": 2,
    "agility": 3,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Coordination. Max rank 2 in it at creation.",
      "Dense Musculature: Once per round, as a maneuver, suffer 3 strain to leap up or across to any spot within medium range."
    ],
    "free_skill_ranks": [
      {
        "skill": "COORD"
      }
    ],
    "sources": [
      "Forged in Battle: A Sourcebook for Soldiers (Page 22-24)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "lannik",
    "name": "Lannik",
    "brawn": 2,
    "agility": 1,
    "intellect": 3,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 8,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 12,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Streetwise. Max rank 2 in it at creation.",
      "Indomitable: Remove up to [SETBACK][SETBACK] added by Critical Injuries, fear or being disoriented."
    ],
    "free_skill_ranks": [
      {
        "skill": "SW"
      }
    ],
    "sources": [],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "lasat",
    "name": "Lasat",
    "brawn": 3,
    "agility": 3,
    "intellect": 2,
    "cunning": 1,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 12,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in either Brawl or Knowledge (Lore). Max rank 2 in it at creation.",
      "Prehensile Feet: Move along walls as if they were floors."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "BRAWL",
          "LORE"
        ]
      }
    ],
    "sources": [
      "Allies and Adversaries: The Essential Collection of Heroes and Villains (Page 19)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "mandalorian_human",
    "name": "Mandalorian Human",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 105,
    "special_abilities": [
      "Special Abilities: Start with either one rank in a combat skill you choose, or one rank each in two Knowledge skills you choose. Max rank 2 in each at creation."
    ],
    "free_skill_ranks": [
      {
        "oneOf": [
          {
            "pick": 1,
            "from": "Combat"
          },
          {
            "pick": 2,
            "from": "Knowledge"
          }
        ]
      }
    ],
    "sources": [
      "Friends Like These: Adventure Module (Page 7-8)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "melitto",
    "name": "Melitto",
    "brawn": 3,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Perception. Max rank 2 in it at creation.",
      "Sightless Vision: You sense your surroundings without light. Darkness and other sight penalties never affect your combat or Perception checks.",
      "Reliant on Toxins: Off your homeworld you wear a free respirator. Normal air is a corrosive atmosphere for you (rating 6)."
    ],
    "free_skill_ranks": [
      {
        "skill": "PERC"
      }
    ],
    "sources": [
      "Cyphers and Masks: A Sourcebook for Spies (Page 21-23)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "mikkian",
    "name": "Mikkian",
    "brawn": 1,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Discipline. Max rank 2 in it at creation.",
      "Sensory Tendrils: Add [BOOST] to your Perception checks."
    ],
    "free_skill_ranks": [
      {
        "skill": "DISC"
      }
    ],
    "sources": [
      "Knights of Fate: A Sourcebook for Warriors(Page 20-21)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "mirialan",
    "name": "Mirialan",
    "brawn": 2,
    "agility": 3,
    "intellect": 2,
    "cunning": 1,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Discipline and one rank in Cool. Max rank 2 in each at creation."
    ],
    "free_skill_ranks": [
      {
        "skill": "DISC"
      },
      {
        "skill": "COOL"
      }
    ],
    "sources": [
      "Star Wars Force and Destiny Roleplaying Game: Core Rulebook (Page 58-59)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "mon_calamari",
    "name": "Mon Calamari",
    "brawn": 2,
    "agility": 2,
    "intellect": 3,
    "cunning": 1,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Knowledge (Education). Max rank 2 in it at creation.",
      "Amphibious: Breathe underwater with no penalty, and take no movement penalty in water."
    ],
    "free_skill_ranks": [
      {
        "skill": "EDU"
      }
    ],
    "sources": [
      "Star Wars Age of Rebellion Roleplaying Game: Core Rulebook (Page 59)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "mustafarian",
    "name": "Mustafarian",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Remove up to [SETBACK][SETBACK] from checks to resist heat or dry conditions."
    ],
    "subspecies": [
      {
        "key": "northern",
        "label": "Northern",
        "special_abilities": [
          "Northern Mustafarian: Start with one rank in the Eye for Detail talent."
        ]
      },
      {
        "key": "southern",
        "label": "Southern",
        "special_abilities": [
          "Southern Mustafarian: Start with one rank in the Enduring talent."
        ]
      }
    ],
    "free_skill_ranks": [],
    "sources": [
      "Special Modifications: A Sourcebook for Technicians (Page 24-26)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "muun",
    "name": "Muun",
    "brawn": 2,
    "agility": 2,
    "intellect": 3,
    "cunning": 3,
    "willpower": 1,
    "presence": 1,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 9,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Knowledge (Education) and one rank in Knowledge (Core Worlds). Max rank 2 in each at creation.",
      "Deep Pockets: Start with 1,000 extra credits, which you cannot spend during creation."
    ],
    "free_skill_ranks": [
      {
        "skill": "EDU"
      },
      {
        "skill": "CORE"
      }
    ],
    "sources": [
      "Endless Vigil: A Sourcebook for Sentinels (Page 20-21)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "nautolan",
    "name": "Nautolan",
    "brawn": 3,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 9,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Athletics. Max rank 2 in it at creation.",
      "Amphibious: Breathe underwater with no penalty, and take no movement penalty in water."
    ],
    "free_skill_ranks": [
      {
        "skill": "ATHL"
      }
    ],
    "sources": [
      "Star Wars Force and Destiny Roleplaying Game: Core Rulebook (Page 59)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "neimoidian",
    "name": "Neimoidian",
    "brawn": 1,
    "agility": 2,
    "intellect": 3,
    "cunning": 3,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 9,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in either Deception or Negotiation. Max rank 2 in it at creation."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "DECEP",
          "NEG"
        ]
      }
    ],
    "sources": [
      "Desperate Allies: A Sourcebook for Diplomats (Page 20-22)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "nikto",
    "name": "Nikto",
    "brawn": 3,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [],
    "subspecies": [
      {
        "key": "red",
        "label": "Red",
        "special_abilities": [
          "Red Nikto: Start with one rank in Resilience. Max rank 2 in it at creation. Remove [SETBACK] added by heat or dry conditions."
        ],
        "free_skill_ranks": [
          {
            "skill": "RESIL"
          }
        ]
      },
      {
        "key": "green",
        "label": "Green",
        "special_abilities": [
          "Green Nikto: Start with one rank in Coordination. Max rank 2 in it at creation. Add [BOOST] to Athletics checks to climb trees or anything else your claws can dig into.",
          "Claws: Your Brawl attacks deal +1 damage with Critical 3."
        ],
        "free_skill_ranks": [
          {
            "skill": "COORD"
          }
        ]
      },
      {
        "key": "mountain",
        "label": "Mountain",
        "special_abilities": [
          "Mountain Nikto: Start with one rank in Survival. Max rank 2 in it at creation. Start with one rank in the Natural Outdoorsman talent."
        ],
        "free_skill_ranks": [
          {
            "skill": "SURV"
          }
        ]
      },
      {
        "key": "pale",
        "label": "Pale",
        "special_abilities": [
          "Pale Nikto: Start with one rank in Athletics. Max rank 2 in it at creation.",
          "Swimmer: Take no movement penalty in water. Hold your breath for rounds equal to twice your Brawn before you start to drown."
        ],
        "free_skill_ranks": [
          {
            "skill": "ATHL"
          }
        ]
      },
      {
        "key": "southern",
        "label": "Southern",
        "special_abilities": [
          "Southern Nikto: Start with one rank in Perception. Max rank 2 in it at creation. Add [BOOST] to Perception and Vigilance checks to hear something."
        ],
        "free_skill_ranks": [
          {
            "skill": "PERC"
          }
        ]
      }
    ],
    "free_skill_ranks": [],
    "sources": [
      "Lords of Nal Hutta: A Sourcebook for Hutt Space (Page 96-98)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "pantoran",
    "name": "Pantoran",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 1,
    "presence": 3,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 110,
    "special_abilities": [
      "Special Abilities: Start with one rank in either Cool or Negotiation. Max rank 2 in it at creation.",
      "Tundra Dwellers: Remove [SETBACK] added by cold."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "COOL",
          "NEG"
        ]
      }
    ],
    "sources": [
      "Endless Vigil: A Sourcebook for Sentinels (Page 22-23)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "pau_an",
    "name": "Pau'an",
    "brawn": 1,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 2,
    "wound_threshold": 12,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 8,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 95,
    "special_abilities": [
      "Special Abilities: Start with one rank in Negotiation or Coercion. Max rank 2 in it at creation.",
      "Sensitive Hearing: With your earpieces in, add [BOOST] to Perception and Vigilance checks. Without them, add [THREAT] to those checks instead."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "NEG",
          "COERC"
        ]
      }
    ],
    "sources": [
      "Disciples of Harmony: A Sourcebook for Consulars (Page 19-20)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "phydolon",
    "name": "Phydolon",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 1,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Cool or Discipline. Max rank 2 in it at creation.",
      "Symbiotic Resilience: Each night's rest heals 1 more wound than normal. You may try to recover from one Critical Injury after a night's rest rather than a week.",
      "Symbiont Isolation: With no other Phydolon present, recover 1 less strain after an encounter (minimum 1)."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "COOL",
          "DISC"
        ]
      }
    ],
    "sources": [
      "Knights of Fate: A Sourcebook for Warriors(Page 21-22)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "polis_massan",
    "name": "Polis Massan",
    "brawn": 1,
    "agility": 2,
    "intellect": 3,
    "cunning": 2,
    "willpower": 3,
    "presence": 1,
    "wound_threshold": 8,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Medicine. Max rank 2 in it at creation.",
      "No Vocal Chords: Most Polis Massans cannot speak aloud. Pay 10 starting XP to be one of the rare ones who can.",
      "Telepathy: Speak mind to mind with anyone in short range; everyone in short range hears it. To talk privately, you must be engaged with the listener."
    ],
    "free_skill_ranks": [
      {
        "skill": "MED"
      }
    ],
    "sources": [
      "Strongholds of Resistance: A Sourcebook of Alliance Worlds (Page 98-99)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "quarren",
    "name": "Quarren",
    "brawn": 2,
    "agility": 2,
    "intellect": 1,
    "cunning": 2,
    "willpower": 3,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 8,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 95,
    "special_abilities": [
      "Special Abilities: Start with one rank in Negotiation. Max rank 2 in it at creation.",
      "Amphibious: Breathe underwater with no penalty, and take no movement penalty in water.",
      "Ink Spray: Once per encounter, as an out-of-turn incidental, suffer 2 strain to add [SETBACK] to a combat check by someone in short range ([SETBACK][SETBACK][SETBACK] underwater)."
    ],
    "free_skill_ranks": [
      {
        "skill": "NEG"
      }
    ],
    "sources": [
      "Strongholds of Resistance: A Sourcebook of Alliance Worlds (Page 100-101)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "quermian",
    "name": "Quermian",
    "brawn": 1,
    "agility": 2,
    "intellect": 3,
    "cunning": 2,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 85,
    "special_abilities": [
      "Special Abilities: Start with one rank in Perception. Max rank 2 in it at creation.",
      "Additional Limbs: Gain one extra free maneuver each turn. The limit of two maneuvers a turn still applies."
    ],
    "free_skill_ranks": [
      {
        "skill": "PERC"
      }
    ],
    "sources": [
      "Savage Spirits: A Sourcebook for Seekers (Page 21-23)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "rodian",
    "name": "Rodian",
    "brawn": 2,
    "agility": 3,
    "intellect": 2,
    "cunning": 2,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Survival. Max rank 2 in it at creation. Start with one rank in the Expert Tracker talent."
    ],
    "free_skill_ranks": [
      {
        "skill": "SURV"
      }
    ],
    "sources": [
      "Star Wars Edge of the Empire Roleplaying Game: Core Rulebook (Page 49-50)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "sakiyan",
    "name": "Sakiyan",
    "brawn": 2,
    "agility": 2,
    "intellect": 3,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 8,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 80,
    "special_abilities": [
      "Special Abilities: Start with one rank in Perception or Vigilance. Max rank 2 in it at creation. Also start with one rank in the Expert Tracker talent."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "PERC",
          "VIGIL"
        ]
      }
    ],
    "sources": [
      "Lords of Nal Hutta: A Sourcebook for Hutt Space (Page 98-99)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "sathari",
    "name": "Sathari",
    "brawn": 1,
    "agility": 3,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 8,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Coordination. Max rank 2 in it at creation.",
      "Glider: While conscious you take no falling damage from any height, and you can glide across small gaps as you fall."
    ],
    "free_skill_ranks": [
      {
        "skill": "COORD"
      }
    ],
    "sources": [
      "Chronicles of the Gatekeeper: Adventure Module (Page 15)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "selonian",
    "name": "Selonian",
    "brawn": 2,
    "agility": 3,
    "intellect": 2,
    "cunning": 1,
    "willpower": 3,
    "presence": 1,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 80,
    "special_abilities": [
      "Special Abilities: Start with one rank in Coordination. Max rank 2 in it at creation. Remove all [SETBACK] added by darkness, though you cannot see in total darkness.",
      "Tail: A Brawl weapon that is always equipped and adds your Brawn (Brawl; Damage +1; Critical 5; Range [Engaged]; Disorient 2, Knockdown). Knockdown triggers on one [ADVANTAGE]; larger targets still cost extra."
    ],
    "free_skill_ranks": [
      {
        "skill": "COORD"
      }
    ],
    "sources": [
      "Suns of Fortune: A Sourcebook for the Corellian Sector (Page 91-93)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "shistavanen",
    "name": "Shistavanen",
    "brawn": 2,
    "agility": 3,
    "intellect": 3,
    "cunning": 2,
    "willpower": 1,
    "presence": 1,
    "wound_threshold": 12,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 80,
    "special_abilities": [
      "Special Abilities: Start with one rank in either Brawl or Survival. Max rank 2 in it at creation.",
      "Hunter's Instincts: You may roll Survival for Initiative in place of Cool or Vigilance."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "BRAWL",
          "SURV"
        ]
      }
    ],
    "sources": [
      "Forged in Battle: A Sourcebook for Soldiers (Page 24-26)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "skakoan",
    "name": "Skakoan",
    "brawn": 2,
    "agility": 2,
    "intellect": 3,
    "cunning": 1,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 8,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 80,
    "special_abilities": [
      "Special Abilities: Start with one rank in Knowledge (Education) and one rank in Mechanics. Max rank 2 in each at creation.",
      "Methane Breather: Start with a methane pressure suit that never runs out (armor: +2 soak, encumbrance 3, 3 hard points; only you can wear it; replacements only on Skako, priced like laminate armor). Normal air is a corrosive atmosphere for you (rating 6)."
    ],
    "free_skill_ranks": [
      {
        "skill": "EDU"
      },
      {
        "skill": "MECH"
      }
    ],
    "sources": [
      "Fully Operational: A Sourcebook for Engineers (Page 21-23)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "thisspiasian",
    "name": "Thisspiasian",
    "brawn": 2,
    "agility": 3,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 8,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Discipline. Max rank 2 in it at creation.",
      "Rest and Meditation: Two hours of sleep heals all your strain (once a day). Once per session, meditate for ten minutes to heal strain equal to twice your ranks in Discipline."
    ],
    "free_skill_ranks": [
      {
        "skill": "DISC"
      }
    ],
    "sources": [
      "Unlimited Power: A Sourcebook for Mystics (Page 18-20)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "tholothian",
    "name": "Tholothian",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 95,
    "special_abilities": [
      "Special Abilities: Start with one rank in Knowledge (Xenology). Max rank 2 in it at creation.",
      "Cultural Adopters: Add [ADVANTAGE] to social checks with anyone who is not Tholothian.",
      "Natural Roots: Heal 1 extra strain when you recover strain out in the wild or in nature."
    ],
    "free_skill_ranks": [
      {
        "skill": "XEN"
      }
    ],
    "sources": [
      "Unlimited Power: A Sourcebook for Mystics (Page 20-22)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "tognath",
    "name": "Tognath",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 1,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 9,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 95,
    "special_abilities": [
      "Special Abilities: Implants and eye lenses give one free rank each in Coordination and Perception. Max rank 2 in each at creation. These count as 1 cybernetic implant against your cap.",
      "Primitive Nerves: Add [SETBACK][SETBACK] to Coercion checks that target you.",
      "Atmospheric Requirement: Off your homeworld you need a breathing mask; start with one. Oxygen is a corrosive atmosphere for you (rating 5). You last up to five minutes in vacuum before it affects you."
    ],
    "free_skill_ranks": [
      {
        "skill": "COORD"
      },
      {
        "skill": "PERC"
      }
    ],
    "sources": [
      "Dawn of Rebellion: An Era Sourcebook (Page 96-97)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "togruta",
    "name": "Togruta",
    "brawn": 1,
    "agility": 2,
    "intellect": 2,
    "cunning": 3,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Perception. Max rank 2 in it at creation.",
      "Pack Instincts: When you assist, give [BOOST][BOOST] instead of [BOOST]."
    ],
    "free_skill_ranks": [
      {
        "skill": "PERC"
      }
    ],
    "sources": [
      "Star Wars Force and Destiny Roleplaying Game: Core Rulebook (Page 60)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "toydarian",
    "name": "Toydarian",
    "brawn": 1,
    "agility": 1,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 3,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 12,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Silhouette 0.",
      "Hoverer: While hovering, difficult terrain costs you no extra maneuvers. Your wings give no other benefit."
    ],
    "free_skill_ranks": [],
    "sources": [
      "Enter the Unknown: A Sourcebook for Explorers (Page 22-23)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "trandoshan",
    "name": "Trandoshan",
    "brawn": 3,
    "agility": 1,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 12,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 9,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Perception. Max rank 2 in it at creation.",
      "Regeneration: When you heal wounds by natural rest or in a bacta tank, heal 1 extra wound (not from first aid, Medicine or stimpacks). Lost limbs regrow in about a month.",
      "Claws: Your Brawl attacks deal +1 damage with Critical 3."
    ],
    "free_skill_ranks": [
      {
        "skill": "PERC"
      }
    ],
    "sources": [
      "Star Wars Edge of the Empire Roleplaying Game: Core Rulebook (Page 50-51)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "tusken_raider",
    "name": "Tusken Raider",
    "brawn": 3,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 105,
    "special_abilities": [
      "Special Abilities: Start with one rank in Survival. Max rank 2 in it at creation.",
      "Bantha Riders: Add [SUCCESS] to Athletics and Survival checks made to handle banthas.",
      "Water Reclamator: Reduce the difficulty of Resilience and Survival checks against heat or thirst once."
    ],
    "free_skill_ranks": [
      {
        "skill": "SURV"
      }
    ],
    "sources": [
      "Allies and Adversaries: The Essential Collection of Heroes and Villains (Page 105)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "twi_lek",
    "name": "Twi'lek",
    "brawn": 1,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 3,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in either Charm or Deception. Max rank 2 in it at creation.",
      "Desert Dwellers: Remove [SETBACK] added by hot or dry conditions."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "CHARM",
          "DECEP"
        ]
      }
    ],
    "sources": [
      "Star Wars Force and Destiny Roleplaying Game: Core Rulebook (Page 61-62)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "umbaran",
    "name": "Umbaran",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Deception. Max rank 2 in it at creation.",
      "Entrancing Gaze: Add [BOOST] to your Charm, Deception and Negotiation checks.",
      "Shadow Dweller: Remove up to [SETBACK][SETBACK] added by darkness. Add [SETBACK] to every check in direct sunlight or other bright natural light."
    ],
    "free_skill_ranks": [
      {
        "skill": "DECEP"
      }
    ],
    "sources": [
      "Rise of the Separatists: An Era Sourcebook (Page 15-16)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "verpine",
    "name": "Verpine",
    "brawn": 2,
    "agility": 3,
    "intellect": 3,
    "cunning": 1,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 12,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 80,
    "special_abilities": [
      "Special Abilities: Start with one rank in Mechanics. Max rank 2 in it at creation.",
      "Microvision: Add [BOOST] to Perception checks when closely examining an object.",
      "Radio-wave Communication: Talk silently by radio with other Verpine and tuned comlinks up to 100 km away."
    ],
    "free_skill_ranks": [
      {
        "skill": "MECH"
      }
    ],
    "sources": [
      "Strongholds of Resistance: A Sourcebook of Alliance Worlds (Page 102-103)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "vurk",
    "name": "Vurk",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 1,
    "willpower": 2,
    "presence": 3,
    "wound_threshold": 11,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 11,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Negotiation. Max rank 2 in it at creation.",
      "Amphibious: Breathe underwater with no penalty, and take no movement penalty in water.",
      "Cold Blooded: Add [SETBACK] to every check in the cold, on top of other penalties."
    ],
    "free_skill_ranks": [
      {
        "skill": "NEG"
      }
    ],
    "sources": [
      "Unlimited Power: A Sourcebook for Mystics (Page 22-24)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "weequay",
    "name": "Weequay",
    "brawn": 3,
    "agility": 2,
    "intellect": 1,
    "cunning": 3,
    "willpower": 2,
    "presence": 1,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 9,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Resilience or one rank in Athletics. Max rank 2 in it at creation.",
      "Talk silently by scent with other Weequays in short range. Other species cannot notice it."
    ],
    "free_skill_ranks": [
      {
        "pick": 1,
        "from": [
          "RESIL",
          "ATHL"
        ]
      }
    ],
    "sources": [
      "Dangerous Covenants: A Sourcebook for Hired Guns (Page 22-23)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "whiphid",
    "name": "Whiphid",
    "brawn": 3,
    "agility": 2,
    "intellect": 2,
    "cunning": 1,
    "willpower": 2,
    "presence": 2,
    "wound_threshold": 12,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 80,
    "special_abilities": [
      "Special Abilities: Start with one rank in Survival. Max rank 2 in it at creation.",
      "Hardy Survivalist: Add [SUCCESS] to Survival checks. You can go weeks without food.",
      "Tusks: Your Brawl attacks deal +2 damage with Critical 4 and Vicious 1."
    ],
    "free_skill_ranks": [
      {
        "skill": "SURV"
      }
    ],
    "sources": [
      "Keeping the Peace: A Sourcebook for Guardians (Page 21-22)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "wookiee",
    "name": "Wookiee",
    "brawn": 3,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 14,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 8,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 90,
    "special_abilities": [
      "Special Abilities: Start with one rank in Brawl. Max rank 2 in it at creation.",
      "Wookiee Rage: While you have any wounds, deal +1 damage with Brawl and Melee; while Critically Injured, +2 instead."
    ],
    "free_skill_ranks": [
      {
        "skill": "BRAWL"
      }
    ],
    "sources": [
      "Star Wars Edge of the Empire Roleplaying Game: Core Rulebook (Page 52-53)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "xexto",
    "name": "Xexto",
    "brawn": 1,
    "agility": 3,
    "intellect": 2,
    "cunning": 2,
    "willpower": 1,
    "presence": 2,
    "wound_threshold": 9,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 9,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 85,
    "special_abilities": [
      "Special Abilities: Start with one rank in the Confidence talent.",
      "Additional Limbs: Gain one extra free maneuver each turn. The limit of two maneuvers a turn still applies."
    ],
    "free_skill_ranks": [],
    "sources": [
      "Stay on Target: A Sourcebook for Aces (Page 23-25)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  },
  {
    "key": "zabrak",
    "name": "Zabrak",
    "brawn": 2,
    "agility": 2,
    "intellect": 2,
    "cunning": 2,
    "willpower": 3,
    "presence": 1,
    "wound_threshold": 10,
    "wound_threshold_stat": "Brawn",
    "strain_threshold": 10,
    "strain_threshold_stat": "Willpower",
    "starting_xp": 100,
    "special_abilities": [
      "Special Abilities: Start with one rank in Survival. Max rank 2 in it at creation.",
      "Fearsome Countenance: Add [ADVANTAGE] to your Coercion checks."
    ],
    "free_skill_ranks": [
      {
        "skill": "SURV"
      }
    ],
    "sources": [
      "Star Wars Force and Destiny Roleplaying Game: Core Rulebook (Page 62-63)"
    ],
    "homebrew": false,
    "homebrew_source": ""
  }
];
