'use strict';
// A pretend cloud for tests: the same calls as the Firebase backend in
// app/cloud.js, kept in memory (or, in a browser, in localStorage so that
// two tabs can play two people at one table). It enforces the same access
// rules as firestore.rules, so a test that passes here is not relying on
// something the real rules would refuse.
//
//   node:     const { FakeCloud } = require('./fake-cloud.js');
//             const cloud = new FakeCloud(); cloud.as('uid-a')  -> a backend
//   browser:  <script src="tests/fake-cloud.js">, then
//             Cloud.pretend({uid, name}, new FakeCloud('shared').as(uid))
(function (root) {
  class FakeCloud {
    // name: in a browser, the localStorage key to share between tabs.
    constructor(name) {
      this.key = name && typeof localStorage !== 'undefined' ? 'fake_cloud_' + name : null;
      this.db = { users: {}, chars: {}, tables: {}, members: {}, sheets: {}, cards: {}, awards: {}, shared: {} };
      this.watchers = new Set();
      this.writes = 0;
      if (this.key) {
        this.load();
        window.addEventListener('storage', e => { if (e.key === this.key) { this.load(); this.tell(); } });
      }
    }
    load() { try { const v = JSON.parse(localStorage.getItem(this.key)); if (v) this.db = Object.assign({ awards: {}, shared: {} }, v); } catch (e) {} }
    commit() {
      this.writes++;
      if (this.key) localStorage.setItem(this.key, JSON.stringify(this.db));
      this.tell();
    }
    tell() { [...this.watchers].forEach(fn => { try { fn(); } catch (e) {} }); }
    watch(fn) { this.watchers.add(fn); Promise.resolve().then(fn); return () => this.watchers.delete(fn); }
    static denied() { return Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' }); }

    // The backend one signed-in person holds.
    as(uid) {
      const c = this, copy = v => (v == null ? v : JSON.parse(JSON.stringify(v)));
      const user = () => (c.db.users[uid] = c.db.users[uid] || { chars: {}, gone: {}, tables: {} });
      const tbl = id => c.db.tables[id] || null;
      const isGm = id => !!tbl(id) && tbl(id).gm === uid;
      const isMember = id => !!(c.db.members[id] && c.db.members[id][uid]);
      const need = ok => { if (!ok) throw FakeCloud.denied(); };
      // A campaign's own small collections: joins, blocks, private.
      const box = (kind, id) => ((c.db[kind] = c.db[kind] || {})[id] = c.db[kind][id] || {});
      // A call's fields and a roll's, as firestore.rules checks them.
      const str = (v, max, min) => typeof v === 'string' && v.length <= max && v.length >= (min || 0);
      const int = v => Number.isInteger(v);
      const callOk = d => Object.keys(d).every(k => ['to', 'charId', 'charName', 'skill', 'difficulty', 'text', 'from', 'at', 'group', 'src', 'status', 'result', 'rolledAt', 'spend', 'gmSpend', 'vs'].includes(k))
        && str(d.to, 1e9) && str(d.charId, 1e9) && str(d.charName, 80) && str(d.skill, 40, 1)
        && int(d.difficulty) && d.difficulty >= 0 && d.difficulty <= 5 && str(d.text, 200) && str(d.from, 80) && str(d.group, 40)
        && (!('src' in d) || str(d.src, 80)) && (!('gmSpend' in d) || (Array.isArray(d.gmSpend) && d.gmSpend.length <= 12))
        && (!('vs' in d) || (!!d.vs && typeof d.vs === 'object' && Object.keys(d.vs).every(k => ['name', 'skill', 'd', 'c'].includes(k))
          && str(d.vs.name, 80) && str(d.vs.skill, 40) && int(d.vs.d) && d.vs.d >= 0 && d.vs.d <= 6 && int(d.vs.c) && d.vs.c >= 0 && d.vs.c <= 6))
        && int(d.at) && ['waiting', 'rolled'].includes(d.status);
      const rollOk = r => !!r && typeof r === 'object' && !Array.isArray(r)
        && Object.keys(r).every(k => ['s', 'a', 'tr', 'de', 'lt', 'dk', 'dice', 'label'].includes(k))
        && ['s', 'a', 'tr', 'de', 'lt', 'dk'].every(k => int(r[k]))
        && !!r.dice && typeof r.dice === 'object' && Object.keys(r.dice).length <= 7 && str(r.label, 80);
      // Delete one document of a campaign, wherever it is kept here.
      const drop = (id, col, d) => {
        if (col === 'awards') { if (c.db.awards[id]) delete c.db.awards[id][d]; }
        else if (col === 'calls') { if (c.db.calls && c.db.calls[id]) delete c.db.calls[id][d]; }
        else if (col === 'joins' || col === 'blocks' || col === 'private') delete box(col, id)[d];
        else delete ((c.db.shared[id] || {})[col] || {})[d];
      };
      return {
        // characters
        async readIndex() { return copy(c.db.users[uid] || {}); },
        async readChar(id) { return copy((c.db.chars[uid] || {})[id] || null); },
        async readGm(doc) { return copy((c.db.gm || {})[uid + '/' + (doc || 'main')] || null); },
        async writeGm(doc, rev, json) { need(typeof json === 'string' && json.length <= 1000000 && typeof rev === 'number'); (c.db.gm = c.db.gm || {})[uid + '/' + (doc || 'main')] = { rev, data: json }; c.commit(); },
        async writeChar(id, meta, json, prune) {
          (c.db.chars[uid] = c.db.chars[uid] || {})[id] = Object.assign({}, meta, { data: json });
          const u = user();
          u.chars[id] = copy(meta);
          delete u.gone[id];
          (prune || []).forEach(k => delete u.gone[k]);
          c.commit();
        },
        async deleteChar(id, at, prune) {
          if (c.db.chars[uid]) delete c.db.chars[uid][id];
          const u = user();
          delete u.chars[id];
          u.gone[id] = at;
          (prune || []).forEach(k => delete u.gone[k]);
          c.commit();
        },
        watchIndex(cb) { let last = ''; return c.watch(() => { const now = JSON.stringify(c.db.users[uid] || {}); if (now !== last) { last = now; cb(copy(c.db.users[uid] || {})); } }); },

        // campaigns (stored as tables)
        async createTable(id, name, gmName) {
          need(!tbl(id) && id.length >= 20);
          c.db.tables[id] = { name, gm: uid, gmName };
          user().tables[id] = { name, role: 'gm' };
          c.commit();
        },
        // Only its GM and its players may look at a campaign.
        async getTable(id) { need(isGm(id) || isMember(id)); return copy(tbl(id)); },
        async renameTable(id, name) {
          need(isGm(id) && typeof name === 'string' && name.length <= 60);
          tbl(id).name = name;
          user().tables[id] = { name, role: 'gm' };
          c.commit();
        },
        async noteTable(id, name, role) { user().tables[id] = { name, role }; c.commit(); },
        async nameInvite(id, token, info) {
          const inv = (c.db.invites = c.db.invites || {});
          need(isGm(id) && inv[token] && inv[token].campaign === id);
          inv[token] = { campaign: id, name: info.name, gmName: info.gmName };
          c.commit();
        },
        async getMember(id, who) { need(isGm(id) || isMember(id) || who === uid); return copy((c.db.members[id] || {})[who] || null); },
        // Invites: anyone signed in reads one by its token; only the
        // campaign's GM makes or removes one.
        async getInvite(token) { return copy((c.db.invites || {})[token] || null); },
        async setInvite(id, token, old, info) {
          need(isGm(id) && token.length >= 30 && token.length <= 64 && typeof info.name === 'string' && typeof info.gmName === 'string');
          const inv = (c.db.invites = c.db.invites || {});
          if (old && inv[old]) { need(isGm(inv[old].campaign)); delete inv[old]; }
          inv[token] = { campaign: id, name: info.name, gmName: info.gmName };
          box('private', id).invite = { token };
          c.commit();
        },
        async readInvite(id) { need(isGm(id)); return (box('private', id).invite || {}).token || ''; },
        watchInvite(id, cb) {
          let last;
          return c.watch(() => {
            if (!isGm(id)) return;
            const t = (box('private', id).invite || {}).token || '';
            if (t !== last) { last = t; cb(t); }
          });
        },
        watchBlocks(id, cb) {
          let last = null;
          return c.watch(() => {
            if (!isGm(id)) return;
            const b = box('blocks', id), now = JSON.stringify(b);
            if (now === last) return;
            last = now;
            cb(Object.keys(b).map(k => Object.assign({ uid: k }, copy(b[k]))));
          });
        },
        // Joining needs a live invite to this campaign; the GM cannot, and
        // nor can anyone the GM blocked.
        async joinCampaign(id, token, name, member) {
          const inv = (c.db.invites || {})[token];
          need(!!tbl(id) && tbl(id).gm !== uid && !box('blocks', id)[uid] && !!inv && inv.campaign === id);
          box('joins', id)[uid] = { via: token };
          (c.db.members[id] = c.db.members[id] || {})[uid] = copy(member);
          user().tables[id] = { name, role: 'player' };
          c.commit();
        },
        // The character leaves; the player stays, with no character there.
        async resetSeat(id, member) {
          need(isMember(id));
          c.db.members[id][uid] = copy(member);
          if (c.db.sheets[id]) delete c.db.sheets[id][uid];
          if (c.db.cards[id]) delete c.db.cards[id][uid];
          c.commit();
        },
        async kick(id, who, extra, block) {
          need(isGm(id));
          for (const [col, d] of extra || []) drop(id, col, d);
          if (c.db.members[id]) delete c.db.members[id][who];
          if (c.db.sheets[id]) delete c.db.sheets[id][who];
          if (c.db.cards[id]) delete c.db.cards[id][who];
          delete box('joins', id)[who];
          if (block) box('blocks', id)[who] = copy(block);
          c.commit();
        },
        async unblock(id, who) { need(isGm(id)); delete box('blocks', id)[who]; c.commit(); },
        async readShared(id, col) {
          need(isGm(id) || isMember(id));
          const docs = ((c.db.shared[id] || {})[col]) || {};
          return Object.keys(docs).map(k => Object.assign({ id: k }, copy(docs[k])));
        },
        async forget(id) { delete user().tables[id]; c.commit(); },
        // A seat is made by joining only: publishing never makes one.
        async publish(id, member, sheet) {
          need(!!tbl(id) && isMember(id));
          const seats = (c.db.members[id] = c.db.members[id] || {});
          seats[uid] = Object.assign({}, seats[uid], copy(member));   // merge: what is left out stays
          (c.db.sheets[id] = c.db.sheets[id] || {})[uid] = sheet;
          c.commit();
        },
        async leave(id, extra) {
          for (const [col, d] of extra || []) {
            if (col === 'calls') await this.dropCall(id, d);
            else await this.deleteShared(id, col, d);
          }
          if (c.db.members[id]) delete c.db.members[id][uid];
          if (c.db.sheets[id]) delete c.db.sheets[id][uid];
          if (c.db.cards[id]) delete c.db.cards[id][uid];
          delete box('joins', id)[uid];
          delete user().tables[id];
          c.commit();
        },
        async closeTable(id, who, waiting, extra, invite) {
          need(isGm(id));
          for (const [col, d] of extra || []) drop(id, col, d);
          (who || []).forEach(w => { if (c.db.members[id]) delete c.db.members[id][w]; if (c.db.sheets[id]) delete c.db.sheets[id][w]; if (c.db.cards[id]) delete c.db.cards[id][w]; });
          (waiting || []).forEach(a => { if (c.db.awards[id]) delete c.db.awards[id][a]; });
          if (invite && c.db.invites && c.db.invites[invite] && c.db.invites[invite].campaign === id) delete c.db.invites[invite];
          delete c.db.tables[id];
          delete user().tables[id];
          c.commit();
        },
        // Only someone at the table may watch it; when that stops being
        // true (the table closed, say) the watcher is told it is gone.
        watchMembers(id, cb, gone) {
          let last = null, dead = false;
          const stop = c.watch(() => {
            if (dead) return;
            if (!(isGm(id) || isMember(id))) { dead = true; stop(); if (gone) gone(); return; }
            const now = JSON.stringify(c.db.members[id] || {});
            if (now === last) return;
            last = now;
            cb(Object.keys(c.db.members[id] || {}).map(k => Object.assign({ uid: k }, copy(c.db.members[id][k]))));
          });
          return stop;
        },
        // Awards, under the same rules as firestore.rules: only the GM sends,
        // to someone seated at the table, with whole amounts in range; the GM
        // and the player it is for may read and delete it.
        async sendAward(id, a) {
          need(isGm(id));
          const ok = k => Object.keys(a).every(x => ['to', 'charId', 'charName', 'xp', 'credits', 'note', 'from', 'at', 'items', 'morality'].includes(x));
          need(ok() && (!('morality' in a) || (Number.isInteger(a.morality) && a.morality >= -100 && a.morality <= 100)) && (!('items' in a) || (Array.isArray(a.items) && a.items.length <= 10)) && Number.isInteger(a.xp) && a.xp >= 0 && a.xp <= 1000 && Number.isInteger(a.credits) && a.credits >= 0 && a.credits <= 1000000
            && typeof a.note === 'string' && a.note.length <= 120 && !!(c.db.members[id] || {})[a.to]);
          const aid = 'aw' + (++c.writes) + Math.random().toString(36).slice(2, 6);
          (c.db.awards[id] = c.db.awards[id] || {})[aid] = copy(a);
          c.commit();
          return aid;
        },
        watchAwards(id, to, cb) {
          let last = null;
          return c.watch(() => {
            if (to ? to !== uid : !isGm(id)) return;
            const list = Object.keys(c.db.awards[id] || {}).filter(k => !to || c.db.awards[id][k].to === to)
              .map(k => Object.assign({ id: k }, copy(c.db.awards[id][k])));
            const now = JSON.stringify(list);
            if (now === last) return;
            last = now;
            cb(list);
          });
        },
        // Read and delete at once, as the real one does in a transaction.
        async claimAward(id, aid) {
          const a = (c.db.awards[id] || {})[aid];
          if (!a) return null;
          need(isGm(id) || a.to === uid);
          delete c.db.awards[id][aid];
          c.commit();
          return copy(a);
        },
        async cancelAward(id, aid) {
          need(isGm(id));
          if (c.db.awards[id]) delete c.db.awards[id][aid];
          c.commit();
        },
        // Checks the GM calls for, under the same rules as firestore.rules:
        // the GM writes them, to someone seated; only the GM and that player
        // read one; the player answers it once with a roll, then may add
        // their Advantage spends; either may delete it.
        async sendCall(id, call) {
          need(isGm(id) && callOk(call) && call.status === 'waiting' && !!(c.db.members[id] || {})[call.to]);
          const cid = 'cl' + (++c.writes) + Math.random().toString(36).slice(2, 6);
          ((c.db.calls = c.db.calls || {})[id] = c.db.calls[id] || {})[cid] = copy(call);
          c.commit();
          return cid;
        },
        watchCalls(id, to, cb) {
          let last = null;
          return c.watch(() => {
            if (to ? to !== uid : !isGm(id)) return;
            const docs = (c.db.calls && c.db.calls[id]) || {};
            const list = Object.keys(docs).filter(k => !to || docs[k].to === to).map(k => Object.assign({ id: k }, copy(docs[k])));
            const now = JSON.stringify(list);
            if (now === last) return;
            last = now;
            cb(list);
          });
        },
        async answerCall(id, cid, patch) {
          const old = ((c.db.calls || {})[id] || {})[cid];
          need(!!old);
          const next = Object.assign({}, old, copy(patch));
          const changed = Object.keys(next).filter(k => JSON.stringify(old[k]) !== JSON.stringify(next[k]));
          const only = keys => changed.every(k => keys.includes(k));
          const spendOk = !('spend' in next) || (Array.isArray(next.spend) && next.spend.length <= 12);
          need((isGm(id) && callOk(next))
            || (old.to === uid && old.status === 'waiting' && only(['status', 'result', 'rolledAt', 'spend'])
              && next.status === 'rolled' && rollOk(next.result) && Number.isInteger(next.rolledAt) && spendOk)
            || (old.to === uid && old.status === 'rolled' && only(['spend']) && spendOk));
          c.db.calls[id][cid] = next;
          c.commit();
        },
        async dropCall(id, cid) {
          const old = ((c.db.calls || {})[id] || {})[cid];
          if (!old) return;
          need(isGm(id) || old.to === uid);
          delete c.db.calls[id][cid];
          c.commit();
        },
        // HoloNet messages, under the same rules as firestore.rules: sent as
        // yourself, to the table or to one person at it; read only by those
        // named (or by all, for the table's channel); deleted by the GM.
        watchMessages(id, cb) {
          let last = null;
          return c.watch(() => {
            if (!(isGm(id) || isMember(id))) return;
            const docs = (c.db.messages && c.db.messages[id]) || {};
            const list = Object.keys(docs).sort().filter(k => docs[k].who.includes('all') || docs[k].who.includes(uid))
              .map(k => Object.assign({ id: k }, copy(docs[k])));
            const now = JSON.stringify(list);
            if (now === last) return;
            last = now;
            cb(list);
          });
        },
        async sendMessage(id, mid, msg) {
          need(!!tbl(id) && (isGm(id) || isMember(id)));
          const who = msg.who;
          const seated = u => !!(c.db.members[id] || {})[u] || tbl(id).gm === u;
          need(Object.keys(msg).every(k => ['from', 'fromName', 'who', 'text', 'at', 'npc', 'npcName'].includes(k)) && msg.from === uid
            && typeof msg.fromName === 'string' && msg.fromName.length <= 80
            && typeof msg.text === 'string' && msg.text.length > 0 && msg.text.length <= 500 && Number.isInteger(msg.at)
            && Array.isArray(who) && ((who.length === 1 && who[0] === 'all') || (who.length === 2 && who[0] === uid && who[1] !== uid && seated(who[1]))));
          // Speaking as someone from the Dossiers: the GM anywhere, a player
          // only back to the GM, and only the GM names them.
          if ('npc' in msg) need(typeof msg.npc === 'string' && msg.npc.length > 0 && msg.npc.length <= 40 && (isGm(id) || (who.length === 2 && who[1] === tbl(id).gm)));
          if ('npcName' in msg) need(isGm(id) && 'npc' in msg && typeof msg.npcName === 'string' && msg.npcName.length > 0 && msg.npcName.length <= 60);
          const store = ((c.db.messages = c.db.messages || {})[id] = c.db.messages[id] || {});
          need(!store[mid]);   // never changed once sent
          store[mid] = copy(msg);
          c.commit();
        },
        async dropMessages(id) {
          need(isGm(id));
          if (c.db.messages) delete c.db.messages[id];
          c.commit();
        },
        // What a table shares, under the same rules as firestore.rules.
        watchShared(id, col, cb) {
          let last = null;
          return c.watch(() => {
            if (!(isGm(id) || isMember(id))) return;
            const docs = ((c.db.shared[id] || {})[col]) || {};
            const now = JSON.stringify(docs);
            if (now === last) return;
            last = now;
            cb(Object.keys(docs).map(k => Object.assign({ id: k }, copy(docs[k]))));
          });
        },
        async setShared(id, col, d, data, merge) {
          need(!!tbl(id) && (isGm(id) || isMember(id)));
          const store = ((c.db.shared[id] = c.db.shared[id] || {})[col] = (c.db.shared[id][col] || {}));
          const old = store[d] || null;
          const next = merge && old ? Object.assign({}, old, copy(data)) : copy(data);
          const changed = Object.keys(Object.assign({}, old, next)).filter(k => JSON.stringify((old || {})[k]) !== JSON.stringify(next[k]));
          const gm = isGm(id), only = keys => changed.every(k => keys.includes(k));
          if (col === 'state') {
            need(gm);   // a player turns Destiny over through flipDestiny alone
            need(d === 'destiny' ? Number.isInteger(next.light) && Number.isInteger(next.dark) && next.light >= 0 && next.dark >= 0 && next.light + next.dark <= 20 : true);
          } else if (col === 'initiative') {
            need(gm || (d === uid && next.side === 'pc' && next.by === uid));
          } else if (col === 'vehicles' || col === 'companions') {
            if (!old) need(next.owner === uid && d.startsWith(uid + '_'));
            else if (old.owner === uid) need(next.owner === uid);
            else need(col === 'vehicles' ? only(['htCur', 'ssCur', 'shields', 'crits', 'critMod', 'crew'])
              : only(['wCur', 'sCur', 'crits', 'critMod']));
          } else if (col === 'jobs') {
            need(gm && Object.keys(next).every(k => ['title', 'client', 'job', 'site', 'brief', 'pay', 'status', 'paidNote', 'at', 'kind', 'tname', 'twhy', 'tterms', 'tface'].includes(k)));
            // A bounty's target, as firestore.rules checks it.
            need(!('kind' in next) || next.kind === 'bounty');
            need(!('tname' in next) || (typeof next.tname === 'string' && next.tname.length <= 60));
            need(!('twhy' in next) || (typeof next.twhy === 'string' && next.twhy.length <= 200));
            need(!('tterms' in next) || ['alive', 'either', 'dead'].includes(next.tterms));
            need(!('tface' in next) || (typeof next.tface === 'string' && next.tface.length <= 40000));
          } else if (col === 'requests') {
            if (!old) need(next.from === uid && next.status === 'pending' && next.owner !== uid);
            else need((old.owner === uid || gm) && only(['status']) && next.status === 'approved');
          } else need(false);
          store[d] = next;
          c.commit();
        },
        async deleteShared(id, col, d) {
          const store = ((c.db.shared[id] || {})[col]) || {};
          const old = store[d];
          if (!old) return;
          const gm = isGm(id);
          if (col === 'state' || col === 'jobs') need(gm);
          else if (col === 'initiative') need(gm || d === uid);
          else if (col === 'vehicles' || col === 'companions') need(gm || old.owner === uid);
          else if (col === 'requests') need(gm || old.owner === uid || old.from === uid);
          delete store[d];
          c.commit();
        },
        async flipDestiny(id, toDark) {
          need(!!tbl(id) && (isGm(id) || isMember(id)));
          need(toDark || isGm(id));   // only the GM turns a dark point light
          const st = ((c.db.shared[id] = c.db.shared[id] || {}).state = (c.db.shared[id].state || {}));
          const p = st.destiny || { light: 0, dark: 0 };
          if (toDark ? p.light < 1 : p.dark < 1) return false;
          st.destiny = toDark ? { light: p.light - 1, dark: p.dark + 1 } : { light: p.light + 1, dark: p.dark - 1 };
          c.commit();
          return true;
        },
        // The party card: its owner writes it (a member only, and within
        // the size the rules allow); anyone in the campaign reads it.
        async putCard(id, text) {
          if (!text) { if (c.db.cards[id]) delete c.db.cards[id][uid]; c.commit(); return; }
          need(!!tbl(id) && isMember(id) && typeof text === 'string' && text.length <= 200000);
          (c.db.cards[id] = c.db.cards[id] || {})[uid] = text;
          c.commit();
        },
        watchCard(id, who, cb) {
          let last;
          return c.watch(() => {
            if (!(isGm(id) || isMember(id))) { cb(null); return; }
            const now = (c.db.cards[id] || {})[who] || null;
            if (now === last) return;
            last = now;
            cb(now);
          });
        },
        watchSheet(id, who, cb) {
          let last;
          return c.watch(() => {
            if (!(isGm(id) || who === uid)) { cb(null); return; }
            const now = (c.db.sheets[id] || {})[who] || null;
            if (now === last) return;
            last = now;
            cb(now);
          });
        },
      };
    }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { FakeCloud };
  else root.FakeCloud = FakeCloud;
})(typeof window !== 'undefined' ? window : globalThis);
