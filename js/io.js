(function (App) {
  'use strict';

  const { num, showToast } = App.helpers;
  const { getState, setState, resetState, defaultState, saveState } = App.state;
  const { saveMedia, getAllMedia } = App.db;

  async function importDppJson(file) {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const state = getState();

      const p = data.package || data.pkg || data.paket || {};
      const dpp = data.dpp || {};
      const dec = data.decision || {};
      const aff = data.affirmation || {};
      const catalogMap = data.catalog || {};
      const manifestMap = data.mediaManifest || {};

      state.pkg.name = p.name || p.namaPaket || state.pkg.name;
      state.pkg.rupCode = dpp.rupCode || p.rupCode || p.kodeRup || p.rup || state.pkg.rupCode;
      state.pkg.kind = p.type || p.kind || p.jenisPengadaan || state.pkg.kind;
      state.pkg.pagu = num(dpp.pagu || p.pagu || p.paguAnggaran || p.nilaiPagu || state.pkg.pagu);
      state.pkg.method = dec.method || p.method || p.metodePengadaan || state.pkg.method;
      state.pkg.ppkName = p.ppk || p.ppkName || p.namaPpk || dpp.signerName || state.pkg.ppkName;
      state.pkg.reviewerName = p.reviewerName || state.pkg.reviewerName;
      state.pkg.opd = p.opd || p.satker || state.pkg.opd;
      state.pkg.year = p.year || dpp.year || state.pkg.year;

      if (aff && typeof aff === 'object') {
        state.affirmation.pdnStatus = aff.pdn || aff.pdnStatus || state.affirmation.pdnStatus;
        state.affirmation.umkk = aff.umkk || state.affirmation.umkk;
        state.affirmation.sni = aff.sni || state.affirmation.sni;
        state.affirmation.eco = aff.green || aff.eco || state.affirmation.eco;
      }

      if (data.analysis && typeof data.analysis === 'object') {
        state.analysis = {
          a1: data.analysis.availability || data.analysis.a1 || data.analysis.aspek1 || data.analysis.ketersediaan || '',
          a2: data.analysis.volume || data.analysis.a2 || data.analysis.aspek2 || data.analysis.volumeSpek || '',
          a3: data.analysis.capability || data.analysis.a3 || data.analysis.aspek3 || data.analysis.waktuLokasi || '',
          a4: data.analysis.category || data.analysis.a4 || data.analysis.aspek4 || data.analysis.kategori || '',
          a5: data.analysis.priceComparison || data.analysis.a5 || data.analysis.aspek5 || data.analysis.harga || ''
        };
      }

      if (dec.executor) state.kkr.executor = dec.executor;
      if (dec.method) state.kkr.method = dec.method;
      if (dec.justification) state.kkr.reason = dec.justification;
      if (dpp.date) {
        state.kkr.date = dpp.date;
        state.ba.date = dpp.date;
      }
      if (dpp.number || dpp.date) {
        state.ba.dppNumberDate = [dpp.number || '', dpp.date || ''].filter(Boolean).join(' / ');
      }

      const priceMap = {};
      const rawPD = data.priceDecision && data.priceDecision.items;
      if (Array.isArray(rawPD)) {
        rawPD.forEach(x => { if (x && x.id) priceMap[x.id] = x; });
      } else if (rawPD && typeof rawPD === 'object') {
        Object.assign(priceMap, rawPD);
      }

      if (Array.isArray(data.items) && data.items.length) {
        state.items = data.items.map((it, idx) => {
          const id = it.id || ('item_' + (idx + 1));
          const pd = priceMap[id] || {};
          const hpsPrice = num(pd.hpsUnitPrice ?? pd.hps ?? pd.unitPrice ?? it.hpsUnitPrice ?? it.hps ?? it.unitPrice ?? 0);
          const dpaPrice = num(it.dpaPrice ?? it.dpaUnitPrice ?? pd.dpaPrice ?? 0);

          const rawProviders = (catalogMap[id] && Array.isArray(catalogMap[id].providers))
            ? catalogMap[id].providers
            : (Array.isArray(it.providers) ? it.providers : []);

          const provs = rawProviders.length
            ? rawProviders.map(pr => ({
                name: pr.name || pr.penyedia || '',
                product: pr.product || pr.produk || '',
                status: pr.status || 'Tayang / ditemukan',
                price: num(pr.price || pr.harga),
                adjust: num(pr.adjust || pr.ongkir),
                note: pr.note || pr.catatan || [pr.stock ? `Stok: ${pr.stock}` : '', pr.delivery ? `Kirim: ${pr.delivery}` : ''].filter(Boolean).join(' | ')
              }))
            : [{ name: '', product: '', status: 'Tayang / ditemukan', price: 0, adjust: 0, note: '' }];

          return {
            id,
            name: it.name || it.nama || ('Item ' + (idx + 1)),
            volume: num(it.volume || 1),
            unit: it.unit || it.satuan || 'Unit',
            dpaPrice,
            hpsPrice,
            providers: provs
          };
        });
      }

      const rawMedia = (data.mediaAttachment && Array.isArray(data.mediaAttachment.records))
        ? data.mediaAttachment.records
        : (Array.isArray(data.mediaRecords) ? data.mediaRecords : []);

      for (const rec of rawMedia) {
        if (rec && rec.id && rec.dataUrl) {
          const mf = manifestMap[rec.id] || {};
          const itObj = state.items.find(x => x.id === rec.itemId);
          await saveMedia({
            id: rec.id,
            itemId: rec.itemId || '',
            itemName: rec.itemName || (itObj ? itObj.name : (rec.itemId || '-')),
            source: rec.source || (rec.sumberType === 'katalog' ? 'Katalog Elektronik' : (rec.sumberType || 'Luar Katalog')),
            caption: rec.caption || mf.caption || rec.id,
            dataUrl: rec.dataUrl
          });
        }
      }

      saveState();
      App.main?.syncAllFromDPP(true);
      App.main?.renderAll();
      showToast('JSON DPP berhasil diimpor & disinkronkan secara lengkap!');
    } catch (err) {
      showToast('Gagal impor JSON: ' + (err && err.message ? err.message : err));
    }
  }

  async function exportReviewJson(includeMedia) {
    const payload = JSON.parse(JSON.stringify(getState()));
    if (includeMedia) {
      try { payload.mediaRecords = await getAllMedia(); } catch (e) { payload.mediaRecords = []; }
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const rup = getState().pkg.rupCode || 'draft';
    a.download = `reviu-dpp-${rup}-${includeMedia ? 'lengkap' : 'ringan'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(includeMedia ? 'JSON Lengkap berhasil diekspor!' : 'JSON Ringan berhasil diekspor!');
  }

  function resetAllData() {
    resetState();
    App.main?.renderAll();
    showToast('Seluruh data direset ke kondisi awal.');
  }

  App.io = { importDppJson, exportReviewJson, resetAllData };
})(window.App = window.App || {});