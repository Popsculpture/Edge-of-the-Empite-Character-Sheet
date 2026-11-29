'use strict';
// Loads the rules engine and its data the way index.html does, but inside a
// Node vm context, so the tests exercise the exact files the browser runs.
// No dependencies: run with `node --test tests/`.

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

// The data scripts, in the order index.html loads them (query strings dropped).
function dataScripts() {
  const html = read('index.html');
  const out = [];
  const re = /<script src="(data\/[^"?]+)/g;
  let m;
  while ((m = re.exec(html))) out.push(m[1]);
  if (!out.length) throw new Error('No data scripts found in index.html');
  return out;
}

// Pull defaultState() out of wizard.js so tests start from the same blank
// character the app does. wizard.js as a whole needs a DOM; this one function
// does not.
function extractDefaultState() {
  const src = read('app/wizard.js');
  const start = src.indexOf('function defaultState()');
  if (start < 0) throw new Error('defaultState() not found in app/wizard.js');
  let depth = 0;
  let end = -1;
  for (let i = src.indexOf('{', start); i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}' && --depth === 0) { end = i + 1; break; }
  }
  if (end < 0) throw new Error('Could not find the end of defaultState()');
  return src.slice(start, end);
}

function loadApp() {
  const ctx = { console };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const rel of [...dataScripts(), 'app/engine.js']) {
    vm.runInContext(read(rel), ctx, { filename: rel });
  }
  vm.runInContext(
    'let __id = 0; function genId() { return "test-" + (++__id); }\n' + extractDefaultState(),
    ctx, { filename: 'defaultState (from app/wizard.js)' });
  const Engine = vm.runInContext('Engine', ctx);
  const SW = ctx.SW;
  // Round-trip through JSON so the state is a plain object of this realm
  // (deepStrictEqual compares prototypes, and vm objects have foreign ones).
  const defaultState = () => JSON.parse(JSON.stringify(vm.runInContext('defaultState()', ctx)));
  return { Engine, SW, defaultState };
}

// Plain-object copy of an engine result, for deepStrictEqual across realms.
function plain(v) {
  return JSON.parse(JSON.stringify(v));
}

// A blank character with species, career and specialization chosen and the
// characteristics seeded from the species, as the wizard does on that step.
function makeCharacter(app, opts = {}) {
  const { Engine, SW, defaultState } = app;
  const s = defaultState();
  s.game = opts.game || 'eote';
  s.speciesKey = opts.speciesKey || 'human';
  const careerName = opts.career || 'Ace';
  const career = SW.careers.find(c => c.name === careerName);
  if (!career) throw new Error('No such career: ' + careerName);
  s.careerKey = career.key;
  s.specKey = opts.specKey || 'pilot';
  const sp = Engine.getSpecies(s.speciesKey);
  if (!sp) throw new Error('No such species: ' + s.speciesKey);
  s.characteristics = {};
  for (const stat of Engine.CHAR_STATS) s.characteristics[stat] = sp[stat];
  return s;
}

module.exports = { loadApp, plain, makeCharacter };
