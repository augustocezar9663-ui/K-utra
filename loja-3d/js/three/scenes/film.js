// FILME — a desmontagem de um PC gamer, controlada pela rolagem.
// 0.00–0.08  o PC ligado (RGB, ventoinhas); ele é desligado e as ventoinhas param devagar
// 0.08–0.80  desmontagem passo a passo: vidro, cabos, placa de vídeo, cooler, memórias,
//            processador, ventoinhas, placa-mãe e fonte — cada peça vai para a bancada
// 0.80–0.88  a câmera sobe: todas as peças na bancada, com os nomes
// 0.88–0.95  remontagem rápida (o mesmo caminho, de trás para frente)
// 0.95–1.00  o PC liga de novo, a luz da sala baixa e o nome aparece
import * as THREE from 'three';
import { buildPC } from '../models/pc.js';
import { studioLights, fitShadow } from '../materials.js';
import { shadowTexture, glowSprite, benchMatTexture } from '../textures.js';
import { sampleShots, damp, clamp01, smooth } from '../stage.js';

const TD0 = 0.08, TD1 = 0.8, RE0 = 0.88, RE1 = 0.95;
const pOf = (u) => TD0 + (TD1 - TD0) * u;
const K = (p, pos, look, fov = 30) => ({ p, pos, look, fov });
const KEYS = [
  K(0.0, [4.6, 2.0, 7.8], [0, 0.05, 0]),
  K(0.055, [3.5, 1.25, 6.1], [0, 0.02, 0]),
  // vidro
  K(pOf(0.0), [3.2, 1.0, 5.4], [0.1, 0.1, 0.35]),
  K(pOf(0.07), [2.9, 0.9, 5.0], [0.0, 0.1, 0.2]),
  // cabos: plano médio pela esquerda (os três cabos à vista), aproxima e desce até a placa de vídeo
  K(pOf(0.085), [-0.6, 0.62, 2.75], [0.02, 0.33, -0.42]),
  K(pOf(0.14), [-0.42, 0.45, 2.55], [0.1, 0.22, -0.4]),
  K(pOf(0.178), [-0.35, 0.15, 2.0], [-0.4, -0.1, -0.1]),
  // placa de vídeo: parafusos de dedo do suporte, desencaixe e saída até a bancada
  K(pOf(0.195), [-0.42, 0.02, 1.32], [-0.97, -0.3, 0.28]),
  K(pOf(0.218), [-0.3, -0.02, 1.55], [-0.9, -0.32, 0.27]),
  K(pOf(0.24), [0.6, 0.05, 2.5], [-0.45, -0.3, 0.25]),
  K(pOf(0.265), [1.5, 0.15, 3.2], [-0.3, -0.35, 0.45]),
  K(pOf(0.3), [2.3, 0.55, 4.7], [-0.65, -0.8, 1.4]),
  // cooler: pela frente e à esquerda (a ventoinha sai para a direita, rumo à bancada); mergulha
  // por baixo das aletas para ver os parafusos de mola; recua para o giro e a saída
  K(pOf(0.318), [-0.55, 0.95, 1.95], [-0.4, 0.5, -0.2]),
  K(pOf(0.348), [-0.6, 0.85, 1.7], [-0.42, 0.48, -0.25]),
  K(pOf(0.364), [-0.45, 0.05, -0.15], [-0.5, 0.45, -0.37], 34),
  K(pOf(0.391), [-0.4, 0.08, -0.12], [-0.52, 0.48, -0.37], 34),
  K(pOf(0.405), [0.5, 0.9, 2.2], [-0.45, 0.6, -0.2]),
  K(pOf(0.442), [0.4, 1.2, 2.6], [-0.3, 0.3, 0.2]),
  // memórias
  K(pOf(0.465), [0.45, 1.02, 1.55], [-0.16, 0.56, -0.36]),
  K(pOf(0.53), [0.5, 0.95, 1.8], [-0.22, 0.5, -0.3]),
  // processador (macro)
  K(pOf(0.555), [-0.12, 0.95, 1.08], [-0.5, 0.6, -0.42], 28),
  K(pOf(0.63), [-0.02, 0.88, 1.2], [-0.48, 0.56, -0.38], 28),
  // ventoinhas (pela frente)
  K(pOf(0.66), [3.7, 0.55, 2.3], [0.6, 0.0, 0.1]),
  K(pOf(0.75), [3.6, 0.7, 3.2], [0.5, -0.2, 0.6]),
  // placa-mãe
  K(pOf(0.775), [1.6, 0.65, 3.3], [-0.35, 0.2, -0.3]),
  K(pOf(0.865), [2.0, 0.7, 4.6], [-0.2, -0.35, 0.8]),
  // fonte (por trás)
  K(pOf(0.895), [-3.3, 0.3, 2.7], [-1.0, -0.8, 0.2]),
  K(pOf(0.99), [-2.6, 1.3, 5.0], [-0.7, -0.95, 1.7]),
  // bancada vista de cima
  K(0.835, [1.0, 4.35, 7.1], [0.15, -0.95, 1.55], 32),
  K(0.875, [1.45, 4.45, 7.4], [0.2, -0.95, 1.5], 32),
  // remontagem e revelação
  K(0.92, [3.4, 2.2, 7.4], [0.15, -0.35, 0.8]),
  K(0.96, [3.4, 1.05, 7.6], [0, 0, 0]),
  K(1.0, [3.5, 1.0, 7.9], [0, 0, 0]),
];
// deslocamento do quadro: positivo leva o PC para a direita (texto à esquerda);
// no fim o PC sobe para o nome e os botões ficarem embaixo dele
const SHIFT = [[0, 0.14], [0.06, 0.14], [0.085, 0], [0.875, 0], [0.89, 0.12], [0.945, 0.12], [0.96, 0], [1, 0]];
const LIFT = [[0.95, 0], [0.98, 0.105]];
const win = (p, a, b, c, d) => Math.min(clamp01((p - a) / (b - a)), 1 - clamp01((p - c) / (d - c)));
function track(keys, p) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [p0, v0] = keys[i], [p1, v1] = keys[i + 1];
    if (p <= p1) return v0 + (v1 - v0) * smooth((p - p0) / (p1 - p0));
  }
  return keys[keys.length - 1][1];
}
// u da desmontagem para cada ponto da rolagem
function teardownAt(p) {
  if (p < RE0) return clamp01((p - TD0) / (TD1 - TD0));
  return 1 - smooth(clamp01((p - RE0) / (RE1 - RE0)));
}

export function filmScene(el, { ui, reduced }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
  const L = studioLights(scene, { key: 2.3, rim: 5, fill: 0.2, blue: 0.45, violet: 0.3, keyPos: [-4, 6, 6], rimPos: [5, 3, -5], shadow: { size: 2.6 } });
  fitShadow(L.key, 3.7); // a bancada inteira recebe sombra
  L.key.target.position.set(0, -0.6, 1.3);
  scene.add(L.key.target);
  const top = new THREE.SpotLight(0xffffff, 34, 16, 0.62, 0.8, 1.2);
  top.position.set(1.5, 6, 4.4);
  top.target.position.set(0, -0.6, 1.2);
  scene.add(top, top.target);
  const backLight = new THREE.DirectionalLight(0xdfe8ff, 2.6);
  backLight.position.set(-2, 2, -5);
  scene.add(backLight);
  const base = { key: L.key.intensity, rim: L.rim.intensity, fill: L.fill.intensity, top: top.intensity, back: backLight.intensity, blue: L.blue.intensity, violet: L.violet.intensity };

  const pc = buildPC();
  const pivot = new THREE.Group();
  pivot.add(pc.root);
  scene.add(pivot);
  const TD = pc.teardown;

  // chão: sombra de contato, a sombra real das peças na bancada e o reflexo colorido do RGB
  const floorY = -1.176;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.0), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, opacity: 0.6, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = floorY;
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.4), new THREE.MeshBasicMaterial({ map: glowSprite(), color: 0x6a5cff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  spill.rotation.x = -Math.PI / 2;
  spill.position.set(0.2, floorY + 0.005, 0.5);
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(11, 9), new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.42, transparent: true, depthWrite: false }));
  catcher.rotation.x = -Math.PI / 2;
  catcher.position.set(0, floorY + 0.002, 1.2);
  catcher.receiveShadow = true;
  // manta antiestática da bancada (aparece quando a primeira peça vai para lá)
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.1), new THREE.MeshStandardMaterial({ map: benchMatTexture(), roughness: 0.92, metalness: 0, transparent: true, opacity: 0, depthWrite: false }));
  mat.rotation.x = -Math.PI / 2;
  mat.position.set(0.3, floorY + 0.001, 2.13);
  mat.renderOrder = -2;
  catcher.renderOrder = -1;
  scene.add(shadow, mat, catcher, spill);

  const S = { target: reduced ? 0.985 : 0, p: reduced ? 0.985 : 0 };
  const pos = new THREE.Vector3(), look = new THREE.Vector3();
  let fovMul = 1, narrow = false, W = 1, H = 1, lastStep = -2;

  // rótulos das peças na bancada (HTML projetado sobre a cena)
  const tags = TD.labels.map((l) => {
    const node = document.createElement('div');
    node.className = 'td-label';
    node.innerHTML = `<i></i><b>${l.title}</b><span>${l.sub}</span>`;
    ui.labels.append(node);
    return { ...l, node };
  });
  const _v = new THREE.Vector3();
  function paintLabels(p) {
    const show = win(p, 0.815, 0.84, 0.874, 0.886);
    ui.labels.style.visibility = show > 0.01 ? 'visible' : 'hidden';
    if (show <= 0.01) return;
    const items = tags.map((t, i) => {
      t.obj.getWorldPosition(_v).project(camera);
      return { t, i, x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H };
    });
    // sem sobreposição: o rótulo que bate num já colocado desce, ligado à peça por uma linha
    items.sort((a, b) => a.y - b.y);
    const placed = [], LH = 32;
    for (const it of items) {
      const n = it.t.node;
      const bw = it.t.w || (it.t.w = n.offsetWidth);
      // perto da borda direita o rótulo vira para a esquerda do ponto
      const flip = it.x - 14 + bw > W - 6;
      const x0 = flip ? it.x + 14 - bw : it.x - 14, x1 = x0 + bw + 8;
      let y = it.y;
      for (let k = 0; k < 8; k++) {
        const hit = placed.find((q) => x0 < q.x1 && x1 > q.x0 && y < q.y + LH && y + LH > q.y);
        if (!hit) break;
        y = hit.y + LH;
      }
      placed.push({ x0, x1, y });
      n.style.opacity = clamp01(show * 1.4 - it.i * 0.05).toFixed(3);
      n.style.transform = `translate(${(x0 + 14).toFixed(1)}px, ${y.toFixed(1)}px)`;
      n.style.setProperty('--lead', `${(y - it.y).toFixed(1)}px`);
      n.classList.toggle('led', y - it.y > 1);
      n.classList.toggle('flip', flip);
    }
  }

  function paintUI(p, u) {
    const s1 = win(p, 0.0, 0.01, 0.05, 0.075);
    ui.s1.style.opacity = (p < 0.01 ? 1 : s1).toFixed(3);
    ui.s2.style.opacity = win(p, 0.82, 0.845, 0.87, 0.884).toFixed(3);
    ui.s3.style.opacity = win(p, 0.888, 0.9, 0.938, 0.952).toFixed(3);
    const ft = clamp01((p - 0.958) / 0.03);
    ui.title.style.opacity = ft.toFixed(3);
    ui.title.style.translate = `0 ${((1 - ft) * 24).toFixed(1)}px`;
    ui.title.style.visibility = ft > 0.01 ? 'visible' : 'hidden';
    for (const node of [ui.s1, ui.s2, ui.s3]) {
      const o = +node.style.opacity;
      node.style.translate = `0 ${((1 - o) * 18).toFixed(1)}px`;
      node.style.visibility = o > 0.01 ? 'visible' : 'hidden';
    }
    ui.bar.style.transform = `scaleX(${p.toFixed(4)})`;
    const sh = track(SHIFT, p) / 0.14;
    ui.shade.style.setProperty('--gl', Math.max(0, sh).toFixed(3));
    ui.shade.style.setProperty('--gr', Math.max(0, -sh).toFixed(3));
    // painel do passo atual
    const hud = win(p, TD0 - 0.012, TD0 + 0.004, TD1 - 0.004, TD1 + 0.012);
    ui.hud.style.opacity = hud.toFixed(3);
    ui.hud.style.visibility = hud > 0.01 ? 'visible' : 'hidden';
    ui.steps.style.opacity = hud.toFixed(3);
    ui.steps.style.visibility = ui.hud.style.visibility;
    let step = TD.steps.findIndex((s) => u < s.u[1]);
    if (p >= TD1) step = TD.steps.length; // todos feitos
    if (step === -1) step = TD.steps.length - 1;
    if (step !== lastStep) {
      lastStep = step;
      const s = TD.steps[Math.min(step, TD.steps.length - 1)];
      ui.num.textContent = String(Math.min(step, TD.steps.length - 1) + 1).padStart(2, '0');
      ui.stepTitle.textContent = s.title;
      ui.stepDesc.textContent = s.desc;
      ui.hud.classList.remove('swap');
      void ui.hud.offsetWidth; // reinicia a animação de troca
      ui.hud.classList.add('swap');
      ui.stepItems.forEach((li, i) => { li.classList.toggle('on', i === step); li.classList.toggle('done', i < step); });
    }
    const cur = TD.steps[Math.min(step, TD.steps.length - 1)];
    const k = clamp01((u - cur.u[0]) / (cur.u[1] - cur.u[0]));
    ui.stepBar.style.transform = `scaleX(${(step >= TD.steps.length ? 1 : k).toFixed(3)})`;
  }

  return {
    el, scene, camera, state: S,
    resize(w, h) {
      W = w; H = h;
      for (const t of tags) t.w = 0; // a largura dos rótulos muda com a tela
      const a = w / h;
      narrow = a < 1;
      fovMul = narrow ? Math.min(1.9, 1 / Math.pow(a, 0.8)) : 1;
    },
    update(dt, t) {
      S.p = damp(S.p, S.target, 7, dt);
      const p = S.p;
      const u = teardownAt(p);
      pc.setTeardown(u);
      mat.material.opacity = smooth(clamp01((u - 0.15) / 0.05));
      mat.visible = mat.material.opacity > 0.002;
      // liga → desliga (antes de abrir) → liga de novo no fim
      pc.power = 1 - smooth(clamp01((p - 0.035) / 0.04)) + smooth(clamp01((p - 0.948) / 0.03));
      pc.tick(t);
      pivot.rotation.y = 0;
      // câmera em tomadas
      const fovKey = sampleShots(KEYS, p, pos, look);
      camera.position.copy(pos);
      camera.lookAt(look);
      const fov = fovKey * fovMul;
      if (Math.abs(camera.fov - fov) > 0.05) camera.fov = damp(camera.fov, fov, 6, dt);
      camera.clearViewOffset();
      if (narrow) camera.setViewOffset(W, H, 0, H * 0.06, W, H);
      else camera.setViewOffset(W, H, -track(SHIFT, p) * W, track(LIFT, p) * H, W, H);
      camera.updateProjectionMatrix();
      // luz: bancada clara e neutra durante a desmontagem; no fim a sala apaga e o RGB domina
      // (0.86 na bancada: o gabinete branco não estoura de perto)
      const dimIntro = 0.86 - 0.24 * (1 - smooth(clamp01((p - 0.03) / 0.05)));
      const dim = dimIntro - 0.24 * smooth(clamp01((p - 0.95) / 0.04));
      L.key.intensity = base.key * dim;
      L.rim.intensity = base.rim * (0.4 + 0.6 * dim);
      L.fill.intensity = base.fill * dim;
      L.blue.intensity = base.blue * (1 + (1 - dim) * 0.8);
      L.violet.intensity = base.violet * (1 + (1 - dim) * 1.2);
      top.intensity = base.top * dim;
      backLight.intensity = base.back * dim;
      scene.environmentIntensity = 0.3 + 0.7 * dim;
      spill.material.opacity = 0.32 * clamp01(pc.power) * (0.45 + 0.55 * (1 - dim) / 0.38);
      paintUI(p, u);
      paintLabels(p);
    },
  };
}
