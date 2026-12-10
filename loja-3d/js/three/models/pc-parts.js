// Componentes do PC gamer modelados como os de verdade (a montagem fica em pc.js):
// placa-mãe com soquete, VRM, slots, conectores e painel traseiro; processador com pasta
// térmica; cooler torre com heat pipes em U e parafusos de mola; memória com dissipador
// recortado; placa de vídeo com backplate, aletas e heat pipes; fonte com grade colmeia.
// Coordenadas: as de cada peça; bake() em pc.js junta tudo em poucas malhas.
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, slab, lathe, torus, tube, decal, roundRect } from '../materials.js';
import { finnedGeometry, coolerFinGeometry, screw, capacitor, choke, header, dimmSlot, pcieSlot } from '../parts.js';
import { labelTexture, ihsTexture, pasteTexture } from '../textures.js';

const geo = new Map();
const memo = (k, make) => { if (!geo.has(k)) geo.set(k, make()); return geo.get(k); };
export const box = (w, h, d) => memo(`b${w}|${h}|${d}`, () => new THREE.BoxGeometry(w, h, d));
const YZX = new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1); // forma no plano yz, espessura em x
export const put = (g, o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
const MAT = new Map();
export const plastic = (color, rough = 0.4) => {
  const k = `${color}|${rough}`;
  if (!MAT.has(k)) MAT.set(k, new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 0.25, clearcoatRoughness: 0.35 }));
  return MAT.get(k);
};

export function hexPath(x, y, r) {
  const p = new THREE.Path();
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    if (i) p.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else p.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  p.closePath();
  return p;
}
// grade colmeia dentro de um retângulo (ou círculo, com round = raio)
export function hexField(cx, cy, w, h, r, pitch, round = 0) {
  const out = [], dy = pitch * 0.866;
  for (let j = 0, y = cy - h / 2 + r; y <= cy + h / 2 - r; j++, y += dy) {
    for (let x = cx - w / 2 + r + (j % 2 ? pitch / 2 : 0); x <= cx + w / 2 - r; x += pitch) {
      if (round && Math.hypot(x - cx, y - cy) > round - r) continue;
      out.push(hexPath(x, y, r));
    }
  }
  return out;
}
// chapa com furos (forma no plano xy, espessura t em z, centrada)
export function plate(key, w, h, t, r, holes, bevel = 0) {
  return memo(`pl${key}`, () => {
    const s = roundRect(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel));
    for (const hole of holes) s.holes.push(Array.isArray(hole) ? roundRect(...hole) : hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.0001, t - bevel * 2), curveSegments: 6, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 });
    g.translate(0, 0, -(t - bevel * 2) / 2);
    return g;
  });
}
// mola helicoidal (eixo z, de 0 até h)
class Helix extends THREE.Curve {
  constructor(r, h, turns) { super(); this.r = r; this.h = h; this.turns = turns; }
  getPoint(t, out = new THREE.Vector3()) {
    const a = t * this.turns * Math.PI * 2;
    return out.set(Math.cos(a) * this.r, Math.sin(a) * this.r, t * this.h);
  }
}
const spring = (r, h, turns, wire) => memo(`spr${r}|${h}|${turns}|${wire}`, () => new THREE.TubeGeometry(new Helix(r, h, turns), turns * 16, wire, 5));

// ---- placa-mãe ----------------------------------------------------------------------------------------
// Origem no centro da placa; face dos componentes em z = B. O "x" negativo é a traseira do gabinete.
export function motherboard(rgb) {
  const M = materials();
  const g = new THREE.Group();
  const B = 0.015;
  g.add(mesh(rbox(1.16, 1.42, 0.03, 0.01, 2), M.pcb));
  // furos de fixação (anel estanhado + parafuso). Peças móveis ficam fora da junção de malhas
  // (userData.live): os parafusos giram e saem, a alavanca e a moldura do soquete abrem,
  // as travas das memórias destravam.
  const live = new THREE.Group();
  live.userData.live = true;
  g.add(live);
  g.userData.screws = [];
  for (const [x, y] of [[-0.2, 0.69], [0.06, 0.69], [0.5, 0.69], [-0.535, 0.05], [0.11, 0.05], [0.535, 0.05], [-0.535, -0.685], [0.13, -0.685], [0.535, -0.685]]) {
    put(g, mesh(cyl(0.017, 0.017, 0.0016, 24), M.nickel), x, y, B + 0.0008, Math.PI / 2);
    g.userData.screws.push(put(live, screw(0.011), x, y, B + 0.0016));
  }

  // soquete: base plástica, moldura de aço com a janela do processador, alavanca e dobradiça
  put(g, mesh(rbox(0.25, 0.27, 0.008, 0.003, 1), M.blackMatte), -0.12, 0.31, B + 0.004);
  const ilm = put(live, new THREE.Group(), -0.12, 0.455, B + 0.007);
  put(ilm, mesh(plate('ilm', 0.27, 0.29, 0.012, 0.012, [[0.212, 0.212, 0.006]], 0.002), M.steel), 0, -0.145, 0);
  const lever = put(live, new THREE.Group(), -0.262, 0, B + 0.009);
  lever.add(mesh(tube([[0, 0.452, 0], [0, 0.21, 0], [-0.003, 0.178, 0.001], [-0.03, 0.168, 0.003]], 0.0032, { seg: 28, rs: 6 }), M.steel));
  put(lever, mesh(rbox(0.026, 0.012, 0.012, 0.004, 1), M.blackGloss), -0.038, 0.168, 0.003);
  put(g, mesh(rbox(0.024, 0.018, 0.012, 0.003, 1), M.steel), -0.262, 0.458, B + 0.007);
  put(g, mesh(rbox(0.014, 0.02, 0.008, 0.002, 1), M.steel), -0.3, 0.168, B + 0.004); // gancho da alavanca
  g.userData.ilm = ilm;
  g.userData.lever = lever;

  // VRM: dissipadores aletados, bobinas e capacitores sólidos
  put(g, mesh(finnedGeometry(0.46, 0.1, 0.085, { fins: 9 }), M.gunmetal), -0.12, 0.57, B);
  put(g, mesh(finnedGeometry(0.42, 0.1, 0.085, { fins: 9 }), M.gunmetal), -0.36, 0.3, B, 0, 0, Math.PI / 2);
  for (let i = 0; i < 9; i++) put(g, choke(0.034, 0.028), -0.32 + i * 0.05, 0.495, B);
  for (let i = 0; i < 7; i++) put(g, choke(0.034, 0.028), -0.292, 0.15 + i * 0.045, B);
  for (let i = 0; i < 8; i++) put(g, capacitor(0.012, 0.03), -0.31 + i * 0.045, 0.655, B);
  put(g, header(4, 2, 0.02), -0.385, 0.662, B); // EPS 8 pinos

  // tampa do painel traseiro com fita RGB e nome
  put(g, mesh(rbox(0.13, 0.5, 0.15, 0.018, 2), M.aluDark), -0.505, 0.42, B + 0.075);
  put(g, mesh(rbox(0.1, 0.44, 0.006, 0.003, 1), M.graphite), -0.512, 0.42, B + 0.151);
  put(g, mesh(rbox(0.004, 0.36, 0.028, 0.002, 1), rgb), -0.4385, 0.42, B + 0.1);
  put(g, decal(0.36, 0.06, labelTexture('GAMING PRO', { size: 118, weight: 600, spacing: 16, color: 'rgba(222,228,235,.82)' }), { transparent: true, rough: 0.4 }), -0.512, 0.42, B + 0.1545, 0, 0, Math.PI / 2);
  ioPorts(g, B);

  // memória, alimentação, slots PCIe, M.2, chipset, SATA e conectores internos
  g.userData.latches = {};
  for (const x of [0.16, 0.2, 0.24, 0.28]) {
    put(g, dimmSlot(0.66, { latch: false }), x, 0.31, B);
    g.userData.latches[x] = [-1, 1].map((sy) => {
      const l = put(live, new THREE.Group(), x, 0.31 + sy * 0.342, B);
      put(l, mesh(rbox(0.026, 0.03, 0.05, 0.006, 1), M.graphite), 0, sy * 0.004, 0.025);
      l.userData.side = sy;
      return l;
    });
  }
  put(g, header(2, 12, 0.0168), 0.525, 0.2, B); // 24 pinos
  for (let i = 0; i < 4; i++) put(g, mesh(box(0.012, 0.007, 0.004), M.whiteGloss), 0.45, 0.42 + i * 0.024, B + 0.002); // LEDs de diagnóstico
  put(g, header(4, 1, 0.0118, { mat: M.whiteMatte }), 0.1, 0.645, B); // CPU_FAN
  put(g, pcieSlot(0.62), -0.15, -0.1, B);
  put(g, pcieSlot(0.62), -0.15, -0.4, B);
  put(g, pcieSlot(0.16, { armor: false }), -0.35, -0.62, B);
  for (const y of [-0.25, -0.53]) {
    put(g, mesh(rbox(0.48, 0.085, 0.012, 0.004, 2), M.aluDark), -0.17, y, B + 0.006);
    for (let k = 0; k < 3; k++) put(g, mesh(box(0.4, 0.004, 0.002), M.black), -0.19, y - 0.02 + k * 0.02, B + 0.0125);
    put(g, screw(0.008), 0.09, y, B + 0.012);
  }
  put(g, mesh(rbox(0.26, 0.22, 0.03, 0.008, 2), M.gunmetal), 0.34, -0.44, B + 0.015);
  put(g, mesh(rbox(0.19, 0.1, 0.004, 0.002, 1), M.aluBlast), 0.33, -0.43, B + 0.031);
  put(g, mesh(rbox(0.22, 0.006, 0.006, 0.002, 1), rgb), 0.34, -0.333, B + 0.022);
  put(g, decal(0.17, 0.045, labelTexture('GAMING PRO', { size: 118, weight: 600, spacing: 14, color: 'rgba(36,40,46,.85)' }), { transparent: true, rough: 0.35, metal: 0.4 }), 0.33, -0.43, B + 0.0333);
  for (let i = 0; i < 4; i++) put(g, mesh(rbox(0.032, 0.05, 0.022, 0.003, 1), M.blackMatte), 0.548, -0.16 - Math.floor(i / 2) * 0.065, B + 0.011 + (i % 2) * 0.024);
  put(g, header(10, 2, 0.011), 0.525, -0.03, B, 0, 0, Math.PI / 2); // USB 3
  for (const [x, n, m] of [[0.3, 4, M.whiteMatte], [0.42, 4, M.whiteMatte], [-0.1, 3, M.blackMatte], [0.52, 5, M.blackMatte]]) put(g, header(n, n === 5 ? 2 : 1, 0.0118, { mat: m }), x, -0.665, B);
  for (let i = 0; i < 4; i++) put(g, capacitor(0.011, 0.026, { top: 0xc9a04e }), -0.53, -0.14 - i * 0.05, B); // áudio
  put(g, mesh(rbox(0.08, 0.1, 0.006, 0.003, 1), M.aluDark), -0.5, -0.43, B + 0.003);
  put(g, mesh(cyl(0.042, 0.042, 0.006, 32), M.blackMatte), 0.06, -0.63, B + 0.003, Math.PI / 2); // bateria
  put(g, mesh(cyl(0.036, 0.036, 0.008, 40), M.chrome), 0.06, -0.63, B + 0.007, Math.PI / 2);
  chipQFP(g, 0.42, -0.2, B, 0.05, 10);
  chipQFP(g, 0.43, -0.6, B, 0.03, 4);
  return g;
}
// circuito integrado com terminais nos quatro lados
function chipQFP(g, x, y, B, s, n) {
  const M = materials();
  put(g, mesh(box(s, s, 0.004), M.chip), x, y, B + 0.002);
  const leg = box(0.0022, 0.007, 0.0016);
  for (let side = 0; side < 4; side++) for (let i = 0; i < n; i++) {
    const t = (i - (n - 1) / 2) * (s * 0.82 / n), a = (side * Math.PI) / 2;
    const ox = Math.cos(a) * (s / 2 + 0.003), oy = Math.sin(a) * (s / 2 + 0.003);
    put(g, mesh(leg, M.nickel), x + ox - Math.sin(a) * t, y + oy + Math.cos(a) * t, B + 0.0008, 0, 0, a + Math.PI / 2);
  }
}
// conectores do painel traseiro (USB, rede, áudio, vídeo, antenas), saindo pela tampa traseira
function ioPorts(g, B) {
  const M = materials();
  const X = -0.6625, blue = plastic(0x1d58e8, 0.35);
  put(g, mesh(rbox(0.09, 0.48, 0.13, 0.004, 1), M.steel), -0.615, 0.42, B + 0.067);
  put(g, mesh(box(0.002, 0.5, 0.165), M.blackMatte), X, 0.42, B + 0.08);
  const port = (y, z, w, h, mat = M.blackGloss) => put(g, mesh(box(0.003, w, h), mat), X - 0.0015, y, z);
  for (const y of [0.22, 0.29, 0.36]) for (const z of [B + 0.035, B + 0.075]) {
    port(y, z, 0.05, 0.022, M.steel);
    port(y, z, 0.044, 0.016, M.black).position.x -= 0.0006;
    port(y, z + 0.003, 0.036, 0.006, blue).position.x -= 0.0012;
  }
  port(0.44, B + 0.045, 0.054, 0.05, M.steel);
  port(0.44, B + 0.04, 0.046, 0.04, M.black).position.x -= 0.0006;
  port(0.44, B + 0.105, 0.032, 0.012, M.black);
  for (const z of [B + 0.035, B + 0.11]) put(g, mesh(cyl(0.008, 0.008, 0.016, 16), M.gold), X - 0.008, 0.52, z, 0, 0, Math.PI / 2);
  const jack = [0x56c23a, 0xff6fae, 0x3c8cff, 0x1a1a1a, 0xf28c28, 0x9a9a9a];
  jack.forEach((c, i) => {
    const y = 0.585 + (i % 2) * 0.04, z = B + 0.03 + Math.floor(i / 2) * 0.038;
    put(g, mesh(cyl(0.012, 0.012, 0.004, 20), plastic(c, 0.45)), X - 0.002, y, z, 0, 0, Math.PI / 2);
    put(g, mesh(cyl(0.005, 0.005, 0.0042, 12), M.black), X - 0.0022, y, z, 0, 0, Math.PI / 2);
  });
  port(0.17, B + 0.05, 0.05, 0.02);
  port(0.17, B + 0.09, 0.05, 0.02);
}

// ---- processador ----------------------------------------------------------------------------------------
// laminado verde com verniz acetinado (compartilhado com o processador da cena de detalhe)
export function cpuSubMaterial() {
  const M = materials();
  return (M.cpuSub ||= Object.assign(new THREE.MeshPhysicalMaterial({ color: 0x1d4a34, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.2 }), { userData: { finish: { kind: 'satin', scale: 22, normal: 0.04, rough: 0.12, coat: 0.6 } } }));
}
// substrato verde com componentes, tampa (IHS) niquelada com gravação e pasta térmica
export function cpuPackage({ paste = true } = {}) {
  const M = materials();
  const g = new THREE.Group();
  M.ceramic ||= new THREE.MeshPhysicalMaterial({ color: 0xa88a62, roughness: 0.4 });
  g.add(mesh(rbox(0.2, 0.2, 0.012, 0.003, 1), cpuSubMaterial()));
  put(g, mesh(rbox(0.172, 0.172, 0.005, 0.004, 1), M.nickel), 0, 0, 0.0085);
  put(g, mesh(rbox(0.15, 0.15, 0.011, 0.006, 2), M.nickel), 0, 0, 0.0145);
  put(g, decal(0.136, 0.136, ihsTexture(), { rough: 0.28, metal: 0.85 }), 0, 0, 0.0203);
  for (let i = 0; i < 12; i++) {
    const side = i % 4, t = (Math.floor(i / 4) - 1) * 0.05;
    const [x, y] = side === 0 ? [t, -0.093] : side === 1 ? [t, 0.093] : side === 2 ? [-0.093, t] : [0.093, t];
    put(g, mesh(box(side < 2 ? 0.012 : 0.006, side < 2 ? 0.006 : 0.012, 0.003), M.ceramic), x, y, 0.0075);
  }
  if (paste) put(g, decal(0.13, 0.13, pasteTexture(), { transparent: true, rough: 0.55 }), 0, 0, 0.0207);
  return g;
}

// ---- cooler torre ----------------------------------------------------------------------------------------
// Origem no eixo da torre, na altura do processador; torre cresce em +z (para o vidro).
// zBase: onde a placa de contato encosta na tampa do processador.
export function towerCooler(cover, zBase, zBoard) {
  const M = materials();
  const g = new THREE.Group();
  put(g, mesh(rbox(0.17, 0.17, 0.012, 0.004, 1), M.nickel), 0, 0, zBase + 0.006);
  put(g, mesh(rbox(0.15, 0.13, 0.03, 0.006, 2), M.copper), 0, 0, zBase + 0.027);
  // barra de fixação com parafusos de mola cativos (a mola fica entre a barra e a cabeça);
  // os espaçadores dourados são da placa-mãe e ficam nela quando o cooler sai
  const zb = zBase + 0.052, HS = 0.016;
  put(g, mesh(rbox(0.05, 0.42, 0.01, 0.004, 1), M.steel), 0, 0, zb);
  const standoffs = new THREE.Group();
  const live = new THREE.Group();
  live.userData.live = true;
  g.add(live);
  g.userData.springScrews = [];
  for (const y of [-0.195, 0.195]) { // fora da moldura do soquete: ela abre sem bater
    put(standoffs, mesh(cyl(0.006, 0.006, zb - zBoard - 0.005, 12), M.gold), 0, y, (zb - 0.005 + zBoard) / 2, Math.PI / 2);
    put(standoffs, mesh(cyl(0.0085, 0.0085, 0.004, 6), M.gold), 0, y, zBoard + 0.002, Math.PI / 2);
    const spr = put(live, mesh(spring(0.0085, HS, 5, 0.0014), M.steel), 0, y, zb + 0.005);
    const head = put(live, new THREE.Group(), 0, y, zb + 0.005 + HS);
    put(head, mesh(cyl(0.012, 0.012, 0.01, 24), M.steel), 0, 0, 0.005, Math.PI / 2);
    put(head, mesh(box(0.016, 0.003, 0.002), M.black), 0, 0, 0.0105);
    // haste: passa por dentro da mola e da barra e rosqueia no espaçador (aparece quando o cooler sai)
    put(head, mesh(cyl(0.0038, 0.0038, HS + 0.026, 10), M.steel), 0, 0, -(HS + 0.026) / 2, Math.PI / 2);
    g.userData.springScrews.push({ head, spring: spr, length: HS });
  }
  g.userData.standoffs = standoffs;
  // 4 heat pipes em U: atravessam a base e sobem pelos dois lados da torre
  const zTop = 0.252;
  for (const [xb, xt, Y] of [[-0.06, -0.035, 0.21], [-0.02, -0.035, 0.07], [0.02, 0.035, 0.07], [0.06, 0.035, 0.21]]) {
    const ye = 0.062, ym = (Y + ye) / 2, xm = (xb + xt) / 2, zp = zBase + 0.027;
    const P = [[xt, -Y, zTop], [xt, -Y, -0.27], [xm, -ym, -0.335], [xb, -ye, zp + 0.012], [xb, 0, zp], [xb, ye, zp + 0.012], [xm, ym, -0.335], [xt, Y, -0.27], [xt, Y, zTop]];
    g.add(mesh(tube(P, 0.012, { seg: 140, rs: 14 }), M.copper));
  }
  // pilha de aletas recortadas e tampa com as pontas dos heat pipes
  const fins = new THREE.InstancedMesh(coolerFinGeometry(0.15, 0.6, 0.0035), M.alu, 36);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 36; i++) fins.setMatrixAt(i, m4.makeTranslation(0, 0, -0.265 + i * 0.0145));
  g.add(fins);
  const tips = [];
  for (const x of [-0.035, 0.035]) for (const y of [-0.21, -0.07, 0.07, 0.21]) tips.push([x, y]);
  put(g, mesh(plate('ccover', 0.16, 0.61, 0.012, 0.014, tips.map(([x, y]) => [0.03, 0.03, 0.015, x, y]), 0.003), cover), 0, 0, zTop + 0.003);
  const dome = lathe([[0.0118, 0], [0.0118, 0.004], [0.009, 0.0085], [0, 0.0105]], 24);
  for (const [x, y] of tips) put(g, mesh(dome, M.nickel), x, y, zTop + 0.003, Math.PI / 2);
  return g;
}

// ---- memória -------------------------------------------------------------------------------------------
// Origem na boca do slot; módulo em pé (altura em z), espessura em x.
export function ramStick(rgb) {
  const M = materials();
  const g = new THREE.Group();
  put(g, mesh(rbox(0.01, 0.6, 0.13, 0.002, 1), M.pcb2), 0, 0, 0.065);
  put(g, mesh(box(0.0104, 0.33, 0.012), M.gold), 0, -0.125, 0.008);
  put(g, mesh(box(0.0104, 0.24, 0.012), M.gold), 0, 0.17, 0.008);
  const sp = memo('spreader', () => {
    const s = new THREE.Shape();
    s.moveTo(-0.3, 0.028); s.lineTo(0.3, 0.028); s.lineTo(0.3, 0.135); s.lineTo(0.272, 0.162); s.lineTo(0.07, 0.162);
    s.lineTo(0.05, 0.15); s.lineTo(-0.27, 0.15); s.lineTo(-0.3, 0.124); s.closePath();
    const e = new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 2, curveSegments: 2 });
    e.translate(0, 0, -0.0015);
    return e.applyMatrix4(YZX);
  });
  const inlay = memo('inlay', () => {
    const s = new THREE.Shape();
    s.moveTo(-0.1, 0.06); s.lineTo(0.16, 0.06); s.lineTo(0.13, 0.112); s.lineTo(-0.13, 0.112); s.closePath();
    const e = new THREE.ExtrudeGeometry(s, { depth: 0.0008, bevelEnabled: false });
    e.translate(0, 0, -0.0004);
    return e.applyMatrix4(YZX);
  });
  for (const s of [-1, 1]) {
    put(g, mesh(sp, M.paint), s * 0.0085);
    put(g, mesh(inlay, M.alu), s * 0.0114);
  }
  put(g, decal(0.15, 0.03, labelTexture('DDR5 · 6000', { size: 120, weight: 600, spacing: 10, color: 'rgba(60,64,72,.9)' }), { transparent: true, rough: 0.4 }), 0.0112, -0.18, 0.1, Math.PI / 2, Math.PI / 2, 0);
  put(g, mesh(rbox(0.02, 0.58, 0.04, 0.008, 2), rgb), 0, 0, 0.172);
  return g;
}

// ---- placa de vídeo --------------------------------------------------------------------------------------
// Comprimento em x (suporte de vídeo em -x), altura em y, ventoinhas para +z. FX: centros das ventoinhas.
export const GPU_FANS = [-0.46, 0, 0.46];
export function gpuBody(rgb) {
  const M = materials();
  const g = new THREE.Group();
  const vents = Array.from({ length: 9 }, (_, i) => [0.018, 0.22, 0.009, 0.38 + i * 0.032, 0.02]);
  put(g, mesh(plate('gpuback', 1.44, 0.56, 0.012, 0.03, vents, 0.002), M.aluDark), 0, 0, -0.132);
  put(g, mesh(rbox(1.36, 0.5, 0.012, 0.003, 1), M.pcb2), 0, 0, -0.118);
  put(g, mesh(box(0.42, 0.028, 0.0125), M.gold), -0.3, -0.255, -0.118);
  put(g, mesh(rbox(0.5, 0.36, 0.008, 0.003, 1), M.nickel), -0.05, 0, -0.108);
  const fins = new THREE.InstancedMesh(box(0.003, 0.48, 0.13), M.alu, 88);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 88; i++) fins.setMatrixAt(i, m4.makeTranslation(-0.645 + i * 0.0148, 0, -0.04));
  g.add(fins);
  for (const [x, z] of [[-0.44, -0.075], [-0.16, -0.035], [0.12, -0.075], [0.4, -0.035]]) {
    g.add(mesh(tube([[x - 0.11, 0.2, z], [x - 0.07, 0.25, z], [x, 0.262, z], [x + 0.07, 0.25, z], [x + 0.11, 0.2, z]], 0.008, { seg: 36, rs: 10 }), M.nickel));
  }
  // carenagem com anéis nas ventoinhas, frisos e fita RGB
  put(g, mesh(slab(1.44, 0.56, 0.05, 0.05, { bevel: 0.012, seg: 5, holes: GPU_FANS.map((x) => [0.41, 0.41, 0.205, x, 0]) }), M.whiteMatte), 0, 0, 0.07);
  for (const x of GPU_FANS) put(g, mesh(torus(0.208, 0.006, 8, 96), M.aluDark), x, 0, 0.096);
  for (const x of [-0.23, 0.23]) put(g, mesh(rbox(0.012, 0.22, 0.004, 0.002, 1), M.aluDark), x, 0, 0.097);
  put(g, mesh(rbox(1.24, 0.026, 0.004, 0.002, 1), M.graphite), 0.02, -0.25, 0.097);
  put(g, mesh(rbox(0.9, 0.006, 0.005, 0.002, 1), rgb), 0.17, 0.25, 0.097);
  put(g, mesh(rbox(1.2, 0.005, 0.028, 0.002, 1), rgb), 0, 0.2805, 0.068);
  put(g, decal(0.24, 0.04, labelTexture('GAMING OC', { size: 120, weight: 600, spacing: 18, color: 'rgba(52,56,64,.88)' }), { transparent: true, rough: 0.4 }), -0.5, 0.25, 0.0962);
  // suporte de vídeo com as saídas (3 DisplayPort + HDMI) e ventilação
  put(g, mesh(rbox(0.014, 0.58, 0.17, 0.003, 1), M.steel), -0.735, 0, -0.035);
  for (const y of [-0.2, -0.1, 0.0, 0.1]) put(g, mesh(box(0.003, 0.07, 0.026), M.black), -0.743, y, -0.085);
  for (let i = 0; i < 8; i++) put(g, mesh(box(0.003, 0.014, 0.06), M.black), -0.743, -0.24 + i * 0.065, 0.0);
  put(g, mesh(rbox(0.1, 0.03, 0.045, 0.004, 1), M.blackMatte), 0.35, 0.275, -0.06);
  return g;
}

// ---- fonte -------------------------------------------------------------------------------------------------
// Origem no centro; traseira (tomada, chave, grade colmeia) em -x, lateral com etiqueta em +z.
export function powerSupply() {
  const M = materials();
  const g = new THREE.Group();
  g.add(mesh(rbox(0.78, 0.38, 0.72, 0.022, 3), M.blackMatte));
  const grille = mesh(plate('psugrille', 0.66, 0.32, 0.006, 0.01, hexField(-0.11, 0, 0.42, 0.29, 0.0125, 0.03), 0.0015), M.graphite);
  put(g, grille, -0.392, 0, 0, 0, -Math.PI / 2);
  put(g, mesh(rbox(0.01, 0.075, 0.1, 0.008, 1), M.blackGloss), -0.395, 0.05, 0.22);
  put(g, mesh(box(0.004, 0.055, 0.08), M.black), -0.4, 0.05, 0.22);
  for (const z of [0.2, 0.22, 0.24]) put(g, mesh(box(0.006, 0.006, 0.01), M.steel), -0.401, 0.06, z);
  put(g, mesh(rbox(0.012, 0.05, 0.034, 0.004, 1), M.blackGloss), -0.396, -0.07, 0.22);
  for (let i = 0; i < 10; i++) put(g, mesh(box(0.006, 0.05, 0.06), M.blackGloss), 0.392, i < 5 ? 0.07 : -0.05, -0.24 + (i % 5) * 0.12);
  put(g, decal(0.56, 0.2, labelTexture('850W', { size: 132, weight: 600, sub: '80 PLUS GOLD · FULL MODULAR', color: 'rgba(236,240,245,.9)' }), { transparent: true }), 0.02, 0, 0.3615);
  return g;
}
