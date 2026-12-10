// SMARTWATCH — caixa de titânio com aro saliente, tela, vidro, coroa recartilhada,
// botão lateral, botão de ação laranja, fundo com sensores e pulseira de silicone
// laranja com ondas (as duas metades curvam para trás, como no pulso).
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, slab, flatRound, torus, screenMaterial, glow, ready } from '../materials.js';
import { watchFace, ridgeNormal } from '../textures.js';
import { Assembly, anchor } from '../assembly.js';

const CW = 0.88, CH = 1.04, CD = 0.26, CR = 0.25;

// metade da pulseira: tubo achatado ao longo de uma curva, com ondas na face externa
function strap(dir, mat) {
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const s = i / 12, a = s * 1.45;
    pts.push(new THREE.Vector3(0, dir * (0.44 + Math.sin(a) * 0.82), -(1 - Math.cos(a)) * 0.82 + 0.02));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const TS = 160, RS = 20;
  const geo = new THREE.TubeGeometry(curve, TS, 0.042, RS, false);
  const p = geo.attributes.position, n = geo.attributes.normal;
  const v = new THREE.Vector3(), q = new THREE.Vector3();
  const center = new THREE.Vector3(0, dir * 0.44, -0.8); // centro da curva: a face de fora aponta para longe dele
  for (let i = 0; i <= TS; i++) {
    const wave = 0.5 + 0.5 * Math.cos((i / TS) * Math.PI * 2 * 7);
    for (let j = 0; j <= RS; j++) {
      const k = i * (RS + 1) + j;
      v.fromBufferAttribute(n, k);
      q.fromBufferAttribute(p, k).sub(center).normalize();
      const outward = Math.max(0, v.dot(q)); // só a face de fora
      const d = 0.014 * wave * outward * (i > 4 ? 1 : i / 4);
      p.setXYZ(k, p.getX(k) + v.x * d, p.getY(k) + v.y * d, p.getZ(k) + v.z * d);
    }
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.scale.x = 7.4;
  return m;
}

export function buildWatch() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();

  // ---- caixa ----------------------------------------------------------------------------------
  const body = new THREE.Group();
  body.add(mesh(slab(CW, CH, CD, CR, { bevel: 0.07, seg: 10 }), M.titanium));
  // aro saliente em volta do vidro
  body.add(mesh(slab(CW - 0.02, CH - 0.02, 0.04, CR - 0.01, { bevel: 0.016, seg: 10, holes: [[CW - 0.12, CH - 0.12, CR - 0.06]] }), M.titanium, 0, 0, CD / 2 + 0.004));
  // alto-falante e microfone na lateral esquerda
  for (let i = 0; i < 2; i++) body.add(mesh(rbox(0.012, 0.14, 0.03, 0.006), M.black, -CW / 2 + 0.002, -0.2 + i * 0.28, 0));
  root.add(body);
  asm.add(body, { fly: [0, -2.4, -0.8], spin: [1.4, 1.2, 0], layer: [0, 0, 0], delay: 0.06 });

  // ---- fundo com sensores ---------------------------------------------------------------------
  const back = new THREE.Group();
  back.position.z = -CD / 2 - 0.005;
  const dome = mesh(new THREE.SphereGeometry(0.42, 48, 16, 0, Math.PI * 2, 0, 0.62), M.blackGloss, 0, 0, 0.34);
  dome.rotation.x = -Math.PI / 2;
  back.add(dome);
  back.add(mesh(torus(0.23, 0.008, 8, 64), M.steel, 0, 0, -0.07));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    back.add(mesh(rbox(0.04, 0.04, 0.01, 0.012), M.ledGreen, Math.cos(a) * 0.1, Math.sin(a) * 0.1, -0.075));
  }
  const lens = mesh(cyl(0.03, 0.03, 0.01, 24), M.lens, 0, 0, -0.078);
  lens.rotation.x = Math.PI / 2;
  back.add(lens);
  root.add(back);
  asm.add(back, { fly: [-1.2, 0.4, -2.6], spin: [0, 2.4, 0.6], layer: [0, 0, -0.42], delay: 0.2 });

  // ---- tela + vidro ---------------------------------------------------------------------------
  const display = new THREE.Group();
  display.position.z = CD / 2 - 0.006;
  display.add(mesh(rbox(CW - 0.13, CH - 0.13, 0.016, CR - 0.07, 2), M.blackGloss));
  const scrMat = screenMaterial(watchFace(), { intensity: 1.2 });
  display.add(mesh(flatRound(CW - 0.2, CH - 0.2, CR - 0.1), scrMat, 0, 0, 0.0085));
  root.add(display);
  asm.add(display, { fly: [1.8, 1.6, 0.6], spin: [-0.8, 1.6, 0.2], layer: [0, 0, 0.36], delay: 0.42 });

  const crystal = new THREE.Group();
  crystal.position.z = CD / 2 + 0.012;
  const cg = mesh(slab(CW - 0.115, CH - 0.115, 0.026, CR - 0.065, { bevel: 0.008 }), M.glassShine);
  cg.renderOrder = 4;
  crystal.add(cg);
  root.add(crystal);
  asm.add(crystal, { fly: [-0.4, 2.4, 0.9], spin: [0.8, -0.6, 0.3], layer: [0, 0, 0.62], delay: 0.6 });

  // ---- coroa, botão lateral e botão de ação ----------------------------------------------------
  const crownMat = M.titanium.clone();
  crownMat.normalMap = ridgeNormal({ count: 36 });
  crownMat.normalScale = new THREE.Vector2(0.6, 0.6);
  const crown = new THREE.Group();
  crown.position.set(CW / 2 + 0.035, 0.16, 0);
  const cc = mesh(cyl(0.085, 0.085, 0.07, 48), crownMat);
  cc.rotation.z = Math.PI / 2;
  crown.add(cc);
  const accent = mesh(torus(0.07, 0.008, 8, 40), M.silicone, 0.036, 0, 0);
  accent.rotation.y = Math.PI / 2;
  crown.add(accent);
  root.add(crown);
  asm.add(crown, { fly: [1.6, 0.6, 0.4], spin: [6, 0, 0], layer: [0.32, 0, 0], delay: 0.74, window: 0.2 });
  const side = mesh(rbox(0.03, 0.26, 0.07, 0.014), M.titanium, CW / 2 + 0.012, -0.18, 0);
  root.add(side);
  asm.add(side, { fly: [1.6, -0.6, 0.4], spin: [0, 0, 2], layer: [0.24, 0, 0], delay: 0.78, window: 0.2 });
  const actionMat = new THREE.MeshPhysicalMaterial({ color: 0xff5a10, metalness: 0.6, roughness: 0.3, clearcoat: 0.5 });
  const action = mesh(rbox(0.03, 0.2, 0.07, 0.014), actionMat, -CW / 2 - 0.012, 0.22, 0);
  root.add(action);
  asm.add(action, { fly: [-1.6, 0.6, 0.4], spin: [0, 0, -2], layer: [-0.24, 0, 0], delay: 0.8, window: 0.2 });

  // ---- pulseira ---------------------------------------------------------------------------------
  const band = M.silicone;
  const top = strap(1, band);
  root.add(top);
  asm.add(top, { fly: [0.4, 2.6, -1.0], spin: [-1.6, 0, 0.3], layer: [0, 0.4, -0.1], delay: 0.3 });
  const bottom = strap(-1, band);
  root.add(bottom);
  asm.add(bottom, { fly: [-0.4, -2.6, -1.0], spin: [1.6, 0, -0.3], layer: [0, -0.4, -0.1], delay: 0.34 });
  // fivela de titânio na ponta de cima
  const buckle = mesh(rbox(0.66, 0.08, 0.06, 0.03, 3), M.titanium, 0, 1.24, -0.62);
  buckle.rotation.x = 1.0;
  root.add(buckle);
  asm.add(buckle, { fly: [0.6, 2.4, 0.6], spin: [2, 0.4, 0], layer: [0, 0.6, -0.2], delay: 0.86, window: 0.14 });

  const halo = glow(0xff8a3d, 2.0, 0, { back: 0.3 });
  halo.position.z = -0.2;
  root.add(halo);

  root.position.y = -0.02;
  asm.set(1, 0);
  ready(root);
  return {
    root, asm, radius: 1.55,
    anchors: { crown: anchor(crown, 0.05, 0, 0), screen: anchor(display, 0.3, 0.3, 0.02) },
    tick(t) {
      const on = Math.min(1, Math.max(0, (asm.a - 0.88) / 0.12));
      scrMat.emissiveIntensity = 1.2 * on;
      halo.material.opacity = 0.1 * on * (1 - asm.e);
      crown.rotation.x = (t * 0.6) % (Math.PI * 2);
    },
    shots: {
      wide: { pos: [-3.4, 1.8, 5.6], look: [0, 0, 0], fov: 30 },
      hero: { pos: [-2.0, 0.9, 3.6], look: [0, 0.02, 0], fov: 30 },
      macro: { pos: [-0.2, 0.55, 1.3], look: [0.35, 0.12, 0.1], fov: 30 },
      back: { pos: [1.9, 0.8, 3.2], look: [0, 0.05, 0], fov: 30 },
    },
  };
}
