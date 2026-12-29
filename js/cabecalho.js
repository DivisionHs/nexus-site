/* Depois da primeira tela o cabeçalho passa a ficar fixo. */
(function () {
  'use strict';
  var topo = document.querySelector('.topo');
  if (!window.IntersectionObserver) return;
  new IntersectionObserver(function (e) {
    var fixo = !e[0].isIntersecting;
    topo.classList.toggle('fixo', fixo);
    if (!fixo) document.dispatchEvent(new CustomEvent('nx:topo'));
  }, { rootMargin: '-120px 0px 0px 0px' }).observe(document.getElementById('hero'));
})();
