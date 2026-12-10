// DESMONTAGEM DO PC GAMER — a ordem e os gestos de um técnico de verdade.
// u = 0 é o PC montado; u = 1 é cada peça deitada na bancada, à frente do gabinete.
// Cada passo tem uma janela de u; dentro dela: soltar (parafusos, travas, conectores),
// tirar a peça no eixo certo (reta para fora do encaixe) e levar até o lugar dela na bancada.
// Coordenadas: as do gabinete (frente em +x, vidro lateral em +z, chão da bancada em FLOOR).
import * as THREE from 'three';
import { Teardown, unscrew } from '../teardown.js';
import { anchor } from '../assembly.js';

export const FLOOR = -1.196;

export const STEPS = [
  { id: 'glass', title: 'Vidro lateral', desc: 'Solte o vidro temperado pela base e retire com as duas mãos.', u: [0.0, 0.08] },
  { id: 'cables', title: 'Cabos', desc: 'Desconecte o 24 pinos, o EPS do processador e o 16 pinos da placa de vídeo.', u: [0.08, 0.19] },
  { id: 'gpu', title: 'Placa de vídeo', desc: 'Solte os parafusos do suporte, desencaixe do slot e puxe a placa.', u: [0.19, 0.31] },
  { id: 'cooler', title: 'Cooler', desc: 'Tire a ventoinha, afrouxe os parafusos de mola em cruz e gire de leve para soltar a pasta térmica.', u: [0.31, 0.45] },
  { id: 'ram', title: 'Memórias', desc: 'Abra as travas: o pente sobe sozinho. Puxe reto, sem entortar.', u: [0.45, 0.54] },
  { id: 'cpu', title: 'Processador', desc: 'Solte a alavanca, abra a moldura e levante o processador sem arrastar.', u: [0.54, 0.64] },
  { id: 'fans', title: 'Ventoinhas', desc: 'Retire o vidro frontal e as quatro ventoinhas RGB.', u: [0.64, 0.76] },
  { id: 'board', title: 'Placa-mãe', desc: 'Tire os 9 parafusos e levante a placa, soltando o painel traseiro.', u: [0.76, 0.88] },
  { id: 'psu', title: 'Fonte', desc: 'Solte os 4 parafusos da traseira e deslize a fonte para fora.', u: [0.88, 1.0] },
];

const AX = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
// giro absoluto (no espaço do gabinete) a partir de giros em sequência: Q(['x', a], ['y', b])
const Q = (...ops) => ops.reduce((q, [ax, a]) => new THREE.Quaternion().setFromAxisAngle(AX[ax], a).multiply(q), new THREE.Quaternion());
// giro absoluto a partir de para onde vão os eixos locais x, y e z
const basis = (x, y, z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z)));
// deslocamento da pose montada até um ponto absoluto
const to = (obj, [x, y, z]) => [x - obj.position.x, y - obj.position.y, z - obj.position.z];
// giro relativo à pose montada que deixa a peça com a orientação absoluta q
const rel = (obj, q) => obj.quaternion.clone().invert().multiply(q);
const add = (a, b) => a.map((v, i) => v + b[i]);

// lugar de cada peça na bancada: [centro, orientação] (centro já com a altura em que ela pousa)
const FLAT = Q(['x', -Math.PI / 2]); // deitada com a face para cima
const BENCH = {
  board: [[0.0, FLOOR + 0.015, 1.85], FLAT],
  gpu: [[-1.0, FLOOR + 0.138, 1.85], Q(['x', -Math.PI / 2], ['y', Math.PI / 2])],
  cooler: [[1.05, FLOOR + 0.085, 1.5], basis([0, 1, 0], [0, 0, 1], [1, 0, 0])],
  coolerFan: [[1.0, FLOOR + 0.0505, 2.2], FLAT],
  ram0: [[-0.12, FLOOR + 0.012, 2.86], Q(['z', Math.PI / 2])],
  ram1: [[-0.12, FLOOR + 0.012, 3.08], Q(['z', Math.PI / 2])],
  cpu: [[0.45, FLOOR + 0.006, 2.98], FLAT],
  fans: [1.05, 1.65, 2.25, 2.85].map((z) => [[1.8, FLOOR + 0.0505, z], FLAT]),
  psu: [[-0.95, FLOOR + 0.19, 3.1], Q(['y', 0.18])],
};

export function buildTeardown(P) {
  const td = new Teardown();
  const W = Object.fromEntries(STEPS.map((s) => [s.id, (k) => s.u[0] + (s.u[1] - s.u[0]) * k]));
  const dish = P.dish.position;
  // bandeja: aparece na bancada antes do primeiro parafuso (a câmera está perto da placa)
  td.add(P.dish, [[0.165, { s: 0 }], [0.185, {}, 'out']]);
  let nScrew = 0;
  const dishSpot = () => {
    const i = nScrew++, a = i * 2.39996, r = 0.035 + ((i * 37) % 9) / 9 * 0.08;
    return [dish.x + Math.cos(a) * r, FLOOR + 0.02, dish.z + Math.sin(a) * r];
  };
  // leva a peça até a bancada: sai pelo caminho 'out' (lista de [k, p, q?]), sobe sobre o lugar
  // dela e pousa. w: janela do passo (k de 0 a 1)
  const bench = (obj, w, start, out, k1, k2, [spot, q], { lift = 0.3, extra = [] } = {}) => {
    const end = to(obj, spot), qr = rel(obj, q);
    const keys = [[w(start), {}], ...out.map(([k, p, r, e = 'inOut']) => [w(k), { p, ...(r ? { q: r } : {}) }, e]), ...extra];
    keys.push([w(k1), { p: add(end, [0, lift, 0]), q: qr }, 'inOut']);
    keys.push([w(k2), { p: end, q: qr }, 'land']);
    return td.add(obj, keys);
  };

  // 1. vidro lateral: inclina pela base, sai e é levado embora (some fora do quadro)
  {
    const w = W.glass;
    td.add(P.sideGlass, [
      [w(0), {}],
      [w(0.24), { r: [0.13, 0, 0] }],
      [w(0.48), { p: [0, 0.05, 0.42], r: [0.05, 0, 0] }],
      [w(0.94), { p: [-4.2, 0.4, 3.8], r: [0.05, 0.9, 0] }, 'in'],
      [w(1), { p: [-4.2, 0.4, 3.8], r: [0.05, 0.9, 0], s: 0 }, 'linear'],
    ], { pivot: [0, -1.1, 0] });
  }

  // 2. cabos: conector sai do encaixe (com um balanço) e o cabo recolhe pelo passa-cabo
  {
    const w = W.cables;
    const [c24, c16, ceps] = P.cables;
    const plan = [[c24, 0.0, 0.26, 0.4, 0.92], [ceps, 0.16, 0.4, 0.48, 0.9], [c16, 0.3, 0.56, 0.56, 1.0]];
    for (const [c, a, b, c0, c1] of plan) {
      td.value([[w(a), 0], [w(b), 1, 'snap']], (v) => c.set(v, c.slide));
      td.value([[w(c0), 0], [w(c1), 1, 'inOut']], (v) => c.set(c.pull, v));
    }
    td.after.push(() => { for (const c of P.cables) c.update(); });
  }

  // 3. placa de vídeo: 2 parafusos de dedo, desencaixa do slot (sobe), sai e deita na bancada
  {
    const w = W.gpu;
    P.gpuScrews.forEach((s, i) => unscrew(td, s, w(0.02 + i * 0.06), w(0.2 + i * 0.06), { turns: 4, travel: 0.012, to: dishSpot(), u2: w(0.5 + i * 0.05) }));
    bench(P.gpu, w, 0.26, [
      [0.34, [0, 0.03, 0], Q(['z', 0.015]), 'snap'],
      [0.42, [0, 0.035, 0.12], null],
      [0.6, [0.05, 0.08, 0.66], null],
    ], 0.84, 1, BENCH.gpu, { lift: 0.34 });
  }

  // 4. cooler: ventoinha sai das presilhas; parafusos de mola afrouxam em cruz (a mola estica);
  //    o cooler gira de leve para descolar da pasta térmica e sai reto
  {
    const w = W.cooler;
    bench(P.coolerFan, w, 0, [
      [0.1, [0.055, 0, 0], null, 'snap'],
      [0.22, [0.075, 0.02, 0.64], null],
    ], 0.3, 0.37, BENCH.coolerFan);
    const HS = P.cooler.userData.springScrews[0].length, D = 0.045;
    P.cooler.userData.springScrews.forEach(({ head, spring }, i) => {
      const a = 0.4 + i * D; // em cruz: um, o outro, o primeiro de novo, o outro
      td.add(head, [
        [w(a), {}],
        [w(a + D), { p: [0, 0, 0.005], r: [0, 0, Math.PI * 3] }, 'linear'],
        [w(a + 2 * D), { p: [0, 0, 0.005], r: [0, 0, Math.PI * 3] }],
        [w(a + 3 * D), { p: [0, 0, 0.01], r: [0, 0, Math.PI * 6] }, 'linear'],
      ], { euler: true });
      td.value([[w(a), 0], [w(a + D), 0.005, 'linear'], [w(a + 2 * D), 0.005], [w(a + 3 * D), 0.01, 'linear']], (v) => { spring.scale.z = (HS + v) / HS; });
    });
    bench(P.cooler, w, 0.68, [
      [0.7, [0, 0, 0.012], Q(['z', 0.06])],
      [0.74, [0, 0, 0.02], Q(['z', -0.045])],
      [0.78, [0, 0, 0.05], Q(['z', 0])],
      [0.87, [0.05, 0.06, 0.64], null],
    ], 0.95, 1, BENCH.cooler, { lift: 0.36 });
  }

  // 5. memórias: travas abrem, o pente é empurrado para cima e sai reto
  {
    const w = W.ram;
    const L = P.board.userData.latches;
    [0.2, 0.28].forEach((x, i) => {
      for (const l of L[x]) td.add(l, [[w(0.02 + i * 0.05), {}], [w(0.16 + i * 0.05), { r: [-l.userData.side * 0.62, 0, 0] }, 'snap']]);
    });
    P.rams.forEach((ram, i) => {
      const d = i * 0.12;
      bench(ram, w, 0.1 + d, [
        [0.17 + d, [0, 0, 0.008], null, 'out'],
        [0.36 + d, [0, 0, 0.26], null],
        [0.5 + d, [0.02, 0.05, 0.64], null],
      ], 0.7 + d * 0.8, 0.8 + d * 0.8, BENCH[`ram${i}`]);
    });
  }

  // 6. processador: alavanca destrava e sobe, a moldura abre, o processador sobe reto
  {
    const w = W.cpu;
    td.add(P.board.userData.lever, [
      [w(0), {}],
      [w(0.1), { p: [-0.009, 0, 0.002] }, 'snap'],
      [w(0.35), { p: [-0.009, 0, 0.002], r: [-1.95, 0, 0] }],
    ], { pivot: [0, 0.452, 0] });
    td.add(P.board.userData.ilm, [[w(0.3), {}], [w(0.55), { r: [-1.9, 0, 0] }]]);
    bench(P.cpu, w, 0.55, [
      [0.7, [0, 0, 0.11], null],
      [0.8, [0.04, 0.03, 0.6], null],
    ], 0.9, 1, BENCH.cpu, { lift: 0.25 });
  }

  // 7. ventoinhas: vidro frontal sai pela frente; as três da frente saem pela frente e a traseira
  //    sai para dentro e pelo lado
  {
    const w = W.fans;
    td.add(P.frontGlass, [
      [w(0), {}],
      [w(0.14), { r: [0.13, 0, 0] }],
      [w(0.28), { p: [0.42, 0.05, 0], r: [0.05, 0, 0] }],
      [w(0.56), { p: [3.8, 0.4, 2.6], r: [0.05, -0.8, 0] }, 'in'],
      [w(0.6), { p: [3.8, 0.4, 2.6], r: [0.05, -0.8, 0], s: 0 }, 'linear'],
    ], { pivot: [0, -1.1, 0] });
    P.frontFans.forEach((f, i) => {
      const a = 0.26 + i * 0.1;
      bench(f, w, a, [[a + 0.08, [0.26, 0, 0], null]], a + 0.2, a + 0.27, BENCH.fans[i], { lift: 0.3 });
    });
    bench(P.rearFan, w, 0.52, [
      [0.62, [0.13, 0, 0], null],
      [0.76, [0.15, 0.03, 0.64], null],
    ], 0.92, 1, BENCH.fans[3]);
  }

  // 8. placa-mãe: 9 parafusos, levanta dos espaçadores, solta o painel traseiro e sai
  {
    const w = W.board;
    P.boardScrews.forEach((s, i) => {
      const a = 0.02 + i * 0.035;
      unscrew(td, s, w(a), w(a + 0.12), { turns: 4, to: dishSpot(), u2: w(a + 0.2) });
    });
    bench(P.board, w, 0.52, [
      [0.58, [0, 0, 0.018], null],
      [0.64, [0.035, 0, 0.02], null],
      [0.74, [0.06, 0.02, 0.66], null],
      [0.82, [0.12, -0.15, 1.45], Q(['x', -0.7])],
    ], 0.92, 1, BENCH.board, { lift: 0.26 });
  }

  // 9. fonte: 4 parafusos da traseira; desliza para trás pela abertura e vai para a bancada
  {
    const w = W.psu;
    P.psuScrews.forEach((s, i) => {
      const a = 0.02 + i * 0.07;
      unscrew(td, s, w(a), w(a + 0.14), { turns: 4, to: dishSpot(), u2: w(a + 0.26) });
    });
    bench(P.psu, w, 0.4, [
      [0.62, [-0.95, 0, 0], null],
      [0.8, [-1.05, 0.25, 1.7], null],
    ], 0.92, 1, BENCH.psu, { lift: 0.3 });
  }

  td.set(0);

  // âncoras dos rótulos (presas às peças, acompanham cada uma até a bancada)
  const labels = [
    { id: 'gpu', title: 'Placa de vídeo', sub: '3 ventoinhas · RGB', obj: anchor(P.gpu, 0.2, 0.3, 0.1) },
    { id: 'board', title: 'Placa-mãe', sub: 'DDR5 · PCIe', obj: anchor(P.board, -0.1, 0.55, 0.12) },
    { id: 'cooler', title: 'Cooler torre', sub: '4 heat pipes', obj: anchor(P.cooler, 0, 0.3, 0.28) },
    { id: 'coolerFan', title: 'Ventoinha 140 mm', sub: 'do cooler', obj: anchor(P.coolerFan, 0, 0, 0.06) },
    { id: 'ram', title: 'Memórias', sub: '2 × DDR5 RGB', obj: anchor(P.rams[1], 0, 0.3, 0.17) },
    { id: 'cpu', title: 'Processador', sub: 'com pasta térmica', obj: anchor(P.cpu, 0, 0.1, 0.02) },
    { id: 'fans', title: 'Ventoinhas RGB', sub: '4 × 140 mm', obj: anchor(P.frontFans[0], 0, 0.28, 0.06) },
    { id: 'psu', title: 'Fonte 850W', sub: '80 Plus Gold', obj: anchor(P.psu, 0, 0.19, 0.2) },
    { id: 'dish', title: 'Parafusos', sub: '15 peças', obj: anchor(P.dish, 0, 0.03, 0) },
  ];
  return { td, steps: STEPS, labels, set: (u) => td.set(u) };
}
