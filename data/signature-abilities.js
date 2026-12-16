window.SW = window.SW || {};
// Signature abilities. Each is attached to the bottom of one in-career
// specialization; the active nodes name the bottom-row talents that tree must
// already have. baseText and each upgrade's text are short summaries in this
// site's own words, with [BOOST]-style dice tokens; sources gives book and page.
window.SW.signatureAbilities = [
  {
    "key": "sig_always_get_my_mark",
    "name": "Always Get My Mark",
    "careerKey": "BOUNT",
    "sources": [
      {
        "book": "No Disintegrations",
        "page": 39
      }
    ],
    "page": 15,
    "nodes": [
      false,
      true,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        false,
        true,
        false
      ],
      "row1h": [
        false,
        true,
        true
      ],
      "row2h": [
        true,
        false,
        true
      ],
      "row1to2": [
        true,
        false,
        true,
        false
      ]
    },
    "baseText": "Once per session: name a minion NPC you know of on your current planet as your mark and spend 2 Destiny Points. Streetwise check, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]). Pass: you find the mark, and a new encounter starts as you arrive. The GM approves where and how.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Change Skill",
        "xp": 10,
        "text": "Can use Knowledge (Underworld) in place of Streetwise."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Destiny",
        "xp": 10,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Increase Effect",
        "xp": 10,
        "text": "Your mark can be a rival: upgrade the check once."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Change Skill",
        "xp": 10,
        "text": "Can use Survival in place of Streetwise."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Reduce Difficulty",
        "xp": 15,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Takedown",
        "xp": 15,
        "text": "Upgrade the check once: the encounter starts with the mark already in your custody."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Increase Range",
        "xp": 15,
        "text": "With a starship or other interstellar travel, your mark can be on another planet, and you travel there."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Increase Effect",
        "xp": 15,
        "text": "Your mark can be a nemesis NPC or a player character: upgrade the check twice."
      }
    ]
  },
  {
    "key": "sig_unmatched_devastation",
    "name": "Unmatched Devastation",
    "careerKey": "BOUNT",
    "sources": [
      {
        "book": "No Disintegrations",
        "page": 41
      }
    ],
    "page": 16,
    "nodes": [
      true,
      false,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        true,
        false
      ],
      "row1h": [
        false,
        true,
        true
      ],
      "row2h": [
        true,
        true,
        false
      ],
      "row1to2": [
        false,
        true,
        false,
        true
      ]
    },
    "baseText": "Once per session, as an incidental right after a combat check: spend 2 Destiny Points and attack that same target again. Add [DIFFICULTY] for each combat check you have passed this turn. The extra attack must use a personal (not starship or vehicle) weapon you have not used yet this turn.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Increase Number",
        "xp": 10,
        "text": "Make 1 more check per rank of this upgrade."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Draw and Fire",
        "xp": 10,
        "text": "Before each check, you can holster one weapon and draw another."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Target Priority",
        "xp": 10,
        "text": "Each check can go at a different legal target."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Remove Setback",
        "xp": 10,
        "text": "Remove [SETBACK] per rank of this upgrade from each check."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Increase Number",
        "xp": 15,
        "text": "Make 1 more check per rank of this upgrade."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Remove Setback",
        "xp": 15,
        "text": "Remove [SETBACK] per rank of this upgrade from each check."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Improve Mobility",
        "xp": 15,
        "text": "Before each check, suffer 2 strain to take a Move maneuver as an incidental."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Increase Number",
        "xp": 15,
        "text": "Make 1 more check per rank of this upgrade."
      }
    ]
  },
  {
    "key": "sig_unmatched_teamwork",
    "name": "Unmatched Teamwork",
    "careerKey": "CLONE",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 46
      }
    ],
    "page": 23,
    "nodes": [
      true,
      false,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        false,
        true
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        false,
        true,
        true
      ],
      "row1to2": [
        true,
        false,
        true,
        true
      ]
    },
    "baseText": "Once per session (incidental): spend 2 Destiny Points: until the encounter ends, once per round you can assist another character as an incidental, with no maneuver needed.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Increase Effect",
        "xp": 10,
        "text": "Your assist adds [SUCCESS][ADVANTAGE] in its place."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Increase Effect",
        "xp": 10,
        "text": "Your assist adds [SUCCESS] in its place."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Remove Setback",
        "xp": 10,
        "text": "Your assist also removes [SETBACK]."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Increase Range",
        "xp": 10,
        "text": "You can assist from one range band farther."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Increase Effect",
        "xp": 15,
        "text": "Your assist adds [TRIUMPH] in its place."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Destiny",
        "xp": 15,
        "text": "Activation costs 1 less Destiny Point."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Increase Range",
        "xp": 15,
        "text": "You can assist from one range band farther."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Camaraderie",
        "xp": 15,
        "text": "Each time you assist, heal 2 strain."
      }
    ]
  },
  {
    "key": "sig_insightful_revelation",
    "name": "Insightful Revelation",
    "careerKey": "COLO",
    "sources": [
      {
        "book": "Far Horizons",
        "page": 36
      }
    ],
    "page": 30,
    "nodes": [
      false,
      true,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        true,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        true,
        false,
        true
      ]
    },
    "baseText": "Once per session (action): spend 2 Destiny Points: Knowledge (Education) check, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]). Pass: you learn something new and useful about your situation. The GM picks it, but it must help get past the current problem and be something you could not find out any other way right now.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Destiny",
        "xp": 10,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Reduce Difficulty",
        "xp": 10,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Additional Skills",
        "xp": 10,
        "text": "Roll any Knowledge skill in place of Education."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Add Boost",
        "xp": 15,
        "text": "Add [BOOST] to the activation check."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Reduce Setback",
        "xp": 15,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Increase Effect",
        "xp": 15,
        "text": "On a pass, spend [TRIUMPH] for one more equally useful piece of information."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Duration",
        "xp": 15,
        "text": "Usable one more time each session."
      }
    ]
  },
  {
    "key": "sig_unmatched_expertise",
    "name": "Unmatched Expertise",
    "careerKey": "COLO",
    "sources": [
      {
        "book": "Far Horizons",
        "page": 37
      }
    ],
    "page": 31,
    "nodes": [
      false,
      true,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        false,
        true
      ],
      "row1h": [
        false,
        true,
        false
      ],
      "row2h": [
        true,
        false,
        false
      ],
      "row1to2": [
        true,
        false,
        true,
        true
      ]
    },
    "baseText": "Once per session (action): spend 2 Destiny Points: until the encounter ends, your career skill checks are 1 step easier, to Easy at best.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Activation",
        "xp": 10,
        "text": "Activate it as a maneuver, not an action."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Activation",
        "xp": 10,
        "text": "Activate it as an incidental, even out of turn, not an action."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Reduce Setback",
        "xp": 15,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Superior Reduction",
        "xp": 15,
        "text": "Once per session while it is active, also make one non-career skill check 1 step easier."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Reduce Difficulty",
        "xp": 15,
        "text": "Career skill checks can now drop as low as Simple, not just Easy."
      }
    ]
  },
  {
    "key": "sig_rousing_oratory",
    "name": "Rousing Oratory",
    "careerKey": "COMMANDER",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 39
      }
    ],
    "page": 38,
    "nodes": [
      false,
      true,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        true,
        true
      ],
      "row2h": [
        true,
        false,
        true
      ],
      "row1to2": [
        true,
        true,
        true,
        true
      ]
    },
    "baseText": "Once per session (action): spend 2 Destiny Points: Leadership check, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) to stir a reluctant group into military action.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Change Skill",
        "xp": 10,
        "text": "Roll Discipline in place of Leadership."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Recover Strain",
        "xp": 10,
        "text": "Friendly characters and NPCs you rally recover strain equal to your ranks in Leadership."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Change Skill",
        "xp": 10,
        "text": "Roll Cool in place of Leadership."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Boost Allies",
        "xp": 15,
        "text": "Once it triggers, other friendly characters and NPCs add [BOOST] per copy of this upgrade to Cool and Discipline checks for the rest of the encounter."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Reduce Difficulty",
        "xp": 15,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Turning Point",
        "xp": 15,
        "text": "In Mass Combat, use it to set up a turning point, or to strengthen allies already in one."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      }
    ]
  },
  {
    "key": "sig_unmatched_authority",
    "name": "Unmatched Authority",
    "careerKey": "COMMANDER",
    "sources": [
      {
        "book": "Lead by Example",
        "page": 41
      }
    ],
    "page": 39,
    "nodes": [
      true,
      false,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        true,
        false,
        true
      ],
      "row1to2": [
        true,
        false,
        true,
        true
      ]
    },
    "baseText": "Once per session, in structured time, as an action, spend 2 Destiny Points: for this round and 2 more, you can suffer 2 strain out of turn to downgrade an ally's check once.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 turn longer."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Firm Resolve",
        "xp": 10,
        "text": "+2 strain threshold while it is active."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 turn longer."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Mass Combat",
        "xp": 10,
        "text": "You can also spend strain on Mass Combat checks, as if they were an ally's check."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Endurance",
        "xp": 15,
        "text": "Helping an ally's check costs 1 less strain."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Increase Effect",
        "xp": 15,
        "text": "Option: remove [SETBACK] from the ally's check in place of the downgrade."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Increase Effect",
        "xp": 15,
        "text": "Option: make the ally's check 1 step easier in place of the downgrade."
      }
    ]
  },
  {
    "key": "sig_much_to_learn",
    "name": "Much to Learn",
    "careerKey": "CONSULAR",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 34
      }
    ],
    "page": 46,
    "nodes": [
      true,
      false,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        false,
        true,
        true,
        false
      ]
    },
    "baseText": "Once per session, spend 2 Destiny Points: Knowledge (Education) check, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]), then pick a talent you own. Until the encounter ends, one ally in medium range has it too, with as many ranks as you.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Increase Number",
        "xp": 10,
        "text": "+2 more allies per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Reduce Difficulty",
        "xp": 10,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Destiny",
        "xp": 10,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Increase Number",
        "xp": 10,
        "text": "+2 more allies per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Change Skill",
        "xp": 15,
        "text": "Roll Leadership in place of Knowledge (Education)."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Change Skill",
        "xp": 15,
        "text": "Roll any Knowledge skill in place of Education."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Improve Talent",
        "xp": 15,
        "text": "If you own the Improved version of the talent, allies get that too for the encounter."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Supreme Talent",
        "xp": 15,
        "text": "If you own the Supreme version of the talent, allies get that too for the encounter."
      }
    ]
  },
  {
    "key": "sig_unmatched_negotiation",
    "name": "Unmatched Negotiation",
    "careerKey": "CONSULAR",
    "sources": [
      {
        "book": "Disciples of Harmony",
        "page": 35
      }
    ],
    "page": 47,
    "nodes": [
      false,
      true,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        false,
        true,
        false
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        false,
        true,
        true
      ],
      "row1to2": [
        true,
        true,
        false,
        false
      ]
    },
    "baseText": "Once per session, as an incidental, spend 2 Destiny Points: until the round ends, your Charm, Coercion, Deception and Negotiation checks are downgraded until no [CHALLENGE] remain.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 round longer."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Increase Effect",
        "xp": 10,
        "text": "Engaged allies' Charm, Coercion, Deception and Negotiation checks are downgraded once while it is active."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 round longer."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Destiny",
        "xp": 10,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Remove Setback",
        "xp": 15,
        "text": "Remove [SETBACK] from every check it affects."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Duration",
        "xp": 15,
        "text": "Lasts 1 round longer."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Increase Range",
        "xp": 15,
        "text": "Reaches allied PCs out to medium range."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Add Triumph",
        "xp": 15,
        "text": "While active, each of those social checks you fail gains [TRIUMPH]."
      }
    ]
  },
  {
    "key": "sig_diplomatic_solution",
    "name": "Diplomatic Solution",
    "careerKey": "DIPLOMAT",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 39
      }
    ],
    "page": 54,
    "nodes": [
      false,
      true,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        false,
        true
      ],
      "row1h": [
        false,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        true,
        true,
        true
      ]
    },
    "baseText": "Once per session, as a fight with one or more sentient beings is about to start, spend 2 Destiny Points: Charm check, Daunting ([DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY]). Pass: it becomes a social encounter instead.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Change Skill",
        "xp": 10,
        "text": "Roll Coercion in place of Charm."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Boost Allies",
        "xp": 10,
        "text": "Other friendly characters add [BOOST] per copy of this upgrade to social checks for the encounter."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Change Skill",
        "xp": 10,
        "text": "Roll Leadership in place of Charm."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Activation",
        "xp": 15,
        "text": "Usable when any combat turn begins, not only as combat starts."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Reduce Difficulty",
        "xp": 15,
        "text": "The check becomes Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Boost Allies",
        "xp": 15,
        "text": "Other friendly characters add [BOOST] per copy of this upgrade to social checks for the encounter."
      }
    ]
  },
  {
    "key": "sig_unmatched_insight",
    "name": "Unmatched Insight",
    "careerKey": "DIPLOMAT",
    "sources": [
      {
        "book": "Desperate Allies",
        "page": 41
      }
    ],
    "page": 55,
    "nodes": [
      true,
      true,
      false,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        true,
        false
      ],
      "row1h": [
        false,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        true,
        false,
        true
      ]
    },
    "baseText": "Once per session, in a scene with other sentient beings, spend 2 Destiny Points: you instantly know the moods and basic backgrounds of up to 3 participants you pick.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Discern Motives",
        "xp": 10,
        "text": "You also learn what drives each other participant."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Increase Number",
        "xp": 10,
        "text": "+2 participants per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Increase Number",
        "xp": 10,
        "text": "+2 participants per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Frequency",
        "xp": 10,
        "text": "Usable twice per session."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Leverage",
        "xp": 15,
        "text": "Pick one character: until the encounter ends, social checks against them are upgraded once per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Leverage",
        "xp": 15,
        "text": "Pick one character: until the encounter ends, social checks against them are upgraded once per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Secret",
        "xp": 15,
        "text": "Spot one important thing a chosen character wants hidden."
      }
    ]
  },
  {
    "key": "sig_the_harder_they_fall",
    "name": "The Harder They Fall",
    "careerKey": "ENGINEER",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 34
      }
    ],
    "page": 62,
    "nodes": [
      true,
      false,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        true,
        false,
        true
      ],
      "row1to2": [
        false,
        true,
        false,
        true
      ]
    },
    "baseText": "Once per session (incidental): spend 2 Destiny Points and roll Mechanics, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]). Pass: for the encounter, any of your attacks on droids, structures or vehicles that deals wounds or hull trauma also causes a Critical Hit (or Critical Injury, for droids). Spend [ADVANTAGE] or [TRIUMPH] to trigger the Crit again, +10 to the roll each time as normal.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Increase Number",
        "xp": 10,
        "text": "Also covers allies in medium range, up to your ranks in this upgrade."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Change Skill",
        "xp": 10,
        "text": "Roll Knowledge (Education) or Knowledge (Warfare) in place of Mechanics."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Increase Number",
        "xp": 10,
        "text": "Also covers allies in medium range, up to your ranks in this upgrade."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Ignore Defenses",
        "xp": 10,
        "text": "While active, your attacks ignore 1 defense per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Ignore Defenses",
        "xp": 15,
        "text": "While active, your attacks ignore 1 defense per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Reduce Difficulty",
        "xp": 15,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Frequency",
        "xp": 15,
        "text": "Usable one more time each session."
      }
    ]
  },
  {
    "key": "sig_unmatched_ingenuity",
    "name": "Unmatched Ingenuity",
    "careerKey": "ENGINEER",
    "sources": [
      {
        "book": "Fully Operational",
        "page": 35
      }
    ],
    "page": 63,
    "nodes": [
      false,
      true,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        true,
        false
      ],
      "row1h": [
        false,
        false,
        true
      ],
      "row2h": [
        false,
        true,
        true
      ],
      "row1to2": [
        true,
        false,
        true,
        false
      ]
    },
    "baseText": "Once per session (action): spend 2 Destiny Points: Mechanics check, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]). Pass: a weapon or item you hold or operate gains one item quality (not Breach or Concussive), at rating 1 where it has one. [TRIUMPH] adds another quality to it; [ADVANTAGE] adds +1 to a quality's rating. Lasts 2 rounds, or 10 minutes outside combat.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Add Boost",
        "xp": 10,
        "text": "Add [BOOST] per copy of this upgrade to the activation check."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Duration",
        "xp": 10,
        "text": "The change lasts 1 round longer per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Add Boost",
        "xp": 10,
        "text": "Add [BOOST] per copy of this upgrade to the activation check."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Duration",
        "xp": 10,
        "text": "The change lasts 1 round longer per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Quality",
        "xp": 15,
        "text": "Breach is now allowed."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Reduce Difficulty",
        "xp": 15,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Quality",
        "xp": 15,
        "text": "Concussive is now allowed."
      }
    ]
  },
  {
    "key": "sig_sudden_discovery",
    "name": "Sudden Discovery",
    "careerKey": "EXPLORER",
    "sources": [
      {
        "book": "Enter the Unknown",
        "page": 34
      }
    ],
    "page": 70,
    "nodes": [
      true,
      true,
      false,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        false,
        true,
        true
      ],
      "row1h": [
        false,
        true,
        false
      ],
      "row2h": [
        true,
        true,
        false
      ],
      "row1to2": [
        true,
        true,
        false,
        true
      ]
    },
    "baseText": "Once per session, spend 2 Destiny Points: Knowledge (Core Worlds) or Knowledge (Outer Rim) check, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]). Pass: pin down exactly where you are with no map, find a lost or hidden thing or place, or spot a fast, safe route through any terrain. The GM approves the goal and the outcome.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Add Boost",
        "xp": 10,
        "text": "Add [BOOST] to the activation check."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Change Skill",
        "xp": 10,
        "text": "Can activate with Astrogation or Survival."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Add Boost",
        "xp": 15,
        "text": "Add [BOOST] to the activation check."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Reduce Difficulty",
        "xp": 15,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Frequency",
        "xp": 15,
        "text": "Usable twice per session."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      }
    ]
  },
  {
    "key": "sig_unmatched_mobility",
    "name": "Unmatched Mobility",
    "careerKey": "EXPLORER",
    "sources": [
      {
        "book": "Enter the Unknown",
        "page": 35
      }
    ],
    "page": 71,
    "nodes": [
      true,
      false,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        false,
        true
      ],
      "row1h": [
        false,
        true,
        false
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        false,
        true,
        true
      ]
    },
    "baseText": "Once per session (incidental): spend 2 Destiny Points: for the next 2 rounds you can take up to 3 maneuvers a turn. Gain the third the same ways you would gain a second.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 round longer."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Free Maneuver",
        "xp": 10,
        "text": "While active, gain 1 extra free maneuver (the per-turn limit does not rise)."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Free Maneuver",
        "xp": 10,
        "text": "While active, gain 1 extra free maneuver (the per-turn limit does not rise)."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Melee Defense",
        "xp": 10,
        "text": "+1 melee defense while active."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Duration",
        "xp": 15,
        "text": "Lasts 1 round longer."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Duration",
        "xp": 15,
        "text": "Lasts 1 round longer."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Ranged Defense",
        "xp": 15,
        "text": "+1 ranged defense while active."
      }
    ]
  },
  {
    "key": "sig_fated_duel",
    "name": "Fated Duel",
    "careerKey": "GUARD",
    "sources": [
      {
        "book": "Keeping the Peace",
        "page": 35
      }
    ],
    "page": 78,
    "nodes": [
      true,
      false,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        false,
        true,
        true
      ],
      "row1to2": [
        true,
        true,
        true,
        true
      ]
    },
    "baseText": "Once per session, in combat, spend 2 Destiny Points: Discipline check, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) to call out one foe. Pass: you two duel for 3 rounds. You may attack only each other, and nobody else can attack or interfere with either of you.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Reduce Difficulty",
        "xp": 10,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Inspiration",
        "xp": 10,
        "text": "During the duel, allies add [BOOST] per copy of this upgrade to their checks."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Duration",
        "xp": 10,
        "text": "The duel lasts 1 round longer per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Stand Firm",
        "xp": 10,
        "text": "+4 wound threshold per copy of this upgrade during the duel."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Stand Firm",
        "xp": 15,
        "text": "+4 wound threshold per copy of this upgrade during the duel."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Duration",
        "xp": 15,
        "text": "The duel lasts 1 round longer per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Inspiration",
        "xp": 15,
        "text": "During the duel, allies add [BOOST] per copy of this upgrade to their checks."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Cosmic Balance",
        "xp": 15,
        "text": "Each time you take a Critical Injury during the duel, flip one [DARK] Destiny Point to [LIGHT]."
      }
    ]
  },
  {
    "key": "sig_unmatched_heroism",
    "name": "Unmatched Heroism",
    "careerKey": "GUARD",
    "sources": [
      {
        "book": "Keeping the Peace",
        "page": 37
      }
    ],
    "page": 79,
    "nodes": [
      true,
      true,
      false,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        false,
        true,
        false
      ],
      "row1h": [
        false,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        true,
        false,
        true
      ]
    },
    "baseText": "Once per session, out of turn, spend 2 Destiny Points: for 2 rounds, when a combat check is about to hit an ally in short range, you can suffer 2 strain to move into engaged range with them and take the attack in their place.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 round longer per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Endurance",
        "xp": 10,
        "text": "Taking the attack costs 1 less strain per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Destiny",
        "xp": 10,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 round longer per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Frequency",
        "xp": 15,
        "text": "Usable twice per session."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Range",
        "xp": 15,
        "text": "Covers allies out to medium range."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Duration",
        "xp": 15,
        "text": "Lasts 1 round longer per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Endurance",
        "xp": 15,
        "text": "Taking the attack costs 1 less strain per copy of this upgrade."
      }
    ]
  },
  {
    "key": "sig_last_one_standing",
    "name": "Last One Standing",
    "careerKey": "HIREDGUN",
    "sources": [
      {
        "book": "Dangerous Covenants",
        "page": 36
      }
    ],
    "page": 86,
    "nodes": [
      false,
      true,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        false,
        false,
        false
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        true,
        true,
        true
      ]
    },
    "baseText": "Once per session, in combat, spend 2 Destiny Points: Resilience check, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]). Pass: give up your next turn, and every enemy minion in the encounter is out at once (in the story you spend that round dealing with them). The player describes how; the GM approves.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Add Boost",
        "xp": 10,
        "text": "Add [BOOST] to the activation check."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Add Boost",
        "xp": 10,
        "text": "Add [BOOST] to the activation check."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Reduce Difficulty",
        "xp": 15,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Increase Effect",
        "xp": 15,
        "text": "Also takes out 1 rival per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Increase Effect",
        "xp": 15,
        "text": "Also takes out 1 rival per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      }
    ]
  },
  {
    "key": "sig_unmatched_protection",
    "name": "Unmatched Protection",
    "careerKey": "HIREDGUN",
    "sources": [
      {
        "book": "Dangerous Covenants",
        "page": 37
      }
    ],
    "page": 87,
    "nodes": [
      true,
      false,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        false,
        true
      ],
      "row1h": [
        false,
        false,
        true
      ],
      "row2h": [
        true,
        false,
        true
      ],
      "row1to2": [
        true,
        true,
        false,
        true
      ]
    },
    "baseText": "Once per session (incidental): spend 2 Destiny Points: for this round and 2 more, once per round, after a hit's damage is worked out, halve it (round up) before soak.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 round longer."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 round longer."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Soak",
        "xp": 10,
        "text": "+1 soak while active."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Protect Ally",
        "xp": 10,
        "text": "Once per session while active, take a hit meant for an engaged ally."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Duration",
        "xp": 15,
        "text": "Lasts 1 round longer."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Additional Reduction",
        "xp": 15,
        "text": "Halve 1 more hit each round."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Additional Reduction",
        "xp": 15,
        "text": "Halve 1 more hit each round."
      }
    ]
  },
  {
    "key": "sig_peerless_interception",
    "name": "Peerless Interception",
    "careerKey": "JEDI",
    "sources": [
      {
        "book": "Collapse of the Republic",
        "page": 47
      }
    ],
    "page": 92,
    "nodes": [
      false,
      true,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        false,
        true,
        false,
        true
      ]
    },
    "baseText": "Once per session, out of turn, spend 2 Destiny Points: until the end of your second turn after this, each Parry or Reflect cuts extra damage equal to your current Force rating.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Destiny",
        "xp": 10,
        "text": "Activation costs 1 less Destiny Point."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Increase Duration",
        "xp": 10,
        "text": "Lasts 1 round longer."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Increase Duration",
        "xp": 10,
        "text": "Lasts 1 round longer."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Critical Counter",
        "xp": 10,
        "text": "While active, a counter hit you land by spending [DESPAIR] with Improved Reflect or Improved Parry can also inflict a Critical Injury, if you want."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Reduce Strain",
        "xp": 15,
        "text": "Parry and Reflect cost strain only on your first use each round."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Activate Quality",
        "xp": 15,
        "text": "While active, a counter hit from Improved Reflect or Improved Parry can trigger one item quality as if its minimum [ADVANTAGE] cost were paid: from your own melee weapon with Parry, or from the weapon that shot you with Reflect."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Effortless Counter",
        "xp": 15,
        "text": "Once per round, Improved Reflect or Improved Parry can hit back with no [THREAT] or [DESPAIR] spent."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Increase Frequency",
        "xp": 15,
        "text": "Usable one more time each session."
      }
    ]
  },
  {
    "key": "sig_prophecy",
    "name": "Prophecy",
    "careerKey": "MYSTIC",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 35
      }
    ],
    "page": 99,
    "nodes": [
      true,
      false,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        true,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        true,
        true,
        true
      ]
    },
    "baseText": "Once per session, spend 1 Destiny Point: Vigilance check, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) to speak a prophecy. Pass: foretell one event centered on yourself. Any time before the session ends, spend 1 more Destiny Point and it comes to pass. The GM shapes it to the scene, and it may reveal truths you did not see coming.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] per copy of this upgrade from the activation check."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Flow of the Universe",
        "xp": 10,
        "text": "Add [BOOST] to your checks to make the foretold event happen."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Shared Revelation",
        "xp": 10,
        "text": "The prophecy can center on another character who hears it."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] per copy of this upgrade from the activation check."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Recurrence",
        "xp": 15,
        "text": "Once more before the session ends, pay 1 Destiny Point and the event happens again, likely in a new form."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Reduce Difficulty",
        "xp": 15,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Doom",
        "xp": 15,
        "text": "Anyone trying to stop the event adds [SETBACK] to those checks."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Destiny",
        "xp": 15,
        "text": "Activation costs 1 less Destiny Point. Making the event happen still costs 1."
      }
    ]
  },
  {
    "key": "sig_unmatched_destiny",
    "name": "Unmatched Destiny",
    "careerKey": "MYSTIC",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 37
      }
    ],
    "page": 100,
    "nodes": [
      false,
      true,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        false,
        true,
        true
      ],
      "row1h": [
        true,
        true,
        false
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        false,
        false,
        true,
        false
      ]
    },
    "baseText": "Once per session, after a Force power check, spend 2 Destiny Points: reroll up to 2 [FORCE]. Any Conflict from that check is doubled.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Increase Number",
        "xp": 10,
        "text": "Reroll 1 more [FORCE] per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Destiny",
        "xp": 10,
        "text": "Activation costs 1 less Destiny Point."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Increase Number",
        "xp": 10,
        "text": "Reroll 1 more [FORCE] per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Shared Destiny",
        "xp": 10,
        "text": "Can also be used after another character within short range rolls a Force power check."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Frequency",
        "xp": 15,
        "text": "Usable 1 more time per session per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Increase Number",
        "xp": 15,
        "text": "Reroll 1 more [FORCE] per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Unleashed Power",
        "xp": 15,
        "text": "Each double-[LIGHT] face adds one more [LIGHT]; each double-[DARK] face adds one more [DARK]."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Frequency",
        "xp": 15,
        "text": "Usable 1 more time per session per copy of this upgrade."
      }
    ]
  },
  {
    "key": "sig_unexpected_demise",
    "name": "Unexpected Demise",
    "careerKey": "SEEKER",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 35
      }
    ],
    "page": 107,
    "nodes": [
      true,
      false,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        true,
        true,
        true
      ]
    },
    "baseText": "Once per session (action): spend 2 Destiny Points: Perception check, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]). Pass: for the next 2 rounds, spend a maneuver to add [TRIUMPH] to your next attack that turn, and any rival NPC you give a Critical Injury drops at once, like a minion.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "While active, remove [SETBACK] per copy of this upgrade from your combat checks."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 round longer per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "While active, remove [SETBACK] per copy of this upgrade from your combat checks."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Reduce Difficulty",
        "xp": 10,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Duration",
        "xp": 15,
        "text": "Lasts 1 round longer per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Duration",
        "xp": 15,
        "text": "Lasts 1 round longer per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Change Skill",
        "xp": 15,
        "text": "Can activate with Discipline."
      }
    ]
  },
  {
    "key": "sig_unmatched_pursuit",
    "name": "Unmatched Pursuit",
    "careerKey": "SEEKER",
    "sources": [
      {
        "book": "Unlimited Power",
        "page": 37
      }
    ],
    "page": 108,
    "nodes": [
      false,
      true,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        true,
        false,
        true
      ]
    },
    "baseText": "Once per session, out of turn, spend 2 Destiny Points: mark one enemy character or vehicle in medium range, at personal or planetary scale, as your quarry. For 3 rounds, whenever it would get away, you can suffer 2 strain to keep up and stop it escaping.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 round longer per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Increase Range",
        "xp": 10,
        "text": "You can mark a quarry out to long range."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Endurance",
        "xp": 10,
        "text": "Keeping up costs 1 less strain per copy of this upgrade (minimum 0)."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Destiny",
        "xp": 10,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Maneuver",
        "xp": 15,
        "text": "If the quarry spends a maneuver pulling away, take a Move maneuver right away, out of turn, to close the gap."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Endurance",
        "xp": 15,
        "text": "Keeping up costs 1 less strain per copy of this upgrade (minimum 0)."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Frequency",
        "xp": 15,
        "text": "Usable twice per session."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Duration",
        "xp": 15,
        "text": "Lasts 1 round longer per copy of this upgrade."
      }
    ]
  },
  {
    "key": "sig_my_city",
    "name": "My City",
    "careerKey": "SENTINEL",
    "sources": [
      {
        "book": "Endless Vigil",
        "page": 34
      }
    ],
    "page": 115,
    "nodes": [
      false,
      true,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        false,
        false,
        true
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        true,
        true,
        true
      ]
    },
    "baseText": "Once per session, in a city, spend 2 Destiny Points: roll Knowledge (Outer Rim) or Knowledge (Core Worlds), Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]). Pass: for the rest of the session, pay 2 strain any time to know or dig up where a person, group or business in that city can be found, plus anything useful about it.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Boost Skill",
        "xp": 10,
        "text": "While active, Survival and Streetwise checks add [BOOST]."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Reduce Difficulty",
        "xp": 10,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Cover Upgrade",
        "xp": 10,
        "text": "While active in that city, +1 ranged defense whenever you are in cover."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Boost Skill",
        "xp": 10,
        "text": "While active, Stealth and Skulduggery checks add [BOOST]."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Change Skill",
        "xp": 15,
        "text": "Roll Streetwise in place of the Knowledge check."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Downgrade",
        "xp": 15,
        "text": "While active in that city, suffer 2 strain to downgrade any Stealth check once."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Change Skill",
        "xp": 15,
        "text": "Roll Knowledge (Underworld) in place of the other Knowledge checks."
      }
    ]
  },
  {
    "key": "sig_unmatched_vigilance",
    "name": "Unmatched Vigilance",
    "careerKey": "SENTINEL",
    "sources": [
      {
        "book": "Endless Vigil",
        "page": 35
      }
    ],
    "page": 116,
    "nodes": [
      true,
      true,
      false,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        false,
        false,
        true
      ]
    },
    "baseText": "Once per session, as a structured encounter begins, spend 2 Destiny Points: you set the Initiative order for round one. Everyone still rolls Initiative, and that order takes over once this ends.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Always Alert",
        "xp": 10,
        "text": "You pick Cool or Vigilance for your own Initiative check."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Group Vigilance",
        "xp": 10,
        "text": "Every PC adds [BOOST] to attacks on NPCs who have already had their turn this round."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Group Preparation",
        "xp": 10,
        "text": "Every NPC adds [SETBACK] to attacks on PCs who have not had their turn yet this round."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Duration",
        "xp": 10,
        "text": "Your order holds 1 round longer per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Duration",
        "xp": 15,
        "text": "Your order holds 1 round longer per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Combat Preparation",
        "xp": 15,
        "text": "On activation, add a fact or detail to the story as if you spent a Destiny Point."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Combat Readiness",
        "xp": 15,
        "text": "On activation, take 1 free maneuver right away."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      }
    ]
  },
  {
    "key": "sig_narrow_escape",
    "name": "Narrow Escape",
    "careerKey": "SMUG",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 37
      }
    ],
    "page": 123,
    "nodes": [
      false,
      true,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        false,
        true,
        false
      ]
    },
    "baseText": "Once per session, spend 2 Destiny Points: Streetwise check, Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]). Pass: you slip out of the current personal-scale fight unharmed. The threat is dodged for now, not beaten. The GM approves how, and it should be bold or clever.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Increase Effect",
        "xp": 10,
        "text": "Brings along allies up to your Cunning per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Add Boost",
        "xp": 10,
        "text": "Add [BOOST] to the activation check."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Change Scale",
        "xp": 10,
        "text": "Usable in a vehicle with Piloting (Planetary) or Piloting (Space)."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Reduce Difficulty",
        "xp": 15,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Increase Effect",
        "xp": 15,
        "text": "Brings along allies up to your Cunning per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Change Skill",
        "xp": 15,
        "text": "Usable in social encounters with Deception."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      }
    ]
  },
  {
    "key": "sig_unmatched_fortune",
    "name": "Unmatched Fortune",
    "careerKey": "SMUG",
    "sources": [
      {
        "book": "Fly Casual",
        "page": 39
      }
    ],
    "page": 124,
    "nodes": [
      true,
      false,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        false,
        false,
        true
      ],
      "row1h": [
        true,
        true,
        true
      ],
      "row2h": [
        false,
        false,
        true
      ],
      "row1to2": [
        true,
        true,
        true,
        false
      ]
    },
    "baseText": "Once per session (incidental): spend 2 Destiny Points: turn one positive die in your pool to a face that shares an edge (not just a corner) with the one rolled. Not [FORCE].",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Frequency",
        "xp": 10,
        "text": "Usable 1 more time per session per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Increase Number",
        "xp": 10,
        "text": "Affects 1 more die per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Shared Luck",
        "xp": 10,
        "text": "Can also work on a willing ally's pool in short range."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Increase Number",
        "xp": 10,
        "text": "Affects 1 more die per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Increase Effect",
        "xp": 15,
        "text": "Works on negative dice too."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Increase Range",
        "xp": 15,
        "text": "Reach for willing allies grows by 1 range band per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Frequency",
        "xp": 15,
        "text": "Usable 1 more time per session per copy of this upgrade."
      }
    ]
  },
  {
    "key": "sig_the_bigger_they_are",
    "name": "The Bigger They Are...",
    "careerKey": "SOLDIER",
    "sources": [
      {
        "book": "Forged in Battle",
        "page": 38
      }
    ],
    "page": 131,
    "nodes": [
      true,
      false,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        true,
        true
      ],
      "row1h": [
        false,
        true,
        false
      ],
      "row2h": [
        true,
        true,
        false
      ],
      "row1to2": [
        false,
        true,
        true,
        true
      ]
    },
    "baseText": "Once per session (action): spend 2 Destiny Points, name a vehicle, starship or creature you can see, silhouette 2 or smaller, then roll Knowledge (Warfare), Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]). Pass: for 3 rounds, you and every friendly character in medium range of you ignore its soak or armor when hitting it with personal weapons.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Increase Silhouette",
        "xp": 10,
        "text": "Targets can be 1 silhouette larger."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Change Skill",
        "xp": 10,
        "text": "Roll Survival in place of Knowledge (Warfare)."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 2 rounds longer."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Change Skill",
        "xp": 10,
        "text": "Roll Athletics in place of Knowledge (Warfare)."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Ongoing Salvo",
        "xp": 15,
        "text": "Should the target die or be destroyed while active, spend 1 Destiny Point to pick a new target."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Reduce Difficulty",
        "xp": 15,
        "text": "The check becomes Average ([DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Increase Silhouette",
        "xp": 15,
        "text": "Targets can be 1 silhouette larger."
      }
    ]
  },
  {
    "key": "sig_unmatched_courage",
    "name": "Unmatched Courage",
    "careerKey": "SOLDIER",
    "sources": [
      {
        "book": "Forged in Battle",
        "page": 39
      }
    ],
    "page": 132,
    "nodes": [
      false,
      true,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        true,
        false
      ],
      "row1h": [
        false,
        true,
        true
      ],
      "row2h": [
        false,
        true,
        true
      ],
      "row1to2": [
        true,
        false,
        true,
        false
      ]
    },
    "baseText": "Once per session, out of turn, spend 2 Destiny Points: for 2 rounds, ignore all your Critical Injuries. When it ends, they apply as normal.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Increase Effect",
        "xp": 10,
        "text": "While active, you can take wounds in place of any strain you would suffer."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 2 rounds longer per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Survivor",
        "xp": 10,
        "text": "While active, checks to remove Critical Injuries add [BOOST]."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 2 rounds longer per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 0,
        "name": "See It Through",
        "xp": 15,
        "text": "While active, going over your wound threshold does not knock you out."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Finish the Job",
        "xp": 15,
        "text": "While active, the first hit of each passed attack deals +2 damage per Critical Injury you have."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Survivor",
        "xp": 15,
        "text": "While active, checks to remove Critical Injuries add [BOOST]."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Too Tough to Die",
        "xp": 15,
        "text": "When it ends, roll Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Resilience to remove one Critical Injury."
      }
    ]
  },
  {
    "key": "sig_counterespionage",
    "name": "Counterespionage",
    "careerKey": "SPY",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 34
      }
    ],
    "page": 139,
    "nodes": [
      false,
      true,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        true,
        true
      ],
      "row1h": [
        false,
        false,
        false
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        false,
        true,
        true,
        false
      ]
    },
    "baseText": "Once per session, spend 2 Destiny Points: Knowledge (Warfare) check opposed by the Deception of a known enemy agent or spymaster. They need not be anywhere near you, and the GM decides who qualifies. Pass: you wreck one of their known schemes or tactics. The GM approves how, and it should be clever.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Add Boost",
        "xp": 10,
        "text": "Add [BOOST] per copy of this upgrade to the activation check."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Change Skill",
        "xp": 10,
        "text": "Roll Charm in place of Knowledge (Warfare)."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Change Skill",
        "xp": 10,
        "text": "Roll Negotiation in place of Knowledge (Warfare)."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Reduce Setback",
        "xp": 15,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Add Boost",
        "xp": 15,
        "text": "Add [BOOST] per copy of this upgrade to the activation check."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Turn Agent",
        "xp": 15,
        "text": "On a pass, spend [TRIUMPH] to turn one known enemy agent into your secret double agent."
      }
    ]
  },
  {
    "key": "sig_unmatched_tradecraft",
    "name": "Unmatched Tradecraft",
    "careerKey": "SPY",
    "sources": [
      {
        "book": "Cyphers and Masks",
        "page": 35
      }
    ],
    "page": 140,
    "nodes": [
      true,
      false,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        false,
        true
      ],
      "row1h": [
        false,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        false,
        true,
        true
      ]
    },
    "baseText": "Once per session (incidental): once your Deception dice are rolled, and before you read them, spend 2 Destiny Points to pull one rolled [DIFFICULTY] out of the pool and ignore its result.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Increase Effect",
        "xp": 10,
        "text": "Can pull a [SETBACK] too."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Increase Number",
        "xp": 10,
        "text": "Pull 1 more die per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Change Skill",
        "xp": 10,
        "text": "Works on Stealth checks too."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Change Skill",
        "xp": 10,
        "text": "Works on Skulduggery checks too."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Increase Effect",
        "xp": 15,
        "text": "Can pull a [CHALLENGE] too."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Frequency",
        "xp": 15,
        "text": "Usable twice per session."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Increase Number",
        "xp": 15,
        "text": "Pull 1 more die per copy of this upgrade."
      }
    ]
  },
  {
    "key": "sig_inventive_creation",
    "name": "Inventive Creation",
    "careerKey": "TECHNICIAN",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 39
      }
    ],
    "page": 147,
    "nodes": [
      false,
      true,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        false,
        true
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        false,
        true,
        false
      ]
    },
    "baseText": "Once per session (action): spend 2 Destiny Points: Mechanics check, Daunting ([DIFFICULTY][DIFFICULTY][DIFFICULTY][DIFFICULTY]). Pass: build, from parts at hand, a device that works as any item you choose of rarity 5 or less. It lasts until the encounter ends, then breaks down for good. The GM approves the device and the outcome.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Increase Rarity",
        "xp": 10,
        "text": "Rarity limit +1."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "Remove [SETBACK] from the activation check."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Increase Rarity",
        "xp": 10,
        "text": "Rarity limit +1."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Reduce Difficulty",
        "xp": 15,
        "text": "The check becomes Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY])."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Increase Rarity",
        "xp": 15,
        "text": "Rarity limit +1."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Change Scale",
        "xp": 15,
        "text": "Can build a vehicle no bigger than silhouette 2."
      }
    ]
  },
  {
    "key": "sig_unmatched_calibration",
    "name": "Unmatched Calibration",
    "careerKey": "TECHNICIAN",
    "sources": [
      {
        "book": "Special Modifications",
        "page": 40
      }
    ],
    "page": 148,
    "nodes": [
      true,
      false,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        true,
        false,
        true
      ],
      "row1to2": [
        true,
        false,
        false,
        true
      ]
    },
    "baseText": "Once per session (incidental): spend 2 Destiny Points: reroll up to 2 dice in your pool. Not [FORCE].",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Reduce Setback",
        "xp": 10,
        "text": "You can remove a [SETBACK] in place of rerolling it."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Increase Number",
        "xp": 10,
        "text": "Affects 1 more die per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Frequency",
        "xp": 10,
        "text": "Usable 1 more time per session per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Increase Number",
        "xp": 10,
        "text": "Affects 1 more die per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Minimize Risk",
        "xp": 15,
        "text": "Before rerolling, downgrade one [CHALLENGE] you picked to [DIFFICULTY]."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Optimization",
        "xp": 15,
        "text": "Before rerolling, upgrade one [ABILITY] you picked to [PROFICIENCY]."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Shared Acumen",
        "xp": 15,
        "text": "Can also work on a willing ally's pool in short range."
      }
    ]
  },
  {
    "key": "sig_this_one_is_mine",
    "name": "This One is Mine",
    "careerKey": "THEACE",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 36
      }
    ],
    "page": 7,
    "nodes": [
      true,
      false,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        false,
        true
      ],
      "row1h": [
        false,
        true,
        false
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        false,
        true,
        true
      ]
    },
    "baseText": "Once per session, piloting a vehicle or starship, spend 2 Destiny Points: call out one enemy craft of the same silhouette. For 2 rounds you duel. You may attack only each other, and nobody else can attack either craft.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Change Silhouette",
        "xp": 10,
        "text": "The target can be 1 silhouette larger or smaller per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 round longer per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 round longer per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Evasion",
        "xp": 10,
        "text": "While active, attacks on you are upgraded once per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Change Silhouette",
        "xp": 15,
        "text": "The target can be 1 silhouette larger or smaller per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Frequency",
        "xp": 15,
        "text": "Usable twice per session."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Evasion",
        "xp": 15,
        "text": "While active, attacks on you are upgraded once per copy of this upgrade."
      }
    ]
  },
  {
    "key": "sig_unmatched_survivability",
    "name": "Unmatched Survivability",
    "careerKey": "THEACE",
    "sources": [
      {
        "book": "Stay on Target",
        "page": 37
      }
    ],
    "page": 8,
    "nodes": [
      true,
      true,
      false,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        true,
        true,
        true,
        false
      ],
      "row1h": [
        false,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        true,
        false,
        true
      ]
    },
    "baseText": "Once per session, piloting a crippled vehicle or starship (hull trauma past its threshold) of silhouette 3 or less, as an incidental, spend 2 Destiny Points: for 3 rounds it runs as if not crippled, treating its hull trauma as equal to its threshold.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Change Silhouette",
        "xp": 10,
        "text": "Works on craft 1 silhouette larger per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Frequency",
        "xp": 10,
        "text": "Usable twice per session."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Durability",
        "xp": 10,
        "text": "While active, lower Critical Hit rolls against the craft by 10 per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Durability",
        "xp": 10,
        "text": "While active, lower Critical Hit rolls against the craft by 10 per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Change Silhouette",
        "xp": 15,
        "text": "Works on craft 1 silhouette larger per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Destiny",
        "xp": 15,
        "text": "Cost drops to 1 Destiny Point."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Duration",
        "xp": 15,
        "text": "Lasts until the encounter ends."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Reinforcement",
        "xp": 15,
        "text": "While active, weapons attacking the craft count their Crit rating as 1 higher."
      }
    ]
  },
  {
    "key": "sig_deadly",
    "name": "Deadly Reputation",
    "careerKey": "WAR",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 34
      }
    ],
    "page": 155,
    "nodes": [
      false,
      true,
      true,
      false
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        true,
        false,
        true
      ],
      "row1to2": [
        false,
        true,
        true,
        false
      ]
    },
    "baseText": "Once per session (incidental): spend 2 Destiny Points: until your next turn ends, every check that targets you gets one more [DIFFICULTY].",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 turn longer per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Deadly by Association",
        "xp": 10,
        "text": "Also covers checks that target your allies."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Add Setback",
        "xp": 10,
        "text": "Affected checks add [SETBACK] per copy of this upgrade."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Duration",
        "xp": 10,
        "text": "Lasts 1 turn longer per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Increase Effect",
        "xp": 15,
        "text": "Affected checks are also upgraded once."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Add Setback",
        "xp": 15,
        "text": "Affected checks add [SETBACK] per copy of this upgrade."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Destiny",
        "xp": 15,
        "text": "Activation costs 1 less Destiny Point."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Duration",
        "xp": 15,
        "text": "Lasts 1 turn longer per copy of this upgrade."
      }
    ]
  },
  {
    "key": "sig_unmatched_ferocity",
    "name": "Unmatched Ferocity",
    "careerKey": "WAR",
    "sources": [
      {
        "book": "Knights of Fate",
        "page": 35
      }
    ],
    "page": 156,
    "nodes": [
      false,
      true,
      false,
      true
    ],
    "baseXp": 30,
    "links": {
      "baseDown": [
        false,
        true,
        true,
        false
      ],
      "row1h": [
        true,
        false,
        true
      ],
      "row2h": [
        true,
        true,
        true
      ],
      "row1to2": [
        true,
        false,
        false,
        true
      ]
    },
    "baseText": "Once per session, after you pass a Melee attack on an engaged target, spend 2 Destiny Points: at the price of 4 strain plus 1 Conflict, attack the same target again with Melee at once, as an incidental, with one more [DIFFICULTY] (Formidable at most). If it passes, you can do it again, paying the strain and Conflict each time.",
    "upgrades": [
      {
        "row": 0,
        "col": 0,
        "name": "Reduce Strain",
        "xp": 10,
        "text": "Each extra attack costs 1 less strain."
      },
      {
        "row": 0,
        "col": 1,
        "name": "Change Skill",
        "xp": 10,
        "text": "Can also start from a passed Brawl check."
      },
      {
        "row": 0,
        "col": 2,
        "name": "Change Skill",
        "xp": 10,
        "text": "Can also start from a passed Lightsaber check."
      },
      {
        "row": 0,
        "col": 3,
        "name": "Reduce Strain",
        "xp": 10,
        "text": "Each extra attack costs 1 less strain."
      },
      {
        "row": 1,
        "col": 0,
        "name": "Destiny",
        "xp": 15,
        "text": "Activation costs 1 less Destiny Point."
      },
      {
        "row": 1,
        "col": 1,
        "name": "Change Target",
        "xp": 15,
        "text": "Each extra attack can go at a different target."
      },
      {
        "row": 1,
        "col": 2,
        "name": "Reduce Conflict",
        "xp": 15,
        "text": "You may pay 2 more strain in place of the 1 Conflict."
      },
      {
        "row": 1,
        "col": 3,
        "name": "Reduce Strain",
        "xp": 15,
        "text": "Each extra attack costs 1 less strain."
      }
    ]
  }
];
