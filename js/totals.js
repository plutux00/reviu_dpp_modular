(function (App) {
  'use strict';

  const { num } = App.helpers;
  const { getState } = App.state;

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

  App.totals = { getTotals, countFilledAnalysis, countOutOfCatalogProviders };
})(window.App = window.App || {});