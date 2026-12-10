// CAIXA DE SOM — portátil cilíndrica com alça: chassi, dois alto-falantes, radiadores
// passivos nas pontas (com anel RGB), tecido acústico, para-choques de borracha,
// faixa de controles e base. O tecido desliza por cima de tudo na montagem.
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, lathe, torus, glow, rgbMaterial, setRGB, syncRGB, ready } from '../materials.js';
import { ridgeNormal } from '../textures.js';
import { Assembly, anchor } from '../assembly.js';

const L = 1.84, RB = 0.42; // comprimento do corpo e raio do tecido

function driver(M, coneMat) {
  const g = new THREE.Group();
  const cone = mesh(lathe([[0.06, -0.07], [0.12, -0.04], [0.19, -0.008], [0.205, 0]], 48), coneMat);
  cone.rotation.x = Math.PI / 2;
  g.add(cone);
  const cap = mesh(new THREE.SphereGeometry(0.07, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.6), M.graphite, 0, 0, -0.06);
  cap.rotation.x = Math.PI / 2;
  g.add(cap);
  g.add(mesh(torus(0.215, 0.022, 12, 48), M.rubber));
  g.add(mesh(torus(0.245, 0.014, 8, 48), M.gunmetal, 0, 0, -0.008));
  const magnet = mesh(cyl(0.11, 0.11, 0.08, 32), M.steel, 0, 0, -0.11);
  magnet.rotation.x = Math.PI / 2;
  g.add(magnet);
  return g;
}

export function buildSpeaker() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();
  const coneMat = M.blackMatte.clone(); coneMat.side = THREE.DoubleSide;
  const rgb = rgbMaterial({ scale: 0.5, dir: [1, 0.35, 0] });
  const halos = [];

  // ---- chassi interno -------------------------------------------------------------------------
  const chassis = mesh(cyl(0.37, 0.37, L + 0.02, 48), M.graphite);
  chassis.rotation.z = Math.PI / 2;
  root.add(chassis);
  asm.add(chassis, { fly: [0, -2.4, -0.6], spin: [0.8, 0, 1.2], layer: [0, 0, -0.1], delay: 0 });

  // ---- alto-falantes (virados para a frente) ------------------------------------------------
  for (const sx of [-1, 1]) {
    const d = driver(M, coneMat);
    d.position.set(sx * 0.44, 0, 0.25);
    d.scale.setScalar(0.85);
    root.add(d);
    asm.add(d, { fly: [sx * 2.2, 0.8, 0.6], spin: [0.6, sx * 2, 0], layer: [0, 0, 0.5], delay: 0.14 + (sx > 0 ? 0.06 : 0) });
  }

  // ---- radiadores passivos + anel RGB nas pontas --------------------------------------------
  const plateMat = new THREE.MeshPhysicalMaterial({ color: 0x1d1f23, roughness: 0.35, metalness: 0.6, normalMap: ridgeNormal({ count: 40 }), normalScale: new THREE.Vector2(0.25, 0.25) });
  for (const sx of [-1, 1]) {
    const rad = new THREE.Group();
    rad.position.x = sx * (L / 2 + 0.01);
    rad.rotation.y = sx * Math.PI / 2;
    const plate = mesh(cyl(0.2, 0.2, 0.03, 48), plateMat);
    plate.rotation.x = Math.PI / 2;
    rad.add(plate);
    rad.add(mesh(torus(0.235, 0.034, 14, 56), M.rubber));
    const ring = mesh(torus(0.302, 0.012, 8, 72), rgb, 0, 0, 0.125);
    rad.add(ring);
    const h = glow(0xffffff, 1.0, 0.0);
    h.position.z = 0.22;
    rad.add(h); halos.push(h);
    root.add(rad);
    asm.add(rad, { fly: [sx * 2.8, 0.4, 0.4], spin: [0, 0, sx * 3], layer: [sx * 0.34, 0, 0], delay: 0.3 });
  }

  // ---- tecido acústico (desliza pela lateral) ----------------------------------------------------
  const cloth = M.fabric.clone(); cloth.side = THREE.DoubleSide;
  cloth.color.set(0x1a2747); cloth.sheenColor.set(0x6f8fd8);
  const sleeve = mesh(cyl(RB, RB, L, 72, true), cloth);
  sleeve.rotation.z = Math.PI / 2;
  root.add(sleeve);
  asm.add(sleeve, { fly: [3.4, 0.2, 0], spin: [2.4, 0, 0], layer: [0, 0.9, 0], delay: 0.46 });

  // ---- para-choques de borracha ----------------------------------------------------------------
  const capGeo = lathe([[0.3, -0.02], [0.43, -0.02], [0.465, 0.02], [0.47, 0.13], [0.44, 0.175], [0.33, 0.18], [0.3, 0.14]], 64);
  for (const sx of [-1, 1]) {
    const cap = mesh(capGeo, M.rubber, sx * (L / 2 - 0.02), 0, 0);
    cap.rotation.z = -sx * Math.PI / 2;
    root.add(cap);
    asm.add(cap, { fly: [sx * 2.4, -0.6, 0.6], spin: [sx * 2.2, 0, 0], layer: [sx * 0.62, 0, 0], delay: 0.6 + (sx > 0 ? 0.05 : 0) });
  }

  // ---- base de borracha e faixa de controles ------------------------------------------------
  const foot = mesh(rbox(1.36, 0.08, 0.44, 0.04, 3), M.rubber, 0, -RB + 0.012, 0);
  root.add(foot);
  asm.add(foot, { fly: [0, -2.2, 0.8], spin: [0.6, 0.8, 0], layer: [0, -0.42, 0], delay: 0.56 });

  const strip = new THREE.Group();
  strip.position.y = RB + 0.006;
  strip.add(mesh(rbox(1.04, 0.032, 0.17, 0.016, 3), M.rubber));
  const keys = [-0.36, -0.18, 0, 0.18, 0.36];
  keys.forEach((x, i) => strip.add(mesh(cyl(0.038, 0.04, 0.02, 24), i === 2 ? M.graphite : M.blackMatte, x, 0.022, 0)));
  const led = mesh(torus(0.046, 0.006, 6, 32), M.ledBlue, 0, 0.026, 0);
  led.rotation.x = Math.PI / 2;
  strip.add(led);
  root.add(strip);
  asm.add(strip, { fly: [-0.4, 2.4, 0.4], spin: [0, 1.6, 0], layer: [0, 0.98, 0], delay: 0.72 });

  // ---- alça ---------------------------------------------------------------------------------------
  const handle = new THREE.Group();
  const path = new THREE.CatmullRomCurve3([
    [-0.8, 0.3], [-0.77, 0.58], [-0.6, 0.84], [-0.3, 0.9], [0.3, 0.9], [0.6, 0.84], [0.77, 0.58], [0.8, 0.3],
  ].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const bar = mesh(new THREE.TubeGeometry(path, 96, 0.055, 18), M.blackMatte);
  bar.scale.z = 1.5;
  handle.add(bar);
  const grip = mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(-0.42, 0.9, 0), new THREE.Vector3(0.42, 0.9, 0)), 8, 0.068, 18), M.rubber);
  grip.scale.z = 1.4;
  handle.add(grip);
  root.add(handle);
  asm.add(handle, { fly: [0.3, 2.8, -0.8], spin: [-1.2, 0.4, 0.3], layer: [0, 1.25, 0], delay: 0.82 });

  root.position.y = -0.18;
  asm.set(1, 0);
  ready(root);
  const col = new THREE.Color();
  return {
    root, asm, radius: 1.8,
    anchors: { cloth: anchor(sleeve, 0, 0, 0), ring: anchor(root, L / 2 + 0.08, 0.3, 0) },
    tick(t) {
      const on = Math.min(1, Math.max(0, (asm.a - 0.88) / 0.12));
      setRGB(rgb, on);
      syncRGB(rgb, root);
      col.setHSL((t * 0.07) % 1, 0.9, 0.6);
      for (const h of halos) { h.material.color.copy(col); h.material.opacity = 0.42 * on; }
    },
    shots: {
      wide: { pos: [-4.4, 2.4, 6.8], look: [0, 0, 0], fov: 30 },
      hero: { pos: [-2.6, 1.3, 4.4], look: [0, 0.02, 0], fov: 30 },
      macro: { pos: [-2.0, 0.42, 1.35], look: [-0.85, -0.12, 0.1], fov: 30 },
      back: { pos: [2.6, 1.1, 4.0], look: [0, 0.05, 0], fov: 30 },
    },
  };
}
