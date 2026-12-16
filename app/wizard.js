'use strict';

const Wizard = (() => {
  // ── Themes ────────────────────────────────────────────────────────────────
  const THEMES = {
    // The default: the first ten seconds of a film. Black space, gold
    // lettering, no boxes, a planet's rim at the foot (style.css "Opening
    // Crawl skin"). The character's own crawl plays when opened from Home.
    crawl:    { skin:'crawl', title:'Opening Crawl', sub:'The title card', bg:'#000000', surface:'#070B12', surface2:'#0B111B', border:'#3B361C', text:'#DCEBF5', muted:'#8FA6BA', accent:'#FFD93B', accentBg:'rgba(255,217,59,0.10)', accentBorder:'rgba(255,217,59,0.45)' },
    // Faction skins. Beyond colours, `skin` switches on a look of its own
    // (panel shapes, title markers, typeface, backdrop): it becomes
    // data-skin on <html>, and style.css does the rest ("Faction skins").
    // The Edge of the Empire skin: the hunter's ship. Warm soot and matte
    // plates, flat blocks of mustard, brick and teal cut on the slant, cargo
    // plates for the characteristics and a bounty puck in the top bar
    // (style.css "Edge of the Empire skin"; EoSkin below adds the puck).
    skinEote:   { skin:'eote',     title:'Edge of the Empire', sub:'The hunter’s ship', bg:'#15120F', surface:'#211D19', surface2:'#1A1714', border:'#3D362E', text:'#EADFC8', muted:'#B3A68D', accent:'#DDA42E', accentBg:'rgba(221,164,46,0.10)', accentBorder:'rgba(221,164,46,0.5)' },
    // The Age of Rebellion skin: the Rebel flight line. The app's one light
    // skin: a printed form on warm stone, filled in by hand, under a helmet
    // shell with a chipped starbird, with the vitals on a targeting computer
    // (style.css "Age of Rebellion skin"; ArSkin below adds the form number
    // and calls battle stations). The accent is flight-suit orange, darkened
    // until it reads as small text on the stone; the brighter orange is kept
    // for paint.
    skinAor:    { skin:'aor',      title:'Age of Rebellion', sub:'The Rebel flight line', bg:'#E6DFCB', surface:'#F4EFE0', surface2:'#ECE5D2', border:'#8F8A78', text:'#1B2233', muted:'#4A5166', accent:'#A93A10', accentBg:'rgba(200,72,26,0.10)', accentBorder:'rgba(200,72,26,0.55)' },
    // The Force and Destiny skin: the holocron. Temple night, bronze corner
    // brackets, holocron faces for the characteristics, lightsabers as the
    // rules and gauges, and Morality as two locked blades (style.css "Force
    // and Destiny skin"; FdSkin below adds the blades and turns the sheet
    // from Jedi to Sith as Morality falls). The accent is the bronze of the
    // frames, which reads as small text on the night panels; holocron blue
    // is kept for light.
    skinFad:    { skin:'fad',      title:'Force and Destiny', sub:'The holocron', bg:'#090C16', surface:'#0F1626', surface2:'#0B1322', border:'#3A4660', text:'#EDE8DA', muted:'#A9AFBD', accent:'#C9A45C', swatchAccent:'#7CC4FF', accentBg:'rgba(124,196,255,0.10)', accentBorder:'rgba(124,196,255,0.5)' },
    // The Nar Shaddaa skin: the smugglers' moon after dark. Neon-tube panels
    // in hot pink, cyan, gold and lime, marquee bulbs, sabacc chips and a
    // rain-wet skyline (style.css "Nar Shaddaa skin"). A setting skin, so
    // No game line brings it in. How brightly it glows and moves is a
    // setting of its own (NEON_KEY), and narIntro introduces its settings.
    skinNar:    { skin:'nar',      title:'Nar Shaddaa', sub:'Neon, sabacc and scum', bg:'#120A1F', surface:'#1E1330', surface2:'#170E27', border:'#54407A', text:'#F6EEFF', muted:'#C9BADF', accent:'#FF4FB0', accentBg:'rgba(255,79,176,0.13)', accentBorder:'rgba(255,79,176,0.55)' },
    // The First Order skin: regime banners over a polished black deck
    // (style.css "First Order skin"): poster lettering, a crimson pennant,
    // white armor tiles. It replaced the older Galactic Empire skin, whose
    // saved choice now opens this one (getThemePref). Its accent is Armor
    // White, so every highlight reads cleanly as text; Order Crimson tints
    // selections (accentBg, accentBorder) and the swatch, and the CSS uses it
    // as a field for white lettering.
    // The Mandalorian skin: three looks in one, chosen by helmet (MANDOS,
    // mandoChooser; style.css "Mandalorian skin"). Boba Fett is battle-worn
    // armor plate over a dark flight suit, Din Djarin is brushed beskar on black,
    // Sabine Wren is spray paint on a dark wall. Each clan below replaces
    // the colours on this line while its helmet is the one chosen. A
    // setting skin: no game line brings it in.
    skinMando:  { skin:'mando', title:'Mandalorian', sub:'Three helmets, three looks', bg:'#0B0C0E', surface:'#15181B', surface2:'#101214', border:'#33383D', text:'#DFE5EA', muted:'#8B949C', accent:'#DFE5EA', swatchAccent:'#E2632A', accentBg:'rgba(223,229,234,0.10)', accentBorder:'rgba(223,229,234,0.6)',
      clans: {
        boba:   { bg:'#111416', surface:'#1D2326', surface2:'#161A1C', border:'#3A4448', text:'#F3EAD2', muted:'#A9B4B6', accent:'#E3A829', accentBg:'rgba(79,130,89,0.20)', accentBorder:'rgba(79,130,89,0.85)' },
        din:    { bg:'#0A0B0D', surface:'#14171A', surface2:'#101214', border:'#3A4046', text:'#E6EBEF', muted:'#9BA4AC', accent:'#FF8A2B', accentBg:'rgba(255,138,43,0.14)', accentBorder:'rgba(255,138,43,0.7)' },
        sabine: { bg:'#120A18', surface:'#1C1026', surface2:'#160C1F', border:'#4A2D66', text:'#FBEEFF', muted:'#B89BD0', accent:'#FFD23F', accentBg:'rgba(230,57,155,0.16)', accentBorder:'rgba(230,57,155,0.7)' },
      } },
    skinFirstOrder: { skin:'firstorder', title:'First Order', sub:'Banners and armor', bg:'#0C0E11', surface:'#181B20', surface2:'#111317', border:'#2C323A', text:'#F1F3F5', muted:'#A3ACB6', accent:'#F1F3F5', swatchAccent:'#C1121F', accentBg:'rgba(193,18,31,0.16)', accentBorder:'rgba(193,18,31,0.8)' },
  };
  // The skin each game line brings in when it is chosen for a character.
  const GAME_SKIN = { eote: 'skinEote', aor: 'skinAor', fad: 'skinFad' };

  // The saved preference is a theme key.
  function getThemePref() {
    const v = localStorage.getItem('sw_theme') || 'crawl';
    if (v === 'skinEmpire') return 'skinFirstOrder';   // the retired Galactic Empire skin
    // A saved theme that has since been removed opens as the default.
    return THEMES[v] ? v : 'crawl';
  }
  // Settings > Display > Neon intensity: how brightly the Nar Shaddaa skin's
  // signs glow and how much they flicker ('heavy', the default, 'medium' or
  // 'sparse'). It becomes data-neon on
  // <html>; only that skin's rules read it.
  const NEON_KEY = 'sw_neon';
  const NEON_LEVELS = ['heavy', 'medium', 'sparse'];
  function neonLevel() { const v = localStorage.getItem(NEON_KEY); return NEON_LEVELS.includes(v) ? v : 'heavy'; }
  // Settings > Theme > Squadron: whose colours the Age of Rebellion skin
  // paints on the starbird, the wing stripes and career skills. It becomes
  // data-squadron on <html>; only that skin's rules read it.
  const SQUAD_KEY = 'sw_squadron';
  const SQUADS = ['red', 'gold', 'blue', 'green'];
  function squadron() { const v = localStorage.getItem(SQUAD_KEY); return SQUADS.includes(v) ? v : 'red'; }
  // Settings > Theme > Helmet: which Mandalorian the Mandalorian skin is,
  // in the order the owner asked for. It becomes data-clan on <html>; only
  // that skin's rules read it, and paintTheme takes that clan's colours.
  const MANDO_KEY = 'sw_mando';
  const MANDOS = ['boba', 'din', 'sabine'];
  const MANDO_INFO = {
    boba:   { name: 'Boba Fett',   sub: 'The hunter' },
    din:    { name: 'Din Djarin',  sub: 'The foundling' },
    sabine: { name: 'Sabine Wren', sub: 'The artist' },
  };
  function mandoClan() { const v = localStorage.getItem(MANDO_KEY); return MANDOS.includes(v) ? v : 'boba'; }
  // The rough spray-paint edge Sabine's theme uses (filter: url(#md-spray)),
  // and the worn edge on Boba Fett's tallies (filter: url(#bf-rough)).
  function mandoDefs() {
    if (document.getElementById('md-defs') || !document.body) return;
    document.body.insertAdjacentHTML('beforeend', `<svg id="md-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      <filter id="md-spray" x="-10%" y="-40%" width="120%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.09" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="22" result="d"/><feGaussianBlur in="d" stdDeviation="0.5"/></filter>
      <filter id="bf-rough"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
    </defs></svg>`);
  }
  let _appliedTheme = null;
  function applyTheme(key) {
    localStorage.setItem('sw_theme', key);
    paintTheme(THEMES[key] ? key : 'crawl');
  }
  // The retired "Match the Game" choice settles on the skin of whichever
  // character is open, once that character has loaded (first render).
  function settleAutoTheme() {
    if (localStorage.getItem('sw_theme') === 'auto') applyTheme(GAME_SKIN[state.game] || 'crawl');
  }
  function paintTheme(key) {
    const base = THEMES[key] || THEMES.crawl;
    const t = base.clans ? Object.assign({}, base, base.clans[mandoClan()]) : base;
    document.documentElement.dataset.clan = mandoClan();
    if (t.skin === 'mando') mandoDefs();
    // The Nar Shaddaa skin introduces its settings each time it comes on.
    const wasNar = !!(_appliedTheme && THEMES[_appliedTheme] && THEMES[_appliedTheme].skin === 'nar');
    if (t.skin === 'nar' && !wasNar) narIntroSoon();
    _appliedTheme = key;
    document.documentElement.dataset.skin = t.skin || '';
    document.documentElement.dataset.neon = neonLevel();
    document.documentElement.dataset.squadron = squadron();
    NarSky.sync(); NarPlates.sync(); EoSkin.sync(); EoEnd.sync(); ArSkin.sync(); FdSkin.sync();
    const r = document.documentElement.style;
    r.setProperty('--bg',            t.bg);
    r.setProperty('--surface',       t.surface);
    r.setProperty('--surface2',      t.surface2);
    r.setProperty('--border',        t.border);
    r.setProperty('--text',          t.text);
    r.setProperty('--muted',         t.muted);
    r.setProperty('--accent',        t.accent);
    r.setProperty('--accent-bg',     t.accentBg);
    r.setProperty('--accent-border', t.accentBorder);
  }

  function initTheme() {
    // 'auto' is left in storage for settleAutoTheme, which needs the character.
    if (localStorage.getItem('sw_theme') === 'auto') paintTheme('crawl');
    else applyTheme(getThemePref());
  }

  // -- Effects ---------------------------------------------------------------
  // Effects that can be switched on or off in Settings, remembered per device
  // like the theme:
  //   hyper  the hyperspace streak that plays when a tab opens (default off)
  //   holo   the hologram treatment, which is the whole of css/hologram.css (default on)
  //   sound  sound effects, see app/sound.js (default on)
  //   dice   the floating dice button, see app/gmcalls.js (default off)
  //   sabers every on/off switch drawn as the character's lightsaber; off
  //          gives plain switches (html.plain-switches; default off, and
  //          index.html reads the same key before the first paint)
  //   rain   the rain over the Nar Shaddaa skin's skyline; off sets
  //          html.no-rain (default off; reduced motion stops it anyway)
  //   skyanim the moving Nar Shaddaa skyline; off sets html.no-skyanim, which
  //          shows the still painting (default off; reduced motion does the
  //          same; index.html reads the same key before the first paint)
  // The fan-project notice, shown under Home and under Settings > Account.
  const LEGAL = 'An unofficial, fan-made tool: free, with no ads and nothing for sale. It is not affiliated with, endorsed or sponsored by Lucasfilm Ltd., Disney, Fantasy Flight Games, Edge Studio or Asmodee. Star Wars and all related names, characters and marks are trademarks of Lucasfilm Ltd. The roleplaying games belong to their publishers, and you need their rulebooks to play.';
  const SET_TAB_KEY = 'sw_settings_tab';   // the Settings tab open last
  const FX = {
    sabers: { key: 'sw_fx_sabers', label: 'I fuckin’ love Lightsabers!', note: 'Every on/off switch in the app is your lightsaber. Switch this off for plain switches', offByDefault: true },
    hyper: { key: 'sw_fx_hyper', label: 'Hyperspace streak', note: 'Star streaks when a tab opens', offByDefault: true },
    holo:  { key: 'sw_fx_holo',  label: 'Holograms',         note: 'Blue projected look on the name bar, ships and companions' },
    sound: { key: 'sw_fx_sound', label: 'Sound',             note: 'Beeps, dice, jumps and more, made in your browser' },
    boot:  { key: 'sw_fx_boot',  label: 'Start-up sequence', note: 'A datapad boot readout when the app opens' },
    droid: { key: 'sw_fx_droid', label: 'Droid chatter',     note: 'The droids aboard pipe up now and then' },
    tips:  { key: 'sw_fx_droid_tips', label: 'Droid tips',   note: 'Rules tips from the droids, with Droid chatter on. Each tip folds into a droid head on the screen edge: tap it to read again, drag it to the X to dismiss' },
    hum:   { key: 'sw_fx_hum',   label: 'Background hum',    note: 'A low starship hum while the app is open (with Sound on)', offByDefault: true },
    scope: { key: 'sw_fx_scope', label: 'Targeting computer', note: 'A scope closes in on attack rolls and locks on a hit' },
    skyanim: { key: 'sw_fx_skyanim', label: 'Animated background', note: 'The Nar Shaddaa skyline comes alive: ships cross, signs flicker and beacons blink. Off shows the skyline standing still, with no traffic', offByDefault: true },
    rain:  { key: 'sw_fx_rain',  label: 'Rain',              note: 'Rain falling over the Nar Shaddaa skin’s skyline', offByDefault: true },
    dice:  { key: 'sw_fx_dicebtn', label: 'Floating dice button', note: 'A round button that opens and closes the dice tray from any tab, in Play and Game Master mode. Drag it wherever suits you, or drop it on the X to put it away', offByDefault: true },
    crawlopen: { key: 'sw_fx_crawlopen', label: 'Crawl on opening', note: 'Your character’s opening crawl plays when you open them from Home, once each visit' },
    treetools: { key: 'sw_fx_treetools', label: 'Tree tools', note: 'A panel under each talent tree for redrawing which boxes link together, for a tree whose lines do not match your book', offByDefault: true },
    swipe: { key: 'sw_fx_swipe', label: 'Swipe between tabs', note: 'On a touch screen, a swipe left or right across the page moves to the next tab, in Play and Game Master mode. Off leaves the tab bar as the only way to change tab', offByDefault: true },
  };
  // How often the droids speak: each level scales the chance that a moment
  // brings a line, and the quiet spell kept between lines.
  const DROID_FREQ_KEY = 'sw_droid_freq';
  const DROID_FREQS = [
    { name: 'Rarely', note: 'About half as often, with long quiet spells', chance: 0.5, wait: 2 },
    { name: 'Now and then', note: 'The usual amount', chance: 1, wait: 1 },
    { name: 'Often', note: 'Noticeably more, with shorter quiet spells', chance: 1.7, wait: 0.5 },
    { name: 'Constantly', note: 'Almost every chance they get', chance: 4, wait: 0.15 },
  ];
  function droidFreq() {
    const n = parseInt(localStorage.getItem(DROID_FREQ_KEY), 10);
    return DROID_FREQS[n >= 0 && n < DROID_FREQS.length ? n : 1];
  }
  function fxOn(name) {
    const v = localStorage.getItem(FX[name].key);
    return v ? v !== 'off' : !FX[name].offByDefault;
  }
  // How a tab change looks: 'readout' (panels power on, with the hyperspace
  // streak if that is on) or 'wipe' (the films' screen wipes; see goToStep).
  const TRANSITION_KEY = 'sw_fx_transition';
  function transitionMode() { return localStorage.getItem(TRANSITION_KEY) === 'wipe' ? 'wipe' : 'readout'; }
  function setFx(name, on) {
    localStorage.setItem(FX[name].key, on ? 'on' : 'off');
    applyFx();
  }
  // An Effects switch: the character's lightsaber (sabers.js), whose blade
  // ignites when it is on and retracts when it is off. A real switch to
  // screen readers.
  function saberSwitch(name, label, on) {
    return Sabers.switchHtml(state, { on, label, attrs: `data-fx="${name}"` });
  }
  // Flips one effect from its switch, with the lightsaber's sound: heard
  // igniting once it is on, and retracting while it still is.
  function flipFx(name) {
    const on = !fxOn(name);
    if (!on) Sound.play(Sabers.flipSound(false));
    setFx(name, on);
    if (on) Sound.play(Sabers.flipSound(true));
    return on;
  }
  // The Nar Shaddaa skin's Neon intensity picker. It is drawn in Settings >
  // Display and in narIntro; syncNarControls keeps every copy on screen true.
  const NEON_NAME = 'Neon intensity';
  const NEON_NOTE = 'How brightly the signs glow and how much they flicker. Heavy is the full show, with flickering tubes and a breathing sky; Sparse keeps the signs lit but still';
  function neonPickHtml() {
    return `<div class="view-toggle" data-neon-group role="group" aria-label="${NEON_NAME}">${NEON_LEVELS.map(l =>
      `<button type="button" class="view-mode-btn${neonLevel() === l ? ' active' : ''}" data-neon-level="${l}" aria-pressed="${neonLevel() === l}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('')}</div>`;
  }
  function setNeon(level) {
    if (!NEON_LEVELS.includes(level)) return;
    localStorage.setItem(NEON_KEY, level);
    document.documentElement.dataset.neon = neonLevel();
    Sound.play('toggle');
    syncNarControls();
  }
  // The Mandalorian skin's helmets: three buttons, in Settings > Theme under
  // the skins and in the full-screen chooser that opens when the skin is
  // picked. Each helmet is one file in icons/mando/.
  const MANDO_NAME = 'Helmet';
  const MANDO_NOTE = 'Which Mandalorian the skin is. Each helmet is its own look: colours, lettering, emblem and ship';
  function mandoPickHtml() {
    const v = (((document.querySelector('script[src*="app/wizard.js"]') || {}).src || '').split('v=')[1]) || '1';
    return `<div class="md-helms" role="group" aria-label="${MANDO_NAME}">${MANDOS.map(k =>
      `<button type="button" class="md-helm${mandoClan() === k ? ' active' : ''}" data-mando="${k}" aria-pressed="${mandoClan() === k}"><img src="icons/mando/helm-${k}.svg?v=${v}" alt="" draggable="false"><b>${MANDO_INFO[k].name}</b><small>${MANDO_INFO[k].sub}</small></button>`).join('')}</div>`;
  }
  function setMando(k) {
    if (!MANDOS.includes(k)) return;
    localStorage.setItem(MANDO_KEY, k);
    if (_appliedTheme && THEMES[_appliedTheme] && THEMES[_appliedTheme].skin === 'mando') paintTheme(_appliedTheme);
    else document.documentElement.dataset.clan = mandoClan();
    Sound.play('toggle');
    document.querySelectorAll('[data-mando]').forEach(el => {
      const on = el.dataset.mando === mandoClan();
      el.classList.toggle('active', on);
      el.setAttribute('aria-pressed', String(on));
    });
  }
  // "Choose your helmet": shown when the Mandalorian skin is picked.
  function mandoChooser() {
    if (document.querySelector('.md-choose')) return;
    const wrap = document.createElement('div');
    wrap.className = 'md-choose';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Choose your helmet');
    wrap.innerHTML = `<div class="md-choose-in"><h2>Choose your helmet</h2><p>Each one is its own look. You can change it any time in Settings, under Theme.</p>${mandoPickHtml()}</div>`;
    document.body.appendChild(wrap);
    const close = () => {
      document.removeEventListener('keydown', onKey, true);
      wrap.classList.add('out');
      setTimeout(() => wrap.remove(), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
    };
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }
    document.addEventListener('keydown', onKey, true);
    wrap.addEventListener('click', e => {
      const b = e.target.closest('[data-mando]');
      if (b) { setMando(b.dataset.mando); close(); }
      else if (e.target === wrap) close();
    });
    const cur = wrap.querySelector('.md-helm.active');
    if (cur) cur.focus();
  }

  // The Age of Rebellion skin's Squadron picker, in Settings > Theme under
  // the skins: four patches, each drawn in its own colours by the skin.
  const SQUAD_NAME = 'Squadron';
  const SQUAD_NOTE = 'Your markings in the Age of Rebellion skin: the colour of your starbird, the wing stripes under your name and the pips on your career skills';
  function squadPickHtml() {
    return `<div class="sq-patches" data-squad-group role="group" aria-label="${SQUAD_NAME}">${SQUADS.map(q =>
      `<button type="button" class="sq-patch${squadron() === q ? ' active' : ''}" data-squad="${q}" aria-pressed="${squadron() === q}"><span class="sq-box" aria-hidden="true"></span><span class="sq-bird" aria-hidden="true"></span><span class="sq-name">${q[0].toUpperCase() + q.slice(1)}</span><span class="sq-sub">Squadron</span><span class="sq-aure" aria-hidden="true">${q}</span></button>`).join('')}</div>`;
  }
  function setSquadron(q) {
    if (!SQUADS.includes(q)) return;
    localStorage.setItem(SQUAD_KEY, q);
    document.documentElement.dataset.squadron = squadron();
    Sound.play('toggle');
    document.querySelectorAll('[data-squad]').forEach(el => {
      const on = el.dataset.squad === squadron();
      el.classList.toggle('active', on);
      el.setAttribute('aria-pressed', String(on));
    });
    ArSkin.sync();
  }
  function syncNarControls() {
    ['skyanim', 'rain'].forEach(name => document.querySelectorAll(`[data-fx="${name}"]`).forEach(el =>
      el.setAttribute('aria-checked', String(fxOn(name)))));
    document.querySelectorAll('[data-neon-level]').forEach(el => {
      const on = el.dataset.neonLevel === neonLevel();
      el.classList.toggle('active', on);
      el.setAttribute('aria-pressed', String(on));
    });
  }

  // ── Folding tab headers ────────────────────────────────────────────────────
  // Every tab's header (.step-header: a title, and a paragraph saying what the
  // tab is for) shows its title alone until it is opened from the title's
  // underlined words. The headers are written in dozens of places across the app's
  // files, in every mode, so they are dressed here as they arrive on the page.
  // Which ones are open is remembered per device, by title.
  const HDR_KEY = 'sw_hdr_open';
  let _hdrN = 0;
  function openHeaders() {
    try { const a = JSON.parse(localStorage.getItem(HDR_KEY) || '[]'); return new Set(Array.isArray(a) ? a : []); }
    catch (e) { return new Set(); }
  }
  function dressHeaders() {
    const fresh = document.querySelectorAll('.step-header:not([data-hdr])');
    if (!fresh.length) return;
    const open = openHeaders();
    fresh.forEach(h => {
      const h2 = h.querySelector(':scope > h2'), p = h.querySelector(':scope > p');
      h.dataset.hdr = '';
      if (!h2 || !p) return;   // nothing to fold
      // The title's own words: its rules link and chevron are not part of it.
      const id = [...h2.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
      h.dataset.hdr = id;
      // The words are the switch, so they wear the fold underline (.fold-lbl).
      const words = [];
      [...h2.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).forEach(n => {
        const s = document.createElement('span');
        s.className = 'fold-lbl';
        s.textContent = n.textContent.replace(/\s+/g, ' ').trim();
        n.replaceWith(s, ' ');
        words.push(s);
      });
      const on = open.has(id);
      h.classList.add('hdr-fold');
      h.classList.toggle('hdr-open', on);
      if (!p.id) p.id = 'hdr-about-' + (++_hdrN);
      // The underlined words are the control, for the keyboard and screen
      // readers too, so a title that has them gets no chevron. Only a title
      // with no words of its own (all of it inside other elements) keeps one.
      const key = words[0];
      if (key) {
        key.setAttribute('role', 'button');
        key.tabIndex = 0;
        key.setAttribute('aria-expanded', String(on));
        key.setAttribute('aria-controls', p.id);
        key.title = 'What this tab is for';
      }
      // The title's controls (its rules link, and the chevron when there is
      // one) share one wrapper, so a skin can set them apart from the words:
      // Nar Shaddaa centres the title alone. Elsewhere the wrapper changes
      // nothing.
      const link = h2.querySelector(':scope > .rule-link');
      const chev = key ? '' : `<button type="button" class="hdr-chev" aria-expanded="${on}" aria-controls="${p.id}" aria-label="What this tab is for" title="What this tab is for">&#9662;</button>`;
      if (link || chev) h2.insertAdjacentHTML('beforeend', `<span class="hdr-tools">${chev}</span>`);
      if (link) {
        h2.lastElementChild.prepend(link);
        // A second copy of the rules link opens the description. Only the
        // Nar Shaddaa skin shows it, in place of the one beside the title, so
        // its sign carries nothing but its words until it is opened.
        const copy = link.cloneNode(true);
        copy.classList.add('hdr-rule');
        p.prepend(copy);
      }
    });
  }
  function flipHeader(h) {
    const on = !h.classList.contains('hdr-open');
    h.classList.toggle('hdr-open', on);
    h.querySelectorAll('.hdr-chev, :scope > h2 > .fold-lbl[role="button"]').forEach(c => c.setAttribute('aria-expanded', String(on)));
    const open = openHeaders();
    if (on) open.add(h.dataset.hdr); else open.delete(h.dataset.hdr);
    try { localStorage.setItem(HDR_KEY, JSON.stringify([...open])); } catch (e) {}
  }
  function initHeaderFolds() {
    dressHeaders();
    new MutationObserver(dressHeaders).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('click', e => {
      // The title opens and closes a header. In the Nar Shaddaa skin the
      // whole sign does, and its chevron is not drawn.
      const nar = document.documentElement.dataset.skin === 'nar';
      const hit = e.target.closest && e.target.closest(nar ? '.step-header' : '.step-header > h2');
      const h = hit && (nar ? hit : hit.parentElement);
      if (!h || !h.classList.contains('hdr-fold')) return;
      // A rules link, or a link in the description, keeps its own job.
      if (e.target.closest('a, button:not(.hdr-chev), input, select, textarea, label')) return;
      // Dragging across the description to copy it is not a tap.
      const sel = window.getSelection && window.getSelection();
      if (sel && !sel.isCollapsed && h.contains(sel.anchorNode)) return;
      flipHeader(h);
    });
    // The title's words take Enter and Space, as a button does.
    document.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const key = e.target.closest && e.target.closest('.step-header.hdr-fold > h2 > .fold-lbl[role="button"]');
      if (!key) return;
      e.preventDefault();
      flipHeader(key.closest('.step-header'));
    });
  }

  // ── The Nar Shaddaa skin's introduction ────────────────────────────────────
  // A pop-up each time the skin comes on (app start, or picked in Settings >
  // Theme): it names the skin's three settings, lets the player set them there
  // and then, and says where they live. "Don't show this again" is remembered
  // per device, like the settings themselves.
  // Settings > Display > City view: the app steps aside and leaves the
  // skyline on its own (html.ns-view; style.css hides the page). One clear
  // button covers the window, so a tap, a click or Escape brings the app back.
  function narView() {
    const root = document.documentElement;
    if (root.dataset.skin !== 'nar' || document.getElementById('ns-view')) return;
    const veil = document.createElement('button');
    veil.type = 'button';
    veil.id = 'ns-view';
    veil.setAttribute('aria-label', 'Back to the app');
    veil.innerHTML = '<span class="ns-view-hint">Tap anywhere to come back</span>';
    document.body.append(veil);
    root.classList.add('ns-view');
    veil.focus({ preventScroll: true });
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); leave(); } };
    function leave() {
      document.removeEventListener('keydown', onKey, true);
      veil.remove();
      root.classList.remove('ns-view');
      root.classList.add('ns-view-back');
      setTimeout(() => root.classList.remove('ns-view-back'), 450);
      document.getElementById('btn-settings')?.focus({ preventScroll: true });
    }
    veil.addEventListener('click', leave);
    document.addEventListener('keydown', onKey, true);
  }

  const NAR_INTRO_KEY = 'sw_nar_intro';   // 'off' once the player has ticked the box
  let _narIntroT = 0;
  function narIntroSoon() {
    if (localStorage.getItem(NAR_INTRO_KEY) === 'off') return;
    clearTimeout(_narIntroT);
    const go = () => {
      const root = document.documentElement;
      if (root.dataset.skin !== 'nar' || document.querySelector('.ns-intro')) return;
      // Not over the start-up sequence, and not before the app is drawn.
      if (root.classList.contains('boot') || !document.body || typeof state === 'undefined' || !state) { _narIntroT = setTimeout(go, 400); return; }
      narIntro();
    };
    _narIntroT = setTimeout(go, 350);
  }
  function narIntro() {
    const row = (name, note, control, cls = '') => `
        <div class="fx-row${cls}">
          <div class="fx-row-text"><span class="fx-row-name">${name}</span><span class="fx-row-note">${note}</span></div>
          ${control}
        </div>`;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wrap = transmission('Welcome to Nar Shaddaa', '', `
          <label class="ns-intro-skip"><input type="checkbox" data-ns-skip> Don’t show this again</label>
          <button type="button" class="btn btn-primary btn-sm" data-ask="ok">Done</button>`);
    wrap.classList.add('ns-intro');
    wrap.querySelector('.ask-msg').innerHTML = `
        <p>This skin has three settings of its own. The moving parts start switched off, because they ask more of your device. Set them how you like; the skin changes behind this box as you do.</p>
        <div class="ns-intro-rows">
          ${row(FX.skyanim.label, 'Ships cross the skyline, signs flicker and beacons blink. Off leaves the skyline standing still', saberSwitch('skyanim', FX.skyanim.label, fxOn('skyanim')))}
          ${row(FX.rain.label, 'Rain falls over the skyline', saberSwitch('rain', FX.rain.label, fxOn('rain')))}
          ${row(NEON_NAME, NEON_NOTE, neonPickHtml(), ' ns-intro-stack')}
        </div>
        ${still ? '<p class="ns-intro-note">Your device asks for reduced motion, so the background and the rain stay still whatever is set here.</p>' : ''}
        <p class="ns-intro-where">To change these later, open <strong>Settings</strong> (the round port button in the top bar) and choose the <strong>Display</strong> tab. These three rows show there while the Nar Shaddaa skin is on.</p>`;
    const close = () => { wrap.signOff(); document.removeEventListener('keydown', onKey, true); };
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    }
    document.addEventListener('keydown', onKey, true);
    wrap.addEventListener('click', e => {
      const fx = e.target.closest('[data-fx]');
      if (fx) { flipFx(fx.dataset.fx); syncNarControls(); return; }
      const nb = e.target.closest('[data-neon-level]');
      if (nb) { setNeon(nb.dataset.neonLevel); return; }
      if (e.target === wrap || e.target.closest('[data-ask="ok"]')) close();
    });
    wrap.addEventListener('change', e => {
      if (!e.target.matches('[data-ns-skip]')) return;
      if (e.target.checked) localStorage.setItem(NAR_INTRO_KEY, 'off');
      else localStorage.removeItem(NAR_INTRO_KEY);
    });
    wrap.querySelector('[data-ask="ok"]').focus();
  }

  function applyFx() {
    const sheet = document.getElementById('fx-holo-css');
    if (sheet) sheet.media = fxOn('holo') ? 'all' : 'not all';
    document.documentElement.classList.toggle('plain-switches', !fxOn('sabers'));
    document.documentElement.classList.toggle('no-rain', !fxOn('rain'));
    document.documentElement.classList.toggle('no-skyanim', !fxOn('skyanim'));
    NarSky.sync(); NarPlates.sync();
  }

  // ── Edge of the Empire skin furniture ──────────────────────────────────────
  // Two pieces the skin's CSS cannot draw from the page alone (style.css,
  // "Edge of the Empire skin"). They are added once and show only while that
  // skin is on:
  //   #eo-puck    in the top bar: the character's own wanted hologram, with
  //               their Obligation as the price on their head, beside a
  //               tracking fob whose light blinks faster the higher it is.
  //               Play only, and only for a character who has an Obligation.
  //   #eo-ticker  under the top bar: blocks of colour and a slow running line
  //               of Guild chatter with the character's own figures in it.
  // It also sets data-eo-hurt on <html> (0 to 3) for the skin's blaster
  // burns: 1 once wounded, 2 at half the wound threshold or with a Critical
  // Injury, 3 past the threshold.
  const EoSkin = (() => {
    let puck = null, ticker = null, line = null;
    const PUCK = `<svg viewBox="0 0 150 76" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="eo-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD8FF" stop-opacity=".34"/><stop offset="1" stop-color="#9FD8FF" stop-opacity=".05"/></linearGradient>
        <pattern id="eo-scan" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#9FD8FF" fill-opacity=".16"/></pattern>
      </defs>
      <g class="eo-holo">
        <path d="M2 2H126L76 64H52Z" fill="url(#eo-cone)"/><path d="M2 2H126L76 64H52Z" fill="url(#eo-scan)"/>
        <g fill="none" stroke="#BFE6FF" stroke-width="1.4" stroke-linejoin="round">
          <ellipse cx="27" cy="17" rx="7" ry="8.5"/>
          <path d="M15 38C15 30 20 27 27 27S39 30 39 38"/>
          <path d="M21.5 15h11M21 19h12M22.5 23h9" stroke-opacity=".5"/>
        </g>
        <text class="eo-aure" x="46" y="14" font-size="9" letter-spacing=".8">wanted</text>
        <text class="eo-price" x="46" y="31" font-size="16" font-weight="700"></text>
        <text class="eo-why" x="46" y="43" font-size="9" letter-spacing=".5"></text>
      </g>
      <ellipse cx="64" cy="70" rx="20" ry="5.5" fill="#2b2824"/><ellipse cx="64" cy="67.5" rx="20" ry="5.5" fill="#6a655d"/><ellipse cx="64" cy="67" rx="8" ry="2" fill="#D5EEFF"/>
      <rect x="138.5" y="42" width="2.5" height="9" fill="#5a554d"/><rect x="133" y="50" width="14" height="23" rx="2.5" fill="#3a3632" stroke="#5a554d"/>
      <circle class="eo-fob" cx="140" cy="58.5" r="2.8" fill="#ff3b2f"/><path d="M136.5 66h7M136.5 69h7" stroke="#5a554d"/>
    </svg>`;
    // The window in the top bar: the end of a hunt, in the flat bands of the
    // end card's scenes. The quarry rides a hover sled out of town, the hunter
    // behind it against the big sun, to the ship with her ramp down. The bar
    // crops the sides when it is narrow, so the ship and the hunter stand in
    // the middle.
    const VIEW = `<svg viewBox="0 0 560 76" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="560" height="76" fill="#0C1726"/>
      <g fill="#EADFC8"><circle cx="38" cy="5" r=".8"/><circle cx="121" cy="14" r=".7"/><circle cx="166" cy="6" r=".9"/><circle cx="432" cy="6" r=".8"/><circle cx="524" cy="13" r=".9"/><circle cx="546" cy="30" r=".7"/></g>
      <path d="M0 9H430a5 5 0 0 1 0 10H0Z" fill="#173247"/><path d="M0 19H496a5 5 0 0 1 0 10H0Z" fill="#2C4152"/><path d="M0 29H462a4.5 4.5 0 0 1 0 9H0Z" fill="#7A3536"/>
      <path d="M0 38H522a4.5 4.5 0 0 1 0 9H0Z" fill="#B6462F"/><path d="M0 47H486a4.5 4.5 0 0 1 0 9H0Z" fill="#D96C2C"/><path d="M0 56H530a5 5 0 0 1 0 10H0Z" fill="#ECA43A"/>
      <circle cx="341" cy="43" r="23" fill="#FBE6AD"/><circle cx="391" cy="21" r="7" fill="#E8843A"/>
      <path d="M0 66V52L14 51L22 43H62L70 53L84 55L96 64H140L152 57L176 56L190 66Z" fill="#7A3536"/><path d="M50 43H62L70 53L84 55L96 64H74L62 53Z" fill="#5A2C30"/>
      <g fill="#33202A"><path d="M404 66V55H410C411 48 417 45 423 45S435 48 436 55H442V58H450C451 54 455 52 459 52S467 54 468 58H474V66Z"/><path d="M486 66L487.5 46H490.5L492 66ZM483 51H495V52.5H483ZM484 57H494V58.5H484ZM422 37H424V46H422Z"/></g>
      <path d="M412 57H416V61H412ZM421 57H425V61H421ZM457 59H461V62H457ZM487.8 43H490.2V46H487.8Z" fill="#F6B84B"/><path d="M431 66V60C431 57 436 57 436 60V66Z" fill="#FBE6AD"/>
      <path d="M0 63C90 60 150 66 260 64C360 62 450 66 534 64a6 6 0 0 1 0 12H0Z" fill="#F0C878"/>
      <path d="M0 68C60 65 120 69 190 69C150 72 70 71 0 73ZM376 70C430 66 480 69 536 69a3 3 0 0 1 0 5H430C410 73 396 72 376 70Z" fill="#C4602F"/>
      <path d="M0 72C80 70 160 75 250 73C340 72 420 75 500 75V76H0Z" fill="#1D1620"/>
      <path d="M205 67.5L285 66.6L366 67.4L330 69.4L230 69.6Z" fill="#A8512F"/>
      <g transform="translate(171 -36) scale(.185)">
        <path d="M290 462H340L346 478H334V526L356 550H280L306 524V478ZM375 462H416L420 478H410V522L428 545H362L386 520V478Z" fill="#1D1620"/>
        <path d="M360 292L470 310L476 301L512 306L640 302L678 345L622 372L597 396L500 368L370 310Z" fill="#1D1620"/>
        <path d="M372 298L470 310L476 301L512 306L628 302L624 312L516 326L440 316Z" fill="#C9703A"/>
        <path d="M318 262C360 252 415 266 445 280C460 289 470 297 476 303L470 314L380 302L330 305Z" fill="#8F452E"/>
        <path d="M240 308C236 284 246 264 270 257C285 248 300 246 312 248C345 252 374 264 382 300L345 306Z" fill="#F4CF7C"/>
        <path d="M241 308C237 284 247 264 271 257C286 249 300 247 312 249C345 253 373 265 381 300M262 306C264 280 278 258 302 249M300 306C300 280 306 262 318 250M342 300C344 280 334 260 314 249" fill="none" stroke="#1D1620" stroke-width="8"/>
        <path d="M290 310L380 303L517 372L597 395L580 421L541 492L512 478L418 470L384 478L340 474L290 462Z" fill="#5E3338"/><path d="M517 372L597 395L580 421L541 492L517 480Z" fill="#33202A"/>
        <path d="M404 316L442 338L500 364V398L419 470L343 472C372 450 398 400 404 316Z" fill="#F0B950"/>
        <path d="M241 440L300 436L380 444L350 475L264 459Z" fill="#1D1620"/><path d="M241 308L252 304L338 302L325 340V441H241Z" fill="#C9703A"/><path d="M241 308L251 305V441H241Z" fill="#FBE6AD"/><path d="M258 316H284V430H258Z" fill="#1D1620"/><path d="M262 376H280V410H262Z" fill="#FBE6AD"/>
        <path d="M180 322L241 333V350L210 342L180 334ZM298 303L330 310L346 298L382 318V342L360 348L330 332L298 316Z" fill="#1D1620"/>
        <path d="M660 221C700 214 735 232 752 254C774 282 772 310 752 330C740 345 715 355 700 352L664 341Z" fill="#1D1620"/><ellipse cx="660" cy="280" rx="46" ry="60" fill="#C9703A"/><path d="M660 220C635 220 614 247 614 280C614 313 635 340 660 340C640 334 625 312 625 280C625 248 640 226 660 220Z" fill="#FBE6AD"/><ellipse cx="661" cy="280" rx="33" ry="46" fill="#1D1620"/><circle cx="661" cy="279" r="13" fill="#F0B950"/>
        <path d="M413 472V395L429 380H463L491 396V476Z" fill="#FBE6AD"/><path d="M424 470V400L434 391H457L480 404V476Z" fill="#F6B84B"/>
        <path d="M418 470L555 555L524 552L424 490Z" fill="#1D1620"/><path d="M420 470L494 474L634 548L570 555Z" fill="#5E3338"/><path d="M418 468L438 470L580 549L572 556H554ZM486 473L502 474L636 546L616 550Z" fill="#F0B950"/>
        <circle class="eo-nav" cx="706" cy="222" r="10" fill="#FF3B2F"/>
        <g transform="translate(652 553) scale(1.4) translate(-603 -553)">
          <path d="M620 512H742L752 549H610Z" fill="#F0B950"/><path d="M606 486H758V508H606Z" fill="#1D1620"/><path d="M622 506H650V513H622ZM666 506H694V513H666ZM713 506H741V513H713Z" fill="#FFF6DA"/>
          <path d="M622 478C624 471 632 469 640 473L650 474C660 467 680 464 692 468L722 475C730 468 742 468 746 476C748 481 747 484 745 487H625Z" fill="#B9D6D2"/>
          <path d="M812 510L824 503L850 522L858 538L866 543V553H845L849 545L825 528ZM806 420L812 433L813 458H806L803 432Z" fill="#1D1620"/>
          <path d="M793 456C805 449 816 452 821 463C827 477 846 496 876 506L868 520L858 527L835 518L812 500L798 475Z" fill="#B6462F"/>
          <path d="M786 461L797 456L808 470L821 496L820 513L798 520L799 553H774L776 548L785 543L781 513L799 500L789 486L760 492L746 489L750 482L778 477Z" fill="#1D1620"/>
          <path d="M770 446C771 437 779 432 786 433C796 434 799 444 797 456L785 462L777 466L772 459Z" fill="#33202A"/><path d="M771 448L791 444V449L778 452L780 464L777 465L772 459Z" fill="#FBE6AD"/>
        </g>
      </g>
    </svg>`;
    let view = null;
    function build() {
      const header = document.querySelector('#site-header');
      if (!header) return false;
      if (!view) {
        view = document.createElement('div');
        view.id = 'eo-view'; view.setAttribute('aria-hidden', 'true');
        view.innerHTML = VIEW;
        header.insertBefore(view, header.querySelector('.header-mid'));
      }
      if (!puck) {
        puck = document.createElement('div');
        puck.id = 'eo-puck'; puck.hidden = true; puck.setAttribute('role', 'img');
        puck.innerHTML = PUCK;
        header.insertBefore(puck, header.querySelector('.header-mid'));
      }
      if (!ticker) {
        ticker = document.createElement('div');
        ticker.id = 'eo-ticker'; ticker.setAttribute('aria-hidden', 'true');
        ticker.innerHTML = '<i></i><i></i><i></i><span><b></b></span>';
        header.insertAdjacentElement('afterend', ticker);
      }
      return true;
    }
    // What the sheet knows about the open character, or null outside Play.
    function facts() {
      try {
        if (getPlayMode() !== 'play' || _home || !state) return null;
        const d = Engine.derive(state) || {};
        const ob = Engine.activeMechanic(state) === 'obligation' && state.obligation && state.obligation.type ? state.obligation : null;
        return {
          name: (state.name || '').trim(),
          ob: ob ? { type: String(ob.type), mag: Math.max(0, +ob.magnitude || 10) } : null,
          wounds: Math.max(0, state.woundCur || 0), wt: d.wound_threshold || 0,
          strain: Math.max(0, state.strainCur || 0), st: d.strain_threshold || 0,
          crits: Array.isArray(state.crits) ? state.crits.length : 0,
        };
      } catch (e) { return null; }
    }
    function sync() {
      const root = document.documentElement;
      if (root.dataset.skin !== 'eote') { delete root.dataset.eoHurt; root.style.removeProperty('--eo-tab'); return; }
      if (!build()) return;
      // The number on a page's title card is the open tab's place in line.
      // The stylesheet counts the tabs itself where they are drawn; on a
      // phone they are not, so it is said here as well.
      const steps = [...document.querySelectorAll(document.body.classList.contains('create-mode') ? '.rail-step' : '.progress-step')];
      const at = steps.findIndex(s => s.classList.contains('active'));
      const n = at < 0 || steps[at].offsetParent ? 0 : steps.slice(0, at + 1).filter(s => s.classList.contains('active') || !s.classList.contains('lookup')).length;
      if (n) root.style.setProperty('--eo-tab', `"${String(n).padStart(2, '0')}"`); else root.style.removeProperty('--eo-tab');
      const f = facts();
      // The puck
      const ob = f && f.ob;
      puck.hidden = !ob;
      if (ob) {
        puck.querySelector('.eo-price').textContent = (ob.mag * 1000).toLocaleString('en-US');
        puck.querySelector('.eo-why').textContent = `${ob.type.toUpperCase().slice(0, 9)} ${ob.mag}`;
        puck.setAttribute('aria-label', `Obligation: ${ob.type} ${ob.mag}. The price on your head.`);
        puck.title = `Obligation: ${ob.type} ${ob.mag}. The price on your head.`;
        puck.style.setProperty('--eo-fob', ob.mag <= 10 ? '2.2s' : ob.mag <= 20 ? '1.6s' : ob.mag <= 35 ? '1.1s' : ob.mag <= 50 ? '0.75s' : '0.45s');
      }
      // The running line
      const bits = ['Guild net', 'Outer Rim'];
      if (f) {
        if (f.name) bits.push(f.name);
        if (ob) bits.push(`Obligation ${ob.mag} ${ob.type}`);
        if (f.wt) bits.push(`Wounds ${f.wounds}/${f.wt}`);
        if (f.st) bits.push(`Strain ${f.strain}/${f.st}`);
        if (f.crits) bits.push(`Critical injuries ${f.crits}`);
        bits.push('Bounty open', 'Docking fees due');
      } else bits.push('No pilot on file', 'Hands wanted', 'Docking fees due');
      const text = bits.join(' \u00B7 ') + ' \u00B7 ';
      if (text !== line) { line = text; ticker.querySelector('b').textContent = text.repeat(6); }
      // The burns
      const hurt = !f ? 0 : f.wt && f.wounds > f.wt ? 3 : (f.crits || (f.wt && f.wounds >= f.wt / 2)) ? 2 : f.wounds > 0 ? 1 : 0;
      root.dataset.eoHurt = String(hurt);
    }
    return { sync };
  })();

  // ── The end card at the foot of a page (Edge of the Empire skin) ────────────
  // #eo-end: a scene from the Outer Rim (img/eote-end/) with a parting word
  // on the dark side of the picture. Each page opened deals another scene and
  // another saying, both shuffled, so none comes round again until the rest
  // have had their turn. It is one element, kept last on whichever page is
  // open (Home, Play and Game Master; Creation has none), and put back when a
  // page redraws itself.
  const EoEnd = (() => {
    // file, what it shows, and how far to enlarge it past its empty sky
    const SCENES = [
      ['sandcrawler', 'A sandcrawler crossing the dunes under two suns', 1.2],
      ['cantina-door', 'The door of the Twin Suns Cantina', 1.2],
      ['landspeeder', 'A landspeeder racing over the flats', 1.18],
      ['moisture-farm', 'A moisture farm under a full moon', 1],
      ['bounty-board', 'Wanted posters on a board under a lamp', 1],
      ['bounty-hunter-ship', 'A bounty hunter loading a prisoner aboard', 1],
      ['hangar-freighter', 'A freighter being refueled in a hangar', 1],
      ['asteroid-field', 'A freighter slipping through an asteroid field', 1],
      ['hyperspace-fighter', 'A starfighter in hyperspace', 1],
    ];
    const SAYINGS = [
      'Keep your head down, spacer', 'Clear skies, spacer', 'Watch your back trail, spacer', 'Every debt comes due, spacer',
      'Get paid up front', 'Sit facing the door', 'Keep the engines warm', 'Trust your gut, not the client',
      'Fuel is cheap. Favors are not', 'Nobody asks questions this far out', 'Never spend it all in one port',
    ];
    const src = scene => `img/eote-end/${scene[0]}.svg`;
    const root = document.documentElement;
    // Deals a list in a random order, then shuffles it and starts again.
    const dealer = list => {
      let pile = [], last = null;
      return () => {
        if (!pile.length) {
          pile = list.slice();
          for (let i = pile.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pile[i], pile[j]] = [pile[j], pile[i]]; }
          if (pile[pile.length - 1] === last) pile.unshift(pile.pop());   // never the same one twice running
        }
        return (last = pile.pop());
      };
    };
    const nextScene = dealer(SCENES), nextSaying = dealer(SAYINGS);
    let card = null, page = null, turn = 0, warmed = false;
    const wanted = () => root.dataset.skin === 'eote' && (_home || document.body.classList.contains('play-mode'));
    function build() {
      card = document.createElement('div');
      card.id = 'eo-end';
      card.innerHTML = '<div class="eo-end-pic"></div><p></p>';
      // A page that redraws itself drops the card: put it back at the foot.
      const mo = new MutationObserver(place);
      [document.querySelector('#step-content'), document.querySelector('#home')].forEach(el => el && mo.observe(el, { childList: true }));
    }
    // The last scene stays up until the new one is ready, and for good if it
    // cannot be fetched.
    async function deal() {
      const mine = ++turn, scene = nextScene();
      card.querySelector('p').textContent = nextSaying() + '\u2026';
      const img = new Image();
      img.alt = scene[1];
      img.draggable = false;
      img.style.setProperty('--z', scene[2]);
      img.src = src(scene);
      try { await img.decode(); } catch (e) { return; }
      if (mine !== turn) return;
      card.querySelector('.eo-end-pic').replaceChildren(img);
      // The rest are small: fetch them now, so they are there offline too.
      if (!warmed) { warmed = true; SCENES.forEach(x => { new Image().src = src(x); }); }
    }
    function place() {
      if (!card) return;
      const host = !wanted() ? null : document.querySelector(_home ? '#home .home-inner' : '#step-content');
      if (!host) { card.remove(); return; }
      if (host.lastElementChild !== card) host.append(card);
    }
    function sync() {
      if (!wanted()) { page = null; if (card) card.remove(); return; }
      if (!card) build();
      place();
      const tab = document.querySelector('.progress-step.active');
      const is = _home ? 'home' : `${getPlayMode()}|${tab ? tab.textContent.trim() : ''}`;
      if (is !== page) { page = is; deal(); }
    }
    return { sync };
  })();

  // ── The Age of Rebellion skin's own furniture ──────────────────────────────
  // Two things the stylesheet cannot draw on its own, added to the page once
  // and shown only while that skin is on:
  //   #ar-doc     the form number printed in the top bar's corner: which form
  //               this is, which sheet of how many, and the squadron.
  //   #ar-stripe  the painted stripe under the top bar.
  //   #ar-plq     a rank plaque under the name, for a character with Duty:
  //               one pip for every ten.
  // It also names the open tab's section for the page title (--ar-sec), and
  // on a dice roll runs the targeting computer's lock box in over the trench.
  const ArSkin = (() => {
    let doc = null, stripe = null, plq = null, runTimer = 0, ranks = null;
    function build() {
      const header = document.querySelector('#site-header');
      if (!header) return false;
      if (!doc) {
        doc = document.createElement('div');
        doc.id = 'ar-doc'; doc.setAttribute('aria-hidden', 'true');
        header.insertBefore(doc, header.querySelector('.header-mid'));
      }
      if (!plq) {
        const inner = header.querySelector('.header-inner');
        if (inner) {
          plq = document.createElement('div');
          plq.id = 'ar-plq'; plq.hidden = true; plq.setAttribute('role', 'img');
          inner.appendChild(plq);
        }
      }
      if (!stripe) {
        stripe = document.createElement('div');
        stripe.id = 'ar-stripe'; stripe.setAttribute('aria-hidden', 'true');
        header.insertAdjacentElement('afterend', stripe);
      }
      return true;
    }
    function duty() {
      try {
        if (getPlayMode() !== 'play' || _home || !state) return null;
        if (Engine.activeMechanic(state) !== 'duty' || !state.duty || !state.duty.type) return null;
        const mag = state.duty.base != null ? Math.max(0, (+state.duty.base || 0) - (+state.duty.deficit || 0)) : null;
        return { type: String(state.duty.type), mag };
      } catch (e) { return null; }
    }
    function sync() {
      const root = document.documentElement;
      if (root.dataset.skin !== 'aor') { root.style.removeProperty('--ar-sec'); return; }
      if (!build()) return;
      const mode = _home ? 'home' : getPlayMode();
      const create = document.body.classList.contains('create-mode');
      const steps = [...document.querySelectorAll(create ? '.rail-step' : '.progress-step')].filter(s => s.classList.contains('active') || !s.classList.contains('lookup'));
      const at = steps.findIndex(s => s.classList.contains('active'));
      const form = mode === 'gm' ? 'Ops order 4' : mode === 'creation' ? 'Enlistment 2' : mode === 'home' ? 'Roster 1' : 'AOR form 7';
      const sheet = at >= 0 && steps.length ? `Sheet ${at + 1} of ${steps.length}` : 'Alliance to restore';
      const html = `<b>${squadron()}<small>squadron</small></b><span>${form}<br>${sheet}<i>${squadron()} squadron</i></span>`;
      if (doc.dataset.is !== html) { doc.dataset.is = html; doc.innerHTML = html; }
      if (at >= 0) root.style.setProperty('--ar-sec', `"SEC ${String.fromCharCode(65 + (at % 26))}"`); else root.style.removeProperty('--ar-sec');
      const d = duty();
      if (plq) {
        plq.hidden = !d;
        if (d) {
          const pips = d.mag == null ? 0 : Math.min(5, Math.floor(d.mag / 10));
          const say = d.mag == null ? `Duty: ${d.type}` : `Duty: ${d.type} ${d.mag}`;
          const want = `${'<i></i>'.repeat(pips)}${'<i class="o"></i>'.repeat(5 - pips)}<b>Duty${d.mag == null ? '' : ' ' + d.mag}</b>`;
          if (plq.dataset.is !== want) { plq.dataset.is = want; plq.innerHTML = want; }
          plq.setAttribute('aria-label', say); plq.title = `${say}. One pip for every ten.`;
        }
      }
      pips();
    }
    // A rank just earned: its pip clicks into the plaque. The ranks on the
    // page are compared with the last ones seen; more than two rows changing
    // at once is another character or a reset, which gets no fanfare.
    function pips() {
      if (document.documentElement.dataset.skin !== 'aor') { ranks = null; return; }
      const rows = [...document.querySelectorAll('.sk-train-row')];
      if (!rows.length) return;
      const filled = r => r.querySelectorAll('.sk-pip-free, .sk-pip-bought');
      const name = r => { const n = r.querySelector('.sk-train-name'); return n ? n.textContent : ''; };
      const now = new Map(rows.map(r => [name(r), filled(r).length]));
      if (ranks) {
        const up = rows.filter(r => ranks.has(name(r)) && now.get(name(r)) > ranks.get(name(r)));
        if (up.length && up.length <= 2) up.forEach(r => { const f = filled(r); f[f.length - 1].classList.add('ar-new'); });
      }
      ranks = now;
    }
    // A roll of the dice: the lock box closes in over the trench.
    if (typeof window !== 'undefined') window.addEventListener('sw-roll', () => {
      if (document.documentElement.dataset.skin !== 'aor') return;
      const strip = document.querySelector('.derived-strip');
      if (!strip) return;
      strip.classList.remove('ar-run');
      void strip.offsetWidth;
      strip.classList.add('ar-run');
      clearTimeout(runTimer);
      runTimer = setTimeout(() => { const s2 = document.querySelector('.derived-strip'); if (s2) s2.classList.remove('ar-run'); }, 1300);
    });
    return { sync, pips };
  })();

  // ── The Force and Destiny skin's own furniture ─────────────────────────────
  // What the stylesheet cannot work out for itself, set while that skin is on:
  //   data-fd-side  on <html>: 'dark' once the open character's Morality has
  //                 fallen to 30 or less (the sheet turns Sith), 'light' at 70
  //                 or more, else 'mid'. Home and Game Master are always 'mid'.
  //   #fd-mor       under the top bar, for a character with Morality: a blue
  //                 blade and a red one locked where the score stands.
  //   --fd-saber    the colour of the character's own kyber crystal, for the
  //                 blades under page titles and the open tab.
  //   --fd-hdr      the open page's title, repeated in Aurebesh by the CSS.
  // It also relights the blades when another tab opens (.fd-ignite) and
  // ripples the stacks of light in the margins on a Force roll (.fd-ripple).
  const FdSkin = (() => {
    let mor = null, lastTab = null, igniteTimer = 0, rippleTimer = 0;
    function build() {
      const header = document.querySelector('#site-header');
      if (!header) return false;
      if (!mor) {
        mor = document.createElement('div');
        mor.id = 'fd-mor'; mor.hidden = true; mor.setAttribute('role', 'button'); mor.tabIndex = 0;
        const edit = () => { _sbTrackOpen = true; localStorage.setItem(SET_TAB_KEY, 'saber'); openThemePanel(); };
        mor.addEventListener('click', edit);
        mor.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); edit(); } });
        mor.innerHTML = '<span class="fd-mor-say"><small>Morality</small><b></b><em></em></span>' +
          '<span class="fd-clash"></span>';
        header.insertAdjacentElement('afterend', mor);
      }
      return true;
    }
    function morality() {
      try {
        const mode = _home ? 'home' : getPlayMode();
        if ((mode !== 'play' && mode !== 'creation') || !state) return null;
        if (!Engine.usesMorality(state) || !state.morality) return null;
        return { score: Engine.moralityScore(state), play: mode === 'play' };
      } catch (e) { return null; }
    }
    function clear(root) {
      delete root.dataset.fdSide;
      root.style.removeProperty('--fd-hdr');
      root.classList.remove('fd-ignite', 'fd-ripple');
      document.querySelectorAll('.fd-hsaber, .fd-tsaber').forEach(el => el.remove());
      lastTab = null;
    }
    // The player's own lightsaber (Settings > Lightsaber) lies under every
    // page heading and under the open tab: their hilt, both crystal colours,
    // the blade's width and its effect. A new one starts dark when the page
    // has just opened, and is lit a moment later so the blade ignites.
    function sabers(ignite) {
      const fresh = [];
      const lay = (host, cls) => {
        if (!host || host.querySelector(':scope > .' + cls)) return;
        host.insertAdjacentHTML('beforeend', Sabers.propHtml(state, cls, !ignite));
        if (ignite) fresh.push(host.lastElementChild);
      };
      try {
        document.querySelectorAll('.step-header, .home-head').forEach(h => lay(h, 'fd-hsaber'));
        document.querySelectorAll('.progress-step').forEach(t => {
          if (t.classList.contains('active')) lay(t, 'fd-tsaber');
          else t.querySelectorAll(':scope > .fd-tsaber').forEach(el => el.remove());
        });
      } catch (e) { /* no hilts loaded: the heading goes without */ }
      if (fresh.length) requestAnimationFrame(() => requestAnimationFrame(() => fresh.forEach(el => el.setAttribute('aria-checked', 'true'))));
    }
    function sync() {
      const root = document.documentElement;
      if (root.dataset.skin !== 'fad') { if (root.dataset.fdSide) clear(root); return; }
      if (!build()) return;
      const m = morality();
      root.dataset.fdSide = !m ? 'mid' : m.score <= 30 ? 'dark' : m.score >= 70 ? 'light' : 'mid';
      mor.hidden = !(m && m.play);
      if (m && m.play) {
        const say = m.score >= 70 ? 'Light side paragon' : m.score <= 30 ? 'The dark side has you' : m.score >= 50 ? 'The light holds' : 'The dark pulls';
        const is = `${m.score}|${say}|${JSON.stringify(Sabers.trackLook(state))}|${state.crystal}`;
        if (mor.dataset.is !== is) {
          mor.dataset.is = is;
          mor.querySelector('b').textContent = m.score;
          mor.querySelector('em').textContent = say;
          mor.querySelector('.fd-clash').innerHTML = Sabers.trackHtml(state, m.score);
          mor.setAttribute('aria-label', `Morality ${m.score} of 100: ${say}.`);
          mor.title = `Morality ${m.score}. The dark side takes you at 30 or less; at 70 or more you are a light side paragon. Tap to change the track.`;
        }
      }
      // The page title again, for the Aurebesh under it.
      const hd = document.querySelector('#step-content .step-header h2');
      const words = hd ? hd.textContent.replace(/[^A-Za-z0-9 &'-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 28) : '';
      if (words) root.style.setProperty('--fd-hdr', JSON.stringify(words.toLowerCase())); else root.style.removeProperty('--fd-hdr');
      // Another tab: the blades light again.
      const create = document.body.classList.contains('create-mode');
      const on = document.querySelector(create ? '.rail-step.active' : '.progress-step.active');
      const tab = `${_home ? 'home' : getPlayMode()}|${on ? on.textContent.trim() : ''}|${words}`;
      const opened = tab !== lastTab;
      if (opened) {
        lastTab = tab;
        root.classList.remove('fd-ignite');
        void root.offsetWidth;
        root.classList.add('fd-ignite');
        clearTimeout(igniteTimer);
        igniteTimer = setTimeout(() => root.classList.remove('fd-ignite'), 1500);
      }
      sabers(opened);
    }
    // Force dice: the stacks of archive light ripple.
    if (typeof window !== 'undefined') window.addEventListener('sw-roll', e => {
      const root = document.documentElement;
      if (root.dataset.skin !== 'fad') return;
      const r = e.detail || {};
      if (!(r.force || (r.dice && r.dice.force))) return;
      root.classList.remove('fd-ripple');
      void root.offsetWidth;
      root.classList.add('fd-ripple');
      clearTimeout(rippleTimer);
      rippleTimer = setTimeout(() => root.classList.remove('fd-ripple'), 1700);
    });
    return { sync };
  })();

  // ── The moving Nar Shaddaa skyline ─────────────────────────────────────────
  // Shown as a CSS background, the animated painting was redrawn whole for
  // every frame of every blink, searchlight and drifting cloud, which halved
  // the app's frame rate. So it goes into the page as its own SVG (#ns-sky,
  // behind everything) with its clock stepped STEP times a second, which
  // reads the same and leaves the page smooth. It is there only while the
  // Nar Shaddaa skin is on, Animated background is on and the device has not
  // asked for less motion; otherwise the CSS shows the still painting, as it
  // does if the file cannot be fetched. Paused while the app is out of sight.
  const NarSky = (() => {
    const SRC = 'img/nar-shaddaa-skyline-animated.svg';
    const STEP = { desktop: 20, phone: 12 };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    let box = null, svg = null, timer = 0, fetching = false;
    const wanted = () => root.dataset.skin === 'nar' && fxOn('skyanim') && !reduce.matches;
    function stop() { clearInterval(timer); timer = 0; }
    function start() {
      stop();
      if (!svg || document.hidden) return;
      svg.pauseAnimations();
      const base = svg.getCurrentTime(), at = performance.now();
      const rate = root.classList.contains('vp-mobile') ? STEP.phone : STEP.desktop;
      timer = setInterval(() => svg.setCurrentTime(base + (performance.now() - at) / 1000), 1000 / rate);
    }
    async function mount() {
      if (fetching) return;
      fetching = true;
      let text = null;
      try { const r = await fetch(SRC); if (r.ok) text = await r.text(); } catch (e) { /* offline and never fetched */ }
      fetching = false;
      root.classList.toggle('ns-sky-failed', !text);
      if (!text || box || !wanted()) return;
      // The painting's own ids (sky, gold, u1 ...) get a prefix so they can
      // never meet the app's.
      text = text.replace(/\bid="([^"]+)"/g, 'id="nss-$1"')
                 .replace(/url\(#([^)]+)\)/g, 'url(#nss-$1)')
                 .replace(/href="#([^"]+)"/g, 'href="#nss-$1"');
      box = document.createElement('div');
      box.id = 'ns-sky';
      box.setAttribute('aria-hidden', 'true');
      box.innerHTML = text;
      svg = box.querySelector('svg');
      if (!svg) { box = null; return; }
      svg.querySelector('title')?.remove();
      svg.removeAttribute('width'); svg.removeAttribute('height');
      svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
      document.body.prepend(box);
      start();
    }
    function unmount() { stop(); box?.remove(); box = svg = null; }
    function sync() {
      if (!wanted()) unmount();
      else if (!box) mount();
      else if (!timer) start();
    }
    document.addEventListener('visibilitychange', () => {
      if (!svg) return;
      if (document.hidden) { stop(); svg.pauseAnimations(); } else start();
    });
    reduce.addEventListener('change', sync);
    return { sync };
  })();

  // Nar Shaddaa's glass. Text that has no panel of its own (a section title,
  // a note, a legend, a row of filters, a form) would sit straight on the
  // skyline painting. Each such group gets a pane of smoked glass, drawn in
  // #ns-plates behind the page (style.css draws it); the painting stays
  // clear everywhere else. A group is everything loose between two panels or
  // cards: its text, fields, buttons and small controls.
  //
  // A pane is laid out like the panels round it: it runs the width of its
  // column, its edges line up with theirs, what it holds is set in from its
  // edge, and there is a gap above and below it. The app's markup is not
  // rewritten for that. The blocks that make up a group are found after each
  // change and given spacing classes (ns-in and the rest, in style.css), and
  // the pane is then measured from them.
  const NarPlates = (() => {
    const ROOTS = '#step-content, #home .home-inner';
    const WHOLE = '.talent-tree-wrap';   // glazed as one piece, lines and all
    const PAD_X = 16, PAD_Y = 12;        // glass round ink that has no block of its own
    const ROOM = 10;                     // least gap between a pane and its neighbours
    const CARD_W = 160, CARD_H = 44;     // a lit box this big is a panel or card, and ends a group
    const BAR_W = 420, BAR_H = 28;       // so is a long lit bar, such as a closed fold-out,
    const BAR_SPAN = 0.9;                // or one that runs the width of a narrow page
    const GAP = 90;                      // a taller empty stretch starts a new group
    const MIXED = {};                    // owner of a block that holds more than one group, or a card
    const root = document.documentElement;
    const range = document.createRange();
    let layer = null, mo = null, ro = null, raf = 0, wait = 0, settle = 0, last = 0, churn = 0;
    let marked = new Map();              // block -> its spacing classes
    const wanted = () => root.dataset.skin === 'nar';
    const lit = cs => {
      if (cs.backgroundImage !== 'none') return true;
      const m = /rgba?\(([^)]+)\)/.exec(cs.backgroundColor);
      const a = m ? m[1].split(/[,/ ]+/).filter(Boolean) : [];
      return a.length === 3 || +a[3] >= 0.5;
    };
    const edged = cs => parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none' && !/, 0\)$/.test(cs.borderTopColor);
    const box = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
    const meet = (a, b) => a.l < b.r - 1 && b.l < a.r - 1;

    // Ink is anything loose that needs glass behind it. `self` marks ink that
    // is a block in its own right (a bordered box, a scrolling list).
    function ink(st, node, self, r, clip) {
      let l = r.left, t = r.top, x = r.right, b = r.bottom;
      if (clip) { l = Math.max(l, clip.l); t = Math.max(t, clip.t); x = Math.min(x, clip.r); b = Math.min(b, clip.b); }
      if (x - l < 2 || b - t < 2) return;
      let c = st.cur;
      if (c && t - c.b > GAP) c = null;
      if (!c) { c = st.cur = { b, items: [] }; st.runs.push(c); }
      c.b = Math.max(c.b, b);
      c.items.push({ node, self, l, t, r: x, b });
    }
    function walk(node, st, clip) {
      for (let n = node.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3) {
          if (!n.nodeValue.trim()) continue;
          range.selectNodeContents(n);
          for (const r of range.getClientRects()) ink(st, n, false, r, clip);
          continue;
        }
        if (n.nodeType !== 1) continue;
        const cs = getComputedStyle(n);
        if (cs.display === 'contents') { walk(n, st, clip); continue; }
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed' || cs.opacity === '0') continue;
        const tag = n.tagName.toUpperCase();
        if (n.matches(WHOLE)) { ink(st, n, true, n.getBoundingClientRect(), clip); continue; }
        if (/^(INPUT|SELECT|TEXTAREA|IMG|SVG|CANVAS)$/.test(tag)) { ink(st, n, false, n.getBoundingClientRect(), clip); continue; }
        if (lit(cs)) {
          const r = n.getBoundingClientRect();
          // A dimmed card is see-through, so it keeps glass behind it.
          if (((r.width >= CARD_W && r.height >= CARD_H) || (r.width >= st.bar && r.height >= BAR_H)) && +cs.opacity > 0.9) { st.cur = null; st.cards.push(n); }
          else ink(st, n, false, r, clip);
          continue;
        }
        if (tag === 'DETAILS' && !n.open) { const s = n.querySelector(':scope > summary'); if (s) walk(s, st, clip); continue; }
        const flow = cs.overflowX + cs.overflowY;
        if (/auto|scroll/.test(flow) && (n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1)) {
          ink(st, n, true, n.getBoundingClientRect(), clip);   // a scrolling list is glazed whole
          continue;
        }
        if (edged(cs)) ink(st, n, true, n.getBoundingClientRect(), clip);
        let inner = clip;
        if (/hidden|clip|auto|scroll/.test(flow)) {
          const r = box(n);
          inner = clip ? { l: Math.max(clip.l, r.l), t: Math.max(clip.t, r.t), r: Math.min(clip.r, r.r), b: Math.min(clip.b, r.b) } : r;
        }
        walk(n, st, inner);
      }
    }

    // The column a block sits in, left edge and right. In ordinary flow that
    // is the inside of its parent, however narrow the block itself is; in a
    // grid or a row it is the block's own cell.
    function column(m) {
      const p = m.parentElement, cs = getComputedStyle(p), r = m.getBoundingClientRect();
      const flow = /^(block|flow-root|list-item)$/.test(cs.display) || (cs.display.includes('flex') && cs.flexDirection.startsWith('column'));
      if (!flow) return [r.left, r.right];
      const pr = p.getBoundingClientRect();
      return [Math.min(r.left, pr.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft)),
              Math.max(r.right, pr.right - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingRight))];
    }

    // One root's groups. Each group's ink is sorted into blocks: the largest
    // elements that hold that group's ink and nothing else. Blocks that share
    // a column make one pane; ink with no block of its own is `loose`.
    function plan(el) {
      const st = { runs: [], cards: [], cur: null, bar: Math.min(BAR_W, el.clientWidth * BAR_SPAN) };
      walk(el, st, null);
      const owner = new Map();
      const claim = (n, who) => {
        for (let a = n; a && a !== el; a = a.parentNode) {
          const o = owner.get(a);
          if (o === who || o === MIXED) break;
          owner.set(a, o === undefined ? who : MIXED);
          if (o !== undefined) who = MIXED;
        }
      };
      for (const run of st.runs) for (const it of run.items) claim(it.node, run);
      for (const k of st.cards) claim(k, MIXED);
      const inline = new Map();
      const panes = [], loose = [];
      for (const run of st.runs) {
        const blocks = new Set(), rest = [];
        for (const it of run.items) {
          let m = it.self ? it.node : it.node.parentNode;
          if (m === el || owner.get(m) !== run) { rest.push(it); continue; }
          while (m.parentNode !== el && owner.get(m.parentNode) === run) m = m.parentNode;
          if (!inline.has(m)) inline.set(m, getComputedStyle(m).display === 'inline');
          if (inline.get(m)) rest.push(it); else blocks.add(m);
        }
        let g = null;
        for (const m of blocks) {
          const [l, r] = column(m);
          if (g && Math.abs(g.l - l) < 3 && Math.abs(g.r - r) < 3) g.blocks.push(m);
          else panes.push(g = { l, r, blocks: [m] });
        }
        if (rest.length) loose.push(rest);
      }
      return { el, cards: st.cards, panes, loose };
    }
    const span = g => {
      let t = Infinity, b = -Infinity, top = null, end = null;
      for (const m of g.blocks) { const r = m.getBoundingClientRect(); if (r.top < t) { t = r.top; top = m; } if (r.bottom > b) { b = r.bottom; end = m; } }
      return { l: g.l, r: g.r, t, b, top, end };
    };

    // Give the blocks their spacing classes; true if any changed.
    function mark(want) {
      let changed = false;
      for (const [e, had] of marked) {
        const now = e.isConnected ? want.get(e) : null;
        for (const c of had) if (!now || !now.has(c)) { e.classList.remove(c); changed = true; }
        if (!now) marked.delete(e);
      }
      for (const [e, now] of want) {
        const had = marked.get(e);
        for (const c of now) if (!had || !had.has(c) || !e.classList.contains(c)) { e.classList.add(c); changed = true; }
        marked.set(e, new Set(now));
      }
      return changed;
    }

    function measure() {
      const plans = [...document.querySelectorAll(ROOTS)].filter(el => { const r = el.getBoundingClientRect(); return r.width && r.height; }).map(plan);
      // Past a few rounds of our own spacing changing the answer, stop
      // changing it until the page itself changes.
      const settled = churn > 4;
      const want = new Map();
      const add = (e, c) => { if (!want.has(e)) want.set(e, new Set()); want.get(e).add(c); };
      if (settled) for (const [e, had] of marked) want.set(e, had);
      else for (const p of plans) for (const g of p.panes) {
        for (const m of g.blocks) add(m, 'ns-in');
        const s = span(g);
        add(s.top, 'ns-in-top'); add(s.end, 'ns-in-end');
        // Room it was given last time stays until it is measured again.
        if (marked.get(s.top)?.has('ns-gap-top')) add(s.top, 'ns-gap-top');
        if (marked.get(s.end)?.has('ns-gap-end')) add(s.end, 'ns-gap-end');
      }
      let moved = mark(want);
      // Room above and below: a pane that would sit against a card, or
      // against another pane, is pushed off it.
      if (!settled) {
        for (const p of plans) {
          const walls = p.cards.map(box), spans = p.panes.map(span);
          spans.forEach((s, i) => {
            const others = walls.concat(spans.filter((o, j) => j !== i));
            let up = Infinity, down = Infinity;
            for (const o of others) {
              if (!meet(s, o)) continue;
              if (o.b <= s.t + 3) up = Math.min(up, s.t - o.b);
              if (o.t >= s.b - 3) down = Math.min(down, o.t - s.b);
            }
            const hasUp = want.get(s.top).has('ns-gap-top'), hasDown = want.get(s.end).has('ns-gap-end');
            if (hasUp ? up > ROOM * 2 + 1 : up >= ROOM) want.get(s.top).delete('ns-gap-top'); else add(s.top, 'ns-gap-top');
            if (hasDown ? down > ROOM * 2 + 1 : down >= ROOM) want.get(s.end).delete('ns-gap-end'); else add(s.end, 'ns-gap-end');
          });
        }
        if (mark(want)) moved = true;
      }
      if (moved) { churn++; mo?.takeRecords(); }
      const out = [];
      for (const p of plans) {
        const edge = p.el.getBoundingClientRect(), cs = getComputedStyle(p.el);
        const inL = edge.left + parseFloat(cs.paddingLeft), inR = edge.right - parseFloat(cs.paddingRight);
        const rects = p.panes.map(span).map(s => ({ l: s.l, t: s.t, r: s.r, b: s.b }));
        // Ink with no block of its own gets glass cut round it, stopping
        // short of any card it would run under.
        const walls = p.cards.map(box);
        for (const items of p.loose) {
          const c = { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity };
          for (const it of items) { c.l = Math.min(c.l, it.l); c.t = Math.min(c.t, it.t); c.r = Math.max(c.r, it.r); c.b = Math.max(c.b, it.b); }
          const a = { l: Math.max(c.l - PAD_X, inL), r: Math.min(c.r + PAD_X, inR), t: c.t - PAD_Y, b: c.b + PAD_Y };
          for (const k of walls) {
            const across = k.l < c.r && c.l < k.r, down = k.t < c.b && c.t < k.b;
            const up = c.t - k.b, dn = k.t - c.b, lf = c.l - k.r, rt = k.l - c.r;
            if (across && up >= 0 && up < PAD_Y + ROOM) a.t = Math.max(a.t, k.b + Math.min(ROOM, up / 2));
            if (across && dn >= 0 && dn < PAD_Y + ROOM) a.b = Math.min(a.b, k.t - Math.min(ROOM, dn / 2));
            if (down && lf >= 0 && lf < PAD_X + ROOM) a.l = Math.max(a.l, k.r + Math.min(ROOM, lf / 2));
            if (down && rt >= 0 && rt < PAD_X + ROOM) a.r = Math.min(a.r, k.l - Math.min(ROOM, rt / 2));
          }
          rects.push(a);
        }
        // Two panes that would overlap become one.
        for (let i = 0; i < rects.length; i++) {
          for (let j = i + 1; j < rects.length; j++) {
            const a = rects[i], b = rects[j];
            if (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) {
              a.l = Math.min(a.l, b.l); a.t = Math.min(a.t, b.t); a.r = Math.max(a.r, b.r); a.b = Math.max(a.b, b.b);
              rects.splice(j, 1); j = i;
            }
          }
        }
        for (const c of rects) if (c.r - c.l > 8 && c.b - c.t > 8) out.push([c.l + scrollX, c.t + scrollY, c.r - c.l, c.b - c.t].map(Math.round));
      }
      return out;
    }
    function draw() {
      cancelAnimationFrame(raf); clearTimeout(wait); raf = wait = 0; last = performance.now();
      if (!wanted()) return;
      const rects = measure();
      if (!layer) {
        layer = document.createElement('div');
        layer.id = 'ns-plates';
        layer.setAttribute('aria-hidden', 'true');
        document.body.append(layer);
      }
      // Panes are reused in order, so a page that redraws itself does not
      // blink; only a pane the page did not have before fades in.
      const have = layer.children;
      rects.forEach((r, i) => {
        const e = have[i] || layer.appendChild(document.createElement('i'));
        const k = r.join(',');
        if (e.dataset.k === k) return;
        e.dataset.k = k;
        e.className = 'ns-plate ns-plate-' + (i % 4) + (r[3] < 50 ? ' ns-plate-tag' : r[3] >= 130 ? ' ns-plate-big' : '');
        e.style.cssText = `left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px`;
      });
      while (have.length > rects.length) layer.lastChild.remove();
    }
    // Other changes are measured soon (at most about ten times a second), and
    // once more when entrance animations and late fonts have settled.
    function soon() {
      if (raf || wait) return;
      wait = setTimeout(() => { wait = 0; raf = requestAnimationFrame(draw); }, Math.max(0, 90 - (performance.now() - last)));
    }
    // New content is measured at once, before it is painted, so that it
    // never shows without its spacing.
    function queue(recs) {
      if (Array.isArray(recs) && recs.some(m => m.type === 'childList')) { churn = 0; draw(); }
      else soon();
      clearTimeout(settle);
      settle = setTimeout(soon, 700);
    }
    function start() {
      if (mo) return;
      mo = new MutationObserver(queue);
      ro = new ResizeObserver(() => queue());
      for (const id of ['step-content', 'home']) {
        const el = document.getElementById(id);
        if (!el) continue;
        mo.observe(el, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'open', 'hidden', 'style'] });
        ro.observe(el);
      }
      mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      addEventListener('resize', queue);
      document.fonts?.ready.then(() => queue());
    }
    function stop() {
      mo?.disconnect(); ro?.disconnect(); mo = ro = null;
      removeEventListener('resize', queue);
      clearTimeout(wait); clearTimeout(settle); cancelAnimationFrame(raf); wait = settle = raf = 0;
      mark(new Map()); marked = new Map(); churn = 0;
      layer?.remove(); layer = null;
    }
    function sync() { if (wanted()) { start(); queue(); } else stop(); }
    return { sync };
  })();

  // ── View mode (mobile / desktop layout) ─────────────────────────────────────
  // The mobile layout is driven by the vp-mobile / vp-xnarrow classes on <html>
  // rather than raw media queries, so the user can force a mode. 'auto' (default)
  // tracks the viewport. An inline <head> script applies this before first paint
  // to avoid a flash; this keeps it in sync on resize and when the user toggles.
  const VIEW_KEY = 'sw_viewmode';
  function getViewMode() { return localStorage.getItem(VIEW_KEY) || 'auto'; }
  function applyViewMode() {
    const mode = getViewMode();
    let mobile, xnarrow;
    if (mode === 'mobile')       { mobile = true;  xnarrow = true; }
    else if (mode === 'desktop') { mobile = false; xnarrow = false; }
    else { // auto: follow the viewport
      mobile  = window.matchMedia('(max-width: 600px)').matches;
      xnarrow = window.matchMedia('(max-width: 400px)').matches;
    }
    const c = document.documentElement.classList;
    c.toggle('vp-mobile', mobile);
    c.toggle('vp-xnarrow', xnarrow);
  }
  function setViewMode(mode) {
    localStorage.setItem(VIEW_KEY, mode);
    applyViewMode();
  }
  function initViewMode() {
    applyViewMode();
    // Keep 'auto' in sync as the window resizes; a no-op when a mode is forced.
    window.addEventListener('resize', () => { if (getViewMode() === 'auto') applyViewMode(); });
  }

  // Play mode trims the tab strip and hides the wizard nav so a completed
  // character reads as a play aid (Sheet, Talents, Gear, Fleet, Reference)
  // instead of a linear build wizard. A global preference like Display/Theme,
  // not tied to any one character, so switching characters keeps it.
  const PLAY_KEY = 'sw_playmode';
  // Play mode's pages, in the order a player works: play, grow, what you
  // own, buy, build, the crew's business, who you are, the rules.
  const PLAY_TAB_IDS = ['sheet', 'skills', 'talents', 'force', 'play-gear', 'companions', 'play-fleet', 'market', 'crafting', 'jobs', 'campaign', 'map', 'social', 'reference'];
  // Pages that share one tab on the strip, as its subtabs. A group with only
  // one page on (the campaign can switch Jobs or the Map off) is that page's
  // own tab, with no subtab row.
  const PLAY_GROUPS = [
    { key: 'character', tab: 'Character', sub: 'Skills, talents, the Force', ids: ['skills', 'talents', 'force'] },
    { key: 'inventory', tab: 'Inventory', sub: 'Gear, companions, ships', ids: ['play-gear', 'companions', 'play-fleet'] },
    { key: 'crew', tab: 'Crew', sub: 'Jobs, crew, and the galaxy map', ids: ['jobs', 'campaign', 'map'] },
  ];
  const PLAY_SUB_NAMES = { skills: 'Skills', talents: 'Talents', force: 'Force', 'play-gear': 'Gear', companions: 'Companions', 'play-fleet': 'Hangar', jobs: 'Job Board', campaign: 'Campaigns', map: 'Galaxy Map' };
  const _groupLast = {};   // the subtab last open in each group, on this visit
  // Game Master mode is a third desk beside Creation and Play: its own tabs,
  // about no character at all, sharing only the Holocron. Like Play it is a
  // strip of tabs with no Back/Next, so the two share that machinery
  // (stripIds); what they show is entirely separate.
  // In the order a GM works: set up, prep, run, reward, talk, look it up.
  const GM_TAB_IDS = ['gm-campaign', 'gm-dossiers', 'gm-adventure', 'gm-table', 'gm-map', 'gm-logistics', 'gm-holonet', 'reference'];
  // Tabs of the strip before it: a save or a link that names one lands on
  // the tab that holds its work now.
  const GM_TAB_MOVED = { 'gm-encounter': 'gm-table', 'gm-adversaries': 'gm-dossiers', 'gm-jobs': 'gm-adventure' };
  // Where Game Master mode opens: the Table once there is a campaign to
  // run, otherwise Campaign, where one is started.
  function gmHomeTab() {
    const runs = typeof Cloud !== 'undefined' && Cloud.table && Cloud.table.campaigns().some(c => c.role === 'gm');
    return runs ? 'gm-table' : 'gm-campaign';
  }
  const MODES = ['creation', 'play', 'gm'];
  // A missing or unrecognised setting reads as Creation here, so the rest of
  // the app always has a real mode; boot shows Home over it (see canResume).
  function getPlayMode() { const m = localStorage.getItem(PLAY_KEY); return MODES.includes(m) ? m : 'creation'; }
  const stripIds = () => (getPlayMode() === 'gm' ? GM_TAB_IDS : playIds());
  // The group a Play page belongs to, and that group's pages that are on.
  const playGroupOf = id => (getPlayMode() === 'play' ? PLAY_GROUPS.find(g => g.ids.includes(id)) || null : null);
  const groupPages = g => g.ids.filter(id => playIds().includes(id));
  // The strip's tabs: one for each page, or one for each group of them.
  // {id: the page it opens, ids: its pages, group}.
  function stripTabs() {
    const out = [], seen = new Set();
    stripIds().forEach(id => {
      const g = playGroupOf(id), pages = g ? groupPages(g) : [id];
      if (!g || pages.length < 2) { out.push({ id, ids: [id], group: null }); return; }
      if (seen.has(g.key)) return;
      seen.add(g.key);
      out.push({ id: pages.includes(_groupLast[g.key]) ? _groupLast[g.key] : pages[0], ids: pages, group: g });
    });
    return out;
  }
  // A group's subtabs, put at the top of whichever of its pages is open. The
  // pages redraw themselves in many places, so the row is put back whenever
  // the page is redrawn without it.
  let _subnavWatch = null;
  function playSubnav() {
    const c = $('#step-content'), cur = STEPS[state.step];
    if (!c) return;
    if (!_subnavWatch && typeof MutationObserver !== 'undefined') {
      _subnavWatch = new MutationObserver(() => playSubnav());
      _subnavWatch.observe(c, { childList: true });
    }
    const g = cur && !_home ? playGroupOf(cur.id) : null;
    if (!g) return;
    const pages = groupPages(g);
    if (pages.includes(cur.id)) _groupLast[g.key] = cur.id;
    if (pages.length < 2 || !pages.includes(cur.id) || c.querySelector(':scope > .play-subtabs') || !c.firstChild) return;
    const bar = document.createElement('div');
    bar.className = 'equip-tabs gm-subtabs play-subtabs';
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', g.tab);
    bar.innerHTML = pages.map(id => `<button type="button" role="tab" class="equip-tab${id === cur.id ? ' active' : ''}" aria-selected="${id === cur.id}" data-play-sub="${id}">${PLAY_SUB_NAMES[id]}</button>`).join('');
    bar.addEventListener('click', e => {
      const b = e.target.closest('[data-play-sub]'), to = b ? stepIx(b.dataset.playSub) : -1;
      if (to < 0 || to === state.step) return;
      // A subtab is a step sideways, so it changes plainly, without a wipe.
      noteTab(state.step, to);
      _rollNotes = {};
      state.step = to; persistState(); render(); window.scrollTo(0, 0);
    });
    c.insertBefore(bar, c.firstChild);
  }
  // Play mode's tabs, less those the character's campaign has switched off
  // (its optional rules: app/camprules.js).
  function playIds() {
    const r = campRules();
    return r ? PLAY_TAB_IDS.filter(id => !((id === 'jobs' && !r.features.jobs) || (id === 'map' && !r.features.map))) : PLAY_TAB_IDS;
  }
  // The optional rules of the campaign this device's character plays in,
  // tidied (null: none known, so everything is on). The table's own copy
  // while sitting at it; before that, the last one seen.
  const RULES_SEEN_KEY = 'sw_camp_rules';   // {campaign id: rules}
  function campRules() {
    if (typeof CampRules === 'undefined') return null;
    const v = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
    const id = getPlayMode() === 'gm' ? (v && v.table && v.table.role === 'gm' ? v.table.id : '') : (state.campaign || '');
    if (!id) return null;
    let seen = {};
    try { seen = JSON.parse(localStorage.getItem(RULES_SEEN_KEY)) || {}; } catch (e) {}
    const raw = v && v.table && v.table.id === id ? (v.shared.state || {}).rules : null;
    if (raw && JSON.stringify(seen[id]) !== JSON.stringify(raw)) {
      seen[id] = raw;
      try { localStorage.setItem(RULES_SEEN_KEY, JSON.stringify(seen)); } catch (e) {}
    }
    return raw || seen[id] ? CampRules.tidy(raw || seen[id]) : null;
  }
  const featureOn = key => { const r = campRules(); return !r || r.features[key] !== false; };
  Engine.setMoralityRule(() => featureOn('moralityPlus'));
  function setPlayMode(mode) {
    _home = false;   // choosing a mode always leaves Home
    _tabHist = [];   // Back does not cross into another mode's tabs
    localStorage.setItem(PLAY_KEY, mode);
    if (mode === 'gm') {
      const ix = STEPS.findIndex(s => s.id === gmHomeTab());
      if (ix >= 0) state.step = ix;
    } else if (mode === 'play') {
      const sheetIx = STEPS.findIndex(s => s.id === 'sheet');
      if (sheetIx >= 0) state.step = sheetIx;
    } else {
      // Leaving play while on a play-only tab: land on the Sheet, which
      // exists in both modes, rather than a tab the creation strip lacks.
      ensurePlayStepValid();
    }
    saveState();
    render();
  }
  // state.step must always name a tab the current mode can actually reach:
  // in Play mode that is one of PLAY_TAB_IDS (the trimmed strip is the only
  // navigation; the nav bar is hidden), and in Creation mode it must not be
  // a play-only step (the creation strip never renders those). setPlayMode()
  // keeps this true when the toggle itself is flipped; loading a different
  // character wholesale (roster load / import) replaces state.step from
  // outside that invariant, so re-check it wherever that happens too.
  function ensurePlayStepValid() {
    const step = STEPS[state.step];
    if (getPlayMode() === 'gm') {
      if (step && GM_TAB_IDS.includes(step.id)) return;
      const to = (step && GM_TAB_MOVED[step.id]) || gmHomeTab();
      if (step && step.id === 'gm-jobs' && typeof GM !== 'undefined') GM.showView('jobs');
      const ix = STEPS.findIndex(s => s.id === to);
      if (ix >= 0) state.step = ix;
      return;
    }
    if (getPlayMode() === 'play') {
      if (step && (playIds().includes(step.id))) return;
    } else {
      if (step && creationOrder().includes(state.step)) return;
    }
    const sheetIx = STEPS.findIndex(s => s.id === 'sheet');
    if (sheetIx >= 0) state.step = sheetIx;
  }

  // Play mode's mobile swipe: move dir (+1/-1) within the play tab order.
  // Clamped at either end rather than wrapping, matching the old Back/Next.
  function swipeChangeTab(dir) {
    if (_home) return;
    const curId = STEPS[state.step] && STEPS[state.step].id;
    const idx = stripIds().indexOf(curId);
    if (idx < 0) return;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= stripIds().length) return;
    const target = STEPS.findIndex(s => s.id === stripIds()[nextIdx]);
    if (target < 0) return;
    state.step = target;
    persistState(); render();
    window.scrollTo(0, 0);
  }
  // The neighboring-tab step in the play order, dir away from the current one
  // (or null at an edge). Used both to gate the swipe gesture and to label
  // the pre-commit indicator with the tab actually being approached.
  function playNeighborStep(dir) {
    const curId = STEPS[state.step] && STEPS[state.step].id;
    const idx = stripIds().indexOf(curId);
    if (idx < 0) return null;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= stripIds().length) return null;
    return STEPS.find(s => s.id === stripIds()[nextIdx]) || null;
  }

  // The floating pill that previews the neighboring tab mid-drag. A single
  // fixed-position element reused across gestures (not a child of the
  // translating #step-content, so it stays anchored to the screen edge while
  // the content slides under/past it).
  let _swipeIndicatorEl = null;
  function ensureSwipeIndicator() {
    if (_swipeIndicatorEl) return _swipeIndicatorEl;
    const el = document.createElement('div');
    el.className = 'swipe-indicator';
    el.innerHTML = '<span class="swipe-indicator-arrow"></span><span class="swipe-indicator-label"></span>';
    document.body.appendChild(el);
    _swipeIndicatorEl = el;
    return el;
  }
  function showSwipeIndicator(dir) {
    const step = playNeighborStep(dir);
    if (!step) return;
    const label = typeof step.tab === 'function' ? step.tab() : step.tab;
    const el = ensureSwipeIndicator();
    el.querySelector('.swipe-indicator-label').textContent = label;
    el.querySelector('.swipe-indicator-arrow').innerHTML = dir === 1 ? '&#8594;' : '&#8592;';
    el.classList.toggle('swipe-indicator-right', dir === 1);
    el.classList.toggle('swipe-indicator-left', dir === -1);
    el.classList.remove('committed');
    el.classList.add('visible');
  }
  // progress: 0 at drag start, 1 at (or past) the commit threshold.
  function updateSwipeIndicator(progress) {
    if (!_swipeIndicatorEl) return;
    const p = Math.max(0, Math.min(1, progress));
    _swipeIndicatorEl.style.opacity = String(0.15 + p * 0.85);
    _swipeIndicatorEl.style.setProperty('--swipe-scale', String(0.85 + p * 0.15));
    _swipeIndicatorEl.classList.toggle('committed', p >= 1);
  }
  function hideSwipeIndicator() {
    if (_swipeIndicatorEl) _swipeIndicatorEl.classList.remove('visible', 'committed');
  }

  // The Morality track's settings, for a character who has one. It is drawn
  // by the Force and Destiny skin, so the section hides under any other.
  let _sbTrackOpen = false;
  function trackSettings() {
    const open = _sbTrackOpen;
    _sbTrackOpen = false;
    if (!hasCharacter() || !Engine.usesMorality(state) || !state.morality) return null;
    return { score: Engine.moralityScore(state), open, hidden: document.documentElement.dataset.skin !== 'fad' };
  }
  function openThemePanel() {
    const modal = $('#theme-modal');
    // Drop any handler from a previous open so re-opening never stacks listeners.
    if (modal._settingsHandler) { modal.removeEventListener('click', modal._settingsHandler); modal._settingsHandler = null; }
    // The character in hand always shows in the list, even if never saved.
    if (hasCharacter() && !getRoster().some(e => e.id === state.id)) saveToRoster();
    const current = getThemePref();
    const swatch = (key, t) => `
            <div class="theme-swatch${key === current ? ' ts-active' : ''}" data-theme="${key}">
              <div class="theme-swatch-colors">
                <div style="background:${t.bg};flex:3"></div>
                <div style="background:${t.surface};flex:2"></div>
                <div style="background:${t.swatchAccent || t.accent};flex:2"></div>
                <div style="background:${t.text};flex:1"></div>
              </div>
              <div class="theme-swatch-label">
                <div class="theme-swatch-title">${t.title}</div>
                <div class="theme-swatch-sub">${t.sub}</div>
              </div>
            </div>`;
    const themeEntries = Object.entries(THEMES);
    const viewMode = getViewMode();
    const playMode = _home ? 'home' : getPlayMode();
    // Settings comes in tabs; the last one open opens again.
    const SET_TABS = [['account', 'Account'], ['display', 'Display'], ['theme', 'Theme'], ['sound', 'Sound & Droids'], ['saber', 'Lightsaber']];
    let setTab = localStorage.getItem(SET_TAB_KEY);
    if (!SET_TABS.some(([k]) => k === setTab)) setTab = 'account';
    // One effect's switch. A row that only works with another switch on (needs)
    // sits under it, and dims while that one is off. attrs: more attributes.
    // The Nar Shaddaa rows (Animated background, Rain, Neon intensity) show
    // only while that skin is on.
    const narRows = THEMES[current].skin === 'nar' ? '' : ' hidden';
    const arRows = THEMES[current].skin === 'aor' ? '' : ' hidden';
    const mdRows = THEMES[current].skin === 'mando' ? '' : ' hidden';
    const crawlRows = THEMES[current].skin === 'crawl' ? '' : ' hidden';
    const fxRow = (name, needs, attrs = '') => { const f = FX[name]; return `
          <div class="fx-row${needs ? ` fx-sub${fxOn(needs) ? '' : ' fx-off'}` : ''}"${needs ? ` data-fx-needs="${needs}"` : ''}${attrs}>
            <div class="fx-row-text"><span class="fx-row-name">${f.label}</span><span class="fx-row-note">${f.note}</span></div>
            ${name === 'boot' ? '<button type="button" class="btn btn-secondary btn-sm fx-preview" data-settings-act="boot-preview">Preview</button>' : ''}
            ${saberSwitch(name, f.label, fxOn(name))}
          </div>`; };
    modal.innerHTML = `
      <div class="theme-modal-inner set-inner">
        <div class="set-top">
          <div class="theme-modal-header">
            <h3>Settings</h3>
            <button class="theme-close-btn" id="theme-close" aria-label="Close">&#x2715;</button>
          </div>
          <div class="equip-tabs set-tabs" role="tablist" aria-label="Settings">${SET_TABS.map(([k, name]) =>
            `<button type="button" role="tab" class="equip-tab${k === setTab ? ' active' : ''}" aria-selected="${k === setTab}" data-set-tab="${k}">${name}</button>`).join('')}</div>
        </div>

        <section class="set-pane" data-set-pane="account"${setTab === 'account' ? '' : ' hidden'}>
          <div class="settings-section-label">Cloud saves</div>
          <div class="cloud-box" id="cloud-box">${cloudBoxHtml()}</div>
          <div class="settings-section-label">Characters</div>
          <div class="roster-bar">
            <select class="roster-select" id="roster-select">${rosterOptionsHtml()}</select>
            <button class="btn btn-secondary btn-sm roster-half" data-settings-act="import">&#x2912; Import</button>
            <button class="btn btn-secondary btn-sm roster-half" data-settings-act="export">&#x2913; Export</button>
            <button class="btn btn-secondary btn-sm roster-full" data-settings-act="manage">Manage Characters</button>
            <button class="btn btn-primary btn-sm roster-full" data-settings-act="new">New Character</button>
          </div>
          ${hasCharacter() && Engine.canAddMorality(state)
            ? `<div class="settings-section-label">This character</div>${moralityRow()}` : ''}
          <div class="settings-section-label">Mode</div>
          <div class="view-toggle" id="mode-toggle">
            <button class="view-mode-btn${playMode === 'home' ? ' active' : ''}" data-mode="home">Home</button>
            <button class="view-mode-btn${playMode === 'creation' ? ' active' : ''}" data-mode="creation">Creation</button>
            <button class="view-mode-btn${playMode === 'play' ? ' active' : ''}" data-mode="play">Play</button>
            <button class="view-mode-btn${playMode === 'gm' ? ' active' : ''}" data-mode="gm">Game Master</button>
          </div>
          <div class="view-toggle-note">Home lists your characters and the ways in. Creation walks through building a character, tab by tab. Play runs the finished character at the table: HUD, Talents, your owned Gear, Hangar, and Companions, plus the Market for new purchases. Game Master runs the game: your table, encounters, adversaries and notes, with the Holocron alongside.</div>
          <p class="set-legal">${LEGAL}</p>
        </section>

        <section class="set-pane" data-set-pane="display"${setTab === 'display' ? '' : ' hidden'}>
          <div class="settings-section-label">Layout</div>
          <div class="view-toggle" id="view-toggle">
            <button class="view-mode-btn${viewMode === 'auto' ? ' active' : ''}" data-view="auto">Auto</button>
            <button class="view-mode-btn${viewMode === 'mobile' ? ' active' : ''}" data-view="mobile">Mobile</button>
            <button class="view-mode-btn${viewMode === 'desktop' ? ' active' : ''}" data-view="desktop">Desktop</button>
          </div>
          <div class="view-toggle-note">Auto follows your screen size. Mobile or Desktop forces that layout everywhere.</div>
          <div class="fx-row">
            <div class="fx-row-text"><span class="fx-row-name">HUD layout</span><span class="fx-row-note">The order of the HUD's panels, which are pinned and which are hidden</span></div>
            <button type="button" class="btn btn-secondary btn-sm" data-settings-act="hud-layout">Arrange</button>
          </div>
          ${fxRow('dice')}
          ${fxRow('swipe')}
          ${fxRow('treetools')}
          ${fxRow('crawlopen', null, ` data-crawl-row${crawlRows}`)}
          ${fxRow('skyanim', null, ` data-nar-row${narRows}`)}
          ${fxRow('rain', null, ` data-nar-row${narRows}`)}
          <div class="fx-row" data-nar-row${narRows}>
            <div class="fx-row-text"><span class="fx-row-name">${NEON_NAME}</span><span class="fx-row-note">${NEON_NOTE}</span></div>
            ${neonPickHtml()}
          </div>
          <div class="fx-row" data-nar-row${narRows}>
            <div class="fx-row-text"><span class="fx-row-name">City view</span><span class="fx-row-note">Clears the screen and leaves the skyline on its own. Tap anywhere to come back</span></div>
            <button type="button" class="btn btn-secondary btn-sm" data-settings-act="city-view">View</button>
          </div>
          <div class="settings-section-label">Effects</div>
          ${fxRow('sabers')}
          ${fxRow('hyper')}
          ${fxRow('holo')}
          ${fxRow('scope')}
          ${fxRow('boot')}
          <div class="fx-row">
            <div class="fx-row-text"><span class="fx-row-name">Tab change</span><span class="fx-row-note">Panels power on, or a screen wipe like the films</span></div>
            <div class="view-toggle" data-trans-group>
              <button class="view-mode-btn${transitionMode() === 'readout' ? ' active' : ''}" data-trans="readout">Readout</button>
              <button class="view-mode-btn${transitionMode() === 'wipe' ? ' active' : ''}" data-trans="wipe">Wipes</button>
            </div>
          </div>
        </section>

        <section class="set-pane" data-set-pane="saber"${setTab === 'saber' ? '' : ' hidden'}>
          ${Sabers.paneHtml(state, trackSettings())}
        </section>

        <section class="set-pane" data-set-pane="theme"${setTab === 'theme' ? '' : ' hidden'}>
          <div class="settings-section-label">Faction skin</div>
          <div class="theme-swatches">
            ${themeEntries.filter(([, t]) => t.skin).map(([key, t]) => swatch(key, t)).join('')}
          </div>
          <div class="view-toggle-note">A skin changes the whole look, not just the colours. Choosing a game for a character switches to that game’s skin; you can pick any other here.</div>
          <div class="sq-sec" data-ar-row${arRows}>
            <div class="settings-section-label">${SQUAD_NAME}</div>
            <div class="view-toggle-note">${SQUAD_NOTE}</div>
            ${squadPickHtml()}
          </div>
          <div class="md-sec" data-md-row${mdRows}>
            <div class="settings-section-label">${MANDO_NAME}</div>
            <div class="view-toggle-note">${MANDO_NOTE}</div>
            ${mandoPickHtml()}
          </div>
        </section>

        <section class="set-pane" data-set-pane="sound"${setTab === 'sound' ? '' : ' hidden'}>
          <div class="settings-section-label">Sound</div>
          ${fxRow('sound')}
          ${fxRow('hum', 'sound')}
          <div class="settings-section-label">Droids</div>
          ${fxRow('droid')}
          ${fxRow('tips', 'droid')}
          <div class="fx-row fx-sub${fxOn('droid') ? '' : ' fx-off'}" data-fx-needs="droid">
            <div class="fx-row-text"><span class="fx-row-name">How often</span><span class="fx-row-note" id="droid-freq-out"><b>${droidFreq().name}.</b> ${droidFreq().note}</span></div>
            <input type="range" class="sb-beam droid-freq" id="droid-freq" min="0" max="${DROID_FREQS.length - 1}" step="1" value="${DROID_FREQS.indexOf(droidFreq())}" aria-label="How often the droids speak" aria-valuetext="${droidFreq().name}">
          </div>
          <div class="fx-row fx-row-droid fx-sub${fxOn('droid') ? '' : ' fx-off'}" data-fx-needs="droid">
            <div class="fx-row-text"><span class="fx-row-name">Droids aboard</span><span class="fx-row-note">The droids who pipe up. Each one has its own subject, named under its picture, and speaks when that subject comes around. A character needs Speaks Binary to follow the beeping droids; without it, a talking droid aboard translates their tips, though nobody translates for the GNK droid. Tap a droid to bring it aboard or send it off.</span></div>
            <div class="droid-pick">${Object.entries(DROIDS).map(([k, d]) => { const on = droidCrew().includes(k); return `<button type="button" class="droid-opt${on ? ' on' : ''}" data-droid-who="${k}" aria-pressed="${on}"><img src="${d.img}?v=${DROID_IMG_V}" alt=""><span>${d.short || d.name.replace(/ (astromech|battle droid|super battle droid|droid)$/, '')}</span><i class="droid-beat">${d.beat}</i></button>`; }).join('')}
            </div>
          </div>
        </section>
      </div>`;
    function close() { modal.classList.add('hidden'); modal.removeEventListener('click', handler); modal._settingsHandler = null; }
    function handler(e) {
      const tb = e.target.closest('[data-set-tab]');
      if (tb) {
        const k = tb.dataset.setTab;
        localStorage.setItem(SET_TAB_KEY, k);
        modal.querySelectorAll('[data-set-tab]').forEach(el => {
          const on = el === tb;
          el.classList.toggle('active', on);
          el.setAttribute('aria-selected', String(on));
        });
        modal.querySelectorAll('[data-set-pane]').forEach(el => { el.hidden = el.dataset.setPane !== k; });
        const inner = modal.querySelector('.set-inner');
        if (inner) inner.scrollTop = 0;
        return;
      }
      const sw = e.target.closest('[data-theme]');
      if (sw) {
        const wasMando = THEMES[getThemePref()].skin === 'mando';
        applyTheme(sw.dataset.theme);
        const mando = THEMES[sw.dataset.theme].skin === 'mando';
        modal.querySelectorAll('[data-md-row]').forEach(el => { el.hidden = !mando; });
        if (mando && !wasMando) mandoChooser();
        modal.querySelectorAll('.theme-swatch').forEach(el =>
          el.classList.toggle('ts-active', el.dataset.theme === sw.dataset.theme));
        const nar = THEMES[sw.dataset.theme].skin === 'nar';
        modal.querySelectorAll('[data-nar-row]').forEach(el => { el.hidden = !nar; });
        const aor = THEMES[sw.dataset.theme].skin === 'aor';
        modal.querySelectorAll('[data-ar-row]').forEach(el => { el.hidden = !aor; });
        const fad = THEMES[sw.dataset.theme].skin === 'fad';
        modal.querySelectorAll('[data-fd-row]').forEach(el => { el.hidden = !fad; });
        const crawl = THEMES[sw.dataset.theme].skin === 'crawl';
        modal.querySelectorAll('[data-crawl-row]').forEach(el => { el.hidden = !crawl; });
      }
      const mo = e.target.closest('[data-morality-on]');
      if (mo) {
        flipMorality();
        Sabers.setOn(mo, state.moralityOn);
        render();
        return;
      }
      const nb = e.target.closest('[data-neon-level]');
      if (nb) { setNeon(nb.dataset.neonLevel); return; }
      const sq = e.target.closest('[data-squad]');
      if (sq) { setSquadron(sq.dataset.squad); return; }
      const md = e.target.closest('[data-mando]');
      if (md) { setMando(md.dataset.mando); return; }
      // The Lightsaber tab (sabers.js changes the character; this saves it).
      const sb = Sabers.onClick(e, state, saveState);
      if (sb) {
        if (sb === 'pin') Sound.play('toggle');
        else if (sb === 'preview') {
          const pv = e.target.closest('[data-sb-preview]');
          Sound.play(Sabers.flipSound(!!pv && pv.getAttribute('aria-checked') === 'true', true));
        } else {
          applyCrystal();
          FdSkin.sync();
          if (sb !== 'slot') Sound.play(sb === 'crystal' ? 'ignite' : 'toggle');
        }
        return;
      }
      const dw = e.target.closest('[data-droid-who]');
      if (dw) {
        const k = dw.dataset.droidWho, crew = droidCrew();
        const on = !crew.includes(k);
        localStorage.setItem(CREW_KEY, JSON.stringify(on ? crew.concat(k) : crew.filter(x => x !== k)));
        dw.classList.toggle('on', on);
        dw.setAttribute('aria-pressed', String(on));
        if (on) droidSay('hello', null, true, k);
        else { document.querySelectorAll('.droid-bubble').forEach(b => b.remove()); dropTipHead(k); Sound.play('toggle'); }
        return;
      }
      const tr = e.target.closest('[data-trans]');
      if (tr) {
        localStorage.setItem(TRANSITION_KEY, tr.dataset.trans === 'wipe' ? 'wipe' : 'readout');
        modal.querySelectorAll('[data-trans]').forEach(el => el.classList.toggle('active', el === tr));
        Sound.play('toggle');
        return;
      }
      const fx = e.target.closest('[data-fx]');
      if (fx) {
        const on = flipFx(fx.dataset.fx);
        if (fx.dataset.fx === 'hum' || fx.dataset.fx === 'sound') Sound.hum(fxOn('hum'));
        if (fx.dataset.fx === 'droid' && on) { _droidAt = 0; setTimeout(() => droidSay('hello'), 700); }
        if ((fx.dataset.fx === 'droid' || fx.dataset.fx === 'tips') && !on) clearTipHeads();
        if (fx.dataset.fx === 'dice' && typeof GMCalls !== 'undefined') GMCalls.update();
        fx.setAttribute('aria-checked', String(on));
        syncNarControls();
        modal.querySelectorAll(`[data-fx-needs="${fx.dataset.fx}"]`).forEach(el => el.classList.toggle('fx-off', !on));
        return;
      }
      const vb = e.target.closest('[data-view]');
      if (vb) {
        setViewMode(vb.dataset.view);
        modal.querySelectorAll('#view-toggle .view-mode-btn').forEach(el =>
          el.classList.toggle('active', el.dataset.view === vb.dataset.view));
        return;
      }
      const mb = e.target.closest('[data-mode]');
      if (mb) {
        if (mb.dataset.mode === 'home') setHome(true);
        else setPlayMode(mb.dataset.mode);
        modal.querySelectorAll('#mode-toggle .view-mode-btn').forEach(el =>
          el.classList.toggle('active', el.dataset.mode === mb.dataset.mode));
        return;
      }
      const cl = e.target.closest('[data-cloud-act]');
      if (cl) { cloudAct(cl, modal); return; }
      const act = e.target.closest('[data-settings-act]');
      if (act) {
        const which = act.dataset.settingsAct;
        if (which === 'new')    { close(); newCharacter(); return; }
        if (which === 'manage') { close(); openCrew(); return; }
        if (which === 'boot-preview') { close(); document.documentElement.classList.add('boot'); runBoot(); return; }
        if (which === 'export') { close(); exportCharacterJson(); return; }
        if (which === 'import') { close(); importCharacterJson(); return; }
        if (which === 'hud-layout') { close(); openHudLayout(); return; }
        if (which === 'city-view') { close(); narView(); return; }
      }
      if (e.target === modal || e.target.closest('#theme-close')) close();
    }
    modal.classList.remove('hidden');
    modal._settingsHandler = handler;
    modal.addEventListener('click', handler);
    const beam = modal.querySelector('#sb-beam');
    if (beam) beam.addEventListener('input', e => { if (Sabers.onInput(e, state, saveState)) applyCrystal(); });
    // The pinned lightsaber preview sits just under the sticky tab bar.
    const setTop = modal.querySelector('.set-top');
    if (setTop && typeof ResizeObserver !== 'undefined') {
      const fit = () => modal.style.setProperty('--set-top-h', setTop.offsetHeight + 'px');
      fit();
      new ResizeObserver(fit).observe(setTop);
    }
    const freq = modal.querySelector('#droid-freq');
    if (freq) freq.addEventListener('input', () => {
      localStorage.setItem(DROID_FREQ_KEY, String(+freq.value));
      const f = droidFreq();
      freq.setAttribute('aria-valuetext', f.name);
      modal.querySelector('#droid-freq-out').innerHTML = `<b>${f.name}.</b> ${f.note}`;
      Sound.play('toggle');
    });
    const bladeLen = modal.querySelector('#sb-len');
    if (bladeLen) bladeLen.addEventListener('input', e => { if (Sabers.onInput(e, state, saveState)) applyCrystal(); });
    // Picking a character from the list switches to it (see rosterSwitch).
    const pick = modal.querySelector('#roster-select');
    if (pick) pick.addEventListener('change', () => rosterSwitch(pick.value, modal, close));
    // Have sign-in ready before it is asked for (see Cloud.warm).
    if (typeof Cloud !== 'undefined') Cloud.warm();
  }

  // ── State ─────────────────────────────────────────────────────────────────
  function defaultState() {
    return {
      id: genId(),
      rev: 0,               // when the character last really changed (ms); see saveState
      step: 1,                 // 'game', the first build step (see BUILD_IDS)
      // Marks a save made after cybernetics gained an Installed toggle. See
      // installOwnedCybernetics(); a save without it predates the toggle.
      cyberInstallV1: true,
      game: null,
      mechanic: null,          // null = use the game line's native mechanic; or 'obligation' | 'duty' | 'morality'
      speciesKey: null,
      subspeciesKey: null,    // which kind, for a species that has them (species.subspecies)
      careerKey: null,
      specKey: null,
      characteristics: null,
      freeCareerSkillPicks: [],
      specBonusSkillPicks: [],
      speciesSkillPicks:  {}, // species grant index -> skill keys chosen for a species' free ranks
      skillPurchases:     {}, // skill key -> ranks bought with XP
      name: '',
      player: '',
      background: '',
      motivation: '',
      obligation:         { type: '', magnitude: 10, bonusType: '', detail: '' },
      duty:               { type: '', deficit: 0, bonusType: '' },
      morality:           { strength: '', weakness: '', score: 50 },
      talentPurchases:    {},
      extraSpecKeys:      [], // specializations bought beyond the free starting one, in purchase order
      dedicationChoices:  {}, // 'specKey:treeIndex' -> characteristic chosen for that Dedication box
      talentSkillChoices: {}, // 'talentName:n' -> skill key a pick-your-own career skill talent took
      specSkillChoices:   {}, // specKey -> skill key picked for a "choose any one" bonus career skill
      talentChoices:      {}, // 'talentName:n' -> what a talent that names a thing was pointed at
      signatureAbilities: {}, // sig key -> { specKey, base, upgrades[8] }
      forcePowers:        {}, // power key -> { base, upgrades[] }
      juryRigged:         [], // [{cat, key, effect}] one owned item tuned per rank of Jury Rigged
      woundCur:           0,
      stims:              0, // stimpacks (a droid's repair patches) used today, 0 to 5
      medLast:            '', // what the Medbay last did, in words
      medUndo:            null, // what to put back if that was a slip
      forceCommitted:     0, // Force dice tied up in ongoing effects
      fpSustain:          [], // the effects those dice hold: [{id, key, label, n, t}] (the dice tray's Apply)
      strainCur:          0,
      beginnings:         '',
      forceAttitude:      '',
      reasonForAdventure: '',
      motivationType:     '',
      motivationSpecific: '',
      beginningsText:     '',
      forceAttitudeText:  '',
      reasonText:         '',
      motivationText:     '',
      equipment:          { weapon: {}, armor: {}, gear: {}, weaponSets: [] },
      vehicles:           [],
      playEquipment:      { weapon: {}, armor: {}, gear: {} }, // play-mode deltas layered over equipment (qty may be negative)
      loadouts:           [], // saved gear arrangements: [{id, name, items: {'cat:key': 'stowed' | 'carried' | 'equipped'}}]
      playVehicles:       [], // [{id, key, nickname, notes}] ships bought during play
      companions:         [], // [{id, itemKey, nickname, notes}] one record per owned droid or beast
      ledger:             [], // [{ts, kind, label, amount}] play transaction log, capped
      rolls:              [], // the last 10 dice tray rolls, for the GM: [{t, label, dice, s, a, tr, de, lt, dk, force?}]
      customItems:        {}, // key -> player-crafted item, shaped like a catalog entry
      craftProjects:      [], // [{id, templateKey, name}] materials bought, check not yet resolved
      craftSchematics:    {}, // template or directive key -> difficulty steps taken off by schematics
      craftLessons:       0,  // Lessons Learned: steps off the next crafting check
      droidPlans:         {}, // crafted droid item key -> the directive set picked for it
      creditsAdjustment:  0,   // net credits gained/spent during play, on top of the starting allotment
      xpAdjustment:       0,   // net XP awarded during play, on top of the starting allotment
      notes:              '', // freeform session notes (Play mode)
      contacts:           [], // [{id, name, note}] (Play mode)
      destiny:            [], // Destiny pool tokens, 'L' or 'D' (Play mode HUD)
      destinyPlayers:     4,  // how many Force dice Roll pool throws
      crawl:              { title: '', text: '' }, // the Profile's opening crawl; empty = use the draft
      portrait:           '', // the holo portrait, a small JPEG data URL ('' = none)
      crits:              [], // Critical Injuries held: [{id, roll, d10?}] (Play mode HUD)
      critMod:            0,  // Extra added to the next Critical Injury roll (Vicious and the like)
      journal:            [], // galaxy map journal: [{id, planet, note, t}] in jump order (Profile)
      places:             [], // the character's own map places: [{id, name, kind: 'planet'|'station', grid: 'R-16', region}]
      starLogs:           [], // notes pinned to the galaxy map: [{id, kind, title, note, x, y, t}]
      jobs:               [], // the Job Board tab: [{id, title, client, pay, status, note, t, paidT}]
      crystal:            'blue', // kyber crystal, primary colour: most of the blade (sabers.js)
      crystal2:           'white', // kyber crystal, secondary colour: the blade's core ('clear' = a Krayt dragon pearl: one colour)
      saber:              { hilt: 'minimalist-01', fx: 'steady', size: 'm', beam: 0.133333, len: 0.95 }, // the lightsaber switches (sabers.js)
      sess:               {}, // the last session check: {group, from, to, roll, triggered, mine, doubles, morality}
      sessMod:            {}, // threshold changes until the session ends: {wound, strain}
      campaign:           '', // the campaign this character plays in (its id), or ''
      cardPrivate:        false, // keep the party card to yourself: the party sees only the member line
      conflict:           0,  // Conflict earned this session (Morality)
      moralityEngaged:    false, // this session's triggered Morality was engaged (doubles the change)
      moralityOn:         true,  // + Morality alongside Obligation or Duty (needs a Force rating)
      init:               null,  // { round, cur, slots[] }: the fight's initiative order (HUD)
    };
  }

  // Backfill structural fields on any state that predates them (old saves,
  // roster loads, imports). Safe to re-run; never touches user data.
  // The Talents tab remembers which tree is open and whether the buy picker is
  // showing. That belongs to the character on screen, so swapping characters
  // has to forget it or the next one opens on a stale tree or mid-purchase.
  function resetTalentTabUi() {
    _ttSpec = null; _ttPicker = false; _ttPreview = null; _ttQuery = ''; _ttEdit = false;
    _craftCat = 'melee'; _craftFinishing = null; _attachFor = null; _programFinishing = null;
  }

  function repairState(s) {
    if (!s) return;
    resetTalentTabUi();
    s.equipment     = Object.assign({ weapon: {}, armor: {}, gear: {}, weaponSets: [] }, s.equipment || {});
    s.playEquipment = Object.assign({ weapon: {}, armor: {}, gear: {} }, s.playEquipment || {});
    s.loadouts      = GearPlan.tidy(s.loadouts);
    if (!Array.isArray(s.vehicles))     s.vehicles     = [];
    if (!Array.isArray(s.playVehicles)) s.playVehicles = [];
    if (!Array.isArray(s.companions))   s.companions   = [];
    if (!Array.isArray(s.ledger))       s.ledger       = [];
    if (!Array.isArray(s.rolls))        s.rolls        = [];
    if (!Array.isArray(s.craftProjects)) s.craftProjects = [];
    if (!s.craftSchematics || typeof s.craftSchematics !== 'object') s.craftSchematics = {};
    if (!(s.craftLessons >= 0)) s.craftLessons = 0;
    if (!s.droidPlans || typeof s.droidPlans !== 'object') s.droidPlans = {};
    if (!Array.isArray(s.juryRigged)) s.juryRigged = [];
    if (!s.customItems || typeof s.customItems !== 'object') s.customItems = {};
    // Crafted items are looked up through the engine like catalog gear, so the
    // overlay has to match whichever character is loaded. Jury Rigged tunes
    // items on top of that, so it is rebuilt second.
    Engine.setCustomItems(s.customItems);
    // Instances store their assembled stats, so rebuild them from the current
    // catalog and attachment data: a saved character should reflect any later
    // correction to an attachment rather than keeping the stats it was saved
    // with. Rebuilding is idempotent when nothing has changed.
    for (const k of Object.keys(s.customItems)) {
      const it = s.customItems[k];
      if (it && it.instance) s.customItems[k] = Engine.rebuildInstance(it);
    }
    Engine.setCustomItems(s.customItems);
    Engine.setJuryRig(s);
    if (!Array.isArray(s.destiny)) s.destiny = [];
    s.destiny = s.destiny.filter(t => t === 'L' || t === 'D').slice(0, 20);
    if (!(s.destinyPlayers >= 1 && s.destinyPlayers <= 8)) s.destinyPlayers = 4;
    if (!s.crawl || typeof s.crawl !== 'object') s.crawl = { title: '', text: '' };
    if (!Array.isArray(s.crits)) s.crits = [];
    s.crits = s.crits.filter(c => c && c.id && c.roll >= 1).slice(0, 30);
    if (!(s.critMod >= 0 && s.critMod <= 100)) s.critMod = 0;
    s.stims = Math.max(0, Math.min(5, Math.round(+s.stims) || 0));
    if (s.init && typeof s.init === 'object' && Array.isArray(s.init.slots)) {
      const num = v => Math.max(-20, Math.min(40, Math.round(+v) || 0));
      s.init = { round: Math.max(1, Math.round(+s.init.round) || 1), cur: Math.max(0, Math.round(+s.init.cur) || 0),
        slots: s.init.slots.filter(x => x && x.id).slice(0, 40).map((x, i) => ({ id: String(x.id), side: x.side === 'pc' ? 'pc' : 'npc',
          label: typeof x.label === 'string' ? x.label.slice(0, 30) : '', s: num(x.s), a: num(x.a), mine: !!x.mine, n: +x.n || i })) };
    } else s.init = null;
    s.medLast = typeof s.medLast === 'string' ? s.medLast.slice(0, 200) : '';
    if (!s.medUndo || typeof s.medUndo !== 'object') s.medUndo = null;
    if (!Array.isArray(s.journal)) s.journal = [];
    s.journal = s.journal.filter(j => j && j.id && typeof j.planet === 'string' && j.planet.trim())
      .map(j => ({ id: String(j.id), planet: j.planet.trim().slice(0, 40), note: typeof j.note === 'string' ? j.note.slice(0, 160) : '', t: +j.t || 0,
                   ...(typeof j.trip === 'string' && j.trip ? { trip: j.trip.slice(0, 80) } : {}) }))
      .slice(-200);
    if (!Array.isArray(s.places)) s.places = [];
    s.places = s.places.filter(p => p && p.id && typeof p.name === 'string' && p.name.trim() && /^[A-U]-([1-9]|1\d|2[01])$/.test(p.grid))
      .map(p => {
        // type: the look the player picked for it (a PlanetArt type), if any.
        const type = typeof p.type === 'string' && /^[a-z]{3,12}$/.test(p.type) ? p.type : '';
        return { id: String(p.id), name: p.name.trim().slice(0, 40), kind: p.kind === 'station' || type === 'station' ? 'station' : 'planet', grid: p.grid,
          region: typeof p.region === 'string' ? p.region.trim().slice(0, 30) : '', ...(type ? { type } : {}) };
      })
      .slice(0, 100);
    if (!Array.isArray(s.jobs)) s.jobs = [];
    s.jobs = s.jobs.filter(j => j && j.id).slice(0, 80).map(j => ({ id: String(j.id),
      title: typeof j.title === 'string' ? j.title.slice(0, 60) : '', client: typeof j.client === 'string' ? j.client.slice(0, 40) : '',
      pay: Math.max(0, Math.min(99999999, Math.round(+j.pay) || 0)), status: ['open', 'done', 'paid', 'failed'].includes(j.status) ? j.status : 'open',
      note: typeof j.note === 'string' ? j.note.slice(0, 400) : '', t: +j.t || 0, ...(j.paidT ? { paidT: +j.paidT } : {}) }));
    if (!Array.isArray(s.starLogs)) s.starLogs = [];
    s.starLogs = s.starLogs.filter(l => l && l.id && Number.isFinite(+l.x) && Number.isFinite(+l.y))
      .map(l => ({ id: String(l.id), kind: typeof l.kind === 'string' ? l.kind.slice(0, 12) : 'note',
        title: typeof l.title === 'string' ? l.title.slice(0, 40) : '', note: typeof l.note === 'string' ? l.note.slice(0, 400) : '',
        x: Math.max(0, Math.min(210, +l.x)), y: Math.max(0, Math.min(210, +l.y)), t: +l.t || 0 }))
      .slice(0, 150);
    Sabers.normalise(s);
    if (!s.sess || typeof s.sess !== 'object' || Array.isArray(s.sess)) s.sess = {};
    if (!s.sessMod || typeof s.sessMod !== 'object' || Array.isArray(s.sessMod)) s.sessMod = {};
    if (typeof s.campaign !== 'string' || s.campaign.length > 64) s.campaign = '';
    for (const k of Object.keys(s.sessMod)) if (!(k === 'wound' || k === 'strain') || !(Math.abs(s.sessMod[k]) <= 8)) delete s.sessMod[k];
    if (!(s.conflict >= 0 && s.conflict <= 99)) s.conflict = 0;
    s.fpSustain = (Array.isArray(s.fpSustain) ? s.fpSustain : [])
      .filter(x => x && typeof x === 'object' && typeof x.id === 'string' && x.n >= 1 && x.n <= 20)
      .map(x => ({ id: x.id, key: String(x.key || '').slice(0, 40), label: String(x.label || 'Force effect').slice(0, 80), n: Math.round(x.n), t: +x.t || 0,
        fx: (Array.isArray(x.fx) ? x.fx : []).filter(l => typeof l === 'string').slice(0, 6).map(l => l.slice(0, 300)) }))
      .slice(-12);
    s.moralityEngaged = !!s.moralityEngaged;
    s.moralityOn = s.moralityOn !== false;
    if (typeof s.portrait !== 'string' || (s.portrait && !/^data:image\/(jpeg|png|webp);base64,/.test(s.portrait))) s.portrait = '';
    if (!Array.isArray(s.extraSpecKeys)) s.extraSpecKeys = [];
    if (!s.specSkillChoices || typeof s.specSkillChoices !== 'object') s.specSkillChoices = {};
    // An extra specialization must be real, and must not restate the starting
    // one or itself (either would charge for a tree the character already has).
    s.extraSpecKeys = s.extraSpecKeys.filter((k, i) =>
      k && k !== s.specKey && Engine.getSpec(k) && s.extraSpecKeys.indexOf(k) === i);
    migrateDedication(s);
    if (!s.talentSkillChoices || typeof s.talentSkillChoices !== 'object') s.talentSkillChoices = {};
    if (!s.talentChoices || typeof s.talentChoices !== 'object') s.talentChoices = {};
    if (!s.signatureAbilities || typeof s.signatureAbilities !== 'object'
        || Array.isArray(s.signatureAbilities)) s.signatureAbilities = {};
    if (!s.forcePowers || typeof s.forcePowers !== 'object' || Array.isArray(s.forcePowers)) s.forcePowers = {};
    for (const k of Object.keys(s.forcePowers)) {
      const p = Engine.getForcePower(k), rec = s.forcePowers[k];
      if (!p || !rec) { delete s.forcePowers[k]; continue; }
      if (!Array.isArray(rec.upgrades) || rec.upgrades.length !== p.cells.length) {
        const keep = Array.isArray(rec.upgrades) ? rec.upgrades : [];
        rec.upgrades = p.cells.map((c, i) => !!keep[i]);
      }
      rec.base = !!rec.base;
    }
    // An ability whose tree is gone is no longer attached to anything.
    for (const k of Object.keys(s.signatureAbilities)) {
      const rec = s.signatureAbilities[k];
      if (!rec || !Engine.getSignature(k) || !Engine.ownedSpecKeys(s).includes(rec.specKey)) {
        delete s.signatureAbilities[k]; continue;
      }
      if (!Array.isArray(rec.upgrades) || rec.upgrades.length !== 8) rec.upgrades = new Array(8).fill(false);
      rec.base = !!rec.base;
    }
    // A species taken out of the data (homebrew that was removed) leaves the
    // character without one; clear it so the Species step asks again rather
    // than looking finished with nothing behind it.
    if (!Engine.getSubspecies(s)) s.subspeciesKey = null;
    if (s.speciesKey && !Engine.getSpecies(s.speciesKey)) { s.speciesKey = null; s.speciesSkillPicks = {}; }
    if (!s.speciesSkillPicks || typeof s.speciesSkillPicks !== 'object' || Array.isArray(s.speciesSkillPicks)) s.speciesSkillPicks = {};
    if (!s.skillPurchases || typeof s.skillPurchases !== 'object' || Array.isArray(s.skillPurchases)) s.skillPurchases = {};
    // Older saves stored a rank count; convert those to the prices they paid.
    Engine.migrateSkillPurchases(s);
    // A rank bought past a ceiling would be charged for and never shown, and a
    // purchase against a skill that does not exist could never be seen or sold.
    for (const k of Object.keys(s.skillPurchases)) {
      if (!Engine.getSkill(k)) { delete s.skillPurchases[k]; continue; }
      const room = Engine.SKILL_MAX - Engine.skillFreeRanks(s, k);
      const paid = Engine.skillPaidList(s, k);
      if (room <= 0 || !paid.length) { delete s.skillPurchases[k]; continue; }
      if (paid.length > room) s.skillPurchases[k] = paid.slice(0, room);
    }
    // Talent purchases for a tree the character does not own (a specialization
    // browsed and then swapped during creation) are already ignored by the
    // engine; drop them so they can never resurface as spend if that
    // specialization is bought later on.
    if (s.talentPurchases && typeof s.talentPurchases === 'object') {
      const owned = new Set(Engine.ownedSpecKeys(s));
      for (const k of Object.keys(s.talentPurchases)) if (!owned.has(k)) delete s.talentPurchases[k];
    }
  }

  // Restructuring the build (new game line or new career) drops the bought
  // specializations along with their trees and Dedication picks, the same way
  // the starting specialization and its skill picks are already discarded.
  function clearExtraSpecs() {
    for (const k of (state.extraSpecKeys || [])) {
      if (state.talentPurchases) delete state.talentPurchases[k];
      for (const id of Object.keys(state.dedicationChoices || {})) {
        if (id.slice(0, k.length + 1) === k + ':') delete state.dedicationChoices[id];
      }
    }
    state.extraSpecKeys = [];
  }

  // Dedication picks used to be a flat list, positional within the character's
  // single tree. With several trees they become a map keyed by tree and tree
  // position, so a pick stays attached to the box that earned it no matter what
  // else is bought or dropped later.
  // Before the Installed toggle, owning a cybernetic was enough for its bonus
  // to apply. Saves from then are switched to Installed for every implant they
  // own, once, so nobody's numbers change on load; from then on the toggle is
  // the player's. `raw` is the parsed save as stored, checked before
  // defaultState() fills in the marker, which is what tells old saves apart.
  function installOwnedCybernetics(raw, s) {
    if (!raw || raw.cyberInstallV1 || !s) return;
    const merged = Engine.mergedEquipment(s).gear;
    for (const key of Object.keys(merged)) {
      if (!Engine.isCybernetic(Engine.getItem('gear', key))) continue;
      const c = s.equipment && s.equipment.gear && s.equipment.gear[key];
      const p = s.playEquipment && s.playEquipment.gear && s.playEquipment.gear[key];
      // The play layer wins the merge whenever it carries the flag, so set
      // it there if the line exists, and on the creation line too.
      if (p) p.equip = true;
      if (c) c.equip = true;
    }
    s.cyberInstallV1 = true;
  }

  function migrateDedication(s) {
    if (!s) return;
    if (!Array.isArray(s.dedicationChoices)) {
      if (!s.dedicationChoices || typeof s.dedicationChoices !== 'object') s.dedicationChoices = {};
      return;
    }
    const legacy = s.dedicationChoices;
    const map = {};
    const nodes = Engine.dedicationNodes(s);
    for (let i = 0; i < nodes.length && i < legacy.length; i++) if (legacy[i]) map[nodes[i].id] = legacy[i];
    s.dedicationChoices = map;
  }

  let state = defaultState();

  // UI-only filter state for the species step (persists across re-renders)
  let _spBook       = '';
  let _spArchetypes = new Set();

  // UI-only state for the Vehicle step (persists across re-renders)
  const _vehFilter = { q: '', group: '', sil: '', core: false, afford: false };
  const _VEH_CAP = 150;

  // UI-only state for the Equipment step (persists across re-renders)
  let _eqMode = false;      // acquisition mode: false = Purchase, true = Acquire Free
  // The Creation shop is one list of everything. type is '' (all), a kind
  // ('weapon'), or a kind and one of its types ('weapon|Energy Weapon').
  const _eqFilter = { q: '', type: '', skill: '', rarity: '', core: false, afford: false, hideR: false };
  const _EQ_CAP = 200;      // rows drawn at a time; a shop draws more as its list is scrolled
  let _eqShown = _EQ_CAP;   // how many rows of the shop on screen are drawn right now

  // Older saves stored an adventure hook in the "beginnings" field. Beginnings now
  // holds a social background, so move a hook value to Reason for Adventure, keeping
  // any prior free-text reason in the background notes. Idempotent and safe to
  // re-run: it only fires when "beginnings" still holds a hook key.
  function migrateDetails(s) {
    if (!s) return;
    const hookKeys = new Set((SW.hooks || []).map(h => h.key));
    const begKeys  = new Set((SW.beginnings || []).map(b => b.key));
    if (s.beginnings && hookKeys.has(s.beginnings) && !begKeys.has(s.beginnings)) {
      if (s.reasonForAdventure && !hookKeys.has(s.reasonForAdventure)) {
        const note = 'Reason for adventure: ' + s.reasonForAdventure;
        s.background = s.background ? (s.background + '\n\n' + note) : note;
      }
      s.reasonForAdventure = s.beginnings;
      s.reasonText = s.beginningsText || '';
      s.beginnings = '';
      s.beginningsText = '';
    }
  }

  // Two ways to write the working character to this browser.
  //   saveState     the character changed: stamp it (state.rev, the time of
  //                 its last real change) and write it. The stamp is how two
  //                 devices tell whose copy is newer (see app/sync.js).
  //   persistState  write it as it is, with no new stamp: for opening the
  //                 app and for changing tab, which alter nothing about the
  //                 character itself.
  function persistState() {
    try { localStorage.setItem('sw_char_v1', JSON.stringify(state)); } catch(e) {}
    // The campaign this device sits at follows the character (and the mode).
    if (typeof Cloud !== 'undefined' && Cloud.table && Cloud.table.follow) Cloud.table.follow();
  }
  function saveState() {
    state.rev = Date.now();
    persistState();
    queueBench();
    if (typeof Cloud !== 'undefined') Cloud.changed();
  }

  function loadState() {
    try {
      const s = localStorage.getItem('sw_char_v1');
      if (s) { const raw = JSON.parse(s); state = Object.assign(defaultState(), raw); repairState(state); installOwnedCybernetics(raw, state); migrateDetails(state);
        // A character saved before stamps existed gets one now, once, so it counts as a real copy.
        if (!state.rev) state.rev = Date.now();
        persistState(); }
    } catch(e) {}
  }

  // ── Game definitions ───────────────────────────────────────────────────────
  const GAMES = {
    eote: {
      name: 'Edge of the Empire',
      desc: 'Scoundrels, bounty hunters, and smugglers surviving on the galactic fringe.',
      color: 'eote',
      careers: ['Bounty Hunter','Colonist','Explorer','Hired Gun','Smuggler','Technician'],
      mechanic: 'Obligation',
    },
    aor: {
      name: 'Age of Rebellion',
      desc: 'Rebel soldiers and spies fighting the tyranny of the Galactic Empire.',
      color: 'aor',
      careers: ['Ace','Commander','Diplomat','Engineer','Soldier','Spy'],
      mechanic: 'Duty',
    },
    fad: {
      name: 'Force and Destiny',
      desc: 'Force-sensitives seeking purpose and balance in a dark galaxy.',
      color: 'fad',
      careers: ['Consular','Guardian','Mystic','Seeker','Sentinel','Warrior'],
      mechanic: 'Morality',
    },
  };
  // The Clone Wars era careers belong to no one game line: their books plug
  // into any of the three, so they are offered under whichever was chosen.
  const ERA_CAREERS = ['Clone Soldier', 'Jedi'];

  // ── Specialization flavor blurbs ──────────────────────────────────────────
  const SPEC_BLURBS = {
    // Ace
    beast_rider:      'Bond with and ride exotic creatures as mounts and weapons, turning the living world into an arsenal.',
    driver:           'Master ground vehicles and airspeeders, turning any craft into a high-speed tactical weapon.',
    gunner:           'Operate vehicle weapons with devastating accuracy, maximizing damage output from any gun platform.',
    hotshot:          'Push ships and vehicles past their rated limits, pulling off maneuvers no sane pilot would attempt.',
    pilot:            'Exceptional starship pilots who handle any spacefaring challenge with ease and pure instinctive skill.',
    rigger:           'Jury-rig and heavily modify vehicles on the fly, squeezing impossible performance out of any craft.',
    // Bounty Hunter
    assassin:         'Silent and precise killers who strike from shadows, specializing in ending targets cleanly and quietly.',
    gadgeteer:        'Trap-layers and gear junkies who solve problems with custom gadgets and prepared surprises.',
    martial_artist:   'Unarmed combat masters who hit harder than blasters and move faster than most eyes can follow.',
    operator:         'Vehicle-mounted hunters who specialize in chasing, intercepting, and apprehending moving targets.',
    skip_tracer:      'Investigators who find anyone anywhere using connections, pressure, and relentless resourcefulness.',
    survivalist:      'Hardened survivors who endure punishment that would kill others and outlast opponents over time.',
    // Clone Soldier
    arc_trooper:      'Elite Clone commandos trained for the most dangerous solo and small-team special operations missions.',
    clone_commander:  'Field commanders who lead Clone units with tactical precision and unwavering battlefield authority.',
    clone_officer:    'Officers who direct Clone forces with leadership and strategic sense across the engagement.',
    clone_pilot:      'Clone-trained starfighter and gunship pilots who dominate aerospace and atmospheric combat.',
    clone_trooper:    'The backbone of the Republic army -- bred from birth for disciplined combined-arms warfare.',
    clone_veteran:    'Battle-hardened Clones whose campaign experience has forged unique instincts and hard-won skills.',
    // Colonist
    doctor:           'Skilled physicians who keep allies alive under fire and patch wounds that would end most careers.',
    entrepreneur:     'Savvy operators who deal in information, favors, and credits -- always knowing who to call.',
    marshal:          'Frontier lawkeepers who enforce order in lawless places through authority and a very quick draw.',
    performer:        'Entertainers who use performance and charm as tools just as dangerous as any blaster.',
    politico:         'Political operators who leverage social networks and careful words to get exactly what they want.',
    scholar:          'Experts who turn deep knowledge into tactical advantage -- the right fact at the right moment changes everything.',
    // Commander
    commodore:        'Naval commanders who control fleet engagements and turn battles through superior positioning.',
    figurehead:       'Inspiring leaders whose presence alone lifts ally performance and shapes morale under pressure.',
    instructor:       'Trainers who make everyone around them better by sharing skills and lifting the whole group.',
    squadron_leader:  'Fighter wing leaders who coordinate starfighter groups and dominate dogfights through teamwork.',
    strategist:       'Big-picture planners who outthink opponents before the battle starts by controlling information and timing.',
    tactician:        'On-the-ground combat directors who adapt mid-battle and exploit every opportunity as it emerges.',
    // Consular
    arbiter:          'Conflict resolvers who mediate disputes and turn enemies into reluctant allies through Force-aided insight.',
    ascetic:          'Minimalists who shed worldly attachments to develop extraordinary mental and Force discipline.',
    healer:           'Force-sensitive healers who mend wounds, clear minds, and keep companions fighting at full strength.',
    niman_disciple:   'Balanced Force users who blend lightsaber combat with Force powers into a fluid, adaptable style.',
    sage:             'Seekers of Force wisdom who use deep knowledge of the Force to see clearly and act with precision.',
    teacher:          'Mentors who accelerate the growth of allies and help build the next generation of Force talent.',
    // Diplomat
    advocate:         'Legal and moral champions who win arguments, protect allies, and turn opinion with the right words.',
    agitator:         'Rabble-rousers who inspire resistance movements, sow dissent, and ignite rebellion from the ground up.',
    ambassador:       'Formal diplomatic representatives who navigate high-stakes negotiations and forge critical alliances.',
    analyst:          'Intelligence specialists who gather, process, and weaponize information against their opponents.',
    propagandist:     'Master storytellers who shape narratives, control perception, and turn public opinion into a weapon.',
    quartermaster:    'Supply experts who ensure allies are always equipped, resourced, and ready for the next operation.',
    // Engineer
    droid_specialist: 'Command squads of droids as tactical assets, keeping them operational under any condition.',
    mechanic:         'Field engineers who keep ships and vehicles running against all odds through improvisation and raw skill.',
    saboteur:         'Demolitions and sabotage experts who dismantle enemy infrastructure silently from the inside out.',
    sapper:           'Combat engineers who use explosives, traps, and environmental destruction to control the battlefield.',
    scientist:        'Researchers who apply theoretical knowledge to create new solutions, devices, and tactical options.',
    shipwright:       'Starship designers and modifiers who push vessel performance far beyond factory specifications.',
    // Explorer
    archaeologist:    'Academic adventurers who unearth ancient secrets and artifacts that could change the galaxy.',
    big_game_hunter:  'Trophy hunters who track, trap, and take down the most dangerous creatures in the known galaxy.',
    fringer:          'Adaptable survivors who thrive on the frontier by knowing everyone, finding anything, and fearing nothing.',
    scout:            'Forward observers who gather intelligence, survive in the wild, and always find the fastest route through.',
    trader:           'Deal-making merchants who turn commercial connections and trade routes into real operational advantages.',
    // Guardian
    armorer:          'Craftspeople who forge and modify armor and weapons, turning equipment into a decisive tactical edge.',
    peacekeeper:      'Force-sensitive officers who maintain order, deescalate conflict, and project authority with the Force.',
    protector:        'Dedicated shields who absorb punishment for others and ensure those in their care survive anything.',
    soresu_defender:  'Masters of Soresu -- the ultimate defensive lightsaber form, nearly impossible to break through.',
    warden:           'Guardians who control environments and restrain opponents, turning terrain itself into a weapon.',
    warleader:        'Battlefield commanders who direct allies with Force-enhanced leadership and tactical precision.',
    // Hired Gun
    bodyguard:        'Personal protection specialists who keep clients alive through anticipation and controlled aggression.',
    demolitionist:    'Explosives experts who never met a problem that couldn\'t be solved with the right shaped charge.',
    enforcer:         'Intimidating operatives who get results through physical presence, pain, and the threat of more.',
    heavy:            'Weapon platforms who carry and operate the biggest, most destructive firearms credits can buy.',
    marauder:         'Melee fighters who wade into chaos and turn close-quarters carnage into their natural advantage.',
    mercenary_soldier:'Professional fighters who apply military training to freelance work -- flexible, lethal, and for hire.',
    // Jedi
    general:          'Jedi who lead armies and coordinate large-scale battles, blending Force ability with military command.',
    knight:           'Versatile Jedi who balance combat skill with Force ability -- the well-rounded core of the old Order.',
    master:           'The pinnacle of Jedi development -- wisdom, power, and control earned over a lifetime of service.',
    padawan:          'Force-sensitive students taking first steps down the path, raw with potential and hungry to grow.',
    temple_guardian:  'Warrior Jedi who defended the Temple itself, combining combat power with absolute dedication.',
    // Mystic
    advisor:          'Force-sensitive counselors who sense deception, read currents of fate, and guide others with wisdom.',
    alchemist:        'Dark practitioners who channel the Force into physical substances, creating effects no lab could replicate.',
    magus:            'Force mystics who project power outward dramatically, bending reality through focused will.',
    makashi_duelist:  'Elegant lightsaber duelists who use the precise Makashi form to dismantle opponents cut by cut.',
    prophet:          'Seers who peer into the currents of the future, turning foresight into tactical and personal advantage.',
    seer:             'Force-sensitives who read the present and near-future with uncanny clarity, always one step ahead.',
    // Seeker
    ataru_striker:    'Acrobatic lightsaber fighters who use kinetic Ataru speed and power to overwhelm opponents.',
    executioner:      'Force-guided hunters who eliminate high-value targets with cold precision and lethal efficiency.',
    hermit:           'Isolated Force mystics whose detachment from society has deepened their link to the living Force.',
    hunter:           'Predatory Force-users who stalk prey through wild places with tracking skill and Force-enhanced senses.',
    navigator:        'Force-sensitive pathfinders who chart impossible routes and find safe passage through any danger.',
    pathfinder:       'Trail-blazers who lead expeditions into the unknown, surviving any terrain and outlasting any challenge.',
    // Sentinel
    artisan:          'Force-sensitive crafters who channel the Force into building and modifying items with remarkable results.',
    investigator:     'Detectives who combine Force senses with sharp intellect to expose lies and catch culprits.',
    racer:            'Speed-focused pilots who push vehicles to the absolute edge through Force-honed reflexes.',
    sentry:           'Vigilant guardians who never miss a threat and make infiltrating their protected area nearly impossible.',
    shadow:           'Covert Force operatives who blend Jedi ability with infiltration and assassination in service of balance.',
    shien_expert:     'Masters of Shien -- the lightsaber form designed to redirect blaster fire and punish ranged attackers.',
    // Smuggler
    blockade_runner:  'Daredevils who specialize in slipping through Imperial blockades with contraband and nerve.',
    charmer:          'Silver-tongued operators who talk their way into and out of anything with irresistible charisma.',
    gambler:          'Odds-readers who apply risk calculation to every situation -- they always know when to fold or go all in.',
    gunslinger:       'Quick-draw artists who end fights in seconds with speed and accuracy most blasters can\'t match.',
    scoundrel:        'Jack-of-all-trades criminals who combine dirty tricks, cunning, and adaptability to survive anything.',
    thief:            'Expert burglars and pickpockets who can steal anything from anyone without leaving a trace.',
    // Soldier
    commando:         'Special forces operatives who execute high-risk missions deep behind enemy lines with brutal efficiency.',
    medic:            'Combat medics who patch wounds mid-firefight and keep the squad operational against all odds.',
    sharpshooter:     'Precision marksmen who eliminate threats from extreme range before enemies know they\'re targeted.',
    trailblazer:      'Advance scouts who find paths through any terrain and set conditions for everyone who follows.',
    vanguard:         'Shock troops who punch through enemy lines and establish footholds in the most dangerous situations.',
    // Spy
    courier:          'Information brokers who move sensitive data and personnel through hostile territory undetected.',
    infiltrator:      'Deep-cover agents who slip into enemy organizations and extract intelligence from the inside.',
    interrogator:     'Specialists at breaking down resistance and extracting truth from subjects who refuse to talk.',
    sleeper_agent:    'Long-term embedded operatives who maintain covers for years, activated only for a decisive moment.',
    slicer:           'Hackers who breach any system, steal any data, and can bring entire networks crashing down.',
    // Technician
    cyber_tech:       'Cybernetics experts who enhance themselves and allies with implants that push past biological limits.',
    droid_tech:       'Droid mechanics who build, repair, and optimize automations as loyal and lethal companions.',
    modder:           'Weapons and gear modifiers who upgrade equipment to peak performance and well beyond factory specs.',
    outlaw_tech:      'Black-market engineers who build custom illegal tech and find creative solutions to any problem.',
    // Warrior
    aggressor:        'Relentless Force-enhanced combatants who overwhelm opponents through raw power and sustained pressure.',
    colossus:         'Force-powered juggernauts who absorb enormous punishment and dish it back with devastating force.',
    juyo_berserker:   'Masters of the ferocious Juyo form who channel pure aggression into overwhelming offensive fury.',
    shii_cho_knight:  'Practitioners of the oldest lightsaber form -- deceptively simple and brutally effective.',
    starfighter_ace:  'Force-sensitive pilots who blend exceptional flying instincts with Force-enhanced reflexes.',
    steel_hand_adept: 'Unarmed Force fighters who channel power through their body for devastating, weapon-free strikes.',
    // Careerless / Cross-game
    acolyte:              'Dark side initiates taking first steps down a dangerous path -- raw in power but lacking control.',
    blademaster:          'Devoted melee experts who have mastered multiple combat forms beyond any single tradition.',
    cartel_dealer:        'Criminal fixers who trade in favors, contraband, and connections across the underworld.',
    dark_side_cultist:    'Devotees of the dark side who pursue power through fear, rage, and forbidden Force practices.',
    death_watch_warrior:  'Mandalorian zealots who honor warrior traditions through skill, armor, and unwavering violence.',
    force_adherent:       'Non-Jedi Force-sensitives who follow their own path outside any established Order or tradition.',
    force_sensitive_exile:'Force-users in hiding who have suppressed their abilities to survive Imperial persecution.',
    force_sensitive_emergent: 'Newly awakened Force-sensitives only beginning to understand what they are capable of.',
    force_sensitive_outcast:  'Untrained Force-users who have developed raw, unguided abilities through instinct and necessity.',
    gladiator:            'Arena fighters who turned combat performance into an art form and a career built on spectacle.',
    imperial_academy_cadet:   'Imperial military trainees who embrace discipline, hierarchy, and the Emperor\'s ideals.',
    imperial_loyalist:    'True believers in the Empire who have internalized its ideology and act as its most effective instrument.',
    jedi_archivist:       'Keepers of Jedi knowledge who protect and expand the Order\'s records, history, and teachings.',
    jedi_explorer:        'Wandering Jedi who explored the Unknown Regions, recording species, relics, and Force phenomena.',
    jedi_wayseeker:       'Independent Jedi who operate without Master or Padawan, guided solely by the Force\'s will.',
    lord:                 'Dark side aristocrats who dominate others through fear, power, and the absolute authority of the Sith.',
    mandalorian_crusader: 'Ancient-tradition Mandalorians who fight to preserve their culture and prove their warrior heritage.',
    nightsister:          'Force witches of Dathomir who wield dark-side magick as a birthright passed through generations.',
    padawan_survivor:     'Jedi students who survived Order 66 and are quietly rebuilding their connection to the Force.',
    pirate:               'Raiders of the spacelanes who board, plunder, and vanish before any authority can respond.',
    recruit:              'Fresh volunteers just beginning their service with everything still to prove.',
    republic_diplomat:    'Representatives of the Republic who pursue diplomacy and law on behalf of the Galactic Senate.',
    scavenger:            'Scrap hunters who make a living picking through wreckage, finding value where others see only ruin.',
    seasoned_adventurer:  'Veterans of countless scrapes whose broad experience gives a practical edge in any situation.',
    senator:              'Political leaders who shape galactic policy and fight institutional battles from the halls of the Senate.',
    separatist_commander: 'CIS commanders who led Separatist forces and still believe in the ideals of independence.',
    ship_captain:         'Veteran starship commanders who know their vessels intimately and lead crews through anything.',
    sorcerer:             'Dark side practitioners who wield ancient and terrible Force powers that few alive can understand.',
  };

  // ── Career flavor blurbs ─────────────────────────────────────────────────
  const CAREER_BLURBS = {
    THEACE:      'Pilots, hot-shot drivers, and expert operators who live for the thrill of the cockpit. If it flies, rolls, or shoots, this is their domain.',
    BOUNT:       'Relentless trackers who make their living finding people who don\'t want to be found. Adaptable, dangerous, and they always get their mark.',
    CLONE:       'Bred for battle and unwavering in discipline, carrying the legacy of the Republic\'s clone armies. Warriors of identical origin, each forging a unique path.',
    COLO:        'Merchants, doctors, diplomats, and scholars who built civilization at the edge of known space. When fists fall short, words and credits do the work.',
    COMMANDER:   'Military leaders who win battles through strategy, inspiration, and sheer force of will. They shape the outcome before the first shot is ever fired.',
    CONSULAR:    'Force-sensitive peacekeepers who trust wisdom and the light side over conflict. Their greatest weapon is understanding.',
    DIPLOMAT:    'Advocates and negotiators who fight tyranny with words, alliances, and precisely applied pressure. The pen is mightier than the blaster.',
    ENGINEER:    'Technical wizards who keep the Rebellion running by fixing ships, building weapons, and jury-rigging solutions under impossible conditions.',
    EXPLORER:    'Scouts and wanderers driven to chart the galaxy\'s unexplored reaches. They go where others won\'t and come back with something priceless.',
    GUARD:       'Force-sensitive protectors devoted to shielding the innocent and confronting evil head-on. They stand between danger and those who cannot defend themselves.',
    HIREDGUN:    'Mercenaries and bodyguards who fight for credits rather than causes. Hard to kill, dangerous to cross, and always expensive to hire.',
    JEDI:        'Ancient defenders of peace and justice who wield the Force and a lightsaber with discipline and purpose. Even in exile, the Order endures.',
    MYSTIC:      'Force-sensitives drawn to the galaxy\'s deeper mysteries, seeking truth through ancient lore, visions, and inner reflection.',
    SEEKER:      'Force-sensitive wanderers guided by instinct and the living Force rather than maps or orders, most at home in the galaxy\'s wild places.',
    SENTINEL:    'Covert Force-users who operate in the shadows, blending martial training with slicing, subterfuge, and precisely applied Force abilities.',
    SMUG:        'Scoundrels who navigate the gray market with charm and cunning, and have a talent for being somewhere else when trouble finally arrives.',
    SOLDIER:     'The backbone of the Alliance\'s ground forces. Disciplined fighters who master weapons, tactics, and survival when the blasters start flying.',
    SPY:         'Intelligence operatives who gather secrets, plant misinformation, and vanish without a trace. The Rebellion knows what it knows because of them.',
    TECHNICIAN:  'Slicers, mechanics, and inventors who bend technology to their will. No lock is too secure, no machine too broken, no gadget too exotic.',
    WAR:         'Force-sensitives who channel their power directly into combat, achieving a perfect synthesis of physical prowess and Force-driven martial excellence.',
  };

  // ── Archetypes ────────────────────────────────────────────────────────────
  const ARCHETYPES = [
    { key: 'balanced',  label: 'Jack of All Trades',      abbr: '' },
    { key: 'brawn',     label: 'Strong & Burly',          abbr: 'BR' },
    { key: 'agility',   label: 'Dexterous & Swift',       abbr: 'AG' },
    { key: 'intellect', label: 'Knowledgeable & Bright',  abbr: 'INT' },
    { key: 'cunning',   label: 'Clever & Underhanded',    abbr: 'CUN' },
    { key: 'willpower', label: 'Confident & Stubborn',    abbr: 'WIL' },
    { key: 'presence',  label: 'Inspiring & In-Touch',    abbr: 'PR' },
  ];

  // ── Tooltip data ──────────────────────────────────────────────────────────
  // What each characteristic and derived stat means, shown when its name is
  // tapped on the sheet. Written in plain words from the Edge of the Empire
  // Core Rulebook (the page cited on each), not copied from it, and holding
  // only what those pages say. Keyed by the id the sheet puts in
  // data-tip-name.
  const STAT_DESCS = {
    brawn:     { title: "Brawn", kind: "Characteristic", page: "16",
      body: "How strong and physically tough your character is, and how well they can put that muscle to work. High Brawn means a sturdy body that rarely falls ill, and it drives skills like Athletics, Brawl, and Melee. It also feeds into your starting wound threshold, and your soak value is built on it." },
    agility:   { title: "Agility", kind: "Characteristic", page: "15-16",
      body: "How nimble and precise your character is: sure hands, good coordination between eye and hand, and control over their own body. High Agility means solid balance and flexibility. It drives physical skills like Coordination and is central to shooting, powering Ranged (Light) and Ranged (Heavy)." },
    intellect: { title: "Intellect", kind: "Characteristic", page: "16",
      body: "Book smarts and clear, logical thinking: how educated and mentally sharp your character is. A high Intellect lets you work out what data implies, call on facts and past experience, and plan far ahead while weighing where your choices will lead. It is the characteristic behind Astrogation, Computers, and all of the Knowledge skills, including Lore and Xenology." },
    cunning:   { title: "Cunning", kind: "Characteristic", page: "16",
      body: "Your wits and craftiness: how sly, clever, and inventive you are. Cunning characters read people and situations quickly and come up with plans on the fly. It is the characteristic behind mental skills like Deception, Perception, and Survival." },
    willpower: { title: "Willpower", kind: "Characteristic", page: "16",
      body: "Your inner resolve: mental toughness, self-discipline, and the strength of your convictions. With a strong will you keep a level head when things turn chaotic, hold up under stress and weariness, and can sway people of weaker resolve. It powers Coercion and Vigilance and helps set your starting strain threshold." },
    presence:  { title: "Presence", kind: "Characteristic", page: "16",
      body: "Your charisma, boldness, and self-assurance. With high Presence, heads turn when you walk in, you can get talking with almost anyone, and you find your footing fast in any social scene, which makes you well suited to lead. It underpins people skills such as Charm and Leadership." },
    soak:      { title: "Soak", kind: "Derived stat", page: "31, 94, 205-206",
      body: "How much of each hit you can absorb before it hurts you. Whenever you take damage, subtract your soak first and only what remains becomes wounds, and if an attack lands several hits, soak reduces each one. It starts equal to your Brawn and rises when Brawn does, and armor and some talents add more." },
    wounds:    { title: "Wound Threshold", kind: "Derived stat", page: "31, 94, 215",
      body: "How much physical harm you can take before you go down: each point of damage that gets past your soak counts as one wound. If your wounds rise above this number, you immediately suffer a Critical Injury and are knocked out until they drop back to it. It starts at your species' base value plus Brawn, then grows through talents such as Toughened, not by raising Brawn." },
    strain:    { title: "Strain Threshold", kind: "Derived stat", page: "31, 94, 216",
      body: "How much stress, fear, and stunning you can endure before you are overwhelmed. You can also take strain on purpose, most often two strain for an extra maneuver, but if your strain goes above this number you are incapacitated until it drops back to it. It starts at your species' base value plus Willpower, then grows through talents such as Grit, not by raising Willpower." },
    defense:   { title: "Defense", kind: "Derived stat", page: "31, 206-207",
      body: "How tough you are to land a hit on. Each point adds a setback die to attacks aimed at you: the first number covers Brawl and Melee attacks, the second covers Ranged and Gunnery attacks. Both start at zero and usually come from armor or cover, and some talents can raise one of them, but separate defense sources do not add together, so you use the best one that applies." },
    force:     { title: "Force Rating", kind: "Force", page: "278-279",
      body: "How many Force dice you can draw on. Activating a Force power means rolling that many Force dice, with each light side result giving a Force point to spend on its effects. Ongoing effects instead need dice committed to them, and committed dice sit out of your pool until you end the effect, which you can do as an incidental at the end of a later turn." },
  };

  const SKILL_DESCS = {
    'Astrogation':           'Calculating hyperspace routes and plotting jumps. Use it to program a navicomputer, find faster or safer routes, avoid hazards like gravity wells and mass shadows, and recover when a jump goes wrong. Good rolls shave travel time; a bad one can strand you light-years off course.',
    'Athletics':             'Raw physical exertion: running, jumping, climbing, swimming, and lifting. Use it to scale a wall, leap a gap, sprint from danger, or hold on when the deck pitches. The catch-all for feats of strength and stamina that are not a straight fight.',
    'Brawl':                 'Unarmed and improvised close combat: punches, kicks, grapples, and hitting someone with whatever is in reach. Also covers knuckle plates and similar simple weapons. Your fallback when you are disarmed or want to take a target alive.',
    'Charm':                 'Winning people over with warmth, friendliness, and likability. Use it to make a good first impression, coax a favor, calm a tense room, or get a stranger to open up. It persuades rather than pressures, and works best when the target has no strong reason to distrust you.',
    'Coercion':              'Getting your way through fear, threats, and intimidation. Use it to interrogate a prisoner, back down a crowd, or force cooperation when charm will not do. Fast and effective, but it breeds resentment and can escalate a situation.',
    'Computers':             'Operating, programming, and slicing computer systems and networks. Use it to bypass security, pull or plant data, disable alarms, control droids and building systems remotely, and cover your digital tracks. The core skill for hacking and information warfare.',
    'Cool':                  'Staying composed and ready when you saw trouble coming. It sets your initiative when you are prepared for a fight or expecting a confrontation, and helps you resist attempts to rattle or provoke you. Its counterpart, Vigilance, covers being caught by surprise.',
    'Coordination':          'Balance, agility, and fine full-body control: tumbling, contortion, tightrope walking, and landing safely. Use it to slip free of bonds, squeeze through tight spaces, keep your feet on unstable ground, or reduce damage from a fall.',
    'Core Worlds':           'Knowledge of the wealthy, densely settled heart of the galaxy: its politics, high society, corporations, history, and customs. Use it to recall who holds power on a Core world, navigate elite circles, or judge the weight of a noble house or trade guild.',
    'Deception':             'Lying, misdirection, disguise, and trickery. Use it to bluff past a checkpoint, feint in conversation, plant a false idea, or run a con. Where Charm makes people like you, Deception makes them believe something untrue.',
    'Discipline':            'Mental toughness and self-control. Use it to resist fear, shake off intimidation and mind tricks, push through pain or exhaustion, and master your own darker impulses. Also governs staying focused under psychological pressure.',
    'Education':             'Formal book learning: science, mathematics, law, history, and the knowledge taught in academies and universities. Use it to recall established facts, analyze data, or reason about how the wider, official galaxy works.',
    'Gunnery':               'Firing heavy, mounted, and vehicle-scale weapons: starship cannons, turrets, vehicle guns, and emplaced heavy weapons. This is what you roll from the gunner\'s chair or behind a heavy blaster, as opposed to personal firearms.',
    'Leadership':            'Directing, inspiring, and coordinating other people. Use it to rally allies, give orders that stick, keep a group calm and organized under fire, or command followers. The skill of getting people to act together and follow your lead.',
    'Lightsaber':            'Fighting with a lightsaber or similar energy blade, including strikes, parries, and deflecting blaster bolts. It defaults to Brawn, but certain talents let you swap in a different characteristic to attack with it.',
    'Lore':                  'The obscure and the hidden: myth, legend, ancient history, secret societies, and Force traditions. Use it to recognize an old symbol, recall a forgotten tale, or know something about the Jedi, the Sith, or mysteries most dismiss as superstition.',
    'Mechanics':             'Building, repairing, and modifying machinery, vehicles, droids, weapons, and gear. Use it to patch a hull breach, jury-rig a fix, install upgrades and attachments, disable a device, or keep a battered ship flying. The engineer\'s core skill.',
    'Medicine':              'Diagnosing and treating injury and illness: first aid, surgery, stabilizing the dying, curing poison and disease, and using stimpacks and medical gear. Use it to heal wounds and strain and to keep a badly hurt ally alive.',
    'Melee':                 'Fighting with hand-held weapons: vibroblades, clubs, staves, swords, and improvised gear. Covers armed close-quarters combat other than lightsabers, and rewards both strength and a good weapon.',
    'Negotiation':           'Bargaining, dealmaking, and diplomacy. Use it to haggle a price, broker an agreement, mediate a dispute, or trade concessions. Unlike Charm or Coercion, both sides expect to walk away with something; it is about finding terms.',
    'Outer Rim':             'Knowledge of the lawless frontier: its worlds, spaceports, smuggling routes, local powers, and how things really work far from the Core. Use it to recall a backwater\'s dangers, know who runs a fringe settlement, or find the unofficial channels.',
    'Perception':            'Actively noticing things: spotting a hidden object, catching a faint sound, reading a room, or searching for what is out of place. Use it whenever you are deliberately looking or listening for detail.',
    'Piloting - Planetary':  'Operating atmospheric and ground vehicles: landspeeders, airspeeders, swoops, walkers, and watercraft. Use it for chases, evasive flying, and hard maneuvers within a planet\'s atmosphere or on its surface.',
    'Piloting - Space':      'Flying starships and spacecraft in the void: dogfights, docking, evasive action, and pushing a ship to its limits. The skill for everything from a quiet freighter run to a starfighter duel.',
    'Ranged - Heavy':        'Firing large personal ranged weapons: blaster rifles, bowcasters, disruptors, and other long-arms carried by hand. Your main combat skill at range with a rifle-class weapon.',
    'Ranged - Light':        'Firing small personal ranged weapons: blaster pistols, hold-outs, and thrown weapons like grenades and knives. The skill for sidearms and anything you can throw.',
    'Resilience':            'Physical endurance and toughness: resisting fatigue, hunger, thirst, harsh environments, toxins, and the strain of hard exertion. Use it to keep going when your body wants to quit and to shrug off environmental hardship.',
    'Skulduggery':           'The hands-on side of crime: picking locks, disabling mechanical security, pickpocketing, palming objects, and sleight of hand. Use it to break in the physical way or lift something without being noticed.',
    'Stealth':               'Moving unseen and unheard: hiding, sneaking, tailing a target, and staying out of sight. Use it to avoid detection, slip past guards, or set up an ambush. It is opposed by an observer\'s Perception or Vigilance.',
    'Streetwise':            'Knowing how to operate in the urban underbelly: finding contacts, reading the mood of a district, locating black-market goods and services, and picking up rumors. Use it to get the lay of a rough neighborhood and know who to ask.',
    'Survival':              'Handling the wilderness and the untamed: foraging, tracking, finding shelter and water, handling animals, and enduring the elements. Use it to stay alive off the grid and read the natural world.',
    'Underworld':            'Knowledge of organized crime and the criminal galaxy: syndicates, gangs, black markets, bounty networks, and how illicit business is done. Use it to recall who runs a cartel, understand criminal etiquette, or know the going rate for illegal work.',
    'Vigilance':             'Baseline alertness to danger you did not see coming. It sets your initiative when a fight breaks out by surprise, and reflects how quickly you react to an ambush. Its counterpart, Cool, covers the times you were ready and waiting.',
    'Xenology':              'Knowledge of alien species and life: their biology, cultures, languages, customs, and history. Use it to recall how a species thinks, avoid a cultural blunder, or exploit a creature\'s weakness.',
    'Warfare':               'Military knowledge: strategy, tactics, doctrine, chains of command, fortifications, and the history of armed conflict. Use it to plan an operation, anticipate an enemy\'s moves, or understand how a fighting force is organized.',
  };

  const TALENT_DESCS = {
    'Black Market Contacts':   'Remove up to 2 setback dice per rank from checks to acquire illegal or restricted goods.',
    'Bypass Security':         'Remove 1 setback die per rank from checks to disable security devices or open locks.',
    'Confidence':              'Reduce the difficulty of fear checks by 1 per rank; may ignore fear checks entirely at rank 5.',
    'Convincing Demeanor':     'Remove 1 setback die per rank from Deception and Skulduggery checks.',
    'Durable':                 'Reduce the result of Critical Injury rolls by 10 per rank (minimum 1).',
    'Enduring':                'Permanently increase Soak Value by 1 per rank.',
    'Expert Tracker':          'Remove 1 setback die per rank from Survival checks when tracking; halve time required per rank.',
    'Eye for Detail':          'On a Triumph in Mechanics or Computers, gain 1 free maneuver without strain cost.',
    'Inventor':                'Gain 1 advantage per rank on crafting checks; reduce crafted item rarity by 1 per rank.',
    'Iron Body':               'Upgrade the ability of unarmed Brawl checks once per rank.',
    'Kill With Kindness':      'Remove 1 setback die per rank from Charm and Leadership checks.',
    'Kill with Kindness':      'Remove 1 setback die per rank from Charm and Leadership checks.',
    'Knowledge Specialization':'Choose a Knowledge skill; reduce its difficulty by 1 per rank (minimum 0).',
    'Physical Training':       'Add 1 rank per rank to Athletics and Resilience, even beyond normal limits.',
    'Researcher':              'Remove 1 setback die per rank from Knowledge checks; halve research time per rank.',
  };

  // ── Tooltip engine ────────────────────────────────────────────────────────
  // Pop-outs are tap-to-open / tap-to-close, with no hover anywhere. showTooltip
  // records the anchor so re-tapping the same trigger toggles it shut; tapping
  // the pop-out itself or anywhere outside a trigger dismisses it (see the global
  // handler wired up by initTooltipDismiss in init()).
  let _tooltipEl = null;
  let _tipAnchor = null;

  function ensureTooltip() {
    if (_tooltipEl) return _tooltipEl;
    _tooltipEl = document.createElement('div');
    _tooltipEl.id = 'sw-tooltip';
    _tooltipEl.className = 'sw-tooltip';
    _tooltipEl.style.display = 'none';
    document.body.appendChild(_tooltipEl);
    return _tooltipEl;
  }

  function showTooltip(anchor, html) {
    const tt = ensureTooltip();
    _tipAnchor = anchor;
    tt.innerHTML = html;
    tt.style.display = 'block';
    tt.style.opacity = '0';
    // Position after paint so we know tt dimensions
    requestAnimationFrame(() => {
      const ar = anchor.getBoundingClientRect();
      const tw = tt.offsetWidth, th = tt.offsetHeight;
      const vw = window.innerWidth, vh = window.innerHeight;
      let top  = ar.bottom + window.scrollY + 6;
      let left = ar.left   + window.scrollX;
      if (left + tw > vw - 10) left = vw - tw - 10;
      _tipAbove = top + th > vh + window.scrollY - 10;
      if (_tipAbove) top = ar.top + window.scrollY - th - 6;
      tt.style.top  = top  + 'px';
      tt.style.left = left + 'px';
      tt.style.opacity = '1';
    });
  }
  // A chip opened or shut inside the pop-out changes its size. It stays on the
  // side of its anchor it opened on, and moves only as far as it must to keep
  // its foot on the screen.
  let _tipAbove = false;
  function refitTooltip() {
    const tt = _tooltipEl;
    if (!tt || tt.style.display === 'none' || !_tipAnchor) return;
    const ar = _tipAnchor.getBoundingClientRect(), th = tt.offsetHeight, sy = window.scrollY;
    const left = Math.min(ar.left + window.scrollX, window.innerWidth - tt.offsetWidth - 10);
    const top = _tipAbove ? ar.top + sy - th - 6 : Math.min(ar.bottom + sy + 6, sy + window.innerHeight - th - 10);
    tt.style.top  = Math.max(top, sy + 10) + 'px';
    tt.style.left = Math.max(left, 10) + 'px';
  }

  // The bubble a mouse gets over a shut Source or Errata chip.
  let _chipTipEl = null;
  function showChipTip(chip) {
    const page = chip.querySelector('.talent-book-page');
    if (!page) return;
    if (!_chipTipEl) {
      _chipTipEl = document.createElement('div');
      _chipTipEl.setAttribute('aria-hidden', 'true');   // the chip's own label already says it
      document.body.appendChild(_chipTipEl);
    }
    const el = _chipTipEl;
    el.className = 'sw-tooltip chip-tip' + (chip.classList.contains('src-chip') ? ' chip-tip-list' : '');
    el.innerHTML = page.innerHTML;
    el.style.display = 'block';
    const r = chip.getBoundingClientRect();
    const below = r.bottom + 6 + el.offsetHeight <= window.innerHeight - 8;
    el.style.top = (below ? r.bottom + 6 : r.top - 6 - el.offsetHeight) + 'px';
    el.style.left = Math.max(8, Math.min(r.left, window.innerWidth - el.offsetWidth - 8)) + 'px';
  }
  function hideChipTip() { if (_chipTipEl) _chipTipEl.style.display = 'none'; }

  function hideTooltip() {
    if (_tooltipEl) _tooltipEl.style.display = 'none';
    _tipAnchor = null;
  }

  // Dismiss the open pop-out on any tap that is not on a tip trigger or a talent
  // node (those manage their own pop-out). Bound once. Because triggers
  // stopPropagation their own taps, opening a pop-out never reaches this handler,
  // so the pop-out stays open while you move between triggers.
  function initTooltipDismiss() {
    document.addEventListener('click', e => {
      if (!_tooltipEl || _tooltipEl.style.display === 'none') return;
      if (e.target.closest('[data-tip-type]') || e.target.closest('.tt-node')) return;
      hideTooltip();
    });
  }

  function tooltipContent(type, name, spKey) {
    if (type === 'skill') {
      const sk = SW.skills.find(s => s.name.toLowerCase() === name.toLowerCase()) ||
                 Engine.getSkill(Engine.nameToKey(name));   // "Knowledge (Lore)", "Piloting (Space)"
      const char = sk ? sk.characteristic : '';
      const skType = sk ? sk.type : '';
      const desc  = SKILL_DESCS[sk ? sk.name : name] || SKILL_DESCS[name] || '';
      return `<div class="tt-title">${name}</div>
              <div class="tt-meta">${char} &bull; ${skType} Skill</div>
              ${desc ? `<div class="tt-body">${desc}</div>` : ''}`;
    }
    if (type === 'talent') {
      const tal = SW.talents.find(t => t.name.toLowerCase() === name.toLowerCase());
      const meta = tal ? `${tal.activation} &bull; ${tal.ranked ? 'Ranked' : 'Not Ranked'}` : '';
      const desc = tal ? tal.description || '' : ((SW.adversaryTalents || {})[name] || '');
      const isPageRef = desc.toLowerCase().startsWith('please see page');
      // On a tree, spKey is its specialization; elsewhere the character's own
      // trees that hold the talent say which supplement to name.
      const specs = spKey ? [spKey] : Engine.talentSpecs(state, tal ? tal.name : name);
      const tipId = 'tip:' + name;
      Sheet.shutChips(tipId);
      const chips = Sheet.talentChips(tipId, tal, state.game, specs);
      return `<div class="tt-title">${name}</div>
              ${meta ? `<div class="tt-meta">${meta}</div>` : ''}
              ${desc && !isPageRef ? `<div class="tt-body">${tal ? sym(desc) : desc}</div>` : ''}
              ${desc && isPageRef ? `<div class="tt-body tt-ref">${desc}</div>` : ''}
              ${chips ? `<div class="talent-foot">${chips}</div>` : ''}`;
    }
    if (type === 'ability') {
      const sp = SW.species.find(s => s.key === spKey);
      if (!sp) return `<div class="tt-title">${name}</div>`;
      const all = sp.special_abilities.concat(...(sp.subspecies || []).map(x => x.special_abilities));
      const full = all.find(a => {
        const colon = a.indexOf(':');
        return colon > 0 && a.slice(0, colon).trim().toLowerCase() === name.toLowerCase();
      });
      const body = full ? full.slice(full.indexOf(':') + 1).trim() : '';
      return `<div class="tt-title">${name}</div>
              ${body ? `<div class="tt-body">${sym(body)}</div>` : ''}`;
    }
    if (type === 'quality') {
      // data-tip-name carries the quality key (e.g. "ACCURATE"); fall back to a
      // name match so a display name still resolves.
      const q = (SW.weaponQualities || {})[name] ||
        Object.values(SW.weaponQualities || {}).find(x => x.name.toLowerCase() === name.toLowerCase());
      if (!q) return `<div class="tt-title">${esc(name)}</div>`;
      const glyph = (typeof Reference !== 'undefined' && Reference.symbols)
        ? Reference.symbols(q.desc || '') : glyphify(q.desc || '');
      return `<div class="tt-title">${q.name}</div>
              <div class="tt-meta">Weapon Quality &bull; ${q.ranked ? 'Ranked' : 'Not Ranked'}</div>
              ${glyph ? `<div class="tt-body">${glyph}</div>` : ''}`;
    }
    if (type === 'item') {
      // data-tip-name carries "category:key". Resolved by key rather than by
      // name because names are not unique across the catalogue, and because a
      // customised weapon or suit is an instance whose key only the owner has.
      const at = name.indexOf(':');
      const cat = at > 0 ? name.slice(0, at) : '';
      const key = at > 0 ? name.slice(at + 1) : name;
      const it = cat ? Engine.getItem(cat, key) : null;
      if (!it) return `<div class="tt-title">${esc(key)}</div>`;
      const CAT = { weapon: 'Weapon', armor: 'Armor', gear: 'Gear' };
      const meta = [CAT[cat], it.type].filter(Boolean).map(esc).join(' &bull; ');
      const body = itemDescHtml(it);
      // A page pointer is styled like a talent's, so it reads as "go and look"
      // rather than as the item's own words.
      const bodyHtml = !body
        ? '<div class="tt-body tt-ref">No description or source recorded for this item.</div>'
        : `<div class="tt-body${it.description ? '' : ' tt-ref'}">${body}</div>`;
      return `<div class="tt-title">${esc(it.name)}${it.restricted ? ' <span class="r-badge">R</span>' : ''}</div>
              ${meta ? `<div class="tt-meta">${meta}</div>` : ''}
              ${bodyHtml}`;
    }
    if (type === 'stat') {
      const s = STAT_DESCS[name];
      if (!s) return `<div class="tt-title">${esc(name)}</div>`;
      const pp = /[,-]/.test(s.page) ? 'pp.' : 'p.';   // "p.16" but "pp.31, 94"
      return `<div class="tt-title">${esc(s.title)}</div>
              <div class="tt-meta">${esc(s.kind)} &bull; EotE Core ${pp}${esc(s.page)}</div>
              <div class="tt-body">${esc(s.body)}</div>`;
    }
    return `<div class="tt-title">${name}</div>`;
  }

  // Tap a tip element (skill tag, talent cell, tip-link, etc.) to toggle its
  // pop-out. No hover. Capture phase + stopPropagation so the tap opens the
  // description without also triggering the surrounding card/row selection;
  // re-tapping the same trigger closes it. Used for every tip container,
  // including ones whose elements are themselves selection targets.
  function initTipListeners(container) {
    container.addEventListener('click', e => {
      const link = e.target.closest('[data-tip-type]');
      if (!link) return;
      e.stopPropagation();
      const tt = ensureTooltip();
      if (tt.style.display !== 'none' && _tipAnchor === link) { hideTooltip(); return; }
      showTooltip(link, tooltipContent(link.dataset.tipType, link.dataset.tipName, link.dataset.tipSp));
    }, true);
  }

  function tipLink(type, name, spKey, label) {
    const sp = spKey ? ` data-tip-sp="${spKey}"` : '';
    return `<span class="tip-link" data-tip-type="${type}" data-tip-name="${name}"${sp}>${label || name}</span>`;
  }

  function getArchetype(sp) {
    const vals = Engine.CHAR_STATS.map(st => sp[st] || 0);
    const max = Math.max(...vals), min = Math.min(...vals);
    if (max - min <= 1) return 'balanced';
    for (let i = 0; i < Engine.CHAR_STATS.length; i++) {
      if (vals[i] === max) return Engine.CHAR_STATS[i];
    }
    return 'balanced';
  }

  function sourceBookName(raw) {
    const s = raw.replace(/\s*\(Page[^)]*\)/g, '').trim();
    const core = s.match(/Star Wars (.+?) Roleplaying Game: Core Rulebook/);
    if (core) return core[1] + ' Core Rulebook';
    const colon = s.indexOf(':');
    return colon > 0 ? s.slice(0, colon).trim() : s;
  }

  function getAllBooks() {
    const seen = new Set();
    const books = [];
    for (const sp of SW.species) {
      for (const src of (sp.sources || [])) {
        const name = sourceBookName(src);
        if (!seen.has(name)) { seen.add(name); books.push(name); }
      }
    }
    return books.sort();
  }

  // ── Steps ──────────────────────────────────────────────────────────────────
  const STEPS = [
    { id: 'details', label: 'Identity',        tab: 'Identity', valid: () => (state.name || '').trim().length > 0 },
    { id: 'game',    label: 'Game',            tab: 'Game',     valid: () => !!state.game },
    { id: 'species', label: 'Species',         tab: 'Species',  valid: () => !!state.speciesKey && Engine.subspeciesChosen(state) },
    { id: 'career',  label: 'Career',          tab: 'Career',   valid: () => !!state.careerKey },
    { id: 'spec',    label: 'Specialization',  tab: 'Spec.',    valid: () => !!state.specKey },
    { id: 'skills',  label: 'Skills',          tab: 'Skills',
                     valid: () => {
                       const spec = Engine.getSpec(state.specKey);
                       return (state.freeCareerSkillPicks || []).length === Engine.careerPickCount(state)
                           && (state.specBonusSkillPicks || []).length === Engine.specPickCount(state, spec)
                           && Engine.speciesPicksComplete(state);
                     } },
    { id: 'oms',     label: () => ({ obligation: 'Obligation', duty: 'Duty', morality: 'Morality' })[Engine.activeMechanic(state)],
                     tab:   () => ({ obligation: 'Oblig.',     duty: 'Duty', morality: 'Morality' })[Engine.activeMechanic(state)],
                     valid: () => true },
    { id: 'chars',   label: 'Characteristics', tab: 'Attrs',    valid: () => true },
    { id: 'talents', label: 'Talents',         tab: 'Talents',  valid: () => true },
    { id: 'equip',   label: 'Equipment',       tab: 'Gear',     valid: () => true, mode: 'creation' },
    { id: 'vehicle', label: 'Hangar',          tab: 'Hangar',   valid: () => true, mode: 'creation' },
    { id: 'sheet',   label: 'HUD',             tab: 'HUD',      valid: () => true },
    { id: 'reference', label: 'Holocron',      tab: 'Holocron', valid: () => true },
    // Play-only tabs. APPEND new steps here, never insert above: state.step is
    // persisted as a raw index (autosave, roster, exports), so inserting
    // mid-array would silently re-point every existing save. Their on-screen
    // order comes from PLAY_TAB_IDS, not from their position in this array.
    { id: 'market',     label: 'Market',       tab: 'Market',   valid: () => true, mode: 'play' },
    { id: 'play-gear',  label: 'My Gear',      tab: 'Gear',     valid: () => true, mode: 'play' },
    { id: 'play-fleet', label: 'Hangar',       tab: 'Hangar',   valid: () => true, mode: 'play' },
    { id: 'companions', label: 'Companions',   tab: 'Companions', valid: () => true, mode: 'play' },
    { id: 'crafting',   label: 'Crafting',     tab: 'Crafting', valid: () => true, mode: 'play' },
    { id: 'force',      label: 'Force Powers', tab: 'Force',    valid: () => true },
    { id: 'social',     label: 'Profile',      tab: 'Profile',  valid: () => true, mode: 'play' },
    // APPEND: Game Master mode's own tabs (see GM_TAB_IDS).
    { id: 'gm-table',       label: 'Table',       tab: 'Table',       valid: () => true, mode: 'gm' },
    { id: 'gm-encounter',   label: 'Encounter',   tab: 'Encounter',   valid: () => true, mode: 'gm' },
    { id: 'gm-adversaries', label: 'Adversaries', tab: 'Adversaries', valid: () => true, mode: 'gm' },
    { id: 'gm-campaign',    label: 'Campaign',    tab: 'Campaign',    valid: () => true, mode: 'gm' },
    { id: 'gm-jobs',        label: 'Jobs',        tab: 'Jobs',        valid: () => true, mode: 'gm' },
    // APPEND: Creation's last build step (see BUILD_IDS).
    { id: 'review',         label: 'Review',      tab: 'Review',      valid: () => true, mode: 'creation' },
    // APPEND: the Galaxy Map page, a Play tab.
    { id: 'map',            label: 'Galaxy Map',  tab: 'Galaxy Map',  valid: () => true, mode: 'play' },
    // APPEND: the Job Board, its own Play tab (it was a card on the Profile).
    { id: 'jobs',           label: 'Job Board',   tab: 'Job Board',   valid: () => true, mode: 'play' },
    // APPEND: Game Master mode's later tabs. (gm-encounter and gm-adversaries
    // above are no longer on the strip: see GM_TAB_MOVED.)
    { id: 'gm-dossiers',    label: 'Dossiers',    tab: 'Dossiers',    valid: () => true, mode: 'gm' },
    { id: 'gm-logistics',   label: 'Rewards',     tab: 'Rewards',     valid: () => true, mode: 'gm' },
    { id: 'gm-holonet',     label: 'HoloNet',     tab: 'HoloNet',     valid: () => true, mode: 'gm' },
    // APPEND: the GM's prep, gathered on one tab (gm-jobs is no longer on
    // the strip: see GM_TAB_MOVED).
    { id: 'gm-adventure',   label: 'Adventure',   tab: 'Adventure',   valid: () => true, mode: 'gm' },
    // APPEND: the character's campaign and party, a page of Play's Crew tab
    // (it was a pop-up behind its own button).
    { id: 'campaign',       label: 'Campaigns',   tab: 'Campaigns',   valid: () => true, mode: 'play' },
    // APPEND: the Galaxy Map in Game Master mode, with the GM's points and pings.
    { id: 'gm-map',         label: 'Galaxy Map',  tab: 'Galaxy Map',  valid: () => true, mode: 'gm' },
  ];
  // Creation's steps, as STEPS indices in on-screen order. The order is a
  // list of ids, not the array order above (which is frozen: see APPEND), and
  // follows the rulebooks: the game line and species first, then career and
  // specialization, the campaign mechanic, experience, gear, and last the
  // character's name and story, before a review. The build steps are what
  // Back/Next walk and the rail numbers; the HUD and Holocron after them are
  // places to look rather than things to finish.
  const BUILD_IDS = ['game', 'species', 'career', 'spec', 'skills', 'oms', 'chars', 'talents',
                     'force', 'equip', 'vehicle', 'details', 'review'];
  const LOOKUP_IDS = ['sheet', 'reference', 'force'];
  const stepIx = id => STEPS.findIndex(s => s.id === id);
  // Force Powers is a build step for a character who can buy them (anyone in
  // Force and Destiny, or with a Force rating); for the rest it is a lookup.
  function forceCapable() {
    if (state.game === 'fad') return true;
    const d = state.speciesKey ? Engine.derive(state) : null;
    return !!(d && d.force_rating > 0);
  }
  function buildOrder() {
    const force = forceCapable();
    return BUILD_IDS.filter(id => id !== 'force' || force).map(stepIx).filter(i => i >= 0);
  }
  function creationOrder() {
    const build = buildOrder();
    return build.concat(LOOKUP_IDS.map(stepIx).filter(i => i >= 0 && !build.includes(i)));
  }

  // ── DOM helpers ────────────────────────────────────────────────────────────
  const $ = sel => document.querySelector(sel);

  function skillName(key) { const s = Engine.getSkill(key); return s ? s.name : key; }
  // Record which skill a specialization's "choose any one" slot became. The old
  // pick stops being a career skill, so a free rank taken in it is released.
  function setSpecSkillChoice(specKey, skillKey) {
    if (!state.specSkillChoices) state.specSkillChoices = {};
    const old = state.specSkillChoices[specKey];
    if (old === (skillKey || undefined)) return;
    if (old && specKey === state.specKey) {
      state.specBonusSkillPicks = (state.specBonusSkillPicks || []).filter(k => k !== old);
    }
    if (skillKey) state.specSkillChoices[specKey] = skillKey;
    else delete state.specSkillChoices[specKey];
    trimSkillPurchases();
    saveState();
    render();
  }
  function skillChar(key) { const s = Engine.getSkill(key); return s ? s.characteristic.slice(0,3).toUpperCase() : ''; }

  // Strip scraped wiki markup / leading "and " from a skill display name
  function cleanSkillName(name) {
    return String(name || '')
      .replace(/\[\[[^\]|]*\|/g, '')
      .replace(/[\[\]]/g, '')
      .replace(/^\s*and\s+/i, '')
      .trim();
  }

  // ── Main render ────────────────────────────────────────────────────────────
  // -- Readout motion ------------------------------------------------------
  // When a tab opens, its panels switch on like a display: each block on
  // screen fades up with a brief flicker, one after another; a scanline
  // sweeps down once; and the big plain numbers count up to their values.
  // It runs once per arrival (render() calls it only when the step changes),
  // touches only what is on screen, and is skipped for reduced-motion users.
  let _readoutStep = null;
  // Going to plaid: the hyperspace streak counts its jumps, and one jump in
  // every 10 to 15 (a fresh number is drawn each time) plays the plaid tunnel
  // instead. The countdown is kept between visits so the odds hold for short
  // sessions too.
  const PLAID_KEY = 'sw_fx_plaid_in';
  function plaidDue() {
    const draw = () => 10 + Math.floor(Math.random() * 6);
    let left = parseInt(localStorage.getItem(PLAID_KEY), 10);
    if (!(left >= 1 && left <= 15)) left = draw();
    left -= 1;
    localStorage.setItem(PLAID_KEY, String(left <= 0 ? draw() : left));
    return left <= 0;
  }
  // The plaid tunnel, drawn on a canvas a frame at a time. (It began as four
  // CSS 3D walls, but phone browsers draw walls that reach past the viewer
  // only in pieces: a strip of ceiling and floor and little else.)
  // The tunnel is square, as wide as the screen's longer side, so every
  // screen shows the same tunnel cropped to its own shape. Its walls carry a
  // plaid of orange, red, gold and blue bands: bands running into the
  // distance, and bands across that rush toward the viewer. All sizes are in
  // tunnel units: the mouth is 100 across and sits 42 in front of the eye.
  const PLAID_MS = 1600;
  const PLAID_BANDS = [   // [from, to, colour] within each 17-unit repeat
    [4, 4.8, 'rgba(255,150,20,0.95)'], [6.2, 6.6, 'rgba(232,40,30,0.9)'],
    [10.4, 10.8, 'rgba(255,190,60,0.9)'], [12.2, 12.8, 'rgba(70,115,255,0.9)'],
  ];
  // CSS's cubic-bezier(.4, 0, .85, .45): a slow pull-away that keeps speeding up.
  function plaidEase(x) {
    const bez = (t, a, b) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
    let lo = 0, hi = 1;
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (bez(mid, 0.4, 0.85) < x) lo = mid; else hi = mid; }
    return bez((lo + hi) / 2, 0, 0.45);
  }
  function drawPlaid(jump) {
    const canvas = jump.querySelector('.plaid-canvas');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;
    const HALF = 50, EYE = 42, LEN = 340, RUSH = 170, REP = 17, NEAR = 3;
    const start = performance.now();
    let w = 0, h = 0, dpr = 1;
    const frame = now => {
      if (!jump.isConnected) return;
      const t = Math.min(1, (now - start) / PLAID_MS);
      const r = jump.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      if (Math.round(r.width * dpr) !== w || Math.round(r.height * dpr) !== h) {
        w = canvas.width = Math.round(r.width * dpr);
        h = canvas.height = Math.round(r.height * dpr);
      }
      const unit = Math.max(w, h) / 100, cx = w / 2, cy = h / 2;
      const shift = RUSH * plaidEase(t);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      // One band on one wall: across it from a to b, into it from depth d1 to
      // d2 (distance from the eye). Walls: 0 floor, 1 ceiling, 2 left, 3 right.
      const quad = (wall, a, b, d1, d2) => {
        d1 = Math.max(d1, NEAR);
        if (d2 <= d1) return;
        const pt = (u, d) => {
          const k = unit * EYE / d;
          const x = wall === 2 ? -HALF : wall === 3 ? HALF : u;
          const y = wall === 0 ? HALF : wall === 1 ? -HALF : u;
          return [cx + x * k, cy + y * k];
        };
        const p = [pt(a, d1), pt(b, d1), pt(b, d2), pt(a, d2)];
        ctx.beginPath();
        ctx.moveTo(p[0][0], p[0][1]);
        for (let i = 1; i < 4; i++) ctx.lineTo(p[i][0], p[i][1]);
        ctx.closePath();
        ctx.fill();
      };
      const front = EYE - shift, back = EYE + LEN - shift;
      // Bands running into the distance.
      for (const [a, b, colour] of PLAID_BANDS) {
        ctx.fillStyle = colour;
        for (let base = -HALF; base < HALF; base += REP) {
          const u1 = base + a, u2 = Math.min(HALF, base + b);
          if (u1 >= HALF) continue;
          for (let wall = 0; wall < 4; wall++) quad(wall, u1, u2, front, back);
        }
      }
      // Bands across the tunnel, rushing toward the eye and fading with distance.
      for (let s = 0; s < LEN; s += REP) {
        for (const [a, b, colour] of PLAID_BANDS) {
          const d1 = front + s + a, d2 = front + s + b;
          if (d2 <= NEAR) continue;
          ctx.globalAlpha = Math.max(0.12, Math.min(1, 1.25 - d1 / 260));
          ctx.fillStyle = colour;
          for (let wall = 0; wall < 4; wall++) quad(wall, -HALF, HALF, d1, d2);
        }
      }
      ctx.globalAlpha = 1;
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  const READOUT_SEL = '.step-header, .sheet-panel, .sig-panel, .sk-train, .pg-section, .craft-list, .equip-cart, ' +
    '.equip-detail, .derived-panel, .att-panel, .veh-fleet, .veh-stats, .ded-choices, .spick-sec, .ledger, ' +
    '.talent-card, .wpn-card, .sveh-card, .fp-card, .pf-card, .comp-card, .eq-row, .veh-row, .contact-card, ' +
    '.craft-project, .ref-item, .sig-base, .tt-node, .veh-fleet-card, .game-card, .species-card, .career-card, ' +
    '.spec-card, .oms-tile, .morality-pair-card, .char-box, .derived-box';
  function playReadout() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = $('#step-content');
    if (!root) return;
    if (transitionMode() === 'wipe') {
      for (const old of document.querySelectorAll('.hyper-streak')) old.remove();
      if (fxOn('hyper') && plaidDue()) {
        Sound.play('plaid');
        const jump = document.createElement('div');
        jump.className = 'hyper-streak plaid';
        jump.innerHTML = '<canvas class="plaid-canvas" aria-hidden="true"></canvas><i class="plaid-flare"></i>';
        requestAnimationFrame(() => drawPlaid(jump));
        jump.addEventListener('animationend', e => { if (e.target === jump) jump.remove(); });
        document.body.appendChild(jump);
      }
      return;
    }
    // 1. Blocks power on in order. Only the outermost block animates (a panel,
    //    not also the cards inside it), and only blocks in view, capped so a
    //    long list does not queue up a second of delays.
    const vh = window.innerHeight;
    let i = 0, below = 0;
    // The Opening Crawl skin brings the whole page up from the distance
    // instead of powering its blocks on one by one.
    const tilt = document.documentElement.dataset.skin === 'crawl';
    if (tilt) {
      root.classList.remove('crawl-arrive');
      void root.offsetWidth;
      root.classList.add('crawl-arrive');
      const landed = e => {
        if (e.target !== root) return;
        root.removeEventListener('animationend', landed);
        root.classList.remove('crawl-arrive');
      };
      root.addEventListener('animationend', landed);
    }
    for (const el of tilt ? [] : root.querySelectorAll(READOUT_SEL)) {
      if (i >= 28 || below >= 12) break;
      if (el.parentElement.closest(READOUT_SEL)) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || r.bottom < 0) continue;
      if (r.top > vh) { below++; continue; }
      el.style.setProperty('--ro-i', i++);
      el.classList.add('ro-in');
      const done = e => {
        if (e.target !== el) return;   // a child's own animation ending
        el.removeEventListener('animationend', done);
        el.classList.remove('ro-in');
        el.style.removeProperty('--ro-i');
      };
      el.addEventListener('animationend', done);
    }
    // 2. One scanline sweep down the page.
    for (const old of document.querySelectorAll('.readout-scan')) old.remove();
    if (!tilt) {
      const scan = document.createElement('div');
      scan.className = 'readout-scan';
      scan.addEventListener('animationend', () => scan.remove());
      document.body.appendChild(scan);
    }
    //    ...and a hyperspace jump: star streaks rush outward from the middle
    //    of the screen for half a second (see .hyper-streak in style.css).
    //    It has its own switch in Settings > Effects.
    for (const old of document.querySelectorAll('.hyper-streak')) old.remove();
    if (fxOn('hyper')) {
      const jump = document.createElement('div');
      if (plaidDue()) {
        // The rare overshoot: a plaid tunnel instead of star streaks.
        Sound.play('plaid');
        jump.className = 'hyper-streak plaid';
        jump.innerHTML = '<canvas class="plaid-canvas" aria-hidden="true"></canvas><i class="plaid-flare"></i>';
        requestAnimationFrame(() => drawPlaid(jump));
      } else {
        Sound.play('jump');
        jump.className = 'hyper-streak';
      }
      // The plaid's walls and flare end their own animations too; only the
      // streak's own ending removes it.
      jump.addEventListener('animationend', e => { if (e.target === jump) jump.remove(); });
      document.body.appendChild(jump);
    } else {
      Sound.play('tab');
    }
    // 3. Plain whole numbers in the big readouts count up from zero.
    const nodes = [];
    for (const el of root.querySelectorAll('.strip-cell-char, .derived-cell-val, .char-box-value, .derived-box-value, .sveh-arc-val')) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        const m = n.nodeValue.match(/^(\s*)(\d{1,3})(\s*)$/);
        if (m && +m[2] > 0) nodes.push([n, m[1], +m[2], m[3]]);
      }
    }
    if (nodes.length) {
      const t0 = performance.now(), dur = 480;
      const tick = now => {
        const k = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 3);
        for (const [n, pre, val, post] of nodes) n.nodeValue = pre + Math.round(val * eased) + post;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  let _diceTrayStep = null;   // the step body.dc-anywhere was last checked against
  // Red alerts: in Play mode, wounds past the threshold frame the whole
  // screen in pulsing red, strain past it in amber (see "Red alerts" in
  // style.css; the HUD shows what it means).
  function syncAlerts(inPlay) {
    const d = inPlay ? Engine.derive(state) : null;
    const wounds = !!d && (state.woundCur || 0) > d.wound_threshold;
    const strain = !!d && (state.strainCur || 0) > d.strain_threshold;
    document.body.classList.toggle('alert-wounds', wounds);
    document.body.classList.toggle('alert-strain', strain && !wounds);
    let frame = document.getElementById('alert-frame');
    if ((wounds || strain) && !frame) {
      frame = document.createElement('div');
      frame.id = 'alert-frame';
      frame.setAttribute('aria-hidden', 'true');
      document.body.appendChild(frame);
    } else if (!wounds && !strain && frame) frame.remove();
  }

  // ── Critical Injuries ─────────────────────────────────────────────────
  let _critNew = null;
  function critAct(btn) {
    if (!Array.isArray(state.crits)) state.crits = [];
    const act = btn.dataset.crit;
    const addRoll = (roll, d100) => {
      const row = Sheet.critLookup(roll);
      const rec = { id: genId(), roll };
      if (d100) rec.d100 = d100;
      if (row && row.stat) rec.d10 = 1 + Math.floor(Math.random() * 10);
      state.crits.push(rec);
      state.critMod = 0;
      _critNew = rec.id;
      if (!Sheet.cardToggle('crit').open) Sheet.toggleCard('crit');
      Sound.play(row && row.sev >= 4 ? 'alarm' : row && row.sev >= 3 ? 'despair' : 'hit');
      setTimeout(() => droidSay('crit', 0.5), 900);
    };
    if (act === 'roll') {
      const d100 = 1 + Math.floor(Math.random() * 100);
      addRoll(d100 + state.crits.length * 10 + (state.critMod || 0), d100);
    } else if (act === 'add') {
      const box = $('#step-content [data-crit-input]');
      const n = Math.round(Number(box && box.value));
      if (!(n >= 1 && n <= 300)) { askNotice('Enter the rolled result, a number from 1 to 300.'); return; }
      addRoll(n);
    } else if (act === 'mod') {
      state.critMod = Math.max(0, Math.min(100, (state.critMod || 0) + (+btn.dataset.d || 0)));
      Sound.play('toggle');
    } else if (act === 'heal') {
      const id = btn.dataset.id;
      const rec = state.crits.find(c => c.id === id);
      const row = rec && Sheet.critLookup(rec.roll);
      if (!rec) return;
      askConfirm(`Mark ${row ? row.name : 'this injury'} as healed?`, () => {
        state.crits = state.crits.filter(c => c.id !== id);
        Sound.play('heal');
        saveState(); renderSheet();
      });
      return;
    } else return;
    saveState();
    // The alert's roll button lives on the HUD too; either way, show the
    // new injury where it landed.
    if (STEPS[state.step] && STEPS[state.step].id === 'sheet') renderSheet(); else render();
    if (_critNew) {
      const el = document.querySelector(`#step-content [data-crit-id="${_critNew}"]`);
      _critNew = null;
      if (el) {
        el.classList.add('new');
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }

  // ── ID card ───────────────────────────────────────────────────────────
  // The character as an in-universe document, drawn on a canvas and offered
  // as a picture to save or share: an Imperial identity chit (Edge of the
  // Empire), an Alliance personnel file (Age of Rebellion) or a Jedi archive
  // record (Force and Destiny), each marked with the Republic emblem.
  const ID_EMBLEM = 'M 7,13 C 3.6915323,13 1,10.30847 1,7 1,3.69153 3.6915323,1 7,1 c 3.308468,0 6,2.69153 6,6 0,3.30847 -2.691532,6 -6,6 z M 7,1.39992 C 3.9121774,1.39992 1.3999193,3.91218 1.3999193,7 c 0,3.08782 2.5122581,5.60008 5.6000807,5.60008 3.087823,0 5.600081,-2.51226 5.600081,-5.60008 C 12.600081,3.91218 10.087823,1.39992 7,1.39992 Z m 0.6682258,0.52766 0,0.59565 a 4.498379,4.498379 0 0 1 2.0218548,0.83564 l 0.4207264,-0.42 C 9.4152419,2.40516 8.5793548,2.04637 7.6682258,1.92758 Z M 6.328629,1.92958 C 5.4179839,2.0491 4.5828226,2.40862 3.8879839,2.94208 l 0.4180645,0.42 0.00194,0 C 4.8903271,2.93047 5.5793593,2.63483 6.3286335,2.52329 l 0,-0.59371 z M 6.625,3.14337 l 0,2.00492 C 6.3820968,5.19739 6.1551613,5.292 5.9555645,5.42458 L 4.5373387,4.00708 4.0067742,4.53765 5.4262097,5.95708 C 5.293871,6.1562 5.1975806,6.38265 5.1487097,6.62531 l -2.0056452,0 0,0.75 2.0056452,0 c 0.048871,0.24242 0.1454032,0.46718 0.2775,0.66629 L 4.0067742,9.46152 4.5373387,9.99208 5.9555645,8.57386 A 1.8840242,1.8840242 0 0 0 6.625,8.85105 l 0,2.00564 0.75,0 0,-2.00564 C 7.6181452,8.80195 7.843629,8.70444 8.0432258,8.57161 L 9.4626613,9.99153 9.9932258,9.46097 8.5737903,8.04105 C 8.7058871,7.84194 8.8029032,7.61718 8.8520161,7.37476 l 2.0049199,0 0,-0.75 -2.0049199,0 C 8.8031451,6.38234 8.706129,6.15589 8.5737903,5.95653 L 9.9932258,4.5371 9.4626613,4.00653 8.0432258,5.42597 C 7.843629,5.29315 7.6181452,5.19685 7.375,5.14774 l 0,-2.00468 -0.75,0 z m 4.433226,0.74323 -0.42,0.42 a 4.5081532,4.5081532 0 0 1 0.83879,2.02427 l 0.595645,0 C 11.952903,5.41902 11.592903,4.58192 11.058226,3.8866 Z M 2.9400806,3.8896 C 2.406371,4.58443 2.0470968,5.42008 1.9275806,6.33097 l 0.596371,0 C 2.6352419,5.58193 2.9294355,4.89266 3.3608065,4.31032 L 2.9400806,3.8896 Z m -1.0124999,3.78 C 2.0466129,8.58024 2.4054032,9.41589 2.938871,10.11072 L 3.358871,9.69 C 2.9279839,9.1075 2.635,8.41798 2.5239516,7.66919 l -0.596371,0 z m 9.5491933,0 c -0.111532,0.74975 -0.406451,1.43951 -0.83879,2.02258 l 0.42,0.42 C 11.592177,9.41685 11.952661,8.58097 12.072419,7.6696 l -0.595645,0 z m -7.1704837,2.96879 -0.42,0.42 c 0.6950807,0.53443 1.5314516,0.89467 2.4425807,1.01443 l 0,-0.59613 C 5.5791129,11.36468 4.888629,11.07048 4.3062903,10.63839 Z m 5.3837903,0.001 C 9.1072581,11.071 8.4179839,11.36713 7.6682258,11.47818 l 0,0.59443 c 0.911371,-0.11903 1.7470161,-0.47879 2.4425812,-1.0125 l -0.4187909,-0.42072 -0.00194,0 z';
  const ID_STYLES = {
    eote: { org: 'Galactic Empire', doc: 'Identity Chit', bg: ['#22252b', '#0c0d10'], accent: '#e2e5ea', band: '#c8202e', text: '#eef0f3', muted: '#8d939c',
            foot: 'Carry at all times. Tampering with this chit is an offence.' },
    aor:  { org: 'Alliance to Restore the Republic', doc: 'Personnel File', bg: ['#232a33', '#0f1318'], accent: '#ff8a2a', band: '#ff8a2a', text: '#f4f1ea', muted: '#9aa7b5',
            foot: 'Field operative. Destroy this file if capture is likely.' },
    fad:  { org: 'Jedi Archives', doc: 'Record of the Order', bg: ['#14203d', '#070b16'], accent: '#dcb764', band: '#dcb764', text: '#efe9dc', muted: '#8f9cc0',
            foot: 'Keep this record within the Order.' },
  };
  function idHash(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }
  async function drawIdCard() {
    const S = ID_STYLES[state.game] || ID_STYLES.eote;
    const W = 1200, H = 760;
    try { await Promise.all(['800 60px Oxanium', '600 24px Oxanium', '28px "Aurebesh AF"'].map(f => document.fonts.load(f))); } catch (e) {}
    const DISPLAY = 'Oxanium, "Segoe UI", Arial, sans-serif';
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const text = (str, x, y, font, color, align, spacing) => {
      g.font = font; g.fillStyle = color; g.textAlign = align || 'left';
      if ('letterSpacing' in g) g.letterSpacing = (spacing || 0) + 'px';
      g.fillText(str, x, y);
      if ('letterSpacing' in g) g.letterSpacing = '0px';
    };
    const fit = (str, max, weight, size) => { let s = size; g.font = `${weight} ${s}px ${DISPLAY}`; while (s > 18 && g.measureText(str).width > max) { s -= 2; g.font = `${weight} ${s}px ${DISPLAY}`; } return s; };
    // Card body.
    rr(0, 0, W, H, 38); g.save(); g.clip();
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, S.bg[0]); bg.addColorStop(1, S.bg[1]);
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,0.035)'; g.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
    for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
    // Header band.
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, W, 104);
    g.fillStyle = S.band; g.fillRect(0, 104, W, 6);
    text(S.org.toUpperCase(), 48, 46, `600 22px ${DISPLAY}`, S.muted, 'left', 4);
    text(S.doc.toUpperCase(), 48, 86, `800 34px ${DISPLAY}`, S.accent, 'left', 3);
    text(S.doc.toLowerCase(), W - 150, 86, '22px "Aurebesh AF"', S.muted, 'right', 2);
    // The Republic emblem (a 14-unit square, scaled to a 60px ring).
    g.save(); g.translate(W - 82, 55); g.scale(5, 5); g.translate(-7, -7);
    g.fillStyle = S.accent; g.globalAlpha = 0.85;
    if (typeof Path2D === 'function') g.fill(new Path2D(ID_EMBLEM));
    g.restore();
    // Portrait.
    const PX = 48, PY = 144, PW = 300, PH = 380;
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(PX, PY, PW, PH);
    let drew = false;
    if (state.portrait) {
      const img = new Image();
      await new Promise(res => { img.onload = res; img.onerror = res; img.src = state.portrait; });
      if (img.naturalWidth) {
        const sc = Math.max(PW / img.naturalWidth, PH / img.naturalHeight);
        const w = img.naturalWidth * sc, h = img.naturalHeight * sc;
        g.save(); g.beginPath(); g.rect(PX, PY, PW, PH); g.clip();
        if ('filter' in g) g.filter = 'grayscale(1) contrast(1.15)';
        g.drawImage(img, PX + (PW - w) / 2, PY + (PH - h) * 0.2, w, h);
        if ('filter' in g) g.filter = 'none';
        g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.35; g.fillStyle = S.accent; g.fillRect(PX, PY, PW, PH);
        g.restore();
        drew = true;
      }
    }
    if (!drew) {
      g.fillStyle = S.muted; g.globalAlpha = 0.5;
      g.beginPath(); g.arc(PX + PW / 2, PY + 150, 62, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(PX + PW / 2, PY + PH + 40, 130, 170, 0, Math.PI, 0); g.fill();
      g.globalAlpha = 1;
    }
    g.fillStyle = 'rgba(0,0,0,0.18)';
    for (let y = PY; y < PY + PH; y += 4) g.fillRect(PX, y, PW, 1);
    g.strokeStyle = S.accent; g.lineWidth = 3; g.globalAlpha = 0.8;
    [[PX, PY, 1, 1], [PX + PW, PY, -1, 1], [PX, PY + PH, 1, -1], [PX + PW, PY + PH, -1, -1]].forEach(([x, y, sx, sy]) => {
      g.beginPath(); g.moveTo(x, y + sy * 34); g.lineTo(x, y); g.lineTo(x + sx * 34, y); g.stroke();
    });
    g.globalAlpha = 1;
    // Name and particulars.
    const d = Engine.derive(state) || {};
    const chars = d.characteristics || state.characteristics || {};
    const species = (Engine.getSpecies(state.speciesKey) || {}).name || '';
    const career = (Engine.getCareer(state.careerKey) || {}).name || '';
    const specs = Engine.ownedSpecKeys(state).map(k => (Engine.getSpec(k) || {}).name).filter(Boolean).join(' / ');
    const name = ((state.name || '').trim() || 'Unknown').toUpperCase();
    const X = 392, RW = W - X - 48;
    const ns = fit(name, RW, 800, 60);
    text(name, X, 196, `800 ${ns}px ${DISPLAY}`, S.text, 'left', 2);
    text([species, career].filter(Boolean).join('  ·  ').toUpperCase(), X, 238, `600 24px ${DISPLAY}`, S.accent, 'left', 3);
    const ss = fit(specs, RW, 400, 22);
    text(specs, X, 274, `400 ${ss}px ${DISPLAY}`, S.muted, 'left', 1);
    // Characteristics.
    const stats = [['BR', 'brawn'], ['AG', 'agility'], ['INT', 'intellect'], ['CUN', 'cunning'], ['WIL', 'willpower'], ['PR', 'presence']];
    const bw = (RW - 5 * 12) / 6;
    stats.forEach(([ab, k], i) => {
      const x = X + i * (bw + 12), y = 304;
      g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x, y, bw, 100);
      g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 1.5; g.strokeRect(x + 0.5, y + 0.5, bw - 1, 99);
      text(ab, x + bw / 2, y + 30, `600 18px ${DISPLAY}`, S.muted, 'center', 2);
      text(String(chars[k] ?? '-'), x + bw / 2, y + 82, `800 48px ${DISPLAY}`, S.accent, 'center');
    });
    // Thresholds and the character's bond.
    const facts = [['Wound thr', d.wound_threshold], ['Strain thr', d.strain_threshold], ['Soak', d.soak], ['Defense', d.defense_melee != null ? `${d.defense_melee}/${d.defense_ranged}` : null]]
      .filter(([, v]) => v != null);
    facts.forEach(([lbl, v], i) => {
      const x = X + i * (RW / facts.length);
      text(lbl.toUpperCase(), x, 448, `600 16px ${DISPLAY}`, S.muted, 'left', 2);
      text(String(v), x, 480, `800 28px ${DISPLAY}`, S.text, 'left');
    });
    const mech = Engine.activeMechanic(state);
    let bond = '';
    if (mech === 'obligation' && state.obligation && state.obligation.type) bond = `Obligation: ${state.obligation.type} (${state.obligation.magnitude || 10})`;
    else if (mech === 'duty' && state.duty && state.duty.type) bond = `Duty: ${state.duty.type}`;
    else if (mech === 'morality' && state.morality && (state.morality.strength || state.morality.weakness)) bond = `Morality ${state.morality.score}: ${state.morality.strength || '?'} / ${state.morality.weakness || '?'}`;
    if (bond) text(bond.toUpperCase(), X, 520, `600 20px ${DISPLAY}`, S.accent, 'left', 2);
    // Footer: the record number, a code strip and the name in Aurebesh.
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(0, 570, W, H - 570);
    g.fillStyle = S.band; g.fillRect(0, 570, W, 3);
    const h1 = idHash(state.id || name), h2 = idHash(name + (state.speciesKey || ''));
    const hex = (h1.toString(16) + h2.toString(16)).toUpperCase().padStart(16, '0');
    const idNo = hex.slice(0, 4) + '-' + hex.slice(4, 8) + '-' + hex.slice(8, 12);
    text('RECORD NO.', 48, 614, `600 16px ${DISPLAY}`, S.muted, 'left', 3);
    text(idNo, 48, 652, `800 34px ${DISPLAY}`, S.text, 'left', 4);
    text(name.toLowerCase(), 48, 700, '28px "Aurebesh AF"', S.muted, 'left', 2);
    text(S.foot, 48, 735, `400 16px ${DISPLAY}`, S.muted, 'left', 1);
    // Code strip from the record number's bits.
    let bx = W - 470;
    const bits = (h1 ^ (h2 << 1)) >>> 0;
    for (let i = 0; i < 64 && bx < W - 48; i++) {
      const wide = ((bits >>> (i % 32)) & 1) ? 6 : 3;
      if (i % 2 === 0) { g.fillStyle = S.text; g.fillRect(bx, 600, wide, 110); }
      bx += wide + 3;
    }
    g.restore();
    // Rim.
    rr(1.5, 1.5, W - 3, H - 3, 37); g.strokeStyle = 'rgba(255,255,255,0.2)'; g.lineWidth = 3; g.stroke();
    return c;
  }
  async function makeIdCard() {
    if (document.querySelector('.idcard-overlay')) return;
    let canvas;
    try { canvas = await drawIdCard(); } catch (e) { askNotice('The ID card could not be made on this device.'); return; }
    const url = canvas.toDataURL('image/png');
    const fileName = (((state.name || '').trim() || 'character').replace(/[^\w]+/g, '_') || 'character') + '_ID.png';
    const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
    const file = blob ? new File([blob], fileName, { type: 'image/png' }) : null;
    const canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
    const ov = document.createElement('div');
    ov.className = 'idcard-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'ID card');
    ov.innerHTML = `
      <div class="idcard-box">
        <img class="idcard-img" src="${url}" alt="ID card for ${esc((state.name || '').trim() || 'the character')}">
        <div class="idcard-acts">
          ${canShare ? '<button class="btn btn-primary btn-sm" data-idc="share">Share</button>' : ''}
          <a class="btn ${canShare ? 'btn-secondary' : 'btn-primary'} btn-sm" href="${url}" download="${esc(fileName)}" data-idc="save">Save image</a>
          <button class="btn btn-secondary btn-sm" data-idc="close">Close</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    Sound.play('comm');
    const close = () => { ov.remove(); document.removeEventListener('keydown', onKey, true); };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
    document.addEventListener('keydown', onKey, true);
    ov.addEventListener('click', e => {
      if (e.target === ov || e.target.closest('[data-idc="close"]')) { close(); return; }
      if (e.target.closest('[data-idc="share"]')) {
        navigator.share({ files: [file], title: ((state.name || '').trim() || 'Character') + ' ID' }).catch(() => {});
      }
    });
    (ov.querySelector('[data-idc="share"]') || ov.querySelector('[data-idc="save"]')).focus();
  }

  // The Play-mode top bar carries the holo portrait, small, beside the name.
  function syncTopPortrait(inPlay) {
    const head = $('#site-header');
    if (!head) return;
    let box = head.querySelector('.site-portrait');
    const src = inPlay ? (state.portrait || '') : '';
    if (!src) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement('div');
      box.className = 'site-portrait';
      box.setAttribute('aria-hidden', 'true');
      box.innerHTML = '<div class="hp-projection"><img class="hp-img" alt=""><span class="hp-tint"></span><span class="hp-scan"></span></div>';
      head.insertBefore(box, head.firstChild);
    }
    const img = box.querySelector('img');
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
  }

  // Shrink a picked image to at most 420 pixels on its longer side and save
  // it as a JPEG, small enough (well under 200 KB) to live in the character.
  function shrinkPicture(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const scale = Math.min(1, 420 / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * scale));
        c.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        let q = 0.84, data = c.toDataURL('image/jpeg', q);
        while (data.length > 180000 && q > 0.4) { q -= 0.12; data = c.toDataURL('image/jpeg', q); }
        resolve(data);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
      img.src = url;
    });
  }

  function render() {
    // Set body classes before rendering the step: Sheet.render() reads
    // body.play-mode (via document.body.classList) to decide whether to show
    // the Play-mode-only panels (Social's Notes and Contacts), so it must already be current.
    document.body.classList.toggle('on-sheet', STEPS[state.step].id === 'sheet');
    // Crafting rolls its construction check in the same tray the sheet uses.
    document.body.classList.toggle('on-craft', STEPS[state.step].id === 'crafting');
    // A dice tray opened from the phone menu on another tab goes away on leaving it.
    if (_diceTrayStep !== state.step) { document.body.classList.remove('dc-anywhere'); _diceTrayStep = state.step; }
    const inPlay = getPlayMode() === 'play', inGm = getPlayMode() === 'gm';
    // Home sits over whichever mode is underneath (see renderHome).
    document.body.classList.toggle('home-open', _home);
    renderHome();
    // GM mode wears Play's chrome: a strip of tabs, no Back/Next, the phone menu.
    document.body.classList.toggle('play-mode', inPlay || inGm);
    document.body.classList.toggle('gm-mode', inGm);
    // Creation has its own page shape (the bench: see renderRail, renderDraft).
    document.body.classList.toggle('create-mode', !inPlay && !inGm);
    // The floating dice button (Play and Game Master) comes and goes with the mode.
    if (typeof GMCalls !== 'undefined') GMCalls.update();
    document.body.classList.toggle('bench-full', ['talents', 'force', 'sheet', 'reference', 'equip', 'vehicle', 'review'].includes(STEPS[state.step].id));
    if (inPlay || inGm) setBenchOpen(null);
    settleAutoTheme();
    applyCrystal();
    // Creation is a tool ("STAR WARS RPG / Character Creator"). Play is about
    // the character, so the top bar carries their name and species with their
    // specializations beneath, and the Sheet's own header card is hidden.
    const title = $('.site-title'), subtitle = $('.site-subtitle'), specsLine = $('.site-specs');
    if (title && subtitle && specsLine) {
      if (_home) {
        title.textContent = 'STAR WARS RPG';
        subtitle.textContent = 'Home';
        specsLine.textContent = '';
      } else if (inPlay) {
        const species = Engine.getSpecies(state.speciesKey);
        const specNames = Engine.ownedSpecKeys(state).map(k => (Engine.getSpec(k) || {}).name).filter(Boolean);
        title.textContent = (state.name || '').trim() || 'Unnamed Character';
        subtitle.textContent = species ? species.name : '';
        specsLine.textContent = specNames.join(' / ');
      } else if (inGm) {
        const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
        title.textContent = 'GAME MASTER';
        subtitle.textContent = tv && tv.table && tv.table.role === 'gm' ? tv.table.name : 'No campaign open';
        specsLine.textContent = '';
      } else {
        title.textContent = 'STAR WARS RPG';
        subtitle.textContent = 'Character Creator';
        specsLine.textContent = '';
      }
    }
    // The Opening Crawl skin prints the episode over the character's name.
    const headText = $('#site-header .header-inner');
    if (headText) {
      if (inPlay && !_home) headText.dataset.ep = 'Episode ' + Sheet.crawlContent(state).episode;
      else delete headText.dataset.ep;
    }
    syncTopPortrait(inPlay && !_home);
    syncAlerts(inPlay && !_home);
    syncHeld(inPlay && !_home);
    renderProgress();
    renderStep();
    renderNav();
    renderHeaderXp();
    renderHeaderCredits();
    renderDraft();
    EoSkin.sync();   // after the tabs are drawn: it reads which one is open
    EoEnd.sync();
    ArSkin.sync();
    FdSkin.sync();
    // Arriving on a tab (not every re-render of it) plays the readout motion.
    // (Behind the start-up sequence it waits, and plays as the app appears.)
    if (_readoutStep !== state.step) {
      _readoutStep = state.step;
      if (!document.documentElement.classList.contains('boot')) playReadout();
    }
  }

  // A step is reachable by clicking if it is the current/earlier step (going back
  // is always allowed) or every gate between here and there passes (same rule as
  // pressing Next repeatedly), so a jump never lands on an unmet-prerequisite screen.
  function canJumpTo(target) {
    if (target === state.step) return true;
    const id = STEPS[target] && STEPS[target].id;
    // The Holocron is static rules with no prerequisites, and a name can be
    // given at any point, so both are always reachable.
    if (id === 'reference' || id === 'details') return true;
    // Play and Game Master tabs have no gates.
    if (getPlayMode() !== 'creation') return true;
    const build = buildOrder();
    const a = build.indexOf(state.step), b = build.indexOf(target);
    // A lookup (the HUD) needs the build done, bar the name.
    if (b < 0) return build.every(i => STEPS[i].id === 'details' || STEPS[i].valid());
    if (a >= 0 && b <= a) return true;
    for (let k = Math.max(a, 0); k < b; k++) {
      if (STEPS[build[k]].id !== 'details' && !STEPS[build[k]].valid()) return false;
    }
    // The review is the one step that also wants the name.
    return id !== 'review' || STEPS[stepIx('details')].valid();
  }

  function renderProgress() {
    const container = $('#progress-steps');
    const inPlay = getPlayMode() !== 'creation';   // Play, or Game Master: a fixed strip
    // Play mode shows only the play tabs, in their own fixed order, rather than
    // every build step; "done" (an earlier-step checkmark) only means something
    // for the linear creation order, so Play mode marks just the active tab.
    const indices = inPlay ? [] : creationOrder();
    const curPos = indices.indexOf(state.step);
    const curId = STEPS[state.step] && STEPS[state.step].id;
    container.innerHTML = inPlay ? stripTabs().map(t => {
      // A group's tab is lit on any of its pages, and opens the one last used.
      const on = t.ids.includes(curId), i = stepIx(on ? curId : t.id);
      if (i < 0) return '';
      const step = STEPS[i];
      const tab = t.group ? t.group.tab : typeof step.tab === 'function' ? step.tab() : step.tab;
      return `<div class="progress-step ${on ? 'active' : 'clickable'}" data-step="${i}">${tab}</div>`;
    }).join('') : indices.map((i, pos) => {
      const step = STEPS[i];
      // Require valid() too, not just position: Play mode's forced jump to Sheet
      // (setPlayMode) can leave state.step past build steps that were never
      // actually filled in, and "done" should never contradict "not valid yet".
      const cls = i === state.step ? 'active' : inPlay ? '' : (pos < curPos && step.valid() ? 'done' : '');
      const reach = i === state.step ? '' : canJumpTo(i) ? 'clickable' : 'locked';
      const tab = typeof step.tab === 'function' ? step.tab() : step.tab;
      return `<div class="progress-step ${cls} ${reach}" data-step="${i}">${tab}</div>`;
    }).join('');
    // On narrow screens the tab strip scrolls horizontally; keep the active
    // tab centered in view so the user never loses their place after Next/Back.
    const act = container.querySelector('.progress-step.active');
    if (act && act.scrollIntoView) {
      requestAnimationFrame(() => act.scrollIntoView({ inline: 'center', block: 'nearest' }));
    }
    renderMobileNav();
    renderRail();
  }

  // ── Home ───────────────────────────────────────────────────────────────────
  // The front door, and the fallback: shown at start-up whenever there is
  // nothing to resume (no mode was ever chosen, the saved one is not a mode
  // this version knows, or the working character is still blank), and from
  // Settings > Mode at any time. It is a screen over the current mode rather
  // than a mode of its own, so nothing else in the app has to know about it.
  let _home = false;
  function characterStarted(s) { return !!(s && (s.game || s.speciesKey || (s.name || '').trim())); }
  function canResume() {
    const saved = localStorage.getItem(PLAY_KEY);
    if (!MODES.includes(saved)) return false;
    return saved === 'gm' || characterStarted(state);
  }
  function setHome(open) {
    _home = !!open;
    setBenchOpen(null);
    render();
    window.scrollTo(0, 0);
  }
  // Where a character belongs: Play once it is built, else Creation, at the
  // first build step still to do.
  function enterCharacter() {
    if (!stillBuilding()) { setPlayMode('play'); return; }
    const build = buildOrder();
    state.step = build.find(i => !STEPS[i].valid()) ?? build[0];
    setPlayMode('creation');
  }
  // The mode Continue goes back to: the saved one, or wherever the character belongs.
  function resumeMode() {
    const saved = localStorage.getItem(PLAY_KEY);
    if (MODES.includes(saved) && (saved === 'gm' || characterStarted(state))) return saved;
    return characterStarted(state) ? (stillBuilding() ? 'creation' : 'play') : null;
  }
  // Under the Opening Crawl skin a finished character's crawl plays when they
  // are opened from Home, once each visit.
  const CRAWL_SEEN_KEY = 'sw_crawl_seen';
  function crawlOnOpen() {
    if (document.documentElement.dataset.skin !== 'crawl' || !fxOn('crawlopen')) return;
    if (_home || getPlayMode() !== 'play') return;
    let seen = [];
    try { seen = JSON.parse(sessionStorage.getItem(CRAWL_SEEN_KEY)) || []; } catch (e) { /* start afresh */ }
    if (seen.includes(state.id)) return;
    sessionStorage.setItem(CRAWL_SEEN_KEY, JSON.stringify([...seen, state.id]));
    playCrawl(Sheet.crawlContent(state));
  }
  // Open a saved character: in Play if it is finished, else back in Creation.
  function openCharacter(id) {
    const open = () => {
      if (id !== state.id) loadFromRoster(id);
      enterCharacter();
      crawlOnOpen();
    };
    // The working character only lives in the autosave until it is saved to
    // the roster, so loading over it gets the same warning Settings gives.
    if (id !== state.id && characterStarted(state) && !getRoster().some(e => e.id === state.id)) {
      askConfirm('Open this character? Your current character has not been saved to the roster and will be lost.', open);
    } else open();
  }
  const GM_WELCOME_KEY = 'sw_gm_welcome';
  function gmWelcome() {
    if (localStorage.getItem(GM_WELCOME_KEY)) return;
    localStorage.setItem(GM_WELCOME_KEY, 'seen');
    askNotice('Welcome, Game Master. Have a look in Settings to explore the app’s options and themes.');
  }
  function homeAct(e) {
    const b = e.target.closest('[data-home]');
    if (!b) return;
    const act = b.dataset.home;
    if (act === 'continue') {
      if (canResume()) setHome(false);
      else enterCharacter();   // no usable saved mode: go where the character belongs
      crawlOnOpen();
    }
    else if (act === 'gm') { setPlayMode('gm'); gmWelcome(); }
    else if (act === 'join') openTablePanel();
    else if (act === 'settings') openThemePanel();
    else if (act === 'open') openCharacter(b.dataset.id);
    else if (act === 'new') {
      if (characterStarted(state)) newCharacter();   // asks first; clears, then lands in Creation
      else { state.step = buildOrder()[0]; setPlayMode('creation'); }
    }
  }
  function renderHome() {
    const el = $('#home');
    if (!el) return;
    if (!_home) { el.innerHTML = ''; return; }
    const mode = resumeMode();
    const species = Engine.getSpecies(state.speciesKey), career = Engine.getCareer(state.careerKey);
    const started = characterStarted(state);
    const who = started ? ((state.name || '').trim() || 'Unnamed character') : '';
    const what = [species && species.name, career && career.name].filter(Boolean).join(' · ');
    let resume = '';
    if (mode) {
      resume = mode === 'gm'
        ? `<button type="button" class="home-continue" data-home="continue">
             <span class="home-kicker">Continue</span><b>Game Master</b><i>Back to your table and prep</i><em aria-hidden="true">&#9656;</em></button>`
        : `<button type="button" class="home-continue" data-home="continue">
             <span class="home-kicker">Continue in ${MODE_META[mode][0]}</span><b>${esc(who)}</b><i>${esc(what) || 'Just begun'}</i><em aria-hidden="true">&#9656;</em></button>`;
    }
    const roster = getRoster();
    const rows = roster.map(r => {
      const bits = [r.species, r.line ? String(r.line).toUpperCase() : ''].filter(Boolean).join(' · ');
      return `<button type="button" class="home-char" data-home="open" data-id="${esc(r.id)}">
          <b>${esc(r.name || 'Unnamed')}</b><i>${esc(bits)}</i><em>${r.id === state.id ? 'Current' : 'Open'} &#9656;</em></button>`;
    }).join('');
    const tile = (act, icon, title, sub) => `
        <button type="button" class="home-tile" data-home="${act}">
          <span class="home-ico">${SW.icon(icon, 'home-ico-svg')}</span><b>${title}</b><span>${sub}</span></button>`;
    el.innerHTML = `
      <div class="home-inner">
        <div class="home-head"><h1>Where to?</h1>
          <p>${resume ? 'Pick up where you left off, or start something else.' : 'Build a character, open one you have saved, or run the game.'}</p></div>
        ${resume}
        <div class="home-tiles">
          ${tile('new', 'newchar', 'New character', 'Build one step by step')}
          ${tile('gm', 'gm', 'Game Master', 'Run the game for your players')}
          ${tile('join', 'campaigns', 'Campaigns', 'Join your GM’s table or see yours')}
        </div>
        <div class="home-section">Your characters</div>
        ${rows ? `<div class="home-chars">${rows}</div>`
               : `<p class="home-empty">No saved characters on this device yet. If you keep them in the cloud, sign in under
                  <button type="button" class="home-link" data-home="settings">Settings</button> and they will appear here.</p>`}
      </div>
      <p class="home-legal">${LEGAL}</p>`;
  }

  // ── Creation mode: the bench ───────────────────────────────────────────────
  // Creation does not wear Play's strip of tabs. Its steps run down a numbered
  // rail on the left, each showing what was chosen there, and the character as
  // it stands so far sits on the right (the draft). On a narrow screen the rail
  // folds into a step counter under the header that drops it down, and the
  // draft into a sheet opened from the Back/Next bar. Modes are changed under
  // Settings > Mode, which also leads to Home.
  const MODE_META = {
    creation: ['Creation',    'Build a character, step by step'],
    play:     ['Play',        'Run the character at the table'],
    gm:       ['Game Master', 'Run the game for your players'],
  };
  // What each build step has settled, for the rail's second line.
  function railSummary(id) {
    const nm = o => (o && o.name) || '';
    if (id === 'details') return (state.name || '').trim();
    if (id === 'game')    return state.game && GAMES[state.game] ? GAMES[state.game].name : '';
    if (id === 'species') {
      const sub = Engine.getSubspecies(state);
      return nm(Engine.getSpecies(state.speciesKey)) + (sub ? `, ${sub.label}` : '');
    }
    if (id === 'career')  return nm(Engine.getCareer(state.careerKey));
    if (id === 'spec')    return nm(Engine.getSpec(state.specKey));
    if (id === 'skills') {
      if (!state.specKey) return '';
      const n = (state.freeCareerSkillPicks || []).length + (state.specBonusSkillPicks || []).length;
      return n ? `${n} free rank${n === 1 ? '' : 's'} placed` : '';
    }
    if (id === 'oms') {
      const mech = Engine.activeMechanic(state);
      if (mech === 'morality') return [state.morality && state.morality.strength, state.morality && state.morality.weakness].filter(Boolean).join(' / ');
      return (state[mech] && state[mech].type) || '';
    }
    if (id === 'vehicle') {
      const g = groupResourceDef();
      return g ? g.name : '';
    }
    if (id === 'chars' || id === 'talents' || id === 'force' || id === 'equip') {
      const d = state.speciesKey ? Engine.derive(state) : null;
      if (!d) return '';
      if (id === 'equip') return d.credits_spent ? `${fmtCr(d.credits_spent)} cr spent` : '';
      const xp = id === 'chars' ? d.char_xp : id === 'force' ? d.force_power_xp : d.talent_xp + d.spec_xp;
      return xp ? `${xp} XP spent` : '';
    }
    return '';
  }
  function stepLabel(step) { return typeof step.label === 'function' ? step.label() : step.label; }
  function renderRail() {
    const rail = $('#create-rail'), stepper = $('#create-stepper');
    if (!rail || !stepper) return;
    if (getPlayMode() !== 'creation') { rail.innerHTML = ''; stepper.innerHTML = ''; return; }
    const order = creationOrder();
    const build = buildOrder();
    const item = (i, n) => {
      const step = STEPS[i], cur = i === state.step;
      const done = n && !cur && step.valid() && railSummary(step.id);
      const locked = !cur && !canJumpTo(i);
      const sum = n ? railSummary(step.id) : '';
      return `<button type="button" class="rail-step${cur ? ' active' : ''}${done ? ' done' : ''}${locked ? ' locked' : ''}${n ? '' : ' lookup'}" data-step="${i}"${cur ? ' aria-current="step"' : ''}${locked ? ' aria-disabled="true"' : ''}>
          <span class="rail-n" aria-hidden="true">${done ? '&#10003;' : (n || '')}</span>
          <span class="rail-t"><b>${stepLabel(step)}</b>${sum ? `<i>${esc(sum)}</i>` : ''}</span>
        </button>`;
    };
    rail.innerHTML = `
      <div class="rail-head">Build order</div>
      <div class="rail-list">${build.map((i, k) => item(i, k + 1)).join('')}</div>
      <div class="rail-head rail-head-2">Look it over</div>
      <div class="rail-list">${order.filter(i => !build.includes(i)).map(i => item(i, 0)).join('')}</div>`;
    const pos = build.indexOf(state.step);
    const step = STEPS[state.step];
    const filled = build.filter(i => STEPS[i].valid() && railSummary(STEPS[i].id)).length;
    stepper.innerHTML = `
      <span class="cs-go" aria-hidden="true">&#8801;</span>
      <span class="cs-label">${step ? stepLabel(step) : ''}</span>
      <span class="cs-count">${pos >= 0 ? `Step ${pos + 1} of ${build.length}` : 'Review'}</span>
      <span class="cs-bar" aria-hidden="true"><i style="width:${Math.round(100 * filled / build.length)}%"></i></span>`;
  }

  // The character so far. Redrawn after every change (see saveState), so the
  // numbers move as choices are made rather than waiting for the HUD.
  const DRAFT_CHARS = [['brawn', 'Br'], ['agility', 'Ag'], ['intellect', 'Int'], ['cunning', 'Cun'], ['willpower', 'Will'], ['presence', 'Pr']];
  const DRAFT_TODO = {
    details: 'Name your character', game: 'Choose a game', species: 'Choose a species',
    career: 'Choose a career', spec: 'Choose a specialization', skills: 'Place your free skill ranks',
  };
  // What is still open on this character. `need` holds up the review, `warn`
  // breaks a budget, `note` is a reminder. The draft shows all but the
  // reminders that are fine to leave (unspent credits).
  function creationTodo(d) {
    const out = [];
    const add = (id, text, level, draft) => out.push({ step: stepIx(id), text, level, draft: draft !== false });
    for (const i of buildOrder()) {
      const s = STEPS[i];
      if (DRAFT_TODO[s.id] && !s.valid()) add(s.id, s.id === 'species' && state.speciesKey ? 'Choose a subspecies' : DRAFT_TODO[s.id], 'need');
    }
    if (d && d.xp_remaining < 0) add('chars', `${-d.xp_remaining} XP over budget`, 'warn');
    if (d && state.knightLevel && d.char_xp > d.starting_xp - Engine.KNIGHT_XP) {
      add('chars', `Characteristics use ${d.char_xp - (d.starting_xp - Engine.KNIGHT_XP)} of the Knight-level XP`, 'warn');
    }
    if (d && d.credits_remaining < 0) add('equip', `${fmtCr(-d.credits_remaining)} credits over budget`, 'warn');
    if (d && d.xp_remaining > 0) add('chars', `${d.xp_remaining} XP still to spend`, 'note');
    if (state.game) {
      const mech = Engine.activeMechanic(state);
      if (mech === 'morality' ? !(state.morality && state.morality.strength) : !(state[mech] && state[mech].type)) {
        add('oms', { obligation: 'Choose an Obligation', duty: 'Choose a Duty', morality: 'Choose a Morality' }[mech], 'note');
      }
    }
    if (state.speciesKey && !state.motivationType) add('details', 'Choose a Motivation', 'note');
    if (d && d.credits_remaining > 0) add('equip', `${fmtCr(d.credits_remaining)} credits unspent (they carry into play)`, 'note', false);
    return out;
  }
  function renderDraft() {
    const el = $('#create-draft');
    if (!el) return;
    if (getPlayMode() !== 'creation') { el.innerHTML = ''; return; }
    const d = state.speciesKey ? Engine.derive(state) : null;
    const species = Engine.getSpecies(state.speciesKey), career = Engine.getCareer(state.careerKey), spec = Engine.getSpec(state.specKey);
    const line = [species && species.name, [career && career.name, spec && spec.name].filter(Boolean).join(' / ')].filter(Boolean).join(' · ');
    const stat = (label, v) => `<div class="draft-stat"><b>${v}</b><span>${label}</span></div>`;
    const dash = '-';
    const todo = creationTodo(d).filter(t => t.draft).map(t => [t.step, t.text, t.level === 'warn' ? ' warn' : '']);
    const pct = d && d.starting_xp > 0 ? Math.max(0, Math.min(100, Math.round(100 * d.xp_spent / d.starting_xp))) : 0;
    el.innerHTML = `
      <div class="draft-head"><span>Live draft</span><button type="button" class="draft-close" data-draft-close aria-label="Close the draft">&times;</button></div>
      <div class="draft-name${(state.name || '').trim() ? '' : ' empty'}">${esc((state.name || '').trim()) || 'Unnamed'}</div>
      <div class="draft-sub">${esc(line) || 'Nothing chosen yet'}</div>
      <div class="draft-chars">${DRAFT_CHARS.map(([k, ab]) => `<div class="draft-char"><b>${d ? d.characteristics[k] : dash}</b><span>${ab}</span></div>`).join('')}</div>
      <div class="draft-stats">
        ${stat('Wounds', d ? d.wound_threshold : dash)}${stat('Strain', d ? d.strain_threshold : dash)}
        ${stat('Soak', d ? d.soak : dash)}${stat('Defense', d ? `${d.defense_ranged} | ${d.defense_melee}` : dash)}
      </div>
      <div class="draft-meter${d && d.xp_remaining < 0 ? ' warn' : ''}">
        <div class="draft-meter-top"><span>XP left</span><b>${d ? d.xp_remaining : dash}</b><em>${d ? 'of ' + d.starting_xp : ''}</em></div>
        <div class="draft-bar"><i style="width:${pct}%"></i></div>
      </div>
      <div class="draft-line"><span>Credits</span><b>${d ? fmtCr(d.credits_remaining) : dash}</b></div>
      <div class="draft-todo-head">${todo.length ? `${todo.length} thing${todo.length === 1 ? '' : 's'} left to do` : 'Nothing left to do'}</div>
      <div class="draft-todo">${todo.map(([i, text, cls]) => `<button type="button" class="draft-todo-item${cls}" data-draft-step="${i}">${text}</button>`).join('')}</div>`;
    const bd = $('#btn-draft');
    if (bd) bd.innerHTML = todo.length ? `Draft <i class="draft-count">${todo.length}</i>` : 'Draft';
  }
  // The narrow-screen rail and draft are overlays; only one is open at a time.
  function setBenchOpen(which) {
    const c = document.body.classList;
    c.toggle('rail-open', which === 'rail');
    c.toggle('draft-open', which === 'draft');
    const st = $('#create-stepper');
    if (st) st.setAttribute('aria-expanded', which === 'rail' ? 'true' : 'false');
    if (st) st.setAttribute('aria-label', which === 'rail' ? 'Close the list of steps' : 'Open the list of steps');
  }
  let _benchQueued = false;
  function queueBench() {
    if (_benchQueued || typeof requestAnimationFrame !== 'function') return;
    _benchQueued = true;
    requestAnimationFrame(() => {
      _benchQueued = false;
      if (getPlayMode() === 'creation') { renderRail(); renderDraft(); }
    });
  }

  // ── Phone navigation (Play mode) ───────────────────────────────────────────
  // On phones the 11-tab rail runs off-screen, so Play mode swaps it for a bar
  // pinned to the bottom that names the current section. Tapping it opens a
  // menu: a Dice bar across the top, then two columns of six tiles (the play
  // tabs plus Settings). CSS shows it only under html.vp-mobile body.play-mode;
  // Creation mode keeps the rail, which doubles as its progress indicator.
  const MOBILE_NAV_META = {
    'sheet':      ['HUD',        'Stats and rolls'],
    'talents':    ['Talents',    'Trees and abilities'],
    'skills':     ['Skills',     'Ranks and XP'],
    'force':      ['Force',      'Powers and upgrades'],
    'play-gear':  ['Gear',       'What you carry'],
    'play-fleet': ['Hangar',     'Ships and vehicles'],
    'companions': ['Companions', 'Droids and beasts'],
    'social':     ['Profile',    'ID, story, contacts'],
    'jobs':       ['Job Board',  'Contracts and bounties'],
    'market':     ['Market',     'Buy and sell'],
    'crafting':   ['Crafting',   'Build and modify'],
    'reference':  ['Holocron',   'Rules on hand'],
    'map':        ['Galaxy Map', 'Jumps and star logs'],
    'campaign':   ['Campaigns',  'Your table and party'],
    'gm-campaign':    ['Campaign',    'Players, rules, data'],
    'gm-dossiers':    ['Dossiers',    'Enemies, allies, NPCs'],
    'gm-adventure':   ['Adventure',   'Encounters, scenes, jobs'],
    'gm-table':       ['Table',       'Run the session'],
    'gm-map':         ['Galaxy Map',  'Points and pings'],
    'gm-logistics':   ['Rewards',     'Payouts and shops'],
    'gm-holonet':     ['HoloNet',     'Message your players'],
  };
  // Menu tile icons: simple original line drawings, one per section, drawn in
  // the tile's accent colour. Market reuses the credit sign and Settings the
  // data-port art from the header button.
  const NAV_ICONS = {
    // The owner's drawings (data/icons.js) for the tabs that hold subtabs,
    // and for Profile and Crafting. A page under one of those tabs wears its tab's icon
    // (navIcon), so the pages have none of their own.
    'character':  window.SW.icon('character', ''),
    'inventory':  window.SW.icon('inventory', ''),
    'crew':       window.SW.icon('crew', ''),
    'social':     window.SW.icon('profile', ''),
    'crafting':   window.SW.icon('crafting', ''),
    // HUD: a helmet, seen through its visor.
    'sheet':      '<svg viewBox="0 0 256 256" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M45 106C45 57 77 23 118 22 M138 22C181 25 211 60 211 106"/><path d="M118 22V106Q128 114 138 106V22Q128 18 118 22Z"/><path d="M118 106H43Q34 106 34 116V143Q34 149 43 149H46 M138 106H213Q222 106 222 116V143Q222 149 213 149H210"/><path d="M46 111V204L104 238H151L210 204V111"/><path d="M46 151C78 167 94 192 104 238 M210 151C178 167 162 192 151 238"/><path d="M46 151V204 M210 151V204"/></g><path fill="currentColor" d="M56 123Q128 128 200 123Q205 123 202 131L143 153V228Q141 235 136 232L136 151H120V232Q115 235 113 228V153L54 131Q51 123 56 123Z"/><path fill="currentColor" d="M113 148H143V231H113Z"/></svg>',
    // Market: the credit sign.
    'market':     '<svg viewBox="-40 0 584 569" aria-hidden="true" focusable="false"><path fill="currentColor" d="M0 115H504L199 569H59L280 240H0ZM42 0H79V350H42ZM136 0H173V350H136Z"/></svg>',
    // Holocron: a cube of stored knowledge.
    // Game Master tabs: a round table, crossed blades, a masked face, a datapad.
    'gm-table':       window.SW.icon('table', ''),
    'gm-encounter':   '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M12 12l40 40M52 12L12 52"/><path d="M8 20l12-12M56 20L44 8"/></g></svg>',
    'gm-jobs':        '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="20" width="44" height="34" rx="4"/><path d="M24 20v-6a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v6M10 34h44M32 30v9"/></g></svg>',
    'gm-adversaries': '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 28c0-12 9-20 20-20s20 8 20 20v14l-8 14H20l-8-14z"/><path d="M19 32l9 4M45 32l-9 4M27 48h10"/></g></svg>',
    'gm-campaign':    window.SW.icon('gm', ''),
    'gm-dossiers':    window.SW.icon('crew', ''),
    'gm-adventure':   window.SW.icon('adventure', ''),
    'gm-logistics':   window.SW.icon('reward', 'sw-icon sw-icon-tall'),
    // The galaxy: two arms about a bright middle.
    'gm-map':         window.SW.icon('galaxy', ''),
    'gm-holonet':     window.SW.icon('comms', ''),
    'reference':  '<svg viewBox="0 0 256 256" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"><path d="M128 16 232 76V190L128 248 24 190V76Z M24 76 128 136 232 76 M128 136V248"/><path d="M128 35 214 84 M128 35 42 84 M128 16V35 M128 35 187 69 128 104 69 69Z"/><path d="M24 76H58L128 117 198 76H232 M128 117V136"/><ellipse cx="128" cy="69" rx="25" ry="15"/><path d="M40 101 111 142V220L40 180Z M145 142 216 101V180L145 220Z"/><path d="M40 140 73 121 111 182 78 201Z M145 182 183 121 216 140 178 201Z"/><ellipse cx="76" cy="162" rx="15" ry="24" transform="rotate(-30 76 162)"/><ellipse cx="180" cy="162" rx="15" ry="24" transform="rotate(30 180 162)"/></g></svg>',
    // Settings: the data port.
    'settings':   '<svg viewBox="-30 -30 613 613" aria-hidden="true" focusable="false"><circle cx="276.5" cy="276.5" r="294" fill="none" stroke="currentColor" stroke-width="16"/><use href="#port-art" fill="currentColor"/></svg>',
  };
  // A page's icon: its group tab's, when it sits under one.
  function navIcon(id) {
    const g = playGroupOf(id);
    return (g && NAV_ICONS[g.key]) || NAV_ICONS[id] || '';
  }
  let _mnavOpen = false;
  function mobileNavMeta(step) {
    const label = typeof step.label === 'function' ? step.label() : step.label;
    return MOBILE_NAV_META[step.id] || [label, ''];
  }
  // A tile that does what a header button does (HoloNet in Play). It only
  // appears while that header button is available.
  function extraTile(act, icon, name, sub) {
    const b = $('#btn-' + act);
    if (!b || b.classList.contains('hidden')) return '';
    // HoloNet's unread count rides along with its tile.
    const dot = b.querySelector('.hn-count');
    const n = dot && !dot.classList.contains('hidden') ? dot.textContent : '';
    return `<button type="button" class="mnav-tile" data-mnav="${act}">
            <span class="mnav-ico">${window.SW.icon(icon, '')}${n ? `<span class="mnav-badge">${esc(n)}</span>` : ''}</span>
            <span class="mnav-text"><span class="mnav-name">${name}</span><span class="mnav-sub">${sub}</span></span>
          </button>`;
  }
  function hnUnread() {
    const b = $('#btn-holonet'), dot = b && b.querySelector('.hn-count');
    return b && !b.classList.contains('hidden') && dot && !dot.classList.contains('hidden') ? dot.textContent : '';
  }
  function renderMobileNav() {
    const nav = $('#mobile-nav');
    if (!nav) return;
    if (getPlayMode() === 'creation') { nav.innerHTML = ''; setMobileNavOpen(false); return; }
    const cur = STEPS[state.step];
    const [curName, curSub] = mobileNavMeta(cur);
    const curGroup = playGroupOf(cur.id), grouped = curGroup && groupPages(curGroup).length > 1;
    const tiles = stripTabs().map(t => {
      const active = t.ids.includes(cur.id), id = active ? cur.id : t.id;
      const i = STEPS.findIndex(s => s.id === id);
      if (i < 0) return '';
      const [name, sub] = t.group ? [t.group.tab, t.group.sub] : mobileNavMeta(STEPS[i]);
      return `<button type="button" class="mnav-tile${active ? ' active' : ''}" data-mnav-step="${i}"${active ? ' aria-current="page"' : ''}>
          <span class="mnav-ico">${navIcon(id)}${id === 'gm-holonet' && hnUnread() ? `<span class="mnav-badge">${esc(hnUnread())}</span>` : ''}</span>
          <span class="mnav-text"><span class="mnav-name">${esc(name)}</span><span class="mnav-sub">${esc(sub)}</span></span>
        </button>`;
    }).join('');
    nav.innerHTML = `
      <div class="mnav-backdrop" data-mnav="close"></div>
      <div class="mnav-menu" id="mnav-menu">
        <button type="button" class="mnav-dice" data-mnav="dice">
          ${Sheet.DICE_ICON}
          <span class="mnav-text"><span class="mnav-name">Dice</span><span class="mnav-sub">Open the dice tray</span></span>
        </button>
        <div class="mnav-grid">
          ${tiles}
          ${getPlayMode() === 'gm' ? '' : extraTile('holonet', 'holonet', 'HoloNet', 'Table messages')}
          <button type="button" class="mnav-tile" data-mnav="settings">
            <span class="mnav-ico">${NAV_ICONS.settings}</span>
            <span class="mnav-text"><span class="mnav-name">Settings</span><span class="mnav-sub">Characters and theme</span></span>
          </button>
        </div>
      </div>
      <button type="button" class="mnav-bar" data-mnav="toggle" aria-controls="mnav-menu" aria-expanded="${_mnavOpen}">
        <span class="mnav-ico">${navIcon(cur.id)}${hnUnread() ? `<span class="mnav-badge" title="HoloNet: unread messages">${esc(hnUnread())}</span>` : ''}</span>
        <span class="mnav-text"><span class="mnav-name">${esc(grouped ? curGroup.tab : curName)}</span><span class="mnav-sub">${esc(grouped ? PLAY_SUB_NAMES[cur.id] : curSub)}</span></span>
        <span class="mnav-chev" aria-hidden="true">${_mnavOpen ? '&#9662;' : '&#9652;'}</span>
      </button>`;
  }
  function onMobileNavKey(e) { if (e.key === 'Escape') setMobileNavOpen(false); }
  function setMobileNavOpen(open) {
    if (!!open !== _mnavOpen) Sound.play('menu', { open: !!open });
    _mnavOpen = !!open;
    // HoloNet appears once a table is joined, so rebuild the tiles on opening.
    if (_mnavOpen && getPlayMode() !== 'creation') renderMobileNav();
    const nav = $('#mobile-nav');
    if (!nav) return;
    nav.classList.toggle('open', _mnavOpen);
    const bar = nav.querySelector('.mnav-bar');
    if (bar) {
      bar.setAttribute('aria-expanded', String(_mnavOpen));
      const chev = bar.querySelector('.mnav-chev');
      if (chev) chev.innerHTML = _mnavOpen ? '&#9662;' : '&#9652;';
    }
    // The Dice bar says what a tap will do right now.
    const diceSub = nav.querySelector('.mnav-dice .mnav-sub');
    if (diceSub && _mnavOpen && typeof Dice !== 'undefined') {
      diceSub.textContent = Dice.isOpen() ? 'Hide the dice tray' : 'Open the dice tray';
    }
    document.removeEventListener('keydown', onMobileNavKey);
    if (_mnavOpen) document.addEventListener('keydown', onMobileNavKey);
  }
  // Jump to a step from the rail or the phone menu (same gate as the rail).
  function jumpToStep(target) {
    if (target === state.step || !canJumpTo(target)) return;
    goToStep(target);
  }

  // Change tab. With Wipes chosen (Settings > Effects > Tab change), the new
  // tab is revealed over the old one by one of the films' screen wipes: a
  // straight or slanted edge sweeping across (from the side the new tab lies
  // on), an iris opening from the middle, or a clock hand sweeping round.
  // The browser's View Transitions do the work: they hold a picture of the
  // old screen while the new one is drawn into a shape that grows to fill it
  // (see "Screen wipes" in style.css). Browsers without them, reduced-motion
  // users and a swipe (which already slides the tab) change tab plainly.
  const WIPES = [['edge', 45], ['slant', 20], ['clock', 20], ['iris', 15]];
  function pickWipe() {
    let r = Math.random() * 100;
    for (const [kind, weight] of WIPES) { if ((r -= weight) < 0) return kind; }
    return 'edge';
  }
  function tabOrder() {
    return getPlayMode() !== 'creation'
      ? stripIds().map(id => STEPS.findIndex(s => s.id === id))
      : creationOrder();
  }
  let _wiping = false;
  function goToStep(target) {
    const from = state.step;
    noteTab(from, target);
    const apply = () => {
      _rollNotes = {};
      state.step = target; persistState(); render(); window.scrollTo(0, 0);
      const tabId = STEPS[target] && STEPS[target].id;
      const gearTip = { 'play-gear': 'gear', market: 'gear-market', crafting: 'craft', social: 'social-check', force: 'force-tip', map: 'map-tip', 'gm-map': 'map-tip' }[tabId];
      droidSayFirst(...(gearTip ? [[gearTip, 0.3]] : []), [tabId, 0.12]);
    };
    const canWipe = transitionMode() === 'wipe' && typeof document.startViewTransition === 'function'
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !_wiping;
    if (!canWipe) { apply(); return; }
    const order = tabOrder();
    const a = order.indexOf(from), b = order.indexOf(target);
    const dir = (a >= 0 && b >= 0 ? b > a : target > from) ? 'fwd' : 'back';
    const root = document.documentElement;
    root.dataset.wipe = pickWipe() + '-' + dir;
    _wiping = true;
    Sound.play('wipe');
    let vt;
    try { vt = document.startViewTransition(apply); }
    catch (e) { delete root.dataset.wipe; _wiping = false; apply(); return; }
    vt.finished.catch(() => {}).finally(() => { delete root.dataset.wipe; _wiping = false; });
  }

  // ── The phone's Back button ───────────────────────────────────────────
  // Back steps back through the app instead of leaving it. It closes what
  // is open on top (a pop-up, the phone menu, the dice tray, Home shown over
  // a character), then goes back through the tabs visited. With nothing left
  // to go back to it says so, and the next Back leaves as usual.
  // Browsers only offer this through history: the app keeps one entry of its
  // own on top of the page and, when Back takes it, takes the step and puts
  // the entry back. Chrome skips entries a page adds before anyone has
  // touched it, so the entry goes on at a touch or key press.
  const TAB_HIST_MAX = 40;
  let _tabHist = [], _backing = false, _backArmed = false;
  function noteTab(from, to) {
    if (_backing || from === to) return;
    _tabHist.push({ step: from, mode: getPlayMode() });
    if (_tabHist.length > TAB_HIST_MAX) _tabHist.shift();
  }
  const shownEl = el => !el.closest('.hidden') && el.getClientRects().length > 0;
  function backOne() {
    // The pop-up on top (the last one in the page) gets an Escape, which
    // every one of them closes on; its close button if it stays.
    const pops = [...document.querySelectorAll('[aria-modal="true"], [role="alertdialog"], #droid-thread')].filter(shownEl);
    const top = pops[pops.length - 1];
    if (!top && typeof StarMap !== 'undefined' && StarMap.shut()) return true;   // the galaxy map filling the screen
    if (top) {
      top.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      if (top.isConnected && shownEl(top) && !top.closest('.closing')) {
        const x = top.querySelector('.theme-close-btn, [data-hn-act="shut"], [data-rule-close], [aria-label="Close"]');
        if (x) x.click();
      }
      return true;
    }
    if (document.querySelector('.ch-dock.open')) {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return true;
    }
    if (_mnavOpen) { setMobileNavOpen(false); return true; }
    if (document.body.classList.contains('rail-open') || document.body.classList.contains('draft-open')) { setBenchOpen(null); return true; }
    if (document.documentElement.classList.contains('vp-mobile') && typeof Dice !== 'undefined' && Dice.isOpen()) {
      Dice.close();
      return true;
    }
    if (_home) {
      if (!canResume()) return false;
      setHome(false);
      return true;
    }
    while (_tabHist.length) {
      const prev = _tabHist.pop();
      if (prev.mode !== getPlayMode() || prev.step === state.step || !STEPS[prev.step] || !canJumpTo(prev.step)) continue;
      _backing = true;
      try { goToStep(prev.step); } finally { _backing = false; }
      return true;
    }
    return false;
  }
  function armBack() {
    if (_backArmed) return;
    _backArmed = true;
    try { history.pushState({ swBack: 1 }, ''); } catch (e) { _backArmed = false; }
  }
  function backToast(text, ms) {
    let t = document.getElementById('back-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'back-toast';
      t.className = 'back-toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.classList.remove('show');
    void t.offsetWidth;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), ms || 2200);
  }
  function initBackNav() {
    // A reload keeps the page on the entry it was on, which may be the app's own.
    _backArmed = !!(history.state && history.state.swBack);
    window.addEventListener('popstate', e => {
      // Not on the app's entry: this can only be Forward onto it.
      if (!_backArmed) { if (e.state && e.state.swBack) _backArmed = true; return; }
      _backArmed = false;
      if (backOne()) { armBack(); return; }
      backToast('Press Back again to leave');
    });
    document.addEventListener('pointerdown', armBack, true);
    document.addEventListener('keydown', armBack, true);
  }

  function renderNav() {
    const btnBack = $('#btn-back');
    const btnNext = $('#btn-next');
    const status  = $('#nav-status');
    // Nav only exists in Creation mode (Play hides #wizard-nav entirely).
    // Back/Next walk the build steps; on a lookup (the HUD, the Holocron)
    // there is only Back, to the build step last worked on.
    const build = buildOrder();
    const pos   = build.indexOf(state.step);
    if (pos >= 0) _lastBuild = state.step;
    const onReview = STEPS[state.step].id === 'review';
    btnBack.classList.toggle('hidden', pos === 0);
    btnNext.classList.toggle('hidden', pos < 0);
    if (onReview) { btnNext.innerHTML = 'Begin play &#9656;'; btnNext.disabled = creationBlocked(); }
    else if (pos >= 0) { btnNext.innerHTML = 'Next &#8594;'; btnNext.disabled = !canJumpTo(build[pos + 1]); }
    status.textContent = pos >= 0 ? `Step ${pos + 1} of ${build.length}` : stepLabel(STEPS[state.step] || {});
    renderProgress();   // keep tab reachability (clickable/locked) in sync with validity
  }
  let _lastBuild = -1;
  // True while a build step that gates the others (species, career, the free
  // skill ranks, a name ...) is unfinished.
  function creationBlocked() {
    return buildOrder().some(i => !STEPS[i].valid());
  }
  // The same, for deciding which mode a character opens in. One finished before
  // the app asked for a subspecies belongs in Play, where the Skills tab asks.
  function stillBuilding() {
    return buildOrder().some(i => (STEPS[i].id === 'species' ? !state.speciesKey : !STEPS[i].valid()));
  }
  // The end of Creation: hand the character to Play mode.
  function beginPlay() {
    if (creationBlocked()) return;
    Sound.play('ignite');
    setPlayMode('play');
    window.scrollTo(0, 0);
  }

  function renderHeaderXp() {
    const bar = $('#header-xp');
    const XP_STEPS = new Set(['oms', 'chars', 'talents', 'skills', 'force']);
    if (getPlayMode() === 'gm' || !state.speciesKey || !XP_STEPS.has(STEPS[state.step].id)) { bar.classList.add('hidden'); return; }
    const d = Engine.derive(state);
    if (!d) return;
    bar.className = 'header-xp' + (d.xp_remaining < 0 ? ' xp-warn' : '');
    if (getPlayMode() === 'play') {
      // Play mode drops the starting/breakdown framing: just the spendable
      // balance and lifetime spend. It opens the ledger, which banks a
      // session's XP award.
      bar.innerHTML = `
        <button type="button" class="hdr-ledger" data-ledger="xp" aria-label="Open the XP ledger">
          <span class="xp-remain">XP to spend <strong>${d.xp_remaining}</strong></span>
          <span>Spent <strong>${d.xp_spent}</strong></span>
          <span class="hdr-ledger-go"><i>Ledger</i> &rsaquo;</span>
        </button>`;
      return;
    }
    bar.innerHTML = `
      <button type="button" class="hdr-ledger" data-ledger="xp" aria-label="Open the XP ledger">
        <span>Starting XP <strong>${d.starting_xp}</strong></span>
        <span>Spent <strong>${d.xp_spent}</strong></span>
        <span class="xp-remain">Remaining <strong>${d.xp_remaining}</strong></span>
        <span class="hdr-ledger-go"><i>Details</i> &rsaquo;</span>
      </button>`;
  }

  function renderHeaderCredits() {
    const bar = $('#header-credits');
    if (!bar) return;
    const stepId = STEPS[state.step].id;
    // Creation shows the bar on its two shopping steps; Play shows it anywhere
    // credits move: the Market plus every owned-goods management tab.
    const CREDIT_STEPS = getPlayMode() === 'play'
      ? ['market', 'play-gear', 'play-fleet', 'companions', 'crafting', 'equip', 'vehicle']
      : ['equip', 'vehicle'];
    if (!state.speciesKey || !CREDIT_STEPS.includes(stepId)) { bar.classList.add('hidden'); return; }
    const d = Engine.derive(state);
    if (!d) { bar.classList.add('hidden'); return; }
    bar.className = 'header-credits' + (d.credits_remaining < 0 ? ' cr-warn' : '');
    if (getPlayMode() === 'play') {
      // Play mode drops the starting/breakdown framing: just the spendable
      // balance. It opens the ledger, which takes deposits and withdrawals.
      bar.innerHTML = `
        <button type="button" class="hdr-ledger" data-ledger="credits" aria-label="Open the credit ledger">
          <span class="cr-remain">Credits <strong>${Sheet.CREDIT_ICON}${fmtCr(d.credits_remaining)}</strong></span>
          <span class="hdr-ledger-go"><i>Ledger</i> &rsaquo;</span>
        </button>`;
      return;
    }
    bar.innerHTML = `
      <button type="button" class="hdr-ledger" data-ledger="credits" aria-label="Open the credit ledger">
        <span>Starting Credits <strong>${Sheet.CREDIT_ICON}${fmtCr(d.starting_credits)}</strong></span>
        <span>Spent <strong>${Sheet.CREDIT_ICON}${fmtCr(d.credits_spent)}</strong></span>
        <span class="cr-remain">Remaining <strong>${Sheet.CREDIT_ICON}${fmtCr(d.credits_remaining)}</strong></span>
        <span class="hdr-ledger-go"><i>Details</i> &rsaquo;</span>
      </button>`;
  }

  // Play mode: bank a session's credits or XP against the running balance.
  // The amount input is cleared for free by the header re-render that follows.
  function applyCreditsAdjust(sign, note) {
    const input = $('#ledger-amt');
    let amt = Math.abs(Math.round(parseFloat(input && input.value) || 0));
    if (!amt) return;
    // Real currency: a withdrawal can only take out what is actually there.
    // (This control only renders in Play mode, so no separate mode check.)
    if (sign < 0) {
      const d = Engine.derive(state);
      const remaining = d ? d.credits_remaining : 0;
      amt = Math.min(amt, Math.max(0, remaining));
      if (!amt) return;
    }
    state.creditsAdjustment = (state.creditsAdjustment || 0) + sign * amt;
    postLedger(sign > 0 ? 'deposit' : 'withdraw', sign > 0 ? 'Deposit' : 'Withdrawal', sign * amt, note);
    saveState(); render();
  }
  function applyXpAdjust(sign, note) {
    const input = $('#ledger-amt');
    const amt = Math.abs(Math.round(parseFloat(input && input.value) || 0));
    if (!amt) return;
    // Unlike credits, a negative XP balance is a normal, expected state here
    // (it already happens from overspending on talents), so no floor at 0.
    state.xpAdjustment = (state.xpAdjustment || 0) + sign * amt;
    postLedger('xp', sign > 0 ? 'XP awarded' : 'XP removed', sign * amt, note);
    saveState(); render();
  }

  // ── The ledger ────────────────────────────────────────────────────────
  // Tapping the XP or credit bar opens this: the sum that makes the balance
  // (what you started with, what play added, what was spent), where the
  // spending went, a form to add or remove some with a note, and the history
  // of every award, purchase and sale made in Play mode.
  let _ledgerKind = '', _ledgerAll = false;
  // ── HUD layout (Settings) ─────────────────────────────────────────────
  // A pop-out of thin cards, one per HUD panel below the stats, in the HUD's
  // order. Drag a card by its grip, or move it with its arrows; the HUD
  // behind it redraws as the order changes. Reset puts the default back.
  // Each card also pins its panel (it sticks under the Derived Stats once
  // scrolled to) or hides it from the HUD.
  function openHudLayout() {
    closeHudLayout(true);
    const panels = Object.fromEntries(Sheet.HUD_PANELS.map(p => [p[0], p]));
    const pins = Sheet.hudMarks('pin'), hidden = Sheet.hudMarks('hide');
    const cards = Sheet.hudOrder().map(k => {
      const [, label, when] = panels[k];
      const pin = pins.includes(k), hide = hidden.includes(k);
      return `<li class="hudl-card${hide ? ' is-hidden' : ''}${pin ? ' is-pinned' : ''}" data-hud-key="${k}">
          <span class="hudl-grip" title="Drag to move" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="hudl-name">${esc(label)}${when ? `<small>${esc(when)}</small>` : ''}</span>
          ${hudMarkBtn('pin', label, pin, hide)}${hudMarkBtn('hide', label, hide)}
          <button type="button" class="hudl-move" data-hudl-move="-1" aria-label="Move ${esc(label)} up">&#9650;</button>
          <button type="button" class="hudl-move" data-hudl-move="1" aria-label="Move ${esc(label)} down">&#9660;</button>
        </li>`;
    }).join('');
    const wrap = document.createElement('div');
    wrap.className = 'hudl-backdrop';
    wrap.innerHTML = `
      <div class="hudl-pop" role="dialog" aria-modal="true" aria-labelledby="hudl-title">
        <div class="hudl-head"><h3 id="hudl-title">HUD layout</h3>
          <button type="button" class="theme-close-btn" data-hudl="close" aria-label="Close">&#x2715;</button></div>
        <p class="hudl-note">Drag a panel by its grip, or use its arrows. The pin keeps a panel under the Derived Stats once you scroll past it; the eye shows or hides it. Your name, characteristics and Derived Stats stay at the top. Tap a panel's title on the HUD to fold it.</p>
        <ol class="hudl-list">${cards}</ol>
        <div class="hudl-foot">
          <button type="button" class="btn btn-secondary btn-sm" data-hudl="reset">Reset order</button>
          <button type="button" class="btn btn-secondary btn-sm" data-hudl="reset-all" title="Order, pins, hidden panels and folds">Reset all</button>
          <button type="button" class="btn btn-primary btn-sm hudl-done" data-hudl="close">Done</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    wrap.addEventListener('click', hudLayoutClick);
    wrap.addEventListener('pointerdown', hudDragStart);
    document.addEventListener('keydown', hudLayoutKey, true);
    hudMovesState(wrap.querySelector('.hudl-list'));
    Sound.play('menu', { open: true });
    wrap.querySelector('[data-hudl="close"]').focus({ preventScroll: true });
  }
  // A card's pin or eye button. Hidden panels cannot be pinned.
  function hudMarkBtn(kind, label, on, off) {
    const I = Sheet.HUD_ICONS;
    const pin = kind === 'pin';
    const tip = pin ? (on ? `Unpin ${label}` : `Pin ${label} under the Derived Stats`) : (on ? `Show ${label} on the HUD` : `Hide ${label} from the HUD`);
    return `<button type="button" class="hudl-mark hudl-${kind}${on ? ' on' : ''}" data-hudl-mark="${kind}" aria-pressed="${on}"
      aria-label="${esc(tip)}" title="${esc(tip)}"${off ? ' disabled' : ''}>${pin ? (on ? I.pin : I.unpin) : (on ? I.eyeOff : I.eye)}</button>`;
  }
  function closeHudLayout(quiet) {
    const w = document.querySelector('.hudl-backdrop');
    if (!w) return;
    w.remove();
    document.removeEventListener('keydown', hudLayoutKey, true);
    if (!quiet) Sound.play('menu', { open: false });
  }
  function hudLayoutKey(e) {
    if (document.querySelector('.ask-backdrop')) return;   // the Reset all question takes this Escape
    if (e.key === 'Escape') { e.stopPropagation(); closeHudLayout(); }
  }
  // The top card has no Up, the bottom one no Down.
  function hudMovesState(list) {
    const items = [...list.children];
    items.forEach((li, i) => {
      li.querySelector('[data-hudl-move="-1"]').disabled = i === 0;
      li.querySelector('[data-hudl-move="1"]').disabled = i === items.length - 1;
    });
  }
  // The cards' order goes to the HUD (or, reset, the default does).
  function hudLayoutSave(list, reset) {
    Sheet.setHudOrder(reset ? null : [...list.children].map(li => li.dataset.hudKey));
    hudMovesState(list);
    if (STEPS[state.step] && STEPS[state.step].id === 'sheet' && getPlayMode() === 'play') render();
  }
  // Rearrange the cards, sliding each one that moved from where it was.
  function hudFlip(list, change) {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const was = new Map([...list.children].map(li => [li, li.getBoundingClientRect().top]));
    change();
    if (still) return;
    for (const li of list.children) {
      if (li.classList.contains('dragging')) continue;
      const dy = was.get(li) - li.getBoundingClientRect().top;
      if (!dy) continue;
      li.style.transition = 'none';
      li.style.transform = `translateY(${dy}px)`;
      void li.offsetHeight;
      li.style.transition = 'transform 0.18s ease';
      li.style.transform = '';
    }
  }
  function hudLayoutClick(e) {
    const wrap = e.currentTarget;
    if (e.target === wrap || e.target.closest('[data-hudl="close"]')) { closeHudLayout(); return; }
    const list = wrap.querySelector('.hudl-list');
    if (e.target.closest('[data-hudl="reset-all"]')) {
      askConfirm('Reset the whole HUD layout? The default order comes back, nothing is pinned or hidden, and every panel goes back to open or folded as it starts.', () => {
        Sheet.resetHud();
        if (STEPS[state.step] && STEPS[state.step].id === 'sheet' && getPlayMode() === 'play') render();
        openHudLayout();   // redrawn as it now stands
        Sound.play('toggle');
      });
      return;
    }
    if (e.target.closest('[data-hudl="reset"]')) {
      hudFlip(list, () => Sheet.HUD_PANELS.forEach(([k]) => list.appendChild(list.querySelector(`[data-hud-key="${k}"]`))));
      hudLayoutSave(list, true);
      Sound.play('toggle');
      return;
    }
    const mk = e.target.closest('[data-hudl-mark]');
    if (mk) {
      const li = mk.closest('.hudl-card'), key = li.dataset.hudKey, kind = mk.dataset.hudlMark;
      const label = (Sheet.HUD_PANELS.find(p => p[0] === key) || [])[1] || key;
      const on = !Sheet.hudMarks(kind).includes(key);
      Sheet.setHudMark(kind, key, on);
      if (kind === 'hide' && on) Sheet.setHudMark('pin', key, false);   // a hidden panel is not pinned
      const pin = Sheet.hudMarks('pin').includes(key), hide = Sheet.hudMarks('hide').includes(key);
      li.classList.toggle('is-pinned', pin);
      li.classList.toggle('is-hidden', hide);
      li.querySelector('.hudl-pin').outerHTML = hudMarkBtn('pin', label, pin, hide);
      li.querySelector('.hudl-hide').outerHTML = hudMarkBtn('hide', label, hide);
      li.querySelector(`.hudl-${kind}`).focus({ preventScroll: true });
      hudLayoutSave(list, !localStorage.getItem('sw_hud_order'));
      Sound.play('toggle');
      return;
    }
    const mv = e.target.closest('[data-hudl-move]');
    if (!mv) return;
    const li = mv.closest('.hudl-card'), up = mv.dataset.hudlMove === '-1';
    const other = up ? li.previousElementSibling : li.nextElementSibling;
    if (!other) return;
    hudFlip(list, () => list.insertBefore(up ? li : other, up ? other : li));
    hudLayoutSave(list);
    Sound.play('toggle');
    // Keep the arrow in hand, or its twin if this one just ran out of room.
    (mv.disabled ? li.querySelector(`[data-hudl-move="${up ? 1 : -1}"]`) : mv).focus({ preventScroll: true });
  }
  // Dragging by the grip: the card follows the finger, and once its middle
  // passes a neighbour's, the two change places. Near the top or bottom of
  // the list, the list scrolls.
  let _hudDrag = null;
  function hudDragStart(e) {
    const grip = e.target.closest('.hudl-grip');
    if (!grip || e.button > 0) return;
    e.preventDefault();
    const li = grip.closest('.hudl-card');
    _hudDrag = { li, list: li.parentElement, id: e.pointerId, grabY: e.clientY - li.getBoundingClientRect().top, ty: 0,
      from: [...li.parentElement.children].map(x => x.dataset.hudKey).join() };
    li.classList.add('dragging');
    li.style.transition = 'none';
    document.addEventListener('pointermove', hudDragMove);
    document.addEventListener('pointerup', hudDragEnd);
    document.addEventListener('pointercancel', hudDragEnd);
  }
  function hudDragMove(e) {
    const g = _hudDrag;
    if (!g || e.pointerId !== g.id) return;
    e.preventDefault();
    const { li, list } = g;
    const lr = list.getBoundingClientRect();
    if (e.clientY < lr.top + 32) list.scrollTop -= 10;
    else if (e.clientY > lr.bottom - 32) list.scrollTop += 10;
    const top = e.clientY - g.grabY, mid = top + li.offsetHeight / 2;
    const prev = li.previousElementSibling, next = li.nextElementSibling;
    const middle = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
    if (prev && mid < middle(prev)) hudFlip(list, () => list.insertBefore(li, prev));
    else if (next && mid > middle(next)) hudFlip(list, () => list.insertBefore(next, li));
    const natural = li.getBoundingClientRect().top - g.ty;
    g.ty = top - natural;
    li.style.transform = `translateY(${g.ty}px)`;
  }
  function hudDragEnd(e) {
    const g = _hudDrag;
    if (!g || e.pointerId !== g.id) return;
    _hudDrag = null;
    document.removeEventListener('pointermove', hudDragMove);
    document.removeEventListener('pointerup', hudDragEnd);
    document.removeEventListener('pointercancel', hudDragEnd);
    const { li, list } = g;
    li.classList.remove('dragging');
    li.style.transition = 'transform 0.15s ease';
    li.style.transform = '';
    setTimeout(() => { li.style.transition = ''; }, 200);
    if ([...list.children].map(x => x.dataset.hudKey).join() === g.from) return;
    hudLayoutSave(list);
    Sound.play('toggle');
  }

  function closeLedger() {
    const w = document.querySelector('.ledger-backdrop');
    if (w) w.remove();
    document.removeEventListener('keydown', ledgerKey, true);
    _ledgerKind = '';
  }
  function ledgerKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); closeLedger(); }
  }
  // gm: the GM reading a player's ledger at the table (st is theirs): no
  // form, and the whole history.
  function ledgerHtml(kind, st = state, gm = false) {
    const d = Engine.derive(st);
    if (!d) return '<p class="ref-p">No character yet.</p>';
    const xp = kind === 'xp';
    const play = !gm && getPlayMode() === 'play';
    const cr = n => `${Sheet.CREDIT_ICON}${fmtCr(Math.abs(n))}`;
    const amt = n => xp ? `${n}` : cr(n);
    const signed = n => (n > 0 ? '+' : n < 0 ? '&minus;' : '') + (xp ? Math.abs(n) : cr(n));
    const log = (st.ledger || []).filter(e => xp ? e.kind === 'xp' : e.kind !== 'xp');

    // The sum behind the balance.
    const balance = xp ? d.xp_remaining : d.credits_remaining;
    const start = xp ? d.starting_xp : d.starting_credits;
    const spent = xp ? d.xp_spent : d.credits_spent;
    const adj = (xp ? st.xpAdjustment : st.creditsAdjustment) || 0;
    const sumRows = [[xp ? 'Starting XP' : 'Starting credits', start, '']];
    if (xp) {
      if (adj) sumRows.push(['Awarded in play', adj, 'adj']);
      sumRows.push(['Spent', -spent, 'neg']);
    } else {
      if (spent) sumRows.push(['Spent at creation', -spent, 'neg']);
      // Play's net change, split by what the history can still account for.
      const sum = k => log.filter(e => e.kind === k).reduce((n, e) => n + (e.amount || 0), 0);
      const parts = [['Deposits', sum('deposit')], ['Withdrawals', sum('withdraw')], ['Bought in play', sum('buy')], ['Sold in play', sum('sell')]];
      let seen = 0;
      for (const [label, v] of parts) { if (v) { sumRows.push([label, v, v < 0 ? 'neg' : 'adj']); seen += v; } }
      if (adj - seen) sumRows.push(['Earlier activity, not itemised', adj - seen, adj - seen < 0 ? 'neg' : 'adj']);
    }
    const sumHtml = sumRows.map(([label, v, cls], i) =>
      `<div class="lg-sum-row ${cls}"><span>${label}</span><span>${i ? signed(v) : amt(v)}</span></div>`).join('') +
      `<div class="lg-sum-row total${balance < 0 ? ' neg' : ''}"><span>${xp ? 'XP to spend' : 'Credits'}</span><span>${balance < 0 ? '&minus;' : ''}${amt(Math.abs(balance))}</span></div>`;

    // Where it went.
    let cats;
    if (xp) {
      const trees = Engine.ownedSpecKeys(st).map(k => [(Engine.getSpec(k) || {}).name || k, treeXp(k, st)]).filter(t => t[1]);
      cats = [
        ['Characteristics', d.char_xp || 0],
        ['Skills', d.skill_xp || 0],
        ['Talents', d.talent_xp || 0, trees],
        ['Specializations', d.spec_xp || 0],
        ['Signature abilities', d.signature_xp || 0],
        ['Force powers', d.force_power_xp || 0],
      ];
    } else {
      const by = d.credits_by_cat || {};
      const bought = -log.filter(e => e.kind === 'buy').reduce((n, e) => n + (e.amount || 0), 0);
      cats = [
        ['Weapons (creation)', by.weapon || 0],
        ['Armour (creation)', by.armor || 0],
        ['Gear (creation)', by.gear || 0],
        ['Ships and vehicles (creation)', by.vehicle || 0],
        ['Bought in play', bought],
      ];
    }
    cats = cats.filter(c => c[1] > 0);
    const top = Math.max(1, ...cats.map(c => c[1]));
    const catHtml = cats.length ? cats.map(([label, v, subs]) => `
      <div class="lg-cat">
        <div class="lg-cat-row"><span>${label}</span><span>${amt(v)}</span></div>
        <div class="lg-bar"><i style="width:${Math.max(2, v / top * 100)}%"></i></div>
        ${(subs || []).map(([n, sv]) => `<div class="lg-cat-sub"><span>${esc(n)}</span><span>${amt(sv)}</span></div>`).join('')}
      </div>`).join('') : `<p class="lg-empty">Nothing spent yet.</p>`;

    // History, newest first.
    const rows = log.slice().reverse();
    const shown = _ledgerAll || gm ? rows : rows.slice(0, 25);
    const histHtml = rows.length ? shown.map(e => {
      const when = new Date(e.ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      return `<div class="lg-row">
        <span class="lg-when">${when}</span>
        <span class="lg-what">${esc(e.label)}${e.note ? `<span class="lg-note">${esc(e.note)}</span>` : ''}</span>
        <span class="lg-amt${e.amount < 0 ? ' neg' : e.amount > 0 ? ' pos' : ''}">${e.amount ? signed(e.amount) : '-'}</span>
      </div>`;
    }).join('') + (rows.length > shown.length ? `<button type="button" class="btn btn-secondary btn-sm lg-more" data-ledger-act="more">Show all ${rows.length}</button>` : '')
      : `<p class="lg-empty">${gm ? 'Nothing recorded yet.' : play ? 'Nothing recorded yet. Awards, purchases and sales made in Play mode appear here.' : 'History is kept in Play mode: awards, purchases and sales appear here once the character is in play.'}</p>`;

    const form = play ? `
      <div class="ref-sub">${xp ? 'Add or remove XP' : 'Deposit or withdraw'}</div>
      <div class="lg-form">
        <input type="number" id="ledger-amt" class="contact-input lg-in-amt" inputmode="numeric" min="0" placeholder="Amount" aria-label="Amount">
        <input type="text" id="ledger-note" class="contact-input lg-in-note" maxlength="80" placeholder="${xp ? 'What for? e.g. Session 12' : 'What for? e.g. Bounty payout'}" aria-label="Note">
        <button type="button" class="btn btn-primary btn-sm" data-ledger-act="add">${xp ? '+ Add XP' : '+ Deposit'}</button>
        <button type="button" class="btn btn-secondary btn-sm" data-ledger-act="remove">${xp ? '&minus; Remove' : '&minus; Withdraw'}</button>
      </div>` : '';

    return `
      <div class="lg-balance${balance < 0 ? ' neg' : ''}"><span class="lg-balance-val">${balance < 0 ? '&minus;' : ''}${amt(Math.abs(balance))}</span><span class="lg-balance-lbl">${xp ? 'XP to spend' : 'credits on hand'}</span></div>
      <div class="lg-sum">${sumHtml}</div>
      ${form}
      <div class="ref-sub">Where it went</div>
      ${catHtml}
      <div class="ref-sub">History</div>
      <div class="lg-hist">${histHtml}</div>
      ${rows.length ? '<p class="lg-foot">History covers changes made in Play mode, and anything taken for free while creating the character. What was bought at creation is in the totals above.</p>' : ''}`;
  }
  function openLedger(kind, focusAmount) {
    if (kind !== 'xp' && kind !== 'credits') return;
    let wrap = document.querySelector('.ledger-backdrop');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'ledger-backdrop';
      wrap.innerHTML = `
        <div class="ledger-pop" role="dialog" aria-modal="true" aria-labelledby="ledger-title">
          <div class="rule-pop-head">
            <div><span class="rule-pop-group"></span><h3 id="ledger-title"></h3></div>
            <button type="button" class="theme-close-btn" data-ledger-act="close" aria-label="Close">&#x2715;</button>
          </div>
          <div class="ledger-body"></div>
          <div class="rule-pop-foot">
            <span class="lg-rule"></span>
            <button type="button" class="btn btn-primary btn-sm" data-ledger-act="close">Done</button>
          </div>
        </div>`;
      document.body.appendChild(wrap);
      wrap.addEventListener('click', e => {
        if (e.target === wrap) { closeLedger(); return; }
        const b = e.target.closest('[data-ledger-act]');
        if (!b) return;
        const act = b.dataset.ledgerAct;
        if (act === 'close') { closeLedger(); return; }
        if (act === 'more') { _ledgerAll = true; openLedger(_ledgerKind); return; }
        const note = (($('#ledger-note') || {}).value || '').trim().slice(0, 80);
        const amtBox = $('#ledger-amt');
        if (!amtBox || !(Math.abs(parseFloat(amtBox.value)) > 0)) { if (amtBox) amtBox.focus(); return; }
        const sign = act === 'remove' ? -1 : 1;
        const k = _ledgerKind;
        if (k === 'xp') applyXpAdjust(sign, note); else applyCreditsAdjust(sign, note);
        openLedger(k);
      });
      wrap.addEventListener('keydown', e => {
        if (e.key === 'Enter' && e.target.matches && e.target.matches('#ledger-amt, #ledger-note')) {
          e.preventDefault();
          const b = wrap.querySelector('[data-ledger-act="add"]');
          if (b) b.click();
        }
      });
      document.addEventListener('keydown', ledgerKey, true);
      _ledgerAll = false;
      Sound.play('tab');
    }
    if (_ledgerKind !== kind) _ledgerAll = false;
    _ledgerKind = kind;
    wrap.querySelector('.rule-pop-group').textContent = (state.name || '').trim() || 'This character';
    wrap.querySelector('#ledger-title').textContent = kind === 'xp' ? 'XP ledger' : 'Credit ledger';
    wrap.querySelector('.lg-rule').innerHTML = Reference.link(kind === 'xp' ? 'xp' : 'gear') + ' Rules';
    const body = wrap.querySelector('.ledger-body');
    const top = body.scrollTop;
    body.innerHTML = ledgerHtml(kind);
    body.scrollTop = top;
    if (focusAmount) { const a = $('#ledger-amt'); if (a) a.focus(); }
  }
  function initLedger() {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-ledger]');
      if (b) openLedger(b.dataset.ledger);
    });
  }

  // Play mode's Contacts list on the sheet. Add/remove change the row count,
  // so they re-render; typing a name/note is handled by the delegated input
  // listener below (no re-render, so focus is kept while typing).
  // ── Destiny pool ──────────────────────────────────────────────────────
  // Roll pool throws one Force die per player and adds a token per pip: on
  // the die's twelve faces, six show one dark pip, one shows two, two show
  // one light pip and three show two (the same faces as the dice tray's).
  const FORCE_PIPS = ['D', 'D', 'D', 'D', 'D', 'D', 'DD', 'L', 'L', 'LL', 'LL', 'LL'];
  // At a table the pool is the table's: a flip or a roll goes to the cloud,
  // and comes back to every HUD from there.
  function tableDestinyAct(btn, v) {
    const act = btn.dataset.destiny;
    const p = v.shared.state.destiny || { light: 0, dark: 0 };
    const l = +p.light || 0, d = +p.dark || 0;
    let job;
    if (act === 'tflip') job = Cloud.table.flipDestiny().then(ok => { if (ok) Sound.play('flip'); });
    else if (act === 'roll') {
      let L = 0, D = 0;
      const n = Math.max(1, +btn.dataset.players || 1);
      for (let i = 0; i < n; i++) for (const c of FORCE_PIPS[Math.floor(Math.random() * FORCE_PIPS.length)]) { if (c === 'L') L++; else D++; }
      job = Cloud.table.setDestiny(Math.min(20, L), Math.min(20 - Math.min(20, L), D)).then(() => Sound.play('tokens', { n: L + D }));
    } else if (act === 'add') job = Cloud.table.setDestiny(l + (btn.dataset.side === 'D' ? 0 : 1), d + (btn.dataset.side === 'D' ? 1 : 0));
    else if (act === 'clear') job = Cloud.table.setDestiny(0, 0);
    else return;
    job.catch(err => askNotice((err && err.message) || String(err)));
  }
  function destinyAct(btn) {
    const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
    if (tv && tv.table) { tableDestinyAct(btn, tv); return; }
    if (!Array.isArray(state.destiny)) state.destiny = [];
    const pool = state.destiny;
    const act = btn.dataset.destiny;
    let flipped = -1, rolled = false;
    if (act === 'flip') {
      const i = +btn.dataset.i;
      if (!(i >= 0 && i < pool.length)) return;
      pool[i] = pool[i] === 'D' ? 'L' : 'D';
      flipped = i;
    } else if (act === 'add') {
      if (pool.length >= 20) return;
      pool.push(btn.dataset.side === 'D' ? 'D' : 'L');
      flipped = pool.length - 1;
    } else if (act === 'clear') {
      pool.length = 0;
    } else if (act === 'players') {
      state.destinyPlayers = Math.max(1, Math.min(8, (state.destinyPlayers || 4) + (+btn.dataset.d || 0)));
    } else if (act === 'roll') {
      const out = [];
      for (let p = 0; p < (state.destinyPlayers || 4); p++)
        out.push(...FORCE_PIPS[Math.floor(Math.random() * FORCE_PIPS.length)].split(''));
      out.sort((a, b) => (a === 'D') - (b === 'D'));   // light side first
      state.destiny = out.slice(0, 20);
      rolled = true;
    } else return;
    if (flipped >= 0) Sound.play('flip');
    else if (rolled) { Sound.play('tokens', { n: state.destiny.length }); setTimeout(() => droidSayFirst(['destiny-tip', 0.3], ['destiny', 0.4]), 900); }
    else Sound.play('toggle');
    saveState();
    renderSheet();
    const tokens = [...document.querySelectorAll('#step-content .destiny-token')].filter(t => t.offsetParent);
    if (flipped >= 0 && tokens[flipped]) tokens[flipped].classList.add('flip');
    if (rolled) tokens.forEach((t, j) => { t.style.setProperty('--d', j); t.classList.add('roll-in'); });
  }

  // ── Opening crawl player ──────────────────────────────────────────────
  // A full-screen canvas: a blue line of introduction, then the episode,
  // title and story in yellow, tilted back and drifting up into the stars.
  // Drawn line by line with the perspective worked out here (each line is
  // shrunk and raised by its distance), so it looks the same in every
  // browser. Tap Skip or press Escape to leave; reduced-motion users get the
  // text standing still.
  function playCrawl(content) {
    if (document.querySelector('.crawl-overlay')) return;
    const ov = document.createElement('div');
    ov.className = 'crawl-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-label', 'Opening crawl');
    const paras = String(content.text || '').split(/\n\s*\n/).map(p => p.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ov.innerHTML = `<canvas class="crawl-canvas" aria-hidden="true"></canvas>
      <div class="crawl-sr">${esc(content.intro)} Episode ${esc(content.episode)}. ${esc(content.title)}. ${paras.map(esc).join(' ')}</div>
      <button class="crawl-skip" type="button">Skip &#10005;</button>`;
    document.body.appendChild(ov);
    Sound.play('crawl');
    let done = false, raf = 0;
    const close = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey, true);
      ov.classList.add('closing');
      setTimeout(() => ov.remove(), 400);
    };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
    document.addEventListener('keydown', onKey, true);
    ov.querySelector('.crawl-skip').addEventListener('click', close);
    ov.querySelector('.crawl-skip').focus();
    if (still) { ov.classList.add('still'); return; }

    const canvas = ov.querySelector('.crawl-canvas');
    const ctx = canvas.getContext('2d');
    const BODY = '700 {px}px "Franklin Gothic Medium", "Arial Narrow", "Helvetica Neue", Arial, sans-serif';
    let w = 0, h = 0, dpr = 1, stars = [], lines = [], lineH = 0, colW = 0, base = 0, blockH = 0;
    const layout = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.width = Math.round(ov.clientWidth * dpr);
      h = canvas.height = Math.round(ov.clientHeight * dpr);
      stars = Array.from({ length: 260 }, () => [Math.random() * w, Math.random() * h, Math.random() < 0.15 ? 1.6 : 0.9, 0.35 + Math.random() * 0.65]);
      colW = Math.min(w * 0.9, h * 0.95, 820 * dpr);
      base = colW / 16.5;
      lineH = base * 1.36;
      // Lines: [text, x offsets per word or null, font scale, centred]
      lines = [];
      const push = (text, scale, centred) => lines.push({ text, scale, centred, words: null });
      push('Episode ' + content.episode, 0.95, true);
      push('', 1, true);
      push(String(content.title || '').toUpperCase(), 1.5, true);
      push('', 1, true);
      ctx.font = BODY.replace('{px}', base);
      const space = ctx.measureText(' ').width;
      paras.forEach((p, pi) => {
        const words = p.split(' ');
        let row = [];
        let rowW = 0;
        const flush = last => {
          if (!row.length) return;
          const ws = row.map(t => ctx.measureText(t).width);
          const used = ws.reduce((a, b) => a + b, 0);
          const gap = last || row.length < 2 ? space : (colW - used) / (row.length - 1);
          let x = -colW / 2;
          const pos = ws.map(wd => { const at = x; x += wd + gap; return at; });
          lines.push({ text: row.join(' '), scale: 1, centred: false, words: row.slice(), pos });
          row = []; rowW = 0;
        };
        for (const word of words) {
          const ww = ctx.measureText(word).width;
          if (row.length && rowW + space + ww > colW) flush(false);
          rowW += (row.length ? space : 0) + ww;
          row.push(word);
        }
        flush(true);
        if (pi < paras.length - 1) push('', 1, true);
      });
      blockH = lines.length * lineH;
    };
    layout();
    const onResize = () => { if (!done) layout(); };
    window.addEventListener('resize', onResize);

    const INTRO_MS = 3600, GAP_MS = 900, FADE_END = 0.24;
    const t0 = performance.now();
    const frame = now => {
      if (done) { window.removeEventListener('resize', onResize); return; }
      const ms = now - t0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      for (const [x, y, r, a] of stars) {
        ctx.globalAlpha = a;
        ctx.fillStyle = '#fff';
        ctx.fillRect(x, y, r * dpr, r * dpr);
      }
      ctx.globalAlpha = 1;
      if (ms < INTRO_MS) {
        // The blue line of introduction fades in, holds and fades out.
        const a = Math.min(1, ms / 700, (INTRO_MS - ms) / 700);
        ctx.globalAlpha = Math.max(0, a);
        ctx.fillStyle = '#4bd5ee';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = BODY.replace('{px}', Math.round(Math.min(w, h) * 0.042)).replace('700', '400');
        const words = String(content.intro).split(' ');
        const half = Math.ceil(words.length / 2);
        const fs = Math.min(w, h) * 0.042;
        ctx.fillText(words.slice(0, half).join(' '), w / 2, h / 2 - fs * 0.7);
        ctx.fillText(words.slice(half).join(' '), w / 2, h / 2 + fs * 0.7);
        ctx.globalAlpha = 1;
      } else if (ms > INTRO_MS + GAP_MS) {
        // The crawl: a tilted plane running from the bottom of the screen to
        // a horizon near the top. A line `d` up the plane is drawn at scale
        // k = E / (E + d), so it shrinks and rises as it drifts away.
        const E = h * 0.6, horizon = h * 0.14, bottom = h * 1.02;
        const travel = (ms - INTRO_MS - GAP_MS) / 1000 * lineH * 1.45;
        ctx.fillStyle = '#ffe81f';
        ctx.textBaseline = 'alphabetic';
        lines.forEach((ln, i) => {
          const d = travel - i * lineH;   // the episode line enters first and leads the way
          if (d < 0 || !ln.text) return;
          const k = E / (E + d);
          if (k < FADE_END - 0.04) return;
          const y = horizon + (bottom - horizon) * k;
          ctx.globalAlpha = Math.max(0, Math.min(1, (k - (FADE_END - 0.04)) / 0.12));
          const px = base * ln.scale * k;
          ctx.font = BODY.replace('{px}', px.toFixed(2));
          if (ln.centred || !ln.words) {
            ctx.textAlign = 'center';
            ctx.fillText(ln.text, w / 2, y);
          } else {
            ctx.textAlign = 'left';
            ln.words.forEach((wd, j) => ctx.fillText(wd, w / 2 + ln.pos[j] * k, y));
          }
        });
        ctx.globalAlpha = 1;
        // Once the last line has faded out at the horizon, the crawl is over.
        const lastD = travel - (lines.length - 1) * lineH;
        if (lastD > 0 && E / (E + lastD) < FADE_END - 0.04) { close(); return; }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }

  function addContact() {
    if (!state.contacts) state.contacts = [];
    const id = genId();
    state.contacts.push({ id, name: '', note: '' });
    Sheet.toggleCard('contact:' + id);   // a new contact opens, ready for its notes
    saveState(); render();
  }
  function removeContact(id) {
    state.contacts = (state.contacts || []).filter(c => c.id !== id);
    saveState(); render();
  }

  // In-app confirmation. Native confirm() looks wrong on mobile and, worse,
  // browsers let a page's dialogs be suppressed after a few of them: every
  // later confirm() then returns false with nothing shown, so buying or
  // selling anything would silently do nothing. Asking in the page instead
  // keeps these prompts under our control.
  // Questions and notices arrive as comm-link transmissions: a header naming
  // the channel with a blinking light and signal bars, a burst of static as
  // the box opens, the message resolving out of it, and the box folding to a
  // line as it signs off (see "Transmissions" in style.css).
  const TX_BANDS = ['SUBSPACE', 'HOLONET', 'COMLINK', 'ENCRYPTED', 'SHORTWAVE'];
  let _txCount = 0;
  function transmission(label, message, actsHtml) {
    const n = ++_txCount;
    const ch = String(1 + Math.floor(Math.random() * 24)).padStart(2, '0');
    const band = TX_BANDS[Math.floor(Math.random() * TX_BANDS.length)];
    const wrap = document.createElement('div');
    wrap.className = 'ask-backdrop';
    wrap.innerHTML = `
      <div class="ask-box tx-box" role="alertdialog" aria-modal="true" aria-labelledby="tx-h-${n}" aria-describedby="tx-m-${n}">
        <div class="tx-head">
          <span class="tx-dot" aria-hidden="true"></span>
          <span class="tx-label" id="tx-h-${n}">${label}</span>
          <span class="tx-chan" aria-hidden="true">CH ${ch} &middot; ${band}</span>
          <span class="tx-signal" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        </div>
        <div class="ask-msg" id="tx-m-${n}"></div>
        <div class="ask-acts">${actsHtml}</div>
        <span class="tx-static" aria-hidden="true"></span>
      </div>`;
    wrap.querySelector('.ask-msg').textContent = message;   // newlines kept by CSS
    document.body.appendChild(wrap);
    Sound.play('comm');
    // Signing off: the box folds to a line and fades, then goes.
    wrap.signOff = () => {
      if (wrap.classList.contains('tx-out')) return;
      wrap.classList.add('tx-out');
      setTimeout(() => wrap.remove(), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200);
    };
    return wrap;
  }

  function askConfirm(message, onYes) {
    const wrap = transmission('Incoming transmission', message, `
          <button class="btn btn-secondary btn-sm" data-ask="no">Cancel</button>
          <button class="btn btn-primary btn-sm" data-ask="yes">Confirm</button>`);
    const close = () => { wrap.signOff(); document.removeEventListener('keydown', onKey, true); };
    const yes = () => { close(); onYes(); };
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Enter') { e.preventDefault(); yes(); }
    }
    document.addEventListener('keydown', onKey, true);
    wrap.addEventListener('click', e => {
      if (e.target === wrap || e.target.closest('[data-ask="no"]')) close();
      else if (e.target.closest('[data-ask="yes"]')) yes();
    });
    wrap.querySelector('[data-ask="yes"]').focus();
  }

  // askConfirm with more than one way to say yes: choices [{label, fn,
  // primary}]. Cancel always closes it.
  function askChoice(message, choices) {
    const wrap = transmission('Incoming transmission', message,
      '<button class="btn btn-secondary btn-sm" data-ask="no">Cancel</button>' +
      choices.map((ch, i) => `<button class="btn ${ch.primary ? 'btn-primary' : 'btn-secondary'} btn-sm" data-ask-i="${i}">${esc(ch.label)}</button>`).join(''));
    const close = () => { wrap.signOff(); document.removeEventListener('keydown', onKey, true); };
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
    document.addEventListener('keydown', onKey, true);
    wrap.addEventListener('click', e => {
      if (e.target === wrap || e.target.closest('[data-ask="no"]')) { close(); return; }
      const b = e.target.closest('[data-ask-i]');
      if (b) { close(); choices[+b.dataset.askI].fn(); }
    });
    const first = wrap.querySelector('.btn-primary') || wrap.querySelector('[data-ask-i]');
    if (first) first.focus();
  }

  // Same reason askConfirm exists: a browser told to stop showing this page's
  // dialogs makes alert() a no-op, and the message the player needed never
  // appears. Anything worth interrupting for gets shown in the page instead.
  function askNotice(message) {
    const wrap = transmission('Message received', message, `
          <button class="btn btn-primary btn-sm" data-ask="ok">OK</button>`);
    const close = () => { wrap.signOff(); document.removeEventListener('keydown', onKey, true); };
    function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); close(); }
    }
    document.addEventListener('keydown', onKey, true);
    wrap.addEventListener('click', e => {
      if (e.target === wrap || e.target.closest('[data-ask="ok"]')) close();
    });
    wrap.querySelector('[data-ask="ok"]').focus();
  }

  function fmtCr(n) {
    const neg = n < 0;
    const s = Math.abs(Math.round(n)).toLocaleString('en-US');
    return (neg ? '-' : '') + s;
  }
  const crWords = n => `${fmtCr(n)} credit${Math.round(n) === 1 ? '' : 's'}`;

  function renderStep() {
    const content = $('#step-content');
    content.innerHTML = '';
    const fns = { game: renderGame, species: renderSpecies, career: renderCareer,
                  spec: renderSpec, skills: renderSkills, oms: renderOMS, chars: renderChars,
                  talents: renderTalents, details: renderDetails, equip: renderEquip,
                  vehicle: renderVehicle, sheet: renderSheet, reference: renderReference,
                  market: renderMarket, 'play-gear': renderPlayGear,
                  'play-fleet': renderPlayFleet, companions: renderCompanions,
                  crafting: renderCrafting, force: renderForcePowers, social: renderSocial, map: renderMapPage, jobs: renderJobsPage, campaign: renderCampaignPage,
                  'gm-campaign': renderGmCampaign, 'gm-table': renderGmTab, 'gm-dossiers': renderGmTab, 'gm-jobs': renderGmTab, 'gm-adventure': renderGmTab,
                  'gm-logistics': renderGmLogistics, 'gm-holonet': renderGmHolonet, 'gm-map': renderGmMap,
                  'gm-encounter': renderGmTab, 'gm-adversaries': renderGmTab, review: renderReview };
    // The sheet a GM was reading closes when they leave the Campaign tab.
    if (STEPS[state.step].id !== 'gm-campaign' && _tb.sheet && $('#table-modal') && $('#table-modal').classList.contains('hidden')) closeTableSheet();
    // The HoloNet goes back to being a pop-up away from its tab.
    if (STEPS[state.step].id !== 'gm-holonet' && typeof Holonet !== 'undefined') Holonet.mount(null);
    fns[STEPS[state.step].id]();
    // A galaxy map left filling the screen goes with its page.
    if (typeof StarMap !== 'undefined') StarMap.shut(true);
    playSubnav();
  }

  // ── Step: Game ─────────────────────────────────────────────────────────────
  const MECH_META = {
    obligation: { label: 'Obligation' },
    duty:       { label: 'Duty' },
    morality:   { label: 'Morality' },
  };
  const NATIVE_MECH = { eote: 'obligation', aor: 'duty', fad: 'morality' };

  function renderGame() {
    const c = $('#step-content');
    c.innerHTML = `
      <div class="step-header"><h2>Choose Your Game</h2>
        <p>Pick the game line you are playing: Edge of the Empire, Age of Rebellion or Force and Destiny. It decides which careers you can take and whether your character carries Obligation, Duty or Morality. The Clone Wars era careers, Clone Soldier and Jedi, are offered under any of the three.</p></div>
      <div class="game-cards" id="game-cards"></div>
      <div id="mechanic-override"></div>
      <div id="knight-box"></div>`;

    for (const [id, g] of Object.entries(GAMES)) {
      const sel = state.game === id;
      const card = document.createElement('div');
      card.className = `game-card ${g.color}${sel ? ' selected' : ''}`;
      card.innerHTML = `
        <h2>${g.name}</h2>
        <p>${g.desc}</p>
        <div class="career-list">${g.careers.map(c => `<span>${c}</span>`).join('')}</div>
        <div style="margin-top:12px;font-size:0.75rem;color:var(--muted)">
          Mechanic: <strong style="color:var(--text)">${g.mechanic}</strong></div>`;
      card.addEventListener('click', () => {
        if (state.game !== id) {
          state.game = id; state.mechanic = null; state.careerKey = null;
          state.specKey = null; state.freeCareerSkillPicks = []; state.specBonusSkillPicks = [];
          clearExtraSpecs();   // a different game line means a different set of trees
        }
        applyTheme(GAME_SKIN[id]);
        saveState(); render();
      });
      $('#game-cards').appendChild(card);
    }
    renderMechanicOverride();
    renderKnight();
  }

  // Knight-level play: an optional, more experienced start (Force and Destiny
  // Core, p.104). The lightsaber is a free line on the Equipment step.
  const KNIGHT_SABER = 'LTSABERBASIC';
  function syncKnightSaber() {
    const bag = (state.equipment = state.equipment || { weapon: {}, armor: {}, gear: {} }).weapon || (state.equipment.weapon = {});
    const want = !!state.knightLevel && state.knightGear === 'saber';
    const line = bag[KNIGHT_SABER];
    if (want && !line) bag[KNIGHT_SABER] = { qty: 1, free: true, carry: true, show: true, equip: false, knight: true };
    else if (!want && line && line.knight) delete bag[KNIGHT_SABER];
  }
  function renderKnight() {
    const host = $('#knight-box');
    if (!host) return;
    if (!state.game) { host.innerHTML = ''; return; }
    const on = !!state.knightLevel, saber = state.knightGear === 'saber';
    const pill = (attr, val, label, active) => `<span class="arch-pill${active ? ' active' : ''}" ${attr}="${val}">${label}</span>`;
    host.innerHTML = `
      <div class="form-group" style="margin-top:18px">
        <div class="form-section-title">Starting Level</div>
        <p class="oms-note">Knight-level play starts everyone as seasoned characters. It comes from Force and Destiny (Core, p.104) and is the group's choice, with the GM.</p>
        <div class="arch-pills" id="knight-pills">${pill('data-knight', '0', 'Standard', !on)}${pill('data-knight', '1', 'Knight-level', on)}</div>
        ${on ? `
        <p class="oms-note" style="margin-top:12px">+${Engine.KNIGHT_XP} starting XP, none of it for characteristics. Skills may be trained to rank 3 instead of 2. Then one of:</p>
        <div class="arch-pills" id="knight-gear">${pill('data-kgear', 'credits', `${fmtCr(Engine.KNIGHT_CREDITS)} credits of starting gear`, !saber)}${pill('data-kgear', 'saber', 'A basic lightsaber', saber)}</div>` : ''}
      </div>`;
    host.querySelector('#knight-pills').addEventListener('click', e => {
      const p = e.target.closest('[data-knight]');
      if (!p) return;
      state.knightLevel = p.dataset.knight === '1';
      if (state.knightLevel && !state.knightGear) state.knightGear = 'credits';
      syncKnightSaber();
      if (!state.knightLevel) trimSkillPurchases();
      saveState(); render();
    });
    const gear = host.querySelector('#knight-gear');
    if (gear) gear.addEventListener('click', e => {
      const p = e.target.closest('[data-kgear]');
      if (!p) return;
      state.knightGear = p.dataset.kgear;
      syncKnightSaber();
      saveState(); render();
    });
  }

  // A mixed-line party can agree to share one campaign mechanic instead of running all
  // three at once (an officially supported option). This selector lets a character run on
  // a mechanic other than its game line's default, e.g. a Force and Destiny PC on Obligation.
  function renderMechanicOverride() {
    const host = $('#mechanic-override');
    if (!host) return;
    if (!state.game) { host.innerHTML = ''; return; }
    const native = NATIVE_MECH[state.game];
    const active = Engine.activeMechanic(state);
    const pills = Object.keys(MECH_META).map(m =>
      `<span class="arch-pill${m === active ? ' active' : ''}" data-mech="${m}">${MECH_META[m].label}${m === native ? ' <em style="font-style:normal;opacity:0.65">(default)</em>' : ''}</span>`
    ).join('');
    const plus = Engine.canAddMorality(state);
    host.innerHTML = `
      <div class="form-group" style="margin-top:8px">
        <div class="form-section-title">Campaign Mechanic</div>
        <p style="margin:4px 0 12px;font-size:0.82rem;color:var(--muted)">Your line uses <strong>${MECH_META[native].label}</strong> by default. For a mixed-line party that wants everyone on one mechanic, choose a different one here.${active !== native ? ` This character will use the <strong>${MECH_META[active].label}</strong> rules for session events and the starting-resource tradeoff.` : ''}</p>
        <div class="arch-pills" id="mech-pills">${pills}${plus ? moralityPill() : ''}</div>
        ${plus ? `<p style="margin:10px 0 0;font-size:0.78rem;color:var(--muted)">You have a Force rating, so + Morality runs alongside your ${MECH_META[active].label}.</p>` : ''}
      </div>`;
    $('#mech-pills').addEventListener('click', e => {
      const pill = e.target.closest('.arch-pill');
      if (!pill) return;
      if (pill.matches('[data-morality-on]')) { flipMorality(); render(); return; }
      state.mechanic = pill.dataset.mech === native ? null : pill.dataset.mech;   // store null when it matches native
      saveState(); render();
    });
  }
  // "+ Morality" (Engine.canAddMorality): a pill in Creation, a switch in
  // Settings.
  function moralityPill() {
    return `<span class="arch-pill${state.moralityOn !== false ? ' active' : ''}" data-morality-on role="button" tabindex="0" aria-pressed="${state.moralityOn !== false}">+ Morality</span>`;
  }
  function moralityRow() {
    return `
          <div class="fx-row">
            <div class="fx-row-text"><span class="fx-row-name">+ Morality</span><span class="fx-row-note">Runs alongside your Obligation or Duty, for a character with a Force rating</span></div>
            ${Sabers.switchHtml(state, { on: state.moralityOn !== false, label: '+ Morality', attrs: 'data-morality-on' })}
          </div>`;
  }
  function flipMorality() {
    state.moralityOn = state.moralityOn === false;
    Sound.play(Sabers.flipSound(state.moralityOn));
    saveState();
  }

  // ── Species ability parser ────────────────────────────────────────────────
  function parseSpeciesCard(sp) {
    const skills = [], talents = [], named = [];

    // Talents: "one rank in the X talent" -- search ALL entries
    for (const ab of sp.special_abilities) {
      const re = /one rank[s]? in the ([\w ]+?) talent/gi;
      let m;
      while ((m = re.exec(ab)) !== null) {
        const t = m[1].trim();
        if (!talents.includes(t)) talents.push(t);
      }
    }

    // Skills: "one rank in X" from first entry only, X starts uppercase, not a talent ref
    const firstText = (sp.special_abilities[0] || '').replace(/^Special Abilities:\s*/i, '');
    const skRe = /one rank[s]? in (?:either )?((?!the )[A-Z][\w ()]+?)(?=\s+(?:or|and)\s+one|\s*[.,]|\s+[Tt]hey|\s+[Cc]haracters|\s+[Dd]uring|\s+at\s+|$)/g;
    let m;
    while ((m = skRe.exec(firstText)) !== null) {
      let sk = m[1].trim();
      // Absorb "or Y" alternative if it follows and is NOT "or one rank in"
      const after = firstText.slice(m.index + m[0].length);
      const orAlt = after.match(/^\s+or\s+((?!one\s)[A-Z][\w ()]+?)(?=\s*[.,]|\s+[Tt]hey|\s+[Cc]haracters|$)/);
      if (orAlt) sk += ' or ' + orAlt[1].trim();
      if (!/talent/i.test(sk) && !skills.includes(sk)) skills.push(sk);
    }

    // Named abilities: entries 2+ use "Name: description" format
    for (let i = 1; i < sp.special_abilities.length; i++) {
      const ab = sp.special_abilities[i];
      const colon = ab.indexOf(':');
      if (colon > 0 && colon < 60) named.push(ab.slice(0, colon).trim());
    }

    return { skills, talents, named };
  }

  // The pick between a species' kinds, on its card and, for a character who
  // still owes it, on Play's Skills tab.
  function subspeciesPills(sp, cur) {
    return `<div class="arch-pills sp-sub" role="group" aria-label="${esc(sp.name)} subspecies">${sp.subspecies.map(x =>
      `<button type="button" class="arch-pill${x.key === cur ? ' active' : ''}" data-subspecies="${esc(x.key)}" aria-pressed="${x.key === cur}">${esc(x.label)}</button>`).join('')}</div>`;
  }

  // A subspecies by name, opening its full text, and what it gives in short.
  function subspeciesName(sp, x) {
    return tipLink('ability', x.special_abilities[0].split(':')[0], sp.key, esc(x.label));
  }
  function subspeciesGains(sp, x) {
    const { skills, talents, named } = parseSpeciesCard(x);
    return [...skills.map(s => tipLink('skill', s) + ' 1'), ...talents.map(t => tipLink('talent', t) + ' 1'),
      ...named.map(n => tipLink('ability', n, sp.key))].join(', ');
  }
  function subspeciesOwedHtml() {
    if (Engine.subspeciesChosen(state)) return '';
    const sp = Engine.getSpecies(state.speciesKey);
    return `<div class="skills-section" id="subspecies-host" style="margin-bottom:20px">
        <h3>${esc(sp.name)} Subspecies: <span>choose below</span></h3>
        <p style="margin:0 0 10px;font-size:0.78rem;color:var(--muted)">Pick which kind you are. ${sp.subspecies.map(x =>
          `${subspeciesName(sp, x)} gives ${subspeciesGains(sp, x)}`).join('; ')}.</p>
        ${subspeciesPills(sp, null)}
      </div>`;
  }

  // ── Step: Species ─────────────────────────────────────────────────────────
  function renderSpecies() {
    const c = $('#step-content');
    const bookOptions = getAllBooks().map(b =>
      `<option value="${b}"${_spBook === b ? ' selected' : ''}>${b}</option>`
    ).join('');
    const archPills = ARCHETYPES.map(a =>
      `<button class="arch-pill${_spArchetypes.has(a.key) ? ' active' : ''}" data-arch="${a.key}">
        ${a.label}${a.abbr ? ` <span class="arch-abbr">[${a.abbr}]</span>` : ''}
      </button>`
    ).join('');

    c.innerHTML = `
      <div class="step-header"><h2>Choose Your Species</h2>
        <p>Your species sets your starting characteristics, wound and strain thresholds, starting XP and any special abilities.</p></div>
      <div class="filter-bar">
        <input type="search" id="sp-search" placeholder="Search species..." value="${($('#sp-search') || {value:''}).value || ''}">
        <select id="sp-book">
          <option value="">All Books</option>
          ${bookOptions}
        </select>
      </div>
      <div class="arch-pills" id="sp-arch">${archPills}</div>
      <div class="species-grid" id="sp-grid"></div>`;

    function draw() {
      const grid = $('#sp-grid');
      const search = ($('#sp-search').value || '').toLowerCase();
      grid.innerHTML = '';

      const list = SW.species.filter(sp => {
        if (sp.homebrew) return false;
        if (search && !sp.name.toLowerCase().includes(search)) return false;
        if (_spBook) {
          const spBooks = (sp.sources || []).map(sourceBookName);
          if (!spBooks.includes(_spBook)) return false;
        }
        if (_spArchetypes.size > 0 && !_spArchetypes.has(getArchetype(sp))) return false;
        return true;
      });

      if (!list.length) { grid.innerHTML = '<div class="empty-state">No species match these filters.</div>'; return; }

      for (const sp of list) {
        const sel = state.speciesKey === sp.key;
        const card = document.createElement('div');
        card.className = `species-card${sel ? ' selected' : ''}`;
        const pips = Engine.CHAR_STATS.map(st =>
          `<div class="char-pip"><abbr title="${st}">${Engine.CHAR_ABBR[st]}</abbr><strong>${sp[st] ?? '?'}</strong></div>`
        ).join('');
        const { skills, talents, named } = parseSpeciesCard(sp);
        // Skills may be "Coordination or Negotiation": make each word a tip-link
        function skillTips(skillStr) {
          return skillStr.split(/\s+or\s+/).map(s => tipLink('skill', s.trim())).join(' or ') + ' 1';
        }
        const statRows = [
          `<div><span class="sp-key">Wound Threshold</span><span class="sp-val">${sp.wound_threshold} + ${sp.wound_threshold_stat || 'Brawn'}</span></div>`,
          `<div><span class="sp-key">Strain Threshold</span><span class="sp-val">${sp.strain_threshold} + ${sp.strain_threshold_stat || 'Willpower'}</span></div>`,
          `<div><span class="sp-key">Starting XP</span><span class="sp-val">${sp.starting_xp}</span></div>`,
          skills.length  ? `<div><span class="sp-key">Skills</span><span class="sp-val">${skills.map(skillTips).join(', ')}</span></div>` : '',
          talents.length ? `<div><span class="sp-key">Talents</span><span class="sp-val">${talents.map(t => tipLink('talent', t) + ' 1').join(', ')}</span></div>` : '',
          named.length   ? `<div><span class="sp-key">Abilities</span><span class="sp-val">${named.map(n => tipLink('ability', n, sp.key)).join(', ')}</span></div>` : '',
          // What every kind shares, then each subspecies and what it brings.
          sp.subspecies && sp.special_abilities.length ? `<div><span class="sp-key">Abilities</span><span class="sp-val">${tipLink('ability', 'Special Abilities', sp.key)}</span></div>` : '',
          ...(sp.subspecies || []).map(x => `<div><span class="sp-key">${subspeciesName(sp, x)}</span><span class="sp-val">${subspeciesGains(sp, x)}</span></div>`),
        ].join('');
        card.innerHTML = `
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">
            <h3 style="margin:0">${sp.name}</h3>
          </div>
          <div class="char-pips">${pips}</div>
          <div class="sp-stats">${statRows}</div>
          ${sp.subspecies ? subspeciesPills(sp, sel ? state.subspeciesKey : null) : ''}`;
        card.addEventListener('click', e => {
          const prev = state.speciesKey, prevSub = state.subspeciesKey;
          const pill = e.target.closest('[data-subspecies]');
          state.speciesKey = sp.key;
          if (pill) state.subspeciesKey = pill.dataset.subspecies;
          else if (prev !== sp.key) state.subspeciesKey = null;
          if (prev !== sp.key) {
            state.characteristics = {
              brawn: sp.brawn, agility: sp.agility, intellect: sp.intellect,
              cunning: sp.cunning, willpower: sp.willpower, presence: sp.presence,
            };
          }
          if (prev !== sp.key || prevSub !== state.subspeciesKey) {
            // The old species' skill choices mean nothing to the new one, and
            // its fixed ranks may now crowd out picks or purchases.
            state.speciesSkillPicks = {};
            dropOverflowingPicks();
            trimSkillPurchases();
          }
          saveState();
          draw();
          renderNav(); renderHeaderXp();
        });
        grid.appendChild(card);
      }
    }

    draw();
    $('#sp-search').addEventListener('input', draw);
    $('#sp-book').addEventListener('change', e => { _spBook = e.target.value; draw(); });
    $('#sp-arch').addEventListener('click', e => {
      const pill = e.target.closest('[data-arch]');
      if (!pill) return;
      const key = pill.dataset.arch;
      if (_spArchetypes.has(key)) _spArchetypes.delete(key);
      else _spArchetypes.add(key);
      pill.classList.toggle('active', _spArchetypes.has(key));
      draw();
    });
    initTipListeners($('#sp-grid'));
  }

  // ── Step: Career ──────────────────────────────────────────────────────────
  function renderCareer() {
    const c  = $('#step-content');
    const g  = GAMES[state.game];
    c.innerHTML = `
      <div class="step-header"><h2>Choose Your Career</h2>
        <p>Your career is your role in the crew. It gives you its career skills, listed on each card, which cost less XP to train, and you pick ${Engine.careerPickCount(state)} of them to start at rank 1.</p></div>
      <div class="career-grid" id="career-grid"></div>`;

    const grid = $('#career-grid');
    const own = SW.careers.filter(ca => g && g.careers.includes(ca.name));
    const era = g ? SW.careers.filter(ca => ERA_CAREERS.includes(ca.name)) : [];

    for (const ca of own.concat(era)) {
      const isEra = era.includes(ca);
      if (isEra && ca === era[0]) {
        const head = document.createElement('div');
        head.className = 'career-era';
        head.innerHTML = `<h3>Clone Wars era</h3>
          <p>Two careers from the Clone Wars books, Rise of the Separatists and Collapse of the Republic. They are built to sit beside any game line, so your character keeps the mechanic chosen on the Game step. Check with your GM that the campaign uses them.</p>`;
        grid.appendChild(head);
      }
      const sel = state.careerKey === ca.key;
      const card = document.createElement('div');
      card.className = `career-card${sel ? ' selected' : ''}`;
      const tags = (ca.career_skill_keys || []).map(k => {
        const name = skillName(k);
        return `<span class="skill-tag" data-tip-type="skill" data-tip-name="${name}">${name}</span>`;
      }).join('');
      const blurb = CAREER_BLURBS[ca.key] || '';
      card.innerHTML = `
        <span class="game-badge badge-${isEra ? 'era' : state.game}">${isEra ? 'Clone Wars era' : g ? g.name : ''}</span>
        <h3>${ca.name}</h3>
        ${blurb ? `<p class="career-blurb">${blurb}</p>` : ''}
        <div class="skill-tags">${tags}</div>`;
      card.addEventListener('click', () => {
        if (state.careerKey !== ca.key) {
          state.careerKey = ca.key; state.specKey = null; state.freeCareerSkillPicks = []; state.specBonusSkillPicks = [];
          clearExtraSpecs();   // extras were priced against the old career
          pruneSpeciesPicks(); // a non-career species pick may now be a career skill
        }
        saveState(); renderStep(); renderNav();
      });
      grid.appendChild(card);
    }
    initTipListeners(grid);
  }

  // ── Step: Specialization ──────────────────────────────────────────────────
  function renderSpec() {
    const c      = $('#step-content');
    const career = Engine.getCareer(state.careerKey);
    c.innerHTML = `
      <div class="step-header"><h2>Choose Your Starting Specialization</h2>
        <p>Your specialization adds 4 more career skills, ${Engine.specPickCount(state)} of which start at rank 1, and opens its
        talent tree. This first one is free and is the only one that gives free skill ranks. More can be
        bought later from the <strong>Talents</strong> tab, for 10 XP times the number you would then own.</p></div>
      <div class="filter-bar">
        <input type="search" id="spec-search" placeholder="Filter specializations...">
        <label style="display:flex;align-items:center;gap:6px;font-size:0.82rem;color:var(--muted);white-space:nowrap;cursor:pointer">
          <input type="checkbox" id="career-only" checked> Career only
        </label>
      </div>
      <div class="spec-grid" id="spec-grid"></div>`;

    function draw() {
      const grid = $('#spec-grid');
      const filter     = ($('#spec-search').value || '').toLowerCase();
      const careerOnly = $('#career-only').checked;
      const cName      = career ? career.name : '';
      grid.innerHTML   = '';

      const list = SW.specializations.filter(s => {
        if (s.homebrew) return false;
        if (filter && !s.name.toLowerCase().includes(filter)) return false;
        if (careerOnly && !s.careers.includes(cName)) return false;
        return true;
      });

      if (!list.length) { grid.innerHTML = '<div class="empty-state">No specializations found.</div>'; return; }

      for (const sp of list) {
        const sel      = state.specKey === sp.key;
        const inCareer = sp.careers.includes(cName);
        const short    = sel ? 0 : Engine.specForceShort(state, sp.key);
        const card = document.createElement('div');
        card.className = `spec-card${sel ? ' selected' : ''}${short ? ' spec-locked' : ''}`;

        const bonusTags = (sp.bonus_career_skills || []).map(s => {
          // bonus_career_skills uses display names like "Knowledge (Education)"
          const canonical = Engine.nameToKey(s) ? Engine.getSkill(Engine.nameToKey(s))?.name || s : s;
          return `<span class="skill-tag bonus" data-tip-type="skill" data-tip-name="${canonical}">${s}</span>`;
        }).join('');

        const treeHtml = (sp.talent_tree || []).map(row =>
          `<div class="tree-row"><div class="tree-cost">${row.cost}</div>${
            (row.talents || []).map(t =>
              t ? `<div class="tree-cell" data-tip-type="talent" data-tip-name="${t}" data-tip-sp="${sp.key}">${t}</div>`
                : `<div class="tree-cell empty">-</div>`
            ).join('')}</div>`
        ).join('');

        const blurb = SPEC_BLURBS[sp.key] || '';
        card.innerHTML = `
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:${blurb ? '4px' : '8px'}">
            <h3>${sp.name}</h3>
            ${!inCareer ? '<span style="font-size:0.68rem;color:var(--muted);border:1px solid var(--border);padding:1px 5px;border-radius:3px">Out-of-career</span>' : ''}
            ${short ? `<span class="spec-need">Needs Force rating ${short}</span>` : ''}
          </div>
          ${short ? `<p class="spec-need-note">This specialization can only be taken at Force rating ${short} or higher, so it cannot be a starting one. Buy it later from the Talents tab.</p>` : ''}
          ${blurb ? `<p class="career-blurb" style="margin-bottom:10px">${blurb}</p>` : ''}
          <div class="skill-tags" style="margin-bottom:10px">${bonusTags}</div>
          <div class="talent-tree">${treeHtml}</div>`;

        card.addEventListener('click', () => {
          if (short) return;
          if (state.specKey !== sp.key) {
            const old = state.specKey;
            state.specKey = sp.key; state.freeCareerSkillPicks = []; state.specBonusSkillPicks = [];
            // Promoting a bought specialization to the starting one makes it
            // free, so it must stop being charged for as an extra.
            state.extraSpecKeys = (state.extraSpecKeys || []).filter(k => k !== sp.key);
            // The abandoned tree is no longer owned; drop it now rather than
            // leaving purchases that would come back if it were bought later.
            if (old && old !== sp.key && !(state.extraSpecKeys || []).includes(old)) {
              if (state.talentPurchases) delete state.talentPurchases[old];
              for (const id of Object.keys(state.dedicationChoices || {})) {
                if (id.slice(0, old.length + 1) === old + ':') delete state.dedicationChoices[id];
              }
            }
            _ttSpec = null;
            pruneSpeciesPicks(); // its bonus skills may cover a non-career species pick
          }
          saveState(); draw(); renderNav();
        });
        grid.appendChild(card);
      }
    }

    draw();
    $('#spec-search').addEventListener('input', draw);
    $('#career-only').addEventListener('change', draw);
    initTipListeners($('#spec-grid'));
  }

  // ── Step: Characteristics ─────────────────────────────────────────────────
  function renderChars() {
    const c       = $('#step-content');
    const species = Engine.getSpecies(state.speciesKey);
    if (!species || !state.characteristics) {
      c.innerHTML = '<div class="empty-state">Please select a species first.</div>'; return;
    }

    c.innerHTML = `
      <div class="step-header"><h2>Spend Experience</h2>
        <p>Raise characteristics first. This is the <strong>only</strong> time XP can buy them (later, only the Dedication talent raises one), so the rulebooks suggest spending most of your starting XP here. Skills are further down this page; talents${forceCapable() ? ' and Force powers come' : ' come'} next.</p></div>
      <div class="chars-layout">
        <div>
          <div class="xp-bar" id="xp-bar"></div>
          <div class="char-adjusters" id="char-adj"></div>
        </div>
        <div class="derived-panel" id="der-panel"></div>
      </div>
      <div id="chars-train"></div>`;

    function refresh() {
      const d = Engine.derive(state);

      $('#xp-bar').innerHTML = `
        <div class="xp-item"><label>Starting XP</label><strong>${d.starting_xp}</strong></div>
        <div class="xp-item spent"><label>Characteristics</label><strong>${d.char_xp}</strong></div>
        <div class="xp-item spent"><label>Skills</label><strong>${d.skill_xp}</strong></div>
        <div class="xp-item spent"><label>Talents</label><strong>${d.talent_xp + d.spec_xp + d.signature_xp}</strong></div>
        ${d.force_power_xp ? `<div class="xp-item spent"><label>Force</label><strong>${d.force_power_xp}</strong></div>` : ''}
        <div class="xp-item remaining${d.xp_remaining < 0 ? ' warn' : ''}"><label>Remaining</label><strong>${d.xp_remaining}</strong></div>`;

      const adj = $('#char-adj');
      adj.innerHTML = '';
      for (const stat of Engine.CHAR_STATS) {
        const base    = species[stat] || 1;
        const cur     = state.characteristics[stat] || base;
        const costUp  = Engine.xpToRaise(cur);
        const canUp   = cur < 5 && costUp <= d.xp_remaining;
        const canDown = cur > base;
        const row = document.createElement('div');
        row.className = 'char-row-adj';
        row.innerHTML = `
          <label>${stat.charAt(0).toUpperCase() + stat.slice(1)}</label>
          <button class="char-adj-btn" id="dn-${stat}" ${canDown ? '' : 'disabled'}>−</button>
          <div class="char-value-display">${cur}</div>
          <button class="char-adj-btn" id="up-${stat}" ${canUp ? '' : 'disabled'}>+</button>
          <div class="char-cost-hint">${cur < 5 ? `${costUp} XP to raise` : 'Maximum'}</div>`;
        row.querySelector(`#dn-${stat}`).addEventListener('click', () => {
          if (cur > base) { state.characteristics[stat]--; saveState(); refresh(); renderHeaderXp(); renderNav(); }
        });
        row.querySelector(`#up-${stat}`).addEventListener('click', () => {
          if (canUp) { state.characteristics[stat]++; saveState(); refresh(); renderHeaderXp(); renderNav(); }
        });
        adj.appendChild(row);
      }

      $('#der-panel').innerHTML = `
        <h4>Derived Stats Preview</h4>
        <div class="derived-stat"><span class="ds-label">Wound Threshold</span><span class="ds-value">${d.wound_threshold}</span></div>
        <div class="derived-stat"><span class="ds-label">Strain Threshold</span><span class="ds-value">${d.strain_threshold}</span></div>
        <div class="derived-stat"><span class="ds-label">Soak Value</span><span class="ds-value">${d.soak}</span></div>
        <div class="derived-stat"><span class="ds-label">Defense (Ranged)</span><span class="ds-value">${d.defense_ranged}</span></div>
        <div class="derived-stat"><span class="ds-label">Defense (Melee)</span><span class="ds-value">${d.defense_melee}</span></div>`;

      // The same skill trainer as the Skills step, so all XP can be weighed in one place.
      const train = $('#chars-train');
      train.innerHTML = skillTrainingHtml(true);
      const table = train.querySelector('.sk-train');
      if (table) { bindSkillTraining(table); initTipListeners(table); }
    }

    refresh();
  }

  // Buy or refund one rank of a skill. Characteristics are creation-only by the
  // rules, but skills are the main thing XP goes on at the table, so this works
  // in both modes; only the ceiling differs (EotE Core p.100).
  function buySkillRank(key) {
    const cost = Engine.skillNextCost(state, key, getPlayMode() !== 'play');
    if (cost === null) return;
    if (cost > Engine.derive(state).xp_remaining) return;
    const paid = Engine.skillPaidList(state, key).slice();
    paid.push(cost);                       // the price is fixed now, not re-reckoned later
    state.skillPurchases[key] = paid;
    if (getPlayMode() === 'play') {
      const rank = ((Engine.derive(state) || {}).skill_ranks || {})[key];
      postLedger('xp', `Skill: ${skillName(key)}${rank ? ' to rank ' + rank : ''}`, -cost);
    }
    saveState(); renderStep(); renderHeaderXp(); renderNav();
    ArSkin.pips();   // the new rank's pip clicks in (Age of Rebellion skin)
  }
  function refundSkillRank(key) {
    const paid = Engine.skillPaidList(state, key).slice();
    if (!paid.length) return;
    const back = paid.pop();               // give back exactly what that rank cost
    if (paid.length) state.skillPurchases[key] = paid;
    else delete state.skillPurchases[key];
    if (getPlayMode() === 'play') postLedger('xp', `Refunded skill rank: ${skillName(key)}`, back);
    saveState(); renderStep(); renderHeaderXp(); renderNav();
    ArSkin.pips();   // keeps its count of ranks in step
  }

  // Free picks arrive after purchases sometimes, and a pick raises the rank
  // without spending anything, which can push a skill past the ceiling it is
  // allowed at this point in the character's life. Hand back the surplus ranks
  // at the price they were bought for rather than leaving an illegal rank.
  function trimSkillPurchases() {
    const play = getPlayMode() === 'play';
    const trimmed = [];
    for (const key of Object.keys(state.skillPurchases || {})) {
      const cap  = play ? Engine.SKILL_MAX : Engine.skillCreationMax(state, key);
      const free = Engine.skillFreeRanks(state, key);
      const paid = Engine.skillPaidList(state, key);
      const room = Math.max(0, cap - free);
      if (paid.length <= room) continue;
      const back = paid.slice(room).reduce((a, b) => a + b, 0);
      const sk = Engine.getSkill(key);
      trimmed.push(`${sk ? sk.name : key}: ${paid.length - room} rank(s), ${back} XP back`);
      if (room) state.skillPurchases[key] = paid.slice(0, room);
      else delete state.skillPurchases[key];
    }
    if (trimmed.length) {
      askNotice(['A free rank took this skill to the cap, so ranks you had bought were refunded:', '']
        .concat(trimmed).join(String.fromCharCode(10)));
    }
    return trimmed.length;
  }

  // ── Species starting ranks ────────────────────────────────────────────────
  // A pool longer than this is chosen from drop-downs, not a row per skill.
  const SPECIES_ROW_LIMIT = 6;
  // A free rank may not take a skill past the creation ceiling; free ranks
  // cost nothing, so one that would be capped away is simply wasted.
  function freeRankAtCap(key) {
    return Engine.skillFreeRanks(state, key) >= Engine.skillCreationMax(state, key);
  }
  // "A free rank in ..." for one option of a species grant.
  function speciesPickPhrase(o) {
    const n = o.pick || 1;
    if (Array.isArray(o.from)) {
      if (o.from.length <= n) return o.from.map(skillName).join(' and ');
      return n === 1 ? 'one of these' : `each of ${n} of these`;
    }
    const many = n > 1;
    const noun = o.from === 'any'       ? (many ? 'skills of your choice' : 'skill of your choice')
               : o.from === 'noncareer' ? (many ? 'skills outside your career skills' : 'skill outside your career skills')
               : `${o.from} skill${many ? 's' : ''}`;
    return many ? `each of ${n} different ${noun}` : `one ${noun}`;
  }
  // Keep only species picks the character may still take, for instance when a
  // new career makes a "non-career" pick a career skill. Of a grant's options
  // the one holding the most surviving picks wins.
  function pruneSpeciesPicks() {
    const bag = Object.assign({}, state.speciesSkillPicks || {});
    const grants = Engine.speciesSkillGrants(state);
    for (const k of Object.keys(bag)) {
      const raw = Array.isArray(bag[k]) ? bag[k] : [];
      let best = [];
      for (const o of Engine.speciesGrantOptions(grants[k])) {
        const pool = Engine.speciesPoolKeys(o.from, state, true);
        const kept = raw.filter(x => pool.includes(x)).slice(0, o.pick || 1);
        if (kept.length > best.length) best = kept;
      }
      if (best.length) bag[k] = best; else delete bag[k];
    }
    state.speciesSkillPicks = bag;
  }
  // A species picked after the career and specialization picks can give a
  // fixed rank in a skill those picks already took to the ceiling. Release the
  // surplus picks, specialization first, so the player can place them again.
  function dropOverflowingPicks() {
    // Leaving a droid behind leaves more picks than the new species takes.
    // Only while building: a character already in play keeps the ranks it was
    // made with, even where a rule correction has since lowered the count.
    if (getPlayMode() === 'creation') state.freeCareerSkillPicks = (state.freeCareerSkillPicks || []).slice(0, Engine.careerPickCount(state));
    state.specBonusSkillPicks  = (state.specBonusSkillPicks  || []).slice(0, Engine.specPickCount(state, Engine.getSpec(state.specKey)));
    const sp = Engine.speciesSkillRanks(state);
    for (const key of Object.keys(sp)) {
      const cap = Engine.skillCreationMax(state, key);
      for (const list of ['specBonusSkillPicks', 'freeCareerSkillPicks']) {
        if (Engine.skillPickRanks(state, key) + sp[key] <= cap) break;
        state[list] = (state[list] || []).filter(k => k !== key);
      }
    }
  }
  function setSpeciesPicks(index, keys) {
    const bag = Object.assign({}, state.speciesSkillPicks || {});
    if (keys.length) bag[index] = keys; else delete bag[index];
    state.speciesSkillPicks = bag;
    trimSkillPurchases();
    saveState();
  }

  // The species' free ranks: fixed ones listed, choices offered as rows (short
  // lists) or drop-downs (long pools). after() redraws whatever shares the
  // ranks, such as the career picks and the training table.
  function renderSpeciesPicks(host, after) {
    const sp     = Engine.getSpecies(state.speciesKey);
    const grants = Engine.speciesSkillGrants(state);
    if (!host) return;
    if (!sp || !grants.length) { host.innerHTML = ''; host.hidden = true; return; }
    host.hidden = false;
    const creating = getPlayMode() !== 'play';
    const done = Engine.speciesPicksComplete(state);
    const hasChoice = grants.some(g => !g.skill);
    host.innerHTML = `
      <h3>${esc(sp.name)} Species Skills${hasChoice ? `: <span>${done ? 'chosen' : 'choose below'}</span>` : ''}</h3>
      <p style="margin:0 0 10px;font-size:0.78rem;color:var(--muted)">Your species starts with a free rank in
      ${hasChoice ? 'the skills below; pick where the choices land' : 'each skill below'}.
      Free ranks from every source together stop at rank ${Engine.skillCreationMax(state)} while you build the character.</p>
      <div class="sp-skill-grants"></div>`;
    const list = host.querySelector('.sp-skill-grants');
    const changed = () => { after(); renderNav(); renderHeaderXp(); hideTooltip(); };

    const tipName = key => esc(skillName(key));
    function pickRow(key, picked, blocked, onClick, fixed) {
      const row = document.createElement('div');
      row.className = 'skill-pick-row' + (fixed ? ' granted' : picked ? ' selected' : blocked ? ' disabled' : '');
      row.innerHTML = `
        <div class="skill-pick-check">${fixed || picked ? '✓' : ''}</div>
        <span class="skill-pick-name" data-tip-type="skill" data-tip-name="${tipName(key)}">${esc(skillName(key))}</span>
        <span class="skill-pick-char">${skillChar(key)}</span>
        <span class="skill-pick-rank">${fixed || picked ? '+1 rank' : blocked ? 'at cap' : ''}</span>`;
      if (onClick && !blocked) row.addEventListener('click', onClick);
      return row;
    }
    function subhead(text) {
      const el = document.createElement('div');
      el.style.cssText = 'font-size:0.78rem;color:var(--muted);margin:10px 0 4px';
      el.textContent = text;
      return el;
    }

    grants.forEach((g, i) => {
      if (g.skill) { list.appendChild(pickRow(g.skill, true, false, null, true)); return; }
      const st   = Engine.speciesGrantState(state, i);
      const opts = Engine.speciesGrantOptions(g);
      if (opts.length > 1) list.appendChild(subhead('Choose one of these:'));
      opts.forEach((o, j) => {
        const n    = o.pick || 1;
        const pool = Engine.speciesPoolKeys(o.from, state, creating);
        const mine = st.option === j ? st.keys.slice() : [];
        const what = speciesPickPhrase(o);
        list.appendChild(subhead(o.label ? `${o.label}: a free rank in ${what}` : `A free rank in ${what}`));
        const blocked = key => creating && !mine.includes(key) && freeRankAtCap(key);
        if (pool.length <= SPECIES_ROW_LIMIT) {
          for (const key of pool) {
            const picked = mine.includes(key);
            list.appendChild(pickRow(key, picked, blocked(key), () => {
              let next;
              if (picked) next = mine.filter(k => k !== key);
              else if (mine.length < n) next = mine.concat(key);
              else if (n === 1) next = [key];
              else return;
              setSpeciesPicks(i, next);
              changed();
            }));
          }
          return;
        }
        // Long pools: one drop-down per rank to place.
        for (let slot = 0; slot < n; slot++) {
          const cur = mine[slot] || '';
          const row = document.createElement('div');
          row.className = 'skill-pick-row' + (cur ? ' selected' : '');
          row.style.cursor = 'default';
          const others = mine.filter((k, x) => x !== slot);
          const sel = document.createElement('select');
          sel.className = 'skill-choice-select';
          sel.style.marginLeft = '0';
          sel.innerHTML = `<option value="">Choose a skill&hellip;</option>` + pool.map(k => {
            const off = others.includes(k) || (k !== cur && blocked(k));
            return `<option value="${esc(k)}"${k === cur ? ' selected' : ''}${off ? ' disabled' : ''}>${esc(skillName(k))}${off && !others.includes(k) ? ' (at cap)' : ''}</option>`;
          }).join('');
          sel.addEventListener('change', () => {
            const next = others.slice();
            if (sel.value) next.splice(Math.min(slot, next.length), 0, sel.value);
            setSpeciesPicks(i, next);
            changed();
          });
          row.innerHTML = `<div class="skill-pick-check">${cur ? '✓' : ''}</div>`;
          row.appendChild(sel);
          const rank = document.createElement('span');
          rank.className = 'skill-pick-rank';
          rank.textContent = cur ? '+1 rank' : '';
          row.appendChild(rank);
          list.appendChild(row);
        }
      });
    });
    initTipListeners(list);
  }

  // ── Step: Skills ──────────────────────────────────────────────────────────
  // The training table, shared by both modes. Every skill, its current rank,
  // what the next one costs, and whether it can be afforded.
  function skillTrainingHtml(creating) {
    const d = Engine.derive(state);
    const careerSet = Engine.careerSkillSet(state);
    const cap = creating ? Engine.skillCreationMax(state) : Engine.SKILL_MAX;
    const groups = {};
    for (const sk of SW.skills) (groups[sk.type || 'General'] = groups[sk.type || 'General'] || []).push(sk);
    const order = ['General', 'Combat', 'Knowledge'];
    let rows = '';
    for (const g of order) {
      for (const sk of (groups[g] || [])) {
        const free   = Engine.skillFreeRanks(state, sk.key);
        const bought = Engine.skillBoughtRanks(state, sk.key);
        const at     = free + bought;
        const skCap  = creating ? Engine.skillCreationMax(state, sk.key) : Engine.SKILL_MAX;
        const isCar  = careerSet.has(sk.key);
        const cost   = Engine.skillNextCost(state, sk.key, creating, careerSet);
        const afford = cost !== null && cost <= d.xp_remaining;
        const pips = Array.from({ length: Engine.SKILL_MAX }, (_, i) =>
          `<span class="sk-pip${i < free ? ' sk-pip-free' : i < at ? ' sk-pip-bought' : ''}"></span>`).join('');
        rows += `<div class="sk-train-row${isCar ? ' career' : ''}">
          <span class="sk-train-name" data-tip-type="skill" data-tip-name="${esc(sk.name)}">${esc(sk.name)}</span>
          <span class="sk-train-char">${esc(sk.characteristic.slice(0,3).toUpperCase())}</span>
          <span class="sk-train-pips" title="${free} free, ${bought} bought">${pips}</span>
          <span class="sk-train-cost">${cost === null ? (at >= skCap ? (creating && at < Engine.SKILL_MAX ? 'creation cap' : 'max') : '') : cost + ' XP'}</span>
          <span class="sk-train-acts">
            <button class="btn btn-secondary btn-sm" data-sk-act="down" data-sk="${esc(sk.key)}" ${bought ? '' : 'disabled'}>&minus;</button>
            <button class="btn btn-primary btn-sm" data-sk-act="up" data-sk="${esc(sk.key)}" ${afford ? '' : 'disabled'}>+</button>
          </span>
        </div>`;
      }
      if ((groups[g] || []).length) rows += `<div class="sk-train-sep">${g} skills above</div>`;
    }
    return `
      <div class="sk-train">
        <div class="sk-train-head">
          <strong>Train a skill</strong>
          <span class="pf-tag">${d.skill_xp} XP in skills</span>
          <span class="pf-tag">${d.xp_remaining} XP left</span>
        </div>
        <p class="sk-train-note">A career skill costs five times the rank you are raising it to; anything else costs
        five more on top. ${creating
          ? `No skill goes past rank ${cap} during creation.`
          : 'Skills top out at rank 5.'} Career skills are highlighted.</p>
        <div class="sk-train-rows">${rows}</div>
      </div>`;
  }

  function bindSkillTraining(root) {
    root.querySelectorAll('[data-sk-act]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.skAct === 'up') buySkillRank(b.dataset.sk);
      else refundSkillRank(b.dataset.sk);
    }));
  }

  function renderSkills() {
    const c      = $('#step-content');
    const career = Engine.getCareer(state.careerKey);
    const spec   = Engine.getSpec(state.specKey);
    if (!career || !spec) {
      c.innerHTML = '<div class="empty-state">Please complete earlier steps first.</div>'; return;
    }
    // Play mode has no free picks left to make; it is purely about spending the
    // XP earned at the table.
    if (getPlayMode() === 'play') {
      c.innerHTML = `
        <div class="step-header"><h2>Skills ${Reference.link('skills')}</h2>
          <p>Train skills with the XP you earn at the table. Any rank you bought can be refunded for
          exactly what it cost, the newest first.</p></div>
        ${subspeciesOwedHtml()}
        <div class="skills-section" id="species-picks-host" style="margin-bottom:20px"></div>
        ${skillTrainingHtml(false)}`;
      const owed = c.querySelector('#subspecies-host');
      if (owed) {
        initTipListeners(owed);
        owed.addEventListener('click', e => {
          const pill = e.target.closest('[data-subspecies]');
          if (!pill) return;
          state.subspeciesKey = pill.dataset.subspecies;
          trimSkillPurchases();
          saveState(); hideTooltip(); renderStep(); renderNav();
        });
      }
      // Bind on the freshly-built table, never on #step-content: that element
      // outlives every render, so listeners would stack up one per visit.
      const host = c.querySelector('.sk-train');
      bindSkillTraining(host);
      initTipListeners(host);
      // A character built before species ranks were counted may still owe its
      // species choices; offer them until they are made.
      const spHost = c.querySelector('#species-picks-host');
      if (Engine.speciesPicksComplete(state)) spHost.hidden = true;
      else renderSpeciesPicks(spHost, () => renderStep());
      return;
    }

    const careerKeys   = career.career_skill_keys || [];
    const bonusNames   = spec.bonus_career_skills || [];
    const skillChoice  = Engine.specSkillChoice(spec);   // a "choose any one" slot, if this tree has one
    // aligned to bonusNames; null if unresolvable, or a choice not yet made
    const bonusResolved= bonusNames.map((n, i) => (skillChoice && i === skillChoice.index)
      ? ((state.specSkillChoices || {})[spec.key] || null) : Engine.nameToKey(n));
    const bonusKeySet  = new Set(bonusResolved.filter(Boolean));
    const careerNeeded = Engine.careerPickCount(state);              // 4, or 6 for a droid
    const bonusNeeded  = Math.min(Engine.specPickCount(state), bonusKeySet.size);   // 2, or 3 for a droid
    const wordOf = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][n] || String(n);

    // Choices the career or specialization changed while this step was away.
    const before = JSON.stringify([state.speciesSkillPicks, state.freeCareerSkillPicks, state.specBonusSkillPicks]);
    pruneSpeciesPicks();
    dropOverflowingPicks();
    const trimmed = trimSkillPurchases();
    if (trimmed || before !== JSON.stringify([state.speciesSkillPicks, state.freeCareerSkillPicks, state.specBonusSkillPicks])) saveState();

    c.innerHTML = `
      <div class="step-header"><h2>Starting Skills ${Reference.link('skills')}</h2>
        <p>Pick <strong>${careerNeeded} of ${careerKeys.length}</strong> career skills and <strong>${Engine.specPickCount(state)} of ${bonusNames.length}</strong> specialization skills to gain one free rank in each. A skill chosen in both lists starts at Rank 2.</p></div>
      <div class="skills-section" id="species-picks-host" style="margin-bottom:20px"></div>
      <div class="skills-layout">
        <div class="skills-section">
          <h3>Career Skills: <span id="career-counter">0 / ${careerNeeded} chosen</span></h3>
          <div id="career-picks"></div>
        </div>
        <div class="skills-section">
          <h3>${spec.name} Bonus Skills${bonusNeeded ? `: <span id="bonus-counter">0 / ${bonusNeeded} chosen</span>` : ''}</h3>
          <div id="bonus-list"></div>
          ${bonusNeeded ? `<p style="margin-top:14px;font-size:0.78rem;color:var(--muted)">
            All four are career skills (cheaper to raise later); choose <strong>${wordOf(bonusNeeded)}</strong> for a free rank.
            Skills marked <span style="color:var(--accent)">★</span> also appear in the career list and start at Rank 2 if chosen in both.</p>`
          : `<p style="margin-top:14px;font-size:0.78rem;color:var(--muted)">
            This specialization grants no bonus career skills; it provides a Force rating and Force powers instead.</p>`}
        </div>
      </div>
      <div id="sk-train-host"></div>`;

    // Free rank from every source, species included.
    function rankOf(key) { return Engine.skillFreeRanks(state, key); }

    function refresh() {
      renderSpeciesPicks($('#species-picks-host'), refresh);
      const cPicks = state.freeCareerSkillPicks || [];
      const bPicks = state.specBonusSkillPicks  || [];
      $('#career-counter').textContent = `${cPicks.length} / ${careerNeeded} chosen`;
      const bonusCounterEl = $('#bonus-counter');
      if (bonusCounterEl) bonusCounterEl.textContent = `${bPicks.length} / ${bonusNeeded} chosen`;

      // Career skills: pick 4 of 8 (a droid picks 6)
      const pickList = $('#career-picks');
      pickList.innerHTML = '';
      for (const key of careerKeys) {
        const picked  = cPicks.includes(key);
        const overlap = bonusKeySet.has(key);
        const isR2    = picked && rankOf(key) >= 2;
        const full    = !picked && freeRankAtCap(key);   // the species rank already took it to the cap
        const cls = 'skill-pick-row' + (isR2 ? ' rank2' : picked ? ' selected' : full ? ' disabled' : '');
        const row = document.createElement('div');
        row.className = cls;
        row.innerHTML = `
          <div class="skill-pick-check">${picked ? '✓' : ''}</div>
          <span class="skill-pick-name" data-tip-type="skill" data-tip-name="${skillName(key).replace(/"/g,'&quot;')}">${skillName(key)}${overlap ? ' <span style="color:var(--accent)">★</span>' : ''}</span>
          <span class="skill-pick-char">${skillChar(key)}</span>
          <span class="skill-pick-rank">${picked ? `Rank ${rankOf(key)}` : full ? 'at cap' : ''}</span>`;
        if (!full) row.addEventListener('click', () => {
          const idx = cPicks.indexOf(key);
          if (idx !== -1) cPicks.splice(idx, 1);
          else if (cPicks.length < careerNeeded) cPicks.push(key);
          state.freeCareerSkillPicks = cPicks;
          trimSkillPurchases();
          saveState(); refresh(); renderNav(); renderHeaderXp(); hideTooltip();
        });
        pickList.appendChild(row);
      }

      // Specialization bonus skills: pick 2 of 4 (a droid picks 3)
      const bonusList = $('#bonus-list');
      bonusList.innerHTML = '';
      for (let i = 0; i < bonusNames.length; i++) {
        const key     = bonusResolved[i];
        const isChoice = !!skillChoice && i === skillChoice.index;
        const display = isChoice && key ? skillName(key) : cleanSkillName(bonusNames[i]);
        const inCar   = key && careerKeys.includes(key);
        const picked  = key && bPicks.includes(key);
        const isR2    = picked && rankOf(key) >= 2;
        const full    = key && !picked && freeRankAtCap(key);
        const cls = 'skill-pick-row' + (isR2 ? ' rank2' : picked ? ' selected' : '') + (key && !full ? '' : ' disabled');
        const tipAttr = key ? ` data-tip-type="skill" data-tip-name="${skillName(key).replace(/"/g,'&quot;')}"` : '';
        const row = document.createElement('div');
        row.className = cls;
        row.innerHTML = `
          <div class="skill-pick-check">${picked ? '✓' : ''}</div>
          <span class="skill-pick-name"${tipAttr}>${esc(display)}${inCar ? ' <span style="color:var(--accent)">★</span>' : ''}</span>
          <span class="skill-pick-rank">${picked ? `Rank ${rankOf(key)}` : full ? 'at cap' : ''}</span>`;
        if (key && !full) row.addEventListener('click', () => {
          const idx = bPicks.indexOf(key);
          if (idx !== -1) bPicks.splice(idx, 1);
          else if (bPicks.length < bonusNeeded) bPicks.push(key);
          state.specBonusSkillPicks = bPicks;
          trimSkillPurchases();
          saveState(); refresh(); renderNav(); renderHeaderXp(); hideTooltip();
        });
        if (isChoice) {
          // The slot is a career skill of the player's choosing: pick which one here.
          const sel = document.createElement('select');
          sel.className = 'skill-choice-select';
          sel.title = `Which ${skillChoice.type} skill this specialization makes a career skill`;
          sel.innerHTML = `<option value="">Choose a ${esc(skillChoice.type)} skill&hellip;</option>` + skillChoice.options.map(k => `<option value="${esc(k)}"${k === key ? ' selected' : ''}>${esc(skillName(k))}</option>`).join('');
          sel.addEventListener('click', e => e.stopPropagation());
          sel.addEventListener('change', () => setSpecSkillChoice(spec.key, sel.value));
          row.classList.remove('disabled');
          row.appendChild(sel);
        }
        bonusList.appendChild(row);
      }

      // Free picks set the rank a purchase starts from, so the training table
      // is rebuilt alongside them rather than once at the top.
      const host = $('#sk-train-host');
      if (host) {
        host.innerHTML = skillTrainingHtml(true);
        // Same reason: #sk-train-host survives refresh(), the table inside does not.
        const table = host.querySelector('.sk-train');
        bindSkillTraining(table);
        initTipListeners(table);
      }
    }

    refresh();
    initTipListeners($('.skills-layout'));
  }

  // ── Step: OMS (Obligation / Duty / Morality) ──────────────────────────────
  const OBLIGATIONS = ['Addiction','Betrayal','Blackmail','Bounty','Criminal','Debt',
    'Dutybound','Family','Favor','Oath','Obsession','Responsibility','Revenge','Superstition'];

  // Thematic placeholder prompts shown in the Obligation detail field
  const OBLIGATION_BLURBS = {
    Addiction:      'A craving you cannot shake has its hooks in you. What is the vice, who supplies it, and what do you risk to feed it?',
    Betrayal:       'A trust was broken, by you or against you. Who was betrayed, why, and what reckoning still hangs over you?',
    Blackmail:      'Someone holds a secret over your head. What do they know, who are they, and what do they demand for their silence?',
    Bounty:         'There is a price on your head. Who posted it, what did you do to earn it, and who comes hunting?',
    Criminal:       'The law remembers your crimes. What did you do, which authority wants you, and what happens if they catch you?',
    Debt:           'You owe more than you can easily repay. Who is the creditor, how much is owed, and what do they do when you fall behind?',
    Dutybound:      'You are sworn to a cause or an organization. Who commands your loyalty, and what do they ask of you in return?',
    Family:         'Blood binds you to others. Who is your kin, what do they expect of you, and what would you sacrifice for them?',
    Favor:          'You owe a debt that credits cannot settle. Who came through for you once, and what might they call in one day?',
    Oath:           'You swore a binding promise. What is the vow, to whom did you make it, and what does breaking it cost you?',
    Obsession:      'A fixation drives you past reason. What consumes your thoughts, and how far will you go to satisfy it?',
    Responsibility: 'Others depend on you to survive. Who relies on your protection or support, and what do you risk to provide it?',
    Revenge:        'A wrong demands an answer. Who hurt you, what did they take, and how do you intend to settle the score?',
    Superstition:   'Omens and rituals govern your choices. What signs do you heed, and what will you do to stay in their favor?',
  };
  function obligationPrompt(type) {
    return OBLIGATION_BLURBS[type] || 'Choose an Obligation type above, then describe its specifics in your own words.';
  }
  // The core rulebooks' own lists (data/character-choices.js), so a roll on
  // the book's table always lands on something the step can show.
  const DUTIES = SW.creationTables.duty;
  const MORALITY_PAIRS = SW.creationTables.morality;

  // ── Rolling instead of choosing ────────────────────────────────────────
  // What the last roll on this step came to, kept so a redraw still shows it.
  let _rollNotes = {};
  const rollDie = n => 1 + Math.floor(Math.random() * n);
  const pad2 = r => (r === 100 ? '00' : String(r).padStart(2, '0'));
  // The Obligation, Duty and Morality tables: twelve results of eight each,
  // and 97-00 is "roll twice" (two different results).
  function rollTwelve(list) {
    const roll = rollDie(100);
    if (roll <= 96) return { roll, picks: [list[Math.floor((roll - 1) / 8)]] };
    const a = rollDie(12) - 1;
    let b = rollDie(12) - 1;
    while (b === a) b = rollDie(12) - 1;
    return { roll, picks: [list[a], list[b]] };
  }
  // The Motivation tables: a d10 for the type (10 is "any two types"), then
  // one of ten equal results for the specific Motivation.
  function rollMotivation() {
    const table = SW.creationTables.motivation[state.game] || SW.creationTables.motivation.eote;
    const d100 = state.game !== 'fad';
    const specific = type => {
      const r = rollDie(d100 ? 100 : 10);
      return { type: type[0], roll: d100 ? pad2(r) : r, name: type[1][d100 ? Math.floor((r - 1) / 10) : r - 1] };
    };
    const roll = rollDie(10);
    if (roll <= 9) return { roll, picks: [specific(table[Math.floor((roll - 1) / 3)])] };
    const a = rollDie(3) - 1;
    let b = rollDie(3) - 1;
    while (b === a) b = rollDie(3) - 1;
    return { roll, picks: [specific(table[a]), specific(table[b])] };
  }
  const rollBtn = (kind, die) => `<button type="button" class="btn btn-secondary btn-sm roll-btn" data-roll="${kind}">Roll ${die}</button>`;
  const rollNote = kind => `<p class="roll-note${_rollNotes[kind] ? '' : ' hidden'}" data-roll-note="${kind}" aria-live="polite">${esc(_rollNotes[kind] || '')}</p>`;

  // Starting Obligation or Duty: the value by party size, and what the
  // character takes on (or gives up) for extra XP and credits.
  const PARTY_SIZES = [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6+']];
  const OMS_OPTION_LABELS = { xp5: '+5 Starting XP', xp10: '+10 Starting XP', cr1000: '+1,000 Starting Credits', cr2500: '+2,500 Starting Credits' };
  // Bring a record saved under the older single-choice model up to date, and
  // keep its derived numbers (magnitude, deficit) in step with the options.
  function omsStartSync(mech) {
    const rec = state[mech];
    if (!state.partySize) state.partySize = 4;
    if (!Array.isArray(rec.options)) {
      const extra = mech === 'obligation' ? (rec.magnitude || 10) - 10 : (rec.deficit || 0);
      rec.options = extra >= 5 && rec.bonusType
        ? [rec.bonusType === 'xp' ? (extra >= 10 ? 'xp10' : 'xp5') : (extra >= 10 ? 'cr2500' : 'cr1000')] : [];
    }
    rec.base = Engine.startingOmsValue(state.partySize);
    while (Engine.omsOptionsCost(rec.options) > rec.base) rec.options.pop();
    const cost = Engine.omsOptionsCost(rec.options);
    if (mech === 'obligation') rec.magnitude = rec.base + cost; else rec.deficit = cost;
    rec.bonusType = '';
  }
  function omsStartHtml(mech) {
    const rec = state[mech], duty = mech === 'duty';
    const word = duty ? 'Duty' : 'Obligation';
    const cost = Engine.omsOptionsCost(rec.options);
    const value = duty ? rec.base - cost : rec.base + cost;
    const tiles = Object.keys(Engine.OMS_OPTIONS).map(k => {
      const o = Engine.OMS_OPTIONS[k], on = rec.options.includes(k);
      const locked = !on && cost + o.cost > rec.base;
      return `<div class="oms-tile${on ? ' selected' : ''}${locked ? ' locked' : ''}" data-oms-opt="${k}"${locked ? ' aria-disabled="true"' : ''}>
              <div class="oms-tile-title">${OMS_OPTION_LABELS[k]}</div>
              <div class="oms-tile-sub">${duty ? '&minus;' : '+'}${o.cost} ${word}</div>
            </div>`;
    }).join('');
    return `
        <div class="form-group">
          <div class="form-section-title">Starting ${word}: ${value}</div>
          <p class="oms-note">The starting value depends on how many players are in the party (${duty ? 'Age of Rebellion Core, p.46' : 'Edge of the Empire Core, p.40'}).</p>
          <div class="oms-party"><span>Players in the party</span>
            <div class="arch-pills" id="party-pills">${PARTY_SIZES.map(([n, label]) =>
              `<span class="arch-pill${state.partySize === n ? ' active' : ''}" data-party="${n}">${label}</span>`).join('')}</div>
            <span class="oms-party-base">${rec.base} each</span></div>
          <p class="oms-note">${duty
            ? `Give up some of that Duty for a head start. Each can be taken once, and together they cannot cost more than your ${rec.base}.`
            : `Take on more Obligation for a head start. Each can be taken once, and together they cannot add more than your ${rec.base}.`}</p>
          <div class="oms-bonus-tiles">${tiles}</div>
        </div>`;
  }
  function bindOmsStart(c, mech) {
    const rec = state[mech];
    const after = () => { omsStartSync(mech); saveState(); renderOMS(); renderHeaderXp(); renderHeaderCredits(); };
    c.querySelector('#party-pills').addEventListener('click', e => {
      const pill = e.target.closest('[data-party]');
      if (!pill) return;
      state.partySize = +pill.dataset.party;
      // A group's Y-wing squadron is sized by the party.
      syncGroupShips();
      after();
    });
    c.querySelectorAll('[data-oms-opt]').forEach(tile => tile.addEventListener('click', () => {
      const k = tile.dataset.omsOpt, at = rec.options.indexOf(k);
      if (at >= 0) rec.options.splice(at, 1);
      else if (Engine.omsOptionsCost(rec.options) + Engine.OMS_OPTIONS[k].cost <= rec.base) rec.options.push(k);
      else return;
      after();
    }));
  }

  function renderOMS() {
    const c = $('#step-content');
    const mech = Engine.activeMechanic(state);

    if (mech === 'obligation') {
      omsStartSync('obligation');
      c.innerHTML = `
        <div class="step-header">
          <h2>Choose Your Obligation</h2>
          <p>Every Edge of the Empire character owes something: a debt, a bounty, a promise or a crime that follows them. Before each session the GM rolls against the group's Obligation, and when yours comes up, it makes trouble for everyone.</p>
        </div>
        <div class="form-group">
          <div class="form-section-title">Obligation Type ${rollBtn('obligation', 'd100')}</div>
          ${rollNote('obligation')}
          <select id="obl-type" class="oms-select">
            <option value="">-- Select an Obligation --</option>
            ${OBLIGATIONS.map(o => `<option value="${o}"${state.obligation.type === o ? ' selected' : ''}>${o}</option>`).join('')}
          </select>
          <textarea id="obl-detail" class="blurb-textarea" rows="3"
            placeholder="${esc(obligationPrompt(state.obligation.type))}">${esc(state.obligation.detail || '')}</textarea>
        </div>
        ${omsStartHtml('obligation')}`;

      c.querySelector('[data-roll="obligation"]').addEventListener('click', () => {
        const r = rollTwelve(SW.creationTables.obligation);
        state.obligation.type = r.picks[0];
        _rollNotes.obligation = r.picks.length === 1
          ? `Rolled ${pad2(r.roll)}: ${r.picks[0]}.`
          : `Rolled ${pad2(r.roll)}: roll twice. ${r.picks[0]} and ${r.picks[1]}. ${r.picks[0]} is set as the type; split the starting Obligation evenly between the two, and note ${r.picks[1]} in the description.`;
        Sound.play('dice'); saveState(); renderOMS();
      });
      $('#obl-type').addEventListener('change', e => {
        state.obligation.type = e.target.value;
        $('#obl-detail').setAttribute('placeholder', obligationPrompt(state.obligation.type));
        saveState();
      });
      $('#obl-detail').addEventListener('input', e => {
        state.obligation.detail = e.target.value;
        saveState();
      });
      bindOmsStart(c, 'obligation');

    } else if (mech === 'duty') {
      omsStartSync('duty');
      // A Duty saved before the list followed the rulebook keeps its place.
      const sameDuty = DUTIES.find(d => d.toLowerCase() === (state.duty.type || '').toLowerCase());
      if (sameDuty) state.duty.type = sameDuty;
      const dutyList = !state.duty.type || sameDuty ? DUTIES : [...DUTIES, state.duty.type];
      c.innerHTML = `
        <div class="step-header">
          <h2>Choose Your Duty</h2>
          <p>Every Age of Rebellion character has a Duty: the kind of work they do for the Alliance. Before each session the GM rolls against the group's Duty, and when yours comes up, the group is spurred on. Each time the group's Duty passes 100, its standing with the Alliance rises.</p>
        </div>
        <div class="form-group">
          <div class="form-section-title">Duty Type ${rollBtn('duty', 'd100')}</div>
          ${rollNote('duty')}
          <div class="arch-pills" id="duty-pills">
            ${dutyList.map(d => `<span class="arch-pill${state.duty.type === d ? ' active' : ''}" data-val="${d}">${d}</span>`).join('')}
          </div>
        </div>
        ${omsStartHtml('duty')}`;

      c.querySelector('[data-roll="duty"]').addEventListener('click', () => {
        const r = rollTwelve(DUTIES);
        state.duty.type = r.picks[0];
        _rollNotes.duty = r.picks.length === 1
          ? `Rolled ${pad2(r.roll)}: ${r.picks[0]}.`
          : `Rolled ${pad2(r.roll)}: roll twice. ${r.picks[0]} and ${r.picks[1]}. The Duty is split equally between the two, and success in either raises it; ${r.picks[0]} is set as the type.`;
        Sound.play('dice'); saveState(); renderOMS();
      });
      $('#duty-pills').addEventListener('click', e => {
        const pill = e.target.closest('.arch-pill');
        if (!pill) return;
        state.duty.type = pill.dataset.val === state.duty.type ? '' : pill.dataset.val;
        saveState();
        $('#duty-pills').querySelectorAll('.arch-pill').forEach(p =>
          p.classList.toggle('active', p.dataset.val === state.duty.type));
      });
      bindOmsStart(c, 'duty');

    } else {
      renderMorality(c, true);
    }

    // A Force-rated character has + Morality alongside; it does not change
    // starting XP.
    if (Engine.canAddMorality(state)) {
      const add = document.createElement('div');
      add.className = 'form-group';
      add.innerHTML = `<div class="arch-pills">${moralityPill()}</div>`;
      add.querySelector('[data-morality-on]').addEventListener('click', () => { flipMorality(); render(); });
      c.appendChild(add);
      if (state.moralityOn !== false) {
        const extra = document.createElement('div');
        c.appendChild(extra);
        renderMorality(extra, false);
      }
    }
  }

  // primary=true: Morality is the active campaign mechanic (full step, with the XP tradeoff).
  // primary=false: a secondary Force-side tracker for a FaD PC running another mechanic; the
  // score is recorded for play (light/dark, Conflict) but does not change starting XP.
  function renderMorality(host, primary) {
    const strength = state.morality.strength || '';
    const weakness = state.morality.weakness || '';
    const score    = Engine.moralityScore(state);
    // A pair saved before the list followed the rulebook keeps its place.
    const pairList = !strength || MORALITY_PAIRS.some(([a, b]) => a === strength && b === weakness)
      ? MORALITY_PAIRS : [...MORALITY_PAIRS, [strength, weakness]];
    const otherMech = ({ obligation: 'Obligation', duty: 'Duty' })[Engine.activeMechanic(state)] || 'chosen';
    const header = primary
      ? `<div class="step-header">
          <h2>Choose Your Morality</h2>
          <p>Every Force and Destiny character has a Morality score, from the dark side at 0 to the light at 100. It starts at 50 and moves at the end of each session, depending on how much Conflict the character earned.</p>
        </div>`
      : `<div class="form-section-title" style="margin-top:28px;padding-top:18px;border-top:1px solid var(--border)">Force Morality</div>
         <p style="margin:4px 0 14px;font-size:0.82rem;color:var(--muted)">You are running on the ${otherMech} mechanic, but you can track Morality alongside it: light and dark side standing and Conflict. This does not change your starting XP.</p>`;
    // One of the book's five options (or none) when Morality is the campaign
    // mechanic; just the standing when it is tracked on the side.
    const opt = typeof state.morality.option === 'string' ? state.morality.option
      : score >= 70 ? 'light' : score <= 30 ? 'dark' : '';
    const mTile = (key, title, sub, bonus) => `
            <div class="oms-tile${opt === key ? ' selected' : ''}" data-mopt="${key}">
              <div class="oms-tile-title">${title}</div>
              <div class="oms-tile-sub">${sub}</div>
              ${bonus ? `<div class="oms-tile-bonus">${bonus}</div>` : ''}
            </div>`;
    const scoreTiles = primary
      ? mTile('', 'Morality 50', 'Nothing extra') + mTile('xp10', 'Morality 50', 'More experience', '+10 Starting XP')
        + mTile('cr2500', 'Morality 50', 'More gear', '+2,500 Starting Credits')
        + mTile('both', 'Morality 50', 'Some of each', '+5 XP and +1,000 Credits')
        + mTile('light', 'Morality 71', 'Start light-aligned') + mTile('dark', 'Morality 29', 'Start dark-aligned')
      : mTile('light', 'Morality 71', 'Light-aligned') + mTile('', 'Morality 50', 'Balanced') + mTile('dark', 'Morality 29', 'Dark-aligned');
    host.innerHTML = `
        ${header}
        <div class="form-group">
          <div class="form-section-title">Emotional Strength &amp; Weakness ${rollBtn('morality', 'd100')}</div>
          ${rollNote('morality')}
          <p style="margin:4px 0 12px;font-size:0.82rem;color:var(--muted)">Select the emotional pair that defines your character's inner nature. The strength guides your highest moments; the weakness pulls at you under pressure.</p>
          <div class="morality-pairs">
            ${pairList.map(([str, wk]) => `
              <div class="morality-pair-card${strength === str && weakness === wk ? ' selected' : ''}" data-str="${str}" data-wk="${wk}">
                <div class="morality-pair-strength">${str}</div>
                <div class="morality-pair-weakness">/ ${wk}</div>
              </div>`).join('')}
          </div>
        </div>
        <div class="form-group" style="margin-top:20px">
          <div class="form-section-title">Starting Score</div>
          <p style="margin:4px 0 12px;font-size:0.82rem;color:var(--muted)">Morality starts at 50; below 30 is the dark side and above 70 the light.${primary ? ' Pick one: more XP, more credits, some of each, or a head start toward the light or the dark (Force and Destiny Core, p.49).' : ''}</p>
          <div class="oms-bonus-tiles">
            ${scoreTiles}
          </div>
        </div>`;

    host.querySelector('[data-roll="morality"]').addEventListener('click', () => {
      const r = rollTwelve(MORALITY_PAIRS);
      const name = p => `${p[0]} and ${p[1]}`;
      state.morality.strength = r.picks[0][0];
      state.morality.weakness = r.picks[0][1];
      _rollNotes.morality = r.picks.length === 1
        ? `Rolled ${pad2(r.roll)}: ${name(r.picks[0])}.`
        : `Rolled ${pad2(r.roll)}: roll twice. ${name(r.picks[0])}, and ${name(r.picks[1])}. The character has both; the first pair is selected.`;
      Sound.play('dice'); saveState(); renderOMS();
    });
    host.querySelector('.morality-pairs').addEventListener('click', e => {
      const card = e.target.closest('.morality-pair-card');
      if (!card) return;
      const same = state.morality.strength === card.dataset.str && state.morality.weakness === card.dataset.wk;
      state.morality.strength = same ? '' : card.dataset.str;
      state.morality.weakness = same ? '' : card.dataset.wk;
      saveState();
      host.querySelectorAll('.morality-pair-card').forEach(cd =>
        cd.classList.toggle('selected', cd.dataset.str === state.morality.strength && cd.dataset.wk === state.morality.weakness));
    });
    host.querySelectorAll('.oms-tile[data-mopt]').forEach(tile => {
      tile.addEventListener('click', () => {
        const key = tile.dataset.mopt;
        // Tracked on the side (another mechanic runs the campaign), the
        // options that grant XP or credits are not on offer and never stored.
        state.morality.option = primary ? key : (key === 'light' || key === 'dark' ? key : '');
        state.morality.score = (Engine.MORALITY_OPTIONS[key] || {}).score || 50;
        saveState(); renderOMS(); renderHeaderXp(); renderHeaderCredits();
      });
    });
  }

  // ── Step: Details ─────────────────────────────────────────────────────────
  const STRENGTHS = ['Bravery','Caution','Compassion','Creativity','Curiosity','Devotion',
    'Enthusiasm','Forgiveness','Grit','Heroism','Honesty','Inspiration','Justice',
    'Kindness','Loyalty','Mercy','Patience','Pride','Righteousness','Wisdom'];
  const WEAKNESSES = ['Anger','Apathy','Arrogance','Cowardice','Cruelty','Deceit',
    'Fear','Greed','Hate','Hubris','Impatience','Impulsiveness','Jealousy','Laziness',
    'Obsession','Recklessness','Ruthlessness','Selfishness','Vanity','Violence'];

  function renderDetails() {
    const c = $('#step-content');
    migrateDetails(state);   // move any legacy hook out of Beginnings before render

    function opts(items, selected, empty='-- Select --') {
      return `<option value="">${empty}</option>` +
        items.map(i => `<option value="${esc(i.key)}"${i.key===selected?' selected':''}>${esc(i.name)}</option>`).join('');
    }

    function specificOpts(parentName, selected) {
      const list = parentName ? (SW.specificMotivations||[]).filter(s => s.parent === parentName) : [];
      if (!list.length) return '<option value="">Select a type first</option>';
      return `<option value="">-- Select --</option>` +
        list.map(s => `<option value="${esc(s.key)}"${s.key===selected?' selected':''}>${esc(s.name)}</option>`).join('');
    }

    function getMotivBlurb() {
      const tKey = state.motivationType;
      const sKey = state.motivationSpecific;
      if (!tKey) return '';
      const tBlurb = (SW.blurbs && SW.blurbs.motivations && SW.blurbs.motivations[tKey]) || '';
      if (!sKey) return tBlurb;
      const sName = ((SW.specificMotivations||[]).find(s => s.key === sKey)||{}).name || '';
      return tBlurb + (sName ? '\n\nIn particular, you are driven by ' + sName + '.' : '');
    }

    // Pre-fill blurb text for pre-existing selections (first visit or state upgrade)
    if (!state.beginningsText && state.beginnings)
      state.beginningsText = (SW.blurbs && SW.blurbs.beginnings && SW.blurbs.beginnings[state.beginnings]) || '';
    if (!state.reasonText && state.reasonForAdventure)
      state.reasonText = (SW.blurbs && SW.blurbs.hooks && SW.blurbs.hooks[state.reasonForAdventure]) || '';
    if (!state.forceAttitudeText && state.forceAttitude)
      state.forceAttitudeText = (SW.blurbs && SW.blurbs.attitudes && SW.blurbs.attitudes[state.forceAttitude]) || '';
    if (!state.motivationText && state.motivationType)
      state.motivationText = getMotivBlurb();

    const motivName = state.motivationType
      ? ((SW.motivations||[]).find(m => m.key === state.motivationType)||{}).name : '';

    c.innerHTML = `
      <div class="step-header"><h2>Identity</h2>
        <p>Name your character and write down where they come from and what drives them.</p></div>
      <div>
        <div class="form-section-title">Identity</div>
        <div class="details-layout">
          <div class="form-group"><label>Character Name *</label>
            <input type="text" id="f-name" placeholder="Enter name..." value="${esc(state.name)}"></div>
          <div class="form-group"><label>Player Name</label>
            <input type="text" id="f-player" placeholder="Your name..." value="${esc(state.player)}"></div>
        </div>

        <div class="form-section-title">Game Mechanics</div>
        <div class="form-group"><label>Beginnings</label>
          <select id="f-beginnings">${opts(SW.beginnings||[], state.beginnings)}</select>
          <textarea id="f-beginnings-text" class="blurb-textarea" placeholder="Auto-fills from your Beginnings choice -- edit freely">${esc(state.beginningsText)}</textarea></div>
        <div class="form-group"><label>Attitude Toward the Force</label>
          <select id="f-attitude">${opts(SW.attitudes||[], state.forceAttitude)}</select>
          <textarea id="f-attitude-text" class="blurb-textarea" placeholder="Auto-fills from your Force Attitude choice -- edit freely">${esc(state.forceAttitudeText)}</textarea></div>
        <div class="form-group"><label>Reason for Adventure</label>
          <select id="f-reason">${opts(SW.hooks||[], state.reasonForAdventure)}</select>
          <textarea id="f-reason-text" class="blurb-textarea" placeholder="Auto-fills from your Reason for Adventure choice -- edit freely">${esc(state.reasonText)}</textarea></div>
        <div class="details-layout">
          <div class="form-group"><label>Motivation Type ${rollBtn('motivation', 'd10')}</label>
            <select id="f-motiv-type">${opts(SW.motivations||[], state.motivationType)}</select></div>
          <div class="form-group"><label>Motivation</label>
            <select id="f-motiv-specific">${specificOpts(motivName, state.motivationSpecific)}</select></div>
        </div>
        ${rollNote('motivation')}
        <div class="form-group">
          <textarea id="f-motiv-text" class="blurb-textarea" placeholder="Auto-fills from your Motivation choice -- edit freely">${esc(state.motivationText)}</textarea></div>

        <div class="form-section-title">Background</div>
        <div class="form-group">
          <textarea id="f-bg" placeholder="History, personality, appearance...">${esc(state.background)}</textarea></div>
      </div>`;

    $('#f-name').addEventListener('input', e => { state.name = e.target.value; saveState(); renderNav(); });
    $('#f-player').addEventListener('input', e => { state.player = e.target.value; saveState(); });

    $('#f-beginnings').addEventListener('change', e => {
      const oldBlurb = (SW.blurbs && SW.blurbs.beginnings && SW.blurbs.beginnings[state.beginnings]) || '';
      state.beginnings = e.target.value;
      if (!state.beginningsText || state.beginningsText === oldBlurb) {
        state.beginningsText = (SW.blurbs && SW.blurbs.beginnings && SW.blurbs.beginnings[state.beginnings]) || '';
        $('#f-beginnings-text').value = state.beginningsText;
      }
      saveState();
    });
    $('#f-beginnings-text').addEventListener('input', e => { state.beginningsText = e.target.value; saveState(); });

    $('#f-attitude').addEventListener('change', e => {
      const oldBlurb = (SW.blurbs && SW.blurbs.attitudes && SW.blurbs.attitudes[state.forceAttitude]) || '';
      state.forceAttitude = e.target.value;
      if (!state.forceAttitudeText || state.forceAttitudeText === oldBlurb) {
        state.forceAttitudeText = (SW.blurbs && SW.blurbs.attitudes && SW.blurbs.attitudes[state.forceAttitude]) || '';
        $('#f-attitude-text').value = state.forceAttitudeText;
      }
      saveState();
    });
    $('#f-attitude-text').addEventListener('input', e => { state.forceAttitudeText = e.target.value; saveState(); });

    $('#f-reason').addEventListener('change', e => {
      const oldBlurb = (SW.blurbs && SW.blurbs.hooks && SW.blurbs.hooks[state.reasonForAdventure]) || '';
      state.reasonForAdventure = e.target.value;
      if (!state.reasonText || state.reasonText === oldBlurb) {
        state.reasonText = (SW.blurbs && SW.blurbs.hooks && SW.blurbs.hooks[state.reasonForAdventure]) || '';
        $('#f-reason-text').value = state.reasonText;
      }
      saveState();
    });
    $('#f-reason-text').addEventListener('input', e => { state.reasonText = e.target.value; saveState(); });

    $('[data-roll="motivation"]').addEventListener('click', () => {
      const r = rollMotivation();
      const oldBlurb = getMotivBlurb();
      const first = r.picks[0];
      state.motivationType = ((SW.motivations || []).find(m => m.name === first.type) || {}).key || '';
      state.motivationSpecific = ((SW.specificMotivations || []).find(x => x.parent === first.type && x.name === first.name) || {}).key || '';
      if (!state.motivationText || state.motivationText === oldBlurb) state.motivationText = getMotivBlurb();
      const one = p => `${p.type} (${p.roll}: ${p.name})`;
      _rollNotes.motivation = r.picks.length === 1
        ? `Rolled ${r.roll}: ${first.type}. Rolled ${first.roll}: ${first.name}.`
        : `Rolled 10: two types. ${one(first)} and ${one(r.picks[1])}. The first is filled in; work the second into the text.`;
      Sound.play('dice'); saveState(); renderDetails();
    });
    $('#f-motiv-type').addEventListener('change', e => {
      const oldBlurb = getMotivBlurb();
      state.motivationType = e.target.value;
      state.motivationSpecific = '';
      const parentName = ((SW.motivations||[]).find(m => m.key === state.motivationType)||{}).name || '';
      $('#f-motiv-specific').innerHTML = specificOpts(parentName, '');
      const newBlurb = getMotivBlurb();
      if (!state.motivationText || state.motivationText === oldBlurb) {
        state.motivationText = newBlurb;
        $('#f-motiv-text').value = newBlurb;
      }
      saveState();
    });
    $('#f-motiv-specific').addEventListener('change', e => {
      const oldBlurb = getMotivBlurb();
      state.motivationSpecific = e.target.value;
      const newBlurb = getMotivBlurb();
      if (!state.motivationText || state.motivationText === oldBlurb) {
        state.motivationText = newBlurb;
        $('#f-motiv-text').value = newBlurb;
      }
      saveState();
    });
    $('#f-motiv-text').addEventListener('input', e => { state.motivationText = e.target.value; saveState(); });

    $('#f-bg').addEventListener('input', e => { state.background = e.target.value; saveState(); });
  }

  function esc(s) { return (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }

  // Rules text that carries dice symbols as [BOOST], [FORCEPOINT] and so on.
  // Escaped first, so the only markup that survives is the glyph spans the
  // token converter puts in.
  function sym(s) {
    const safe = esc(s);
    return (typeof Reference !== 'undefined' && Reference.symbols)
      ? Reference.symbols(safe) : glyphify(safe);
  }

  // The skills a specialization makes career skills, as a strip over its
  // tree. A skill another source already gives (the career, another owned
  // specialization, a talent, the group's holocron) is marked, with a line
  // underneath saying where else it comes from.
  function specCareerSkillsHtml(spec, specKey) {
    if (!spec || !(spec.bonus_career_skills || []).length) return '';
    const mine = Engine.specBonusSkillKeys(spec, state);
    const choice = Engine.specSkillChoice(spec);
    const unset = choice && !(state.specSkillChoices || {})[specKey];
    const from = {};
    const add = (k, label) => { (from[k] = from[k] || []).push(label); };
    const career = Engine.getCareer(state.careerKey);
    for (const k of (career ? (career.career_skill_keys || []) : [])) add(k, `the ${career.name} career`);
    for (const key of Engine.ownedSpecKeys(state)) {
      if (key === specKey) continue;
      const sp = Engine.getSpec(key);
      for (const k of Engine.specBonusSkillKeys(sp, state)) add(k, sp.name);
    }
    for (const k of Engine.talentCareerSkillKeys(state)) add(k, 'a talent');
    const gr = state.groupResource;
    if (gr && gr.key === 'holocron') for (const k of (gr.skills || [])) add(k, 'the Jedi holocron');
    const list = arr => arr.length > 1 ? arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1] : arr[0];
    const dups = mine.filter(k => from[k]);
    const why = k => `${skillName(k)} is also a career skill from ${list(from[k])}. A skill is only a career skill once, so this adds nothing more here.`;
    return `<div class="tt-career${dups.length ? ' has-dup' : ''}">
        <span class="tt-career-lbl">Career skills from ${esc(spec.name)}</span>
        <span class="tt-career-list">${mine.map(k => from[k]
          ? `<button type="button" class="tt-career-skill dup" data-tt-dup="${esc(why(k))}" aria-expanded="false" title="Doubled up: tap to see where else it comes from">${esc(skillName(k))}<i aria-hidden="true">&times;${from[k].length + 1}</i></button>`
          : `<span class="tt-career-skill">${esc(skillName(k))}</span>`).join('')}${unset
          ? `<span class="tt-career-skill unset">${esc(choice.type)} skill of your choice</span>` : ''}</span>
        ${dups.length ? '<p class="tt-career-note" role="status" hidden></p>' : ''}
      </div>`;
  }
  // A doubled-up chip opens its own line of explanation, and closes it again.
  document.addEventListener('click', e => {
    const chip = e.target.closest && e.target.closest('[data-tt-dup]');
    if (!chip) return;
    const box = chip.closest('.tt-career'), note = box && box.querySelector('.tt-career-note');
    if (!note) return;
    const open = chip.getAttribute('aria-expanded') !== 'true';
    box.querySelectorAll('[data-tt-dup]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    chip.setAttribute('aria-expanded', String(open));
    note.hidden = !open;
    note.innerHTML = open ? `<strong>Doubled up:</strong> ${esc(chip.dataset.ttDup)}` : '';
    Sound.play('toggle');
  });

  // ── Signature abilities ──────────────────────────────────────────────────
  // Choosing one is permanent by the book (Enter the Unknown p.34), so it asks
  // first. A GM can let their table change its mind (Optional Rules, sigSwap);
  // a character in no campaign has no GM to ask, so that is the player's call.
  // Choosing costs nothing, so anyone may take a choice back while no XP is
  // spent on it (sigCanUnlearn); the rule above covers it after that.
  function sigCanChange() {
    if (!state.campaign) return true;
    const r = campRules();
    return !!r && r.rules.includes('sigSwap');
  }
  function sigSpentOn(sigKey) {
    const sig = Engine.getSignature(sigKey), rec = Engine.sigState(state, sigKey);
    if (!sig || !rec) return 0;
    let xp = rec.base ? (sig.baseXp || 0) : 0;
    (sig.upgrades || []).forEach((u, i) => { if (Engine.sigUpgradeOwned(state, sigKey, i)) xp += u.xp || 0; });
    return xp;
  }
  function sigCanUnlearn(sigKey) { return sigCanChange() || !sigSpentOn(sigKey); }
  // Where a choice is permanent, so is the XP spent on it: no refunds, or a
  // player could refund everything and then unlearn. Buying asks first.
  const SIG_LOCK_NOTE = 'This is permanent in your campaign: the XP cannot be refunded.';
  function attachSignature(sigKey, specKey) {
    if (!Engine.sigCanAttach(state, sigKey, specKey)) return;
    const sig = Engine.getSignature(sigKey), sp = Engine.getSpec(specKey);
    askConfirm(`Choose ${sig.name} for the ${sp ? sp.name : specKey} tree?\n\n`
      + `Choosing it costs nothing. You then buy its basic form for ${sig.baseXp} XP, and its upgrades after that.\n\n`
      + (sigCanChange() ? 'You can unlearn it later.'
        : 'You can unlearn it until you spend XP on it. After that it is permanent: it cannot be moved to another tree, and this tree can take no other signature ability.'), () => {
      state.signatureAbilities[sigKey] = { specKey, base: false, upgrades: new Array(8).fill(false) };
      saveState(); renderTalents(); renderHeaderXp();
    });
  }
  // Back to choosing: the ability leaves its tree and all XP spent on it returns.
  function changeSignature(sigKey) {
    const sig = Engine.getSignature(sigKey), rec = Engine.sigState(state, sigKey);
    if (!sig || !rec || !sigCanUnlearn(sigKey)) return;
    const bags = Object.assign({}, state.signatureAbilities);
    delete bags[sigKey];
    const back = Engine.sigXpSpent(state) - Engine.sigXpSpent(Object.assign({}, state, { signatureAbilities: bags }));
    askConfirm(`Unlearn ${sig.name}?\n\nIt leaves this tree completely, and you can choose a signature ability again.`
      + (back ? `\n\nThe ${back} XP spent on it comes back.` : '')
      + (state.campaign || !back ? '' : '\n\nBy the book this choice is permanent, so check with your GM if you have one.'), () => {
      delete state.signatureAbilities[sigKey];
      if (back && getPlayMode() === 'play') postLedger('xp', 'Unlearned signature ability: ' + sig.name, back);
      saveState(); renderTalents(); renderHeaderXp();
    });
  }
  function buySignatureBase(sigKey) {
    const sig = Engine.getSignature(sigKey), rec = Engine.sigState(state, sigKey);
    if (!sig || !rec || rec.base) return;
    if ((sig.baseXp || 0) > Engine.derive(state).xp_remaining) return;
    const buy = () => {
      rec.base = true;
      if (getPlayMode() === 'play') postLedger('xp', 'Signature ability: ' + sig.name, -(sig.baseXp || 0));
      saveState(); renderTalents(); renderHeaderXp();
    };
    if (sigCanChange()) buy();
    else askConfirm(`Buy the basic form of ${sig.name} for ${sig.baseXp || 0} XP?\n\n${SIG_LOCK_NOTE} After this, ${sig.name} can no longer be unlearned.`, buy);
  }
  function sellSignatureBase(sigKey) {
    const rec = Engine.sigState(state, sigKey);
    if (!rec || !rec.base || !sigCanChange()) return;
    if ((rec.upgrades || []).some(Boolean)) return;   // upgrades hang off the basic form
    rec.base = false;
    saveState(); renderTalents(); renderHeaderXp();
  }
  function toggleSignatureUpgrade(sigKey, i) {
    const sig = Engine.getSignature(sigKey), rec = Engine.sigState(state, sigKey);
    if (!sig || !rec) return;
    const done = () => { saveState(); renderTalents(); renderHeaderXp(); };
    if (Engine.sigUpgradeOwned(state, sigKey, i)) {
      if (!sigCanChange() || !Engine.sigRefundSafe(state, sigKey, i)) return;
      rec.upgrades[i] = false;
      done();
    } else {
      if (!Engine.sigCanBuyUpgrade(state, sigKey, i)) return;
      const cost = (sig.upgrades[i] || {}).xp || 0;
      if (cost > Engine.derive(state).xp_remaining) return;
      const buy = () => {
        rec.upgrades[i] = true;
        if (getPlayMode() === 'play') postLedger('xp', sig.name + ': ' + sig.upgrades[i].name, -cost);
        done();
      };
      if (sigCanChange()) buy();
      else askConfirm(`Buy ${sig.upgrades[i].name} for ${cost} XP?\n\n${SIG_LOCK_NOTE}`, buy);
    }
  }

  // The phone's details sheet for a signature ability: its basic form (i = -1)
  // or one upgrade, with what it does and Buy or Refund.
  function drawSigSheet() {
    const { key, i } = _sigSheet;
    const sig = Engine.getSignature(key);
    if (!sig) { closeSheet(); return; }
    const d = Engine.derive(state);
    const bal = d ? d.xp_remaining : 0;
    const baseOwned = Engine.sigBaseOwned(state, key);
    const anyUp = sig.upgrades.some((u, n) => Engine.sigUpgradeOwned(state, key, n));
    document.querySelectorAll('#step-content .fp-armed').forEach(n => n.classList.remove('fp-armed'));
    const el = i < 0 ? $(`#step-content [data-sig-base="${key}"]`) : $(`#step-content [data-sig-up="${i}"]`);
    if (el) el.classList.add('fp-armed');
    const step = dir => {
      const n = sig.upgrades.length + 1;                 // the basic form, then each upgrade
      const j = ((i + 1 + dir + n) % n) - 1;
      _sigSheet = { key, i: j };
      drawSigSheet();
      scrollClear(j < 0 ? $(`#step-content [data-sig-base="${key}"]`) : $(`#step-content [data-sig-up="${j}"]`));
    };
    let title, cost, text, note = '', noteCls = '', act;
    if (i < 0) {
      title = 'Basic form'; cost = sig.baseXp || 0; text = sig.baseText;
      if (baseOwned) {
        const lock = !sigCanChange();
        note = lock ? 'Owned. ' + SIG_LOCK_NOTE : anyUp ? 'Owned. To refund it, refund its upgrades first.' : `Owned. Refunding it gives back ${cost} XP.`;
        act = { label: `Refund &middot; +${cost} XP`, grow: true, disabled: anyUp || lock, act: () => sellSignatureBase(key) };
      } else {
        if (cost > bal) { note = `You have ${bal} XP, which is ${cost - bal} short.`; noteCls = 'warn'; }
        else note = `You have ${bal} XP. Buying this leaves ${bal - cost}.`;
        act = { label: `Buy &middot; ${cost} XP`, cls: 'btn-primary', grow: true, disabled: cost > bal, act: () => buySignatureBase(key) };
      }
    } else {
      const u = sig.upgrades[i];
      title = u.name; cost = u.xp || 0; text = u.text;
      const has = Engine.sigUpgradeOwned(state, key, i);
      const can = Engine.sigCanBuyUpgrade(state, key, i);
      if (has) {
        const lock = !sigCanChange(), safe = Engine.sigRefundSafe(state, key, i);
        note = lock ? 'Owned. ' + SIG_LOCK_NOTE : safe ? `Owned. Refunding it gives back ${cost} XP.` : 'Owned. It cannot be refunded yet, because another upgrade you own is only reached through it.';
        act = { label: `Refund &middot; +${cost} XP`, grow: true, disabled: !safe || lock, act: () => toggleSignatureUpgrade(key, i) };
      } else {
        if (!baseOwned) { note = 'Buy the basic form first.'; noteCls = 'locked'; }
        else if (!can) {
          const via = [...new Set((Engine.sigAdjacency(sig)[i] || []).map(n => `<strong>${esc(sig.upgrades[n].name)}</strong> (row ${n < 4 ? 1 : 2})`))];
          note = via.length ? `Locked. Buy ${via.length > 1 ? via.slice(0, -1).join(', ') + ' or ' + via[via.length - 1] : via[0]} first.` : 'Locked. Nothing links to this box yet.';
          noteCls = 'locked';
        }
        else if (cost > bal) { note = `You have ${bal} XP, which is ${cost - bal} short.`; noteCls = 'warn'; }
        else note = `You have ${bal} XP. Buying this leaves ${bal - cost}.`;
        act = { label: `Buy &middot; ${cost} XP`, cls: 'btn-primary', grow: true, disabled: !can || cost > bal, act: () => toggleSignatureUpgrade(key, i) };
      }
    }
    showSheet({
      kicker: `${esc(sig.name)} &middot; ${cost} XP`,
      title,
      body: `<p>${sym(text)}</p><div class="talent-foot">${Sheet.bookChip('sig:' + sig.key, sig.sources, state.game)}</div>`,
      note, noteCls,
      actions: [
        { label: '&#8249;', aria: 'Previous box', act: () => step(-1) },
        { label: '&#8250;', aria: 'Next box', act: () => step(1) },
        act,
      ],
      onClose: () => {
        _sigSheet = null;
        Sheet.shutChips('sig:' + sig.key);
        document.querySelectorAll('#step-content .fp-armed').forEach(n => n.classList.remove('fp-armed'));
      },
    });
  }

  // ── Step: Force Powers ────────────────────────────────────────────────────
  const _fpOpenSet = new Set();   // the powers whose details are unfolded
  let _fpFilter = '';             // 'mine' or 'all' ('' = your powers if you own any)
  let _fpHowOpen = false;         // the "How Force powers work" panel: shut until it is tapped open
  let _fpSheet = null;            // { key, i }: the upgrade the phone's details sheet is showing

  function buyForcePowerBase(key) {
    const d = Engine.derive(state), p = Engine.getForcePower(key);
    if (!p || !Engine.fpCanBuyBase(state, key, d.force_rating)) return;
    const play = getPlayMode() === 'play';
    const cost = Engine.fpBaseCost(state, key, play), mentor = cost < (p.baseXp || 0);
    if (cost > d.xp_remaining) return;
    state.forcePowers[key] = { base: true, upgrades: p.cells.map(() => false) };
    if (mentor) state.forcePowers[key].mentor = true;   // paid 5 XP less: see Engine.fpBaseCost
    if (play) postLedger('xp', 'Force power: ' + p.name + (mentor ? ' (mentor, 5 XP off)' : ''), -cost);
    _fpOpenSet.add(key);
    saveState(); renderForcePowers(); renderHeaderXp();
  }
  function sellForcePowerBase(key) {
    const rec = Engine.fpRec(state, key);
    if (!rec || !rec.base) return;
    if ((rec.upgrades || []).some(Boolean)) return;   // upgrades hang off the basic power
    const paid = Engine.fpBaseCost(state, key);   // what was paid, read before the record goes
    delete state.forcePowers[key];
    const gone = Engine.getForcePower(key);
    if (gone && getPlayMode() === 'play') postLedger('xp', 'Refunded Force power: ' + gone.name, paid);
    saveState(); renderForcePowers(); renderHeaderXp();
  }
  function toggleForceUpgrade(key, i) {
    const p = Engine.getForcePower(key), rec = Engine.fpRec(state, key);
    if (!p || !rec) return;
    if (Engine.fpUpgradeOwned(state, key, i)) {
      if (!Engine.fpRefundSafe(state, key, i)) return;
      rec.upgrades[i] = false;
      if (getPlayMode() === 'play') postLedger('xp', `Refunded: ${p.name}: ${p.cells[i].name}`, (p.cells[i] || {}).xp || 0);
    } else {
      if (!Engine.fpCanBuyUpgrade(state, key, i)) return;
      const cost = (p.cells[i] || {}).xp || 0;
      if (cost > Engine.derive(state).xp_remaining) return;
      rec.upgrades[i] = true;
      if (getPlayMode() === 'play') postLedger('xp', p.name + ': ' + p.cells[i].name, -cost);
    }
    saveState(); renderForcePowers(); renderHeaderXp();
  }

  function renderForcePowers() {
    const c = $('#step-content');
    const d = Engine.derive(state);
    if (!d) { c.innerHTML = '<div class="empty-state">No character yet.</div>'; return; }
    const rating = d.force_rating || 0;
    const powers = Engine.forcePowerList();

    if (!d.force_sensitive) {
      c.innerHTML = `
        <div class="step-header"><h2>Force Powers ${Reference.link('forcepower')}</h2>
          <p>Force powers are rolled with Force dice equal to your Force rating, so you need a rating
          first. Take a Force-sensitive career or specialization and this tab opens up.</p></div>
        <div class="empty-state">No Force rating, so no Force powers yet.</div>`;
      return;
    }

    const ownedKeys = powers.filter(p => Engine.fpBaseOwned(state, p.key)).map(p => p.key);
    const filter = _fpFilter || (ownedKeys.length ? 'mine' : 'all');
    const free = d.force_available != null ? d.force_available : rating;
    const held = rating - free;
    const bal = d.xp_remaining;
    const shown = filter === 'mine' ? powers.filter(p => ownedKeys.includes(p.key)) : powers;
    const fad = state.game === 'fad' || Engine.usesMorality(state);

    const cards = shown.map(p => {
      const owned = ownedKeys.includes(p.key);
      const open = _fpOpenSet.has(p.key);
      const meets = rating >= (p.prereqRating || 1);
      const upOwned = p.cells.filter((cc, i) => Engine.fpUpgradeOwned(state, p.key, i)).length;
      const baseCost = Engine.fpBaseCost(state, p.key, getPlayMode() === 'play');
      const mentorOff = baseCost < (p.baseXp || 0);
      const spent = owned ? baseCost + p.cells.reduce((n, cc, i) =>
        n + (Engine.fpUpgradeOwned(state, p.key, i) ? (cc.xp || 0) : 0), 0) : 0;
      let body = '';
      if (open) {
        const cells = p.cells.map((cc, i) => {
          const has = Engine.fpUpgradeOwned(state, p.key, i);
          const can = Engine.fpCanBuyUpgrade(state, p.key, i);
          const cls = 'fp-up ' + (has ? 'owned' : can ? 'open' : 'locked') + (can && cc.xp > bal ? ' poor' : '');
          return `<div class="${cls}" data-fp-up="${i}" data-fp-key="${esc(p.key)}"
            style="grid-row:${cc.row + 1};grid-column:${cc.col + 1} / span ${cc.span}">
            <div class="fp-up-name"><span>${esc(cc.name)}</span><span class="fp-up-xp">${cc.xp} XP</span></div>
            <div class="fp-up-text">${sym(cc.text)}</div>
            ${has ? '<span class="fp-up-check" aria-hidden="true">&#10003;</span>' : ''}
          </div>`;
        }).join('');
        body = `
        <div class="fp-body">
          <div class="fp-basic${owned ? ' owned' : ''}">
            <div class="fp-basic-head"><span class="fp-basic-lbl">Basic power${owned ? ' &#10003;' : ''}</span>
              ${owned
                ? `<button class="btn btn-secondary btn-sm" data-fp-sell="${esc(p.key)}"${upOwned ? ' disabled title="Refund its upgrades first"' : ''}>Refund ${baseCost} XP</button>`
                : meets
                  ? `<button class="btn btn-primary btn-sm" data-fp-buy="${esc(p.key)}"${baseCost > bal ? ' disabled' : ''}>Buy &middot; ${baseCost} XP</button>`
                  : `<em class="fp-need">needs Force rating ${p.prereqRating}</em>`}
            </div>
            <div class="fp-base">${sym(p.baseText)}</div>
            ${mentorOff ? `<div class="fp-mentor">${owned ? 'Bought' : 'Costs'} 5 XP less than the usual ${p.baseXp}: the group's mentor.</div>` : ''}
            ${!owned && meets && baseCost > bal ? `<div class="fp-short">You have ${bal} XP, which is ${baseCost - bal} short.</div>` : ''}
            ${owned && upOwned ? '<div class="fp-short">To refund the basic power, refund its upgrades first.</div>' : ''}
          </div>
          <div class="fp-up-title">Upgrades <span>${owned ? `${upOwned} of ${p.cells.length} owned` : 'buy the basic power first'}</span></div>
          <div class="fp-grid" data-fp-grid="${esc(p.key)}">${cells}</div>
          <div class="fp-foot">
            <span class="tt-lg tt-lg-owned">Owned</span>
            <span class="tt-lg tt-lg-can">Can buy now</span>
            <span class="tt-lg tt-lg-locked">Locked: needs a line to one you own</span>
            <span class="fp-src">${esc(p.source)}</span>
          </div>
        </div>`;
      }
      return `<div class="fp-card${owned ? ' owned' : ''}${open ? ' open' : ''}" data-fp-card="${esc(p.key)}">
        <button class="fp-title" data-fp-toggle="${esc(p.key)}" aria-expanded="${open}">
          <span class="fp-name"><strong>${esc(p.name)}</strong><span class="fp-sum">${esc(p.summary || '')}</span></span>
          <span class="fp-tags">${owned
            ? `<span class="pf-tag owned-tag">${spent} XP &middot; ${upOwned}/${p.cells.length}</span>`
            : `<span class="pf-tag${meets ? '' : ' fp-tag-no'}">${meets ? baseCost + ' XP' : 'Force rating ' + p.prereqRating}</span>`}</span>
          <span class="fp-chev" aria-hidden="true">&#9662;</span>
        </button>
        ${body}
      </div>`;
    }).join('');

    const see = (id, label) => `<button type="button" class="ref-see" data-rule="${id}">${label}</button>`;
    c.innerHTML = `
      <div class="step-header"><h2>Force Powers ${Reference.link('forcepower')}</h2>
        <p class="tt-how">Buy a power's basic form first. After that, an upgrade can be bought once it has a line
          to something you own. ${isPhone() ? 'Tap an upgrade to read it and to buy or refund it.' : 'Click an upgrade to buy it; click an owned one to refund it.'}</p></div>
      <div class="tt-sum">
        <div class="tt-sum-cell"><span class="tt-sum-val">${rating}</span><span class="tt-sum-lbl">Force rating</span></div>
        <div class="tt-sum-cell"><span class="tt-sum-val">${free}${held ? `<small>/${rating}</small>` : ''}</span><span class="tt-sum-lbl">${held ? 'dice free (' + held + ' held)' : 'dice to roll'}</span></div>
        <div class="tt-sum-cell${bal < 0 ? ' warn' : ''}"><span class="tt-sum-val">${bal}</span><span class="tt-sum-lbl">XP to spend</span></div>
        <div class="tt-sum-cell"><span class="tt-sum-val">${d.force_power_xp || 0}</span><span class="tt-sum-lbl">XP in powers</span></div>
      </div>
      <details class="fp-howto"${_fpHowOpen ? ' open' : ''}>
        <summary><span class="fold-lbl">How Force powers work</span></summary>
        <ol class="ref-steps">
          <li><strong>Using a power is an action.</strong> Roll your Force dice: you have ${rating}${held ? `, with ${held} held back by ongoing effects, so ${free} to roll` : ''}.</li>
          <li><strong>Each light side pip ${sym('[LIGHT]')} is a Force point.</strong> Dark side pips ${sym('[DARK]')} give nothing, unless you pay for them (step 5).</li>
          <li><strong>Spend the points on the power.</strong> The basic power says what a point buys. Every upgrade you own is one more thing you can spend points on in the same use.</li>
          <li><strong>"Commit" means hold a die back.</strong> Some effects last for as long as you set Force dice aside. You roll that many fewer until you take them back.</li>
          <li><strong>Dark side pips are there for the taking.</strong> To use them, flip a light side Destiny point to dark and suffer 1 strain for each pip${fad ? ', and take 1 Conflict for each' : ''}.</li>
        </ol>
        <p class="ref-p">More in the Holocron: ${see('forcepower', 'Using a power')}, ${see('darkside', 'the dark side')}, ${see('commit', 'committing dice')}, ${see('upgrades', 'upgrades')}.</p>
      </details>
      <div class="equip-tabs fp-filter">
        <button class="equip-tab${filter === 'mine' ? ' active' : ''}" data-fp-filter="mine">Your powers<span class="equip-tab-count">${ownedKeys.length}</span></button>
        <button class="equip-tab${filter === 'all' ? ' active' : ''}" data-fp-filter="all">All powers<span class="equip-tab-count">${powers.length}</span></button>
      </div>
      <div class="fp-list">${cards || '<div class="empty-state">You own no Force powers yet. Look through <strong>All powers</strong> and buy a basic power to start.</div>'}</div>`;

    // Remember whether the how-to panel is open, so a redraw leaves it as it was.
    const how = c.querySelector('.fp-howto');
    if (how) how.addEventListener('toggle', () => { _fpHowOpen = how.open; });
    c.querySelectorAll('[data-fp-filter]').forEach(b => b.addEventListener('click', () => {
      _fpFilter = b.dataset.fpFilter;
      renderForcePowers();
    }));
    c.querySelectorAll('[data-fp-toggle]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.fpToggle;
      if (_fpOpenSet.has(k)) _fpOpenSet.delete(k); else _fpOpenSet.add(k);
      renderForcePowers();
    }));
    c.querySelectorAll('[data-fp-buy]').forEach(b =>
      b.addEventListener('click', () => buyForcePowerBase(b.dataset.fpBuy)));
    c.querySelectorAll('[data-fp-sell]').forEach(b =>
      b.addEventListener('click', () => sellForcePowerBase(b.dataset.fpSell)));
    c.querySelectorAll('[data-fp-up]').forEach(el => el.addEventListener('click', () => {
      // A phone opens the details sheet; a wide screen has the text in the box
      // already, so a click buys or refunds.
      if (isPhone()) {
        _fpSheet = { key: el.dataset.fpKey, i: +el.dataset.fpUp };
        drawFpSheet();
        if (el.getBoundingClientRect().bottom > window.innerHeight * 0.36) scrollClear(el);
      } else toggleForceUpgrade(el.dataset.fpKey, +el.dataset.fpUp);
    }));

    // The lines between linked boxes are measured from the boxes themselves,
    // once they are laid out (and again once the tab's power-on has settled).
    requestAnimationFrame(drawFpLinks);
    setTimeout(drawFpLinks, 700);
    if (_fpSheet) {
      const p = Engine.getForcePower(_fpSheet.key);
      if (p && isPhone() && _fpOpenSet.has(_fpSheet.key) && c.querySelector(`[data-fp-key="${_fpSheet.key}"]`)) drawFpSheet();
      else closeSheet();
    }
  }

  // Lines joining each upgrade to the boxes it links to (and a tick at the top
  // of those that link to the basic power), lit where both ends are owned.
  function drawFpLinks() {
    document.querySelectorAll('#step-content .fp-grid').forEach(grid => {
      const p = Engine.getForcePower(grid.dataset.fpGrid);
      grid.querySelectorAll('.fp-links').forEach(s => s.remove());
      const gr = grid.getBoundingClientRect();
      if (!p || !gr.width) return;
      const n1 = v => Math.round(v * 10) / 10;
      const box = n => {
        const el = grid.querySelector(`[data-fp-up="${n - 1}"]`);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { l: r.left - gr.left, r: r.right - gr.left, t: r.top - gr.top, b: r.bottom - gr.top };
      };
      const own = n => n === 0 ? Engine.fpBaseOwned(state, p.key) : Engine.fpUpgradeOwned(state, p.key, n - 1);
      const line = (x1, y1, x2, y2, lit) => `<line class="fp-link${lit ? ' lit' : ''}" x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}"/>`;
      let lines = '';
      for (const [a, b] of p.links || []) {
        const lit = own(a) && own(b);
        if (a === 0 || b === 0) {
          const B = box(a === 0 ? b : a);
          if (B) lines += line((B.l + B.r) / 2, 0, (B.l + B.r) / 2, B.t, lit);
          continue;
        }
        const A = box(a), B = box(b);
        if (!A || !B) continue;
        const ol = Math.max(A.l, B.l), or = Math.min(A.r, B.r);
        if (or > ol && Math.abs(A.t - B.t) > 2) {          // one above the other
          const x = (ol + or) / 2;
          lines += A.b <= B.t ? line(x, A.b, x, B.t, lit) : line(x, B.b, x, A.t, lit);
        } else {                                            // side by side
          const y = (Math.max(A.t, B.t) + Math.min(A.b, B.b)) / 2;
          lines += A.r <= B.l ? line(A.r, y, B.l, y, lit) : line(B.r, y, A.l, y, lit);
        }
      }
      grid.insertAdjacentHTML('afterbegin',
        `<svg class="fp-links" width="${n1(gr.width)}" height="${n1(gr.height)}" viewBox="0 0 ${n1(gr.width)} ${n1(gr.height)}" aria-hidden="true">${lines}</svg>`);
    });
  }

  // The phone's details sheet for one upgrade: what it does, what unlocks it,
  // and the Buy or Refund button. Redrawn after each purchase.
  function drawFpSheet() {
    const { key, i } = _fpSheet;
    const p = Engine.getForcePower(key);
    const cc = p && p.cells[i];
    if (!cc) { closeSheet(); return; }
    const d = Engine.derive(state);
    const bal = d ? d.xp_remaining : 0;
    const has = Engine.fpUpgradeOwned(state, key, i);
    const can = Engine.fpCanBuyUpgrade(state, key, i);
    const baseOwned = Engine.fpBaseOwned(state, key);
    const grid = $(`#step-content .fp-grid[data-fp-grid="${key}"]`);
    document.querySelectorAll('#step-content .fp-armed').forEach(n => n.classList.remove('fp-armed'));
    const cell = grid && grid.querySelector(`[data-fp-up="${i}"]`);
    if (cell) cell.classList.add('fp-armed');

    // What unlocks it: each linked box, named once.
    const via = [...new Set((Engine.fpAdjacency(p)[i + 1] || []).map(n => n === 0
      ? 'the <strong>basic power</strong>'
      : `<strong>${esc(p.cells[n - 1].name)}</strong> (row ${p.cells[n - 1].row + 1})`))];
    const viaText = via.length > 1 ? via.slice(0, -1).join(', ') + ' or ' + via[via.length - 1] : via.join('');
    let note = '', noteCls = '';
    if (has) note = Engine.fpRefundSafe(state, key, i)
      ? `Owned. Refunding it gives back ${cc.xp} XP.`
      : 'Owned. It cannot be refunded yet, because another upgrade you own is only reached through it.';
    else if (!baseOwned) { note = 'Buy the basic power first.'; noteCls = 'locked'; }
    else if (can && cc.xp > bal) { note = `You have ${bal} XP, which is ${cc.xp - bal} short.`; noteCls = 'warn'; }
    else if (can) note = `You have ${bal} XP. Buying this leaves ${bal - cc.xp}.`;
    else { note = `Locked. Buy ${viaText} first: ${via.length > 1 ? 'each has' : 'it has'} a line to this box.`; noteCls = 'locked'; }

    const step = dir => {
      const j = (i + dir + p.cells.length) % p.cells.length;
      _fpSheet = { key, i: j };
      drawFpSheet();
      scrollClear(grid && grid.querySelector(`[data-fp-up="${j}"]`));
    };
    showSheet({
      kicker: `${esc(p.name)} &middot; row ${cc.row + 1} &middot; ${cc.xp} XP`,
      title: cc.name,
      body: `<p>${sym(cc.text)}</p>`,
      note, noteCls,
      actions: [
        { label: '&#8249;', aria: 'Previous upgrade', act: () => step(-1) },
        { label: '&#8250;', aria: 'Next upgrade', act: () => step(1) },
        has
          ? { label: `Refund &middot; +${cc.xp} XP`, grow: true, disabled: !Engine.fpRefundSafe(state, key, i), act: () => toggleForceUpgrade(key, i) }
          : { label: `Buy &middot; ${cc.xp} XP`, cls: 'btn-primary', grow: true, disabled: !can || cc.xp > bal, act: () => toggleForceUpgrade(key, i) },
      ],
      onClose: () => {
        _fpSheet = null;
        document.querySelectorAll('#step-content .fp-armed').forEach(n => n.classList.remove('fp-armed'));
      },
    });
  }

  // ── Step: Talents ─────────────────────────────────────────────────────────
  // UI-only state: which owned tree is on screen, and whether the buy-a-
  // specialization picker has replaced it.
  let _ttSpec = null;
  let _ttPicker = false;
  let _ttPreview = null;        // the specialization being looked over in the picker, not yet bought
  let _ttPickAt = 0;            // where the picker was scrolled to when it opened
  let _ttQuery = '';
  let _ttEdit = false;          // routing editor open on the current tree
  let _ttSheet = null;          // { spec, idx }: the talent the phone's details sheet is showing
  let _sigSheet = null;         // { key, i }: the signature ability box it is showing (i = -1: the basic form)

  // ── Talent tree routing editor ────────────────────────────────────────────
  // Seventeen official trees shipped without their printed connector layout,
  // and any of the rest could be wrong. Routing drawn here is kept apart from
  // the character (it describes the book, not the build) and can be copied out
  // as a data patch for data/specializations.js.
  const ROUTING_KEY = 'sw_routing_v1';
  let _routing = {};
  function loadRouting() {
    try {
      const raw = JSON.parse(localStorage.getItem(ROUTING_KEY) || '{}');
      _routing = {};
      for (const k of Object.keys(raw)) if (Engine.isConnArray(raw[k])) _routing[k] = raw[k];
    } catch (_) { _routing = {}; }
    Engine.setRouting(_routing);
  }
  function saveRouting() {
    try { localStorage.setItem(ROUTING_KEY, JSON.stringify(_routing)); } catch (_) {}
    Engine.setRouting(_routing);
  }

  // A link is one edge shared by two boxes, so both masks carry it: right on
  // the left box pairs with left on the right box, down with up. Writing both
  // keeps the array in the same shape the shipped data uses.
  const EDGE_BITS = { h: [8, 4], v: [2, 1] };
  function edgeIndices(kind, r, c) {
    return kind === 'h' ? [r * 4 + c, r * 4 + c + 1] : [r * 4 + c, (r + 1) * 4 + c];
  }
  function edgeOn(conns, kind, r, c) {
    if (!conns) return false;
    const [i, j] = edgeIndices(kind, r, c), [bi, bj] = EDGE_BITS[kind];
    return !!(conns[i] & bi) || !!(conns[j] & bj);
  }
  function toggleEdge(specKey, kind, r, c) {
    const spec = Engine.getSpec(specKey);
    // Seed from the normalized view, so the four shipped trees that record a
    // link on one box only do not carry that asymmetry into the patch.
    const conns = (Engine.specConnections(spec) || new Array(20).fill(0)).slice();
    const [i, j] = edgeIndices(kind, r, c), [bi, bj] = EDGE_BITS[kind];
    if (edgeOn(conns, kind, r, c)) { conns[i] &= ~bi; conns[j] &= ~bj; }
    else                           { conns[i] |=  bi; conns[j] |=  bj; }
    _routing[specKey] = conns;
    saveRouting();
  }
  function resetRouting(specKey) { delete _routing[specKey]; saveRouting(); }

  const TALENT_COSTS = [5, 10, 15, 20, 25];
  function treeXp(specKey, st = state) {
    const bought = (st.talentPurchases || {})[specKey] || [];
    return bought.reduce((s, p, i) => p ? s + TALENT_COSTS[Math.floor(i / 4)] : s, 0);
  }

  // Buying a specialization unlocks its tree and marks its skills as career
  // skills. Only the starting specialization ever granted free skill ranks, so
  // nothing about the free-rank picks changes here.
  function buySpec(key) {
    const sp = Engine.getSpec(key);
    if (!sp || Engine.ownedSpecKeys(state).includes(key)) return;
    if (Engine.specForceShort(state, key)) return;
    const cost = Engine.nextSpecCost(state, key);
    const d = Engine.derive(state);
    const after = (d ? d.xp_remaining : 0) - cost;
    const msg = `Buy the ${sp.name} specialization for ${cost} XP?` +
      (after < 0 ? `\n\nThat is more XP than you have. Your balance would go to ${after}.` : `\n\nThat leaves you ${after} XP.`);
    askConfirm(msg, () => {
      if (!Array.isArray(state.extraSpecKeys)) state.extraSpecKeys = [];
      state.extraSpecKeys.push(key);
      // A tree bought now starts empty, even if this specialization was briefly
      // the starting one earlier in the session and left purchases behind.
      if (state.talentPurchases) delete state.talentPurchases[key];
      if (getPlayMode() === 'play') postLedger('xp', 'Specialization: ' + sp.name, -cost);
      _ttSpec = key; _ttPicker = false; _ttPreview = null; _ttQuery = '';
      saveState(); render();
    });
  }
  // Dropping a bought specialization refunds it and everything sunk into its
  // tree. The starting specialization cannot be dropped; it is changed on the
  // Specialization step instead.
  function dropSpec(key) {
    const i = (state.extraSpecKeys || []).indexOf(key);
    if (i < 0) return;
    const sp = Engine.getSpec(key);
    const spent = treeXp(key);
    // Dropping one re-prices every specialization bought after it, so the real
    // refund is the change in total specialization spend, not this one's price.
    const after = Object.assign({}, state, { extraSpecKeys: state.extraSpecKeys.filter((_, n) => n !== i) });
    const refund = Engine.specXpSpent(state) - Engine.specXpSpent(after) + spent;
    // Dropping a tree takes its talents with it, which can pull the free
    // inherited link out from under another tree. Refuse rather than leave an
    // illegal build behind, and name what has to be undone first.
    const probe = Object.assign({}, after, {
      talentPurchases: Object.assign({}, state.talentPurchases),
    });
    delete probe.talentPurchases[key];
    // Only trees this drop actually breaks count. A tree already carrying
    // stranded talents is not this specialization's fault, and blocking on it
    // would make that tree impossible to get rid of.
    const broken = Engine.ownedSpecKeys(probe)
      .filter(k => {
        const after = Engine.strandedTalents(probe, k);
        if (!after.size) return false;
        const before = Engine.strandedTalents(state, k);
        for (const i of after) if (!before.has(i)) return true;
        return false;
      })
      .map(k => (Engine.getSpec(k) || {}).name || k);
    if (broken.length) {
      askNotice(`Dropping ${sp ? sp.name : key} would strand talents in ${broken.join(' and ')}, ` +
            `which were bought through a talent this tree supplies for free.\n\n` +
            `Refund those talents first, then drop this specialization.`);
      return;
    }
    const talents = ((state.talentPurchases || {})[key] || []).filter(Boolean).length;
    const msg = `Drop the ${sp ? sp.name : key} specialization?` +
      (talents ? `\n\nThis also refunds the ${talents} talent${talents > 1 ? 's' : ''} bought in its tree.` : '') +
      `\n\n${refund} XP comes back.`;
    askConfirm(msg, () => {
      state.extraSpecKeys.splice(i, 1);
      if (state.talentPurchases) delete state.talentPurchases[key];
      if (state.specSkillChoices) delete state.specSkillChoices[key];
      for (const id of Object.keys(state.dedicationChoices || {})) {
        if (id.slice(0, key.length + 1) === key + ':') delete state.dedicationChoices[id];
      }
      if (getPlayMode() === 'play') postLedger('xp', 'Dropped: ' + (sp ? sp.name : key), refund);
      if (_ttSpec === key) _ttSpec = null;
      saveState(); render();
    });
  }

  // The buy-a-specialization picker: every specialization the character does
  // not own, grouped by what it would cost them.
  function renderSpecPicker(c, d) {
    const owned = new Set(Engine.ownedSpecKeys(state));
    if (_ttPreview && Engine.getSpec(_ttPreview) && !owned.has(_ttPreview)) { renderSpecPreview(c, d, _ttPreview); return; }
    _ttPreview = null;
    const q = _ttQuery.trim().toLowerCase();
    const groups = { career: [], universal: [], other: [] };
    for (const sp of (SW.specializations || [])) {
      if (sp.homebrew || owned.has(sp.key)) continue;
      if (q && !sp.name.toLowerCase().includes(q)) continue;
      groups[Engine.specStatus(state, sp.key)].push(sp);
    }
    // Baseline price with no surcharge: what one of your own (or a universal) costs.
    const cost = 10 * (((state.extraSpecKeys || []).length) + 2);
    const remaining = d ? d.xp_remaining : 0;

    const rowHtml = sp => {
      const price = Engine.nextSpecCost(state, sp.key);
      const skills = (sp.bonus_career_skills || []).filter(Boolean);
      const careers = (sp.careers || []).join(', ');
      const short = Engine.specForceShort(state, sp.key);
      return `
        <div class="spick-row${price > remaining || short ? ' spick-dear' : ''}">
          <div class="spick-main">
            <div class="spick-name">${esc(sp.name)}</div>
            <div class="spick-meta">${careers ? esc(careers) : 'Universal (any career)'}${short ? ` &middot; <b class="spec-need">Needs Force rating ${short}</b>` : ''}</div>
            ${skills.length ? `<div class="spick-skills">${skills.map(s => `<span>${esc(cleanSkillName(s))}</span>`).join('')}</div>` : ''}
          </div>
          <div class="spick-buy">
            <div class="spick-cost">${price}<i>XP</i></div>
            <button class="btn btn-secondary btn-sm" data-preview-spec="${esc(sp.key)}" aria-label="Preview ${esc(sp.name)}">Preview</button>
            <button class="btn btn-primary btn-sm" data-buy-spec="${esc(sp.key)}" aria-label="Buy ${esc(sp.name)}"${short ? ' disabled' : ''}>Buy</button>
          </div>
        </div>`;
    };
    const section = (title, list, note) => list.length
      ? `<div class="spick-sec"><div class="spick-sec-h">${title}<span class="equip-tab-count">${list.length}</span></div>
         ${note ? `<div class="spick-note">${note}</div>` : ''}${list.map(rowHtml).join('')}</div>`
      : '';

    const career = Engine.getCareer(state.careerKey);
    c.innerHTML = `
      <div class="step-header"><h2>Add a Specialization</h2>
        <p>Your next specialization costs <strong>${cost} XP</strong> (10 XP times the number you would
        then own), or 10 more if it belongs to another career; universal ones never cost extra. Its talent
        tree opens and its skills become career skills, but it gives no free ranks: only your starting
        specialization did. You have <strong class="tt-xp-spent">${remaining} XP</strong>.</p></div>
      <div class="spick-toolbar">
        <input type="search" id="spick-q" placeholder="Search specializations..." value="${esc(_ttQuery)}">
        <button class="btn btn-secondary btn-sm" data-tt-spec="__back">Back to trees</button>
      </div>
      <div class="spick-list">
        ${section(career ? esc(career.name) + ' specializations' : 'Your career', groups.career)}
        ${section('Universal', groups.universal, 'Belong to no career, so they cost the same as one of your own.')}
        ${section('Other careers', groups.other, 'Cost 10 XP more than one of your own.')}
        ${(groups.career.length + groups.universal.length + groups.other.length) ? '' : '<div class="empty-state">No specializations match that search.</div>'}
      </div>`;

    // Bind on the elements this render just created, never on #step-content:
    // that container outlives every render, so listeners left on it would pile
    // up one per keystroke as the search redraws the list.
    const qEl = $('#spick-q');
    qEl.addEventListener('input', () => {
      _ttQuery = qEl.value;
      const at = qEl.selectionStart;
      renderSpecPicker(c, d);
      // Redrawing the list replaces the field, so put the caret back.
      const fresh = $('#spick-q');
      if (fresh) { fresh.focus(); fresh.setSelectionRange(at, at); }
    });
    c.querySelector('[data-tt-spec="__back"]').addEventListener('click', () => {
      _ttPicker = false; _ttQuery = ''; renderTalents();
    });
    c.querySelector('.spick-list').addEventListener('click', e => {
      const look = e.target.closest('[data-preview-spec]');
      if (look) {
        _ttPickAt = window.scrollY; _ttPreview = look.dataset.previewSpec;
        renderTalents(); window.scrollTo(0, 0);
        return;
      }
      const b = e.target.closest('[data-buy-spec]');
      if (b) buySpec(b.dataset.buySpec);
    });
  }

  // A specialization looked over before it is bought: its whole tree with
  // every talent to read, what it would add to this character, and the price.
  // Nothing here can be bought except the specialization itself.
  function renderSpecPreview(c, d, key) {
    const sp = Engine.getSpec(key);
    const price = Engine.nextSpecCost(state, key);
    const bal = d ? d.xp_remaining : 0;
    const names = Engine.treeTalentNames(sp).slice();
    while (names.length < 20) names.push('');
    const conns = Engine.specConnections(sp);
    const link = (i, j, a, b) => !!conns && (!!(conns[i] & a) || !!(conns[j] & b));
    const free = names.map(n => !!n && Engine.talentAutoOwned(state, key, n));

    // The same character with this specialization, to say what changes.
    const probe = Object.assign({}, state, { extraSpecKeys: (state.extraSpecKeys || []).concat(key) });
    const had = Engine.careerSkillSet(state), gets = [...Engine.careerSkillSet(probe)].filter(k => !had.has(k));
    const listed = (sp.bonus_career_skills || []).filter(Boolean);
    const after = Engine.derive(probe);
    const gain = after && d ? after.force_rating - d.force_rating : 0;
    const pick = Engine.specSkillChoice(sp);
    const nFree = free.filter(Boolean).length;
    const facts = [
      listed.length ? `Its skills: ${listed.map(n => esc(cleanSkillName(n))).join(', ')}.` : 'It adds no career skills of its own.',
      gets.length ? `New career skills for you: <strong>${gets.map(k => esc(skillName(k))).join(', ')}</strong>.`
        : listed.length && !pick ? 'All of them are career skills for you already.' : '',
      pick ? `You also pick one ${esc(pick.type)} skill to become a career skill.` : '',
      gain > 0 ? `Gives you Force rating ${after.force_rating}.` : '',
      nFree ? `You own ${nFree} of its talents already, so ${nFree === 1 ? 'it is' : 'they are'} free here.` : '',
    ].filter(Boolean);

    let cells = '';
    for (let i = 0; i < 20; i++) {
      const r = i >> 2, col = i & 3, name = names[i];
      const tal = name ? Engine.getTalent(name) : null;
      const active = tal && tal.activation && !/passive/i.test(tal.activation);
      cells += name ? `<div class="tt-node tt-look${free[i] ? ' tt-purchased tt-auto' : ''}${active ? ' tt-active' : ''}" role="button" tabindex="0" data-look="${i}"
          data-tip-type="talent" data-tip-name="${esc(name)}" style="grid-row:${r * 2 + 1};grid-column:${col * 2 + 1}">
          <div class="tt-name">${esc(name)}</div>
          <div class="tt-meta"><span class="tt-kind">${active ? 'Active' : 'Passive'}</span><span class="tt-dot"> &bull; </span><span class="tt-cost">${free[i] ? 'free' : TALENT_COSTS[r] + ' XP'}</span></div>
        </div>` : '';
      if (col < 3) cells += `<div class="tt-hconn" style="grid-row:${r * 2 + 1};grid-column:${col * 2 + 2}">${link(i, i + 1, 8, 4) ? '<div class="tt-hline"></div>' : ''}</div>`;
      if (r < 4) cells += `<div class="tt-vconn" style="grid-row:${r * 2 + 2};grid-column:${col * 2 + 1}">${link(i, i + 4, 2, 1) ? '<div class="tt-vline"></div>' : ''}</div>`;
    }
    const blurb = SPEC_BLURBS[key] || '';
    const careers = (sp.careers || []).join(', ');
    c.innerHTML = `
      <div class="step-header"><h2>${esc(sp.name)}</h2>
        <p>A look at this specialization before you buy it. ${isPhone() ? 'Tap' : 'Click'} a talent to read it.</p></div>
      <div class="spick-look">
        <div class="spick-look-main">
          <div class="spick-meta">Preview &middot; ${careers ? esc(careers) : 'Universal (any career)'} &middot; ${isPhone() ? 'tap' : 'click'} a talent to read it</div>
          ${blurb ? `<p>${blurb}</p>` : ''}
          <ul>${facts.map(f => `<li>${f}</li>`).join('')}</ul>
        </div>
        <div class="spick-look-buy">
          <div class="spick-cost">${price}<i>XP</i></div>
          <div class="spick-meta">${Engine.specForceShort(state, key) ? `<b class="spec-need">Needs Force rating ${Engine.specForceShort(state, key)}</b>, so it cannot be bought yet.` : price > bal ? `You have ${bal} XP, ${price - bal} short.` : `You have ${bal} XP. This leaves ${bal - price}.`}</div>
          <div class="spick-look-acts">
            <button class="btn btn-secondary btn-sm" data-look-back>Back to the list</button>
            <button class="btn btn-primary btn-sm" data-buy-spec="${esc(key)}"${Engine.specForceShort(state, key) ? ' disabled' : ''}>Buy</button>
          </div>
        </div>
      </div>
      ${conns ? '' : '<div class="tt-unrouted">The lines between this tree\'s talents are not on file, so none are drawn.</div>'}
      <div class="talent-tree-wrap"><div class="tt-grid" id="talent-tree-grid">${cells}</div></div>`;

    c.querySelector('[data-look-back]').addEventListener('click', () => {
      closeSheet(); _ttPreview = null;
      renderTalents(); window.scrollTo(0, _ttPickAt);
    });
    c.querySelector('[data-buy-spec]').addEventListener('click', () => buySpec(key));
    const grid = c.querySelector('#talent-tree-grid');
    const read = i => {
      const node = grid.querySelector(`[data-look="${i}"]`);
      grid.querySelectorAll('.tt-armed').forEach(n => n.classList.remove('tt-armed'));
      node.classList.add('tt-armed');
      if (!isPhone()) { showTooltip(node, tooltipContent('talent', names[i], key)); return; }
      hideTooltip();
      const tal = Engine.getTalent(names[i]);
      Sheet.shutChips('tal:' + names[i]);
      const step = dir => { let j = i; do { j = (j + dir + 20) % 20; } while (!names[j]); read(j); };
      showSheet({
        kicker: `${esc(sp.name)} &middot; ${free[i] ? 'free' : TALENT_COSTS[i >> 2] + ' XP'}`,
        title: names[i],
        tags: `<span class="pf-tag">Row ${(i >> 2) + 1}</span>` + (tal ? `<span class="pf-tag">${esc(tal.activation || 'Passive')}</span><span class="pf-tag">${tal.ranked ? 'Ranked' : 'Not ranked'}</span>` : ''),
        body: (tal && tal.description ? `<p>${sym(tal.description)}</p>` : '<p class="dsheet-ref">No description on file for this talent.</p>')
          + (tal ? `<div class="talent-foot">${Sheet.talentChips('tal:' + tal.name, tal, state.game, [key])}</div>` : ''),
        actions: [
          { label: '&#8249;', aria: 'Previous talent', act: () => step(-1) },
          { label: '&#8250;', aria: 'Next talent', act: () => step(1) },
        ],
        onClose: () => grid.querySelectorAll('.tt-armed').forEach(n => n.classList.remove('tt-armed')),
      });
      scrollClear(node);
    };
    grid.addEventListener('click', e => { const n = e.target.closest('[data-look]'); if (n) read(+n.dataset.look); });
    grid.addEventListener('keydown', e => {
      const n = (e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-look]');
      if (n) { e.preventDefault(); read(+n.dataset.look); }
    });
  }

  function renderTalents() {
    const c = $('#step-content');
    const owned = Engine.ownedSpecKeys(state);
    if (!owned.length) {
      c.innerHTML = '<div class="empty-state">Select a specialization first.</div>';
      return;
    }
    const d = Engine.derive(state);
    if (_ttPicker) { renderSpecPicker(c, d); return; }

    // Fall back to the starting tree if the remembered one is no longer owned.
    const specKey = owned.includes(_ttSpec) ? _ttSpec : owned[0];
    _ttSpec = specKey;
    const spec = Engine.getSpec(specKey);
    if (!spec || !spec.talent_tree || !spec.talent_tree.length) {
      c.innerHTML = '<div class="empty-state">That specialization has no talent tree on file.</div>';
      return;
    }

    // Trees whose printed routing never made it into the data set draw no
    // connectors and enforce no prerequisites, with a banner saying as much.
    const conns    = Engine.specConnections(spec);   // array of 20 bitmasks, or null
    const routed   = !!conns;
    const editing  = _ttEdit;
    const edited   = Object.prototype.hasOwnProperty.call(_routing, specKey);
    if (!state.talentPurchases)          state.talentPurchases = {};
    if (!state.talentPurchases[specKey]) state.talentPurchases[specKey] = new Array(20).fill(false);
    const purchases = state.talentPurchases[specKey];

    // Flatten talent names to a 20-element array (row-major)
    const names = [];
    for (const row of spec.talent_tree) {
      for (const n of (row.talents || [])) names.push(n);
    }
    while (names.length < 20) names.push('');

    // An unranked talent already owned from another tree comes free here and
    // still links purchases below it, so it counts as owned for every check.
    const autoFlags = names.map((n, i) => !purchases[i] && Engine.talentAutoOwned(state, specKey, n));
    const ownedAt = i => !!purchases[i] || autoFlags[i];

    // Connection bitmask helpers (bit0=up, bit1=down, bit2=left, bit3=right)
    function getConn(r, col) {
      return conns ? conns[r * 4 + col] : 0;
    }
    function linked(r1, c1, r2, c2) {
      if (r1 === r2 && c2 === c1 + 1) return !!(getConn(r1,c1) & 8) || !!(getConn(r2,c2) & 4);
      if (r1 === r2 && c2 === c1 - 1) return !!(getConn(r1,c1) & 4) || !!(getConn(r2,c2) & 8);
      if (c1 === c2 && r2 === r1 + 1) return !!(getConn(r1,c1) & 2) || !!(getConn(r2,c2) & 1);
      if (c1 === c2 && r2 === r1 - 1) return !!(getConn(r1,c1) & 1) || !!(getConn(r2,c2) & 2);
      return false;
    }

    function adjacentPurchased(r, col) {
      return [[r-1,col],[r+1,col],[r,col-1],[r,col+1]].some(
        ([nr,nc]) => nr>=0&&nr<5&&nc>=0&&nc<4 && ownedAt(nr*4+nc) && linked(r,col,nr,nc));
    }
    // A Force talent "can only be USED by individuals who have a Force rating of
    // 1 or higher" (EotE Core p.286). Owning one is legal, so nothing is blocked
    // at the till; the engine simply gives it no effect until the character is
    // Force sensitive. Blocking the purchase instead would also wall off the
    // ordinary talents sitting behind it in the tree, which no rule supports.
    function forceInert(r, col) {
      return Engine.isForceTalent(names[r*4+col]) && (!d || !d.force_sensitive);
    }
    function canBuy(r, col) {
      if (ownedAt(r*4+col) || !names[r*4+col]) return false;
      if (!routed) return true;   // routing unknown, so the printed tree is the referee
      return r === 0 || adjacentPurchased(r, col);
    }
    // A refund has to leave EVERY owned tree legal, not just this one: the
    // talent being given up may be the free inherited link another tree was
    // built through.
    function canSell(r, col) {
      if (!purchases[r*4+col]) return false;   // a free inherited talent is not yours to refund
      return Engine.refundIsSafe(state, specKey, r*4+col);
    }

    const COSTS = TALENT_COSTS;
    const talentXp = treeXp(specKey);

    // Build 7-col × 9-row grid (talent cells on even indices, connectors on odd)
    let cells = '';
    for (let gr=0; gr<9; gr++) {
      for (let gc=0; gc<7; gc++) {
        const isTR = gr%2===0, isTC = gc%2===0;
        const r = gr>>1, col = gc>>1;
        const gRow = gr+1, gCol = gc+1;

        if (isTR && isTC) {
          const idx    = r*4+col;
          const name   = names[idx] || '';
          const bought = purchases[idx];
          const auto   = autoFlags[idx];
          const buyable = canBuy(r,col);
          const tal    = name ? Engine.getTalent(name) : null;
          const isActive = tal && tal.activation && !tal.activation.toLowerCase().includes('passive');
          const fInert = forceInert(r, col);
          let cls = 'tt-node';
          if (bought)       cls += ' tt-purchased';
          else if (auto)    cls += ' tt-purchased tt-auto';
          else if (buyable) cls += ' tt-buyable';
          else              cls += ' tt-locked';
          // Owned but doing nothing, or buyable but would do nothing yet.
          const fOrphan = fInert && (bought || auto);
          if (fInert && !fOrphan) cls += ' tt-force-locked';
          if (fOrphan)            cls += ' tt-force-orphan';
          if (isActive)     cls += ' tt-active';
          // Can be bought, but costs more XP than there is to spend.
          if (buyable && d && COSTS[r] > d.xp_remaining) cls += ' tt-poor';
          cells += `<div class="${cls}" data-r="${r}" data-c="${col}"
            ${fInert ? `title="Force talent. ${fOrphan ? 'Does nothing' : 'Will do nothing'} until you have a Force rating of 1 or higher."` : ''}
            data-tip-type="talent" data-tip-name="${name.replace(/"/g,'&quot;')}"
            style="grid-row:${gRow};grid-column:${gCol}">
            <div class="tt-name">${name}</div>
            <div class="tt-meta"><span class="tt-kind">${isActive?'Active':'Passive'}</span><span class="tt-dot"> &bull; </span><span class="tt-cost">${auto ? 'free' : COSTS[r] + ' XP'}</span></div>
            ${bought || auto ? '<div class="tt-check">&#10003;</div>' : ''}
          </div>`;

        } else if (isTR && !isTC) {
          const has = linked(r,col,r,col+1);
          const act = has && ownedAt(r*4+col) && ownedAt(r*4+col+1);
          const edit = editing
            ? ` tt-edge${has ? ' tt-edge-on' : ''}" data-edge="h" data-er="${r}" data-ec="${col}"
                title="${has ? 'Remove' : 'Add'} the link between ${esc(names[r*4+col]||'?')} and ${esc(names[r*4+col+1]||'?')}`
            : '';
          cells += `<div class="tt-hconn${edit}" style="grid-row:${gRow};grid-column:${gCol}">
            ${has ? `<div class="tt-hline${act?' tt-lit':''}"></div>` : ''}
          </div>`;

        } else if (!isTR && isTC) {
          const has = r<4 && linked(r,col,r+1,col);
          const act = has && ownedAt(r*4+col) && ownedAt((r+1)*4+col);
          const edit = editing && r<4
            ? ` tt-edge${has ? ' tt-edge-on' : ''}" data-edge="v" data-er="${r}" data-ec="${col}"
                title="${has ? 'Remove' : 'Add'} the link between ${esc(names[r*4+col]||'?')} and ${esc(names[(r+1)*4+col]||'?')}`
            : '';
          cells += `<div class="tt-vconn${edit}" style="grid-row:${gRow};grid-column:${gCol}">
            ${has ? `<div class="tt-vline${act?' tt-lit':''}"></div>` : ''}
          </div>`;

        } else {
          cells += `<div style="grid-row:${gRow};grid-column:${gCol}"></div>`;
        }
      }
    }

    // Signature ability for this tree. It hangs off the bottom of the tree it is
    // attached to, which is where the book draws it.
    let sigSection = '';
    (() => {
      const attached = Engine.sigOnSpec(state, specKey);
      const forCareer = Engine.signaturesForCareer(state.careerKey);
      const isCareerSpec = Engine.specStatus(state, specKey) === 'career';
      if (!forCareer.length) return;
      if (!attached && !isCareerSpec) return;   // only in-career trees can take one

      if (!attached) {
        const rows = forCareer.map(sig => {
          const taken = Engine.sigAttachedSpec(state, sig.key);
          const missing = Engine.sigMissingTalents(state, sig.key, specKey);
          const ok = Engine.sigCanAttach(state, sig.key, specKey);
          const need = Engine.sigRequiredTalents(sig, spec)
            .map(rq => esc(rq.name || '?')).join(', ');
          return `<div class="sig-offer">
            <div class="sig-offer-main">
              <div class="sig-offer-name">${esc(sig.name)} <span class="pf-tag">${sig.baseXp} XP</span></div>
              <div class="sig-need">Attaches through: ${need || 'no nodes'}</div>
              <div class="att-base">${sym(sig.baseText)}</div>
              <details class="sig-ups"><summary>Its ${sig.upgrades.length} upgrades</summary>
                <ul>${sig.upgrades.map(u => `<li><strong>${esc(u.name)}</strong> (${u.xp} XP): ${sym(u.text)}</li>`).join('')}</ul></details>
              <div class="talent-foot">${Sheet.bookChip('sig:' + sig.key, sig.sources, state.game)}</div>
            </div>
            <div class="spick-buy">
              ${taken ? `<em>on ${esc((Engine.getSpec(taken) || {}).name || taken)}</em>`
                : ok ? `<button class="btn btn-primary btn-sm" data-sig-attach="${esc(sig.key)}">Choose</button>`
                : `<em>needs ${missing.map(m => esc(m.name || '?')).join(', ')}</em>`}
            </div>
          </div>`;
        }).join('');
        sigSection = `<div class="sig-panel">
          <div class="sig-head"><strong>Signature ability</strong>
            <span class="pf-tag">${esc((Engine.getCareer(state.careerKey) || {}).name || '')}</span></div>
          <p class="ded-choices-note">Choose one for the bottom of this tree once you own the bottom-row
          talents it attaches through. A tree takes only one${sigCanChange() ? '' : ', and the choice is permanent once you spend XP on it'}.</p>
          ${rows}
        </div>`;
        return;
      }

      const sig = Engine.getSignature(attached);
      const baseOwned = Engine.sigBaseOwned(state, attached);
      const bal = d ? d.xp_remaining : 0;
      const cells = sig.upgrades.map((u, i) => {
        const owned = Engine.sigUpgradeOwned(state, attached, i);
        const can = Engine.sigCanBuyUpgrade(state, attached, i);
        const cls = owned ? 'sig-up owned' : can ? 'sig-up open' : 'sig-up locked';
        return `<div class="${cls}" data-sig-up="${i}" data-sig-key="${esc(attached)}"
          style="grid-row:${u.row + 1};grid-column:${u.col + 1}">
          <div class="sig-up-name">${esc(u.name)}</div>
          <div class="sig-up-xp">${u.xp} XP</div>
          <div class="sig-up-text">${sym(u.text)}</div>
          ${owned ? '<span class="fp-up-check" aria-hidden="true">&#10003;</span>' : ''}
        </div>`;
      }).join('');
      sigSection = `<div class="sig-panel">
        <div class="sig-head"><strong>${esc(sig.name)}</strong>
          <span class="pf-tag">signature ability</span>
          ${sigCanUnlearn(attached) ? `<button type="button" class="btn btn-secondary btn-sm sig-change" data-sig-change="${esc(attached)}">Unlearn</button>` : ''}</div>
        <div class="sig-base ${baseOwned ? 'owned' : 'open'}" data-sig-base="${esc(attached)}">
          <div class="sig-up-name">Basic form <span class="sig-up-xp">${sig.baseXp} XP</span>
            ${baseOwned ? '<span class="tt-check">&#10003;</span>' : ''}</div>
          <div class="sig-up-text">${sym(sig.baseText)}</div>
          ${baseOwned ? '' : `<div class="sig-buy">
            <button type="button" class="btn btn-primary btn-sm"${sig.baseXp > bal ? ' disabled' : ''}>Buy &middot; ${sig.baseXp} XP</button>
            <span>${sig.baseXp > bal ? `You have ${bal} XP, ${sig.baseXp - bal} short.` : `You have ${bal} XP.`}</span></div>`}
        </div>
        <div class="sig-grid">${cells}</div>
        <p class="ded-choices-note">${baseOwned
          ? 'An upgrade can be bought once it connects to the basic form or to one you already own.'
          : 'Buy the basic form first; the upgrades hang off it.'}${sigCanChange() ? ''
          : sigSpentOn(attached) ? ' With XP spent on it, this choice is permanent by the book and the XP cannot be refunded. Your GM can allow changes under Campaign, Optional Rules.'
          : ' You can unlearn it until you spend XP on it; after that the choice is permanent by the book, with no refunds.'}</p>
      </div>`;
    })();

    // Dedication grants +1 to a characteristic of the player's choice per rank.
    // Every owned tree can carry one, so the pickers cover all of them at once,
    // keyed to the box that earned each rank.
    const dedNodes = Engine.dedicationNodes(state);
    const dedMap = state.dedicationChoices || (state.dedicationChoices = {});
    let dedSection = '';
    if (dedNodes.length) {
      const opt = (sel) => Engine.CHAR_STATS.map(st =>
        `<option value="${st}"${sel === st ? ' selected' : ''}>${st.charAt(0).toUpperCase() + st.slice(1)}</option>`).join('');
      const rows = dedNodes.map((node, k) => {
        const from = owned.length > 1 ? ` <em>(${esc((Engine.getSpec(node.specKey) || {}).name || '')})</em>` : '';
        return `<label class="ded-choice-row">
          <span>Dedication rank ${k + 1}${from}: +1 to</span>
          <select class="ded-choice" data-ded-id="${esc(node.id)}"><option value="">Choose&hellip;</option>${opt(dedMap[node.id])}</select>
        </label>`;
      });
      dedSection = `
        <div class="ded-choices">
          <div class="ded-choices-title">Dedication: characteristic increase</div>
          ${rows.join('')}
          <p class="ded-choices-note">Each rank permanently raises the chosen characteristic by one (max 6). This flows into your thresholds, soak, and dice pools on the sheet.</p>
        </div>`;
    }

    // Talents whose career skills the player picks (Well Rounded, Well Read).
    // One row per slot the character has earned; an unpicked slot grants nothing.
    const skillSlots = (d && d.talent_skill_slots) || [];
    let skillPickSection = '';
    if (skillSlots.length) {
      const picks = state.talentSkillChoices || (state.talentSkillChoices = {});
      const taken = new Set(Object.entries(picks).map(([, v]) => v).filter(Boolean));
      const rows = skillSlots.map(slot => {
        const pool = Engine.careerSkillPickPool(slot.talent);
        const opts = pool.map(s => {
          // A skill already taken by another slot cannot be picked twice.
          const dup = taken.has(s.key) && picks[slot.id] !== s.key;
          return `<option value="${esc(s.key)}"${picks[slot.id] === s.key ? ' selected' : ''}${dup ? ' disabled' : ''}>${esc(s.name)}${dup ? ' (already chosen)' : ''}</option>`;
        }).join('');
        return `<label class="ded-choice-row">
          <span>${esc(slot.talent)}: career skill</span>
          <select class="tsk-choice" data-tsk-id="${esc(slot.id)}"><option value="">Choose&hellip;</option>${opts}</select>
        </label>`;
      });
      skillPickSection = `
        <div class="ded-choices">
          <div class="ded-choices-title">Career skills of your choosing</div>
          ${rows.join('')}
          <p class="ded-choices-note">These talents let you name the skills yourself. Chosen skills are highlighted on the sheet alongside your career and specialization skills.</p>
        </div>`;
    }

    // Talents that name a skill or a characteristic when taken. The pick is
    // permanent, so it lives with the character rather than being re-decided.
    const choiceSlots = (d && d.talent_choice_slots) || [];
    let choiceSection = '';
    if (choiceSlots.length) {
      const picks = state.talentChoices || (state.talentChoices = {});
      const rows = choiceSlots.map(slot => {
        const pool = Engine.talentChoicePool(slot.talent);
        // A talent that forbids naming the same thing twice greys out what its
        // own other slots already took.
        const taken = new Set(slot.distinct
          ? choiceSlots.filter(o => o.talent === slot.talent && o.id !== slot.id && o.chosen).map(o => o.chosen)
          : []);
        const opts = pool.map(o =>
          `<option value="${esc(o.value)}"${picks[slot.id] === o.value ? ' selected' : ''}${taken.has(o.value) ? ' disabled' : ''}>${esc(o.label)}${taken.has(o.value) ? ' (already chosen)' : ''}</option>`).join('');
        return `<label class="ded-choice-row">
          <span>${esc(slot.talent)}: ${esc(slot.label)}</span>
          <select class="tch-choice" data-tch-id="${esc(slot.id)}"><option value="">Choose&hellip;</option>${opts}</select>
        </label>`;
      });
      choiceSection = `
        <div class="ded-choices">
          <div class="ded-choices-title">Talents that name a skill</div>
          ${rows.join('')}
          <p class="ded-choices-note">These talents ask you to name something when you take them, and it stands from
          then on. The pick shows on the skill it applies to, so you can see it while you are rolling.</p>
        </div>`;
    }

    // Jury Rigged used to be picked here, which meant choosing an item from a
    // dropdown on a tab that shows no items. It lives on the gear row now,
    // beside the attachments and crafted options that also change the thing.
    const juryRank = (d && d.talents.find(t => t.name === 'Jury Rigged') || {}).rank || 0;
    const jurySection = juryRank > 0 ? `
      <div class="ded-choices">
        <div class="ded-choices-title">Jury Rigged: tuned equipment</div>
        <p class="ded-choices-note">You have ${juryRank} rank${juryRank === 1 ? '' : 's'}. Point ${juryRank === 1 ? 'it' : 'them'} at a
        weapon or a suit from the <strong>Gear</strong> tab in Play mode: open an item's bench and the
        Jury Rigged options sit under its attachments.</p>
      </div>` : '';

    // One sub-tab per owned tree, plus the door to buying another.
    const tabs = owned.map(k => {
      const sp = Engine.getSpec(k);
      return `<button class="equip-tab${k === specKey ? ' active' : ''}" data-tt-spec="${esc(k)}">
        ${esc(sp ? sp.name : k)}<span class="equip-tab-count">${treeXp(k)} XP</span>
      </button>`;
    }).join('') +
      `<button class="equip-tab tt-add-tab" data-tt-spec="__add" title="Buy another specialization">+ Specialization</button>`;

    const isExtra = (state.extraSpecKeys || []).includes(specKey);
    const status  = Engine.specStatus(state, specKey);
    const statusLabel = status === 'career' ? 'Career specialization'
                      : status === 'universal' ? 'Universal specialization' : 'Other career';

    c.innerHTML = `
      <div class="step-header">
        <h2>${esc(spec.name)} ${Reference.link('talents')}</h2>
        <p class="tt-how">Any talent in the top row can be bought. Below that, you need a line to one you
          already own. ${isPhone() ? 'Tap a talent to read it and to buy or refund it.' : 'Click a talent to read it; click it again to buy or refund it.'}</p>
      </div>
      ${isPhone() ? `
      <div class="tt-switch">
        <label class="tt-pick">
          <span class="tt-pick-lbl">Specialization${owned.length > 1 && owned.includes(specKey) ? ` <b>${owned.indexOf(specKey) + 1} of ${owned.length}</b>` : ''}</span>
          <select data-tt-select aria-label="Choose a specialization tree">${owned.map(k => {
            const sp = Engine.getSpec(k);
            return `<option value="${esc(k)}"${k === specKey ? ' selected' : ''}>${esc(sp ? sp.name : k)} &middot; ${treeXp(k)} XP</option>`;
          }).join('')}</select>
        </label>
        <button type="button" class="btn btn-sm tt-add-btn" data-tt-spec="__add" title="Buy another specialization">+ Add</button>
      </div>` : `<div class="equip-tabs tt-tabs">${tabs}</div>`}
      ${(() => {
        // Where the XP stands, for this tree and for all of them.
        const filled = names.filter(Boolean).length;
        const have = names.filter((n, i) => n && ownedAt(i)).length;
        const bal = d ? d.xp_remaining : 0;
        let canNow = 0, poor = 0;
        for (let i = 0; i < 20; i++) if (canBuy(i >> 2, i & 3)) { canNow++; if (COSTS[i >> 2] > bal) poor++; }
        return `
      <div class="tt-sum">
        <div class="tt-sum-cell${bal < 0 ? ' warn' : ''}"><span class="tt-sum-val">${bal}</span><span class="tt-sum-lbl">XP to spend</span></div>
        <div class="tt-sum-cell"><span class="tt-sum-val tt-xp-spent">${talentXp}</span><span class="tt-sum-lbl">XP in this tree</span></div>
        <div class="tt-sum-cell"><span class="tt-sum-val">${have}<small>/${filled}</small></span><span class="tt-sum-lbl">talents owned</span></div>
        <div class="tt-sum-cell"><span class="tt-sum-val">${d ? d.talent_xp : 0}</span><span class="tt-sum-lbl">XP in all trees</span></div>
      </div>
      <div class="tt-legend">
        <span class="tt-lg tt-lg-owned">Owned</span>
        <span class="tt-lg tt-lg-can">Can buy now (${canNow})</span>
        <span class="tt-lg tt-lg-locked">Locked</span>
        <span class="tt-lg tt-lg-active">Active talent</span>
        ${poor ? '<span class="tt-lg tt-lg-poor">costs more than you have</span>' : ''}
      </div>`;
      })()}
      <div class="tt-treebar">
        <span class="pf-tag">${statusLabel}</span>
        ${isExtra ? `<button class="btn btn-secondary btn-sm" data-drop-spec="${esc(specKey)}"
            title="Refund this specialization and everything bought in its tree">Drop specialization</button>` : ''}
        ${(() => {
          const ch = Engine.specSkillChoice(spec);
          if (!ch) return '';
          const cur = (state.specSkillChoices || {})[specKey] || '';
          return `<label class="tt-skill-choice${cur ? '' : ' unset'}" title="This specialization makes one ${esc(ch.type)} skill of your choice a career skill">
            ${esc(ch.type)} career skill
            <select data-spec-skill-choice="${esc(specKey)}">${`<option value="">Choose a ${esc(ch.type)} skill&hellip;</option>` + ch.options.map(k => `<option value="${esc(k)}"${k === cur ? ' selected' : ''}>${esc(skillName(k))}</option>`).join('')}</select></label>`;
        })()}
        ${!editing && edited ? '<span class="pf-tag tt-edited-tag">Routing edited</span>' : ''}
      </div>
      ${(() => {
        // Nothing is refunded when a build loses the rating that made its Force
        // talents legal, because re-taking a Force specialization makes them
        // legal again. Say so instead of quietly unwinding the purchase.
        if (!d || d.force_sensitive) return '';
        // The tree also warns before anything is bought, so a player is told
        // BEFORE spending on a tree full of Force talents, not only after.
        const owned = Engine.forceTalentsOwned(state);
        const inThisTree = names.filter(n => n && Engine.isForceTalent(n)).length;
        if (!owned.length && !inThisTree) return '';
        // Ranks, not boxes: a talent taken twice is one talent at rank 2.
        const byName = {};
        for (const o of owned) (byName[o.name] = byName[o.name] || []).push(o.specKey);
        const listed = Object.keys(byName).sort().map(n => {
          const specs = byName[n];
          const rank = specs.length > 1 ? ` <em>x${specs.length}</em>` : '';
          const where = specs.some(k => k !== specKey)
            ? ` <em>(${esc([...new Set(specs)].map(k => (Engine.getSpec(k) || {}).name || k).join(', '))})</em>` : '';
          return esc(n) + rank + where;
        });
        return `<div class="tt-force-warn">
          <strong>You have no Force rating.</strong>
          ${inThisTree ? `This tree holds ${inThisTree} Force talent${inThisTree === 1 ? '' : 's'}; you can buy ${inThisTree === 1 ? 'it' : 'them'}, but ${inThisTree === 1 ? 'it does' : 'they do'} nothing until you are Force sensitive. ` : ''}
          ${listed.length ? `You already own: ${listed.join(', ')}. Nothing has been refunded. ` : ''}
          Take a Force sensitive specialization and they start working.
        </div>`;
      })()}
      ${routed || editing ? '' : `<div class="tt-unrouted">
        <strong>Connector routing missing for this tree.</strong>
        The printed layout of which boxes link to which never made it into the data set for
        ${esc(spec.name)}, so no connectors are drawn and prerequisites are not enforced here.
        Buy from the printed tree in your book and the costs, XP, and talent effects all still apply.
        Draw it once with <em>Edit routing</em> (under Tree tools, below the tree) and it sticks.
      </div>`}
      ${editing ? `<div class="tt-editbar">
        <div class="tt-editbar-head">
          <strong>Routing editor</strong>
          <span class="pf-tag">${edited ? 'Edited here' : routed ? 'From the data file' : 'Nothing drawn yet'}</span>
        </div>
        <p>Click the gap between two boxes to add or remove the link that joins them. Buying is paused
        while you draw. Connections save as you go and apply to every character on this device;
        <em>Copy patch</em> gives you the data-file version.</p>
        <div class="tt-editbar-acts">
          <button class="btn btn-primary btn-sm" data-tt-edit="done">Done</button>
          <button class="btn btn-secondary btn-sm" data-tt-edit="copy">Copy patch</button>
          <button class="btn btn-secondary btn-sm" data-tt-edit="copyall">Copy all edited (${Object.keys(_routing).length})</button>
          <button class="btn btn-secondary btn-sm" data-tt-edit="clear">Clear tree</button>
          ${edited ? `<button class="btn btn-secondary btn-sm" data-tt-edit="reset">Revert to data file</button>` : ''}
        </div>
        ${(() => {
          // Buying is unrestricted while a tree has no routing, so the moment
          // one is drawn some of those purchases can end up with no path to
          // them. Name them rather than let the tree quietly lock.
          const cut = [...Engine.strandedTalents(state, specKey)];
          if (!cut.length) return '';
          return `<div class="tt-stranded">
            <strong>${cut.length} bought talent${cut.length === 1 ? '' : 's'} now ${cut.length === 1 ? 'has' : 'have'} no path:</strong>
            ${cut.map(i => esc(names[i] || '?') + ` <span class="tt-stranded-at">row ${Math.floor(i/4)+1}</span>`).join(', ')}.
            Link ${cut.length === 1 ? 'it' : 'them'} to the rest of the tree, or refund
            ${cut.length === 1 ? 'it' : 'them'} once you are done drawing.
          </div>`;
        })()}
        <div class="tt-editbar-out" id="tt-routing-out"></div>
      </div>` : ''}
      ${specCareerSkillsHtml(spec, specKey)}
      <div class="talent-tree-wrap">
        <div class="tt-grid${editing ? ' tt-grid-editing' : ''}" id="talent-tree-grid">${cells}</div>
      </div>
      ${fxOn('treetools') || editing ? `<details class="tt-tools"${editing ? ' open' : ''}>
        <summary><span class="fold-lbl">Tree tools</span></summary>
        <p>If this tree's lines do not match your book, you can redraw which boxes link together.
          The fix applies to every character on this device.</p>
        <button class="btn btn-secondary btn-sm tt-edit-btn${editing ? ' active' : ''}" data-tt-edit="toggle"
          title="Draw which boxes this tree links together">${editing ? 'Stop editing' : 'Edit routing'}</button>
      </details>` : ''}
      ${sigSection}
      ${dedSection}
      ${skillPickSection}
      ${choiceSection}
      ${jurySection}`;

    // Dedication characteristic pickers
    // No re-render here: the pick only changes derived characteristics, which
    // this step does not display, and redrawing would destroy the select that
    // fired the event.
    c.querySelectorAll('.ded-choice').forEach(sel => {
      sel.addEventListener('change', () => {
        state.dedicationChoices[sel.dataset.dedId] = sel.value;
        saveState();
      });
    });

    // Career-skill picks DO re-render: the other pickers have to grey out the
    // skill just taken so the same one cannot be spent twice.
    // A pick can change a dice pool (Renegade Form) and greys out siblings,
    // so this re-renders rather than only saving.
    c.querySelectorAll('.tch-choice').forEach(sel => {
      sel.addEventListener('change', () => {
        state.talentChoices[sel.dataset.tchId] = sel.value;
        saveState();
        renderTalents();
      });
    });

    c.querySelectorAll('.tsk-choice').forEach(sel => {
      sel.addEventListener('change', () => {
        state.talentSkillChoices[sel.dataset.tskId] = sel.value;
        saveState();
        renderTalents();
      });
    });


    // A phone picks the tree from a dropdown: a row of tabs ran off the side
    // of the screen, and a sideways drag there could change tab instead.
    const ttSel = c.querySelector('[data-tt-select]');
    if (ttSel) ttSel.addEventListener('change', () => {
      _ttSpec = ttSel.value;
      renderTalents();
      renderHeaderXp();
    });
    c.querySelector('.tt-tabs, .tt-switch').addEventListener('click', e => {
      const t = e.target.closest('[data-tt-spec]');
      if (!t) return;
      if (t.dataset.ttSpec === '__add') { _ttPicker = true; _ttPreview = null; _ttQuery = ''; renderTalents(); return; }
      _ttSpec = t.dataset.ttSpec;
      renderTalents();
      renderHeaderXp();
    });
    const dropBtn = c.querySelector('[data-drop-spec]');
    if (dropBtn) dropBtn.addEventListener('click', () => dropSpec(dropBtn.dataset.dropSpec));
    const choiceSel = c.querySelector('[data-spec-skill-choice]');
    if (choiceSel) choiceSel.addEventListener('change', () => setSpecSkillChoice(choiceSel.dataset.specSkillChoice, choiceSel.value));

    // Routing editor controls. Bound on the freshly-rendered buttons, not on a
    // container that outlives the render, so handlers cannot stack up.
    c.querySelectorAll('[data-sig-attach]').forEach(b =>
      b.addEventListener('click', () => attachSignature(b.dataset.sigAttach, specKey)));
    const sigChange = c.querySelector('[data-sig-change]');
    if (sigChange) sigChange.addEventListener('click', () => changeSignature(sigChange.dataset.sigChange));
    const sigBase = c.querySelector('[data-sig-base]');
    if (sigBase) sigBase.addEventListener('click', () => {
      const k = sigBase.dataset.sigBase;
      if (isPhone()) { _sigSheet = { key: k, i: -1 }; drawSigSheet(); return; }
      if (Engine.sigBaseOwned(state, k)) sellSignatureBase(k); else buySignatureBase(k);
    });
    c.querySelectorAll('[data-sig-up]').forEach(el => el.addEventListener('click', () => {
      if (isPhone()) {
        _sigSheet = { key: el.dataset.sigKey, i: +el.dataset.sigUp };
        drawSigSheet();
        if (el.getBoundingClientRect().bottom > window.innerHeight * 0.36) scrollClear(el);
      } else toggleSignatureUpgrade(el.dataset.sigKey, +el.dataset.sigUp);
    }));
    // A purchase made from the signature ability's sheet redrew the tree.
    if (_sigSheet) {
      if (isPhone() && c.querySelector(`[data-sig-base="${_sigSheet.key}"]`)) drawSigSheet();
      else closeSheet();
    }

    c.querySelectorAll('[data-tt-edit]').forEach(btn => btn.addEventListener('click', () => {
      const act = btn.dataset.ttEdit;
      const out = () => $('#tt-routing-out');
      const show = (label, text) => {
        const el = out(); if (!el) return;
        el.innerHTML = `<div class="tt-out-label">${esc(label)}</div><textarea readonly rows="3"></textarea>`;
        const ta = el.querySelector('textarea');
        ta.value = text; ta.focus(); ta.select();
        try { document.execCommand('copy'); el.querySelector('.tt-out-label').textContent = label + ' (copied)'; } catch (_) {}
      };
      if (act === 'toggle') { _ttEdit = !_ttEdit; renderTalents(); return; }
      if (act === 'done')   { _ttEdit = false;   renderTalents(); renderHeaderXp(); return; }
      if (act === 'copy') {
        const cur = Engine.specConnections(spec) || new Array(20).fill(0);
        show(`"connections" for ${spec.name}`, `"connections": [${cur.join(', ')}]`);
        return;
      }
      if (act === 'copyall') {
        show(`${Object.keys(_routing).length} edited tree(s), for apply_routing.py`, JSON.stringify(_routing, null, 2));
        return;
      }
      if (act === 'clear') {
        askConfirm(`Clear every connection in ${spec.name}?\n\nThe tree goes back to having no routing at all, so you can draw it from scratch.`, () => {
          _routing[specKey] = new Array(20).fill(0);
          saveRouting(); renderTalents();
        });
        return;
      }
      if (act === 'reset') {
        askConfirm(`Discard your routing edits for ${spec.name}?\n\nThe tree goes back to whatever shipped in the data file.`, () => {
          resetRouting(specKey); renderTalents(); renderHeaderXp();
        });
      }
    }));

    // No hover: the first tap of a node previews it (shows its rules text and
    // arms it, marked by the tt-armed outline); a second tap on the same node
    // commits the buy/refund. Tapping a different node previews that one; tapping
    // the pop-out or anywhere outside dismisses it. This exposes descriptions
    // without hover and prevents accidental purchases, on every pointer.
    const grid = $('#talent-tree-grid');
    // Armed by grid position, not talent name: a tree can carry the same
    // talent in two boxes, and naming them alike would let a tap on the second
    // commit straight away without its own preview.
    let armed = null;
    grid.addEventListener('click', e => {
      // Drawing routing and buying talents are separate jobs, so the grid does
      // one or the other: while the editor is open, nodes are inert and the
      // gaps between them are the only live targets.
      if (editing) {
        const edge = e.target.closest('[data-edge]');
        if (!edge) return;
        toggleEdge(specKey, edge.dataset.edge, +edge.dataset.er, +edge.dataset.ec);
        renderTalents();
        return;
      }
      const node = e.target.closest('.tt-node');
      if (!node) { hideTooltip(); armed = null; return; }
      const r = +node.dataset.r, col = +node.dataset.c, idx = r*4+col;
      if (isPhone()) {
        hideTooltip();
        if (names[idx]) {
          _ttSheet = { spec: specKey, idx };
          drawTalentSheet();
          // Bring the box clear of the sheet if it would sit underneath it.
          if (node.getBoundingClientRect().bottom > window.innerHeight * 0.36) scrollClear(node);
        }
        return;
      }
      if (node.dataset.tipName && armed !== idx) {
        armed = idx;
        grid.querySelectorAll('.tt-armed').forEach(n => n.classList.remove('tt-armed'));
        node.classList.add('tt-armed');
        showTooltip(node, tooltipContent('talent', node.dataset.tipName, specKey));
        return;
      }
      armed = null;
      hideTooltip();
      if (purchases[idx]) {
        if (canSell(r,col)) { purchases[idx]=false; logTalent(idx, false); saveState(); renderTalents(); renderHeaderXp(); }
      } else {
        if (canBuy(r,col))  { purchases[idx]=true;  logTalent(idx, true);  saveState(); renderTalents(); renderHeaderXp(); }
      }
    });
    // A talent bought or refunded in play goes in the XP history.
    function logTalent(idx, bought) {
      const cost = COSTS[idx >> 2];
      if (getPlayMode() === 'play') postLedger('xp', `${bought ? 'Talent' : 'Refunded talent'}: ${names[idx]} (${spec.name})`, bought ? -cost : cost);
      else Sound.play(bought ? 'heal' : 'toggle');
    }

    // The phone's details sheet for one talent: what it does, where it sits,
    // why it can or cannot be bought, and the Buy or Refund button. The arrows
    // step through the tree box by box. Redrawn after every purchase, since
    // the purchase redraws the tree (and this closure) with it.
    function drawTalentSheet() {
      const idx = _ttSheet.idx, r = idx >> 2, col = idx & 3;
      const name = names[idx];
      const tal = Engine.getTalent(name);
      Sheet.shutChips('tal:' + name);
      const bought = !!purchases[idx], auto = autoFlags[idx];
      const buyable = canBuy(r, col);
      const cost = COSTS[r];
      const bal = d ? d.xp_remaining : 0;
      grid.querySelectorAll('.tt-armed').forEach(n => n.classList.remove('tt-armed'));
      const node = grid.querySelector(`.tt-node[data-r="${r}"][data-c="${col}"]`);
      if (node) node.classList.add('tt-armed');

      const desc = tal ? (tal.description || '') : '';
      const isRef = desc.toLowerCase().startsWith('please see page');
      const rank = tal && tal.ranked ? (((d && d.talents) || []).find(t => t.name === name) || {}).rank || 0 : 0;
      const tags = [
        `<span class="pf-tag">Row ${r + 1}</span>`,
        tal && tal.activation ? `<span class="pf-tag${/passive/i.test(tal.activation) ? '' : ' dsheet-tag-active'}">${esc(tal.activation)}</span>` : '',
        tal ? `<span class="pf-tag">${tal.ranked ? 'Ranked' + (rank ? ': you have rank ' + rank : '') : 'Not ranked'}</span>` : '',
        Engine.isForceTalent(name) ? '<span class="pf-tag">Force talent</span>' : '',
      ].join('');

      // The boxes this one links to, for "how do I reach it".
      const links = [[r - 1, col], [r + 1, col], [r, col - 1], [r, col + 1]]
        .filter(([nr, nc]) => nr >= 0 && nr < 5 && nc >= 0 && nc < 4 && names[nr * 4 + nc] && linked(r, col, nr, nc))
        .map(([nr, nc]) => names[nr * 4 + nc]);
      let note = '', noteCls = '';
      if (auto) note = 'Yours already: you bought it in another tree, so it is free here and its lines count.';
      else if (bought && !canSell(r, col)) note = 'Owned. It cannot be refunded yet, because another talent you own is only reached through it.';
      else if (bought) note = `Owned. Refunding it gives back ${cost} XP.`;
      else if (buyable && cost > bal) { note = `You have ${bal} XP. Buying this would take your balance to ${bal - cost}.`; noteCls = 'warn'; }
      else if (buyable) note = `You have ${bal} XP. Buying this leaves ${bal - cost}.`;
      else if (!routed) note = '';
      else { note = links.length
          ? `Locked. Buy ${links.length === 1 ? '' : 'one of '}${links.map(n => '<strong>' + esc(n) + '</strong>').join(links.length === 2 ? ' or ' : ', ')} first: it has a line to this box.`
          : 'Locked. No line reaches this box in this tree.'; noteCls = 'locked'; }
      if (forceInert(r, col)) note += (note ? ' ' : '') + 'This is a Force talent: it does nothing until you have a Force rating.';

      const step = dir => {
        let j = idx;
        for (let k = 0; k < 20; k++) { j = (j + dir + 20) % 20; if (names[j]) break; }
        _ttSheet = { spec: specKey, idx: j };
        drawTalentSheet();
        const n2 = grid.querySelector(`.tt-node[data-r="${j >> 2}"][data-c="${j & 3}"]`);
        scrollClear(n2);
      };
      const act = bought
        ? { label: `Refund &middot; +${cost} XP`, cls: 'btn-secondary', grow: true, disabled: !canSell(r, col),
            act: () => { purchases[idx] = false; logTalent(idx, false); saveState(); renderTalents(); renderHeaderXp(); } }
        : auto ? { label: 'Owned (free here)', cls: 'btn-secondary', grow: true, disabled: true }
        : { label: `Buy &middot; ${cost} XP`, cls: 'btn-primary', grow: true, disabled: !buyable,
            act: () => { purchases[idx] = true; logTalent(idx, true); saveState(); renderTalents(); renderHeaderXp(); } };
      showSheet({
        kicker: `${esc(spec.name)} &middot; ${cost} XP`,
        title: name,
        tags,
        body: (desc ? `<p class="${isRef ? 'dsheet-ref' : ''}">${sym(desc)}</p>` : '<p class="dsheet-ref">No description on file for this talent.</p>')
          + (tal ? `<div class="talent-foot">${Sheet.talentChips('tal:' + tal.name, tal, state.game, [specKey])}</div>` : ''),
        note, noteCls,
        keepScroll: true,
        actions: [
          { label: '&#8249;', aria: 'Previous talent', act: () => step(-1) },
          { label: '&#8250;', aria: 'Next talent', act: () => step(1) },
          act,
        ],
        onClose: () => {
          _ttSheet = null;
          const g = $('#talent-tree-grid');
          if (g) g.querySelectorAll('.tt-armed').forEach(n => n.classList.remove('tt-armed'));
        },
      });
    }
    // A purchase made from the sheet redrew the tree: put the sheet back.
    if (_ttSheet) {
      if (_ttSheet.spec === specKey && isPhone() && !editing && names[_ttSheet.idx]) drawTalentSheet();
      else closeSheet();
    }
  }

  // ── Step: Equipment ───────────────────────────────────────────────────────
  const EQ_GLYPHS = {
    '[BOOST]': 'boost', '[SETBACK]': 'setback', '[ADVANTAGE]': 'advantage',
    '[THREAT]': 'threat', '[DIFFICULTY]': 'difficulty', '[SUCCESS]': 'success',
    '[FAILURE]': 'failure', '[TRIUMPH]': 'triumph', '[DESPAIR]': 'despair',
    '[FORCE]': 'Force', '[RESTRICTED]': '(R)',
  };
  function glyphify(s) {
    if (!s) return '';
    return s.replace(/\[[A-Z]+\]/g, m => EQ_GLYPHS[m] !== undefined ? EQ_GLYPHS[m] : '');
  }

  // What an item says about itself, as escaped HTML: its printed description,
  // or failing that its short blurb and a pointer to the page it is printed on.
  // About a third of the catalogue has no description yet, so the pointer is
  // doing real work. Shared by the store's detail panel and the sheet's
  // tap-a-name pop-out so the two can never disagree about an item.
  function itemDescHtml(it) {
    if (!it) return '';
    if (it.description) return sym(it.description);
    const srcTxt = (it.sources || []).length
      ? 'Please see ' + it.sources.map(s => `page ${s.page} of the ${s.book}`).join(', ') + ' for details.'
      : '';
    return [it.short ? esc(glyphify(it.short)) : '', srcTxt ? esc(srcTxt) : '']
      .filter(Boolean).join('<br><br>');
  }

  const EQ_STORE = {
    weapon: { label: 'Weapons', list: () => SW.weapons || [] },
    armor:  { label: 'Armor',   list: () => SW.armor   || [] },
    gear:   { label: 'Gear',    list: () => SW.gear    || [] },
  };

  // ── Market storefront context (Play mode) ────────────────────────────────
  // The Market reuses the equipment storefront machinery (toolbar, list,
  // detail panel) against its own category set and filter state. _storeCtx
  // tells the shared draw functions which of the two steps is on screen.
  // 'companion' is a virtual category: physically gear, filtered to the
  // living/mechanical followers that the Companions tab manages.
  let _storeCtx = 'equip';    // 'equip' (creation step) | 'market' (play step)
  // The Market's one filter. type: '' | a kind | 'kind|type'; sil: a ship's silhouette.
  const _mkFilter = { q: '', type: '', skill: '', sil: '', rarity: '', core: false, afford: false, hideR: false };
  const MARKET_STORE = {
    weapon:    { label: 'Weapons',    list: () => SW.weapons || [] },
    armor:     { label: 'Armor',      list: () => SW.armor   || [] },
    gear:      { label: 'Gear',       list: () => (SW.gear || []).filter(g => !Engine.COMPANION_TYPES.has(g.type)) },
    companion: { label: 'Companions', list: () => (SW.gear || []).filter(g => Engine.COMPANION_TYPES.has(g.type)) },
    ship:      { label: 'Ships',      list: () => SW.vehicles || [] },
  };
  const MK_KINDS = ['weapon', 'armor', 'gear', 'companion', 'ship'];
  function storePhysCat(cat) { return cat === 'companion' ? 'gear' : cat; }
  function storeDef(cat)     { return _storeCtx === 'market' ? MARKET_STORE[cat] : EQ_STORE[cat]; }
  function storeFilter()     { return _storeCtx === 'market' ? _mkFilter : _eqFilter; }
  // The kinds of thing the shop on screen sells, in the order it lists them.
  function shopKinds()       { return _storeCtx === 'market' ? MK_KINDS : EQ_KINDS; }

  function eqBag(cat) {
    if (!state.equipment) state.equipment = { weapon: {}, armor: {}, gear: {} };
    if (!state.equipment[cat]) state.equipment[cat] = {};
    return state.equipment[cat];
  }
  function ownedQty(cat, key) { const l = eqBag(cat)[key]; return l ? l.qty : 0; }
  function mergedQty(cat, key) { const l = Engine.mergedLine(state, cat, key); return l ? l.qty : 0; }
  // A creation line with ANY play-layer delta (sale, extra copies, or a flag
  // override) is frozen in the creation cart: repricing it there would corrupt
  // the money that already changed hands at the table.
  function creationLineLocked(cat, key) {
    const pbag = state.playEquipment && state.playEquipment[cat];
    return !!(pbag && pbag[key]);
  }
  // What an "Owned xN" badge should say in the current storefront: the
  // creation cart counts only creation purchases; the Market counts the
  // whole merged inventory, play acquisitions included.
  function shownQty(cat, key) {
    return _storeCtx === 'market' ? mergedQty(cat, key) : ownedQty(cat, key);
  }

  // The value(s) a given item exposes to the "type" filter
  function itemTypeValues(cat, item) {
    if (cat === 'armor') return item.categories || [];
    if (cat === 'ship') return [VEH_GROUP_NAMES[vehicleGroup(item)]];
    return item.type ? [item.type] : [];
  }
  // Everything a shop sells, in the order it is shown: by kind (weapons,
  // armor, gear; the Market adds companions and ships), then type, then
  // rarity (commonest first), then unrestricted before restricted, then
  // name. Armor has overlapping tags rather than one type, so it stays one
  // group. Ships go by group (starships first), then by hull class.
  const EQ_KINDS = ['weapon', 'armor', 'gear'];
  const VEH_GROUP_NAMES = { Starship: 'Starships', Land: 'Land vehicles', Aquatic: 'Watercraft', Personal: 'Personal transport', Other: 'Other craft' };
  const _shopAll = {};   // per shop: { size, list }
  function equipEntries() {
    const kinds = shopKinds();
    const size = kinds.reduce((n, cat) => n + storeDef(cat).list().length, 0);
    const had = _shopAll[_storeCtx];
    if (had && had.size === size) return had.list;
    const out = [];
    for (const cat of kinds) {
      const label = storeDef(cat).label, ship = cat === 'ship';
      for (const it of storeDef(cat).list()) {
        const type = ship ? VEH_GROUP_NAMES[vehicleGroup(it)] : cat === 'armor' ? '' : (it.type || '');
        out.push({ cat, it, type, group: label + (type ? ' · ' + type : ''),
          ord: ship ? VEH_GROUPS.indexOf(vehicleGroup(it)) : 0,
          sub: ship ? vehicleTypeLabel(it).toLowerCase() : '' });
      }
    }
    out.sort((a, b) => kinds.indexOf(a.cat) - kinds.indexOf(b.cat) || shopOrder(a, b));
    _shopAll[_storeCtx] = { size, list: out };
    return out;
  }
  // Within one kind: type, then rarity (commonest first), then unrestricted
  // before restricted, then name.
  function shopOrder(a, b) {
    const rarity = it => typeof it.rarity === 'number' ? it.rarity : 99;
    return a.ord - b.ord
      || a.type.localeCompare(b.type)
      || a.sub.localeCompare(b.sub)
      || rarity(a.it) - rarity(b.it)
      || (a.it.restricted ? 1 : 0) - (b.it.restricted ? 1 : 0)
      || (a.it.name || '').localeCompare(b.it.name || '');
  }
  // The type filter for that list: every kind, and under each its types.
  function equipTypeOptions(sel) {
    const opt = (v, label) => `<option value="${esc(v)}"${sel === v ? ' selected' : ''}>${esc(label)}</option>`;
    return shopKinds().map(cat => {
      const def = storeDef(cat), phys = storePhysCat(cat), set = new Set();
      for (const it of def.list()) for (const t of itemTypeValues(phys, it)) if (t) set.add(t);
      const types = cat === 'ship' ? VEH_GROUPS.map(g => VEH_GROUP_NAMES[g]).filter(t => set.has(t)) : [...set].sort();
      return `<optgroup label="${def.label}">${opt(cat, 'All ' + def.label.toLowerCase())}${
        types.map(t => opt(cat + '|' + t, t)).join('')}</optgroup>`;
    }).join('');
  }
  function filteredEquip() {
    const f = storeFilter();
    const d = Engine.derive(state);
    const rem = d ? d.credits_remaining : 0;
    // Hyphens and runs of space are levelled on both sides, so "dynamic
    // class" finds "Dynamic-Class". A ship is found by its type and its hull
    // class as well as its name.
    const norm = t => (t || '').toLowerCase().replace(/[-_/]+/g, ' ').replace(/\s+/g, ' ').trim();
    const q = norm(f.q);
    const cut = f.type.indexOf('|');
    const kind = cut < 0 ? f.type : f.type.slice(0, cut), type = cut < 0 ? '' : f.type.slice(cut + 1);
    return equipEntries().filter(({ cat, it }) => {
      if (kind && cat !== kind) return false;
      if (type && !itemTypeValues(storePhysCat(cat), it).includes(type)) return false;
      if (f.skill && (cat !== 'weapon' || it.skill !== f.skill)) return false;
      if (f.sil && (cat !== 'ship' || (f.sil === '6+' ? (it.silhouette || 0) < 6 : (it.silhouette || 0) !== +f.sil))) return false;
      if (q && !(cat === 'ship' ? [it.name, it.type, it.hullClass] : [it.name]).some(t => norm(t).includes(q))) return false;
      if (f.rarity !== '' && (typeof it.rarity !== 'number' || it.rarity > +f.rarity)) return false;
      if (f.core && !it.core) return false;
      if (f.hideR && it.restricted) return false;
      if (f.afford) { const p = priceNum(it); if (p !== null && p > rem) return false; }
      return true;
    });
  }

  function priceNum(item) { return typeof item.price === 'number' ? item.price : null; }
  function priceLabel(item) {
    const p = priceNum(item);
    return p === null ? (item.price || '-') : fmtCr(p);
  }
  function dmgDisplay(w) {
    if (w.damageText) return w.damageText;
    if (w.damage === '' || w.damage === null || w.damage === undefined) return '-';
    return w.damageType === 'add' ? '+' + w.damage : '' + w.damage;
  }
  function rarityLabel(item) {
    const r = typeof item.rarity === 'number' ? item.rarity : null;
    return r === null ? '-' : String(r);
  }

  function renderEquip() {
    const c = $('#step-content');
    _storeCtx = 'equip';
    if (!state.speciesKey) { c.innerHTML = '<div class="empty-state">Please select a species first.</div>'; return; }
    if (!SW.weapons || !SW.armor || !SW.gear) {
      c.innerHTML = '<div class="empty-state">Equipment data failed to load.</div>'; return;
    }

    c.innerHTML = `
      <div class="step-header"><h2>Equipment ${Reference.link('gear')}</h2>
        <p>Spend your starting credits on weapons, armor and gear. Everyone starts with
           <strong>500 credits</strong>, plus any extra taken for more Obligation or Duty. Restricted
           <span class="r-badge">R</span> items usually need the GM's OK. Something your GM
           gives you can be added at no cost with <strong>Acquire free</strong>.</p></div>
      <div class="equip-main">
        <div class="equip-shop">
          <div class="equip-toolbar" id="eq-toolbar"></div>
          <div class="equip-results" id="eq-results"></div>
          <div class="equip-list" id="eq-list"></div>
        </div>
        <aside class="equip-cart" id="eq-cart"></aside>
      </div>`;

    _eqShown = _EQ_CAP;
    drawToolbar();
    drawList();
    drawCart();

    // A row opens and closes as a card (the step-content handler does that);
    // here only its Buy button and the list's own "show more" are handled.
    $('#eq-list').addEventListener('click', e => {
      if (e.target.closest('.eq-more')) { revealMore(); return; }
      const btn = e.target.closest('[data-add]');
      if (btn) addItem(btn.dataset.addCat, btn.dataset.add);
    });
    // Nearing the end of what is drawn brings in the next batch.
    $('#eq-list').addEventListener('scroll', e => {
      const el = e.currentTarget;
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 800) revealMore();
    }, { passive: true });

    // Tap a weapon-quality chip to pop out its description. Bound once on the
    // persistent list container so it survives its inner re-renders; the
    // capture-phase handler stops the tap before the card opens.
    initTipListeners($('#eq-list'));

    $('#eq-cart').addEventListener('click', e => {
      if (e.target.closest('[data-tws-flip]')) { Play.hands.flip(); drawCart(); return; }
      const setEl = e.target.closest('[data-pg-set]');
      if (setEl) { handleSetAction(setEl.dataset.pgSet, setEl.dataset.setI); return; }
      const pl = e.target.closest('[data-pg-place]');
      if (pl) {
        if (!pl.classList.contains('on')) setCartPlace(pl.dataset.cat, pl.dataset.key, pl.dataset.pgPlace);
        return;
      }
      const hud = e.target.closest('[data-pg-act="show"]');
      if (hud) { flipCartHud(hud); return; }
      const el = e.target.closest('[data-act]');
      if (!el) return;
      const { act, cat, key } = el.dataset;
      if (act === 'inc')       setQty(cat, key, ownedQty(cat, key) + 1);
      else if (act === 'dec')  setQty(cat, key, ownedQty(cat, key) - 1);
      else if (act === 'rm')   setQty(cat, key, 0);
      else if (act === 'free') toggleFree(cat, key);
      else if (act === 'select') showInShop(cat, key);
    });
    $('#eq-cart').addEventListener('change', e => {
      const pick = e.target.closest('[data-tws-pick]');
      if (pick) { Play.hands.set(pick.dataset.twsPick, pick.value); drawCart(); }
    });
  }

  function drawToolbar() {
    const mk = _storeCtx === 'market';
    // Acquire free belongs to the shop it was switched on in.
    if (_eqMode && _freeCtx !== _storeCtx) _eqMode = false;
    const f = storeFilter();
    const rarOpts = ['', 0,1,2,3,4,5,6,7,8,9,10].map(r =>
      `<option value="${r}"${String(f.rarity) === String(r) ? ' selected' : ''}>${r === '' ? 'Any rarity' : '≤ ' + r}</option>`).join('');

    // The Market sells ships too. With a kind of ship picked, the weapon
    // skill filter gives its place to silhouette.
    const ships = mk && f.type.split('|')[0] === 'ship';
    const second = ships
      ? `<select id="eq-sil" aria-label="Silhouette"><option value="">Any silhouette</option>${
          ['1', '2', '3', '4', '5', '6+'].map(n => `<option value="${n}"${f.sil === n ? ' selected' : ''}>Silhouette ${n}</option>`).join('')
        }</select>`
      : `<select id="eq-skill" title="Picking a skill shows only the weapons that use it"><option value="">All combat skills</option>${
          weaponSkillOptions().map(sk => `<option value="${esc(sk)}"${f.skill === sk ? ' selected' : ''}>${esc(sk)}</option>`).join('')
        }</select>`;

    // Three rows: search and the weapon skill, then type and rarity across
    // the full width, then the tick boxes on the left with Acquire free on
    // the right.
    $('#eq-toolbar').innerHTML = `
      <input type="search" id="eq-q" placeholder="Search ${mk ? 'the market' : 'weapons, armor and gear'}..." value="${esc(f.q)}">
      ${second}
      <select id="eq-type" aria-label="Type"><option value="">All types</option>${equipTypeOptions(f.type)}</select>
      <select id="eq-rarity" aria-label="Rarity">${rarOpts}</select>
      <div class="eq-tb-opts">
        <label class="eq-check"><input type="checkbox" id="eq-core"${f.core ? ' checked' : ''}> Core only</label>
        <label class="eq-check"><input type="checkbox" id="eq-afford"${f.afford ? ' checked' : ''}> Affordable</label>
        <label class="eq-check"><input type="checkbox" id="eq-hideR"${f.hideR ? ' checked' : ''}> Hide <span class="r-badge">R</span></label>
        <button type="button" class="eq-free" id="eq-free" role="switch" aria-checked="${_eqMode}"
          title="Add items without spending credits. For what your GM has agreed to give you."><i aria-hidden="true"></i>Acquire free</button>
      </div>`;

    // A changed filter starts the list again from its top.
    const refilter = () => { _eqShown = _EQ_CAP; drawList(); const l = $('#eq-list'); if (l) l.scrollTop = 0; };
    $('#eq-q').addEventListener('input', e => { f.q = e.target.value; refilter(); });
    if ($('#eq-skill')) $('#eq-skill').addEventListener('change', e => { f.skill = e.target.value; refilter(); });
    if ($('#eq-sil')) $('#eq-sil').addEventListener('change', e => { f.sil = e.target.value; refilter(); });
    $('#eq-type').addEventListener('change', e => {
      f.type = e.target.value;
      // Into or out of the ships: swap the second filter, and drop the one
      // that no longer shows.
      const now = mk && f.type.split('|')[0] === 'ship';
      if (now !== ships) { if (now) f.skill = ''; else f.sil = ''; drawToolbar(); }
      refilter();
    });
    $('#eq-rarity').addEventListener('change', e => { f.rarity = e.target.value; refilter(); });
    $('#eq-core').addEventListener('change', e => { f.core = e.target.checked; refilter(); });
    $('#eq-afford').addEventListener('change', e => { f.afford = e.target.checked; refilter(); });
    $('#eq-hideR').addEventListener('change', e => { f.hideR = e.target.checked; refilter(); });
    // Switching it off is one tap. Switching it on asks first: free gear is
    // the GM's to give.
    $('#eq-free').addEventListener('click', () => {
      if (_eqMode) { setFreeMode(false); return; }
      askChoice(mk
        ? 'Acquire free adds what you pick to your inventory without spending credits.\n\n'
          + 'It is there for what your GM gives you: a gift, a reward, or something found along the way. '
          + 'Make sure your GM has agreed before you switch it on. It switches itself off when you leave the Market.'
        : 'Acquire free adds items to your loadout without spending credits.\n\n'
          + 'It is there for what your GM gives you: a gift, a reward, or gear that comes with your character\'s background. '
          + 'Make sure your GM has agreed before you switch it on.',
        [{ label: 'My GM has agreed', primary: true, fn: () => setFreeMode(true) }]);
    });
  }

  let _freeCtx = '';   // the shop Acquire free was switched on in
  function setFreeMode(on) {
    _eqMode = !!on;
    _freeCtx = _storeCtx;
    if (_eqMode) { noteLedger('Acquire free switched on', _storeCtx === 'market' ? 'Market' : 'Character creation'); saveState(); }
    const sw = $('#eq-free');
    if (sw) sw.setAttribute('aria-checked', String(_eqMode));
    if ($('#eq-list')) drawList();
    if ($('#eq-cart')) drawCart();   // the Market has no loadout panel
  }

  // A shop's list (Creation's and the Market's): the first batch, then
  // more as it is scrolled. Each run of one type gets a small heading, since
  // the list is sorted by it.
  function equipRowsHtml(list, from, to) {
    let out = '';
    for (let i = from; i < to; i++) {
      if (i === 0 || list[i - 1].group !== list[i].group) out += `<div class="eq-group">${esc(list[i].group)}</div>`;
      out += list[i].cat === 'ship' ? vehicleRowHtml(list[i].it) : itemRowHtml(list[i].cat, list[i].it);
    }
    return out + (to < list.length ? '<button type="button" class="btn btn-secondary btn-sm eq-more">Show more</button>' : '');
  }
  function equipResults(total, shown) {
    const modeNote = _eqMode ? ' &middot; <strong>Acquire free is on</strong>: items are added at no cost' : '';
    $('#eq-results').innerHTML = total
      ? `Showing <strong>${shown.toLocaleString('en-US')}</strong>${total > shown ? ` of ${total.toLocaleString('en-US')} &middot; scroll down for more` : ''}${modeNote}`
      : '';
  }
  function drawEquipList() {
    const list = filteredEquip();
    const shown = Math.min(list.length, Math.max(_EQ_CAP, _eqShown));
    equipResults(list.length, shown);
    // A redraw (a purchase, say) leaves the list where the player had it.
    const el = $('#eq-list'), top = el.scrollTop;
    el.innerHTML = list.length ? equipRowsHtml(list, 0, shown)
      : '<div class="empty-state">No items match these filters.</div>';
    el.scrollTop = top;
  }
  function revealMore() {
    const el = $('#eq-list');
    if (!el) return;
    const list = filteredEquip();
    const from = Math.max(_EQ_CAP, _eqShown);
    if (from >= list.length) return;
    _eqShown = Math.min(list.length, from + _EQ_CAP);
    const more = el.querySelector('.eq-more');
    if (more) more.remove();
    el.insertAdjacentHTML('beforeend', equipRowsHtml(list, from, _eqShown));
    equipResults(list.length, _eqShown);
  }

  function drawList() { drawEquipList(); }

  function statChip(label, val) {
    return `<span class="eq-stat"><i>${label}</i>${val}</span>`;
  }

  // A price in one of the GM's shops: its own figure, and the list price
  // struck through beside it when the two differ.
  function shopPriceHtml(price, list) {
    if (price === null) return '<div class="eq-price">-</div>';
    const was = typeof list === 'number' && list !== price ? `<s class="eq-was">${fmtCr(list)}</s>` : '';
    return `<div class="eq-price">${was}${Sheet.CREDIT_ICON}${fmtCr(price)}</div>`;
  }
  // sh: in one of the GM's shops, {shop: its id, price: its price there}.
  function itemRowHtml(cat, it, sh) {
    // 'cat' may be a virtual storefront category (companion); everything
    // data-facing (bags, lookups, buy buttons) uses the physical category.
    const phys = storePhysCat(cat);
    const owned = shownQty(phys, it.key);
    const rBadge = it.restricted ? '<span class="r-badge" title="Restricted - normally requires GM approval">R</span>' : '';
    const ownedBadge = owned ? `<span class="eq-owned">Owned &times;${owned}</span>` : '';
    let stats = '';
    if (phys === 'weapon') {
      const quals = (it.qualities || []).map(q =>
        `<span class="qual-chip" data-tip-type="quality" data-tip-name="${esc(q.key)}">${esc(q.name)}${q.count ? ' ' + q.count : ''}</span>`).join('');
      stats = `
        ${statChip('Dmg', dmgDisplay(it))}
        ${statChip('Crit', it.crit ?? '-')}
        ${statChip('Range', it.range || '-')}
        ${statChip('Enc', it.encumbrance ?? '-')}
        ${statChip('HP', it.hp ?? '-')}
        ${statChip('Rarity', rarityLabel(it))}
        <span class="eq-skill">${esc(it.skill || '')}</span>
        <div class="eq-quals">${quals}</div>`;
    } else if (phys === 'armor') {
      stats = `
        ${statChip('Soak', '+' + (it.soak ?? 0))}
        ${statChip('Def', '+' + (it.defense ?? 0))}
        ${statChip('Enc', it.encumbrance ?? '-')}
        ${statChip('HP', it.hp ?? '-')}
        ${statChip('Rarity', rarityLabel(it))}`;
    } else {
      stats = `
        ${statChip('Enc', it.encumbrance ?? '-')}
        ${statChip('Rarity', rarityLabel(it))}
        ${it.type ? `<span class="eq-skill">${esc(it.type)}</span>` : ''}
        ${it.short ? `<div class="eq-short">${esc(glyphify(it.short))}</div>` : ''}`;
    }
    // Every row is a card: tap it (or its chevron) to open the item's full
    // stats and description right there in the list. The Market and the
    // creation shop each remember their own open cards.
    const tg = Sheet.cardToggle((_storeCtx === 'market' ? 'mk:' : 'eq:') + phys + ':' + it.key, { inner: true });
    return `
      <div class="eq-row${owned ? ' owned' : ''} eq-card${tg.cls}" data-sel-cat="${phys}" data-sel-key="${it.key}"${tg.attrs}>
        <div class="eq-row-main">
          <div class="eq-row-head"><span class="eq-name">${esc(it.name)}</span>${rBadge}${ownedBadge}${tg.chev}</div>
          <div class="eq-stats card-summary">${stats}</div>
        </div>
        <div class="eq-row-buy">${sh ? `
          ${shopPriceHtml(sh.price, priceNum(it))}
          <button class="btn btn-primary btn-sm" data-sbuy="${esc(sh.shop)}" data-sbuy-cat="${phys}" data-sbuy-key="${esc(it.key)}">+ Buy</button>` : `
          <div class="eq-price">${priceNum(it) === null ? '' : Sheet.CREDIT_ICON}${priceLabel(it)}</div>
          <button class="btn btn-primary btn-sm" data-add="${it.key}" data-add-cat="${phys}">${_eqMode ? '+ Free' : '+ Buy'}</button>`}
        </div>
        ${Sheet.itemDetail(phys, it, 'row-detail')}
      </div>`;
  }

  // Weapons and armor are always equippable. Gear items are equippable only
  // when flagged (the worn carrying gear: Utility Belt, Backpack, etc.) -
  // most gear (a comlink, a stimpack) has nothing to "wear".
  function equippableCat(cat, item) {
    if (cat === 'weapon' || cat === 'armor') return true;
    return cat === 'gear' && !!(item && (item.equippable || Engine.isCybernetic(item)));
  }

  function weaponSkillOptions() {
    const set = new Set();
    for (const w of (SW.weapons || [])) if (w.skill) set.add(w.skill);
    return [...set].sort();
  }

  function weaponSetsArr() {
    if (!state.equipment) eqBag('weapon');
    if (!Array.isArray(state.equipment.weaponSets)) state.equipment.weaponSets = [];
    return state.equipment.weaponSets;
  }
  function pruneSets() {
    // Validate against the MERGED stock: a set built around a play-bought
    // weapon must survive a visit to the creation cart, and selling a copy
    // during play must dissolve any pair it can no longer supply.
    const q = k => mergedQty('weapon', k);
    // A same-weapon pair needs 2 copies; a mixed pair needs one of each.
    state.equipment.weaponSets = weaponSetsArr().filter(s =>
      s.a === s.b ? q(s.a) >= 2 : (q(s.a) >= 1 && q(s.b) >= 1));
  }

  // The loadout beside the Creation shop is the Gear page in small: the same
  // places (Equipped, Implants, Carried, Stowed), the same place switch and
  // On HUD switch, the same two-weapon panel. What it adds is the shopping:
  // how many, what each line cost, and taking a line off again.
  let _cartMoved = null;   // the row whose place just changed, pointed out once
  function drawCart() {
    pruneSets();
    const d = Engine.derive(state);
    const el = $('#eq-cart');
    const rows = [];
    let restrictedOwned = 0, count = 0;
    for (const cat of ['weapon', 'armor', 'gear']) {
      const bag = eqBag(cat);
      for (const key of Object.keys(bag)) {
        const line = bag[key];
        const it = line && line.qty ? Engine.getItem(cat, key) : null;
        if (!it) continue;
        if (it.restricted && !line.free) restrictedOwned++;
        count += line.qty;
        // Once a line has Play-mode history (a sale, extra copies, or a move),
        // editing it here would unfreeze money that already changed hands at
        // the table, so the row locks, and sits where play has put it.
        const locked = creationLineLocked(cat, key);
        const at = (locked && Engine.mergedLine(state, cat, key)) || line;
        const implant = GearPlan.isImplant(cat, it);
        rows.push({ id: GearPlan.idOf(cat, key), cat, key, line, item: it, locked, implant,
          companion: Engine.isCompanionItem(cat, it),
          place: GearPlan.placeOf(at), installed: implant && !!at.equip });
      }
    }

    const cost = r => {
      const p = priceNum(r.item);
      return r.line.free ? '<span class="cart-free">FREE</span>'
        : (p === null ? '-' : Sheet.CREDIT_ICON + fmtCr(p * r.line.qty));
    };
    const rowHtml = r => {
      const { cat, key, line, item: it } = r;
      const ref = `data-cat="${cat}" data-key="${esc(key)}"`;
      const title = `<span class="cart-title"><span class="cart-name" data-act="select" ${ref} title="Find it in the shop">${esc(it.name)}</span>${
        it.restricted ? '<span class="r-badge" title="Restricted: normally needs the GM\'s OK">R</span>' : ''}${
        r.locked && line.qty > 1 ? `<span class="eq-owned">&times;${line.qty}</span>` : ''}</span>`;
      if (r.locked) {
        return `
          <div class="cart-row cart-row-locked" data-sel-cat="${cat}" data-sel-key="${esc(key)}">
            <div class="cart-row-top">${title}
              <span class="pf-tag" title="Changed during play (sold, restocked, or moved). Manage it from the Play tabs; its creation cost stays part of this build.">In play</span>
              <span class="cart-cost">${cost(r)}</span>
            </div>
          </div>`;
      }
      return `
          <div class="cart-row${_cartMoved === r.id ? ' pg-moved' : ''}" data-sel-cat="${cat}" data-sel-key="${esc(key)}">
            <div class="cart-row-top">${title}
              ${line.free
                ? `<label class="cart-freebox cart-cost" title="Given by your GM, so it costs no credits. Untick to pay for it."><input type="checkbox" data-act="free" ${ref} checked><span class="cart-free">FREE</span></label>`
                : `${_eqMode ? `<label class="cart-freebox" title="Given by your GM, so it costs no credits"><input type="checkbox" data-act="free" ${ref}><span>Free</span></label>` : ''}
              <span class="cart-cost">${cost(r)}</span>`}
              <button class="cart-x" data-act="rm" ${ref} title="Take it off the loadout" aria-label="Remove ${esc(it.name)}">&times;</button>
            </div>
            <div class="cart-row-ctl">
              <div class="cart-qty">
                <button data-act="dec" ${ref} aria-label="One fewer">&minus;</button>
                <span>${line.qty}</span>
                <button data-act="inc" ${ref} aria-label="One more">+</button>
              </div>
              ${r.companion ? '' : Play.placeSwitch(r) + Play.hudToggle(r, state)}
            </div>
          </div>`;
    };
    const section = (title, list, opts = {}) => {
      if (!list.length) return '';
      let out = '', last = '';
      for (const r of list) {
        if (!opts.plain && r.cat !== last) { out += `<div class="pg-kind">${Play.KIND[r.cat]}</div>`; last = r.cat; }
        out += rowHtml(r);
      }
      return `<div class="cart-section"><div class="cart-section-title" data-aure="${title}">${title}<span class="pg-sec-n">${list.length}</span></div>${opts.head || ''}${out}</div>`;
    };

    const gear = rows.filter(r => !r.companion);
    const at = place => gear.filter(r => !r.implant && r.place === place);
    const implants = gear.filter(r => r.implant);
    const cap = (d && d.cyber_cap) || 0, used = (d && d.cyber_installed) || 0;
    const pips = Array.from({ length: Math.max(cap, used) }, (_, i) =>
      `<i class="imp-pip${i < used ? (i < cap ? ' on' : ' bad') : ''}"></i>`).join('');
    const slots = `<div class="imp-slots${used > cap ? ' over' : ''}">
        <div class="imp-pips" role="img" aria-label="${used} of ${cap} implant slots used">${pips}</div>
        <div class="imp-count"><strong>${used} of ${cap}</strong> slots used</div></div>`;
    const sections = section('Equipped', at('equipped'))
      + section('Implants', implants, { head: slots })
      + section('Carried', at('carried'))
      + section('Stowed', at('stowed'))
      + section('Companions', rows.filter(r => r.companion), { plain: true })
      + Play.twoWeaponPanel(state, d, Engine.mergedEquipment(state).weapon, { bare: true });
    _cartMoved = null;

    const enc = d ? d.encumbrance : 0, limit = d ? d.encumbrance_threshold : 5;
    const encOver = enc > limit;
    const encExcess = encOver ? enc - limit : 0;
    const encBrawn = (d && d.characteristics && d.characteristics.brawn) || 0;
    const encPct = limit > 0 ? Math.min(100, Math.round(enc / limit * 100)) : (enc ? 100 : 0);
    const encStatus = encOver ? `Over by ${encExcess}` : enc === limit ? 'At your limit' : `${limit - enc} to spare`;
    el.innerHTML = `
      <div class="cart-head">Loadout${count ? ` <span class="cart-legend">${count} item${count === 1 ? '' : 's'}</span>` : ''}</div>
      ${sections || '<div class="cart-empty">Nothing acquired yet.<br>Add items from the shop to build your loadout.</div>'}
      <div class="cart-foot">
        <div class="cart-totals">
          <div class="cart-total-row"><span>Spent</span><strong>${Sheet.CREDIT_ICON}${d ? fmtCr(d.credits_spent) : 0}</strong></div>
          <div class="cart-total-row${d && d.credits_remaining < 0 ? ' cart-neg' : ''}"><span>Remaining</span><strong>${Sheet.CREDIT_ICON}${d ? fmtCr(d.credits_remaining) : 0}</strong></div>
          <div class="cart-total-row${encOver ? ' cart-warn' : ''}"><span>Encumbrance</span><strong>${enc} / ${limit}</strong></div>
          <div class="cart-enc${encOver ? ' over' : ''}">
            <div class="enc-bar" role="img" aria-label="Carrying ${enc} of ${limit}"><i style="width:${encPct}%"></i></div>
            <div class="enc-status">${encStatus}</div>
          </div>
        </div>
        ${restrictedOwned ? `<div class="cart-note">${restrictedOwned} restricted item${restrictedOwned > 1 ? 's' : ''}. Normally needs GM approval.</div>` : ''}
        ${encOver ? `<div class="cart-note cart-note-warn">Encumbered: +${encExcess} setback to all Brawn &amp; Agility checks${encExcess >= encBrawn && encBrawn > 0 ? '; you also lose your free maneuver each turn (maneuvers cost 2 strain).' : '.'} Set something to Stowed to get back under.</div>` : ''}
        ${used > cap ? `<div class="cart-note cart-note-warn">Too many implants: ${used} installed against a cap of ${cap}. A character can only have as many cybernetics installed as their Brawn rating (EotE Core p.173), so set one to Not installed or check with your GM.</div>` : ''}
        ${d && d.credits_remaining < 0 ? '<div class="cart-note cart-note-warn">You are over budget. Remove items, or ask your GM whether any of them are free.</div>' : ''}
      </div>`;
  }

  // Where a loadout line is: Stowed, Carried or Equipped. One choice sets
  // both flags, the way the Gear page does it.
  function setCartPlace(cat, key, place) {
    if (creationLineLocked(cat, key)) return;
    const bag = eqBag(cat), line = bag[key], it = Engine.getItem(cat, key);
    if (!line || !it || !GearPlan.PLACES.includes(place)) return;
    if (place === 'equipped' && !GearPlan.canEquip(cat, it)) return;
    const f = GearPlan.flagsFor(place);
    line.carry = f.carry;
    line.equip = f.equip;
    if (f.equip && cat === 'armor') {
      for (const k of Object.keys(bag)) if (k !== key && bag[k]) bag[k].equip = false;  // one suit worn
      // A play-layer equip override on another suit would still win the
      // merge; clear any that exist so one-suit-worn holds across layers.
      const pbag = state.playEquipment && state.playEquipment.armor;
      if (pbag) for (const k of Object.keys(pbag)) {
        if (k !== key && pbag[k] && 'equip' in pbag[k]) pbag[k].equip = false;
      }
    }
    _cartMoved = GearPlan.idOf(cat, key);
    afterEquipChange();
  }
  // On HUD: the switch moves first, then the loadout redraws.
  function flipCartHud(el) {
    const { cat, key } = el.dataset;
    if (!el.classList.contains('saber')) { toggleFlag(cat, key, 'show'); return; }
    if (el.dataset.busy) return;
    const on = el.getAttribute('aria-checked') !== 'true';
    el.dataset.busy = '1';
    Sabers.setOn(el, on);
    el.parentElement.classList.toggle('on', on);
    Sound.play(Sabers.flipSound(on));
    setTimeout(() => toggleFlag(cat, key, 'show'), 260);
  }

  // From the loadout: bring an item's card up in the shop and open it. If
  // the shop's filters are hiding the item, they give way to a search for it;
  // if it is only further down the list, the list is drawn as far as it.
  function showInShop(cat, key) {
    const it = Engine.getItem(cat, key);
    if (!it) return;
    const id = 'eq:' + cat + ':' + key;
    if (!Sheet.cardToggle(id).open) Sheet.toggleCard(id);
    const at = () => filteredEquip().findIndex(e => e.cat === cat && e.it.key === key);
    let i = at();
    if (i < 0) {
      Object.assign(_eqFilter, { q: it.name, type: '', skill: '', rarity: '', core: false, afford: false, hideR: false });
      _eqShown = _EQ_CAP;
      i = at();
    }
    // Further down than what is drawn: draw as far as its batch.
    if (i >= _eqShown) _eqShown = (Math.floor(i / _EQ_CAP) + 1) * _EQ_CAP;
    drawToolbar(); drawList();
    const el = $('#eq-list');
    const row = el.querySelector(`[data-sel-cat="${cat}"][data-sel-key="${CSS.escape(key)}"]`);
    if (!row) return;
    // Straight there: the card can be hundreds of rows down.
    el.scrollTop += row.getBoundingClientRect().top - el.getBoundingClientRect().top - 8;
    row.scrollIntoView({ block: 'nearest' });
  }

  function handleSetAction(act, idx) {
    const sets = weaponSetsArr();
    if (act === 'add') {
      const { a, b } = Play.hands.get();
      const p = GearPlan.pair(state, Engine.derive(state), a, b);
      if (!p.ok || p.exists) return;
      sets.push({ a, b });
    } else if (act === 'swap') {
      const set = sets[+idx];
      if (!set || set.a === set.b) return;
      [set.a, set.b] = [set.b, set.a];
    } else if (act === 'del') {
      sets.splice(+idx, 1);
    } else return;
    afterEquipChange();
  }

  function afterEquipChange() {
    pruneSets();   // drop now-invalid weapon sets BEFORE persisting
    saveState();
    drawCart();
    renderHeaderCredits();
    drawList();   // refresh owned badges / affordability
  }
  function anyEquipped(cat) {
    const bag = eqBag(cat);
    return Object.keys(bag).some(k => bag[k] && bag[k].qty && bag[k].equip);
  }
  // Play mode is real currency: spending more than the balance holds is
  // blocked outright, rather than the over-budget warning Creation mode
  // allows (a build in progress is expected to go back and forth). Returns
  // true (and alerts) if this purchase should be blocked.
  function blockedByBudget(price) {
    if (getPlayMode() !== 'play' || typeof price !== 'number') return false;
    const d = Engine.derive(state);
    const remaining = d ? d.credits_remaining : 0;
    if (price > remaining) {
      askNotice(`Not enough credits. This costs ${fmtCr(price)} credits; you have ${fmtCr(remaining)} credits.`);
      return true;
    }
    return false;
  }
  function addItem(cat, key) {
    const bag = eqBag(cat);
    const it = Engine.getItem(cat, key);
    if (creationLineLocked(cat, key)) {
      askNotice('This item changed hands during play, so its commerce now lives there. Buy more of it from the Market in Play mode.');
      return;
    }
    if (bag[key] && bag[key].qty) bag[key].qty++;
    else bag[key] = { qty: 1, free: _eqMode, carry: true, show: true,
                      equip: equippableCat(cat, it) && !anyEquipped(cat) };
    if (bag[key].free) noteFree(it, bag[key].qty);
    afterEquipChange();
  }
  function noteFree(it, qty) {
    noteLedger(`Acquired free: ${it.name}${qty > 1 ? ` (now ${qty})` : ''}`, 'Character creation');
  }
  function setQty(cat, key, qty) {
    const bag = eqBag(cat);
    if (!bag[key] || creationLineLocked(cat, key)) return;
    if (qty <= 0) delete bag[key];
    else {
      const it = Engine.getItem(cat, key);
      if (bag[key].free && qty > bag[key].qty && it) noteFree(it, qty);
      bag[key].qty = qty;
    }
    afterEquipChange();
  }
  function toggleFree(cat, key) {
    if (creationLineLocked(cat, key)) return;
    const line = eqBag(cat)[key], it = Engine.getItem(cat, key);
    if (!line || !it) return;
    // Making a line free needs Acquire free switched on; taking it back does not.
    if (!line.free && !_eqMode) return;
    line.free = !line.free;
    noteLedger(`${line.free ? 'Marked free' : 'No longer free'}: ${it.name}${line.qty > 1 ? ` (${line.qty})` : ''}`, 'Character creation');
    afterEquipChange();
  }
  function toggleFlag(cat, key, flag) {
    if (creationLineLocked(cat, key)) return;
    const bag = eqBag(cat);
    const line = bag[key];
    if (!line) return;
    const cur = flag === 'equip' ? !!line.equip : line[flag] !== false;  // carry/show default true
    line[flag] = !cur;
    if (flag === 'equip' && line.equip && cat === 'armor') {
      for (const k of Object.keys(bag)) if (k !== key && bag[k]) bag[k].equip = false;  // one suit worn
      // A play-layer equip override on another suit would still win the
      // merge; clear any that exist so one-suit-worn holds across layers.
      const pbag = state.playEquipment && state.playEquipment.armor;
      if (pbag) for (const k of Object.keys(pbag)) {
        if (k !== key && pbag[k] && 'equip' in pbag[k]) pbag[k].equip = false;
      }
    }
    afterEquipChange();
  }

  // ── Step: Vehicle Fleet ────────────────────────────────────────────────────
  function vehicleGroup(v) {
    const cats = v.categories || [];
    const type = (v.type || '').toLowerCase();
    if (cats.includes('Starship')) return 'Starship';
    if (cats.includes('Land Vehicle') ||
        ['speeder', 'swoop', 'walker', 'groundcar', 'repulsor', 'landspeeder',
         'cloud car', 'airspeeder'].some(t => type.includes(t))) return 'Land';
    if (['aqua', 'submersible', 'watercraft'].some(t => type.includes(t))) return 'Aquatic';
    if (['jet pack', 'rocket boot', 'drop suit', 'foot speeder', 'jump boot'].some(t => type.includes(t))) return 'Personal';
    return 'Other';
  }

  function filteredVehicles() {
    const f = _vehFilter;
    const d = state.speciesKey ? Engine.derive(state) : null;
    const remain = d ? d.credits_remaining : Infinity;
    let list = SW.vehicles || [];
    if (f.q) {
      // Match the display name, the generic type, and the hull class a named
      // ship belongs to, so searching a class turns up its famous examples as
      // well as the stock hull. Hyphens and runs of space are levelled on both
      // sides, so "dynamic class" finds "Dynamic-Class" and vice versa.
      const norm = s => (s || '').toLowerCase().replace(/[-_/]+/g, ' ').replace(/\s+/g, ' ').trim();
      const q = norm(f.q);
      list = list.filter(v =>
        norm(v.name).includes(q) || norm(v.type).includes(q) || norm(v.hullClass).includes(q));
    }
    if (f.group) list = list.filter(v => vehicleGroup(v) === f.group);
    if (f.sil) {
      if (f.sil === '6+') list = list.filter(v => (v.silhouette || 0) >= 6);
      else { const s = parseInt(f.sil); list = list.filter(v => (v.silhouette || 0) === s); }
    }
    if (f.core) list = list.filter(v => v.core);
    if (f.afford) list = list.filter(v => typeof v.price === 'number' && v.price <= remain);
    // The standing order: type (the groups of the type filter, then the type
    // each card shows), then rarity, then unrestricted before restricted,
    // then name.
    const rank = new Map(list.map(v => [v, [VEH_GROUPS.indexOf(vehicleGroup(v)), vehicleTypeLabel(v).toLowerCase(),
      typeof v.rarity === 'number' ? v.rarity : 99, v.restricted ? 1 : 0, v.name || '']]));
    return [...list].sort((x, y) => {
      const a = rank.get(x), b = rank.get(y);
      return a[0] - b[0] || a[1].localeCompare(b[1]) || a[2] - b[2] || a[3] - b[3] || a[4].localeCompare(b[4]);
    });
  }
  const VEH_GROUPS = ['Starship', 'Land', 'Aquatic', 'Personal', 'Other'];
  const vehicleTypeLabel = v => v.hullClass || v.type || vehicleGroup(v);

  function ownedVehicle(key) {
    return (state.vehicles || []).find(v => v.key === key) || null;
  }

  function addVehicle(key) {
    if (ownedVehicle(key)) return;
    const v = Engine.getVehicle(key);
    if (!v) return;
    if (!state.vehicles) state.vehicles = [];
    state.vehicles.push({ key, nickname: v.name, notes: '', purchased: false });
    saveState();
    drawVehicleList();
    drawFleet();
    renderHeaderCredits();
  }

  function removeVehicle(key) {
    // A ship sold or released during play already settled at half price;
    // deleting its entry here would refund the frozen creation cost on top.
    const entry = ownedVehicle(key);
    if (!entry || entry.soldInPlay) return;
    state.vehicles = (state.vehicles || []).filter(v => v.key !== key);
    saveState();
    drawVehicleList();
    drawFleet();
    renderHeaderCredits();
  }

  function drawVehicleToolbar() {
    const f = _vehFilter;
    const groups = VEH_GROUPS;
    const sils = ['1','2','3','4','5','6+'];
    $('#veh-toolbar').innerHTML = `
      <input type="search" id="veh-q" placeholder="Search vehicles..." value="${esc(f.q)}">
      <select id="veh-group">
        <option value="">All types</option>
        ${groups.map(g => `<option value="${esc(g)}"${f.group===g?' selected':''}>${esc(g)}</option>`).join('')}
      </select>
      <select id="veh-sil">
        <option value="">Any silhouette</option>
        ${sils.map(s => `<option value="${s}"${f.sil===s?' selected':''}>Sil ${s}</option>`).join('')}
      </select>
      <label class="eq-check"><input type="checkbox" id="veh-core"${f.core?' checked':''}> Core only</label>
      <label class="eq-check"><input type="checkbox" id="veh-afford"${f.afford?' checked':''}> Affordable</label>`;
    $('#veh-q').addEventListener('input', e => { f.q = e.target.value; drawVehicleList(); });
    $('#veh-group').addEventListener('change', e => { f.group = e.target.value; drawVehicleList(); });
    $('#veh-sil').addEventListener('change', e => { f.sil = e.target.value; drawVehicleList(); });
    $('#veh-core').addEventListener('change', e => { f.core = e.target.checked; drawVehicleList(); });
    $('#veh-afford').addEventListener('change', e => { f.afford = e.target.checked; drawVehicleList(); });
  }

  function drawVehicleList() {
    const list = filteredVehicles();
    const shown = list.slice(0, _VEH_CAP);
    const over = list.length - shown.length;
    $('#veh-results').innerHTML =
      `<span>${list.length} vehicle${list.length !== 1 ? 's' : ''}${over ? `, showing first ${_VEH_CAP}` : ''}</span>`;
    $('#veh-list').innerHTML = shown.map(v => vehicleRowHtml(v)).join('') +
      (over ? `<div class="eq-row" style="text-align:center;color:var(--muted);font-size:0.82rem;padding:10px">+${over} more. Narrow your search</div>` : '');
  }

  // In the Market, "owned" means the merged fleet (creation ships not sold
  // plus play purchases), and owning one never blocks buying another of the
  // same model; the creation shop keeps its one-entry-per-model rule.
  function shownVehicleOwned(key) {
    return _storeCtx === 'market'
      ? Engine.mergedFleet(state).some(e => e.key === key)
      : !!ownedVehicle(key);
  }
  function vehicleRowHtml(v, sh) {
    const owned = shownVehicleOwned(v.key);
    const buyable = _storeCtx === 'market' || !owned;
    // In the Market's list a ship is a row among the rest, and is bought the
    // way they are.
    const inList = _storeCtx === 'market' && !sh;
    const cr = n => typeof n === 'number' ? n.toLocaleString('en-US') : '-';
    const group = vehicleGroup(v);
    // A ship row is a card: it opens in place to the full stat block. The
    // Market and the creation Hangar each remember their own open cards.
    const tg = Sheet.cardToggle((_storeCtx === 'market' ? 'mkv:' : 'eqv:') + v.key, { inner: true });
    const src = (v.sources || []).map(s => s.page ? `${s.book} p.${s.page}` : s.book).join(', ');
    return `
      <div class="${inList ? 'eq-row' : 'veh-row'}${owned ? ' owned' : ''} veh-card${tg.cls}" data-vkey="${esc(v.key)}"${tg.attrs}>
        <div class="veh-row-main">
          <div class="veh-row-head">
            <span class="eq-name">${esc(v.name)}</span>
            <span class="veh-type-tag veh-group-${group.toLowerCase()}">${esc(vehicleTypeLabel(v))}</span>
            ${v.restricted ? '<span class="r-badge">R</span>' : ''}
            ${v.homebrew ? `<span class="hb-badge" title="${esc(v.homebrew_source || 'Homebrew')}">Homebrew</span>` : ''}
            ${owned ? '<span class="eq-owned">&#10003;</span>' : ''}
            ${tg.chev}
          </div>
          <div class="veh-row-stats card-summary">
            <span class="veh-sil-badge" title="Silhouette ${v.silhouette ?? '?'}">${v.silhouette ?? '?'}</span>
            <span class="eq-stat"><span>Spd</span><strong>${v.speed ?? '-'}</strong></span>
            <span class="eq-stat"><span>Hdl</span><strong>${v.handling ?? '-'}</strong></span>
            <span class="eq-stat"><span>Armor</span><strong>${v.armor ?? '-'}</strong></span>
            <span class="eq-stat"><span>HT</span><strong>${v.hullTrauma ?? '-'}</strong></span>
            <span class="eq-stat"><span>SS</span><strong>${v.systemStrain ?? '-'}</strong></span>
          </div>
        </div>
        <div class="eq-row-buy">${sh ? `
          ${shopPriceHtml(sh.price, typeof v.price === 'number' ? v.price : null)}
          <button class="btn btn-sm btn-accent" data-sbuy="${esc(sh.shop)}" data-sbuy-cat="ship" data-sbuy-key="${esc(v.key)}">+ Buy</button>` : `
          <div class="eq-price">${typeof v.price === 'number' ? Sheet.CREDIT_ICON : ''}${cr(v.price)}</div>
          ${inList ? `<button class="btn btn-primary btn-sm" data-vadd="${esc(v.key)}">${_eqMode ? '+ Free' : '+ Buy'}</button>`
            : `<button class="btn btn-sm btn-accent" data-vadd="${esc(v.key)}"${buyable ? '' : ' disabled'}>${buyable ? '+' : '&#10003;'}</button>`}`}
        </div>
        <div class="card-detail row-detail veh-row-detail">
          <div class="veh-stats-sub">${esc(v.hullClass || v.type || '')}${src ? ` &middot; <span class="eq-detail-muted">${esc(src)}</span>` : ''}</div>
          ${vehicleDetailHtml(v)}
        </div>
      </div>`;
  }

  // A vehicle's full stat block below its name: profile, defense arcs, the
  // detail rows, features, stock weapons and description. A ship's row
  // shows it when opened.
  function vehicleDetailHtml(v) {
    const cr = n => typeof n === 'number' ? n.toLocaleString('en-US') : '-';

    // Defense arc
    const arcCell = (val, lbl, cls) =>
      `<div class="veh-arc-cell ${cls}"><div class="veh-arc-val">${val ?? 0}</div><div class="veh-arc-lbl">${lbl}</div></div>`;

    // Vehicle weapons resolved to names
    const vwMap = Engine.getVehicleWeaponMap();
    const wepRows = (v.weapons || []).map(w => {
      const wd = Engine.mountProfile(vwMap[w.key] || { name: w.key, damage: '?', crit: '?', range: '?' }, w);
      const quals = wd.qualities.map(q => {
        const qd = (SW.weaponQualities || {})[q.key];
        return (qd ? qd.name : q.key) + (q.count ? ' ' + q.count : '');
      }).join(', ');
      const arcs = Object.entries(w.firingArcs || {}).filter(([,on]) => on)
        .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1)).join('/');
      return `<div class="veh-weapon-row">
        <span class="veh-weapon-name">${esc(wd.name)}${w.count > 1 ? ` &times;${w.count}` : ''}</span>
        <span class="veh-weapon-stats">Dmg ${esc(wd.damageText || '') || (wd.damage ?? '-')} &middot; Crit ${wd.crit ?? '-'} &middot; ${esc(wd.range || '-')}${wd.personalScale ? ' &middot; <span class="wpn-scale-tag">personal scale</span>' : ''}</span>
        <span class="veh-weapon-meta">${[w.option ? `option: ${esc(w.optionLabel || '')} (fit one)` : '', w.location, w.turret ? 'turret' : '', w.retractable ? 'retractable' : '', arcs, quals].filter(Boolean).join(' &middot; ')}</span>
      </div>`;
    }).join('');

    const hyper = v.hyperdrivePrimary
      ? `Class ${v.hyperdrivePrimary}${v.hyperdriveBackup ? ' / Backup Class ' + v.hyperdriveBackup : ''}`
      : 'None';

    const modsHtml = (v.baseMods || []).length
      ? `<div class="veh-detail-section"><div class="veh-detail-lbl">Special Features</div>
         ${v.baseMods.map(m => `<p class="veh-detail-mod">${sym(m)}</p>`).join('')}</div>` : '';

    return `
        <div class="veh-primary-stats">
          ${[['Silhouette',v.silhouette],['Speed',v.speed],['Handling',v.handling],
             ['Armor',v.armor],['Hull Trauma',v.hullTrauma],['Sys. Strain',v.systemStrain]]
            .map(([l,val]) => `<div class="veh-stat-big"><div class="veh-stat-big-val">${val ?? '-'}</div><div class="veh-stat-big-lbl">${l}</div></div>`).join('')}
        </div>

        <div class="veh-arc-grid">
          ${arcCell(v.defFore,      'Fore',  'arc-fore')}
          ${arcCell(v.defPort,      'Port',  'arc-port')}
          <div class="veh-arc-ship">&#9673;</div>
          ${arcCell(v.defStarboard, 'Stbd',  'arc-stbd')}
          ${arcCell(v.defAft,       'Aft',   'arc-aft')}
        </div>

        <div class="veh-detail-grid">
          ${v.hyperdrivePrimary ? `<div class="veh-detail-row"><span>Hyperdrive</span><strong>${esc(hyper)}</strong></div>` : ''}
          <div class="veh-detail-row"><span>NaviComputer</span><strong>${v.navicomputer ? 'Yes' : 'No'}</strong></div>
          <div class="veh-detail-row"><span>Sensors</span><strong>${esc(v.sensorRange || '-')}</strong></div>
          <div class="veh-detail-row"><span>Crew</span><strong>${esc(v.crew || '-')}${Sheet.crewSizeText(v.crew) ? `<span class="crew-size">${Sheet.crewSizeText(v.crew)}</span>` : ''}</strong></div>
          ${(v.passengers ?? 0) > 0 ? `<div class="veh-detail-row"><span>Passengers</span><strong>${v.passengers}</strong></div>` : ''}
          <div class="veh-detail-row"><span>Cargo</span><strong>${v.encumbranceCapacity ?? 0} enc.</strong></div>
          ${v.consumables ? `<div class="veh-detail-row"><span>Consumables</span><strong>${esc(v.consumables)}</strong></div>` : ''}
          ${v.maxAltitude ? `<div class="veh-detail-row"><span>Max Altitude</span><strong>${esc(v.maxAltitude)}</strong></div>` : ''}
          <div class="veh-detail-row"><span>Hardpoints</span><strong>${v.hp ?? 0}</strong></div>
          <div class="veh-detail-row"><span>Price</span><strong>${typeof v.price === 'number' ? Sheet.CREDIT_ICON : ''}${cr(v.price)}${v.restricted ? ' <span class="r-badge">R</span>' : ''}</strong></div>
          <div class="veh-detail-row"><span>Rarity</span><strong>${v.rarity ?? '-'}</strong></div>
        </div>

        ${modsHtml}

        ${wepRows ? `<div class="veh-detail-section"><div class="veh-detail-lbl">Stock Weapons</div>${wepRows}</div>` : ''}

        ${v.description
          ? `<div class="veh-detail-section"><div class="veh-detail-lbl">Description</div>
             <p class="eq-detail-desc">${sym(v.description)}</p></div>`
          : ''}`;
  }

  function drawFleet() {
    const fleet = $('#veh-fleet');
    if (!fleet) return;
    const d = state.speciesKey ? Engine.derive(state) : null;
    const cr = n => typeof n === 'number' ? n.toLocaleString('en-US') : '-';
    const vehicles = state.vehicles || [];

    const totalCost = vehicles.filter(e => e.purchased).reduce((sum, e) => {
      const vd = Engine.getVehicle(e.key);
      return sum + (vd && typeof vd.price === 'number' ? vd.price : 0);
    }, 0);
    const neg = d && d.credits_remaining < 0;

    const cards = vehicles.map(entry => {
      const vd = Engine.getVehicle(entry.key);
      if (!vd) return '';
      const group = vehicleGroup(vd);
      const price = typeof vd.price === 'number' ? vd.price : null;
      return `
        <div class="veh-fleet-card">
          <div class="veh-fleet-card-head">
            <span class="veh-type-tag veh-group-${group.toLowerCase()}">${esc(group)}</span>
            ${vd.homebrew ? `<span class="hb-badge" title="${esc(vd.homebrew_source || 'Homebrew')}">Homebrew</span>` : ''}
            <input class="veh-nickname" type="text" value="${esc(entry.nickname)}"
              placeholder="${esc(vd.name)}" data-vfield="nickname" data-vkey="${esc(entry.key)}" maxlength="60">
            ${entry.soldInPlay
              ? '<span class="pf-tag pf-tag-sold" title="Sold or released during play; its creation cost stays part of the build and cannot be edited here">Sold in play</span>'
              : `<button class="cart-x" data-vact="rm" data-vkey="${esc(entry.key)}" title="Remove">&#10005;</button>`}
          </div>
          <div class="veh-fleet-card-meta">
            ${[['Sil',vd.silhouette],['Spd',vd.speed],['Hdl',vd.handling],
               ['Armor',vd.armor],['HT',vd.hullTrauma],['SS',vd.systemStrain]]
              .map(([l,val]) => `<span class="eq-stat"><span>${l}</span><strong>${val ?? '-'}</strong></span>`).join('')}
          </div>
          ${(vd.baseMods || []).length ? `
          <div class="veh-fleet-card-mods">
            <div class="veh-detail-lbl">Special Features</div>
            ${vd.baseMods.map(m => `<p class="veh-detail-mod">${sym(m)}</p>`).join('')}
          </div>` : ''}
          <div class="veh-fleet-card-footer">
            <label class="cart-flag" style="gap:5px">
              <input type="checkbox" data-vact="toggle-purchased" data-vkey="${esc(entry.key)}"${entry.purchased?' checked':''}${entry.soldInPlay?' disabled':''}>
              Purchased
            </label>
            ${price !== null
              ? `<span class="cart-cost${entry.purchased ? (neg ? ' cart-neg' : '') : ' cart-free'}">${entry.purchased ? Sheet.CREDIT_ICON + cr(price) : 'Not purchased'}</span>`
              : ''}
          </div>
          <textarea class="veh-notes" placeholder="Ship name, backstory, modifications..." rows="2"
            data-vfield="notes" data-vkey="${esc(entry.key)}">${esc(entry.notes)}</textarea>
        </div>`;
    }).join('');

    fleet.innerHTML = `
      <div class="veh-fleet-head">
        MY FLEET
        <span class="veh-fleet-count">${vehicles.length} vehicle${vehicles.length !== 1 ? 's' : ''}</span>
        ${totalCost ? `<span class="cart-cost${neg?' cart-neg':''}">${Sheet.CREDIT_ICON}${cr(totalCost)} total</span>` : ''}
      </div>
      ${vehicles.length
        ? `<div class="veh-fleet-cards">${cards}</div>`
        : `<div class="cart-empty">No vehicles added yet. Browse above and click <strong>+</strong> to add a vehicle to your fleet.</div>`}`;
  }

  // ── The group's starting resource ─────────────────────────────────────────
  // The last step of creation in each core rulebook: the party (or the GM)
  // picks one thing they all share. A ship goes into the Hangar as a craft
  // that was not paid for; the rest are recorded here. Notes are summaries.
  const GROUP_RESOURCES = {
    eote: { title: 'Starting Ship', source: 'Edge of the Empire Core, p.98', list: [
      { key: 'YT1300', ship: 'YT1300', name: 'YT-1300 light freighter', note: 'Quick, rugged and the easiest to modify: the all-rounder.' },
      { key: 'WAYFARER', ship: 'WAYFARER', name: 'Wayfarer medium transport', note: 'Room for a large crew and plenty of cargo; tough, but no dogfighter.' },
      { key: 'FIRESPRAY', ship: 'FIRESPRAY', name: 'Firespray patrol craft', note: 'Well armed and armoured for a small crew of hunters; little room for cargo.' },
      { key: 'other', name: 'Another ship', note: 'Any ship of 120,000 credits or less, if the GM agrees. Add it below and leave Purchased unticked.' },
    ] },
    aor: { title: 'Rebellion Resources', source: 'Age of Rebellion Core, p.111', list: [
      { key: 'ywings', ship: 'BTLS3', name: 'Y-wing squadron', note: 'BTL-S3 Y-wings, one for every two characters (rounded up).' },
      { key: 'T4A', ship: 'T4A', name: 'Commandeered Lambda-class shuttle', note: 'A slow but sturdy Imperial transport, with forged codes to match.' },
      { key: 'base', name: 'Base of operations', note: 'A safe haven in place of a ship. Each character starts with 1,000 more credits of gear.' },
    ] },
    fad: { title: 'Group Resource', source: 'Force and Destiny Core, p.109', list: [
      { key: 'holocron', name: 'Jedi holocron', note: 'Two skills become career skills for everyone in the group.' },
      { key: 'G9RIGGER', ship: 'G9RIGGER', name: 'Starship', note: 'A G-9 Rigger light freighter. Or swap it below for another ship of 70,000 credits or less that carries everyone.' },
      { key: 'mentor', name: 'Mentor', note: 'Once play begins, the basic version of a Force power costs 5 XP less (upgrades do not). The app takes the 5 XP off when you buy one in Play mode.' },
    ] },
  };
  function groupResourceDef() {
    const set = GROUP_RESOURCES[state.game], gr = state.groupResource;
    return (set && gr && set.list.find(o => o.key === gr.key)) || null;
  }
  const squadronSize = () => Math.ceil((state.partySize || 4) / 2);
  // What the group chose in Creation and what it gives a character. Shown on
  // Play's Crew tab for the character in hand, and (forGm) above a player's
  // sheet when the GM reads it, from that player's own data. Nothing for a
  // game with no group resource.
  function groupResourceCrewHtml(st, forGm) {
    st = st || state;
    const set = GROUP_RESOURCES[st.game];
    if (!set) return '';
    const gr = st.groupResource || {};
    const def = set.list.find(o => o.key === gr.key) || null;
    let body;
    if (!def) body = `<p class="cloud-note">${forGm ? 'This player has not chosen one. It is picked on the Hangar step in Creation mode.' : 'None chosen. Pick one on the Hangar step in Creation mode.'}</p>`;
    else {
      let gives;
      if (def.key === 'holocron') {
        const names = (gr.skills || []).map(k => ((SW.skills || []).find(sk => sk.key === k) || {}).name).filter(Boolean);
        gives = names.length ? `${names.join(' and ')} are career skills for everyone in the group. They are tagged Holocron in the skill list.`
          : `Two skills become career skills for everyone in the group. The pair has not been chosen yet: ${forGm ? 'it is picked' : 'pick it'} on the Hangar step in Creation mode.`;
      } else if (def.key === 'mentor') {
        gives = `The basic version of a Force power costs 5 XP less (upgrades do not). The app takes it off when ${forGm ? 'the player buys' : 'you buy'} one in Play mode.`;
      } else if (def.key === 'base') {
        gives = 'A safe haven in place of a ship. The 1,000 extra credits are already in this character\'s starting credits.';
      } else if (def.ship) {
        const v = (st.vehicles || []).find(e => e.group && e.key === def.ship);
        const squad = Math.ceil((st.partySize || 4) / 2);
        gives = `${def.key === 'ywings' ? `A squadron of ${squad} BTL-S3 Y-wings` : esc((v && v.nickname) || def.name)}: in the Hangar, marked Group resource.`;
      } else gives = esc(def.note);
      body = `<div class="group-crew-card"><b>${esc(def.name)}</b><span>${gives}</span></div>`;
    }
    return `<div class="group-crew"><div class="settings-section-label">${esc(set.title)}</div>${body}
        <p class="cloud-note">${forGm ? 'Chosen by this player in Creation and kept with their character: each player picks their own' : 'Chosen in Creation and kept with this character'} (${esc(set.source)}).</p></div>`;
  }
  // Keep the Hangar's group craft matching the chosen resource.
  function syncGroupShips() {
    const def = groupResourceDef();
    const want = def && def.ship ? def.ship : null;
    state.vehicles = (state.vehicles || []).filter(v => !v.group || v.key === want);
    if (!want) return;
    const v = Engine.getVehicle(want);
    if (!v) return;
    let entry = state.vehicles.find(e => e.key === want);
    if (!entry) { entry = { key: want, nickname: v.name, notes: '', purchased: false, group: true }; state.vehicles.push(entry); }
    if (entry.group) entry.notes = def.key === 'ywings' ? `Group resource: a squadron of ${squadronSize()}.` : 'Group resource.';
  }
  function holocronPairs() {
    const key = name => ((SW.skills || []).find(sk => sk.name === name) || {}).key;
    return SW.creationTables.holocron.map(pair => ({ names: pair, keys: pair.map(key) }));
  }
  function renderGroupResource() {
    const host = $('#group-res');
    if (!host) return;
    const set = GROUP_RESOURCES[state.game];
    if (!set) { host.innerHTML = ''; return; }
    const gr = state.groupResource || {};
    let extra = '';
    if (gr.key === 'holocron') {
      const pairs = holocronPairs();
      const at = pairs.findIndex(p => p.keys.join() === (gr.skills || []).join());
      extra = `
        <div class="group-holo">
          <label for="holo-pair">Holocron skills ${rollBtn('holocron', 'd10')}</label>
          <select id="holo-pair" class="oms-select">
            <option value="">-- Choose a pair, or roll --</option>
            ${pairs.map((p, i) => `<option value="${i}"${i === at ? ' selected' : ''}>${i + 1}: ${esc(p.names.join(' and '))}</option>`).join('')}
          </select>
          ${rollNote('holocron')}
        </div>`;
    }
    host.innerHTML = `
      <div class="group-res">
        <div class="form-section-title">${set.title} <span class="group-src">shared by the party &middot; ${set.source}</span></div>
        <div class="oms-bonus-tiles group-tiles">
          ${set.list.map(o => `
            <div class="oms-tile${gr.key === o.key ? ' selected' : ''}" data-group="${o.key}">
              <div class="oms-tile-title">${o.name}${o.key === 'ywings' ? ` (${squadronSize()})` : ''}</div>
              <div class="oms-tile-sub">${o.note}</div>
            </div>`).join('')}
        </div>
        ${extra}
      </div>`;
    const after = () => { saveState(); renderVehicle(); renderHeaderCredits(); };
    host.querySelectorAll('[data-group]').forEach(t => t.addEventListener('click', () => {
      const key = t.dataset.group;
      state.groupResource = gr.key === key ? null : { key };
      syncGroupShips();
      after();
    }));
    const sel = host.querySelector('#holo-pair');
    if (sel) {
      const setPair = i => { state.groupResource = { key: 'holocron', skills: i === '' ? [] : holocronPairs()[+i].keys.filter(Boolean) }; };
      sel.addEventListener('change', () => { _rollNotes.holocron = ''; setPair(sel.value); after(); });
      host.querySelector('[data-roll="holocron"]').addEventListener('click', () => {
        const r = rollDie(10);
        setPair(String(r - 1));
        _rollNotes.holocron = `Rolled ${r}: ${holocronPairs()[r - 1].names.join(' and ')}.`;
        Sound.play('dice'); after();
      });
    }
  }

  function renderVehicle() {
    const c = $('#step-content');
    _storeCtx = 'equip';
    if (!SW.vehicles || !SW.vehicles.length) {
      c.innerHTML = '<div class="empty-state">Vehicle data failed to load.</div>'; return;
    }
    c.innerHTML = `
      <div class="step-header"><h2>Hangar ${Reference.link('vehicles')}</h2>
        <p>Pick a ship or vehicle for your character. Turn on <strong>Purchased</strong> to pay for it from
           your starting credits; leave it off for a craft that is borrowed, shared with the party or
           assigned for a mission. Restricted <span class="r-badge">R</span> craft need the GM's OK.</p></div>
      <div id="group-res"></div>
      <div class="veh-main veh-main-solo">
        <div class="veh-shop">
          <div class="veh-toolbar" id="veh-toolbar"></div>
          <div class="equip-results" id="veh-results"></div>
          <div class="veh-list" id="veh-list"></div>
        </div>
      </div>
      <div class="veh-fleet" id="veh-fleet"></div>`;

    renderGroupResource();
    drawVehicleToolbar();
    drawVehicleList();
    drawFleet();

    // A row opens and closes as a card (the step-content handler does that);
    // here only its add button is handled.
    $('#veh-list').addEventListener('click', e => {
      const btn = e.target.closest('[data-vadd]');
      if (btn) addVehicle(btn.dataset.vadd);
    });
    $('#veh-fleet').addEventListener('click', e => {
      const el = e.target.closest('[data-vact]');
      if (!el) return;
      if (el.dataset.vact === 'rm') removeVehicle(el.dataset.vkey);
    });
    $('#veh-fleet').addEventListener('change', e => {
      const el = e.target;
      if (el.dataset.vact === 'toggle-purchased') {
        const entry = ownedVehicle(el.dataset.vkey);
        if (!entry) return;
        // The checkbox renders disabled for soldInPlay entries; keep the
        // guard anyway so no path can unfreeze a settled sale.
        if (entry.soldInPlay) { el.checked = !!entry.purchased; return; }
        entry.purchased = el.checked; saveState(); drawFleet(); renderHeaderCredits();
      }
    });
    $('#veh-fleet').addEventListener('input', e => {
      const el = e.target.closest('[data-vfield]');
      if (!el) return;
      const entry = ownedVehicle(el.dataset.vkey);
      if (entry) { entry[el.dataset.vfield] = el.value; saveState(); }
    });
  }

  // ── Step: Market (Play mode) ──────────────────────────────────────────────
  // All Play-mode purchasing lives here. Buys post to the play layer and the
  // credits adjustment at transaction time; nothing here touches the creation
  // cart, so the build-time budget math stays frozen.
  function playBag(cat) {
    if (!state.playEquipment) state.playEquipment = { weapon: {}, armor: {}, gear: {} };
    if (!state.playEquipment[cat]) state.playEquipment[cat] = {};
    return state.playEquipment[cat];
  }
  // Play-mode money and XP moves leave a paper trail (shown in the Market).
  // Purely informational: balances derive from the adjustments and the
  // inventory layers, never from replaying this log.
  function postLedger(kind, label, amount, note) {
    Sound.play(kind === 'xp' ? 'heal' : 'credits');
    if (!Array.isArray(state.ledger)) state.ledger = [];
    const entry = { ts: Date.now(), kind, label, amount };
    if (note) entry.note = String(note).slice(0, 80);
    state.ledger.push(entry);
    while (state.ledger.length > 500) state.ledger.shift();
  }
  // A line in the history that moves no money, makes no sound and shows no
  // notice: a record for whoever reads the ledger later, the GM included.
  function noteLedger(label, note) {
    if (!Array.isArray(state.ledger)) state.ledger = [];
    const entry = { ts: Date.now(), kind: 'free', label: String(label).slice(0, 80), amount: 0 };
    if (note) entry.note = String(note).slice(0, 80);
    state.ledger.push(entry);
    while (state.ledger.length > 500) state.ledger.shift();
  }
  function ledgerInner() {
    const entries = (state.ledger || []).slice(-12).reverse();
    if (!entries.length) return '';
    const rows = entries.map(e => {
      const amt = e.kind === 'xp'
        ? `${e.amount > 0 ? '+' : ''}${e.amount} XP`
        : !e.amount ? '-'
          : `${e.amount > 0 ? '+' : e.amount < 0 ? '-' : ''}${Sheet.CREDIT_ICON}${fmtCr(Math.abs(e.amount))}`;
      const d = new Date(e.ts);
      const when = `${d.getMonth() + 1}/${d.getDate()}`;
      return `<div class="ledger-row">
        <span class="ledger-when">${when}</span>
        <span class="ledger-label">${esc(e.label)}</span>
        <span class="ledger-amt${e.amount < 0 ? ' ledger-neg' : e.amount > 0 ? ' ledger-pos' : ''}">${amt}</span>
      </div>`;
    }).join('');
    return `<details class="ledger"><summary><span class="fold-lbl">Recent activity</span></summary><div class="ledger-rows">${rows}</div>
      <button type="button" class="btn btn-secondary btn-sm ledger-full" data-ledger="credits">Open the full ledger</button></details>`;
  }
  function refreshLedger() {
    const el = $('#mk-ledger');
    if (!el) return;
    const det = el.querySelector('details');
    const wasOpen = !!(det && det.open);
    el.innerHTML = ledgerInner();
    const fresh = el.querySelector('details');
    if (fresh && wasOpen) fresh.open = true;
  }
  // sh: bought in one of the GM's shops, {name, price} (the price there).
  function playBuyItem(cat, key, sh) {
    const it = Engine.getItem(cat, key);
    if (!it) return;
    // Acquire free: what the GM has given, taken from the catalogue at no cost.
    const free = !sh && _eqMode;
    const price = sh ? sh.price : priceNum(it);
    if (!free && blockedByBudget(price)) return;
    const bag = playBag(cat);
    const line = bag[key] || (bag[key] = { qty: 0 });
    line.qty = (line.qty || 0) + 1;
    // A companion walks beside you; it is never luggage on your back.
    if (Engine.isCompanionItem(cat, it)) { line.carry = false; syncCompanions(); }
    if (free) noteLedger(`Acquired free: ${it.name}`, 'Market');
    else {
      if (price !== null) state.creditsAdjustment = (state.creditsAdjustment || 0) - price;
      postLedger('buy', sh ? `${it.name} (${sh.name})` : it.name, -(price || 0));
    }
    saveState();
    if (sh) drawShopList(); else drawList();
    renderHeaderCredits(); refreshLedger();
  }
  function playBuyVehicle(key, sh) {
    const v = Engine.getVehicle(key);
    if (!v) return;
    const free = !sh && _eqMode;
    const price = sh ? sh.price : typeof v.price === 'number' ? v.price : null;
    if (!free && blockedByBudget(price)) return;
    askConfirm(free ? `Take the ${v.name} at no cost?`
      : `Buy the ${v.name}${sh ? ` from ${sh.name}` : ''} for ${price === null ? 'an unlisted price (0 credits)' : fmtCr(price) + ' credits'}?`, () => {
      if (!Array.isArray(state.playVehicles)) state.playVehicles = [];
      state.playVehicles.push({ id: genId(), key, nickname: v.name, notes: '' });
      if (free) noteLedger(`Acquired free: ${v.name}`, 'Market');
      else {
        if (price !== null) state.creditsAdjustment = (state.creditsAdjustment || 0) - price;
        postLedger('buy', sh ? `${v.name} (${sh.name})` : v.name, -(price || 0));
      }
      saveState();
      if (sh) drawShopList(); else drawList();
      renderHeaderCredits(); refreshLedger();
    });
  }

  // ── Selling (the Market's Sell tab) ───────────────────────────────────
  // Everything sold in play is sold from the Sell tab. Each thing has a lock
  // that stops its Sell button (state.sellLocks, by row id); what has been
  // named, equipped, modified or shared starts locked. The last sales are
  // kept (state.sold) so one made by mistake can be bought back for exactly
  // what it brought in, with its name, notes and fittings as they were.
  const SOLD_KEEP = 20;
  const clone = v => JSON.parse(JSON.stringify(v));
  function noteSold(snap) {
    if (!Array.isArray(state.sold)) state.sold = [];
    state.sold.push(Object.assign({ id: genId(), ts: Date.now() }, snap));
    while (state.sold.length > SOLD_KEEP) state.sold.shift();
  }
  function sellLocked(id, dflt) {
    const m = state.sellLocks || {};
    return id in m ? !!m[id] : !!dflt;
  }
  // What can be sold, in groups: [{label, rows: [{id, kind, name, sub, price, dflt, ...}]}].
  function sellables() {
    const eq = Engine.mergedEquipment(state);
    const byName = (a, b) => a.name.localeCompare(b.name);
    const half = p => (p === null ? 0 : Math.floor(p / 2));
    const items = cat => Object.keys(eq[cat]).map(key => {
      const it = Engine.getItem(cat, key), line = eq[cat][key];
      if (!it || Engine.isCompanionItem(cat, it)) return null;
      return {
        id: `i:${cat}:${key}`, kind: 'item', cat, key, qty: line.qty, name: line.nickname || it.name,
        sub: [line.nickname ? it.name : '', line.qty > 1 ? `${line.qty} owned` : '', line.equip ? 'equipped' : '',
          it.crafted ? 'crafted' : it.instance ? 'modified' : ''].filter(Boolean).join(' · '),
        price: half(priceNum(it)), dflt: !!(line.nickname || line.equip || it.instance || it.crafted || it.juryRig),
      };
    }).filter(Boolean).sort(byName);
    const comps = (state.companions || []).map(rec => {
      const it = Engine.getGear(rec.itemKey);
      if (!it) return null;
      return {
        id: 'c:' + rec.id, kind: 'companion', ref: rec.id, name: rec.nickname || it.name, sub: rec.nickname ? it.name : '',
        price: half(priceNum(it)), dflt: !!(rec.nickname || rec.notes || rec.stats || rec.shared || (rec.kit || []).length),
      };
    }).filter(Boolean).sort(byName);
    const ships = Engine.mergedFleet(state).filter(e => e.key).map(e => {
      const v = Engine.getVehicle(e.key);
      if (!v) return null;
      const isPlay = e.source === 'play', borrowed = !isPlay && !e.purchased;
      const named = !!e.nickname && e.nickname !== v.name;
      return {
        id: 'v:' + (isPlay ? e.id : 'k:' + e.key), kind: 'vehicle', target: { id: isPlay ? e.id : null, key: isPlay ? null : e.key }, borrowed,
        name: named ? e.nickname : v.name, sub: [named ? v.name : '', borrowed ? 'borrowed' : ''].filter(Boolean).join(' · '),
        price: borrowed ? 0 : half(typeof v.price === 'number' ? v.price : null),
        dflt: !!(named || e.notes || e.shared || Object.keys(e.weaponChoices || {}).length || Object.keys(e.crew || {}).length || (e.crits || []).length),
      };
    }).filter(Boolean).sort(byName);
    return [
      { label: 'Weapons', rows: items('weapon') }, { label: 'Armor', rows: items('armor') }, { label: 'Gear', rows: items('gear') },
      { label: 'Companions', rows: comps }, { label: 'Ships and vehicles', rows: ships },
    ].filter(g => g.rows.length);
  }
  const LOCK_ICON = on => `<svg class="sell-lock-ic" viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="9" width="12" height="9" rx="1.5"/><path d="${on ? 'M7 9V6.5a3 3 0 0 1 6 0V9' : 'M7 9V6.5a3 3 0 0 1 5.8-1'}" fill="none"/></svg>`;
  function sellTabHtml() {
    const groups = sellables();
    const row = r => {
      const locked = sellLocked(r.id, r.dflt);
      const act = r.borrowed ? 'Release' : `Sell${r.qty > 1 ? ' one' : ''} +${Sheet.CREDIT_ICON}${fmtCr(r.price)}`;
      return `
          <div class="sell-row${locked ? ' locked' : ''}">
            <div class="sell-main"><span class="sell-name">${esc(r.name)}</span>${r.sub ? `<span class="sell-sub">${esc(r.sub)}</span>` : ''}</div>
            <button type="button" class="sell-lock${locked ? ' on' : ''}" data-sell-lock="${esc(r.id)}" aria-pressed="${locked}"
              title="${locked ? 'Locked: it cannot be sold. Tap to unlock.' : 'Tap to lock it against selling.'}">${LOCK_ICON(locked)}<span>${locked ? 'Locked' : 'Lock'}</span></button>
            <button type="button" class="btn btn-secondary btn-sm sell-go" data-sell="${esc(r.id)}"${locked ? ' disabled title="Unlock it first"' : ''}>${act}</button>
          </div>`;
    };
    const lists = groups.map(g => `
        <div class="sell-group">
          <div class="settings-section-label">${g.label}<span class="sell-count">${g.rows.length}</span></div>
          ${g.rows.map(row).join('')}
        </div>`).join('');
    const sold = (state.sold || []).slice().reverse();
    const soldRows = sold.map(s => {
      const d = new Date(s.ts);
      return `
          <div class="sell-row sold-row">
            <div class="sell-main"><span class="sell-name">${esc(s.label)}</span>
              <span class="sell-sub">${d.getMonth() + 1}/${d.getDate()} &middot; ${s.released ? 'released' : `sold for ${Sheet.CREDIT_ICON}${fmtCr(s.amount)}`}</span></div>
            <button type="button" class="btn btn-secondary btn-sm" data-sold-undo="${esc(s.id)}">${s.amount > 0 ? `Buy back &minus;${Sheet.CREDIT_ICON}${fmtCr(s.amount)}` : 'Take back'}</button>
          </div>`;
    }).join('');
    return `
      <div class="sell-tab">
        <p class="sell-lead">Owned goods sell at half the listed price. A locked item cannot be sold until you unlock it; anything you have named, equipped, modified or shared starts locked.</p>
        ${lists || '<div class="cart-empty">You own nothing to sell yet.</div>'}
        ${sold.length ? `
        <div class="sell-group sold-group">
          <div class="settings-section-label">Recently sold<span class="sell-count">${sold.length}</span></div>
          <p class="sell-lead">Sold something by mistake? Buy it back for what you got, with its name, notes and fittings as they were. The last ${SOLD_KEEP} sales are kept.</p>
          ${soldRows}
        </div>` : ''}
      </div>`;
  }
  function sellById(id) {
    const r = sellables().flatMap(g => g.rows).find(x => x.id === id);
    if (!r || sellLocked(r.id, r.dflt)) return;
    if (r.kind === 'item') playSellItem(r.cat, r.key);
    else if (r.kind === 'companion') playSellCompanion(r.ref);
    else if (r.borrowed) playReleaseVehicle(r.target);
    else playSellVehicle(r.target);
  }
  // A lock outlives its item only until the item is gone.
  function pruneSellLocks() {
    if (!state.sellLocks) return;
    const live = new Set(sellables().flatMap(g => g.rows).map(r => r.id));
    for (const k of Object.keys(state.sellLocks)) if (!live.has(k)) delete state.sellLocks[k];
  }
  function undoSale(id) {
    const s = (state.sold || []).find(x => x.id === id);
    if (!s) return;
    if (s.kind === 'item' && !Engine.getItem(s.cat, s.key)) { askNotice('That item is no longer in the catalog, so it cannot be brought back.'); return; }
    if (s.amount > 0 && blockedByBudget(s.amount)) return;
    const msg = s.amount > 0
      ? `Buy back ${s.label} for the ${fmtCr(s.amount)} credits it sold for? It returns as it was${s.kind === 'companion' ? '; gear of yours it carried is already back in your pack' : ''}.`
      : `Take back ${s.label}? It returns as it was.`;
    askConfirm(msg, () => {
      if (s.kind === 'item') {
        const bag = playBag(s.cat);
        const line = bag[s.key] || (bag[s.key] = { qty: 0 });
        line.qty = (line.qty || 0) + 1;
        ['carry', 'show', 'nickname'].forEach(p => { if (s.line && p in s.line) line[p] = s.line[p]; });
        tidyPlayLine(s.cat, s.key);
      } else if (s.kind === 'companion') {
        const bag = playBag('gear');
        const line = bag[s.key] || (bag[s.key] = { qty: 0 });
        line.qty = (line.qty || 0) + 1;
        line.carry = false;
        if (!Array.isArray(state.companions)) state.companions = [];
        if (s.rec && !state.companions.some(r => r.id === s.rec.id)) state.companions.push(clone(s.rec));
        syncCompanions();
      } else if (s.kind === 'vehicle') {
        if (s.source === 'play') {
          if (!Array.isArray(state.playVehicles)) state.playVehicles = [];
          if (s.entry && !state.playVehicles.some(x => x.id === s.entry.id)) state.playVehicles.push(clone(s.entry));
        } else {
          const e = (state.vehicles || []).find(x => x.key === s.key && x.soldInPlay);
          if (e) delete e.soldInPlay;
        }
      }
      state.creditsAdjustment = (state.creditsAdjustment || 0) - s.amount;
      postLedger('buy', 'Sale undone: ' + s.label, -s.amount);
      state.sold = state.sold.filter(x => x.id !== id);
      saveState(); render();
    });
  }

  // ── The GM's shops, in the Market ──
  // A campaign's GM can open shops to its players (app/shops.js). Those head
  // the Market; the whole catalogue moves to a second subtab, and goes when
  // the campaign switches its open market off. _mkTop: which subtab.
  let _mkTop = 'shops', _mkShop = '';
  function marketShops() {
    if (typeof Shops === 'undefined' || typeof Cloud === 'undefined' || !Cloud.table || getPlayMode() !== 'play') return [];
    const v = Cloud.table.view();
    if (!v.table || v.table.role !== 'player' || !state.campaign || v.table.id !== state.campaign) return [];
    return Shops.deployed((v.shared.state || {}).shops);
  }
  const SHOP_GROUPS = [['weapon', 'Weapons'], ['armor', 'Armor'], ['gear', 'Gear'], ['ship', 'Ships and vehicles']];
  function shopListHtml(s) {
    const groups = SHOP_GROUPS.map(([cat, label]) => {
      const rows = s.items.filter(x => x.cat === cat).map(x => {
        const it = Shops.itemOf(x.cat, x.key);
        if (!it) return '';
        const sh = { shop: s.id, price: Shops.priceIn(s, x, it) };
        return cat === 'ship' ? vehicleRowHtml(it, sh) : itemRowHtml(Engine.COMPANION_TYPES.has(it.type) ? 'companion' : cat, it, sh);
      }).join('');
      return rows ? `<div class="settings-section-label">${label}</div>${rows}` : '';
    }).join('');
    return groups || '<div class="cart-empty">This shop has nothing on its shelves right now.</div>';
  }
  function drawShopList() {
    const el = $('#mk-shop-list');
    const s = marketShops().find(x => x.id === _mkShop);
    if (el && s) el.innerHTML = shopListHtml(s);
  }
  function shopsHtml(shops) {
    if (!shops.some(s => s.id === _mkShop)) _mkShop = shops[0].id;
    const s = shops.find(x => x.id === _mkShop);
    const tabs = shops.length > 1 ? `<div class="equip-tabs mk-shop-tabs">${shops.map(x =>
      `<button class="equip-tab${x.id === s.id ? ' active' : ''}" data-mk-shop="${esc(x.id)}">${esc(x.name)}<span class="equip-tab-count">${x.items.length}</span></button>`).join('')}</div>` : '';
    return `${tabs}
      <div class="mk-shop-head">
        <div class="mk-shop-name">${esc(s.name)}<span class="shp-kind shp-${esc(s.kind)}">${esc(Shops.kindName(s.kind))}</span></div>
        ${s.blurb ? `<p>${esc(s.blurb)}</p>` : ''}
        <small>${esc(Shops.adjustWords(s.adjust))}. Stock never runs out.</small>
      </div>
      <div class="mk-shop-list" id="mk-shop-list">${shopListHtml(s)}</div>`;
  }
  function shopBuy(b) {
    const s = marketShops().find(x => x.id === b.dataset.sbuy);
    if (!s) { askNotice('That shop has just closed.'); renderMarket(); return; }
    const x = s.items.find(y => y.cat === b.dataset.sbuyCat && y.key === b.dataset.sbuyKey);
    if (!x) { askNotice('That shop no longer sells it.'); renderMarket(); return; }
    const sh = { name: s.name, price: Shops.priceIn(s, x) };
    if (x.cat === 'ship') playBuyVehicle(x.key, sh); else playBuyItem(x.cat, x.key, sh);
  }

  function renderMarket() {
    const c = $('#step-content');
    _storeCtx = 'market';
    // Acquire free lasts for one visit: coming to the Market from another
    // tab finds it off. (A redraw of the Market itself keeps it.)
    if (!$('#mk-ledger')) _eqMode = false;
    if (!SW.weapons || !SW.armor || !SW.gear || !SW.vehicles) {
      c.innerHTML = '<div class="empty-state">Catalog data failed to load.</div>'; return;
    }
    // The Market's views: the GM's shops (when any are open to this player),
    // everything on sale (unless the campaign has closed the open market),
    // and Sell.
    const shops = marketShops(), open = featureOn('market');
    const sellCount = sellables().reduce((n, g) => n + g.rows.length, 0);
    const have = [shops.length && 'shops', open && 'catalogue', 'sell'].filter(Boolean);
    if (!have.includes(_mkTop)) _mkTop = have[0];
    const view = _mkTop;
    const names = { shops: shops.length > 1 ? 'Shops' : 'Shop', catalogue: shops.length ? 'Catalogue' : 'Buy', sell: 'Sell' };
    const counts = { shops: shops.length > 1 ? shops.length : 0, catalogue: 0, sell: sellCount };
    const tops = have.length < 2 ? '' : `<div class="equip-tabs gm-subtabs mk-tops" role="tablist" aria-label="Market views">${have.map(k =>
      `<button type="button" role="tab" class="equip-tab${view === k ? ' active' : ''}" aria-selected="${view === k}" data-mk-top="${k}">${names[k]}${counts[k] ? `<span class="equip-tab-count">${counts[k]}</span>` : ''}</button>`).join('')}</div>`;

    c.innerHTML = `
      <div class="step-header"><h2>Market ${Reference.link('gear')}</h2>
        <p>Buy gear, companions and ships with your credits; the price comes off your balance
        straight away. Anything you own sells under <strong>Sell</strong> for half the listed price.
        Restricted <span class="r-badge">R</span> goods still need the GM's OK. Something your GM
        gives you can be taken at no cost with <strong>Acquire free</strong>.</p></div>
      <div id="mk-ledger">${ledgerInner()}</div>
      ${tops}
      ${view === 'shops' ? shopsHtml(shops) : view === 'sell' ? `
      ${!open && !shops.length ? '<div class="gm-note">Your GM has closed the market in this campaign. When there is somewhere to buy, its shop opens here.</div>' : ''}
      ${sellTabHtml()}` : `
      <div class="equip-main equip-main-nocart">
        <div class="equip-shop">
          <div class="equip-toolbar" id="eq-toolbar"></div>
          <div class="equip-results" id="eq-results"></div>
          <div class="equip-list" id="eq-list"></div>
        </div>
      </div>`}`;

    const topBar = c.querySelector('.mk-tops');
    if (topBar) topBar.addEventListener('click', e => {
      const t = e.target.closest('[data-mk-top]');
      if (!t || t.dataset.mkTop === _mkTop) return;
      _mkTop = t.dataset.mkTop;
      renderMarket();
    });
    if (view === 'shops') {
      const shopTabs = c.querySelector('.mk-shop-tabs');
      if (shopTabs) shopTabs.addEventListener('click', e => {
        const t = e.target.closest('[data-mk-shop]');
        if (t && t.dataset.mkShop !== _mkShop) { _mkShop = t.dataset.mkShop; renderMarket(); }
      });
      const list = $('#mk-shop-list');
      list.addEventListener('click', e => { const b = e.target.closest('[data-sbuy]'); if (b) shopBuy(b); });
      initTipListeners(list);
      return;
    }
    if (view === 'sell') {
      c.querySelector('.sell-tab').addEventListener('click', e => {
        const lk = e.target.closest('[data-sell-lock]');
        if (lk) {
          if (!state.sellLocks) state.sellLocks = {};
          state.sellLocks[lk.dataset.sellLock] = lk.getAttribute('aria-pressed') !== 'true';
          Sound.play('toggle');
          saveState(); renderMarket();
          return;
        }
        const go = e.target.closest('[data-sell]');
        if (go) { sellById(go.dataset.sell); return; }
        const un = e.target.closest('[data-sold-undo]');
        if (un) undoSale(un.dataset.soldUndo);
      });
      return;
    }

    // One list of everything on sale, ships included. Rows open in place (the
    // step's card handler flips them), so the list only needs to handle
    // buying. A newly drawn list starts from its top; a purchase redraws the
    // list alone, and keeps its place.
    _eqShown = _EQ_CAP;
    drawToolbar();
    drawList();
    $('#eq-list').addEventListener('click', e => {
      if (e.target.closest('.eq-more')) { revealMore(); return; }
      const ship = e.target.closest('[data-vadd]');
      if (ship) { playBuyVehicle(ship.dataset.vadd); return; }
      const btn = e.target.closest('[data-add]');
      if (btn) playBuyItem(btn.dataset.addCat, btn.dataset.add);
    });
    // Nearing the end of what is drawn brings in the next batch, as in the
    // Creation shop.
    $('#eq-list').addEventListener('scroll', e => {
      const el = e.currentTarget;
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 800) revealMore();
    }, { passive: true });
    initTipListeners($('#eq-list'));
  }

  // ── Step: My Gear (Play mode) ─────────────────────────────────────────────
  // Owned-equipment management: flags, nicknames, dual-wield sets, and
  // half-price sales. All mutations write to the play layer so the creation
  // build (and its budget math) stays frozen underneath.
  function tidyPlayLine(cat, key) {
    const bag = playBag(cat);
    const l = bag[key];
    if (!l) return;
    const hasProps = ['carry', 'show', 'equip', 'nickname'].some(p => p in l);
    if (!l.qty && !hasProps) delete bag[key];
  }
  function playToggleFlag(cat, key, flag) {
    const merged = Engine.mergedLine(state, cat, key);
    if (!merged || !merged.qty) return;
    const bag = playBag(cat);
    const line = bag[key] || (bag[key] = { qty: 0 });
    const next = !merged[flag];
    line[flag] = next;
    // One suit worn: equipping armor writes an explicit override onto every
    // other merged-equipped suit, whichever layer it came from.
    if (flag === 'equip' && next && cat === 'armor') {
      const ownedArmor = Engine.mergedEquipment(state).armor;
      for (const k of Object.keys(ownedArmor)) {
        if (k === key || !ownedArmor[k].equip) continue;
        const l = bag[k] || (bag[k] = { qty: 0 });
        l.equip = false;
      }
    }
    tidyPlayLine(cat, key);
    saveState(); render();
  }
  // Where an item is: Stowed, Carried or Equipped (app/gearplan.js). One
  // choice sets both flags, so nothing is ever equipped but left behind.
  function writePlace(cat, key, place) {
    const merged = Engine.mergedLine(state, cat, key);
    const it = Engine.getItem(cat, key);
    if (!merged || !merged.qty || !it || !GearPlan.PLACES.includes(place)) return false;
    if (place === 'equipped' && !GearPlan.canEquip(cat, it)) return false;
    const f = GearPlan.flagsFor(place);
    const bag = playBag(cat);
    const line = bag[key] || (bag[key] = { qty: 0 });
    line.carry = f.carry;
    line.equip = f.equip;
    // One suit worn: putting armor on takes every other suit off, and leaves
    // it wherever it already was.
    if (f.equip && cat === 'armor') {
      const ownedArmor = Engine.mergedEquipment(state).armor;
      for (const k of Object.keys(ownedArmor)) {
        if (k === key || !ownedArmor[k].equip) continue;
        const l = bag[k] || (bag[k] = { qty: 0 });
        l.equip = false;
      }
    }
    return true;
  }
  function playSetPlace(cat, key, place) {
    if (!writePlace(cat, key, place)) return;
    saveState(); render();
  }
  // Lines the old checkboxes left equipped but not carried. The engine
  // already treats them as in use, so they are carried: say so in the data.
  function settleWorn() {
    const owned = Engine.mergedEquipment(state);
    let changed = false;
    for (const cat of ['weapon', 'armor', 'gear']) {
      for (const key of Object.keys(owned[cat])) {
        if (!owned[cat][key].equip || owned[cat][key].carry !== false) continue;
        const bag = playBag(cat);
        (bag[key] || (bag[key] = { qty: 0 })).carry = true;
        changed = true;
      }
    }
    if (changed) saveState();
  }

  // ── Loadouts: named gear arrangements, switched in one tap ───────────────
  function loadoutsArr() {
    if (!Array.isArray(state.loadouts)) state.loadouts = [];
    return state.loadouts;
  }
  function playLoadoutSave(name) {
    const clean = GearPlan.cleanName(name);
    if (!clean) { askNotice('Give the loadout a name first, like Combat or In town.'); return; }
    const list = loadoutsArr();
    const same = list.find(l => l.name.toLowerCase() === clean.toLowerCase());
    if (same) {
      askConfirm(`You already have a loadout called ${same.name}. Replace it with how your gear is arranged now?`, () => {
        same.items = GearPlan.snapshot(state);
        saveState(); render();
      });
      return;
    }
    if (list.length >= GearPlan.MAX_LOADOUTS) {
      askNotice(`You can keep ${GearPlan.MAX_LOADOUTS} loadouts. Delete one you no longer use to make room.`);
      return;
    }
    list.push({ id: genId(), name: clean, items: GearPlan.snapshot(state) });
    saveState(); render();
  }
  function playLoadoutApply(id) {
    const lo = loadoutsArr().find(l => l.id === id);
    if (!lo) return;
    const moves = GearPlan.changes(state, lo);
    if (!moves.length) return;
    const go = () => {
      for (const m of moves) writePlace(m.cat, m.key, m.to);
      saveState(); render();
    };
    // Switching away from an arrangement nobody saved would lose it.
    if (GearPlan.active(state)) go();
    else askConfirm(`Switch to ${lo.name}?\n\nThe way your gear is arranged right now is not saved as a loadout, so it will be lost.`, go);
  }
  function playLoadoutUpdate(id) {
    const lo = loadoutsArr().find(l => l.id === id);
    if (!lo) return;
    lo.items = GearPlan.snapshot(state);
    saveState(); render();
  }
  function playLoadoutRename(id, name) {
    const lo = loadoutsArr().find(l => l.id === id);
    const clean = GearPlan.cleanName(name);
    if (!lo || !clean || clean === lo.name) return;
    if (loadoutsArr().some(l => l !== lo && l.name.toLowerCase() === clean.toLowerCase())) {
      askNotice(`You already have a loadout called ${clean}.`);
      return;
    }
    lo.name = clean;
    saveState(); render();
  }
  function playLoadoutDelete(id) {
    const lo = loadoutsArr().find(l => l.id === id);
    if (!lo) return;
    askConfirm(`Delete the ${lo.name} loadout? Your gear stays exactly where it is.`, () => {
      state.loadouts = loadoutsArr().filter(l => l.id !== id);
      saveState(); render();
    });
  }
  function playSellItem(cat, key) {
    const merged = Engine.mergedLine(state, cat, key);
    if (!merged || merged.qty < 1) return;
    const it = Engine.getItem(cat, key);
    if (!it) return;
    const p = priceNum(it);
    const half = p === null ? 0 : Math.floor(p / 2);
    const msg = p === null
      ? `Sell one ${it.name}? It has no listed price, so the sale brings in nothing.`
      : `Sell one ${it.name} for ${fmtCr(half)} credits (half the listed ${fmtCr(p)} credits)?`;
    askConfirm(msg, () => {
      const bag = playBag(cat);
      const line = bag[key] || (bag[key] = { qty: 0 });
      noteSold({ kind: 'item', label: merged.nickname ? `${merged.nickname} (${it.name})` : it.name, amount: half, cat, key, line: clone(line) });
      line.qty = (line.qty || 0) - 1;
      state.creditsAdjustment = (state.creditsAdjustment || 0) + half;
      postLedger('sell', it.name, half);
      // You cannot wear or wield what you no longer own: when the last copy
      // goes, clear the equipped election so a later re-buy comes back stowed.
      const after = Engine.mergedLine(state, cat, key);
      if (after && !after.qty && after.equip) line.equip = false;
      tidyPlayLine(cat, key);
      pruneSets();
      if (Engine.isCompanionItem(cat, it)) syncCompanions();
      pruneSellLocks();
      saveState(); render();
    });
  }
  function playSetNickname(cat, key, v) {
    const bag = playBag(cat);
    const line = bag[key] || (bag[key] = { qty: 0 });
    line.nickname = v;
    saveState();   // no re-render: keeps focus while typing
  }
  function playPairSet(a, b) {
    if (!a || !b) return;
    if (a === b && mergedQty('weapon', a) < 2) return;   // need two copies to pair the same weapon
    if (weaponSetsArr().some(s => (s.a === a && s.b === b) || (s.a === b && s.b === a))) return;
    weaponSetsArr().push({ a, b });
    pruneSets();
    saveState(); render();
  }
  function playDeleteSet(i) {
    weaponSetsArr().splice(+i, 1);
    saveState(); render();
  }
  // Main hand and off hand trade places: the main hand is the one that
  // strikes on a plain hit.
  function playSwapSet(i) {
    const s = weaponSetsArr()[+i];
    if (!s || s.a === s.b) return;
    const a = s.a; s.a = s.b; s.b = a;
    saveState(); render();
  }
  function gotoMarketStep(tab) {
    if (tab === 'sell') _mkTop = 'sell';
    const ix = STEPS.findIndex(s => s.id === 'market');
    if (ix >= 0) { state.step = ix; persistState(); render(); window.scrollTo(0, 0); }
  }
  // Aim one Jury Rigged rank at an item, or take it back. Ranks are slots, so
  // applying claims the first free one and removing frees it for another item.
  function juryToggle(cat, key, effect, on) {
    if (!Array.isArray(state.juryRigged)) state.juryRigged = [];
    const rank = Engine.purchasedTalentCounts(state)['Jury Rigged'] || 0;
    const spec = Engine.JURY_EFFECTS[effect];
    if (!rank || !spec || !spec.cats.includes(cat)) return;
    while (state.juryRigged.length < rank) state.juryRigged.push({ cat: '', key: '', effect: '' });
    const at = state.juryRigged.findIndex((e, i) =>
      i < rank && e && e.cat === cat && e.key === key && e.effect === effect);
    if (on) {
      if (at >= 0) return;                     // already aimed here
      const free = state.juryRigged.findIndex((e, i) => i < rank && (!e || !e.key || !e.effect));
      if (free < 0) return;                    // every rank is spoken for
      state.juryRigged[free] = { cat, key, effect };
    } else {
      if (at < 0) return;
      state.juryRigged[at] = { cat: '', key: '', effect: '' };
    }
    Engine.setJuryRig(state);
    saveState(); render();
  }

  function renderPlayGear() {
    const c = $('#step-content');
    settleWorn();
    const d = Engine.derive(state);
    if (!d) { c.innerHTML = '<div class="empty-state">No character yet. Switch to Creation mode to build one.</div>'; return; }
    Play.renderGear(c, {
      state, d, attachFor: _attachFor,
      api: {
        toggleFlag: playToggleFlag,
        setPlace: playSetPlace,
        loadoutSave: playLoadoutSave,
        loadoutApply: playLoadoutApply,
        loadoutUpdate: playLoadoutUpdate,
        loadoutRename: playLoadoutRename,
        loadoutDelete: playLoadoutDelete,
        swapSet: playSwapSet,
        redraw: render,
        sell: playSellItem,
        setNickname: playSetNickname,
        pairSet: playPairSet,
        deleteSet: playDeleteSet,
        gotoMarket: gotoMarketStep,
        gearheadRanks,
        juryRanks: () => Engine.purchasedTalentCounts(state)['Jury Rigged'] || 0,
        juryToggle,
        // Opening the bench on a stacked line splits one unit off first, so
        // attachments land on that specific weapon and not on all of them.
        openAttach: (cat, key) => {
          if (!cat || !key) { _attachFor = null; render(); return; }
          const it = Engine.getItem(cat, key);
          _attachFor = (it && it.instance) ? key : promoteToInstance(cat, key);
          saveState(); render();
        },
        attach: attachTo,
        detach: detachFrom,
        modAction: (instKey, ai, mi, act) => {
          if (act === 'roll') rollModCheck(instKey, ai);
          else resolveMod(instKey, ai, mi, act);
        },
      },
    });
    initTipListeners(c.querySelector('.play-inv') || c);
  }

  // ── Step: My Fleet (Play mode) ────────────────────────────────────────────
  // Owned-ship management. A play target names either a play-bought entry
  // (by id) or a creation entry (by key); creation ships sold or released
  // during play are flagged soldInPlay so their build-time cost stays put.
  function fleetTarget(target) {
    if (target.id) {
      const e = (state.playVehicles || []).find(x => x.id === target.id);
      return e ? { entry: e, source: 'play' } : null;
    }
    const e = ownedVehicle(target.key);
    return e ? { entry: e, source: 'creation' } : null;
  }
  function playSellVehicle(target) {
    const t = fleetTarget(target);
    if (!t || (t.source === 'creation' && (t.entry.soldInPlay || !t.entry.purchased))) return;
    const v = Engine.getVehicle(t.entry.key);
    if (!v) return;
    const p = typeof v.price === 'number' ? v.price : null;
    const half = p === null ? 0 : Math.floor(p / 2);
    const label = t.entry.nickname && t.entry.nickname !== v.name ? `${t.entry.nickname} (${v.name})` : v.name;
    const msg = p === null
      ? `Sell the ${label}? It has no listed price, so the sale brings in nothing.`
      : `Sell the ${label} for ${fmtCr(half)} credits (half the listed ${fmtCr(p)} credits)?`;
    askConfirm(msg, () => {
      noteSold({ kind: 'vehicle', label, amount: half, source: t.source, key: t.entry.key,
        entry: t.source === 'play' ? Object.assign(clone(t.entry), { shared: false }) : null });
      if (t.entry.shared) t.entry.shared = false;
      if (t.source === 'play') state.playVehicles = state.playVehicles.filter(x => x.id !== t.entry.id);
      else t.entry.soldInPlay = true;   // purchased stays true: creation spend frozen
      state.creditsAdjustment = (state.creditsAdjustment || 0) + half;
      postLedger('sell', label, half);
      pruneSellLocks();
      saveState(); render();
    });
  }
  function playReleaseVehicle(target) {
    const t = fleetTarget(target);
    if (!t) return;
    const v = Engine.getVehicle(t.entry.key);
    const name = t.entry.nickname || (v && v.name) || 'this craft';
    askConfirm(`Release the ${name}? Borrowed craft go back to whoever lent them (no credits).`, () => {
      noteSold({ kind: 'vehicle', label: name, amount: 0, released: true, source: t.source, key: t.entry.key,
        entry: t.source === 'play' ? Object.assign(clone(t.entry), { shared: false }) : null });
      if (t.entry.shared) t.entry.shared = false;
      if (t.source === 'play') state.playVehicles = state.playVehicles.filter(x => x.id !== t.entry.id);
      else t.entry.soldInPlay = true;
      postLedger('sell', `${name} (released)`, 0);
      pruneSellLocks();
      saveState(); render();
    });
  }
  function playSetVehicleField(target, field, value) {
    const t = fleetTarget(target);
    if (!t) return;
    t.entry[field] = value;
    saveState();   // no re-render: keeps focus while typing
  }
  function renderPlayFleet() {
    const c = $('#step-content');
    const d = Engine.derive(state);
    if (!d) { c.innerHTML = '<div class="empty-state">No character yet. Switch to Creation mode to build one.</div>'; return; }
    const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
    Play.renderFleet(c, {
      state, d, table: tv && tv.table ? tv : null,
      api: {
        ...shareApi,
        sellVehicle: playSellVehicle,
        releaseVehicle: playReleaseVehicle,
        setVehicleField: playSetVehicleField,
        gotoMarket: gotoMarketStep,
      },
    });
  }

  // ── Step: Companions (Play mode) ──────────────────────────────────────────
  // Droids and beasts get one instance record apiece (two astromechs are two
  // companions with their own names), reconciled against the merged owned
  // quantity of each companion-type item. syncCompanions is the single
  // authority for creating and retiring records: UI code never adds or
  // removes one without posting the matching quantity delta first.
  function syncCompanions() {
    if (!Array.isArray(state.companions)) state.companions = [];
    const ownedGear = Engine.mergedEquipment(state).gear;
    const want = {};
    for (const key of Object.keys(ownedGear)) {
      const it = Engine.getGear(key);
      if (it && Engine.isCompanionItem('gear', it)) want[key] = ownedGear[key].qty;
    }
    const have = {};
    for (const rec of state.companions) have[rec.itemKey] = (have[rec.itemKey] || 0) + 1;
    let changed = false;
    // Retire records for units no longer owned: prefer unnamed, unannotated
    // records, newest first, so a companion the player has named survives.
    for (const key of Object.keys(have)) {
      // Unknown item key (data drift between app versions): keep the
      // player's records rather than destroy names and notes.
      if (!Engine.getGear(key)) continue;
      let excess = have[key] - (want[key] || 0);
      const drop = pred => {
        for (let i = state.companions.length - 1; i >= 0 && excess > 0; i--) {
          const r = state.companions[i];
          if (r.itemKey === key && pred(r)) { returnKit(r); state.companions.splice(i, 1); excess--; changed = true; }
        }
      };
      if (excess > 0) drop(r => !r.nickname && !r.notes && !r.stats && !r.wCur && !(r.crits || []).length && !(r.kit || []).length);
      if (excess > 0) drop(() => true);
    }
    for (const key of Object.keys(want)) {
      for (let n = have[key] || 0; n < want[key]; n++) {
        state.companions.push({ id: genId(), itemKey: key, nickname: '', notes: '' });
        changed = true;
      }
    }
    if (changed) saveState();
  }
  function playSellCompanion(id) {
    const rec = (state.companions || []).find(r => r.id === id);
    if (!rec) return;
    const it = Engine.getGear(rec.itemKey);
    if (!it) return;
    const merged = Engine.mergedLine(state, 'gear', rec.itemKey);
    if (!merged || merged.qty < 1) { syncCompanions(); render(); return; }
    const p = priceNum(it);
    const half = p === null ? 0 : Math.floor(p / 2);
    const label = rec.nickname ? `${rec.nickname} (${it.name})` : it.name;
    const msg = p === null
      ? `Sell ${label}? It has no listed price, so the sale brings in nothing.`
      : `Sell ${label} for ${fmtCr(half)} credits (half the listed ${fmtCr(p)} credits)?`;
    askConfirm(msg, () => {
      const bag = playBag('gear');
      const line = bag[rec.itemKey] || (bag[rec.itemKey] = { qty: 0 });
      line.qty = (line.qty || 0) - 1;
      state.creditsAdjustment = (state.creditsAdjustment || 0) + half;
      postLedger('sell', label, half);
      tidyPlayLine('gear', rec.itemKey);
      returnKit(rec);
      noteSold({ kind: 'companion', label, amount: half, key: rec.itemKey, rec: Object.assign(clone(rec), { shared: false }) });
      // Retire THIS record (the one being sold), then reconcile the rest.
      state.companions = state.companions.filter(r => r.id !== id);
      syncCompanions();
      pruneSellLocks();
      saveState(); render();
    });
  }
  function playSetCompanionField(id, field, value) {
    const rec = (state.companions || []).find(r => r.id === id);
    if (!rec) return;
    rec[field] = value;
    saveState();   // no re-render: keeps focus while typing
  }
  function renderCompanions() {
    const c = $('#step-content');
    const d = Engine.derive(state);
    if (!d) { c.innerHTML = '<div class="empty-state">No character yet. Switch to Creation mode to build one.</div>'; return; }
    syncCompanions();
    const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
    Play.renderCompanions(c, {
      state, d, table: tv && tv.table ? tv : null,
      api: {
        ...shareApi,
        sellCompanion: playSellCompanion,
        setCompanionField: playSetCompanionField,
        gotoMarket: gotoMarketStep,
      },
    });
  }

  // ── Attachments (Play mode) ───────────────────────────────────────────────
  // An item carrying attachments becomes an instance of its own so the bolt-ons
  // belong to that specific weapon and not to every copy of the model.
  let _attachFor = null;    // instance key whose attachment panel is open

  function gearheadRanks() {
    const d = Engine.derive(state);
    const t = d && d.talents.find(x => x.name === 'Gearhead');
    return t ? t.rank : 0;
  }

  // Split one unit off a stacked line and give it its own identity.
  function promoteToInstance(cat, key) {
    const merged = Engine.mergedLine(state, cat, key);
    if (!merged || merged.qty < 1) return null;
    // Read the UNTUNED item: getItem would hand back the Jury Rigged overlay,
    // and snapshotting that would bake the talent's bonus in permanently.
    const base = Engine.baseItem(cat, key);
    if (!base) return null;
    if (base.instance) return key;           // already one of a kind
    const instKey = 'INST-' + genId();
    if (!state.customItems) state.customItems = {};
    state.customItems[instKey] = Engine.rebuildInstance({
      key: instKey, cat, name: base.name, baseKey: base.crafted ? null : key,
      baseSnapshot: base.crafted ? JSON.parse(JSON.stringify(base)) : null,
      attachments: [], instance: true,
      crafted: base.crafted, templateKey: base.templateKey,
      categoryKey: base.categoryKey, craftOptions: base.craftOptions,
    });
    // Move exactly one unit across, keeping the original line's elections.
    const bag = playBag(cat);
    const line = bag[key] || (bag[key] = { qty: 0 });
    line.qty = (line.qty || 0) - 1;
    tidyPlayLine(cat, key);
    bag[instKey] = { qty: 1, carry: merged.carry !== false, show: merged.show !== false,
                     equip: !!merged.equip, nickname: merged.nickname || '' };
    // The equipped election moved with the unit, so the line it came from must
    // give it up; otherwise a promoted suit leaves two suits marked worn.
    if (merged.equip) line.equip = false;
    // A Jury Rigged rank aimed at the stacked line has to follow the unit that
    // was split off, or the tuning would sit on a model the character no
    // longer owns while the instance goes untouched.
    for (const e of (state.juryRigged || [])) {
      if (e && e.cat === cat && e.key === key) e.key = instKey;
    }
    // A dual-wield pair naming the old key has to name the instance now, or
    // the set silently dissolves even though both weapons are still owned.
    if (cat === 'weapon' && Array.isArray(state.equipment.weaponSets)) {
      const stillThere = mergedQty('weapon', key) > 0;
      for (const set of state.equipment.weaponSets) {
        if (!stillThere && set.a === key) set.a = instKey;
        if (!stillThere && set.b === key) set.b = instKey;
      }
    }
    Engine.setCustomItems(state.customItems);
    Engine.setJuryRig(state);
    return instKey;
  }

  function attachTo(instKey, attKey) {
    const inst = state.customItems && state.customItems[instKey];
    const def = Engine.getAttachment(attKey);
    if (!inst || !def) return;
    // The picker only lists what can go on, but the rule is enforced here too
    // so nothing reaches an item it was not made for by another route.
    const why = Engine.attachmentBlock(inst.cat, inst, def);
    if (why) { askNotice(`The ${def.name} cannot go on your ${inst.name}. ${why.text}`); return; }
    const price = def.buyable === false ? def.price : def.price;
    if (blockedByBudget(price)) return;
    const checkNote = def.installCheck
      ? `\n\nThis one needs an ${Engine.difficultyName(def.installCheck.difficulty)} ${def.installCheck.skill} check to fit; roll it at the table.`
      : '\n\nFitting an attachment needs no check, just a few minutes.';
    askConfirm(`Fit a ${def.name} to your ${inst.name} for ${fmtCr(price)} credits?` + checkNote, () => {
      inst.attachments.push({ key: attKey, mods: {}, burned: {} });
      state.customItems[instKey] = Engine.rebuildInstance(inst);
      Engine.setCustomItems(state.customItems);
      Engine.setJuryRig(state);
      state.creditsAdjustment = (state.creditsAdjustment || 0) - price;
      postLedger('buy', def.name + ' on ' + inst.name, -price);
      saveState(); render();
    });
  }

  // Taking an attachment off is the mirror of fitting it: the same panel, one
  // press and one answer, and the hard points come straight back. The book
  // gives no rule for the money, so the player says which it was: handed back
  // for what it cost (a wrong pick, or a part kept to refit later), or sold
  // used at the half price everything else in the app sells for. Components
  // spent on its mods were used up either way and are never returned.
  function detachFrom(instKey, attIdx) {
    const inst = state.customItems && state.customItems[instKey];
    const att = inst && (inst.attachments || [])[attIdx];
    if (!att) return;
    const def = Engine.getAttachment(att.key);
    const name = def ? def.name : 'attachment';
    const price = def && typeof def.price === 'number' ? def.price : 0;
    const half = Math.floor(price / 2);
    const hp = def ? (def.hp || 0) : 0;
    const mods = Object.values(att.mods || {}).reduce((a, b) => a + b, 0);
    const take = (amount, how) => () => {
      inst.attachments.splice(attIdx, 1);
      state.customItems[instKey] = Engine.rebuildInstance(inst);
      Engine.setCustomItems(state.customItems);
      Engine.setJuryRig(state);
      state.creditsAdjustment = (state.creditsAdjustment || 0) + amount;
      postLedger('sell', name + ' off ' + inst.name, amount, how);
      saveState(); render();
    };
    askChoice(`Take the ${name} off your ${inst.name}? It frees ${hp} hard point${hp === 1 ? '' : 's'}.`
      + `

Hand it back for the ${fmtCr(price)} credits it cost, or sell it used for ${fmtCr(half)} credits.`
      + (mods ? `

The ${mods} mod${mods === 1 ? '' : 's'} installed in it ${mods === 1 ? 'comes' : 'come'} off with it. The credits spent on ${mods === 1 ? 'it' : 'them'} are not returned.` : ''),
      [{ label: `Sell used +${fmtCr(half)}`, fn: take(half, 'sold used') },
       { label: `Refund +${fmtCr(price)}`, fn: take(price, 'refunded'), primary: true }]);
  }

  // Seed the tray with the escalating Mechanics check for the next mod.
  function rollModCheck(instKey, attIdx) {
    const inst = state.customItems && state.customItems[instKey];
    const att = inst && inst.attachments[attIdx];
    const def = att && Engine.getAttachment(att.key);
    if (!def) return;
    const installed = Object.values(att.mods || {}).reduce((a, b) => a + b, 0);
    const cost = Engine.modCost(installed, gearheadRanks());
    const d = Engine.derive(state);
    const sk = Engine.getSkill('MECH');
    const cv = (d.characteristics || {})[sk.characteristic.toLowerCase()] || 0;
    const rk = (d.skill_ranks || {})[sk.key] || 0;
    const prof = Math.min(cv, rk), ability = Math.max(cv, rk) - prof;
    Dice.setPoolFromUpgrade(`Mod: ${def.name}`, ability, prof, cost.difficulty, 'skill', 'Mechanics');
  }

  // Three outcomes, exactly as the rules read: installed, failed (that option
  // is gone for good), or failed with despair (the attachment is wrecked).
  function resolveMod(instKey, attIdx, modIdx, outcome) {
    const inst = state.customItems && state.customItems[instKey];
    const att = inst && inst.attachments[attIdx];
    const def = att && Engine.getAttachment(att.key);
    if (!def) return;
    const opt = (def.mods || [])[modIdx];
    if (!opt) return;
    const installed = Object.values(att.mods || {}).reduce((a, b) => a + b, 0);
    const cost = Engine.modCost(installed, gearheadRanks());
    // The components are consumed whatever the dice say, so the balance has to
    // cover the attempt regardless of how it turns out.
    if (blockedByBudget(cost.credits)) return;
    const spentMsg = `${fmtCr(cost.credits)} credits in components is spent either way.`;
    const msg = outcome === 'despair'
      ? `Despair on the check: the ${def.name} is ruined and comes off ${inst.name}.\n\n${spentMsg}`
      : outcome === 'fail'
      ? `Failed. "${opt.text}" can never be attempted on this ${def.name} again.\n\n${spentMsg}`
      : `Installed "${opt.text}" for ${fmtCr(cost.credits)} credits?`;
    askConfirm(msg, () => {
      if (outcome === 'despair') inst.attachments.splice(attIdx, 1);
      else if (outcome === 'fail') att.burned[modIdx] = true;
      else att.mods[modIdx] = (att.mods[modIdx] || 0) + 1;
      state.creditsAdjustment = (state.creditsAdjustment || 0) - cost.credits;
      postLedger('buy', `Mod on ${def.name}` + (outcome === 'success' ? '' : ' (failed)'), -cost.credits);
      state.customItems[instKey] = Engine.rebuildInstance(inst);
      Engine.setCustomItems(state.customItems);
      Engine.setJuryRig(state);
      saveState(); render();
    });
  }

  // ── Step: Crafting (Play mode) ────────────────────────────────────────────
  // Pick a template, get its materials, then make one construction check
  // (Special Modifications p.74-75). A droid chassis then takes a second
  // check to program it. The app tracks the money, the time, the results
  // that land on the crafter, and the item that comes out; the dice stay at
  // the table, and the player records how it went.
  let _craftCat = 'melee';
  let _craftFinishing = null;   // project id whose result is being recorded
  let _programFinishing = null; // droid item key whose programming result is being recorded

  // Best pool the character can bring to a template's check, across whichever
  // skills that template allows.
  function craftSkillDice(skillNames, d) {
    const chars = (d && d.characteristics) || state.characteristics || {};
    const ranks = (d && d.skill_ranks) || {};
    let best = { ability: 0, prof: 0, total: -1, name: (skillNames || [])[0] || 'Mechanics' };
    for (const nm of (skillNames || [])) {
      const sk = Engine.getSkill(Engine.nameToKey(nm));
      if (!sk) continue;
      const cv = chars[sk.characteristic.toLowerCase()] || 0;
      const rk = ranks[sk.key] || 0;
      const prof = Math.min(cv, rk), ability = Math.max(cv, rk) - prof;
      const total = ability + prof;
      if (total > best.total || (total === best.total && prof > best.prof)) {
        best = { ability, prof, total, name: sk.name };
      }
    }
    return best;
  }

  // The difficulty this character faces: schematics and a lesson learned
  // take steps off the printed one.
  const craftDiff = t => CraftPlan.difficulty(t, state);
  function craftDiffNote(t) {
    const d = craftDiff(t), bits = [];
    if (d.schematic) bits.push(`schematic -${d.schematic}`);
    if (d.lessons) bits.push(`lesson learned -${d.lessons}`);
    return bits.length ? ` (printed ${Engine.difficultyName(d.base)}; ${bits.join(', ')})` : '';
  }
  const craftCheckText = t => `${Engine.difficultyName(craftDiff(t).diff)} ${(t.skills || []).join(' or ')}`;
  const anA = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;

  function startCraftProject(templateKey) {
    const found = Engine.craftTemplate(templateKey);
    if (!found) return;
    const { template, category } = found;
    const price = template.price || 0;
    const begin = paid => {
      if (paid) {
        if (blockedByBudget(price)) return;
        state.creditsAdjustment = (state.creditsAdjustment || 0) - price;
        postLedger('buy', 'Materials: ' + template.name, -price);
      }
      if (!Array.isArray(state.craftProjects)) state.craftProjects = [];
      state.craftProjects.push({ id: genId(), templateKey, name: template.name, categoryKey: category.key, salvaged: !paid });
      saveState(); render();
    };
    askChoice(`Start a ${template.name}?\n\n` +
      `Materials: ${fmtCr(price)} credits at rarity ${template.rarity}. If the GM agrees, you can find, salvage or be given them instead.\n\n` +
      `Construction: ${anA(craftCheckText(template))} check${craftDiffNote(template)} taking ${template.hours} hours. ` +
      `If it fails, the materials are lost.` +
      (category.directives ? '\n\nProgramming: the finished chassis is a lifeless shell until you give it a directive set with a second check, Computers this time.' : ''),
      [{ label: 'Found or salvaged', fn: () => begin(false) },
       { label: `Buy for ${fmtCr(price)}`, primary: true, fn: () => begin(true) }]);
  }

  function abandonCraftProject(id) {
    const p = (state.craftProjects || []).find(x => x.id === id);
    if (!p) return;
    askConfirm(`Scrap the ${p.name} project?\n\nThe materials are already spent and do not come back.`, () => {
      state.craftProjects = state.craftProjects.filter(x => x.id !== id);
      saveState(); render();
    });
  }

  // Send the template's check to the dice tray, tagged so the roller can offer
  // that template's own improvement and flaw options as spend tips.
  function rollCraftCheck(id) {
    const p = (state.craftProjects || []).find(x => x.id === id);
    const found = p && Engine.craftTemplate(p.templateKey);
    if (!found) return;
    const dice = craftSkillDice(found.template.skills, Engine.derive(state));
    Dice.setPoolFromUpgrade(`Crafting: ${found.template.name}`, dice.ability, dice.prof,
                            craftDiff(found.template).diff, 'craft:' + found.template.key, dice.name);
  }

  function failCraftProject(id) {
    const p = (state.craftProjects || []).find(x => x.id === id);
    const found = p && Engine.craftTemplate(p.templateKey);
    if (!found) return;
    const lesson = state.craftLessons > 0;
    askConfirm(`Record the ${found.template.name} as a failed build?\n\nThe materials are lost.` +
               (lesson ? ' The lesson you learned last time is used up on this check.' : ''), () => {
      state.craftProjects = state.craftProjects.filter(x => x.id !== id);
      state.craftLessons = 0;
      postLedger('sell', 'Failed build: ' + found.template.name, 0);
      _craftFinishing = null;
      saveState(); render();
    });
  }

  // The options and choices a result form recorded.
  function readResultForm(panel) {
    const chosen = [];
    panel.querySelectorAll('[data-opt-name]').forEach(el => {
      const n = Math.max(0, parseInt(el.value, 10) || 0);
      for (let i = 0; i < n; i++) {
        chosen.push({ name: el.dataset.optName, text: el.dataset.optText, kind: el.dataset.optKind });
      }
    });
    const picks = {};
    panel.querySelectorAll('[data-pick-for]').forEach(el => {
      (picks[el.dataset.pickFor] = picks[el.dataset.pickFor] || []).push(el.value);
    });
    return { chosen, picks };
  }

  // Apply the results that land on the crafter; returns lines saying so.
  function applyCrafterEffects(fx, t) {
    const lines = [];
    state.craftLessons = 0;   // any lesson learned was spent on this check
    if (fx.refund) {
      state.creditsAdjustment = (state.creditsAdjustment || 0) + fx.refund;
      postLedger('sell', 'Leftover supplies: ' + t.name, fx.refund);
      lines.push(`Efficient Construction: you keep ${fmtCr(fx.refund)} credits of supplies.`);
    }
    if (fx.extraCost) {
      state.creditsAdjustment = (state.creditsAdjustment || 0) - fx.extraCost;
      postLedger('buy', 'More supplies: ' + t.name, -fx.extraCost);
      lines.push(`Supply Shortage: ${fmtCr(fx.extraCost)} more credits spent to finish.`);
    }
    if (fx.strain) {
      const lim = (Engine.derive(state) || {}).strain_threshold || 0;
      state.strainCur = Math.min(lim * 2 || 99, (state.strainCur || 0) + fx.strain);
      lines.push(`Exhausting Effort: you suffer ${fx.strain} strain.`);
    }
    if (fx.schematic) {
      if (!state.craftSchematics) state.craftSchematics = {};
      state.craftSchematics[t.key] = (state.craftSchematics[t.key] || 0) + fx.schematic;
      lines.push(`Schematic: ${t.name} is now ${Engine.difficultyName(craftDiff(t).diff)} for you, for good.`);
    }
    if (fx.lessons) {
      state.craftLessons = fx.lessons;
      lines.push(`Lessons Learned: your next crafting check is ${fx.lessons} difficulty easier.`);
    }
    return lines.concat(fx.notes);
  }

  // Committing a successful build: the options taken on the check are part of
  // what the item IS, so they are collected here and folded into it. The
  // ones that land on the crafter are applied to the character instead.
  function commitCraftProject(id) {
    const p = (state.craftProjects || []).find(x => x.id === id);
    const found = p && Engine.craftTemplate(p.templateKey);
    if (!found) return;
    const { template, category } = found;
    const panel = $('#craft-finish');
    if (!panel) return;
    const name = (panel.querySelector('#craft-name').value || '').trim() || template.name;
    const charSel = panel.querySelector('#craft-charmod');
    const { chosen, picks } = readResultForm(panel);
    const fx = CraftPlan.crafterEffects(chosen, template);
    const itemOpts = chosen.filter(c => !CraftPlan.isCrafterSide(c.name));
    const droid = !!(template.profile && template.profile.droid);
    if (!state.customItems) state.customItems = {};
    const made = [];
    // Duplicate and Doppelganger bring a second, identical item off the bench.
    for (let i = 0; i <= fx.copies; i++) {
      const key = 'CRAFT-' + genId();
      const nm = i ? `${name} (${i + 1})` : name;
      const item = Engine.craftedItemFrom(template, category, key, nm, charSel ? charSel.value : '');
      Engine.applyCraftOptions(item, itemOpts);
      if (droid) item.companion = CraftPlan.droidFromChassis(template, itemOpts, picks);
      state.customItems[key] = item;
      // A finished item enters the play layer, since it was made during play.
      playBag(category.produces)[key] = { qty: 1, carry: true, show: true, equip: false };
      made.push(nm);
    }
    Engine.setCustomItems(state.customItems);
    Engine.setJuryRig(state);   // the overlay sits on top of custom items
    if (droid || category.produces === 'gear') syncCompanions();
    state.craftProjects = state.craftProjects.filter(x => x.id !== id);
    postLedger('buy', 'Crafted: ' + name, 0);
    const lines = applyCrafterEffects(fx, template);
    _craftFinishing = null;
    saveState(); render();
    askNotice(`${made.join(' and ')} ${made.length > 1 ? 'are' : 'is'} in your gear.` +
      (droid ? `\n\nA droid comes off the bench as a lifeless shell. Program it under "To program" at the top of the Crafting tab.` : '') +
      (lines.length ? '\n\n' + lines.join('\n') : ''));
  }

  // The roll as the tray last saw it for this template, and the time the job
  // takes from its successes.
  function craftTimeText(t, s) {
    const h = CraftPlan.hours(t, s, (SW.crafting || {}).universal);
    return `Takes ${h} hour${h === 1 ? '' : 's'}` + (h < t.hours ? `: ${t.hours} printed, ${t.hours - h} saved by the extra successes.` : '.');
  }
  function craftRollHtml(t) {
    const r = Dice.lastCraft && Dice.lastCraft();
    const mine = r && r.key === t.key ? r : null;
    const s = mine ? Math.max(1, mine.s) : 1;
    const parts = mine ? [
      mine.s > 0 ? `${mine.s} success${mine.s > 1 ? 'es' : ''}` : 'no net success',
      mine.a > 0 ? `${mine.a} advantage` : mine.a < 0 ? `${-mine.a} threat` : '',
      mine.tr ? `${mine.tr} triumph` : '', mine.de ? `${mine.de} despair` : ''].filter(Boolean) : [];
    return `<div class="craft-fin-roll">
        ${mine ? `<div class="craft-fin-last">Your last roll: <b>${parts.join(', ')}</b>.
          ${mine.a > 0 || mine.tr ? 'You spend the advantage and triumph on improvements.' : ''}
          ${mine.a < 0 || mine.de ? 'The GM spends the threat and despair on flaws.' : ''}</div>
          ${mine.s <= 0 ? '<div class="craft-warn">That roll failed. Use It failed instead, unless the GM rules otherwise.</div>' : ''}` : ''}
        <label class="craft-fin-name">Successes rolled
          <input type="number" min="1" max="20" value="${s}" class="craft-fin-s" data-hours="${t.hours}" inputmode="numeric"></label>
        <div class="craft-fin-time" data-craft-time>${craftTimeText(t, s)}</div>
      </div>`;
  }

  // One list of results with a count each, and a choice where the result
  // needs one. stats: the droid as it stands, for "a skill it has".
  function resultRowsHtml(groups, kind, stats) {
    return (groups || []).map(g => {
      const n = g.adv || g.tri || g.thr || g.des;
      const sym = g.tri ? 'Triumph' : g.des ? 'Despair' : kind === 'imp' ? 'Advantage' : 'Threat';
      const label = `${n} ${sym}${n > 1 ? 's' : ''}${(g.tri || g.des) ? '' : ` or 1 ${kind === 'imp' ? 'Triumph' : 'Despair'}`}`;
      return `<div class="craft-fin-group"><div class="craft-opt-cost">${label}</div>
        ${g.options.map(o => {
          const choices = o.pick ? CraftPlan.pickChoices(o.pick, SW.skills, stats) : [];
          const barred = o.noMinion && stats && stats.tier === 'minion';
          return `
          <label class="craft-fin-opt${barred ? ' barred' : ''}">
            <input type="number" min="0" max="${barred ? 0 : o.once ? 1 : 9}" value="0" class="craft-fin-n" inputmode="numeric"${barred ? ' disabled' : ''}
              data-opt-name="${esc(o.name)}" data-opt-text="${esc(o.text)}" data-opt-kind="${kind}">
            <span><strong>${esc(o.name)}.</strong> ${esc(o.text)}${CraftPlan.isCrafterSide(o.name) && !/^(Duplicate|Doppelganger)$/.test(o.name) ? ' <em class="craft-you">Applies to you</em>' : ''}</span>
          </label>
          ${o.pick && !barred ? (choices.length ? `<div class="craft-fin-pick"><select class="contact-input" data-pick-for="${esc(o.name)}" aria-label="${esc(o.name)}: choose">
            ${choices.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select></div>`
            : '<div class="craft-fin-pick crit-note">Nothing to choose from yet.</div>') : ''}`;
        }).join('')}</div>`;
    }).join('');
  }

  // The panel shown after a successful check: name the item and record which
  // improvements you bought and which flaws the GM imposed.
  function craftFinishPanel(project) {
    const found = Engine.craftTemplate(project.templateKey);
    if (!found) return '';
    const { template, category } = found;
    const p = template.profile || {};
    return `
      <div class="craft-finish" id="craft-finish">
        <div class="craft-fin-head">Finish the ${esc(template.name)}</div>
        ${craftRollHtml(template)}
        <label class="craft-fin-name">Name it
          <input type="text" id="craft-name" value="${esc(template.name)}" maxlength="60" spellcheck="false">
        </label>
        ${p.charModChoice ? `<label class="craft-fin-name">Raises
          <select id="craft-charmod">${p.charModChoice.map(ch =>
            `<option value="${ch}">${ch.charAt(0).toUpperCase() + ch.slice(1)}</option>`).join('')}</select>
        </label>` : ''}
        <p class="craft-fin-hint">Set a count for anything you took. Numbers are applied to the item;
          everything else is recorded on it as written. Results marked "Applies to you" act on you instead.</p>
        <div class="craft-fin-cols">
          <div><div class="craft-opt-h">Improvements you bought</div>${resultRowsHtml(category.improvements, 'imp')}</div>
          <div><div class="craft-opt-h">Flaws the GM imposed</div>${resultRowsHtml(category.flaws, 'flaw')}</div>
        </div>
        <div class="craft-proj-acts">
          <button class="btn btn-primary btn-sm" data-craft-act="commit">Add it to my gear</button>
          <button class="btn btn-secondary btn-sm" data-craft-act="cancel-finish">Back</button>
        </div>
      </div>`;
  }

  // ── Droid programming (Step 4) ──────────────────────────────────────────
  // Finished chassis the character still owns that have no directives yet.
  function droidShells() {
    return Object.values(state.customItems || {}).filter(it =>
      it && it.companion && it.companion.programmed === false && mergedQty('gear', it.key) > 0);
  }
  function shellDirective(it) {
    const cat = Engine.craftCategory(it.categoryKey || 'droid') || Engine.craftCategory('droid');
    const dirs = (cat && cat.directives) || [];
    const dir = dirs.find(x => x.key === (state.droidPlans || {})[it.key]) || dirs[0];
    return { dirs, dir, cat };
  }
  function rollProgramCheck(key) {
    const it = (state.customItems || {})[key];
    const dir = it && shellDirective(it).dir;
    if (!dir) return;
    const dice = craftSkillDice(dir.skills, Engine.derive(state));
    Dice.setPoolFromUpgrade(`Programming: ${dir.name}`, dice.ability, dice.prof,
                            craftDiff(dir).diff, 'craft:' + dir.key, dice.name);
  }
  function failProgram(key) {
    const it = (state.customItems || {})[key];
    if (!it) return;
    const lesson = state.craftLessons > 0;
    askConfirm(`Record a failed programming check for ${it.name}?\n\nOnly the time is lost. The shell is unharmed, and you can try again when you are ready.` +
               (lesson ? ' The lesson you learned is used up on this check.' : ''), () => {
      state.craftLessons = 0;
      _programFinishing = null;
      saveState(); render();
    });
  }
  function programFinishPanel(it, dir) {
    const slots = CraftPlan.directiveSlots(dir);
    const TYPE = { General: 'General', Combat: 'Combat', Knowledge: 'Knowledge' };
    const slotHtml = slots.map((sl, i) => {
      const ch = CraftPlan.pickChoices('skill:' + sl.type, SW.skills);
      return `<label class="craft-fin-name">${TYPE[sl.type] || sl.type} skill ${slots.length > 1 ? i + 1 : ''} (${sl.ranks} rank${sl.ranks > 1 ? 's' : ''})
        <select class="contact-input" data-slot>${ch.map(([v, l], j) => `<option value="${esc(v)}"${j === i ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
    }).join('');
    // The droid as the directive leaves it, for "a skill or talent it has".
    const preview = CraftPlan.programDroid(it.companion, dir,
      slots.map((sl, i) => (CraftPlan.pickChoices('skill:' + sl.type, SW.skills)[i] || [])[0]), [], {}, () => 0);
    const cat = shellDirective(it).cat || {};
    return `
      <div class="craft-finish" id="program-finish">
        <div class="craft-fin-head">Program ${esc(it.name)}: ${esc(dir.name)}</div>
        ${craftRollHtml(dir)}
        <p class="craft-fin-hint">${esc(dir.text)}</p>
        ${slotHtml ? `<div class="craft-fin-slots">${slotHtml}</div>` : ''}
        <p class="craft-fin-hint">Set a count for anything you took. Rolled traits are rolled for you when you finish.</p>
        <div class="craft-fin-cols">
          <div><div class="craft-opt-h">Improvements you bought</div>${resultRowsHtml(cat.programImprovements, 'imp', preview)}</div>
          <div><div class="craft-opt-h">Flaws the GM imposed</div>${resultRowsHtml(cat.programFlaws, 'flaw', preview)}</div>
        </div>
        <div class="craft-proj-acts">
          <button class="btn btn-primary btn-sm" data-shell-act="commit">Bring it online</button>
          <button class="btn btn-secondary btn-sm" data-shell-act="cancel-finish">Back</button>
        </div>
      </div>`;
  }
  function commitProgram(key) {
    const it = (state.customItems || {})[key];
    const panel = $('#program-finish');
    if (!it || !panel) return;
    const { dir } = shellDirective(it);
    const slots = [...panel.querySelectorAll('[data-slot]')].map(s => s.value);
    if (new Set(slots).size < slots.length) {
      askNotice('Pick a different skill for each choice: the directive set names different skills.');
      return;
    }
    const { chosen, picks } = readResultForm(panel);
    // One set of dice for the traits, so a companion record with edited
    // stats rolls the same traits as the item.
    const seq = Array.from({ length: 8 }, () => Math.random());
    const rnd = () => { let i = 0; return () => seq[i++ % seq.length]; };
    const opts = chosen.filter(c => !CraftPlan.isCrafterSide(c.name));
    it.companion = CraftPlan.programDroid(it.companion, dir, slots, opts, picks, rnd());
    for (const r of state.companions || []) {
      if (r.itemKey === key && r.stats) r.stats = CraftPlan.programDroid(r.stats, dir, slots, opts, picks, rnd());
    }
    Engine.setCustomItems(state.customItems);
    Engine.setJuryRig(state);
    if (state.droidPlans) delete state.droidPlans[key];
    const lines = applyCrafterEffects(CraftPlan.crafterEffects(chosen, dir), dir);
    const traits = it.companion.abilities.filter(a => /trait/.test(a.name)).map(a => `${a.name}: ${a.text}`);
    postLedger('buy', `Programmed: ${it.name}`, 0);
    _programFinishing = null;
    saveState(); render();
    askNotice(`${it.name} is online with ${dir.name}. Its stat block is on its companion card.` +
      (traits.length ? '\n\n' + traits.join('\n') : '') + (lines.length ? '\n\n' + lines.join('\n') : ''));
  }
  function shellCardHtml(it, d) {
    const { dirs, dir } = shellDirective(it);
    if (!dir) return '';
    const dice = craftSkillDice(dir.skills, d);
    return `
        <div class="craft-project craft-proj-card craft-shell" data-shell="${esc(it.key)}">
          <div class="craft-proj-head">
            <span class="pf-tag">To program</span>
            <strong>${esc(it.name)}</strong>
            <span class="craft-proj-check">${esc(craftCheckText(dir))} &middot; ${dir.hours} hours</span>
          </div>
          ${_programFinishing === it.key ? programFinishPanel(it, dir) : `
          <label class="craft-fin-name">Directive set
            <select class="contact-input" data-shell-dir>${dirs.map(x =>
              `<option value="${esc(x.key)}"${x.key === dir.key ? ' selected' : ''}>${esc(x.name)}: ${esc(Engine.difficultyName(craftDiff(x).diff))}, ${x.hours}h</option>`).join('')}</select></label>
          <div class="craft-dir-text">${esc(dir.text)}${craftDiffNote(dir) ? ` <em>${esc(craftDiffNote(dir).trim())}</em>` : ''}</div>
          <div class="craft-dir-text">Your pool: ${dice.ability} ability + ${dice.prof} proficiency (${esc(dice.name)}).</div>
          <div class="craft-proj-acts">
            <button class="btn btn-primary btn-sm" data-shell-act="roll">Roll the check</button>
            <button class="btn btn-secondary btn-sm" data-shell-act="done">It worked</button>
            <button class="btn btn-secondary btn-sm" data-shell-act="failed">It failed</button>
          </div>`}
        </div>`;
  }

  // The open half of a crafting card, shared by the template rows and the
  // in-progress projects: the build's profile, the check, the time, the
  // character's dice pool and price, qualities, then what it does, examples
  // and notes.
  function craftDetailHtml(t, cat, d) {
    const p = t.profile || {};
    const dice = craftSkillDice(t.skills, d);
    const dmgTxt = (p.damage === null || p.damage === undefined)
      ? '-' : (p.damageType === 'add' ? '+' : '') + p.damage;
    const stat = (k, v) => `<div class="eq-detail-stat"><span>${k}</span><strong>${esc(String(v ?? '-'))}</strong></div>`;
    const profile = cat.produces === 'weapon'
      ? stat('Skill', p.skill || '-') + stat('Damage', dmgTxt) + stat('Critical', p.crit || '-') + stat('Range', p.range || '-')
        + stat('Encumbrance', p.encumbrance) + stat('Hard Points', p.hp)
      : cat.produces === 'armor'
      ? stat('Soak', '+' + p.soak) + stat('Defense', '+' + p.defense) + stat('Encumbrance', p.encumbrance) + stat('Hard Points', p.hp)
      : p.droid ? stat('Wounds', p.droid.wounds) + stat('Soak', p.droid.soak) + stat('Silhouette', p.droid.silhouette)
      : stat('Encumbrance', p.encumbrance);
    const section = (title, body) => body
      ? `<div class="sheet-eq-desc-title">${title}</div><div class="sheet-eq-desc">${esc(body)}</div>` : '';
    return `
      <div class="eq-detail-stats">${profile}
        ${stat('Check', craftCheckText(t))}
        ${stat('Time', `${t.hours} hours`)}
        ${stat('Your pool', `${dice.ability} ability + ${dice.prof} proficiency`)}
        <div class="eq-detail-stat"><span>Price</span><strong>${Sheet.CREDIT_ICON}${fmtCr(t.price)}${t.restricted ? ' (R)' : ''}</strong></div></div>
      ${craftDiffNote(t) ? `<div class="craft-dir-text"><em>${esc(craftDiffNote(t).trim())}</em></div>` : ''}
      ${cat.produces === 'weapon' && (p.qualities || []).length ? `<div class="eq-detail-quals">${(p.qualities || []).map(q =>
        `<span class="qual-chip" data-tip-type="quality" data-tip-name="${esc(q.key)}">${esc(q.name)}${q.count ? ' ' + q.count : ''}</span>`).join('')}</div>` : ''}
      ${section(p.droid ? 'Chassis' : 'Effect', p.effect)}
      ${section('Examples', t.examples)}
      ${section('Note', t.note)}`;
  }

  function renderCrafting() {
    const c = $('#step-content');
    const d = Engine.derive(state);
    if (!d) { c.innerHTML = '<div class="empty-state">No character yet. Switch to Creation mode to build one.</div>'; return; }
    const cats = Engine.craftingCategories();
    if (!cats.length) { c.innerHTML = '<div class="empty-state">Crafting data failed to load.</div>'; return; }
    if (!cats.some(x => x.key === _craftCat)) _craftCat = cats[0].key;
    const cat = Engine.craftCategory(_craftCat);

    const tabs = cats.map(x =>
      `<button class="equip-tab${x.key === _craftCat ? ' active' : ''}" data-craft-cat="${esc(x.key)}">
        ${esc(x.label)}<span class="equip-tab-count">${(x.templates || []).length}</span>
      </button>`).join('');
    // On a phone the categories are a dropdown instead (style.css shows one or the other).
    const pick = `<label class="craft-cat-pick"><span>Category</span>
        <select class="contact-input" data-craft-pick aria-label="Crafting category">${cats.map(x =>
          `<option value="${esc(x.key)}"${x.key === _craftCat ? ' selected' : ''}>${esc(x.label)} (${(x.templates || []).length})</option>`).join('')}</select></label>`;

    // Projects with materials in hand but the check not yet resolved.
    const projects = (state.craftProjects || []).map(p => {
      const f = Engine.craftTemplate(p.templateKey);
      if (!f) return '';
      const dice = craftSkillDice(f.template.skills, d);
      // Closed: the name, the check and the action buttons. Open (chevron,
      // or a tap on its empty space): the build's full details. The finish
      // form, once "It worked" opens it, shows either way and its own taps
      // never close the card.
      const tg = Sheet.cardToggle('craftproj:' + p.id, { inner: true });
      return `
        <div class="craft-project craft-proj-card${tg.cls}" data-project="${esc(p.id)}"${tg.attrs}>
          <div class="craft-proj-head">
            <span class="pf-tag">In progress</span>
            <strong>${esc(p.name)}</strong>
            <span class="craft-proj-check">${esc(Engine.difficultyName(craftDiff(f.template).diff))} ${esc(dice.name)} &middot; ${f.template.hours} hours</span>
            ${tg.chev}
          </div>
          ${p.id === _craftFinishing ? `<div data-no-toggle>${craftFinishPanel(p)}</div>` : `
          <div class="craft-proj-acts">
            <button class="btn btn-primary btn-sm" data-craft-act="roll">Roll the check</button>
            <button class="btn btn-secondary btn-sm" data-craft-act="done">It worked</button>
            <button class="btn btn-secondary btn-sm" data-craft-act="failed">It failed</button>
            <button class="cart-x" data-craft-act="scrap" title="Scrap this project">&times;</button>
          </div>`}
          <div class="card-detail craft-proj-detail">${craftDetailHtml(f.template, f.category, d)}</div>
        </div>`;
    }).join('') + droidShells().map(it => shellCardHtml(it, d)).join('');

    const rows = (cat.templates || []).map(t => {
      const dice = craftSkillDice(t.skills, d);
      const p = t.profile || {};
      const dmgTxt = (p.damage === null || p.damage === undefined)
        ? '-' : (p.damageType === 'add' ? '+' : '') + p.damage;
      const stats = cat.produces === 'weapon'
        ? `${statChip('Dmg', dmgTxt)}${statChip('Crit', p.crit || '-')}
           ${statChip('Range', p.range || '-')}${statChip('Enc', p.encumbrance)}${statChip('HP', p.hp)}
           <span class="eq-skill">${esc(p.skill || '')}</span>
           ${(p.qualities || []).length ? `<div class="eq-quals">${(p.qualities || []).map(q =>
              `<span class="qual-chip" data-tip-type="quality" data-tip-name="${esc(q.key)}">${esc(q.name)}${q.count ? ' ' + q.count : ''}</span>`).join('')}</div>` : ''}`
        : cat.produces === 'armor'
        ? `${statChip('Soak', '+' + p.soak)}${statChip('Def', '+' + p.defense)}${statChip('Enc', p.encumbrance)}${statChip('HP', p.hp)}`
        : p.droid
        ? `<span class="eq-skill">${esc(p.droid.tier.charAt(0).toUpperCase() + p.droid.tier.slice(1))}</span>${statChip('Wounds', p.droid.wounds)}${statChip('Soak', p.droid.soak)}${statChip('Sil', p.droid.silhouette)}`
        : `${statChip('Enc', p.encumbrance)}`;
      const afford = (t.price || 0) <= d.credits_remaining;
      const eased = craftDiff(t).diff < (t.difficulty | 0);
      // Each template is a card like the Market's rows: closed, the name, the
      // check and the stat chips; open (chevron, or a tap on its empty space),
      // the full profile, what it does, examples and notes.
      const tg = Sheet.cardToggle('craft:' + t.key, { inner: true });
      return `
        <div class="craft-row craft-card${afford ? '' : ' spick-dear'}${tg.cls}"${tg.attrs}>
          <div class="craft-main">
            <div class="craft-name">${esc(t.name)}
              ${t.restricted ? '<span class="r-badge" title="Restricted - normally requires GM approval">R</span>' : ''}
              <span class="craft-check${eased ? ' eased' : ''}">${esc(craftCheckText(t))} &middot; ${t.hours}h</span>
              ${tg.chev}
            </div>
            <div class="eq-stats card-summary">${stats}</div>
          </div>
          <div class="craft-buy">
            <div class="spick-cost">${Sheet.CREDIT_ICON}${fmtCr(t.price)}</div>
            <div class="craft-rarity">rarity ${t.rarity}</div>
            <button class="btn btn-primary btn-sm" data-craft-start="${esc(t.key)}"
              title="Your pool: ${dice.ability} ability + ${dice.prof} proficiency">Build</button>
          </div>
          <div class="card-detail row-detail">${craftDetailHtml(t, cat, d)}</div>
        </div>`;
    }).join('');

    const optList = (groups, kind) => (groups || []).map(g => {
      const n = g.adv || g.tri || g.thr || g.des || 1;
      const sym = g.tri ? 'Triumph' : g.des ? 'Despair' : kind === 'imp' ? 'Advantage' : 'Threat';
      const label = (g.tri || g.des)
        ? `${n} ${sym}${n > 1 ? 's' : ''}`
        : `${n} ${sym}${n > 1 ? 's' : ''} or 1 ${kind === 'imp' ? 'Triumph' : 'Despair'}`;
      return `<div class="craft-opt-group"><div class="craft-opt-cost">${label}</div>
        <ul class="dc-tip-list">${g.options.map(o =>
          `<li><i class="dc-tip-cost">${kind === 'imp' ? '+' : '!'}</i><strong>${esc(o.name)}.</strong>&nbsp;${esc(o.text)}</li>`).join('')}</ul></div>`;
    }).join('');
    const dirList = (cat.directives || []).map(x =>
      `<li><strong>${esc(x.name)}.</strong>&nbsp;${esc(Engine.difficultyName(craftDiff(x).diff))} Computers, ${x.hours} hours. ${esc(x.text)}</li>`).join('');

    c.innerHTML = `
      <div class="step-header"><h2>Crafting</h2>
        <p>Pick a template and gather its materials: buy them, or find or salvage them if the GM agrees.
        Then make one construction check. Success builds exactly what the template shows; failure uses up
        the materials. Each extra success cuts two hours off the job, down to a minimum of one. You spend
        Advantage and Triumph on improvements, and the GM spends Threat and Despair on flaws.</p></div>
      ${state.craftLessons > 0 ? `<div class="craft-lesson">Lessons Learned: your next crafting check is ${state.craftLessons} difficulty easier. The checks below already show it.</div>` : ''}
      ${projects ? `<div class="craft-projects">${projects}</div>` : ''}
      <div class="equip-tabs craft-tabs">${tabs}</div>${pick}
      <div class="craft-body">
        <div class="craft-list">
          ${cat.intro ? `<p class="craft-intro">${esc(cat.intro)}</p>` : ''}
          ${cat.note ? `<div class="craft-note">${esc(cat.note)}</div>` : ''}
          ${rows}
        </div>
        ${dirList ? `<details class="craft-options">
          <summary><span class="fold-lbl">Directive sets: programming a finished chassis</span></summary>
          <ul class="dc-tip-list craft-dir-list">${dirList}</ul>
        </details>` : ''}
        <details class="craft-options">
          <summary><span class="fold-lbl">Spending your results on a ${esc(cat.label.toLowerCase().replace(/s$/, ''))} ${cat.directives ? 'chassis' : 'build'}</span></summary>
          <div class="craft-opt-cols">
            <div><div class="craft-opt-h">Improvements you choose</div>${optList(cat.improvements, 'imp')}</div>
            <div><div class="craft-opt-h">Flaws the GM chooses</div>${optList(cat.flaws, 'flaw')}</div>
          </div>
        </details>
        ${cat.programImprovements ? `<details class="craft-options">
          <summary><span class="fold-lbl">Spending your results on programming</span></summary>
          <div class="craft-opt-cols">
            <div><div class="craft-opt-h">Improvements you choose</div>${optList(cat.programImprovements, 'imp')}</div>
            <div><div class="craft-opt-h">Flaws the GM chooses</div>${optList(cat.programFlaws, 'flaw')}</div>
          </div>
        </details>` : ''}
        <div class="craft-src">${esc(cat.source)}</div>
      </div>`;

    const catRow = c.querySelector('.craft-tabs');
    catRow.addEventListener('click', e => {
      const t = e.target.closest('[data-craft-cat]');
      if (t) { _craftCat = t.dataset.craftCat; renderCrafting(); }
    });
    c.querySelector('[data-craft-pick]').addEventListener('change', e => { _craftCat = e.target.value; renderCrafting(); });
    c.querySelector('.craft-list').addEventListener('click', e => {
      const b = e.target.closest('[data-craft-start]');
      if (b) startCraftProject(b.dataset.craftStart);
    });
    const projEl = c.querySelector('.craft-projects');
    if (projEl) {
      projEl.addEventListener('click', e => {
        const sb = e.target.closest('[data-shell-act]');
        if (sb) {
          const key = sb.closest('[data-shell]').dataset.shell;
          const act = sb.dataset.shellAct;
          if (act === 'roll') rollProgramCheck(key);
          else if (act === 'done') { _programFinishing = key; renderCrafting(); }
          else if (act === 'cancel-finish') { _programFinishing = null; renderCrafting(); }
          else if (act === 'commit') commitProgram(key);
          else if (act === 'failed') failProgram(key);
          return;
        }
        const b = e.target.closest('[data-craft-act]');
        if (!b) return;
        const id = b.closest('[data-project]').dataset.project;
        const act = b.dataset.craftAct;
        if (act === 'roll') rollCraftCheck(id);
        else if (act === 'done') { _craftFinishing = id; renderCrafting(); }
        else if (act === 'cancel-finish') { _craftFinishing = null; renderCrafting(); }
        else if (act === 'commit') commitCraftProject(id);
        else if (act === 'failed') failCraftProject(id);
        else if (act === 'scrap') abandonCraftProject(id);
      });
      projEl.addEventListener('change', e => {
        const sel = e.target.closest('[data-shell-dir]');
        if (!sel) return;
        if (!state.droidPlans) state.droidPlans = {};
        state.droidPlans[sel.closest('[data-shell]').dataset.shell] = sel.value;
        saveState(); renderCrafting();
      });
      // The time readout follows the successes typed in.
      projEl.addEventListener('input', e => {
        const inp = e.target.closest('.craft-fin-s');
        if (!inp) return;
        const out = inp.closest('.craft-fin-roll').querySelector('[data-craft-time]');
        if (out) out.textContent = craftTimeText({ hours: +inp.dataset.hours || 0 }, Math.max(1, parseInt(inp.value, 10) || 1));
      });
    }
    initTipListeners(c.querySelector('.craft-list'));
  }

  // ── Step: Sheet ───────────────────────────────────────────────────────────
  function renderSheet() {
    const c = $('#step-content');
    const d = Engine.derive(state);
    if (!d) { c.innerHTML = '<div class="empty-state">Complete all steps to view the sheet.</div>'; return; }
    syncCompanions();   // keep the Companions panel current with owned droids/beasts
    Sheet.render(c, state, d);
    // Tap a skill name (or any tip element on the sheet) to pop out its description.
    // Attach to the freshly rendered .sheet-root so listeners do not accumulate.
    const root = c.querySelector('.sheet-root');
    if (root) initTipListeners(root);
    // The wound and strain buttons redraw only the sheet, so keep the red
    // alert's screen frame in step here too.
    syncAlerts(getPlayMode() === 'play');
    EoSkin.sync();
    ArSkin.sync();
    FdSkin.sync();
  }

  // Play mode's Social tab: Obligation (or Duty, or Morality), contacts and
  // notes. Typing in any of them is handled by the step's delegated input
  // listener, the same as when they lived on the sheet.
  // Creation's last step: what is done, what is not, and the way into Play.
  function renderReview() {
    const c = $('#step-content');
    const d = state.speciesKey ? Engine.derive(state) : null;
    const todo = creationTodo(d);
    const blocked = creationBlocked();
    const rows = buildOrder().filter(i => STEPS[i].id !== 'review').map(i => {
      const step = STEPS[i];
      const open = todo.filter(t => t.step === i);
      const need = open.some(t => t.level === 'need'), warn = open.some(t => t.level === 'warn');
      const sum = railSummary(step.id);
      return `<button type="button" class="review-row${need ? ' need' : warn ? ' warn' : open.length ? ' note' : ' done'}" data-review-step="${i}">
          <span class="review-mark" aria-hidden="true">${need || warn ? '!' : open.length ? '&middot;' : '&#10003;'}</span>
          <span class="review-what"><b>${stepLabel(step)}</b>${sum ? `<i>${esc(sum)}</i>` : ''}</span>
          <span class="review-open">${open.map(t => `<em class="${t.level}">${esc(t.text)}</em>`).join('')}</span>
        </button>`;
    }).join('');
    const needs = todo.filter(t => t.level === 'need').length, others = todo.length - needs;
    c.innerHTML = `
      <div class="step-header"><h2>Review and Launch</h2>
        <p>Look over the build, then take the character to the table. Nothing is locked in: you can come back to Creation any time from Settings &rsaquo; Account &rsaquo; Mode.</p></div>
      <div class="review-rows">${rows}</div>
      <div class="review-launch${blocked ? ' blocked' : ''}">
        <div class="review-verdict">
          <b>${blocked ? `${needs} step${needs === 1 ? '' : 's'} to finish first` : others ? 'Ready, with a few loose ends' : 'Ready for the table'}</b>
          <span>${blocked ? 'The steps marked ! above have to be done before play.' : others ? 'The reminders above can wait; none of them stops you playing.' : 'Every step is done and both budgets balance.'}</span>
        </div>
        <button type="button" class="btn btn-secondary" data-review-hud${stepIx('sheet') >= 0 && canJumpTo(stepIx('sheet')) ? '' : ' disabled'}>Look over the HUD</button>
        <button type="button" class="btn btn-primary review-go" data-review-go${blocked ? ' disabled' : ''}>Begin play &#9656;</button>
      </div>`;
    c.querySelector('.review-rows').addEventListener('click', e => {
      const row = e.target.closest('[data-review-step]');
      if (row) jumpToStep(+row.dataset.reviewStep);
    });
    c.querySelector('[data-review-hud]').addEventListener('click', () => jumpToStep(stepIx('sheet')));
    c.querySelector('[data-review-go]').addEventListener('click', beginPlay);
  }

  // The Galaxy Map page.
  function renderMapPage() {
    const c = $('#step-content');
    Sheet.renderMap(c, state);
    placeMap();
    const root = c.querySelector('.social-root');
    if (root) initTipListeners(root);
  }
  // The Job Board tab.
  function renderJobsPage() {
    const c = $('#step-content');
    Sheet.renderJobs(c, state);
    const root = c.querySelector('.social-root');
    if (root) initTipListeners(root);
  }
  // Redraw the page open now: the map, the Job Board, or the Profile.
  function redrawJournalPage() {
    const id = STEPS[state.step].id;
    if (id === 'map') renderMapPage(); else if (id === 'jobs') renderJobsPage(); else renderSocial();
  }
  function renderSocial() {
    const c = $('#step-content');
    Sheet.renderSocial(c, state);
    const root = c.querySelector('.social-root');
    if (root) initTipListeners(root);
  }

  // Static rules reference (no character state needed).
  function renderReference() {
    Reference.render($('#step-content'));
  }

  // ── Navigation ────────────────────────────────────────────────────────────
  function newCharacter() {
    askConfirm(hasCharacter() ? 'Start a new character? Your current one is kept in your saved characters.' : 'Start a new character?', () => {
      if (hasCharacter()) saveToRoster();
      // A blank character has nothing to show in Play mode's trimmed tabs, so
      // drop back to Creation regardless of what the last character used.
      localStorage.setItem(PLAY_KEY, 'creation');
      _home = false;
      state = defaultState(); resetTalentTabUi();
      // The engine's item overlays belong to the character that just went
      // away; leave them in place and the next one inherits its gear.
      Engine.setCustomItems(state.customItems);
      Engine.setJuryRig(state);
      // Written, not stamped: a blank character is nothing to sync until it is touched.
      persistState(); render(); window.scrollTo(0, 0);
    });
  }

  // The GM rolled the session check for the table: work out what it means
  // for this character (from the table's chart) and apply it, once per roll.
  function applyTableSession(v) {
    const ses = v.shared.state.session;
    const mech = Engine.activeMechanic(state);
    if (!ses || (mech !== 'obligation' && mech !== 'duty')) return false;
    if (!state.sess || typeof state.sess !== 'object') state.sess = {};
    if (state.sess.tableAt === ses.at) return false;
    if (!(+ses.roll)) {
      // The GM ended the session: take back what the table's roll applied.
      if (!state.sess.tableAt) return false;
      ['roll', 'triggered', 'mine', 'doubles'].forEach(k => delete state.sess[k]);
      state.sess.tableAt = ses.at;
      state.sessMod = {};
      saveState();
      return true;
    }
    const duty = mech === 'duty', roll = +ses.roll;
    const chart = Sheet.tableChart(v, mech);
    const me = chart.rows.find(r => r.uid === v.me);
    const triggered = roll <= chart.total;
    const mine = triggered && !!me && me.val > 0 && roll >= me.from && roll <= me.to;
    const doubles = roll === 100 || roll % 11 === 0;
    const n = triggered ? (mine ? 2 : 1) * (doubles ? 2 : 1) : 0;
    Object.assign(state.sess, { group: chart.total, from: me ? me.from : 1, to: me ? me.to : 0, roll, triggered, mine, doubles, tableAt: ses.at });
    state.sessMod = {};
    if (n) state.sessMod[duty ? 'wound' : 'strain'] = duty ? n : -n;
    saveState();
    if (triggered) Sound.play(duty ? 'triumph' : 'despair');
    return true;
  }
  // The table's shared panels on the HUD, redrawn in place when the table
  // changes (a whole redraw would lose what is being typed elsewhere).
  function redrawTablePanels() {
    if (!STEPS[state.step] || STEPS[state.step].id !== 'sheet') return;
    const d = Engine.derive(state);
    const swap = (sel, html) => {
      const el = $(`#step-content ${sel}`);
      if (!el || el.contains(document.activeElement) && document.activeElement.matches('input, select, textarea')) return;
      const t = document.createElement('template');
      t.innerHTML = html.trim();
      if (t.content.firstElementChild) el.replaceWith(t.content.firstElementChild);
    };
    swap('.destiny-panel', Sheet.destinyBlock(state));
    swap('.init-panel', Sheet.initBlock(state, d));
    swap('.sess-panel', Sheet.sessionBlock(state));
    Sheet.markHudPins($('#step-content'));   // a swapped panel loses its pin
  }

  // ── Campaigns (Cloud.table) ───────────────────────────────────────────
  // A GM's campaign: the GM starts one and sends its invite link; players
  // join with it and stay in until they leave or the campaign ends. Each
  // player's device shows the campaign the character being played is in;
  // the GM's device shows every player, and any one sheet in full. The panel
  // opens from the header's table button and works in every mode.
  let _tableClick = null, _tableKey = null, _tableChange = null, _tableInput = null;   // the panel's handlers, shared with the Table page
  let _tb = { busy: false, err: '', code: '', sheet: null, flash: '', skip: new Set(), tools: new Set(['destiny', 'init', 'session', 'gm-rolls']), awItems: [], awQ: '' };
  // sheet: { uid, stop, json } while the GM reads one; flash: what the last award did;
  // skip: players the GM has left out of the next award; awItems: the items
  // going in the next award; awQ: what the GM searched the Market for
  const JOIN_KEY = 'sw_join';              // an invite link's token, kept until it is used or turned down
  const GM_PICK_KEY = 'sw_gm_campaign';    // {uid, id}: the campaign Game Master mode shows on this device
  let _joinBusy = false, _joinLater = false, _joinToldSignIn = false;

  // Which campaign this device should sit at: in Game Master mode the one
  // the GM picked, otherwise the one the character being played is in.
  function gmPick() {
    if (typeof Cloud === 'undefined') return '';
    const u = Cloud.status().user;
    if (!u) return '';
    let p = null;
    try { p = JSON.parse(localStorage.getItem(GM_PICK_KEY)); } catch (e) {}
    if (p && p.uid === u.uid && p.id) return p.id;
    const first = Cloud.table.campaigns().find(c => c.role === 'gm');
    return first ? first.id : '';
  }
  function setGmPick(id) {
    const u = typeof Cloud !== 'undefined' && Cloud.status().user;
    try { localStorage.setItem(GM_PICK_KEY, JSON.stringify({ uid: u ? u.uid : '', id: id || '' })); } catch (e) {}
    gmDesk();
  }
  // The GM's prep follows the campaign Game Master mode runs: each has a
  // desk of its own, and '' is the desk for prep with no campaign.
  function gmDesk() { if (typeof GM !== 'undefined') GM.useDesk(gmPick()); }
  function wantCampaign() { return getPlayMode() === 'gm' ? gmPick() : (state.campaign || ''); }
  // A character leaving a campaign stops sharing its ships and companions, so
  // they do not turn up at the next table it joins. Gives true if any changed.
  function stopSharing(c) {
    let any = false;
    [c.vehicles, c.playVehicles, c.companions].forEach(list => (list || []).forEach(e => {
      if (e && e.shared) { delete e.shared; any = true; }
    }));
    return any;
  }
  // Take every character on this device out of a campaign.
  function unplayLocally(id) {
    let moved = false;
    getRoster().forEach(e => {
      if (e.id === state.id) return;
      const s = readSaved(e.id);
      if (!s || s.campaign !== id) return;
      stopSharing(s);
      s.campaign = ''; s.rev = Date.now();
      try { localStorage.setItem('sw_saved_v1_' + e.id, JSON.stringify(s)); moved = true; } catch (err) {}
    });
    if (state.campaign === id) { stopSharing(state); state.campaign = ''; saveState(); }
    if (moved) Cloud.syncNow();
    try { const p = JSON.parse(localStorage.getItem(GM_PICK_KEY)); if (p && p.id === id) localStorage.removeItem(GM_PICK_KEY); } catch (e) {}
  }
  // This person is no longer in a campaign: removed, blocked, or ended.
  function campaignGone(id, name, role) {
    unplayLocally(id);
    const what = name ? `"${name}"` : 'that campaign';
    askNotice(role === 'gm' ? `${what} has ended.`
      : `You're no longer in ${what}: the GM removed you or ended the campaign. Your characters are still yours.`);
    drawTable();
  }
  // Put the character being played in a campaign ('' for none). It leaves
  // the one it was in (the player stays in that one), and another of this
  // player's characters already in the new one leaves it.
  async function setCharCampaign(cid) {
    const was = state.campaign || '';
    if (was === cid) return;
    const v = Cloud.table.view();
    if (was && v.table && v.table.id === was && v.table.role === 'player') await Cloud.table.unplay();
    if (cid) unplayLocally(cid);
    if (was) stopSharing(state);
    state.campaign = cid;
    saveState();
    render();
  }

  // ── Joining with an invite link ──
  const pendingInvite = () => { try { return localStorage.getItem(JOIN_KEY) || ''; } catch (e) { return ''; } };
  const clearInvite = () => { try { localStorage.removeItem(JOIN_KEY); } catch (e) {} };
  // said: the player pasted the link just now, so they hear what came of it
  // even when nothing changes.
  function processInvite(said) {
    const token = pendingInvite();
    if (!token || _joinBusy || _joinLater || typeof Cloud === 'undefined') return;
    const s = Cloud.status();
    if (!s.user) {
      // Signed out: the panel says to sign in first, once.
      if (!_joinToldSignIn) { _joinToldSignIn = true; openTablePanel(); }
      return;
    }
    _joinBusy = true;
    const done = () => { _joinBusy = false; drawTable(); };
    Cloud.table.lookInvite(token).then(info => {
      if (!info) { clearInvite(); done(); askNotice('This invite link doesn\'t work anymore. Ask your GM for a new one.'); return; }
      if (info.mine === 'gm') { clearInvite(); done(); askNotice(`"${info.name}" is your own campaign. Send the link to your players.`); return; }
      if (info.mine === 'member') { clearInvite(); done(); if (said) askNotice(`You're already in "${info.name}".`); return; }   // already in it: nothing changes
      const wrap = transmission('Campaign invitation',
        `Join "${info.name}", run by ${info.gmName}?\n\nThe GM will see the whole sheet of the character you play in it, and the other players will see its name, portrait, wounds and strain.`,
        `<button class="btn btn-secondary btn-sm" data-ask="no">Not now</button>
          <button class="btn btn-primary btn-sm" data-ask="yes">Join</button>`);
      wrap.addEventListener('click', e => {
        if (e.target.closest('[data-ask="no"]')) { wrap.signOff(); clearInvite(); done(); return; }
        if (!e.target.closest('[data-ask="yes"]')) return;
        wrap.signOff();
        Cloud.table.joinInvite(token).then(joined => {
          clearInvite(); done();
          askPlayIn(joined);
        }, err => {
          if (err && (err.dead || err.blocked)) { clearInvite(); done(); askNotice(err.message); }
          else offerRetry(err, done);
        });
      });
      wrap.querySelector('[data-ask="yes"]').focus();
    }, err => offerRetry(err, done));
  }
  // No connection: the invitation stays on the device, to try again.
  function offerRetry(err, done) {
    const wrap = transmission('Campaign invitation',
      `Couldn't reach the cloud to open your invite.\n\n${(err && err.message) || ''}`.trim(),
      `<button class="btn btn-secondary btn-sm" data-ask="later">Later</button>
        <button class="btn btn-primary btn-sm" data-ask="again">Try again</button>`);
    wrap.addEventListener('click', e => {
      if (e.target.closest('[data-ask="later"]')) { wrap.signOff(); _joinLater = true; done(); }
      else if (e.target.closest('[data-ask="again"]')) { wrap.signOff(); done(); processInvite(); }
    });
  }
  // Joined: which character plays in it? The one open now, or later.
  function askPlayIn(info) {
    const name = (state.name || '').trim();
    if (!name || !state.speciesKey) {
      askNotice(`You're in "${info.name}". Open the character you want to play in it, then pick the campaign from the table button at the top.`);
      return;
    }
    const wrap = transmission(`Joined ${info.name}`,
      `Play ${name} in "${info.name}"? You can change it any time from the table button at the top.${state.campaign && state.campaign !== info.id ? `\n\n${name} leaves the campaign it is in now.` : ''}`,
      `<button class="btn btn-secondary btn-sm" data-ask="later">Later</button>
        <button class="btn btn-primary btn-sm" data-ask="yes">Play ${esc(name.slice(0, 30))}</button>`);
    wrap.addEventListener('click', e => {
      if (e.target.closest('[data-ask="later"]')) { wrap.signOff(); return; }
      if (!e.target.closest('[data-ask="yes"]')) return;
      wrap.signOff();
      tableDo(() => setCharCampaign(info.id).then(() => { if (getPlayMode() !== 'play') setPlayMode('play'); }));
    });
  }
  // What this device shows the table of the character being played.
  function tableCard() {
    const d = Engine.derive(state) || {};
    const species = Engine.getSpecies(state.speciesKey), career = Engine.getCareer(state.careerKey);
    return {
      member: {
        charId: state.id, charName: ((state.name || '').trim() || 'Unnamed').slice(0, 60),
        species: species ? species.name : '', career: career ? career.name : '',
        wound: state.woundCur || 0, woundMax: d.wound_threshold || 0,
        strain: state.strainCur || 0, strainMax: d.strain_threshold || 0,
        soak: d.soak || 0, defM: d.defense_melee || 0, defR: d.defense_ranged || 0,
        crits: (state.crits || []).length, portrait: state.portrait || '',
        mech: Engine.activeMechanic(state) || '',
        oblType: (state.obligation && state.obligation.type) || '', oblMag: (state.obligation && state.obligation.type && +state.obligation.magnitude) || 0,
        dutyType: (state.duty && state.duty.type) || '', dutyVal: Math.max(0, +((state.duty || {}).value) || 0),
      },
      // The portrait travels in the member card; the sheet goes without it.
      sheet: JSON.stringify(Object.assign(Sync.pack(state), { portrait: '' })),
      party: partyCardText(),
    };
  }
  // The party card as it is sent: the trimmed copy the other players may
  // open (Sync.card), or '' when this character keeps theirs private.
  function partyCardText() {
    if (state.cardPrivate) return '';
    try {
      const text = JSON.stringify(Sync.card(state, Engine.mergedEquipment(state)));
      return text.length <= Sync.CARD_MAX ? text : '';
    } catch (e) { return ''; }
  }

  // ── The party card ────────────────────────────────────────────────────
  // A pop-out one player opens on another (or on themselves, to see what
  // the others see): the header and the numbers always in view, then a tab
  // each for gear, skills, talents and Force powers. Read only, and live:
  // it follows the card as its owner plays.
  const _pc = { uid: '', json: undefined, stop: null, tab: 'gear', el: null, opener: null, key: null };
  function closePartyCard() {
    if (_pc.stop) _pc.stop();
    if (_pc.key) document.removeEventListener('keydown', _pc.key, true);
    if (_pc.el) _pc.el.remove();
    const back = _pc.opener;
    Object.assign(_pc, { uid: '', json: undefined, stop: null, el: null, opener: null, key: null });
    if (back && back.isConnected) back.focus();
  }
  function openPartyCard(uid, opener) {
    closePartyCard();
    const el = document.createElement('div');
    el.className = 'theme-modal pc-modal';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Character card');
    Object.assign(_pc, { uid, json: undefined, tab: 'gear', el, opener: opener || null });
    el.addEventListener('click', e => {
      if (e.target === el || e.target.closest('[data-pc-close]')) { closePartyCard(); return; }
      const t = e.target.closest('[data-pc-tab]');
      if (t && t.dataset.pcTab !== _pc.tab) { _pc.tab = t.dataset.pcTab; drawPartyCard(); const now = el.querySelector('.equip-tab.active'); if (now) now.focus(); }
    });
    _pc.key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePartyCard(); } };
    document.addEventListener('keydown', _pc.key, true);
    document.body.appendChild(el);
    drawPartyCard();
    _pc.stop = Cloud.table.openCard(uid, json => { if (_pc.el !== el) return; _pc.json = json; drawPartyCard(); });
    const shut = el.querySelector('[data-pc-close]');
    if (shut) shut.focus();
  }
  function drawPartyCard() {
    const el = _pc.el;
    if (!el) return;
    const v = Cloud.table.view();
    const m = (v.members || []).find(x => x.uid === _pc.uid);
    const mine = _pc.uid === v.me;
    const was = el.querySelector('.pc-inner'), top = was ? was.scrollTop : 0;
    const hadFocus = el.contains(document.activeElement) ? (document.activeElement.dataset.pcTab || 'close') : '';
    const name = String((m && m.charName) || 'This character').slice(0, 60);
    const shell = (head, body) => `<div class="theme-modal-inner tb-inner wide pc-inner">
        <div class="pc-bar"><span class="pc-kicker">${mine ? 'Your card, as the party sees it' : 'Character card'}</span>
          <button type="button" class="btn btn-secondary btn-sm" data-pc-close>Close</button></div>
        ${head}${body}</div>`;
    const plain = text => shell(`<div class="pc-head"><h3 class="pc-name">${esc(name)}</h3></div>`, `<div class="party-empty pc-none">${text}</div>`);
    let theirs = null;
    try { theirs = _pc.json ? JSON.parse(_pc.json) : null; } catch (e) { theirs = null; }
    if (!m || !m.charId) el.innerHTML = plain('This player has no character in the campaign.');
    else if (_pc.json === undefined) el.innerHTML = plain('Fetching the card&hellip;');
    else if (!theirs || typeof theirs !== 'object') {
      el.innerHTML = plain(mine ? 'Your card is private: the party sees only your name, wounds and strain. Turn sharing back on under Campaigns.'
        : `${esc(name)} has no card to show: it is kept private, or their app has not caught up yet.`);
    } else {
      // Only what a card may hold is read, whatever was sent.
      const kept = {};
      Sync.CARD_KEYS.concat(['obligation', 'duty', 'morality', 'equipment', 'customItems']).forEach(k => { if (k in theirs) kept[k] = theirs[k]; });
      const view = Object.assign(defaultState(), kept, { player: String(m.name || '').slice(0, 80) });
      try {
        repairState(view);
        migrateDetails(view);
        Engine.setCustomItems(view.customItems);
        Engine.setJuryRig(view);
        const parts = Sheet.partyCard(view, Engine.derive(view));
        const tab = parts.tabs.find(t => t.id === _pc.tab) || parts.tabs[0];
        _pc.tab = tab.id;
        const face = Sheet.safeFace ? Sheet.safeFace(m.portrait) : '';
        el.innerHTML = shell(
          `<div class="pc-head"><span class="tb-face pc-face">${face ? `<img src="${face}" alt="">` : `<i aria-hidden="true">${esc(name.charAt(0).toUpperCase() || '?')}</i>`}</span>
            <div class="pc-who" data-pc-still>${safeHtml(parts.head)}</div></div>
          <div class="pc-top" data-pc-still>${safeHtml(parts.top)}</div>`,
          `<div class="equip-tabs pc-tabs" role="tablist" aria-label="Character card">${parts.tabs.map(t =>
            `<button type="button" role="tab" class="equip-tab${t.id === tab.id ? ' active' : ''}" aria-selected="${t.id === tab.id}" data-pc-tab="${t.id}">${t.label}</button>`).join('')}</div>
          <div class="pc-body" role="tabpanel" data-pc-still>${safeHtml(tab.html)}</div>`);
        el.querySelectorAll('[data-pc-still]').forEach(n => { n.inert = true; });
      } catch (e) {
        console.error(e);
        el.innerHTML = plain('This card could not be shown.');
      } finally {
        Engine.setCustomItems(state.customItems);
        Engine.setJuryRig(state);
      }
    }
    const now = el.querySelector('.pc-inner');
    if (now) now.scrollTop = top;
    if (hadFocus) { const f = el.querySelector(hadFocus === 'close' ? '[data-pc-close]' : `[data-pc-tab="${hadFocus}"]`) || el.querySelector('[data-pc-close]'); if (f) f.focus(); }
  }
  // An award from the GM arrives for a character on this device: add it to
  // that character's XP and credits, with a line in each ledger, and say so.
  function tableHasChar(id) { return !!id && (id === state.id || !!readSaved(id)); }
  // One awarded item, into a character's gear (st: the one being played, or
  // a saved one): free, on the play layer, with a ledger line. A story item
  // becomes a piece of gear of its own; a Market item this version of the
  // app does not know arrives as a story item by the same name.
  // Someone the GM sent for the Contacts list. A contact of the same name
  // gains the note rather than a twin.
  function bookAwardContact(st, it) {
    if (!Array.isArray(st.contacts)) st.contacts = [];
    const same = st.contacts.find(c => (c.name || '').trim().toLowerCase() === it.name.toLowerCase());
    if (!same) { st.contacts.push({ id: genId(), name: it.name, note: it.text || '' }); return; }
    if (it.text && !(same.note || '').includes(it.text)) same.note = same.note ? same.note + '\n' + it.text : it.text;
  }
  function bookAwardItem(st, it, label, note) {
    if (it.cat === 'contact') { bookAwardContact(st, it); return false; }
    let cat = it.cat, key = it.key, name = it.name;
    const known = cat !== 'story' && Engine.getItem(cat, key);
    if (!known) {
      key = 'STORY-' + genId();
      if (!st.customItems || typeof st.customItems !== 'object') st.customItems = {};
      st.customItems[key] = { key, cat: 'gear', name, description: it.text || (cat === 'story' ? 'Given by the GM.' : 'Given by the GM. This version of the app does not know this item.'),
        short: '', encumbrance: 0, price: 0, rarity: 0, restricted: false, type: 'Story item', core: false, sources: [], story: true };
      cat = 'gear';
    } else name = known.name;
    if (!st.playEquipment || typeof st.playEquipment !== 'object') st.playEquipment = { weapon: {}, armor: {}, gear: {} };
    const bag = st.playEquipment[cat] || (st.playEquipment[cat] = {});
    const line = bag[key] || (bag[key] = { qty: 0 });
    line.qty = (line.qty || 0) + it.qty;
    // A companion walks beside you; it is never luggage on your back.
    if (known && Engine.isCompanionItem(cat, known)) line.carry = false;
    if (!Array.isArray(st.ledger)) st.ledger = [];
    const entry = { ts: Date.now(), kind: 'gift', label: `${label}: ${name}${it.qty > 1 ? ' ×' + it.qty : ''}`.slice(0, 120), amount: 0 };
    if (note) entry.note = note;
    st.ledger.push(entry);
    while (st.ledger.length > 500) st.ledger.shift();
    return !!(known && Engine.isCompanionItem(cat, known));
  }
  // A Morality change as words: "Morality +5", "Morality -10".
  const moWords = n => `Morality ${n > 0 ? '+' : '\u2212'}${Math.abs(n)}`;
  // The GM's change to a character's Morality (st: the one being played, or
  // a saved one). Gives {change, score}, or null for a character who does
  // not track Morality.
  function awardMorality(st, mo) {
    if (!mo || !st || !Engine.usesMorality(st) || !st.morality) return null;
    const before = Engine.moralityScore(st);
    st.morality.score = Math.max(0, Math.min(100, before + mo));
    return { change: st.morality.score - before, score: st.morality.score };
  }
  function tableReceive(a) {
    const xp = Math.max(0, Math.round(+a.xp) || 0), cr = Math.max(0, Math.round(+a.credits) || 0);
    const mo = Math.max(-100, Math.min(100, Math.round(+a.morality) || 0));
    const items = Cloud.tidyAwardItems ? Cloud.tidyAwardItems(a.items) : [];
    if (!xp && !cr && !mo && !items.length) return;
    let moved = null;
    const label = 'Award from ' + (String(a.from || 'the GM').slice(0, 40));
    const note = String(a.note || '').slice(0, 80);
    let who;
    if (a.charId === state.id) {
      who = (state.name || '').trim() || 'your character';
      if (xp) { state.xpAdjustment = (state.xpAdjustment || 0) + xp; postLedger('xp', label, xp, note); }
      if (cr) { state.creditsAdjustment = (state.creditsAdjustment || 0) + cr; postLedger('deposit', label, cr, note); }
      moved = awardMorality(state, mo);
      if (moved) {
        noteLedger(`${label}: ${moWords(moved.change)}, now ${moved.score}`, note);
        if (!xp && !cr) Sound.play(moved.change < 0 ? 'despair' : 'force');
        // A change that carries the character to either side opens that side's blade.
        const earned = Sabers.unlock(state, moved.score);
        if (earned) setTimeout(() => announceBlade(earned), 900);
      }
      let pets = false;
      items.forEach(it => { if (bookAwardItem(state, it, label, note)) pets = true; });
      if (items.length) {
        Engine.setCustomItems(state.customItems);
        if (pets) syncCompanions();
        if (!xp && !cr) Sound.play('credits');
      }
      saveState();
      render();
    } else {
      // A saved character, not the one being played: book it there, and let
      // cloud saves carry the change to the account.
      const s = readSaved(a.charId);
      if (!s) return;
      who = (s.name || '').trim() || 'a saved character';
      const at = Date.now();
      if (!Array.isArray(s.ledger)) s.ledger = [];
      const line = (kind, amount) => { const e = { ts: at, kind, label, amount }; if (note) e.note = note; s.ledger.push(e); };
      if (xp) { s.xpAdjustment = (s.xpAdjustment || 0) + xp; line('xp', xp); }
      if (cr) { s.creditsAdjustment = (s.creditsAdjustment || 0) + cr; line('deposit', cr); }
      moved = awardMorality(s, mo);
      if (moved) { const e = { ts: at, kind: 'free', label: `${label}: ${moWords(moved.change)}, now ${moved.score}`.slice(0, 80), amount: 0 }; if (note) e.note = note; s.ledger.push(e); }
      items.forEach(it => bookAwardItem(s, it, label, note));
      while (s.ledger.length > 500) s.ledger.shift();
      s.rev = at;
      try { localStorage.setItem('sw_saved_v1_' + a.charId, JSON.stringify(s)); } catch (e) { return; }
      Sound.play(xp ? 'heal' : 'credits');
      Cloud.syncNow();
    }
    const moSay = moved ? `a Morality change of ${moved.change > 0 ? '+' : '\u2212'}${Math.abs(moved.change)}, to ${moved.score}` : '';
    if (!xp && !cr && !items.length) {
      // Nothing but Morality came.
      askNotice(moved ? `${String(a.from || 'The GM')} gave ${who} ${moSay}.${note ? `\n\n"${note}"` : ''}`
        : `${String(a.from || 'The GM')} sent ${who} a Morality change, but ${who} does not track Morality, so nothing changed.`);
      return;
    }
    const gear = items.filter(it => it.cat !== 'contact'), people = items.filter(it => it.cat === 'contact');
    const yours = a.charId === state.id ? 'your' : 'their';
    const peopleWhere = people.length ? `You'll find ${people.length === 1 ? 'them' : 'them all'} under Contacts on ${yours} Profile tab.` : '';
    if (!xp && !cr && !gear.length && !moved) {
      askNotice(`${String(a.from || 'The GM')} gave ${who} ${people.length === 1 ? 'a new contact' : 'new contacts'}: ${people.map(p => p.name).join(', ')}.${note ? `\n\n"${note}"` : ''}\n\n${peopleWhere}`);
      return;
    }
    const what = [xp && `${xp} XP`, cr && crWords(cr), moSay, gear.length && awItemWords(gear), people.length && awItemWords(people)].filter(Boolean).join(' and ');
    const where = [xp || cr ? `It is in the ledger${xp && cr ? 's' : ''}.` : '', gear.length ? `${gear.length === 1 && gear[0].qty === 1 ? 'The item is' : 'The items are'} in ${yours} gear.` : '', peopleWhere].filter(Boolean).join(' ');
    askNotice(`${String(a.from || 'The GM')} awarded ${who} ${what}.${note ? `\n\n"${note}"` : ''}\n\n${where}`);
  }

  // Markup built from another person's character: take out anything that
  // could run or load from elsewhere before it goes on the page.
  function safeHtml(html) {
    const t = document.createElement('template');
    t.innerHTML = html;
    t.content.querySelectorAll('script, iframe, object, embed, link, meta, base, form, style').forEach(n => n.remove());
    t.content.querySelectorAll('*').forEach(el => {
      for (const a of [...el.attributes]) {
        const n = a.name.toLowerCase();
        if (n.startsWith('on')) el.removeAttribute(a.name);
        else if (/^(src|href|xlink:href|action|formaction|srcdoc)$/.test(n) && !/^(data:image\/(png|jpeg|webp);base64,|#)/i.test(a.value.trim())) el.removeAttribute(a.name);
      }
    });
    return t.innerHTML;
  }
  // The GM's tools for what the table shares: the Destiny Pool, the
  // initiative order and the session check. Each folds away (remembered for
  // this visit) so the panel stays short.
  function tableToolsHtml(v, only) {
    const fold = (key, title, sub, body) => `
      <details class="tb-tool" data-tool="${key}"${_tb.tools.has(key) ? ' open' : ''}>
        <summary><span class="fold-lbl">${title}</span><span class="tb-tool-sub">${sub}</span></summary>
        <div class="tb-tool-body">${body}</div>
      </details>`;
    // Destiny
    const p = v.shared.state.destiny || { light: 0, dark: 0 };
    const L = Math.max(0, +p.light || 0), D = Math.max(0, +p.dark || 0);
    const players = Math.max(1, v.members.length);
    const tokens = [...Array(L).fill('light'), ...Array(D).fill('dark')].map(side => side === 'dark'
      ? '<button class="destiny-token dark" data-destiny="tflip" aria-label="Dark side point. Tap to spend it."><span></span></button>'
      : '<button class="destiny-token light locked" disabled aria-label="Light side point"><span></span></button>').join('');
    const destiny = `
        <div class="destiny-tokens">${tokens || '<span class="destiny-empty">Not rolled yet.</span>'}</div>
        ${L + D ? '<div class="destiny-hint">Tap a dark point to spend it; it turns light for everyone. Players spend the light ones from their HUD.</div>' : ''}
        <div class="tb-acts">
          <button class="btn btn-primary btn-sm" data-destiny="roll" data-players="${players}">Roll for ${players} ${players === 1 ? 'player' : 'players'}</button>
          <button class="btn btn-secondary btn-sm" data-destiny="add" data-side="L">+ Light</button>
          <button class="btn btn-secondary btn-sm" data-destiny="add" data-side="D">+ Dark</button>
          ${L + D ? '<button class="btn btn-secondary btn-sm" data-destiny="clear">Clear</button>' : ''}
        </div>`;
    // Initiative
    const it = Sheet.tableInit(v);
    const sorted = Sheet.initSorted(it.slots), cur = Math.max(0, Math.min(sorted.length - 1, it.cur));
    const rows = sorted.map((s, i) => `
          <li class="init-slot ${s.side}${i === cur ? ' now' : ''}">
            <span class="init-n">${i === cur ? '&#9654;' : i + 1}</span>
            <span class="init-side">${s.side === 'pc' ? 'Player' : 'Enemy'}</span>
            <span class="init-label">${esc(s.label || (s.side === 'pc' ? 'Player slot' : 'Enemy slot'))}</span>
            <span class="init-score">${s.s}<small>S</small> ${s.a}<small>A</small></span>
            <button type="button" class="contact-del init-del" data-init="del" data-id="${esc(s.id)}" aria-label="Remove this slot">&times;</button>
          </li>`).join('');
    const init = `
        ${sorted.length ? `
        <div class="init-round"><b>Round ${it.round}</b>
          <span class="init-acts">
            <button type="button" class="btn btn-secondary btn-sm" data-init="prev" aria-label="Back one slot">&#9664;</button>
            <button type="button" class="btn btn-primary btn-sm" data-init="next">Next slot &#9654;</button>
          </span></div>
        <ol class="init-list">${rows}</ol>` : '<div class="init-empty">No slots yet. Players roll theirs from their HUD; add the enemies here.</div>'}
        <div class="init-add">
          <select class="contact-input" data-init-in="side" aria-label="Whose slot"><option value="npc">Enemy</option><option value="pc">Player</option></select>
          <input class="contact-input init-in-label" data-init-in="label" maxlength="30" placeholder="Name (optional)" aria-label="Name">
          <label class="init-num"><input class="contact-input" type="number" data-init-in="s" min="-9" max="20" value="0" inputmode="numeric" aria-label="Successes"><span>S</span></label>
          <label class="init-num"><input class="contact-input" type="number" data-init-in="a" min="-9" max="20" value="0" inputmode="numeric" aria-label="Advantage"><span>A</span></label>
          <button type="button" class="btn btn-secondary btn-sm" data-init="add">Add slot</button>
        </div>
        ${sorted.length ? '<div class="init-end"><button type="button" class="btn btn-secondary btn-sm" data-init="end">End the fight</button></div>' : ''}`;
    // Session check: the chart of whichever the table uses most.
    const count = k => v.members.filter(m => m.mech === k).length;
    const mech = count('duty') > count('obligation') ? 'duty' : 'obligation';
    const word = mech === 'duty' ? 'Duty' : 'Obligation';
    const chart = Sheet.tableChart(v, mech);
    const roll = (v.shared.state.session && +v.shared.state.session.roll) || 0;
    const hit = roll && roll <= chart.total ? chart.rows.find(r => r.val && roll >= r.from && roll <= r.to) : null;
    const session = `
        <table class="sess-chart">
          <thead><tr><th>Character</th><th>${word}</th><th class="n">Size</th><th class="n">Range</th></tr></thead>
          <tbody>${chart.rows.map(r => `<tr class="${hit && hit.uid === r.uid ? 'hit' : ''}"><td>${esc(r.charName)}</td><td>${esc(r.type || '-')}</td><td class="n">${r.val}</td><td class="n">${r.val ? `${r.from}-${r.to}` : '-'}</td></tr>`).join('') || '<tr><td colspan="4">Nobody has joined yet.</td></tr>'}</tbody>
          <tfoot><tr><td colspan="2">Group total</td><td class="n">${chart.total}</td><td></td></tr></tfoot>
        </table>
        <div class="sess-ctl">
          <button class="btn btn-primary btn-sm" data-sess="troll">Roll d100</button>
          <span class="crit-manual"><input type="number" class="contact-input crit-input" data-sess-in="gm" min="1" max="100" inputmode="numeric" placeholder="Your roll" aria-label="Your roll">
            <button class="btn btn-secondary btn-sm" data-sess="tenter">Use</button></span>
          ${roll ? '<button class="btn btn-secondary btn-sm" data-sess="tend">End session</button>' : ''}
        </div>
        ${roll ? `<div class="sess-result${hit ? (mech === 'duty' ? ' good' : ' hit') : ''}"><span class="sess-roll">${roll}</span>
          <div><b>${hit ? `${esc(hit.charName)}'s ${word} is triggered${roll === 100 || roll % 11 === 0 ? ', on doubles' : ''}` : `${word} not triggered`}</b>
          <p>${hit ? 'Each player\'s app applies the change to their thresholds.' : 'No effect this session.'}</p></div></div>` : ''}`;
    const dSub = L + D ? `${L} light &middot; ${D} dark` : 'not rolled';
    const iSub = sorted.length ? `round ${it.round}, slot ${cur + 1} of ${sorted.length}` : 'no fight on';
    const sSub = roll ? `rolled ${roll}` : 'not rolled';
    const parts = { destiny: fold('destiny', 'Destiny Pool', dSub, destiny), init: fold('init', 'Initiative', iSub, init), session: fold('session', word + ' check', sSub, session) };
    return (only || ['destiny', 'init', 'session']).map(k => parts[k]).join('');
  }

  // The GM's award form. With one player (the sheet view) it sends to them;
  // otherwise a button per player says who gets it, all of them to start.
  function tableAwardHtml(v, only) {
    if (!v.members.length) return '';
    const dis = _tb.busy ? ' disabled' : '';
    const to = only ? '' : `
        <div class="tb-aw-to" role="group" aria-label="Who gets it">${v.members.map(m => {
          const on = !_tb.skip.has(m.uid);
          return `<button type="button" class="tb-aw-chip${on ? ' on' : ''}" data-award-to="${esc(m.uid)}" aria-pressed="${on}">${esc(String(m.charName || 'Unnamed').slice(0, 40))}</button>`;
        }).join('')}</div>`;
    return `
      <div class="tb-award">
        <div class="settings-section-label">${only ? `Award ${esc(String(only.charName || 'this player').slice(0, 40))}` : 'Award XP, credits and items'}</div>
        <div class="tb-aw-row">
          <label class="tb-aw-num"><span>XP</span><input class="contact-input" type="number" data-table-in="aw-xp" min="0" max="1000" step="1" inputmode="numeric" placeholder="0"></label>
          <label class="tb-aw-num"><span>Credits</span><input class="contact-input" type="number" data-table-in="aw-cr" min="0" max="1000000" step="1" inputmode="numeric" placeholder="0"></label>
          <label class="tb-aw-num" title="A change to the Morality score, such as 5 or -10, for a character who tracks Morality"><span>Morality +/&minus;</span><input class="contact-input" type="number" data-table-in="aw-mo" min="-100" max="100" step="1" placeholder="0"></label>
          <input class="contact-input tb-aw-note" data-table-in="aw-note" maxlength="120" placeholder="What for, such as Session 12" aria-label="What the award is for">
        </div>
        ${awardItemsHtml()}${to}
        <div class="tb-acts tb-aw-go">
          <button class="btn btn-primary btn-sm" data-table-act="award"${only ? ` data-only="${esc(only.uid)}"` : ''}${dis}>${only ? 'Send award' : 'Send to the players chosen'}</button>
          ${_tb.flash ? `<span class="tb-flash" role="status">${esc(_tb.flash)}</span>` : ''}
        </div>
      </div>`;
  }
  // The items going in the next award: from the Market, or typed in.
  const AW_CATS = [['weapon', 'Weapon'], ['armor', 'Armour'], ['gear', 'Gear']];
  function awMarketResults(q) {
    q = String(q || '').trim().toLowerCase();
    if (q.length < 2) return '<div class="tb-aw-hint">Type two letters or more to search the Market.</div>';
    const hits = [];
    for (const [cat, label] of AW_CATS) {
      for (const it of (SW[cat === 'armor' ? 'armor' : cat === 'weapon' ? 'weapons' : 'gear'] || [])) {
        if (it && it.name && it.name.toLowerCase().includes(q)) hits.push({ cat, label, it });
      }
    }
    hits.sort((a, b) => (a.it.name.toLowerCase().indexOf(q) - b.it.name.toLowerCase().indexOf(q)) || a.it.name.localeCompare(b.it.name));
    const shown = hits.slice(0, 12);
    return shown.map(h => `
      <div class="tb-aw-hit">
        <span><b>${esc(h.it.name)}</b> <small>${esc(h.label)}${h.it.type ? ' &middot; ' + esc(h.it.type) : ''}${typeof h.it.price === 'number' ? ' &middot; ' + fmtCr(h.it.price) + ' cr' : ''}</small></span>
        <button type="button" class="btn btn-secondary btn-sm" data-table-act="aw-item-add" data-cat="${h.cat}" data-key="${esc(h.it.key)}">Add</button>
      </div>`).join('') + (hits.length > shown.length ? `<div class="tb-aw-hint">${hits.length - shown.length} more: keep typing to narrow it down.</div>` : '')
      || '<div class="tb-aw-hint">Nothing in the Market by that name. Add it as a story item instead.</div>';
  }
  function awardItemsHtml() {
    const list = _tb.awItems;
    const room = (typeof Cloud !== 'undefined' && Cloud.AWARD_ITEMS) || 10;
    return `
        <details class="tb-aw-items"${list.length || _tb.awQ ? ' open' : ''}>
          <summary><span class="fold-lbl">Items</span>${list.length ? `<span class="sell-count">${list.length}</span>` : ''}<span class="tb-aw-sub">from the Market, or a story item you describe</span></summary>
          ${list.length ? `<div class="tb-aw-list">${list.map((it, i) => `
            <div class="tb-aw-line">
              <span><b>${esc(it.name)}</b> <small>${it.cat === 'story' ? 'Story item' : (AW_CATS.find(c => c[0] === it.cat) || [])[1] || ''}</small>${it.text ? `<i>${esc(it.text)}</i>` : ''}</span>
              <span class="tb-aw-qty">
                <button type="button" class="btn btn-secondary btn-sm" data-table-act="aw-item-qty" data-i="${i}" data-d="-1" aria-label="One fewer"${it.qty <= 1 ? ' disabled' : ''}>&minus;</button>
                <b>&times;${it.qty}</b>
                <button type="button" class="btn btn-secondary btn-sm" data-table-act="aw-item-qty" data-i="${i}" data-d="1" aria-label="One more"${it.qty >= 99 ? ' disabled' : ''}>+</button>
                <button type="button" class="btn btn-secondary btn-sm" data-table-act="aw-item-del" data-i="${i}" aria-label="Take ${esc(it.name)} out">&times;</button>
              </span>
            </div>`).join('')}</div>` : ''}
          ${list.length >= room ? `<div class="tb-aw-hint">${room} items is the most one award holds.</div>` : `
          <input class="contact-input tb-aw-q" data-table-in="aw-q" value="${esc(_tb.awQ)}" placeholder="Search the Market: blaster, medpac, armour..." aria-label="Search the Market" autocomplete="off" spellcheck="false">
          <div class="tb-aw-hits" data-aw-hits>${_tb.awQ ? awMarketResults(_tb.awQ) : ''}</div>
          <div class="tb-aw-story">
            <input class="contact-input" data-table-in="aw-story-name" maxlength="80" placeholder="Or a story item: a data chip, a key card..." aria-label="Story item name" autocomplete="off">
            <input class="contact-input" data-table-in="aw-story-text" maxlength="300" placeholder="What it is (optional)" aria-label="What the story item is" autocomplete="off">
            <button type="button" class="btn btn-secondary btn-sm" data-table-act="aw-story-add">Add</button>
          </div>`}
        </details>`;
  }
  const awItemWords = list => (list || []).map(it => it.cat === 'contact' ? `${it.name} (contact)` : `${it.name}${it.qty > 1 ? ' ×' + it.qty : ''}`).join(', ');
  // Awards a player has not collected yet (they are away, or their device
  // is not holding that character).
  function tableWaitingHtml(v, only) {
    const list = (v.awards || []).filter(a => !only || a.to === only);
    if (!list.length) return '';
    return `
      <div class="tb-waiting">
        <div class="settings-section-label">Waiting to be collected</div>
        ${list.map(a => `
          <div class="tb-wait-row">
            <span><b>${esc(String(a.charName || 'A player').slice(0, 40))}</b>: ${esc([a.xp && `${a.xp} XP`, a.credits && crWords(a.credits), +a.morality && moWords(+a.morality), awItemWords(Cloud.tidyAwardItems(a.items))].filter(Boolean).join(', '))}${a.note ? ` <i>${esc(String(a.note).slice(0, 120))}</i>` : ''}</span>
            <button class="btn btn-secondary btn-sm" data-table-act="award-cancel" data-id="${esc(a.id)}">Take back</button>
          </div>`).join('')}
        <p class="cloud-note">These reach the player the next time their app is open with that character.</p>
      </div>`;
  }
  // where: 'modal' (the pop-up), 'page' (Game Master mode's Campaign tab),
  // 'payouts' (its Rewards tab) or 'play' (Play mode's Crew tab, which shows
  // what the pop-up shows a player). In Game Master mode the GM runs a
  // campaign from the pages; the pop-up keeps only its link and players.
  // Otherwise the pop-up picks the character's campaign and lists the
  // person's campaigns.
  // Joining by pasting the link, for when opening it does not land in the
  // app (a link copied out of a chat, or the app installed on the phone).
  function joinRowHtml(dis) {
    return `
        <div class="settings-section-label">Join a campaign</div>
        <div class="tb-row tb-join">
          <input class="contact-input" data-table-in="join" maxlength="400" placeholder="Paste your GM's invite link" aria-label="Invite link" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="url">
          <button class="btn btn-primary btn-sm" data-table-act="join-link"${dis || ''}>Join</button>
        </div>`;
  }
  function tablePanelHtml(where) {
    const s = Cloud.status(), v = Cloud.table.view();
    const page = where !== 'modal', play = where === 'play';
    const shut = page ? '' : '<button class="theme-close-btn" data-table-act="shut" aria-label="Close">&#x2715;</button>';
    const head = title => play ? groupResourceCrewHtml() : page ? `<div class="tb-page-title">${title}</div>` : `<div class="theme-modal-header"><h3>${title}</h3>${shut}</div>`;
    const err = _tb.err ? `<div class="tb-err" role="alert">${esc(_tb.err)}</div>` : '';
    const dis = _tb.busy ? ' disabled' : '';
    if (!s.user) {
      return `${head('Campaigns')}
        ${pendingInvite() ? '<p class="cloud-note tb-invited">You have an invitation to a campaign. Sign in to join it: it is kept on this device until you do.</p>' : ''}
        <p class="cloud-note">A campaign links a GM and their players for as long as the game runs: the GM sees everyone's sheet as they play, and you see how the rest of the party is holding up.</p>
        <p class="cloud-note">Campaigns need an account, so that the right people see the right sheets. Sign in under Cloud saves, then come back here.</p>
        <div class="tb-acts"><button class="btn btn-primary btn-sm" data-table-act="settings">Open Settings to sign in</button></div>
        ${err}${pendingInvite() ? '' : joinRowHtml('') + '<p class="cloud-note">The invitation is kept on this device until you sign in.</p>'}`;
    }
    if (where === 'payouts') return payoutsHtml(v, err);
    if (!play && (page || getPlayMode() === 'gm')) return gmPanelHtml(page, v, head, shut, err, dis);
    const mine = Cloud.table.campaigns(), playing = mine.filter(c => c.role === 'player');
    const char = (state.name || '').trim() || 'This character';
    const cur = state.campaign || '';
    const t = v.table && v.table.role === 'player' ? v.table : null;
    const pick = `
        <div class="settings-section-label">${esc(char)}'s campaign</div>
        <select class="contact-input tb-camp-select" data-camp-pick aria-label="Campaign for ${esc(char)}"${dis}>
          <option value="">None</option>
          ${playing.map(c => `<option value="${esc(c.id)}"${c.id === cur ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}
          ${cur && !playing.some(c => c.id === cur) ? `<option value="${esc(cur)}" selected>${t ? esc(t.name) : 'Checking&hellip;'}</option>` : ''}
        </select>
        <p class="cloud-note">A character plays in one campaign at a time, and you bring one character to each.${playing.length ? '' : ' Join a campaign with the invite link your GM sends you.'}</p>`;
    const party = t ? `
        <p class="cloud-note">GM: <b>${esc(t.gmName)}</b>. The GM sees ${esc(char)}'s whole sheet; the party sees what is below.</p>
        <div class="tb-list">${v.members.map(m => Sheet.memberCard(m, { me: m.uid === v.me, card: true })).join('') || '<div class="party-empty">Connecting&hellip;</div>'}</div>
        <label class="eq-check pc-share"><input type="checkbox" data-pc-share${state.cardPrivate ? '' : ' checked'}> Share ${esc(char)}'s character card with the party</label>
        <p class="cloud-note">Press anyone above for their card: characteristics, skills, talents, Force powers and what they carry. Credits, XP, notes and your background are never on it. Unticked, the party sees only the line above.</p>
        <p class="cloud-note">XP and credits the GM awards land in the character's ledgers by themselves.</p>
        ${rulesInForceHtml(v.shared.state.rules)}` : '';
    const list = mine.length ? `
        <div class="settings-section-label">Your campaigns</div>
        <div class="tb-camps">${mine.map(c => `
          <div class="tb-camp"><span><b>${esc(c.name)}</b><small>${c.role === 'gm' ? 'You are the GM' : 'Player'}</small></span>
            ${c.role === 'gm' ? `<button class="btn btn-secondary btn-sm" data-table-act="gm-open" data-id="${esc(c.id)}">Run it</button>`
              : `<button class="btn btn-secondary btn-sm" data-table-act="leave" data-id="${esc(c.id)}" data-name="${esc(c.name)}"${dis}>Leave</button>`}
          </div>`).join('')}</div>` : '';
    return `${head('Campaigns')}${err}${pick}${party}${list}${joinRowHtml(dis)}
        <div class="settings-section-label">Run a campaign</div>
        <div class="tb-acts"><button class="btn btn-secondary btn-sm" data-table-act="gm-mode">Start or run one in Game Master mode</button></div>`;
  }
  // Logistics: what the GM hands out. XP and credits, to everyone chosen.
  function payoutsHtml(v, err) {
    const t = v.table && v.table.role === 'gm' ? v.table : null;
    if (!t) return `${err}<div class="gm-note">Open a campaign on the Campaign tab to send your players XP and credits.</div>`;
    const ready = v.members.some(m => m.charId);
    return `${err}
      ${ready ? tableAwardHtml(v) : `<div class="settings-section-label">Award XP and credits</div>
        <div class="party-empty">${v.members.length ? 'Nobody has brought a character into the campaign yet.' : 'Nobody has joined yet. The invite link is on the Campaign tab.'}</div>`}
      ${tableWaitingHtml(v)}
      <p class="cloud-note">Morality +/&minus; moves the score of a character who tracks Morality, for a correction or a ruling: 5 raises it by five, -10 lowers it by ten. The end-of-session roll stays the player's.</p>
      <p class="cloud-note">An award lands in the character's own XP and credits ledgers, with your note beside it; items go straight into their gear, free, with a line in the ledger. To send to one player only, tap the others off, or open that player from the Campaign tab.</p>`;
  }
  // For the players: the optional rules their GM has switched on, and the
  // parts of the app switched off.
  function rulesInForceHtml(raw) {
    if (typeof CampRules === 'undefined') return '';
    const on = CampRules.rulesOn(raw), off = CampRules.featuresOff(raw);
    if (!on.length && !off.length) return '';
    return `
        <div class="settings-section-label">Optional rules in force</div>
        ${on.length ? `<div class="camp-rules-in">${on.map(x => `
          <div class="camp-rule-in"><b>${esc(x.name)}</b><span>${esc(x.about)}</span><small>${esc(x.source)}</small></div>`).join('')}</div>`
          : '<p class="cloud-note">None: the books\' standard rules.</p>'}
        ${off.length ? `<p class="cloud-note">Switched off in this campaign: ${off.map(x => esc(x.name)).join(', ')}.</p>` : ''}`;
  }
  function gmPanelHtml(page, v, head, shut, err, dis) {
    const mine = Cloud.table.campaigns().filter(c => c.role === 'gm');
    const t = v.table && v.table.role === 'gm' ? v.table : null;
    const startForm = `
        <div class="tb-row">
          <input class="contact-input" data-table-in="name" maxlength="60" placeholder="A name for your campaign" aria-label="Campaign name" autocomplete="off">
          <button class="btn btn-${t ? 'secondary' : 'primary'} btn-sm" data-table-act="create"${dis}>Start as GM</button>
        </div>`;
    const picker = mine.length > 1 || (mine.length && !t) ? `
        <div class="tb-row tb-camp-pick">
          <select class="contact-input tb-camp-select" data-gm-camp aria-label="Campaign to run"${dis}>
            ${t ? '' : '<option value="">Choose a campaign</option>'}
            ${mine.map(c => `<option value="${esc(c.id)}"${t && t.id === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}
          </select>
        </div>` : '';
    if (!t) {
      if (!page) {
        return `${head('Campaigns')}${err}
        <p class="cloud-note">You run your campaigns from Game Master mode. Pick one, or start one, on its Campaign tab.</p>
        <div class="tb-acts"><button class="btn btn-primary btn-sm" data-table-act="gm-campaign">Open the Campaign tab</button></div>
        ${joinRowHtml(dis)}
        <p class="cloud-note">To play in someone else's campaign, paste the invite link they send you.</p>`;
      }
      return `${err}${picker}
        <div class="settings-section-label">Start a campaign</div>${startForm}
        <p class="cloud-note">A campaign lasts until you end it. You get an invite link to send your players; they join from their own device, and you see each sheet as they play. Your adversaries, encounters and notes work without one.</p>
        ${joinRowHtml(dis)}
        <p class="cloud-note">To play in someone else's campaign, open the invite link they send you, or paste it here.</p>`;
    }
    const link = v.invite ? Cloud.table.link(v.invite) : '';
    const linkBox = `
        <div class="tb-codebox">
          ${page ? '' : '<span class="tb-code-lbl">Invite link</span>'}
          <span class="tb-link">${link ? esc(link) : 'Making the link&hellip;'}</span>
          <span class="tb-link-acts">
            <button class="btn btn-secondary btn-sm" data-table-act="copy" data-link="${esc(link)}"${link ? '' : ' disabled'}>Copy link</button>
            ${page ? `<button class="btn btn-secondary btn-sm" data-table-act="reset-link"${dis}>Reset link</button>` : ''}
          </span>
        </div>
        <p class="cloud-note">Anyone signed in who has this link can join, with no approval step, so share it only with your players.${page ? ' Reset it to stop the old link working; everyone already in stays.' : ''}</p>`;
    if (!page) {
      return `${head(esc(t.name))}${err}${linkBox}
        <div class="tb-list">${v.members.map(m => Sheet.memberCard(m)).join('') || '<div class="party-empty">Nobody has joined yet.</div>'}</div>
        <div class="tb-acts"><button class="btn btn-primary btn-sm" data-table-act="gm-campaign">Open the Campaign tab</button></div>`;
    }
    // The GM, reading one player's sheet.
    if (_tb.sheet) {
      const m = v.members.find(x => x.uid === _tb.sheet.uid);
      const who = m ? (m.charName || m.name || 'Player') : 'Player';
      return `<div class="theme-modal-header tb-sheet-head">
          <button class="btn btn-secondary btn-sm" data-table-act="back">&#8592; ${_tb.sheet.from === 'gm-table' ? 'Table' : 'Campaign'}</button>
          <h3>${esc(who)}</h3>
        </div>${err}
        ${m ? `<div class="tb-list">${Sheet.memberCard(m)}</div>${m.charId ? tableAwardHtml(v, m) : ''}${tableWaitingHtml(v, m.uid)}` : '<p class="cloud-note">This player has left the campaign.</p>'}
        <div class="tb-sheet-extra" id="tb-sheet-extra"></div>
        <div class="tb-sheet" id="tb-sheet"></div>
        ${m ? `<div class="tb-acts">
          <button class="btn btn-secondary btn-sm" data-table-act="remove" data-name="${esc(m.name || who)}"${dis}>Remove from the campaign</button>
          <button class="btn btn-secondary btn-sm" data-table-act="block" data-name="${esc(m.name || who)}"${dis}>Block</button></div>` : ''}`;
    }
    return `${picker}${err}
      <div class="settings-section-label">Campaign name</div>
      <div class="tb-row tb-rename">
        <input class="contact-input" data-table-in="rename" value="${esc(t.name)}" maxlength="60" aria-label="Campaign name" autocomplete="off" spellcheck="false">
        <button class="btn btn-secondary btn-sm" data-table-act="rename"${dis}>Rename</button>
        ${_tb.flash ? `<span class="tb-flash" role="status">${esc(_tb.flash)}</span>` : ''}
      </div>
      <div class="settings-section-label">Invite link</div>
      ${linkBox}
      <div class="settings-section-label">Roster<span class="sell-count">${v.members.length}</span></div>
      <div class="tb-list">${v.members.map(m => Sheet.memberCard(m, { gm: true })).join('') || '<div class="party-empty">Nobody has joined yet. Send your players the link.</div>'}</div>
      ${v.members.length ? '<p class="cloud-note">Tap a player to read their sheet as they play, send them an award, or remove them.</p>' : ''}
      <div class="settings-section-label">Blocked<span class="sell-count">${v.blocks.length}</span></div>
      ${v.blocks.length ? `<div class="tb-camps">${v.blocks.map(b => `
        <div class="tb-camp"><span><b>${esc(b.name || 'Player')}</b><small>Can't join, even with the link</small></span>
          <button class="btn btn-secondary btn-sm" data-table-act="unblock" data-uid="${esc(b.uid)}"${dis}>Unblock</button></div>`).join('')}</div>`
        : '<div class="party-empty">Nobody is blocked. Blocking a player, from their sheet, removes them and keeps them out even with the link.</div>'}
      <details class="tb-more"><summary>Start another campaign</summary>${startForm}</details>
      <div class="tb-acts"><button class="btn btn-secondary btn-sm" data-table-act="close" data-name="${esc(t.name)}"${dis}>End campaign</button></div>`;
  }
  function drawTable() {
    const modal = $('#table-modal');
    if (modal && !modal.classList.contains('hidden')) drawTableInto(modal, 'modal');
    const page = $('#gm-table-host');
    if (page) drawTableInto(page, page.dataset.where || 'page');
    drawCrew();
  }
  function drawTableInto(modal, where) {
    const inner = modal.querySelector('.tb-inner');
    const top = inner ? inner.scrollTop : 0;
    // Keep what is being typed across a redraw.
    const FIELDS = ['table-in', 'init-in', 'sess-in'];
    const keyOf = el => FIELDS.map(f => el.getAttribute('data-' + f) && f + '=' + el.getAttribute('data-' + f)).find(Boolean);
    const typed = {};
    // (A box that starts filled in, the campaign's name, counts only once it is changed.)
    modal.querySelectorAll(FIELDS.map(f => `[data-${f}]`).join(',')).forEach(i => { typed[keyOf(i)] = i.defaultValue && i.value === i.defaultValue ? null : i.value; });
    const focus = document.activeElement && modal.contains(document.activeElement) ? keyOf(document.activeElement) : '';
    modal.innerHTML = `<div class="${where !== 'modal' ? 'tb-inner tb-page-inner' : 'theme-modal-inner tb-inner'}${_tb.sheet && where !== 'payouts' ? ' wide' : ''}">${tablePanelHtml(where)}</div>`;
    modal.querySelectorAll(FIELDS.map(f => `[data-${f}]`).join(',')).forEach(i => { const t = typed[keyOf(i)]; if (t != null && t !== '' && t !== '0') i.value = t; });
    if (focus) { const [f, k] = focus.split('='); const el = modal.querySelector(`[data-${f}="${k}"]`); if (el) el.focus(); }
    modal.querySelectorAll('details.tb-tool').forEach(d => d.addEventListener('toggle', () => {
      if (d.open) _tb.tools.add(d.dataset.tool); else _tb.tools.delete(d.dataset.tool);
    }));
    drawTableSheet();
    const now = modal.querySelector('.tb-inner');
    if (now && where === 'modal') now.scrollTop = top;
  }
  // The sheet the GM is reading: another character, drawn with this app's
  // own sheet, open and inert.
  function drawTableSheet() {
    const box = $('#tb-sheet');
    if (!box || !_tb.sheet) return;
    const extra = $('#tb-sheet-extra');
    if (extra) extra.innerHTML = '';
    const json = _tb.sheet.json;
    if (json === undefined) { box.innerHTML = '<div class="party-empty">Fetching the sheet&hellip;</div>'; return; }
    let theirs = null;
    try { theirs = json ? JSON.parse(json) : null; } catch (e) { theirs = null; }
    if (!theirs || typeof theirs !== 'object') { box.innerHTML = '<div class="party-empty">This player has no sheet at the table.</div>'; return; }
    const view = Object.assign(defaultState(), theirs);
    try {
      repairState(view);
      installOwnedCybernetics(theirs, view);
      migrateDetails(view);
      // The engine's item overlays are per character: theirs while their
      // sheet is drawn, then back to this device's own.
      Engine.setCustomItems(view.customItems);
      Engine.setJuryRig(view);
      const dv = Engine.derive(view);
      if (extra) {
        extra.innerHTML = safeHtml(groupResourceCrewHtml(view, true) + tableSheetExtras(view, dv));
        extra.querySelectorAll('details.tb-tool').forEach(d => d.addEventListener('toggle', () => {
          if (d.open) _tb.tools.add(d.dataset.tool); else _tb.tools.delete(d.dataset.tool);
        }));
      }
      box.innerHTML = safeHtml(Sheet.viewHtml(view, dv));
    } catch (e) {
      console.error(e);
      box.innerHTML = '<div class="party-empty">This sheet could not be shown.</div>';
    } finally {
      Engine.setCustomItems(state.customItems);
      Engine.setJuryRig(state);
    }
    box.inert = true;
  }
  // Above the GM's copy of a sheet: the player's last ten rolls and both
  // ledgers, each folding away like the GM's table tools. Drawn while the
  // engine holds that player's item overlays (see drawTableSheet).
  function tableSheetExtras(view, d) {
    const fold = (key, title, sub, body) => `
      <details class="tb-tool" data-tool="${key}"${_tb.tools.has(key) ? ' open' : ''}>
        <summary><span class="fold-lbl">${title}</span><span class="tb-tool-sub">${sub}</span></summary>
        <div class="tb-tool-body">${body}</div>
      </details>`;
    const rolls = Array.isArray(view.rolls) ? view.rolls : [];
    const last = rolls[rolls.length - 1];
    const cr = n => `${n < 0 ? '&minus;' : ''}${Sheet.CREDIT_ICON}${fmtCr(Math.abs(n))}`;
    return fold('gm-rolls', 'Recent rolls', last ? `Last: ${rollVerdict(last).text}, ${rollWhen(last.t)}` : 'None yet', rollLogHtml(rolls))
      + fold('gm-xp', 'XP ledger', d ? `${d.xp_remaining} XP to spend` : '', `<div class="lg-gm">${ledgerHtml('xp', view, true)}</div>`)
      + fold('gm-cr', 'Credits ledger', d ? `${cr(d.credits_remaining)} on hand` : '', `<div class="lg-gm">${ledgerHtml('credits', view, true)}</div>`);
  }
  // A kept roll (state.rolls), told the way the dice tray tells it.
  const ROLL_DICE = ['boost', 'ability', 'proficiency', 'setback', 'difficulty', 'challenge', 'force'];
  function rollVerdict(r) {
    if (r.force) {
      return { text: r.lt ? `${r.lt} light side` : 'No light side', cls: r.lt ? 'lt' : 'dk',
        extras: r.dk ? [`${r.dk} dark side`] : [] };
    }
    const extras = [];
    if (r.a > 0) extras.push(`${r.a} Advantage`);
    if (r.a < 0) extras.push(`${-r.a} Threat`);
    if (r.tr) extras.push(`${r.tr} Triumph`);
    if (r.de) extras.push(`${r.de} Despair`);
    if (r.lt || r.dk) extras.push(`Force ${r.lt} light / ${r.dk} dark`);
    return r.s > 0 ? { text: `Success (${r.s})`, cls: 's', extras }
      : r.s < 0 ? { text: `Failure (${-r.s})`, cls: 'f', extras }
      : { text: 'No net successes', cls: '', extras };
  }
  // The time today, or the day and time before that.
  function rollWhen(t) {
    const at = new Date(t), now = new Date();
    const time = at.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    return at.toDateString() === now.toDateString() ? time
      : at.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ', ' + time;
  }
  function rollLogHtml(rolls) {
    if (!rolls.length) return '<p class="lg-empty">No rolls yet. Rolls from the player&rsquo;s dice tray show here.</p>';
    return `<ol class="rl-list">${rolls.slice().reverse().map(r => {
      const v = rollVerdict(r), dice = r.dice || {};
      const pool = ROLL_DICE.map(k => `<i class="rl-die es k-${k}"></i>`.repeat(Math.min(12, dice[k] | 0))).join('');
      const said = ROLL_DICE.filter(k => dice[k]).map(k => `${dice[k]} ${k}`).join(', ');
      return `<li class="rl-row">
          <div class="rl-top"><span class="rl-what">${esc(r.label || 'Dice tray')}</span><span class="rl-when">${rollWhen(r.t)}</span></div>
          <div class="rl-bot"><span class="rl-pool" role="img" aria-label="${esc(said || 'No dice')}">${pool}</span>
            <span class="rl-res ${v.cls}">${v.text}${v.extras.length ? `<small>${v.extras.join(' &middot; ')}</small>` : ''}</span></div>
        </li>`;
    }).join('')}</ol>`;
  }
  function closeTableSheet() {
    if (_tb.sheet && _tb.sheet.stop) _tb.sheet.stop();
    _tb.sheet = null;
  }
  // The GM starts reading one player's sheet. from: the tab to go back to,
  // when it was not opened from the roster itself.
  function openTableSheet(uid, from) {
    closeTableSheet();
    _tb.flash = '';
    _tb.sheet = { uid, json: undefined, stop: null, from: from || '' };
    const mine = _tb.sheet;
    mine.stop = Cloud.table.openSheet(uid, json => { if (_tb.sheet !== mine) return; mine.json = json; drawTableSheet(); });
  }
  // The header button: in Play mode Campaigns is a page of the Crew tab, so
  // the button goes there; anywhere else it opens the pop-up.
  function openCampaigns() {
    const at = stepIx('campaign');
    if (getPlayMode() === 'play' && !_home && at >= 0) { if (state.step !== at) goToStep(at); return; }
    openTablePanel();
  }
  function openTablePanel() {
    const modal = $('#table-modal');
    if (!modal) return;
    _tb.err = '';
    modal.classList.remove('hidden');
    drawTable();
    if (typeof Cloud !== 'undefined') Cloud.warm();
  }
  function closeTablePanel() {
    const modal = $('#table-modal');
    if (modal) modal.classList.add('hidden');
    closeTableSheet();
  }
  // Run one of the table's cloud calls: buttons wait while it runs, and a
  // failure is shown in the panel in words.
  function tableDo(job) {
    if (_tb.busy) return;
    _tb.busy = true; _tb.err = '';
    drawTable();
    job().catch(err => { _tb.err = (err && err.message) || String(err); })
      .then(() => { _tb.busy = false; drawTable(); });
  }
  function tableAct(b) {
    const act = b.dataset.tableAct, modal = b.closest('#gm-table-host, #table-modal') || $('#table-modal');
    const val = k => { const i = modal.querySelector(`[data-table-in="${k}"]`); return i ? i.value : ''; };
    // Redraw the award form, keeping what was typed in its other boxes.
    const awRedraw = () => {
      const kept = ['aw-xp', 'aw-cr', 'aw-mo', 'aw-note'].map(k => [k, val(k)]);
      drawTable();
      kept.forEach(([k, v]) => { const i = modal.querySelector(`[data-table-in="${k}"]`); if (i) i.value = v; });
    };
    const name = b.dataset.name || '';
    if (act === 'shut') closeTablePanel();
    else if (act === 'gm-mode') { closeTablePanel(); setPlayMode('gm'); }
    else if (act === 'gm-campaign') { closeTablePanel(); setPlayMode('gm'); const t = stepIx('gm-campaign'); if (t >= 0 && state.step !== t) goToStep(t); }
    else if (act === 'rename') {
      _tb.flash = '';
      tableDo(() => Cloud.table.rename(val('rename')).then(title => {
        modal.querySelectorAll('[data-table-in="rename"]').forEach(i => { i.value = title; });
        _tb.flash = 'Renamed.';
      }));
    }
    else if (act === 'gm-open') { setGmPick(b.dataset.id); closeTablePanel(); setPlayMode('gm'); }
    else if (act === 'settings') { closeTablePanel(); openThemePanel(); }
    else if (act === 'create') tableDo(() => Cloud.table.create(val('name')).then(id => { setGmPick(id); }));
    else if (act === 'join-link') {
      const token = Cloud.table.tokenFrom(val('join'));
      if (!token) { _tb.err = 'That is not an invite link. Paste the whole link your GM sent you.'; drawTable(); return; }
      _tb.err = '';
      try { localStorage.setItem(JOIN_KEY, token); } catch (e) {}
      _joinLater = false;
      drawTable();           // signed out: the panel now says an invitation is waiting
      processInvite(true);
    }
    else if (act === 'leave') {
      const id = b.dataset.id;
      askConfirm(`Leave "${name}"? Your character leaves it too, and the GM and the party no longer see it. You can rejoin with the invite link, if the GM has not changed it.`,
        () => tableDo(() => Cloud.table.leaveCampaign(id).then(() => unplayLocally(id))));
    } else if (act === 'close') {
      askConfirm(`End "${name}" for everyone? The campaign, its invite link, its messages and everything shared in it are deleted. Every player keeps their characters.`,
        () => { closeTableSheet(); tableDo(() => Cloud.table.close().then(() => setGmPick(''))); });
    } else if (act === 'reset-link') {
      askConfirm('Make a new invite link? The old one stops working. Everyone already in the campaign stays.', () => tableDo(() => Cloud.table.resetInvite()));
    } else if (act === 'back') {
      // Back to where the sheet was opened from: the roster, or the Table's party strip.
      const from = _tb.sheet && _tb.sheet.from;
      closeTableSheet(); _tb.flash = '';
      const t = from ? stepIx(from) : -1;
      if (t >= 0 && getPlayMode() === 'gm') goToStep(t); else drawTable();
    }
    else if (act === 'award') {
      const v = Cloud.table.view();
      const to = b.dataset.only ? [b.dataset.only] : v.members.filter(m => m.charId).map(m => m.uid).filter(u => !_tb.skip.has(u));
      const xp = val('aw-xp').trim(), cr = val('aw-cr').trim(), mo = val('aw-mo').trim(), note = val('aw-note'), items = _tb.awItems.slice();
      _tb.flash = '';
      tableDo(() => Cloud.table.award(to, xp, cr, note, items, mo).then(n => {
        modal.querySelectorAll('[data-table-in^="aw-"]').forEach(i => { i.value = ''; });
        _tb.awItems = []; _tb.awQ = '';
        const what = [+xp && `${+xp} XP`, +cr && crWords(+cr), +mo && moWords(+mo), awItemWords(items)].filter(Boolean).join(' and ');
        _tb.flash = `Sent ${what} to ${n === 1 ? (v.members.find(m => m.uid === to[0]) || {}).charName || '1 player' : n + ' players'}.`;
        Sound.play('credits');
      }));
    } else if (act === 'aw-item-add' || act === 'aw-story-add') {
      if (_tb.awItems.length >= Cloud.AWARD_ITEMS) return;
      let item = null;
      if (act === 'aw-item-add') {
        const it = Engine.getItem(b.dataset.cat, b.dataset.key);
        if (!it) return;
        const same = _tb.awItems.find(x => x.cat === b.dataset.cat && x.key === it.key);
        if (same) { same.qty = Math.min(99, same.qty + 1); awRedraw(); return; }
        item = { cat: b.dataset.cat, key: it.key, name: it.name, qty: 1 };
      } else {
        const name = val('aw-story-name').trim();
        if (!name) { const el = modal.querySelector('[data-table-in="aw-story-name"]'); if (el) el.focus(); return; }
        item = { cat: 'story', name: name.slice(0, 80), text: val('aw-story-text').trim().slice(0, 300), qty: 1 };
      }
      _tb.awItems.push(item);
      awRedraw();
      const q = modal.querySelector(act === 'aw-item-add' ? '[data-table-in="aw-q"]' : '[data-table-in="aw-story-name"]');
      if (q) q.focus();
    } else if (act === 'aw-item-qty') {
      const it = _tb.awItems[+b.dataset.i];
      if (it) { it.qty = Math.max(1, Math.min(99, it.qty + (+b.dataset.d || 0))); awRedraw(); }
    } else if (act === 'aw-item-del') {
      _tb.awItems.splice(+b.dataset.i, 1);
      awRedraw();
    } else if (act === 'award-cancel') {
      const id = b.dataset.id;
      askConfirm('Take this award back? The player has not collected it yet.', () => tableDo(() => Cloud.table.cancelAward(id)));
    } else if (act === 'remove' || act === 'block') {
      const uid = _tb.sheet && _tb.sheet.uid;
      if (!uid) return;
      askConfirm(act === 'remove'
        ? `Remove ${name} from the campaign? Their character leaves it. They can rejoin with the invite link.`
        : `Block ${name}? They are removed, and can't rejoin, even with the invite link, until you unblock them.`,
      () => { closeTableSheet(); tableDo(() => (act === 'remove' ? Cloud.table.remove(uid) : Cloud.table.block(uid))); });
    } else if (act === 'unblock') tableDo(() => Cloud.table.unblock(b.dataset.uid));
    else if (act === 'copy') {
      const link = b.dataset.link;
      const done = ok => flashBtn(b, ok ? 'Copied' : 'Copy failed');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(() => done(true), () => done(false));
      else done(false);
    }
  }
  function initTable() {
    if (typeof Cloud === 'undefined' || !Cloud.table) return;
    const btn = $('#btn-table'), modal = $('#table-modal');
    if (!btn || !modal) return;
    btn.addEventListener('click', openCampaigns);
    // A party member's tile, wherever it is drawn: open their card.
    document.addEventListener('click', e => {
      const m = e.target.closest('[data-party-card]');
      if (m) openPartyCard(m.dataset.partyCard, m);
    });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const m = e.target.closest && e.target.closest('[data-party-card]');
      if (m && e.target === m) { e.preventDefault(); openPartyCard(m.dataset.partyCard, m); }
    });
    document.addEventListener('change', e => {
      const s = e.target.closest && e.target.closest('[data-pc-share]');
      if (!s) return;
      state.cardPrivate = !s.checked;
      saveState();
      if (Cloud.table.publish) Cloud.table.publish();
    });
    _tableClick = e => {
      const b = e.target.closest('[data-table-act]');
      if (b) { tableAct(b); return; }
      const dz = e.target.closest('[data-destiny]');
      if (dz) { destinyAct(dz); return; }
      const iz = e.target.closest('[data-init]');
      if (iz) { initAct(iz); return; }
      const sz = e.target.closest('[data-sess]');
      if (sz) { sessAct(sz); return; }
      const chip = e.target.closest('[data-award-to]');
      if (chip) {
        const uid = chip.dataset.awardTo;
        if (_tb.skip.has(uid)) _tb.skip.delete(uid); else _tb.skip.add(uid);
        chip.classList.toggle('on', !_tb.skip.has(uid));
        chip.setAttribute('aria-pressed', String(!_tb.skip.has(uid)));
        return;
      }
      const m = e.target.closest('[data-table-sheet]');
      if (m) {
        openTableSheet(m.dataset.tableSheet, '');
        drawTable();
        const inner = e.currentTarget.querySelector('.tb-inner');
        if (inner) inner.scrollTop = 0;
        if (e.currentTarget !== modal) e.currentTarget.scrollIntoView({ block: 'start' });
        return;
      }
      if (e.target === modal) closeTablePanel();
    };
    modal.addEventListener('click', _tableClick);
    _tableKey = e => {
      const modal = e.currentTarget;
      if (e.key === 'Escape') { if (modal.id === 'table-modal') closeTablePanel(); return; }
      if (e.key !== 'Enter') return;
      const m = e.target.closest('[data-table-sheet]');
      if (m) { m.click(); return; }
      const i = e.target.closest('[data-table-in]');
      if (i) {
        e.preventDefault();
        const k = i.dataset.tableIn;
        if (k === 'aw-q') return;
        const go = modal.querySelector(`[data-table-act="${k.startsWith('aw-story') ? 'aw-story-add' : k.startsWith('aw-') ? 'award' : k === 'rename' ? 'rename' : 'create'}"]`);
        if (go) go.click();
      }
    };
    modal.addEventListener('keydown', _tableKey);
    // The two pickers: the character's campaign, and the campaign the GM runs.
    _tableChange = e => {
      const p = e.target.closest('[data-camp-pick]');
      if (p) { tableDo(() => setCharCampaign(p.value)); return; }
      const g = e.target.closest('[data-gm-camp]');
      if (g && g.value) { closeTableSheet(); setGmPick(g.value); Cloud.table.follow(); drawTable(); }
    };
    modal.addEventListener('change', _tableChange);
    // Searching the Market for an award redraws only the results.
    _tableInput = e => {
      const q = e.target.closest('[data-table-in="aw-q"]');
      if (!q) return;
      _tb.awQ = q.value;
      const box = e.currentTarget.querySelector('[data-aw-hits]');
      if (box) box.innerHTML = q.value ? awMarketResults(q.value) : '';
    };
    modal.addEventListener('input', _tableInput);
    // The table changed (someone joined, was hurt, left; or this device sat
    // down or got up): redraw the panel, the header button and the HUD.
    let seatWas = '', jobsWas = '', tabsWas = '', shopsWas = '';
    const follow = () => {
      const v = Cloud.table.view();
      btn.dataset.table = v.table ? v.table.role : '';
      btn.title = v.table ? `Campaign: ${v.table.name}` : 'Campaigns';
      btn.setAttribute('aria-label', btn.title);
      // Game Master mode picks the first of the GM's campaigns once the list arrives.
      if (!v.table && getPlayMode() === 'gm') Cloud.table.follow();
      if (_tb.sheet && (!v.table || v.table.role !== 'gm')) closeTableSheet();
      if (_pc.el) { if (!v.table) closePartyCard(); else drawPartyCard(); }
      gmDesk();
      drawTable();
      const now = v.table ? v.table.id + v.table.role : '';
      mapNews(v);
      const strip = $('#step-content [data-party-strip]');
      const applied = v.table ? applyTableSession(v) : false;
      const jobsNow = v.table ? JSON.stringify((v.shared && v.shared.jobs) || []) : '';
      const jobsMoved = jobsNow !== jobsWas;
      jobsWas = jobsNow;
      // The shops the GM has open, and the open market's switch.
      const shopsNow = v.table ? JSON.stringify([((v.shared && v.shared.state) || {}).shops || null, featureOn('market')]) : '';
      const shopsMoved = shopsNow !== shopsWas;
      shopsWas = shopsNow;
      // The campaign switched a tab on or off: the strip changes, and a tab
      // that went away gives way to the HUD.
      const tabsNow = getPlayMode() === 'play' ? playIds().join() + featureOn('moralityPlus') : '';
      const tabsMoved = tabsNow !== tabsWas;
      tabsWas = tabsNow;
      if (tabsMoved && getPlayMode() === 'play') { ensurePlayStepValid(); render(); }
      else if (now !== seatWas || applied) { seatWas = now; if (STEPS[state.step] && /^(sheet$|social$|jobs$|gm-)/.test(STEPS[state.step].id)) render(); }
      else {
        if (strip) strip.innerHTML = Sheet.partyStripHtml();
        redrawTablePanels();
        const tab = STEPS[state.step] && STEPS[state.step].id;
        const typing = document.activeElement && document.activeElement.matches && document.activeElement.matches('#step-content input, #step-content textarea, #step-content select');
        if (tab === 'gm-campaign' && _campSub === 'rules' && !typing) drawCampRules();
        if (tab === 'gm-logistics' && _logSub === 'shops' && shopsMoved && !typing) drawGmShops();
        if (tab === 'gm-map' && !typing) GMMap.redraw();
        if ((tab === 'play-fleet' || tab === 'companions' || tab === 'gm-table' || tab === 'gm-adventure' || ((tab === 'social' || tab === 'jobs') && jobsMoved) || (tab === 'market' && shopsMoved)) && !typing) {
          const y = window.scrollY;
          render();
          window.scrollTo(0, y);
        }
      }
    };
    Cloud.table.onChange(follow);
    if (typeof Holonet !== 'undefined') {
      Holonet.init({
        // A campaign that has switched the HoloNet off hides it from its players.
        view: () => {
          const v = Cloud.table.view();
          return v.table && v.table.role === 'player' && !featureOn('holonet') ? Object.assign({}, v, { table: null, messages: [] }) : v;
        },
        // Speaking as someone with a picture: the picture is shared first, so
        // the players' chat heads have it when the message lands.
        send: (to, text, as) => (as && as.name && as.face !== null && Cloud.table.putFace
          ? Cloud.table.putFace(as.npc, as.name, as.face || '').catch(() => false) : Promise.resolve())
          .then(() => Cloud.table.sendMessage(to, text, as ? { npc: as.npc, name: as.name } : null)),
        // The GM's Dossiers, to speak as.
        senders: () => GM.dossiers().filter(r => r.name).map(r => ({ id: r.id, name: r.name, face: r.face || '', list: r.list || 'adv' })),
        clear: () => askConfirm('Clear every HoloNet message in this campaign, for everyone? This cannot be undone.',
          () => Cloud.table.clearMessages().catch(err => askNotice(err.message))),
        sound: () => Sound.play('comm'),
        alert: holonetAlert,
        // In Game Master mode the HoloNet is a tab, not a pop-up.
        page: () => getPlayMode() === 'gm' && !_home,
        goPage: () => { const t = stepIx('gm-holonet'); if (t >= 0 && state.step !== t) goToStep(t); },
      });
      Cloud.table.onChange(Holonet.update);
    }
    // Checks the GM calls for: the player's tray opens with the check loaded.
    if (typeof Calls !== 'undefined') {
      Calls.init({
        view: () => Cloud.table.view(),
        playing: () => getPlayMode() === 'play',
        charId: () => state.id,
        seed: skill => (state.speciesKey && Sheet.skillSeed ? Sheet.skillSeed(state, Engine.derive(state), skill) : null),
        answer: (id, roll, spend) => Cloud.table.answerCall(id, roll, spend),
        // The tray lives on the Sheet tab; a call shows it on whichever tab is open.
        show: () => document.body.classList.add('dc-anywhere'),
      });
      Cloud.table.onChange(Calls.update);
    }
    if (typeof GMCalls !== 'undefined') Cloud.table.onChange(GMCalls.update);
    document.addEventListener('change', e => {
      const f = e.target.closest && e.target.closest('[data-duty-val]');
      if (!f) return;
      if (!state.duty || typeof state.duty !== 'object') state.duty = { type: '', deficit: 0, bonusType: '' };
      state.duty.value = Math.max(0, Math.min(100, Math.round(+f.value) || 0));
      saveState();
    });
    // Opened from an invite link: keep its token on the device at once, so it
    // survives signing in (an emailed sign-in link opens a fresh page).
    const token = Cloud.table.invited();
    if (token) { try { localStorage.setItem(JOIN_KEY, token); } catch (e) {} }
    Cloud.onStatus(st => {
      drawTable();
      if (st.user ? st.state !== 'loading' : st.state === 'out') processInvite();
    });
  }

  // A private message from the GM interrupts, once.
  function holonetAlert(title, text, open) {
    const wrap = transmission(title, text, `
          <button class="btn btn-secondary btn-sm" data-ask="later">Later</button>
          <button class="btn btn-primary btn-sm" data-ask="open">Open HoloNet</button>`);
    const close = () => { wrap.signOff(); document.removeEventListener('keydown', onKey, true); };
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
    document.addEventListener('keydown', onKey, true);
    wrap.addEventListener('click', e => {
      if (e.target.closest('[data-ask="open"]')) { close(); open(); }
      else if (e.target === wrap || e.target.closest('[data-ask="later"]')) close();
    });
  }

  // ── Sharing ships and companions with the table ───────────────────────
  // What this character shares (an entry or companion with shared: true),
  // as the table sees it.
  function tableShares() {
    const who = ((state.name || '').trim() || 'Unnamed').slice(0, 60);
    const vehicles = Engine.mergedFleet(state).filter(e => e.key && e.shared).map(e => ({
      entryId: e.source === 'play' ? e.id : e.key,
      doc: { key: e.key, nickname: String(e.nickname || '').slice(0, 60), notes: String(e.notes || '').slice(0, 400),
        weaponChoices: e.weaponChoices || {}, htCur: e.htCur || 0, ssCur: e.ssCur || 0, shields: Array.isArray(e.shields) ? e.shields : null,
        crits: Array.isArray(e.crits) ? e.crits : [], critMod: e.critMod || 0, ownerChar: who },
    }));
    const companions = (state.companions || []).filter(c => c.shared).map(c => {
      const it = Engine.getGear(c.itemKey);
      return { entryId: c.id, doc: { itemKey: c.itemKey, name: String(c.nickname || (it && it.name) || 'Companion').slice(0, 60),
        model: it ? it.name : '', notes: String(c.notes || '').slice(0, 400), ownerChar: who,
        stats: c.stats ? Sheet.cleanCompStats(c.stats) : null, kitView: Sheet.companionKit(c), wCur: c.wCur || 0, sCur: c.sCur || 0,
        crits: Array.isArray(c.crits) ? c.crits : [], critMod: c.critMod || 0 } };
    });
    return { vehicles, companions };
  }
  // This player's own copy of a ship or companion, by the id it is shared under.
  const ownShip = id => (state.playVehicles || []).find(x => x.id === id) || ownedVehicle(id);
  const ownComp = id => (state.companions || []).find(x => x.id === id);
  // Someone at the table changed a shared ship's damage, shields or crits:
  // take it into this player's own copy.
  function tableMerge(kind, entryId, live) {
    const e = kind === 'companion' ? ownComp(entryId) : ownShip(entryId);
    if (!e) return;
    let changed = false;
    for (const k of Object.keys(live)) {
      const now = live[k] === null ? undefined : live[k];
      if (JSON.stringify(e[k]) === JSON.stringify(now)) continue;
      if (now === undefined) delete e[k]; else e[k] = JSON.parse(JSON.stringify(now));
      changed = true;
    }
    if (!changed) return;
    persistState();
    if (typeof Cloud !== 'undefined') Cloud.changed();
    const id = STEPS[state.step] && STEPS[state.step].id;
    if (id === 'sheet' || id === 'play-fleet' || id === 'companions') render();
  }
  // A change the owner (or the GM) allowed: make it on the owner's copy.
  function tableApply(r) {
    const c = r.change || {};
    const target = r.kind === 'companion' ? ownComp(r.entryId) : ownShip(r.entryId);
    if (!target) return;
    if (typeof c.nickname === 'string') target.nickname = c.nickname.slice(0, 60);
    if (typeof c.notes === 'string') target.notes = c.notes.slice(0, 400);
    if (r.kind !== 'companion' && c.weaponChoices && typeof c.weaponChoices === 'object') target.weaponChoices = Object.assign({}, c.weaponChoices);
    if (r.kind === 'companion' && c.stats && typeof c.stats === 'object') target.stats = Sheet.cleanCompStats(c.stats);
    saveState();
    Cloud.table.publishShares();
    render();
  }
  // A new request for this player's OK, while their app is open.
  function tableAsk(r) {
    return new Promise(done => {
      const wrap = transmission('Request from the table',
        `${String(r.fromName || 'A player')} asks: ${String(r.label || 'a change')}.\n\nAllow it? Your copy changes and the table sees it. Later keeps it waiting in the Shared view.`,
        `<button class="btn btn-secondary btn-sm" data-ask="later">Later</button>
          <button class="btn btn-secondary btn-sm" data-ask="refuse">Refuse</button>
          <button class="btn btn-primary btn-sm" data-ask="allow">Allow</button>`);
      wrap.addEventListener('click', e => {
        const b = e.target.closest('[data-ask]');
        if (!b) return;
        wrap.signOff();
        done(b.dataset.ask === 'later' ? null : b.dataset.ask);
      });
      wrap.querySelector('[data-ask="later"]').focus();
    });
  }
  // What the Hangar and Companions tabs call.
  const shareApi = {
    redraw: () => render(),
    toggleShare(kind, id) {
      const target = kind === 'companion' ? ownComp(id) : ownShip(id);
      if (!target) return;
      target.shared = !target.shared;
      if (!target.shared) delete target.shared;
      saveState();
      Sound.play(target.shared ? 'ignite' : 'retract');
      Cloud.table.publishShares().catch(err => askNotice(err.message));
      render();
    },
    answer(act, id) {
      const job = act === 'withdraw' ? Cloud.table.withdraw(id) : Cloud.table.decide(id, act === 'allow');
      job.catch(err => askNotice(err.message));
    },
    askOwner(kind, id, nickname, notes) {
      const tv = Cloud.table.view();
      const doc = (tv.shared[kind === 'companion' ? 'companions' : 'vehicles'] || []).find(x => x.id === id);
      if (!doc) return;
      const change = {}, said = [];
      const was = kind === 'companion' ? doc.name : doc.nickname;
      if (String(nickname || '').trim() && nickname.trim() !== String(was || '')) { change.nickname = nickname.trim().slice(0, 60); said.push(`rename it ${change.nickname}`); }
      if (String(notes || '') !== String(doc.notes || '')) { change.notes = String(notes || '').slice(0, 400); said.push('change its notes'); }
      if (!said.length) { askNotice('Change the name or the notes first.'); return; }
      Cloud.table.ask(kind, id, change, said.join(' and '))
        .then(() => askNotice('Sent. It changes when the owner (or the GM) allows it.'))
        .catch(err => askNotice(err.message));
    },
  };

  // ── Cloud saves (app/cloud.js) ────────────────────────────────────────
  // What the cloud layer needs from the app: this device's characters (the
  // working one and the roster's saved ones), a way to ask which copy to
  // keep, a way to say something, and the Settings box that shows it all.
  const SYNCED_KEY = 'sw_sync_v1';   // { uid, revs: {id: rev} }: what this device last had in step, per account
  function readSaved(id) {
    try { return JSON.parse(localStorage.getItem('sw_saved_v1_' + id)); } catch (e) { return null; }
  }
  // Write a character into the roster (not the working copy).
  function writeSaved(st) {
    try { localStorage.setItem('sw_saved_v1_' + st.id, JSON.stringify(st)); } catch (e) { return false; }
    const species = Engine.getSpecies(st.speciesKey);
    const entry = { id: st.id, name: (st.name || '').trim() || 'Unnamed', species: species ? species.name : '',
                    line: st.game || '', savedAt: new Date(st.rev || Date.now()).toISOString() };
    setRoster([entry, ...getRoster().filter(e => e.id !== st.id)]);
    refreshRosterSelect();
    return true;
  }
  // Put a copy from the cloud to work as the character being played,
  // keeping this device's own tab. Written without a new stamp: taking a
  // copy is not a change.
  function applyCloudCopy(st) {
    const incoming = Sync.unpack(st, { step: state.step });
    state = Object.assign(defaultState(), incoming);
    state.id = st.id;
    repairState(state);
    installOwnedCybernetics(incoming, state);
    migrateDetails(state);
    state.rev = st.rev;
    state.step = Math.max(0, Math.min(state.step | 0, STEPS.length - 1));
    Engine.setCustomItems(state.customItems);
    Engine.setJuryRig(state);
    ensurePlayStepValid();
    persistState();
    render();
  }
  function cloudLocal(uid) {
    return {
      list() {
        const out = [{ id: state.id, rev: state.rev || 0, working: true }];
        for (const e of getRoster()) {
          if (e.id === state.id) continue;
          const s = readSaved(e.id);
          if (!s) continue;
          // A save from before stamps existed is stamped with when it was saved.
          if (!s.rev) { s.rev = Date.parse(e.savedAt) || Date.now(); s.id = e.id; try { localStorage.setItem('sw_saved_v1_' + e.id, JSON.stringify(s)); } catch (err) {} }
          out.push({ id: e.id, rev: s.rev, working: false });
        }
        return out;
      },
      read(id) { return id === state.id ? state : readSaved(id); },
      write(id, st) { if (id === state.id) applyCloudCopy(st); else writeSaved(Object.assign({}, st, { id })); },
      restamp(id, rev) {
        if (id === state.id) { state.rev = rev; persistState(); return; }
        const s = readSaved(id);
        if (s) { s.rev = rev; try { localStorage.setItem('sw_saved_v1_' + id, JSON.stringify(s)); } catch (e) {} }
      },
      remove(id) {
        try { localStorage.removeItem('sw_saved_v1_' + id); } catch (e) {}
        setRoster(getRoster().filter(e => e.id !== id));
        refreshRosterSelect();
      },
      // The copy that lost a "which one?" question is kept as a character of its own.
      stash(st) {
        writeSaved(Object.assign({}, st, { id: genId(), name: ((st.name || '').trim() || 'Unnamed') + ' (other copy)', rev: Date.now() }));
      },
      entry(st) {
        const species = Engine.getSpecies(st.speciesKey);
        return { name: ((st.name || '').trim() || 'Unnamed').slice(0, 60), species: species ? species.name : '', line: st.game || '' };
      },
      synced() {
        try { const v = JSON.parse(localStorage.getItem(SYNCED_KEY)); return v && v.uid === uid && v.revs ? v.revs : {}; } catch (e) { return {}; }
      },
      setSynced(revs) { try { localStorage.setItem(SYNCED_KEY, JSON.stringify({ uid, revs })); } catch (e) {} },
      blankWorking() { return !state.rev && !state.speciesKey && !(state.name || '').trim(); },
      open(id) { loadFromRoster(id); },
    };
  }
  // "Which copy do you want?" Two buttons and no way round them: both
  // copies are kept either way, so neither answer loses anything.
  function cloudConflict(info) {
    const when = t => new Date(t).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    return new Promise(done => {
      const wrap = transmission('Two versions found',
        `${info.name} was changed on this device (${when(info.mine)}) and on another (${when(info.theirs)}).\n\nWhich one do you want to keep playing? The other is kept too, as "${info.name} (other copy)".`,
        `<button class="btn btn-secondary btn-sm" data-ask="theirs">The other device's</button>
          <button class="btn btn-primary btn-sm" data-ask="mine">This device's</button>`);
      wrap.addEventListener('click', e => {
        const b = e.target.closest('[data-ask]');
        if (!b) return;
        wrap.signOff();
        done(b.dataset.ask === 'theirs' ? 'theirs' : 'mine');
      });
      wrap.querySelector('[data-ask="mine"]').focus();
    });
  }
  // An emailed sign-in link opened on a device that did not ask for it:
  // the address has to be given again.
  function cloudAskEmail() {
    return new Promise(done => {
      const wrap = transmission('Finish signing in', 'Type the email address this sign-in link was sent to.',
        `<input class="contact-input cloud-email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" aria-label="Email address">
          <button class="btn btn-secondary btn-sm" data-ask="no">Cancel</button>
          <button class="btn btn-primary btn-sm" data-ask="yes">Sign in</button>`);
      const input = wrap.querySelector('input');
      const end = v => { wrap.signOff(); done(v); };
      wrap.addEventListener('click', e => {
        if (e.target.closest('[data-ask="no"]')) end('');
        else if (e.target.closest('[data-ask="yes"]')) end(input.value.trim());
      });
      input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); end(input.value.trim()); } });
      input.focus();
    });
  }
  // The Cloud saves box in Settings, drawn from Cloud.status().
  function cloudBoxHtml() {
    if (typeof Cloud === 'undefined') return '<p class="cloud-note">Cloud saves are not available in this build.</p>';
    const s = Cloud.status();
    const ago = t => {
      const m = Math.round((Date.now() - t) / 60000);
      return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : new Date(t).toLocaleDateString();
    };
    if (s.user) {
      const line = {
        syncing: 'Syncing&hellip;',
        pending: 'Changes waiting to be sent&hellip;',
        synced: `All in step${s.at ? ' &middot; ' + ago(s.at) : ''}${s.count != null ? ` &middot; ${s.count} ${s.count === 1 ? 'character' : 'characters'} in the cloud` : ''}`,
        offline: 'No connection. Changes are kept on this device and sent when you are back.',
        error: 'Could not sync: ' + esc(s.message || 'unknown error'),
        loading: 'Connecting&hellip;',
      }[s.state] || '';
      return `
        <div class="cloud-who"><span class="cloud-dot ${s.state}" aria-hidden="true"></span>
          <span class="cloud-name">${esc(s.user.name || s.user.email || 'Signed in')}</span>
          ${s.user.name && s.user.email ? `<span class="cloud-mail">${esc(s.user.email)}</span>` : ''}</div>
        <div class="cloud-state" role="status">${line}</div>
        <div class="cloud-acts">
          <button class="btn btn-secondary btn-sm" data-cloud-act="sync"${s.state === 'syncing' ? ' disabled' : ''}>Sync now</button>
          <button class="btn btn-secondary btn-sm" data-cloud-act="out">Sign out</button>
        </div>
        <p class="cloud-note">Your characters are saved to your account as you play and follow you to any device you sign in on. Signing out leaves this device's copies where they are.</p>`;
    }
    if (s.state === 'loading') return '<div class="cloud-state" role="status">Connecting&hellip;</div>';
    return `
      <p class="cloud-note">Sign in to keep your characters the same on every device. Without it, everything stays in this browser, as it always has.</p>
      ${s.sentTo ? `<div class="cloud-state sent" role="status">A sign-in link is on its way to <b>${esc(s.sentTo)}</b>. Open it on this device to finish.</div>` : ''}
      ${s.message ? `<div class="cloud-state" role="status">${esc(s.message)}</div>` : ''}
      <div class="cloud-acts">
        <button class="btn btn-primary btn-sm" data-cloud-act="google">Sign in with Google</button>
      </div>
      <div class="cloud-mailrow">
        <input class="contact-input cloud-email" type="email" inputmode="email" autocomplete="email" placeholder="or your email address" aria-label="Email address for a sign-in link">
        <button class="btn btn-secondary btn-sm" data-cloud-act="email">Email me a link</button>
      </div>`;
  }
  function cloudAct(b, modal) {
    const act = b.dataset.cloudAct;
    if (act === 'google') Cloud.signInGoogle();
    else if (act === 'email') {
      const input = modal.querySelector('.cloud-email');
      Cloud.sendLink(input ? input.value : '');
    } else if (act === 'sync') Cloud.syncNow();
    else if (act === 'out') askConfirm('Sign out of cloud saves on this device? Your characters stay here, and stay in your account.', () => Cloud.signOut());
  }
  function initCloud() {
    if (typeof Cloud === 'undefined') return;
    Cloud.onStatus(s => {
      // The open Settings box follows the status, except while an address is being typed.
      const box = document.getElementById('cloud-box');
      if (box && !(document.activeElement && document.activeElement.classList.contains('cloud-email') && s.state === 'out' && !s.sentTo)) box.innerHTML = cloudBoxHtml();
      refreshRosterSelect();
      // A small light on the Settings button says how the cloud stands.
      const sb = document.getElementById('btn-settings');
      if (sb) sb.dataset.cloud = s.user ? s.state : '';
    });
    initTable();
    Cloud.start({ local: cloudLocal, card: tableCard, hasChar: tableHasChar, receive: tableReceive,
                  shares: tableShares, merge: tableMerge, apply: tableApply, ask: tableAsk,
                  want: wantCampaign, gone: campaignGone,
                  conflict: cloudConflict, note: askNotice, askEmail: cloudAskEmail,
                  gm: { parts: () => GM.parts(), status: () => GM.syncShown() } });
    Cloud.onStatus(gmDesk);
  }

  // ── Character roster (multiple saved characters) ───────────────────────────
  const ROSTER_KEY = 'sw_roster_v1';
  function genId() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function getRoster() { try { return JSON.parse(localStorage.getItem(ROSTER_KEY)) || []; } catch (e) { return []; } }
  function setRoster(ix) { try { localStorage.setItem(ROSTER_KEY, JSON.stringify(ix)); } catch (e) {} }

  function rosterOptionsHtml() {
    const ix = getRoster();
    if (!ix.length) return '<option value="">No saved characters</option>';
    return ix.map(e => {
      const bits = [esc(e.name || 'Unnamed')];
      if (e.species) bits.push(esc(e.species));
      if (e.line) bits.push(String(e.line).toUpperCase());
      return `<option value="${esc(e.id)}"${e.id === state.id ? ' selected' : ''}>${bits.join(' · ')}</option>`;
    }).join('');
  }
  function refreshRosterSelect() {
    const sel = document.getElementById('roster-select');
    if (sel) sel.innerHTML = rosterOptionsHtml();
    drawCrew();
  }
  function flashBtn(btn, text) {
    if (!btn) return;
    const orig = btn.dataset._orig || btn.textContent;
    btn.dataset._orig = orig;
    btn.textContent = text;
    clearTimeout(btn._flashT);
    btn._flashT = setTimeout(() => { btn.textContent = btn.dataset._orig; }, 1300);
  }

  // Save the working character into the roster, creating or updating its slot.
  function saveToRoster() {
    if (!state.id) state.id = genId();
    try { localStorage.setItem('sw_saved_v1_' + state.id, JSON.stringify(state)); }
    catch (e) { askNotice('Could not save the character (browser storage may be full).'); return false; }
    const species = Engine.getSpecies(state.speciesKey);
    const entry = {
      id: state.id, name: (state.name || '').trim() || 'Unnamed',
      species: species ? species.name : '', line: state.game || '', savedAt: new Date().toISOString(),
    };
    setRoster([entry, ...getRoster().filter(e => e.id !== state.id)]);
    saveState();   // keep the autosaved working copy in sync (now carries the id)
    return true;
  }

  function loadFromRoster(id) {
    let saved;
    try { saved = JSON.parse(localStorage.getItem('sw_saved_v1_' + id)); } catch (e) {}
    if (!saved) { askNotice('That saved character could not be found.'); return; }
    state = Object.assign(defaultState(), saved);
    state.id = id;
    repairState(state);
    installOwnedCybernetics(saved, state);
    migrateDetails(state);
    state.step = Math.max(0, Math.min(state.step | 0, STEPS.length - 1));
    ensurePlayStepValid();
    saveState(); render(); window.scrollTo(0, 0);
  }

  // Is there anything to keep? A blank character (no game line picked) is not.
  function hasCharacter() { return !!state.game; }

  // Switch to another saved character. The one being left is saved first, so
  // there is no separate Save step to forget.
  function rosterSwitch(id, modal, close) {
    if (!id || id === state.id) return;
    if (hasCharacter() && !saveToRoster()) { refreshRosterSelect(); return; }
    close();
    loadFromRoster(id);
  }

  // ── Crew Manifest: the Manage Characters screen ──
  // Every saved character in one list: rename, pick its campaign, open,
  // export or delete it, one at a time or a ticked batch at once. Below, the
  // campaigns this account is in.
  const _crew = { sel: new Set() };
  // The character as saved; the one in hand is read live.
  const crewChar = id => (id === state.id ? state : readSaved(id));
  function crewHtml() {
    const ix = getRoster();
    const ids = new Set(ix.map(e => e.id));
    _crew.sel.forEach(id => { if (!ids.has(id)) _crew.sel.delete(id); });
    const n = _crew.sel.size, all = ix.length && n === ix.length;
    const signed = typeof Cloud !== 'undefined' && Cloud.status().user;
    const camps = signed && Cloud.table ? Cloud.table.campaigns() : [];
    const playing = camps.filter(c => c.role === 'player');
    const rows = ix.map(e => {
      const c = crewChar(e.id) || {};
      const cur = e.id === state.id;
      const career = (Engine.getCareer(c.careerKey) || {}).name || '';
      const spec = (Engine.getSpec(c.specKey) || {}).name || '';
      const line = (c.game || e.line || '').toUpperCase();
      const meta = [line, e.species, career, spec].filter(Boolean).map(esc).join(' · ') || 'Not started';
      const cid = c.campaign || '';
      const campSel = signed ? `
            <select class="crew-camp" data-crew-camp="${esc(e.id)}" aria-label="Campaign for ${esc(e.name || 'Unnamed')}">
              <option value="">No campaign</option>
              ${playing.map(p => `<option value="${esc(p.id)}"${p.id === cid ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}
              ${cid && !playing.some(p => p.id === cid) ? `<option value="${esc(cid)}" selected>Another campaign</option>` : ''}
            </select>` : '';
      return `
          <div class="crew-row${cur ? ' current' : ''}${_crew.sel.has(e.id) ? ' picked' : ''}">
            <input type="checkbox" class="crew-pick" data-crew-pick="${esc(e.id)}"${_crew.sel.has(e.id) ? ' checked' : ''} aria-label="Select ${esc(e.name || 'Unnamed')}">
            <div class="crew-id">
              <input class="crew-name" data-crew-name="${esc(e.id)}" value="${esc(c.name || '')}" placeholder="Unnamed" maxlength="60" aria-label="Name" autocomplete="off">
              <span class="crew-meta">${meta}</span>
            </div>
            ${campSel}
            <div class="crew-acts">
              ${cur ? '<span class="crew-live" title="The character open now">Active</span>'
                    : `<button class="crew-btn" data-crew-act="open" data-id="${esc(e.id)}">Open</button>`}
              <button class="crew-btn crew-ico" data-crew-act="export" data-id="${esc(e.id)}" title="Export" aria-label="Export ${esc(e.name || 'Unnamed')}">&#x2913;</button>
              <button class="crew-btn crew-ico crew-del" data-crew-act="del" data-id="${esc(e.id)}"${cur ? ' disabled title="Open another character first"' : ` title="Delete" aria-label="Delete ${esc(e.name || 'Unnamed')}"`}>&#x2715;</button>
            </div>
          </div>`;
    }).join('');
    const campRows = camps.map(c => `
          <div class="crew-camp-row">
            <span class="crew-camp-name">${esc(c.name)}</span>
            <span class="crew-camp-role">${c.role === 'gm' ? 'Game Master' : 'Player'}</span>
            ${c.role === 'gm' ? `<button class="crew-btn" data-crew-act="run" data-id="${esc(c.id)}">Run it</button>`
              : `<button class="crew-btn" data-crew-act="leave" data-id="${esc(c.id)}" data-name="${esc(c.name)}">Leave</button>`}
          </div>`).join('');
    return `
      <div class="crew-inner">
        <div class="crew-head">
          <h3><span class="crew-glyph" aria-hidden="true">&#x25C8;</span> Crew Manifest</h3>
          <span class="crew-count">${ix.length} ${ix.length === 1 ? 'record' : 'records'} on file</span>
          <button class="crew-btn crew-close" data-crew-act="close">&#x2715; Close</button>
        </div>
        <div class="crew-bar">
          <button class="crew-btn" data-crew-act="import">&#x2912; Import</button>
          <button class="crew-btn" data-crew-act="export-sel"${n ? '' : ' disabled'}>&#x2913; Export selected${n ? ' (' + n + ')' : ''}</button>
          <button class="crew-btn crew-del" data-crew-act="del-sel"${n ? '' : ' disabled'}>&#x2715; Delete selected${n ? ' (' + n + ')' : ''}</button>
          <span class="crew-gap"></span>
          <button class="crew-btn" data-crew-act="all"${ix.length ? '' : ' disabled'}>${all ? 'Select none' : 'Select all'}</button>
        </div>
        <div class="crew-sec">Your characters (${ix.length})</div>
        <div class="crew-list">${rows || '<div class="crew-empty">No characters on file yet.</div>'}</div>
        <div class="crew-sec">Your campaigns (${camps.length})</div>
        <div class="crew-camps">${signed ? (campRows || '<div class="crew-empty">Not in a campaign yet. Join one with your GM\'s invite link.</div>')
          : '<div class="crew-empty">Sign in under Settings &gt; Cloud saves to play in campaigns.</div>'}</div>
        <div class="crew-foot">
          <button class="crew-btn crew-primary" data-crew-act="new">+ New Character</button>
          ${signed ? '<button class="crew-btn" data-crew-act="new-camp">+ New campaign</button><button class="crew-btn" data-crew-act="join">Join with a link</button>' : ''}
        </div>
      </div>`;
  }
  function drawCrew() {
    const m = $('#crew-modal');
    if (!m || m.classList.contains('hidden')) return;
    // Never redraw under a name being typed.
    const f = document.activeElement;
    if (f && m.contains(f) && f.dataset && f.dataset.crewName) return;
    const inner = m.querySelector('.crew-inner');
    const top = inner ? inner.scrollTop : 0;
    m.innerHTML = crewHtml();
    const now = m.querySelector('.crew-inner');
    if (now) now.scrollTop = top;
  }
  function openCrew() {
    const m = $('#crew-modal');
    if (!m) return;
    if (hasCharacter() && !getRoster().some(e => e.id === state.id)) saveToRoster();
    _crew.sel.clear();
    m.classList.remove('hidden');
    drawCrew();
    if (!m._bound) {
      m._bound = true;
      m.addEventListener('click', e => {
        if (e.target === m) { closeCrew(); return; }
        const b = e.target.closest('[data-crew-act]');
        if (b && !b.disabled) crewAct(b);
      });
      m.addEventListener('change', e => {
        const t = e.target;
        if (t.dataset.crewPick) { if (t.checked) _crew.sel.add(t.dataset.crewPick); else _crew.sel.delete(t.dataset.crewPick); drawCrew(); }
        else if (t.dataset.crewName) crewRename(t.dataset.crewName, t.value);
        else if (t.dataset.crewCamp !== undefined) crewCampaign(t.dataset.crewCamp, t.value);
      });
      m.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeCrew();
        else if (e.key === 'Enter' && e.target.dataset.crewName) e.target.blur();
      });
    }
  }
  function closeCrew() { const m = $('#crew-modal'); if (m) m.classList.add('hidden'); }
  // Rename in place: the list keeps its order.
  function crewRename(id, name) {
    name = String(name || '').trim().slice(0, 60);
    if (id === state.id) {
      state.name = name;
      saveToRoster();
      render();
    } else {
      const c = readSaved(id);
      if (!c) return;
      c.name = name; c.rev = Date.now();
      try { localStorage.setItem('sw_saved_v1_' + id, JSON.stringify(c)); } catch (err) { askNotice('Could not save the new name (browser storage may be full).'); return; }
      if (typeof Cloud !== 'undefined') Cloud.syncNow();
    }
    setRoster(getRoster().map(e => (e.id === id ? Object.assign({}, e, { name: name || 'Unnamed' }) : e)));
    refreshRosterSelect();
  }
  // A character plays in one campaign; another of yours already in it leaves.
  function crewCampaign(id, cid) {
    if (id === state.id) { tableDo(() => setCharCampaign(cid).then(drawCrew)); return; }
    const c = readSaved(id);
    if (!c) return;
    if (cid) unplayLocally(cid);
    if (c.campaign) stopSharing(c);
    c.campaign = cid; c.rev = Date.now();
    try { localStorage.setItem('sw_saved_v1_' + id, JSON.stringify(c)); } catch (err) {}
    if (typeof Cloud !== 'undefined') Cloud.syncNow();
    drawCrew();
  }
  function crewDelete(ids) {
    ids = ids.filter(id => id !== state.id);
    if (!ids.length) { askNotice('The character open now cannot be deleted. Open another one first.'); return; }
    const names = ids.map(id => ((getRoster().find(e => e.id === id) || {}).name || 'Unnamed'));
    const what = ids.length === 1 ? `"${names[0]}"` : `${ids.length} characters (${names.join(', ')})`;
    askConfirm(`Delete ${what}? This cannot be undone. Export first if you might want ${ids.length === 1 ? 'it' : 'them'} back.`, () => {
      ids.forEach(id => {
        try { localStorage.removeItem('sw_saved_v1_' + id); } catch (e) {}
        if (typeof Cloud !== 'undefined') Cloud.removed(id);
        _crew.sel.delete(id);
      });
      setRoster(getRoster().filter(e => !ids.includes(e.id)));
      refreshRosterSelect();
      drawCrew();
    });
  }
  function crewAct(b) {
    const act = b.dataset.crewAct, id = b.dataset.id;
    if (act === 'close') closeCrew();
    else if (act === 'open') {
      if (hasCharacter() && !saveToRoster()) return;
      closeCrew(); loadFromRoster(id);
    }
    else if (act === 'export') { const c = crewChar(id); if (c) downloadCharacters([c]); }
    else if (act === 'export-sel') downloadCharacters([..._crew.sel].map(crewChar).filter(Boolean));
    else if (act === 'del') crewDelete([id]);
    else if (act === 'del-sel') crewDelete([..._crew.sel]);
    else if (act === 'all') {
      const ix = getRoster();
      if (_crew.sel.size === ix.length) _crew.sel.clear(); else ix.forEach(e => _crew.sel.add(e.id));
      drawCrew();
    }
    else if (act === 'import') importCharacterFiles();
    else if (act === 'new') { closeCrew(); newCharacter(); }
    else if (act === 'new-camp') { closeCrew(); setPlayMode('gm'); const t = stepIx('gm-campaign'); if (t >= 0 && state.step !== t) goToStep(t); }
    else if (act === 'run') { setGmPick(id); closeCrew(); setPlayMode('gm'); }
    else if (act === 'join') { closeCrew(); openTablePanel(); }
    else if (act === 'leave') {
      const name = b.dataset.name || 'this campaign';
      askConfirm(`Leave "${name}"? Your character leaves it too, and the GM and the party no longer see it. You can rejoin with the invite link, if the GM has not changed it.`,
        () => tableDo(() => Cloud.table.leaveCampaign(id).then(() => { unplayLocally(id); drawCrew(); })));
    }
  }
  // One file for one character (the old format), one file for several.
  function downloadCharacters(list) {
    if (!list.length) return;
    try {
      const one = list.length === 1;
      const envelope = one
        ? { app: 'eote-character-sheet', version: 1, savedAt: new Date().toISOString(), character: list[0] }
        : { app: 'eote-character-sheet', version: 1, savedAt: new Date().toISOString(), characters: list };
      const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const base = one ? ((list[0].name || 'character').trim().replace(/[^\w]+/g, '_') || 'character') + '_character' : `crew_${list.length}_characters`;
      const a = document.createElement('a');
      a.href = url; a.download = base + '.json';
      document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
    } catch (err) {
      console.error(err);
      askNotice('Could not export: ' + ((err && err.message) || err));
    }
  }
  const CHAR_SIG = ['game', 'characteristics', 'careerKey', 'speciesKey', 'equipment', 'talentPurchases'];
  const looksLikeChar = c => !!c && typeof c === 'object' && CHAR_SIG.some(k => k in c);
  // Import one or more files into the list, each as a new character, without
  // touching the one open now.
  function importCharacterFiles() {
    const input = document.createElement('input');
    input.type = 'file'; input.multiple = true;
    input.accept = '.json,application/json';
    input.addEventListener('change', async () => {
      const files = [...(input.files || [])];
      let added = 0, bad = 0;
      for (const f of files) {
        let data;
        try { data = JSON.parse(await f.text()); } catch (e) { bad++; continue; }
        const list = data && Array.isArray(data.characters) ? data.characters : [data && data.character ? data.character : data];
        list.forEach(raw => {
          if (!looksLikeChar(raw)) { bad++; return; }
          const c = Object.assign(defaultState(), raw);
          c.id = genId(); c.campaign = ''; c.rev = Date.now();
          repairState(c); installOwnedCybernetics(raw, c); migrateDetails(c);
          if (writeSaved(c)) added++;
        });
      }
      if (added && typeof Cloud !== 'undefined') Cloud.syncNow();
      drawCrew();
      if (bad) askNotice(`${added ? `Imported ${added}. ` : ''}${bad === 1 ? 'One file or entry was' : bad + ' files or entries were'} not a saved character.`);
    });
    input.click();
  }

  // Download the current character as a JSON save file (backup / share / transfer).
  function exportCharacterJson() {
    try {
      const envelope = { app: 'eote-character-sheet', version: 1, savedAt: new Date().toISOString(), character: state };
      const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const base = (state.name || 'character').trim().replace(/[^\w]+/g, '_') || 'character';
      const a = document.createElement('a');
      a.href = url; a.download = base + '_character.json';
      document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
    } catch (err) {
      console.error(err);
      askNotice('Could not export the character: ' + ((err && err.message) || err));
    }
  }

  // Load a character from a JSON save file, replacing the current one.
  function importCharacterJson() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        let incoming;
        try {
          const data = JSON.parse(reader.result);
          incoming = (data && typeof data === 'object' && data.character) ? data.character : data;
        } catch (e) {
          askNotice('That file is not valid JSON, so it cannot be imported.');
          return;
        }
        const SIG = ['game', 'characteristics', 'careerKey', 'speciesKey', 'equipment', 'talentPurchases'];
        if (!incoming || typeof incoming !== 'object' || !SIG.some(k => k in incoming)) {
          askNotice('That file does not look like a saved character.');
          return;
        }
        askConfirm('Import this character? Your current character will be replaced.', () => {
          state = Object.assign(defaultState(), incoming);
          state.id = genId();   // treat an imported character as a new roster entry
          // Repair structures that may be missing from older save files.
          repairState(state);
          installOwnedCybernetics(incoming, state);
          migrateDetails(state);
          state.step = Math.max(0, Math.min(state.step | 0, STEPS.length - 1));
          ensurePlayStepValid();
          saveState(); render(); window.scrollTo(0, 0);
        });
      };
      reader.readAsText(file);
    });
    input.click();
  }

  function next() {
    const build = buildOrder();
    const pos = build.indexOf(state.step);
    if (pos < 0) return;
    if (STEPS[state.step].id === 'review') { beginPlay(); return; }
    if (pos + 1 < build.length && canJumpTo(build[pos + 1])) goToStep(build[pos + 1]);
  }

  function back() {
    const build = buildOrder();
    const pos = build.indexOf(state.step);
    if (pos > 0) { goToStep(build[pos - 1]); return; }
    // From a lookup: back to the build step last worked on, else the review.
    if (pos < 0) goToStep(build.includes(_lastBuild) ? _lastBuild : stepIx('review'));
  }

  // ── Game Master mode's pages ──────────────────────────────────────────
  // Campaign and Rewards are the campaign panel, in the page. Dossiers,
  // Adventure and Table are drawn by app/gm.js (Adventure's Jobs by
  // app/gmjobs.js); HoloNet by app/holonet.js.
  function gmPanelPage(where, title, intro, tabs) {
    const c = $('#step-content');
    c.innerHTML = `
      <div class="step-header"><h2>${title}</h2><p>${intro}</p></div>${tabs || ''}
      <div id="gm-table-host" class="tb-page" data-where="${where}"></div>`;
    const host = $('#gm-table-host');
    // What the last page said (an award sent, a rename) stays on that page.
    if (_tb.where !== where) { _tb.where = where; _tb.flash = ''; _tb.err = ''; }
    if (_tableClick) { host.addEventListener('click', _tableClick); host.addEventListener('keydown', _tableKey); host.addEventListener('change', _tableChange); host.addEventListener('input', _tableInput); }
    if (typeof Cloud === 'undefined' || !Cloud.table) { host.innerHTML = '<div class="cart-empty">Campaigns need the app\'s cloud support, which did not load.</div>'; return; }
    drawTable();
    Cloud.warm();
  }
  // Play mode's Crew > Campaigns: the character's campaign, the party, and
  // the campaigns this account is in.
  function renderCampaignPage() {
    gmPanelPage('play', 'Campaigns', 'The campaign this character plays in, how the rest of the party is holding up, and every campaign you belong to.');
  }
  // The Campaign tab's subtabs. A sheet being read is always on the first.
  let _campSub = 'campaign';
  const CAMP_SUBS = [['campaign', 'Players'], ['rules', 'Optional Rules'], ['data', 'Data']];
  function campSubTabs() {
    return `<div class="equip-tabs gm-subtabs" role="tablist" aria-label="Campaign views" data-camp-subs>${CAMP_SUBS.map(([k, name]) =>
      `<button type="button" role="tab" class="equip-tab${_campSub === k ? ' active' : ''}" aria-selected="${_campSub === k}" data-camp-sub="${k}">${name}</button>`).join('')}</div>`;
  }
  function wireCampSubs() {
    const bar = $('#step-content [data-camp-subs]');
    if (bar) bar.addEventListener('click', e => {
      const b = e.target.closest('[data-camp-sub]');
      if (!b || b.dataset.campSub === _campSub) return;
      _campSub = b.dataset.campSub;
      if (_campSub !== 'campaign') closeTableSheet();
      render();
    });
  }
  // Optional Rules: the switches for this campaign (app/camprules.js).
  function campRulesHtml() {
    const v = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
    if (!v || !v.table || v.table.role !== 'gm') return '<div class="gm-note">Open a campaign on the Campaign subtab to set its optional rules. Players in no campaign have every part of the app.</div>';
    const r = CampRules.tidy(v.shared.state.rules);
    const row = (x, on) => `
      <div class="fx-row camp-rule">
        <span class="fx-row-text"><span class="fx-row-name">${esc(x.name)}</span>
          <span class="fx-row-note">${esc(x.about)}${x.source ? `<i class="camp-rule-src">${esc(x.source)}</i>` : ''}</span></span>
        ${Sabers.switchHtml(state, { on, label: x.name, attrs: `data-camp-rule="${esc(x.key)}"` })}
      </div>`;
    return `
      <div class="settings-section-label">Features</div>
      <p class="cloud-note">Parts of your players' app. Switch one off and it is gone from every player's app while they play in this campaign. Nothing in it is lost, and it comes back when you switch it on.</p>
      ${CampRules.FEATURES.map(x => row(x, r.features[x.key])).join('')}
      <div class="settings-section-label">Rules from the books</div>
      <p class="cloud-note">Optional rules the books offer for groups that want them. The app does not play them for you: the ones you switch on are listed for your players, under Crew &rsaquo; Campaigns, as in force at your table.</p>
      ${CampRules.RULES.filter(x => !x.house).map(x => row(x, r.rules.includes(x.key))).join('')}
      <div class="settings-section-label">House rules</div>
      <p class="cloud-note">These go against the books. The app does follow them: switch one on and it works in your players' apps.</p>
      ${CampRules.RULES.filter(x => x.house).map(x => row(x, r.rules.includes(x.key))).join('')}`;
  }
  function drawCampRules() {
    const host = $('#gm-rules-host');
    if (host) host.innerHTML = campRulesHtml();
  }
  function campRuleFlip(b) {
    const v = Cloud.table.view();
    if (!v.table || v.table.role !== 'gm') return;
    const on = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', String(on));
    Sound.play(Sabers.flipSound(on));
    Cloud.table.setRules(CampRules.flip(v.shared.state.rules, b.dataset.campRule, on))
      .catch(err => { askNotice((err && err.message) || String(err)); drawCampRules(); });
  }
  function renderGmCampaign() {
    if (_tb.sheet) _campSub = 'campaign';
    if (_campSub === 'rules') {
      const c = $('#step-content');
      c.innerHTML = `
        <div class="step-header"><h2>Campaign</h2>
          <p>Choose what this campaign plays with: which parts of the app your players see, and which optional rules from the books are in force.</p></div>
        ${campSubTabs()}
        <div id="gm-rules-host"></div>`;
      wireCampSubs();
      const host = $('#gm-rules-host');
      host.addEventListener('click', e => { const b = e.target.closest('[data-camp-rule]'); if (b) campRuleFlip(b); });
      drawCampRules();
      if (typeof Cloud !== 'undefined') Cloud.warm();
      return;
    }
    if (_campSub === 'data') {
      const c = $('#step-content');
      c.innerHTML = `
        <div class="step-header"><h2>Campaign</h2>
          <p>Keep this campaign's prep safe: sync it to your account, or save it as a file to keep or to move to another device.</p></div>
        ${campSubTabs()}
        <div id="gm-data-host"></div>`;
      wireCampSubs();
      GM.renderData($('#gm-data-host'));
      return;
    }
    gmPanelPage('page', 'Campaign', 'Your campaign and who is in it: its name, the invite link for your players, the roster, and anyone you have blocked.', campSubTabs());
    wireCampSubs();
  }
  // Rewards: Payouts (the award form) and Storefronts (app/gmshops.js).
  let _logSub = 'payouts';
  const LOG_SUBS = [['payouts', 'Payouts'], ['shops', 'Storefronts']];
  function logSubTabs() {
    return `<div class="equip-tabs gm-subtabs" role="tablist" aria-label="Rewards" data-log-subs>${LOG_SUBS.map(([k, name]) =>
      `<button type="button" role="tab" class="equip-tab${_logSub === k ? ' active' : ''}" aria-selected="${_logSub === k}" data-log-sub="${k}">${name}</button>`).join('')}</div>`;
  }
  function drawGmShops() {
    const host = $('#gm-shops-host');
    if (host) { const y = window.scrollY; host.innerHTML = GMShops.html(); window.scrollTo(0, y); }
  }
  function renderGmLogistics() {
    const intro = _logSub === 'shops' ? 'Set up the shops your players can buy from: what each one sells, and at what price.'
      : 'Give your players XP, credits and items: one player, or the whole party at once.';
    if (_logSub === 'shops' && typeof GMShops !== 'undefined') {
      const c = $('#step-content');
      c.innerHTML = `
        <div class="step-header"><h2>Rewards</h2><p>${intro}</p></div>
        ${logSubTabs()}
        <div id="gm-shops-host" class="shp-page"></div>`;
      GMShops.render($('#gm-shops-host'));
      if (typeof Cloud !== 'undefined') Cloud.warm();
    } else gmPanelPage('payouts', 'Rewards', intro, logSubTabs());
    const bar = $('#step-content [data-log-subs]');
    if (bar) bar.addEventListener('click', e => {
      const b = e.target.closest('[data-log-sub]');
      if (!b || b.dataset.logSub === _logSub) return;
      _logSub = b.dataset.logSub;
      render();
    });
  }
  function renderGmMap() {
    const c = $('#step-content');
    c.innerHTML = `
      <div class="step-header map-head"><h2>Galaxy Map</h2>
        <p>Mark points of interest in secret, show them to your players when the time comes, and ping a spot to point it out.</p></div>
      ${featureOn('map') ? '' : '<div class="gm-note">The Galaxy Map is switched off for your players, under Campaign &rsaquo; Optional Rules. They see none of this until you switch it back on.</div>'}
      ${GM.get().points.length || gmTable() ? '' : '<div class="gm-note">No campaign is open. You can still place points; they can be shown once one is.</div>'}
      <div class="map-slot" data-map-slot></div>`;
    GMMap.render($('#step-content [data-map-slot]'));
    if (typeof Cloud !== 'undefined') Cloud.warm();
  }
  // The table this device runs, when the prep on the desk is its own.
  function gmTable() {
    const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
    return tv && tv.table && tv.table.role === 'gm' && GM.desk() === tv.table.id ? tv : null;
  }
  function renderGmHolonet() {
    const c = $('#step-content');
    c.innerHTML = `
      <div class="step-header"><h2>HoloNet</h2>
        <p>Message your players, all at once or one at a time in private, as yourself or as someone from your Dossiers. Messages players send each other stay between them.</p></div>
      ${featureOn('holonet') ? '' : '<div class="gm-note">The HoloNet is switched off for your players, under Campaign &rsaquo; Optional Rules. They see none of it until you switch it back on.</div>'}
      <div id="gm-holonet-host" class="hn-page"></div>`;
    if (typeof Holonet === 'undefined') { $('#gm-holonet-host').innerHTML = '<div class="cart-empty">The HoloNet did not load.</div>'; return; }
    Holonet.mount($('#gm-holonet-host'));
    if (typeof Cloud !== 'undefined') Cloud.warm();
  }
  function renderGmTab() {
    const c = $('#step-content');
    const id = GM_TAB_MOVED[STEPS[state.step].id] || STEPS[state.step].id;
    GM.render(id, c);
    // Tap a talent on a stat block to read it. On the fresh blocks, not on c,
    // which outlives them and would gather a listener with every redraw.
    [...c.children].forEach(initTipListeners);
    // The shared tools fold away, and stay as they were left.
    c.querySelectorAll('details.tb-tool').forEach(d => d.addEventListener('toggle', () => {
      if (d.open) _tb.tools.add(d.dataset.tool); else _tb.tools.delete(d.dataset.tool);
    }));
  }
  function initGm() {
    GM.init({
      redraw: () => { if (getPlayMode() === 'gm') { const y = window.scrollY; render(); window.scrollTo(0, y); } },
      changed: () => { if (typeof Cloud !== 'undefined' && Cloud.gmChanged) Cloud.gmChanged(); },
      ask: askConfirm, notice: askNotice, genId,
      table: () => { const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null; return tv && tv.table && tv.table.role === 'gm' ? tv : null; },
      tools: (v, keys) => tableToolsHtml(v, keys),
      // Whose prep: the campaign run here, and (for the one-time split of the
      // old single store) the one picked last, whoever was signed in.
      desk: () => gmPick(),
      firstDesk: () => { try { const p = JSON.parse(localStorage.getItem(GM_PICK_KEY)); return (p && p.id) || ''; } catch (e) { return ''; } },
      deskName: id => { const c = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.campaigns().find(x => x.id === id) : null; return c ? c.name : ''; },
      syncStatus: () => (typeof Cloud !== 'undefined' && Cloud.gmStatus ? Cloud.gmStatus() : null),
      syncNow: () => (typeof Cloud !== 'undefined' && Cloud.syncGm ? Cloud.syncGm() : Promise.resolve(false)),
      // A player's sheet, from the Table's party strip: it opens on Campaign.
      sheet: uid => {
        if (!uid || typeof Cloud === 'undefined' || !Cloud.table) return;
        openTableSheet(uid, 'gm-table');
        const t = stepIx('gm-campaign');
        if (t >= 0) goToStep(t);
      },
      // Every enemy's initiative at once: an earlier slot under the same name
      // is replaced, so rolling again never doubles the order.
      postInit: async slots => {
        try {
          const v = Cloud.table.view();
          const names = new Set(slots.map(s => s.label));
          for (const old of (v.shared.initiative || []).filter(s => s.side === 'npc' && names.has(s.label))) await Cloud.table.initRemove(old.id);
          for (const s of slots) await Cloud.table.initAdd({ side: 'npc', label: s.label, s: s.s, a: s.a });
          Sound.play('dice', { n: Math.min(6, slots.length) });
        } catch (err) { askNotice((err && err.message) || String(err)); }
      },
      goto: id => { const ix = STEPS.findIndex(s => s.id === id); if (ix >= 0) { state.step = ix; persistState(); render(); window.scrollTo(0, 0); } },
      // A scene's check, called for: it fills in Call for Roll in the GM's
      // dice tray, where the GM picks who rolls (app/gmcalls.js).
      call: check => { if (typeof GMCalls !== 'undefined') GMCalls.openForm(check); },
      // Adventure › Jobs: the job generator and log (app/gmjobs.js), drawn into its part of the page.
      jobs: el => GMJobs.render(el),
      dropCall: id => Cloud.table.dropCall(id),
      // Someone from the Dossiers, sent to players' Contacts as an award.
      award: (uids, items) => Cloud.table.award(uids, 0, 0, '', items),
    });
    if (typeof GMCalls !== 'undefined') GMCalls.init({
      table: () => { const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null; return tv && tv.table && tv.table.role === 'gm' ? tv : null; },
      call: (check, uids) => Cloud.table.callCheck(check, uids),
      drop: id => Cloud.table.dropCall(id),
      // Rolls are kept on the desk of the campaign they came from.
      log: calls => { const tv = Cloud.table.view(); return tv.table && GM.desk() === tv.table.id ? GM.logRolls(calls) : []; },
      rolls: () => GM.rolls(),
      dropRoll: id => GM.dropRoll(id),
      foes: () => GM.liveFoes(),
      setGmSpend: (id, words) => GM.setRollSpend(id, words),
      show: () => document.body.classList.add('dc-anywhere'),
      hide: () => document.body.classList.remove('dc-anywhere'),
      // Settings > Display switches the floating button off. So does
      // dropping it on the X, which says where to bring it back.
      dock: () => fxOn('dice'),
      dismiss: () => {
        setFx('dice', false);
        Sound.play('toggle');
        document.querySelectorAll('[data-fx="dice"]').forEach(el => el.setAttribute('aria-checked', 'false'));
        backToast('Dice button put away. Settings, Display brings it back', 4200);
      },
      icon: Sheet.DICE_ICON,
      redraw: () => {
        const typing = document.activeElement && document.activeElement.matches && document.activeElement.matches('#step-content input, #step-content textarea, #step-content select');
        if (getPlayMode() === 'gm' && !typing) { const y = window.scrollY; render(); window.scrollTo(0, y); }
      },
    });
    if (typeof GMMap !== 'undefined') GMMap.init({
      lib: () => GM.get(), save: () => GM.save(), table: gmTable,
      put: list => Cloud.table.putMap(list), putPings: list => Cloud.table.putPings(list),
      ask: askConfirm, notice: askNotice, genId, sound: n => Sound.play(n),
    });
    if (typeof GMShops !== 'undefined') GMShops.init({
      lib: () => GM.get(), save: () => GM.save(),
      table: () => { const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null; return tv && tv.table && tv.table.role === 'gm' ? tv : null; },
      put: list => Cloud.table.putShops(list),
      ask: askConfirm, notice: askNotice, genId,
      redraw: () => { if (getPlayMode() === 'gm') drawGmShops(); },
      marketOff: () => !featureOn('market'),
    });
    GMJobs.init({
      redraw: () => { if (getPlayMode() === 'gm') { const y = window.scrollY; render(); window.scrollTo(0, y); } },
      ask: askConfirm, notice: askNotice, genId,
      table: () => { const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null; return tv && tv.table && tv.table.role === 'gm' ? tv : null; },
      goto: id => { const ix = STEPS.findIndex(s => s.id === id); if (ix >= 0) { state.step = ix; persistState(); render(); window.scrollTo(0, 0); } },
      putJob: (id, doc) => Cloud.table.putJob(id, doc),
      boardOff: () => !featureOn('jobs'),
      dropJob: id => Cloud.table.dropJob(id),
      award: (uids, xp, credits, note) => Cloud.table.award(uids, xp, credits, note).then(n => { Sound.play('credits'); return n; }),
    });
    // Whose initiative roll is in the dice tray (an enemy's, from the Encounter tab).
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('[data-dice-context="init"]');
      if (b) _initName = b.dataset.initName || '';
    }, true);
  }
  let _initName = '';

  // ── Companion stat blocks: damage, Critical Injuries and the editor ──
  // The companion a button is about: one of this character's (data-comp-id)
  // or one shared at the table (data-shared-comp), as an editable copy.
  function findComp(b) {
    if ((b.dataset.gmNpc || b.dataset.gmFoe) && typeof GM !== 'undefined') return GM.find(b);
    const sid = b.dataset.sharedComp;
    if (sid) {
      const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
      const doc = tv && tv.table && (tv.shared.companions || []).find(x => x.id === sid);
      const it = doc && Engine.getGear(doc.itemKey);
      if (!it) return null;
      const rec = { id: doc.id, itemKey: doc.itemKey, nickname: doc.name, stats: doc.stats || null,
        wCur: doc.wCur || 0, sCur: doc.sCur || 0, crits: Array.isArray(doc.crits) ? doc.crits.slice() : [], critMod: doc.critMod || 0 };
      return { rec, it, sid, doc, owner: doc.owner === tv.me, key: 'scomp:' + sid };
    }
    const rec = (state.companions || []).find(r => r.id === b.dataset.compId);
    const it = rec && Engine.getGear(rec.itemKey);
    return it ? { rec, it, key: rec.id } : null;
  }
  // Everything of the owner's a companion was carrying goes back to the pack.
  function returnKit(rec) {
    for (const e of (rec && Array.isArray(rec.kit) ? rec.kit : [])) {
      if (!e || e.src !== 'own') continue;
      const bag = playBag(e.cat);
      const line = bag[e.key] || (bag[e.key] = { qty: 0 });
      line.qty = (line.qty || 0) + 1;
      tidyPlayLine(e.cat, e.key);
    }
    // Typed-in lines stay with the companion; only the owner's things come back.
    if (rec && Array.isArray(rec.kit)) rec.kit = rec.kit.filter(e => e && e.src !== 'own');
  }
  // The "Change equipment" bench on the owner's companion card.
  function compKitAct(b) {
    const s = findComp(b);
    if (!s || s.sid) return;
    const rec = s.rec, act = b.dataset.compKit;
    if (!Array.isArray(rec.kit)) rec.kit = [];
    const form = b.closest('[data-kit-form]');
    const val = k => { const el = form && form.querySelector(`[data-kit-in="${k}"]`); return el ? String(el.value || '').trim() : ''; };
    const takeBack = e => {
      if (e.src === 'own') {
        const bag = playBag(e.cat);
        const line = bag[e.key] || (bag[e.key] = { qty: 0 });
        line.qty = (line.qty || 0) + 1;
        tidyPlayLine(e.cat, e.key);
      }
      rec.kit = rec.kit.filter(x => x.id !== e.id);
    };
    if (act === 'give') {
      const [cat, ...rest] = val('give').split(':');
      const key = rest.join(':');
      const m = key && Engine.mergedLine(state, cat, key);
      if (!m || m.qty < 1 || !Engine.getItem(cat, key)) return;
      if (rec.kit.length >= 20) { askNotice('A companion can carry up to 20 extra things here.'); return; }
      // One suit of armor at a time: the old one comes back to you.
      if (cat === 'armor') rec.kit.filter(e => e.src === 'own' && e.cat === 'armor').forEach(takeBack);
      const bag = playBag(cat);
      const line = bag[key] || (bag[key] = { qty: 0 });
      line.qty = (line.qty || 0) - 1;
      const after = Engine.mergedLine(state, cat, key);
      if (after && !after.qty && after.equip) line.equip = false;
      tidyPlayLine(cat, key);
      pruneSets();
      rec.kit.push({ id: genId(), src: 'own', cat, key });
      Sound.play('ignite');
    } else if (act === 'take' || act === 'del') {
      const e = rec.kit.find(x => x.id === b.dataset.id);
      if (!e) return;
      takeBack(e);
      Sound.play('retract');
    } else if (act === 'off' || act === 'on') {
      const k = b.dataset.kind === 'g' ? 'g' : 'w', name = b.dataset.name || '';
      if (!rec.stockOff || typeof rec.stockOff !== 'object') rec.stockOff = { w: [], g: [] };
      const list = (rec.stockOff[k] || []).filter(n => n !== name);
      if (act === 'off') list.push(name);
      rec.stockOff[k] = list.slice(0, 20);
      Sound.play('toggle');
    } else if (act === 'addw') {
      const name = val('wname');
      if (!name) { askNotice('Give the weapon a name.'); return; }
      if (rec.kit.length >= 20) { askNotice('A companion can carry up to 20 extra things here.'); return; }
      const num = (v, lo, hi) => (v === '' ? null : Math.max(lo, Math.min(hi, Math.round(+v) || 0)));
      rec.kit.push({ id: genId(), src: 'custom', cat: 'weapon', name: name.slice(0, 60), skill: val('wskill'), range: val('wrange'),
        dmg: num(val('wdmg'), 0, 99), crit: num(val('wcrit'), 1, 6), qualities: val('wqual').slice(0, 160) });
      Sound.play('ignite');
    } else if (act === 'addg') {
      const name = val('gname');
      if (!name) { askNotice('Say what the item is.'); return; }
      if (rec.kit.length >= 20) { askNotice('A companion can carry up to 20 extra things here.'); return; }
      rec.kit.push({ id: genId(), src: 'custom', cat: 'gear', name: name.slice(0, 160) });
      Sound.play('ignite');
    } else return;
    if (s.gm) { s.commit(); return; }
    pruneSellLocks();
    saveState(); render();
  }
  function commitComp(s) {
    if (s.gm) { s.commit(); return; }
    if (!s.sid) { saveState(); render(); return; }
    const live = {};
    Cloud.COMP_LIVE.forEach(k => { live[k] = k in s.rec && s.rec[k] !== undefined ? s.rec[k] : null; });
    Cloud.table.compLive(s.sid, live).catch(err => askNotice((err && err.message) || String(err)));
  }
  function initCompanionStats() {
    // The "Change equipment" fold stays open through the redraw each change makes.
    document.addEventListener('toggle', e => {
      const d = e.target;
      if (!d || !d.matches || !d.matches('details.cstat-kit[data-kit-key]')) return;
      if (d.open) Sheet.compKitOpen.add(d.dataset.kitKey); else Sheet.compKitOpen.delete(d.dataset.kitKey);
    }, true);
    document.addEventListener('click', e => {
      const dm = e.target.closest('[data-comp-dmg]');
      if (dm) {
        const s = findComp(dm);
        const st = s && Sheet.companionStats(s.rec);
        if (!st) return;
        const key = dm.dataset.compDmg === 's' ? 'sCur' : 'wCur';
        const max = key === 'sCur' ? (+st.strain || 0) : (+st.wounds || 1);
        const cur = Math.max(0, Math.min(max + 1, +s.rec[key] || 0));
        const next = Math.max(0, Math.min(max + 1, cur + (+dm.dataset.d || 0)));
        if (next === cur) return;
        s.rec[key] = next;
        Sound.play(cur <= max && next > max ? 'alarm' : next > cur ? 'hit' : 'heal');
        commitComp(s);
        return;
      }
      const cb = e.target.closest('[data-comp-crit]');
      if (cb) {
        const s = findComp(cb);
        if (!s) return;
        const rec = s.rec;
        if (!Array.isArray(rec.crits)) rec.crits = [];
        const act = cb.dataset.compCrit;
        const row = roll => (SW.criticalInjuries || []).find(r => roll >= r.min && roll <= r.max);
        if (act === 'roll' || act === 'add') {
          let roll;
          if (act === 'add') {
            const inp = cb.parentElement.querySelector('[data-comp-crit-in]');
            roll = Math.round(+(inp && inp.value));
            if (!(roll >= 1 && roll <= 300)) { askNotice('Enter the rolled result, a number from 1 to 300.'); return; }
          } else {
            roll = 1 + Math.floor(Math.random() * 100) + rec.crits.length * 10 + Math.max(0, Math.min(100, Number(rec.critMod) || 0));
          }
          if (rec.crits.length >= 30) { askNotice('A companion can hold up to 30 Critical Injuries here.'); return; }
          rec.crits.push({ id: genId(), roll });
          const r = row(roll);
          Sound.play(r && r.sev >= 3 ? 'alarm' : 'hit');
        } else if (act === 'mod') {
          rec.critMod = Math.max(0, Math.min(100, (Number(rec.critMod) || 0) + (+cb.dataset.d || 0)));
          Sound.play('toggle');
        } else if (act === 'fix') {
          rec.crits = rec.crits.filter(c => c.id !== cb.dataset.id);
          Sound.play('heal');
        } else return;
        commitComp(s);
        return;
      }
      const kb = e.target.closest('[data-comp-kit]');
      if (kb) { compKitAct(kb); return; }
      const ed = e.target.closest('[data-comp-edit]');
      if (!ed) return;
      const s = findComp(ed);
      if (!s) return;
      const act = ed.dataset.compEdit;
      if (act === 'open') { Sheet.compEditing.add(s.key); render(); return; }
      if (act === 'cancel') { Sheet.compEditing.delete(s.key); render(); return; }
      if (act === 'reset') {
        delete s.rec.stats;
        Sheet.compEditing.delete(s.key);
        Sound.play('retract');
        commitComp(s);
        return;
      }
      if (act !== 'save') return;
      const form = ed.closest('[data-cs-form]');
      const next = form && Sheet.readCompEditor(form, Sheet.companionStats(s.rec));
      if (!next) return;
      if (s.sid) {
        if (s.owner) return;
        const name = String(s.rec.nickname || s.it.name);
        // Say what would change, so the owner can answer without opening it.
        const was = Sheet.cleanCompStats(Sheet.companionStats(s.rec)) || {};
        const LAB = { br: 'Brawn', ag: 'Agility', int: 'Intellect', cun: 'Cunning', will: 'Willpower', pr: 'Presence',
          soak: 'Soak', wounds: 'Wounds', strain: 'Strain', defM: 'Melee defense', defR: 'Ranged defense', silhouette: 'Silhouette', tier: 'Type' };
        const diffs = [];
        Object.keys(LAB).forEach(k => {
          const a = ['br', 'ag', 'int', 'cun', 'will', 'pr'].includes(k) ? (was.ch || {})[k] : was[k];
          const b = ['br', 'ag', 'int', 'cun', 'will', 'pr'].includes(k) ? (next.ch || {})[k] : next[k];
          if (a !== b) diffs.push(`${LAB[k]} ${a == null ? '-' : a}→${b == null ? '-' : b}`);
        });
        const list = l => (l || []).map(([n, r]) => r == null ? n : n + ' ' + r).join(', ') || 'none';
        if (list(was.skills) !== list(next.skills)) diffs.push('Skills: ' + list(next.skills));
        if (list(was.talents) !== list(next.talents)) diffs.push('Talents: ' + list(next.talents));
        if (JSON.stringify(was.abilities || []) !== JSON.stringify(next.abilities || [])) diffs.push('Abilities changed');
        if (!diffs.length) { askNotice('Nothing has changed.'); return; }
        Cloud.table.ask('companion', s.sid, { stats: next }, `change ${name.slice(0, 30)}: ${diffs.join('; ')}`.slice(0, 120))
          .then(() => { Sheet.compEditing.delete(s.key); askNotice('Sent. It changes when the owner (or the GM) allows it.'); render(); })
          .catch(err => askNotice((err && err.message) || String(err)));
        return;
      }
      // The same as the book is no change at all.
      const book = (SW.companionStats || {})[s.rec.itemKey];
      if (book && JSON.stringify(Sheet.cleanCompStats(book)) === JSON.stringify(next)) delete s.rec.stats;
      else s.rec.stats = next;
      Sheet.compEditing.delete(s.key);
      Sound.play('ignite');
      commitComp(s);
    });
  }

  // ── Init ──────────────────────────────────────────────────────────────────
  // The ship a card's button is about: one of this character's (named by
  // data-fleet-id or data-fleet-key), or one shared at the table (named by
  // data-shared-ship), as an editable copy. commitShip() saves the change:
  // to this device, or for a shared ship, to the table.
  function findShip(b) {
    const sid = b.dataset.sharedShip;
    if (sid) {
      const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
      const doc = tv && tv.table && (tv.shared.vehicles || []).find(x => x.id === sid);
      const v = doc && Engine.getVehicle(doc.key);
      return v ? { entry: JSON.parse(JSON.stringify(doc)), v, sid, doc, owner: doc.owner === tv.me } : null;
    }
    const id = b.dataset.fleetId || null;
    const entry = id ? (state.playVehicles || []).find(x => x.id === id) : ownedVehicle(b.dataset.fleetKey);
    const v = entry && Engine.getVehicle(entry.key);
    return v ? { entry, v } : null;
  }
  function commitShip(s) {
    if (!s.sid) { saveState(); render(); return; }
    const live = {};
    Cloud.SHIP_LIVE.forEach(k => { live[k] = k in s.entry && s.entry[k] !== undefined ? s.entry[k] : null; });
    Cloud.table.shipLive(s.sid, live).catch(err => askNotice((err && err.message) || String(err)));
  }
  function initShipDamage() {
    // A ship card's Ship's turn box (Sheet.shipTurnHtml): the station tab,
    // the ship's speed, and the target's silhouette and speed. They are this
    // device's view of the fight, kept by Sheet.shipUi, not saved on the ship.
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-ship-ui]');
      if (!b || b.disabled) return;
      const id = b.dataset.shipUi, f = b.dataset.st;
      const ui = Sheet.shipUi(id);
      const s = findShip(b);
      if (f === 'tab') {
        Sheet.shipUi(id, { tab: b.dataset.v });
        setTimeout(() => droidSay('ship-' + b.dataset.v, 0.6), 500);
      }
      else if (f === 'speed') {
        const max = s ? (s.v.speed | 0) : 9;
        const cur = ui.speed == null ? max : ui.speed;
        Sheet.shipUi(id, { speed: Math.max(0, Math.min(max, cur + (+b.dataset.d || 0))) });
      } else if (f === 'tSil' || f === 'tSpeed') {
        const top = f === 'tSil' ? 10 : 6;
        const cur = ui[f] == null ? (f === 'tSil' ? (s ? s.v.silhouette | 0 : 3) : (s ? s.v.speed | 0 : 3)) : ui[f] + (+b.dataset.d || 0);
        Sheet.shipUi(id, { [f]: Math.max(0, Math.min(top, cur)) });
      } else return;
      Sound.play('tab');
      render();
    });
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-ship-dmg]');
      if (!b) return;
      const s = findShip(b);
      if (!s) return;
      const { entry, v } = s;
      const key = b.dataset.shipDmg === 'ss' ? 'ssCur' : 'htCur';
      const max = Number(key === 'ssCur' ? v.systemStrain : v.hullTrauma) || 0;
      const cur = Math.max(0, Math.min(max + 1, entry[key] || 0));
      const next = Math.max(0, Math.min(max + 1, cur + (+b.dataset.d || 0)));
      if (next === cur) return;
      entry[key] = next;
      Sound.play(cur <= max && next > max ? 'alarm' : next > cur ? 'hit' : 'heal');
      if (next > cur) setTimeout(() => droidSay('shiphit', 0.5), 900);
      commitShip(s);
    });
  }

  // Angle Deflector Shields on a ship's schematic (Sheet.shipSchematic): tap
  // a zone to draw a point from it, then the zone to send it to. One point a
  // go, as the maneuver allows; a zone holds 4 at most. The chosen zone is
  // marked on the drawing itself, so a redraw simply forgets it.
  function initShipShields() {
    const HINT = 'Tap a shield to draw a point from it, then the shield to send it to.';
    const say = (svg, text) => {
      const card = svg.closest('.sveh-card');
      const h = card && card.querySelector('[data-shield-hint]');
      if (h) h.textContent = text;
    };
    const clear = svg => {
      svg.classList.remove('picking');
      svg.querySelectorAll('.ship-zone').forEach(g => g.classList.remove('src', 'can'));
    };
    const shipOf = findShip;
    document.addEventListener('click', e => {
      const rs = e.target.closest('[data-ship-shield-reset]');
      if (rs) {
        const s = shipOf(rs);
        if (!s) return;
        delete s.entry.shields;
        Sound.play('retract');
        commitShip(s);
        return;
      }
      const z = e.target.closest('[data-ship-shield]');
      if (!z) return;
      const s = shipOf(z);
      const svg = z.closest('.ship-schematic');
      if (!s || !svg) return;
      const sh = Sheet.shipShields(s.v, s.entry);
      const zone = +z.dataset.shipShield;
      const srcEl = svg.querySelector('.ship-zone.src');
      if (!srcEl) {
        if (!sh.cur[zone]) { say(svg, 'That shield has no points to draw from. Tap one that does.'); return; }
        svg.classList.add('picking');
        svg.querySelectorAll('.ship-zone').forEach(g => {
          const i = +g.dataset.zone;
          g.classList.toggle('src', i === zone);
          g.classList.toggle('can', i !== zone && sh.has[i] && sh.cur[i] < 4);
        });
        say(svg, 'Now tap the shield to send the point to. Tap the same one again to cancel.');
        Sound.play('tab');
        return;
      }
      const from = +srcEl.dataset.zone;
      if (from === zone) { clear(svg); say(svg, HINT); return; }
      if (sh.cur[zone] >= 4) { say(svg, 'A shield zone holds 4 points at most. Pick another.'); return; }
      const next = sh.cur.slice();
      next[from]--; next[zone]++;
      if (next.every((n, i) => n === sh.base[i])) delete s.entry.shields; else s.entry.shields = next;
      Sound.play('ignite');
      commitShip(s);
    });
    // The zones are drawn shapes, so Enter and Space have to be given to them.
    document.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const z = e.target.closest && e.target.closest('[data-ship-shield]');
      if (!z) return;
      e.preventDefault();
      z.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }

  // The damage report on a ship card: roll or enter a Critical Hit, set the
  // weapon's extra, and mark one repaired. Crew names are saved as they are
  // typed (no redraw, so the field keeps focus).
  function initShipCrits() {
    const shipOf = findShip;
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-ship-crit]');
      if (!b) return;
      const s = shipOf(b);
      if (!s) return;
      const en = s.entry;
      if (!Array.isArray(en.crits)) en.crits = [];
      const act = b.dataset.shipCrit;
      const row = roll => (SW.criticalHits || []).find(r => roll >= r.min && roll <= r.max);
      if (act === 'roll' || act === 'add') {
        let roll;
        if (act === 'add') {
          const inp = b.parentElement.querySelector('[data-ship-crit-in]');
          roll = Math.round(+(inp && inp.value));
          if (!(roll >= 1 && roll <= 300)) { askNotice('Enter the rolled result, a number from 1 to 300.'); return; }
        } else {
          roll = 1 + Math.floor(Math.random() * 100) + en.crits.length * 10 + Math.max(0, Math.min(100, Number(en.critMod) || 0));
        }
        if (en.crits.length >= 30) { askNotice('A ship can hold up to 30 Critical Hits here.'); return; }
        en.crits.push({ id: genId(), roll });
        const r = row(roll);
        Sound.play(r && r.sev >= 3 ? 'alarm' : 'hit');
      } else if (act === 'mod') {
        en.critMod = Math.max(0, Math.min(100, (Number(en.critMod) || 0) + (+b.dataset.d || 0)));
        Sound.play('toggle');
      } else if (act === 'fix') {
        en.crits = en.crits.filter(c => c.id !== b.dataset.id);
        Sound.play('heal');
      } else return;
      commitShip(s);
    });
    // A crew seat on a shared ship, picked from the table.
    document.addEventListener('change', e => {
      const sel = e.target.closest && e.target.closest('[data-seat]');
      if (!sel) return;
      Cloud.table.seat(sel.dataset.sharedShip, sel.dataset.seat, sel.value)
        .then(() => Sound.play('toggle'))
        .catch(err => { askNotice((err && err.message) || String(err)); render(); });
    });
    document.addEventListener('input', e => {
      const f = e.target.closest && e.target.closest('[data-crew]');
      if (!f) return;
      const s = shipOf(f);
      if (!s) return;
      if (!s.entry.crew || typeof s.entry.crew !== 'object') s.entry.crew = {};
      const who = f.value.slice(0, 40);
      if (who.trim()) s.entry.crew[f.dataset.crew] = who; else delete s.entry.crew[f.dataset.crew];
      const me = (state.name || '').trim().toLowerCase();
      const st = f.closest('.crew-st');
      if (st) st.classList.toggle('you', !!me && who.trim().toLowerCase() === me);
      saveState();
    });
  }

  function initVehicleChoices() {
    // The Profile's holo portrait: a picture picked from the device.
    document.addEventListener('change', e => {
      const pick = e.target.closest('[data-portrait-file]');
      if (!pick || !pick.files || !pick.files[0]) return;
      const file = pick.files[0];
      pick.value = '';
      if (!/^image\//.test(file.type || 'image/')) { askNotice('That file is not a picture.'); return; }
      shrinkPicture(file).then(data => {
        state.portrait = data;
        saveState();
        render();
        Sound.play('comm');
      }).catch(() => askNotice('That picture could not be read. Try a JPEG or PNG.'));
    });
    document.addEventListener('change', e => {
      const sel = e.target.closest('[data-veh-choice]');
      if (!sel) return;
      // A shared ship: its owner refits it on their own copy; anyone else asks.
      if (sel.dataset.sharedShip) {
        const s = findShip(sel);
        if (!s) return;
        const choices = Object.assign({}, s.doc.weaponChoices, { [sel.dataset.vehChoice]: +sel.value });
        if (s.owner) {
          const mine = (state.playVehicles || []).find(x => x.id === s.doc.entryId) || ownedVehicle(s.doc.entryId);
          if (mine) { mine.weaponChoices = choices; saveState(); Cloud.table.publishShares(); render(); }
          return;
        }
        const label = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : 'another weapon';
        Cloud.table.ask('vehicle', s.sid, { weaponChoices: choices }, `Refit ${s.doc.nickname || s.v.name} with ${label}`)
          .then(() => askNotice('Sent to the owner. The refit happens when they allow it.'))
          .catch(err => askNotice(err.message));
        render();
        return;
      }
      const id = sel.dataset.fleetId || null;
      const entry = id ? (state.playVehicles || []).find(x => x.id === id) : ownedVehicle(sel.dataset.fleetKey);
      if (!entry) return;
      entry.weaponChoices = Object.assign({}, entry.weaponChoices, { [sel.dataset.vehChoice]: +sel.value });
      saveState();
      render();
    });
  }

  function init() {
    initTheme();
    applyFx();
    initHeaderFolds();
    initViewMode();
    initTooltipDismiss();
    // The dice tray names talents a check can use; a tap shows what they do.
    const tray = document.getElementById('dc-console');
    if (tray) initTipListeners(tray);
    initVehicleChoices();
    initShipDamage();
    initShipShields();
    initShipCrits();
    initCompanionStats();
    initGm();
    initMap();
    initJobs();
    initCloud();
    initDiceApply();
    loadRouting();   // before loadState, so the first render already has it
    loadState();
    // The mode preference (device-level) and the autosaved step (character-
    // level) are stored separately, so boot can land on a step the current
    // mode's strip does not offer; self-heal to the Sheet when that happens.
    ensurePlayStepValid();
    // Nothing to pick up where it was left: start at Home, not in Creation.
    _home = !canResume();
    $('#home').addEventListener('click', homeAct);
    for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = SW.icon(el.dataset.icon, 'table-icon');
    $('#btn-next').addEventListener('click', next);
    $('#btn-back').addEventListener('click', back);
    $('#btn-settings').addEventListener('click', openThemePanel);
    initBackNav();
    // Aurebesh ornament: panel titles get their own words repeated beneath
    // them in Aurebesh (drawn by CSS from data-aure; see style.css). Titles
    // are re-rendered from many places, so an observer tags each new one
    // instead of every render path having to remember to.
    {
      const tagTitles = () => {
        for (const el of document.querySelectorAll('.sheet-panel-title:not([data-aure]), .cart-section-title:not([data-aure])')) {
          // The title proper is the element's own text; counts and hints sit in child spans.
          let t = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ');
          if (!t.trim()) {
            // No text of its own: use the first child that is not a control
            // (so Contacts does not pick up its "+ Add" button).
            const first = [...el.children].find(c => !c.matches('button, input, select, .card-chev'));
            t = first ? first.textContent : el.textContent;
          }
          el.dataset.aure = t.replace(/[^A-Za-z0-9 &'-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
        }
        // A panel title that opens and closes its panel wears the fold
        // underline on its own words (.fold-lbl), not on its counts, rules
        // link or chevron. Marking one changes the page, which brings this
        // back once more to find nothing left to do.
        for (const el of document.querySelectorAll('.sheet-panel-title:not([data-fold])')) {
          if (!el.querySelector(':scope > .card-chev')) continue;
          el.dataset.fold = '';
          const words = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
          if (words) {
            const s = document.createElement('span');
            s.className = 'fold-lbl';
            s.textContent = words.textContent.replace(/\s+/g, ' ').trim();
            words.replaceWith(s, ' ');
          } else {
            const own = el.querySelector(':scope > span:not([class])');
            if (own) own.classList.add('fold-lbl');
          }
        }
      };
      let queued = false;
      new MutationObserver(() => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; tagTitles(); });
      }).observe($('#step-content'), { childList: true, subtree: true });
    }
    // The settings data port runs its unlock animation once when hovered,
    // clicked or tapped (see "data port" in style.css). A run already under
    // way is left to finish rather than restarted. The rings and the glow are
    // separate animations of equal length; the glow's end marks the finish.
    {
      const sb = $('#btn-settings');
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      const spin = () => { if (!reduced.matches) sb.classList.add('spin'); };
      sb.addEventListener('pointerenter', spin);
      sb.addEventListener('click', () => { spin(); Sound.play('port'); });
      sb.addEventListener('animationend', e => { if (e.animationName === 'port-open') sb.classList.remove('spin'); });
    }
    $('#progress-steps').addEventListener('click', e => {
      const el = e.target.closest('.progress-step');
      if (el) jumpToStep(+el.dataset.step);
    });
    // Creation's bench: the rail, its narrow-screen counter, and the draft.
    $('#create-rail').addEventListener('click', e => {
      const el = e.target.closest('.rail-step');
      if (!el) return;
      setBenchOpen(null);
      jumpToStep(+el.dataset.step);
    });
    $('#create-stepper').addEventListener('click', () => setBenchOpen(document.body.classList.contains('rail-open') ? null : 'rail'));
    $('#btn-draft').addEventListener('click', () => setBenchOpen(document.body.classList.contains('draft-open') ? null : 'draft'));
    $('#create-draft').addEventListener('click', e => {
      if (e.target.closest('[data-draft-close]')) { setBenchOpen(null); return; }
      const el = e.target.closest('[data-draft-step]');
      if (el) { setBenchOpen(null); jumpToStep(+el.dataset.draftStep); }
    });
    document.addEventListener('click', e => {
      if (document.body.classList.contains('rail-open') && !e.target.closest('#create-rail, #create-stepper')) setBenchOpen(null);
      else if (document.body.classList.contains('draft-open') && !e.target.closest('#create-draft, #btn-draft')) setBenchOpen(null);
    });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      setBenchOpen(null);
    });
    // The rail and draft stick just under the header, whatever its height.
    if (typeof ResizeObserver === 'function') {
      const top = $('#sticky-top');
      new ResizeObserver(() => document.documentElement.style.setProperty('--sticky-h', top.offsetHeight + 'px')).observe(top);
    }
    // A new HoloNet count redraws the phone bar (only when it changes).
    let _hnShown = '';
    document.addEventListener('holonet-badge', () => {
      const n = hnUnread();
      if (n === _hnShown) return;
      _hnShown = n;
      if (getPlayMode() !== 'creation') { renderMobileNav(); if (_mnavOpen) $('#mobile-nav').classList.add('open'); }
    });
    $('#mobile-nav').addEventListener('click', e => {
      const t = e.target.closest('[data-mnav],[data-mnav-step]');
      if (!t) return;
      if (t.dataset.mnavStep !== undefined) { setMobileNavOpen(false); jumpToStep(+t.dataset.mnavStep); return; }
      const act = t.dataset.mnav;
      if (act === 'toggle') setMobileNavOpen(!_mnavOpen);
      else if (act === 'close') setMobileNavOpen(false);
      else if (act === 'settings') { setMobileNavOpen(false); openThemePanel(); }
      else if (act === 'holonet' || act === 'table') { setMobileNavOpen(false); const b = $('#btn-' + act); if (b) b.click(); }
      else if (act === 'dice') {
        // The tray normally lives on the Sheet and Crafting tabs; asking for it
        // from the menu shows it on whichever tab is open (until you leave it).
        // Tapping it while the tray is showing hides the tray instead.
        setMobileNavOpen(false);
        if (typeof Dice === 'undefined') return;
        if (Dice.isOpen()) { Dice.close(); document.body.classList.remove('dc-anywhere'); }
        else { document.body.classList.add('dc-anywhere'); Dice.open(); }
      }
    });
    // Play mode's mobile swipe: dragging the content area left/right previews
    // the neighboring play tab and commits once the drag crosses a threshold,
    // like a native swipeable pager. Sequence per gesture:
    //   1. touchstart arms tracking (gated on Play mode, and not starting in
    //      a text field, so text selection is never hijacked).
    //   2. The first move past a small deadzone decides the gesture's AXIS
    //      only: mostly-vertical, or aimed at a horizontally scrollable child
    //      (e.g. the Talent Tree) that still has room to scroll that way,
    //      defers to native scrolling untouched; mostly-horizontal locks
    //      into "swipe" and follows the finger 1:1 (transform, no
    //      transition) plus shows the indicator pill.
    //   3. Direction is NOT locked with the axis: which neighbor is being
    //      approached is recomputed from the live, signed drag distance on
    //      every move (matching how native swipeable pagers behave), so
    //      reversing past the start point re-targets the other neighbor
    //      instead of freezing the first direction chosen (which could
    //      otherwise commit to the wrong tab on a large reversal).
    //   4. touchend/touchcancel either finishes the slide and commits the
    //      real tab change (past threshold, in whichever direction the drag
    //      actually ended) or eases back to rest (short of it) - never a
    //      hard, instant snap either way.
    const stepContentEl = $('#step-content');
    let _touchActive = false, _touchStartX = 0, _touchStartY = 0;
    let _axisLocked = null;   // null | 'swipe' | 'scroll'
    let _shownDir = 0;        // -1 | 1 | 0; which neighbor the indicator currently names
    let _swipeThreshold = 0;
    // True from the moment a commit/snap-back settle animation starts until
    // its deferred swipeChangeTab (or cleanup) actually runs. The real tab
    // change only happens once that timeout fires, reading state.step fresh
    // at that moment - so a second gesture started (and released) *before*
    // it fires would compute its own direction against the still-stale
    // state.step and could resolve against the wrong tab once both delayed
    // callbacks eventually run. Block a new gesture from arming until the
    // previous one has actually settled, same as native swipeable pagers
    // ignore new touch input mid-page-transition.
    let _swipeAnimating = false;

    function armStepContent() {
      stepContentEl.style.willChange = 'transform';
      document.body.classList.add('swiping-tabs');
    }
    function disarmStepContent() {
      stepContentEl.style.willChange = '';
      document.body.classList.remove('swiping-tabs');
    }
    // dir/committed reflect the gesture's state AT RELEASE, not whatever was
    // last shown mid-drag, so a reversed gesture always settles correctly.
    // Also captures which tab was current at release time: the real state.step
    // change is deferred until this animation finishes, so if a direct tap on
    // the tab strip navigates elsewhere during that window, this gesture's
    // shift must not stomp it back to a tab the user didn't choose.
    function settleSwipe(dir, committed) {
      const fromId = STEPS[state.step] && STEPS[state.step].id;
      _swipeAnimating = true;
      const w = stepContentEl.clientWidth || 1;
      stepContentEl.style.transition = committed ? 'transform 0.18s ease-in' : 'transform 0.22s cubic-bezier(0.2,0.8,0.2,1)';
      stepContentEl.style.transform = committed ? `translateX(${dir === 1 ? -w : w}px)` : 'translateX(0)';
      hideSwipeIndicator();
      setTimeout(() => {
        stepContentEl.style.transition = '';
        stepContentEl.style.transform = '';
        disarmStepContent();
        _swipeAnimating = false;
        const stillOnFromTab = STEPS[state.step] && STEPS[state.step].id === fromId;
        if (committed && stillOnFromTab) swipeChangeTab(dir);
      }, committed ? 180 : 220);
    }

    stepContentEl.addEventListener('touchstart', e => {
      // A new touch arriving mid-swipe (e.g. a second finger touching down
      // before the first lifts) would otherwise strand the drag transform,
      // indicator, and body class with no cleanup and no commit - abandon
      // that gesture cleanly first.
      if (_axisLocked === 'swipe') settleSwipe(_shownDir || 1, false);
      _touchActive = !_swipeAnimating && fxOn('swipe') && getPlayMode() !== 'creation' && e.touches.length === 1 &&
        !e.target.closest('input, textarea, select, .smap');
      _axisLocked = null;
      _shownDir = 0;
      if (!_touchActive) return;
      _touchStartX = e.touches[0].clientX;
      _touchStartY = e.touches[0].clientY;
      _swipeThreshold = Math.max(90, stepContentEl.clientWidth * 0.3);
    }, { passive: true });

    stepContentEl.addEventListener('touchmove', e => {
      if (!_touchActive) return;
      const t = e.touches[0];
      const dx = t.clientX - _touchStartX;
      const dy = t.clientY - _touchStartY;
      if (_axisLocked === null) {
        // Deliberately generous: once this locks to 'swipe' the very same
        // move calls preventDefault(), which (per the touch-event spec)
        // suppresses the synthetic click for the whole gesture - so an
        // ordinary tap that jitters sideways must not cross this before its
        // touchend, or the tap's own click is silently eaten.
        if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;   // too small to call yet
        if (Math.abs(dy) > Math.abs(dx) * 1.2) { _axisLocked = 'scroll'; return; }
        const initialDir = dx < 0 ? 1 : -1;
        let blocked = false;
        for (let el = e.target; el && el !== stepContentEl; el = el.parentElement) {
          if (el.scrollWidth <= el.clientWidth) continue;
          const canScrollMore = initialDir === 1 ? el.scrollLeft < el.scrollWidth - el.clientWidth - 1 : el.scrollLeft > 1;
          if (canScrollMore) { blocked = true; break; }
        }
        if (blocked) { _axisLocked = 'scroll'; return; }
        _axisLocked = 'swipe';
        armStepContent();
        stepContentEl.style.transition = 'none';
      }
      if (_axisLocked !== 'swipe') return;
      e.preventDefault();   // claimed as a tab-swipe; stop the page scrolling under it
      // Live direction: whichever way the drag currently points, not whatever
      // it pointed at first. Falls through to a damped rubber-band with no
      // indicator when that direction has no neighbor (already at that edge).
      const dir = dx < 0 ? 1 : dx > 0 ? -1 : _shownDir;
      const neighbor = dir && playNeighborStep(dir);
      const w = stepContentEl.clientWidth || 1;
      if (neighbor) {
        if (dir !== _shownDir) { _shownDir = dir; showSwipeIndicator(dir); }
        const clamped = Math.max(-w, Math.min(w, dx));
        stepContentEl.style.transform = `translateX(${clamped}px)`;
        updateSwipeIndicator(Math.abs(dx) / _swipeThreshold);
      } else {
        if (_shownDir !== 0) { _shownDir = 0; hideSwipeIndicator(); }
        stepContentEl.style.transform = `translateX(${dx * 0.3}px)`;
      }
    }, { passive: false });

    // Both of these clear _axisLocked on the way out. touchstart's "abandon a
    // gesture still in flight" branch keys off it being 'swipe', and it is only
    // ever reset further down that same handler - after that branch has already
    // run and after _touchActive has been computed. So a lock left behind by a
    // finished gesture made the NEXT touchstart abandon a gesture that was not
    // in flight, which set _swipeAnimating and therefore armed _touchActive to
    // false: every second swipe was silently swallowed.
    stepContentEl.addEventListener('touchend', e => {
      if (!_touchActive) return;
      _touchActive = false;
      if (_axisLocked !== 'swipe') { _axisLocked = null; return; }
      const t = e.changedTouches[0];
      const dx = t.clientX - _touchStartX;
      const dir = dx < 0 ? 1 : dx > 0 ? -1 : 0;
      const neighbor = dir && playNeighborStep(dir);
      settleSwipe(dir || 1, !!neighbor && Math.abs(dx) >= _swipeThreshold);
      _axisLocked = null;
    }, { passive: true });

    stepContentEl.addEventListener('touchcancel', () => {
      _touchActive = false;
      if (_axisLocked === 'swipe') settleSwipe(1, false);
      _axisLocked = null;
    }, { passive: true });
    // Play mode's deposit/withdraw (credits) and add/remove (XP) controls.
    // Bound once on the persistent header bars; renderHeaderCredits/Xp only
    // ever replace their innerHTML, so the delegated listener survives.
    initLedger();
    let fpResize = 0;
    window.addEventListener('resize', () => {
      clearTimeout(fpResize);
      fpResize = setTimeout(() => { if (document.querySelector('#step-content .fp-grid')) drawFpLinks(); }, 150);
    });
    // Editable weapon nickname on the sheet (no re-render so focus is kept).
    $('#step-content').addEventListener('input', e => {
      const wpn = e.target.closest('[data-wpn-key]');
      if (wpn) {
        const key = wpn.dataset.wpnKey;
        if (!mergedQty('weapon', key)) return;   // only annotate an owned weapon
        if (getPlayMode() === 'play') {
          // Play elections supersede creation ones: rename on the play layer.
          playSetNickname('weapon', key, wpn.value);
        } else {
          const bag = state.equipment && state.equipment.weapon;
          if (!bag || !bag[key]) return;
          bag[key].nickname = wpn.value;
          saveState();
        }
        return;
      }
      // The Obligation detail textarea on the sheet (Duty/Morality have no
      // equivalent freeform field to edit). No re-render, so focus is kept.
      const oms = e.target.closest('[data-oms-field="obligation-detail"]');
      if (oms) {
        state.obligation.detail = oms.value; saveState();
        // Keep the closed panel's one-line preview in step with the text.
        const prev = oms.closest('.oms-panel') && oms.closest('.oms-panel').querySelector('.oms-preview');
        if (prev) prev.innerHTML = Sheet.notesPreview(oms.value, 'No description yet');
        return;
      }
      // The opening crawl's title and story. The summary line follows the title.
      const cw = e.target.closest('[data-crawl-field]');
      if (cw) {
        if (!state.crawl || typeof state.crawl !== 'object') state.crawl = { title: '', text: '' };
        state.crawl[cw.dataset.crawlField === 'title' ? 'title' : 'text'] = cw.value;
        saveState();
        const nm = cw.closest('.crawl-panel') && cw.closest('.crawl-panel').querySelector('.crawl-name');
        if (nm) nm.textContent = Sheet.crawlContent(state).title;
        return;
      }
      // Play mode's Notes textarea.
      const notes = e.target.closest('[data-notes]');
      if (notes) {
        state.notes = notes.value; saveState();
        // Keep the closed panel's one-line preview in step with the notes.
        const prev = notes.closest('.notes-panel') && notes.closest('.notes-panel').querySelector('.notes-preview');
        if (prev) prev.innerHTML = Sheet.notesPreview(notes.value);
        return;
      }
      // Play mode's Contacts list: a name or note field within a contact row.
      const cf = e.target.closest('[data-contact-field]');
      if (cf) {
        const row = cf.closest('[data-contact-id]');
        const c = row && (state.contacts || []).find(x => x.id === row.dataset.contactId);
        if (c) { c[cf.dataset.contactField] = cf.value; saveState(); }
        // Keep the closed card's one-line preview in step with the note.
        const prev = cf.dataset.contactField === 'note' && row && row.querySelector('.contact-preview');
        if (prev) prev.innerHTML = cf.value.trim() ? esc(cf.value) : '<i>No notes yet</i>';
        return;
      }
    });
    // The part of each kind of card that opens and closes it when tapped.
    const CARD_BANNER = '.pf-card-bar, .sheet-panel-title, .talent-name, .sheet-eq-name, .wpn-head, .sveh-card-head, ' +
      '.ref-sec-title, .job-head, .contact-head, .craft-proj-head, .pg-row-head, .eq-row-head, .veh-row-head, .craft-name, [data-card-banner]';
    // Open or close one Talents & Abilities card. Sheet holds the open set, so
    // a card stays open through the redraws the trackers trigger; the class
    // and aria-expanded are flipped in place, so opening one redraws nothing.
    function flipTalentCard(card) {
      const open = Sheet.toggleCard(card.dataset.talentToggle);
      card.classList.toggle('open', open);
      // Its Source and Errata chips shut with it, so it opens fresh next time.
      if (!open) {
        Sheet.shutChips(card.dataset.talentToggle);
        card.querySelectorAll('[data-book-chip]').forEach(b => { b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); });
      }
      if (card.hasAttribute('role')) card.setAttribute('aria-expanded', String(open));
      // A card holding its own controls is worked by its chevron button.
      const chev = card.querySelector(':scope [data-card-chev]');
      if (chev && chev.closest('[data-talent-toggle]') === card) chev.setAttribute('aria-expanded', String(open));
    }
    // The cards are role="button", so Enter and Space work them from the
    // keyboard. Space would otherwise scroll the page as well.
    $('#step-content').addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest && e.target.closest('[data-talent-toggle]');
      if (!card || card !== e.target) return;
      e.preventDefault();
      flipTalentCard(card);
    });
    // Wound / strain trackers on the sheet (clamped to 0..threshold).
    // A Source or Errata chip, wherever it sits (a card, a tree's bottom sheet,
    // a talent's pop-out), opens where it stands. It runs first and stops
    // there, so the tap does not also open or close the card under it.
    document.addEventListener('click', e => {
      const book = e.target.closest && e.target.closest('[data-book-chip]');
      if (!book) return;
      e.stopPropagation();
      e.preventDefault();
      hideChipTip();
      const open = Sheet.toggleBook(book.dataset.bookChip);
      document.querySelectorAll('[data-book-chip]').forEach(b => {
        if (b.dataset.bookChip !== book.dataset.bookChip) return;
        b.classList.toggle('open', open);
        b.setAttribute('aria-expanded', String(open));
      });
      if (book.closest('#sw-tooltip')) refitTooltip();
    }, true);
    // With a mouse, resting on a shut chip shows the same words in a bubble
    // beside it. The bubble floats, so nothing on the page moves under the
    // pointer. Touch has no hover: there the tap does it.
    document.addEventListener('pointerover', e => {
      const chip = e.pointerType === 'mouse' && e.target.closest && e.target.closest('[data-book-chip]');
      if (chip && !chip.classList.contains('open')) showChipTip(chip); else hideChipTip();
    });
    document.addEventListener('scroll', hideChipTip, { capture: true, passive: true });
    $('#step-content').addEventListener('click', e => {
      // Tap an enhanced (green) stat value to reveal its "+N from talents" note.
      const enh = e.target.closest('[data-enhance]');
      if (enh) {
        const cell = enh.closest('.derived-cell, .strip-cell');
        if (cell) cell.classList.toggle('reveal-enhance');
        return;
      }
      // Tap a two-weapon set's name to expand/collapse its rules + weapon details.
      const dualToggle = e.target.closest('[data-dual-toggle]');
      if (dualToggle) {
        const card = dualToggle.closest('.wpn-card-dual');
        if (card) card.classList.toggle('expanded');
        return;
      }
      // An active talent's Use box (Sheet.talentUseBox).
      const tuBtn = e.target.closest('[data-tu]');
      if (tuBtn) { talentUse(tuBtn); return; }
      // The My turn panel (Sheet's turnBlock). A talent's "?" inside an
      // option only opens its description.
      const turnBtn = e.target.closest('[data-turn]');
      if (turnBtn && !e.target.closest('[data-tip-type]')) { turnAct(turnBtn); return; }
      // Talents & Abilities tabs: Active or Passive. Switched in place, since
      // every card is already on the page and the panel's data-tab hides the rest.
      const tTab = e.target.closest('[data-talent-tab]');
      if (tTab) {
        const tab = Sheet.setTalentTab(tTab.dataset.talentTab);
        const panel = tTab.closest('.talent-panel');
        if (panel) {
          panel.dataset.tab = tab;
          panel.querySelectorAll('[data-talent-tab]').forEach(b => {
            const on = b.dataset.talentTab === tab;
            b.classList.toggle('active', on);
            b.setAttribute('aria-selected', String(on));
          });
          const empty = panel.querySelector('.talent-tab-empty');
          if (empty) empty.textContent = `No ${tab} talents yet.`;
        }
        return;
      }
      // Tap a Talents & Abilities or equipment card to show or hide its
      // details. A tap on something inside that has its own job (a quality's
      // pop-out) is left to that instead.
      // Cards that hold their own controls (weapon cards, Gear tab and Market
      // rows) also open from their chevron button.
      const chev = e.target.closest('[data-card-chev]');
      if (chev) {
        const card = chev.closest('[data-talent-toggle]');
        if (card) flipTalentCard(card);
        return;
      }
      // Only a card's banner (its name bar) opens and closes it, so a tap
      // inside an open card never shuts it by accident. A card with no
      // banner of its own keeps opening from anywhere outside its details.
      const talentCard = e.target.closest('[data-talent-toggle]');
      if (talentCard && !e.target.closest('[data-tip-type], button, a, input, select, textarea, label, [data-no-toggle]')) {
        const own = el => el.closest('[data-talent-toggle]') === talentCard;
        const banner = e.target.closest(CARD_BANNER);
        const hasBanner = [...talentCard.querySelectorAll(CARD_BANNER)].some(own);
        if (banner && own(banner) ? true : !hasBanner && !e.target.closest('.card-detail')) flipTalentCard(talentCard);
        return;
      }
      // The Profile's opening crawl. Its panel opens and closes like a card,
      // so its buttons are handled here, ahead of the card's own early return.
      if (e.target.closest('[data-act="play-crawl"]')) { playCrawl(Sheet.crawlContent(state)); return; }
      if (e.target.closest('[data-act="crawl-draft"]')) {
        const box = $('#step-content .crawl-text');
        const draft = Sheet.crawlDraft(state);
        state.crawl = { title: (state.crawl && state.crawl.title) || '', text: draft.text };
        saveState();
        if (box) box.value = draft.text;
        return;
      }
      // The galaxy map and its journal listen for themselves (initMap).
      if (e.target.closest('[data-journal-act], .smap')) return;
      // Session checks (Obligation, Duty, Morality) on the HUD.
      const sz = e.target.closest('[data-sess]');
      if (sz) { sessAct(sz); return; }
      // A lightsaber card's crystal: changed on the Lightsaber tab in Settings.
      if (e.target.closest('[data-open-saber]')) { localStorage.setItem(SET_TAB_KEY, 'saber'); openThemePanel(); return; }
      // The Aurebesh decoder (Holocron).
      const ak = e.target.closest('[data-aure-key]');
      if (ak) {
        const inp = $('#step-content [data-aure-in]');
        if (inp) {
          const k = ak.dataset.aureKey;
          inp.value = k === 'back' ? inp.value.slice(0, -1) : (inp.value + k).slice(0, 48);
          syncAurebesh();
          Sound.play('toggle');
        }
        return;
      }
      // The Destiny pool and Critical Injuries on the HUD (and the red
      // alert's roll button). Both panels open and close like cards.
      const dz = e.target.closest('[data-destiny]');
      if (dz) { destinyAct(dz); return; }
      const cz = e.target.closest('[data-crit]');
      if (cz) { critAct(cz); return; }
      const mz = e.target.closest('[data-med]');
      if (mz) { medAct(mz); return; }
      const iz = e.target.closest('[data-init]');
      if (iz) { initAct(iz); return; }
      if (talentCard) return;
      if (e.target.closest('[data-act="id-card"]')) { makeIdCard(); return; }
      if (e.target.closest('[data-act="portrait-remove"]')) {
        askConfirm('Remove the holo portrait? The picture is not kept anywhere else in the app.', () => {
          state.portrait = ''; saveState(); render();
        });
        return;
      }
      // Play mode's Contacts list: add a row, or remove one by id.
      if (e.target.closest('[data-act="add-contact"]')) { addContact(); return; }
      const rm = e.target.closest('[data-act="remove-contact"]');
      if (rm) { removeContact(rm.closest('[data-contact-id]').dataset.contactId); return; }
      const t = e.target.closest('[data-track]');
      if (!t) return;
      const key = t.dataset.track;
      const d = Engine.derive(state);
      // Each tracker has its own ceiling. A lookup rather than a ternary, so a
      // new tracker cannot silently inherit the wrong one.
      const CEIL = { woundCur: 'wound_threshold', strainCur: 'strain_threshold', forceCommitted: 'force_rating' };
      const limit = (d && CEIL[key]) ? (d[CEIL[key]] || 0) : 0;
      // Wounds and strain can go past the threshold (to twice it, as the
      // rules track); that is what puts a character down.
      const max = key === 'forceCommitted' ? limit : limit * 2;
      // Seed from the clamped value, not the raw one: a rating that has since
      // dropped would otherwise leave the minus button dead for several clicks
      // while it worked an invisible surplus back down.
      const cur = Math.max(0, Math.min(max, state[key] || 0));
      state[key] = Math.max(0, Math.min(max, cur + (+t.dataset.d)));
      // Dice taken back by hand let go of the newest sustained effects first.
      if (key === 'forceCommitted') trimSustain();
      if (state[key] !== cur) {
        if (key !== 'forceCommitted' && cur <= limit && state[key] > limit) Sound.play('alarm');
        else Sound.play(key === 'forceCommitted' ? 'force' : +t.dataset.d > 0 ? 'hit' : 'heal');
      }
      saveState();
      renderSheet();
    });
    // The journal's boxes log the jump on Enter; the decoder redraws as you type.
    $('#step-content').addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-journal]')) {
        e.preventDefault();
        const b = $('#step-content [data-journal-act="log"]');
        if (b) b.click();
      }
    });
    $('#step-content').addEventListener('input', e => {
      if (e.target.matches && e.target.matches('[data-aure-in]')) syncAurebesh();
    });
    Sound.hum(fxOn('hum'));
    initRuleLinks();
    render();
    if (document.documentElement.classList.contains('boot')) runBoot();
  }

  // ── Details sheet ─────────────────────────────────────────────────────
  // A panel that slides up from the bottom of a phone (a centred box on a
  // wide screen) with one thing's full details and the buttons that act on
  // it: a talent with Buy or Refund, a Force upgrade, and so on. Tapping a
  // small box on a phone opens this instead of acting at once, so nothing is
  // bought by a stray tap and the text is readable. showSheet() draws or
  // redraws it; whoever opened it redraws it after the action.
  const isPhone = () => document.documentElement.classList.contains('vp-mobile');
  // Scroll an element to just under the pinned header and XP or credit bar.
  function scrollClear(el) {
    if (!el) return;
    let head = 0;
    ['#site-header', '#header-xp', '#header-credits'].forEach(sel => {
      const h = $(sel);
      if (!h || h.classList.contains('hidden')) return;
      const r = h.getBoundingClientRect();
      if (r.height && r.top < 220) head = Math.max(head, r.bottom);
    });
    window.scrollBy({ top: el.getBoundingClientRect().top - head - 12, behavior: 'smooth' });
  }
  let _sheetOnClose = null;
  function sheetKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); closeSheet(); }
  }
  function closeSheet() {
    const w = document.querySelector('.dsheet-backdrop');
    if (w) w.remove();
    document.body.classList.remove('dsheet-open');
    document.removeEventListener('keydown', sheetKey, true);
    const f = _sheetOnClose;
    _sheetOnClose = null;
    if (f) f();
  }
  // o: { kicker, title, tags (html), body (html), note (html), noteCls,
  //      actions: [{ label (html), cls, disabled, grow, aria, act }], onClose }
  function showSheet(o) {
    let wrap = document.querySelector('.dsheet-backdrop');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'dsheet-backdrop';
      document.body.appendChild(wrap);
      wrap.addEventListener('click', e => { if (e.target === wrap) closeSheet(); });
      document.addEventListener('keydown', sheetKey, true);
      // Room to scroll whatever was tapped clear of the sheet (see style.css).
      document.body.classList.add('dsheet-open');
    } else wrap.classList.add('dsheet-again');   // a redraw: no slide-in
    _sheetOnClose = o.onClose || null;
    const keep = wrap.querySelector('.dsheet-body');
    const scroll = keep && o.keepScroll ? keep.scrollTop : 0;
    wrap.innerHTML = `
      <div class="dsheet" role="dialog" aria-modal="true" aria-label="${esc(o.title)}">
        <div class="dsheet-head">
          <div class="dsheet-heading">${o.kicker ? `<span class="dsheet-kicker">${o.kicker}</span>` : ''}<h3>${esc(o.title)}</h3></div>
          <button type="button" class="theme-close-btn" data-sheet="close" aria-label="Close">&#x2715;</button>
        </div>
        ${o.tags ? `<div class="dsheet-tags">${o.tags}</div>` : ''}
        <div class="dsheet-body">${o.body || ''}</div>
        ${o.note ? `<div class="dsheet-note${o.noteCls ? ' ' + o.noteCls : ''}">${o.note}</div>` : ''}
        <div class="dsheet-acts">${(o.actions || []).map((a, i) =>
          `<button type="button" class="btn ${a.cls || 'btn-secondary'} btn-sm${a.grow ? ' dsheet-grow' : ''}" data-sheet-act="${i}"${a.disabled ? ' disabled' : ''}${a.aria ? ` aria-label="${esc(a.aria)}"` : ''}>${a.label}</button>`).join('')}</div>
      </div>`;
    if (scroll) wrap.querySelector('.dsheet-body').scrollTop = scroll;
    wrap.querySelector('[data-sheet="close"]').addEventListener('click', closeSheet);
    wrap.querySelectorAll('[data-sheet-act]').forEach(b => b.addEventListener('click', () => {
      const a = (o.actions || [])[+b.dataset.sheetAct];
      if (a && a.act) a.act();
    }));
  }

  // ── Rules pop-up ──────────────────────────────────────────────────────
  // A ? button anywhere (Reference.link) opens that Holocron rule over the
  // screen you are on, so a rule can be read mid-game without losing your
  // place. "Open in Holocron" goes to the full page with the rule unfolded.
  function ruleKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); closeRule(); }
  }
  function closeRule() {
    const w = document.querySelector('.rule-backdrop');
    if (w) w.remove();
    document.removeEventListener('keydown', ruleKey, true);
  }
  function openRule(id) {
    const sec = Reference.section(id);
    if (!sec) return;
    let wrap = document.querySelector('.rule-backdrop');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'rule-backdrop';
      wrap.innerHTML = `
        <div class="rule-pop" role="dialog" aria-modal="true" aria-labelledby="rule-pop-title">
          <div class="rule-pop-head">
            <div><span class="rule-pop-group"></span><h3 id="rule-pop-title"></h3></div>
            <button type="button" class="theme-close-btn" data-rule-close aria-label="Close">&#x2715;</button>
          </div>
          <div class="rule-pop-body ref-body"></div>
          <div class="rule-pop-foot">
            <button type="button" class="btn btn-secondary btn-sm" data-rule-goto>Open in Holocron</button>
            <button type="button" class="btn btn-primary btn-sm" data-rule-close>Done</button>
          </div>
        </div>`;
      document.body.appendChild(wrap);
      wrap.addEventListener('click', e => { if (e.target === wrap) closeRule(); });
      document.addEventListener('keydown', ruleKey, true);
      Sound.play('tab');
    }
    wrap.dataset.ruleId = sec.id;
    wrap.querySelector('.rule-pop-group').textContent = sec.group;
    wrap.querySelector('#rule-pop-title').textContent = sec.title;
    const body = wrap.querySelector('.rule-pop-body');
    body.innerHTML = sec.html;
    body.scrollTop = 0;
    const x = wrap.querySelector('.theme-close-btn');
    if (x) x.focus({ preventScroll: true });
  }
  // The full page, with that rule unfolded and scrolled to.
  function gotoRule(id) {
    closeRule();
    const modal = $('#theme-modal');
    if (modal && !modal.classList.contains('hidden')) modal.classList.add('hidden');
    Reference.open(id);
    const target = STEPS.findIndex(s => s.id === 'reference');
    if (target < 0) return;
    if (state.step === target) renderReference(); else goToStep(target);
  }
  function initRuleLinks() {
    document.addEventListener('click', e => {
      const r = e.target.closest('[data-rule]');
      if (r) { e.preventDefault(); openRule(r.dataset.rule); return; }
      if (e.target.closest('[data-rule-close]')) { closeRule(); return; }
      if (e.target.closest('[data-rule-goto]')) {
        const w = document.querySelector('.rule-backdrop');
        if (w) gotoRule(w.dataset.ruleId);
      }
    });
  }

  // ── Kyber crystal and lightsaber ──────────────────────────────────────
  // The character's crystal, hilt and blade effect go on the page for every
  // lightsaber switch (Sabers.apply). The crystal colours blades only.
  function applyCrystal() {
    Sabers.apply(state);
  }

  // ── Session checks (HUD) ──────────────────────────────────────────────
  function sessAct(btn) {
    const act = btn.dataset.sess;
    if (act === 'troll' || act === 'tenter') {
      let roll = 1 + Math.floor(Math.random() * 100);
      if (act === 'tenter') {
        const box = btn.closest('.sess-panel, .tb-tool') || document;
        const el = box.querySelector('[data-sess-in="gm"]');
        roll = Math.round(+(el && el.value));
        if (!(roll >= 1 && roll <= 100)) { askNotice('Enter the roll, a number from 1 to 100.'); return; }
      }
      Sound.play('dice', { n: 2 });
      Cloud.table.sessionRoll(roll).catch(err => askNotice(err.message));
      return;
    }
    if (act === 'tend') {
      askConfirm('End the session for the table? Every character\'s threshold goes back to normal.', () => {
        Sound.play('toggle');
        Cloud.table.sessionEnd().catch(err => askNotice(err.message));
      });
      return;
    }
    if (!state.sess || typeof state.sess !== 'object') state.sess = {};
    const s = state.sess;
    const num = k => { const el = $(`#step-content [data-sess-in="${k}"]`); return el && el.value !== '' ? Math.round(+el.value) : null; };
    if (act === 'roll' || act === 'enter') {
      const mech = Engine.activeMechanic(state);
      const duty = mech === 'duty';
      let roll;
      if (act === 'enter') {
        roll = num('gm');
        if (!(roll >= 1 && roll <= 100)) { askNotice('Enter the GM\'s roll, a number from 1 to 100.'); return; }
      } else roll = 1 + Math.floor(Math.random() * 100);
      const group = Math.max(0, Math.min(300, num('group') ?? 0));
      const from = Math.max(1, Math.min(300, num('from') ?? 1));
      const to = Math.max(0, Math.min(300, num('to') ?? 0));
      const triggered = roll <= group;
      const mine = triggered && to >= from && roll >= from && roll <= to;
      const doubles = roll === 100 || roll % 11 === 0;
      const n = triggered ? (mine ? 2 : 1) * (doubles ? 2 : 1) : 0;
      Object.assign(s, { group, from, to, roll, triggered, mine, doubles });
      state.sessMod = {};
      if (n) state.sessMod[duty ? 'wound' : 'strain'] = duty ? n : -n;
      Sound.play('dice', { n: 2 });
      if (triggered) setTimeout(() => Sound.play(duty ? 'triumph' : 'despair'), 250);
      setTimeout(() => droidSayFirst(['oms-' + mech, 0.5], ['session', 0.5]), 1200);
    } else if (act === 'clear') {
      ['roll', 'triggered', 'mine', 'doubles'].forEach(k => delete s[k]);
      state.sessMod = {};
      Sound.play('toggle');
    } else if (act === 'conflict') {
      state.conflict = Math.max(0, Math.min(99, (state.conflict || 0) + (+btn.dataset.d || 0)));
      Sound.play(+btn.dataset.d > 0 ? 'hit' : 'toggle');
      if (+btn.dataset.d > 0) setTimeout(() => droidSay('oms-morality', 0.3), 900);
    } else if (act === 'engaged') {
      state.moralityEngaged = !state.moralityEngaged;
      Sound.play('toggle');
    } else if (act === 'morality') {
      if (!state.morality) return;
      const roll = 1 + Math.floor(Math.random() * 10);
      const conflict = state.conflict || 0;
      const engaged = !!state.moralityEngaged;
      const change = (roll - conflict) * (engaged ? 2 : 1);
      const before = Engine.moralityScore(state);
      state.morality.score = Math.max(0, Math.min(100, before + change));
      s.morality = { roll, conflict, engaged, change: state.morality.score - before, score: state.morality.score };
      // The roll that carries a character to either side opens that side's blade.
      const earned = Engine.usesMorality(state) ? Sabers.unlock(state, state.morality.score) : '';
      if (earned) setTimeout(() => announceBlade(earned), 900);
      state.conflict = 0;
      state.moralityEngaged = false;
      Sound.play('dice', { n: 1 });
      setTimeout(() => Sound.play(change < 0 ? 'despair' : 'force'), 250);
      setTimeout(() => droidSay('oms-morality', 0.5), 1400);
    } else return;
    saveState();
    renderSheet();
  }

  function announceBlade(side) {
    const got = Sabers.reward(side);
    const wrap = transmission(side === 'dark' ? 'Your crystal bleeds' : 'Your crystal sings',
      `${side === 'dark' ? 'The dark side has taken hold of your kyber crystal.' : 'The light has purified your kyber crystal.'}\n\nUnlocked: the ${got.crystal} crystal and the ${got.fx} blade effect. They stay yours.`,
      '<button class="btn btn-secondary btn-sm" data-ask="no">Later</button><button class="btn btn-primary btn-sm" data-ask="yes">Open Lightsaber</button>');
    const close = () => { wrap.signOff(); document.removeEventListener('keydown', onKey, true); };
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
    document.addEventListener('keydown', onKey, true);
    wrap.addEventListener('click', e => {
      if (e.target.closest('[data-ask="yes"]')) { close(); localStorage.setItem(SET_TAB_KEY, 'saber'); openThemePanel(); }
      else if (e.target === wrap || e.target.closest('[data-ask="no"]')) close();
    });
    wrap.querySelector('[data-ask="yes"]').focus();
  }

  // ── Medbay (HUD) ──────────────────────────────────────────────────────
  // See medbayBlock in sheet.js for the rules. Every action leaves a line
  // saying what it did (state.medLast) and what to put back if it was a slip
  // (state.medUndo: wounds, strain, the day's count and any item used).
  function medAct(btn) {
    const act = btn.dataset.med;
    const d = Engine.derive(state);
    if (!d) return;
    const droid = state.speciesKey === 'droid';
    const key = droid ? 'ERP' : 'STIMPACK';
    const words = droid ? 'repair patches' : 'stimpacks';
    const before = Math.max(0, state.woundCur || 0), strain = Math.max(0, state.strainCur || 0);
    const used = Math.max(0, Math.min(5, state.stims | 0));
    const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
    const snap = extra => ({ woundCur: before, strainCur: strain, stims: used, ...extra });
    if (act === 'undo') {
      const u = state.medUndo;
      if (!u) return;
      state.woundCur = u.woundCur; state.strainCur = u.strainCur; state.stims = u.stims;
      if (u.item) {
        const bag = playBag('gear');
        const own = bag[u.item] || (bag[u.item] = { qty: 0 });
        own.qty = (own.qty || 0) + 1;
        tidyPlayLine('gear', u.item);
      }
      state.medUndo = null;
      state.medLast = 'Undone.';
      Sound.play('toggle');
    } else if (act === 'stim' || act === 'stim-ally') {
      if (used >= 5) return;
      let item = '', bonus = 0;
      if (act === 'stim') {
        const line = Engine.mergedLine(state, 'gear', key);
        if (!line || line.qty < 1) return;
        const bag = playBag('gear');
        const own = bag[key] || (bag[key] = { qty: 0 });
        own.qty = (own.qty || 0) - 1;
        tidyPlayLine('gear', key);
        item = key;
        const counts = Engine.purchasedTalentCounts(state) || {};
        bonus = droid ? 0 : ((counts.get ? counts.get('Stimpack Specialization') : counts['Stimpack Specialization']) || 0);
      }
      const heal = (droid ? 3 : 5 - used) + bonus;
      state.medUndo = snap({ item });
      state.woundCur = Math.max(0, before - heal);
      state.stims = used + 1;
      const got = before - state.woundCur;
      state.medLast = `${droid ? 'Repair patch' : 'Stimpack'} ${used + 1} of 5${act === 'stim' ? '' : ', from an ally'}: `
        + (got ? `${plural(got, 'wound')} healed.` : 'no wounds to heal, but it still counts for today.');
      Sound.play('heal');
    } else if (act === 'rest') {
      state.medUndo = snap({});
      state.woundCur = Math.max(0, before - 1);
      state.strainCur = 0;
      state.stims = 0;
      state.medLast = `A night's rest: ${before ? '1 wound healed' : 'no wounds to heal'}, ${strain ? plural(strain, 'strain').replace('strains', 'strain') + ' cleared' : 'no strain to clear'}, ${words} back to full strength.`;
      Sound.play('heal');
    } else if (act === 'bacta') {
      const el = $('#step-content [data-med-in="hours"]');
      const hours = Math.max(0, Math.min(720, Math.round(+(el && el.value) || 0)));
      if (!hours) { askNotice('Enter how many hours of treatment.'); return; }
      const thr = d.wound_threshold || 0;
      let w = before, left = hours;
      while (w > 0) {
        const rate = droid ? 1 : (w > thr ? 6 : 2);   // slower while past the threshold
        if (left < rate) break;
        left -= rate; w--;
      }
      state.medUndo = snap({});
      state.woundCur = w;
      if (hours >= 24) state.stims = 0;
      state.medLast = `${plural(hours, 'hour')} in ${droid ? 'an oil bath' : 'bacta'}: ${before - w ? plural(before - w, 'wound') + ' healed' : 'no wounds healed'}.`
        + (hours >= 24 ? ` ${words[0].toUpperCase() + words.slice(1)} back to full strength.` : '')
        + (!droid && hours >= 24 && (state.crits || []).length ? ' A full day also allows one Resilience check against a Critical Injury.' : '');
      Sound.play('heal');
    } else return;
    saveState();
    renderSheet();
  }
  // The initiative panel (Sheet.initBlock): add or remove a slot, step
  // through the round, end the fight.
  // At a table the order is the table's: the GM adds, removes and moves it
  // on; a player rolls (and may take back) their own slot.
  function tableInitAct(btn, v) {
    const act = btn.dataset.init;
    const box = btn.closest('.init-panel, .tb-tool') || document;
    const val = k => { const el = box.querySelector(`[data-init-in="${k}"]`); return el ? el.value : ''; };
    const it = Sheet.tableInit(v), n = it.slots.length;
    let job;
    if (act === 'add') job = Cloud.table.initAdd({ side: val('side'), label: val('label').trim(), s: Math.round(+val('s')) || 0, a: Math.round(+val('a')) || 0 });
    else if (act === 'del') job = Cloud.table.initRemove(btn.dataset.id);
    else if (act === 'next') { if (!n) return; job = it.cur + 1 >= n ? Cloud.table.initTurn(it.round + 1, 0) : Cloud.table.initTurn(it.round, it.cur + 1); Sound.play(it.cur + 1 >= n ? 'wipe' : 'tab'); if (it.cur + 1 >= n) setTimeout(() => droidSay('round', 0.5), 900); }
    else if (act === 'prev') { if (!n) return; job = it.cur > 0 ? Cloud.table.initTurn(it.round, it.cur - 1) : it.round > 1 ? Cloud.table.initTurn(it.round - 1, n - 1) : null; }
    else if (act === 'end') { askConfirm('End the fight and clear the table\'s initiative order?', () => Cloud.table.initEnd().catch(err => askNotice(err.message))); return; }
    else return;
    if (job) job.catch(err => askNotice((err && err.message) || String(err)));
  }
  function initAct(btn) {
    const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
    if (tv && tv.table) { tableInitAct(btn, tv); return; }
    const act = btn.dataset.init;
    if (!state.init || !Array.isArray(state.init.slots)) state.init = { round: 1, cur: 0, slots: [] };
    const st = state.init;
    const n = st.slots.length;
    if (act === 'add') {
      const val = k => { const el = $(`#step-content [data-init-in="${k}"]`); return el ? el.value : ''; };
      if (n >= 40) { askNotice('Up to 40 slots.'); return; }
      const num = v => Math.max(-20, Math.min(40, Math.round(+v) || 0));
      const sorted = Sheet.initSorted(st.slots);
      const current = sorted[Math.max(0, Math.min(n - 1, st.cur))];
      st.slots.push({ id: genId(), side: val('side') === 'pc' ? 'pc' : 'npc', label: val('label').trim().slice(0, 30),
        s: num(val('s')), a: num(val('a')), mine: false, n: (st.slots.reduce((m, x) => Math.max(m, x.n || 0), 0) + 1) });
      // Keep the arrow on the slot that was acting.
      if (current) st.cur = Sheet.initSorted(st.slots).indexOf(current);
      Sound.play('tab');
    } else if (act === 'del') {
      const sorted = Sheet.initSorted(st.slots);
      const current = sorted[Math.max(0, Math.min(n - 1, st.cur))];
      st.slots = st.slots.filter(x => x.id !== btn.dataset.id);
      const after = Sheet.initSorted(st.slots);
      st.cur = current && current.id !== btn.dataset.id ? after.indexOf(current) : Math.min(st.cur, Math.max(0, after.length - 1));
      if (st.cur < 0) st.cur = 0;
      Sound.play('toggle');
    } else if (act === 'next') {
      if (!n) return;
      if (st.cur + 1 >= n) { st.cur = 0; st.round = (st.round || 1) + 1; Sound.play('wipe'); setTimeout(() => droidSay('round', 0.5), 900); }
      else { st.cur++; Sound.play('tab'); }
    } else if (act === 'prev') {
      if (!n) return;
      if (st.cur > 0) st.cur--;
      else if (st.round > 1) { st.round--; st.cur = n - 1; }
      Sound.play('tab');
    } else if (act === 'end') {
      askConfirm('End the fight and clear the initiative order?', () => {
        state.init = null;
        state.turn = null; state.turnAsk = null; state.turnMsg = '';
        // A new encounter for once-per-round and once-per-encounter talents.
        state.tuNow = Object.assign({ sess: 0, enc: 0 }, state.tuNow);
        state.tuNow.enc = (state.tuNow.enc | 0) + 1;
        state.tuUndo = null;
        saveState();
        renderSheet();
      });
      return;
    } else return;
    saveState();
    renderSheet();
  }

  // The dice tray hands a result to the sheet: strain recovered after an
  // encounter (the Medbay's Cool and Discipline checks).
  // Effects held with committed Force dice can never hold more dice than are
  // committed: drop the newest until they fit.
  function trimSustain() {
    if (!Array.isArray(state.fpSustain)) { state.fpSustain = []; return; }
    let held = Math.max(0, state.forceCommitted | 0);
    let sum = state.fpSustain.reduce((n, x) => n + x.n, 0);
    while (sum > held && state.fpSustain.length) sum -= state.fpSustain.pop().n;
  }
  // The dice tray's Force power panel: pay what the chosen spends cost.
  // Dark side pips flip a light Destiny Point to dark and cost strain (and
  // Conflict, for a Morality character); Duration upgrades commit dice.
  // Flip one light side Destiny Point to dark: the table's pool when at a
  // table, otherwise this character's own. Says what happened.
  function flipLightDestiny() {
    const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
    if (tv && tv.table) {
      const light = +((tv.shared && tv.shared.state && tv.shared.state.destiny) || {}).light || 0;
      if (!light) return { ok: false, msg: 'no light Destiny Point to flip (tell the GM)' };
      Cloud.table.flipDestiny().then(ok => { if (ok) Sound.play('flip'); }).catch(err => askNotice(err.message));
      return { ok: true, table: true, msg: 'a Destiny Point flipped' };
    }
    const pool = Array.isArray(state.destiny) ? state.destiny : (state.destiny = []);
    const i = pool.indexOf('L');
    if (i < 0) return { ok: false, msg: 'no light Destiny Point to flip' };
    pool[i] = 'D';
    Sound.play('flip');
    return { ok: true, at: i, msg: 'a Destiny Point flipped' };
  }

  // The Use box on an active talent (Sheet.talentUseBox): pay its price,
  // take back what it gives, mark its once-per limit; or step the strain
  // picker, undo the last use, or start a new encounter or session.
  function talentUse(btn) {
    const act = btn.dataset.tu;
    const now = () => (state.tuNow = Object.assign({ sess: 0, enc: 0 }, state.tuNow));
    if (act === 'pick') { Sheet.tuPick(btn.dataset.tuName, +btn.dataset.dir, +btn.dataset.max); renderSheet(); return; }
    if (act === 'enc') { now().enc = (state.tuNow.enc | 0) + 1; state.tuUndo = null; Sound.play('tab'); saveState(); renderSheet(); return; }
    if (act === 'sess') {
      askConfirm('Start a new session? This clears every once-per-session, encounter and round talent mark.', () => {
        now().sess = (state.tuNow.sess | 0) + 1; state.tuNow.enc = 0; state.tuUndo = null;
        Sound.play('tab'); saveState(); renderSheet();
      });
      return;
    }
    if (act === 'undo') {
      const u = state.tuUndo;
      if (!u) return;
      state.strainCur = u.strainCur;
      if (!state.tuMarks) state.tuMarks = {};
      if (u.mark) state.tuMarks[u.name] = u.mark; else delete state.tuMarks[u.name];
      if (u.flipAt != null && Array.isArray(state.destiny) && state.destiny[u.flipAt] === 'D') state.destiny[u.flipAt] = 'L';
      if (u.table) askNotice('The Destiny Point flipped at the table stays flipped: ask the GM to flip it back.');
      state.tuUndo = null;
      Sound.play('toggle'); saveState(); renderSheet();
      return;
    }
    if (act !== 'use') return;
    const name = btn.dataset.tuName;
    const d = Engine.derive(state) || {};
    const t = (d.talents || []).find(x => x.name === name);
    if (!t || typeof TalentPlan === 'undefined') return;
    const tu = TalentPlan.info(t, d, state);
    const n = Object.assign({ round: 0 }, now());
    if (state.init && Array.isArray(state.init.slots) && state.init.slots.length) n.round = state.init.round | 0;
    const marks = state.tuMarks || (state.tuMarks = {});
    if (TalentPlan.used(marks[name], tu.limit, n)) return;
    const undo = { name, strainCur: Math.max(0, state.strainCur || 0), mark: marks[name] || null };
    const parts = [];
    const strain = tu.strain || (tu.strainMax ? Math.max(1, Math.min(tu.strainMax, +Sheet.tuPick(name, 0, tu.strainMax))) : 0);
    const lim = d.strain_threshold || 0;
    if (tu.destiny) {
      const f = flipLightDestiny();
      if (!f.ok) { askNotice(`${name} needs a light side Destiny Point, and the pool has none${f.msg.includes('GM') ? ': ask the GM' : ''}.`); return; }
      if (f.at != null) undo.flipAt = f.at;
      if (f.table) undo.table = true;
      parts.push(f.msg);
    }
    if (strain) {
      const before = Math.max(0, state.strainCur || 0);
      state.strainCur = Math.min(lim * 2 || 99, before + strain);
      parts.push(`suffered ${strain} strain`);
      if (before <= lim && state.strainCur > lim) Sound.play('alarm');
    }
    if (tu.recover) {
      const before = Math.max(0, state.strainCur || 0);
      state.strainCur = Math.max(0, before - tu.recover);
      parts.push(`recovered ${before - state.strainCur} strain`);
      if (before - state.strainCur) Sound.play('heal');
    }
    if (tu.limit) { marks[name] = { sess: n.sess, enc: n.enc, round: n.round }; parts.push(`used this ${tu.limit}`); }
    undo.msg = parts.length ? parts.join(', ').replace(/^./, c => c.toUpperCase()) + '.' : 'Done.';
    state.tuUndo = undo;
    if (!tu.recover && !tu.destiny) Sound.play('toggle');
    saveState();
    renderSheet();
  }

  // A step of the character's turn (TurnPlan): logged in state.turn, with a
  // maneuver past the free one asking for its price (state.turnAsk) and a
  // refusal said in state.turnMsg. An option that opens another panel
  // (data-turn-go) scrolls there once logged; an attack's dice go to the
  // tray through the dice tray's own listener.
  function turnAct(btn) {
    if (typeof TurnPlan === 'undefined') return;
    const act = btn.dataset.turn;
    const d = Engine.derive(state) || {};
    const r = Sheet.turnRound(state);
    let t = state.turn;
    if (!t || !Array.isArray(t.log) || (r && t.round !== r)) t = state.turn = { round: r, log: [] };
    state.turnMsg = '';
    if (act === 'new') { state.turn = { round: r, log: [] }; state.turnAsk = null; Sound.play('tab'); setTimeout(() => droidSay('turn', 0.5), 700); }
    else if (act === 'cancel') state.turnAsk = null;
    else if (act === 'undo') {
      const e = t.log.splice(+btn.dataset.i, 1)[0];
      if (e && e.pay === 'strain') state.strainCur = Math.max(0, (state.strainCur || 0) - 2);
      Sound.play('toggle');
    } else if (act === 'a' || act === 'm' || act === 'pay') {
      const k = act === 'pay' ? 'm' : act;
      const what = act === 'pay' ? (state.turnAsk && state.turnAsk.what) : btn.dataset.what;
      if (!what) return;
      const res = TurnPlan.add(t, k, what, act === 'pay' ? btn.dataset.pay : undefined, { noFree: TurnPlan.noFree(d) });
      if (res.need) state.turnAsk = { what };
      else if (!res.ok) { state.turnMsg = res.why; state.turnAsk = null; }
      else {
        t.log.push(res.entry);
        state.turnAsk = null;
        if (res.entry.pay === 'strain') {
          const lim = d.strain_threshold || 0, before = Math.max(0, state.strainCur || 0);
          state.strainCur = Math.min(lim * 2 || 99, before + 2);
          if (before <= lim && state.strainCur > lim) Sound.play('alarm');
        } else Sound.play('toggle');
      }
    }
    saveState();
    renderSheet();
    const go = btn.dataset.turnGo;
    const logged = t.log.some(x => x.what === btn.dataset.what);
    if (go && logged) {
      const el = document.querySelector('#step-content ' + go);
      if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    }
  }

  function forceApply(det) {
    const d = Engine.derive(state) || {};
    const rating = d.force_rating || 0;
    const parts = [];
    const strain = Math.max(0, det.strain | 0);
    if (strain) {
      const lim = d.strain_threshold || 0;
      const before = Math.max(0, state.strainCur || 0);
      state.strainCur = Math.min(lim * 2 || 99, before + strain);
      parts.push(`${strain} strain`);
      if (before <= lim && state.strainCur > lim) Sound.play('alarm');
    }
    const conflict = Math.max(0, det.conflict | 0);
    if (conflict) { state.conflict = Math.min(99, (state.conflict || 0) + conflict); parts.push(`${conflict} Conflict`); }
    if (det.flip) {
      const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
      if (tv && tv.table) {
        const light = +((tv.shared && tv.shared.state && tv.shared.state.destiny) || {}).light || 0;
        if (light) {
          Cloud.table.flipDestiny().then(ok => { if (ok) Sound.play('flip'); }).catch(err => askNotice(err.message));
          parts.push('a Destiny Point flipped');
        } else parts.push('no light Destiny Point to flip (tell the GM)');
      } else {
        const pool = Array.isArray(state.destiny) ? state.destiny : (state.destiny = []);
        const i = pool.indexOf('L');
        if (i >= 0) { pool[i] = 'D'; Sound.play('flip'); parts.push('a Destiny Point flipped'); }
        else parts.push('no light Destiny Point to flip');
      }
    }
    for (const x of det.sustain || []) {
      const n = Math.max(0, x.n | 0);
      const free = Math.max(0, rating - (state.forceCommitted | 0));
      if (!n || n > free) continue;
      state.forceCommitted = (state.forceCommitted | 0) + n;
      if (!Array.isArray(state.fpSustain)) state.fpSustain = [];
      state.fpSustain.push({ id: genId(), key: String(det.key || ''), label: String(x.label || det.name || 'Force effect').slice(0, 80), n, t: Date.now(),
        fx: (Array.isArray(x.fx) ? x.fx : []).filter(l => typeof l === 'string').slice(0, 6).map(l => l.slice(0, 300)) });
      parts.push(`${n} Force ${n === 1 ? 'die' : 'dice'} committed`);
    }
    if (state.fpSustain && state.fpSustain.length > 12) state.fpSustain.splice(0, state.fpSustain.length - 12);
    Sound.play('force');
    saveState();
    render();
  }
  function forceEnd(id) {
    const list = Array.isArray(state.fpSustain) ? state.fpSustain : [];
    if (id === 'loose') {
      // Dice committed by hand on the Force Pool tracker, with no effect named.
      const loose = Math.max(0, (state.forceCommitted | 0) - list.reduce((n, x) => n + x.n, 0));
      if (!loose) return;
      state.forceCommitted = Math.max(0, (state.forceCommitted | 0) - loose);
    } else {
      const i = list.findIndex(x => x.id === id);
      if (i < 0) return;
      const [x] = list.splice(i, 1);
      state.forceCommitted = Math.max(0, (state.forceCommitted | 0) - x.n);
      _heldOpen.delete(id);
    }
    Sound.play('force');
    saveState();
    render();
  }

  // Effects held with committed Force dice, under the header on every Play
  // tab: what each one is, what it does, and how many dice it holds. An
  // ongoing effect lasts until the Force user ends it, as an incidental at the
  // end of any later turn of theirs, or until the GM rules it over (EotE Core
  // p.287); End covers both, and gives the dice back.
  const _heldOpen = new Set();
  function syncHeld(inPlay) {
    const el = document.getElementById('fp-held');
    if (!el) return;
    const list = inPlay && Array.isArray(state.fpSustain) ? state.fpSustain : [];
    const committed = inPlay ? Math.max(0, state.forceCommitted | 0) : 0;
    const loose = Math.max(0, committed - list.reduce((n, x) => n + x.n, 0));
    if (!list.length && !loose) { el.classList.add('hidden'); el.innerHTML = ''; return; }
    const sym = s => (typeof Reference !== 'undefined' && Reference.symbols) ? Reference.symbols(esc(s)) : esc(s);
    const dice = n => `${n} Force ${n === 1 ? 'die' : 'dice'}`;
    const endTip = 'End the effect and take its Force dice back: as an incidental at the end of any later turn of yours, or when the GM says it is over.';
    const items = list.map(x => {
      const open = _heldOpen.has(x.id);
      const fx = Array.isArray(x.fx) ? x.fx : [];
      return `<div class="fhl-item${open ? ' open' : ''}">
        <div class="fhl-row">
          <span class="fhl-ico" aria-hidden="true">${sym('[FORCE]')}</span>
          <button type="button" class="fhl-name" data-fp-more="${esc(x.id)}" aria-expanded="${open}" title="${open ? 'Hide' : 'Show'} what it does">${esc(x.label)} <i>${dice(x.n)}</i>${fx.length ? `<span class="fhl-caret" aria-hidden="true">${open ? '&#9652;' : '&#9662;'}</span>` : ''}</button>
          <button type="button" class="fhl-end" data-fp-end="${esc(x.id)}" title="${endTip}">End</button>
        </div>
        ${open && fx.length ? `<ul class="fhl-fx">${fx.map(l => `<li>${sym(l)}</li>`).join('')}</ul>` : ''}
      </div>`;
    });
    if (loose) items.push(`<div class="fhl-item loose"><div class="fhl-row">
        <span class="fhl-ico" aria-hidden="true">${sym('[FORCE]')}</span>
        <span class="fhl-name">Committed by hand <i>${dice(loose)}</i></span>
        <button type="button" class="fhl-end" data-fp-end="loose" title="Take these Force dice back">End</button></div></div>`);
    el.innerHTML = `<span class="fhl-label">Committed</span>${items.join('')}`;
    el.classList.remove('hidden');
  }

  function initDiceApply() {
    // A Force power's plan, for the dice tray's spend panel.
    if (typeof Dice !== 'undefined' && Dice.setForceProvider && typeof ForcePlan !== 'undefined') {
      Dice.setForceProvider((key, side) => {
        const p = Engine.getForcePower(key);
        return p && Engine.fpBaseOwned(state, key) ? ForcePlan.plan(p, state, Engine.derive(state), side) : null;
      });
    }
    document.addEventListener('sw:force-apply', e => forceApply(e.detail || {}));
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('[data-fp-end]');
      if (b) { e.stopPropagation(); forceEnd(b.dataset.fpEnd); return; }
      const m = e.target.closest && e.target.closest('[data-fp-more]');
      if (m) {
        const id = m.dataset.fpMore;
        if (_heldOpen.has(id)) _heldOpen.delete(id); else _heldOpen.add(id);
        syncHeld(getPlayMode() === 'play' && !_home);
      }
    });
    document.addEventListener('sw:dice-apply', e => {
      const det = e.detail || {};
      if (det.kind === 'init') {
        const tv = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
        if (getPlayMode() === 'gm') {
          if (!tv || !tv.table || tv.table.role !== 'gm') { askNotice('Open a campaign on the Campaign tab to keep an initiative order with your players.'); return; }
          Cloud.table.initAdd({ side: 'npc', label: (_initName || 'Enemy').slice(0, 30), s: Math.round(+det.s) || 0, a: Math.round(+det.a) || 0 })
            .then(() => Sound.play('tab')).catch(err => askNotice(err.message));
          return;
        }
        if (tv && tv.table) {
          Cloud.table.initRoll(Math.round(+det.s) || 0, Math.round(+det.a) || 0, ((state.name || '').trim() || 'Player').slice(0, 30))
            .then(() => Sound.play('tab')).catch(err => askNotice(err.message));
          return;
        }
        const st = state.init && Array.isArray(state.init.slots) ? state.init : (state.init = { round: 1, cur: 0, slots: [] });
        const mine = st.slots.find(x => x.mine);
        const s = Math.round(+det.s) || 0, a = Math.round(+det.a) || 0;
        if (mine) Object.assign(mine, { s, a });
        else st.slots.push({ id: genId(), side: 'pc', label: '', s, a, mine: true, n: st.slots.length });
        Sound.play('tab');
        saveState();
        render();
        return;
      }
      if (det.kind !== 'strain' || !(det.n > 0)) return;
      const strain = Math.max(0, state.strainCur || 0);
      state.medUndo = { woundCur: Math.max(0, state.woundCur || 0), strainCur: strain, stims: Math.max(0, Math.min(5, state.stims | 0)) };
      state.strainCur = Math.max(0, strain - det.n);
      const got = strain - state.strainCur;
      state.medLast = got ? `Caught your breath: ${got} strain recovered.` : 'Caught your breath: no strain to recover.';
      Sound.play('heal');
      saveState();
      render();
    });
  }

  // ── Galaxy map journal (Profile) ──────────────────────────────────────
  function journalAct(btn) {
    if (!Array.isArray(state.journal)) state.journal = [];
    const act = btn.dataset.journalAct;
    if (act === 'log' || act === 'visit') {
      // From the boxes under the map, or from a world's own panel beside it.
      const pin = $('#step-content [data-journal="planet"]');
      const nin = $('#step-content [data-journal="note"]');
      const said = act === 'visit' ? Sheet.route.visit : nin && nin.value;
      const planet = ((act === 'visit' ? Sheet.route.file : pin && pin.value) || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (!planet) { askNotice('Name the world you jumped to.'); return; }
      const known = (SW.planets || []).find(p => p.name.toLowerCase() === planet.toLowerCase());
      // A course plotted to this world is written beside the jump, then cleared.
      const trip = Sheet.jumpTrip(state, planet);
      state.journal.push({ id: genId(), planet: known ? known.name : planet, note: String(said || '').trim().slice(0, 160), t: Date.now(),
                           ...(trip ? { trip } : {}) });
      if (state.journal.length > 200) state.journal.shift();
      Object.assign(Sheet.route, { from: '', to: '', band: '', pick: '', mode: 'view', draft: null, file: '', log: '', point: '', visit: '' });
      saveState();
      Sound.play('jump');
      hyperStreak();
      redrawJournalPage();
      const map = StarMap.mounts.get('play');
      if (map && map.posOf(planet)) map.flyTo(...map.posOf(planet), Math.max(2.5, map.view.z));
      setTimeout(() => droidSayFirst(['jump-tip', 0.5], ['jump', 0.5]), 900);
    } else if (act === 'place-add') {
      if (!Array.isArray(state.places)) state.places = [];
      const val = k => String((Sheet.route.place || {})[k] || '');
      const name = val('name').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (!name) { askNotice('Give the place a name.'); return; }
      const taken = (SW.planets || []).concat(state.places).some(p => p.name.toLowerCase() === name.toLowerCase());
      if (taken) { askNotice(`${name} is already on the map.`); return; }
      if (state.places.length >= 100) { askNotice('The map holds up to 100 places of your own.'); return; }
      const col = val('col') || 'L', row = val('row') || '10';
      const look = typeof PlanetArt !== 'undefined' && PlanetArt.TYPES[val('look')] ? val('look') : '';
      state.places.push({ id: genId(), name, kind: look === 'station' ? 'station' : 'planet', grid: `${col}-${row}`,
        region: val('region').trim().slice(0, 30) || StarMap.regionAt(StarMap.COLS.indexOf(col) * 10 + 5, row * 10 - 5), ...(look ? { type: look } : {}) });
      Object.assign(Sheet.route, { mode: 'view', place: null, file: name, log: '', point: '' });
      saveState();
      Sound.play('ignite');
      redrawSocialKeep();
    } else if (act === 'place-del') {
      const id = btn.dataset.id;
      const p = (state.places || []).find(x => x.id === id);
      if (!p) return;
      const used = state.journal.some(j => j.planet.toLowerCase() === p.name.toLowerCase());
      askConfirm(`Remove ${p.name} from the map?${used ? ' Jumps logged there stay in the journal, as uncharted.' : ''}`, () => {
        state.places = state.places.filter(x => x.id !== id);
        if (Sheet.route.file && Sheet.route.file.toLowerCase() === p.name.toLowerCase()) Sheet.route.file = '';
        saveState();
        redrawSocialKeep();
      });
    } else if (act === 'del') {
      const id = btn.dataset.id;
      const j = state.journal.find(x => x.id === id);
      if (!j) return;
      askConfirm(`Remove the jump to ${j.planet} from the journal?`, () => {
        state.journal = state.journal.filter(x => x.id !== id);
        saveState();
        redrawJournalPage();
      });
    }
  }

  // ── Job board (its own tab) ───────────────────────────────────────────────
  // Sheet.jobsBlock draws it. A job's fields save as they are typed, with no
  // redraw; its buttons move it along (done, paid, failed) or remove it.
  // Collecting the pay is the one that touches money, so it asks first.
  function jobAct(b) {
    if (!Array.isArray(state.jobs)) state.jobs = [];
    const act = b.dataset.jobAct;
    if (act === 'add') {
      if (state.jobs.length >= 80) { askNotice('The board holds up to 80 jobs. Remove an old one first.'); return; }
      const id = genId();
      state.jobs.push({ id, title: '', client: '', pay: 0, status: 'open', note: '', t: Date.now() });
      Sheet.toggleCard('job:' + id);   // a new job opens, ready to fill in
      saveState();
      redrawSocialKeep();
      const first = $(`#step-content [data-job-id="${id}"] [data-job-field="title"]`);
      if (first) first.focus();
      return;
    }
    const card = b.closest('[data-job-id]');
    const j = card && state.jobs.find(x => x.id === card.dataset.jobId);
    if (!j) return;
    const name = j.title || 'Untitled job';
    if (act === 'done') j.status = 'done';
    else if (act === 'fail') j.status = 'failed';
    else if (act === 'reopen') j.status = 'open';
    else if (act === 'pay') {
      const pay = Math.max(0, Math.round(+j.pay) || 0);
      if (!pay) { askNotice('Set the payout first.'); return; }
      askConfirm(`Collect ${pay.toLocaleString('en-US')} credits for "${name}"? They are added to your credits.`, () => {
        state.creditsAdjustment = (state.creditsAdjustment || 0) + pay;
        postLedger('deposit', 'Job: ' + name, pay, j.client ? 'Paid by ' + j.client : '');
        j.status = 'paid'; j.paidT = Date.now();
        saveState();
        render();
      });
      return;
    } else if (act === 'del') {
      askConfirm(`Remove "${name}" from the board?${j.status === 'paid' ? ' The credits it paid stay yours.' : ''}`, () => {
        state.jobs = state.jobs.filter(x => x.id !== j.id);
        saveState();
        redrawSocialKeep();
      });
      return;
    } else return;
    Sound.play('toggle');
    saveState();
    redrawSocialKeep();
  }
  function initJobs() {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-job-act]');
      if (b) jobAct(b);
      // A bounty's puck (the Job Board, and the GM's Jobs) shows its target.
      const puck = e.target.closest('[data-bounty]');
      if (puck) { Sheet.showBounty(puck.dataset.bounty, puck); Sound.play('toggle'); }
    });
    const jobOf = el => {
      const card = el.closest('[data-job-id]');
      return card ? { card, j: (state.jobs || []).find(x => x.id === card.dataset.jobId) } : {};
    };
    document.addEventListener('input', e => {
      const f = e.target.closest && e.target.closest('[data-job-field]');
      if (!f) return;
      const { card, j } = jobOf(f);
      if (!j) return;
      const k = f.dataset.jobField;
      if (k === 'pay') j.pay = Math.max(0, Math.min(99999999, Math.round(+f.value) || 0));
      else j[k] = f.value.slice(0, k === 'note' ? 400 : k === 'title' ? 60 : 40);
      saveState();
      // Keep the card's heading and one-line summary in step with the typing.
      const t = card.querySelector('.job-title');
      if (t) t.textContent = j.title || 'Untitled job';
      const sum = card.querySelector('.job-sum');
      if (sum) sum.textContent = [j.client && 'For ' + j.client, j.note].filter(Boolean).join(' · ') || 'No details yet';
    });
    // A new payout changes the board's totals and the Collect button.
    document.addEventListener('change', e => {
      const f = e.target.closest && e.target.closest('[data-job-field="pay"]');
      if (f && jobOf(f).j) redrawSocialKeep();
    });
  }

  // ── Galaxy map: the Player's page ─────────────────────────────────────
  // app/starmap.js draws the map and works its zoom, styles and search;
  // Sheet says what is on it and what stands beside it, from Sheet.route,
  // which holds what is not saved: the tool in use (route.mode), the jump
  // being plotted, the place or star log being written, and what is being
  // read. With no tool on, a tap only reads. Changing anything starts with a
  // button, so a stray tap never edits the map.
  const _pingWatch = typeof GMMap !== 'undefined' ? GMMap.pingWatch() : null;
  let _pings = [];
  // What the GM has put on this player's map: {points, pings}. Nothing when
  // they are at no table, or the campaign has its map switched off.
  function mapShared() {
    const v = typeof Cloud !== 'undefined' && Cloud.table ? Cloud.table.view() : null;
    if (!v || !v.table || v.table.role !== 'player' || !featureOn('map') || typeof GMMap === 'undefined') return { points: [], pings: [] };
    return { points: GMMap.incoming((v.shared.state || {}).map), pings: _pings.filter(p => p.until > Date.now()) };
  }
  function placeMap() {
    const slot = $('#step-content [data-map-slot]');
    if (!slot) return;
    StarMap.mount('play', {
      scene: () => Sheet.mapScene(state, mapShared()), side: () => Sheet.mapSideHtml(state, mapShared()),
      tools: () => Sheet.mapToolsHtml(state), banner: () => Sheet.mapBanner(state), tap: mapTap,
      shut: () => { if (Sheet.route.mode === 'view') Object.assign(Sheet.route, { file: '', log: '', point: '' }); },
      layers: { trail: 'Where you have been', logs: 'Star logs', points: 'Points from your GM' },
      sound: n => Sound.play(n),
    }).put(slot);
  }
  function drawMap() {
    const m = StarMap.mounts.get('play');
    if (m && m.root.isConnected) m.refresh();
  }
  // A full redraw of the page that keeps what is typed in the journal's own
  // boxes (the lists under the map change when a place or log is saved).
  function redrawSocialKeep() {
    const keep = ['planet', 'note'].map(k => { const el = $(`#step-content [data-journal="${k}"]`); return el ? el.value : ''; });
    redrawJournalPage();
    ['planet', 'note'].forEach((k, i) => { const el = $(`#step-content [data-journal="${k}"]`); if (el && keep[i]) el.value = keep[i]; });
  }
  // A tap on the map: hit is what was tapped, if anything, and at is where.
  function mapTap(hit, at) {
    const R = Sheet.route, world = hit && hit.type === 'world' ? hit.id : '';
    if (R.mode === 'jump') {
      if (!world) return;
      // The start of the course: asked for, or (with nothing logged yet) the first world tapped.
      if (R.pick === 'from' || (!(state.journal || []).length && !R.from)) {
        R.from = world; R.pick = ''; R.band = '';
        if (R.to && R.to.toLowerCase() === world.toLowerCase()) R.to = '';
      } else { R.to = world; R.band = ''; }
      const e = [R.from || ((state.journal || [])[state.journal.length - 1] || {}).planet, R.to], m = StarMap.mounts.get('play');
      if (e[0] && e[1] && m) { drawMap(); m.fit(e.map(m.posOf)); }
    } else if (R.mode === 'place') {
      if (!R.place) R.place = {};
      R.place.col = StarMap.COLS[Math.min(20, Math.floor(at.x / 10))];
      R.place.row = String(Math.min(21, Math.floor(at.y / 10) + 1));
    } else if (R.mode === 'log') {
      if (!R.draft) R.draft = { kind: 'note', title: '', note: '' };
      R.draft.x = at.x; R.draft.y = at.y;
    } else {
      if (!hit && !R.file && !R.log && !R.point && R.mode === 'view') return;   // nothing open, nothing to close
      Object.assign(R, { mode: 'view', file: world, log: hit && hit.type === 'log' ? hit.id : '', point: hit && hit.type === 'point' ? hit.id : '' });
    }
    Sound.play('tab');
    drawMap();
  }
  // Read a world, a star log or a point, with the map brought to it.
  function mapOpen(what, x, y, z) {
    Object.assign(Sheet.route, { mode: 'view', draft: null, file: '', log: '', point: '' }, what);
    const m = StarMap.mounts.get('play');
    drawMap();
    if (!m || !m.root.isConnected) return;
    if (Number.isFinite(x)) m.flyTo(x, y, z || Math.max(4, m.view.z));
    if (!m.full) m.root.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  // The buttons around the map.
  function mapAct(b) {
    const R = Sheet.route, act = b.dataset.mapAct;
    if (!Array.isArray(state.starLogs)) state.starLogs = [];
    if (act === 'mode') {
      const m = ['jump', 'place', 'log'].includes(b.dataset.mode) ? b.dataset.mode : 'view';
      // Backing out of an edit goes back to the star log itself.
      const back = m === 'view' && R.mode === 'log' && R.draft && R.draft.id;
      const stay = m === 'view' && R.mode === 'visit' ? R.file : '';
      R.mode = m; R.pick = '';
      R.draft = m === 'log' ? { kind: 'note', title: '', note: '' } : null;
      if (m === 'place' && !R.place) R.place = { name: '', kind: 'planet', col: 'L', row: '10', region: '' };
      Object.assign(R, { file: stay, log: back || '', point: '' });
    } else if (act === 'info-close') Object.assign(R, { file: '', log: '', point: '' });
    else if (act === 'file-jump') {
      Object.assign(R, { mode: 'jump', pick: '', to: R.file, band: '', file: '' });
      const m = StarMap.mounts.get('play'), last = (state.journal || [])[(state.journal || []).length - 1];
      if (m && (R.from || last)) m.fit([m.posOf(R.from || last.planet), m.posOf(R.to)]);
    } else if (act === 'file-log') Object.assign(R, { mode: 'visit', visit: '' });
    else if (act === 'plan-log') Object.assign(R, { mode: 'visit', visit: '', file: R.to });
    else if (act === 'world-open') {
      const q = Sheet.planetXY(b.dataset.worldName, Sheet.mapPlaces(state));
      Sound.play('tab');
      mapOpen({ file: b.dataset.worldName }, q.x, q.y);
      return;
    } else if (act === 'point-open') {
      const p = mapShared().points.find(x => x.id === b.dataset.id);
      if (!p) return;
      Sound.play('tab');
      mapOpen({ point: p.id }, p.x, p.y);
      return;
    } else if (act === 'place-look') {
      if (!R.place) R.place = {};
      R.place.look = b.dataset.look || '';
      // Marked where it stands: a redraw would scroll the pictures back to the top.
      b.parentNode.querySelectorAll('.place-look').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); });
      Sound.play('tab');
      return;
    } else if (act === 'log-kind') {
      if (R.draft) R.draft.kind = b.dataset.kind;
    } else if (act === 'log-save') {
      const d = R.draft;
      if (!d) return;
      if (!Number.isFinite(d.x) || !Number.isFinite(d.y)) { askNotice('Tap the map to say where this star log goes.'); return; }
      const title = String(d.title || '').replace(/\s+/g, ' ').trim().slice(0, 40), note = String(d.note || '').trim().slice(0, 400);
      if (!title && !note) { askNotice('Give the star log a title or a note.'); return; }
      const old = d.id && state.starLogs.find(l => l.id === d.id);
      if (old) Object.assign(old, { kind: d.kind, title, note, x: d.x, y: d.y });
      else {
        if (state.starLogs.length >= 150) { askNotice('The map holds up to 150 star logs.'); return; }
        d.id = genId();
        state.starLogs.push({ id: d.id, kind: d.kind, title, note, x: d.x, y: d.y, t: Date.now() });
      }
      Object.assign(R, { mode: 'view', draft: null, log: d.id, file: '', point: '' });
      saveState();
      Sound.play('ignite');
      redrawSocialKeep();
      return;
    } else if (act === 'log-edit') {
      const l = state.starLogs.find(x => x.id === b.dataset.id);
      if (!l) return;
      Object.assign(R, { mode: 'log', draft: { id: l.id, kind: l.kind, title: l.title, note: l.note, x: l.x, y: l.y }, log: '', file: '', point: '' });
    } else if (act === 'log-del') {
      const l = state.starLogs.find(x => x.id === b.dataset.id);
      if (!l) return;
      askConfirm(`Delete the star log${l.title ? ' "' + l.title + '"' : ''}?`, () => {
        state.starLogs = state.starLogs.filter(x => x.id !== l.id);
        if (R.log === l.id) R.log = '';
        saveState();
        redrawSocialKeep();
      });
      return;
    } else if (act === 'log-open') {
      const l = state.starLogs.find(x => x.id === b.dataset.id);
      if (!l) return;
      Sound.play('tab');
      mapOpen({ log: l.id }, l.x, l.y);
      return;
    } else return;
    Sound.play('tab');
    drawMap();
  }

  // ── The GM's pings and points arriving ──
  // A ping, or a point newly shown, says so on whatever page is open, with a
  // button that goes to it. The map itself shows both at once.
  let _mapSeen = null, _mapSince = 0, _mapTable = '', _pingDoc = '';
  function mapNews(v) {
    if (!_pingWatch) return;
    const on = v && v.table && v.table.role === 'player' && featureOn('map') && getPlayMode() === 'play';
    const st = (v && v.table && v.shared && v.shared.state) || {};
    const stale = live => { const t = document.getElementById('map-toast'); if (t && !live.includes(t.dataset.id)) t.remove(); };
    if (!on) { stale([]); if (_mapTable) { _mapTable = ''; _pingWatch.reset(); _pings = []; _mapSeen = null; _pingDoc = ''; drawMap(); } return; }
    if (_mapTable !== v.table.id) { _mapTable = v.table.id; _mapSince = Date.now(); _pingWatch.reset(); _pings = []; _mapSeen = null; _pingDoc = ''; }
    const now = Date.now(), r = _pingWatch.read(st.pings, now), doc = JSON.stringify([st.map || null, st.pings || null]);
    _pings = r.live;
    // The table's state arrives a moment after the table itself: the points
    // that come with it were shown before, so only later ones are news.
    if (!_mapSeen && now - _mapSince > 15000) _mapSeen = new Set();
    const points = GMMap.incoming(st.map), fresh = _mapSeen ? points.filter(p => !_mapSeen.has(p.id)) : [];
    if (st.map || _mapSeen) _mapSeen = new Set(points.map(p => p.id));
    if (doc !== _pingDoc) { _pingDoc = doc; stale(points.concat(_pings).map(p => p.id)); drawMap(); }   // cleared or hidden again: the notice goes too
    const at = p => p.world || 'grid ' + StarMap.gridOf(p.x, p.y);
    if (r.fresh.length) {
      const p = r.fresh[r.fresh.length - 1];
      mapToast('ping', 'Ping from your GM', p.label ? `${p.label}, ${at(p)}` : at(p), p.until - now, p, {});
    } else if (fresh.length) {
      const p = fresh[fresh.length - 1];
      mapToast('point', 'New on the Galaxy Map', fresh.length > 1 ? `${fresh.length} points of interest` : `${p.title}, ${at(p)}`, 14000, p, { point: p.id });
    }
  }
  function mapToast(kind, title, text, ms, p, open) {
    const old = document.getElementById('map-toast');
    if (old) old.remove();
    const t = document.createElement('div');
    t.id = 'map-toast'; t.dataset.id = p.id; t.className = 'map-toast ' + kind; t.setAttribute('role', 'status');
    t.innerHTML = `<i class="map-toast-dot" aria-hidden="true"></i><div><b>${esc(title)}</b><span>${esc(text)}</span></div>
      <button type="button" class="btn btn-primary btn-sm">Show on map</button><button type="button" class="contact-del" aria-label="Close">&times;</button>`;
    const [goBtn, closeBtn] = t.querySelectorAll('button');
    const shut = () => { clearTimeout(timer); t.remove(); };
    const timer = setTimeout(shut, ms);
    closeBtn.addEventListener('click', shut);
    goBtn.addEventListener('click', () => {
      shut();
      const ix = stepIx('map');
      if (STEPS[state.step].id !== 'map') { if (ix < 0) return; goToStep(ix); }
      mapOpen(open, p.x, p.y, 4);
    });
    document.body.appendChild(t);
    Sound.play('comm');
  }

  function initMap() {
    document.addEventListener('click', e => {
      // Its panel may stand outside the page (the map filling the screen), so
      // these are listened for on the whole document.
      const j = e.target.closest('[data-journal-act]');
      if (j) { journalAct(j); return; }
      const m = e.target.closest('[data-map-act]');
      if (m) { mapAct(m); return; }
      // The jump plan's own buttons.
      const b = e.target.closest('[data-route-act]');
      if (!b) return;
      const R = Sheet.route, act = b.dataset.routeAct;
      if (act === 'from') { R.pick = 'from'; R.mode = 'jump'; }
      else if (act === 'cancel') R.pick = '';
      else if (act === 'clear') Object.assign(R, { from: '', to: '', band: '', pick: '' });
      Sound.play('tab');
      drawMap();
    });
    document.addEventListener('change', e => {
      const s = e.target.closest('[data-route]');
      if (s) {
        Sheet.route[s.dataset.route === 'drive' ? 'drive' : 'band'] = s.value;
        drawMap();
        return;
      }
      // A new place's grid square, chosen from its lists: move the outline.
      if (e.target.matches && e.target.matches('[data-place="col"], [data-place="row"]')) drawMap();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-place="name"], [data-place="region"]')) {
        e.preventDefault();
        const b = e.target.closest('.map-mode').querySelector('[data-journal-act="place-add"]');
        if (b) b.click();
      }
    });
    // What is typed into a tool's form is kept in Sheet.route, so a tap on
    // the map (which redraws the form) does not lose it.
    document.addEventListener('input', e => {
      const t = e.target;
      if (!t.matches) return;
      const R = Sheet.route;
      if (t.matches('[data-log-in]')) {
        if (!R.draft) R.draft = { kind: 'note', title: '', note: '' };
        R.draft[t.dataset.logIn === 'title' ? 'title' : 'note'] = t.value;
      } else if (t.matches('[data-visit-in]')) R.visit = t.value;
      else if (t.matches('[data-place]')) {
        if (!R.place) R.place = {};
        R.place[t.dataset.place] = t.value;
      }
    });
  }
  // Star streaks for a jump to lightspeed (the same streak a tab change can
  // play; it shares that switch in Settings > Effects).
  function hyperStreak() {
    if (!fxOn('hyper') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const old of document.querySelectorAll('.hyper-streak')) old.remove();
    const jump = document.createElement('div');
    jump.className = 'hyper-streak';
    jump.addEventListener('animationend', e => { if (e.target === jump) jump.remove(); });
    document.body.appendChild(jump);
  }

  // ── Aurebesh decoder (Holocron) ───────────────────────────────────────
  function syncAurebesh() {
    const inp = $('#step-content [data-aure-in]');
    const out = $('#step-content [data-aure-out]');
    if (inp && out) out.textContent = inp.value.toLowerCase().replace(/[^a-z0-9 .,!?'-]/g, '');
  }

  // ── Droid chatter ─────────────────────────────────────────────────────
  // The droids aboard pipe up now and then: with a rules tip right after
  // something happens on their beat (app/droidtalk.js decides who and what),
  // and with flavour on some tab changes. Switched off in Settings > Effects,
  // where the player also picks who is aboard and can switch the tips off on
  // their own. Astromechs beep, so their lines come as a sound and a
  // translation; B1 and B2 come as a double act in two bubbles.
  //
  // A tip works like a chat head: it pops out beside its droid's head at the
  // edge of the screen, then folds back into the head, which stays. Tap the
  // head to read that droid's tips again; drag it onto the X at the bottom
  // to dismiss it. Dropped anywhere else, the heads move there, snapped to
  // the nearer side. Quips and the double act just come and go.
  const CREW_KEY = 'sw_fx_droid_crew';
  const DOCK_KEY = 'sw_fx_droid_dock';   // {side: 'left'|'right', y: fraction of the screen height}
  // The portraits carry the same ?v= as the scripts (index.html prefetches
  // them under it, so they are saved for offline use with everything else).
  const DROID_IMG_V = (((document.querySelector('script[src*="app/wizard.js"]') || {}).src || '').split('v=')[1]) || '1';
  const DROIDS = {
    r2: { name: 'R2-D2', img: 'icons/droids/r2.svg', beeps: true, beat: 'Ships' },
    t3: { name: 'T3-M4', img: 'icons/droids/t3.svg', beeps: true, beat: 'Ships' },
    r5: { name: 'R5-J2', img: 'icons/droids/r5.svg', beeps: true, beat: 'Damage' },
    skippy: { name: 'Skippy the Jedi Droid', short: 'Skippy', img: 'icons/droids/skippy.svg', beeps: true, beat: 'The Force' },
    bb8: { name: 'BB-8', img: 'icons/droids/bb8.svg', beeps: true, beat: 'Travel' },
    bb9e: { name: 'BB-9E', img: 'icons/droids/bb9e.svg', beeps: true, beat: 'Your file' },
    hk47: { name: 'HK-47', img: 'icons/droids/hk47.svg', beat: 'Combat' },
    k2: { name: 'K-2SO', img: 'icons/droids/k2.svg', beat: 'Skill checks' },
    c3po: { name: 'C-3PO', img: 'icons/droids/c3po.svg', beat: 'Social' },
    c3px: { name: 'C-3PX', img: 'icons/droids/c3px.svg', beat: 'Initiative' },
    gonk: { name: 'GNK droid', img: 'icons/droids/gonk.svg', beeps: true, binary: true, beat: 'Gear' },
    pit: { name: 'Pit droids', img: 'icons/droids/pit.svg', beeps: true, beat: 'Crafting' },
    b1: { name: 'B1 battle droid', img: 'icons/droids/b1.svg', beat: 'Roger, roger' },
    b2: { name: 'B2 super battle droid', img: 'icons/droids/b2.svg', beat: 'Deadpan' },
  };
  // Who is aboard: everyone, until the player sends some away.
  function droidCrew() {
    try {
      const v = JSON.parse(localStorage.getItem(CREW_KEY));
      if (Array.isArray(v)) return v.filter(k => DROIDS[k]);
    } catch (e) { /* unreadable: everyone aboard */ }
    return Object.keys(DROIDS);
  }
  const _droidHeard = {};   // lines heard this visit, so they do not repeat soon
  // Flavour waits half a minute after anything; a tip, on its beat, only
  // waits for the last tip, so a passing quip never crowds one out.
  let _droidAt = 0, _tipAt = 0;
  // The beeping droids are only understood by a character with a rank of
  // Speaks Binary (the GM is treated as having it). Everyone else gets the
  // sound alone: the other droids understand and answer, but do not bother
  // to translate their chatter. A tip is different: a talking droid aboard
  // steps in to translate it. Nobody translates for the GNK droid
  // (binary: true), so without the talent its tips are lost.
  function speaksBinary() {
    if (getPlayMode() === 'gm') return true;
    if (!hasCharacter() || !state.speciesKey) return false;
    try { return ((Engine.derive(state) || {}).talents || []).some(t => !t.inert && t.name === 'Speaks Binary' && (t.rank || 1) >= 1); }
    catch (e) { return false; }
  }
  // Who translates this tip: the same talking droid each time it is shown.
  function droidTranslator(line) {
    const talkers = droidCrew().filter(k => DroidTalk.TRANSLATES[k]);
    if (!talkers.length) return null;
    let h = 0;
    for (const c of String(line[1])) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return talkers[h % talkers.length];
  }
  function droidLineHtml(who, line, tip) {
    const d = DROIDS[who];
    if (!d.beeps) return `<span class="droid-tr">&ldquo;${esc(line)}&rdquo;</span>`;
    const sound = d.binary ? `<span class="droid-tr">&ldquo;${esc(line[0])}&rdquo;</span>` : `<span class="droid-cue">${esc(line[0])}</span>`;
    if (speaksBinary()) return `${d.binary ? '' : sound}${d.binary ? `<span class="droid-cue">${esc(line[0])}</span>` : ''}<span class="droid-tr"><span class="droid-tag">Translation</span> &ldquo;${esc(line[1])}&rdquo;</span>`;
    const by = tip && !d.binary ? droidTranslator(line) : null;
    if (!by) return sound;
    return `${sound}<span class="droid-tr"><span class="droid-tag">${esc(DROIDS[by].name)} translates</span> &ldquo;${esc(DroidTalk.TRANSLATES[by])} ${esc(line[1])}&rdquo;</span>`;
  }
  // One bubble. below: the bubble it answers, so it sits under it; reply
  // nudges it across, so the two voices alternate sides.
  function droidBubble(who, line, below, reply) {
    const d = DROIDS[who];
    const el = document.createElement('div');
    el.className = 'droid-bubble droid-' + who + (reply ? ' droid-reply' : '');
    el.setAttribute('role', 'status');
    el.innerHTML = `<img class="droid-pic" src="${d.img}?v=${DROID_IMG_V}" alt="">
      <div class="droid-text"><span class="droid-name">${d.name}</span>${droidLineHtml(who, line)}</div>`;
    const head = document.getElementById('site-header');
    const top = below && below.isConnected ? below.getBoundingClientRect().bottom + 8
      : (head ? head.getBoundingClientRect().bottom : 70) + 12;
    el.style.top = Math.max(12, top) + 'px';
    document.body.appendChild(el);
    Sound.play('droid', { who });
    return el;
  }
  // Long enough to read: a tip stays up longer than a quip.
  const readMs = (line, beeps) => Math.max(beeps ? 5200 : 5000, Math.min(11000, 2400 + 48 * String(beeps ? line[1] : line).length));

  // ── Tip heads (the stack itself is app/chatheads.js) ──
  // Tap the stack and it fans out with that droid's tips beside it; tap
  // another head to switch, the open one (or anywhere else) to fold it.
  const TIP_KEEP = 8;               // tips kept per droid
  const _threads = {};              // who -> {tips: [line], unread, at}
  const tipStack = ChatHeads.stack({
    id: 'droid-dock', key: DOCK_KEY, side: 'right', y: 0.42, cls: 'droid-dock', label: 'Droid tips', inside: '#droid-thread',
    onTap: who => openTipThread(who),
    onDismiss: keys => { Sound.play('toggle'); keys.forEach(k => delete _threads[k]); renderTips(); },
    onFold: () => { closeTipThread(); document.querySelectorAll('.droid-pop').forEach(b => b.remove()); },
  });
  function renderTips() {
    tipStack.render(Object.keys(_threads).sort((a, b) => _threads[b].at - _threads[a].at).map(k => {
      const n = _threads[k].tips.length;
      return { key: k, img: `${DROIDS[k].img}?v=${DROID_IMG_V}`, unread: _threads[k].unread, cls: 'ch-droid droid-' + k,
        label: `${DROIDS[k].name}: ${n} tip${n === 1 ? '' : 's'}. Tap to read, drag to the X at the bottom to dismiss.` };
    }));
  }
  function closeTipThread() {
    const p = document.getElementById('droid-thread');
    if (p) p.remove();
    tipStack.flag(null, 'open', false);
  }
  // That droid's tips, newest at the bottom. The same head again folds it all.
  function openTipThread(who) {
    const t = _threads[who];
    const was = document.getElementById('droid-thread');
    if (!t || (was && was.dataset.who === who)) { tipStack.fold(); Sound.play('menu', { open: false }); return; }
    closeTipThread();
    document.querySelectorAll('.droid-pop').forEach(b => b.remove());
    t.unread = 0;
    tipStack.open();
    renderTips();
    tipStack.flag(who, 'open', true);
    const p = document.createElement('div');
    p.id = 'droid-thread';
    p.className = 'droid-thread';
    p.dataset.who = who;
    p.setAttribute('role', 'dialog');
    p.setAttribute('aria-label', DROIDS[who].name + ' tips');
    p.innerHTML = `<div class="droid-thread-head"><span class="droid-name">${DROIDS[who].name}<span class="droid-tipmark">Tips</span></span>
        <button type="button" class="droid-thread-x" data-droid-drop="${who}">Dismiss</button></div>
      <div class="droid-thread-list">${t.tips.map(l => `<div class="droid-thread-tip">${droidLineHtml(who, l, true)}</div>`).join('')}</div>`;
    document.body.appendChild(p);
    tipStack.beside(p, who);
    const list = p.querySelector('.droid-thread-list');
    list.scrollTop = list.scrollHeight;
    Sound.play('menu', { open: true });
  }
  function dropTipHead(who) {
    delete _threads[who];
    tipStack.fold();
    renderTips();
  }
  function clearTipHeads() {
    Object.keys(_threads).forEach(k => delete _threads[k]);
    tipStack.fold();
    document.querySelectorAll('.droid-bubble').forEach(b => b.remove());
    renderTips();
  }
  document.addEventListener('click', e => {
    const x = e.target.closest && e.target.closest('[data-droid-drop]');
    if (x) { Sound.play('toggle'); dropTipHead(x.dataset.droidDrop); }
  });
  // A tip pops out beside the stack, its droid's head now on top, then folds
  // back into it. Tapping it folds it at once (and counts it as read); left
  // alone, it folds when there has been time to read it, and the stack keeps
  // a count until the tips are opened.
  function popTip(who, line) {
    const t = _threads[who] || (_threads[who] = { tips: [], unread: 0, at: 0 });
    t.tips = t.tips.filter(x => x !== line).concat([line]).slice(-TIP_KEEP);
    t.unread++;
    t.at = Date.now();
    tipStack.fold();
    renderTips();
    const el = document.createElement('div');
    el.className = 'ch-pop droid-pop droid-' + who;
    el.setAttribute('role', 'status');
    el.innerHTML = `<div class="droid-text"><span class="droid-name">${DROIDS[who].name}<span class="droid-tipmark">Tip</span></span>${droidLineHtml(who, line, true)}</div>`;
    document.body.appendChild(el);
    tipStack.beside(el, who);
    tipStack.flag(who, 'talking', true);
    Sound.play('droid', { who });
    let done = false;
    const fold = read => {
      if (done) return;
      done = true;
      if (read && _threads[who] && _threads[who].unread) { _threads[who].unread--; renderTips(); }
      tipStack.flag(who, 'talking', false);
      if (!el.isConnected) return;
      el.classList.add('fold');
      setTimeout(() => el.remove(), 300);
    };
    el.addEventListener('click', () => fold(true));
    setTimeout(() => fold(false), readMs(line, DROIDS[who].beeps) + 1500);
  }

  // force: show it now, whatever the chance, the cooldown or the switch
  // (used when the player brings a droid aboard in Settings, to hear it).
  // given: {lines, tip} to say as it stands (K-2SO's odds). Returns true
  // when something was said.
  function droidSay(topic, chance, force, whoOverride, given) {
    if (!topic) return false;
    const tipTopic = !!DroidTalk.OWNERS[topic];
    if (!force) {
      if (!fxOn('droid')) return false;
      const f = droidFreq();
      if (chance != null && Math.random() > chance * f.chance) return false;
      if (Date.now() - (tipTopic ? _tipAt : _droidAt) < (tipTopic ? 20000 : 30000) * f.wait) return false;
    }
    let said;
    if (given) said = given;
    else if (whoOverride) {
      const l = DroidTalk.hello(whoOverride);
      said = l && { lines: [{ who: whoOverride, line: l }], tip: false };
    } else said = DroidTalk.pick(topic, droidCrew(), Math.random, _droidHeard, { noTips: !fxOn('tips') });
    if (!said || !said.lines.length) return false;
    _droidAt = Date.now();
    if (tipTopic) _tipAt = _droidAt;
    document.querySelectorAll('.droid-bubble').forEach(b => b.remove());
    if (said.tip) { popTip(said.lines[0].who, said.lines[0].line); return true; }
    const els = [];
    let gone = false;
    const bye = () => {
      gone = true;
      els.forEach(el => { el.classList.add('out'); setTimeout(() => el.remove(), 300); });
    };
    // The double act: each reply a beat after the line it answers.
    const GAP = 1900;
    let at = 0;
    said.lines.forEach((l, i) => {
      setTimeout(() => {
        if (gone) return;
        const el = droidBubble(l.who, l.line, els[i - 1], i % 2 === 1);
        el.addEventListener('click', bye);
        els.push(el);
      }, at);
      at += i < said.lines.length - 1 ? GAP : readMs(l.line, DROIDS[l.who].beeps);
    });
    setTimeout(() => { if (!gone) bye(); }, at);
    return true;
  }
  // The first of these topics that anyone aboard answers: a beat's tip, or
  // failing that the ordinary flavour.
  const droidSayFirst = (...tries) => tries.some(([topic, chance]) => droidSay(topic, chance));
  // Rolls in the dice tray (app/dice.js) bring the right droid in with a tip.
  window.addEventListener('sw-roll', e => {
    const r = e.detail || {};
    // Force dice on their own are Skippy's: what the results buy, and what
    // the dark ones cost.
    if (r.force) { setTimeout(() => droidSay((r.dk | 0) > (r.lt | 0) ? 'force-dark' : 'force-roll', 0.45), 2200); return; }
    let topic = null;
    if (r.ctx === 'craft') topic = r.s > 0 ? 'craft-win' : 'craft-fail';
    else if (r.ctx === 'init') topic = 'init';
    else if (r.ctx === 'combat') topic = r.vehicle ? 'shipattack' : r.de ? 'despair' : r.s > 0 ? 'attack-hit' : 'attack-miss';
    else if (r.ctx === 'skill') topic = r.de ? 'despair' : r.tr ? 'skill-triumph' : r.s <= 0 ? 'skill-fail' : r.a >= 2 ? 'skill-adv' : r.a <= -2 ? 'threat' : null;
    // Half the social checks go to C-3PO, and half the stealthy ones to
    // C-3PX (Deception is both), when they are aboard.
    if (r.ctx === 'skill' && !r.de) {
      const lbl = (r.skill || '') + ' ' + (r.label || ''), crew = droidCrew(), mine = [];
      if (crew.includes('c3po') && /\b(Charm|Negotiation|Coercion|Leadership|Deception)\b/.test(lbl)) mine.push('social-check');
      if (crew.includes('c3px') && /\b(Stealth|Skulduggery|Deception)\b/.test(lbl)) mine.push('sneak');
      if (crew.includes('bb8') && /\bAstrogation\b/.test(lbl)) mine.push('astro');
      if (mine.length && Math.random() < 0.5) {
        const mineTopic = mine[Math.floor(Math.random() * mine.length)];
        setTimeout(() => droidSay(mineTopic, 0.6), 2200);
        return;
      }
    }
    // Now and then K-2SO gives the check's real odds in place of a tip.
    if (r.ctx === 'skill' && !r.de && droidCrew().includes('k2') && Math.random() < 0.3) {
      const line = DroidTalk.oddsLine(r.dice, r.s > 0, Math.random, _droidHeard);
      if (line) { setTimeout(() => droidSay('skill-odds', 0.6, false, null, { lines: [{ who: 'k2', line }], tip: false }), 2200); return; }
    }
    if (topic) setTimeout(() => droidSay(topic, 0.45), 2200);
  });

  // The character keeps its last ten rolls (state.rolls), which go to the
  // table with the rest of the sheet, so the GM can see them. Rolls
  // made in GM mode belong to the GM, not to this character.
  const ROLLS_KEPT = 10;
  window.addEventListener('sw-roll', e => {
    if (getPlayMode() === 'gm' || !hasCharacter()) return;
    const r = e.detail || {};
    const dice = {};
    for (const [k, n] of Object.entries(r.dice || {})) if (n > 0) dice[k] = n | 0;
    const n = v => v | 0;
    const entry = { t: Date.now(), label: String(r.label || '').slice(0, 80), dice,
      s: n(r.s), a: n(r.a), tr: n(r.tr), de: n(r.de), lt: n(r.lt), dk: n(r.dk) };
    if (r.force) entry.force = 1;
    state.rolls = (Array.isArray(state.rolls) ? state.rolls : []).concat([entry]).slice(-ROLLS_KEPT);
    saveState();
  });

  // ── Start-up sequence ─────────────────────────────────────────────────
  // Once per launch (see the head script in index.html), the datapad boots:
  // the data port turns, a few status lines print one after another and a
  // bar fills, then the readout fades and the app appears behind it. About a
  // second and a half; a tap, click or key press skips it.
  function runBoot() {
    const root = document.documentElement;
    const name = (state.name || '').trim();
    const lines = [
      'Datapad // cold start',
      'Core systems ........ OK',
      navigator.onLine === false ? 'HoloNet ........ offline, local archive' : 'HoloNet link ........ OK',
      name ? 'Profile: ' + name : 'Profile: new record',
      'Ready',
    ];
    const ov = document.createElement('div');
    ov.className = 'boot-overlay';
    ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = `
      <svg class="boot-port" viewBox="-30 -30 613 613"><circle cx="276.5" cy="276.5" r="294" fill="none" stroke="currentColor" stroke-width="16"/>
        <g fill="currentColor">${['core', 'a', 'b', 'c', 'd'].map(k =>
          `<g class="${k === 'core' ? 'port-core' : 'port-ring port-' + k}" clip-path="url(#port-clip-${k})"><use href="#port-art"/></g>`).join('')}</g></svg>
      <div class="boot-lines">${lines.map((l, i) =>
        `<div class="boot-line${i === lines.length - 1 ? ' boot-ready' : ''}" style="--i:${i}"><span class="boot-caret">&gt;</span> ${esc(l)}</div>`).join('')}</div>
      <div class="boot-bar"><span></span></div>`;
    document.body.appendChild(ov);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      ['pointerdown', 'keydown'].forEach(ev => window.removeEventListener(ev, finish, true));
      root.classList.remove('boot');
      playReadout();
      ov.classList.add('boot-out');
      setTimeout(() => ov.remove(), 400);
    };
    ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, finish, true));
    setTimeout(finish, 2600);   // the port's full 2.4s turn, then a beat
  }

  // cloudLocal is exposed so the cloud layer's handling of this device's
  // characters can be exercised from outside (it is otherwise only handed to Cloud.start).
  return { init, cloudLocal };
})();

document.addEventListener('DOMContentLoaded', Wizard.init);
