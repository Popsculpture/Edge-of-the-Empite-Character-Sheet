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
  // Two more crystals and two more effects are earned, not picked: a Force and
  // Destiny character's end-of-session Morality roll that leaves them at 30 or
  // less bleeds one pair open, at 70 or more the other. Earned once, they stay
  // with the character (state.saberUnlocks) and stay hidden until then.
  const SECRET_CRYSTALS = [
    ['bled', 'Deep crimson', '#b0001f', 'Bled Crimson'],
    ['dawn', 'White gold',   '#ffd877', 'Dawnlight'],
  ];
  const SECRET_EFFECTS = [
    ['devour',   'Devour',   'A black core that drinks in the light around it.'],
    ['radiance', 'Radiance', 'A breathing halo, with motes of light rising off the blade.'],
  ];
  const UNLOCKS = { dark: { crystal: 'bled', fx: 'devour' }, light: { crystal: 'dawn', fx: 'radiance' } };
  const sides = state => Object.keys(UNLOCKS).filter(k => state && state.saberUnlocks && state.saberUnlocks[k]);
  const openKeys = state => KEYS.concat(sides(state).map(k => UNLOCKS[k].crystal));
  const allFx = () => EFFECTS.concat(SECRET_EFFECTS);
  const openFx = state => EFFECTS.concat(sides(state).map(k => SECRET_EFFECTS.find(e => e[0] === UNLOCKS[k].fx)));
  const fxOf = k => allFx().find(e => e[0] === k) || EFFECTS[0];
  // Gives the side a Morality score has just earned, if it is new: 'dark',
  // 'light' or ''. Call it after the end-of-session roll only.
  function unlock(state, score) {
    const side = score <= 30 ? 'dark' : score >= 70 ? 'light' : '';
    if (!side || sides(state).includes(side)) return '';
    state.saberUnlocks = { ...(state.saberUnlocks || {}), [side]: true };
    return side;
  }
  // What a side gives, in words.
  const reward = side => ({ crystal: SECRET_CRYSTALS.find(c => c[0] === UNLOCKS[side].crystal)[3], fx: fxOf(UNLOCKS[side].fx)[1] });
  // The core can be a Krayt dragon pearl instead: a pearl-white core with a
  // sheen that drifts along it, and the crystal turns translucent.
  const PEARL = ['clear', 'Pearl white', '#f6f2fa', 'Krayt Dragon Pearl'];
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
  const LEN = 0.95, LEN_MIN = 0.4, LEN_MAX = 2;               // blade length, as a share of the hilt length

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const crystal = k => CRYSTALS.concat(SECRET_CRYSTALS).find(c => c[0] === k) || null;
  const hiltOf = id => HILTS.find(h => h.id === id) || HILTS.find(h => h.id === DEFAULT_HILT) || HILTS[0];

  // The character's lightsaber, with anything missing or unknown set right.
  // An unknown or missing primary is blue (Kenobi’s Valor).
  function look(state) {
    const s = state || {}, sb = s.saber && typeof s.saber === 'object' ? s.saber : {};
    return {
      p: openKeys(s).includes(s.crystal) ? s.crystal : 'blue',
      s: openKeys(s).includes(s.crystal2) || s.crystal2 === PEARL[0] ? s.crystal2 : 'white',
      hilt: hiltOf(sb.hilt).id,
      fx: openFx(s).some(e => e[0] === sb.fx) ? sb.fx : 'steady',
      size: SIZES.some(z => z[0] === sb.size) ? sb.size : 'm',
      beam: sb.beam >= BEAM_MIN && sb.beam <= BEAM_MAX ? +sb.beam : BEAM,
      len: sb.len >= LEN_MIN && sb.len <= LEN_MAX ? +sb.len : LEN,
      pattern: Number.isInteger(sb.pattern) && sb.pattern >= 0 && sb.pattern < PATTERNS.length ? sb.pattern : 0,
    };
  }
  // Puts the stored values right on the state itself (load and cloud pulls).
  function normalise(s) {
    const l = look(s);
    s.crystal = l.p;
    s.crystal2 = l.s;
    s.saber = { hilt: l.hilt, fx: l.fx, size: l.size, beam: l.beam, len: l.len, pattern: l.pattern };
    if (s.moralSaber !== undefined) s.moralSaber = trackPicks(s);
    if (s.saberUnlocks !== undefined) s.saberUnlocks = Object.fromEntries(sides(s).map(k => [k, true]));
    return s;
  }
  function label(k) { const c = crystal(k); return `${c[3]}, ${c[1].toLowerCase()}`; }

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
        // The crystal's flame rises: its noise slides up one 4000-unit tile per lap.
        document.querySelectorAll('.kb-drift').forEach(o => o.setAttribute('dy', (-x * 100).toFixed(0)));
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
    st.setProperty('--kp', crystal(l.p)[2]);
    st.setProperty('--ks', l.s === PEARL[0] ? PEARL[2] : crystal(l.s)[2]);
    root.classList.toggle('kp-black', l.p === 'black');
    root.classList.toggle('ks-black', l.s === 'black');
    root.classList.toggle('ks-clear', l.s === PEARL[0]);
    root.dataset.bladeFx = l.fx;
    st.setProperty('--saber-w', SIZES.find(z => z[0] === l.size)[2] + 'px');
    st.setProperty('--beam', String(l.beam));
    st.setProperty('--blade', String(l.len));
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
  // The character's lightsaber as a drawing instead of a switch: lit, not a
  // control, and hidden from screen readers. A skin lays it under a heading.
  // It takes the character's hilt, colours and effect like any switch, and
  // stays a lightsaber when the switches are set to plain ones.
  function propHtml(state, cls = '', on = true) {
    const h = hiltOf(look(state).hilt);
    const d = ((nth++ * 0.618) % 1).toFixed(3);
    return `<span class="saber saber-keep saber-prop${kinds(h)}${cls ? ' ' + cls : ''}" aria-hidden="true" aria-checked="${!!on}"` +
      ` data-hilt="${h.id}" style="${styleOf(h, d)}">${artHtml(h)}</span>`;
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

  // ── The Morality track ─────────────────────────────────────────────────
  // The Force and Destiny skin's tracker has hilts of its own, picked apart
  // from the character's lightsaber (state.moralSaber), and two styles: a
  // light blade and a dark one clashing where the score stands, or one saber
  // that bleeds red or purifies white from the hilt up. Its blades are not
  // the player's to set. A pick left empty follows the character's hilt.
  // The special hilt has a flat blade of its own, so it is never offered.
  const TRACK_HILTS = HILTS.filter(h => h.blade !== 'dark');
  const TRACK_STYLES = [['clash', 'Clashing blades'], ['one', 'One saber']];
  const TRACK_NOTES = {
    clash: 'A light blade and a dark blade lock where your Morality stands.',
    one: 'One saber. Below 50 it bleeds red from the hilt up; above 50 it purifies white.',
  };
  const trackId = id => (TRACK_HILTS.some(h => h.id === id) ? id : '');
  let trackSlot = 'light';
  function trackPicks(state) {
    const m = (state && state.moralSaber) || {};
    return { style: m.style === 'one' ? 'one' : 'clash', light: trackId(m.light), dark: trackId(m.dark), one: trackId(m.one) };
  }
  // The same, with every empty pick filled in.
  function trackLook(state) {
    const p = trackPicks(state), mine = trackId(look(state).hilt) || DEFAULT_HILT;
    return { style: p.style, light: p.light || mine, dark: p.dark || mine, one: p.one || mine };
  }
  // How far the one saber has turned. At 50 it is the character's own crystal
  // colour, whatever that is: the bled part is told apart by its jagged,
  // crackling shape and the purified part by its warm halo, not by colour.
  function bleed(state, score) {
    const key = look(state).p;
    const v = Math.max(0, Math.min(100, +score));
    return { side: v < 50 ? 'bleed' : 'pure', reach: Math.abs(v - 50) / 50, key, mid: crystal(key)[2] };
  }
  // The bled part: two ragged blades, shown in turn so the edge crackles.
  // Coarser than the special blade's crackle: it has to read on a thin bar.
  const spikes = (y, out, seed) => {
    let r = seed; const pts = [];
    const rand = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    for (let x = 0, up = false; x < 100; x += 1.2 + rand() * 1.6, up = !up) pts.push(`${x.toFixed(1)},${(y + (up ? out * (0.35 + rand() * 0.65) : out * -0.1)).toFixed(2)}`);
    pts.push(`100,${y}`);
    return pts;
  };
  const ragged = seed => `<polygon points="${spikes(3, -4.6, seed).concat(spikes(7, 4.6, seed + 17).reverse()).join(' ')}"/>`;
  const BLED = () => '<i class="fd-bled">' + [5, 41].map(seed =>
    `<svg viewBox="0 -2 100 14" preserveAspectRatio="none">${ragged(seed)}<polyline points="${crackle(0, 100, 4.4, 1.6, seed + 3)}"/></svg>`).join('') + '</i>';
  const trackHilt = (id, cls) => {
    const h = hiltOf(id);
    return `<i class="sb-hilt-pic fd-hilt${cls}${h.over ? ' fd-hilt-over' : ''}" style="--ratio:${(h.h / h.w).toFixed(4)};--s:${squash(h).toFixed(3)};--ax:${h.ax};--ay:${h.ay}">${pic(h)}</i>`;
  };
  function trackHtml(state, score) {
    const t = trackLook(state), mark = (at, n) => `<u style="left:${at}%">${n}</u>`;
    if (t.style === 'clash') {
      return `${trackHilt(t.light, '')}<span class="fd-trk" style="--v:${score}%"><i class="fd-flare"></i>${mark(30, 30)}${mark(70, 70)}</span>${trackHilt(t.dark, ' fd-hilt-r')}`;
    }
    const b = bleed(state, score);
    const turning = b.reach > 0 && b.reach < 1;
    // 30 and 70 both stand two fifths of the way up, one on each side of 50.
    return `${trackHilt(t.one, '')}<span class="fd-trk fd-one fd-${b.side}${b.key === 'black' ? ' fd-black' : ''}" style="--v:${+(b.reach * 100).toFixed(1)}%;--mid:${b.mid}">` +
      `${b.side === 'bleed' ? BLED() : ''}${turning ? '<i class="fd-flare"></i>' : ''}${mark(40, b.side === 'bleed' ? 30 : 70)}</span>`;
  }
  function trackBody(state, score) {
    const picks = trackPicks(state);
    const slot = picks.style === 'one' ? 'one' : trackSlot;
    const seg = (attr, rows, cur, name) => `<div class="view-toggle sb-seg" role="group" aria-label="${name}">${rows.map(([k, n]) =>
      `<button type="button" class="view-mode-btn${k === cur ? ' active' : ''}" data-sb-${attr}="${k}" aria-pressed="${k === cur}">${n}</button>`).join('')}</div>`;
    const choice = (id, name, art, num) => `<button type="button" class="sb-hilt${id === picks[slot] ? ' on' : ''}" data-sb-mhilt="${id}" aria-pressed="${id === picks[slot]}" aria-label="${esc(name)}" title="${esc(name)}">${art}<span class="sb-hilt-num">${esc(num)}</span></button>`;
    const art = h => `<span class="sb-hilt-pic" style="--ratio:${(h.h / h.w).toFixed(4)};--s:${squash(h).toFixed(3)}">${pic(h)}</span>`;
    const mine = hiltOf(trackId(look(state).hilt) || DEFAULT_HILT);
    return `<div class="fx-row"><div class="fx-row-text"><span class="fx-row-name">Style</span><span class="fx-row-note">${TRACK_NOTES[picks.style]}</span></div>${seg('mstyle', TRACK_STYLES, picks.style, 'Track style')}</div>
            <div class="sb-track fd-clash" aria-hidden="true">${trackHtml(state, score)}</div>
            ${picks.style === 'clash' ? seg('mslot', [['light', 'Light end hilt'], ['dark', 'Dark end hilt']], slot, 'Which hilt to change') : '<div class="sb-group-name">Hilt</div>'}
            <div class="sb-hilts">${choice('', 'Same as my lightsaber', art(mine), 'Mine')}</div>
            ${GROUPS.map(([g, name]) => {
              const list = TRACK_HILTS.filter(h => h.id.startsWith(g + '-'));
              return list.length ? `<div class="sb-group-name">${name}</div><div class="sb-hilts">${list.map(h => choice(h.id, h.name, art(h), h.name.split(' ').pop())).join('')}</div>` : '';
            }).join('')}`;
  }
  // track: { score, open, hidden } for a character who has Morality, else null.
  const trackSection = (state, track) => !track ? '' :
    `<details class="sb-track-box" data-fd-row data-score="${+track.score}"${track.open ? ' open' : ''}${track.hidden ? ' hidden' : ''}>
            <summary class="settings-section-label">Morality track</summary>
            <div class="sb-track-body">${trackBody(state, +track.score)}</div>
          </details>`;
  function trackClick(t, state, save) {
    const style = t.closest('[data-sb-mstyle]'), slot = t.closest('[data-sb-mslot]'), hilt = t.closest('[data-sb-mhilt]');
    const box = t.closest('.sb-track-box');
    if (!box || (!style && !slot && !hilt)) return false;
    if (slot) trackSlot = slot.dataset.sbMslot;
    else {
      const picks = trackPicks(state);
      if (style) picks.style = style.dataset.sbMstyle;
      if (hilt) picks[picks.style === 'one' ? 'one' : trackSlot] = trackId(hilt.dataset.sbMhilt);
      state.moralSaber = picks;
      save();
    }
    box.querySelector('.sb-track-body').innerHTML = trackBody(state, +box.dataset.score);
    return slot ? 'slot' : 'track';
  }

  // ── The Lightsaber tab in Settings ─────────────────────────────────────
  function swatch(role, key, cur) {
    const c = crystal(key), on = cur === key;
    const name = role === 'p' ? 'Primary' : 'Secondary';
    return `<button type="button" class="crystal${key === 'black' ? ' black' : ''}${on ? ' on' : ''}" data-sb-${role}="${key}" style="--c:${c[2]}" aria-pressed="${on}" aria-label="${name}: ${esc(label(key))}" title="${esc(label(key))}"><i></i></button>`;
  }
  // The Krayt dragon pearl, last in the Secondary row: a pearl, its sheen
  // slowly turning through soft pinks, lilacs, aquas and golds.
  function pearlSwatch(cur) {
    const on = cur === PEARL[0], t = `${PEARL[3]}: a pearl-white core`;
    const turn = still() ? '' : '<animateTransform attributeName="gradientTransform" type="rotate" values="0 0.5 0.5;360 0.5 0.5" dur="7s" repeatCount="indefinite"/>';
    return `<button type="button" class="crystal pearl${on ? ' on' : ''}" data-sb-s="${PEARL[0]}" aria-pressed="${on}" aria-label="Secondary: ${t}" title="${t}">` +
      `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><defs>` +
      `<radialGradient id="sb-pearl-body" cx="40%" cy="36%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset="0.45" stop-color="#f7f3f8"/><stop offset="0.8" stop-color="#e6deec"/><stop offset="1" stop-color="#c8bdd9"/></radialGradient>` +
      `<linearGradient id="sb-pearl-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffcfe8"/><stop offset="0.25" stop-color="#d8d0ff"/>` +
      `<stop offset="0.5" stop-color="#c4f0f2"/><stop offset="0.75" stop-color="#e6f7cc"/><stop offset="1" stop-color="#ffdcc4"/>${turn}</linearGradient>` +
      `<radialGradient id="sb-pearl-shade" cx="38%" cy="34%" r="68%"><stop offset="0.68" stop-color="#3a2f52" stop-opacity="0"/><stop offset="1" stop-color="#3a2f52" stop-opacity="0.38"/></radialGradient></defs>` +
      `<circle cx="20" cy="20" r="15" fill="url(#sb-pearl-body)"/>` +
      `<circle cx="20" cy="20" r="15" fill="url(#sb-pearl-sheen)" fill-opacity="0.6" style="mix-blend-mode:multiply"/>` +
      `<circle cx="20" cy="20" r="15" fill="url(#sb-pearl-shade)"/>` +
      `<ellipse cx="14.5" cy="13.5" rx="5" ry="2.8" transform="rotate(-32 14.5 13.5)" fill="#fff" fill-opacity="0.9"/>` +
      `<circle cx="26.5" cy="27.5" r="1.6" fill="#fff" fill-opacity="0.55"/>` +
      `<circle cx="20" cy="20" r="14.6" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="0.7"/></svg></button>`;
  }
  // ── The character's own kyber crystal (Settings > Lightsaber) ─────────
  // The owner's crystal drawing (data/kyber.js), the primary colour toward
  // the tip and the core colour toward the broken base, the two marbled into
  // each other along a ragged seam like poured resin; each face lit or shaded
  // over the colour, and the ink on top. Coloured by --kp and --ks, so it
  // changes with the picks. Drawn once on the page (its ids are fixed).
  // Five ways the two colours marble through it, in the drawing's units
  // (0-4905): the core colour's main part (seam), more of it reaching in
  // (wisps), and a streak of the primary caught back in it. seed: the noise
  // that roughens their edges. A new pick of colours swirls into another.
  const PATTERNS = [
    { // Settled low, tongues licking up.
      seam: 'M0 3000C600 2700 1000 3200 1500 2900C1800 2700 1750 2300 2000 2000C2150 2350 2050 2700 2300 2850C2600 3000 2800 2600 3100 2650C3500 2700 3700 2300 4100 2200C4050 2550 4400 2700 4905 2700L4905 4905L0 4905Z',
      wisps: 'M2700 2200C2850 1900 3100 1850 3350 1600C3250 1900 3000 2050 2800 2350Z M1100 2500C1150 2250 1150 2000 1350 1750C1380 2050 1300 2300 1280 2600Z',
      streak: 'M400 3800C1000 3550 1700 3900 2400 3650C2800 3520 3200 3600 3600 3450C3300 3700 2900 3750 2500 3850C1800 4050 1100 3800 400 3950Z',
      seed: 4 },
    { // A slanted pour, down to the left.
      seam: 'M0 2300C700 2400 1200 2100 1800 2600C2300 3000 2700 2700 3300 3300C3800 3800 4300 3500 4905 4000L4905 4905L0 4905Z',
      wisps: 'M1500 2450C1700 2100 2100 1900 2300 1500C2350 1900 2050 2200 1900 2650Z M3000 3050C3300 2800 3700 2850 4000 2500C3900 2900 3500 3050 3250 3300Z',
      streak: 'M300 3300C900 3150 1500 3500 2100 3400C2500 3330 2800 3500 3100 3700C2700 3650 2400 3550 2100 3600C1500 3700 900 3500 300 3500Z',
      seed: 9 },
    { // One big plume rising through the middle.
      seam: 'M0 3400C800 3200 1300 3600 2000 3300C2400 3100 2200 2600 2500 2100C2800 1600 3300 1500 3500 1100C3600 1600 3200 1900 3000 2400C2800 2900 3000 3200 3500 3200C4000 3200 4400 3000 4905 3100L4905 4905L0 4905Z',
      wisps: 'M3400 2600C3700 2300 4000 2300 4300 1900C4250 2300 3900 2500 3600 2800Z M1200 3300C1250 3000 1500 2850 1600 2500C1700 2850 1500 3050 1450 3350Z',
      streak: 'M800 4100C1400 3900 2100 4250 2800 4000C2300 4250 1500 4250 800 4250Z',
      seed: 17 },
    { // Layered, as if poured in two goes.
      seam: 'M0 3300C700 3100 1300 3450 2000 3200C2700 2950 3300 3300 4000 3050C4400 2900 4700 3000 4905 2950L4905 4905L0 4905Z',
      wisps: 'M0 1900C800 1700 1500 2050 2300 1850C3000 1650 3700 1950 4905 1700L4905 1980C3700 2230 3000 1950 2300 2150C1500 2350 800 2020 0 2220Z',
      streak: 'M300 3900C1000 3750 1800 4050 2600 3850C3200 3700 3700 3800 4300 3650C3700 3950 3200 3950 2600 4050C1800 4250 1000 4000 300 4100Z',
      seed: 23 },
    { // Split down the side, the core up the right.
      seam: 'M3400 0C3200 700 3600 1300 3300 2000C3000 2700 2600 3200 2100 3700C1700 4100 1000 4200 0 4300L0 4905L4905 4905L4905 0Z',
      wisps: 'M3250 2300C2800 2100 2400 2300 2000 2000C2400 2500 2800 2550 3150 2650Z M2000 3750C1600 3550 1300 3750 900 3550C1300 3950 1600 4000 1900 4050Z',
      streak: 'M3900 1500C4100 2000 3900 2600 4200 3200C4300 2600 4300 2000 4050 1450Z',
      seed: 31 },
  ];
  // The drawing is 20438 units square; the patterns are drawn in 4905, so
  // they are scaled up to fit. A margin round it leaves room for the aura.
  // The blade effect reaches the crystal too (style.css, "Your kyber
  // crystal"): an aura that glows, shimmers, pulses, crackles with arcs or
  // flows like flame, or sputters. Unstable cracks it open to deep fissures
  // (crackOpen below) and Sputter shows it cracked with its colour dimmed.
  // The ink: the clean drawing, or one of the owner's three damaged ones.
  const KB = 20438, KM = 3000, KS = (KB / 4905).toFixed(5);
  function kyberSvg(state) {
    const K = typeof window !== 'undefined' && window.SW_KYBER;
    if (!K) return '';
    const id = 'sb-kyber', pat = PATTERNS[look(state).pattern];
    const region = `filterUnits="userSpaceOnUse" x="${-KM}" y="${-KM}" width="${KB + 2 * KM}" height="${KB + 2 * KM}"`;
    return `<svg class="kyber" viewBox="${-KM} ${-KM} ${KB + 2 * KM} ${KB + 2 * KM}" overflow="visible" role="img" aria-label="Your kyber crystal">
      <defs>
        <clipPath id="${id}-clip"><path d="${K.outline}"/></clipPath>
        <filter id="${id}-mix" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence class="kb-mix-n" type="fractalNoise" baseFrequency="0.0016" numOctaves="2" seed="${pat.seed}" result="n"/>
          <feDisplacementMap class="kb-mix-d" in="SourceGraphic" in2="n" scale="400" xChannelSelector="R" yChannelSelector="G" result="d"/>
          <feGaussianBlur class="kb-mix-b" in="d" stdDeviation="70"/>
        </filter>
        <filter id="${id}-soft" ${region}><feGaussianBlur stdDeviation="520"/></filter>
        <filter id="${id}-wide" ${region}><feGaussianBlur stdDeviation="1300"/></filter>
        <filter id="${id}-arc" ${region} color-interpolation-filters="sRGB">
          <feTurbulence class="sb-unstable-noise" type="fractalNoise" baseFrequency="0.0011" numOctaves="2" seed="1" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3200" xChannelSelector="R" yChannelSelector="G" result="d"/>
          <feGaussianBlur in="d" stdDeviation="220" result="g"/>
          <feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="d"/></feMerge>
        </filter>
        <filter id="${id}-flame" ${region} color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.0007 0.0015" numOctaves="2" seed="4" stitchTiles="stitch" x="0" y="0" width="${KB}" height="4000" result="t"/>
          <feTile in="t" result="a"/>
          <feOffset class="kb-drift" in="a" dy="0" x="0" y="0" width="${KB}" height="4000" result="b"/>
          <feTile in="b" result="m"/>
          <feDisplacementMap in="SourceGraphic" in2="m" scale="3400" xChannelSelector="R" yChannelSelector="G" result="d"/>
          <feGaussianBlur in="d" stdDeviation="380"/>
        </filter>
        <radialGradient id="${id}-spread"><stop offset="0.7" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <mask id="${id}-out" maskUnits="userSpaceOnUse" x="${-KM}" y="${-KM}" width="${KB + 2 * KM}" height="${KB + 2 * KM}">
          <rect x="${-KM}" y="${-KM}" width="${KB + 2 * KM}" height="${KB + 2 * KM}" fill="#fff"/><path d="${K.outline}" fill="#000"/>
        </mask>
        <mask id="${id}-crack" maskUnits="userSpaceOnUse" x="0" y="0" width="${KB}" height="${KB}">
          <circle class="kb-spread" cx="10200" cy="9800" r="0" fill="url(#${id}-spread)"/>
        </mask>
      </defs>
      <g class="kb-aura" mask="url(#${id}-out)">
        <path class="kb-glow-wide" d="${K.outline}" filter="url(#${id}-wide)"/>
        <path class="kb-glow" d="${K.outline}" filter="url(#${id}-soft)"/>
        <path class="kb-flame" d="${K.outline}" filter="url(#${id}-flame)"/>
        <path class="kb-flare" d="${K.outline}" filter="url(#${id}-arc)"/>
        <path class="kb-arcs" d="${K.outline}" filter="url(#${id}-arc)"/>
        <path class="kb-arcs kb-arcs2" d="${K.outline}" filter="url(#${id}-arc)"/>
      </g>
      <g clip-path="url(#${id}-clip)">
        <g class="kb-colour"><rect width="${KB}" height="${KB}" style="fill:var(--kp)"/>
        <g transform="scale(${KS})"><g class="kb-mix">
          <path class="kb-seam" d="${pat.seam}" style="fill:var(--ks)" filter="url(#${id}-mix)"/>
          <path class="kb-wisps" d="${pat.wisps}" style="fill:var(--ks)" fill-opacity="0.85" filter="url(#${id}-mix)"/>
          <path class="kb-streak" d="${pat.streak}" style="fill:var(--kp)" fill-opacity="0.7" filter="url(#${id}-mix)"/>
        </g></g></g>
        <rect class="kb-dim" width="${KB}" height="${KB}"/>
        <g class="kb-faces">${K.faces.filter(f => f[2] > 0).map(([d, c, o]) => `<path d="${d}" fill="${c}" fill-opacity="${o}"/>`).join('')}</g>
      </g>
      <g class="kb-ink">
        <g class="kb-clean"><path d="${K.facets}" stroke-width="95"/><path d="${K.outline}" stroke-width="272"/></g>
        <path class="kb-cracked" d="${K.cracked}"/>
        <path class="kb-chipped" d="${K.chipped}"/>
        <path class="kb-fissures" d="${K.fissures}"/>
      </g>
    </svg>`;
  }
  // Unstable picked: the clean crystal cracks open. Cracks spread out from
  // one point, deepen into chips, then into the deep fissures, while the
  // aura flares with arcs (.kb-cracking). After it, style.css keeps the
  // fissures for as long as Unstable stays. Still for reduced motion.
  let crackRun = 0;
  function crackOpen() {
    const svg = typeof document !== 'undefined' && document.querySelector('.sb-mine .kyber');
    if (!svg || still() || typeof requestAnimationFrame !== 'function') return;
    const q = c => svg.querySelector(c), spread = q('.kb-spread');
    const ink = { clean: q('.kb-clean'), cracked: q('.kb-cracked'), chipped: q('.kb-chipped'), fissures: q('.kb-fissures') };
    const set = (k, o) => { ink[k].style.transition = 'none'; ink[k].style.opacity = String(o); };
    const run = ++crackRun, T = 1700, t0 = performance.now();
    // Where the first crack starts: somewhere in the middle of the face.
    spread.setAttribute('cx', String(8500 + Math.round(Math.random() * 3400)));
    spread.setAttribute('cy', String(7500 + Math.round(Math.random() * 5000)));
    ink.cracked.setAttribute('mask', 'url(#sb-kyber-crack)');
    svg.classList.add('kb-cracking');
    const ramp = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
    const frame = now => {
      if (run !== crackRun) return;
      const t = Math.min(1, (now - t0) / T);
      // 0-45%: the cracks spread; 40-70%: they chip; 65-95%: they open up.
      spread.setAttribute('r', String(Math.round(15000 * Math.pow(ramp(t, 0, 0.45), 0.7))));
      const chip = ramp(t, 0.4, 0.7), deep = ramp(t, 0.65, 0.95);
      // Each stage fades in over the one before, which stays solid beneath
      // it until it is covered, so the outline never thins.
      set('clean', 1 - ramp(t, 0.3, 0.45));
      set('cracked', chip < 1 ? 1 : 0);
      set('chipped', deep < 1 ? chip : 0);
      set('fissures', deep);
      if (t < 1) { requestAnimationFrame(frame); return; }
      ink.cracked.removeAttribute('mask');
      spread.setAttribute('r', '0');
      Object.values(ink).forEach(el => { el.style.removeProperty('opacity'); el.style.removeProperty('transition'); });
      svg.classList.remove('kb-cracking');
    };
    requestAnimationFrame(frame);
  }
  // Another effect picked part way through: drop the cracking where it is
  // and let style.css fade to the crystal that effect shows.
  function stopCrack() {
    crackRun++;
    const svg = typeof document !== 'undefined' && document.querySelector('.sb-mine .kyber');
    if (!svg) return;
    svg.classList.remove('kb-cracking');
    const c = svg.querySelector('.kb-cracked'); if (c) c.removeAttribute('mask');
    svg.querySelectorAll('.kb-ink > *').forEach(el => { el.style.removeProperty('opacity'); el.style.removeProperty('transition'); });
  }
  // A new pick of colours: the colour inside spins once and churns, and
  // settles into pattern n halfway through. Still for reduced motion.
  let swirlRun = 0;
  function swirlTo(n) {
    const svg = typeof document !== 'undefined' && document.querySelector('.sb-mine .kyber');
    if (!svg) return;
    const pat = PATTERNS[n], q = c => svg.querySelector(c);
    const mix = q('.kb-mix'), turb = q('.kb-mix-n'), disp = q('.kb-mix-d'), blur = q('.kb-mix-b');
    const settle = () => {
      q('.kb-seam').setAttribute('d', pat.seam);
      q('.kb-wisps').setAttribute('d', pat.wisps);
      q('.kb-streak').setAttribute('d', pat.streak);
      turb.setAttribute('seed', pat.seed);
    };
    const run = ++swirlRun;
    if (still() || typeof requestAnimationFrame !== 'function') { settle(); return; }
    const T = 1200, t0 = performance.now(), turn = Math.random() < 0.5 ? -360 : 360;
    let swapped = false;
    const frame = now => {
      if (run !== swirlRun) return;
      const t = Math.min(1, (now - t0) / T);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const k = Math.sin(Math.PI * t);
      mix.setAttribute('transform', `rotate(${(turn * ease).toFixed(1)} 2452 2452)`);
      disp.setAttribute('scale', (400 + 1500 * k).toFixed(0));
      blur.setAttribute('stdDeviation', (70 + 120 * k).toFixed(0));
      if (!swapped && t >= 0.5) { settle(); swapped = true; }
      else if (!swapped || t < 0.85) turb.setAttribute('seed', String(pat.seed + 1 + Math.floor(t * 14)));
      if (t < 1) requestAnimationFrame(frame);
      else { mix.removeAttribute('transform'); disp.setAttribute('scale', '400'); blur.setAttribute('stdDeviation', '70'); turb.setAttribute('seed', pat.seed); }
    };
    requestAnimationFrame(frame);
  }
  const crystalNote = l => `<span><b>${esc(crystal(l.p)[3])}</b> &middot; ${crystal(l.p)[1].toLowerCase()}, the blade</span>` +
    (l.s === PEARL[0] ? `<span><b>${PEARL[3]}</b> &middot; pearl white, the core</span>`
      : `<span><b>${esc(crystal(l.s)[3])}</b> &middot; ${crystal(l.s)[1].toLowerCase()}, the core</span>`);
  const beamPx = l => {
    const px = Math.max(1.5, SIZES.find(z => z[0] === l.size)[2] * l.beam);
    return `${px.toFixed(1).replace(/\.0$/, '')} px${Math.abs(l.beam - BEAM) < 0.002 ? ' (default)' : ''}`;
  };
  const lenPx = l => `${Math.round(SIZES.find(z => z[0] === l.size)[2] * l.len)} px${Math.abs(l.len - LEN) < 0.01 ? ' (default)' : ''}`;
  // The preview can be pinned: it then stays in view under the Settings tabs
  // while the rest of the tab scrolls, so every change shows as it is made.
  // Pinned unless the player unpins it; kept on this device.
  const PIN_KEY = 'sw_sb_pin';
  const pinned = () => { try { return localStorage.getItem(PIN_KEY) !== 'off'; } catch (e) { return true; } };
  const pinIcon = on => (typeof Sheet !== 'undefined' && Sheet.HUD_ICONS ? Sheet.HUD_ICONS[on ? 'pin' : 'unpin'] : '') || (on ? 'Pinned' : 'Pin');
  const pinTitle = on => on ? 'Pinned: the preview stays in view while you scroll. Tap to unpin' : 'Pin the preview so it stays in view while you scroll';
  function paneHtml(state, track = null) {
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
          ${trackSection(state, track)}
          <div class="sb-preview${pinned() ? ' pinned' : ''}">
            <div class="fx-row-text"><span class="fx-row-name" id="sb-hilt-name">${esc(hiltOf(l.hilt).name)}</span><span class="fx-row-note">Every on/off switch in the app is this lightsaber. Tap it to try it.</span></div>
            <span class="sb-preview-art">${switchHtml(state, { on: true, label: 'Preview', attrs: 'data-sb-preview', cls: 'saber-keep' })}
              <button type="button" class="sb-pin${pinned() ? ' on' : ''}" data-sb-pin aria-pressed="${pinned()}" aria-label="Pin the preview" title="${pinTitle(pinned())}">${pinIcon(pinned())}</button></span>
          </div>
          <div class="settings-section-label">Kyber crystal</div>
          <div class="sb-mine">
            ${kyberSvg(state)}
            <div class="sb-mine-text"><span class="fx-row-name">Your kyber crystal</span><span class="sb-mine-lines" id="sb-crystal-note">${crystalNote(l)}</span></div>
          </div>
          <div class="sb-crystals">
            <span class="sb-lbl">Primary<small>Most of the blade</small></span>
            <div class="crystal-row">${openKeys(state).map(k => swatch('p', k, l.p)).join('')}</div>
            <span class="sb-lbl">Secondary<small>The core</small></span>
            <div class="crystal-row">${openKeys(state).map(k => swatch('s', k, l.s)).join('')}${pearlSwatch(l.s)}</div>
          </div>
          <div class="settings-section-label">Blade</div>
          <div class="fx-row"><div class="fx-row-text"><span class="fx-row-name">Effect</span><span class="fx-row-note" id="sb-fx-note">${esc(fxOf(l.fx)[2])}</span></div></div>
          ${seg('fx', openFx(state), l.fx)}
          <div class="fx-row"><div class="fx-row-text"><span class="fx-row-name">Size</span><span class="fx-row-note">How long the switches are drawn</span></div>${seg('size', SIZES, l.size)}</div>
          <div class="fx-row"><div class="fx-row-text"><span class="fx-row-name">Blade width</span><span class="fx-row-note" id="sb-beam-out">${beamPx(l)}</span></div>
            <input type="range" class="sb-beam" id="sb-beam" min="${BEAM_MIN}" max="${BEAM_MAX}" step="0.0083333" value="${l.beam}" aria-label="Blade width"></div>
          <div class="fx-row"><div class="fx-row-text"><span class="fx-row-name">Blade length</span><span class="fx-row-note" id="sb-len-out">${lenPx(l)}</span></div>
            <input type="range" class="sb-beam" id="sb-len" min="${LEN_MIN}" max="${LEN_MAX}" step="0.05" value="${l.len}" aria-label="Blade length"></div>
          <div class="settings-section-label">Hilt</div>
          ${hilts}`;
  }
  // The Settings handler hands clicks and slider moves here. Returns true when
  // one was the Lightsaber tab's. save(): store the character.
  function onClick(e, state, save) {
    const t = e.target;
    const tracked = trackClick(t, state, save);
    if (tracked) return tracked;
    const pin = t.closest('[data-sb-pin]');
    if (pin) {
      const on = !pinned();
      try { localStorage.setItem(PIN_KEY, on ? 'on' : 'off'); } catch (e) { /* not kept: still pins for now */ }
      pin.classList.toggle('on', on);
      pin.setAttribute('aria-pressed', String(on));
      pin.title = pinTitle(on);
      pin.innerHTML = pinIcon(on);
      const row = pin.closest('.sb-preview');
      if (row) row.classList.toggle('pinned', on);
      return 'pin';
    }
    const pv = t.closest('[data-sb-preview]');
    if (pv) { setOn(pv, pv.getAttribute('aria-checked') !== 'true'); return 'preview'; }
    const p = t.closest('[data-sb-p]'), s = t.closest('[data-sb-s]');
    const hilt = t.closest('[data-sb-hilt]'), fx = t.closest('[data-sb-fx]'), size = t.closest('[data-sb-size]');
    if (!p && !s && !hilt && !fx && !size) return false;
    normalise(state);
    const was = `${state.crystal}/${state.crystal2}`, wasFx = state.saber.fx;
    if (p) state.crystal = p.dataset.sbP;
    if (s) state.crystal2 = s.dataset.sbS;
    if (hilt) state.saber.hilt = hilt.dataset.sbHilt;
    if (fx) state.saber.fx = fx.dataset.sbFx;
    if (size) state.saber.size = size.dataset.sbSize;
    normalise(state);
    const recoloured = `${state.crystal}/${state.crystal2}` !== was;
    if (recoloured) {
      let n;
      do n = Math.floor(Math.random() * PATTERNS.length); while (n === state.saber.pattern);
      state.saber.pattern = n;
    }
    save();
    sync(t.closest('[data-set-pane]') || document, state);
    if (recoloured) swirlTo(state.saber.pattern);
    if (state.saber.fx !== wasFx) { if (state.saber.fx === 'unstable') crackOpen(); else stopCrack(); }
    return hilt ? 'hilt' : (p || s) ? 'crystal' : 'blade';
  }
  function onInput(e, state, save) {
    if (e.target.id !== 'sb-beam' && e.target.id !== 'sb-len') return false;
    normalise(state);
    if (e.target.id === 'sb-len') state.saber.len = +e.target.value;
    else state.saber.beam = +e.target.value;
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
    mark('[data-sb-hilt]', b => b.dataset.sbHilt === l.hilt);
    mark('[data-sb-fx]', b => b.dataset.sbFx === l.fx);
    mark('[data-sb-size]', b => b.dataset.sbSize === l.size);
    const q = id => pane.querySelector('#' + id);
    if (q('sb-crystal-note')) q('sb-crystal-note').innerHTML = crystalNote(l);
    if (q('sb-fx-note')) q('sb-fx-note').textContent = fxOf(l.fx)[2];
    if (q('sb-beam-out')) q('sb-beam-out').textContent = beamPx(l);
    if (q('sb-len-out')) q('sb-len-out').textContent = lenPx(l);
    if (q('sb-hilt-name')) q('sb-hilt-name').textContent = hiltOf(l.hilt).name;
  }
  // A short line naming the crystal pair (lightsaber weapon cards).
  function crystalLine(state) {
    const l = look(state);
    return `${esc(crystal(l.p)[3])} &middot; core ${esc(l.s === PEARL[0] ? PEARL[3] : crystal(l.s)[3])}`;
  }

  return { SECRET_CRYSTALS, SECRET_EFFECTS, unlock, reward, openKeys, openFx, TRACK_HILTS, trackLook, trackHtml, bleed, HILTS, CRYSTALS, KEYS, EFFECTS, SIZES, BEAM, look, normalise, label, apply, switchHtml, propHtml, dress, setOn, flipSound, paneHtml, onClick, onInput, sync, crystalLine };
})();
if (typeof module !== 'undefined') module.exports = Sabers;
