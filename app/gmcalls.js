'use strict';
// The GM's side of calling for checks (app/calls.js has the player's):
//   - Call for Roll, a panel in the GM's dice tray: skill, difficulty, what
//     it is for, then a tap on a player (or the whole party) sends it. A
//     scene's check fills it in (GM.init hook call -> openForm).
//   - The rolls as they come back: each is logged on the campaign's desk
//     (GM.logRolls) and cleared from the cloud. The panel lists the calls
//     still waiting and the latest rolls.
//   - A floating dice button for Game Master mode (app/chatheads.js): drag
//     it to either edge; a tap shows or hides the tray, and it counts the
//     calls still waiting.
//
//   GMCalls.init(hooks)
//     table()          the GM's table view (Cloud.table.view()), or null
//     call(check, uids) -> promise of how many were called
//     drop(id)         take a call back (or clear one) -> promise
//     log(calls)       keep rolled calls on the desk -> the ids now kept
//     rolls()          the desk's log; dropRoll(id) takes one out
//     show(), hide()   let the tray show on any tab, or stop
//     icon             the dice picture for the floating button
//     redraw()         the page, after the log changed
const GMCalls = (() => {
  const DIFFS = ['Simple', 'Easy', 'Average', 'Hard', 'Daunting', 'Formidable'];
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  let hooks = null, dock = null, isOpen = false, note = '';
  let form = { skill: '', difficulty: 2, text: '', src: '' };
  const dropping = new Set();
  const gmMode = () => document.body.classList.contains('gm-mode');
  const table = () => (hooks && hooks.table ? hooks.table() : null);
  const players = T => ((T && T.members) || []).filter(m => m.charId);

  // ── The panel ──
  function build() {
    const inner = document.querySelector('#dc-console .dc-inner');
    if (!inner) return false;
    if (document.getElementById('dc-gm')) return true;
    const panel = document.createElement('div');
    panel.id = 'dc-gm';
    panel.className = 'dcg';
    panel.hidden = true;
    const after = document.getElementById('dc-call');
    inner.insertBefore(panel, after ? after.nextSibling : inner.firstChild);
    const acts = inner.querySelector('.dc-actions');
    if (acts) acts.insertAdjacentHTML('afterbegin', '<button type="button" class="dc-btn dcg-toggle" data-dcg="toggle" aria-expanded="false">Call for Roll</button>');
    return true;
  }
  function formHtml() {
    const skills = typeof SW !== 'undefined' && SW.skills ? SW.skills : [];
    return `
      <div class="dcg-head"><b>Call for a check</b>
        <button type="button" class="dc-call-later" data-dcg="close">Close</button></div>
      <div class="dcg-form">
        <select class="contact-input dcg-skill" data-dcg-in="skill" aria-label="Skill">${skillOptions(skills)}</select>
        <select class="contact-input dcg-diff" data-dcg-in="difficulty" aria-label="Difficulty">${DIFFS.map((n, i) =>
          `<option value="${i}"${i === form.difficulty ? ' selected' : ''}>${n}</option>`).join('')}</select>
        <input class="contact-input dcg-text" data-dcg-in="text" maxlength="200" placeholder="What it is for (optional)" aria-label="What it is for" value="${esc(form.text)}">
      </div>
      ${form.src ? '<div class="dcg-from">From a scene: the rolls are logged under its check too.</div>' : ''}
      <div class="dcg-who" id="dcg-who"></div>
      <div class="dcg-note" id="dcg-note" role="status"></div>
      <div class="dcg-lists" id="dcg-lists"></div>`;
  }
  // The skill picker: every skill, grouped as the sheet groups them. A
  // skill a scene asked for that is not on the list stays at the top.
  function skillOptions(skills) {
    const groups = [];
    for (const s of skills) {
      const g = s.type || 'Other';
      let grp = groups.find(x => x.name === g);
      if (!grp) groups.push(grp = { name: g, list: [] });
      grp.list.push(s.name);
    }
    const opt = n => `<option value="${esc(n)}"${n === form.skill ? ' selected' : ''}>${esc(n)}</option>`;
    const known = skills.some(s => s.name === form.skill);
    return `<option value=""${form.skill ? '' : ' selected'}>Pick a skill</option>`
      + (form.skill && !known ? opt(form.skill) : '')
      + groups.map(g => `<optgroup label="${esc(g.name)}">${g.list.map(opt).join('')}</optgroup>`).join('');
  }
  function whoHtml(T) {
    if (!T) return '<span class="dcg-empty">Open a campaign you run to call for checks.</span>';
    const list = players(T);
    if (!list.length) return '<span class="dcg-empty">Nobody at the table has a character yet.</span>';
    return `<span class="dcg-lab">Send to</span>
      <button type="button" class="dc-btn dc-roll" data-dcg="send" data-to="all">Whole party</button>
      ${list.map(m => `<button type="button" class="dc-btn" data-dcg="send" data-to="${esc(m.uid)}">${esc(m.charName || m.name || 'Player')}</button>`).join('')}`;
  }
  function listsHtml(T) {
    const waiting = ((T && T.calls) || []).filter(c => c.status === 'waiting').sort((a, b) => (b.at || 0) - (a.at || 0));
    const rolls = (hooks.rolls ? hooks.rolls() : []).slice(-6).reverse();
    const row = (who, what, out, small, act, id, label, extra) => `<li class="sc-call-row${out.cls}"><b>${esc(who)}</b>
        <span>${esc(what)}</span><span class="sc-call-out">${out.html}</span>${small ? `<small>${esc(small)}</small>` : ''}
        <button type="button" class="sc-x" data-dcg="${act}" data-id="${esc(id)}" aria-label="${label}" title="${label}">&times;</button>${extra || ''}</li>`;
    let h = '';
    if (waiting.length) {
      h += `<div class="dcg-sub">Waiting<span class="sell-count">${waiting.length}</span></div><ul class="sc-calls">${waiting.map(c =>
        row(c.charName || 'A player', Calls.title(c), { cls: '', html: '<i>waiting</i>' }, '', 'take', c.id, 'Take it back')).join('')}</ul>`;
    }
    if (rolls.length) {
      h += `<div class="dcg-sub">Latest rolls</div><ul class="sc-calls">${rolls.map(e =>
        row(e.who || 'A player', Calls.title(e), { cls: e.result.s > 0 ? ' ok' : ' bad', html: esc(Calls.summary(e.result)) },
          Calls.diceLine(e.result.dice), 'unlog', e.id, 'Remove from the log', Calls.spendBoxHtml(e))).join('')}</ul>`;
    }
    return h;
  }
  function paint() {
    const T = table();
    const who = document.getElementById('dcg-who'), lists = document.getElementById('dcg-lists'), n = document.getElementById('dcg-note');
    if (who) who.innerHTML = whoHtml(T);
    if (lists) lists.innerHTML = listsHtml(T);
    if (n) n.textContent = note;
  }
  function setOpen(v) {
    if (!build()) return;
    isOpen = v;
    const panel = document.getElementById('dc-gm');
    if (v) { panel.innerHTML = formHtml(); paint(); }
    panel.hidden = !v;
    const t = document.querySelector('[data-dcg="toggle"]');
    if (t) { t.setAttribute('aria-expanded', String(v)); t.classList.toggle('on', v); }
  }
  // Show the tray with Call for Roll open, filled in (a scene's check).
  function openForm(pre) {
    const p = pre || {};
    form = { skill: String(p.skill || ''), difficulty: Math.max(0, Math.min(5, p.difficulty | 0)), text: String(p.text || ''), src: String(p.src || '') };
    note = '';
    showTray();
    setOpen(true);
    const first = document.querySelector('#dcg-who [data-dcg="send"]');
    if (first) first.focus({ preventScroll: true });
  }
  // From the tray's own button: start from the check the tray holds, if any.
  function toggle() {
    if (isOpen) { setOpen(false); return; }
    const c = typeof Dice !== 'undefined' && Dice.context ? Dice.context() : null;
    if (c && c.skill) form = { skill: c.skill, difficulty: Math.max(0, Math.min(5, c.difficulty | 0)), text: '', src: '' };
    note = '';
    setOpen(true);
  }
  function send(to) {
    const T = table();
    if (!T) return;
    if (!form.skill.trim()) { note = 'Pick the skill first.'; paint(); return; }
    const list = players(T), one = list.find(m => m.uid === to);
    const uids = to === 'all' ? list.map(m => m.uid) : one ? [one.uid] : [];
    const check = Object.assign({}, form);
    note = 'Sending…'; paint();
    hooks.call(check, uids).then(n => {
      note = `${Calls.title(check)} sent to ${to === 'all' ? `the whole party (${n})` : (one.charName || 'them')}.`;
      paint();
      if (typeof Sound !== 'undefined') Sound.play('comm');
    }, err => { note = (err && err.message) || String(err); paint(); });
  }

  // ── The floating button ──
  function showTray() {
    if (hooks.show) hooks.show();
    if (typeof Dice !== 'undefined') Dice.open();
  }
  function tapDock() {
    if (typeof Dice === 'undefined') return;
    if (Dice.isOpen()) { Dice.close(); if (hooks.hide) hooks.hide(); } else showTray();
  }
  function renderDock(T) {
    if (typeof ChatHeads === 'undefined') return;
    if (!dock) dock = ChatHeads.stack({ id: 'gm-dice-dock', key: 'sw_gm_dice_spot', side: 'right', y: 0.7, cls: 'gm-dice-dock',
      label: 'Dice tray', onTap: tapDock, onDismiss: () => renderDock(table()) });
    if (!gmMode()) { dock.render([]); return; }
    const waiting = ((T && T.calls) || []).filter(c => c.status === 'waiting').length;
    dock.render([{ key: 'dice', text: '', cls: 'gm-dice-head', unread: waiting,
      label: waiting ? `Dice tray: ${waiting} call${waiting === 1 ? '' : 's'} waiting` : 'Dice tray' }]);
    const h = dock.head('dice'), i = h && h.querySelector('i');
    if (i && hooks.icon && !i.querySelector('svg')) i.innerHTML = hooks.icon;
    clearTray();
  }
  // The button stays clear of the open tray: above it, back in its own
  // spot once the tray closes.
  function clearTray() {
    const d = dock && dock.dock(), c = document.getElementById('dc-console');
    if (!d || !c) return;
    dock.rerender();
    d.style.visibility = '';
    const open = getComputedStyle(c).display !== 'none';
    if (!open) return;
    const top = c.getBoundingClientRect().top, cur = parseFloat(d.style.top) || 0;
    // (The tray's own tab sticks up 34px above it.) A tray that fills the
    // screen, on a phone, leaves no room: the button waits until it closes.
    if (cur + ChatHeads.HEAD <= top - 42) return;
    const bar = document.getElementById('site-header');
    const want = top - ChatHeads.HEAD - 46, minY = (bar ? bar.getBoundingClientRect().bottom : 60) + 8;
    if (want < minY) d.style.visibility = 'hidden';
    else d.style.top = want + 'px';
  }
  let watching = false;
  function watchTray() {
    const c = document.getElementById('dc-console');
    if (watching || !c || typeof ResizeObserver === 'undefined') return;
    watching = true;
    new ResizeObserver(() => { if (dock && gmMode()) clearTray(); }).observe(c);
  }

  // The table or the page changed: log what came back, then redraw.
  function update() {
    if (!hooks) return;
    const T = table();
    if (T && hooks.log) {
      const rolled = (T.calls || []).filter(c => c.status === 'rolled');
      if (rolled.length) {
        // Each is cleared from the cloud once; the page is redrawn for new ones.
        const fresh = (hooks.log(rolled) || []).filter(id => !dropping.has(id));
        fresh.forEach(id => {
          dropping.add(id);
          hooks.drop(id).catch(() => dropping.delete(id));
        });
        if (fresh.length && hooks.redraw) hooks.redraw();
      }
    }
    watchTray();
    renderDock(T);
    if (isOpen && !gmMode()) setOpen(false);
    else if (isOpen) paint();
  }

  function init(h) {
    hooks = h || {};
    build();
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('[data-dcg]');
      if (!b) return;
      const a = b.dataset.dcg;
      if (a === 'toggle') toggle();
      else if (a === 'close') setOpen(false);
      else if (a === 'send') send(b.dataset.to);
      else if (a === 'take') hooks.drop(b.dataset.id).catch(err => { note = (err && err.message) || String(err); paint(); });
      else if (a === 'unlog') { if (hooks.dropRoll) hooks.dropRoll(b.dataset.id); paint(); if (hooks.redraw) hooks.redraw(); }
    });
    // Spending a roll's Threat and Despair, wherever the roll is listed.
    const rollOf = id => (hooks.rolls ? hooks.rolls() : []).find(x => x.id === id);
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('[data-gmspend]');
      if (!b) return;
      const r = rollOf(b.dataset.id);
      if (!r) return;
      if (b.dataset.gmspend === 'open') { if (typeof Dice !== 'undefined') Calls.gmSpendOpen(r, Dice.spendLists(r.skill)); return; }
      const words = Calls.gmSpendDone(r, b.dataset.gmspend === 'save');
      if (words && hooks.setGmSpend) hooks.setGmSpend(r.id, words);
      paint();
      if (hooks.redraw) hooks.redraw();
    });
    Calls.onPick('gm', (scope, kind, i, d, set) => {
      const r = rollOf(scope.slice(3));
      if (r) Calls.gmSpendPick(r, kind, i, d, set);
    });
    document.addEventListener('input', e => {
      const f = e.target.closest && e.target.closest('[data-dcg-in]');
      if (!f) return;
      const k = f.dataset.dcgIn;
      form[k] = k === 'difficulty' ? (+f.value || 0) : f.value;
    });
    document.addEventListener('change', e => {
      const f = e.target.closest && e.target.closest('[data-dcg-in]');
      if (!f) return;
      const k = f.dataset.dcgIn;
      form[k] = k === 'difficulty' ? (+f.value || 0) : f.value;
    });
    update();
  }

  return { init, update, openForm, isOpen: () => isOpen };
})();
