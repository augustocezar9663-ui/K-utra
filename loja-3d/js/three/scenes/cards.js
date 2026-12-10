// CARDS — cada produto da linha tem sua própria cena, sempre montado.
// Ao aparecer na tela pela primeira vez, sobe girando até o lugar; com o mouse em cima,
// aproxima, dá uma volta lenta para mostrar todos os lados e inclina na direção do cursor.
import * as THREE from 'three';
import { studioLights } from '../materials.js';
import { damp } from '../stage.js';

export function cardScene(el, card, model, { reduced }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  studioLights(scene, { key: 2.2, rim: 4, fill: 0.3, keyPos: [-4, 5, 6], rimPos: [5, 3, -5], shadow: { size: model.radius * 1.2, map: 1024 } });
  const pivot = new THREE.Group();
  pivot.add(model.root);
  scene.add(pivot);

  const S = { show: reduced ? 1 : 0, hover: 0, e: 0, tx: 0, ty: 0, spin: 0, played: reduced, seed: Math.random() * 10 };
  model.asm.set(1, 0);
  const fit = model.radius;

  card.addEventListener('pointerenter', () => { S.hover = 1; });
  card.addEventListener('pointerleave', () => { S.hover = 0; S.tx = 0; S.ty = 0; });
  card.addEventListener('pointermove', (ev) => {
    const r = card.getBoundingClientRect();
    S.tx = ((ev.clientX - r.left) / r.width - 0.5) * 2;
    S.ty = ((ev.clientY - r.top) / r.height - 0.5) * 2;
  });
  card.addEventListener('focus', () => { S.hover = 1; });
  card.addEventListener('blur', () => { S.hover = 0; });

  let rx = 0, ry = 0, fly = null;
  return {
    el, scene, camera, state: S,
    onVisible(v) {
      if (v && !S.played && window.gsap) {
        S.played = true;
        // anda pelo relógio da cena (ver update): um quadro lento não pula a entrada
        fly = window.gsap.timeline({ paused: true })
          .to(S, { show: 1, duration: 1.7, ease: 'power3.out' }, 0.1 + Math.random() * 0.25);
      }
    },
    resize(w, h) {
      const dist = fit * 2.95 / Math.min(1, w / h);
      camera.position.set(-dist * 0.42, dist * 0.32, dist * 0.85);
      camera.lookAt(0, -0.02, 0);
    },
    update(dt, t) {
      if (fly) { fly.time(fly.time() + dt); if (fly.progress() >= 1) { fly.kill(); fly = null; } }
      S.e = damp(S.e, S.hover, 4.5, dt);
      // com o mouse em cima, uma volta lenta; ao sair, termina a volta e para de frente
      if (S.hover && !reduced) S.spin += dt * 0.85 * S.e;
      else S.spin = damp(S.spin, Math.round(S.spin / (Math.PI * 2)) * Math.PI * 2, 2.2, dt);
      rx = damp(rx, S.ty * 0.22, 4, dt);
      ry = damp(ry, S.tx * 0.45, 4, dt);
      model.tick(t);
      const idle = reduced ? 0 : 1, k = 1 - S.show;
      pivot.rotation.set(rx, -0.35 + ry + S.spin + idle * Math.sin(t * 0.4 + S.seed) * 0.22 - k * 2.4, 0);
      pivot.position.y = idle * Math.sin(t * 0.9 + S.seed) * 0.04 - k * fit * 0.7 + S.e * fit * 0.05;
      pivot.scale.setScalar((1 + S.e * 0.07) * (0.8 + 0.2 * S.show));
    },
  };
}
