'use strict';
// Droid chatter: who says what, and when. Each droid has a beat. R2 and T3
// talk the crew through starship combat; HK-47 coaches combat and skill
// checks; B1 and B2 are a double act, B1 sets it up and B2 answers deadpan.
// Tips come in the moment (after a roll, opening a crew station, a new
// round); tab changes bring flavour only. Every tip is our own wording of
// the EotE Core Rulebook's rules. No DOM here: the bubble lives in
// app/wizard.js (droidSay).
//   R2  cheeky problem-solver: smug, brave, protective, short translations
//   T3  quiet technician: measured, practical, firm when it disagrees
//   HK-47  polite assassin: labelled sentences, "Master", the odd "meatbag"
//   B1  anxious and eager, literal, says "Roger, roger"
//   B2  the straight man: flat, brief, unimpressed
const DroidTalk = (() => {
  const CAST = ['r2', 't3', 'hk47', 'b1', 'b2'];
  const BEEPS = new Set(['r2', 't3']);

  // Rules tips, by topic. Astromech lines are [the sound, its translation].
  const TIPS = {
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
    'attack-hit': ['hk47'], 'attack-miss': ['hk47'], 'skill-fail': ['hk47'], 'skill-adv': ['hk47'],
    triumph: ['hk47'], despair: ['hk47'], turn: ['hk47'], round: ['hk47'], crit: ['hk47', 'duo'],
    'ship-pilot': ['r2', 't3'], 'ship-gunner': ['r2', 't3'], 'ship-engineer': ['r2', 't3'],
    'ship-shields': ['r2', 't3'], 'ship-crew': ['r2', 't3'], shipattack: ['r2', 't3'], shiphit: ['r2', 't3'],
  };
  // Event topics draw only on their own lines, never the general ones.
  const EVENT_TOPICS = ['crit', 'destiny', 'jump', 'session', 'hello'];
  const TIP_SHARE = 0.75;   // a specialist on its beat: three tips to every joke

  // Flavour lines by topic (tab ids and events); astromechs as [sound, translation].
  const FLAVOR = {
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
    let cands;
    if (owners) {
      // An in-the-moment topic goes to the droids whose beat it is.
      cands = owners.filter(o => o === 'duo' ? bothB : aboard.includes(o));
    } else {
      // Anything else is flavour from whoever is aboard and has a line.
      // With both battle droids aboard they come as the double act, unless
      // the pair has nothing for this topic.
      const duoOk = bothB && duoFor(topic).length > 0;
      cands = aboard.filter(k => !(duoOk && (k === 'b1' || k === 'b2')) && flavourFor(k, topic).length);
      if (duoOk) cands.push('duo');
    }
    if (!cands.length) return null;
    const who = cands[Math.floor(rnd() * cands.length)];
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

  return { CAST, BEEPS, TIPS, DUO, FLAVOR, OWNERS, EVENT_TOPICS, pick, hello };
})();
if (typeof module !== 'undefined') module.exports = DroidTalk;
