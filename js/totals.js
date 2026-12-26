(function (App) {
  'use strict';

  const { num } = App.helpers;
  const { getState } = App.state;
  const { REVIEWER_THRESHOLD, POKJA_DEFAULT_COUNT } = App.config;

  function getTotals() {
    const state = getState();
    let totalHps = 0;
    let totalDpa = 0;
    state.items.forEach(it => {
      const vol = num(it.volume);
      totalHps += vol * num(it.hpsPrice);
      totalDpa += vol * num(it.dpaPrice);
    });
    const pagu = num(state.pkg.pagu) || totalDpa;
    const instrument = totalHps > 100000000 ? 'HPS (> Rp100 Juta)' : 'Referensi Harga (≤ Rp100 Juta)';
    return { totalHps, totalDpa, pagu, instrument };
  }

  function countFilledAnalysis() {
    const a = getState().analysis || {};
    const arr = [a.a1, a.a2, a.a3, a.a4, a.a5];
    return arr.filter(v => String(v || '').replace(/[^A-Za-z]/g, '').length >= 20).length;
  }

  function countOutOfCatalogProviders() {
    const state = getState();
    let count = 0;
    state.items.forEach(it => {
      (it.providers || []).forEach(p => {
        if (p.status === 'Luar Katalog' || p.status === 'Diluar Katalog') count++;
      });
    });
    return count;
  }

  // ---------- Reviewer helpers ----------
  function resolveReviewerMode() {
    const state = getState();
    const rv = state.reviewer;
    if (rv && rv.mode === 'pp') return 'pp';
    if (rv && rv.mode === 'pokja') return 'pokja';
    // auto
    const { totalHps } = getTotals();
    return totalHps <= REVIEWER_THRESHOLD ? 'pp' : 'pokja';
  }

  function getActiveReviewer() {
    const state = getState();
    const rv = state.reviewer;
    const resolved = resolveReviewerMode();
    if (resolved === 'pp') {
      return { type: 'pp', pp: rv.pp, members: [] };
    }
    let members = (rv.pokja && rv.pokja.members) ? rv.pokja.members : [];
    if (rv.hideEmptyPokja) {
      members = members.filter(m => (m.name || '').trim() !== '' || (m.nip || '').trim() !== '');
    }
    return { type: 'pokja', pp: rv.pp, members };
  }

  function getReviewerLabel() {
    return resolveReviewerMode() === 'pp' ? 'Pejabat Pengadaan' : 'Pokja Pemilihan';
  }

  App.totals = {
    getTotals, countFilledAnalysis, countOutOfCatalogProviders,
    resolveReviewerMode, getActiveReviewer, getReviewerLabel
  };
})(window.App = window.App || {});