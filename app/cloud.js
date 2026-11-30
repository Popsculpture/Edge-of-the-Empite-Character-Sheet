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
    };
  }

  // ── The surface ───────────────────────────────────────────────────────
  // hooks (from wizard.js): local(uid) -> the engine's `local`, conflict(info),
  // note(text), askEmail() -> Promise<string>, and nothing else.
  const WANT_KEY = 'sw_cloud';             // 'on' once this device has signed in: reconnect on the next visit
  const EMAIL_KEY = 'sw_cloud_email';      // the address a sign-in link was sent to, until the link is used
  const SAVE_DELAY_MS = 3000;
  let hooks = null, auth = null, db = null, engine = null, unwatch = null;
  let user = null, state = { state: 'out' }, saveTimer = 0, passTimer = 0;
  const watchers = [];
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
  function onUser(u) {
    if (unwatch) { unwatch(); unwatch = null; }
    clearTimeout(saveTimer); clearTimeout(passTimer);
    engine = null;
    if (!u) { user = null; setStatus('out'); return; }
    user = { uid: u.uid, name: u.displayName || '', email: u.email || '' };
    store.set(WANT_KEY, 'on');
    const backend = firebaseBackend(db, u.uid);
    engine = createEngine({
      local: hooks.local(u.uid), backend,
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
      if (document.hidden && saveTimer && engine) { clearTimeout(saveTimer); saveTimer = 0; engine.pushWorking().catch(() => {}); }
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
    saveTimer = setTimeout(() => { saveTimer = 0; if (engine === mine) mine.pushWorking().catch(() => {}); }, SAVE_DELAY_MS);
  }
  // A saved character was deleted on this device: delete the cloud's copy.
  function removed(id) { if (engine) engine.remove(id).catch(() => {}); }
  function syncNow() { return engine ? engine.syncAll().catch(() => {}) : Promise.resolve(); }
  function onStatus(cb) { watchers.push(cb); }

  return { start, warm, status, onStatus, signInGoogle, sendLink, signOut, changed, removed, syncNow, createEngine, MAX_CHARS };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Cloud;
