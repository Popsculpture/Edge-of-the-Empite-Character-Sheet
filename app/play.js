'use strict';

// Play-mode owned-goods tabs: Gear (equipment management), Fleet (ship
// management), and Companions (droid and beast management). These render the
// MERGED inventory (creation purchases overlaid with play-mode commerce) and
// never sell anything themselves: every mutation goes through the api
// callbacks the wizard passes in, so state, saving, and re-rendering stay in
// one place. Purchasing lives on the Market tab.
const Play = (() => {

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function fmtCr(n) {
    const neg = n < 0;
    const s = Math.abs(Math.round(n)).toLocaleString('en-US');
    return (neg ? '-' : '') + s;
  }
  function priceNum(item) { return typeof item.price === 'number' ? item.price : null; }
  function halfPrice(item) {
    const p = priceNum(item);
    return p === null ? 0 : Math.floor(p / 2);
  }
  function statChip(label, val) {
    return `<span class="eq-stat"><i>${label}</i>${val}</span>`;
  }
  function dmgDisplay(w) {
    if (w.damageText) return w.damageText;
    if (w.damage === '' || w.damage === null || w.damage === undefined) return '-';
    return w.damageType === 'add' ? '+' + w.damage : '' + w.damage;
  }

  // Where an item is, as one switch: Stowed, Carried or Equipped. Gear that
  // cannot be worn gets the first two; an implant is Installed or not.
  function placeSwitch(row) {
    const { cat, key } = row;
    const at = row.implant ? (row.installed ? 'equipped' : 'carried') : row.place;
    const opt = (place, label, title) =>
      `<button type="button" class="pg-place-btn${at === place ? ' on' : ''}" data-pg-place="${place}" data-cat="${cat}" data-key="${esc(key)}" aria-pressed="${at === place}" title="${esc(title)}">${label}</button>`;
    if (row.implant) {
      return `<div class="pg-place" role="group" aria-label="Is this implant installed?">
        ${opt('carried', 'Not installed', 'Owned but not fitted. It does nothing until it is installed')}
        ${opt('equipped', 'Installed', 'Fitted to your body. Its bonuses apply and it fills an implant slot')}</div>`;
    }
    return `<div class="pg-place" role="group" aria-label="Where this item is">
      ${opt('stowed', 'Stowed', 'Left on the ship or at home. It weighs nothing, and you do not have it with you')}
      ${opt('carried', 'Carried', 'On you, in a pack or a holster. It counts toward encumbrance')}
      ${GearPlan.canEquip(cat, row.item) ? opt('equipped', 'Equipped', cat === 'armor'
        ? 'Worn. Its soak and defense apply, and it counts 3 less toward encumbrance'
        : 'In hand or worn, ready to use. It counts toward encumbrance') : ''}</div>`;
  }
  // On HUD, as one of the character's lightsaber switches (sabers.js).
  function hudToggle(row, state) {
    const on = row.line.show !== false;
    return `<span class="pg-hud${on ? ' on' : ''}" title="Show this item on your HUD and character sheet"><span aria-hidden="true">On HUD</span>${Sabers.switchHtml(state, {
      on, label: `On HUD: ${row.item.name}`, attrs: `data-pg-act="show" data-cat="${row.cat}" data-key="${esc(row.key)}"` })}</span>`;
  }

  function itemStats(cat, it) {
    if (cat === 'weapon') {
      const quals = (it.qualities || []).map(q =>
        `<span class="qual-chip" data-tip-type="quality" data-tip-name="${esc(q.key)}">${esc(q.name)}${q.count ? ' ' + q.count : ''}</span>`).join('');
      return `
        ${statChip('Dmg', dmgDisplay(it))}
        ${statChip('Crit', it.crit ?? '-')}
        ${statChip('Range', it.range || '-')}
        ${statChip('Enc', it.encumbrance ?? '-')}
        <span class="eq-skill">${esc(it.skill || '')}</span>
        ${quals ? `<div class="eq-quals">${quals}</div>` : ''}`;
    }
    if (cat === 'armor') {
      // Armor can carry qualities too, once something like a cortosis weave
      // or a superior customization has been fitted.
      const quals = (it.qualities || []).map(q =>
        `<span class="qual-chip" data-tip-type="quality" data-tip-name="${esc(q.key)}">${esc(q.name)}${q.count ? ' ' + q.count : ''}</span>`).join('');
      return `
        ${statChip('Soak', '+' + (it.soak ?? 0))}
        ${statChip('Def', '+' + (it.defense ?? 0))}
        ${statChip('Enc', it.encumbrance ?? '-')}
        ${quals ? `<div class="eq-quals">${quals}</div>` : ''}`;
    }
    return `
      ${statChip('Enc', it.encumbrance ?? '-')}
      ${it.type ? `<span class="eq-skill">${esc(it.type)}</span>` : ''}`;
  }

  // One owned item as a card. row comes from GearPlan.items(); extra is a
  // strip of HTML under the stats (an implant's effects).
  function gearRow(row, ctx, extra) {
    const { cat, key, line } = row, it = row.item;
    const nick = cat === 'weapon'
      ? `<input class="pg-nickname" data-pg-nick data-cat="weapon" data-key="${esc(key)}"
           value="${esc(line.nickname || '')}" placeholder="${esc(it.name)}" maxlength="60" spellcheck="false">`
      : `<span class="pg-name">${esc(it.name)}</span>`;
    // Each row is a card: tap its empty space or chevron to swap the stat
    // chips for the item's full stats and description. Open/closed is the
    // same view state the sheet's cards use, so it survives the re-render
    // every flag, sale or nickname edit causes.
    const tg = Sheet.cardToggle('pg:' + cat + ':' + key, { inner: true });
    return `
      <div class="pg-row pg-card${tg.cls}"${tg.attrs} data-pg-id="${esc(row.id)}">
        <div class="pg-row-main">
          <div class="pg-row-head">
            ${nick}
            ${cat === 'weapon' && line.nickname ? `<span class="pg-realname">${esc(it.name)}</span>` : ''}
            ${it.restricted ? '<span class="r-badge" title="Restricted - normally requires GM approval">R</span>' : ''}
            ${line.qty > 1 ? `<span class="eq-owned">&times;${line.qty}</span>` : ''}
            ${line.free ? '<span class="cart-free">FREE</span>' : ''}
            ${it.juryRig ? `<span class="pf-tag" title="${esc(it.juryRig)}">Jury Rigged</span>` : ''}
            ${it.crafted ? '<span class="pf-tag">Crafted</span>' : ''}
            ${tg.chev}
          </div>
          <div class="eq-stats card-summary">${itemStats(cat, it)}</div>
          ${extra || ''}
        </div>
        <div class="pg-row-ctl${(cat === 'weapon' || cat === 'armor') && (it.hp || 0) > 0 ? ' has-hp' : ''}">
          ${placeSwitch(row)}
          ${hudToggle(row, ctx.state)}
          ${(cat === 'weapon' || cat === 'armor') && (it.hp || 0) > 0 ? `
            <button class="btn btn-secondary btn-sm" data-pg-act="attach" data-cat="${cat}" data-key="${esc(key)}"
              title="Fit and modify attachments">HP ${Engine.hardPointsFree(it)}/${it.hp}</button>` : ''}
        </div>
        ${Sheet.itemDetail(cat, it, 'row-detail')}
      </div>
      ${ctx.attachFor === key && cat !== 'gear' ? attachPanelHtml(cat, key, it, ctx.api, ctx.state) : ''}`;
  }

  // Everything bolted onto one specific weapon or suit, and the bench for
  // adding more. Only shown for the item the player opened.
  // Jury Rigged and crafted options are customization that does not spend hard
  // points, so they sit in the same bench as the attachments rather than off on
  // the Talents tab where the item they change is nowhere in sight.
  function juryPanelHtml(cat, key, it, api, state) {
    const rank = api.juryRanks();
    if (!rank) return '';
    const slots = (state.juryRigged || []).slice(0, rank);
    const used  = slots.filter(e => e && e.key && e.effect).length;
    const mine  = slots.filter(e => e && e.key === key && e.cat === cat && e.effect).map(e => e.effect);
    const free  = rank - used;
    const rows = Object.keys(Engine.JURY_EFFECTS)
      .filter(fx => Engine.JURY_EFFECTS[fx].cats.includes(cat))
      .map(fx => {
        const spec = Engine.JURY_EFFECTS[fx];
        const on = mine.includes(fx);
        return `<li class="att-mod att-mod-${on ? 'done' : 'open'}">
          <span>${esc(spec.label)}${spec.noteOnly ? ' <em>(note only)</em>' : ''}</span>
          <span class="att-mod-acts">
            <button class="btn ${on ? 'btn-secondary' : 'btn-primary'} btn-sm"
              data-jury-fx="${esc(fx)}" data-jury-on="${on ? '1' : '0'}"
              ${!on && free <= 0 ? 'disabled title="No Jury Rigged ranks left"' : ''}>${on ? 'Remove' : 'Apply'}</button>
          </span>
        </li>`;
      }).join('');
    return `
      <div class="att-fitted att-jury">
        <div class="att-fitted-head"><strong>Jury Rigged</strong>
          <span class="pf-tag">${used} of ${rank} rank${rank === 1 ? '' : 's'} used</span></div>
        <div class="att-base">One permanent tweak per rank, on a weapon or suit you own. It costs no hard
          points. Point a rank somewhere else at any time if the item is lost.</div>
        <ul class="att-mods">${rows}</ul>
      </div>`;
  }

  // Options baked in when the item was built. They cannot be changed now, but
  // this is where a player looks to see what the thing actually is.
  function craftedPanelHtml(it) {
    const opts = it.craftOptions || [];
    if (!opts.length) return '';
    const rows = opts.map(o => `<li class="att-mod att-mod-done">
      <span><strong>${esc(o.name)}</strong>${o.text ? ' &middot; ' + esc(o.text) : ''}</span>
      <em>${o.kind === 'flaw' ? 'flaw' : 'improvement'}</em>
    </li>`).join('');
    return `
      <div class="att-fitted att-crafted">
        <div class="att-fitted-head"><strong>Built in</strong>
          <span class="pf-tag">${opts.length} from crafting</span></div>
        <div class="att-base">Chosen while this item was being made, and part of it now.</div>
        <ul class="att-mods">${rows}</ul>
      </div>`;
  }

  function attachPanelHtml(cat, key, it, api, state) {
    const free = Engine.hardPointsFree(it);
    const fitted = (it.attachments || []).map((a, ai) => {
      const def = Engine.getAttachment(a.key);
      if (!def) return '';
      const installed = Object.values(a.mods || {}).reduce((x, y) => x + y, 0);
      const cost = Engine.modCost(installed, api.gearheadRanks());
      const opts = (def.mods || []).map((m, mi) => {
        const taken = (a.mods || {})[mi] || 0;
        const burned = (a.burned || {})[mi];
        const maxed = taken >= (m.count || 1);
        const state = burned ? 'burned' : maxed ? 'done' : 'open';
        return `<li class="att-mod att-mod-${state}">
          <span class="att-mod-n">${taken}/${m.count || 1}</span>
          <span>${esc(m.text)}</span>
          ${state === 'open' ? `<span class="att-mod-acts">
            <button class="btn btn-secondary btn-sm" data-att-act="roll" data-ai="${ai}" title="Roll the mod check">Roll</button>
            <button class="btn btn-secondary btn-sm" data-att-act="success" data-ai="${ai}" data-mi="${mi}">Installed</button>
            <button class="btn btn-secondary btn-sm" data-att-act="fail" data-ai="${ai}" data-mi="${mi}">Failed</button>
            <button class="btn btn-secondary btn-sm" data-att-act="despair" data-ai="${ai}" data-mi="${mi}" title="Failure showing despair wrecks the attachment">Despair</button>
          </span>` : burned ? '<em>burned out</em>' : '<em>installed</em>'}
        </li>`;
      }).join('');
      return `
        <div class="att-fitted">
          <div class="att-fitted-head"><strong>${esc(def.name)}</strong>
            <span class="pf-tag">${def.hp} HP</span>
            <button class="btn btn-secondary btn-sm att-remove" data-att-act="remove" data-ai="${ai}"
              title="Take it off and get its hard point${def.hp === 1 ? '' : 's'} back">Remove</button></div>
          ${Engine.attachmentSuits(cat, it, def) ? '' : `<div class="att-odd">Made for ${esc(def.fits.charAt(0).toLowerCase() + def.fits.slice(1))},
            not this ${cat === 'armor' ? 'armor' : 'weapon'}. It stays until you remove it.</div>`}
          <div class="att-base">${esc(def.base)}</div>
          ${def.mods && def.mods.length
            ? `<div class="att-mod-cost">Next mod: ${Engine.difficultyName(cost.difficulty)} Mechanics, ${Sheet.CREDIT_ICON}${fmtCr(cost.credits)}</div>
               ${opts.includes('att-mod-open') ? `<div class="att-mod-how">Tap Roll, then record how it went. The credits buy parts and are spent
                 win or lose. On a failure that option can never go on this ${esc(def.name)}; a failure with
                 Despair ruins the whole attachment. Each mod installed makes the next one 1 step harder and
                 100 credits dearer${api.gearheadRanks() ? '; your Gearhead halves the credits' : ''}.</div>` : ''}
               <ul class="att-mods">${opts}</ul>`
            : '<div class="att-mod-cost">No modification options.</div>'}
        </div>`;
    }).join('');

    // Only what this item can take is offered. What suits it but has no room
    // is listed without a button, so the player can see what removing
    // something would open up; the rest is only counted.
    const choices = Engine.attachmentChoices(cat, it);
    const thing = cat === 'armor' ? 'armor' : 'weapon';
    const waiting = choices.waiting.map(w => `
        <div class="att-avail att-wait">
          <div class="att-avail-main">
            <div class="att-avail-name">${esc(w.def.name)}
              ${w.def.restricted ? '<span class="r-badge">R</span>' : ''}
              <span class="pf-tag">${w.def.hp} HP</span></div>
            <div class="att-fits">${esc(w.why)}</div>
          </div>
        </div>`).join('');
    const avail = choices.fit
      .map(a => `
        <div class="att-avail">
          <div class="att-avail-main">
            <div class="att-avail-name">${esc(a.name)}
              ${a.restricted ? '<span class="r-badge">R</span>' : ''}
              <span class="pf-tag">${a.hp} HP</span></div>
            <div class="att-fits">${esc(a.fits)}</div>
            <div class="att-base">${esc(a.base)}</div>
            ${a.note ? `<div class="att-fits"><em>${esc(a.note)}</em></div>` : ''}
          </div>
          <div class="spick-buy">
            <div class="spick-cost">${Sheet.CREDIT_ICON}${fmtCr(a.price)}</div>
            <button class="btn btn-primary btn-sm" data-att-add="${esc(a.key)}">Fit</button>
          </div>
        </div>`).join('');

    return `
      <div class="att-panel" data-att-cat="${cat}" data-att-key="${esc(key)}">
        <div class="att-head">${esc(it.name)}: ${free} of ${it.hp} hard points free
          <button class="cart-x" data-att-act="close" title="Close">&times;</button></div>
        ${craftedPanelHtml(it)}
        ${fitted || '<div class="att-none">Nothing fitted yet.</div>'}
        ${juryPanelHtml(cat, key, it, api, state)}
        <details class="att-shop"${free > 0 ? ' open' : ''}>
          <summary>Fit something (${choices.fit.length} will fit)</summary>
          ${avail || `<div class="att-none">${choices.waiting.length
            ? 'Nothing more can go on as it stands. Remove something to make room.'
            : `No attachment in the catalog is made for this kind of ${thing}.`}</div>`}
          ${waiting ? `<div class="att-wait-head">Made for this ${thing}, but no room right now</div>${waiting}` : ''}
          ${choices.other ? `<div class="att-other">${choices.other} other${choices.other === 1 ? ' is' : 's are'} made for
            different kinds of ${thing} and ${choices.other === 1 ? 'is' : 'are'} not shown.</div>` : ''}
        </details>
      </div>`;
  }

  // Three little dice for a pool: yellow Proficiency, green Ability and
  // purple Difficulty, the same shapes the HUD draws.
  const DIE_P = '<svg class="die die-prof" viewBox="0 0 20 20" aria-hidden="true"><polygon points="19,10 14.5,2.2 5.5,2.2 1,10 5.5,17.8 14.5,17.8"/></svg>';
  const DIE_A = '<svg class="die die-ability" viewBox="0 0 20 20" aria-hidden="true"><polygon points="10,0.8 16.9,10 10,19.2 3.1,10"/></svg>';
  const DIE_D = '<svg class="die die-diff" viewBox="0 0 20 20" aria-hidden="true"><polygon points="10,0.8 16.9,10 10,19.2 3.1,10"/></svg>';
  const plural = (n, one, many) => `${n} ${n === 1 ? one : (many || one + 's')}`;

  // What the page remembers between redraws, for this visit only: which
  // loadout is open for changes, the two weapons picked in the two-weapon
  // panel, the card that just moved so it can be pointed out, and which of
  // Equipped, Carried and Stowed are folded away.
  const _ui = { loEdit: null, twsA: null, twsB: null, moved: null, fold: new Set() };

  const KIND = { weapon: 'Weapons', armor: 'Armor', gear: 'Gear' };
  function rowsHtml(rows, ctx) {
    let out = '', last = '';
    for (const r of rows) {
      if (r.cat !== last) { out += `<div class="pg-kind">${KIND[r.cat]}</div>`; last = r.cat; }
      out += gearRow(r, ctx);
    }
    return out;
  }
  // Equipped, Carried and Stowed each fold shut from their title, so a long
  // list can be put out of the way while another is being worked on.
  function placeSection(place, title, blurb, rows, empty, ctx) {
    const shut = _ui.fold.has(place) && rows.length > 0;
    return `
      <section class="cart-section pg-section pg-sec${shut ? ' shut' : ''}" data-pg-sec="${place}">
        <div class="pg-sec-head">
          <h3 class="pg-sec-title">${rows.length
            ? `<button type="button" class="pg-fold" data-pg-fold="${place}" aria-expanded="${!shut}" title="${shut ? 'Show' : 'Hide'} these items"><span class="fold-lbl">${title}</span><span class="pg-sec-n">${rows.length}</span><span class="pg-fold-chev" aria-hidden="true">&#9662;</span></button>`
            : `${title}<span class="pg-sec-n">0</span>`}</h3>
          <span class="pg-sec-blurb">${blurb}</span>
        </div>
        ${shut ? '' : rows.length ? rowsHtml(rows, ctx) : `<div class="pg-sec-empty">${empty}</div>`}
      </section>`;
  }

  // The four words the page runs on, said once at the top.
  function legendHtml() {
    const item = (cls, name, text) => `<div class="pg-legend-item"><b class="pg-legend-${cls}">${name}</b><span>${text}</span></div>`;
    return `
      <div class="pg-legend">
        ${item('equipped', 'Equipped', 'In hand or worn, ready to use. Counts toward encumbrance.')}
        ${item('carried', 'Carried', 'On you, in a pack or holster. Counts toward encumbrance.')}
        ${item('stowed', 'Stowed', 'Left on the ship or at home. Weighs nothing.')}
        ${item('hud', 'On HUD', 'Shows the item on your HUD and sheet. Switch it off to tidy them.')}
      </div>`;
  }

  // Saved arrangements, each with the load it would put on the character,
  // so the weight of a switch is known before it is made.
  function loadoutPanel(state, d) {
    const list = Array.isArray(state.loadouts) ? state.loadouts : [];
    let anyOn = false;
    const chips = list.map(l => {
      const moves = GearPlan.changes(state, l);
      const on = moves.length === 0;
      if (on) anyOn = true;
      const L = GearPlan.load(state, d, GearPlan.arrangement(state, l));
      const open = _ui.loEdit === l.id;
      const tip = on ? 'Your gear is arranged this way now'
        : 'Moves ' + moves.slice(0, 8).map(m => m.name).join(', ') + (moves.length > 8 ? ' and more' : '');
      return `
        <div class="lo-chip${on ? ' on' : ''}${L.over ? ' over' : ''}">
          <button type="button" class="lo-use" data-lo="use" data-id="${esc(l.id)}"${on ? ' aria-current="true"' : ''} title="${esc(tip)}">
            <span class="lo-name">${esc(l.name)}</span>
            <span class="lo-meta">${on ? 'In use' : 'Moves ' + plural(moves.length, 'item')} &middot; <span class="lo-enc">${L.total} / ${L.limit}${L.over ? ' over' : ''}</span></span>
          </button>
          <button type="button" class="lo-more${open ? ' on' : ''}" data-lo="edit" data-id="${esc(l.id)}" aria-expanded="${open}" aria-label="Rename, update or delete ${esc(l.name)}" title="Rename, update or delete">&#8943;</button>
        </div>`;
    }).join('');
    const edit = list.find(l => l.id === _ui.loEdit);
    const editRow = edit ? `
        <div class="lo-edit">
          <input class="contact-input" data-lo-name maxlength="30" value="${esc(edit.name)}" aria-label="Loadout name" spellcheck="false">
          <button type="button" class="btn btn-secondary btn-sm" data-lo="rename" data-id="${esc(edit.id)}">Rename</button>
          <button type="button" class="btn btn-secondary btn-sm" data-lo="update" data-id="${esc(edit.id)}"${GearPlan.matches(state, edit) ? ' disabled title="It already matches your gear"' : ' title="Replace what this loadout holds with how your gear is arranged now"'}>Update to current gear</button>
          <button type="button" class="btn btn-secondary btn-sm lo-del" data-lo="delete" data-id="${esc(edit.id)}">Delete</button>
          <button type="button" class="btn btn-secondary btn-sm" data-lo="done">Done</button>
        </div>` : '';
    return `
      <section class="cart-section pg-section pg-panel lo-panel">
        <div class="pg-sec-head">
          <h3 class="pg-sec-title">Loadouts</h3>
          <span class="pg-sec-blurb">Save how your gear is arranged, then switch in one tap.</span>
        </div>
        ${list.length ? `<div class="lo-chips">${chips}</div>` : `<div class="pg-sec-empty">No loadouts yet. Arrange your gear the way you
          want it for a fight, name it and save it. Do the same for a quiet day in town, and you can swap between the two whenever the scene changes.</div>`}
        ${editRow}
        ${list.length && !anyOn ? '<div class="lo-unsaved">Your gear right now does not match a saved loadout.</div>' : ''}
        <div class="lo-save">
          <input class="contact-input" id="pg-lo-new" maxlength="30" placeholder="Name it: Combat, In town&hellip;" aria-label="Name for a new loadout" spellcheck="false">
          <button type="button" class="btn btn-primary btn-sm" data-lo="save">Save current gear</button>
        </div>
      </section>`;
  }

  // Encumbrance, with its working shown: what is carried, what the limit is
  // made of, what weighs the most, and what going over costs.
  function encPanel(L) {
    const pct = L.limit > 0 ? Math.min(100, Math.round(L.total / L.limit * 100)) : (L.total ? 100 : 0);
    const status = L.over ? `Over by ${L.excess}` : L.spare === 0 ? 'At your limit' : `${L.spare} to spare`;
    const limitParts = ['5', `Brawn ${L.brawn}`].concat(L.bonus.map(b => `${esc(b.name)} ${b.amount}`));
    const carried = ['weapon', 'armor', 'gear'].filter(c => L.byCat[c] > 0).map(c => `${KIND[c]} ${L.byCat[c]}`);
    const heavy = L.heaviest.map(r => `<span class="enc-chip">${esc(r.name)}${r.qty > 1 ? ' &times;' + r.qty : ''} <b>${r.total}</b></span>`).join('');
    const cost = L.over
      ? `<div class="cart-note cart-note-warn enc-cost"><strong>Encumbered.</strong> Add ${plural(L.excess, 'Setback die', 'Setback dice')} to every Brawn and Agility check.${L.noFree
          ? ' You are over by your Brawn or more, so you also lose your free maneuver: every maneuver costs 2 strain.' : ''}
          Set something to Stowed, or switch loadout, to get back under.</div>`
      : `<div class="enc-cost">Go over and every point over adds a Setback die to Brawn and Agility checks.${L.brawn > 0
          ? ` Over by ${L.brawn} or more (your Brawn) and you lose your free maneuver too.` : ''}</div>`;
    return `
      <section class="cart-section pg-section pg-panel enc-panel${L.over ? ' over' : ''}">
        <div class="pg-sec-head">
          <h3 class="pg-sec-title">Encumbrance ${Reference.link('gear')}</h3>
          <span class="pg-sec-blurb">How much you are carrying against how much you can.</span>
        </div>
        <div class="enc-top">
          <div class="enc-num"><strong>${L.total}</strong><span>of ${L.limit}</span></div>
          <div class="enc-meter">
            <div class="enc-bar" role="img" aria-label="Carrying ${L.total} of ${L.limit}"><i style="width:${pct}%"></i></div>
            <div class="enc-status">${status}</div>
          </div>
        </div>
        <dl class="enc-facts">
          <div><dt>Your limit</dt><dd><b>${L.limit}</b> = ${limitParts.join(' + ')}</dd></div>
          <div><dt>You carry</dt><dd>${carried.length ? `<b>${L.total}</b> = ${carried.join(' + ')}` : 'Nothing that weighs anything'}${L.armorCut
            ? `<span class="enc-aside">${esc(L.wornName)} counts ${L.armorCut} less while you wear it.</span>` : ''}</dd></div>
          ${heavy ? `<div><dt>Heaviest</dt><dd class="enc-chips">${heavy}</dd></div>` : ''}
        </dl>
        ${cost}
      </section>`;
  }

  // Implants get a place of their own: the slots the body has, which are
  // filled, and what each fitted implant is doing for the character.
  function implantPanel(rows, d, ctx) {
    if (!rows.length) return '';
    const cap = (d && d.cyber_cap) || 0, used = (d && d.cyber_installed) || 0;
    const brawn = (d && d.characteristics && d.characteristics.brawn) || 0;
    const over = used > cap;
    const pips = Array.from({ length: Math.max(cap, used) }, (_, i) =>
      `<i class="imp-pip${i < used ? (i < cap ? ' on' : ' bad') : ''}"></i>`).join('');
    const fitted = rows.filter(r => r.installed), spare = rows.filter(r => !r.installed);
    const fx = {};
    for (const b of (d && d.gear_bonuses) || []) {
      if (b.cat !== 'gear') continue;
      (fx[b.key] || (fx[b.key] = [])).push(Sheet.gearBonusChip(b));
    }
    const card = r => {
      const it = r.item;
      const slot = !r.installed ? ''
        : it.implantCapExempt ? '<span class="pf-tag">Takes no slot</span>'
        : `<span class="pf-tag">${plural(it.charModPair ? Math.ceil(r.line.qty / 2) : r.line.qty, 'slot')}</span>`;
      const chips = r.installed ? (fx[r.key] || []).join('') : '';
      const pairShort = it.charModPair && r.line.qty < 2;
      const fxHtml = slot + chips
        + (r.installed && !chips && !pairShort ? '<span class="imp-fx-none">No sheet bonus: open the card to read what it does.</span>' : '')
        + (pairShort ? '<span class="imp-fx-none">Needs a second one to work: these come as a pair.</span>' : '');
      return gearRow(r, ctx, fxHtml ? `<div class="imp-fx">${fxHtml}</div>` : '');
    };
    return `
      <section class="cart-section pg-section pg-sec imp-panel${over ? ' over' : ''}" data-pg-sec="implants">
        <div class="pg-sec-head">
          <h3 class="pg-sec-title">Implants<span class="pg-sec-n">${fitted.length}</span></h3>
          <span class="pg-sec-blurb">Cybernetics fitted to your body. They are always with you and weigh nothing.</span>
        </div>
        <div class="imp-slots${over ? ' over' : ''}">
          <div class="imp-pips" role="img" aria-label="${used} of ${cap} implant slots used">${pips}</div>
          <div class="imp-count"><strong>${used} of ${cap}</strong> slots used${cap === brawn
            ? ': one slot for each point of Brawn.' : `: your Brawn is ${brawn}, and the rest comes from your species or an implant.`}</div>
        </div>
        ${over ? `<div class="cart-note cart-note-warn">Too many implants: ${used} installed with room for ${cap}. Set one to Not installed, or check with your GM.</div>` : ''}
        ${fitted.length ? fitted.map(card).join('') : '<div class="pg-sec-empty">Nothing installed yet. Set an implant below to Installed to fit it.</div>'}
        ${spare.length ? `<div class="pg-kind">Not installed</div>${spare.map(card).join('')}` : ''}
      </section>`;
  }

  // Two weapons at once: a main hand and an off hand, the pool the pair
  // rolls shown before it is saved, and each saved pair as a card.
  function poolHtml(p) {
    return `<span class="tws-dice" title="${p.prof} Proficiency and ${p.abil} Ability, against ${p.penalty} more Difficulty than the attack would normally have">${DIE_P.repeat(p.prof)}${DIE_A.repeat(p.abil)}<em>+</em>${DIE_D.repeat(p.penalty)}</span>`;
  }
  function weaponLine(w) {
    return `${esc(w.skill || '')} &middot; Dmg ${dmgDisplay(w)} &middot; Crit ${w.crit ?? '-'} &middot; ${esc(w.range || '-')}`;
  }
  // opts.bare leaves off the panel dressing, for when it sits inside another
  // panel (the Creation loadout).
  function twoWeaponPanel(state, d, owned, opts = {}) {
    const sets = (state.equipment && state.equipment.weaponSets) || [];
    const keys = Object.keys(owned).filter(k => Engine.getWeapon(k));
    const canPair = keys.length >= 2 || keys.some(k => owned[k].qty >= 2);
    if (!canPair && !sets.length) return '';
    const label = k => owned[k] && owned[k].nickname ? owned[k].nickname : Engine.getWeapon(k).name;

    const cards = sets.map((s, i) => {
      const p = GearPlan.pair(state, d, s.a, s.b);
      if (!p.ok) return '';
      const hand = (title, k, w) => `<div class="tws-hand"><span class="tws-hand-l">${title}</span><b>${esc(label(k))}</b><span class="tws-hand-m">${weaponLine(w)}</span></div>`;
      return `
        <div class="tws-card">
          <div class="tws-hands">
            ${hand('Main hand', s.a, p.main)}
            <button type="button" class="tws-swap" data-pg-set="swap" data-set-i="${i}"${s.a === s.b ? ' disabled' : ''} title="Swap hands" aria-label="Swap main hand and off hand">&#8644;</button>
            ${hand('Off hand', s.b, p.off)}
          </div>
          <div class="tws-foot">
            ${poolHtml(p)}
            <span class="tws-rule">${esc(p.skillName)}, ${p.penalty === 1 ? '1 step harder' : '2 steps harder'}</span>
            <button type="button" class="btn btn-secondary btn-sm" data-pg-set="del" data-set-i="${i}">Remove</button>
          </div>
        </div>`;
    }).join('');

    let build = '';
    if (canPair) {
      const one = keys.filter(k => GearPlan.oneHanded(Engine.getWeapon(k)));
      const two = keys.filter(k => !one.includes(k));
      let a = keys.includes(_ui.twsA) ? _ui.twsA : (one[0] || keys[0]);
      let b = keys.includes(_ui.twsB) ? _ui.twsB
        : (one.find(k => k !== a) || (owned[a].qty >= 2 ? a : keys.find(k => k !== a)) || a);
      _ui.twsA = a; _ui.twsB = b;
      const opt = (k, sel) => `<option value="${esc(k)}"${k === sel ? ' selected' : ''}>${esc(label(k))} (${esc(Engine.getWeapon(k).skill || 'no skill')})${owned[k].qty > 1 ? ' x' + owned[k].qty : ''}</option>`;
      const opts = sel => (one.length ? `<optgroup label="Light, melee and brawl weapons">${one.map(k => opt(k, sel)).join('')}</optgroup>` : '')
        + (two.length ? `<optgroup label="Heavy weapons (normally two-handed)">${two.map(k => opt(k, sel)).join('')}</optgroup>` : '');
      const p = GearPlan.pair(state, d, a, b);
      const preview = !p.ok
        ? `<div class="tws-preview tws-preview-no">${esc(p.why)}</div>`
        : `<div class="tws-preview">
            <div class="tws-preview-top">${poolHtml(p)}<span class="tws-rule"><b>${esc(p.skillName)}</b>, ${p.sameSkill
              ? '1 step harder (both weapons use the same skill)' : '2 steps harder (the weapons use different skills)'}</span></div>
            <ul class="tws-notes">
              <li>One roll for both, using the lower characteristic (${p.lowChar}) and the lower skill rank (${p.lowRank}) of the two.</li>
              <li>A hit lands the <b>main hand</b>. Spend 2 Advantage or a Triumph and the <b>off hand</b> hits as well.</li>
              ${p.twoHanded.length ? `<li class="tws-warn">${esc(p.twoHanded.join(' and '))} normally ${p.twoHanded.length === 1 ? 'takes' : 'take'} two hands. Check with your GM before pairing ${p.twoHanded.length === 1 ? 'it' : 'them'}.</li>` : ''}
            </ul>
          </div>`;
      build = `
        <div class="tws-build">
          <div class="tws-picks">
            <label class="tws-pick"><span>Main hand</span><select class="contact-input" data-tws-pick="a">${opts(a)}</select></label>
            <button type="button" class="tws-swap" data-tws-flip title="Swap hands" aria-label="Swap main hand and off hand">&#8644;</button>
            <label class="tws-pick"><span>Off hand</span><select class="contact-input" data-tws-pick="b">${opts(b)}</select></label>
          </div>
          ${preview}
          <button type="button" class="btn btn-primary btn-sm tws-save" data-pg-set="add"${!p.ok || p.exists ? ' disabled' : ''}>${p.ok && p.exists ? 'Already saved' : 'Save this set'}</button>
        </div>`;
    }
    return `
      <section class="cart-section tws-panel${opts.bare ? '' : ' pg-section pg-panel'}">
        <div class="pg-sec-head">
          <h3 class="pg-sec-title">Two-Weapon Sets${sets.length ? `<span class="pg-sec-n">${sets.length}</span>` : ''}</h3>
          <span class="pg-sec-blurb">A weapon in each hand, attacking as one. Saved sets get their own attack card on your HUD.</span>
        </div>
        ${cards ? `<div class="tws-cards">${cards}</div>` : ''}
        ${build}
      </section>`;
  }

  function renderGear(container, ctx) {
    const { state, d, api } = ctx;
    const all = GearPlan.items(state);
    const at = place => all.filter(r => !r.implant && r.place === place);
    const implants = all.filter(r => r.implant);
    const L = GearPlan.load(state, d);
    const weapons = Engine.mergedEquipment(state).weapon;

    container.innerHTML = `
      <div class="step-header"><h2>My Gear ${Reference.link('gear')}</h2>
        <p>Everything your character owns, sorted by where it is. Use the switch on each item to move it.
        New goods come from the <a href="#" data-pg-goto="market">Market</a>, and what you no longer
        need sells from its <a href="#" data-pg-goto="sell">Sell tab</a>.</p></div>
      <div class="play-inv">
        ${all.length ? `
        ${legendHtml()}
        <div class="pg-panels">
          ${loadoutPanel(state, d)}
          ${encPanel(L)}
        </div>
        ${placeSection('equipped', 'Equipped', 'In hand or worn, ready to use.', at('equipped'),
          'Nothing equipped. Set a weapon or your armor to Equipped and it moves up here.', ctx)}
        ${twoWeaponPanel(state, d, weapons)}
        ${implantPanel(implants, d, ctx)}
        ${placeSection('carried', 'Carried', 'On you, in a pack or holster. Counts toward encumbrance.', at('carried'),
          'Nothing in your pack. Items set to Carried are on you but not in hand.', ctx)}
        ${placeSection('stowed', 'Stowed', 'Left on the ship or at home. Weighs nothing, and is not with you.', at('stowed'),
          'Nothing stowed. Set an item to Stowed to leave it behind; it stops counting toward encumbrance.', ctx)}`
        : `<div class="cart-empty">You own no equipment yet. Visit the
          <a href="#" data-pg-goto="market">Market</a> to change that.</div>`}
      </div>`;

    const root = container.querySelector('.play-inv');
    // Point out the card that just moved, wherever it landed.
    if (_ui.moved) {
      const moved = _ui.moved;
      const el = [...root.querySelectorAll('[data-pg-id]')].find(n => n.dataset.pgId === moved);
      _ui.moved = null;
      if (el) {
        el.classList.add('pg-moved');
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > (window.innerHeight || 0)) {
          const sec = el.closest('[data-pg-sec]');
          const head = sec && sec.querySelector('.pg-sec-title');
          if (head) head.classList.add('pg-sec-got');
        }
      } else {
        // It went into a folded section: light that section's title instead.
        const to = all.find(x => x.id === moved);
        const head = to && root.querySelector(`[data-pg-sec="${to.implant ? 'implants' : to.place}"] .pg-sec-title`);
        if (head) head.classList.add('pg-sec-got');
      }
    }
    root.addEventListener('click', e => {
      const lo = e.target.closest('[data-lo]');
      if (lo) {
        const act = lo.dataset.lo, id = lo.dataset.id;
        if (act === 'use') api.loadoutApply(id);
        else if (act === 'save') { const inp = root.querySelector('#pg-lo-new'); api.loadoutSave(inp ? inp.value : ''); }
        else if (act === 'edit') { _ui.loEdit = _ui.loEdit === id ? null : id; api.redraw(); }
        else if (act === 'done') { _ui.loEdit = null; api.redraw(); }
        else if (act === 'rename') { const inp = root.querySelector('[data-lo-name]'); api.loadoutRename(id, inp ? inp.value : ''); }
        else if (act === 'update') api.loadoutUpdate(id);
        else if (act === 'delete') api.loadoutDelete(id);
        return;
      }
      const fold = e.target.closest('[data-pg-fold]');
      if (fold) {
        const k = fold.dataset.pgFold;
        if (_ui.fold.has(k)) _ui.fold.delete(k); else _ui.fold.add(k);
        api.redraw();
        return;
      }
      if (e.target.closest('[data-tws-flip]')) {
        const a = _ui.twsA; _ui.twsA = _ui.twsB; _ui.twsB = a;
        api.redraw();
        return;
      }
      const setEl = e.target.closest('[data-pg-set]');
      if (setEl) {
        if (setEl.dataset.pgSet === 'add') api.pairSet(_ui.twsA, _ui.twsB);
        else if (setEl.dataset.pgSet === 'swap') api.swapSet(+setEl.dataset.setI);
        else api.deleteSet(+setEl.dataset.setI);
        return;
      }
      const pl = e.target.closest('[data-pg-place]');
      if (pl) {
        if (pl.classList.contains('on')) return;
        _ui.moved = GearPlan.idOf(pl.dataset.cat, pl.dataset.key);
        api.setPlace(pl.dataset.cat, pl.dataset.key, pl.dataset.pgPlace);
        return;
      }
      // Jury Rigged sits in the same panel, so claim its clicks first.
      const jf = e.target.closest('[data-jury-fx]');
      if (jf) {
        const panel = jf.closest('.att-panel');
        api.juryToggle(panel.dataset.attCat, panel.dataset.attKey, jf.dataset.juryFx, jf.dataset.juryOn !== '1');
        return;
      }
      // Attachment bench actions, which live inside a row's panel.
      const att = e.target.closest('[data-att-act], [data-att-add]');
      if (att) {
        const panel = att.closest('.att-panel');
        if (att.dataset.attAdd) api.attach(panel.dataset.attKey, att.dataset.attAdd);
        else if (att.dataset.attAct === 'close') api.openAttach(null, null);
        else if (att.dataset.attAct === 'remove') api.detach(panel.dataset.attKey, +att.dataset.ai);
        else api.modAction(panel.dataset.attKey, +att.dataset.ai, +att.dataset.mi, att.dataset.attAct);
        return;
      }
      const el = e.target.closest('[data-pg-act]');
      if (!el) return;
      const { pgAct, cat, key } = el.dataset;
      if (pgAct === 'sell') api.sell(cat, key);
      else if (pgAct === 'attach') api.openAttach(cat, key);
      else if (pgAct === 'show' && el.classList.contains('saber')) {
        // The blade ignites or retracts first; the page redraws once it has.
        if (el.dataset.busy) return;
        const on = el.getAttribute('aria-checked') !== 'true';
        el.dataset.busy = '1';
        Sabers.setOn(el, on);
        el.parentElement.classList.toggle('on', on);
        if (typeof Sound !== 'undefined') Sound.play(Sabers.flipSound(on));
        setTimeout(() => api.toggleFlag(cat, key, pgAct), 260);
      }
      else api.toggleFlag(cat, key, pgAct);
    });
    root.addEventListener('change', e => {
      const pick = e.target.closest('[data-tws-pick]');
      if (!pick) return;
      _ui[pick.dataset.twsPick === 'a' ? 'twsA' : 'twsB'] = pick.value;
      api.redraw();
    });
    root.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      if (e.target.id === 'pg-lo-new') { e.preventDefault(); api.loadoutSave(e.target.value); }
      else if (e.target.matches('[data-lo-name]')) { e.preventDefault(); api.loadoutRename(_ui.loEdit, e.target.value); }
    });
    root.addEventListener('input', e => {
      const el = e.target.closest('[data-pg-nick]');
      if (el) api.setNickname(el.dataset.cat, el.dataset.key, el.value);
    });
    container.querySelectorAll('[data-pg-goto]').forEach(a =>
      a.addEventListener('click', e => { e.preventDefault(); api.gotoMarket(a.dataset.pgGoto); }));
  }

  // ── Shared with the table ────────────────────────────────────────────
  // At a table, the Hangar and Companions tabs have two views: your own, and
  // what the table shares. The view chosen is kept for this visit.
  const _view = { fleet: 'mine', comp: 'mine' };
  function viewBar(kind, count) {
    const on = _view[kind];
    const tab = (k, label, n) => `<button type="button" class="equip-tab${on === k ? ' active' : ''}" data-share-view="${kind}:${k}">${label}${n != null ? `<span class="equip-tab-count">${n}</span>` : ''}</button>`;
    return `<div class="equip-tabs share-tabs">${tab('mine', kind === 'fleet' ? 'My ships' : 'My companions')}${tab('shared', 'Shared with the table', count)}</div>`;
  }
  // Who owns it, on a shared card.
  const ownerChip = (doc, me) => `<span class="owner-chip${doc.owner === me ? ' mine' : ''}" title="Shared by ${esc(doc.ownerName || 'a player')}">
      <i aria-hidden="true"></i>${doc.owner === me ? 'Yours' : esc(String(doc.ownerName || 'A player').slice(0, 30))}${doc.ownerChar ? ` &middot; ${esc(String(doc.ownerChar).slice(0, 30))}` : ''}</span>`;
  // Requests to change shared things: put to their owner (and the GM, who may
  // decide in the owner's place), and shown to whoever asked until answered.
  function requestsHtml(T, kind) {
    const list = (T.shared.requests || []).filter(r => r.kind === kind);
    if (!list.length) return '';
    const gm = T.table.role === 'gm';
    const row = r => {
      const mineToAnswer = r.owner === T.me || gm;
      const approved = r.status === 'approved';
      return `<div class="req-row${approved ? ' ok' : ''}">
          <span><b>${esc(String(r.fromName || 'A player').slice(0, 40))}</b> asks: ${esc(String(r.label || 'a change').slice(0, 120))}${approved ? ' <em>Allowed; waiting for the owner\'s app</em>' : ''}</span>
          <span class="req-acts">${approved ? '' : mineToAnswer
            ? `<button class="btn btn-primary btn-sm" data-req="allow" data-id="${esc(r.id)}">Allow</button><button class="btn btn-secondary btn-sm" data-req="refuse" data-id="${esc(r.id)}">Refuse</button>`
            : r.from === T.me ? `<button class="btn btn-secondary btn-sm" data-req="withdraw" data-id="${esc(r.id)}">Withdraw</button>` : '<i>waiting</i>'}</span>
        </div>`;
    };
    return `<div class="req-box"><div class="settings-section-label">Requests for the owner's OK</div>${list.map(row).join('')}</div>`;
  }
  // Seats are filled from the table: its players, and its shared companions.
  function seatOptions(T) {
    const out = (T.members || []).map(m => ({ value: 'pc:' + m.uid, label: `${String(m.charName || 'Unnamed').slice(0, 30)} (${String(m.name || 'player').slice(0, 20)})` }));
    (T.shared.companions || []).forEach(c => out.push({ value: 'comp:' + c.id, label: `${String(c.name || 'Companion').slice(0, 30)} (${String(c.ownerName || '').slice(0, 20)}'s ${String(c.model || 'companion').slice(0, 24)})` }));
    return out;
  }
  // The "ask the owner" form on someone else's shared ship or companion.
  const askForm = (kind, doc) => `
      <details class="ask-owner" data-no-toggle>
        <summary>Ask the owner to change it</summary>
        <div class="ask-owner-form">
          <input class="contact-input" data-ask-in="nickname" maxlength="60" placeholder="A new name" value="${esc(doc.nickname || doc.name || '')}">
          <textarea class="contact-input" data-ask-in="notes" rows="2" maxlength="400" placeholder="Notes">${esc(doc.notes || '')}</textarea>
          <button class="btn btn-secondary btn-sm" data-ask-owner="${kind}" data-id="${esc(doc.id)}">Send to ${esc(String(doc.ownerName || 'the owner').slice(0, 30))}</button>
        </div>
      </details>`;

  function renderSharedFleet(container, ctx) {
    const { state, d, T } = ctx;
    const chars = (d && d.characteristics) || state.characteristics || {};
    const ranks = (d && d.skill_ranks) || {};
    const opts = seatOptions(T);
    const cards = (T.shared.vehicles || []).map(doc => {
      const v = Engine.getVehicle(doc.key);
      if (!v) return '';
      const mine = doc.owner === T.me;
      const entry = { id: doc.id, key: doc.key, nickname: doc.nickname, notes: doc.notes, weaponChoices: doc.weaponChoices || {},
        htCur: doc.htCur, ssCur: doc.ssCur, shields: doc.shields, crits: doc.crits, critMod: doc.critMod, purchased: true, source: 'shared' };
      return `
        <div class="pf-card shared-card">
          <div class="pf-card-bar">
            <span class="pf-name-static">${esc(doc.nickname || v.name)}</span>
            ${ownerChip(doc, T.me)}
          </div>
          ${Sheet.vehicleCardHtml(entry, v, chars, ranks, d, {
            shared: { id: doc.id, crew: doc.crew || {}, me: T.me, mine, options: opts },
            notesHtml: `${doc.notes ? `<div class="sveh-notes">${esc(doc.notes)}</div>` : ''}${mine ? '<div class="crit-note">Rename it or change its notes under My ships.</div>' : askForm('vehicle', doc)}`,
          })}
        </div>`;
    }).join('');
    return `${requestsHtml(T, 'vehicle')}
      ${cards || `<div class="cart-empty">Nobody at <b>${esc(T.table.name)}</b> has shared a ship yet. Share one of yours from My ships.</div>`}`;
  }
  function renderSharedComps(T, talents) {
    const cards = (T.shared.companions || []).map(doc => {
      const it = Engine.getGear(doc.itemKey);
      const mine = doc.owner === T.me;
      const seats = (T.shared.vehicles || []).flatMap(vh => Object.entries(vh.crew || {}).filter(([, who]) => who === 'comp:' + doc.id)
        .map(([k]) => `${esc(String(vh.nickname || (Engine.getVehicle(vh.key) || {}).name || 'a ship').slice(0, 30))} (${esc(k.replace(/^gun\d+$/, 'gunner'))})`));
      const tg = Sheet.cardToggle('scomp:' + doc.id, { inner: true });
      return `
        <div class="comp-card shared-card${tg.cls}"${tg.attrs}>
          <div class="pf-card-bar">
            <span class="pf-name-static">${esc(doc.name || (it && it.name) || 'Companion')}</span>
            ${ownerChip(doc, T.me)}
            ${tg.chev}
          </div>
          <div class="comp-model">${esc(doc.model || (it && it.name) || '')}${seats.length ? ` &middot; crewing ${seats.join(', ')}` : ''}</div>
          <div class="card-detail">
            ${it ? Sheet.companionStatsHtml({ id: doc.id, itemKey: doc.itemKey, nickname: doc.name, stats: doc.stats || null,
              wCur: doc.wCur, sCur: doc.sCur, crits: doc.crits, critMod: doc.critMod, kitView: doc.kitView || { weapons: [], gear: [], soak: 0, def: 0, off: { w: [], g: [] } } }, it,
              { ref: `data-shared-comp="${esc(doc.id)}"`, edit: mine ? '' : 'ask', editKey: 'scomp:' + doc.id, ownerName: doc.ownerName, talents }) : ''}
            ${it ? Sheet.itemDetail('gear', it, 'comp-detail') : ''}
            ${doc.notes ? `<div class="sveh-notes">${esc(doc.notes)}</div>` : ''}
            ${mine ? '<div class="crit-note">Rename it or change its notes under My companions.</div>' : askForm('companion', doc)}
          </div>
        </div>`;
    }).join('');
    return `${requestsHtml(T, 'companion')}
      ${cards || `<div class="cart-empty">Nobody at <b>${esc(T.table.name)}</b> has shared a companion yet. Share one of yours from My companions.</div>`}`;
  }
  // The buttons the shared views use. The tab's container outlives each
  // draw, so it is wired once and always calls the latest draw's api.
  function wireShared(root, api) {
    root._shareApi = api;
    if (root._shareWired) return;
    root._shareWired = true;
    root.addEventListener('click', e => {
      const api = root._shareApi;
      const v = e.target.closest('[data-share-view]');
      if (v) { const [kind, which] = v.dataset.shareView.split(':'); _view[kind] = which; api.redraw(); return; }
      const t = e.target.closest('[data-share-toggle]');
      if (t) { api.toggleShare(t.dataset.shareToggle, t.dataset.id); return; }
      const r = e.target.closest('[data-req]');
      if (r) { api.answer(r.dataset.req, r.dataset.id); return; }
      const a = e.target.closest('[data-ask-owner]');
      if (a) {
        const box = a.closest('.ask-owner-form');
        api.askOwner(a.dataset.askOwner, a.dataset.id, box.querySelector('[data-ask-in="nickname"]').value, box.querySelector('[data-ask-in="notes"]').value);
      }
    });
  }

  function renderFleet(container, ctx) {
    const { state, d, api } = ctx;
    const T = ctx.table;
    const fleet = Engine.mergedFleet(state).filter(e => e.key);
    const chars = (d && d.characteristics) || state.characteristics || {};
    const ranks = (d && d.skill_ranks) || {};
    if (T && _view.fleet === 'shared') {
      container.innerHTML = `
        <div class="step-header"><h2>Hangar ${Reference.link('vehicles')}</h2>
          <p>Ships shared at <b>${esc(T.table.name)}</b>. Anyone at the table can take a seat, and take or repair damage. A refit or a new name waits for the owner's OK.</p></div>
        ${viewBar('fleet', (T.shared.vehicles || []).length)}
        <div class="play-inv play-fleet shared-fleet">${renderSharedFleet(container, { state, d, T })}</div>`;
      wireShared(container, api);
      return;
    }

    const cards = fleet.map(entry => {
      const v = Engine.getVehicle(entry.key);
      if (!v) return '';
      const isPlay = entry.source === 'play';
      const borrowed = !isPlay && !entry.purchased;
      const ref = isPlay ? `data-pf-id="${esc(entry.id)}"` : `data-pf-key="${esc(entry.key)}"`;
      const shareBtn = T ? `<button class="btn btn-sm share-btn${entry.shared ? ' on' : ''}" data-share-toggle="vehicle" data-id="${esc(isPlay ? entry.id : entry.key)}" aria-pressed="${!!entry.shared}"
             title="${entry.shared ? 'Stop sharing it with the table' : 'Let the table see it, take seats and track its damage'}">${entry.shared ? '&#10003; Shared' : 'Share'}</button>` : '';
      const sourceTag = borrowed
        ? '<span class="pf-tag pf-tag-borrowed" title="Loaned, party-owned, or mission-assigned; it is not yours to sell">Borrowed</span>'
        : (isPlay ? '<span class="pf-tag">Bought in play</span>' : '<span class="pf-tag">Owned</span>');
      return `
        <div class="pf-card">
          <div class="pf-card-bar">
            <input class="pg-nickname" data-pf-nick ${ref} value="${esc(entry.nickname || '')}"
              placeholder="${esc(v.name)}" maxlength="60" spellcheck="false">
            ${sourceTag}
            ${shareBtn}
          </div>
          ${Sheet.vehicleCardHtml(entry, v, chars, ranks, d, {
            ...Sheet.crewNames(state),
            // The notes box opens and closes with the rest of the ship card.
            notesHtml: `<textarea class="veh-notes pf-notes" placeholder="Ship name, backstory, modifications..." rows="2"
              data-pf-notes ${ref}>${esc(entry.notes || '')}</textarea>`,
          })}
        </div>`;
    }).join('');

    container.innerHTML = `
      <div class="step-header"><h2>Hangar ${Reference.link('vehicles')}</h2>
        <p>The ships and vehicles at your disposal. Name them and log their history. New hulls
        come from the <a href="#" data-pg-goto="market">Market</a>; sell one, or hand back a
        borrowed craft, from the Market's <a href="#" data-pg-goto="sell">Sell tab</a>.</p></div>
      ${T ? viewBar('fleet', (T.shared.vehicles || []).length) : ''}
      <div class="play-inv play-fleet">
        ${cards || `<div class="cart-empty">No ships or vehicles yet. Visit the
          <a href="#" data-pg-goto="market">Market</a> to buy your first hull.</div>`}
      </div>`;

    const root = container.querySelector('.play-fleet');
    if (T) wireShared(container, api);
    root.addEventListener('click', e => {
      const el = e.target.closest('[data-pf-act]');
      if (!el) return;
      const target = { id: el.dataset.pfId || null, key: el.dataset.pfKey || null };
      if (el.dataset.pfAct === 'sell') api.sellVehicle(target);
      else api.releaseVehicle(target);
    });
    root.addEventListener('input', e => {
      const nick = e.target.closest('[data-pf-nick]');
      if (nick) { api.setVehicleField({ id: nick.dataset.pfId || null, key: nick.dataset.pfKey || null }, 'nickname', nick.value); return; }
      const notes = e.target.closest('[data-pf-notes]');
      if (notes) api.setVehicleField({ id: notes.dataset.pfId || null, key: notes.dataset.pfKey || null }, 'notes', notes.value);
    });
    container.querySelectorAll('[data-pg-goto]').forEach(a =>
      a.addEventListener('click', e => { e.preventDefault(); api.gotoMarket(a.dataset.pgGoto); }));
  }

  const TYPE_SINGULAR = { 'Droids': 'Droid', 'Riding Beasts': 'Riding Beast', 'Trainable Beasts': 'Trainable Beast' };

  function renderCompanions(container, ctx) {
    const { state, api } = ctx;
    const T = ctx.table;
    const companions = state.companions || [];
    const talents = Engine.purchasedTalentCounts ? Engine.purchasedTalentCounts(state) : {};
    if (T && _view.comp === 'shared') {
      container.innerHTML = `
        <div class="step-header"><h2>Companions</h2>
          <p>Droids and beasts shared at <b>${esc(T.table.name)}</b>. Any of them can take a seat on a shared ship. Anyone can mark their damage; a new name, notes or stats wait for the owner's OK.</p></div>
        ${viewBar('comp', (T.shared.companions || []).length)}
        <div class="play-inv play-comp shared-comps">${renderSharedComps(T, talents)}</div>`;
      wireShared(container, api);
      return;
    }

    // What could be handed to a companion: everything owned but companions.
    const eq = Engine.mergedEquipment(state);
    const give = ['weapon', 'armor', 'gear'].flatMap(cat => Object.keys(eq[cat]).map(key => {
      const item = Engine.getItem(cat, key);
      if (!item || Engine.isCompanionItem(cat, item)) return null;
      return { cat, key, label: (eq[cat][key].nickname || item.name) + (eq[cat][key].qty > 1 ? ` (x${eq[cat][key].qty})` : '') };
    }).filter(Boolean).sort((a, b) => a.label.localeCompare(b.label)));
    const cards = companions.map(rec => {
      const it = Engine.getGear(rec.itemKey);
      if (!it) return '';
      // Closed: the name bar and model line. Open (chevron, or a tap on the
      // card's empty space): the stats, description and the notes box. Shares
      // its open state with the sheet's Companions card.
      const tg = Sheet.cardToggle('comp:' + (rec.id || rec.itemKey), { inner: true });
      return `
        <div class="comp-card${tg.cls}" data-comp-id="${esc(rec.id)}"${tg.attrs}>
          <div class="pf-card-bar">
            <span class="pf-tag">${esc(TYPE_SINGULAR[it.type] || it.type || '')}</span>
            <input class="pg-nickname" data-comp-field="nickname" value="${esc(rec.nickname || '')}"
              placeholder="${esc(it.name)}" maxlength="60" spellcheck="false">
            ${it.restricted ? '<span class="r-badge" title="Restricted - normally requires GM approval">R</span>' : ''}
            ${T ? `<button class="btn btn-sm share-btn${rec.shared ? ' on' : ''}" data-share-toggle="companion" data-id="${esc(rec.id)}" aria-pressed="${!!rec.shared}"
              title="${rec.shared ? 'Stop sharing it with the table' : 'Let the table see it and seat it on a shared ship'}">${rec.shared ? '&#10003; Shared' : 'Share'}</button>` : ''}
            ${tg.chev}
          </div>
          <div class="comp-model">${esc(it.name)} &middot; ${Sheet.CREDIT_ICON}${fmtCr(priceNum(it) || 0)}</div>
          <div class="card-detail">
            ${Sheet.companionStatsHtml(rec, it, { ref: `data-comp-id="${esc(rec.id)}"`, edit: 'own', talents, give })}
            ${Sheet.itemDetail('gear', it, 'comp-detail')}
            <textarea class="veh-notes" data-comp-field="notes" rows="2"
              placeholder="Name, quirks, training, standing orders...">${esc(rec.notes || '')}</textarea>
          </div>
        </div>`;
    }).join('');

    container.innerHTML = `
      <div class="step-header"><h2>Companions</h2>
        <p>The droids and beasts that travel with you. Name them, equip them and keep their
        story. New companions come from the <a href="#" data-pg-goto="market">Market</a>; part
        with one from the Market's <a href="#" data-pg-goto="sell">Sell tab</a>.</p></div>
      ${T ? viewBar('comp', (T.shared.companions || []).length) : ''}
      <div class="play-inv play-comp">
        ${cards || `<div class="cart-empty">No companions yet. The
          <a href="#" data-pg-goto="market">Market</a> sells droids, riding beasts, and
          trainable beasts alike.</div>`}
      </div>`;

    const root = container.querySelector('.play-comp');
    if (T) wireShared(container, api);
    root.addEventListener('click', e => {
      const el = e.target.closest('[data-comp-act]');
      if (!el) return;
      api.sellCompanion(el.closest('[data-comp-id]').dataset.compId);
    });
    root.addEventListener('input', e => {
      const el = e.target.closest('[data-comp-field]');
      if (!el) return;
      api.setCompanionField(el.closest('[data-comp-id]').dataset.compId, el.dataset.compField, el.value);
    });
    container.querySelectorAll('[data-pg-goto]').forEach(a =>
      a.addEventListener('click', e => { e.preventDefault(); api.gotoMarket(a.dataset.pgGoto); }));
  }

  // The Creation loadout draws the same switches and the same two-weapon
  // panel as the Gear page, so the pieces it needs are shared here. The
  // main hand and off hand picks live in this file either way.
  const hands = {
    get: () => ({ a: _ui.twsA, b: _ui.twsB }),
    set: (which, key) => { _ui[which === 'a' ? 'twsA' : 'twsB'] = key; },
    flip: () => { const a = _ui.twsA; _ui.twsA = _ui.twsB; _ui.twsB = a; },
  };
  return { renderGear, renderFleet, renderCompanions, placeSwitch, hudToggle, twoWeaponPanel, hands, KIND };
})();
