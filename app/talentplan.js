'use strict';
// Active talents, worked out: when a talent is used, what it costs, how often
// it may be used, the check it calls for, and its wording with the
// character's own numbers filled in. No DOM here: the HUD (app/sheet.js)
// draws the Use box from it and wizard.js pays the price (strain, a Destiny
// Point) and keeps the once-per-round, encounter and session marks.
//
// Everything is read from the talent's rules text in data/talents.js, which
// follows the books' patterns closely ("Once per encounter ...", "suffer two
// strain", "spend one Destiny Point", "make an Average difficulty Leadership
// check"). Talents that only change the dice of a check the character is
// already making live in Engine's CHECK_TALENTS and are offered in the dice
// tray instead; the Use box points there.
const TalentPlan = (() => {
  const WORD = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
  const num = w => (/^\d+$/.test(w) ? +w : WORD[String(w).toLowerCase()] || 0);
  const DIFF = { Simple: 0, Easy: 1, Average: 2, Hard: 3, Daunting: 4, Formidable: 5 };
  const STATS = ['Brawn', 'Agility', 'Intellect', 'Cunning', 'Willpower', 'Presence'];

  // "[their]" and the like mark the book's gendered pronouns; the app reads
  // them plainly.
  function tidy(text) {
    return String(text || '')
      .replace(/\[(their|they|them|he|she|his|her|him|the character|The character|They|Their|Them|He|She|His|Her)\]/g, '$1')
      .replace(/\[result\]/g, '').replace(/ {2,}/g, ' ').replace(/ ([,.;])/g, '$1').trim();
  }

  // The skill names the rules text uses, mapped to the app's names.
  function skillName(raw) {
    const SW = (typeof window !== 'undefined' && window.SW) || {};
    const names = (SW.skills || []).map(s => s.name);
    let n = String(raw || '').trim()
      .replace(/^(Piloting|Ranged) \((\w+)\)$/, '$1 - $2')
      .replace(/^Knowledge \(([\w ]+)\)$/, '$1');
    if (names.includes(n)) return n;
    const lc = n.toLowerCase();
    return names.find(x => x.toLowerCase() === lc) || '';
  }

  // Strain the character suffers by choice to use the talent, as opposed to
  // strain an ally or a target suffers. The subject is what comes before
  // "suffer" in the same sentence.
  // Whoever is named last before "suffer" in the sentence is the one who
  // suffers it: "after an ally's check, the character may suffer 1 strain"
  // is the character; "the target suffers one strain" is not.
  const OTHER_RE = /\b(ally|allies|target|targets|enemy|enemies|opponent|opponents|minion|NPC|beast|mount|ship|vehicle|starship|jetpack|droid|attacker|other characters?|engaged characters?|each|it)\b/gi;
  const SELF_RE = /\b(the character|character|they|he|she|you)\b/gi;
  const lastAt = (re, s) => { let at = -1; re.lastIndex = 0; for (let m; (m = re.exec(s));) at = m.index; return at; };
  function selfStrain(t) {
    const re = /\b(?:voluntarily )?(?:suffers?|suffering) (a number of|a|one|two|three|four|five|\d+) strain\b(?! threshold)( (?:no greater than|up to) (?:their |his |her )?ranks in ([A-Z][\w']*(?: \([\w ]+\)| [A-Z][\w']*)*))?/g;
    for (let m; (m = re.exec(t));) {
      const start = Math.max(0, t.lastIndexOf('. ', m.index) + 1);
      const before = t.slice(start, m.index);
      // Strain that an attacker takes (e.g. "a foe that attacks the character
      // suffers strain") belongs to the foe, not the character.
      if (/\b(who|that) \w+s? (the character|them)\s*$/i.test(before)) continue;
      if (lastAt(OTHER_RE, before) > lastAt(SELF_RE, before)) continue;
      if (/\b(beginning|start|end) of each\b/i.test(t.slice(m.index, m.index + 80))) continue;   // upkeep, not the price
      if (m[1] === 'a number of') {
        const cap = m[3] || ((t.match(/(?:cannot exceed|no greater than|up to) (?:their |his |her )?ranks in ([A-Z][\w']*(?: \([\w ]+\)| [A-Z][\w']*)*)/) || [])[1]);
        return { max: cap ? { ranksIn: cap.trim() } : null };
      }
      return { fixed: num(m[1]) };
    }
    return null;
  }

  // One skill phrase from the rules text, as the app's skill names:
  // "Charm or Deception", "Knowledge (Outer Rim) or Knowledge (Core Worlds)",
  // "Streetwise or Knowledge (Underworld)", "Piloting (Planetary or Space)",
  // "Lightsaber (Intellect)" (rolled with Intellect), plain "Piloting".
  const SKILL_PHRASE = String.raw`(?:(?:Knowledge|Piloting|Ranged|Lightsaber|[A-Z][a-z]+) \([A-Za-z ]+\)|[A-Z][a-z]+(?: [A-Z][a-z]+)?)`;
  function skillsOf(phrase) {
    const out = [];
    let char = '';
    // Split on "or" only outside brackets, so "Piloting (Planetary or Space)" stays whole.
    const parts = String(phrase).replace(/\([^)]*\)/g, m => m.replace(/ or /g, '\u0002')).split(/,? or |, /);
    for (const part of parts) {
      let p = part.replace(/\u0002/g, ' or ').trim();
      const pc = p.match(/^(Piloting|Ranged) \((\w+) or (\w+)\)$/);
      if (pc) { out.push(skillName(`${pc[1]} (${pc[2]})`), skillName(`${pc[1]} (${pc[3]})`)); continue; }
      const st = p.match(new RegExp(`^(\\w+) \\((${STATS.join('|')})\\)$`));
      if (st) { char = st[2]; p = st[1]; }
      if (p === 'Piloting') { out.push('Piloting - Planetary', 'Piloting - Space'); continue; }
      out.push(skillName(p) || skillName(p.split(' ')[0]));
    }
    const skills = [...new Set(out.filter(Boolean))];
    return skills.length ? { skills, char } : null;
  }

  // The character's own check: "an Average difficulty Leadership check",
  // "a Hard (DDD) Piloting (Space) check", "an opposed Deception check".
  // Checks somebody else makes (another character trying to disarm a trap
  // the character set, say) are not the character's.
  function ownCheck(t) {
    const list = `${SKILL_PHRASE}(?:,? or ${SKILL_PHRASE})*`;
    const re = new RegExp(`\\b(Simple|Easy|Average|Hard|Daunting|Formidable)(?: difficulty)?(?: \\([^)]*\\))? (${list})(?: combat)? check|\\bopposed (${list})(?: versus| vs\\.?| check)`, 'g');
    for (let m; (m = re.exec(t));) {
      const start = Math.max(0, t.lastIndexOf('. ', m.index) + 1);
      const before = t.slice(start, m.index);
      if (/\b(any|another|other) (other )?characters?\b|\ballies\b|\ban ally\b[^,]*$/i.test(before) && lastAt(SELF_RE, before.replace(/\bother characters?\b/gi, '')) < 0) continue;
      const s = skillsOf(m[2] || m[3]);
      if (!s) continue;
      return m[1]
        ? { skills: s.skills, char: s.char, diff: DIFF[m[1]], level: m[1], opposed: false }
        : { skills: s.skills, char: s.char, diff: 0, level: 'Opposed', opposed: true };
    }
    return null;
  }

  // What the rules text says about using the talent. Parsed once per talent.
  const _cache = new Map();
  function parse(talent) {
    const key = talent && (talent.name || talent.key);   // names are unique; three keys are shared
    if (key && _cache.has(key)) return _cache.get(key);
    const act = String((talent && talent.activation) || '');
    // The data carries these worked out ahead (talent.use, talent.force), so
    // the wording is free to be short. Older data without them is read from
    // the wording as before.
    // A character's talent list (Engine.derive) carries the name, not the
    // catalogue entry, so the worked-out fields are fetched by name.
    let u = talent && talent.use, force = talent && talent.force;
    if (!u && typeof force !== 'boolean' && talent && talent.name && typeof SW !== 'undefined' && Array.isArray(SW.talents)) {
      const cat = SW.talents.find(x => x.name === talent.name);
      if (cat) { u = cat.use; force = cat.force; }
    }
    // A talent with nothing to track carries no use object, only its Force flag.
    if ((u && typeof u === 'object') || typeof force === 'boolean') {
      u = u || {};
      const out = {
        active: !!act && !/passive/i.test(act),
        timing: /action/i.test(act) ? 'Action' : /maneuver/i.test(act) ? 'Maneuver' : /incidental/i.test(act) ? 'Incidental' : '',
        outOfTurn: /out of turn/i.test(act),
        limit: u.limit || '',
        strain: u.strain ? JSON.parse(JSON.stringify(u.strain)) : null,
        destiny: u.destiny || 0,
        recover: u.recover ? Object.assign({}, u.recover) : null,
        check: u.check ? JSON.parse(JSON.stringify(u.check)) : null,
        force: !!force,
      };
      if (key) _cache.set(key, out);
      return out;
    }
    const t = tidy(talent && talent.description);
    const out = {
      active: !!act && !/passive/i.test(act),
      timing: /action/i.test(act) ? 'Action' : /maneuver/i.test(act) ? 'Maneuver' : /incidental/i.test(act) ? 'Incidental' : '',
      outOfTurn: /out of turn/i.test(act),
      limit: /once per (?:game )?session/i.test(t) ? 'session'
        : /once per encounter/i.test(t) ? 'encounter'
        : /once per round/i.test(t) ? 'round' : '',
      strain: selfStrain(t),
      destiny: 0,
      recover: null,
      check: null,
      force: /\bForce talent\b/.test(t),
    };
    const dp = t.match(/spends? (a|one|two|three) Destiny Points?/i);
    if (dp) out.destiny = num(dp[1]);
    // Strain the character gets back: "recover strain equal to their ranks in
    // Second Wind", "... equal to their Presence rating", "... Force rating".
    const rc = t.match(/(?:^|[.,;] |the character may |to )(?:spend one Destiny Point to )?(?:perform [^.]*?maneuver to )?recover (?:an amount of )?strain equal to (?:their|his|her) (?:ranks in ([A-Z][\w']*(?: \([\w ]+\)| [A-Z][\w']*)*)|(Brawn|Agility|Intellect|Cunning|Willpower|Presence)(?: rating)?|(Force rating))/);
    if (rc) out.recover = rc[1] ? { ranksIn: rc[1].trim() } : rc[2] ? { stat: rc[2] } : { force: true };
    out.check = ownCheck(t);
    if (out.check) {
      // "rolling Force dice no greater than their Force rating as part of the check"
      out.check.force = /\b(?:adding|rolling|add|roll) (?:a number of )?Force dice (?:no greater than|equal to|up to) (?:their |his |her )?(?:current )?Force rating/i.test(t);
      // "The difficulty of this check decreases by one per additional rank"
      // "... once per rank of Street Smarts" counts that talent's ranks.
      const dn = t.match(/\b(?:difficulty|it)\b[^.]*?\b(?:decreas\w*|reduc\w*|downgrad\w*)\b[^.]*?\b(?:by one |once )per (additional )?rank(?: of ([A-Z][\w'!]*(?: [A-Z][\w'!]*)*))?/i);
      if (dn && !out.check.opposed) { out.check.perRank = dn[1] ? 'additional' : 'each'; out.check.rankOf = dn[2] || ''; }
    }
    if (key) _cache.set(key, out);
    return out;
  }

  // The ranks the character owns in a talent named in the text. This
  // talent's own name gives its own rank, except that an Improved or
  // Supreme talent naming its base talent ("once per rank of Street
  // Smarts") counts the base talent's ranks. Another talent's name gives
  // that talent's ranks; null when the character lacks it.
  const baseName = n => String(n || '').toLowerCase().replace(/^(improved|supreme) /, '').replace(/ \((improved|supreme)\)$/, '');
  function talentRank(name, talent, d) {
    const n = String(name || '').trim().toLowerCase();
    const mine = String((talent && talent.name) || '').toLowerCase();
    const own = baseName(mine);
    if (!n || mine === n) return Math.max(1, (talent && talent.rank) | 0);
    if (own === n || own.startsWith(n + ' ')) {
      const base = ((d && d.talents) || []).find(x => x.name.toLowerCase() === own);
      return Math.max(1, ((base || talent) && (base || talent).rank) | 0);
    }
    const other = ((d && d.talents) || []).find(x => x.name.toLowerCase() === n || baseName(x.name) === n);
    return other ? Math.max(1, other.rank | 0) : null;
  }
  // The character's numbers for a "ranks in X" phrase: X is a skill, or a
  // talent (this one or another).
  function ranksOf(name, talent, d) {
    const n = String(name || '').trim();
    const own = baseName(talent && talent.name);
    if (talent && n && (own === n.toLowerCase() || own.startsWith(n.toLowerCase() + ' '))) return talentRank(n, talent, d);
    const SW = (typeof window !== 'undefined' && window.SW) || {};
    const sk = (SW.skills || []).find(s => s.name === skillName(n));
    if (sk) return d ? Math.max(0, (d.skill_ranks || {})[sk.key] || 0) : null;
    const tr = talentRank(n, talent, d);
    return tr == null ? null : tr;
  }
  function statOf(stat, d, state) {
    const chars = (d && d.characteristics) || (state && state.characteristics) || {};
    const v = chars[String(stat).toLowerCase()];
    return v == null ? null : v;
  }

  // The rules text with the character's numbers written in, so nobody has to
  // look up a rank or a characteristic at the table.
  function withNumbers(talent, d, state) {
    const rank = Math.max(1, (talent && talent.rank) | 0);
    // Escaped here, since the numbers go in as markup.
    let t = tidy(talent && talent.description).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const mark = n => `<b class="tu-n">${n}</b>`;
    // The talent's own name first, since it can hold small words ("Eye for Detail").
    const own = String((talent && talent.name) || '').replace(/^(Improved|Supreme) /, '').replace(/ \((Improved|Supreme)\)$/, '');
    const held = [];
    if (own) {
      const safe = own.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      t = t.replace(new RegExp(`\\branks (?:in|of) (?:the )?${safe}\\b`, 'g'), all => { held.push(`${all} (${mark(rank)})`); return `\u0001${held.length - 1}\u0001`; });
    }
    t = t.replace(/\b(ranks in )([A-Z][\w']*(?: \([\w ]+\)| [A-Z][\w']*)*)/g, (all, pre, name) => {
      const n = ranksOf(name, talent, d);
      return n == null ? all : `${all} (${mark(n)})`;
    });
    const rankOfName = of => (of ? talentRank(of, talent, d) : rank) || 0;
    t = t.replace(/\b[Pp]er additional rank(?: of ([A-Z][\w'!]*(?: [A-Z][\w'!]*)*))?(?=[,.;:)]|\s|$)/g,
      (all, of) => `${all} (${mark(Math.max(0, rankOfName(of) - 1))} for you)`);
    t = t.replace(/\b[Pp]er rank(?: of ([A-Z][\w'!]*(?: [A-Z][\w'!]*)*))?(?=[,.;:)]|\s|$)/g, (all, of) => `${all} (${mark(rankOfName(of))} for you)`);
    t = t.replace(new RegExp(`\\b((?:equal to|up to) (?:their|his|her|the character's|your) )(${STATS.join('|')})(?: rating)?\\b`, 'gi'), (all, pre, stat) => {
      const v = statOf(stat, d, state);
      return v == null ? all : `${all} (${mark(v)})`;
    });
    t = t.replace(/\b(?:their|his|her|the character's|your) (?:current )?Force rating\b/g, all => (d && d.force_rating != null ? `${all} (${mark(d.force_rating)})` : all));
    return t.replace(/\u0001(\d+)\u0001/g, (all, i) => held[+i]);
  }

  // Everything the Use box shows, for one owned talent.
  function info(talent, d, state) {
    const p = parse(talent);
    const rank = Math.max(1, (talent && talent.rank) | 0);
    let strain = 0, strainMax = 0;
    if (p.strain && p.strain.fixed) strain = p.strain.fixed;
    else if (p.strain && p.strain.max) strainMax = ranksOf(p.strain.max.ranksIn, talent, d) || rank;
    else if (p.strain) strainMax = rank;
    const recover = !p.recover ? 0
      : p.recover.ranksIn ? (ranksOf(p.recover.ranksIn, talent, d) || rank)
      : p.recover.stat ? (statOf(p.recover.stat, d, state) || 0)
      : ((d && d.force_rating) || 0);
    // The check with this character's difficulty: some talents get easier
    // with each rank, never below Easy.
    let check = p.check ? Object.assign({}, p.check) : null;
    if (check && check.perRank && check.diff > 1) {
      const r = talentRank(check.rankOf, talent, d) || 0;
      const off = check.perRank === 'additional' ? r - 1 : r;
      check.diff = Math.max(1, check.diff - off);
      check.level = Object.keys(DIFF).find(k => DIFF[k] === check.diff) || check.level;
    }
    return Object.assign({}, p, { strain, strainMax, recover, check, text: withNumbers(talent, d, state) });
  }

  // Once-per limits. A mark records the counters it was made under; the
  // round counter comes from the initiative tracker, the encounter and
  // session counters from wizard.js (End the fight / New encounter, New
  // session). A round mark from an earlier encounter no longer counts.
  function used(mark, limit, now) {
    if (!mark || !limit || !now) return false;
    if (limit === 'session') return mark.sess === now.sess;
    if (limit === 'encounter') return mark.sess === now.sess && mark.enc === now.enc;
    if (limit === 'round') return mark.sess === now.sess && mark.enc === now.enc && !!now.round && mark.round === now.round;
    return false;
  }

  const LIMIT_WORD = { round: 'Once per round', encounter: 'Once per encounter', session: 'Once per session' };

  return { parse, info, used, tidy, skillName, withNumbers, LIMIT_WORD, DIFF };
})();
if (typeof module !== 'undefined') module.exports = TalentPlan;
