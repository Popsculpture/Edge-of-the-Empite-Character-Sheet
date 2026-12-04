'use strict';
// The GM's drawing pages (app/drawing.js): how lines are kept, the limits,
// undo, and that the desk keeps them (app/gm.js).

const test = require('node:test');
const assert = require('node:assert/strict');

global.Sheet = { companionStats: r => r.stats, cleanCompStats: x => x };
global.Engine = { getGear: () => null };
global.SW = { criticalInjuries: [], adversaries: [] };
const store = new Map();
Object.defineProperty(global, 'localStorage', { configurable: true, value: {
  getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) } });
const Drawing = require('../app/drawing.js');
global.Drawing = Drawing;
const GM = require('../app/gm.js');

test('a line keeps whole numbers inside the page, a known pen and one of two widths', () => {
  const s = Drawing.tidyStroke({ c: 'red', w: 10, p: [-5, 10.4, 2000, 700, 'x', 3, 50, 60] });
  assert.equal(s.c, 'red');
  assert.equal(s.w, Drawing.WIDTHS.thick);
  assert.deepEqual(s.p, [0, 10, Drawing.W, Drawing.H, 50, 60]);
  assert.equal(Drawing.tidyStroke({ c: 'mauve', w: 1, p: [1, 1] }).c, 'ink');
  assert.equal(Drawing.tidyStroke({ c: 'mauve', w: 1, p: [1, 1] }).w, Drawing.WIDTHS.thin);
  const e = Drawing.tidyStroke({ c: 'erase', w: 3, p: [1, 1] });
  assert.equal(e.w, Drawing.ERASER);
  assert.equal(Drawing.tidyStroke({ c: 'ink', p: [] }), null);
  assert.equal(Drawing.tidyStroke({ c: 'ink', p: 'nope' }), null);
});

test('pages: names, a limit on how many, and no two with one id', () => {
  const pages = [];
  const a = Drawing.newPage(pages), b = Drawing.newPage(pages, 'Docking bay');
  assert.equal(a.name, 'Page 1');
  assert.equal(b.name, 'Docking bay');
  assert.equal(Drawing.newPage(pages).name, 'Page 3');
  while (Drawing.newPage(pages));
  assert.equal(pages.length, Drawing.LIMITS.pages);
  const t = Drawing.tidy([{ id: 'x', name: 'A'.repeat(99), strokes: [] }, { id: 'x', name: 'again' }, { name: 'no id' }, null]);
  assert.equal(t.length, 1);
  assert.equal(t[0].name.length, Drawing.LIMITS.name);
});

test('a slow hand is thinned out, keeping where the line ends', () => {
  assert.deepEqual(Drawing.simplify([0, 0, 1, 0, 1, 1, 5, 5, 5, 6], 2), [0, 0, 5, 5, 5, 6]);
  assert.deepEqual(Drawing.simplify([3, 3], 2), [3, 3]);
  assert.deepEqual(Drawing.simplify([3, 3, 3, 3], 2), [3, 3]);
});

test('the desk has room for so many points; past it lines are refused', () => {
  const pages = [], pg = Drawing.newPage(pages), big = [];
  for (let i = 0; i < Drawing.LIMITS.points; i++) big.push(i % 1000, i % 600);
  let said = 'ok', n = 0;
  while (said === 'ok' && n < 100) { said = Drawing.addStroke(pages, pg, { c: 'ink', w: 4, p: big }); n++; }
  assert.equal(said, 'full');
  assert.equal(Drawing.count(pages), Drawing.LIMITS.total);
  // A copy over the limit (from an old file, say) loses its later lines.
  const over = JSON.parse(JSON.stringify(pages));
  over[0].strokes.push({ c: 'ink', w: 4, p: [1, 1, 2, 2] });
  assert.equal(Drawing.count(Drawing.tidy(over)), Drawing.LIMITS.total);
});

test('a page holds so many lines', () => {
  const pages = [], pg = Drawing.newPage(pages);
  for (let i = 0; i < Drawing.LIMITS.strokes; i++) assert.equal(Drawing.addStroke(pages, pg, { c: 'ink', w: 4, p: [i % 1000, 1] }), 'ok');
  assert.equal(Drawing.addStroke(pages, pg, { c: 'ink', w: 4, p: [1, 1] }), 'page');
});

test('undo takes the last line off, and brings a cleared page back beneath newer lines', () => {
  const pages = [], pg = Drawing.newPage(pages);
  Drawing.addStroke(pages, pg, { c: 'ink', w: 4, p: [1, 1] });
  Drawing.addStroke(pages, pg, { c: 'red', w: 4, p: [2, 2] });
  assert.ok(Drawing.undoStep(pg, { kind: 'add' }));
  assert.deepEqual(pg.strokes.map(s => s.c), ['ink']);
  const cleared = pg.strokes;
  pg.strokes = [];
  Drawing.addStroke(pages, pg, { c: 'blue', w: 4, p: [3, 3] });
  assert.ok(Drawing.undoStep(pg, { kind: 'clear', strokes: cleared }));
  assert.deepEqual(pg.strokes.map(s => s.c), ['ink', 'blue']);
  assert.equal(Drawing.undoStep(pg, null), false);
});

test('the desk keeps its drawing pages, tidied, and a file says how many it holds', () => {
  const d = GM.tidy({ drawings: [{ id: 'p1', name: 'Map', strokes: [{ c: 'gold', w: 11, p: [10, 10, 20, 20] }, { c: 'ink', p: [] }] }] });
  assert.equal(d.drawings.length, 1);
  assert.deepEqual(d.drawings[0].strokes, [{ c: 'gold', w: 11, p: [10, 10, 20, 20] }]);
  assert.deepEqual(GM.tidy({}).drawings, []);
  const info = GM.readFile({ kind: 'swrpg-gm-campaign', desk: { drawings: d.drawings }, library: {} });
  assert.equal(info.counts.drawings, 1);
});
