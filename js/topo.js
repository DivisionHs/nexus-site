/* Primeira tela: pontos caem no núcleo e saem como grade em ordem. */
(function () {
  'use strict';
  var hero = document.getElementById('hero');
  var tela = document.getElementById('campo');
  var g = tela.getContext('2d');
  var nucleo = document.getElementById('nucleo');
  var grade = document.getElementById('grade');

  var L = 0, A = 0, hx = 0, hy = 0, raio = 38;
  var texto = { x: 0, y: 0, l: 0, a: 0 };
  var blocoTexto = document.querySelector('.abre');
  var pontos = [], viagens = [], celulas = [], ordem = [], vaga = 0;
  var cols = 0, linhas = 3, passo = 26, gx = 0, gy = 0;
  var energia = 0, ligado = 0;
  var zonas = [];
  var mouse = { x: -999, y: -999 };
  var pausado = false, visivel = true, quadro = null, antes = 0;

  var semente = 7;
  function acaso() { semente = (semente * 16807) % 2147483647; return (semente - 1) / 2147483646; }

  /* halos e anel são desenhados uma vez e depois só copiados: gradiente grande e sombra a cada quadro pesavam */
  var dpr = 1, brilho = null, aneis = [];

  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    L = hero.clientWidth; A = hero.clientHeight;
    tela.width = L * dpr; tela.height = A * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    hx = L / 2; hy = nucleo.offsetTop + nucleo.offsetHeight * 0.5;
    raio = L < 760 ? 28 : 40;
    var meiaLargura = Math.min(L, 920) / 2;
    texto = { x: hx - meiaLargura, y: blocoTexto.offsetTop + 20, l: meiaLargura * 2, a: blocoTexto.offsetHeight };
    passo = L < 760 ? 22 : 28;
    medirZonas();
    brilho = null; aneis = [];
    cols = Math.floor(Math.min(L - 32, 1100) / passo);
    gx = hx - (cols * passo) / 2 + passo / 2;
    gy = grade.offsetTop + passo * 0.6;
    ordem = [];
    var meio = (cols - 1) / 2;
    for (var c = 0; c < cols; c++) for (var l = 0; l < linhas; l++) ordem.push({ c: c, l: l, k: Math.abs(c - meio) + l * 0.3 });
    ordem.sort(function (a, b) { return a.k - b.k; });
    celulas = []; viagens = []; vaga = 0;
    var cheio = Nx.reduz.matches ? ordem.length : Math.floor(ordem.length * 0.45);
    for (var i = 0; i < cheio; i++) celulas.push({ cel: ordem[vaga++], luz: 0 });
    pontos = [];
    var n = L < 760 ? 46 : 110;
    for (var p = 0; p < n; p++) pontos.push(novoPonto(acaso()));
  }

  /* áreas dos botões do topo: os rastros se apagam ali. Com o cabeçalho fixo ele não está sobre o topo. */
  function medirZonas() {
    var quadroTela = tela.getBoundingClientRect();
    zonas = Array.prototype.map.call(document.querySelectorAll('.topo:not(.fixo) a, .topo:not(.fixo) .srv-btn, .abre .btn'), function (el) {
      var r = el.getBoundingClientRect();
      return r.width ? [r.left - quadroTela.left - 8, r.top - quadroTela.top - 8, r.right - quadroTela.left + 8, r.bottom - quadroTela.top + 8] : null;
    }).filter(Boolean);
  }

  /* 0 dentro de uma zona, sobe até 1 a 4 px dela. É bem mais leve que recortar o canvas a cada quadro. */
  function livre(x, y) {
    var menor = 4;
    for (var i = 0; i < zonas.length; i++) {
      var z = zonas[i];
      var d = Math.max(z[0] - x, x - z[2], z[1] - y, y - z[3]);
      if (d < menor) menor = d;
    }
    return menor > 0 ? menor / 4 : 0;
  }

  /* desenha só o trecho do rastro que está fora das zonas, medido em oito amostras */
  function rastro(x0, y0, x1, y1) {
    var de = -1, ate = -1;
    for (var i = 0; i <= 8; i++) {
      var k = i / 8;
      if (livre(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k)) { if (de < 0) de = k; ate = k; }
      else if (de >= 0) break;
    }
    if (ate <= de) return;
    g.beginPath(); g.moveTo(x0 + (x1 - x0) * de, y0 + (y1 - y0) * de); g.lineTo(x0 + (x1 - x0) * ate, y0 + (y1 - y0) * ate); g.stroke();
  }

  function novoPonto(t) {
    var lado = acaso(), x, y;
    if (lado < 0.3) { x = -20; y = acaso() * hy; }
    else if (lado < 0.6) { x = L + 20; y = acaso() * hy; }
    else { x = acaso() * L; y = -20 + acaso() * hy * 0.35; }
    return { x: x, y: y, t: t, dur: 3200 + acaso() * 3600, r: 1.2 + Math.pow(acaso(), 2) * 4.2, ex: 0, ey: 0 };
  }

  /* Curva que termina reta, na vertical, entrando no núcleo por cima. */
  function lugar(p, t) {
    var k = t * t * 0.55 + t * 0.45, u = 1 - k;
    var c1x = p.x * 0.55 + hx * 0.45, c1y = p.y + (hy - p.y) * 0.12;
    var c2x = hx, c2y = hy - (hy - p.y) * 0.5;
    return [
      u * u * u * p.x + 3 * u * u * k * c1x + 3 * u * k * k * c2x + k * k * k * hx,
      u * u * u * p.y + 3 * u * u * k * c1y + 3 * u * k * k * c2y + k * k * k * (hy - raio * 0.5)
    ];
  }

  function halo(x, y, r, cor, onde) {
    onde = onde || g;
    var gr = onde.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, cor); gr.addColorStop(1, 'rgba(91,63,214,0)');
    onde.fillStyle = gr; onde.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function folha(lado, escala) {
    var c = document.createElement('canvas');
    c.width = c.height = Math.ceil(lado * escala);
    var x = c.getContext('2d');
    x.setTransform(escala, 0, 0, escala, 0, 0);
    return { tela: c, g: x, lado: c.width / escala };
  }

  function cola(f) { g.drawImage(f.tela, hx - f.lado / 2, hy - f.lado / 2, f.lado, f.lado); }

  /* os dois halos do núcleo, na força máxima (1,2) */
  function halosDoNucleo() {
    var r = raio * 9, f = folha(r * 2, 1);
    f.g.globalCompositeOperation = 'lighter';
    halo(r, r, r, 'rgba(91,63,214,.504)', f.g);
    halo(r, r, raio * 3.4, 'rgba(139,109,255,.744)', f.g);
    return f;
  }

  /* anel com sombra, em cinco níveis de energia */
  function anelNoNivel(nivel) {
    var e = nivel / 4, m = raio * 1.2 + 90, f = folha(m * 2, dpr), x = f.g;
    x.fillStyle = '#0A0B1E'; x.beginPath(); x.arc(m, m, raio, 0, 6.2832); x.fill();
    var cor = x.createLinearGradient(m - raio, 0, m + raio, 0);
    cor.addColorStop(0, '#8B6DFF'); cor.addColorStop(1, '#22D8E8');
    x.shadowColor = '#8B6DFF'; x.shadowBlur = 30 + e * 30;
    x.strokeStyle = cor; x.lineWidth = raio * 0.22; x.beginPath(); x.arc(m, m, raio, 0, 6.2832); x.stroke();
    x.fillStyle = '#F4F5FA'; x.beginPath(); x.arc(m, m, raio * (0.34 + e * 0.05), 0, 6.2832); x.fill();
    return f;
  }

  function quadrado(x, y, s, cor) {
    g.fillStyle = cor; g.beginPath();
    if (g.roundRect) g.roundRect(x - s / 2, y - s / 2, s, s, s * 0.22); else g.rect(x - s / 2, y - s / 2, s, s);
    g.fill();
  }

  function tom(c, a) {
    var k = Math.min(1, Math.abs(c - (cols - 1) / 2) / (cols / 2));
    return 'rgba(' + Math.round(139 - 105 * k) + ',' + Math.round(109 + 107 * k) + ',' + Math.round(255 - 23 * k) + ',' + a + ')';
  }

  function desenha() {
    var on = ligado;
    g.clearRect(0, 0, L, A);
    g.globalCompositeOperation = 'lighter';
    var forca = (0.85 + energia * 0.35) * (0.35 + 0.65 * on);

    g.globalAlpha = Math.min(1, forca / 1.2);
    cola(brilho || (brilho = halosDoNucleo()));
    g.globalAlpha = 1;
    var fl = g.createLinearGradient(0, 0, L, 0);
    fl.addColorStop(0, 'rgba(139,109,255,0)'); fl.addColorStop(0.5, 'rgba(185,168,255,' + 0.75 * forca + ')'); fl.addColorStop(1, 'rgba(34,216,232,0)');
    g.fillStyle = fl; g.fillRect(0, hy - 0.75, L, 1.5);

    pontos.forEach(function (p) {
      var a = lugar(p, p.t), b = lugar(p, Math.max(0, p.t - 0.055));
      var alfa = Math.min(1, p.t * 5) * (0.28 + p.t * 0.62);
      /* atrás do título e do texto, os pontos quase somem */
      if (a[0] > texto.x && a[0] < texto.x + texto.l && a[1] > texto.y && a[1] < texto.y + texto.a) alfa *= 0.22;
      g.strokeStyle = 'rgba(139,109,255,' + alfa * 0.55 + ')'; g.lineWidth = p.r * 0.9; g.lineCap = 'round';
      rastro(b[0] + p.ex, b[1] + p.ey, a[0] + p.ex, a[1] + p.ey);
      g.fillStyle = 'rgba(185,168,255,' + alfa * livre(a[0] + p.ex, a[1] + p.ey) + ')';
      g.beginPath(); g.arc(a[0] + p.ex, a[1] + p.ey, p.r, 0, 6.2832); g.fill();
    });

    /* três saídas retas, como no símbolo */
    var topo = gy - passo * 0.9;
    [-1, 0, 1].forEach(function (i) {
      g.strokeStyle = 'rgba(139,109,255,' + 0.55 * forca + ')'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(hx + i * raio * 0.45, hy + raio * 0.8); g.lineTo(hx + i * passo, topo); g.stroke();
    });

    celulas.forEach(function (c) {
      var x = gx + c.cel.c * passo, y = gy + c.cel.l * passo;
      if (c.luz > 0.02) halo(x, y, passo, 'rgba(34,216,232,' + c.luz * 0.6 + ')');
      quadrado(x, y, passo * 0.42 + c.luz * 3, tom(c.cel.c, 0.55 + c.luz * 0.45));
    });
    viagens.forEach(function (v) {
      var x = gx + v.cel.c * passo, y = gy + v.cel.l * passo;
      var px, py, k = v.t;
      if (k < 0.45) { var q = k / 0.45; px = hx; py = hy + raio + (y - hy - raio) * q; }
      else { var w = (k - 0.45) / 0.55; w = 1 - Math.pow(1 - w, 3); px = hx + (x - hx) * w; py = y; }
      halo(px, py, 14, 'rgba(185,168,255,.55)');
      quadrado(px, py, passo * 0.4, '#D9D0FF');
    });

    g.globalCompositeOperation = 'source-over';
    var nivel = Math.round(energia * 4);
    cola(aneis[nivel] || (aneis[nivel] = anelNoNivel(nivel)));
    g.strokeStyle = 'rgba(139,109,255,.4)'; g.lineWidth = 1.4; g.beginPath(); g.arc(hx, hy, raio * 1.82, 0, 6.2832); g.stroke();
    g.fillStyle = '#FF4FB8'; g.beginPath(); g.arc(hx, hy - raio, raio * 0.17, 0, 6.2832); g.fill();
  }

  function chega() {
    energia = Math.min(1, energia + 0.16);
    if (vaga >= ordem.length) return;
    viagens.push({ cel: ordem[vaga++], t: 0 });
  }

  var intervalo = 0;
  function avanca(dt) {
    ligado = Math.min(1, ligado + dt / 600);
    energia *= Math.pow(0.996, dt);
    pontos.forEach(function (p, i) {
      p.t += dt / p.dur;
      if (p.t >= 1) { pontos[i] = novoPonto(0); return; }
      var a = lugar(p, p.t), dx = a[0] - mouse.x, dy = a[1] - mouse.y, d = Math.hypot(dx, dy);
      var ax = 0, ay = 0;
      if (d < 130 && d > 0.1) { var f = (1 - d / 130) * 70; ax = dx / d * f; ay = dy / d * f; }
      var m = Math.min(1, dt / 160);
      p.ex += (ax - p.ex) * m; p.ey += (ay - p.ey) * m;
    });
    intervalo += dt;
    if (intervalo > 170) { intervalo = 0; chega(); }
    viagens = viagens.filter(function (v) {
      v.t += dt / 1100;
      if (v.t < 1) return true;
      celulas.push({ cel: v.cel, luz: 1 });
      return false;
    });
    celulas.forEach(function (c) { c.luz *= Math.pow(0.996, dt); });
    if (vaga >= ordem.length && !viagens.length) { celulas = []; vaga = 0; }
  }

  function laco(agora) {
    var dt = antes ? Math.min(50, agora - antes) : 16;
    antes = agora;
    avanca(dt); desenha();
    quadro = requestAnimationFrame(laco);
  }
  function atualiza() {
    var roda = !pausado && visivel && !Nx.reduz.matches && !document.hidden;
    if (roda && quadro === null) { antes = 0; quadro = requestAnimationFrame(laco); }
    if (!roda && quadro !== null) { cancelAnimationFrame(quadro); quadro = null; }
  }

  function inicia() {
    medir();
    if (Nx.reduz.matches) ligado = 1;
    desenha(); atualiza();
  }

  document.addEventListener('nx:pausa', function (e) { pausado = e.detail; atualiza(); });
  hero.addEventListener('pointermove', function (e) { var r = tela.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
  hero.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') mouse.x = mouse.y = -999; });
  document.addEventListener('visibilitychange', atualiza);
  document.addEventListener('nx:topo', medirZonas);
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; atualiza(); }).observe(hero);
  var largura = 0, espera;
  window.addEventListener('resize', function () {
    clearTimeout(espera);
    espera = setTimeout(function () { if (hero.clientWidth !== largura) { largura = hero.clientWidth; medir(); ligado = 1; desenha(); } }, 120);
  });
  Nx.reduz.addEventListener('change', inicia);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { largura = hero.clientWidth; inicia(); });
})();
