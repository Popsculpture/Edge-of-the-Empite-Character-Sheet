'use strict';
// The galaxy map: how it is drawn, zoomed and moved. It knows nothing about
// characters or campaigns; whoever mounts it hands over a scene (what is on
// the map) and is told what was tapped. Player mode (app/sheet.js and
// wizard.js) and Game Master mode (app/gmmap.js) both use it.
//
//   the map      210 units square: 21 columns (A to U) by 21 rows, 10 units
//                to a grid square. A place's x and y are always these.
//   the view     {x, y, z}: the map point in the middle, and how far in.
//                z is 1 with the whole map in sight, up to MAX_ZOOM.
//   the styles   sat      the galaxy as seen from outside
//                chart    an illustrated star chart: regions, borders, names
//                transit  the trade routes as a transit map, each stop nudged
//                         so the lines run straight (SW.transitStops)
//   the scene    {places, visited, here, trail, plan, logs, points, pings,
//                 sel, draft, pick, lit}; see scene() in app/sheet.js
//
// It is drawn on two canvases: the map, drawn again only when something
// changes, and a thin one over it for what moves by itself (a ping, the ring
// around "you are here"). Everything is drawn at the size it is shown, so it
// is as sharp zoomed right in as it is zoomed out.
const StarMap = (() => {
  const SIZE = 210, MAX_ZOOM = 30, CORE = [108, 103], COLS = 'ABCDEFGHIJKLMNOPQRSTU';
  const STYLES = [['sat', 'Satellite'], ['chart', 'Star chart'], ['transit', 'Hyperspace']];
  const LAYERS = [['names', 'Names'], ['lanes', 'Trade routes'], ['borders', 'Region borders'], ['grid', 'Grid'], ['trail', 'Where you have been'], ['logs', 'Star logs'], ['points', 'GM\'s points']];
  // Which layers each style starts with. The switches are kept per style.
  const LAYERS_ON = { sat: ['names', 'grid', 'borders', 'trail', 'logs', 'points'], chart: ['names', 'lanes', 'borders', 'grid', 'trail', 'logs', 'points'], transit: ['names', 'lanes', 'borders', 'trail', 'logs', 'points'] };
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const step = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const sw = k => (typeof window !== 'undefined' && window.SW && window.SW[k]) || null;

  // ── The view ──────────────────────────────────────────────────────────
  // Screen pixels to one map unit, in a box w by h.
  const perUnit = (z, w, h) => Math.min(w, h) / SIZE * z;
  // Keep the view on the map. Where there is more room than map, center it.
  function fitView(v, w, h) {
    const z = clamp(+v.z || 1, 1, MAX_ZOOM), k = perUnit(z, w, h);
    const hold = (c, px) => { const half = px / k / 2; return half * 2 >= SIZE ? SIZE / 2 : clamp(Number.isFinite(+c) ? +c : SIZE / 2, half, SIZE - half); };
    return { z, x: hold(v.x, w), y: hold(v.y, h) };
  }
  const toScreen = (v, w, h, x, y) => { const k = perUnit(v.z, w, h); return [(x - v.x) * k + w / 2, (y - v.y) * k + h / 2]; };
  const toMap = (v, w, h, px, py) => { const k = perUnit(v.z, w, h); return [(px - w / 2) / k + v.x, (py - h / 2) / k + v.y]; };
  // Zoom to z with the map point under (px, py) staying put.
  function zoomAt(v, z, px, py, w, h) {
    const [mx, my] = toMap(v, w, h, px, py), z1 = clamp(z, 1, MAX_ZOOM), k = perUnit(z1, w, h);
    return fitView({ z: z1, x: mx - (px - w / 2) / k, y: my - (py - h / 2) / k }, w, h);
  }
  const gridOf = (x, y) => `${COLS[clamp(Math.floor(x / 10), 0, 20)]}-${clamp(Math.floor(y / 10) + 1, 1, 21)}`;
  const inMap = v => Math.round(clamp(+v || 0, 0, SIZE) * 10) / 10;

  // ── True places and transit places ────────────────────────────────────
  // How far the Hyperspace view moves whatever is at (x, y): the stops near
  // it, the nearest counting for most. A stop itself moves exactly its own way.
  let _shift = null;
  function shifts() {
    if (_shift) return _shift;
    const stops = sw('transitStops') || {};
    _shift = (sw('planets') || []).filter(p => stops[p.name] && p.at).map(p => [p.at[0], p.at[1], stops[p.name][0] - p.at[0], stops[p.name][1] - p.at[1]]);
    return _shift;
  }
  function warp(x, y, m) {
    if (!m) return [x, y];
    let sx = 0, sy = 0, sn = 0.012;
    for (const s of shifts()) {
      const d2 = (s[0] - x) * (s[0] - x) + (s[1] - y) * (s[1] - y);
      if (d2 > 144) continue;
      if (d2 < 1e-6) return [x + s[2] * m, y + s[3] * m];
      const w = 1 / (d2 * d2);
      sx += s[2] * w; sy += s[3] * w; sn += w;
    }
    return [x + sx / sn * m, y + sy / sn * m];
  }
  // The true place of what is shown at (x, y).
  function unwarp(x, y, m) {
    if (!m) return [x, y];
    // Closing in on it from where it is shown; where the map is bent too hard
    // for that, from a ring of places around, keeping the best.
    let best = null, bd = Infinity;
    const from = (px, py) => {
      for (let i = 0; i < 40 && bd > 0.05; i++) {
        const [qx, qy] = warp(px, py, m), d = Math.hypot(x - qx, y - qy);
        if (d < bd) { bd = d; best = [px, py]; }
        px += (x - qx) * 0.5; py += (y - qy) * 0.5;
      }
    };
    from(x, y);
    for (let r = 1.5; r < 12 && bd > 0.3; r += 1.5) for (let a = 0; a < 12 && bd > 0.3; a++) from(x + Math.cos(a * 0.5236) * r, y + Math.sin(a * 0.5236) * r);
    return best;
  }

  // ── Lines ─────────────────────────────────────────────────────────────
  // A smooth curve through points, as many short straight ones.
  function smooth(pts, closed, n) {
    const out = [], L = pts.length, at = i => (closed ? pts[(i + L) % L] : pts[clamp(i, 0, L - 1)]), q = n || 8;
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let j = 0; j < q; j++) {
        const t = j / q, t2 = t * t, t3 = t2 * t, f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    if (!closed) out.push(pts[L - 1]);
    return out;
  }
  const segDist = (px, py, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy);
  };
  function inside(pts, x, y) {
    let on = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) on = !on;
    }
    return on;
  }
  // Region borders, as rings of points.
  let _geo = null;
  function geo() {
    if (_geo) return _geo;
    const R = sw('mapRegions');
    if (!R) return (_geo = { rings: [], realms: [], frontier: [], quarters: [], cuts: [] });
    const [cx, cy] = R.center;
    const rings = R.rings.map(g => ({ name: g.name, r: g.r, pts: smooth(g.r.map((r, i) => { const a = i / g.r.length * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }), true, 5) }));
    const f = smooth(R.frontier, false, 8);
    _geo = { rings, realms: R.realms.map(x => ({ name: x.name, at: x.at, pts: smooth(x.shape, true, 5) })), frontier: f, quarters: R.quarters, cuts: R.cuts };
    return _geo;
  }
  // How far out a ring is at an angle.
  const ringAt = (g, a) => { const n = g.r.length, f = ((a / (Math.PI * 2)) % 1 + 1) % 1 * n, i = Math.floor(f); return lerp(g.r[i % n], g.r[(i + 1) % n], f - i); };
  // Which region's band a point falls in.
  function regionAt(x, y) {
    const G = geo(), realm = G.realms.find(r => inside(r.pts, x, y));
    if (realm) return realm.name;
    const ring = G.rings.find(g => inside(g.pts, x, y));
    const west = G.frontier.length && G.frontier.some((p, i) => { const q = G.frontier[i + 1]; return q && ((p[1] <= y && q[1] >= y) && x < lerp(p[0], q[0], (y - p[1]) / (q[1] - p[1] || 1))); });
    if (west) return 'Unknown Regions';
    return ring ? ring.name : 'Outer Rim';
  }

  // ── What shows at which zoom ──────────────────────────────────────────
  // How strongly a world shows (0 to 1). The best known always do; lesser
  // ones come up as the map is zoomed in. A stop on a line always shows in
  // the Hyperspace view.
  function worldShow(w, z, style, stop) {
    if (w.custom || w.uncharted || w.visited || w.tier === 1) return 1;
    if (style === 'transit') return stop ? 1 : step(w.tier === 2 ? 1.6 : 3, w.tier === 2 ? 2.2 : 3.8, z);
    return w.tier === 2 ? step(1.25, 1.75, z) : step(2.2, 3.1, z);
  }
  // And whether its name is tried for.
  function nameShow(w, z, style, stop) {
    if (w.custom || w.uncharted || w.visited || w.tier === 1) return true;
    if (style === 'transit' && stop) return z >= (w.tier === 2 ? 1.3 : 2);
    return z >= (w.tier === 2 ? 1.6 : 2.9);
  }
  // Names that fit. Each item is {w, h, at: [[x, y], ...]} (the places it
  // could go, best first), most important first; `taken` are boxes already
  // used. Sets item.box to where it went, or null.
  // `soft` boxes (the routes) are kept clear of if there is anywhere else.
  function fitNames(items, taken, W, H, soft) {
    const cell = 64, nx = Math.ceil(W / cell) + 2, map = new Map(), lines = new Map();
    const each = (b, f) => { for (let y = Math.floor(b[1] / cell); y <= Math.floor(b[3] / cell); y++) for (let x = Math.floor(b[0] / cell); x <= Math.floor(b[2] / cell); x++) { if (f(y * nx + x) === false) return false; } return true; };
    const add = (b, m) => each(b, k => { const l = m.get(k); if (l) l.push(b); else m.set(k, [b]); });
    const free = (b, own, m) => each(b, k => { const l = m.get(k); if (l) for (const o of l) if (o !== own && b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) return false; });
    (taken || []).forEach(b => add(b, map));
    (soft || []).forEach(b => add(b, lines));
    let n = 0;
    items.forEach(it => {
      it.box = null;
      const can = it.at.map(([x, y]) => [x, y, x + it.w, y + it.h]).filter(b => b[0] >= 1 && b[1] >= 1 && b[2] <= W - 1 && b[3] <= H - 1 && free(b, it.own, map));
      it.box = can.find(b => free(b, null, lines)) || can[0] || (it.must ? [it.at[0][0], it.at[0][1], it.at[0][0] + it.w, it.at[0][1] + it.h] : null);
      if (it.box) { add(it.box, map); n++; }
    });
    return n;
  }
  // The thing nearest a tap: {type, id, x, y, r}. Pins win a near tie.
  function nearest(hits, px, py, reach) {
    let best = null, bd = Infinity;
    for (const h of hits) {
      const d = Math.hypot(h.x - px, h.y - py) - (h.r || 0);
      if (d > reach) continue;
      const s = d - (h.type === 'world' ? 0 : 5) - (h.up || 0);
      if (s < bd) { bd = s; best = h; }
    }
    return best;
  }

  // ── Colors ────────────────────────────────────────────────────────────
  // The star chart is drawn in a different hand for each game's skin.
  const LOOKS = {
    // A clean blue print, for the skins without a chart of their own.
    print:    { paper: '#0b1a30', deep: '#081325', ink: '#d5e5ff', soft: '#7f9cc8', line: '#4a6a9c', lane: '#ffb94f', accent: '#ffb94f', night: true,
                bands: ['#3a5f96', '#2f5286', '#274776', '#203d68', '#1a345b', '#152c4f'], outer: '#10243f', realm: '#4a3a6c', halo: '#0b1a30', star: '#9fc0f0' },
    // A smuggler's navicomputer: amber and teal on a dark screen.
    navicom:  { paper: '#11100c', deep: '#0b0b08', ink: '#f3cf7c', soft: '#b08c48', line: '#3c7f78', lane: '#e8684a', accent: '#f0b63e', night: true,
                bands: ['#4a3a16', '#3e3115', '#332a14', '#232a22', '#19292a', '#142222'], outer: '#121713', realm: '#4c2018', halo: '#11100c', star: '#5fb8ac', scan: true },
    // A printed military survey sheet.
    survey:   { paper: '#e8e0ca', deep: '#d6ccb2', ink: '#1b2233', soft: '#5b6070', line: '#6f7686', lane: '#b8401a', accent: '#b8401a', night: false,
                bands: ['#f0c48a', '#ecd09c', '#e4d8ae', '#cfd6b8', '#bccdc4', '#b8c8d2'], outer: '#d9d8cb', realm: '#d9a58c', halo: '#efe9d8', star: '#8a8f9a' },
    // An illuminated chart: gold ink on midnight.
    gilded:   { paper: '#0b1026', deep: '#070a1a', ink: '#ead9a4', soft: '#a8965f', line: '#8f7a42', lane: '#7fc6ff', accent: '#f0d27a', night: true,
                bands: ['#3c4684', '#313b74', '#283264', '#202a56', '#192248', '#141c3c'], outer: '#0f1630', realm: '#402050', halo: '#0b1026', star: '#d9c88c' },
  };
  const SKIN_LOOK = { eote: 'navicom', aor: 'survey', fad: 'gilded' };
  const SPACE = { paper: '#03050b', deep: '#03050b', ink: '#dce6fb', soft: '#8fa6d0', line: '#6f8cc4', lane: '#c8a0ff', accent: '#ffd24a', halo: '#03050b', night: true };
  const METRO = { paper: '#0a0c11', deep: '#07080c', ink: '#f2f5fa', soft: '#8b94a6', line: '#2a303c', lane: '#fff', accent: '#ffd24a', halo: '#0a0c11', night: true };
  const skinNow = () => (typeof document !== 'undefined' && document.documentElement.dataset.skin) || '';
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };
  const mix = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = s => Math.round(lerp((A >> s) & 255, (B >> s) & 255, t)); return '#' + ((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, '0'); };

  // ── The galaxy ────────────────────────────────────────────────────────
  // Two bright arms and two faint ones winding out of the Deep Core. 0 to 1.
  function armAt(x, y) {
    const dx = x - CORE[0], dy = (y - CORE[1]) / 0.92, r = Math.hypot(dx, dy);
    if (r < 2) return 1;
    const p = Math.atan2(dy, dx) - Math.log(r / 6) / 0.28, c = Math.cos(2 * p);
    const arm = Math.pow(0.5 + 0.5 * c, 2.2) + 0.42 * Math.pow(0.5 - 0.5 * c, 3);
    return arm * step(112, 74, r) * step(0, 18, r);
  }
  // The picture behind the Satellite view covers more than the map (from GAL0,
  // GALW units across), so it has no edge when the window is wide.
  const GAL0 = -30, GALW = 270;
  let _noise = null;
  const galNoise = () => _noise || (_noise = PlanetArt.makeNoise(1977));
  function galaxyRows(im, d, y0, y1) {
    const N = galNoise(), out = im.data;
    for (let y = y0; y < y1; y++) for (let x = 0; x < d; x++) {
      let mx = GAL0 + (x + 0.5) / d * GALW, my = GAL0 + (y + 0.5) / d * GALW;
      const r0 = Math.hypot(mx - CORE[0], (my - CORE[1]) / 0.92);
      const wx = N.fbm(mx * 0.035, my * 0.035, 1.5, 3) * 15, wy = N.fbm(mx * 0.035, my * 0.035, 7.5, 3) * 15;
      const arm = armAt(mx + wx * 0.6, my + wy * 0.6);
      const puff = N.fbm(mx * 0.085 + wx * 0.04, my * 0.085, 3.1, 5), fine = N.fbm(mx * 0.3, my * 0.3, 9.2, 4);
      const dust = clamp(1 - Math.max(0, N.ridge(mx * 0.045 + wx * 0.05, my * 0.045 + wy * 0.05, 4.4, 4) - 0.52) * 1.9 * step(8, 30, r0), 0.25, 1);
      const disk = step(120, 20, r0);
      const l = Math.max(0, arm * (0.62 + puff * 1.5) * (0.85 + fine * 0.8)) * dust + disk * 0.1 * (1 + puff);
      const core = Math.exp(-r0 * r0 / 150), bulge = Math.exp(-r0 / 19);
      // Blue arms, warm middle, a little rose where the arms are thickest.
      const rose = Math.max(0, N.fbm(mx * 0.16 + 40, my * 0.16, 2.2, 3) - 0.16) * arm * 1.8;
      const j = (y * d + x) * 4;
      out[j] = 4 + l * 92 + rose * 130 + bulge * 168 * dust + core * 190;
      out[j + 1] = 6 + l * 116 + rose * 40 + bulge * 128 * dust + core * 168;
      out[j + 2] = 13 + l * 184 + rose * 84 + bulge * 88 * dust + core * 118;
      out[j + 3] = 255;
    }
  }
  const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
  // The picture as it is now: a rough one at once, the fine one when it has
  // been painted, a few rows at a time.
  const galaxy = { pic: null, busy: false, done: false };
  function galaxyPic(again) {
    if (!galaxy.pic) {
      const d = 150, c = newCanvas(d), x = c.getContext('2d'), im = x.createImageData(d, d);
      galaxyRows(im, d, 0, d); x.putImageData(im, 0, 0);
      galaxy.pic = c;
    }
    if (!galaxy.done && !galaxy.busy) {
      galaxy.busy = true;
      const d = 960, c = newCanvas(d), x = c.getContext('2d'), im = x.createImageData(d, d);
      let y = 0;
      const work = () => {
        const until = performance.now() + 10;
        while (y < d && performance.now() < until) { galaxyRows(im, d, y, Math.min(d, y + 4)); y += 4; }
        if (y < d) { setTimeout(work, 12); return; }
        x.putImageData(im, 0, 0);
        galaxy.pic = c; galaxy.done = true; galaxy.busy = false;
        mounts.forEach(m => m.redraw());
      };
      setTimeout(work, 120);
    }
    return galaxy.pic;
  }

  // ── Scattered stars ───────────────────────────────────────────────────
  // Dots strewn over the map in finer and finer layers: zooming in brings up
  // the next layer, so there are always as many on screen, and always sharp.
  // how(x, y, chance) says how big a dot is, or 0 for none.
  const h2 = (x, y, s) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647 ^ 0x5bd1e995); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function strew(P, size, layers, color, alpha, how) {
    const { x: cx, v, W, H, k } = P, lvl = Math.log2(v.z);
    cx.fillStyle = color;
    for (let l = 0; l < 12; l++) {
      const s = size / Math.pow(2, l), px = s * k;
      const a = step(lvl + layers, lvl + layers - 0.9, l) * (l === 0 ? 1 : step(size * 0.3, size * 0.9, px));
      if (a <= 0.02) { if (l > lvl + layers) break; continue; }
      if (px > 420) continue;
      const x0 = Math.floor((v.x - W / 2 / k) / s), x1 = Math.ceil((v.x + W / 2 / k) / s), y0 = Math.floor((v.y - H / 2 / k) / s), y1 = Math.ceil((v.y + H / 2 / k) / s);
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
        const mx = (i + h2(i, j, l * 3 + 1)) * s, my = (j + h2(i, j, l * 3 + 2)) * s, c = h2(i, j, l * 3 + 3), r = how(mx, my, c);
        if (!r) continue;
        const sx = (mx - v.x) * k + W / 2, sy = (my - v.y) * k + H / 2;
        cx.globalAlpha = a * alpha * (0.45 + c * 0.55);
        if (r > 1.1) { cx.beginPath(); cx.arc(sx, sy, r, 0, 7); cx.fill(); } else cx.fillRect(sx - r, sy - r, r * 2, r * 2);
      }
    }
    cx.globalAlpha = 1;
  }

  // ── Painting ──────────────────────────────────────────────────────────
  // P holds what every part needs: the canvas (x), the view (v), its size (W,
  // H), pixels to a unit (k), the style, its colors (c), the layers that are
  // on, the fonts, how far into the transit layout it is (m), and the scene.
  const X = (P, x) => (x - P.v.x) * P.k + P.W / 2, Y = (P, y) => (y - P.v.y) * P.k + P.H / 2;
  function trace(P, pts, close) {
    P.x.beginPath();
    pts.forEach((p, i) => { const a = X(P, p[0]), b = Y(P, p[1]); if (i) P.x.lineTo(a, b); else P.x.moveTo(a, b); });
    if (close) P.x.closePath();
  }
  function text(P, s, x, y, o) {
    const c = P.x;
    c.font = o.font; c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
    if ('letterSpacing' in c) c.letterSpacing = (o.space || 0) + 'px';
    if (o.halo) { c.strokeStyle = o.halo; c.lineWidth = o.haloW || 3; c.lineJoin = 'round'; c.strokeText(s, x, y); }
    c.fillStyle = o.color; c.fillText(s, x, y);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
  }
  // Letters along a ring, centered on an angle, upright to the reader.
  function textRing(P, s, r, a0, o) {
    const c = P.x, [cx, cy] = CORE;
    c.font = o.font;
    const ws = [...s].map(ch => c.measureText(ch).width + (o.space || 0)), tot = ws.reduce((a, b) => a + b, 0), R = r(a0) * P.k;
    if (tot > R * 2.4) return;
    const flip = Math.sin(a0) > 0.1 ? -1 : 1, half = tot / R / 2;
    // One steady radius for the whole name, so its letters sit on one curve.
    let q = 0;
    for (let i = 0; i < 9; i++) q += r(a0 + (i / 4 - 1) * half) / 9;
    let a = a0 - flip * half;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    [...s].forEach((ch, i) => {
      a += flip * ws[i] / R / 2;
      c.save();
      c.translate(X(P, cx + Math.cos(a) * q), Y(P, cy + Math.sin(a) * q));
      c.rotate(a + flip * Math.PI / 2);
      if (o.halo) { c.strokeStyle = o.halo; c.lineWidth = o.haloW || 3; c.lineJoin = 'round'; c.strokeText(ch, 0, 0); }
      c.fillStyle = o.color; c.fillText(ch, 0, 0);
      c.restore();
      a += flip * ws[i] / R / 2;
    });
  }
  // Clip to the settled side of the frontier (the rings stop at it).
  function clipSettled(P) {
    const f = geo().frontier;
    if (!f.length) return;
    trace(P, f.concat([[420, 420], [420, -220], [60, -220]]), true);
    P.x.clip();
  }
  function frontierLine(P, color, w, dash) {
    trace(P, geo().frontier);
    P.x.strokeStyle = color; P.x.lineWidth = w; P.x.setLineDash(dash || []); P.x.stroke(); P.x.setLineDash([]);
  }
  // On a phone, the whole galaxy at once has room for the worlds' names but
  // not the regions' too: under this many dots to a map unit they wait.
  const SMALL = 2.4;
  // The angle to write a region's name at: a set place that reads well with
  // the others, or, once zoomed in, the clearest stretch of it in the window.
  function nameAngle(P, i, r, len, name) {
    const set = [-1.75, -1.95, -1.3, -2.0, -1.2, -1.9, -1.45][i] || -1.6;
    if (P.v.z < 1.9) return set;
    let best = null, bs = -1e9;
    for (let a = -Math.PI; a < Math.PI; a += 0.06) {
      const q = r(a), half = len / 2 / (q * P.k);
      if (half > 1.1) continue;
      let s = 0;
      for (let j = -2; j <= 2; j++) {
        const t = a + half * j / 2, sx = X(P, CORE[0] + Math.cos(t) * q), sy = Y(P, CORE[1] + Math.sin(t) * q);
        if (sx < 30 || sx > P.W - 30 || sy < 30 || sy > P.H - 30) { s = null; break; }
        if (j % 2 === 0 && regionAt(CORE[0] + Math.cos(t) * q, CORE[1] + Math.sin(t) * q) !== name) { s = null; break; }
        for (const d of P.dots) { const dx = d[0] + 24 - sx, dy = d[1] - sy; if (Math.abs(dx) < 60 && Math.abs(dy) < 22) s -= 3; }
      }
      if (s === null) continue;
      s -= Math.hypot(X(P, CORE[0] + Math.cos(a) * q) - P.W / 2, Y(P, CORE[1] + Math.sin(a) * q) - P.H / 2) / P.W * 3;
      if (s > bs) { bs = s; best = a; }
    }
    return best;
  }
  function regionNames(P, color, halo, size) {
    if (P.k < SMALL) return;
    const G = geo(), n = G.rings.length;
    G.rings.forEach((g, i) => {
      const inner = i ? G.rings[i - 1] : null, mid = q => (inner ? (ringAt(inner, q) + ringAt(g, q)) / 2 : ringAt(g, q) * 0.62), a = nameAngle(P, i, mid, g.name.length * 15, g.name);
      if (a === null) return;
      const thick = (inner ? ringAt(g, a) - ringAt(inner, a) : ringAt(g, a)) * P.k;
      if (thick < size * 1.5) return;
      const fs = clamp(Math.min(size * (0.9 + P.v.z * 0.08), thick * 0.34), size * 0.85, 26);
      textRing(P, g.name.toUpperCase(), mid, a, { font: `600 ${fs}px ${P.f.name}`, color, halo, space: fs * 0.22 });
    });
    const last = G.rings[n - 1], out = q => (P.v.z < 1.9 ? ringAt(last, q) + Math.max(7, 12 / P.k + 3) : Math.max(ringAt(last, q) + 7, Math.min(98, Math.hypot(P.v.x - CORE[0], P.v.y - CORE[1])))), a = nameAngle(P, n, out, 150, 'Outer Rim'), fs = clamp(size * (0.95 + P.v.z * 0.08), size, 26);
    if (a !== null) textRing(P, 'OUTER RIM', out, a, { font: `600 ${fs}px ${P.f.name}`, color, halo, space: fs * 0.26 });
  }

  // Satellite: the painted galaxy, with the stars drawn over it.
  function backSat(P) {
    const { x, W, H, k, v } = P, g = galaxyPic();
    x.fillStyle = SPACE.paper; x.fillRect(0, 0, W, H);
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.drawImage(g, X(P, GAL0), Y(P, GAL0), GALW * k, GALW * k);
    // Close in, the galaxy's glow gives way to open space.
    const deep = step(4, 18, v.z) * 0.62;
    if (deep > 0) { x.fillStyle = `rgba(3,5,11,${deep.toFixed(3)})`; x.fillRect(0, 0, W, H); }
    // The picture's own edge, melted into the dark.
    const x0 = X(P, GAL0), y0 = Y(P, GAL0), x1 = x0 + GALW * k, y1 = y0 + GALW * k;
    const melt = (a, b, c, d, rx, ry, rw, rh) => { const gr = x.createLinearGradient(a, b, c, d); gr.addColorStop(0, SPACE.paper); gr.addColorStop(1, 'rgba(3,5,11,0)'); x.fillStyle = gr; x.fillRect(rx, ry, rw, rh); };
    const e = 24 * k;
    if (x0 > -e) melt(x0, 0, x0 + e, 0, x0 - 1, 0, e, H);
    if (x1 < W + e) melt(x1, 0, x1 - e, 0, x1 - e, 0, e + 1, H);
    if (y0 > -e) melt(0, y0, 0, y0 + e, 0, y0 - 1, W, e);
    if (y1 < H + e) melt(0, y1, 0, y1 - e, 0, y1 - e, W, e + 1);
    strew(P, 15, 2.6, '#dbe6ff', 0.95, (mx, my, c) => (c < 0.28 + armAt(mx, my) * 0.6 ? (c < 0.02 ? 1.5 : c < 0.1 ? 0.95 : 0.55) : 0));
    strew(P, 34, 1.6, '#ffe2bc', 0.9, (mx, my, c) => (c < 0.16 ? (c < 0.02 ? 1.7 : 0.8) : 0));
  }
  function linesSat(P) {
    const x = P.x;
    if (P.on.borders) {
      x.save(); clipSettled(P);
      geo().rings.forEach((g, i) => { if (i === 2 || i === 4) return; trace(P, g.pts, true); x.strokeStyle = rgba(SPACE.line, 0.5); x.lineWidth = 1; x.setLineDash([2, 4]); x.stroke(); });
      x.setLineDash([]); x.restore();
      frontierLine(P, rgba(SPACE.line, 0.45), 1, [1.5, 5]);
      geo().realms.forEach(r => { trace(P, r.pts, true); x.strokeStyle = rgba('#ff9c6a', 0.5); x.lineWidth = 1; x.setLineDash([4, 3]); x.stroke(); x.setLineDash([]); });
      regionNames(P, 'rgba(196,212,246,0.78)', 'rgba(3,5,11,0.55)', 10);
      realmNames(P, 'rgba(255,190,150,0.9)', 'rgba(3,5,11,0.7)');
      spot(P, 'Unknown Regions', 30, 100, 'rgba(160,178,216,0.75)', 'rgba(3,5,11,0.5)', 12);
    }
  }
  function realmNames(P, color, halo) {
    geo().realms.forEach(r => { const fs = clamp(8 + P.v.z * 1.1, 9, 20); if (P.k >= 3.9) text(P, r.name.toUpperCase(), X(P, r.at[0]), Y(P, r.at[1]), { font: `700 ${fs}px ${P.f.name}`, color, halo, space: fs * 0.16 }); });
  }
  // A quarter's name, in two lines.
  function spot(P, name, mx, my, color, halo, size) {
    if (P.k < SMALL) { if (name !== 'Unknown Regions') return; size *= 0.72; }
    const fs = clamp(size * (0.9 + P.v.z * 0.12), size, 30), words = name.toUpperCase().split(' '), lines = words.length > 2 ? [words.slice(0, 2).join(' '), words[2]] : words;
    lines.forEach((s, i) => text(P, s, X(P, mx), Y(P, my) + (i - (lines.length - 1) / 2) * fs * 1.25, { font: `700 ${fs}px ${P.f.name}`, color, halo, space: fs * 0.24 }));
  }

  // The star chart.
  function backChart(P) {
    const { x, W, H, c, k } = P, G = geo();
    x.fillStyle = c.paper; x.fillRect(0, 0, W, H);
    // The settled galaxy in washes of color, outermost first.
    x.save(); clipSettled(P);
    const [cx, cy] = [X(P, CORE[0]), Y(P, CORE[1])];
    x.fillStyle = c.outer; x.beginPath(); x.arc(cx, cy, 112 * k, 0, 7); x.fill();
    x.strokeStyle = rgba(c.ink, 0.7); x.lineWidth = 1.4; x.stroke();
    x.beginPath(); x.arc(cx, cy, 112 * k + 4, 0, 7); x.lineWidth = 0.6; x.stroke();
    for (let i = G.rings.length - 1; i >= 0; i--) { trace(P, G.rings[i].pts, true); x.fillStyle = c.bands[i]; x.fill(); }
    x.restore();
    G.realms.forEach(r => { trace(P, r.pts, true); x.fillStyle = rgba(c.realm, c.night ? 0.75 : 0.7); x.fill(); hatch(P, r.pts, c.ink, 0.16); });
    // The arms, stippled.
    strew(P, 4, 1.1, c.star, c.night ? 0.95 : 0.75, (mx, my, q) => { const a = armAt(mx, my); return a > 0.14 && q < a ? (q < 0.08 ? 1.35 : 0.85) : 0; });
    if (c.scan) { x.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = 0; y < H; y += 3) x.fillRect(0, y, W, 1); }
  }
  // Slanting strokes inside a shape.
  function hatch(P, pts, color, a) {
    const x = P.x;
    x.save(); trace(P, pts, true); x.clip();
    x.beginPath();
    let lo = [1e9, 1e9], hi = [-1e9, -1e9];
    pts.forEach(p => { lo = [Math.min(lo[0], X(P, p[0])), Math.min(lo[1], Y(P, p[1]))]; hi = [Math.max(hi[0], X(P, p[0])), Math.max(hi[1], Y(P, p[1]))]; });
    lo = [Math.max(lo[0], -20), Math.max(lo[1], -20)]; hi = [Math.min(hi[0], P.W + 20), Math.min(hi[1], P.H + 20)];
    const h = hi[1] - lo[1];
    if (h > 0) for (let q = Math.floor((lo[0] - h) / 7) * 7; q < hi[0]; q += 7) { x.moveTo(q, hi[1]); x.lineTo(q + h, lo[1]); }
    x.strokeStyle = rgba(color, a); x.lineWidth = 1; x.stroke();
    x.restore();
  }
  function linesChart(P) {
    const { x, c, k } = P, G = geo();
    ornaments(P);
    if (P.on.borders) {
      x.save(); clipSettled(P);
      // A border is a firm line with a fine one inside it, as on a printed map.
      G.rings.forEach(g => { trace(P, g.pts, true); x.strokeStyle = rgba(c.ink, 0.62); x.lineWidth = 1.3; x.stroke(); });
      // The lines between the great quarters.
      const from = G.rings[G.rings.length - 1];
      G.cuts.forEach(d => {
        const a = d * Math.PI / 180, r0 = ringAt(from, a);
        x.beginPath(); x.moveTo(X(P, CORE[0] + Math.cos(a) * r0), Y(P, CORE[1] + Math.sin(a) * r0)); x.lineTo(X(P, CORE[0] + Math.cos(a) * 112), Y(P, CORE[1] + Math.sin(a) * 112));
        x.strokeStyle = rgba(c.accent, 0.75); x.lineWidth = 1.5; x.setLineDash([9, 4, 2, 4]); x.stroke(); x.setLineDash([]);
      });
      x.restore();
      frontierLine(P, rgba(c.ink, 0.8), 1.8, [10, 5]);
      G.realms.forEach(r => { trace(P, r.pts, true); x.strokeStyle = rgba(c.ink, 0.85); x.lineWidth = 1.5; x.stroke(); x.strokeStyle = rgba(c.accent, 0.5); x.lineWidth = 4; x.globalAlpha = 0.5; x.stroke(); x.globalAlpha = 1; });
      regionNames(P, rgba(c.ink, 0.9), '', 10);
      realmNames(P, c.ink, c.halo);
      G.quarters.forEach(q => spot(P, q.name, q.at[0], q.at[1], rgba(c.accent, 0.95), rgba(c.halo, 0.7), q.name === 'Unknown Regions' ? 13 : 10.5));
    }
  }
  // The chart maker's drawings: a compass rose, a swimming purrgil where the
  // old charts would have put a sea monster, the Maw, and the Rishi Maze.
  const PURRGIL = [[-14, 2], [-12, -3], [-6, -6], [2, -6], [9, -3.6], [14, 0], [19, 3.2], [24, 1.5], [21, 5], [25, 8], [18, 6.6], [11, 5], [4, 6.4], [-5, 7], [-11, 5.6]];
  function ornaments(P) {
    const { x, c, k } = P, ink = rgba(c.ink, 0.7);
    const at = (mx, my, r, f) => { const sx = X(P, mx), sy = Y(P, my); if (sx < -r * k || sx > P.W + r * k || sy < -r * k || sy > P.H + r * k) return; x.save(); x.translate(sx, sy); x.scale(k, k); x.strokeStyle = ink; x.fillStyle = ink; x.lineCap = 'round'; x.lineJoin = 'round'; f(Math.max(1 / k, 0.12)); x.restore(); };
    at(26, 182, 20, w => {
      x.lineWidth = w; x.beginPath(); x.arc(0, 0, 12.5, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 11.3, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 5, 0, 7); x.stroke();
      x.beginPath(); for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, r = i % 6 ? 11.9 : 11; x.moveTo(Math.cos(a) * r, Math.sin(a) * r); x.lineTo(Math.cos(a) * 12.5, Math.sin(a) * 12.5); } x.stroke();
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2 - Math.PI / 2, r = i % 4 === 0 ? 15.5 : i % 2 === 0 ? 10.4 : 7, b = i % 4 === 0 ? 2.3 : i % 2 === 0 ? 1.6 : 1;
        [1, -1].forEach(s => { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a + s * 0.39) * b, Math.sin(a + s * 0.39) * b); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); x.closePath(); x.fillStyle = s > 0 ? ink : c.paper; x.fill(); x.lineWidth = w * 0.8; x.stroke(); });
      }
      x.fillStyle = c.accent; x.beginPath(); x.arc(0, 0, 1.3, 0, 7); x.fill();
      x.fillStyle = ink; x.font = `700 3.4px ${P.f.name}`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('N', 0, -18);
    });
    at(32, 44, 34, w => {
      x.rotate(-0.22); x.scale(0.92, 0.92);
      const body = smooth(PURRGIL, true, 6);
      x.beginPath(); body.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath();
      x.fillStyle = c.paper; x.fill(); x.lineWidth = w * 1.3; x.stroke();
      // Its underside, its eye, its fin and the long trailing arms.
      x.lineWidth = w * 0.8;
      for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(-11 + i * 2.2, 5.6 + Math.sin(i) * 0.3); x.quadraticCurveTo(-10 + i * 2.2, 3.4, -8 + i * 2.2, 2.4); x.stroke(); }
      for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(-8 + i * 1.9, -3.8 + Math.abs(i - 5) * 0.26, 0.22, 0, 7); x.fillStyle = ink; x.fill(); }
      x.beginPath(); x.arc(-10.2, 0.6, 0.75, 0, 7); x.stroke(); x.beginPath(); x.arc(-10.2, 0.6, 0.28, 0, 7); x.fill();
      x.beginPath(); x.moveTo(-2, 4); x.quadraticCurveTo(-1, 10, 5, 12.5); x.quadraticCurveTo(5, 8, 3.4, 5); x.fillStyle = c.paper; x.fill(); x.stroke();
      [[0, 3], [1.5, 4.4], [3, 5]].forEach(([d, e]) => { x.beginPath(); x.moveTo(-13.6 + d * 0.4, 2.6 + d * 0.7); x.bezierCurveTo(-19 - d, 2 + e, -17 - d * 2, 8 + e, -23 - d * 2, 7 + e * 1.4); x.stroke(); });
      [[-20, -9], [12, -11], [22, -7]].forEach(([a, b]) => { x.beginPath(); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2; x.moveTo(a, b); x.lineTo(a + Math.cos(t) * 1.5, b + Math.sin(t) * 1.5); } x.stroke(); });
    });
    at(205.2, 157, 8, w => { x.lineWidth = w; [0, Math.PI].forEach(o => { for (let q = 0; q < 2; q++) { x.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * 7, r = 0.5 * Math.exp(0.32 * t); x.lineTo(Math.cos(t + o + q * 0.35) * r, Math.sin(t + o + q * 0.35) * r * 0.7); } x.stroke(); } }); if (k > 5) { x.font = `600 1.5px ${P.f.name}`; x.textAlign = 'center'; x.fillText('Rishi Maze', 0, 6.4); } });
    at(198.6, 90.4, 4, w => { x.lineWidth = w; for (let q = 0; q < 5; q++) { x.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24 * 4.4, r = 0.5 + t * 0.4; x.lineTo(Math.cos(t + q * 1.257) * r, Math.sin(t + q * 1.257) * r); } x.stroke(); } x.beginPath(); x.arc(0, 0, 0.55, 0, 7); x.fill(); if (k > 9) { x.font = `600 0.9px ${P.f.name}`; x.textAlign = 'center'; x.fillText('The Maw', 0, 3.4); } });
  }

  // Hyperspace: flat, with the regions as the zones of a transit map.
  const oct = r => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4, q = r / Math.cos(Math.PI / 8); return [CORE[0] + Math.cos(a) * q, CORE[1] + Math.sin(a) * q]; });
  const ZONES = [['Deep Core', 12.5], ['Core Worlds', 22.5], ['Colonies', 31], ['Inner Rim', 42], ['Expansion Region', 53], ['Mid Rim', 72], ['Outer Rim', 112]];
  function backTransit(P) {
    const { x, W, H, c } = P;
    x.fillStyle = c.paper; x.fillRect(0, 0, W, H);
    if (!P.on.borders) return;
    for (let i = ZONES.length - 1; i >= 0; i--) {
      trace(P, oct(ZONES[i][1]), true);
      x.fillStyle = i % 2 ? '#12151d' : '#0d1016'; x.fill();
    }
    // Each zone is named along its upper left side, where the lines are few.
    ZONES.forEach(([n, r], i) => {
      const inner = i ? ZONES[i - 1][1] : 0, band = (r - inner) * P.k, fs = clamp(band * 0.42, 0, clamp(9 + P.v.z * 0.8, 9, 17));
      if (fs < 7.5) return;
      const q = (inner + Math.min(r - inner, 22) / 2) * Math.SQRT1_2;
      x.save(); x.translate(X(P, CORE[0] - q), Y(P, CORE[1] - q)); x.rotate(-Math.PI / 4);
      text(P, n.toUpperCase(), 0, 0, { font: `700 ${fs}px ${P.f.name}`, color: '#6a7590', space: fs * 0.2 });
      x.restore();
    });
    [['Unknown Regions', 30, 100], ['Hutt Space', 176, 106], ['Corporate Sector', 190, 22], ['Western Reaches', 74, 178], ['Trailing Sectors', 152, 190]].forEach(([n, a, b]) => spot(P, n, a, b, '#4c556a', '', 10));
  }

  // ── Trade routes ──────────────────────────────────────────────────────
  // A route as points on the map, for the layout as it stands now.
  const placeOf = (P, name) => { const w = P.byName.get(name.toLowerCase()); return w ? warp(w.x, w.y, P.m) : null; };
  const lanePts = (P, l) => { const st = l.stops.map(n => placeOf(P, n)).filter(Boolean); return P.m > 0.5 ? st : smooth(st, false, 7); };
  function drawLanes(P) {
    const x = P.x, lanes = sw('hyperlanes') || [], metro = P.style === 'transit', lit = P.scene.lit || '';
    P.lanes = [];
    const grow = Math.min(1.9, 1 + Math.log2(P.v.z) * 0.22);
    [false, true].forEach(major => lanes.forEach(l => {
      if (!!l.major !== major) return;
      if (!metro && !major && P.v.z < 1.3 && P.style === 'sat') return;
      const pts = lanePts(P, l), dim = lit && lit !== l.id, w = (metro ? (major ? 6.5 : 4) : major ? 2.2 : 1.1) * grow;
      P.lanes.push({ l, pts });
      x.lineJoin = 'round'; x.lineCap = 'round';
      trace(P, pts);
      if (metro) {
        x.globalAlpha = dim ? 0.16 : 1;
        x.strokeStyle = P.c.paper; x.lineWidth = w + 3; x.stroke();
        x.strokeStyle = l.color; x.lineWidth = w;
        if (l.risky) { x.lineCap = 'butt'; x.setLineDash([w * 2.4, w * 1.3]); }
        x.stroke();
      } else {
        x.globalAlpha = dim ? 0.2 : lit ? 1 : P.style === 'sat' ? 0.72 : 0.9;
        const col = lit === l.id ? l.color : P.c.lane;
        if (major && P.style === 'chart') { x.strokeStyle = col; x.lineWidth = w + 1.6; x.stroke(); x.strokeStyle = P.c.halo; x.lineWidth = Math.max(0.6, w - 0.8); x.stroke(); }
        else { x.strokeStyle = col; x.lineWidth = w; x.setLineDash(l.risky ? [5, 4] : major ? [] : [7, 3]); x.stroke(); }
      }
      x.setLineDash([]); x.globalAlpha = 1;
    }));
  }
  // A route's name, written along it where the window shows most of it.
  function laneNames(P, taken) {
    const x = P.x, metro = P.style === 'transit', lit = P.scene.lit || '';
    (P.lanes || []).forEach(({ l, pts }) => {
      if ((lit && lit !== l.id) || (!l.major && P.v.z < 2.2 && lit !== l.id)) return;
      const s = pts.map(p => [X(P, p[0]), Y(P, p[1])]), fs = clamp((l.major ? 10 : 9) * (1 + Math.log2(P.v.z) * 0.12), 9, 15);
      x.font = `700 ${fs}px ${P.f.name}`;
      const tw = x.measureText(l.name).width + l.name.length * 0.6 + 12;
      // Stretches of line near enough straight to write on.
      let best = null;
      for (let i = 0; i < s.length - 1; i++) {
        let j = i + 1, len = 0, a0 = Math.atan2(s[j][1] - s[i][1], s[j][0] - s[i][0]);
        for (; j < s.length; j++) {
          let d = Math.abs(Math.atan2(s[j][1] - s[j - 1][1], s[j][0] - s[j - 1][0]) - a0); if (d > Math.PI) d = Math.PI * 2 - d;
          if (d > 0.2) break;
          len = Math.hypot(s[j][0] - s[i][0], s[j][1] - s[i][1]);
          if (len >= tw * 1.02) { j++; break; }
        }
        const e = s[Math.min(j, s.length) - 1], mx = (s[i][0] + e[0]) / 2, my = (s[i][1] + e[1]) / 2;
        if (len < tw * 0.9 || mx < tw / 2 || mx > P.W - tw / 2 || my < 30 || my > P.H - 30) continue;
        const score = -Math.hypot(mx - P.W / 2, my - P.H / 2) * 0.4 + Math.min(len, tw * 2) * 0.2;
        let a = Math.atan2(e[1] - s[i][1], e[0] - s[i][0]);
        if (a > Math.PI / 2 + 0.01) a -= Math.PI; else if (a < -Math.PI / 2 - 0.01) a += Math.PI;
        // Boxes along it, so that it does not run through another name.
        const n = Math.ceil(tw / 14), off = metro ? -(fs * 0.5 + 7) : -(fs * 0.5 + 4), boxes = [];
        for (let q = 0; q < n; q++) { const t = (q + 0.5) / n - 0.5, bx = mx + Math.cos(a) * t * tw - Math.sin(a) * off, by = my + Math.sin(a) * t * tw + Math.cos(a) * off; boxes.push([bx - 7, by - 6, bx + 7, by + 6]); }
        if (boxes.some(b => taken.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]))) continue;
        if (!best || score > best.score) best = { score, mx, my, a, off, boxes };
      }
      if (!best) return;
      taken.push(...best.boxes);
      x.save(); x.translate(best.mx, best.my); x.rotate(best.a);
      text(P, l.name, 0, best.off, { font: `700 ${fs}px ${P.f.name}`, color: metro ? l.color : P.style === 'chart' ? P.c.lane : '#e0ccff', halo: P.c.halo, haloW: 3.4, space: 0.6 });
      x.restore();
    });
  }

  // ── The grid ──────────────────────────────────────────────────────────
  function drawGrid(P) {
    const { x, c, W, H, k } = P, chart = P.style === 'chart', col = chart ? rgba(c.ink, c.night ? 0.2 : 0.24) : 'rgba(143,176,236,0.2)';
    const x0 = X(P, 0), x1 = X(P, SIZE), y0 = Y(P, 0), y1 = Y(P, SIZE);
    x.beginPath();
    for (let i = 0; i <= 21; i++) { const a = Math.round(X(P, i * 10)) + 0.5, b = Math.round(Y(P, i * 10)) + 0.5; if (a >= 0 && a <= W) { x.moveTo(a, Math.max(0, y0)); x.lineTo(a, Math.min(H, y1)); } if (b >= 0 && b <= H) { x.moveTo(Math.max(0, x0), b); x.lineTo(Math.min(W, x1), b); } }
    x.strokeStyle = col; x.lineWidth = 1; x.stroke();
    // Close in, each square is ticked off in tenths.
    if (k * 10 > 130) {
      x.beginPath();
      for (let i = Math.max(0, Math.floor(P.v.x - W / 2 / k)); i <= Math.min(SIZE, P.v.x + W / 2 / k); i++) for (let j = 0; j <= 21; j++) { const b = Y(P, j * 10); if (b < 0 || b > H || i % 10 === 0) continue; const a = X(P, i); x.moveTo(a, b - 3); x.lineTo(a, b + 3); }
      for (let i = Math.max(0, Math.floor(P.v.y - H / 2 / k)); i <= Math.min(SIZE, P.v.y + H / 2 / k); i++) for (let j = 0; j <= 21; j++) { const a = X(P, j * 10); if (a < 0 || a > W || i % 10 === 0) continue; const b = Y(P, i); x.moveTo(a - 3, b); x.lineTo(a + 3, b); }
      x.stroke();
    }
  }
  // The letters and numbers stay at the window's edge as the map moves.
  function drawRulers(P) {
    const { W, H, k } = P, chart = P.style === 'chart', c = chart ? P.c.ink : '#b9cbef', halo = chart ? P.c.halo : SPACE.paper, fs = 10.5;
    const x0 = X(P, 0), y0 = Y(P, 0), every = k * 10 < 17 ? 2 : 1, top = Math.max(8, y0 - 8), left = Math.max(9, x0 - 10);
    for (let i = 0; i < 21; i += every) {
      const a = X(P, i * 10 + 5), b = Y(P, i * 10 + 5);
      if (a > left + 12 && a < W - 8) text(P, COLS[i], a, top, { font: `700 ${fs}px ${P.f.label}`, color: rgba(c, 0.95), halo: rgba(halo, 0.8) });
      if (b > top + 10 && b < H - 8) text(P, String(i + 1), left, b, { font: `700 ${fs}px ${P.f.label}`, color: rgba(c, 0.95), halo: rgba(halo, 0.8) });
    }
  }

  // ── Worlds, pins and names ────────────────────────────────────────────
  const paths = new Map();
  const glyph = d => { if (!paths.has(d)) paths.set(d, new Path2D(d)); return paths.get(d); };
  const widths = new Map();
  function measure(P, s, font) { const k = font + s; if (!widths.has(k)) { P.x.font = font; if (widths.size > 4000) widths.clear(); widths.set(k, P.x.measureText(s).width); } return widths.get(k); }
  function worldDot(P, w, sx, sy, r, globe) {
    const x = P.x, S = P.scene, key = w.name.toLowerCase(), chart = P.style === 'chart', metro = P.style === 'transit';
    const been = S.visited && S.visited.has(key), col = been || w.custom ? P.accent : chart ? P.c.ink : w.tier === 1 ? '#f2f6ff' : '#b4c8f4';
    if (globe) {
      const pic = PlanetArt.thumb(w, P.later);
      if (pic) {
        const lk = PlanetArt.look(w), s = r * 2 / (lk.shape ? 0.8 : lk.ring ? 0.56 : 0.84);
        if (!P.c.night) { x.fillStyle = P.c.ink; x.beginPath(); x.arc(sx, sy, r + 1.5, 0, 7); x.fill(); }
        x.drawImage(pic, sx - s / 2, sy - s / 2, s, s);
        if (been) { x.strokeStyle = P.accent; x.lineWidth = 2; x.beginPath(); x.arc(sx, sy, r + 4, 0, 7); x.stroke(); }
        return;
      }
    }
    const on = metro && P.stops.get(w.name);
    if (on) {
      // A stop: a white dot, or a bigger ring where lines meet.
      const meet = on > 1, q = meet ? r * 1.75 + 1 : r * 0.9 + 1.2;
      x.beginPath(); x.arc(sx, sy, q, 0, 7); x.fillStyle = been ? P.accent : '#fff'; x.fill();
      x.lineWidth = meet ? 2.4 : 1.6; x.strokeStyle = P.c.paper; x.stroke();
      if (meet) { x.beginPath(); x.arc(sx, sy, q * 0.45, 0, 7); x.fillStyle = P.c.paper; x.fill(); }
      return;
    }
    if (w.kind === 'station' || w.type === 'station') { x.save(); x.translate(sx, sy); x.rotate(Math.PI / 4); x.fillStyle = col; x.fillRect(-r * 0.82, -r * 0.82, r * 1.64, r * 1.64); x.lineWidth = 1; x.strokeStyle = P.c.halo; x.strokeRect(-r * 0.82, -r * 0.82, r * 1.64, r * 1.64); x.restore(); return; }
    if (chart) {
      // On paper a world is a ringed dot; the great ones are stars.
      x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fillStyle = been || w.custom ? P.accent : P.c.halo; x.fill(); x.lineWidth = 1.3; x.strokeStyle = P.c.ink; x.stroke();
      if (w.tier === 1 || been) { x.beginPath(); x.arc(sx, sy, r * 0.42, 0, 7); x.fillStyle = P.c.ink; x.fill(); }
      return;
    }
    if (!metro && (w.tier === 1 || been)) { const g = x.createRadialGradient(sx, sy, 0, sx, sy, r * 3.4); g.addColorStop(0, rgba(col.length === 7 ? col : '#ffffff', 0.55)); g.addColorStop(1, rgba(col.length === 7 ? col : '#ffffff', 0)); x.fillStyle = g; x.fillRect(sx - r * 3.4, sy - r * 3.4, r * 6.8, r * 6.8); }
    x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fillStyle = col; x.fill();
    x.lineWidth = 1; x.strokeStyle = P.c.halo; x.stroke();
  }
  // A pin: a badge with its kind's mark in it, standing on its spot.
  function drawPin(P, sx, sy, o) {
    const x = P.x, r = o.r, hy = sy - r - 5;
    x.globalAlpha = o.faint ? 0.6 : 1;
    x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx - r * 0.5, hy + r * 0.82); x.lineTo(sx + r * 0.5, hy + r * 0.82); x.closePath(); x.fillStyle = o.color; x.fill();
    x.beginPath();
    if (o.square) { const q = r * 0.95; x.moveTo(sx, hy - r * 1.18); x.lineTo(sx + q, hy - r * 0.45); x.lineTo(sx + q, hy + r * 0.5); x.lineTo(sx, hy + r * 1.15); x.lineTo(sx - q, hy + r * 0.5); x.lineTo(sx - q, hy - r * 0.45); x.closePath(); }
    else x.arc(sx, hy, r, 0, 7);
    x.fillStyle = o.full ? o.color : '#0a0e15'; x.fill();
    x.lineWidth = 2; x.strokeStyle = o.full ? '#0a0e15' : o.color; if (o.faint) x.setLineDash([3, 2.5]); x.stroke(); x.setLineDash([]);
    x.save(); x.translate(sx, hy); x.scale(r / 4.6, r / 4.6); x.strokeStyle = o.full ? '#0a0e15' : o.color; x.lineWidth = 1; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(glyph(o.d)); x.restore();
    if (o.sel) { x.beginPath(); x.arc(sx, hy, r + 5, 0, 7); x.lineWidth = 2; x.strokeStyle = '#fff'; x.stroke(); }
    x.globalAlpha = 1;
    return hy;
  }

  // The whole map, once. Returns what can be tapped.
  function paint(P) {
    const { x, W, H, v, scene: S } = P, z = v.z, g = Math.log2(z);
    P.k = perUnit(z, W, H);
    P.dots = P.places.filter(w => worldShow(w, z, P.style, 0) > 0.4).map(w => { const [a, b] = warp(w.x, w.y, P.m); return [X(P, a), Y(P, b)]; }).filter(d => d[0] > -60 && d[0] < W + 20 && d[1] > -20 && d[1] < H + 20);
    x.save();
    ({ sat: backSat, chart: backChart, transit: backTransit })[P.style](P);
    if (P.on.grid && P.style !== 'transit') drawGrid(P);
    if (P.style === 'sat') linesSat(P); else if (P.style === 'chart') linesChart(P);
    if (P.on.lanes) drawLanes(P); else P.lanes = [];
    // Where the journal has been, jump by jump.
    const spotOf = n => { const w = P.byName.get(String(n || '').toLowerCase()); return w ? warp(w.x, w.y, P.m) : null; };
    if (P.on.trail && (S.trail || []).length > 1) {
      const pts = S.trail.map(spotOf).filter(Boolean);
      trace(P, pts); x.lineJoin = 'round'; x.lineCap = 'round';
      x.strokeStyle = P.c.halo; x.lineWidth = 5; x.globalAlpha = 0.5; x.stroke(); x.globalAlpha = 1;
      x.strokeStyle = P.accent; x.lineWidth = 2.6; x.setLineDash([0.1, 7]); x.stroke(); x.setLineDash([]);
    }
    const A = S.plan && spotOf(S.plan.from), B = S.plan && spotOf(S.plan.to);
    if (S.pick) { const a = X(P, S.pick.col * 10), b = Y(P, S.pick.row * 10), q = 10 * P.k; if (P.style === 'transit') { const [cx, cy] = warp(S.pick.col * 10 + 5, S.pick.row * 10 + 5, P.m); x.strokeStyle = P.accent; x.lineWidth = 2; x.strokeRect(X(P, cx) - q / 2, Y(P, cy) - q / 2, q, q); } else { x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(a, b, q, q); x.strokeStyle = P.accent; x.lineWidth = 2; x.strokeRect(a, b, q, q); } }

    // Worlds, the least important underneath.
    const hits = [], names = [], taken = [], sel = S.sel || {}, grow = 1 + g * 0.26, globes = step(5.2, 7.5, z), here = String(S.here || '').toLowerCase();
    const order = P.places.map(w => {
      const key = w.name.toLowerCase(), been = !!(S.visited && S.visited.has(key)), picked = String(sel.world || '').toLowerCase() === key || P.hover === 'world:' + w.name, end = S.plan && (key === String(S.plan.from || '').toLowerCase() || key === String(S.plan.to || '').toLowerCase());
      return { w, key, been, picked, end, pri: (picked ? 100 : 0) + (key === here ? 80 : 0) + (end ? 70 : 0) + (been ? 30 : 0) + (w.custom ? 28 : 0) + (4 - (w.tier || 2)) * 6 + (P.style === 'transit' ? (P.stops.get(w.name) || 0) * 2 : 0) };
    }).sort((a, b) => a.pri - b.pri);
    const fsz = clamp(10.5 + g * 1.25, 10.5, 16);
    order.forEach(o => {
      const { w } = o, stop = P.stops.get(w.name), show = o.picked || o.end || o.been ? 1 : worldShow(w, z, P.style, stop);
      if (show < 0.03) return;
      const [mx, my] = warp(w.x, w.y, P.m), sx = X(P, mx), sy = Y(P, my);
      if (sx < -60 || sx > W + 60 || sy < -60 || sy > H + 60) return;
      let r = (w.tier === 1 || w.custom ? 3 : w.tier === 2 || w.uncharted ? 2.5 : 1.9) * grow * (o.been ? 1.15 : 1);
      const globe = globes > 0;
      if (globe) r = lerp(r, (w.tier === 1 || w.custom ? 18 : w.tier === 2 || w.uncharted ? 15 : 12) * (0.6 + step(6, MAX_ZOOM, z) * 1.3), globes);
      x.globalAlpha = show * (P.style === 'transit' && S.lit && !(P.litStops && P.litStops.has(w.name)) && !o.picked ? 0.25 : 1);
      worldDot(P, w, sx, sy, r, globe);
      x.globalAlpha = 1;
      if (o.picked || o.end) { x.beginPath(); x.arc(sx, sy, r + 5, 0, 7); x.lineWidth = 2; x.strokeStyle = o.end && !o.picked ? P.accent : P.style === 'chart' ? P.c.accent : '#fff'; x.stroke(); }
      hits.push({ type: 'world', id: w.name, x: sx, y: sy, r, up: w.tier === 1 ? 2 : 0 });
      taken.push(o.dot = [sx - r, sy - r, sx + r, sy + r]);
      if (P.on.names || o.picked || o.end || o.key === here) if (o.picked || o.end || o.been || nameShow(w, z, P.style, stop)) {
        const big = w.tier === 1 || o.been, font = `${big || o.picked ? 700 : 600} ${fsz * (w.tier === 1 ? 1.08 : w.tier === 3 ? 0.92 : 1)}px ${P.f.label}`, tw = measure(P, w.name, font) + 2, th = fsz * 1.2, gap = r + (o.picked || o.end ? 8 : 4);
        names.push({ o, font, w: tw, h: th, own: o.dot, pri: o.pri, at: [[sx + gap, sy - th / 2], [sx - gap - tw, sy - th / 2], [sx - tw / 2, sy + gap], [sx - tw / 2, sy - gap - th], [sx + gap * 0.8, sy + gap * 0.5], [sx - gap * 0.8 - tw, sy + gap * 0.5]] });
      }
    });
    // Pins stand over the worlds.
    const pins = [];
    if (P.on.logs) (S.logs || []).forEach(l => pins.push({ type: 'log', it: l }));
    if (P.on.points) (S.points || []).forEach(p => pins.push({ type: 'point', it: p }));
    if (S.draft && Number.isFinite(S.draft.x)) pins.push({ type: 'draft', it: S.draft });
    const pr = clamp(7.5 + g * 1.3, 7.5, 13);
    pins.forEach(p => {
      const it = p.it, at = it.world && spotOf(it.world), [mx, my] = at || warp(it.x, it.y, P.m), sx = X(P, mx), sy = Y(P, my);
      if (sx < -40 || sx > W + 40 || sy < -10 || sy > H + 60) return;
      const on = p.type === 'draft' || sel[p.type] === it.id || P.hover === p.type + ':' + it.id, r = p.type === 'log' ? pr * 0.9 : pr * 1.08;
      const hy = drawPin(P, sx, sy, { r, color: it.color, d: it.d, full: p.type !== 'log', square: p.type !== 'log' && !it.log, sel: on, faint: it.hidden });
      if (p.type !== 'draft') hits.push({ type: p.type, id: it.id, x: sx, y: hy, r: r + 2, up: 3 });
      taken.push([sx - r - 2, hy - r - 2, sx + r + 2, sy]);
      if (it.title && (on || (P.on.names && z >= (p.type === 'point' ? 1 : 2.4)))) {
        const font = `700 ${fsz}px ${P.f.label}`, tw = measure(P, it.title, font) + 2, th = fsz * 1.2;
        names.push({ pin: it, font, w: tw, h: th, pri: on ? 95 : p.type === 'point' ? 60 : 24, at: [[sx + r + 5, hy - th / 2], [sx - r - 5 - tw, hy - th / 2], [sx - tw / 2, hy - r - 5 - th]] });
      }
    });
    // "You are here" has its own label above the world.
    if (here) {
      const p = spotOf(here);
      if (p) { const sx = X(P, p[0]), sy = Y(P, p[1]); P.here = [sx, sy]; const hr = hits.find(q => q.type === 'world' && q.id.toLowerCase() === here), r = (hr ? hr.r : 4) + 5; P.hereR = r; names.push({ you: true, pri: 90, font: `800 ${fsz * 0.86}px ${P.f.label}`, w: measure(P, 'YOU ARE HERE', `800 ${fsz * 0.86}px ${P.f.label}`) + 12, h: fsz * 1.5, must: true, at: [0].map(() => { const tw = measure(P, 'YOU ARE HERE', `800 ${fsz * 0.86}px ${P.f.label}`) + 12; return [clamp(sx - tw / 2, 2, W - tw - 2), sy - r - 9 - fsz * 1.5]; }), sx, sy, r }); }
    } else P.here = null;
    names.sort((a, b) => b.pri - a.pri);
    if (P.on.grid && P.style !== 'transit') taken.push([0, 0, W, 16], [0, 0, 19, H]);
    const soft = [];
    P.lanes.forEach(({ pts }) => pts.forEach((p, i) => {
      if (!i) return;
      const a = X(P, pts[i - 1][0]), b = Y(P, pts[i - 1][1]), c = X(P, p[0]), d = Y(P, p[1]), n = Math.min(60, Math.ceil(Math.hypot(c - a, d - b) / 9));
      for (let q = 0; q <= n; q++) { const u = lerp(a, c, q / n), w = lerp(b, d, q / n); if (u > -9 && u < W + 9 && w > -9 && w < H + 9) soft.push([u - 2, w - 2, u + 2, w + 2]); }
    }));
    fitNames(names, taken, W, H, soft);
    if (P.on.lanes && P.on.names) { const t2 = taken.concat(names.filter(n => n.box).map(n => n.box)); laneNames(P, t2); }
    const inkOf = n => (n.pin ? (P.c.night ? n.pin.color : mix(n.pin.color, '#000000', 0.45)) : n.o.been || n.o.w.custom ? (P.c.night ? P.accent : mix(P.accent, '#000000', 0.25)) : n.o.w.tier === 1 || n.o.picked ? P.c.ink : P.style === 'transit' ? '#cfd6e4' : P.style === 'chart' ? rgba(P.c.ink, 0.86) : '#c3d1ee');
    names.slice().reverse().forEach(n => {
      if (!n.box) return;
      if (n.you) {
        const [a, b, c, d] = n.box;
        x.fillStyle = P.accent; x.beginPath(); x.rect(a, b, c - a, d - b); x.fill();
        x.beginPath(); x.moveTo(n.sx - 5, d - 0.5); x.lineTo(n.sx + 5, d - 0.5); x.lineTo(n.sx, d + 6); x.closePath(); x.fill();
        text(P, 'YOU ARE HERE', (a + c) / 2, (b + d) / 2 + 0.5, { font: n.font, color: P.onAccent, space: 0.4 });
        return;
      }
      text(P, n.pin ? n.pin.title : n.o.w.name, n.box[0] + 1, (n.box[1] + n.box[3]) / 2, { font: n.font, align: 'left', color: inkOf(n), halo: P.c.halo, haloW: 3.4 });
    });
    if (A && B) P.course = [[X(P, A[0]), Y(P, A[1])], [X(P, B[0]), Y(P, B[1])]]; else P.course = null;
    if (P.on.grid && P.style !== 'transit') drawRulers(P);
    x.restore();
    P.hits = hits;
    return P;
  }
  // What moves by itself. True while there is anything to keep moving.
  function paintFx(P, x, t, calm) {
    x.clearRect(0, 0, P.W, P.H);
    let busy = false;
    const ring = (a, b, r, al, w, c) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.globalAlpha = al; x.lineWidth = w; x.strokeStyle = c; x.stroke(); x.globalAlpha = 1; };
    if (P.course) {
      const [a, b] = P.course;
      x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineCap = 'round';
      x.strokeStyle = P.c.halo; x.lineWidth = 6; x.globalAlpha = 0.6; x.stroke(); x.globalAlpha = 1;
      x.strokeStyle = P.accent; x.lineWidth = 2.4; x.setLineDash([9, 7]); x.lineDashOffset = calm ? 0 : -(t / 40) % 16; x.stroke(); x.setLineDash([]);
      busy = true;
    }
    if (P.here) { const q = calm ? 0.4 : (t % 2000) / 2000; ring(P.here[0], P.here[1], P.hereR - 2 + q * 11, (1 - q) * 0.9, 2, P.accent); busy = true; }
    (P.scene.pings || []).forEach(p => {
      const at = p.world && P.byName.get(String(p.world).toLowerCase()), [mx, my] = at ? warp(at.x, at.y, P.m) : warp(p.x, p.y, P.m), sx = X(P, mx), sy = Y(P, my), c = p.color || '#ff4d5e';
      // A ping out of sight is shown as an arrow at the window's edge.
      const ax = clamp(sx, 22, P.W - 22), ay = clamp(sy, 22, P.H - 22);
      if (ax !== sx || ay !== sy) {
        const an = Math.atan2(sy - ay, sx - ax), b = calm ? 0 : Math.sin(t / 200) * 3;
        x.save(); x.translate(ax + Math.cos(an) * b, ay + Math.sin(an) * b); x.rotate(an); x.beginPath(); x.moveTo(13, 0); x.lineTo(-7, -10); x.lineTo(-3, 0); x.lineTo(-7, 10); x.closePath(); x.fillStyle = c; x.fill(); x.lineWidth = 2; x.strokeStyle = P.c.halo; x.stroke(); x.restore();
      } else {
        for (let i = 0; i < 3; i++) { const q = calm ? 0.3 + i * 0.25 : ((t / 1800 + i / 3) % 1); ring(sx, sy, 5 + q * 42, (1 - q) * 0.95, 3 - q * 1.6, c); }
        x.beginPath(); x.arc(sx, sy, 5, 0, 7); x.fillStyle = c; x.fill(); x.lineWidth = 2; x.strokeStyle = '#fff'; x.stroke();
        if (p.label) { const f = `800 12.5px ${P.f.label}`; x.font = f; const tw = x.measureText(p.label).width + 14, lx = clamp(sx - tw / 2, 3, P.W - tw - 3), ly = sy + 16 + 22 > P.H ? sy - 40 : sy + 15; x.fillStyle = c; x.fillRect(lx, ly, tw, 21); x.fillStyle = '#12060a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(p.label, lx + tw / 2, ly + 11); }
      }
      busy = true;
    });
    if (P.cross) { const a = P.W / 2, b = P.H / 2; [[4, P.c.halo], [1.8, P.accent]].forEach(([w, c]) => { x.beginPath(); x.moveTo(a - 16, b); x.lineTo(a - 5, b); x.moveTo(a + 5, b); x.lineTo(a + 16, b); x.moveTo(a, b - 16); x.lineTo(a, b - 5); x.moveTo(a, b + 5); x.lineTo(a, b + 16); x.lineWidth = w; x.strokeStyle = c; x.stroke(); }); }
    return busy && !calm;
  }

  // ── Keeping the choices ───────────────────────────────────────────────
  const STYLE_KEY = 'sw_map_style', LAYER_KEY = 'sw_map_layers';
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const keep = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const styleNow = () => { const s = read(STYLE_KEY); return STYLES.some(x => x[0] === s) ? s : 'sat'; };
  function layersFor(style) {
    let saved = {};
    try { saved = JSON.parse(read(LAYER_KEY)) || {}; } catch (e) {}
    const mine = saved[style] && typeof saved[style] === 'object' ? saved[style] : {}, on = {};
    LAYERS.forEach(([k]) => { on[k] = typeof mine[k] === 'boolean' ? mine[k] : LAYERS_ON[style].includes(k); });
    return on;
  }
  function setLayer(style, key, on) {
    let saved = {};
    try { saved = JSON.parse(read(LAYER_KEY)) || {}; } catch (e) {}
    saved[style] = Object.assign({}, saved[style], { [key]: !!on });
    keep(LAYER_KEY, JSON.stringify(saved));
  }

  const mounts = new Map();
  // Puts a map that fills the screen back on its page; true if one did. With
  // left, only one whose page has gone.
  function shut(left) {
    let was = false;
    mounts.forEach(m => { if (m.full && !(left && m.home && m.home.isConnected)) { m.setFull(false); was = true; } });
    return was;
  }

  // ── The map on a page ─────────────────────────────────────────────────
  // mount(key, opts) makes a map with its controls, or gives back the one
  // made before, so a page that is drawn again keeps its view. put(slot)
  // places it. opts (all but `scene` optional):
  //   scene()            what is on the map now
  //   tap(hit, at)       something was tapped: hit is {type: 'world' | 'log' |
  //                      'point' | 'lane', id} or null, at is {x, y} on the map
  //   side()             the HTML beside the map (under it on a phone)
  //   tools()            the HTML of the page's own buttons over the map
  //   banner()           what a tap does now, when it is not just looking
  //   shut()             a route was picked: close what is being read
  //   layers             the page's own layer switches, {key: label}: of
  //                      trail, logs and points, only these are offered
  //   sound(name)        play a sound
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ICON = {
    find: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5zM3.5 12.5L12 17l8.5-4.5M3.5 16.5L12 21l8.5-4.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    whole: '<circle cx="12" cy="12" r="2.4"/><path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5M12 20.5A8.5 8.5 0 0 1 3.5 12M17 12a5 5 0 0 1-5 5M7 12a5 5 0 0 1 5-5"/>',
    here: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 2.5V6M12 18v3.5M2.5 12H6M18 12h3.5"/>',
    full: '<path d="M9 3.5H3.5V9M15 3.5h5.5V9M9 20.5H3.5V15M15 20.5h5.5V15"/>',
    small: '<path d="M3.5 9H9V3.5M20.5 9H15V3.5M3.5 15H9v5.5M20.5 15H15v5.5"/>',
    sat: '<circle cx="12" cy="12" r="3"/><path d="M12 9c5-2 9 1 8 5M12 15c-5 2-9-1-8-5"/>',
    chart: '<path d="M4 5.5l5-2 6 2 5-2v15l-5 2-6-2-5 2zM9 3.5v15M15 5.5v15"/>',
    transit: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 17l3.5-3.5v-4L16.2 7.5"/>',
  };
  const icon = k => `<svg class="smap-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON[k]}</svg>`;
  const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const styleName = s => (STYLES.find(x => x[0] === s) || STYLES[0])[1];
  const MINE = ['trail', 'logs', 'points'];
  let lastWheel = 0;   // when the page itself was last scrolled by the wheel

  // What a search finds, best first: worlds, pins and routes.
  function search(q, scene) {
    const s = String(q || '').trim().toLowerCase();
    if (!s) return [];
    const out = [], rank = n => { const t = n.toLowerCase(); return t === s ? 0 : t.startsWith(s) ? 1 : t.includes(' ' + s) ? 2 : t.includes(s) ? 3 : -1; };
    const add = (type, id, name, sub, base) => { const r = rank(name); if (r >= 0) out.push({ type, id, name, sub, r: r + base }); };
    (scene.places || []).forEach(w => add('world', w.name, w.name, w.uncharted ? 'Uncharted' : [w.grid, w.region].filter(Boolean).join(', '), (w.tier || 2) * 0.1));
    (scene.points || []).forEach(p => p.title && add('point', p.id, p.title, 'Point of interest, ' + gridOf(p.x, p.y), 0.5));
    (scene.logs || []).forEach(l => l.title && add('log', l.id, l.title, 'Star log, ' + gridOf(l.x, l.y), 0.6));
    (sw('hyperlanes') || []).forEach(l => add('lane', l.id, l.name, 'Trade route', 0.7));
    return out.sort((a, b) => a.r - b.r || a.name.localeCompare(b.name)).slice(0, 8);
  }

  let _stops = null;
  function stopCounts() {
    if (_stops) return _stops;
    _stops = new Map();
    (sw('hyperlanes') || []).forEach(l => new Set(l.stops).forEach(s => _stops.set(s, (_stops.get(s) || 0) + 1)));
    return _stops;
  }
  const laneOf = id => (sw('hyperlanes') || []).find(l => l.id === id) || null;

  // The route key for the Hyperspace view, and one route's own card.
  function keyHtml(lit) {
    const lanes = sw('hyperlanes') || [], l = lit && laneOf(lit);
    const chip = x => `<span class="smap-line${x.risky ? ' risky' : ''}${x.major ? ' major' : ''}" style="--line:${x.color}" aria-hidden="true"></span>`;
    if (l) {
      return `<div class="smap-card smap-lane">
        <div class="smap-card-h">${chip(l)}<b>${esc(l.name)}</b><button type="button" class="contact-del" data-smap-lane="" aria-label="Show every route">&times;</button></div>
        <p>${l.major ? 'One of the great trade routes.' : 'A lesser route.'}${l.risky ? ' It is poorly charted, and a risk to fly.' : ''} ${l.stops.length} stops, end to end:</p>
        <ol class="smap-stops" style="--line:${l.color}">${l.stops.map(s => `<li><button type="button" data-smap-go="${esc(s)}">${esc(s)}</button></li>`).join('')}</ol>
      </div>`;
    }
    const row = x => `<li><button type="button" data-smap-lane="${esc(x.id)}">${chip(x)}<span>${esc(x.name)}</span></button></li>`;
    return `<details class="smap-card smap-key" open><summary><b>Route key</b></summary>
      <p>Tap a route, here or on the map, to follow it from end to end.</p>
      <ul>${lanes.filter(x => x.major).map(row).join('')}</ul>
      <ul class="lesser">${lanes.filter(x => !x.major).map(row).join('')}</ul>
      <div class="smap-key-n"><span class="smap-line risky" style="--line:currentColor"></span>Broken line: poorly charted</div></details>`;
  }

  function mount(key, opts) {
    if (mounts.has(key)) { const m = mounts.get(key); if (opts) m.opts = opts; return m; }
    const root = document.createElement('div');
    root.className = 'smap'; root.dataset.smap = key;
    const ctl = (act, ic, label) => `<button type="button" data-smap-do="${act}" aria-label="${label}" title="${label}">${icon(ic)}</button>`;
    root.innerHTML = `
      <div class="smap-bar">
        <div class="smap-find">${icon('find')}<input type="text" class="smap-q" placeholder="Find a world" aria-label="Find a world, a route or a pin" role="combobox" aria-expanded="false" aria-controls="smap-hits-${key}" aria-autocomplete="list" autocomplete="off" spellcheck="false" enterkeyhint="search">
          <div class="smap-hits" id="smap-hits-${key}" role="listbox" hidden></div></div>
        <div class="smap-styles" role="radiogroup" aria-label="Map style">${STYLES.map(([k, n]) => `<button type="button" role="radio" class="equip-tab" data-smap-style="${k}">${icon(k)}<span>${n}</span></button>`).join('')}</div>
        <button type="button" class="btn btn-secondary btn-sm smap-lay-btn" data-smap-do="layers" aria-expanded="false">${icon('layers')}<span>Layers</span></button>
      </div>
      <div class="smap-layers" role="group" aria-label="What the map shows" hidden></div>
      <div class="smap-tools"></div>
      <div class="smap-main">
        <div class="smap-stage" tabindex="0" role="application" aria-label="Galaxy map">
          <canvas class="smap-base"></canvas><canvas class="smap-fade"></canvas><canvas class="smap-fx"></canvas>
          <div class="smap-banner" role="status" hidden></div>
          <div class="smap-ctl">${ctl('in', 'plus', 'Zoom in')}${ctl('out', 'minus', 'Zoom out')}${ctl('whole', 'whole', 'Show the whole galaxy')}${ctl('here', 'here', 'Go to where you are')}${ctl('full', 'full', 'Fill the screen')}</div>
          <div class="smap-read" aria-hidden="true"></div>
        </div>
        <div class="smap-side"></div>
      </div>`;
    const el = s => root.querySelector(s);
    const stage = el('.smap-stage'), base = el('.smap-base'), fade = el('.smap-fade'), fx = el('.smap-fx'), readEl = el('.smap-read'), find = el('.smap-q'), hitsEl = el('.smap-hits'), layEl = el('.smap-layers');
    const m = { key, opts: opts || {}, root, stage, view: { x: SIZE / 2, y: SIZE / 2, z: 1 }, style: styleNow(), m: 0, scene: {}, lit: '', P: null, W: 0, H: 0, dpr: 1, full: false, home: null, hover: '', byName: new Map() };
    m.m = m.style === 'transit' ? 1 : 0;
    let raf = 0, dirty = false, anim = 0, fxRaf = 0, seen = true, keys = false, at = null;

    // ── Drawing ──
    const colors = () => (m.style === 'sat' ? SPACE : m.style === 'transit' ? METRO : LOOKS[SKIN_LOOK[skinNow()] || 'print']);
    function fonts() { const cs = getComputedStyle(stage), d = cs.getPropertyValue('--font-display').trim(); return { label: cs.fontFamily || 'sans-serif', name: d || cs.fontFamily || 'sans-serif' }; }
    function drawNow() {
      if (!m.W || !m.H || !root.isConnected) return;
      const x = base.getContext('2d'), c = colors(), S = m.scene, on = layersFor(m.style), mine = m.opts.layers;
      if (mine) MINE.forEach(k => { if (!(k in mine)) on[k] = false; });
      if (m.style === 'transit') on.lanes = true;
      x.setTransform(m.dpr, 0, 0, m.dpr, 0, 0);
      m.view = fitView(m.view, m.W, m.H);
      const l = laneOf(m.lit);
      const P = { x, W: m.W, H: m.H, v: m.view, style: m.style, c, on, m: m.m, places: S.places || [], byName: m.byName, stops: stopCounts(), accent: c.accent, onAccent: c.night ? '#17110a' : '#ffffff', later: redraw, f: m.fonts || (m.fonts = fonts()), scene: S, hover: m.hover, litStops: l ? new Set(l.stops) : null, cross: keys };
      if (l) on.lanes = true;
      paint(P);
      m.P = P;
      stage.style.background = c.paper;
      root.classList.toggle('zoomed', m.view.z > 1.001);
      const dis = (k, v) => { const b = el(`[data-smap-do="${k}"]`); if (b.disabled !== v) b.disabled = v; };
      dis('in', m.view.z >= MAX_ZOOM - 0.01); dis('out', m.view.z <= 1.001); dis('whole', m.view.z <= 1.001);
      el('[data-smap-do="here"]').hidden = !S.here;
      sayWhere();
      runFx();
    }
    function redraw() { if (dirty) return; dirty = true; raf = requestAnimationFrame(() => { dirty = false; drawNow(); }); }
    const drawAtOnce = () => { if (dirty) { cancelAnimationFrame(raf); dirty = false; } drawNow(); };
    function runFx() {
      if (fxRaf) return;
      const calm = still();
      let last = 0;
      const tick = t => {
        fxRaf = 0;
        if (!m.P || !root.isConnected) return;
        if (calm || t - last > 30) {
          last = t;
          const x = fx.getContext('2d');
          x.setTransform(m.dpr, 0, 0, m.dpr, 0, 0);
          const now = Date.now(), live = (m.scene.pings || []).filter(p => !p.until || p.until > now);
          m.scene.pings = live;
          if (!paintFx(m.P, x, t, calm)) { if (calm && live.length) setTimeout(runFx, 1000); return; }
        }
        if (seen && !document.hidden) fxRaf = requestAnimationFrame(tick);
      };
      fxRaf = requestAnimationFrame(tick);
    }
    // The corner that says which square and region the pointer (or, zoomed
    // in, the middle of the map) is over.
    function sayWhere() {
      const p = at ? toMap(m.view, m.W, m.H, at[0], at[1]) : [m.view.x, m.view.y], q = unwarp(p[0], p[1], m.m);
      const on = q[0] >= 0 && q[0] <= SIZE && q[1] >= 0 && q[1] <= SIZE && (at || m.view.z > 1.2);
      const s = (on ? `${gridOf(q[0], q[1])}, ${regionAt(q[0], q[1])}` : styleName(m.style)) + (m.view.z > 1.01 ? ` · ${m.view.z < 10 ? m.view.z.toFixed(1) : Math.round(m.view.z)}×` : '');
      if (readEl.textContent !== s) readEl.textContent = s;
    }
    function size() {
      const w = base.clientWidth, h = base.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!w || !h || (w === m.W && h === m.H && dpr === m.dpr)) return;
      m.W = w; m.H = h; m.dpr = dpr;
      [base, fade, fx].forEach(c => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); });
      drawAtOnce();
    }

    // ── Moving the view ──
    function stop() { if (anim) { cancelAnimationFrame(anim); anim = 0; } }
    // step(0 to 1) is called until the time is up.
    function run(ms, f) {
      stop();
      const t0 = performance.now(), tick = t => { const q = clamp((t - t0) / ms, 0, 1); anim = q < 1 ? requestAnimationFrame(tick) : 0; f(ease(q)); drawAtOnce(); };
      anim = requestAnimationFrame(tick);
    }
    function go(to, ms) {
      const a = m.view, b = fitView(to, m.W || 1, m.H || 1);
      if (still() || !m.W || document.hidden) { stop(); m.view = b; redraw(); return; }
      const la = Math.log(a.z), lb = Math.log(b.z);
      run(ms || 420, e => {
        // Moving while zooming: what is aimed for closes in evenly on screen.
        const z = Math.exp(lerp(la, lb, e)), w = Math.abs(lb - la) < 0.01 ? e : (1 / a.z - 1 / z) / (1 / a.z - 1 / b.z);
        m.view = fitView({ z, x: lerp(a.x, b.x, w), y: lerp(a.y, b.y, w) }, m.W, m.H);
      });
    }
    const laid = () => (m.style === 'transit' ? 1 : 0);
    const flyTo = (x, y, z) => { const p = warp(x, y, laid()); go({ x: p[0], y: p[1], z: z || Math.max(m.view.z, 6) }, 700); };
    const zoomBy = (f, px, py) => go(zoomAt(m.view, m.view.z * f, px == null ? m.W / 2 : px, py == null ? m.H / 2 : py, m.W, m.H), 260);
    // Show all of these places at once.
    function fit(pts) {
      const q = pts.filter(Boolean).map(p => warp(p[0], p[1], laid()));
      if (!q.length) return;
      const xs = q.map(p => p[0]), ys = q.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const k = Math.min(m.W / (x1 - x0 + 18), m.H / (y1 - y0 + 18));
      go({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: clamp(k / (Math.min(m.W, m.H) / SIZE), 1, 8) }, 700);
    }
    const posOf = name => { const w = m.byName.get(String(name || '').toLowerCase()); return w ? [w.x, w.y] : null; };
    function setStyle(s) {
      if (s === m.style || !STYLES.some(x => x[0] === s)) return;
      const from = m.m, to = s === 'transit' ? 1 : 0, mid = unwarp(m.view.x, m.view.y, from);
      // The old picture fades out over the new one.
      if (m.W) { const f = fade.getContext('2d'); f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, fade.width, fade.height); f.drawImage(base, 0, 0); fade.style.transition = 'none'; fade.style.opacity = '1'; void fade.offsetWidth; fade.style.transition = ''; fade.style.opacity = '0'; }
      m.style = s; keep(STYLE_KEY, s); tag();
      // Everything slides to its place in the other layout.
      const slide = e => { m.m = lerp(from, to, e); const p = warp(mid[0], mid[1], m.m); m.view = fitView({ z: m.view.z, x: p[0], y: p[1] }, m.W || 1, m.H || 1); };
      if (from === to || still() || !m.W) { stop(); slide(1); } else run(620, slide);
      refresh();
    }
    // The style and layer buttons as they stand.
    function tag() {
      root.dataset.style = m.style;
      root.querySelectorAll('[data-smap-style]').forEach(b => { const on = b.dataset.smapStyle === m.style; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; b.classList.toggle('active', on); });
      const on = layersFor(m.style), mine = m.opts.layers;
      layEl.innerHTML = LAYERS.filter(([k]) => (!MINE.includes(k) || !mine || k in mine) && !(m.style === 'transit' && (k === 'lanes' || k === 'grid')))
        .map(([k, n]) => `<label><input type="checkbox" data-smap-layer="${k}"${on[k] ? ' checked' : ''}><span>${esc((mine && mine[k]) || n)}</span></label>`).join('');
    }

    // ── What the page adds ──
    function fill(box, html) {
      if (box._html === html) return;
      box.querySelectorAll('canvas').forEach(c => { if (c._stop) c._stop(); });
      box.innerHTML = html; box._html = html;
    }
    function refresh() {
      const o = m.opts, S = m.scene = (o.scene && o.scene()) || {};
      S.lit = m.lit;
      m.byName = new Map((S.places || []).map(w => [w.name.toLowerCase(), w]));
      const side = el('.smap-side'), ban = el('.smap-banner'), b = (o.banner && o.banner()) || '';
      fill(el('.smap-tools'), o.tools ? o.tools() : '');
      fill(side, (o.side ? o.side() : '') + (m.style === 'transit' || m.lit ? keyHtml(m.lit) : ''));
      ban.textContent = b; ban.hidden = !b;
      root.classList.toggle('aiming', !!b);
      // The worlds pictured in the panel turn.
      if (typeof PlanetArt !== 'undefined') side.querySelectorAll('canvas[data-world]').forEach(c => { const w = m.byName.get(c.dataset.world.toLowerCase()); if (w && !c._stop) PlanetArt.mount(c, w, { size: +c.dataset.size || 180 }); });
      // ...and the looks on offer for a new place are painted, a few at a time.
      if (typeof PlanetArt !== 'undefined' && PlanetArt.swatch) {
        const todo = [...root.querySelectorAll('canvas[data-look-pic]')];
        const some = () => {
          const until = performance.now() + 8;
          while (todo.length && performance.now() < until) {
            const c = todo.shift();
            if (c.isConnected) PlanetArt.swatch(c, c.dataset.lookPic, (c.closest('[data-look-name]') || {}).dataset ? c.closest('[data-look-name]').dataset.lookName : '');
          }
          if (todo.length) setTimeout(some, 0);
        };
        if (todo.length) some();
      }
      stage.setAttribute('aria-label', (S.said || 'Galaxy map') + '. Arrow keys move it, plus and minus zoom, Enter reads what is in the middle.');
      redraw();
    }
    function put(slot) {
      m.home = slot;
      if (!m.full && root.parentNode !== slot) slot.appendChild(root);
      m.fonts = null;
      if (m.style !== styleNow()) { m.style = styleNow(); m.m = laid(); }
      tag(); refresh(); size();
    }
    function setFull(on) {
      if (on === m.full) return;
      m.full = on;
      if (on) document.body.appendChild(root); else if (m.home && m.home.isConnected) m.home.appendChild(root); else root.remove();
      root.classList.toggle('full', on);
      document.documentElement.classList.toggle('smap-open', on);
      const b = el('[data-smap-do="full"]'), t = on ? 'Back to the page' : 'Fill the screen';
      b.innerHTML = icon(on ? 'small' : 'full'); b.setAttribute('aria-label', t); b.title = t;
      m.fonts = null;
      size();
      if (root.isConnected) b.focus({ preventScroll: true });
    }

    // ── Being used ──
    const sound = n => { if (m.opts.sound) m.opts.sound(n); };
    function hitAt(px, py, touch) {
      if (!m.P) return null;
      const h = nearest(m.P.hits || [], px, py, touch ? 20 : 12);
      if (h) return { type: h.type, id: h.id };
      let best = null, bd = touch ? 16 : 9;
      (m.P.lanes || []).forEach(({ l, pts }) => { for (let i = 1; i < pts.length; i++) { const d = segDist(px, py, [X(m.P, pts[i - 1][0]), Y(m.P, pts[i - 1][1])], [X(m.P, pts[i][0]), Y(m.P, pts[i][1])]) - (l.major ? 2 : 0); if (d < bd) { bd = d; best = l; } } });
      return best ? { type: 'lane', id: best.id } : null;
    }
    function tap(px, py, touch) {
      const p = toMap(m.view, m.W, m.H, px, py), q = unwarp(p[0], p[1], m.m), hit = hitAt(px, py, touch), aiming = root.classList.contains('aiming');
      // Just looking: a tap on a route follows it, a tap elsewhere lets it go.
      if (!aiming && hit && hit.type === 'lane') { sound('tab'); const on = hit.id !== m.lit; light(on ? hit.id : ''); if (on) reveal(py); return; }
      if (!aiming && !hit && m.lit) { light(''); return; }
      if (m.opts.tap) m.opts.tap(hit && hit.type === 'lane' ? null : hit, { x: inMap(q[0]), y: inMap(q[1]) });
      if (hit || aiming) reveal(py);
    }
    // With the panel under the map (a phone), what a tap opened may be off
    // the foot of the screen: bring the top of it up, as far as the spot at
    // height py on the map can stay in sight.
    function reveal(py) {
      if (m.full) return;
      const a = stage.getBoundingClientRect(), b = el('.smap-side').getBoundingClientRect();
      if (b.top < a.bottom || !b.height) return;
      const cs = getComputedStyle(document.documentElement), px = k => parseFloat(cs.getPropertyValue(k)) || 0;
      const top = px('--sticky-h'), foot = window.innerHeight - px('--mnav-h');
      const want = b.top + Math.min(b.height, (foot - top) * 0.55) - foot, can = a.top + py - 46 - top, by = Math.min(want, can);
      if (by > 8) window.scrollBy({ top: by, behavior: still() ? 'auto' : 'smooth' });
    }
    const local = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left - stage.clientLeft, e.clientY - r.top - stage.clientTop]; };
    const onCtl = e => e.target.closest('.smap-ctl');
    const ptrs = new Map();
    let g = null;
    stage.addEventListener('pointerdown', e => {
      if (onCtl(e) || (e.pointerType === 'mouse' && e.button !== 0)) return;
      stop();
      if (keys) { keys = false; redraw(); }
      const p = local(e);
      ptrs.set(e.pointerId, p);
      if (ptrs.size === 1) g = { type: 'pan', p0: p, v0: m.view, moved: false, touch: e.pointerType !== 'mouse' };
      else if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        g = { type: 'pinch', d0: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z0: m.view.z, on: toMap(m.view, m.W, m.H, mid[0], mid[1]) };
      }
    });
    stage.addEventListener('pointermove', e => {
      const p = local(e);
      if (!ptrs.has(e.pointerId)) {
        if (e.pointerType !== 'mouse') return;
        at = onCtl(e) ? null : p; sayWhere();
        const h = at && hitAt(p[0], p[1], false), s = h ? h.type + ':' + h.id : '';
        stage.classList.toggle('over', !!h);
        if (s !== m.hover) { m.hover = s; redraw(); }
        return;
      }
      ptrs.set(e.pointerId, p);
      if (!g) return;
      if (g.type === 'pinch') {
        if (ptrs.size < 2) return;
        const [a, b] = [...ptrs.values()], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z = clamp(g.z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / g.d0, 1, MAX_ZOOM), k = perUnit(z, m.W, m.H);
        m.view = fitView({ z, x: g.on[0] - (mid[0] - m.W / 2) / k, y: g.on[1] - (mid[1] - m.H / 2) / k }, m.W, m.H);
        redraw();
        return;
      }
      const dx = p[0] - g.p0[0], dy = p[1] - g.p0[1];
      if (!g.moved) {
        if (Math.hypot(dx, dy) < (g.touch ? 9 : 4)) return;
        g.moved = true; stage.classList.add('moving');
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      }
      const k = perUnit(g.v0.z, m.W, m.H);
      m.view = fitView({ z: g.v0.z, x: g.v0.x - dx / k, y: g.v0.y - dy / k }, m.W, m.H);
      redraw();
    });
    const lift = e => {
      if (!ptrs.has(e.pointerId)) return;
      const p = ptrs.get(e.pointerId), was = g;
      ptrs.delete(e.pointerId);
      stage.classList.remove('moving');
      // One finger left after a pinch goes on as a drag.
      g = ptrs.size === 1 ? { type: 'pan', p0: [...ptrs.values()][0], v0: m.view, moved: true, touch: true } : null;
      if (e.type === 'pointerup' && was && was.type === 'pan' && !was.moved) tap(p[0], p[1], was.touch);
    };
    stage.addEventListener('pointerup', lift);
    stage.addEventListener('pointercancel', lift);
    stage.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; at = null; sayWhere(); if (m.hover) { m.hover = ''; redraw(); } if (g && !g.moved) { g = null; ptrs.clear(); } });
    // Two fingers are always the map's, even where one scrolls the page.
    ['touchstart', 'touchmove'].forEach(t => stage.addEventListener(t, e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false }));
    stage.addEventListener('wheel', e => {
      // A page already being scrolled goes on past the map, and the wheel
      // scrolls on once the whole galaxy is showing.
      const now = Date.now(), pinch = e.ctrlKey || e.metaKey;
      if (!m.full && !pinch && (now - lastWheel < 260 || (e.deltaY > 0 && m.view.z <= 1.001))) { lastWheel = now; return; }
      e.preventDefault(); stop();
      const p = local(e), d = clamp(e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY, -160, 160);
      m.view = zoomAt(m.view, m.view.z * Math.exp(-d * (pinch ? 0.01 : 0.0024)), p[0], p[1], m.W, m.H);
      redraw();
    }, { passive: false });
    stage.addEventListener('dblclick', e => { if (onCtl(e)) return; const p = local(e); e.preventDefault(); zoomBy(e.shiftKey ? 1 / 2.4 : 2.4, p[0], p[1]); });
    stage.addEventListener('keydown', e => {
      if (e.target !== stage || e.altKey || e.ctrlKey || e.metaKey) return;
      const s = 90 / perUnit(m.view.z, m.W, m.H), mv = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
      if (mv) { if (m.view.z <= 1.001) return; go({ z: m.view.z, x: m.view.x + mv[0], y: m.view.y + mv[1] }, 160); }
      else if (e.key === '+' || e.key === '=') zoomBy(1.7);
      else if (e.key === '-' || e.key === '_') zoomBy(1 / 1.7);
      else if (e.key === '0' || e.key === 'Home') go({ x: SIZE / 2, y: SIZE / 2, z: 1 });
      else if (e.key === 'Enter' || e.key === ' ') tap(m.W / 2, m.H / 2, true);
      else return;
      keys = true;
      e.preventDefault(); e.stopPropagation(); redraw();
    });
    stage.addEventListener('blur', () => { if (keys) { keys = false; redraw(); } });
    root.addEventListener('keydown', e => {
      if (e.key === 'Escape' && m.full && e.target !== find) { e.preventDefault(); e.stopPropagation(); setFull(false); return; }
      const r = e.target.closest('[data-smap-style]'), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (r && d) { e.preventDefault(); const i = STYLES.findIndex(x => x[0] === m.style); setStyle(STYLES[(i + d + STYLES.length) % STYLES.length][0]); el(`[data-smap-style="${m.style}"]`).focus(); }
    });
    // One route lit up, or (with '') every route alike again.
    function light(id, show) {
      const l = laneOf(id);
      m.lit = l ? l.id : '';
      if (l && m.opts.shut) m.opts.shut();   // its card takes the place of what was being read
      refresh();
      if (l && show) fit(l.stops.map(posOf));
    }
    function choose(h) {
      if (!h) return;
      closeHits(); find.value = ''; find.blur();
      sound('tab');
      if (h.type === 'lane') { light(h.id, true); return; }
      const list = h.type === 'point' ? m.scene.points : h.type === 'log' ? m.scene.logs : null, it = list ? list.find(x => x.id === h.id) : m.byName.get(String(h.id).toLowerCase());
      if (!it) return;
      flyTo(it.x, it.y, Math.max(m.view.z, 7));
      if (m.opts.tap) m.opts.tap({ type: h.type, id: h.id }, { x: inMap(it.x), y: inMap(it.y) });
      reveal(m.H / 2);
    }
    root.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if (d.smapStyle) { setStyle(d.smapStyle); sound('tab'); }
      else if (d.smapDo === 'in') zoomBy(1.8);
      else if (d.smapDo === 'out') zoomBy(1 / 1.8);
      else if (d.smapDo === 'whole') go({ x: SIZE / 2, y: SIZE / 2, z: 1 }, 600);
      else if (d.smapDo === 'here') { const p = posOf(m.scene.here); if (p) flyTo(p[0], p[1]); }
      else if (d.smapDo === 'full') setFull(!m.full);
      else if (d.smapDo === 'layers') { layEl.hidden = !layEl.hidden; b.setAttribute('aria-expanded', String(!layEl.hidden)); }
      else if ('smapLane' in d) { sound('tab'); light(d.smapLane, true); }
      else if (d.smapGo) choose({ type: 'world', id: d.smapGo });
    });
    layEl.addEventListener('change', e => { const k = e.target.dataset.smapLayer; if (k) { setLayer(m.style, k, e.target.checked); redraw(); } });

    // ── Finding a world ──
    let found = [], cur = 0;
    function closeHits() { found = []; cur = 0; hitsEl.hidden = true; find.setAttribute('aria-expanded', 'false'); find.removeAttribute('aria-activedescendant'); }
    function showHits() {
      if (!find.value.trim()) { closeHits(); return; }
      found = search(find.value, m.scene);
      cur = clamp(cur, 0, Math.max(0, found.length - 1));
      hitsEl.innerHTML = found.length ? found.map((h, i) => `<div class="smap-hit${i === cur ? ' on' : ''}" role="option" id="smap-h-${key}-${i}" aria-selected="${i === cur}" data-i="${i}"><b>${esc(h.name)}</b><span>${esc(h.sub)}</span></div>`).join('') : '<div class="smap-none">Nothing by that name is on the map.</div>';
      hitsEl.hidden = false;
      find.setAttribute('aria-expanded', 'true');
      if (found.length) find.setAttribute('aria-activedescendant', `smap-h-${key}-${cur}`);
    }
    find.addEventListener('input', () => { cur = 0; showHits(); });
    find.addEventListener('focus', showHits);
    find.addEventListener('blur', () => setTimeout(closeHits, 150));
    find.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (found.length) { cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length; showHits(); } }
      else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); choose(found[cur]); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (find.value) { find.value = ''; closeHits(); } else find.blur(); }
    });
    hitsEl.addEventListener('pointerdown', e => e.preventDefault());
    hitsEl.addEventListener('click', e => { const h = e.target.closest('[data-i]'); if (h) choose(found[+h.dataset.i]); });

    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(size).observe(stage);
    if (typeof IntersectionObserver !== 'undefined') new IntersectionObserver(l => { seen = l[l.length - 1].isIntersecting; if (seen) runFx(); }).observe(stage);
    Object.assign(m, { redraw, refresh, put, setStyle, setFull, flyTo, fit, zoomBy, go, light, posOf });
    mounts.set(key, m);
    listen();
    return m;
  }
  // Once, whatever the number of maps: the page's own wheel, a change of skin,
  // and the skin's lettering arriving.
  let listening = false;
  function listen() {
    if (listening) return;
    listening = true;
    document.addEventListener('wheel', e => { if (!(e.target.closest && e.target.closest('.smap-stage'))) lastWheel = Date.now(); }, { passive: true });
    const again = () => { widths.clear(); mounts.forEach(m => { m.fonts = null; if (m.root.isConnected) m.redraw(); }); };
    new MutationObserver(again).observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin'] });
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', again);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) mounts.forEach(m => { if (m.root.isConnected) m.redraw(); }); });
  }
  const api = { SIZE, MAX_ZOOM, STYLES, LAYERS, LAYERS_ON, LOOKS, SKIN_LOOK, SPACE, METRO, COLS, CORE, fitView, toScreen, toMap, zoomAt, perUnit, gridOf, inMap, warp, unwarp, smooth, segDist, inside, regionAt, ringAt,
    worldShow, nameShow, fitNames, nearest, armAt, paint, paintFx, styleNow, layersFor, setLayer, keep, STYLE_KEY, skinNow, ease, lerp, clamp, step, geo, mounts, shut, search, keyHtml, mount };
  return api;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = StarMap;
