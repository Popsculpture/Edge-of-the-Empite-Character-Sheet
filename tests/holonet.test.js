'use strict';
// HoloNet messages (app/holonet.js, and createTable in app/cloud.js), played
// out with the pretend cloud and its copy of the rules.
const test = require('node:test');
const assert = require('node:assert/strict');

global.Sync = require('../app/sync.js');
const Cloud = require('../app/cloud.js');
const Holonet = require('../app/holonet.js');
const { FakeCloud } = require('./fake-cloud.js');

const tick = async (n = 3) => { for (let i = 0; i < n; i++) await new Promise(r => setTimeout(r, 0)); };

function person(cloud, uid, name) {
  const p = { uid, saved: null };
  p.seat = Cloud.createTable({
    backend: cloud.as(uid), me: { uid, name },
    local: {
      card: () => ({ member: { charId: 'c-' + uid, charName: name + "'s PC" }, sheet: '{}' }),
      has: () => false, receive() {}, shares: () => ({ vehicles: [], companions: [] }), merge() {}, apply() {}, ask: () => null,
    },
    ui: { changed() {}, note() {} },
  });
  p.v = () => p.seat.view();
  p.texts = () => p.v().messages.map(m => m.text);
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

test('the channel reaches everyone; a private message only the two it is between', async () => {
  const { gm, ann, bo } = await table();
  await gm.seat.sendMessage('all', 'Welcome aboard');
  await gm.seat.sendMessage('ann', 'You spot the tracker');
  await ann.seat.sendMessage('gm', 'I say nothing');
  await ann.seat.sendMessage('bo', 'Trust me');
  await tick();
  // The GM does not get what the players send each other.
  assert.deepEqual(gm.texts().sort(), ['I say nothing', 'Welcome aboard', 'You spot the tracker']);
  assert.equal(ann.texts().length, 4);
  assert.deepEqual(bo.texts().sort(), ['Trust me', 'Welcome aboard']);
  assert.equal(bo.v().messages.find(m => m.text === 'Trust me').fromName, "Ann's PC");
  assert.equal(gm.v().messages.find(m => m.text === 'Welcome aboard').fromName, 'GM');
});

test('messages cannot be forged, sent from outside, or sent to a stranger', async () => {
  const { cloud, ann, code } = await table();
  const msg = (from, who) => ({ from, fromName: 'x', who, text: 'hi', at: 1 });
  const no = { code: 'permission-denied' };
  await assert.rejects(cloud.as('ann').sendMessage(code, 'a', msg('bo', ['all'])), no);
  await assert.rejects(cloud.as('ann').sendMessage(code, 'b', msg('ann', ['bo', 'gm'])), no);
  await assert.rejects(cloud.as('ann').sendMessage(code, 'c', msg('ann', ['ann', 'stranger'])), no);
  await assert.rejects(cloud.as('stranger').sendMessage(code, 'd', msg('stranger', ['all'])), no);
  await assert.rejects(cloud.as('ann').dropMessages(code), no);
  await assert.rejects(ann.seat.sendMessage('stranger', 'hi'), /no longer in the campaign/);
  await assert.rejects(ann.seat.sendMessage('all', '   '), /Type a message/);
});

test('closing the table deletes every message, the private ones too', async () => {
  const { cloud, gm, ann, code } = await table();
  await ann.seat.sendMessage('bo', 'secret');
  await ann.seat.sendMessage('all', 'bye');
  await tick();
  await gm.seat.close();
  assert.equal(cloud.db.messages[code], undefined);
});

test('threads, unread counts, and which messages pop up', async () => {
  const { gm, ann, bo } = await table();
  await gm.seat.sendMessage('all', 'one');
  await gm.seat.sendMessage('ann', 'two');
  await bo.seat.sendMessage('ann', 'three');
  await ann.seat.sendMessage('gm', 'four');
  await tick();
  const v = ann.v(), none = new Set();
  assert.deepEqual(Holonet.threads(v, none).map(t => [t.id, t.name, t.unread]),
    [['all', 'Everyone', 1], ['gm', 'GM', 1], ['bo', "Bo's PC", 1]]);
  assert.equal(Holonet.unseen(v, none).length, 3);   // her own does not count
  assert.deepEqual(Holonet.toAnnounce(v, none, none).map(m => m.text), ['two']);
  assert.equal(Holonet.toAnnounce(v, none, new Set(Holonet.unseen(v, none).map(m => m.id))).length, 0);
  assert.equal(Holonet.toAnnounce(gm.v(), none, none).length, 0);
  // Someone who leaves keeps their thread, marked gone.
  await bo.seat.leaveCampaign(bo.v().table.id);
  await tick();
  const gone = Holonet.threads(ann.v(), none).find(t => t.id === 'bo');
  assert.deepEqual([gone.here, gone.name], [false, "Bo's PC"]);
});

test('a toast goes to live messages not yet read and not given the GM pop-up', () => {
  const since = 1000;
  const fresh = [
    { id: 'old', at: 500 },          // there before the page opened
    { id: 'read', at: 2000 },        // read already (its thread is open)
    { id: 'gm', at: 2000 },          // the GM's pop-up shows this one
    { id: 'new', at: 2000 },
  ];
  const out = Holonet.toToast(fresh, new Set(['read']), [{ id: 'gm' }], since);
  assert.deepEqual(out.map(m => m.id), ['new']);
});

test('chat heads: a holo portrait, or the character\'s initials', () => {
  assert.equal(Holonet.initials('Mannix Veyro'), 'MV');
  assert.equal(Holonet.initials('  Kess  '), 'K');
  assert.equal(Holonet.initials('Dash van der Rook'), 'DR', 'first and last name');
  assert.equal(Holonet.initials(''), '?');
  const pic = 'data:image/png;base64,iVBORw0KGgo=';
  const v = { table: { gm: 'gm' }, members: [
    { uid: 'ann', name: 'Ann', charName: 'Mannix Veyro', portrait: pic },
    { uid: 'bo', name: 'Bo', charName: 'Kess Daru', portrait: 'javascript:alert(1)' },
  ] };
  assert.deepEqual({ ...Holonet.faceOf(v, 'ann') }, { name: 'Mannix Veyro', img: pic, text: 'MV' });
  assert.equal(Holonet.faceOf(v, 'bo').img, '', 'only a plain picture is shown');
  assert.equal(Holonet.faceOf(v, 'bo').text, 'KD');
  assert.equal(Holonet.faceOf(v, 'gm').text, 'GM');
  assert.equal(Holonet.faceOf(v, 'gone', 'Old Tam').text, 'OT', 'someone who left keeps their initials');
});
