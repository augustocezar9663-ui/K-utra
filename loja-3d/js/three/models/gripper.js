// Braço robótico (garra de duas pinças) que segura o módulo no hero.
import * as THREE from 'three';
import { materials, rbox, cyl, mesh } from '../materials.js';

// Barra entre dois pontos no plano XY
function link(ax, ay, bx, by, t, mat) {
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
  const m = mesh(rbox(len + t * 0.6, t, t * 0.8, t * 0.45, 4), mat, (ax + bx) / 2, (ay + by) / 2, 0);
  m.rotation.z = Math.atan2(dy, dx);
  return m;
}
function joint(x, y, r, M) {
  const g = new THREE.Group();
  g.position.set(x, y, 0);
  const a = mesh(cyl(r, r, r * 1.9, 32), M.steel); a.rotation.x = Math.PI / 2; g.add(a);
  const b = mesh(cyl(r * 0.62, r * 0.62, r * 2.05, 24), M.darkMetal); b.rotation.x = Math.PI / 2; g.add(b);
  return g;
}

export function buildGripper({ halfWidth = 0.8 } = {}) {
  const M = materials();
  const root = new THREE.Group();

  // coluna que desce do teto
  const col = new THREE.Group();
  col.add(mesh(cyl(0.36, 0.36, 4.4, 48), M.steel, 0, 3.6, 0));
  for (let i = 0; i < 6; i++) col.add(mesh(cyl(0.4, 0.4, 0.07, 48), i % 2 ? M.darkMetal : M.brushed, 0, 1.75 + i * 0.22, 0));
  col.add(mesh(cyl(0.5, 0.42, 0.16, 48), M.steel, 0, 1.52, 0));
  col.add(mesh(cyl(0.3, 0.36, 0.34, 48), M.darkMetal, 0, 1.3, 0));
  col.add(mesh(cyl(0.18, 0.18, 0.1, 32), M.orange, 0, 1.1, 0));
  // cabos
  for (const sx of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.42, 3.2, 0.1), new THREE.Vector3(sx * 0.5, 2.2, 0.16), new THREE.Vector3(sx * 0.46, 1.55, 0.12),
    ]);
    col.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.028, 8, false), M.rubber));
  }
  root.add(col);

  // duas pinças, espelhadas
  const arms = [];
  for (const side of [1, -1]) {
    const pivot = new THREE.Group();
    pivot.position.set(0, 1.1, 0);
    pivot.rotation.y = side > 0 ? 0 : Math.PI;
    const arm = new THREE.Group();
    // coordenadas locais relativas ao pivô (x para fora, y para cima)
    const hx = 0.22, hy = -0.04;
    const jx = 1.18, jy = -0.62;
    const px = halfWidth + 0.07, py = -1.1;
    arm.add(joint(hx, hy, 0.11, M));
    arm.add(link(hx, hy, jx, jy, 0.16, M.steel));
    arm.add(link(hx + 0.08, hy + 0.12, jx - 0.04, jy + 0.16, 0.05, M.brushed)); // pistão
    arm.add(joint(jx, jy, 0.13, M));
    arm.add(link(jx, jy, px + 0.12, py + 0.06, 0.14, M.steel));
    // pino laranja de segurança
    arm.add(mesh(rbox(0.05, 0.16, 0.2, 0.02), M.orange, jx + 0.1, jy - 0.1, 0));
    // sapata de borracha que encosta na peça
    const pad = new THREE.Group();
    pad.position.set(px + 0.04, py + 0.02, 0);
    pad.add(mesh(rbox(0.12, 0.44, 0.5, 0.04), M.darkMetal));
    pad.add(mesh(rbox(0.05, 0.38, 0.44, 0.02), M.rubber, -0.07, 0, 0));
    arm.add(pad);
    pivot.add(arm);
    root.add(pivot);
    arms.push(arm);
  }

  return {
    root,
    // 0 = fechada (segurando), 1 = aberta
    setOpen(o) {
      for (const a of arms) a.rotation.z = o * 0.34;
    },
  };
}
