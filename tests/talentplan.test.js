'use strict';
// app/talentplan.js: when an active talent is used, what it costs, how often,
// the check it calls for, and its wording with the character's numbers.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, makeCharacter } = require('./helpers.js');

const app = loadApp();
global.window = { SW: app.SW };
const TP = require('../app/talentplan.js');
const talent = (name, rank = 1) => Object.assign({}, app.SW.talents.find(t => t.name === name), { rank });
const char = () => { const s = makeCharacter(app); return { s, d: app.Engine.derive(s) }; };

test('timing and once-per limits come from the activation and the wording', () => {
  const sw = TP.parse(talent('Second Wind'));
  assert.equal(sw.timing, 'Incidental');
  assert.equal(sw.limit, 'encounter');
  assert.equal(TP.parse(talent('Dodge')).outOfTurn, true);
  assert.equal(TP.parse(talent('Natural Pilot')).limit, 'session');
  assert.equal(TP.parse(talent('Body Guard')).limit, 'round');
  assert.equal(TP.parse(talent('Acklay\'s Scything Strike')).active, false);
});

test('strain the character pays, and not strain others suffer', () => {
  assert.deepEqual(TP.parse(talent('A Step Ahead')).strain, { fixed: 2 });
  assert.deepEqual(TP.parse(talent('Encouraging Words')).strain, { fixed: 1 });     // after "When an ally ..."
  assert.deepEqual(TP.parse(talent('Saber Swarm')).strain, { fixed: 1 });           // "suffering 1 strain"
  assert.deepEqual(TP.parse(talent('Indomitable Will')).strain, { fixed: 3 });
  assert.deepEqual(TP.parse(talent('Fall Back!')).strain, { max: { ranksIn: 'Leadership' } });
  for (const n of ['Crippling Blow', 'Consider our Options', 'Spur', 'Scathing Tirade', 'Field Commander', 'Improved Stim Application', 'Reinforce Item'])
    assert.equal(TP.parse(talent(n)).strain, null, n);
});

test('variable strain is capped by the right ranks', () => {
  const { s, d } = char();
  assert.equal(TP.info(talent('Dodge', 3), d, s).strainMax, 3);
  assert.equal(TP.info(talent('Eye for Detail', 2), d, s).strainMax, 2);
  assert.equal(TP.info(talent('Side Step', 2), d, s).strainMax, 2);
});

test('strain back, and Destiny Points spent', () => {
  const { s, d } = char();
  assert.equal(TP.info(talent('Second Wind', 3), d, s).recover, 3);
  const ip = TP.info(talent('Intense Presence'), d, s);
  assert.equal(ip.destiny, 1);
  assert.equal(ip.recover, d.characteristics.presence);
  assert.equal(TP.parse(talent('Heroic Fortitude')).destiny, 1);
});

test('the character\'s own check, with choices, characteristics and per-rank difficulty', () => {
  const { s, d } = char();
  assert.deepEqual((({ skills, diff, opposed }) => ({ skills, diff, opposed }))(TP.parse(talent('Inspiring Rhetoric')).check),
    { skills: ['Leadership'], diff: 2, opposed: false });
  assert.deepEqual(TP.parse(talent('Blather')).check.skills, ['Charm', 'Deception']);
  assert.deepEqual(TP.parse(talent('Brilliant Evasion')).check.skills, ['Piloting - Planetary', 'Piloting - Space']);
  assert.equal(TP.parse(talent('Brilliant Evasion')).check.opposed, true);
  assert.equal(TP.parse(talent('Defensive Circle')).check.char, 'Intellect');
  assert.equal(TP.parse(talent('Terrify')).check.force, true);
  assert.equal(TP.parse(talent('Cunning Snare')).check, null);   // another character's check
  // Hard Headed: Daunting, one easier per rank after the first.
  assert.equal(TP.info(talent('Hard Headed', 1), d, s).check.diff, 4);
  assert.equal(TP.info(talent('Hard Headed', 3), d, s).check.diff, 2);
  assert.equal(TP.info(talent('Hard Headed', 9), d, s).check.diff, 1);
  // Improved Street Smarts: Formidable, one easier per rank of Street Smarts.
  const imp = talent('Improved Street Smarts', 1);
  const withBase = Object.assign({}, d, { talents: [{ name: 'Street Smarts', rank: 2 }, imp] });
  assert.equal(TP.info(imp, withBase, s).check.diff, 3);
  assert.match(TP.withNumbers(imp, withBase, s), /per rank of Street Smarts \(<b class="tu-n">2<\/b> for you\)/);
});

test('every skill a talent names for its check is a real skill', () => {
  const names = new Set(app.SW.skills.map(s => s.name));
  const bad = [];
  for (const t of app.SW.talents) {
    const c = TP.parse(t).check;
    for (const sk of c ? c.skills : []) if (!names.has(sk)) bad.push(`${t.name}: ${sk}`);
  }
  assert.deepEqual(bad, []);
});

test('the wording carries the character\'s own numbers', () => {
  const { s, d } = char();
  const sw = TP.withNumbers(talent('Second Wind', 2), d, s);
  assert.match(sw, /ranks in Second Wind \(<b class="tu-n">2<\/b>\)/);
  const ed = TP.withNumbers(talent('Eye for Detail', 2), d, s);
  assert.match(ed, /ranks in Eye for Detail \(<b class="tu-n">2<\/b>\)/);
  assert.doesNotMatch(ed, /Eye \(/);
  const ip = TP.withNumbers(talent('Intense Presence'), d, s);
  assert.match(ip, new RegExp(`Presence rating \\(<b class="tu-n">${d.characteristics.presence}</b>\\)`));
  assert.doesNotMatch(TP.withNumbers(talent('A Step Ahead'), d, s), /\[their\]/);
});

test('once-per marks count only under the counters they were made', () => {
  const now = { sess: 2, enc: 5, round: 3 };
  assert.equal(TP.used({ sess: 2, enc: 5, round: 3 }, 'round', now), true);
  assert.equal(TP.used({ sess: 2, enc: 5, round: 2 }, 'round', now), false);
  assert.equal(TP.used({ sess: 2, enc: 5, round: 3 }, 'round', { sess: 2, enc: 5, round: 0 }), false);
  assert.equal(TP.used({ sess: 2, enc: 4, round: 1 }, 'encounter', now), false);
  assert.equal(TP.used({ sess: 2, enc: 4, round: 1 }, 'session', now), true);
  assert.equal(TP.used({ sess: 1, enc: 5, round: 3 }, 'session', now), false);
  assert.equal(TP.used(null, 'session', now), false);
});
