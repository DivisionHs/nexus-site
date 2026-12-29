/* Rede de tecnologias: textos das ferramentas, linhas até o ponto central, ícones e quadro de explicação. */
(function () {
  'use strict';
  /* Só tecnologias em uso. Exemplos inventados. */
  var FERRAMENTAS = {
    powerbi: { nome: 'Power BI', serve: 'Painéis que a diretoria abre, filtra e confere.', codigo: 'Painel: Vendas\nFiltro: Região = Sul\nAtualizado: todo dia, 06:00' },
    dax: { nome: 'DAX', serve: 'Cada indicador com a regra escrita uma vez só.', codigo: 'Ticket médio =\nDIVIDE ( [Vendas], [Pedidos] )' },
    powerquery: { nome: 'Power Query', serve: 'Limpa e padroniza o arquivo antes de entrar no modelo.', codigo: '= Table.TransformColumns (\n    Origem, {{"UF", Text.Upper}} )' },
    python: { nome: 'Python', serve: 'Coleta, trata e avisa quando alguma coisa falha.', codigo: 'if lidas != gravadas:\n    avisar("carga incompleta")' },
    sql: { nome: 'SQL', serve: 'Cruza as tabelas e confere o número direto na base.', codigo: 'SELECT mes, SUM(valor)\nFROM vendas\nGROUP BY mes;' },
    postgresql: { nome: 'PostgreSQL', serve: 'Guarda o dado tratado, com histórico.', codigo: 'INSERT INTO historico\nSELECT * FROM carga_do_dia;' },
    supabase: { nome: 'Supabase', serve: 'Banco com controle de acesso para as planilhas que viram cadastro.', codigo: 'Cadastro: produtos\nDono: área comercial\nEdição: só o dono' },
    azure: { nome: 'Azure', serve: 'Roda as cargas no horário e guarda o banco na nuvem.', codigo: 'agenda: 06:00, todo dia\ntarefa: carga_de_vendas\nse falhar: avisar' }
  };

  var rede = document.getElementById('rede');
  var raios = document.getElementById('raios');
  var ponto = document.getElementById('ponto');
  var NS = 'http://www.w3.org/2000/svg';
  var itens = Array.prototype.slice.call(rede.querySelectorAll('[data-item]'));
  var fios = {}, pulso = document.createElementNS(NS, 'path');
  itens.forEach(function (b) { var f = document.createElementNS(NS, 'path'); raios.appendChild(f); fios[b.getAttribute('data-item')] = f; });
  pulso.setAttribute('pathLength', '100'); pulso.setAttribute('class', 'fio-pulso'); raios.appendChild(pulso);
  var escolhida = 'powerbi';
  itens.forEach(function (b) { b.disabled = false; });

  var emPe = window.matchMedia('(max-width: 900px)');
  emPe.addEventListener('change', ligaRaios);

  function ligaRaios() {
    if (!ponto.offsetWidth) return;
    var base = rede.getBoundingClientRect(), p = ponto.getBoundingClientRect();
    var cx = p.left - base.left + p.width / 2, cy = p.top - base.top + p.height / 2;
    itens.forEach(function (b) {
      var r = b.getBoundingClientRect(), esq = !!b.closest('.esq');
      var y = r.top - base.top + r.height / 2, d;
      if (emPe.matches) {
        /* trilhos nas margens: entra pela esquerda descendo, sai pela direita */
        var k = 16, raioHub = p.width / 2;
        if (esq) {
          var e = 10;
          d = 'M' + (r.left - base.left) + ' ' + y + 'L' + (e + k) + ' ' + y + 'Q' + e + ' ' + y + ' ' + e + ' ' + (y + k) +
              'L' + e + ' ' + (cy - k) + 'Q' + e + ' ' + cy + ' ' + (e + k) + ' ' + cy + 'L' + (cx - raioHub) + ' ' + cy;
        } else {
          var f2 = base.width - 10;
          d = 'M' + (cx + raioHub) + ' ' + cy + 'L' + (f2 - k) + ' ' + cy + 'Q' + f2 + ' ' + cy + ' ' + f2 + ' ' + (cy + k) +
              'L' + f2 + ' ' + (y - k) + 'Q' + f2 + ' ' + y + ' ' + (f2 - k) + ' ' + y + 'L' + (r.right - base.left) + ' ' + y;
        }
      } else {
        var x = (esq ? r.right : r.left) - base.left, fim = cx + (esq ? -48 : 48);
        d = 'M' + x + ' ' + y + 'C' + (x + (fim - x) * 0.55) + ' ' + y + ' ' + (x + (fim - x) * 0.45) + ' ' + cy + ' ' + fim + ' ' + cy;
      }
      var f = fios[b.getAttribute('data-item')];
      f.setAttribute('d', d);
      if (b.getAttribute('data-item') === escolhida) pulso.setAttribute('d', d);
    });
  }
  /* ícones: um por ferramenta e um grande na ficha */
  var icones = {};
  itens.forEach(function (b) { icones[b.getAttribute('data-item')] = new Nx.Icone(b.querySelector('canvas'), b.getAttribute('data-item')); });
  var grande = new Nx.Icone(document.getElementById('grande'), 'powerbi');
  Nx.icones.medir();
  Nx.icones.observar(document.getElementById('tecnologias'));

  /* a ficha mostra a ferramenta escolhida; no celular ela vai para junto do item tocado */
  var ficha = rede.querySelector('[data-ficha]');
  var casa = ficha.parentNode, depois = ficha.nextSibling;
  var pronto = false;
  Nx.escolha(rede, function (chave, el) {
    escolhida = chave;
    if (Nx.estreito.matches && el.nextElementSibling !== ficha) {
      var antes = el.getBoundingClientRect().top;
      el.after(ficha);
      var andou = el.getBoundingClientRect().top - antes;
      /* qualquer scrollBy, mesmo de 0 px, cancela uma rolagem em andamento */
      if (pronto && andou) window.scrollBy({ top: andou, behavior: 'instant' });
    }
    ficha.querySelector('[data-nome]').textContent = FERRAMENTAS[chave].nome;
    ficha.querySelector('[data-serve]').textContent = FERRAMENTAS[chave].serve;
    ficha.querySelector('[data-codigo]').textContent = FERRAMENTAS[chave].codigo;
    var etapa = el.closest('[data-area]');
    Array.prototype.forEach.call(rede.querySelectorAll('[data-area]'), function (a) { a.classList.toggle('acesa', a === etapa); });
    rede.querySelector('[data-passo]').textContent = etapa.getAttribute('data-etapa');
    rede.querySelector('[data-passo-nome]').textContent = etapa.getAttribute('data-nome-etapa');
    itens.forEach(function (b) {
      var k = b.getAttribute('data-item');
      fios[k].classList.toggle('aceso', k === chave);
      fios[k].classList.toggle('etapa', k !== chave && b.closest('[data-area]') === etapa);
      if (k !== chave) icones[k].esquenta(false);
    });
    icones[chave].esquenta(true);
    grande.troca(chave); grande.medir();
    if (pronto) grande.toca();
    raios.appendChild(fios[chave]); raios.appendChild(pulso);
    ligaRaios();
    pulso.classList.remove('pulso'); void pulso.getBoundingClientRect();
    if (!Nx.reduz.matches) pulso.classList.add('pulso');
    pronto = true;
  }, Nx.estreito);
  Nx.estreito.addEventListener('change', function (m) {
    if (!m.matches) casa.insertBefore(ficha, depois);
    else rede.querySelector('[data-item][aria-pressed="true"]').after(ficha);
  });

  /* passar o mouse, focar ou tocar faz o ícone agir, mesmo na ferramenta já escolhida */
  itens.forEach(function (b) {
    var ic = icones[b.getAttribute('data-item')];
    b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { ic.segura = true; ic.toca(); } });
    b.addEventListener('pointerleave', function () { ic.segura = false; });
    b.addEventListener('focus', function () { ic.toca(); });
    b.addEventListener('click', function () { if (!ic.inicio) ic.toca(); if (!grande.inicio) grande.toca(); });
  });
  document.addEventListener('nx:pausa', function (e) { Nx.icones.pausar(e.detail); });
  if (window.ResizeObserver) new ResizeObserver(function () { ligaRaios(); }).observe(rede);
  window.addEventListener('resize', function () { Nx.icones.medir(); ligaRaios(); });
})();
