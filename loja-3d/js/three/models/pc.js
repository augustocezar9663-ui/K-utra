// PC GAMER "AQUÁRIO" — gabinete branco com vidro na frente e na lateral, placa-mãe preta,
// processador, cooler torre com heat pipes de cobre, memórias RGB, placa de vídeo na vertical
// com três ventoinhas, fonte escondida na carenagem, ventoinhas RGB e cabos com malha branca.
// Frente em +x, vidro lateral em +z (lado da câmera), traseira em -x.
// As peças detalhadas estão em pc-parts.js, os cabos em pc-cables.js e a desmontagem em
// pc-teardown.js; aqui ficam o gabinete, a posição de cada peça e o "liga/desliga".
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, torus, glow, decal, lathe, rgbMaterial, setRGB, syncRGB, ready, bake } from '../materials.js';
import { fan, screw } from '../parts.js';
import { ihsTexture, labelTexture, weaveNormal, padsTexture, rainbowTexture, perforated } from '../textures.js';
import { Assembly, anchor } from '../assembly.js';
import { motherboard, cpuPackage, cpuSubMaterial, towerCooler, ramStick, gpuBody, GPU_FANS, powerSupply, plate, hexField, box, put, plastic } from './pc-parts.js';
import { SleevedCable } from './pc-cables.js';
import { buildTeardown, FLOOR } from './pc-teardown.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));

export function buildPC() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly(); // o PC não "voa" montado: ele é desmontado de verdade (pc-teardown.js)
  const pc = new THREE.Group();
  root.add(pc);
  const rgb = rgbMaterial();
  const paint = M.paint, white = M.whiteMatte;
  const paintIn = paint.clone(); // dentro do gabinete o reflexo do estúdio é menor
  paintIn.envMapIntensity = 0.7;
  const rotors = [], halos = [], lights = [];
  // pás em plástico leitoso: brancas desligadas, acendem com a onda RGB quando o PC liga
  const blade = new THREE.MeshPhysicalMaterial({ color: 0xe9ebef, roughness: 0.36, clearcoat: 0.3, clearcoatRoughness: 0.3, sheen: 0.4, sheenRoughness: 0.5, sheenColor: 0xffffff, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: rainbowTexture(), emissiveIntensity: 0 });
  blade.userData.rgb = { scale: 0.42, dir: [0.3, 1, 0.15] };
  blade.rgbFrame = new THREE.Matrix4();
  const addHalo = (parent, color, size, o, x, y, z) => {
    const h = glow(color, size, 0); h.position.set(x, y, z); h.userData.o = o; parent.add(h); halos.push(h); return h;
  };
  const makeFan = (size, opts = {}) => {
    const f = fan(size, { frame: white, rgb, blade, ...opts });
    f.rotor.userData.dir = rotors.length % 2 ? 1 : -1;
    rotors.push(f.rotor);
    return f.group;
  };
  const part = (g) => { bake(g); pc.add(g); return g; };
  // parafusos soltos: ficam no espaço do gabinete (saem antes da peça que prendem e vão
  // para a bandeja magnética na bancada)
  // (com a haste rosqueada, que fica escondida dentro do furo enquanto o parafuso está preso)
  const loose = (g, x, y, z, rx = 0, ry = 0, r = 0.0055, len = 0.024) => {
    put(g, mesh(cyl(r, r * 0.8, len, 12), M.steel), 0, 0, -len / 2, Math.PI / 2);
    g.position.set(x, y, z); g.rotation.set(rx, ry, 0); pc.add(g); return g;
  };

  // ---- gabinete -------------------------------------------------------------------------------
  const bottom = new THREE.Group();
  bottom.add(mesh(rbox(2.08, 0.05, 1.08, 0.02, 3), paint, 0, -1.125, 0));
  const foot = lathe([[0, -0.045], [0.07, -0.045], [0.08, -0.035], [0.08, -0.012], [0.072, 0], [0, 0]], 40);
  for (const [fx, fz] of [[-0.82, -0.38], [0.82, -0.38], [-0.82, 0.38], [0.82, 0.38]]) {
    bottom.add(mesh(foot, M.rubber, fx, -1.15, fz));
    put(bottom, mesh(torus(0.079, 0.005, 8, 48), M.chrome), fx, -1.162, fz, Math.PI / 2);
  }
  part(bottom);

  const tray = new THREE.Group();
  tray.add(mesh(rbox(2.0, 2.2, 0.03, 0.01, 2), paintIn, 0, 0, -0.515));
  for (const [gx, gy, gw, gh] of [[0.34, 0.62, 0.06, 0.26], [0.34, 0.22, 0.06, 0.26], [0.34, -0.18, 0.06, 0.26], [-0.765, 1.04, 0.13, 0.05]]) {
    tray.add(mesh(rbox(gw, gh, 0.012, 0.022, 2), M.rubber, gx, gy, -0.497));
    tray.add(mesh(box(gw > gh ? gw * 0.8 : 0.004, gw > gh ? 0.004 : gh * 0.85, 0.002), M.black, gx, gy, -0.4905));
  }
  part(tray);

  // traseira: abertura do painel da placa-mãe, grade colmeia da ventoinha, 7 slots horizontais,
  // abertura vertical da placa de vídeo e da fonte (forma no plano zy, girada para o eixo x)
  const rear = new THREE.Group();
  const rearHoles = [[0.17, 0.5, 0.006, -0.39, 0.66], [0.19, 0.58, 0.008, 0.205, -0.3], [0.72, 0.38, 0.01, 0, -0.88], ...hexField(0.02, 0.55, 0.5, 0.5, 0.016, 0.037, 0.245)];
  for (let i = 0; i < 7; i++) rearHoles.push([0.3, 0.05, 0.006, -0.28, -0.1 - i * 0.075]);
  put(rear, mesh(plate('rear', 1.0, 2.2, 0.03, 0.012, rearHoles, 0.004), paint), -1.015, 0, 0, 0, -Math.PI / 2);
  const cover = plate('slotcover', 0.31, 0.056, 0.004, 0.004, [0, 1, 2, 3].map((k) => [0.05, 0.012, 0.006, -0.09 + k * 0.06, 0]));
  for (let i = 0; i < 7; i++) put(rear, mesh(cover, paintIn), -1.004, -0.1 - i * 0.075, -0.28, 0, -Math.PI / 2);
  // trilho do suporte vertical da placa de vídeo (as abas do suporte da placa apoiam nele)
  put(rear, mesh(rbox(0.034, 0.64, 0.012, 0.003, 1), paintIn), -0.984, -0.3, 0.283);
  for (const y of [-0.52, -0.08]) put(rear, mesh(cyl(0.0068, 0.0068, 0.002, 16), M.black), -0.982, y, 0.2895, Math.PI / 2);
  rear.traverse((o) => { o.userData.noCast = true; });
  part(rear);
  // os 4 parafusos da fonte, por fora da traseira
  const psuScrews = [[-0.72, -0.32], [-0.72, 0.32], [-1.04, -0.32], [-1.04, 0.32]].map(([sy, sz]) => loose(screw(0.013, M.steel), -1.03, sy, sz, 0, -Math.PI / 2, 0.007, 0.028));

  // tampa superior com filtro de malha fina e painel frontal (liga, USB-A, USB-C, áudio)
  const top = new THREE.Group();
  put(top, mesh(plate('top', 2.08, 1.08, 0.05, 0.02, [[1.46, 0.7, 0.03, -0.12, 0]], 0.01), paint), 0, 1.125, 0, -Math.PI / 2);
  const meshMat = new THREE.MeshPhysicalMaterial({ color: 0x0d0e11, roughness: 0.55, metalness: 0.3, alphaMap: perforated({ cols: 8, hole: 0.38, repeat: [16, 7.5] }), alphaTest: 0.5, side: THREE.DoubleSide });
  put(top, mesh(new THREE.PlaneGeometry(1.48, 0.72), meshMat), -0.12, 1.14, 0, -Math.PI / 2);
  const pw = lathe([[0, 0], [0.034, 0], [0.034, 0.004], [0.03, 0.008], [0, 0.009]], 40);
  put(top, mesh(pw, M.chrome), 0.84, 1.15, 0.33);
  put(top, mesh(torus(0.026, 0.003, 8, 40), M.ledWhite), 0.84, 1.159, 0.33, Math.PI / 2);
  put(top, mesh(cyl(0.022, 0.022, 0.004, 32), M.blackGloss), 0.84, 1.16, 0.33);
  for (const z of [0.2, 0.12]) { // USB-A
    put(top, mesh(box(0.024, 0.004, 0.062), M.blackGloss), 0.84, 1.149, z);
    put(top, mesh(box(0.008, 0.0045, 0.05), plastic(0x1d58e8, 0.35)), 0.844, 1.149, z);
  }
  put(top, mesh(rbox(0.014, 0.004, 0.036, 0.0065, 1), M.blackGloss), 0.84, 1.149, 0.04); // USB-C
  put(top, mesh(torus(0.008, 0.003, 8, 24), M.blackGloss), 0.84, 1.15, -0.04, Math.PI / 2);
  put(top, mesh(cyl(0.006, 0.006, 0.002, 16), M.black), 0.84, 1.149, -0.04);
  top.traverse((o) => { o.userData.noCast = true; });
  part(top);

  // ---- fonte e carenagem -----------------------------------------------------------------------
  const psu = powerSupply();
  psu.position.set(-0.6, -0.88, 0);
  part(psu);

  const shroud = new THREE.Group();
  shroud.add(mesh(rbox(1.72, 0.48, 1.0, 0.02, 3), paintIn, -0.14, -0.86, 0));
  shroud.add(mesh(rbox(1.5, 0.012, 0.012, 0.004, 1), rgb, -0.2, -0.626, 0.497));
  // janela de acrílico fumê mostrando a etiqueta da fonte
  shroud.add(mesh(rbox(0.6, 0.24, 0.006, 0.03, 2), M.blackGloss, -0.6, -0.88, 0.499));
  const lab = decal(0.42, 0.15, labelTexture('850W', { size: 132, weight: 600, sub: '80 PLUS GOLD · FULL MODULAR', color: 'rgba(236,240,245,.85)' }), { transparent: true });
  put(shroud, lab, -0.6, -0.88, 0.5025);
  for (let i = 0; i < 11; i++) shroud.add(mesh(box(0.014, 0.002, 0.34), M.black, 0.24 + i * 0.04, -0.6195, 0.12));
  part(shroud);

  // ---- placa-mãe (com os espaçadores do cooler) e cooler torre --------------------------------------
  const board = motherboard(rgb);
  board.position.set(-0.38, 0.24, -0.48);
  const cooler = towerCooler(paint, -0.4315, -0.465);
  cooler.position.set(-0.5, 0.55, 0);
  const standoffs = cooler.userData.standoffs;
  standoffs.position.set(-0.12, 0.31, 0.48); // do espaço do cooler para o da placa
  board.add(standoffs);
  part(board);
  // os 9 parafusos da placa saem antes dela: passam para o espaço do gabinete
  pc.updateMatrixWorld(true);
  const boardScrews = board.userData.screws.map((s) => {
    pc.attach(s);
    return loose(s, s.position.x, s.position.y, s.position.z);
  });

  // ---- processador (com pasta térmica: aparece quando o cooler sai) --------------------------------
  const cpu = cpuPackage();
  cpu.position.set(-0.5, 0.55, -0.452);
  part(cpu);

  part(cooler);
  const cfan = makeFan(0.56);
  cfan.position.set(-0.37, 0.55, -0.01);
  cfan.rotation.y = Math.PI / 2;
  addHalo(cfan, 0x7d8bff, 0.8, 0.16, 0, 0, 0.06);
  pc.add(cfan);

  // ---- memórias RGB ---------------------------------------------------------------------------------
  const rams = [];
  for (const x of [-0.18, -0.1]) {
    const ram = ramStick(rgb);
    ram.position.set(x, 0.55, -0.45);
    rams.push(part(ram));
  }

  // ---- placa de vídeo (montagem vertical, ventoinhas para o vidro) ----------------------------------
  const gpu = gpuBody(rgb);
  gpu.position.set(-0.22, -0.3, 0.24);
  const gfans = new THREE.Group();
  gfans.userData.live = true;
  for (const x of GPU_FANS) { const f = makeFan(0.43, { depth: 0.05, square: false, blades: 11, sweep: 0.7, arms: 3 }); f.position.set(x, 0, 0.068); gfans.add(f); }
  addHalo(gfans, 0x9a6bff, 1.7, 0.16, 0, 0, 0.16);
  gpu.add(gfans);
  // abas do suporte presas ao suporte vertical do gabinete por dois parafusos de dedo
  // (as abas saem do suporte para fora da carenagem, para os parafusos ficarem à vista)
  for (const y of [-0.22, 0.22]) put(gpu, mesh(rbox(0.04, 0.05, 0.004, 0.003, 1), M.steel), -0.76, y, 0.052);
  part(gpu);
  const thumb = () => {
    const g = new THREE.Group();
    put(g, mesh(cyl(0.0165, 0.0165, 0.014, 24), M.steel), 0, 0, 0.007, Math.PI / 2);
    put(g, mesh(cyl(0.014, 0.0165, 0.004, 24), M.steel), 0, 0, 0.016, Math.PI / 2);
    put(g, mesh(box(0.021, 0.0036, 0.003), M.black), 0, 0, 0.0175);
    return g;
  };
  const gpuScrews = [-0.22, 0.22].map((y) => loose(thumb(), -0.22 - 0.76, -0.3 + y, 0.24 + 0.054, 0, 0, 0.0072, 0.03));

  // ---- ventoinhas da frente e traseira ------------------------------------------------------------
  const front = [];
  [0.64, 0.05, -0.54].forEach((y) => {
    const f = makeFan(0.56, { screws: M.steel });
    f.position.set(0.92, y, 0);
    f.rotation.y = Math.PI / 2;
    addHalo(f, 0x5f7dff, 0.9, 0.18, 0, 0, 0.08);
    pc.add(f);
    front.push(f);
  });
  const rfan = makeFan(0.56, { screws: M.steel });
  rfan.position.set(-0.93, 0.55, 0.02);
  rfan.rotation.y = Math.PI / 2;
  pc.add(rfan);

  // ---- cabos com malha branca, conectores e pentes (saem do encaixe e recolhem pelo passa-cabo) ------
  const sleeve = M.whiteMatte.clone();
  sleeve.normalMap = weaveNormal({ threads: 12, repeat: [60, 2] });
  sleeve.normalScale = new THREE.Vector2(0.7, 0.7);
  const rigid = (...meshes) => { const g = new THREE.Group(); for (const m of meshes) g.add(m); g.userData.live = true; pc.add(g); return g; };
  const cables = [];
  // 24 pinos: sai do conector em pé, faz a curva e entra no passa-cabo de borracha
  const c24 = new SleevedCable({
    path: [[0.145, 0.44, -0.41], [0.15, 0.44, -0.33], [0.25, 0.4, -0.3], [0.335, 0.25, -0.4], [0.34, 0.22, -0.5], [0.34, 0.2, -0.6], [0.22, 0.12, -0.66], [-0.15, 0.02, -0.69], [-0.7, -0.08, -0.7]],
    grommet: [0.34, 0.22, -0.5], n: 12, step: 0.0168, axis: [0, 1, 0], radius: 0.0075, mat: sleeve, ref: [0, 1, 0], pull: [0, 0, 0.075],
  });
  c24.attach(rigid(mesh(rbox(0.046, 0.214, 0.03, 0.004, 1), M.blackMatte, 0.145, 0.44, -0.423), mesh(rbox(0.01, 0.026, 0.024, 0.003, 1), M.blackMatte, 0.172, 0.44, -0.42)), 0);
  c24.attach(rigid(mesh(box(0.024, 0.212, 0.01), M.whiteGloss, 0.147, 0.44, -0.37)), 0.04);
  // placa de vídeo (16 pinos)
  const c16 = new SleevedCable({
    path: [[0.13, 0.026, 0.18], [0.13, 0.1, 0.17], [0.22, 0.12, 0.0], [0.33, 0.0, -0.3], [0.34, -0.18, -0.5], [0.34, -0.24, -0.6], [0.3, -0.5, -0.66], [0.26, -0.95, -0.7]],
    grommet: [0.34, -0.18, -0.5], n: 12, step: 0.0062, axis: [1, 0, 0], radius: 0.0036, mat: M.whiteMatte, ref: [1, 0, 0], pull: [0, 0.06, 0],
  });
  c16.attach(rigid(mesh(rbox(0.098, 0.036, 0.042, 0.004, 1), M.blackMatte, 0.13, 0.008, 0.18)), 0);
  c16.attach(rigid(mesh(box(0.086, 0.01, 0.022), M.whiteGloss, 0.13, 0.07, 0.178)), 0.044);
  // EPS do processador: sobe pelo canto e entra atrás da bandeja
  const ceps = new SleevedCable({
    path: [[-0.765, 0.9, -0.403], [-0.765, 0.94, -0.38], [-0.765, 1.02, -0.4], [-0.765, 1.04, -0.5], [-0.765, 1.03, -0.6], [-0.75, 0.85, -0.66], [-0.73, 0.45, -0.7]],
    grommet: [-0.765, 1.04, -0.5], n: 8, step: 0.0105, axis: [1, 0, 0], radius: 0.0052, mat: sleeve, ref: [1, 0, 0], pull: [0, 0, 0.055],
  });
  ceps.attach(rigid(mesh(rbox(0.09, 0.05, 0.03, 0.004, 1), M.blackMatte, -0.765, 0.902, -0.418)), 0);
  for (const c of [c24, c16, ceps]) { pc.add(c.mesh); cables.push(c); }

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
    for (const [bw, bh, bx, by] of strips) put(g, mesh(new THREE.PlaneGeometry(bw, bh), M.blackGloss), bx, by, 0.001).userData.noCast = true;
    return g;
  };
  const frontGlass = glassPanel(1.06, 2.2);
  frontGlass.position.set(1.032, 0, 0);
  frontGlass.rotation.y = Math.PI / 2;
  pc.add(frontGlass);
  const sideGlass = glassPanel(2.06, 2.2, true);
  sideGlass.position.set(0, 0, 0.532);
  pc.add(sideGlass);

  // ---- bandeja magnética de parafusos (na bancada, à frente do gabinete) -----------------------------
  const dish = new THREE.Group();
  dish.add(mesh(lathe([[0, 0], [0.15, 0], [0.158, 0.004], [0.163, 0.03], [0.157, 0.031], [0.148, 0.008], [0, 0.008]], 56), M.graphite));
  dish.add(mesh(cyl(0.142, 0.142, 0.002, 48), M.blackMatte, 0, 0.009, 0));
  dish.position.set(0.95, FLOOR, 2.95);
  pc.add(dish);

  // ---- luz que o RGB joga no interior branco --------------------------------------------------
  for (const [c, i, x, y, z] of [[0x5b78ff, 0.22, 0.62, 0.1, 0.1], [0x9b5cff, 0.16, -0.2, -0.25, 0.48]]) {
    const l = new THREE.PointLight(c, 0, 2.6, 2);
    l.position.set(x, y, z);
    l.userData.i = i;
    pc.add(l);
    lights.push(l);
  }

  pc.position.y = 0.02;
  ready(root);
  let last = 0, angle = 0, speed = 0;
  const parts = {
    pc, cpu, cooler, coolerFan: cfan, gpu, gpuScrews, rams, board, boardScrews, sideGlass, frontGlass,
    frontFans: front, rearFan: rfan, psu, psuScrews, shroud, cables, dish,
  };
  const td = buildTeardown(parts);
  const api = {
    root, asm, radius: 1.95, power: null, parts,
    teardown: td,
    anchors: {
      cpu: anchor(cpu, 0, 0, 0.03),
      cooler: anchor(cooler, 0, 0.3, 0.26),
      ram: anchor(rams[1], 0, 0.28, 0.21),
      gpu: anchor(gpu, 0.5, 0.22, 0.1),
      fans: anchor(front[0], 0, 0.26, 0.05),
      psu: anchor(psu, 0.3, 0.13, 0.36),
    },
    // u: 0 = montado, 1 = todas as peças na bancada
    setTeardown(u) { td.set(u); },
    tick(t) {
      const dt = Math.min(0.1, Math.max(0, t - last));
      last = t;
      const on = api.power ?? 1;
      setRGB(rgb, on);
      syncRGB(rgb, root);
      blade.emissiveIntensity = on * 0.22;
      blade.color.setScalar(0.92 - 0.2 * on);
      syncRGB(blade, root);
      for (const h of halos) h.material.opacity = h.userData.o * on;
      for (const l of lights) l.intensity = l.userData.i * on;
      // as ventoinhas têm inércia: aceleram e param devagar
      speed += (7 * on - speed) * (1 - Math.exp(-dt * (on > speed / 7 ? 2.2 : 0.9)));
      angle += dt * speed;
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
  const subMat = cpuSubMaterial();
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
  ready(root);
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
