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

  return { cost, plan, words, tally, skillPool, BANDS };
})();

if (typeof window !== 'undefined') window.ForcePlan = ForcePlan;
if (typeof module !== 'undefined' && module.exports) module.exports = ForcePlan;
