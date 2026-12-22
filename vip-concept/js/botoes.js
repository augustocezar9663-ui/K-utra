/* Botões vivos: dedo, mouse e teclado.
   O que se aperta afunda e acende; ao soltar, uma faísca dourada sai do ponto do toque ou do clique
   (no teclado, do meio do botão). O ícone de cada botão faz o próprio gesto quando o botão é alcançado.
   Foto de peça só se aproxima enquanto o dedo segura (é o hover de quem não tem mouse). */
import { $, $$, calmo, reduzir } from './util.js';

const AFUNDA = '.btn, .icone-btn, .chip, .peca__add, .abertura__troca, .faixa__pausa, .wa-flutuante, .marca, .nav a, .look a, .qtd button, .item__tirar, .rodape a, .vitrine__vazio a, .jogo__bolas a';
const CARTAO = '.mundo, .insta__trilho a';
const ESPIA = '.peca__foto, .look__foto';
const GESTO = '.btn, .peca__add, .icone-btn, .wa-flutuante, .look a';
/* fundo dourado na hora de soltar (os de linha enchem de ouro enquanto apertados): faísca escura */
const DOURADO = '.btn--ouro, .btn--linha, .peca__add, .chip, .faixa__pausa, .wa-flutuante, .looks__setas .icone-btn, .mundo';
/* movimento reduzido ou animações pausadas: sem faísca nem gesto; o aperto vira só um esmaecer,
   menos nos que enchem de ouro: neles o próprio ouro aparecendo é a resposta (esmaecido, ficaria barrento) */
const ENCHE = '.btn--linha, .peca__add, .chip, .looks__setas .icone-btn';
const MOLA = 'cubic-bezier(.16,1,.3,1)'; // volta rápida e assenta sem quicar

export function faisca(x, y, { escura = false } = {}) {
  if (calmo()) return;
  const f = document.createElement('span');
  f.className = `faisca${escura ? ' faisca--escura' : ''}`;
  f.setAttribute('aria-hidden', 'true');
  f.style.left = `${x}px`;
  f.style.top = `${y}px`;
  const giro = Math.random() * 360;
  for (let i = 0; i < 7; i++) {
    const r = document.createElement('i');
    r.style.setProperty('--a', `${(giro + (i * 360) / 7 + (Math.random() - 0.5) * 16).toFixed(1)}deg`);
    r.style.setProperty('--d', `${(18 + Math.random() * 10).toFixed(1)}px`);
    f.append(r);
  }
  document.body.append(f);
  setTimeout(() => f.remove(), 520);
}

/* Gestos de um tiro: o balão fala, o pino pula, a sacola é pega, a lupa procura, a câmera clica.
   Usam translate, rotate e scale soltos, que somam com o transform que o ícone já tenha. */
const SOBE = 'cubic-bezier(.2,.7,.4,1)';
const CAI = 'cubic-bezier(.6,0,.9,.45)';
const GESTOS = {
  'i-chat': [640, { rotate: '0deg' }, { rotate: '-16deg', offset: 0.22 }, { rotate: '12deg', offset: 0.48 }, { rotate: '-6deg', offset: 0.74 }, { rotate: '0deg' }],
  'i-pin': [620, { translate: '0 0', scale: '1', easing: SOBE }, { translate: '0 -6px', scale: '1', offset: 0.38, easing: CAI }, { translate: '0 1px', scale: '1.12 .86', offset: 0.64 }, { translate: '0 -1px', scale: '1', offset: 0.84 }, { translate: '0 0', scale: '1' }],
  'i-bag': [560, { translate: '0 0', rotate: '0deg', easing: SOBE }, { translate: '0 -5px', rotate: '-12deg', offset: 0.36 }, { translate: '0 0', rotate: '7deg', offset: 0.68 }, { translate: '0 0', rotate: '0deg' }],
  'i-search': [600, { rotate: '0deg', scale: '1' }, { rotate: '-20deg', scale: '1.14', offset: 0.4 }, { rotate: '8deg', scale: '1', offset: 0.72 }, { rotate: '0deg', scale: '1' }],
  'i-insta': [480, { scale: '1' }, { scale: '.76', offset: 0.3 }, { scale: '1.16', offset: 0.64 }, { scale: '1' }],
};
function gesto(el) {
  if (calmo()) return;
  const svg = $('svg', el);
  const g = svg && GESTOS[$('use', svg)?.getAttribute('href')?.slice(1)];
  if (!g || svg.getAnimations().some((a) => a.id === 'gesto')) return;
  const [duracao, ...quadros] = g;
  svg.animate(quadros.map((q) => ({ easing: 'cubic-bezier(.45,0,.55,1)', ...q })), { duration: duracao, id: 'gesto' });
}

/* quanto cada coisa afunda: painel de tela cheia nada, cartão e botão largo pouco, ícone pequeno mais */
function fundoDe(el) {
  const w = el.offsetWidth;
  return el.matches('.mundo') ? 1 : el.matches(CARTAO) || w > 240 ? 0.97 : w < 64 ? 0.9 : 0.94;
}

/* afunda e volta de uma vez, e a cor acende por um instante (toque rápido e teclado) */
function bater(el) {
  el.classList.add('is-premido');
  setTimeout(() => el.classList.remove('is-premido'), 150);
  if (calmo()) { if (!el.matches(ENCHE)) el.animate([{ opacity: 1 }, { opacity: 0.72 }, { opacity: 1 }], { duration: 260 }); }
  else el.animate([{ scale: 1, easing: 'cubic-bezier(.2,0,0,1)' }, { scale: fundoDe(el), offset: 0.3, easing: MOLA }, { scale: 1 }], { duration: 440 });
}

/* toque curto de dedo ou caneta, sem arrastar */
export function aoTocar(el, fn) {
  const ini = new Map();
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' && e.isPrimary) ini.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now() });
  }, { passive: true });
  el.addEventListener('pointercancel', (e) => ini.delete(e.pointerId));
  el.addEventListener('pointerup', (e) => {
    const s = ini.get(e.pointerId);
    ini.delete(e.pointerId);
    if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 12 && performance.now() - s.t < 500) fn(e);
  });
}

export function ligarToque() {
  let t = null; // o aperto em curso
  const premir = () => {
    t.premido = true;
    t.el.classList.add('is-premido');
    if (t.tipo === 'espia') return;
    if (t.tipo === 'controle' && !t.mouse) gesto(t.el); // no mouse o gesto já veio quando o ponteiro entrou
    if (calmo() && t.el.matches(ENCHE)) return;
    t.anim = calmo()
      ? t.el.animate([{ opacity: 1 }, { opacity: 0.72 }], { duration: 100, fill: 'forwards' })
      : t.el.animate([{ scale: 1 }, { scale: fundoDe(t.el) }], { duration: 140, easing: 'cubic-bezier(.2,0,0,1)', fill: 'forwards' });
  };
  const soltar = (e) => {
    if (!t) return;
    const { el, tipo, anim, premido, timer, mouse } = t;
    t = null;
    clearTimeout(timer);
    // valeu: o dedo soltou sem arrastar, ou o mouse soltou ainda em cima do botão
    const valeu = e?.type === 'pointerup' && (!mouse || el.contains(e.target));
    if (tipo === 'espia') { el.classList.remove('is-premido'); return; }
    if (premido) {
      // volta de onde estiver, com um leve passe do ponto
      const cs = getComputedStyle(el);
      const de = calmo() ? cs.opacity : cs.scale;
      anim?.cancel();
      el.classList.remove('is-premido');
      if (calmo()) { if (de !== '1') el.animate([{ opacity: de }, { opacity: 1 }], { duration: 200 }); }
      else if (de !== 'none') el.animate([{ scale: de }, { scale: 1 }], { duration: 420, easing: MOLA });
    } else if (valeu) {
      bater(el);
      if (tipo === 'controle') gesto(el);
    }
    if (valeu) faisca(e.clientX, e.clientY, { escura: el.matches(DOURADO) });
  };
  document.addEventListener('pointerdown', (e) => {
    const mouse = e.pointerType === 'mouse';
    if (!e.isPrimary || (mouse && e.button !== 0)) return;
    soltar();
    const el = e.target.closest(mouse ? `${AFUNDA}, ${CARTAO}` : `${AFUNDA}, ${CARTAO}, ${ESPIA}`);
    if (!el) return;
    const tipo = el.matches(ESPIA) ? 'espia' : el.matches(CARTAO) ? 'cartao' : 'controle';
    t = { el, tipo, mouse, x: e.clientX, y: e.clientY, premido: false, anim: null };
    // o mouse afunda na hora; o dedo espera um instante: quem só está rolando a página não vê nada piscar
    if (mouse) premir();
    else t.timer = setTimeout(premir, tipo === 'espia' ? 160 : 70);
  }, { passive: true });
  document.addEventListener('pointermove', (e) => {
    if (t && !t.mouse && e.isPrimary && Math.hypot(e.clientX - t.x, e.clientY - t.y) > 12) soltar();
  }, { passive: true });
  document.addEventListener('pointerup', (e) => { if (e.isPrimary) soltar(e); });
  document.addEventListener('pointercancel', () => soltar());
  // mouse: o ícone faz o gesto quando o ponteiro entra no botão
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest(GESTO);
    if (el && !el.contains(e.relatedTarget)) gesto(el);
  }, { passive: true });
  // teclado: o gesto vem com o foco; Enter ou Espaço afundam o botão e soltam a faísca do meio dele
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest?.(GESTO);
    if (el && e.target.matches(':focus-visible')) gesto(el);
  });
  document.addEventListener('click', (e) => {
    if (e.detail !== 0) return; // clique de mouse ou dedo já foi tratado acima
    const el = e.target.closest(`${AFUNDA}, ${CARTAO}`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    bater(el);
    gesto(el);
    faisca(r.left + r.width / 2, r.top + r.height / 2, { escura: el.matches(DOURADO) });
  });
}

/* Botões dourados pegam um reflexo de tempos em tempos, cada um no seu ritmo, só enquanto estão na tela.
   Pausa e movimento reduzido desligam no CSS. */
let ioBrilho;
export function brilhar(b, atraso = 0.8 + Math.random() * 1.6) {
  ioBrilho ??= new IntersectionObserver((ents) => ents.forEach((e) => e.target.classList.toggle('is-brilho', e.isIntersecting)));
  b.style.setProperty('--brilho-atraso', `${atraso.toFixed(2)}s`);
  b.style.setProperty('--brilho-ciclo', `${(6 + Math.random() * 2.5).toFixed(2)}s`);
  ioBrilho.observe(b);
}

/* "Adicionado": o botão fica em ouro claro e a sacola dele vira um visto que se desenha (CSS .is-ok) */
const confirmados = new WeakMap();
export function confirmar(b) {
  const svg = $('svg', b);
  svg.getAnimations().forEach((a) => { if (a.id === 'gesto') a.cancel(); });
  if (b.classList.contains('is-ok')) { svg.style.animation = 'none'; void b.offsetWidth; svg.style.animation = ''; } // outro toque: desenha de novo
  b.classList.add('is-ok');
  $('use', svg).setAttribute('href', '#i-check');
  b.lastChild.textContent = ' Adicionado';
  clearTimeout(confirmados.get(b));
  confirmados.set(b, setTimeout(() => {
    b.classList.remove('is-ok');
    $('use', svg).setAttribute('href', '#i-bag');
    b.lastChild.textContent = ' Adicionar';
  }, 1600));
}

/* Pausar animações (WCAG 2.2.2) */
export function controleMovimento() {
  const btn = $('[data-pausar]');
  const raiz = document.documentElement;
  const aplicar = (sim) => {
    raiz.classList.toggle('is-pausado', sim);
    btn.setAttribute('aria-pressed', String(sim));
    $('use', btn).setAttribute('href', sim ? '#i-play' : '#i-pause');
  };
  let salvo = false;
  try { salvo = localStorage.getItem('vip-pausa') === '1'; } catch { /* sem armazenamento */ }
  aplicar(salvo);
  btn.addEventListener('click', () => {
    const sim = !raiz.classList.contains('is-pausado');
    aplicar(sim);
    try { localStorage.setItem('vip-pausa', sim ? '1' : '0'); } catch { /* sem armazenamento */ }
  });
  // faixas contínuas param quando saem da tela
  const io = new IntersectionObserver((ents) => ents.forEach((e) => e.target.classList.toggle('is-fora', !e.isIntersecting)));
  $$('[data-anima]').forEach((el) => io.observe(el));
  // ligou "reduzir movimento" com a página aberta: o que está em curso vai direto ao estado final
  reduzir.addEventListener('change', () => {
    if (!reduzir.matches) return;
    document.getAnimations().forEach((a) => {
      if (a instanceof CSSAnimation || a instanceof CSSTransition) return; // o CSS já cuida destas
      try { a.finish(); } catch { a.cancel(); }
    });
  });
}
