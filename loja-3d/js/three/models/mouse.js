// MOUSE GAMER — casca branca em superfície paramétrica (corcova atrás, cintura no meio),
// botões separados, canal central com roda RGB, base preta com pés de PTFE, faixa RGB,
// placa com sensor, micro switches e bateria. Frente voltada para +z.
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, torus, glow, normalizeUV, rgbMaterial, setRGB, syncRGB, ready } from '../materials.js';
import { noiseNormal, ridgeNormal, labelTexture } from '../textures.js';
import { Assembly, anchor } from '../assembly.js';

const P = 2.6, Q = 2.3; // superelipse do contorno e "achatamento" do topo
const L = 0.62, WD = 0.335, HT = 0.29, Y0 = 0.085;
const hf = (u) => 0.46 + 0.54 * Math.exp(-(((u + 0.22) / 0.8) ** 2)); // corcova atrás
const wf = (u) => 1 - 0.09 * Math.exp(-(((u - 0.02) / 0.42) ** 2)); // cintura
const xmax = (u) => Math.pow(Math.max(0, 1 - Math.abs(u) ** P), 1 / P);

// s: -1..1 (esquerda→direita, fração da meia largura) · u: -1 (traseira)..1 (frente)
function point(s, u, lift = 0) {
  const x = s * xmax(u);
  const rho = Math.min(1, Math.pow(Math.abs(x) ** P + Math.abs(u) ** P, 1 / P));
  const y = Math.pow(Math.max(0, 1 - rho ** Q), 1 / Q);
  return new THREE.Vector3(x * WD * wf(u), Y0 + y * HT * hf(u) + lift, u * L);
}
function normalAt(s, u) {
  const e = 0.004;
  const a = point(s + e, u).sub(point(s - e, u));
  const b = point(s, u + e).sub(point(s, u - e));
  return b.cross(a).normalize();
}
// pedaço da casca entre [s0,s1]×[u0,u1]
function patch(s0, s1, u0, u1, ns, nu, lift = 0) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nu; j++) {
    const u = u0 + ((u1 - u0) * j) / nu;
    for (let i = 0; i <= ns; i++) {
      const p = point(s0 + ((s1 - s0) * i) / ns, u, lift);
      pos.push(p.x, p.y, p.z);
      uv.push(i / ns, j / nu);
    }
  }
  for (let j = 0; j < nu; j++) for (let i = 0; i < ns; i++) {
    const a = j * (ns + 1) + i, b = a + 1, c = a + ns + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// contorno (vista de cima) como Shape para extrusões: shape (x, -z) → mundo (x, z) após girar -90° em x
function outline(k = 1, n = 96) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    const x = Math.sign(c) * Math.abs(c) ** (2 / P), u = Math.sign(s) * Math.abs(s) ** (2 / P);
    pts.push(new THREE.Vector2(x * WD * wf(u) * k, -u * L * k));
  }
  return new THREE.Shape(pts);
}
function extrude(shape, depth, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 4 });
  g.rotateX(-Math.PI / 2);
  return normalizeUV(g);
}
// orienta uma peça sobre a casca: +z local = normal da superfície
function onShell(obj, s, u, off = 0) {
  const p = point(s, u), n = normalAt(s, u);
  obj.position.copy(p).addScaledVector(n, off);
  obj.lookAt(obj.position.clone().add(n));
  return obj;
}

export function buildMouse() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();
  const body = new THREE.Group();
  root.add(body);

  const fineN = noiseNormal({ periods: [48, 96, 192], strength: 2.2, seed: 57, repeat: [5, 5] });
  const shellMat = new THREE.MeshPhysicalMaterial({ color: 0xeeeeec, roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.5, sheen: 0.2, sheenColor: 0xffffff, sheenRoughness: 0.6, normalMap: fineN, normalScale: new THREE.Vector2(0.22, 0.22), side: THREE.DoubleSide });
  const darkMat = M.graphite.clone(); darkMat.side = THREE.DoubleSide;
  const rgb = rgbMaterial();

  // ---- base preta + pés de PTFE + sensor ------------------------------------------------------
  const base = new THREE.Group();
  base.add(mesh(extrude(outline(0.975), 0.048, 0.012), M.graphite, 0, 0.012, 0));
  const ptfe = new THREE.MeshPhysicalMaterial({ color: 0xf2f1ec, roughness: 0.3, clearcoat: 0.5 });
  base.add(mesh(rbox(0.36, 0.008, 0.05, 0.004, 1), ptfe, 0, -0.002, 0.5));
  base.add(mesh(rbox(0.42, 0.008, 0.07, 0.004, 1), ptfe, 0, -0.002, -0.48));
  const eye = mesh(cyl(0.035, 0.035, 0.006, 32), M.lens, 0, -0.002, 0.04);
  base.add(eye);
  body.add(base);
  asm.add(base, { fly: [0, -2.4, 0.4], spin: [0.7, 0.9, 0], layer: [0, -0.36, 0], delay: 0 });

  // ---- faixa RGB entre a base e a casca ----------------------------------------------------------
  const ringShape = outline(1.0);
  ringShape.holes.push(outline(0.9));
  const strip = mesh(extrude(ringShape, 0.013), rgb, 0, 0.072, 0);
  body.add(strip);
  asm.add(strip, { fly: [2.4, -0.3, 0.2], spin: [0, 1.4, 0], layer: [0, -0.2, 0], delay: 0.12 });

  // ---- placa: sensor, MCU, micro switches, encoder e bateria --------------------------------------
  const board = new THREE.Group();
  board.add(mesh(extrude(outline(0.8), 0.01), M.pcb, 0, 0.074, 0));
  board.add(mesh(rbox(0.1, 0.03, 0.1, 0.008, 1), M.chip, 0, 0.098, 0.04)); // sensor óptico
  board.add(mesh(rbox(0.06, 0.012, 0.06, 0.004, 1), M.chip, 0.1, 0.09, -0.12)); // MCU
  for (const sx of [-1, 1]) {
    board.add(mesh(rbox(0.06, 0.045, 0.1, 0.006, 1), M.blackMatte, sx * 0.12, 0.106, 0.4));
    board.add(mesh(rbox(0.018, 0.02, 0.018, 0.004, 1), M.ledRed, sx * 0.12, 0.135, 0.42));
  }
  board.add(mesh(rbox(0.05, 0.05, 0.05, 0.006, 1), M.blackMatte, 0.0, 0.11, 0.26)); // encoder da roda
  const bat = mesh(rbox(0.28, 0.05, 0.2, 0.02, 2), M.graphite, 0, 0.112, -0.3);
  const batLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.055), new THREE.MeshBasicMaterial({ map: labelTexture('Li-Po 3,7 V · 500 mAh', { size: 84, weight: 500, color: 'rgba(220,226,234,.85)' }), transparent: true, depthWrite: false }));
  batLabel.rotation.x = -Math.PI / 2; batLabel.position.set(0, 0.1376, -0.3);
  board.add(bat, batLabel);
  body.add(board);
  asm.add(board, { fly: [-2.6, 0.4, -0.4], spin: [0.3, -1.3, 0.2], layer: [0, -0.05, 0], delay: 0.22 });

  // ---- casca (palma) com emblema RGB --------------------------------------------------------------
  const US = 0.1, GAP = 0.016, SG = 0.13;
  const palm = new THREE.Group();
  palm.add(new THREE.Mesh(patch(-1, 1, -1, US, 72, 64), shellMat));
  const emblem = onShell(new THREE.Mesh(torus(0.05, 0.0065, 12, 64), rgb), 0, -0.42, 0.003);
  palm.add(emblem);
  const halo = glow(0x9b7bff, 0.32, 0.0);
  halo.position.copy(point(0, -0.42)).add(new THREE.Vector3(0, 0.03, 0));
  palm.add(halo);
  body.add(palm);
  asm.add(palm, { fly: [0, 2.6, -1.4], spin: [-0.9, 0.2, 0], layer: [0, 0.27, -0.1], delay: 0.36 });

  // ---- canal central (grafite) + botão de DPI ------------------------------------------------------
  const channel = new THREE.Group();
  channel.add(new THREE.Mesh(patch(-SG + GAP, SG - GAP, US + GAP, 0.985, 10, 48, -0.012), darkMat));
  const dpi = onShell(new THREE.Mesh(rbox(0.05, 0.022, 0.024, 0.008, 2), M.blackGloss), 0, 0.3, -0.004);
  dpi.rotateZ(Math.PI / 2);
  channel.add(dpi);
  body.add(channel);
  asm.add(channel, { fly: [0, 2.2, 1.4], spin: [0.6, 0, 0], layer: [0, 0.2, 0.05], delay: 0.46 });

  // ---- roda de rolagem: pneu de borracha + laterais RGB ------------------------------------------
  const wheel = new THREE.Group();
  const UW = 0.53;
  const wp = point(0, UW);
  wheel.position.set(0, wp.y - 0.028, wp.z);
  const spin = new THREE.Group();
  const tire = M.rubber.clone();
  tire.normalMap = ridgeNormal({ count: 40, repeat: [1, 1] });
  tire.normalScale = new THREE.Vector2(0.6, 0.6);
  const t = mesh(cyl(0.068, 0.068, 0.034, 48), tire);
  t.rotation.z = Math.PI / 2;
  spin.add(t);
  for (const sx of [-1, 1]) {
    const side = mesh(cyl(0.06, 0.06, 0.008, 40), rgb, sx * 0.021, 0, 0);
    side.rotation.z = Math.PI / 2;
    spin.add(side);
  }
  const axle = mesh(cyl(0.012, 0.012, 0.075, 16), M.steel);
  axle.rotation.z = Math.PI / 2;
  spin.add(axle);
  wheel.add(spin);
  body.add(wheel);
  asm.add(wheel, { fly: [0.9, 2.8, 1.2], spin: [0, 0, 2.2], layer: [0, 0.5, 0.1], delay: 0.56 });

  // ---- botões esquerdo e direito -----------------------------------------------------------------
  for (const sx of [-1, 1]) {
    const b = new THREE.Mesh(sx < 0 ? patch(-1, -SG, US + GAP, 1, 40, 52) : patch(SG, 1, US + GAP, 1, 40, 52), shellMat);
    body.add(b);
    asm.add(b, { fly: [sx * 2.4, 1.8, 1.3], spin: [0.5, 0, sx * -0.7], layer: [sx * 0.2, 0.37, 0.15], delay: sx < 0 ? 0.62 : 0.66 });
  }

  // ---- botões laterais (lado esquerdo) -----------------------------------------------------------
  const sides = new THREE.Group();
  for (const u of [0.03, 0.23]) sides.add(onShell(new THREE.Mesh(rbox(0.11, 0.036, 0.03, 0.012, 2), M.blackGloss), -0.9, u, 0.006));
  body.add(sides);
  asm.add(sides, { fly: [-2.6, 0.4, 0.4], spin: [0, -0.8, 0], layer: [-0.34, 0.04, 0], delay: 0.78 });

  // brilho RGB debaixo do mouse
  const under = glow(0x6d5cff, 1.9, 0.0, { back: 0.25 });
  under.position.set(0, 0.03, 0);
  body.add(under);

  root.position.y = -0.17;
  asm.set(1, 0);
  ready(root);
  return {
    root, asm, radius: 1.05,
    anchors: {
      wheel: anchor(wheel, 0, 0.08, 0),
      sensor: anchor(board, 0, 0.12, 0.04),
      buttons: anchor(body, 0.2, 0.36, 0.34),
      rgb: anchor(body, -0.33, 0.08, -0.2),
    },
    tick(time, dt = 0.016) {
      const on = Math.min(1, Math.max(0, (asm.a - 0.9) / 0.1));
      setRGB(rgb, on);
      syncRGB(rgb, root);
      const lit = on * (1 - asm.e);
      halo.material.opacity = 0.35 * lit;
      under.material.opacity = 0.42 * lit;
      spin.rotation.x = -time * 1.1;
    },
    shots: {
      wide: { pos: [-2.3, 1.6, 2.6], look: [0, 0.1, 0], fov: 30 },
      hero: { pos: [-1.4, 0.95, 1.7], look: [0, 0.12, 0.05], fov: 30 },
      macro: { pos: [-0.5, 0.6, 1.0], look: [0, 0.26, 0.3], fov: 30 },
      back: { pos: [1.5, 1.05, -1.7], look: [0, 0.12, 0], fov: 30 },
    },
  };
}
