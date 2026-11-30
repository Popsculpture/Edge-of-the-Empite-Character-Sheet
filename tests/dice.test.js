'use strict';
// The dice tray (app/dice.js): pressing ROLL must show a result.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Just enough of a page for the tray: the elements it fills, and its listeners.
function loadTray() {
  const els = {}, on = {};
  const el = id => els[id] || (els[id] = { id, innerHTML: '', textContent: '', style: { setProperty() {} },
    offsetWidth: 0, querySelector: () => null, classList: { add() {}, remove() {}, toggle() {}, contains: () => false } });
  const document = {
    readyState: 'complete', documentElement: el('html'),
    addEventListener: (type, fn) => { on[type] = fn; },
    // The console already exists, so init() only wires the clicks.
    getElementById: el,
  };
  const ctx = vm.createContext({ document, setTimeout: () => 0, clearTimeout() {} });
  const src = fs.readFileSync(path.join(__dirname, '..', 'app', 'dice.js'), 'utf8');
  const Dice = vm.runInContext(src + '\n;Dice', ctx);
  const press = data => on.click({ target: { closest: sel => (sel.startsWith('[data-dc]') ? { dataset: data } : null) } });
  return { Dice, els, press };
}

test('pressing ROLL shows a result for the pool', () => {
  const { Dice, els, press } = loadTray();
  Dice.setPoolFromUpgrade('Initiative (Cool)', 2, 1, 0, 'init', 'Cool');
  press({ dc: 'roll' });
  assert.match(els['dc-results'].innerHTML, /dc-verdict/);
  assert.match(els['dc-results'].innerHTML, /data-dc-apply="init"/);
});

test('a roll made without the tray still counts its results', () => {
  const { Dice } = loadTray();
  const r = Dice.quickRoll(2, 1);
  assert.deepEqual(Object.keys(r).sort(), ['a', 's', 'tr']);
});
