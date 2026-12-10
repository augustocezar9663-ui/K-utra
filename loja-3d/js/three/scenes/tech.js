// NOTEBOOK — a rolagem abre a tampa na dobradiça e a tela acende; rótulos HTML presos
// ao produto por linhas de chamada mostram tela, teclado, touchpad e corpo de alumínio.
import * as THREE from 'three';
import { buildNotebook } from '../models/notebook.js';
import { studioLights } from '../materials.js';
import { damp } from '../stage.js';

const _v = new THREE.Vector3();

export function techScene(el, { callouts, pointer, reduced }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  const nb = buildNotebook();
  studioLights(scene, { key: 2.4, rim: 4.2, fill: 0.25, blue: 0.4, violet: 0.25, keyPos: [-4, 6, 6], rimPos: [5, 2, -6], shadow: { size: nb.radius * 1.25 } });
  const pivot = new THREE.Group();
  pivot.add(nb.root);
  scene.add(pivot);

  const S = { target: reduced ? 1 : 0, e: reduced ? 1 : 0 };
  const items = [...callouts].map((node) => ({ node, anchor: nb.anchors[node.dataset.anchor] }));
  let W = 1, H = 1, narrow = false, px = 0, labW = 0;

  return {
    el, scene, camera, state: S,
    resize(w, h) {
      W = w; H = h;
      narrow = w < 560;
      camera.clearViewOffset();
      camera.setViewOffset(w, h, w * (narrow ? 0.1 : 0.13), 0, w, h);
      camera.fov = narrow ? 38 : 30;
      // palco estreito: rótulos só com o título, encostados na borda direita
      for (const it of items) it.node.classList.toggle('compact', narrow);
      // largura real do maior rótulo: a coluna de texto nunca sai da tela
      labW = Math.max(0, ...items.map((it) => it.node.lastElementChild.offsetWidth));
    },
    update(dt, t) {
      S.e = damp(S.e, S.target, 5, dt);
      px = damp(px, pointer.x, 2, dt);
      // tampa: abre até 0.7 da rolagem, desacelerando no fim; a tela acende depois
      const k = Math.min(1, S.e / 0.7), open = 1 - Math.pow(1 - k, 3) * (1 + 1.4 * k);
      nb.setLid(Math.max(0, Math.min(1, open)));
      nb.power = Math.min(1, Math.max(0, (S.e - 0.5) / 0.3));
      nb.tick(t);
      pivot.position.y = -0.3 + S.e * 0.06;
      pivot.rotation.y = -0.85 + S.e * 0.35 + (reduced ? 0 : Math.sin(t * 0.25) * 0.12) + px * 0.12;
      camera.position.set(-2.9, 2.7, 6.9);
      camera.lookAt(0, 0.05, 0);
      camera.updateMatrixWorld();
      scene.updateMatrixWorld();
      // rótulos: projeta a âncora e estica a linha até a coluna de texto
      const labelX = narrow ? W - labW - 16 : Math.min(W * 0.7, W - labW - 14);
      for (const it of items) {
        it.anchor.getWorldPosition(_v).project(camera);
        it.x = (_v.x * 0.5 + 0.5) * W;
        it.y = (-_v.y * 0.5 + 0.5) * H;
      }
      // rótulos muito próximos (teclado e placa-mãe): o texto se afasta, o ponto fica na peça
      const gap = narrow ? 17 : 44;
      let prev = -1e9;
      for (const it of [...items].sort((a, b) => a.y - b.y)) {
        it.ly = Math.max(it.y, prev + gap);
        prev = it.ly;
      }
      const op = Math.min(1, Math.max(0, (S.e - 0.6) / 0.3)).toFixed(3);
      for (const it of items) {
        it.node.style.transform = `translate(${it.x.toFixed(1)}px, ${it.y.toFixed(1)}px)`;
        it.node.style.setProperty('--w', `${Math.max(18, labelX - it.x).toFixed(1)}px`);
        it.node.lastElementChild.style.translate = `0 ${(it.ly - it.y).toFixed(1)}px`;
        it.node.style.opacity = op;
      }
    },
  };
}
