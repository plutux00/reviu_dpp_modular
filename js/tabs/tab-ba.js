(function (App) {
  'use strict';

  const { esc, rupiah } = App.helpers;
  const { getState } = App.state;
  const { getTotals, countFilledAnalysis, countOutOfCatalogProviders, getActiveReviewer, getReviewerLabel } = App.totals;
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
      case 'G1':
        return 'Daftar penyedia katalog tujuan negosiasi (shortlist 1–3) mengacu pada Kertas Kerja Reviu poin C.';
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
      case 'G1': return 'Shortlist penyedia katalog tujuan negosiasi telah sesuai.';
      case 'H': return 'Risiko kompetisi dan ketersediaan pasar telah dicatat.';
      case 'I': return 'Berita Acara dapat digunakan sebagai dasar tindak lanjut proses pengadaan.';
      default: return '';
    }
  }

  function parseShortlist(raw) {
    const text = String(raw || '').trim();
    if (!text) return null;
    const parts = text.split('|').map(s => s.trim());
    let name = '', product = '', reason = '';
    if (parts.length === 1) {
      name = parts[0];
    } else if (parts.length === 2) {
      name = parts[0];
      reason = parts[1];
    } else {
      name = parts[0];
      product = parts[1];
      reason = parts.slice(2).join(' | ');
    }
    return { name, product, reason };
  }

  function buildShortlistTable() {
    const state = getState();
    const rows = [];
    const sl = [state.kkr.shortlist1, state.kkr.shortlist2, state.kkr.shortlist3];
    sl.forEach((raw, i) => {
      const parsed = parseShortlist(raw);
      if (parsed) {
        rows.push({ no: i + 1, ...parsed });
      }
    });
    if (!rows.length) {
      return '<div style="font-size:11.5px;color:#64748b;padding:6px 0;">Shortlist penyedia belum diisi di Kertas Kerja Reviu poin C.</div>';
    }
    return `
      <table class="shortlist-table">
        <thead>
          <tr>
            <th style="width:8%;" class="text-center">No</th>
            <th style="width:28%;">Nama Penyedia</th>
            <th style="width:22%;">Produk</th>
            <th style="width:42%;">Dasar Pemilihan</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(r => `
            <tr>
              <td class="text-center">${r.no}</td>
              <td>${esc(r.name || '-')}</td>
              <td>${esc(r.product || '-')}</td>
              <td>${esc(r.reason || '-')}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>`;
  }

  function getPokjaTitle() {
    const state = getState();
    const name = (state.reviewer && state.reviewer.presetName) ? state.reviewer.presetName.trim() : '';
    return name || 'Pokja Pemilihan';
  }

  function renderSignature() {
    const container = document.getElementById('baSigContainer');
    if (!container) return;
    const state = getState();
    const active = getActiveReviewer();
    const label = getReviewerLabel();
    const ppkName = state.pkg.ppkName || '........................................';

    const ppkBlock = `
      <div style="text-align:center;">
        <div><strong>${esc(state.ba.rightRole || 'PA / KPA / PPK')}</strong></div>
        <div style="height:56px;"></div>
        <div style="font-weight:700;text-decoration:underline;">${esc(ppkName)}</div>
      </div>`;

    if (active.type === 'pp') {
      container.innerHTML = `
        <div class="sig-grid">
          <div style="text-align:center;">
            <div><strong>${esc(state.ba.leftRole || 'Pejabat Pengadaan / Pokja / Tim Reviu')}</strong></div>
            <div style="height:56px;"></div>
            <div style="font-weight:700;text-decoration:underline;">${esc(active.pp.name || '........................................')}</div>
            <div style="font-size:11.5px;color:#475569;">NIP. ${esc(active.pp.nip || '........................................')}</div>
          </div>
          ${ppkBlock}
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
          <div><strong>${esc(getPokjaTitle())}</strong></div>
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
        <div class="sig-grid" style="margin-top:18px;">
          <div></div>
          ${ppkBlock}
        </div>
      </div>`;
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

    const container = document.getElementById('baSectionsContainer');
    container.innerHTML = BA_OUTLINE.map(s => {
      const sec = state.ba.sections[s.code] || { status: 'Sesuai', response: '', conclusion: '' };
      const respVal = sec.response || getDefaultBAResponse(s.code);
      const concVal = sec.conclusion || getDefaultBAConclusion(s.code);

      const shortlistTable = s.code === 'G1' ? buildShortlistTable() : '';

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
                <td>
                  ${shortlistTable}
                  <textarea style="min-height:46px;margin-top:${shortlistTable ? '8px' : '0'};" data-action="update-ba-sec" data-code="${s.code}" data-field="response">${esc(respVal)}</textarea>
                </td>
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

    renderSignature();
  }

  App.tabs = App.tabs || {};
  App.tabs.ba = { render };
})(window.App = window.App || {});