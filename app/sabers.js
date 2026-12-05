'use strict';
// ── Lightsabers ─────────────────────────────────────────────────────────
// The app's on/off switches are lightsabers: one of the owner's hilt drawings
// (data/hilts.js), a blade that ignites for on and retracts for off, and a
// kyber crystal with two colours: Primary for most of the blade, Secondary
// for its core. Either can be Black. One blade effect runs on every lit blade.
// All of it belongs to the character (state.crystal, state.crystal2 and
// state.saber), and the Lightsaber tab in Settings changes it. The look lives
// in style.css under "Lightsaber switches".
const Sabers = (() => {
  const HILTS = (typeof window !== 'undefined' && window.SW_HILTS || []).slice();
  // One special hilt with its own flat blade: glowing edges, an angled tip.
  HILTS.push({ id: 'special-01', name: 'Special 01', w: 200, h: 56, ax: 0.845, ay: 0.5,
    svg: (typeof window !== 'undefined' && window.SW_SPECIAL_HILT) || '', blade: 'dark' });
  const GROUPS = [['minimalist', 'Minimalist'], ['exotic', 'Exotic'], ['classic', 'Classic'], ['vintage', 'Vintage'], ['special', 'Special']];
  const DEFAULT_HILT = 'minimalist-01';

  // [key, colour, hex, the crystal's name]. The names are the owner's own.
  const CRYSTALS = [
    ['blue',   'Blue',       '#3f9cff', 'Kenobi’s Valor'],
    ['green',  'Green',      '#3ee06e', 'Qui-Gon’s Conviction'],
    ['purple', 'Purple',     '#b065ff', 'Windu’s Resolve'],
    ['yellow', 'Yellow',     '#ffd23f', 'Rey’s Entitlement'],
    ['gold',   'Gold',       '#e8ad3a', 'Lowbacca’s Fellowship'],
    ['orange', 'Orange',     '#ff8c2a', 'Cal’s Resilience'],
    ['white',  'White',      '#ffffff', 'Ahsoka’s Compassion'],
    ['silver', 'Silver',     '#c3cbd6', 'Horn’s Ingenuity'],
    ['red',    'Red',        '#ff3030', 'Vader’s Redemption'],
    ['pink',   'Pink',       '#ff1dce', 'Mara’s Independence'],
    ['black',  'Black',      '#0a0b0e', 'Vizsla’s Legacy'],
    ['aqua',   'Aquamarine', '#66f1c2', 'Marek’s Sacrifice'],
  ];
  const KEYS = CRYSTALS.map(c => c[0]);
  // Pairs to try in one tap: [name, primary, secondary].
  const PAIRS = [['Classic', 'blue', 'white'], ['Hollow core', 'red', 'black'], ['Night edge', 'black', 'white'],
    ['Ember', 'orange', 'yellow'], ['Toxic', 'green', 'purple'], ['Void', 'black', 'black']];
  const EFFECTS = [
    ['steady',   'Steady',     'A still blade.'],
    ['shimmer',  'Shimmer',    'A fast, faint flicker.'],
    ['pulse',    'Slow pulse', 'A slow breath: the glow round the edges swells and settles while the core stays bright.'],
    ['unstable', 'Unstable',   'Ragged edges that crackle and twitch.'],
    ['flow',     'Flowing',    'A plasma torch: flame licks along the blade toward the tip round a steady core.'],
    ['sputter',  'Sputter',    'Now and then the blade cuts out for a split second.'],
  ];
  // Hilt length in pixels at each size.
  const SIZES = [['s', 'Small', 44], ['m', 'Medium', 60], ['l', 'Large', 84]];
  const BEAM = 0.133333, BEAM_MIN = 0.025, BEAM_MAX = 0.2;   // blade thickness, as a share of the hilt length

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const crystal = k => CRYSTALS.find(c => c[0] === k) || null;
  const hiltOf = id => HILTS.find(h => h.id === id) || HILTS.find(h => h.id === DEFAULT_HILT) || HILTS[0];

  // The character's lightsaber, with anything missing or unknown set right.
  // Primary '' follows the skin's accent colour.
  function look(state) {
    const s = state || {}, sb = s.saber && typeof s.saber === 'object' ? s.saber : {};
    return {
      p: KEYS.includes(s.crystal) ? s.crystal : '',
      s: KEYS.includes(s.crystal2) ? s.crystal2 : 'white',
      hilt: hiltOf(sb.hilt).id,
      fx: EFFECTS.some(e => e[0] === sb.fx) ? sb.fx : 'steady',
      size: SIZES.some(z => z[0] === sb.size) ? sb.size : 'm',
      beam: sb.beam >= BEAM_MIN && sb.beam <= BEAM_MAX ? +sb.beam : BEAM,
    };
  }
  // Puts the stored values right on the state itself (load and cloud pulls).
  function normalise(s) {
    const l = look(s);
    s.crystal = l.p;
    s.crystal2 = l.s;
    s.saber = { hilt: l.hilt, fx: l.fx, size: l.size, beam: l.beam };
    return s;
  }
  function label(k) { const c = crystal(k); return c ? `${c[3]}, ${c[1].toLowerCase()}` : 'Match the skin'; }

  // ── Effects that need a nudge from script ──────────────────────────────
  // Unstable re-seeds its noise a few times a second; Flowing slides its
  // flame's noise toward the tip. Both pause while the page is hidden.
  let timer = null, timerFx = '';
  const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function runFx(fx) {
    if (fx === timerFx && timer) return;
    clearInterval(timer); timer = null; timerFx = fx;
    if (still() || typeof document === 'undefined') return;
    if (fx === 'unstable') {
      timer = setInterval(() => {
        if (document.hidden) return;
        const seed = String(1 + Math.floor(Math.random() * 999));
        document.querySelectorAll('.sb-unstable-noise').forEach(t => t.setAttribute('seed', seed));
      }, 90);
    } else if (fx === 'flow') {
      let x = 0;
      timer = setInterval(() => {
        if (document.hidden) return;
        x = (x + 1.4) % 40;
        document.querySelectorAll('.sb-plasma-drift').forEach(o => o.setAttribute('dx', x.toFixed(1)));
      }, 33);
    }
  }
  // The filters the effects use, put on the page once.
  function defs() {
    if (document.getElementById('sb-defs')) return;
    const box = document.createElement('div');
    box.innerHTML = `<svg id="sb-defs" width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false">
      <filter id="sb-unstable" x="-5%" y="-700%" width="110%" height="1500%" color-interpolation-filters="sRGB">
        <feTurbulence class="sb-unstable-noise" type="fractalNoise" baseFrequency="0.05 0.45" numOctaves="2" seed="1" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <filter id="sb-unstable-spike" x="-60%" y="-60%" width="220%" height="220%" color-interpolation-filters="sRGB">
        <feTurbulence class="sb-unstable-noise" type="fractalNoise" baseFrequency="0.3" numOctaves="2" seed="1" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <filter id="sb-plasma" x="-100%" y="-300%" width="215%" height="700%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.05 0.11" numOctaves="2" seed="4" stitchTiles="stitch" x="0" y="-80" width="40" height="160" result="t"/>
        <feTile in="t" result="a"/>
        <feOffset class="sb-plasma-drift" in="a" dx="0" x="0" y="-80" width="40" height="160" result="b"/>
        <feTile in="b" result="m"/>
        <feDisplacementMap in="SourceGraphic" in2="m" scale="8" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feGaussianBlur in="d" stdDeviation="1" result="g"/>
        <feMerge><feMergeNode in="g"/><feMergeNode in="d"/></feMerge>
      </filter>
      <filter id="sb-plasma-flat" x="-100%" y="-300%" width="215%" height="700%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.05 0.11" numOctaves="2" seed="4" stitchTiles="stitch" x="0" y="-80" width="40" height="160" result="t"/>
        <feTile in="t" result="a"/>
        <feOffset class="sb-plasma-drift" in="a" dx="0" x="0" y="-80" width="40" height="160" result="b"/>
        <feTile in="b" result="m0"/>
        <feColorMatrix in="m0" type="matrix" values="0 0 0 0 0.5  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="m"/>
        <feDisplacementMap in="SourceGraphic" in2="m" scale="8" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feGaussianBlur in="d" stdDeviation="0.6 0.5" result="g"/>
        <feMerge><feMergeNode in="g"/><feMergeNode in="d"/></feMerge>
      </filter></svg>`;
    document.body.appendChild(box.firstElementChild);
  }

  // Puts the character's lightsaber on the page: the crystal colours, the
  // effect, the size and blade width. Every switch reads these.
  function apply(state) {
    if (typeof document === 'undefined') return;
    const l = look(state), root = document.documentElement, st = root.style;
    defs();
    st.setProperty('--kp', l.p ? crystal(l.p)[2] : 'var(--accent)');
    st.setProperty('--ks', crystal(l.s)[2]);
    root.classList.toggle('kp-black', l.p === 'black');
    root.classList.toggle('ks-black', l.s === 'black');
    root.dataset.bladeFx = l.fx;
    st.setProperty('--saber-w', SIZES.find(z => z[0] === l.size)[2] + 'px');
    st.setProperty('--beam', String(l.beam));
    runFx(l.fx);
    // Switches drawn with another hilt take the character's.
    document.querySelectorAll('.saber[data-hilt]:not([data-hilt-own])').forEach(b => { if (b.dataset.hilt !== l.hilt) dress(b, hiltOf(l.hilt)); });
  }

  // ── One switch ─────────────────────────────────────────────────────────
  // Each switch starts its effect at a different point, so they don't all
  // pulse or sputter in step.
  let nth = 0;
  // The Minimalist grips are drawn thicker than the rest, so each is scaled
  // down evenly until its grip matches the Exotic set's.
  const squash = h => h.scale || (h.slim ? Math.min(1, 0.14 / h.g) : 1);
  const styleOf = (h, d) => `--ax:${h.ax};--ay:${h.ay};--ratio:${(h.h / h.w).toFixed(4)};--s:${squash(h).toFixed(3)};--d:${d}` +
    (h.cross ? `;--cx:${h.cross.x};--cy1:${h.cross.y1};--cy2:${h.cross.y2};--xw:${h.cross.w};--xl:${h.cross.len};--xu:${h.cross.up};--xd:${h.cross.down}` : '') +
    (h.back ? `;--bx:${h.back.x};--bw:${h.back.w};--bh:${h.back.h};--bc:${h.back.clip}` : '');
  // Crackle along the inside of the special blade's edges: a jagged line,
  // the same every time.
  function crackle(from, to, edgeY, depth, seed) {
    let r = seed; const pts = [];
    const rand = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    for (let x = from; x <= to; x += 0.9) {
      const j = rand() < 0.22 ? depth * (0.6 + rand() * 0.9) : depth * rand() * 0.45;
      pts.push(`${x.toFixed(1)},${(edgeY + j).toFixed(2)}`);
    }
    return pts.join(' ');
  }
  const DARK_BLADE = '<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">' +
    '<polygon class="db-flame" points="0,-0.4 103,-0.4 103.6,0 85.9,10.4 0,10.4"/>' +
    '<polygon class="db-body" points="0,0.8 100,0.8 86,9.2 0,9.2" stroke-width="1.3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' +
    `<polyline class="db-crack" points="${crackle(1, 97, 1.3, 1.1, 7)}" fill="none" stroke-width="0.8" vector-effect="non-scaling-stroke"/>` +
    `<polyline class="db-crack" points="${crackle(1, 85, 8.7, -1.7, 31)}" fill="none" stroke-width="0.8" vector-effect="non-scaling-stroke"/></svg>`;
  const SIDE = '<span class="saber-fl"><i></i></span><span class="saber-beam"></span>';
  const pic = h => h.svg || `<img src="${h.src}" alt="" draggable="false">`;
  const artHtml = h => '<span class="saber-art" aria-hidden="true">' +
    `<span class="saber-blade"><span class="saber-beam">${h.blade === 'dark' ? DARK_BLADE : ''}</span></span>` +
    (h.back ? `<span class="saber-bb">${SIDE}</span>` : '') +
    (h.cross ? `<span class="saber-xb up">${SIDE}</span><span class="saber-xb down">${SIDE}</span>` : '') +
    `<span class="saber-hilt">${pic(h)}${h.dot ? `<i class="saber-dot" style="--dx:${h.dot.x};--dy:${h.dot.y};--dd:${h.dot.d};--dc:${h.dot.c}"></i>` : ''}</span></span>`;
  const kinds = h => `${h.over ? ' saber-over' : ''}${h.back ? ' saber-back' : ''}${h.blade === 'dark' ? ' saber-dark' : ''}`;
  // A switch: a real button that says "switch, on" or "switch, off" to a
  // screen reader. attrs: extra attributes (data-* for the caller's handler).
  // hilt: draw this hilt for good instead of the character's (the picker).
  function switchHtml(state, { on, label: name, attrs = '', hilt, cls = '' }) {
    const h = hilt ? hiltOf(hilt) : hiltOf(look(state).hilt);
    const d = ((nth++ * 0.618) % 1).toFixed(3);
    return `<button type="button" class="saber${kinds(h)}${cls ? ' ' + cls : ''}" role="switch" aria-checked="${!!on}" aria-label="${esc(name)}"` +
      ` data-hilt="${h.id}"${hilt ? ' data-hilt-own' : ''} style="${styleOf(h, d)}" ${attrs}>` +
      `${artHtml(h)}</button>`;
  }
  // Swap a switch's drawing, keeping whether it is on.
  function dress(btn, h) {
    const d = btn.style.getPropertyValue('--d') || '0';
    btn.dataset.hilt = h.id;
    btn.classList.toggle('saber-over', !!h.over);
    btn.classList.toggle('saber-dark', h.blade === 'dark');
    btn.classList.toggle('saber-back', !!h.back);
    btn.setAttribute('style', styleOf(h, d));
    const art = btn.querySelector('.saber-art');
    if (art) art.outerHTML = artHtml(h);
  }
  function setOn(btn, on) {
    btn.setAttribute('aria-checked', String(!!on));
  }
  // The sound of a switch flipping: the blade igniting or retracting, or a
  // plain click while Settings > Display has the lightsabers switched off
  // (html.plain-switches). keep: a switch that stays a lightsaber regardless.
  function flipSound(on, keep) {
    const plain = typeof document !== 'undefined' && document.documentElement.classList.contains('plain-switches');
    return plain && !keep ? 'toggle' : on ? 'ignite' : 'retract';
  }

  // ── The Lightsaber tab in Settings ─────────────────────────────────────
  function swatch(role, key, cur) {
    const c = crystal(key), on = cur === key;
    const name = role === 'p' ? 'Primary' : 'Secondary';
    if (!c) return `<button type="button" class="crystal skin${on ? ' on' : ''}" data-sb-p="" style="--c:var(--accent)" aria-pressed="${on}" aria-label="${name}: match the skin" title="Match the skin"><i></i></button>`;
    return `<button type="button" class="crystal${key === 'black' ? ' black' : ''}${on ? ' on' : ''}" data-sb-${role}="${key}" style="--c:${c[2]}" aria-pressed="${on}" aria-label="${name}: ${esc(label(key))}" title="${esc(label(key))}"><i></i></button>`;
  }
  const crystalNote = l => `Primary <b>${esc(l.p ? crystal(l.p)[3] : 'the skin’s colour')}</b>${l.p ? ` (${crystal(l.p)[1].toLowerCase()})` : ''} &middot; Core <b>${esc(crystal(l.s)[3])}</b> (${crystal(l.s)[1].toLowerCase()})`;
  const beamPx = l => {
    const px = Math.max(1.5, SIZES.find(z => z[0] === l.size)[2] * l.beam);
    return `${px.toFixed(1).replace(/\.0$/, '')} px${Math.abs(l.beam - BEAM) < 0.002 ? ' (default)' : ''}`;
  };
  function paneHtml(state) {
    const l = look(state);
    const seg = (attr, rows, cur) => `<div class="view-toggle sb-seg">${rows.map(([k, name]) =>
      `<button type="button" class="view-mode-btn${k === cur ? ' active' : ''}" data-sb-${attr}="${k}" aria-pressed="${k === cur}">${name}</button>`).join('')}</div>`;
    const hilts = GROUPS.map(([g, name]) => {
      const list = HILTS.filter(h => h.id.startsWith(g + '-'));
      return list.length ? `<div class="sb-group-name">${name}</div><div class="sb-hilts">${list.map(h =>
        `<button type="button" class="sb-hilt${h.id === l.hilt ? ' on' : ''}" data-sb-hilt="${h.id}" aria-pressed="${h.id === l.hilt}" aria-label="${esc(h.name)}" title="${esc(h.name)}">` +
        `<span class="sb-hilt-pic" style="--ratio:${(h.h / h.w).toFixed(4)};--s:${squash(h).toFixed(3)}">${pic(h)}</span><span class="sb-hilt-num">${esc(h.name.split(' ').pop())}</span></button>`).join('')}</div>` : '';
    }).join('');
    return `
          <div class="sb-preview">
            <div class="fx-row-text"><span class="fx-row-name" id="sb-hilt-name">${esc(hiltOf(l.hilt).name)}</span><span class="fx-row-note">Every on/off switch in the app is this lightsaber. Tap it to try it.</span></div>
            ${switchHtml(state, { on: true, label: 'Preview', attrs: 'data-sb-preview', cls: 'saber-keep' })}
          </div>
          <div class="settings-section-label">Kyber crystal</div>
          <div class="sb-crystals">
            <span class="sb-lbl">Primary<small>Most of the blade</small></span>
            <div class="crystal-row">${swatch('p', '', l.p)}${KEYS.map(k => swatch('p', k, l.p)).join('')}</div>
            <span class="sb-lbl">Secondary<small>The core</small></span>
            <div class="crystal-row">${KEYS.map(k => swatch('s', k, l.s)).join('')}</div>
          </div>
          <div class="view-toggle-note" id="sb-crystal-note">${crystalNote(l)}</div>
          <div class="sb-pairs">${PAIRS.map(([name, p, s]) =>
            `<button type="button" class="btn btn-secondary btn-sm sb-pair${l.p === p && l.s === s ? ' on' : ''}" data-sb-pair="${p}/${s}" aria-pressed="${l.p === p && l.s === s}" title="${crystal(p)[1]} with a ${crystal(s)[1].toLowerCase()} core">` +
            `<b><i style="--c:${crystal(p)[2]}"></i><i style="--c:${crystal(s)[2]}"></i></b>${name}</button>`).join('')}</div>
          <div class="view-toggle-note">The crystal colours the blade only. Match the skin gives the blade the skin’s own colour.</div>
          <div class="settings-section-label">Blade</div>
          <div class="fx-row"><div class="fx-row-text"><span class="fx-row-name">Effect</span><span class="fx-row-note" id="sb-fx-note">${esc(EFFECTS.find(e => e[0] === l.fx)[2])}</span></div></div>
          ${seg('fx', EFFECTS, l.fx)}
          <div class="fx-row"><div class="fx-row-text"><span class="fx-row-name">Size</span><span class="fx-row-note">How long the switches are drawn</span></div>${seg('size', SIZES, l.size)}</div>
          <div class="fx-row"><div class="fx-row-text"><span class="fx-row-name">Blade width</span><span class="fx-row-note" id="sb-beam-out">${beamPx(l)}</span></div>
            <input type="range" class="sb-beam" id="sb-beam" min="${BEAM_MIN}" max="${BEAM_MAX}" step="0.0083333" value="${l.beam}" aria-label="Blade width"></div>
          <div class="settings-section-label">Hilt</div>
          ${hilts}`;
  }
  // The Settings handler hands clicks and slider moves here. Returns true when
  // one was the Lightsaber tab's. save(): store the character.
  function onClick(e, state, save) {
    const t = e.target;
    const pv = t.closest('[data-sb-preview]');
    if (pv) { setOn(pv, pv.getAttribute('aria-checked') !== 'true'); return 'preview'; }
    const p = t.closest('[data-sb-p]'), s = t.closest('[data-sb-s]'), pair = t.closest('[data-sb-pair]');
    const hilt = t.closest('[data-sb-hilt]'), fx = t.closest('[data-sb-fx]'), size = t.closest('[data-sb-size]');
    if (!p && !s && !pair && !hilt && !fx && !size) return false;
    normalise(state);
    if (p) state.crystal = p.dataset.sbP;
    if (s) state.crystal2 = s.dataset.sbS;
    if (pair) [state.crystal, state.crystal2] = pair.dataset.sbPair.split('/');
    if (hilt) state.saber.hilt = hilt.dataset.sbHilt;
    if (fx) state.saber.fx = fx.dataset.sbFx;
    if (size) state.saber.size = size.dataset.sbSize;
    normalise(state);
    save();
    sync(t.closest('[data-set-pane]') || document, state);
    return hilt ? 'hilt' : (p || s || pair) ? 'crystal' : 'blade';
  }
  function onInput(e, state, save) {
    if (e.target.id !== 'sb-beam') return false;
    normalise(state);
    state.saber.beam = +e.target.value;
    normalise(state);
    save();
    sync(e.target.closest('[data-set-pane]') || document, state);
    return true;
  }
  // Marks what is picked on the tab, after a change.
  function sync(pane, state) {
    const l = look(state);
    const mark = (sel, on) => pane.querySelectorAll(sel).forEach(b => { const v = on(b); b.classList.toggle(b.classList.contains('view-mode-btn') ? 'active' : 'on', v); b.setAttribute('aria-pressed', String(v)); });
    mark('[data-sb-p]', b => b.dataset.sbP === l.p);
    mark('[data-sb-s]', b => b.dataset.sbS === l.s);
    mark('[data-sb-pair]', b => b.dataset.sbPair === `${l.p}/${l.s}`);
    mark('[data-sb-hilt]', b => b.dataset.sbHilt === l.hilt);
    mark('[data-sb-fx]', b => b.dataset.sbFx === l.fx);
    mark('[data-sb-size]', b => b.dataset.sbSize === l.size);
    const q = id => pane.querySelector('#' + id);
    if (q('sb-crystal-note')) q('sb-crystal-note').innerHTML = crystalNote(l);
    if (q('sb-fx-note')) q('sb-fx-note').textContent = EFFECTS.find(x => x[0] === l.fx)[2];
    if (q('sb-beam-out')) q('sb-beam-out').textContent = beamPx(l);
    if (q('sb-hilt-name')) q('sb-hilt-name').textContent = hiltOf(l.hilt).name;
  }
  // A short line naming the crystal pair (lightsaber weapon cards).
  function crystalLine(state) {
    const l = look(state);
    return `${esc(l.p ? crystal(l.p)[3] : 'Match the skin')} &middot; core ${esc(crystal(l.s)[3])}`;
  }

  return { HILTS, CRYSTALS, KEYS, PAIRS, EFFECTS, SIZES, BEAM, look, normalise, label, apply, switchHtml, dress, setOn, flipSound, paneHtml, onClick, onInput, sync, crystalLine };
})();
if (typeof module !== 'undefined') module.exports = Sabers;
