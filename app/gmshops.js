'use strict';
// Game Master mode's Storefronts (Logistics › Storefronts): the shops the GM
// keeps in the library (app/gm.js, field shops) and the ones open to the
// campaign's players (the table's state/shops). app/shops.js knows what a
// shop is; this draws and runs the page.
//
// wizard.js gives this module what it cannot reach itself through init():
//   lib()  save()           the GM's store, and keep it
//   table()                 the table view when this device is its GM, else null
//   put(list)               open exactly these shops to the players (a promise)
//   ask(message, onYes)  notice(message)  genId()  redraw()
//   marketOff()             the campaign has switched its open market off
const GMShops = (() => {
  let hooks = {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Math.round(+n || 0).toLocaleString('en-US');
  const CAT_NAMES = { weapon: 'Weapon', armor: 'Armour', gear: 'Gear', ship: 'Vehicle' };
  // What the page shows: the shop being edited, the item search in it, the
  // vendor picked and the kind asked of the randomiser.
  const ui = { open: '', q: '', vendor: 'general', kind: '', busy: false };

  const shops = () => hooks.lib().shops;
  const find = id => shops().find(s => s.id === id) || null;
  const view = () => (hooks.table ? hooks.table() : null);
  const live = () => { const v = view(); return v ? Shops.deployed((v.shared.state || {}).shops) : []; };
  const isLive = id => live().some(s => s.id === id);

  // ── Opening shops to the players ──
  // The table holds copies; a change to an open shop sends them again,
  // shortly after the GM stops typing.
  async function send(list) {
    if (!view()) { hooks.notice('Open a campaign first: shops open to the players at your table.'); return false; }
    ui.busy = true;
    try { await hooks.put(list); return true; } catch (err) { hooks.notice((err && err.message) || String(err)); return false; } finally { ui.busy = false; }
  }
  function openShop(id) {
    const s = find(id), now = live();
    if (!s || now.some(x => x.id === id)) return;
    if (now.length >= Shops.MAX_DEPLOYED) { hooks.notice(`Up to ${Shops.MAX_DEPLOYED} shops can be open at once. Close one first.`); return; }
    if (!s.items.length) { hooks.notice('That shop has nothing to sell yet. Add some stock first.'); return; }
    send(now.concat([s])).then(ok => { if (ok) hooks.redraw(); });
  }
  function closeShop(id) { send(live().filter(s => s.id !== id)).then(ok => { if (ok) hooks.redraw(); }); }
  let _resend = null;
  function resendSoon(id) {
    if (!isLive(id)) return;
    clearTimeout(_resend);
    _resend = setTimeout(() => {
      const now = live();
      if (!now.some(s => s.id === id)) return;
      send(now.map(s => find(s.id) || s));
    }, 700);
  }

  // ── The library ──
  function add(shop) {
    if (!shop) return;
    if (shops().length >= 60) { hooks.notice('The library holds up to 60 shops.'); return; }
    shops().unshift(shop);
    ui.open = shop.id; ui.q = '';
    hooks.save(); hooks.redraw();
  }
  function changed(s) { hooks.save(); resendSoon(s.id); }

  // ── Drawing ──
  const kindBadge = k => `<span class="shp-kind shp-${esc(k)}">${esc(Shops.kindName(k))}</span>`;
  function itemLine(s, x, i) {
    const it = Shops.itemOf(x.cat, x.key);
    if (!it) return `<div class="shp-line shp-gone"><span>${esc(x.key)} <small>no longer in the catalogue</small></span>
      <button type="button" class="btn btn-secondary btn-sm" data-shp="item-del" data-i="${i}" aria-label="Take it out">&times;</button></div>`;
    const base = typeof it.price === 'number' ? it.price : null;
    const auto = Shops.priceIn(Object.assign({}, s), { cat: x.cat, key: x.key, price: null }, it);
    return `
      <div class="shp-line">
        <span class="shp-line-name"><b>${esc(it.name)}</b>${it.restricted ? ' <span class="r-badge">R</span>' : ''}
          <small>${CAT_NAMES[x.cat]}${it.type ? ' &middot; ' + esc(it.type) : ''} &middot; list ${base === null ? 'none' : fmt(base)}</small></span>
        <label class="shp-price">
          <input type="number" min="0" step="1" inputmode="numeric" class="contact-input" data-shp-price="${i}" value="${x.price === null ? '' : x.price}" aria-label="Price of ${esc(it.name)} here"
            placeholder="${auto === null ? 'price' : fmt(auto).replace(/,/g, '')}" title="Leave empty for the list price${s.adjust ? ', moved by the shop\'s adjustment' : ''}"></label>
        <button type="button" class="btn btn-secondary btn-sm" data-shp="item-del" data-i="${i}" aria-label="Take ${esc(it.name)} out">&times;</button>
      </div>`;
  }
  function searchHits(s) {
    const q = ui.q.trim().toLowerCase();
    if (q.length < 2) return '<div class="tb-aw-hint">Type two letters or more to search the catalogue.</div>';
    const have = new Set(s.items.map(x => x.cat + ':' + x.key));
    const hits = [];
    Shops.CATS.forEach(cat => Shops.listOf(cat).forEach(it => {
      if (it && it.name && it.name.toLowerCase().includes(q)) hits.push({ cat, it });
    }));
    hits.sort((a, b) => a.it.name.toLowerCase().indexOf(q) - b.it.name.toLowerCase().indexOf(q) || a.it.name.localeCompare(b.it.name));
    const shown = hits.slice(0, 15);
    return shown.map(h => {
      const inIt = have.has(h.cat + ':' + h.it.key);
      return `
      <div class="tb-aw-hit">
        <span><b>${esc(h.it.name)}</b> <small>${CAT_NAMES[h.cat]}${h.it.type ? ' &middot; ' + esc(h.it.type) : ''}${typeof h.it.price === 'number' ? ' &middot; ' + fmt(h.it.price) + ' cr' : ''}</small></span>
        <button type="button" class="btn btn-secondary btn-sm" data-shp="item-add" data-cat="${h.cat}" data-key="${esc(h.it.key)}"${inIt ? ' disabled' : ''}>${inIt ? 'In stock' : 'Add'}</button>
      </div>`;
    }).join('') + (hits.length > shown.length ? `<div class="tb-aw-hint">${hits.length - shown.length} more: keep typing to narrow it down.</div>` : '')
      || '<div class="tb-aw-hint">Nothing in the catalogue by that name.</div>';
  }
  function editHtml(s) {
    const full = s.items.length >= Shops.LIMITS.items;
    return `
      <div class="shp-edit">
        <div class="shp-fields">
          <label class="shp-field shp-wide"><span>Name</span><span class="shp-row">
            <input class="contact-input" data-shp-in="name" maxlength="${Shops.LIMITS.name}" value="${esc(s.name)}" autocomplete="off">
            <button type="button" class="btn btn-secondary btn-sm" data-shp="rename" title="Roll a new name">Roll</button></span></label>
          <label class="shp-field"><span>Kind</span>
            <select data-shp-in="kind">${Shops.KINDS.map(k => `<option value="${k.key}"${s.kind === k.key ? ' selected' : ''}>${esc(k.name)}</option>`).join('')}</select></label>
          <label class="shp-field"><span>Prices</span><span class="shp-row">
            <input type="number" class="contact-input shp-adj" data-shp-in="adjust" min="-90" max="400" step="5" value="${s.adjust}" aria-label="Price adjustment in percent"><b>%</b></span></label>
          <label class="shp-field shp-wide"><span>What the players read</span>
            <textarea class="contact-input" data-shp-in="blurb" rows="2" maxlength="${Shops.LIMITS.blurb}">${esc(s.blurb)}</textarea></label>
        </div>
        <p class="cloud-note">Prices: ${esc(Shops.adjustWords(s.adjust))}. Type a price beside an item to set it yourself; leave it empty for the list price${s.adjust ? ' with the shop\'s adjustment' : ''}. Stock never runs out.</p>
        <div class="settings-section-label">Stock<span class="sell-count">${s.items.length}</span></div>
        <div class="shp-lines">${s.items.map((x, i) => itemLine(s, x, i)).join('') || '<div class="tb-aw-hint">Nothing in stock yet. Search the catalogue below.</div>'}</div>
        ${full ? `<div class="tb-aw-hint">${Shops.LIMITS.items} items is the most one shop holds.</div>` : `
        <input class="contact-input tb-aw-q" data-shp-in="q" value="${esc(ui.q)}" placeholder="Add stock: search weapons, armour, gear and vehicles..." aria-label="Search the catalogue" autocomplete="off" spellcheck="false">
        <div class="tb-aw-hits" data-shp-hits>${ui.q ? searchHits(s) : ''}</div>`}
      </div>`;
  }
  function cardHtml(s) {
    const open = ui.open === s.id, on = isLive(s.id);
    return `
      <div class="shp-card${open ? ' open' : ''}" data-shp-id="${esc(s.id)}">
        <div class="shp-head">
          <button type="button" class="shp-title" data-shp="toggle" aria-expanded="${open}">
            <b>${esc(s.name)}</b>${kindBadge(s.kind)}${on ? '<span class="shp-live">Open</span>' : ''}
            <small>${s.items.length} item${s.items.length === 1 ? '' : 's'} &middot; ${esc(Shops.adjustWords(s.adjust))}</small>
          </button>
          <span class="shp-acts">
            ${on ? '<button type="button" class="btn btn-secondary btn-sm" data-shp="close">Close</button>'
              : '<button type="button" class="btn btn-primary btn-sm" data-shp="deploy">Open to players</button>'}
            <button type="button" class="btn btn-secondary btn-sm" data-shp="copy" aria-label="Copy ${esc(s.name)}">Copy</button>
            <button type="button" class="btn btn-secondary btn-sm" data-shp="del" aria-label="Delete ${esc(s.name)}">&times;</button>
          </span>
        </div>
        ${s.blurb && !open ? `<p class="shp-blurb">${esc(s.blurb)}</p>` : ''}
        ${open ? editHtml(s) : ''}
      </div>`;
  }
  function html() {
    const v = view(), now = live(), mine = shops();
    const liveRows = now.map(s => `
        <div class="shp-open-row"><span><b>${esc(s.name)}</b>${kindBadge(s.kind)} <small>${s.items.length} items</small></span>
          <button type="button" class="btn btn-secondary btn-sm" data-shp="close" data-id="${esc(s.id)}">Close</button></div>`).join('');
    return `
      <div class="settings-section-label">Open to your players${now.length ? `<span class="sell-count">${now.length}</span>` : ''}</div>
      ${!v ? '<div class="gm-note">Open a campaign on the Campaign tab, then open shops to its players here. You can build shops without one.</div>'
        : now.length ? `<p class="cloud-note">These shops head each player's Market. Prices and stock are what you set; changes reach the players as you make them.</p>
          <div class="shp-open">${liveRows}</div>${now.length > 1 ? '<button type="button" class="btn btn-secondary btn-sm" data-shp="close-all">Close them all</button>' : ''}`
          : '<p class="cloud-note">No shop is open. Open one from your shops below and it heads each player\'s Market.</p>'}
      ${v && hooks.marketOff && hooks.marketOff() ? '<div class="gm-note">The open market is switched off (Campaign &rsaquo; Optional Rules): your players can buy only from the shops open here.</div>' : ''}

      <div class="settings-section-label">New shop</div>
      <div class="shp-new">
        <span class="shp-row">
          <select data-shp-in="vendor" aria-label="A ready-made shop">${Shops.KINDS.map(k => `<optgroup label="${esc(k.name)}">${Shops.VENDORS.filter(x => x.kind === k.key)
            .map(x => `<option value="${x.key}"${ui.vendor === x.key ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}</select>
          <button type="button" class="btn btn-secondary btn-sm" data-shp="vendor">Add this shop</button>
        </span>
        <span class="shp-row">
          <select data-shp-in="kind-roll" aria-label="What kind of shop to roll">
            <option value=""${!ui.kind ? ' selected' : ''}>Any kind</option>${Shops.KINDS.map(k => `<option value="${k.key}"${ui.kind === k.key ? ' selected' : ''}>${esc(k.name)}</option>`).join('')}</select>
          <button type="button" class="btn btn-primary btn-sm" data-shp="roll">Roll a random shop</button>
          <button type="button" class="btn btn-secondary btn-sm" data-shp="blank">Empty shop</button>
        </span>
      </div>
      <p class="cloud-note">${Shops.VENDORS.length} ready-made shops pick their stock from the catalogue; a random one takes a theme, a name and prices of its kind. Either way it is yours to change. Shops are kept with your Dossiers, so every campaign has them.</p>

      <div class="settings-section-label">Your shops${mine.length ? `<span class="sell-count">${mine.length}</span>` : ''}</div>
      ${mine.map(cardHtml).join('') || '<div class="cart-empty">No shops yet. Add a ready-made one or roll one above.</div>'}`;
  }
  function draw(host) { host.innerHTML = html(); }

  // ── Acting ──
  function act(b, host) {
    const a = b.dataset.shp, card = b.closest('[data-shp-id]'), s = card ? find(card.dataset.shpId) : null;
    if (a === 'vendor') { add(Shops.fromVendor(ui.vendor, hooks.genId())); return; }
    if (a === 'roll') { add(Shops.roll({ id: hooks.genId(), kind: ui.kind })); return; }
    if (a === 'blank') { add(Shops.tidyShop({ id: hooks.genId(), name: Shops.rollName(ui.kind || 'legal', Math.random), kind: ui.kind || 'legal', items: [] })); return; }
    if (a === 'close-all') { hooks.ask('Close every shop? Your players keep what they bought.', () => send([]).then(ok => { if (ok) hooks.redraw(); })); return; }
    if (a === 'close' && b.dataset.id) { closeShop(b.dataset.id); return; }
    if (!s) return;
    if (a === 'toggle') { ui.open = ui.open === s.id ? '' : s.id; ui.q = ''; draw(host); return; }
    if (a === 'deploy') { openShop(s.id); return; }
    if (a === 'close') { closeShop(s.id); return; }
    if (a === 'copy') { add(Shops.tidyShop(Object.assign(JSON.parse(JSON.stringify(s)), { id: hooks.genId(), name: (s.name + ' (copy)').slice(0, 60) }))); return; }
    if (a === 'del') {
      hooks.ask(`Delete ${s.name}?${isLive(s.id) ? ' It is open to your players and closes too.' : ''}`, () => {
        hooks.lib().shops = shops().filter(x => x.id !== s.id);
        hooks.save();
        if (isLive(s.id)) closeShop(s.id); else hooks.redraw();
      });
      return;
    }
    if (a === 'rename') { s.name = Shops.rollName(s.kind, Math.random); changed(s); draw(host); return; }
    if (a === 'item-add') {
      if (s.items.length >= Shops.LIMITS.items) return;
      const x = Shops.tidyItem({ cat: b.dataset.cat, key: b.dataset.key, price: null });
      if (!x || s.items.some(y => y.cat === x.cat && y.key === x.key)) return;
      s.items.push(x); changed(s);
      redrawEdit(host, s);
      return;
    }
    if (a === 'item-del') { s.items.splice(+b.dataset.i, 1); changed(s); redrawEdit(host, s); }
  }
  // Redraw one shop, keeping the search box as it was.
  function redrawEdit(host, s) {
    const card = host.querySelector(`[data-shp-id="${CSS.escape(s.id)}"]`);
    if (!card) { draw(host); return; }
    const q = card.querySelector('[data-shp-in="q"]'), had = q && document.activeElement === q;
    card.outerHTML = cardHtml(s);
    const q2 = host.querySelector(`[data-shp-id="${CSS.escape(s.id)}"] [data-shp-in="q"]`);
    if (q2 && had) { q2.focus(); q2.setSelectionRange(q2.value.length, q2.value.length); }
  }
  function onInput(e, host) {
    const el = e.target.closest('[data-shp-in], [data-shp-price]');
    if (!el) return;
    const card = el.closest('[data-shp-id]'), s = card ? find(card.dataset.shpId) : null;
    if (el.dataset.shpIn === 'q' && s) {
      ui.q = el.value;
      const box = card.querySelector('[data-shp-hits]');
      if (box) box.innerHTML = ui.q ? searchHits(s) : '';
    }
  }
  function onChange(e, host) {
    const el = e.target.closest('[data-shp-in], [data-shp-price]');
    if (!el) return;
    const k = el.dataset.shpIn;
    if (k === 'vendor') { ui.vendor = el.value; return; }
    if (k === 'kind-roll') { ui.kind = el.value; return; }
    const card = el.closest('[data-shp-id]'), s = card ? find(card.dataset.shpId) : null;
    if (!s || k === 'q') return;
    if (el.dataset.shpPrice !== undefined) {
      const x = s.items[+el.dataset.shpPrice];
      if (!x) return;
      x.price = el.value === '' ? null : Math.max(0, Math.min(99999999, Math.round(+el.value) || 0));
      changed(s);
      return;
    }
    const t = Shops.tidyShop(Object.assign({}, s, { [k]: el.value }));
    s[k] = t[k];
    changed(s);
    // The head shows the name, kind and prices; the stock shows each price.
    redrawEdit(host, s);
  }
  function render(host) {
    draw(host);
    host.addEventListener('click', e => { const b = e.target.closest('[data-shp]'); if (b && !b.disabled) act(b, host); });
    host.addEventListener('input', e => onInput(e, host));
    host.addEventListener('change', e => onChange(e, host));
    host.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-shp-in="q"]')) e.preventDefault(); });
  }
  function init(h) { hooks = h || {}; }
  return { init, render, html, ui };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = GMShops;
