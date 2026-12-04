'use strict';
// Game Master mode: the GM's own prep, kept apart from any character.
//
//   the store    in two parts, each kept on this device and stamped with
//                rev when it really changes:
//                  the library   what every campaign shares: npcs
//                                (localStorage sw_gm_lib)
//                  a desk        one campaign's own: encounters, notes, the
//                                job log (sw_gm_desk_<campaign>, or
//                                sw_gm_desk_none for prep with no campaign)
//                The desk in use follows the campaign Game Master mode runs
//                (useDesk). In memory the two are one object, as before the
//                split; save() writes back only the part that changed. Each
//                part syncs through cloud.js when signed in (newest wins;
//                the copy that lost is kept once in sw_gm_backup).
//                sw_gm_v1 is the single store of before: split once, into
//                the library and the desk of the campaign then picked.
//   the library  npcs: adversaries with stat blocks. Each is shaped like a
//                companion record ({id, name, itemKey, kind, stats, kit,
//                stockOff, notes}), so sheet.js draws and edits it with the
//                companion stat card. itemKey names a droid or beast block
//                it was started from; '' is a custom one.
//   encounters   {id, name, notes, foes}. A foe is a copy of a library entry
//                plus what the fight does to it (size for a minion group,
//                wCur, sCur, crits, critMod). `active` is the one being
//                built on the Encounters subtab; `live` is the one opened
//                on the Table, where its fight is run.
//   the tabs     Table (the party, the session check, notes, prepared
//                encounters, Destiny, initiative and the running fight, with
//                an Encounters subtab for building) and Dossiers are drawn
//                here. Campaign, Logistics and HoloNet are drawn by
//                wizard.js, which owns the campaign panel.
//
// wizard.js gives this module what it cannot reach itself through init():
//   redraw()  changed()  ask(message, onYes)  notice(message)  genId()
//   table()   the table view when this device is its GM, else null
//   tools(v, keys)   the shared Destiny / initiative / session tools
//   sheet(uid)       open one player's sheet (on the Campaign tab)
//   desk()           the campaign whose desk to use ('' for none)
//   deskName(id)     that campaign's name, if known
const GM = (() => {
  const OLD = 'sw_gm_v1', BACKUP = 'sw_gm_backup', LIB = 'sw_gm_lib', SPLIT = 'sw_gm_split';
  const deskKey = id => 'sw_gm_desk_' + (id || 'none');
  const deskDoc = id => 'desk_' + (id || 'none');
  const LIB_FIELDS = ['npcs'], DESK_FIELDS = ['encounters', 'active', 'live', 'notes', 'jobs', 'draft'];
  let data = null, hooks = {};
  // Which desk is in memory, and each part's stamp and what was last kept.
  let deskId = null;
  const part = { lib: { rev: 0, json: '' }, desk: { rev: 0, json: '' } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = v => JSON.parse(JSON.stringify(v));
  const str = (v, n) => String(v == null ? '' : v).slice(0, n);

  // ── The store ──────────────────────────────────────────────────────────
  function blank() { return { npcs: [], encounters: [], active: '', live: '', notes: '', jobs: [], draft: null }; }
  function tidyRec(r) {
    if (!r || typeof r !== 'object' || !r.id) return null;
    return {
      id: str(r.id, 40), name: str(r.name, 60), itemKey: str(r.itemKey, 40), kind: r.kind === 'droid' ? 'droid' : 'living',
      stats: r.stats && typeof r.stats === 'object' ? Sheet.cleanCompStats(r.stats) : null,
      kit: Array.isArray(r.kit) ? r.kit.filter(e => e && e.id && e.src === 'custom').slice(0, 20) : [],
      stockOff: r.stockOff && typeof r.stockOff === 'object' ? { w: (r.stockOff.w || []).slice(0, 20), g: (r.stockOff.g || []).slice(0, 20) } : { w: [], g: [] },
      notes: str(r.notes, 2000),
    };
  }
  function tidy(d) {
    const out = blank();
    if (!d || typeof d !== 'object') return out;
    out.npcs = (Array.isArray(d.npcs) ? d.npcs : []).map(tidyRec).filter(Boolean).slice(0, 300);
    out.encounters = (Array.isArray(d.encounters) ? d.encounters : []).filter(e => e && e.id).slice(0, 60).map(e => ({
      id: str(e.id, 40), name: str(e.name, 60), notes: str(e.notes, 4000),
      round: Math.max(1, Math.round(+e.round) || 1), seen: Math.max(0, Math.round(+e.seen) || 0),
      foes: (Array.isArray(e.foes) ? e.foes : []).map(f => {
        const r = tidyRec(f);
        if (!r) return null;
        return Object.assign(r, {
          size: Math.max(1, Math.min(12, Math.round(+f.size) || 1)), wCur: Math.max(0, Math.round(+f.wCur) || 0), sCur: Math.max(0, Math.round(+f.sCur) || 0),
          crits: (Array.isArray(f.crits) ? f.crits : []).filter(c => c && c.id && c.roll > 0).slice(0, 30), critMod: Math.max(0, Math.min(100, +f.critMod || 0)),
          acted: !!f.acted,
          conds: (Array.isArray(f.conds) ? f.conds : []).filter(c => c && c.id && c.name).slice(0, 12)
            .map(c => ({ id: str(c.id, 40), name: str(c.name, 40), rounds: +c.rounds > 0 ? Math.min(99, Math.round(+c.rounds)) : null })),
          init: f.init && typeof f.init === 'object' ? { s: Math.round(+f.init.s) || 0, a: Math.round(+f.init.a) || 0 } : null,
        });
      }).filter(Boolean).slice(0, 40),
    }));
    out.active = out.encounters.some(e => e.id === d.active) ? d.active : (out.encounters[0] ? out.encounters[0].id : '');
    out.live = out.encounters.some(e => e.id === d.live) ? d.live : '';
    out.notes = str(d.notes, 20000);
    // The Jobs tab's own (app/gmjobs.js), which knows their shape.
    const jobs = typeof GMJobs !== 'undefined' ? GMJobs : null;
    out.jobs = jobs ? jobs.tidy(d.jobs) : (Array.isArray(d.jobs) ? d.jobs : []);
    out.draft = jobs ? jobs.tidyDraft(d.draft) : d.draft || null;
    return out;
  }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function keep(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; } }
  const pick = (d, fields) => { const o = {}; fields.forEach(k => { o[k] = d[k]; }); return o; };
  const isBlank = d => !(d.npcs || []).length && !(d.encounters || []).length && !d.notes && !(d.jobs || []).length;
  // The single store of before, split once: its library becomes the
  // library and the rest the desk of the campaign then picked. Each keeps
  // the old stamp, so two devices that held the same copy agree.
  function split() {
    if (localStorage.getItem(SPLIT)) return;
    const old = read(OLD);
    if (old && typeof old === 'object') {
      const d = tidy(old), rev = +old.rev || 0, to = hooks.firstDesk ? hooks.firstDesk() || '' : '';
      if (!read(LIB)) keep(LIB, Object.assign({ rev }, pick(d, LIB_FIELDS)));
      if (!read(deskKey(to))) keep(deskKey(to), Object.assign({ rev }, pick(d, DESK_FIELDS)));
    }
    try { localStorage.setItem(SPLIT, '1'); } catch (e) {}
  }
  // Read one part from the device into memory, and note what it was.
  function loadPart(which, saved) {
    const d = tidy(saved || {});
    const fields = which === 'lib' ? LIB_FIELDS : DESK_FIELDS;
    fields.forEach(k => { data[k] = d[k]; });
    part[which] = { rev: (saved && +saved.rev) || 0, json: JSON.stringify(pick(data, fields)) };
  }
  function get() {
    if (data) return data;
    split();
    data = tidy({});
    if (deskId === null) deskId = (hooks.desk && hooks.desk()) || '';
    loadPart('lib', read(LIB));
    loadPart('desk', read(deskKey(deskId)));
    return data;
  }
  // Use another campaign's desk (its id, or '' for none): the one in use is
  // already kept, so this only reads. The cloud is asked for that desk.
  function useDesk(id) {
    id = id || '';
    if (data && deskId === id) return false;
    if (!data) { deskId = id; get(); }
    else { deskId = id; loadPart('desk', read(deskKey(id))); }
    if (hooks.changed) hooks.changed();
    if (hooks.redraw) hooks.redraw();
    return true;
  }
  // Stamp and keep each part that really changed (with the stamp given,
  // or now).
  function writeParts(at) {
    const d = get(), now = Date.now();
    let changed = false;
    [['lib', LIB_FIELDS, LIB], ['desk', DESK_FIELDS, deskKey(deskId)]].forEach(([which, fields, key]) => {
      const json = JSON.stringify(pick(d, fields));
      if (json === part[which].json) return;
      const rev = at || Math.max(now, part[which].rev + 1);
      part[which] = { rev, json };
      keep(key, Object.assign({ rev }, JSON.parse(json)));
      changed = true;
    });
    return changed;
  }
  // A change: keep it, and let the cloud know.
  function save() {
    if (writeParts() && hooks.changed) hooks.changed();
  }
  // For cloud.js: the parts to sync, each with its own document. A part
  // taken from the cloud replaces this device's copy (kept once in BACKUP);
  // a desk taken while another is in use goes only to the device.
  function take(which, id, json, rev) {
    let theirs = null;
    try { theirs = JSON.parse(json); } catch (e) { return; }
    if (!theirs || typeof theirs !== 'object') return;
    const key = which === 'lib' ? LIB : deskKey(id);
    const fields = which === 'lib' ? LIB_FIELDS : DESK_FIELDS;
    const mine = read(key);
    if (mine && !isBlank(tidy(mine))) keep(BACKUP, { key, at: Date.now(), data: mine });
    const d = tidy(theirs);
    keep(key, Object.assign({ rev: +rev || 0 }, pick(d, fields)));
    if (which === 'lib' || id === deskId) {
      loadPart(which, read(key));
      if (hooks.redraw) hooks.redraw();
    }
  }
  function parts() {
    get();
    const id = deskId;
    return [
      { doc: 'lib', get: () => ({ rev: part.lib.rev, json: part.lib.json }), set: (json, rev) => take('lib', '', json, rev), adopt },
      { doc: deskDoc(id),
        get: () => (id === deskId ? { rev: part.desk.rev, json: part.desk.json } : (s => ({ rev: (s && +s.rev) || 0, json: JSON.stringify(pick(tidy(s || {}), DESK_FIELDS)) }))(read(deskKey(id)))),
        set: (json, rev) => take('desk', id, json, rev) },
    ];
  }
  // The cloud has only the single store of before (a device that has not
  // split yet wrote it): split that, into parts this device has nothing in.
  function adopt(json, rev) {
    let old = null;
    try { old = JSON.parse(json); } catch (e) { return; }
    const d = tidy(old), r = +rev || 0;
    get();
    if (!part.lib.rev && isBlank(pick(data, LIB_FIELDS))) { LIB_FIELDS.forEach(k => { data[k] = d[k]; }); part.lib.json = ''; }
    if (!part.desk.rev && isBlank(pick(data, DESK_FIELDS))) { DESK_FIELDS.forEach(k => { data[k] = d[k]; }); part.desk.json = ''; }
    // Keep the old stamp, so other devices that split the same copy agree.
    writeParts(r || 0);
    if (hooks.redraw) hooks.redraw();
  }

  // ── A campaign's prep as a file ──
  const FILE_KIND = 'swrpg-gm-campaign';
  function exportFile() {
    const d = get();
    return { kind: FILE_KIND, v: 1, at: new Date().toISOString(),
      campaign: { id: deskId, name: (hooks.deskName && hooks.deskName(deskId)) || '' },
      desk: clone(pick(d, DESK_FIELDS)), library: clone(pick(d, LIB_FIELDS)) };
  }
  // What a file would do: null when it is not one of these.
  function readFile(obj) {
    if (!obj || typeof obj !== 'object' || obj.kind !== FILE_KIND || !obj.desk) return null;
    const desk = tidy(obj.desk), lib = tidy(obj.library || {}), have = new Set(get().npcs.map(r => r.id));
    const fresh = lib.npcs.filter(r => !have.has(r.id));
    return { desk, fresh, name: str(obj.campaign && obj.campaign.name, 60),
      counts: { encounters: desk.encounters.length, jobs: desk.jobs.length, notes: !!desk.notes, npcs: lib.npcs.length, fresh: fresh.length } };
  }
  // Replace this desk with the file's, and add the file's library entries
  // that are not already in this one. Gives how many were added.
  function importFile(obj) {
    const f = readFile(obj);
    if (!f) return -1;
    const d = get();
    // What it replaces is kept once, as a copy that lost a sync is.
    if (!isBlank(pick(d, DESK_FIELDS))) keep(BACKUP, { key: deskKey(deskId), at: Date.now(), data: Object.assign({ rev: part.desk.rev }, pick(d, DESK_FIELDS)) });
    DESK_FIELDS.forEach(k => { d[k] = f.desk[k]; });
    const room = Math.max(0, 300 - d.npcs.length), add = f.fresh.slice(0, room);
    d.npcs = d.npcs.concat(add);
    _view = 'table'; _undo = []; _note = '';
    save();
    if (hooks.redraw) hooks.redraw();
    return add.length;
  }

  // ── Records ────────────────────────────────────────────────────────────
  // The thing a stat card calls the companion's "item": its name and whether
  // it is a droid (repaired with Mechanics) or living (healed with Medicine).
  function itemFor(rec) {
    const base = rec.itemKey && Engine.getGear(rec.itemKey);
    const adv = !base && rec.itemKey && advByKey(rec.itemKey);
    return { name: rec.name || (base && base.name) || (adv && adv.name) || 'Adversary',
      type: base ? base.type : ((adv ? adv.kind : rec.kind) === 'droid' ? 'Droids' : 'Adversary') };
  }
  // The rulebooks' stat blocks an adversary can be started from: the core
  // books' adversaries (data/adversaries.js) and the droids and beasts sold
  // as companions (data/companions.js). Both keep their numbers in
  // SW.companionStats, by key.
  const advByKey = key => (SW.adversaries || []).find(a => a.key === key) || null;
  let _catalogue = null;
  function catalogue() {
    if (_catalogue) return _catalogue;
    const stats = SW.companionStats || {};
    const src = s => (s && s[0] ? s[0].book + (s[0].page ? ' p.' + s[0].page : '') : '');
    const advs = (SW.adversaries || []).filter(a => stats[a.key]).map(a => ({
      key: a.key, name: a.name, tier: stats[a.key].tier, group: a.group || '', blurb: a.blurb || '', source: src(a.sources),
      book: (a.sources || []).map(s => s.book), kind: a.kind }));
    const comps = Object.keys(stats).map(k => Engine.getGear(k)).filter(Boolean).map(g => ({
      key: g.key, name: g.name, tier: stats[g.key].tier, group: g.type === 'Droids' ? 'Droids for sale' : 'Beasts for sale', blurb: '', source: src(g.sources),
      book: ['Droids and beasts for sale'], kind: g.type === 'Droids' ? 'droid' : 'living' }));
    _catalogue = advs.concat(comps).sort((a, b) => a.name.localeCompare(b.name));
    return _catalogue;
  }
  const _find = { q: '', tier: '', book: '', open: false };
  function catalogueResults() {
    const q = _find.q.trim().toLowerCase();
    const list = catalogue().filter(e => (!_find.tier || e.tier === _find.tier) && (!_find.book || e.book.includes(_find.book))
      && (!q || (e.name + ' ' + e.group).toLowerCase().includes(q)));
    const shown = list.slice(0, 40);
    return `<div class="gm-cat-count">${list.length} ${list.length === 1 ? 'match' : 'matches'}${list.length > shown.length ? `, showing the first ${shown.length}: type to narrow it down` : ''}</div>
      ${shown.map(e => `
        <div class="sell-row gm-cat-row">
          <div class="sell-main"><span class="sell-name">${esc(e.name)} <em class="gm-tier ${esc(e.tier)}">${TIER[e.tier] || ''}</em></span>
            <span class="sell-sub">${esc([e.group, e.source].filter(Boolean).join(' · '))}</span>
            ${e.blurb ? `<span class="gm-cat-blurb">${esc(e.blurb)}</span>` : ''}</div>
          <button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-book" data-key="${esc(e.key)}">Add</button>
        </div>`).join('') || '<div class="cart-empty">Nothing matches.</div>'}`;
  }
  function catalogueHtml() {
    const books = [...new Set(catalogue().flatMap(e => e.book))];
    return `
      <details class="tb-tool gm-cat" data-gm-fold="catalogue"${_find.open ? ' open' : ''}>
        <summary><span>From the rulebooks</span><span class="tb-tool-sub">${catalogue().length} stat blocks</span></summary>
        <div class="tb-tool-body">
          <div class="gm-bar">
            <input class="contact-input gm-cat-q" data-gm-find="q" value="${esc(_find.q)}" placeholder="Search by name or kind, e.g. stormtrooper" aria-label="Search the rulebooks" autocomplete="off" spellcheck="false">
            <select class="contact-input" data-gm-find="tier" aria-label="Type">
              <option value="">Any type</option>${['minion', 'rival', 'nemesis'].map(t => `<option value="${t}"${_find.tier === t ? ' selected' : ''}>${TIER[t]}</option>`).join('')}</select>
            <select class="contact-input" data-gm-find="book" aria-label="Book">
              <option value="">Any book</option>${books.map(b => `<option value="${esc(b)}"${_find.book === b ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>
          </div>
          <div class="gm-cat-results" data-gm-results>${catalogueResults()}</div>
        </div>
      </details>`;
  }
  const baseStats = rec => Sheet.companionStats(rec) || Sheet.cleanCompStats({ tier: 'rival', ch: { br: 2, ag: 2, int: 2, cun: 2, will: 2, pr: 2 }, soak: 2, wounds: 10 });
  const activeEnc = () => get().encounters.find(e => e.id === get().active) || null;
  const liveEnc = () => get().encounters.find(e => e.id === get().live) || null;
  // The Table tab's two views: the table itself, and the encounter builder.
  let _view = 'table';
  // The encounter the buttons on screen are about: the one being built on
  // the Encounters subtab, otherwise the one being fought on the Table.
  const curEnc = () => (_view === 'encounters' ? activeEnc() : liveEnc());
  // A foe as it fights. A minion group shares one pool of wounds (each
  // minion's threshold times the group's size), loses a minion each time the
  // damage passes another minion's share, and rolls its group skills at one
  // rank per minion standing beyond the first.
  const fallen = (wounds, each) => Math.max(0, Math.floor(((wounds || 0) - 1) / each));
  function foeView(foe) {
    const st = clone(baseStats(foe));
    const out = { stats: st, group: null };
    if (st.tier === 'minion') {
      const each = Math.max(1, st.wounds), size = Math.max(1, foe.size || 1);
      const standing = Math.max(0, size - fallen(foe.wCur, each));
      st.wounds = each * size;
      st.skills = (st.skills || []).map(([n, r]) => [n, r == null ? Math.max(0, Math.min(5, standing - 1)) : r]);
      out.group = { size, standing, each };
    }
    return out;
  }
  // For wizard.js: the record a stat card's button is about, and how to keep
  // a change to it. (Library entries are edited in place; a foe is shown
  // through foeView, so only what the fight changed is copied back.)
  function find(b) {
    const d = get();
    if (b.dataset.gmNpc) {
      const rec = d.npcs.find(r => r.id === b.dataset.gmNpc);
      return rec ? { rec, it: itemFor(rec), key: 'gm:' + rec.id, gm: true, commit() { save(); hooks.redraw(); } } : null;
    }
    const [eid, fid] = String(b.dataset.gmFoe || '').split(':');
    const enc = d.encounters.find(e => e.id === eid), foe = enc && enc.foes.find(f => f.id === fid);
    if (!foe) return null;
    const rec = Object.assign(clone(foe), { stats: foeView(foe).stats });
    return { rec, it: itemFor(foe), key: 'gmfoe:' + foe.id, gm: true,
      commit() {
        const group = foeView(foe).group;
        const newCrit = (rec.crits || []).length > (foe.crits || []).length;
        remember(`${nameOf(foe)}: ${newCrit ? 'Critical Injury' : 'tracker changed'}`, enc, [foe.id]);
        foe.wCur = rec.wCur || 0; foe.sCur = rec.sCur || 0; foe.critMod = rec.critMod || 0;
        // A minion group takes a Critical Injury as the loss of one minion.
        if (group && newCrit) dropMinion(foe); else foe.crits = rec.crits || [];
        save(); hooks.redraw();
      } };
  }

  // ── Adversaries ────────────────────────────────────────────────────────
  const TIER = { minion: 'Minion', rival: 'Rival', nemesis: 'Nemesis' };
  function adversariesHtml() {
    const d = get(), enc = activeEnc();
    const cards = d.npcs.map(rec => {
      const it = itemFor(rec), st = baseStats(rec);
      const tg = Sheet.cardToggle('gmnpc:' + rec.id, { inner: true });
      return `
        <div class="comp-card gm-card${tg.cls}"${tg.attrs}>
          <div class="pf-card-bar">
            <span class="pf-tag">${TIER[st.tier] || 'Rival'}</span>
            <input class="pg-nickname" data-gm-field="npc-name" data-id="${esc(rec.id)}" value="${esc(rec.name)}" placeholder="${esc(it.name)}" maxlength="60" spellcheck="false" aria-label="Name">
            <button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-fight" data-id="${esc(rec.id)}" title="${enc ? 'Add a copy to ' + esc(enc.name || 'the encounter') + ', the one open on the Encounters subtab' : 'Start an encounter with it'}">+ Encounter</button>
            ${tg.chev}
          </div>
          <div class="comp-model">${rec.itemKey ? esc((catalogue().find(e => e.key === rec.itemKey) || {}).name || 'From the rulebooks') + esc((s => s ? ' · ' + s : '')((catalogue().find(e => e.key === rec.itemKey) || {}).source)) : rec.kind === 'droid' ? 'Custom droid' : 'Custom adversary'}</div>
          <div class="card-detail">
            ${Sheet.companionStatsHtml(rec, it, { ref: `data-gm-npc="${esc(rec.id)}"`, edit: 'own', editKey: 'gm:' + rec.id, noGive: true, label: rec.name || it.name })}
            ${rec.itemKey ? '' : `<label class="gm-kind">Kind <select class="contact-input" data-gm-field="npc-kind" data-id="${esc(rec.id)}">
              <option value="living"${rec.kind === 'droid' ? '' : ' selected'}>Living (heals with Medicine)</option><option value="droid"${rec.kind === 'droid' ? ' selected' : ''}>Droid (repairs with Mechanics)</option></select></label>`}
            <textarea class="veh-notes" data-gm-field="npc-notes" data-id="${esc(rec.id)}" rows="2" maxlength="2000" placeholder="Tactics, motives, where the party meets them...">${esc(rec.notes)}</textarea>
            <div class="gm-acts">
              <button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-copy" data-id="${esc(rec.id)}">Duplicate</button>
              <button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-del" data-id="${esc(rec.id)}">Delete</button>
            </div>
          </div>
        </div>`;
    }).join('');
    return `
      <div class="step-header"><h2>Dossiers ${Reference.link('adversaries')}</h2>
        <p>Everyone the party meets, kept on file. Add an adversary from the rulebooks or build your own, change it to suit, then send copies into an encounter. Tap a skill or weapon to roll it.</p></div>
      <div class="settings-section-label">Adversaries</div>
      <div class="gm-bar">
        <button type="button" class="btn btn-primary btn-sm" data-gm-act="npc-new">New adversary</button>
      </div>
      ${catalogueHtml()}
      <div class="settings-section-label">Your library<span class="sell-count">${d.npcs.length}</span></div>
      <div class="play-inv play-comp gm-list">
        ${cards || '<div class="cart-empty">No adversaries yet. Add one from the rulebooks above, or make your own.</div>'}
      </div>`;
  }

  // ── Combat ─────────────────────────────────────────────────────────────
  const CONDITIONS = ['Disoriented', 'Staggered', 'Immobilized', 'Prone', 'Ensnared', 'Burning', 'Knocked out', 'Blinded', 'Frightened'];
  const COMBAT_FIELDS = ['wCur', 'sCur', 'crits', 'critMod', 'conds', 'acted', 'size', 'init'];
  const nameOf = foe => foe.name || itemFor(foe).name;
  const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
  // Wounds or strain past the threshold, or a minion group with none standing.
  function isDown(foe) {
    const v = foeView(foe), st = v.stats;
    if (v.group) return v.group.standing === 0;
    return (foe.wCur || 0) > st.wounds || !!(st.strain && (foe.sCur || 0) > st.strain);
  }
  // Take a hit or heal. kind: 'wound' | 'stun' | 'heal'. Soak comes off a
  // hit and a stun unless ignored; pierce takes points off the soak first.
  // Only a Nemesis tracks strain, so stun on anyone else lands as wounds.
  function applyHit(foe, opts) {
    const o = opts || {};
    const amount = Math.max(0, Math.round(+o.amount) || 0);
    const before = foeView(foe), st = before.stats, W = Math.max(1, st.wounds), who = nameOf(foe);
    if (!amount) return '';
    if (o.kind === 'heal') {
      const was = foe.wCur || 0;
      foe.wCur = Math.max(0, was - amount);
      return `${who} heals ${plural(was - foe.wCur, 'wound')}.`;
    }
    const soak = o.ignore ? 0 : Math.max(0, (st.soak || 0) - Math.max(0, Math.round(+o.pierce) || 0));
    const through = Math.max(0, amount - soak);
    const asStrain = o.kind === 'stun' && !!st.strain;
    if (asStrain) foe.sCur = Math.min(st.strain + 1, (foe.sCur || 0) + through);
    else foe.wCur = Math.min(W + 1, (foe.wCur || 0) + through);
    const sum = soak ? `${amount} − ${soak} soak = ${through}` : `${through}`;
    let tail = '';
    if (before.group) {
      const lost = before.group.standing - foeView(foe).group.standing;
      if (lost) tail = lost === before.group.standing ? ' The group is down.' : ` ${plural(lost, 'minion')} down.`;
    } else if (isDown(foe)) tail = ' Out of the fight.';
    return `${who}: ${sum} ${asStrain ? 'strain' : plural(through, 'wound').replace(/^\d+ /, '')}.${tail}`;
  }
  // A Critical Injury on a minion group takes one minion out of it.
  function dropMinion(foe) {
    const v = foeView(foe);
    if (!v.group) return false;
    const each = v.group.each, w = foe.wCur || 0;
    foe.wCur = Math.min(v.stats.wounds + 1, Math.max(w + each, (fallen(w, each) + 1) * each + 1));
    return true;
  }
  // A Critical Injury: d100, +10 for each one already held, plus any extra.
  function critFoe(foe, newId, roll100) {
    const who = nameOf(foe);
    if (dropMinion(foe)) return `${who}: Critical Injury, one minion down.`;
    if (!Array.isArray(foe.crits)) foe.crits = [];
    if (foe.crits.length >= 30) return `${who} can hold no more Critical Injuries.`;
    const roll = (roll100 || (1 + Math.floor(Math.random() * 100))) + foe.crits.length * 10 + Math.max(0, +foe.critMod || 0);
    foe.crits.push({ id: newId, roll });
    const row = (SW.criticalInjuries || []).find(r => roll >= r.min && roll <= r.max);
    return `${who}: Critical Injury ${roll}${row ? ', ' + row.name : ''}.`;
  }
  // A new round: nobody has acted yet, and timed conditions count down.
  function tickRound(enc, n) {
    const over = [];
    for (const foe of enc.foes) {
      foe.acted = false;
      foe.conds = (foe.conds || []).filter(c => {
        if (c.rounds == null) return true;
        c.rounds -= n;
        if (c.rounds > 0) return true;
        over.push(`${nameOf(foe)} is no longer ${c.name}`);
        return false;
      });
    }
    _undo = [];   // what was done last round stays done
    _note = over.length ? over.join('; ') + '.' : '';
  }
  // At a table the round is the table's: catch up when it moves on. Going
  // back and forward again counts nothing twice; ending the fight resets.
  function followRound(enc, it) {
    if (!it.slots.length) { if (enc.seen) { enc.seen = 0; return true; } return false; }
    if (!enc.seen) { enc.seen = it.round; return true; }
    if (it.round <= enc.seen) return false;
    tickRound(enc, it.round - enc.seen);
    enc.seen = it.round;
    return true;
  }
  // Undo keeps what each foe was before the last few changes (not saved).
  let _undo = [], _note = '';
  function remember(label, enc, ids) {
    const items = enc.foes.map((f, i) => ({ id: f.id, i, snap: clone(f) })).filter(x => ids.includes(x.id));
    _undo.push({ label, encId: enc.id, items });
    if (_undo.length > 20) _undo.shift();
    _note = '';
  }
  function relabel(text) { if (_undo.length && text) _undo[_undo.length - 1].label = text; }
  function undo() {
    const u = _undo.pop();
    const enc = u && get().encounters.find(e => e.id === u.encId);
    if (!enc) return false;
    u.items.forEach(({ id, i, snap }) => {
      const foe = enc.foes.find(f => f.id === id);
      if (!foe) enc.foes.splice(Math.min(i, enc.foes.length), 0, snap);
      else COMBAT_FIELDS.forEach(k => { foe[k] = snap[k]; });
    });
    _note = 'Undone: ' + u.label;
    return true;
  }
  // Everyone still standing rolls Cool (prepared) or Vigilance (caught out),
  // one roll to a minion group. At a table the results become enemy slots.
  function rollAllInit(enc, skill) {
    const up = enc.foes.filter(f => !isDown(f));
    if (!up.length) { hooks.notice('Nobody in this fight is standing.'); return null; }
    return up.map(foe => {
      const p = Sheet.compPool(foeView(foe).stats, skill);
      const r = Dice.quickRoll(p.abil, p.prof);
      foe.init = { s: r.s, a: r.a };
      return { label: nameOf(foe).slice(0, 30), s: r.s, a: r.a };
    });
  }

  // ── Encounter ──────────────────────────────────────────────────────────
  function initButtons(foe, st) {
    return ['Cool', 'Vigilance'].map(sk => {
      const p = Sheet.compPool(st, sk);
      return `<button type="button" class="btn btn-secondary btn-sm" data-dice-ability="${p.abil}" data-dice-prof="${p.prof}" data-dice-boost="0" data-dice-adv="0"
        data-dice-label="${esc(foe.name || 'Enemy')}: Initiative (${sk})" data-dice-context="init" data-dice-skill="${sk}" data-init-name="${esc(foe.name || 'Enemy')}">Initiative: ${sk}</button>`;
    }).join('');
  }
  // run: on the Table, with everything a fight changes. Otherwise the
  // builder's row: who it is, how many, and its stat block.
  function foeRow(enc, foe, run) {
    const view = foeView(foe), it = itemFor(foe), st = view.stats;
    const rec = Object.assign(clone(foe), { stats: st });
    const tg = Sheet.cardToggle('gmfoe:' + foe.id, { inner: true });
    const W = Math.max(1, st.wounds), S = st.strain || 0, down = isDown(foe);
    const ref = `data-gm-foe="${esc(enc.id + ':' + foe.id)}"`;
    const id = `data-id="${esc(foe.id)}"`;
    const meter = (label, cur, max) => `<span class="gm-meter${cur > max ? ' out' : cur * 2 >= max && cur ? ' hurt' : ''}"><small>${label}</small> ${Math.min(cur, max + 1)}/${max}</span>`;
    const held = (foe.crits || []).length;
    const facts = [
      `<span class="gm-tier-fact">${TIER[st.tier] || 'Rival'}</span>`,
      `Soak ${st.soak || 0}`,
      st.defM || st.defR ? `Def ${st.defM || 0} | ${st.defR || 0}` : '',
      foe.init ? `Init ${foe.init.s}S ${foe.init.a}A` : '',
      held ? `${held} Critical ${held === 1 ? 'Injury' : 'Injuries'}` : '',
      down ? '<b class="gm-out">Out of the fight</b>' : '',
    ].filter(Boolean);
    const factLine = facts[0] + '<span class="gm-tier-fact"> &middot; </span>' + facts.slice(1).join(' &middot; ');
    return `
        <div class="comp-card gm-card gm-foe${run && down ? ' down' : ''}${run && foe.acted ? ' acted' : ''}${run ? '' : ' gm-foe-build'}${tg.cls}"${tg.attrs} data-foe="${esc(foe.id)}">
          <div class="pf-card-bar">
            ${run ? `<button type="button" class="gm-acted" data-gm-act="foe-acted" ${id} aria-pressed="${!!foe.acted}" title="${foe.acted ? 'Has acted this round' : 'Mark as having acted this round'}">${foe.acted ? '&#10003;' : ''}</button>` : ''}
            <span class="pf-tag">${TIER[st.tier] || 'Rival'}</span>
            <input class="pg-nickname" data-gm-field="foe-name" ${id} value="${esc(foe.name)}" placeholder="${esc(it.name)}" maxlength="60" spellcheck="false" aria-label="Name">
            ${run ? meter('W', foe.wCur || 0, W) + (S ? meter('S', foe.sCur || 0, S) : '') : ''}
            ${tg.chev}
          </div>
          ${run ? '' : `<div class="gm-combat" data-no-toggle>
            ${view.group ? `<div class="gm-group">Group of
              <button type="button" class="track-btn" data-gm-act="foe-size" data-d="-1" ${id} aria-label="one fewer">&minus;</button>
              <b>${view.group.size}</b>
              <button type="button" class="track-btn" data-gm-act="foe-size" data-d="1" ${id} aria-label="one more">+</button></div>` : ''}
            <div class="gm-facts">${[`Soak ${st.soak || 0}`, `Wounds ${W}`, S ? `Strain ${S}` : '', st.defM || st.defR ? `Def ${st.defM || 0} | ${st.defR || 0}` : ''].filter(Boolean).join(' &middot; ')}</div>
          </div>`}
          <div class="gm-combat${run ? '' : ' hidden'}" data-no-toggle>
            ${view.group ? `<div class="gm-group">Group of
              <button type="button" class="track-btn" data-gm-act="foe-size" data-d="-1" ${id} aria-label="one fewer">&minus;</button>
              <b>${view.group.size}</b>
              <button type="button" class="track-btn" data-gm-act="foe-size" data-d="1" ${id} aria-label="one more">+</button>
              <span>&middot; ${view.group.standing} standing</span></div>` : ''}
            <div class="gm-facts">${factLine}</div>
            <div class="gm-hit">
              <input class="contact-input" type="number" min="0" max="999" inputmode="numeric" data-hit="amount" placeholder="Damage" aria-label="Damage or healing">
              <input class="contact-input" type="number" min="0" max="20" inputmode="numeric" data-hit="pierce" placeholder="Pierce" aria-label="Pierce">
              <label class="gm-nosoak"><input type="checkbox" data-hit="ignore"> No soak</label>
              <span class="gm-hit-btns">
                <button type="button" class="btn btn-primary btn-sm" data-gm-act="foe-hit" data-kind="wound" ${id}>Hit</button>
                <button type="button" class="btn btn-secondary btn-sm" data-gm-act="foe-hit" data-kind="stun" ${id} title="Stun damage: strain, or wounds on those with no strain threshold">Stun</button>
                <button type="button" class="btn btn-secondary btn-sm" data-gm-act="foe-hit" data-kind="heal" ${id}>Heal</button>
                <button type="button" class="btn btn-secondary btn-sm" data-gm-act="foe-crit" ${id} title="${view.group ? 'One minion goes down' : 'Roll a Critical Injury'}">Crit</button>
              </span>
            </div>
            <div class="gm-conds">
              ${(foe.conds || []).map(c => `<button type="button" class="gm-cond" data-gm-act="cond-del" ${id} data-cond="${esc(c.id)}" title="Remove">${esc(c.name)}${c.rounds ? ` <small>${c.rounds}</small>` : ''} <i aria-hidden="true">&times;</i></button>`).join('')}
              <span class="gm-cond-add">
                <input class="contact-input" data-cond-in="name" list="gm-conditions" maxlength="40" placeholder="Condition" aria-label="Condition">
                <input class="contact-input" type="number" min="1" max="99" inputmode="numeric" data-cond-in="rounds" placeholder="Rds" aria-label="Rounds it lasts (blank until removed)">
                <button type="button" class="btn btn-secondary btn-sm" data-gm-act="cond-add" ${id}>Add</button>
              </span>
            </div>
          </div>
          <div class="card-detail">
            <div class="gm-acts">${run ? initButtons(foe, st) : ''}
              <button type="button" class="btn btn-secondary btn-sm" data-gm-act="foe-del" ${id}>Remove</button></div>
            ${Sheet.companionStatsHtml(rec, it, { ref, label: foe.name || it.name })}
            ${foe.notes ? `<div class="sveh-notes">${esc(foe.notes)}</div>` : ''}
          </div>
        </div>`;
  }
  const SUBS = [['table', 'Table'], ['encounters', 'Encounters']];
  function subTabs() {
    const n = get().encounters.length;
    return `<div class="equip-tabs gm-subtabs" role="tablist" aria-label="Table views">${SUBS.map(([k, name]) =>
      `<button type="button" role="tab" class="equip-tab${_view === k ? ' active' : ''}" aria-selected="${_view === k}" data-gm-act="sub" data-sub="${k}">${name}${k === 'encounters' ? `<span class="equip-tab-count">${n}</span>` : ''}</button>`).join('')}</div>`;
  }
  // The party at a glance: one slim row each. Tap one to read their sheet.
  function partyHtml(T) {
    const pcs = T.members.filter(m => m.charId);
    const meter = (label, cur, max) => { cur = Math.max(0, +cur || 0); max = Math.max(0, +max || 0);
      return `<span class="gm-meter${max && cur > max ? ' out' : cur * 2 >= max && cur ? ' hurt' : ''}"><small>${label}</small> ${cur}/${max}</span>`; };
    return `
      <div class="settings-section-label">Party<span class="sell-count">${pcs.length}</span></div>
      <div class="gm-party">${pcs.map(m => {
        const crits = Math.max(0, +m.crits || 0);
        return `<button type="button" class="gm-pc" data-gm-act="pc-sheet" data-uid="${esc(m.uid)}" title="Read ${esc(str(m.charName || 'this character', 60))}'s sheet">
          <b>${esc(str(m.charName || 'Unnamed', 40))}</b>
          ${meter('W', m.wound, m.woundMax)}${meter('S', m.strain, m.strainMax)}
          <span class="gm-pc-facts">Soak ${+m.soak || 0} &middot; Def ${+m.defM || 0} | ${+m.defR || 0}${crits ? ` &middot; <em>${crits} Crit${crits === 1 ? '' : 's'}</em>` : ''}</span>
        </button>`;
      }).join('') || `<div class="cart-empty">${T.members.length ? 'Nobody has brought a character into the campaign yet.' : 'Nobody has joined yet. The invite link is on the Campaign tab.'}</div>`}</div>`;
  }
  // The fight opened on the Table: the round, then everyone in it.
  function fightHtml(T, it) {
    const d = get(), enc = liveEnc();
    if (!enc) {
      return `<div class="settings-section-label">Fight</div>
      <div class="cart-empty">No fight on the table. Open a prepared encounter above${d.encounters.length ? '' : ', once you have built one on the Encounters subtab'}.</div>`;
    }
    const live = !!(it && it.slots.length);
    const top = _undo.length ? _undo[_undo.length - 1] : null;
    const said = _note || (top && top.encId === enc.id ? top.label : '');
    const lib = d.npcs.length ? `
        <span class="gm-bar-pair"><select class="contact-input" data-gm-in="foe" aria-label="An adversary from your dossiers">${d.npcs.map(r => `<option value="${esc(r.id)}">${esc(r.name || itemFor(r).name)}</option>`).join('')}</select>
          <button type="button" class="btn btn-secondary btn-sm" data-gm-act="foe-add">Add to the fight</button></span>` : '';
    return `
      <div class="settings-section-label">Fight: ${esc(enc.name || 'Untitled encounter')}<span class="sell-count">${enc.foes.length}</span></div>
      <div class="gm-roundbar">
        <b class="gm-round">Round ${live ? it.round : enc.round}</b>
        ${live ? '<span class="gm-round-note">follows the initiative order</span>'
          : '<button type="button" class="btn btn-secondary btn-sm" data-gm-act="round-next">Next round</button>'}
        ${enc.foes.length ? `<span class="gm-rollall">Roll initiative
          <button type="button" class="btn btn-secondary btn-sm" data-gm-act="init-all" data-skill="Cool" title="Everyone saw it coming">Cool</button>
          <button type="button" class="btn btn-secondary btn-sm" data-gm-act="init-all" data-skill="Vigilance" title="Caught off guard">Vigilance</button></span>` : ''}
      </div>
      ${said ? `<div class="gm-last" role="status"><span>${esc(said)}</span>${top && top.encId === enc.id ? '<button type="button" class="btn btn-secondary btn-sm" data-gm-act="undo">Undo</button>' : ''}</div>`
        : top && top.encId === enc.id ? '<div class="gm-last"><button type="button" class="btn btn-secondary btn-sm" data-gm-act="undo">Undo</button></div>' : ''}
      <datalist id="gm-conditions">${CONDITIONS.map(c => `<option value="${c}">`).join('')}</datalist>
      <div class="play-inv play-comp gm-list">
        ${enc.foes.map(f => foeRow(enc, f, true)).join('') || '<div class="cart-empty">Nobody in this fight yet.</div>'}
      </div>
      ${enc.notes ? `<div class="sveh-notes gm-fight-notes">${esc(enc.notes)}</div>` : ''}
      <div class="gm-bar">${lib}
        <button type="button" class="btn btn-secondary btn-sm" data-gm-act="enc-reset">Reset fight</button>
        <button type="button" class="btn btn-secondary btn-sm" data-gm-act="enc-away" title="Clear it off the Table. The encounter and what has happened in it are kept.">Put away</button>
      </div>`;
  }
  function tableHtml() {
    const d = get(), T = hooks.table && hooks.table();
    const it = T ? Sheet.tableInit(T) : null, enc = liveEnc();
    if (enc && it && followRound(enc, it)) save();
    const none = what => `<div class="gm-note">Open a campaign on the Campaign tab to ${what}.</div>`;
    return `
      ${deskId ? '' : '<div class="gm-note">No campaign is open, so the notes, encounters and jobs here are kept apart from every campaign\'s. Each campaign has its own.</div>'}
      ${T ? partyHtml(T) : ''}
      ${T ? hooks.tools(T, ['session']) : none('roll the group\'s Obligation or Duty check against your players\' characters')}
      <div class="settings-section-label">Session notes</div>
      <textarea class="veh-notes gm-notes" data-gm-field="notes" rows="8" maxlength="20000" placeholder="Where the last session ended, loose threads, names you made up on the spot...">${esc(d.notes)}</textarea>
      <div class="settings-section-label">Prepared encounters<span class="sell-count">${d.encounters.length}</span></div>
      ${d.encounters.map(e => `
        <div class="sell-row gm-enc-row${e.id === d.live ? ' on' : ''}">
          <div class="sell-main"><span class="sell-name">${esc(e.name || 'Untitled encounter')}</span>
            <span class="sell-sub">${e.foes.length} ${e.foes.length === 1 ? 'enemy' : 'enemies'}${e.notes ? ' &middot; ' + esc(e.notes.slice(0, 80)) : ''}</span></div>
          ${e.id === d.live ? '<span class="gm-on-table">On the table</span>'
            : `<button type="button" class="btn btn-secondary btn-sm" data-gm-act="enc-open" data-id="${esc(e.id)}">Open</button>`}
        </div>`).join('') || '<div class="cart-empty">None yet. Build them on the Encounters subtab.</div>'}
      ${T ? hooks.tools(T, ['destiny', 'init']) : none('share the Destiny Pool and the initiative order with your players. Enemies, damage, conditions and rounds work here either way')}
      ${fightHtml(T, it)}`;
  }
  // The Encounters subtab: name, build and save a fight ahead of time.
  function builderHtml() {
    const d = get(), enc = activeEnc();
    const picker = d.encounters.length ? `
        <select class="contact-input" data-gm-field="enc-pick" aria-label="Encounter">${d.encounters.map(e => `<option value="${esc(e.id)}"${e.id === d.active ? ' selected' : ''}>${esc(e.name || 'Untitled encounter')}</option>`).join('')}</select>` : '';
    const lib = d.npcs.length ? `
        <span class="gm-bar-pair"><select class="contact-input" data-gm-in="foe" aria-label="An adversary from your dossiers">${d.npcs.map(r => `<option value="${esc(r.id)}">${esc(r.name || itemFor(r).name)}</option>`).join('')}</select>
          <button type="button" class="btn btn-primary btn-sm" data-gm-act="foe-add">Add to the encounter</button></span>` : '<span class="gm-note">You have no adversaries on file: add some on the Dossiers tab first.</span>';
    return `
      <div class="gm-bar">
        ${picker}
        <button type="button" class="btn btn-secondary btn-sm" data-gm-act="enc-new">New encounter</button>
        ${enc ? '<button type="button" class="btn btn-secondary btn-sm" data-gm-act="enc-del">Delete</button>' : ''}
      </div>
      ${enc ? `
      <div class="gm-bar gm-enc-head">
        <input class="contact-input gm-enc-name" data-gm-field="enc-name" value="${esc(enc.name)}" maxlength="60" placeholder="Name this encounter" aria-label="Encounter name">
        ${enc.id === d.live ? '<span class="gm-on-table">On the table</span>'
          : `<button type="button" class="btn btn-primary btn-sm" data-gm-act="enc-open" data-id="${esc(enc.id)}">Open on the Table</button>`}
      </div>
      <div class="settings-section-label">Enemies<span class="sell-count">${enc.foes.length}</span></div>
      <div class="play-inv play-comp gm-list">
        ${enc.foes.map(f => foeRow(enc, f, false)).join('') || '<div class="cart-empty">Nobody in this encounter yet.</div>'}
      </div>
      <div class="gm-bar">${lib}</div>
      <textarea class="veh-notes gm-enc-notes" data-gm-field="enc-notes" rows="3" maxlength="4000" placeholder="The scene: terrain, cover, what the enemies want, what happens on round three...">${esc(enc.notes)}</textarea>`
        : '<div class="cart-empty">No encounter yet. Start one, or send an adversary here from the Dossiers tab.</div>'}`;
  }
  function tablePageHtml() {
    const build = _view === 'encounters';
    return `
      <div class="step-header"><h2>Table ${Reference.link(build ? 'adversaries' : 'turn')}</h2>
        <p>${build ? 'Name, build and save your fights ahead of time. Enemies are copies from your dossiers, so changing one here leaves the original alone. Open one on the Table when the shooting starts.'
          : 'Everything you run a session from. Enemies\' wounds, strain, conditions and Critical Injuries are yours alone to see.'}</p></div>
      ${subTabs()}
      ${build ? builderHtml() : tableHtml()}`;
  }
  // The combat list's buttons. True when it was one of them.
  function combatAct(b, root) {
    const a = b.dataset.gmAct, enc = curEnc();
    if (a === 'undo') { if (undo()) { save(); hooks.redraw(); } return true; }
    if (!enc) return false;
    if (a === 'round-next') { enc.round++; tickRound(enc, 1); save(); hooks.redraw(); return true; }
    if (a === 'init-all') {
      remember(`Rolled initiative (${b.dataset.skill})`, enc, enc.foes.map(f => f.id));
      const slots = rollAllInit(enc, b.dataset.skill);
      if (!slots) { _undo.pop(); return true; }
      save();
      if (hooks.table && hooks.table()) hooks.postInit(slots);
      hooks.redraw();
      return true;
    }
    if (!/^(foe-(acted|hit|crit|size|del)|cond-(add|del))$/.test(a)) return false;
    const foe = enc.foes.find(f => f.id === b.dataset.id);
    if (!foe) return true;
    const row = b.closest('[data-foe]');
    const val = (attr, k) => row && row.querySelector(`[data-${attr}="${k}"]`);
    if (a === 'foe-hit') {
      const amount = +(val('hit', 'amount') || {}).value || 0;
      if (!(amount > 0)) { const el = val('hit', 'amount'); if (el) el.focus(); return true; }
      remember('', enc, [foe.id]);
      relabel(applyHit(foe, { kind: b.dataset.kind, amount, pierce: (val('hit', 'pierce') || {}).value, ignore: !!(val('hit', 'ignore') || {}).checked }));
    } else if (a === 'foe-crit') {
      remember('', enc, [foe.id]);
      relabel(critFoe(foe, hooks.genId()));
    } else if (a === 'foe-acted') {
      remember(`${nameOf(foe)}: ${foe.acted ? 'not yet acted' : 'acted'}`, enc, [foe.id]);
      foe.acted = !foe.acted;
    } else if (a === 'foe-size') {
      remember(`${nameOf(foe)}: group size changed`, enc, [foe.id]);
      foe.size = Math.max(1, Math.min(12, (foe.size || 1) + (+b.dataset.d || 0)));
    } else if (a === 'foe-del') {
      remember(`Removed ${nameOf(foe)}`, enc, [foe.id]);
      enc.foes = enc.foes.filter(f => f.id !== foe.id);
    } else if (a === 'cond-add') {
      const name = String((val('cond-in', 'name') || {}).value || '').trim();
      if (!name) { const el = val('cond-in', 'name'); if (el) el.focus(); return true; }
      if (!Array.isArray(foe.conds)) foe.conds = [];
      if (foe.conds.length >= 12) { hooks.notice('Twelve conditions is the most one enemy can hold.'); return true; }
      const rounds = Math.round(+(val('cond-in', 'rounds') || {}).value) || 0;
      remember(`${nameOf(foe)}: ${name}${rounds > 0 ? ` for ${plural(rounds, 'round')}` : ''}`, enc, [foe.id]);
      foe.conds.push({ id: hooks.genId(), name: name.slice(0, 40), rounds: rounds > 0 ? Math.min(99, rounds) : null });
    } else if (a === 'cond-del') {
      const c = (foe.conds || []).find(x => x.id === b.dataset.cond);
      if (!c) return true;
      remember(`${nameOf(foe)}: removed ${c.name}`, enc, [foe.id]);
      foe.conds = foe.conds.filter(x => x.id !== c.id);
    }
    save(); hooks.redraw();
    return true;
  }

  // A fight built from a list of rulebook adversaries ({name, size, count}),
  // for a job's opposition. Returns the new encounter's id.
  function buildEncounter(name, list) {
    const d = get();
    if (d.encounters.length >= 60) { hooks.notice('Up to 60 encounters can be kept.'); return ''; }
    const enc = { id: hooks.genId(), name: str(name, 60), notes: '', foes: [], round: 1, seen: 0 };
    (list || []).forEach(want => {
      const adv = (SW.adversaries || []).find(a => a.name === want.name);
      if (!adv) return;
      for (let i = 0; i < Math.max(1, want.count || 1) && enc.foes.length < 40; i++) {
        addFoe(enc, newNpc(adv.key));
        if (want.size) enc.foes[enc.foes.length - 1].size = want.size;
      }
    });
    d.encounters.push(enc); d.active = enc.id;
    save();
    return enc.id;
  }
  // Put a prepared encounter on the Table, ready to run.
  function openEncounter(id) {
    if (!get().encounters.some(e => e.id === id)) return false;
    get().active = id; get().live = id;
    _view = 'table';
    save();
    return true;
  }

  // ── Data: the Campaign tab's subtab ────────────────────────────────────
  const clock = at => new Date(at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  function syncLine() {
    const st = hooks.syncStatus ? hooks.syncStatus() : null;
    if (!st || !st.on) return '<span class="gm-sync-off">Not signed in: your prep is on this device only. Sign in under Settings to keep it in your account.</span>';
    if (st.busy) return '<span class="gm-sync-busy">Syncing&hellip;</span>';
    if (st.err) return `<span class="gm-sync-err">Couldn't sync: ${esc(st.err)}</span>`;
    return st.at ? `<span class="gm-sync-ok">In step with your account, as of ${esc(clock(st.at))}.</span>` : '<span>Not synced yet on this visit.</span>';
  }
  function dataHtml() {
    const d = get(), name = deskId ? (hooks.deskName && hooks.deskName(deskId)) || 'This campaign' : '';
    const st = hooks.syncStatus ? hooks.syncStatus() : null;
    const n = (k, one, many) => `${d[k].length} ${d[k].length === 1 ? one : many}`;
    return `
      <div class="gm-note gm-desk">${deskId ? `Prep for <b>${esc(name)}</b>` : 'No campaign is open, so this is the prep kept apart from every campaign\'s.'}
        <small>${[n('encounters', 'encounter', 'encounters'), n('jobs', 'job', 'jobs'), d.notes ? 'session notes' : 'no session notes'].join(' &middot; ')}, and ${n('npcs', 'dossier', 'dossiers')} shared by all your campaigns.</small></div>
      <div class="settings-section-label">Sync</div>
      <p class="cloud-note">Your prep lives on this device and, while you are signed in, in your account too, so it follows you to your other devices. It goes up by itself a moment after each change. Sync now does it at once, and brings in anything newer from your other devices.</p>
      <div class="gm-bar">
        <button type="button" class="btn btn-primary btn-sm" data-gm-data="sync"${st && st.on && !st.busy ? '' : ' disabled'}>Sync now</button>
        <span class="gm-sync" data-gm-sync role="status">${syncLine()}</span>
      </div>
      <div class="settings-section-label">Backup and restore</div>
      <p class="cloud-note">An export is this campaign's prep as one file: its session notes, encounters (with the fight on the Table) and job log, plus the dossiers every campaign shares. Keep it as a copy, or use it to move the prep to a device that is not signed in to your account.</p>
      <p class="cloud-note">Importing a file replaces this campaign's notes, encounters and job log with the file's, and adds the file's dossiers you do not already have. Nothing is taken out of your dossiers.</p>
      <div class="gm-bar">
        <button type="button" class="btn btn-secondary btn-sm" data-gm-data="export">Export campaign data</button>
        <button type="button" class="btn btn-secondary btn-sm" data-gm-data="import">Import campaign data</button>
      </div>`;
  }
  const slug = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  function dataAct(b) {
    const a = b.dataset.gmData;
    if (a === 'sync') {
      if (!hooks.syncNow) return;
      hooks.syncNow();
      syncShown();
    } else if (a === 'export') {
      const file = exportFile();
      const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url;
      const day = new Date(), ymd = [day.getFullYear(), day.getMonth() + 1, day.getDate()].map(n => String(n).padStart(2, '0')).join('-');
      link.download = `${slug(file.campaign.name) || (deskId ? 'campaign' : 'no-campaign')}_gm_${ymd}.json`;
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else if (a === 'import') {
      const input = document.createElement('input');
      input.type = 'file'; input.accept = '.json,application/json';
      input.addEventListener('change', () => {
        const f = input.files && input.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          let obj = null;
          try { obj = JSON.parse(reader.result); } catch (e) { obj = null; }
          const info = readFile(obj);
          if (!info) { hooks.notice('That file is not a campaign export from this app.'); return; }
          const c = info.counts, here = deskId ? `${(hooks.deskName && hooks.deskName(deskId)) || 'this campaign'}'s` : 'the no-campaign';
          const what = [`${c.encounters} ${c.encounters === 1 ? 'encounter' : 'encounters'}`, `${c.jobs} ${c.jobs === 1 ? 'job' : 'jobs'}`, c.notes ? 'session notes' : 'no session notes'].join(', ');
          hooks.ask(`Replace ${here} notes, encounters and job log with the file's${info.name ? ` (from "${info.name}")` : ''}: ${what}? ${c.fresh ? `${c.fresh} of its ${c.npcs} dossiers are new to you and are added.` : 'Its dossiers are all in yours already.'}`, () => {
            const added = importFile(obj);
            hooks.notice(`Imported.${added > 0 ? ` ${added} ${added === 1 ? 'dossier' : 'dossiers'} added.` : ''}${added < c.fresh ? ' Your dossiers are full (300), so some were left out.' : ''}`);
          });
        };
        reader.readAsText(f);
      });
      input.click();
    }
  }
  // The sync line follows the cloud while the Data view is open.
  function syncShown() {
    const el = typeof document !== 'undefined' && document.querySelector('[data-gm-sync]');
    if (!el) return;
    el.innerHTML = syncLine();
    const btn = document.querySelector('[data-gm-data="sync"]'), st = hooks.syncStatus ? hooks.syncStatus() : null;
    if (btn) btn.disabled = !(st && st.on && !st.busy);
  }
  function renderData(root) {
    root.innerHTML = dataHtml();
    if (root._gmDataWired) return;
    root._gmDataWired = true;
    root.addEventListener('click', e => { const b = e.target.closest('[data-gm-data]'); if (b) dataAct(b); });
  }

  // ── Buttons and fields ─────────────────────────────────────────────────
  function newNpc(itemKey) {
    const base = itemKey && catalogue().find(e => e.key === itemKey);
    return { id: hooks.genId(), name: base ? base.name : '', itemKey: base ? itemKey : '', kind: base && base.kind === 'droid' ? 'droid' : 'living',
      stats: base ? null : baseStats({}), kit: [], stockOff: { w: [], g: [] }, notes: '' };
  }
  function ensureEnc() {
    const d = get();
    let enc = activeEnc();
    if (!enc) { enc = { id: hooks.genId(), name: 'Encounter ' + (d.encounters.length + 1), notes: '', foes: [], round: 1, seen: 0 }; d.encounters.push(enc); d.active = enc.id; }
    return enc;
  }
  function addFoe(enc, npc) {
    const st = baseStats(npc);
    const n = enc.foes.filter(f => f.itemKey === npc.itemKey && (f.name || '').replace(/ \d+$/, '') === (npc.name || itemFor(npc).name)).length;
    const foe = Object.assign(clone(npc), { id: hooks.genId(), name: (npc.name || itemFor(npc).name) + (n ? ' ' + (n + 1) : ''),
      size: st.tier === 'minion' ? 3 : 1, wCur: 0, sCur: 0, crits: [], critMod: 0 });
    if (!foe.stats) foe.stats = clone(st);   // a copy: later edits to the library leave this fight alone
    enc.foes.push(foe);
  }
  function act(b, root) {
    const d = get(), a = b.dataset.gmAct, id = b.dataset.id;
    const val = k => { const el = root.querySelector(`[data-gm-in="${k}"]`); return el ? el.value : ''; };
    const enc = curEnc();
    if (a === 'sub') { _view = b.dataset.sub === 'encounters' ? 'encounters' : 'table'; hooks.redraw(); return; }
    if (a === 'pc-sheet') { if (hooks.sheet) hooks.sheet(b.dataset.uid); return; }
    if (a === 'npc-new' || a === 'npc-book') {
      if (d.npcs.length >= 300) { hooks.notice('The library holds up to 300 adversaries.'); return; }
      const rec = newNpc(a === 'npc-book' ? b.dataset.key : '');
      if (a === 'npc-book' && !rec.itemKey) return;
      d.npcs.unshift(rec);
      if (!Sheet.cardToggle('gmnpc:' + rec.id).open) Sheet.toggleCard('gmnpc:' + rec.id);
      if (!rec.itemKey) Sheet.compEditing.add('gm:' + rec.id);
    } else if (a === 'npc-copy') {
      const src = d.npcs.find(r => r.id === id);
      if (!src) return;
      d.npcs.splice(d.npcs.indexOf(src) + 1, 0, Object.assign(clone(src), { id: hooks.genId(), name: (src.name || itemFor(src).name) + ' (copy)' }));
    } else if (a === 'npc-del') {
      const src = d.npcs.find(r => r.id === id);
      if (!src) return;
      hooks.ask(`Delete ${src.name || itemFor(src).name} from your library? Copies already in encounters stay.`, () => { d.npcs = d.npcs.filter(r => r.id !== id); save(); hooks.redraw(); });
      return;
    } else if (a === 'npc-fight') {
      const src = d.npcs.find(r => r.id === id);
      if (!src) return;
      const to = ensureEnc();
      if (to.foes.length >= 40) { hooks.notice('An encounter holds up to 40 enemies.'); return; }
      addFoe(to, src);
      save(); hooks.redraw();
      hooks.notice(`${src.name || itemFor(src).name} added to ${to.name || 'the encounter'}.`);
      return;
    } else if (a === 'foe-add') {
      const src = d.npcs.find(r => r.id === val('foe'));
      if (!src || !enc) return;
      if (enc.foes.length >= 40) { hooks.notice('An encounter holds up to 40 enemies.'); return; }
      addFoe(enc, src);
    } else if (a === 'enc-new') {
      if (d.encounters.length >= 60) { hooks.notice('Up to 60 encounters can be kept.'); return; }
      const e = { id: hooks.genId(), name: 'Encounter ' + (d.encounters.length + 1), notes: '', foes: [], round: 1, seen: 0 };
      d.encounters.push(e); d.active = e.id;
    } else if (a === 'enc-del') {
      if (!enc) return;
      hooks.ask(`Delete ${enc.name || 'this encounter'} and the enemies in it? Your library is not touched.`, () => {
        d.encounters = d.encounters.filter(e => e.id !== enc.id);
        d.active = d.encounters[0] ? d.encounters[0].id : '';
        if (d.live === enc.id) d.live = '';
        save(); hooks.redraw();
      });
      return;
    } else if (a === 'enc-reset') {
      if (!enc) return;
      hooks.ask('Reset this fight? Wounds, strain, Critical Injuries, conditions, initiative and the round count all clear.', () => {
        enc.foes.forEach(f => { f.wCur = 0; f.sCur = 0; f.crits = []; f.critMod = 0; f.conds = []; f.acted = false; f.init = null; });
        enc.round = 1; enc.seen = 0; _undo = []; _note = '';
        save(); hooks.redraw();
      });
      return;
    } else if (a === 'enc-open') {
      if (!openEncounter(id)) return;
      hooks.redraw();
      window.scrollTo(0, 0);
      return;
    } else if (a === 'enc-away') {
      d.live = '';
    } else return;
    save(); hooks.redraw();
  }
  // Typed fields save as they change, without a redraw (so focus stays put).
  function field(el, live) {
    const d = get(), f = el.dataset.gmField, id = el.dataset.id, enc = curEnc();
    const npc = d.npcs.find(r => r.id === id), foe = enc && enc.foes.find(x => x.id === id);
    if (f === 'npc-name' && npc) npc.name = str(el.value, 60);
    else if (f === 'npc-notes' && npc) npc.notes = str(el.value, 2000);
    else if (f === 'npc-kind' && npc) { npc.kind = el.value === 'droid' ? 'droid' : 'living'; save(); hooks.redraw(); return; }
    else if (f === 'foe-name' && foe) foe.name = str(el.value, 60);
    else if (f === 'enc-name' && enc) enc.name = str(el.value, 60);
    else if (f === 'enc-notes' && enc) enc.notes = str(el.value, 4000);
    else if (f === 'notes') d.notes = str(el.value, 20000);
    else if (f === 'enc-pick') { if (live) return; d.active = el.value; save(); hooks.redraw(); return; }
    else return;
    save();
  }
  // The tab's container outlives each draw, so it is wired once.
  function wire(root) {
    if (root._gmWired) return;
    root._gmWired = true;
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-gm-act]');
      if (b && !combatAct(b, root)) act(b, root);
    });
    root.addEventListener('input', e => { const el = e.target.closest('[data-gm-field]'); if (el && el.tagName !== 'SELECT') field(el, true); });
    // Enter in a damage or condition box presses its button.
    root.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || !e.target.closest) return;
      const row = e.target.closest('[data-foe]');
      if (!row) return;
      const go = e.target.closest('.gm-hit') ? row.querySelector('[data-gm-act="foe-hit"][data-kind="wound"]')
        : e.target.closest('.gm-cond-add') ? row.querySelector('[data-gm-act="cond-add"]') : null;
      if (go && e.target.tagName === 'INPUT') { e.preventDefault(); go.click(); }
    });
    root.addEventListener('change', e => { const el = e.target.closest('[data-gm-field]'); if (el && el.tagName === 'SELECT') field(el, false); });
    // The rulebook browser: its search redraws only the results, so typing keeps its place.
    const search = e => {
      const el = e.target.closest('[data-gm-find]');
      if (!el) return;
      // A text box fires "change" as it loses focus, in the middle of the click
      // on a result: redrawing then would swallow that click.
      if (e.type === 'change' && el.tagName !== 'SELECT') return;
      _find[el.dataset.gmFind] = el.value;
      const box = root.querySelector('[data-gm-results]');
      if (box) box.innerHTML = catalogueResults();
    };
    root.addEventListener('input', search);
    root.addEventListener('change', search);
    root.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('[data-gm-fold="catalogue"]')) _find.open = e.target.open; }, true);
  }
  function render(tab, root) {
    root.innerHTML = tab === 'gm-dossiers' ? adversariesHtml() : tablePageHtml();
    wire(root);
  }

  function init(h) { hooks = h || {}; }
  return { init, render, find, get, save, parts, useDesk, desk: () => (get(), deskId), exportFile, readFile, importFile, renderData, syncShown, foeView, tidy, buildEncounter, openEncounter,
    showView(v) { _view = v === 'encounters' ? 'encounters' : 'table'; },
    isDown, applyHit, critFoe, dropMinion, tickRound, followRound, remember, relabel, undo };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = GM;
