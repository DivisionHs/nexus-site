/* Escolher um serviço no menu leva ao formulário com o campo já preenchido.
   No toque o campo é preenchido, mas a tela não rola: o toque é o que mostra a animação do cartão. */
(function () {
  'use strict';
  var campo = document.getElementById('f-need');
  var pedido = document.getElementById('proposta');
  if (!campo || !pedido) return;
  document.querySelectorAll('[data-need]').forEach(function (cartao) {
    var toque = false;
    cartao.addEventListener('pointerdown', function (e) { toque = e.pointerType !== 'mouse'; });
    cartao.addEventListener('keydown', function () { toque = false; });
    cartao.addEventListener('click', function () {
      campo.value = cartao.getAttribute('data-need');
      if (toque) return;
      cartao.dispatchEvent(new CustomEvent('nx:fechar', { bubbles: true }));
      campo.focus({ preventScroll: true });
      pedido.scrollIntoView();
    });
  });
})();
