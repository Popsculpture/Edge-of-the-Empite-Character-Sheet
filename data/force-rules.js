'use strict';
// Which parts of each Force power can be used more than once in one check.
//
// The general rule (F&D Core p.281, EotE Core p.286): unless a power says
// otherwise, its basic use and its upgrades can be activated several times
// in one check, paying again each time. Most abilities say which way it
// goes; where a box is silent, it is marked by what repeating would do (a
// once-only effect, or more of the same). Checked against each power's
// write-up in its rulebook; 'once' parts take a single activation, 'multi'
// parts as many as the Force points pay for. Cells are indexed as in
// data/force-powers.js.
(function () {
  const SW = window.SW = window.SW || {};
  const REPEAT = {
    fp_alter: { base: 'once', cells: ['once', 'multi', 'once', 'once', 'multi', 'once', 'multi', 'multi', 'multi', 'multi', 'multi', 'once', 'multi', 'multi'] },
    fp_battle_meditation: { base: 'once', cells: ['multi', 'multi', 'once', 'multi', 'multi', 'multi', 'multi', 'multi', 'once', 'multi', 'once', 'multi'] },
    fp_bind: { base: 'once', cells: ['multi', 'multi', 'multi', 'once', 'multi', 'multi', 'multi', 'once', 'once', 'multi', 'multi', 'multi', 'once'] },
    fp_conjure: { base: 'once', cells: ['once', 'multi', 'once', 'once', 'multi', 'once', 'multi', 'multi', 'multi', 'once', 'once'] },
    fp_ebb_flow: { base: 'once', cells: ['multi', 'once', 'multi', 'once', 'once', 'multi', 'multi', 'once', 'multi', 'multi', 'once'] },
    fp_endure: { base: 'once', cells: ['multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'once'] },
    fp_enhance: { base: 'multi', cells: ['multi', 'multi', 'once', 'multi', 'multi', 'multi', 'multi', 'once', 'once', 'once', 'multi'] },
    fp_farsight: { base: 'once', cells: ['multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'once', 'once'] },
    fp_foresee: { base: 'once', cells: ['multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'once', 'multi'] },
    fp_heal_harm: { base: 'once', cells: ['multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'once', 'once', 'multi'] },
    fp_imbue: { base: 'once', cells: ['multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'once', 'multi', 'multi', 'multi'] },
    fp_influence: { base: 'multi', cells: ['multi', 'multi', 'once', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi'] },
    fp_manipulate: { base: 'multi', cells: ['multi', 'multi', 'multi', 'multi', 'multi', 'once', 'multi', 'multi', 'multi', 'multi', 'once', 'multi', 'once'] },
    fp_misdirect: { base: 'once', cells: ['multi', 'once', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'once', 'multi', 'multi', 'multi', 'multi'] },
    fp_move: { base: 'once', cells: ['multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi'] },
    fp_protect_unleash: { base: 'once', cells: ['multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'once', 'multi', 'multi', 'multi', 'once', 'once', 'once'] },
    fp_seek: { base: 'once', cells: ['multi', 'once', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'once', 'once', 'once'] },
    fp_sense: { base: 'once', cells: ['once', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'multi', 'once', 'multi', 'multi'] },
    fp_suppress: { base: 'once', cells: ['once', 'once', 'multi', 'once', 'multi', 'once', 'once', 'multi', 'once', 'multi'] },
  };
  for (const p of SW.forcePowers || []) if (REPEAT[p.key]) p.repeat = REPEAT[p.key];
})();
