'use strict';

// Sound effects, made on the spot with the Web Audio API: tones, sweeps and
// filtered noise, plus a few recordings for the lightsabers (sounds/). On until the player turns off Settings >
// Effects > Sound (remembered per device as sw_fx_sound).
//
// Browsers only let a page start audio after the user has touched it, so the
// audio engine is created on the first tap or key press, and any sound asked
// for before that (the readout on first load, say) is simply skipped.
const Sound = (() => {
  const KEY = 'sw_fx_sound';
  let ctx = null, out = null, noiseBuf = null, touched = false;
  const last = {};

  function enabled() {
    try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; }
  }

  function engine() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      // One master volume, then a compressor so stacked sounds never clip.
      out = ctx.createGain();
      out.gain.value = 0.32;
      const comp = ctx.createDynamicsCompressor();
      out.connect(comp);
      comp.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      loadSamples();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  const unlock = () => { touched = true; if (enabled()) engine(); syncHum(); };
  ['pointerdown', 'keydown', 'touchend'].forEach(ev =>
    window.addEventListener(ev, unlock, { capture: true, passive: true }));

  // Recordings: [file, volume, seconds of silence to skip]. They load once the
  // audio engine starts; until one has, its made-up stand-in plays instead.
  const SAMPLES = {
    on:   ['sounds/saber-on.wav',   0.9,  0],
    off:  ['sounds/saber-off.wav',  0.65, 0.14],
    hit:  ['sounds/saber-hit.wav',  1,    0],
    miss: ['sounds/saber-miss.wav', 0.3,  0],
  };
  const bufs = {};
  let samplesAsked = false;
  function loadSamples() {
    if (samplesAsked || typeof fetch !== 'function') return;
    samplesAsked = true;
    Object.keys(SAMPLES).forEach(k => fetch(SAMPLES[k][0])
      .then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status)))
      .then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no)))
      .then(buf => { bufs[k] = buf; })
      .catch(() => {}));
  }
  // Play a recording `at` seconds from now; false if it has not loaded.
  function sample(k, at = 0) {
    const buf = bufs[k];
    if (!buf) return false;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf;
    g.gain.value = SAMPLES[k][1];
    src.connect(g);
    g.connect(out);
    src.start(ctx.currentTime + 0.01 + at, SAMPLES[k][2]);
    return true;
  }

  // A tone from f to f2 (Hz) starting `at` seconds from now.
  function tone({ type = 'sine', f, f2, at = 0, dur = 0.1, vol = 0.1, attack = 0.005, filter }) {
    const t = ctx.currentTime + 0.01 + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (filter) {
      const bq = ctx.createBiquadFilter();
      bq.type = filter.type;
      bq.frequency.value = filter.f;
      node.connect(bq);
      node = bq;
    }
    node.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  // Noise through a filter whose centre moves from f to f2.
  function noise({ type = 'bandpass', f = 1000, f2, q = 1, at = 0, dur = 0.2, vol = 0.2, attack = 0.005 }) {
    const t = ctx.currentTime + 0.01 + at;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bq = ctx.createBiquadFilter();
    bq.type = type;
    bq.Q.value = q;
    bq.frequency.setValueAtTime(f, t);
    if (f2) bq.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bq);
    bq.connect(g);
    g.connect(out);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.05);
  }

  const rand = (a, b) => a + Math.random() * (b - a);

  const SOUNDS = {
    // A tab opens without the hyperspace streak: a two-note computer blip.
    tab() {
      tone({ type: 'triangle', f: 1320, f2: 1760, dur: 0.05, vol: 0.12 });
      tone({ type: 'triangle', f: 1980, at: 0.06, dur: 0.05, vol: 0.09 });
    },
    // The hyperspace streak: a rushing sweep with a rising hum under it.
    jump() {
      noise({ f: 400, f2: 4200, q: 1.2, dur: 0.6, vol: 0.5, attack: 0.06 });
      tone({ f: 90, f2: 520, dur: 0.5, vol: 0.16, attack: 0.04 });
    },
    // Going to plaid: a longer, brighter rush with a shimmer climbing over it.
    plaid() {
      noise({ f: 300, f2: 6500, q: 0.8, dur: 1.6, vol: 0.55, attack: 0.1 });
      tone({ type: 'sawtooth', f: 70, f2: 420, dur: 1.5, vol: 0.06, attack: 0.2, filter: { type: 'lowpass', f: 900 } });
      [523, 659, 784, 1047, 1319, 1568].forEach((f, i) =>
        tone({ type: 'triangle', f, at: 0.15 + i * 0.13, dur: 0.35, vol: 0.06 }));
    },
    // Dice rattling across a table: a click per die, then the settle.
    dice({ n = 3 } = {}) {
      const k = Math.max(2, Math.min(9, n + 1));
      for (let i = 0; i < k; i++)
        noise({ type: 'highpass', f: rand(2200, 3600), q: 0.7, at: i * 0.055 + rand(0, 0.03), dur: 0.035, vol: rand(0.25, 0.4) });
      tone({ f: 260, f2: 180, at: k * 0.055 + 0.04, dur: 0.08, vol: 0.12 });
    },
    // Triumph: a bright rising fanfare, timed to when the dice land.
    triumph({ delay = 0 } = {}) {
      [784, 988, 1175, 1568].forEach((f, i) =>
        tone({ f, at: delay + i * 0.09, dur: 0.55, vol: 0.13, attack: 0.01 }));
      tone({ type: 'triangle', f: 3136, at: delay + 0.36, dur: 0.6, vol: 0.05 });
    },
    // Despair: a falling growl and a low thud.
    despair({ delay = 0 } = {}) {
      tone({ type: 'sawtooth', f: 220, f2: 98, at: delay, dur: 0.9, vol: 0.09, filter: { type: 'lowpass', f: 700 } });
      tone({ f: 110, f2: 46, at: delay, dur: 1.0, vol: 0.22 });
      noise({ type: 'lowpass', f: 420, at: delay, dur: 0.45, vol: 0.22 });
    },
    // A destiny token flips: a small metallic ting.
    flip() {
      tone({ type: 'triangle', f: 900, f2: 1700, dur: 0.07, vol: 0.05 });
      tone({ f: 2093, at: 0.03, dur: 0.24, vol: 0.1 });
      tone({ f: 3136, at: 0.05, dur: 0.18, vol: 0.05 });
    },
    // A fresh destiny pool: one ting per token as they land.
    tokens({ n = 4 } = {}) {
      for (let i = 0; i < Math.min(n, 12); i++) {
        tone({ f: rand(1900, 2300), at: i * 0.07, dur: 0.18, vol: 0.08 });
        tone({ f: 3000, at: i * 0.07 + 0.01, dur: 0.1, vol: 0.03 });
      }
    },
    // Wounds or strain taken: a low hit.
    hit() {
      tone({ f: 150, f2: 45, dur: 0.22, vol: 0.45 });
      noise({ type: 'lowpass', f: 900, dur: 0.12, vol: 0.28 });
    },
    // Wounds or strain recovered, or XP gained: two soft rising notes.
    heal() {
      tone({ f: 660, dur: 0.14, vol: 0.1, attack: 0.01 });
      tone({ f: 990, at: 0.08, dur: 0.2, vol: 0.1, attack: 0.01 });
    },
    // A Force die committed or released: a low, airy swell.
    force() {
      tone({ f: 220, f2: 330, dur: 0.6, vol: 0.12, attack: 0.12 });
      tone({ f: 330, f2: 495, at: 0.05, dur: 0.55, vol: 0.06, attack: 0.12 });
    },
    // Credits change hands: two quick clinks.
    credits() {
      tone({ type: 'triangle', f: 1760, dur: 0.1, vol: 0.12 });
      tone({ type: 'triangle', f: 2349, at: 0.07, dur: 0.16, vol: 0.1 });
      noise({ type: 'highpass', f: 5000, dur: 0.04, vol: 0.08 });
    },
    // The phone menu opens (rising) or closes (falling).
    menu({ open = true } = {}) {
      tone({ f: open ? 880 : 1320, f2: open ? 1320 : 880, dur: 0.08, vol: 0.09 });
    },
    // The settings data port unlocks: a servo turning one way, back, then round.
    port() {
      tone({ type: 'square', f: 170, f2: 340, dur: 0.3, vol: 0.035, filter: { type: 'lowpass', f: 1200 } });
      tone({ type: 'square', f: 340, f2: 220, at: 0.3, dur: 0.3, vol: 0.035, filter: { type: 'lowpass', f: 1200 } });
      tone({ type: 'square', f: 220, f2: 520, at: 0.6, dur: 0.45, vol: 0.035, filter: { type: 'lowpass', f: 1200 } });
      noise({ type: 'bandpass', f: 1800, q: 4, at: 1.02, dur: 0.06, vol: 0.12 });
    },
    // A question or notice pops up: a burst of droid chatter.
    comm() {
      for (let i = 0; i < 4; i++) {
        const f = rand(1400, 2600);
        tone({ f, f2: f * rand(0.75, 1.35), at: i * 0.065, dur: 0.05, vol: 0.07 });
      }
    },
    // The opening crawl begins: a slow, low swell.
    crawl() {
      [[55, 0.22], [82.4, 0.16], [110, 0.1]].forEach(([f, vol]) =>
        tone({ f, dur: 4.2, vol, attack: 1.6 }));
      noise({ type: 'lowpass', f: 320, dur: 4.2, vol: 0.06, attack: 1.6 });
    },
    // An alarm: a two-tone klaxon, three times.
    alarm() {
      for (let i = 0; i < 3; i++) {
        tone({ type: 'square', f: 700, at: i * 0.32, dur: 0.15, vol: 0.06, filter: { type: 'lowpass', f: 1800 } });
        tone({ type: 'square', f: 520, at: i * 0.32 + 0.16, dur: 0.15, vol: 0.06, filter: { type: 'lowpass', f: 1800 } });
      }
    },
    // A screen wipe: a soft swish across the speakers' width.
    wipe() {
      noise({ f: 900, f2: 3200, q: 0.9, dur: 0.5, vol: 0.28, attack: 0.12 });
      tone({ type: 'triangle', f: 520, f2: 780, at: 0.05, dur: 0.3, vol: 0.03 });
    },
    // A lightsaber switch ignites (the recording, or a rising buzz settling
    // into a hum).
    ignite() {
      if (sample('on')) return;
      tone({ type: 'sawtooth', f: 55, f2: 118, dur: 0.5, vol: 0.12, attack: 0.02, filter: { type: 'lowpass', f: 650 } });
      noise({ f: 280, f2: 950, q: 2, dur: 0.32, vol: 0.14, attack: 0.02 });
      tone({ f: 112, at: 0.18, dur: 0.6, vol: 0.09, attack: 0.08 });
    },
    // ...and retracts (the recording, or the buzz falling away).
    retract() {
      if (sample('off')) return;
      tone({ type: 'sawtooth', f: 120, f2: 44, dur: 0.38, vol: 0.11, filter: { type: 'lowpass', f: 520 } });
      noise({ f: 900, f2: 240, q: 2, dur: 0.3, vol: 0.12 });
    },
    // A droid piping up, each in its own voice: an R2's quick chirps and
    // whistles, a T3's lower, measured trills, an R5's unsteady warble that
    // ends in a falling whimper, BB-9E's low harsh buzzes, the Gonk droid's
    // two honks, and for the talkers a short electronic murmur under the
    // words (HK-47 smooth, K-2SO deeper and slower, B1 thin and nasal, B2 a
    // low growl with a clank).
    droid({ who = 'r2' } = {}) {
      // The pit droids: two or three thin, fast voices chattering over each other.
      if (who === 'pit') {
        const voices = 2 + Math.floor(Math.random() * 2);
        for (let v = 0; v < voices; v++) {
          let at = v * rand(0.04, 0.09);
          const base = rand(1100, 1700), n = 6 + Math.floor(Math.random() * 4);
          for (let i = 0; i < n; i++) {
            const f = base * rand(0.75, 1.5), d = rand(0.03, 0.06);
            tone({ type: 'square', f, f2: f * rand(0.8, 1.3), at, dur: d, vol: 0.022, filter: { type: 'bandpass', f: rand(1800, 3200) } });
            at += d + rand(0.008, 0.03);
          }
        }
        return;
      }
      if (who === 'gonk') {
        [0, 0.3].forEach((at, i) => {
          tone({ type: 'sawtooth', f: i ? 98 : 112, f2: i ? 70 : 82, at, dur: 0.22, vol: 0.13, attack: 0.02, filter: { type: 'lowpass', f: 460 } });
          tone({ type: 'square', f: i ? 196 : 224, f2: i ? 140 : 164, at, dur: 0.2, vol: 0.025, filter: { type: 'lowpass', f: 700 } });
        });
        return;
      }
      if (who === 'bb9e') {
        let at = 0;
        const n = 4 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          const f = rand(150, 430), d = rand(0.05, 0.11);
          tone({ type: 'square', f, f2: f * rand(0.8, 1.05), at, dur: d, vol: 0.05, filter: { type: 'lowpass', f: 1300 } });
          at += d + rand(0.02, 0.06);
        }
        noise({ type: 'bandpass', f: 700, q: 4, at, dur: 0.12, vol: 0.06 });
        return;
      }
      if (who === 'bb8') {
        // Quick, bubbly chirps that slide up, with a rolling wobble under them.
        let at = 0;
        const n = 5 + Math.floor(Math.random() * 4);
        for (let i = 0; i < n; i++) {
          const f = rand(900, 2400), d = rand(0.04, 0.09);
          tone({ type: 'sine', f, f2: f * rand(1.1, 1.6), at, dur: d, vol: 0.075 });
          if (i % 2) tone({ type: 'triangle', f: f * 0.5, f2: f * 0.62, at, dur: d, vol: 0.03 });
          at += d + rand(0.01, 0.04);
        }
        tone({ type: 'sine', f: 1300, f2: 2100, at, dur: 0.14, vol: 0.07 });
        return;
      }
      if (who === 'skippy') {
        // An R5's whistle, slower and calmer, over a soft held chord.
        [392, 587, 784].forEach(f => tone({ type: 'sine', f, f2: f * 1.005, at: 0, dur: 0.9, vol: 0.022, attack: 0.25 }));
        let at = 0.05;
        const n = 3 + Math.floor(Math.random() * 2);
        for (let i = 0; i < n; i++) {
          const f = rand(700, 1500), d = rand(0.11, 0.2);
          tone({ type: 'sine', f, f2: f * rand(0.92, 1.12), at, dur: d, vol: 0.065, attack: 0.02 });
          at += d + rand(0.05, 0.1);
        }
        tone({ type: 'triangle', f: 880, f2: 1320, at, dur: 0.35, vol: 0.05, attack: 0.05 });
        return;
      }
      if (who === 'r5') {
        let at = 0;
        const n = 4 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          const f = rand(650, 1900), d = rand(0.05, 0.12);
          tone({ type: 'sine', f, f2: f * rand(0.8, 1.25), at, dur: d, vol: 0.07 });
          tone({ type: 'sine', f: f * 1.06, f2: f * rand(0.8, 1.25), at: at + 0.02, dur: d, vol: 0.03 });
          at += d + rand(0.02, 0.07);
        }
        tone({ type: 'triangle', f: 1500, f2: 520, at, dur: 0.3, vol: 0.07 });
        return;
      }
      if (who === 't3') {
        let at = 0;
        const n = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          const f = rand(520, 1250), d = rand(0.09, 0.16);
          tone({ type: 'triangle', f, f2: f * rand(0.85, 1.2), at, dur: d, vol: 0.1 });
          at += d + 0.07;
        }
        for (let j = 0; j < 8; j++) tone({ f: j % 2 ? 900 : 760, at: at + j * 0.035, dur: 0.035, vol: 0.05 });
        return;
      }
      if (who === 'hk47' || who === 'k2' || who === 'c3po' || who === 'c3px' || who === 'b1' || who === 'b2') {
        const v = { hk47: { f: 118, fm: [700, 1500], n: 6, d: 0.075, vol: 0.05 },
                    k2:   { f: 92,  fm: [450, 1000], n: 5, d: 0.1,  vol: 0.05 },
                    c3po: { f: 172, fm: [1000, 2100], n: 8, d: 0.055, vol: 0.045 },
                    c3px: { f: 150, fm: [600, 1250], n: 5, d: 0.09, vol: 0.045 },
                    b1:   { f: 225, fm: [1300, 2300], n: 7, d: 0.06, vol: 0.04 },
                    b2:   { f: 72,  fm: [380, 700],  n: 4, d: 0.11, vol: 0.07 } }[who];
        let at = 0;
        for (let i = 0; i < v.n; i++) {
          const f = v.f * rand(0.92, 1.1);
          tone({ type: who === 'b2' ? 'square' : 'sawtooth', f, f2: f * rand(0.9, 1.1), at, dur: v.d, vol: v.vol, attack: 0.01,
                 filter: { type: 'bandpass', f: rand(v.fm[0], v.fm[1]) } });
          at += v.d + rand(0.01, 0.04);
        }
        if (who === 'b2') noise({ type: 'bandpass', f: 1800, q: 3, at: 0, dur: 0.08, vol: 0.14 });
        if (who === 'hk47') tone({ type: 'triangle', f: 1400, f2: 900, at, dur: 0.08, vol: 0.03 });
        return;
      }
      let at = 0;
      const n = 5 + Math.floor(Math.random() * 5);
      for (let i = 0; i < n; i++) {
        const f = rand(900, 3300), d = rand(0.035, 0.11), sq = Math.random() < 0.25;
        tone({ type: sq ? 'square' : 'sine', f, f2: f * rand(0.55, 1.7), at, dur: d, vol: sq ? 0.03 : 0.08, filter: sq ? { type: 'lowpass', f: 2600 } : undefined });
        at += d + rand(0.01, 0.05);
      }
      if (Math.random() < 0.5)
        for (let j = 0; j < 6; j++) tone({ f: j % 2 ? 2500 : 1850, at: at + j * 0.032, dur: 0.03, vol: 0.06 });
    },
    // An attack roll: the weapon's own sound, timed to when the dice land.
    // The kind comes from the weapon (sheet.js weaponSfx).
    //   blaster  a pistol's quick falling bolt     rifle   longer and lower
    //   cannon   a ship's guns, two heavy bolts    ion     a warbling sizzle
    //   slug     a slugthrower's crack             saber   a strike, or a swish on a miss
    //   blade    a swish and a ring of metal       punch   a dull thud
    //   boom     a launch, then the blast          launch  a thunk and a whoosh
    // hit: whether the attack landed (false for a miss).
    weapon({ kind = 'blaster', delay = 0, hit } = {}) {
      const d = Math.max(0, delay);
      if (kind === 'saber' && sample(hit === false ? 'miss' : 'hit', d)) return;
      const bolt = (f, f2, dur, vol, at = 0) => {
        tone({ type: 'sawtooth', f, f2, at: d + at, dur, vol, attack: 0.003, filter: { type: 'lowpass', f: Math.max(1200, f * 1.6) } });
        tone({ type: 'square', f: f * 0.5, f2: f2 * 0.5, at: d + at, dur: dur * 0.8, vol: vol * 0.35, attack: 0.003, filter: { type: 'lowpass', f: 1400 } });
        noise({ type: 'highpass', f: 3200, at: d + at, dur: 0.03, vol: vol * 1.2 });
      };
      if (kind === 'rifle') bolt(1500, 170, 0.3, 0.16);
      else if (kind === 'cannon') {
        bolt(820, 70, 0.42, 0.2);
        bolt(780, 64, 0.42, 0.18, 0.11);
        noise({ type: 'lowpass', f: 300, at: d, dur: 0.5, vol: 0.3 });
      } else if (kind === 'ion') {
        for (let i = 0; i < 7; i++)
          tone({ f: i % 2 ? 620 : 980, f2: i % 2 ? 420 : 700, at: d + i * 0.045, dur: 0.06, vol: 0.1 });
        noise({ f: 2400, f2: 900, q: 3, at: d, dur: 0.4, vol: 0.14 });
      } else if (kind === 'slug') {
        noise({ f: 2200, f2: 500, q: 0.7, at: d, dur: 0.14, vol: 0.7, attack: 0.002 });
        tone({ f: 170, f2: 55, at: d, dur: 0.16, vol: 0.3 });
        noise({ type: 'lowpass', f: 700, at: d + 0.05, dur: 0.3, vol: 0.12 });
      } else if (kind === 'saber') {
        tone({ type: 'sawtooth', f: 92, f2: 150, at: d, dur: 0.22, vol: 0.13, attack: 0.03, filter: { type: 'lowpass', f: 700 } });
        tone({ type: 'sawtooth', f: 150, f2: 84, at: d + 0.2, dur: 0.3, vol: 0.12, attack: 0.02, filter: { type: 'lowpass', f: 700 } });
        noise({ f: 320, f2: 1400, q: 2.2, at: d, dur: 0.24, vol: 0.2, attack: 0.05 });
        noise({ f: 1400, f2: 380, q: 2.2, at: d + 0.22, dur: 0.26, vol: 0.16, attack: 0.02 });
      } else if (kind === 'blade') {
        noise({ type: 'highpass', f: 1300, f2: 5200, q: 0.8, at: d, dur: 0.14, vol: 0.3, attack: 0.03 });
        tone({ type: 'triangle', f: 1900, at: d + 0.13, dur: 0.3, vol: 0.09 });
        tone({ type: 'triangle', f: 2730, at: d + 0.13, dur: 0.22, vol: 0.05 });
      } else if (kind === 'punch') {
        tone({ f: 140, f2: 48, at: d, dur: 0.16, vol: 0.4 });
        noise({ type: 'lowpass', f: 650, at: d, dur: 0.1, vol: 0.3 });
      } else if (kind === 'boom') {
        noise({ f: 500, f2: 1800, q: 1.4, at: d, dur: 0.22, vol: 0.2, attack: 0.03 });
        noise({ type: 'lowpass', f: 900, f2: 70, at: d + 0.24, dur: 0.95, vol: 0.75, attack: 0.004 });
        tone({ f: 95, f2: 30, at: d + 0.24, dur: 0.9, vol: 0.4 });
      } else if (kind === 'launch') {
        tone({ f: 230, f2: 105, at: d, dur: 0.1, vol: 0.22 });
        noise({ f: 520, f2: 2100, q: 1.6, at: d + 0.03, dur: 0.32, vol: 0.2, attack: 0.03 });
      } else bolt(1900, 280, 0.2, 0.15);
    },
    // A switch in Settings.
    toggle() {
      tone({ type: 'square', f: 1000, dur: 0.03, vol: 0.06 });
      tone({ type: 'square', f: 1500, at: 0.04, dur: 0.03, vol: 0.06 });
    },
  };

  // Play a sound by name. Silent when sound is off, before the first touch,
  // while the page is hidden, or if the same sound was asked for a moment ago.
  function play(name, opts) {
    if (!enabled() || !touched || document.hidden || !SOUNDS[name]) return;
    const now = performance.now();
    if (last[name] && now - last[name] < 45) return;
    last[name] = now;
    if (!engine()) return;
    try { SOUNDS[name](opts || {}); } catch (e) { /* a sound is never worth an error */ }
  }

  // The background hum (Settings > Effects, off by default; needs Sound on):
  // a low engine drone of two slightly detuned tones and rumbling noise,
  // with a slow swell, faded in and out, and silent while the page is hidden.
  let humWant = false, humNodes = null;
  function syncHum() {
    const want = humWant && enabled() && touched && !document.hidden;
    if (want && !humNodes) {
      if (!engine()) return;
      const t = ctx.currentTime;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.5, t + 2.5);
      g.connect(out);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 170; lp.Q.value = 0.7;
      lp.connect(g);
      const srcs = [];
      [[46, 'sawtooth', 0.09], [46.4, 'sine', 0.3], [92.6, 'sine', 0.07]].forEach(([f, type, v]) => {
        const o = ctx.createOscillator(), og = ctx.createGain();
        o.type = type; o.frequency.value = f; og.gain.value = v;
        o.connect(og); og.connect(lp); o.start(); srcs.push(o);
      });
      const nz = ctx.createBufferSource();
      nz.buffer = noiseBuf; nz.loop = true;
      const ng = ctx.createGain(); ng.gain.value = 0.12;
      nz.connect(ng); ng.connect(lp); nz.start(); srcs.push(nz);
      // A slow swell in the filter, like an engine breathing.
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 0.07; lg.gain.value = 45;
      lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); srcs.push(lfo);
      humNodes = { g, srcs };
    } else if (!want && humNodes) {
      const { g, srcs } = humNodes;
      humNodes = null;
      const t = ctx.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0.0001, t + 0.6);
      setTimeout(() => { srcs.forEach(s => { try { s.stop(); } catch (e) {} }); g.disconnect(); }, 700);
    }
  }
  document.addEventListener('visibilitychange', syncHum);
  function hum(on) { humWant = !!on; syncHum(); }

  return { play, enabled, hum };
})();
