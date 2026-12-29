/* O que os outros scripts compartilham: preferências da tela, duas contas de animação e a escolha de um item numa lista. */
(function () {
  'use strict';
  var Nx = window.Nx = {};
  Nx.reduz = window.matchMedia('(prefers-reduced-motion: reduce)');
  Nx.estreito = window.matchMedia('(max-width: 760px)');
  Nx.limita = function (k) { return k < 0 ? 0 : k > 1 ? 1 : k; };
  Nx.mistura = function (a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };

  /* Itens [data-item] dentro de um container: passar o mouse, focar ou tocar escolhe.
     Enquanto a consulta semPassar valer, passar o mouse não escolhe. */
  Nx.escolha = function (raiz, aoEscolher, semPassar) {
    var itens = Array.prototype.slice.call(raiz.querySelectorAll('[data-item]'));
    var atual = null;
    function escolher(el) {
      var chave = el.getAttribute('data-item');
      if (chave === atual) return;
      atual = chave;
      itens.forEach(function (x) { x.setAttribute('aria-pressed', String(x === el)); });
      if (aoEscolher) aoEscolher(chave, el);
    }
    itens.forEach(function (el) {
      el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !(semPassar && semPassar.matches)) escolher(el); });
      el.addEventListener('focus', function () { escolher(el); });
      el.addEventListener('click', function () { escolher(el); });
    });
    var inicial = itens.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; })[0] || itens[0];
    if (inicial) escolher(inicial);
  };
})();
