// Materiais compartilhados entre todas as cenas + utilitários de geometria.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { pcbTexture, chipTexture, genevaTexture } from './textures.js';

let M = null;

export function materials() {
  if (M) return M;
  const phys = (o) => new THREE.MeshPhysicalMaterial(o);
  const std = (o) => new THREE.MeshStandardMaterial(o);
  M = {
    // Vidro em duas camadas: corpo levemente tingido + brilho aditivo (só reflexos)
    glassBody: phys({ color: 0xaec6dc, roughness: 0.18, metalness: 0, transparent: true, opacity: 0.075, depthWrite: false, side: THREE.DoubleSide }),
    glassShine: phys({ color: 0x000000, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 3.2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    crystalShine: phys({ color: 0x000000, roughness: 0.03, metalness: 0, envMapIntensity: 1.15, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    glassShineSoft: phys({ color: 0x000000, roughness: 0.12, metalness: 0, envMapIntensity: 1.6, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide }),
    ceramic: phys({ color: 0x0b0c0e, roughness: 0.28, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.25 }),
    ceramicMatte: phys({ color: 0x0d0e10, roughness: 0.55, metalness: 0.1, clearcoat: 0.3, clearcoatRoughness: 0.5 }),
    titanium: std({ color: 0x2b2e33, roughness: 0.34, metalness: 1, envMapIntensity: 1.2 }),
    steel: std({ color: 0xd6dade, roughness: 0.14, metalness: 1, envMapIntensity: 1.35 }),
    brushed: std({ color: 0x9da2a8, roughness: 0.38, metalness: 1 }),
    darkMetal: std({ color: 0x17191c, roughness: 0.42, metalness: 0.85 }),
    black: std({ color: 0x0a0b0c, roughness: 0.6, metalness: 0.2 }),
    rubber: std({ color: 0x111214, roughness: 0.82, metalness: 0 }),
    orange: phys({ color: 0xff5a1f, roughness: 0.32, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.25, emissive: 0x3a0e00, emissiveIntensity: 0.6 }),
    red: phys({ color: 0xe3262f, roughness: 0.3, metalness: 0.1, clearcoat: 0.5, emissive: 0x3a0306, emissiveIntensity: 0.6 }),
    lume: std({ color: 0xf2f4f6, roughness: 0.35, metalness: 0, emissive: 0x8fa7a0, emissiveIntensity: 0.18 }),
    lensGlass: phys({ color: 0x05070c, roughness: 0.02, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.4, iridescence: 0.8, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 420] }),
    ledOrange: new THREE.MeshBasicMaterial({ color: 0xff7a3d, toneMapped: false }),
    ledWhite: new THREE.MeshBasicMaterial({ color: 0xdff3ff, toneMapped: false }),
    ruby: phys({ color: 0xa3101c, roughness: 0.1, metalness: 0, clearcoat: 1, emissive: 0x30000a }),
    gold: std({ color: 0xc9a465, roughness: 0.25, metalness: 1 }),
  };
  M.pcb = std({ map: pcbTexture(7), roughness: 0.55, metalness: 0.35 });
  M.pcb2 = std({ map: pcbTexture(21, 'IO · REV C'), roughness: 0.55, metalness: 0.35 });
  M.chip = phys({ map: chipTexture('N1', 'EDGE AI'), roughness: 0.3, metalness: 0.4, clearcoat: 0.7 });
  M.chipVision = phys({ map: chipTexture('V2', 'VISION'), roughness: 0.3, metalness: 0.4, clearcoat: 0.7 });
  M.chipMotion = phys({ map: chipTexture('M4', 'MOTION'), roughness: 0.3, metalness: 0.4, clearcoat: 0.7 });
  M.plate = std({ map: genevaTexture(), color: 0x7d8189, roughness: 0.32, metalness: 1 });
  M.strap = phys({ color: 0x0e0f11, roughness: 0.62, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.55, sheen: 0.4, sheenRoughness: 0.8, sheenColor: 0x30343a });
  M.chipSide = M.darkMetal;
  return M;
}

// --- geometria -------------------------------------------------------------
const cache = new Map();
export function rbox(w, h, d, r = 0.06, seg = 4) {
  const k = `rb${w}|${h}|${d}|${r}|${seg}`;
  if (!cache.has(k)) cache.set(k, new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) * 0.999));
  return cache.get(k);
}
export function cyl(rt, rb, h, seg = 32, open = false) {
  const k = `cy${rt}|${rb}|${h}|${seg}|${open}`;
  if (!cache.has(k)) cache.set(k, new THREE.CylinderGeometry(rt, rb, h, seg, 1, open));
  return cache.get(k);
}
export function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

// Casca de vidro "espessa": externa + interna, ambas com reflexo.
// Simula acrílico grosso com bordas que brilham.
export function glassShell(w, h, d, r = 0.14, { wall = 0.07, seg = 5 } = {}) {
  const Mt = materials();
  const g = new THREE.Group();
  const outer = rbox(w, h, d, r, seg);
  const inner = rbox(w - wall * 2, h - wall * 2, d - wall * 2, Math.max(0.02, r - wall), seg);
  const body = new THREE.Mesh(outer, Mt.glassBody);
  const s1 = new THREE.Mesh(outer, Mt.glassShine);
  const s2 = new THREE.Mesh(inner, Mt.glassShineSoft);
  body.renderOrder = 5; s2.renderOrder = 6; s1.renderOrder = 7;
  g.add(body, s2, s1);
  g.userData.glass = true;
  return g;
}

// Disco de vidro (cristal de safira, lentes)
export function glassDisc(radius, thick, seg = 64, { soft = false } = {}) {
  const Mt = materials();
  const geo = new THREE.CylinderGeometry(radius, radius, thick, seg);
  geo.rotateX(Math.PI / 2);
  const g = new THREE.Group();
  const body = new THREE.Mesh(geo, Mt.glassBody);
  const sh = new THREE.Mesh(geo, soft ? Mt.crystalShine : Mt.glassShine);
  body.renderOrder = 5; sh.renderOrder = 7;
  g.add(body, sh);
  return g;
}

// Luzes de estúdio padrão (o mapa de ambiente faz a maior parte)
export function studioLights(scene, { key = 2.2, rim = 3.0, fill = 0.35, keyPos = [-4, 6, 5], rimPos = [5, 3, -6] } = {}) {
  const k = new THREE.DirectionalLight(0xffffff, key); k.position.set(...keyPos);
  const r = new THREE.DirectionalLight(0xcfe3ff, rim); r.position.set(...rimPos);
  const f = new THREE.HemisphereLight(0xc8d6e6, 0x050608, fill);
  scene.add(k, r, f);
  return { key: k, rim: r, fill: f };
}
