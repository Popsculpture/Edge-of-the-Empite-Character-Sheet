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

// House style: no en or em dashes anywhere the app shows or stores text. The
// characters are built here so this file does not contain them either.
test('no en or em dashes in the app, its data or its styles', () => {
  const bad = new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']|&[mn]dash;|' + '\\u201[34]', 'i');
  const root = path.join(__dirname, '..');
  const files = ['index.html'];
  for (const dir of ['app', 'data', 'css']) {
    for (const f of fs.readdirSync(path.join(root, dir))) if (/\.(js|json|css)$/.test(f)) files.push(dir + '/' + f);
  }
  const off = [];
  for (const f of files) {
    fs.readFileSync(path.join(root, f), 'utf8').split('\n').forEach((line, i) => { if (bad.test(line)) off.push(`${f}:${i + 1}`); });
  }
  assert.deepEqual(off, []);
});
