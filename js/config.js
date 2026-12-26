(function (App) {
  'use strict';

  App.config = {
    STORAGE_KEY: 'reviu_ba_dpp_offline_v1_2',
    DB_NAME: 'reviu_ba_media_v1',
    DB_STORE: 'proofs',
    REVIEWER_THRESHOLD: 200000000,
    POKJA_DEFAULT_COUNT: 7,
    POKJA_DEFAULT_ROLE: 'Anggota',

    BA_OUTLINE: [
      {
        code: 'A',
        title: 'Gambaran Umum & Kelengkapan Administrasi',
        uraian: 'Kesesuaian penetapan PA/KPA/PPK, nama paket, jenis pengadaan, kode RUP, serta ketersediaan anggaran (DIPA/DPA/RKA).'
      },
      {
        code: 'B',
        title: 'Reviu Spesifikasi Teknis / KAK, Afirmasi & Sumber Informasi',
        uraian: 'Kesesuaian mutu/kualitas, volume, waktu, lokasi/layanan, prioritas PDN/TKDN/SNI/UMKK/ramah lingkungan, serta dokumen impor (bila ada).'
      },
      {
        code: 'C',
        title: 'Reviu Pengumpulan Referensi Harga / HPS',
        uraian: 'Kesesuaian instrumen harga (HPS > Rp100 jt / Referensi Harga ≤ Rp100 jt / Harga Tetap) serta kecukupan & normalisasi pembanding.'
      },
      {
        code: 'D',
        title: 'Reviu Rancangan Kontrak (Surat Pesanan / SPK / Surat Perjanjian)',
        uraian: 'Kelengkapan ruang lingkup, sumber dana, nilai termasuk pajak, jenis kontrak, waktu pelaksanaan, jaminan, dan ketentuan khusus.'
      },
      {
        code: 'E',
        title: 'Reviu Perkiraan Anggaran Biaya (Pagu & HPS/Referensi Harga)',
        uraian: 'Kecukupan pagu anggaran, jenis pembayaran, pencantuman pajak/bea, dan ketepatan perhitungan volume × harga satuan.'
      },
      {
        code: 'F',
        title: 'Reviu Isian RUP & Waktu Pemanfaatan Barang/Jasa',
        uraian: 'Status pengumuman RUP serta kecukupan jadwal persiapan, pemilihan, pelaksanaan kontrak, hingga waktu pemanfaatan.'
      },
      {
        code: 'G',
        title: 'Reviu Metode & Pelaksana Pemilihan Penyedia',
        uraian: 'Kesesuaian metode pemilihan (E-purchasing / pengecualian Pasal 12), kewenangan pelaksana (PP/PPK/Pokja), dan analisis 5 unsur pasar.'
      },
      {
        code: 'G1',
        title: 'Reviu Persiapan Negosiasi Harga & Shortlist Penyedia Katalog',
        uraian: 'Kesesuaian daftar penyedia katalog tujuan negosiasi (shortlist 1–3), produk yang ditawarkan, dan dasar pemilihannya.'
      },
      {
        code: 'H',
        title: 'Reviu Ketersediaan Produk / Pelaku Usaha & Risiko Kompetisi',
        uraian: 'Ketersediaan produk/penyedia tayang di Katalog Elektronik, segmentasi usaha, dan catatan bila terdapat pembanding luar katalog.'
      },
      {
        code: 'I',
        title: 'Reviu Jaminan Mutu, Pengiriman & Penutup',
        uraian: 'Batas akhir pengiriman/penyelesaian, mekanisme pemeriksaan/BAST, dan catatan tindak lanjut sebelum finalisasi.'
      }
    ],

    KKR_CHECKLIST_ITEMS: [
      { no: 1, title: 'Isian RUP & Dokumen Anggaran (DIPA/DPA/RKA)', desc: 'Paket telah diumumkan di SiRUP, kode RUP sesuai, dan pagu anggaran mencukupi.' },
      { no: 2, title: 'Spesifikasi Teknis / KAK', desc: 'Memuat mutu/kualitas, kuantitas, waktu pengiriman/pelaksanaan, lokasi, serta standar teknis/layanan.' },
      { no: 3, title: 'Aspek Afirmasi & Kebijakan Teknis', desc: 'Mencantumkan prioritas PDN/TKDN, produk bersertifikat SNI, produk UMKK, serta ramah lingkungan.' },
      { no: 4, title: 'HPS (> Rp100 Juta) / Referensi Harga (≤ Rp100 Juta)', desc: 'Telah ditetapkan/ditandatangani PPK, memperhitungkan ongkir, instalasi, overhead, keuntungan, dan PPN.' },
      { no: 5, title: 'Rancangan Surat/Bukti Pesanan & Ketentuan Kontrak', desc: 'Memuat jenis kontrak, jadwal, lokasi kirim, pembayaran, uang muka, jaminan pelaksanaan, dan garansi.' },
      { no: 6, title: 'Rencana Waktu Pemanfaatan Barang/Jasa', desc: 'Jadwal proses pemilihan dan pelaksanaan pesanan cukup memenuhi target waktu pemanfaatan.' },
      { no: 7, title: 'Dokumen Analisa Pasar PPK (5 Aspek Wajib)', desc: 'Memuat identifikasi ketersediaan, volume/spesifikasi, kesanggupan waktu/lokasi, kategori, dan perbandingan harga.' },
      { no: 8, title: 'SK Penetapan PPK & Surat Permintaan Pemilihan', desc: 'Kelengkapan administrasi pelimpahan ke UKPBJ/Pejabat Pengadaan.' }
    ]
  };
})(window.App = window.App || {});