(function (App) {
  'use strict';

  const { esc, num, rupiah } = App.helpers;
  const { getState } = App.state;
  const { getTotals, getActiveReviewer, resolveReviewerMode, getReviewerLabel } = App.totals;
  const { KKR_CHECKLIST_ITEMS } = App.config;

  function renderModeBadge() {
    const el = document.getElementById('kkrModeBadge');
    if (!el) return;
    const mode = resolveReviewerMode();
    if (mode === 'pp') {
      el.className = 'badge badge-brand';
      el.textContent = 'Mode: PP (HPS ≤ Rp200 jt)';
    } else {
      el.className = 'badge badge-warn';
      el.textContent = 'Mode: Pokja (HPS > Rp200 jt)';
    }
  }

  function getPokjaTitle() {
    const state = getState();
    const name = (state.reviewer && state.reviewer.presetName) ? state.reviewer.presetName.trim() : '';
    return name || 'Pokja Pemilihan';
  }

  function renderSignature() {
    const container = document.getElementById('kkrSigContainer');
    if (!container) return;
    const active = getActiveReviewer();
    const label = getReviewerLabel();

    if (active.type === 'pp') {
      container.innerHTML = `
        <div class="sig-grid">
          <div></div>
          <div style="text-align:center;">
            <div><strong>Dibuat oleh:</strong></div>
            <div style="font-size:12px;margin-top:2px;">${esc(label)}</div>
            <div style="height:56px;"></div>
            <div style="font-weight:700;text-decoration:underline;">${esc(active.pp.name || '........................................')}</div>
            <div style="font-size:11.5px;color:#475569;">NIP. ${esc(active.pp.nip || '........................................')}</div>
          </div>
        </div>`;
      return;
    }

    const members = active.members;
    const rows = members.map((m, i) => `
      <tr>
        <td class="text-center">${i + 1}</td>
        <td>${esc(m.role || 'Anggota')}</td>
        <td>${esc(m.name || '........................................')}</td>
        <td>${esc(m.nip || '........................................')}</td>
        <td style="height:38px;"></td>
      </tr>
    `).join('');

    container.innerHTML = `
      <div style="margin-top:24px;">
        <div style="text-align:center;margin-bottom:8px;">
          <div><strong>Dibuat oleh:</strong></div>
          <div style="font-size:12px;">${esc(getPokjaTitle())}</div>
        </div>
        <table class="sig-table">
          <thead>
            <tr>
              <th style="width:5%;" class="text-center">No</th>
              <th style="width:18%;">Kedudukan</th>
              <th style="width:32%;">Nama</th>
              <th style="width:20%;">NIP</th>
              <th style="width:25%;" class="text-center">Tanda Tangan</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  function render() {
    const state = getState();
    const { totalHps, pagu, instrument } = getTotals();

    document.getElementById('kkrMetaName').textContent = state.pkg.name || '-';
    document.getElementById('kkrMetaRup').textContent = state.pkg.rupCode || '-';
    document.getElementById('kkrMetaKind').textContent = state.pkg.kind || '-';
    document.getElementById('kkrMetaPagu').textContent = rupiah(pagu);
    document.getElementById('kkrMetaHps').textContent = `${rupiah(totalHps)} (${instrument})`;
    document.getElementById('kkrMetaPpk').textContent = state.pkg.ppkName || '-';
    document.getElementById('kkrMaxPrice').textContent = `${rupiah(totalHps)} — ${instrument}`;

    const chkBody = document.getElementById('kkrChecklistBody');
    chkBody.innerHTML = KKR_CHECKLIST_ITEMS.map(it => {
      const row = (state.kkr.checklist && state.kkr.checklist[it.no]) || { exists: 'Ada', status: 'Sesuai', note: '' };
      return `
        <tr>
          <td class="text-center">${it.no}</td>
          <td><strong>${esc(it.title)}</strong><div style="font-size:11px;color:#475569;">${esc(it.desc)}</div></td>
          <td class="text-center">
            <select data-action="update-kkr-check" data-no="${it.no}" data-field="exists">
              <option value="Ada" ${row.exists === 'Ada' ? 'selected' : ''}>Ada</option>
              <option value="Tidak" ${row.exists === 'Tidak' ? 'selected' : ''}>Tidak</option>
            </select>
          </td>
          <td class="text-center">
            <select data-action="update-kkr-check" data-no="${it.no}" data-field="status">
              <option value="Sesuai" ${row.status === 'Sesuai' ? 'selected' : ''}>Sesuai</option>
              <option value="Perlu Perbaikan" ${row.status === 'Perlu Perbaikan' ? 'selected' : ''}>Perlu Perbaikan</option>
            </select>
          </td>
          <td><textarea style="min-height:42px;" data-action="update-kkr-check" data-no="${it.no}" data-field="note">${esc(row.note)}</textarea></td>
        </tr>
      `;
    }).join('');

    const syncBody = document.getElementById('kkrCatalogSyncBody');
    const getProofs = App.tabs.dpp.getProofsForItem;
    let rowsHtml = '';
    let rowNum = 1;
    state.items.forEach(it => {
      const itemProofs = getProofs(it.id);
      (it.providers || []).forEach(p => {
        rowsHtml += `
          <tr>
            <td class="text-center">${rowNum++}</td>
            <td><strong>${esc(it.name || '-')}</strong><div style="font-size:11px;color:#475569;">Vol: ${num(it.volume)} ${esc(it.unit)}</div></td>
            <td>${esc(p.name || '-')}<div style="font-size:10.5px;color:#475569;">${esc(p.status || '-')}</div></td>
            <td>${esc(p.product || '-')}</td>
            <td style="font-size:11px;">${esc(state.affirmation.pdnStatus || '-')}</td>
            <td class="text-right">${rupiah(p.price)}</td>
            <td class="text-right">${rupiah(p.adjust)}</td>
            <td style="font-size:11px;">${esc(p.note || '-')}</td>
            <td class="text-center">${p.status === 'Tayang / ditemukan' ? 'Ya' : 'Cek'}</td>
            <td class="text-center no-print">
              <button type="button" class="btn-sm ${itemProofs.length ? 'btn-success' : 'btn-outline'}" data-action="open-item-ss" data-item-id="${esc(it.id)}">SS (${itemProofs.length})</button>
            </td>
          </tr>
        `;
      });
    });
    syncBody.innerHTML = rowsHtml || '<tr><td colspan="10" class="text-center">Belum ada data item/penyedia di tab 1. DPP.</td></tr>';

    // Sembunyikan shortlist 2/3 saat print jika kosong
    const sl2Wrap = document.getElementById('kkrShortlist2Wrap');
    const sl3Wrap = document.getElementById('kkrShortlist3Wrap');
    if (sl2Wrap) sl2Wrap.classList.toggle('hide-when-empty', !String(state.kkr.shortlist2 || '').trim());
    if (sl3Wrap) sl3Wrap.classList.toggle('hide-when-empty', !String(state.kkr.shortlist3 || '').trim());

    renderModeBadge();
    renderSignature();
  }

  App.tabs = App.tabs || {};
  App.tabs.kkr = { render };
})(window.App = window.App || {});