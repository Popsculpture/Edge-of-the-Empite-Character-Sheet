'use strict';
// The Game Master's job board (app/gmjobs.js, data/jobs.js) and the posted
// jobs a table shares.

const test = require('node:test');
const assert = require('node:assert/strict');

global.window = global.window || {};
require('../data/jobs.js');
require('../data/adversaries.js');
global.SW = global.window.SW;
const GMJobs = require('../app/gmjobs.js');
const Cloud = require('../app/cloud.js');
const { FakeCloud } = require('./fake-cloud.js');

const tick = async (n = 4) => { for (let i = 0; i < n; i++) await new Promise(r => setTimeout(r, 0)); };

test('every table is full and every opposition names real adversaries', () => {
  const T = SW.jobTables;
  for (const [k, t] of Object.entries(T)) assert.equal(t.rows.length, 12, k);
  const names = new Set(SW.adversaries.map(a => a.name));
  for (const row of T.opposition.rows) for (const f of row.foes) assert.ok(names.has(f.name), f.name);
});

test('rolling leaves locked rows alone; a job keeps secrets from the crew', () => {
  const d = GMJobs.tidyDraft(null);
  d.client = 3; d.locks.client = true;
  GMJobs.roll(d, null, () => 0.999);
  assert.deepEqual([d.client, d.job, d.complication], [3, 11, 11]);
  GMJobs.roll(d, 'job', () => 0);
  assert.equal(d.job, 0);
  d.band = 2;
  GMJobs.rollPay(d, () => 0);
  assert.equal(d.pay, 6000);
  GMJobs.rollPay(d, () => 0.999);
  assert.equal(d.pay, 12000);
  const job = GMJobs.jobFromDraft(d, 'j1');
  assert.match(job.title, /^Smuggling run: /);
  assert.ok(job.opposition && job.complication && job.foes.length);
  const pub = GMJobs.publicDoc(Object.assign(job, { notes: 'secret' }));
  assert.deepEqual(Object.keys(pub).sort(), ['at', 'brief', 'client', 'job', 'paidNote', 'pay', 'site', 'status', 'title']);
  assert.ok(!JSON.stringify(pub).includes(job.complication));
});

test('the split is even, and the remainder is reported', () => {
  assert.deepEqual(GMJobs.split(1000, 3), { each: 333, left: 1 });
  assert.deepEqual(GMJobs.split(1000, 0), { each: 0, left: 1000 });
});

test('paying part-way and finishing later pays nobody twice', async () => {
  const sent = [];
  let fail = 'bo';
  global.GM = { save: () => {}, get: () => ({}) };
  GMJobs.init({
    award: async ([uid]) => { if (uid === fail) throw new Error('offline'); sent.push(uid); },
    notice: () => {}, redraw: () => {}, table: () => null,
  });
  const job = GMJobs.tidy([{ id: 'j', title: 'Run', pay: 900, share: { each: 300, xp: 5 } }])[0];
  assert.equal(await GMJobs.payOut(job, ['ann', 'bo', 'cy']), false);
  assert.deepEqual([job.status, job.paidTo], ['open', ['ann']]);
  fail = '';
  assert.equal(await GMJobs.payOut(job, ['ann', 'bo', 'cy']), true);
  assert.deepEqual(sent, ['ann', 'bo', 'cy']);
  assert.deepEqual([job.status, job.paid.n, job.paid.each], ['paid', 3, 300]);
  assert.equal(await GMJobs.payOut(job, ['ann']), false, 'a paid job is not paid again');
  assert.equal(sent.length, 3);
  assert.match(GMJobs.publicDoc(job).paidNote, /300 credits and 5 XP each/);
});

test('a posted job reaches the players, and only the GM writes it', async () => {
  const cloud = new FakeCloud();
  const seat = (uid, name) => {
    let saved = null;
    return Cloud.createTable({
      backend: cloud.as(uid), me: { uid, name },
      local: { card: () => ({ member: { charId: 'c-' + uid, charName: name }, sheet: '{}' }), has: () => false, receive: () => {} },
      ui: { changed: () => {}, note: () => {} },
    });
  };
  const gm = seat('gm', 'GM'), ann = seat('ann', 'Ann');
  const code = await gm.create('Table');
  await tick();
  await ann.joinInvite(gm.view().invite);
  await ann.open(code);
  await tick();
  await gm.putJob('j1', { title: 'Run', pay: 500, status: 'open', opposition: 'secret', notes: 'secret' });
  await tick();
  const got = ann.view().shared.jobs;
  assert.deepEqual(got.map(j => [j.id, j.title, j.pay]), [['j1', 'Run', 500]]);
  assert.ok(!JSON.stringify(got).includes('secret'));
  await assert.rejects(ann.putJob('j2', { title: 'x' }), /Only the GM/);
  await assert.rejects(cloud.as('ann').setShared(code, 'jobs', 'j1', { title: 'Mine', pay: 9999 }, true), { code: 'permission-denied' });
  await assert.rejects(cloud.as('ann').deleteShared(code, 'jobs', 'j1'), { code: 'permission-denied' });
  await gm.dropJob('j1');
  await tick();
  assert.equal(ann.view().shared.jobs.length, 0);
});

test('a bounty is a job with a target, and the crew gets the target', async () => {
  const FACE = 'data:image/jpeg;base64,' + 'A'.repeat(400);
  global.GM = { save: () => {}, get: () => ({}), dossiers: () => [{ id: 'd1', name: 'Garo Venn', face: FACE }] };
  const d = GMJobs.tidyDraft({ kind: 'bounty', tname: 'Garo Venn', twhy: 'Skipped on a debt', tterms: 'alive', tfrom: 'd1', site: 2, job: 5, pay: 4000 });
  assert.deepEqual([d.kind, d.tterms, d.tfrom, d.tface], ['bounty', 'alive', 'd1', '']);
  const job = GMJobs.jobFromDraft(d, 'b1');
  assert.deepEqual([job.kind, job.title, job.tname], ['bounty', 'Bounty: Garo Venn', 'Garo Venn']);
  assert.match(job.job, /^Find Garo Venn and bring them in alive\.$/, 'the task is the target and the terms, not the Job table');
  const pub = GMJobs.publicDoc(job);
  assert.deepEqual([pub.kind, pub.tname, pub.twhy, pub.tterms], ['bounty', 'Garo Venn', 'Skipped on a debt', 'alive']);
  assert.equal(pub.tface, FACE, 'with no picture of its own, the dossier\'s goes out');
  // Nothing else is trusted as a picture, and unknown terms fall back.
  const odd = GMJobs.tidy([{ id: 'b2', kind: 'bounty', tface: 'javascript:alert(1)', tterms: 'nope', tname: 'x'.repeat(90) }])[0];
  assert.deepEqual([odd.tface, odd.tterms, odd.tname.length], ['', 'either', 60]);
  assert.equal(GMJobs.tidy([{ id: 'b3', kind: 'bounty', tface: 'data:image/png;base64,' + 'A'.repeat(50000) }])[0].tface, '', 'too big to share');
  // A plain job says nothing about a target, so it reads as it always has.
  assert.ok(!('kind' in GMJobs.publicDoc(GMJobs.tidy([{ id: 'p', title: 'Run' }])[0])));

  const cloud = new FakeCloud();
  const seat = (uid, name) => Cloud.createTable({
    backend: cloud.as(uid), me: { uid, name },
    local: { card: () => ({ member: { charId: 'c-' + uid, charName: name }, sheet: '{}' }), has: () => false, receive: () => {} },
    ui: { changed: () => {}, note: () => {} },
  });
  const gm = seat('gm', 'GM'), ann = seat('ann', 'Ann');
  const code = await gm.create('Table');
  await tick();
  await ann.joinInvite(gm.view().invite);
  await ann.open(code);
  await tick();
  await gm.putJob('b1', Object.assign({}, pub, { tface: 'not a picture', opposition: 'secret' }));
  await gm.putJob('p1', { title: 'Run', pay: 500, tname: 'left out', tface: FACE });
  await tick();
  const got = ann.view().shared.jobs;
  const b = got.find(j => j.id === 'b1'), p = got.find(j => j.id === 'p1');
  assert.deepEqual([b.kind, b.tname, b.tterms, b.tface], ['bounty', 'Garo Venn', 'alive', '']);
  assert.ok(!('kind' in p) && !('tname' in p) && !('tface' in p), 'a plain job carries no target');
  await assert.rejects(cloud.as('gm').setShared(code, 'jobs', 'b9', { title: 'x', client: '', job: '', site: '', brief: '', paidNote: '', pay: 1, status: 'open', at: 1, kind: 'bounty', tterms: 'whenever' }, false), { code: 'permission-denied' });
});
