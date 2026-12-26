(function (App) {
  'use strict';

  const { STORAGE_KEY, BA_OUTLINE, KKR_CHECKLIST_ITEMS, POKJA_DEFAULT_COUNT, POKJA_DEFAULT_ROLE } = App.config;

  function defaultReviewer() {
    const members = [];
    for (let i = 0; i < POKJA_DEFAULT_COUNT; i++) {
      members.push({ role: POKJA_DEFAULT_ROLE, name: '', nip: '' });
    }
    return {
      mode: 'auto',
      presetName: '',
      pp: { name: '', nip: '' },
      pokja: { members },
      hideEmptyPokja: false
    };
  }

  function defaultKKR() {
    return {
      number: '',
      date: new Date().toISOString().slice(0, 10),
      executor: '',
      method: 'Negosiasi Harga pada Katalog Elektronik.',
      reason: '',
      shortlist1: '',
      shortlist2: '',
      shortlist3: '',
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
      schemaVersion: '1.3-reviu-offline',
      pkg: {
        name: '', rupCode: '', kind: 'Barang', pagu: 0,
        method: 'E-Purchasing (Negosiasi Harga)', ppkName: '',
        reviewerName: '', opd: '', year: '2026'
      },
      reviewer: defaultReviewer(),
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

  function migrateReviewer(parsed) {
    if (!parsed.reviewer) {
      parsed.reviewer = defaultReviewer();
    } else {
      parsed.reviewer.mode ??= 'auto';
      parsed.reviewer.presetName ??= '';
      parsed.reviewer.pp ??= { name: '', nip: '' };
      parsed.reviewer.pp.name ??= '';
      parsed.reviewer.pp.nip ??= '';
      if (!parsed.reviewer.pokja || !Array.isArray(parsed.reviewer.pokja.members)) {
        parsed.reviewer.pokja = { members: defaultReviewer().pokja.members };
      } else {
        parsed.reviewer.pokja.members = parsed.reviewer.pokja.members.map(m => ({
          role: m.role || POKJA_DEFAULT_ROLE,
          name: m.name || '',
          nip: m.nip || ''
        }));
        while (parsed.reviewer.pokja.members.length < POKJA_DEFAULT_COUNT) {
          parsed.reviewer.pokja.members.push({ role: POKJA_DEFAULT_ROLE, name: '', nip: '' });
        }
        if (parsed.reviewer.pokja.members.length > POKJA_DEFAULT_COUNT) {
          parsed.reviewer.pokja.members = parsed.reviewer.pokja.members.slice(0, POKJA_DEFAULT_COUNT);
        }
      }
      parsed.reviewer.hideEmptyPokja = Boolean(parsed.reviewer.hideEmptyPokja);
    }
    if (parsed.pkg && parsed.pkg.reviewerName && !parsed.reviewer.pp.name) {
      parsed.reviewer.pp.name = parsed.pkg.reviewerName;
    }
    return parsed;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.pkg && Array.isArray(parsed.items)) {
          parsed.affirmation ??= { pdnStatus: '', umkk: '', sni: '', eco: '' };
          parsed.analysis ??= { a1: '', a2: '', a3: '', a4: '', a5: '' };
          parsed.kkr ??= defaultKKR();
          parsed.kkr.shortlist3 ??= '';
          parsed.kkr.checklist ??= defaultKKR().checklist;
          parsed.kkr.neg ??= defaultKKR().neg;
          parsed.ba ??= defaultState().ba;
          parsed.ba.sections ??= defaultState().ba.sections;
          if (!parsed.ba.sections.G1) {
            parsed.ba.sections.G1 = { status: 'Sesuai', response: '', conclusion: '' };
          }
          migrateReviewer(parsed);
          return parsed;
        }
      }
    } catch (e) {}
    return defaultState();
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(_state)); } catch (e) {}
  }

  let _state = loadState();

  function getState() { return _state; }

  function setState(newState) { _state = newState; saveState(); }

  function resetState() { _state = defaultState(); saveState(); return _state; }

  App.state = {
    defaultState, defaultKKR, defaultReviewer,
    loadState, saveState, getState, setState, resetState
  };
})(window.App = window.App || {});