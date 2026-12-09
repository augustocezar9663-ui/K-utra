// Texturas geradas em canvas (sem imagens externas): placa de circuito,
// rótulos de chip, mostrador do relógio, gravações, acabamentos de metal.
import * as THREE from 'three';
import { BRAND } from '../config.js';

const FONT = '"Inter Tight","Inter",Arial,sans-serif';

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
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

export function pcbTexture(seed = 7, label = 'N1 · REV B') {
  const [c, g] = canvas(1024);
  const r = rng(seed);
  g.fillStyle = '#0b0d0d'; g.fillRect(0, 0, 1024, 1024);
  // trilhas
  g.lineCap = 'round';
  for (let i = 0; i < 180; i++) {
    let x = Math.floor(r() * 32) * 32, y = Math.floor(r() * 32) * 32;
    g.strokeStyle = r() > 0.25 ? 'rgba(176,141,87,.55)' : 'rgba(200,205,210,.35)';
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
  // pads
  for (let i = 0; i < 70; i++) {
    g.fillStyle = 'rgba(190,160,110,.7)';
    const x = r() * 1000, y = r() * 1000, w = 10 + r() * 18;
    for (let k = 0; k < 6; k++) g.fillRect(x + k * (w + 4), y, w, 7);
  }
  // serigrafia
  g.fillStyle = 'rgba(235,238,240,.75)';
  g.font = `500 26px ${FONT}`;
  g.fillText(`${BRAND.name} ${label}`, 40, 990);
  g.font = `500 18px ${FONT}`;
  for (let i = 0; i < 14; i++) g.fillText(['C', 'R', 'U', 'Q', 'L'][i % 5] + (10 + i * 7), 60 + r() * 900, 60 + r() * 880);
  g.strokeStyle = 'rgba(235,238,240,.5)'; g.lineWidth = 2;
  g.strokeRect(330, 330, 364, 364);
  return tex(c);
}

export function chipTexture(title = 'N1', sub = 'EDGE AI') {
  const [c, g] = canvas(512);
  const grd = g.createLinearGradient(0, 0, 512, 512);
  grd.addColorStop(0, '#2a2c30'); grd.addColorStop(1, '#141518');
  g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 6; g.strokeRect(14, 14, 484, 484);
  drawLogo(g, 70, 120, 64, 'rgba(240,242,244,.85)');
  g.fillStyle = 'rgba(240,242,244,.9)';
  g.font = `400 110px ${FONT}`; g.fillText(title, 66, 330);
  g.fillStyle = 'rgba(240,242,244,.55)';
  g.font = `500 34px ${FONT}`; g.fillText(sub, 70, 400);
  g.fillText('2026 · 4nm', 70, 446);
  g.beginPath(); g.arc(440, 440, 16, 0, Math.PI * 2); g.fill();
  return tex(c);
}

// Logo: cubo isométrico em linha (mesmo desenho do SVG do site)
export function drawLogo(g, x, y, s, color) {
  const k = s / 40;
  g.save(); g.translate(x, y - s); g.scale(k, k);
  g.strokeStyle = color; g.lineWidth = 2.4; g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(20, 4); g.lineTo(34, 12); g.lineTo(34, 28); g.lineTo(20, 36); g.lineTo(6, 28); g.lineTo(6, 12); g.closePath();
  g.moveTo(6, 12); g.lineTo(20, 20); g.lineTo(34, 12); g.moveTo(20, 20); g.lineTo(20, 36);
  g.stroke(); g.restore();
}

export function labelTexture(text, { w = 1024, h = 256, size = 150, color = 'rgba(235,240,245,.9)', weight = 300, spacing = 0 } = {}) {
  const [c, g] = canvas(w, h);
  g.clearRect(0, 0, w, h);
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${FONT}`;
  g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = `${spacing}px`;
  g.fillText(text, 20, h / 2);
  return tex(c);
}

// Mostrador esqueletizado: anel de minutos, sub-mostradores, ponte central.
// Fundo transparente para ver o mecanismo por trás.
export function dialTexture() {
  const S = 1024, C = S / 2, R = S / 2;
  const [c, g] = canvas(S);
  g.clearRect(0, 0, S, S);
  const ring = (r0, r1, color) => {
    g.beginPath(); g.arc(C, C, r1, 0, Math.PI * 2); g.arc(C, C, r0, 0, Math.PI * 2, true);
    g.fillStyle = color; g.fill('evenodd');
  };
  // anel externo (chapter ring)
  ring(R * 0.80, R * 0.995, '#101114');
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const big = i % 5 === 0;
    const r0 = R * (big ? 0.855 : 0.905), r1 = R * 0.965;
    g.strokeStyle = i === 0 ? '#e3262f' : big ? 'rgba(240,242,244,.95)' : 'rgba(200,204,210,.6)';
    g.lineWidth = big ? 7 : 3;
    g.beginPath(); g.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0);
    g.lineTo(C + Math.cos(a) * r1, C + Math.sin(a) * r1); g.stroke();
  }
  // ponte horizontal com nome
  g.fillStyle = 'rgba(16,17,20,.94)';
  g.beginPath(); g.roundRect(C - R * 0.8, C - R * 0.07, R * 1.6, R * 0.14, 10); g.fill();
  // sub-mostradores às 3h e 9h
  for (const sx of [-1, 1]) {
    const x = C + sx * R * 0.43, y = C, rr = R * 0.25;
    g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fillStyle = 'rgba(12,13,15,.92)'; g.fill();
    g.lineWidth = 3; g.strokeStyle = 'rgba(200,204,210,.5)'; g.stroke();
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2 - Math.PI / 2, big = i % 5 === 0;
      g.strokeStyle = big ? 'rgba(240,242,244,.9)' : 'rgba(200,204,210,.45)';
      g.lineWidth = big ? 4 : 2;
      const r0 = rr * (big ? 0.72 : 0.8), r1 = rr * 0.9;
      g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
      g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); g.stroke();
    }
    g.fillStyle = 'rgba(235,238,240,.8)'; g.font = `500 26px ${FONT}`; g.textAlign = 'center';
    g.fillText(sx < 0 ? '60' : '30', x, y - rr * 0.38);
    g.fillStyle = '#e3262f'; g.beginPath(); g.arc(x, y + rr * 0.55, 7, 0, Math.PI * 2); g.fill();
  }
  // numerais
  g.fillStyle = 'rgba(244,246,248,.98)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `500 120px ${FONT}`;
  g.fillText('12', C, C - R * 0.6);
  g.fillText('6', C, C + R * 0.62);
  // marca
  drawLogo(g, C - 12, C - R * 0.33, 26, 'rgba(240,242,244,.9)');
  g.font = `600 30px ${FONT}`; g.fillStyle = 'rgba(240,242,244,.92)';
  g.fillText(BRAND.name.toUpperCase(), C, C - R * 0.4);
  g.font = `500 20px ${FONT}`; g.fillStyle = 'rgba(227,38,47,.95)';
  if ('letterSpacing' in g) g.letterSpacing = '6px';
  g.fillText('CHRONO-01', C, C + R * 0.005);
  return tex(c, { aniso: 8 });
}

// Anel interno inclinado (rehaut) com a escala de segundos
export function flangeTexture() {
  const [c, g] = canvas(2048, 96);
  g.fillStyle = '#0c0d10'; g.fillRect(0, 0, 2048, 96);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    const x = (i / 12) * 2048;
    const n = ((12 - i) % 12) * 5 || 60;
    g.fillStyle = 'rgba(238,240,243,.92)'; g.font = `600 44px ${FONT}`;
    g.save(); g.translate(x, 48); g.scale(-1, 1); g.fillText(String(n).padStart(2, '0'), 0, 0); g.restore();
    for (let k = 1; k < 5; k++) {
      g.fillStyle = 'rgba(227,38,47,.9)';
      g.fillRect(x + (k / 5) * (2048 / 12) - 2, 30, 4, 36);
    }
  }
  const t = tex(c, { aniso: 8 });
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

// Gravação do fundo da caixa
export function casebackTexture() {
  const S = 1024, C = S / 2;
  const [c, g] = canvas(S);
  const grd = g.createRadialGradient(C, C, 0, C, C, C);
  grd.addColorStop(0, '#3b3e43'); grd.addColorStop(1, '#202226');
  g.fillStyle = grd; g.fillRect(0, 0, S, S);
  // escovado circular
  for (let i = 0; i < 260; i++) {
    g.strokeStyle = `rgba(255,255,255,${0.015 + Math.random() * 0.03})`;
    g.lineWidth = 1 + Math.random() * 2;
    g.beginPath(); g.arc(C, C, 300 + Math.random() * 210, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = 'rgba(225,228,232,.8)'; g.font = `500 34px ${FONT}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const text = `${BRAND.name.toUpperCase()} · CHRONO-01 · SAFIRA · 100 M · Nº 0427/1000 · `;
  const rad = 420;
  const chars = [...text];
  chars.forEach((ch, i) => {
    const a = (i / chars.length) * Math.PI * 2 - Math.PI / 2;
    g.save(); g.translate(C + Math.cos(a) * rad, C + Math.sin(a) * rad); g.rotate(a + Math.PI / 2);
    g.fillText(ch, 0, 0); g.restore();
  });
  return tex(c, { aniso: 8 });
}

// Côtes de Genève: listras em gradiente da platina do mecanismo
export function genevaTexture() {
  const [c, g] = canvas(512);
  for (let i = 0; i < 16; i++) {
    const y = i * 32;
    const grd = g.createLinearGradient(0, y, 0, y + 32);
    grd.addColorStop(0, '#8d9198'); grd.addColorStop(0.5, '#d4d7dc'); grd.addColorStop(1, '#868a91');
    g.fillStyle = grd; g.fillRect(0, y, 512, 32);
  }
  return tex(c, { repeat: [2, 2] });
}

// Ponto de luz suave (partículas)
export function glowSprite() {
  const [c, g] = canvas(128);
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(255,255,255,.45)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  return tex(c);
}

// Sombra de contato (mancha radial) para apoiar os objetos no chão
export function shadowTexture() {
  const [c, g] = canvas(256);
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, 'rgba(0,0,0,.85)');
  grd.addColorStop(0.5, 'rgba(0,0,0,.35)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  return tex(c);
}

// Chão do estúdio: grade fina que some em direção às bordas
export function floorTexture() {
  const S = 1024, C = S / 2;
  const [c, g] = canvas(S);
  g.fillStyle = '#0b0c0f'; g.fillRect(0, 0, S, S);
  g.strokeStyle = 'rgba(190,205,225,.13)'; g.lineWidth = 2;
  for (let i = 0; i <= 32; i++) {
    const p = (i / 32) * S;
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, S); g.stroke();
    g.beginPath(); g.moveTo(0, p); g.lineTo(S, p); g.stroke();
  }
  // máscara radial no canal alfa
  g.globalCompositeOperation = 'destination-in';
  const grd = g.createRadialGradient(C, C, 0, C, C, C);
  grd.addColorStop(0, 'rgba(0,0,0,1)'); grd.addColorStop(0.45, 'rgba(0,0,0,.85)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, S, S);
  return tex(c, { aniso: 8 });
}
