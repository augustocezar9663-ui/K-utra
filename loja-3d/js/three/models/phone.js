// SMARTPHONE — vidro traseiro fosco violeta, estrutura metálica, bateria, placa,
// módulo de três câmeras, tela e vidro frontal. Explode em camadas ao longo da espessura.
import * as THREE from 'three';
import { materials, rbox, cyl, mesh, slab, flatRound, lathe, decal, screenMaterial, glow } from '../materials.js';
import { phoneScreen, labelTexture } from '../textures.js';
import { Assembly, anchor } from '../assembly.js';

const W = 0.76, H = 1.6, D = 0.086, R = 0.115; // corpo
const WALL = 0.016; // espessura da moldura lateral
const GW = W - WALL * 2, GH = H - WALL * 2, GR = R - WALL;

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
  const cams = new THREE.Group();
  cams.position.set(PX, PY, -D / 2 - 0.02);
  const barrel = lathe([[0.046, 0], [0.066, 0], [0.07, 0.005], [0.07, 0.026], [0.064, 0.031], [0.05, 0.031], [0.047, 0.024]], 48);
  const lensAt = (x, y) => {
    const g = new THREE.Group();
    g.position.set(x, y, 0);
    const b = mesh(barrel, M.titanium); b.rotation.x = -Math.PI / 2; g.add(b);
    const glass = mesh(cyl(0.049, 0.049, 0.01, 40), M.lens, 0, 0, -0.022); glass.rotation.x = Math.PI / 2; g.add(glass);
    const iris = mesh(cyl(0.018, 0.018, 0.004, 24), M.black, 0, 0, -0.027); iris.rotation.x = Math.PI / 2; g.add(iris);
    cams.add(g);
  };
  lensAt(-0.078, 0.078); lensAt(-0.078, -0.078); lensAt(0.08, 0);
  const flash = mesh(cyl(0.022, 0.022, 0.006, 24), M.whiteGloss, 0.08, 0.105, -0.004); flash.rotation.x = Math.PI / 2; cams.add(flash);
  const sensor = mesh(cyl(0.018, 0.018, 0.006, 24), M.blackGloss, 0.08, -0.105, -0.004); sensor.rotation.x = Math.PI / 2; cams.add(sensor);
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
  const scr = mesh(flatRound(GW - 0.044, GH - 0.044, GR - 0.02), scrMat, 0, 0, 0.0052);
  display.add(scr);
  root.add(display);
  asm.add(display, { fly: [2.3, 1.5, 0.3], spin: [-0.5, 1.3, 0.4], layer: [0, 0, 0.3], delay: 0.56 });

  // ---- vidro frontal (só reflexos) -----------------------------------------------------------
  const front = new THREE.Group();
  front.position.z = D / 2 - 0.004;
  const fg = mesh(slab(GW - 0.002, GH - 0.002, 0.007, GR, { bevel: 0.003 }), M.glassShine);
  fg.renderOrder = 4;
  front.add(fg);
  root.add(front);
  asm.add(front, { fly: [-0.6, 2.9, 1.1], spin: [0.5, 0.8, -0.2], layer: [0, 0, 0.56], delay: 0.72 });

  // brilho da tela no ambiente (aparece quando liga)
  const halo = glow(0x6f7dff, 2.4, 0);
  halo.position.z = -0.1;
  root.add(halo);

  asm.set(1, 0);
  return {
    root, asm, radius: 1.0,
    anchors: { back: anchor(back, -GW / 2, 0, 0), screen: anchor(display, GW / 2, 0, 0) },
    tick(t) {
      // a tela "acende" quando o vidro frontal encaixa
      const on = Math.min(1, Math.max(0, (asm.a - 0.9) / 0.1));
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
}
