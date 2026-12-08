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
      base: 'You must be touching the ground, and it only works on loose natural ground such as dirt, sand, mud or thick plants. Difficult: spend [FORCEPOINT] to turn all the ground within short range of you into difficult terrain until the end of your next turn. Normal: spend [FORCEPOINT] to make all the ground within short range of you normal terrain until the end of your next turn.',
      up: {
        Control: [
          'Spend [FORCEPOINT] and pass an Average ([DIFFICULTY][DIFFICULTY]) Survival check: you find food, water or other vital supplies within extreme range at once.',
          'Spend [FORCEPOINT]: everyone within short range of you gains concealment while the power lasts. Ranged attacks and Perception checks against them add [SETBACK]; their Stealth checks add [BOOST].',
          'Spend [FORCEPOINT]: share the senses of the animals in the area. Add [BOOST] to your Perception and Vigilance checks, plus whatever else the GM allows.',
          'The power also works on solid ground: packed earth, stone or ice.',
          'Spend [FORCEPOINT][FORCEPOINT]: a patch of ground inside the area, up to 3 meters across, becomes impassable while the power lasts. You can do this again for another patch.',
          'Spend [FORCEPOINT][FORCEPOINT]: the air in a spot up to 3 meters across inside the area turns corrosive while the power lasts, with a rating equal to your Force rating. You can do this again for another spot.',
          'Spend [FORCEPOINT][FORCEPOINT]: upgrade the difficulty of every check your opponents make inside the area once. You can pay for this only once per check.',
        ],
        Range: RANGE2,
        Duration: 'After the power works, commit [FORCE] to keep the effect going for as long as you stay in range of the area.',
        Strength: 'Spend [FORCEPOINT]: choose one target for each Strength upgrade you own. They ignore the power\'s effects.',
        Mastery: 'If you used no dark side pips, add [LIGHT] to every other Force power check made inside the area. If you used no light side pips, add [DARK] to them instead.',
      },
    },
    fp_battle_meditation: {
      summary: 'Link your allies\' minds so they fight as one.',
      base: 'Spend [FORCEPOINT]: choose engaged allies, up to your Presence (you are not one of them). Each adds one automatic [SUCCESS] to every check until the end of your next turn. If you used any dark side pips, each of them has Willpower 1 lower (minimum 1) for the rest of the encounter.',
      up: {
        Magnitude: 'Spend [FORCEPOINT]: affect more allies, as many again as your Presence for each Magnitude upgrade you own.',
        Range: RANGE,
        Control: [
          'Add an Easy ([DIFFICULTY]) Leadership check to the roll. If the power works and the check succeeds, you can also send simple orders to everyone affected.',
          'Suffer 4 strain before you roll: for this use only, the power starts at close range on the planetary scale instead of engaged, and each Range upgrade adds planetary-scale range bands.',
        ],
        Strength: 'Spend [FORCEPOINT][FORCEPOINT]: affected allies add a second automatic [SUCCESS].',
        Duration: 'Commit [FORCE][FORCE][FORCE] to keep the effect on each ally for as long as they stay in range.',
        Mastery: 'With no dark side pips: pick one skill, and everyone affected counts as having as many ranks in it as the best of them. With dark side pips: anyone affected must pass an Easy ([DIFFICULTY]) Discipline check to refuse your orders.',
      },
    },
    fp_bind: {
      summary: 'Hold an enemy in place.',
      base: 'Spend [FORCEPOINT]: one target within short range is immobilized (it cannot take maneuvers) until the end of your next turn. If you used any dark side pips, it also suffers 1 wound, ignoring soak, for each Force point you spent.',
      up: {
        Range: RANGE,
        Magnitude: 'Spend [FORCEPOINT][FORCEPOINT]: hold one more target in range for each Magnitude upgrade you own.',
        Strength: 'Spend [FORCEPOINT]: the target is also disoriented, for one round per Strength upgrade you own.',
        Control: [
          'Spend [FORCEPOINT]: each time a held target takes an action, it suffers strain equal to your Willpower.',
          'Spend [FORCEPOINT]: move the target one range band closer or further away.',
        ],
        Duration: 'After the power works, commit [FORCE][FORCE][FORCE]: every target you immobilized or staggered stays that way for as long as the dice stay committed and it stays in range.',
        Mastery: 'If the check is not already opposed, you may add an opposed Discipline check against one target. If the power works and you win: with no dark side pips the target is staggered until the end of your next turn; with any dark side pips it suffers a Critical Injury, +10 to the roll for each Force point spent.',
      },
    },
    fp_conjure: {
      summary: 'Call a weapon or a tool out of thin air.',
      base: 'Spend [FORCEPOINT]: a spectral Brawl or Melee weapon appears within engaged range of you. It has Damage +3, Critical 3, Range Engaged and Cortosis, and works like a normal weapon. It vanishes at the end of your next turn, or at once if it goes beyond short range of you. If the GM agrees, you can make a simple low-tech tool or item of encumbrance 1 or less instead.',
      up: {
        Duration: 'After the power works, commit [FORCE]: one conjured item for each Duration upgrade you own stays in existence for as long as it remains within short range of you. Any that goes further vanishes.',
        Number: 'Spend [FORCEPOINT][FORCEPOINT]: create one more identical copy for each Number upgrade you own.',
        Magnitude: 'Spend [FORCEPOINT]: the item can have 2 more encumbrance for each Magnitude upgrade you own. When conjuring a creature with Mastery, it can instead be one silhouette larger for each Magnitude upgrade you own.',
        Control: [
          'Spend [FORCEPOINT]: one conjured weapon gains Defensive 1, Deflection 1 or Stun 4. You can do this again for a different one of these qualities, but not the same one twice.',
          'Spend [FORCEPOINT]: one conjured weapon gains Burn 3, Pierce 3 or Vicious 3. You can do this again for a different one of these qualities, but not the same one twice.',
        ],
        Range: 'Spend [FORCEPOINT]: conjure and keep the item one range band further away, out to extreme.',
        Mastery: 'Spend [FORCEPOINT][FORCEPOINT][FORCEPOINT]: conjure a creature of silhouette 1 or smaller instead of an item, using the profile of a minion of your choice. It obeys you until the end of your next turn; spend a maneuver to have it take an action and a maneuver. If you have a corpse of silhouette 1 or smaller, you can animate it instead with its own profile, and it then lasts until the end of the encounter, but you gain 7 Conflict.',
      },
    },
    fp_ebb_flow: {
      summary: 'Drain your enemies\' energy, or restore your own.',
      base: 'Roll this together with any skill check, choosing Ebb or Flow. Ebb: spend [FORCEPOINT] to suffer 1 strain and deal 1 strain to everyone else engaged with you. Flow: spend [FORCEPOINT] to recover 1 strain. Either can be done only once per check.',
      up: {
        Magnitude: 'Spend [FORCEPOINT]: leave out one target for each Magnitude upgrade you own, so your friends are spared.',
        Range: 'Spend [FORCEPOINT][FORCEPOINT]: affect everyone within short range, not only those engaged with you. This widens the strain only: the Threat and Failure upgrades still reach engaged opponents.',
        Strength: [
          'Spend [FORCEPOINT]: the strain dealt or recovered goes up by 1. The strain you suffer yourself from Ebb stays at 1.',
          'Spend [FORCEPOINT]: the [THREAT] or [ADVANTAGE] added by the upgrade before this one goes up by 1.',
          'Spend [FORCEPOINT]: the [SUCCESS] or [FAILURE] added by the upgrade before this one goes up by 1.',
        ],
        Control: [
          'Once per encounter, spend [FORCEPOINT][FORCEPOINT][FORCEPOINT]: ask the GM one yes-or-no question about current events. The GM must answer truthfully, though the answer can still mislead.',
          'Ebb: spend [FORCEPOINT] to add [THREAT] to every check made by engaged opponents until the end of your next turn. Flow: spend [FORCEPOINT] to add [ADVANTAGE] to your own checks with the same skill until the end of your next turn.',
          'Ebb: spend [FORCEPOINT] to add [FAILURE] to every check made by engaged opponents until the end of your next turn. Flow: spend [FORCEPOINT] to add [SUCCESS] to your own checks with the same skill until the end of your next turn.',
          'Commit [FORCE] for the rest of the encounter: roll a Force die with every skill check. Each pip, light or dark, adds [SUCCESS] or [ADVANTAGE]. Each dark pip also costs you 1 strain and 1 Conflict.',
        ],
        // Printed as Control on the tree; the write-up and the community read it as Mastery.
        Mastery: 'Once per session for each side. Ebb: if one use of this power dealt 5 or more strain to a character, you may add an automatic [DESPAIR] to that character\'s next skill check. Flow: if one use of it recovered 5 or more of your strain, you may add an automatic [TRIUMPH] to your next skill check.',
      },
    },
    fp_endure: {
      summary: 'Push through a Critical Injury as if it were not there.',
      base: 'When you suffer a Critical Injury of Easy ([DIFFICULTY]) severity, you can commit [FORCE] at once, even out of turn, to ignore it: it has no effect and does not add +10 to later injury rolls. When you take the die back, the injury hits you in full, unless it has been treated.',
      up: {
        Strength: [
          'Endure works on injuries one severity step worse for each Strength upgrade you own. The Dead result box is not one of these steps.',
          'Endure can also hold off a Dead result, but only until the end of the encounter or until you take the die back. A Dead result can\'t be treated or healed.',
        ],
        Control: 'Commit one more [FORCE] to ignore one more Critical Injury, once for each Control upgrade you own.',
        Duration: 'As an incidental, use Endure on an injury you already have, if it is one Endure could affect.',
        Magnitude: 'Use Endure for an ally within short range. It ends if they move further away.',
        Range: 'Use Endure for an ally within medium range. It ends if they move further away.',
        Mastery: 'When you use Endure you may roll a Discipline check instead of committing [FORCE]: its difficulty is the injury\'s severity, with Force dice added up to your Force rating. If it succeeds and you roll at least as many Force points as the severity has [DIFFICULTY], you never suffer the injury. This can\'t stop a Dead result.',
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
          'Commit [FORCE]: your Brawn is 1 higher (up to 6) for as long as you hold it. It adds to other bonuses, but not to itself.',
          'Commit [FORCE]: your Agility is 1 higher (up to 6) for as long as you hold it. It adds to other bonuses, but not to itself.',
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
          'After the power works, commit [FORCE]: you gain 1 rank in Perception (to a maximum of 5) for as long as you hold the die. It adds to other bonuses, but not to itself.',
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
          'When rolled with initiative, everyone affected has +2 melee and ranged defense in the first round of combat.',
          'When rolled with initiative, spend [FORCEPOINT]: everyone affected takes one free maneuver before the first round starts.',
        ],
        Strength: 'Spend [FORCEPOINT]: pick out one specific detail for each Strength upgrade you own.',
        Magnitude: 'Spend [FORCEPOINT]: share the benefit with one engaged ally for each Magnitude upgrade you own. They get everything it gives you, the vision included.',
        Range: 'Spend [FORCEPOINT]: reach allies one range band further away for each Range upgrade you own.',
        Duration: 'Spend [FORCEPOINT]: see one more day ahead for each Duration upgrade you own.',
      },
    },
    fp_heal_harm: {
      summary: 'Mend a living body, or tear at it.',
      base: 'Heal (light side users only): spend [FORCEPOINT] to heal wounds equal to your Intellect on one living creature you are engaged with, or on yourself. This counts as one stimpack use on that target. Harm: spend [FORCEPOINT] to deal wounds equal to your Intellect, ignoring soak, to one engaged living target. Harm gives you 1 Conflict.',
      up: {
        Range: RANGE,
        Magnitude: 'Spend [FORCEPOINT][FORCEPOINT]: affect one more target in range for each Magnitude upgrade you own.',
        Control: [
          'Heal: if you used no dark side pips, the target also recovers strain equal to the wounds healed. Harm: if you used any dark side pips, you recover strain equal to the wounds you dealt to one target.',
          'Heal: spend [FORCEPOINT] to end staggered, immobilized or disoriented on one target. Harm: spend [FORCEPOINT] to heal one engaged living creature (you may pick yourself) by the wounds you dealt to one target; it counts as a stimpack use and that character gains 1 Conflict. Each use must heal someone different.',
          'Heal or deal extra wounds equal to your ranks in Medicine.',
          'Heal: add a Hard ([DIFFICULTY][DIFFICULTY][DIFFICULTY]) Medicine check to the roll. If you heal a target at least 1 wound and the check succeeds, that target also loses one Critical Injury. Harm: if the check is not already opposed, add an opposed Medicine check against the target\'s Resilience. If you wound the target and win, it also suffers a Critical Injury, +10 to the roll for each [ADVANTAGE][ADVANTAGE] you spend.',
        ],
        Strength: 'Spend [FORCEPOINT]: heal or deal 1 more wound for each Strength upgrade you own.',
        Mastery: 'Once per session. Heal: spend [FORCEPOINT][FORCEPOINT][FORCEPOINT][FORCEPOINT] to revive one target of the power who died since the end of your last turn; the injury that killed them is removed. Harm: when this power kills a sentient living target, revive one engaged character who died this encounter; the injury that killed them is removed, and you and they each gain 7 Conflict.',
      },
    },
    fp_imbue: {
      summary: 'Lend an ally your strength for a moment.',
      base: 'Spend [FORCEPOINT][FORCEPOINT]: raise one characteristic of another engaged character by 1 (up to 6) until the end of your next turn. One character per check, and each character once per encounter. If you used dark side pips, raise a second characteristic too, but you and the target each suffer 3 strain.',
      up: {
        Strength: 'With no dark side pips: Critical Injuries the target suffers or deals roll 10 lower for each Strength upgrade you own. With no light side pips: they roll 10 higher instead.',
        Control: 'Spend [FORCEPOINT]: while the boost lasts, the target counts as having your ranks in one skill that uses the characteristic you raised.',
        Range: RANGE2,
        Mastery: 'The boost is +2 (up to 7) instead of +1.',
        Duration: [
          'After the power works, commit [FORCE][FORCE] to keep the boost going for as long as the target stays in range.',
          'Keeping the boost going takes only [FORCE] committed instead of [FORCE][FORCE].',
        ],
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
          'Commit [FORCE]: one damaged weapon or item works as if undamaged for as long as the die stays committed. Commit another [FORCE] for each further item.',
          'Commit [FORCE]: the system strain threshold of one engaged vehicle is 3 higher for each die committed.',
          'Roll this together with a Mechanics check. Spend [FORCEPOINT] to add [SUCCESS] or [ADVANTAGE] to it.',
          'Spend [FORCEPOINT]: an engaged droid heals wounds equal to your Intellect. This counts as one use of an emergency repair patch on that droid.',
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
      base: 'Spend [FORCEPOINT]: one living target within short range stops perceiving one person or object of silhouette 1 or smaller that it could otherwise see. It can\'t see or sense it in any way until the start of your next turn.',
      up: {
        Range: RANGE,
        Duration: 'Commit [FORCE][FORCE] to keep the illusion going for as long as the fooled target stays in range.',
        Strength: 'Spend [FORCEPOINT][FORCEPOINT]: hide or create something one silhouette larger for each Strength upgrade you own.',
        Control: [
          'Change how the person or object looks, instead of hiding it.',
          'Instead of hiding something, show the target a phantom person, creature or object of silhouette 1 or smaller. Add an opposed Deception check against the target\'s Vigilance to the roll; the illusion works only if you also win it. If you used dark side pips, each target also suffers 1 strain for each Force point you spent.',
          'Commit one or more [FORCE]: attacks against you add [THREAT] for each die committed.',
        ],
        Magnitude: 'Spend [FORCEPOINT]: fool more targets, as many again as your Presence for each Magnitude upgrade you own.',
        Mastery: 'Spend [FORCEPOINT][FORCEPOINT]: hide or create extra things, as many as your Cunning plus your ranks in Deception.',
      },
    },
    fp_move: {
      summary: 'Lift, push and throw things without touching them.',
      base: 'Spend [FORCEPOINT]: move one object of silhouette 0 (something a person could carry) that is within short range to anywhere within the power\'s range. The range starts at short. This can be done once per check; Magnitude moves more.',
      up: {
        Magnitude: 'Spend [FORCEPOINT]: move one more object for each Magnitude upgrade you own.',
        Strength: 'Spend [FORCEPOINT]: move objects one silhouette larger for each Strength upgrade you own.',
        Range: RANGE,
        Control: [
          'Hurl objects as a ranged attack: add a Discipline check to the roll, with difficulty equal to the object\'s silhouette instead of the range difficulty. You need enough Force points to move the object to the target, and you must succeed. It hits for 10 damage per silhouette (5 for silhouette 0) plus net [SUCCESS], and the object is damaged too. Ranged defense, aiming and soak work as normal; several objects at several targets use the Auto-fire rules.',
          'Pull objects out of secure mountings, or out of someone\'s grip.',
          'Fine control: do anything at range that you could do with your hands.',
        ],
      },
    },
    fp_protect_unleash: {
      summary: 'Turn energy aside, or hurl it at your enemies.',
      base: 'Protect: choose yourself or an engaged ally (dark side users: only yourself). Roll your Force dice with an Average ([DIFFICULTY][DIFFICULTY]) Discipline check, spend [FORCEPOINT][FORCEPOINT] and pass the check. Until the start of your next turn, the first energy hit on that character (blaster, lightsaber, Force power and the like) loses damage equal to your Willpower plus 1 for each [SUCCESS]. Unleash: roll your Force dice as a ranged attack, with an Average ([DIFFICULTY][DIFFICULTY]) Discipline check in place of the range difficulty. It hits only if the check succeeds and you spend [FORCEPOINT][FORCEPOINT]: short range, base damage equal to your Willpower plus net [SUCCESS], Crit 4. Unleash gives you 1 Conflict.',
      up: {
        Range: RANGE2,
        Strength: 'Spend [FORCEPOINT]: Protect blocks 1 more damage, or Unleash deals 1 more, for each Strength upgrade you own.',
        Control: [
          'Protect: for each [ADVANTAGE] you spend from the Discipline check, you gain +1 ranged and melee defense until the start of your next turn. Unleash: for each [ADVANTAGE] you spend from the Discipline check, the target suffers 1 strain, and soak doesn\'t reduce it.',
          'Protect: spend [FORCEPOINT] to guard against every kind of attack, not only energy. Unleash: spend [FORCEPOINT] to give the attack Ensnare 2.',
          'Once per session, by spending a Destiny point: light side users may use Protect out of turn as an incidental; dark side users may use Unleash as a maneuver.',
        ],
        Magnitude: 'Protect: spend [FORCEPOINT] to shield one more character for each Magnitude upgrade you own; it still cuts the damage of only one hit among them all. Unleash: spend [FORCEPOINT] to also hit one more enemy engaged with your target for each Magnitude upgrade you own, for the same damage; each enemy can be hit only once.',
        Duration: 'Protect: if you used no dark side pips, the barrier cuts every energy attack that hits the target before the start of your next turn, not just the first. Unleash: spend [FORCEPOINT] to give the attack Burn 2.',
        Mastery: 'Protect (light side users): spend [FORCEPOINT][FORCEPOINT]: every attack this power brings to 0 damage, counted before soak, rebounds on its attacker for the damage it would have done before your reduction. Unleash (dark side users): spend [FORCEPOINT] to lower the attack\'s Crit rating to 1.',
      },
    },
    fp_seek: {
      summary: 'Let the Force lead you to what is lost or hidden.',
      base: 'Spend [FORCEPOINT][FORCEPOINT]: learn roughly where a person or object you know of is, or which way it lies, however far away. Or spend [FORCEPOINT] and pass an Average ([DIFFICULTY][DIFFICULTY]) Vigilance check rolled with the power to see through every trick fooling your senses: holograms, cloaking, Force illusions, even disguises if the GM allows (not lies). If another Force user made the illusion, your Vigilance is opposed by their Discipline instead.',
      up: {
        Magnitude: 'Spend [FORCEPOINT]: learn one more detail about where the target is for each Magnitude upgrade you own.',
        Control: [
          'Commit [FORCE]: upgrade your Vigilance and Perception checks once for as long as you hold it.',
          'Spend [FORCEPOINT]: track one more target.',
          'Commit [FORCE][FORCE][FORCE]: your attacks gain Pierce equal to your Cunning plus your ranks in Perception, or add that much to a Pierce rating they already have.',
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
        Range: 'Spend [FORCEPOINT]: you sense living things one range band further for each Range upgrade you own.',
        Magnitude: 'Spend [FORCEPOINT]: sense the emotions or thoughts of one more target for each Magnitude upgrade you own.',
        Strength: 'The committed effects of Sense upgrade twice instead of once.',
      },
    },
    fp_suppress: {
      summary: 'Smother other Force users\' powers.',
      base: 'Spend [FORCEPOINT]: until the end of your next turn, an enemy who makes a skill check as part of a Force power check against you or any ally within short range adds one automatic [FAILURE] to it.',
      up: {
        Strength: 'Spend [FORCEPOINT]: add one more automatic [FAILURE] for each Strength upgrade you own.',
        Duration: 'Commit [FORCE] to keep the effect on each protected ally while they stay in range.',
        Range: RANGE,
        Mastery: 'Add an opposed Discipline check against another Force user within short range. If it succeeds and you spend [FORCEPOINT][FORCEPOINT], the target takes back all its committed Force dice and everything they were sustaining ends.',
        Control: [
          'Commit one or more [FORCE]: when an enemy uses a Force power on you, it has 1 fewer Force point for each die committed.',
          'Once per session, spend a Destiny point to use Suppress out of turn, as an incidental.',
          'When an enemy targets you or anyone else under your Suppress with a hostile Force power and uses dark side pips to generate Force points, that enemy suffers strain equal to your ranks in Discipline.',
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
