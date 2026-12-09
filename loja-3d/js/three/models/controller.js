// CONTROLE — carcaça superior e inferior (silhueta extrudada com bordas arredondadas),
// placa, motores de vibração, direcional, quatro botões, dois analógicos, botão central
// com LED, bumpers e gatilhos. Sem logotipos.
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, lathe, torus, normalizeUV, glow } from '../materials.js';
import { noiseNormal } from '../textures.js';
import { Assembly, anchor } from '../assembly.js';

const OUTLINE = [
  [0, 0.4], [0.3, 0.42], [0.56, 0.38], [0.74, 0.26], [0.84, 0.06], [0.86, -0.18], [0.8, -0.44], [0.68, -0.62],
  [0.54, -0.66], [0.44, -0.56], [0.36, -0.36], [0.22, -0.24], [0, -0.22],
];
function shape(scale = 1) {
  // lado direito de cima para baixo, depois o esquerdo (espelhado) de baixo para cima
  const right = OUTLINE.map(([x, y]) => new THREE.Vector2(x * scale, y * scale));
  const left = OUTLINE.slice(1, -1).map(([x, y]) => new THREE.Vector2(-x * scale, y * scale)).reverse();
  const ring = [...right, ...left];
  const s = new THREE.Shape();
  s.moveTo(ring[0].x, ring[0].y);
  s.splineThru([...ring.slice(1), ring[0]]);
  return s;
}
function shell(scale, depth, bevel) {
  const g = new THREE.ExtrudeGeometry(shape(scale), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.95, bevelSegments: 8, curveSegments: 72 });
  g.rotateX(-Math.PI / 2); // silhueta no plano xz, espessura em y
  normalizeUV(g);
  return g;
}

export function buildController() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();
  const body = new THREE.Group();
  body.position.z = -0.12;
  root.add(body);
  const TOP = 0.2;
  // carcaças grandes com UV único: micro textura bem mais fina que a padrão
  const fineN = noiseNormal({ periods: [32, 64, 128], strength: 2.2, seed: 31, repeat: [14, 14] });
  const topMat = M.blackMatte.clone(); topMat.normalMap = fineN; topMat.normalScale.set(0.3, 0.3);
  const botMat = M.graphite.clone(); botMat.normalMap = fineN; botMat.normalScale.set(0.25, 0.25);

  // ---- carcaça inferior + pegadas --------------------------------------------------------------
  const bottom = new THREE.Group();
  bottom.add(mesh(shell(0.985, 0.02, 0.07), botMat, 0, -0.09, 0));
  for (const sx of [-1, 1]) {
    const bulge = mesh(new THREE.SphereGeometry(1, 40, 24), botMat, sx * 0.6, -0.12, 0.4);
    bulge.scale.set(0.2, 0.16, 0.3);
    bulge.rotation.y = sx * 0.35;
    bottom.add(bulge);
  }
  body.add(bottom);
  asm.add(bottom, { fly: [0, -2.4, 0.6], spin: [1.2, 0.6, 0], layer: [0, -0.62, 0], delay: 0 });

  // ---- motores de vibração e placa ----------------------------------------------------------
  for (const sx of [-1, 1]) {
    const motor = new THREE.Group();
    motor.position.set(sx * 0.6, -0.06, 0.4);
    const can = mesh(cyl(0.06, 0.06, 0.12, 24), M.steel);
    can.rotation.x = Math.PI / 2;
    motor.add(can);
    const weight = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 24, 1, false, 0, Math.PI), M.chrome, 0, 0, -0.08);
    weight.rotation.x = Math.PI / 2;
    motor.add(weight);
    body.add(motor);
    asm.add(motor, { fly: [sx * 2.2, -0.6, 0.8], spin: [0, sx * 2, 1], layer: [0, -0.38, 0], delay: 0.14 });
  }
  const pcbGeo = new THREE.ExtrudeGeometry(shape(0.78), { depth: 0.014, bevelEnabled: false, curveSegments: 48 });
  pcbGeo.rotateX(-Math.PI / 2);
  normalizeUV(pcbGeo);
  const pcb = mesh(pcbGeo, M.pcb, 0, 0.0, 0);
  body.add(pcb);
  asm.add(pcb, { fly: [-2.6, 0.4, -0.4], spin: [0.3, -1.6, 0.2], layer: [0, -0.18, 0], delay: 0.26 });

  // ---- carcaça superior ------------------------------------------------------------------------
  const top = mesh(shell(1, 0.03, 0.08), topMat, 0, 0.09, 0);
  body.add(top);
  asm.add(top, { fly: [0.4, 2.4, -1.2], spin: [-1.0, 0.8, 0.2], layer: [0, 0.24, 0], delay: 0.42 });

  // ---- comandos (posições no plano: x, z) ---------------------------------------------------
  const controls = [];
  const put = (obj, x, z, fly, delay) => {
    obj.position.set(x, TOP, z);
    body.add(obj);
    asm.add(obj, { fly, spin: [0.6, 2.2, 0.3], layer: [0, 0.6, 0], delay, window: 0.3 });
    controls.push(obj);
  };
  // analógicos
  const capGeo = lathe([[0, 0.032], [0.055, 0.026], [0.084, 0.046], [0.096, 0.04], [0.098, 0.012], [0.07, -0.004], [0.04, -0.01]], 40);
  const stick = () => {
    const g = new THREE.Group();
    const well = mesh(torus(0.115, 0.016, 10, 40), M.blackGloss, 0, 0.004, 0);
    well.rotation.x = Math.PI / 2;
    g.add(well);
    g.add(mesh(cyl(0.036, 0.04, 0.08, 20), M.graphite, 0, 0.04, 0));
    g.add(mesh(capGeo, M.rubber, 0, 0.085, 0));
    return g;
  };
  put(stick(), -0.48, -0.12, [-0.8, 2.2, 0.4], 0.6);
  put(stick(), 0.26, 0.14, [0.8, 2.4, 0.8], 0.64);
  // direcional
  const dpad = new THREE.Group();
  dpad.add(mesh(rbox(0.2, 0.035, 0.064, 0.014), M.graphite, 0, 0.018, 0));
  dpad.add(mesh(rbox(0.064, 0.035, 0.2, 0.014), M.graphite, 0, 0.018, 0));
  dpad.add(mesh(cyl(0.03, 0.03, 0.006, 20), M.blackGloss, 0, 0.036, 0));
  put(dpad, -0.26, 0.14, [-1.4, 1.8, 0.8], 0.68);
  // quatro botões (anéis coloridos, sem letras)
  const cols = [0x45f08a, 0xff3b46, 0x3d8bff, 0xffd21f];
  [[0, 0.1], [0.1, 0], [-0.1, 0], [0, -0.1]].forEach(([dx, dz], i) => {
    const b = new THREE.Group();
    b.add(mesh(cyl(0.05, 0.052, 0.045, 32), M.blackGloss, 0, 0.022, 0));
    const ring = mesh(torus(0.026, 0.006, 8, 32), new THREE.MeshBasicMaterial({ color: cols[i], toneMapped: false }), 0, 0.046, 0);
    ring.rotation.x = Math.PI / 2;
    b.add(ring);
    put(b, 0.48 + dx, -0.12 + dz, [1.2 + dx * 6, 2.0, -0.4 + dz * 6], 0.7 + i * 0.03);
  });
  // botão central com LED azul + visualizar/menu
  const home = new THREE.Group();
  home.add(mesh(cyl(0.064, 0.066, 0.028, 40), M.blackGloss, 0, 0.014, 0));
  const ledRing = mesh(torus(0.068, 0.008, 8, 48), M.ledBlue, 0, 0.006, 0);
  ledRing.rotation.x = Math.PI / 2;
  home.add(ledRing);
  const halo = glow(0x3d8bff, 0.55, 0);
  halo.position.y = 0.05;
  home.add(halo);
  put(home, 0, -0.26, [0, 2.6, -0.6], 0.86);
  for (const sx of [-1, 1]) put(mesh(cyl(0.026, 0.026, 0.02, 20), M.graphite, 0, 0.01, 0), sx * 0.13, -0.08, [sx * 0.6, 2.2, 0], 0.8);

  // ---- bumpers e gatilhos -------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    const sh = new THREE.Group();
    sh.position.set(sx * 0.5, 0.11, -0.38);
    sh.rotation.y = -sx * 0.28;
    sh.add(mesh(rbox(0.42, 0.07, 0.13, 0.035, 3), M.blackMatte, 0, 0.04, 0));
    const trig = mesh(rbox(0.2, 0.18, 0.2, 0.07, 3), M.graphite, sx * 0.06, -0.08, -0.04);
    trig.rotation.x = 0.55;
    sh.add(trig);
    body.add(sh);
    asm.add(sh, { fly: [sx * 1.6, 0.6, -2.0], spin: [1.2, sx, 0], layer: [0, 0.22, -0.32], delay: 0.74 });
  }

  asm.set(1, 0);
  return {
    root, asm, radius: 1.6,
    anchors: { stick: anchor(controls[0], 0, 0.1, 0), buttons: anchor(body, 0.6, 0.24, -0.12) },
    tick(t) {
      const on = Math.min(1, Math.max(0, (asm.a - 0.9) / 0.1));
      const pulse = 0.8 + 0.2 * Math.sin(t * 2);
      ledRing.material.color.setRGB(0.24 * on * pulse, 0.55 * on * pulse, on * pulse);
      halo.material.opacity = 0.5 * on * pulse;
    },
    shots: {
      wide: { pos: [-3.2, 3.2, 4.6], look: [0, 0, 0], fov: 30 },
      hero: { pos: [-1.7, 2.0, 2.9], look: [0, 0.02, 0.05], fov: 30 },
      macro: { pos: [0.45, 0.95, 1.2], look: [0.32, 0.18, -0.1], fov: 30 },
      back: { pos: [1.5, 1.4, 2.8], look: [0, 0.05, 0], fov: 30 },
    },
  };
}
