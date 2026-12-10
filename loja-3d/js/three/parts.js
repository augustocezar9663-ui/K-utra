// Peças de hardware reutilizáveis, modeladas como as de verdade: ventoinha (pás finas com
// arqueamento, torção e enflechamento; moldura com furos de parafuso e braços do motor),
// dissipadores aletados, aletas de cooler recortadas, parafusos, capacitores, bobinas,
// conectores com pinos e slots. Tudo pensado para ser unido com bake() (poucas chamadas).
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, slab, torus, lathe, mergeGeometries, bake } from './materials.js';

const geoCache = new Map();
const memo = (k, make) => { if (!geoCache.has(k)) geoCache.set(k, make()); return geoCache.get(k); };
const AXES = new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1); // (x,y,z) → (z,x,y)

// ---- rotor -----------------------------------------------------------------------------------------
// Uma pá = casca fina (frente e verso) cuja corda é curvada (arqueamento), com passo maior perto
// do cubo (torção) e ponta enflechada; espessura afina até virar fio nos bordos de ataque e fuga.
function blade({ R, hub, blades, depth, sweep, cover, pitch, camber, thick }) {
  const NS = 12, NC = 10, r0 = hub * 0.97, r1 = R * 0.975;
  const P = (s, c, side) => {
    const r = r0 + (r1 - r0) * s;
    const half = (Math.PI / blades) * cover * (0.62 + 0.38 * s);
    const th = sweep * Math.pow(s, 1.5) + c * 2 * half;
    const L = r * 2 * half;
    const beta = THREE.MathUtils.degToRad(pitch[0] + (pitch[1] - pitch[0]) * s);
    const t = thick * Math.sqrt(Math.max(0, 1 - 4 * c * c)) * (1 - 0.45 * s ** 4);
    const z = -c * Math.min(L * Math.tan(beta), depth * 0.82) + camber * L * (0.25 - c * c) + (side * t) / 2;
    return [Math.cos(th) * r, Math.sin(th) * r, z];
  };
  const pos = [], idx = [];
  for (const side of [1, -1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= NS; i++) for (let j = 0; j <= NC; j++) pos.push(...P(i / NS, j / NC - 0.5, side));
    for (let i = 0; i < NS; i++) for (let j = 0; j < NC; j++) {
      const a = base + i * (NC + 1) + j, b = a + 1, c = a + NC + 1, d = c + 1;
      if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
    }
  }
  const base = pos.length / 3; // ponta
  for (let j = 0; j <= NC; j++) pos.push(...P(1, j / NC - 0.5, 1), ...P(1, j / NC - 0.5, -1));
  for (let j = 0; j < NC; j++) { const a = base + j * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g.toNonIndexed();
}
export function rotorGeometry(o) {
  const opt = { blades: 9, sweep: 0.5, cover: 0.84, pitch: [42, 24], camber: 0.14, thick: 0.006, ...o };
  return memo(`rotor${JSON.stringify(opt)}`, () => {
    const one = blade(opt), list = [];
    for (let i = 0; i < opt.blades; i++) list.push(one.clone().applyMatrix4(new THREE.Matrix4().makeRotationZ((i / opt.blades) * Math.PI * 2)));
    return mergeGeometries(list);
  });
}
// cubo abaulado (eixo z, frente em +z)
function hubGeometry(r, depth) {
  return memo(`hub${r}|${depth}`, () => {
    const d = depth / 2;
    const g = new THREE.LatheGeometry([[r * 0.9, -d], [r, -d * 0.85], [r, d - r * 0.12], [r * 0.9, d], [r * 0.55, d + r * 0.06], [0, d + r * 0.08]].map(([x, y]) => new THREE.Vector2(x, y)), 48);
    g.rotateX(Math.PI / 2);
    return g;
  });
}

// ventoinha: moldura quadrada (ou só o rotor, para as da placa de vídeo), anel RGB nas faces,
// braços do motor atrás, parafusos nos cantos e rotor com pás de verdade. Eixo = z local.
export function fan(size, { frame, rgb, blade: bladeMat, cap, depth = size * 0.18, square = true, blades = 9, sweep = 0.5, screws = null, arms = 4 }) {
  const M = materials();
  const g = new THREE.Group();
  const R = size * 0.46, hubR = size * 0.15;
  if (square) {
    const c = size / 2 - size * 0.075, hs = size * 0.062;
    const holes = [[R * 2, R * 2, R], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => [hs, hs, hs / 2, sx * c, sy * c])];
    g.add(mesh(slab(size, size, depth, size * 0.09, { bevel: size * 0.012, seg: 4, holes }), frame));
    if (screws) for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const s = screw(hs * 0.62, screws);
      s.position.set(sx * c, sy * c, depth / 2);
      g.add(s);
    }
  }
  // braços do motor e carcaça do motor, atrás do rotor (nas da placa de vídeo, presos à carenagem)
  const arm = rbox(R - hubR * 0.6, size * 0.032, depth * 0.16, size * 0.008, 1);
  for (let i = 0; i < arms; i++) {
    const a = Math.PI / 4 + (i * Math.PI * 2) / arms, rr = (R + hubR * 0.6) / 2;
    const m = mesh(arm, frame, Math.cos(a) * rr, Math.sin(a) * rr, -depth / 2 + depth * 0.08);
    m.rotation.z = a;
    g.add(m);
  }
  const motor = mesh(cyl(hubR * 1.05, hubR * 1.05, depth * 0.3, 40), frame, 0, 0, -depth / 2 + depth * 0.15);
  motor.rotation.x = Math.PI / 2;
  g.add(motor);
  for (const s of square ? [-1, 1] : [1]) g.add(mesh(torus(R * 0.985, size * 0.011, 8, 72), rgb, 0, 0, (s * depth) / 2));
  const rotor = new THREE.Group();
  rotor.userData.live = true;
  rotor.add(mesh(hubGeometry(hubR, depth * 0.78), frame));
  const sticker = mesh(cyl(hubR * 0.66, hubR * 0.66, 0.003, 40), cap || M.blackGloss, 0, 0, depth * 0.39 + hubR * 0.08 + 0.0005);
  sticker.rotation.x = Math.PI / 2;
  rotor.add(sticker);
  rotor.add(new THREE.Mesh(rotorGeometry({ R, hub: hubR, blades, depth: depth * 0.8, sweep, thick: size * 0.011 }), bladeMat));
  g.add(rotor);
  bake(g);
  return { group: g, rotor };
}

// ---- dissipadores ------------------------------------------------------------------------------------
// bloco aletado (VRM, chipset): comprimento em x, largura em y, altura em z (base em z = 0)
export function finnedGeometry(len, w, h, { fins = 9, base = 0.32, chamfer = 0.12 } = {}) {
  return memo(`fin${len}|${w}|${h}|${fins}|${base}|${chamfer}`, () => {
    const s = new THREE.Shape(), ft = w / (fins * 2 - 1), hb = h * base, ch = ft * chamfer;
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    for (let i = fins - 1; i >= 0; i--) {
      const x1 = -w / 2 + i * 2 * ft + ft, x0 = x1 - ft;
      s.lineTo(x1, i === fins - 1 ? h - ch : hb);
      if (i === fins - 1) s.lineTo(x1 - ch, h); else { s.lineTo(x1, h - ch); s.lineTo(x1 - ch, h); }
      s.lineTo(x0 + ch, h); s.lineTo(x0, h - ch);
      if (i > 0) s.lineTo(x0, hb);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: 2 });
    g.translate(0, 0, -len / 2);
    g.applyMatrix4(AXES);
    return g;
  });
}
// aleta de cooler torre (plano xy, espessura em z): bordas laterais serrilhadas e recorte no topo
export function coolerFinGeometry(w, h, t, { teeth = 18, amp = 0.007 } = {}) {
  return memo(`cfin${w}|${h}|${t}|${teeth}|${amp}`, () => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, -h / 2);
    s.lineTo(w / 2, -h / 2);
    for (let i = 0; i < teeth; i++) {
      const y0 = -h / 2 + (i / teeth) * h;
      s.lineTo(w / 2 - amp, y0 + (0.5 / teeth) * h);
      s.lineTo(w / 2, y0 + (1 / teeth) * h);
    }
    s.lineTo(w * 0.18, h / 2); s.lineTo(w * 0.1, h / 2 - amp * 1.6); s.lineTo(-w * 0.1, h / 2 - amp * 1.6); s.lineTo(-w * 0.18, h / 2);
    s.lineTo(-w / 2, h / 2);
    for (let i = teeth - 1; i >= 0; i--) {
      const y1 = -h / 2 + ((i + 1) / teeth) * h;
      s.lineTo(-w / 2 + amp, y1 - (0.5 / teeth) * h);
      if (i > 0) s.lineTo(-w / 2, y1 - (1 / teeth) * h);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 2 });
    g.translate(0, 0, -t / 2);
    return g;
  });
}

// ---- miudezas da placa (todas em pé sobre o plano xy, altura em +z) --------------------------------
// parafuso de cabeça abaulada com fenda Phillips
export function screw(r, mat) {
  const M = materials();
  const g = new THREE.Group();
  const head = mesh(lathe([[r, 0], [r, r * 0.3], [r * 0.7, r * 0.5], [0, r * 0.55]], 28), mat || M.steel);
  head.rotation.x = Math.PI / 2;
  g.add(head);
  for (const a of [0, Math.PI / 2]) {
    const slot = mesh(rbox(r * 1.15, r * 0.2, r * 0.12, r * 0.04, 1), M.black, 0, 0, r * 0.52);
    slot.rotation.z = a;
    g.add(slot);
  }
  return g;
}
// capacitor sólido: lata de alumínio, topo com marcação em cruz e anel de vedação embaixo
export function capacitor(r, h, { top = 0x5b3fa8 } = {}) {
  const M = materials();
  const g = new THREE.Group();
  const can = mesh(cyl(r, r, h * 0.9, 24), M.capCan || (M.capCan = M.alu.clone()), 0, 0, h * 0.55);
  can.rotation.x = Math.PI / 2;
  const seal = mesh(cyl(r * 0.96, r * 0.96, h * 0.1, 20), M.rubber, 0, 0, h * 0.05);
  seal.rotation.x = Math.PI / 2;
  const topMat = M[`capTop${top}`] || (M[`capTop${top}`] = new THREE.MeshPhysicalMaterial({ color: top, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 }));
  const band = mesh(cyl(r * 1.005, r * 1.005, h * 0.18, 24), topMat, 0, 0, h * 0.9);
  band.rotation.x = Math.PI / 2;
  g.add(can, seal, band);
  for (const a of [0, Math.PI / 2]) {
    const v = mesh(rbox(r * 1.3, r * 0.12, 0.002, 0.0005, 1), M.black, 0, 0, h + 0.0008);
    v.rotation.z = a;
    g.add(v);
  }
  return g;
}
// bobina (choke) de ferrite
export function choke(s, h = s * 0.85) {
  const M = materials();
  const g = new THREE.Group();
  g.add(mesh(rbox(s, s, h, s * 0.08, 2), M.ferrite, 0, 0, h / 2));
  g.add(mesh(rbox(s * 0.7, s * 0.18, 0.002, 0.0006, 1), M.chip, 0, s * 0.12, h + 0.0006));
  return g;
}
// conector com pinos dourados (corpo plástico vazado por cima)
export function header(cols, rows, pitch, { mat, pins = true, shroud = true } = {}) {
  const M = materials();
  const g = new THREE.Group();
  const w = cols * pitch + pitch * 0.4, d = rows * pitch + pitch * 0.4, h = pitch * 1.6;
  if (shroud) g.add(mesh(rbox(w, d, h, pitch * 0.12, 1), mat || M.blackMatte, 0, 0, h / 2));
  else g.add(mesh(rbox(w, d, h * 0.35, pitch * 0.1, 1), mat || M.blackMatte, 0, 0, h * 0.175));
  if (pins) {
    const pin = rbox(pitch * 0.26, pitch * 0.26, h * (shroud ? 0.9 : 1.5), pitch * 0.05, 1);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      g.add(mesh(pin, M.gold, (i - (cols - 1) / 2) * pitch, (j - (rows - 1) / 2) * pitch, h * (shroud ? 0.5 : 0.75)));
    }
  }
  return g;
}
// slot de memória com as duas travas
export function dimmSlot(len, { latch } = {}) {
  const M = materials();
  const g = new THREE.Group();
  g.add(mesh(rbox(0.024, len, 0.032, 0.005, 1), M.blackMatte, 0, 0, 0.016));
  g.add(mesh(rbox(0.007, len * 0.96, 0.004, 0.001, 1), M.black, 0, 0, 0.0325));
  if (latch !== false) for (const s of [-1, 1]) g.add(mesh(rbox(0.026, 0.03, 0.05, 0.006, 1), latch || M.whiteMatte, 0, s * (len / 2 + 0.012), 0.025));
  return g;
}
// slot PCIe x16 com blindagem de aço e trava
export function pcieSlot(len, { armor = true } = {}) {
  const M = materials();
  const g = new THREE.Group();
  g.add(mesh(rbox(len, 0.03, 0.03, 0.005, 1), M.blackMatte, 0, 0, 0.015));
  g.add(mesh(rbox(len * 0.97, 0.008, 0.004, 0.001, 1), M.black, 0, 0, 0.0305));
  if (armor) g.add(mesh(rbox(len * 0.9, 0.036, 0.024, 0.004, 1), M.steel, -len * 0.04, 0, 0.012));
  g.add(mesh(rbox(0.04, 0.034, 0.038, 0.006, 1), M.whiteMatte, len / 2 + 0.02, 0, 0.019));
  return g;
}
