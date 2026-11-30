'use strict';
// Force powers in plain words.
//
// data/force-powers.js is generated from the printed power trees and carries
// their terse box text. This file lays a clearer wording over it: a one-line
// summary of each power, its basic effect, and every upgrade, each written in
// our own words and saying what it costs and what it does. The rules are
// unchanged; only the wording is. The original text is kept on each power and
// upgrade as bookText.
//
// Upgrades are matched by name. Where a power has several different upgrades
// with the same name (Control, mostly), they are listed in the order they
// first appear in the tree, reading left to right, top to bottom.
(function () {
  const SW = window.SW = window.SW || {};

  // The common ones.
  const RANGE = 'Spend [FORCEPOINT]: the power reaches one range band further for each Range upgrade you own.';
  const RANGE2 = 'Spend [FORCEPOINT][FORCEPOINT]: the power reaches one range band further for each Range upgrade you own.';

  const PLAIN = {
    fp_alter: {
      summary: 'Reshape the ground and the air around you.',
      base: 'Spend [FORCEPOINT]: all ground within short range of you becomes difficult terrain until the end of your next turn. Or spend [FORCEPOINT] to make difficult ground there normal instead.',
      up: {
        Control: [
          'Spend [FORCEPOINT] and pass an Average ([DIFFICULTY][DIFFICULTY]) Survival check: you find food, water or other vital supplies within extreme range at once.',
          'Spend [FORCEPOINT]: everyone within short range of you is concealed by mist, dust or shadow, adding [SETBACK] or [BOOST] to checks as fits.',
          'Spend [FORCEPOINT]: share the senses of the animals in the area. Add [BOOST] to your Perception and Vigilance checks, plus whatever else the GM allows.',
          'The power also works on solid ground: packed earth, stone or ice.',
          'Spend [FORCEPOINT][FORCEPOINT]: a small patch of ground inside the area cannot be crossed at all.',
          'Spend [FORCEPOINT][FORCEPOINT]: the air in a small spot (up to 3 metres across) inside the area turns corrosive.',
          'Spend [FORCEPOINT][FORCEPOINT]: upgrade the difficulty of every check your opponents make inside the area once.',
        ],
        Range: RANGE2,
        Duration: 'After the power works, commit [FORCE] to keep the effect going for as long as you stay in range of the area.',
        Strength: 'Spend [FORCEPOINT]: choose one target for each Strength upgrade you own. They ignore the power\'s effects.',
        Mastery: 'If you used no dark side pips, add [LIGHT] to every other Force power check made inside the area. If you used no light side pips, add [DARK] to them instead.',
      },
    },
    fp_battle_meditation: {
      summary: 'Link your allies\' minds so they fight as one.',
      base: 'Spend [FORCEPOINT]: choose engaged allies, up to your Presence. Each adds one automatic [SUCCESS] to every check until the end of your next turn. If you used any dark side pips, each of them has Willpower 1 lower (minimum 1) for the rest of the encounter.',
      up: {
        Magnitude: 'Spend [FORCEPOINT]: affect more allies, as many again as your Presence for each Magnitude upgrade you own.',
        Range: RANGE,
        Control: [
          'Add an Easy ([DIFFICULTY]) Leadership check to the roll. If the power works and the check succeeds, you can also send simple orders to everyone affected.',
          'Suffer 4 strain: the power and its Range upgrades work at planetary scale, reaching across a battlefield or between ships.',
        ],
        Strength: 'Spend [FORCEPOINT][FORCEPOINT]: affected allies add a second automatic [SUCCESS].',
        Duration: 'Commit [FORCE][FORCE][FORCE] to keep the effect on each ally for as long as they stay in range.',
        Mastery: 'With no dark side pips: pick one skill, and everyone affected counts as having as many ranks in it as the best of them. With dark side pips: anyone affected must pass an Easy ([DIFFICULTY]) Discipline check to refuse your orders.',
      },
    },
    fp_bind: {
      summary: 'Hold an enemy in place.',
      base: 'Spend [FORCEPOINT]: one target within short range is immobilized (it cannot move) until the end of your next turn. If you used any dark side pips, the target also suffers 1 wound, ignoring soak, for each Force point you spent.',
      up: {
        Range: RANGE,
        Magnitude: 'Spend [FORCEPOINT][FORCEPOINT]: hold one more target in range for each Magnitude upgrade you own.',
        Strength: 'Spend [FORCEPOINT]: the target is also disoriented, for one round per Strength upgrade you own.',
        Control: [
          'Spend [FORCEPOINT]: each time a held target takes an action, it suffers strain equal to your Willpower.',
          'Spend [FORCEPOINT]: move the target one range band closer or further away.',
        ],
        Duration: 'Commit [FORCE][FORCE][FORCE] to keep every held target held.',
        Mastery: 'If the check is not already opposed, you may add an opposed Discipline check against one target. If it succeeds with no dark side pips, the target is staggered until the end of its next turn. If it succeeds with dark side pips, the target suffers a Critical Injury, +10 to the roll for each Force point spent.',
      },
    },
    fp_conjure: {
      summary: 'Call a weapon or a tool out of thin air.',
      base: 'Spend [FORCEPOINT]: a spectral copy of a Brawl or Melee weapon appears within reach. It vanishes at the end of your next turn. If the GM agrees, you can conjure a simple low-tech tool or item of encumbrance 1 or less instead.',
      up: {
        Duration: 'Commit [FORCE] to keep one conjured item for each Duration upgrade you own, for as long as it stays within medium range.',
        Number: 'Spend [FORCEPOINT][FORCEPOINT]: create one more identical copy for each Number upgrade you own.',
        Magnitude: 'Spend [FORCEPOINT]: the item can have 2 more encumbrance for each Magnitude upgrade you own.',
        Control: [
          'Spend [FORCEPOINT]: the item gains one of these qualities: Defensive 1, Deflection 1 or Stun 4.',
          'Spend [FORCEPOINT]: the item gains one of these qualities: Burn 3, Pierce 3 or Vicious 3.',
        ],
        Range: 'Spend [FORCEPOINT]: conjure and keep the item one range band further away, out to extreme.',
        Mastery: 'Spend [FORCEPOINT][FORCEPOINT][FORCEPOINT]: conjure a creature of silhouette 1 or smaller instead. It obeys you without thought until the end of your next turn. If you raise it from that creature\'s own corpse it lasts the whole encounter, but you gain 7 Conflict.',
      },
    },
    fp_ebb_flow: {
      summary: 'Drain your enemies\' energy, or restore your own.',
      base: 'Roll this together with any skill check, choosing Ebb or Flow. Ebb: spend [FORCEPOINT] to suffer 1 strain and deal 1 strain to everyone else engaged with you. Flow: spend [FORCEPOINT] to recover 1 strain. Either can be done only once per check.',
      up: {
        Magnitude: 'Spend [FORCEPOINT]: leave out one target for each Magnitude upgrade you own, so your friends are spared.',
        Range: 'Spend [FORCEPOINT][FORCEPOINT]: affect everyone within short range, not only those engaged with you.',
        Strength: [
          'Spend [FORCEPOINT]: the strain dealt or recovered goes up by 1.',
          'Spend [FORCEPOINT]: the [THREAT] or [ADVANTAGE] added by the upgrade before this one goes up by 1.',
          'Spend [FORCEPOINT]: the [SUCCESS] or [FAILURE] added by the upgrade before this one goes up by 1.',
        ],
        Control: [
          'Once per encounter, spend [FORCEPOINT][FORCEPOINT][FORCEPOINT]: ask the GM one yes-or-no question.',
          'Ebb: spend [FORCEPOINT] to add [THREAT] to checks by engaged opponents until your next turn. Flow: spend [FORCEPOINT] to add [ADVANTAGE] to checks with the same skill until the end of your next turn.',
          'Ebb: spend [FORCEPOINT] to add [FAILURE] to checks by engaged opponents until your next turn. Flow: spend [FORCEPOINT] to add [SUCCESS] to checks with the same skill until the end of your next turn.',
          'Commit [FORCE] for the rest of the encounter: roll a Force die with every skill check. Each pip, light or dark, adds [SUCCESS] or [ADVANTAGE]. Each dark pip also costs you 1 strain and 1 Conflict.',
          'Once per session. Ebb: a target that took 5 or more strain from this power adds [DESPAIR] to its next check. Flow: if you recovered 5 or more strain from it, add [TRIUMPH] to your next check.',
        ],
      },
    },
    fp_endure: {
      summary: 'Push through a Critical Injury as if it were not there.',
      base: 'When you suffer a Critical Injury of Easy ([DIFFICULTY]) severity, you can commit [FORCE] at once, even out of turn, to ignore it: it has no effect and does not add +10 to later injury rolls. When you take the die back, the injury hits you in full, unless it has been treated.',
      up: {
        Strength: 'Endure works on injuries one severity step worse for each Strength upgrade you own.',
        Control: 'Commit one more [FORCE] to ignore one more Critical Injury, once for each Control upgrade you own.',
        Duration: 'As an incidental, use Endure on an injury you already have, if it is one Endure could affect.',
        Magnitude: 'Use Endure for an ally within short range. It ends if they move further away.',
        Range: 'Use Endure for an ally within medium range. It ends if they move further away.',
        Mastery: 'When you use Endure, roll a Discipline check against the injury\'s severity with your Force dice added. If it succeeds and you roll Force points equal to the severity, the injury never happens.',
      },
    },
    fp_enhance: {
      summary: 'Let the Force power your body: run, leap and react beyond your limits.',
      base: 'Roll this together with an Athletics check. Spend [FORCEPOINT] to add [SUCCESS] or [ADVANTAGE] (your choice) to the check, once for every point you have.',
      up: {
        Control: [
          'Enhance also works with Coordination checks.',
          'Enhance also works with Resilience checks.',
          'Force Leap: as an action, roll your Force dice. Spend [FORCEPOINT] to jump across to anywhere within short range.',
          'Enhance also works with Piloting (Planetary) checks.',
          'Enhance also works with Brawl checks.',
          'Force Leap can go straight up as well as across.',
          'Enhance also works with Piloting (Space) checks.',
          'Commit [FORCE]: your Brawn is 1 higher (up to 6) for as long as you hold it.',
          'Commit [FORCE]: your Agility is 1 higher (up to 6) for as long as you hold it.',
          'Force Leap takes a maneuver instead of an action.',
        ],
        Range: 'Spend [FORCEPOINT]: Force Leap reaches one range band further for each Range upgrade you own.',
      },
    },
    fp_farsight: {
      summary: 'See what eyes alone cannot.',
      base: 'Spend [FORCEPOINT]: ignore darkness or blindness and see normally out to medium range for the rest of the round (about a minute outside a fight).',
      up: {
        Control: [
          'Spend [FORCEPOINT]: see microscopic detail on one object within reach.',
          'Spend [FORCEPOINT]: see through one object within medium range.',
          'Spend [FORCEPOINT]: make out fine detail on one object within medium range.',
          'Roll this together with a Vigilance or Perception check. Spend [FORCEPOINT] to add [SUCCESS] or [ADVANTAGE] to it.',
          'After the power works, commit [FORCE]: you count as having 1 more rank in Perception for as long as you hold it.',
          'Spend [FORCEPOINT][FORCEPOINT]: see in every direction at once.',
        ],
        Duration: 'Spend [FORCEPOINT]: the sight lasts one more round (or minute) for each Duration upgrade you own.',
        Range: 'Spend [FORCEPOINT]: see one range band further for each Range upgrade you own.',
        Mastery: 'Spend [FORCEPOINT][FORCEPOINT]: see as if you stood somewhere else, anywhere within close range at planetary scale, far beyond normal sight.',
      },
    },
    fp_foresee: {
      summary: 'Glimpse what is about to happen.',
      base: 'Spend [FORCEPOINT]: gain vague hints about your own future, up to a day ahead.',
      up: {
        Control: [
          'Roll this together with your initiative check. Spend [FORCEPOINT] to add [SUCCESS] to it.',
          'Everyone affected has +2 melee and ranged defence in the first round of combat.',
          'When rolled with initiative, spend [FORCEPOINT]: everyone affected takes one free maneuver before the first round starts.',
        ],
        Strength: 'Spend [FORCEPOINT]: pick out one specific detail for each Strength upgrade you own.',
        Magnitude: 'Spend [FORCEPOINT]: share the benefit with one engaged ally for each Magnitude upgrade you own.',
        Range: 'Spend [FORCEPOINT]: reach allies one range band further away for each Range upgrade you own.',
        Duration: 'Spend [FORCEPOINT]: see one more day ahead for each Duration upgrade you own.',
      },
    },
    fp_heal_harm: {
      summary: 'Mend a living body, or tear at it.',
      base: 'Heal (light side users only): spend [FORCEPOINT] to heal wounds equal to your Intellect on one living creature you are engaged with, or on yourself. Harm: spend [FORCEPOINT] to deal wounds equal to your Intellect, ignoring soak, to one engaged living target. Harm gives you 1 Conflict.',
      up: {
        Range: RANGE,
        Magnitude: 'Spend [FORCEPOINT][FORCEPOINT]: affect one more target in range for each Magnitude upgrade you own.',
        Control: [
          'Heal: if you used no dark side pips, the target also recovers strain equal to the wounds healed. Harm: if you used dark side pips, you recover strain equal to the wounds dealt.',
          'Heal: spend [FORCEPOINT] to remove one condition from the target. Harm: spend [FORCEPOINT] to heal someone wounds equal to those you dealt; whoever is healed gains 1 Conflict.',
          'Heal or deal extra wounds equal to your ranks in Medicine.',
          'Heal: add a Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Medicine check to the roll. If it succeeds, one target you heal also loses one Critical Injury. Harm: add a Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Medicine check, opposed by Resilience. If it succeeds, one target you wound also suffers a Critical Injury, +10 for every [ADVANTAGE][ADVANTAGE].',
        ],
        Strength: 'Spend [FORCEPOINT]: heal or deal 1 more wound for each Strength upgrade you own.',
        Mastery: 'Once per session. Heal: spend [FORCEPOINT][FORCEPOINT][FORCEPOINT][FORCEPOINT] to bring back one target who died since the end of your last turn. Harm: when this power kills, bring back one engaged character who died this encounter; you both gain 7 Conflict.',
      },
    },
    fp_imbue: {
      summary: 'Lend an ally your strength for a moment.',
      base: 'Spend [FORCEPOINT][FORCEPOINT]: raise one characteristic of another engaged character by 1 (up to 6) until the end of your next turn. Once per character per encounter. If you used dark side pips, raise a second characteristic too, but you and the target each suffer 3 strain.',
      up: {
        Strength: 'With no dark side pips: Critical Injuries the target suffers or deals roll 10 lower for each Strength upgrade you own. With no light side pips: they roll 10 higher instead.',
        Control: 'Spend [FORCEPOINT]: the target counts as having your ranks in one skill.',
        Range: RANGE2,
        Mastery: 'The boost is +2 (up to 7) instead of +1.',
        Duration: 'Commit [FORCE] to keep the boost going for as long as the target stays in range.',
      },
    },
    fp_influence: {
      summary: 'Touch another mind: calm it, frighten it, or bend it.',
      base: 'Spend [FORCEPOINT]: one living target you are engaged with suffers 1 strain. When you shape feelings, light side pips can only stir good ones (calm, friendship) and dark side pips only bad ones (fear, rage, hatred). Either can cause confusion.',
      up: {
        Range: RANGE,
        Magnitude: 'Spend [FORCEPOINT]: affect one more target for each Magnitude upgrade you own.',
        Control: [
          'Add an opposed Discipline check against the target. If it succeeds and you spend [FORCEPOINT], the target feels an emotion you choose or believes something untrue, for 1 round or 5 minutes.',
          'Roll this together with a Coercion, Charm, Deception, Leadership or Negotiation check. Spend [FORCEPOINT] to add [SUCCESS] or [ADVANTAGE] (your choice) to it.',
        ],
        Strength: 'The basic power deals 2 strain instead of 1.',
        Duration: 'Spend [FORCEPOINT]: the effect lasts one more round (or minute) for each Duration upgrade you own.',
      },
    },
    fp_manipulate: {
      summary: 'Mend machines with a thought.',
      base: 'Spend [FORCEPOINT]: one vehicle or starship you are engaged with recovers 1 system strain. You can do this several times in one use.',
      up: {
        Control: [
          'Commit [FORCE]: one damaged weapon or item works as if undamaged for as long as you hold it.',
          'Commit [FORCE]: the system strain threshold of one engaged vehicle is 3 higher for each die committed.',
          'Roll this together with a Mechanics check. Spend [FORCEPOINT] to add [SUCCESS] or [ADVANTAGE] to it.',
          'Spend [FORCEPOINT]: an engaged droid heals wounds equal to your Intellect.',
          'When you attack a droid, vehicle or other machine at engaged range, spend [FORCEPOINT] to deal 1 extra strain or system strain.',
          'Commit [FORCE]: the hull trauma threshold of one engaged vehicle is 3 higher for each die committed.',
          'Commit [FORCE]: upgrade your Computers and Mechanics checks once for as long as you hold it.',
        ],
        Strength: 'Spend [FORCEPOINT]: the target recovers 1 more strain or system strain, or heals 1 more wound, for each Strength upgrade you own.',
        Range: RANGE,
        Mastery: 'When rolled with a Mechanics check, spend [FORCEPOINT][FORCEPOINT] to add [TRIUMPH] to it.',
      },
    },
    fp_misdirect: {
      summary: 'Hide things in plain sight, or show what is not there.',
      base: 'Spend [FORCEPOINT]: one target within short range cannot see or sense one person or object (silhouette 1 or smaller) that you choose, until the start of your next turn.',
      up: {
        Range: RANGE,
        Duration: 'Commit [FORCE][FORCE] to keep the illusion going for as long as the fooled target stays in range.',
        Strength: 'Spend [FORCEPOINT][FORCEPOINT]: hide or create something one silhouette larger for each Strength upgrade you own.',
        Control: [
          'Change how the person or object looks, instead of hiding it.',
          'Make the target see one person or object that is not there.',
          'Commit one or more [FORCE]: attacks against you add [THREAT] for each die committed.',
        ],
        Magnitude: 'Spend [FORCEPOINT]: fool more targets, as many again as your Presence for each Magnitude upgrade you own.',
        Mastery: 'Spend [FORCEPOINT][FORCEPOINT]: hide or create extra things, as many as your Cunning plus your ranks in Deception.',
      },
    },
    fp_move: {
      summary: 'Lift, push and throw things without touching them.',
      base: 'Spend [FORCEPOINT]: move one object of silhouette 0 (something a person could carry) that is within short range to anywhere within the power\'s range. The range starts at short.',
      up: {
        Magnitude: 'Spend [FORCEPOINT]: move one more object for each Magnitude upgrade you own.',
        Strength: 'Spend [FORCEPOINT]: move objects one silhouette larger for each Strength upgrade you own.',
        Range: RANGE,
        Control: [
          'Hurl an object at a target: add a Discipline check to the roll, with difficulty equal to the object\'s silhouette. On a hit it deals damage of 10 times its silhouette (5 for silhouette 0).',
          'Pull objects out of secure mountings, or out of someone\'s grip.',
          'Fine control: do anything at range that you could do with your hands.',
        ],
      },
    },
    fp_protect_unleash: {
      summary: 'Turn energy aside, or hurl it at your enemies.',
      base: 'Protect: roll your Force dice with an Average ([DIFFICULTY][DIFFICULTY]) Discipline check. Spend [FORCEPOINT][FORCEPOINT] to reduce the damage of an energy attack (a blaster, a lightsaber) hitting you or an engaged ally by your Willpower, plus 1 for each [SUCCESS]. Dark side users can protect only themselves. Unleash: roll your Force dice as a ranged attack, an Average ([DIFFICULTY][DIFFICULTY]) Discipline check. If it succeeds and you spend [FORCEPOINT][FORCEPOINT], it hits: short range, damage equal to your Willpower, Crit 4. Unleash gives you 1 Conflict.',
      up: {
        Range: RANGE2,
        Strength: 'Spend [FORCEPOINT]: Protect blocks 1 more damage, or Unleash deals 1 more, for each Strength upgrade you own.',
        Control: [
          'Protect: spend [ADVANTAGE] from the check to gain +1 defence. Unleash: spend [ADVANTAGE] to deal 1 strain to the target.',
          'Protect: spend [FORCEPOINT] to guard against every kind of attack, not only energy. Unleash: spend [FORCEPOINT] to give the attack Ensnare 2.',
          'Once per session, by spending a Destiny point: light side users may use Protect out of turn as an incidental; dark side users may use Unleash as a maneuver.',
        ],
        Magnitude: 'Spend [FORCEPOINT]: affect one more target in range for each Magnitude upgrade you own.',
        Duration: 'Protect: if you used no dark side pips, the protection applies to every attack that hits the target. Unleash: spend [FORCEPOINT] to give the attack Burn 2.',
        Mastery: 'Protect (light side users): spend [FORCEPOINT][FORCEPOINT] to throw back any attack you reduce to 0 damage, dealing its original damage to the attacker. Unleash (dark side users): spend [FORCEPOINT] to make the attack\'s Crit rating 1.',
      },
    },
    fp_seek: {
      summary: 'Let the Force lead you to what is lost or hidden.',
      base: 'Spend [FORCEPOINT][FORCEPOINT]: sense the rough location or direction of a person or object you know of, however far away. Or spend [FORCEPOINT] and pass an Average ([DIFFICULTY][DIFFICULTY]) Vigilance check (opposed by Discipline if someone made the illusion) to see through an illusion.',
      up: {
        Magnitude: 'Spend [FORCEPOINT]: learn one more detail about where the target is for each Magnitude upgrade you own.',
        Control: [
          'Commit [FORCE]: upgrade your Vigilance and Perception checks once for as long as you hold it.',
          'Spend [FORCEPOINT]: track one more target.',
          'Commit [FORCE][FORCE][FORCE]: your attacks gain Pierce equal to your Cunning plus your ranks in Perception.',
        ],
        Strength: 'Spend [FORCEPOINT]: dispel one Force illusion for each Strength upgrade you own.',
        Duration: 'Commit [FORCE] to keep tracking the target as it moves.',
        Mastery: 'Roll your Force dice and spend [FORCEPOINT][FORCEPOINT][FORCEPOINT]: add [TRIUMPH] to your attacks against one target for the rest of the encounter.',
      },
    },
    fp_sense: {
      summary: 'Feel the living things, and the feelings, around you.',
      base: 'Spend [FORCEPOINT]: sense every living thing within short range. Or spend [FORCEPOINT] to feel the current emotions of one living target you are engaged with.',
      up: {
        Control: [
          'Commit [FORCE]: once per round, when you are attacked, upgrade the difficulty of that attack once.',
          'Spend [FORCEPOINT]: read the surface thoughts of one living target you are engaged with.',
          'Commit [FORCE]: once per round, when you make an attack, upgrade it once.',
        ],
        Duration: 'Each committed effect of Sense can trigger one more time per round.',
        Range: RANGE,
        Magnitude: 'Spend [FORCEPOINT]: sense the emotions or thoughts of one more target for each Magnitude upgrade you own.',
        Strength: 'The committed effects of Sense upgrade twice instead of once.',
      },
    },
    fp_suppress: {
      summary: 'Smother other Force users\' powers.',
      base: 'Spend [FORCEPOINT]: until the end of your next turn, Force power checks made against you or any ally within short range add one automatic [FAILURE].',
      up: {
        Strength: 'Spend [FORCEPOINT]: add one more automatic [FAILURE] for each Strength upgrade you own.',
        Duration: 'Commit [FORCE] to keep the effect on each protected ally while they stay in range.',
        Range: RANGE,
        Control: [
          'Commit one or more [FORCE]: when an enemy uses a Force power on you, it has 1 fewer Force point for each die committed.',
          'Once per session, spend a Destiny point to use Suppress out of turn, as an incidental.',
          'Add an opposed Discipline check against another Force user within short range. If it succeeds and you spend [FORCEPOINT][FORCEPOINT], the target takes back all its committed Force dice and everything they were sustaining ends.',
          'When an enemy uses a hostile Force power on someone you are protecting and draws on dark side pips, that enemy suffers strain equal to your ranks in Discipline.',
        ],
      },
    },
  };

  for (const p of SW.forcePowers || []) {
    const pl = PLAIN[p.key];
    if (!pl) continue;
    p.summary = pl.summary;
    p.bookText = p.baseText;
    p.baseText = pl.base;
    const seen = {};   // upgrade name -> its distinct texts, in order of appearance
    for (const c of p.cells || []) {
      const list = seen[c.name] || (seen[c.name] = []);
      let i = list.indexOf(c.text);
      if (i < 0) { list.push(c.text); i = list.length - 1; }
      const u = (pl.up || {})[c.name];
      const t = Array.isArray(u) ? u[i] : (i === 0 ? u : undefined);
      if (t) { c.bookText = c.text; c.text = t; }
    }
  }
})();
