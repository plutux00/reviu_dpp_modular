(function (App) {
  'use strict';

  function printSection(mode) {
    document.body.classList.remove('print-kk', 'print-kkr', 'print-ba', 'print-bukti');
    document.body.classList.add('print-' + mode);
    window.print();
    setTimeout(() => document.body.classList.remove('print-kk', 'print-kkr', 'print-ba', 'print-bukti'), 400);
  }

  App.print = { printSection };
})(window.App = window.App || {});