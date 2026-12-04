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
    if (w.damage === '' || w.damage === null || w.damage === undefined) return '—';
    return w.damageType === 'add' ? '+' + w.damage : '' + w.damage;
  }

  // Weapons and armor are always equippable; gear only when flagged (worn
  // carrying gear). Mirrors the wizard's creation-cart rule.
  function equippable(cat, item) {
    if (cat === 'weapon' || cat === 'armor') return true;
    return cat === 'gear' && !!(item && (item.equippable || Engine.isCybernetic(item)));
  }

  function flagBoxes(cat, key, line, it) {
    const flag = (act, label, title, on) =>
      `<label class="cart-flag" title="${esc(title)}"><input type="checkbox" data-pg-act="${act}" data-cat="${cat}" data-key="${esc(key)}"${on ? ' checked' : ''}><span>${label}</span></label>`;
    return `
      ${equippable(cat, it)
        ? (Engine.isCybernetic(it)
          ? flag('equip', 'I', 'Installed (fitted to the character; counts toward the implant cap)', !!line.equip)
          : flag('equip', 'E', 'Equipped (wielded / worn)', !!line.equip))
        : '<span class="cart-flag cart-flag-na">&nbsp;</span>'}
      ${flag('carry', 'C', 'Carried (counts toward encumbrance)', line.carry !== false)}
      ${flag('show', 'S', 'Show on character sheet', line.show !== false)}`;
  }

  function itemStats(cat, it) {
    if (cat === 'weapon') {
      const quals = (it.qualities || []).map(q =>
        `<span class="qual-chip" data-tip-type="quality" data-tip-name="${esc(q.key)}">${esc(q.name)}${q.count ? ' ' + q.count : ''}</span>`).join('');
      return `
        ${statChip('Dmg', dmgDisplay(it))}
        ${statChip('Crit', it.crit ?? '—')}
        ${statChip('Range', it.range || '—')}
        ${statChip('Enc', it.encumbrance ?? '—')}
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
        ${statChip('Enc', it.encumbrance ?? '—')}
        ${quals ? `<div class="eq-quals">${quals}</div>` : ''}`;
    }
    return `
      ${statChip('Enc', it.encumbrance ?? '—')}
      ${it.type ? `<span class="eq-skill">${esc(it.type)}</span>` : ''}`;
  }

  function gearRow(cat, key, line, it) {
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
      <div class="pg-row pg-card${tg.cls}"${tg.attrs}>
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
        </div>
        <div class="pg-row-ctl">
          <div class="cart-flags">${flagBoxes(cat, key, line, it)}</div>
          ${(cat === 'weapon' || cat === 'armor') && (it.hp || 0) > 0 ? `
            <button class="btn btn-secondary btn-sm" data-pg-act="attach" data-cat="${cat}" data-key="${esc(key)}"
              title="Fit and modify attachments">HP ${Engine.hardPointsFree(it)}/${it.hp}</button>` : ''}
        </div>
        ${Sheet.itemDetail(cat, it, 'row-detail')}
      </div>
      ${line.attachPanel || ''}`;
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
            <span class="pf-tag">${def.hp} HP</span></div>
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

    const avail = Engine.attachmentsFor(cat)
      .filter(a => (a.hp || 0) <= free)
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
          <summary>Fit something (${Engine.attachmentsFor(cat).filter(a => (a.hp || 0) <= free).length} will fit)</summary>
          ${avail || '<div class="att-none">No attachment fits in the remaining hard points.</div>'}
        </details>
      </div>`;
  }

  function twoWeaponSection(state, ownedWeapons) {
    const sets = (state.equipment && state.equipment.weaponSets) || [];
    const keys = Object.keys(ownedWeapons);
    const canPair = keys.length >= 2 || keys.some(k => ownedWeapons[k].qty >= 2);
    if (!canPair && !sets.length) return '';
    const setRows = sets.map((s, i) => {
      const a = Engine.getWeapon(s.a), b = Engine.getWeapon(s.b);
      return `<div class="tws-row"><span>${esc(a ? a.name : '?')} <i>+</i> ${esc(b ? b.name : '?')}</span>
        <button class="cart-x" data-pg-set="del" data-set-i="${i}" title="Remove set">&times;</button></div>`;
    }).join('');
    const opts = keys.map(k => `<option value="${esc(k)}">${esc(Engine.getWeapon(k)?.name || k)}</option>`).join('');
    return `
      <div class="cart-section">
        <div class="cart-section-title">Two-Weapon Sets</div>
        ${setRows || '<div class="tws-empty">Pair two weapons to dual-wield (pick the same weapon twice if you own 2+).</div>'}
        ${canPair ? `<div class="tws-add">
          <select id="pg-tws-a">${opts}</select><span class="tws-plus">+</span><select id="pg-tws-b">${opts}</select>
          <button class="btn btn-secondary btn-sm" data-pg-set="add">Pair</button>
        </div>` : ''}
      </div>`;
  }

  function renderGear(container, ctx) {
    const { state, d, api } = ctx;
    const owned = Engine.mergedEquipment(state);
    // Companions manage their own kind; the Gear tab is inanimate goods only.
    const gearBag = {};
    for (const k of Object.keys(owned.gear)) {
      const it = Engine.getGear(k);
      if (it && Engine.isCompanionItem('gear', it)) continue;
      gearBag[k] = owned.gear[k];
    }

    const section = (title, cat, bag) => {
      const keys = Object.keys(bag);
      if (!keys.length) return '';
      const rows = keys.map(k => {
        const it = Engine.getItem(cat, k);
        if (!it) return '';
        // The attachment bench renders under the row it belongs to.
        const line = ctx.attachFor === k
          ? Object.assign({}, bag[k], { attachPanel: attachPanelHtml(cat, k, it, api, state) })
          : bag[k];
        return gearRow(cat, k, line, it);
      }).join('');
      return `<div class="cart-section pg-section"><div class="cart-section-title">${title}</div>${rows}</div>`;
    };

    const sections =
      section('Weapons', 'weapon', owned.weapon) +
      section('Armor', 'armor', owned.armor) +
      section('Gear', 'gear', gearBag);

    const encOver = d && d.encumbrance > d.encumbrance_threshold;
    const encExcess = encOver ? d.encumbrance - d.encumbrance_threshold : 0;
    const encBrawn = (d && d.characteristics && d.characteristics.brawn) || 0;

    container.innerHTML = `
      <div class="step-header"><h2>My Gear ${Reference.link('gear')}</h2>
        <p>Everything your character owns. Mark what you wield and wear as Equipped, and turn off
        Carried for anything left behind so it stops counting toward encumbrance. New goods come
        from the <a href="#" data-pg-goto="market">Market</a>, and what you no longer need sells
        from its <a href="#" data-pg-goto="sell">Sell tab</a>.</p></div>
      <div class="play-inv">
        ${sections || `<div class="cart-empty">You own no equipment yet. Visit the
          <a href="#" data-pg-goto="market">Market</a> to change that.</div>`}
        <div class="cart-totals">
          <div class="cart-total-row${encOver ? ' cart-warn' : ''}"><span>Encumbrance</span><strong>${d ? d.encumbrance : 0} / ${d ? d.encumbrance_threshold : 5}</strong></div>
          ${d && d.cyber_installed ? `<div class="cart-total-row${d.cyber_installed > d.cyber_cap ? ' cart-warn' : ''}"><span>Implants</span><strong>${d.cyber_installed} / ${d.cyber_cap}</strong></div>` : ''}
        </div>
        ${encOver ? `<div class="cart-note cart-note-warn">Encumbered: +${encExcess} setback to all Brawn &amp; Agility checks${encExcess >= encBrawn && encBrawn > 0 ? '; you also lose your free maneuver each turn (maneuvers cost 2 strain).' : '.'}</div>` : ''}
        ${d && d.cyber_installed > d.cyber_cap ? `<div class="cart-note cart-note-warn">Too many implants: ${d.cyber_installed} installed against a cap of ${d.cyber_cap}. A character can only have as many cybernetics installed as their Brawn rating (EotE Core p.173), so uninstall one or check with your GM.</div>` : ''}
        ${twoWeaponSection(state, owned.weapon)}
      </div>`;

    const root = container.querySelector('.play-inv');
    root.addEventListener('click', e => {
      const setEl = e.target.closest('[data-pg-set]');
      if (setEl) {
        if (setEl.dataset.pgSet === 'add') {
          const a = container.querySelector('#pg-tws-a');
          const b = container.querySelector('#pg-tws-b');
          if (a && b) api.pairSet(a.value, b.value);
        } else {
          api.deleteSet(+setEl.dataset.setI);
        }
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
        else api.modAction(panel.dataset.attKey, +att.dataset.ai, +att.dataset.mi, att.dataset.attAct);
        return;
      }
      const el = e.target.closest('[data-pg-act]');
      if (!el) return;
      const { pgAct, cat, key } = el.dataset;
      if (pgAct === 'sell') api.sell(cat, key);
      else if (pgAct === 'attach') api.openAttach(cat, key);
      else api.toggleFlag(cat, key, pgAct);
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

  return { renderGear, renderFleet, renderCompanions };
})();
