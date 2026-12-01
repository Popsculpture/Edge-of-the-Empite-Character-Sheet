'use strict';
// The offline worker (sw.js): a versioned file is kept for good, except one
// older than the page that names it, which a release in progress can leave
// behind (the file server ignores ?v=).

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ORIGIN = 'https://site.test/';
const OLD = 'Tue, 01 Dec 2026 00:00:00 GMT', NEW = 'Tue, 01 Dec 2026 01:00:00 GMT';

function res(body, modified, type) {
  return {
    ok: true, type: 'basic', body,
    headers: { get: k => (k.toLowerCase() === 'last-modified' ? modified : k.toLowerCase() === 'content-type' ? (type || 'text/javascript') : null) },
    clone() { return res(body, modified, type); },
    text: async () => body,
  };
}
// A worker with a pretend cache and a pretend network.
function worker(network) {
  const store = new Map(), on = {};
  const cache = { match: async k => store.get(typeof k === 'string' ? k : k.url) || undefined, put: async (k, v) => { store.set(typeof k === 'string' ? k : k.url, v); },
    keys: async () => [...store.keys()].map(url => ({ url })), delete: async k => store.delete(k.url) };
  const fetched = [];
  const ctx = vm.createContext({
    self: { registration: { scope: ORIGIN }, location: { origin: 'https://site.test' }, addEventListener: (t, f) => { on[t] = f; }, skipWaiting() {}, clients: { claim() {} } },
    caches: { open: async () => cache, keys: async () => [] },
    fetch: async r => { const url = typeof r === 'string' ? r : r.url; fetched.push(url); return network(url); },
    Request: function (url) { this.url = url; }, URL, Promise, setTimeout, Date, Set,
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8'), ctx);
  const get = url => new Promise((resolve, reject) => {
    const waits = [];
    on.fetch({ request: { url, method: 'GET', mode: 'no-cors' }, respondWith: p => Promise.resolve(p).then(resolve, reject), waitUntil: p => waits.push(p) });
  }).then(async r => { await new Promise(t => setTimeout(t, 0)); return r; });
  return { store, fetched, get };
}

test('a kept versioned file is served without asking the network', async () => {
  const w = worker(() => { throw new Error('offline'); });
  w.store.set(ORIGIN, res('<page>', NEW, 'text/html'));
  w.store.set(ORIGIN + 'app/x.js?v=2', res('new x', NEW));
  assert.equal((await w.get(ORIGIN + 'app/x.js?v=2')).body, 'new x');
  assert.deepEqual(w.fetched, []);
});

test('one older than its page is fetched again, and replaced once fresh', async () => {
  let fresh = false;
  const w = worker(() => res(fresh ? 'new x' : 'old x', fresh ? NEW : OLD));
  w.store.set(ORIGIN, res('<page>', NEW, 'text/html'));
  w.store.set(ORIGIN + 'app/x.js?v=2', res('old x', OLD));       // spoiled during the release
  assert.equal((await w.get(ORIGIN + 'app/x.js?v=2')).body, 'old x', 'the server still has the old one');
  assert.equal(w.store.get(ORIGIN + 'app/x.js?v=2').body, 'old x');
  fresh = true;
  assert.equal((await w.get(ORIGIN + 'app/x.js?v=2')).body, 'new x');
  assert.equal(w.store.get(ORIGIN + 'app/x.js?v=2').body, 'new x', 'kept now');
  w.fetched.length = 0;
  assert.equal((await w.get(ORIGIN + 'app/x.js?v=2')).body, 'new x');
  assert.deepEqual(w.fetched, [], 'and no longer asked for');
});

test('a stale file met for the first time is shown but not kept', async () => {
  const w = worker(() => res('old y', OLD));
  w.store.set(ORIGIN, res('<page>', NEW, 'text/html'));
  assert.equal((await w.get(ORIGIN + 'app/y.js?v=2')).body, 'old y');
  assert.equal(w.store.has(ORIGIN + 'app/y.js?v=2'), false);
});

test('offline, a spoiled copy is still better than nothing', async () => {
  const w = worker(() => { throw new Error('offline'); });
  w.store.set(ORIGIN, res('<page>', NEW, 'text/html'));
  w.store.set(ORIGIN + 'app/x.js?v=2', res('old x', OLD));
  assert.equal((await w.get(ORIGIN + 'app/x.js?v=2')).body, 'old x');
});
