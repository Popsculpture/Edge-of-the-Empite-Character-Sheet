'use strict';
// The GM speaking as someone from their Dossiers on the HoloNet
// (app/holonet.js, sendMessage and putFace in app/cloud.js), under the
// pretend cloud's copy of the rules.
const test = require('node:test');
const assert = require('node:assert/strict');

global.Sync = require('../app/sync.js');
const Cloud = require('../app/cloud.js');
const Holonet = require('../app/holonet.js');
const { FakeCloud } = require('./fake-cloud.js');

const tick = async (n = 3) => { for (let i = 0; i < n; i++) await new Promise(r => setTimeout(r, 0)); };
function person(cloud, uid, name) {
  const p = { uid };
  p.seat = Cloud.createTable({
    backend: cloud.as(uid), me: { uid, name },
    local: {
      card: () => ({ member: { charId: 'c-' + uid, charName: name + "'s PC" }, sheet: '{}' }),
      has: () => false, receive() {}, shares: () => ({ vehicles: [], companions: [] }), merge() {}, apply() {}, ask: () => null,
    },
    ui: { changed() {}, note() {} },
  });
  p.v = () => p.seat.view();
  return p;
}
async function table() {
  const cloud = new FakeCloud();
  const [gm, ann, bo] = [['gm', 'Gina'], ['ann', 'Ann'], ['bo', 'Bo']].map(([u, n]) => person(cloud, u, n));
  const code = await gm.seat.create('Table');
  await tick();
  for (const p of [ann, bo]) { await p.seat.joinInvite(gm.v().invite); await p.seat.open(code); }
  await tick();
  return { cloud, gm, ann, bo, code };
}
const none = new Set();

test('the GM speaks as someone: the player gets a conversation with them, and answers into it', async () => {
  const { gm, ann, bo } = await table();
  await gm.seat.sendMessage('ann', 'Got a job for you, kid.', { npc: 'n1', name: 'Tessa Varn' });
  await gm.seat.sendMessage('ann', 'Just you.', { npc: 'n1', name: 'Tessa Varn' });
  await gm.seat.sendMessage('ann', 'Out of character: say no if you like.');
  await tick();
  // Ann sees Tessa as her own conversation, right after the GM.
  const threads = Holonet.threads(ann.v(), none);
  assert.deepEqual(threads.map(t => [t.id, t.name, t.unread]),
    [['all', 'Everyone', 0], ['gm', 'GM', 1], ['npc:n1', 'Tessa Varn', 2], ['bo', "Bo's PC", 0]]);
  // Her answer goes to the GM, filed under Tessa.
  await ann.seat.sendMessage('gm', 'What does it pay?', { npc: 'n1' });
  await tick();
  const mine = ann.v().messages.find(m => m.text === 'What does it pay?');
  assert.equal(Holonet.threadOf(mine, 'ann', 'gm'), 'npc:n1');
  const gmThreads = Holonet.threads(gm.v(), none);
  const tessa = gmThreads.find(t => t.id === 'npc:n1:ann');
  assert.deepEqual([tessa.name, tessa.who, tessa.unread, tessa.here], ['Tessa Varn → Ann\'s PC', 'Tessa Varn', 1, true]);
  assert.equal(gmThreads.find(t => t.id === 'ann').count, 1, 'the out-of-character line stays in the GM thread');
  // Bo sees none of it.
  assert.deepEqual(bo.v().messages, []);
  // The pop-up names who it is from.
  assert.deepEqual(Holonet.toAnnounce(ann.v(), none, none).map(m => m.npcName || 'GM').sort(), ['GM', 'Tessa Varn', 'Tessa Varn']);
});

test('in the Everyone channel the GM\'s line carries the name it was said in', async () => {
  const { gm, bo } = await table();
  await gm.seat.sendMessage('all', 'Docking fees doubled.', { npc: 'x-port-authority', name: 'Port Authority' });
  await tick();
  const m = bo.v().messages[0];
  assert.equal(Holonet.threadOf(m, 'bo', 'gm'), 'all');
  assert.equal(m.npcName, 'Port Authority');
});

test('only the GM speaks for someone, and a player answers them only to the GM', async () => {
  const { cloud, ann, code } = await table();
  const no = { code: 'permission-denied' };
  const msg = extra => Object.assign({ from: 'ann', fromName: 'x', who: ['ann', 'gm'], text: 'hi', at: 1 }, extra);
  await assert.rejects(cloud.as('ann').sendMessage(code, 'a', msg({ npc: 'n1', npcName: 'Fake Hutt' })), no);
  await assert.rejects(cloud.as('ann').sendMessage(code, 'b', msg({ npc: 'n1', who: ['ann', 'bo'] })), no);
  await assert.rejects(cloud.as('ann').sendMessage(code, 'c', msg({ npc: 'n1', who: ['all'] })), no);
  await assert.rejects(cloud.as('gm').sendMessage(code, 'd', { from: 'gm', fromName: 'GM', who: ['gm', 'ann'], text: 'hi', at: 1, npcName: 'No id' }), no);
  await cloud.as('ann').sendMessage(code, 'e', msg({ npc: 'n1' }));
  await assert.rejects(ann.seat.sendMessage('bo', 'hi', { npc: 'n1' }), /Only the GM speaks/);
});

test('a face the GM speaks with reaches the players\' chat heads; only the GM sets it', async () => {
  const { gm, ann } = await table();
  const pic = 'data:image/jpeg;base64,AAAA';
  assert.equal(await gm.seat.putFace('n1', 'Tessa Varn', pic), true);
  assert.equal(await gm.seat.putFace('n1', 'Tessa Varn', pic), false, 'nothing is written when nothing changed');
  await gm.seat.sendMessage('ann', 'Hello.', { npc: 'n1', name: 'Tessa Varn' });
  await tick();
  assert.deepEqual({ ...Holonet.faceOf(ann.v(), 'npc:n1') }, { name: 'Tessa Varn', img: pic, text: 'TV' });
  await gm.seat.putFace('n2', 'Gorr', 'javascript:alert(1)');
  await tick();
  assert.equal(Holonet.faceOf(ann.v(), 'npc:n2').img, '', 'only a plain picture is shown');
  await assert.rejects(ann.seat.putFace('n1', 'Me', pic), /Only the GM/);
});

test('npc threads come apart into who is spoken as, and to whom', () => {
  assert.deepEqual(Holonet.npcThread('npc:n1'), { npc: 'n1', to: '' });
  assert.deepEqual(Holonet.npcThread('npc:x-port:ann'), { npc: 'x-port', to: 'ann' });
  assert.equal(Holonet.npcThread('ann'), null);
});
