// TECNOLOGIA — vista explodida do KORE controlada pela rolagem,
// com rótulos HTML presos às peças por linhas de chamada.
import * as THREE from 'three';
import { buildKore } from '../models/kore.js';
import { studioLights } from '../materials.js';
import { damp } from '../stage.js';

const _v = new THREE.Vector3();

export function techScene(el, { callouts, pointer, reduced }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  studioLights(scene, { key: 2.4, rim: 4.2, fill: 0.25, keyPos: [-4, 6, 6], rimPos: [5, 2, -6] });
  const kore = buildKore();
  const pivot = new THREE.Group();
  pivot.add(kore.root);
  scene.add(pivot);

  const S = { target: reduced ? 1 : 0, e: reduced ? 1 : 0 };
  const items = [...callouts].map((node) => ({ node, anchor: kore.anchors[node.dataset.anchor] }));
  let W = 1, H = 1, narrow = false, px = 0, labW = 0;

  return {
    el, scene, camera, state: S,
    resize(w, h) {
      W = w; H = h;
      narrow = w < 560;
      camera.clearViewOffset();
      camera.setViewOffset(w, h, w * (narrow ? 0.2 : 0.17), 0, w, h);
      camera.fov = narrow ? 34 : 28;
      // largura real do maior rótulo: a coluna de texto nunca sai da tela
      labW = Math.max(0, ...items.map((it) => it.node.lastElementChild.offsetWidth));
    },
    update(dt, t) {
      S.e = damp(S.e, S.target, 5, dt);
      px = damp(px, pointer.x, 2, dt);
      kore.asm.set(1, S.e);
      kore.tick(t);
      pivot.position.y = -S.e * 0.62;
      pivot.rotation.y = -0.62 + (reduced ? 0 : Math.sin(t * 0.25) * 0.12) + px * 0.12;
      camera.position.set(-2.6, 2.5, 6.6);
      camera.lookAt(0, 0.05, 0);
      camera.updateMatrixWorld();
      scene.updateMatrixWorld();
      // rótulos: projeta a âncora e estica a linha até a coluna de texto
      const labelX = Math.min(W * (narrow ? 0.56 : 0.66), W - labW - 14);
      for (const it of items) {
        it.anchor.getWorldPosition(_v).project(camera);
        const x = (_v.x * 0.5 + 0.5) * W;
        const y = (-_v.y * 0.5 + 0.5) * H;
        const w = Math.max(18, labelX - x);
        it.node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        it.node.style.setProperty('--w', `${w.toFixed(1)}px`);
        it.node.style.opacity = Math.min(1, Math.max(0, (S.e - 0.45) / 0.35)).toFixed(3);
      }
    },
  };
}
