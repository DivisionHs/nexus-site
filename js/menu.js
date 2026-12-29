/* Abre e fecha o menu "Serviços" com mouse, teclado e toque. */
(function () {
  'use strict';
  function liga(raiz) {
    var botao = raiz.querySelector('[data-menu-btn]');
    var painel = raiz.querySelector('[data-menu-painel]');
    var aberto = false, modo = null, espera;
    function define(v, como) {
      clearTimeout(espera);
      aberto = v; modo = v ? como : null;
      botao.setAttribute('aria-expanded', String(v));
      raiz.classList.toggle('aberto', v);
      painel.inert = !v;
      raiz.dispatchEvent(new CustomEvent('nx:menu', { detail: v, bubbles: true }));
    }
    define(false);
    botao.addEventListener('click', function () {
      if (aberto && modo === 'hover') { modo = 'clique'; return; }
      define(!aberto, 'clique');
    });
    botao.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !aberto) define(true, 'hover'); });
    raiz.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') clearTimeout(espera); });
    raiz.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse' || modo !== 'hover') return;
      espera = setTimeout(function () { define(false); }, 240);
    });
    raiz.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && aberto) { define(false); botao.focus(); return; }
      var itens = Array.prototype.slice.call(painel.querySelectorAll('[data-item]'));
      if (e.key === 'ArrowDown' && e.target === botao) { e.preventDefault(); define(true, 'clique'); itens[0].focus(); return; }
      var i = itens.indexOf(e.target);
      if (i < 0) return;
      var passo = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
      if (passo) { e.preventDefault(); itens[(i + passo + itens.length) % itens.length].focus(); }
    });
    raiz.addEventListener('focusout', function (e) { if (aberto && e.relatedTarget && !raiz.contains(e.relatedTarget)) define(false); });
    document.addEventListener('pointerdown', function (e) { if (aberto && !raiz.contains(e.target)) define(false); });
    raiz.addEventListener('nx:fechar', function () { define(false); });
  }
  document.querySelectorAll('[data-menu]').forEach(liga);
})();
