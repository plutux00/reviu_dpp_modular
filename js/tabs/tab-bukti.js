(function (App) {
  'use strict';

  const { esc, safeFileName, showToast, triggerDownloadDataUrl } = App.helpers;
  const { getAllMedia, deleteMedia } = App.db;

  let _mediaCache = [];
  let _currentModalProofs = [];

  async function refreshMediaCache() {
    try { _mediaCache = await getAllMedia(); }
    catch (e) { _mediaCache = []; }
    return _mediaCache;
  }

  function getMediaCache() { return _mediaCache; }

  function getProofsForItem(itemId) {
    return (_mediaCache || []).filter(rec => rec.itemId === itemId);
  }

  async function renderGallery() {
    const container = document.getElementById('galleryContainer');
    try {
      const list = await refreshMediaCache();
      if (!list.length) {
        container.innerHTML = '<div style="grid-column:1/-1;color:#64748b;font-size:12px;">Belum ada bukti gambar yang diunggah.</div>';
        return;
      }
      container.innerHTML = list.map((rec, idx) => `
        <div class="gallery-item">
          <img src="${rec.dataUrl}" alt="${esc(rec.caption || 'Bukti')}" style="cursor:pointer;" data-action="open-single-proof" data-idx="${idx}" />
          <div class="gallery-meta">
            <div><strong>${esc(rec.source || '-')}</strong></div>
            <div>${esc(rec.caption || 'Tanpa keterangan')}</div>
            <div style="color:#64748b;margin-top:2px;">Item: ${esc(rec.itemName || rec.itemId || '-')}</div>
            <div class="no-print" style="display:flex;gap:5px;margin-top:6px;">
              <button type="button" class="btn-sm btn-outline" style="flex:1;" data-action="download-proof" data-idx="${idx}">⬇️ Unduh</button>
              <button type="button" class="btn-sm btn-danger" data-action="remove-proof" data-id="${esc(rec.id)}">Hapus</button>
            </div>
          </div>
        </div>
      `).join('');
    } catch (e) {
      container.innerHTML = '<div style="color:#dc2626;">Gagal memuat galeri IndexedDB.</div>';
    }
  }

  function render() { renderGallery(); }

  function openItemSSModal(itemId) {
    const state = App.state.getState();
    const itObj = state.items.find(x => x.id === itemId);
    const list = getProofsForItem(itemId);
    _currentModalProofs = list;
    const modal = document.getElementById('ssModal');
    document.getElementById('ssModalTitle').textContent = `Bukti SS — ${itObj ? itObj.name : itemId}`;
    document.getElementById('ssModalSub').textContent = `${list.length} gambar tersimpan di IndexedDB`;
    const body = document.getElementById('ssModalBody');
    if (!list.length) {
      body.innerHTML = '<div class="alert-box">Belum ada bukti screenshot yang terhubung ke item ini. Silakan unggah melalui <strong>Tab 4. Lampiran Bukti</strong>.</div>';
    } else {
      body.innerHTML = list.map((rec, i) => `
        <div class="ss-full-card">
          <img src="${rec.dataUrl}" alt="${esc(rec.caption || 'SS')}" />
          <div class="ss-full-meta">
            <div>
              <strong>${esc(rec.source || '-')}</strong> — ${esc(rec.caption || 'Tanpa keterangan')}
              <div style="font-size:11px;color:#64748b;">Item: ${esc(rec.itemName || rec.itemId || '-')}</div>
            </div>
            <button type="button" class="btn-sm btn-success" data-action="download-modal-single" data-idx="${i}">⬇️ Simpan SS Ini</button>
          </div>
        </div>
      `).join('');
    }
    modal.classList.add('open');
  }

  function openSingleProofModal(idx) {
    const rec = _mediaCache[idx];
    if (!rec) return;
    _currentModalProofs = [rec];
    const modal = document.getElementById('ssModal');
    document.getElementById('ssModalTitle').textContent = rec.caption || 'Pratinjau Bukti Screenshot';
    document.getElementById('ssModalSub').textContent = `${rec.source || '-'} • Item: ${rec.itemName || rec.itemId || '-'}`;
    document.getElementById('ssModalBody').innerHTML = `
      <div class="ss-full-card">
        <img src="${rec.dataUrl}" alt="${esc(rec.caption || 'SS')}" />
        <div class="ss-full-meta">
          <div><strong>${esc(rec.source || '-')}</strong> — ${esc(rec.caption || '-')}</div>
          <button type="button" class="btn-sm btn-success" data-action="download-modal-single" data-idx="0">⬇️ Simpan SS Ini</button>
        </div>
      </div>`;
    modal.classList.add('open');
  }

  function closeSSModal() {
    document.getElementById('ssModal').classList.remove('open');
  }

  function downloadModalSingle(i) {
    const rec = _currentModalProofs[i];
    if (!rec || !rec.dataUrl) return;
    const ext = rec.dataUrl.startsWith('data:image/png') ? 'png' : (rec.dataUrl.startsWith('data:image/webp') ? 'webp' : 'jpg');
    const fname = `${safeFileName(rec.itemName || rec.itemId)}_${safeFileName(rec.caption || rec.id)}.${ext}`;
    triggerDownloadDataUrl(rec.dataUrl, fname);
    showToast('Mengunduh: ' + fname);
  }

  function downloadModalProofs() {
    if (!_currentModalProofs.length) return showToast('Tidak ada gambar untuk diunduh.');
    _currentModalProofs.forEach((rec, i) => setTimeout(() => downloadModalSingle(i), i * 250));
    showToast(`Mengunduh ${_currentModalProofs.length} gambar...`);
  }

  function downloadProofByIndex(idx) {
    const rec = _mediaCache[idx];
    if (!rec || !rec.dataUrl) return;
    const ext = rec.dataUrl.startsWith('data:image/png') ? 'png' : (rec.dataUrl.startsWith('data:image/webp') ? 'webp' : 'jpg');
    const fname = `${safeFileName(rec.itemName || rec.itemId)}_${safeFileName(rec.caption || rec.id)}.${ext}`;
    triggerDownloadDataUrl(rec.dataUrl, fname);
    showToast('Mengunduh: ' + fname);
  }

  async function downloadAllProofs() {
    const list = await refreshMediaCache();
    if (!list.length) return showToast('Belum ada bukti SS untuk diunduh.');
    list.forEach((rec, idx) => {
      setTimeout(() => {
        const ext = rec.dataUrl.startsWith('data:image/png') ? 'png' : (rec.dataUrl.startsWith('data:image/webp') ? 'webp' : 'jpg');
        const fname = `${idx + 1}_${safeFileName(rec.itemName || rec.itemId)}_${safeFileName(rec.caption || rec.id)}.${ext}`;
        triggerDownloadDataUrl(rec.dataUrl, fname);
      }, idx * 280);
    });
    showToast(`Mengunduh ${list.length} file SS secara berurutan...`);
  }

  async function removeProof(id) {
    await deleteMedia(id);
    await refreshMediaCache();
    App.tabs.dpp.renderItems();
    App.tabs.kkr.render();
    renderGallery();
    showToast('Bukti gambar dihapus.');
  }

  App.tabs = App.tabs || {};
  App.tabs.bukti = {
    render, renderGallery, refreshMediaCache, getMediaCache, getProofsForItem,
    openItemSSModal, openSingleProofModal, closeSSModal,
    downloadModalSingle, downloadModalProofs, downloadProofByIndex, downloadAllProofs, removeProof
  };
})(window.App = window.App || {});