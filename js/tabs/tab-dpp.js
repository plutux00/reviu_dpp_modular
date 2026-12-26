(function (App) {
  'use strict';

  const { esc, num, rupiah } = App.helpers;
  const { getState } = App.state;
  const { getTotals, resolveReviewerMode } = App.totals;
  const { REVIEWER_THRESHOLD } = App.config;

  let _mediaCache = [];

  function setMediaCache(list) { _mediaCache = list || []; }
  function getProofsForItem(itemId) {
    return (_mediaCache || []).filter(rec => rec.itemId === itemId);
  }

  function renderKPIs() {
    const { totalHps, pagu, instrument } = getTotals();
    const state = getState();
    document.getElementById('kpiPagu').textContent = rupiah(pagu);
    document.getElementById('kpiHps').textContent = rupiah(totalHps);
    document.getElementById('kpiInstrument').textContent = instrument;
    document.getElementById('kpiItemCount').textContent = state.items.length + ' Item';
  }

  function renderReviewerPanel() {
    const state = getState();
    const rv = state.reviewer;
    const resolved = resolveReviewerMode();
    const { totalHps } = getTotals();

    const modeSel = document.getElementById('reviewerMode');
    if (modeSel) modeSel.value = rv.mode || 'auto';

    const presetInput = document.getElementById('reviewerPresetName');
    if (presetInput) presetInput.value = rv.presetName || '';

    const infoEl = document.getElementById('reviewerModeInfo');
    if (infoEl) {
      const autoNote = totalHps <= REVIEWER_THRESHOLD
        ? `HPS ≤ Rp200 jt → PP`
        : `HPS > Rp200 jt → Pokja`;
      if (rv.mode === 'auto') {
        infoEl.innerHTML = `<span class="badge badge-brand">Otomatis</span> ${esc(autoNote)} — Mode aktif: <strong>${resolved === 'pp' ? 'Pejabat Pengadaan' : 'Pokja Pemilihan'}</strong>`;
      } else {
        infoEl.innerHTML = `<span class="badge badge-warn">Manual</span> Mode aktif: <strong>${resolved === 'pp' ? 'Pejabat Pengadaan' : 'Pokja Pemilihan'}</strong>`;
      }
    }

    const ppBlock = document.getElementById('reviewerPPBlock');
    const pokjaBlock = document.getElementById('reviewerPokjaBlock');
    if (ppBlock) ppBlock.style.display = resolved === 'pp' ? '' : 'none';
    if (pokjaBlock) pokjaBlock.style.display = resolved === 'pokja' ? '' : 'none';

    const ppName = document.getElementById('reviewerPPName');
    const ppNip = document.getElementById('reviewerPPNip');
    if (ppName) ppName.value = rv.pp.name || '';
    if (ppNip) ppNip.value = rv.pp.nip || '';

    const pokjaBody = document.getElementById('reviewerPokjaBody');
    if (pokjaBody) {
      const members = (rv.pokja && rv.pokja.members) ? rv.pokja.members : [];
      pokjaBody.innerHTML = members.map((m, i) => `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td><input type="text" value="${esc(m.role || '')}" data-action="update-reviewer-pokja" data-idx="${i}" data-field="role" placeholder="Ketua / Anggota" /></td>
          <td><input type="text" value="${esc(m.name || '')}" data-action="update-reviewer-pokja" data-idx="${i}" data-field="name" placeholder="Nama & gelar" /></td>
          <td><input type="text" value="${esc(m.nip || '')}" data-action="update-reviewer-pokja" data-idx="${i}" data-field="nip" placeholder="NIP" /></td>
        </tr>
      `).join('');
    }

    const hideChk = document.getElementById('reviewerHideEmpty');
    if (hideChk) hideChk.checked = Boolean(rv.hideEmptyPokja);
  }

  function renderHealthCheck() {
    const state = getState();
    const a = state.analysis || {};
    const checks = [
      { label: '1. Ketersediaan Produk & Penyedia', val: a.a1 },
      { label: '2. Volume & Spesifikasi Teknis', val: a.a2 },
      { label: '3. Waktu, Lokasi & Layanan', val: a.a3 },
      { label: '4. Kategori Produk', val: a.a4 },
      { label: '5. Perbandingan Harga', val: a.a5 }
    ];
    const missing = checks.filter(c => String(c.val || '').replace(/[^A-Za-z]/g, '').length < 20);
    const box = document.getElementById('healthCheckBox');
    const badge = document.getElementById('healthBadge');
    if (missing.length === 0) {
      box.className = 'alert-box alert-ok';
      box.innerHTML = '<strong>Lengkap!</strong> Seluruh 5 unsur Analisis Pasar pada Form Utama DPP telah terisi memadai.';
      badge.className = 'badge badge-ok';
      badge.textContent = 'Terpenuhi';
    } else {
      box.className = 'alert-box';
      box.innerHTML = `<strong>Soft Warning:</strong> ${missing.length} unsur analisis pasar belum terisi memadai (disarankan ≥ 20 huruf): <ul style="margin:6px 0 0 18px;">${missing.map(m => `<li>${esc(m.label)}</li>`).join('')}</ul>`;
      badge.className = 'badge badge-warn';
      badge.textContent = `${missing.length} Belum Lengkap`;
    }
  }

  function renderItems() {
    const state = getState();
    const container = document.getElementById('itemsContainer');
    const sel = document.getElementById('proofItemSelect');
    if (sel) {
      sel.innerHTML = state.items.map((it, idx) => `<option value="${esc(it.id)}">${idx + 1}. ${esc(it.name || 'Item')}</option>`).join('');
    }

    container.innerHTML = state.items.map((it, i) => {
      const itemProofs = getProofsForItem(it.id);
      return `
      <div class="item-block">
        <div class="item-block-header">
          <div><strong>Item ${i + 1}:</strong> ${esc(it.name || '-')}</div>
          <div class="no-print" style="display:flex;gap:6px;align-items:center;">
            <button type="button" class="btn-sm ${itemProofs.length ? 'btn-success' : 'btn-outline'}" data-action="open-item-ss" data-item-id="${esc(it.id)}">🖼️ Lihat SS (${itemProofs.length})</button>
            <button type="button" class="btn-sm" data-action="add-provider" data-index="${i}">+ Penyedia</button>
            <button type="button" class="btn-sm btn-danger" data-action="remove-item" data-index="${i}">Hapus Item</button>
          </div>
        </div>
        <div class="item-block-body">
          <div class="grid-4 mb-2">
            <div>
              <label class="field-label">Nama Item</label>
              <input type="text" value="${esc(it.name)}" data-action="update-item" data-index="${i}" data-field="name" />
            </div>
            <div>
              <label class="field-label">Volume &amp; Satuan</label>
              <div style="display:flex;gap:6px;">
                <input type="number" value="${num(it.volume)}" data-action="update-item" data-index="${i}" data-field="volume" style="width:45%;" />
                <input type="text" value="${esc(it.unit)}" data-action="update-item" data-index="${i}" data-field="unit" style="width:55%;" />
              </div>
            </div>
            <div>
              <label class="field-label">Harga Satuan DPA (Rp)</label>
              <input type="number" value="${num(it.dpaPrice)}" data-action="update-item" data-index="${i}" data-field="dpaPrice" />
            </div>
            <div>
              <label class="field-label">Harga Satuan HPS/Ref (Rp)</label>
              <input type="number" value="${num(it.hpsPrice)}" data-action="update-item" data-index="${i}" data-field="hpsPrice" />
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th style="width:19%;">Penyedia</th>
                  <th style="width:19%;">Produk / Merek</th>
                  <th style="width:14%;">Status</th>
                  <th style="width:12%;">Harga Tayang</th>
                  <th style="width:11%;">Ongkir</th>
                  <th style="width:14%;">Stok / Catatan</th>
                  <th style="width:11%;" class="no-print text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${(it.providers || []).map((p, pi) => `
                  <tr>
                    <td><input type="text" value="${esc(p.name)}" data-action="update-provider" data-index="${i}" data-pindex="${pi}" data-field="name" placeholder="Nama penyedia" /></td>
                    <td><input type="text" value="${esc(p.product)}" data-action="update-provider" data-index="${i}" data-pindex="${pi}" data-field="product" placeholder="Nama produk" /></td>
                    <td>
                      <select data-action="update-provider" data-index="${i}" data-pindex="${pi}" data-field="status">
                        <option value="Tayang / ditemukan" ${p.status === 'Tayang / ditemukan' ? 'selected' : ''}>Tayang / ditemukan</option>
                        <option value="Luar Katalog" ${(p.status === 'Luar Katalog' || p.status === 'Diluar Katalog') ? 'selected' : ''}>Diluar Katalog</option>
                        <option value="Tidak tersedia" ${p.status === 'Tidak tersedia' ? 'selected' : ''}>Tidak tersedia</option>
                      </select>
                    </td>
                    <td><input type="number" value="${num(p.price)}" data-action="update-provider" data-index="${i}" data-pindex="${pi}" data-field="price" /></td>
                    <td><input type="number" value="${num(p.adjust)}" data-action="update-provider" data-index="${i}" data-pindex="${pi}" data-field="adjust" /></td>
                    <td><input type="text" value="${esc(p.note)}" data-action="update-provider" data-index="${i}" data-pindex="${pi}" data-field="note" placeholder="Tersedia / hari" /></td>
                    <td class="text-center no-print" style="white-space:nowrap;">
                      <button type="button" class="btn-sm btn-outline" data-action="open-item-ss" data-item-id="${esc(it.id)}" title="Lihat SS Item">SS</button>
                      <button type="button" class="btn-sm btn-danger" data-action="remove-provider" data-index="${i}" data-pindex="${pi}">✕</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;
    }).join('');
  }

  function render() {
    renderReviewerPanel();
    renderKPIs();
    renderHealthCheck();
    renderItems();
  }

  App.tabs = App.tabs || {};
  App.tabs.dpp = {
    render, renderKPIs, renderHealthCheck, renderItems, renderReviewerPanel,
    setMediaCache, getProofsForItem
  };
})(window.App = window.App || {});