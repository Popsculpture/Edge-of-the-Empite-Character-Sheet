'use strict';
// Force power checks, worked out: what each part of a power costs, which
// parts the character owns, and what a set of choices adds up to once the
// Force dice are rolled. No DOM here: the dice tray (app/dice.js) draws the
// spend panel from it, the HUD (app/sheet.js) builds the plan for a power,
// and wizard.js applies the price (strain, Conflict, a Destiny flip, dice
// committed to an ongoing effect).
//
// The costs come from the plain wording in data/force-powers-plain.js, which
// always opens with them: "Spend [FORCEPOINT][FORCEPOINT]: ...", "Commit
// [FORCE] ...", "Suffer 4 strain: ...", "Add an opposed Discipline check ...".
//
// Using dark side pips (EotE Core p.282, F&D Core p.281): flip a light side
// Destiny Point to dark and suffer 1 strain per dark pip used. A Force and
// Destiny character (one who tracks Morality) also gains 1 Conflict per pip.
const ForcePlan = (() => {
  const BANDS = ['engaged', 'short', 'medium', 'long', 'extreme'];
  const DIFF = { Easy: 1, Average: 2, Hard: 3, Daunting: 4, Formidable: 5 };
  const STATS = ['Brawn', 'Agility', 'Intellect', 'Cunning', 'Willpower', 'Presence'];

  const count = (s, tok) => (String(s || '').match(new RegExp('\\[' + tok + '\\]', 'g')) || []).length;

  // What one part of a power asks for, read from its wording.
  function cost(text) {
    const t = String(text || '');
    const out = { fp: 0, commit: 0, commitVar: false, strain: 0, check: null };
    const sp = t.match(/spend ((?:\[FORCEPOINT\])+)/i);
    if (sp) out.fp = count(sp[1], 'FORCEPOINT');
    const cm = t.match(/commit ((?:\[FORCE\])+)/i);
    if (cm) out.commit = count(cm[1], 'FORCE');
    else if (/commit one or more \[FORCE\]/i.test(t)) { out.commit = 1; out.commitVar = true; }
    else if (/commit one more \[FORCE\]/i.test(t)) out.commit = 1;
    const st = t.match(/^Suffer (\d+) strain/);
    if (st) out.strain = +st[1];
    out.check = check(t);
    out.passive = !out.fp && !out.commit && !out.strain && !out.check;
    return out;
  }

  // A check the user rolls along with the Force dice. Only the user's own:
  // "anyone affected must pass a Discipline check" is the target's.
  const SK = '[A-Z][a-z]+(?: \\([A-Z][a-z]+\\))?';
  const LEVEL = new RegExp(`\\b(?:[Aa]dd|pass|with) an? (Easy|Average|Hard|Daunting|Formidable) \\(((?:\\[DIFFICULTY\\])+)\\) (${SK}) check`);
  const LIST = new RegExp(`(?:[Rr]oll this together with|[Ww]hen rolled with|[Aa]dd|[Rr]oll) an? ((?:${SK})(?:(?:, | or )(?:${SK}))*) check`);
  function check(t) {
    const lv = t.match(LEVEL);
    if (lv && !/must\s*$/.test(t.slice(0, lv.index))) {
      const opposed = /^,? opposed by/.test(t.slice(lv.index + lv[0].length));
      return { skills: [lv[3]], diff: DIFF[lv[1]] || count(lv[2], 'DIFFICULTY'), level: lv[1], opposed };
    }
    const op = t.match(new RegExp(`opposed (${SK}) check`));
    if (op) return { skills: [op[1]], diff: 0, opposed: true };
    if (/together with your initiative check/.test(t)) return { skills: ['Cool', 'Vigilance'], diff: 0, init: true };
    const li = t.match(LIST);
    if (li) return { skills: li[1].split(/, | or /), diff: 0 };
    return null;
  }

  // A skill's dice for this character, by the skill's name.
  function skillPool(skillName, d, state) {
    const SW = (typeof window !== 'undefined' && window.SW) || {};
    const sk = (SW.skills || []).find(s => s.name === skillName);
    if (!sk || !d) return null;
    const chars = d.characteristics || (state && state.characteristics) || {};
    const useChar = (d.skill_char_overrides || {})[sk.key] || String(sk.characteristic || '').toLowerCase();
    const c = Math.max(0, chars[useChar] || 0), r = Math.max(0, (d.skill_ranks || {})[sk.key] || 0);
    const prof = Math.min(c, r);
    return {
      key: sk.key, name: sk.name, ability: Math.max(c, r) - prof, prof,
      boost: (d.skill_boost_added || {})[sk.key] || 0, adv: (d.skill_auto_advantage || {})[sk.key] || 0, ranks: r,
    };
  }

  // Everything the spend panel needs for one power: its basic form and each
  // owned upgrade (same name and wording grouped, so Range x2 is one row),
  // the character's numbers the wording refers to, and the base range band.
  function plan(power, state, d) {
    if (!power) return null;
    const owned = i => {
      const r = state && state.forcePowers && state.forcePowers[power.key];
      return !!(r && Array.isArray(r.upgrades) && r.upgrades[i]);
    };
    const rows = [];
    const by = new Map();
    (power.cells || []).forEach((c, i) => {
      if (!owned(i)) return;
      const k = c.name + '\u0000' + c.text;
      if (by.has(k)) { by.get(k).n++; return; }
      const row = Object.assign({ id: 'u' + i, name: c.name, text: c.text, n: 1 }, cost(c.text));
      by.set(k, row);
      rows.push(row);
    });
    // Ranks of the same upgrade name count together ("for each Range upgrade
    // you own"), even where the wording differs (Control rarely repeats).
    const ranks = {};
    (power.cells || []).forEach((c, i) => { if (owned(i)) ranks[c.name] = (ranks[c.name] || 0) + 1; });
    const stats = {};
    const chars = (d && d.characteristics) || (state && state.characteristics) || {};
    STATS.forEach(s => { stats[s] = chars[s.toLowerCase()] || 0; });
    const bandM = String(power.baseText || '').match(/\b(engaged|short|medium|long|extreme) range\b/);
    const rating = (d && d.force_rating) || 0;
    const free = d && d.force_available != null ? d.force_available : rating;
    const fad = !!(state && (state.game === 'fad' || state.mechanic === 'morality'));
    return {
      key: power.key, name: power.name, rating, free, fad,
      base: Object.assign({ id: 'base', name: 'Basic power', text: power.baseText, n: 1 }, cost(power.baseText)),
      rows, ranks, stats, d, state,
      band: bandM ? BANDS.indexOf(bandM[1]) : -1,
    };
  }

  // The wording with the character's own numbers filled in: "your Willpower"
  // becomes "your Willpower (3)", and "for each Range upgrade you own" says
  // how many that is.
  function words(row, p) {
    let t = String(row.text || '');
    t = t.replace(/\byour (Brawn|Agility|Intellect|Cunning|Willpower|Presence)\b/g, (m, s) => `${m} (${p.stats[s] || 0})`);
    t = t.replace(/\byour ranks in ([A-Z][a-z]+)\b/g, (m, s) => {
      const sp = skillPool(s, p.d, p.state);
      return sp ? `${m} (${sp.ranks})` : m;
    });
    t = t.replace(/\b(?:for each|per) ([A-Z][a-z]+) upgrade you own\b/g, (m, s) => `${m} (${p.ranks[s] || 0})`);
    t = t.replace(/\bequal to your Force rating\b/g, m => `${m} (${p.rating})`);
    return t;
  }

  // The choices, added up. picks: {rowId: times used (or dice, for "commit
  // one or more")}; dark: how many dark side pips are taken as Force points.
  function tally(p, roll, picks, dark) {
    const lt = Math.max(0, (roll && roll.lt) | 0), dk = Math.max(0, (roll && roll.dk) | 0);
    const useDark = Math.max(0, Math.min(dk, dark | 0));
    const all = [p.base, ...p.rows];
    let spent = 0, commit = 0, strain = 0;
    const used = [];
    for (const r of all) {
      const k = Math.max(0, (picks && picks[r.id]) | 0);
      if (!k || r.passive) continue;
      spent += r.fp * k;
      commit += r.commitVar ? k : r.commit * k;
      strain += r.strain * k;
      used.push({ row: r, k });
    }
    const points = lt + useDark;
    // Range: each use of a Range row adds a band per Range upgrade owned.
    let rangeTo = -1;
    if (p.band >= 0 && (picks && picks.base)) {
      const extra = used.filter(u => u.row.name === 'Range').reduce((n, u) => n + u.k * (p.ranks.Range || 0), 0);
      rangeTo = Math.min(BANDS.length - 1, p.band + extra);
    }
    return {
      points, spent, left: points - spent, over: spent > points,
      commit, overCommit: commit > Math.max(0, p.free), dark: useDark,
      strain: strain + useDark, conflict: p.fad ? useDark : 0, flip: useDark > 0,
      used, rangeFrom: p.band >= 0 ? BANDS[p.band] : '', rangeTo: rangeTo >= 0 ? BANDS[rangeTo] : '',
    };
  }

  // How many more times a part can be used: never past the Force points the
  // roll gave (light pips, plus any dark ones taken), never committing more
  // dice than are free, and once only for a part with no Force point cost
  // (a strain price, a check, a fixed commitment). commitVar rows count dice.
  function room(p, roll, picks, dark, row) {
    if (!row || row.passive) return 0;
    // Upgrades change the basic power, so they need it used first.
    if (row.id !== 'base' && !p.base.passive && !((picks && picks.base) | 0)) return 0;
    const T = tally(p, roll, picks, dark);
    const k = Math.max(0, (picks && picks[row.id]) | 0);
    const freeDice = Math.max(0, p.free) - T.commit;
    if (row.commitVar) return Math.max(0, freeDice);
    let n = row.fp ? Math.floor(Math.max(0, T.left) / row.fp) : Math.max(0, 1 - k);
    if (row.commit) n = Math.min(n, Math.floor(Math.max(0, freeDice) / row.commit));
    return Math.max(0, n);
  }
  const canAdd = (p, roll, picks, dark, row) => room(p, roll, picks, dark, row) > 0;
  // A part can be put back unless it is the basic power with upgrades still
  // picked on top of it.
  function canDrop(p, picks, row) {
    const k = Math.max(0, (picks && picks[row.id]) | 0);
    if (!k) return false;
    if (row.id === 'base' && k === 1) return !p.rows.some(r => ((picks && picks[r.id]) | 0) > 0);
    return true;
  }
  // Dark pips can only be put back while what they pay for still fits.
  function canDropDark(p, roll, picks, dark) {
    if ((dark | 0) <= 0) return false;
    return tally(p, roll, picks, (dark | 0) - 1).left >= 0;
  }

  // What a part does, without what it costs: "Spend [FORCEPOINT]: heal ..."
  // becomes "Heal ...". Only a leading price comes off.
  function effectText(text) {
    let t = String(text || '');
    const m = t.match(/^(?:Spend|Commit|Suffer)\b[^:]{0,160}:\s*/);
    if (m) t = t.slice(m[0].length);
    // "Commit [FORCE][FORCE] to keep ..." says what it does after "to".
    else t = t.replace(/^(?:After the power works, )?commit (?:\[FORCE\])+ to /i, '');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  // "one more target ... for each Magnitude upgrade you own", with N such
  // upgrades counted (times uses), becomes "N more targets": every number in
  // the clause before the phrase is multiplied, and the noun after it made
  // plural. Wording it can't do that to keeps the phrase as "(×N)".
  const NOUNS = /^(band|target|round|day|object|detail|copy|item|ally|illusion|minute|step|silhouette|wound|injury|creature|enemy)$/;
  const plural = w => /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(s|x|ch|sh)$/.test(w) ? w + 'es' : w + 's';
  function scaleClause(clause, N) {
    return clause.replace(/\b(one|\d+)((?: more)?)((?: [A-Za-z]+){0,2})/g, (m, num, more, rest) => {
      const n = (num === 'one' ? 1 : +num) * N;
      if (n === 1) return m;
      const ws = rest.split(' ');
      for (let i = 1; i < ws.length; i++) if (NOUNS.test(ws[i])) { ws[i] = plural(ws[i]); break; }
      return `${n}${more}${ws.join(' ')}`;
    });
  }
  function scaleText(t, p, k, fixedK) {
    const re = /\s*\b(?:for each|per) ([A-Z][a-z]+) upgrade you own\b/;
    let scaled = false;
    for (let guard = 0, m; guard < 4 && (m = t.match(re)); guard++) {
      scaled = true;
      const N = (p.ranks[m[1]] || 0) * (fixedK ? 1 : k);
      const before = t.slice(0, m.index), after = t.slice(m.index + m[0].length);
      const cs = Math.max(before.lastIndexOf(': '), before.lastIndexOf('. '), before.lastIndexOf('; ')) + 1;
      const clause = before.slice(cs);
      if (/\bonce\s*,?$/.test(before) || !/\b(one|\d+)\b/.test(clause.replace(/\[[A-Z]+\]/g, ''))) {
        t = `${before} (×${N})${after}`;
      } else {
        t = (before.slice(0, cs) + scaleClause(clause, N) + after).replace(/,\s*([.,;])/g, '$1');
        if (N > 1) t = t.replace('(or minute)', '(or minutes)');
      }
    }
    return { t, scaled };
  }

  // The plain numbers a part comes to over k uses (each ability can be used
  // more than once unless it says otherwise: EotE Core p.286). Read from the
  // wording with the character's numbers already filled in: "heal wounds
  // equal to your Intellect (3)" used three times is "9 wounds healed".
  // Grouped under the heading a choice of effects has ("Heal ...: ...
  // Harm: ..."), so each reads apart: [{sec: 'Heal', items: ['9 wounds healed']}].
  const DONE = { heal: 'healed', deal: 'dealt', recover: 'recovered', suffer: 'suffered', gain: 'gained', give: 'gained', inflict: 'dealt', inflicting: 'dealt' };
  const NUMW = { one: 1, two: 2, three: 3 };
  const AMOUNT = /\b(heals?|deals?|recovers?|suffers?|gains?|gives you|inflict(?:s|ing)?)\s+(?:(\d+|one|two|three) (more )?((?:system )?strain|wounds?|Conflict|damage)\b|((?:system )?strain|wounds?|damage) equal to your [A-Z][a-z]+(?: rating)? \((\d+)\))/g;
  function totals(text, k) {
    const heads = [];
    const hre = /(?:^|[.:] )([A-Z][a-z]+)(?: \([^)]*\))?: /g;
    for (let h; (h = hre.exec(text));) heads.push({ at: h.index, sec: h[1] });
    const groups = [];
    AMOUNT.lastIndex = 0;
    for (let m; (m = AMOUNT.exec(text));) {
      let verb = m[1].toLowerCase().replace(/ you$/, '');
      verb = verb === 'inflicting' ? verb : verb.replace(/s$/, '');
      // "... 1 wound for each Force point you spent (4)" counts the points,
      // not the uses.
      const per = text.slice(AMOUNT.lastIndex, AMOUNT.lastIndex + 60).match(/^[^.]*?\bfor each Force point you spent \((\d+)\)/);
      const n = (m[2] ? (NUMW[m[2]] || +m[2]) : +m[6]) * (per ? +per[1] : Math.max(1, k | 0));
      let noun = m[4] || m[5];
      if (/^wounds?$/.test(noun)) noun = n === 1 ? 'wound' : 'wounds';
      const head = heads.filter(h => h.at <= m.index).pop();
      const sec = head ? head.sec : '';
      let g = groups.find(x => x.sec === sec);
      if (!g) groups.push(g = { sec, items: [] });
      g.items.push(`${n} ${m[3] ? 'more ' : ''}${noun} ${DONE[verb] || verb}`);
    }
    return groups;
  }

  // The wording without the sentences that don't apply to this roll: "If you
  // used any dark side pips, ..." when none were, or "If you used no dark
  // side pips, ..." when some were. For the totals only; the text stays whole.
  function onlyIf(text, usedDark) {
    return String(text).split(/(?<=\.)\s+/).filter(s => usedDark
      ? !/\b[Ii]f you used no dark side pips\b/.test(s)
      : !/\b[Ii]f you used (?:any )?dark side pips\b/.test(s)).join(' ');
  }

  // The effects of the parts picked, in the character's own numbers. A part
  // used k times that scales with its upgrades says the total, so Magnitude
  // used twice with one Magnitude upgrade reads "2 more targets". checkOk:
  // false when the paired skill check failed, so parts that need it are marked.
  function effects(p, roll, picks, dark, checkOk) {
    const T = tally(p, roll, picks, dark);
    const out = [];
    for (const u of T.used) {
      const r = u.row;
      const sc = scaleText(effectText(r.text), p, u.k, r.commitVar);
      const scaled = sc.scaled;
      const t = words({ text: sc.t }, p)
        .replace(/\bfor each Force point you spent\b/g, m => `${m} (${T.spent})`);
      const times = !scaled && u.k > 1 && !r.commitVar ? u.k : 0;
      const fails = !!(r.check && checkOk === false);
      out.push({
        id: r.id, name: r.name, text: t, times, fails, sum: totals(onlyIf(t, T.dark > 0), times || 1),
        commit: r.commitVar ? u.k : r.commit * u.k,
      });
    }
    return { lines: out, T };
  }

  return { cost, plan, words, tally, skillPool, room, canAdd, canDrop, canDropDark, effectText, effects, totals, BANDS };
})();

if (typeof window !== 'undefined') window.ForcePlan = ForcePlan;
if (typeof module !== 'undefined' && module.exports) module.exports = ForcePlan;
