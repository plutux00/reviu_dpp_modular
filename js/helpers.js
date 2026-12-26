(function (App) {
  'use strict';

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function num(val) {
    const n = Number(val);
    return Number.isFinite(n) ? n : 0;
  }

  function rupiah(val) {
    return 'Rp ' + Math.round(num(val)).toLocaleString('id-ID');
  }

  function safeFileName(str) {
    return String(str || 'ss').replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) || 'ss';
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function triggerDownloadDataUrl(dataUrl, fileName) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  App.helpers = { esc, num, rupiah, safeFileName, showToast, triggerDownloadDataUrl };
})(window.App = window.App || {});