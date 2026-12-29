/* Ícones das ferramentas, desenhados numa grade de 20 x 20.
   Quadrado é dado em ordem, círculo é dado solto. Nada de logotipo de terceiro.
   Cada ícone tem um repouso reconhecível e uma ação própria (t vai de 0 a 1 e termina no repouso). */
(function () {
  'use strict';
  var COR = { v: [139, 109, 255], l: [185, 168, 255], a: [34, 216, 232], t: [244, 245, 250] };
  var DURA = 1700;
  var limita = Nx.limita, mistura = Nx.mistura;

  function suave(k) { k = limita(k); return 1 - Math.pow(1 - k, 3); }

  /* Pincéis que acumulam pontos. */
  function prancheta() {
    var P = [];
    var d = {
      P: P,
      q: function (x, y, c, g, al) { P.push({ x: x, y: y, c: c || 'v', g: g || '', al: al || 1, redondo: false }); },
      c: function (x, y, c, g, al) { P.push({ x: x, y: y, c: c || 'l', g: g || '', al: al || 1, redondo: true }); },
      linha: function (x0, y0, x1, y1, c, g, al) {
        var n = Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
        for (var i = 0; i <= n; i++) d.q(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, g, al);
      },
      bloco: function (x, y, l, a, c, g, al) { for (var j = 0; j < a; j++) for (var i = 0; i < l; i++) d.q(x + i, y + j, c, g, al); },
      moldura: function (x, y, l, a, c, g, al) {
        d.linha(x, y, x + l - 1, y, c, g, al); d.linha(x, y + a - 1, x + l - 1, y + a - 1, c, g, al);
        d.linha(x, y + 1, x, y + a - 2, c, g, al); d.linha(x + l - 1, y + 1, x + l - 1, y + a - 2, c, g, al);
      },
      arco: function (cx, cy, rx, ry, de, ate, n, c, g, al) {
        for (var i = 0; i <= n; i++) {
          var a = de + (ate - de) * i / n;
          d.q(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c, g, al);
        }
      }
    };
    return d;
  }

  /* Cada receita devolve { pontos, acao(p, t, m), quente(p, m) }. m = {dx, dy, al, cor, s} */
  var RECEITAS = {
    powerbi: function () { /* painel: moldura, três indicadores e um gráfico */
      var d = prancheta();
      d.moldura(0, 1, 20, 18, 'v', 'm'); d.linha(1, 4, 18, 4, 'v', 'm', 0.55);
      [2, 8, 14].forEach(function (x, i) { d.bloco(x, 6, 4, 2, 'l', 'k' + i); });
      [[2, 3, 'v'], [5, 6, 'v'], [8, 4, 'v'], [11, 7, 'a'], [14, 5, 'v']].forEach(function (b, i) {
        d.bloco(b[0] + 0.5, 17 - b[1], 2, b[1], b[2], 'b' + i);
      });
      return {
        pontos: d.P,
        acao: function (p, t, m) {
          if (p.g[0] === 'b') {
            var i = +p.g[1], alt = [3, 6, 4, 7, 5][i] * suave((t - 0.08 - i * 0.09) / 0.4);
            if (17 - p.y > alt + 0.01) m.al = 0;
          }
          if (p.g[0] === 'k') { var k = +p.g[1]; if (t > 0.5 + k * 0.12 && t < 0.93) { m.cor = COR.a; m.s = 1.12; } }
        },
        quente: function (p, m) { if (p.g === 'k0' || p.g === 'k1' || p.g === 'k2') m.cor = COR.a; }
      };
    },

    dax: function () { /* fórmula: três entradas passam pelo fx e viram um resultado */
      var d = prancheta();
      d.bloco(5, 5, 2, 9, 'v', 'f');
      d.q(7, 4, 'v', 'f'); d.q(8, 4, 'v', 'f'); d.q(9, 5, 'v', 'f');
      d.q(4, 14, 'v', 'f'); d.q(3, 14, 'v', 'f'); d.q(2, 13, 'v', 'f');
      d.linha(3, 8, 9, 8, 'v', 'f');
      for (var i = 0; i < 6; i++) { d.q(11 + i, 8 + i, 'l', 'x'); d.q(12 + i, 8 + i, 'l', 'x'); d.q(18 - i, 8 + i, 'l', 'x'); d.q(17 - i, 8 + i, 'l', 'x'); }
      [3.5, 9.5, 15.5].forEach(function (x, i) { d.c(x, 0.8, 'l', 'e' + i); });
      d.P.forEach(function (p) { if (p.g[0] === 'e') p.grande = 1.45; });
      d.bloco(8, 16, 4, 4, 'a', 'r');
      return {
        pontos: d.P,
        acao: function (p, t, m) {
          if (p.g[0] === 'e') { /* entram uma de cada vez e somem dentro do fx */
            var k = limita((t - +p.g[1] * 0.1) / 0.3);
            if (k < 1) { m.dx = (9.5 - p.x) * k * k; m.dy = (10 - p.y) * k; }
            else m.al = limita((t - 0.88) / 0.12);
          }
          if ((p.g === 'f' || p.g === 'x') && t > 0.46 && t < 0.62) m.cor = COR.t;
          if (p.g === 'r') { /* o resultado sai do fx e assenta embaixo */
            var w = suave((t - 0.6) / 0.24);
            m.al = t < 0.6 ? 0 : 1;
            m.dy = -5 * (1 - w);
            if (t >= 0.8 && t < 0.95) m.s = 1 + 0.2 * Math.sin((t - 0.8) / 0.15 * Math.PI);
          }
        },
        quente: function (p, m) { if (p.g === 'x' || p.g === 'f') m.cor = COR.t; }
      };
    },

    powerquery: function () { /* transformação: pontos soltos, funil, linhas em ordem */
      var d = prancheta();
      [[2, 1], [6, 2.5], [9, 0], [13, 1.8], [17, 0.6], [4, 0], [11, 3], [15.5, 3], [7.5, 0.8]].forEach(function (c, i) { d.c(c[0], c[1], i % 2 ? 'l' : 'v', 's' + i); });
      d.linha(1, 5, 18, 5, 'v', 'f'); d.linha(2, 6, 8, 11, 'v', 'f'); d.linha(17, 6, 11, 11, 'v', 'f');
      d.linha(8, 12, 8, 13, 'v', 'f'); d.linha(11, 12, 11, 13, 'v', 'f');
      [[3, 15], [9, 15], [15, 15], [3, 18], [9, 18], [15, 18]].forEach(function (c, i) { d.bloco(c[0], c[1], 2, 2, 'a', 'o' + i); });
      return {
        pontos: d.P,
        acao: function (p, t, m) {
          if (p.g[0] === 's') {
            var j = +p.g.slice(1), k = limita((t - j * 0.022) / 0.34);
            if (k < 1) { var q = k * k; m.dx = (9.5 - p.x) * suave(k); m.dy = (11 - p.y) * q; }
            else m.al = limita((t - 0.86) / 0.14);
          }
          if (p.g[0] === 'o') {
            var i = +p.g[1], w = suave((t - 0.36 - i * 0.075) / 0.2);
            if (w <= 0) m.al = 0;
            m.dx = (9.5 + (p.x % 1) - p.x) * (1 - w); m.dy = (12.5 - p.y) * (1 - w);
          }
        },
        quente: function (p, m) { if (p.g === 'f') m.cor = COR.l; }
      };
    },

    python: function () { /* script: página com linhas recuadas e cursor */
      var d = prancheta();
      d.linha(2, 0, 12, 0, 'v', 'm'); d.linha(2, 1, 2, 19, 'v', 'm'); d.linha(3, 19, 17, 19, 'v', 'm'); d.linha(17, 5, 17, 18, 'v', 'm');
      d.linha(13, 1, 16, 4, 'v', 'm'); d.linha(12, 1, 12, 5, 'v', 'm'); d.linha(13, 5, 16, 5, 'v', 'm');
      /* sinal de prompt grande e linhas recuadas: um script rodando */
      d.linha(4, 6, 6, 8, 'a', 'n0'); d.linha(6, 8, 4, 10, 'a', 'n0');
      d.linha(9, 8, 14, 8, 'l', 'n1'); d.linha(8, 12, 14, 12, 'v', 'n2');
      d.linha(8, 14.5, 12, 14.5, 'v', 'n3'); d.linha(4, 17, 9, 17, 'l', 'n4');
      d.bloco(11, 16, 2, 2, 'a', 'cur');
      var fins = [[6, 10], [14, 8], [14, 12], [12, 14.5], [9, 17]];
      return {
        pontos: d.P, cursor: true,
        acao: function (p, t, m) {
          if (p.g[0] === 'n') {
            var i = +p.g[1], quando = 0.06 + i * 0.16 + (p.x - 4) / 12 * 0.12;
            if (t < quando) m.al = 0; else if (t < quando + 0.08) m.cor = COR.t;
          }
          if (p.g === 'cur') {
            var n = Math.min(4, Math.max(0, Math.floor((t - 0.06) / 0.16)));
            var parte = limita((t - 0.06 - n * 0.16) / 0.13);
            if (t < 0.88) { m.dx = 4.5 + (fins[n][0] - 3.5) * parte - 11; m.dy = fins[n][1] - 17; }
          }
        },
        quente: function (p, m) { if (p.g === 'n1' || p.g === 'n4') m.cor = COR.a; }
      };
    },

    sql: function () { /* consulta: tabela em que a busca escolhe linhas */
      var d = prancheta();
      d.bloco(0, 1, 20, 3, 'l', 'h');
      [6, 9.6, 13.2, 16.8].forEach(function (y, i) {
        d.bloco(0, y, 5, 2, 'v', 'r' + i); d.bloco(6, y, 8, 2, 'v', 'r' + i); d.bloco(15, y, 5, 2, 'v', 'r' + i);
      });
      d.P.forEach(function (p) { if (p.g === 'r1') p.c = 'a'; });
      return {
        pontos: d.P,
        acao: function (p, t, m) {
          if (p.g[0] !== 'r') return;
          var i = +p.g[1], passa = 0.08 + i * 0.16, escolhida = i === 1 || i === 3;
          if (t < passa) { m.cor = COR.v; m.al = 0.45; }
          else if (t < passa + 0.14) { m.cor = COR.t; m.s = 1.1; }
          else if (t < 0.9) {
            if (escolhida) { m.cor = COR.a; m.dx = 0.7 * suave((t - passa - 0.14) / 0.12); } else { m.cor = COR.v; m.al = 0.28; }
          }
        },
        quente: function (p, m) { if (p.g === 'r3') m.cor = COR.a; }
      };
    },

    postgresql: function () { /* banco: cilindro que guarda histórico */
      var d = prancheta(), PI = Math.PI;
      d.arco(9.5, 3.6, 8.5, 3, 0, PI * 2, 40, 'l', 'topo');
      d.linha(1, 4.6, 1, 16, 'v', 'm'); d.linha(18, 4.6, 18, 16, 'v', 'm');
      d.arco(9.5, 8, 8.5, 3, 0, PI, 20, 'v', 'c0'); d.arco(9.5, 12.2, 8.5, 3, 0, PI, 20, 'v', 'c1'); d.arco(9.5, 16.4, 8.5, 3, 0, PI, 20, 'v', 'c2');
      d.bloco(5, 3, 2, 2, 'a', 'n'); d.bloco(9, 3, 2, 2, 'a', 'n'); d.bloco(13, 3, 2, 2, 'a', 'n');
      return {
        pontos: d.P,
        acao: function (p, t, m) {
          if (p.g === 'n') { var k = suave((t - 0.04) / 0.3); m.dy = -7 * (1 - k); m.al = t < 0.04 ? 0 : 1; m.s = 1 + 0.2 * (1 - k); }
          if (p.g[0] === 'c') { var i = +p.g[1], q = 0.34 + i * 0.15; if (t > q && t < q + 0.3) { m.cor = COR.a; m.dy = 0.45 * Math.sin((t - q) / 0.3 * PI); } }
        },
        quente: function (p, m) { if (p.g === 'c2') m.cor = COR.a; }
      };
    },

    supabase: function () { /* serviço de banco com controle de acesso: cilindro pequeno e cadeado */
      var d = prancheta(), PI = Math.PI;
      d.arco(6.5, 3, 6.5, 2.6, 0, PI * 2, 32, 'l', 'r0');
      d.linha(0, 4, 0, 14, 'v', 'm'); d.linha(13, 4, 13, 14, 'v', 'm');
      d.arco(6.5, 8.5, 6.5, 2.6, 0, PI, 15, 'v', 'r1'); d.arco(6.5, 14, 6.5, 2.6, 0, PI, 15, 'v', 'r2');
      for (var i = d.P.length - 1; i >= 0; i--) if (d.P[i].x >= 8.6 && d.P[i].y >= 6.4) d.P.splice(i, 1);
      d.bloco(10, 13, 10, 7, 'a', 'corpo');
      for (var j = d.P.length - 1; j >= 0; j--) { var p = d.P[j]; if (p.g === 'corpo' && (p.x === 14 || p.x === 15) && p.y >= 15 && p.y <= 17) d.P.splice(j, 1); }
      d.linha(11.5, 9.5, 11.5, 12, 'l', 'arco'); d.linha(17.5, 9.5, 17.5, 12, 'l', 'arco');
      d.arco(14.5, 9.5, 3, 2.8, PI, PI * 2, 9, 'l', 'arco');
      return {
        pontos: d.P,
        acao: function (p, t, m) {
          if (p.g === 'arco') m.dy = -2.6 * (suave(t / 0.18) - suave((t - 0.46) / 0.1));
          if (p.g === 'corpo' && t > 0.56 && t < 0.68) { m.cor = COR.t; m.s = 1.15; }
          if (p.g[0] === 'r' && t > 0.62 + +p.g[1] * 0.08 && t < 0.95) m.cor = COR.a;
        },
        quente: function (p, m) { if (p.g === 'r0') m.cor = COR.a; }
      };
    },

    azure: function () { /* servidores que rodam as cargas na hora marcada */
      var d = prancheta();
      [0, 7, 14].forEach(function (y, k) {
        d.moldura(0, y, 20, 6, 'v', 'm');
        d.bloco(2.5, y + 2, 2, 2, 'a', 'l' + k);
        d.bloco(7, y + 2, 11, 2, 'v', 'p' + k, 0.4);
      });
      return {
        pontos: d.P,
        acao: function (p, t, m) {
          var k = +p.g[1], v = (t - 0.06 - k * 0.2) / 0.34;
          if (p.g[0] === 'p') {
            if (p.x < 7 + 11 * limita(v) && v > 0 && t < 0.95) { m.cor = COR.a; m.al = 2.5; }
            else if (t < 0.95) m.al = 0.6;
          }
          if (p.g[0] === 'l') { if (v > 0 && v < 1) m.al = Math.sin(t * 60) > 0 ? 1 : 0.25; else if (v <= 0) m.al = 0.35; }
        },
        quente: function (p, m) { if (p.g === 'p0' || p.g === 'p1' || p.g === 'p2') { m.cor = COR.l; m.al = 2; } }
      };
    }
  };

  var lista = [], quadro = null, ultimo = 0, visivel = true, pausado = false;
  var semente = 3;
  function acaso() { semente = (semente * 16807) % 2147483647; return (semente - 1) / 2147483646; }

  function Icone(tela, chave) {
    this.tela = tela; this.g = tela.getContext('2d');
    this.inicio = 0; this.segura = false; this.quente = false; this.espera = 0;
    this.troca(chave);
    lista.push(this);
  }
  Icone.prototype.troca = function (chave) {
    this.chave = chave;
    this.r = RECEITAS[chave]();
    this.r.pontos.forEach(function (p) { p.fase = acaso() * 6.283; p.ritmo = 0.6 + acaso() * 0.7; });
    this.inicio = 0;
    this.desenha(performance.now());
  };
  Icone.prototype.medir = function () {
    var lado = this.tela.clientWidth, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!lado) return;
    this.lado = lado;
    this.tela.width = this.tela.height = Math.round(lado * dpr);
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.desenha(performance.now());
  };
  Icone.prototype.toca = function () {
    clearTimeout(this.espera);
    if (Nx.reduz.matches) { this.desenha(0); return; }
    this.inicio = performance.now();
    liga();
  };
  Icone.prototype.esquenta = function (v) { this.quente = v; this.desenha(performance.now()); };

  Icone.prototype.desenha = function (agora) {
    if (!this.lado) return;
    var g = this.g, lado = this.lado, u = lado / 22, r = this.r;
    var parado = Nx.reduz.matches;
    var t = -1;
    if (this.inicio && !parado) { t = limita((agora - this.inicio) / DURA); }
    g.clearRect(0, 0, lado, lado);
    var quente = this.quente, faixa = t >= 0 ? -8 + limita(t / 0.6) * 56 : -99;
    var tempo = agora / 1000;
    for (var i = 0; i < r.pontos.length; i++) {
      var p = r.pontos[i];
      var cor = COR[p.c];
      if (quente && p.c === 'v') cor = mistura(COR.v, COR.l, 0.55);
      var m = { dx: 0, dy: 0, al: 1, cor: cor, s: 1 };
      if (t >= 0) r.acao(p, t, m);
      else if (quente && (parado || this.segura)) r.quente(p, m);
      var al = p.al * m.al, c = m.cor, x = p.x + m.dx, y = p.y + m.dy;
      /* repouso: cintilação rara e, nos pontos soltos, um leve flutuar */
      if (!parado && !pausado && t < 0) {
        var onda = Math.max(0, Math.sin(tempo * p.ritmo + p.fase));
        al *= 1 - 0.5 * Math.pow(onda, 10);
        if (p.redondo) { x += Math.sin(tempo * 0.7 + p.fase) * 0.28; y += Math.cos(tempo * 0.55 + p.fase) * 0.28; }
        if (r.cursor && p.g === 'cur') al *= 0.7 + 0.3 * Math.cos(tempo * 2.4);
      }
      if (t >= 0) {
        var luz = Math.exp(-Math.pow((p.x + p.y - faixa) / 3.2, 2));
        if (luz > 0.04) { c = mistura(c, COR.t, luz * 0.85); m.s += luz * 0.18; }
      }
      al = limita(al);
      if (al < 0.02) continue;
      g.fillStyle = 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + al + ')';
      var cx = (x + 1.5) * u, cy = (y + 1.5) * u;
      if (p.redondo) { g.beginPath(); g.arc(cx, cy, u * 0.62 * m.s * (p.grande || 1), 0, 6.2832); g.fill(); }
      else { var s = u * 0.84 * m.s; g.fillRect(cx - s / 2, cy - s / 2, s, s); }
    }
  };

  function passo() {
    var agora = performance.now();
    var devagar = agora - ultimo >= 60; /* repouso a uns 16 quadros por segundo */
    var alguemAge = false;
    lista.forEach(function (ic) {
      if (ic.inicio) {
        if (agora - ic.inicio >= DURA) {
          ic.inicio = 0; ic.desenha(agora);
          if (ic.segura && !pausado) ic.espera = setTimeout(function () { if (ic.segura) ic.toca(); }, 700);
        } else { alguemAge = true; ic.desenha(agora); }
      } else if (devagar && !pausado) ic.desenha(agora);
    });
    if (devagar) ultimo = agora;
    quadro = visivel && !document.hidden && (alguemAge || !pausado) ? requestAnimationFrame(passo) : null;
  }
  function liga() {
    if (quadro === null && visivel && !document.hidden && !Nx.reduz.matches) quadro = requestAnimationFrame(passo);
  }
  function desliga() { if (quadro !== null) { cancelAnimationFrame(quadro); quadro = null; } }

  Nx.Icone = Icone;
  Nx.icones = {
    medir: function () { lista.forEach(function (i) { i.medir(); }); },
    pausar: function (v) { pausado = v; if (!v) liga(); else lista.forEach(function (i) { i.desenha(performance.now()); }); },
    /* o repouso só roda com a seção na tela */
    observar: function (secao) {
      if (window.IntersectionObserver) {
        visivel = false;
        new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel) liga(); else desliga(); }).observe(secao);
      } else liga();
      document.addEventListener('visibilitychange', function () { if (document.hidden) desliga(); else liga(); });
      Nx.reduz.addEventListener('change', function () { desliga(); lista.forEach(function (i) { i.inicio = 0; i.desenha(0); }); liga(); });
    }
  };
})();
