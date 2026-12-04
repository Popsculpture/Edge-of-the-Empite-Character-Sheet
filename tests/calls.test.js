'use strict';
// Checks the GM calls for (app/cloud.js callCheck, answerCall, dropCall),
// under the pretend cloud's copy of the rules.
const test = require('node:test');
const assert = require('node:assert/strict');

global.Sync = require('../app/sync.js');
const Cloud = require('../app/cloud.js');
const { FakeCloud } = require('./fake-cloud.js');

const tick = async (n = 3) => { for (let i = 0; i < n; i++) await new Promise(r => setTimeout(r, 0)); };
function person(cloud, uid, name, character) {
  const p = { uid, char: character || null };
  p.seat = Cloud.createTable({
    backend: cloud.as(uid), me: { uid, name },
    local: {
      has: id => !!p.char && p.char.id === id,
      receive() {},
      card: () => ({ member: { charId: p.char.id, charName: p.char.name, wound: 0, woundMax: 12, strain: 0, strainMax: 12 }, sheet: JSON.stringify(p.char) }),
    },
    ui: { changed() {}, note() {}, gone() {} },
  });
  p.view = () => p.seat.view();
  return p;
}
async function table() {
  const cloud = new FakeCloud();
  const gm = person(cloud, 'gm', 'Gina');
  const id = await gm.seat.create('Calls');
  await tick();
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix' });
  await ann.seat.joinInvite(gm.view().invite);
  await ann.seat.open(id);
  await ann.seat.publish();
  const bo = person(cloud, 'bo', 'Bo', { id: 'c2', name: 'Teeka' });
  await bo.seat.joinInvite(gm.view().invite);
  await bo.seat.open(id);
  await bo.seat.publish();
  await tick();
  return { cloud, gm, ann, bo, id };
}
const roll = { s: 2, a: -1, tr: 0, de: 0, lt: 0, dk: 0, dice: { ability: 2, proficiency: 1, difficulty: 2 }, label: 'Piloting (Planetary) check' };

test('the GM calls the party: one call each, and each player sees only their own', async () => {
  const { gm, ann, bo } = await table();
  assert.equal(await gm.seat.callCheck({ skill: 'Piloting (Planetary)', difficulty: 2, text: 'Thread the canyon', src: 'scene:s1:k1' }, ['ann', 'bo']), 2);
  await tick();
  const all = gm.view().calls;
  assert.equal(all.length, 2);
  assert.equal(all[0].group, all[1].group, 'a party call shares a group');
  assert.deepEqual(all.map(c => c.status), ['waiting', 'waiting']);
  assert.equal(ann.view().calls.length, 1);
  assert.equal(ann.view().calls[0].to, 'ann');
  assert.equal(ann.view().calls[0].charName, 'Mannix');
  assert.equal(ann.view().calls[0].src, 'scene:s1:k1');
  assert.equal(bo.view().calls.length, 1);
  assert.equal(bo.view().calls[0].text, 'Thread the canyon');
});

test('the player answers once; the GM sees the roll', async () => {
  const { gm, ann } = await table();
  await gm.seat.callCheck({ skill: 'Perception', difficulty: 3 }, ['ann']);
  await tick();
  const cid = ann.view().calls[0].id;
  await ann.seat.answerCall(cid, Object.assign({ junk: 1 }, roll));
  await tick();
  const got = gm.view().calls[0];
  assert.equal(got.status, 'rolled');
  assert.deepEqual(got.result, roll, 'the roll arrives tidied');
  assert.ok(Number.isInteger(got.rolledAt));
  await assert.rejects(ann.seat.answerCall(cid, roll), /already answered/);
  await gm.seat.dropCall(cid);
  await tick();
  assert.equal(gm.view().calls.length, 0);
  assert.equal(ann.view().calls.length, 0);
});

test('only the GM calls, to players with a character, and with a skill', async () => {
  const { gm, ann } = await table();
  await assert.rejects(ann.seat.callCheck({ skill: 'Cool' }, ['bo']), /Only the GM/);
  await assert.rejects(gm.seat.callCheck({ skill: '' }, ['ann']), /Pick the skill/);
  await assert.rejects(gm.seat.callCheck({ skill: 'Cool' }, ['nobody']), /Choose who/);
  await assert.rejects(gm.seat.answerCall('x', roll), /took that call back/);
});

test('the rules: nobody else reads or answers a call, and a roll keeps its shape', async () => {
  const { cloud, gm, id } = await table();
  const no = { code: 'permission-denied' };
  const call = extra => Object.assign({ to: 'ann', charId: 'c1', charName: 'Mannix', skill: 'Cool', difficulty: 2, text: '', from: 'Gina', at: 1, group: 'g1', status: 'waiting' }, extra);
  await assert.rejects(cloud.as('ann').sendCall(id, call()), no);
  await assert.rejects(cloud.as('gm').sendCall(id, call({ to: 'stranger' })), no);
  await assert.rejects(cloud.as('gm').sendCall(id, call({ difficulty: 6 })), no);
  await assert.rejects(cloud.as('gm').sendCall(id, call({ status: 'rolled' })), no);
  await assert.rejects(cloud.as('gm').sendCall(id, call({ extra: 1 })), no);
  const cid = await cloud.as('gm').sendCall(id, call());
  const answer = { status: 'rolled', result: Cloud.tidyCallRoll(roll), rolledAt: 5 };
  await assert.rejects(cloud.as('bo').answerCall(id, cid, answer), no, 'another player cannot answer it');
  await assert.rejects(cloud.as('ann').answerCall(id, cid, Object.assign({}, answer, { skill: 'Deception' })), no, 'nor change the check');
  await assert.rejects(cloud.as('ann').answerCall(id, cid, Object.assign({}, answer, { result: { s: 'lots' } })), no);
  await cloud.as('ann').answerCall(id, cid, answer);
  await assert.rejects(cloud.as('ann').answerCall(id, cid, { status: 'rolled', result: Cloud.tidyCallRoll(roll), rolledAt: 9 }), no, 'answered once');
  await cloud.as('ann').answerCall(id, cid, { spend: ['recover'] });
  await assert.rejects(cloud.as('bo').dropCall(id, cid), no);
  // Ending the campaign takes every call with it.
  await cloud.as('gm').sendCall(id, call({ to: 'bo', charId: 'c2' }));
  await tick();
  await gm.seat.close();
  assert.deepEqual(cloud.db.calls[id], {});
});

test('a player who leaves, or is removed, takes their calls along', async () => {
  const { gm, ann, bo, id, cloud } = await table();
  await gm.seat.callCheck({ skill: 'Cool' }, ['ann', 'bo']);
  await tick();
  await ann.seat.leaveCampaign(id);
  await tick();
  assert.deepEqual(gm.view().calls.map(c => c.to), ['bo']);
  await gm.seat.kick('bo', false);
  await tick();
  assert.equal(Object.keys(cloud.db.calls[id]).length, 0);
  assert.equal(bo.view().calls.length, 0);
});

test('the player app names the check, sums up the roll, and finds what waits for this character', () => {
  const Calls = require('../app/calls.js');
  assert.equal(Calls.title({ skill: 'Piloting (Planetary)', difficulty: 2 }), 'Average Piloting (Planetary) check');
  assert.equal(Calls.summary({ s: 2, a: -1, tr: 1, de: 0 }), 'Success (2), 1 Threat, 1 Triumph');
  assert.equal(Calls.summary({ s: -1, a: 2, tr: 0, de: 1 }), 'Failure (1), 2 Advantage, 1 Despair');
  assert.equal(Calls.diceLine({ ability: 2, difficulty: 2, proficiency: 1 }), '1 Proficiency, 2 Ability, 2 Difficulty');
  const view = { table: { role: 'player' }, me: 'ann', calls: [
    { id: 'b', to: 'ann', charId: 'c1', status: 'waiting', at: 2 },
    { id: 'a', to: 'ann', charId: 'c1', status: 'waiting', at: 1 },
    { id: 'c', to: 'ann', charId: 'c1', status: 'rolled', at: 0 },
    { id: 'd', to: 'ann', charId: 'other', status: 'waiting', at: 0 },
  ] };
  assert.deepEqual(Calls.waiting(view, 'c1').map(c => c.id), ['a', 'b']);
  assert.deepEqual(Calls.waiting(Object.assign({}, view, { table: { role: 'gm' } }), 'c1'), []);
});

test('the GM keeps each roll that comes back once, and says which calls to clear', () => {
  const Calls = require('../app/calls.js');
  const rolled = (id, extra) => Object.assign({ id, to: 'ann', charName: 'Mannix', skill: 'Cool', difficulty: 2, text: 'Hold your nerve', src: 'scene:s1:k1',
    group: 'g1', at: 1, rolledAt: 2, status: 'rolled', result: { s: 1, a: 0, tr: 0, de: 0, lt: 0, dk: 0, dice: { ability: 2 }, label: 'Cool check' } }, extra);
  const log = [];
  assert.deepEqual(Calls.logRolled(log, [rolled('a'), { id: 'w', status: 'waiting' }, rolled('b', { src: '' })]), ['a', 'b']);
  assert.equal(log.length, 2);
  assert.deepEqual(log[0], { id: 'a', src: 'scene:s1:k1', group: 'g1', who: 'Mannix', uid: 'ann', skill: 'Cool', difficulty: 2, text: 'Hold your nerve',
    result: { s: 1, a: 0, tr: 0, de: 0, lt: 0, dk: 0, dice: { ability: 2 }, label: 'Cool check' }, at: 1, rolledAt: 2, spend: [], gmSpend: [] });
  Calls.logRolled(log, [rolled('s', { spend: ['Advantage: Recover 1 strain ×2', '', 7] })]);
  assert.deepEqual(log[log.length - 1].spend, ['Advantage: Recover 1 strain ×2', '7'], 'the player\'s spends ride along, tidied');
  log.pop();
  assert.deepEqual(Calls.logRolled(log, [rolled('a')]), ['a'], 'one already kept is still to be cleared');
  assert.equal(log.length, 2, 'but not kept twice');
  const many = Array.from({ length: 90 }, (_, i) => rolled('r' + i));
  Calls.logRolled(log, many);
  assert.equal(log.length, Calls.LOG_MAX);
  assert.equal(log[log.length - 1].id, 'r89', 'the newest are kept');
  assert.deepEqual(Calls.tidyLog([log[0], log[0], { id: 'x' }, null]).length, 1, 'tidying drops repeats and entries with no roll');
});

test('a pick-list keeps to what the roll made, counts repeats, and says what it bought', () => {
  const Calls = require('../app/calls.js');
  const opts = [{ c: 1, t: 'Recover 1 strain', rep: true, fx: 'strain' }, { c: 2, t: 'Finish faster' }, { c: 1, t: 'Cool: Recover 3 strain per Triumph', fx: 'strain', per: 3 }];
  const p = {};
  Calls.pickSet(opts, p, 1, 1, 3, true);           // a box: 2 of 3
  Calls.pickSet(opts, p, 0, 1, 3, false);          // a step: 3 of 3
  Calls.pickSet(opts, p, 0, 1, 3, false);          // over budget: refused
  assert.deepEqual(p, { 0: 1, 1: 1 });
  assert.equal(Calls.pickUsed(opts, p), 3);
  Calls.pickSet(opts, p, 1, 0, 3, true);           // unticked
  Calls.pickSet(opts, p, 0, 1, 3, false);
  Calls.pickSet(opts, p, 1, 1, 3, true);           // 2 + 2 > 3: refused
  assert.deepEqual(p, { 0: 2 });
  Calls.pickSet(opts, p, 2, 1, 3, true);
  assert.deepEqual(Calls.pickWords('Advantage', opts, p), ['Advantage: Recover 1 strain ×2', 'Advantage: Cool: Recover 3 strain per Triumph']);
  assert.equal(Calls.pickStrain(opts, p), 5);
  assert.equal(Calls.pickHtml('tray', 'a', 'Spend', opts, 0, p), '', 'nothing to spend, no list');
  assert.match(Calls.pickHtml('tray', 'a', 'Spend', opts, 3, p), /0 of 3 left/);
  assert.equal(Calls.tidySpend(Array.from({ length: 20 }, (_, i) => 'x' + i)).length, Calls.SPEND_MAX);
});

test('the player\'s spends go back with the roll', async () => {
  const { gm, ann } = await table();
  await gm.seat.callCheck({ skill: 'Cool', difficulty: 1 }, ['ann']);
  await tick();
  await ann.seat.answerCall(ann.view().calls[0].id, roll, ['Advantage: Recover 1 strain ×2', '  ', 'x'.repeat(200)]);
  await tick();
  assert.deepEqual(gm.view().calls[0].spend, ['Advantage: Recover 1 strain ×2', 'x'.repeat(120)]);
});

test('a roll is tidied to whole numbers in range and known dice', () => {
  assert.deepEqual(Cloud.tidyCallRoll({ s: 2.4, a: -300, tr: '1', dice: { ability: 2, wild: 4, force: 0 }, label: '  A   check ' }),
    { s: 2, a: -99, tr: 1, de: 0, lt: 0, dk: 0, dice: { ability: 2 }, label: 'A check' });
});

test('a contested check carries who it is against and their dice, under the rules', async () => {
  const { cloud, gm, ann, id } = await table();
  await gm.seat.callCheck({ skill: 'Stealth', difficulty: 3, text: '', vs: { name: '  ZE-27 ', skill: 'Vigilance', d: 1, c: 2.4, extra: 'x' } }, ['ann']);
  await tick();
  const c = ann.view().calls[0];
  assert.deepEqual(c.vs, { name: 'ZE-27', skill: 'Vigilance', d: 1, c: 2 }, 'tidied: trimmed, whole dice, known keys only');
  await gm.seat.callCheck({ skill: 'Cool', difficulty: 2 }, ['ann']);
  await tick();
  assert.equal('vs' in ann.view().calls[1], false, 'a plain check has none');
  const no = { code: 'permission-denied' };
  const call = extra => Object.assign({ to: 'ann', charId: 'c1', charName: 'Mannix', skill: 'Cool', difficulty: 2, text: '', from: 'Gina', at: 1, group: 'g1', status: 'waiting' }, extra);
  await assert.rejects(cloud.as('gm').sendCall(id, call({ vs: { name: 'X', skill: '', d: 7, c: 0 } })), no, 'no more than 6 dice');
  await assert.rejects(cloud.as('gm').sendCall(id, call({ vs: { name: 'X', skill: '', d: 1, c: 0, who: 'y' } })), no, 'no other fields');
  await cloud.as('gm').sendCall(id, call({ vs: { name: '', skill: '', d: 0, c: 0 } }));

  const Calls = require('../app/calls.js');
  assert.equal(Calls.title(c), 'Stealth check vs. ZE-27\'s Vigilance');
  assert.equal(Calls.title({ skill: 'Stealth', vs: { name: 'ZE-27', skill: '' } }), 'Stealth check vs. ZE-27');
  assert.equal(Calls.title({ skill: 'Stealth', vs: { name: '', skill: 'Vigilance' } }), 'Stealth check vs. an opposing Vigilance');
  const log = [];
  Calls.logRolled(log, [Object.assign({}, c, { id: 'r1', status: 'rolled', rolledAt: 2, result: roll })]);
  assert.deepEqual(log[0].vs, { name: 'ZE-27', skill: 'Vigilance', d: 1, c: 2 }, 'the GM\'s log keeps it');
});
