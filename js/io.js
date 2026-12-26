(function (App) {
  'use strict';

  const { num, showToast, safeFileName } = App.helpers;
  const { getState, resetState, saveState, defaultReviewer } = App.state;
  const { saveMedia, getAllMedia } = App.db;
  const { POKJA_DEFAULT_COUNT, POKJA_DEFAULT_ROLE } = App.config;

  const REVIEWER_PRESET_TYPE = 'reviu-reviewer-preset';
  const REVIEWER_PRESET_VERSION = '1.0';

  function ensureReviewerFromImport(data, state) {
    const rvIn = data.reviewer || (data.pkg && data.pkg.reviewer) || null;
    if (rvIn && typeof rvIn === 'object') {
      state.reviewer.mode = rvIn.mode || state.reviewer.mode || 'auto';
      state.reviewer.presetName = rvIn.presetName || state.reviewer.presetName || '';
      if (rvIn.pp) {
        state.reviewer.pp.name = rvIn.pp.name || state.reviewer.pp.name || '';
        state.reviewer.pp.nip = rvIn.pp.nip || state.reviewer.pp.nip || '';
      }
      if (rvIn.pokja && Array.isArray(rvIn.pokja.members)) {
        const incoming = rvIn.pokja.members.map(m => ({
          role: m.role || POKJA_DEFAULT_ROLE,
          name: m.name || '',
          nip: m.nip || ''
        }));
        while (incoming.length < POKJA_DEFAULT_COUNT) {
          incoming.push({ role: POKJA_DEFAULT_ROLE, name: '', nip: '' });
        }
        state.reviewer.pokja.members = incoming.slice(0, POKJA_DEFAULT_COUNT);
      }
      state.reviewer.hideEmptyPokja = Boolean(rvIn.hideEmptyPokja);
    } else {
      state.reviewer = defaultReviewer();
    }
    if (!state.reviewer.pp.name && state.pkg.reviewerName) {
      state.reviewer.pp.name = state.pkg.reviewerName;
    }
  }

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

      ensureReviewerFromImport(data, state);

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

  // ---------- Reviewer preset export / import ----------
  function buildReviewerPreset() {
    const rv = getState().reviewer;
    return {
      type: REVIEWER_PRESET_TYPE,
      version: REVIEWER_PRESET_VERSION,
      exportedAt: new Date().toISOString(),
      reviewer: {
        mode: rv.mode || 'auto',
        presetName: rv.presetName || '',
        pp: { name: rv.pp?.name || '', nip: rv.pp?.nip || '' },
        pokja: {
          members: (rv.pokja?.members || []).map(m => ({
            role: m.role || '',
            name: m.name || '',
            nip: m.nip || ''
          }))
        },
        hideEmptyPokja: Boolean(rv.hideEmptyPokja)
      }
    };
  }

  function exportReviewerJson() {
    const preset = buildReviewerPreset();
    const blob = new Blob([JSON.stringify(preset, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const namePart = preset.reviewer.presetName
      ? safeFileName(preset.reviewer.presetName)
      : 'preset';
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    a.download = `reviewer-${namePart}-${ts}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('JSON Preset Penandatangan Reviu berhasil diekspor!');
  }

  function normalizePokjaMembers(raw) {
    const incoming = (Array.isArray(raw) ? raw : []).map(m => ({
      role: m.role || POKJA_DEFAULT_ROLE,
      name: m.name || '',
      nip: m.nip || ''
    }));
    while (incoming.length < POKJA_DEFAULT_COUNT) {
      incoming.push({ role: POKJA_DEFAULT_ROLE, name: '', nip: '' });
    }
    return incoming.slice(0, POKJA_DEFAULT_COUNT);
  }

  async function importReviewerJson(file) {
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!data || data.type !== REVIEWER_PRESET_TYPE || !data.reviewer) {
        showToast('File bukan preset Penandatangan Reviu yang valid.');
        return;
      }

      const state = getState();
      const rvIn = data.reviewer;

      const confirmed = window.confirm(
        'Impor preset Penandatangan Reviu akan MENIMPA data reviewer saat ini (PP/Pokja).\nLanjutkan?'
      );
      if (!confirmed) return;

      state.reviewer.mode = rvIn.mode || 'auto';
      state.reviewer.presetName = rvIn.presetName || '';
      state.reviewer.pp = {
        name: rvIn.pp?.name || '',
        nip: rvIn.pp?.nip || ''
      };
      state.reviewer.pokja = {
        members: normalizePokjaMembers(rvIn.pokja?.members)
      };
      state.reviewer.hideEmptyPokja = Boolean(rvIn.hideEmptyPokja);

      saveState();
      App.tabs.dpp.renderReviewerPanel();
      App.tabs.kkr.render();
      App.tabs.ba.render();
      showToast('Preset Penandatangan Reviu berhasil diimpor!');
    } catch (err) {
      showToast('Gagal impor preset reviewer: ' + (err && err.message ? err.message : err));
    }
  }

  App.io = {
    importDppJson, exportReviewJson, resetAllData,
    exportReviewerJson, importReviewerJson
  };
})(window.App = window.App || {});