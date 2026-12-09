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
