'use strict';
// Chat heads: round faces stacked on the edge of the screen, the way a phone
// messenger keeps its conversations. Droid tips (app/wizard.js) and HoloNet
// messages (app/holonet.js) each have a stack of their own.
//
// Folded, a stack is one overlapping pile, newest on top, carrying the
// unread total; the owner decides what a tap does (fan it out, open
// something). Drag the folded pile onto the X to dismiss every head in it,
// or one head of a fanned-out stack to dismiss just that one. Dropped
// anywhere else, the stack moves there, snapped to the nearer side, and
// remembers the spot.
//
//   const s = ChatHeads.stack(opts)
//     id       the dock element's id
//     key      localStorage key for where the stack sits
//     side, y  where it starts: 'left' or 'right', and 0-1 of the screen height
//     cls      an extra class for the dock
//     label    what the stack is, for screen readers
//     inside   selector for things shown beside the stack: a tap there does
//              not fold it
//     onTap(key, wasOpen)  a head was tapped (or chosen from the keyboard)
//     onDismiss(keys)      heads were dropped on the X: forget them, render
//     onFold()             the stack folded: close anything beside it
//   s.render(heads)   heads, newest first: {key, img, text, unread, label, mark, cls}
//   s.open(), s.fold(), s.isOpen()
//   s.beside(el, key) place el beside that head, where it stands once the
//                     stack has finished folding or fanning out
//   s.flag(key, cls, on)  a class on one head (key null: on every head)
//   s.head(key)       that head's element
const ChatHeads = (() => {
  const HEAD = 52, GAP = 10, PEEK = 9, EDGE = 8;   // px; keep in step with .ch-head in style.css
  const stacks = [];
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function stack(o) {
    let heads = [], open = false;
    const dock = () => document.getElementById(o.id);
    function pos() {
      try {
        const v = JSON.parse(localStorage.getItem(o.key));
        if (v && (v.side === 'left' || v.side === 'right') && typeof v.y === 'number') return v;
      } catch (e) { /* unreadable: where it starts */ }
      return { side: o.side || 'right', y: o.y == null ? 0.42 : o.y };
    }
    const step = () => open ? HEAD + GAP : PEEK;
    // The saved spot, kept under the header and clear of the bottom bar.
    function place(d) {
      const bar = document.getElementById('site-header');
      const minY = (bar ? Math.max(0, bar.getBoundingClientRect().bottom) : 60) + 8;
      const h = HEAD + (heads.length - 1) * step();
      d.style.top = Math.max(minY, Math.min(window.innerHeight - h - 100, pos().y * window.innerHeight)) + 'px';
    }
    const head = k => { const d = dock(); return d ? [...d.children].find(b => b.dataset.chHead === k) || null : null; };
    const inner = h => (h.img ? `<img src="${esc(h.img)}" alt="" draggable="false">` : `<i aria-hidden="true">${esc(h.text || '?')}</i>`)
      + (h.mark ? `<b class="ch-mark" aria-hidden="true">${esc(h.mark)}</b>` : '');
    // Each head's count shows when fanned out; folded, the top one carries the total.
    function badges(d) {
      const all = heads.reduce((n, h) => n + (h.unread || 0), 0);
      [...d.children].forEach((b, i) => {
        b.querySelectorAll('.ch-head-n').forEach(x => x.remove());
        const h = heads[i];
        if (h && h.unread) b.insertAdjacentHTML('beforeend', `<span class="ch-head-n">${h.unread}</span>`);
        if (i === 0 && all) b.insertAdjacentHTML('beforeend', `<span class="ch-head-n ch-head-all">${all}</span>`);
      });
    }
    function render(list) {
      heads = (list || []).slice();
      let d = dock();
      if (!heads.length) {
        if (d) d.remove();
        if (open) { open = false; if (o.onFold) o.onFold(); }
        return;
      }
      if (!d) {
        d = document.createElement('div');
        d.id = o.id;
        d.className = 'ch-dock' + (o.cls ? ' ' + o.cls : '');
        d.setAttribute('role', 'group');
        if (o.label) d.setAttribute('aria-label', o.label);
        document.body.appendChild(d);
      }
      d.classList.toggle('left', pos().side === 'left');
      d.classList.toggle('open', open);
      d.style.left = d.style.right = '';
      place(d);
      // The same heads in the same order are updated where they stand, so a
      // fan-out in progress keeps sliding.
      const keys = heads.map(h => h.key).join('\n');
      if (d.dataset.keys !== keys) {
        const had = new Set([...d.children].map(b => b.dataset.chHead));
        d.innerHTML = heads.map((h, i) => `<button type="button" class="ch-head${h.cls ? ' ' + h.cls : ''}${h.img ? ' face' : ''}${had.has(h.key) ? '' : ' new'}"
          data-ch-head="${esc(h.key)}" style="z-index:${heads.length - i}" aria-label="${esc(h.label || h.key)}">${inner(h)}</button>`).join('');
        d.dataset.keys = keys;
      } else {
        [...d.children].forEach((b, i) => {
          const h = heads[i], html = inner(h);
          b.setAttribute('aria-label', h.label || h.key);
          b.classList.toggle('face', !!h.img);
          if (b.dataset.sig !== html) { b.dataset.sig = html; b.innerHTML = html; }
        });
      }
      [...d.children].forEach((b, i) => { b.dataset.sig = inner(heads[i]); });
      badges(d);
    }
    function setOpen(v) {
      if (open === v) return;
      open = v;
      const d = dock();
      if (d) { d.classList.toggle('open', v); place(d); }
      if (!v && o.onFold) o.onFold();
    }
    function beside(el, k) {
      const d = dock(), left = pos().side === 'left';
      const i = Math.max(0, heads.findIndex(h => h.key === k));
      el.classList.toggle('from-left', left);
      el.style.left = left ? (EDGE + HEAD + 10) + 'px' : 'auto';
      el.style.right = left ? 'auto' : (EDGE + HEAD + 10) + 'px';
      const top = (d ? parseFloat(d.style.top) : 100) + i * step();
      const h = el.getBoundingClientRect().height;
      el.style.top = Math.max(8, Math.min(top, window.innerHeight - h - 12)) + 'px';
    }
    function flag(k, cls, on) {
      const d = dock();
      if (!d) return;
      [...d.children].forEach(b => { if (k == null || b.dataset.chHead === k) b.classList.toggle(cls, on); });
    }
    const s = {
      o, dock, render, beside, flag, head, pos,
      open: () => setOpen(true), fold: () => setOpen(false), isOpen: () => open,
      keys: () => heads.map(h => h.key), rerender: () => render(heads),
    };
    stacks.push(s);
    return s;
  }

  // ── One set of listeners for every stack ──────────────────────────────
  // Past a small wobble the folded pile, or the one head of a fanned-out
  // stack, follows the finger and the X appears.
  let drag = null;
  function stackOf(el) { const d = el && el.closest('.ch-dock'); return d ? stacks.find(s => s.dock() === d) : null; }
  function onDown(e) {
    const t = e.target.closest ? e.target : null;
    const h = t && t.closest('[data-ch-head]');
    const mine = h ? stackOf(h) : null;
    // A tap anywhere else folds the other stacks.
    stacks.forEach(s => {
      if (s === mine || !s.isOpen()) return;
      if (t && s.o.inside && t.closest(s.o.inside)) return;
      s.fold();
    });
    if (!h || !mine) return;
    const stackDrag = !mine.isOpen(), el = stackDrag ? mine.dock() : h;
    const r = el.getBoundingClientRect();
    drag = { s: mine, key: h.dataset.chHead, el, stack: stackDrag, id: e.pointerId, x0: e.clientX, y0: e.clientY,
      dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false, near: false };
    try { h.setPointerCapture(e.pointerId); } catch (err) { /* older browsers: document events still arrive */ }
  }
  function onMove(e) {
    const g = drag;
    if (!g || e.pointerId !== g.id) return;
    if (!g.moved) {
      if (Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 8) return;
      g.moved = true;
      if (g.s.o.onFold) g.s.o.onFold();   // whatever is beside it goes
      const d = g.s.dock();
      if (d) d.classList.add('dragging');
      if (g.stack) g.el.style.right = 'auto';
      else g.el.classList.add('dragging');
      g.drop = document.createElement('div');
      g.drop.className = 'ch-drop';
      g.drop.innerHTML = '<span aria-hidden="true">&times;</span>';
      document.body.appendChild(g.drop);
    }
    const dr = g.drop.getBoundingClientRect(), cx = dr.left + dr.width / 2, cy = dr.top + dr.height / 2;
    const near = Math.hypot(e.clientX - cx, e.clientY - cy) < 70;
    if (near !== g.near) { g.near = near; g.drop.classList.toggle('near', near); }
    // Close to the X the head (the top one, for the pile) is pulled onto it.
    g.el.style.left = (near ? cx - HEAD / 2 : e.clientX - g.dx) + 'px';
    g.el.style.top = (near ? cy - HEAD / 2 : e.clientY - g.dy) + 'px';
  }
  function onUp(e) {
    const g = drag;
    if (!g || e.pointerId !== g.id) return;
    drag = null;
    if (g.drop) g.drop.remove();
    const d = g.s.dock();
    if (d) d.classList.remove('dragging');
    if (!g.stack) { g.el.classList.remove('dragging'); g.el.style.left = g.el.style.top = ''; }
    if (!g.moved) { if (e.type === 'pointerup' && g.s.o.onTap) g.s.o.onTap(g.key, g.s.isOpen()); return; }
    const keys = g.stack ? g.s.keys() : [g.key];
    if (g.near) { g.s.fold(); if (g.s.o.onDismiss) g.s.o.onDismiss(keys); return; }
    const side = e.clientX < window.innerWidth / 2 ? 'left' : 'right';
    try { localStorage.setItem(g.s.o.key, JSON.stringify({ side, y: Math.max(0, e.clientY - g.dy) / window.innerHeight })); } catch (err) { /* full: it stays where it is */ }
    g.s.fold();
    g.s.rerender();
  }
  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
    // From the keyboard (a click with no pointer behind it).
    document.addEventListener('click', e => {
      const h = e.target.closest && e.target.closest('[data-ch-head]');
      const s = h && e.detail === 0 ? stackOf(h) : null;
      if (s && s.o.onTap) s.o.onTap(h.dataset.chHead, s.isOpen());
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') stacks.forEach(s => s.fold()); });
    // A turned phone, not a browser bar sliding away: tidy every stack.
    let w = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth === w) return;
      w = window.innerWidth;
      stacks.forEach(s => { s.fold(); s.rerender(); });
    });
  }

  return { stack, HEAD };
})();
if (typeof module !== 'undefined') module.exports = ChatHeads;
