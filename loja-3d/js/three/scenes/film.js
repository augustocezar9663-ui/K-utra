// FILME — o comercial do vídeo, refeito em 3D e controlado pela rolagem.
// 0.00–0.30  as peças voam e se encaixam
// 0.30–0.58  câmera orbita e mergulha no mostrador (macro)
// 0.58–0.84  o relógio gira e mostra o mecanismo pelo fundo de safira
// 0.84–1.00  volta de frente, a luz baixa e o nome é revelado
import * as THREE from 'three';
import { buildChrono } from '../models/chrono.js';
import { studioLights } from '../materials.js';
import { sampleShots, damp, clamp01, smooth } from '../stage.js';

const KEYS = [
  { p: 0.0, pos: [-2.9, 2.5, 6.4], look: [0, -0.1, -0.3] },
  { p: 0.26, pos: [-2.0, 1.3, 4.7], look: [0, 0.05, 0] },
  { p: 0.36, pos: [-0.8, 0.85, 4.3], look: [0, 0.05, 0] },
  { p: 0.47, pos: [-0.45, 1.0, 1.6], look: [0.12, 0.4, 0.1] },
  { p: 0.56, pos: [-0.05, 0.6, 1.8], look: [0.25, 0.1, 0.08] },
  { p: 0.62, pos: [1.5, 0.7, 3.6], look: [-0.45, 0, 0] },
  { p: 0.74, pos: [1.3, 0.35, 3.1], look: [-0.62, -0.05, 0] },
  { p: 0.84, pos: [0, 0.05, 6.4], look: [0, 0, 0] },
  { p: 1.0, pos: [0, 0.05, 9.2], look: [0, 0, 0] },
];
const win = (p, a, b, c, d) => Math.min(clamp01((p - a) / (b - a)), 1 - clamp01((p - c) / (d - c)));

export function filmScene(el, { ui, reduced }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
  const L = studioLights(scene, { key: 2.4, rim: 5.5, fill: 0.2, keyPos: [-5, 6, 5], rimPos: [5, 2, -5] });
  const top = new THREE.SpotLight(0xffffff, 40, 12, 0.5, 0.8, 1.2);
  top.position.set(-1, 5, 3);
  scene.add(top, top.target);
  const backLight = new THREE.DirectionalLight(0xdfe8ff, 3.5);
  backLight.position.set(0, 1, -5);
  scene.add(backLight);
  const base = { key: L.key.intensity, rim: L.rim.intensity, top: top.intensity, back: backLight.intensity };

  const watch = buildChrono();
  const pivot = new THREE.Group();
  pivot.add(watch.root);
  scene.add(pivot);

  const S = { target: reduced ? 0.84 : 0, p: reduced ? 0.84 : 0 };
  const pos = new THREE.Vector3(), look = new THREE.Vector3();
  let fovMul = 1, lastChapter = -1, narrow = false;

  function paintUI(p) {
    ui.s1.style.opacity = win(p, 0.02, 0.07, 0.22, 0.28).toFixed(3);
    ui.s2.style.opacity = win(p, 0.4, 0.45, 0.55, 0.6).toFixed(3);
    ui.s3.style.opacity = win(p, 0.64, 0.69, 0.78, 0.83).toFixed(3);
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
    const ch = p < 0.36 ? 0 : p < 0.6 ? 1 : p < 0.84 ? 2 : 3;
    if (ch !== lastChapter) {
      lastChapter = ch;
      ui.chapters.forEach((li, i) => li.classList.toggle('on', i === ch));
    }
  }

  return {
    el, scene, camera, state: S,
    resize(w, h) {
      const a = w / h;
      narrow = a < 1;
      fovMul = narrow ? Math.min(1.9, 1 / Math.pow(a, 0.8)) : 1;
      camera.clearViewOffset();
      if (narrow) camera.setViewOffset(w, h, 0, h * 0.1, w, h);
    },
    update(dt, t) {
      S.p = damp(S.p, S.target, 7, dt);
      const p = S.p;
      // montagem
      watch.asm.set(clamp01(p / 0.3), 0);
      watch.tick(t);
      // giro para o verso e de volta
      const toBack = smooth(clamp01((p - 0.58) / 0.14));
      const toFront = smooth(clamp01((p - 0.74) / 0.1));
      pivot.rotation.y = toBack * Math.PI + toFront * Math.PI;
      pivot.rotation.x = -0.32 * (1 - smooth(clamp01(p / 0.3)));
      pivot.rotation.z = 0.18 * (1 - smooth(clamp01(p / 0.34)));
      // câmera em tomadas
      sampleShots(KEYS, p, pos, look);
      if (narrow) look.x *= 0.25; // no desktop o relógio abre espaço para o texto ao lado
      camera.position.copy(pos);
      camera.lookAt(look);
      const fov = (p > 0.42 && p < 0.6 ? 34 : 30) * fovMul;
      if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = damp(camera.fov, fov, 4, dt); camera.updateProjectionMatrix(); }
      // luz baixa no final (como o fade do comercial)
      const dim = 1 - smooth(clamp01((p - 0.86) / 0.07));
      L.key.intensity = base.key * dim;
      L.rim.intensity = base.rim * dim;
      top.intensity = base.top * dim;
      backLight.intensity = base.back * dim;
      scene.environmentIntensity = 0.85 * dim;
      paintUI(p);
    },
  };
}
