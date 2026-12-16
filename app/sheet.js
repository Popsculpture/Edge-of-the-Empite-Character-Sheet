'use strict';

const Sheet = (() => {
  // The roll icon on every "send to the dice pool" button: a green Ability,
  // a blue Boost and a yellow Proficiency die circled by arrows. The arrows
  // take the button's text colour so they show on light and dark themes; the
  // dice keep their own colours. Shared with wizard.js and play.js.
  const DICE_ICON = '<svg class="roll-icon" viewBox="0 0 123 120" aria-hidden="true" focusable="false" stroke="#000" stroke-linejoin="round">'
    + '<path d="M16.39 48.58A48 48 0 0 1 29.38 29.33M93.62 29.33A48 48 0 0 1 106.61 48.58M73.92 111.36A48 48 0 0 1 49.08 111.36" fill="none" stroke="currentColor" stroke-width="8.5" stroke-linecap="round"/>'
    + '<path d="M61.5 2 84.5 27.5 61.5 53 38.5 27.5Z" fill="#0bda51" stroke-width="2"/>'
    + '<rect x="2" y="59" width="44" height="44" fill="#90d5ff" stroke-width="2"/>'
    + '<polygon points="121 81 108.5 102.65 83.5 102.65 71 81 83.5 59.35 108.5 59.35" fill="#ebeb00" stroke-width="2"/>'
    + '</svg>';
  // The Force Pool's roll button: a white Force die instead of the pool icon.
  // Same 123 x 120 frame as the pool icon, so the two sit at the same size.
  const FORCE_ICON = '<svg class="roll-icon force-die-icon" viewBox="0 0 123 120" aria-hidden="true" focusable="false">'
    + '<polygon points="121 60 91.25 111.53 31.75 111.53 2 60 31.75 8.47 91.25 8.47" fill="#fafafa" stroke="#000" stroke-width="2" stroke-linejoin="round"/>'
    + '</svg>';
  // The galactic credit sign. Goes in front of an amount in place of the
  // letters "cr"; its gold comes from .credit-icon in style.css.
  const CREDIT_ICON = '<svg class="credit-icon" viewBox="0 0 504 569" role="img" aria-label="credits" focusable="false">'
    + '<path fill="currentColor" d="M0 115H504L199 569H59L280 240H0ZM42 0H79V350H42ZM136 0H173V350H136Z"/>'
    + '</svg>';

  // The ship from the owner's icon, seen from above (256-unit box).
  // Drawn at the heart of each ship's defense schematic.
  const SHIP_ART = '<g fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(-12.63 -3.19) scale(0.2276)"><ellipse cx="758.347" cy="291.618" rx="48.9" ry="46.465"/><ellipse cx="723.825" cy="163.677" rx="26.672" ry="25.345"/><ellipse cx="499.26" cy="163.677" rx="26.672" ry="25.345"/><path d="M709.448,291.618l97.799,0"/><path d="M592.692,732.557l0.562,-42.674l-0.562,42.674Z"/><path d="M631.578,732.557l1.686,-42.674"/><ellipse cx="465.92" cy="291.618" rx="48.9" ry="46.465"/><path d="M241.686,551.243l250.479,-528.592l77.287,1.669l0.878,203.137"/><path d="M659.069,227.457l0,-204.806l73.774,-0l248.02,505.139"/><ellipse cx="518.866" cy="996.084" rx="33.341" ry="31.681"/><ellipse cx="499.26" cy="1078.202" rx="33.341" ry="31.681"/><ellipse cx="610.205" cy="1011.439" rx="33.341" ry="31.681"/><ellipse cx="610.205" cy="1098.898" rx="33.341" ry="31.681"/><ellipse cx="699.436" cy="997.419" rx="33.341" ry="31.681"/><ellipse cx="721.744" cy="1078.202" rx="33.341" ry="31.681"/><path d="M178.175,697.617c53.312,-195.011 178.35,-307.099 372.183,-339.655"/><path d="M329.554,720.984c34.182,-129.502 100.885,-196.627 214.689,-221.302"/><path d="M678.233,498.999c67.522,16.667 118.462,51.954 154.327,104.171"/><path d="M879.904,679.258l11.417,41.727"/><path d="M885.612,832.394c-14.763,54.334 -47.754,102.307 -95.132,144.791"/><path d="M898.972,1100.696c74.851,-63.082 129.226,-142.084 151.314,-246.187"/><path d="M315.183,1089.848c-74.084,-62.206 -121.198,-140.317 -139.643,-235.338"/><path d="M329.554,835.813c14.526,56.612 47.514,101.169 93.697,141.373"/><path d="M678.233,358.184c118.998,10.98 221.19,67.426 305.057,185.226"/><path d="M178.175,697.617l302.758,46.734"/><path d="M178.175,854.509l302.758,-44.23"/><path d="M747.658,810.279l302.628,44.23"/><path d="M743.858,744.778l306.428,-47.161"/><path d="M1030.267,629.42c10.534,24.984 16.379,46.061 20.018,68.197"/><path d="M763.973,531.545l85.191,-110.993"/><path d="M518.061,688.438l-126.469,-94.302"/><path d="M258.587,712.154l0.905,127.969l-88.385,-29.01l-0.274,-66.335l87.754,-32.624Z"/><path d="M973.13,712.154l85.347,31.021l-0.36,67.979l-90.028,28.97l5.041,-127.969Z"/><ellipse cx="614.295" cy="777.789" rx="133.362" ry="126.723"/><path d="M291.47,1118.222l231.751,-247.861"/><path d="M291.47,1118.222c200.429,146.451 409.961,163.162 631.468,9.18l-222.199,-249.525"/><ellipse cx="614.295" cy="774.798" rx="44.454" ry="42.241"/><path d="M539.092,621.58l146.412,-2.051l-22.304,-392.073l-102.165,2.051l-21.944,392.073Z"/><path d="M678.233,660.586l308.654,-114.832"/><path d="M731.981,710.791l297.381,-86.623"/><path d="M986.887,545.754l0,-66.354l20.46,-38.455l61.607,0c0,0 16.972,30.016 17.422,38.562c0.45,8.546 1.124,127.936 1.124,127.936l-57.233,16.725"/><path d="M993.407,497.776c36.74,7.02 71.782,4.738 89.034,-1.068"/><path d="M1029.363,447.025l-11.148,49.875" stroke-width="12"/><path d="M1045.808,447.025l12.928,49.875" stroke-width="12"/></g></g>';

  // A ship's four defense zones as a schematic: the freighter in the middle,
  // a shield arc on each side that glows brighter the higher its rating, and
  // the number and zone name beside each arc. An unshielded zone is a faint
  // dashed outline.
  //
  // The crew can angle the deflectors: entry.shields holds the points as they
  // are set now, [fore, starboard, aft, port]. Given a fleet ref (the data-
  // attributes that name the ship), each zone that exists becomes a button;
  // wizard.js initShipShields() moves a point from one to another.
  const SHIELD_ZONES = [['Fore', 'fore', -90], ['Stbd', 'starboard', 0], ['Aft', 'aft', 90], ['Port', 'port', 180]];
  // Where a ship's defense points sit: the factory setting (base), the
  // setting now (cur), which zones the ship has at all (silhouette 4 and
  // under has fore and aft only), and whether the crew has moved any.
  function shipShields(v, entry) {
    const base = [v.defFore, v.defStarboard, v.defAft, v.defPort].map(n => Math.max(0, Math.min(4, Number(n) || 0)));
    const sides = (Number(v.silhouette) || 0) >= 5;
    const has = [true, sides, true, sides];
    const total = base.reduce((a, b) => a + b, 0);
    let cur = base;
    const s = entry && entry.shields;
    if (Array.isArray(s) && s.length === 4) {
      const c = s.map(n => Math.max(0, Math.min(4, Math.round(Number(n)) || 0)));
      // Only the same points, re-arranged among zones the ship has, count.
      if (c.reduce((a, b) => a + b, 0) === total && c.every((n, i) => has[i] || n === base[i])) cur = c;
    }
    return { base, cur, has, total, angled: cur.some((n, i) => n !== base[i]) };
  }
  function shipSchematic(v, entry, ref) {
    const sh = shipShields(v, entry);
    const live = !!ref && sh.total > 0;   // there are points to move, and a ship to move them on
    const C = 90, R = 62, HALF = 34;   // centre, arc radius, half the arc's sweep (degrees)
    const at = (deg, r) => {
      const a = deg * Math.PI / 180;
      return [(C + r * Math.cos(a)).toFixed(1), (C + r * Math.sin(a)).toFixed(1)];
    };
    const arcs = SHIELD_ZONES.map(([label, key, mid], i) => {
      const n = sh.cur[i], diff = n - sh.base[i];
      const [x1, y1] = at(mid - HALF, R), [x2, y2] = at(mid + HALF, R);
      const path = `M${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}`;
      const [tx, ty] = at(mid, R + 17);
      const shield = n
        ? `<path class="ship-arc-glow" d="${path}" style="stroke-width:${6 + n * 3};opacity:${0.12 + n * 0.08}"/>`
          + `<path class="ship-arc" d="${path}" style="stroke-width:${2 + n};opacity:${0.5 + n * 0.125}"/>`
        : `<path class="ship-arc ship-arc-none" d="${path}"/>`;
      // The tap target: the whole quarter of the display on that side.
      let hit = '';
      if (live && sh.has[i]) {
        const [ax, ay] = at(mid - 45, 24), [bx, by] = at(mid - 45, 92), [cx, cy] = at(mid + 45, 92), [dx, dy] = at(mid + 45, 24);
        hit = `<path class="ship-zone-hit" d="M${ax} ${ay}L${bx} ${by}A92 92 0 0 1 ${cx} ${cy}L${dx} ${dy}A24 24 0 0 0 ${ax} ${ay}Z" `
          + `data-ship-shield="${i}" ${ref} role="button" tabindex="0" aria-label="${key} shield, ${n} ${n === 1 ? 'point' : 'points'}"/>`;
      }
      return `<g class="ship-zone${live && !sh.has[i] ? ' absent' : ''}${diff > 0 ? ' up' : diff < 0 ? ' down' : ''}" data-zone="${i}">`
        + shield
        + `<text class="ship-arc-val" x="${tx}" y="${(+ty + 1).toFixed(1)}">${n}</text>`
        + (diff ? `<text class="ship-arc-delta" x="${(+tx + 8).toFixed(1)}" y="${(+ty - 3).toFixed(1)}">${diff > 0 ? '+' : '&minus;'}${Math.abs(diff)}</text>` : '')
        + `<text class="ship-arc-lbl" x="${tx}" y="${(+ty + 11).toFixed(1)}">${label}</text>`
        + hit + `</g>`;
    }).join('');
    const said = SHIELD_ZONES.map(([, key], i) => `${key} ${sh.cur[i]}`).join(', ');
    return `<svg class="ship-schematic${live ? ' live' : ''}" viewBox="0 0 180 180" role="${live ? 'group' : 'img'}" aria-label="Defense: ${said}">`
      + `<circle class="ship-ring" cx="${C}" cy="${C}" r="${R}"/>`
      + arcs
      + `<g class="ship-art" transform="translate(${C - 36} ${C - 36}) scale(${(72 / 256).toFixed(4)})">${SHIP_ART}</g>`
      + `<g class="ship-sparks"><circle cx="72" cy="78" r="2.2"/><circle cx="108" cy="96" r="1.8"/><circle cx="86" cy="112" r="2"/><circle cx="102" cy="70" r="1.6"/></g>`
      + `</svg>`;
  }

  const GAME_NAMES = {
    eote: 'Edge of the Empire',
    aor:  'Age of Rebellion',
    fad:  'Force and Destiny',
  };

  function render(container, state, derived) {
    const species = Engine.getSpecies(state.speciesKey);
    const career  = Engine.getCareer(state.careerKey);
    const spec    = Engine.getSpec(state.specKey);
    // Effective characteristics include always-on talent bonuses (e.g. Dedication).
    const chars   = (derived && derived.characteristics) || state.characteristics || {};
    const vBlock  = vehicleBlock(state, derived);

    // Play mode's HUD runs, by default, in order of how often each part is
    // used at the table, after the characteristics (kept on top as a slim row): the stats
    // you track every turn, then what you roll every turn,
    // then what comes up now and then, then reference. An active Critical
    // Injury changes every roll, so while there is one its panel sits right
    // under the alerts; with none it is only the button to roll one, lower
    // down. The Sheet at the end of Creation reviews a build, so it keeps
    // the classic order with the characteristics first.
    // The player can fold any panel below the stats and set their order
    // (Settings > HUD layout); the default order is HUD_PANELS'.
    const play = document.body.classList.contains('play-mode');
    const hurt = Array.isArray(state.crits) && state.crits.length > 0;
    const hud = play ? {
      party: () => partyBlock(),
      crit: () => critBlock(state),
      destiny: () => destinyBlock(state),
      init: () => initBlock(state, derived),
      turn: () => turnBlock(state, derived),
      weapons: () => weaponBlock(state, derived),
      force: () => forcePowersBlock(state, derived),
      skills: () => skillsBlock(derived, chars),
      talents: () => talentsBlock(derived, species, state),
      medbay: () => medbayBlock(state, derived),
      session: () => sessionBlock(state),
      companions: () => companionsBlock(state),
      hangar: () => vBlock,
      equipment: () => equipmentBlock(state, derived),
    } : null;
    const hidden = play ? hudMarks('hide') : [];
    const seq = play ? hudOrder().filter(k => !hidden.includes(k) || (k === 'crit' && hurt)) : [];
    // An active Critical Injury changes every roll: its panel goes to the top.
    if (hurt) { seq.splice(seq.indexOf('crit'), 1); seq.unshift('crit'); }
    const order = play ? [
      headerBlock(state, species, career, spec),
      charsBlock(chars, derived),
      derivedBlock(derived, state),
      alertBlock(state, derived),
      ...seq.map(k => { const html = hud[k](); return html ? `<div class="hud-slot" data-hud="${k}">${html}</div>` : ''; }),
    ] : [
      headerBlock(state, species, career, spec),
      charsBlock(chars, derived),
      derivedBlock(derived, state),
      skillsBlock(derived, chars),
      talentsBlock(derived, species, state),
      backgroundBlock(state),
      weaponBlock(state, derived),
      equipmentBlock(state, derived),
      companionsBlock(state),
      vBlock,
    ];
    container.innerHTML = `
      <div class="sheet-root">
        ${order.join('')}
      </div>`;
    if (play) { foldHudPanels(container); markHudPins(container); }
    // The redraw replaced the derived strip with a full-height one; put it
    // straight back into its compact pinned form if the page is scrolled past
    // it, before the browser paints the swap.
    syncStickyStrip(true);
  }

  // Play mode's Social tab: the character's Obligation (or Duty, or
  // Morality), contacts and notes, which used to sit at the foot of the sheet.
  function renderSocial(container, state) {
    const panels = portraitBlock(state) + idCardBlock(state) + crawlBlock(state) + omsBlock(state) + contactsBlock(state) + notesBlock(state) + backgroundBlock(state, true);
    container.innerHTML = `
      <div class="step-header"><h2>Profile</h2>
        <p>Who your character is: their ID card and portrait, their story, their Obligation, Duty or Morality, the people they know, your notes and their background.</p></div>
      <div class="sheet-root social-root">
        ${panels || '<div class="sheet-panel" style="grid-column:1/-1"><div class="contacts-empty">Nothing here yet.</div></div>'}
      </div>`;
  }

  // ── HUD layout ─────────────────────────────────────────────────────────
  // The panels below the Derived Stats, in their default order, with what
  // the layout menu (wizard.js) calls them and, for the ones that only show
  // now and then, when. The order and which panels are folded belong to the
  // device, not the character, so they are kept in localStorage.
  const HUD_PANELS = [
    ['party', 'Party', 'At a table'],
    ['destiny', 'Destiny Pool'],
    ['init', 'Initiative'],
    ['turn', 'My turn'],
    ['weapons', 'Weapons'],
    ['force', 'Force Powers', 'Force users'],
    ['skills', 'Skills'],
    ['talents', 'Talents & Abilities'],
    ['medbay', 'Medbay'],
    ['crit', 'Critical Injuries', 'While you have one it moves to the top, and shows even if hidden'],
    ['session', 'Obligation, Duty or Morality'],
    ['companions', 'Companions', 'Once you have one'],
    ['hangar', 'Hangar', 'Once you have a ship'],
    ['equipment', 'Equipment'],
  ];
  // The HUD layout's pin and eye icons (the player's own drawings).
  const HUD_ICONS = {
    unpin: '<svg class="hud-ico" viewBox="0 0 3480 4092" fill="currentColor" aria-hidden="true" focusable="false"><path d="M0,4093.667c0.042,-3.958 62,-122.875 125.875,-241.583c17.292,-32.083 52.5,-97.708 78.292,-145.833c69.75,-130.125 73.958,-137.917 100,-185.417c30.333,-55.25 123.958,-230.167 235.292,-439.583c47.542,-89.375 93.083,-174.958 101.208,-190.208l14.792,-27.667l-14.208,-12.292c-164.458,-142.625 -251.917,-218.5 -289.167,-251.083c-25.208,-22 -73,-63.292 -106.25,-91.708c-33.208,-28.458 -77.458,-66.792 -98.292,-85.208c-20.792,-18.417 -59.667,-52.833 -86.333,-76.458l-48.542,-42.917l24.875,-49.625c39.542,-78.917 121.333,-231.042 124.875,-232.375c1.792,-0.708 14.25,-7.833 27.625,-15.917c13.417,-8.083 46,-26.083 72.375,-39.958c26.417,-13.917 65.792,-35.083 87.583,-47.042c21.792,-11.958 79.25,-42.625 127.708,-68.167c72.958,-38.458 91.25,-46.458 106.25,-46.5c21.917,0 250.292,17.792 374.75,29.25c49.458,4.583 97.5,8.292 106.75,8.292l16.833,0l41.458,-57.292c22.792,-31.5 72.167,-100.417 109.75,-153.125c37.542,-52.708 106.375,-149.042 152.958,-214.083c46.583,-65.083 86.292,-121.333 88.25,-125c3.75,-7.125 -1.208,-15.583 -45.833,-78.292c-40.75,-57.333 -199.875,-286.333 -207.917,-299.292l-7.792,-12.5l31.083,-79.167c143.917,-366.833 277.333,-700.125 282.125,-704.708c2.667,-2.583 33,-14.542 67.375,-26.5c34.375,-12 107.5,-37.542 162.5,-56.75c55,-19.208 101.167,-34.917 102.583,-34.958c8.375,-0.042 157.208,117.917 291.583,231.125c143,120.458 349.375,297.583 407.917,350.125c12.75,11.458 45.583,39.583 72.917,62.5c27.292,22.917 61.125,52 75.125,64.583c29.667,26.667 212.708,184.208 363.167,312.5c22.833,19.5 80.542,69.167 128.208,110.417c47.667,41.25 94.625,81.542 104.333,89.583c36.542,30.167 158.542,136.458 163.583,142.542c4.083,4.917 5,45.708 4.167,182.958l-1.083,176.583l-47.917,28.833c-26.375,15.875 -72.292,43.167 -102.083,60.708c-29.792,17.542 -121.667,71.917 -204.167,120.833c-150.917,89.542 -317.333,187.375 -370.083,217.583l-28.458,16.292l-50.708,-20.792c-27.917,-11.417 -85.458,-35.125 -127.833,-52.625c-73.333,-30.25 -115.875,-47.625 -158.875,-64.792l-19.25,-7.708l-24.25,34.167c-60,84.625 -108.417,152.5 -122.5,171.667c-8.375,11.458 -40.542,56.458 -71.417,100c-30.875,43.542 -83.75,117.833 -117.458,165.083l-61.333,85.958l45.333,93.208c50.5,103.875 87.625,183.25 156.208,333.958l14.75,32.375l-72.292,217.333l-72.333,217.375l-143.708,143.333l-143.708,143.375l-42.167,-34.75c-64.292,-53 -71.083,-58.625 -164.917,-137.083c-48.125,-40.208 -149.5,-125.5 -225.292,-189.542c-220.375,-186.25 -289.667,-244.542 -311.167,-261.708l-20.083,-16.125l-40.5,39.458c-39.167,38.167 -131.75,130.292 -683.167,679.917c-142.667,142.167 -259.375,256.667 -259.375,254.417Zm1759.5,-697.542l30.792,-26.833l51.333,-135.667c28.25,-74.667 55.667,-146.833 60.958,-160.458l9.583,-24.75l-30.625,-69c-16.875,-37.958 -46.917,-104.625 -66.833,-148.167c-19.917,-43.542 -47.458,-104.5 -61.208,-135.417c-13.792,-30.917 -33.417,-74.667 -43.625,-97.167l-18.625,-40.917l31.833,-44.5c17.5,-24.458 66.5,-93.25 108.917,-152.833c42.417,-59.583 86,-120.5 96.833,-135.417c10.833,-14.917 40.375,-56.167 65.625,-91.667c61.333,-86.208 232,-323.375 270.458,-375.875c11.292,-15.333 23.292,-27.958 26.75,-28.042c3.458,-0.042 45.625,15.917 93.75,35.458c48.125,19.542 141.458,57.208 207.417,83.667l119.875,48.083l38.458,-22.958c21.125,-12.625 60.917,-35.958 88.417,-51.875c27.5,-15.917 76.25,-44.75 108.333,-64.042c32.083,-19.333 78.958,-46.958 104.167,-61.375c25.208,-14.458 64.583,-37.375 87.5,-50.958c22.917,-13.583 47.75,-27.833 55.208,-31.667l13.542,-6.958l0,-122.25l-40.625,-34.833c-75.333,-64.625 -193.5,-167.792 -325.75,-284.5c-209.167,-184.542 -384.208,-336.917 -510.542,-444.375c-9.458,-8.042 -46.167,-40 -81.583,-71.042c-66.042,-57.875 -133.667,-116 -312.333,-268.333c-56.167,-47.875 -106.875,-91.458 -112.75,-96.792l-10.667,-9.708l-45.583,14.417l-45.583,14.458l-47.417,122.042c-49.792,128.208 -73.417,188.708 -119.333,305.375c-15.333,38.958 -31.583,80.708 -36.083,92.792l-8.25,21.917l28.875,38.5c43.042,57.333 193.417,263.792 238.583,327.542l24.708,34.875l-23.667,33.875c-13,18.583 -38.958,54.458 -57.625,79.667c-127.917,172.5 -243.583,329 -259.833,351.5c-10.542,14.583 -49.875,68 -87.417,118.75c-37.542,50.75 -82.542,111.667 -100,135.458c-24.5,33.333 -92.958,125.833 -98.417,132.958c-0.5,0.667 -22.25,-0.75 -48.375,-3.083c-26.083,-2.375 -86.792,-7.208 -134.917,-10.75c-48.125,-3.542 -143.417,-11.042 -211.75,-16.708c-186.375,-15.333 -154.625,-20.875 -296.208,51.792l-120.5,61.792l-13.667,26.667c-7.542,14.625 -13.792,28.708 -13.917,31.208c-0.125,2.542 34.875,34.417 77.708,70.833c42.875,36.458 87.542,74.667 99.292,85c11.708,10.333 44.375,38.458 72.542,62.5c28.167,24.042 83.5,71.875 122.958,106.25c83.208,72.5 289.125,248.542 374.625,320.292c32.417,27.167 82.333,69.667 111,94.458c28.667,24.75 76.583,65.333 106.542,90.125c29.958,24.833 83.417,69.833 118.75,100.042c54.708,46.75 160.417,136.125 228.875,193.458c10.333,8.625 30.917,26.083 45.833,38.75c14.917,12.667 28.375,22.625 30,22.125c1.583,-0.5 16.75,-13 33.667,-27.708Z"/></svg>',
    pin: '<svg class="hud-ico" viewBox="0 0 595 718" fill="currentColor" aria-hidden="true" focusable="false"><g transform="matrix(1,0,0,1,-329.783503,-203)"> <path d="M601.802,911.21C601.802,904.985 555.36,795.76 553.96,790.75L552.92,787L356,787L356,710.58L371.26,695.04C379.65,686.49 403.3,662.51 423.82,641.75L461.12,604L538,604L538.23,555.75C538.35,529.21 538.46,491.07 538.48,471L538.5,434.5L427.96,433.5L423.64,426C421.26,421.88 416.93,414.45 414.02,409.5C411.11,404.55 403.92,392.18 398.03,382C386.39,361.87 361.94,319.87 353.49,305.5C350.58,300.55 343.87,289.13 338.58,280.12C332.39,269.59 329.28,263.35 329.85,262.62C330.34,262.01 339.01,251.2 349.12,238.61C359.23,226.01 369.73,212.85 372.46,209.36L377.41,203L626.96,203.05L876.5,203.1L884.5,213.54C893.49,225.28 897.78,230.78 912.64,249.65C918.34,256.88 923,263.43 923,264.2C923,264.98 921.59,267.83 919.86,270.55C912.22,282.6 859.27,369.97 852.32,382C849.93,386.12 842,399.4 834.69,411.5L821.39,433.5L767.7,433.76L714,434.02L714,604L791.58,604L820.04,633.17C835.69,649.22 859.18,673.18 872.23,686.42L895.95,710.5L895.98,747.75L896,785L876.25,785.14C865.39,785.22 821.24,785.56 778.15,785.89L699.8,786.5L697.5,795.5C696.24,800.45 692.18,816.2 688.48,830.5C684.78,844.8 674.739,871.246 670.489,887.746C653.929,951.936 655.196,882.77 639.573,909.273C634.866,917.259 601.801,919.425 601.802,911.21Z"/> </g> <g transform="matrix(0.89071,0,0,1,33.31685,-156.26087)"> <path d="M196.823,852.72C268.25,865.84 334.74,865.77 396.373,852.72" style="fill:none;stroke:currentColor;stroke-width:21.12px;"/> </g></svg>',
    eye: '<svg class="hud-ico" viewBox="0 0 122.88 83.78" fill="currentColor" aria-hidden="true" focusable="false"><g><path d="M95.73,10.81c10.53,7.09,19.6,17.37,26.48,29.86l0.67,1.22l-0.67,1.21c-6.88,12.49-15.96,22.77-26.48,29.86 C85.46,79.88,73.8,83.78,61.44,83.78c-12.36,0-24.02-3.9-34.28-10.81C16.62,65.87,7.55,55.59,0.67,43.1L0,41.89l0.67-1.22 c6.88-12.49,15.95-22.77,26.48-29.86C37.42,3.9,49.08,0,61.44,0C73.8,0,85.45,3.9,95.73,10.81L95.73,10.81z M60.79,22.17l4.08,0.39 c-1.45,2.18-2.31,4.82-2.31,7.67c0,7.48,5.86,13.54,13.1,13.54c2.32,0,4.5-0.62,6.39-1.72c0.03,0.47,0.05,0.94,0.05,1.42 c0,11.77-9.54,21.31-21.31,21.31c-11.77,0-21.31-9.54-21.31-21.31C39.48,31.71,49.02,22.17,60.79,22.17L60.79,22.17L60.79,22.17z M109,41.89c-5.5-9.66-12.61-17.6-20.79-23.11c-8.05-5.42-17.15-8.48-26.77-8.48c-9.61,0-18.71,3.06-26.76,8.48 c-8.18,5.51-15.29,13.45-20.8,23.11c5.5,9.66,12.62,17.6,20.8,23.1c8.05,5.42,17.15,8.48,26.76,8.48c9.62,0,18.71-3.06,26.77-8.48 C96.39,59.49,103.5,51.55,109,41.89L109,41.89z"/></g></svg>',
    eyeOff: '<svg class="hud-ico" viewBox="0 0 122.88 96.32" fill="currentColor" aria-hidden="true" focusable="false"><g><path d="M104.54,23.28c6.82,6.28,12.8,14.02,17.67,22.87l0.67,1.22l-0.67,1.21c-6.88,12.49-15.96,22.77-26.48,29.86 c-8.84,5.95-18.69,9.67-29.15,10.59l6.73-11.66c5.25-1.42,10.24-3.76,14.89-6.9c8.18-5.51,15.29-13.45,20.79-23.1 c-2.98-5.22-6.43-9.94-10.26-14.05L104.54,23.28L104.54,23.28z M88.02,0l17.84,10.3L56.2,96.32l-17.83-10.3l0.69-1.2 c-4.13-1.69-8.11-3.83-11.9-6.38C16.62,71.35,7.55,61.07,0.67,48.59L0,47.37l0.67-1.22C7.55,33.67,16.62,23.39,27.15,16.3 C37.42,9.38,49.08,5.48,61.44,5.48c7.35,0,14.44,1.38,21.14,3.94L88.02,0L88.02,0L88.02,0z M44.36,75.63l5-8.67 c-5.94-3.78-9.89-10.42-9.89-17.99c0-11.77,9.54-21.31,21.31-21.31c3.56,0,6.92,0.87,9.87,2.42l6.61-11.44 c-5.04-1.85-10.35-2.85-15.83-2.85c-9.61,0-18.71,3.06-26.76,8.48c-8.18,5.51-15.29,13.45-20.8,23.11 c5.5,9.66,12.62,17.6,20.8,23.1C37.76,72.55,41,74.28,44.36,75.63L44.36,75.63z M63.93,41.74l6.73-11.66 c-1.82-0.95-3.77-1.64-5.79-2.03c-1.45,2.18-2.31,4.82-2.31,7.67C62.56,37.88,63.06,39.93,63.93,41.74L63.93,41.74L63.93,41.74z"/></g></svg>',
  };
  const HUD_ORDER_KEY = 'sw_hud_order', HUD_FOLD_KEY = 'sw_hud_fold';
  // Pinned panels stick under the Derived Stats once scrolled to; hidden
  // ones are left off the HUD. Each is a list of panel keys.
  const HUD_MARK_KEYS = { pin: 'sw_hud_pin', hide: 'sw_hud_hide' };
  function hudMarks(kind) {
    const v = readJson(HUD_MARK_KEYS[kind], []);
    return Array.isArray(v) ? v.filter(k => typeof k === 'string') : [];
  }
  function setHudMark(kind, key, on) {
    const list = hudMarks(kind).filter(k => k !== key);
    if (on) list.push(key);
    try { localStorage.setItem(HUD_MARK_KEYS[kind], JSON.stringify(list)); } catch (e) { /* remembered until reload */ }
  }
  const readJson = (k, dflt) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? dflt : v; } catch (e) { return dflt; } };
  // The saved order, less anything this version does not know, with any
  // panel it does not mention (a newer one) at its default place.
  function hudOrder() {
    const all = HUD_PANELS.map(p => p[0]);
    const saved = readJson(HUD_ORDER_KEY, []);
    const out = (Array.isArray(saved) ? saved : []).filter((k, i, a) => all.includes(k) && a.indexOf(k) === i);
    all.forEach((k, i) => { if (!out.includes(k)) out.splice(Math.min(i, out.length), 0, k); });
    return out;
  }
  function setHudOrder(keys) {
    try {
      if (keys) localStorage.setItem(HUD_ORDER_KEY, JSON.stringify(keys));
      else localStorage.removeItem(HUD_ORDER_KEY);
    } catch (e) { /* full: the order holds until the page reloads */ }
  }
  // Open or folded, per panel. The panels that fold by design (Destiny Pool,
  // Initiative, My turn, Medbay, Critical Injuries, the session checks)
  // start folded; the rest start open.
  const FOLD_FIRST = new Set(['destiny', 'init', 'turn', 'medbay', 'crit', 'session', 'session-morality']);
  const isHudFold = id => FOLD_FIRST.has(id) || id.startsWith('hud:');
  let _hudFold = null;
  function hudFoldOpen(id) {
    if (!_hudFold) _hudFold = readJson(HUD_FOLD_KEY, {}) || {};
    return typeof _hudFold[id] === 'boolean' ? _hudFold[id] : !FOLD_FIRST.has(id);
  }
  function setHudFold(id, open) {
    hudFoldOpen(id);
    _hudFold[id] = open;
    try { localStorage.setItem(HUD_FOLD_KEY, JSON.stringify(_hudFold)); } catch (e) { /* remembered until reload */ }
  }
  // Panels built without a fold get one here: the title becomes the bar
  // that opens and closes it, with a chevron, and the rest goes in its
  // .card-detail. The click handling is the cards' (wizard.js).
  function foldHudPanels(root) {
    root.querySelectorAll('.hud-slot > .sheet-panel:not([data-talent-toggle])').forEach(p => {
      const title = p.querySelector(':scope > .sheet-panel-title');
      if (!title) return;   // the party strip has no title to fold to
      const id = 'hud:' + p.parentElement.dataset.hud, open = hudFoldOpen(id);
      p.classList.add('hud-fold', 'hud-fold-auto');
      p.classList.toggle('open', open);
      p.dataset.talentToggle = id;
      const body = document.createElement('div');
      body.className = 'card-detail hud-body';
      while (title.nextSibling) body.appendChild(title.nextSibling);
      p.appendChild(body);
      title.insertAdjacentHTML('beforeend', `<button type="button" class="card-chev" data-card-chev aria-expanded="${open}" aria-label="Show or hide the panel">&#9662;</button>`);
    });
  }

  // Back to the HUD as it comes: the default order, nothing pinned or
  // hidden, every panel open or folded as it starts.
  function resetHud() {
    [HUD_ORDER_KEY, HUD_FOLD_KEY, HUD_MARK_KEYS.pin, HUD_MARK_KEYS.hide].forEach(k => {
      try { localStorage.removeItem(k); } catch (e) { /* nothing saved to clear */ }
    });
    _hudFold = null;
  }

  // Pinned panels: position: sticky under the Derived Stats (at their
  // compact height, --strip-pin-h), each one below the pinned panels above
  // it (--pin-off). A ResizeObserver restacks them as they fold and unfold.
  // Run again after a panel is swapped in place (wizard.js redrawTablePanels).
  let _pinWatch = null;
  function markHudPins(root) {
    const pins = hudMarks('pin');
    root.querySelectorAll('.hud-slot').forEach(slot => {
      const p = slot.firstElementChild;
      if (!p || !pins.includes(slot.dataset.hud) || p.classList.contains('hud-pinned')) return;
      p.classList.add('hud-pinned');
      const title = p.querySelector(':scope > .sheet-panel-title');
      if (title) title.insertAdjacentHTML('afterbegin', `<span class="hud-pin-mark" title="Pinned (Settings, HUD layout)">${HUD_ICONS.pin}</span>`);
    });
    if (_pinWatch) _pinWatch.disconnect();
    const list = [...root.querySelectorAll('.hud-pinned')];
    if (list.length && typeof ResizeObserver === 'function') {
      _pinWatch = new ResizeObserver(stackPins);
      list.forEach(p => _pinWatch.observe(p));
    }
    stackPins();
  }
  function stackPins() {
    let off = 0;
    document.querySelectorAll('.sheet-root .hud-pinned').forEach(p => {
      const v = off + 'px';
      if (p.style.getPropertyValue('--pin-off') !== v) p.style.setProperty('--pin-off', v);
      off += p.offsetHeight;
    });
    syncPins();
  }
  // A pinned panel that has stuck gets a shadow, like the strip.
  function syncPins() {
    document.querySelectorAll('.sheet-root .hud-pinned').forEach(p => {
      const at = parseFloat(getComputedStyle(p).top) || 0;
      p.classList.toggle('pin-stuck', window.scrollY > 0 && p.getBoundingClientRect().top <= at + 1);
    });
  }

  // ── Pinned Derived Stats strip ─────────────────────────────────────────
  // The strip is position: sticky. Its full form scrolls up under the site
  // header with the page until only as much of it is left showing as its
  // compact form is tall; there it gains .stuck, which swaps in the compact
  // form (about half the height, with the wound, strain and Force buttons
  // still live) in that same place. A bottom margin of the height it lost
  // (--strip-rise) keeps its room in the page, so nothing below it moves
  // when it pins or lets go: the page only ever moves with the finger.
  const STRIP_MS = 260;
  let _stripTimer = 0;
  function stickyTop() {
    const head = document.getElementById('sticky-top');
    const h = head ? Math.round(head.getBoundingClientRect().height) : 0;
    const root = document.documentElement;
    if (root.style.getPropertyValue('--sticky-h') !== h + 'px') root.style.setProperty('--sticky-h', h + 'px');
    return h;
  }
  // The top of the strip's own place in the page, wherever sticky is showing
  // it: under whatever comes before it in the sheet's grid.
  function stripHome(strip) {
    const box = strip.parentElement, cs = getComputedStyle(box);
    for (let p = strip.previousElementSibling; p; p = p.previousElementSibling) {
      const r = p.getBoundingClientRect();
      if (r.width || r.height) return r.bottom + (parseFloat(cs.rowGap) || 0);
    }
    return box.getBoundingClientRect().top + (parseFloat(cs.paddingTop) || 0);
  }
  function syncStickyStrip(force) {
    const strip = document.querySelector('.derived-strip');
    if (!strip) return;   // another tab
    const top = stickyTop();
    const root = document.documentElement;
    const was = strip.classList.contains('stuck');
    // Both forms' heights: the compact one when the strip is new or the page
    // was redrawn or resized, the full one whenever it is on show.
    let compact = parseFloat(strip.dataset.compact);
    if (force || !(compact >= 0)) {
      const tall = () => strip.getBoundingClientRect().height;   // to the part of a pixel, or the page creeps
      strip.classList.add('stuck');
      compact = tall();
      strip.classList.remove('stuck');
      strip.dataset.compact = compact;
      strip.dataset.full = tall();
      strip.classList.toggle('stuck', was);
    } else if (!was) strip.dataset.full = strip.getBoundingClientRect().height;
    const rise = Math.max(0, (parseFloat(strip.dataset.full) || 0) - compact).toFixed(2) + 'px';
    if (strip.style.getPropertyValue('--strip-rise') !== rise) strip.style.setProperty('--strip-rise', rise);
    // Pinned panels stick under the strip's compact form.
    const pinH = Math.round(compact) + 'px';
    if (root.style.getPropertyValue('--strip-pin-h') !== pinH) root.style.setProperty('--strip-pin-h', pinH);
    const stuck = getComputedStyle(strip).position === 'sticky' && window.scrollY > 0 &&
      stripHome(strip) <= top - parseFloat(rise) + 1;
    if (stuck === was) return;
    strip.classList.toggle('stuck', stuck);
    if (force) return;   // a redraw: straight back as it was, with no fade
    // The new form's cells fade in.
    clearTimeout(_stripTimer);
    strip.classList.remove('swap');
    void strip.offsetHeight;
    strip.classList.add('swap');
    _stripTimer = setTimeout(() => strip.classList.remove('swap'), STRIP_MS + 40);
  }
  let _stripFrame = 0;
  const queueStripSync = force => {
    if (_stripFrame) return;
    _stripFrame = requestAnimationFrame(() => { _stripFrame = 0; syncStickyStrip(force); syncPins(); });
  };
  window.addEventListener('scroll', () => queueStripSync(false), { passive: true });
  window.addEventListener('resize', () => queueStripSync(true));

  function headerBlock(state, species, career, spec) {
    const mech = mechanicLine(state);
    // Every specialization the character owns, starting one first.
    const specNames = Engine.ownedSpecKeys(state)
      .map(k => (Engine.getSpec(k) || {}).name).filter(Boolean);
    return `
      <div class="sheet-header">
        <div class="sheet-header-left">
          <h1>${esc(state.name) || 'Unnamed Character'}</h1>
          <p>
            ${species ? esc(species.name) : ''}
            ${career  ? ' &middot; ' + esc(career.name) : ''}
            ${specNames.length ? ' / ' + esc(specNames.join(' / ')) : (spec ? ' / ' + esc(spec.name) : '')}
            ${state.game ? ' &middot; <em>' + GAME_NAMES[state.game] + '</em>' : ''}
          </p>
        </div>
        <div class="sheet-header-right">
          ${state.player ? `Player: <strong>${esc(state.player)}</strong><br>` : ''}
          ${mech}
          ${state.motivation ? `<br>Motivation: <strong>${esc(state.motivation)}</strong>` : ''}
        </div>
      </div>`;
  }

  function charsBlock(chars, derived) {
    const cb = (derived && derived.characteristic_bonuses) || {};
    const cbsrc = (derived && derived.characteristic_bonus_src) || {};
    const rows = Engine.CHAR_STATS.map(stat => {
      const bonus = cb[stat] || 0;
      const valHtml = bonus
        ? `<span class="enh" data-enhance>${chars[stat] ?? '-'}</span>`
        : `${chars[stat] ?? '-'}`;
      const note = bonus ? `<div class="enhance-note">+${bonus} from ${cbsrc[stat] || 'talents'}</div>` : '';
      return `
      <div class="strip-cell">
        <div class="strip-cell-abbr">${Engine.CHAR_ABBR[stat]}</div>
        <div class="strip-cell-char">${valHtml}</div>
        <div class="strip-cell-name" data-abbr="${Engine.CHAR_ABBR[stat]}" data-tip-type="stat" data-tip-name="${stat}">${stat.charAt(0).toUpperCase() + stat.slice(1)}</div>
        ${note}
      </div>`;
    }).join('');

    return `
      <div class="sheet-panel char-strip" style="grid-column:1/-1">
        <div class="derived-strip-label"><span>Characteristics</span></div>
        ${rows}
      </div>`;
  }

  // Derived Stats rendered as a horizontal strip mirroring the Characteristics
  // panel: a vertical label column + one cell per stat. Order: Soak, Wounds,
  // Strain, Defenses, and Force Pool (only when the character has a Force rating).
  function derivedBlock(d, state) {
    const tb = d.talent_stat_bonuses || {};
    // Hidden "+N from talents" note, revealed when the enhanced value is tapped.
    const note = n => (n ? `<div class="enhance-note">+${n} from talents</div>` : '');
    // Mark a value (HTML) as talent-enhanced: green + tappable to toggle the note.
    const enh = (html, n) => n ? `<span class="enh" data-enhance>${html}</span>` : html;

    // Tap a derived stat's label for what it means. Only the label is the
    // trigger: the value beside it is already tappable (it reveals the
    // "+N from talents" note), and the trackers have their own buttons.
    const STAT_TIP = { 'Soak': 'soak', 'Wounds': 'wounds', 'Strain': 'strain',
                       'Defense': 'defense', 'Force Pool': 'force' };
    const cell = (label, body, extra) => `
      <div class="derived-cell">
        <div class="derived-cell-label"${STAT_TIP[label] ? ` data-tip-type="stat" data-tip-name="${STAT_TIP[label]}"` : ''}>${label}</div>
        ${body}
        ${extra || ''}
      </div>`;
    const bigVal = v => `<div class="derived-cell-val">${v}</div>`;
    const sub    = t => `<div class="derived-cell-sub">${t}</div>`;

    // A segmented meter: one cell per point, `lit` of them lit from the left
    // (CSS cuts the bar into cells from --n; see .track-segs). With `alarm`, a
    // meter with nothing left pulses as a warning (wounds and strain; an empty
    // Force pool only means the dice are committed, so it just goes dim).
    const segMeter = (lit, total, color, label, cls, alarm) => {
      const n = Math.max(1, total);
      const on = Math.max(0, Math.min(n, lit));
      return `<div class="track-bar track-segs${n > 24 ? ' dense' : ''}${alarm && on === 0 && total > 0 ? ' out' : ''}${cls ? ' ' + cls : ''}" style="--n:${n};--seg:${color}" role="img" aria-label="${label}"><div class="track-fill" style="width:${on / n * 100}%"></div></div>`;
    };

    // Wounds / Strain trackers; the max (threshold) is the talent-enhanced part.
    // The meter shows what is left: it starts full and loses a cell per point.
    const tracker = (cur, max, color, key, bonus) => {
      const c = Math.max(0, Math.min(max * 2, cur));
      const name = key === 'woundCur' ? 'wounds' : 'strain';
      const over = c > max;
      return `
        <div class="derived-cell-val${over ? ' over' : ''}">${c} <span class="track-max">/ ${enh(max, bonus)}</span></div>
        ${segMeter(Math.max(0, max - c), max, color, `${c} of ${max} ${name} taken${over ? ', threshold exceeded' : ''}`, '', true)}
        <div class="track-row">
          <button class="track-btn" data-track="${key}" data-d="-1" aria-label="${key} down">&minus;</button>
          <button class="track-btn" data-track="${key}" data-d="1" aria-label="${key} up">+</button>
        </div>`;
    };

    const soakParts = [`Brawn ${d.soak_brawn}`, `Armor ${d.armor_soak || 0}`];
    if (tb.soak) soakParts.push(`Enduring ${tb.soak}`);
    if (d.cyber_soak) soakParts.push(`Implant ${d.cyber_soak}`);
    const soakEnh = (tb.soak || 0) + (d.cyber_soak || 0);

    // Defense sources: armor (both), Superior Reflexes (melee), Sixth Sense (ranged),
    // and wielded-weapon Defensive (melee) / Deflection (ranged).
    const defParts = [];
    if (d.armor_defense)         defParts.push(`Armor ${d.armor_defense}`);
    if (tb.defenseMelee)         defParts.push(`Superior Reflexes ${tb.defenseMelee} (M)`);
    if (tb.defenseRanged)        defParts.push(`Sixth Sense ${tb.defenseRanged} (R)`);
    if (d.defense_weapon_melee)  defParts.push(`Defensive ${d.defense_weapon_melee} (M)`);
    if (d.defense_weapon_ranged) defParts.push(`Deflection ${d.defense_weapon_ranged} (R)`);
    const defBonus = (tb.defenseMelee || 0) + (tb.defenseRanged || 0)
                   + (d.defense_weapon_melee || 0) + (d.defense_weapon_ranged || 0);

    const cells = [
      cell('Soak',   bigVal(enh(d.soak, soakEnh)), sub(soakParts.join(' + '))),
      cell('Wounds', tracker((state && state.woundCur) || 0, d.wound_threshold, '#d6493a', 'woundCur', tb.wound), note(tb.wound) + sessNote(state, 'wound')),
      cell('Strain', tracker((state && state.strainCur) || 0, d.strain_threshold, '#e0a93a', 'strainCur', tb.strain), note(tb.strain) + sessNote(state, 'strain')),
      cell('Defense', bigVal(enh(`${d.defense_melee} / ${d.defense_ranged}`, defBonus)), sub('melee / ranged') + (defParts.length ? sub(defParts.join(' + ')) : '')),
    ];
    // Force Pool shows what is actually rollable: the rating less anything
    // committed to an ongoing effect (EotE Core p.287). The tracker commits and
    // releases dice; the die button rolls exactly the available ones.
    if (d.force_rating > 0) {
      const avail = d.force_available != null ? d.force_available : d.force_rating;
      const committed = d.force_committed || 0;
      cells.push(cell('Force Pool',
        `<div class="derived-cell-val force-pool">${avail}<span class="track-max"> / ${enh(d.force_rating, tb.forceRating)}</span>
           <button class="skill-roll force-roll" data-dice-force="${avail}" data-dice-label="Force power check"
             data-dice-context="force" title="Send ${avail} Force ${avail === 1 ? 'die' : 'dice'} to the dice pool"${avail ? '' : ' disabled'}>${FORCE_ICON}</button>
         </div>
         ${segMeter(avail, d.force_rating, '#eef2f5', `${avail} of ${d.force_rating} Force dice available`, 'force-segs')}
         <div class="force-committed">
           <button class="track-btn" data-track="forceCommitted" data-d="-1" aria-label="uncommit a Force die">&minus;</button>
           <span>${committed} committed</span>
           <button class="track-btn" data-track="forceCommitted" data-d="1" aria-label="commit a Force die">+</button>
         </div>`,
        note(tb.forceRating)));
    }

    // Column count is exposed as --cells so the phone breakpoint can reflow the
    // strip (the base grid lives in .derived-strip in the stylesheet).
    return `
      <div class="sheet-panel derived-strip" style="grid-column:1/-1;--cells:${cells.length}">
        <div class="derived-strip-label"><span>Derived Stats</span></div>
        ${cells.join('')}
      </div>`;
  }

  // A small ? button that opens a Holocron rule in a pop-up (reference.js).
  const rl = id => (typeof Reference !== 'undefined' && Reference.link) ? Reference.link(id) : '';

  // The Destiny pool (Play mode): the group's light and dark side tokens. Tap
  // a token to flip it when someone spends it; Roll makes a fresh pool the
  // way the rules do (one Force die per player, a token per pip). The panel
  // opens and closes like a card; closed, small tokens beside the title can
  // still be flipped.
  function destinyBlock(state) {
    if (!document.body.classList.contains('play-mode')) return '';
    // At a table: the table's pool, kept as counts. A player may spend only a
    // light point (it turns dark); the GM only a dark one, and only the GM
    // rolls or changes the pool.
    const T = tableNow(), gm = !T || T.table.role === 'gm';
    const tp = T ? (T.shared.state.destiny || { light: 0, dark: 0 }) : null;
    const pool = T ? [...Array(Math.max(0, +tp.light || 0)).fill('L'), ...Array(Math.max(0, +tp.dark || 0)).fill('D')]
      : Array.isArray(state.destiny) ? state.destiny : [];
    const light = pool.filter(t => t !== 'D').length, dark = pool.length - light;
    const players = T ? Math.max(1, (T.members || []).length) : state.destinyPlayers || 4;
    const token = mini => (t, i) => {
      const side = t === 'D' ? 'dark' : 'light';
      if (!T) return `<button class="destiny-token ${side}${mini ? ' mini' : ''}" data-destiny="flip" data-i="${i}"
        aria-label="${side === 'dark' ? 'Dark' : 'Light'} side token. Tap to flip it."><span></span></button>`;
      const mayFlip = gm ? side === 'dark' : side === 'light';
      return `<button class="destiny-token ${side}${mini ? ' mini' : ''}${mayFlip ? '' : ' locked'}" ${mayFlip ? 'data-destiny="tflip"' : 'disabled'}
        aria-label="${side === 'dark' ? 'Dark' : 'Light'} side point.${mayFlip ? ' Tap to spend it.' : ''}"><span></span></button>`;
    };
    const tokens = pool.map(token(false)).join('');
    const tg = cardToggle('destiny', { inner: true });
    return `
      <div class="sheet-panel destiny-panel hud-fold${tg.cls}" style="grid-column:1/-1"${tg.attrs}>
        <div class="sheet-panel-title destiny-title"><span>Destiny Pool</span>${rl('destiny')}${T ? '<span class="tb-tag">Table</span>' : ''}
          <span class="card-summary destiny-mini">${pool.map(token(true)).join('') || '<span class="destiny-mini-empty">Not rolled</span>'}</span>
          <span class="destiny-count">${pool.length ? `<b class="dl">${light}</b> light &middot; <b class="dd">${dark}</b> dark` : ''}</span>${tg.chev}</div>
        <div class="card-detail">
        <div class="destiny-tokens">${tokens || '<span class="destiny-empty">No tokens yet. Roll the pool at the start of the session.</span>'}</div>
        ${pool.length ? `<div class="destiny-hint">${T ? (gm ? 'You are the GM: tap a dark point to spend it, and it turns light for everyone.' : 'Tap a light point to spend it, and it turns dark for everyone. The GM spends the dark ones.')
          : 'Tap a token to flip it. Players spend light side tokens; the GM spends dark side.'}</div>` : (T && !gm ? '<div class="destiny-hint">The GM rolls the pool for the table.</div>' : '')}
        ${gm ? `<div class="destiny-ctl">
          <div class="destiny-roll">
            ${T ? '' : '<button class="track-btn" data-destiny="players" data-d="-1" aria-label="fewer players">&minus;</button>'}
            <span class="destiny-players">${players} ${players === 1 ? 'player' : 'players'}</span>
            ${T ? '' : '<button class="track-btn" data-destiny="players" data-d="1" aria-label="more players">+</button>'}
            <button class="btn btn-primary btn-sm" data-destiny="roll" data-players="${players}">Roll pool</button>
          </div>
          <div class="destiny-edit">
            <button class="btn btn-secondary btn-sm" data-destiny="add" data-side="L">+ Light</button>
            <button class="btn btn-secondary btn-sm" data-destiny="add" data-side="D">+ Dark</button>
            ${pool.length ? '<button class="btn btn-secondary btn-sm" data-destiny="clear">Clear</button>' : ''}
          </div>
        </div>` : ''}
        </div>
      </div>`;
  }

  // ── Holo portrait ──────────────────────────────────────────────────────
  // A picture of the character, projected as a hologram: a blue, scanlined,
  // flickering image rising from a projector, with the light cone under it
  // (the look lives in hologram.css; with Holograms off it is a plain framed
  // picture). The same picture sits small in the Play-mode top bar.
  function holoPortrait(src, alt) {
    return `<figure class="holo-portrait">
        <div class="hp-projection">${src
          ? `<img class="hp-img" src="${esc(src)}" alt="${esc(alt)}"><span class="hp-tint" aria-hidden="true"></span>`
          : '<span class="hp-empty">No transmission</span>'}<span class="hp-scan" aria-hidden="true"></span></div>
        <span class="hp-cone" aria-hidden="true"></span><span class="hp-base" aria-hidden="true"></span>
      </figure>`;
  }
  function portraitBlock(state) {
    if (!document.body.classList.contains('play-mode')) return '';
    const src = state.portrait || '';
    const who = (state.name || '').trim() || 'the character';
    return `
      <div class="sheet-panel portrait-panel" style="grid-column:1/-1">
        <div class="sheet-panel-title">Holo Portrait</div>
        <div class="portrait-body">
          ${holoPortrait(src, 'Portrait of ' + who)}
          <div class="portrait-ctl">
            <label class="btn btn-secondary btn-sm portrait-pick">${src ? 'Change picture' : 'Add a picture'}
              <input type="file" accept="image/*" data-portrait-file class="portrait-file"></label>
            ${src ? '<button class="btn btn-secondary btn-sm" data-act="portrait-remove">Remove</button>' : ''}
            <p class="portrait-note">The picture is shrunk and kept on this device with the character, so it travels with Save and Export. A face near the top of the picture works best.</p>
          </div>
        </div>
      </div>`;
  }

  // ── Red alerts (HUD, Play mode) ───────────────────────────────────────
  // Wounds past the threshold put the character down and bring a Critical
  // Injury; strain past it knocks them out. Either shows a banner here (and
  // wizard.js frames the whole screen in the alert's colour).
  function alertBlock(state, d) {
    if (!document.body.classList.contains('play-mode') || !d) return '';
    const out = [];
    if ((state.woundCur || 0) > d.wound_threshold) out.push(`
      <div class="sheet-panel alert-panel alert-wounds" style="grid-column:1/-1" role="alert">
        <div class="alert-head"><span class="alert-icon" aria-hidden="true"></span>Incapacitated${rl('damage')}</div>
        <p>Wounds exceed your threshold of ${d.wound_threshold}. You are down until your wounds are healed back below it, and you suffer a Critical Injury.</p>
        <button class="btn btn-primary btn-sm" data-crit="roll">Roll Critical Injury</button>
      </div>`);
    if ((state.strainCur || 0) > d.strain_threshold) out.push(`
      <div class="sheet-panel alert-panel alert-strain" style="grid-column:1/-1" role="alert">
        <div class="alert-head"><span class="alert-icon" aria-hidden="true"></span>Knocked out${rl('damage')}</div>
        <p>Strain exceeds your threshold of ${d.strain_threshold}. You are out of action until it drops back to it.</p>
      </div>`);
    return out.join('');
  }

  // ── Critical Injuries (HUD, Play mode) ────────────────────────────────
  // A medical droid's readout of the character's injuries: each one's roll,
  // name, healing difficulty and effect, newest first, with Healed to clear
  // it. Roll injury rolls d100 plus 10 per injury already held plus any
  // weapon bonus (Extra); a result rolled at the table can be entered too.
  const CRIT_SEV = ['', 'Easy', 'Average', 'Hard', 'Daunting'];
  function critLookup(roll) {
    return (SW.criticalInjuries || []).find(c => roll >= c.min && roll <= c.max) || null;
  }
  // ── Medbay (HUD, Play mode) ───────────────────────────────────────────
  // Healing by the rules, with the counting done for you:
  //   stimpacks  5 wounds, then one less for each more used that day; the
  //              sixth does nothing. state.stims counts today's.
  //   droids     use emergency repair patches: 3 wounds each, five a day.
  //   strain     a Simple Cool or Discipline check after an encounter, 1
  //              strain back per success (the buttons seed the dice tray).
  //   rest       a night heals 1 wound, clears strain and resets the count.
  //   bacta      1 wound per 2 hours, per 6 while over the wound threshold
  //              (a droid's oil bath: 1 an hour).
  // wizard.js medAct() does the work; state.medLast is what it last did and
  // state.medUndo what to put back if that was a slip.
  const STIM_HEAL = [5, 4, 3, 2, 1];
  function medbayBlock(state, d) {
    if (!document.body.classList.contains('play-mode') || !d) return '';
    const droid = state.speciesKey === 'droid';
    const word = droid ? 'repair patch' : 'stimpack', words = droid ? 'repair patches' : 'stimpacks';
    const used = Math.max(0, Math.min(5, state.stims | 0));
    const line = Engine.mergedLine(state, 'gear', droid ? 'ERP' : 'STIMPACK');
    const carried = (line && line.qty) || 0;
    const counts = Engine.purchasedTalentCounts ? Engine.purchasedTalentCounts(state) : {};
    const spec = droid ? 0 : ((counts && (counts.get ? counts.get('Stimpack Specialization') : counts['Stimpack Specialization'])) || 0);
    const next = used >= 5 ? 0 : droid ? 3 : STIM_HEAL[used];
    const wounds = Math.max(0, state.woundCur || 0), strain = Math.max(0, state.strainCur || 0);
    const thr = d.wound_threshold || 0;
    const tg = cardToggle('medbay', { inner: true });
    const vials = STIM_HEAL.map((h, i) => `
          <span class="stim${i < used ? ' used' : i === used ? ' next' : ''}"><i aria-hidden="true"></i><b>${droid ? 3 : h}</b></span>`).join('');
    const chars = d.characteristics || state.characteristics || {};
    const recover = ['COOL', 'DISC'].map(k => {
      const sk = Engine.getSkill(k);
      if (!sk) return '';
      const useChar = (d.skill_char_overrides || {})[k] || sk.characteristic.toLowerCase();
      const c = Math.max(0, chars[useChar] || 0), r = Math.max(0, (d.skill_ranks || {})[k] || 0);
      const prof = Math.min(c, r), abil = Math.max(c, r) - prof;
      const boost = (d.skill_boost_added || {})[k] || 0;
      return `<button type="button" class="btn btn-secondary btn-sm" data-dice-ability="${abil}" data-dice-prof="${prof}" data-dice-boost="${boost}" data-dice-label="Recover strain (${esc(sk.name)})" data-dice-context="recover" data-dice-skill="${esc(sk.name)}"${optsAttr(d, sk.name, { seeded: true })} title="Send ${abil} ability + ${prof} proficiency to the dice tray">Roll ${esc(sk.name)} <span class="med-dice">${abil + prof} ${abil + prof === 1 ? 'die' : 'dice'}</span></button>`;
    }).join('');
    const check = droid ? 'Mechanics' : 'Medicine';
    const treat = !wounds ? `No wounds to treat.`
      : `A ${check} check on you now is <b>${wounds > thr ? 'Hard' : wounds > thr / 2 ? 'Average' : 'Easy'}</b>: each success heals 1 wound, once per encounter.`;
    const status = `${used} of 5 used &middot; ${carried} carried`;
    return `
      <div class="sheet-panel med-panel hud-fold${tg.cls}" style="grid-column:1/-1"${tg.attrs}>
        <div class="sheet-panel-title med-title"><span>Medbay</span>${rl('healing')}
          <span class="crit-status">${status}</span>${tg.chev}</div>
        <div class="card-detail">
          <div class="med-sec">
            <div class="med-h">${droid ? 'Repair patches' : 'Stimpacks'} today</div>
            <div class="stim-row" role="img" aria-label="${used} of 5 used today">${vials}</div>
            <div class="med-acts">
              ${used >= 5 ? `<span class="med-spent">No effect until you rest: five used today.</span>` : `
              ${carried ? `<button type="button" class="btn btn-primary btn-sm" data-med="stim">Use mine <span class="med-dice">heals ${next + spec} &middot; ${carried} left</span></button>` : ''}
              <button type="button" class="btn btn-secondary btn-sm" data-med="stim-ally">From an ally <span class="med-dice">heals ${next}</span></button>`}
            </div>
            <div class="crit-note">${droid ? 'Each patch mends 3 wounds, five times a day.' : 'The number under each injector is what it heals: one less each time, until you rest.'}${carried ? '' : ` You carry no ${words}.`}${spec ? ` Stimpack Specialization adds ${spec} to your own.` : ''} Using one takes a maneuver.</div>
          </div>
          <div class="med-sec">
            <div class="med-h">After an encounter</div>
            <div class="med-acts">${recover}</div>
            <div class="crit-note">Roll one of these with no difficulty dice. Each success takes 1 strain off${strain ? ` (you have ${strain})` : ''}.</div>
          </div>
          <div class="med-sec">
            <div class="med-h">Rest</div>
            <div class="med-acts">
              <button type="button" class="btn btn-secondary btn-sm" data-med="rest">A night's rest</button>
              <span class="crit-manual"><input type="number" class="contact-input crit-input med-hours" data-med-in="hours" min="1" max="720" inputmode="numeric" value="6" aria-label="Hours in the ${droid ? 'oil bath' : 'bacta tank'}">
                <button type="button" class="btn btn-secondary btn-sm" data-med="bacta">Hours in ${droid ? 'an oil bath' : 'bacta'}</button></span>
            </div>
            <div class="crit-note">A night heals 1 wound, clears all strain and restores your ${words}. ${droid ? 'An oil bath mends 1 wound an hour.' : 'Bacta heals 1 wound every 2 hours, or every 6 while you are past your wound threshold.'} ${treat}</div>
          </div>
          ${state.medLast ? `<div class="med-last"><span>${esc(state.medLast)}</span>${state.medUndo ? '<button type="button" class="btn btn-secondary btn-sm" data-med="undo">Undo</button>' : ''}</div>` : ''}
        </div>
      </div>`;
  }

  function critBlock(state) {
    if (!document.body.classList.contains('play-mode')) return '';
    const crits = Array.isArray(state.crits) ? state.crits : [];
    const extra = state.critMod || 0;
    const bonus = crits.length * 10 + extra;
    const items = crits.slice().reverse().map(c => {
      const row = critLookup(c.roll) || { name: 'Unknown result', effect: '', sev: 1 };
      const stat = row.stat && c.d10 ? `<span class="crit-stat">Characteristic: ${esc(SW.criticalInjuryStat(c.d10))} (d10 rolled ${c.d10})</span>` : '';
      return `
        <div class="crit-item sev-${row.sev}" data-crit-id="${esc(c.id)}">
          <div class="crit-head">
            <span class="crit-roll" title="Roll result">${c.roll}</span>
            <span class="crit-name">${esc(row.name)}</span>
            <span class="crit-sev" title="Healing: ${CRIT_SEV[row.sev]} Medicine check">${'<i class="crit-die"></i>'.repeat(row.sev)}<span class="crit-sev-name">${CRIT_SEV[row.sev]}</span></span>
          </div>
          <div class="crit-effect">${esc(row.effect)}${stat}</div>
          <div class="crit-foot"><span class="crit-heal-note">Heals with ${row.sev <= 2 ? 'an' : 'a'} ${CRIT_SEV[row.sev]} Medicine check</span>
            <button class="btn btn-secondary btn-sm crit-heal" data-crit="heal" data-id="${esc(c.id)}">Healed</button></div>
        </div>`;
    }).join('');
    // Opens and closes like a card; closed, a small scan trace sits beside
    // the title (and the full readout returns when it opens).
    const tg = cardToggle('crit', { inner: true });
    const ecg = '<svg class="ecg" viewBox="0 0 240 28" preserveAspectRatio="none"><path d="M0 14H84l6-10 6 20 6-10h30l4-5 4 10 4-5h96"/></svg>';
    return `
      <div class="sheet-panel crit-panel hud-fold${crits.length ? ' has-crits' : ''}${tg.cls}" style="grid-column:1/-1"${tg.attrs}>
        <div class="sheet-panel-title crit-title"><span>Critical Injuries</span>${rl('crit')}
          <span class="card-summary medscan-mini" aria-hidden="true">${ecg}</span>
          <span class="crit-status">${crits.length ? `${crits.length} active` : 'None'}</span>${tg.chev}</div>
        <div class="card-detail">
        <div class="medscan" aria-hidden="true">
          ${ecg}
          <span class="medscan-txt">${crits.length ? 'Medical scan: injuries detected' : 'Medical scan: vital signs normal'}</span>
        </div>
        <div class="crit-list">${items}</div>
        <div class="crit-ctl">
          <button class="btn btn-primary btn-sm" data-crit="roll">Roll injury <span class="crit-plus">d100 +${bonus}</span></button>
          <span class="crit-mod"><span class="crit-mod-lbl">Extra</span>
            <button class="track-btn" data-crit="mod" data-d="-10" aria-label="less extra">&minus;</button>
            <span class="crit-mod-val">+${extra}</span>
            <button class="track-btn" data-crit="mod" data-d="10" aria-label="more extra">+</button></span>
          <span class="crit-manual"><input type="number" class="contact-input crit-input" min="1" max="300" inputmode="numeric" placeholder="Result" aria-label="Enter a rolled result" data-crit-input>
            <button class="btn btn-secondary btn-sm" data-crit="add">Add</button></span>
        </div>
        <div class="crit-note">Each injury held adds +10 to the next roll. Use Extra for a weapon's bonus, such as Vicious (+10 a rank).</div>
        </div>
      </div>`;
  }

  // ── Session check (HUD, Play mode) ────────────────────────────────────
  // Obligation (Edge of the Empire) and Duty (Age of Rebellion) are checked
  // before each session: d100 against the group's total. At or under it, every
  // character's strain threshold drops by 1 (Obligation) or wound threshold
  // rises by 1 (Duty); the character whose range the roll lands in gets 2
  // instead, and doubles double it all. The effect is applied to the HUD until
  // End session. Morality (Force and Destiny) is checked after the session:
  // d10 less the Conflict earned, added to Morality (doubled if the character's
  // triggered Morality was engaged).
  function sessNote(state, k) {
    const v = state && state.sessMod && state.sessMod[k];
    if (!v) return '';
    // Tap the note for why: the session check that moved the threshold.
    const s = state.sess || {};
    const amt = `${v > 0 ? '+' : '&minus;'}${Math.abs(v)} this session`;
    if (!(s.roll && s.triggered)) return `<div class="derived-cell-sub sess-note">${amt}</div>`;
    const why = `${k === 'wound' ? 'Duty' : 'Obligation'} roll ${+s.roll}: ${s.mine ? 'yours' : 'another character\'s'}${s.doubles ? ', on doubles' : ' came up'}`;
    return `<details class="sess-det"><summary class="derived-cell-sub sess-note">${amt}</summary><div class="derived-cell-sub sess-note sess-why">${why}</div></details>`;
  }
  function sessionBlock(state) {
    if (!document.body.classList.contains('play-mode')) return '';
    const mech = Engine.activeMechanic(state);
    const tg = cardToggle('session', { inner: true });
    const wrap = (cls, title, status, body, table) => `
      <div class="sheet-panel sess-panel hud-fold ${cls}${tg.cls}" style="grid-column:1/-1"${tg.attrs}>
        <div class="sheet-panel-title sess-title"><span>${title}</span>${rl('oms')}${table ? '<span class="tb-tag">Table</span>' : ''}<span class="sess-status">${status}</span>${tg.chev}</div>
        <div class="card-detail">${body}</div>
      </div>`;
    if (mech === 'morality') return state.morality ? moralityPanel(state, wrap) : '';
    // Tracked alongside: a second panel under the campaign's own check.
    const extra = state.morality && Engine.moralityAlongside(state)
      ? moralityPanel(state, (cls, title, status, inner) => {
        const own = cardToggle('session-morality', { inner: true });
        return `
      <div class="sheet-panel sess-panel hud-fold ${cls}${own.cls}" style="grid-column:1/-1"${own.attrs}>
        <div class="sheet-panel-title sess-title"><span>${title}</span>${rl('oms')}<span class="sess-status">${status}</span>${own.chev}</div>
        <div class="card-detail">${inner}</div>
      </div>`;
      }) : '';
    return checkPanel(state, mech, wrap) + extra;
  }
  function moralityPanel(state, wrap) {
    const score = Engine.moralityScore(state);
    const conflict = state.conflict || 0;
    const engaged = !!state.moralityEngaged;
    const last = state.sess && state.sess.morality;
    const zone = score >= 70 ? 'Light side paragon' : score <= 30 ? 'Fallen to the dark side' : 'Balanced';
    const res = last ? `
        <div class="sess-result${last.change < 0 ? ' hit' : last.change > 0 ? ' good' : ''}">
          <span class="sess-roll">${last.roll}</span>
          <div><b>Morality ${last.change > 0 ? 'rises' : last.change < 0 ? 'falls' : 'holds'}${last.change ? ' by ' + Math.abs(last.change) : ''}, to ${last.score}</b>
            <p>d10 rolled ${last.roll}, less ${last.conflict} Conflict${last.engaged ? ', doubled for engaging a triggered Morality' : ''}.</p></div>
        </div>` : '';
    return wrap('sess-morality', 'Morality', `${score} &middot; Conflict ${conflict}`, `
        <div class="moral-bar" role="img" aria-label="Morality ${score} of 100: ${zone}">
          <span class="moral-dark">Dark side</span><span class="moral-light">Paragon</span>
          <span class="moral-mark" style="left:${score}%"></span>
        </div>
        <div class="moral-zone">${score} &middot; ${zone}</div>
        <div class="sess-ctl">
          <span class="crit-mod"><span class="crit-mod-lbl">Conflict</span>
            <button class="track-btn" data-sess="conflict" data-d="-1" aria-label="less Conflict">&minus;</button>
            <span class="crit-mod-val">${conflict}</span>
            <button class="track-btn" data-sess="conflict" data-d="1" aria-label="more Conflict">+</button></span>
          <button class="btn btn-secondary btn-sm sess-engaged${engaged ? ' on' : ''}" data-sess="engaged" aria-pressed="${engaged}">Triggered &amp; engaged</button>
          <button class="btn btn-primary btn-sm" data-sess="morality">End session: roll d10</button>
        </div>
        ${res}
        <div class="crit-note">Conflict comes from dark side results used for Force points (1 each), and from acts the GM rules against your code. At the end of the session roll d10 and subtract it: what is left raises Morality, a shortfall lowers it.</div>`);
  }
  function checkPanel(state, mech, wrap) {
    if (mech !== 'obligation' && mech !== 'duty') return '';
    const T = tableNow();
    if (T) return tableSessionHtml(state, mech, T, (c, t, st, b) => wrap(c, t, st, b, true));
    const duty = mech === 'duty';
    const word = duty ? 'Duty' : 'Obligation';
    const own = duty ? 0 : ((state.obligation && state.obligation.magnitude) || 10);
    const s = state.sess || {};
    const group = s.group != null ? s.group : own;
    const from = s.from || 1;
    const to = s.to != null ? s.to : from + own - 1;
    const mod = state.sessMod || {};
    const eff = duty ? mod.wound : mod.strain;
    const status = s.roll
      ? (s.triggered ? `${s.roll}: ${duty ? '+' : '&minus;'}${Math.abs(eff || 0)} ${duty ? 'wound' : 'strain'} threshold` : `${s.roll}: not triggered`)
      : 'Not rolled';
    let res = '';
    if (s.roll) {
      const head = !s.triggered ? `${word} not triggered`
        : s.mine ? `Your ${word} is triggered${s.doubles ? ', on doubles' : ''}`
        : `Another character's ${word} is triggered${s.doubles ? ', on doubles' : ''}`;
      const body = !s.triggered ? 'No effect this session.'
        : duty ? `Your wound threshold is ${eff} higher until the session ends.`
        : `Your strain threshold is ${Math.abs(eff)} lower until the session ends.`;
      res = `
        <div class="sess-result${s.triggered ? (duty ? ' good' : ' hit') : ''}">
          <span class="sess-roll">${s.roll}</span>
          <div><b>${head}</b><p>${body}</p></div>
        </div>`;
    }
    return wrap('sess-' + mech, word + ' Check', status, `
      <p class="sess-lead">Before each session the GM rolls d100 against the group's total ${word}. Fill in the group's chart, then roll here or enter the GM's roll.</p>
      <div class="sess-grid">
        <label class="sess-field">Group total <input type="number" class="contact-input sess-in" data-sess-in="group" min="0" max="300" inputmode="numeric" value="${group}"></label>
        <label class="sess-field">Your range <span class="sess-range"><input type="number" class="contact-input sess-in" data-sess-in="from" min="1" max="300" inputmode="numeric" value="${from}" aria-label="Range from">
          - <input type="number" class="contact-input sess-in" data-sess-in="to" min="0" max="300" inputmode="numeric" value="${to}" aria-label="Range to"></span></label>
      </div>
      <div class="sess-ctl">
        <button class="btn btn-primary btn-sm" data-sess="roll">Roll d100</button>
        <span class="crit-manual"><input type="number" class="contact-input crit-input" data-sess-in="gm" min="1" max="100" inputmode="numeric" placeholder="GM's roll" aria-label="The GM's roll">
          <button class="btn btn-secondary btn-sm" data-sess="enter">Use</button></span>
        ${s.roll ? '<button class="btn btn-secondary btn-sm" data-sess="clear">End session</button>' : ''}
      </div>
      ${res}
      <div class="crit-note">${duty
        ? 'Triggered: every character\'s wound threshold rises by 1, and by 2 for the one whose range was rolled. Doubles (11, 22 and so on) double both.'
        : 'Triggered: every character\'s strain threshold drops by 1, and by 2 for the one whose range was rolled. Doubles (11, 22 and so on) double both.'}</div>`);
  }

  // The session check at a table: the group's chart, the GM's roll and what
  // it did to this character (applied by wizard.js when the roll arrives).
  function tableSessionHtml(state, mech, T, wrap) {
    const duty = mech === 'duty', word = duty ? 'Duty' : 'Obligation';
    const chart = tableChart(T, mech);
    const roll = T.shared.state.session && +T.shared.state.session.roll || 0;
    const hit = roll && roll <= chart.total ? chart.rows.find(r => r.val && roll >= r.from && roll <= r.to) : null;
    const doubles = roll === 100 || (roll && roll % 11 === 0);
    const gm = T.table.role === 'gm';
    const mod = state.sessMod || {};
    const eff = duty ? mod.wound : mod.strain;
    const status = roll ? (hit ? `${roll}: ${hit.uid === T.me ? 'yours' : esc(hit.charName)}` : `${roll}: not triggered`) : 'Not rolled';
    const rows = chart.rows.map(r => `
          <tr class="${r.uid === T.me ? 'me' : ''}${hit && hit.uid === r.uid ? ' hit' : ''}">
            <td>${esc(r.charName)}</td><td>${esc(r.type || '-')}</td><td class="n">${r.val}</td><td class="n">${r.val ? `${r.from}-${r.to}` : '-'}</td></tr>`).join('');
    const mine = (T.members || []).find(m => m.uid === T.me);
    return wrap('sess-' + mech, word + ' Check', status, `
      <p class="sess-lead">The table's ${word}: the GM rolls d100 against the group's total before the session, and the range it lands in is triggered.</p>
      <table class="sess-chart">
        <thead><tr><th>Character</th><th>${word}</th><th class="n">Size</th><th class="n">Range</th></tr></thead>
        <tbody>${rows || `<tr><td colspan="4">Nobody at the table has any ${word} yet.</td></tr>`}</tbody>
        <tfoot><tr><td colspan="2">Group total</td><td class="n">${chart.total}</td><td></td></tr></tfoot>
      </table>
      ${duty && mine ? `<label class="sess-field sess-dutyval">Your Duty <input type="number" class="contact-input sess-in" data-duty-val min="0" max="100" inputmode="numeric" value="${Math.max(0, +((state.duty || {}).value) || 0)}"></label>` : ''}
      ${gm ? `<div class="sess-ctl">
        <button class="btn btn-primary btn-sm" data-sess="troll">Roll d100 for the table</button>
        <span class="crit-manual"><input type="number" class="contact-input crit-input" data-sess-in="gm" min="1" max="100" inputmode="numeric" placeholder="Your roll" aria-label="Your roll">
          <button class="btn btn-secondary btn-sm" data-sess="tenter">Use</button></span>
        ${roll ? '<button class="btn btn-secondary btn-sm" data-sess="tend">End session</button>' : ''}
      </div>` : ''}
      ${roll ? `
        <div class="sess-result${hit ? (duty ? ' good' : ' hit') : ''}">
          <span class="sess-roll">${roll}</span>
          <div><b>${!hit ? `${word} not triggered` : hit.uid === T.me ? `Your ${word} is triggered${doubles ? ', on doubles' : ''}` : `${esc(hit.charName)}'s ${word} is triggered${doubles ? ', on doubles' : ''}`}</b>
            <p>${!hit ? 'No effect this session.' : eff ? (duty ? `Your wound threshold is ${eff} higher until the session ends.` : `Your strain threshold is ${Math.abs(eff)} lower until the session ends.`) : 'Applied to the characters at the table.'}</p></div>
        </div>` : (gm ? '' : '<div class="crit-note">Waiting for the GM to roll.</div>')}
      <div class="crit-note">${duty
        ? 'Triggered: every character\'s wound threshold rises by 1, and by 2 for the one whose range was rolled. Doubles (11, 22 and so on) double both.'
        : 'Triggered: every character\'s strain threshold drops by 1, and by 2 for the one whose range was rolled. Doubles (11, 22 and so on) double both.'}</div>`);
  }

  // ── Galaxy map journal (Profile, Play mode) ───────────────────────────
  // Every world the group jumps to, in order, with a line on what happened
  // there, plotted on a galaxy map with the route between them.
  function gridXY(grid) {
    const m = /^([A-U])-(\d{1,2})$/.exec(grid || '');
    return m ? [(m[1].charCodeAt(0) - 65) * 10 + 5, (+m[2] - 1) * 10 + 5] : null;
  }
  function strHash(str) {
    let h = 7;
    for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) | 0;
    return h >>> 0;
  }
  const GM_CX = 118, GM_CY = 98;   // the middle of the ring uncharted worlds are put on
  // Every place the map knows: the charted worlds, then the character's own
  // planets and space stations (state.places, added from the journal).
  function mapPlaces(state) {
    const own = (state && Array.isArray(state.places) ? state.places : [])
      .map(p => ({ name: p.name, grid: p.grid, region: p.region || (p.kind === 'station' ? 'Space station' : 'Custom world'), kind: p.kind, id: p.id, custom: true, ...(p.type ? { type: p.type } : {}) }));
    // A place the player put on the map stays where they put it, even if the
    // charts have since gained a world of that name.
    const mine = new Set(own.map(p => p.name.toLowerCase()));
    return (SW.planets || []).filter(p => !mine.has(p.name.toLowerCase())).map(p => ({ ...p, kind: p.type === 'station' ? 'station' : 'planet' })).concat(own);
  }
  function planetXY(name, places) {
    const key = String(name || '').toLowerCase();
    const p = (places || SW.planets || []).find(q => q.name.toLowerCase() === key);
    const h = strHash(key);
    if (p && p.at) return { x: p.at[0], y: p.at[1], p };
    if (p) {
      const xy = gridXY(p.grid);
      return { x: xy[0] + (h % 7) - 3, y: xy[1] + ((h >> 3) % 7) - 3, p };
    }
    // Uncharted: somewhere out past the Rim, the same place every time.
    const a = (h % 360) * Math.PI / 180, r = 80 + (h >> 9) % 18;
    return { x: Math.max(6, Math.min(204, GM_CX + Math.cos(a) * r)), y: Math.max(6, Math.min(204, GM_CY + Math.sin(a) * r)), p: null };
  }
  // ── Jump plan ─────────────────────────────────────────────────────────
  // A course plotted on the galaxy map: two worlds, a hyperdrive, and how
  // long the trip takes by the rulebook's table (its times are for a Class 1
  // drive; a slower drive multiplies them by its class). Nothing here is
  // saved: wizard.js fills `route` in from taps on the map.
  //   from   where the jump starts ('' = where the journal says you are)
  //   to     where it ends
  //   band   the distance band, when the player overrides the estimate
  //   drive  which hyperdrive (see jumpDrives)
  //   pick   'from' while the next tap on the map chooses the start
  //   mode   the map tool in use: 'view' (none), 'jump', 'place', 'log' or 'visit'
  //   file, log, point      the datafile, star log or GM's point being read
  //   place, draft, visit   the new place, star log and journal line being written
  const route = { from: '', to: '', band: '', drive: '', pick: '', file: '', log: '', point: '',
                  mode: 'view', place: null, draft: null, visit: '' };
  const JUMP_BANDS = [   // key, label, hours at Class 1 (shortest, longest)
    ['sector',  'Within a sector',   10, 24],
    ['region',  'Within a region',   10, 72],
    ['between', 'Between regions',   72, 168],
    ['across',  'Across the galaxy', 168, 504],
  ];
  // "3 days to 1 week", "40 hours to 12 days", "8 to 19 hours".
  function jumpSpan(lo, hi) {
    const part = h => {
      if (h < 48) return [Math.round(h), 'hour'];
      const d = h / 24, half = n => Math.round(n * 2) / 2;
      if (d >= 14 || (d >= 7 && d % 7 === 0)) return [half(d / 7), 'week'];
      return [half(d), 'day'];
    };
    const say = ([n, u]) => `${n} ${u}${n === 1 ? '' : 's'}`;
    const a = part(lo), b = part(hi);
    return a[1] === b[1] ? `${a[0]} to ${say(b)}` : `${say(a)} to ${say(b)}`;
  }
  // A guess at the distance band from where two charted places sit on the
  // map. '' when either is uncharted (the map only pretends to know where).
  function jumpBand(a, b) {
    if (!a.p || !b.p) return '';
    const A = gridXY(a.p.grid), B = gridXY(b.p.grid);
    if (!A || !B) return '';
    const sq = Math.hypot(A[0] - B[0], A[1] - B[1]) / 10;   // grid squares apart
    const same = (a.p.region || '') === (b.p.region || '');
    if (sq < 1) return same ? 'sector' : 'region';
    if (sq <= 2) return 'region';
    if (sq >= 11) return 'across';
    return same && sq <= 5 ? 'region' : 'between';
  }
  // The hyperdrives to choose from: each ship in the Hangar that has one
  // (and its backup), then any drive by class.
  function jumpDrives(state) {
    const out = [];
    Engine.mergedFleet(state).forEach(e => {
      const v = e.key && Engine.getVehicle(e.key);
      if (!v || !(v.hyperdrivePrimary > 0)) return;
      const nm = e.nickname && e.nickname !== v.name ? e.nickname : v.name;
      const id = e.id || e.key;
      out.push({ id: 'p:' + id, cls: v.hyperdrivePrimary, label: `${nm} (Class ${v.hyperdrivePrimary})` });
      if (v.hyperdriveBackup > 0) out.push({ id: 'b:' + id, cls: v.hyperdriveBackup, label: `${nm}, backup drive (Class ${v.hyperdriveBackup})` });
    });
    const own = out.length;
    [1, 2, 3, 4].forEach(c => out.push({ id: 'c:' + c, cls: c, label: `Any Class ${c} hyperdrive` }));
    return { list: out, first: own ? out[0] : out[own + 1] };   // with no ship of your own, start at Class 2
  }
  function jumpEnds(state) {
    const log = Array.isArray(state.journal) ? state.journal : [];
    const here = log.length ? log[log.length - 1].planet : '';
    const from = route.from || here, to = route.to;
    return { here, from, to, ready: !!(from && to && from.toLowerCase() !== to.toLowerCase()) };
  }
  // The trip as worked out now: null until two different worlds are chosen.
  function jumpCalc(state, places) {
    const e = jumpEnds(state);
    if (!e.ready) return null;
    places = places || mapPlaces(state);
    const a = planetXY(e.from, places), b = planetXY(e.to, places);
    const est = jumpBand(a, b);
    const band = JUMP_BANDS.find(x => x[0] === route.band) || JUMP_BANDS.find(x => x[0] === est) || JUMP_BANDS[2];
    const drives = jumpDrives(state);
    const drive = drives.list.find(x => x.id === route.drive) || drives.first;
    return { ...e, a, b, est, band, drives: drives.list, drive, span: jumpSpan(band[2] * drive.cls, band[3] * drive.cls) };
  }
  // The readout beside the map.
  function jumpPlanHtml(state) {
    const e = jumpEnds(state);
    if (route.pick === 'from') {
      return `<div class="jump-plan empty"><span>Tap the world this jump starts from.</span>
        <button type="button" class="btn btn-sm" data-route-act="cancel">Cancel</button></div>`;
    }
    const c = jumpCalc(state);
    if (!c) {
      return `<div class="jump-plan empty"><span>${e.from
        ? `<b>Plot a jump:</b> tap a world to see how long the trip from <b>${esc(e.from)}</b> takes.`
        : '<b>Plot a jump:</b> tap the world you start from, then the world you are going to.'}</span>
        ${e.from ? '<button type="button" class="btn btn-sm" data-route-act="from">Change start</button>' : ''}</div>`;
    }
    return `
      <div class="jump-plan">
        <div class="jp-head"><span class="jp-kicker">Jump plan</span>${rl('hyperspace')}</div>
        <div class="jp-route"><b>${esc(c.from)}</b><span class="jp-arrow" aria-hidden="true"></span><b>${esc(c.to)}</b></div>
        <div class="jp-time" aria-live="polite">${c.span}<span class="jp-time-sub">in hyperspace, Class ${c.drive.cls}</span></div>
        <div class="jp-ctl">
          <label><span>Distance</span>
            <select class="contact-input" data-route="band" aria-label="How far the jump is">${JUMP_BANDS.map(([k, l]) =>
              `<option value="${k}"${k === c.band[0] ? ' selected' : ''}>${l}${k === c.est ? ' (map estimate)' : ''}</option>`).join('')}</select></label>
          <label><span>Hyperdrive</span>
            <select class="contact-input" data-route="drive" aria-label="Which hyperdrive">${c.drives.map(x =>
              `<option value="${esc(x.id)}"${x.id === c.drive.id ? ' selected' : ''}>${esc(x.label)}</option>`).join('')}</select></label>
        </div>
        <div class="crit-note">${c.est ? '' : 'One of these worlds is uncharted, so choose the distance yourself. '}A guide from the rulebook's table. The GM has the last word, and a poor Astrogation check can add to it.</div>
        <div class="jp-acts">
          <button type="button" class="btn btn-sm" data-route-act="from">Change start</button>
          <button type="button" class="btn btn-sm" data-route-act="clear">Clear</button>
        </div>
      </div>`;
  }
  const gridOf = (x, y) => StarMap.gridOf(x, y);

  // ── Star logs ─────────────────────────────────────────────────────────
  // Notes pinned to a spot on the map (state.starLogs: {id, kind, title,
  // note, x, y, t}), for blockades, wrecks, routes, rumors and anything
  // else worth remembering about a stretch of space. Each kind has its own
  // color and badge. [key, label, color, the badge's glyph as a stroked path].
  const STAR_PINS = [
    ['note',   'Note',               '#cfe3ff', 'M-2.3 -1.5H2.3M-2.3 0H2.3M-2.3 1.5H0.9'],
    ['danger', 'Blockade or danger', '#ff5a62', 'M0 -2.7V0.7M0 2.1V2.3'],
    ['wreck',  'Derelict or wreck',  '#f0a030', 'M-2.3 -2.3L2.3 2.3M2.3 -2.3L-2.3 2.3'],
    ['route',  'Route or shortcut',  '#4bd5a0', 'M-2.6 -2L-0.5 0L-2.6 2M0.3 -2L2.4 0L0.3 2'],
    ['rumor',  'Rumor',              '#b98cff', 'M-1.4 -1.1a1.45 1.45 0 1 1 2.1 1.3c-0.5 0.3-0.7 0.6-0.7 1.1M0 2.4V2.6'],
    ['cache',  'Cache or find',      '#ffd24a', 'M0 -2.6L2.6 0L0 2.6L-2.6 0Z'],
  ];
  const starPin = kind => STAR_PINS.find(p => p[0] === kind) || STAR_PINS[0];
  const pinIcon = kind => {
    const p = starPin(kind);
    return `<svg class="pin-ico" viewBox="-5 -5 10 10" style="--pin:${p[2]}" aria-hidden="true" focusable="false"><circle r="4.4"/><path d="${p[3]}"/></svg>`;
  };
  function starLogs(state) {
    return (Array.isArray(state.starLogs) ? state.starLogs : []).filter(l => l && l.id && Number.isFinite(l.x) && Number.isFinite(l.y));
  }
  // What to write beside a logged jump: the plotted trip, when the course
  // runs from where the character is to the world being logged.
  function jumpTrip(state, planet) {
    const c = jumpCalc(state);
    if (!c || c.to.toLowerCase() !== String(planet || '').toLowerCase()) return '';
    if (c.here && c.from.toLowerCase() !== c.here.toLowerCase()) return '';
    return `${c.span}, Class ${c.drive.cls} hyperdrive`;
  }

  // ── What is on the map ────────────────────────────────────────────────
  // Everything app/starmap.js draws for this character. `shared` is what the
  // GM has put on the players' map (GMMap.incoming): points and pings.
  function mapScene(state, shared) {
    const log = Array.isArray(state.journal) ? state.journal : [];
    const known = mapPlaces(state), visited = new Set(log.map(j => j.planet.toLowerCase()));
    const places = known.map(p => { const q = planetXY(p.name, known); return { ...p, x: q.x, y: q.y, visited: visited.has(p.name.toLowerCase()) }; });
    // Worlds in the journal that no chart has.
    const have = new Set(places.map(p => p.name.toLowerCase()));
    log.forEach(j => {
      const k = j.planet.toLowerCase();
      if (have.has(k)) return;
      have.add(k);
      const q = planetXY(j.planet, known);
      places.push({ name: j.planet, kind: 'planet', region: 'Uncharted', uncharted: true, visited: true, x: q.x, y: q.y });
    });
    const e = jumpEnds(state), mode = route.mode || 'view', d = route.draft;
    const logs = starLogs(state).filter(l => !(d && d.id === l.id)).map(l => { const p = starPin(l.kind); return { id: l.id, title: l.title || p[1], x: l.x, y: l.y, color: p[2], d: p[3], log: true }; });
    const dp = d && starPin(d.kind);
    return {
      places, visited, here: e.here, trail: log.map(j => j.planet), logs,
      plan: mode === 'jump' || e.ready ? { from: e.from, to: e.to } : null,
      points: (shared && shared.points) || [], pings: (shared && shared.pings) || [],
      sel: { world: route.file, log: route.log, point: route.point },
      draft: mode === 'log' && d && Number.isFinite(d.x) ? { x: d.x, y: d.y, title: d.title || '', color: dp[2], d: dp[3], log: true } : null,
      pick: mode === 'place' && route.place ? { col: String(route.place.col || 'L').charCodeAt(0) - 65, row: (+route.place.row || 10) - 1 } : null,
      said: `Galaxy map, ${log.length} ${log.length === 1 ? 'jump' : 'jumps'} logged, ${logs.length} star ${logs.length === 1 ? 'log' : 'logs'}`,
    };
  }

  // ── What the map is showing: a datafile, a star log or a GM's point ───
  // A tap on a world opens its datafile (route.file: data/planet-files.js
  // and the journal's visits; a place the player added has only what they
  // gave it). A tap on a pin opens that star log (route.log) or the point
  // the GM put there (route.point). Each has its own buttons, which is where
  // an edit starts: nothing on the map itself changes anything in this view.
  const mapClose = '<button type="button" class="contact-del df-close" data-map-act="info-close" aria-label="Close">&times;</button>';
  const mapDate = t => t ? new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
  // The picture and facts of a world: the GM's map shows the same.
  // How a place of the player's own looks on the map: a picture of each kind
  // of world to choose from, a space station and an asteroid field among
  // them. '' leaves it to the name, which picks a plain world.
  function placeLooksHtml(pl) {
    if (typeof PlanetArt === 'undefined' || !PlanetArt.LOOKS) return '';
    const now = PlanetArt.TYPES[pl.look] ? pl.look : '';
    const tile = (type, label) => `
            <button type="button" class="place-look${now === type ? ' on' : ''}" role="radio" aria-checked="${now === type}" data-map-act="place-look" data-look="${type}">
              ${type ? `<canvas class="place-look-pic" data-look-pic="${type}" width="96" height="96" aria-hidden="true"></canvas>` : '<span class="place-look-pic place-look-any" aria-hidden="true">?</span>'}
              <span>${label}</span></button>`;
    return `
          <div class="place-looks-h">How it looks</div>
          <div class="place-looks" role="radiogroup" aria-label="How it looks" data-look-name="${esc(pl.name || '')}">${tile('', 'Surprise me')}${PlanetArt.LOOKS.map(l => tile(l[0], l[1])).join('')}</div>`;
  }
  function worldFacts(p) {
    const f = (SW.planetFiles || {})[p.name];
    const row = (k, v) => v ? `<div class="df-row"><span>${k}</span><strong>${esc(v)}</strong></div>` : '';
    return `
      <div class="df-globe"><canvas data-world="${esc(p.name)}" data-size="200" role="img" aria-label="${esc(p.name)}, seen from space"></canvas></div>
      <div class="df-rows">
        ${row('Region', p.region)}${row('Grid', p.grid)}
        ${f ? row('Terrain', f.terrain) + row('Held by', f.held) : row('Kind', (p.type && typeof PlanetArt !== 'undefined' && PlanetArt.lookName(p.type)) || (p.kind === 'station' ? 'Space station' : 'Planet'))}
      </div>
      ${f ? `<p class="df-known">${esc(f.known)}</p>` : `<p class="df-known df-own">${p.uncharted ? 'On no chart. Add it with Add a place to say where it is.' : 'A place you added to the map.'}</p>`}`;
  }
  function mapInfoHtml(state, shared) {
    const points = (shared && shared.points) || [];
    if (route.log) {
      const l = starLogs(state).find(x => x.id === route.log);
      if (!l) return '';
      const p = starPin(l.kind);
      return `
        <div class="datafile slog-card" style="--pin:${p[2]}">
          <div class="df-head"><span class="df-kicker slog-kind">${pinIcon(l.kind)}${esc(p[1])}</span><span class="df-name">${esc(l.title || p[1])}</span>${mapClose}</div>
          ${l.note ? `<p class="df-known slog-note">${esc(l.note)}</p>` : ''}
          <div class="df-visits">Grid ${gridOf(l.x, l.y)}${l.t ? ` &middot; logged ${mapDate(l.t)}` : ''}</div>
          <div class="df-acts">
            <button type="button" class="btn btn-secondary btn-sm" data-map-act="log-edit" data-id="${esc(l.id)}">Edit</button>
            <button type="button" class="btn btn-secondary btn-sm" data-map-act="log-del" data-id="${esc(l.id)}">Delete</button>
          </div>
        </div>`;
    }
    if (route.point) {
      const p = points.find(x => x.id === route.point);
      if (!p) return '';
      return `
        <div class="datafile mpt-card" style="--pin:${p.color}">
          <div class="df-head"><span class="df-kicker slog-kind">${GMMap.icon(p.kind)}${esc(GMMap.kindName(p.kind))}, from your GM</span><span class="df-name">${esc(p.title)}</span>${mapClose}</div>
          ${p.note ? `<p class="df-known slog-note">${esc(p.note)}</p>` : ''}
          <div class="df-visits">${p.world ? `At ${esc(p.world)}, grid` : 'Grid'} ${gridOf(p.x, p.y)}</div>
          ${p.world ? `<div class="df-acts"><button type="button" class="btn btn-secondary btn-sm" data-map-act="world-open" data-world-name="${esc(p.world)}">Open datafile</button></div>` : ''}
        </div>`;
    }
    const name = route.file;
    if (!name) return '';
    const all = Array.isArray(state.journal) ? state.journal : [];
    const is = n => String(n || '').toLowerCase() === name.toLowerCase();
    const log = all.filter(j => is(j.planet));
    const p = mapPlaces(state).find(q => is(q.name)) || (log.length ? { name: log[0].planet, region: 'Uncharted', uncharted: true, kind: 'planet' } : null);
    if (!p) return '';
    const last = log[log.length - 1], here = all.length && is(all[all.length - 1].planet);
    const there = points.filter(x => is(x.world));
    return `
      <div class="datafile">
        <div class="df-head"><span class="df-kicker">Datafile</span><span class="df-name">${esc(p.name)}</span>${mapClose}</div>
        ${worldFacts(p)}
        ${there.length ? `<div class="df-points">${there.map(x => `<button type="button" class="slog-row" data-map-act="point-open" data-id="${esc(x.id)}" style="--pin:${x.color}">${GMMap.icon(x.kind)}<span class="slog-row-t">${esc(x.title)}</span><span class="slog-row-m">From your GM</span></button>`).join('')}</div>` : ''}
        <div class="df-visits">${here ? '<b class="df-here">You are here.</b> ' : ''}${log.length
          ? `Visited ${log.length} ${log.length === 1 ? 'time' : 'times'}${last.t ? `, last on ${mapDate(last.t)}` : ''}.${last.note ? ` <i>${esc(last.note)}</i>` : ''}`
          : 'Not visited yet.'}</div>
        <div class="df-acts">
          ${here ? '' : `<button type="button" class="btn btn-primary btn-sm" data-map-act="file-jump">Plot a jump here</button>
          <button type="button" class="btn btn-secondary btn-sm" data-map-act="file-log">Log a jump here</button>`}
          ${p.custom ? `<button type="button" class="btn btn-secondary btn-sm" data-journal-act="place-del" data-id="${esc(p.id)}">Remove from map</button>` : ''}
        </div>
      </div>`;
  }

  // The page's own tools, and the open tool's panel. app/starmap.js puts the
  // buttons over the map and the panel beside it (under it on a phone).
  //   view   (no tool) a tap reads a world or a pin; nothing is changed
  //   jump   taps choose the worlds of a hyperspace jump
  //   place  a tap chooses the square for a new planet or station
  //   log    a tap sets where a star log is pinned
  //   visit  writing down a jump to the world being read (route.visit)
  const MAP_MODES = {
    jump:  ['Plot a jump',    'M4 18L18 6M18 6h-6M18 6v6M4 18m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0'],
    place: ['Add a place',    'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 7.5v5M9.5 10h5'],
    log:   ['Add a star log', 'M5 4h14v12h-8l-4 4v-4H5zM8.5 8h7M8.5 11.5h4.5'],
  };
  function mapBanner(state) {
    const mode = route.mode || 'view';
    if (mode === 'place') return 'Tap the square it goes in';
    if (mode === 'log') return route.draft && Number.isFinite(route.draft.x) ? 'Tap again to move the pin' : 'Tap where the pin goes';
    if (mode === 'jump') return route.pick === 'from' || !jumpEnds(state).from ? 'Tap the world the jump starts from' : 'Tap the world to jump to';
    return '';
  }
  function mapToolsHtml() {
    const mode = route.mode || 'view';
    return Object.keys(MAP_MODES).map(m => `<button type="button" class="btn ${mode === m ? 'btn-primary' : 'btn-secondary'} btn-sm map-tool" data-map-act="mode" data-mode="${mode === m ? 'view' : m}" aria-pressed="${mode === m}"><svg class="smap-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${MAP_MODES[m][1]}"/></svg><span>${MAP_MODES[m][0]}</span></button>`).join('');
  }
  function mapModeHtml(state) {
    const mode = route.mode || 'view';
    const done = label => `<button type="button" class="btn btn-secondary btn-sm" data-map-act="mode" data-mode="view">${label}</button>`;
    if (mode === 'jump') {
      return `<div class="map-mode">${jumpPlanHtml(state)}<div class="map-mode-foot">${jumpCalc(state) ? '<button type="button" class="btn btn-primary btn-sm" data-map-act="plan-log">Log this jump</button>' : ''}${done('Done')}</div></div>`;
    }
    if (mode === 'visit') {
      const trip = jumpTrip(state, route.file);
      return `
        <div class="map-mode">
          <div class="map-mode-h">Log a jump to ${esc(route.file)}</div>
          ${trip ? `<div class="crit-note">The trip: ${esc(trip)}.</div>` : ''}
          <textarea class="contact-input slog-text" data-visit-in maxlength="160" rows="3" placeholder="What happened there (optional)" aria-label="What happened there">${esc(route.visit || '')}</textarea>
          <div class="map-mode-foot"><button type="button" class="btn btn-primary btn-sm" data-journal-act="visit">Log jump</button>${done('Cancel')}</div>
        </div>`;
    }
    if (mode === 'place') {
      const pl = route.place || {}, col = pl.col || 'L', row = String(pl.row || 10);
      const own = mapPlaces(state).filter(p => p.custom);
      const region = StarMap.regionAt((col.charCodeAt(0) - 65) * 10 + 5, (+row - 1) * 10 + 5);
      return `
        <div class="map-mode">
          <div class="map-mode-h">Add a planet or space station</div>
          <div class="place-form">
            <input class="contact-input place-name" data-place="name" maxlength="40" placeholder="Name" aria-label="Name of the place" autocomplete="off" value="${esc(pl.name || '')}">
            <span class="place-grid">
              <select class="contact-input" data-place="col" aria-label="Grid column">${[...'ABCDEFGHIJKLMNOPQRSTU'].map(c => `<option${c === col ? ' selected' : ''}>${c}</option>`).join('')}</select>
              <span aria-hidden="true">-</span>
              <select class="contact-input" data-place="row" aria-label="Grid row">${Array.from({ length: 21 }, (_, i) => `<option${String(i + 1) === row ? ' selected' : ''}>${i + 1}</option>`).join('')}</select>
            </span>
            <input class="contact-input place-region" data-place="region" maxlength="30" placeholder="Region (${esc(region)})" aria-label="Region" value="${esc(pl.region || '')}">
          </div>
          <div class="crit-note">Tap the map to choose its grid square, or set the square here. Leave the region empty to use the map's own.</div>
          ${placeLooksHtml(pl)}
          ${own.length ? `<div class="place-list">${own.map(p => `
            <span class="place-chip${p.kind === 'station' ? ' station' : ''}"><i aria-hidden="true"></i>${esc(p.name)} <span class="place-chip-grid">${p.grid}</span>
              <button class="place-chip-del" data-journal-act="place-del" data-id="${esc(p.id)}" aria-label="Remove ${esc(p.name)} from the map">&times;</button></span>`).join('')}</div>` : ''}
          <div class="map-mode-foot"><button type="button" class="btn btn-primary btn-sm" data-journal-act="place-add">Add to map</button>${done('Cancel')}</div>
        </div>`;
    }
    if (mode === 'log') {
      const d = route.draft || {};
      const placed = Number.isFinite(d.x) && Number.isFinite(d.y);
      return `
        <div class="map-mode slog-form">
          <div class="map-mode-h">${d.id ? 'Edit star log' : 'New star log'}</div>
          <div class="slog-where${placed ? ' set' : ''}">${placed
            ? `Pinned in grid <b>${gridOf(d.x, d.y)}</b>. Tap the map again to move it.`
            : 'Tap the map where this log belongs.'}</div>
          <div class="slog-kinds" role="radiogroup" aria-label="Kind of star log">${STAR_PINS.map(p => `
            <button type="button" class="slog-kind-btn${(d.kind || 'note') === p[0] ? ' on' : ''}" role="radio" aria-checked="${(d.kind || 'note') === p[0]}"
              data-map-act="log-kind" data-kind="${p[0]}" style="--pin:${p[2]}">${pinIcon(p[0])}<span>${esc(p[1])}</span></button>`).join('')}</div>
          <input class="contact-input slog-title" data-log-in="title" maxlength="40" placeholder="Title, such as Imperial blockade" aria-label="Title" autocomplete="off" value="${esc(d.title || '')}">
          <textarea class="contact-input slog-text" data-log-in="note" maxlength="400" rows="3" placeholder="What is here, what happened, what to remember" aria-label="Note">${esc(d.note || '')}</textarea>
          <div class="map-mode-foot"><button type="button" class="btn btn-primary btn-sm" data-map-act="log-save">Save star log</button>${done('Cancel')}</div>
        </div>`;
    }
    return '';
  }
  // Everything beside the map.
  function mapSideHtml(state, shared) {
    const mode = route.mode || 'view', open = mapInfoHtml(state, shared);
    if (mode !== 'view') return mapModeHtml(state);
    // A course already plotted stays on show.
    const plan = jumpCalc(state) ? `<div class="map-mode">${jumpPlanHtml(state)}<div class="map-mode-foot"><button type="button" class="btn btn-primary btn-sm" data-map-act="plan-log">Log this jump</button></div></div>` : '';
    return open + plan || `<div class="map-hint"><b>Tap a world or a pin to read it.</b> Zoom with the wheel, a pinch, a double tap or the buttons, and drag to move around. Lesser worlds come up as you zoom in.</div>`;
  }

  // The Job Board's own tab (Play mode). It was a card on the Profile.
  function renderJobs(container, state) {
    container.innerHTML = `
      <div class="step-header map-head"><h2>Job Board</h2>
        <p>Contracts, bounties and runs the crew has taken on, and what they pay.</p></div>
      <div class="sheet-root social-root jobs-page">${jobsBlock(state)}</div>`;
  }

  // The Galaxy Map's own page (Play mode): the map, put in [data-map-slot] by
  // wizard.js, and the journal of jumps under it.
  function renderMap(container, state) {
    const play = document.body.classList.contains('play-mode');
    container.innerHTML = `
      <div class="step-header map-head"><h2>Galaxy Map</h2>
        <p>Plot a jump, log where the crew has been, and pin notes to the stars.</p></div>
      <div class="sheet-root social-root map-page">${play
        ? `<div class="map-slot" data-map-slot></div>${journalBlock(state)}`
        : '<div class="sheet-panel" style="grid-column:1/-1"><div class="contacts-empty">The map opens in Play mode.</div></div>'}</div>`;
  }

  function journalBlock(state) {
    const log = Array.isArray(state.journal) ? state.journal : [];
    const last = log[log.length - 1];
    const worlds = new Set(log.map(j => j.planet.toLowerCase())).size;
    const places = mapPlaces(state);
    const logs = starLogs(state);
    const items = log.map((j, i) => {
      const p = planetXY(j.planet, places).p;
      return `
        <li class="journal-item">
          <span class="ji-n">${i + 1}</span>
          <div class="ji-body">
            <div class="ji-head"><button type="button" class="ji-planet" data-map-act="world-open" data-world-name="${esc(j.planet)}">${esc(j.planet)}</button><span class="ji-grid">${p ? `${p.grid} &middot; ${esc(p.region)}` : 'Uncharted'}</span></div>
            ${j.note ? `<div class="ji-note">${esc(j.note)}</div>` : ''}
            ${j.trip ? `<div class="ji-trip">${esc(j.trip)}</div>` : ''}
            <div class="ji-date">${mapDate(j.t)}</div>
          </div>
          <button class="contact-del ji-del" data-journal-act="del" data-id="${esc(j.id)}" aria-label="Remove this jump">&times;</button>
        </li>`;
    }).reverse().join('');
    const logRows = logs.slice().reverse().map(l => {
      const p = starPin(l.kind);
      return `<li><button type="button" class="slog-row" data-map-act="log-open" data-id="${esc(l.id)}" style="--pin:${p[2]}">
        ${pinIcon(l.kind)}<span class="slog-row-t">${esc(l.title || p[1])}</span><span class="slog-row-m">${esc(p[1])} &middot; ${gridOf(l.x, l.y)}</span></button></li>`;
    }).join('');
    return `
      <div class="sheet-panel notes-panel journal-panel open" style="grid-column:1/-1">
        <div class="sheet-panel-title notes-title"><span>Travel journal</span></div>
        <div class="card-summary journal-summary">${log.length
          ? `${log.length} ${log.length === 1 ? 'jump' : 'jumps'}, ${worlds} ${worlds === 1 ? 'world' : 'worlds'} &middot; now at <b>${esc(last.planet)}</b>`
          : 'No jumps logged yet.'}${logs.length ? ` &middot; ${logs.length} star ${logs.length === 1 ? 'log' : 'logs'}` : ''}</div>
        <div class="card-detail">
          <div class="journal-add">
            <input class="contact-input ji-in-planet" list="sw-planets" data-journal="planet" maxlength="40" placeholder="Planet" aria-label="Planet" autocomplete="off">
            <datalist id="sw-planets">${places.map(p => `<option value="${esc(p.name)}">`).join('')}</datalist>
            <input class="contact-input ji-in-note" data-journal="note" maxlength="160" placeholder="What happened there (optional)" aria-label="What happened there">
            <button class="btn btn-primary btn-sm" data-journal-act="log">Log jump</button>
          </div>
          <div class="crit-note">Logging a jump moves the <b>You are here</b> marker and adds to the dotted trail. A world not on the chart is logged as uncharted, out past the Rim, until you add it with Add a place.</div>
          ${logRows ? `<details class="slog-list" data-no-toggle><summary><span class="fold-lbl">Star logs</span> <span>${logs.length}</span></summary><ul>${logRows}</ul></details>` : ''}
          ${items ? `<ol class="journal-list">${items}</ol>` : ''}
        </div>
      </div>`;
  }

  // ── ID card (Profile, Play mode) ──────────────────────────────────────
  const ID_DOC = { eote: 'an Imperial identity chit', aor: 'an Alliance personnel file', fad: 'a Jedi archive record' };
  function idCardBlock(state) {
    if (!document.body.classList.contains('play-mode')) return '';
    const who = (state.name || '').trim() || 'your character';
    return `
      <div class="sheet-panel idcard-panel" style="grid-column:1/-1">
        <div class="sheet-panel-title">ID Card</div>
        <div class="idcard-row">
          <p>Turn ${esc(who)} into ${ID_DOC[state.game] || ID_DOC.eote}, a picture you can save or send to your group.</p>
          <button class="btn btn-primary btn-sm" data-act="id-card">Make ID card</button>
        </div>
      </div>`;
  }

  // ── Opening crawl ──────────────────────────────────────────────────────
  // The character's story told the way the films open. crawlContent() gives
  // what plays: the player's own title and text when they have written them,
  // otherwise a draft built from the character (crawlDraft). The episode
  // number grows with the XP earned in play, one episode per 50.
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  function crawlEpisode(state) {
    const n = 1 + Math.floor(Math.max(0, state.xpAdjustment || 0) / 50);
    return ROMAN[Math.min(ROMAN.length, n) - 1];
  }
  const article = w => /^[aeiou]/i.test(w || '') ? 'an' : 'a';
  function crawlDraft(state) {
    const species = (Engine.getSpecies(state.speciesKey) || {}).name || '';
    const career  = (Engine.getCareer(state.careerKey) || {}).name || '';
    const spec    = (Engine.getSpec(state.specKey) || {}).name || '';
    const name    = (state.name || '').trim() || 'a stranger';
    const first   = (state.name || '').trim().split(/\s+/)[0] || 'the stranger';
    const game    = state.game || 'eote';
    const who = [species, career].filter(Boolean).join(' ');
    const intro = who ? `${name}, ${article(who)} ${who}${spec && spec !== career ? ` trained as ${article(spec)} ${spec}` : ''}` : name;
    const OPEN = {
      eote: `Times are hard on the galaxy's lawless edge. Far from the Empire's watchful eye, smugglers, bounty hunters and drifters scrape out a living one risky job at a time. Among them is ${intro}.`,
      aor:  `Civil war rages across the galaxy. Against the might of the Empire stands a scattered Rebellion, fighting for freedom one desperate mission at a time. Among its agents is ${intro}.`,
      fad:  `The Jedi are gone, hunted to the edge of memory, yet the Force endures. In the shadow of an uncaring Empire a few still feel its call. One of them is ${intro}.`,
    };
    const CLOSE = {
      eote: `Now, with an empty hold and a new job on the comm, ${first} sets a course for trouble....`,
      aor:  `Now, with fresh orders from Alliance Command, ${first} slips behind enemy lines, where a single mistake could cost everything....`,
      fad:  `Now, guided by a whisper in the Force, ${first} sets out to find the answers the Empire has tried to bury....`,
    };
    // What drives them, and what holds them: Obligation, Duty or Morality.
    const motive = ((SW.motivations || []).find(m => m.key === state.motivationType) || {}).name || '';
    const detail = ((SW.specificMotivations || []).find(m => m.key === state.motivationSpecific) || {}).name || '';
    const MOTIVE = {
      Ambition: d => `ambition${d && !/\s/.test(d) ? ` and a hunger for ${d.toLowerCase()}` : ''}`,
      Cause: () => 'a cause worth fighting for',
      Relationship: () => 'loyalty to the people who matter most',
      Belief: () => 'a belief that will not bend',
    };
    const drive = motive ? (MOTIVE[motive] ? MOTIVE[motive](detail) : motive.toLowerCase()) : '';
    const mech = Engine.activeMechanic(state);
    let bond = '';
    if (mech === 'obligation' && state.obligation && state.obligation.type)
      bond = `carries an Obligation of ${state.obligation.type.toLowerCase()}, and someone always comes to collect`;
    else if (mech === 'duty' && state.duty && state.duty.type)
      bond = `serves the cause through ${state.duty.type.toLowerCase()}, and the Alliance is counting on every victory`;
    else if (mech === 'morality' && state.morality && (state.morality.strength || state.morality.weakness))
      bond = `walks a narrow line between ${(state.morality.strength || 'hope').toLowerCase()} and ${(state.morality.weakness || 'fear').toLowerCase()}`;
    let middle = '';
    if (drive && bond) middle = `Driven by ${drive}, ${first} ${bond}.`;
    else if (drive) middle = `${first} is driven by ${drive}.`;
    else if (bond) middle = `${first} ${bond}.`;
    const title = 'THE ' + (spec || career || 'Drifter').toUpperCase();
    return { title, text: [OPEN[game] || OPEN.eote, middle, CLOSE[game] || CLOSE.eote].filter(Boolean).join('\n\n') };
  }
  function crawlContent(state) {
    const draft = crawlDraft(state);
    const own = state.crawl || {};
    return {
      episode: crawlEpisode(state),
      title: (own.title || '').trim() || draft.title,
      text: (own.text || '').trim() || draft.text,
      intro: `Recorded in the datapad of ${(state.name || '').trim() || 'an unknown traveller'}....`,
    };
  }
  function crawlBlock(state) {
    if (!document.body.classList.contains('play-mode')) return '';
    const c = crawlContent(state);
    const own = state.crawl || {};
    const tg = cardToggle('crawl', { inner: true });
    return `
      <div class="sheet-panel notes-panel crawl-panel${tg.cls}" style="grid-column:1/-1"${tg.attrs}>
        <div class="sheet-panel-title notes-title"><span>Opening Crawl</span>${tg.chev}</div>
        <div class="crawl-head">
          <div class="crawl-summary"><span class="crawl-ep">Episode ${c.episode}</span><span class="crawl-name">${esc(c.title)}</span></div>
          <button class="btn btn-primary btn-sm crawl-play" data-act="play-crawl">&#9654; Play crawl</button>
        </div>
        <div class="card-detail">
          <label class="crawl-label">Title
            <input class="contact-input crawl-input" data-crawl-field="title" maxlength="40" value="${esc(own.title || '')}" placeholder="${esc(crawlDraft(state).title)}"></label>
          <label class="crawl-label">Story
            <textarea class="blurb-textarea crawl-text" data-crawl-field="text" rows="9" placeholder="Leave empty to use the draft.">${esc(own.text || c.text)}</textarea></label>
          <div class="crawl-foot">
            <span class="crawl-note">Blank lines start a new paragraph. The episode number goes up with every 50 XP earned in play.</span>
            <button class="btn btn-secondary btn-sm" data-act="crawl-draft">Write a fresh draft</button>
          </div>
        </div>
      </div>`;
  }

  // Obligation/Duty/Morality summary. Obligation is the only one of the three
  // with a freeform detail field, so it is the only part editable here; Duty
  // and Morality show what already exists (neither has an equivalent text
  // field anywhere in the app to edit).
  // What a posting on the bounty board calls each kind of Obligation.
  const BOUNTY_KICKER = [
    [/bounty|criminal/i, 'Wanted'], [/debt/i, 'Debt owed'], [/favor/i, 'Favor owed'], [/blackmail/i, 'Under leverage'],
    [/betray/i, 'Marked'], [/family/i, 'Family ties'], [/oath/i, 'Sworn oath'], [/duty/i, 'Bound by duty'],
    [/obsess/i, 'Obsession'], [/addict/i, 'Dependency'], [/responsib/i, 'Answerable'],
  ];
  // The character's Obligation as a posting on a bounty board: who, for what,
  // and how much (its size, where a bounty's reward would be). When this
  // session's Obligation check (the HUD's session panel) landed on it, the
  // posting is stamped.
  function bountyCard(state) {
    const ob = state.obligation, mag = ob.magnitude || 10;
    const s = state.sess || {};
    const eff = Math.abs((state.sessMod && state.sessMod.strain) || 0);
    const kick = (BOUNTY_KICKER.find(([rx]) => rx.test(ob.type)) || [0, 'Obligation'])[1];
    const who = (state.name || '').trim() || 'Unnamed';
    const sp = Engine.getSpecies && state.speciesKey ? Engine.getSpecies(state.speciesKey) : null;
    const code = 'OB-' + String(strHash(who.toLowerCase() + '|' + ob.type) % 10000).padStart(4, '0');
    const hit = !!(s.roll && s.triggered);
    const status = !s.roll ? 'No session check rolled yet.'
      : !s.triggered ? `Session roll ${s.roll}: quiet this session.`
      : `Session roll ${s.roll}: ${s.mine ? 'this one came up' : 'another character\'s came up'}${s.doubles ? ', on doubles' : ''}.${eff ? ` Strain threshold ${eff} lower this session.` : ''}`;
    return `
          <div class="bounty${hit ? (s.mine ? ' hit mine' : ' hit') : ''}">
            <div class="bounty-head"><span class="bounty-kicker">${kick}</span><span class="bounty-id">Posting ${code}</span></div>
            <div class="bounty-body">
              ${state.portrait ? `<img class="bounty-face" src="${esc(state.portrait)}" alt="">` : '<span class="bounty-face none" aria-hidden="true">?</span>'}
              <div class="bounty-who">
                <div class="bounty-name">${esc(who)}</div>
                <div class="bounty-type">${esc(ob.type)}</div>
                ${sp ? `<div class="bounty-sub">${esc(sp.name)}</div>` : ''}
              </div>
              <div class="bounty-value" aria-label="Obligation ${mag}"><span class="bounty-num">${mag}</span><span class="bounty-lbl">Obligation</span></div>
            </div>
            ${hit ? `<span class="bounty-stamp">${s.mine ? 'Triggered' : 'Group triggered'}</span>` : ''}
            <div class="bounty-status">${status}</div>
          </div>`;
  }
  function omsBlock(state) {
    const mech = Engine.activeMechanic(state);
    const own = mechanicBlock(state, mech);
    return state.morality && Engine.moralityAlongside(state) ? own + moralityBlock(state) : own;
  }
  function moralityBlock(state) {
    const { strength, weakness } = state.morality;
    const score = Engine.moralityScore(state);
    return `
        <div class="sheet-panel" style="grid-column:1/-1">
          <div class="sheet-panel-title">Morality ${rl('oms')}</div>
          <div class="sheet-oms-type">${strength || weakness ? `${esc(strength || '?')} / ${esc(weakness || '?')}` : 'No emotional pair yet'} <span class="sheet-oms-mag">(Score ${score})</span></div>
          <div class="moral-bar" role="img" aria-label="Morality ${score} of 100">
            <span class="moral-dark">Dark side</span><span class="moral-light">Paragon</span>
            <span class="moral-mark" style="left:${score}%"></span>
          </div>
        </div>`;
  }
  function mechanicBlock(state, mech) {
    if (mech === 'obligation') {
      if (!state.obligation.type) return '';
      // Opens and closes like Notes: closed, the title, the posting and a
      // one-line preview of the description; open, the full box.
      const tg = cardToggle('obligation', { inner: true });
      return `
        <div class="sheet-panel notes-panel oms-panel${tg.cls}" style="grid-column:1/-1"${tg.attrs}>
          <div class="sheet-panel-title notes-title"><span>Obligation</span>${rl('oms')}${tg.chev}</div>
          ${bountyCard(state)}
          <div class="notes-preview oms-preview card-summary">${notesPreview(state.obligation.detail, 'No description yet')}</div>
          <div class="card-detail">
            <textarea class="blurb-textarea sheet-oms-detail" data-oms-field="obligation-detail" rows="4"
              placeholder="Describe your Obligation.">${esc(state.obligation.detail || '')}</textarea>
          </div>
        </div>`;
    }
    if (mech === 'duty') {
      if (!state.duty.type) return '';
      const def = state.duty.deficit || 0;
      return `
        <div class="sheet-panel" style="grid-column:1/-1">
          <div class="sheet-panel-title">Duty ${rl('oms')}</div>
          <div class="sheet-oms-type">${esc(state.duty.type)}${state.duty.base != null ? ` <span class="sheet-oms-mag">(starting Duty: ${state.duty.base - def})</span>` : def ? ` <span class="sheet-oms-mag">(deficit: ${def})</span>` : ''}</div>
        </div>`;
    }
    if (mech === 'morality') {
      return state.morality.strength || state.morality.weakness ? moralityBlock(state) : '';
    }
    return '';
  }

  // Species abilities are folded into the Talents panel (see talentsBlock); this
  // panel now only carries the character's written background, when present.
  // On the Profile tab (fold) it runs the full width under Notes and opens
  // and closes like them, closed to start with.
  function backgroundBlock(state, fold) {
    if (!state.background) return '';
    if (fold) {
      const tg = cardToggle('background', { inner: true });
      return `
      <div class="sheet-panel notes-panel background-panel${tg.cls}" style="grid-column:1/-1"${tg.attrs}>
        <div class="sheet-panel-title notes-title"><span>Background</span>${tg.chev}</div>
        <div class="notes-preview card-summary">${notesPreview(state.background)}</div>
        <div class="card-detail"><div class="sheet-abilities background-text">${esc(state.background)}</div></div>
      </div>`;
    }
    return `
      <div class="sheet-panel" style="grid-column:1/-1">
        <div class="sheet-panel-title">Background</div>
        <div class="sheet-abilities background-text">${esc(state.background)}</div>
      </div>`;
  }

  // Parse a species special-ability string into {name, desc}. "Sense the Force:
  // ..." -> name "Sense the Force"; otherwise a generic label.
  function speciesAbilityCards(species, game) {
    const list = (species && species.special_abilities) || [];
    const sources = ((species && species.sources) || []).map(parseSourceString).filter(Boolean);
    return list.map(raw => {
      const a = raw.replace(/^\s*Special Abilities:\s*/i, '');   // drop the generic prefix
      const colon = a.indexOf(':');
      let name = (species ? species.name + ' Ability' : 'Species Ability'), desc = a;
      if (colon > 0 && colon < 40) { name = a.slice(0, colon).trim(); desc = a.slice(colon + 1).trim(); }
      const id = 'ability:' + name;
      const tg = cardToggle(id);
      return `
        <div class="talent-card talent-card-species${tg.cls}"${tg.attrs} data-kind="passive">
          <div class="talent-name"><span>${esc(name)}</span>${CHEVRON}</div>
          <div class="talent-chips"><span class="talent-type passive">Innate</span></div>
          <div class="talent-desc">${esc(desc)}</div>
          <div class="talent-foot"><span class="talent-source">Species</span>${bookChip(id, sources, game)}</div>
        </div>`;
    }).join('');
  }

  // ── Source book chip ───────────────────────────────────────────────────
  // Every Talents & Abilities card ends its chip row with the book it comes
  // from, abbreviated ("EotE", "RotS"). Tapping the chip adds the page. Which
  // cards show their page is view state, kept out here (like _openCards) so a
  // redraw from a wound tap does not hide a page the player just looked up.
  const CORE_BOOK = {
    eote: 'Edge of the Empire Core Rulebook',
    aor:  'Age of Rebellion Core Rulebook',
    fad:  'Force and Destiny Core Rulebook',
  };
  const BOOK_ABBR = {
    'Edge of the Empire Core Rulebook': 'EotE',
    'Age of Rebellion Core Rulebook': 'AoR',
    'Force and Destiny Core Rulebook': 'FaD',
    'Edge of the Empire Beginner Game': 'EotE BG',
    'Age of Rebellion Beginner Game': 'AoR BG',
    'Force and Destiny Beginner Game': 'FaD BG',
    'Age of Rebellion Beta Rulebook': 'AoR Beta',
  };
  const MINOR_WORDS = new Set(['a', 'an', 'at', 'by', 'for', 'in', 'of', 'on', 'the', 'to']);
  // Initials, with small words in lower case and "and" as "&", the way the
  // community writes them: Rise of the Separatists -> RotS, Cyphers and Masks -> C&M.
  function bookAbbr(book) {
    if (BOOK_ABBR[book]) return BOOK_ABBR[book];
    if (/^homebrew/i.test(book)) return 'HB';
    return book.split(/\s+/).filter(Boolean).map(w => {
      const lw = w.toLowerCase();
      if (lw === 'and') return '&';
      if (MINOR_WORDS.has(lw)) return lw[0];
      if (/^[IVX]+$/.test(w)) return w;
      return w[0].toUpperCase();
    }).join('');
  }
  // Species list their sources as one string each, e.g.
  // "Star Wars Age of Rebellion Roleplaying Game: Core Rulebook (Page 51-52)".
  function parseSourceString(raw) {
    if (!raw || typeof raw !== 'string') return null;
    const pm = raw.match(/\(Pages?\s*([^)]+)\)/i);
    const s = raw.replace(/\s*\(Pages?[^)]*\)/gi, '').trim();
    const core = s.match(/Star Wars (.+?) Roleplaying Game: (Core Rulebook|Beginner Game)/);
    let book = core ? `${core[1]} ${core[2]}` : s.replace(/^Star Wars\s+/, '');
    if (!core && book.includes(':')) book = book.slice(0, book.indexOf(':')).trim();
    return { book, page: pm ? pm[1].trim() : '' };
  }
  // The character's own core rulebook when it prints the entry, else any
  // core rulebook, else the first book listed.
  function pickSource(sources, game) {
    const list = (sources || []).filter(s => s && s.book);
    if (!list.length) return null;
    return list.find(s => s.book === CORE_BOOK[game])
      || list.find(s => Object.values(CORE_BOOK).includes(s.book))
      || list[0];
  }
  const pageText = p => (p ? (/[-,]/.test(p) ? 'pp. ' : 'p. ') + p : '');   // p may be a number
  const _openBooks = new Set();
  function toggleBook(id) {
    if (_openBooks.has(id)) _openBooks.delete(id); else _openBooks.add(id);
    return _openBooks.has(id);
  }
  // The Source chip at the foot of a card. It reads "Source"; a tap opens it
  // to every book and page that prints the entry, the character's own core
  // rulebook first. The page is all the site gives: the rules themselves are
  // summed up in the card's own words.
  // Talent and ability text carries dice as [BOOST]-style tokens.
  const symHtml = h => ((typeof Reference !== 'undefined' && Reference.symbols) ? Reference.symbols(h) : h);
  const symText = t => symHtml(esc(t));
  function sourceList(sources, game) {
    const list = (sources || []).filter(s => s && s.book);
    const first = pickSource(list, game);
    return (first ? [first, ...list.filter(s => s !== first)] : list)
      .map(s => s.book + (s.page ? ', ' + pageText(String(s.page)) : ''));
  }
  function bookChip(id, sources, game) {
    const lines = sourceList(sources, game);
    if (!lines.length) return '';
    const open = _openBooks.has(id);
    return `<button type="button" class="talent-book src-chip${open ? ' open' : ''}" data-book-chip="${esc(id)}"
      aria-expanded="${open}" aria-label="Source: ${esc(lines.join('; '))}"><span class="talent-book-abbr">Source</span><span class="talent-book-page">${lines.map(l => `<span>${esc(l)}</span>`).join('')}</span></button>`;
  }

  // FFG narrative dice glyphs (Edge of the Empire Core, p.102):
  // a skill check rolls max(characteristic, rank) dice, with min(characteristic,
  // rank) of them upgraded from green Ability (d8) to yellow Proficiency (d12).
  const DIE_ABILITY = '<svg class="die die-ability" viewBox="0 0 20 20" aria-hidden="true"><polygon points="10,1 19,10 10,19 1,10"/></svg>';
  const DIE_PROF    = '<svg class="die die-prof" viewBox="0 0 20 20" aria-hidden="true"><polygon points="19,10 14.5,2.2 5.5,2.2 1,10 5.5,17.8 14.5,17.8"/></svg>';
  // A black Setback die (d6) struck out in red = "remove one setback" from a talent.
  const DIE_SETBACK_OUT = '<svg class="die die-setback-out" viewBox="0 0 20 20" aria-hidden="true"><rect x="3.5" y="3.5" width="13" height="13" rx="2.5"/><line x1="2.6" y1="10" x2="17.4" y2="10"/></svg>';
  // A light blue Boost die (d6) = "add one boost" from a talent.
  const DIE_BOOST = '<svg class="die die-boost" viewBox="0 0 20 20" aria-hidden="true"><rect x="3.5" y="3.5" width="13" height="13" rx="2.5"/></svg>';

  // Build the dice-pool glyphs for a characteristic value + skill rank.
  // addedBoost prepends that many boost dice and removedSetback appends that
  // many struck-out setback dice, both always-on talent benefits.
  function dicePool(charVal, rank, removedSetback, addedBoost, autoAdv) {
    const c = Math.max(0, Number(charVal) || 0);
    const aa = Math.max(0, Number(autoAdv) || 0);
    // Automatic advantage is a result, not a die, so it is drawn as the
    // advantage symbol rather than as another square.
    const advGlyphs = aa
      ? `<span class="skill-auto-adv" title="Implant adds ${aa} automatic Advantage to this skill">${'<span class="es es-inline" style="color:#4fc0e8">a</span>'.repeat(aa)}</span>`
      : '';
    const r = Math.max(0, Number(rank)    || 0);
    const rsb = Math.max(0, Number(removedSetback) || 0);
    const abo = Math.max(0, Number(addedBoost)     || 0);
    const total = Math.max(c, r);
    const boostGlyphs = abo
      ? `<span class="skill-boost-set" title="Talent adds ${abo} boost ${abo === 1 ? 'die' : 'dice'} to this skill">${DIE_BOOST.repeat(abo)}</span>`
      : '';
    const setbackGlyphs = rsb
      ? `<span class="skill-setback-set" title="Talent removes ${rsb} setback ${rsb === 1 ? 'die' : 'dice'} from this skill">${DIE_SETBACK_OUT.repeat(rsb)}</span>`
      : '';
    if (total <= 0) return `<span class="skill-dice-none">-</span>${boostGlyphs}${setbackGlyphs}${advGlyphs}`;
    const yellow = Math.min(c, r);      // Proficiency dice
    const green  = total - yellow;      // Ability dice
    const parts = [];
    if (yellow) parts.push(`${yellow} Proficiency`);
    if (green)  parts.push(`${green} Ability`);
    const glyphs = DIE_PROF.repeat(yellow) + DIE_ABILITY.repeat(green);
    return `<span class="skill-dice-set" title="${parts.join(', ')}">${glyphs}</span>${boostGlyphs}${setbackGlyphs}${advGlyphs}`;
  }

  function skillsBlock(derived, chars) {
    chars = chars || {};
    const careerKeys = derived.career_skill_keys || [];
    const bonusKeys  = derived.bonus_skill_keys  || [];
    const talentKeys = derived.talent_skill_keys || [];
    const groupKeys  = derived.group_skill_keys  || [];
    const ranks      = derived.skill_ranks        || {};
    const setbackOut = derived.skill_setback_removed || {};
    const boostIn    = derived.skill_boost_added     || {};
    const advIn      = derived.skill_auto_advantage  || {};
    const gearRanks  = derived.gear_skill_ranks      || {};
    const charOver   = derived.skill_char_overrides  || {};
    // Which talents named this skill, so the row can say so while you roll.
    const namedBy    = {};
    for (const slot of (derived.talent_choice_slots || [])) {
      if (slot.kind !== 'skill' || !slot.chosen) continue;
      (namedBy[slot.chosen] = namedBy[slot.chosen] || []).push(slot.talent);
    }

    const groups = {};
    for (const skill of SW.skills) {
      const g = skill.type || 'General';
      if (!groups[g]) groups[g] = [];
      groups[g].push(skill);
    }

    const ORDER = ['General', 'Combat', 'Knowledge'];
    let html = '';
    for (const gname of ORDER) {
      const list = groups[gname] || [];
      if (!list.length) continue;
      html += `<div style="font-size:0.65rem;text-transform:uppercase;letter-spacing:0.1em;color:var(--muted);margin:10px 0 4px;padding-top:6px;border-top:1px solid var(--border);break-inside:avoid">${gname} Skills</div>`;
      let zi = 0;
      for (const skill of list) {
        const rank     = ranks[skill.key] || 0;
        const useChar  = charOver[skill.key] || skill.characteristic.toLowerCase();
        const charVal  = chars[useChar] || 0;
        const isCareer = careerKeys.includes(skill.key);
        const isBonus  = bonusKeys.includes(skill.key);
        const isTalent = talentKeys.includes(skill.key);
        const isGroup  = groupKeys.includes(skill.key);
        const nameCol  = (isCareer || isBonus || isTalent || isGroup) ? 'color:var(--accent)' : '';
        const holoTag  = isGroup ? '<span class="skill-src-tag" title="A career skill from the group\'s Jedi holocron">Holocron</span>' : '';
        const zebra    = (zi++ % 2 === 1) ? ' zebra' : '';
        const c = Math.max(0, charVal), r = Math.max(0, rank);
        const prof = Math.min(c, r), abil = Math.max(c, r) - prof;   // dice pool for the roller
        const boost = boostIn[skill.key] || 0;
        const adv   = advIn[skill.key] || 0;
        const seeds = [`${abil} ability`, `${prof} proficiency`];
        const note = gearRollNote(derived, skill.key, useChar);
        if (boost) seeds.push(`${boost} boost`);
        if (adv) seeds.push(`${adv} automatic Advantage`);
        html += `
          <div class="sheet-skill-row${zebra}">
            <span class="sheet-skill-name" style="${nameCol}" data-tip-type="skill" data-tip-name="${esc(skill.name)}">${skill.name}${holoTag}<span class="sheet-skill-char${charOver[skill.key] ? ' swapped' : ''}"${charOver[skill.key] ? ` title="Rolled off ${esc(useChar)} instead of ${esc(skill.characteristic)}"` : ''}>${(charOver[skill.key] || skill.characteristic).slice(0,3).toUpperCase()}</span>${gearRanks[skill.key] ? `<span class="skill-from-gear" title="${gearRanks[skill.key]} rank(s) from equipped gear">+${gearRanks[skill.key]} gear</span>` : ''}${namedBy[skill.key] ? `<span class="skill-named-by" title="${esc(namedBy[skill.key].join(', '))}">${esc(namedBy[skill.key][0])}</span>` : ''}</span>
            <span class="sheet-skill-rank${rank ? '' : ' none'}">Rank ${rank}</span>
            <button class="skill-dice skill-dice-btn" data-dice-ability="${abil}" data-dice-prof="${prof}" data-dice-boost="${boost}" data-dice-adv="${adv}" data-dice-note="${esc(note)}" data-dice-label="${esc(skill.name)} check" data-dice-context="skill" data-dice-skill="${esc(skill.name)}"${optsAttr(derived, skill.name, { seeded: true })} title="Send ${seeds.join(' + ')} to the dice pool" aria-label="Roll ${esc(skill.name)}: ${seeds.join(' + ')}">${dicePool(charVal, rank, setbackOut[skill.key], boost, adv)}</button>
          </div>`;
      }
    }

    return `
      <div class="sheet-panel skills-panel" style="grid-column:1/-1">
        <div class="sheet-panel-title">Skills ${rl('check')} <span style="font-size:0.7em;font-weight:400;color:var(--muted)">(highlighted = career/spec skill)</span></div>
        <div class="skill-dice-legend">
          <span>${DIE_PROF} Proficiency (d12)</span>
          <span>${DIE_ABILITY} Ability (d8)</span>
          ${Object.keys(boostIn).length ? `<span>${DIE_BOOST} Boost added by talent</span>` : ''}
          ${Object.keys(setbackOut).length ? `<span>${DIE_SETBACK_OUT} Setback removed by talent</span>` : ''}
          <span class="skill-dice-legend-note">pool = higher of characteristic or rank; ranks upgrade green to yellow</span>
        </div>
        <div class="sheet-skills-list">${html}</div>
      </div>`;
  }

  // Human-readable summary of a flat talent effect, e.g. "+4 Wound Threshold".
  const STAT_LABELS = {
    wound: 'Wound Threshold', strain: 'Strain Threshold', soak: 'Soak',
    defenseMelee: 'Melee Defense', defenseRanged: 'Ranged Defense',
    forceRating: 'Force Rating', characteristic: 'Characteristic',
  };
  function effectBadge(effect) {
    if (!effect) return '';
    const label = STAT_LABELS[effect.stat] || effect.stat;
    const suffix = effect.needsChoice ? ' (your choice)' : '';
    return `<span class="talent-effect">+${effect.total} ${label}${suffix}</span>`;
  }
  // Badge for whole-skill setback removal, e.g. "−1 setback: Deception, Skulduggery".
  function setbackBadge(setback) {
    if (!setback) return '';
    const skills = setback.skills.map(s => s === 'ALL_KNOWLEDGE' ? 'Knowledge' : s).join(', ');
    return `<span class="talent-effect setback">&minus;${setback.total} setback: ${esc(skills)}</span>`;
  }
  // Badge naming what a talent was pointed at when it was taken.
  function choiceBadge(ch) {
    if (!ch) return '';
    const picked = (ch.picked || []).filter(Boolean);
    if (!picked.length) return '<span class="talent-effect unset">choose a skill</span>';
    return `<span class="talent-effect career">${esc(ch.label)}: ${esc(picked.join(', '))}</span>`;
  }
  // Badge for whole-skill boost dice, e.g. "+2 boost: Vigilance".
  function boostBadge(boost) {
    if (!boost) return '';
    const skills = boost.skills.map(s => s === 'ALL_KNOWLEDGE' ? 'Knowledge' : s).join(', ');
    return `<span class="talent-effect boost">+${boost.total} boost: ${esc(skills)}</span>`;
  }
  // Badge for career skills a talent grants, e.g. "Career skill: Perception, Discipline".
  function careerSkillBadge(cs) {
    if (!cs) return '';
    const named = cs.skills.length ? esc(cs.skills.join(', ')) : '';
    const pick  = cs.choose ? `${named ? ', plus ' : ''}${cs.choose} of your choice` : '';
    if (!named && !pick) return '';
    return `<span class="talent-effect career">Career skill: ${named}${pick}</span>`;
  }

  // Panel listing species abilities + every purchased talent (rank, type, effect, text).
  // Which Talents & Abilities cards are open. Every card starts collapsed to
  // its name and chips; tapping one reveals the description. This is view
  // state rather than character data, so it is never saved, and it lives out
  // here rather than on the DOM because the sheet redraws itself on every
  // wound, strain or Force tap: a card opened to read mid-fight would
  // otherwise snap shut the moment the player marked a wound. Reloading the
  // page starts everything collapsed again.
  const _openCards = new Set();
  function toggleCard(id) {
    if (isHudFold(id)) { const open = !hudFoldOpen(id); setHudFold(id, open); return open; }
    if (_openCards.has(id)) _openCards.delete(id); else _openCards.add(id);
    return _openCards.has(id);
  }
  // A card's toggle attributes and its opening class. Keyed "talent:" or
  // "ability:" so a species ability and a talent that happen to share a name
  // still open independently.
  // opts.inner: the card holds its own controls (a name box, a Buy or Sell
  // button), so the card itself is not a button; its chevron (chev) is the
  // keyboard control instead, and a tap on the card's empty space still flips it.
  function cardToggle(id, opts) {
    const open = _viewOnly || (isHudFold(id) ? hudFoldOpen(id) : _openCards.has(id));
    const inner = !!(opts && opts.inner);
    return {
      open,
      cls: open ? ' open' : '',
      attrs: inner
        ? ` data-talent-toggle="${esc(id)}"`
        : ` data-talent-toggle="${esc(id)}" role="button" tabindex="0" aria-expanded="${open}"`,
      chev: `<button type="button" class="card-chev" data-card-chev aria-expanded="${open}" aria-label="Show or hide details">&#9662;</button>`,
    };
  }
  const CHEVRON = '<span class="talent-chevron" aria-hidden="true">&#9662;</span>';

  const CHAR_NAMES = { brawn: 'Brawn', agility: 'Agility', intellect: 'Intellect',
    cunning: 'Cunning', willpower: 'Willpower', presence: 'Presence' };
  const skillLabel = k => { const sk = Engine.getSkill(k); return sk ? sk.name : k; };

  // One chip per bonus a piece of gear is handing the character.
  function gearBonusChip(b) {
    switch (b.kind) {
      case 'soak':   return `<span class="talent-effect">+${b.amount} Soak</span>`;
      case 'char':   return `<span class="talent-effect">+${b.amount} ${esc(CHAR_NAMES[b.char] || b.char)}</span>`;
      case 'skill':  return `<span class="talent-effect career">+${b.amount} rank: ${esc(skillLabel(b.skillKey))}</span>`;
      case 'adv':    return `<span class="talent-effect boost">+${b.amount} automatic Advantage: ${esc(skillLabel(b.skillKey))}</span>`;
      case 'talent': return `<span class="talent-effect career">Talent: ${esc(b.talent)}${b.amount > 1 ? ' ' + b.amount : ''}</span>`;
      case 'cap':    return `<span class="talent-effect">+${b.amount} implant limit</span>`;
      case 'weapon': return `<span class="talent-effect">Built-in weapon${b.profileName ? ': ' + esc(b.profileName) : ''}</span>`;
    }
    return '';
  }

  // One card per installed implant or equipped piece of gear that is
  // granting something, so every gear bonus can be read in one place.
  function gearBonusCards(d, game) {
    const groups = new Map();
    for (const b of (d && d.gear_bonuses) || []) {
      const id = b.cat + ':' + b.key;
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(b);
    }
    return [...groups].map(([id, list]) => {
      const it = Engine.getItem(list[0].cat, list[0].key);
      const state = it && Engine.isCybernetic(it) ? 'Installed' : 'Equipped';
      const cardId = 'gear:' + id;
      const tg = cardToggle(cardId);
      const desc = it && it.description
        ? `<div class="talent-desc">${symText(it.description)}</div>`
        : `<div class="talent-desc talent-desc-empty">No description on file.</div>`;
      return `
        <div class="talent-card talent-card-gear${tg.cls}"${tg.attrs} data-kind="passive">
          <div class="talent-name"><span>${esc(list[0].source)}</span>${CHEVRON}</div>
          <div class="talent-chips"><span class="talent-type passive">${state}</span>${list.map(gearBonusChip).join('')}</div>
          ${desc}
          <div class="talent-foot"><span class="talent-source gear">From gear</span>${bookChip(cardId, it && it.sources, game)}</div>
        </div>`;
    }).join('');
  }

  // Names the gear behind a roll of one skill: ranks or automatic Advantage
  // it adds, the characteristic it raises, or a talent it grants that changes
  // the dice for that skill. Empty when no gear plays a part.
  function gearRollNote(d, skillKey, charKey) {
    if (!d || !skillKey) return '';
    const sk = Engine.getSkill(skillKey);
    const gearTalent = {};
    for (const t of d.talents || []) if (t.fromGear) gearTalent[t.name] = t;
    const covers = x => x && sk && (x.skills || []).some(n =>
      n === sk.name || n === sk.key || (n === 'ALL_KNOWLEDGE' && sk.type === 'Knowledge'));
    const bits = [];
    for (const b of d.gear_bonuses || []) {
      if (b.kind === 'skill' && b.skillKey === skillKey) bits.push(`${b.source} +${b.amount} rank`);
      else if (b.kind === 'adv' && b.skillKey === skillKey) bits.push(`${b.source} +${b.amount} automatic Advantage`);
      else if (b.kind === 'char' && b.char === charKey) bits.push(`${b.source} +${b.amount} ${CHAR_NAMES[b.char] || b.char}`);
      else if (b.kind === 'talent') {
        const t = gearTalent[b.talent];
        if (!t) continue;
        if (covers(t.boost))   bits.push(`${b.source} (${b.talent}) +${b.amount} boost`);
        if (covers(t.setback)) bits.push(`${b.source} (${b.talent}) removes ${b.amount} setback`);
      }
    }
    return bits.join('; ');
  }
  // An attack's automatic Advantage and the note that explains it, with the
  // weapon's own share added: a Superior weapon gives one on every check.
  function withWeaponAdv(w, adv, note) {
    const n = Engine.weaponAutoAdvantage(w);
    if (!n) return { adv, note };
    return { adv: adv + n, note: [note, `${w.name} (Superior) +${n} automatic Advantage`].filter(Boolean).join('; ') };
  }

  // Which Talents & Abilities tab is showing. A per-viewer preference rather
  // than character data, so it is remembered in this browser only; it falls
  // back to Active when storage is unavailable.
  const TAB_KEY = 'sw.talentTab';
  let _talentTab = null;
  function talentTab() {
    if (_talentTab) return _talentTab;
    try { _talentTab = localStorage.getItem(TAB_KEY); } catch (e) { _talentTab = null; }
    if (_talentTab !== 'active' && _talentTab !== 'passive') _talentTab = 'active';
    return _talentTab;
  }
  function setTalentTab(tab) {
    _talentTab = tab === 'passive' ? 'passive' : 'active';
    try { localStorage.setItem(TAB_KEY, _talentTab); } catch (e) { /* storage blocked: keep it for this visit */ }
    return _talentTab;
  }

  // ── Force Powers (HUD, Play mode) ──────────────────────────────────────
  // The powers the character owns, ready to use: each card rolls the free
  // Force dice for that power (the dice tray reads the light and dark side),
  // and opens to the basic power and the upgrades owned, in the plain words
  // of data/force-powers-plain.js. Buying and refunding stay on the Force tab.
  // A character with no Force rating gets no panel.
  function forcePowersBlock(state, d) {
    if (!document.body.classList.contains('play-mode') || !d || !d.force_sensitive) return '';
    const rating = d.force_rating || 0;
    const free = d.force_available != null ? d.force_available : rating;
    const held = rating - free;
    const symText = s => {
      const safe = esc(s || '');
      return (typeof Reference !== 'undefined' && Reference.symbols) ? Reference.symbols(safe) : safe;
    };
    const owned = Engine.forcePowerList().filter(p => Engine.fpBaseOwned(state, p.key));
    const cards = owned.map(p => {
      // Owned upgrades, grouped by name: "Range x2", with each distinct text.
      const groups = new Map();
      p.cells.forEach((c, i) => {
        if (!Engine.fpUpgradeOwned(state, p.key, i)) return;
        const g = groups.get(c.name) || { n: 0, texts: [] };
        g.n++;
        if (c.text && !g.texts.includes(c.text)) g.texts.push(c.text);
        groups.set(c.name, g);
      });
      const ups = [...groups].map(([name, g]) => `
            <li><span class="fph-up-name">${esc(name)}${g.n > 1 ? ` <b>&times;${g.n}</b>` : ''}</span>
              ${g.texts.map(t => `<span class="fph-up-text">${symText(t)}</span>`).join('')}</li>`).join('');
      const id = 'fp:' + p.key;
      const tg = cardToggle(id);
      // Parts of the power rolled together with a skill check: a button for
      // each, seeding the skill's dice, its difficulty and the Force dice.
      const plan = typeof ForcePlan !== 'undefined' ? ForcePlan.plan(p, state, d) : null;
      const checks = [];
      if (plan) {
        const seen = new Set();
        [plan.base, ...plan.rows].forEach(r => (r.check ? r.check.skills : []).forEach(sk => {
          const tag = sk + '|' + r.check.diff + '|' + !!r.check.opposed;
          if (seen.has(tag)) return;
          seen.add(tag);
          const sp = ForcePlan.skillPool(sk, d, state);
          if (!sp) return;
          const how = r.check.opposed ? 'opposed' : r.check.level || '';
          checks.push(`<button type="button" class="btn btn-secondary btn-sm fph-check" data-dice-force="${free}" data-dice-context="force" data-dice-fp="${esc(p.key)}"
              data-dice-ability="${sp.ability}" data-dice-prof="${sp.prof}" data-dice-boost="${sp.boost}" data-dice-adv="${sp.adv}" data-dice-difficulty="${r.check.diff}" data-dice-skill="${esc(sp.name)}"
              data-dice-label="${esc(p.name)} with ${esc(sp.name)}${how ? ` (${esc(how)})` : ''}" title="Send ${free} Force + ${sp.ability} ability + ${sp.prof} proficiency${r.check.diff ? ` + ${r.check.diff} difficulty` : ''} to the dice tray${r.check.opposed ? '. Add the target&#39;s dice before rolling.' : ''}">
              ${esc(sp.name)}${how ? ` <span>${esc(how)}</span>` : ''} <i>for ${esc(r.id === 'base' ? 'the power' : r.name)}</i></button>`);
        }));
      }
      return `
        <div class="talent-card fph-card${tg.cls}"${tg.attrs}>
          <div class="talent-name"><span title="${esc(p.name)}">${esc(p.name)}</span>
            <button type="button" class="btn btn-primary btn-sm fph-roll" data-dice-force="${free}" data-dice-context="force" data-dice-fp="${esc(p.key)}"
              data-dice-label="${esc(p.name)} (Force power)" title="Send ${free} Force ${free === 1 ? 'die' : 'dice'} to the dice pool"${free ? '' : ' disabled'}>${FORCE_ICON}<span>Roll ${free}</span></button>
            ${CHEVRON}</div>
          <div class="fph-sum">${esc(p.summary || '')}</div>
          <div class="talent-desc fph-body">
            <div class="fph-h">Basic power</div>
            <p class="fph-base">${symText(p.baseText)}</p>
            <div class="fph-h">Upgrades owned <span>${groups.size ? [...groups.values()].reduce((n, g) => n + g.n, 0) + ' of ' + p.cells.length : 'none yet'}</span></div>
            ${ups ? `<ul class="fph-ups">${ups}</ul>` : '<p class="fph-none">Buy upgrades under Character &rsaquo; Force.</p>'}
            ${checks.length && free ? `<div class="fph-h">Roll with a check</div><div class="fph-checks">${checks.join('')}</div>` : ''}
          </div>
        </div>`;
    }).join('');
    const status = `${free} of ${rating} free${held ? ` &middot; ${held} held` : ''}`;
    // Effects kept going with committed dice (the spend panel's Apply adds
    // them); End releases the dice.
    const sustain = Array.isArray(state.fpSustain) ? state.fpSustain : [];
    const held_ = sustain.length ? `
        <div class="fph-sustain">
          <div class="fph-h">Sustaining</div>
          ${sustain.map(x => `<div class="fph-sus">${FORCE_ICON}<span class="fph-sus-name">${esc(x.label)}</span>
            <span class="fph-sus-n">${x.n} ${x.n === 1 ? 'die' : 'dice'}</span>
            <button type="button" class="btn btn-secondary btn-sm" data-fp-end="${esc(x.id)}" title="End the effect and take back its Force dice">End</button></div>`).join('')}
        </div>` : '';
    return `
      <div class="sheet-panel fph-panel" style="grid-column:1/-1">
        <div class="sheet-panel-title fph-title"><span>Force Powers</span>${rl('forcepower')}<span class="fph-status">${status}</span></div>
        ${held_}
        ${cards
          ? `<div class="talent-cards">${cards}</div>
             <div class="crit-note">Roll sends your free Force dice to the tray, where you pick what to spend the Force points on. Each light side result is a Force point.${held ? ' Dice committed to ongoing effects are not rolled.' : ''}</div>`
          : '<div class="fph-empty">No Force powers yet. Buy them under Character &rsaquo; Force.</div>'}
      </div>`;
  }

  // ── The table, as the HUD sees it ─────────────────────────────────────
  // At a table, the Destiny Pool, the initiative order and the session
  // check are the table's, not this device's. tableNow() is the table's
  // view (Cloud.table.view()) when there is one, or null.
  function tableNow() {
    if (typeof Cloud === 'undefined' || !Cloud.table) return null;
    const v = Cloud.table.view();
    return v && v.table ? v : null;
  }
  // The table's initiative slots, shaped like the HUD's own.
  function tableInit(T) {
    const slots = (T.shared.initiative || []).map(x => ({ id: x.id, side: x.side === 'pc' ? 'pc' : 'npc', label: String(x.label || ''),
      s: +x.s || 0, a: +x.a || 0, n: +x.n || 0, mine: x.id === T.me }));
    const meta = T.shared.state.initiative || {};
    return { slots, round: Math.max(1, +meta.round || 1), cur: Math.max(0, +meta.cur || 0) };
  }
  // The group's Obligation (or Duty) chart: each player's share, in the
  // order they joined, and the range of the d100 that lands on them.
  function tableChart(T, mech) {
    let at = 1;
    const rows = (T.members || []).filter(m => m.charId).sort((a, b) => (+a.joined || 0) - (+b.joined || 0)).map(m => {
      const val = Math.max(0, Math.round(+(mech === 'duty' ? m.dutyVal : m.oblMag)) || 0);
      const type = String((mech === 'duty' ? m.dutyType : m.oblType) || '').slice(0, 40);
      const row = { uid: m.uid, charName: String(m.charName || 'Unnamed').slice(0, 60), type, val, from: val ? at : 0, to: val ? at + val - 1 : 0 };
      at += val;
      return row;
    });
    return { rows, total: at - 1 };
  }

  // ── Initiative (HUD, Play mode) ───────────────────────────────────────
  // The fight's turn order as slots (state.init = {round, cur, slots}). Each
  // slot is {id, side: 'pc' | 'npc', label, s, a, mine}: the successes and
  // advantage its Cool or Vigilance check rolled. Slots run from most
  // successes down, then most advantage, and a player slot wins a tie with
  // an enemy one. The character's own roll comes from the dice tray (the
  // Cool and Vigilance buttons here); the GM's slots are added by hand.
  // wizard.js initAct() does the work.
  function initSorted(slots) {
    return (slots || []).slice().sort((x, y) => (y.s - x.s) || (y.a - x.a)
      || ((x.side === 'pc' ? 0 : 1) - (y.side === 'pc' ? 0 : 1)) || ((x.n || 0) - (y.n || 0)));
  }
  function initBlock(state, d) {
    if (!document.body.classList.contains('play-mode') || !d) return '';
    const T = tableNow(), gm = !T || T.table.role === 'gm';
    const st = T ? tableInit(T) : state.init && Array.isArray(state.init.slots) ? state.init : { round: 1, cur: 0, slots: [] };
    const slots = initSorted(st.slots);
    const cur = Math.max(0, Math.min(slots.length - 1, st.cur | 0));
    const round = Math.max(1, st.round | 0);
    const tg = cardToggle('init', { inner: true });
    const chars = d.characteristics || state.characteristics || {};
    const rollBtn = (k, when) => {
      const sk = Engine.getSkill(k);
      if (!sk) return '';
      const useChar = (d.skill_char_overrides || {})[k] || sk.characteristic.toLowerCase();
      const c = Math.max(0, chars[useChar] || 0), r = Math.max(0, (d.skill_ranks || {})[k] || 0);
      const prof = Math.min(c, r), abil = Math.max(c, r) - prof;
      const boost = (d.skill_boost_added || {})[k] || 0;
      const adv = (d.skill_auto_advantage || {})[k] || 0;
      return `<button type="button" class="btn btn-secondary btn-sm init-roll" data-dice-ability="${abil}" data-dice-prof="${prof}" data-dice-boost="${boost}" data-dice-adv="${adv}"
        data-dice-label="Initiative (${esc(sk.name)})" data-dice-context="init" data-dice-skill="${esc(sk.name)}"${optsAttr(d, sk.name, { seeded: true, init: true })} title="Send ${abil} ability + ${prof} proficiency to the dice tray">
        Roll ${esc(sk.name)}<span class="init-when">${when}</span></button>`;
    };
    const me = (state.name || '').trim() || 'You';
    const rows = slots.map((s, i) => `
          <li class="init-slot ${s.side}${i === cur ? ' now' : ''}${s.mine ? ' mine' : ''}">
            <span class="init-n">${i === cur ? '&#9654;' : i + 1}</span>
            <span class="init-side">${s.side === 'pc' ? 'Player' : 'Enemy'}</span>
            <span class="init-label">${esc(s.mine ? me : (s.label || (s.side === 'pc' ? 'Player slot' : 'Enemy slot')))}</span>
            <span class="init-score" title="${s.s} success, ${s.a} advantage">${s.s}<small>S</small> ${s.a}<small>A</small></span>
            ${gm || s.mine ? `<button type="button" class="contact-del init-del" data-init="del" data-id="${esc(s.id)}" aria-label="Remove this slot">&times;</button>` : '<span></span>'}
          </li>`).join('');
    const now = slots[cur];
    const status = slots.length
      ? `Round ${round} &middot; ${now.side === 'pc' ? 'Player' : 'Enemy'} ${cur + 1}/${slots.length}`
      : 'No fight on';
    return `
      <div class="sheet-panel init-panel hud-fold${slots.length ? ' live' : ''}${tg.cls}" style="grid-column:1/-1"${tg.attrs}>
        <div class="sheet-panel-title init-title"><span>Initiative</span>${rl('initiative')}${T ? '<span class="tb-tag">Table</span>' : ''}<span class="crit-status">${status}</span>${tg.chev}</div>
        <div class="card-detail">
          <div class="init-rolls">${rollBtn('COOL', 'saw it coming')}${rollBtn('VIGIL', 'caught off guard')}</div>
          ${slots.length && !gm && !slots.some(s => s.mine) ? '<div class="crit-note init-join">You have no slot yet. Tap Roll Cool or Roll Vigilance, press ROLL in the dice tray, then tap &ldquo;Use as my slot&rdquo;.</div>' : ''}
          ${slots.length ? `
          <div class="init-round"><b>Round ${round}</b>
            ${gm ? `<span class="init-acts">
              <button type="button" class="btn btn-secondary btn-sm" data-init="prev" aria-label="Back one slot">&#9664;</button>
              <button type="button" class="btn btn-primary btn-sm" data-init="next">Next slot &#9654;</button>
            </span>` : '<span class="init-who">The GM runs the order.</span>'}</div>
          <ol class="init-list">${rows}</ol>` : `<div class="init-empty">${T ? 'Roll above for your slot. The GM adds the rest.' : 'Roll above for your slot, then add the GM\'s slots below.'}</div>`}
          ${gm ? `<div class="init-add">
            <select class="contact-input" data-init-in="side" aria-label="Whose slot"><option value="npc">Enemy</option><option value="pc">Player</option></select>
            <input class="contact-input init-in-label" data-init-in="label" maxlength="30" placeholder="Name (optional)" aria-label="Name">
            <label class="init-num"><input class="contact-input" type="number" data-init-in="s" min="-9" max="20" value="0" inputmode="numeric" aria-label="Successes"><span>S</span></label>
            <label class="init-num"><input class="contact-input" type="number" data-init-in="a" min="-9" max="20" value="0" inputmode="numeric" aria-label="Advantage"><span>A</span></label>
            <button type="button" class="btn btn-secondary btn-sm" data-init="add">Add slot</button>
          </div>` : ''}
          <div class="crit-note">${T ? 'This is the table\'s order: everyone sees the same one. ' : ''}A slot belongs to its side, not to one person: each round the players choose who acts in each player slot. Ties go to more advantage, then to the players.</div>
          ${slots.length && gm ? '<div class="init-end"><button type="button" class="btn btn-secondary btn-sm" data-init="end">End the fight</button></div>' : ''}
        </div>
      </div>`;
  }

  // ── My turn (HUD, Play mode) ──────────────────────────────────────────
  // A turn in a fight, step by step (TurnPlan): the action and maneuvers
  // left, what a second maneuver costs, what changes this turn (strain near
  // the threshold, encumbrance, injuries), and the options, with this
  // character's weapons and talents. Tapping an option logs it in
  // state.turn = {round, log}; a new round of the initiative order starts a
  // fresh turn. wizard.js turnAct() does the work.
  function turnRound(state) {
    const T = tableNow();
    const st = T ? tableInit(T) : state.init;
    return st && Array.isArray(st.slots) && st.slots.length ? Math.max(1, st.round | 0) : 0;
  }
  function turnNow(state) {
    const t = state.turn, r = turnRound(state);
    return t && Array.isArray(t.log) && (!r || t.round === r) ? t : { round: r, log: [] };
  }
  // The attack button's dice for each weapon the character carries, worked
  // out as the weapon cards do.
  function turnAttacks(state, d) {
    const bag = Engine.mergedEquipment(state).weapon || {};
    const chars = d.characteristics || {}, ranks = d.skill_ranks || {};
    return Object.keys(bag).filter(k => bag[k] && bag[k].qty && bag[k].show !== false).map(k => {
      const w = Engine.getWeapon(k);
      if (!w) return null;
      let sk = Engine.getSkill(w.skillKey);
      if (!sk && w.skill) sk = (SW.skills || []).find(s => s.name === w.skill);
      const cv = sk ? (chars[sk.characteristic.toLowerCase()] || 0) : 0, rk = sk ? (ranks[sk.key] || 0) : 0;
      const prof = Math.min(cv, rk), abil = Math.max(cv, rk) - prof;
      const { adv, note } = withWeaponAdv(w, sk ? ((d.skill_auto_advantage || {})[sk.key] || 0) : 0,
        sk ? gearRollNote(d, sk.key, sk.characteristic.toLowerCase()) : '');
      const nick = bag[k].nickname || w.name;
      const dmg = w.damage === '' || w.damage == null ? '' : (w.damageType === 'add' ? '+' + w.damage : '' + w.damage);
      return {
        what: 'Attack: ' + nick,
        sub: [sk ? sk.name : w.skill, dmg && `damage ${dmg}`, w.range].filter(Boolean).join(' · '),
        attrs: ` data-dice-ability="${abil}" data-dice-prof="${prof}" data-dice-adv="${adv}" data-dice-note="${esc(note)}" data-dice-label="Attack: ${esc(w.name)}" data-dice-context="combat" data-dice-sfx="${weaponSfx(w)}"${attackAttrs(d, w, sk ? sk.name : w.skill, 'personal')}`,
      };
    }).filter(Boolean);
  }
  function turnBlock(state, d) {
    if (!document.body.classList.contains('play-mode') || !d || typeof TurnPlan === 'undefined') return '';
    const turn = turnNow(state), round = turnRound(state);
    const noFree = TurnPlan.noFree(d);
    const b = TurnPlan.budget(turn, { noFree });
    const tg = cardToggle('turn', { inner: true });
    const lim = d.strain_threshold || 0, strain = Math.max(0, state.strainCur || 0);
    const moves = turn.log.filter(x => x.k === 'm');
    const act = turn.log.find(x => x.k === 'a');

    // What is left: the action, the free maneuver, the second one.
    const chip = (label, val, cls) => `<span class="turn-chip ${cls}"><b>${label}</b><span>${val}</span></span>`;
    const done = e => `done: ${esc(e.what)}${e.pay === 'strain' ? ' (2 strain)' : e.pay === 'action' ? ' (your action)' : ''}`;
    const chips = [
      chip('Action', act ? `done: ${esc(act.what)}` : b.action === 'traded' ? 'given up for a maneuver' : 'ready', b.action === 'free' ? 'ok' : 'used'),
      chip('Maneuver', moves[0] ? done(moves[0]) : noFree ? '2 strain or your action' : 'free', moves[0] ? 'used' : noFree ? 'pay' : 'ok'),
      chip('2nd maneuver', moves[1] ? done(moves[1]) : '2 strain or your action', moves[1] ? 'used' : 'pay'),
    ].join('');
    const status = [round ? `Round ${round}` : '', b.action === 'free' ? 'action ready' : 'action spent',
      b.next === 'none' ? 'no maneuvers left' : `${2 - b.moves} maneuver${2 - b.moves === 1 ? '' : 's'} left`].filter(Boolean).join(' &middot; ');

    // A maneuver past the free one waits here for its price.
    const ask = state.turnAsk && state.turnAsk.what ? `
          <div class="turn-ask">
            <div><b>${esc(state.turnAsk.what)}</b> is ${moves.length ? 'a second maneuver' : 'a maneuver you have to pay for'}. Pay with:</div>
            <div class="turn-ask-btns">
              <button type="button" class="btn btn-secondary btn-sm" data-turn="pay" data-pay="strain">2 strain${strain + 2 > lim ? ' (knocks you out)' : ''}</button>
              ${b.canTrade ? '<button type="button" class="btn btn-secondary btn-sm" data-turn="pay" data-pay="action">My action</button>' : ''}
              <button type="button" class="btn btn-secondary btn-sm" data-turn="cancel">Cancel</button>
            </div>
          </div>` : '';
    const msg = state.turnMsg ? `<div class="turn-msg">${esc(state.turnMsg)}</div>` : '';
    const log = turn.log.length ? `
          <div class="turn-log"><span class="turn-k">This turn</span>
            ${turn.log.map((e, i) => `<span class="turn-done">${esc(e.what)}${e.pay ? ` <i>${e.pay === 'strain' ? '2 strain' : 'for your action'}</i>` : ''}<button type="button" data-turn="undo" data-i="${i}" aria-label="Take back ${esc(e.what)}">&times;</button></span>`).join('')}
          </div>` : '';

    // What changes this turn.
    const warn = [];
    if ((state.woundCur || 0) > (d.wound_threshold || 0)) warn.push('You are incapacitated: no turn until your wounds are healed below your threshold.');
    else if (strain > lim) warn.push('You are knocked out: no turn until your strain drops to your threshold.');
    else if (strain + 2 > lim) warn.push(`You are ${lim - strain} strain from your threshold: paying 2 strain for a maneuver would knock you out. Give up your action instead.`);
    if (noFree) warn.push('You carry too much: over your encumbrance threshold by your Brawn or more, so there is no free maneuver. Each one costs 2 strain or your action.');
    for (const c of Array.isArray(state.crits) ? state.crits : []) {
      const r = critLookup(c.roll);
      if (r) warn.push(`<b>${esc(r.name)}</b>: ${esc(r.effect)}`);
    }

    // The options, with the character's own weapons and talents.
    const TP = typeof TalentPlan !== 'undefined' ? TalentPlan : null;
    const tal = { a: [], m: [], i: [], o: [] };
    const seen = new Set();
    for (const t of d.talents || []) {
      if (!TP || t.inert || seen.has(t.name)) continue;
      seen.add(t.name);
      const slot = TurnPlan.talentSlot(TP.parse(t));
      if (slot) tal[slot].push(t);
    }
    // A talent's gist: its first sentence, past one that only says it is an
    // action or a maneuver ("... may perform the Improved Street Smarts action.").
    const first = t => {
      const s = TP.tidy(t.description || '');
      const all = s.match(/[^.!?]+[.!?]+(?=\s|$)/g) || [s];
      const gist = all.find(x => !/\bperform (?:the|a|an) [^.]*?\b(?:action|maneuver|incidental)\.$/i.test(x.trim()));
      return (gist || all[0]).trim();
    };
    const tipOf = n => `<span class="turn-tip" data-tip-type="talent" data-tip-name="${esc(n)}" role="button" tabindex="0" aria-label="About ${esc(n)}">?</span>`;
    const opt = (k, what, sub, extra, spent) => `
            <button type="button" class="turn-opt${spent ? ' spent' : ''}" data-turn="${k}" data-what="${esc(what)}"${extra || ''}>
              <b>${esc(what)}</b><span>${sub}</span></button>`;
    const aSpent = b.action !== 'free', mSpent = b.next === 'none';
    const actions = turnAttacks(state, d).map(w => opt('a', w.what, esc(w.sub), w.attrs, aSpent));
    if ((d.force_rating || 0) > 0) actions.push(opt('a', 'Use a Force power', 'Logs your action and opens the Force Powers panel to roll it.', ' data-turn-go=".fph-panel"', aSpent));
    actions.push(opt('a', 'Make a skill check', 'Medicine on an ally, slicing a lock, talking them down: opens your skills.', ' data-turn-go=".skills-panel"', aSpent));
    for (const t of tal.a) actions.push(opt('a', t.name, `${esc(first(t))} ${tipOf(t.name)}`, '', aSpent));
    const maneuvers = TurnPlan.MANEUVERS.map(m => opt('m', m.what, esc(m.t), m.what === 'Use a stimpack' ? ' data-turn-go=".med-panel"' : '', mSpent));
    for (const t of tal.m) maneuvers.push(opt('m', t.name, `${esc(first(t))} ${tipOf(t.name)}`, '', mSpent));
    const chipT = t => `<span class="qual-chip" data-tip-type="talent" data-tip-name="${esc(t.name)}">${esc(t.name)}</span>`;
    // The group's name wears the fold underline; its hint (in a span) does not.
    const group = (title, body, open) => `<details class="turn-group"${open ? ' open' : ''}><summary>${title.replace(/^([^<]+?)(\s*<|$)/, '<span class="fold-lbl">$1</span>$2')}</summary>${body}</details>`;

    return `
      <div class="sheet-panel turn-panel hud-fold${turn.log.length ? ' live' : ''}${tg.cls}" style="grid-column:1/-1"${tg.attrs}>
        <div class="sheet-panel-title turn-title"><span>My turn</span>${rl('turn')}<span class="crit-status">${status}</span>${tg.chev}</div>
        <div class="card-detail">
          <div class="turn-chips">${chips}</div>
          ${ask}${msg}${log}
          ${warn.length ? `<ul class="turn-warn">${warn.map(w => `<li>${w}</li>`).join('')}</ul>` : ''}
          ${group(`Actions <span>one a turn</span>`, `<div class="turn-opts">${actions.join('')}</div>`, true)}
          ${group(`Maneuvers <span>one free, two at most</span>`, `<div class="turn-opts">${maneuvers.join('')}</div>`, true)}
          ${group(`Incidentals <span>free, within reason</span>`, `<ul class="turn-inc">${TurnPlan.INCIDENTALS.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
            ${tal.i.length ? `<div class="turn-k">Your incidental talents</div><div class="cstat-chips">${tal.i.map(chipT).join('')}</div>` : ''}`, false)}
          ${tal.o.length ? group(`Between turns <span>out of turn</span>`, `<div class="crit-note">These need no turn: use them when what they answer happens, even on someone else's turn.</div><div class="cstat-chips">${tal.o.map(chipT).join('')}</div>`, false) : ''}
          <div class="turn-end">
            <span class="crit-note">${round ? 'A new round starts a fresh turn by itself.' : 'Tap New turn when your next turn comes.'}</span>
            <button type="button" class="btn btn-secondary btn-sm" data-turn="new"${turn.log.length || state.turnAsk ? '' : ' disabled'}>New turn</button>
          </div>
        </div>
      </div>`;
  }

  // ── Crew size ─────────────────────────────────────────────────────────
  // A ship's crew line is the book's own words ("One pilot, one
  // co-pilot/gunner, two to four additional gunners"). crewSize() reads the
  // counts back out of it so the card can add the totals in plain numbers
  // ("4 to 6 crew · 3 to 5 gunners"). A line it cannot read for certain
  // (alternatives with "or", plurals with no count) gives null, and the
  // card shows the line alone.
  const CREW_NUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50 };
  function crewSize(text) {
    const t0 = String(text || '').trim().replace(/\.$/, '');
    if (!t0 || /\bor\b|^none/i.test(t0)) return null;
    const solo = /\bsolo\b/i.test(t0);
    const num = w => /^\d[\d,]*$/.test(w) ? parseInt(w.replace(/,/g, ''), 10) : CREW_NUM[String(w).toLowerCase()];
    const t = t0.replace(/\([^)]*\)/g, '');
    // Commas split roles, but not the comma in "20,000". "And" splits only
    // where a new count follows ("15 officers and 77 enlisted crew"); in
    // "150 officers and crew" the 150 covers both words.
    const segs = t.split(/,(?!\d{3})/)
      .flatMap(s => s.split(/\band\s+(?=\d|(?:a|an|one|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty)\b)/i))
      .map(s => s.trim().replace(/^and\s+/i, '')).filter(Boolean);
    let lo = 0, hi = 0, glo = 0, ghi = 0, parts = 0;
    for (const seg of segs) {
      let a, b, rest, m;
      if ((m = seg.match(/^up to (\S+)\s+(.+)$/i)) && num(m[1]) != null) { a = 0; b = num(m[1]); rest = m[2]; }
      else if ((m = seg.match(/^(\S+)\s+to\s+(\S+)(?:\s+(.+))?$/i)) && num(m[1]) != null && num(m[2]) != null) { a = num(m[1]); b = num(m[2]); rest = m[3] || ''; }
      else if ((m = seg.match(/^(\S+)(?:\s+(.+))?$/)) && num(m[1]) != null) { a = b = num(m[1]); rest = m[2] || ''; }
      else {
        // No count of its own. A plural ("pilots", "enlisted crew") belongs
        // to the group counted before it; a single role is one person.
        if (!seg.includes('/') && (/[^s]s$/i.test(seg) || /\b(crew|enlisted|staff)$/i.test(seg))) {
          if (!parts) return null;
          continue;
        }
        a = b = 1; rest = seg;
      }
      parts++;
      lo += a; hi += b;
      if (/gunner/i.test(rest)) { glo += a; ghi += b; }
    }
    if (solo) lo = Math.min(lo, 1);
    // Only worth saying when the line has more than one count to add up.
    if (hi <= 1 || parts < 2) return null;
    return { lo, hi, glo, ghi };
  }
  function crewSizeText(text) {
    const c = crewSize(text);
    if (!c) return '';
    const span = (a, b) => a === b ? a.toLocaleString('en-US') : `${a.toLocaleString('en-US')} to ${b.toLocaleString('en-US')}`;
    return `${span(c.lo, c.hi)} crew${c.ghi ? ` &middot; ${span(c.glo, c.ghi)} gunner${c.ghi === 1 ? '' : 's'}` : ''}`;
  }

  // Which of sound.js's weapon sounds an attack with this weapon makes.
  // Read off the weapon's type, skill and name; `ship` for a vehicle mount.
  function weaponSfx(w, ship) {
    if (!w) return 'blaster';
    const name = String(w.name || '').toLowerCase(), type = String(w.type || ''), skill = String(w.skill || w.skillKey || '');
    const blast = /grenade|detonator|missile|rocket|torpedo|bomb|mine\b|charge|flak|mass driver|explos/;
    if (ship) {
      if (/\bion\b/.test(name)) return 'ion';
      if (blast.test(name)) return 'boom';
      if (/tractor|harpoon|cable|grappl|net\b|arm\b|wheel|drill/.test(name)) return 'launch';
      return 'cannon';
    }
    if (/lightsaber|lightwhip/i.test(type) || /^lightsaber/i.test(skill) || skill === 'LTSABER') return 'saber';
    if (/^brawl/i.test(skill) || skill === 'BRAWL') return 'punch';
    if (/^melee/i.test(skill) || skill === 'MELEE') return 'blade';
    if (type === 'Slugthrower') return 'slug';
    if (blast.test(name)) return 'boom';
    if (/\bion\b/.test(name)) return 'ion';
    if (type === 'Energy Weapon') return /^gunnery/i.test(skill) ? 'cannon' : /heavy/i.test(skill) ? 'rifle' : 'blaster';
    return 'launch';
  }

  // ── Job board (Profile, Play mode) ────────────────────────────────────
  // The work the character has taken on (state.jobs: {id, title, client,
  // pay, status, note, t, paidT}): contracts, bounties, smuggling runs. A job
  // is open, then done and waiting for its pay, then paid; or it failed.
  // Collecting the pay puts the credits in the character's pocket and a line
  // in the credit ledger (wizard.js jobAct).
  const JOB_STATUS = { open: 'Open', done: 'Done, unpaid', paid: 'Paid', failed: 'Failed' };
  function jobsBlock(state) {
    if (!document.body.classList.contains('play-mode')) return '';
    const jobs = (Array.isArray(state.jobs) ? state.jobs : []).filter(j => j && j.id);
    const cr = n => (Math.round(+n) || 0).toLocaleString('en-US');
    const day = t => t ? new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    const card = j => {
      const st = JOB_STATUS[j.status] ? j.status : 'open';
      const live = st === 'open' || st === 'done';
      const tg = cardToggle('job:' + j.id, { inner: true });
      const sum = [j.client && 'For ' + j.client, j.note].filter(Boolean).join(' · ');
      return `
        <div class="job-card st-${st}${tg.cls}" data-job-id="${esc(j.id)}"${tg.attrs}>
          <div class="job-head">
            <span class="job-title">${esc(j.title || 'Untitled job')}</span>
            <span class="job-pay">${j.pay ? CREDIT_ICON + cr(j.pay) : ''}</span>
            <span class="job-status">${JOB_STATUS[st]}</span>
            ${tg.chev}
          </div>
          <div class="card-summary job-sum">${sum ? esc(sum) : '<i>No details yet</i>'}</div>
          <div class="card-detail">
            <div class="job-form">
              <label class="job-f job-f-wide"><span>Job</span>
                <input class="contact-input" data-job-field="title" maxlength="60" placeholder="What the job is" autocomplete="off" value="${esc(j.title || '')}"></label>
              <label class="job-f"><span>Client</span>
                <input class="contact-input" data-job-field="client" list="job-clients" maxlength="40" placeholder="Who is paying" autocomplete="off" value="${esc(j.client || '')}"></label>
              <label class="job-f"><span>Payout (credits)</span>
                <input class="contact-input" type="number" data-job-field="pay" min="0" max="99999999" inputmode="numeric" placeholder="0" value="${j.pay || ''}"${live ? '' : ' disabled'}></label>
              <label class="job-f job-f-wide"><span>Notes</span>
                <textarea class="contact-input" data-job-field="note" rows="3" maxlength="400" placeholder="Target, terms, deadline, complications">${esc(j.note || '')}</textarea></label>
            </div>
            ${st === 'paid' ? `<div class="crit-note">Paid ${cr(j.pay)} credit${+j.pay === 1 ? '' : 's'}${j.paidT ? ' on ' + day(j.paidT) : ''}. The payment is in your ledger.</div>` : ''}
            <div class="job-acts">
              ${st === 'open' ? '<button type="button" class="btn btn-secondary btn-sm" data-job-act="done">Mark done</button>' : ''}
              ${live ? `<button type="button" class="btn btn-primary btn-sm" data-job-act="pay"${j.pay ? '' : ' disabled'}>${j.pay ? `Collect ${cr(j.pay)} credits` : 'Collect pay'}</button>` : ''}
              ${live ? '<button type="button" class="btn btn-secondary btn-sm" data-job-act="fail">Failed</button>' : ''}
              ${st === 'failed' || st === 'done' ? '<button type="button" class="btn btn-secondary btn-sm" data-job-act="reopen">Reopen</button>' : ''}
              <button type="button" class="btn btn-secondary btn-sm job-del" data-job-act="del">Remove</button>
            </div>
          </div>
        </div>`;
    };
    const live = jobs.filter(j => j.status !== 'paid' && j.status !== 'failed');
    const past = jobs.filter(j => j.status === 'paid' || j.status === 'failed');
    const offer = live.reduce((n, j) => n + (Math.round(+j.pay) || 0), 0);
    const earned = past.filter(j => j.status === 'paid').reduce((n, j) => n + (Math.round(+j.pay) || 0), 0);
    const clients = [...new Set((state.contacts || []).map(c => (c.name || '').trim()).filter(Boolean))];
    // Jobs the GM posted at the table: read here, run and paid by the GM.
    const T = tableNow();
    const posted = T && T.table.role === 'player' ? (T.shared.jobs || []).slice().sort((a, b) => (b.at || 0) - (a.at || 0)) : [];
    const gmCard = j => {
      const st = JOB_STATUS[j.status] ? j.status : 'open';
      const tg = cardToggle('tjob:' + j.id, { inner: true });
      const bounty = j.kind === 'bounty';
      const line = (label, text) => (text ? `<div class="job-gm-line"><span>${label}</span><p>${esc(String(text).slice(0, 600))}</p></div>` : '');
      return `
        <div class="job-card st-${st} job-gm${bounty ? ' job-bounty' : ''}${tg.cls}"${tg.attrs}>
          <div class="job-head">
            ${bounty ? bountyPuck('t:' + j.id, j) : ''}
            <span class="job-title">${esc(String(j.title || 'Untitled job').slice(0, 60))}</span>
            <span class="job-pay">${num0(j.pay) ? CREDIT_ICON + cr(j.pay) : ''}</span>
            <span class="job-status">${JOB_STATUS[st]}</span>
            ${tg.chev}
          </div>
          <div class="card-summary job-sum">${esc(String((bounty && j.tname && 'Target: ' + j.tname) || j.client || j.job || 'From your GM').slice(0, 160))}</div>
          <div class="card-detail">
            ${bounty ? line('Target', j.tname) + line('Wanted for', j.twhy) + line('Terms', BOUNTY_TERMS[j.tterms] || BOUNTY_TERMS.either) : ''}
            ${line('Client', j.client)}${line('Job', j.job)}${line('Where', j.site)}${line('Briefing', j.brief)}
            ${num0(j.pay) ? line('Pays', cr(j.pay) + ' credits for the crew') : ''}
            <div class="crit-note">${j.paidNote ? esc(String(j.paidNote).slice(0, 120)) + '. It is in your ledger.' : 'Your GM keeps this up to date and pays it out.'}</div>
          </div>
        </div>`;
    };
    return `
      <div class="sheet-panel job-panel" style="grid-column:1/-1">
        <div class="sheet-panel-title contacts-title-row"><span>Job Board</span><button class="contacts-add-btn" data-job-act="add">+ Add</button></div>
        <div class="job-tally">${live.length
          ? `<b>${live.length}</b> ${live.length === 1 ? 'job' : 'jobs'} ${posted.length ? 'of your own' : 'on the board'}${offer ? ` &middot; <b>${CREDIT_ICON}${cr(offer)}</b> on offer` : ''}`
          : posted.length ? `<b>${posted.filter(j => j.status !== 'paid' && j.status !== 'failed').length}</b> open from your GM` : 'Nothing on the board.'}${earned ? ` &middot; ${CREDIT_ICON}${cr(earned)} earned so far` : ''}</div>
        ${posted.length ? `<div class="job-past-h">From your GM<span class="tb-tag">Table</span></div><div class="job-list">${posted.map(gmCard).join('')}</div>
        <div class="job-past-h">Your own</div>` : ''}
        <div class="job-list">${live.map(card).join('') || '<div class="contacts-empty">No jobs yet. Add a contract, a bounty or a run you have taken on.</div>'}</div>
        ${past.length ? `<div class="job-past-h">Finished</div><div class="job-list past">${past.slice().reverse().map(card).join('')}</div>` : ''}
        <datalist id="job-clients">${clients.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      </div>`;
  }

  // ── Tables: the party, and a sheet shown to the GM ────────────────────
  // What the table sees of a player comes from another person's device, so
  // nothing in it is trusted: text is escaped, and a portrait is used only
  // if it is a plain picture.
  const safeFace = src => (typeof src === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src) ? src : '');
  const num0 = v => Math.max(0, Math.round(+v) || 0);

  // ── Bounties ──────────────────────────────────────────────────────────
  // A bounty is a job with a target. Its puck is a round button showing the
  // target's picture; pressing it calls the target up in a pop-up. What a
  // puck shows is kept here by key (the thing itself, or a function giving
  // it), since cards are redrawn far more often than a puck is pressed.
  const BOUNTY_TERMS = { alive: 'Bring in alive', either: 'Dead or alive', dead: 'Proof of death' };
  const _bounties = new Map();
  let _bountyOff = null;
  function bountyPuck(key, b) {
    _bounties.set(key, b);
    const now = (typeof b === 'function' ? b() : b) || {}, face = safeFace(now.tface);
    const who = String(now.tname || '').slice(0, 60);
    return `<button type="button" class="bounty-puck${face ? ' has-face' : ''}" data-bounty="${esc(key)}" aria-haspopup="dialog" aria-label="Show the target${who ? ': ' + esc(who) : ''}" title="Show the target">${face ? `<img src="${face}" alt="">` : '<i aria-hidden="true"></i>'}</button>`;
  }
  function closeBounty() { if (_bountyOff) _bountyOff(); }
  function showBounty(key, opener) {
    const got = _bounties.get(key), b = typeof got === 'function' ? got() : got;
    closeBounty();
    if (!b) return;
    const face = safeFace(b.tface), name = String(b.tname || '').trim().slice(0, 60) || 'Unnamed target';
    const row = (label, html) => (html ? `<div class="bounty-row"><dt>${label}</dt><dd>${html}</dd></div>` : '');
    const el = document.createElement('div');
    el.className = 'bounty-pop';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Bounty: ' + name);
    el.innerHTML = `
      <div class="bounty-holo">
        <div class="bounty-holo-img${face ? '' : ' none'}">${face ? `<img src="${face}" alt="${esc(name)}">` : '<span>No picture on file</span>'}</div>
        <div class="bounty-holo-plate">
          <div class="bounty-holo-tag"><span>Bounty</span><b>${esc(BOUNTY_TERMS[b.tterms] || BOUNTY_TERMS.either)}</b></div>
          <div class="bounty-holo-name">${esc(name)}</div>
          <dl class="bounty-holo-facts">
            ${row('Reward', num0(b.pay) ? CREDIT_ICON + num0(b.pay).toLocaleString('en-US') : '')}
            ${row('Wanted for', esc(String(b.twhy || '').slice(0, 200)))}
            ${row('Posted by', esc(String(b.client || '').slice(0, 160)))}
            ${row('Where', esc(String(b.site || '').slice(0, 200)))}
          </dl>
          <button type="button" class="btn btn-secondary btn-sm bounty-holo-close" data-bounty-close>Close</button>
        </div>
      </div>
      <div class="bounty-holo-beam" aria-hidden="true"></div>
      <div class="bounty-holo-base" aria-hidden="true"></div>`;
    const key2 = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeBounty(); }
      else if (e.key === 'Tab') { e.preventDefault(); el.querySelector('[data-bounty-close]').focus(); }
    };
    _bountyOff = () => {
      _bountyOff = null;
      document.removeEventListener('keydown', key2, true);
      el.remove();
      if (opener && opener.isConnected) opener.focus();
    };
    el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-bounty-close]')) closeBounty(); });
    document.addEventListener('keydown', key2, true);
    document.body.appendChild(el);
    el.querySelector('[data-bounty-close]').focus();
  }

  // One player's card: face, names, wounds and strain. opts.me marks your
  // own; opts.gm adds what only the GM is shown and makes the card a button
  // that opens the sheet; opts.card makes it a button that opens the party
  // card (what the players may read of each other).
  function memberCard(m, opts) {
    const o = opts || {};
    const face = safeFace(m.portrait);
    // In the campaign, with no character in it (yet, or any more).
    if (!m.charId) {
      const who = String(m.name || 'Player').slice(0, 60);
      return `
      <div class="tb-member none${o.me ? ' me' : ''}"${o.gm ? ` role="button" tabindex="0" data-table-sheet="${esc(m.uid)}" aria-label="${esc(who)}: no character yet"` : ''}>
        <span class="tb-face"><i aria-hidden="true">${esc(who.charAt(0).toUpperCase() || '?')}</i></span>
        <span class="tb-who"><b>${esc(who)}</b>${o.me ? '<em>you</em>' : ''}<small>No character in the campaign yet</small></span>
      </div>`;
    }
    const name = String(m.charName || 'Unnamed').slice(0, 60);
    const bar = (cls, label, cur, max) => {
      const c = num0(cur), mx = num0(max);
      // What is left before the threshold, as on the HUD: full when unhurt,
      // empty at (or past) the threshold.
      const pct = mx ? Math.max(0, Math.min(100, (mx - c) / mx * 100)) : 0;
      return `<span class="tb-v ${cls}${mx && c > mx ? ' over' : ''}"><i>${label}</i><b>${c}</b><small>/ ${mx}</small>
          <span class="tb-bar" aria-hidden="true"><span style="width:${pct.toFixed(0)}%"></span></span></span>`;
    };
    const sub = [m.name, m.species, m.career].map(x => String(x || '').trim()).filter(Boolean).join(' · ');
    const crits = num0(m.crits);
    return `
      <div class="tb-member${o.me ? ' me' : ''}"${o.gm ? ` role="button" tabindex="0" data-table-sheet="${esc(m.uid)}" aria-label="Open ${esc(name)}'s sheet"`
        : o.card ? ` role="button" tabindex="0" data-party-card="${esc(m.uid)}" aria-label="Open ${esc(name)}'s character card"` : ''}>
        <span class="tb-face">${face ? `<img src="${face}" alt="">` : `<i aria-hidden="true">${esc(name.charAt(0).toUpperCase() || '?')}</i>`}</span>
        <span class="tb-who"><b>${esc(name)}</b>${o.me ? '<em>you</em>' : ''}<small>${esc(sub.slice(0, 90))}</small></span>
        <span class="tb-vitals">${bar('w', 'Wounds', m.wound, m.woundMax)}${bar('s', 'Strain', m.strain, m.strainMax)}</span>
        ${o.gm ? `<span class="tb-extra">Soak ${num0(m.soak)} &middot; Defense ${num0(m.defM)}/${num0(m.defR)}${crits ? ` &middot; <b>${crits} Critical ${crits === 1 ? 'Injury' : 'Injuries'}</b>` : ''}</span>` : ''}
      </div>`;
  }
  // The HUD's party strip: the other players at your table.
  function partyStripHtml() {
    if (typeof Cloud === 'undefined' || !Cloud.table) return '';
    const v = Cloud.table.view();
    if (!v.table || v.table.role !== 'player') return '';
    const others = v.members.filter(m => m.uid !== v.me);
    return `
        <div class="sheet-panel-title party-title"><span>Party</span><span class="party-table">${esc(v.table.name)}</span></div>
        ${others.length ? `<div class="tb-strip">${others.map(m => memberCard(m, { card: true })).join('')}</div>`
          : '<div class="party-empty">Nobody else has joined this campaign yet.</div>'}`;
  }
  function partyBlock() {
    if (!document.body.classList.contains('play-mode')) return '';
    const inner = partyStripHtml();
    return inner ? `<div class="sheet-panel party-panel" style="grid-column:1/-1" data-party-strip>${inner}</div>` : '';
  }
  // The party card: another player's character as far as they share it
  // (Sync.card), to read and not to use. Gives the pieces; wizard.js cleans
  // them and lays them out: the header, the strip that is always in view,
  // and one page per tab (only the tabs that have something in them).
  let _cardOnly = false;
  function partyCard(state, derived) {
    const body = document.body, had = body.classList.contains('play-mode');
    _viewOnly = true; _cardOnly = true;
    body.classList.add('play-mode');
    try {
      const species = Engine.getSpecies(state.speciesKey), career = Engine.getCareer(state.careerKey), spec = Engine.getSpec(state.specKey);
      const chars = (derived && derived.characteristics) || state.characteristics || {};
      // The Motivation picked at creation, by name, for the header's line.
      const motive = ((SW.motivations || []).find(m => m.key === state.motivationType) || {}).name || '';
      const detail = ((SW.specificMotivations || []).find(m => m.key === state.motivationSpecific) || {}).name || '';
      if (motive) state = Object.assign({}, state, { motivation: detail ? `${motive} (${detail})` : motive });
      const wrap = html => `<div class="sheet-root sheet-view">${html}</div>`;
      const none = what => `<div class="party-empty pc-none">${what}</div>`;
      const force = forcePowersBlock(state, derived);
      const tabs = [
        ['gear', 'Weapons &amp; Loadout', wrap(weaponBlock(state, derived) + equipmentBlock(state, derived)), 'Nothing carried.'],
        ['skills', 'Skills', wrap(skillsBlock(derived, chars))],
        ['talents', 'Talents &amp; Abilities', wrap(talentsBlock(derived, species, state))],
      ];
      if (force) tabs.push(['force', 'Force Powers', wrap(force)]);
      return {
        head: wrap(headerBlock(state, species, career, spec)),
        top: wrap(charsBlock(chars, derived) + derivedBlock(derived, state) + ((state.crits || []).length ? critBlock(state) : '')),
        tabs: tabs.map(([id, label, html, empty]) => ({ id, label, html: empty && !/sheet-panel|wpn-card/.test(html) ? none(empty) : html })),
      };
    } finally {
      _viewOnly = false; _cardOnly = false;
      if (!had) body.classList.remove('play-mode');
    }
  }
  // A whole sheet, to read and not to use: every card open, in reading
  // order. Gives the markup; wizard.js cleans it and puts it on the page
  // (it shows another person's character to the GM).
  let _viewOnly = false;
  function viewHtml(state, derived) {
    const body = document.body, had = body.classList.contains('play-mode');
    _viewOnly = true;
    body.classList.add('play-mode');   // the play-only panels (injuries, Force powers) belong in the view
    try {
      const species = Engine.getSpecies(state.speciesKey), career = Engine.getCareer(state.careerKey), spec = Engine.getSpec(state.specKey);
      const chars = (derived && derived.characteristics) || state.characteristics || {};
      return `<div class="sheet-root sheet-view">${[
        headerBlock(state, species, career, spec),
        charsBlock(chars, derived),
        derivedBlock(derived, state),
        alertBlock(state, derived),
        critBlock(state),
        weaponBlock(state, derived),
        forcePowersBlock(state, derived),
        skillsBlock(derived, chars),
        talentsBlock(derived, species, state),
        omsBlock(state),
        companionsBlock(state),
        vehicleBlock(state, derived),
        equipmentBlock(state, derived),
        backgroundBlock(state),
      ].join('')}</div>`;
    } finally {
      _viewOnly = false;
      if (!had) body.classList.remove('play-mode');
    }
  }

  // ── Using an active talent ────────────────────────────────────────────
  // The Use box on an active talent's card: when it is used, what it costs,
  // its once-per limit and whether that is spent, the check it calls for
  // (a button that seeds the dice tray), and a button that pays the price.
  // TalentPlan (app/talentplan.js) reads all of it from the rules text;
  // wizard.js does the paying (data-tu="use") and keeps the marks.
  const _tuPick = new Map();   // talent name -> strain chosen, for "up to N strain"
  function tuPick(name, dir, max) {
    const v = Math.max(1, Math.min(max || 1, (_tuPick.get(name) || 1) + (dir | 0)));
    _tuPick.set(name, v);
    return v;
  }
  function tuPicked(name, max) { return Math.max(1, Math.min(max || 1, _tuPick.get(name) || 1)); }
  // The counters a once-per mark is made under (see TalentPlan.used).
  function tuNow(state) {
    const n = (state && state.tuNow) || {};
    const it = state && state.init;
    const fight = it && Array.isArray(it.slots) && it.slots.length;
    return { sess: n.sess | 0, enc: n.enc | 0, round: fight ? (it.round | 0) : 0 };
  }
  // The dice for one of the talent's checks: the skill's own pool, or the
  // skill rolled with another characteristic ("Lightsaber (Intellect)").
  function tuPool(skillName, charName, d, state) {
    const sp = typeof ForcePlan !== 'undefined' ? ForcePlan.skillPool(skillName, d, state) : null;
    if (!sp || !charName) return sp;
    const c = Math.max(0, ((d && d.characteristics) || {})[charName.toLowerCase()] || 0);
    const prof = Math.min(c, sp.ranks);
    return Object.assign({}, sp, { ability: Math.max(c, sp.ranks) - prof, prof });
  }
  const TU_DIFF = ['Simple', 'Easy', 'Average', 'Hard', 'Daunting', 'Formidable'];
  function talentUseBox(t, tu, d, state) {
    if (!tu || !tu.active) return '';
    const inTray = Engine.CHECK_TALENTS && Engine.CHECK_TALENTS.some(c => c.t === t.name);
    const name = t.name;
    const chips = [];
    if (tu.timing) chips.push(`<span class="tu-chip">${esc(tu.timing)}</span>`);
    if (tu.outOfTurn) chips.push('<span class="tu-chip">Out of turn</span>');
    const now = tuNow(state);
    const mark = ((state && state.tuMarks) || {})[name];
    const spent = TalentPlan.used(mark, tu.limit, now);
    if (tu.limit) chips.push(`<span class="tu-chip tu-lim${spent ? ' used' : ''}">${esc(TalentPlan.LIMIT_WORD[tu.limit])}${spent ? ': used' : ''}</span>`);
    if (tu.limit === 'round' && !now.round) chips.push('<span class="tu-chip tu-quiet" title="Start the Initiative tracker to have rounds counted">rounds not tracked</span>');
    if (inTray) {
      return `<div class="tu-box"><div class="tu-chips">${chips.join('')}</div>
        <div class="tu-note">Use this from the dice tray: it shows up as an option when you roll a check it works with.</div></div>`;
    }
    const strain = tu.strain || (tu.strainMax ? tuPicked(name, tu.strainMax) : 0);
    const cost = [];
    if (tu.strainMax) {
      cost.push(`<span class="tu-step"><button type="button" class="tu-stepb" data-tu="pick" data-tu-name="${esc(name)}" data-dir="-1" data-max="${tu.strainMax}" aria-label="Less strain"${strain <= 1 ? ' disabled' : ''}>&minus;</button>
        <b>${strain}</b> strain <button type="button" class="tu-stepb" data-tu="pick" data-tu-name="${esc(name)}" data-dir="1" data-max="${tu.strainMax}" aria-label="More strain"${strain >= tu.strainMax ? ' disabled' : ''}>+</button>
        <span class="tu-quiet">up to ${tu.strainMax}</span></span>`);
    } else if (strain) cost.push(`<b>${strain}</b> strain`);
    if (tu.destiny) cost.push(`<b>${tu.destiny}</b> light side Destiny Point${tu.destiny > 1 ? 's' : ''}`);
    const lines = [];
    if (cost.length) lines.push(`<div class="tu-row"><span class="tu-k">Cost</span><span class="tu-v">${cost.join(' &middot; ')}</span></div>`);
    if (tu.recover) lines.push(`<div class="tu-row"><span class="tu-k">You get</span><span class="tu-v"><b>${tu.recover}</b> strain back</span></div>`);
    // The check, with a button for each skill it allows.
    if (tu.check) {
      const c = tu.check;
      const how = c.opposed ? 'Opposed' : TU_DIFF[c.diff] || c.level;
      const force = c.force ? Math.max(0, (d.force_rating || 0) - (state.forceCommitted | 0)) : 0;
      const btns = c.skills.map(sk => {
        const sp = tuPool(sk, c.char, d, state);
        if (!sp) return '';
        return `<button type="button" class="btn btn-secondary btn-sm tu-roll" data-dice-ability="${sp.ability}" data-dice-prof="${sp.prof}" data-dice-boost="${sp.boost}" data-dice-adv="${sp.adv}"
            data-dice-difficulty="${c.diff}" data-dice-force="${force}" data-dice-context="skill" data-dice-skill="${esc(sp.name)}"
            data-dice-label="${esc(name)}: ${esc(sp.name)}${c.char ? ` (${esc(c.char)})` : ''}" title="Send the dice to the dice tray${c.opposed ? '. Add the target&#39;s dice before rolling.' : ''}">Roll ${esc(sp.name)}${c.char ? ` <span>${esc(c.char)}</span>` : ''}</button>`;
      }).join('');
      const per = c.perRank ? ' <span class="tu-quiet">(eased by your ranks)</span>' : '';
      lines.push(`<div class="tu-row"><span class="tu-k">Check</span><span class="tu-v">${esc(how)}${c.opposed ? '' : ' difficulty'}${per}${c.force ? ` &middot; adds ${force} Force ${force === 1 ? 'die' : 'dice'}` : ''}</span></div>
        <div class="tu-rolls">${btns}</div>`);
    }
    // The button: what pressing it does, in so many words.
    const does = [];
    if (strain) does.push(`suffer ${strain} strain`);
    if (tu.destiny) does.push(`flip ${tu.destiny === 1 ? 'a' : tu.destiny} Destiny Point${tu.destiny > 1 ? 's' : ''}`);
    if (tu.recover) does.push(`recover ${tu.recover} strain`);
    if (tu.limit) does.push(`mark it used this ${tu.limit}`);
    const undo = state && state.tuUndo && state.tuUndo.name === name ? state.tuUndo : null;
    const act = spent
      ? `<span class="tu-spent">Already used this ${esc(tu.limit)}.</span>`
      : `<button type="button" class="btn btn-primary btn-sm tu-use" data-tu="use" data-tu-name="${esc(name)}"${does.length ? '' : ' disabled'}>${does.length ? 'Use' : 'Nothing to pay'}</button>
         ${does.length ? `<span class="tu-does">${esc(does.join(', '))}</span>` : ''}`;
    return `<div class="tu-box">
        <div class="tu-chips">${chips.join('')}</div>
        ${lines.join('')}
        <div class="tu-acts">${act}${undo ? `<span class="tu-done">${esc(undo.msg)}</span><button type="button" class="btn btn-secondary btn-sm" data-tu="undo">Undo</button>` : ''}</div>
      </div>`;
  }

  function talentsBlock(d, species, state) {
    const game = state && state.game;
    const list = (d && d.talents) || [];
    const speciesCards = speciesAbilityCards(species, game);
    const gearCards = gearBonusCards(d, game);
    if (!list.length && !speciesCards && !gearCards) return '';

    let activeCount = 0, limited = false;
    const cards = list.map(t => {
      const isActive = !!t.activation && !t.activation.toLowerCase().includes('passive');
      if (isActive) activeCount++;
      const typeTag  = `<span class="talent-type ${isActive ? 'active' : 'passive'}">${esc(t.activation || (isActive ? 'Active' : 'Passive'))}</span>`;
      const rankTag  = t.ranked ? `<span class="talent-rank">Rank ${t.rank}</span>` : '';
      const srcTag   = t.fromGear && t.source === 'gear'
        ? '<span class="talent-source gear">From gear</span>'
        : (t.source === 'species' || t.source === 'both')
          ? '<span class="talent-source">Species</span>' : '';
      // The rules text with the character's own numbers written in.
      const TP = typeof TalentPlan !== 'undefined' ? TalentPlan : null;
      const desc     = t.description
        ? `<div class="talent-desc">${symHtml(TP ? TP.withNumbers(t, d, state) : esc(t.description))}</div>`
        : `<div class="talent-desc talent-desc-empty">No description on file.</div>`;
      const use = isActive && TP && document.body.classList.contains('play-mode') ? talentUseBox(t, TP.info(t, d, state), d, state) : '';
      if (use && /tu-lim/.test(use)) limited = true;
      // Dedication: each rank's characteristic and the tree it was bought in.
      let ded = '';
      if (t.name === 'Dedication') {
        const picks = (state && state.dedicationChoices) || {};
        const rows = ((d && d.dedication_ids) || []).map(did => {
          const ck = picks[did];
          const specKey = did.startsWith('species:') ? '' : did.slice(0, did.lastIndexOf(':'));
          const from = specKey ? ((Engine.getSpec(specKey) || {}).name || specKey) : 'Species';
          return `<div class="talent-ded-row">
              <span class="talent-ded-stat${ck ? '' : ' unset'}">${ck ? '+1 ' + esc(ck.charAt(0).toUpperCase() + ck.slice(1)) : 'Not chosen yet'}</span>
              <span class="talent-ded-from">${esc(from)}</span>
            </div>`;
        }).join('');
        if (rows) ded = `<div class="talent-ded"><div class="talent-ded-h"><span>Characteristic</span><span>Specialization</span></div>${rows}</div>`;
      }
      const id = 'talent:' + t.name;
      const tg = cardToggle(id);
      // Collapsed, every card is the same two lines: the name with its rank,
      // then how it is used and what it does (one line, trimmed if long).
      // Opening the card shows the chips in full, the rules text and, under
      // it, where it came from: the species or gear, then the book.
      return `
        <div class="talent-card${tg.cls}"${tg.attrs} data-kind="${isActive ? 'active' : 'passive'}"${isActive ? ` data-act="${/maneuver/i.test(t.activation) ? 'maneuver' : /incidental/i.test(t.activation) ? 'incidental' : 'action'}"` : ''}>
          <div class="talent-name"><span title="${esc(t.name)}">${esc(t.name)}</span>${rankTag}${CHEVRON}</div>
          <div class="talent-chips">${typeTag}${effectBadge(t.effect)}${boostBadge(t.boost)}${setbackBadge(t.setback)}${careerSkillBadge(t.careerSkills)}${choiceBadge(t.choices)}</div>
          ${desc}
          ${use}
          ${ded}
          <div class="talent-foot">${srcTag}${bookChip(id, t.sources, game)}</div>
        </div>`;
    }).join('');

    // Species abilities and gear bonuses are always on, so they sit with the
    // passive talents.
    const countCards = html => (html.match(/class="talent-card[ "]/g) || []).length;
    const passiveCount = (list.length - activeCount) + countCards(speciesCards) + countCards(gearCards);
    const tab = talentTab();
    const tabBtn = (key, label, n) => `<button type="button" class="equip-tab talent-tab${tab === key ? ' active' : ''}"
        data-talent-tab="${key}" role="tab" aria-selected="${tab === key}">${label}<span class="equip-tab-count">${n}</span></button>`;

    return `
      <div class="sheet-panel talent-panel" style="grid-column:1/-1" data-tab="${tab}">
        <div class="sheet-panel-title">Talents &amp; Abilities ${rl('talents')} ${list.length ? `<span style="font-size:0.7em;font-weight:400;color:var(--muted)">(${list.length} talent${list.length === 1 ? '' : 's'})</span>` : ''}</div>
        <div class="equip-tabs talent-tabs" role="tablist">${tabBtn('active', 'Active', activeCount)}${tabBtn('passive', 'Passive', passiveCount)}</div>
        ${limited ? `<div class="tu-resets"><span>Once-per limits:</span>
          <button type="button" class="btn btn-secondary btn-sm" data-tu="enc" title="Clears once-per-round and once-per-encounter marks (End the fight on the Initiative panel does this too)">New encounter</button>
          <button type="button" class="btn btn-secondary btn-sm" data-tu="sess" title="Clears every once-per mark">New session</button></div>` : ''}
        <div class="talent-cards">${speciesCards}${cards}${gearCards}</div>
        <div class="talent-tab-empty">No ${tab} talents yet.</div>
      </div>`;
  }

  // Play mode only, gated on document.body.classList: Sheet has no other
  // channel to learn the wizard's Play/Creation setting (see render() in
  // wizard.js, which sets this class before calling Sheet.render()).
  // The Notes panel opens and closes like the cards: closed, its title and a
  // one-line preview of the notes; open (the chevron, or a tap on the title),
  // the full box. The preview follows the notes as they are typed.
  function notesBlock(state) {
    if (!document.body.classList.contains('play-mode')) return '';
    const tg = cardToggle('notes', { inner: true });
    return `
      <div class="sheet-panel notes-panel${tg.cls}" style="grid-column:1/-1"${tg.attrs}>
        <div class="sheet-panel-title notes-title"><span>Notes</span>${tg.chev}</div>
        <div class="notes-preview card-summary">${notesPreview(state.notes)}</div>
        <div class="card-detail">
          <textarea class="blurb-textarea sheet-notes" data-notes rows="6"
            placeholder="Session notes, plot threads, anything worth remembering.">${esc(state.notes || '')}</textarea>
        </div>
      </div>`;
  }
  function notesPreview(text, empty) {
    const line = String(text || '').trim().split(/\n/)[0];
    return line ? esc(line) : `<i>${esc(empty || 'No notes yet')}</i>`;
  }

  function contactsBlock(state) {
    if (!document.body.classList.contains('play-mode')) return '';
    const contacts = state.contacts || [];
    // Each contact is a card: closed, the name box, a one-line preview of the
    // note and the remove button; open (chevron, or a tap on its empty space),
    // a full note box with room to write. The preview follows the note as
    // it is typed.
    const rows = contacts.map(c => {
      const tg = cardToggle('contact:' + c.id, { inner: true });
      return `
      <div class="contact-row contact-card${tg.cls}" data-contact-id="${esc(c.id)}"${tg.attrs}>
        <div class="contact-head">
          <input class="contact-input contact-name" data-contact-field="name" value="${esc(c.name)}" placeholder="Name">
          <span class="contact-preview card-summary">${esc(c.note || '') || '<i>No notes yet</i>'}</span>
          ${tg.chev}
          <button class="contact-remove" data-act="remove-contact" title="Remove contact">&times;</button>
        </div>
        <div class="card-detail">
          <textarea class="contact-input contact-note" data-contact-field="note" rows="3"
            placeholder="Role, where you met, owes you a favor...">${esc(c.note || '')}</textarea>
        </div>
      </div>`;
    }).join('');
    return `
      <div class="sheet-panel" style="grid-column:1/-1">
        <div class="sheet-panel-title contacts-title-row"><span>Contacts</span><button class="contacts-add-btn" data-act="add-contact">+ Add</button></div>
        <div class="contacts-list">${rows || '<div class="contacts-empty">No contacts yet.</div>'}</div>
      </div>`;
  }

  // ── Companion stat blocks ─────────────────────────────────────────────
  // A droid's or beast's numbers: from the book (SW.companionStats, by the
  // gear key), or the owner's own version once they change it (rec.stats).
  // Damage taken lives on the record: wCur, sCur, crits [{id, roll}], critMod.
  const COMP_CHARS = [['br', 'Brawn'], ['ag', 'Agility'], ['int', 'Intellect'], ['cun', 'Cunning'], ['will', 'Willpower'], ['pr', 'Presence']];
  const CHAR_KEY = { Brawn: 'br', Agility: 'ag', Intellect: 'int', Cunning: 'cun', Willpower: 'will', Presence: 'pr' };
  const compEditing = new Set();   // record ids whose stat editor is open
  function companionStats(rec) {
    if (rec && rec.stats && typeof rec.stats === 'object') return rec.stats;
    const book = rec && (SW.companionStats || {})[rec.itemKey];
    if (book) return book;
    // A droid built at the bench carries its own numbers on the item.
    const it = rec && Engine.getGear(rec.itemKey);
    return (it && it.companion) || null;
  }
  // Tidy a stat block from an edit or from the table before it is kept.
  function cleanCompStats(x) {
    if (!x || typeof x !== 'object') return null;
    const n = (v, lo, hi) => { const k = Math.round(+v); return Number.isFinite(k) ? Math.max(lo, Math.min(hi, k)) : lo; };
    const str = (v, max) => String(v == null ? '' : v).slice(0, max);
    const ch = {};
    COMP_CHARS.forEach(([k]) => { ch[k] = n((x.ch || {})[k], 0, 7); });
    const pairs = (list, max, rankNull) => (Array.isArray(list) ? list : []).slice(0, max)
      .filter(p => Array.isArray(p) && String(p[0] || '').trim())
      .map(p => [str(p[0], 60).trim(), p[1] == null && rankNull ? null : n(p[1], 0, 10)]);
    return {
      tier: ['minion', 'rival', 'nemesis'].includes(x.tier) ? x.tier : 'rival',
      ch,
      soak: n(x.soak, 0, 30), wounds: n(x.wounds, 1, 99),
      strain: x.strain == null || x.strain === '' || +x.strain <= 0 ? null : n(x.strain, 1, 99),
      defM: n(x.defM, 0, 6), defR: n(x.defR, 0, 6),
      silhouette: x.silhouette == null || x.silhouette === '' ? null : n(x.silhouette, 0, 10),
      skills: pairs(x.skills, 40, true),
      talents: pairs(x.talents, 30, false),
      abilities: (Array.isArray(x.abilities) ? x.abilities : []).slice(0, 20).filter(a => a && a.name)
        .map(a => ({ name: str(a.name, 60), text: str(a.text, 300) })),
      weapons: (Array.isArray(x.weapons) ? x.weapons : []).slice(0, 12).filter(w => w && w.name)
        .map(w => ({ name: str(w.name, 60), skill: str(w.skill, 30), dmg: w.dmg == null || w.dmg === '' ? null : str(w.dmg, 8),
          crit: w.crit == null || w.crit === '' ? null : str(w.crit, 4), range: str(w.range, 12), qualities: str(w.qualities, 160) })),
      gear: (Array.isArray(x.gear) ? x.gear : []).slice(0, 20).map(g => str(g, 160)).filter(Boolean),
    };
  }
  // "Astrogation 3, Computers 3" and back, for the editor.
  const pairsText = list => (list || []).map(([nm, r]) => r == null ? nm : `${nm} ${r}`).join(', ');
  function parsePairs(text, rankNull) {
    return String(text || '').split(/[,\n;]+/).map(t => t.trim()).filter(Boolean).map(t => {
      const m = t.match(/^(.*?)\s+(\d+)$/);
      return m ? [m[1].trim(), +m[2]] : [t, rankNull ? null : 1];
    });
  }
  // "Ranged (Light)" and "Ranged - Light" are the same skill.
  const squash = t => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  function findSkill(name) {
    // The books write "Knowledge (Xenology)"; the skill list says "Xenology".
    const nm = String(name || '').replace(/^Knowledge\s*\((.*)\)$/i, '$1');
    return (SW.skills || []).find(s => s.name.toLowerCase() === nm.toLowerCase())
      || (SW.skills || []).find(s => squash(s.name) === squash(nm)) || null;
  }
  // The dice for one of the companion's skills: its characteristic and ranks.
  function compPool(st, skillName) {
    const sk = findSkill(skillName);
    const chv = sk ? ((st.ch || {})[CHAR_KEY[sk.characteristic]] || 0) : 0;
    const own = (st.skills || []).find(([nm]) => { const k = findSkill(nm); return k && sk ? k.key === sk.key : String(nm).toLowerCase() === String(skillName).toLowerCase(); });
    const rank = own && own[1] != null ? own[1] : 0;
    const prof = Math.min(chv, rank), abil = Math.max(chv, rank) - prof;
    return { sk, chv, rank, prof, abil };
  }

  // What a companion carries beyond (or instead of) the book. rec.kit is a
  // list of {id, src: 'own', cat, key} (something of the owner's, handed
  // over) and {id, src: 'custom', cat: 'weapon' | 'gear', name, ...} (typed
  // in); rec.stockOff is {w: [names], g: [texts]}, book equipment set aside.
  // A shared companion arrives with this already worked out (rec.kitView),
  // since only its owner's device knows the owner's gear.
  function companionKit(rec) {
    if (rec && rec.kitView) return rec.kitView;
    const off = (rec && rec.stockOff) || {};
    const out = { weapons: [], gear: [], soak: 0, def: 0, off: { w: (off.w || []).slice(0, 20), g: (off.g || []).slice(0, 20) } };
    for (const e of (rec && Array.isArray(rec.kit) ? rec.kit : [])) {
      if (!e || !e.id) continue;
      if (e.src === 'own') {
        const item = Engine.getItem(e.cat, e.key);
        if (!item) continue;
        if (e.cat === 'weapon') {
          out.weapons.push({ id: e.id, src: 'own', name: item.name, skill: item.skill || '', dmg: item.damage, add: item.damageType === 'add',
            crit: item.crit, range: item.range || '', qualities: (item.qualities || []).map(q => (q.name || q.key) + (q.count ? ' ' + q.count : '')).join(', ') });
        } else if (e.cat === 'armor') {
          const sk = +item.soak || 0, df = +item.defense || 0;
          out.soak += sk; out.def += df;
          out.gear.push({ id: e.id, src: 'own', text: `${item.name} (armor: soak +${sk}${df ? ', defense +' + df : ''})` });
        } else out.gear.push({ id: e.id, src: 'own', text: item.name });
      } else if (e.cat === 'weapon') {
        out.weapons.push({ id: e.id, src: 'custom', name: String(e.name || 'Weapon').slice(0, 60), skill: String(e.skill || '').slice(0, 30),
          dmg: e.dmg == null || e.dmg === '' ? null : e.dmg, add: false, crit: e.crit == null || e.crit === '' ? null : e.crit,
          range: String(e.range || '').slice(0, 12), qualities: String(e.qualities || '').slice(0, 160) });
      } else out.gear.push({ id: e.id, src: 'custom', text: String(e.name || '').slice(0, 160) });
    }
    return out;
  }
  // The owner's talents that bear on a companion. Speaks Binary is a plain
  // number, so its boost dice are added to a droid's rolls; the rest depend
  // on the moment and are listed as reminders.
  const DROID_TALENTS = ['Speaks Binary', 'Improved Speaks Binary', 'Speaks Binary (Improved)', 'Supreme Speaks Binary', 'Speaks Binary (Supreme)',
    'Combat Programming', 'Reroute Processors', 'Machine Mender', 'Repair Patch Specialization', 'Deft Maker', 'Hidden Storage', 'Droid Commander', 'Energy Transfer'];
  const BEAST_TALENTS = ['Animal Bond', 'Improved Animal Bond', 'Animal Bond (Improved)', 'Animal Empathy', 'Mental Bond', 'Menace', 'Harass', 'Share Pain',
    'Beast Wrangler', 'Expert Handler', 'Spur', 'Improved Spur', 'Spur (Improved)', 'Supreme Spur', 'Spur (Supreme)', 'Soothing Tone', "Let's Ride"];
  const KIT_SKILLS = ['Brawl', 'Melee', 'Ranged - Light', 'Ranged - Heavy', 'Gunnery', 'Lightsaber'];
  const KIT_RANGES = ['Engaged', 'Short', 'Medium', 'Long', 'Extreme'];
  const compKitOpen = new Set();   // record ids whose "Change equipment" fold is open

  // The card. opts: { ref: the attribute naming this companion for the
  // buttons, edit: 'own' (the owner edits it) | 'ask' (asks the owner) |
  // '' (no editing), ownerName, label (what the dice tray calls it),
  // talents: the viewer's talent ranks by name, give: [{cat, key, label}],
  // what the owner could hand over }.
  function companionStatsHtml(rec, it, opts) {
    opts = opts || {};
    const ref = opts.ref || '';
    const st = companionStats(rec);
    const droid = it && it.type === 'Droids';
    const who = String(opts.label || rec.nickname || (it && it.name) || 'Companion');
    const editKey = opts.editKey || rec.id || '';
    if (editKey && compEditing.has(editKey) && opts.edit) return companionEditorHtml(rec, it, st, opts);
    if (!st) {
      return `<div class="cstat cstat-none"><span>No stat block on file for this model.</span>
        ${opts.edit === 'own' ? `<button type="button" class="btn btn-secondary btn-sm" data-comp-edit="open" ${ref}>Add its stats</button>` : ''}</div>`;
    }
    const TIER = { minion: 'Minion', rival: 'Rival', nemesis: 'Nemesis' };
    const chars = COMP_CHARS.map(([k, label]) => `
          <div class="cstat-char"><b>${(st.ch || {})[k] || 0}</b><span>${label}</span></div>`).join('');
    const W = Math.max(1, +st.wounds || 1), S = st.strain ? Math.max(1, +st.strain) : 0;
    const w = Math.max(0, Math.min(W + 1, +rec.wCur || 0)), sCur = Math.max(0, Math.min(S + 1, +rec.sCur || 0));
    const tracker = (key, label, cur, max, color) => `
            <div class="ship-dmg-row">
              <span class="ship-dmg-lbl">${label}</span>
              <button class="track-btn" data-comp-dmg="${key}" data-d="-1" ${ref} aria-label="heal ${label.toLowerCase()}">&minus;</button>
              <span class="ship-dmg-val${cur > max ? ' over' : ''}">${cur}<span class="track-max"> / ${max}</span></span>
              <button class="track-btn" data-comp-dmg="${key}" data-d="1" ${ref} aria-label="take ${label.toLowerCase()}">+</button>
              <div class="track-bar track-segs${max > 24 ? ' dense' : ''}" style="--n:${max};--seg:${color}" role="img" aria-label="${cur} of ${max} ${label.toLowerCase()} taken"><div class="track-fill" style="width:${Math.max(0, max - cur) / max * 100}%"></div></div>
            </div>`;
    const down = w > W || (S && sCur > S);
    const trackers = `
          <div class="ship-dmg cstat-track">
            ${tracker('w', 'Wounds', w, W, '#d6493a')}
            ${S ? tracker('s', 'Strain', sCur, S, '#4fa3e0') : ''}
            ${down ? `<div class="ship-alert breach" role="alert"><b>${droid ? 'Disabled' : 'Incapacitated'}</b>${rl('damage')} Past its threshold: it is out of the fight until it is ${droid ? 'repaired' : 'healed'}.</div>` : ''}
            ${!S ? `<div class="crit-note">${TIER[st.tier] || 'Rival'}s have no strain threshold: strain they suffer is taken as wounds.</div>` : ''}
          </div>`;
    // What it carries, and what its owner's talents add.
    const kit = companionKit(rec);
    const own = opts.edit === 'own';
    const tal = opts.talents || {};
    const sb = droid ? Math.max(0, +tal['Speaks Binary'] || 0) : 0;
    const sbNote = sb ? `Speaks Binary: ${sb} boost ${sb === 1 ? 'die' : 'dice'} on a task you direct it to do` : '';
    // Skills, each a button that sends its dice to the tray.
    const minion = st.tier === 'minion';
    const skillBtn = ([nm, rank]) => {
      const p = compPool(st, nm);
      const label = `${esc(nm)}${rank == null ? '' : ' ' + rank}`;
      if (!p.sk) return `<span class="cstat-skill plain">${label}</span>`;
      return `<button type="button" class="cstat-skill" data-dice-ability="${p.abil}" data-dice-prof="${p.prof}" data-dice-boost="${sb}" data-dice-adv="0" data-dice-note="${esc(sbNote)}"
          data-dice-label="${esc(who)}: ${esc(p.sk.name)}" data-dice-context="skill" data-dice-skill="${esc(p.sk.name)}"
          title="Send ${p.abil} ability + ${p.prof} proficiency${sb ? ' + ' + sb + ' boost' : ''} to the dice tray"><span>${label}</span>${dicePool(p.chv, p.rank, 0, sb, 0)}</button>`;
    };
    const skills = (st.skills || []).length ? `
          <div class="cstat-sec"><div class="cstat-lbl">Skills${minion ? ' <i>(group)</i>' : ''}</div>
            <div class="cstat-skills">${st.skills.map(skillBtn).join('')}</div>
            ${minion ? '<div class="crit-note">A minion\'s group skills gain a rank for each other minion in its group; alone, it rolls its characteristic.</div>' : ''}</div>` : '';
    const talents = (st.talents || []).length ? `
          <div class="cstat-sec"><div class="cstat-lbl">Talents</div>
            <div class="cstat-chips">${st.talents.map(([nm, r]) => `<span class="qual-chip" data-tip-type="talent" data-tip-name="${esc(nm)}">${esc(nm)}${r > 1 ? ' ' + r : ''}</span>`).join('')}</div></div>` : '';
    const abilities = (st.abilities || []).length ? `
          <div class="cstat-sec"><div class="cstat-lbl">Abilities</div>
            ${st.abilities.map(a => `<div class="cstat-ab"><b>${esc(a.name)}</b>${a.text ? ' ' + esc(a.text) : ''}</div>`).join('')}</div>` : '';
    const xBtn = (act, attrs, label) => own ? `<button type="button" class="cstat-x" data-comp-kit="${act}" ${attrs} ${ref}>${label}</button>` : '';
    const wRows = (st.weapons || []).filter(wp => !kit.off.w.includes(wp.name)).map(wp => Object.assign({ src: 'book' }, wp)).concat(kit.weapons);
    const weapons = wRows.length ? `
          <div class="cstat-sec"><div class="cstat-lbl">Weapons</div>
            ${wRows.map(wp => {
              const p = compPool(st, wp.skill);
              const sfx = weaponSfx({ name: wp.name, skill: wp.skill });
              const dmg = wp.dmg == null ? '-' : wp.add ? ((st.ch || {}).br || 0) + (+wp.dmg || 0) : wp.dmg;
              // Its damage for the tray, with the qualities read off the book's line.
              const qs = String(wp.qualities || ''), qn = re => { const m = qs.match(re); return m ? (+m[1] || 1) : 0; };
              const hit = Number.isFinite(+dmg) && dmg !== '-' ? esc(JSON.stringify({ base: +dmg, parts: [['Weapon', +dmg]],
                pierce: qn(/Pierce\s*(\d*)/i), breach: qn(/Breach\s*(\d*)/i), autofire: /Auto-?fire/i.test(qs), linked: qn(/Linked\s*(\d*)/i),
                stun: /Stun Damage/i.test(qs), stunSet: /Stun Setting/i.test(qs), blast: qn(/Blast\s*(\d*)/i),
                crit: Math.max(0, parseInt(wp.crit, 10) || 0), quals: qualsFromText(qs), critPlus: [] })) : '';
              const x = wp.src === 'book' ? xBtn('off', `data-kind="w" data-name="${esc(wp.name)}"`, 'Set aside')
                : wp.src === 'own' ? xBtn('take', `data-id="${esc(wp.id)}"`, 'Take back') : xBtn('del', `data-id="${esc(wp.id)}"`, 'Remove');
              return `<div class="cstat-wpn">
                <span class="cstat-wpn-name">${esc(wp.name)}${wp.src === 'own' ? ' <em class="cstat-yours">yours</em>' : wp.src === 'custom' ? ' <em class="cstat-yours">added</em>' : ''}</span>
                ${p.sk ? `<button class="wpn-attack" data-dice-ability="${p.abil}" data-dice-prof="${p.prof}" data-dice-boost="${sb}" data-dice-adv="0" data-dice-note="${esc(sbNote)}" data-dice-label="${esc(who)}: ${esc(wp.name)}" data-dice-context="combat" data-dice-sfx="${sfx}"${hit ? ` data-dice-hit="${hit}"` : ''} title="Send ${p.abil} ability + ${p.prof} proficiency (${esc(p.sk.name)}) to the dice tray">attack</button>` : '<span></span>'}
                <span class="cstat-wpn-stats">${esc(wp.skill || '-')} &middot; Dmg ${esc(String(dmg))} &middot; Crit ${esc(String(wp.crit == null ? '-' : wp.crit))} &middot; ${esc(wp.range || '-')}${wp.qualities ? ' &middot; ' + esc(wp.qualities) : ''}</span>
                ${x}
              </div>`;
            }).join('')}</div>` : '';
    const gRows = (st.gear || []).filter(g => !kit.off.g.includes(g)).map(g => ({ src: 'book', text: String(g) })).concat(kit.gear);
    const gear = gRows.length ? `
          <div class="cstat-sec"><div class="cstat-lbl">Gear</div>
            ${own ? gRows.map(g => `<div class="cstat-gear-row"><span>${esc(g.text)}${g.src === 'own' ? ' <em class="cstat-yours">yours</em>' : g.src === 'custom' ? ' <em class="cstat-yours">added</em>' : ''}</span>${
              g.src === 'book' ? xBtn('off', `data-kind="g" data-name="${esc(g.text)}"`, 'Set aside') : g.src === 'own' ? xBtn('take', `data-id="${esc(g.id)}"`, 'Take back') : xBtn('del', `data-id="${esc(g.id)}"`, 'Remove')}</div>`).join('')
              : `<div class="cstat-gear">${gRows.map(g => esc(g.text)).join(' &middot; ')}</div>`}</div>` : '';
    // The owner's bench: hand over gear, add a custom line, restore the book's.
    const give = opts.give || [];
    const kitKey = rec.id || '';
    const offList = kit.off.w.map(n => ['w', n]).concat(kit.off.g.map(n => ['g', n]));
    const kitFold = own ? `
          <details class="cstat-kit" data-no-toggle data-kit-key="${esc(kitKey)}"${compKitOpen.has(kitKey) ? ' open' : ''}>
            <summary>Change equipment</summary>
            <div class="cstat-kit-body" data-kit-form>
              ${opts.noGive ? '' : `<div class="cstat-lbl">From your gear</div>
              ${give.length ? `<div class="cstat-kit-row">
                <select class="contact-input" data-kit-in="give" aria-label="Something you own">
                  ${['weapon', 'armor', 'gear'].map(cat => { const l = give.filter(g => g.cat === cat); return l.length ? `<optgroup label="${cat === 'weapon' ? 'Weapons' : cat === 'armor' ? 'Armor' : 'Gear'}">${l.map(g => `<option value="${esc(g.cat + ':' + g.key)}">${esc(g.label)}</option>`).join('')}</optgroup>` : ''; }).join('')}
                </select>
                <button type="button" class="btn btn-secondary btn-sm" data-comp-kit="give" ${ref}>Give</button></div>
              <div class="crit-note">It leaves your pack and comes back when you take it back or part with the companion. Armor adds its soak and defense.</div>`
                : '<div class="crit-note">You own nothing to hand over yet.</div>'}`}
              <div class="cstat-lbl">A custom weapon</div>
              <div class="cstat-kit-grid">
                <input class="contact-input wide" data-kit-in="wname" maxlength="60" placeholder="Name" aria-label="Weapon name">
                <select class="contact-input" data-kit-in="wskill" aria-label="Skill">${KIT_SKILLS.map(k => `<option>${k}</option>`).join('')}</select>
                <select class="contact-input" data-kit-in="wrange" aria-label="Range">${KIT_RANGES.map(k => `<option${k === 'Medium' ? ' selected' : ''}>${k}</option>`).join('')}</select>
                <input class="contact-input" type="number" data-kit-in="wdmg" min="0" max="99" inputmode="numeric" placeholder="Damage" aria-label="Damage">
                <input class="contact-input" type="number" data-kit-in="wcrit" min="1" max="6" inputmode="numeric" placeholder="Crit" aria-label="Critical rating">
                <input class="contact-input wide" data-kit-in="wqual" maxlength="160" placeholder="Qualities, e.g. Pierce 2, Stun setting" aria-label="Qualities">
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-comp-kit="addw" ${ref}>Add weapon</button>
              <div class="cstat-lbl">A custom item</div>
              <div class="cstat-kit-row"><input class="contact-input" data-kit-in="gname" maxlength="160" placeholder="e.g. Built-in comlink" aria-label="Item">
                <button type="button" class="btn btn-secondary btn-sm" data-comp-kit="addg" ${ref}>Add item</button></div>
              ${offList.length ? `<div class="cstat-lbl">Set aside</div>
              ${offList.map(([k, n]) => `<div class="cstat-gear-row"><span>${esc(n)}</span><button type="button" class="cstat-x" data-comp-kit="on" data-kind="${k}" data-name="${esc(n)}" ${ref}>Restore</button></div>`).join('')}` : ''}
            </div>
          </details>` : '';
    // The viewer's talents that touch this kind of companion.
    const mineList = (droid ? DROID_TALENTS : BEAST_TALENTS).filter(n => (+tal[n] || 0) > 0);
    const mine = mineList.length ? `
          <div class="cstat-sec"><div class="cstat-lbl">Your talents with ${droid ? 'droids' : 'beasts'}</div>
            <div class="cstat-chips">${mineList.map(n => `<span class="qual-chip" data-tip-type="talent" data-tip-name="${esc(n)}">${esc(n)}${tal[n] > 1 ? ' ' + tal[n] : ''}</span>`).join('')}</div>
            ${sb ? `<div class="crit-note">Speaks Binary adds ${sb} boost ${sb === 1 ? 'die' : 'dice'} to its rolls above, for tasks you direct it to do.</div>` : ''}</div>` : '';
    // Critical Injuries, as on the character: d100, +10 for each one held.
    const crits = (Array.isArray(rec.crits) ? rec.crits : []).filter(c => c && c.id && c.roll > 0);
    const injRow = c => (SW.criticalInjuries || []).find(r => c.roll >= r.min && c.roll <= r.max) || { name: 'Unknown result', effect: '', sev: 1 };
    const SEV = ['None', 'Easy', 'Average', 'Hard', 'Daunting'];
    const mod = Math.max(0, Math.min(100, Number(rec.critMod) || 0));
    const fixSkill = droid ? 'Mechanics' : 'Medicine';
    const critList = crits.slice().reverse().map(c => {
      const r = injRow(c);
      return `
            <div class="crit-item sev-${r.sev}">
              <div class="crit-head">
                <span class="crit-roll" title="Roll result">${c.roll}</span>
                <span class="crit-name">${esc(r.name)}</span>
                ${r.sev ? `<span class="crit-sev" title="${SEV[r.sev]} ${fixSkill} check">${'<i class="crit-die"></i>'.repeat(r.sev)}<span class="crit-sev-name">${SEV[r.sev]}</span></span>` : ''}
              </div>
              <div class="crit-effect">${esc(r.effect)}</div>
              <div class="crit-foot"><span class="crit-heal-note">${r.sev ? `${droid ? 'Repairs' : 'Heals'} with ${r.sev <= 2 ? 'an' : 'a'} ${SEV[r.sev]} ${fixSkill} check` : 'Nothing left to treat'}</span>
                <button type="button" class="btn btn-secondary btn-sm" data-comp-crit="fix" data-id="${esc(c.id)}" ${ref}>${r.sev ? (droid ? 'Repaired' : 'Healed') : 'Remove'}</button></div>
            </div>`;
    }).join('');
    const injuries = `
          <div class="cstat-sec ship-report">
            <div class="cstat-lbl">Critical Injuries ${rl('crit')}</div>
            ${critList ? `<div class="crit-list">${critList}</div>` : '<div class="ship-report-ok">No Critical Injuries.</div>'}
            <div class="crit-ctl">
              <button type="button" class="btn btn-primary btn-sm" data-comp-crit="roll" ${ref}>Roll Critical Injury <span class="crit-plus">d100 +${crits.length * 10 + mod}</span></button>
              <span class="crit-mod"><span class="crit-mod-lbl">Extra</span>
                <button type="button" class="track-btn" data-comp-crit="mod" data-d="-10" ${ref} aria-label="less extra">&minus;</button>
                <span class="crit-mod-val">+${mod}</span>
                <button type="button" class="track-btn" data-comp-crit="mod" data-d="10" ${ref} aria-label="more extra">+</button></span>
              <span class="crit-manual"><input type="number" class="contact-input crit-input" min="1" max="300" inputmode="numeric" placeholder="Result" aria-label="Enter a rolled result" data-comp-crit-in>
                <button type="button" class="btn btn-secondary btn-sm" data-comp-crit="add" ${ref}>Add</button></span>
            </div>
          </div>`;
    const custom = !!(rec.stats && (SW.companionStats || {})[rec.itemKey]);
    const editBtn = opts.edit === 'own'
      ? `<button type="button" class="btn btn-secondary btn-sm" data-comp-edit="open" ${ref}>${droid ? 'Upgrade' : 'Train'} or edit stats</button>`
      : opts.edit === 'ask' ? `<button type="button" class="btn btn-secondary btn-sm" data-comp-edit="open" ${ref}>Suggest a stat change</button>` : '';
    return `
        <div class="cstat">
          <div class="cstat-head">
            <span class="cstat-tier ${esc(st.tier || 'rival')}">${TIER[st.tier] || 'Rival'}</span>${rl('adversaries')}
            ${st.silhouette != null ? `<span class="cstat-sil">Silhouette ${st.silhouette}</span>` : ''}
            ${custom ? '<span class="cstat-custom" title="Changed from the book">Modified</span>' : ''}
          </div>
          ${st.programmed === false ? '<div class="crit-note cstat-shell">A lifeless shell until it is programmed: give it a directive set in the Crafting tab.</div>' : ''}
          ${st.directive ? `<div class="crit-note">Built by you: ${esc(st.chassis || 'custom chassis')}, ${esc(st.directive)}.</div>` : ''}
          <div class="cstat-chars">${chars}</div>
          <div class="cstat-derived">
            <div${kit.soak ? ' class="up" title="Includes ' + kit.soak + ' from armor"' : ''}><b>${(st.soak || 0) + kit.soak}</b><span>Soak</span></div>
            <div><b>${W}</b><span>Wounds</span></div>
            ${S ? `<div><b>${S}</b><span>Strain</span></div>` : ''}
            <div${kit.def ? ' class="up" title="Includes ' + kit.def + ' from armor"' : ''}><b>${(st.defM || 0) + kit.def} | ${(st.defR || 0) + kit.def}</b><span>Defense M | R</span></div>
          </div>
          ${trackers}
          ${skills}${talents}${mine}${abilities}${weapons}${gear}${kitFold}
          ${injuries}
          ${editBtn ? `<div class="cstat-acts">${editBtn}</div>` : ''}
        </div>`;
  }
  // The stat editor: numbers, and skills and talents as plain lists.
  function companionEditorHtml(rec, it, st, opts) {
    const ref = opts.ref || '';
    const base = st || cleanCompStats({ tier: 'rival', ch: { br: 1, ag: 1, int: 1, cun: 1, will: 1, pr: 1 }, soak: 2, wounds: 10 });
    const num = (field, label, v, min, max) => `<label class="cstat-in"><span>${label}</span><input type="number" class="contact-input" data-cs-in="${field}" min="${min}" max="${max}" inputmode="numeric" value="${v == null ? '' : v}"></label>`;
    const ask = opts.edit === 'ask';
    const book = (SW.companionStats || {})[rec.itemKey];
    return `
        <div class="cstat cstat-edit" data-cs-form>
          <div class="cstat-lbl">${ask ? `Suggest new stats to ${esc(String(opts.ownerName || 'the owner').slice(0, 30))}` : 'Edit stats'}</div>
          <label class="cstat-in wide"><span>Type</span><select class="contact-input" data-cs-in="tier">
            ${['minion', 'rival', 'nemesis'].map(t => `<option value="${t}"${base.tier === t ? ' selected' : ''}>${t[0].toUpperCase() + t.slice(1)}</option>`).join('')}</select></label>
          <div class="cstat-in-grid">${COMP_CHARS.map(([k, label]) => num('ch.' + k, label, (base.ch || {})[k] || 0, 0, 7)).join('')}</div>
          <div class="cstat-in-grid">
            ${num('soak', 'Soak', base.soak, 0, 30)}${num('wounds', 'Wounds', base.wounds, 1, 99)}${num('strain', 'Strain', base.strain, 0, 99)}
            ${num('defM', 'Def. melee', base.defM, 0, 6)}${num('defR', 'Def. ranged', base.defR, 0, 6)}${num('silhouette', 'Silhouette', base.silhouette, 0, 10)}
          </div>
          <label class="cstat-in wide"><span>Skills</span><textarea class="contact-input" rows="2" data-cs-in="skills" placeholder="Computers 2, Mechanics 1">${esc(pairsText(base.skills))}</textarea></label>
          <label class="cstat-in wide"><span>Talents</span><textarea class="contact-input" rows="2" data-cs-in="talents" placeholder="Toughened 1">${esc(pairsText(base.talents))}</textarea></label>
          <label class="cstat-in wide"><span>Abilities (one per line, as Name: what it does)</span><textarea class="contact-input" rows="3" data-cs-in="abilities" placeholder="Droid: needs no air, food or water">${esc((base.abilities || []).map(a => a.name + (a.text ? ': ' + a.text : '')).join('\n'))}</textarea></label>
          <div class="crit-note">Separate skills and talents with commas. A number after a name is its rank. Strain 0 means no strain threshold. Weapons and gear are changed under Change equipment.</div>
          <div class="cstat-acts">
            <button type="button" class="btn btn-primary btn-sm" data-comp-edit="save" ${ref}>${ask ? 'Send to the owner' : 'Save'}</button>
            <button type="button" class="btn btn-secondary btn-sm" data-comp-edit="cancel" ${ref}>Cancel</button>
            ${!ask && rec.stats && book ? `<button type="button" class="btn btn-secondary btn-sm" data-comp-edit="reset" ${ref}>Back to the book</button>` : ''}
          </div>
        </div>`;
  }
  // Read the editor back into a stat block, keeping what it does not show.
  function readCompEditor(form, st) {
    const get = k => { const el = form.querySelector(`[data-cs-in="${k}"]`); return el ? el.value : ''; };
    const out = JSON.parse(JSON.stringify(st || {}));
    out.tier = get('tier');
    out.ch = {};
    COMP_CHARS.forEach(([k]) => { out.ch[k] = get('ch.' + k); });
    ['soak', 'wounds', 'strain', 'defM', 'defR', 'silhouette'].forEach(k => { out[k] = get(k); });
    if (out.strain === '' || +out.strain <= 0) out.strain = null;
    if (out.silhouette === '') out.silhouette = null;
    out.skills = parsePairs(get('skills'), out.tier === 'minion');
    out.talents = parsePairs(get('talents'), false);
    if (form.querySelector('[data-cs-in="abilities"]')) {
      out.abilities = get('abilities').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
        const i = l.indexOf(':');
        return i > 0 ? { name: l.slice(0, i).trim(), text: l.slice(i + 1).trim() } : { name: l, text: '' };
      });
    }
    return cleanCompStats(out);
  }

  // Owned droids and beasts, one line per named instance. Instance records
  // are kept in sync with the merged inventory by the wizard's
  // syncCompanions(); this panel just presents them.
  function companionsBlock(state) {
    const companions = state.companions || [];
    if (!companions.length) return '';
    const TYPE_SINGULAR = { 'Droids': 'Droid', 'Riding Beasts': 'Riding Beast', 'Trainable Beasts': 'Trainable Beast' };
    const talents = Engine.purchasedTalentCounts ? Engine.purchasedTalentCounts(state) : {};
    const rows = companions.map(rec => {
      const it = Engine.getGear(rec.itemKey);
      if (!it) return '';
      const name = rec.nickname || it.name;
      // A card like the equipment lines: tap for the companion's stats,
      // description and the player's notes on it.
      const tg = cardToggle('comp:' + (rec.id || rec.itemKey));
      return `
        <div class="sheet-eq-row sheet-eq-card holo${tg.cls}"${tg.attrs}>
          <span class="sheet-eq-name"><span>${esc(name)}${rec.nickname ? ` <em class="sheet-eq-model">(${esc(it.name)})</em>` : ''}</span>${CHEVRON}</span>
          <span class="sheet-eq-meta">${esc(TYPE_SINGULAR[it.type] || it.type || '')}${rec.notes ? ' &middot; ' + esc(rec.notes) : ''}</span>
          <div class="sheet-eq-detail cstat-wrap">${companionStatsHtml(rec, it, { ref: `data-comp-id="${esc(rec.id)}"`, talents })}</div>
          ${itemDetail('gear', it, 'sheet-eq-detail')}
          ${rec.notes ? `<div class="sheet-eq-card-notes"><div class="sheet-eq-desc-title">Notes</div><div class="sheet-eq-desc">${esc(rec.notes)}</div></div>` : ''}
        </div>`;
    }).join('');
    if (!rows) return '';
    return `
      <div class="sheet-panel" style="grid-column:1/-1">
        <div class="sheet-panel-title">Companions</div>
        ${rows}
      </div>`;
  }

  function equipmentBlock(state, derived) {
    // The sheet reflects what the character owns NOW: creation purchases
    // overlaid with play-mode buys, sells, and flag elections.
    const eq = Engine.mergedEquipment(state);
    const dmg = w => w.damageText ? w.damageText : (w.damage === '' || w.damage == null) ? '-' : (w.damageType === 'add' ? '+' + w.damage : '' + w.damage);
    const cr  = n => (typeof n === 'number' ? n.toLocaleString('en-US') : (n || '-'));

    // Only items flagged "show" appear on the sheet. Companion-type gear
    // (droids, beasts) has its own panel and is excluded here.
    function lines(cat, fmt) {
      const bag = eq[cat] || {};
      const keys = Object.keys(bag).filter(k => bag[k] && bag[k].qty && bag[k].show !== false);
      return keys.map(k => {
        const it = Engine.getItem(cat, k);
        if (!it || Engine.isCompanionItem(cat, it)) return '';
        return fmt(it, bag[k], k);
      }).join('');
    }

    const wRows = lines('weapon', (w, l) => `
      <div class="sheet-eq-row">
        <span class="sheet-eq-name">${esc(w.name)}${l.qty > 1 ? ` &times;${l.qty}` : ''}${l.equip ? ' <em class="sheet-eq-worn">(equipped)</em>' : ''}${l.free ? ' <em class="sheet-eq-free">(free)</em>' : ''}</span>
        <span class="sheet-eq-meta">${esc(w.skill || '')} &middot; Dmg ${dmg(w)} &middot; Crit ${w.crit ?? '-'} &middot; ${esc(w.range || '')}${(w.qualities||[]).length ? ' &middot; ' + w.qualities.map(q => esc(q.name) + (q.count ? ' ' + q.count : '')).join(', ') : ''}</span>
      </div>`);

    // Each armor and gear line is a card: tap it to swap the one-line summary
    // for the item's full stats and description. Open/closed is the same view
    // state the talent cards use, so a card stays open through a redraw.
    const eqCard = (cat, k, it, nameHtml, metaHtml) => {
      const tg = cardToggle('eq:' + cat + ':' + k);
      return `
      <div class="sheet-eq-row sheet-eq-card${tg.cls}"${tg.attrs}>
        <span class="sheet-eq-name"><span>${nameHtml}</span>${CHEVRON}</span>
        <span class="sheet-eq-meta">${metaHtml}</span>
        ${itemDetail(cat, it, 'sheet-eq-detail')}
      </div>`;
    };

    const aRows = lines('armor', (a, l, k) => eqCard('armor', k, a,
      `${esc(a.name)}${derived && derived.worn_armor === a.key ? ' <em class="sheet-eq-worn">(worn)</em>' : ''}${l.free ? ' <em class="sheet-eq-free">(free)</em>' : ''}`,
      `Soak +${a.soak ?? 0} &middot; Defense +${a.defense ?? 0} &middot; Enc ${a.encumbrance ?? '-'}${(a.qualities || []).length ? ' &middot; ' + a.qualities.map(q => esc(q.name) + (q.count ? ' ' + q.count : '')).join(', ') : ''}`));

    const gRows = lines('gear', (g, l, k) => eqCard('gear', k, g,
      `${esc(g.name)}${l.qty > 1 ? ` &times;${l.qty}` : ''}${l.equip ? ` <em class="sheet-eq-worn">(${Engine.isCybernetic(g) ? 'installed' : 'worn'})</em>` : ''}${l.free ? ' <em class="sheet-eq-free">(free)</em>' : ''}`,
      `${esc(g.type || '')}${g.encumbrance ? ' &middot; Enc ' + g.encumbrance : ''}`));

    // Weapons (and two-weapon sets) render as their own cards panel (weaponBlock);
    // the inventory list here covers armor and gear.
    if (!aRows && !gRows) return '';

    const sub = (title, rows) => rows
      ? `<div class="sheet-eq-group"><div class="sheet-eq-group-title">${title}</div>${rows}</div>` : '';

    const remain = derived ? derived.credits_remaining : 0;
    return `
      <div class="sheet-panel" style="grid-column:1/-1">
        <div class="sheet-panel-title">${_cardOnly ? 'Carried' : `Equipment ${rl('gear')}
          <span style="font-size:0.7em;font-weight:400;color:var(--muted)">(${CREDIT_ICON}${cr(remain)} unspent)</span>`}</div>
        <div class="sheet-eq-cols">
          ${sub('Armor', aRows)}
          ${sub('Gear', gRows)}
        </div>
      </div>`;
  }

  // The open half of an item card, shared by the sheet, the Gear tab and the
  // Market: the item's stats in two columns, any qualities, then its
  // description (or where to read it in the book). cls names the wrapper.
  function itemDetail(cat, it, cls) {
    const num = v => (typeof v === 'number' ? v.toLocaleString('en-US') : (v || '-'));
    const dmg = w => w.damageText ? w.damageText : (w.damage === '' || w.damage == null) ? '-' : (w.damageType === 'add' ? '+' + w.damage : '' + w.damage);
    const stats = cat === 'weapon' ? [
      ['Skill', it.skill || '-'],
      ['Damage', dmg(it)],
      ['Critical', it.crit ?? '-'],
      ['Range', it.range || '-'],
    ] : [];
    stats.push(
      ['Encumbrance', it.encumbrance ?? '-'],
      ['Hard Points', it.hp ?? '-'],
      ['Rarity', typeof it.rarity === 'number' ? it.rarity : '-'],
      ['Price', num(it.price) + (it.restricted ? ' (R)' : '')],
    );
    if (cat === 'armor') {
      stats.push(['Soak', '+' + (it.soak ?? 0)]);
      stats.push(['Defense', '+' + (it.defense ?? 0)]);
    }
    if (it.type && cat === 'gear') stats.push(['Type', it.type]);
    if (it.categories && it.categories.length) stats.push(['Categories', it.categories.join(', ')]);
    const quals = (it.qualities || []).length
      ? `<div class="eq-detail-quals">${it.qualities.map(q =>
          `<span class="qual-chip" data-tip-type="quality" data-tip-name="${esc(q.key)}">${esc(q.name || q.key)}${q.count ? ' ' + q.count : ''}</span>`).join('')}</div>`
      : '';
    const src = (it.sources || []).filter(s => s && s.book);
    const desc = it.description
      ? esc(it.description)
      : src.length ? esc('See ' + src.map(s => (s.page ? `page ${s.page} of the ` : 'the ') + s.book).join(', ') + '.') : '';
    return `
        <div class="card-detail item-detail ${cls || ''}">
          <div class="eq-detail-stats">${stats.map(([k, v]) =>
            `<div class="eq-detail-stat"><span>${k}</span><strong>${k === 'Price' && typeof it.price === 'number' ? CREDIT_ICON : ''}${esc(String(v))}</strong></div>`).join('')}</div>
          ${quals}
          <div class="sheet-eq-desc-title">Description</div>
          <div class="sheet-eq-desc">${desc || '<span class="eq-detail-muted">No description on file.</span>'}</div>
        </div>`;
  }

  // Weapon cards (the old "weapon window"): read-only stats pulled from the gear
  // tab, an editable nickname, and an attack button that builds the dice pool from
  // the weapon's combat skill (characteristic + rank).
  function weaponBlock(state, derived) {
    const eq = Engine.mergedEquipment(state);
    const bag = eq.weapon || {};
    // Dual-wield pairings live on the creation equipment object (they are
    // elections, not purchases); validity is checked against merged stock.
    const weaponSets = (state.equipment && state.equipment.weaponSets) || [];
    const chars = (derived && derived.characteristics) || state.characteristics || {};
    const ranks = (derived && derived.skill_ranks) || {};
    const dmg = w => w.damageText ? w.damageText : (w.damage === '' || w.damage == null) ? '-' : (w.damageType === 'add' ? '+' + w.damage : '' + w.damage);

    const keys = Object.keys(bag).filter(k => bag[k] && bag[k].qty && bag[k].show !== false);
    const cards = keys.map(k => {
      const w = Engine.getWeapon(k);
      if (!w) return '';
      const line = bag[k];
      const nick = (line.nickname != null && line.nickname !== '') ? line.nickname : w.name;
      // Resolve the weapon's skill -> characteristic + rank -> ability/proficiency dice.
      let sk = Engine.getSkill(w.skillKey);
      if (!sk && w.skill) sk = (SW.skills || []).find(s => s.name === w.skill);
      const charVal = sk ? (chars[sk.characteristic.toLowerCase()] || 0) : 0;
      const rk = sk ? (ranks[sk.key] || 0) : 0;
      const prof = Math.min(charVal, rk), abil = Math.max(charVal, rk) - prof;
      const { adv, note } = withWeaponAdv(w, sk ? (((derived && derived.skill_auto_advantage) || {})[sk.key] || 0) : 0,
        sk ? gearRollNote(derived, sk.key, sk.characteristic.toLowerCase()) : '');
      const quals = qualChips(w.qualities);
      const renamed = nick !== w.name ? `<span class="wpn-realname">${esc(w.name)}</span>` : '';
      const saber = !!(sk && sk.key === 'LTSABER');
      // Collapsed: the name box, the attack button and one summary line.
      // Opening the card (chevron, or a tap on its empty space) shows the
      // full stat grid and the weapon's description.
      const tg = cardToggle('wpn:' + k, { inner: true });
      return `
        <div class="wpn-card wpn-card-toggle${tg.cls}"${tg.attrs}>
          <div class="wpn-head">
            <input class="wpn-name" data-wpn-key="${k}" value="${esc(nick)}" placeholder="${esc(w.name)}" title="Rename this weapon" spellcheck="false">
            <button class="wpn-attack" data-dice-ability="${abil}" data-dice-prof="${prof}" data-dice-adv="${adv}" data-dice-note="${esc(note)}" data-dice-label="Attack: ${esc(w.name)}" data-dice-context="combat" data-dice-sfx="${weaponSfx(w)}"${attackAttrs(derived, w, sk ? sk.name : w.skill, 'personal')} title="Send ${abil} ability + ${prof} proficiency (${esc(sk ? sk.name : w.skill || '?')}) to the dice pool">attack</button>
            ${tg.chev}
          </div>
          ${renamed}
          ${saber ? Sabers.propHtml(state, 'wpn-saber') : ''}
          <div class="card-summary wpn-summary">${esc(w.skill || '-')} &middot; Dmg ${dmg(w)} &middot; Crit ${w.crit ?? '-'} &middot; ${esc(w.range || '-')}${(w.qualities || []).length ? `<div class="wpn-quals">${quals}</div>` : ''}</div>
          <div class="card-detail">
            ${saber ? `<div class="wpn-crystal"><span class="crystal-lbl">Kyber crystal</span><b>${Sabers.crystalLine(state)}</b><button type="button" class="btn btn-secondary btn-sm" data-open-saber>Change</button></div>` : ''}
            <div class="wpn-grid">
              <div class="wpn-field"><label>Skill</label><div class="wpn-val">${esc(w.skill || '-')}</div></div>
              <div class="wpn-field"><label>Damage</label><div class="wpn-val">${dmg(w)}</div></div>
              <div class="wpn-field"><label>Crit</label><div class="wpn-val">${w.crit ?? '-'}</div></div>
              <div class="wpn-field"><label>Range</label><div class="wpn-val">${esc(w.range || '-')}</div></div>
            </div>
            <div class="wpn-grid wpn-grid2">
              <div class="wpn-field"><label>Encum</label><div class="wpn-val">${w.encumbrance ?? '-'}</div></div>
              <div class="wpn-field"><label>Special Qualities</label><div class="wpn-val wpn-quals">${quals}</div></div>
            </div>
            ${w.description ? `<div class="sheet-eq-desc-title">Description</div><div class="sheet-eq-desc">${esc(w.description)}</div>` : ''}
          </div>
        </div>`;
    }).join('');

    // ── Two-Weapon (dual-wield) sets: the combined-attack rules (EotE Core p.210) ──
    const wInfo = w => {
      let sk = Engine.getSkill(w.skillKey);
      if (!sk && w.skill) sk = (SW.skills || []).find(s => s.name === w.skill);
      return { sk, charVal: sk ? (chars[sk.characteristic.toLowerCase()] || 0) : 0, rk: sk ? (ranks[sk.key] || 0) : 0 };
    };
    const validSet = s => s.a === s.b
      ? (bag[s.a] && bag[s.a].qty >= 2)
      : (bag[s.a] && bag[s.a].qty && bag[s.b] && bag[s.b].qty);

    const dualCards = weaponSets.filter(validSet).map(s => {
      const wa = Engine.getWeapon(s.a), wb = Engine.getWeapon(s.b);
      if (!wa || !wb) return '';
      const ia = wInfo(wa), ib = wInfo(wb);
      // Pool: lower skill rank + lower characteristic of the two weapons.
      const lowRank = Math.min(ia.rk, ib.rk), lowChar = Math.min(ia.charVal, ib.charVal);
      const prof = Math.min(lowChar, lowRank), abil = Math.max(lowChar, lowRank) - prof;
      const sameSkill = ia.sk && ib.sk && ia.sk.key === ib.sk.key;
      const penalty = sameSkill ? 1 : 2;   // +1 difficulty if same skill, +2 if different
      const usedSkill = (ia.rk <= ib.rk ? ia.sk : ib.sk) || ia.sk || ib.sk;
      // A Superior primary adds its Advantage: it is the weapon that strikes.
      const { adv: dualAdv, note: dualNote } = withWeaponAdv(wa,
        usedSkill ? (((derived && derived.skill_auto_advantage) || {})[usedSkill.key] || 0) : 0,
        usedSkill ? gearRollNote(derived, usedSkill.key, usedSkill.characteristic.toLowerCase()) : '');
      const wMeta = w => `${esc(w.skill || '-')} &middot; Dmg ${dmg(w)} &middot; Crit ${w.crit ?? '-'} &middot; ${esc(w.range || '-')}`;
      const wQuals = w => (w.qualities || []).length
        ? `<div class="dual-w-quals wpn-quals">${qualChips(w.qualities)}</div>` : '';
      return `
        <div class="wpn-card wpn-card-dual">
          <div class="wpn-head">
            <span class="wpn-name-static dual-toggle" data-dual-toggle title="Tap to show / hide the two-weapon rules">&#9876; ${esc(wa.name)} + ${esc(wb.name)} <span class="dual-chevron">&#9662;</span></span>
            <button class="wpn-attack" data-dice-ability="${abil}" data-dice-prof="${prof}" data-dice-difficulty="${penalty}" data-dice-adv="${dualAdv}" data-dice-note="${esc(dualNote)}" data-dice-label="Two-Weapon: ${esc(wa.name)} + ${esc(wb.name)}" data-dice-context="combat" data-dice-sfx="${weaponSfx(wa)}"${attackAttrs(derived, wa, usedSkill ? usedSkill.name : wa.skill, 'personal')} title="Combined check: ${abil} ability + ${prof} proficiency + ${penalty} difficulty">combined</button>
          </div>
          <div class="dual-rules">
            <p>Single combined check using your <b>lower</b> skill &amp; characteristic (<b>${esc(usedSkill ? usedSkill.name : '?')}</b>), at <b>+${penalty} difficulty</b> (${sameSkill ? 'same skill' : 'different skills'}). Set the target's range difficulty as usual.</p>
            <p>On a hit you strike with <b>${esc(wa.name)}</b>. Spend <span class="dual-cost">2 advantage</span> or a <span class="dual-cost">triumph</span> to also hit with <b>${esc(wb.name)}</b>. Each hit deals base damage <b>+1 per success</b>.</p>
          </div>
          <div class="dual-weapons">
            <div class="dual-w"><div class="dual-w-label">Primary</div><div class="dual-w-name">${esc(wa.name)}</div><div class="dual-w-meta">${wMeta(wa)}</div>${wQuals(wa)}</div>
            <div class="dual-w"><div class="dual-w-label">Secondary</div><div class="dual-w-name">${esc(wb.name)}</div><div class="dual-w-meta">${wMeta(wb)}</div>${wQuals(wb)}</div>
          </div>
        </div>`;
    }).join('');

    // Weapons built into installed implants: never bought as weapons, so
    // they have no inventory line, and they cannot be dropped or disarmed.
    const implantCards = ((derived && derived.implant_weapons) || []).map(w => {
      let sk = Engine.getSkill(w.skillKey);
      if (!sk && w.skill) sk = (SW.skills || []).find(s => s.name === w.skill);
      const cKey = sk ? sk.characteristic.toLowerCase() : '';
      const charVal = sk ? (chars[cKey] || 0) : 0;
      const rk = sk ? (ranks[sk.key] || 0) : 0;
      const prof = Math.min(charVal, rk), abil = Math.max(charVal, rk) - prof;
      const { adv, note } = withWeaponAdv(w, sk ? (((derived && derived.skill_auto_advantage) || {})[sk.key] || 0) : 0,
        sk ? gearRollNote(derived, sk.key, cKey) : '');
      const sub = [w.profileName ? 'Built-in ' + w.profileName : 'Built-in weapon', w.note].filter(Boolean).join('. ');
      const tg = cardToggle('wpn-implant:' + w.key + ':' + (w.profileName || ''), { inner: true });
      return `
        <div class="wpn-card wpn-card-implant wpn-card-toggle${tg.cls}"${tg.attrs}>
          <div class="wpn-head">
            <span class="wpn-name-static"${itemTip('gear', w.key)}>${esc(w.name)} <em class="sheet-eq-worn">(implant)</em></span>
            <button class="wpn-attack" data-dice-ability="${abil}" data-dice-prof="${prof}" data-dice-adv="${adv}" data-dice-note="${esc(note)}" data-dice-label="Attack: ${esc(w.name)}" data-dice-context="combat" data-dice-sfx="${weaponSfx(w)}"${attackAttrs(derived, w, sk ? sk.name : w.skill, 'personal')} title="Send ${abil} ability + ${prof} proficiency (${esc(sk ? sk.name : w.skill || '?')}) to the dice pool">attack</button>
            ${tg.chev}
          </div>
          <span class="wpn-realname">${esc(sub)}</span>
          <div class="card-summary wpn-summary">${w.skill ? esc(w.skill) : '-'} &middot; Dmg ${dmg(w)} &middot; Crit ${w.crit ?? '-'} &middot; ${w.range ? esc(w.range) : '-'}${(w.qualities || []).length ? `<div class="wpn-quals">${qualChips(w.qualities)}</div>` : ''}</div>
          <div class="card-detail">
            <div class="wpn-grid">
              <div class="wpn-field"><label>Skill</label><div class="wpn-val">${w.skill ? esc(w.skill) : '-'}</div></div>
              <div class="wpn-field"><label>Damage</label><div class="wpn-val">${dmg(w)}</div></div>
              <div class="wpn-field"><label>Crit</label><div class="wpn-val">${w.crit ?? '-'}</div></div>
              <div class="wpn-field"><label>Range</label><div class="wpn-val">${w.range ? esc(w.range) : '-'}</div></div>
            </div>
            <div class="wpn-grid wpn-grid2">
              <div class="wpn-field"><label>Encum</label><div class="wpn-val">-</div></div>
              <div class="wpn-field"><label>Special Qualities</label><div class="wpn-val wpn-quals">${qualChips(w.qualities)}</div></div>
            </div>
          </div>
        </div>`;
    }).join('');

    if (!cards && !dualCards && !implantCards) return '';
    return `
      <div class="sheet-panel" style="grid-column:1/-1">
        <div class="sheet-panel-title">Weapons ${rl('attack')}</div>
        ${cards || implantCards ? `<div class="wpn-cards">${cards}${implantCards}</div>` : ''}
        ${dualCards ? `<div class="wpn-dual-section"><div class="wpn-dual-title">Two-Weapon Sets ${rl('twoweapon')}</div><div class="wpn-cards">${dualCards}</div></div>` : ''}
      </div>`;
  }

  // One full vehicle stat card, shared by the Sheet's Fleet panel and the
  // Play-mode Fleet tab. entry is a fleet record {key, nickname, notes,
  // purchased}; chars/ranks feed the Gunnery attack buttons.
  // opts.notesHtml replaces the read-only notes line (the Fleet tab passes
  // its notes box, so it opens and closes with the rest of the card).
  // ── Ship's turn (in each ship card, Play mode) ─────────────────────────
  // Which station's options show, the ship's current speed, and the target's
  // silhouette and speed, per ship. They belong to this device and this
  // fight, so they live here (the speed is kept in localStorage), not on the
  // ship. wizard.js changes them through shipUi().
  const _shipUi = new Map();
  let _shipSpeeds = null;
  function shipSpeeds() {
    if (!_shipSpeeds) {
      try { _shipSpeeds = JSON.parse(localStorage.getItem('sw_ship_speed') || '{}') || {}; } catch (e) { _shipSpeeds = {}; }
    }
    return _shipSpeeds;
  }
  function shipUi(id, patch) {
    const ui = Object.assign({ tab: '', tSil: null, tSpeed: null }, _shipUi.get(id) || {});
    ui.speed = shipSpeeds()[id];
    if (patch) {
      Object.assign(ui, patch);
      _shipUi.set(id, { tab: ui.tab, tSil: ui.tSil, tSpeed: ui.tSpeed });
      if ('speed' in patch) {
        shipSpeeds()[id] = patch.speed;
        try { localStorage.setItem('sw_ship_speed', JSON.stringify(_shipSpeeds)); } catch (e) { /* kept for this visit */ }
      }
    }
    return ui;
  }
  const SEAT_TAB = k => k === 'pilot' ? 'pilot' : k.startsWith('gun') ? 'gunner' : k === 'shields' ? 'shields' : k === 'engineer' ? 'engineer' : k ? 'crew' : '';
  function shipTurnHtml(c) {
    if (!document.body.classList.contains('play-mode') || typeof ShipPlan === 'undefined') return '';
    const { shipId, ref, v, entry, chars, ranks, derived, mounts, vwMap, mySeat } = c;
    const ui = shipUi(shipId);
    const maxSpd = v.speed | 0;
    const speed = Math.max(0, Math.min(maxSpd, ui.speed == null ? maxSpd : ui.speed | 0));
    const tabs = [['pilot', 'Pilot'], ['gunner', 'Gunner']];
    if (c.hasShields) tabs.push(['shields', 'Shields']);
    tabs.push(['engineer', 'Engineer'], ['crew', 'Crew']);
    const seatTab = SEAT_TAB(mySeat);
    const tab = tabs.some(t => t[0] === ui.tab) ? ui.tab : seatTab || 'pilot';
    const at = `data-ship-ui="${esc(shipId)}" ${ref}`;
    const step = (field, val, min, max, label) => `
          <span class="st-step"><span class="st-step-l">${label}</span>
            <button type="button" class="track-btn" ${at} data-st="${field}" data-d="-1"${val != null && val <= min ? ' disabled' : ''} aria-label="Lower ${label}">&minus;</button>
            <b>${val == null ? '?' : val}</b>
            <button type="button" class="track-btn" ${at} data-st="${field}" data-d="1"${val != null && val >= max ? ' disabled' : ''} aria-label="Raise ${label}">+</button></span>`;
    // A roll button for this character's skill, with the difficulty set. A
    // Piloting check takes the ship's handling as Boost or Setback dice.
    const roll = (ck, extra) => {
      const sk = Engine.getSkill(ck.skill);
      if (!sk) return '';
      const cv = chars[sk.characteristic.toLowerCase()] || 0, rk = ranks[sk.key] || 0;
      const prof = Math.min(cv, rk), abil = Math.max(cv, rk) - prof;
      const pil = /^PILOT/.test(sk.key), hd = pil ? (v.handling | 0) : 0;
      const adv = ((derived && derived.skill_auto_advantage) || {})[sk.key] || 0;
      return `<button type="button" class="btn btn-secondary btn-sm st-roll" data-dice-ability="${abil}" data-dice-prof="${prof}" data-dice-difficulty="${ck.diff}" data-dice-adv="${adv}"
        ${hd > 0 ? `data-dice-boost="${hd}"` : ''}${hd < 0 ? ` data-dice-setback="${-hd}"` : ''} data-dice-context="skill" data-dice-skill="${esc(sk.name)}"
        data-dice-label="${esc(ck.label)} (${esc(sk.name)})"${extra || ''}${optsAttr(derived, sk.name, { seeded: true })}>
        ${esc(sk.name)} <span class="st-diff">${ShipPlan.DIFF_WORD[ck.diff]}${hd ? ` &middot; handling ${hd > 0 ? '+' : ''}${hd}` : ''}</span></button>`;
    };
    const ctx = { v, speed, tSil: ui.tSil, tSpeed: ui.tSpeed, ss: c.ss, ht: c.ht };
    const opts = ShipPlan.station(tab, ctx);
    const row = o => `
          <div class="st-opt${o.ok ? '' : ' off'}">
            <div class="st-opt-h"><b>${esc(o.name)}</b><span class="st-kind ${o.kind}">${o.kind}${o.pilot ? ' &middot; pilot only' : ''}</span>${o.cost ? `<span class="st-cost">${esc(o.cost)}</span>` : ''}</div>
            ${o.ok ? '' : `<div class="st-why">${esc(o.why)}</div>`}
            <div class="st-t">${esc(o.t)}</div>
            ${o.ok && o.checks.length ? `<div class="st-rolls">${o.checks.map(ck => roll(ck)).join('')}</div>` : ''}
          </div>`;
    let lead = '', extra = '';
    if (tab === 'pilot') {
      lead = `<div class="st-ctl">${step('speed', speed, 0, maxSpd, 'Speed')}${step('tSpeed', ui.tSpeed, 0, 6, 'Their speed')}</div>
          <div class="crit-note">${esc(ShipPlan.pilotRule(v))} Silhouette ${v.silhouette | 0}, handling ${(v.handling | 0) > 0 ? '+' : ''}${v.handling | 0}: Piloting checks get ${(v.handling | 0) >= 0 ? (v.handling | 0) + ' Boost' : -(v.handling | 0) + ' Setback'} ${Math.abs(v.handling | 0) === 1 ? 'die' : 'dice'}.${ui.tSpeed == null ? ' Set their speed to price Gain the advantage.' : ''}</div>`;
    } else if (tab === 'gunner') {
      const diff = ui.tSil == null ? null : ShipPlan.silDiff(v.silhouette, ui.tSil);
      lead = `<div class="st-ctl">${step('tSil', ui.tSil, 0, 10, 'Target silhouette')}</div>`;
      const guns = mounts.map(({ mount: w }) => {
        const wd = Engine.mountProfile(vwMap[w.key] || { name: w.key, damage: '?', crit: '?', range: '?', skill: 'GUNN' }, w);
        const sk = Engine.getSkill(wd.skill) || Engine.getSkill('GUNN');
        const cv = sk ? (chars[sk.characteristic.toLowerCase()] || 0) : 0, rk = sk ? (ranks[sk.key] || 0) : 0;
        const prof = Math.min(cv, rk), abil = Math.max(cv, rk) - prof;
        const adv = sk ? (((derived && derived.skill_auto_advantage) || {})[sk.key] || 0) : 0;
        return `<button type="button" class="btn btn-secondary btn-sm st-roll st-gun" data-dice-ability="${abil}" data-dice-prof="${prof}" data-dice-adv="${adv}"${diff ? ` data-dice-difficulty="${diff}"` : ''}
          data-dice-label="${esc(wd.name)} (${esc(v.name)})" data-dice-context="combat" data-dice-sfx="${weaponSfx(wd, true)}"${attackAttrs(derived, wd, sk ? sk.name : 'Gunnery', wd.personalScale ? 'personal' : 'vehicle')}>
          Fire ${esc(wd.name)}${w.location && w.location !== 'Unspecified' ? ` <span class="st-diff">${esc(w.location)}</span>` : ''} <span class="st-diff">${esc(wd.range || '')}${diff ? ' &middot; ' + ShipPlan.DIFF_WORD[diff] : ''}</span></button>`;
      }).join('');
      extra = guns ? `<div class="st-rolls st-guns">${guns}</div>${diff ? '' : '<div class="crit-note">Set the target\'s silhouette and each Fire button carries the difficulty.</div>'}` : '';
    } else if (tab === 'engineer') {
      const hits = (Array.isArray(entry.crits) ? entry.crits : []).filter(x => x && x.id && x.roll > 0);
      const rows = hits.map(h => {
        const r = (SW.criticalHits || []).find(x => h.roll >= x.min && h.roll <= x.max);
        return r && r.sev ? `<div class="st-crit"><b>${esc(r.name)}</b> ${roll({ skill: 'MECH', diff: r.sev, label: 'Repair ' + r.name })}</div>` : '';
      }).join('');
      if (rows) extra = `<div class="st-opt"><div class="st-opt-h"><b>Repair a Critical Hit</b><span class="st-kind action">action</span></div><div class="st-t">A Damage Control action with Mechanics at the hit's own difficulty; try again as often as needed. Mark it Repaired in the damage report.</div>${rows}</div>`;
    }
    const seatName = mySeat ? (tabs.find(t => t[0] === seatTab) || [])[1] : '';
    return `
          <div class="sveh-sec ship-turn" data-no-toggle>
            <div class="sveh-weapons-title">Ship's turn ${rl('piloting')}${seatName ? `<span class="st-seat">Your seat: ${esc(seatName)}</span>` : ''}</div>
            <div class="st-tabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" class="st-tab${k === tab ? ' on' : ''}${k === seatTab ? ' mine' : ''}" aria-selected="${k === tab}" ${at} data-st="tab" data-v="${k}">${l}</button>`).join('')}</div>
            ${lead}
            ${tab === 'gunner' ? extra : ''}
            <div class="st-opts">${opts.map(row).join('')}</div>
            ${tab !== 'gunner' ? extra : ''}
            <div class="crit-note">Everyone aboard still gets one action and one maneuver on their turn. Ship's Advantage and Threat spends are in the dice tray after a roll.</div>
          </div>`;
  }

  function vehicleCardHtml(entry, v, chars, ranks, derived, opts) {
    const autoAdv = (derived && derived.skill_auto_advantage) || {};
    // Ships open and close like the other sheet cards: closed, the head and
    // the six-stat profile; open, everything else. A ship is named by its
    // play id or its catalogue key, so the sheet and the Fleet tab share it.
    const shipId = 'veh:' + (entry.id || entry.key);
    const tg = cardToggle(shipId, { inner: true });
    const cr = n => typeof n === 'number' ? n.toLocaleString('en-US') : '-';
    const vwMap = (SW.vehicleWeapons || []).reduce((m, w) => { m[w.key] = w; return m; }, {});
    const ARC_LABELS = { fore: 'Fore', aft: 'Aft', port: 'Port', starboard: 'Starboard', dorsal: 'Dorsal', ventral: 'Ventral' };
      const displayName = entry.nickname && entry.nickname !== v.name ? entry.nickname : v.name;

      // Vehicle weapons render as full cards (read-only) with a Gunnery attack button.
      // Alternative weapons show only the one this ship is fitted with, plus a
      // selector to refit it. The entry is named by id (bought in play) or key.
      // A shared ship (opts.shared) is named by its table id, so its buttons
      // change the table's copy instead of one on this device.
      const shr = opts && opts.shared;
      const ref = shr ? `data-shared-ship="${esc(shr.id)}"`
        : entry.source === 'play' && entry.id ? `data-fleet-id="${esc(entry.id)}"` : `data-fleet-key="${esc(entry.key)}"`;
      const wRows = Engine.activeVehicleMounts(v, entry).map(({ mount: w, group, choices, index }) => {
        const wd = Engine.mountProfile(vwMap[w.key] || { name: w.key, damage: '?', crit: '?', range: '?', skill: 'GUNN' }, w);
        const allQ = wd.qualities;
        const quals = qualChips(allQ);
        const count = w.count > 1 ? ` &times;${w.count}` : '';
        const arcs = w.turret
          ? 'All arcs (turret)'
          : (Object.keys(w.firingArcs || {}).filter(a => w.firingArcs[a]).map(a => ARC_LABELS[a] || a).join(', ') || '-');
        const loc = [w.location, w.turret ? 'turret' : ''].filter(Boolean).join(', ');
        const sk = Engine.getSkill(wd.skill) || Engine.getSkill('GUNN');
        const cv = sk ? (chars[sk.characteristic.toLowerCase()] || 0) : 0;
        const rk = sk ? (ranks[sk.key] || 0) : 0;
        const prof = Math.min(cv, rk), abil = Math.max(cv, rk) - prof;
        const adv = sk ? (autoAdv[sk.key] || 0) : 0;
        const note = sk ? gearRollNote(derived, sk.key, sk.characteristic.toLowerCase()) : '';
        const vDmg = esc(wd.damageText || '') || (wd.damage ?? '-');
        // Each mounted weapon is its own small card, like the character's:
        // name and attack always; the summary line closed, the grid open.
        // The refit selector stays out in the open on both.
        const wt = cardToggle(shipId + ':w' + (index ?? 0), { inner: true });
        const myGun = shr && shr.crew && shr.crew['gun' + (index ?? 0)] === 'pc:' + shr.me;
        return `
          <div class="wpn-card wpn-card-veh wpn-card-toggle${wt.cls}${myGun ? ' my-gun' : ''}"${wt.attrs}>
            ${myGun ? '<span class="my-gun-tag">Your seat</span>' : ''}
            <div class="wpn-head">
              <span class="wpn-name-static">${esc(wd.name)}${count}${wd.personalScale ? ' <span class="wpn-scale-tag" title="This weapon\'s whole profile uses personal scale, not planetary scale: its damage is a tenth of what the same number means on a ship weapon.">personal scale</span>' : ''}</span>
              <button class="wpn-attack" data-dice-ability="${abil}" data-dice-prof="${prof}" data-dice-adv="${adv}" data-dice-note="${esc(note)}" data-dice-label="${esc(wd.name)} (${esc(v.name)})" data-dice-context="combat" data-dice-sfx="${weaponSfx(wd, true)}"${attackAttrs(derived, wd, sk ? sk.name : 'Gunnery', wd.personalScale ? 'personal' : 'vehicle')} title="Send ${abil} ability + ${prof} proficiency (${esc(sk ? sk.name : 'Gunnery')}) to the dice pool">attack</button>
              ${wt.chev}
            </div>
            ${choices ? `<label class="veh-option">Fitted weapon
              <select data-veh-choice="${esc(group)}" ${ref}>${choices.map(ch =>
                `<option value="${ch.index}"${ch.index === (v.weapons || []).indexOf(w) ? ' selected' : ''}>${esc(ch.label)}</option>`).join('')}</select>
              <span class="veh-option-note">one of ${choices.length}</span></label>` : ''}
            <div class="card-summary wpn-summary">${esc(sk ? sk.name : 'Gunnery')} &middot; Dmg ${vDmg} &middot; Crit ${wd.crit ?? '-'} &middot; ${esc(wd.range || '-')} &middot; ${esc(arcs)}</div>
            <div class="card-detail">
              <div class="wpn-grid">
                <div class="wpn-field"><label>Skill</label><div class="wpn-val">${esc(sk ? sk.name : 'Gunnery')}</div></div>
                <div class="wpn-field"><label>Damage</label><div class="wpn-val">${vDmg}</div></div>
                <div class="wpn-field"><label>Crit</label><div class="wpn-val">${wd.crit ?? '-'}</div></div>
                <div class="wpn-field"><label>Range</label><div class="wpn-val">${esc(wd.range || '-')}</div></div>
              </div>
              <div class="wpn-grid wpn-grid-veh2">
                <div class="wpn-field"><label>Firing Arc</label><div class="wpn-val">${esc(arcs)}</div></div>
                <div class="wpn-field"><label>Mount</label><div class="wpn-val">${esc(loc || '-')}</div></div>
                <div class="wpn-field"><label>Qualities</label><div class="wpn-val wpn-quals">${quals}</div></div>
              </div>
            </div>
          </div>`;
      }).join('');

      const hyper = v.hyperdrivePrimary
        ? `Class ${v.hyperdrivePrimary}${v.hyperdriveBackup ? '/Backup ' + v.hyperdriveBackup : ''}`
        : 'None';

      // Damage control: hull trauma and system strain taken, each with a meter
      // of what is left. Damage dims and flickers the shields on the
      // schematic and sets it sparking; past either threshold an alarm says
      // what that means. (A ship can go one point past; that is all the rules
      // need to know.)
      const HT = Number(v.hullTrauma) || 0, SS = Number(v.systemStrain) || 0;
      const ht = Math.max(0, Math.min(HT + 1, entry.htCur || 0));
      const ss = Math.max(0, Math.min(SS + 1, entry.ssCur || 0));
      const htOut = HT > 0 && ht > HT, ssOut = SS > 0 && ss > SS;
      const worst = Math.max(HT ? ht / HT : 0, SS ? ss / SS : 0);
      const dmgCls = (htOut || ssOut) ? ' dmg-3' : worst >= 0.5 ? ' dmg-2' : (ht || ss) ? ' dmg-1' : '';
      const dmgRow = (key, label, cur, max, color) => max ? `
            <div class="ship-dmg-row">
              <span class="ship-dmg-lbl">${label}</span>
              <button class="track-btn" data-ship-dmg="${key}" data-d="-1" ${ref} aria-label="repair ${label.toLowerCase()}">&minus;</button>
              <span class="ship-dmg-val${cur > max ? ' over' : ''}">${cur}<span class="track-max"> / ${max}</span></span>
              <button class="track-btn" data-ship-dmg="${key}" data-d="1" ${ref} aria-label="take ${label.toLowerCase()}">+</button>
              <div class="track-bar track-segs${max > 24 ? ' dense' : ''}" style="--n:${max};--seg:${color}" role="img" aria-label="${cur} of ${max} ${label.toLowerCase()} taken"><div class="track-fill" style="width:${Math.max(0, max - cur) / max * 100}%"></div></div>
            </div>` : '';
      const damageHtml = (HT || SS) ? `
          <div class="ship-dmg">
            ${dmgRow('ht', 'Hull trauma', ht, HT, '#d6493a')}
            ${dmgRow('ss', 'System strain', ss, SS, '#e0a93a')}
            ${htOut ? '<div class="ship-alert breach" role="alert"><b>Hull breach</b>' + rl('shipcombat') + ' Hull trauma is past the threshold: the ship is crippled and the crew should get clear.</div>' : ''}
            ${ssOut ? '<div class="ship-alert systems" role="alert"><b>Systems failing</b>' + rl('shipcombat') + ' System strain is past the threshold: speed drops to 0 and most systems go dark until repaired.</div>' : ''}
          </div>` : '';

      // Angling the deflectors: only ships with defense to move get the controls.
      const sh = shipShields(v, entry);
      const moved = SHIELD_ZONES.map(([label], i) => sh.cur[i] - sh.base[i] ? `${label} ${sh.cur[i] > sh.base[i] ? '+' : '&minus;'}${Math.abs(sh.cur[i] - sh.base[i])}` : '').filter(Boolean);
      const shieldCtl = sh.total > 0 ? `
              <div class="ship-shield-ctl">
                <div class="ship-shield-state${sh.angled ? ' angled' : ''}">${sh.angled ? 'Shields angled: ' + moved.join(', ') : 'Shields at factory setting'}</div>
                <div class="ship-shield-hint"><span data-shield-hint>Tap a shield to draw a point from it, then the shield to send it to.</span>${rl('deflectors')}</div>
                ${sh.angled ? `<button type="button" class="btn btn-sm ship-shield-reset" data-ship-shield-reset ${ref}>Reset shields</button>` : ''}
              </div>` : '';

      // Damage report: the Critical Hits the ship is suffering (entry.crits,
      // [{id, roll}]), with what each does and the Mechanics check that
      // repairs it. Each one held adds +10 to the next roll, as does any extra
      // set for a weapon (entry.critMod). Their names also show on the closed
      // card, under the damage meters.
      const hits = (Array.isArray(entry.crits) ? entry.crits : []).filter(c => c && c.id && c.roll > 0);
      const hitRow = c => (SW.criticalHits || []).find(r => c.roll >= r.min && c.roll <= r.max) || { name: 'Unknown result', effect: '', sev: 1 };
      const SEV = ['None', 'Easy', 'Average', 'Hard', 'Daunting'];
      const hitMod = Math.max(0, Math.min(100, Number(entry.critMod) || 0));
      const hitBonus = hits.length * 10 + hitMod;
      const hitList = hits.slice().reverse().map(c => {
        const r = hitRow(c);
        return `
            <div class="crit-item sev-${r.sev}">
              <div class="crit-head">
                <span class="crit-roll" title="Roll result">${c.roll}</span>
                <span class="crit-name">${esc(r.name)}</span>
                ${r.sev ? `<span class="crit-sev" title="Repair: ${SEV[r.sev]} Mechanics check">${'<i class="crit-die"></i>'.repeat(r.sev)}<span class="crit-sev-name">${SEV[r.sev]}</span></span>` : ''}
              </div>
              <div class="crit-effect">${esc(r.effect)}</div>
              <div class="crit-foot"><span class="crit-heal-note">${r.sev ? `Repairs with ${r.sev <= 2 ? 'an' : 'a'} ${SEV[r.sev]} Mechanics check` : 'Nothing left to repair'}</span>
                <button type="button" class="btn btn-secondary btn-sm" data-ship-crit="fix" data-id="${esc(c.id)}" ${ref}>${r.sev ? 'Repaired' : 'Remove'}</button></div>
            </div>`;
      }).join('');
      const hitNames = hits.map(c => hitRow(c).name);
      const hitsBrief = hits.length ? `
          <div class="ship-hits-brief" role="status"><b>${hits.length} Critical Hit${hits.length === 1 ? '' : 's'}</b> ${esc(hitNames.join(', '))}</div>` : '';
      const reportHtml = `
          <div class="sveh-sec ship-report">
            <div class="sveh-weapons-title">Damage report ${rl('shipcombat')}</div>
            ${hitList ? `<div class="crit-list">${hitList}</div>` : '<div class="ship-report-ok">All systems nominal. No Critical Hits.</div>'}
            <div class="crit-ctl">
              <button type="button" class="btn btn-primary btn-sm" data-ship-crit="roll" ${ref}>Roll Critical Hit <span class="crit-plus">d100 +${hitBonus}</span></button>
              <span class="crit-mod"><span class="crit-mod-lbl">Extra</span>
                <button type="button" class="track-btn" data-ship-crit="mod" data-d="-10" ${ref} aria-label="less extra">&minus;</button>
                <span class="crit-mod-val">+${hitMod}</span>
                <button type="button" class="track-btn" data-ship-crit="mod" data-d="10" ${ref} aria-label="more extra">+</button></span>
              <span class="crit-manual"><input type="number" class="contact-input crit-input" min="1" max="300" inputmode="numeric" placeholder="Result" aria-label="Enter a rolled result" data-ship-crit-in>
                <button type="button" class="btn btn-secondary btn-sm" data-ship-crit="add" ${ref}>Add</button></span>
            </div>
            <div class="crit-note">Each Critical Hit still held adds +10 to the next roll. Use Extra for a weapon's bonus. Effects are not applied to the stats above: adjust shields, speed or strain as the result says.</div>
          </div>`;

      // Crew stations: who sits where (entry.crew, names keyed by station).
      // A gunner seat for each weapon mounted, shield controls when there is
      // defense to move, a navigator when there is a hyperdrive.
      const crew = (entry.crew && typeof entry.crew === 'object') ? entry.crew : {};
      const me = String((opts && opts.me) || '').trim().toLowerCase();
      const stations = [['pilot', 'Pilot']];
      if (!v.singlePilot) stations.push(['copilot', 'Co-pilot']);
      // Two seats on the same weapon (a freighter's dorsal and ventral
      // turrets) are told apart by where each is mounted.
      const mounts = Engine.activeVehicleMounts(v, entry);
      const gunName = w => (vwMap[w.key] && vwMap[w.key].name) || w.key;
      mounts.forEach(({ mount: w, index }) => {
        const twin = mounts.filter(m => gunName(m.mount) === gunName(w)).length > 1 && w.location && w.location !== 'Unspecified';
        stations.push(['gun' + index, 'Gunner &middot; ' + (twin ? esc(w.location) + ' ' : '') + esc(gunName(w)) + (w.count > 1 ? ` &times;${w.count}` : '')]);
      });
      if (shipShields(v, entry).total > 0) stations.push(['shields', 'Shield controls']);
      if (v.hyperdrivePrimary > 0) stations.push(['nav', 'Navigator']);
      stations.push(['engineer', 'Engineer']);
      const listId = 'crew-names-' + String(entry.id || entry.key).replace(/[^A-Za-z0-9_-]/g, '');
      const names = [...new Set([(opts && opts.me) || '', ...((opts && opts.names) || [])].map(n => String(n || '').trim()).filter(Boolean))];
      // On a shared ship a seat is picked from the table: a player, or a
      // companion someone shared. Elsewhere it is a name typed in.
      const seatPick = (k, label) => {
        const now = String(shr.crew[k] || '');
        const opt = (val, text) => `<option value="${esc(val)}"${val === now ? ' selected' : ''}>${esc(text)}</option>`;
        const known = (shr.options || []).some(o => o.value === now);
        return `<label class="crew-st${k.startsWith('gun') ? ' gun' : ''}${now === 'pc:' + shr.me ? ' you' : ''}"><span class="crew-role">${label}</span>
          <select class="contact-input crew-in" data-seat="${k}" ${ref}>${opt('', 'Empty')}${(shr.options || []).map(o => opt(o.value, o.label)).join('')}${now && !known ? opt(now, 'Someone who left') : ''}</select></label>`;
      };
      const crewHtml = `
          <div class="sveh-sec ship-crew">
            <div class="sveh-weapons-title">Crew stations</div>
            <div class="crew-grid">${stations.map(([k, label]) => {
              if (shr) return seatPick(k, label);
              const who = typeof crew[k] === 'string' ? crew[k] : '';
              return `<label class="crew-st${k.startsWith('gun') ? ' gun' : ''}${who && who.trim().toLowerCase() === me ? ' you' : ''}"><span class="crew-role">${label}</span>
                <input class="contact-input crew-in" data-crew="${k}" ${ref} list="${listId}" maxlength="40" placeholder="Empty" value="${esc(who)}" autocomplete="off"></label>`;
            }).join('')}</div>
            ${shr ? `<div class="crit-note">${shr.mine ? 'Anyone at the table can take an empty seat or leave their own. As the owner, you can move anyone.' : 'Take an empty seat, or leave your own. Only the owner moves someone else. Your own skills are used for any roll you make from this ship.'}</div>` : `<datalist id="${listId}">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist>`}
            <div class="crit-note">Who mans each station. Everyone aboard takes their own turn: the pilot flies, each gunner fires the weapon at their seat, the engineer handles damage control.${(() => {
              // More gun seats than the crew line has gunners for (the LAAT/i
              // mounts six weapons but carries three to five gunners).
              const cs = crewSize(v.crew);
              const guns = mounts.length;
              if (!cs || !guns || guns <= cs.ghi) return '';
              return cs.ghi
                ? ` This ship mounts ${guns} weapons but its crew has ${cs.glo === cs.ghi ? cs.ghi : cs.glo + ' to ' + cs.ghi} gunner${cs.ghi === 1 ? '' : 's'}, so not every gun is manned at once. Anyone aboard, the pilot included, can fire a weapon with their action.`
                : ` Its crew has no dedicated gunners: the pilot or another crew member fires a weapon with their action.`;
            })()}</div>
          </div>`;

      // What each seat can do this turn (ShipPlan), opening on the seat the
      // character sits in.
      let mySeat = '';
      for (const [k] of stations) {
        const who = shr ? String(shr.crew[k] || '') : (typeof crew[k] === 'string' ? crew[k].trim().toLowerCase() : '');
        if (who && (shr ? who === 'pc:' + shr.me : who === me)) { mySeat = k; break; }
      }
      const turnHtml = shipTurnHtml({ shipId, ref, v, entry, chars, ranks, derived, mounts, vwMap, ss, ht, mySeat, hasShields: sh.total > 0 });

      return `
        <div class="sveh-card${tg.cls}${dmgCls}${htOut ? ' ht-out' : ''}${ssOut ? ' ss-out' : ''}"${tg.attrs}>
          <div class="sveh-card-head">
            <div>
              <span class="sveh-card-name">${esc(displayName)}</span>
              ${displayName !== v.name ? `<span class="sveh-card-model">${esc(v.name)}</span>` : ''}
            </div>
            <span class="sveh-card-type">${esc(v.hullClass || v.type || '')}</span>
            ${v.homebrew ? `<span class="hb-badge" title="${esc(v.homebrew_source || 'Homebrew')}">Homebrew</span>` : ''}
            ${entry.purchased ? '' : '<span class="sheet-eq-free">(not purchased)</span>'}
            ${tg.chev}
          </div>
          <div class="sveh-primary-stats">
            <div class="sveh-stat"><span>Sil</span><strong>${v.silhouette ?? '-'}</strong></div>
            <div class="sveh-stat"><span>Spd</span><strong>${v.speed ?? '-'}</strong></div>
            <div class="sveh-stat"><span>Hdl</span><strong>${v.handling ?? '-'}</strong></div>
            <div class="sveh-stat"><span>Armor</span><strong>${v.armor ?? '-'}</strong></div>
            <div class="sveh-stat"><span>HT</span><strong>${v.hullTrauma ?? '-'}</strong></div>
            <div class="sveh-stat"><span>SS</span><strong>${v.systemStrain ?? '-'}</strong></div>
          </div>
          ${damageHtml}
          ${hitsBrief}
          <div class="card-detail">
          ${turnHtml}
          ${reportHtml}
          <div class="sveh-lower">
            <div class="sveh-arc" data-no-toggle>${shipSchematic(v, entry, ref)}${shieldCtl}</div>
            <div class="sveh-details">
              ${v.hyperdrivePrimary ? `<div class="sveh-detail-row"><span>Hyperdrive</span><strong>${esc(hyper)}</strong></div>` : ''}
              ${v.navicomputer ? '<div class="sveh-detail-row"><span>NaviComp</span><strong>Yes</strong></div>' : ''}
              <div class="sveh-detail-row"><span>Sensors</span><strong>${esc(v.sensorRange || '-')}</strong></div>
              <div class="sveh-detail-row"><span>Crew</span><strong>${esc(v.crew || '-')}${crewSizeText(v.crew) ? `<span class="crew-size">${crewSizeText(v.crew)}</span>` : ''}</strong></div>
              ${v.passengers ? `<div class="sveh-detail-row"><span>Passengers</span><strong>${v.passengers}</strong></div>` : ''}
              <div class="sveh-detail-row"><span>Cargo</span><strong>${v.encumbranceCapacity} enc.</strong></div>
              ${v.consumables ? `<div class="sveh-detail-row"><span>Consumables</span><strong>${esc(v.consumables)}</strong></div>` : ''}
              <div class="sveh-detail-row"><span>HP</span><strong>${v.hp ?? 0}</strong></div>
              <div class="sveh-detail-row"><span>Price</span><strong>${typeof v.price === 'number' ? CREDIT_ICON : ''}${cr(v.price)}</strong></div>
            </div>
          </div>
          ${crewHtml}
          ${(v.baseMods || []).length
            ? `<div class="sveh-mods"><div class="sveh-weapons-title">Special Features</div>
               ${v.baseMods.map(m => `<p>${esc(m)}</p>`).join('')}</div>`
            : ''}
          ${wRows ? `<div class="sveh-weapons"><div class="sveh-weapons-title">Weapons</div><div class="wpn-cards">${wRows}</div></div>` : ''}
          ${opts && opts.notesHtml != null ? opts.notesHtml : (entry.notes ? `<div class="sveh-notes">${esc(entry.notes)}</div>` : '')}
          </div>
        </div>`;
  }

  // Names to offer for crew stations: the character, then companions and
  // contacts.
  function crewNames(state) {
    const comp = (state.companions || []).map(r => r.nickname || ((Engine.getGear(r.itemKey) || {}).name) || '');
    const cont = (state.contacts || []).map(c => c.name || '');
    return { me: (state.name || '').trim(), names: comp.concat(cont) };
  }
  function vehicleBlock(state, derived) {
    // The sheet shows the merged fleet: creation ships still held plus ships
    // bought during play (those are always owned outright, never "borrowed").
    const fleet = Engine.mergedFleet(state).filter(e => e.key);
    if (!fleet.length) return '';
    const chars = (derived && derived.characteristics) || state.characteristics || {};
    const ranks = (derived && derived.skill_ranks) || {};
    const crewOpts = crewNames(state);
    const cards = fleet.map(entry => {
      const v = Engine.getVehicle(entry.key);
      return v ? vehicleCardHtml(entry, v, chars, ranks, derived, crewOpts) : '';
    }).join('');

    return `
      <div class="sheet-panel" style="grid-column:1/-1">
        <div class="sheet-panel-title">Hangar ${rl('shipcombat')}</div>
        <div class="sveh-cards">${cards}</div>
      </div>`;
  }

  function mechanicLine(state) {
    const mech = Engine.activeMechanic(state);
    const parts = [];
    if (mech === 'obligation' && state.obligation.type) {
      parts.push(`Obligation: <strong>${esc(state.obligation.type)} (${state.obligation.magnitude})</strong>`);
    } else if (mech === 'duty' && state.duty.type) {
      const def = state.duty.deficit || 0;
      parts.push(`Duty: <strong>${esc(state.duty.type)}${state.duty.base != null ? ` (starting: ${state.duty.base - def})` : def ? ` (deficit: ${def})` : ''}</strong>`);
    } else if (mech === 'morality') {
      if (state.morality.strength) parts.push(`Strength: <strong>${esc(state.morality.strength)}</strong>`);
      if (state.morality.weakness) parts.push(`Weakness: <strong>${esc(state.morality.weakness)}</strong>`);
      parts.push(`Morality: <strong>${state.morality.score}</strong>`);
    }
    // Morality tracked alongside another mechanic, or recorded by a Force and
    // Destiny character.
    if (mech !== 'morality' && (Engine.moralityAlongside(state) || state.game === 'fad' && (state.morality.strength || state.morality.weakness))) {
      const pair = state.morality.strength || state.morality.weakness ? ` (${esc(state.morality.strength || '?')} / ${esc(state.morality.weakness || '?')})` : '';
      parts.push(`Morality: <strong>${state.morality.score}</strong>${pair}`);
    }
    return parts.join('<br>');
  }

  function esc(s) {
    return (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // What a roll button hands the dice tray besides dice: the talents that
  // could change this check (Engine.checkOptions) and, for an attack, the
  // weapon's damage profile. Read off the derived character the sheet is
  // drawing, so a GM looking at a player's sheet gets that player's talents.
  function optsAttr(derived, skillName, ctx) {
    if (!derived || !Engine.checkOptions) return '';
    const o = Engine.checkOptions(derived, skillName, ctx);
    return o.opts.length || o.info.length ? ` data-dice-opts="${esc(JSON.stringify(o))}"` : '';
  }
  // One skill's check as the skills panel hands it to the tray: its dice,
  // the boost and Advantage that always come with it, what gear adds, and
  // the talents that could change it. For a check the GM calls for
  // (app/calls.js), whichever tab the player is on.
  function skillSeed(state, derived, skillName) {
    const sk = findSkill(skillName);
    if (!sk || !derived) return null;
    const chars = derived.characteristics || (state && state.characteristics) || {};
    const useChar = (derived.skill_char_overrides || {})[sk.key] || sk.characteristic.toLowerCase();
    const c = Math.max(0, chars[useChar] || 0), r = Math.max(0, (derived.skill_ranks || {})[sk.key] || 0);
    const prof = Math.min(c, r), abil = Math.max(c, r) - prof;
    const o = Engine.checkOptions ? Engine.checkOptions(derived, sk.name, { seeded: true }) : null;
    return { name: sk.name, abil, prof, boost: (derived.skill_boost_added || {})[sk.key] || 0, adv: (derived.skill_auto_advantage || {})[sk.key] || 0,
      note: gearRollNote(derived, sk.key, useChar), opts: o && (o.opts.length || o.info.length) ? o : null };
  }
  function hitAttr(derived, weapon, ctx) {
    const p = Engine.attackProfile ? Engine.attackProfile(derived, weapon, ctx) : null;
    return p ? ` data-dice-hit="${esc(JSON.stringify(p))}"` : '';
  }
  function attackAttrs(derived, weapon, skillName, scale) {
    const ctx = { combat: true, scale };
    return optsAttr(derived, skillName, ctx) + hitAttr(derived, weapon, ctx);
  }

  // A tappable weapon-quality chip. The wizard binds initTipListeners on the
  // sheet root, so data-tip-type="quality" pops out the quality description on
  // tap. `q` is a {key, name, count} entry; the name is resolved from the
  // qualities table so vehicle weapons (which store only a key) still label.
  function qualChip(q) {
    const qd = SW.weaponQualities && SW.weaponQualities[q.key];
    const nm = (qd && qd.name) || q.name || q.key;
    return `<span class="qual-chip" data-tip-type="quality" data-tip-name="${esc(q.key || nm)}">${esc(nm)}${q.count ? ' ' + q.count : ''}</span>`;
  }
  // A book line of qualities ("Blast 2, Vicious 3 (droids only)") as the
  // [key, rating] pairs an attack profile carries.
  function qualsFromText(qs) {
    const Q = SW.weaponQualities || {};
    const norm = s => String(s).toLowerCase().replace(/[^a-z]/g, '');
    const out = [];
    for (const raw of String(qs || '').split(/,/)) {
      const m = raw.trim().match(/^([A-Za-z][A-Za-z\s-]*?)\s*(\d+)?\s*(\(droids? only\))?$/i);
      if (!m) continue;
      const want = norm(m[1]) + (m[3] ? 'droid' : '');
      const key = Object.keys(Q).find(k => norm(k) === want || norm(Q[k].name) === want);
      if (key) out.push([key, m[2] ? +m[2] : 0]);
    }
    return out;
  }
  function qualChips(list) {
    const chips = (list || []).map(qualChip).join('');
    return chips || '<span class="wpn-none">None</span>';
  }

  // Attributes that make an item's name tappable for its description, through
  // the same pop-out as qualities and skills. Carries "category:key" rather
  // than the name, because names repeat across the catalogue and a customised
  // item is an instance only its key identifies.
  function itemTip(cat, key) {
    return ` data-tip-type="item" data-tip-name="${esc(cat + ':' + key)}"`;
  }

  return { bountyPuck, showBounty, BOUNTY_TERMS, HUD_PANELS, HUD_ICONS, hudOrder, setHudOrder, hudMarks, setHudMark, markHudPins, resetHud, DICE_ICON, CREDIT_ICON, critLookup, crawlContent, crawlDraft, render, renderSocial, renderMap, renderJobs, notesPreview, vehicleCardHtml, toggleCard, toggleBook, bookChip, sourceList, tuPick, turnRound, shipUi, setTalentTab, syncStickyStrip, cardToggle, itemDetail,
           route, jumpTrip, shipShields, crewNames, crewSize, crewSizeText, initSorted, mapScene, mapSideHtml, mapToolsHtml, mapBanner, mapPlaces, planetXY, worldFacts,
           memberCard, partyStripHtml, viewHtml, partyCard, safeFace, tableChart, tableInit, destinyBlock, initBlock, sessionBlock,
    gearBonusChip, companionStats, companionStatsHtml, cleanCompStats, readCompEditor, compEditing, companionKit, compKitOpen, compPool, skillSeed };
})();
