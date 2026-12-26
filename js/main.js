(function (App) {
  'use strict';

  const { num, showToast } = App.helpers;
  const { getState, saveState } = App.state;
  const { saveMedia } = App.db;
  const { importDppJson, exportReviewJson, importReviewJson, resetAllData, exportReviewerJson, importReviewerJson } = App.io;

  function bindInputs() {
    const state = getState();

    document.querySelectorAll('[data-pkg]').forEach(el => {
      const k = el.dataset.pkg;
      el.value = state.pkg[k] ?? '';
      el.oninput = el.onchange = () => {
        state.pkg[k] = k === 'pagu' ? num(el.value) : el.value;
        saveState();
        App.tabs.dpp.renderKPIs();
        App.tabs.dpp.renderReviewerPanel();
        App.tabs.kkr.render();
        App.tabs.ba.render();
      };
    });

    document.querySelectorAll('[data-aff]').forEach(el => {
      const k = el.dataset.aff;
      el.value = state.affirmation[k] ?? '';
      el.oninput = el.onchange = () => {
        state.affirmation[k] = el.value;
        saveState();
        App.tabs.kkr.render();
      };
    });

    document.querySelectorAll('[data-analysis]').forEach(el => {
      const k = el.dataset.analysis;
      el.value = state.analysis[k] ?? '';
      el.oninput = el.onchange = () => {
        state.analysis[k] = el.value;
        saveState();
        App.tabs.dpp.renderHealthCheck();
      };
    });

    document.querySelectorAll('[data-ba]').forEach(el => {
      const k = el.dataset.ba;
      el.value = state.ba[k] ?? '';
      el.oninput = el.onchange = () => {
        state.ba[k] = el.value;
        saveState();
        App.tabs.ba.render();
      };
    });

    document.querySelectorAll('[data-kkr]').forEach(el => {
      const k = el.dataset.kkr;
      el.value = state.kkr[k] ?? '';
      el.oninput = el.onchange = () => {
        state.kkr[k] = el.value;
        saveState();
      };
    });

    document.querySelectorAll('[data-kkr-neg]').forEach(el => {
      const k = el.dataset.kkrNeg;
      el.checked = Boolean(state.kkr.neg && state.kkr.neg[k]);
      el.onchange = () => {
        state.kkr.neg[k] = el.checked;
        saveState();
      };
    });
  }

  function syncKKRFromDPP(silent) {
    const state = getState();
    if (!state.kkr.method && state.pkg.method) state.kkr.method = state.pkg.method;
    saveState();
    App.tabs.kkr.render();
    if (!silent) showToast('Kertas Kerja Reviu disinkronkan dari Tab 1. DPP!');
  }

  function syncKKtoBA(silent) {
    const state = getState();
    const a = state.analysis || {};
    const combinedAnalysis = [a.a1, a.a2, a.a3, a.a4, a.a5].filter(Boolean).join(' | ');
    if (combinedAnalysis && !state.ba.sections.G.response) {
      state.ba.sections.G.response = combinedAnalysis;
    }
    saveState();
    App.tabs.ba.render();
    if (!silent) showToast('Berita Acara Reviu disinkronkan dari Tab 1. DPP!');
  }

  function syncAllFromDPP(silent) {
    syncKKRFromDPP(true);
    syncKKtoBA(true);
    if (!silent) showToast('Seluruh tab (KK Reviu & BA) berhasil disinkronkan!');
  }

  function updateReviewerMode(val) {
    const state = getState();
    state.reviewer.mode = val;
    saveState();
    App.tabs.dpp.renderReviewerPanel();
    App.tabs.kkr.render();
    App.tabs.ba.render();
  }

  function updateReviewerPresetName(val) {
    const state = getState();
    state.reviewer.presetName = val;
    saveState();
  }

  function updateReviewerPP(field, val) {
    const state = getState();
    state.reviewer.pp[field] = val;
    saveState();
    App.tabs.kkr.render();
    App.tabs.ba.render();
  }

  function updateReviewerPokja(idx, field, val) {
    const state = getState();
    if (!state.reviewer.pokja || !state.reviewer.pokja.members[idx]) return;
    state.reviewer.pokja.members[idx][field] = val;
    saveState();
    App.tabs.kkr.render();
    App.tabs.ba.render();
  }

  function toggleHideEmptyPokja(checked) {
    const state = getState();
    state.reviewer.hideEmptyPokja = Boolean(checked);
    saveState();
    App.tabs.kkr.render();
    App.tabs.ba.render();
  }

  function addItem() {
    const state = getState();
    state.items.push({
      id: 'item_' + Date.now(),
      name: 'Item Baru',
      volume: 1,
      unit: 'Unit',
      dpaPrice: 0,
      hpsPrice: 0,
      providers: [{ name: '', product: '', status: 'Tayang / ditemukan', price: 0, adjust: 0, note: '' }]
    });
    saveState();
    App.tabs.dpp.renderKPIs();
    App.tabs.dpp.renderReviewerPanel();
    App.tabs.dpp.renderItems();
    App.tabs.kkr.render();
    App.tabs.ba.render();
  }

  function removeItem(idx) {
    const state = getState();
    if (state.items.length <= 1) return showToast('Minimal harus ada 1 item.');
    state.items.splice(idx, 1);
    saveState();
    App.tabs.dpp.renderKPIs();
    App.tabs.dpp.renderReviewerPanel();
    App.tabs.dpp.renderItems();
    App.tabs.kkr.render();
    App.tabs.ba.render();
  }

  function updateItem(idx, field, val) {
    const state = getState();
    state.items[idx][field] = (field === 'volume' || field === 'dpaPrice' || field === 'hpsPrice') ? num(val) : val;
    saveState();
    App.tabs.dpp.renderKPIs();
    App.tabs.dpp.renderReviewerPanel();
    App.tabs.kkr.render();
    App.tabs.ba.render();
  }

  function addProvider(idx) {
    const state = getState();
    state.items[idx].providers.push({ name: '', product: '', status: 'Tayang / ditemukan', price: 0, adjust: 0, note: '' });
    saveState();
    App.tabs.dpp.renderItems();
    App.tabs.kkr.render();
  }

  function removeProvider(idx, pi) {
    const state = getState();
    state.items[idx].providers.splice(pi, 1);
    saveState();
    App.tabs.dpp.renderItems();
    App.tabs.kkr.render();
  }

  function updateProvider(idx, pi, field, val) {
    const state = getState();
    state.items[idx].providers[pi][field] = (field === 'price' || field === 'adjust') ? num(val) : val;
    saveState();
    App.tabs.kkr.render();
  }

  function updateKKRCheck(no, field, val) {
    const state = getState();
    if (!state.kkr.checklist[no]) state.kkr.checklist[no] = { exists: 'Ada', status: 'Sesuai', note: '' };
    state.kkr.checklist[no][field] = val;
    saveState();
  }

  function updateKKRShortlist(field, val) {
    const state = getState();
    state.kkr[field] = val;
    saveState();
    App.tabs.kkr.render();
    App.tabs.ba.render();
  }

  function updateBASec(code, field, val) {
    const state = getState();
    if (!state.ba.sections[code]) state.ba.sections[code] = { status: 'Sesuai', response: '', conclusion: '' };
    state.ba.sections[code][field] = val;
    saveState();
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;

    if (action === 'add-item') return addItem();
    if (action === 'remove-item') return removeItem(Number(el.dataset.index));
    if (action === 'add-provider') return addProvider(Number(el.dataset.index));
    if (action === 'remove-provider') return removeProvider(Number(el.dataset.index), Number(el.dataset.pindex));
    if (action === 'open-item-ss') return App.tabs.bukti.openItemSSModal(el.dataset.itemId);
    if (action === 'open-single-proof') return App.tabs.bukti.openSingleProofModal(Number(el.dataset.idx));
    if (action === 'close-modal') return App.tabs.bukti.closeSSModal();
    if (action === 'close-modal-backdrop') {
      if (e.target === el) App.tabs.bukti.closeSSModal();
      return;
    }
    if (action === 'download-modal-single') return App.tabs.bukti.downloadModalSingle(Number(el.dataset.idx));
    if (action === 'download-modal-proofs') return App.tabs.bukti.downloadModalProofs();
    if (action === 'download-proof') return App.tabs.bukti.downloadProofByIndex(Number(el.dataset.idx));
    if (action === 'download-all-proofs') return App.tabs.bukti.downloadAllProofs();
    if (action === 'remove-proof') return App.tabs.bukti.removeProof(el.dataset.id);
    if (action === 'sync-all') return syncAllFromDPP(false);
    if (action === 'sync-kkr') return syncKKRFromDPP(false);
    if (action === 'sync-ba') return syncKKtoBA(false);
    if (action === 'export-json-light') return exportReviewJson(false);
    if (action === 'export-json-full') return exportReviewJson(true);
    if (action === 'import-json-review') {
      const inp = document.getElementById('importReviewFile');
      if (inp) inp.click();
      return;
    }
    if (action === 'reset-all') return resetAllData();
    if (action === 'print') return App.print.printSection(el.dataset.mode);
    if (action === 'export-reviewer') return exportReviewerJson();
  });

  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;

    if (action === 'update-item') return updateItem(Number(el.dataset.index), el.dataset.field, el.value);
    if (action === 'update-provider') return updateProvider(Number(el.dataset.index), Number(el.dataset.pindex), el.dataset.field, el.value);
    if (action === 'update-kkr-check') return updateKKRCheck(Number(el.dataset.no), el.dataset.field, el.value);
    if (action === 'update-kkr-shortlist') return updateKKRShortlist(el.dataset.field, el.value);
    if (action === 'update-ba-sec') return updateBASec(el.dataset.code, el.dataset.field, el.value);
    if (action === 'update-reviewer-mode') return updateReviewerMode(el.value);
    if (action === 'update-reviewer-pp') return updateReviewerPP(el.dataset.field, el.value);
    if (action === 'update-reviewer-pokja') return updateReviewerPokja(Number(el.dataset.idx), el.dataset.field, el.value);
    if (action === 'toggle-hide-empty-pokja') return toggleHideEmptyPokja(el.checked);
  });

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
      if (btn.dataset.tab === 'tab-kkr') App.tabs.kkr.render();
      if (btn.dataset.tab === 'tab-ba') App.tabs.ba.render();
      if (btn.dataset.tab === 'tab-bukti') App.tabs.bukti.renderGallery();
    });
  });

  document.getElementById('importFile').addEventListener('change', e => {
    const f = e.target.files && e.target.files[0];
    if (f) importDppJson(f);
    e.target.value = '';
  });

  const importReviewFile = document.getElementById('importReviewFile');
  if (importReviewFile) {
    importReviewFile.addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      if (f) importReviewJson(f);
      e.target.value = '';
    });
  }

  const importReviewerFile = document.getElementById('importReviewerFile');
  if (importReviewerFile) {
    importReviewerFile.addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      if (f) importReviewerJson(f);
      e.target.value = '';
    });
  }

  document.addEventListener('input', (e) => {
    const el = e.target.closest('#reviewerPresetName');
    if (el) updateReviewerPresetName(el.value);
  });

  document.getElementById('uploadProofInput').addEventListener('change', async e => {
    const files = Array.from(e.target.files || []);
    const state = getState();
    const itemId = document.getElementById('proofItemSelect').value;
    const itObj = state.items.find(x => x.id === itemId);
    const source = document.getElementById('proofSourceSelect').value;
    const caption = document.getElementById('proofCaptionInput').value.trim();
    for (const f of files) {
      const dataUrl = await new Promise(res => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.readAsDataURL(f);
      });
      await saveMedia({
        id: 'proof_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        itemId,
        itemName: itObj ? itObj.name : itemId,
        source,
        caption: caption || f.name,
        dataUrl
      });
    }
    e.target.value = '';
    await App.tabs.bukti.refreshMediaCache();
    App.tabs.dpp.setMediaCache(App.tabs.bukti.getMediaCache());
    App.tabs.dpp.renderItems();
    App.tabs.kkr.render();
    App.tabs.bukti.renderGallery();
    showToast(files.length + ' bukti gambar berhasil disimpan!');
  });

  async function renderAll() {
    await App.tabs.bukti.refreshMediaCache();
    App.tabs.dpp.setMediaCache(App.tabs.bukti.getMediaCache());
    bindInputs();
    App.tabs.dpp.render();
    App.tabs.kkr.render();
    App.tabs.ba.render();
    App.tabs.bukti.renderGallery();
  }

  document.addEventListener('DOMContentLoaded', renderAll);

  App.main = { renderAll, bindInputs, syncAllFromDPP, syncKKRFromDPP, syncKKtoBA };
})(window.App = window.App || {});