'use strict';
// Pictures of the worlds on the galaxy map, painted here from noise: no
// picture files, and nothing taken from anywhere. Every world gets one.
//
//   look(world)    how a world is painted: its type's usual look (TYPES), its
//                  own tuned one if it is well known (data/planet-looks.js),
//                  and a seed made from its name, so a world always looks the
//                  same and no two of a type look alike.
//   surface(look)  the painted globe unrolled: colors, what glows in the
//                  dark, and the clouds. Pure sums, no canvas: the tests run it.
//   paint(...)     that surface wrapped on a lit ball, turned to an angle.
//   mount(canvas)  a world turning slowly on the page. It shows a rough copy
//                  at once and sharpens over the next moments.
//   thumb(world)   a small still one, for the map when it is zoomed right in.
const PlanetArt = (() => {
  // ── Noise ─────────────────────────────────────────────────────────────
  function hash(str) {
    let h = 2166136261;
    for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function random(seed) {
    let s = seed | 0;
    return () => {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function makeNoise(seed) {
    const rnd = random(seed), p = new Uint8Array(512);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = p[i]; p[i] = p[j]; p[j] = t; }
    for (let i = 0; i < 256; i++) p[256 + i] = p[i];
    const grad = (h, x, y, z) => {
      h &= 15;
      const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z;
      return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
    };
    // Smooth noise at a point in space, about -1 to 1.
    const noise = (x, y, z) => {
      const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z);
      const X = fx & 255, Y = fy & 255, Z = fz & 255;
      x -= fx; y -= fy; z -= fz;
      const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10);
      const A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
      const l = (t, a, b) => a + t * (b - a);
      return l(w,
        l(v, l(u, grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z)), l(u, grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z))),
        l(v, l(u, grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1)), l(u, grad(p[AB + 1], x, y - 1, z - 1), grad(p[BB + 1], x - 1, y - 1, z - 1))));
    };
    const fbm = (x, y, z, oct) => {
      let a = 0.5, s = 0, f = 1;
      for (let i = 0; i < oct; i++) { s += a * noise(x * f, y * f, z * f); f *= 2.03; a *= 0.5; }
      return s;
    };
    // Sharp crests, for canyons, cracks and rivers: 1 on the line, 0 away.
    const ridge = (x, y, z, oct) => {
      let a = 0.6, s = 0, f = 1;
      for (let i = 0; i < oct; i++) { const n = 1 - Math.abs(noise(x * f, y * f, z * f)) * 2; s += a * (n > 0 ? n * n : 0); f *= 2.1; a *= 0.45; }
      return s;
    };
    // Scattered points: how far the nearest is, how much further the next
    // one is, and a number of the nearest one's own. For craters, crystal
    // facets and city blocks.
    const cells = (x, y, z) => {
      const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z);
      let d1 = 9, d2 = 9, id = 0;
      for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
        const h = p[(p[(p[(fx + i) & 255] + fy + j) & 255] + fz + k) & 255], g = p[h], q = p[g];
        const dx = fx + i + h / 255 - x, dy = fy + j + g / 255 - y, dz = fz + k + q / 255 - z;
        const d = dx * dx + dy * dy + dz * dz;
        if (d < d1) { d2 = d1; d1 = d; id = q; } else if (d < d2) d2 = d;
      }
      d1 = Math.sqrt(d1);
      return [d1, Math.sqrt(d2) - d1, id / 255];
    };
    return { noise, fbm, ridge, cells };
  }

  // ── Looks ─────────────────────────────────────────────────────────────
  // A look is plain data:
  //   land     colors from low ground to high
  //   sea      {at, deep, shallow}: where the water stands (-1 dry, 1 drowned)
  //   rough    how broken up the land is (the noise's scale)
  //   caps     {at, color}: ice from this latitude to the pole (0 to 1)
  //   veins    {color, n, width, glow}: cracks, canyons or rivers
  //   craters  how many (0 for none)
  //   cells    {n, edge, glow}: facets or blocks
  //   city     how much of the dark side is lit, and the color of the lights
  //   rings    a city world's great circles
  //   bands    a gas giant's stripes, and `storm` its great spot
  //   cloud    {n, color, swirl}: how much of the sky is covered
  //   air      the color at the edge of the world, and how thick
  //   ring     {color, in, out, tilt}: a ring around it
  //   moon     {color, x, y, r}: a moon beside it
  const TYPES = {
    temperate: { land: ['#5c7a3a', '#7f8f4e', '#9a8a5c', '#8d8274', '#d9d9d4'], sea: { at: 0.02, deep: '#123c66', shallow: '#2f7f9c' }, rough: 1.7, caps: { at: 0.83, color: '#eef4f8' }, cloud: { n: 0.46 }, air: ['#7fb8ff', 0.8] },
    grass:     { land: ['#8a9447', '#a9a154', '#b9a868', '#93825c'], sea: { at: -0.12, deep: '#1b4866', shallow: '#3f889a' }, rough: 1.5, caps: { at: 0.88, color: '#e9eef0' }, cloud: { n: 0.4 }, air: ['#a8ccf0', 0.7] },
    forest:    { land: ['#274a2a', '#3a6236', '#557244', '#70795a'], sea: { at: -0.08, deep: '#153e58', shallow: '#2f7685' }, rough: 2.0, caps: { at: 0.88, color: '#e9f0f2' }, cloud: { n: 0.48 }, air: ['#8cc6ea', 0.8] },
    jungle:    { land: ['#1f4a2c', '#2f6b35', '#4f8340', '#8a8f52'], sea: { at: -0.02, deep: '#0f4255', shallow: '#2c8d8a' }, rough: 2.2, cloud: { n: 0.56 }, air: ['#a0dcd0', 0.9] },
    swamp:     { land: ['#3a4429', '#545b35', '#6c6a41', '#7c7450'], sea: { at: 0.0, deep: '#27382f', shallow: '#4d5f45' }, rough: 3.1, cloud: { n: 0.6, color: '#c9cbb0' }, air: ['#b8c79a', 1.0] },
    ocean:     { land: ['#4f7d52', '#86925c', '#a79a74'], sea: { at: 0.3, deep: '#0d3a70', shallow: '#2b8fb5' }, rough: 2.0, caps: { at: 0.9, color: '#e8f2f8' }, cloud: { n: 0.5 }, air: ['#7cc2ff', 0.95] },
    desert:    { land: ['#a8703d', '#c58e52', '#d9ad70', '#e6c892'], rough: 1.8, veins: { color: '#7d4c2a', n: 1.6, width: 0.16 }, cloud: { n: 0.12, color: '#f0dcb8' }, air: ['#f0c890', 0.55] },
    ice:       { land: ['#9fb9cc', '#c6d8e3', '#e4eef4', '#fafdff'], rough: 1.7, veins: { color: '#6f97b5', n: 2.4, width: 0.12 }, cloud: { n: 0.3 }, air: ['#b5dcff', 0.7] },
    lava:      { land: ['#1c1413', '#2f1f1b', '#4a2f26', '#5f4034'], rough: 2.4, veins: { color: '#ff6a1e', n: 2.3, width: 0.24, glow: 1 }, cloud: { n: 0.22, color: '#4a3a36' }, air: ['#ff7a3a', 0.6] },
    gas:       { bands: ['#b98e62', '#dcb98a', '#a67650', '#ead3ab', '#c79a6c'], storm: 0.16, air: ['#ffdcae', 0.85] },
    city:      { land: ['#4b4640', '#5d564d', '#726a5e', '#8b8374'], rough: 2.6, cells: { n: 9, edge: '#2e2b29' }, rings: 5, city: { n: 1, color: '#ffc56e' }, cloud: { n: 0.2, color: '#b9b2a8' }, air: ['#ffc890', 0.6] },
    rock:      { land: ['#5a5450', '#736b63', '#8e857a', '#a89f92'], rough: 2.1, craters: 6, air: ['#b7b7c4', 0.2] },
    toxic:     { land: ['#5c6132', '#7a7a3c', '#958f4f', '#a89d68'], sea: { at: -0.1, deep: '#4c5a24', shallow: '#7d8a35' }, rough: 2.2, cloud: { n: 0.72, color: '#c6c47c', swirl: 1 }, air: ['#d6d874', 1.0] },
    dark:      { land: ['#15131c', '#221f2e', '#322d42', '#453f58'], rough: 2.2, veins: { color: '#5a5f96', n: 1.9, width: 0.14 }, cloud: { n: 0.34, color: '#47435c' }, air: ['#7f7cc0', 0.6] },
    crystal:   { land: ['#1d5c6c', '#2c8a92', '#57b7b4', '#a6e6da'], rough: 2.0, cells: { n: 6, edge: '#c9fff4', glow: 0.3 }, cloud: { n: 0.2 }, air: ['#7ff0e0', 0.8] },
    salt:      { land: ['#b6aca6', '#d6cfc9', '#ebe7e2', '#fbfaf7'], rough: 1.8, veins: { color: '#a3261c', n: 2.1, width: 0.16 }, cloud: { n: 0.16 }, air: ['#ffd9cf', 0.5] },
    fungal:    { land: ['#3d6b4a', '#6f8f4a', '#a9a552', '#b87a8a'], sea: { at: -0.1, deep: '#22586a', shallow: '#4fa3a0' }, rough: 2.6, cells: { n: 5, edge: '#d9d27a' }, cloud: { n: 0.44, color: '#f0e8c8' }, air: ['#d8f0a0', 0.9] },
    asteroid:  { shape: 'asteroids', land: ['#4c4742', '#6a625a', '#8b8176', '#a89c8d'], rough: 1.4 },
    station:   { shape: 'station', land: ['#49525d', '#6b7682', '#8f9aa6'] },
  };
  const rgb = hex => { const n = parseInt(String(hex).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const isHex = c => /^#[0-9a-f]{6}$/i.test(c || '');
  // Nudge a color's warmth and brightness a little, so two worlds of a type
  // differ in more than their coastlines.
  function tint(hex, r) {
    const [a, b, c] = rgb(hex), w = (r() - 0.5) * 26, l = 0.92 + r() * 0.16;
    const h = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return '#' + h(a * l + w) + h(b * l + w * 0.2) + h(c * l - w * 0.8);
  }
  const looks = new Map();
  function look(world) {
    const name = String((world && world.name) || 'Unknown');
    const own = ((typeof window !== 'undefined' && window.SW && window.SW.planetLooks) || {})[name] || null;
    const kind = (own && own.type) || (world && world.type) || (world && world.kind === 'station' ? 'station' : '');
    const key = name + '|' + kind;
    if (looks.has(key)) return looks.get(key);
    const seed = (own && own.seed) || hash(name.toLowerCase());
    const r = random(seed ^ 0x51ed27);
    // A place the player made up has no type: its name picks one.
    const plain = ['temperate', 'desert', 'forest', 'ice', 'ocean', 'rock', 'grass', 'jungle', 'swamp'];
    const type = TYPES[kind] ? kind : plain[Math.floor(r() * plain.length)];
    const base = TYPES[type];
    const out = Object.assign({}, base);
    if (!own) {
      if (base.land) out.land = base.land.map(c => tint(c, r));
      if (base.bands) out.bands = base.bands.map(c => tint(c, r));
      if (base.sea) out.sea = Object.assign({}, base.sea, { at: base.sea.at + (r() - 0.5) * 0.14 });
      if (base.rough) out.rough = base.rough * (0.85 + r() * 0.35);
      if (r() < 0.12 && !base.shape) out.ring = { color: tint('#b8a98c', r), in: 1.3, out: 1.75 + r() * 0.2, tilt: 0.16 + r() * 0.16 };
      else if (r() < 0.28 && !base.shape) out.moon = { color: tint('#a8a29a', r), x: 0.72 + r() * 0.12, y: -0.7 + r() * 0.2, r: 0.07 + r() * 0.05 };
    } else Object.keys(own).forEach(k => { out[k] = own[k]; });
    out.type = type; out.seed = seed; out.name = name;
    looks.set(key, out);
    return out;
  }

  // ── The surface ───────────────────────────────────────────────────────
  const lerp3 = (a, b, t, o) => { o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * t; o[2] = a[2] + (b[2] - a[2]) * t; return o; };
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const step = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // Colors along a list, t from 0 to 1.
  function ramp(list, t, o) {
    const n = list.length - 1, f = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(f));
    return n < 1 ? lerp3(list[0], list[0], 0, o) : lerp3(list[i], list[i + 1], f - i, o);
  }
  // Paint rows y0 to y1 of a surface w by h (h is half of w).
  //   color  RGB and, in the fourth number, how much it shines like water
  //   glow   RGB that shows in the dark
  //   cloud  how thick the cloud is
  function makeSurface(lk, w) {
    const h = w >> 1;
    return { w, h, look: lk, done: 0, color: new Uint8ClampedArray(w * h * 4), glow: new Uint8ClampedArray(w * h * 3), cloud: new Uint8ClampedArray(w * h), n: makeNoise(lk.seed), cr: cloudRgb(lk) };
  }
  const cloudRgb = lk => rgb((lk.cloud && lk.cloud.color) || '#f7f9fb');
  function paintRows(S, y0, y1) {
    const { w, h, look: L, n: N } = S, TAU = Math.PI * 2;
    const oct = w >= 800 ? 6 : w >= 400 ? 5 : 4;
    const land = (L.land || ['#888888']).map(rgb), bands = L.bands && L.bands.map(rgb);
    const sea = L.sea && { at: L.sea.at, deep: rgb(L.sea.deep), shallow: rgb(L.sea.shallow) };
    const caps = L.caps && { at: L.caps.at, color: rgb(L.caps.color) };
    const veins = L.veins && Object.assign({}, L.veins, { rgb: rgb(L.veins.color) });
    const cell = L.cells && Object.assign({}, L.cells, { rgb: rgb(L.cells.edge) });
    const light = L.city && rgb(L.city.color || '#ffc56e'), cloud = L.cloud;
    const r = random(L.seed ^ 0x2545f), off = r() * 40, hubs = [];
    for (let i = 0; i < (L.rings || 0); i++) { const a = r() * TAU, u = r() * 1.5 - 0.75, q = Math.sqrt(1 - u * u); hubs.push([Math.cos(a) * q, u, Math.sin(a) * q, 0.16 + r() * 0.3]); }
    const spot = L.storm ? { lon: r() * TAU, lat: (L.stormAt != null ? L.stormAt : 0.25 + r() * 0.2), s: L.storm, rgb: rgb(L.stormColor || '#c9683f') } : null;
    const c = [0, 0, 0], rf = L.rough || 2;
    for (let y = y0; y < y1; y++) {
      const lat = (y + 0.5) / h * Math.PI - Math.PI / 2, py = Math.sin(lat), cl = Math.cos(lat), alat = Math.abs(py);
      for (let x = 0; x < w; x++) {
        const lon = x / w * TAU, px = Math.cos(lon) * cl, pz = Math.sin(lon) * cl, i = y * w + x;
        let shine = 0, g0 = 0, g1 = 0, g2 = 0;
        if (bands) {
          // Stripes of cloud, dragged about by the wind.
          const wob = N.fbm(px * 1.6 + off, py * 5, pz * 1.6, 4) * 0.16 + N.fbm(px * 5, py * 22 + off, pz * 5, 3) * 0.035;
          let v = (py + wob) * (L.bandN || 4.5) + off, sp = 0;
          if (spot) {
            let dl = Math.abs(lon - spot.lon); if (dl > Math.PI) dl = TAU - dl;
            const dx = dl * cl / (spot.s * 1.7), dy = (py - spot.lat) / spot.s, d = Math.sqrt(dx * dx + dy * dy);
            if (d < 1.5) { sp = 1 - step(0.55, 1.05, d + N.noise(px * 9, py * 9, pz * 9) * 0.12); v += (1.5 - d) * 1.2 * Math.sign(dy || 1); }
          }
          const f = ((v % bands.length) + bands.length) % bands.length, k = Math.floor(f);
          lerp3(bands[k], bands[(k + 1) % bands.length], step(0.25, 0.85, f - k), c);
          if (sp) lerp3(c.slice(), spot.rgb, sp * 0.85, c);
          const t = 0.93 + N.fbm(px * 7, py * 40, pz * 7 + off, 3) * 0.3;
          c[0] *= t; c[1] *= t; c[2] *= t;
        } else {
          const wx = N.noise(px * rf + 9, py * rf, pz * rf + off) * 0.5, wy = N.noise(px * rf, py * rf + 31, pz * rf - off) * 0.5;
          let hgt = N.fbm(px * rf + wx + off, py * rf + wy, pz * rf, oct) * 1.5;
          const fine = N.fbm(px * 9 + off, py * 9, pz * 9, Math.max(2, oct - 2));
          if (L.craters) {
            for (let q = 0; q < 2; q++) {
              const m = L.craters * (q ? 2.3 : 1), [d, , id] = N.cells(px * m * 0.5 + off, py * m * 0.5, pz * m * 0.5), R = 0.16 + id * 0.26;
              if (d < R * 1.5) { const t = d / R; hgt += (t < 0.82 ? -0.3 : t < 1.12 ? 0.34 * (1 - Math.abs(t - 0.96) / 0.16) : 0) * (q ? 0.6 : 1) * (id > 0.3 ? 1 : 0); }
            }
          }
          const wet = sea ? hgt - sea.at : 1;
          if (wet < 0) {
            lerp3(sea.shallow, sea.deep, step(0, 0.34, -wet), c);
            shine = 255;
          } else {
            const t = sea ? wet / (0.95 - Math.min(0.5, sea.at)) : (hgt + 0.75) / 1.5;
            ramp(land, t * 0.95 + fine * 0.5 + (sea ? alat * 0.12 : 0), c);
            const e = 0.93 + fine * 0.55;
            c[0] *= e; c[1] *= e; c[2] *= e;
            if (hubs.length) {
              // A city world: great rings of districts around its centers.
              let near = 0;
              for (const b of hubs) {
                const d = Math.acos(clamp(px * b[0] + py * b[1] + pz * b[2], -1, 1));
                if (d < b[3]) near = Math.max(near, Math.pow(Math.abs(Math.sin(d * 62 / (0.6 + b[3] * 2))), 6) * step(b[3], b[3] * 0.7, d) + (d < 0.018 ? 1 : 0));
              }
              c[0] += near * 62; c[1] += near * 42; c[2] += near * 18;
              g0 += near * 150; g1 += near * 100; g2 += near * 42;
            }
            if (cell) {
              const [, gap, id] = N.cells(px * cell.n + off, py * cell.n, pz * cell.n), edge = 1 - step(0.02, 0.13, gap), k = 0.86 + id * 0.28;
              c[0] *= k; c[1] *= k; c[2] *= k;
              lerp3(c.slice(), cell.rgb, edge * 0.6, c);
              if (cell.glow) { g0 += cell.rgb[0] * edge * cell.glow; g1 += cell.rgb[1] * edge * cell.glow; g2 += cell.rgb[2] * edge * cell.glow; }
            }
          }
          if (veins && wet >= 0) {
            const v = N.ridge(px * veins.n + off, py * veins.n + wx * 0.6, pz * veins.n + wy * 0.6, 4), m = step(1 - veins.width * 1.5, 1 - veins.width * 0.4, v + fine * 0.12);
            if (m > 0) {
              lerp3(c.slice(), veins.rgb, m * (veins.glow ? 0.95 : 0.7), c);
              if (veins.glow) { g0 += veins.rgb[0] * m * veins.glow; g1 += veins.rgb[1] * m * veins.glow * 0.9; g2 += veins.rgb[2] * m * veins.glow; }
            }
          }
          if (caps) {
            const m = step(caps.at - 0.03, caps.at + 0.04, alat + fine * 0.2 + hgt * 0.05);
            if (m > 0) { lerp3(c.slice(), caps.color, m, c); shine *= 1 - m; }
          }
          if (light && wet >= 0) {
            const lit = Math.max(0, N.noise(px * 46, py * 46, pz * 46) * 1.9 - 0.25) * step(-0.25, 0.3, N.fbm(px * 3 + off, py * 3 + 7, pz * 3, 3) + L.city.n * 0.55 - 0.3);
            g0 += light[0] * lit; g1 += light[1] * lit; g2 += light[2] * lit;
          }
          S.hgt && (S.hgt[i] = hgt);
        }
        const j = i * 4;
        S.color[j] = c[0]; S.color[j + 1] = c[1]; S.color[j + 2] = c[2]; S.color[j + 3] = shine;
        S.glow[i * 3] = g0; S.glow[i * 3 + 1] = g1; S.glow[i * 3 + 2] = g2;
        if (cloud && cloud.n) {
          const sw = cloud.swirl ? 1.4 : 0.7, q = N.noise(px * 1.3 + off, py * 2.6, pz * 1.3) * sw;
          const v = N.fbm(px * 2.1 + q, py * 4.2 + off + q * 0.5, pz * 2.1 - q, oct) + 0.5;
          const at = 1.02 - cloud.n * 0.92;
          S.cloud[i] = step(at - 0.06, at + 0.3, v + (alat > 0.6 ? 0.03 : 0)) * 235;
        }
      }
    }
    S.done = y1;
    return S;
  }
  // The whole surface at once (small sizes, and the tests).
  function surface(lk, w) {
    const S = makeSurface(lk, w || 256);
    return paintRows(S, 0, S.h);
  }

  // A rough surface stretched to w across, its squares smoothed away: what
  // shows while the fine one is being painted.
  function soften(S, w) {
    const h = w >> 1, f = S.w / w, T = Object.assign({}, S, { w, h, color: new Uint8ClampedArray(w * h * 4), glow: new Uint8ClampedArray(w * h * 3), cloud: new Uint8ClampedArray(w * h) });
    for (let y = 0; y < h; y++) {
      const v = clamp((y + 0.5) * f - 0.5, 0, S.h - 1), y0 = Math.floor(v), ty = v - y0, a = y0 * S.w, b = Math.min(S.h - 1, y0 + 1) * S.w;
      for (let x = 0; x < w; x++) {
        const u = (x + 0.5) * f - 0.5 + S.w, x0 = Math.floor(u), tx = u - x0, p = x0 % S.w, q = (x0 + 1) % S.w, i = y * w + x;
        [[S.color, T.color, 4], [S.glow, T.glow, 3], [S.cloud, T.cloud, 1]].forEach(([from, to, n]) => {
          for (let k = 0; k < n; k++) {
            const top = from[(a + p) * n + k] * (1 - tx) + from[(a + q) * n + k] * tx, low = from[(b + p) * n + k] * (1 - tx) + from[(b + q) * n + k] * tx;
            to[i * n + k] = top + (low - top) * ty;
          }
        });
      }
    }
    return T;
  }

  // ── The ball ──────────────────────────────────────────────────────────
  // Where each pixel of a ball `d` across looks on the surface, and how the
  // light falls there. Worked out once for a size, then used every frame.
  const balls = new Map();
  function ball(d, w) {
    const key = d + ':' + w;
    if (balls.has(key)) return balls.get(key);
    const h = w >> 1, n = d * d, R = d / 2 - 1.5;
    const B = { d, col: new Float32Array(n), row: new Int32Array(n), lit: new Float32Array(n), spec: new Float32Array(n), rim: new Float32Array(n), a: new Uint8ClampedArray(n) };
    const tilt = 0.32, ct = Math.cos(tilt), st = Math.sin(tilt), lx = -0.58, ly = -0.42, lz = 0.7;
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
      const i = y * d + x, nx = (x + 0.5 - d / 2) / R, ny = (y + 0.5 - d / 2) / R, rr = Math.sqrt(nx * nx + ny * ny);
      const a = clamp((1 - rr) * R + 1, 0, 1);
      B.a[i] = a * 255;
      if (a <= 0) continue;
      const q = rr > 0.999 ? 0.999 / rr : 1, sx = nx * q, sy = ny * q, sz = Math.sqrt(Math.max(0, 1 - sx * sx - sy * sy));
      const ux = sx * ct + sy * st, uy = -sx * st + sy * ct;      // the axis leans
      B.row[i] = Math.min(h - 1, Math.floor((Math.asin(clamp(uy, -1, 1)) / Math.PI + 0.5) * h));
      B.col[i] = (Math.atan2(sz, ux) / (Math.PI * 2) + 1) * w;
      const dot = sx * lx + sy * ly + sz * lz;
      B.lit[i] = dot;
      const hz = lz + 1, hl = Math.sqrt(lx * lx + ly * ly + hz * hz), s = Math.max(0, (sx * lx + sy * ly + sz * hz) / hl);
      B.spec[i] = Math.pow(s, 46);
      B.rim[i] = Math.pow(1 - sz, 3.1);
    }
    if (balls.size > 6) balls.delete(balls.keys().next().value);
    balls.set(key, B);
    return B;
  }
  // Fill `out` (RGBA, d by d) with the world turned to `turn` (0 to 1).
  function paint(S, d, turn, out) {
    const { w } = S, B = ball(d, w), air = S.look.air || ['#ffffff', 0], ar = rgb(isHex(air[0]) ? air[0] : '#ffffff'), ak = air[1];
    const spin = (turn || 0) * w, cspin = spin * 1.18, cr = S.cr, hasC = !!(S.look.cloud && S.look.cloud.n), gk = S.look.city ? 1 : 0.85;
    for (let i = 0, n = d * d; i < n; i++) {
      const j = i * 4, a = B.a[i];
      if (!a) { out[j + 3] = 0; continue; }
      const row = B.row[i] * w, fx = B.col[i] + spin, x0 = Math.floor(fx), t = fx - x0, p = row + (x0 % w), q = row + ((x0 + 1) % w);
      const p4 = p * 4, q4 = q * 4;
      let r = S.color[p4] + (S.color[q4] - S.color[p4]) * t, g = S.color[p4 + 1] + (S.color[q4 + 1] - S.color[p4 + 1]) * t, b = S.color[p4 + 2] + (S.color[q4 + 2] - S.color[p4 + 2]) * t;
      const dot = B.lit[i], day = step(-0.14, 0.34, dot), lum = 0.035 + day * (0.42 + Math.max(0, dot) * 0.78);
      const sh = S.color[p4 + 3] ? B.spec[i] * 150 : 0;
      r = r * lum + sh; g = g * lum + sh; b = b * lum + sh;
      if (hasC) {
        const cx = Math.floor(B.col[i] + cspin) % w, cv = S.cloud[row + cx] / 255;
        // The clouds' own shadow, a little way towards the light.
        const sd = S.cloud[row + ((cx + w - 3) % w)] / 255, k = 1 - sd * 0.22 * (1 - cv);
        r *= k; g *= k; b *= k;
        if (cv > 0) { r += (cr[0] * lum - r) * cv; g += (cr[1] * lum - g) * cv; b += (cr[2] * lum - b) * cv; }
      }
      const p3 = p * 3, night = (1 - day * 0.86) * gk;
      r += S.glow[p3] * night; g += S.glow[p3 + 1] * night; b += S.glow[p3 + 2] * night;
      const rim = B.rim[i] * ak * (0.12 + day * 0.95);
      r += (ar[0] - r * 0.4) * rim; g += (ar[1] - g * 0.4) * rim; b += (ar[2] - b * 0.4) * rim;
      out[j] = r; out[j + 1] = g; out[j + 2] = b; out[j + 3] = a;
    }
    return out;
  }

  // ── On a canvas ───────────────────────────────────────────────────────
  // Rocks for an asteroid field: lumps of noise, lit from the same side.
  function rock(lk, d, seed) {
    const N = makeNoise(seed), land = lk.land.map(rgb), out = new Uint8ClampedArray(d * d * 4), R = d / 2 * 0.72, o = (seed % 97) + 3, c = [0, 0, 0];
    const edge = [];
    for (let k = 0; k < 128; k++) { const a = k / 128 * Math.PI * 2; edge.push(R * (1 + N.fbm(Math.cos(a) * 1.1 + o, Math.sin(a) * 1.1, o, 4) * 0.75)); }
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
      const dx = x + 0.5 - d / 2, dy = y + 0.5 - d / 2, a = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) * 128, e0 = edge[Math.floor(a) % 128], e = e0 + (edge[(Math.floor(a) + 1) % 128] - e0) * (a % 1);
      const rr = Math.hypot(dx, dy) / e, cov = clamp((1 - rr) * e + 0.5, 0, 1);
      if (!cov) continue;
      const nx = dx / e, ny = dy / e, nz = Math.sqrt(Math.max(0, 1 - Math.min(1, rr * rr)));
      const q = 3.1, b = 0.09, n0 = N.fbm(nx * q + o, ny * q, nz * q, 5), gx = N.fbm(nx * q + b + o, ny * q, nz * q, 5) - n0, gy = N.fbm(nx * q + o, ny * q + b, nz * q, 5) - n0;
      const lit = Math.max(0, (nx - gx * 5) * -0.58 + (ny - gy * 5) * -0.42 + nz * 0.7);
      ramp(land, 0.5 + n0 * 1.2, c);
      const l = 0.05 + lit * 1.05, j = (y * d + x) * 4;
      out[j] = c[0] * l; out[j + 1] = c[1] * l; out[j + 2] = c[2] * l; out[j + 3] = cov * 255;
    }
    return out;
  }
  const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
  function put(d, fill) {
    const c = newCanvas(d), x = c.getContext('2d'), im = x.createImageData(d, d);
    fill(im.data);
    x.putImageData(im, 0, 0);
    return c;
  }
  function asteroids(x, size, lk) {
    const r = random(lk.seed), n = size < 90 ? 7 : 15, list = [];
    for (let i = 0; i < n; i++) {
      const big = i === n - 1, a = r() * Math.PI * 2, q = big ? 0.06 : 0.12 + Math.pow(r(), 0.6) * 0.36;
      list.push({ x: 0.5 + Math.cos(a) * q * 1.05, y: 0.5 + Math.sin(a) * q * 0.8, s: big ? 0.42 : 0.05 + Math.pow(r(), 2) * 0.17, t: r() });
    }
    list.forEach((o, i) => {
      const d = Math.max(4, Math.round(o.s * size));
      x.drawImage(put(d, out => out.set(rock(lk, d, lk.seed + i * 7919))), Math.round(o.x * size - d / 2), Math.round(o.y * size - d / 2));
    });
  }
  // A space station: a lit wheel, or a spindle with docking rings, by seed.
  function station(x, S, lk) {
    const r = random(lk.seed), wheel = lk.wheel != null ? lk.wheel : r() < 0.4, [dark, mid, pale] = lk.land, C = S / 2, lamp = lk.lamp || '#ffd98a';
    x.save();
    x.translate(C, C);
    x.rotate(-0.22);
    const metal = (x0, x1) => { const g = x.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, pale); g.addColorStop(0.35, mid); g.addColorStop(1, '#161b21'); return g; };
    const lamps = (n, put1) => { x.fillStyle = lamp; for (let i = 0; i < n; i++) if (r() < 0.72) put1(i / n); };
    const u = S / 100, dot = Math.max(0.6, u * 0.62);
    const ringAt = (y, rx, ry, t) => {
      for (const half of [0, 1]) {
        x.beginPath(); x.ellipse(0, y, rx, ry, 0, half ? 0 : Math.PI, half ? Math.PI : Math.PI * 2);
        x.lineWidth = t; x.strokeStyle = half ? metal(-rx, rx) : dark; x.stroke();
        if (half) { x.lineWidth = Math.max(0.5, t * 0.12); x.strokeStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.ellipse(0, y - t * 0.42, rx, ry, 0, Math.PI * 0.1, Math.PI * 0.8); x.stroke(); }
        else if (ringAt.mid) ringAt.mid();
      }
      lamps(Math.round(rx / u * 1.2), t1 => { const a = Math.PI * (0.04 + t1 * 0.92); x.fillRect(Math.cos(a) * rx - dot / 2, y + Math.sin(a) * ry - dot / 2, dot, dot); });
    };
    const hull = (w, y0, y1, taper) => {
      x.beginPath(); x.moveTo(-w * taper, y0); x.lineTo(w * taper, y0); x.lineTo(w, (y0 + y1) / 2); x.lineTo(w * taper, y1); x.lineTo(-w * taper, y1); x.lineTo(-w, (y0 + y1) / 2); x.closePath();
      x.fillStyle = metal(-w, w); x.fill();
      x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = Math.max(0.5, u * 0.3);
      for (let y = y0 + 3 * u; y < y1; y += 4 * u) { x.beginPath(); x.moveTo(-w, y); x.lineTo(w, y); x.stroke(); }
      lamps(Math.round((y1 - y0) * w / (u * u) / 22), t => x.fillRect((r() * 1.6 - 0.8) * w * taper, y0 + t * (y1 - y0), dot, dot));
    };
    if (wheel) {
      ringAt.mid = () => {
        x.strokeStyle = mid; x.lineWidth = 2.4 * u;
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 38 * u, Math.sin(a) * 14 * u); x.stroke(); }
        hull(7 * u, -13 * u, 13 * u, 0.5);
      };
      ringAt(0, 39 * u, 14.5 * u, 8 * u);
      ringAt.mid = null;
    } else {
      ringAt.mid = null;
      hull(5 * u, -42 * u, -14 * u, 0.4);
      hull(10 * u, -18 * u, 20 * u, 0.6);
      hull(4 * u, 16 * u, 43 * u, 0.5);
      ringAt(-13 * u, 22 * u, 6 * u, 3.6 * u);
      ringAt(6 * u, 34 * u, 9.5 * u, 5 * u);
      ringAt(22 * u, 15 * u, 4 * u, 3 * u);
    }
    x.restore();
  }
  function ringArc(x, C, R, rg, front) {
    x.save();
    x.translate(C, C);
    x.rotate(-0.36);
    const [r, g, b] = rgb(rg.color), tilt = rg.tilt || 0.22, n = 26;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), rad = R * (rg.in + (rg.out - rg.in) * t), a = (0.2 + 0.55 * Math.abs(Math.sin(i * 2.4 + rg.in * 9))) * (t < 0.04 || t > 0.97 ? 0.4 : 1) * (Math.abs(t - 0.62) < 0.03 ? 0.15 : 1);
      x.beginPath();
      x.ellipse(0, 0, rad, rad * tilt, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
      x.strokeStyle = `rgba(${r},${g},${b},${(a * (front ? 0.95 : 0.6)).toFixed(3)})`;
      x.lineWidth = R * (rg.out - rg.in) / n * 1.25;
      x.stroke();
    }
    x.restore();
  }
  // One whole picture into ctx, `size` pixels square, over whatever is there.
  function draw(x, size, lk, S, turn, buf) {
    if (lk.shape === 'asteroids') { asteroids(x, size, lk); return; }
    if (lk.shape === 'station') { station(x, size, lk); return; }
    const d = Math.round(size * (lk.ring ? 0.56 : 0.84)) & ~1, C = size / 2, R = d / 2;
    // The air's glow, outside the edge of the world.
    const air = lk.air || ['#ffffff', 0];
    if (air[1]) {
      const [r, g, b] = rgb(air[0]), gl = x.createRadialGradient(C - R * 0.1, C - R * 0.08, R * 0.92, C - R * 0.06, C - R * 0.05, R * 1.14);
      gl.addColorStop(0, `rgba(${r},${g},${b},${0.5 * air[1]})`); gl.addColorStop(0.45, `rgba(${r},${g},${b},${0.13 * air[1]})`); gl.addColorStop(1, `rgba(${r},${g},${b},0)`);
      x.fillStyle = gl; x.fillRect(0, 0, size, size);
    }
    if (lk.ring) ringArc(x, C, R, lk.ring, false);
    const c = buf && buf.width === d ? buf : newCanvas(d), bx = c.getContext('2d'), im = c._im && c._im.width === d ? c._im : (c._im = bx.createImageData(d, d));
    paint(S, d, turn, im.data);
    bx.putImageData(im, 0, 0);
    x.drawImage(c, Math.round(C - R), Math.round(C - R));
    if (lk.ring) ringArc(x, C, R, lk.ring, true);
    if (lk.moon) {
      const m = lk.moon, md = Math.max(4, Math.round(m.r * size * 2)), mx = C + m.x * R * 1.12, my = C + m.y * R * 1.12;
      const key = size + ':' + md;
      if (lk._moonKey !== key) {
        const ml = { seed: lk.seed + 11, land: [tint(m.color, () => 0.2), m.color, tint(m.color, () => 0.9)], rough: 2, craters: 4, air: [m.color, 0.1] };
        lk._moon = put(md, out => paint(surface(ml, 128), md, 0.1, out)); lk._moonKey = key;
      }
      x.drawImage(lk._moon, Math.round(mx - md / 2), Math.round(my - md / 2));
    }
    return c;
  }

  // Surfaces already painted, newest last.
  const done = new Map();
  const keepSurface = (k, S) => { done.delete(k); done.set(k, S); if (done.size > 10) done.delete(done.keys().next().value); return S; };
  // A world on the page, turning. Gives a function that stops it.
  const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mount(canvas, world, opts) {
    const lk = look(world), o = opts || {}, css = o.size || canvas.clientWidth || 240, dpr = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
    const size = Math.round(css * dpr), x = canvas.getContext('2d');
    if (canvas._stop) canvas._stop();
    canvas.width = canvas.height = size;
    let live = true, raf = 0, last = 0, buf = null, turn = (lk.turn || 0);
    const key = lk.name + '|' + lk.type;
    const flat = !!lk.shape;
    let S = flat ? null : done.get(key) || soften(surface(lk, 192), 512), next = null;
    const show = () => { x.clearRect(0, 0, size, size); buf = draw(x, size, lk, S, turn, buf) || null; };
    show();
    if (flat) { canvas._stop = () => {}; return canvas._stop; }
    if (S.w < 1024) next = makeSurface(lk, css * dpr > 300 ? 1024 : 768);
    const calm = still();
    const frame = t => {
      if (!live) return;
      if (!canvas.isConnected) { live = false; return; }
      raf = requestAnimationFrame(frame);
      if (next) {
        const until = performance.now() + 9;
        while (next.done < next.h && performance.now() < until) paintRows(next, next.done, Math.min(next.h, next.done + 4));
        if (next.done >= next.h) { S = keepSurface(key, next); next = null; show(); if (calm) { live = false; cancelAnimationFrame(raf); return; } }
      } else if (calm) { live = false; return; }
      if (calm || t - last < 40) return;       // 25 pictures a second is plenty
      turn = (turn + Math.min(120, last ? t - last : 40) / 90000) % 1;
      last = t;
      show();
    };
    raf = requestAnimationFrame(frame);
    canvas._stop = () => { live = false; cancelAnimationFrame(raf); };
    return canvas._stop;
  }

  // Small still worlds for the map. Painted a few at a time when asked for:
  // null until it is ready, then `ready` is called so the map can redraw.
  const thumbs = new Map(), queue = [];
  let working = false, tellReady = null;
  function work() {
    const until = performance.now() + 7;
    while (queue.length && performance.now() < until) {
      const w = queue.shift(), lk = look(w), c = newCanvas(96);
      draw(c.getContext('2d'), 96, lk, lk.shape ? null : surface(lk, 160), lk.turn || 0);
      thumbs.set(w.name + '|' + (w.type || w.kind || ''), c);
    }
    if (queue.length) setTimeout(work, 16); else working = false;
    if (tellReady) tellReady();
  }
  function thumb(world, ready) {
    const k = world.name + '|' + (world.type || world.kind || '');
    if (thumbs.has(k)) return thumbs.get(k);
    thumbs.set(k, null);
    if (ready) tellReady = ready;
    queue.push(world);
    if (!working) { working = true; setTimeout(work, 0); }
    return null;
  }

  // The looks a player may give a place of their own, in the order the
  // picker shows them: [type, what it is called].
  const LOOKS = [['temperate', 'Temperate'], ['grass', 'Grassland'], ['forest', 'Forest'], ['jungle', 'Jungle'], ['swamp', 'Swamp'],
    ['ocean', 'Ocean'], ['desert', 'Desert'], ['ice', 'Ice'], ['lava', 'Volcanic'], ['rock', 'Barren rock'], ['gas', 'Gas giant'],
    ['city', 'City world'], ['toxic', 'Toxic'], ['dark', 'Shadow world'], ['crystal', 'Crystal'], ['salt', 'Salt flats'],
    ['fungal', 'Fungal'], ['asteroid', 'Asteroid field'], ['station', 'Space station']];
  const lookName = type => (LOOKS.find(l => l[0] === type) || [])[1] || '';
  // A small still picture of one look on a canvas, for the picker: the world
  // a place of that name and type would be. Painted once, then kept.
  const samples = new Map();
  function swatch(canvas, type, name) {
    const who = String(name || '').trim() || 'Sample world', k = type + '|' + who.toLowerCase();
    let pic = samples.get(k);
    if (!pic) {
      const lk = look({ name: who, type });
      pic = newCanvas(128);
      draw(pic.getContext('2d'), 128, lk, lk.shape ? null : surface(lk, 160), lk.turn || 0);
      if (samples.size > 240) samples.clear();
      samples.set(k, pic);
    }
    const x = canvas.getContext('2d');
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.drawImage(pic, 0, 0, canvas.width, canvas.height);
  }

  return { look, surface, soften, paint, draw, mount, thumb, swatch, hash, random, makeNoise, TYPES, LOOKS, lookName };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = PlanetArt;
