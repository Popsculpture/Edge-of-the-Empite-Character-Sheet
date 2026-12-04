'use strict';
// Storefronts (app/shops.js): the ready-made vendors, the randomiser, what
// a saved shop keeps, its prices, and opening shops to the players through
// the table's shared state (app/cloud.js putShops), under the pretend
// cloud's copy of the rules.
const test = require('node:test');
const assert = require('node:assert/strict');

global.window = global;
global.SW = {};
['weapons', 'armor', 'gear', 'vehicles'].forEach(f => require(`../data/${f}.js`));
global.Shops = require('../app/shops.js');
const Shops = global.Shops;
global.Sync = require('../app/sync.js');
const Cloud = require('../app/cloud.js');
const { FakeCloud } = require('./fake-cloud.js');

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const tick = async (n = 3) => { for (let i = 0; i < n; i++) await new Promise(r => setTimeout(r, 0)); };

test('at least ten ready-made shops, each with a full shelf of its kind', () => {
  assert.ok(Shops.VENDORS.length >= 10);
  assert.equal(new Set(Shops.VENDORS.map(v => v.name)).size, Shops.VENDORS.length, 'every name is different');
  for (const k of ['legal', 'shady', 'illegal']) assert.ok(Shops.VENDORS.some(v => v.kind === k), `a ${k} shop`);
  for (const v of Shops.VENDORS) {
    const s = Shops.fromVendor(v.key, 'id-' + v.key);
    assert.equal(s.items.length, v.size, `${v.key} fills its shelf`);
    assert.equal(s.from, v.key);
    const items = s.items.map(x => Shops.itemOf(x.cat, x.key));
    assert.ok(items.every(Boolean), `${v.key}: everything is in the catalogue`);
    if (v.kind === 'legal') assert.ok(items.every(it => !it.restricted), `${v.key} sells nothing restricted`);
  }
  const back = Shops.fromVendor('backroom', 'b');
  assert.ok(back.items.filter(x => x.cat === 'weapon').every(x => Shops.itemOf('weapon', x.key).restricted), 'the black market sells what the law forbids');
  assert.equal(Shops.fromVendor('nope', 'x'), null);
});

test('a rolled shop is of the kind asked for, priced for it, and the same roll gives the same shop', () => {
  for (const kind of ['legal', 'shady', 'illegal']) {
    for (let i = 0; i < 10; i++) {
      const s = Shops.roll({ id: 'r', kind }, seeded(i * 7 + 1));
      assert.equal(s.kind, kind);
      assert.ok(s.items.length >= 8, `${kind} roll ${i} has stock`);
      assert.ok(s.name && s.blurb);
      const [lo, hi] = { legal: [-10, 15], shady: [-25, 25], illegal: [20, 100] }[kind];
      assert.ok(s.adjust >= lo && s.adjust <= hi && s.adjust % 5 === 0, `${kind} adjust ${s.adjust}`);
    }
  }
  assert.deepEqual(Shops.roll({ id: 'a' }, seeded(42)), Shops.roll({ id: 'a' }, seeded(42)));
  assert.notDeepEqual(Shops.roll({ id: 'a', kind: 'legal', theme: 'general' }, seeded(1)).items, Shops.fromVendor('general', 'a').items);
});

test('a saved shop keeps only what it should', () => {
  const s = Shops.tidyShop({
    id: 'x', name: '  The   Shop  ', kind: 'sneaky', blurb: 'B'.repeat(500), adjust: 9999, from: 'general',
    items: [{ cat: 'weapon', key: 'BLASTPIS', price: '120.6' }, { cat: 'weapon', key: 'BLASTPIS' }, { cat: 'ship', key: 'YT1300', price: '' },
      { cat: 'vehicle', key: 'X' }, { cat: 'gear', key: 'bad key!' }, { cat: 'armor', key: 'PADDED', price: -5 }, null],
  });
  assert.equal(s.name, 'The Shop');
  assert.equal(s.kind, 'legal');
  assert.equal(s.blurb.length, 300);
  assert.equal(s.adjust, 400);
  assert.deepEqual(s.items, [{ cat: 'weapon', key: 'BLASTPIS', price: 121 }, { cat: 'ship', key: 'YT1300', price: null }, { cat: 'armor', key: 'PADDED', price: 0 }]);
  assert.equal(Shops.tidyShop({ name: 'no id' }), null);
  assert.equal(Shops.tidy(Array.from({ length: 70 }, (_, i) => ({ id: 's' + i }))).length, 60);
});

test('a price is the GM\'s own figure, or the list price moved by the shop\'s adjustment', () => {
  const pistol = Shops.itemOf('weapon', 'BLASTPIS');
  assert.equal(pistol.price, 400);
  assert.equal(Shops.priceIn({ adjust: 15 }, { cat: 'weapon', key: 'BLASTPIS', price: null }), 460);
  assert.equal(Shops.priceIn({ adjust: -25 }, { cat: 'weapon', key: 'BLASTPIS', price: null }), 300);
  assert.equal(Shops.priceIn({ adjust: 50 }, { cat: 'weapon', key: 'BLASTPIS', price: 99 }), 99, 'the GM\'s figure stands as it is');
  assert.equal(Shops.priceIn({ adjust: 0 }, { cat: 'weapon', key: 'NOPE', price: null }), null);
  assert.deepEqual([0, 20, -10].map(Shops.adjustWords), ['List prices', '20% over list', '10% under list']);
});

test('the GM opens shops to the table; players read them, and only the GM opens any', async () => {
  const cloud = new FakeCloud();
  const seat = (uid, name) => Cloud.createTable({
    backend: cloud.as(uid), me: { uid, name },
    local: { card: () => ({ member: { charId: 'c-' + uid, charName: name }, sheet: '{}' }), has: () => false, receive() {} },
    ui: { changed() {}, note() {} },
  });
  const gm = seat('gm', 'Gina'), ann = seat('ann', 'Ann');
  const code = await gm.create('Shops');
  await tick();
  await ann.joinInvite(gm.view().invite);
  await ann.open(code);
  await tick();
  const general = Shops.fromVendor('general', 's1');
  const odd = Shops.tidyShop({ id: 's2', name: 'Odd', kind: 'shady', adjust: 10, items: [{ cat: 'weapon', key: 'BLASTPIS', price: 350 }, { cat: 'gear', key: 'NOT-A-THING' }] });
  await gm.putShops([general, odd]);
  await tick();
  const seen = Shops.deployed(ann.view().shared.state.shops);
  assert.deepEqual(seen.map(s => s.name), ['Dockside Provisions', 'Odd']);
  assert.equal(seen[0].items.length, general.items.length);
  assert.deepEqual(seen[1].items, [{ cat: 'weapon', key: 'BLASTPIS', price: 350 }], 'what this app does not know is left off the shelf');
  await assert.rejects(ann.putShops([general]), /Only the GM opens shops/);
  await assert.rejects(cloud.as('ann').setShared(code, 'state', 'shops', { list: [] }, false), { code: 'permission-denied' });
  await gm.putShops([]);
  await tick();
  assert.deepEqual(Shops.deployed(ann.view().shared.state.shops), []);
  assert.deepEqual(Shops.deployed(undefined), []);
});

test('the GM\'s library keeps shops beside the Dossiers', () => {
  const mem = { sw_gm_split: '1' };
  global.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  global.Sheet = { cleanCompStats: x => x, companionStats: r => r.stats };
  delete require.cache[require.resolve('../app/gm.js')];
  const GM = require('../app/gm.js');
  GM.init({ desk: () => 'campA', changed() {}, redraw() {}, notice() {}, genId: () => 'id' });
  GM.get().shops.push(Shops.fromVendor('droids', 'd1'));
  GM.save();
  const lib = JSON.parse(mem.sw_gm_lib);
  assert.equal(lib.shops[0].name, 'Second-Hand Droid Lot');
  assert.equal(mem.sw_gm_desk_campA === undefined || !JSON.parse(mem.sw_gm_desk_campA).shops, true, 'not in the campaign\'s desk');
  const file = GM.exportFile();
  assert.equal(file.library.shops.length, 1);
  assert.equal(GM.readFile(file).freshShops.length, 0, 'a shop already kept is not new');
});
