'use strict';
// The GM's side of calling for checks (app/calls.js has the player's):
//   - Call for Roll, a panel in the GM's dice tray: skill, difficulty, what
//     it is for, then a tap on a player (or the whole party) sends it. A
//     scene's check fills it in (GM.init hook call -> openForm).
//   - The rolls as they come back: each is logged on the campaign's desk
//     (GM.logRolls) and cleared from the cloud. The panel lists the calls
//     still waiting and the latest rolls.
//   - A floating dice button (app/chatheads.js), in Game Master mode and in
//     Play: drag it to either edge; a tap shows or hides the tray, and for
//     the GM it counts the calls still waiting.
//
//   GMCalls.init(hooks)
//     table()          the GM's table view (Cloud.table.view()), or null
//     call(check, uids) -> promise of how many were called
//     drop(id)         take a call back (or clear one) -> promise
//     log(calls)       keep rolled calls on the desk -> the ids now kept
//     rolls()          the desk's log; dropRoll(id) takes one out
//     show(), hide()   let the tray show on any tab, or stop
//     dock()           false while Settings has the floating button off
//     icon             the dice picture for the floating button
//     redraw()         the page, after the log changed
//     foes()           the encounter's foes, for a contested check:
//                      [{id, name, stats: {ch: {br, ag, ...}, skills: [[name, rank]]}}]
const GMCalls = (() => {
  const DIFFS = ['Simple', 'Easy', 'Average', 'Hard', 'Daunting', 'Formidable'];
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  let hooks = null, dock = null, isOpen = false, note = '';
  // A contested check (vs) is rolled against an opponent's pool instead of
  // a set difficulty: who (a foe from the encounter, or a name typed in),
  // the skill they oppose with, and their characteristic and ranks.
  // vsAuto: the opposing skill is the suggested one, so it follows the skill called for.
  const noVs = () => ({ vs: false, vsFoe: '', vsName: '', vsSkill: '', vsAuto: true, vsCh: 2, vsRank: 0 });
  // The skill that usually opposes each one (EotE Core, the skill entries in
  // Chapter 3). Only a suggestion: the GM can pick another.
  const OPPOSED = { Charm: 'Cool', Coercion: 'Discipline', Deception: 'Discipline', Leadership: 'Discipline', Negotiation: 'Cool',
    Skulduggery: 'Perception', Stealth: 'Perception', Perception: 'Stealth', Vigilance: 'Stealth' };
  let form = Object.assign({ skill: '', difficulty: 2, text: '', src: '' }, noVs());
  const dropping = new Set();
  const gmMode = () => document.body.classList.contains('gm-mode');
  // The floating button shows in Play and in Game Master mode (both wear
  // body.play-mode), unless Settings has switched it off.
  const docked = () => document.body.classList.contains('play-mode') && (!hooks || !hooks.dock || hooks.dock());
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
        <select class="contact-input dcg-skill" data-dcg-in="skill" aria-label="Skill">${skillOptions(skills, form.skill, 'Pick a skill')}</select>
        <select class="contact-input dcg-diff" data-dcg-in="difficulty" aria-label="Difficulty">${DIFFS.map((n, i) =>
          `<option value="${i}"${!form.vs && i === form.difficulty ? ' selected' : ''}>${n}</option>`).join('')}
          <option value="vs"${form.vs ? ' selected' : ''}>Contested</option></select>
        <input class="contact-input dcg-text" data-dcg-in="text" maxlength="200" placeholder="What it is for (optional)" aria-label="What it is for" value="${esc(form.text)}">
      </div>
      <div class="dcg-vs" id="dcg-vs"${form.vs ? '' : ' hidden'}>${form.vs ? vsHtml() : ''}</div>
      ${form.src ? '<div class="dcg-from">From a scene: the rolls are logged under its check too.</div>' : ''}
      <div class="dcg-who" id="dcg-who"></div>
      <div class="dcg-note" id="dcg-note" role="status"></div>
      <div class="dcg-lists" id="dcg-lists"></div>`;
  }
  // The skill picker: every skill, grouped as the sheet groups them. A
  // skill a scene asked for that is not on the list stays at the top.
  function skillOptions(skills, cur, none) {
    const groups = [];
    for (const s of skills) {
      const g = s.type || 'Other';
      let grp = groups.find(x => x.name === g);
      if (!grp) groups.push(grp = { name: g, list: [] });
      grp.list.push(s.name);
    }
    const opt = n => `<option value="${esc(n)}"${n === cur ? ' selected' : ''}>${esc(n)}</option>`;
    const known = skills.some(s => s.name === cur);
    return `<option value=""${cur ? '' : ' selected'}>${none}</option>`
      + (cur && !known ? opt(cur) : '')
      + groups.map(g => `<optgroup label="${esc(g.name)}">${g.list.map(opt).join('')}</optgroup>`).join('');
  }
  // ── A contested check ──
  const allSkills = () => (typeof SW !== 'undefined' && SW.skills ? SW.skills : []);
  const foes = () => (hooks && hooks.foes ? hooks.foes() || [] : []);
  const clamp = (v, hi) => Math.max(0, Math.min(hi, Math.round(+v) || 0));
  // The opposing dice: the higher of characteristic and ranks in Difficulty
  // dice, as many of them as the lower upgraded to Challenge.
  function vsPool() {
    const c = clamp(form.vsCh, 6), r = clamp(form.vsRank, 5);
    const up = Math.min(c, r);
    return { d: Math.max(c, r) - up, c: up };
  }
  // A foe's dice come from their skill: none until it is picked.
  const vsNeedsSkill = () => form.vs && !!form.vsFoe && !form.vsSkill;
  function vsSuggest() {
    if (!form.vsAuto && form.vsSkill) return;
    form.vsSkill = OPPOSED[form.skill] || '';
    form.vsAuto = true;
  }
  function vsPoolHtml() {
    if (vsNeedsSkill()) {
      const f = foes().find(x => x.id === form.vsFoe);
      return `<span class="dcg-vs-wait">Pick the skill ${esc(f ? f.name : 'they')} oppose${f ? 's' : ''} with to set the dice.</span>`;
    }
    const p = vsPool();
    const dice = '<i class="rl-die es k-challenge"></i>'.repeat(p.c) + '<i class="rl-die es k-difficulty"></i>'.repeat(p.d);
    const words = [p.c ? `${p.c} Challenge` : '', p.d ? `${p.d} Difficulty` : ''].filter(Boolean).join(' + ') || 'no dice';
    return `<span class="rl-pool" aria-hidden="true">${dice}</span> Opposed by ${words}`;
  }
  // A foe's characteristic and ranks for the opposing skill fill themselves in.
  const CH = { Brawn: 'br', Agility: 'ag', Intellect: 'int', Cunning: 'cun', Willpower: 'will', Presence: 'pr' };
  const norm = n => String(n || '').toLowerCase().replace(/[^a-z]/g, '');
  function vsFill() {
    const f = foes().find(x => x.id === form.vsFoe), sk = allSkills().find(x => x.name === form.vsSkill);
    if (!f || !sk) return;
    const st = f.stats || {};
    form.vsCh = clamp((st.ch || {})[CH[sk.characteristic]], 6);
    const has = (st.skills || []).find(([n]) => norm(n) === norm(sk.name));
    form.vsRank = has ? clamp(has[1], 5) : 0;
  }
  function vsHtml() {
    const list = foes();
    const num = (k, label, hi) => `<label class="dcg-num">${label}<input type="number" class="contact-input" data-dcg-vs="${k}" min="0" max="${hi}" inputmode="numeric" value="${clamp(form[k === 'ch' ? 'vsCh' : 'vsRank'], hi)}"></label>`;
    return `<span class="dcg-lab">Against</span>
      <select class="contact-input dcg-vs-foe" data-dcg-vs="foe" aria-label="Who the check is against">
        ${list.map(f => `<option value="${esc(f.id)}"${f.id === form.vsFoe ? ' selected' : ''}>${esc(f.name)}</option>`).join('')}
        <option value=""${form.vsFoe ? '' : ' selected'}>${list.length ? 'Someone else' : 'Someone'}</option></select>
      ${form.vsFoe ? '' : `<input class="contact-input dcg-vs-name" data-dcg-vs="name" maxlength="80" placeholder="Who (optional)" aria-label="Who the check is against" value="${esc(form.vsName)}">`}
      <select class="contact-input dcg-vs-skill" data-dcg-vs="skill" aria-label="The skill they oppose with">${skillOptions(allSkills(), form.vsSkill, 'Their skill')}</select>
      ${vsNeedsSkill() ? '' : num('ch', 'Characteristic', 6) + num('rank', 'Ranks', 5)}
      <span class="dcg-vs-pool" id="dcg-vs-pool">${vsPoolHtml()}</span>
      ${typeof Reference !== 'undefined' && Reference.link ? Reference.link('opposed', 'Opposed checks') : ''}`;
  }
  function paintVs() {
    const box = document.getElementById('dcg-vs');
    if (!box) return;
    box.hidden = !form.vs;
    box.innerHTML = form.vs ? vsHtml() : '';
  }
  function setDifficulty(v) {
    if (v === 'vs') {
      if (!form.vs) {
        form.vs = true;
        const list = foes();
        if (!form.vsFoe && list.length) form.vsFoe = list[0].id;
        vsSuggest();
        vsFill();
      }
    } else { form.vs = false; form.difficulty = clamp(v, 5); }
    paintVs();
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
    form = Object.assign({ skill: String(p.skill || ''), difficulty: Math.max(0, Math.min(5, p.difficulty | 0)), text: String(p.text || ''), src: String(p.src || '') }, noVs());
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
    if (c && c.skill) form = Object.assign({ skill: c.skill, difficulty: Math.max(0, Math.min(5, c.difficulty | 0)), text: '', src: '' }, noVs());
    note = '';
    setOpen(true);
  }
  function send(to) {
    const T = table();
    if (!T) return;
    if (!form.skill.trim()) { note = 'Pick the skill first.'; paint(); return; }
    if (vsNeedsSkill()) { note = 'Pick the skill they oppose with first.'; paint(); return; }
    const list = players(T), one = list.find(m => m.uid === to);
    const uids = to === 'all' ? list.map(m => m.uid) : one ? [one.uid] : [];
    const check = { skill: form.skill, difficulty: form.difficulty, text: form.text, src: form.src };
    if (form.vs) {
      const p = vsPool(), f = foes().find(x => x.id === form.vsFoe);
      check.vs = { name: f ? f.name : form.vsName.trim(), skill: form.vsSkill, d: p.d, c: p.c };
      check.difficulty = Math.min(5, p.d + p.c);   // what an older player app rolls against
    }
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
      label: 'Dice tray', onTap: tapDock, onDismiss: () => { if (hooks.dismiss) hooks.dismiss(); renderDock(table()); } });
    if (!docked()) { dock.render([]); document.body.classList.remove('dice-docked'); return; }
    const waiting = ((T && T.calls) || []).filter(c => c.status === 'waiting').length;
    dock.render([{ key: 'dice', text: '', cls: 'gm-dice-head', unread: waiting,
      label: waiting ? `Dice tray: ${waiting} call${waiting === 1 ? '' : 's'} waiting` : 'Dice tray' }]);
    const h = dock.head('dice'), i = h && h.querySelector('i');
    if (i && hooks.icon && !i.querySelector('svg')) i.innerHTML = hooks.icon;
    document.body.classList.add('dice-docked');
    clearTray();
  }
  // The button stays clear of the open tray: above it, back in its own
  // spot once the tray closes. While the button is up it is the way to open
  // and close the tray, so the tray's own tab is hidden (body.dice-docked).
  function clearTray() {
    const d = dock && dock.dock(), c = document.getElementById('dc-console');
    if (!d || !c) return;
    dock.rerender();
    d.style.visibility = '';
    document.body.classList.add('dice-docked');
    const open = getComputedStyle(c).display !== 'none';
    if (!open) return;
    const top = c.getBoundingClientRect().top, cur = parseFloat(d.style.top) || 0;
    // A tray that fills the screen, on a phone, leaves no room: the button
    // waits until it closes, and the tray's tab comes back to close it with.
    if (cur + ChatHeads.HEAD <= top - 8) return;
    const bar = document.getElementById('site-header');
    const want = top - ChatHeads.HEAD - 12, minY = (bar ? bar.getBoundingClientRect().bottom : 60) + 8;
    if (want < minY) { d.style.visibility = 'hidden'; document.body.classList.remove('dice-docked'); }
    else d.style.top = want + 'px';
  }
  let watching = false;
  function watchTray() {
    const c = document.getElementById('dc-console');
    if (watching || !c || typeof ResizeObserver === 'undefined') return;
    watching = true;
    new ResizeObserver(() => { if (dock && docked()) clearTray(); }).observe(c);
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
    const typed = e => {
      const f = e.target.closest && e.target.closest('[data-dcg-in]');
      if (f) {
        const k = f.dataset.dcgIn;
        if (k === 'difficulty') { if (e.type === 'change') setDifficulty(f.value); return; }
        form[k] = f.value;
        // A new skill called for brings its usual opposing skill along.
        if (k === 'skill' && e.type === 'change' && form.vs && form.vsAuto) { vsSuggest(); vsFill(); paintVs(); }
        return;
      }
      // The contested check's own boxes.
      const v = e.target.closest && e.target.closest('[data-dcg-vs]');
      if (!v) return;
      const k = v.dataset.dcgVs;
      if (k === 'name') form.vsName = v.value;
      else if (k === 'ch' || k === 'rank') {
        form[k === 'ch' ? 'vsCh' : 'vsRank'] = clamp(v.value, k === 'ch' ? 6 : 5);
        const pool = document.getElementById('dcg-vs-pool');
        if (pool) pool.innerHTML = vsPoolHtml();
      } else if (e.type === 'change') {
        if (k === 'foe') form.vsFoe = v.value;
        else { form.vsSkill = v.value; form.vsAuto = !v.value; }
        vsFill();
        paintVs();
      }
    };
    document.addEventListener('input', typed);
    document.addEventListener('change', typed);
    update();
  }

  return { init, update, openForm, isOpen: () => isOpen };
})();
