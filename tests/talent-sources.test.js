'use strict';
// The Source and Errata chips: which books a talent names where it is read,
// and the errata notes kept out of the description.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, makeCharacter } = require('./helpers.js');

const app = loadApp();
const { Engine, SW } = app;
const books = (name, game, specs) =>
  Array.from(Engine.sourcesFor(Engine.getTalent(name).sources, game, specs), s => s.book);
const isCore = b => /Core Rulebook$/.test(b);

test('a talent names one core rulebook, the character\'s own game when it prints it', () => {
  assert.deepEqual(books('Grit', 'eote', []), ['Edge of the Empire Core Rulebook']);
  assert.deepEqual(books('Grit', 'aor', []), ['Age of Rebellion Core Rulebook']);
  assert.deepEqual(books('Grit', 'fad', []), ['Force and Destiny Core Rulebook']);
  assert.deepEqual(books('Conditioned', 'eote', []), ['Force and Destiny Core Rulebook']);
});

test('the only supplement named is the one the specialization comes from', () => {
  assert.deepEqual(books('Conditioned', 'aor', ['trailblazer']).slice(1), books('Conditioned', 'aor', ['vanguard']).slice(1));
  assert.deepEqual(books('Rain of Death', 'eote', ['heavy']), ['Dangerous Covenants']);
  assert.deepEqual(books('Rain of Death', 'aor', ['heavy']), ['Forged in Battle']);
  assert.deepEqual(books('Parry', 'eote', ['force_sensitive_outcast']), ['Force and Destiny Core Rulebook', 'Rise of the Separatists']);
});

test('on every tree each talent names a book, at most one core and one supplement', () => {
  for (const sp of SW.specializations) for (const name of Engine.treeTalentNames(sp)) {
    const t = name && Engine.getTalent(name);
    if (!t || !t.sources.length) continue;
    for (const game of ['eote', 'aor', 'fad']) {
      const b = books(name, game, [sp.key]);
      assert.ok(b.length, `${sp.key}: ${name}`);
      assert.ok(b.filter(isCore).length <= 1, `${sp.key}: ${name}`);
      // Gladiator's own book is not on file, so it alone may list them all.
      if (sp.key !== 'gladiator') assert.ok(b.filter(x => !isCore(x)).length <= 1, `${sp.key}: ${name}: ${b}`);
    }
  }
});

test('off a tree, the specializations the talent was bought in decide', () => {
  const s = makeCharacter(app);
  const sp = Engine.getSpec('force_sensitive_outcast');
  s.talentPurchases = { force_sensitive_outcast: Array.from(Engine.treeTalentNames(sp), n => n === 'Parry') };
  assert.deepEqual(Array.from(Engine.talentSpecs(s, 'Parry')), ['force_sensitive_outcast']);
  assert.deepEqual(Array.from(Engine.talentSpecs(s, 'Reflect')), []);
});

test('errata notes sit in their own field and never in the description', () => {
  const noted = SW.talents.filter(t => t.errata);
  assert.equal(noted.length, 8);
  for (const t of SW.talents) assert.ok(!/errata/i.test(t.description || ''), t.name);
  for (const t of noted) assert.match(t.errata, /errata.*\.$/i, t.name);
});
