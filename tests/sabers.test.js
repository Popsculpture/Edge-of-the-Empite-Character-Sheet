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
  assert.deepEqual({ ...s.saber }, { hilt: 'minimalist-01', fx: 'steady', size: 'm', beam: 0.133333, len: 0.95, pattern: 0 });
});

test('anything unknown falls back', () => {
  const s = S.normalise({ crystal: 'plaid', crystal2: 7, saber: { hilt: 'vintage-99', fx: 'disco', size: 'xl', beam: 4, pattern: 9 } });
  assert.equal(s.crystal, 'blue');
  assert.equal(s.crystal2, 'white');
  assert.deepEqual({ ...s.saber }, { hilt: 'minimalist-01', fx: 'steady', size: 'm', beam: 0.133333, len: 0.95, pattern: 0 });
});

test('a switch is a labelled button with no On/Off word or off outline', () => {
  const on = S.switchHtml({}, { on: true, label: 'Holograms', attrs: 'data-fx="holo"' });
  assert.match(on, /role="switch" aria-checked="true" aria-label="Holograms"/);
  assert.match(on, /data-fx="holo"/);
  assert.doesNotMatch(on, /saber-state|saber-track/);
  assert.match(S.switchHtml({}, { on: false, label: 'x' }), /aria-checked="false"/);
});

test('the kyber crystal drawing has its outline, faces and all four inks', () => {
  const ctx = vm.createContext({ window: {} });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'kyber.js'), 'utf8'), ctx);
  const K = ctx.window.SW_KYBER;
  assert.equal(K.viewBox, '0 0 20438 20438');
  assert.match(K.outline, /^M\d+,\d+c.*z$/);
  assert.match(K.facets, /^M\d+,\d+l/);
  assert.ok(K.faces.filter(f => f[2] > 0).length >= 10);
  for (const [d, c, o] of K.faces) assert.ok(/^M\d+,\d+l.*z$/.test(d) && /^#(fff|000)$/.test(c) && o >= 0 && o < 1);
  for (const k of ['cracked', 'chipped', 'fissures']) assert.match(K[k], /^M\d+,\d+c[-\d,clMz]+$/, k);
});

test('the crystal carries every effect layer and all four inks', () => {
  const ctx = vm.createContext({ window: {}, module: {} });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'kyber.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'app', 'sabers.js'), 'utf8') + ';window.S = Sabers;', ctx);
  const html = ctx.window.S.paneHtml({ crystal: 'red', crystal2: 'black', saber: { fx: 'unstable' } });
  for (const c of ['kb-glow', 'kb-glow-wide', 'kb-flame', 'kb-arcs', 'kb-flare', 'kb-dim', 'kb-clean', 'kb-cracked', 'kb-chipped', 'kb-fissures', 'kb-drift', 'sb-unstable-noise', 'kb-spread'])
    assert.ok(html.includes(c), c);
});

test('a new pick of colours settles into a different pattern, saved', () => {
  const state = { crystal: 'blue', crystal2: 'white', saber: { pattern: 2 } };
  const btn = { dataset: { sbP: 'red' } };
  // A bare Settings pane: nothing in it to mark.
  const pane = { querySelectorAll: () => [], querySelector: () => null };
  const e = { target: { closest: sel => sel === '[data-sb-p]' ? btn : sel === '[data-set-pane]' ? pane : null } };
  let saved = 0;
  for (let i = 0; i < 20; i++) {
    const before = state.saber.pattern;
    btn.dataset.sbP = i % 2 ? 'blue' : 'red';
    assert.equal(S.onClick(e, state, () => saved++), 'crystal');
    assert.notEqual(state.saber.pattern, before);
    assert.ok(state.saber.pattern >= 0 && state.saber.pattern < 5);
  }
  assert.equal(saved, 20);
});

test('a Krayt dragon pearl core is kept, and only as the core', () => {
  assert.equal(S.normalise({ crystal: 'red', crystal2: 'clear' }).crystal2, 'clear');
  assert.equal(S.normalise({ crystal: 'clear' }).crystal, 'blue');
  assert.match(S.paneHtml({ crystal: 'red', crystal2: 'clear' }), /pearl white, the core/);
  assert.match(S.crystalLine({ crystal: 'red', crystal2: 'clear' }), /core Krayt Dragon Pearl/);
});

test('every crystal has a colour and a name', () => {
  assert.equal(S.CRYSTALS.length, 12);
  for (const [k, colour, hex, name] of S.CRYSTALS) {
    assert.match(hex, /^#[0-9a-f]{6}$/, k);
    assert.ok(colour && name, k);
  }
});

test('the earned crystals and effects stay shut until a Morality roll opens them', () => {
  const s = { crystal: 'bled', crystal2: 'dawn', saber: { fx: 'devour' } };
  assert.deepEqual([S.look(s).p, S.look(s).s, S.look(s).fx], ['blue', 'white', 'steady']);
  assert.equal(S.unlock(s, 50), '');
  assert.equal(S.unlock(s, 30), 'dark');
  assert.equal(S.unlock(s, 12), '', 'only once');
  assert.ok(S.openKeys(s).includes('bled') && !S.openKeys(s).includes('dawn'));
  assert.ok(S.openFx(s).some(e => e[0] === 'devour') && !S.openFx(s).some(e => e[0] === 'radiance'));
  assert.equal(S.unlock(s, 70), 'light', 'a redeemed character keeps both');
  const kept = S.normalise({ crystal: 'bled', crystal2: 'dawn', saber: { fx: 'radiance' }, saberUnlocks: s.saberUnlocks });
  assert.deepEqual([kept.crystal, kept.crystal2, kept.saber.fx], ['bled', 'dawn', 'radiance']);
});

test('the Morality track has hilts of its own and never offers the special one', () => {
  assert.ok(S.HILTS.some(h => h.id === 'special-01'));
  assert.ok(!S.TRACK_HILTS.some(h => h.id === 'special-01'));
  // Unpicked ends follow the character's hilt, unless it is the special one.
  assert.equal(S.trackLook({ saber: { hilt: 'classic-02' } }).light, 'classic-02');
  assert.equal(S.trackLook({ saber: { hilt: 'special-01' } }).dark, 'minimalist-01');
  const t = S.trackLook({ saber: { hilt: 'classic-02' }, moralSaber: { light: 'vintage-03', dark: 'special-01', style: 'nonsense' } });
  assert.deepEqual([t.style, t.light, t.dark, t.one], ['clash', 'vintage-03', 'classic-02', 'classic-02']);
});

test('one saber bleeds below 50, purifies above it, and starts as the crystal', () => {
  const at = (score, crystal) => { const b = S.bleed({ crystal }, score); return [b.side, b.reach, b.key]; };
  assert.deepEqual(at(50, 'green'), ['pure', 0, 'green']);
  assert.deepEqual(at(30, 'green'), ['bleed', 0.4, 'green']);
  assert.deepEqual(at(70, 'purple'), ['pure', 0.4, 'purple']);
  // Every crystal keeps its own colour, red and white included.
  assert.deepEqual(at(0, 'red'), ['bleed', 1, 'red']);
  assert.deepEqual(at(100, 'white'), ['pure', 1, 'white']);
  assert.match(S.trackHtml({ crystal: 'red', moralSaber: { style: 'one' } }, 20), /fd-bled/);
  assert.doesNotMatch(S.trackHtml({ crystal: 'red', moralSaber: { style: 'one' } }, 80), /fd-bled/);
});
