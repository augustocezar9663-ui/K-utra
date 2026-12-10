// TECLADO MECÂNICO 60% — gabinete branco, placa de circuito, placa de montagem com
// RGB por baixo das teclas, switches e teclas PBT brancas com legendas. As teclas
// chegam fileira por fileira na montagem.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { materials, rbox, mesh, rgbMaterial, setRGB, syncRGB, ready } from '../materials.js';
import { legendTexture, noiseNormal } from '../textures.js';
import { Assembly, anchor } from '../assembly.js';

const U = 0.19;
const ROWS = [
  [['Esc', 1], ...'1234567890-='.split('').map((c) => [c, 1]), ['Backspace', 2]],
  [['Tab', 1.5], ...'QWERTYUIOP[]'.split('').map((c) => [c, 1]), ['\\', 1.5]],
  [['Caps', 1.75], ...'ASDFGHJKL;\''.split('').map((c) => [c, 1]), ['Enter', 2.25]],
  [['Shift', 2.25], ...'ZXCVBNM,./'.split('').map((c) => [c, 1]), ['Shift', 2.75]],
  [['Ctrl', 1.25], ['Win', 1.25], ['Alt', 1.25], ['', 6.25], ['Alt', 1.25], ['Fn', 1.25], ['Menu', 1.25], ['Ctrl', 1.25]],
];
const KEY_H = 0.11, CAP_Y = 0.13; // altura da tecla e centro em y

const capCache = new Map();
function capGeo(w) {
  if (capCache.has(w)) return capCache.get(w);
  const g = new RoundedBoxGeometry(w * U - 0.024, KEY_H, U - 0.024, 3, 0.026);
  const p = g.attributes.position, inset = 0.014;
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) + KEY_H / 2) / KEY_H; // 0 embaixo, 1 no topo
    const x = p.getX(i), z = p.getZ(i);
    p.setX(i, x - Math.sign(x) * inset * t);
    p.setZ(i, z - Math.sign(z) * inset * t);
  }
  capCache.set(w, g);
  return g;
}

export function buildKeyboard() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();
  const kb = new THREE.Group();
  kb.rotation.x = 0.06; // leve inclinação, como no pé dobrável
  root.add(kb);

  // ---- gabinete (bandeja) -----------------------------------------------------------------------
  const tray = new THREE.Group();
  tray.add(mesh(rbox(3.02, 0.06, 1.1, 0.03, 3), M.whiteMatte, 0, -0.13, 0));
  for (const sz of [-1, 1]) tray.add(mesh(rbox(3.02, 0.22, 0.07, 0.03, 3), M.whiteMatte, 0, -0.05, sz * 0.515));
  for (const sx of [-1, 1]) tray.add(mesh(rbox(0.07, 0.22, 1.1, 0.03, 3), M.whiteMatte, sx * 1.475, -0.05, 0));
  tray.add(mesh(rbox(0.12, 0.035, 0.02, 0.012), M.black, -1.0, -0.03, -0.552));
  kb.add(tray);
  asm.add(tray, { fly: [0, -2.6, 0.6], spin: [0.8, 0.6, 0], layer: [0, -0.62, 0], delay: 0 });

  // ---- placa de circuito -------------------------------------------------------------------------
  const pcb = mesh(rbox(2.86, 0.014, 0.94, 0.01, 2), M.pcb, 0, -0.07, 0);
  kb.add(pcb);
  asm.add(pcb, { fly: [-3.2, 0.4, -0.4], spin: [0.2, -1.4, 0.2], layer: [0, -0.36, 0], delay: 0.12 });

  // ---- placa de montagem + luz RGB ----------------------------------------------------------------
  const plate = new THREE.Group();
  plate.add(mesh(rbox(2.86, 0.016, 0.94, 0.01, 2), M.alu));
  const rgb = rgbMaterial();
  const glowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.84, 0.92), rgb);
  glowPlane.rotation.x = -Math.PI / 2;
  glowPlane.position.y = 0.0095;
  plate.add(glowPlane);
  kb.add(plate);
  asm.add(plate, { fly: [3.2, 0.6, 0.4], spin: [-0.2, 1.4, -0.2], layer: [0, -0.1, 0], delay: 0.22 });

  // ---- switches (instanciados) ----------------------------------------------------------------
  const positions = [];
  ROWS.forEach((row, r) => {
    let x = -7.5 * U;
    for (const [, w] of row) { positions.push([x + (w * U) / 2, (r - 2) * U]); x += w * U; }
  });
  const switches = new THREE.Group();
  const smoke = new THREE.MeshPhysicalMaterial({ color: 0x2a2c33, roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.15 });
  const housing = new THREE.InstancedMesh(rbox(0.15, 0.07, 0.15, 0.012, 2), smoke, positions.length);
  const stemMat = new THREE.MeshPhysicalMaterial({ color: 0xff3045, roughness: 0.35, clearcoat: 0.4 });
  const stems = new THREE.InstancedMesh(rbox(0.045, 0.06, 0.045, 0.008, 1), stemMat, positions.length);
  const m4 = new THREE.Matrix4();
  positions.forEach(([x, z], i) => {
    housing.setMatrixAt(i, m4.makeTranslation(x, 0.043, z));
    stems.setMatrixAt(i, m4.makeTranslation(x, 0.09, z));
  });
  switches.add(housing, stems);
  kb.add(switches);
  asm.add(switches, { fly: [0, 2.4, -1.2], spin: [0.8, 0, 0], layer: [0, 0.16, 0], delay: 0.36 });

  // ---- teclas, fileira por fileira --------------------------------------------------------------
  // PBT: branco levemente quente, textura fosca bem fina
  const pbtN = noiseNormal({ periods: [48, 96, 192], strength: 2.4, seed: 41, repeat: [6, 6] });
  const pbt = new THREE.MeshPhysicalMaterial({ color: 0xf1efea, roughness: 0.62, sheen: 0.25, sheenColor: 0xffffff, sheenRoughness: 0.7, normalMap: pbtN, normalScale: new THREE.Vector2(0.35, 0.35) });
  const accent = pbt.clone(); accent.color.set(0x2f6bff);
  const accent2 = pbt.clone(); accent2.color.set(0x8b5cf6);
  ROWS.forEach((row, r) => {
    const g = new THREE.Group();
    g.position.z = (r - 2) * U;
    let x = -7.5 * U;
    for (const [label, w] of row) {
      const mat = label === 'Esc' ? accent : label === 'Enter' ? accent2 : pbt;
      g.add(mesh(capGeo(w), mat, x + (w * U) / 2, CAP_Y, 0));
      x += w * U;
    }
    const leg = new THREE.Mesh(
      new THREE.PlaneGeometry(15 * U, U),
      new THREE.MeshBasicMaterial({ map: legendTexture(row), transparent: true, depthWrite: false, color: 0x8a8f98 })
    );
    leg.rotation.x = -Math.PI / 2;
    leg.position.y = CAP_Y + KEY_H / 2 + 0.002;
    g.add(leg);
    kb.add(g);
    asm.add(g, { fly: [0, 2.0 + r * 0.35, -0.4 - r * 0.25], spin: [0.9, 0, 0.1 * (r - 2)], layer: [0, 0.48, 0], delay: 0.5 + r * 0.08, window: 0.3 });
  });

  root.position.y = -0.04;
  asm.set(1, 0);
  ready(root);
  return {
    root, asm, radius: 2.35,
    anchors: { keys: anchor(kb, 1.3, 0.2, 0), rgb: anchor(plate, 1.3, 0.01, 0.3) },
    tick() {
      const on = Math.min(1, Math.max(0, (asm.a - 0.88) / 0.12));
      setRGB(rgb, on);
      syncRGB(rgb, root);
    },
    shots: {
      wide: { pos: [-4.6, 3.6, 5.6], look: [0, 0, 0], fov: 30 },
      hero: { pos: [-2.6, 2.4, 3.6], look: [0, 0, 0.05], fov: 30 },
      macro: { pos: [-1.6, 0.75, 1.3], look: [-1.0, 0.1, 0.05], fov: 30 },
      back: { pos: [2.4, 2.0, 3.4], look: [0, 0, 0], fov: 30 },
    },
  };
}
