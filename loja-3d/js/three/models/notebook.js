// NOTEBOOK — alumínio prata: carcaça inferior, bateria de três células, placa-mãe com
// processador, heat pipe de cobre e duas ventoinhas, teclado retroiluminado, touchpad,
// e a tampa com tela. A vista explodida separa tudo em camadas (base) e ao longo da tampa.
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, decal, screenMaterial, glow, ready } from '../materials.js';
import { laptopScreen, labelTexture } from '../textures.js';
import { Assembly, anchor } from '../assembly.js';

const W = 2.2, D = 1.5; // largura e profundidade
const OPEN = THREE.MathUtils.degToRad(108);
const U = 1.86 / 14.5; // passo de tecla
const ROWS = [
  { z: -0.43, d: 0.07, keys: [...Array(13).fill(1), 1.5], labels: 'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ⏻' },
  { z: -0.32, d: 0.106, keys: [...Array(13).fill(1), 1.5], labels: '\' 1 2 3 4 5 6 7 8 9 0 - = ⌫' },
  { z: -0.192, d: 0.106, keys: [1.5, ...Array(12).fill(1), 1], labels: '⇥ Q W E R T Y U I O P ´ [ ' },
  { z: -0.064, d: 0.106, keys: [1.75, ...Array(11).fill(1), 1.75], labels: '⇪ A S D F G H J K L Ç ~ ⏎' },
  { z: 0.064, d: 0.106, keys: [2.25, ...Array(10).fill(1), 2.25], labels: '⇧ Z X C V B N M , . ; ⇧' },
  { z: 0.192, d: 0.106, keys: [1, 1, 1, 1.25, 6, 1.25, 1, 1, 1], labels: 'ctrl fn ⊞ alt  alt ◀ ▼ ▶' },
];

// legendas retroiluminadas (um plano só sobre todas as teclas)
function legendCanvas() {
  const PX = 96, Wpx = Math.round(1.86 / U * PX), Hpx = Math.round(0.74 / U * PX);
  const c = document.createElement('canvas'); c.width = Wpx; c.height = Hpx;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const row of ROWS) {
    const labels = row.labels.split(' ');
    let x = 0;
    row.keys.forEach((w, i) => {
      const lab = labels[i] || '';
      g.font = `500 ${lab.length > 1 ? 22 : 34}px "Inter Tight",Arial,sans-serif`;
      g.fillText(lab, (x + w / 2) * PX, ((row.z + 0.49) / U) * PX);
      x += w;
    });
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function fan() {
  const M = materials();
  const g = new THREE.Group();
  g.add(mesh(cyl(0.2, 0.2, 0.028, 40, true), M.graphite));
  g.add(mesh(cyl(0.2, 0.2, 0.004, 40), M.blackMatte, 0, -0.013, 0));
  const blades = new THREE.Group();
  blades.add(mesh(cyl(0.06, 0.06, 0.024, 24), M.blackMatte));
  for (let i = 0; i < 23; i++) {
    const b = mesh(rbox(0.12, 0.022, 0.008, 0.003, 1), M.blackMatte);
    const a = (i / 23) * Math.PI * 2;
    b.position.set(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12);
    b.rotation.set(0, -a, 0.5);
    blades.add(b);
  }
  g.add(blades);
  return { g, blades };
}

export function buildNotebook() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();
  const base = new THREE.Group();
  base.position.set(0, -0.42, 0.16);
  root.add(base);

  // ---- carcaça inferior ----------------------------------------------------------------------
  const bottom = new THREE.Group();
  bottom.add(mesh(rbox(W, 0.026, D, 0.03, 3), M.aluBlast, 0, 0.013, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bottom.add(mesh(rbox(0.36, 0.012, 0.05, 0.006), M.rubber, sx * 0.72, -0.004, sz * 0.58));
  for (let i = 0; i < 18; i++) bottom.add(mesh(rbox(0.016, 0.006, 0.12, 0.003), M.black, -0.6 + i * 0.07, 0.024, -0.54));
  base.add(bottom);
  asm.add(bottom, { fly: [0.4, -2.4, 0.6], spin: [0.5, 1.4, -0.2], layer: [0, -0.6, 0], delay: 0 });

  // ---- bateria ---------------------------------------------------------------------------------
  const battery = new THREE.Group();
  battery.position.set(0, 0.036, 0.3);
  const lab = labelTexture('11,55 V · 56 Wh', { w: 512, h: 128, size: 44, weight: 500, bg: '#232428' });
  for (const x of [-0.62, 0, 0.62]) {
    battery.add(mesh(rbox(0.58, 0.02, 0.6, 0.02, 2), M.graphite, x, 0, 0));
    const d = decal(0.4, 0.1, lab, { rough: 0.6 });
    d.rotation.x = -Math.PI / 2; d.position.set(x, 0.0105, 0.1);
    battery.add(d);
  }
  base.add(battery);
  asm.add(battery, { fly: [2.6, 0.3, 1.2], spin: [0.2, -1.8, 0.4], layer: [0, -0.36, 0], delay: 0.16 });

  // ---- placa-mãe, processador, heat pipe e ventoinhas -------------------------------------------
  const board = new THREE.Group();
  board.position.set(0, 0.032, -0.4);
  board.add(mesh(rbox(1.7, 0.008, 0.5, 0.02, 2), M.pcb));
  const cpu = new THREE.Group();
  cpu.position.set(-0.05, 0.008, 0.02);
  cpu.add(mesh(rbox(0.2, 0.012, 0.16, 0.006, 2), M.chip));
  cpu.add(mesh(rbox(0.11, 0.008, 0.09, 0.003, 1), M.steel, 0, 0.009, 0));
  board.add(cpu);
  for (let i = 0; i < 4; i++) board.add(mesh(rbox(0.07, 0.008, 0.11, 0.004, 1), M.chip, 0.28 + i * 0.09, 0.008, 0.07));
  board.add(mesh(rbox(1.3, 0.01, 0.045, 0.006, 2), M.copper, 0.05, 0.024, -0.02)); // heat pipe
  board.add(mesh(rbox(0.26, 0.006, 0.2, 0.01, 2), M.copper, -0.05, 0.02, 0.02));
  const fans = [];
  for (const sx of [-1, 1]) {
    const f = fan();
    f.g.position.set(sx * 0.66, 0.018, -0.02);
    board.add(f.g); fans.push(f.blades);
  }
  base.add(board);
  asm.add(board, { fly: [-2.6, 0.8, -0.6], spin: [-0.4, 1.6, 0.6], layer: [0, -0.14, 0], delay: 0.28 });

  // ---- tampo com teclado e touchpad ----------------------------------------------------------
  const deck = new THREE.Group();
  deck.position.y = 0.083;
  deck.add(mesh(rbox(W, 0.03, D, 0.03, 3), M.aluBlast));
  deck.add(mesh(rbox(1.92, 0.004, 0.8, 0.02, 2), M.gunmetal, 0, 0.014, -0.12)); // poço do teclado
  const touch = new THREE.MeshPhysicalMaterial({ color: 0xb7bbc1, metalness: 0.7, roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.1 });
  deck.add(mesh(rbox(0.86, 0.004, 0.5, 0.035, 2), touch, 0, 0.0145, 0.44));
  const keyGeo = rbox(0.112, 0.014, 0.1, 0.016, 2);
  const nKeys = ROWS.reduce((n, r) => n + r.keys.length, 0);
  const keys = new THREE.InstancedMesh(keyGeo, M.graphite, nKeys);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
  let k = 0;
  for (const row of ROWS) {
    let x = -0.93;
    for (const w of row.keys) {
      sc.set((w * U - 0.016) / 0.112, 1, row.d / 0.1);
      p.set(x + (w * U) / 2, 0.022, row.z);
      keys.setMatrixAt(k++, m4.compose(p, q, sc));
      x += w * U;
    }
  }
  deck.add(keys);
  const legends = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.74), new THREE.MeshBasicMaterial({ map: legendCanvas(), color: 0xdfe9ff, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false }));
  legends.rotation.x = -Math.PI / 2;
  legends.position.set(0, 0.0295, -0.12);
  deck.add(legends);
  base.add(deck);
  asm.add(deck, { fly: [0.2, 2.4, 1.6], spin: [0.8, -0.6, 0.3], layer: [0, 0.3, 0], delay: 0.44 });

  // ---- tampa com tela (gira na dobradiça) ----------------------------------------------------
  const lid = new THREE.Group();
  lid.position.set(0, 0.099, -D / 2);
  lid.rotation.x = -OPEN;
  const hinge = mesh(cyl(0.028, 0.028, 1.5, 24), M.aluDark, 0, 0.005, 0.01);
  hinge.rotation.z = Math.PI / 2;
  lid.add(hinge);
  const shell = new THREE.Group();
  shell.add(mesh(rbox(W, 0.018, D, 0.03, 3), M.aluBlast, 0, 0.022, D / 2));
  lid.add(shell);
  const panel = new THREE.Group();
  panel.add(mesh(rbox(W - 0.03, 0.012, D - 0.03, 0.025, 2), M.blackGloss, 0, 0.007, D / 2));
  const scrMat = screenMaterial(laptopScreen(), { intensity: 1.05 });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.12, (W - 0.12) * 0.625), scrMat);
  scr.rotation.x = Math.PI / 2;
  scr.position.set(0, 0.0005, D / 2 + 0.03);
  panel.add(scr);
  panel.add(mesh(cyl(0.012, 0.012, 0.004, 16), M.lens, 0, 0.001, D - 0.04));
  lid.add(panel);
  base.add(lid);
  asm.add(lid, { fly: [0, 1.8, -2.6], spin: [1.4, 0, 0], layer: [0, 0.3, -0.08], delay: 0.62 });
  asm.add(shell, { layer: [0, 0.22, 0], delay: 0.62 });
  asm.add(panel, { layer: [0, -0.26, 0], delay: 0.62 });

  const halo = glow(0x5b78ff, 3.4, 0, { back: 0.3 });
  halo.position.set(0, 0.55, -0.9);
  root.add(halo);

  asm.set(1, 0);
  ready(root);
  const api = {
    root, asm, radius: 1.75,
    power: null, // 0..1 liga a tela por fora; null: acende quando a tampa encaixa
    // abre a tampa na dobradiça: 0 fechada, 1 aberta (não usar junto com asm.set)
    setLid(k) { lid.rotation.x = -OPEN * k; },
    anchors: {
      screen: anchor(panel, W / 2 - 0.05, 0, D * 0.62),
      keys: anchor(deck, W / 2 - 0.05, 0.02, -0.1),
      touch: anchor(deck, 0.43, 0.016, 0.44),
      body: anchor(bottom, W / 2, 0.013, 0.45),
      board: anchor(cpu, 0.1, 0.01, 0),
      battery: anchor(battery, 0.9, 0, 0),
    },
    tick(t) {
      const on = api.power ?? Math.min(1, Math.max(0, (asm.a - 0.92) / 0.08));
      scrMat.emissiveIntensity = 1.05 * on;
      legends.material.opacity = 0.9 * on;
      halo.material.opacity = 0.12 * on * (1 - asm.e);
      for (const b of fans) b.rotation.y = t * 9;
    },
    shots: {
      wide: { pos: [-4.2, 3.0, 6.4], look: [0, 0.1, 0], fov: 30 },
      hero: { pos: [-2.7, 1.8, 4.8], look: [0, 0.1, 0], fov: 30 },
      macro: { pos: [-0.9, 0.4, 1.7], look: [-0.25, -0.25, 0.1], fov: 30 },
      back: { pos: [2.2, 1.4, 4.4], look: [0, 0.25, 0], fov: 30 },
    },
  };
  return api;
}
