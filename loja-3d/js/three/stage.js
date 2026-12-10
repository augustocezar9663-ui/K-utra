// Um único WebGLRenderer desenha todas as cenas do site.
// Cada "view" é um elemento HTML (data-view); a cena é desenhada no
// retângulo desse elemento com viewport + scissor. Um contexto WebGL só,
// recursos compartilhados e nada é desenhado fora da tela.
import * as THREE from 'three';
import { studioEnvironment } from './studio.js';
import { tickMaterials, setQuality } from './materials.js';

export function createStage(canvas, { dpr = 1.5, shadows = 2048 } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: true, alpha: true, powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Neutral (Khronos PBR Neutral): mantém a cor real dos produtos (laranja da pulseira,
  // violeta do vidro, RGB) sem o desvio de matiz do ACES
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  // sombras reais (PCF com raio: penumbra suave de softbox); shadows = resolução do mapa, 0 desliga
  renderer.shadowMap.enabled = shadows > 0;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  setQuality({ shadowMap: shadows });

  const pmrem = new THREE.PMREMGenerator(renderer);
  // estúdio de fotografia de produto: softboxes, faixas de recorte e dois painéis
  // nas cores da marca — é isso que aparece refletido no vidro e no metal
  const studio = studioEnvironment();
  const env = pmrem.fromScene(studio, 0.02).texture;
  pmrem.dispose();
  studio.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });

  const views = [];
  let W = 0, H = 0;
  let solo = null; // quando o visualizador está aberto, só ele é desenhado

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    if (w !== W || h !== H) { W = w; H = h; renderer.setSize(w, h, false); }
  }

  function add(view) {
    view.enabled = view.enabled ?? true;
    view.visible = false;
    view.scene.environment = env;
    views.push(view);
    return view;
  }

  function render(dt, t) {
    resize();
    tickMaterials(t);
    renderer.setScissorTest(false);
    renderer.clear(true, true, true);
    renderer.setScissorTest(true);
    for (const v of views) {
      if (!v.enabled || (solo && v !== solo)) { v.visible = false; continue; }
      const r = v.el.getBoundingClientRect();
      const vis = r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W;
      if (vis !== v.visible) { v.visible = vis; v.onVisible?.(vis); }
      if (!vis) continue;
      const bottom = H - r.bottom;
      renderer.setViewport(r.left, bottom, r.width, r.height);
      renderer.setScissor(r.left, bottom, r.width, r.height);
      if (v.w !== r.width || v.h !== r.height) {
        v.w = r.width; v.h = r.height;
        v.camera.aspect = r.width / r.height;
        v.resize?.(r.width, r.height);
        v.camera.updateProjectionMatrix();
      }
      v.update?.(dt, t, r);
      renderer.clearDepth();
      renderer.render(v.scene, v.camera);
    }
  }

  // Pré-aquecimento: compila os shaders e envia as texturas de todas as cenas
  // durante o carregamento. Sem isso, cada cena "engasga" ao aparecer pela 1ª vez.
  // extra: [[objeto, view]] — modelos que ainda vão entrar numa cena (visualizador).
  async function warm(extra = []) {
    const seen = new Set();
    const upload = (t) => { if (t && t.isTexture && !t.isRenderTargetTexture && !seen.has(t)) { seen.add(t); renderer.initTexture(t); } };
    const textures = (root) => root.traverse((o) => {
      const list = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of list) {
        for (const k in m) upload(m[k]);
        if (m.uniforms) for (const u of Object.values(m.uniforms)) upload(u.value);
      }
    });
    const jobs = [];
    for (const v of views) { textures(v.scene); jobs.push(renderer.compileAsync(v.scene, v.camera)); }
    for (const [root, v] of extra) { textures(root); jobs.push(renderer.compileAsync(root, v.camera, v.scene)); }
    await Promise.all(jobs);
    for (const prog of renderer.info.programs || []) prog.getUniforms(); // força o link agora
  }

  return {
    renderer, env, views, add, render, warm,
    setSolo(v) { solo = v; },
    get size() { return { W, H }; },
  };
}

// Câmera presa a um "trilho" de quadros-chave (posição + alvo + fov).
// Interpola por trechos com suavização — dá a sensação de tomadas de cinema.
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
export function sampleShots(keys, p, outPos, outLook) {
  if (p <= keys[0].p) return apply(keys[0], keys[0], 0, outPos, outLook);
  for (let i = 0; i < keys.length - 1; i++) {
    const k0 = keys[i], k1 = keys[i + 1];
    if (p <= k1.p) {
      const t = (p - k0.p) / Math.max(1e-6, k1.p - k0.p);
      return apply(k0, k1, smooth(t), outPos, outLook);
    }
  }
  const k = keys[keys.length - 1];
  return apply(k, k, 0, outPos, outLook);
}
function apply(k0, k1, t, outPos, outLook) {
  outPos.lerpVectors(_a.fromArray(k0.pos), _b.fromArray(k1.pos), t);
  outLook.lerpVectors(_a.fromArray(k0.look), _b.fromArray(k1.look), t);
  const fov0 = k0.fov ?? 30, fov1 = k1.fov ?? 30;
  return fov0 + (fov1 - fov0) * t;
}
export const smooth = (t) => t * t * (3 - 2 * t);
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const damp = (a, b, lambda, dt) => a + (b - a) * (1 - Math.exp(-lambda * dt));
