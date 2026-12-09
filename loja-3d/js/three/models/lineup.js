// IRIS (sensor de visão), AXON (controlador robótico), HALO (sensor multimodal)
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, glassShell } from '../materials.js';
import { Assembly } from '../assembly.js';
import { mulberry } from './kore.js';

// Conjunto de lente apontando para +Z
function lens(R, { accent = false } = {}) {
  const M = materials();
  const g = new THREE.Group();
  const ring = (rt, h, mat, z, seg = 48) => {
    const m = mesh(cyl(rt, rt, h, seg), mat, 0, 0, z);
    m.rotation.x = Math.PI / 2;
    g.add(m);
    return m;
  };
  ring(R, 0.14, M.titanium, 0);
  ring(R * 0.86, 0.05, M.steel, 0.08);
  ring(R * 0.74, 0.04, M.black, 0.1);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R * 0.7, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), M.lensGlass);
  dome.rotation.x = Math.PI / 2;
  dome.scale.set(1, 0.38, 1);
  dome.position.z = 0.1;
  g.add(dome);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(R * 0.5, R * 0.025, 8, 48), M.brushed);
  inner.position.z = 0.11;
  g.add(inner);
  if (accent) {
    const o = new THREE.Mesh(new THREE.TorusGeometry(R * 1.02, 0.016, 10, 64), M.orange);
    o.position.z = 0.03;
    g.add(o);
  }
  return g;
}

export function buildIris() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();

  const core = mesh(rbox(0.86, 0.86, 0.62, 0.1), M.darkMetal, 0, 0, -0.12);
  root.add(core);
  asm.add(core, { fly: [0, 0, -2.8], spin: [0.6, 1.2, 0], layer: [0, 0, -0.55], delay: 0 });

  const board = new THREE.Group();
  board.position.z = 0.24;
  board.add(mesh(rbox(0.84, 0.84, 0.04, 0.02), M.pcb));
  board.add(mesh(rbox(0.3, 0.3, 0.05, 0.015), M.chipVision, 0.18, -0.18, 0.03));
  root.add(board);
  asm.add(board, { fly: [-2.2, 1.4, 0.4], spin: [1.2, -0.8, 0.4], layer: [0, 0, 0.12], delay: 0.18 });

  const shell = glassShell(1.24, 1.24, 1.24, 0.24, { wall: 0.075 });
  root.add(shell);
  asm.add(shell, { fly: [0, 2.6, -0.6], spin: [-0.9, 0.8, 0.3], layer: [0, 0, 0], delay: 0.36 });

  const L = lens(0.42, { accent: true });
  L.position.z = 0.6;
  root.add(L);
  asm.add(L, { fly: [0, 0, 3.4], spin: [0, 0, 3.2], layer: [0, 0, 0.62], delay: 0.62 });

  const led = mesh(new THREE.SphereGeometry(0.03, 12, 8), M.ledOrange, 0.44, 0.44, 0.6);
  root.add(led);
  asm.add(led, { fly: [1.6, 1.6, 1.2], layer: [0.15, 0.15, 0.35], delay: 0.82, window: 0.18 });

  asm.set(1, 0);
  return {
    root, asm, radius: 1.05,
    tick(t) { led.scale.setScalar(0.8 + 0.35 * (0.5 + 0.5 * Math.sin(t * 3))); },
    shots: {
      wide: { pos: [-3.2, 2.0, 5.8], look: [0, 0, 0], fov: 30 },
      hero: { pos: [-2.2, 1.2, 4.0], look: [0, 0, 0.1], fov: 30 },
      macro: { pos: [-0.55, 0.45, 1.75], look: [0, 0, 0.62], fov: 30 },
      back: { pos: [2.2, 0.9, 3.8], look: [0, 0, 0], fov: 30 },
    },
  };
}

export function buildAxon() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();
  const r = mulberry(5);

  const core = mesh(rbox(1.6, 0.42, 0.78, 0.08), M.darkMetal, 0, -0.06, 0);
  root.add(core);
  asm.add(core, { fly: [0, -2.4, 0], spin: [-0.6, 0.6, 0], layer: [0, -0.35, 0], delay: 0 });

  const board = new THREE.Group();
  board.position.y = 0.2;
  board.add(mesh(rbox(1.56, 0.04, 0.8, 0.02), M.pcb2));
  board.add(mesh(rbox(0.36, 0.05, 0.36, 0.015), M.chipMotion, -0.3, 0.04, 0));
  for (let i = 0; i < 8; i++) board.add(mesh(rbox(0.06, 0.1, 0.5, 0.01), M.brushed, 0.18 + i * 0.075, 0.07, 0));
  for (let i = 0; i < 6; i++) board.add(mesh(cyl(0.022, 0.022, 0.07, 12), M.steel, -0.62 + r() * 0.2, 0.05, (r() - 0.5) * 0.6));
  root.add(board);
  asm.add(board, { fly: [0, 2.4, 0.5], spin: [0.5, -1.4, 0.2], layer: [0, 0.52, 0], delay: 0.2 });

  const shell = glassShell(1.92, 0.78, 1.08, 0.16, { wall: 0.07 });
  root.add(shell);
  asm.add(shell, { fly: [0, 0.6, -2.8], spin: [0.4, 0.5, -0.3], layer: [0, 0, 0], delay: 0.38 });

  for (const sx of [-1, 1]) {
    const cap = mesh(rbox(0.13, 0.62, 0.92, 0.05), M.orange, sx * 1.0, 0, 0);
    root.add(cap);
    asm.add(cap, { fly: [sx * 2.4, 0.3, 0.4], spin: [0, sx * 1.6, 0.4], layer: [sx * 0.55, 0, 0], delay: 0.58 });
  }

  const conn = new THREE.Group();
  conn.position.set(0, -0.12, 0.56);
  for (let i = 0; i < 6; i++) conn.add(mesh(rbox(0.16, 0.13, 0.07, 0.02), M.black, -0.5 + i * 0.2, 0, 0));
  const strip = mesh(rbox(1.3, 0.025, 0.02, 0.008), M.ledWhite, 0, 0.12, 0.02);
  conn.add(strip);
  root.add(conn);
  asm.add(conn, { fly: [0, -0.4, 2.6], spin: [0.6, 0, 0], layer: [0, 0, 0.5], delay: 0.76 });

  asm.set(1, 0);
  return {
    root, asm, radius: 1.25,
    tick(t) { strip.scale.x = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.6)); },
    shots: {
      wide: { pos: [-3.6, 2.6, 6.2], look: [0, 0, 0], fov: 30 },
      hero: { pos: [-2.6, 1.6, 4.2], look: [0, -0.05, 0], fov: 30 },
      macro: { pos: [-0.9, 0.55, 1.7], look: [-0.35, 0.05, 0.4], fov: 30 },
      back: { pos: [2.6, 1.4, 4.0], look: [0, 0, 0], fov: 30 },
    },
  };
}

export function buildHalo() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();

  const core = mesh(rbox(1.5, 0.6, 0.56, 0.28), M.darkMetal, 0, 0, -0.06);
  root.add(core);
  asm.add(core, { fly: [0, 0, -2.6], spin: [0, 1.4, 0.6], layer: [0, 0, -0.5], delay: 0 });

  const radar = new THREE.Group();
  radar.position.set(0.05, 0, 0.26);
  radar.add(mesh(rbox(0.34, 0.34, 0.03, 0.03), M.pcb));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) radar.add(mesh(rbox(0.05, 0.05, 0.02, 0.01), M.gold, -0.09 + i * 0.09, -0.09 + j * 0.09, 0.02));
  root.add(radar);
  asm.add(radar, { fly: [0.4, 2.2, 0.6], spin: [1.4, 0, 0.8], layer: [0, 0, 0.25], delay: 0.2 });

  const shell = glassShell(1.92, 0.88, 0.86, 0.43, { wall: 0.07, seg: 7 });
  root.add(shell);
  asm.add(shell, { fly: [0, 2.6, 0], spin: [0.8, 0.6, 0], layer: [0, 0, 0], delay: 0.36 });

  const big = lens(0.3);
  big.position.set(-0.5, 0, 0.36);
  root.add(big);
  asm.add(big, { fly: [-1.2, 0, 3.2], spin: [0, 0, 3], layer: [-0.1, 0, 0.8], delay: 0.6 });

  const small = lens(0.2, { accent: true });
  small.position.set(0.55, 0, 0.36);
  root.add(small);
  asm.add(small, { fly: [1.4, 0.4, 3.2], spin: [0, 0, -3], layer: [0.1, 0, 0.8], delay: 0.7 });

  for (const sx of [-1, 1]) {
    const cap = mesh(cyl(0.2, 0.2, 0.04, 40), M.brushed, sx * 0.93, 0, 0);
    cap.rotation.z = Math.PI / 2;
    root.add(cap);
    asm.add(cap, { fly: [sx * 2.2, 0, 0], spin: [6, 0, 0], layer: [sx * 0.4, 0, 0], delay: 0.84, window: 0.16 });
  }

  asm.set(1, 0);
  return {
    root, asm, radius: 1.2,
    tick() {},
    shots: {
      wide: { pos: [-3.4, 2.2, 6.0], look: [0, 0, 0], fov: 30 },
      hero: { pos: [-2.3, 1.2, 4.0], look: [0, 0, 0.05], fov: 30 },
      macro: { pos: [-0.85, 0.35, 1.55], look: [-0.45, 0, 0.36], fov: 30 },
      back: { pos: [2.3, 1.0, 3.8], look: [0, 0, 0], fov: 30 },
    },
  };
}
