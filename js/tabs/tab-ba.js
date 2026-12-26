(function (App) {
  'use strict';

  const { esc, rupiah } = App.helpers;
  const { getState } = App.state;
  const { getTotals, countFilledAnalysis, countOutOfCatalogProviders } = App.totals;
  const { BA_OUTLINE } = App.config;

  function getDefaultBAResponse(code) {
    const state = getState();
    const { totalHps, pagu, instrument } = getTotals();
    const outCount = countOutOfCatalogProviders();
    const filledCount = countFilledAnalysis();
    const diff = pagu - totalHps;
    switch (code) {
      case 'A':
        return `Paket "${state.pkg.name || '-'}" (${state.pkg.kind || '-'}) dengan Kode RUP ${state.pkg.rupCode || '-'} dan DPA ${state.ba.dpaNumber || '-'}.`;
      case 'B':
        return `Terdapat ${state.items.length} item. Afirmasi PDN/TKDN: ${state.affirmation.pdnStatus || '-'}; SNI: ${state.affirmation.sni || '-'}; UMKK: ${state.affirmation.umkk || '-'}.`;
      case 'C':
        return `Instrumen harga: ${instrument}. Total HPS/Referensi: ${rupiah(totalHps)}.`;
      case 'D':
        return `Jenis pembayaran: ${state.ba.paymentType || '-'}. Rancangan kontrak/Surat Pesanan disesuaikan dengan ketentuan sistem dan nilai paket.`;
      case 'E':
        return `Pagu Anggaran ${rupiah(pagu)}, Total HPS/Referensi ${rupiah(totalHps)}, selisih ${rupiah(diff)}.`;
      case 'F':
        return `Kode RUP: ${state.pkg.rupCode || '-'}. Tanggal diterima dokumen: ${state.ba.receivedDate || '-'}.`;
      case 'G':
        return `Metode: ${state.pkg.method || '-'}. Analisis 5 unsur pasar (Form Utama): ${filledCount}/5 unsur terisi.`;
      case 'H':
        return `Total item direviu: ${state.items.length}, sumber berstatus Diluar Katalog: ${outCount}.`;
      case 'I':
        return 'Pemeriksaan akhir, pengiriman, dan BAST mengacu pada rancangan kontrak serta hasil reviu ini.';
      default:
        return '';
    }
  }

  function getDefaultBAConclusion(code) {
    switch (code) {
      case 'A': return 'Data umum dan anggaran telah diidentifikasi.';
      case 'B': return 'Spesifikasi teknis & afirmasi telah direviu sesuai Kertas Kerja.';
      case 'C': return 'Referensi harga/HPS tidak melampaui pagu.';
      case 'D': return 'Rancangan kontrak siap disesuaikan pada sistem pengadaan.';
      case 'E': return 'Perkiraan anggaran biaya telah mencukupi.';
      case 'F': return 'Jadwal pelaksanaan dan pemanfaatan barang/jasa memadai.';
      case 'G': return 'Metode dan pelaksana pemilihan telah sesuai ketentuan.';
      case 'H': return 'Risiko kompetisi dan ketersediaan pasar telah dicatat.';
      case 'I': return 'Berita Acara dapat digunakan sebagai dasar tindak lanjut proses pengadaan.';
      default: return '';
    }
  }

  function render() {
    const state = getState();
    const { totalHps, pagu, instrument } = getTotals();
    const outCount = countOutOfCatalogProviders();
    const filledCount = countFilledAnalysis();

    const warnEl = document.getElementById('baSoftWarning');
    if (warnEl) {
      if (outCount > 0 && filledCount < 5) {
        warnEl.style.display = 'block';
        warnEl.innerHTML = `<strong>PERINGATAN (CEKLIS PPK):</strong> Terdapat <strong>${outCount}</strong> sumber berstatus Diluar Katalog, namun data Analisis 5 Unsur Pasar (Form Utama) baru terisi <strong>${filledCount}/5</strong> unsur. Dokumen tetap dapat dicetak sebagai draf.`;
      } else {
        warnEl.style.display = 'none';
      }
    }

    document.getElementById('baMetaName').textContent = state.pkg.name || '-';
    document.getElementById('baMetaRup').textContent = state.pkg.rupCode || '-';
    document.getElementById('baMetaKindMethod').textContent = `${state.pkg.kind || '-'} / ${state.pkg.method || '-'}`;
    document.getElementById('baMetaPagu').textContent = rupiah(pagu);
    document.getElementById('baMetaHps').textContent = `${rupiah(totalHps)} (${instrument})`;
    document.getElementById('baSigPpk').textContent = state.pkg.ppkName || '........................................';
    document.getElementById('baSigRev').textContent = state.pkg.reviewerName || '........................................';

    const container = document.getElementById('baSectionsContainer');
    container.innerHTML = BA_OUTLINE.map(s => {
      const sec = state.ba.sections[s.code] || { status: 'Sesuai', response: '', conclusion: '' };
      const respVal = sec.response || getDefaultBAResponse(s.code);
      const concVal = sec.conclusion || getDefaultBAConclusion(s.code);
      return `
        <div class="ba-block">
          <div class="ba-block-head">
            <span>${s.code}. ${esc(s.title)}</span>
            <select style="width:150px;padding:3px 6px;font-weight:700;" data-action="update-ba-sec" data-code="${s.code}" data-field="status">
              <option value="Sesuai" ${sec.status === 'Sesuai' ? 'selected' : ''}>Sesuai</option>
              <option value="Perlu Perbaikan" ${sec.status === 'Perlu Perbaikan' ? 'selected' : ''}>Perlu Perbaikan</option>
            </select>
          </div>
          <table>
            <thead>
              <tr>
                <th style="width:48%;">Uraian / Poin Reviu</th>
                <th style="width:52%;">Tanggapan / Hasil Reviu</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="font-size:11.5px;color:#334155;">${esc(s.uraian)}</td>
                <td><textarea style="min-height:46px;" data-action="update-ba-sec" data-code="${s.code}" data-field="response">${esc(respVal)}</textarea></td>
              </tr>
            </tbody>
          </table>
          <div class="ba-block-foot">
            <strong>Kesimpulan ${s.code}:</strong>
            <input type="text" style="margin-top:3px;" value="${esc(concVal)}" data-action="update-ba-sec" data-code="${s.code}" data-field="conclusion" />
          </div>
        </div>
      `;
    }).join('');
  }

  App.tabs = App.tabs || {};
  App.tabs.ba = { render };
})(window.App = window.App || {});