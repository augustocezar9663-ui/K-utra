// SMARTPHONE — vidro traseiro fosco violeta, estrutura metálica, bateria, placa,
// módulo de três câmeras, tela e vidro frontal. Explode em camadas ao longo da espessura.
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, slab, flatRound, lathe, decal, screenMaterial, glow, ready } from '../materials.js';
import { phoneScreen, labelTexture, lensTexture, flashTexture, lidarTexture } from '../textures.js';
import { Assembly, anchor } from '../assembly.js';

const W = 0.76, H = 1.6, D = 0.086, R = 0.115; // corpo
const WALL = 0.016; // espessura da moldura lateral
const GW = W - WALL * 2, GH = H - WALL * 2, GR = R - WALL;

let LENS = null;
function lensMaterials() {
  if (LENS) return LENS;
  const shine = (o) => new THREE.MeshPhysicalMaterial({ color: 0x000000, metalness: 0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, ...o });
  // calota esférica com base de raio 0.04 e altura 0.008 (base no plano y = 0)
  const a = 0.04, sag = 0.008, rs = (a * a + sag * sag) / (2 * sag), th = Math.asin(a / rs);
  const dome = new THREE.SphereGeometry(rs, 48, 8, 0, Math.PI * 2, 0, th);
  dome.translate(0, -rs * Math.cos(th), 0);
  LENS = {
    disc: new THREE.CircleGeometry(1, 64),
    annulus: new THREE.RingGeometry(0.042, 0.0545, 64),
    dome,
    flashRim: lathe([[0.0236, 0], [0.0232, 0.0016], [0.0215, 0.0026], [0.0205, 0.0022]], 48),
    ring: new THREE.MeshPhysicalMaterial({ color: 0xbdb8b0, metalness: 1, roughness: 0.13, envMapIntensity: 1.1 }),
    interior: Object.fromEntries(['main', 'wide', 'tele'].map((k) => [k, new THREE.MeshPhysicalMaterial({ map: lensTexture(k), roughness: 0.45, metalness: 0, envMapIntensity: 0.25 })])),
    coat: shine({ roughness: 0.03, ior: 2.0, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [240, 560], envMapIntensity: 1.8 }),
    cover: shine({ roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.75 }),
    flash: new THREE.MeshPhysicalMaterial({ map: flashTexture(), roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.04 }),
    lidar: new THREE.MeshPhysicalMaterial({ map: lidarTexture(), roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03 }),
  };
  return LENS;
}

export function buildPhone() {
  const M = materials();
  const root = new THREE.Group();
  const asm = new Assembly();

  // ---- estrutura (moldura) -------------------------------------------------------------------
  const frame = new THREE.Group();
  frame.add(mesh(slab(W, H, D, R, { bevel: 0.014, seg: 8, holes: [[GW, GH, GR]] }), M.titanium));
  // linhas de antena e porta USB-C / furos do alto-falante
  for (const y of [H / 2 - 0.16, -H / 2 + 0.16]) for (const sx of [-1, 1]) frame.add(mesh(rbox(0.006, 0.014, D * 0.7, 0.002), M.graphite, sx * (W / 2 - 0.001), y, 0));
  const usb = mesh(rbox(0.12, 0.008, 0.032, 0.004), M.black, 0, -H / 2 + 0.0035, 0);
  frame.add(usb);
  for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) frame.add(mesh(cyl(0.007, 0.007, 0.01, 10), M.black, sx * (0.1 + i * 0.026), -H / 2 + 0.002, 0));
  root.add(frame);
  asm.add(frame, { fly: [0.2, -2.6, -0.4], spin: [0.6, 2.4, 0.2], layer: [0, 0, 0], delay: 0.08 });

  // botões laterais
  const btn = (x, y, len, fly, delay) => {
    const b = mesh(rbox(0.016, len, 0.03, 0.007), M.titanium, x, y, 0);
    root.add(b);
    asm.add(b, { fly, spin: [0, 0, 1.8], layer: [Math.sign(x) * 0.16, 0, 0], delay, window: 0.2 });
  };
  btn(W / 2 + 0.004, 0.27, 0.2, [1.4, 0.4, 0.3], 0.84);
  btn(-W / 2 - 0.004, 0.42, 0.11, [-1.4, 0.6, 0.3], 0.86);
  btn(-W / 2 - 0.004, 0.27, 0.11, [-1.4, 0.3, 0.3], 0.88);
  btn(-W / 2 - 0.004, 0.58, 0.06, [-1.4, 0.9, 0.3], 0.9);

  // ---- vidro traseiro + platô da câmera ------------------------------------------------------
  const back = new THREE.Group();
  back.position.z = -D / 2 + 0.008;
  back.add(mesh(slab(GW - 0.002, GH - 0.002, 0.016, GR, { bevel: 0.004 }), M.frostViolet));
  const gloss = M.frostViolet.clone();
  gloss.roughness = 0.1; gloss.clearcoatRoughness = 0.03;
  const PX = -GW / 2 + 0.215, PY = GH / 2 - 0.215;
  const plate = mesh(slab(0.36, 0.36, 0.018, 0.085, { bevel: 0.006 }), gloss, PX, PY, -0.014);
  back.add(plate);
  root.add(back);
  asm.add(back, { fly: [-0.6, -0.4, -2.6], spin: [0.4, -2.2, 0.3], layer: [0, 0, -0.66], delay: 0 });

  // ---- módulo de câmeras ---------------------------------------------------------------------
  // z = 0 é a face do platô; -z sai do aparelho. Cada lente: anel polido, vidro de safira plano,
  // máscara preta, elemento abaulado com revestimento iridescente e o interior com os anéis.
  const L = lensMaterials();
  const cams = new THREE.Group();
  cams.position.set(PX, PY, -D / 2 - 0.015);
  const out = (m, h, x = 0, y = 0) => { m.position.set(x, y, -h); cams.add(m); return m; };
  const facing = (m) => { m.rotation.y = Math.PI; return m; }; // círculos olham para -z
  const axial = (m) => { m.rotation.x = -Math.PI / 2; return m; }; // torno/cúpula: +y -> -z
  const bezel = lathe([[0.064, 0], [0.0695, 0.002], [0.0708, 0.008], [0.0705, 0.016], [0.0688, 0.0205], [0.0655, 0.0228],
    [0.0615, 0.0234], [0.058, 0.0222], [0.0548, 0.0185], [0.054, 0.0152]], 64);
  const wall = lathe([[0.0425, 0.0152], [0.0425, 0.003]], 48); // parede interna (normais para dentro)
  const lensAt = (x, y, kind) => {
    out(axial(mesh(bezel, L.ring)), 0, x, y);
    out(axial(mesh(wall, M.blackMatte)), 0, x, y);
    out(facing(mesh(L.disc, L.interior[kind])), 0.0032, x, y).scale.setScalar(0.0425);
    const coat = out(axial(mesh(L.dome, L.coat)), 0.005, x, y);
    coat.renderOrder = 3;
    out(facing(mesh(L.annulus, M.black)), 0.0151, x, y);
    const cover = out(facing(mesh(L.disc, L.cover)), 0.0154, x, y);
    cover.scale.setScalar(0.0545); cover.renderOrder = 4;
  };
  lensAt(-0.078, 0.078, 'main'); lensAt(-0.078, -0.078, 'wide'); lensAt(0.08, 0, 'tele');
  // flash e LiDAR rentes ao platô, microfone furado no vidro
  out(axial(mesh(L.flashRim, M.graphite)), 0, 0.08, 0.105);
  out(facing(mesh(L.disc, L.flash)), 0.0022, 0.08, 0.105).scale.setScalar(0.0205);
  out(axial(mesh(L.flashRim, M.graphite)), 0, 0.08, -0.105).scale.set(0.92, 1, 0.92);
  out(facing(mesh(L.disc, L.lidar)), 0.0022, 0.08, -0.105).scale.setScalar(0.0188);
  out(facing(mesh(L.disc, M.black)), 0.0004, 0.012, 0.142).scale.setScalar(0.0045);
  root.add(cams);
  asm.add(cams, { fly: [-1.8, 1.6, -1.2], spin: [1.2, 0.8, -1.4], layer: [0, 0, -0.5], delay: 0.24 });

  // ---- internos: placa principal, bateria, motor de vibração, alto-falante -------------------
  const board = new THREE.Group();
  board.position.z = -0.006;
  board.add(mesh(rbox(0.62, 0.42, 0.012, 0.03), M.pcb, 0.02, 0.52, 0));
  board.add(mesh(rbox(0.2, 0.17, 0.02, 0.006), M.steel, 0.14, 0.56, 0.012));
  board.add(mesh(rbox(0.16, 0.13, 0.018, 0.006), M.steel, -0.12, 0.44, 0.011));
  board.add(mesh(rbox(0.1, 0.08, 0.014, 0.004), M.chip, 0.2, 0.39, 0.009));
  for (let i = 0; i < 6; i++) board.add(mesh(rbox(0.028, 0.012, 0.008, 0.002), M.gold, -0.24 + i * 0.034, 0.69, 0.008));
  board.add(mesh(rbox(0.2, 0.09, 0.02, 0.01), M.steel, -0.2, -0.66, 0.004)); // motor de vibração
  board.add(mesh(rbox(0.18, 0.1, 0.022, 0.01), M.graphite, 0.2, -0.66, 0.004)); // alto-falante
  root.add(board);
  asm.add(board, { fly: [-2.4, 0.6, 0.5], spin: [0.3, -1.8, 0.9], layer: [0, 0, -0.26], delay: 0.3 });

  const battery = new THREE.Group();
  battery.position.set(0, -0.13, -0.004);
  battery.add(mesh(rbox(0.6, 0.8, 0.036, 0.03), M.graphite));
  const lab = decal(0.42, 0.21, labelTexture('Li-ion 3,87 V', { w: 512, h: 256, size: 64, weight: 500, bg: '#26282d', sub: '4.500 mAh · 17,4 Wh' }), { rough: 0.6 });
  lab.position.z = 0.0185;
  battery.add(lab);
  root.add(battery);
  asm.add(battery, { fly: [2.4, -0.4, 0.6], spin: [-0.4, 1.6, -0.6], layer: [0, 0, -0.2], delay: 0.36 });

  // ---- tela (painel + imagem emissiva) -------------------------------------------------------
  const display = new THREE.Group();
  display.position.z = D / 2 - 0.016;
  display.add(mesh(rbox(GW - 0.006, GH - 0.006, 0.01, GR * 0.8, 2), M.blackGloss));
  const scrMat = screenMaterial(phoneScreen());
  // o painel fica sob o vidro: quem reflete é o vidro, não a tela
  scrMat.clearcoat = 0;
  scrMat.specularIntensity = 0.25;
  const scr = mesh(flatRound(GW - 0.044, GH - 0.044, GR - 0.02), scrMat, 0, 0, 0.0052);
  display.add(scr);
  root.add(display);
  asm.add(display, { fly: [2.3, 1.5, 0.3], spin: [-0.5, 1.3, 0.4], layer: [0, 0, 0.3], delay: 0.56 });

  // ---- vidro frontal (só reflexos) -----------------------------------------------------------
  const front = new THREE.Group();
  front.position.z = D / 2 - 0.004;
  // uma só interface ar-vidro e reflexo contido: com verniz + reflexo cheio, a faixa de luz
  // principal do estúdio estourava a tela inteira em branco em certos ângulos do giro.
  // (envMapIntensity não vale aqui: com scene.environment o three usa environmentIntensity)
  const frontGlass = M.glassShine.clone();
  frontGlass.clearcoat = 0;
  frontGlass.specularIntensity = 0.45;
  const fg = mesh(slab(GW - 0.002, GH - 0.002, 0.007, GR, { bevel: 0.003 }), frontGlass);
  fg.renderOrder = 4;
  front.add(fg);
  root.add(front);
  asm.add(front, { fly: [-0.6, 2.9, 1.1], spin: [0.5, 0.8, -0.2], layer: [0, 0, 0.56], delay: 0.72 });

  // brilho da tela no ambiente (aparece quando liga)
  const halo = glow(0x6f7dff, 2.4, 0, { back: 0.34 });
  halo.position.z = -0.1;
  root.add(halo);

  asm.set(1, 0);
  ready(root);
  const api = {
    root, asm, radius: 1.0,
    power: null, // 0..1 liga a tela por fora; null: acende quando o vidro frontal encaixa
    anchors: { back: anchor(back, -GW / 2, 0, 0), screen: anchor(display, GW / 2, 0, 0) },
    tick(t) {
      const on = api.power ?? Math.min(1, Math.max(0, (asm.a - 0.9) / 0.1));
      scrMat.emissiveIntensity = 1.15 * on * on;
      halo.material.opacity = 0.16 * on * (1 - asm.e);
    },
    shots: {
      wide: { pos: [-3.4, 1.4, 5.4], look: [0, 0, 0], fov: 30 },
      hero: { pos: [-1.6, 0.5, 3.4], look: [0, 0.02, 0], fov: 30 },
      macro: { pos: [-0.62, 0.86, 1.25], look: [0, 0.42, 0], fov: 30 },
      back: { pos: [1.35, 0.85, 2.0], look: [-0.15, 0.45, 0], fov: 30 },
    },
  };
  return api;
}
