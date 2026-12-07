'use strict';
// The Galaxy Map in Game Master mode: points of interest and pings. The map
// itself is app/starmap.js, the same one the players have.
//
//   points   kept on the campaign's desk (app/gm.js, field points): {id, kind,
//            title, note, secret, x, y, world, shown, t}. A point starts
//            hidden. Showing it copies it to the table's state/map, where the
//            players' apps read it. A hidden point, and the GM's own note
//            (secret) on any point, never leave the desk.
//   pings    sent to the table's state/pings: {id, x, y, world, label, at}.
//            Each shows on the players' maps for a minute, then is gone.
//
// wizard.js gives this module what it cannot reach itself through init():
//   lib()  save()          the GM's store, and keep it
//   table()                the table view when this device is its GM and its
//                          prep is the desk in use, else null
//   put(points)  putPings(pings)   send them to the table (promises)
//   ask(message, onYes)  notice(message)  genId()  sound(name)
//   mapOff()               the campaign has switched the players' map off
const GMMap = (() => {
  const PING_MS = 60000, MAX = 200;
  let hooks = {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const str = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
  const num = v => Math.round(Math.max(0, Math.min(210, +v || 0)) * 10) / 10;

  // [key, label, color, the badge's mark as a stroked path]. A GM's point is a
  // solid six-sided badge, so it is never taken for a star log.
  const KINDS = [
    ['goal',    'Objective',   '#ffd24a', 'M0 -2.8L0.8 -0.9H2.7L1.2 0.4L1.7 2.3L0 1.2L-1.7 2.3L-1.2 0.4L-2.7 -0.9H-0.8Z'],
    ['danger',  'Danger',      '#ff5a62', 'M0 -2.7V0.7M0 2.1V2.3'],
    ['contact', 'Contact',     '#4bd5a0', 'M0 -2.6a1.2 1.2 0 1 1 0 2.4a1.2 1.2 0 1 1 0 -2.4M-2.3 2.5C-2.3 0.3 2.3 0.3 2.3 2.5'],
    ['site',    'Place to go', '#7fd0ff', 'M-2.3 2.3V-0.6L0 -2.5L2.3 -0.6V2.3ZM-0.6 2.3V0.5H0.6V2.3'],
    ['rumor',   'Rumor',       '#c39bff', 'M-1.4 -1.1a1.45 1.45 0 1 1 2.1 1.3c-0.5 0.3-0.7 0.6-0.7 1.1M0 2.4V2.6'],
    ['fleet',   'Fleet',       '#ff9ccb', 'M0 -2.7L2.2 2.3L0 1.1L-2.2 2.3Z'],
    ['wreck',   'Wreck',       '#f0a030', 'M-2.3 -2.3L2.3 2.3M2.3 -2.3L-2.3 2.3'],
    ['cache',   'Cache',       '#d8e08a', 'M-2.5 -1.5H2.5V2.2H-2.5ZM-2.5 -0.2H2.5M0 -0.2V0.8'],
  ];
  const kindOf = k => KINDS.find(x => x[0] === k) || KINDS[0];
  const kindName = k => kindOf(k)[1];
  const icon = k => { const p = kindOf(k); return `<svg class="pin-ico mpt-ico" viewBox="-5.4 -5.4 10.8 10.8" style="--pin:${p[2]}" aria-hidden="true" focusable="false"><path class="mpt-b" d="M0 -5L4.2 -2.4V2.2L0 5L-4.2 2.2V-2.4Z"/><path d="${p[3]}"/></svg>`; };

  // ── Their shapes ──
  function point(p) {
    if (!p || typeof p !== 'object' || !p.id || !Number.isFinite(+p.x) || !Number.isFinite(+p.y)) return null;
    return { id: str(p.id, 40), kind: kindOf(p.kind)[0], title: str(p.title, 40), note: str(p.note, 600), secret: str(p.secret, 600),
      x: num(p.x), y: num(p.y), world: str(p.world, 40), shown: p.shown === true, t: +p.t || 0 };
  }
  const tidy = list => (Array.isArray(list) ? list : []).map(point).filter(Boolean).slice(0, MAX);
  // What the players get: the points shown, without the GM's own notes.
  const outgoing = list => tidy(list).filter(p => p.shown).map(p => ({ id: p.id, kind: p.kind, title: p.title, note: p.note, x: p.x, y: p.y, world: p.world }));
  // ...and as their map draws them.
  const drawn = p => { const k = kindOf(p.kind); return Object.assign({}, p, { title: p.title || k[1], color: k[2], d: k[3] }); };
  const incoming = doc => tidy(doc && doc.list).map(p => drawn({ id: p.id, kind: p.kind, title: p.title, note: p.note, x: p.x, y: p.y, world: p.world }));
  const tidyPings = list => (Array.isArray(list) ? list : []).filter(p => p && p.id && Number.isFinite(+p.x) && Number.isFinite(+p.y)).slice(-6)
    .map(p => ({ id: str(p.id, 40), x: num(p.x), y: num(p.y), world: str(p.world, 40), label: str(p.label, 40), at: Math.round(+p.at) || 0 }));

  // Pings as a player's device sees them. A new one is given its minute from
  // when it arrives here, whatever the two clocks say; one that was already
  // there when the app opened has only what is left of its minute.
  function pingWatch() {
    const until = new Map();
    let first = true, since = 0;
    return {
      // Gives {live, fresh}: those to show now, and those that just arrived.
      read(doc, now) {
        const list = tidyPings(doc && doc.list), fresh = [];
        // The table's state takes a moment to arrive: what comes in with it
        // was there already. After that, anything is new.
        if (!since) since = now;
        if (now - since > 15000) first = false;
        list.forEach(p => {
          if (until.has(p.id)) return;
          const end = first ? Math.min(now + PING_MS, p.at + PING_MS) : now + PING_MS;
          until.set(p.id, end);
          if (end > now) fresh.push(Object.assign({ until: end }, p));
        });
        if (doc) first = false;
        return { fresh, live: list.filter(p => until.get(p.id) > now).map(p => Object.assign({ until: until.get(p.id) }, p)) };
      },
      reset() { until.clear(); first = true; since = 0; },
    };
  }

  // ── The page ──
  // What it shows: the tool in use ('view', 'point' or 'ping'), the point or
  // world being read, the point being written and what the next ping says.
  const ui = { mode: 'view', point: '', world: '', draft: null, say: '', sent: null, busy: false };
  const all = () => hooks.lib().points;
  const find = id => all().find(p => p.id === id) || null;
  const view = () => (hooks.table ? hooks.table() : null);
  const live = () => { const v = view(); return v ? incoming((v.shared.state || {}).map) : []; };
  const same = (a, b) => JSON.stringify(a.map(p => [p.id, p.kind, p.title, p.note, p.x, p.y, p.world])) === JSON.stringify(b.map(p => [p.id, p.kind, p.title, p.note, p.x, p.y, p.world]));
  // The players' map is not what the desk says: prep from another device, or
  // a point changed while signed out.
  const behind = () => !!view() && !same(outgoing(all()).map(drawn), live());
  const map = () => (typeof StarMap !== 'undefined' ? StarMap.mounts.get('gm') : null);
  const redraw = () => { const m = map(); if (m && m.root.isConnected) m.refresh(); };

  async function send() {
    if (!view()) return false;
    ui.busy = true;
    try { await hooks.put(outgoing(all())); return true; } catch (err) { hooks.notice((err && err.message) || String(err)); return false; } finally { ui.busy = false; redraw(); }
  }
  function changed(wasShown) { hooks.save(); if (wasShown) send(); redraw(); }
  function show(id, on) {
    const p = find(id);
    if (!p) return;
    if (on && !view()) { hooks.notice('Open a campaign first: points are shown to the players at your table.'); return; }
    p.shown = on;
    hooks.sound(on ? 'ignite' : 'tab');
    changed(true);
  }
  function remove(id) {
    const p = find(id);
    if (!p) return;
    hooks.ask(`Remove ${p.title || kindName(p.kind)} from the map?${p.shown ? ' It goes from the players\' maps too.' : ''}`, () => {
      hooks.lib().points = all().filter(x => x.id !== id);
      if (ui.point === id) ui.point = '';
      changed(p.shown);
    });
  }
  function keep() {
    const d = ui.draft;
    if (!d) return;
    if (!Number.isFinite(d.x)) { hooks.notice('Tap the map to say where this point goes.'); return; }
    const title = str(d.title, 40);
    if (!title) { hooks.notice('Give the point a name.'); return; }
    if (d.shown && !view()) { hooks.notice('Open a campaign first: points are shown to the players at your table. Save it hidden for now.'); return; }
    const old = d.id && find(d.id), was = !!(old && old.shown);
    if (!old && all().length >= MAX) { hooks.notice(`The map holds up to ${MAX} points.`); return; }
    const p = point(Object.assign({}, d, { id: d.id || hooks.genId(), title, t: old ? old.t : Date.now() }));
    if (old) Object.assign(old, p); else all().push(p);
    Object.assign(ui, { mode: 'view', draft: null, point: p.id, world: '' });
    hooks.sound('ignite');
    changed(was || p.shown);
  }
  // A ping goes as soon as the map is tapped.
  async function ping(x, y, world) {
    if (!view()) { hooks.notice('Open a campaign first: pings go to the players at your table.'); return; }
    const p = { id: hooks.genId(), x: num(x), y: num(y), world: world || '', label: str(ui.say, 40), at: Date.now() };
    const now = Date.now(), old = tidyPings(((view().shared.state || {}).pings || {}).list).filter(q => q.at + PING_MS > now);
    Object.assign(ui, { mode: 'view', sent: Object.assign({ until: now + PING_MS }, p), say: '' });
    hooks.sound('comm');
    redraw();
    clearTimeout(ping.over);
    ping.over = setTimeout(() => { ui.sent = null; redraw(); }, PING_MS);
    try { await hooks.putPings(old.concat([p])); } catch (err) { ui.sent = null; hooks.notice((err && err.message) || String(err)); redraw(); }
  }
  function clearPing() {
    ui.sent = null;
    redraw();
    if (view()) hooks.putPings([]).catch(err => hooks.notice((err && err.message) || String(err)));
  }

  // ── Drawing ──
  function scene() {
    const places = Sheet.mapPlaces(null).map(p => { const q = Sheet.planetXY(p.name); return Object.assign({}, p, { x: q.x, y: q.y }); });
    const d = ui.draft, k = d && kindOf(d.kind);
    return {
      places, points: all().filter(p => !(d && d.id === p.id)).map(p => Object.assign(drawn(p), { hidden: !p.shown })), pings: ui.sent ? [ui.sent] : [],
      sel: { point: ui.point, world: ui.world }, draft: d && Number.isFinite(d.x) ? { x: d.x, y: d.y, world: d.world, title: d.title || '', color: k[2], d: k[3], hidden: !d.shown } : null,
      said: `Galaxy map, ${all().length} ${all().length === 1 ? 'point' : 'points'} of interest, ${all().filter(p => p.shown).length} shown to the players`,
    };
  }
  const where = p => `${p.world ? `At ${esc(p.world)}, grid` : 'Grid'} ${StarMap.gridOf(p.x, p.y)}`;
  const closeBtn = '<button type="button" class="contact-del df-close" data-gmm="close" aria-label="Close">&times;</button>';
  const eye = on => `<svg class="smap-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>${on ? '' : '<path d="M4 20L20 4"/>'}</svg>`;
  const state = p => `<span class="mpt-state${p.shown ? ' on' : ''}">${eye(p.shown)}${p.shown ? 'Players see this' : 'Hidden from players'}</span>`;
  const rowHtml = p => `<li class="mpt-row"><button type="button" class="slog-row" data-gmm="open" data-id="${esc(p.id)}" style="--pin:${kindOf(p.kind)[2]}">${icon(p.kind)}<span class="slog-row-t">${esc(p.title || kindName(p.kind))}</span><span class="slog-row-m">${esc(p.world || 'Grid ' + StarMap.gridOf(p.x, p.y))}</span></button>
    <button type="button" class="btn btn-secondary btn-sm" data-gmm="${p.shown ? 'hide' : 'show'}" data-id="${esc(p.id)}" aria-label="${p.shown ? 'Hide' : 'Show'} ${esc(p.title)} ${p.shown ? 'from' : 'to'} the players">${p.shown ? 'Hide' : 'Show'}</button></li>`;
  function pointCard(p) {
    return `
      <div class="datafile mpt-card" style="--pin:${kindOf(p.kind)[2]}">
        <div class="df-head"><span class="df-kicker slog-kind">${icon(p.kind)}${esc(kindName(p.kind))}</span><span class="df-name">${esc(p.title || kindName(p.kind))}</span>${closeBtn}</div>
        ${state(p)}
        ${p.note ? `<p class="df-known slog-note">${esc(p.note)}</p>` : '<p class="df-known df-own">Nothing written for the players.</p>'}
        ${p.secret ? `<div class="mpt-secret"><b>Only you see this</b><p class="slog-note">${esc(p.secret)}</p></div>` : ''}
        <div class="df-visits">${where(p)}</div>
        <div class="df-acts">
          <button type="button" class="btn ${p.shown ? 'btn-secondary' : 'btn-primary'} btn-sm" data-gmm="${p.shown ? 'hide' : 'show'}" data-id="${esc(p.id)}">${p.shown ? 'Hide from players' : 'Show players'}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-gmm="ping-point" data-id="${esc(p.id)}"${p.shown ? '' : ' disabled title="Show it to the players first"'}>Ping it</button>
          <button type="button" class="btn btn-secondary btn-sm" data-gmm="edit" data-id="${esc(p.id)}">Edit</button>
          <button type="button" class="btn btn-secondary btn-sm" data-gmm="del" data-id="${esc(p.id)}">Remove</button>
        </div>
      </div>`;
  }
  function worldCard(name) {
    const p = Sheet.mapPlaces(null).find(q => q.name === name);
    if (!p) return '';
    const there = all().filter(x => x.world === name);
    return `
      <div class="datafile">
        <div class="df-head"><span class="df-kicker">Datafile</span><span class="df-name">${esc(p.name)}</span>${closeBtn}</div>
        ${Sheet.worldFacts(p)}
        ${there.length ? `<ul class="mpt-list">${there.map(rowHtml).join('')}</ul>` : ''}
        <div class="df-acts">
          <button type="button" class="btn btn-primary btn-sm" data-gmm="add-here">Add a point here</button>
          <button type="button" class="btn btn-secondary btn-sm" data-gmm="ping-world">Ping it</button>
        </div>
      </div>`;
  }
  function form() {
    const d = ui.draft, placed = Number.isFinite(d.x);
    return `
      <div class="map-mode slog-form">
        <div class="map-mode-h">${d.id ? 'Edit point' : 'New point of interest'}</div>
        <div class="slog-where${placed ? ' set' : ''}">${placed ? `${where(d)}. Tap the map again to move it.` : 'Tap a world, or any spot on the map.'}</div>
        <div class="slog-kinds" role="radiogroup" aria-label="Kind of point">${KINDS.map(k => `
          <button type="button" class="slog-kind-btn${d.kind === k[0] ? ' on' : ''}" role="radio" aria-checked="${d.kind === k[0]}" data-gmm="kind" data-kind="${k[0]}" style="--pin:${k[2]}">${icon(k[0])}<span>${esc(k[1])}</span></button>`).join('')}</div>
        <label class="mpt-f"><span>Name</span><input class="contact-input" data-gmm-in="title" maxlength="40" placeholder="Such as Hidden hangar" autocomplete="off" value="${esc(d.title)}"></label>
        <label class="mpt-f"><span>For the players</span><textarea class="contact-input slog-text" data-gmm-in="note" maxlength="600" rows="3" placeholder="What they read once it is shown">${esc(d.note)}</textarea></label>
        <label class="mpt-f"><span>Only you see this</span><textarea class="contact-input slog-text" data-gmm-in="secret" maxlength="600" rows="3" placeholder="What is really there">${esc(d.secret)}</textarea></label>
        <label class="mpt-show"><input type="checkbox" data-gmm-in="shown"${d.shown ? ' checked' : ''}><span>Show it to the players</span></label>
        <div class="map-mode-foot"><button type="button" class="btn btn-primary btn-sm" data-gmm="save">Save point</button><button type="button" class="btn btn-secondary btn-sm" data-gmm="cancel">Cancel</button></div>
      </div>`;
  }
  function side() {
    const sent = ui.sent ? `<div class="map-mode mpt-sent"><div class="map-mode-h">Ping sent</div><p class="crit-note">${ui.sent.label ? `"${esc(ui.sent.label)}", ` : ''}${ui.sent.world ? esc(ui.sent.world) : 'grid ' + StarMap.gridOf(ui.sent.x, ui.sent.y)}. It fades from the players' maps after a minute.</p>
      <div class="map-mode-foot"><button type="button" class="btn btn-secondary btn-sm" data-gmm="ping-clear">Clear it now</button></div></div>` : '';
    if (ui.mode === 'point' && ui.draft) return form();
    if (ui.mode === 'ping') {
      return `<div class="map-mode"><div class="map-mode-h">Send a ping</div>
        <label class="mpt-f"><span>What it says (optional)</span><input class="contact-input" data-gmm-in="say" maxlength="40" placeholder="Such as Meet here" autocomplete="off" value="${esc(ui.say)}"></label>
        <p class="crit-note">Then tap a world, or any spot on the map. It goes to every player at once, and fades after a minute.</p>
        <div class="map-mode-foot"><button type="button" class="btn btn-secondary btn-sm" data-gmm="cancel">Cancel</button></div></div>`;
    }
    const p = ui.point && find(ui.point);
    if (p) return sent + pointCard(p);
    if (ui.world) return sent + worldCard(ui.world);
    const list = all().slice().sort((a, b) => (b.t || 0) - (a.t || 0)), on = list.filter(x => x.shown), off = list.filter(x => !x.shown);
    const group = (name, l) => (l.length ? `<h3 class="mpt-h">${name} <span>${l.length}</span></h3><ul class="mpt-list">${l.map(rowHtml).join('')}</ul>` : '');
    return sent
      + (!ui.busy && behind() ? '<div class="map-mode mpt-behind"><p class="crit-note">The players\' map does not match these points.</p><div class="map-mode-foot"><button type="button" class="btn btn-primary btn-sm" data-gmm="send">Update the players\' map</button></div></div>' : '')
      + (list.length ? `<div class="map-mode mpt-all">${group('Players see', on)}${group('Hidden', off)}</div>`
        : '<div class="map-hint"><b>Nothing placed yet.</b> Add a point to mark an objective, a danger or a contact. It stays hidden until you show it to the players. A ping points at a spot for a minute.</div>');
  }
  const TOOLS = [['point', 'Add a point', 'M12 2.5L20 7V16.5L12 21.5L4 16.5V7ZM12 8.5V15.5M8.5 12H15.5'], ['ping', 'Send a ping', 'M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7.5 16.5a6.4 6.4 0 0 1 0-9M16.5 7.5a6.4 6.4 0 0 1 0 9M4.7 19.3a10.3 10.3 0 0 1 0-14.6M19.3 4.7a10.3 10.3 0 0 1 0 14.6']];
  const tools = () => TOOLS.map(([k, n, d]) => `<button type="button" class="btn ${ui.mode === k ? 'btn-primary' : 'btn-secondary'} btn-sm map-tool" data-gmm="mode" data-mode="${ui.mode === k ? 'view' : k}" aria-pressed="${ui.mode === k}"><svg class="smap-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg><span>${n}</span></button>`).join('');
  const banner = () => (ui.mode === 'ping' ? 'Tap where to ping' : ui.mode === 'point' ? (ui.draft && Number.isFinite(ui.draft.x) ? 'Tap again to move the point' : 'Tap where the point goes') : '');

  // A tap on the map.
  function tap(hit, at) {
    const w = hit && hit.type === 'world' ? Sheet.planetXY(hit.id) : null;
    if (ui.mode === 'ping') { if (w) ping(w.x, w.y, hit.id); else ping(at.x, at.y, ''); return; }
    if (ui.mode === 'point') {
      Object.assign(ui.draft, w ? { x: w.x, y: w.y, world: hit.id } : { x: at.x, y: at.y, world: '' });
    } else {
      if (!hit && !ui.point && !ui.world) return;
      ui.point = hit && hit.type === 'point' ? hit.id : '';
      ui.world = w ? hit.id : '';
    }
    hooks.sound('tab');
    redraw();
  }
  const blank = () => ({ id: '', kind: 'goal', title: '', note: '', secret: '', x: NaN, y: NaN, world: '', shown: false });
  function act(b) {
    const a = b.dataset.gmm, id = b.dataset.id;
    if (a === 'show') { show(id, true); return; }
    if (a === 'hide') { show(id, false); return; }
    if (a === 'del') { remove(id); return; }
    if (a === 'save') { keep(); return; }
    if (a === 'send') { send(); return; }
    if (a === 'ping-clear') { clearPing(); return; }
    if (a === 'ping-world') { const w = Sheet.planetXY(ui.world); ping(w.x, w.y, ui.world); return; }
    if (a === 'ping-point') { const p = find(id); if (p) { ui.say = p.title; ping(p.x, p.y, p.world); } return; }
    if (a === 'mode') {
      const k = b.dataset.mode;
      Object.assign(ui, { mode: k === 'point' || k === 'ping' ? k : 'view', draft: k === 'point' ? blank() : null, point: '', world: '' });
    } else if (a === 'add-here') { const w = Sheet.planetXY(ui.world); Object.assign(ui, { mode: 'point', draft: Object.assign(blank(), { x: w.x, y: w.y, world: ui.world }), world: '', point: '' }); }
    else if (a === 'edit') { const p = find(id); if (p) Object.assign(ui, { mode: 'point', draft: Object.assign({}, p), point: '', world: '' }); }
    else if (a === 'cancel') { const was = ui.draft && ui.draft.id; Object.assign(ui, { mode: 'view', draft: null, say: '', point: was || '' }); }
    else if (a === 'close') { ui.point = ''; ui.world = ''; }
    else if (a === 'kind') { if (ui.draft) ui.draft.kind = b.dataset.kind; }
    else if (a === 'open') {
      const p = find(id), m = map();
      if (!p) return;
      Object.assign(ui, { mode: 'view', draft: null, point: id, world: '' });
      if (m) m.flyTo(p.x, p.y, Math.max(4, m.view.z));
    } else return;
    hooks.sound('tab');
    redraw();
  }
  let wired = false;
  function init(h) {
    hooks = h;
    if (wired) return;
    wired = true;
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-gmm]'); if (b) act(b); });
    document.addEventListener('input', e => {
      const t = e.target.closest && e.target.closest('[data-gmm-in]'), k = t && t.dataset.gmmIn;
      if (!k) return;
      if (k === 'say') ui.say = t.value;
      else if (ui.draft) ui.draft[k] = k === 'shown' ? t.checked : t.value;
      if (k === 'title' || k === 'shown') { const m = map(); if (m) { m.scene.draft = scene().draft; m.redraw(); } }
    });
  }
  function render(slot) {
    if (ui.point && !find(ui.point)) ui.point = '';
    StarMap.mount('gm', { scene, tap, side, tools, banner, shut: () => { if (ui.mode === 'view') Object.assign(ui, { point: '', world: '' }); }, layers: { points: 'Your points' }, sound: n => hooks.sound(n) }).put(slot);
  }

  return { KINDS, PING_MS, kindName, icon, tidy, outgoing, incoming, tidyPings, pingWatch, init, render, redraw, ui };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = GMMap;
