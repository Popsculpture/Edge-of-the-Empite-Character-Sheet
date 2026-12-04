// Drawing notes for the Game Master: named pages of freehand lines, kept
// beside the typed session notes on the Table subtab.
//
// A page is kept as its lines, not as a picture: each line is a colour, a
// width and its points, in the page's own units (1000 across, 625 down).
// That keeps a page small enough to ride on the campaign desk, so it syncs
// and goes into the campaign file with everything else.
//
// What gm.js gives Drawing.wire():
//   desk()            the desk in use (its 'drawings' list is changed in place)
//   save()            keep the desk, and let the cloud know
//   redraw()          draw the tab again
//   notice(text)      say something briefly
//   ask(text, yes)    ask before something that cannot be undone
const Drawing = (() => {
  const W = 1000, H = 625;
  const LIMITS = { pages: 12, name: 40, strokes: 800, points: 1500, total: 40000 };
  // The pens. 'ink' and 'gold' follow the app's colours; the rest are fixed.
  const COLOURS = [['ink', 'Light'], ['gold', 'Gold'], ['red', 'Red'], ['blue', 'Blue'], ['green', 'Green']];
  const FIXED = { red: '#e05a4f', blue: '#4a9be8', green: '#3cbf73' };
  const WIDTHS = { thin: 4, thick: 11 }, ERASER = 32;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const str = (v, n) => String(v == null ? '' : v).slice(0, n);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // ── The lines, as kept ───────────────────────────────────────────────────
  // A line: c (a pen, or 'erase'), w (its width), p (x, y, x, y ... whole
  // numbers inside the page). A single point is a dot.
  function tidyStroke(s) {
    if (!s || typeof s !== 'object' || !Array.isArray(s.p)) return null;
    const erase = s.c === 'erase';
    const c = erase ? 'erase' : (COLOURS.some(([k]) => k === s.c) ? s.c : 'ink');
    const w = erase ? ERASER : (+s.w >= (WIDTHS.thin + WIDTHS.thick) / 2 ? WIDTHS.thick : WIDTHS.thin);
    const p = [];
    for (let i = 0; i + 1 < s.p.length && p.length < LIMITS.points * 2; i += 2) {
      const x = +s.p[i], y = +s.p[i + 1];
      if (!isFinite(x) || !isFinite(y)) continue;
      p.push(clamp(Math.round(x), 0, W), clamp(Math.round(y), 0, H));
    }
    return p.length ? { c, w, p } : null;
  }
  const pointsIn = page => page.strokes.reduce((n, s) => n + s.p.length / 2, 0);
  const count = pages => (pages || []).reduce((n, pg) => n + pointsIn(pg), 0);
  // The desk's pages. Past the limit on points, later lines are dropped.
  function tidy(list) {
    let left = LIMITS.total;
    const seen = new Set();
    return (Array.isArray(list) ? list : []).filter(pg => pg && pg.id && !seen.has(pg.id) && seen.add(pg.id)).slice(0, LIMITS.pages).map(pg => {
      const strokes = [];
      (Array.isArray(pg.strokes) ? pg.strokes : []).forEach(s => {
        const t = strokes.length < LIMITS.strokes ? tidyStroke(s) : null;
        if (!t || t.p.length / 2 > left) return;
        left -= t.p.length / 2;
        strokes.push(t);
      });
      return { id: str(pg.id, 40), name: str(pg.name, LIMITS.name), strokes };
    });
  }
  // Drop points too close to the one before (the last is always kept), so a
  // slow hand does not fill the page's room.
  function simplify(pts, min) {
    const gap = (min || 2) * (min || 2), out = [];
    for (let i = 0; i + 1 < pts.length; i += 2) {
      const n = out.length;
      const last = i + 2 >= pts.length;
      if (n && !last && (pts[i] - out[n - 2]) ** 2 + (pts[i + 1] - out[n - 1]) ** 2 < gap) continue;
      if (n && last && pts[i] === out[n - 2] && pts[i + 1] === out[n - 1]) continue;
      out.push(pts[i], pts[i + 1]);
    }
    return out;
  }
  // A new page, named for the first number not in use. Null when full.
  function newPage(pages, name, id) {
    if (pages.length >= LIMITS.pages) return null;
    let n = pages.length + 1;
    const taken = new Set(pages.map(pg => pg.name));
    while (taken.has('Page ' + n)) n++;
    const pg = { id: id || 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: str(name, LIMITS.name) || 'Page ' + n, strokes: [] };
    pages.push(pg);
    return pg;
  }
  // Add a line to a page: 'ok', or why not ('page' full of lines, the desk's
  // room for points 'full', or 'none' to add).
  function addStroke(pages, page, stroke) {
    const s = tidyStroke(stroke);
    if (!s) return 'none';
    if (page.strokes.length >= LIMITS.strokes) return 'page';
    const room = LIMITS.total - count(pages);
    if (room < 1) return 'full';
    if (s.p.length / 2 > room) s.p = s.p.slice(0, room * 2);
    page.strokes.push(s);
    return 'ok';
  }
  // Undo one step on a page: a line added comes off; a page cleared gets its
  // lines back, beneath anything drawn since (another device may have).
  function undoStep(page, step) {
    if (!page || !step) return false;
    if (step.kind === 'add') { if (!page.strokes.length) return false; page.strokes.pop(); return true; }
    if (step.kind === 'clear') { page.strokes = step.strokes.concat(page.strokes).slice(0, LIMITS.strokes); return true; }
    return false;
  }

  // ── What the GM sees ─────────────────────────────────────────────────────
  // Which page is shown ('' for the typed notes), the pen, and each page's
  // undo steps: this device's own, not kept.
  let _on = '', _pen = { c: 'ink', w: 'thin', erase: false };
  const _undo = {};
  const onPage = d => (d.drawings || []).find(pg => pg.id === _on) || null;
  // The row of tabs: the typed notes, then each page.
  function tabsHtml(d) {
    const pages = d.drawings || [], pg = onPage(d);
    return `<div class="equip-tabs dr-tabs" role="tablist" aria-label="Session notes">
      <button type="button" role="tab" class="equip-tab${pg ? '' : ' active'}" aria-selected="${!pg}" data-dr="page" data-id="">Typed</button>
      ${pages.map(p => `<button type="button" role="tab" class="equip-tab${pg === p ? ' active' : ''}" aria-selected="${pg === p}" data-dr="page" data-id="${esc(p.id)}">${esc(p.name || 'Untitled')}</button>`).join('')}
      ${pages.length < LIMITS.pages ? '<button type="button" class="equip-tab dr-add" data-dr="add" title="A new drawing page">+ Page</button>' : ''}
    </div>`;
  }
  const swatch = k => k === 'ink' ? 'var(--text)' : k === 'gold' ? 'var(--accent)' : FIXED[k];
  function padHtml(d) {
    const pg = onPage(d);
    if (!pg) return '';
    const steps = (_undo[pg.id] || []).length;
    return `<div class="dr-bar" role="toolbar" aria-label="Pen">
        <span class="dr-group">${COLOURS.map(([k, name]) => `<button type="button" class="dr-sw${!_pen.erase && _pen.c === k ? ' on' : ''}" data-dr="colour" data-c="${k}" style="--sw:${swatch(k)}" aria-pressed="${!_pen.erase && _pen.c === k}" aria-label="${name} pen" title="${name}"></button>`).join('')}</span>
        <span class="dr-group">${['thin', 'thick'].map(w => `<button type="button" class="dr-tool${!_pen.erase && _pen.w === w ? ' on' : ''}" data-dr="width" data-w="${w}" aria-pressed="${!_pen.erase && _pen.w === w}" title="${w === 'thin' ? 'Thin' : 'Thick'} line"><i class="dr-dot ${w}"></i>${w === 'thin' ? 'Thin' : 'Thick'}</button>`).join('')}
          <button type="button" class="dr-tool${_pen.erase ? ' on' : ''}" data-dr="erase" aria-pressed="${_pen.erase}">Eraser</button></span>
        <span class="dr-group">
          <button type="button" class="btn btn-secondary btn-sm" data-dr="undo"${steps ? '' : ' disabled'}>Undo</button>
          <button type="button" class="btn btn-secondary btn-sm" data-dr="clear"${pg.strokes.length ? '' : ' disabled'}>Clear</button></span>
      </div>
      <div class="dr-pad-wrap"><canvas class="dr-pad${_pen.erase ? ' erasing' : ''}" data-dr-pad="${esc(pg.id)}" aria-label="Drawing page: ${esc(pg.name || 'Untitled')}"></canvas></div>
      <div class="gm-bar dr-page-bar">
        <input class="contact-input dr-name" data-dr-name value="${esc(pg.name)}" maxlength="${LIMITS.name}" placeholder="Name this page" aria-label="Page name">
        <button type="button" class="btn btn-secondary btn-sm" data-dr="del">Delete page</button>
      </div>`;
  }
  // Paint a page's lines onto its canvas, sized to the space it has.
  let _colours = null;
  function colourOf(c, canvas) {
    if (!_colours) {
      const css = getComputedStyle(document.documentElement);
      _colours = { ink: getComputedStyle(canvas).color || '#d8e4f0', gold: css.getPropertyValue('--accent').trim() || '#ffe81f' };
    }
    return _colours[c] || FIXED[c] || _colours.ink;
  }
  function size(canvas) {
    const r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.width * H / W * dpr));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const g = canvas.getContext('2d');
    g.setTransform(w / W, 0, 0, w / W, 0, 0);
    g.lineCap = 'round'; g.lineJoin = 'round';
    return g;
  }
  function pen(g, s, canvas) {
    g.globalCompositeOperation = s.c === 'erase' ? 'destination-out' : 'source-over';
    g.strokeStyle = g.fillStyle = s.c === 'erase' ? '#000' : colourOf(s.c, canvas);
    g.lineWidth = s.w;
  }
  function line(g, s, canvas) {
    const p = s.p;
    pen(g, s, canvas);
    if (p.length === 2) { g.beginPath(); g.arc(p[0], p[1], s.w / 2, 0, Math.PI * 2); g.fill(); return; }
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i + 1 < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.stroke();
  }
  function paintPad(canvas, page) {
    const g = size(canvas);
    g.clearRect(0, 0, W, H);
    (page ? page.strokes : []).forEach(s => line(g, s, canvas));
    g.globalCompositeOperation = 'source-over';
  }
  // After each draw of the tab: paint the page shown.
  let _ctx = null;
  function paint(root) {
    if (!_ctx) return;
    _colours = null;
    const d = _ctx.desk();
    root.querySelectorAll('canvas[data-dr-pad]').forEach(cv => paintPad(cv, (d.drawings || []).find(pg => pg.id === cv.dataset.drPad)));
  }
  // The buttons that change only themselves are set again without a redraw,
  // so the page name box keeps its place.
  function setButtons(root, page) {
    const undo = root.querySelector('[data-dr="undo"]'), clear = root.querySelector('[data-dr="clear"]');
    if (undo) undo.disabled = !(_undo[page.id] || []).length;
    if (clear) clear.disabled = !page.strokes.length;
  }
  function step(page, s) {
    const list = _undo[page.id] || (_undo[page.id] = []);
    list.push(s);
    if (list.length > 60) list.shift();
  }
  const SAID = { page: `A page holds up to ${LIMITS.strokes} lines. Start another page, or clear this one.`,
    full: 'This campaign\'s drawings are full. Clear or delete a page to draw more.' };
  function act(b, root) {
    const c = _ctx, d = c.desk(), pages = d.drawings || (d.drawings = []), pg = onPage(d), a = b.dataset.dr;
    if (a === 'page') { _on = b.dataset.id || ''; c.redraw(); return; }
    if (a === 'add') {
      const p = newPage(pages);
      if (!p) { c.notice(`Up to ${LIMITS.pages} drawing pages can be kept.`); return; }
      _on = p.id; c.save(); c.redraw(); return;
    }
    if (a === 'colour') { _pen = { c: b.dataset.c, w: _pen.w, erase: false }; c.redraw(); return; }
    if (a === 'width') { _pen = { c: _pen.c, w: b.dataset.w === 'thick' ? 'thick' : 'thin', erase: false }; c.redraw(); return; }
    if (a === 'erase') { _pen = Object.assign({}, _pen, { erase: !_pen.erase }); c.redraw(); return; }
    if (!pg) return;
    if (a === 'undo') {
      const list = _undo[pg.id] || [];
      if (undoStep(pg, list.pop())) c.save();
      c.redraw(); return;
    }
    if (a === 'clear') {
      if (!pg.strokes.length) return;
      step(pg, { kind: 'clear', strokes: pg.strokes });
      pg.strokes = [];
      c.save(); c.redraw(); return;
    }
    if (a === 'del') {
      c.ask(`Delete the page ${pg.name || 'Untitled'}? Its drawing goes with it.`, () => {
        const i = pages.indexOf(pg);
        if (i >= 0) pages.splice(i, 1);
        delete _undo[pg.id];
        _on = '';
        c.save(); c.redraw();
      });
    }
  }
  // A line as it is drawn: points in the page's units, painted as they come.
  let _live = null;
  function at(canvas, e) {
    const r = canvas.getBoundingClientRect();
    return [clamp(Math.round((e.clientX - r.left) / r.width * W), 0, W), clamp(Math.round((e.clientY - r.top) / r.height * H), 0, H)];
  }
  function down(e) {
    const canvas = e.target.closest && e.target.closest('canvas[data-dr-pad]');
    if (!canvas || !_ctx || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const page = (_ctx.desk().drawings || []).find(pg => pg.id === canvas.dataset.drPad);
    if (!page) return;
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    const s = _pen.erase ? { c: 'erase', w: ERASER, p: at(canvas, e) } : { c: _pen.c, w: WIDTHS[_pen.w], p: at(canvas, e) };
    _live = { id: e.pointerId, canvas, page, s, g: size(canvas) };
    paintPad(canvas, page);
    pen(_live.g, s, canvas);
    _live.g.beginPath(); _live.g.arc(s.p[0], s.p[1], s.w / 2, 0, Math.PI * 2); _live.g.fill();
  }
  function move(e) {
    if (!_live || e.pointerId !== _live.id) return;
    e.preventDefault();
    const { g, s, canvas } = _live;
    (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(ev => {
      if (s.p.length >= LIMITS.points * 2) return;
      const [x, y] = at(canvas, ev), n = s.p.length;
      if (x === s.p[n - 2] && y === s.p[n - 1]) return;
      g.beginPath(); g.moveTo(s.p[n - 2], s.p[n - 1]); g.lineTo(x, y); g.stroke();
      s.p.push(x, y);
    });
  }
  function up(e) {
    if (!_live || e.pointerId !== _live.id) return;
    const { canvas, s } = _live, root = canvas.closest('[data-dr-root]') || document;
    _live = null;
    s.p = simplify(s.p, 2);
    // The page as it is now: the cloud may have brought a newer copy meanwhile.
    const d = _ctx.desk(), page = (d.drawings || []).find(pg => pg.id === canvas.dataset.drPad);
    if (!page) return;
    const said = addStroke(d.drawings, page, s);
    if (said === 'ok') { step(page, { kind: 'add' }); _ctx.save(); }
    else if (SAID[said]) _ctx.notice(SAID[said]);
    paintPad(canvas, page);
    setButtons(root, page);
  }
  // The tab's container outlives each draw, so it is wired once.
  function wire(root, ctx) {
    _ctx = ctx;
    if (root._drWired) return;
    root._drWired = true;
    root.setAttribute('data-dr-root', '');
    root.addEventListener('click', e => { const b = e.target.closest('[data-dr]'); if (b) act(b, root); });
    root.addEventListener('input', e => {
      const el = e.target.closest('[data-dr-name]');
      if (!el) return;
      const pg = onPage(_ctx.desk());
      if (!pg) return;
      pg.name = str(el.value, LIMITS.name);
      const tab = root.querySelector(`[data-dr="page"][data-id="${CSS.escape(pg.id)}"]`);
      if (tab) tab.textContent = pg.name || 'Untitled';
      _ctx.save();
    });
    root.addEventListener('pointerdown', down);
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);
    let t = 0;
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (!_live) paint(root); }, 120); });
  }
  return { W, H, LIMITS, COLOURS, WIDTHS, ERASER, tidy, tidyStroke, simplify, count, newPage, addStroke, undoStep,
    tabsHtml, padHtml, wire, paint, shown: d => onPage(d), show(id) { _on = id || ''; } };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Drawing;
