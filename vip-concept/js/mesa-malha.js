/* Peças da mesa: malha do feltro, das tabelas, da moldura e do taco, mais as texturas do pano e dos números.
   As medidas vêm da física, então o que se vê é onde a bola bate. */
import { L, W } from './mesa-fisica.js';

export const MU = L / 2;
export const MV = W / 2;
export const FORA = 0.215; // largura da borda de madeira, contada da linha de jogo

/* Bola de cada categoria, na ordem de produtos.js: número, cor (0 a 1, linear) e se é listrada */
export const BOLAS = [
  { n: 8, cor: [0.012, 0.011, 0.01], css: '#1b1814' },
  { n: 13, cor: [0.72, 0.13, 0.012], css: '#dd6a1c', listra: true },
  { n: 2, cor: [0.018, 0.07, 0.34], css: '#24509f' },
  { n: 6, cor: [0.008, 0.13, 0.05], css: '#1a6b43' },
  { n: 12, cor: [0.13, 0.02, 0.24], css: '#6a2c8c', listra: true },
  { n: 1, cor: [0.8, 0.42, 0.035], css: '#e6ae32' },
];

/* ---------- malha ---------- */
export function malha() {
  const v = [];
  const quad = (a, b, c, d) => { v.push(...a, ...b, ...c, ...a, ...c, ...d); };
  const f = 0.056;
  // feltro
  const p = (x, y) => [x, y, 0, 0, 0, 1, 0, 0, 0];
  quad(p(-MU - f, -MV - f), p(MU + f, -MV - f), p(MU + f, MV + f), p(-MU - f, MV + f));

  // tabelas de borracha: seis pedaços, com a boca das caçapas aberta em ângulo
  const perfil = [[0.014, 0], [0, 0.062], [0.007, 0.076], [f, 0.086]];
  const pedaco = (o, t, n, a, b, folgaA, folgaB) => {
    const pt = (i, fim) => {
      const [d, z] = perfil[i];
      const s = fim ? b - (folgaB[0] + (folgaB[1] - folgaB[0]) * (d / f)) : a + (folgaA[0] + (folgaA[1] - folgaA[0]) * (d / f));
      return [o[0] + t[0] * s + n[0] * d, o[1] + t[1] * s + n[1] * d, z];
    };
    for (let i = 0; i < 3; i++) {
      const [d0, z0] = perfil[i];
      const [d1, z1] = perfil[i + 1];
      const len = Math.hypot(d1 - d0, z1 - z0);
      const nd = -(z1 - z0) / len;
      const nz = (d1 - d0) / len;
      const no = nz < 0 ? [n[0] * nd * -1, n[1] * nd * -1, -nz] : [n[0] * nd, n[1] * nd, nz];
      const m = (q, dd) => [...q, ...no, dd, 0, 1];
      quad(m(pt(i, 0), d0), m(pt(i, 1), d0), m(pt(i + 1, 1), d1), m(pt(i + 1, 0), d1));
    }
    [0, 1].forEach((fim) => { // topo do pedaço, virado para a caçapa
      const s = fim ? 1 : -1;
      const no = [t[0] * s * 0.8 - n[0] * 0.5, t[1] * s * 0.8 - n[1] * 0.5, 0.3];
      const q = [0, 1, 2, 3].map((i) => [...pt(i, fim), ...no, 0.03, 0, 1]);
      const base = [q[3][0], q[3][1], 0, ...no, 0.03, 0, 1];
      quad(q[0], q[1], q[2], q[3]);
      v.push(...q[0], ...q[3], ...base);
    });
  };
  const canto = [0.118, 0.066];
  const meio = [0.112, 0.08];
  [[MV, 1], [-MV, -1]].forEach(([y, s]) => {
    pedaco([0, y], [1, 0], [0, s], -MU, 0, canto, meio);
    pedaco([0, y], [1, 0], [0, s], 0, MU, meio, canto);
  });
  [[MU, 1], [-MU, -1]].forEach(([x, s]) => pedaco([x, 0], [0, 1], [s, 0], -MV, MV, canto, canto));

  // moldura de laca preta: perfil varrido em volta da mesa, com os cantos arredondados
  const caminho = [];
  [[MU, MV, 0], [-MU, MV, 1], [-MU, -MV, 2], [MU, -MV, 3]].forEach(([x, y, q]) => {
    for (let i = 0; i <= 10; i++) {
      const a = (q + i / 10) * Math.PI / 2;
      caminho.push([x, y, Math.cos(a), Math.sin(a)]);
    }
  });
  caminho.push(caminho[0]);
  // [d, z, normal d, normal z]
  const moldura = [
    [[f, 0, -1, 0], [f, 0.094, -1, 0]],
    [[f, 0.094, 0, 1], [0.196, 0.094, 0, 1]],
    [[0.196, 0.094, 0, 1], [0.21, 0.087, 0.7, 0.7]],
    [[0.21, 0.087, 0.7, 0.7], [FORA, 0.07, 1, 0]],
    [[FORA, 0.07, 1, 0], [FORA, 0.02, 1, 0]],
    [[FORA, 0.02, 1, -0.2], [0.2, -0.02, 1, -0.4]],
    [[0.2, -0.02, 1, 0], [0.19, -0.42, 1, 0]],
  ];
  for (let i = 0; i < caminho.length - 1; i++) {
    const [ax, ay, anx, any] = caminho[i];
    const [bx, by, bnx, bny] = caminho[i + 1];
    moldura.forEach(([q0, q1]) => {
      const m = (x, y, nx, ny, q) => [x + nx * q[0], y + ny * q[0], q[1], nx * q[2], ny * q[2], q[3], q[0], 0, 2];
      quad(m(ax, ay, anx, any, q0), m(bx, by, bnx, bny, q0), m(bx, by, bnx, bny, q1), m(ax, ay, anx, any, q1));
    });
  }
  return new Float32Array(v);
}

/* taco: torneado no eixo x, da ponta (0) até a base (1,4) */
export function taco() {
  const perfil = [[0, 0.0085], [0.012, 0.0105], [0.012, 0.0112], [0.04, 0.0115], [0.04, 0.0112], [0.8, 0.0165], [0.8, 0.0172], [1.34, 0.0225], [1.4, 0.021], [1.4, 0]];
  const v = [];
  const N = 14;
  const p = (i, k) => {
    const a = (k / N) * Math.PI * 2;
    const [x, r] = perfil[i];
    return [x, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a), Math.sin(a)];
  };
  for (let i = 0; i < perfil.length - 1; i++) for (let k = 0; k < N; k++) v.push(...p(i, k), ...p(i + 1, k), ...p(i + 1, k + 1), ...p(i, k), ...p(i + 1, k + 1), ...p(i, k + 1));
  return new Float32Array(v);
}

/* ---------- texturas ---------- */
/* fibras do pano: riscos curtos ao acaso, emendando nas bordas */
export function fibras(n = 256) {
  const a = new Float32Array(n * n);
  for (let i = 0; i < 15000; i++) {
    let x = Math.random() * n;
    let y = Math.random() * n;
    const ang = Math.random() * 6.283;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const c = (Math.random() - 0.5) * 1.6;
    for (let k = 3 + Math.random() * 7; k > 0; k--) {
      a[((y | 0) & (n - 1)) * n + ((x | 0) & (n - 1))] += c;
      x += dx; y += dy;
    }
  }
  const d = new Uint8Array(n * n);
  for (let i = 0; i < d.length; i++) d[i] = Math.max(0, Math.min(255, 128 + a[i] * 34));
  return d;
}

/* números das bolas, um por célula de 128 px */
export function numeros() {
  const c = document.createElement('canvas');
  c.width = 128 * 8;
  c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, c.width, 128);
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  BOLAS.forEach((b, i) => {
    x.font = `800 ${b.n > 9 ? 74 : 88}px Archivo, Arial, sans-serif`;
    x.fillText(b.n, i * 128 + 64, 69);
  });
  return c;
}
