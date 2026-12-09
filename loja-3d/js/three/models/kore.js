// KORE — computador de IA de borda: base de vidro com núcleo escuro e
// travas laranja, duas placas, chip principal e tampa de vidro espessa.
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, glassShell } from '../materials.js';
import { labelTexture } from '../textures.js';
import { Assembly, anchor } from '../assembly.js';

let labelTex = null;

export function buildKore() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();
  const leds = [];

  // ---- base -------------------------------------------------------------
  const base = new THREE.Group();
  base.position.y = -0.5;
  base.add(glassShell(1.6, 0.4, 1.6, 0.15));
  const core = mesh(rbox(1.36, 0.26, 1.36, 0.06), M.darkMetal, 0, -0.01, 0);
  base.add(core);
  for (let i = 0; i < 3; i++) base.add(mesh(rbox(0.2, 0.075, 0.05, 0.02), M.black, -0.34 + i * 0.27, -0.03, 0.68));
  const ledA = mesh(new THREE.SphereGeometry(0.022, 12, 8), M.ledOrange, 0.5, -0.03, 0.69);
  base.add(ledA); leds.push(ledA);
  root.add(base);
  asm.add(base, { fly: [0, -2.6, 0.3], spin: [-0.5, -0.9, 0], layer: [0, -0.1, 0], delay: 0 });

  // travas laranja nas laterais
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const latch = mesh(rbox(0.09, 0.3, 0.26, 0.035), M.orange, sx * 0.815, -0.5, sz * 0.42);
    root.add(latch);
    asm.add(latch, { fly: [sx * 1.9, -0.3, sz * 0.6], spin: [0, sx * 1.2, sz * 0.8], layer: [sx * 0.18, -0.1, 0], delay: 0.22 + (sz > 0 ? 0.05 : 0) });
  }

  // ---- placa de I/O --------------------------------------------------------
  const io = new THREE.Group();
  io.position.y = -0.2;
  io.add(mesh(rbox(1.42, 0.045, 1.42, 0.02), M.pcb2));
  const r = mulberry(11);
  for (let i = 0; i < 14; i++) {
    const w = 0.08 + r() * 0.16, d = 0.06 + r() * 0.12;
    io.add(mesh(rbox(w, 0.04, d, 0.01), r() > 0.3 ? M.black : M.brushed, (r() - 0.5) * 1.1, 0.04, (r() - 0.5) * 1.1));
  }
  for (let i = 0; i < 10; i++) io.add(mesh(cyl(0.025, 0.025, 0.07, 14), M.steel, (r() - 0.5) * 1.15, 0.06, (r() - 0.5) * 1.15));
  io.add(mesh(rbox(1.0, 0.06, 0.08, 0.02), M.brushed, 0, 0.05, 0.6));
  root.add(io);
  asm.add(io, { fly: [2.4, 0.5, -0.8], spin: [0.4, 1.6, -0.6], layer: [0, 0.32, 0], delay: 0.16 });

  // colunas espaçadoras
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const s = mesh(cyl(0.03, 0.03, 0.2, 12), M.steel, sx * 0.6, -0.1, sz * 0.6);
    root.add(s);
    asm.add(s, { fly: [sx * 0.4, 2.4, sz * 0.4], spin: [0, 6, 0], layer: [0, 0.5, 0], delay: 0.3 });
  }

  // ---- placa de IA com chip --------------------------------------------------
  const cpu = new THREE.Group();
  cpu.position.y = 0.0;
  cpu.add(mesh(rbox(1.42, 0.045, 1.42, 0.02), M.pcb));
  const chip = mesh(rbox(0.56, 0.07, 0.56, 0.025), M.chip, 0, 0.055, 0);
  cpu.add(chip);
  cpu.add(mesh(rbox(0.66, 0.02, 0.66, 0.01), M.brushed, 0, 0.03, 0));
  for (const sx of [-1, 1]) cpu.add(mesh(rbox(0.16, 0.035, 0.3, 0.01), M.black, sx * 0.48, 0.04, -0.1));
  const ledB = mesh(new THREE.SphereGeometry(0.02, 12, 8), M.ledWhite, 0.55, 0.05, 0.55);
  cpu.add(ledB); leds.push(ledB);
  root.add(cpu);
  asm.add(cpu, { fly: [-2.4, 1.3, 0.7], spin: [-0.3, -1.8, 0.5], layer: [0, 0.74, 0], delay: 0.34 });

  // ---- tampa de vidro ---------------------------------------------------------
  const top = new THREE.Group();
  top.position.y = 0.24;
  top.add(glassShell(1.6, 1.08, 1.6, 0.2, { wall: 0.08 }));
  labelTex ??= labelTexture('KORE', { size: 150, weight: 300, spacing: 8 });
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.225),
    new THREE.MeshBasicMaterial({ map: labelTex, transparent: true, opacity: 0.75, depthWrite: false })
  );
  label.rotation.set(-Math.PI / 2, 0, Math.PI / 4);
  label.position.set(0.06, 0.49, 0.06);
  top.add(label);
  root.add(top);
  asm.add(top, { fly: [0.2, 2.8, 0.6], spin: [0.7, 1.1, 0.25], layer: [0, 1.42, 0], delay: 0.56 });

  // parafusos dos cantos
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const screw = mesh(cyl(0.05, 0.05, 0.035, 6), M.steel, sx * 0.62, 0.795, sz * 0.62);
    root.add(screw);
    asm.add(screw, { fly: [sx * 0.2, 2.2, sz * 0.2], spin: [0, 14, 0], layer: [0, 1.58, 0], delay: 0.86, window: 0.14 });
  }

  // âncoras para os rótulos da vista explodida
  const anchors = {
    shell: anchor(top, 0.8, 0.3, 0),
    cpu: anchor(cpu, 0.71, 0.04, 0),
    base: anchor(base, 0.81, 0.0, 0),
  };

  asm.set(1, 0);
  return {
    root, asm, anchors, radius: 1.35,
    tick(t) {
      const p = 0.55 + 0.45 * Math.sin(t * 2.2);
      leds.forEach((l, i) => l.scale.setScalar(0.85 + 0.3 * (i ? 1 - p : p)));
    },
    shots: {
      wide: { pos: [-3.6, 3.0, 6.4], look: [0, 0, 0], fov: 30 },
      hero: { pos: [-2.6, 2.1, 4.4], look: [0, -0.05, 0], fov: 30 },
      macro: { pos: [-0.9, 1.5, 1.5], look: [0.05, 0.45, 0.2], fov: 30 },
      back: { pos: [2.4, 1.2, 4.2], look: [0, 0, 0], fov: 30 },
    },
  };
}

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
