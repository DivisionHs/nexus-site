/* Um só estado para o que se mexe sozinho (topo, ícones e cenas do menu), com um botão no topo e outro no cabeçalho fixo. */
(function () {
  'use strict';
  var botoes = Array.prototype.slice.call(document.querySelectorAll('[data-pausa]'));
  var parado = false;
  function mostra() { botoes.forEach(function (b) { b.hidden = Nx.reduz.matches; }); }
  function alterna() {
    parado = !parado;
    var rotulo = parado ? 'Retomar animação' : 'Pausar animação';
    botoes.forEach(function (b) {
      if (b.classList.contains('pausa-mini')) { b.setAttribute('aria-label', rotulo); b.classList.toggle('parado', parado); }
      else b.textContent = rotulo;
    });
    document.dispatchEvent(new CustomEvent('nx:pausa', { detail: parado }));
  }
  botoes.forEach(function (b) { b.addEventListener('click', alterna); });
  Nx.reduz.addEventListener('change', mostra);
  mostra();
})();
