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

  // A power whose basic form is a choice (Heal or Harm, Protect or Unleash,
  // Ebb or Flow) says so with headings: "Heal (...): ... Harm: ...". Each use
  // is one or the other, never both (F&D Core p.292, p.300), and an upgrade
  // with the same headings works differently for each.
  const HEAD = /(?:^|(?<=\. ))([A-Z][a-z]+)(?: \(([^)]*)\))?: /g;
  function heads(text) {
    const out = [];
    HEAD.lastIndex = 0;
    for (let m; (m = HEAD.exec(String(text || '')));) out.push({ at: m.index, end: m.index + m[0].length, name: m[1], note: m[2] || '' });
    return out;
  }
  function sidesOf(text) {
    const names = [...new Set(heads(text).map(h => h.name))];
    return names.length >= 2 ? names : [];
  }
  // The wording for one side: what comes before the headings (shared), then
  // that side's part. A heading's note ("light side users only") is kept.
  function sideText(text, side, sides) {
    const t = String(text || '');
    const hs = heads(t).filter(h => sides.includes(h.name));
    if (hs.length < 2 && !(hs.length === 1 && hs[0].at === 0)) return t;
    const i = hs.findIndex(h => h.name === side);
    if (i < 0) return '';
    const pre = t.slice(0, hs[0].at).trim();
    let part = t.slice(hs[i].end, i + 1 < hs.length ? hs[i + 1].at : t.length).trim();
    part = part.charAt(0).toUpperCase() + part.slice(1);
    const note = hs[i].note ? ` ${hs[i].note.charAt(0).toUpperCase() + hs[i].note.slice(1)}.` : '';
    return `${pre ? pre + ' ' : ''}${part}${note}`;
  }

  // Which parts can be used only once per check. Each power's own answer,
  // checked against its write-up, is in data/force-rules.js (power.repeat);
  // this reading of the wording is only for a power that file doesn't list:
  // most basic powers and one-off Control effects can't be repeated; Range,
  // Magnitude, Strength, Duration and Number upgrades can.
  const MULTI_BASE = new Set(['fp_influence', 'fp_enhance', 'fp_manipulate']);
  const SCALE = /^(Range|Magnitude|Strength|Duration|Number)$/;
  const MULTI_WORDS = /\badd \[SUCCESS\]|\bremove one condition|\bheal someone wounds|\bread the surface thoughts|\btrack one more target|\bhide or create extra things|\bseveral times\b/;
  function isOnce(key, name, text, base) {
    if (/\bonly once per check\b|\b[Oo]nce per (?:session|encounter|character)\b/.test(text)) return true;
    if (base) return !MULTI_BASE.has(key) && !/\bseveral times\b|\bonce for every point\b/.test(text);
    if (key === 'fp_enhance' && name === 'Range') return true;   // Force Leap's reach: once
    if (/\b[Gg]ive the attack\b/.test(text)) return true;         // a weapon quality, given once
    if (name === 'Range' && !/\bfor each Range upgrade\b/.test(text)) return true;
    if (SCALE.test(name) || MULTI_WORDS.test(text)) return false;
    return true;
  }
  // Conflict a part gives its user each time ("Harm gives you 1 Conflict").
  const selfConflict = t => { const m = String(t).match(/\b(?:gives you|[Yy]ou (?:both |and they each )?gain) (\d+) Conflict\b/); return m ? +m[1] : 0; };

  // Everything the spend panel needs for one power: its basic form and each
  // owned upgrade (same name and wording grouped, so Range x2 is one row),
  // the character's numbers the wording refers to, and the base range band.
  // side: for a power with a choice (Heal or Harm), which one this use is.
  function plan(power, state, d, side) {
    if (!power) return null;
    const owned = i => {
      const r = state && state.forcePowers && state.forcePowers[power.key];
      return !!(r && Array.isArray(r.upgrades) && r.upgrades[i]);
    };
    const sides = sidesOf(power.baseText);
    if (sides.length) side = sides.includes(side) ? side : sides[0];
    else side = '';
    const tx = t => side ? sideText(t, side, sides) : String(t || '');
    // i: the cell's index, or -1 for the basic power.
    const rep = power.repeat;
    const once = (i, name, text) => rep
      ? (i < 0 ? rep.base : rep.cells[i]) === 'once'
      : isOnce(power.key, name, text, i < 0);
    const mk = (id, name, text, i) => Object.assign({ id, name, text, n: 1 }, cost(text),
      { once: once(i, name, text), conflict: selfConflict(text) });
    const rows = [];
    const by = new Map();
    (power.cells || []).forEach((c, i) => {
      if (!owned(i)) return;
      const text = tx(c.text);
      if (!text) return;
      const k = c.name + '\u0000' + text;
      if (by.has(k)) { by.get(k).n++; return; }
      const row = mk('u' + i, c.name, text, i);
      by.set(k, row);
      rows.push(row);
    });
    // A box that lowers what another of its name commits ("takes only
    // [FORCE] committed instead of [FORCE][FORCE]", Imbue's second Duration).
    for (const r of rows) {
      const m = r.text.match(/\bonly ((?:\[FORCE\])+) committed instead of ((?:\[FORCE\])+)/);
      if (!m) continue;
      const to = count(m[1], 'FORCE'), from = count(m[2], 'FORCE');
      rows.forEach(o => { if (o !== r && o.name === r.name && o.commit === from) o.commit = to; });
    }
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
    const fad = !!(state && (state.game === 'fad' || state.mechanic === 'morality' || typeof Engine !== 'undefined' && Engine.moralityAlongside(state)));
    return {
      key: power.key, name: power.name, rating, free, fad, sides, side,
      base: mk('base', side || 'Basic power', tx(power.baseText), -1),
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
    let spent = 0, commit = 0, strain = 0, own = 0;
    const used = [];
    for (const r of all) {
      const k = Math.max(0, (picks && picks[r.id]) | 0);
      if (!k || r.passive) continue;
      spent += r.fp * k;
      commit += r.commitVar ? k : r.commit * k;
      strain += r.strain * k;
      own += (r.conflict || 0) * k;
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
      // Conflict only counts for a character who tracks Morality.
      strain: strain + useDark, conflict: p.fad ? useDark + own : 0, flip: useDark > 0,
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
    if (row.once) n = Math.min(n, Math.max(0, 1 - k));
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
    const m = t.match(/^(?:After the power works, )?(?:[Ss]pend|[Cc]ommit|Suffer)\b[^:]{0,160}:\s*/);
    if (m) t = t.slice(m[0].length);
    // "Commit [FORCE][FORCE] to keep ..." says what it does after "to".
    else t = t.replace(/^(?:After the power works, )?commit (?:\[FORCE\])+ to /i, '').replace(/^Spend (?:\[FORCEPOINT\])+ to /, '');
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
    // "Heal wounds ..." (a side's wording, capitalised) reads like "heal".
    text = text.charAt(0).toLowerCase() + text.slice(1);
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
        id: r.id, name: r.name, text: t, times, fails,
        // Conflict means nothing to a character without Morality.
        sum: totals(onlyIf(t, T.dark > 0), times || 1)
          .map(g => ({ sec: g.sec, items: p.fad ? g.items : g.items.filter(x => !/Conflict/.test(x)) })).filter(g => g.items.length),
        commit: r.commitVar ? u.k : r.commit * u.k,
      });
    }
    return { lines: out, T };
  }

  // What the target, or the GM, needs to resist or face each part picked, in
  // this character's numbers: the opposed checks and what sets their
  // difficulty, what soak doesn't stop, and the penalties the power puts on
  // others, scaled by the upgrades used. From the power write-ups (F&D Core
  // pp.284-305, EotE Core pp.286-293) and the sidebar on resisting Force
  // powers (F&D Core p.282). Lines may carry [SYMBOL] tokens.
  const opp = (mine, theirs, stat) => `Opposed check: you add your ${mine}, and the target's ${theirs} sets the difficulty: [DIFFICULTY] for the higher of its ${stat} and ${theirs} ranks, upgraded to [CHALLENGE] once for each point of the lower.`;
  // Powers aimed at another creature, which a player character, a nemesis or
  // a named rival can resist (Unleash is an attack, so it doesn't count).
  const HOSTILE = { fp_bind: 1, fp_influence: 1, fp_misdirect: 1, fp_move: 1, fp_sense: 1, fp_heal_harm: 'Harm' };
  const plural1 = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  // An opposed check's dice from the opposing character's numbers (EotE Core
  // p.27): the higher of the characteristic and the skill ranks in
  // [DIFFICULTY], upgraded to [CHALLENGE] once for each point of the lower.
  function oppDice(stat, ranks) {
    const a = Math.max(0, stat | 0), b = Math.max(0, ranks | 0);
    const hi = Math.max(a, b), lo = Math.min(a, b);
    return { difficulty: hi - lo, challenge: lo };
  }
  // What the target sets against the power, and what the player can type in
  // to work it out: resist() says it in words; contest() gives the same
  // checks as data ({kind: 'opposed', mine, theirs, stat} or {kind: 'attack',
  // mine, diff, damage, crit, defence, soak}) for the dice tray's fields.
  function resist(p, roll, picks, dark) { return judge(p, roll, picks, dark).lines; }
  function contest(p, roll, picks, dark) { return judge(p, roll, picks, dark).vs; }
  function judge(p, roll, picks, dark) {
    const T = tally(p, roll, picks, dark);
    const uses = (name, re) => T.used.filter(u => u.row.name === name && (!re || re.test(u.row.text))).reduce((n, u) => n + u.k, 0);
    const owns = (name, re) => [p.base, ...p.rows].some(r => r.name === name && (!re || re.test(r.text)));
    const R = n => p.ranks[n] || 0, W = p.stats;
    const ranksIn = s => { const sp = skillPool(s, p.d, p.state); return sp ? sp.ranks : 0; };
    const base = uses(p.base.name) > 0, dk = T.dark > 0;
    const out = [], vs = [];
    const add = t => { if (t) out.push(t); };
    const versus = (mine, theirs, stat, why) => {
      if (!vs.some(v => v.kind === 'opposed' && v.mine === mine && v.theirs === theirs)) vs.push({ kind: 'opposed', mine, theirs, stat, why });
    };
    let opposed = false;
    switch (p.key) {
      case 'fp_bind': {
        // Immobilized: no maneuvers, though it can still act (F&D Core p.286).
        if (base) add(`No roll to resist: the target is immobilized (it can't take maneuvers) until the end of your next turn${dk ? `, and takes ${T.spent} wounds that ignore soak` : ''}.`);
        const st = uses('Strength') * R('Strength');
        if (st) add(`Disoriented for ${plural1(st, 'round', 'rounds')}: it adds [SETBACK] to every check.`);
        if (uses('Control', /strain equal to your Willpower/)) add(`Each action it takes costs it ${W.Willpower} strain.`);
        if (uses('Duration')) add('It stays held, with no new roll, while your dice stay committed; one that leaves range goes free.');
        if (uses('Mastery')) {
          opposed = true;
          versus('Discipline', 'Discipline', 'Willpower', 'Mastery');
          add(`${opp('Discipline', 'Discipline', 'Willpower')} If the power works and you win, ${dk ? `it suffers a Critical Injury at +${10 * T.spent}` : 'it is staggered (no actions) until the end of your next turn'}.`);
        }
        break;
      }
      case 'fp_heal_harm': {
        const extra = owns('Control', /extra wounds equal to your ranks in Medicine/) ? ranksIn('Medicine') : 0;
        const n = (W.Intellect || 0) + extra + uses('Strength') * R('Strength');
        if (base && p.side === 'Heal') add(`Heals ${n} wounds. It counts as a stimpack on the target: no one gains from more than five a day, Heal and stimpacks together.`);
        if (base && p.side === 'Harm') add(`${n} wounds that ignore soak; the target has no roll to resist.`);
        if (p.side === 'Harm' && uses('Control', /Resilience/)) {
          opposed = true;
          versus('Medicine', 'Resilience', 'Brawn', 'the Critical Injury');
          add(`${opp('Medicine', 'Resilience', 'Brawn')} If you wound it and win, it suffers a Critical Injury, +10 for each [ADVANTAGE][ADVANTAGE] you spend.`);
        }
        if (p.side === 'Harm' && uses('Control', /heal one engaged/)) add('Whoever you heal with it counts it as a stimpack use and gains 1 Conflict; each use heals someone different.');
        break;
      }
      case 'fp_influence': {
        const k = uses(p.base.name);
        const per = owns('Strength', /2 strain/) ? 2 : 1;
        if (k) add(`${k * per} strain to the target${k > 1 ? ` (${per} each time)` : ''}: no soak, no roll to resist.`);
        const minds = 1 + uses('Magnitude') * R('Magnitude');
        if (uses('Control', /opposed Discipline/)) {
          opposed = true;
          versus('Discipline', 'Discipline', 'Willpower', 'the emotion or belief');
          add(opp('Discipline', 'Discipline', 'Willpower'));
          if (minds > 1) add(`With ${minds} minds, the check is opposed by the one with the most Discipline, or the GM sets one difficulty for them all.`);
          const e = uses('Duration') * R('Duration');
          add(`If you win, it lasts ${plural1(1 + e, 'round', 'rounds')} in combat, or ${5 + e} minutes out of it. Light side pips can only shape a good feeling and dark side pips a bad one; a neutral one (confusion) takes either.`);
        }
        break;
      }
      case 'fp_misdirect': {
        // Only the phantom needs the opposed check (F&D Core p.297).
        if (uses('Control', /phantom/)) {
          opposed = true;
          versus('Deception', 'Vigilance', 'Willpower', 'the phantom');
          add(`${opp('Deception', 'Vigilance', 'Willpower')} The phantom works only if you win${dk ? `, and each target suffers ${T.spent} strain` : ''}.`);
        }
        const n = uses('Control', /\[THREAT\]/);
        if (n) add(`Combat checks against you add ${n} [THREAT].`);
        break;
      }
      case 'fp_move':
        if (uses('Control', /Hurl/)) {
          // A ranged attack, so the GM's opposed check doesn't apply (F&D p.283).
          opposed = true;
          vs.push({ kind: 'attack', mine: 'Discipline', sil: true, defence: 'ranged', soak: true, crit: 0 });
          add('A ranged attack: difficulty equal to the object\'s silhouette, [SETBACK] for the target\'s ranged defence, soak applies. Damage is 10 times its silhouette (5 for silhouette 0), plus net [SUCCESS]; the object takes it too.');
        }
        if (base && uses('Control', /grip/)) add('Against a player character, a nemesis or a named rival, holding on is an opposed check: their Athletics (with Brawn) against your Discipline.');
        break;
      case 'fp_protect_unleash': {
        const st = uses('Strength') * R('Strength');
        const more = uses('Magnitude') * R('Magnitude');
        if (base && p.side === 'Unleash') {
          // A ranged attack (F&D Core p.301): net [SUCCESS] add damage, defence and soak apply.
          opposed = true;
          const q = T.used.map(u => (u.row.text.match(/\b(Ensnare|Burn) 2\b/) || [])[0]).filter(Boolean);
          const crit = uses('Mastery') ? 1 : 4;
          const dmg = (W.Willpower || 0) + st;
          vs.push({ kind: 'attack', mine: 'Discipline', diff: 2, damage: dmg, crit, quals: q, defence: 'ranged', soak: true });
          add(`A ranged attack at short range: Average ([DIFFICULTY][DIFFICULTY]) Discipline instead of the range difficulty, with [SETBACK] for the target's ranged defence. Damage ${dmg} plus net [SUCCESS], Crit ${crit}${q.length ? ', ' + q.join(', ') : ''}; soak applies.`);
          if (more) add(`Also hits ${plural1(more, 'more enemy', 'more enemies')} engaged with the target, for the same damage; none is hit twice.`);
          if (owns('Control', /strain/)) add('Each [ADVANTAGE] you spend on it: 1 strain to the target, ignoring soak.');
        }
        if (base && p.side === 'Protect') {
          const every = uses('Duration') && !dk;
          const kind = uses('Control', /every kind of attack/) ? 'hit' : 'energy hit';
          add(`Until the start of your next turn, ${every ? `every ${kind}` : `the first ${kind}`} on ${more ? `any of ${1 + more} characters` : 'the protected character'} loses ${(W.Willpower || 0) + st} damage, plus 1 for each [SUCCESS] on the Discipline check.`);
        }
        break;
      }
      case 'fp_seek':
        if (base) {
          versus('Vigilance', 'Discipline', 'Willpower', 'seeing through it');
          add('Seeing through a Force user\'s illusion is an opposed check: your Vigilance against their Discipline (otherwise Average ([DIFFICULTY][DIFFICULTY]) Vigilance).');
        }
        if (uses('Control', /Pierce/)) add(`Your attacks ignore ${(W.Cunning || 0) + ranksIn('Perception')} more of the target's soak (Pierce).`);
        break;
      case 'fp_sense':
        if (uses('Control', /when you are attacked/)) {
          const twice = owns('Strength', /twice/);
          const times = 1 + R('Duration');
          add(`Attacks against you: upgrade the difficulty ${twice ? 'twice' : 'once'}, for up to ${plural1(times, 'attack', 'attacks')} a round.`);
        }
        break;
      case 'fp_suppress': {
        // The [FAILURE] only bites on a skill check in a hostile power's roll (Keeping the Peace p.38).
        if (base) add(`An enemy who adds a skill check to a Force power aimed at you or allies within short range adds ${1 + uses('Strength') * R('Strength')} automatic [FAILURE] to it.`);
        const n = uses('Control', /fewer Force point/);
        if (n) add(`An enemy's Force power on you has ${plural1(n, 'fewer Force point', 'fewer Force points')}.`);
        if (uses('Mastery', /opposed Discipline/)) { opposed = true; versus('Discipline', 'Discipline', 'Willpower', 'ending its powers'); add(`${opp('Discipline', 'Discipline', 'Willpower')} If you win, it loses all its committed Force dice.`); }
        if (base && owns('Control', /dark side pips/)) add(`An enemy who uses dark side pips for a hostile power on you or anyone under your Suppress suffers ${ranksIn('Discipline')} strain.`);
        break;
      }
      case 'fp_alter': {
        const spared = uses('Strength') * R('Strength');
        const but = spared ? ` (${plural1(spared, 'target you choose ignores', 'targets you choose ignore')} it)` : '';
        if (base && p.side === 'Difficult') add(`Everyone in the area moves through difficult terrain: twice the maneuvers to move${but}.`);
        if (uses('Control', /concealment/)) add(`Concealment${but}: ranged attacks and Perception against those inside add [SETBACK]; their Stealth adds [BOOST].`);
        const walls = uses('Control', /impassable/);
        if (walls) add(`${plural1(walls, 'patch', 'patches')} of ground nobody can cross.`);
        const air = uses('Control', /corrosive/);
        if (air) add(`Corrosive air (${plural1(air, 'spot', 'spots')}), rating ${p.rating}: whoever is in it suffers ${p.rating} wounds at the start of each of their turns.`);
        if (uses('Control', /upgrade the difficulty/)) add(`Opponents' checks inside the area: difficulty upgraded once${but}.`);
        break;
      }
      case 'fp_ebb_flow':
        if (base && p.side === 'Ebb') {
          const left = uses('Magnitude') * R('Magnitude');
          add(`Everyone else ${uses('Range') ? 'within short range' : 'engaged with you'}${left ? `, except the ${left === 1 ? 'one' : left} you leave out,` : ''} suffers ${1 + uses('Strength', /strain/)} strain: no roll, no soak.`);
        }
        if (p.side === 'Ebb' && uses('Control', /\[THREAT\]/)) add(`Engaged opponents add ${1 + uses('Strength', /\[THREAT\]/)} [THREAT] to every check until the end of your next turn.`);
        if (p.side === 'Ebb' && uses('Control', /\[FAILURE\]/)) add(`Engaged opponents add ${1 + uses('Strength', /\[FAILURE\]/)} [FAILURE] to every check until the end of your next turn.`);
        break;
      case 'fp_manipulate':
        if (uses('Control', /When you attack a droid/)) add(`The machine you hit also suffers ${uses('Control', /When you attack a droid/)} strain or system strain.`);
        break;
      case 'fp_battle_meditation':
        if (base && dk) add('Each affected ally\'s Willpower is 1 lower (minimum 1) for the rest of the encounter.');
        if (base && dk && owns('Mastery', /must pass/)) add('Allies can refuse your orders with an Easy ([DIFFICULTY]) Discipline check.');
        break;
    }
    const hostile = HOSTILE[p.key];
    if (base && !opposed && hostile && (hostile === 1 || hostile === p.side)) {
      vs.push({ kind: 'opposed', mine: 'Discipline', theirs: '', stat: '', why: 'a player character, nemesis or rival', gm: true });
      add(`Against a player character, a nemesis or a named rival, the GM makes this an opposed check: you add a skill to your Force dice (usually Discipline${p.key === 'fp_move' ? '; Resilience resists being thrown, Athletics keeps hold of a weapon' : ''}), the target's opposing skill sets the difficulty, and you need at least one net [SUCCESS] as well as the Force points.`);
    }
    return { lines: out, vs };
  }

  return { cost, plan, words, tally, skillPool, room, canAdd, canDrop, canDropDark, effectText, effects, totals, resist, contest, oppDice, BANDS };
})();

if (typeof window !== 'undefined') window.ForcePlan = ForcePlan;
if (typeof module !== 'undefined' && module.exports) module.exports = ForcePlan;
