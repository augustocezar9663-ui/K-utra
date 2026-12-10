// "Skins": materiais físicos compartilhados por todos os produtos + utilitários de geometria.
// Tudo é MeshPhysicalMaterial calibrado para o estúdio (studio.js). Os acabamentos de fábrica
// (pintura eletrostática, plástico texturizado, alumínio jateado, borracha, couro) entram por um
// mapa de micro relevo aplicado em projeção triplanar no espaço do objeto: a mesma densidade em
// qualquer peça, sem emendas e sem depender de UV. Placas de circuito usam projeção plana.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { finishTexture, weaveNormal, pcbMaps, rainbowTexture, glowSprite } from './textures.js';

let M = null;
const v2 = (s) => new THREE.Vector2(s, s);
// acabamento: tipo, repetições por unidade, relevo, variação de rugosidade, relevo no verniz
const fin = (m, kind, scale, normal, rough = 0.12, coat = 0) => { m.userData.finish = { kind, scale, normal, rough, coat }; return m; };

export function materials() {
  if (M) return M;
  const phys = (o) => new THREE.MeshPhysicalMaterial(o);
  const pcb = (seed, label) => {
    const t = pcbMaps(seed, label);
    const m = phys({ map: t.map, normalMap: t.normalMap, normalScale: v2(0.55), roughnessMap: t.orm, metalnessMap: t.orm, roughness: 1, metalness: 1, clearcoat: 0.3, clearcoatRoughness: 0.38 });
    m.userData.box = { scale: 0.9 };
    return m;
  };
  M = {
    // ---- metais: alumínio (escovado, jateado, anodizado escuro), titânio, aço, níquel, cobre, ouro
    alu: fin(phys({ color: 0xc9cdd2, metalness: 1, roughness: 0.3, anisotropy: 0.5 }), 'satin', 12, 0.03),
    aluBlast: fin(phys({ color: 0xbfc3c8, metalness: 1, roughness: 0.4 }), 'blast', 9, 0.07, 0.14),
    aluDark: fin(phys({ color: 0x4e5157, metalness: 1, roughness: 0.4 }), 'blast', 9, 0.07, 0.14),
    titanium: fin(phys({ color: 0xa6a198, metalness: 1, roughness: 0.25, anisotropy: 0.45 }), 'satin', 16, 0.03),
    chrome: phys({ color: 0xf2f3f5, metalness: 1, roughness: 0.05 }),
    steel: fin(phys({ color: 0xc9cdd2, metalness: 1, roughness: 0.3, anisotropy: 0.7 }), 'satin', 16, 0.03),
    nickel: phys({ color: 0xcfd2d6, metalness: 1, roughness: 0.16 }),
    gunmetal: fin(phys({ color: 0x303237, metalness: 1, roughness: 0.42 }), 'blast', 9, 0.07, 0.14),
    copper: phys({ color: 0xd3875b, metalness: 1, roughness: 0.25 }),
    gold: phys({ color: 0xe6bc68, metalness: 1, roughness: 0.22 }),
    // ---- tintas e plásticos
    paint: fin(phys({ color: 0xe4e5e7, roughness: 0.36, clearcoat: 0.35, clearcoatRoughness: 0.18 }), 'peel', 11, 0.028, 0.1, 1.0),
    whiteMatte: fin(phys({ color: 0xe2e3e5, roughness: 0.44, sheen: 0.12, sheenRoughness: 0.6, sheenColor: 0xffffff }), 'satin', 6, 0.035, 0.15),
    whiteGloss: phys({ color: 0xedeff1, roughness: 0.14, clearcoat: 0.9, clearcoatRoughness: 0.05 }),
    blackGloss: phys({ color: 0x060607, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.03 }),
    blackMatte: fin(phys({ color: 0x111215, roughness: 0.56, sheen: 0.3, sheenRoughness: 0.6, sheenColor: 0x2b3038 }), 'grain', 5, 0.07, 0.18),
    graphite: fin(phys({ color: 0x1b1c20, roughness: 0.42, metalness: 0.15, clearcoat: 0.3, clearcoatRoughness: 0.32 }), 'grain', 5, 0.05, 0.15),
    rubber: fin(phys({ color: 0x131416, roughness: 0.84, sheen: 0.4, sheenRoughness: 0.7, sheenColor: 0x30343b }), 'rubber', 6, 0.14, 0.15),
    // ---- tecido, couro e silicone
    fabric: phys({ color: 0x16181c, roughness: 0.96, sheen: 1, sheenRoughness: 0.42, sheenColor: 0x5d6678, normalMap: weaveNormal(), normalScale: v2(0.8) }),
    leather: fin(phys({ color: 0x0e0f11, roughness: 0.5, sheen: 0.5, sheenRoughness: 0.5, sheenColor: 0x4a4f59, clearcoat: 0.28, clearcoatRoughness: 0.42 }), 'leather', 7, 0.22, 0.2, 0.5),
    silicone: fin(phys({ color: 0xff5a10, roughness: 0.46, sheen: 0.75, sheenRoughness: 0.42, sheenColor: 0xffa46b, clearcoat: 0.12, clearcoatRoughness: 0.4 }), 'satin', 10, 0.05, 0.15),
    // ---- vidro
    frostViolet: fin(phys({ color: 0x4a3c8c, roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.22 }), 'blast', 14, 0.035, 0.18),
    glassBody: phys({ color: 0x8c9fb2, roughness: 0.1, metalness: 0, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }),
    // só os reflexos (mistura aditiva): vidro de cobertura sobre as telas
    glassShine: phys({ color: 0x000000, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.4, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    lens: phys({ color: 0x000000, roughness: 0.05, metalness: 0, envMapIntensity: 0.55, iridescence: 0.45, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 420] }),
    // ---- eletrônica
    pcb: pcb(7),
    pcb2: pcb(19, 'GPU 4.0'),
    chip: fin(phys({ color: 0x131417, roughness: 0.34, clearcoat: 0.3, clearcoatRoughness: 0.3 }), 'grain', 12, 0.05, 0.15),
    ferrite: fin(phys({ color: 0x2b2c30, metalness: 0.35, roughness: 0.58 }), 'blast', 24, 0.1, 0.2),
    // ---- luz (fora do tone mapping para "estourar" como LED de verdade)
    ledBlue: new THREE.MeshBasicMaterial({ color: 0x3d8bff, toneMapped: false }),
    ledCyan: new THREE.MeshBasicMaterial({ color: 0x2fd6ff, toneMapped: false }),
    ledWhite: new THREE.MeshBasicMaterial({ color: 0xe9f4ff, toneMapped: false }),
    ledGreen: new THREE.MeshBasicMaterial({ color: 0x45f08a, toneMapped: false }),
    ledRed: new THREE.MeshBasicMaterial({ color: 0xff3b46, toneMapped: false }),
    black: new THREE.MeshBasicMaterial({ color: 0x000000 }),
  };
  return M;
}

// ---------- RGB sincronizado ----------------------------------------------------------------------
// Como o modo "onda arco-íris" dos fabricantes: a cor depende da posição da peça no produto,
// então ventoinhas, memórias e fitas formam uma onda única que atravessa tudo.
const RGB = { shift: { value: 0 } };
export function tickMaterials(t) {
  RGB.shift.value = -(t * 0.07) % 1;
}
// difusor RGB: plástico leitoso quando desligado, arco-íris animado quando ligado
export function rgbMaterial({ scale = 0.42, dir = [0.3, 1, 0.15] } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xd9dce3, roughness: 0.42, emissive: 0xffffff, emissiveMap: rainbowTexture(), emissiveIntensity: 0, toneMapped: false });
  m.userData.rgb = { scale, dir };
  m.rgbFrame = new THREE.Matrix4(); // espaço do produto (atualizado no tick do modelo)
  return m;
}
export function setRGB(m, on) {
  m.emissiveIntensity = on * 1.35;
  m.color.setScalar(0.6 * (1 - on) + 0.04 * on);
}
// prende a onda ao produto (e não ao mundo): chame no tick com a raiz do modelo
export function syncRGB(m, root) {
  m.rgbFrame.copy(root.matrixWorld).invert();
}

// ---------- shader dos acabamentos ----------------------------------------------------------------
const VERT_HEAD = {
  F: 'varying vec3 vFinP;\nvarying vec3 vFinN;\nvarying vec3 vFinBX;\nvarying vec3 vFinBY;\nvarying vec3 vFinBZ;',
  R: 'uniform mat4 rgbFrame;\nvarying vec3 vRgbP;',
  B: 'uniform float boxScale;',
};
const VERT_BODY = {
  F: `#ifdef USE_INSTANCING
	vFinP = ( instanceMatrix * vec4( transformed, 1.0 ) ).xyz;
	vFinN = mat3( instanceMatrix ) * objectNormal;
#else
	vFinP = transformed;
	vFinN = objectNormal;
#endif
	vFinBX = normalMatrix * vec3( 1.0, 0.0, 0.0 );
	vFinBY = normalMatrix * vec3( 0.0, 1.0, 0.0 );
	vFinBZ = normalMatrix * vec3( 0.0, 0.0, 1.0 );`,
  R: `#ifdef USE_INSTANCING
	vRgbP = ( rgbFrame * modelMatrix * instanceMatrix * vec4( transformed, 1.0 ) ).xyz;
#else
	vRgbP = ( rgbFrame * modelMatrix * vec4( transformed, 1.0 ) ).xyz;
#endif`,
  B: `vec3 bxA = abs( objectNormal );
	vec3 bxP = position * boxScale;
	vec2 bxUv = ( bxA.x >= bxA.y && bxA.x >= bxA.z ) ? bxP.zy : ( ( bxA.y >= bxA.z ) ? bxP.xz : bxP.xy );
#ifdef USE_MAP
	vMapUv = bxUv;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = bxUv;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = bxUv;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = bxUv;
#endif`,
};
const FRAG_F_HEAD = `uniform sampler2D finMap;
uniform float finScale;
uniform float finNormal;
uniform float finRough;
uniform float finCoat;
varying vec3 vFinP;
varying vec3 vFinN;
varying vec3 vFinBX;
varying vec3 vFinBY;
varying vec3 vFinBZ;`;
const FRAG_F_ROUGH = `#include <roughnessmap_fragment>
	vec3 finW = pow( abs( normalize( vFinN ) ), vec3( 4.0 ) );
	finW /= ( finW.x + finW.y + finW.z );
	vec4 finTX = texture2D( finMap, vFinP.zy * finScale );
	vec4 finTY = texture2D( finMap, vFinP.xz * finScale );
	vec4 finTZ = texture2D( finMap, vFinP.xy * finScale );
	float finR = finTX.b * finW.x + finTY.b * finW.y + finTZ.b * finW.z;
	roughnessFactor = clamp( roughnessFactor * ( 1.0 + ( finR - 0.5 ) * 2.0 * finRough ), 0.03, 1.0 );
	vec2 finGX = finTX.rg * 2.0 - 1.0, finGY = finTY.rg * 2.0 - 1.0, finGZ = finTZ.rg * 2.0 - 1.0;
	vec3 finD = ( vec3( 0.0, finGX.y, finGX.x ) * finW.x + vec3( finGY.x, 0.0, finGY.y ) * finW.y + vec3( finGZ.x, finGZ.y, 0.0 ) * finW.z ) * finNormal;
	vec3 finV = finD.x * vFinBX + finD.y * vFinBY + finD.z * vFinBZ;`;

// instala os shaders extras de um material (acabamento, RGB, projeção plana) — idempotente.
// Os parâmetros ficam em userData, então clones (material.clone()) também recebem.
export function plug(m) {
  if (!m || m.__plugged) return m;
  const f = m.userData.finish, rgb = m.userData.rgb, box = m.userData.box;
  if (!f && !rgb && !box) return m;
  m.__plugged = true;
  const flags = `${f ? 'F' : ''}${rgb ? 'R' : ''}${box ? 'B' : ''}`;
  m.customProgramCacheKey = () => `plug-${flags}`;
  m.onBeforeCompile = (s) => {
    let vh = '', vb = '';
    for (const k of flags) { vh += VERT_HEAD[k] + '\n'; vb += VERT_BODY[k] + '\n'; }
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${vh}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${vb}`);
    let fs = s.fragmentShader;
    if (f) {
      Object.assign(s.uniforms, {
        finMap: { value: finishTexture(f.kind) }, finScale: { value: f.scale },
        finNormal: { value: f.normal }, finRough: { value: f.rough }, finCoat: { value: f.coat },
      });
      fs = fs.replace('#include <common>', `#include <common>\n${FRAG_F_HEAD}`)
        .replace('#include <roughnessmap_fragment>', FRAG_F_ROUGH)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n\tnormal = normalize( normal + finV );')
        .replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>\n#ifdef USE_CLEARCOAT\n\tclearcoatNormal = normalize( clearcoatNormal + finV * finCoat );\n#endif');
    }
    if (rgb) {
      Object.assign(s.uniforms, {
        rgbFrame: { value: m.rgbFrame || (m.rgbFrame = new THREE.Matrix4()) }, rgbShift: RGB.shift,
        rgbScale: { value: rgb.scale }, rgbDir: { value: new THREE.Vector3(...rgb.dir).normalize() },
      });
      fs = fs.replace('#include <common>', '#include <common>\nuniform float rgbShift;\nuniform float rgbScale;\nuniform vec3 rgbDir;\nvarying vec3 vRgbP;')
        .replace('#include <emissivemap_fragment>', `#ifdef USE_EMISSIVEMAP
	totalEmissiveRadiance *= texture2D( emissiveMap, vec2( dot( vRgbP, rgbDir ) * rgbScale + rgbShift, 0.5 ) ).rgb;
#endif`);
    }
    if (box) s.uniforms.boxScale = { value: box.scale };
    s.fragmentShader = fs;
  };
  return m;
}

// prepara um modelo pronto: shaders extras + quem projeta e quem recebe sombra
// (vidros, brilhos e luzes não projetam; peças com userData.noCast também não)
export function ready(root) {
  root.traverse((o) => {
    if (!o.material) return;
    const list = Array.isArray(o.material) ? o.material : [o.material];
    list.forEach(plug);
    if (!o.isMesh) return;
    const m = list[0];
    const lit = m.blending === THREE.NormalBlending && !m.isMeshBasicMaterial;
    o.castShadow = lit && !m.transparent && !o.userData.noCast;
    o.receiveShadow = lit && (!m.transparent || m.opacity >= 0.5) && !o.userData.noReceive;
  });
  return root;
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
// UV do ExtrudeGeometry vem em unidades do mundo: normaliza para 0..1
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
// tubo por pontos (cabos, alças, heat pipes)
export function tube(points, r, { seg = 48, rs = 12, closed = false } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))), closed, 'centripetal');
  return new THREE.TubeGeometry(curve, seg, r, rs, closed);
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
// back: recua o brilho para trás da peça, na direção oposta à câmera (fração do tamanho do
// brilho). Um sprite grande no centro do produto cortaria a peça e lavaria a tela de branco.
const _gp = new THREE.Vector3(), _gc = new THREE.Vector3();
export function glow(color, size = 1, opacity = 0.6, { back = 0 } = {}) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  s.scale.setScalar(size);
  if (back) {
    // a matriz do mundo é recalculada a cada render: o recuo não se acumula
    s.onBeforeRender = (renderer, scene, camera) => {
      const e = s.matrixWorld.elements;
      _gp.set(e[12], e[13], e[14]);
      _gc.setFromMatrixPosition(camera.matrixWorld).sub(_gp).normalize().multiplyScalar(-back * Math.hypot(e[0], e[1], e[2]));
      e[12] += _gc.x; e[13] += _gc.y; e[14] += _gc.z;
    };
  }
  return s;
}

// ---------- junção de malhas ------------------------------------------------------------------------
// Muitos detalhes, poucas chamadas de desenho: as malhas estáticas de um grupo são unidas por
// material (a posição de cada uma fica gravada nos vértices). Grupos com userData.live (peças que
// giram/animam) ficam de fora.
function flip(g) {
  const p = g.attributes.position.array, n = g.attributes.normal?.array, uv = g.attributes.uv?.array;
  for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; }
  if (n) for (let i = 0; i < n.length; i += 9) for (let k = 0; k < 3; k++) { const t = n[i + 3 + k]; n[i + 3 + k] = n[i + 6 + k]; n[i + 6 + k] = t; }
  if (uv) for (let i = 0; i < uv.length; i += 6) for (let k = 0; k < 2; k++) { const t = uv[i + 2 + k]; uv[i + 2 + k] = uv[i + 4 + k]; uv[i + 4 + k] = t; }
}
export function mergeGeometries(list) {
  let n = 0;
  for (const g of list) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of list) {
    const c = g.attributes.position.count;
    if (!g.attributes.normal) g.computeVertexNormals();
    pos.set(g.attributes.position.array.subarray(0, c * 3), o * 3);
    nor.set(g.attributes.normal.array.subarray(0, c * 3), o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array.subarray(0, c * 2), o * 2);
    o += c;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return out;
}
export function bake(group) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const buckets = new Map(), done = [], m4 = new THREE.Matrix4();
  group.traverse((o) => {
    if (o === group || !o.isMesh || o.isInstancedMesh || o.children.length || Array.isArray(o.material) || o.material.transparent || o.userData.live || o.renderOrder) return;
    for (let p = o.parent; p && p !== group; p = p.parent) if (p.userData.live) return;
    m4.multiplyMatrices(inv, o.matrixWorld);
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(m4);
    if (m4.determinant() < 0) flip(g);
    const key = o.material;
    if (!buckets.has(key)) buckets.set(key, { geos: [], flags: o.userData });
    buckets.get(key).geos.push(g);
    done.push(o);
  });
  for (const o of done) o.removeFromParent();
  for (const [mat, { geos, flags }] of buckets) {
    const m = new THREE.Mesh(mergeGeometries(geos), mat);
    if (flags.noCast) m.userData.noCast = true;
    group.add(m);
  }
  // grupos que ficaram vazios saem da cena
  const empty = [];
  group.traverse((o) => { if (o !== group && o.type === 'Group' && !o.children.length && !o.userData.live) empty.push(o); });
  for (const o of empty) o.removeFromParent();
  return group;
}

// ---------- luz ----------------------------------------------------------------------------------------
const Q = { shadowMap: 2048 };
export function setQuality(q) { Object.assign(Q, q); }
// sombra suave de uma luz (direcional: caixa de ±size em volta do alvo; spot: cone da própria luz)
export function shadowLight(light, { size = 2, radius = 3, bias = -0.0003, normalBias = 0.01, map = Q.shadowMap } = {}) {
  if (!map) return light;
  light.castShadow = true;
  const s = light.shadow;
  s.mapSize.set(map, map);
  s.radius = radius; s.bias = bias; s.normalBias = normalBias;
  const c = s.camera, d = light.position.length();
  if (c.isOrthographicCamera) { c.left = c.bottom = -size; c.right = c.top = size; }
  c.near = Math.max(0.1, d - size * 2.5); c.far = d + size * 3;
  c.updateProjectionMatrix();
  return light;
}
export function fitShadow(light, size) {
  if (!light.castShadow) return;
  const c = light.shadow.camera, d = light.position.length();
  c.left = c.bottom = -size; c.right = c.top = size;
  c.near = Math.max(0.1, d - size * 2.5); c.far = d + size * 3;
  c.updateProjectionMatrix();
}

// Luzes de estúdio padrão (o mapa de ambiente faz a maior parte) + recortes nas cores da marca.
// shadow: { size } liga a sombra da luz principal (caixa ±size em volta do produto).
export function studioLights(scene, { key = 2.2, rim = 3.0, fill = 0.35, blue = 0, violet = 0, keyPos = [-4, 6, 5], rimPos = [5, 3, -6], shadow = null } = {}) {
  const k = new THREE.DirectionalLight(0xfff6ee, key); k.position.set(...keyPos);
  const r = new THREE.DirectionalLight(0xdfeaff, rim); r.position.set(...rimPos);
  const f = new THREE.HemisphereLight(0xc8d6f0, 0x07080c, fill);
  scene.add(k, r, f);
  if (shadow) shadowLight(k, shadow);
  const out = { key: k, rim: r, fill: f };
  if (blue) { const b = new THREE.DirectionalLight(0x3d7bff, blue); b.position.set(-6, 1.5, -4); scene.add(b); out.blue = b; }
  if (violet) { const v = new THREE.DirectionalLight(0x9b5cff, violet); v.position.set(6, -1, 3); scene.add(v); out.violet = v; }
  return out;
}
