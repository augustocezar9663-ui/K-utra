// HERO — braço robótico segurando o KORE sobre uma plataforma iluminada.
// Entrada: o braço desce, o módulo se monta no ar (a animação do vídeo) e a garra fecha.
import * as THREE from 'three';
import { buildKore } from '../models/kore.js';
import { buildGripper } from '../models/gripper.js';
import { studioLights } from '../materials.js';
import { shadowTexture, glowSprite, floorTexture } from '../textures.js';
import { damp } from '../stage.js';

export function heroScene(el, { pointer, reduced }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const L = studioLights(scene, { key: 2.6, rim: 4.5, fill: 0.2, keyPos: [-5, 7, 6], rimPos: [6, 4, -5] });
  const spot = new THREE.SpotLight(0xffffff, 34, 14, 0.36, 0.75, 1.2);
  spot.position.set(0.4, 6.5, 1.5);
  scene.add(spot, spot.target);

  const rig = new THREE.Group();
  scene.add(rig);
  const kore = buildKore();
  rig.add(kore.root);
  const grip = buildGripper({ halfWidth: 0.8 });
  rig.add(grip.root);

  // plataforma
  const floorY = -1.72;
  const plat = new THREE.Group();
  plat.position.y = floorY;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), new THREE.MeshBasicMaterial({ map: floorTexture(), transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2;
  plat.add(floor);
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xd9ecff, toneMapped: false, transparent: true, opacity: 0.85 });
  const frame = (s, w, op) => {
    const g = new THREE.Group();
    const m = lineMat.clone(); m.opacity = op;
    for (const [x, z, sx, sz] of [[0, s / 2, s, w], [0, -s / 2, s, w], [s / 2, 0, w, s], [-s / 2, 0, w, s]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.01, sz), m);
      b.position.set(x, 0.006, z);
      g.add(b);
    }
    plat.add(g);
    return g;
  };
  frame(2.7, 0.014, 0.55);
  frame(2.3, 0.006, 0.18);
  const inset = new THREE.Mesh(new THREE.PlaneGeometry(2.66, 2.66), new THREE.MeshBasicMaterial({ color: 0x0c0e11 }));
  inset.rotation.x = -Math.PI / 2; inset.position.y = 0.003;
  plat.add(inset);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: glowSprite(), color: 0xbcd8ff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.01;
  plat.add(glow);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, opacity: 0.75, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012;
  plat.add(shadow);
  scene.add(plat);

  // poeira no feixe de luz
  const N = 160, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 3.2; pos[i * 3 + 1] = Math.random() * 5 - 1.6; pos[i * 3 + 2] = (Math.random() - 0.5) * 3.2; }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: glowSprite(), size: 0.05, color: 0xdfe9f5, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  const S = { a: reduced ? 1 : 0, open: reduced ? 0 : 1, drop: reduced ? 0 : 1, intro: !reduced };
  kore.asm.set(S.a, 0);
  grip.setOpen(S.open);

  const camBase = new THREE.Vector3(-1.5, 0.9, 8.4);
  const look = new THREE.Vector3(0, 0.05, 0);
  const cam = camBase.clone();
  let px = 0, py = 0, narrow = false, intro = null;

  const view = {
    el, scene, camera,
    resize(w, h) {
      narrow = w / h < 1.0;
      camera.clearViewOffset();
      if (narrow) {
        camera.fov = 30 * Math.min(1.75, 1 / Math.pow(w / h, 0.75));
        camera.setViewOffset(w, h, 0, h * 0.2, w, h);
      } else {
        camera.fov = 30;
        camera.setViewOffset(w, h, -w * (w > 1280 ? 0.17 : 0.14), h * 0.02, w, h);
      }
    },
    update(dt, t) {
      if (intro) { intro.time(intro.time() + dt); if (intro.progress() >= 1) { intro.kill(); intro = null; } }
      px = damp(px, pointer.x, 3, dt);
      py = damp(py, pointer.y, 3, dt);
      kore.asm.set(S.a, 0);
      grip.setOpen(S.open);
      kore.tick(t);
      const idle = reduced ? 0 : 1;
      rig.rotation.y = -0.55 + idle * (Math.sin(t * 0.32) * 0.3 + px * 0.25);
      rig.position.y = S.drop * 3.2 + idle * Math.sin(t * 0.9) * 0.05;
      shadow.material.opacity = 0.75 * (1 - S.drop);
      shadow.scale.setScalar(1 + S.drop * 0.6);
      dust.rotation.y = t * 0.03;
      cam.set(camBase.x + px * 0.5, camBase.y - py * 0.3, camBase.z);
      camera.position.copy(cam);
      camera.lookAt(look);
    },
    // chamada quando o carregamento termina
    intro(gsap) {
      if (!S.intro) return;
      S.intro = false;
      // relógio da cena (update), não o de parede: a entrada nunca pula quadros
      intro = gsap.timeline({ paused: true });
      intro.to(S, { drop: 0, duration: 1.7, ease: 'power3.out' }, 0)
        .to(S, { a: 1, duration: 2.3, ease: 'power2.inOut' }, 0.25)
        .to(S, { open: 0, duration: 0.7, ease: 'back.out(1.6)' }, 2.25);
      return intro;
    },
    lights: L,
  };
  return view;
}
