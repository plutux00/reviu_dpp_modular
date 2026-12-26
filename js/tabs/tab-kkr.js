(function (App) {
  'use strict';

  const { esc, num, rupiah } = App.helpers;
  const { getState } = App.state;
  const { getTotals } = App.totals;
  const { KKR_CHECKLIST_ITEMS } = App.config;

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
    document.getElementById('kkrSigName').textContent = state.kkr.executor || state.pkg.reviewerName || '........................................';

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
  }

  App.tabs = App.tabs || {};
  App.tabs.kkr = { render };
})(window.App = window.App || {});