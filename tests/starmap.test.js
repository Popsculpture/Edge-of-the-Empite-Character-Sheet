'use strict';
// The galaxy map: its worlds, routes and borders (data/planets.js,
// planet-files.js, planet-looks.js, hyperlanes.js), the arithmetic of the
// map itself (app/starmap.js), and the planet painter (app/planetart.js).
const test = require('node:test');
const assert = require('node:assert/strict');

global.window = global;
global.SW = {};
['planets', 'planet-files', 'planet-looks', 'hyperlanes'].forEach(f => require(`../data/${f}.js`));
const StarMap = require('../app/starmap.js');
const Art = require('../app/planetart.js');
const { planets, planetFiles, planetLooks, hyperlanes, mapRegions } = global.SW;

// ── The charts ──
test('every world is placed, typed and described, once', () => {
  const seen = new Set();
  assert.ok(planets.length >= 250, `${planets.length} worlds`);
  planets.forEach(p => {
    assert.ok(!seen.has(p.name.toLowerCase()), `${p.name} is there once`);
    seen.add(p.name.toLowerCase());
    assert.match(p.grid, /^[A-U]-([1-9]|1\d|2[01])$/, p.name);
    assert.ok([1, 2, 3].includes(p.tier), `${p.name} has a tier`);
    assert.ok(Art.TYPES[p.type], `${p.name} is a kind of world the painter knows`);
    const [c, r] = p.grid.split('-'), cx = StarMap.COLS.indexOf(c) * 10 + 5, cy = r * 10 - 5;
    // The first 32 were always set a little loosely in their squares.
    const off = Math.max(Math.abs(p.at[0] - cx), Math.abs(p.at[1] - cy));
    assert.ok(off <= (planets.indexOf(p) < 32 ? 8 : 5), `${p.name} is in square ${p.grid}`);
    const f = planetFiles[p.name];
    assert.ok(f && f.terrain && f.held && f.known, `${p.name} has a datafile`);
  });
  Object.keys(planetFiles).concat(Object.keys(planetLooks)).forEach(n => assert.ok(seen.has(n.toLowerCase()), `${n} is on the map`));
});

test('the worlds players already have notes beside have not moved', () => {
  // Where the map drew them before it was rebuilt: by square and name.
  const hash = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return h >>> 0; };
  planets.slice(0, 32).forEach(p => {
    const [c, r] = p.grid.split('-'), h = hash(p.name.toLowerCase());
    assert.deepEqual(p.at, [(c.charCodeAt(0) - 65) * 10 + 5 + (h % 7) - 3, (r - 1) * 10 + 5 + ((h >> 3) % 7) - 3], p.name);
  });
  assert.equal(planets[31].name, 'Ilum');
});

test('no two worlds sit on top of each other', () => {
  planets.forEach((p, i) => planets.slice(i + 1).forEach(q => {
    assert.ok(Math.hypot(p.at[0] - q.at[0], p.at[1] - q.at[1]) >= 1.4, `${p.name} and ${q.name}`);
  }));
});

test('every route stops only at worlds on the map, five of them great ones', () => {
  const names = new Set(planets.map(p => p.name)), ids = new Set();
  hyperlanes.forEach(l => {
    assert.ok(!ids.has(l.id), l.id);
    ids.add(l.id);
    assert.ok(l.name && /^#[0-9a-f]{6}$/i.test(l.color) && l.stops.length >= 2, l.id);
    l.stops.forEach((s, i) => { assert.ok(names.has(s), `${l.name}: ${s}`); assert.notEqual(s, l.stops[i + 1], `${l.name}: ${s} twice running`); });
  });
  assert.deepEqual(hyperlanes.filter(l => l.major).map(l => l.id).length, 5);
});

test('the borders agree with the datafiles', () => {
  // Wild Space has no border of its own; these two lie across one.
  const odd = new Set(['Jedha', 'Malachor']);
  planets.forEach(p => {
    if (p.region === 'Wild Space' || odd.has(p.name)) return;
    assert.equal(StarMap.regionAt(p.at[0], p.at[1]), p.region, p.name);
  });
  assert.equal(StarMap.regionAt(mapRegions.center[0], mapRegions.center[1]), 'Deep Core');
  assert.equal(StarMap.regionAt(20, 100), 'Unknown Regions');
});

// ── The view ──
const W = 800, H = 600;
test('a spot on the screen and on the map are the same spot', () => {
  const v = StarMap.fitView({ x: 90, y: 120, z: 6 }, W, H);
  const s = StarMap.toScreen(v, W, H, 101, 117), m = StarMap.toMap(v, W, H, s[0], s[1]);
  assert.ok(Math.abs(m[0] - 101) < 1e-6 && Math.abs(m[1] - 117) < 1e-6);
});

test('zooming keeps the spot under the pointer where it is', () => {
  let v = StarMap.fitView({ x: 105, y: 105, z: 3 }, W, H);
  const was = StarMap.toMap(v, W, H, 500, 220);
  for (let i = 0; i < 5; i++) v = StarMap.zoomAt(v, v.z * 1.4, 500, 220, W, H);
  const now = StarMap.toMap(v, W, H, 500, 220);
  assert.ok(Math.abs(now[0] - was[0]) < 1e-6 && Math.abs(now[1] - was[1]) < 1e-6);
});

test('the view never leaves the map, or passes the closest and farthest zoom', () => {
  assert.equal(StarMap.fitView({ x: 105, y: 105, z: 500 }, W, H).z, StarMap.MAX_ZOOM);
  assert.equal(StarMap.fitView({ x: 105, y: 105, z: 0.1 }, W, H).z, 1);
  assert.ok(StarMap.MAX_ZOOM >= 20);
  const v = StarMap.fitView({ x: -900, y: 900, z: 8 }, W, H), k = StarMap.perUnit(v.z, W, H);
  assert.ok(v.x >= 0 && v.y <= StarMap.SIZE, 'the middle of the window is on the map');
  assert.ok((v.x - 0) * k >= W / 2 - 80, 'and the edge is not dragged far into it');
});

test('squares are named by column and row', () => {
  assert.equal(StarMap.gridOf(0, 0), 'A-1');
  assert.equal(StarMap.gridOf(112, 88), 'L-9');
  assert.equal(StarMap.gridOf(210, 210), 'U-21');
});

test('the Hyperspace view bends the map, and a pin put on it shows where it was put', () => {
  for (let x = 4; x < 208; x += 3) {
    for (let y = 4; y < 208; y += 3) {
      const t = StarMap.unwarp(x, y, 1), q = StarMap.warp(t[0], t[1], 1);
      assert.ok(Math.hypot(q[0] - x, q[1] - y) < 0.8, `${x}, ${y}`);
    }
  }
  assert.deepEqual(StarMap.warp(112, 88, 1).map(Math.round), SW.transitStops.Coruscant.map(Math.round), 'a stop is drawn at its stop');
  assert.deepEqual([...StarMap.warp(60, 70, 0)], [60, 70], 'the other styles are not bent');
});

test('lesser worlds come up as the map is zoomed in', () => {
  const [a, b, c] = [1, 2, 3].map(tier => ({ tier }));
  assert.equal(StarMap.worldShow(a, 1, 'sat'), 1);
  assert.equal(StarMap.worldShow(b, 1, 'sat'), 0);
  assert.equal(StarMap.worldShow(b, 2, 'sat'), 1);
  assert.equal(StarMap.worldShow(c, 2, 'sat'), 0);
  assert.equal(StarMap.worldShow(c, 4, 'sat'), 1);
  assert.equal(StarMap.worldShow(c, 1, 'transit', true), 1, 'a stop on a route always shows');
  assert.equal(StarMap.worldShow({ tier: 3, visited: true }, 1, 'sat'), 1, 'so does a world you have been to');
  assert.equal(StarMap.worldShow({ custom: true }, 1, 'sat'), 1, 'and a place of your own');
});

test('names never lie over each other', () => {
  const items = Array.from({ length: 60 }, (_, i) => { const x = 40 + (i * 37) % 300, y = 30 + (i * 53) % 200; return { w: 70, h: 14, at: [[x + 8, y - 7], [x - 78, y - 7], [x - 35, y + 8], [x - 35, y - 22]] }; });
  const n = StarMap.fitNames(items, [[0, 0, 400, 20]], 400, 300), put = items.filter(i => i.box).map(i => i.box);
  assert.equal(put.length, n);
  assert.ok(n > 10 && n < 60);
  put.forEach((a, i) => { assert.ok(a[1] >= 20, 'nor over what was there already'); put.slice(i + 1).forEach(b => assert.ok(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1])); });
});

test('a tap takes what is nearest, and a pin before the world under it', () => {
  const hits = [{ type: 'world', id: 'Hoth', x: 100, y: 100, r: 3 }, { type: 'log', id: 'l1', x: 104, y: 100, r: 3 }, { type: 'world', id: 'Bespin', x: 140, y: 100, r: 3 }];
  assert.equal(StarMap.nearest(hits, 102, 100, 12).id, 'l1');
  assert.equal(StarMap.nearest(hits, 141, 103, 12).id, 'Bespin');
  assert.equal(StarMap.nearest(hits, 400, 400, 12), null);
});

test('the search finds worlds, points, star logs and routes', () => {
  const scene = { places: planets.map(p => ({ ...p, x: p.at[0], y: p.at[1] })), points: [{ id: 'p1', title: 'Hidden hangar', x: 5, y: 5 }], logs: [{ id: 'l1', title: 'Spice stash', x: 9, y: 9 }] };
  const first = q => { const r = StarMap.search(q, scene)[0]; return r && [r.type, r.id]; };
  assert.deepEqual(first('corus'), ['world', 'Coruscant']);
  assert.deepEqual(first('HOTH'), ['world', 'Hoth']);
  assert.deepEqual(first('hangar'), ['point', 'p1']);
  assert.deepEqual(first('spice st'), ['log', 'l1']);
  assert.deepEqual(first('hydian'), ['lane', 'hydian']);
  assert.deepEqual(StarMap.search('  ', scene), []);
  assert.equal(StarMap.search('qqqq', scene).length, 0);
  assert.ok(StarMap.search('a', scene).length <= 8);
});

test('three styles, and a chart of its own for each of the three games', () => {
  assert.deepEqual(StarMap.STYLES.map(s => s[0]), ['sat', 'chart', 'transit']);
  assert.deepEqual(StarMap.SKIN_LOOK, { eote: 'navicom', aor: 'survey', fad: 'gilded' });
  Object.values(StarMap.SKIN_LOOK).concat('print').forEach(k => assert.ok(StarMap.LOOKS[k], k));
});

// ── The planets ──
test('every world has a picture, and it is always the same one', () => {
  planets.forEach(p => { const lk = Art.look(p); assert.ok(lk && lk.seed != null && (lk.shape || lk.land || lk.bands), p.name); });
  const p = planets.find(q => q.name === 'Hoth'), a = Art.surface(Art.look(p), 64), b = Art.surface(Art.look(p), 64);
  assert.deepEqual(a.color, b.color);
  assert.notDeepEqual(a.color, Art.surface(Art.look(planets.find(q => q.name === 'Mustafar')), 64).color);
});

test('a picture is a lit ball on nothing', () => {
  const d = 48, out = new Uint8ClampedArray(d * d * 4), at = (x, y) => [...out.slice((y * d + x) * 4, (y * d + x) * 4 + 4)];
  Art.paint(Art.surface(Art.look(planets.find(q => q.name === 'Hoth')), 64), d, 0, out);
  assert.equal(at(0, 0)[3], 0, 'the corner is empty');
  assert.equal(at(24, 24)[3], 255, 'the middle is not');
  const sum = p => p[0] + p[1] + p[2];
  assert.ok(sum(at(15, 17)) > sum(at(38, 36)) * 2, 'and the light comes from one side');
});

test('the quick first picture is smoothed, not made up', () => {
  const S = Art.surface(Art.look(planets.find(q => q.name === 'Naboo')), 64), T = Art.soften(S, 256), mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  assert.equal(T.w, 256);
  assert.equal(T.color.length, 256 * 128 * 4);
  assert.ok(Math.abs(mean(S.color) - mean(T.color)) < 3);
});
