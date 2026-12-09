// "Skins": materiais físicos compartilhados por todos os produtos + utilitários de geometria.
// Tudo é MeshPhysicalMaterial calibrado para o estúdio (studio.js): metal escovado
// anisotrópico, vidro com verniz, plástico soft-touch com micro textura, tecido com
// sheen, couro com grão, silicone, placas de circuito e RGB animado.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { noiseNormal, weaveNormal, grainNormal, pcbTexture, rainbowTexture, glowSprite } from './textures.js';

let M = null;
const v2 = (s) => new THREE.Vector2(s, s);

export function materials() {
  if (M) return M;
  const phys = (o) => new THREE.MeshPhysicalMaterial(o);
  const micro = noiseNormal({ periods: [24, 48, 96], strength: 2.4, seed: 3, repeat: [3, 3] });
  const fine = noiseNormal({ periods: [64, 128], weights: [0.6, 0.4], strength: 1.6, seed: 9, repeat: [4, 4] });
  const rubberN = noiseNormal({ periods: [32, 64, 128], strength: 4, seed: 13, repeat: [4, 4] });
  M = {
    // ---- metais (anodizado, titânio, aço escovado, cobre dos heat pipes, ouro dos contatos)
    alu: phys({ color: 0xc4c8ce, metalness: 1, roughness: 0.38, anisotropy: 0.55 }),
    aluDark: phys({ color: 0x4b4e55, metalness: 1, roughness: 0.34, anisotropy: 0.5 }),
    titanium: phys({ color: 0xaaa59c, metalness: 1, roughness: 0.22, anisotropy: 0.4 }),
    chrome: phys({ color: 0xf0f2f5, metalness: 1, roughness: 0.06 }),
    steel: phys({ color: 0xcfd3d8, metalness: 1, roughness: 0.28, anisotropy: 0.8 }),
    gunmetal: phys({ color: 0x2d2f34, metalness: 1, roughness: 0.4, anisotropy: 0.3 }),
    copper: phys({ color: 0xd88d5d, metalness: 1, roughness: 0.24 }),
    gold: phys({ color: 0xe3bb69, metalness: 1, roughness: 0.2 }),
    // ---- plásticos
    blackGloss: phys({ color: 0x050506, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04 }),
    blackMatte: phys({ color: 0x101114, roughness: 0.58, sheen: 0.3, sheenRoughness: 0.6, sheenColor: 0x2b3038, normalMap: micro, normalScale: v2(0.22) }),
    graphite: phys({ color: 0x1b1c20, roughness: 0.42, metalness: 0.15, clearcoat: 0.35, clearcoatRoughness: 0.3, normalMap: micro, normalScale: v2(0.15) }),
    whiteMatte: phys({ color: 0xdfe1e5, roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.4, normalMap: micro, normalScale: v2(0.18) }),
    whiteGloss: phys({ color: 0xeceef1, roughness: 0.18, clearcoat: 0.8, clearcoatRoughness: 0.06 }),
    rubber: phys({ color: 0x121315, roughness: 0.86, sheen: 0.4, sheenRoughness: 0.7, sheenColor: 0x30343b, normalMap: rubberN, normalScale: v2(0.35) }),
    // ---- tecido, couro e silicone
    fabric: phys({ color: 0x16181c, roughness: 0.96, sheen: 1, sheenRoughness: 0.42, sheenColor: 0x5d6678, normalMap: weaveNormal(), normalScale: v2(0.8) }),
    leather: phys({ color: 0x0e0f11, roughness: 0.5, sheen: 0.5, sheenRoughness: 0.5, sheenColor: 0x4a4f59, clearcoat: 0.28, clearcoatRoughness: 0.42, normalMap: grainNormal(), normalScale: v2(0.6) }),
    silicone: phys({ color: 0xff5a10, roughness: 0.48, sheen: 0.75, sheenRoughness: 0.42, sheenColor: 0xffa46b, clearcoat: 0.12, clearcoatRoughness: 0.4, normalMap: micro, normalScale: v2(0.16) }),
    // ---- vidro
    frostViolet: phys({ color: 0x4a3c8c, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.26, normalMap: fine, normalScale: v2(0.05) }),
    glassBody: phys({ color: 0x9fb4cc, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }),
    // só os reflexos (mistura aditiva): vidro de cobertura sobre as telas
    glassShine: phys({ color: 0x000000, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.4, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    lens: phys({ color: 0x000000, roughness: 0.05, metalness: 0, envMapIntensity: 0.55, iridescence: 0.45, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 420] }),
    // ---- eletrônica
    pcb: phys({ map: pcbTexture(7), roughness: 0.42, metalness: 0.15, clearcoat: 0.55, clearcoatRoughness: 0.2 }),
    pcb2: phys({ map: pcbTexture(19, 'GPU 4.0'), roughness: 0.42, metalness: 0.15, clearcoat: 0.55, clearcoatRoughness: 0.2 }),
    chip: phys({ color: 0x141518, roughness: 0.32, clearcoat: 0.35, clearcoatRoughness: 0.3 }),
    // ---- luz (fora do tone mapping para "estourar" como LED de verdade)
    rgb: new THREE.MeshBasicMaterial({ map: rainbowTexture(), toneMapped: false }),
    ledBlue: new THREE.MeshBasicMaterial({ color: 0x3d8bff, toneMapped: false }),
    ledCyan: new THREE.MeshBasicMaterial({ color: 0x2fd6ff, toneMapped: false }),
    ledWhite: new THREE.MeshBasicMaterial({ color: 0xe9f4ff, toneMapped: false }),
    ledGreen: new THREE.MeshBasicMaterial({ color: 0x45f08a, toneMapped: false }),
    ledRed: new THREE.MeshBasicMaterial({ color: 0xff3b46, toneMapped: false }),
    black: new THREE.MeshBasicMaterial({ color: 0x000000 }),
  };
  return M;
}

// RGB em sincronia: todas as peças compartilham a mesma textura de arco-íris
export function tickMaterials(t) {
  rainbowTexture().offset.x = -(t * 0.07) % 1;
}

// difusor RGB: plástico leitoso quando desligado, arco-íris animado quando ligado
export function rgbMaterial() {
  return new THREE.MeshPhysicalMaterial({ color: 0xd9dce3, roughness: 0.42, emissive: 0xffffff, emissiveMap: rainbowTexture(), emissiveIntensity: 0, toneMapped: false });
}
export function setRGB(m, on) {
  m.emissiveIntensity = on * 1.35;
  m.color.setScalar(0.6 * (1 - on) + 0.04 * on);
}

// tela ligada: emissiva por baixo de um verniz brilhante (reflete o estúdio)
export function screenMaterial(map, { intensity = 1.15 } = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: 0x000000, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: intensity,
    roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03,
  });
}

// --- geometria -------------------------------------------------------------
const cache = new Map();
const memo = (k, make) => { if (!cache.has(k)) cache.set(k, make()); return cache.get(k); };
export function rbox(w, h, d, r = 0.06, seg = 4) {
  return memo(`rb${w}|${h}|${d}|${r}|${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) * 0.999));
}
export function cyl(rt, rb, h, seg = 32, open = false) {
  return memo(`cy${rt}|${rb}|${h}|${seg}|${open}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open));
}
export function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}
export function roundRect(w, h, r, x = 0, y = 0) {
  const s = new THREE.Shape();
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x - w / 2 + r, y - h / 2);
  s.lineTo(x + w / 2 - r, y - h / 2); s.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h / 2 + r);
  s.lineTo(x + w / 2, y + h / 2 - r); s.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2 - r, y + h / 2);
  s.lineTo(x - w / 2 + r, y + h / 2); s.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2, y + h / 2 - r);
  s.lineTo(x - w / 2, y - h / 2 + r); s.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2 + r, y - h / 2);
  return s;
}
// placa (w×h) extrudada em z com bordas arredondadas; centralizada
export function slab(w, h, depth, r, { bevel = 0, seg = 6, holes = [] } = {}) {
  return memo(`sl${w}|${h}|${depth}|${r}|${bevel}|${seg}|${holes.flat().join(',')}`, () => {
    const s = roundRect(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel));
    for (const [hw, hh, hr, hx = 0, hy = 0] of holes) s.holes.push(roundRect(hw, hh, hr, hx, hy));
    const g = new THREE.ExtrudeGeometry(s, {
      depth: Math.max(0.0001, depth - bevel * 2), curveSegments: seg * 2,
      bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: Math.max(2, seg >> 1),
    });
    g.translate(0, 0, -(depth - bevel * 2) / 2);
    normalizeUV(g);
    return g;
  });
}
// UV do ExtrudeGeometry vem em unidades do mundo: normaliza para 0..1 (micro texturas uniformes)
export function normalizeUV(g) {
  g.computeBoundingBox();
  const b = g.boundingBox, uv = g.attributes.uv;
  const s = 1 / Math.max(b.max.x - b.min.x, b.max.y - b.min.y, 1e-6);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * s, uv.getY(i) * s);
  return g;
}
// superfície plana de cantos arredondados com UV 0..1 (telas, adesivos)
export function flatRound(w, h, r, seg = 8) {
  return memo(`fr${w}|${h}|${r}|${seg}`, () => {
    const g = new THREE.ShapeGeometry(roundRect(w, h, r), seg);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    return g;
  });
}
// adesivo/etiqueta: plano com textura, levemente acima da superfície
export function decal(w, h, map, { rough = 0.5, metal = 0, transparent = false, opacity = 1 } = {}) {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map, roughness: rough, metalness: metal, transparent, opacity, depthWrite: !transparent }));
}
export function lathe(points, seg = 64) {
  return memo(`la${points.flat().join(',')}|${seg}`, () => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), seg));
}
export function torus(r, tube, rs = 16, ts = 64, arc = Math.PI * 2) {
  return memo(`to${r}|${tube}|${rs}|${ts}|${arc}`, () => new THREE.TorusGeometry(r, tube, rs, ts, arc));
}
// dobra uma geometria em arco: o eixo y vira ângulo num círculo de raio R (plano yz)
export function bend(geo, R) {
  const g = geo.clone(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), z = p.getZ(i), a = y / R, rr = R - z;
    p.setXYZ(i, p.getX(i), Math.sin(a) * rr, R - Math.cos(a) * rr);
  }
  g.computeVertexNormals();
  return g;
}
// halo de luz (sprite aditivo) — o "bloom" barato das peças RGB e LEDs
export function glow(color, size = 1, opacity = 0.6) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  s.scale.setScalar(size);
  return s;
}

// Luzes de estúdio padrão (o mapa de ambiente faz a maior parte) + recortes nas cores da marca
export function studioLights(scene, { key = 2.2, rim = 3.0, fill = 0.35, blue = 0, violet = 0, keyPos = [-4, 6, 5], rimPos = [5, 3, -6] } = {}) {
  const k = new THREE.DirectionalLight(0xfff6ee, key); k.position.set(...keyPos);
  const r = new THREE.DirectionalLight(0xdfeaff, rim); r.position.set(...rimPos);
  const f = new THREE.HemisphereLight(0xc8d6f0, 0x07080c, fill);
  scene.add(k, r, f);
  const out = { key: k, rim: r, fill: f };
  if (blue) { const b = new THREE.DirectionalLight(0x3d7bff, blue); b.position.set(-6, 1.5, -4); scene.add(b); out.blue = b; }
  if (violet) { const v = new THREE.DirectionalLight(0x9b5cff, violet); v.position.set(6, -1, 3); scene.add(v); out.violet = v; }
  return out;
}
