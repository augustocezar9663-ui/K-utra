// VISUALIZADOR — abre um produto em tela cheia e roda o "filme" do vídeo:
// 1) peças voam e se encaixam  2) close no detalhe  3) giro para mostrar o verso
// 4) recuo para a pose de catálogo + nome revelado  5) o usuário gira com o dedo/mouse.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { studioLights, fitShadow } from '../materials.js';
import { sampleShots } from '../stage.js';

export function viewerScene(el, { builders, reduced, onReveal }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
  const L = studioLights(scene, { key: 2.6, rim: 5, fill: 0.25, keyPos: [-5, 6, 6], rimPos: [6, 3, -6], shadow: { size: 2 } });
  const back = new THREE.DirectionalLight(0xffffff, 2.2);
  back.position.set(0, 2, -6);
  scene.add(back);
  const pivot = new THREE.Group();
  scene.add(pivot);

  const cache = new Map();
  let model = null, tl = null, mode = 'film', revealed = false;
  const S = { a: 1, e: 0, cam: 0, spin: 0, explode: 0 };
  const pos = new THREE.Vector3(), look = new THREE.Vector3();
  let keys = null;

  const controls = new OrbitControls(camera, el);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 2.4;
  controls.maxDistance = 9;
  controls.autoRotateSpeed = 0.8;
  controls.enabled = false;
  controls.addEventListener('start', () => { controls.autoRotate = false; if (mode === 'film') skip(); });

  let fit = 1, pull = 1, lift = 0;
  function makeKeys(sh) {
    // trilho de câmera em "tomadas" ao longo de 0..1
    return [
      { p: 0.0, ...sh.wide },
      { p: 0.36, ...sh.hero },
      { p: 0.5, ...sh.macro },
      { p: 0.6, ...sh.macro, pos: sh.macro.pos.map((v, i) => v * (i === 2 ? 1.18 : 1.1)) },
      { p: 0.72, ...sh.back },
      { p: 0.88, ...sh.back },
      { p: 1.0, ...sh.hero, pos: sh.hero.pos.map((v) => v * pull), look: [sh.hero.look[0], sh.hero.look[1] - fit * lift, sh.hero.look[2]] },
    ];
  }

  const get = (id) => { if (!cache.has(id)) cache.set(id, builders[id]()); return cache.get(id); };
  function load(id) {
    if (model) pivot.remove(model.root);
    model = get(id);
    fit = model.radius;
    fitShadow(L.key, fit * 1.25);
    // pose final: abre um pouco o quadro e sobe o produto para o nome revelado caber embaixo
    // (em telas pequenas o nome não aparece, então o produto fica maior)
    const r = el.getBoundingClientRect();
    const showName = window.innerWidth > 900;
    pull = showName ? (r.width / Math.max(1, r.height) < 1 ? 1.08 : 1.16) : 1.02;
    lift = showName ? 0.2 : 0.03;
    pivot.add(model.root);
    keys = makeKeys(model.shots);
  }

  function play() {
    tl?.kill();
    mode = 'film';
    controls.enabled = false;
    controls.autoRotate = false;
    Object.assign(S, { a: reduced ? 1 : 0, cam: reduced ? 1 : 0, spin: 0 });
    revealed = false;
    onReveal?.(false);
    if (reduced) return finish();
    // a linha do tempo anda pelo relógio da cena (dt limitado em update), não pelo
    // relógio de parede: se um quadro travar, o filme pausa em vez de pular cenas.
    tl = window.gsap.timeline({ paused: true, onComplete: finish });
    tl.to(S, { a: 1, duration: 2.6, ease: 'power2.inOut' }, 0)
      .to(S, { cam: 0.36, duration: 2.6, ease: 'power1.inOut' }, 0)
      .to(S, { cam: 0.6, duration: 1.8, ease: 'power2.inOut' }, 2.6)
      .to(S, { cam: 0.88, duration: 1.6, ease: 'power2.inOut' }, 4.4)
      .to(S, { spin: Math.PI, duration: 1.6, ease: 'power2.inOut' }, 4.4)
      .to(S, { cam: 1, duration: 1.5, ease: 'power3.inOut' }, 6.1)
      .to(S, { spin: Math.PI * 2, duration: 1.5, ease: 'power3.inOut' }, 6.1)
      .add(reveal, 6.7);
  }
  function reveal() {
    if (revealed) return;
    revealed = true;
    onReveal?.(true);
  }
  function skip() {
    if (mode !== 'film') return;
    tl?.progress(1);
  }
  function finish() {
    mode = 'free';
    tl?.kill(); tl = null;
    S.a = 1; S.cam = 1; S.spin = 0;
    reveal();
    sampleShots(keys, 1, pos, look);
    camera.position.copy(pos);
    controls.target.copy(look);
    controls.enabled = true;
    controls.autoRotate = !reduced;
    controls.update();
  }

  const view = {
    el, scene, camera, enabled: false,
    // monta todos os modelos de antemão (para o pré-aquecimento de shaders/texturas)
    prepare(ids) { return ids.map((id) => [get(id).root, view]); },
    open(id) { load(id); S.explode = 0; S.e = 0; play(); },
    replay() { play(); },
    toggleExplode() { S.explode = S.explode ? 0 : 1; return !!S.explode; },
    close() { tl?.kill(); tl = null; controls.enabled = false; },
    resize(w, h) {
      const a = w / h;
      camera.fov = a < 1.1 ? 30 / Math.pow(a / 1.1, 0.85) : 30;
    },
    update(dt, t) {
      if (!model) return;
      if (tl && mode === 'film') tl.time(tl.time() + dt);
      S.e += (S.explode - S.e) * (1 - Math.exp(-5 * dt));
      model.asm.set(S.a, S.e);
      model.tick(t);
      pivot.rotation.y = S.spin;
      if (mode === 'film') {
        sampleShots(keys, S.cam, pos, look);
        camera.position.copy(pos);
        camera.lookAt(look);
      } else {
        controls.update();
      }
    },
  };
  return view;
}
