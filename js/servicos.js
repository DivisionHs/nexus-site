/* Menu "Serviços": quatro cenas em 3D feitas à mão em canvas.
   Cada cena diz o que o serviço faz; repouso calmo só com o menu aberto; ação no mouse, foco ou toque. */
(function () {
  'use strict';
  var limita = Nx.limita, mistura = Nx.mistura;
  var V = [139, 109, 255], L = [185, 168, 255], A = [34, 216, 232], B = [244, 245, 250], AT = [242, 184, 75], OK = [46, 194, 126];
  var FUNDO = [17, 15, 46], LUZ = [-0.42, 0.74, -0.52], DIST = 30, DURA = 2000, PI = Math.PI;

  function suave(k) { k = limita(k); return k * k * (3 - 2 * k); }
  function pico(a, de, ate) { return a > de && a < ate ? Math.sin((a - de) / (ate - de) * PI) : 0; }
  function rgba(c, al) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + al + ')'; }

  /* Transformação local -> mundo: gira em z, x, y e translada; aceita escala e transformação-mãe. */
  function pose(x, y, z, rx, ry, rz, esc, mae) {
    var cx = Math.cos(rx || 0), sx = Math.sin(rx || 0), cy = Math.cos(ry || 0), sy = Math.sin(ry || 0), cz = Math.cos(rz || 0), sz = Math.sin(rz || 0), e = esc === undefined ? 1 : esc;
    return function (p) {
      var a = p[0] * e, b = p[1] * e, c = p[2] * e, t;
      t = a * cz - b * sz; b = a * sz + b * cz; a = t;
      t = b * cx - c * sx; c = b * sx + c * cx; b = t;
      t = a * cy - c * sy; c = a * sy + c * cy; a = t;
      var r = [a + x, b + y, c + z];
      return mae ? mae(r) : r;
    };
  }

  function Palco(g) { this.g = g; this.itens = []; }
  Palco.prototype.camera = function (w, h, yaw, pitch) {
    this.w = w; this.h = h; this.u = Math.min(w / 14.6, h / 9);
    this.cy = Math.cos(yaw); this.sy = Math.sin(yaw); this.cp = Math.cos(pitch); this.sp = Math.sin(pitch);
  };
  Palco.prototype.vista = function (p) {
    var x = p[0] * this.cy - p[2] * this.sy, z = p[0] * this.sy + p[2] * this.cy;
    return [x, p[1] * this.cp - z * this.sp, p[1] * this.sp + z * this.cp];
  };
  Palco.prototype.proj = function (p) {
    var v = this.vista(p), s = DIST / (DIST + v[2]);
    return { x: this.w / 2 + v[0] * s * this.u, y: this.h / 2 - v[1] * s * this.u, z: v[2], s: s };
  };
  Palco.prototype.pinta = function () {
    this.itens.sort(function (a, b) { return b.z - a.z; });
    for (var i = 0; i < this.itens.length; i++) this.itens[i].f();
    this.itens.length = 0;
  };

  /* Prisma: polígono (anti-horário) com espessura. o = {cor, liso, borda, luz, al, vies} */
  Palco.prototype.prisma = function (pts, prof, m, o) {
    var self = this, g = this.g, n = pts.length, d = prof / 2, i;
    var frente = pts.map(function (p) { return [p[0], p[1], -d]; });
    var fundo = pts.map(function (p) { return [p[0], p[1], d]; });
    var faces = [{ v: frente, n: [0, 0, -1] }, { v: fundo.slice().reverse(), n: [0, 0, 1] }];
    for (i = 0; i < n; i++) {
      var j = (i + 1) % n, ex = pts[j][0] - pts[i][0], ey = pts[j][1] - pts[i][1], c = Math.hypot(ex, ey) || 1;
      faces.push({ v: [frente[i], frente[j], fundo[j], fundo[i]], n: [ey / c, -ex / c, 0], lado: true });
    }
    faces.forEach(function (face) {
      var centro = [0, 0, 0];
      face.v.forEach(function (p) { centro[0] += p[0] / face.v.length; centro[1] += p[1] / face.v.length; centro[2] += p[2] / face.v.length; });
      var cm = m(centro), fora = m([centro[0] + face.n[0], centro[1] + face.n[1], centro[2] + face.n[2]]);
      var cv = self.vista(cm), fv = self.vista(fora);
      var nx = fv[0] - cv[0], ny = fv[1] - cv[1], nz = fv[2] - cv[2], k = Math.hypot(nx, ny, nz) || 1;
      nx /= k; ny /= k; nz /= k;
      if (nx * cv[0] + ny * cv[1] + nz * (cv[2] + DIST) >= 0) return;
      var luz = Math.max(0, nx * LUZ[0] + ny * LUZ[1] + nz * LUZ[2]);
      var q = face.v.map(function (p) { return self.proj(m(p)); });
      self.itens.push({ z: cv[2] - (o.vies || 0), f: function () {
        g.beginPath(); g.moveTo(q[0].x, q[0].y);
        for (var t = 1; t < q.length; t++) g.lineTo(q[t].x, q[t].y);
        g.closePath();
        g.fillStyle = rgba(mistura(FUNDO, o.cor, limita((o.luz === undefined ? 0.16 : o.luz) + luz * 0.5)), o.al === undefined ? 0.97 : o.al);
        g.fill();
        if (face.lado && o.liso) return;
        var borda = o.borda === undefined ? 0.95 : o.borda;
        g.lineJoin = 'round';
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = rgba(o.cor, 0.13 * borda); g.lineWidth = 4.5; g.stroke();
        g.globalCompositeOperation = 'source-over';
        g.strokeStyle = rgba(mistura(o.cor, B, 0.12), borda); g.lineWidth = 1; g.stroke();
      } });
    });
  };
  Palco.prototype.caixa = function (l, a, p, m, o) {
    this.prisma([[-l / 2, -a / 2], [l / 2, -a / 2], [l / 2, a / 2], [-l / 2, a / 2]], p, m, o);
  };
  Palco.prototype.disco = function (r, p, m, o, lados) {
    var pts = [], n = lados || 20;
    for (var i = 0; i < n; i++) pts.push([Math.cos(i / n * PI * 2) * r, Math.sin(i / n * PI * 2) * r]);
    this.prisma(pts, p, m, o);
  };
  /* Linha com brilho; larg em unidades da cena. */
  Palco.prototype.linha = function (pts, cor, larg, al, vies) {
    var self = this, g = this.g, q = pts.map(function (p) { return self.proj(p); });
    var z = q.reduce(function (s, p) { return s + p.z; }, 0) / q.length;
    this.itens.push({ z: z - (vies || 0), f: function () {
      var w = larg * self.u;
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(q[0].x, q[0].y);
      for (var i = 1; i < q.length; i++) g.lineTo(q[i].x, q[i].y);
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = rgba(cor, 0.16 * al); g.lineWidth = w * 3 + 2; g.stroke();
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = rgba(cor, al); g.lineWidth = w; g.stroke();
    } });
  };
  /* Duto: contorno claro, miolo escuro e um reflexo, para ler como tubo. */
  Palco.prototype.tubo = function (pts, larg, cor, vies) {
    var self = this, g = this.g, q = pts.map(function (p) { return self.proj(p); });
    var z = q.reduce(function (s, p) { return s + p.z; }, 0) / q.length;
    this.itens.push({ z: z - (vies || 0), f: function () {
      var w = larg * self.u;
      function traco(cor2, lw, dy) {
        g.beginPath(); g.moveTo(q[0].x, q[0].y + dy);
        for (var i = 1; i < q.length; i++) g.lineTo(q[i].x, q[i].y + dy);
        g.strokeStyle = cor2; g.lineWidth = lw; g.stroke();
      }
      g.lineCap = 'round'; g.lineJoin = 'round';
      traco(rgba(cor, 0.95), w + 1.8, 0); traco(rgba(mistura(FUNDO, cor, 0.3), 1), w, 0); traco(rgba(mistura(cor, B, 0.3), 0.55), Math.max(0.8, w * 0.18), -w * 0.22);
    } });
  };
  Palco.prototype.esfera = function (p, r, cor, vies) {
    var g = this.g, q = this.proj(p), R = r * q.s * this.u;
    this.itens.push({ z: q.z - (vies || 0), f: function () {
      g.globalCompositeOperation = 'lighter';
      var h = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, R * 2.6);
      h.addColorStop(0, rgba(cor, 0.45)); h.addColorStop(1, rgba(cor, 0));
      g.fillStyle = h; g.beginPath(); g.arc(q.x, q.y, R * 2.6, 0, PI * 2); g.fill();
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = rgba(mistura(cor, B, 0.45), 1); g.beginPath(); g.arc(q.x, q.y, R, 0, PI * 2); g.fill();
    } });
  };

  function curva(a, b, c, d, n) {
    var r = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t;
      r.push([0, 1, 2].map(function (k) { return u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]; }));
    }
    return r;
  }
  function noCaminho(pts, k) {
    var x = limita(k) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)), f = x - i;
    return [0, 1, 2].map(function (j) { return pts[i][j] + (pts[i + 1][j] - pts[i][j]) * f; });
  }

  /* ---------- as quatro cenas: s = segundos de repouso, a = avanço da ação (-1 parada) ---------- */
  var CENAS = {
    /* Governança: três origens ligadas a um registro com selo de conferido e cadeado. */
    gov: { yaw: -0.34, pitch: -0.22, desenha: function (p, s, a) {
      var ficha = pose(1.5, 0, 0, 0, -0.12, 0);
      var origens = [[-5.7, 2.7, 0.6], [-6.1, 0, -0.6], [-5.5, -2.7, 0.5]];
      origens.forEach(function (o, i) {
        p.disco(0.98, 0.52, pose(o[0], o[1] + 0.34, o[2], PI / 2, 0, 0), { cor: L, liso: true, luz: 0.2 }, 16);
        p.disco(0.98, 0.52, pose(o[0], o[1] - 0.34, o[2], PI / 2, 0, 0), { cor: V, liso: true, luz: 0.16 }, 16);
        var fim = ficha([-2.7, (1 - i) * 1.2, 0]);
        var fio = curva([o[0] + 1, o[1], o[2]], [o[0] + 3, o[1], o[2]], [fim[0] - 2.4, fim[1], fim[2]], fim, 18);
        p.linha(fio, V, 0.13, 0.85);
        var k = a >= 0 ? limita(a / 0.34 - i * 0.08) : (s * 0.26 + i * 0.33) % 1;
        if (k > 0 && k < 1) p.esfera(noCaminho(fio, k), 0.24, a >= 0 ? A : L, 0.3);
      });
      p.caixa(5.4, 6.6, 0.55, ficha, { cor: V, luz: 0.06 });
      p.esfera(ficha([-1.8, 2.35, -0.6]), 0.42, L, 0.4);
      p.caixa(2.6, 0.45, 0.18, pose(0.35, 2.35, -0.45, 0, 0, 0, 1, ficha), { cor: L, luz: 0.3, vies: 1 });
      [[0.75, 3], [-0.6, 2.4], [-1.95, 2.8]].forEach(function (linha, i) {
        var acesa = a >= 0 && a > 0.3 + i * 0.12;
        p.caixa(0.55, 0.55, 0.22, pose(-1.85, linha[0], -0.45, 0, 0, 0, 1, ficha), { cor: acesa ? A : V, luz: 0.35, vies: 1 });
        p.caixa(linha[1], 0.34, 0.14, pose(-1.1 + linha[1] / 2, linha[0], -0.42, 0, 0, 0, 1, ficha), { cor: acesa ? A : L, luz: acesa ? 0.4 : 0.12, vies: 1 });
      });
      /* selo de conferido */
      var giro = a >= 0 ? suave((a - 0.55) / 0.3) * PI * 2 : 0;
      var selo = pose(4.5, 2.55, -1.3, 0, giro, 0, 1 + 0.18 * pico(a, 0.55, 0.95));
      p.disco(1.55, 0.55, selo, { cor: A, liso: true, luz: 0.22, vies: 0.5 }, 18);
      if (Math.cos(giro) > 0.15) p.linha([selo([-0.75, 0.02, -0.34]), selo([-0.2, -0.55, -0.34]), selo([0.8, 0.55, -0.34])], B, 0.28, 1, 2);
      /* cadeado */
      var abre = a >= 0 ? suave(a / 0.18) - suave((a - 0.42) / 0.12) : 0;
      var trava = pose(4.6, -2.45, -1.3, 0, 0, 0);
      var alca = [];
      for (var i = 0; i <= 12; i++) alca.push(trava([-Math.cos(i / 12 * PI) * 0.72, 0.95 + Math.sin(i / 12 * PI) * 0.9 + abre * 0.6, 0]));
      p.linha([trava([-0.72, 0.6, 0]), alca[0]].concat(alca.slice(1), [trava([0.72, 0.6 + abre * 0.6, 0])]), L, 0.3, 1, 0.2);
      p.caixa(2.2, 1.75, 0.8, trava, { cor: a > 0.54 && a < 0.68 ? B : L, luz: 0.2, vies: 0.6 });
      p.disco(0.24, 0.12, pose(0, 0.05, -0.47, 0, 0, 0, 1, trava), { cor: A, luz: 0.5, vies: 2 }, 10);
    } },

    /* Automação: ciclo com engrenagem; um item acusa o alerta, é tratado e volta. */
    aut: { yaw: -0.2, pitch: -0.56, desenha: function (p, s, a) {
      var R = 5.6, alvo = -0.72; /* ângulo do ponto de alerta, na frente à direita */
      var anel = [];
      for (var i = 0; i <= 64; i++) { var t = i / 64 * PI * 2; anel.push([Math.cos(t) * R, -1.3, Math.sin(t) * R * 0.82]); }
      for (i = 0; i < 64; i += 4) p.linha(anel.slice(i, i + 5), V, 0.2, 0.9);
      [PI / 2 + 0.2, -PI / 2 - 0.55].forEach(function (t) {
        var x = Math.cos(t) * R, z = Math.sin(t) * R * 0.82;
        p.prisma([[-0.45, -0.6], [0.75, 0], [-0.45, 0.6]], 0.4, pose(x, -1.3, z, PI / 2, 0, 0, 1, null), { cor: L, luz: 0.4, vies: 0.4 });
      });
      var giro = s * 0.35 + (a >= 0 ? suave(a) * PI * 2 : 0);
      var dentes = [], n = 9;
      for (i = 0; i < n; i++) {
        [[0, 2.15], [0.18, 2.85], [0.5, 2.85], [0.68, 2.15]].forEach(function (d) {
          var t = (i + d[0]) / n * PI * 2;
          dentes.push([Math.cos(t) * d[1], Math.sin(t) * d[1]]);
        });
      }
      var roda = pose(-0.4, 0.7, 0, 0, -0.18, -giro);
      p.prisma(dentes, 1.1, roda, { cor: V, luz: 0.14 });
      p.disco(1.05, 0.2, pose(0, 0, -0.62, 0, 0, 0, 1, roda), { cor: A, luz: 0.25, vies: 1.4 }, 16);
      p.disco(0.45, 0.2, pose(0, 0, -0.74, 0, 0, 0, 1, roda), { cor: FUNDO, luz: 0, vies: 2 }, 12);
      /* itens da rotina */
      var passo = s * 0.42, quarto = PI / 2;
      var sobra = (((-passo) % quarto) + quarto) % quarto; /* quanto falta para um cubo chegar ao alerta */
      for (i = 0; i < 4; i++) {
        var parado = alvo - passo + i * quarto;
        var ang = a >= 0 ? parado - sobra * suave(a / 0.3) - (quarto - sobra) * suave((a - 0.72) / 0.28) : parado;
        var desvio = parado - sobra - alvo;
        var doAlerta = Math.abs(Math.atan2(Math.sin(desvio), Math.cos(desvio))) < 0.1;
        var falha = a >= 0 ? doAlerta && a > 0.3 && a < 0.68 : Math.abs(Math.atan2(Math.sin(ang - alvo), Math.cos(ang - alvo))) < 0.34;
        var tratado = a >= 0 && doAlerta && a >= 0.68 && a < 0.94;
        var pula = a >= 0 && doAlerta ? 0.6 * Math.abs(Math.sin(a * 26)) * pico(a, 0.3, 0.66) : 0;
        p.caixa(1.05, 1.05, 1.05, pose(Math.cos(ang) * R, -0.7 + pula, Math.sin(ang) * R * 0.82, 0, -ang, 0), { cor: falha ? AT : tratado ? OK : L, luz: falha || tratado ? 0.45 : 0.14, vies: 0.3 });
      }
      /* aviso: triângulo com exclamação (forma e cor) */
      var forte = a >= 0 ? pico(a, 0.28, 0.72) : 0;
      var aviso = pose(Math.cos(alvo) * R + 0.2, 1.9 + 0.12 * Math.sin(s * 2) * (a >= 0 ? 0 : 1), Math.sin(alvo) * R * 0.82, 0, -0.1, 0, 1 + 0.3 * forte);
      p.prisma([[-1.25, -0.95], [1.25, -0.95], [0, 1.25]], 0.4, aviso, { cor: AT, luz: 0.12 + forte * 0.5, vies: 0.6 });
      p.linha([aviso([0, 0.45, -0.25]), aviso([0, -0.18, -0.25])], B, 0.26, 1, 2.2);
      p.esfera(aviso([0, -0.6, -0.3]), 0.14, B, 2.4);
    } },

    /* Engenharia: arquivos brutos, dutos que se juntam e camadas confiáveis empilhadas. */
    eng: { yaw: -0.36, pitch: -0.34, desenha: function (p, s, a) {
      var brutos = [[-5.9, 2.75, 0.4, 0.22], [-6.5, 0.1, -0.7, -0.16], [-5.8, -2.6, 0.5, 0.1]];
      var junta = [-2.2, 0, 0], caminhos = [];
      brutos.forEach(function (b, i) {
        var f = pose(b[0], b[1], b[2], 0, 0.2, b[3]);
        p.prisma([[-0.85, -1.15], [0.85, -1.15], [0.85, 0.55], [0.3, 1.15], [-0.85, 1.15]], 0.3, f, { cor: i === 1 ? V : L, luz: 0.14, vies: 0.8 });
        [0.45, -0.05, -0.55].forEach(function (y, k) {
          p.linha([f([-0.5, y, -0.18]), f([k === i ? 0.1 : 0.5, y, -0.18])], B, 0.12, 0.8, 2);
        });
        var c = curva([b[0] + 0.9, b[1], b[2]], [b[0] + 2.6, b[1], b[2]], [junta[0] - 1.8, 0, 0], junta, 16);
        caminhos.push(c);
        p.tubo(c, 0.46, V, -0.2);
      });
      /* duto principal deitado, com flanges */
      var deitado = function (x) { return pose(x, 0, 0, 0, PI / 2, 0); };
      p.disco(0.78, 4.2, deitado(-0.1), { cor: V, liso: true, luz: 0.14, borda: 0.8 }, 14);
      [-1.95, 1.75].forEach(function (x) { p.disco(1.12, 0.45, deitado(x), { cor: L, liso: true, luz: 0.2, vies: 0.2 }, 16); });
      /* camadas */
      [[-2.15, V], [-0.25, L], [1.65, A]].forEach(function (c, i) {
        var sobe = a >= 0 ? pico(a, 0.42 + i * 0.13, 0.76 + i * 0.13) : 0;
        var acesa = a >= 0 && a > 0.48 + i * 0.13 && a < 0.96;
        p.caixa(3.9, 1.3, 3.4, pose(4.5, c[0] + sobe * 0.4, 0, 0, 0, 0), { cor: acesa ? mistura(c[1], B, 0.35) : c[1], luz: acesa ? 0.4 : 0.1 + i * 0.05 });
        p.linha([[3.1, c[0] + sobe * 0.4, -1.75], [4.3, c[0] + sobe * 0.4, -1.75]], B, 0.16, 0.85, 3);
      });
      var saida = curva([1.9, 0, 0], [2.6, 0, -1.9], [2.6, 1.65, -1.9], [3.3, 1.65, -1.8], 14);
      p.tubo(saida, 0.3, A, 1.6);
      /* pacotes de dado */
      var total = a >= 0 ? 6 : 3;
      for (var k = 0; k < total; k++) {
        var v = a >= 0 ? a * 2.6 - k * 0.2 : (s * 0.2 + k / total) % 1;
        if (v <= 0 || v >= 1) continue;
        var cam = caminhos[k % 3], ponto = v < 0.46 ? noCaminho(cam, v / 0.46) : v < 0.74 ? [junta[0] + (v - 0.46) / 0.28 * 4.1, 0.95, -0.55] : noCaminho(saida, (v - 0.74) / 0.26);
        p.caixa(0.52, 0.52, 0.52, pose(ponto[0], ponto[1], ponto[2], 0, v * 3, 0), { cor: v < 0.74 ? L : A, luz: 0.5, vies: 1.8 });
      }
    } },

    /* BI: painel inclinado com indicadores, barras em volume, linha, medidor e a lupa que confere. */
    bi: { yaw: -0.3, pitch: -0.2, desenha: function (p, s, a) {
      var painel = pose(0, 0, 0.2, 0.05, 0.1, 0);
      p.caixa(12.4, 7.9, 0.45, painel, { cor: V, luz: 0.03, vies: -2.5 });
      [-4, 0, 4].forEach(function (x, i) {
        var acesa = a >= 0 && a > 0.5 + i * 0.1 && a < 0.96;
        p.caixa(3.4, 1.35, 0.3, pose(x, 2.75, -0.45, 0, 0, 0, 1, painel), { cor: acesa ? A : L, luz: acesa ? 0.35 : 0.04, vies: 0.3 });
        p.linha([painel([x - 1.2, 2.95, -0.7]), painel([x - 0.1 + i * 0.3, 2.95, -0.7])], B, 0.2, 0.9, 2);
        p.linha([painel([x - 1.2, 2.45, -0.7]), painel([x + 1.1, 2.45, -0.7])], acesa ? B : L, 0.11, 0.55, 2);
      });
      var alturas = [1.7, 2.8, 2.2, 3.8, 3.1], topos = [];
      alturas.forEach(function (alt, i) {
        var h = a >= 0 ? alt * (0.35 + 0.65 * suave((a - i * 0.06) / 0.34)) : alt * (1 + 0.025 * Math.sin(s * 1.3 + i));
        var x = -4.9 + i * 1.45, base = -3.35;
        if (h > 0.05) p.caixa(0.95, h, 1, pose(x, base + h / 2, -0.75, 0, 0, 0, 1, painel), { cor: i === 3 ? A : V, luz: 0.22, vies: 0.8 });
        topos.push(painel([x, base + alt + 0.55, -1.35]));
      });
      p.linha([painel([-5.6, -3.42, -0.3]), painel([2, -3.42, -0.3])], L, 0.1, 0.8, 1);
      /* a linha fica no lugar; um ponto a percorre enquanto as barras sobem */
      p.linha(topos, B, 0.14, 0.95, 2.6);
      topos.forEach(function (t) { p.esfera(t, 0.17, B, 2.8); });
      if (a >= 0 && a > 0.25 && a < 0.65) p.esfera(noCaminho(topos, (a - 0.25) / 0.4), 0.34, A, 3);
      /* medidor */
      var parte = 0.72 * (a >= 0 ? 0.3 + 0.7 * suave((a - 0.25) / 0.45) : 1), fundo = [], cheio = [];
      var k;
      for (k = 0; k <= 36; k++) {
        var t = PI / 2 - k / 36 * PI * 2, q = painel([4 + Math.cos(t) * 1.65, -1.15 + Math.sin(t) * 1.65, -0.8]);
        fundo.push(q); if (k / 36 <= parte) cheio.push(q);
      }
      p.linha(fundo, V, 0.45, 0.45, 1);
      if (cheio.length > 1) p.linha(cheio, A, 0.55, 1, 1.4);
      p.linha([painel([3.35, -1.2, -0.9]), painel([3.8, -1.65, -0.9]), painel([4.7, -0.65, -0.9])], B, 0.22, 0.95, 2.4);
      /* lupa: a diretoria confere o número */
      var lx = a >= 0 ? -4.9 + 5.8 * suave((a - 0.62) / 0.3) - 1.4 * pico(a, 0.9, 1) : -0.55 + Math.sin(s * 0.5) * 0.35;
      if (a >= 0 && a < 0.62) lx = -0.55 - 4.35 * suave((a - 0.4) / 0.22);
      if (a >= 0.92) lx = 0.9 - 1.45 * suave((a - 0.92) / 0.08);
      var lente = [];
      for (k = 0; k <= 24; k++) lente.push(painel([lx + Math.cos(k / 24 * PI * 2) * 1.05, 0.3 + Math.sin(k / 24 * PI * 2) * 1.05, -2.3]));
      p.linha(lente, B, 0.24, 1, 4);
      p.linha([painel([lx + 0.75, -0.45, -2.3]), painel([lx + 1.7, -1.45, -2.3])], B, 0.4, 1, 4);
    } }
  };

  /* ---------- controle: só anima com o menu aberto ---------- */
  (function (lista) {
    var menu = lista.closest('[data-menu]');
    var aberto = false, parado = false, visivel = true, quadro = null, ultimo = 0;
    var cenas = Array.prototype.map.call(lista.querySelectorAll('[data-item]'), function (cartao) {
      var tela = cartao.querySelector('canvas');
      return { cartao: cartao, tela: tela, g: tela.getContext('2d'), def: CENAS[cartao.getAttribute('data-item')], inicio: 0, segura: false, espera: 0, s: 1.3 };
    });
    cenas.forEach(function (c) { c.palco = new Palco(c.g); });

    function medir(c) {
      var w = c.tela.clientWidth, h = c.tela.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!w || !h) return;
      c.w = w; c.h = h;
      c.tela.width = Math.round(w * dpr); c.tela.height = Math.round(h * dpr);
      c.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function desenha(c, agora) {
      if (!c.w) return;
      var a = c.inicio && !Nx.reduz.matches ? limita((agora - c.inicio) / DURA) : -1;
      c.g.clearRect(0, 0, c.w, c.h);
      c.palco.camera(c.w, c.h, c.def.yaw, c.def.pitch);
      c.def.desenha(c.palco, Nx.reduz.matches ? 1.3 : c.s, a);
      c.palco.pinta();
    }
    function passo() {
      var agora = performance.now(), dt = Math.min(100, agora - ultimo);
      var age = cenas.some(function (c) { return c.inicio; });
      if (age || dt >= 30) { /* repouso a 30 quadros por segundo */
        ultimo = agora;
        cenas.forEach(function (c) {
          if (c.inicio && agora - c.inicio >= DURA) {
            c.inicio = 0;
            if (c.segura && !parado) c.espera = setTimeout(function () { if (c.segura) toca(c); }, 800);
          }
          /* pausado, só o cartão em ação se redesenha; os outros ficam como estão */
          if (parado && !c.inicio && c.desenhado) return;
          if (!c.inicio && !parado) c.s += dt / 1000;
          desenha(c, agora);
          c.desenhado = !c.inicio;
        });
      }
      quadro = age || !parado ? requestAnimationFrame(passo) : null;
    }
    function roda() {
      var deve = aberto && visivel && !document.hidden && !Nx.reduz.matches && (!parado || cenas.some(function (c) { return c.inicio; }));
      if (deve && quadro === null) { ultimo = performance.now(); quadro = requestAnimationFrame(passo); }
      if (!deve && quadro !== null) { cancelAnimationFrame(quadro); quadro = null; }
    }
    function toca(c) {
      if (Nx.reduz.matches || !aberto) return;
      clearTimeout(c.espera);
      c.inicio = performance.now();
      c.desenhado = false;
      desenha(c, c.inicio);
      roda();
    }
    function tudo() { cenas.forEach(function (c) { medir(c); desenha(c, performance.now()); }); }

    cenas.forEach(function (c) { c.cartao.disabled = false; });
    Nx.escolha(lista);
    cenas.forEach(function (c) {
      c.cartao.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { c.segura = true; if (!c.inicio) toca(c); } });
      c.cartao.addEventListener('pointerleave', function () { c.segura = false; clearTimeout(c.espera); });
      c.cartao.addEventListener('focus', function () { if (!c.inicio) toca(c); });
      c.cartao.addEventListener('click', function () { if (!c.inicio) toca(c); });
    });
    menu.addEventListener('nx:menu', function (e) {
      aberto = e.detail;
      if (aberto) tudo();
      else cenas.forEach(function (c) { c.inicio = 0; c.segura = false; clearTimeout(c.espera); });
      roda();
    });
    document.addEventListener('visibilitychange', roda);
    document.addEventListener('nx:pausa', function (e) { parado = e.detail; roda(); });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; roda(); }).observe(lista);
    window.addEventListener('resize', function () { if (aberto) tudo(); });
    Nx.reduz.addEventListener('change', function () { if (aberto) tudo(); roda(); });
  })(document.querySelector('[data-escolha-menu]'));
})();
