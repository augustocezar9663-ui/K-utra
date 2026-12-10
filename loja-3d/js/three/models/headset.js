// HEADSET GAMER — arco com almofada de couro, sliders de aço, garfos, conchas com
// placa externa e anel de LED azul, drivers, almofadas de couro e microfone flexível.
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, lathe, torus, glow, ready } from '../materials.js';
import { perforated } from '../textures.js';
import { Assembly, anchor } from '../assembly.js';

const CX = 0.66; // distância do centro de cada concha

function arc(r, a0, a1, cy = 0) {
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const a = a0 + (a1 - a0) * (i / 24);
    pts.push(new THREE.Vector3(Math.cos(a) * r, cy + Math.sin(a) * r, 0));
  }
  return new THREE.CatmullRomCurve3(pts);
}

// seção de um anel acolchoado (r0..r1, altura h) no sentido anti-horário, cantos arredondados
function ringProfile(r0, r1, h, radTop, radBot, n = 6) {
  const pts = [];
  const corner = (cx, cy, rad, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (Math.PI / 2); pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); } };
  corner(r1 - radBot, radBot, radBot, -Math.PI / 2);
  corner(r1 - radTop, h - radTop, radTop, 0);
  corner(r0 + radTop, h - radTop, radTop, Math.PI / 2);
  corner(r0 + radBot, radBot, radBot, Math.PI);
  pts.push(pts[0]);
  return pts;
}

export function buildHeadset() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();
  const led = M.ledBlue.clone();
  const halos = [];

  // ---- arco ------------------------------------------------------------------------------------
  const band = new THREE.Group();
  const outer = mesh(new THREE.TubeGeometry(arc(0.74, 0.47, Math.PI - 0.47, 0.36), 96, 0.04, 16), M.blackMatte);
  outer.scale.z = 1.9;
  band.add(outer);
  const pad = mesh(new THREE.TubeGeometry(arc(0.68, 0.66, Math.PI - 0.66, 0.36), 96, 0.05, 18), M.leather);
  pad.scale.z = 1.35;
  band.add(pad);
  const stripe = mesh(new THREE.TubeGeometry(arc(0.785, 0.72, Math.PI - 0.72, 0.36), 80, 0.008, 8), led);
  band.add(stripe);
  root.add(band);
  asm.add(band, { fly: [0, 2.6, -0.4], spin: [0.8, 0, 0.4], layer: [0, 0.55, 0], delay: 0.02 });

  // ---- cada lado: slider, garfo, concha, placa, driver, almofada --------------------------------
  // perfis do torno em y crescente: normais para fora
  const cupGeo = lathe([[0.33, -0.06], [0.34, -0.05], [0.345, 0], [0.335, 0.06], [0.29, 0.13], [0.2, 0.165], [0, 0.17]], 64);
  // almofada de couro: anel de seção quase retangular, face do rosto abaulada
  const cushGeo = lathe(ringProfile(0.16, 0.335, 0.13, 0.055, 0.02), 72);
  const grille = M.steel.clone();
  grille.alphaMap = perforated({ cols: 14, hole: 0.34, repeat: [6, 6] });
  grille.alphaTest = 0.5; grille.side = THREE.DoubleSide;
  const anchors = {};
  for (const sx of [-1, 1]) {
    const side = new THREE.Group();
    side.position.x = sx * CX;
    root.add(side);

    const slider = new THREE.Group();
    slider.add(mesh(rbox(0.035, 0.36, 0.09, 0.015), M.steel, 0, 0.53, 0));
    const fork = mesh(torus(0.37, 0.024, 10, 40, Math.PI), M.graphite, 0, 0.0, 0);
    fork.rotation.y = Math.PI / 2;
    slider.add(fork);
    side.add(slider);
    asm.add(slider, { fly: [sx * 1.2, 2.0, 0.4], spin: [0, sx * 2, 0], layer: [sx * 0.12, 0.32, 0], delay: 0.18 });

    const cup = new THREE.Group();
    const shell = mesh(cupGeo, M.blackMatte);
    shell.rotation.z = -sx * Math.PI / 2;
    cup.add(shell);
    // placa externa com grade metálica e anel de LED
    const plate = new THREE.Group();
    plate.position.x = sx * 0.175;
    plate.rotation.y = sx * Math.PI / 2;
    const base = mesh(cyl(0.2, 0.2, 0.016, 48), M.gunmetal);
    base.rotation.x = Math.PI / 2;
    plate.add(base);
    const gr = mesh(new THREE.CircleGeometry(0.17, 48), grille, 0, 0, 0.01);
    plate.add(gr);
    const ring = mesh(torus(0.215, 0.012, 8, 64), led, 0, 0, 0.004);
    plate.add(ring);
    const h = glow(0x3d8bff, 0.9, 0);
    h.position.z = 0.06;
    plate.add(h); halos.push(h);
    cup.add(plate);
    side.add(cup);
    asm.add(cup, { fly: [sx * 2.4, -0.2, 0.6], spin: [0, sx * 2.6, 0.6], layer: [sx * 0.36, 0, 0], delay: 0.34 + (sx > 0 ? 0.05 : 0) });
    asm.add(plate, { fly: [sx * 1.6, 0.6, 0.8], spin: [0, 0, sx * 3], layer: [sx * 0.3, 0, 0], delay: 0.62 });

    // driver
    const drv = new THREE.Group();
    drv.position.x = -sx * 0.08;
    drv.rotation.y = -sx * Math.PI / 2;
    const disc = mesh(cyl(0.24, 0.24, 0.02, 48), M.graphite);
    disc.rotation.x = Math.PI / 2;
    drv.add(disc);
    const dome = mesh(new THREE.SphereGeometry(0.12, 32, 12, 0, Math.PI * 2, 0, Math.PI / 3), M.chrome, 0, 0, -0.05);
    dome.rotation.x = Math.PI / 2;
    drv.add(dome);
    side.add(drv);
    asm.add(drv, { fly: [-sx * 0.6, -1.8, 1.0], spin: [1.2, 0, 0], layer: [-sx * 0.2, 0, 0], delay: 0.46 });

    // almofada
    const cush = new THREE.Group();
    cush.position.x = -sx * 0.075;
    const c = mesh(cushGeo, M.leather);
    c.rotation.z = sx * Math.PI / 2;
    cush.add(c);
    const inner = mesh(new THREE.CircleGeometry(0.17, 48), M.fabric, -sx * 0.03, 0, 0);
    inner.rotation.y = -sx * Math.PI / 2;
    cush.add(inner);
    const seam = mesh(torus(0.328, 0.0025, 6, 96), M.blackMatte, -sx * 0.095, 0, 0);
    seam.rotation.y = Math.PI / 2;
    cush.add(seam);
    side.add(cush);
    asm.add(cush, { fly: [-sx * 0.4, 0.4, 2.4], spin: [0, 0, sx * 2], layer: [-sx * 0.42, 0, 0], delay: 0.72 });
    anchors[sx < 0 ? 'cupL' : 'cupR'] = anchor(plate, 0, 0, 0);
  }

  // ---- microfone -----------------------------------------------------------------------------
  const mic = new THREE.Group();
  const boomPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-CX - 0.16, -0.12, 0.12), new THREE.Vector3(-CX - 0.14, -0.3, 0.36),
    new THREE.Vector3(-CX + 0.02, -0.42, 0.62), new THREE.Vector3(-CX + 0.26, -0.44, 0.74),
  ]);
  mic.add(mesh(new THREE.TubeGeometry(boomPath, 64, 0.022, 10), M.blackMatte));
  const capsule = mesh(rbox(0.13, 0.07, 0.07, 0.034, 3), M.rubber, -CX + 0.3, -0.44, 0.75);
  capsule.rotation.y = -0.4;
  mic.add(capsule);
  mic.add(mesh(new THREE.SphereGeometry(0.012, 12, 8), M.ledRed, -CX + 0.35, -0.42, 0.79));
  root.add(mic);
  asm.add(mic, { fly: [-1.4, -0.8, 1.6], spin: [0.6, -1.4, 0], layer: [-0.2, -0.25, 0.3], delay: 0.84, window: 0.16 });

  root.position.y = -0.12;
  asm.set(1, 0);
  ready(root);
  return {
    root, asm, radius: 1.45, anchors,
    tick(t) {
      const on = Math.min(1, Math.max(0, (asm.a - 0.88) / 0.12));
      const pulse = 0.75 + 0.25 * Math.sin(t * 2.2);
      led.color.setRGB(0.24 * on * pulse, 0.55 * on * pulse, 1.0 * on * pulse);
      for (const h of halos) h.material.opacity = 0.45 * on * pulse;
    },
    shots: {
      wide: { pos: [-3.6, 2.2, 6.0], look: [0, 0.05, 0], fov: 30 },
      hero: { pos: [-2.4, 1.1, 3.9], look: [0, 0.02, 0], fov: 30 },
      macro: { pos: [-1.9, 0.25, 1.15], look: [-0.7, -0.08, 0.1], fov: 30 },
      back: { pos: [2.5, 1.0, 3.8], look: [0, 0.05, 0], fov: 30 },
    },
  };
}
