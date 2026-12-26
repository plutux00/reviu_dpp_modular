(function (App) {
  'use strict';

  const { STORAGE_KEY, BA_OUTLINE, KKR_CHECKLIST_ITEMS } = App.config;

  function defaultKKR() {
    return {
      number: '',
      date: new Date().toISOString().slice(0, 10),
      executor: '',
      method: 'Negosiasi Harga pada Katalog Elektronik.',
      reason: '',
      shortlist1: '',
      shortlist2: '',
      signerNip: '',
      neg: { unitPrice: true, shipping: true, install: false, schedule: true, warranty: false },
      checklist: KKR_CHECKLIST_ITEMS.reduce((acc, it) => {
        acc[it.no] = { exists: 'Ada', status: 'Sesuai', note: '' };
        return acc;
      }, {})
    };
  }

  function defaultState() {
    return {
      schemaVersion: '1.2-reviu-offline',
      pkg: {
        name: '', rupCode: '', kind: 'Barang', pagu: 0,
        method: 'E-Purchasing (Negosiasi Harga)', ppkName: '',
        reviewerName: '', opd: '', year: '2026'
      },
      affirmation: { pdnStatus: '', umkk: '', sni: '', eco: '' },
      analysis: { a1: '', a2: '', a3: '', a4: '', a5: '' },
      items: [
        {
          id: 'item_1',
          name: 'Contoh Item Barang 1',
          volume: 1,
          unit: 'Unit',
          dpaPrice: 0,
          hpsPrice: 0,
          providers: [
            { name: '', product: '', status: 'Tayang / ditemukan', price: 0, adjust: 0, note: '' }
          ]
        }
      ],
      ba: {
        number: '',
        date: new Date().toISOString().slice(0, 10),
        location: 'Tabanan',
        dppNumberDate: '',
        dpaNumber: '',
        paymentType: 'Pembayaran sekaligus (LS)',
        receivedDate: '',
        leftRole: 'Pejabat Pengadaan / Pokja / Tim Reviu',
        rightRole: 'PA / KPA / PPK',
        sections: BA_OUTLINE.reduce((acc, s) => {
          acc[s.code] = { status: 'Sesuai', response: '', conclusion: '' };
          return acc;
        }, {})
      },
      kkr: defaultKKR()
    };
  }

  let _state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.pkg && Array.isArray(parsed.items)) {
          parsed.affirmation ??= { pdnStatus: '', umkk: '', sni: '', eco: '' };
          parsed.analysis ??= { a1: '', a2: '', a3: '', a4: '', a5: '' };
          parsed.kkr ??= defaultKKR();
          parsed.kkr.checklist ??= defaultKKR().checklist;
          parsed.kkr.neg ??= defaultKKR().neg;
          parsed.ba ??= defaultState().ba;
          parsed.ba.sections ??= defaultState().ba.sections;
          return parsed;
        }
      }
    } catch (e) {}
    return defaultState();
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(_state)); } catch (e) {}
  }

  function getState() { return _state; }

  function setState(newState) { _state = newState; saveState(); }

  function resetState() { _state = defaultState(); saveState(); return _state; }

  App.state = { defaultState, defaultKKR, loadState, saveState, getState, setState, resetState };
})(window.App = window.App || {});