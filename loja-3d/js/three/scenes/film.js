// FILME — a montagem de um PC gamer, controlada pela rolagem (a animação do vídeo).
// 0.00–0.33  gabinete, fonte, placa-mãe, processador, cooler, memórias, placa de vídeo,
//            ventoinhas, cabos e vidros voam e se encaixam
// 0.36–0.60  o PC liga; o vidro lateral sobe, o cooler se afasta e mostra o processador
// 0.60–0.84  passeio pela placa de vídeo com as ventoinhas girando
// 0.84–1.00  o vidro volta, a luz da sala baixa e o RGB toma conta; nome revelado
import * as THREE from 'three';
import { buildPC } from '../models/pc.js';
import { studioLights } from '../materials.js';
import { shadowTexture, glowSprite } from '../textures.js';
import { sampleShots, damp, clamp01, smooth } from '../stage.js';

const KEYS = [
  { p: 0.0, pos: [4.4, 2.2, 7.8], look: [0, 0.1, 0] },
  { p: 0.3, pos: [2.9, 0.8, 5.4], look: [0, -0.02, 0] },
  { p: 0.4, pos: [1.3, 1.05, 3.0], look: [-0.3, 0.45, -0.1] },
  { p: 0.5, pos: [0.55, 1.05, 2.1], look: [-0.46, 0.52, -0.25] },
  { p: 0.58, pos: [0.6, 0.72, 1.85], look: [-0.36, 0.3, -0.12] },
  { p: 0.67, pos: [1.5, -0.05, 2.9], look: [-0.15, -0.3, 0.2] },
  { p: 0.79, pos: [-0.4, 0.05, 2.95], look: [-0.3, -0.32, 0.2] },
  { p: 0.9, pos: [2.9, 0.85, 6.2], look: [0, 0, 0] },
  { p: 1.0, pos: [3.5, 1.0, 7.9], look: [0, 0, 0] },
];
// deslocamento do quadro: positivo leva o PC para a direita (texto do capítulo à esquerda);
// no fim o PC sobe para o nome e os botões ficarem embaixo dele
const SHIFT = [[0, 0.15], [0.33, 0.15], [0.4, -0.15], [0.58, -0.15], [0.64, 0.15], [0.82, 0.15], [0.9, 0], [1, 0]];
const LIFT = [[0.86, 0], [0.95, 0.105]];
const win = (p, a, b, c, d) => Math.min(clamp01((p - a) / (b - a)), 1 - clamp01((p - c) / (d - c)));
function track(keys, p) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [p0, v0] = keys[i], [p1, v1] = keys[i + 1];
    if (p <= p1) return v0 + (v1 - v0) * smooth((p - p0) / (p1 - p0));
  }
  return keys[keys.length - 1][1];
}

export function filmScene(el, { ui, reduced }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
  const L = studioLights(scene, { key: 2.3, rim: 5, fill: 0.2, blue: 0.45, violet: 0.3, keyPos: [-4, 6, 6], rimPos: [5, 3, -5], shadow: { size: 2.6 } });
  const top = new THREE.SpotLight(0xffffff, 34, 14, 0.5, 0.8, 1.2);
  top.position.set(1.5, 6, 4);
  scene.add(top, top.target);
  const backLight = new THREE.DirectionalLight(0xdfe8ff, 2.6);
  backLight.position.set(-2, 2, -5);
  scene.add(backLight);
  const base = { key: L.key.intensity, rim: L.rim.intensity, fill: L.fill.intensity, top: top.intensity, back: backLight.intensity, blue: L.blue.intensity, violet: L.violet.intensity };

  const pc = buildPC();
  const pivot = new THREE.Group();
  pivot.add(pc.root);
  scene.add(pivot);

  // chão: sombra de contato e o reflexo colorido do RGB
  const floorY = -1.176;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.0), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, opacity: 0.6, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = floorY;
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.4), new THREE.MeshBasicMaterial({ map: glowSprite(), color: 0x6a5cff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  spill.rotation.x = -Math.PI / 2;
  spill.position.set(0.2, floorY + 0.005, 0.5);
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.42, transparent: true, depthWrite: false }));
  catcher.rotation.x = -Math.PI / 2;
  catcher.position.y = floorY + 0.002;
  catcher.receiveShadow = true;
  scene.add(shadow, catcher, spill);

  const S = { target: reduced ? 0.95 : 0, p: reduced ? 0.95 : 0 };
  const pos = new THREE.Vector3(), look = new THREE.Vector3();
  let fovMul = 1, lastChapter = -1, narrow = false, W = 1, H = 1;
  const P = pc.parts;

  function paintUI(p) {
    ui.s1.style.opacity = win(p, 0.02, 0.07, 0.25, 0.31).toFixed(3);
    ui.s2.style.opacity = win(p, 0.42, 0.47, 0.56, 0.6).toFixed(3);
    ui.s3.style.opacity = win(p, 0.66, 0.7, 0.79, 0.83).toFixed(3);
    const ft = clamp01((p - 0.9) / 0.06);
    ui.title.style.opacity = ft.toFixed(3);
    ui.title.style.translate = `0 ${((1 - ft) * 24).toFixed(1)}px`;
    ui.title.style.visibility = ft > 0.01 ? 'visible' : 'hidden';
    for (const [k, node] of [['s1', ui.s1], ['s2', ui.s2], ['s3', ui.s3]]) {
      const o = +node.style.opacity;
      node.style.translate = `0 ${((1 - o) * (k === 's2' ? -18 : 18)).toFixed(1)}px`;
      node.style.visibility = o > 0.01 ? 'visible' : 'hidden';
    }
    ui.bar.style.transform = `scaleX(${p.toFixed(4)})`;
    // sombra lateral do lado do texto: o PC vai para um lado, o outro escurece
    const sh = track(SHIFT, p) / 0.15;
    ui.shade.style.setProperty('--gl', Math.max(0, sh).toFixed(3));
    ui.shade.style.setProperty('--gr', Math.max(0, -sh).toFixed(3));
    const ch = p < 0.36 ? 0 : p < 0.6 ? 1 : p < 0.84 ? 2 : 3;
    if (ch !== lastChapter) {
      lastChapter = ch;
      ui.chapters.forEach((li, i) => li.classList.toggle('on', i === ch));
    }
  }

  return {
    el, scene, camera, state: S,
    resize(w, h) {
      W = w; H = h;
      const a = w / h;
      narrow = a < 1;
      fovMul = narrow ? Math.min(1.9, 1 / Math.pow(a, 0.8)) : 1;
    },
    update(dt, t) {
      S.p = damp(S.p, S.target, 7, dt);
      const p = S.p;
      // montagem (com o PC desligado) e depois o "liga"
      pc.asm.set(clamp01(p / 0.33), 0);
      pc.power = smooth(clamp01((p - 0.36) / 0.07));
      pc.tick(t);
      // o vidro lateral sobe para a câmera entrar; o cooler se afasta e mostra o processador
      const open = smooth(clamp01((p - 0.36) / 0.05)) * (1 - smooth(clamp01((p - 0.83) / 0.06)));
      P.sideGlass.position.y += open * 2.6;
      const lift = win(p, 0.43, 0.49, 0.53, 0.58);
      const lz = smooth(lift) * 0.42;
      P.cooler.position.z += lz;
      P.coolerFan.position.z += lz;
      // giro leve na montagem
      pivot.rotation.y = -0.22 * (1 - smooth(clamp01(p / 0.33)));
      // câmera em tomadas
      sampleShots(KEYS, p, pos, look);
      camera.position.copy(pos);
      camera.lookAt(look);
      const fov = (p > 0.44 && p < 0.82 ? 33 : 30) * fovMul;
      if (Math.abs(camera.fov - fov) > 0.05) camera.fov = damp(camera.fov, fov, 4, dt);
      camera.clearViewOffset();
      if (narrow) camera.setViewOffset(W, H, 0, H * 0.1, W, H);
      else camera.setViewOffset(W, H, -track(SHIFT, p) * W, track(LIFT, p) * H, W, H);
      camera.updateProjectionMatrix();
      // a luz da sala cai pela metade no passeio por dentro e quase apaga no final: o RGB domina
      const dim = 1 - 0.4 * smooth(clamp01((p - 0.38) / 0.08)) - 0.38 * smooth(clamp01((p - 0.86) / 0.08));
      L.key.intensity = base.key * dim;
      L.rim.intensity = base.rim * (0.4 + 0.6 * dim);
      L.fill.intensity = base.fill * dim;
      L.blue.intensity = base.blue * (1 + (1 - dim) * 0.8);
      L.violet.intensity = base.violet * (1 + (1 - dim) * 1.2);
      top.intensity = base.top * dim;
      backLight.intensity = base.back * dim;
      scene.environmentIntensity = 0.3 + 0.7 * dim;
      spill.material.opacity = 0.32 * pc.power * (0.45 + 0.55 * (1 - dim) / 0.78);
      paintUI(p);
    },
  };
}
