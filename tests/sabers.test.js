'use strict';
// The lightsaber switches (app/sabers.js): a character's crystal, hilt and
// blade effect, set right on load, and the interface colour a crystal gives.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// sabers.js with the hilt data loaded, as the page has it.
function load() {
  const ctx = vm.createContext({ window: {}, module: { exports: null } });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'hilts.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'app', 'sabers.js'), 'utf8'), ctx);
  return ctx.module.exports;
}
const S = load();

test('every hilt has a picture, a blade start and a unique id', () => {
  const ids = new Set();
  for (const h of S.HILTS) {
    assert.ok(!ids.has(h.id), h.id); ids.add(h.id);
    assert.match(h.id, /^(minimalist|exotic|classic|vintage|special)-\d\d$/);
    assert.ok(h.svg || h.src, h.id + ' has no picture');
    assert.ok(h.ax > 0 && h.ax <= 1 && h.ay > 0 && h.ay < 1, h.id + ' blade start');
    assert.ok(h.w > 0 && h.h > 0, h.id + ' size');
  }
  assert.equal(S.HILTS.length, 37);
  // Numbered with no gaps in each group.
  for (const g of ['minimalist', 'exotic', 'classic', 'vintage']) {
    const nums = S.HILTS.filter(h => h.id.startsWith(g)).map(h => +h.id.slice(-2));
    assert.deepEqual(nums, nums.map((_, i) => i + 1), g);
  }
});

test('an old character keeps its crystal and gets the rest set', () => {
  const s = S.normalise({ crystal: 'green' });
  assert.equal(s.crystal, 'green');
  assert.equal(s.crystal2, 'white');
  assert.deepEqual({ ...s.saber }, { hilt: 'minimalist-01', fx: 'steady', size: 'm', beam: 0.133333 });
});

test('anything unknown falls back', () => {
  const s = S.normalise({ crystal: 'plaid', crystal2: 7, saber: { hilt: 'vintage-99', fx: 'disco', size: 'xl', beam: 4 } });
  assert.equal(s.crystal, '');
  assert.equal(s.crystal2, 'white');
  assert.deepEqual({ ...s.saber }, { hilt: 'minimalist-01', fx: 'steady', size: 'm', beam: 0.133333 });
});

test('a switch is a labelled button with no On/Off word or off outline', () => {
  const on = S.switchHtml({}, { on: true, label: 'Holograms', attrs: 'data-fx="holo"' });
  assert.match(on, /role="switch" aria-checked="true" aria-label="Holograms"/);
  assert.match(on, /data-fx="holo"/);
  assert.doesNotMatch(on, /saber-state|saber-track/);
  assert.match(S.switchHtml({}, { on: false, label: 'x' }), /aria-checked="false"/);
});

test('every crystal has a colour and a name, and every pair is real', () => {
  assert.equal(S.CRYSTALS.length, 12);
  for (const [k, colour, hex, name] of S.CRYSTALS) {
    assert.match(hex, /^#[0-9a-f]{6}$/, k);
    assert.ok(colour && name, k);
  }
  for (const [, p, s] of S.PAIRS) assert.ok(S.KEYS.includes(p) && S.KEYS.includes(s));
});
