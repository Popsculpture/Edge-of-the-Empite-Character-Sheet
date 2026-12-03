'use strict';
// app/shipplan.js: the starship combat tables and what each crew station
// can do (EotE Core p.240-245).
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers.js');

const app = loadApp();
global.window = { SW: app.SW };
const Ship = require('../app/shipplan.js');
const ship = key => app.SW.vehicles.find(v => v.key === key);

test('Table 7-4: attack difficulty from silhouettes', () => {
  assert.equal(Ship.silDiff(3, 3), 2, 'same: Average');
  assert.equal(Ship.silDiff(3, 4), 2, 'one smaller: Average');
  assert.equal(Ship.silDiff(4, 3), 2, 'one larger: Average');
  assert.equal(Ship.silDiff(3, 5), 1, 'two smaller: Easy');
  assert.equal(Ship.silDiff(5, 3), 3, 'two larger: Hard');
  assert.equal(Ship.silDiff(6, 3), 4, 'three larger: Daunting');
  assert.equal(Ship.silDiff(8, 3), 5, 'four or more larger: Formidable');
});

test('Tables 7-3 and 7-2: Gain the Advantage and Damage Control', () => {
  assert.deepEqual([Ship.speedDiff(5, 4), Ship.speedDiff(4, 4), Ship.speedDiff(3, 4), Ship.speedDiff(2, 4)], [1, 2, 3, 4]);
  assert.deepEqual([Ship.repairDiff(4, 10), Ship.repairDiff(5, 10), Ship.repairDiff(10, 10), Ship.repairDiff(11, 10)], [1, 2, 2, 3]);
});

test('pilot options check silhouette and speed', () => {
  const yt = ship('YT1300');
  assert.ok(yt, 'the YT-1300 is in the data');
  const at = speed => Object.fromEntries(Ship.station('pilot', { v: yt, speed, tSpeed: 3 }).map(o => [o.name, o]));
  let p = at(2);
  assert.equal(p['Evasive maneuvers'].ok, false);
  assert.match(p['Evasive maneuvers'].why, /speed 3/);
  assert.equal(p['Gain the advantage'].ok, false);
  assert.match(p['Punch it'].cost, new RegExp(`${(yt.speed | 0) - 2} system strain`));
  p = at(yt.speed);
  assert.equal(p['Evasive maneuvers'].ok, true);
  assert.equal(p['Punch it'].cost, '', 'already at top speed');
  assert.equal(p['Gain the advantage'].checks[0].diff, Ship.speedDiff(yt.speed, 3));
  assert.equal(p['Gain the advantage'].checks[0].skill, 'PILOTSP');
  const big = Object.assign({}, yt, { silhouette: 6 });
  assert.equal(Ship.station('pilot', { v: big, speed: 3 }).find(o => o.name === 'Stay on target').ok, false);
  assert.match(Ship.pilotRule(big), /one Pilot Only maneuver a round, and one/);
});

test('the engineer\'s repairs follow the damage taken', () => {
  const yt = ship('YT1300');
  const eng = ss => Ship.station('engineer', { v: yt, ss, ht: 0 });
  assert.deepEqual(eng(0)[0].checks, [], 'nothing to repair');
  assert.equal(eng(1)[0].checks[0].diff, 1);
  assert.equal(eng((yt.systemStrain | 0) + 1)[0].checks[0].diff, 3);
});

test('every skill a station rolls is a real skill', () => {
  const keys = new Set(app.SW.skills.map(s => s.key));
  const v = ship('YT1300');
  for (const st of ['pilot', 'gunner', 'shields', 'engineer', 'crew']) {
    for (const o of Ship.station(st, { v, speed: v.speed, tSil: 3, tSpeed: 3, ss: 2, ht: 2 })) {
      for (const c of o.checks) assert.ok(keys.has(c.skill), `${st}: ${o.name}: ${c.skill}`);
    }
  }
});
