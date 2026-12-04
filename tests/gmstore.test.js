'use strict';
// The Game Master's prep (app/gm.js) in two parts: a library every campaign
// shares, and a desk of notes, encounters and jobs for each campaign. The
// old single store is split once; each part syncs on its own; a campaign's
// prep goes out and comes back as a file.

const test = require('node:test');
const assert = require('node:assert/strict');
const { FakeCloud } = require('./fake-cloud.js');

global.Sheet = { companionStats: r => r.stats, cleanCompStats: x => x };
global.Engine = { getGear: () => null };
global.SW = { criticalInjuries: [], adversaries: [] };
const Cloud = require('../app/cloud.js');

// One device: its own storage and its own copy of the module.
function device(pickId, store) {
  const mem = Object.assign({}, store || {});
  const ls = {
    getItem: k => (k in mem ? mem[k] : null),
    setItem: (k, v) => { mem[k] = String(v); },
    removeItem: k => { delete mem[k]; },
  };
  global.localStorage = ls;
  delete require.cache[require.resolve('../app/gm.js')];
  const GM = require('../app/gm.js');
  const dev = { GM, mem, desk: pickId || '', changes: 0, redraws: 0 };
  GM.init({ desk: () => dev.desk, firstDesk: () => pickId || '', changed: () => { dev.changes++; }, redraw: () => { dev.redraws++; }, genId: () => 'id' + Math.random().toString(36).slice(2, 8) });
  // Every call into the module runs with this device's storage.
  dev.run = fn => { global.localStorage = ls; return fn(GM); };
  dev.sync = async backend => {
    global.localStorage = ls;
    for (const p of GM.parts()) {
      if (await Cloud.syncGmOnce(backend, p) === 'adopted') await Cloud.syncGmOnce(backend, p);
    }
  };
  return dev;
}
const npc = (id, name) => ({ id, name, itemKey: '', kind: 'living', stats: null, kit: [], stockOff: { w: [], g: [] }, notes: '' });
const enc = (id, name) => ({ id, name, notes: '', foes: [] });
const OLD = { rev: 500, npcs: [npc('n1', 'Thug')], encounters: [enc('e1', 'Ambush')], active: 'e1', live: 'e1', notes: 'Last time: the cantina.', jobs: [] };

test('the old single store is split once: the library, and the desk of the campaign picked', () => {
  const d = device('campA', { sw_gm_v1: JSON.stringify(OLD), sw_gm_campaign: JSON.stringify({ uid: 'u', id: 'campA' }) });
  const data = d.run(GM => GM.get());
  assert.deepEqual(data.npcs.map(r => r.name), ['Thug']);
  assert.equal(data.notes, 'Last time: the cantina.');
  assert.equal(data.live, 'e1');
  assert.equal(JSON.parse(d.mem.sw_gm_lib).rev, 500, 'each part keeps the old stamp');
  assert.equal(JSON.parse(d.mem.sw_gm_desk_campA).rev, 500);
  assert.equal(d.mem.sw_gm_desk_none, undefined, 'nothing went to the no-campaign desk');
  assert.ok(d.mem.sw_gm_v1, 'the old store is left where it was');
  assert.equal(d.mem.sw_gm_split, '1');
});

test('each campaign has its own notes and encounters; the library is shared', () => {
  const d = device('campA', { sw_gm_v1: JSON.stringify(OLD) });
  d.run(GM => { GM.get(); GM.useDesk('campB'); });
  let data = d.run(GM => GM.get());
  assert.equal(data.notes, '', 'a new campaign starts with a clean desk');
  assert.deepEqual(data.encounters, []);
  assert.deepEqual(data.npcs.map(r => r.name), ['Thug'], 'with the same dossiers');
  d.run(GM => { GM.get().notes = 'Campaign B notes'; GM.get().npcs.push(npc('n2', 'Hutt')); GM.save(); });
  d.run(GM => GM.useDesk('campA'));
  data = d.run(GM => GM.get());
  assert.equal(data.notes, 'Last time: the cantina.');
  assert.deepEqual(data.npcs.map(r => r.name), ['Thug', 'Hutt']);
  d.run(GM => GM.useDesk(''));
  assert.equal(d.run(GM => GM.get()).notes, '', 'and prep with no campaign has its own desk');
  d.run(GM => GM.useDesk('campB'));
  assert.equal(d.run(GM => GM.get()).notes, 'Campaign B notes');
});

test('a save stamps only the part that changed', () => {
  const d = device('campA', { sw_gm_v1: JSON.stringify(OLD) });
  d.run(GM => { GM.get().notes = 'New notes'; GM.save(); });
  assert.equal(JSON.parse(d.mem.sw_gm_lib).rev, 500, 'the library is untouched');
  assert.ok(JSON.parse(d.mem.sw_gm_desk_campA).rev > 500);
  const before = d.changes;
  d.run(GM => GM.save());
  assert.equal(d.changes, before, 'saving with no change tells the cloud nothing');
});

test('two devices: a campaign\'s desk and the library each follow the newest copy', async () => {
  const cloud = new FakeCloud();
  const desk = device('campA', { sw_gm_v1: JSON.stringify(OLD) });
  await desk.sync(cloud.as('gm'));
  const phone = device('campA');
  await phone.sync(cloud.as('gm'));
  assert.equal(phone.run(GM => GM.get()).notes, 'Last time: the cantina.');
  assert.deepEqual(phone.run(GM => GM.get()).npcs.map(r => r.name), ['Thug']);
  // The phone writes notes for campaign A; the desk takes them.
  phone.run(GM => { GM.get().notes = 'From the phone'; GM.save(); });
  await phone.sync(cloud.as('gm'));
  await desk.sync(cloud.as('gm'));
  assert.equal(desk.run(GM => GM.get()).notes, 'From the phone');
  // Campaign B's desk is its own document: campaign A's notes stay put.
  phone.desk = 'campB';
  phone.run(GM => { GM.useDesk('campB'); GM.get().notes = 'B only'; GM.save(); });
  await phone.sync(cloud.as('gm'));
  await desk.sync(cloud.as('gm'));
  assert.equal(desk.run(GM => GM.get()).notes, 'From the phone');
  desk.desk = 'campB';
  desk.run(GM => GM.useDesk('campB'));
  await desk.sync(cloud.as('gm'));
  assert.equal(desk.run(GM => GM.get()).notes, 'B only');
  assert.deepEqual(Object.keys(cloud.db.gm).sort(), ['gm/desk_campA', 'gm/desk_campB', 'gm/lib']);
});

test('a device with nothing takes the old single document, when nobody has split it yet', async () => {
  const cloud = new FakeCloud();
  await cloud.as('gm').writeGm('main', 500, JSON.stringify(OLD));
  const fresh = device('campA');
  await fresh.sync(cloud.as('gm'));
  const data = fresh.run(GM => GM.get());
  assert.deepEqual(data.npcs.map(r => r.name), ['Thug']);
  assert.equal(data.notes, 'Last time: the cantina.');
  assert.equal(cloud.db.gm['gm/lib'].rev, 500, 'and the library goes up as its own document');
  assert.equal(cloud.db.gm['gm/desk_campA'].rev, 500);
  // Once there is a library, the old document is not read again.
  await cloud.as('gm').writeGm('main', 900, JSON.stringify(Object.assign({}, OLD, { notes: 'stale' })));
  const later = device('campA');
  await later.sync(cloud.as('gm'));
  assert.equal(later.run(GM => GM.get()).notes, 'Last time: the cantina.');
});

test('a campaign\'s prep goes out as a file and comes back in, adding only new dossiers', () => {
  const d = device('campA', { sw_gm_v1: JSON.stringify(OLD) });
  const file = JSON.parse(JSON.stringify(d.run(GM => GM.exportFile())));
  assert.equal(file.kind, 'swrpg-gm-campaign');
  assert.equal(file.desk.notes, 'Last time: the cantina.');
  assert.deepEqual(file.library.npcs.map(r => r.name), ['Thug']);
  // Elsewhere: another campaign's desk, with dossiers of its own.
  const other = device('campZ');
  other.run(GM => { GM.get().notes = 'Z notes'; GM.get().npcs.push(npc('n9', 'Bounty Hunter')); GM.save(); });
  assert.equal(other.run(GM => GM.readFile({ kind: 'something else' })), null);
  const info = other.run(GM => GM.readFile(file));
  assert.equal(info.counts.fresh, 1);
  assert.equal(other.run(GM => GM.importFile(file)), 1);
  const data = other.run(GM => GM.get());
  assert.equal(data.notes, 'Last time: the cantina.', 'the desk is replaced');
  assert.deepEqual(data.npcs.map(r => r.name).sort(), ['Bounty Hunter', 'Thug'], 'nothing is taken out of the dossiers');
  assert.equal(JSON.parse(other.mem.sw_gm_backup).data.notes, 'Z notes', 'what it replaced is kept once');
  assert.equal(other.run(GM => GM.importFile(file)), 0, 'importing again adds no copies');
});
