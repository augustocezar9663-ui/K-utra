// PC GAMER "AQUÁRIO" — gabinete branco com vidro na frente e na lateral, placa-mãe preta,
// processador, cooler torre com heat pipes de cobre, memórias RGB, placa de vídeo na vertical
// com três ventoinhas, fonte escondida na carenagem, ventoinhas RGB e cabos com malha branca.
// Frente em +x, vidro lateral em +z (lado da câmera), traseira em -x.
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, slab, torus, glow, decal, rgbMaterial, setRGB } from '../materials.js';
import { ihsTexture, labelTexture, weaveNormal, noiseNormal, padsTexture } from '../textures.js';
import { Assembly, anchor } from '../assembly.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);

// ventoinha RGB: moldura (opcional) com furo redondo, anel de luz nas faces, rotor com pás
// translúcidas (instanciadas). Eixo de rotação = z local.
function fan(size, { frame, rgb, blade, depth = size * 0.18, square = true, blades = 9 }) {
  const g = new THREE.Group();
  const R = size * 0.46;
  if (square) g.add(mesh(slab(size, size, depth, size * 0.09, { bevel: size * 0.012, seg: 4, holes: [[R * 2, R * 2, R]] }), frame));
  for (const s of square ? [-1, 1] : [1]) g.add(mesh(torus(R * 0.985, size * 0.011, 8, 72), rgb, 0, 0, (s * depth) / 2));
  const rotor = new THREE.Group();
  const hub = mesh(cyl(size * 0.15, size * 0.15, depth * 0.78, 32), frame);
  hub.rotation.x = Math.PI / 2;
  const cap = mesh(cyl(size * 0.1, size * 0.1, 0.004, 32), blade.userData.cap, 0, 0, depth * 0.39 + 0.002);
  cap.rotation.x = Math.PI / 2;
  const bl = new THREE.InstancedMesh(rbox(size * 0.33, size * 0.17, 0.006, 0.002, 1), blade, blades);
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2, rr = size * 0.29;
    _q.setFromEuler(_e.set(0, 0, a)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.55, 0, 0)));
    bl.setMatrixAt(i, _m.compose(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, 0), _q, _s));
  }
  rotor.add(hub, cap, bl);
  g.add(rotor);
  return { group: g, rotor };
}
// fios de cabo com malha: n tubos lado a lado seguindo pontos de controle
function cable(points, n, step, axis, mat, r = 0.0075) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const off = new THREE.Vector3(...axis).multiplyScalar((i - (n - 1) / 2) * step);
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p).add(off)), false, 'centripetal');
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, r, 8), mat));
  }
  return g;
}

export function buildPC() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();
  const pc = new THREE.Group();
  root.add(pc);
  const rgb = rgbMaterial();
  const white = M.whiteMatte;
  const rotors = [], halos = [], lights = [];
  const blade = new THREE.MeshPhysicalMaterial({ color: 0xf3f5f9, roughness: 0.32, clearcoat: 0.4, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
  blade.userData.cap = M.blackGloss;
  const addHalo = (parent, color, size, o, x, y, z) => {
    const h = glow(color, size, 0); h.position.set(x, y, z); h.userData.o = o; parent.add(h); halos.push(h); return h;
  };
  const makeFan = (size, opts = {}) => {
    const f = fan(size, { frame: white, rgb, blade, ...opts });
    f.rotor.userData.dir = rotors.length % 2 ? 1 : -1;
    rotors.push(f.rotor);
    return f.group;
  };

  // ---- gabinete -------------------------------------------------------------------------------
  const bottom = new THREE.Group();
  bottom.add(mesh(rbox(2.08, 0.05, 1.08, 0.02, 3), white, 0, -1.125, 0));
  for (const [fx, fz] of [[-0.85, -0.4], [0.85, -0.4], [-0.85, 0.4], [0.85, 0.4]]) bottom.add(mesh(cyl(0.07, 0.08, 0.04, 24), M.rubber, fx, -1.17, fz));
  pc.add(bottom);
  asm.add(bottom, { fly: [0, -3.4, 0.6], spin: [0.4, 0.6, 0], layer: [0, -0.4, 0], delay: 0 });

  const tray = new THREE.Group();
  tray.add(mesh(rbox(2.0, 2.2, 0.03, 0.01, 2), white, 0, 0, -0.515));
  for (const gy of [0.62, 0.22, -0.18]) tray.add(mesh(rbox(0.06, 0.26, 0.012, 0.025, 2), M.rubber, 0.34, gy, -0.497));
  pc.add(tray);
  asm.add(tray, { fly: [0, 0.2, -3.4], spin: [0, 0.5, 0], layer: [0, 0, -0.32], delay: 0.03 });

  const rear = new THREE.Group();
  rear.add(mesh(rbox(0.03, 2.2, 1.0, 0.01, 2), white, -1.015, 0, 0));
  for (let i = 0; i < 7; i++) rear.add(mesh(rbox(0.012, 0.05, 0.34, 0.004, 1), M.steel, -0.995, -0.1 - i * 0.075, -0.28));
  pc.add(rear);
  asm.add(rear, { fly: [-3.4, 0.3, 0], spin: [0, -0.6, 0], layer: [-0.45, 0, 0], delay: 0.06 });

  const top = mesh(rbox(2.08, 0.05, 1.08, 0.02, 3), white, 0, 1.125, 0);
  pc.add(top);
  asm.add(top, { fly: [0, 3.4, -0.4], spin: [-0.5, 0.3, 0], layer: [0, 0.4, 0], delay: 0.1 });

  // ---- fonte e carenagem -----------------------------------------------------------------------
  const psu = new THREE.Group();
  psu.add(mesh(rbox(0.78, 0.38, 0.72, 0.03, 2), M.blackMatte, -0.55, -0.88, 0));
  const psuLabel = decal(0.5, 0.125, labelTexture('850 W · 80 PLUS GOLD', { size: 92, weight: 500 }), { transparent: true });
  psuLabel.position.set(-0.55, -0.88, 0.362);
  psu.add(psuLabel);
  for (let i = 0; i < 6; i++) psu.add(mesh(rbox(0.012, 0.05, 0.08, 0.004, 1), M.black, -0.157, -0.82 - (i % 2) * 0.09, -0.2 + Math.floor(i / 2) * 0.17));
  pc.add(psu);
  asm.add(psu, { fly: [-2.6, -1.6, 1.2], spin: [0.3, 0.8, 0], layer: [-0.1, -0.2, 0.12], delay: 0.12 });

  const shroud = new THREE.Group();
  shroud.add(mesh(rbox(1.72, 0.48, 1.0, 0.02, 3), white, -0.14, -0.86, 0));
  shroud.add(mesh(rbox(1.5, 0.012, 0.012, 0.004, 1), rgb, -0.2, -0.626, 0.497));
  pc.add(shroud);
  asm.add(shroud, { fly: [0.6, -2.4, 2.8], spin: [0.5, 0, 0], layer: [0.3, -0.6, 0.35], delay: 0.18 });

  // ---- placa-mãe --------------------------------------------------------------------------------
  const board = new THREE.Group();
  board.position.set(-0.38, 0.24, -0.48);
  board.add(mesh(rbox(1.16, 1.42, 0.03, 0.01, 2), M.pcb));
  board.add(mesh(slab(0.3, 0.3, 0.02, 0.012, { holes: [[0.22, 0.22, 0.01]] }), M.steel, -0.12, 0.31, 0.025)); // soquete
  board.add(mesh(rbox(0.46, 0.1, 0.1, 0.015, 2), M.gunmetal, -0.12, 0.57, 0.065)); // VRM
  board.add(mesh(rbox(0.1, 0.42, 0.1, 0.015, 2), M.gunmetal, -0.36, 0.3, 0.065));
  board.add(mesh(rbox(0.16, 0.5, 0.16, 0.02, 2), M.aluDark, -0.5, 0.42, 0.095)); // tampa do I/O
  for (const dx of [0.16, 0.2, 0.24, 0.28]) board.add(mesh(rbox(0.024, 0.66, 0.03, 0.006, 1), M.blackMatte, dx, 0.31, 0.03)); // slots DIMM
  board.add(mesh(rbox(0.05, 0.22, 0.05, 0.008, 1), M.blackMatte, 0.52, 0.2, 0.04)); // 24 pinos
  for (const [y, m, w] of [[-0.1, M.steel, 0.62], [-0.24, M.gunmetal, 0.5], [-0.4, M.steel, 0.62], [-0.54, M.gunmetal, 0.5]]) {
    board.add(mesh(rbox(w, y === -0.24 || y === -0.54 ? 0.1 : 0.032, 0.03, 0.008, 1), m, -0.2, y, 0.03)); // PCIe e M.2
  }
  board.add(mesh(rbox(0.2, 0.03, 0.03, 0.006, 1), M.blackMatte, -0.4, -0.64, 0.03));
  board.add(mesh(rbox(0.28, 0.24, 0.035, 0.012, 2), M.gunmetal, 0.32, -0.42, 0.035)); // chipset
  board.add(mesh(rbox(0.2, 0.01, 0.01, 0.004, 1), rgb, 0.32, -0.3, 0.05));
  for (let i = 0; i < 6; i++) {
    const c = mesh(cyl(0.018, 0.018, 0.05, 16), M.alu, -0.4 + i * 0.045, 0.06, 0.04);
    c.rotation.x = Math.PI / 2;
    board.add(c);
  }
  const coin = mesh(cyl(0.04, 0.04, 0.01, 24), M.chrome, 0.06, -0.66, 0.022);
  coin.rotation.x = Math.PI / 2;
  board.add(coin);
  pc.add(board);
  asm.add(board, { fly: [0.2, 0.6, 3.4], spin: [0.2, -0.9, 0], layer: [0, 0, -0.12], delay: 0.24 });

  // ---- processador ------------------------------------------------------------------------------
  const cpu = new THREE.Group();
  cpu.position.set(-0.5, 0.55, -0.452);
  cpu.add(mesh(rbox(0.2, 0.2, 0.012, 0.004, 1), new THREE.MeshPhysicalMaterial({ color: 0x1d4a34, roughness: 0.45, clearcoat: 0.6 })));
  const nickel = new THREE.MeshPhysicalMaterial({ color: 0xc9ccd1, metalness: 1, roughness: 0.22 });
  cpu.add(mesh(rbox(0.16, 0.16, 0.014, 0.008, 2), nickel, 0, 0, 0.012));
  const ihs = decal(0.14, 0.14, ihsTexture(), { rough: 0.3, metal: 0.85 });
  ihs.position.z = 0.0195;
  cpu.add(ihs);
  pc.add(cpu);
  asm.add(cpu, { fly: [0.5, 2.6, 2.0], spin: [1.3, 0.6, 0], layer: [0, 0, 0.16], delay: 0.32 });

  // ---- cooler torre ------------------------------------------------------------------------------
  const cooler = new THREE.Group();
  cooler.position.set(-0.5, 0.55, 0);
  cooler.add(mesh(rbox(0.19, 0.19, 0.05, 0.01, 2), M.copper, 0, 0, -0.415));
  cooler.add(mesh(rbox(0.38, 0.05, 0.03, 0.01, 2), M.steel, 0, 0, -0.395));
  const y0 = [-0.066, -0.022, 0.022, 0.066], y1 = [-0.21, -0.07, 0.07, 0.21];
  y0.forEach((a, i) => {
    const x = i % 2 ? 0.032 : -0.032;
    const curve = new THREE.CatmullRomCurve3([[x, a, -0.42], [x, a, -0.36], [x, (a + y1[i]) / 2, -0.31], [x, y1[i], -0.26], [x, y1[i], 0.265]].map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    cooler.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.013, 12), M.copper));
    const capM = mesh(cyl(0.016, 0.016, 0.02, 16), M.chrome, x, y1[i], 0.27);
    capM.rotation.x = Math.PI / 2;
    cooler.add(capM);
  });
  const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 0.6, 0.004), M.alu, 36);
  for (let i = 0; i < 36; i++) fins.setMatrixAt(i, _m.makeTranslation(0, 0, -0.27 + i * 0.0145));
  cooler.add(fins);
  cooler.add(mesh(rbox(0.16, 0.61, 0.014, 0.006, 2), white, 0, 0, 0.247));
  pc.add(cooler);
  asm.add(cooler, { fly: [0, 1.4, 3.6], spin: [0.6, 0.6, 0.2], layer: [0, 0, 0.5], delay: 0.4 });
  const cfan = makeFan(0.56);
  cfan.position.set(-0.37, 0.55, -0.01);
  cfan.rotation.y = Math.PI / 2;
  addHalo(cfan, 0x7d8bff, 0.8, 0.2, 0, 0, 0.06);
  pc.add(cfan);
  asm.add(cfan, { fly: [2.8, 0.8, 1.6], spin: [0, 0, 3], layer: [0.32, 0, 0.5], delay: 0.47 });

  // ---- memórias RGB ---------------------------------------------------------------------------------
  const rams = [];
  for (const [i, x] of [[0, -0.18], [1, -0.1]]) {
    const ram = new THREE.Group();
    ram.position.set(x, 0.55, -0.45);
    ram.add(mesh(rbox(0.012, 0.62, 0.14, 0.003, 1), M.pcb, 0, 0, 0.07));
    for (const s of [-1, 1]) ram.add(mesh(rbox(0.008, 0.62, 0.17, 0.004, 2), white, s * 0.011, 0, 0.085));
    ram.add(mesh(rbox(0.03, 0.6, 0.045, 0.012, 2), rgb, 0, 0, 0.192));
    pc.add(ram);
    rams.push(ram);
    asm.add(ram, { fly: [0.6, 2.8, 0.8], spin: [0, 0, 0.9], layer: [0.05 * i, 0.06, 0.3 + i * 0.05], delay: 0.52 + i * 0.04 });
  }

  // ---- placa de vídeo (montagem vertical, ventoinhas para o vidro) ----------------------------------
  const gpu = new THREE.Group();
  gpu.position.set(-0.22, -0.3, 0.24);
  gpu.add(mesh(rbox(1.44, 0.56, 0.02, 0.02, 2), M.aluDark, 0, 0, -0.13));
  gpu.add(mesh(rbox(1.36, 0.5, 0.012, 0.004, 1), M.pcb2, 0, 0, -0.11));
  const gfins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.004, 0.5, 0.12), M.alu, 80);
  for (let i = 0; i < 80; i++) gfins.setMatrixAt(i, _m.makeTranslation(-0.66 + i * 0.016, 0, -0.04));
  gpu.add(gfins);
  const FX = [-0.46, 0, 0.46];
  gpu.add(mesh(slab(1.44, 0.56, 0.06, 0.05, { bevel: 0.012, seg: 5, holes: FX.map((x) => [0.41, 0.41, 0.205, x, 0]) }), white, 0, 0, 0.07));
  gpu.add(mesh(rbox(1.1, 0.01, 0.006, 0.003, 1), rgb, 0, 0.245, 0.1));
  gpu.add(mesh(rbox(0.02, 0.56, 0.16, 0.004, 1), M.steel, -0.73, 0, -0.03));
  gpu.add(mesh(rbox(0.12, 0.04, 0.05, 0.008, 1), M.blackMatte, 0.35, 0.29, -0.05));
  const gfans = new THREE.Group();
  for (const x of FX) { const f = makeFan(0.43, { depth: 0.05, square: false }); f.position.set(x, 0, 0.068); gfans.add(f); }
  addHalo(gfans, 0x9a6bff, 1.7, 0.2, 0, 0, 0.16);
  gpu.add(gfans);
  pc.add(gpu);
  asm.add(gpu, { fly: [0, -1.4, 3.8], spin: [0.5, 0.9, 0], layer: [0, -0.12, 0.42], delay: 0.6 });
  asm.add(gfans, { fly: [0, 0.4, 2.4], spin: [0, 0, 2], layer: [0, 0, 0.32], delay: 0.68 });

  // ---- ventoinhas da frente e traseira ------------------------------------------------------------
  const front = [];
  [0.64, 0.05, -0.54].forEach((y, i) => {
    const f = makeFan(0.56);
    f.position.set(0.92, y, 0);
    f.rotation.y = Math.PI / 2;
    addHalo(f, 0x5f7dff, 0.9, 0.22, 0, 0, 0.08);
    pc.add(f);
    front.push(f);
    asm.add(f, { fly: [3.4, 0.6 - i * 0.4, 0.8], spin: [0, 1.4, 0], layer: [0.55, 0, 0], delay: 0.7 + i * 0.04 });
  });
  const rfan = makeFan(0.56);
  rfan.position.set(-0.93, 0.55, 0.02);
  rfan.rotation.y = Math.PI / 2;
  pc.add(rfan);
  asm.add(rfan, { fly: [-3.2, 0.5, 0.6], spin: [0, -1.2, 0], layer: [-0.42, 0, 0], delay: 0.64 });

  // ---- cabos com malha branca -------------------------------------------------------------------
  const sleeve = M.whiteMatte.clone();
  sleeve.normalMap = weaveNormal({ threads: 12, repeat: [60, 2] });
  sleeve.normalScale = new THREE.Vector2(0.7, 0.7);
  const cables = new THREE.Group();
  cables.add(cable([[0.14, 0.44, -0.42], [0.17, 0.44, -0.32], [0.28, 0.36, -0.32], [0.34, 0.22, -0.49]], 12, 0.016, [0, 1, 0], sleeve));
  cables.add(cable([[0.13, 0.0, 0.19], [0.15, 0.07, 0.08], [0.28, 0.03, -0.25], [0.34, -0.15, -0.49]], 8, 0.016, [1, 0, 0], sleeve));
  pc.add(cables);
  asm.add(cables, { fly: [0.8, 2.8, 2.2], spin: [0.4, 0, 0.6], layer: [0.2, 0.1, 0.25], delay: 0.78 });

  // ---- vidros temperados (borda serigrafada preta) ----------------------------------------------
  const shine = M.glassShine.clone();
  shine.envMapIntensity = 0.8;
  shine.clearcoat = 0;
  const glassPanel = (w, h, rearEdge) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.glassBody));
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), shine));
    const b = 0.024, strips = [[w, b, 0, h / 2 - b / 2], [w, b, 0, -h / 2 + b / 2]];
    if (rearEdge) strips.push([b, h, -w / 2 + b / 2, 0]);
    for (const [bw, bh, bx, by] of strips) g.add(mesh(new THREE.PlaneGeometry(bw, bh), M.blackGloss, bx, by, 0.001));
    return g;
  };
  const frontGlass = glassPanel(1.06, 2.2);
  frontGlass.position.set(1.032, 0, 0);
  frontGlass.rotation.y = Math.PI / 2;
  pc.add(frontGlass);
  asm.add(frontGlass, { fly: [3.8, 0.4, 0.6], spin: [0, 0.6, 0], layer: [1.0, 0, 0], delay: 0.86 });
  const sideGlass = glassPanel(2.06, 2.2, true);
  sideGlass.position.set(0, 0, 0.532);
  pc.add(sideGlass);
  asm.add(sideGlass, { fly: [0.2, 3.6, 0.9], spin: [0.25, 0, 0], layer: [0, 0, 1.25], delay: 0.92 });

  // ---- luz que o RGB joga no interior branco --------------------------------------------------
  for (const [c, i, x, y, z] of [[0x5b78ff, 0.4, 0.62, 0.1, 0.1], [0x9b5cff, 0.32, -0.2, -0.25, 0.48]]) {
    const l = new THREE.PointLight(c, 0, 2.6, 2);
    l.position.set(x, y, z);
    l.userData.i = i;
    pc.add(l);
    lights.push(l);
  }

  pc.position.y = 0.02;
  asm.set(1, 0);
  let last = 0, angle = 0;
  const api = {
    root, asm, radius: 1.95, power: null,
    anchors: {
      cpu: anchor(cpu, 0, 0, 0.03),
      cooler: anchor(cooler, 0, 0.3, 0.26),
      ram: anchor(rams[1], 0, 0.28, 0.21),
      gpu: anchor(gpu, 0.5, 0.22, 0.1),
      fans: anchor(front[0], 0, 0.26, 0.05),
      psu: anchor(psu, -0.3, -0.75, 0.36),
    },
    parts: { cpu, cooler, coolerFan: cfan, gpu, rams, board, sideGlass, frontGlass },
    tick(t) {
      const dt = Math.min(0.1, Math.max(0, t - last));
      last = t;
      const on = api.power ?? clamp01((asm.a - 0.93) / 0.07);
      setRGB(rgb, on);
      const lit = on * (1 - asm.e * 0.5);
      for (const h of halos) h.material.opacity = h.userData.o * lit;
      for (const l of lights) l.intensity = l.userData.i * lit;
      angle += dt * 7 * on;
      for (const r of rotors) r.rotation.z = angle * r.userData.dir;
    },
    shots: {
      wide: { pos: [3.4, 1.1, 5.2], look: [0, -0.05, 0], fov: 30 },
      hero: { pos: [2.5, 0.8, 3.9], look: [0, -0.02, 0], fov: 30 },
      macro: { pos: [0.25, 0.95, 1.9], look: [-0.42, 0.5, -0.25], fov: 30 },
      gpu: { pos: [0.9, -0.05, 2.3], look: [-0.2, -0.3, 0.2], fov: 30 },
      back: { pos: [-3.6, 0.9, 0.9], look: [0, 0, 0], fov: 30 },
    },
  };
  return api;
}

// PROCESSADOR isolado (painel de detalhe): substrato com contatos dourados, die de silício
// e tampa metálica (IHS) com gravação.
export function buildCPU() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();
  const chip = new THREE.Group();
  root.add(chip);
  const subMat = new THREE.MeshPhysicalMaterial({ color: 0x1d4a34, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.15, normalMap: noiseNormal({ periods: [32, 64], strength: 1.4, seed: 71, repeat: [3, 3] }), normalScale: new THREE.Vector2(0.15, 0.15) });
  const sub = new THREE.Group();
  sub.add(mesh(rbox(1.2, 0.05, 1.2, 0.02, 2), subMat));
  const pads = decal(1.16, 1.16, padsTexture(), { rough: 0.3, metal: 0.6 });
  pads.rotation.x = Math.PI / 2;
  pads.position.y = -0.0255;
  sub.add(pads);
  chip.add(sub);
  asm.add(sub, { fly: [0, -2.2, 0.4], spin: [0.8, 0.6, 0], layer: [0, -0.28, 0], delay: 0 });

  const smd = new THREE.Group();
  const ceramic = new THREE.MeshPhysicalMaterial({ color: 0xa88a62, roughness: 0.4 });
  for (let i = 0; i < 16; i++) {
    const side = i % 4, k = Math.floor(i / 4), along = -0.33 + k * 0.22;
    const [x, z] = side === 0 ? [along, -0.53] : side === 1 ? [along, 0.53] : side === 2 ? [-0.53, along] : [0.53, along];
    smd.add(mesh(rbox(side < 2 ? 0.06 : 0.03, 0.02, side < 2 ? 0.03 : 0.06, 0.004, 1), ceramic, x, 0.035, z));
  }
  chip.add(smd);
  asm.add(smd, { fly: [0, 1.8, 0], layer: [0, -0.08, 0], delay: 0.2 });

  const dieMat = new THREE.MeshPhysicalMaterial({ color: 0x1b2238, metalness: 0.6, roughness: 0.12, iridescence: 0.5, iridescenceThicknessRange: [200, 500] });
  const die = mesh(rbox(0.42, 0.04, 0.56, 0.006, 1), dieMat, 0, 0.045, 0);
  chip.add(die);
  asm.add(die, { fly: [0, 2.2, 0.4], spin: [0, 1.4, 0], layer: [0, 0.16, 0], delay: 0.38 });

  const ihs = new THREE.Group();
  const nickel = new THREE.MeshPhysicalMaterial({ color: 0xc9ccd1, metalness: 1, roughness: 0.2, anisotropy: 0.3 });
  ihs.add(mesh(rbox(1.0, 0.03, 1.0, 0.014, 2), nickel, 0, 0.07, 0));
  ihs.add(mesh(rbox(0.84, 0.07, 0.84, 0.03, 3), nickel, 0, 0.11, 0));
  const lab = decal(0.78, 0.78, ihsTexture(), { rough: 0.24, metal: 0.9 });
  lab.rotation.x = -Math.PI / 2;
  lab.position.y = 0.1455;
  ihs.add(lab);
  chip.add(ihs);
  asm.add(ihs, { fly: [0.5, 2.8, -0.5], spin: [0.9, 0.9, 0], layer: [0, 0.52, 0], delay: 0.58 });

  root.position.y = -0.04;
  asm.set(1, 0);
  return {
    root, asm, radius: 1.25,
    anchors: { ihs: anchor(ihs, 0.3, 0.15, 0.3), die: anchor(die, 0.2, 0.03, 0.2) },
    tick() {},
    shots: {
      wide: { pos: [-1.8, 1.9, 2.4], look: [0, 0, 0], fov: 30 },
      hero: { pos: [-1.2, 1.3, 1.7], look: [0, 0.05, 0], fov: 30 },
      macro: { pos: [-0.6, 0.6, 0.9], look: [0, 0.1, 0], fov: 30 },
      back: { pos: [1.5, 1.2, -1.9], look: [0, 0, 0], fov: 30 },
    },
  };
}
