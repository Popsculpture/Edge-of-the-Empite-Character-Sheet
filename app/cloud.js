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
//   tables/{code}/cards/{uid}      the party card: the part of it the other
//                                  players may read (Sync.card), as JSON
//                                    text, for the GM and the player only
//   tables/{code}/state/{doc}      what the table shares: destiny {light,
//                                    dark}, initiative {round, cur}, session
//                                    {roll, at} (the Obligation or Duty roll),
//                                    rules {features, rules, at} (what the GM
//                                    switched on or off: app/camprules.js),
//                                    map and pings {list, at} (the points of
//                                    interest the GM has shown: app/gmmap.js)
//   tables/{code}/initiative/{id}  one slot each: a player's own (id = uid)
//                                    or one the GM added
//   tables/{code}/vehicles/{id}    a ship a player shares (id = uid_entry):
//                                    its state, and who sits where (crew)
//   tables/{code}/companions/{id}  a droid or beast a player shares
//   tables/{code}/requests/{id}    asking an owner to refit, rename or note
//                                    a shared ship or companion
//   tables/{code}/awards/{id}      XP and credits the GM has sent a player,
//                                    waiting to be collected: the player's
//                                    device takes it (deleting it in the
//                                    same step, so it is only ever counted
//                                    once) and books it to the character
//   tables/{code}/calls/{id}       a check the GM calls for, one per player:
//                                    the player's device answers it once with
//                                    the roll; the GM clears it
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

  // ── Campaigns ─────────────────────────────────────────────────────────
  // A campaign is a GM and the players who joined it with its invite link.
  // It lasts until the GM ends it; nobody opens or closes it to play. In the
  // cloud it is still called a table, the name it had when tables were
  // joined with a short code for one evening. Those had 8-letter ids; a
  // campaign's id is longer, and its invitation is a separate, long, random
  // token, so the link can be replaced without moving the campaign.
  const isCampaign = id => typeof id === 'string' && id.length >= 20 && id.length <= 64;
  const isToken = t => typeof t === 'string' && /^[A-Za-z0-9-]{30,64}$/.test(t);
  // Random enough for an invitation, from the browser's own random numbers.
  function newToken() {
    const c = typeof crypto !== 'undefined' ? crypto : null;
    if (c && c.randomUUID) return c.randomUUID();
    const b = new Uint8Array(16);
    if (c && c.getRandomValues) c.getRandomValues(b);
    else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    return [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const newCampaignId = () => newToken().replace(/-/g, '').slice(0, 24);
  const DEAD_LINK = 'This invite link doesn\'t work anymore. Ask your GM for a new one.';
  const denied = e => !!e && e.code === 'permission-denied';

  // One person's seat at a campaign, on one device. A device sits at one
  // campaign at a time (the app says which, with open); the person may be in
  // several.
  //   backend   createTable, getTable, renameTable, nameInvite, noteTable,
  //             getMember, getInvite, setInvite,
  //             readInvite, joinCampaign, publish, resetSeat, leave, kick,
  //             unblock, forget, closeTable, watchMembers, watchSheet,
  //             watchInvite, watchBlocks, readShared, sendAward,
  //             watchAwards, claimAward, cancelAward
  //   me        {uid, name}
  //   local     card() -> { member: {...}, sheet: json }: what this device's
  //             character shows the table; has(charId) -> whether this
  //             device holds that character; receive(award): book it
  //             shares() -> {vehicles: [{entryId, doc}], companions: [...]}:
  //             what this player is sharing; merge(kind, entryId, live):
  //             another player changed a shared ship; apply(req): a change
  //             the owner allowed; ask(req) -> 'allow' | 'refuse' | null:
  //             put a new request to the owner
  //   ui        changed() when the view changes, note(text),
  //             gone(id, name, role): this person is no longer in a
  //             campaign (removed, blocked, or the GM ended it)
  const SHARED = ['state', 'initiative', 'vehicles', 'companions', 'requests', 'jobs'];
  const MESSAGES = 100;           // how many HoloNet messages a device keeps to hand
  // Items in an award: Market items by key ({cat: 'weapon' | 'armor' | 'gear',
  // key, name, qty}), or story items the GM types in ({cat: 'story', name,
  // text, qty}), or a person for the player's Contacts ({cat: 'contact',
  // name, text}). Anything else is left out. Also run by the player's app on
  // what arrives, since the rules can only count the list.
  const AWARD_ITEMS = 10;
  function tidyAwardItems(list) {
    const out = [];
    for (const it of Array.isArray(list) ? list : []) {
      if (!it || typeof it !== 'object' || out.length >= AWARD_ITEMS) continue;
      const qty = Math.max(1, Math.min(99, Math.round(+it.qty) || 1));
      const name = String(it.name || '').replace(/\s+/g, ' ').trim().slice(0, 80);
      if (it.cat === 'story') { if (name) out.push({ cat: 'story', name, text: String(it.text || '').trim().slice(0, 300), qty }); }
      else if (it.cat === 'contact') { if (name) out.push({ cat: 'contact', name: name.slice(0, 60), text: String(it.text || '').trim().slice(0, 300), qty: 1 }); }
      else if (['weapon', 'armor', 'gear'].includes(it.cat) && it.key && /^[\w.-]{1,40}$/.test(String(it.key))) out.push({ cat: it.cat, key: String(it.key), name: name || String(it.key), qty });
    }
    return out;
  }
  // A roll sent back to the GM, kept to what the rules allow: the net
  // results, the dice rolled by kind, and what the tray called the check.
  const CALL_DICE = ['boost', 'ability', 'proficiency', 'setback', 'difficulty', 'challenge', 'force'];
  function tidyCallRoll(r) {
    r = r && typeof r === 'object' ? r : {};
    const n = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v) || 0));
    const dice = {};
    CALL_DICE.forEach(k => { const c = n((r.dice || {})[k], 0, 30); if (c) dice[k] = c; });
    return { s: n(r.s, -99, 99), a: n(r.a, -99, 99), tr: n(r.tr, 0, 30), de: n(r.de, 0, 30), lt: n(r.lt, 0, 30), dk: n(r.dk, 0, 30),
      dice, label: String(r.label || '').replace(/\s+/g, ' ').trim().slice(0, 80) };
  }
  // What anyone at the table may change on a shared ship without asking.
  const SHIP_LIVE = ['htCur', 'ssCur', 'shields', 'crits', 'critMod'];
  // ...and on a shared companion: its wounds, strain and Critical Injuries.
  const COMP_LIVE = ['wCur', 'sCur', 'crits', 'critMod'];
  function createTable({ backend, me, local, ui, rand }) {
    let table = null;      // {id, name, role: 'gm' | 'player', gmName, gm}
    let members = [], awards = [], messages = [], calls = [];
    let unwatch = null, unwatchAwards = null, unwatchMessages = null, unwatchCalls = null, sent = '', sentFace = null;
    let sentParty = null;           // the party card last sent ('' = taken down), or null: not yet
    let invite = '', blocks = [], unwatchGm = [];   // the GM's: the current invite token, and who is kept out
    let opening = null;    // the campaign being sat down at, while that is under way
    const left = new Set();   // campaigns this person ended or left here: finding one gone is no news to them
    const claiming = new Set();
    let shared = blankShared(), unwatchShared = [];
    let sentShares = {};            // doc id -> the JSON last sent, for this player's shared things
    const asked = new Set(), applying = new Set();
    function blankShared() { return { state: {}, initiative: [], vehicles: [], companions: [], requests: [], jobs: [] }; }
    const byName = (a, b) => String(a.charName || '').localeCompare(String(b.charName || ''));
    function stop() {
      if (unwatch) { unwatch(); unwatch = null; }
      if (unwatchAwards) { unwatchAwards(); unwatchAwards = null; }
      if (unwatchMessages) { unwatchMessages(); unwatchMessages = null; }
      if (unwatchCalls) { unwatchCalls(); unwatchCalls = null; }
      unwatchShared.forEach(f => f()); unwatchShared = [];
      unwatchGm.forEach(f => f()); unwatchGm = [];
    }
    function clearSeat() {
      table = null; members = []; awards = []; messages = []; calls = []; sent = ''; sentFace = null; sentParty = null;
      shared = blankShared(); sentShares = {}; asked.clear(); applying.clear();
      invite = ''; blocks = [];
    }
    // Up from the campaign. lost: it went away under this person (removed,
    // blocked, or ended by the GM), which the app is told about.
    function drop(lost) {
      const was = table;
      stop();
      clearSeat();
      ui.changed();
      if (lost && was) gone(was.id, was.name, was.role);
    }
    function gone(id, name, role) {
      backend.forget(id).catch(() => {});
      if (ui.gone) ui.gone(id, name || '', role || 'player');
    }
    function watch() {
      stop();
      const at = table.id;
      unwatch = backend.watchMembers(at, list => {
        if (!table || table.id !== at) return;
        members = list.slice().sort(byName);
        // A player whose seat is gone was removed, or the campaign ended.
        // (The cloud may say so by sending the list without them, or by
        // refusing to send it at all; either way the player hears the same.)
        if (table.role === 'player' && !list.some(m => m.uid === me.uid)) { drop(true); return; }
        ui.changed();
      }, () => { if (table && table.id === at) drop(true); });
      // The GM's own: the invitation, and who is kept out.
      if (table.role === 'gm') {
        unwatchGm = [
          backend.watchInvite(at, token => { if (table && table.id === at) { invite = token || ''; ui.changed(); } }),
          backend.watchBlocks(at, list => {
            if (!table || table.id !== at) return;
            blocks = list.slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
            ui.changed();
          }),
        ];
      }
      // Awards: the GM follows every one still waiting; a player follows
      // those sent to them, and collects each as it arrives.
      unwatchAwards = backend.watchAwards(at, table.role === 'gm' ? null : me.uid, list => {
        if (!table || table.id !== at) return;
        awards = list.slice().sort((a, b) => (a.at || 0) - (b.at || 0));
        if (table.role === 'gm') { ui.changed(); return; }
        awards.forEach(a => collect(at, a));
      });
      // Checks the GM called for: the GM follows every one; a player those
      // sent to them, waiting or answered.
      calls = [];
      if (backend.watchCalls) {
        unwatchCalls = backend.watchCalls(at, table.role === 'gm' ? null : me.uid, list => {
          if (!table || table.id !== at) return;
          calls = list.slice().sort((a, b) => (a.at || 0) - (b.at || 0));
          ui.changed();
        });
      }
      // Messages this person may read: the table's channel and their own.
      messages = [];
      unwatchMessages = backend.watchMessages(at, list => {
        if (!table || table.id !== at) return;
        messages = list.slice().sort((a, b) => (a.at || 0) - (b.at || 0)).slice(-MESSAGES);
        ui.changed();
      });
      // Everything the table shares.
      unwatchShared = SHARED.map(col => backend.watchShared(at, col, list => {
        if (!table || table.id !== at) return;
        if (col === 'state') shared.state = Object.fromEntries(list.map(d => [d.id, d]));
        else shared[col] = list;
        if (col === 'vehicles') mergeBack(list, 'vehicle');
        if (col === 'companions') mergeBack(list, 'companion');
        if (col === 'requests') handleRequests(at, list);
        ui.changed();
      }));
    }
    const isGm = () => !!table && table.role === 'gm';
    const myShare = id => String(id || '').startsWith(me.uid + '_');
    const shareId = entryId => me.uid + '_' + entryId;
    // Another player hurt, shielded or crit one of this player's shared
    // ships or companions: bring that into the one on this device.
    function mergeBack(list, kind) {
      if (!local.merge) return;
      const keys = kind === 'companion' ? COMP_LIVE : SHIP_LIVE;
      list.filter(d => d.owner === me.uid).forEach(d => {
        const live = {};
        keys.forEach(k => { if (k in d) live[k] = d[k]; });
        local.merge(kind, d.entryId, live);
      });
    }
    // Requests to change this player's things. Allowed ones (by the GM in
    // the owner's place) are applied; new ones are put to the owner, once.
    function handleRequests(at, list) {
      list.filter(r => r.owner === me.uid).forEach(r => {
        if (r.status === 'approved') {
          if (applying.has(r.id)) return;
          applying.add(r.id);
          applyRequest(at, r).catch(() => applying.delete(r.id));
        } else if (r.status === 'pending' && !asked.has(r.id) && local.ask) {
          asked.add(r.id);
          Promise.resolve(local.ask(r)).then(answer => {
            if (answer === 'allow' || answer === 'refuse') return decide(r.id, answer === 'allow');
          }).catch(() => {});
        }
      });
    }
    async function applyRequest(at, r) {
      local.apply(r);
      await backend.deleteShared(at, 'requests', r.id);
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
      table = { id: t.id, name: t.name || 'Campaign', role, gmName: t.gmName || 'the GM', gm: role === 'gm' ? me.uid : t.gm || '' };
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

    // A new campaign, with its first invitation; whoever makes it is its GM.
    async function create(name) {
      const title = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      if (!title) throw new Error('Give the campaign a name.');
      const id = newCampaignId(), token = newToken();
      const gmName = String(me.name || 'the GM').slice(0, 80);
      await backend.createTable(id, title, gmName);
      await backend.setInvite(id, token, '', { name: title, gmName });
      opening = null;
      if (table) { stop(); clearSeat(); }
      sit({ id, name: title, gmName }, 'gm');
      invite = token;
      await publishShares().catch(() => {});   // the campaign stands even if this waits
      return id;
    }
    // Sit down at a campaign: the one the character being played is in, or
    // the one the GM picked ('' gets up). Gives 'gm', 'player', '' (none),
    // 'gone' (no longer in it: the app is told, and moves the character
    // out), or null when another campaign was asked for meanwhile.
    async function open(id) {
      id = isCampaign(id) ? id : '';
      if (opening === null && (table ? table.id : '') === id) return table ? table.role : '';
      if (opening === id) return null;
      opening = id;
      try {
        if (table) { stop(); clearSeat(); ui.changed(); }
        if (!id) return '';
        // Only its GM and its players may look at a campaign.
        const t = await backend.getTable(id).catch(e => { if (denied(e)) return null; throw e; });
        if (opening !== id) return null;
        if (t && t.gm === me.uid) {
          sit(Object.assign({ id }, t), 'gm');
          await publishShares().catch(() => {});
          return 'gm';
        }
        const seat = t ? await backend.getMember(id, me.uid) : null;
        if (opening !== id) return null;
        if (!seat) { if (!left.has(id)) gone(id, t ? t.name : '', 'player'); return 'gone'; }
        sit(Object.assign({ id }, t), 'player');
        await publish().catch(() => {});
        return 'player';
      } finally {
        if (opening === id) opening = null;
      }
    }
    // What an invite link leads to: the campaign's name and its GM's name,
    // and whether this person is already in it ('gm' or 'member'). null when
    // the link is dead: reset, or the campaign ended.
    async function lookInvite(token) {
      const t = String(token || '').trim();
      if (!isToken(t)) return null;
      const inv = await backend.getInvite(t);
      if (!inv || !isCampaign(inv.campaign)) return null;
      const there = await backend.getTable(inv.campaign).catch(e => { if (denied(e)) return null; throw e; });
      const mine = there ? (there.gm === me.uid ? 'gm' : 'member') : '';
      return { token: t, id: inv.campaign, name: String(inv.name || 'A campaign').slice(0, 60), gmName: String(inv.gmName || 'the GM').slice(0, 80), mine };
    }
    // Join with an invite link. Already in it (or its GM): nothing changes.
    async function joinInvite(token) {
      const info = await lookInvite(token);
      if (!info) throw Object.assign(new Error(DEAD_LINK), { dead: true });
      if (info.mine) return info;
      try {
        await backend.joinCampaign(info.id, info.token, info.name, { name: String(me.name || 'Player').slice(0, 80), joined: Date.now() });
      } catch (e) {
        if (!denied(e)) throw e;
        // The link was good a moment ago. Still good: this person is kept out.
        const still = await backend.getInvite(info.token).catch(() => null);
        if (still) throw Object.assign(new Error('You can\'t join this campaign.'), { blocked: true });
        throw Object.assign(new Error(DEAD_LINK), { dead: true });
      }
      info.mine = 'joined';
      return info;
    }
    // The character changed: show the table, if what it sees is different.
    async function publish() {
      if (!table) return false;
      await publishShares();
      if (table.role !== 'player') return false;   // the GM has no seat to describe
      const card = local.card();
      await publishParty(card);
      if (card.sheet + JSON.stringify(card.member) === sent) return false;
      await backend.publish(table.id, patch(card), card.sheet);
      mark(card);
      return true;
    }
    // The party card (card.party): the trimmed copy of the character the
    // other players may open, as text. '' takes it down (the player keeps it
    // private, or has no character here). It goes by itself, so a card that
    // cannot be sent never holds up the seat.
    async function publishParty(card) {
      if (!backend.putCard || typeof card.party !== 'string' || !card.member || !card.member.charId) return;
      if (card.party === sentParty) return;
      try {
        await backend.putCard(table.id, card.party);
        sentParty = card.party;
      } catch (e) { /* tried again with the next change */ }
    }
    // This person's shared ships and companions (a player's or the GM's), as
    // they stand on this device: send what changed, and take back what is no
    // longer shared.
    async function publishShares() {
      if (!table || !local.shares) return;
      const want = local.shares();
      const live = {};
      for (const [col, list] of [['vehicles', want.vehicles || []], ['companions', want.companions || []]]) {
        for (const item of list) {
          const id = shareId(item.entryId);
          const doc = Object.assign({}, item.doc, { owner: me.uid, ownerName: me.name || (isGm() ? 'the GM' : 'Player'), entryId: String(item.entryId) });
          const json = JSON.stringify(doc);
          live[col + '/' + id] = true;
          if (sentShares[col + '/' + id] === json) continue;
          await backend.setShared(table.id, col, id, doc, true);
          sentShares[col + '/' + id] = json;
        }
      }
      for (const k of Object.keys(sentShares)) {
        if (live[k]) continue;
        const [col, id] = k.split('/');
        await backend.deleteShared(table.id, col, id);
        delete sentShares[k];
      }
      // What the table holds in this person's name, from an earlier visit or
      // another id (a ship shared, then bought again or the app reloaded):
      // anything that is no longer shared goes, so a ship never shows twice.
      for (const col of ['vehicles', 'companions']) {
        for (const d of shared[col].filter(x => x.owner === me.uid && !live[col + '/' + x.id])) {
          await backend.deleteShared(table.id, col, d.id);
          delete sentShares[col + '/' + d.id];
        }
      }
    }
    // What this player leaves behind at a table: their shares, their
    // initiative slot, their requests, checks called for them. Taken away
    // when they go.
    function mine() {
      const out = [];
      shared.vehicles.filter(d => d.owner === me.uid).forEach(d => out.push(['vehicles', d.id]));
      shared.companions.filter(d => d.owner === me.uid).forEach(d => out.push(['companions', d.id]));
      if (shared.initiative.some(s => s.id === me.uid)) out.push(['initiative', me.uid]);
      shared.requests.filter(r => r.from === me.uid).forEach(r => out.push(['requests', r.id]));
      calls.filter(c => c.to === me.uid).forEach(c => out.push(['calls', c.id]));
      return out;
    }
    // Leave a campaign (a player; the GM cannot leave their own). The one
    // open here, or another: then what they left in it is looked up first.
    async function leaveCampaign(id) {
      if (table && table.id === id) {
        if (table.role !== 'player') return;
        const extra = mine();
        stop();
        await backend.leave(id, extra);
        left.add(id);
        drop();
        return;
      }
      if (!isCampaign(id)) return;
      const extra = [];
      try {
        for (const col of ['vehicles', 'companions', 'initiative', 'requests']) {
          (await backend.readShared(id, col)).forEach(d => {
            if (col === 'initiative' ? d.id === me.uid : col === 'requests' ? d.from === me.uid : d.owner === me.uid) extra.push([col, d.id]);
          });
        }
      } catch (e) { if (!denied(e)) throw e; }   // no longer in it: nothing of theirs to see
      await backend.leave(id, extra);
    }
    // The character playing here moves on (to another campaign, or to none).
    // The player stays in this campaign, with no character in it for now.
    async function unplay() {
      if (!table || table.role !== 'player') return;
      const id = table.id;
      await unshareAll();
      if (shared.initiative.some(x => x.id === me.uid)) await backend.deleteShared(id, 'initiative', me.uid);
      const seat = members.find(m => m.uid === me.uid) || {};
      await backend.resetSeat(id, { name: String(me.name || 'Player').slice(0, 80), joined: +seat.joined || Date.now() });
      sent = ''; sentFace = null; sentParty = null;
    }
    // The GM ends the campaign: everything in it goes, for everyone. The
    // players keep their characters, which simply leave it.
    async function close() {
      if (!isGm()) return;
      const id = table.id, who = members.map(m => m.uid), waiting = awards.map(a => a.id);
      const token = invite || await backend.readInvite(id).catch(() => '');
      const extra = [];
      SHARED.forEach(col => {
        if (col === 'state') Object.keys(shared.state).forEach(k => extra.push([col, k]));
        else shared[col].forEach(d => extra.push([col, d.id]));
      });
      blocks.forEach(b => extra.push(['blocks', b.uid]));
      calls.forEach(c => extra.push(['calls', c.id]));
      who.forEach(u => extra.push(['joins', u]));
      extra.push(['private', 'invite']);
      stop();
      // Messages go first, while the rules can still tell who the GM is. The
      // GM cannot read what players send each other, so each message leaves a
      // bare marker to delete it by.
      await backend.dropMessages(id);
      await backend.closeTable(id, who, waiting, extra, token);
      left.add(id);
      drop();
    }
    // The GM renames the campaign. The invite link stays the same and carries
    // the new name; players' own lists catch up when they next open it.
    async function rename(name) {
      if (!isGm()) throw new Error('Only the GM can rename the campaign.');
      const title = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      if (!title) throw new Error('Give the campaign a name.');
      if (title === table.name) return title;
      const id = table.id, info = { name: title, gmName: table.gmName };
      await backend.renameTable(id, title);
      table.name = title;
      ui.changed();
      const token = invite || await backend.readInvite(id).catch(() => '');
      if (token) {
        try { await backend.nameInvite(id, token, info); } catch (e) {
          // The link may have gone half way through: make sure one works.
          const still = await backend.getInvite(token).catch(() => null);
          if (!still) { const fresh = newToken(); await backend.setInvite(id, fresh, '', info); invite = fresh; ui.changed(); }
        }
      }
      return title;
    }
    // A new invite link: the old one stops working; nobody in the campaign
    // is touched.
    async function resetInvite() {
      if (!isGm()) throw new Error('Only the GM can reset the link.');
      const token = newToken();
      await backend.setInvite(table.id, token, invite, { name: table.name, gmName: table.gmName });
      invite = token;
      ui.changed();
      return token;
    }
    // What one person has left about the campaign: shares, their initiative
    // slot, requests by or to them, awards waiting for them.
    function leftBy(uid) {
      const out = [];
      shared.vehicles.filter(d => d.owner === uid).forEach(d => out.push(['vehicles', d.id]));
      shared.companions.filter(d => d.owner === uid).forEach(d => out.push(['companions', d.id]));
      if (shared.initiative.some(x => x.id === uid)) out.push(['initiative', uid]);
      shared.requests.filter(r => r.from === uid || r.owner === uid).forEach(r => out.push(['requests', r.id]));
      awards.filter(a => a.to === uid).forEach(a => out.push(['awards', a.id]));
      calls.filter(c => c.to === uid).forEach(c => out.push(['calls', c.id]));
      return out;
    }
    // The GM removes a player, who may come back by the link; or blocks
    // them, which also keeps them out until unblocked.
    async function kick(uid, block) {
      if (!isGm() || !uid || uid === me.uid) return;
      const m = members.find(x => x.uid === uid);
      const keep = block ? { name: String((m && (m.name || m.charName)) || 'Player').slice(0, 80), at: Date.now() } : null;
      await backend.kick(table.id, uid, leftBy(uid), keep);
    }
    async function unblock(uid) {
      if (isGm()) await backend.unblock(table.id, uid);
    }
    // The GM wipes the HoloNet, for a fresh start.
    async function clearMessages() {
      if (!isGm()) throw new Error('Only the GM can clear the HoloNet.');
      await backend.dropMessages(table.id);
    }

    // ── HoloNet messages ──
    // to: 'all' for the whole table, or one person at it. as: {npc, name}
    // when the GM speaks as someone from their Dossiers, or {npc} when a
    // player answers that someone (to the GM).
    async function sendMessage(to, text, as) {
      if (!table) throw new Error('You are not in a campaign.');
      const words = String(text || '').trim().slice(0, 500);
      if (!words) throw new Error('Type a message first.');
      if (to !== 'all' && (to === me.uid || !(to === table.gm || members.some(m => m.uid === to)))) throw new Error('They are no longer in the campaign.');
      let name = 'GM';
      if (!isGm()) {
        const seat = members.find(m => m.uid === me.uid);
        name = (seat && seat.charName) || me.name || 'Player';
      }
      const at = Date.now();
      // Ids run backwards in time, so the newest come first when the cloud
      // hands over only so many.
      const id = String(1e13 - at).padStart(13, '0') + Math.floor((rand || Math.random)() * 1e9).toString(36);
      const msg = { from: me.uid, fromName: String(name).slice(0, 80), who: to === 'all' ? ['all'] : [me.uid, to], text: words, at };
      if (as && as.npc) {
        msg.npc = String(as.npc).slice(0, 40);
        if (isGm()) msg.npcName = String(as.name || '').trim().slice(0, 60) || 'Someone';
        else if (to !== table.gm) throw new Error('Only the GM speaks for the people in their Dossiers.');
      }
      await backend.sendMessage(table.id, id, msg);
    }
    // The GM, speaking as someone with a picture: their face goes in the
    // table's shared state (state/faces), so the players' chat heads show
    // it. The newest 40 are kept.
    async function putFace(npc, name, face) {
      if (!isGm()) throw new Error('Only the GM sets the faces on the HoloNet.');
      npc = String(npc || '').slice(0, 40);
      if (!npc) return false;
      const was = (shared.state && shared.state.faces && shared.state.faces.list) || {};
      const now = { name: String(name || '').slice(0, 60), face: typeof face === 'string' && face.length <= 24000 ? face : '' };
      const old = was[npc];
      if (old && old.name === now.name && old.face === now.face) return false;
      const list = Object.assign({}, was, { [npc]: Object.assign(now, { at: Date.now() }) });
      const keep = Object.keys(list).sort((a, b) => (list[b].at || 0) - (list[a].at || 0)).slice(0, 40);
      const out = {};
      keep.forEach(k => { out[k] = list[k]; });
      await backend.setShared(table.id, 'state', 'faces', { list: out }, false);
      return true;
    }

    // ── The Destiny Pool ──
    // Kept as counts; the rules let a player only turn a light point dark,
    // and the GM only dark to light, roll or reset it.
    async function setDestiny(light, dark) {
      if (!isGm()) throw new Error('Only the GM rolls or resets the Destiny Pool.');
      const n = v => Math.max(0, Math.min(20, Math.round(+v) || 0));
      await backend.setShared(table.id, 'state', 'destiny', { light: n(light), dark: n(dark) }, false);
    }
    async function flipDestiny() {
      if (!table) return false;
      return backend.flipDestiny(table.id, !isGm());   // players: light to dark; the GM: dark to light
    }

    // ── Initiative ──
    async function initRoll(s, a, label) {
      if (!table) return;
      await backend.setShared(table.id, 'initiative', me.uid, { side: 'pc', label: String(label || '').slice(0, 30), s: +s || 0, a: +a || 0, by: me.uid, n: Date.now() }, false);
    }
    async function initAdd(slot) {
      if (!isGm()) throw new Error('Only the GM adds slots for others.');
      const id = 'g' + Date.now().toString(36) + Math.floor((rand || Math.random)() * 1e6).toString(36);
      await backend.setShared(table.id, 'initiative', id, { side: slot.side === 'pc' ? 'pc' : 'npc', label: String(slot.label || '').slice(0, 30),
        s: +slot.s || 0, a: +slot.a || 0, by: me.uid, n: Date.now() }, false);
    }
    async function initRemove(id) {
      if (!table) return;
      if (!isGm() && id !== me.uid) throw new Error('Only the GM removes other slots.');
      await backend.deleteShared(table.id, 'initiative', id);
    }
    async function initTurn(round, cur) {
      if (!isGm()) throw new Error('Only the GM moves the round on.');
      await backend.setShared(table.id, 'state', 'initiative', { round: Math.max(1, +round || 1), cur: Math.max(0, +cur || 0) }, false);
    }
    async function initEnd() {
      if (!isGm()) throw new Error('Only the GM ends the fight.');
      for (const s of shared.initiative) await backend.deleteShared(table.id, 'initiative', s.id);
      await backend.deleteShared(table.id, 'state', 'initiative');
    }

    // ── The session roll (Obligation or Duty) ──
    async function sessionRoll(roll) {
      if (!isGm()) throw new Error('Only the GM rolls for the table.');
      const r = Math.round(+roll);
      if (!(r >= 1 && r <= 100)) throw new Error('A roll from 1 to 100.');
      await backend.setShared(table.id, 'state', 'session', { roll: r, at: Date.now() }, false);
    }
    // The session is over. A roll of 0 says so (rather than removing it), so a
    // player's app can tell "ended" from "not loaded yet".
    async function sessionEnd() {
      if (!isGm()) throw new Error('Only the GM ends the session.');
      await backend.setShared(table.id, 'state', 'session', { roll: 0, at: Date.now() }, false);
    }

    // ── Optional rules ──
    // What the GM has switched on or off for the campaign (app/camprules.js
    // knows the switches). rules: {features: {key: bool}, rules: [keys]}.
    async function setRules(rules) {
      if (!isGm()) throw new Error('Only the GM sets the campaign rules.');
      const r = rules && typeof rules === 'object' ? rules : {};
      const features = {};
      Object.keys(r.features || {}).slice(0, 20).forEach(k => { features[String(k).slice(0, 30)] = r.features[k] !== false; });
      const on = (Array.isArray(r.rules) ? r.rules : []).map(k => String(k).slice(0, 30)).slice(0, 40);
      await backend.setShared(table.id, 'state', 'rules', { features, rules: on, at: Date.now() }, false);
    }

    // ── Storefronts ──
    // The shops the GM has opened to the players (app/shops.js knows their
    // shape): all of them at once, in state/shops. An empty list closes them.
    async function putShops(list) {
      if (!isGm()) throw new Error('Only the GM opens shops.');
      const S = typeof Shops !== 'undefined' ? Shops : null;
      const shops = S ? S.tidy(list).slice(0, S.MAX_DEPLOYED) : (Array.isArray(list) ? list : []).slice(0, 8);
      const json = JSON.stringify(shops);
      if (json.length > 200000) throw new Error('Those shops hold too much to send at once. Open fewer, or trim their stock.');
      await backend.setShared(table.id, 'state', 'shops', { list: shops, at: Date.now() }, false);
    }

    // ── The Galaxy Map ──
    // The points of interest the GM has shown (app/gmmap.js knows their
    // shape): all of them at once, in state/map. Hidden ones, and the GM's
    // own notes, are never sent. Pings go in state/pings, a few at a time.
    async function putMap(list) {
      if (!isGm()) throw new Error('Only the GM puts points on the map.');
      const points = GMMap.outgoing((Array.isArray(list) ? list : []).map(p => Object.assign({}, p, { shown: true })));
      await backend.setShared(table.id, 'state', 'map', { list: points, at: Date.now() }, false);
    }
    async function putPings(list) {
      if (!isGm()) throw new Error('Only the GM pings the map.');
      await backend.setShared(table.id, 'state', 'pings', { list: GMMap.tidyPings(list), at: Date.now() }, false);
    }

    // ── Posted jobs ──
    // The GM's copy for the crew: only what the players are meant to read.
    async function putJob(id, doc) {
      if (!isGm()) throw new Error('Only the GM posts jobs.');
      const d = {};
      [['title', 60], ['client', 160], ['job', 200], ['site', 200], ['brief', 600], ['paidNote', 120]]
        .forEach(([k, n]) => { d[k] = String(doc[k] || '').slice(0, n); });
      d.pay = Math.max(0, Math.min(99999999, Math.round(+doc.pay) || 0));
      d.status = ['open', 'done', 'paid', 'failed'].includes(doc.status) ? doc.status : 'open';
      d.at = Math.round(+doc.at) || Date.now();
      // A bounty also carries its target. A plain job sends none of this,
      // so it reads the same as it always has.
      if (doc.kind === 'bounty') {
        d.kind = 'bounty';
        d.tname = String(doc.tname || '').slice(0, 60);
        d.twhy = String(doc.twhy || '').slice(0, 200);
        d.tterms = ['alive', 'either', 'dead'].includes(doc.tterms) ? doc.tterms : 'either';
        const f = doc.tface;
        d.tface = typeof f === 'string' && f.length <= 40000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f) ? f : '';
      }
      await backend.setShared(table.id, 'jobs', String(id), d, false);
    }
    async function dropJob(id) {
      if (!isGm()) throw new Error('Only the GM takes jobs down.');
      await backend.deleteShared(table.id, 'jobs', String(id));
    }

    // ── Shared ships and companions ──
    // Anyone at the table may hurt, shield or crit a shared ship at once.
    async function shipLive(id, patchLive) {
      if (!table) return;
      const p = {};
      SHIP_LIVE.forEach(k => { if (k in patchLive) p[k] = patchLive[k]; });
      await backend.setShared(table.id, 'vehicles', id, p, true);
    }
    // ...and a shared companion's wounds, strain and Critical Injuries.
    async function compLive(id, patchLive) {
      if (!table) return;
      const p = {};
      COMP_LIVE.forEach(k => { if (k in patchLive) p[k] = patchLive[k]; });
      await backend.setShared(table.id, 'companions', id, p, true);
    }
    // Seats: anyone may take an empty seat or get out of their own; only the
    // owner (or the GM) moves someone else out.
    async function seat(id, station, who) {
      if (!table) return;
      const ship = shared.vehicles.find(v => v.id === id);
      if (!ship) throw new Error('That ship is no longer shared.');
      const crew = Object.assign({}, ship.crew);
      const there = crew[station] || '';
      const boss = ship.owner === me.uid || isGm();
      const mineNow = there === 'pc:' + me.uid;
      if (there && there !== who && !boss && !mineNow) throw new Error('Someone is in that seat. Only the ship\'s owner can move them.');
      crew[station] = who || '';
      await backend.setShared(table.id, 'vehicles', id, { crew }, true);
    }
    // A change that needs the owner's OK: a refit, a new name, new notes.
    async function ask(kind, id, change, label) {
      if (!table) return;
      const col = kind === 'companion' ? 'companions' : 'vehicles';
      const doc = shared[col].find(d => d.id === id);
      if (!doc) throw new Error('That is no longer shared.');
      if (doc.owner === me.uid) throw new Error('It is yours: change it on your own card.');
      const rid = 'r' + Date.now().toString(36) + Math.floor((rand || Math.random)() * 1e6).toString(36);
      await backend.setShared(table.id, 'requests', rid, {
        kind: kind === 'companion' ? 'companion' : 'vehicle', target: id, entryId: doc.entryId, owner: doc.owner,
        from: me.uid, fromName: (me.name || 'A player').slice(0, 80), change, label: String(label || '').slice(0, 120),
        status: 'pending', at: Date.now() }, false);
    }
    // The owner, or the GM in the owner's place, answers a request.
    async function decide(rid, allow) {
      if (!table) return;
      const r = shared.requests.find(x => x.id === rid);
      if (!r) return;
      if (r.owner !== me.uid && !isGm()) throw new Error('Only the owner or the GM can answer that.');
      if (!allow) { await backend.deleteShared(table.id, 'requests', rid); return; }
      if (r.owner === me.uid) { applying.add(rid); await applyRequest(table.id, r); return; }
      await backend.setShared(table.id, 'requests', rid, { status: 'approved' }, true);   // the owner's device applies it
    }
    async function withdraw(rid) {
      if (table) await backend.deleteShared(table.id, 'requests', rid);
    }
    // The owner stops sharing everything of theirs at once.
    async function unshareAll() {
      for (const [col, id] of mine().filter(([c]) => c === 'vehicles' || c === 'companions')) {
        await backend.deleteShared(table.id, col, id);
        delete sentShares[col + '/' + id];
      }
    }
    // The GM sends XP, credits and items to one or more players. Each gets
    // their own award, for the character they are playing at the table.
    // morality: a change to the character's Morality score (-100 to 100),
    // for a GM's correction; it only travels when it is not zero.
    async function award(uids, xp, credits, note, items, morality) {
      if (!table || table.role !== 'gm') throw new Error('Only the GM can give awards.');
      const whole = v => (v === '' || v == null ? 0 : Number(v));
      const x = whole(xp), c = whole(credits), mo = whole(morality);
      if (!Number.isInteger(mo) || mo < -100 || mo > 100) throw new Error('A Morality change must be a whole number from -100 to 100.');
      if (!Number.isInteger(x) || x < 0 || x > 1000) throw new Error('XP must be a whole number from 0 to 1,000.');
      if (!Number.isInteger(c) || c < 0 || c > 1000000) throw new Error('Credits must be a whole number from 0 to 1,000,000.');
      if ((items || []).length > AWARD_ITEMS) throw new Error(`Up to ${AWARD_ITEMS} items go in one award.`);
      const things = tidyAwardItems(items);
      if (!x && !c && !mo && !things.length) throw new Error('Enter some XP, credits or a Morality change, or add an item, to give.');
      const to = members.filter(m => (uids || []).includes(m.uid) && m.charId);   // someone with a character here
      if (!to.length) throw new Error('Choose who gets it.');
      const words = String(note || '').replace(/\s+/g, ' ').trim().slice(0, 120);
      for (const m of to) {
        const a = { to: m.uid, charId: String(m.charId || ''), charName: String(m.charName || '').slice(0, 80),
          xp: x, credits: c, note: words, from: (me.name || 'the GM').slice(0, 80), at: Date.now() };
        if (things.length) a.items = things;
        if (mo) a.morality = mo;
        await backend.sendAward(table.id, a);
      }
      return to.length;
    }
    async function cancelAward(awardId) {
      if (table && table.role === 'gm') await backend.cancelAward(table.id, awardId);
    }
    // ── Calling for a check ──
    // The GM asks one or more players for a skill check: each gets their
    // own call, for the character they play here. A party call shares a
    // group id. src says where it came from (a scene's check), for the log.
    async function callCheck(check, uids) {
      if (!isGm()) throw new Error('Only the GM calls for checks.');
      const c = check || {};
      const skill = String(c.skill || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (!skill) throw new Error('Pick the skill to call for.');
      const difficulty = Math.max(0, Math.min(5, Math.round(+c.difficulty) || 0));
      const text = String(c.text || '').replace(/\s+/g, ' ').trim().slice(0, 200);
      // A contested check carries what the player is up against: who, with
      // what skill, and the dice (d Difficulty, c of them upgraded to Challenge).
      let vs = null;
      if (c.vs && typeof c.vs === 'object') {
        const n = v => Math.max(0, Math.min(6, Math.round(+v) || 0));
        vs = { name: String(c.vs.name || '').replace(/\s+/g, ' ').trim().slice(0, 80),
          skill: String(c.vs.skill || '').replace(/\s+/g, ' ').trim().slice(0, 40), d: n(c.vs.d), c: n(c.vs.c) };
      }
      const to = members.filter(m => (uids || []).includes(m.uid) && m.charId);
      if (!to.length) throw new Error('Choose who makes the check. Only players with a character here can roll.');
      const at = Date.now();
      const group = 'g' + at.toString(36) + Math.floor((rand || Math.random)() * 1e6).toString(36);
      for (const m of to) {
        const call = { to: m.uid, charId: String(m.charId || ''), charName: String(m.charName || '').slice(0, 80),
          skill, difficulty, text, from: String(me.name || 'the GM').slice(0, 80), at, group, status: 'waiting' };
        if (c.src) call.src = String(c.src).slice(0, 80);
        if (vs) call.vs = vs;
        await backend.sendCall(table.id, call);
      }
      return to.length;
    }
    // The player sends their roll back, with how they spend its Advantage
    // and Triumph (up to 12 lines of words). A call is answered once.
    async function answerCall(cid, roll, spend) {
      if (!table) throw new Error('You are not in a campaign.');
      const c = calls.find(x => x.id === cid && x.to === me.uid);
      if (!c) throw new Error('The GM took that call back.');
      if (c.status !== 'waiting') throw new Error('That check is already answered.');
      const patch = { status: 'rolled', result: tidyCallRoll(roll), rolledAt: Date.now() };
      const words = (Array.isArray(spend) ? spend : []).map(x => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, 120)).filter(Boolean).slice(0, 12);
      if (words.length) patch.spend = words;
      await backend.answerCall(table.id, cid, patch);
    }
    // The GM takes a call back, or clears an answered one.
    async function dropCall(cid) {
      if (!isGm()) return;
      await backend.dropCall(table.id, cid);
    }
    // The GM reading one player's whole sheet, live. Gives back a function
    // that stops it.
    function openSheet(uid, cb) {
      if (!table || table.role !== 'gm') return () => {};
      return backend.watchSheet(table.id, uid, cb);
    }
    // Anyone in the campaign reading one player's party card, live. cb gets
    // the card's text, or null when there is none to read.
    function openCard(uid, cb) {
      if (!table || !backend.watchCard) { cb(null); return () => {}; }
      return backend.watchCard(table.id, uid, cb);
    }
    return {
      create, open, lookInvite, joinInvite, leaveCampaign, unplay, publish, close, rename, resetInvite, kick, unblock, clearMessages,
      openSheet, openCard, stop, award, cancelAward, callCheck, answerCall, dropCall,
      setDestiny, flipDestiny, initRoll, initAdd, initRemove, initTurn, initEnd, sessionRoll, sessionEnd, setRules, putShops, putMap, putPings,
      shipLive, compLive, seat, ask, decide, withdraw, unshareAll, publishShares, putJob, dropJob, sendMessage, putFace,
      view: () => ({ table, members, me: me.uid, awards: isGm() ? awards : [], shared, messages, calls,
        invite: isGm() ? invite : '', blocks: isGm() ? blocks : [] }),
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
      // The GM's prep (app/gm.js): one document, the whole of it as text.
      async readGm(doc) { const s = await mine.collection('gm').doc(doc || 'main').get(); return s.exists ? s.data() : null; },
      async writeGm(doc, rev, json) { await mine.collection('gm').doc(doc || 'main').set({ rev, data: json, updated: FV.serverTimestamp() }); },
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
      async renameTable(id, name) {
        const b = db.batch();
        b.update(tables.doc(id), { name });
        b.set(mine, { tables: { [id]: { name, role: 'gm' } }, updated: FV.serverTimestamp() }, { merge: true });
        await b.commit();
      },
      // This person's own note of a campaign they are in (its name changed).
      async noteTable(id, name, role) { await mine.set({ tables: { [id]: { name, role } }, updated: FV.serverTimestamp() }, { merge: true }); },
      async getMember(id, who) { const s = await tables.doc(id).collection('members').doc(who).get(); return s.exists ? s.data() : null; },
      // Campaigns: the invitation (a top-level record, found by its token),
      // and the GM's own note of which token is current.
      async getInvite(token) { const s = await db.collection('invites').doc(token).get(); return s.exists ? s.data() : null; },
      async setInvite(id, token, old, info) {
        const b = db.batch();
        b.set(db.collection('invites').doc(token), { campaign: id, name: info.name, gmName: info.gmName });
        b.set(tables.doc(id).collection('private').doc('invite'), { token });
        if (old) b.delete(db.collection('invites').doc(old));
        await b.commit();
      },
      // The same link under a new campaign name. The rules let an invite be
      // made or removed, never changed: so it is removed, then made again.
      async nameInvite(id, token, info) {
        const ref = db.collection('invites').doc(token);
        await ref.delete();
        await ref.set({ campaign: id, name: info.name, gmName: info.gmName });
      },
      async readInvite(id) { const s = await tables.doc(id).collection('private').doc('invite').get(); return s.exists ? s.data().token : ''; },
      watchInvite(id, cb) {
        return tables.doc(id).collection('private').doc('invite').onSnapshot(s => cb(s.exists ? s.data().token : ''), () => {});
      },
      watchBlocks(id, cb) {
        return tables.doc(id).collection('blocks').onSnapshot(s => cb(s.docs.map(d => Object.assign({ uid: d.id }, d.data()))), () => {});
      },
      // Joining with an invitation. The token goes in a record of the
      // player's own that only they and the GM can read (the members list is
      // open to the whole campaign), and the rules check it there.
      async joinCampaign(id, token, name, member) {
        const b = db.batch();
        b.set(tables.doc(id).collection('joins').doc(uid), { via: token });
        b.set(tables.doc(id).collection('members').doc(uid), Object.assign({}, member, { updated: FV.serverTimestamp() }));
        b.set(mine, { tables: { [id]: { name, role: 'player' } }, updated: FV.serverTimestamp() }, { merge: true });
        await b.commit();
      },
      // The character leaves; the player stays, with no character there.
      async resetSeat(id, member) {
        const b = db.batch();
        b.set(tables.doc(id).collection('members').doc(uid), Object.assign({}, member, { updated: FV.serverTimestamp() }));
        b.delete(tables.doc(id).collection('sheets').doc(uid));
        b.delete(tables.doc(id).collection('cards').doc(uid));
        await b.commit();
      },
      // The GM removes a player and what they left (and, to block them,
      // notes them as kept out).
      async kick(id, who, extra, block) {
        const b = db.batch();
        (extra || []).forEach(([col, d]) => b.delete(tables.doc(id).collection(col).doc(d)));
        ['members', 'sheets', 'cards', 'joins'].forEach(col => b.delete(tables.doc(id).collection(col).doc(who)));
        if (block) b.set(tables.doc(id).collection('blocks').doc(who), block);
        await b.commit();
      },
      async unblock(id, who) { await tables.doc(id).collection('blocks').doc(who).delete(); },
      // One look at a shared collection, to tidy up after this player.
      async readShared(id, col) { const s = await tables.doc(id).collection(col).get(); return s.docs.map(d => Object.assign({ id: d.id }, d.data())); },
      // A campaign this person is no longer in, out of their index.
      async forget(id) { await mine.set({ tables: { [id]: FV.delete() }, updated: FV.serverTimestamp() }, { merge: true }); },
      async publish(id, member, sheet) {
        const b = db.batch();
        b.set(tables.doc(id).collection('members').doc(uid), Object.assign({}, member, { updated: FV.serverTimestamp() }), { merge: true });
        b.set(tables.doc(id).collection('sheets').doc(uid), { data: sheet, updated: FV.serverTimestamp() });
        await b.commit();
      },
      async leave(id, extra) {
        const b = db.batch();
        (extra || []).forEach(([col, d]) => b.delete(tables.doc(id).collection(col).doc(d)));
        ['members', 'sheets', 'cards', 'joins'].forEach(col => b.delete(tables.doc(id).collection(col).doc(uid)));
        b.set(mine, { tables: { [id]: FV.delete() }, updated: FV.serverTimestamp() }, { merge: true });
        await b.commit();
      },
      // Seats, waiting awards and the invitation first, the table last: the
      // rules know the GM by the table.
      async closeTable(id, who, waiting, extra, invite) {
        const b = db.batch();
        if (invite) b.delete(db.collection('invites').doc(invite));
        (extra || []).forEach(([col, d]) => b.delete(tables.doc(id).collection(col).doc(d)));
        (who || []).forEach(w => {
          b.delete(tables.doc(id).collection('members').doc(w));
          b.delete(tables.doc(id).collection('sheets').doc(w));
          b.delete(tables.doc(id).collection('cards').doc(w));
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
      // The party card: this player's own, put up or taken down; anyone's, read.
      async putCard(id, text) {
        const ref = tables.doc(id).collection('cards').doc(uid);
        if (text) await ref.set({ data: text, updated: FV.serverTimestamp() });
        else await ref.delete();
      },
      watchCard(id, who, cb) {
        return tables.doc(id).collection('cards').doc(who).onSnapshot(s => cb(s.exists ? s.data().data : null), () => cb(null));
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
      // Checks the GM calls for: every one (to = null, for the GM), or one
      // player's own.
      async sendCall(id, call) { await tables.doc(id).collection('calls').add(call); },
      watchCalls(id, to, cb) {
        const all = tables.doc(id).collection('calls');
        return (to ? all.where('to', '==', to) : all).onSnapshot(
          s => cb(s.docs.map(d => Object.assign({ id: d.id }, d.data()))), () => {});
      },
      async answerCall(id, cid, patch) { await tables.doc(id).collection('calls').doc(cid).update(patch); },
      async dropCall(id, cid) { await tables.doc(id).collection('calls').doc(cid).delete(); },

      // HoloNet messages. Two queries, because the rules only allow asking
      // for what this person may read: their own, and the table's.
      watchMessages(id, cb) {
        const parts = {};
        const stops = [uid, 'all'].map(key => tables.doc(id).collection('messages').where('who', 'array-contains', key).limit(MESSAGES)
          .onSnapshot(s => {
            parts[key] = s.docs.map(d => Object.assign({ id: d.id }, d.data()));
            cb(Object.values(parts).flat());
          }, () => {}));
        return () => stops.forEach(f => f());
      },
      async sendMessage(id, mid, msg) {
        const b = db.batch();
        b.set(tables.doc(id).collection('messages').doc(mid), msg);
        b.set(tables.doc(id).collection('msgids').doc(mid), { at: msg.at });
        await b.commit();
      },
      // The GM, closing the table: delete every message by its marker. A
      // batch holds 500 writes, so a few at a time.
      async dropMessages(id) {
        const marks = (await tables.doc(id).collection('msgids').get()).docs.map(d => d.id);
        for (let i = 0; i < marks.length; i += 200) {
          const b = db.batch();
          marks.slice(i, i + 200).forEach(m => {
            b.delete(tables.doc(id).collection('messages').doc(m));
            b.delete(tables.doc(id).collection('msgids').doc(m));
          });
          await b.commit();
        }
      },

      // What the table shares (see SHARED): one listener per collection.
      watchShared(id, col, cb) {
        return tables.doc(id).collection(col).onSnapshot(
          s => cb(s.docs.map(d => Object.assign({ id: d.id }, d.data()))), () => cb([]));
      },
      async setShared(id, col, d, data, merge) {
        await tables.doc(id).collection(col).doc(d).set(data, { merge: !!merge });
      },
      async deleteShared(id, col, d) { await tables.doc(id).collection(col).doc(d).delete(); },
      // One Destiny point turned over, as one step, so two people flipping at
      // once cannot both spend the last one.
      async flipDestiny(id, toDark) {
        const ref = tables.doc(id).collection('state').doc('destiny');
        return db.runTransaction(async tx => {
          const s = await tx.get(ref);
          const d = s.exists ? s.data() : { light: 0, dark: 0 };
          const l = +d.light || 0, k = +d.dark || 0;
          if (toDark ? l < 1 : k < 1) return false;
          tx.set(ref, toDark ? { light: l - 1, dark: k + 1 } : { light: l + 1, dark: k - 1 });
          return true;
        });
      },
    };
  }

  // ── The surface ───────────────────────────────────────────────────────
  // hooks (from wizard.js): local(uid) -> the engine's `local`, conflict(info),
  // note(text), askEmail() -> Promise<string>, and nothing else.
  const WANT_KEY = 'sw_cloud';             // 'on' once this device has signed in: reconnect on the next visit
  const EMAIL_KEY = 'sw_cloud_email';      // the address a sign-in link was sent to, until the link is used
  const SAVE_DELAY_MS = 3000;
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
  // ── The GM's prep ─────────────────────────────────────────────────────
  // In parts, a document each (users/{uid}/gm/{doc}): 'lib', the library
  // every campaign shares, and 'desk_<campaign>' ('desk_none' for prep with
  // no campaign). Per part, whichever of this device's and the cloud's copy
  // is newer replaces the other; local.set keeps the copy it replaces once,
  // in case the wrong one won. 'main' is the single document of before:
  // read once, by a device with nothing of its own, while nobody has
  // written a library yet.
  //   local   doc, get() -> {rev, json}, set(json, rev), and for the
  //           library adopt(json, rev): split the old single document
  async function syncGmOnce(backend, local) {
    const doc = local.doc || 'main';
    const mine = local.get(), theirs = await backend.readGm(doc);
    const mr = +mine.rev || 0, tr = (theirs && +theirs.rev) || 0;
    if (!theirs && !mr && local.adopt) {
      const old = await backend.readGm('main');
      if (old && typeof old.data === 'string') { local.adopt(old.data, +old.rev || 0); return 'adopted'; }
    }
    if (tr > mr && theirs && typeof theirs.data === 'string') { local.set(theirs.data, tr); return 'took'; }
    if (mr > tr) { await backend.writeGm(doc, mr, mine.json); return 'sent'; }
    return 'same';
  }
  let gmBackend = null, gmTimer = 0, gmBusy = null, gmAgain = false;
  const gmState = { at: 0, err: '' };
  const gmTell = () => { if (hooks && hooks.gm && hooks.gm.status) { try { hooks.gm.status(); } catch (e) {} } };
  // Every part, one after another. Gives a promise of whether it all went.
  function syncGm() {
    if (!gmBackend || !hooks || !hooks.gm) return Promise.resolve(false);
    if (gmBusy) { gmAgain = true; return gmBusy; }
    const b = gmBackend;
    gmBusy = (async () => {
      try {
        const list = hooks.gm.parts ? hooks.gm.parts() : [hooks.gm];
        for (const p of list) {
          if (gmBackend !== b) return false;
          // A library just split from the old document is sent at once.
          if (await syncGmOnce(b, p) === 'adopted') await syncGmOnce(b, p);
        }
        gmState.at = Date.now(); gmState.err = '';
        return true;
      } catch (err) {
        gmState.err = (fair(err) && fair(err).message) || String(err);
        return false;
      }
    })().then(ok => {
      gmBusy = null;
      gmTell();
      if (gmAgain) { gmAgain = false; syncGm(); }
      return ok;
    });
    gmTell();
    return gmBusy;
  }
  function gmChanged() {
    if (!gmBackend) return;
    clearTimeout(gmTimer);
    gmTimer = setTimeout(syncGm, 1500);
  }
  // How the GM's prep stands with the cloud: on (signed in), busy, the last
  // time every part was in step, and what went wrong, if anything.
  const gmStatus = () => ({ on: !!gmBackend, busy: !!gmBusy, at: gmState.at, err: gmState.err });

  // The campaigns in this person's index ({id: {name, role}}), old 8-letter
  // tables left out.
  let campaignIndex = {};
  function setCampaigns(raw) {
    const next = {};
    Object.entries((raw && raw.tables) || {}).forEach(([id, v]) => {
      if (isCampaign(id) && v) next[id] = { name: String(v.name || 'Campaign').slice(0, 60), role: v.role === 'gm' ? 'gm' : 'player' };
    });
    if (JSON.stringify(next) === JSON.stringify(campaignIndex)) return;
    campaignIndex = next;
    tableChanged();
  }
  const campaigns = () => Object.keys(campaignIndex).map(id => Object.assign({ id }, campaignIndex[id]))
    .sort((a, b) => a.name.localeCompare(b.name));
  // Sit at the campaign the app wants now (hooks.want()): cheap when it is
  // the one already open, so the app may ask often.
  function follow() {
    if (!seat || !hooks || !hooks.want) return;
    const s = seat;
    seat.open(hooks.want()).then(role => { if (seat === s && (role === 'gm' || role === 'player')) sameName(s); }).catch(() => {});
  }
  // The GM renamed the campaign since this person's list was written: bring
  // the list (on this device and in their index) in step.
  function sameName(s) {
    const t = s.view().table, known = t && campaignIndex[t.id];
    if (!t || !known || known.name === t.name) return;
    campaignIndex[t.id] = { name: t.name, role: known.role };
    if (gmBackend && gmBackend.noteTable) gmBackend.noteTable(t.id, t.name, known.role).catch(() => {});
    tableChanged();
  }

  // Someone is signed in (or nobody is): start, or stop, everything that
  // works for them. The backend is Firebase, except in tests.
  function begin(who, backend) {
    if (unwatch) { unwatch(); unwatch = null; }
    if (seat) { seat.stop(); seat = null; }
    clearTimeout(saveTimer); clearTimeout(passTimer);
    engine = null;
    user = who;
    clearTimeout(gmTimer);
    gmBackend = who ? backend : null;
    gmState.at = 0; gmState.err = '';
    if (!who) { setStatus('out'); tableChanged(); return; }
    syncGm();
    seat = createTable({
      backend, me: who,
      local: { card: hooks.card, has: hooks.hasChar, receive: hooks.receive,
               shares: hooks.shares, merge: hooks.merge, apply: hooks.apply, ask: hooks.ask },
      ui: {
        changed: tableChanged, note: hooks.note,
        gone(id, name, role) {
          const known = campaignIndex[id];
          delete campaignIndex[id];
          if (hooks.gone) hooks.gone(id, (known && known.name) || name, role);
          tableChanged();
        },
      },
    });
    // The campaigns this person is in, from their index; then sit down at
    // the one the app wants.
    campaignIndex = {};
    const mineNow = seat;
    backend.readIndex().then(raw => { if (seat === mineNow) setCampaigns(raw); }, () => {}).then(() => { if (seat === mineNow) follow(); });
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
        if (engine !== mine) return;
        setCampaigns(raw);
        if (!mine.indexChanged(raw)) return;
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
    if (code === 'permission-denied') return new Error('The cloud refused that. You may no longer be in this campaign.');
    if (code === 'unavailable' || /offline|network|fetch/i.test((err && err.message) || '')) return Object.assign(new Error('No connection to the cloud just now. Try again in a moment.'), { retry: true });
    return err instanceof Error ? err : new Error(String(err));
  };
  const act = fn => (...args) => Promise.resolve().then(() => fn(needSeat(), ...args)).catch(err => { throw fair(err); });
  const table = {
    view: () => (seat ? seat.view() : { table: null, members: [], me: user && user.uid, messages: [], calls: [], invite: '', blocks: [] }),
    campaigns,
    follow,
    create: act((t, name) => t.create(name).then(id => { campaignIndex[id] = { name: t.view().table.name, role: 'gm' }; tableChanged(); return id; })),
    lookInvite: act((t, token) => t.lookInvite(token)),
    joinInvite: act((t, token) => t.joinInvite(token).then(info => {
      if (info.mine !== 'gm') campaignIndex[info.id] = { name: info.name, role: 'player' };
      tableChanged();
      return info;
    })),
    leaveCampaign: act((t, id) => t.leaveCampaign(id).then(() => { delete campaignIndex[id]; tableChanged(); })),
    unplay: act(t => t.unplay()),
    close: act(t => {
      const was = t.view().table;
      return t.close().then(() => { if (was) delete campaignIndex[was.id]; tableChanged(); });
    }),
    rename: act((t, name) => t.rename(name).then(title => {
      const now = t.view().table;
      if (now && campaignIndex[now.id]) campaignIndex[now.id] = { name: title, role: 'gm' };
      tableChanged();
      return title;
    })),
    resetInvite: act(t => t.resetInvite()),
    remove: act((t, uid) => t.kick(uid, false)),
    block: act((t, uid) => t.kick(uid, true)),
    unblock: act((t, uid) => t.unblock(uid)),
    clearMessages: act(t => t.clearMessages()),
    award: act((t, uids, xp, credits, note, items, morality) => t.award(uids, xp, credits, note, items, morality)),
    cancelAward: act((t, id) => t.cancelAward(id)),
    callCheck: act((t, check, uids) => t.callCheck(check, uids)),
    answerCall: act((t, id, roll, spend) => t.answerCall(id, roll, spend)),
    dropCall: act((t, id) => t.dropCall(id)),
    setDestiny: act((t, l, d) => t.setDestiny(l, d)),
    flipDestiny: act(t => t.flipDestiny()),
    initRoll: act((t, s, a, label) => t.initRoll(s, a, label)),
    initAdd: act((t, slot) => t.initAdd(slot)),
    initRemove: act((t, id) => t.initRemove(id)),
    initTurn: act((t, round, cur) => t.initTurn(round, cur)),
    initEnd: act(t => t.initEnd()),
    sessionRoll: act((t, roll) => t.sessionRoll(roll)),
    sessionEnd: act(t => t.sessionEnd()),
    setRules: act((t, r) => t.setRules(r)),
    putShops: act((t, list) => t.putShops(list)),
    putMap: act((t, list) => t.putMap(list)),
    putPings: act((t, list) => t.putPings(list)),
    sendMessage: act((t, to, text, as) => t.sendMessage(to, text, as)),
    putFace: act((t, npc, name, face) => t.putFace(npc, name, face)),
    shipLive: act((t, id, p) => t.shipLive(id, p)),
    compLive: act((t, id, p) => t.compLive(id, p)),
    putJob: act((t, id, d) => t.putJob(id, d)),
    dropJob: act((t, id) => t.dropJob(id)),
    seat: act((t, id, station, who) => t.seat(id, station, who)),
    ask: act((t, kind, id, change, label) => t.ask(kind, id, change, label)),
    decide: act((t, rid, allow) => t.decide(rid, allow)),
    withdraw: act((t, rid) => t.withdraw(rid)),
    publishShares: () => (seat ? seat.publishShares().catch(() => {}) : Promise.resolve()),
    openSheet: (uid, cb) => (seat ? seat.openSheet(uid, cb) : () => {}),
    openCard: (uid, cb) => { if (seat) return seat.openCard(uid, cb); cb(null); return () => {}; },
    onChange(cb) { tableWatchers.push(cb); },
    link: token => (typeof location !== 'undefined' ? location.origin + location.pathname : '') + '?join=' + token,
    // A pasted invite: the token out of a whole link, or the token by
    // itself. '' when it is neither.
    tokenFrom(text) {
      const s = String(text || '').trim();
      const m = /[?&]join=([A-Za-z0-9-]{30,64})(?![A-Za-z0-9-])/.exec(s);
      if (m) return m[1];
      return /^[A-Za-z0-9-]{30,64}$/.test(s) ? s : '';
    },
    // An invite link was opened: its token, once, and the address tidied.
    // (An old ?table= code link is tidied away too; those tables are gone.)
    invited() {
      if (typeof location === 'undefined') return '';
      const m = /[?&]join=([A-Za-z0-9-]{30,64})(?:&|$)/.exec(location.search);
      if (m || /[?&](join|table)=/.test(location.search)) history.replaceState(null, '', location.pathname);
      return m ? m[1] : '';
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

  return { start, warm, status, onStatus, signInGoogle, sendLink, signOut, changed, removed, syncNow, table, pretend, gmChanged, syncGm, syncGmOnce, gmStatus,
           createEngine, createTable, isCampaign, newToken, tidyAwardItems, tidyCallRoll, AWARD_ITEMS, MAX_CHARS, SHIP_LIVE, COMP_LIVE };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Cloud;
