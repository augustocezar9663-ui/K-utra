// HERO — o smartphone flutua sobre uma plataforma iluminada nas cores da loja.
// Entrada: desce do alto já montado, pousa no ar sobre a plataforma e a tela acende.
import * as THREE from 'three';
import { buildPhone } from '../models/phone.js';
import { studioLights } from '../materials.js';
import { shadowTexture, glowSprite, floorTexture } from '../textures.js';
import { damp } from '../stage.js';

export function heroScene(el, { pointer, reduced }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const L = studioLights(scene, { key: 2.4, rim: 4.5, fill: 0.2, blue: 0.7, violet: 0.45, keyPos: [-5, 7, 6], rimPos: [6, 4, -5], shadow: { size: 1.8 } });
  const spot = new THREE.SpotLight(0xffffff, 30, 14, 0.36, 0.75, 1.2);
  spot.position.set(0.4, 6.5, 1.5);
  scene.add(spot, spot.target);

  const rig = new THREE.Group();
  scene.add(rig);
  const phone = buildPhone();
  phone.root.scale.setScalar(1.5);
  rig.add(phone.root);

  // plataforma
  const floorY = -1.72;
  const plat = new THREE.Group();
  plat.position.y = floorY;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), new THREE.MeshBasicMaterial({ map: floorTexture(), transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2;
  plat.add(floor);
  const ring = (r, w, color, op) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r - w, r, 128), new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true, opacity: op, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.006;
    plat.add(m);
    return m;
  };
  const rings = [ring(1.55, 0.012, 0x6f9bff, 0.75), ring(1.32, 0.005, 0xb9a4ff, 0.3), ring(1.9, 0.004, 0x5fd2ff, 0.18)];
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.53, 96), new THREE.MeshBasicMaterial({ color: 0x0a0c12 }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.003;
  plat.add(disc);
  const catcher = new THREE.Mesh(new THREE.CircleGeometry(1.9, 96), new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.4, transparent: true, depthWrite: false }));
  catcher.rotation.x = -Math.PI / 2; catcher.position.y = 0.013; catcher.receiveShadow = true;
  plat.add(catcher);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({ map: glowSprite(), color: 0x3d6dff, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = 0.01;
  plat.add(pool);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, opacity: 0.7, depthWrite: false }));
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

  const S = { power: reduced ? 1 : 0, drop: reduced ? 0 : 1, spin: reduced ? 0 : 1, intro: !reduced };
  phone.asm.set(1, 0);
  phone.power = S.power;

  const camBase = new THREE.Vector3(-1.5, 0.9, 8.4);
  const look = new THREE.Vector3(0, 0.05, 0);
  const cam = camBase.clone();
  let px = 0, py = 0, intro = null;

  const view = {
    el, scene, camera,
    resize(w, h) {
      camera.clearViewOffset();
      if (w / h < 1.0) {
        // tela em pé: celular um pouco menor e mais alto, a plataforma não invade o texto
        camera.fov = 32 * Math.min(1.75, 1 / Math.pow(w / h, 0.75));
        camera.setViewOffset(w, h, 0, h * 0.24, w, h);
      } else {
        camera.fov = 30;
        camera.setViewOffset(w, h, -w * (w > 1280 ? 0.17 : 0.14), h * 0.02, w, h);
      }
    },
    update(dt, t) {
      if (intro) { intro.time(intro.time() + dt); if (intro.progress() >= 1) { intro.kill(); intro = null; } }
      px = damp(px, pointer.x, 3, dt);
      py = damp(py, pointer.y, 3, dt);
      phone.power = S.power;
      phone.tick(t);
      const idle = reduced ? 0 : 1;
      rig.rotation.y = -0.5 + idle * (Math.sin(t * 0.32) * 0.32 + px * 0.3) - S.spin * 2.4;
      rig.rotation.z = idle * Math.sin(t * 0.5) * 0.03;
      rig.position.y = 0.12 + S.drop * 3.4 + idle * Math.sin(t * 0.9) * 0.06;
      const lit = 1 - S.drop;
      shadow.material.opacity = 0.7 * lit;
      shadow.scale.setScalar(1 + S.drop * 0.6 - idle * Math.sin(t * 0.9) * 0.04);
      pool.material.opacity = 0.38 * (0.35 + 0.65 * S.power) * (0.9 + idle * Math.sin(t * 1.3) * 0.1);
      rings[0].rotation.z = t * 0.05;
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
      intro.to(S, { drop: 0, duration: 1.8, ease: 'power3.out' }, 0)
        .to(S, { spin: 0, duration: 2.4, ease: 'power3.out' }, 0)
        .to(S, { power: 1, duration: 0.9, ease: 'power2.out' }, 1.35);
      return intro;
    },
    lights: L,
  };
  return view;
}
