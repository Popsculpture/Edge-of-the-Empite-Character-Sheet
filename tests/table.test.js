'use strict';
// Campaigns (app/cloud.js createTable), played out with a pretend cloud that
// applies the same access rules as firestore.rules: a GM, players who join
// with the invite link, and strangers.
const test = require('node:test');
const assert = require('node:assert/strict');

global.Sync = require('../app/sync.js');
const Cloud = require('../app/cloud.js');
const { FakeCloud } = require('./fake-cloud.js');

const tick = async (n = 2) => { for (let i = 0; i < n; i++) await new Promise(r => setTimeout(r, 0)); };

// One person at one device.
function person(cloud, uid, name, character) {
  const p = { uid, name, char: character || null, notes: [], gone: [], changes: 0, got: [] };
  p.seat = Cloud.createTable({
    backend: cloud.as(uid),
    me: { uid, name },
    local: {
      has: id => !!p.char && p.char.id === id,
      receive: a => { p.got.push(a); p.char.xp = (p.char.xp || 0) + a.xp; p.char.credits = (p.char.credits || 0) + a.credits; },
      card: () => ({
        member: { charId: p.char.id, charName: p.char.name, wound: p.char.wound, woundMax: 14, strain: p.char.strain || 0, strainMax: 12, portrait: p.char.portrait || '' },
        sheet: JSON.stringify(p.char),
      }),
    },
    ui: { changed: () => { p.changes++; }, note: t => p.notes.push(t), gone: (id, name, role) => p.gone.push([id, name, role]) },
  });
  p.view = () => p.seat.view();
  p.names = () => p.view().members.map(m => m.charName);
  return p;
}
// The GM's campaign, and the link to it.
async function campaign(cloud, title) {
  const gm = person(cloud, 'gm', 'Brandon');
  const id = await gm.seat.create(title || 'Campaign');
  await tick();
  return { gm, id, link: () => gm.view().invite };
}
// A player joins with the link, then plays a character in the campaign.
async function joins(p, token, id) {
  const info = await p.seat.joinInvite(token);
  await p.seat.open(id);
  await tick();
  return info;
}

test('a GM makes a campaign with a long random invite; a player joins with it', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud, '  Friday   night ');
  assert.equal(gm.view().table.name, 'Friday night');
  assert.equal(gm.view().table.role, 'gm');
  assert.ok(id.length >= 20, 'the id is long');
  assert.match(link(), /^[0-9a-f-]{36}$/, 'the invite is a UUID');
  assert.deepEqual(cloud.db.users.gm.tables[id], { name: 'Friday night', role: 'gm' });

  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 2, portrait: 'PIC-A' });
  // Before joining, the link tells only the name and the GM's name.
  const look = await ann.seat.lookInvite(link());
  assert.deepEqual([look.name, look.gmName, look.mine], ['Friday night', 'Brandon', '']);
  await assert.rejects(cloud.as('ann').getTable(id), { code: 'permission-denied' }, 'not yet in it');
  assert.equal((await joins(ann, link(), id)).mine, 'joined');
  assert.equal(ann.view().table.role, 'player');
  assert.deepEqual(cloud.db.users.ann.tables[id], { name: 'Friday night', role: 'player' });
  assert.deepEqual(gm.names(), ['Mannix']);
  const seat = gm.view().members[0];
  assert.deepEqual([seat.name, seat.wound, seat.portrait], ['Ann', 2, 'PIC-A']);
  assert.equal('via' in seat, false, 'the members list does not carry the invite');
});

test('membership lasts: a reload sits back down; joining again changes nothing', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 2 });
  await joins(ann, link(), id);
  ann.seat.stop();
  // The app is closed and opened again, with a wound taken meanwhile.
  const again = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 6 });
  assert.equal(await again.seat.open(id), 'player');
  await tick();
  assert.equal(gm.view().members[0].wound, 6, 'and shows the campaign how she stands now');
  // A second click on the link.
  const before = cloud.writes;
  assert.equal((await again.seat.joinInvite(link())).mine, 'member');
  assert.equal(cloud.writes, before, 'nothing written');
  // The GM opening their own link: still the GM, never a player.
  assert.equal((await gm.seat.joinInvite(link())).mine, 'gm');
  assert.equal(cloud.db.members[id].gm, undefined);
  await assert.rejects(cloud.as('gm').joinCampaign(id, link(), 'x', { name: 'GM' }), { code: 'permission-denied' });
});

test('a dead link says so; resetting the link keeps everyone in', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 0 });
  await joins(ann, link(), id);
  const old = link();
  await gm.seat.resetInvite();
  await tick();
  assert.notEqual(link(), old);
  assert.equal(await ann.seat.lookInvite(old), null);
  const bo = person(cloud, 'bo', 'Bo', { id: 'c2', name: 'Zed', wound: 0 });
  await assert.rejects(bo.seat.joinInvite(old), /doesn't work anymore/);
  await assert.rejects(bo.seat.joinInvite('not-a-token'), /doesn't work anymore/);
  assert.deepEqual(gm.names(), ['Mannix'], 'Ann is still in');
  await joins(bo, link(), id);
  assert.deepEqual(gm.names(), ['Mannix', 'Zed']);
  // Going round the app: a stale token cannot be used to join either.
  const cy = person(cloud, 'cy', 'Cy');
  await assert.rejects(cloud.as('cy').joinCampaign(id, old, 'x', { name: 'Cy' }), { code: 'permission-denied' });
  assert.equal(cy.view().table, null);
});

test('the GM renames the campaign: same link, new name, and players catch up', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 0 });
  await joins(ann, link(), id);
  const old = link();
  await assert.rejects(ann.seat.rename('Mine now'), /Only the GM/);
  await assert.rejects(gm.seat.rename('   '), /Give the campaign a name/);
  assert.equal(await gm.seat.rename('  Saturday   night '), 'Saturday night');
  await tick();
  assert.equal(gm.view().table.name, 'Saturday night');
  assert.equal(cloud.db.tables[id].name, 'Saturday night');
  assert.deepEqual(cloud.db.users.gm.tables[id], { name: 'Saturday night', role: 'gm' });
  assert.equal(link(), old, 'the link is the same');
  assert.equal((await ann.seat.lookInvite(old)).name, 'Saturday night', 'and carries the new name');
  assert.deepEqual(gm.names(), ['Mannix'], 'nobody was moved');
  // Going round the app: a player cannot rename it.
  await assert.rejects(cloud.as('ann').renameTable(id, 'Hers'), { code: 'permission-denied' });
  // A newcomer joins under the new name.
  const bo = person(cloud, 'bo', 'Bo', { id: 'c2', name: 'Zed', wound: 0 });
  await joins(bo, link(), id);
  assert.deepEqual(cloud.db.users.bo.tables[id], { name: 'Saturday night', role: 'player' });
  // Ann's app, opened again, sits down under the new name.
  ann.seat.stop();
  const again = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 0 });
  assert.equal(await again.seat.open(id), 'player');
  assert.equal(again.view().table.name, 'Saturday night');
});

test('kicked players can come back; blocked ones cannot until unblocked', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 0 });
  const bo = person(cloud, 'bo', 'Bo', { id: 'c2', name: 'Zed', wound: 0 });
  await joins(ann, link(), id); await joins(bo, link(), id);
  await ann.seat.initRoll(2, 1, 'Mannix');
  await tick();
  // Kick: out of the campaign, told once, slot gone.
  await gm.seat.kick('ann', false);
  await tick();
  assert.equal(ann.view().table, null);
  assert.deepEqual(ann.gone, [[id, gm.view().table.name, 'player']]);
  assert.equal(cloud.db.users.ann.tables[id], undefined, 'out of her index');
  assert.equal(cloud.db.sheets[id].ann, undefined);
  assert.equal(gm.view().shared.initiative.length, 0);
  // She comes back with the link.
  await joins(ann, link(), id);
  assert.deepEqual(gm.names(), ['Mannix', 'Zed']);
  // Block: out, and kept out.
  await gm.seat.kick('bo', true);
  await tick();
  assert.deepEqual(gm.view().blocks.map(b => [b.uid, b.name]), [['bo', 'Bo']]);
  await assert.rejects(bo.seat.joinInvite(link()), /can't join this campaign/);
  assert.deepEqual(gm.names(), ['Mannix']);
  await gm.seat.unblock('bo');
  await tick();
  assert.deepEqual(gm.view().blocks, []);
  await joins(bo, link(), id);
  assert.deepEqual(gm.names(), ['Mannix', 'Zed']);
  // A removed player cannot slip back in by publishing.
  await gm.seat.kick('bo', false);
  await assert.rejects(cloud.as('bo').publish(id, { name: 'Bo' }, '{}'), { code: 'permission-denied' });
});

test('a player sees the party, and nothing that is the GM\'s', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 2, secret: 'owes the Hutts' });
  const bo = person(cloud, 'bo', 'Bo', { id: 'c2', name: 'Zed', wound: 0 });
  await joins(ann, link(), id); await joins(bo, link(), id);
  await gm.seat.kick('nobody-yet', true);   // so there is a block list to try to read
  // The GM reads a whole sheet, live.
  const seen = [];
  const stop = gm.seat.openSheet('ann', json => seen.push(json && JSON.parse(json)));
  await tick();
  assert.equal(seen.at(-1).secret, 'owes the Hutts');
  stop();
  // Bo sees the party but not Ann's sheet, the link, or the block list.
  assert.deepEqual(bo.names(), ['Mannix', 'Zed']);
  assert.equal('secret' in bo.view().members.find(m => m.uid === 'ann'), false);
  const peek = [];
  cloud.as('bo').watchSheet(id, 'ann', json => peek.push(json));
  await tick();
  assert.deepEqual(peek, [null]);
  assert.equal(bo.view().invite, '');
  const bk = cloud.as('bo');
  await assert.rejects(bk.readInvite(id), { code: 'permission-denied' });
  const watched = [];
  bk.watchBlocks(id, l => watched.push(l)); bk.watchInvite(id, t => watched.push(t));
  await tick();
  assert.deepEqual(watched, []);
  // Nor can he run the campaign, going round the app.
  await assert.rejects(bk.setInvite(id, cloud.constructor.name + '-'.repeat(30), '', { name: 'x', gmName: 'y' }), { code: 'permission-denied' });
  await assert.rejects(bk.kick(id, 'ann', [], null), { code: 'permission-denied' });
  await assert.rejects(bk.unblock(id, 'nobody-yet'), { code: 'permission-denied' });
  await assert.rejects(bk.closeTable(id, ['ann'], [], [], ''), { code: 'permission-denied' });
  await bo.seat.kick('ann', true); await bo.seat.close();
  assert.ok(cloud.db.members[id].ann && cloud.db.tables[id], 'the app\'s own buttons do nothing for him either');
  // A stranger cannot see in at all.
  const stranger = cloud.as('nobody');
  await assert.rejects(stranger.getTable(id), { code: 'permission-denied' });
  await assert.rejects(stranger.getMember(id, 'ann'), { code: 'permission-denied' });
});

test('a character changes: the campaign sees it; a character leaving keeps the player in', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 2, portrait: 'PIC-A' });
  await joins(ann, link(), id);
  const before = cloud.writes;
  assert.equal(await ann.seat.publish(), false, 'nothing changed');
  assert.equal(cloud.writes, before);
  ann.char.wound = 9;
  assert.equal(await ann.seat.publish(), true);
  await tick();
  assert.equal(gm.view().members[0].wound, 9);
  assert.equal(gm.view().members[0].portrait, 'PIC-A', 'the portrait is not resent, and is not lost');
  // Mannix leaves the campaign; Ann stays in it with no character there.
  await ann.seat.unplay();
  await ann.seat.open('');
  await tick();
  const seat = gm.view().members[0];
  assert.deepEqual([seat.uid, seat.name, seat.charId], ['ann', 'Ann', undefined]);
  assert.equal(cloud.db.sheets[id].ann, undefined);
  await assert.rejects(gm.seat.award(['ann'], 5, 0, ''), /Choose who/, 'nobody there to award');
  // Another of her characters comes in.
  ann.char = { id: 'c7', name: 'Vex', wound: 0 };
  await ann.seat.open(id);
  await tick();
  assert.deepEqual(gm.names(), ['Vex']);
});

test('leaving, from the campaign open or another; the GM cannot leave', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const other = await (async () => {
    const g2 = person(cloud, 'g2', 'Gail');
    const id2 = await g2.seat.create('Other');
    await tick();
    return { g2, id2, link: g2.view().invite };
  })();
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 0 });
  await ann.seat.joinInvite(other.link);
  await joins(ann, link(), id);
  ann.char.shared = true;
  await ann.seat.initRoll(1, 0, 'Mannix');
  await tick();
  // She leaves the open one: her slot and seat go with her.
  await ann.seat.leaveCampaign(id);
  await tick();
  assert.equal(ann.view().table, null);
  assert.deepEqual(gm.names(), []);
  assert.equal(gm.view().shared.initiative.length, 0);
  assert.equal(cloud.db.users.ann.tables[id], undefined);
  assert.deepEqual(ann.gone, [], 'leaving by choice is not news');
  // And the other, which is not open here.
  await ann.seat.leaveCampaign(other.id2);
  assert.equal(cloud.db.members[other.id2].ann, undefined);
  assert.deepEqual(cloud.db.users.ann.tables, {});
  // The GM has no leave.
  await gm.seat.leaveCampaign(id);
  assert.ok(cloud.db.tables[id]);
});

test('ending the campaign: gone for everyone, characters untouched', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 0 });
  const bo = person(cloud, 'bo', 'Bo', { id: 'c2', name: 'Zed', wound: 0 });
  await joins(ann, link(), id); await joins(bo, link(), id);
  await gm.seat.kick('cy', true);
  bo.seat.stop();                                   // Bo's app is closed
  await gm.seat.award(['bo'], 10, 0, 'waiting');
  const token = link();
  await gm.seat.close();
  await tick();
  assert.equal(gm.view().table, null);
  assert.equal(cloud.db.tables[id], undefined);
  assert.deepEqual(cloud.db.members[id], {});
  assert.deepEqual(cloud.db.awards[id], {});
  assert.deepEqual([cloud.db.invites[token], cloud.db.blocks[id], cloud.db.joins[id]], [undefined, {}, {}]);
  assert.equal(cloud.db.users.gm.tables[id], undefined);
  assert.deepEqual(ann.gone, [[id, 'Campaign', 'player']], 'Ann, at it, is told');
  // Bo opens his app later: told then.
  const back = person(cloud, 'bo', 'Bo', { id: 'c2', name: 'Zed', wound: 0 });
  assert.equal(await back.seat.open(id), 'gone');
  assert.deepEqual(back.gone.map(g => g[0]), [id]);
  assert.equal(cloud.db.users.bo.tables[id], undefined);
  // The link is dead.
  await assert.rejects(back.seat.joinInvite(token), /doesn't work anymore/);
  // Characters are the players' own: nothing here touched them.
  assert.deepEqual([ann.char.name, back.char.name], ['Mannix', 'Zed']);
});

test('the GM sends XP and credits; each player collects theirs once', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 0 });
  const bo = person(cloud, 'bo', 'Bo', { id: 'c2', name: 'Zed', wound: 0 });
  await joins(ann, link(), id); await joins(bo, link(), id);
  assert.equal(await gm.seat.award(['ann', 'bo'], 15, '2500', '  Session 12  '), 2);
  await tick(3);
  assert.deepEqual(ann.got.map(a => [a.xp, a.credits, a.note, a.from, a.charId]), [[15, 2500, 'Session 12', 'Brandon', 'c1']]);
  assert.equal(bo.char.xp, 15);
  assert.equal(bo.char.credits, 2500);
  await tick();
  assert.deepEqual(gm.view().awards, [], 'collected, so nothing is left waiting');
  await gm.seat.award(['ann'], 5, 0, '');
  await tick(3);
  assert.equal(ann.char.xp, 20);
  assert.equal(bo.char.xp, 15);
});

test('an award waits for a player who is away, and the GM can take it back', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 0 });
  await joins(ann, link(), id);
  ann.seat.stop();                      // Ann closes the app
  await gm.seat.award(['ann'], 10, 0, 'Late');
  await gm.seat.award(['ann'], 0, 500, 'Fee');
  await tick();
  assert.deepEqual(gm.view().awards.map(a => a.note), ['Late', 'Fee']);
  await gm.seat.cancelAward(gm.view().awards[1].id);
  await tick();
  const back = person(cloud, 'ann', 'Ann', ann.char);
  await back.seat.open(id);
  await tick(3);
  assert.deepEqual(back.got.map(a => a.note), ['Late']);
  assert.equal(back.char.credits || 0, 0);
});

test('two devices of the same player: an award is booked by one of them only', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const shared = { id: 'c1', name: 'Mannix', wound: 0 };
  const phone = person(cloud, 'ann', 'Ann', shared);
  await joins(phone, link(), id);
  const desk = person(cloud, 'ann', 'Ann', shared);
  await desk.seat.open(id);
  await tick();
  await gm.seat.award(['ann'], 25, 0, 'Both see it');
  await tick(4);
  assert.equal(phone.got.length + desk.got.length, 1);
  assert.equal(shared.xp, 25);
});

test('a device without that character leaves the award for one that has it', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 0 });
  await joins(ann, link(), id);
  ann.seat.stop();
  await gm.seat.award(['ann'], 10, 0, 'For Mannix');
  // Ann's other device holds a different character, in no campaign.
  const other = person(cloud, 'ann', 'Ann', { id: 'c9', name: 'Someone else', wound: 0 });
  await other.seat.open('');
  await tick(3);
  assert.equal(other.got.length, 0);
  assert.equal(Object.keys(cloud.db.awards[id]).length, 1, 'still waiting');
});

test('awards are checked: amounts, recipients, and who may send them', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 0 });
  await joins(ann, link(), id);
  await assert.rejects(gm.seat.award(['ann'], 0, 0, ''), /Enter some XP, credits or a Morality change/);
  await assert.rejects(gm.seat.award(['ann'], -5, 0, ''), /XP must be/);
  await assert.rejects(gm.seat.award(['ann'], 2.5, 0, ''), /XP must be/);
  await assert.rejects(gm.seat.award(['ann'], 0, 2000000, ''), /Credits must be/);
  await assert.rejects(gm.seat.award([], 5, 0, ''), /Choose who/);
  await assert.rejects(gm.seat.award(['stranger'], 5, 0, ''), /Choose who/);
  await assert.rejects(ann.seat.award(['ann'], 5, 0, ''), /Only the GM/);
  await assert.rejects(cloud.as('ann').sendAward(id, { to: 'ann', charId: 'c1', charName: 'M', xp: 500, credits: 0, note: '', from: 'x', at: 1 }), { code: 'permission-denied' });
  await assert.rejects(cloud.as('gm').sendAward(id, { to: 'nobody', charId: '', charName: '', xp: 5, credits: 0, note: '', from: 'x', at: 1 }), { code: 'permission-denied' });
  await assert.rejects(cloud.as('gm').sendAward(id, { to: 'ann', charId: 'c1', charName: 'M', xp: 5000, credits: 0, note: '', from: 'x', at: 1 }), { code: 'permission-denied' });
});

test('a campaign id or token can be told from an old table code', () => {
  assert.equal(Cloud.isCampaign('K7M2QX9P'), false);
  assert.equal(Cloud.isCampaign('a'.repeat(24)), true);
  const t = Cloud.newToken();
  assert.match(t, /^[0-9a-f-]{32,36}$/);
  assert.notEqual(t, Cloud.newToken());
});

test('a pasted invite gives its token, from a whole link or by itself', () => {
  const tok = 'Ab3-' + 'x'.repeat(36);
  const from = Cloud.table.tokenFrom;
  assert.equal(from('https://playstarwarsrpg.com/?join=' + tok), tok);
  assert.equal(from('  https://playstarwarsrpg.com/index.html?x=1&join=' + tok + '&y=2  '), tok);
  assert.equal(from('Join us! https://playstarwarsrpg.com/?join=' + tok), tok);
  assert.equal(from(tok), tok);
  assert.equal(from('https://playstarwarsrpg.com/'), '');
  assert.equal(from('https://playstarwarsrpg.com/?join=short'), '');
  assert.equal(from('hello there'), '');
  assert.equal(from(''), '');
});

// The app asks again for the campaign it last wanted the moment the seat is
// empty, before it has forgotten the choice itself.
test('ending or leaving a campaign yourself is not reported as being removed', async () => {
  const cloud = new FakeCloud();
  const { gm, id, link } = await campaign(cloud);
  const ann = person(cloud, 'ann', 'Ann', { id: 'c1', name: 'Mannix', wound: 0 });
  await joins(ann, link(), id);
  await ann.seat.leaveCampaign(id);
  assert.equal(await ann.seat.open(id), 'gone');
  assert.deepEqual(ann.gone, []);
  // Leaving is not for good: she joins again, and is told if she is removed.
  await joins(ann, link(), id);
  assert.equal(ann.view().table.role, 'player');
  await gm.seat.kick('ann');
  await tick();
  assert.equal(ann.gone.length, 1);
  await gm.seat.close();
  assert.equal(await gm.seat.open(id), 'gone');
  assert.deepEqual(gm.gone, []);
});
