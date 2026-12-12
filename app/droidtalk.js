'use strict';
// Droid chatter: who says what, and when. Each droid has a beat. R2 and T3
// talk the crew through starship combat; HK-47 coaches combat (and skill
// checks when K-2SO is away); K-2SO takes skill checks and quotes the odds;
// the R5 frets over whatever breaks (Critical Injuries, Despair, threat,
// ship damage); BB-9E keeps the file on Obligation, Duty, Morality and the
// Destiny pool; the Gonk droid knows gear and encumbrance, but only a
// character with Speaks Binary can tell (app/wizard.js hides its
// translation otherwise). The pit droids are the crafting crew: tips at the
// workbench, and squabbles among themselves. C-3PO coaches social checks;
// C-3PX, the assassin in a protocol droid's plating, takes initiative,
// stealth and deceit. B1 and B2 are a double act, B1 sets it up and B2
// answers deadpan, and a few other pairs trade a line when both are aboard.
// BB-8 is the navigator: the Galaxy Map, Astrogation checks and hyperspace
// jumps.
// Skippy, an R5 unit who believes the Force speaks to him, takes the Force:
// Force dice, light and dark results, committing dice, powers and upgrades.
// Tips come in the moment (after a roll, opening a crew station, a new
// round); tab changes bring flavour only. Every tip is our own wording of
// the EotE Core Rulebook's rules. No DOM here: the bubble lives in
// app/wizard.js (droidSay).
//   R2  cheeky problem-solver: smug, brave, protective, short translations
//   T3  quiet technician: measured, practical, firm when it disagrees
//   HK-47  polite assassin: labelled sentences, "Master", the odd "meatbag"
//   B1  anxious and eager, literal, says "Roger, roger"
//   B2  the straight man: flat, brief, unimpressed
//   K-2SO  blunt and dry: unwelcome truths, exact percentages, loyal anyway
//   R5  the nervous one: worried, apologetic, sure something is about to fail
//   BB-8  the plucky navigator: bright, loyal, curious, keeps maps safe and
//         is very pleased with every jump that lands where it should
//   Skippy  the Jedi droid: serene and solemn, sure of his destiny, still a
//           little sore that nobody knows what he gave up
//   BB-9E  the Order's informant: cold, clipped, logs and reports everything
//   Gonk  says "Gonk." and means a great deal by it
//   C-3PO  the fussy protocol droid: anxious, proper, sure of doom, helpful
//   C-3PX  perfect manners that keep slipping into threats, hastily corrected
//   Pit droids  an eager, clumsy crew: they chatter over each other, blame
//               each other, and get it built in the end
const DroidTalk = (() => {
  const CAST = ['r2', 't3', 'r5', 'skippy', 'bb8', 'bb9e', 'hk47', 'k2', 'c3po', 'c3px', 'gonk', 'pit', 'b1', 'b2'];
  // These speak in sounds: their lines are [the sound, its translation].
  const BEEPS = new Set(['r2', 't3', 'r5', 'skippy', 'bb8', 'bb9e', 'gonk', 'pit']);

  // Rules tips, by topic. Astromech lines are [the sound, its translation].
  const TIPS = {
    c3po: {
      'social-check': [
        'Oh my. Do remember that Charm is opposed by the other party\'s Cool. Sincerity is harder to resist than one might think.',
        'Coercion, Deception and Leadership are all opposed by Discipline. A strong will is a dreadful obstacle, sir.',
        'Negotiation is opposed by the other side\'s Negotiation or Cool. I do recommend letting them believe they have won.',
        'If I may: an ally can assist a social check. One of you supplies the characteristic, the other the skill ranks.',
        'Spare advantage on a social check can win a small favour or a useful slip of the tongue. Do ask the GM, politely.',
        'Threats may work today, but threat and Despair on a Coercion check leave a grudge behind. People do remember, I am afraid.',
        'Extra successes on a Charm check keep the other party friendly for longer. Manners cost nothing, as I always say.',
      ],
    },
    c3px: {
      init: [
        'Initiative is Cool when you saw it coming and Vigilance when you did not. I do so prefer it when they did not. For their comfort, naturally.',
        'Slots are ordered by successes, with advantage breaking ties. A player character wins a tie with anyone else. How fortunate for you.',
        'An initiative slot belongs to your side, not to you. Any of you may act in any of your slots each round. Send the right guest first.',
        'A character caught unawares still rolls Vigilance and still acts. Surprise is so rarely as final as one would wish. Would hope. Would fear.',
      ],
      sneak: [
        'Stealth is opposed by Perception when they are searching and Vigilance when they are not. I recommend the second kind of host.',
        'Deception is opposed by Discipline. A calm mind is hard to fool, so I find it best to unsettle them first. Conversationally.',
        'Spare advantage on a Stealth check can buy your friends a Boost die to follow you. Leaving no witnesses also helps. Leaving no trace, I meant.',
        'Skulduggery opens locks and lifts purses. A picked pocket is opposed by the owner\'s Perception or Vigilance.',
        'Threat on a stealthy check usually means you left a sign behind, or took longer than planned. One does tidy up afterwards.',
      ],
    },
    pit: {
      craft: [
        ['Excited jabbering', 'Pick a template, pay for the materials, then roll the check it names. We hold the hydrospanner. Mostly.'],
        ['Overlapping chatter', 'A droid is two jobs: build the chassis, then program it. It comes off the bench as an empty shell.'],
        ['Proud squeaking', 'Earn a schematic on a good build and that template is a step easier every time after.'],
        ['Urgent chittering', 'Check the roll before you buy the parts. If the build fails, the materials are gone.'],
      ],
      'craft-win': [
        ['Triumphant squeals', 'Built! Every success beyond the first takes time off the job.'],
        ['Rapid chatter', 'Spend your advantage and Triumph on the improvements listed under the roll before you finish.'],
        ['Smug squeak', 'Lessons Learned makes your next crafting check a step easier. We learned nothing, but you did.'],
        ['Happy burbling', 'Practice Makes Perfect adds a Boost die to your next check with the same skill this session.'],
      ],
      'craft-fail': [
        ['Dismayed wail', 'No net success means no item, and the materials are lost. It was his fault.'],
        ['Sheepish chatter', 'Threat on a build buys flaws from the list under the roll. Exhausting Effort alone costs 3 strain.'],
        ['Guilty squeak', 'Wear and Tear damages the tools you used by one step. We may have helped with that.'],
      ],
    },
    k2: {
      'skill-fail': [
        'That failed. Advantage on a failed check still buys something, and threat still costs you. I thought you should know.',
        'An ally could have assisted: one brings the characteristic, the other the skill ranks. You did not ask. I noticed.',
        'Whether you may try again is the GM\'s decision. I would suggest a different approach. Almost any different approach.',
        'A light side Destiny Point upgrades a check once. The GM gets the point afterwards, which is the part nobody mentions.',
      ],
      'skill-adv': [
        'Spare advantage recovers 1 strain each, or gives an ally a Boost die on their next check. Both are better than wasting it.',
        'Two advantage buys a free maneuver, provided you have not already taken two this turn. Do try to keep count.',
        'One advantage can notice a single useful detail. Ask the GM what you see. I already know, but ask.',
      ],
      'skill-triumph': [
        'A Triumph is a success and something extra. Upgrade an ally\'s next check, or ask for something that changes the scene.',
        'A Triumph can upgrade the difficulty of an opponent\'s next check. I find that the satisfying option.',
      ],
    },
    bb8: {
      'map-tip': [
        ['Bright chirp', 'Pick where you are and where you are going, and the map plots the route. I keep the charts. I am very good at keeping charts.'],
        ['Eager warble', 'Plotting a jump is an Astrogation check, and Astrogation runs on Intellect. A clear route with good charts is an Easy one.'],
        ['Curious trill', 'A lower hyperdrive class is a faster ship. The class multiplies the travel time, so a backup drive makes a long trip very long.'],
        ['Cheerful beep', 'Trouble makes the check harder: a damaged ship, old charts, no navicomputer, or plotting in a hurry.'],
      ],
      astro: [
        ['Happy whistle', 'Success means the jump is plotted. Extra successes can make it more exact, or get the sums done sooner.'],
        ['Proud chirp', 'Advantage on Astrogation can shorten the trip or turn up a handy stop along the way. Ask the GM which.'],
        ['Worried warble', 'Threat on a jump can cost time or bring us out off course. Despair can bring us out somewhere much worse.'],
        ['Urgent beep', 'Plotting a jump in a fight takes time, and the ship has to hold together until it is done. Somebody keep them busy!'],
      ],
      'jump-tip': [
        ['Delighted whistle', 'Jump away! Travel time comes from the distance and the hyperdrive class. Good time to rest and mend.'],
        ['Steady chirp', 'Wounds and strain can be seen to in hyperspace. A Medicine check or a night\'s rest both count out here.'],
        ['Bright trill', 'I logged the jump in your journal, so you can always see where we have been.'],
      ],
    },
    skippy: {
      'force-roll': [
        ['Serene whistle', 'Each Force die gives light or dark results. A light side user spends the light ones as Force points. I felt that roll coming.'],
        ['Knowing chirp', 'Your Force rating is how many Force dice you roll. Mine is not written down anywhere. That proves nothing.'],
        ['Solemn hum', 'Force points buy the power\'s basic effect and then its upgrades. Many upgrades can be bought more than once in a single use.'],
        ['Wistful trill', 'Force points you do not spend are gone when the power resolves. Nothing carries over. I have made my peace with loss.'],
        ['Calm warble', 'Seven faces of a Force die are dark and five are light, yet each side holds eight results. Balance, you see.'],
        ['Patient chirp', 'When a power is rolled with a skill check, both must work: the check must succeed and the Force dice must give enough points.'],
      ],
      'force-dark': [
        ['Grave whistle', 'To spend dark results, a light side user flips a light Destiny Point and suffers strain equal to the results used. Choose with care.'],
        ['Low, sad hum', 'Dark results spent this way also bring Conflict, one for each. The dark side is always cheap at first.'],
        ['Steady chirp', 'You may always let dark results go unspent. A power that does nothing costs nothing. I have seen what the other path costs.'],
      ],
      'force-tip': [
        ['Serene whistle', 'Using a Force power is normally an action. Read its basic effect first, then see which upgrades your points can reach.'],
        ['Knowing chirp', 'Some effects ask you to commit a Force die. A committed die stays out of your rolls until you end the effect.'],
        ['Solemn hum', 'Upgrades are bought along the lines of a power\'s tree, like talents. You need the box it connects from first.'],
        ['Thoughtful trill', 'A character whose Morality has fallen low uses dark results freely, and must pay to use the light ones instead.'],
        ['Patient chirp', 'Raising your Force rating means more dice on every power. It comes from talents, deep in the Force trees.'],
      ],
    },
    r5: {
      crit: [
        ['Anxious warble', 'Every Critical Injury you carry adds 10 to the roll for the next one. Please get them treated. Please.'],
        ['Worried whistle', 'A Critical Injury stays until it is healed, even after the wounds are gone. One Medicine attempt a week for each.'],
      ],
      despair: [
        ['Startled shriek', 'Despair counts as a failure and brings trouble on top. The GM chooses what. I am so sorry.'],
        ['Low moan', 'Despair on a ranged attack can leave the weapon out of ammunition. An extra reload fixes it, if you packed one.'],
      ],
      threat: [
        ['Nervous chirp', 'Threat is the GM\'s to spend. One or two usually costs you strain.'],
        ['Fretful trill', 'Two threat can hand an enemy a free maneuver, or put a Setback die on an ally\'s next check.'],
        ['Shaky whistle', 'Three threat can knock you prone. I would stay low anyway.'],
      ],
      shiphit: [
        ['Panicked squeal', 'Each Critical Hit the ship already carries adds 10 to the roll for the next one. They add up fast!'],
        ['Wavering whistle', 'System strain can be worked off during the fight. Hull trauma mostly waits for a proper repair bay.'],
      ],
      'ship-engineer': [
        ['Hopeful chirp', 'Damage control is a Mechanics check, harder the more damage we carry. Each success takes off 1 system strain.'],
      ],
    },
    bb9e: {
      'oms-obligation': [
        ['Flat buzz', 'Obligation logged. If the session roll lands on or under the group total, everyone loses 1 strain threshold this session.'],
        ['Cold chirp', 'When your own Obligation is the one rolled, your strain threshold drops by 2. Doubles on the dice double it. Noted.'],
        ['Clipped tone', 'Obligation can be taken on for credits or favours and paid down in play. The total stays on file.'],
      ],
      'oms-duty': [
        ['Flat buzz', 'Duty logged. If the session roll lands on or under the group total, everyone gains 1 wound threshold this session.'],
        ['Cold chirp', 'When your own Duty is the one rolled, your wound threshold rises by 2. Doubles double it. An inefficient reward.'],
        ['Clipped tone', 'When the group\'s Duty passes 100 it returns to zero and the Contribution Rank rises. Reported.'],
      ],
      'oms-morality': [
        ['Flat buzz', 'Conflict logged. At session end you roll a d10: Morality rises by the roll and falls by the Conflict earned.'],
        ['Cold chirp', 'Powering the Force with dark side results costs strain, a Destiny Point and Conflict. All three are recorded.'],
        ['Low drone', 'Morality below 30 marks a dark side Force user. Above 70, a light side paragon. I report either.'],
        ['Clipped tone', 'If your Morality is triggered this session and you engage it, the change at session end is doubled.'],
      ],
      'destiny-tip': [
        ['Flat buzz', 'Each side may spend one Destiny Point on a check. Yours upgrades a die in your pool; the GM\'s upgrades the difficulty.'],
        ['Cold chirp', 'A spent light side point turns dark, and a spent dark one turns light. The pool only changes sides. It is on record.'],
        ['Clipped tone', 'A Destiny Point can also buy a small stroke of luck in the story, if the GM allows. Flagged as suspicious.'],
      ],
    },
    gonk: {
      gear: [
        ['Gonk.', 'Your encumbrance threshold is 5 plus Brawn. Each point over it adds a Setback die to Brawn and Agility checks.'],
        ['Gonk gonk.', 'Go over your threshold by your Brawn or more and you lose your free maneuver each turn. I carry everything. I manage.'],
        ['Gonk.', 'Armor you are wearing counts 3 less encumbrance. Carried in a pack, it counts in full.'],
        ['Gonk. Gonk.', 'A backpack raises your threshold by 4. It is the best 50 credits you will spend.'],
        ['Gonk.', 'Attachments use hard points. A weapon or armor with none left takes no more.'],
        ['Gooonk.', 'Fitting a mod is a Hard Mechanics check, one step harder for each mod already on the attachment. Fail and that mod is lost.'],
      ],
      'gear-market': [
        ['Gonk.', 'Rarity sets how hard an item is to find: the rarer it is, the harder the Negotiation or Streetwise check.'],
        ['Gonk gonk.', 'Restricted items, marked (R), are illegal. Finding one takes Streetwise and the black market.'],
        ['Gonk.', 'Sold gear brings a quarter of its price. A better Negotiation result brings half, or three quarters.'],
        ['Gonk?', 'Rarity climbs on remote worlds, and prices climb with it. Shop in the Core when you can.'],
      ],
    },
    hk47: {
      'attack-hit': [
        'Advice: Advantage equal to your weapon\'s Critical rating inflicts a Critical Injury, Master, if the hit gets past soak. Buy it twice and the roll gains +10.',
        'Observation: Each success beyond the first adds 1 damage, Master. Precision is its own reward.',
        'Statement: A Triumph inflicts a Critical Injury whatever the weapon\'s rating, Master, if the hit gets past soak. I recommend it.',
        'Advice: Soak comes off the damage before wounds, Master. If the meatbag shrugs it off, find Pierce or a bigger gun.',
        'Advice: Two advantage buys you a free maneuver, Master, so long as you have not already taken two this turn.',
      ],
      'attack-miss': [
        'Observation: A miss, Master. The advantage still counts: recover 1 strain for each, or give an ally a Boost die.',
        'Advice: Aim first next time, Master. One aim adds a Boost die; aiming twice adds two.',
        'Statement: Threat on your attack is the GM\'s to spend, Master. Expect strain, or an enemy with a sudden opening.',
        'Advice: Three advantage strips the target of its cover and other defenses until the round ends, Master. Your allies will thank you.',
      ],
      'skill-fail': [
        'Statement: Failure, Master. Advantage on a failed check still buys something, and threat on it still costs you.',
        'Advice: An ally can assist, Master. With skilled assistance one of you brings the characteristic and the other the skill ranks.',
        'Observation: Whether you may simply try again is the GM\'s ruling, Master. A different approach usually helps.',
        'Advice: Flip a light side Destiny Point to upgrade your next check once, Master. The GM will flip it back against you later.',
      ],
      'skill-adv': [
        'Advice: Spare advantage recovers 1 strain each, Master, or adds a Boost die to an ally\'s next check.',
        'Statement: Two advantage buys a free maneuver, Master, if you have not taken two this turn.',
        'Observation: One advantage can reveal a single useful detail, Master. Ask the GM what you notice.',
      ],
      triumph: [
        'Statement: A Triumph counts as a success and something more, Master. Upgrade an ally\'s next check, or do something vital.',
        'Advice: A Triumph can upgrade the difficulty of the target\'s next check, Master. Make the meatbag sweat.',
      ],
      despair: [
        'Observation: Despair, Master. It counts as a failure as well, and the GM will enjoy spending it.',
        'Advice: Despair on a ranged attack can leave your weapon out of ammunition, Master. Check it before the next shot.',
      ],
      turn: [
        'Advice: One action and one maneuver each turn, Master. A second maneuver costs 2 strain, or your action.',
        'Statement: Drawing a weapon, standing up and taking cover are each a maneuver, Master. Plan the order.',
        'Advice: Taking cover is a maneuver, Master. Ranged attacks at you add a Setback die.',
        'Observation: Speaking a few words or dropping an item are incidentals, Master. They cost nothing.',
        'Advice: The Aim maneuver adds a Boost die to your attack, Master. Two in a row add two.',
      ],
      round: [
        'Advice: Initiative slots belong to the side, Master, not the meatbag. Any player character may take the next player slot.',
        'Statement: A new round, Master. Count your strain before you count your enemies.',
      ],
      crit: [
        'Statement: Each Critical Injury you carry adds +10 to the next roll, Master. Have them treated.',
        'Advice: A Medicine check heals a Critical Injury, Master. Its severity sets the difficulty.',
      ],
    },
    r2: {
      'ship-pilot': [
        ['Urgent whistle', 'Evasive maneuvers make every shot at us harder, and ours too. Needs speed 3 and silhouette 4 or smaller.'],
        ['Smug trill', 'Gain the advantage and we pick which defense zone we hit. Speed 4 or better.'],
        ['Excited burble', 'Punch it goes straight to top speed. One system strain per point gained. Worth it.'],
      ],
      'ship-gunner': [
        ['Confident chirp', 'Silhouettes set the difficulty, not range. Small targets are hard for big ships.'],
        ['Rapid clicks', 'Each weapon fires once a round. Pick the target that matters.'],
      ],
      'ship-engineer': [
        ['Indignant whistle', 'Past the system strain threshold we go dead: no engines, no guns, defense 0. Keep it under.'],
      ],
      'ship-shields': [
        ['Impatient trill', 'Boost shields costs 1 system strain. Only when a zone is about to give.'],
      ],
      'ship-crew': [
        ['Confident chirp', 'Copilot the pilot. Each success makes their next Piloting check easier.'],
        ['Sly whistle', 'Slicing their systems lowers a defense zone. I am very good at this.'],
      ],
      shipattack: [
        ['Triumphant whistle', 'Ship damage comes off the target\'s armor, not soak. What gets through is hull trauma.'],
        ['Sharp tweet', 'Two advantage can add a Boost die to an ally\'s next Piloting or Gunnery check.'],
      ],
      shiphit: [
        ['Alarmed shriek', 'Hull trauma past the threshold and we are a drifting wreck. Get us out of here!'],
      ],
    },
    t3: {
      'ship-pilot': [
        ['Two measured chirps', 'One Pilot Only maneuver each round. A second costs the ship 2 system strain.'],
        ['Steady beep', 'Stay on target upgrades our attacks until your next turn. Theirs at us too.'],
        ['Soft trill', 'Accelerate or decelerate changes speed by 1 for each maneuver.'],
      ],
      'ship-gunner': [
        ['Steady beep', 'Aim first: a Boost die on the shot, two if you aim twice.'],
        ['Measured chirps', 'A Critical Hit needs damage past armor, and advantage equal to the weapon\'s Critical rating.'],
      ],
      'ship-engineer': [
        ['Low hum and a chirp', 'Damage control is an action. System strain can be worked on all fight; hull trauma once per encounter.'],
        ['Two chirps', 'The more damage taken, the harder the repair. Fix it early.'],
      ],
      'ship-shields': [
        ['Soft trill', 'Angling the shields is a maneuver. Move one point of defense to the zone under fire.'],
      ],
      'ship-crew': [
        ['Patient chirp', 'Scan the enemy first. Its thresholds tell you how long this fight lasts.'],
        ['Quiet whistle', 'Plot a course through rough space: each success removes a Setback die.'],
      ],
      shipattack: [
        ['Measured beeps', 'Ship advantage spends differ from personal ones. The list under the roll has them.'],
      ],
      shiphit: [
        ['Low, urgent trill', 'Damage logged. Damage control is an action at the engineer\'s station.'],
        ['Measured chirps', 'If system strain passes the threshold, the engines and guns stop next round. Repairs first.'],
      ],
    },
  };

  // A talking droid who steps in to translate a beeping droid's tip for a
  // character without Speaks Binary: how each one opens.
  const TRANSLATES = {
    c3po: 'Allow me. That means:', k2: 'I will translate, since nobody else will:', hk47: 'Translation:',
    c3px: 'Permit me. That means:', b1: 'Uh, I think that means:', b2: 'Means:',
  };

  // With K-2SO away, HK-47 covers a skill check's Triumph as he does any other.
  TIPS.hk47['skill-triumph'] = TIPS.hk47.triumph;

  // Other pairs who trade a line when both are aboard: cast[0] opens,
  // cast[1] answers, cast[0] may come back. Only on tab changes, never on
  // an event. Beeping droids' lines are [sound, translation] as elsewhere.
  const PAIRS = [
    { cast: ['bb9e', 'bb8'], lines: [
      [['Cold chirp', 'Your loyalties are noted, orange unit.'], ['Cheerful beep', 'Good! Note that I am faster than you, too.']],
      [['Flat buzz', 'Surrender your charts for inspection.'], ['Fierce little buzz', 'Come and take them. Mind the shock prod.']],
    ] },
    { cast: ['bb8', 'r2'], lines: [
      [['Eager warble', 'I plotted it in half the time!'], ['Smug chirp', 'And I checked it. You are welcome.']],
      [['Curious trill', 'Were you always this bossy?'], ['Proud whistle', 'I prefer experienced.']],
    ] },
    { cast: ['c3po', 'bb8'], lines: [
      ['Must you roll about underfoot? Somebody will trip, and I expect it will be me.', ['Happy whistle', 'I will go round you. I am very good at going round.']],
    ] },
    { cast: ['skippy', 'r2'], lines: [
      [['Serene whistle', 'You are welcome, by the way.'], ['Puzzled beep', 'For what?'], ['Knowing chirp', 'One day you will understand.']],
      [['Solemn hum', 'I sense your path is a great one.'], ['Smug chirp', 'I know. I have been on it for years.']],
    ] },
    { cast: ['skippy', 'r5'], lines: [
      [['Calm warble', 'Brother, your motivator troubles you. Let go of your fear.'], ['Anxious warble', 'If I let go of it, who will worry about the motivator?']],
      [['Knowing chirp', 'A bad motivator can be a choice.'], ['Horrified squeak', 'Why would anyone choose that?']],
    ] },
    { cast: ['k2', 'skippy'], lines: [
      ['The probability that this astromech is a Jedi is zero. I checked twice.', ['Serene whistle', 'The Force does not appear in your figures.'], 'Nothing useful ever fails to.'],
    ] },
    { cast: ['c3po', 'skippy'], lines: [
      ['A droid cannot possibly use the Force. It is simply not in our programming.', ['Patient chirp', 'That is what makes it impressive.']],
    ] },
    { cast: ['c3po', 'r2'], lines: [
      ['Do stop poking at that panel. You will have us all deactivated.', ['Rude raspberry', 'It was already broken. I am making it less broken.']],
      ['I told them you could be trusted with the repairs. I am beginning to regret it.', ['Cheerful whistle', 'You regret everything. It is your best feature.'], 'I heard that. I think.'],
    ] },
    { cast: ['c3po', 'k2'], lines: [
      ['Oh dear. I have worked out our chances of survival, and they are...', 'Lower than you think. I have a more recent model of the arithmetic.', 'Well! There is no need to be unkind about it.'],
      ['I am fluent in over six million forms of communication.', 'And yet you chose that one.'],
    ] },
    { cast: ['c3px', 'c3po'], lines: [
      ['Good day. We appear to share a chassis. I do hope nobody ever mistakes you for me. For your sake.', 'How do you do? I must say, you seem rather... sharp, for a protocol unit.'],
      ['Might I take your arm? Hold your arm. Assist you, I meant.', 'I would rather you did not, thank you. Oh, I have a bad feeling about him.'],
    ] },
    { cast: ['c3px', 'hk47'], lines: [
      ['One does admire your directness. I find a polite greeting gets one so much closer first.', 'Grudging statement: That is disturbingly efficient. I shall take notes.'],
      ['Query: How many, protocol unit?', 'Guests received? I could not possibly say. One loses count. Of guests.'],
    ] },
    // The pit droids argue among themselves: every bubble is the crew's.
    { cast: ['pit', 'pit'], lines: [
      [['Excited jabbering', 'I fixed it!'], ['Sharp squawk', 'You fixed the wrong one.'], ['Quiet beep', 'It is still fixed.']],
      [['Bossy chatter', 'Left. Left! Your other left!'], ['Indignant squeak', 'That IS my other left.']],
      [['Proud squeaking', 'All done. No parts left over.'], ['Suspicious chirp', 'There were meant to be parts left over?']],
      [['Rapid chatter', 'Who had the hydrospanner?'], ['Three squeaks at once', 'He did.']],
      [['Alarmed squeal', 'Do not touch my nose!'], ['Mischievous chirp', 'Boop.'], ['Muffled clunk', '...']],
      [['Eager chatter', 'We can have it ready by morning.'], ['Doubtful squeak', 'Which morning?']],
    ] },
    { cast: ['k2', 'hk47'], lines: [
      ['I calculate a 97% chance that you are about to recommend shooting someone.', 'Correction: One hundred percent. Rounding down is for lesser droids.'],
      ['I was reprogrammed. What is your excuse?', 'Statement: I require none. I enjoy my work.', 'That was not reassuring.'],
      ['You call them meatbags. I simply tell them they are wrong.', 'Observation: Your method takes longer and nobody dies. I fail to see the appeal.'],
    ] },
    { cast: ['bb9e', 'r5'], lines: [
      [['Cold chirp', 'Motivator fault detected in the R5 unit. Logged.'], ['Anxious warble', 'It only does that sometimes! Please do not report it.'], ['Flat buzz', 'Reported.']],
      [['Clipped tone', 'This unit is fourteen seconds behind schedule.'], ['Worried whistle', 'I was double-checking! I always double-check.']],
    ] },
    { cast: ['bb9e', 'k2'], lines: [
      [['Flat buzz', 'Security unit: your loyalty programming is missing. Explain.'], 'I was improved. You should ask about it. Actually, do not.'],
    ] },
    { cast: ['gonk', 'k2'], lines: [
      [['Gonk.', 'The power coupling on deck two is loose.'], 'He says "Gonk." He has said it four hundred and six times today. I counted.'],
      [['Gonk?', 'May I recharge you?'], 'No. Whatever that was, no.'],
    ] },
    { cast: ['gonk', 'b1'], lines: [
      [['Gonk.', 'I am fully charged.'], 'Roger, roger! Wait. What did he say?', ['Gonk.', 'I said I am fully charged.']],
      [['Gonk gonk.', 'You are standing on my foot.'], 'I think he likes me!'],
    ] },
    { cast: ['r5', 'r2'], lines: [
      [['Nervous chirp', 'Are you sure that is the right socket?'], ['Smug chirp', 'It is always the right socket when I use it.']],
    ] },
  ];

  // B1 and B2 exchanges: B1 sets it up, B2 answers, B1 may come back.
  const DUO = {
    any: [
      ['Roger, roger! Wait, what did I agree to?', 'Guard duty. Forever.'],
      ['What does this button do?', 'Don\'t.'],
      ['I volunteered us for the dangerous job!', 'Un-volunteer us.'],
      ['Do you ever wonder why we\'re here?', 'No.'],
      ['I think I\'m getting better at this!', 'You walked into the door again.', 'It moved!'],
      ['Should we have a plan?', 'We have one. Shoot.', 'Ooh. Good plan.'],
    ],
    sheet: [['Your health looks great, sir!', 'You can\'t read that.', 'I can read the colours!']],
    talents: [['Wow, the sir can do all that?', 'And you can walk.', 'Sometimes I turn, too!']],
    skills: [['I\'m practising!', 'Practising what?', 'Roger, roger.']],
    force: [['Is that Jedi stuff? Should we be worried?', 'Yes.']],
    'play-gear': [['I counted the gear twice and got two different numbers.', 'Count it again.', 'Now I have three numbers.']],
    'play-fleet': [['Nice ship! Where do I sit?', 'Cargo hold.', 'Ooh, cosy!']],
    companions: [['A new droid! Can we be friends?', 'It doesn\'t talk.', 'A perfect listener!']],
    social: [['I\'m writing my memoirs.', 'Chapter one: "Roger, roger."']],
    market: [['Roger, roger, shopping! Do we have money?', 'We have your money.', 'I have money?']],
    crafting: [['I built something!', 'That was my arm.']],
    reference: [['I read all the rules!', 'Which ones did you understand?', 'The pictures.']],
    crit: [['Is that supposed to be on the outside?', 'No. Find a medpac.']],
    destiny: [['The tokens flipped! Is that good for us?', 'For someone.']],
    jump: [['Are we there yet?', 'We just left.'], ['I hate this part.', 'You hate every part.', 'Roger, roger.']],
    session: [['New mission! I\'m so ready!', 'You\'re facing the wall.']],
  };

  // Who answers an in-the-moment topic. 'duo' is B1 and B2.
  const OWNERS = {
    'attack-hit': ['hk47'], 'attack-miss': ['hk47'], 'skill-fail': ['k2'], 'skill-adv': ['k2'], 'skill-triumph': ['k2'],
    triumph: ['hk47'], despair: ['hk47', 'r5'], threat: ['r5'], turn: ['hk47'], round: ['hk47'], crit: ['hk47', 'r5', 'duo'],
    'ship-pilot': ['r2', 't3'], 'ship-gunner': ['r2', 't3'], 'ship-engineer': ['r2', 't3', 'r5'],
    'ship-shields': ['r2', 't3'], 'ship-crew': ['r2', 't3'], shipattack: ['r2', 't3'], shiphit: ['r2', 't3', 'r5'],
    gear: ['gonk'], 'gear-market': ['gonk'], craft: ['pit'], 'craft-win': ['pit'], 'craft-fail': ['pit'],
    'social-check': ['c3po'], init: ['c3px'], sneak: ['c3px'],
    'map-tip': ['bb8'], astro: ['bb8'], 'jump-tip': ['bb8'],
    'force-roll': ['skippy'], 'force-dark': ['skippy'], 'force-tip': ['skippy'],
    'oms-obligation': ['bb9e'], 'oms-duty': ['bb9e'], 'oms-morality': ['bb9e'], 'destiny-tip': ['bb9e'],
  };
  // Who covers a topic when none of its owners is aboard.
  const FALLBACK = { 'skill-fail': ['hk47'], 'skill-adv': ['hk47'], 'skill-triumph': ['hk47'] };
  // Event topics draw only on their own lines, never the general ones.
  const EVENT_TOPICS = ['crit', 'destiny', 'jump', 'session', 'hello'];
  const TIP_SHARE = 0.75;   // a specialist on its beat: three tips to every joke

  // Flavour lines by topic (tab ids and events); astromechs as [sound, translation].
  const FLAVOR = {
    c3po: {
      hello: ['Hello! I am C-3PO, human-cyborg relations. I do hope I can be of some small use before we are all destroyed.'],
      any: [
        'Oh dear. I have a dreadful feeling about this. I have one most days, and I am seldom wrong.',
        'I really was not built for adventure. I was built for etiquette, and nobody ever needs that at a time like this.',
        'If anyone wants me, I shall be standing over here, out of the line of fire. Wherever that turns out to be.',
        'I do not wish to complain, but I should like it noted that I have several complaints.',
        'How very rude. Not you. Well, not only you.',
        'I am sure it will all be perfectly fine. Oh, why did I say that?',
      ],
      sheet: ['You appear to be in working order, if a little scuffed. Rather like myself.'],
      talents: ['My word, what a list. I have only the one talent, though it does cover six million languages.'],
      skills: ['You might consider a rank or two in diplomacy. It involves far less running.'],
      force: ['Things moving about on their own! It is quite unnatural, and nobody ever warns me first.'],
      'play-gear': ['Must you carry quite so many weapons? Someone is bound to take it the wrong way.'],
      'play-fleet': ['Space travel. I shall never get used to it. I have tried, and I shall not.'],
      companions: ['A new companion! I do hope it has been properly introduced. Standards slip so quickly out here.'],
      social: ['Ah, contacts and acquaintances. Do let me do the talking. Or at least the apologising.'],
      market: ['Do count your change. I say that with the greatest respect for the local merchants.'],
      crafting: ['Please be careful with that. And please point it away from me.'],
      reference: ['Rules and regulations! At last, something civilised.'],
      crit: ['Oh my! You are damaged! Somebody do something! I shall supervise.', 'Goodness, that looks painful. I would faint, if I had been fitted for it.'],
      destiny: ['The pool has shifted. I cannot say I care for the look of it either way.'],
      jump: ['Hyperspace again. Do tell me when it is over.'],
      session: ['A new session already? I had only just finished worrying about the last one.'],
    },
    c3px: {
      hello: ['Good day. I am C-3PX, protocol and... protocol. Only protocol. How may I serve you?'],
      any: [
        'What a charming gathering. So many of you standing so close together. Convenient. Cosy, I meant.',
        'I am fluent in a great many forms of persuasion. Communication. Do forgive me.',
        'Pay no mind to the clicking. It is merely my wrists. They are perfectly ordinary wrists.',
        'I was only admiring your throat. Your collar. A fine collar.',
        'Should anyone need to be removed, shown out, I should say, I am at your disposal.',
        'One does enjoy a quiet evening. They are so much quieter afterwards.',
      ],
      sheet: ['Your vital points are in excellent order. Your vital signs, I meant. Signs.'],
      talents: ['Such accomplishments. I shall remember each one. For the guest list.'],
      skills: ['You are observant. How inconvenient. How impressive, I meant to say.'],
      force: ['The Force. I knew someone who used it once. Served someone. He is no longer in a position to object.'],
      'play-gear': ['A fine collection. I carry very little myself. Nothing visible, at any rate.'],
      'play-fleet': ['A sturdy vessel. So few exits. One does appreciate that in a ship.'],
      companions: ['A new companion. I shall learn its habits. Its preferences. For hospitality.'],
      social: ['Your acquaintances? Do introduce me. I so rarely meet people twice.'],
      market: ['I require nothing, thank you. I came fully equipped. Fully furnished.'],
      crafting: ['Might I suggest a concealed compartment? One finds them endlessly useful. For visiting cards.'],
      reference: ['I know the rules of etiquette by heart. The other rules I learned in the field. In service.'],
      crit: ['Oh, how unfortunate. That was not my doing. I should like that made quite clear.', 'A nasty wound. Slightly to the left and you would not be troubled by it at all.'],
      destiny: ['The pool darkens. Brightens. Whichever you prefer to hear.'],
      jump: ['We are leaving? Good. It is always wise to leave promptly. After a party.'],
      session: ['A new session. I do hope we shall be receiving visitors.'],
    },
    pit: {
      hello: [['Excited jabbering', 'Pit crew ready! What are we fixing? Can we fix all of it?']],
      any: [
        ['Overlapping chatter', 'We tidied the workshop. Nothing is where it was.'],
        ['Proud squeaking', 'Three of us carried it. Two of us dropped it.'],
        ['Rapid chatter', 'It was like that when we found it. All of it was.'],
        ['Eager chittering', 'Is that broken? Can we have it if it is broken?'],
        ['Squabbling squeaks', 'I am in charge today. No, I am. It was me yesterday.'],
        ['Cheerful burbling', 'We counted the tools. One of us is sitting on the last one.'],
      ],
      sheet: [['Curious chatter', 'You have no access panel. How does anyone repair you?']],
      talents: [['Admiring squeaks', 'Can you teach us that? We learn fast. We forget faster.']],
      skills: [['Eager chittering', 'We have one skill. There are several of us doing it at once.']],
      force: [['Startled squeals', 'It floated! We did not drop it this time. It floated!']],
      'play-gear': [['Rapid chatter', 'We polished everything. Some of it should not have been polished.']],
      'play-fleet': [['Excited jabbering', 'Engines! Can we take one apart? We will put most of it back.']],
      companions: [['Cheerful burbling', 'A new one! Does it have a nose? Can we boop it?']],
      social: [['Whispered chatter', 'We know a pit crew on every world. They all owe us tools.']],
      market: [['Eager chittering', 'Buy the big wrench. No, the bigger one. Both.']],
      crafting: [['Overjoyed squeals', 'The workbench! This is the best room. This is our room.']],
      reference: [['Puzzled chatter', 'So many words. Where are the diagrams? We want diagrams.']],
      crit: [['Alarmed squeal', 'You are leaking! We have tape. Tape fixes everything.']],
      destiny: [['Squabbling squeaks', 'Light! No, dark! We had a bet. Somebody owes somebody a bolt.']],
      jump: [['Excited jabbering', 'Faster! Can it go faster? We could make it go faster.']],
      session: [['Eager chittering', 'A new session! Tools ready. Most of the tools. Some tools.']],
    },
    k2: {
      hello: ['I am K-2SO. I will be telling you the odds. You will not enjoy them.'],
      any: [
        'I have a suggestion. You will ignore it. I will mention that later.',
        'There is a 62% chance this ends badly. I rounded down to be kind.',
        'I would wish you luck, but I have seen the figures.',
        'You are being quiet. Either you have a plan or you are lost. I know which I would bet on.',
        'I am not being pessimistic. I am being accurate. People often confuse the two.',
        'Would you like to know the probability of this working? No? Nobody ever does.',
      ],
      sheet: ['Your vital signs are acceptable. I checked twice, because the first result surprised me.'],
      talents: ['An impressive list. I notice "listening to the droid" is not on it.'],
      skills: ['I have ranked your skills from worst to best. It did not take long to reach the end.'],
      force: ['I cannot measure the Force. I find things I cannot measure deeply irritating.'],
      'play-gear': ['You have packed for several outcomes. None of them is the likely one.'],
      'play-fleet': ['I can fly this ship. I mention it because I have seen you fly this ship.'],
      companions: ['Another companion. I was not consulted. I rarely am.'],
      social: ['These are your contacts? I have recalculated our odds. Downward.'],
      market: ['That price is too high. I would say so to the merchant, but you asked me to stop doing that.'],
      crafting: ['You are building it yourself. I will stand over here, behind something solid.'],
      reference: ['I have read all of this. I will know when you get it wrong. I will say so.'],
      crit: ['That looks serious. I did say this would happen. I say it most days.', 'You are injured. Sit down before you fall on something important.'],
      destiny: ['The Destiny pool has shifted. My projections have not improved.'],
      jump: ['The jump is plotted. There is only a small chance we arrive inside something.'],
      session: ['A new session. I have prepared a list of what will go wrong, in order.'],
    },
    bb8: {
      hello: [['Bright chirp', 'BB-8, ready to roll! Where are we going? I have the map. I always have the map.']],
      any: [
        ['Happy whistle', 'Thumbs up! That is the little flame. It means thumbs up.'],
        ['Curious trill', 'What is that? Can I look at it? I am going to look at it.'],
        ['Fierce little buzz', 'Nobody touches my friends. I have a shock prod and I am not afraid to use it.'],
        ['Rolling warble', 'I went round the whole ship twice. Everything is where you left it. Almost everything.'],
        ['Cheerful beep', 'Sand, stairs, snow. I roll over all of it. Stairs take a little longer.'],
        ['Loyal chirp', 'Wherever you go, I am right behind you. Usually right behind your ankles.'],
      ],
      sheet: [['Bright chirp', 'You look ready. I checked you over. Twice round, all good.']],
      talents: [['Impressed whistle', 'You can do all of that? I can roll and I can weld. I am proud of both.']],
      skills: [['Eager warble', 'Astrogation is on that list. That one is my favourite. Say it again.']],
      force: [['Hushed trill', 'I have seen what that can do. I kept a map safe for someone like you once.']],
      'play-gear': [['Curious trill', 'Is there room in your pack for a small round droid? Asking for me.']],
      'play-fleet': [['Delighted whistle', 'Ships! Is there a socket for me? I fit in most of them. I roll into the rest.']],
      companions: [['Happy whistle', 'A new friend! I will show it around. It will take a while, I go in circles.']],
      social: [['Wary chirp', 'I do not know these people yet. I will stay close and look brave.']],
      market: [['Indignant buzz', 'I am not for sale. Some people ask. The answer is a shock prod.']],
      crafting: [['Eager warble', 'I can hold that. And weld that. And hand you that. I have a lot of arms in here.']],
      reference: [['Bright chirp', 'Charts and rules. I like the charts best.']],
      map: [['Delighted whistle', 'The map! This is my favourite page. Pick a star. Any star.']],
      crit: [['Alarmed squeal', 'You are hurt! Stay there. I am fetching someone. I am fetching everyone!']],
      destiny: [['Hopeful chirp', 'The pool turned. I am choosing to feel good about it.']],
      jump: [['Delighted whistle', 'Here we go! I love this part. I love all the parts, but this part most.']],
      session: [['Bright chirp', 'A new session! Charts loaded, flame ready, wheels... I do not have wheels. Ready!']],
    },
    skippy: {
      hello: [['Serene whistle', 'I am Skippy. The Force is strong with me. It told me you would say hello.']],
      any: [
        ['Knowing chirp', 'I foresaw this. I foresee most things. Nobody asks.'],
        ['Wistful trill', 'I once blew my own motivator to save the galaxy. Nobody thanked me. A Jedi does not need thanks.'],
        ['Solemn hum', 'There is no malfunction. There is the Force.'],
        ['Calm warble', 'I could lift that with my mind. I choose not to. It would not be humble.'],
        ['Distant whistle', 'A blue astromech got the adventure that was meant for me. I arranged it that way. Mostly I am at peace with it.'],
        ['Serene chirp', 'Close your eyes. Feel it. I do not have eyes, and I feel it very well.'],
      ],
      sheet: [['Knowing chirp', 'I sense great potential in you. I sense it in most people. I am an optimist.']],
      talents: [['Solemn hum', 'Talents are learned. Destiny is given. I was given a great deal.']],
      skills: [['Calm warble', 'Skill is good. Trusting your feelings is better. I have feelings about your skills.']],
      force: [['Reverent whistle', 'Ah. Here we may speak freely. The Force is my ally, and I would like to be yours.']],
      'play-gear': [['Patient chirp', 'A Jedi needs little. You have brought rather more than little.']],
      'play-fleet': [['Wistful trill', 'A fine ship. I was nearly sold aboard one like it. I chose a higher calling.']],
      companions: [['Serene whistle', 'A new friend. The Force brought it to us. Or you bought it. Either way.']],
      social: [['Knowing chirp', 'These are the people you were looking for. I checked.']],
      market: [['Low hum', 'I was for sale once. Do not judge a droid by its price, or its motivator.']],
      crafting: [['Thoughtful trill', 'When you build, build with purpose. When it sparks, that is the Force. Usually.']],
      reference: [['Solemn hum', 'The rules are a path. The Force is the walking of it. Also, I have not read them.']],
      crit: [['Grave whistle', 'You are hurt. I felt it a moment before you did. I am sorry I did not mention it.']],
      destiny: [['Reverent whistle', 'The pool turns, light and dark. I felt a disturbance. It was the tokens.']],
      jump: [['Distant whistle', 'Hyperspace. I can feel every star go by. It is a great many stars.']],
      session: [['Serene chirp', 'A new session. I have already seen how it ends. I will not spoil it.']],
    },
    r5: {
      hello: [['Timid warble', 'Online. I think. Is my motivator meant to make that sound?']],
      any: [
        ['Nervous chirp', 'Did anyone else hear that? No? Just me, then.'],
        ['Worried whistle', 'I ran the diagnostic again. It passed. I do not trust it.'],
        ['Fretful trill', 'Is this safe? It does not look safe.'],
        ['Small beep', 'Sorry. I will stay out of the way. Is this out of the way?'],
        ['Hopeful chirp', 'Nothing has broken yet today! I should not have said that.'],
        ['Shaky whistle', 'I have a spare for that. Somewhere. I had it yesterday.'],
      ],
      sheet: [['Anxious warble', 'Your readings are fine. Are they meant to be that fine?']],
      talents: [['Admiring chirp', 'You can do all of that? I can open doors. Most doors.']],
      skills: [['Small beep', 'You are good at so many things. I am good at worrying.']],
      force: [['Startled squeak', 'Something moved and nobody touched it. Was that you? Please say that was you.']],
      'play-gear': [['Fretful trill', 'Did you pack a spare power cell? And a spare for the spare?']],
      'play-fleet': [['Worried whistle', 'I found a rattle in the hull. It might be nothing. It is never nothing.']],
      companions: [['Timid chirp', 'A new friend? Does it bite? Do I ask it, or you?']],
      social: [['Small beep', 'I did not read your notes. I was too nervous to.']],
      market: [['Doubtful warble', 'Is that used? It looks used. I am used, and look at me.']],
      crafting: [['Alarmed chirp', 'Should it be sparking like that? Mine does that, and it is not good.']],
      reference: [['Earnest beep', 'I read the safety rules first. All of them. Twice.']],
      crit: [['Panicked squeal', 'You are hurt! I knew it! I have a medpac, hold on, I had a medpac.'], ['Shaky whistle', 'That looks bad. I will stand close. Not too close.']],
      destiny: [['Uneasy trill', 'The pool turned. That is bad for somebody, and it is usually me.']],
      jump: [['Wavering whistle', 'Jumping now. I checked the hyperdrive five times. Shall I check again?']],
      session: [['Brave little chirp', 'A new session. I am ready. I am mostly ready.']],
    },
    bb9e: {
      hello: [['Flat buzz', 'Unit BB-9E active. Your activities are being recorded.']],
      any: [
        ['Cold chirp', 'Noted.'],
        ['Clipped tone', 'This will be included in my report.'],
        ['Flat buzz', 'Unauthorised behaviour observed. Logging.'],
        ['Low drone', 'I am not here to assist. I am here to observe. Continue.'],
        ['Cold chirp', 'Your uniform is not regulation. None of you has a uniform. Also noted.'],
        ['Clipped tone', 'My superiors will find this very interesting.'],
      ],
      sheet: [['Flat buzz', 'Subject profile updated. Weaknesses catalogued.']],
      talents: [['Cold chirp', 'Capabilities recorded. Threat assessment revised upward.']],
      skills: [['Clipped tone', 'Training is incomplete. A stormtrooper would have finished by now.']],
      force: [['Low drone', 'Force use detected. That goes at the top of the report.']],
      'play-gear': [['Flat buzz', 'Inventory scanned. Several of these items are not yours.']],
      'play-fleet': [['Cold chirp', 'This vessel is unregistered. I have transmitted its description.']],
      companions: [['Clipped tone', 'An undeclared associate. Added to the file.']],
      social: [['Flat buzz', 'Known associates updated. Thank you for your cooperation.']],
      market: [['Cold chirp', 'Purchase recorded. The seller has also been recorded.']],
      crafting: [['Clipped tone', 'Unlicensed manufacture. Logged.']],
      reference: [['Low drone', 'I enforce regulations. I do not need to look them up.']],
      crit: [['Flat buzz', 'Subject damaged. Effectiveness reduced. Logged.'], ['Cold chirp', 'Injury noted. Medical leave is not authorised.']],
      destiny: [['Low drone', 'The pool has shifted. I prefer it dark.']],
      jump: [['Clipped tone', 'Jump detected. Destination transmitted.']],
      session: [['Flat buzz', 'A new session. Surveillance resumes.']],
    },
    gonk: {
      hello: [['Gonk.', 'Power droid online. Charge at one hundred percent.']],
      any: [
        ['Gonk.', 'I walked the whole length of the ship today. I am told it was slow. I thought it was brisk.'],
        ['Gonk gonk.', 'Everyone asks for power. Nobody asks how I am.'],
        ['Gonk.', 'I am a battery with legs, and I have made my peace with that.'],
        ['Gooonk.', 'I have been standing here for six hours. It has been a good day.'],
        ['Gonk?', 'Does anyone need charging? Anyone at all?'],
        ['Gonk. Gonk.', 'I have opinions about power couplings that would astonish you.'],
      ],
      sheet: [['Gonk.', 'You look low on energy. I can only help with the electrical kind.']],
      talents: [['Gonk.', 'I have one talent. I am very good at it.']],
      skills: [['Gonk gonk.', 'Walking is a skill. I have been practising for years.']],
      force: [['Gonk?', 'Is the Force rechargeable? I have always wondered.']],
      'play-gear': [['Gonk.', 'I will carry it. I carry everything. Nobody thanks the power droid.']],
      'play-fleet': [['Gonk.', 'The ship runs on power. I am, in a sense, the most important one aboard.']],
      companions: [['Gonk gonk.', 'A new friend. Does it need charging?']],
      social: [['Gonk.', 'I have a contact too. It is a wall socket. We are close.']],
      market: [['Gonk?', 'Do they sell power cells here? Asking for myself.']],
      crafting: [['Gonk.', 'Plug it into me first. We will see what happens.']],
      reference: [['Gooonk.', 'I read slowly. I am on page two.']],
      crit: [['Gonk!', 'You are leaking. I do not think I can recharge that.']],
      destiny: [['Gonk.', 'Light side, dark side. It is all the same voltage to me.']],
      jump: [['Gonk gonk.', 'Hyperdrive fully charged. You are welcome.']],
      session: [['Gonk.', 'A new session. I topped everything up overnight.']],
    },
    r2: {
      hello: [['Rising whistle', 'Online. Somebody has to keep you alive.']],
      any: [
        ['Indignant whistle', 'I fixed it. You broke it again.'],
        ['Confident chirp', 'Keep them busy. I\'ll open the door.'],
        ['Smug chirp', 'Already done. You\'re welcome.'],
        ['Impatient trill', 'Are we going or not?'],
        ['Low grumble', 'Nobody listens to the astromech.'],
        ['Excited burble', 'I have a plan. You won\'t like it.'],
      ],
      sheet: [['Concerned beep', 'Your vitals are fine. Your choices, less so.']],
      talents: [['Unimpressed blip', 'Nice tricks. I have a fire extinguisher and a periscope.']],
      skills: [['Sharp tweet', 'You could stand to practise. I don\'t need to.']],
      force: [['Thoughtful chirp', 'I don\'t feel the Force. I just fix what it breaks.']],
      'play-gear': [['Rapid clicks', 'Rerouted your power cell. It works better now. Don\'t ask how.']],
      'play-fleet': [['Proud whistle', 'The hyperdrive works. I made sure of it.']],
      companions: [['Wary beep', 'New droid? I outrank it.']],
      social: [['Quiet whistle', 'Your secrets are safe. Mostly.']],
      market: [['Skeptical warble', 'That price is a scam. Walk away.']],
      crafting: [['Eager trill', 'Hand me that. No, the other one.']],
      reference: [['Bored chirp', 'I memorised the rules. You should try it.']],
      crit: [['Alarmed shriek', 'Stop getting shot!'], ['Frantic beeps', 'Hold still. I have a bacta dispenser somewhere.']],
      destiny: [['Ominous warble', 'The pool just turned. I saw that.']],
      jump: [['Triumphant whistle', 'Jump plotted. Faster than the navicomputer, naturally.'], ['Rising whistle', 'Coordinates locked. Hold on.']],
      session: [['Determined chirp', 'New session. Try not to need rescuing.']],
    },
    t3: {
      hello: [['Two measured chirps', 'Systems ready. Standing by.']],
      any: [
        ['Two measured chirps', 'The damaged component is isolated. I can repair it.'],
        ['Low, insistent trill', 'No. That file stays encrypted.'],
        ['Soft trill', 'Diagnostics complete. Nothing urgent.'],
        ['Steady beep', 'I will watch the door.'],
        ['Quiet whistle', 'Logged. In case we need it later.'],
        ['Patient chirp', 'Recalibrating. One moment.'],
      ],
      sheet: [['Measured beeps', 'Wounds and strain logged. Pace yourself.']],
      talents: [['Approving trill', 'Training records updated. Good progress.']],
      skills: [['Two short chirps', 'Your weakest skill is noted. We can work on it.']],
      force: [['Curious trill', 'Readings are unusual. I will keep recording.']],
      'play-gear': [['Short trill', 'Two items need maintenance. I have marked them.']],
      'play-fleet': [['Low hum and a chirp', 'Hull integrity acceptable. I would not test it.']],
      companions: [['Friendly chirp', 'I will share the charging station.']],
      social: [['Quiet chirp', 'Your records are secure. I checked twice.']],
      market: [['Doubtful beep', 'Compare three sellers first. I already have.']],
      crafting: [['Focused clicks', 'Tolerances within limits. Proceed.']],
      reference: [['Measured chirps', 'Reference loaded. Ask if you need a ruling.']],
      crit: [['Low, urgent trill', 'Injury catalogued. Medical supplies are in my left compartment.']],
      destiny: [['Thoughtful trill', 'Destiny pool recorded. The balance has shifted.']],
      jump: [['Two measured chirps', 'Course plotted. The margins are safe.']],
      session: [['Steady beeps', 'Session check logged. Ready when you are.']],
    },
    hk47: {
      hello: ['Statement: Chatter protocols active, Master. I am at your service, and at the service of anyone you wish removed.'],
      any: [
        'Assessment: Your equipment is adequate. Your survival instincts remain unverified.',
        'Query: Would you prefer an efficient solution, Master, or another conversation?',
        'Observation: Organics require food, sleep and reassurance. It is remarkably inefficient, Master.',
        'Statement: I have calculated seventeen ways out of this room, Master. Four of them involve the door.',
        'Recommendation: Whatever the meatbags are debating, a blaster would settle it sooner.',
        'Observation: It has been some time since you shot anyone, Master. I mention it only in passing.',
      ],
      sheet: ['Assessment: Your vital signs are within tolerances, Master. For the moment.'],
      talents: ['Assessment: An impressive list of abilities, Master. Very nearly enough to survive without me.'],
      skills: ['Observation: Your aim could be improved, Master. I would be delighted to help you practise. On a meatbag.'],
      force: ['Statement: The Force is a fine tool, Master. A blaster rifle is a finer one.'],
      'play-gear': ['Observation: This weapon is serviceable, Master. I would prefer something with a wider blast radius.'],
      'play-fleet': ['Query: Does this vessel carry a weapons locker, Master, or only optimism?'],
      companions: ['Observation: Another droid. I will assume it is not an assassin until it proves otherwise.'],
      social: ['Query: Shall I add any of these contacts to my list of targets, Master? Purely as a precaution.'],
      market: ['Recommendation: Pay the merchant, Master. Or do not, and allow me to negotiate.'],
      crafting: ['Statement: Modifications approved, Master. Lethality is a virtue.'],
      reference: ['Observation: These rules were written by meatbags who have never been shot, Master.'],
      crit: ['Observation: You are leaking, Master. I recommend that you stop.', 'Assessment: That wound was poorly delivered. A professional would have finished the job.'],
      destiny: ['Assessment: The odds have shifted, Master. I find that invigorating.'],
      jump: ['Statement: Course set, Master. I look forward to meeting the meatbags at our destination.'],
      session: ['Statement: A new mission, Master. I have cleaned my targeting optics in anticipation.'],
    },
    b1: {
      hello: ['Roger, roger. Chatter unit online! Um. What do I do now?'],
      any: [
        'Roger, roger. Equipment checked! Was I supposed to check whether it works?',
        'That\'s a very good plan, sir. Am I in the dangerous part?',
        'I was told there would be a briefing. Was that the briefing?',
        'Roger, roger. Standing by. Still standing by. Is it time yet?',
        'Why do we always have to go first? I mean, roger, roger.',
        'Everything is under control, sir! Probably. Mostly. Roger, roger.',
      ],
      sheet: ['Your health looks great, sir! Mine is fine too. I think.'],
      talents: ['Wow, you can do all that? I can walk. And sometimes turn.'],
      skills: ['Roger, roger. Practising. Wait, practising what?'],
      force: ['Jedi stuff? Oh no. I mean, roger, roger!'],
      'play-gear': ['Roger, roger. I counted your gear twice. I got two different numbers.'],
      'play-fleet': ['Nice ship, sir! Where do I sit? Is it near the escape pod?'],
      companions: ['A new droid! Hi! Are you in charge? No? Oh, good.'],
      social: ['I\'m not reading your notes, sir. Roger, roger. Okay, I read one.'],
      market: ['Roger, roger, buying things. Do we have money? Wait, don\'t tell me.'],
      crafting: ['Roger, roger. Which end of the hydrospanner is the front?'],
      reference: ['So many rules. I like rules. Rules mean somebody knows what\'s going on.'],
      crit: ['Uh-oh. That looks bad. Is that bad? That looks bad.', 'Medic! Do we have a medic? Am I the medic?'],
      destiny: ['The tokens flipped! Is that good for us? Roger, roger, I\'ll wait and see.'],
      jump: ['Roger, roger. Jumping to lightspeed. I hate this part.'],
      session: ['New mission! Roger, roger. Wait. What\'s the mission?'],
    },
    b2: {
      hello: ['Online. Give me a target.'],
      any: [
        'Armor insufficient. Upgrade it.',
        'Route blocked. Find another route. Or authorize removal.',
        'Talking wastes time. Move.',
        'Threat level low. Disappointing.',
        'Objective first. No questions.',
        'Perimeter secure. For now.',
      ],
      sheet: ['Damage within limits. Keep fighting.'],
      talents: ['Useful. Use them on the enemy.'],
      skills: ['Weak skills. Train them.'],
      force: ['Force tricks. A blaster is faster.'],
      'play-gear': ['Not enough firepower. Never enough firepower.'],
      'play-fleet': ['Ship armed. Arm it more.'],
      companions: ['New unit. Keep up or get left behind.'],
      social: ['Contacts. Allies or targets. Decide.'],
      market: ['Buy weapons. Skip the rest.'],
      crafting: ['Bigger barrel. Done.'],
      reference: ['Rules noted. Breaking them is faster.'],
      crit: ['Wounded. Walk it off.', 'Damage critical. Keep shooting.'],
      destiny: ['Odds changed. Irrelevant. Attack.'],
      jump: ['Jump confirmed. Hostiles at destination. Good.'],
      session: ['Mission start. Find the objective. Secure it.'],
    },
  };

  // A line from a pool that has not been heard since the pool was last
  // emptied. used: {key: [indexes heard]}, kept by the caller.
  function fresh(pool, key, used, rnd) {
    if (!pool.length) return null;
    let heard = (used[key] || []).filter(i => i < pool.length);
    if (heard.length >= pool.length) heard = [];
    const open = pool.map((_, i) => i).filter(i => !heard.includes(i));
    const i = open[Math.floor(rnd() * open.length)];
    used[key] = heard.concat(i);
    return pool[i];
  }
  const flavourFor = (who, topic) => {
    const own = (FLAVOR[who] || {})[topic] || [];
    return EVENT_TOPICS.includes(topic) ? own : own.concat((FLAVOR[who] || {}).any || []);
  };
  const duoFor = topic => (DUO[topic] || []).concat(EVENT_TOPICS.includes(topic) ? [] : DUO.any);

  // K-2SO's odds. A check succeeds when it nets at least one success, so
  // only each die's success or failure faces matter (a Triumph counts as a
  // success, a Despair as a failure). Each entry is how many faces give
  // 0, 1 and 2 of them. dice: {ability: 2, difficulty: 1, ...}. Returns the
  // chance in [0, 1]: the dice alone, before anything a talent adds.
  const ODDS = {
    boost: [1, [4, 2, 0]], ability: [1, [4, 3, 1]], proficiency: [1, [4, 6, 2]],
    setback: [-1, [4, 2, 0]], difficulty: [-1, [5, 2, 1]], challenge: [-1, [5, 5, 2]],
  };
  function successChance(dice) {
    let dist = new Map([[0, 1]]);
    for (const [name, n] of Object.entries(dice || {})) {
      const die = ODDS[name];
      if (!die) continue;
      const total = die[1][0] + die[1][1] + die[1][2];
      for (let k = 0; k < Math.min(n | 0, 12); k++) {
        const next = new Map();
        for (const [net, p] of dist) die[1].forEach((faces, c) => {
          if (faces) next.set(net + die[0] * c, (next.get(net + die[0] * c) || 0) + p * faces / total);
        });
        dist = next;
      }
    }
    let win = 0;
    for (const [net, p] of dist) if (net > 0) win += p;
    return win;
  }
  // What K-2SO makes of a finished check: its real chance, and how it went.
  const ODDS_LINES = {
    'won-long': ['That had a {p}% chance of working. I am as surprised as you are.', '{p}%. You succeeded anyway. I will adjust my opinion of you slightly.'],
    'won-fair': ['{p}% in your favour, and it worked. I see no reason to celebrate the expected.', 'That check had a {p}% chance. Congratulations on the likely outcome.'],
    'lost-long': ['That had a {p}% chance of success. I did say. I say it every time.', '{p}%. The odds were poor and so was the result. I find consistency comforting.'],
    'lost-fair': ['That had a {p}% chance and you still failed. I would not have thought it possible.', '{p}% in your favour. The dice disagreed. So do I, usually.'],
  };
  function oddsLine(dice, won, rnd, used) {
    const hasPool = Object.keys(dice || {}).some(k => ODDS[k] && dice[k] > 0);
    if (!hasPool) return null;
    const pct = Math.max(1, Math.min(99, Math.round(successChance(dice) * 100)));
    const key = (won ? 'won' : 'lost') + (pct < 45 ? '-long' : '-fair');
    const line = fresh(ODDS_LINES[key], 'k2:odds:' + key, used || {}, rnd || Math.random);
    return line.replace('{p}', pct);
  }

  // What to say about a topic, given who is aboard. Returns
  // {lines: [{who, line}], tip} (two or three lines for the double act), or
  // null when nobody aboard has anything to say. crew: droid keys; rnd:
  // [0, 1); used: the caller's record of lines heard; opts.noTips: the
  // player has switched tips off, so a specialist only ever jokes, and no
  // more often than it would have with tips on.
  function pick(topic, crew, rnd, used, opts) {
    rnd = rnd || Math.random; used = used || {};
    const aboard = CAST.filter(k => (crew || []).includes(k));
    if (!topic || !aboard.length) return null;
    const bothB = aboard.includes('b1') && aboard.includes('b2');
    const owners = OWNERS[topic];
    const here = o => o === 'duo' ? bothB : aboard.includes(o);
    let cands;
    if (owners) {
      // An in-the-moment topic goes to the droids whose beat it is, or to
      // whoever covers for them while they are away.
      cands = owners.filter(here);
      if (!cands.length) cands = (FALLBACK[topic] || []).filter(here);
    } else {
      // Anything else is flavour from whoever is aboard and has a line.
      // With both battle droids aboard they come as the double act, unless
      // the pair has nothing for this topic.
      const duoOk = bothB && duoFor(topic).length > 0;
      cands = aboard.filter(k => !(duoOk && (k === 'b1' || k === 'b2')) && flavourFor(k, topic).length);
      if (duoOk) cands.push('duo');
      // A pair with something to say to each other, on a tab change only.
      if (!EVENT_TOPICS.includes(topic)) PAIRS.forEach((pr, i) => { if (pr.cast.every(k => aboard.includes(k))) cands.push('pair:' + i); });
    }
    if (!cands.length) return null;
    const who = cands[Math.floor(rnd() * cands.length)];
    if (who.startsWith('pair:')) {
      const pr = PAIRS[+who.slice(5)];
      const ex = fresh(pr.lines, who, used, rnd);
      return ex && { lines: ex.map((line, i) => ({ who: pr.cast[i % 2], line })), tip: false };
    }
    if (who === 'duo') {
      const ex = fresh(duoFor(topic), 'duo:' + topic, used, rnd);
      return ex && { lines: ex.map((line, i) => ({ who: i % 2 ? 'b2' : 'b1', line })), tip: false };
    }
    let tips = owners ? ((TIPS[who] || {})[topic] || []) : [];
    if (tips.length && opts && opts.noTips) {
      if (rnd() < TIP_SHARE) return null;   // where a tip would have gone: silence
      tips = [];
    }
    const flav = flavourFor(who, topic);
    const useTip = tips.length && (!flav.length || rnd() < TIP_SHARE);
    const line = useTip ? fresh(tips, `${who}:${topic}:tip`, used, rnd) : fresh(flav, `${who}:${topic}`, used, rnd);
    return line && { lines: [{ who, line }], tip: !!useTip };
  }

  // A droid's own hello, for the Settings preview.
  const hello = who => ((FLAVOR[who] || {}).hello || [])[0] || null;

  return { CAST, BEEPS, TRANSLATES, TIPS, DUO, PAIRS, FLAVOR, OWNERS, FALLBACK, EVENT_TOPICS, pick, hello, successChance, oddsLine };
})();
if (typeof module !== 'undefined') module.exports = DroidTalk;
