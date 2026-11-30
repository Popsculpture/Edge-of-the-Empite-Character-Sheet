'use strict';
// Game Master mode: the GM's own prep, kept apart from any character.
//
//   the store    one object on this device (localStorage sw_gm_v1), stamped
//                with rev when it really changes, and synced through
//                cloud.js when signed in (newest wins; the copy that lost is
//                kept once in sw_gm_backup).
//   the library  npcs: adversaries with stat blocks. Each is shaped like a
//                companion record ({id, name, itemKey, kind, stats, kit,
//                stockOff, notes}), so sheet.js draws and edits it with the
//                companion stat card. itemKey names a droid or beast block
//                it was started from; '' is a custom one.
//   encounters   {id, name, notes, foes}. A foe is a copy of a library entry
//                plus what the fight does to it (size for a minion group,
//                wCur, sCur, crits, critMod).
//   the tabs     Adversaries, Encounter and Campaign are drawn here. Table
//                is drawn by wizard.js, which owns the table panel.
//
// wizard.js gives this module what it cannot reach itself through init():
//   redraw()  changed()  ask(message, onYes)  notice(message)  genId()
//   table()   the table view when this device is its GM, else null
//   tools(v, keys)   the shared Destiny / initiative / session tools
const GM = (() => {
  const KEY = 'sw_gm_v1', BACKUP = 'sw_gm_backup';
  let data = null, hooks = {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = v => JSON.parse(JSON.stringify(v));
  const str = (v, n) => String(v == null ? '' : v).slice(0, n);

  // ── The store ──────────────────────────────────────────────────────────
  function blank() { return { rev: 0, npcs: [], encounters: [], active: '', notes: '' }; }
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
    out.rev = +d.rev || 0;
    out.npcs = (Array.isArray(d.npcs) ? d.npcs : []).map(tidyRec).filter(Boolean).slice(0, 300);
    out.encounters = (Array.isArray(d.encounters) ? d.encounters : []).filter(e => e && e.id).slice(0, 60).map(e => ({
      id: str(e.id, 40), name: str(e.name, 60), notes: str(e.notes, 4000),
      foes: (Array.isArray(e.foes) ? e.foes : []).map(f => {
        const r = tidyRec(f);
        if (!r) return null;
        return Object.assign(r, {
          size: Math.max(1, Math.min(12, Math.round(+f.size) || 1)), wCur: Math.max(0, Math.round(+f.wCur) || 0), sCur: Math.max(0, Math.round(+f.sCur) || 0),
          crits: (Array.isArray(f.crits) ? f.crits : []).filter(c => c && c.id && c.roll > 0).slice(0, 30), critMod: Math.max(0, Math.min(100, +f.critMod || 0)),
        });
      }).filter(Boolean).slice(0, 40),
    }));
    out.active = out.encounters.some(e => e.id === d.active) ? d.active : (out.encounters[0] ? out.encounters[0].id : '');
    out.notes = str(d.notes, 20000);
    return out;
  }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function write() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
  function get() { if (!data) data = tidy(read(KEY)); return data; }
  // A real change: stamp it, keep it, and let the cloud know.
  function save() {
    get().rev = Date.now();
    write();
    if (hooks.changed) hooks.changed();
  }
  // For cloud.js: this device's copy, and taking a newer one from elsewhere.
  function exportForSync() { const d = get(); return { rev: d.rev || 0, json: JSON.stringify(d) }; }
  function takeFromSync(json, rev) {
    let theirs = null;
    try { theirs = JSON.parse(json); } catch (e) { return; }
    const mine = get();
    if (mine.npcs.length || mine.encounters.length || mine.notes) { try { localStorage.setItem(BACKUP, JSON.stringify(mine)); } catch (e) {} }
    data = tidy(theirs);
    data.rev = +rev || data.rev;
    write();
    if (hooks.redraw) hooks.redraw();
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
  // A foe as it fights. A minion group shares one pool of wounds (each
  // minion's threshold times the group's size), loses a minion each time
  // the damage adds up to one threshold, and rolls its group skills at one
  // rank per minion standing beyond the first.
  function foeView(foe) {
    const st = clone(baseStats(foe));
    const out = { stats: st, group: null };
    if (st.tier === 'minion') {
      const each = Math.max(1, st.wounds), size = Math.max(1, foe.size || 1);
      const standing = Math.max(0, size - Math.floor((foe.wCur || 0) / each));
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
      commit() { foe.wCur = rec.wCur || 0; foe.sCur = rec.sCur || 0; foe.crits = rec.crits || []; foe.critMod = rec.critMod || 0; save(); hooks.redraw(); } };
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
            <button type="button" class="btn btn-secondary btn-sm" data-gm-act="npc-fight" data-id="${esc(rec.id)}" title="${enc ? 'Add a copy to ' + esc(enc.name || 'the encounter') : 'Start an encounter with it'}">+ Encounter</button>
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
      <div class="step-header"><h2>Adversaries ${Reference.link('adversaries')}</h2>
        <p>Your library of enemies and other characters the party meets. Add one from the rulebooks or build your own, change it to suit, then send copies into an encounter. Tap a skill or weapon to roll it.</p></div>
      <div class="gm-bar">
        <button type="button" class="btn btn-primary btn-sm" data-gm-act="npc-new">New adversary</button>
      </div>
      ${catalogueHtml()}
      <div class="settings-section-label">Your library<span class="sell-count">${d.npcs.length}</span></div>
      <div class="play-inv play-comp gm-list">
        ${cards || '<div class="cart-empty">No adversaries yet. Add one from the rulebooks above, or make your own.</div>'}
      </div>`;
  }

  // ── Encounter ──────────────────────────────────────────────────────────
  function initButtons(foe, st) {
    return ['Cool', 'Vigilance'].map(sk => {
      const p = Sheet.compPool(st, sk);
      return `<button type="button" class="btn btn-secondary btn-sm" data-dice-ability="${p.abil}" data-dice-prof="${p.prof}" data-dice-boost="0" data-dice-adv="0"
        data-dice-label="${esc(foe.name || 'Enemy')}: Initiative (${sk})" data-dice-context="init" data-dice-skill="${sk}" data-init-name="${esc(foe.name || 'Enemy')}">Initiative: ${sk}</button>`;
    }).join('');
  }
  function encounterHtml() {
    const d = get(), enc = activeEnc(), T = hooks.table && hooks.table();
    const picker = d.encounters.length ? `
        <select class="contact-input" data-gm-field="enc-pick" aria-label="Encounter">${d.encounters.map(e => `<option value="${esc(e.id)}"${e.id === d.active ? ' selected' : ''}>${esc(e.name || 'Untitled encounter')}</option>`).join('')}</select>` : '';
    const shared = T ? hooks.tools(T, ['destiny', 'init'])
      : '<div class="gm-note">Open a table on the Table tab to share the Destiny Pool and the initiative order with your players. Enemies, their damage and their rolls work here either way.</div>';
    const foes = enc ? enc.foes.map(foe => {
      const view = foeView(foe), it = itemFor(foe), st = view.stats;
      const rec = Object.assign(clone(foe), { stats: st });
      const tg = Sheet.cardToggle('gmfoe:' + foe.id, { inner: true });
      const W = Math.max(1, st.wounds), down = (foe.wCur || 0) > W || (view.group && view.group.standing === 0);
      const ref = `data-gm-foe="${esc(enc.id + ':' + foe.id)}"`;
      return `
        <div class="comp-card gm-card gm-foe${down ? ' down' : ''}${tg.cls}"${tg.attrs}>
          <div class="pf-card-bar">
            <span class="pf-tag">${TIER[st.tier] || 'Rival'}</span>
            <input class="pg-nickname" data-gm-field="foe-name" data-id="${esc(foe.id)}" value="${esc(foe.name)}" placeholder="${esc(it.name)}" maxlength="60" spellcheck="false" aria-label="Name">
            <span class="gm-foe-hp${down ? ' out' : ''}">${Math.min(foe.wCur || 0, W + 1)} / ${W}</span>
            ${tg.chev}
          </div>
          <div class="comp-model">${view.group ? `<span class="gm-group">Group of
              <button type="button" class="track-btn" data-gm-act="foe-size" data-d="-1" data-id="${esc(foe.id)}" aria-label="one fewer">&minus;</button>
              <b>${view.group.size}</b>
              <button type="button" class="track-btn" data-gm-act="foe-size" data-d="1" data-id="${esc(foe.id)}" aria-label="one more">+</button>
              &middot; ${view.group.standing} standing</span>` : down ? 'Out of the fight' : 'In the fight'}</div>
          <div class="card-detail">
            <div class="gm-acts">${initButtons(foe, st)}
              <button type="button" class="btn btn-secondary btn-sm" data-gm-act="foe-del" data-id="${esc(foe.id)}">Remove</button></div>
            ${Sheet.companionStatsHtml(rec, it, { ref, label: foe.name || it.name })}
            ${foe.notes ? `<div class="sveh-notes">${esc(foe.notes)}</div>` : ''}
          </div>
        </div>`;
    }).join('') : '';
    const lib = d.npcs.length ? `
        <span class="gm-bar-pair"><select class="contact-input" data-gm-in="foe" aria-label="An adversary from your library">${d.npcs.map(r => `<option value="${esc(r.id)}">${esc(r.name || itemFor(r).name)}</option>`).join('')}</select>
          <button type="button" class="btn btn-primary btn-sm" data-gm-act="foe-add">Add to the fight</button></span>` : '<span class="gm-note">Your library is empty: add adversaries on the Adversaries tab first.</span>';
    return `
      <div class="step-header"><h2>Encounter ${Reference.link('turn')}</h2>
        <p>Run a fight. Enemies here are copies from your library: their wounds, strain and Critical Injuries are yours alone to see. Roll an enemy's initiative and its slot joins the table's order.</p></div>
      <div class="gm-bar">
        ${picker}
        <button type="button" class="btn btn-secondary btn-sm" data-gm-act="enc-new">New encounter</button>
        ${enc ? `<button type="button" class="btn btn-secondary btn-sm" data-gm-act="enc-reset">Clear damage</button>
        <button type="button" class="btn btn-secondary btn-sm" data-gm-act="enc-del">Delete</button>` : ''}
      </div>
      ${enc ? `<input class="contact-input gm-enc-name" data-gm-field="enc-name" value="${esc(enc.name)}" maxlength="60" placeholder="Name this encounter" aria-label="Encounter name">` : ''}
      ${shared}
      ${enc ? `
      <div class="settings-section-label">Enemies<span class="sell-count">${enc.foes.length}</span></div>
      <div class="gm-bar">${lib}</div>
      <div class="play-inv play-comp gm-list">
        ${foes || '<div class="cart-empty">Nobody in this fight yet.</div>'}
      </div>
      <textarea class="veh-notes gm-enc-notes" data-gm-field="enc-notes" rows="3" maxlength="4000" placeholder="The scene: terrain, cover, what the enemies want, what happens on round three...">${esc(enc.notes)}</textarea>`
        : '<div class="cart-empty">No encounter yet. Start one, or send an adversary here from the Adversaries tab.</div>'}`;
  }

  // ── Campaign ───────────────────────────────────────────────────────────
  function campaignHtml() {
    const d = get(), T = hooks.table && hooks.table();
    return `
      <div class="step-header"><h2>Campaign ${Reference.link('gmtools')}</h2>
        <p>The session check and your own notes. Nothing here is shown to players except the result of the check.</p></div>
      ${T ? hooks.tools(T, ['session'])
        : '<div class="gm-note">Open a table on the Table tab to roll the group\'s Obligation or Duty check against your players\' characters.</div>'}
      <div class="settings-section-label">Session notes</div>
      <textarea class="veh-notes gm-notes" data-gm-field="notes" rows="14" maxlength="20000" placeholder="Where the last session ended, loose threads, names you made up on the spot...">${esc(d.notes)}</textarea>
      <div class="settings-section-label">Prepared encounters<span class="sell-count">${d.encounters.length}</span></div>
      ${d.encounters.map(e => `
        <div class="sell-row gm-enc-row">
          <div class="sell-main"><span class="sell-name">${esc(e.name || 'Untitled encounter')}</span>
            <span class="sell-sub">${e.foes.length} ${e.foes.length === 1 ? 'enemy' : 'enemies'}${e.notes ? ' &middot; ' + esc(e.notes.slice(0, 80)) : ''}</span></div>
          <button type="button" class="btn btn-secondary btn-sm" data-gm-act="enc-open" data-id="${esc(e.id)}">Open</button>
        </div>`).join('') || '<div class="cart-empty">None yet. Build them on the Encounter tab.</div>'}`;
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
    if (!enc) { enc = { id: hooks.genId(), name: 'Encounter ' + (d.encounters.length + 1), notes: '', foes: [] }; d.encounters.push(enc); d.active = enc.id; }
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
    const enc = activeEnc();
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
    } else if (a === 'foe-del') {
      if (!enc) return;
      enc.foes = enc.foes.filter(f => f.id !== id);
    } else if (a === 'foe-size') {
      const foe = enc && enc.foes.find(f => f.id === id);
      if (!foe) return;
      foe.size = Math.max(1, Math.min(12, (foe.size || 1) + (+b.dataset.d || 0)));
    } else if (a === 'enc-new') {
      if (d.encounters.length >= 60) { hooks.notice('Up to 60 encounters can be kept.'); return; }
      const e = { id: hooks.genId(), name: 'Encounter ' + (d.encounters.length + 1), notes: '', foes: [] };
      d.encounters.push(e); d.active = e.id;
    } else if (a === 'enc-del') {
      if (!enc) return;
      hooks.ask(`Delete ${enc.name || 'this encounter'} and the enemies in it? Your library is not touched.`, () => {
        d.encounters = d.encounters.filter(e => e.id !== enc.id);
        d.active = d.encounters[0] ? d.encounters[0].id : '';
        save(); hooks.redraw();
      });
      return;
    } else if (a === 'enc-reset') {
      if (!enc) return;
      hooks.ask('Clear all wounds, strain and Critical Injuries in this encounter?', () => {
        enc.foes.forEach(f => { f.wCur = 0; f.sCur = 0; f.crits = []; f.critMod = 0; });
        save(); hooks.redraw();
      });
      return;
    } else if (a === 'enc-open') {
      d.active = id;
      save();
      hooks.goto('gm-encounter');
      return;
    } else return;
    save(); hooks.redraw();
  }
  // Typed fields save as they change, without a redraw (so focus stays put).
  function field(el, live) {
    const d = get(), f = el.dataset.gmField, id = el.dataset.id, enc = activeEnc();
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
      if (b) act(b, root);
    });
    root.addEventListener('input', e => { const el = e.target.closest('[data-gm-field]'); if (el && el.tagName !== 'SELECT') field(el, true); });
    root.addEventListener('change', e => { const el = e.target.closest('[data-gm-field]'); if (el && el.tagName === 'SELECT') field(el, false); });
    // The rulebook browser: its search redraws only the results, so typing keeps its place.
    const search = e => {
      const el = e.target.closest('[data-gm-find]');
      if (!el) return;
      _find[el.dataset.gmFind] = el.value;
      const box = root.querySelector('[data-gm-results]');
      if (box) box.innerHTML = catalogueResults();
    };
    root.addEventListener('input', search);
    root.addEventListener('change', search);
    root.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('[data-gm-fold="catalogue"]')) _find.open = e.target.open; }, true);
  }
  function render(tab, root) {
    root.innerHTML = tab === 'gm-adversaries' ? adversariesHtml() : tab === 'gm-encounter' ? encounterHtml() : campaignHtml();
    wire(root);
  }

  function init(h) { hooks = h || {}; }
  return { init, render, find, get, save, exportForSync, takeFromSync, foeView, tidy };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = GM;
