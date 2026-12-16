'use strict';
// Dice and symbol colors: one table in style.css, matching the owner's two
// reference sheets (dark and white, locked 15 Dec 2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const css = read('css/style.css');
const at = css.indexOf('Dice and symbol colors ─');
const table = css.slice(at, css.indexOf('.es-inline {', at));
const [dark, light] = table.split('}').slice(0, 2);
const val = (block, name) => (block.match(new RegExp(`--${name}:\\s*'?([^;']+)'?;`)) || [])[1];
const BLACK = '#15171A';

test('the dark sheet', () => {
  const want = {
    'd-boost': '#00FFFF', 'd-ability': '#2FA84F', 'd-proficiency': '#FFFF00',
    'd-setback': BLACK, 'd-setback-rim': '#292B2E', 'd-dash': '#FF0000',
    'd-difficulty': '#800080', 'd-challenge': '#FF0000', 'd-force': '#FFFFFF',
    'd-success': '#EDE3CF', 'd-advantage': '#4FA3F2', 'd-triumph': '#B8860B',
    'd-failure': '#FF0000', 'd-threat': '#C4500C', 'd-despair': '#9B1B30', 'd-dark': BLACK,
    'd-force-rim': 'transparent',
  };
  for (const [k, v] of Object.entries(want)) assert.equal(val(dark, k), v, k);
});

test('the white sheet changes only its five symbols', () => {
  const want = {
    'd-boost-rim': BLACK, 'd-proficiency-rim': BLACK, 'd-success': BLACK,
    'd-force-rim': BLACK,
  };
  for (const [k, v] of Object.entries(want)) assert.equal(val(light, k), v, k);
  for (const k of ['boost', 'ability', 'proficiency', 'setback', 'difficulty', 'challenge', 'advantage', 'triumph', 'failure', 'threat', 'despair', 'dark'])
    assert.equal(val(light, 'd-' + k), undefined, k);
});

test('each kind has its key from the font', () => {
  const keys = { boost: 'b', ability: 'd', proficiency: 'c', setback: 'b', difficulty: 'd', challenge: 'c',
    success: 's', advantage: 'a', triumph: 'x', failure: 'f', threat: 't', despair: 'y', dark: 'z',
    force: 'c', light: 'z' };
  for (const [k, g] of Object.entries(keys)) assert.match(table, new RegExp(`\\.k-${k}\\s*\\{ --g: '${g}';`), k);
});

test('no symbol carries a color or a letter of its own', () => {
  for (const f of fs.readdirSync(path.join(__dirname, '..', 'app')).filter(f => f.endsWith('.js')))
    assert.doesNotMatch(read('app/' + f), /class="es[ "][^>]*style="color/, f);
});
