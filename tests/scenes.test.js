'use strict';
// Scenes (app/scenes.js, and their place on a campaign's desk in app/gm.js):
// the templates, what a saved scene keeps, trackers, and calling for a check.
const test = require('node:test');
const assert = require('node:assert/strict');

global.window = global;
global.SW = {};
require('../data/skills.js');
global.Scenes = require('../app/scenes.js');
const Scenes = global.Scenes;

let n = 0;
const genId = () => 'id' + (++n);

test('seven templates, each with real skills, sensible difficulties and fresh ids', () => {
  assert.deepEqual(Scenes.TEMPLATES.map(t => t.name), ['Chase', 'Slicing', 'Investigation', 'Social', 'Hazard', 'Fear', 'Blank']);
  const skills = new Set(SW.skills.map(s => s.name));
  for (const t of Scenes.TEMPLATES) {
    const s = Scenes.fromTemplate(t.key, genId);
    assert.equal(s.kind, t.key);
    assert.equal(s.name, t.name);
    assert.equal(s.checks.length, t.checks.length);
    s.checks.forEach(x => {
      assert.ok(skills.has(x.skill), `${t.name}: ${x.skill} is a skill`);
      assert.ok(x.diff >= 0 && x.diff <= 5 && x.text);
    });
    s.trackers.forEach(k => assert.ok(k.name && (k.type === 'count' || k.steps.length >= 2)));
    const ids = [s.id, ...s.checks.map(x => x.id), ...s.trackers.map(x => x.id)];
    assert.equal(new Set(ids).size, ids.length, `${t.name}: every part has its own id`);
  }
  const chase = Scenes.fromTemplate('chase', genId);
  assert.equal(chase.trackers[0].steps[chase.trackers[0].value], 'Medium', 'a chase starts at medium range');
  assert.equal(Scenes.fromTemplate('made-up', genId).kind, '', 'an unknown template gives a blank scene');
});

test('a saved scene keeps only what it should', () => {
  const s = Scenes.tidyScene({
    id: 's', name: 'N'.repeat(90), kind: 'nope', notes: 'x',
    checks: [{ id: 'c', skill: ' Computers ', diff: 9, text: 'Get in' }, { skill: 'no id' }],
    trackers: [{ id: 't1', name: 'Gap', type: 'steps', steps: ['Only one'], value: 5 }, { id: 't2', name: 'Clues', type: 'count', value: 7, max: -3 },
      { id: 't3', type: 'steps', steps: ['A', ' ', 'B', 'C'], value: 9 }],
    npcs: ['a', 'a', '', 'b'],
  });
  assert.equal(s.name.length, 60);
  assert.equal(s.kind, '');
  assert.deepEqual(s.checks, [{ id: 'c', skill: 'Computers', diff: 5, text: 'Get in' }]);
  assert.deepEqual(s.trackers[0].steps, ['Start', 'End'], 'a track needs two steps');
  assert.equal(s.trackers[0].value, 1);
  assert.deepEqual([s.trackers[1].value, s.trackers[1].max], [7, 0]);
  assert.deepEqual([s.trackers[2].steps, s.trackers[2].value], [['A', 'B', 'C'], 2]);
  assert.deepEqual(s.npcs, ['a', 'b']);
  assert.equal(Scenes.tidy(Array.from({ length: 50 }, (_, i) => ({ id: 's' + i }))).length, Scenes.LIMITS.scenes);
});

test('trackers move within their bounds, and a check is called for in plain words', () => {
  const steps = Scenes.tidyTracker({ id: 't', type: 'steps', steps: ['A', 'B', 'C'], value: 1 });
  assert.equal(Scenes.bump(steps, 1).value, 2);
  assert.equal(Scenes.bump(steps, 1).value, 2, 'stops at the last step');
  assert.equal(Scenes.setStep(steps, 0).value, 0);
  assert.equal(Scenes.bump(steps, -1).value, 0);
  const capped = Scenes.tidyTracker({ id: 'c', type: 'count', value: 4, max: 5 });
  assert.equal(Scenes.bump(Scenes.bump(capped, 1), 1).value, 5);
  assert.equal(Scenes.bump(Scenes.tidyTracker({ id: 'z', type: 'count', value: 0, max: 5 }), -1).value, 0);
  assert.equal(Scenes.bump(Scenes.tidyTracker({ id: 'u', type: 'count', value: 0 }), -2).value, -2, 'a counter with no limit can go below zero');
  assert.equal(Scenes.callFor({ skill: 'Piloting - Planetary', diff: 2 }), 'Make an Average Piloting - Planetary check.');
  assert.equal(Scenes.callFor({ skill: 'Discipline', diff: 3 }), 'Make a Hard Discipline check.');
  assert.equal(Scenes.callFor({ skill: 'Cool', diff: 1 }), 'Make an Easy Cool check.');
});

test('scenes belong to the campaign they were made in', () => {
  const mem = { sw_gm_split: '1' };
  global.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  global.Sheet = { cleanCompStats: x => x, companionStats: r => r.stats };
  delete require.cache[require.resolve('../app/gm.js')];
  const GM = require('../app/gm.js');
  GM.init({ desk: () => 'campA', changed() {}, redraw() {}, notice() {}, genId });
  const d = GM.get();
  d.scenes.push(Scenes.fromTemplate('social', genId, 'Meeting the Hutt'));
  d.scene = 'nonsense';
  GM.save();
  assert.equal(JSON.parse(mem.sw_gm_desk_campA).scenes[0].name, 'Meeting the Hutt');
  assert.equal(GM.tidy(GM.get()).scene, d.scenes[0].id, 'an open scene that is gone gives way to the first');
  GM.useDesk('campB');
  assert.deepEqual(GM.get().scenes, [], 'another campaign has its own');
  GM.useDesk('campA');
  assert.equal(GM.get().scenes.length, 1);
  assert.equal(GM.readFile(GM.exportFile()).desk.scenes.length, 1, 'the campaign file carries them');
  // The scene opened on the Table is kept, and let go once it is deleted.
  const id = GM.get().scenes[0].id;
  GM.get().liveScene = id;
  GM.save();
  assert.equal(JSON.parse(mem.sw_gm_desk_campA).liveScene, id, 'the open scene is saved with the campaign');
  assert.equal(GM.readFile(GM.exportFile()).desk.liveScene, id, 'and travels in its file');
  assert.equal(GM.tidy({ scenes: GM.get().scenes, liveScene: 'gone' }).liveScene, '', 'a scene that no longer exists is not left open');
});
