/* Máscara do campo de WhatsApp: (11) 91234-5678 ou (11) 1234-5678.
   Melhoria opcional: o formulário funciona sem este script. Não coleta nem envia nada. */
(function () {
  var campo = document.getElementById('f-whats');
  if (!campo) return;
  function formatar(valor) {
    var d = valor.replace(/\D/g, '').slice(0, 11);
    if (d.length === 0) return '';
    var s = '(' + d.slice(0, 2);
    if (d.length < 3) return s;
    var corte = d.length > 10 ? 7 : 6;
    s += ') ' + d.slice(2, corte);
    if (d.length > corte) s += '-' + d.slice(corte);
    return s;
  }
  campo.addEventListener('input', function () {
    campo.value = formatar(campo.value);
  });
})();
