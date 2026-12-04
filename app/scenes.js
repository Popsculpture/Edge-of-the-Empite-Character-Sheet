'use strict';
// Scenes: the GM's plan for a stretch of play that is not a fight (a chase,
// a slicing job, a negotiation), built under Adventure › Scenes and run on the Table.
//
// A scene: {id, name, kind, notes, checks, trackers, npcs}
//   kind      the template it was started from (chase, slicing, ...; '' blank)
//   checks    [{id, skill, diff, text}]: a skill, its difficulty (0 Simple to
//             5 Formidable) and what success buys. Tap one to put its
//             difficulty in the dice tray, or call for it on the HoloNet.
//   trackers  [{id, name, type, value, max, steps}]: a counter (value, and a
//             max when there is one) or a stepped track (steps, and value
//             as the index of the step reached)
//   npcs      ids of people in the GM's Dossiers who are in the scene
// Scenes belong to the campaign's desk (app/gm.js, field scenes, with
// scene: the one open). Every name and line here is this app's own.
const Scenes = (() => {
  const DIFFS = ['Simple', 'Easy', 'Average', 'Hard', 'Daunting', 'Formidable'];
  const LIMITS = { scenes: 40, checks: 20, trackers: 10, npcs: 20, steps: 12, name: 60, notes: 4000, skill: 40, text: 200, step: 30, tracker: 40 };
  const str = (v, n) => String(v == null ? '' : v).replace(/[ \t]+/g, ' ').trim().slice(0, n);
  const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v) || 0));

  // ── Templates ──────────────────────────────────────────────────────────
  // c(skill, difficulty, what success buys); count(name, start, max);
  // steps(name, [steps], start).
  const c = (skill, diff, text) => ({ skill, diff, text });
  const count = (name, value, max) => ({ name, type: 'count', value, max });
  const steps = (name, list, value) => ({ name, type: 'steps', steps: list, value });
  const TEMPLATES = [
    { key: 'chase', name: 'Chase', about: 'Someone runs and someone follows. The gap between them is the scene.',
      checks: [c('Piloting - Planetary', 2, 'Close or open the gap by one step.'), c('Perception', 1, 'Spot a shortcut, a hazard or a place to hide.'),
        c('Coordination', 2, 'On foot: vault the obstacle and keep pace.'), c('Mechanics', 2, 'Coax more speed out of a damaged vehicle.'),
        c('Gunnery', 3, 'Fire on the move without losing ground.')],
      trackers: [steps('Gap', ['Caught', 'Close', 'Short', 'Medium', 'Long', 'Extreme', 'Escaped'], 3), count('Round', 1, 0)] },
    { key: 'slicing', name: 'Slicing', about: 'Getting into a system, finding what is there and getting out unseen.',
      checks: [c('Computers', 3, 'Break through the outer security.'), c('Computers', 2, 'Find the file, the camera feed or the door control.'),
        c('Computers', 2, 'Cover your tracks: wipe the logs.'), c('Computers', 3, 'Lock out the system\'s own slicer.'),
        c('Skulduggery', 2, 'Splice into the panel or plant a spike by hand.')],
      trackers: [steps('Alarm', ['Quiet', 'Noticed', 'Searching', 'Alert', 'Lockdown'], 0), count('Access gained', 0, 3)] },
    { key: 'investigation', name: 'Investigation', about: 'Clues to find, people to question, and a trail that cools.',
      checks: [c('Perception', 2, 'Search the scene and find something out of place.'), c('Streetwise', 2, 'Ask around and learn who was seen.'),
        c('Computers', 2, 'Pull records, holo footage or a comm log.'), c('Charm', 2, 'Get a witness to talk freely.'),
        c('Underworld', 3, 'Recognise whose work this is.')],
      trackers: [count('Clues found', 0, 5), steps('Trail', ['Cold', 'Faint', 'Warm', 'Hot', 'Found'], 2)] },
    { key: 'social', name: 'Social', about: 'A negotiation, a bluff or a plea, where words decide it.',
      checks: [c('Charm', 2, 'Warm them up by one step.'), c('Negotiation', 3, 'Strike the deal, or a better price.'),
        c('Deception', 2, 'They believe the story. Opposed by their Discipline.'), c('Coercion', 2, 'They give in, but remember it.'),
        c('Discipline', 2, 'Keep calm when they push back.')],
      trackers: [steps('Attitude', ['Hostile', 'Unfriendly', 'Wary', 'Neutral', 'Open', 'Friendly', 'Won over'], 2), count('Their patience', 5, 5)] },
    { key: 'hazard', name: 'Hazard', about: 'The place itself is the danger: a storm, a fire, a failing station.',
      checks: [c('Resilience', 2, 'Endure another round without harm.'), c('Athletics', 2, 'Climb, swim or haul someone clear.'),
        c('Survival', 2, 'Find shelter, or the safest way through.'), c('Vigilance', 1, 'Notice the warning signs in time.'),
        c('Mechanics', 3, 'Patch the breach or restart the system.')],
      trackers: [steps('Danger', ['Calm', 'Worsening', 'Severe', 'Deadly', 'Past saving'], 1), count('Rounds exposed', 0, 0)] },
    { key: 'fear', name: 'Fear', about: 'Something terrible comes into view, and each character holds their nerve or does not.',
      checks: [c('Discipline', 2, 'Hold your nerve. Each failure costs a strain; a Despair leaves you shaken for the scene.'),
        c('Cool', 2, 'Steady the others: your success lowers their difficulty.'), c('Discipline', 3, 'Face it again, when it is worse than before.')],
      trackers: [steps('Dread', ['Steady', 'Uneasy', 'Shaken', 'Terrified', 'Broken'], 0), count('Fear checks made', 0, 0)] },
    { key: '', name: 'Blank', about: 'An empty scene to fill in yourself.', checks: [], trackers: [] },
  ];

  // ── What is saved ──────────────────────────────────────────────────────
  function tidyCheck(x) {
    if (!x || typeof x !== 'object' || !x.id) return null;
    return { id: str(x.id, 40), skill: str(x.skill, LIMITS.skill), diff: int(x.diff, 0, 5), text: str(x.text, LIMITS.text) };
  }
  function tidyTracker(x) {
    if (!x || typeof x !== 'object' || !x.id) return null;
    const out = { id: str(x.id, 40), name: str(x.name, LIMITS.tracker), type: x.type === 'steps' ? 'steps' : 'count' };
    if (out.type === 'steps') {
      out.steps = (Array.isArray(x.steps) ? x.steps : []).map(s => str(s, LIMITS.step)).filter(Boolean).slice(0, LIMITS.steps);
      if (out.steps.length < 2) out.steps = ['Start', 'End'];
      out.value = int(x.value, 0, out.steps.length - 1);
      out.max = 0;
    } else {
      out.max = int(x.max, 0, 999);
      out.value = int(x.value, -999, 999);
      out.steps = [];
    }
    return out;
  }
  function tidyScene(s) {
    if (!s || typeof s !== 'object' || !s.id) return null;
    const ids = list => [...new Set((Array.isArray(list) ? list : []).map(v => str(v, 40)).filter(Boolean))];
    return {
      id: str(s.id, 40), name: str(s.name, LIMITS.name), kind: TEMPLATES.some(t => t.key === s.kind) ? s.kind : '',
      notes: String(s.notes == null ? '' : s.notes).slice(0, LIMITS.notes),
      checks: (Array.isArray(s.checks) ? s.checks : []).map(tidyCheck).filter(Boolean).slice(0, LIMITS.checks),
      trackers: (Array.isArray(s.trackers) ? s.trackers : []).map(tidyTracker).filter(Boolean).slice(0, LIMITS.trackers),
      npcs: ids(s.npcs).slice(0, LIMITS.npcs),
    };
  }
  const tidy = list => (Array.isArray(list) ? list : []).map(tidyScene).filter(Boolean).slice(0, LIMITS.scenes);
  // A new scene from a template; genId gives each part its own id.
  function fromTemplate(key, genId, name) {
    const t = TEMPLATES.find(x => x.key === key) || TEMPLATES[TEMPLATES.length - 1];
    return tidyScene({
      id: genId(), name: name || t.name, kind: t.key, notes: '', npcs: [],
      checks: t.checks.map(x => Object.assign({ id: genId() }, x)),
      trackers: t.trackers.map(x => Object.assign({ id: genId() }, x)),
    });
  }
  // A tracker moved by d (a counter stops at 0 and its max, when it has one;
  // a stepped track at either end), or set to step i.
  function bump(t, d) {
    if (t.type === 'steps') t.value = int(t.value + d, 0, t.steps.length - 1);
    else t.value = t.max ? int(t.value + d, 0, t.max) : int(t.value + d, -999, 999);
    return t;
  }
  function setStep(t, i) { if (t.type === 'steps') t.value = int(i, 0, t.steps.length - 1); return t; }
  // A check said for the players: "Make an Average Piloting check."
  const callFor = x => `Make ${/^[AEIOU]/.test(DIFFS[x.diff]) ? 'an' : 'a'} ${DIFFS[x.diff]} ${x.skill || 'skill'} check.`;

  return { DIFFS, LIMITS, TEMPLATES, tidy, tidyScene, tidyCheck, tidyTracker, fromTemplate, bump, setStep, callFor };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Scenes;
