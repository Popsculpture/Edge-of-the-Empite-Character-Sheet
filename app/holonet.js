'use strict';
// HoloNet: messages at a table. One channel for the whole table ('all'),
// and a private thread between any two people at it; the GM cannot read what
// two players say to each other. The cloud side is in app/cloud.js
// (createTable: messages, sendMessage); this file works out the threads and
// what is unread, and draws the pop-up.
//
//   Holonet.init(hooks)  once, in a browser
//   Holonet.update()     whenever the table changes
//   Holonet.mount(el)    draw it in a page (Game Master mode's HoloNet tab)
//                        in place of the pop-up; mount(null) when that page
//                        is left
//
// hooks:
//   view()                  Cloud.table.view()
//   send(to, text)          a promise; to is 'all' or a person's id
//   alert(title, text, open) the pop-up for a private message from the GM
//   sound()                 something new arrived
//
// A message that arrives while the app is open gives its conversation a
// chat head (app/chatheads.js) in a stack of its own, on the left edge to
// start with: the sender's holo portrait, or their character's initials.
// The message pops out beside the stack, then folds into it; tap a head to
// open the HoloNet on that conversation, drag it to the X to dismiss it.
// The Everyone channel's head is whoever spoke there last, marked "All".
// The GM's private messages to a player keep their full pop-up, and a head.
//   clear()                 the GM asks to wipe every message (confirm, then do it)
const Holonet = (() => {
  const KEY = 'sw_holonet';   // {table, seen: [ids], told: [ids]}: what this device has shown
  const KEEP = 300;
  const MAX_TEXT = 500;

  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // Which thread a message belongs to, for the person reading it.
  function threadOf(msg, me) {
    const who = msg.who || [];
    if (who[0] === 'all') return 'all';
    return who[0] === me ? who[1] : who[0];
  }
  // The threads this person has: the table's channel, the GM (for a player),
  // everyone else seated, then anyone gone who left messages behind.
  function threads(v, seen) {
    if (!v || !v.table) return [];
    const me = v.me, list = [], by = {};
    const add = (id, name, here) => {
      if (by[id] || id === me) return;
      by[id] = { id, name, here, unread: 0, count: 0 };
      list.push(by[id]);
    };
    add('all', 'Everyone', true);
    if (v.table.role !== 'gm' && v.table.gm) add(v.table.gm, 'GM', true);
    (v.members || []).forEach(m => add(m.uid, String(m.charName || m.name || 'Player').slice(0, 60), true));
    (v.messages || []).forEach(m => {
      const id = threadOf(m, me);
      if (!by[id]) add(id, String(m.from === id ? m.fromName : 'Someone who left').slice(0, 60), false);
      if (!by[id]) return;
      by[id].count++;
      if (m.from !== me && !(seen && seen.has(m.id))) by[id].unread++;
    });
    return list;
  }
  // Messages from other people that this device has not shown yet.
  function unseen(v, seen) {
    if (!v || !v.table) return [];
    return (v.messages || []).filter(m => m.from !== v.me && !seen.has(m.id));
  }
  // The GM's private messages to this player that no pop-up has announced.
  function toAnnounce(v, seen, told) {
    if (!v || !v.table || v.table.role === 'gm') return [];
    return unseen(v, seen).filter(m => m.from === v.table.gm && (m.who || [])[0] !== 'all' && !told.has(m.id));
  }

  // Messages worth a pop-out: new to this device, sent since the page opened
  // (older ones are counted on the badge), and not given the GM's pop-up.
  function toToast(fresh, seen, announced, since) {
    const skip = new Set((announced || []).map(m => m.id));
    return fresh.filter(m => !seen.has(m.id) && !skip.has(m.id) && !(m.at < since));
  }

  // ── In the browser ────────────────────────────────────────────────────
  let hooks = null, open = false, current = 'all', tableId = '', shownThread = '', err = '', busy = false;
  let seen = new Set(), told = new Set();
  const heard = new Set(), drafts = {};
  // Messages sent a little before the page opened still count as live.
  const since = Date.now() - 15000;
  let popTimer = 0, popOff = 0;
  // Conversations with a chat head: thread -> {at, from} (the latest message
  // that raised it), for this visit only.
  const heads = {};
  let stack = null;

  function load(id) {
    tableId = id; seen = new Set(); told = new Set(); heard.clear();
    Object.keys(heads).forEach(k => delete heads[k]);
    current = 'all'; err = '';
    Object.keys(drafts).forEach(k => delete drafts[k]);
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.table === id) { seen = new Set(s.seen); told = new Set(s.told); }
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ table: tableId, seen: [...seen].slice(-KEEP), told: [...told].slice(-KEEP) })); } catch (e) {}
  }
  const $ = s => document.querySelector(s);
  // Where it is drawn: the pop-up, or a page that has taken it over.
  let page = null, pinned = false;
  const paged = () => !!(page && page.isConnected);
  const modal = () => (paged() ? page : $('#holonet-modal'));

  function badge(v) {
    const btn = $('#btn-holonet');
    if (!btn) return;
    const on = !!(v && v.table);
    btn.classList.toggle('hidden', !on);
    const n = on ? unseen(v, seen).length : 0;
    const dot = btn.querySelector('.hn-count');
    dot.textContent = n > 99 ? '99+' : String(n);
    dot.classList.toggle('hidden', !n);
    btn.title = n ? `HoloNet: ${n} unread` : 'HoloNet';
    btn.setAttribute('aria-label', btn.title);
    // The phone menu carries the count too (its header buttons are hidden).
    document.dispatchEvent(new CustomEvent('holonet-badge'));
    renderHeads(v);
  }

  // ── Chat heads ──
  // A portrait is used only if it is a plain picture (it comes from another
  // person's device); otherwise the character's initials.
  const safeFace = src => (typeof src === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src) ? src : '');
  function initials(name) {
    const w = String(name || '').trim().split(/\s+/).filter(Boolean);
    return w.length ? (w[0].charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : '')).toUpperCase() : '?';
  }
  // The face for someone at the table (uid), or who once was (name).
  function faceOf(v, uid, name) {
    const m = (v.members || []).find(x => x.uid === uid);
    if (!m && uid === v.table.gm) return { name: 'GM', text: 'GM' };
    const who = String((m && (m.charName || m.name)) || name || 'Someone').slice(0, 60);
    return { name: who, img: m ? safeFace(m.portrait) : '', text: initials(who) };
  }
  function renderHeads(v) {
    if (!stack) return;
    if (!v || !v.table || open) { stack.render([]); return; }
    const list = threads(v, seen);
    stack.render(Object.keys(heads).filter(k => list.some(t => t.id === k))
      .sort((a, b) => heads[b].at - heads[a].at)
      .map(k => {
        const t = list.find(x => x.id === k), all = k === 'all';
        const f = all ? faceOf(v, heads[k].from, heads[k].fromName) : faceOf(v, k, t.name);
        return {
          key: k, img: f.img, text: f.text, unread: t.unread, mark: all ? 'All' : '', cls: 'person',
          label: `${all ? 'Everyone, last from ' + f.name : f.name}: ${t.unread ? t.unread + ' unread' : 'no unread messages'}. Tap to open, drag to the X at the bottom to dismiss.`,
        };
      }));
  }
  function initHeads() {
    if (stack || typeof ChatHeads === 'undefined') return;
    stack = ChatHeads.stack({
      id: 'hn-dock', key: 'sw_hn_dock', side: 'left', y: 0.24, cls: 'hn-dock', label: 'HoloNet chats',
      // Folded with several heads, a tap fans them out; a head then opens.
      onTap: (k, wasOpen) => { if (!wasOpen && stack.keys().length > 1) { stack.open(); return; } show(k); },
      onDismiss: keys => { keys.forEach(k => delete heads[k]); renderHeads(hooks.view()); },
      onFold: () => hidePop(true),
    });
  }

  function update() {
    if (!hooks) return;
    const v = hooks.view();
    const id = v && v.table ? v.table.id : '';
    if (page && !paged()) { page = null; open = false; }   // its page was left without a word
    if (!id) { if (paged()) { open = false; draw(); } else if (open) close(); badge(v); return; }
    if (paged() && !open) { open = true; shownThread = ''; }
    if (id !== tableId) load(id);
    const fresh = unseen(v, seen).filter(m => !heard.has(m.id));
    fresh.forEach(m => heard.add(m.id));
    if (open) draw();   // marks the open thread as read
    const announce = toAnnounce(v, seen, told);
    if (announce.length) {
      announce.forEach(m => told.add(m.id));
      save();
      const last = announce[announce.length - 1];
      const more = announce.length > 1 ? `\n\n(${announce.length - 1} more waiting.)` : '';
      hooks.alert('Transmission from the GM', last.text + more, () => show(v.table.gm));
    } else if (fresh.length) hooks.sound();
    // Each live message brings its conversation's head to the top.
    fresh.filter(m => !(m.at < since)).forEach(m => {
      const t = threadOf(m, v.me), at = m.at || Date.now();
      if (!heads[t] || heads[t].at <= at) heads[t] = { at, from: m.from, fromName: m.fromName };
    });
    const pop = toToast(fresh, seen, announce, since);
    badge(v);
    if (pop.length && !open) popOut(v, pop[pop.length - 1]);
  }

  // The newest message, beside its head on the stack, until it folds in.
  function popOut(v, m) {
    hidePop(true);
    const thread = threadOf(m, v.me);
    if (!stack || !stack.head(thread)) return;
    const who = m.from === v.table.gm ? 'GM' : String(m.fromName || 'Someone').slice(0, 60);
    const text = String(m.text || '');
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'ch-pop hn-pop';
    el.setAttribute('aria-label', `${who}: ${text.slice(0, 140)}. Open the HoloNet.`);
    el.innerHTML = `<span class="hn-pop-head">${esc(who)} <span class="hn-pop-where">&middot; ${thread === 'all' ? 'Everyone' : 'Private'}</span></span>
      <span class="hn-pop-text">${esc(text.length > 140 ? text.slice(0, 139) + '…' : text)}</span>`;
    // Kept from the page's own click handlers, which would read a tap on a
    // card that has just gone as a tap outside the HoloNet and shut it.
    el.addEventListener('click', e => { e.stopPropagation(); show(thread); });
    // A pointer resting on it keeps it up.
    el.addEventListener('mouseenter', () => clearTimeout(popTimer));
    el.addEventListener('mouseleave', () => { popTimer = setTimeout(hidePop, 3000); });
    document.body.appendChild(el);
    stack.beside(el, thread);
    stack.flag(thread, 'talking', true);
    popTimer = setTimeout(hidePop, 7000);
  }
  function hidePop(now) {
    clearTimeout(popTimer);
    clearTimeout(popOff);
    if (stack) stack.flag(null, 'talking', false);
    document.querySelectorAll('.hn-pop').forEach(el => {
      if (now === true) { el.remove(); return; }
      el.classList.add('fold');
      popOff = setTimeout(() => el.remove(), 300);
    });
  }

  function show(thread) {
    const m = modal();
    if (!m) return;
    // In Game Master mode the HoloNet is a tab: go there, on that thread.
    if (!paged() && hooks.page && hooks.page()) { if (thread) { current = thread; pinned = true; } hooks.goPage(); return; }
    if (paged()) { if (thread) { current = thread; err = ''; draw(); badge(hooks.view()); } return; }
    open = true;
    hidePop(true);
    if (stack) stack.fold();
    if (thread) current = thread;
    else {
      const v = hooks.view();
      const waiting = threads(v, seen).find(t => t.unread);
      if (waiting) current = waiting.id;
    }
    shownThread = '';
    m.classList.remove('hidden');
    draw();
    badge(hooks.view());
    const input = m.querySelector('[data-hn-input]');
    if (input && !document.documentElement.classList.contains('vp-mobile')) input.focus();
  }
  function close() {
    if (paged()) return;   // a page stays until it is left
    open = false;
    const m = modal();
    if (m) { m.classList.add('hidden'); m.innerHTML = ''; }
    if (hooks) renderHeads(hooks.view());
  }
  // A page takes the HoloNet over (el), or gives it back (null).
  function mount(el) {
    if (!hooks) return;
    if (!el) { page = null; open = false; renderHeads(hooks.view()); return; }
    const pop = $('#holonet-modal');
    if (pop) { pop.classList.add('hidden'); pop.innerHTML = ''; }
    // Drawn again in place (the page redrew): stay on the same conversation.
    const again = open && !!page;
    page = el;
    wire(el);
    hidePop(true);
    if (stack) stack.fold();
    const v = hooks.view();
    if (!v || !v.table) { open = false; draw(); return; }
    open = true;
    if (!again && !pinned) {
      const waiting = threads(v, seen).find(t => t.unread);
      if (waiting) current = waiting.id;
    }
    pinned = false;
    shownThread = '';
    draw();
    badge(v);
  }

  const clock = at => new Date(at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  // The frame is built once; the list of threads and the log are redrawn
  // around the box being typed in.
  function draw() {
    const m = modal(), v = hooks.view();
    if (!m) return;
    if (!v || !v.table) {
      if (paged()) m.innerHTML = '<div class="gm-note">Open a campaign on the Campaign tab to message your players. The HoloNet carries a channel for the whole table and a private line to each player.</div>';
      return;
    }
    let list = threads(v, seen);
    if (!list.some(t => t.id === current)) current = 'all';
    const mine = (v.messages || []).filter(x => threadOf(x, v.me) === current);
    let marked = false;
    mine.forEach(x => { if (x.from !== v.me && !seen.has(x.id)) { seen.add(x.id); marked = true; } });
    if (marked) { save(); list = threads(v, seen); }
    if (!m.querySelector('.hn-log')) {
      m.innerHTML = `
        <div class="${paged() ? 'hn-inner hn-page-inner' : 'theme-modal-inner hn-inner'}">
          <div class="theme-modal-header"><h3>${paged() ? 'Conversations' : 'HoloNet'}</h3>
            <button type="button" class="btn btn-secondary btn-sm hn-clear hidden" data-hn-act="clear">Clear all</button>
            ${paged() ? '' : '<button type="button" class="theme-close-btn" data-hn-act="shut" aria-label="Close">&#10005;</button>'}</div>
          <div class="hn-threads" role="tablist" aria-label="Conversations"></div>
          <p class="cloud-note hn-about"></p>
          <div class="hn-log" aria-live="polite"></div>
          <div class="tb-err hn-err hidden" role="alert"></div>
          <div class="hn-send">
            <textarea class="contact-input" data-hn-input rows="2" maxlength="${MAX_TEXT}" aria-label="Your message"></textarea>
            <button type="button" class="btn btn-primary btn-sm" data-hn-act="send">Send</button>
          </div>
        </div>`;
      shownThread = '';
    }
    const t = list.find(x => x.id === current) || list[0];
    m.querySelector('.hn-threads').innerHTML = list.map(x => `
      <button type="button" role="tab" class="hn-thread${x.id === current ? ' on' : ''}${x.here ? '' : ' gone'}" aria-selected="${x.id === current}" data-hn-thread="${esc(x.id)}">${esc(x.name)}${x.unread ? `<span class="hn-new">${x.unread}</span>` : ''}</button>`).join('');
    m.querySelector('.hn-about').textContent = current === 'all' ? 'Everyone at the table reads this channel.'
      : !t.here ? `${t.name} has left the table.`
        : v.table.role !== 'gm' && current === v.table.gm ? 'Private: only you and the GM read this.'
          : v.table.role === 'gm' ? `Private: only you and ${t.name} read this.` : `Private: only you and ${t.name} read this. The GM cannot.`;
    const log = m.querySelector('.hn-log');
    const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
    log.innerHTML = mine.map(x => `
      <div class="hn-msg${x.from === v.me ? ' mine' : ''}">
        <div class="hn-who">${x.from === v.me ? 'You' : esc(x.from === v.table.gm ? 'GM' : x.fromName)}<time>${esc(clock(x.at))}</time></div>
        <div class="hn-text">${esc(x.text)}</div>
      </div>`).join('') || '<div class="party-empty">No messages yet.</div>';
    const input = m.querySelector('[data-hn-input]');
    if (shownThread !== current) {
      shownThread = current;
      input.value = drafts[current] || '';
      log.scrollTop = log.scrollHeight;
    } else if (atEnd) log.scrollTop = log.scrollHeight;
    input.disabled = !t.here;
    input.placeholder = current === 'all' ? 'Message everyone' : `Message ${t.name}`;
    m.querySelector('[data-hn-act="send"]').disabled = busy || !t.here;
    m.querySelector('.hn-clear').classList.toggle('hidden', !(v.table.role === 'gm' && hooks.clear && (v.messages || []).length));
    const box = m.querySelector('.hn-err');
    box.textContent = err;
    box.classList.toggle('hidden', !err);
  }

  function send() {
    const input = modal().querySelector('[data-hn-input]');
    const text = input.value.trim(), to = current;
    if (!text || busy) return;
    busy = true; err = '';
    // Cleared at once so the next message can be typed; put back if it fails.
    input.value = ''; drafts[to] = '';
    draw();
    hooks.send(to, text).catch(e => {
      err = (e && e.message) || String(e);
      if (!drafts[to]) {
        drafts[to] = text;
        const box = modal() && modal().querySelector('[data-hn-input]');
        if (box && current === to && !box.value) box.value = text;
      }
    }).then(() => { busy = false; if (open) draw(); });
  }

  // The pop-up, or a page: the same buttons either way.
  function wire(m) {
    if (m._hnWired) return;
    m._hnWired = true;
    m.addEventListener('click', e => {
      if (m.id === 'holonet-modal' && (e.target === m || e.target.closest('[data-hn-act="shut"]'))) { close(); return; }
      if (e.target.closest('[data-hn-act="send"]')) { send(); return; }
      if (e.target.closest('[data-hn-act="clear"]')) { if (hooks.clear) hooks.clear(); return; }
      const t = e.target.closest('[data-hn-thread]');
      if (t) { current = t.dataset.hnThread; err = ''; draw(); badge(hooks.view()); }
    });
    m.addEventListener('input', e => { if (e.target.matches('[data-hn-input]')) drafts[current] = e.target.value; });
    // Enter sends; Shift+Enter makes a new line.
    m.addEventListener('keydown', e => {
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target.matches('[data-hn-input]')) { e.preventDefault(); send(); }
    });
  }

  function init(h) {
    hooks = h;
    const btn = $('#btn-holonet'), m = modal();
    if (!btn || !m) return;
    initHeads();
    btn.addEventListener('click', () => show());
    wire(m);
    update();
  }

  return { init, update, show, close, mount, threadOf, threads, unseen, toAnnounce, toToast, initials, faceOf, MAX_TEXT };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Holonet;
