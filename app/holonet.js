'use strict';
// HoloNet: messages at a table. One channel for the whole table ('all'),
// and a private thread between any two people at it; the GM cannot read what
// two players say to each other. The cloud side is in app/cloud.js
// (createTable: messages, sendMessage); this file works out the threads and
// what is unread, and draws the pop-up.
//
//   Holonet.init(hooks)  once, in a browser
//   Holonet.update()     whenever the table changes
//
// hooks:
//   view()                  Cloud.table.view()
//   send(to, text)          a promise; to is 'all' or a person's id
//   alert(title, text, open) the pop-up for a private message from the GM
//   sound()                 something new arrived
//   icon()                  optional: the HoloNet icon's SVG, for the toast
//
// A message that arrives while the app is open, in a thread not on screen,
// gets a toast in the corner (tap it to read). The GM's private messages
// to a player keep their full pop-up instead.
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

  // Messages worth a toast: new to this device, sent since the page opened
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
  let toastTimer = 0;

  function load(id) {
    tableId = id; seen = new Set(); told = new Set(); heard.clear();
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
  const modal = () => $('#holonet-modal');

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
  }

  function update() {
    if (!hooks) return;
    const v = hooks.view();
    const id = v && v.table ? v.table.id : '';
    if (!id) { if (open) close(); badge(v); return; }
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
    const pop = toToast(fresh, seen, announce, since);
    if (pop.length) toast(v, pop);
    badge(v);
  }

  // The corner card for new messages: the latest one, and how many more.
  function toast(v, list) {
    hideToast(true);
    const m = list[list.length - 1], thread = threadOf(m, v.me);
    const who = m.from === v.table.gm ? 'GM' : String(m.fromName || 'Someone').slice(0, 60);
    const where = thread === 'all' ? 'Everyone' : 'Private';
    const text = String(m.text || '');
    const el = document.createElement('div');
    el.className = 'hn-toast';
    el.setAttribute('role', 'status');
    el.innerHTML = `
      <button type="button" class="hn-toast-open" data-hn-toast="${esc(thread)}">
        <span class="hn-toast-ico">${hooks.icon ? hooks.icon() : ''}</span>
        <span class="hn-toast-body">
          <span class="hn-toast-head">${esc(who)} <span class="hn-toast-where">&middot; ${where}</span>${list.length > 1 ? `<span class="hn-toast-more">+${list.length - 1}</span>` : ''}</span>
          <span class="hn-toast-text">${esc(text.length > 140 ? text.slice(0, 139) + '…' : text)}</span>
        </span>
      </button>
      <button type="button" class="hn-toast-x" aria-label="Dismiss">&#10005;</button>`;
    // Kept from the page's own click handlers, which would read a tap on a
    // card that has just gone as a tap outside the HoloNet and shut it.
    el.querySelector('.hn-toast-open').addEventListener('click', e => { e.stopPropagation(); show(thread); });
    el.querySelector('.hn-toast-x').addEventListener('click', () => hideToast());
    // A pointer resting on it keeps it up.
    el.addEventListener('mouseenter', () => clearTimeout(toastTimer));
    el.addEventListener('mouseleave', () => { toastTimer = setTimeout(hideToast, 3000); });
    document.body.appendChild(el);
    toastTimer = setTimeout(hideToast, 7000);
  }
  function hideToast(now) {
    clearTimeout(toastTimer);
    document.querySelectorAll('.hn-toast').forEach(el => {
      if (now) { el.remove(); return; }
      el.classList.add('out');
      setTimeout(() => el.remove(), 300);
    });
  }

  function show(thread) {
    const m = modal();
    if (!m) return;
    open = true;
    hideToast(true);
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
    open = false;
    const m = modal();
    if (m) { m.classList.add('hidden'); m.innerHTML = ''; }
  }

  const clock = at => new Date(at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  // The frame is built once; the list of threads and the log are redrawn
  // around the box being typed in.
  function draw() {
    const m = modal(), v = hooks.view();
    if (!m || !v || !v.table) return;
    let list = threads(v, seen);
    if (!list.some(t => t.id === current)) current = 'all';
    const mine = (v.messages || []).filter(x => threadOf(x, v.me) === current);
    let marked = false;
    mine.forEach(x => { if (x.from !== v.me && !seen.has(x.id)) { seen.add(x.id); marked = true; } });
    if (marked) { save(); list = threads(v, seen); }
    if (!m.querySelector('.hn-log')) {
      m.innerHTML = `
        <div class="theme-modal-inner hn-inner">
          <div class="theme-modal-header"><h3>HoloNet</h3>
            <button type="button" class="btn btn-secondary btn-sm hn-clear hidden" data-hn-act="clear">Clear all</button>
            <button type="button" class="theme-close-btn" data-hn-act="shut" aria-label="Close">&#10005;</button></div>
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

  function init(h) {
    hooks = h;
    const btn = $('#btn-holonet'), m = modal();
    if (!btn || !m) return;
    btn.addEventListener('click', () => show());
    m.addEventListener('click', e => {
      if (e.target === m || e.target.closest('[data-hn-act="shut"]')) { close(); return; }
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
    update();
  }

  return { init, update, show, close, threadOf, threads, unseen, toAnnounce, toToast, MAX_TEXT };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Holonet;
