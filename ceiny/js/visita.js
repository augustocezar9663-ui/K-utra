/* visita.js: a coreografia. A rolagem diz em que parada estamos; daqui saem câmera, luz,
   cor da parede e a gota de sérum. A página só lê e escreve por aqui. */
window.CEINY = window.CEINY || {};
CEINY.Visita = (() => {
  const G = Math.PI / 180, cl = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mi = (a, b, t) => a + (b - a) * t;
  const dir = (a, el) => { const l = Math.hypot(1, el); return [Math.sin(a) / l, -Math.cos(a) / l, el / l]; };

  // pontos da pele (posição e normal) onde a gota pousa em cada procedimento
  const PELE = {
    'limpeza de pele': [[-.132, -1.352, -1.434], [-.55, -.83, 0]],
    'peeling': [[-.525, -.993, -1.644], [-.85, -.45, -.25]],
    'toxina botulínica': [[-.389, -1.241, -.802], [-.58, -.78, .24]],
    'massagem relaxante': [[-.994, .263, -2.867], [-.30, .55, .78]],
    'ventosaterapia': [[-.479, .565, -3.252], [.12, .94, .31]],
    'protocolo de estrias': [[1.537, .439, -3.564], [.35, .92, .10]]
  };
  const P = PELE, a = n => P[n][0];
  // ao lado do agendamento, para cada escolha: giro da câmera, giro da cabeça, luz principal, contraluz,
  // altura em que a base some e volta a aparecer, e recuo da câmera
  const MESA = {
    '': [-394, -8, 74, -126, -3.8, -2.95, 1], 'limpeza de pele': [-402, -10, 74, -126, -3.8, -2.95, 1], 'toxina botulínica': [-416, -14, 76, -125, -3.8, -2.95, 1], 'peeling': [-432, -18, 78, -122, -3.8, -2.95, 1],
    'massagem relaxante': [-508, -16, -66, 115, -4.2, -3.3, 1.09], 'ventosaterapia': [-532, 0, -70, 112, -4.3, -3.45, 1.12], 'protocolo de estrias': [-578, 20, -74, 108, -4.4, -3.75, 1.09]
  };

  // paradas: giro da câmera, altura visível, ponto que ela mira e onde ele cai na tela, giro da cabeça, luz
  const LADO = [ // texto ao lado da peça
    { giro: -30, esc: 3.95, alvo: [0, -.3, -1.70], tela: [0, 0], yaw: 0, key: 70, rim: -130, raio: .105, proj: 1, rota: [[-.608, -1.05, -1.321], [-.286, -1.296, -.782], [-.514, -.99, -1.676]] },
    { giro: -52, esc: 3.15, alvo: [0, -.35, .02], tela: [-.40, .76], yaw: -8, key: 74, rim: -125, raio: .12, rota: [[-.438, -1.198, -1.463], [-.30, -1.09, -2.0]] },
    { giro: -62, esc: 2.72, alvo: [0, -.35, .02], tela: [-.41, .76], yaw: -20, key: 76, rim: -125, raio: .125, rota: [a('limpeza de pele'), [-.018, -1.364, -.838], [-.282, -1.284, -1.599]] },
    { giro: -80, esc: 2.80, alvo: [0, -.35, .02], tela: [-.45, .76], yaw: -22, key: 78, rim: -120, raio: .15, rota: [a('peeling'), [-.299, -1.09, -2.004], [-.615, -.95, -1.482]] },
    { giro: -98, esc: 2.84, alvo: [0, -.35, .02], tela: [-.46, .76], yaw: -34, key: 80, rim: -115, raio: .115, rota: [a('toxina botulínica'), [-.426, -1.193, -1.106], [-.171, -1.353, -.86]] },
    { giro: -124, esc: 3.9, alvo: [0, -.1, -1.80], tela: [0, 0], yaw: 0, key: 96, rim: -110, raio: .10, rota: [[-.051, .111, -2.155], [.635, .433, -2.953]] },
    { giro: -157, esc: 3.6, alvo: [0, .2, -2.02], tela: [.42, 0], yaw: -16, key: -66, rim: 115, raio: .15, rota: [a('massagem relaxante'), [.326, .374, -2.879], [-.281, .178, -2.551]] },
    { giro: -172, esc: 3.75, alvo: [0, .2, -2.10], tela: [.42, 0], yaw: 0, key: -70, rim: 112, raio: .15, rota: [a('ventosaterapia'), [.505, .475, -3.034], [-.118, .263, -2.712]] },
    { giro: -196, esc: 3.8, alvo: [.25, .2, -2.09], tela: [.42, 0], yaw: 12, key: -72, rim: 110, raio: .125, rota: [a('protocolo de estrias'), [1.265, .47, -3.367]] },
    { giro: -345, esc: 3.95, alvo: [0, -.3, -1.70], tela: [0, 0], yaw: 0, key: 62, rim: -130, raio: .10, proj: 1, plano: 1, base: [-1, -.66], rota: [[.626, -1.021, -1.326], [.238, -1.326, -.90], [-.168, -1.308, -1.38]] }
  ];
  const TOPO = .871, lado = (w, h) => { // TOPO: altura do alto da cabeça na primeira e na última parada. CEINY.lado e CEINY.heroi vêm do começo da página
    const { k, dx } = CEINY.lado(w, h), c = Math.pow(k, .7);
    return LADO.map((o, i) => i % 9 ? { ...o, esc: o.esc * k, tela: i < 5 ? [o.tela[0] - .3 * (k - 1), o.tela[1]] : [o.tela[0], 1 / k - 1] } : { ...o, esc: o.esc * c, tela: [dx, TOPO - 3.44 / (o.esc * c)] });
  };
  // celular: o texto fica embaixo e a peça ocupa o que sobra entre o cabeçalho e ele.
  // tudo em pixels da tela visível: heroi e texto são as alturas em que os blocos começam
  const cabe = (U, max, y, alto) => { const u = Math.min(U, max); return [u, y + (U - u) * alto * .34]; }; // em tela alta a peça não passa da largura e desce um pouco
  const pilha = (w, h, heroi, texto, med) => {
    const ny = y => 1 - 2 * y / h, larg = .92 * w, h0 = larg / (2 * med[0]), h3 = larg / (2 * med[3]), claro = texto - 20, escuro = texto - 64;
    const l = (i, U, x, z, y, some) => ({ ...LADO[i], esc: h / U, alvo: [LADO[i].alvo[0], LADO[i].alvo[1], z], tela: [x, ny(y)], base: [ny(some + 52), ny(some - 52)] });
    const [rosto, yR] = cabe((texto - 98) / 2.02, w / 2.2, 72, 2.02), [ini, yI] = CEINY.heroi(w, heroi), [enc, yE] = cabe(((texto - 20 - h3) * .88 - 70) / 2.0, w / 2.1, 72, 2.0), corpo = (z0, zA) => cl((texto - 172) / (zA - z0), 100, w / 2.5);
    const T = [
      l(0, ini, 0, .02, yI, heroi - 6),
      l(1, rosto * .96, -.04, .02, yR, claro), l(2, rosto, -.08, .02, yR, claro), l(3, rosto, -.09, .02, yR, claro), l(4, rosto * .97, -.10, .02, yR, claro),
      l(5, Math.min((texto - 72) / 3.3, w / 2.3), 0, .02, 72, escuro),
      l(6, corpo(.45, 2.867), .05, -.45, 70, escuro), l(7, corpo(.75, 3.252), .04, -.75, 70, escuro), l(8, corpo(.7, 3.564), .22, -.7, 70, escuro),
      l(9, enc, 0, .02, yE, texto - 6)
    ];
    return { T, larg, y0: heroi - 18 - h0 / 2, y3: texto - 20 - h3 / 2 };
  };

  const BORDA = [-124 * G, -262 * G]; // onde a parede muda de tinta

  return class {
    constructor(cena, op) {
      this.cena = cena; this.op = op; this.p = 0; this.pa = 0; this.pilha = false; this.roda = 0; this.vr = 0; this.par = [0, 0]; this.pd = [0, 0];
      this.gota = { x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0 }; this.rabo = { x: 0, y: 0, vx: 0, vy: 0 }; this.i = 0; this.troca = 0; this.livre = 0; this.mira = null; this.parada = false;
      this.marcas = Object.entries(PELE).map(([nome, [p, n]]) => ({ nome, p, n, on: false, x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0 }));
      this.pesos = new Float32Array(8); this.pal = new Float32Array(16); this.faixa = new Float32Array([...BORDA, 0, 0]);
      this.e = { giro: 0, alt: 0, esc: 4, des: [0, 0], pose: [0, 0], faixa: this.faixa, luzTela: [0, 0, 0], pesos: this.pesos, corKey: [1, .95, .89], corCupula: [1, .86, .76], corReb: [1, .52, .30], dK: [], dF: [], dR: [], surge: 1, proj: 0, fim: .45, pal: this.pal, gotas: [...Array(8)].map(() => [0, 0, 0]), traz: 1, plano: 0, base: [-9, -8] };
      this.mostra = 1; this.vira = 0; this.cobre = 0; this.ordem = []; this.mg = [...MESA['']]; this.mv = this.mg.map(() => 0);
    }
    get foco() { return this.ordem[this.ordem.length - 1] || ''; } // a última escolha ainda marcada
    get alvoMesa() { return MESA[this.foco]; }
    // palavras da parede: tamanho calculado para caber entre as vizinhas e na tela
    monta(medida) { this.medida = medida; }
    layout(w, h, ehPilha, m = {}) {
      this.w = w; this.h = h; this.pilha = ehPilha; this.marg = m.margem ?? w * .044; const med = this.medida;
      const P = ehPilha ? pilha(w, h, m.heroi ?? h * .8, m.texto ?? h * .6, med) : null; this.T = P ? P.T : lado(w, h);
      const cap = ehPilha ? 1.7 : 2.35, z = ehPilha ? -1.6 : -2.2, larg = P ? P.larg : w - 2 * this.marg;
      this.palavras = [[-30, 0, 1], [-82, z, Math.min(6.15 / med[1], cap)], [-172, z, Math.min(8.2 / med[2], cap)], [-345, 0, 1]];
      // CEINY e ENCANTAR: largura entre as margens da página, centradas na tela; no celular, logo acima do texto
      const guarda = [this.roda, this.pd]; this.roda = 0; this.pd = [0, 0];
      for (const [k, i, y, max] of [[0, 0, P?.y0, 2.05], [3, 9, P?.y3, 1.6]]) {
        this.compoe(i); const o = this.palavras[k], ve = z => { const a = o[0] * G, q = this.cena.projeta([-Math.sin(a) * 14, Math.cos(a) * 14, z], this.e); return [q[0] * w / 2, (.5 - q[1] * .5) * h]; };
        for (let j = 0; j < 3; j++) o[0] += ve(0)[0] / (ve(0)[1] - ve(1)[1]) / 14 / G;
        const [, y0] = ve(0), u = y0 - ve(1)[1]; o[2] = Math.min(larg / u / (2 * med[k]), P ? 9 : max); o[1] = P ? (y0 - y) / u : -4.42 + o[2] * .5;
      }
      if (!P) for (let j = 0; j < 2; j++) { this.compoe(6); const sobra = this.cena.paredeEm(-1, 0, this.e)[0] - BORDA[0]; if (sobra > 0) this.T[6].giro -= sobra / G + 1.5; } // tela larga: a emenda fica fora do quadro
      if (!P) { // última parada: a peça inteira na coluna da esquerda, a frase ocupa a da direita
        const esc = 5.05 * CEINY.lado(w, h).k, x = this.marg + (w - 2 * this.marg) * .163;
        this.T.push({ giro: 0, esc, alvo: [0, -.1, -1.75], tela: [2 * x / w - 1, -.03], yaw: 0, key: 0, rim: 0, raio: .088, plano: 1, base: [0, 0], rota: [], perto: esc }); this.mesa(0);
      }
      [this.roda, this.pd] = guarda;
      this.palavras.forEach((q, i) => this.pal.set([q[0] * G, q[1], q[2], i === 1 ? .5 : 1], 4 * i));
      this.menor = ehPilha ? w : h / CEINY.lado(w, h).k;
    }
    // vira a peça para a última escolha: mola sem repique, ou direto quando s = 0
    mesa(s) {
      const T = this.T[10], A = this.alvoMesa; if (!T) return false; let r = 0;
      A.forEach((v, i) => { if (!s) { this.mg[i] = v; this.mv[i] = 0; } else { this.mv[i] += ((v - this.mg[i]) * 20 - this.mv[i] * 8.9) * s; this.mg[i] += this.mv[i] * s; r = Math.max(r, Math.abs(v - this.mg[i]) + Math.abs(this.mv[i]) * .1); } });
      const [g, yaw, key, rim, z0, z1, longe] = this.mg, esc = T.perto * longe, y = z => T.tela[1] + 2 * (z - T.alvo[2]) / esc;
      Object.assign(T, { giro: g, yaw, key, rim, esc, base: [y(z0), y(z1)] }); T.rota = [this.foco ? PELE[this.foco][0] : LADO[0].rota[0]]; return r > .05;
    }
    luz(o, giro) {
      const s = this.pesos; s.fill(0); const soma = (an, p) => { for (let i = 0; i < 6; i++) { const d = ((an / G - 60 * i) % 360 + 540) % 360 - 180; s[i] += p * Math.max(0, 1 - Math.abs(d) / 60); } };
      soma(giro + o.key * G, o.kk); soma(giro + o.rim * G, .8); s[6] = .13; s[7] = .40;
      const e = this.e, k = o.key * G; e.luzTela = [Math.sin(k), -Math.cos(k), .58]; e.dK = dir(giro + k, .58); e.dR = dir(giro + o.rim * G, .5); e.dF = dir(giro - k, .3);
    }
    // estado da cena numa posição p (0 = primeira parada, 1 = segunda...)
    compoe(p) {
      const T = this.T, i = cl(Math.floor(p), 0, T.length - 2), t0 = cl(p - i, 0, 1), t = ss(.06, .94, t0), A = T[i], B = T[i + 1], e = this.e, f = (k, d = 0) => mi(A[k] ?? d, B[k] ?? d, t), v = k => A[k].map((x, j) => mi(x, B[k][j], t));
      // a luz dá a volta pelo lado mais curto
      let dk = B.key - A.key, dr = B.rim - A.rim; if (dk > 180) dk -= 360; if (dk < -180) dk += 360; if (dr > 180) dr -= 360; if (dr < -180) dr += 360;
      e.giro = (f('giro') + this.roda + this.pd[0] * 1.6) * G; e.esc = f('esc') * (1 + .10 * Math.sin(Math.PI * t) * ss(20, 90, Math.abs(B.giro - A.giro))); const alvo = v('alvo'), tela = v('tela'); e.alt = alvo[2] + .12;
      e.pose = [(-10 + this.pd[1] * 2.2) * G, (f('yaw') + this.pd[0] * 5 + this.vira) * G]; e.proj = f('proj') * this.mostra; e.plano = f('plano'); this.pal[7] = .5 * ss(.02, .45, p); this.pal[15] = 1 - ss(9.08, 9.5, p); e.base = [0, 1].map(j => mi(A.base?.[j] ?? -1.9 + j * .3, B.base?.[j] ?? -1.9 + j * .3, t));
      this.luz({ key: A.key + dk * t, rim: A.rim + dr * t, kk: 1.75 }, e.giro);
      const q = this.cena.projeta(this.cena.posa(alvo, { pose: [-10 * G, f('yaw') * G] }), e, [0, 0]); e.des[0] = tela[0] - q[0]; e.des[1] = tela[1] - q[1]; this.raio = f('raio') * (this.pilha ? Math.max(3.3 * this.h / e.esc, 380) : this.menor); this.parada_ = t0 > .5 ? i + 1 : i; return e;
    }
    naTela(p) { const q = this.cena.projeta(this.cena.posa(p, this.e), this.e); return [(q[0] * .5 + .5) * this.w, (.5 - q[1] * .5) * this.h]; }
    // x na tela da emenda entre duas tintas; fora da tela devolve infinito
    emenda(i) {
      const g = BORDA[i], d = this.e.giro - g; if (Math.abs(d) > 1.2) return d > 0 ? Infinity : -Infinity;
      const q = this.cena.projeta([-Math.sin(g) * 14, Math.cos(g) * 14, 0]); return (q[0] * .5 + .5) * this.w;
    }
    tinta(x) { return x < this.emenda(0) ? 0 : x < this.emenda(1) ? 1 : 2; } // 0 barro, 1 cacau, 2 laranja
    aponta(x, y, dura = 2200) { this.mira = [x, y]; this.livre = this.t + dura; }
    escolhe(nome, on) { const m = this.marcas.find(m => m.nome === nome); if (!m || m.on === on) return; m.on = on; this.ordem = this.ordem.filter(n => n !== nome); if (on) { this.ordem.push(nome); m.x = this.gota.x; m.y = this.gota.y; m.vx = m.vy = 0; m.r = Math.max(m.r, this.gota.r * .25); this.gota.vr -= this.gota.r * 3; } }
    mola(o, x, y, k, c, dt) { o.vx += ((x - o.x) * k - o.vx * c) * dt; o.vy += ((y - o.y) * k - o.vy * c) * dt; o.x += o.vx * dt; o.y += o.vy * dt; }
    // um passo do relógio; devolve true enquanto algo se mexe
    passo(t, dt) {
      this.t = t; const calmo = this.op.calmo, s = Math.min(dt, 50) / 1000; const d = this.p - this.pa; this.pa += calmo ? d : d * (1 - Math.exp(-s * 1000 / 105)); if (Math.abs(this.p - this.pa) < 2e-4) this.pa = this.p;
      for (const j of [0, 1]) this.pd[j] += (this.par[j] - this.pd[j]) * (1 - Math.exp(-s / .22));
      if (!this.segura) { this.vr += (-this.roda * 22 - this.vr * 8) * s; this.roda += this.vr * s; if (Math.abs(this.roda) < .01 && Math.abs(this.vr) < .02) this.roda = this.vr = 0; }
      const vira = this.mesa(calmo || this.pa < 9.05 ? 0 : s); // longe do agendamento, já deixa a peça virada
      const e = this.compoe(this.pa), g = this.gota, R = this.T[this.parada_].rota; if (this.ult !== this.parada_) { this.ult = this.parada_; this.i = 0; this.troca = t + 3600; }
      if (!this.parada && !calmo && t > this.troca && t > this.livre) { this.i = (this.i + 1) % R.length; this.troca = t + 3400; }
      const segue = this.mira && t < this.livre, alvo = segue ? this.mira : this.naTela(R[this.i % R.length]); if (!segue) this.mira = null;
      const r0 = this.raio * (this.intro ?? 1);
      if (calmo || !g.r) { g.x = alvo[0]; g.y = alvo[1]; g.r = r0; Object.assign(this.rabo, { x: g.x, y: g.y }); }
      else for (let k = 0, n = Math.max(1, Math.ceil(s / .008)); k < n; k++) { const h = s / n; this.mola(g, alvo[0], alvo[1], segue ? 120 : 26, segue ? 17 : 8.4, h); this.mola(this.rabo, g.x, g.y, 46, 10.5, h); g.vr += ((r0 - g.r) * 150 - g.vr * 15) * h; g.r += g.vr * h; }
      const G0 = e.gotas, gor = this.cobre > 0 ? this.cobre : g.r, vel = Math.hypot(g.x - this.rabo.x, g.y - this.rabo.y);
      G0[0][0] = g.x; G0[0][1] = g.y; G0[0][2] = Math.max(gor, .01); G0[1][0] = this.rabo.x; G0[1][1] = this.rabo.y; G0[1][2] = Math.max(.01, Math.min(vel * .55, g.r * .52));
      let vivo = vira && this.pa > 9 || Math.hypot(g.vx, g.vy) > 1.5 || Math.abs(g.vr) > 1.5 || vel > .6 || this.pa !== this.p || this.roda !== 0 || Math.hypot(this.par[0] - this.pd[0], this.par[1] - this.pd[1]) > .004 || this.cobre > 0;
      const cy = Math.cos(e.pose[1]), sy = Math.sin(e.pose[1]), vx = Math.sin(e.giro), vy = -Math.cos(e.giro), mr = this.menor * (this.pilha ? .042 : .030);
      this.marcas.forEach((m, j) => {
        const [x, y] = this.naTela(m.p), cab = m.p[2] > -2.2, nx = cab ? m.n[0] * cy - m.n[1] * sy : m.n[0], ny = cab ? m.n[0] * sy + m.n[1] * cy : m.n[1], face = ss(.02, .30, nx * vx + ny * vy), alvoR = m.on ? mr * face * (this.intro ?? 1) : 0;
        if (calmo) { m.x = x; m.y = y; m.r = alvoR; } else { m.vr += ((alvoR - m.r) * 90 - m.vr * 13) * s; m.r = Math.max(0, m.r + m.vr * s); if (m.r < .5 && !m.on) { m.x = x; m.y = y; m.vx = m.vy = 0; } else for (let k = 0; k < 4; k++) this.mola(m, x, y, 210, 24, s / 4); }
        const o = G0[j + 2]; o[0] = m.x; o[1] = m.y; o[2] = Math.max(.01, m.r); if (Math.abs(m.vr) > 1 || (m.r > .5 && Math.hypot(m.x - x, m.y - y) > .4)) vivo = true;
      });
      return vivo;
    }
  };
})();
