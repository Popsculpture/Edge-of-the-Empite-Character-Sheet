'use strict';
// Every script the page loads must at least parse: some (wizard.js) need a
// browser to run, so no other test would notice a typo in them.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('every app and data script parses', () => {
  for (const dir of ['app', 'data']) {
    const at = path.join(__dirname, '..', dir);
    for (const f of fs.readdirSync(at).filter(n => n.endsWith('.js'))) {
      assert.doesNotThrow(() => new vm.Script(fs.readFileSync(path.join(at, f), 'utf8'), { filename: f }), f);
    }
  }
});
