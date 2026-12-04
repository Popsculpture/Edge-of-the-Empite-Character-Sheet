'use strict';
// Game Master mode's Jobs tab: a generator (data/jobs.js) and the GM's job
// log. Jobs live in the GM's own store (app/gm.js), so they save and sync
// with the rest of the prep.
//
// A job: {id, title, status, client, job, site, brief, pay, opposition,
// complication, notes, foes, encId, share, paidTo, paid, t}. The crew only
// ever sees publicDoc(): never the opposition, complication or notes. A job
// is "posted" while the table holds a copy of it under the same id.
//
// wizard.js gives this module what it cannot reach itself through init():
//   redraw()  ask(message, onYes)  notice(message)  genId()  goto(tab)
//   table()   the table view when this device is its GM, else null
//   putJob(id, doc)  dropJob(id)  award(uids, xp, credits, note)  (promises)
//   boardOff()  the campaign has switched its players' Job Board off
const GMJobs = (() => {
  let hooks = {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const str = (v, n) => String(v == null ? '' : v).slice(0, n);
  const money = v => Math.max(0, Math.min(99999999, Math.round(+v) || 0));
  const fmt = v => money(v).toLocaleString('en-US');
  const TABLES = ['client', 'job', 'site', 'opposition', 'complication'];
  const STATUS = { open: 'Open', done: 'Done, unpaid', paid: 'Paid', failed: 'Failed' };
  const LIMITS = { title: 60, client: 160, job: 200, site: 200, brief: 600, opposition: 300, complication: 300, notes: 2000 };
  const PUBLIC = ['title', 'client', 'job', 'site', 'brief', 'pay'];

  // ── What is saved ──────────────────────────────────────────────────────
  function tidyJob(j) {
    if (!j || typeof j !== 'object' || !j.id) return null;
    const out = { id: str(j.id, 40), status: STATUS[j.status] ? j.status : 'open', pay: money(j.pay), t: +j.t || 0, encId: str(j.encId, 40) };
    Object.keys(LIMITS).forEach(k => { out[k] = str(j[k], LIMITS[k]); });
    out.foes = (Array.isArray(j.foes) ? j.foes : []).filter(f => f && f.name).slice(0, 12)
      .map(f => ({ name: str(f.name, 60), size: Math.max(0, Math.min(12, Math.round(+f.size) || 0)), count: Math.max(1, Math.min(8, Math.round(+f.count) || 1)) }));
    out.share = j.share && typeof j.share === 'object' ? { each: money(j.share.each), xp: Math.max(0, Math.min(1000, Math.round(+j.share.xp) || 0)) } : null;
    out.paidTo = (Array.isArray(j.paidTo) ? j.paidTo : []).map(u => str(u, 128)).filter(Boolean).slice(0, 20);
    out.paid = j.paid && typeof j.paid === 'object' ? { t: +j.paid.t || 0, each: money(j.paid.each), xp: Math.max(0, +j.paid.xp || 0), n: Math.max(0, +j.paid.n || 0) } : null;
    return out;
  }
  function tidy(list) { return (Array.isArray(list) ? list : []).map(tidyJob).filter(Boolean).slice(0, 100); }
  function tidyDraft(d) {
    const out = { band: 1, pay: 0, locks: {} };
    TABLES.forEach(k => { out[k] = -1; });
    if (!d || typeof d !== 'object') return out;
    TABLES.forEach(k => {
      const i = Math.round(+d[k]);
      const rows = ((SW.jobTables || {})[k] || {}).rows || [];
      out[k] = d[k] != null && i >= 0 && i < rows.length ? i : -1;
      if (d.locks && d.locks[k]) out.locks[k] = true;
    });
    out.band = Math.max(0, Math.min(3, d.band == null ? 1 : Math.round(+d.band) || 0));
    out.pay = money(d.pay);
    return out;
  }

  // ── The generator ──────────────────────────────────────────────────────
  const pick = (n, rand) => Math.floor((rand || Math.random)() * n);
  // Roll every table that is not locked (or just the one named).
  function roll(draft, only, rand) {
    (only ? [only] : TABLES).forEach(k => {
      if (!only && draft.locks[k]) return;
      draft[k] = pick(SW.jobTables[k].rows.length, rand);
    });
    return draft;
  }
  // A round figure for the whole crew inside the chosen band.
  function rollPay(draft, rand) {
    const b = SW.jobPayBands[draft.band] || SW.jobPayBands[1];
    const step = b.max > 10000 ? 500 : 100;
    draft.pay = b.min + step * pick(Math.floor((b.max - b.min) / step) + 1, rand);
    return draft;
  }
  const rowOf = (draft, k) => (draft[k] >= 0 ? SW.jobTables[k].rows[draft[k]] : null);
  function jobFromDraft(draft, id) {
    const c = rowOf(draft, 'client'), j = rowOf(draft, 'job'), s = rowOf(draft, 'site'), o = rowOf(draft, 'opposition'), x = rowOf(draft, 'complication');
    const title = j && s ? `${j.short}: ${s.short}` : j ? j.short : s ? `A job at ${s.short}` : '';
    return tidyJob({
      id, t: Date.now(), status: 'open', title: title.charAt(0).toUpperCase() + title.slice(1),
      client: c ? c.text : '', job: j ? j.text : '', site: s ? s.text : '', brief: '', pay: draft.pay,
      opposition: o ? o.text : '', complication: x ? x.text : '', notes: '', foes: o ? o.foes : [],
    });
  }
  const crWord = n => (n === 1 ? 'credit' : 'credits');
  const crWords = n => `${fmt(n)} ${crWord(n)}`;
  // What the crew is told.
  function publicDoc(job) {
    const out = { status: job.status, pay: money(job.pay), at: job.t || Date.now() };
    ['title', 'client', 'job', 'site', 'brief'].forEach(k => { out[k] = str(job[k], LIMITS[k]); });
    out.paidNote = job.paid && (job.paid.each || job.paid.xp)
      ? `Paid out: ${[job.paid.each && crWords(job.paid.each), job.paid.xp && job.paid.xp + ' XP'].filter(Boolean).join(' and ')} each` : '';
    return out;
  }
  // An even split; what does not divide stays with the GM.
  function split(total, n) { return n > 0 ? { each: Math.floor(money(total) / n), left: money(total) % n } : { each: 0, left: money(total) }; }

  // ── The store and the table ────────────────────────────────────────────
  function store() {
    const d = GM.get();
    if (!Array.isArray(d.jobs)) d.jobs = [];
    if (!d.draft || !d.draft.locks) d.draft = tidyDraft(d.draft);
    return d;
  }
  const table = () => (hooks.table ? hooks.table() : null);
  const posted = job => { const T = table(); return !!(T && (T.shared.jobs || []).some(x => x.id === job.id)); };
  const oops = err => hooks.notice((err && err.message) || String(err));
  const timers = {};
  // A change to a posted job follows to the crew, once the typing pauses.
  function follow(job, now) {
    clearTimeout(timers[job.id]);
    if (!posted(job)) return;
    const send = () => { if (posted(job)) hooks.putJob(job.id, publicDoc(job)).catch(oops); };
    if (now) send(); else timers[job.id] = setTimeout(send, 800);
  }

  // ── Paying the crew ────────────────────────────────────────────────────
  let _pay = null, _busy = false;   // the open pay panel: {id, skip, credits, xp}
  // Send each player their share, one at a time, noting who has theirs so a
  // failure part-way can be finished without paying anyone twice.
  async function payOut(job, uids) {
    if (_busy || job.status === 'paid') return false;
    _busy = true;
    try {
      const note = str('Job: ' + (job.title || 'Untitled job'), 120);
      for (const uid of uids) {
        if (job.paidTo.includes(uid)) continue;
        await hooks.award([uid], job.share.xp, job.share.each, note);
        job.paidTo.push(uid);
        GM.save();
      }
      job.status = 'paid';
      job.paid = { t: Date.now(), each: job.share.each, xp: job.share.xp, n: job.paidTo.length };
      GM.save();
      _pay = null;
      follow(job, true);
      return true;
    } catch (err) {
      hooks.notice(`${(err && err.message) || err}\n\n${job.paidTo.length ? `${job.paidTo.length} already paid. Press Pay again to finish the rest.` : 'Nobody has been paid.'}`);
      return false;
    } finally {
      _busy = false;
      hooks.redraw();
    }
  }
  function payPanel(job, T) {
    const members = T.members || [];
    const on = members.filter(m => !_pay.skip.has(m.uid));
    const started = job.paidTo.length > 0;
    const sh = started && job.share ? job.share : { each: split(_pay.credits, on.length).each, xp: _pay.xp };
    const left = split(_pay.credits, on.length).left;
    return `
      <div class="jb-pay">
        <div class="settings-section-label">Pay the crew</div>
        <div class="jb-chips">${members.map(m => {
          const got = job.paidTo.includes(m.uid);
          return `<button type="button" class="jb-chip${!_pay.skip.has(m.uid) ? ' on' : ''}" data-jb-act="pay-who" data-uid="${esc(m.uid)}" aria-pressed="${!_pay.skip.has(m.uid)}"${got ? ' disabled' : ''}>${esc(str(m.charName || 'Player', 40))}${got ? ' &#10003; paid' : ''}</button>`;
        }).join('') || '<span class="gm-note">Nobody has joined the campaign yet.</span>'}</div>
        ${started ? `<div class="crit-note">Finishing a payment: ${crWords(sh.each)} and ${sh.xp} XP each.</div>` : `
        <div class="jb-pay-nums">
          <label><span>Credits for the crew</span><input class="contact-input" type="number" min="0" max="99999999" inputmode="numeric" data-jb-pay="credits" value="${_pay.credits}"></label>
          <label><span>XP each</span><input class="contact-input" type="number" min="0" max="1000" inputmode="numeric" data-jb-pay="xp" value="${_pay.xp}"></label>
        </div>
        <div class="jb-each" data-jb-each>${eachText(on.length, left)}</div>`}
        <div class="gm-acts">
          <button type="button" class="btn btn-primary btn-sm" data-jb-act="pay-send" data-id="${esc(job.id)}"${on.length && !_busy ? '' : ' disabled'}>Send it</button>
          <button type="button" class="btn btn-secondary btn-sm" data-jb-act="pay-cancel">Cancel</button>
        </div>
      </div>`;
  }
  function eachText(n, left) {
    if (!n) return 'Choose who shares in it.';
    const each = split(_pay.credits, n).each;
    return `Each of ${n} gets <b>${fmt(each)}</b> ${crWord(each)}${_pay.xp ? ` and <b>${_pay.xp}</b> XP` : ''}.${left ? ` ${fmt(left)} left over.` : ''}`;
  }

  // ── Drawing ────────────────────────────────────────────────────────────
  let _genOpen = true;
  function generatorHtml() {
    const d = store(), g = d.draft;
    const rows = TABLES.map(k => {
      const t = SW.jobTables[k], locked = !!g.locks[k];
      return `
        <div class="jb-gen${locked ? ' locked' : ''}">
          <div class="jb-gen-h"><span>${t.label}</span><em class="jb-who${t.secret ? ' secret' : ''}">${t.secret ? 'You only' : 'Crew sees'}</em></div>
          <select class="contact-input" data-jb-gen="${k}" aria-label="${t.label}">
            <option value="-1">Not rolled</option>
            ${t.rows.map((r, i) => `<option value="${i}"${g[k] === i ? ' selected' : ''}>${i + 1}. ${esc(r.text)}</option>`).join('')}
          </select>
          ${g[k] >= 0 ? `<div class="jb-gen-text">${esc(t.rows[g[k]].text)}</div>` : ''}
          <div class="jb-gen-acts">
            <button type="button" class="btn btn-secondary btn-sm" data-jb-act="roll-one" data-key="${k}">Roll d12</button>
            <button type="button" class="btn btn-secondary btn-sm jb-lock${locked ? ' on' : ''}" data-jb-act="lock" data-key="${k}" aria-pressed="${locked}">${locked ? 'Locked' : 'Lock'}</button>
          </div>
        </div>`;
    }).join('');
    return `
      <details class="tb-tool jb-generator" data-jb-fold${_genOpen ? ' open' : ''}>
        <summary><span>Generator</span><span class="tb-tool-sub">roll, pick or lock</span></summary>
        <div class="tb-tool-body">
          <div class="gm-bar"><button type="button" class="btn btn-primary btn-sm" data-jb-act="roll-all">Roll all</button></div>
          ${rows}
          <div class="jb-gen">
            <div class="jb-gen-h"><span>Payment</span><em class="jb-who">Crew sees</em></div>
            <div class="jb-pay-row">
              <select class="contact-input" data-jb-gen="band" aria-label="How rough the job is">
                ${SW.jobPayBands.map((b, i) => `<option value="${i}"${g.band === i ? ' selected' : ''}>${b.label}: ${fmt(b.min)} to ${fmt(b.max)}</option>`).join('')}
              </select>
              <input class="contact-input" type="number" min="0" max="99999999" inputmode="numeric" data-jb-gen="pay" value="${g.pay || ''}" placeholder="Credits" aria-label="Credits for the crew">
              <button type="button" class="btn btn-secondary btn-sm" data-jb-act="roll-pay">Suggest</button>
            </div>
          </div>
          <div class="gm-acts"><button type="button" class="btn btn-primary btn-sm" data-jb-act="make">Make this job</button></div>
        </div>
      </details>`;
  }
  function jobCard(job, T) {
    const tg = Sheet.cardToggle('gmjob:' + job.id, { inner: true });
    const up = posted(job);
    const id = `data-id="${esc(job.id)}"`;
    const field = (k, label, rows) => `
        <label class="jb-f"><span>${label}</span>${rows
          ? `<textarea class="contact-input" rows="${rows}" maxlength="${LIMITS[k]}" data-jb-field="${k}" ${id}>${esc(job[k])}</textarea>`
          : `<input class="contact-input" maxlength="${LIMITS[k]}" data-jb-field="${k}" ${id} value="${esc(job[k])}">`}</label>`;
    const live = job.status === 'open' || job.status === 'done';
    const hasEnc = job.encId && GM.get().encounters.some(e => e.id === job.encId);
    const paidLine = job.paid ? `Paid ${job.paid.n || 'the crew'}${job.paid.n ? (job.paid.n === 1 ? ' player' : ' players') : ''}${job.paid.each || job.paid.xp ? `: ${crWords(job.paid.each)} and ${job.paid.xp} XP each` : ''}.` : '';
    return `
      <div class="comp-card gm-card jb-job st-${job.status}${tg.cls}"${tg.attrs}>
        <div class="pf-card-bar">
          <span class="pf-tag">${STATUS[job.status]}</span>
          <input class="pg-nickname" data-jb-field="title" ${id} value="${esc(job.title)}" placeholder="Untitled job" maxlength="60" spellcheck="false" aria-label="Job title">
          <span class="jb-credits">${job.pay ? Sheet.CREDIT_ICON + fmt(job.pay) : ''}</span>
          ${tg.chev}
        </div>
        <div class="comp-model">${up ? '<b class="jb-up">On the crew\'s board</b>' : 'Not posted'}${job.client ? ' &middot; ' + esc(job.client) : ''}</div>
        <div class="card-detail">
          <div class="settings-section-label">The crew sees</div>
          ${field('client', 'Client')}${field('job', 'The job', 2)}${field('site', 'Site', 2)}${field('brief', 'Briefing', 3)}
          <label class="jb-f"><span>Payment for the crew (credits)</span><input class="contact-input" type="number" min="0" max="99999999" inputmode="numeric" data-jb-field="pay" ${id} value="${job.pay || ''}"${job.status === 'paid' || job.paidTo.length ? ' disabled' : ''}></label>
          <div class="settings-section-label">Only you see</div>
          ${field('opposition', 'Opposition', 2)}${field('complication', 'Complication', 2)}${field('notes', 'Your notes', 3)}
          ${job.foes.length ? `<div class="crit-note">Build encounter adds: ${esc(job.foes.map(f => `${f.count > 1 ? f.count + ' × ' : ''}${f.name}${f.size ? ` (group of ${f.size})` : ''}`).join(', '))}.</div>` : ''}
          ${paidLine ? `<div class="crit-note">${esc(paidLine)}</div>` : ''}
          ${_pay && _pay.id === job.id && T ? payPanel(job, T) : `
          <div class="gm-acts">
            ${T ? (up ? `<button type="button" class="btn btn-secondary btn-sm" data-jb-act="unpost" ${id}>Take off the board</button>`
                      : `<button type="button" class="btn btn-primary btn-sm" data-jb-act="post" ${id}>Post to the crew</button>`) : ''}
            <button type="button" class="btn btn-secondary btn-sm" data-jb-act="encounter" ${id}>${hasEnc ? 'Open encounter' : 'Build encounter'}</button>
            <button type="button" class="btn btn-secondary btn-sm" data-jb-act="copy" ${id}>Copy for the crew</button>
          </div>
          <div class="gm-acts">
            ${job.status === 'open' ? `<button type="button" class="btn btn-secondary btn-sm" data-jb-act="done" ${id}>Mark done</button>` : ''}
            ${live ? (T ? `<button type="button" class="btn btn-primary btn-sm" data-jb-act="pay" ${id}>Pay the crew</button>`
                        : `<button type="button" class="btn btn-secondary btn-sm" data-jb-act="paid-off" ${id}>Mark paid</button>`) : ''}
            ${live && !job.paidTo.length ? `<button type="button" class="btn btn-secondary btn-sm" data-jb-act="fail" ${id}>Failed</button>` : ''}
            ${job.status === 'done' || job.status === 'failed' ? `<button type="button" class="btn btn-secondary btn-sm" data-jb-act="reopen" ${id}>Reopen</button>` : ''}
            <button type="button" class="btn btn-secondary btn-sm" data-jb-act="del" ${id}>Delete</button>
          </div>`}
        </div>
      </div>`;
  }
  function html() {
    const d = store(), T = table();
    const live = d.jobs.filter(j => j.status === 'open' || j.status === 'done');
    const past = d.jobs.filter(j => j.status === 'paid' || j.status === 'failed');
    return `
      <div class="step-header"><h2>Jobs</h2>
        <p>Roll up work for the crew, keep what only you should know, and post it to their Job Board. Pay it out from here when it is done.</p></div>
      ${T ? '' : '<div class="gm-note">Open a campaign on the Campaign tab to post jobs to your players and pay them. Everything else works without one.</div>'}
      ${T && hooks.boardOff && hooks.boardOff() ? '<div class="gm-note">The Job Board is switched off for your players, under Campaign &rsaquo; Optional Rules. Jobs you post wait there, unseen, until you switch it back on.</div>' : ''}
      ${generatorHtml()}
      <div class="gm-bar"><button type="button" class="btn btn-secondary btn-sm" data-jb-act="blank">New blank job</button></div>
      <div class="settings-section-label">Job log<span class="sell-count">${live.length}</span></div>
      <div class="play-inv play-comp gm-list">${live.map(j => jobCard(j, T)).join('') || '<div class="cart-empty">No jobs yet. Roll one above.</div>'}</div>
      ${past.length ? `<div class="settings-section-label">Finished<span class="sell-count">${past.length}</span></div>
      <div class="play-inv play-comp gm-list">${past.map(j => jobCard(j, T)).join('')}</div>` : ''}`;
  }

  // ── Buttons and fields ─────────────────────────────────────────────────
  function add(job) {
    const d = store();
    if (d.jobs.length >= 100) { hooks.notice('The log holds up to 100 jobs. Delete an old one first.'); return false; }
    d.jobs.unshift(job);
    if (!Sheet.cardToggle('gmjob:' + job.id).open) Sheet.toggleCard('gmjob:' + job.id);
    return true;
  }
  const copyText = job => {
    const p = publicDoc(job);
    return [p.title || 'A job', p.client && 'Client: ' + p.client, p.job && 'Job: ' + p.job, p.site && 'Where: ' + p.site, p.brief, p.pay && `Pays: ${fmt(p.pay)} credits`].filter(Boolean).join('\n');
  };
  function act(b) {
    const d = store(), g = d.draft, a = b.dataset.jbAct, T = table();
    const done = () => { GM.save(); hooks.redraw(); };
    if (a === 'roll-all') { roll(g); if (!g.pay) rollPay(g); done(); return; }
    if (a === 'roll-one') { roll(g, b.dataset.key); done(); return; }
    if (a === 'roll-pay') { rollPay(g); done(); return; }
    if (a === 'lock') { const k = b.dataset.key; if (g.locks[k]) delete g.locks[k]; else g.locks[k] = true; done(); return; }
    if (a === 'make') { if (add(jobFromDraft(g, hooks.genId()))) done(); return; }
    if (a === 'blank') { if (add(tidyJob({ id: hooks.genId(), t: Date.now(), foes: [] }))) done(); return; }
    if (a === 'pay-cancel') { _pay = null; hooks.redraw(); return; }
    if (a === 'pay-who') {
      if (!_pay) return;
      const u = b.dataset.uid;
      if (_pay.skip.has(u)) _pay.skip.delete(u); else _pay.skip.add(u);
      hooks.redraw();
      return;
    }
    const job = d.jobs.find(j => j.id === b.dataset.id);
    if (!job) return;
    const name = job.title || 'Untitled job';
    if (a === 'post') { hooks.putJob(job.id, publicDoc(job)).then(() => hooks.redraw()).catch(oops); return; }
    if (a === 'unpost') { hooks.dropJob(job.id).then(() => hooks.redraw()).catch(oops); return; }
    if (a === 'copy') {
      const ok = () => hooks.notice('Copied: the title, client, job, site, briefing and pay.');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(copyText(job)).then(ok, () => hooks.notice(copyText(job)));
      else hooks.notice(copyText(job));
      return;
    }
    if (a === 'encounter') {
      // Onto the Table, ready to run.
      if (job.encId && GM.openEncounter(job.encId)) { hooks.goto('gm-table'); return; }
      const id = GM.buildEncounter(name, job.foes);
      if (!id) return;
      job.encId = id;
      GM.openEncounter(id);
      hooks.goto('gm-table');
      return;
    }
    if (a === 'done' || a === 'fail' || a === 'reopen') {
      job.status = a === 'done' ? 'done' : a === 'fail' ? 'failed' : 'open';
      follow(job, true); done(); return;
    }
    if (a === 'paid-off') {
      hooks.ask(`Mark "${name}" as paid? No table is open, so no credits are sent from here.`, () => {
        job.status = 'paid'; job.paid = { t: Date.now(), each: 0, xp: 0, n: 0 }; done();
      });
      return;
    }
    if (a === 'pay') {
      if (!T) return;
      _pay = { id: job.id, skip: new Set(), credits: job.pay, xp: job.share ? job.share.xp : 0 };
      hooks.redraw();
      return;
    }
    if (a === 'pay-send') {
      if (!T || !_pay || _pay.id !== job.id) return;
      const on = (T.members || []).filter(m => !_pay.skip.has(m.uid) && !job.paidTo.includes(m.uid));
      if (!on.length) { hooks.notice('Choose who gets paid.'); return; }
      const started = job.paidTo.length > 0;
      const share = started && job.share ? job.share : { each: split(_pay.credits, on.length).each, xp: Math.max(0, Math.min(1000, Math.round(+_pay.xp) || 0)) };
      if (share.each > 1000000) { hooks.notice('One player can be sent at most 1,000,000 credits at a time.'); return; }
      if (!share.each && !share.xp) {
        hooks.ask(`Mark "${name}" as paid without sending credits or XP?`, () => {
          job.status = 'paid'; job.paid = { t: Date.now(), each: 0, xp: 0, n: 0 }; _pay = null; follow(job, true); done();
        });
        return;
      }
      const who = on.map(m => m.charName || 'a player').join(', ');
      hooks.ask(`Send ${crWords(share.each)} and ${share.xp} XP each to ${who}?`, () => {
        if (job.status === 'paid' || _busy) return;
        job.share = share; GM.save();
        payOut(job, on.map(m => m.uid));
      });
      return;
    }
    if (a === 'del') {
      const up = posted(job);
      hooks.ask(`Delete "${name}"?${up ? ' It also comes off the crew\'s board.' : ''}${job.status === 'paid' ? ' What it paid stays paid.' : ''}`, () => {
        const gone = () => { const s = store(); s.jobs = s.jobs.filter(j => j.id !== job.id); clearTimeout(timers[job.id]); done(); };
        if (up) hooks.dropJob(job.id).then(gone).catch(oops); else gone();
      });
    }
  }
  function field(el, typed) {
    const d = store();
    const gk = el.dataset.jbGen;
    if (gk) {
      if (gk === 'pay') { d.draft.pay = money(el.value); GM.save(); return; }
      if (typed) return;
      d.draft[gk] = Math.round(+el.value);
      d.draft = tidyDraft(d.draft);
      GM.save(); hooks.redraw();
      return;
    }
    const pk = el.dataset.jbPay;
    if (pk) {
      if (!_pay) return;
      _pay[pk] = pk === 'xp' ? Math.max(0, Math.min(1000, Math.round(+el.value) || 0)) : money(el.value);
      const T = table(), line = el.closest('.jb-pay').querySelector('[data-jb-each]');
      const n = T ? (T.members || []).filter(m => !_pay.skip.has(m.uid)).length : 0;
      if (line) line.innerHTML = eachText(n, split(_pay.credits, n).left);
      return;
    }
    const k = el.dataset.jbField;
    if (!k || !typed) return;
    const job = d.jobs.find(j => j.id === el.dataset.id);
    if (!job) return;
    job[k] = k === 'pay' ? money(el.value) : str(el.value, LIMITS[k]);
    GM.save();
    if (PUBLIC.includes(k)) follow(job);
  }
  // The tab's container outlives each draw, so it is wired once.
  function wire(root) {
    if (root._jbWired) return;
    root._jbWired = true;
    root.addEventListener('click', e => { const b = e.target.closest('[data-jb-act]'); if (b) act(b); });
    const on = typed => e => { const el = e.target.closest('[data-jb-gen], [data-jb-field], [data-jb-pay]'); if (el && (typed || el.tagName === 'SELECT')) field(el, typed && el.tagName !== 'SELECT'); };
    root.addEventListener('input', on(true));
    root.addEventListener('change', on(false));
    root.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('[data-jb-fold]')) _genOpen = e.target.open; }, true);
  }
  function render(root) { root.innerHTML = html(); wire(root); }

  function init(h) { hooks = h || {}; }
  return { init, render, tidy, tidyDraft, roll, rollPay, jobFromDraft, publicDoc, split, payOut };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = GMJobs;
