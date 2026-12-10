// Texturas geradas em canvas (nenhuma imagem externa além do logo da loja):
// mapas normais de acabamento (plástico, vidro fosco, tecido, couro, recartilhado),
// telas dos aparelhos, legendas do teclado, placas de circuito, RGB e brilhos.
import * as THREE from 'three';
import { BRAND } from '../config.js';

const FONT = '"Inter Tight","Inter",Arial,sans-serif';
let LOGO = null; // imagem do logo, entregue pelo main.js depois de carregada
export function setLogo(img) { LOGO = img; }

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}
function tex(c, { srgb = true, aniso = 4, repeat } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

// ---------- mapas normais (todos repetem sem emenda) ------------------------------------------
function normalFromHeight(size, h, strength, repeat) {
  const [c, g] = canvas(size);
  const img = g.createImageData(size, size);
  const H = (x, y) => h[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = -(H(x + 1, y) - H(x - 1, y)) * strength;
      const ny = (H(x, y + 1) - H(x, y - 1)) * strength;
      const l = Math.hypot(nx, ny, 1);
      const i = (y * size + x) * 4;
      img.data[i] = (nx / l * 0.5 + 0.5) * 255;
      img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255;
      img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return tex(c, { srgb: false, aniso: 8, repeat });
}
function valueNoise(size, period, seed) {
  const r = mulberry(seed);
  const grid = Float32Array.from({ length: period * period }, r);
  const out = new Float32Array(size * size);
  const f = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) {
    const v = y / size * period, y0 = Math.floor(v), fy = f(v - y0);
    const r0 = (y0 % period) * period, r1 = ((y0 + 1) % period) * period;
    for (let x = 0; x < size; x++) {
      const u = x / size * period, x0 = Math.floor(u), fx = f(u - x0);
      const c0 = x0 % period, c1 = (x0 + 1) % period;
      const a = grid[r0 + c0] + (grid[r0 + c1] - grid[r0 + c0]) * fx;
      const b = grid[r1 + c0] + (grid[r1 + c1] - grid[r1 + c0]) * fx;
      out[y * size + x] = a + (b - a) * fy;
    }
  }
  return out;
}
// micro textura (plástico injetado, vidro fosco, borracha)
export function noiseNormal({ size = 256, periods = [16, 32, 64], weights = [0.45, 0.35, 0.2], strength = 3, seed = 3, repeat = [3, 3] } = {}) {
  return once(`noise${size}${periods}${weights}${strength}${seed}${repeat}`, () => {
    const h = new Float32Array(size * size);
    periods.forEach((p, k) => { const n = valueNoise(size, p, seed + k * 17); for (let i = 0; i < h.length; i++) h[i] += n[i] * weights[k]; });
    return normalFromHeight(size, h, strength, repeat);
  });
}
// trama de tecido (tela de alto-falante)
export function weaveNormal({ size = 256, threads = 16, repeat = [10, 6] } = {}) {
  return once(`weave${threads}${repeat}`, () => {
    const h = new Float32Array(size * size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = x / size * threads, v = y / size * threads;
      const iu = Math.floor(u), iv = Math.floor(v);
      const warp = Math.sin(Math.PI * (v - iv)) * (0.62 + 0.38 * Math.cos(Math.PI * (u + iv)));
      const weft = Math.sin(Math.PI * (u - iu)) * (0.62 - 0.38 * Math.cos(Math.PI * (v + iu)));
      h[y * size + x] = Math.max(warp, weft);
    }
    return normalFromHeight(size, h, 2.2, repeat);
  });
}
// grão de couro (células de Worley)
export function grainNormal({ size = 256, cells = 22, repeat = [3, 3] } = {}) {
  return once(`grain${cells}${repeat}`, () => {
    const r = mulberry(21);
    const pts = Array.from({ length: cells * cells }, () => [r(), r()]);
    const h = new Float32Array(size * size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = x / size * cells, v = y / size * cells;
      const cx = Math.floor(u), cy = Math.floor(v);
      let f1 = 9, f2 = 9;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const gx = cx + i, gy = cy + j;
        const p = pts[((gy + cells) % cells) * cells + ((gx + cells) % cells)];
        const d = Math.hypot(gx + p[0] - u, gy + p[1] - v);
        if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
      }
      h[y * size + x] = Math.min(1, (f2 - f1) * 2.2);
    }
    return normalFromHeight(size, h, 1.6, repeat);
  });
}
// recartilhado / frisos (coroa do relógio, rodas, botões giratórios)
export function ridgeNormal({ count = 32, repeat = [1, 1] } = {}) {
  return once(`ridge${count}${repeat}`, () => {
    const size = 256, h = new Float32Array(size * size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = Math.abs(Math.sin(Math.PI * count * x / size));
    return normalFromHeight(size, h, 4, repeat);
  });
}

// chapa perfurada (frente do gabinete, fonte, grade da caixa de som): use como alphaMap
export function perforated({ cols = 10, hole = 0.36, repeat = [8, 8] } = {}) {
  return once(`perf${cols}${hole}${repeat}`, () => {
    const W = 128, dx = W / cols, H = Math.round(dx * Math.sqrt(3) * Math.round(cols / 2));
    const [c, g] = canvas(W, H);
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#000';
    const dy = dx * Math.sqrt(3) / 2;
    for (let row = -1; row * dy < H + dy; row++) for (let col = -1; col <= cols + 1; col++) {
      const x = col * dx + (row % 2 ? dx / 2 : 0), y = row * dy;
      g.beginPath(); g.arc(x, y, dx * hole, 0, Math.PI * 2); g.fill();
    }
    return tex(c, { srgb: false, repeat });
  });
}

// ---------- luz ------------------------------------------------------------------------------
// arco-íris para o RGB: o deslocamento é animado em materials.tickMaterials (todos em sincronia)
export function rainbowTexture() {
  return once('rainbow', () => {
    const [c, g] = canvas(512, 4);
    const grd = g.createLinearGradient(0, 0, 512, 0);
    const stops = ['#ff2d55', '#ff7a1a', '#ffd21f', '#2fe07a', '#19d3ff', '#2f6bff', '#8b5cf6', '#ff2db4', '#ff2d55'];
    stops.forEach((s, i) => grd.addColorStop(i / (stops.length - 1), s));
    g.fillStyle = grd; g.fillRect(0, 0, 512, 4);
    const t = tex(c, { aniso: 1 });
    t.wrapS = THREE.RepeatWrapping;
    return t;
  });
}
export function glowSprite() {
  return once('glow', () => {
    const [c, g] = canvas(128);
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.22, 'rgba(255,255,255,.5)');
    grd.addColorStop(0.55, 'rgba(255,255,255,.12)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    return tex(c);
  });
}
// halo em anel (ventoinhas RGB)
export function ringGlow() {
  return once('ringglow', () => {
    const [c, g] = canvas(256);
    const grd = g.createRadialGradient(128, 128, 60, 128, 128, 128);
    grd.addColorStop(0, 'rgba(255,255,255,0)');
    grd.addColorStop(0.42, 'rgba(255,255,255,.75)');
    grd.addColorStop(0.55, 'rgba(255,255,255,.3)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    return tex(c);
  });
}
export function shadowTexture() {
  return once('shadow', () => {
    const [c, g] = canvas(256);
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, 'rgba(0,0,0,.9)');
    grd.addColorStop(0.45, 'rgba(0,0,0,.42)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    return tex(c);
  });
}
// chão do estúdio: grade fina que some em direção às bordas
export function floorTexture() {
  return once('floor', () => {
    const S = 1024, C = S / 2;
    const [c, g] = canvas(S);
    g.fillStyle = '#0a0b10'; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(160,190,255,.12)'; g.lineWidth = 2;
    for (let i = 0; i <= 32; i++) {
      const p = (i / 32) * S;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, S); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(S, p); g.stroke();
    }
    g.globalCompositeOperation = 'destination-in';
    const grd = g.createRadialGradient(C, C, 0, C, C, C);
    grd.addColorStop(0, 'rgba(0,0,0,1)'); grd.addColorStop(0.45, 'rgba(0,0,0,.85)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, S, S);
    return tex(c, { aniso: 8 });
  });
}

// manta antiestática da bancada: borracha grafite, grade fina, régua na borda e nome da loja
export function benchMatTexture() {
  return once('benchmat', () => {
    const PX = 320, Wu = 4.4, Hu = 3.1, W = Math.round(Wu * PX), H = Math.round(Hu * PX);
    const [c, g] = canvas(W, H);
    g.fillStyle = '#1d2026'; g.fillRect(0, 0, W, H);
    const cell = PX * 0.1;
    for (let i = 0, x = 0; x <= W; i++, x += cell) { g.fillStyle = i % 5 ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.07)'; g.fillRect(Math.round(x), 0, 2, H); }
    for (let i = 0, y = 0; y <= H; i++, y += cell) { g.fillStyle = i % 5 ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.07)'; g.fillRect(0, Math.round(y), W, 2); }
    // régua na borda da frente
    g.fillStyle = 'rgba(255,255,255,.28)';
    for (let i = 0, x = cell; x < W - cell; i++, x += cell / 2) g.fillRect(Math.round(x), H - 40, 2, i % 10 === 0 ? 22 : i % 2 ? 8 : 14);
    g.font = `500 22px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.3)';
    for (let i = 1; i * cell * 5 < W - cell; i++) g.fillText(String(i * 5), Math.round(cell + i * cell * 5 - 12), H - 48);
    g.font = `500 26px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.26)';
    g.fillText(`${BRAND?.name || 'inova INFORCEL'}  ·  bancada técnica  ·  ESD`, 56, 70);
    // borda com cantos arredondados (fora dela fica transparente)
    g.globalCompositeOperation = 'destination-in';
    g.beginPath(); g.roundRect ? g.roundRect(6, 6, W - 12, H - 12, 34) : g.rect(6, 6, W - 12, H - 12); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 4;
    g.beginPath(); g.roundRect ? g.roundRect(8, 8, W - 16, H - 16, 32) : g.rect(8, 8, W - 16, H - 16); g.stroke();
    return tex(c, { aniso: 8 });
  });
}

// ---------- telas ------------------------------------------------------------------------------
// papel de parede "aurora" nas cores do logo (azul → violeta → verde)
function aurora(g, W, H, seed = 5) {
  const r = mulberry(seed);
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#05081a'); bg.addColorStop(0.55, '#090a24'); bg.addColorStop(1, '#03040c');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  const blobs = [['47,107,255', 0.3, 0.32, 0.75], ['139,92,246', 0.72, 0.42, 0.7], ['25,211,255', 0.2, 0.62, 0.5], ['47,224,122', 0.78, 0.78, 0.55], ['255,45,180', 0.55, 0.15, 0.35]];
  for (const [rgb, x, y, s] of blobs) {
    const R = Math.max(W, H) * s * (0.85 + r() * 0.3);
    const grd = g.createRadialGradient(x * W, y * H, 0, x * W, y * H, R);
    grd.addColorStop(0, `rgba(${rgb},.55)`); grd.addColorStop(0.5, `rgba(${rgb},.16)`); grd.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
  }
  // fitas de luz (como o degradê das letras do logo)
  for (let k = 0; k < 7; k++) {
    const y0 = H * (0.35 + k * 0.07), amp = H * (0.06 + r() * 0.05);
    const grd = g.createLinearGradient(0, 0, W, 0);
    grd.addColorStop(0, 'rgba(25,211,255,0)'); grd.addColorStop(0.3, 'rgba(25,211,255,.55)');
    grd.addColorStop(0.6, 'rgba(139,92,246,.5)'); grd.addColorStop(1, 'rgba(47,224,122,0)');
    g.strokeStyle = grd; g.lineWidth = Math.max(1.5, W * 0.004) * (1 + r() * 2);
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const x = (i / 60) * W, y = y0 + Math.sin(i / 60 * Math.PI * 2 + k * 0.7) * amp + Math.sin(i / 9 + k) * amp * 0.2;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
  }
  g.globalCompositeOperation = 'source-over';
}
function drawLogo(g, cx, cy, w, alpha = 1) {
  if (!LOGO) return;
  const h = w * LOGO.height / LOGO.width;
  g.save(); g.globalAlpha = alpha; g.drawImage(LOGO, cx - w / 2, cy - h / 2, w, h); g.restore();
}
function statusIcons(g, x, y, s, color = '#fff') {
  g.fillStyle = color;
  for (let i = 0; i < 4; i++) g.fillRect(x + i * s * 0.32, y - s * (0.3 + i * 0.18), s * 0.22, s * (0.3 + i * 0.18));
  const bx = x + s * 1.6;
  g.strokeStyle = color; g.lineWidth = s * 0.08;
  g.strokeRect(bx, y - s * 0.78, s * 1.3, s * 0.72);
  g.fillRect(bx + s * 0.12, y - s * 0.66, s * 0.95, s * 0.48);
  g.fillRect(bx + s * 1.34, y - s * 0.55, s * 0.08, s * 0.26);
}

export function phoneScreen() {
  return once('phone', () => {
    const W = 540, H = 1170;
    const [c, g] = canvas(W, H);
    aurora(g, W, H, 7);
    g.fillStyle = '#fff'; g.textAlign = 'center';
    g.font = `500 30px ${FONT}`; g.textAlign = 'left'; g.fillText('10:30', 54, 74);
    statusIcons(g, W - 150, 72, 26);
    g.textAlign = 'center';
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `500 30px ${FONT}`; g.fillText('Guajará-Mirim', W / 2, 238);
    g.fillStyle = '#fff'; g.font = `300 196px ${FONT}`; g.fillText('10:30', W / 2, 420);
    drawLogo(g, W / 2, 640, 300, 0.95);
    // notificação
    g.fillStyle = 'rgba(255,255,255,.14)';
    g.beginPath(); g.roundRect(40, 820, W - 80, 118, 30); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `500 26px ${FONT}`; g.fillText('Novidades na loja', 74, 868);
    g.fillStyle = 'rgba(255,255,255,.7)'; g.font = `400 24px ${FONT}`; g.fillText('Venha conhecer os lançamentos.', 74, 906);
    // atalhos da tela de bloqueio
    for (const x of [96, W - 96]) { g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(x, H - 150, 46, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(W / 2 - 80, H - 34, 160, 8);
    // câmera frontal (furo na tela)
    g.fillStyle = '#000'; g.beginPath(); g.arc(W / 2, 48, 22, 0, Math.PI * 2); g.fill();
    return tex(c, { aniso: 8 });
  });
}

export function laptopScreen() {
  return once('laptop', () => {
    const W = 1280, H = 800;
    const [c, g] = canvas(W, H);
    aurora(g, W, H, 11);
    drawLogo(g, W / 2, H * 0.44, 560, 1);
    g.fillStyle = 'rgba(255,255,255,.82)'; g.font = `500 22px ${FONT}`; g.textAlign = 'center';
    g.fillText('INFORMÁTICA E CELULARES', W / 2, H * 0.44 + 132);
    // barra superior e dock
    g.fillStyle = 'rgba(8,10,20,.45)'; g.fillRect(0, 0, W, 30);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `500 16px ${FONT}`; g.textAlign = 'right'; g.fillText('10:30', W - 18, 21);
    g.fillStyle = 'rgba(255,255,255,.14)';
    g.beginPath(); g.roundRect(W / 2 - 250, H - 86, 500, 68, 20); g.fill();
    const cols = ['#2f6bff', '#19d3ff', '#8b5cf6', '#2fe07a', '#ffd21f', '#ff5a5f'];
    cols.forEach((col, i) => {
      const grd = g.createLinearGradient(0, H - 76, 0, H - 28);
      grd.addColorStop(0, col); grd.addColorStop(1, 'rgba(0,0,0,.35)');
      g.fillStyle = grd; g.beginPath(); g.roundRect(W / 2 - 230 + i * 78, H - 76, 50, 50, 13); g.fill();
    });
    return tex(c, { aniso: 8 });
  });
}

export function watchFace() {
  return once('watch', () => {
    const W = 396, H = 480;
    const [c, g] = canvas(W, H);
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.textAlign = 'center';
    g.fillStyle = '#ff7a1a'; g.font = `500 26px ${FONT}`; g.fillText('TER  09', W / 2, 74);
    g.fillStyle = '#fff'; g.font = `300 150px ${FONT}`; g.fillText('10:09', W / 2, 238);
    const ring = (x, y, p, col, label) => {
      g.lineWidth = 12; g.lineCap = 'round';
      g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(x, y, 44, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = col; g.beginPath(); g.arc(x, y, 44, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke();
      g.fillStyle = '#fff'; g.font = `500 24px ${FONT}`; g.fillText(label, x, y + 9);
    };
    ring(80, 360, 0.82, '#2fe07a', '82');
    ring(W / 2, 360, 0.64, '#ff7a1a', '♥');
    ring(W - 80, 360, 0.45, '#19d3ff', '28°');
    return tex(c, { aniso: 8 });
  });
}

// ---------- eletrônica -------------------------------------------------------------------------
export function pcbTexture(seed = 7, label = 'REV 2.1', base = '#0b0d0e') {
  return once(`pcb${seed}${label}${base}`, () => {
    const [c, g] = canvas(1024);
    const r = mulberry(seed);
    g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
    g.lineCap = 'round';
    for (let i = 0; i < 190; i++) {
      let x = Math.floor(r() * 32) * 32, y = Math.floor(r() * 32) * 32;
      g.strokeStyle = r() > 0.25 ? 'rgba(176,141,87,.5)' : 'rgba(200,205,210,.3)';
      g.lineWidth = r() > 0.8 ? 5 : 2.2;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        const dir = Math.floor(r() * 4), len = 32 + Math.floor(r() * 5) * 32;
        if (dir === 0) x += len; else if (dir === 1) y += len;
        else if (dir === 2) { x += len; y += len; } else { x += len; y -= len; }
        g.lineTo(x, y);
      }
      g.stroke();
      g.fillStyle = 'rgba(196,160,102,.8)';
      g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 70; i++) {
      g.fillStyle = 'rgba(190,160,110,.7)';
      const x = r() * 1000, y = r() * 1000, w = 10 + r() * 18;
      for (let k = 0; k < 6; k++) g.fillRect(x + k * (w + 4), y, w, 7);
    }
    g.fillStyle = 'rgba(235,238,240,.75)';
    g.font = `500 26px ${FONT}`;
    g.fillText(`${BRAND.short} ${label}`, 40, 990);
    g.font = `500 18px ${FONT}`;
    for (let i = 0; i < 14; i++) g.fillText(['C', 'R', 'U', 'Q', 'L'][i % 5] + (10 + i * 7), 60 + r() * 900, 60 + r() * 880);
    return tex(c);
  });
}
// tampa metálica do processador, com gravação a laser
export function ihsTexture() {
  return once('ihs', () => {
    const [c, g] = canvas(512);
    g.fillStyle = '#c9ccd0'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; g.fillRect(0, Math.random() * 512, 512, 1); }
    g.fillStyle = 'rgba(70,74,80,.75)'; g.textAlign = 'left';
    g.font = `500 44px ${FONT}`; g.fillText('X-CORE 12', 70, 210);
    g.font = `400 28px ${FONT}`; g.fillText('12 NÚCLEOS · 24 THREADS', 70, 262);
    g.fillText('SN 2026-1209-0427', 70, 306);
    g.beginPath(); g.moveTo(40, 470); g.lineTo(80, 470); g.lineTo(40, 430); g.closePath(); g.fill();
    return tex(c, { aniso: 8 });
  });
}
export function labelTexture(text, { w = 1024, h = 256, size = 150, color = 'rgba(235,240,245,.9)', weight = 300, spacing = 0, bg = null, align = 'center', sub = null } = {}) {
  return once(`label${text}${w}${h}${size}${color}${weight}${spacing}${bg}${align}${sub}`, () => {
    const [c, g] = canvas(w, h);
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
    g.font = `${weight} ${size}px ${FONT}`;
    if ('letterSpacing' in g) g.letterSpacing = `${spacing}px`;
    const x = align === 'center' ? w / 2 : w * 0.06;
    g.fillText(text, x, sub ? h * 0.4 : h / 2);
    if (sub) { g.font = `400 ${Math.round(size * 0.42)}px ${FONT}`; g.globalAlpha = 0.7; g.fillText(sub, x, h * 0.72); }
    return tex(c, { aniso: 8 });
  });
}
// legendas de uma fileira do teclado (desenhadas sobre o topo das teclas)
export function legendTexture(row, unit, { color = 'rgba(70,74,82,.9)' } = {}) {
  const total = row.reduce((s, k) => s + k[1], 0);
  return once(`leg${row.map((k) => k.join(':')).join('|')}`, () => {
    const px = 128, [c, g] = canvas(Math.round(total * px), px);
    g.fillStyle = color; g.textBaseline = 'middle';
    let x = 0;
    for (const [label, w] of row) {
      const big = label.length === 1;
      g.font = `500 ${big ? 46 : 26}px ${FONT}`;
      g.textAlign = big ? 'center' : 'left';
      g.fillText(label, big ? (x + w / 2) * px : x * px + 26, big ? px * 0.42 : px * 0.36);
      x += w;
    }
    return tex(c, { aniso: 8 });
  });
}
// contatos dourados (LGA) da parte de baixo do processador
export function padsTexture() {
  return once('pads', () => {
    const [c, g] = canvas(512);
    g.fillStyle = '#173f2d'; g.fillRect(0, 0, 512, 512);
    g.fillStyle = '#d8b15e';
    for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) {
      if (x > 13 && x < 26 && y > 13 && y < 26) continue;
      g.beginPath(); g.arc(18 + x * 12, 18 + y * 12, 3.6, 0, Math.PI * 2); g.fill();
    }
    return tex(c, { aniso: 8 });
  });
}

// ---------- acabamentos de superfície ---------------------------------------------------------
// Um mapa RGBA que repete sem emenda: R,G = inclinação do micro relevo, B = variação de rugosidade.
// É aplicado pelo shader de materials.js em projeção triplanar no espaço do objeto (densidade
// igual em qualquer peça, sem depender de UV). Cada tipo imita um processo de fabricação.
const FINISH = {
  peel: { h: [[5, 0.55], [9, 0.3], [24, 0.15]], r: [[10, 0.5], [36, 0.5]], s: 16 }, // pintura eletrostática ("casca de laranja")
  grain: { h: [[24, 0.3], [48, 0.4], [96, 0.3]], r: [[10, 0.5], [36, 0.5]], s: 5 }, // plástico injetado texturizado
  blast: { h: [[64, 0.5], [128, 0.5]], r: [[14, 0.6], [48, 0.4]], s: 2.4 }, // metal jateado / anodizado
  satin: { h: [[40, 0.5], [96, 0.5]], r: [[6, 0.5], [20, 0.5]], s: 2.2 }, // quase liso: só tira o aspecto "de computador"
  rubber: { h: [[16, 0.4], [32, 0.35], [64, 0.25]], r: [[8, 0.5], [24, 0.5]], s: 7 }, // borracha / soft touch
  leather: { cells: 26, r: [[6, 0.5], [18, 0.5]], s: 2.4 }, // grão de couro
};
export function finishTexture(kind) {
  return once(`finish-${kind}`, () => {
    const S = 256, f = FINISH[kind] || FINISH.grain;
    const h = new Float32Array(S * S), rough = new Float32Array(S * S);
    if (f.cells) {
      const r = mulberry(77), n = f.cells;
      const pts = Array.from({ length: n * n }, () => [r(), r()]);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const u = x / S * n, v = y / S * n, cx = Math.floor(u), cy = Math.floor(v);
        let f1 = 9, f2 = 9;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
          const gx = cx + i, gy = cy + j, p = pts[((gy + n) % n) * n + ((gx + n) % n)];
          const d = Math.hypot(gx + p[0] - u, gy + p[1] - v);
          if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
        }
        h[y * S + x] = Math.min(1, (f2 - f1) * 2.2);
      }
    } else {
      f.h.forEach(([p, w], k) => { const n = valueNoise(S, p, 101 + k * 13 + kind.length * 7); for (let i = 0; i < h.length; i++) h[i] += n[i] * w; });
    }
    f.r.forEach(([p, w], k) => { const n = valueNoise(S, p, 211 + k * 7 + kind.length * 3); for (let i = 0; i < rough.length; i++) rough[i] += n[i] * w; });
    const [c, g] = canvas(S);
    const img = g.createImageData(S, S);
    const H = (x, y) => h[((y + S) % S) * S + ((x + S) % S)];
    const cl = (v) => Math.max(-1, Math.min(1, v));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      img.data[i] = 128 + 127 * cl(-(H(x + 1, y) - H(x - 1, y)) * f.s);
      img.data[i + 1] = 128 + 127 * cl((H(x, y + 1) - H(x, y - 1)) * f.s);
      img.data[i + 2] = 255 * Math.max(0, Math.min(1, rough[y * S + x]));
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return tex(c, { srgb: false, aniso: 8, repeat: [1, 1] });
  });
}

// ---------- placa de circuito realista --------------------------------------------------------
// Máscara de solda preta fosca, trilhas em barramentos com curvas de 45° (levemente em relevo e
// mais brilhantes), vias prateadas, pads dourados e serigrafia branca. Gera três mapas do mesmo
// desenho: cor, relevo (normal) e rugosidade/metal (G/B), aplicados em projeção plana (box UV).
export function pcbMaps(seed = 7, label = 'REV 2.1') {
  return once(`pcbm${seed}${label}`, () => {
    const S = 1024, r = mulberry(seed);
    const [cc, gc] = canvas(S); // cor
    const [hc, gh] = canvas(S); // relevo
    const [oc, go] = canvas(S); // G = rugosidade, B = metal
    gc.fillStyle = '#0a0c0d'; gc.fillRect(0, 0, S, S);
    gh.fillStyle = '#000'; gh.fillRect(0, 0, S, S);
    go.fillStyle = 'rgb(0,150,0)'; go.fillRect(0, 0, S, S);
    const all = [[gc, '#14181a', '#0a0c0d'], [gh, '#787878', '#000'], [go, 'rgb(0,112,0)', 'rgb(0,150,0)']];
    for (const [g] of all) { g.lineCap = 'butt'; g.lineJoin = 'miter'; }
    // barramento: n trilhas paralelas (traço largo + traços estreitos alternando cor de trilha e de fundo)
    const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const ends = [];
    for (let b = 0; b < 46; b++) {
      const n = [1, 2, 3, 4, 4, 6, 8][Math.floor(r() * 7)], tw = 2.6, gw = 3.4;
      let x = Math.round(r() * S / 16) * 16, y = Math.round(r() * S / 16) * 16, d = Math.floor(r() * 8);
      const pts = [[x, y]];
      for (let k = 0, segs = 2 + Math.floor(r() * 4); k < segs; k++) {
        const len = 30 + r() * 190, [dx, dy] = DIRS[d], l = dx && dy ? len / Math.SQRT2 : len;
        x += dx * l; y += dy * l; pts.push([x, y]);
        d = (d + (r() < 0.5 ? 1 : 7)) % 8;
      }
      const W = n * tw + (n - 1) * gw;
      for (const [g, on, off] of all) {
        let w = W, trace = true;
        while (w > 0.5) {
          g.strokeStyle = trace ? on : off; g.lineWidth = w;
          g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke();
          w -= 2 * (trace ? tw : gw); trace = !trace;
        }
      }
      ends.push(pts[0], pts[pts.length - 1]);
    }
    // vias (anel prateado com furo) nas pontas e espalhadas
    const via = (x, y, rad = 4.2) => {
      gc.fillStyle = '#8d9297'; gc.beginPath(); gc.arc(x, y, rad, 0, Math.PI * 2); gc.fill();
      gc.fillStyle = '#050606'; gc.beginPath(); gc.arc(x, y, rad * 0.42, 0, Math.PI * 2); gc.fill();
      gh.fillStyle = '#9a9a9a'; gh.beginPath(); gh.arc(x, y, rad, 0, Math.PI * 2); gh.fill();
      go.fillStyle = 'rgb(0,70,255)'; go.beginPath(); go.arc(x, y, rad, 0, Math.PI * 2); go.fill();
    };
    for (const [x, y] of ends) via(x, y);
    for (let i = 0; i < 120; i++) via(r() * S, r() * S, 3.2);
    // serigrafia: contornos de componentes com o nome ao lado
    gc.font = `600 13px ${FONT}`;
    const silk = (x, y, w, h, name) => {
      for (const [g, col] of [[gc, 'rgba(214,218,222,.82)'], [gh, '#5a5a5a'], [go, 'rgb(0,190,0)']]) {
        g.strokeStyle = col; g.lineWidth = 2;
        g.strokeRect(x, y, w, h);
        g.fillStyle = col; g.beginPath(); g.arc(x - 6, y - 6, 2.5, 0, Math.PI * 2); g.fill();
      }
      gc.fillStyle = 'rgba(214,218,222,.82)'; gc.fillText(name, x, y + h + 15);
      // pads dourados nas pontas (componentes SMD)
      if (w < 60 && h < 40) for (const px of [x + 2, x + w - 9]) {
        gc.fillStyle = '#c9a25a'; gc.fillRect(px, y + 2, 7, h - 4);
        go.fillStyle = 'rgb(0,60,255)'; go.fillRect(px, y + 2, 7, h - 4);
        gh.fillStyle = '#a0a0a0'; gh.fillRect(px, y + 2, 7, h - 4);
      }
    };
    const pre = ['C', 'R', 'U', 'Q', 'L', 'D', 'FB'];
    for (let i = 0; i < 64; i++) {
      const big = r() < 0.2, w = big ? 60 + r() * 90 : 20 + r() * 30, h = big ? 40 + r() * 70 : 12 + r() * 14;
      silk(r() * (S - w - 30) + 15, r() * (S - h - 40) + 15, w, h, pre[Math.floor(r() * pre.length)] + (100 + Math.floor(r() * 400)));
    }
    // pontos de teste dourados
    for (let i = 0; i < 40; i++) {
      const x = r() * S, y = r() * S;
      gc.fillStyle = '#d0aa60'; gc.beginPath(); gc.arc(x, y, 5, 0, Math.PI * 2); gc.fill();
      go.fillStyle = 'rgb(0,55,255)'; go.beginPath(); go.arc(x, y, 5, 0, Math.PI * 2); go.fill();
    }
    gc.fillStyle = 'rgba(230,233,236,.9)'; gc.font = `600 24px ${FONT}`;
    gc.fillText(`${BRAND.short} ${label}`, 40, S - 34);
    // relevo → normal
    const src = gh.getImageData(0, 0, S, S).data, hgt = new Float32Array(S * S);
    for (let i = 0; i < hgt.length; i++) hgt[i] = src[i * 4] / 255;
    const map = tex(cc, { aniso: 8 });
    const normalMap = normalFromHeight(S, hgt, 1.6);
    const orm = tex(oc, { srgb: false, aniso: 8 });
    for (const t of [map, normalMap, orm]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    return { map, normalMap, orm };
  });
}

// pasta térmica espalhada pela pressão do cooler (mancha em X com borda irregular)
export function pasteTexture() {
  return once('paste', () => {
    const S = 256, [c, g] = canvas(S), r = mulberry(5), N = 96;
    const R = Array.from({ length: N }, (_, i) => 0.33 + 0.08 * Math.cos((i / N) * Math.PI * 8) + r() * 0.04);
    const Rs = R.map((_, i) => (R[(i + N - 1) % N] + R[i] * 2 + R[(i + 1) % N]) / 4);
    g.beginPath();
    Rs.forEach((v, i) => { const a = (i / N) * Math.PI * 2, x = S / 2 + Math.cos(a + 0.785) * v * S, y = S / 2 + Math.sin(a + 0.785) * v * S; if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    g.closePath();
    const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.42);
    grd.addColorStop(0, 'rgba(158,162,168,.98)');
    grd.addColorStop(0.7, 'rgba(142,146,152,.95)');
    grd.addColorStop(1, 'rgba(120,124,130,.7)');
    g.fillStyle = grd; g.fill();
    g.save(); g.clip();
    for (let i = 0; i < 90; i++) { // marcas da base do cooler ao sair
      g.strokeStyle = `rgba(${r() > 0.5 ? '255,255,255' : '40,42,46'},${0.04 + r() * 0.08})`;
      g.lineWidth = 1 + r() * 3;
      const a = r() * Math.PI * 2, d = r() * S * 0.35;
      g.beginPath(); g.arc(S / 2, S / 2, d, a, a + 0.3 + r() * 0.8); g.stroke();
    }
    g.restore();
    return tex(c, { aniso: 8 });
  });
}

// interior de uma lente de celular vista pelo vidro: anéis dos elementos, brilho do
// revestimento anti-reflexo e o diafragma ('main' | 'wide' | 'tele' com prisma quadrado)
export function lensTexture(kind = 'main') {
  return once(`lens-${kind}`, () => {
    const S = 512, [c, g] = canvas(S), m = S / 2, TAU = Math.PI * 2;
    const disc = (r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(m, m, r * m, 0, TAU); g.fill(); };
    const ring = (r, w, color, a0 = 0, a1 = TAU) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.arc(m, m, r * m, a0, a1); g.stroke(); };
    g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
    const bg = g.createRadialGradient(m, m, 0, m, m, m);
    bg.addColorStop(0, '#0a0d17'); bg.addColorStop(0.55, '#040509'); bg.addColorStop(0.9, '#0b0c0f'); bg.addColorStop(1, '#16171a');
    disc(1, bg);
    // bordas dos elementos de vidro empilhados
    const rings = { main: [0.93, 0.8, 0.66, 0.53], wide: [0.94, 0.84, 0.74, 0.62, 0.5], tele: [0.93, 0.78] }[kind];
    rings.forEach((r, i) => {
      ring(r, 5 - i * 0.7, `rgba(74,78,88,${0.85 - i * 0.12})`);
      ring(r - 0.018, 2, 'rgba(0,0,0,.9)');
      ring(r + 0.012, 1.2, `rgba(150,156,170,${0.25 - i * 0.03})`, -2.2, -0.9);
    });
    // revestimento: arcos coloridos que mudam de tom ao redor do elemento
    g.filter = 'blur(3px)';
    const tints = ['rgba(128,84,255,.55)', 'rgba(40,190,170,.45)', 'rgba(150,240,110,.35)', 'rgba(255,170,90,.3)'];
    rings.forEach((r, i) => {
      for (let k = 0; k < 4; k++) {
        const a = 0.4 + k * 1.6 + i * 0.7;
        ring(r - 0.05, 6, tints[(k + i) % 4], a, a + 0.55 + (k % 2) * 0.35);
      }
    });
    g.filter = 'none';
    if (kind === 'tele') {
      // janela do prisma: quadrado arredondado com as faces internas
      const s = 0.46 * m, rr = 0.09 * m;
      g.save(); g.translate(m, m);
      g.beginPath();
      g.moveTo(-s + rr, -s); g.arcTo(s, -s, s, s, rr); g.arcTo(s, s, -s, s, rr); g.arcTo(-s, s, -s, -s, rr); g.arcTo(-s, -s, s, -s, rr); g.closePath();
      const pg = g.createLinearGradient(-s, -s, s, s);
      pg.addColorStop(0, '#0d1220'); pg.addColorStop(0.5, '#05060a'); pg.addColorStop(1, '#11131c');
      g.fillStyle = pg; g.fill();
      g.strokeStyle = 'rgba(90,96,110,.8)'; g.lineWidth = 4; g.stroke();
      g.strokeStyle = 'rgba(120,90,255,.25)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-s, -s); g.lineTo(s, s); g.moveTo(-s * 0.4, -s); g.lineTo(s, s * 0.4); g.stroke();
      g.restore();
    } else {
      // diafragma: abertura escura com borda acetinada
      const ap = kind === 'wide' ? 0.4 : 0.34;
      const ag = g.createRadialGradient(m, m, 0, m, m, ap * m);
      ag.addColorStop(0, '#000'); ag.addColorStop(0.7, '#03040a'); ag.addColorStop(1, '#0d1020');
      disc(ap, ag);
      ring(ap, 3, 'rgba(96,100,118,.7)');
      ring(ap * 0.55, 1.5, 'rgba(60,70,120,.35)');
    }
    // reflexos internos fixos (fantasmas dos elementos)
    g.filter = 'blur(6px)';
    g.fillStyle = 'rgba(170,150,255,.22)'; g.beginPath(); g.ellipse(m + 0.3 * m, m - 0.34 * m, 0.1 * m, 0.05 * m, -0.7, 0, TAU); g.fill();
    g.fillStyle = 'rgba(90,230,200,.16)'; g.beginPath(); g.arc(m - 0.22 * m, m + 0.25 * m, 0.05 * m, 0, TAU); g.fill();
    g.filter = 'none';
    return tex(c, { aniso: 8 });
  });
}

// flash True Tone: difusor com anéis de Fresnel sobre dois LEDs amarelados
export function flashTexture() {
  return once('flash', () => {
    const S = 256, [c, g] = canvas(S), m = S / 2, TAU = Math.PI * 2;
    const bg = g.createRadialGradient(m, m, 0, m, m, m);
    bg.addColorStop(0, '#f6e7b4'); bg.addColorStop(0.35, '#ece4cc'); bg.addColorStop(0.8, '#d6d4cf'); bg.addColorStop(1, '#a9a8a5');
    g.fillStyle = bg; g.beginPath(); g.arc(m, m, m, 0, TAU); g.fill();
    for (const [dx, col] of [[-0.16, '#f2c75e'], [0.16, '#f7e6a8']]) {
      g.filter = 'blur(4px)'; g.fillStyle = col;
      g.fillRect(m + dx * S - 13, m - 13, 26, 26);
    }
    g.filter = 'none';
    for (let r = 5; r < m; r += 4.5) {
      g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.2; g.beginPath(); g.arc(m, m, r, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(110,100,80,.16)'; g.lineWidth = 1; g.beginPath(); g.arc(m, m, r + 1.8, 0, TAU); g.stroke();
    }
    return tex(c, { aniso: 8 });
  });
}

// scanner LiDAR: círculo preto com emissor e receptor quase invisíveis
export function lidarTexture() {
  return once('lidar', () => {
    const S = 256, [c, g] = canvas(S), m = S / 2, TAU = Math.PI * 2;
    const bg = g.createRadialGradient(m, m, 0, m, m, m);
    bg.addColorStop(0, '#0c0c12'); bg.addColorStop(0.8, '#050507'); bg.addColorStop(1, '#141416');
    g.fillStyle = bg; g.beginPath(); g.arc(m, m, m, 0, TAU); g.fill();
    for (const [x, y, r] of [[-0.2, 0, 0.36], [0.33, 0.02, 0.17]]) {
      const cg = g.createRadialGradient(m + x * S, m + y * S, 0, m + x * S, m + y * S, r * S);
      cg.addColorStop(0, '#1a1426'); cg.addColorStop(0.85, '#0a0910'); cg.addColorStop(1, 'rgba(70,72,84,.7)');
      g.fillStyle = cg; g.beginPath(); g.arc(m + x * S, m + y * S, r * S, 0, TAU); g.fill();
    }
    return tex(c, { aniso: 8 });
  });
}
