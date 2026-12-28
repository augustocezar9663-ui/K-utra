/* letreiro.js: desenha as palavras gigantes em duas texturas: o recorte nítido e o
   campo de distância, de onde saem o baixo-relevo da parede e as linhas em volta das letras. */
window.CEINY = window.CEINY || {};
// medidas em "caixas" (1 = altura da letra maiúscula), com a palavra centrada em 0,0
CEINY.raster = function (lista, larg) {
  const LW = larg, RH = larg / 4, S = 72, CW = 640, CH = 256, n = lista.length, ret = new Float32Array(4 * n), medida = [];
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  const pinta = (p, sx, sy) => { // desenha a palavra p centrada na origem
    g.fillStyle = '#fff';
    if (p.partes) for (const q of p.partes) { g.save(); g.scale(sx / p.caixa, sy / p.caixa); g.translate(q.x, -p.meio); g.fill(q.d, 'evenodd'); g.restore(); }
    else { g.save(); g.scale(sx / p.caixa, sy / p.caixa); g.font = `${p.corpo}px ${p.fonte}`; g.textBaseline = 'alphabetic'; let x = -p.larg / 2; for (const [ch, w] of p.letras) { g.fillText(ch, x, p.caixa / 2); x += w; } g.restore(); }
  };
  for (const p of lista) {
    if (p.partes) { p.meia = p.larg / p.caixa / 2; continue; }
    p.corpo = 400; g.font = `${p.corpo}px ${p.fonte}`; p.caixa = g.measureText('H').actualBoundingBoxAscent; p.letras = []; p.larg = 0;
    const t = [...p.txt]; t.forEach((ch, i) => { const par = i < t.length - 1 ? g.measureText(ch + t[i + 1]).width - g.measureText(t[i + 1]).width : g.measureText(ch).width; const w = par + (i < t.length - 1 ? (p.espaco || 0) * p.caixa : 0); p.letras.push([ch, w]); p.larg += w; });
    p.meia = p.larg / p.caixa / 2;
  }
  const letra = new Uint8Array(LW * RH * n), alfa = new Uint8Array(CW * CH * n);
  lista.forEach((p, k) => {
    const hx = p.meia + .08, hy = .62; ret.set([hx, hy, CW / S / 2, CH / S / 2], 4 * k); medida.push(p.meia);
    c.width = LW; c.height = RH; g.translate(LW / 2, RH / 2); pinta(p, LW / 2 / hx, RH / 2 / hy);
    let d = g.getImageData(0, 0, LW, RH).data; for (let i = 0; i < LW * RH; i++) letra[LW * RH * k + i] = d[4 * i + 3];
    c.width = CW; c.height = CH; g.translate(CW / 2, CH / 2); pinta(p, S, S);
    d = g.getImageData(0, 0, CW, CH).data; for (let i = 0; i < CW * CH; i++) alfa[CW * CH * k + i] = d[4 * i + 3];
  });
  return { ret, medida, letra, lw: LW, lh: RH * n, alfa, cw: CW, ch: CH * n, linha: CH, S };
};
// distância até a borda da letra (Felzenszwalb), no worker
CEINY.distancia = function distancia(alfa, W, H, S) {
  const INF = 1e12, n = alfa.length / (W * H), out = new Float32Array(alfa.length), L = Math.max(W, H), f = new Float64Array(L), z = new Float64Array(L + 1), v = new Uint16Array(L);
  const um = (a, o, passo, m) => {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 0; q < m; q++) f[q] = a[o + q * passo];
    for (let q = 1; q < m; q++) { let s; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    for (let q = 0, j = 0; q < m; q++) { while (z[j + 1] < q) j++; const r = v[j]; a[o + q * passo] = f[r] + (q - r) * (q - r); }
  };
  const edt = a => { for (let x = 0; x < W; x++) um(a, x, W, H); for (let y = 0; y < H; y++) um(a, y * W, 1, W); };
  for (let k = 0; k < n; k++) {
    const o = k * W * H, fora = new Float64Array(W * H), dentro = new Float64Array(W * H);
    for (let i = 0; i < W * H; i++) { const a = alfa[o + i] / 255; fora[i] = a === 1 ? 0 : a === 0 ? INF : Math.max(0, .5 - a) ** 2; dentro[i] = a === 1 ? INF : a === 0 ? 0 : Math.max(0, a - .5) ** 2; }
    edt(fora); edt(dentro); for (let i = 0; i < W * H; i++) dentro[i] = (Math.sqrt(dentro[i]) - Math.sqrt(fora[i])) / S;
    // alisa de leve: tira o serrilhado das linhas de contorno sem mexer na borda
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let t = 0, c = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = x + i, b = y + j; if (a >= 0 && b >= 0 && a < W && b < H) { t += dentro[b * W + a]; c++; } }
      out[o + y * W + x] = t / c;
    }
  }
  return out;
};
