'use strict';

// Cloud saves: sign in, and the same characters are on every device.
//
// The app stays local-first. The copy in this browser is the working copy,
// whether or not anyone is signed in and whether or not there is a signal;
// the cloud is kept in step with it. Signed out, nothing here runs and the
// app behaves exactly as it did before cloud saves existed.
//
// Three parts:
//   the engine    decides and carries out what to send and what to take
//                 (the decisions themselves are in sync.js). It knows nothing
//                 of Firebase or the page: it is handed a `local` (this
//                 device's characters), a `backend` (the cloud) and a `ui`.
//                 tests/cloud.test.js runs it with two pretend devices.
//   the backend   Firebase: sign-in with Google or an emailed link, and
//                 Firestore for storage. Loaded only when it is needed, so a
//                 signed-out visitor never downloads it.
//   the surface   start, sign in and out, status: what wizard.js calls.
//
// In Firestore, each signed-in person has
//   users/{uid}                    one small index document:
//                                    chars  {id: {rev, name, species, line}}
//                                    gone   {id: time it was deleted}
//   users/{uid}/characters/{id}    one document per character:
//                                    rev, name, species, line, and `data`,
//                                    the whole character as JSON text
// The index is all a device reads to learn what changed; a character's own
// document is read only when that character is wanted. firestore.rules lets
// each person read and write only their own.
//
// A table is a GM and the players who joined with its code:
//   tables/{code}                  name, gm (the GM's uid), gmName
//   tables/{code}/members/{uid}    what the whole table may see of a player:
//                                    name, character name, portrait, wounds,
//                                    strain and a few other numbers
//   tables/{code}/sheets/{uid}     the player's whole character, as JSON
//                                    text, for the GM and the player only
//   tables/{code}/awards/{id}      XP and credits the GM has sent a player,
//                                    waiting to be collected: the player's
//                                    device takes it (deleting it in the
//                                    same step, so it is only ever counted
//                                    once) and books it to the character
// A player's device rewrites its own two documents as the character
// changes; the GM's device listens. Knowing the code is the invitation.
const Cloud = (() => {
  const CONFIG = {
    apiKey: 'AIzaSyCTJp6C9wHLbdP9TEvXsxDi3qQ94zqOj7U',
    authDomain: 'playstarwarsrpg.firebaseapp.com',
    projectId: 'playstarwarsrpg',
    storageBucket: 'playstarwarsrpg.firebasestorage.app',
    messagingSenderId: '170516451194',
    appId: '1:170516451194:web:68a88db8ef235add0910c3',
  };
  const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const MAX_CHARS = 50;                       // characters one person may keep in the cloud
  const GONE_KEEP_MS = 180 * 24 * 3600e3;     // how long a deletion is remembered

  // ── The engine ────────────────────────────────────────────────────────
  // local    list() -> [{id, rev, working}], read(id), write(id, state),
  //          restamp(id, rev), remove(id), stash(state), entry(state),
  //          synced() / setSynced(map), blankWorking(), open(id)
  // backend  readIndex(), readChar(id), writeChar(id, meta, json, prune),
  //          deleteChar(id, at, prune)
  // ui       status(state, detail), conflict(info) -> 'mine' | 'theirs',
  //          note(text)
  function createEngine({ local, backend, ui, now = () => Date.now() }) {
    let index = { chars: {}, gone: {} };
    let chain = Promise.resolve();
    // One job at a time: a save that lands mid-sync waits its turn.
    const run = job => {
      const p = chain.then(job);
      chain = p.catch(() => {});
      return p;
    };
    const norm = raw => ({ chars: Object.assign({}, raw && raw.chars), gone: Object.assign({}, raw && raw.gone) });
    // Deletions old enough that every device has surely heard of them.
    const stale = () => Object.keys(index.gone).filter(id => now() - index.gone[id] > GONE_KEEP_MS);

    async function push(id, synced, report) {
      const st = local.read(id);
      if (!st || !st.rev) return;
      if (!Sync.fits(st)) { report.tooBig.push(local.entry(st).name); return; }
      if (!index.chars[id] && Object.keys(index.chars).length >= MAX_CHARS) { report.full = true; return; }
      const meta = Object.assign({ rev: st.rev }, local.entry(st));
      const prune = stale();
      await backend.writeChar(id, meta, JSON.stringify(Sync.pack(st)), prune);
      index.chars[id] = meta;
      delete index.gone[id];
      prune.forEach(k => delete index.gone[k]);
      synced[id] = st.rev;
      report.sent++;
    }
    async function fetchChar(id) {
      const doc = await backend.readChar(id);
      if (!doc || typeof doc.data !== 'string') return null;
      const st = JSON.parse(doc.data);
      st.id = id;
      st.rev = +doc.rev || +st.rev || 0;
      return st;
    }
    async function pull(id, synced, report) {
      const st = await fetchChar(id);
      if (!st) return;
      local.write(id, st);
      synced[id] = st.rev;
      report.taken++;
    }
    async function settle(id, synced, report) {
      const theirs = await fetchChar(id), mine = local.read(id);
      if (!theirs) return push(id, synced, report);
      if (!mine) return pull(id, synced, report);
      if (Sync.sameContent(mine, theirs)) {
        // Different stamps, same character: agree on the later stamp.
        if (mine.rev > theirs.rev) return push(id, synced, report);
        local.restamp(id, theirs.rev);
        synced[id] = theirs.rev;
        return;
      }
      const choice = await ui.conflict({ id, name: local.entry(mine).name, mine: mine.rev, theirs: theirs.rev });
      report.again = true;   // the copy set aside is a new character, to send on the next pass
      if (choice === 'theirs') {
        local.stash(mine);
        local.write(id, theirs);
        synced[id] = theirs.rev;
        report.taken++;
      } else {
        local.stash(theirs);
        local.restamp(id, Math.max(now(), theirs.rev + 1));
        await push(id, synced, report);
      }
    }

    // Bring this device and the cloud into step, every character.
    async function pass() {
      index = norm(await backend.readIndex());
      const synced = local.synced();
      const report = { sent: 0, taken: 0, tooBig: [], full: false, again: false };
      // Characters deleted on another device: gone here too, unless this
      // device changed them after the deletion. The working character is
      // never taken away; it simply stays on this device.
      const here = local.list().filter(l => {
        const at = index.gone[l.id];
        if (!at || l.rev > at) return true;
        if (!l.working) local.remove(l.id);
        delete synced[l.id];
        return false;
      }).filter(l => l.rev > 0);   // a blank, untouched character is not worth sending
      const there = Object.keys(index.chars).map(id => ({ id, rev: +index.chars[id].rev || 0 }));
      for (const row of Sync.plan(here, there, synced)) {
        if (row.action === 'same') synced[row.id] = row.local;
        else if (row.action === 'push') await push(row.id, synced, report);
        else if (row.action === 'pull') await pull(row.id, synced, report);
        else await settle(row.id, synced, report);
      }
      // Forget records of characters that are now nowhere.
      const known = new Set([...local.list().map(l => l.id), ...Object.keys(index.chars)]);
      Object.keys(synced).forEach(id => { if (!known.has(id)) delete synced[id]; });
      local.setSynced(synced);
      return report;
    }
    async function syncAll() {
      ui.status('syncing');
      try {
        let report = await pass();
        if (report.again) {
          const second = await pass();
          second.tooBig = report.tooBig.concat(second.tooBig);
          report = second;
        }
        // A device with nothing on it yet opens the character played last.
        if (local.blankWorking()) {
          const newest = Object.keys(index.chars).sort((a, b) => index.chars[b].rev - index.chars[a].rev)[0];
          if (newest) local.open(newest);
        }
        if (report.tooBig.length) ui.note(`${report.tooBig.join(', ')} is too large for a cloud save (its portrait, most likely) and stays on this device.`);
        if (report.full) ui.note(`The cloud holds ${MAX_CHARS} characters at most. Delete one you no longer need to make room.`);
        ui.status('synced', { at: now(), count: Object.keys(index.chars).length });
        return report;
      } catch (err) {
        ui.status(offline(err) ? 'offline' : 'error', { message: (err && err.message) || String(err) });
        throw err;
      }
    }
    const offline = err => (typeof navigator !== 'undefined' && navigator.onLine === false)
      || /unavailable|offline|network|failed to fetch/i.test((err && (err.code || err.message)) || '');

    // The working character changed: send it, unless the cloud's copy has
    // moved as well, in which case do the full pass (which will ask).
    async function pushWorking() {
      const w = local.list().find(l => l.working);
      if (!w || !w.rev) return;
      const synced = local.synced();
      if (synced[w.id] === w.rev) return;
      ui.status('syncing');
      try {
        // Look before writing: another device may have saved this character
        // since this one last heard from the cloud, and writing blind would
        // wipe that out without a word.
        index = norm(await backend.readIndex());
        const remote = index.chars[w.id];
        if (index.gone[w.id] && index.gone[w.id] >= w.rev) { ui.status('synced', { at: now(), count: Object.keys(index.chars).length }); return; }
        if (remote && remote.rev !== w.rev && remote.rev > (synced[w.id] || 0)) return await syncAll();
        const report = { sent: 0, taken: 0, tooBig: [], full: false };
        await push(w.id, synced, report);
        local.setSynced(synced);
        if (report.full) ui.note(`The cloud holds ${MAX_CHARS} characters at most. Delete one you no longer need to make room.`);
        ui.status('synced', { at: now(), count: Object.keys(index.chars).length });
      } catch (err) {
        ui.status(offline(err) ? 'offline' : 'error', { message: (err && err.message) || String(err) });
        throw err;
      }
    }

    // The cloud's index changed (another device saved or deleted): is there
    // anything in it this device has not got?
    function indexChanged(raw) {
      index = norm(raw);
      const synced = local.synced();
      const mineById = new Map(local.list().map(l => [l.id, l]));
      const news = Object.keys(index.chars).some(id => (+index.chars[id].rev || 0) > (synced[id] || 0)
          && (+index.chars[id].rev || 0) !== ((mineById.get(id) || {}).rev || 0))
        || Object.keys(index.gone).some(id => mineById.has(id) && !mineById.get(id).working && mineById.get(id).rev <= index.gone[id]);
      return news;
    }

    async function remove(id) {
      const at = now();
      const prune = stale();
      await backend.deleteChar(id, at, prune);
      delete index.chars[id];
      index.gone[id] = at;
      const synced = local.synced();
      delete synced[id];
      local.setSynced(synced);
    }

    return {
      syncAll: () => run(syncAll),
      pushWorking: () => run(pushWorking),
      remove: id => run(() => remove(id)),
      indexChanged,
      count: () => Object.keys(index.chars).length,
    };
  }

  // ── Tables ────────────────────────────────────────────────────────────
  // A join code: eight letters and digits, none of them easy to mistake for
  // another (no O or 0, no I, L or 1). Shown as XXXX-XXXX.
  const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  function newCode(rand) {
    const r = rand || Math.random;
    let out = '';
    for (let i = 0; i < 8; i++) out += CODE_CHARS[Math.floor(r() * CODE_CHARS.length)];
    return out;
  }
  const tidyCode = code => String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const showCode = id => (id ? id.slice(0, 4) + '-' + id.slice(4) : '');

  // One person's seat at a table, on one device.
  //   backend   createTable, getTable, getMember, join, publish, leave,
  //             removeMember, closeTable, watchMembers, watchSheet,
  //             sendAward, watchAwards, claimAward, cancelAward
  //   me        {uid, name}
  //   local     card() -> { member: {...}, sheet: json }: what this device's
  //             character shows the table; has(charId) -> whether this
  //             device holds that character; receive(award): book it
  //   ui        changed() when the view changes, note(text)
  //   remember  get() / set({id, role} | null): the table to return to
  function createTable({ backend, me, local, ui, remember, rand }) {
    let table = null;      // {id, name, role: 'gm' | 'player', gmName}
    let members = [], awards = [];
    let unwatch = null, unwatchAwards = null, sent = '', sentFace = null;
    const claiming = new Set();
    const GONE = 'You are no longer at that table: the GM removed you or closed it.';
    const byName = (a, b) => String(a.charName || '').localeCompare(String(b.charName || ''));
    function stop() {
      if (unwatch) { unwatch(); unwatch = null; }
      if (unwatchAwards) { unwatchAwards(); unwatchAwards = null; }
    }
    function drop(why) {
      stop();
      table = null; members = []; awards = []; sent = ''; sentFace = null;
      remember.set(null);
      ui.changed();
      if (why) ui.note(why);
    }
    function watch() {
      stop();
      const at = table.id;
      unwatch = backend.watchMembers(at, list => {
        if (!table || table.id !== at) return;
        members = list.slice().sort(byName);
        // A player whose seat is gone was removed, or the table was closed.
        // (The cloud may say so by sending the list without them, or by
        // refusing to send it at all; either way the player hears the same.)
        if (table.role === 'player' && !list.some(m => m.uid === me.uid)) { drop(GONE); return; }
        ui.changed();
      }, () => { if (table && table.id === at) drop(table.role === 'gm' ? 'That table is no longer there.' : GONE); });
      // Awards: the GM follows every one still waiting; a player follows
      // those sent to them, and collects each as it arrives.
      unwatchAwards = backend.watchAwards(at, table.role === 'gm' ? null : me.uid, list => {
        if (!table || table.id !== at) return;
        awards = list.slice().sort((a, b) => (a.at || 0) - (b.at || 0));
        if (table.role === 'gm') { ui.changed(); return; }
        awards.forEach(a => collect(at, a));
      });
    }
    // Take one award, if this device holds the character it is for. Taking
    // it deletes it in the same step, so when two of the player's devices
    // both see it, only one of them books it.
    async function collect(at, a) {
      if (claiming.has(a.id) || !local.has || !local.has(a.charId)) return;
      claiming.add(a.id);
      try {
        const got = await backend.claimAward(at, a.id);
        if (got) local.receive(Object.assign({ id: a.id }, got));
      } catch (e) {
        claiming.delete(a.id);   // try again when the list next changes
      }
    }
    function sit(t, role) {
      table = { id: t.id, name: t.name || 'Table', role, gmName: t.gmName || 'the GM' };
      remember.set({ id: t.id, role });
      watch();
      ui.changed();
    }
    // What to send: the whole card the first time, then only what changed
    // (the portrait is the bulk of it, and rarely changes).
    function patch(card) {
      const m = Object.assign({}, card.member, { name: me.name || 'Player' });
      if (m.portrait === sentFace) delete m.portrait;
      return m;
    }
    const mark = card => { sent = card.sheet + JSON.stringify(card.member); sentFace = card.member.portrait; };

    async function create(name) {
      const title = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      if (!title) throw new Error('Give the table a name.');
      const id = newCode(rand);
      await backend.createTable(id, title, me.name || 'the GM');
      sit({ id, name: title, gmName: me.name }, 'gm');
      return id;
    }
    async function join(code) {
      const id = tidyCode(code);
      if (id.length !== 8) throw new Error('A table code has 8 letters and numbers, like K7M2-QX9P.');
      const t = await backend.getTable(id);
      if (!t) throw new Error('No table has that code. Check it with your GM.');
      if (t.gm === me.uid) { sit(Object.assign({ id }, t), 'gm'); return 'gm'; }
      const card = local.card();
      sentFace = null;
      await backend.join(id, t.name, Object.assign(patch(card), { joined: Date.now() }), card.sheet);
      mark(card);
      sit(Object.assign({ id }, t), 'player');
      return 'player';
    }
    // Back to the table this device was last at, if it is still there and
    // (for a player) the seat still is.
    async function resume() {
      const r = remember.get();
      if (!r || !r.id) return;
      const t = await backend.getTable(r.id);
      if (!t) { remember.set(null); return; }
      if (t.gm === me.uid) { sit(Object.assign({ id: r.id }, t), 'gm'); return; }
      // No seat any more (removed while away): do not sit back down.
      const mine = await backend.getMember(r.id, me.uid).catch(() => null);
      if (!mine) { remember.set(null); return; }
      sit(Object.assign({ id: r.id }, t), 'player');
      await publish();
    }
    // The character changed: show the table, if what it sees is different.
    async function publish() {
      if (!table || table.role !== 'player') return false;
      const card = local.card();
      if (card.sheet + JSON.stringify(card.member) === sent) return false;
      await backend.publish(table.id, patch(card), card.sheet);
      mark(card);
      return true;
    }
    async function leave() {
      if (!table) return;
      const id = table.id, role = table.role;
      stop();
      if (role === 'player') await backend.leave(id);
      drop();
    }
    async function close() {
      if (!table || table.role !== 'gm') return;
      const id = table.id, who = members.map(m => m.uid), waiting = awards.map(a => a.id);
      stop();
      await backend.closeTable(id, who, waiting);
      drop();
    }
    // The GM sends XP and credits to one or more players. Each gets their own
    // award, for the character they are playing at the table.
    async function award(uids, xp, credits, note) {
      if (!table || table.role !== 'gm') throw new Error('Only the GM can give awards.');
      const whole = v => (v === '' || v == null ? 0 : Number(v));
      const x = whole(xp), c = whole(credits);
      if (!Number.isInteger(x) || x < 0 || x > 1000) throw new Error('XP must be a whole number from 0 to 1,000.');
      if (!Number.isInteger(c) || c < 0 || c > 1000000) throw new Error('Credits must be a whole number from 0 to 1,000,000.');
      if (!x && !c) throw new Error('Enter some XP or credits to give.');
      const to = members.filter(m => (uids || []).includes(m.uid));
      if (!to.length) throw new Error('Choose who gets it.');
      const words = String(note || '').replace(/\s+/g, ' ').trim().slice(0, 120);
      for (const m of to) {
        await backend.sendAward(table.id, { to: m.uid, charId: String(m.charId || ''), charName: String(m.charName || '').slice(0, 80),
          xp: x, credits: c, note: words, from: (me.name || 'the GM').slice(0, 80), at: Date.now() });
      }
      return to.length;
    }
    async function cancelAward(awardId) {
      if (table && table.role === 'gm') await backend.cancelAward(table.id, awardId);
    }
    async function remove(uid) {
      if (table && table.role === 'gm') await backend.removeMember(table.id, uid);
    }
    // The GM reading one player's whole sheet, live. Gives back a function
    // that stops it.
    function openSheet(uid, cb) {
      if (!table || table.role !== 'gm') return () => {};
      return backend.watchSheet(table.id, uid, cb);
    }
    return {
      create, join, resume, publish, leave, close, remove, openSheet, stop, award, cancelAward,
      view: () => ({ table, members, me: me.uid, awards: table && table.role === 'gm' ? awards : [] }),
    };
  }

  // ── Firebase ──────────────────────────────────────────────────────────
  let sdk = null;
  function loadSdk() {
    if (sdk) return sdk;
    const one = file => new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = SDK + file;
      s.onload = ok;
      s.onerror = () => fail(new Error('offline: could not reach the cloud service'));
      document.head.appendChild(s);
    });
    sdk = one('firebase-app-compat.js')
      .then(() => one('firebase-auth-compat.js'))
      .then(() => one('firebase-firestore-compat.js'))
      .catch(err => { sdk = null; throw err; });
    return sdk;
  }
  function firebaseBackend(db, uid) {
    const FV = firebase.firestore.FieldValue;
    const mine = db.collection('users').doc(uid);
    const chars = mine.collection('characters');
    const tables = db.collection('tables');
    const forget = prune => Object.fromEntries((prune || []).map(id => [id, FV.delete()]));
    return {
      async readIndex() { const s = await mine.get(); return s.exists ? s.data() : {}; },
      async readChar(id) { const s = await chars.doc(id).get(); return s.exists ? s.data() : null; },
      async writeChar(id, meta, json, prune) {
        const b = db.batch();
        b.set(chars.doc(id), Object.assign({}, meta, { data: json, updated: FV.serverTimestamp() }));
        b.set(mine, { chars: { [id]: meta }, gone: Object.assign(forget(prune), { [id]: FV.delete() }), updated: FV.serverTimestamp() }, { merge: true });
        await b.commit();
      },
      async deleteChar(id, at, prune) {
        const b = db.batch();
        b.delete(chars.doc(id));
        b.set(mine, { chars: { [id]: FV.delete() }, gone: Object.assign(forget(prune), { [id]: at }), updated: FV.serverTimestamp() }, { merge: true });
        await b.commit();
      },
      // Tell `cb` whenever the index changes on the server (not for this
      // device's own writes still on their way up).
      watchIndex(cb) {
        return mine.onSnapshot(s => { if (!s.metadata.hasPendingWrites) cb(s.exists ? s.data() : {}); }, () => {});
      },

      // Tables. The person's index also lists the tables they are at, so
      // another of their devices can find its way back.
      async createTable(id, name, gmName) {
        const b = db.batch();
        b.set(tables.doc(id), { name, gm: uid, gmName, created: FV.serverTimestamp() });
        b.set(mine, { tables: { [id]: { name, role: 'gm' } }, updated: FV.serverTimestamp() }, { merge: true });
        await b.commit();
      },
      async getTable(id) { const s = await tables.doc(id).get(); return s.exists ? s.data() : null; },
      async getMember(id, who) { const s = await tables.doc(id).collection('members').doc(who).get(); return s.exists ? s.data() : null; },
      async join(id, name, member, sheet) {
        const b = db.batch();
        b.set(tables.doc(id).collection('members').doc(uid), Object.assign({}, member, { updated: FV.serverTimestamp() }));
        b.set(tables.doc(id).collection('sheets').doc(uid), { data: sheet, updated: FV.serverTimestamp() });
        b.set(mine, { tables: { [id]: { name, role: 'player' } }, updated: FV.serverTimestamp() }, { merge: true });
        await b.commit();
      },
      async publish(id, member, sheet) {
        const b = db.batch();
        b.set(tables.doc(id).collection('members').doc(uid), Object.assign({}, member, { updated: FV.serverTimestamp() }), { merge: true });
        b.set(tables.doc(id).collection('sheets').doc(uid), { data: sheet, updated: FV.serverTimestamp() });
        await b.commit();
      },
      async leave(id) {
        const b = db.batch();
        b.delete(tables.doc(id).collection('members').doc(uid));
        b.delete(tables.doc(id).collection('sheets').doc(uid));
        b.set(mine, { tables: { [id]: FV.delete() }, updated: FV.serverTimestamp() }, { merge: true });
        await b.commit();
      },
      async removeMember(id, who) {
        const b = db.batch();
        b.delete(tables.doc(id).collection('members').doc(who));
        b.delete(tables.doc(id).collection('sheets').doc(who));
        await b.commit();
      },
      // Seats and waiting awards first, the table last: the rules know the
      // GM by the table.
      async closeTable(id, who, waiting) {
        const b = db.batch();
        (who || []).forEach(w => {
          b.delete(tables.doc(id).collection('members').doc(w));
          b.delete(tables.doc(id).collection('sheets').doc(w));
        });
        (waiting || []).forEach(a => b.delete(tables.doc(id).collection('awards').doc(a)));
        b.delete(tables.doc(id));
        b.set(mine, { tables: { [id]: FV.delete() }, updated: FV.serverTimestamp() }, { merge: true });
        await b.commit();
      },
      watchMembers(id, cb, gone) {
        return tables.doc(id).collection('members').onSnapshot(
          s => cb(s.docs.map(d => Object.assign({ uid: d.id }, d.data()))), () => gone && gone());
      },
      watchSheet(id, who, cb) {
        return tables.doc(id).collection('sheets').doc(who).onSnapshot(s => cb(s.exists ? s.data().data : null), () => cb(null));
      },
      async sendAward(id, award) { await tables.doc(id).collection('awards').add(award); },
      // All waiting awards (to = null, for the GM) or those for one player.
      watchAwards(id, to, cb) {
        const all = tables.doc(id).collection('awards');
        return (to ? all.where('to', '==', to) : all).onSnapshot(
          s => cb(s.docs.map(d => Object.assign({ id: d.id }, d.data()))), () => {});
      },
      // Read and delete in one step: whoever deletes it first has it.
      async claimAward(id, aid) {
        const ref = tables.doc(id).collection('awards').doc(aid);
        return db.runTransaction(async tx => {
          const s = await tx.get(ref);
          if (!s.exists) return null;
          tx.delete(ref);
          return s.data();
        });
      },
      async cancelAward(id, aid) { await tables.doc(id).collection('awards').doc(aid).delete(); },
    };
  }

  // ── The surface ───────────────────────────────────────────────────────
  // hooks (from wizard.js): local(uid) -> the engine's `local`, conflict(info),
  // note(text), askEmail() -> Promise<string>, and nothing else.
  const WANT_KEY = 'sw_cloud';             // 'on' once this device has signed in: reconnect on the next visit
  const EMAIL_KEY = 'sw_cloud_email';      // the address a sign-in link was sent to, until the link is used
  const SAVE_DELAY_MS = 3000;
  const TABLE_KEY = 'sw_table';            // { uid, id, role }: the table this device was last at
  let hooks = null, auth = null, db = null, engine = null, unwatch = null, seat = null;
  let user = null, state = { state: 'out' }, saveTimer = 0, passTimer = 0;
  const watchers = [], tableWatchers = [];
  const tableChanged = () => tableWatchers.forEach(cb => { try { cb(); } catch (e) {} });
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode: sign-in lasts this visit only */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  function setStatus(s, detail) {
    state = Object.assign({ state: s }, detail || {});
    watchers.forEach(cb => { try { cb(status()); } catch (e) {} });
  }
  const status = () => Object.assign({}, state, { user });
  const problem = err => {
    const code = (err && err.code) || '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return '';
    if (code === 'auth/popup-blocked') return 'Your browser blocked the sign-in window. Allow pop-ups for this site, or use the email link instead.';
    if (code === 'auth/invalid-email') return 'That does not look like an email address.';
    if (code === 'auth/invalid-action-code' || code === 'auth/expired-action-code') return 'That sign-in link has expired or was already used. Ask for a new one.';
    if (code === 'auth/network-request-failed' || /offline/i.test((err && err.message) || '')) return 'No connection to the cloud just now. Your characters are safe on this device.';
    if (code === 'auth/unauthorized-domain') return 'This address is not allowed to sign in. Open the site at playstarwarsrpg.com.';
    return 'Sign-in did not work: ' + ((err && err.message) || code || 'unknown error');
  };

  // Load the service and learn whether anyone is signed in. Asked for more
  // than once, it is still done once.
  let connecting = null;
  function connect() {
    if (connecting) return connecting;
    connecting = loadSdk().then(() => {
      if (!firebase.apps.length) firebase.initializeApp(CONFIG);
      auth = firebase.auth();
      db = firebase.firestore();
      return new Promise(ready => {
        let first = true;
        auth.onAuthStateChanged(u => { onUser(u); if (first) { first = false; ready(); } });
      });
    }).catch(err => { connecting = null; throw err; });
    return connecting;
  }
  // Settings is open: get the service ready now, so that a tap on Sign in
  // opens Google's window at once (a browser blocks a window that opens
  // long after the tap that asked for it).
  function warm() { connect().catch(() => {}); }
  let faking = false;   // a test has put a pretend person in the seat (see pretend)
  function onUser(u) {
    if (faking) return;
    if (!u) { begin(null); return; }
    store.set(WANT_KEY, 'on');
    begin({ uid: u.uid, name: u.displayName || '', email: u.email || '' }, firebaseBackend(db, u.uid));
  }
  // Someone is signed in (or nobody is): start, or stop, everything that
  // works for them. The backend is Firebase, except in tests.
  function begin(who, backend) {
    if (unwatch) { unwatch(); unwatch = null; }
    if (seat) { seat.stop(); seat = null; }
    clearTimeout(saveTimer); clearTimeout(passTimer);
    engine = null;
    user = who;
    if (!who) { setStatus('out'); tableChanged(); return; }
    seat = createTable({
      backend, me: who, local: { card: hooks.card, has: hooks.hasChar, receive: hooks.receive },
      ui: { changed: tableChanged, note: hooks.note },
      remember: {
        get() { try { const v = JSON.parse(store.get(TABLE_KEY)); return v && v.uid === who.uid ? v : null; } catch (e) { return null; } },
        set(v) { if (v) store.set(TABLE_KEY, JSON.stringify(Object.assign({ uid: who.uid }, v))); else store.del(TABLE_KEY); },
      },
    });
    seat.resume().catch(() => {});
    tableChanged();
    engine = createEngine({
      local: hooks.local(who.uid), backend,
      ui: { status: setStatus, conflict: hooks.conflict, note: hooks.note },
    });
    const mine = engine;
    // The first pass, then follow the cloud: when another device saves, take it.
    mine.syncAll().catch(() => {}).then(() => {
      if (engine !== mine) return;
      unwatch = backend.watchIndex(raw => {
        if (engine !== mine || !mine.indexChanged(raw)) return;
        clearTimeout(passTimer);
        passTimer = setTimeout(() => mine.syncAll().catch(() => {}), 600);
      });
    });
  }

  // An emailed sign-in link brings the player back to the page with a code
  // in the address. Finish the sign-in, then tidy the address.
  const linkInAddress = () => typeof location !== 'undefined' && /[?&]oobCode=/.test(location.search) && /[?&]mode=signIn/.test(location.search);
  async function finishLink() {
    if (!auth.isSignInWithEmailLink(location.href)) return;
    let email = store.get(EMAIL_KEY);
    if (!email) email = await hooks.askEmail();   // the link was opened on a different device
    if (!email) return;
    await auth.signInWithEmailLink(email.trim(), location.href);
    store.del(EMAIL_KEY);
    history.replaceState(null, '', location.pathname);
  }

  function start(h) {
    hooks = h;
    if (store.get(WANT_KEY) !== 'on' && !linkInAddress()) { setStatus('out'); return; }
    setStatus('loading');
    connect().then(finishLink).catch(err => {
      const msg = problem(err);
      setStatus(/connection/.test(msg) ? 'offline' : 'out', { message: msg });
      if (linkInAddress() && msg) hooks.note(msg);
    });
    // Back in range: reconnect, or send what was saved while out of it.
    window.addEventListener('online', () => {
      if (!auth) connect().catch(() => {});
      else if (engine) engine.syncAll().catch(() => {});
    });
    // Leaving the page: send a pending save now, without waiting for the timer.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && saveTimer && engine) {
        clearTimeout(saveTimer); saveTimer = 0;
        engine.pushWorking().catch(() => {});
        if (seat) seat.publish().catch(() => {});
      }
    });
  }
  async function signInGoogle() {
    setStatus('loading');
    try {
      await connect();
      if (!user) await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
    } catch (err) {
      if (!user) setStatus('out');
      const msg = problem(err);
      if (msg) hooks.note(msg);
    }
  }
  async function sendLink(email) {
    const to = String(email || '').trim();
    if (!/^\S+@\S+\.\S+$/.test(to)) { hooks.note('Type the email address to send the sign-in link to.'); return false; }
    setStatus('loading');
    try {
      await connect();
      await auth.sendSignInLinkToEmail(to, { url: location.origin + location.pathname, handleCodeInApp: true });
      store.set(EMAIL_KEY, to);
      setStatus('out', { sentTo: to });
      return true;
    } catch (err) {
      setStatus('out');
      const msg = problem(err);
      if (msg) hooks.note(msg);
      return false;
    }
  }
  async function signOut() {
    if (!auth) return;
    // Send anything still waiting, so the cloud has this device's last word.
    if (saveTimer && engine) { clearTimeout(saveTimer); saveTimer = 0; await engine.pushWorking().catch(() => {}); }
    store.del(WANT_KEY);
    await auth.signOut();
  }
  // wizard.js saveState: the working character changed.
  function changed() {
    if (!engine) return;
    if (state.state === 'synced') setStatus('pending', { count: state.count });
    clearTimeout(saveTimer);
    const mine = engine;
    saveTimer = setTimeout(() => {
      saveTimer = 0;
      if (engine !== mine) return;
      mine.pushWorking().catch(() => {});
      if (seat) seat.publish().catch(() => {});
    }, SAVE_DELAY_MS);
  }
  // A saved character was deleted on this device: delete the cloud's copy.
  function removed(id) { if (engine) engine.remove(id).catch(() => {}); }
  function syncNow() { return engine ? engine.syncAll().catch(() => {}) : Promise.resolve(); }
  function onStatus(cb) { watchers.push(cb); }

  // Tables, as wizard.js sees them. Every call that talks to the cloud
  // gives a promise that fails with a message fit to show the player.
  const needSeat = () => { if (!seat) throw new Error('Sign in first to use tables.'); return seat; };
  const fair = err => {
    const code = (err && err.code) || '';
    if (code === 'permission-denied') return new Error('The cloud refused that. You may no longer be at this table.');
    if (code === 'unavailable' || /offline|network|fetch/i.test((err && err.message) || '')) return new Error('No connection to the cloud just now. Try again in a moment.');
    return err instanceof Error ? err : new Error(String(err));
  };
  const act = fn => (...args) => Promise.resolve().then(() => fn(needSeat(), ...args)).catch(err => { throw fair(err); });
  const table = {
    view: () => (seat ? seat.view() : { table: null, members: [], me: user && user.uid }),
    create: act((t, name) => t.create(name)),
    join: act((t, code) => t.join(code)),
    leave: act(t => t.leave()),
    close: act(t => t.close()),
    remove: act((t, uid) => t.remove(uid)),
    award: act((t, uids, xp, credits, note) => t.award(uids, xp, credits, note)),
    cancelAward: act((t, id) => t.cancelAward(id)),
    openSheet: (uid, cb) => (seat ? seat.openSheet(uid, cb) : () => {}),
    onChange(cb) { tableWatchers.push(cb); },
    showCode,
    link: id => (typeof location !== 'undefined' ? location.origin + location.pathname : '') + '?table=' + id,
    // A join link was opened: the code in the address, once.
    invited() {
      if (typeof location === 'undefined') return '';
      const m = /[?&]table=([A-Za-z0-9-]{8,9})(?:&|$)/.exec(location.search);
      if (!m) return '';
      history.replaceState(null, '', location.pathname);
      return tidyCode(m[1]);
    },
  };
  // For tests on this machine only: act as a signed-in person with a
  // pretend cloud. Refused anywhere but localhost.
  function pretend(who, backend) {
    if (typeof location === 'undefined' || !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return false;
    faking = true;   // the real sign-in state no longer decides who is here
    begin(who, backend);
    return true;
  }

  return { start, warm, status, onStatus, signInGoogle, sendLink, signOut, changed, removed, syncNow, table, pretend,
           createEngine, createTable, newCode, tidyCode, showCode, MAX_CHARS };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Cloud;
