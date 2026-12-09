// CHRONO-01 — cronógrafo em cerâmica preta com mostrador esqueletizado,
// mecanismo visível na frente e no fundo de safira. Modelado com primitivas,
// em peças separadas para a animação de montagem no estilo do vídeo.
// Eixos: mostrador olha para +Z, 12h = +Y, coroa = +X.
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, glassDisc } from '../materials.js';
import { dialTexture, flangeTexture, casebackTexture } from '../textures.js';
import { Assembly } from '../assembly.js';

const TAU = Math.PI * 2;

function lathe(profile, seg = 96) {
  const g = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), seg);
  g.rotateX(Math.PI / 2);
  return g;
}
function extrude(shape, depth) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 });
  g.translate(0, 0, -depth / 2);
  return g;
}
function sector(path, r0, r1, a0, a1) {
  path.moveTo(Math.cos(a0) * r1, Math.sin(a0) * r1);
  path.absarc(0, 0, r1, a0, a1, false);
  path.lineTo(Math.cos(a1) * r0, Math.sin(a1) * r0);
  path.absarc(0, 0, r0, a1, a0, true);
  path.closePath();
  return path;
}
function gearGeo(teeth, rOut, depth, spokes = 4) {
  const rRoot = rOut * 0.9, s = new THREE.Shape(), step = TAU / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    [[a, rRoot], [a + step * 0.2, rOut], [a + step * 0.5, rOut], [a + step * 0.7, rRoot]].forEach(([ang, r], j) => {
      const x = Math.cos(ang) * r, y = Math.sin(ang) * r;
      if (i === 0 && j === 0) s.moveTo(x, y); else s.lineTo(x, y);
    });
  }
  s.closePath();
  const r0 = rOut * 0.2, r1 = rOut * 0.74, gap = 0.18;
  for (let k = 0; k < spokes; k++) {
    const a0 = (k / spokes) * TAU + gap, a1 = ((k + 1) / spokes) * TAU - gap;
    s.holes.push(sector(new THREE.Path(), r0, r1, a0, a1));
  }
  return extrude(s, depth);
}
function handGeo(len, w, tail, skeleton = true) {
  const s = new THREE.Shape();
  s.moveTo(-w * 0.32, -tail); s.lineTo(w * 0.32, -tail);
  s.lineTo(w * 0.5, len * 0.8); s.lineTo(0, len); s.lineTo(-w * 0.5, len * 0.8); s.closePath();
  if (skeleton) {
    const h = new THREE.Path();
    h.moveTo(-w * 0.17, len * 0.22); h.lineTo(w * 0.17, len * 0.22);
    h.lineTo(w * 0.28, len * 0.76); h.lineTo(0, len * 0.9); h.lineTo(-w * 0.28, len * 0.76); h.closePath();
    s.holes.push(h);
  }
  return extrude(s, 0.012);
}
function needleGeo(len, tail, w = 0.016) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, -tail); s.lineTo(w / 2, -tail); s.lineTo(w * 0.22, len); s.lineTo(-w * 0.22, len); s.closePath();
  return extrude(s, 0.008);
}

export function buildChrono() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();
  const spin = []; // [obj, fn(t)] peças que se movem sozinhas

  // ---- pulseiras ---------------------------------------------------------------
  // Forma da pulseira: x = largura, y = espessura (com este trilho, x -> eixo X e y -> +Z)
  const sw = 0.4, st = 0.065;
  const strapShape = new THREE.Shape();
  strapShape.moveTo(-sw, -st);
  strapShape.lineTo(sw, -st);
  strapShape.quadraticCurveTo(sw + 0.05, 0, sw, st);
  strapShape.lineTo(-sw, st);
  strapShape.quadraticCurveTo(-sw - 0.05, 0, -sw, -st);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.0, -0.08), new THREE.Vector3(0, 1.45, -0.14), new THREE.Vector3(0, 1.9, -0.32),
    new THREE.Vector3(0, 2.3, -0.68), new THREE.Vector3(0, 2.58, -1.2), new THREE.Vector3(0, 2.72, -1.8),
  ]);
  const xt = { steps: 64, bevelEnabled: false, extrudePath: curve };
  const strapGeo = new THREE.ExtrudeGeometry(strapShape, xt);
  const ridgeGeos = [-0.24, -0.08, 0.08, 0.24].map((gy) => {
    const s = new THREE.Shape();
    s.moveTo(gy - 0.012, st - 0.002); s.lineTo(gy + 0.012, st - 0.002);
    s.lineTo(gy + 0.012, st + 0.008); s.lineTo(gy - 0.012, st + 0.008); s.closePath();
    return new THREE.ExtrudeGeometry(s, xt);
  });
  for (const sy of [1, -1]) {
    const strap = new THREE.Group();
    strap.add(new THREE.Mesh(strapGeo, M.strap));
    for (const rg of ridgeGeos) strap.add(new THREE.Mesh(rg, M.rubber));
    if (sy < 0) strap.rotation.z = Math.PI;
    root.add(strap);
    asm.add(strap, { fly: [0, sy * 2.6, -1.6], spin: [-sy * 0.9, 0, 0], layer: [0, sy * 0.35, -0.5], delay: 0.02 });
  }

  // ---- caixa (meio + alças) -----------------------------------------------------------
  const caseG = new THREE.Group();
  caseG.add(new THREE.Mesh(lathe([[0.86, -0.21], [0.99, -0.21], [1.045, -0.16], [1.065, -0.06], [1.065, 0.07], [1.045, 0.17], [0.99, 0.21], [0.86, 0.21], [0.86, -0.21]]), M.ceramic));
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const lug = mesh(rbox(0.34, 0.5, 0.36, 0.09), M.ceramic, sx * 0.47, sy * 0.96, -0.03);
    lug.rotation.z = -sx * sy * 0.14;
    caseG.add(lug);
  }
  // inserção de borracha lateral
  for (const sx of [-1, 1]) {
    const ins = mesh(rbox(0.06, 0.62, 0.16, 0.03), M.rubber, sx * 1.06, 0, 0);
    if (sx > 0) ins.position.y = 0.42;
    caseG.add(ins);
  }
  root.add(caseG);
  asm.add(caseG, { fly: [0, 0.2, -3.0], spin: [0.5, -0.7, 0.2], layer: [0, 0, -0.15], delay: 0.08 });

  // ---- fundo com janela de safira -----------------------------------------------------------
  const back = new THREE.Group();
  back.position.z = -0.235;
  back.add(new THREE.Mesh(lathe([[0.6, -0.035], [0.95, -0.035], [0.99, 0.0], [0.99, 0.03], [0.6, 0.03], [0.6, -0.035]]), M.titanium));
  const engr = new THREE.Mesh(new THREE.RingGeometry(0.61, 0.94, 96), new THREE.MeshStandardMaterial({ map: casebackTexture(), metalness: 1, roughness: 0.38 }));
  engr.rotation.y = Math.PI;
  engr.position.z = -0.037;
  back.add(engr);
  const win = glassDisc(0.61, 0.03, 64, { soft: true });
  win.position.z = -0.02;
  back.add(win);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.26;
    const sc = mesh(cyl(0.035, 0.035, 0.02, 6), M.steel, Math.cos(a) * 0.9, Math.sin(a) * 0.9, -0.045);
    sc.rotation.x = Math.PI / 2;
    back.add(sc);
  }
  root.add(back);
  asm.add(back, { fly: [0, -0.3, -4.2], spin: [0, 0, 2.4], layer: [0, 0, -0.75], delay: 0.12 });

  // ---- mecanismo ------------------------------------------------------------------------
  const mov = new THREE.Group();
  mov.position.z = -0.02;
  const plate = mesh(cyl(0.82, 0.82, 0.05, 96), M.plate);
  plate.rotation.x = Math.PI / 2;
  mov.add(plate);
  const gear = (teeth, r, mat, x, y, z, speed, depth = 0.022) => {
    const g = mesh(gearGeo(teeth, r, depth), mat, x, y, z);
    mov.add(g);
    spin.push([g, (t) => { g.rotation.z = t * speed; }]);
    const pin = mesh(cyl(0.02, 0.02, 0.05, 12), M.ruby, x, y, z);
    pin.rotation.x = Math.PI / 2;
    mov.add(pin);
    return g;
  };
  // frente (visto pelo mostrador)
  gear(48, 0.33, M.gold, 0, 0, 0.045, 0.12);
  gear(30, 0.2, M.steel, -0.42, 0.28, 0.05, -0.32);
  gear(26, 0.17, M.gold, 0.36, -0.36, 0.05, 0.4);
  gear(18, 0.11, M.red, 0.34, 0.3, 0.055, -0.9);
  gear(22, 0.14, M.steel, -0.3, -0.42, 0.05, 0.55);
  // verso (visto pelo fundo)
  const bridge = new THREE.Shape();
  sector(bridge, 0.5, 0.74, 2.2, 4.3);
  const br = mesh(extrude(bridge, 0.025), M.brushed, 0, 0, -0.05);
  mov.add(br);
  const cock = new THREE.Shape();
  cock.moveTo(0.05, -0.72); cock.lineTo(0.18, -0.72); cock.lineTo(0.62, -0.18); cock.lineTo(0.5, -0.1); cock.closePath();
  mov.add(mesh(extrude(cock, 0.024), M.brushed, 0, 0, -0.09));
  gear(36, 0.2, M.gold, -0.28, 0.3, -0.05, 0.6);
  gear(24, 0.13, M.steel, -0.02, 0.5, -0.05, -0.95);
  // balanço
  const bal = new THREE.Group();
  bal.position.set(0.34, -0.36, -0.075);
  bal.add(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.014, 10, 48), M.gold));
  for (let i = 0; i < 3; i++) {
    const sp = mesh(rbox(0.25, 0.016, 0.01, 0.004), M.gold);
    sp.rotation.z = (i / 3) * Math.PI;
    bal.add(sp);
  }
  mov.add(bal);
  spin.push([bal, (t) => { bal.rotation.z = Math.sin(t * TAU * 2.5) * 2.3; }]);
  // rotor
  const rotor = new THREE.Group();
  rotor.position.z = -0.12;
  const rs = new THREE.Shape();
  rs.absarc(0, 0, 0.66, 0, Math.PI, false);
  rs.absarc(0, 0, 0.12, Math.PI, TAU, false);
  rs.closePath();
  [[0.18, 0.95], [1.12, 2.02], [2.19, 2.96]].forEach(([a0, a1]) => rs.holes.push(sector(new THREE.Path(), 0.2, 0.5, a0, a1)));
  rotor.add(new THREE.Mesh(extrude(rs, 0.018), M.titanium));
  const rim = new THREE.Shape();
  sector(rim, 0.55, 0.66, 0.02, Math.PI - 0.02);
  rotor.add(mesh(extrude(rim, 0.032), M.gold, 0, 0, -0.006));
  rotor.add(mesh(rbox(0.36, 0.035, 0.01, 0.005), M.red, 0, 0.36, -0.012));
  const hub = mesh(cyl(0.07, 0.07, 0.04, 24), M.steel);
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);
  mov.add(rotor);
  spin.push([rotor, (t) => { rotor.rotation.z = t * 0.35 + Math.sin(t * 0.8) * 0.9; }]);
  // rubis
  [[0.34, -0.36], [-0.28, 0.3], [-0.02, 0.5], [0.55, -0.15], [-0.6, -0.2]].forEach(([x, y]) => {
    mov.add(mesh(new THREE.SphereGeometry(0.02, 10, 8), M.ruby, x, y, -0.1));
  });
  root.add(mov);
  asm.add(mov, { fly: [0.6, 0.8, -3.4], spin: [0.9, 1.1, 0.8], layer: [0, 0, -0.38], delay: 0.2 });

  // ---- mostrador ------------------------------------------------------------------------
  const dial = new THREE.Group();
  dial.position.z = 0.1;
  dial.add(new THREE.Mesh(new THREE.CircleGeometry(0.86, 128), new THREE.MeshStandardMaterial({ map: dialTexture(), alphaTest: 0.35, roughness: 0.45, metalness: 0.25 })));
  for (const h of [1, 2, 4, 5, 7, 8, 10, 11]) {
    const a = (h / 12) * TAU;
    const idx = new THREE.Group();
    idx.position.set(Math.sin(a) * 0.62, Math.cos(a) * 0.62, 0.016);
    idx.rotation.z = -a;
    idx.add(mesh(rbox(0.075, 0.19, 0.02, 0.008), M.steel));
    idx.add(mesh(rbox(0.042, 0.15, 0.022, 0.006), M.lume, 0, 0, 0.004));
    dial.add(idx);
  }
  root.add(dial);
  asm.add(dial, { fly: [0, 0.3, 3.0], spin: [0.6, -0.4, -1.4], layer: [0, 0, 0.35], delay: 0.34 });

  // ---- ponteiros (cada um voa e gira até a sua posição) ------------------------------------
  const handGroup = (z, angle, build) => {
    const g = new THREE.Group();
    g.position.z = z;
    const inner = new THREE.Group();
    inner.rotation.z = -angle;
    build(inner);
    g.add(inner);
    root.add(g);
    return [g, inner];
  };
  // sub-mostradores
  const [subL, subLi] = handGroup(0.118, 0, (i) => i.add(mesh(needleGeo(0.17, 0.04, 0.014), M.lume)));
  subL.position.x = -0.37;
  spin.push([subLi, (t) => { subLi.rotation.z = -(t % 60) / 60 * TAU; }]);
  const [subR, subRi] = handGroup(0.118, 1.2, (i) => i.add(mesh(needleGeo(0.17, 0.04, 0.014), M.lume)));
  subR.position.x = 0.37;
  asm.add(subL, { fly: [-0.6, 0.4, 3.0], spin: [0, 0, 5], layer: [0, 0, 0.42], delay: 0.46, window: 0.3 });
  asm.add(subR, { fly: [0.6, 0.4, 3.0], spin: [0, 0, -5], layer: [0, 0, 0.42], delay: 0.48, window: 0.3 });
  // hora e minuto em 10:08 (pose clássica de catálogo)
  const [hourG] = handGroup(0.135, ((10 + 8 / 60) / 12) * TAU, (i) => {
    i.add(mesh(handGeo(0.44, 0.085, 0.09), M.steel));
    i.add(mesh(handGeo(0.4, 0.05, 0.0, false), M.lume, 0, 0.03, -0.004));
  });
  asm.add(hourG, { fly: [0.3, -0.5, 3.2], spin: [0, 0, 4], layer: [0, 0, 0.5], delay: 0.52, window: 0.32 });
  const [minG] = handGroup(0.152, (8 / 60) * TAU, (i) => {
    i.add(mesh(handGeo(0.68, 0.07, 0.1), M.steel));
    i.add(mesh(handGeo(0.62, 0.04, 0.0, false), M.lume, 0, 0.05, -0.004));
  });
  asm.add(minG, { fly: [-0.3, 0.6, 3.4], spin: [0, 0, -4.5], layer: [0, 0, 0.6], delay: 0.56, window: 0.32 });
  // ponteiro do cronógrafo (vermelho, varre os segundos)
  const [chG, chI] = handGroup(0.168, 0, (i) => {
    i.add(mesh(needleGeo(0.8, 0.2, 0.018), M.red));
    const cw = mesh(cyl(0.04, 0.04, 0.01, 24), M.red, 0, -0.15, 0);
    cw.rotation.x = Math.PI / 2;
    i.add(cw);
  });
  spin.push([chI, (t) => { chI.rotation.z = -(t * 6 % 360) * Math.PI / 180; }]);
  asm.add(chG, { fly: [0, 0, 3.6], spin: [0, 0, 7], layer: [0, 0, 0.7], delay: 0.6, window: 0.3 });
  const cap = mesh(cyl(0.035, 0.035, 0.05, 24), M.steel, 0, 0, 0.18);
  cap.rotation.x = Math.PI / 2;
  root.add(cap);
  asm.add(cap, { fly: [0, 0, 2.4], layer: [0, 0, 0.75], delay: 0.64, window: 0.25 });

  // ---- rehaut (anel inclinado com a escala) ------------------------------------------------
  const flangeGeo = new THREE.CylinderGeometry(0.905, 0.85, 0.11, 128, 1, true);
  flangeGeo.rotateX(Math.PI / 2);
  const flange = new THREE.Mesh(flangeGeo, new THREE.MeshStandardMaterial({ map: flangeTexture(), side: THREE.BackSide, roughness: 0.5, metalness: 0.2 }));
  flange.position.z = 0.16;
  flange.rotation.z = Math.PI / 2;
  root.add(flange);
  asm.add(flange, { fly: [0, -0.4, 3.3], spin: [0, 0, 1.6], layer: [0, 0, 0.82], delay: 0.5 });

  // ---- cristal de safira ------------------------------------------------------------------------
  const crystal = glassDisc(0.92, 0.05, 96, { soft: true });
  crystal.position.z = 0.235;
  root.add(crystal);
  asm.add(crystal, { fly: [0, 0.6, 4.4], spin: [0.6, 0.3, 0], layer: [0, 0, 1.0], delay: 0.66 });

  // ---- luneta + parafusos -------------------------------------------------------------------------
  const bezel = new THREE.Group();
  bezel.add(new THREE.Mesh(lathe([[0.885, 0.2], [1.045, 0.2], [1.075, 0.24], [1.06, 0.305], [0.99, 0.338], [0.915, 0.332], [0.885, 0.3], [0.885, 0.2]], 128), M.ceramic));
  root.add(bezel);
  asm.add(bezel, { fly: [0, 0, 3.8], spin: [0.7, -0.5, 1.6], layer: [0, 0, 1.22], delay: 0.72 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4;
    const sc = new THREE.Group();
    sc.position.set(Math.cos(a) * 0.975, Math.sin(a) * 0.975, 0.35);
    const head = mesh(cyl(0.046, 0.046, 0.03, 6), M.steel);
    head.rotation.x = Math.PI / 2;
    sc.add(head);
    const slot = mesh(rbox(0.06, 0.012, 0.012, 0.004), M.black, 0, 0, 0.016);
    slot.rotation.z = a;
    sc.add(slot);
    root.add(sc);
    asm.add(sc, { fly: [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 2.4], spin: [0, 0, 14], layer: [0, 0, 1.5], delay: 0.86 + i * 0.03, window: 0.12 });
  }

  // ---- coroa e botões ----------------------------------------------------------------------------
  const crown = new THREE.Group();
  crown.position.set(1.14, 0, 0);
  const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.16, 28), new THREE.MeshStandardMaterial({ color: 0x1b1d21, metalness: 0.9, roughness: 0.32, flatShading: true }));
  cr.rotation.z = Math.PI / 2;
  crown.add(cr);
  const crRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 10, 32), M.red);
  crRing.rotation.y = Math.PI / 2;
  crRing.position.x = 0.085;
  crown.add(crRing);
  const tube = mesh(cyl(0.06, 0.06, 0.1, 16), M.steel, -0.1, 0, 0);
  tube.rotation.z = Math.PI / 2;
  crown.add(tube);
  root.add(crown);
  asm.add(crown, { fly: [2.6, 0, 0.4], spin: [7, 0, 0], layer: [0.55, 0, 0], delay: 0.8, window: 0.2 });
  for (const sy of [1, -1]) {
    const a = sy * 0.62;
    const p = new THREE.Group();
    p.position.set(Math.cos(a) * 1.11, Math.sin(a) * 1.11, 0);
    p.rotation.z = a;
    const body = mesh(cyl(0.065, 0.065, 0.2, 24), M.steel);
    body.rotation.z = Math.PI / 2;
    p.add(body);
    const tip = mesh(cyl(0.07, 0.07, 0.05, 24), M.ceramic, 0.1, 0, 0);
    tip.rotation.z = Math.PI / 2;
    p.add(tip);
    root.add(p);
    asm.add(p, { fly: [2.2, sy * 1.5, 0.3], spin: [5, 0, sy * 0.6], layer: [0.45, sy * 0.3, 0], delay: 0.82, window: 0.2 });
  }

  asm.set(1, 0);
  return {
    root, asm, radius: 1.25,
    tick(t) { for (const [, fn] of spin) fn(t); },
    shots: {
      wide: { pos: [-3.4, 2.6, 6.6], look: [0, 0, 0], fov: 30 },
      hero: { pos: [-1.9, 1.2, 4.6], look: [0, 0.05, 0], fov: 30 },
      macro: { pos: [-0.55, 0.75, 1.05], look: [-0.2, 0.42, 0.1], fov: 34 },
      back: { pos: [2.0, 0.9, 4.2], look: [0, 0, 0], fov: 30 },
    },
  };
}
