'use strict';
// Game Master mode: the GM's own prep, kept apart from any character.
//
//   the store    in two parts, each kept on this device and stamped with
//                rev when it really changes:
//                  the library   what every campaign shares: npcs and
//                                shops (the saved storefronts)
//                                (localStorage sw_gm_lib)
//                  a desk        one campaign's own: encounters, notes, the
//                                job log, scenes, points on the Galaxy
//                                Map (sw_gm_desk_<campaign>, or
//                                sw_gm_desk_none for prep with no campaign)
//                The desk in use follows the campaign Game Master mode runs
//                (useDesk). In memory the two are one object, as before the
//                split; save() writes back only the part that changed. Each
//                part syncs through cloud.js when signed in (newest wins;
//                the copy that lost is kept once in sw_gm_backup).
//                sw_gm_v1 is the single store of before: split once, into
//                the library and the desk of the campaign then picked.
//   the library  npcs: everyone in the Dossiers, each filed under one list
//                (list: 'adv' adversaries, 'ally' allies, 'npc' other NPCs).
//                Each is shaped like a companion record ({id, name, itemKey,
//                kind, stats, kit, stockOff, notes}), so sheet.js draws and
//                edits it with the companion stat card. itemKey names a
//                droid or beast block it was started from; '' is a custom
//                one. An ally or NPC may have no stat block (stats null and
//                no itemKey); an adversary always has one. The story card
//                adds role, species, where, tie (a player character), wants,
//                offers, persona and face (a small JPEG data URL).
//   encounters   {id, name, notes, foes}. A foe is a copy of a library entry
//                plus what the fight does to it (size for a minion group,
//                wCur, sCur, crits, critMod). `active` is the one being
//                built under Adventure › Encounters; `live` is the one
//                opened on the Table, where its fight is run. A scene is
//                built under Adventure › Scenes (`scene`) and run on the
//                Table once opened (`liveScene`).
//   the tabs     Dossiers, Adventure (the prep: Encounters, Scenes, and Jobs
//                drawn by app/gmjobs.js through hooks.jobs) and Table (the
//                party, the session check, Destiny, what is ready to run, the
//                open scene and fight, initiative and notes) are drawn here.
//                Campaign, Rewards and HoloNet are drawn by wizard.js, which
//                owns the campaign panel.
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
  const LIB_FIELDS = ['npcs', 'shops'], DESK_FIELDS = ['encounters', 'active', 'live', 'notes', 'jobs', 'draft', 'scenes', 'scene', 'liveScene', 'rolls', 'drawings', 'points'];
  let data = null, hooks = {};
  // Which desk is in memory, and each part's stamp and what was last kept.
  let deskId = null;
  const part = { lib: { rev: 0, json: '' }, desk: { rev: 0, json: '' } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = v => JSON.parse(JSON.stringify(v));
  const str = (v, n) => String(v == null ? '' : v).slice(0, n);

  // ── The store ──────────────────────────────────────────────────────────
  function blank() { return { npcs: [], shops: [], encounters: [], active: '', live: '', notes: '', jobs: [], draft: null, scenes: [], scene: '', liveScene: '', rolls: [], drawings: [], points: [] }; }
  const LIST_KEYS = ['adv', 'ally', 'npc'];
  // A portrait: a small picture, nothing else.
  const okFace = f => typeof f === 'string' && f.length <= 24000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f);
  // A library entry (story: with its story card) or a foe (without).
  function tidyRec(r, story) {
    if (!r || typeof r !== 'object' || !r.id) return null;
    const out = {
      id: str(r.id, 40), name: str(r.name, 60), itemKey: str(r.itemKey, 40), kind: r.kind === 'droid' ? 'droid' : 'living',
      stats: r.stats && typeof r.stats === 'object' ? Sheet.cleanCompStats(r.stats) : null,
      kit: Array.isArray(r.kit) ? r.kit.filter(e => e && e.id && e.src === 'custom').slice(0, 20) : [],
      stockOff: r.stockOff && typeof r.stockOff === 'object' ? { w: (r.stockOff.w || []).slice(0, 20), g: (r.stockOff.g || []).slice(0, 20) } : { w: [], g: [] },
      notes: str(r.notes, 2000),
    };
    if (!story) return out;
    Object.assign(out, {
      list: LIST_KEYS.includes(r.list) ? r.list : 'adv',
      role: str(r.role, 60), species: str(r.species, 40), where: str(r.where, 80), tie: str(r.tie, 60),
      wants: str(r.wants, 300), offers: str(r.offers, 300), persona: str(r.persona, 400), face: okFace(r.face) ? r.face : '',
    });
    // An adversary always fights, so it always has numbers.
    if (out.list === 'adv' && !out.stats && !out.itemKey) out.stats = baseStats({});
    return out;
  }
  function tidy(d) {
    const out = blank();
    if (!d || typeof d !== 'object') return out;
    out.npcs = (Array.isArray(d.npcs) ? d.npcs : []).map(r => tidyRec(r, true)).filter(Boolean).slice(0, 300);
    // Saved storefronts (app/shops.js knows their shape).
    out.shops = typeof Shops !== 'undefined' ? Shops.tidy(d.shops) : (Array.isArray(d.shops) ? d.shops : []);
    out.encounters = (Array.isArray(d.encounters) ? d.encounters : []).filter(e => e && e.id).slice(0, 60).map(e => ({
      id: str(e.id, 40), name: str(e.name, 60), notes: str(e.notes, 4000),
      round: Math.max(1, Math.round(+e.round) || 1), seen: Math.max(0, Math.round(+e.seen) || 0),
      foes: (Array.isArray(e.foes) ? e.foes : []).map(f => {
        const r = tidyRec(f, false);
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
    // Scenes (app/scenes.js knows their shape), and the one open.
    out.scenes = typeof Scenes !== 'undefined' ? Scenes.tidy(d.scenes) : (Array.isArray(d.scenes) ? d.scenes : []);
    out.scene = out.scenes.some(s => s.id === d.scene) ? d.scene : (out.scenes[0] ? out.scenes[0].id : '');
    out.liveScene = out.scenes.some(s => s.id === d.liveScene) ? d.liveScene : '';   // the one open on the Table
    // Rolls the players sent back for checks the GM called for (app/calls.js).
    out.rolls = typeof Calls !== 'undefined' ? Calls.tidyLog(d.rolls) : (Array.isArray(d.rolls) ? d.rolls : []);
    // Drawing pages beside the typed notes (app/drawing.js).
    out.drawings = typeof Drawing !== 'undefined' ? Drawing.tidy(d.drawings) : (Array.isArray(d.drawings) ? d.drawings : []);
    // Points of interest on the Galaxy Map (app/gmmap.js).
    out.points = typeof GMMap !== 'undefined' ? GMMap.tidy(d.points) : (Array.isArray(d.points) ? d.points : []);
    return out;
  }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function keep(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; } }
  const pick = (d, fields) => { const o = {}; fields.forEach(k => { o[k] = d[k]; }); return o; };
  const isBlank = d => !(d.npcs || []).length && !(d.shops || []).length &&!(d.encounters || []).length && !d.notes && !(d.jobs || []).length && !(d.scenes || []).length && !(d.drawings || []).length && !(d.points || []).length;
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
    const haveShop = new Set(get().shops.map(s => s.id)), freshShops = lib.shops.filter(s => !haveShop.has(s.id));
    return { desk, fresh, freshShops, name: str(obj.campaign && obj.campaign.name, 60),
      counts: { encounters: desk.encounters.length, jobs: desk.jobs.length, notes: !!desk.notes, drawings: desk.drawings.length, points: desk.points.length, npcs: lib.npcs.length, fresh: fresh.length } };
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
    d.shops = d.shops.concat(f.freshShops.slice(0, Math.max(0, 60 - d.shops.length)));
    _undo = []; _note = '';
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
        <summary><span class="fold-lbl">From the rulebooks</span><span class="tb-tool-sub">${catalogue().length} stat blocks</span></summary>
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
  // Which tab is drawn (the Table runs the session; Adventure is the prep),
  // and which of Adventure's subtabs is open.
  let _tab = 'gm-table', _adv = 'encounters';
  const building = () => _tab === 'gm-adventure';
  // The encounter the buttons on screen are about: the one being built under
  // Adventure, otherwise the one being fought on the Table.
  const curEnc = () => (building() && _adv === 'encounters' ? activeEnc() : liveEnc());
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

  // ── Dossiers ──────────────────────────────────────────────────────────
  const TIER = { minion: 'Minion', rival: 'Rival', nemesis: 'Nemesis' };
  const LISTS = [['adv', 'Adversaries'], ['ally', 'Allies'], ['npc', 'NPCs']];
  const ONE = { adv: 'Adversary', ally: 'Ally', npc: 'NPC' };
  const ABOUT = {
    adv: 'Everyone who wants the party dead, kept on file. Add one from the rulebooks, build your own or quick-build one, change it to suit, then send copies into an encounter. Tap a skill or weapon to roll it.',
    ally: 'Contacts, mentors, fixers: the people who care whether the party lives. Each has a story card, and a stat block if they ever fight.',
    npc: 'Everyone else the party deals with: officials, shopkeepers, informants, rivals who are not shooting at them yet.',
  };
  let _dos = 'adv';
  const _fold = new Set(['qb']);
  const _qb = { tier: { adv: 'rival', ally: '', npc: '' }, role: '', species: '' };
  const _names = { style: '', list: [] };
  let _dosQ = '';
  // The last one moved to another list, said once on the list it left.
  let _moved = null;
  // The card whose "Send to Contacts" picker is open: {id, uids, note}.
  let _send = null;
  // Who at the live table plays a character: those a card can be sent to.
  const seatedPcs = () => {
    const T = hooks.table && hooks.table();
    return T ? T.members.filter(m => m.charId && m.uid !== T.me) : [];
  };
  // What the player's contact note says to start with: only what the party
  // would know (role, where, what they offer), never the GM's private notes.
  const contactNote = rec => [[rec.role, rec.species].filter(Boolean).join(', '), rec.where ? 'Found at ' + rec.where.replace(/^(at|in)\s+/i, '').replace(/^The\b/, 'the') : '',
    rec.list !== 'adv' && rec.offers ? 'Offers: ' + rec.offers : ''].filter(Boolean).map(s => s.replace(/[.\s]+$/, '') + '.').join(' ').slice(0, 300);
  function sendHtml(rec) {
    const pcs = seatedPcs(), id = esc(rec.id);
    return `
            <div class="gm-send">
              <div class="gm-send-title">Send ${esc(npcName(rec))} to Contacts</div>
              <div class="gm-send-who" role="group" aria-label="Who gets this contact">${pcs.map(m => `
                <label class="gm-send-pc"><input type="checkbox" data-gm-send-uid="${esc(m.uid)}"${_send.uids.includes(m.uid) ? ' checked' : ''}> ${esc(m.charName || m.name || 'A player')}</label>`).join('')}</div>
              <label class="gm-story-f wide"><span>The note they get</span>
                <textarea class="veh-notes" data-gm-send-note rows="2" maxlength="300" placeholder="Who they are to the party">${esc(_send.note)}</textarea></label>
              <div class="gm-acts">
                <button type="button" class="btn btn-primary btn-sm" data-gm-act="npc-send-go" data-id="${id}">Send</button>
                <button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-send-x" data-id="${id}">Cancel</button>
                <span class="gm-note-inline">It reaches them like an award. Your own notes stay here.</span>
              </div>
            </div>`;
  }
  // Whether it can fight: an adversary always can; an ally or NPC once it
  // has a stat block.
  const fights = rec => rec.list === 'adv' || !rec.list || !!rec.stats || !!rec.itemKey;
  const fightable = () => get().npcs.filter(fights);
  const npcName = rec => rec.name || itemFor(rec).name;
  // A colour of its own for a face with no picture.
  const hue = id => [...String(id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
  const initialsOf = name => (String(name || '?').replace(/["(].*$/, '').trim().split(/\s+/).map(w => w[0] || '').join('').slice(0, 2) || '?').toUpperCase();
  function faceHtml(rec) {
    return rec.face ? `<img class="gm-face" src="${esc(rec.face)}" alt="">`
      : `<span class="gm-face none" style="--face-h:${hue(rec.id)}" aria-hidden="true">${esc(initialsOf(npcName(rec)))}</span>`;
  }
  function fightOptions(sel) {
    return LISTS.map(([k, label]) => {
      const recs = fightable().filter(r => (r.list || 'adv') === k);
      return recs.length ? `<optgroup label="${label}">${recs.map(r => `<option value="${esc(r.id)}"${r.id === sel ? ' selected' : ''}>${esc(npcName(r))}</option>`).join('')}</optgroup>` : '';
    }).join('');
  }
  function storyHtml(rec) {
    const id = esc(rec.id);
    const f = (k, label, ph, max, extra) => `
      <label class="gm-story-f${extra && extra.wide ? ' wide' : ''}"><span>${label}</span>
        <input class="contact-input" data-gm-field="npc-${k}" data-id="${id}" value="${esc(rec[k])}" maxlength="${max}" placeholder="${esc(ph)}"${extra && extra.list ? ` list="${extra.list}"` : ''} spellcheck="false" autocomplete="off"></label>`;
    return `
      <div class="gm-story">
        ${f('role', 'Role', 'Fixer, mechanic, Imperial captain...', 60)}
        ${f('species', 'Species', 'Human', 40, { list: 'gm-species' })}
        ${f('where', 'Where', 'The cantina by docking bay 9', 80)}
        ${f('tie', 'Tied to', 'A player character', 60, { list: 'gm-pcs' })}
        ${f('wants', 'Wants', 'What they are after', 300, { wide: true })}
        ${rec.list === 'adv' ? '' : f('offers', 'Offers the party', 'What they can do for the party', 300, { wide: true })}
      </div>
      <div class="gm-persona">
        <textarea class="veh-notes" data-gm-field="npc-persona" data-id="${id}" rows="2" maxlength="400" placeholder="Personality: how they come across, a quirk, a secret">${esc(rec.persona)}</textarea>
        <button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-persona" data-id="${id}" title="Roll a demeanour, a quirk and a secret (and a want, if there is none)">Roll</button>
      </div>
      <div class="gm-face-row">${faceHtml(rec)}
        <label class="btn btn-secondary btn-sm portrait-pick">${rec.face ? 'Change picture' : 'Add a picture'}<input type="file" accept="image/*" data-gm-face="${id}" class="portrait-file"></label>
        ${rec.face ? `<button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-face-del" data-id="${id}">Remove</button>` : ''}
      </div>`;
  }
  function cardHtml(rec, enc) {
    const list = rec.list || 'adv', it = itemFor(rec), armed = fights(rec), st = armed ? baseStats(rec) : null, id = esc(rec.id);
    const tg = Sheet.cardToggle('gmnpc:' + rec.id, { inner: true });
    const book = rec.itemKey ? catalogue().find(e => e.key === rec.itemKey) : null;
    const model = [list === 'adv' ? (book ? book.name : rec.kind === 'droid' ? 'Custom droid' : 'Custom adversary') : '', rec.role, rec.species, list === 'adv' ? '' : rec.where]
      .filter(Boolean).join(' · ') || (armed ? 'Has a stat block' : 'Story card');
    const tag = list === 'adv' ? TIER[st.tier] || 'Rival' : ONE[list] + (st ? ' · ' + (TIER[st.tier] || 'Rival') : '');
    const hay = [rec.name, it.name, rec.role, rec.species, rec.where, rec.tie, rec.wants, rec.offers, rec.notes].join(' ').toLowerCase();
    const shown = !_dosQ || hay.includes(_dosQ);
    return `
        <div class="comp-card gm-card${tg.cls}"${tg.attrs} data-gm-q="${esc(hay)}"${shown ? '' : ' hidden'}>
          <div class="pf-card-bar">
            ${faceHtml(rec)}
            <span class="pf-tag">${esc(tag)}</span>
            <input class="pg-nickname" data-gm-field="npc-name" data-id="${id}" value="${esc(rec.name)}" placeholder="${esc(it.name)}" maxlength="60" spellcheck="false" aria-label="Name">
            <button type="button" class="gm-dice" data-gm-act="npc-name-roll" data-id="${id}" title="Roll a new name" aria-label="Roll a new name"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8.5" cy="8.5" r="1.6" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg></button>
            ${armed ? `<button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-fight" data-id="${id}" title="${enc ? 'Add a copy to ' + esc(enc.name || 'the encounter') + ', the one open under Adventure &rsaquo; Encounters' : 'Start an encounter with it'}">+ Encounter</button>` : ''}
            ${tg.chev}
          </div>
          <div class="comp-model"><span class="gm-tier-fact">${esc(tag)} · </span>${esc(model)}${book && book.source ? ' · ' + esc(book.source) : ''}</div>
          <div class="card-detail">
            ${list === 'adv' ? `<details class="gm-story-fold"${rec.role || rec.persona || rec.wants || rec.face ? ' open' : ''}><summary><span class="fold-lbl">Story</span></summary>${storyHtml(rec)}</details>` : storyHtml(rec)}
            ${armed ? Sheet.companionStatsHtml(rec, it, { ref: `data-gm-npc="${id}"`, edit: 'own', editKey: 'gm:' + rec.id, noGive: true, label: npcName(rec) }) : ''}
            ${armed && !rec.itemKey ? `<label class="gm-kind">Kind <select class="contact-input" data-gm-field="npc-kind" data-id="${id}">
              <option value="living"${rec.kind === 'droid' ? '' : ' selected'}>Living (heals with Medicine)</option><option value="droid"${rec.kind === 'droid' ? ' selected' : ''}>Droid (repairs with Mechanics)</option></select></label>` : ''}
            ${list === 'adv' ? '' : armed
              ? `<div class="gm-acts"><button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-stats-del" data-id="${id}">Remove the stat block</button></div>`
              : `<div class="gm-acts"><button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-stats-add" data-id="${id}">Add a stat block</button><span class="gm-note-inline">for when they fight</span></div>`}
            <textarea class="veh-notes" data-gm-field="npc-notes" data-id="${id}" rows="2" maxlength="2000" placeholder="${list === 'adv' ? 'Tactics, motives, where the party meets them...' : 'History with the party, what they know, what happened last time...'}">${esc(rec.notes)}</textarea>
            <div class="gm-acts gm-move">
              <span>File under</span>
              ${LISTS.map(([k, label]) => `<button type="button" class="btn btn-sm ${k === list ? 'btn-primary' : 'btn-secondary'}" data-gm-act="npc-move" data-id="${id}" data-to="${k}"${k === list ? ' aria-pressed="true" disabled' : ''}>${label}</button>`).join('')}
            </div>
            <div class="gm-acts">
              ${hooks.award && seatedPcs().length ? `<button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-send" data-id="${id}"${_send && _send.id === rec.id ? ' aria-expanded="true"' : ''} title="Add them to a player's Contacts list">Send to Contacts</button>` : ''}
              <button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-copy" data-id="${id}">Duplicate</button>
              <button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-del" data-id="${id}">Delete</button>
            </div>
            ${_send && _send.id === rec.id && hooks.award && seatedPcs().length ? sendHtml(rec) : ''}
          </div>
        </div>`;
  }
  function quickBuildHtml() {
    const tiers = (_dos === 'adv' ? [] : [['', 'No stat block']]).concat(Object.keys(TIER).map(k => [k, TIER[k]]));
    const species = [...new Set(Dossiers.STYLES.map(x => x.species).filter(Boolean).concat(Dossiers.MORE_SPECIES))].sort();
    const opt = (v, label, sel) => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(label)}</option>`;
    return `
      <details class="tb-tool gm-qb" data-gm-fold="qb"${_fold.has('qb') ? ' open' : ''}>
        <summary><span class="fold-lbl">Quick build</span><span class="tb-tool-sub">a whole dossier in one tap</span></summary>
        <div class="tb-tool-body">
          <div class="gm-bar">
            <select class="contact-input" data-gm-in="qb-tier" aria-label="Type">${tiers.map(([k, l]) => opt(k, l, _qb.tier[_dos])).join('')}</select>
            <select class="contact-input" data-gm-in="qb-role" aria-label="Role">${opt('', 'Any role', _qb.role)}${Dossiers.ROLES.map(r => opt(r.key, r.name, _qb.role)).join('')}</select>
            <select class="contact-input" data-gm-in="qb-species" aria-label="Species">${opt('', 'Any species', _qb.species)}${species.map(x => opt(x, x, _qb.species)).join('')}</select>
            <button type="button" class="btn btn-primary btn-sm" data-gm-act="qb-build">Build ${_dos === 'adv' ? 'an adversary' : _dos === 'ally' ? 'an ally' : 'an NPC'}</button>
          </div>
          <p class="gm-tool-note">${esc((Dossiers.ROLES.find(r => r.key === _qb.role) || {}).about || 'A name, a personality, and the numbers for the type and role you pick. Change anything afterwards.')}</p>
        </div>
      </details>`;
  }
  function namesHtml() {
    return `
      <details class="tb-tool gm-names" data-gm-fold="names"${_fold.has('names') ? ' open' : ''}>
        <summary><span class="fold-lbl">Name generator</span><span class="tb-tool-sub">for when the players ask who they are talking to</span></summary>
        <div class="tb-tool-body">
          <div class="gm-bar">
            <select class="contact-input" data-gm-in="name-style" aria-label="Kind of name"><option value="">Any kind of name</option>${Dossiers.STYLES.map(x => `<option value="${x.key}"${x.key === _names.style ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
            <button type="button" class="btn btn-secondary btn-sm" data-gm-act="name-roll">Roll names</button>
          </div>
          ${_names.list.length ? `<div class="gm-name-list">${_names.list.map(n => `<button type="button" class="gm-name" data-gm-act="name-use" data-name="${esc(n)}" title="Start a dossier for ${esc(n)}">${esc(n)}</button>`).join('')}</div>
          <p class="gm-tool-note">Tap a name to start a dossier for them under ${LISTS.find(([k]) => k === _dos)[1]}.</p>` : ''}
        </div>
      </details>`;
  }
  function dossiersHtml() {
    const d = get(), enc = activeEnc();
    const mine = d.npcs.filter(r => (r.list || 'adv') === _dos);
    const count = k => d.npcs.filter(r => (r.list || 'adv') === k).length;
    const T = hooks.table && hooks.table();
    const pcs = T ? [...new Set(T.members.map(m => m.charName).filter(Boolean))] : [];
    const species = typeof SW !== 'undefined' && SW.species ? SW.species.map(x => x.name) : [];
    const shown = _dosQ ? mine.filter(r => [r.name, itemFor(r).name, r.role, r.species, r.where, r.tie, r.wants, r.offers, r.notes].join(' ').toLowerCase().includes(_dosQ)).length : mine.length;
    const moved = _moved && _moved.from === _dos ? _moved : null;
    _moved = null;
    const empty = { adv: 'No adversaries yet. Add one from the rulebooks, quick-build one, or make your own.',
      ally: 'No allies yet. Quick-build one, or start a blank card.', npc: 'Nobody here yet. Quick-build one, or start a blank card.' }[_dos];
    return `
      <div class="step-header"><h2>Dossiers ${Reference.link('adversaries')}</h2><p>${ABOUT[_dos]}</p></div>
      <div class="equip-tabs gm-subtabs" role="tablist" aria-label="Dossiers">${LISTS.map(([k, label]) =>
        `<button type="button" role="tab" class="equip-tab${_dos === k ? ' active' : ''}" aria-selected="${_dos === k}" data-gm-act="dos-sub" data-sub="${k}">${label}<span class="equip-tab-count">${count(k)}</span></button>`).join('')}</div>
      <datalist id="gm-pcs">${pcs.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <datalist id="gm-species">${species.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <div class="gm-bar">
        <button type="button" class="btn btn-primary btn-sm" data-gm-act="npc-new">New ${_dos === 'adv' ? 'adversary' : _dos === 'ally' ? 'ally' : 'NPC'}</button>
      </div>
      ${quickBuildHtml()}
      ${namesHtml()}
      ${_dos === 'adv' ? catalogueHtml() : ''}
      <div class="settings-section-label">Your ${LISTS.find(([k]) => k === _dos)[1].toLowerCase().replace('npcs', 'NPCs')}<span class="sell-count" data-gm-dos-count>${_dosQ ? `${shown} of ${mine.length}` : mine.length}</span></div>
      ${moved ? `<div class="gm-last" role="status"><span>${esc(moved.name)} is now filed under ${LISTS.find(([k]) => k === moved.to)[1]}.</span>
        <button type="button" class="btn btn-secondary btn-sm" data-gm-act="dos-sub" data-sub="${moved.to}">Show</button></div>` : ''}
      ${mine.length > 5 || _dosQ ? `<input class="contact-input gm-dos-q" data-gm-dos-q value="${esc(_dosQ)}" placeholder="Find by name, role, species, place..." aria-label="Find in this list" autocomplete="off" spellcheck="false">` : ''}
      <div class="play-inv play-comp gm-list">
        ${mine.map(r => cardHtml(r, enc)).join('') || `<div class="cart-empty">${empty}</div>`}
      </div>`;
  }
  // A picture for a dossier: cropped square from the top (where the face
  // usually is) and shrunk small, since every dossier shares one document
  // in the cloud.
  const FACE_PX = 96, LIB_ROOM = 800000;
  function shrinkFace(file, px, cap) {
    const PX = px || FACE_PX, CAP = cap || 16000;
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = (img.naturalWidth - side) / 2, sy = img.naturalHeight > img.naturalWidth ? Math.min((img.naturalHeight - side) / 2, side * 0.1) : 0;
        const c = document.createElement('canvas');
        c.width = c.height = PX;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, PX, PX);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, PX, PX);
        let q = 0.78, data = c.toDataURL('image/jpeg', q);
        while (data.length > CAP && q > 0.3) { q -= 0.12; data = c.toDataURL('image/jpeg', q); }
        resolve(data);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
      img.src = url;
    });
  }
  function setFace(rec, data) {
    const lib = JSON.stringify(pick(get(), LIB_FIELDS)).length - (rec.face || '').length;
    if (lib + data.length > LIB_ROOM) return false;
    rec.face = data;
    return true;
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
  // The Adventure tab's subtabs: the prep, built ahead and opened on the Table.
  const SUBS = [['encounters', 'Encounters'], ['scenes', 'Scenes'], ['jobs', 'Jobs']];
  const viewOf = v => (SUBS.some(([k]) => k === v) ? v : 'encounters');
  function subTabs() {
    const d = get(), n = { encounters: d.encounters.length, scenes: d.scenes.length, jobs: d.jobs.filter(j => j.status === 'open' || j.status === 'done').length };
    return `<div class="equip-tabs gm-subtabs" role="tablist" aria-label="Adventure">${SUBS.map(([k, name]) =>
      `<button type="button" role="tab" class="equip-tab${_adv === k ? ' active' : ''}" aria-selected="${_adv === k}" data-gm-act="sub" data-sub="${k}">${name}${k in n ? `<span class="equip-tab-count">${n[k]}</span>` : ''}</button>`).join('')}</div>`;
  }

  // ── Scenes ─────────────────────────────────────────────────────────────
  // The Scenes subtab: a chase, a slicing job, a negotiation (app/scenes.js
  // holds the templates and the shape). Everything is edited where it is.
  let _scNote = '';
  // The scene the buttons on screen are about: the one being edited under
  // Adventure, or the one open on the Table.
  const curScene = () => { const d = get(), id = building() ? d.scene : d.liveScene; return d.scenes.find(s => s.id === id) || null; };
  // run: on the Table, where a tracker is moved but not renamed or reshaped.
  function trackerHtml(t, run) {
    const id = `data-id="${esc(t.id)}"`;
    const del = `<button type="button" class="btn btn-secondary btn-sm" data-gm-act="sc-trk-del" ${id} aria-label="Remove ${esc(t.name || 'this tracker')}">&times;</button>`;
    const pm = (d, label) => `<button type="button" class="track-btn" data-gm-act="sc-bump" ${id} data-d="${d}" aria-label="${label}">${d < 0 ? '&minus;' : '+'}</button>`;
    if (run) {
      const steps = t.type === 'steps';
      return `
        <div class="sc-trk">
          <div class="sc-trk-head"><b class="sc-trk-label">${esc(t.name || (steps ? 'Track' : 'Counter'))}</b>
            ${steps ? pm(-1, 'One step back') + pm(1, 'One step on') : `${pm(-1, 'One less')}<b class="sc-val">${t.value}${t.max ? `<small>/${t.max}</small>` : ''}</b>${pm(1, 'One more')}`}</div>
          ${steps ? `<div class="sc-steps" role="group" aria-label="${esc(t.name || 'Track')}">${t.steps.map((s, i) =>
            `<button type="button" class="sc-step${i === t.value ? ' on' : i < t.value ? ' past' : ''}" data-gm-act="sc-step" ${id} data-i="${i}" aria-pressed="${i === t.value}">${esc(s)}</button>`).join('')}</div>` : ''}
        </div>`;
    }
    if (t.type === 'steps') {
      return `
        <div class="sc-trk">
          <div class="sc-trk-head"><input class="contact-input sc-trk-name" data-gm-field="sc-trk-name" ${id} value="${esc(t.name)}" maxlength="40" placeholder="Track" aria-label="Track name">
            ${pm(-1, 'One step back')}${pm(1, 'One step on')}${del}</div>
          <div class="sc-steps" role="group" aria-label="${esc(t.name || 'Track')}">${t.steps.map((s, i) =>
            `<button type="button" class="sc-step${i === t.value ? ' on' : i < t.value ? ' past' : ''}" data-gm-act="sc-step" ${id} data-i="${i}" aria-pressed="${i === t.value}">${esc(s)}</button>`).join('')}</div>
          <label class="sc-edit-steps"><span>Steps</span><input class="contact-input" data-gm-field="sc-trk-steps" ${id} value="${esc(t.steps.join(', '))}" maxlength="400" aria-label="Steps, separated by commas"></label>
        </div>`;
    }
    return `
        <div class="sc-trk">
          <div class="sc-trk-head"><input class="contact-input sc-trk-name" data-gm-field="sc-trk-name" ${id} value="${esc(t.name)}" maxlength="40" placeholder="Counter" aria-label="Counter name">
            ${pm(-1, 'One less')}<b class="sc-val">${t.value}${t.max ? `<small>/${t.max}</small>` : ''}</b>${pm(1, 'One more')}${del}</div>
          <label class="sc-edit-steps"><span>Most</span><input class="contact-input sc-max" type="number" min="0" max="999" inputmode="numeric" data-gm-field="sc-trk-max" ${id} value="${t.max || ''}" placeholder="None" aria-label="The most it can reach (blank for no limit)"></label>
        </div>`;
  }
  // Who this check was called for, and how each roll came out: calls still
  // waiting (from the table), then the rolls logged on the desk.
  function callsHtml(sc, x, T) {
    const src = `scene:${sc.id}:${x.id}`;
    const waiting = ((T && T.calls) || []).filter(c => c.src === src && c.status === 'waiting');
    const rolled = get().rolls.filter(e => e.src === src);
    if (!waiting.length && !rolled.length) return '';
    return `<ul class="sc-calls">${waiting.map(c => `<li class="sc-call-row"><b>${esc(c.charName || 'A player')}</b>
          <span class="sc-call-out"><i>Waiting for the roll</i></span>
          <button type="button" class="sc-x" data-gm-act="sc-call-drop" data-call="${esc(c.id)}" aria-label="Take this call back" title="Take it back">&times;</button></li>`).join('')}${
      rolled.map(e => rollRowHtml(e, 'sc-roll-drop')).join('')}</ul>`;
  }
  // One logged roll: who, how it came out, the dice.
  function rollRowHtml(e, act) {
    const r = e.result;
    return `<li class="sc-call-row ${r.s > 0 ? 'ok' : 'bad'}"><b>${esc(e.who || 'A player')}</b>
          <span class="sc-call-out">${esc(Calls.summary(r))}</span>
          ${Calls.diceLine(r.dice) ? `<small>${esc(Calls.diceLine(r.dice))}</small>` : ''}
          <button type="button" class="sc-x" data-gm-act="${act}" data-id="${esc(e.id)}" aria-label="Remove this roll from the log" title="Remove">&times;</button>
          ${Calls.spendBoxHtml(e)}</li>`;
  }
  // The GM's Threat and Despair spends on a logged roll (app/calls.js).
  function setRollSpend(id, words) {
    const e = get().rolls.find(x => x.id === id);
    if (!e) return;
    e.gmSpend = Calls.tidySpend(words);
    save();
  }
  // Rolls that came back (Cloud: rolled calls): kept on the desk. Gives
  // back the ids now logged, for the cloud to clear.
  function logRolls(calls) {
    const d = get(), before = d.rolls.length;
    const ids = Calls.logRolled(d.rolls, calls);
    if (d.rolls.length !== before || ids.length) save();
    return ids;
  }
  function dropRoll(id) {
    const d = get(), n = d.rolls.length;
    d.rolls = d.rolls.filter(e => e.id !== id);
    if (d.rolls.length !== n) save();
  }
  function checkHtml(x, T, sc, run) {
    const id = `data-id="${esc(x.id)}"`;
    if (run) {
      return `
        <div class="sc-check sc-check-run">
          <button type="button" class="btn btn-primary btn-sm sc-roll" data-dice-ability="0" data-dice-prof="0" data-dice-difficulty="${x.diff}"
            data-dice-label="${esc((x.skill || 'Check') + ' (' + Scenes.DIFFS[x.diff] + ')')}" data-dice-skill="${esc(x.skill)}" data-dice-note="${esc(x.text)}" data-dice-note-label="Success"
            title="Put its difficulty in the dice tray; add the character's dice there">Roll</button>
          <span class="sc-run-what"><b>${esc(x.skill || 'Check')}</b> <small>${esc(Scenes.DIFFS[x.diff])}</small>${x.text ? ` <span>${esc(x.text)}</span>` : ''}</span>
          ${T && x.skill ? `<span class="sc-check-acts"><button type="button" class="btn btn-secondary btn-sm" data-gm-act="sc-call" ${id} title="Fill in Call for Roll in your dice tray; then pick who rolls">Call for Roll</button></span>` : ''}
          ${T && sc ? callsHtml(sc, x, T) : ''}
        </div>`;
    }
    return `
        <div class="sc-check">
          <button type="button" class="btn btn-primary btn-sm sc-roll" data-dice-ability="0" data-dice-prof="0" data-dice-difficulty="${x.diff}"
            data-dice-label="${esc((x.skill || 'Check') + ' (' + Scenes.DIFFS[x.diff] + ')')}" data-dice-skill="${esc(x.skill)}" data-dice-note="${esc(x.text)}" data-dice-note-label="Success"
            title="Put its difficulty in the dice tray; add the character's dice there">Roll</button>
          <input class="contact-input sc-skill" data-gm-field="sc-chk-skill" ${id} value="${esc(x.skill)}" list="sc-skills" maxlength="40" placeholder="Skill" aria-label="Skill">
          <select class="contact-input sc-diff" data-gm-field="sc-chk-diff" ${id} aria-label="Difficulty">${Scenes.DIFFS.map((n, i) =>
            `<option value="${i}"${i === x.diff ? ' selected' : ''}>${n}</option>`).join('')}</select>
          <input class="contact-input sc-text" data-gm-field="sc-chk-text" ${id} value="${esc(x.text)}" maxlength="200" placeholder="What success buys" aria-label="What success buys">
          <span class="sc-check-acts">
            ${T ? `<button type="button" class="btn btn-secondary btn-sm" data-gm-act="sc-call" ${id} title="Fill in Call for Roll in your dice tray; then pick who rolls">Call for Roll</button>` : ''}
            <button type="button" class="btn btn-secondary btn-sm" data-gm-act="sc-chk-del" ${id} aria-label="Remove this check">&times;</button>
          </span>
          ${T && sc ? callsHtml(sc, x, T) : ''}
        </div>`;
  }
  function scenesHtml() {
    const d = get(), sc = curScene(), T = hooks.table && hooks.table();
    const picker = d.scenes.length ? `
        <select class="contact-input" data-gm-field="sc-pick" aria-label="Scene">${d.scenes.map(s => `<option value="${esc(s.id)}"${s.id === d.scene ? ' selected' : ''}>${esc(s.name || 'Untitled scene')}</option>`).join('')}</select>` : '';
    const tpl = `<select class="contact-input" data-gm-in="sc-tpl" aria-label="Start from">${Scenes.TEMPLATES.map(t => `<option value="${t.key}">${esc(t.name)}</option>`).join('')}</select>`;
    const bar = `
      <div class="gm-bar">
        ${picker}
        <span class="gm-bar-pair"><span class="sc-from">Start from</span>${tpl}<button type="button" class="btn btn-secondary btn-sm" data-gm-act="sc-new">New scene</button></span>
        ${sc ? '<button type="button" class="btn btn-secondary btn-sm" data-gm-act="sc-del">Delete</button>' : ''}
      </div>`;
    if (!sc) return bar + '<div class="cart-empty">No scene yet. Pick a template above and start one: a chase, a slicing job, a tense negotiation.</div>';
    const t = Scenes.TEMPLATES.find(x => x.key === sc.kind);
    const who = sc.npcs.map(id => d.npcs.find(r => r.id === id)).filter(Boolean);
    const LIST_NAMES = { adv: 'Adversary', ally: 'Ally', npc: 'NPC' };
    const others = d.npcs.filter(r => !sc.npcs.includes(r.id));
    return `${bar}
      <div class="gm-bar gm-enc-head">
        <input class="contact-input gm-enc-name" data-gm-field="sc-name" value="${esc(sc.name)}" maxlength="60" placeholder="Name this scene" aria-label="Scene name">
        ${t && t.key ? `<span class="sc-kind" title="${esc(t.about)}">${esc(t.name)}</span>` : ''}
        ${sc.id === d.liveScene ? '<span class="gm-on-table">On the table</span>'
          : `<button type="button" class="btn btn-primary btn-sm" data-gm-act="sc-open" data-id="${esc(sc.id)}">Open on the Table</button>`}
      </div>
      ${_scNote ? `<div class="gm-last" role="status"><span>${esc(_scNote)}</span></div>` : ''}
      <div class="settings-section-label">Trackers<span class="sell-count">${sc.trackers.length}</span></div>
      <div class="sc-trks">${sc.trackers.map(t => trackerHtml(t)).join('') || '<div class="cart-empty">No trackers. Add a counter or a stepped track below.</div>'}</div>
      ${sc.trackers.length < Scenes.LIMITS.trackers ? `
      <div class="gm-bar">
        <span class="gm-bar-pair"><input class="contact-input" data-gm-in="sc-trk-name" maxlength="40" placeholder="New tracker: Gap, Alarm, Clues..." aria-label="New tracker's name">
          <select class="contact-input" data-gm-in="sc-trk-type" aria-label="Kind of tracker"><option value="count">Counter</option><option value="steps">Stepped track</option></select>
          <button type="button" class="btn btn-secondary btn-sm" data-gm-act="sc-trk-add">Add</button></span>
      </div>` : ''}
      <div class="settings-section-label">Checks<span class="sell-count">${sc.checks.length}</span></div>
      <p class="cloud-note">Roll puts the difficulty in the dice tray, for you to add the character's dice to.${T ? ' Call for Roll fills in your dice tray\'s Call for Roll: pick a player or the whole party, and their tray opens with the check loaded from their own sheet. Their rolls come back here.' : ''}</p>
      <datalist id="sc-skills">${(typeof SW !== 'undefined' && SW.skills ? SW.skills : []).map(s => `<option value="${esc(s.name)}">`).join('')}</datalist>
      <div class="sc-checks">${sc.checks.map(x => checkHtml(x, T, sc)).join('') || '<div class="cart-empty">No checks yet.</div>'}</div>
      ${sc.checks.length < Scenes.LIMITS.checks ? '<div class="gm-bar"><button type="button" class="btn btn-secondary btn-sm" data-gm-act="sc-chk-add">Add a check</button></div>' : ''}
      <div class="settings-section-label">People in the scene<span class="sell-count">${who.length}</span></div>
      <div class="sc-people">${who.map(r => `<span class="gm-cond sc-person">${esc(npcName(r))} <small>${LIST_NAMES[r.list] || ''}${r.role ? ' &middot; ' + esc(r.role) : ''}</small>
          <button type="button" class="sc-x" data-gm-act="sc-npc-del" data-id="${esc(r.id)}" aria-label="Take ${esc(npcName(r))} out of the scene">&times;</button></span>`).join('')
        || `<span class="cart-empty">${d.npcs.length ? 'Nobody yet.' : 'Your Dossiers are empty: add people there first.'}</span>`}</div>
      ${others.length && who.length < Scenes.LIMITS.npcs ? `
      <div class="gm-bar"><span class="gm-bar-pair"><select class="contact-input" data-gm-in="sc-npc" aria-label="Someone from your Dossiers">${LIST_KEYS.map(k => {
        const rows = others.filter(r => (r.list || 'adv') === k);
        return rows.length ? `<optgroup label="${LIST_NAMES[k]}s">${rows.map(r => `<option value="${esc(r.id)}">${esc(npcName(r))}</option>`).join('')}</optgroup>` : '';
      }).join('')}</select>
        <button type="button" class="btn btn-secondary btn-sm" data-gm-act="sc-npc-add">Add to the scene</button></span></div>` : ''}
      <div class="settings-section-label">Notes</div>
      <textarea class="veh-notes gm-enc-notes" data-gm-field="sc-notes" rows="4" maxlength="4000" placeholder="What is going on, what each side wants, what happens if the players stall...">${esc(sc.notes)}</textarea>`;
  }
  // The Scenes subtab's buttons. True when it was one of them.
  function sceneAct(b, root) {
    const a = b.dataset.gmAct;
    if (!/^sc-/.test(a)) return false;
    const d = get(), sc = curScene(), id = b.dataset.id;
    const val = k => { const el = root.querySelector(`[data-gm-in="${k}"]`); return el ? el.value : ''; };
    _scNote = '';
    if (a === 'sc-open') {
      if (!d.scenes.some(s => s.id === id)) return true;
      d.liveScene = id;
      save();
      if (hooks.goto && building()) hooks.goto('gm-table'); else { hooks.redraw(); window.scrollTo(0, 0); }
      return true;
    }
    if (a === 'sc-away') { d.liveScene = ''; save(); hooks.redraw(); return true; }
    if (a === 'sc-edit') {
      if (d.scenes.some(s => s.id === id)) d.scene = id;
      _adv = 'scenes';
      save();
      if (hooks.goto) hooks.goto('gm-adventure');
      return true;
    }
    if (a === 'sc-new') {
      if (d.scenes.length >= Scenes.LIMITS.scenes) { hooks.notice(`Up to ${Scenes.LIMITS.scenes} scenes can be kept.`); return true; }
      const s = Scenes.fromTemplate(val('sc-tpl'), hooks.genId);
      if (!s.kind) s.name = 'Scene ' + (d.scenes.length + 1);
      d.scenes.push(s); d.scene = s.id;
    } else if (a === 'sc-del') {
      if (!sc) return true;
      hooks.ask(`Delete ${sc.name || 'this scene'}? Your Dossiers are not touched.`, () => {
        d.scenes = d.scenes.filter(s => s.id !== sc.id);
        if (d.liveScene === sc.id) d.liveScene = '';
        d.scene = d.scenes[0] ? d.scenes[0].id : '';
        save(); hooks.redraw();
      });
      return true;
    } else if (!sc) {
      return true;
    } else if (a === 'sc-bump' || a === 'sc-step') {
      const t = sc.trackers.find(x => x.id === id);
      if (!t) return true;
      if (a === 'sc-bump') Scenes.bump(t, +b.dataset.d || 0); else Scenes.setStep(t, +b.dataset.i);
    } else if (a === 'sc-trk-add') {
      if (sc.trackers.length >= Scenes.LIMITS.trackers) return true;
      const type = val('sc-trk-type') === 'steps' ? 'steps' : 'count';
      sc.trackers.push(Scenes.tidyTracker({ id: hooks.genId(), name: val('sc-trk-name') || (type === 'steps' ? 'Track' : 'Counter'), type,
        steps: type === 'steps' ? ['Start', 'Halfway', 'Done'] : [], value: 0, max: 0 }));
    } else if (a === 'sc-trk-del') {
      sc.trackers = sc.trackers.filter(x => x.id !== id);
    } else if (a === 'sc-chk-add') {
      if (sc.checks.length >= Scenes.LIMITS.checks) return true;
      sc.checks.push(Scenes.tidyCheck({ id: hooks.genId(), skill: '', diff: 2, text: '' }));
    } else if (a === 'sc-chk-del') {
      sc.checks = sc.checks.filter(x => x.id !== id);
    } else if (a === 'sc-call') {
      const x = sc.checks.find(y => y.id === id);
      if (!x || !hooks.call) return true;
      if (!x.skill) { hooks.notice('Give the check a skill first.'); return true; }
      hooks.call({ skill: x.skill, difficulty: x.diff, text: x.text, src: `scene:${sc.id}:${x.id}` });
      return true;
    } else if (a === 'sc-call-drop') {
      if (hooks.dropCall) hooks.dropCall(b.dataset.call).catch(err => hooks.notice((err && err.message) || String(err)));
      return true;
    } else if (a === 'sc-roll-drop') {
      dropRoll(id);
    } else if (a === 'sc-npc-add') {
      const r = d.npcs.find(x => x.id === val('sc-npc'));
      if (!r || sc.npcs.includes(r.id) || sc.npcs.length >= Scenes.LIMITS.npcs) return true;
      sc.npcs.push(r.id);
    } else if (a === 'sc-npc-del') {
      sc.npcs = sc.npcs.filter(x => x !== id);
    } else return true;
    save(); hooks.redraw();
    return true;
  }
  // The Scenes subtab's typed fields; true when it was one of them.
  function sceneField(el, live) {
    const f = el.dataset.gmField, d = get(), sc = curScene();
    if (!/^sc-/.test(f)) return false;
    if (f === 'sc-pick') { if (!live) { d.scene = el.value; _scNote = ''; save(); hooks.redraw(); } return true; }
    if (!sc) return true;
    const id = el.dataset.id, t = sc.trackers.find(x => x.id === id), x = sc.checks.find(y => y.id === id);
    if (f === 'sc-name') sc.name = str(el.value, Scenes.LIMITS.name);
    else if (f === 'sc-notes') sc.notes = str(el.value, Scenes.LIMITS.notes);
    else if (f === 'sc-trk-name' && t) t.name = str(el.value, Scenes.LIMITS.tracker);
    else if (f === 'sc-chk-skill' && x) x.skill = str(el.value, Scenes.LIMITS.skill);
    else if (f === 'sc-chk-text' && x) x.text = str(el.value, Scenes.LIMITS.text);
    else if (f === 'sc-chk-diff' && x) { if (live) return true; x.diff = Math.max(0, Math.min(5, +el.value || 0)); }
    else if ((f === 'sc-trk-steps' || f === 'sc-trk-max') && t) {
      // Redrawn only once the box is left, so typing is not interrupted.
      if (live) return true;
      Object.assign(t, Scenes.tidyTracker(Object.assign({}, t, f === 'sc-trk-steps' ? { steps: el.value.split(',') } : { max: el.value })));
      if (t.type === 'count' && t.max) t.value = Math.max(0, Math.min(t.value, t.max));
      save(); hooks.redraw();
      return true;
    } else return true;
    // The roll button carries the check: keep it in step without a redraw.
    if (x) {
      const roll = el.closest('.sc-check') && el.closest('.sc-check').querySelector('.sc-roll');
      if (roll) {
        roll.dataset.diceDifficulty = x.diff; roll.dataset.diceSkill = x.skill; roll.dataset.diceNote = x.text;
        roll.dataset.diceLabel = `${x.skill || 'Check'} (${Scenes.DIFFS[x.diff]})`;
      }
    }
    save();
    return true;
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
      <div class="cart-empty">No fight on the table. Open one from Ready to run above${d.encounters.length ? '' : ', once you have built one under Adventure &rsaquo; Encounters'}.</div>`;
    }
    const live = !!(it && it.slots.length);
    const top = _undo.length ? _undo[_undo.length - 1] : null;
    const said = _note || (top && top.encId === enc.id ? top.label : '');
    const lib = fightable().length ? `
        <span class="gm-bar-pair"><select class="contact-input" data-gm-in="foe" aria-label="Someone from your dossiers">${fightOptions()}</select>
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
    const d = get(), T = hooks.table && hooks.table(), draw = typeof Drawing !== 'undefined';
    const it = T ? Sheet.tableInit(T) : null, enc = liveEnc();
    if (enc && it && followRound(enc, it)) save();
    const none = what => `<div class="gm-note">Open a campaign on the Campaign tab to ${what}.</div>`;
    return `
      ${deskId ? '' : '<div class="gm-note">No campaign is open, so the notes, encounters, scenes and jobs here are kept apart from every campaign\'s. Each campaign has its own.</div>'}
      ${T ? partyHtml(T) : ''}
      ${T ? hooks.tools(T, ['session', 'destiny']) : none('roll the group\'s Obligation or Duty check and share the Destiny Pool')}
      ${readyHtml()}
      ${liveSceneHtml(T)}
      ${T ? hooks.tools(T, ['init']) : none('share the initiative order with your players. Enemies, damage, conditions and rounds work here either way')}
      ${fightHtml(T, it)}
      <div class="settings-section-label">Session notes</div>
      ${draw ? Drawing.tabsHtml(d) : ''}
      ${draw && Drawing.shown(d) ? Drawing.padHtml(d) : `<textarea class="veh-notes gm-notes" data-gm-field="notes" rows="8" maxlength="20000" placeholder="Where the last session ended, loose threads, names you made up on the spot...">${esc(d.notes)}</textarea>`}`;
  }
  // Everything prepared under Adventure, one tap from the Table.
  function readyHtml() {
    const d = get();
    const row = (on, name, sub, act, id) => `
        <div class="sell-row gm-enc-row${on ? ' on' : ''}">
          <div class="sell-main"><span class="sell-name">${esc(name)}</span><span class="sell-sub">${sub}</span></div>
          ${on ? '<span class="gm-on-table">On the table</span>' : `<button type="button" class="btn btn-secondary btn-sm" data-gm-act="${act}" data-id="${esc(id)}">Open</button>`}
        </div>`;
    const kind = s => { const t = typeof Scenes !== 'undefined' && Scenes.TEMPLATES.find(x => x.key === s.kind); return t && t.key ? t.name : 'Scene'; };
    const rows = d.encounters.map(e => row(e.id === d.live, e.name || 'Untitled encounter',
        `Fight &middot; ${e.foes.length} ${e.foes.length === 1 ? 'enemy' : 'enemies'}${e.notes ? ' &middot; ' + esc(e.notes.slice(0, 80)) : ''}`, 'enc-open', e.id))
      .concat(d.scenes.map(s => row(s.id === d.liveScene, s.name || 'Untitled scene',
        `${esc(kind(s))}${s.checks.length ? ` &middot; ${s.checks.length} ${s.checks.length === 1 ? 'check' : 'checks'}` : ''}${s.trackers.length ? ` &middot; ${s.trackers.length} ${s.trackers.length === 1 ? 'tracker' : 'trackers'}` : ''}`, 'sc-open', s.id)));
    return `
      <div class="settings-section-label">Ready to run<span class="sell-count">${rows.length}</span></div>
      ${rows.join('') || '<div class="cart-empty">Nothing prepared yet. Build fights and scenes on the Adventure tab, and they wait here.</div>'}`;
  }
  // The scene opened on the Table: its trackers and checks to run, the
  // people in it and your notes. It is changed under Adventure.
  function liveSceneHtml(T) {
    const d = get(), sc = typeof Scenes !== 'undefined' ? d.scenes.find(s => s.id === d.liveScene) : null;
    if (!sc) return '';
    const t = Scenes.TEMPLATES.find(x => x.key === sc.kind);
    const who = sc.npcs.map(id => d.npcs.find(r => r.id === id)).filter(Boolean);
    return `
      <div class="settings-section-label">Scene</div>
      <div class="gm-scene-run">
        <div class="gm-bar gm-enc-head">
          <b class="sc-run-name">${esc(sc.name || 'Untitled scene')}</b>
          ${t && t.key ? `<span class="sc-kind" title="${esc(t.about)}">${esc(t.name)}</span>` : ''}
          <span class="sc-run-acts">
            <button type="button" class="btn btn-secondary btn-sm" data-gm-act="sc-edit" data-id="${esc(sc.id)}" title="Change it under Adventure &rsaquo; Scenes">Edit</button>
            <button type="button" class="btn btn-secondary btn-sm" data-gm-act="sc-away" title="Clear it off the Table. The scene and its trackers are kept.">Put away</button>
          </span>
        </div>
        ${_scNote ? `<div class="gm-last" role="status"><span>${esc(_scNote)}</span></div>` : ''}
        ${sc.trackers.length ? `<div class="sc-trks">${sc.trackers.map(x => trackerHtml(x, true)).join('')}</div>` : ''}
        ${sc.checks.length ? `<div class="sc-checks">${sc.checks.map(x => checkHtml(x, T, sc, true)).join('')}</div>` : ''}
        ${who.length ? `<div class="sc-people">${who.map(r => `<span class="gm-cond sc-person">${esc(npcName(r))}${r.role ? ` <small>${esc(r.role)}</small>` : ''}</span>`).join('')}</div>` : ''}
        ${sc.notes ? `<div class="sveh-notes">${esc(sc.notes)}</div>` : ''}
        ${!sc.trackers.length && !sc.checks.length && !who.length && !sc.notes ? '<div class="cart-empty">This scene is empty. Edit it to add trackers, checks and people.</div>' : ''}
      </div>`;
  }
  // The Encounters subtab: name, build and save a fight ahead of time.
  function builderHtml() {
    const d = get(), enc = activeEnc();
    const picker = d.encounters.length ? `
        <select class="contact-input" data-gm-field="enc-pick" aria-label="Encounter">${d.encounters.map(e => `<option value="${esc(e.id)}"${e.id === d.active ? ' selected' : ''}>${esc(e.name || 'Untitled encounter')}</option>`).join('')}</select>` : '';
    const lib = fightable().length ? `
        <span class="gm-bar-pair"><select class="contact-input" data-gm-in="foe" aria-label="Someone from your dossiers">${fightOptions()}</select>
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
    return `
      <div class="step-header"><h2>Table ${Reference.link('turn')}</h2>
        <p>Run the session from here: the party, the Obligation or Duty check, the Destiny Pool, the fight or scene you open, initiative and your notes. Only you see your enemies' wounds, strain, conditions and Critical Injuries.</p></div>
      ${tableHtml()}`;
  }
  // The Adventure tab: the prep. Fights and scenes are built here and opened
  // on the Table; jobs are rolled and posted to the crew (app/gmjobs.js).
  const ADV_ABOUT = {
    encounters: 'Build your fights ahead of time. Enemies are copies from your Dossiers, so changing one here leaves the original alone. Open one on the Table when the shooting starts.',
    scenes: 'Plan everything that is not a fight: chases, slicing, investigations, tense talks, hazards and fear. Each scene keeps its checks, trackers, the people in it and your notes. Open one on the Table to run it.',
    jobs: 'Roll up work for the crew, keep what only you should know, and post it to their Job Board. Pay it out from here when it is done.',
  };
  function adventurePageHtml() {
    const scenes = _adv === 'scenes' && typeof Scenes !== 'undefined';
    return `
      <div class="step-header"><h2>Adventure${_adv === 'encounters' ? ' ' + Reference.link('adversaries') : ''}</h2><p>${ADV_ABOUT[_adv]}</p></div>
      ${subTabs()}
      ${_adv === 'jobs' ? '<div data-gm-jobs></div>' : scenes ? scenesHtml() : builderHtml()}`;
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
        <small>${[n('encounters', 'encounter', 'encounters'), n('scenes', 'scene', 'scenes'), n('jobs', 'job', 'jobs'), d.notes ? 'session notes' : 'no session notes'].join(' &middot; ')}, and ${n('npcs', 'dossier', 'dossiers')} shared by all your campaigns.</small></div>
      <div class="gm-sec">
      <div class="settings-section-label">Sync</div>
      <p class="cloud-note">Your prep lives on this device and, while you are signed in, in your account too, so it follows you to your other devices. It goes up by itself a moment after each change. Sync now does it at once, and brings in anything newer from your other devices.</p>
      <div class="gm-bar">
        <button type="button" class="btn btn-primary btn-sm" data-gm-data="sync"${st && st.on && !st.busy ? '' : ' disabled'}>Sync now</button>
        <span class="gm-sync" data-gm-sync role="status">${syncLine()}</span>
      </div>
      </div>
      <div class="gm-sec">
      <div class="settings-section-label">Backup and restore</div>
      <p class="cloud-note">An export is this campaign's prep as one file: its session notes, encounters (with the fight on the Table) and job log, plus the dossiers every campaign shares. Keep it as a copy, or use it to move the prep to a device that is not signed in to your account.</p>
      <p class="cloud-note">Importing a file replaces this campaign's notes, drawings, encounters and job log with the file's, and adds the file's dossiers you do not already have. Nothing is taken out of your dossiers.</p>
      <div class="gm-bar">
        <button type="button" class="btn btn-secondary btn-sm" data-gm-data="export">Export campaign data</button>
        <button type="button" class="btn btn-secondary btn-sm" data-gm-data="import">Import campaign data</button>
      </div>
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
          const what = [`${c.encounters} ${c.encounters === 1 ? 'encounter' : 'encounters'}`, `${c.jobs} ${c.jobs === 1 ? 'job' : 'jobs'}`, c.notes ? 'session notes' : 'no session notes'].concat(c.drawings ? [`${c.drawings} drawing ${c.drawings === 1 ? 'page' : 'pages'}`] : [], c.points ? [`${c.points} map ${c.points === 1 ? 'point' : 'points'}`] : []).join(', ');
          hooks.ask(`Replace ${here} notes, drawings, encounters and job log with the file's${info.name ? ` (from "${info.name}")` : ''}: ${what}? ${c.fresh ? `${c.fresh} of its ${c.npcs} dossiers are new to you and are added.` : 'Its dossiers are all in yours already.'}`, () => {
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
  // A new library entry: from a rulebook block, or blank. list says which
  // list it goes in; an ally or NPC starts with no stat block.
  function newNpc(itemKey, list) {
    const base = itemKey && catalogue().find(e => e.key === itemKey);
    list = LIST_KEYS.includes(list) ? list : 'adv';
    return { id: hooks.genId(), name: base ? base.name : '', itemKey: base ? itemKey : '', kind: base && base.kind === 'droid' ? 'droid' : 'living',
      stats: base || list !== 'adv' ? null : baseStats({}), kit: [], stockOff: { w: [], g: [] }, notes: '',
      list, role: '', species: '', where: '', tie: '', wants: '', offers: '', persona: '', face: '' };
  }
  // Put a new entry at the top of its list, open, and give how it went.
  function addNpc(rec) {
    const d = get();
    if (d.npcs.length >= 300) { hooks.notice('The Dossiers hold up to 300 people.'); return false; }
    d.npcs.unshift(rec);
    if (!Sheet.cardToggle('gmnpc:' + rec.id).open) Sheet.toggleCard('gmnpc:' + rec.id);
    _dosQ = '';
    return true;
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
    // Only the fighting part goes: the story card stays in the Dossiers.
    const foe = Object.assign(tidyRec(clone(npc), false), { id: hooks.genId(), name: (npc.name || itemFor(npc).name) + (n ? ' ' + (n + 1) : ''),
      size: st.tier === 'minion' ? 3 : 1, wCur: 0, sCur: 0, crits: [], critMod: 0 });
    if (!foe.stats) foe.stats = clone(st);   // a copy: later edits to the library leave this fight alone
    enc.foes.push(foe);
  }
  function act(b, root) {
    const d = get(), a = b.dataset.gmAct, id = b.dataset.id;
    const val = k => { const el = root.querySelector(`[data-gm-in="${k}"]`); return el ? el.value : ''; };
    const enc = curEnc();
    if (a === 'sub') { _adv = viewOf(b.dataset.sub); _scNote = ''; hooks.redraw(); return; }
    if (a === 'pc-sheet') { if (hooks.sheet) hooks.sheet(b.dataset.uid); return; }
    const rec = id ? d.npcs.find(r => r.id === id) : null;
    if (a === 'dos-sub') { _dos = LIST_KEYS.includes(b.dataset.sub) ? b.dataset.sub : 'adv'; _dosQ = ''; _moved = null; hooks.redraw(); return; }
    if (a === 'npc-new' || a === 'npc-book') {
      const fresh = newNpc(a === 'npc-book' ? b.dataset.key : '', a === 'npc-book' ? 'adv' : _dos);
      if (a === 'npc-book' && !fresh.itemKey) return;
      if (!addNpc(fresh)) return;
      if (fresh.stats) Sheet.compEditing.add('gm:' + fresh.id);
    } else if (a === 'qb-build') {
      _qb.tier[_dos] = val('qb-tier'); _qb.role = val('qb-role'); _qb.species = val('qb-species');
      const made = Dossiers.build({ tier: _dos === 'adv' ? _qb.tier.adv || 'rival' : _qb.tier[_dos], role: _qb.role, species: _qb.species, list: _dos });
      if (!addNpc(Object.assign(newNpc('', _dos), made))) return;
    } else if (a === 'name-roll') {
      _names.style = val('name-style');
      _names.list = Dossiers.names(_names.style, 8);
    } else if (a === 'name-use') {
      const style = Dossiers.STYLES.find(x => x.key === _names.style);
      const fresh = Object.assign(newNpc('', _dos), { name: str(b.dataset.name, 60), species: style ? style.species : '' });
      if (style && style.key === 'droid') fresh.kind = 'droid';
      if (!addNpc(fresh)) return;
    } else if (a === 'npc-name-roll') {
      if (!rec) return;
      rec.name = Dossiers.name(Dossiers.styleFor(rec.species) || (rec.kind === 'droid' ? 'droid' : ''));
    } else if (a === 'npc-persona') {
      if (!rec) return;
      const p = Dossiers.persona();
      rec.persona = p.text;
      if (!rec.wants) rec.wants = p.wants;
      if (rec.list === 'ally' && !rec.offers) rec.offers = p.offers;
    } else if (a === 'npc-move') {
      const to = b.dataset.to;
      if (!rec || !LIST_KEYS.includes(to) || rec.list === to) return;
      rec.list = to;
      if (to === 'adv' && !rec.stats && !rec.itemKey) rec.stats = baseStats({});
      _moved = { name: npcName(rec), to, from: _dos };
      save(); hooks.redraw();
      return;
    } else if (a === 'npc-stats-add') {
      if (!rec) return;
      rec.stats = baseStats({});
      Sheet.compEditing.add('gm:' + rec.id);
    } else if (a === 'npc-stats-del') {
      if (!rec) return;
      hooks.ask(`Remove ${npcName(rec)}'s stat block? Their story card stays, and copies already in encounters are not touched.`, () => {
        rec.stats = null; rec.itemKey = ''; save(); hooks.redraw();
      });
      return;
    } else if (a === 'npc-face-del') {
      if (!rec) return;
      rec.face = '';
    } else if (a === 'npc-send') {
      if (!rec) return;
      if (_send && _send.id === id) { _send = null; hooks.redraw(); return; }
      const pcs = seatedPcs(), tie = (rec.tie || '').trim().toLowerCase();
      const tied = pcs.filter(m => tie && (m.charName || '').trim().toLowerCase() === tie).map(m => m.uid);
      _send = { id, uids: tied.length ? tied : pcs.length === 1 ? [pcs[0].uid] : [], note: contactNote(rec) };
      hooks.redraw();
      return;
    } else if (a === 'npc-send-x') {
      _send = null; hooks.redraw();
      return;
    } else if (a === 'npc-send-go') {
      if (!rec || !_send || _send.id !== id) return;
      const pcs = seatedPcs(), uids = _send.uids.filter(u => pcs.some(m => m.uid === u));
      if (!uids.length) { hooks.notice('Tick who gets this contact.'); return; }
      const name = npcName(rec), who = pcs.filter(m => uids.includes(m.uid)).map(m => m.charName || m.name || 'a player');
      b.disabled = true;
      Promise.resolve(hooks.award(uids, [{ cat: 'contact', name, text: _send.note, qty: 1 }])).then(() => {
        _send = null;
        hooks.notice(`${name} is on the way to ${who.join(', ').replace(/, ([^,]*)$/, ' and $1')}. Their app adds ${name} to Contacts as soon as it picks up the award.`);
        hooks.redraw();
      }).catch(err => { b.disabled = false; hooks.notice((err && err.message) || String(err)); });
      return;
    } else if (a === 'npc-copy') {
      const src = d.npcs.find(r => r.id === id);
      if (!src) return;
      d.npcs.splice(d.npcs.indexOf(src) + 1, 0, Object.assign(clone(src), { id: hooks.genId(), name: (src.name || itemFor(src).name) + ' (copy)' }));
    } else if (a === 'npc-del') {
      const src = d.npcs.find(r => r.id === id);
      if (!src) return;
      hooks.ask(`Delete ${npcName(src)} from your Dossiers? Copies already in encounters stay.`, () => { d.npcs = d.npcs.filter(r => r.id !== id); save(); hooks.redraw(); });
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
      if (building() && hooks.goto) { hooks.goto('gm-table'); return; }
      hooks.redraw();
      window.scrollTo(0, 0);
      return;
    } else if (a === 'enc-away') {
      d.live = '';
    } else return;
    save(); hooks.redraw();
  }
  const STORY_FIELDS = { 'npc-role': 60, 'npc-species': 40, 'npc-where': 80, 'npc-tie': 60, 'npc-wants': 300, 'npc-offers': 300, 'npc-persona': 400 };
  // Typed fields save as they change, without a redraw (so focus stays put).
  function field(el, live) {
    if (sceneField(el, live)) return;
    const d = get(), f = el.dataset.gmField, id = el.dataset.id, enc = curEnc();
    const npc = d.npcs.find(r => r.id === id), foe = enc && enc.foes.find(x => x.id === id);
    if (f === 'npc-name' && npc) npc.name = str(el.value, 60);
    else if (f === 'npc-notes' && npc) npc.notes = str(el.value, 2000);
    else if (STORY_FIELDS[f] && npc) npc[f.slice(4)] = str(el.value, STORY_FIELDS[f]);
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
      if (b && !sceneAct(b, root) && !combatAct(b, root)) act(b, root);
    });
    // A tracker's steps and limit take effect once their box is left.
    root.addEventListener('change', e => {
      const el = e.target.closest('[data-gm-field="sc-trk-steps"], [data-gm-field="sc-trk-max"]');
      if (el) field(el, false);
    });
    root.addEventListener('input', e => { const el = e.target.closest('[data-gm-field]'); if (el && el.tagName !== 'SELECT') field(el, true); });
    // The "Send to Contacts" picker keeps its choices through a redraw.
    const sendPick = e => {
      if (!_send) return;
      const el = e.target;
      if (el.matches('[data-gm-send-note]')) _send.note = el.value.slice(0, 300);
      else if (el.matches('[data-gm-send-uid]')) {
        const u = el.dataset.gmSendUid;
        _send.uids = _send.uids.filter(x => x !== u).concat(el.checked ? [u] : []);
      }
    };
    root.addEventListener('input', sendPick);
    root.addEventListener('change', sendPick);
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
    root.addEventListener('toggle', e => {
      const fold = e.target.matches && e.target.matches('[data-gm-fold]') ? e.target.dataset.gmFold : '';
      if (fold === 'catalogue') _find.open = e.target.open;
      else if (fold) { if (e.target.open) _fold.add(fold); else _fold.delete(fold); }
    }, true);
    // Finding in a list hides the cards that do not match, without a redraw.
    root.addEventListener('input', e => {
      const q = e.target.closest('[data-gm-dos-q]');
      if (!q) return;
      _dosQ = q.value.trim().toLowerCase();
      let n = 0;
      const cards = root.querySelectorAll('.gm-card[data-gm-q]');
      cards.forEach(c => { const on = !_dosQ || c.dataset.gmQ.includes(_dosQ); c.hidden = !on; if (on) n++; });
      const count = root.querySelector('[data-gm-dos-count]');
      if (count) count.textContent = _dosQ ? `${n} of ${cards.length}` : String(cards.length);
    });
    // The quick build's role says what it is as it is picked.
    root.addEventListener('change', e => {
      const sel = e.target.closest('[data-gm-in="qb-role"]');
      if (!sel) return;
      _qb.role = sel.value;
      const note = root.querySelector('.gm-qb .gm-tool-note');
      if (note) note.textContent = (Dossiers.ROLES.find(r => r.key === sel.value) || {}).about || 'A name, a personality, and the numbers for the type and role you pick. Change anything afterwards.';
    });
    // A dossier's picture, picked from the device.
    root.addEventListener('change', e => {
      const pickEl = e.target.closest('[data-gm-face]');
      if (!pickEl || !pickEl.files || !pickEl.files[0]) return;
      const file = pickEl.files[0], rec = get().npcs.find(r => r.id === pickEl.dataset.gmFace);
      pickEl.value = '';
      if (!rec) return;
      if (!/^image\//.test(file.type || 'image/')) { hooks.notice('That file is not a picture.'); return; }
      shrinkFace(file).then(data => {
        if (!setFace(rec, data)) { hooks.notice('Your Dossiers are nearly too big to sync. Remove a picture or two first.'); return; }
        save(); hooks.redraw();
      }).catch(() => hooks.notice('That picture could not be read. Try a JPEG or PNG.'));
    });
  }
  function render(tab, root) {
    _tab = tab === 'gm-adventure' || tab === 'gm-dossiers' ? tab : 'gm-table';
    root.innerHTML = tab === 'gm-dossiers' ? dossiersHtml() : building() ? adventurePageHtml() : tablePageHtml();
    wire(root);
    const jobs = building() && _adv === 'jobs' && root.querySelector('[data-gm-jobs]');
    if (jobs && hooks.jobs) hooks.jobs(jobs);
    if (typeof Drawing !== 'undefined') {
      Drawing.wire(root, { desk: get, save, redraw: () => hooks.redraw(), notice: t => hooks.notice(t), ask: (t, yes) => hooks.ask(t, yes) });
      Drawing.paint(root);
    }
  }

  function init(h) { hooks = h || {}; }
  return { init, render, find, get, save, shrinkFace, parts, useDesk, desk: () => (get(), deskId), exportFile, readFile, importFile, renderData, syncShown, foeView, tidy, buildEncounter, openEncounter,
    showView(v) { _adv = viewOf(v); },
    // For the HoloNet and the tests: the Dossiers' lists, and the tab's own view.
    dossiers: list => get().npcs.filter(r => !list || (r.list || 'adv') === list),
    // For a contested check: the foes in the fight on the Table (or the encounter being built).
    liveFoes() { const e = liveEnc() || activeEnc(); return e ? e.foes.map(f => ({ id: f.id, name: nameOf(f), stats: foeView(f).stats })) : []; },
    showDossiers(list) { if (LIST_KEYS.includes(list)) _dos = list; }, newNpc, addNpc, setFace, fights, logRolls, dropRoll, setRollSpend, rolls: () => get().rolls,
    isDown, applyHit, critFoe, dropMinion, tickRound, followRound, remember, relabel, undo };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = GM;
