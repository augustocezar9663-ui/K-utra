/* Ferramentas pequenas que todos os módulos usam */
import { WHATSAPP } from './produtos.js';

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const limitar = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* movimento reduzido (sistema) ou animações pausadas (botão da faixa de avisos) */
export const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
export const pausado = () => document.documentElement.classList.contains('is-pausado');
export const calmo = () => reduzir.matches || pausado();

export const real = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const img = (nome) => `assets/img/${nome}.webp`;
export const img480 = (nome) => `assets/img/${nome}-480.webp`;
/* 480 px para o tamanho comum; o navegador só busca a de 960 px onde a foto aparece grande ou a tela é densa */
export const fonte = (nome, sizes) => `src="${img(nome)}" srcset="${img480(nome)} 480w, ${img(nome)} 960w" sizes="${sizes}"`;

/* ---------- WhatsApp em todos os links marcados ---------- */
export const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
export function ligarWhatsApp(raiz = document) {
  $$('[data-wa]', raiz).forEach((a) => {
    a.href = waLink(a.dataset.wa);
    a.target = '_blank';
    a.rel = 'noopener';
  });
}

/* ---------- Aviso rápido ---------- */
let avisoTimer;
export function avisar(txt) {
  const el = $('[data-aviso]');
  clearTimeout(avisoTimer);
  el.classList.toggle('is-visivel', !!txt);
  if (!txt) return;
  el.textContent = txt;
  avisoTimer = setTimeout(() => el.classList.remove('is-visivel'), 2600);
}

/* ---------- Rolagem conduzida ----------
   Leva a página até y em `ms`, no ritmo de `curva`. Roda do mouse, dedo ou tecla do cliente interrompem na hora.
   Devolve true se chegou e false se o cliente assumiu. */
let emCurso = null;
const suave = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
export function rolarAte(y, ms = 1100, curva = suave) {
  emCurso?.(false);
  if (reduzir.matches || ms <= 0) { scrollTo({ top: y, behavior: 'instant' }); return Promise.resolve(true); }
  const de = scrollY;
  return new Promise((ok) => {
    let raf;
    let ini;
    const sinais = ['wheel', 'touchstart', 'keydown'];
    const fim = (chegou) => {
      cancelAnimationFrame(raf);
      sinais.forEach((s) => removeEventListener(s, parar));
      emCurso = null;
      ok(chegou);
    };
    const parar = (e) => { if (e.type !== 'keydown' || /^(Arrow|Page|Home|End| |Tab|Escape)/.test(e.key)) fim(false); };
    const passo = (t) => {
      ini ??= t;
      const k = limitar((t - ini) / ms);
      scrollTo({ top: de + (y - de) * curva(k), behavior: 'instant' });
      if (k < 1) raf = requestAnimationFrame(passo); else fim(true);
    };
    sinais.forEach((s) => addEventListener(s, parar, { passive: true }));
    emCurso = fim;
    raf = requestAnimationFrame(passo);
  });
}
