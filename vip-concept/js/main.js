import { WHATSAPP, INSTAGRAM, categorias, filtros, produtos, looks, instagram } from './produtos.js';
import { marmore, golpe, fenda, reduzir } from './raio.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const img = (nome) => `assets/img/${nome}.webp`;
const img480 = (nome) => `assets/img/${nome}-480.webp`;
/* 480px para os cards; o navegador só busca a de 960px em tela de alta densidade */
const fonte = (nome, sizes) => `src="${img(nome)}" srcset="${img480(nome)} 480w, ${img(nome)} 960w" sizes="${sizes}"`;
const pausado = () => document.documentElement.classList.contains('is-pausado');
const real = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

/* ---------- WhatsApp em todos os links marcados ---------- */
function ligarWhatsApp(raiz = document) {
  $$('[data-wa]', raiz).forEach((a) => {
    a.href = waLink(a.dataset.wa);
    a.target = '_blank';
    a.rel = 'noopener';
  });
}

/* ---------- Aviso rápido ---------- */
let avisoTimer;
function avisar(txt) {
  const el = $('[data-aviso]');
  el.textContent = txt;
  el.classList.add('is-visivel');
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => el.classList.remove('is-visivel'), 2600);
}

/* ---------- Topo e menu ---------- */
function topo() {
  const header = $('[data-topo]');
  const nav = $('#menu');
  const btn = $('[data-menu-abrir]');
  const onScroll = () => header.classList.toggle('is-rolado', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const fechar = () => {
    nav.classList.remove('is-aberto');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Abrir menu');
    $('use', btn).setAttribute('href', '#i-menu');
  };
  btn.addEventListener('click', () => {
    const abrir = !nav.classList.contains('is-aberto');
    nav.classList.toggle('is-aberto', abrir);
    btn.setAttribute('aria-expanded', String(abrir));
    btn.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    $('use', btn).setAttribute('href', abrir ? '#i-close' : '#i-menu');
  });
  $$('a', nav).forEach((a) => a.addEventListener('click', fechar));
  addEventListener('keydown', (e) => e.key === 'Escape' && fechar());
  $('[data-buscar]').addEventListener('click', () => {
    $('#vitrine').scrollIntoView({ behavior: reduzir.matches ? 'auto' : 'smooth' });
    setTimeout(() => $('[data-busca]').focus({ preventScroll: true }), reduzir.matches ? 0 : 600);
  });
  // faixa contínua: duplica a lista
  const lista = $('.faixa__lista');
  const copia = lista.cloneNode(true);
  copia.setAttribute('aria-hidden', 'true');
  lista.after(copia);
}

/* ---------- Hero com troca por raio ---------- */
const slides = [
  { img: 'country-polo-terracota', alt: 'Cliente de chapéu e polo terracota ao lado de cavalos no pasto', titulo: 'Atitude que veste <span class="ouro">bem.</span>', sub: 'Country de verdade, camisas com mensagem de fé e oversized de rua. Tudo escolhido a dedo em Nova Mamoré.', filtro: 'country', rotulo: 'Country' },
  { img: 'fe-jesus-salva', alt: 'Cliente de costas com camiseta oversized terracota escrita Jesus Salva', titulo: 'Fé que se <span class="ouro">veste.</span>', sub: 'Jesus Salva, Maranata, Procurado. Oversized com mensagem para usar todo dia.', filtro: 'fe', rotulo: 'Fé' },
  { img: 'street-rosquinha', alt: 'Cliente sentado na mesa de sinuca vermelha com camiseta oversized estampada nas costas', titulo: 'Estilo que <span class="ouro">impõe.</span>', sub: 'Oversized estampada, tênis e óculos. Peças selecionadas para homens que sabem o que querem.', filtro: 'street', rotulo: 'Street' },
];

/* o título vai num span: assim o h1 pode alinhar o texto embaixo da altura reservada */
const tituloHTML = (s) => `<span>${s.titulo}</span>`;

function hero() {
  const foto = $('[data-hero-foto]');
  const svgRaio = $('[data-raio]');
  const titulo = $('[data-hero-titulo]');
  const sub = $('[data-hero-sub]');
  const link = $('[data-hero-link]');
  const pontos = $('[data-hero-pontos]');
  let atual = 0;
  let timer;
  let ocupado = false;
  let parado = false; // o cliente escolheu um destaque ou entrou com o teclado
  let sobre = false;
  let visivel = true;

  marmore($('[data-marmore]'));
  // pré-carrega as outras fotos
  slides.slice(1).forEach((s) => { const i = new Image(); i.src = img(s.img); });

  pontos.innerHTML = slides.map((s, i) => `<button class="hero__ponto" type="button" aria-current="${i === 0}" aria-label="Destaque ${s.rotulo}">${s.rotulo}</button>`).join('');
  const botoes = $$('.hero__ponto', pontos);
  botoes.forEach((b, i) => b.addEventListener('click', () => { parado = true; ir(i); }));
  // o HTML já traz o primeiro destaque pronto (é o maior elemento da primeira tela): só reescreve se mudou
  if (titulo.innerHTML !== tituloHTML(slides[0])) titulo.innerHTML = tituloHTML(slides[0]);
  link.dataset.filtroLink = slides[0].filtro;

  // Reserva a altura do maior título e do maior texto: na troca, botões e o resto da página não pulam.
  let medida;
  function reservar() {
    // medir troca o texto do título: no meio da entrada ou de uma troca, mede depois
    if (ocupado || titulo.getAnimations({ subtree: true }).length) { clearTimeout(medida); medida = setTimeout(reservar, 300); return; }
    const t0 = titulo.innerHTML;
    const s0 = sub.textContent;
    titulo.style.minHeight = '';
    sub.style.minHeight = '';
    let ht = 0;
    let hs = 0;
    slides.forEach((sl) => {
      titulo.innerHTML = tituloHTML(sl);
      sub.textContent = sl.sub;
      ht = Math.max(ht, titulo.getBoundingClientRect().height);
      hs = Math.max(hs, sub.getBoundingClientRect().height);
    });
    titulo.innerHTML = t0;
    sub.textContent = s0;
    titulo.style.minHeight = `${ht}px`;
    sub.style.minHeight = `${hs}px`;
    // o botão principal fica com a largura da maior etiqueta (Country)
    const l0 = link.firstChild.textContent;
    link.style.minWidth = '';
    let lw = 0;
    slides.forEach((sl) => { link.firstChild.textContent = `Ver peças ${sl.rotulo} `; lw = Math.max(lw, link.getBoundingClientRect().width); });
    link.firstChild.textContent = l0;
    link.style.minWidth = `${Math.ceil(lw)}px`;
  }
  reservar();
  document.fonts?.ready.then(reservar);
  addEventListener('resize', () => { clearTimeout(medida); medida = setTimeout(reservar, 120); });
  link.firstChild.textContent = `Ver peças ${slides[0].rotulo} `;

  // o botão flutuante do WhatsApp só aparece depois do hero
  const wa = $('.wa-flutuante');
  wa.classList.add('is-escondido');
  new IntersectionObserver(([e]) => {
    wa.classList.toggle('is-escondido', e.isIntersecting);
    visivel = e.isIntersecting;
  }, { threshold: 0.15 }).observe($('[data-hero]'));

  function ir(i) {
    if (i === atual || ocupado) return;
    ocupado = true;
    const s = slides[i];
    const velha = $('.hero__img.is-ativa', foto);
    const nova = document.createElement('img');
    nova.className = 'hero__img';
    nova.src = img(s.img);
    nova.alt = s.alt;
    velha.after(nova);
    botoes.forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
    link.dataset.filtroLink = s.filtro;

    const trocarTexto = () => {
      titulo.innerHTML = tituloHTML(s);
      sub.textContent = s.sub;
      link.firstChild.textContent = `Ver peças ${s.rotulo} `;
    };
    // rótulo do botão: a tinta (texto e seta) some antes da troca e volta já no lugar novo, sem a seta saltar à vista
    const tinta = getComputedStyle(link).color;
    const fim = () => {
      velha.remove(); nova.classList.add('is-ativa'); nova.style.cssText = '';
      nova.getAnimations().forEach((a) => a.cancel());
      atual = i; ocupado = false;
    };

    if (reduzir.matches) {
      nova.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'forwards' }).finished.then(fim);
      trocarTexto();
      link.animate([{ color: 'transparent' }, { color: tinta }], { duration: 320, easing: 'ease-out' });
      return;
    }
    const { tempo, pts, w } = golpe(svgRaio, foto);
    nova.style.opacity = 1;
    fenda(svgRaio, nova, pts, w, { duracao: 950, atraso: tempo * 0.55 }).finished.then(fim, fim);
    nova.animate([{ filter: 'brightness(2.2) sepia(.6)' }, { filter: 'brightness(1) sepia(0)' }], { duration: 950, delay: tempo * 0.55, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    // flash dourado no momento do golpe
    foto.animate([{ boxShadow: 'inset 0 0 0 0 rgba(246,220,138,0)' }, { boxShadow: 'inset 0 0 120px 20px rgba(246,220,138,.45)' }, { boxShadow: 'inset 0 0 0 0 rgba(246,220,138,0)' }], { duration: 700, delay: tempo * 0.5 });
    // Texto numa linha do tempo só: a entrada nasce antes (fica por baixo, segurando o
    // começo com fill backwards) e a saída, criada depois, vence enquanto dura.
    // Nada termina preso e nenhuma animação nova surge no meio da troca.
    titulo.animate([{ opacity: 0, transform: 'translateX(32px) skewX(-8deg)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 260, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    sub.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 410, fill: 'backwards' });
    link.animate([{ color: tinta, easing: 'ease-in' }, { color: 'transparent', offset: 0.45, easing: 'ease-out' }, { color: tinta }], { duration: 580 });
    const saida = titulo.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-24px) skewX(-8deg)' }], { duration: 260, easing: 'ease-in' });
    sub.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
    saida.finished.then(trocarTexto, trocarTexto);
  }
  function reiniciar() {
    clearInterval(timer);
    // a preferência de movimento reduzido é lida a cada volta: vale mesmo se mudar com a página aberta
    timer = setInterval(() => {
      if (parado || sobre || !visivel || pausado() || reduzir.matches || document.visibilityState !== 'visible') return;
      ir((atual + 1) % slides.length);
    }, 6500);
  }
  // Entrada: o raio rasga o escuro. O CSS segura o hero apagado (html.entrada) desde a
  // primeira pintura; o raio só cai quando a foto e a fonte estão prontas (até 1,2 s).
  const raiz = document.documentElement;
  function entrada(primeira) {
    if (!raiz.classList.contains('entrada')) { brilhar(link); return; } // a rede de segurança do head já mostrou tudo
    ocupado = true; // sem troca, toque-raio ou arrasto até a entrada assentar
    setTimeout(() => { ocupado = false; }, 1500);
    const ease = 'cubic-bezier(.16,1,.3,1)';
    const { tempo, pts, w } = golpe(svgRaio, foto);
    const impacto = tempo * 0.5;
    // a foto abre pela fenda do raio, ainda estourada de luz
    fenda(svgRaio, primeira, pts, w, { duracao: 1050, atraso: impacto });
    primeira.animate([{ filter: 'brightness(2.4) sepia(.6)' }, { filter: 'none' }], { duration: 1050, delay: impacto, easing: ease, fill: 'backwards' });
    foto.animate([{ boxShadow: 'inset 0 0 0 0 rgba(246,220,138,0)' }, { boxShadow: 'inset 0 0 120px 20px rgba(246,220,138,.45)' }, { boxShadow: 'inset 0 0 0 0 rgba(246,220,138,0)' }], { duration: 700, delay: impacto });
    // trovão: o bloco de texto sente o impacto
    $('.hero__texto').animate([{ transform: 'none' }, { transform: 'translate(-4px, 2px)' }, { transform: 'translate(3px, -2px)' }, { transform: 'translate(-2px, 1px)' }, { transform: 'none' }], { duration: 240, delay: impacto });
    // título: palavra por palavra, com peso
    const ps = palavras(titulo);
    ps.forEach((el, i) => el.animate([
      { opacity: 0, transform: 'translateY(.35em) scale(1.35)', filter: 'blur(12px)' },
      { opacity: 1, transform: 'none', filter: 'blur(0)' },
    ], { duration: 700, delay: impacto + 140 + i * 95, easing: ease, fill: 'backwards' }));
    // o "bem." acende por último
    const ouro = $('.ouro', titulo);
    if (ouro) ouro.animate([{ color: '#fff6d6', textShadow: '0 0 26px rgba(246,220,138,.95)' }, { color: '#f6dc8a', textShadow: '0 2px 24px rgba(0,0,0,.5)' }], { duration: 1200, delay: impacto + 140 + ps.length * 95 + 260, easing: 'ease-out' });
    $$('.hero__sub, .hero__pontos').forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: impacto + 520 + i * 200, easing: ease, fill: 'backwards' }));
    // os botões de compra ficam visíveis desde o primeiro quadro; só sobem com o trovão
    $('.hero__acoes').animate([{ transform: 'translateY(16px)' }, { transform: 'none' }], { duration: 900, delay: impacto, easing: ease, fill: 'backwards' });
    raiz.classList.remove('entrada'); // no mesmo quadro: as animações já seguram o estado inicial
    // o botão dourado pega o primeiro reflexo logo depois que o título assenta
    brilhar(link, (impacto + 1400) / 1000);
  }
  if (raiz.classList.contains('entrada') && !reduzir.matches && !pausado()) {
    const primeira = $('.hero__img', foto);
    const pronto = Promise.all([primeira.decode().catch(() => {}), document.fonts ? document.fonts.ready : 0]);
    Promise.race([pronto, new Promise((r) => { setTimeout(r, 1200); })]).then(() => entrada(primeira));
  } else {
    raiz.classList.remove('entrada');
    brilhar(link);
  }
  reiniciar();
  const secao = $('[data-hero]');
  secao.addEventListener('focusin', () => { parado = true; });
  secao.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') sobre = true; });
  secao.addEventListener('pointerleave', () => { sobre = false; });

  // Toque: arrastar para o lado troca o destaque; tocar na foto chama um raio no ponto.
  let gesto = null;
  let ultimoRaio = 0;
  const voltarFoto = () => {
    const de = foto.style.translate;
    if (!de) return;
    foto.style.translate = '';
    foto.animate([{ translate: de }, { translate: '0 0' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' });
  };
  secao.addEventListener('pointerdown', (e) => {
    gesto = (e.pointerType === 'mouse' || !e.isPrimary || e.target.closest('a, button')) ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  }, { passive: true });
  secao.addEventListener('pointermove', (e) => {
    if (!gesto || ocupado || reduzir.matches) return;
    const dx = e.clientX - gesto.x;
    if (Math.abs(dx) > Math.abs(e.clientY - gesto.y)) foto.style.translate = `${(dx * 0.12).toFixed(1)}px 0`;
  }, { passive: true });
  secao.addEventListener('pointercancel', () => { gesto = null; voltarFoto(); });
  secao.addEventListener('pointerup', (e) => {
    if (!gesto) return;
    const dx = e.clientX - gesto.x;
    const dy = e.clientY - gesto.y;
    const rapido = performance.now() - gesto.t < 450;
    gesto = null;
    voltarFoto();
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      parado = true;
      ir((atual + (dx < 0 ? 1 : slides.length - 1)) % slides.length);
      return;
    }
    const agora = performance.now();
    if (!rapido || Math.hypot(dx, dy) > 10 || ocupado || reduzir.matches || pausado() || agora - ultimoRaio < 700) return;
    const r = foto.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    ultimoRaio = agora;
    const { tempo } = golpe(svgRaio, foto, { x: e.clientX, y: e.clientY });
    setTimeout(() => faisca(e.clientX, e.clientY, { forte: true }), tempo * 0.85);
  });
}

/* separa o texto em palavras (span.palavra) para a entrada do título */
function palavras(el) {
  const textos = [];
  const andar = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (andar.nextNode()) textos.push(andar.currentNode);
  const lista = [];
  textos.forEach((t) => {
    const frag = document.createDocumentFragment();
    t.textContent.split(/(\s+)/).forEach((parte) => {
      if (!parte) return;
      if (/^\s+$/.test(parte)) { frag.append(parte); return; }
      const sp = document.createElement('span');
      sp.className = 'palavra';
      sp.textContent = parte;
      frag.append(sp);
      lista.push(sp);
    });
    t.replaceWith(frag);
  });
  return lista;
}

/* ---------- Botões vivos: dedo, mouse e teclado ----------
   O que se aperta afunda e acende; ao soltar, uma faísca dourada sai do ponto do toque ou do clique
   (no teclado, do meio do botão). O ícone de cada botão faz o próprio gesto quando o botão é alcançado.
   Foto de peça só se aproxima enquanto o dedo segura (é o hover de quem não tem mouse). */
const AFUNDA = '.btn, .icone-btn, .chip, .peca__add, .hero__ponto, .faixa__pausa, .wa-flutuante, .marca, .nav a, .look a, .qtd button, .item__tirar, .rodape a, .mesa__vazio a';
const CARTAO = '.cat, .mundo, .insta__trilho a';
const ESPIA = '.peca__foto, .look__foto';
const GESTO = '.btn, .peca__add, .icone-btn, .wa-flutuante, .look a';
/* fundo dourado na hora de soltar (os de linha enchem de ouro enquanto apertados): faísca escura */
const DOURADO = '.btn--ouro, .btn--linha, .peca__add, .chip, .faixa__pausa, .wa-flutuante, .looks__setas .icone-btn';
/* movimento reduzido ou animações pausadas: sem faísca, raio, tacada ou gesto; o aperto vira só um esmaecer,
   menos nos que enchem de ouro: neles o próprio ouro aparecendo é a resposta (esmaecido, ficaria barrento) */
const calmo = () => reduzir.matches || pausado();
const ENCHE = '.btn--linha, .peca__add, .chip, .looks__setas .icone-btn';
const MOLA = 'cubic-bezier(.34,1.56,.64,1)';

function faisca(x, y, { forte = false, escura = false } = {}) {
  if (calmo()) return;
  const f = document.createElement('span');
  f.className = `faisca${forte ? ' faisca--forte' : ''}${escura ? ' faisca--escura' : ''}`;
  f.setAttribute('aria-hidden', 'true');
  f.style.left = `${x}px`;
  f.style.top = `${y}px`;
  const n = forte ? 10 : 7;
  const giro = Math.random() * 360;
  for (let i = 0; i < n; i++) {
    const r = document.createElement('i');
    r.style.setProperty('--a', `${(giro + (i * 360) / n + (Math.random() - 0.5) * 16).toFixed(1)}deg`);
    r.style.setProperty('--d', `${((forte ? 30 : 18) + Math.random() * (forte ? 20 : 10)).toFixed(1)}px`);
    f.append(r);
  }
  document.body.append(f);
  setTimeout(() => f.remove(), forte ? 700 : 520);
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

/* quanto cada coisa afunda: cartão e botão largo pouco, ícone pequeno mais */
function fundoDe(el, cartao = el.matches(CARTAO)) {
  const w = el.offsetWidth;
  return cartao || w > 240 ? 0.97 : w < 64 ? 0.9 : 0.94;
}

/* afunda e volta de uma vez, e a cor acende por um instante (toque rápido e teclado) */
function bater(el) {
  el.classList.add('is-premido');
  setTimeout(() => el.classList.remove('is-premido'), 150);
  if (calmo()) { if (!el.matches(ENCHE)) el.animate([{ opacity: 1 }, { opacity: 0.72 }, { opacity: 1 }], { duration: 260 }); }
  else el.animate([{ scale: 1, easing: 'cubic-bezier(.2,0,0,1)' }, { scale: fundoDe(el), offset: 0.3, easing: MOLA }, { scale: 1 }], { duration: 440 });
}

/* toque curto de dedo ou caneta, sem arrastar */
function aoTocar(el, fn) {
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

function toque() {
  let t = null; // o aperto em curso
  const premir = () => {
    t.premido = true;
    t.el.classList.add('is-premido');
    if (t.tipo === 'espia') return;
    if (t.tipo === 'controle' && !t.mouse) gesto(t.el); // no mouse o gesto já veio quando o ponteiro entrou
    if (calmo() && t.el.matches(ENCHE)) return;
    t.anim = calmo()
      ? t.el.animate([{ opacity: 1 }, { opacity: 0.72 }], { duration: 100, fill: 'forwards' })
      : t.el.animate([{ scale: 1 }, { scale: t.fundo }], { duration: 140, easing: 'cubic-bezier(.2,0,0,1)', fill: 'forwards' });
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
    t = { el, tipo, mouse, fundo: fundoDe(el, tipo === 'cartao'), x: e.clientX, y: e.clientY, premido: false, anim: null };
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

/* ---------- Brilho do ouro ----------
   Botões dourados pegam um reflexo de tempos em tempos, cada um no seu ritmo, só enquanto estão na tela.
   Pausa e movimento reduzido desligam no CSS. */
let ioBrilho;
function brilhar(b, atraso = 0.8 + Math.random() * 1.6) {
  ioBrilho ??= new IntersectionObserver((ents) => ents.forEach((e) => e.target.classList.toggle('is-brilho', e.isIntersecting)));
  b.style.setProperty('--brilho-atraso', `${atraso.toFixed(2)}s`);
  b.style.setProperty('--brilho-ciclo', `${(6 + Math.random() * 2.5).toFixed(2)}s`);
  ioBrilho.observe(b);
}

/* ---------- Pausar animações (WCAG 2.2.2) ---------- */
function controleMovimento() {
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

/* ---------- Categorias ---------- */
function montarCategorias() {
  $('[data-categorias]').innerHTML = categorias.map((c) => `
    <a class="cat" href="#vitrine" data-filtro-link="${c.id}">
      <img ${fonte(c.img, '(max-width: 600px) 50vw, (max-width: 1080px) 33vw, 215px')} alt="" loading="lazy" width="480" height="640">
      <span class="cat__txt"><span class="cat__nome">${esc(c.nome)}</span><span class="cat__ver">Ver peças</span></span>
    </a>`).join('');
  $('[data-rodape-cats]').innerHTML = categorias.map((c) => `<li><a href="#vitrine" data-filtro-link="${c.id}">${esc(c.nome)}</a></li>`).join('');
}

/* ---------- Vitrine ---------- */
const POR_PAGINA = 12;
const estado = { filtro: 'todos', busca: '', limite: POR_PAGINA };

function filtrados() {
  const q = estado.busca.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  return produtos.filter((p) => {
    const okF = estado.filtro === 'todos' || p.cat === estado.filtro || p.linha === estado.filtro;
    const nome = p.nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    return okF && (!q || nome.includes(q));
  });
}

function rotuloLinha(p) {
  return { country: 'Country', fe: 'Fé', street: 'Street' }[p.linha] || '';
}

function montarGrade(animar = true) {
  const lista = filtrados();
  const visiveis = lista.slice(0, estado.limite);
  $('[data-grade]').innerHTML = visiveis.map((p, i) => `
    <li class="peca${animar ? ' is-nova' : ''}" style="--i:${i % POR_PAGINA}">
      <div class="peca__foto">
        <img ${fonte(p.img, '(max-width: 600px) 50vw, (max-width: 1080px) 33vw, 330px')} alt="${esc(p.nome)}" loading="lazy" width="480" height="600">
        ${p.linha ? `<span class="peca__selo">${rotuloLinha(p)}</span>` : ''}
      </div>
      <div class="peca__info">
        <h3 class="peca__nome">${esc(p.nome)}</h3>
        ${p.nota ? `<p class="peca__nota">${esc(p.nota)}</p>` : ''}
        <p class="peca__preco">${p.preco ? real(p.preco) : 'Consultar'}</p>
        <button class="peca__add" type="button" data-add="${p.id}"><svg><use href="#i-bag"/></svg> Adicionar</button>
      </div>
    </li>`).join('');
  $('[data-vazio]').hidden = lista.length > 0;
  $('[data-mais]').hidden = lista.length <= estado.limite;
  const nomeF = filtros.find((f) => f.id === estado.filtro)?.nome;
  $('[data-contagem]').textContent = `${lista.length} ${lista.length === 1 ? 'peça' : 'peças'}${estado.filtro !== 'todos' ? ` em ${nomeF}` : ''}${estado.busca ? ` para “${estado.busca}”` : ''}`;
  $('[data-wa-busca]').href = waLink(`Olá, VIP Concept! Procurei "${estado.busca}" no site e não achei. Vocês têm ou fazem encomenda?`);
}

function aplicarFiltro(id) {
  estado.filtro = id;
  estado.limite = POR_PAGINA;
  $$('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filtro === id)));
  montarGrade();
}

function vitrine() {
  $('[data-filtros]').innerHTML = filtros.map((f) => `<button class="chip" type="button" data-filtro="${f.id}" aria-pressed="${f.id === 'todos'}">${esc(f.nome)}</button>`).join('');
  $('[data-filtros]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filtro]');
    if (b) aplicarFiltro(b.dataset.filtro);
  });
  let t;
  $('[data-busca]').addEventListener('input', (e) => {
    clearTimeout(t);
    t = setTimeout(() => { estado.busca = e.target.value; estado.limite = POR_PAGINA; montarGrade(); }, 160);
  });
  $('[data-mais]').addEventListener('click', () => { estado.limite += POR_PAGINA; montarGrade(false); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-filtro-link]');
    if (a) aplicarFiltro(a.dataset.filtroLink);
  });
  $('[data-grade]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    const p = produtos.find((x) => x.id === b.dataset.add);
    adicionar(p, $('img', b.closest('.peca')));
    confirmar(b);
  });
  montarGrade(false);
  bolaDeSinuca();
}

/* "Adicionado": o botão fica em ouro claro e a sacola dele vira um visto que se desenha (CSS .is-ok) */
const confirmados = new WeakMap();
function confirmar(b) {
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

/* Bola branca: segue o cursor sobre o feltro; no toque, sai do dedo numa tacada. */
function bolaDeSinuca() {
  const mesa = $('[data-mesa]');
  const bola = $('[data-bola]');
  // tocar no feltro livre dá uma tacada: a bola mira o meio da mesa, rola e para antes da tabela
  aoTocar(mesa, (e) => {
    if (calmo() || e.target.closest('a, button, input, select, label, .peca')) return;
    const r = mesa.getBoundingClientRect();
    const x0 = e.clientX - r.left;
    const y0 = e.clientY - r.top;
    const ang = Math.atan2(r.height / 2 - y0, r.width / 2 - x0) + (Math.random() - 0.5) * 1.6;
    const cx = Math.cos(ang);
    const cy = Math.sin(ang);
    const m = 30;
    const ate = Math.min(
      cx > 0 ? (r.width - m - x0) / cx : cx < 0 ? (m - x0) / cx : Infinity,
      cy > 0 ? (r.height - m - y0) / cy : cy < 0 ? (m - y0) / cy : Infinity,
    );
    const dist = Math.max(0, Math.min(170 + Math.random() * 130, ate));
    const x1 = x0 + cx * dist;
    const y1 = y0 + cy * dist;
    bola.getAnimations().forEach((a) => a.cancel());
    const rola = bola.animate([
      { transform: `translate(${x0 - 17}px, ${y0 - 17}px) rotate(0deg)` },
      { transform: `translate(${x1 - 17}px, ${y1 - 17}px) rotate(${(dist * 2.2 * Math.sign(cx || 1)).toFixed(0)}deg)` },
    ], { duration: 900 + dist * 1.5, easing: 'cubic-bezier(.12,.72,.3,1)', fill: 'forwards' });
    bola.animate([{ opacity: 0 }, { opacity: 1, offset: 0.04 }, { opacity: 1, offset: 0.78 }, { opacity: 0 }], { duration: 1900 + dist * 1.5 })
      .finished.then(() => rola.cancel(), () => {});
    faisca(e.clientX, e.clientY);
  });
  if (!matchMedia('(pointer: fine)').matches) return;
  let alvo = { x: 0, y: 0 };
  let pos = { x: 0, y: 0 };
  let ativo = false;
  let raf;
  const loop = () => {
    pos.x += (alvo.x - pos.x) * 0.14;
    pos.y += (alvo.y - pos.y) * 0.14;
    const vel = Math.min(Math.hypot(alvo.x - pos.x, alvo.y - pos.y), 60);
    bola.style.transform = `translate(${pos.x - 17}px, ${pos.y - 17}px) rotate(${pos.x}deg) scale(${1 + vel / 400})`;
    if (ativo) raf = requestAnimationFrame(loop);
  };
  const parar = () => { ativo = false; cancelAnimationFrame(raf); mesa.classList.remove('is-bola'); };
  mesa.addEventListener('pointermove', (e) => {
    // movimento reduzido (mesmo ligado com a página aberta): sem bola
    if (reduzir.matches) { if (ativo) parar(); return; }
    const r = mesa.getBoundingClientRect();
    alvo = { x: e.clientX - r.left + 26, y: e.clientY - r.top + 26 };
    mesa.classList.toggle('is-controle', !!e.target.closest('button, a, input, select'));
    if (!ativo) { bola.getAnimations().forEach((a) => a.cancel()); ativo = true; pos = { ...alvo }; mesa.classList.add('is-bola'); raf = requestAnimationFrame(loop); }
  });
  mesa.addEventListener('pointerleave', parar);
}

/* ---------- Sacola ---------- */
const CHAVE = 'vip-sacola';
let sacola = [];
try { sacola = JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { sacola = []; }
sacola = sacola.filter((i) => produtos.some((p) => p.id === i.id));
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(sacola)); } catch { /* modo privado */ } };

function adicionar(p, origem) {
  const tam = p.tamanhos?.[0] || '';
  const ja = sacola.find((i) => i.id === p.id && i.tam === tam);
  if (ja) ja.qtd += 1; else sacola.push({ id: p.id, tam, qtd: 1 });
  salvar();
  voar(origem);
  montarSacola();
  avisar(`${p.nome} foi para a sacola`);
}

function voar(origem) {
  const btn = $('[data-sacola-abrir]');
  const pulsar = () => { btn.classList.remove('is-pulso'); void btn.offsetWidth; btn.classList.add('is-pulso'); };
  if (!origem || reduzir.matches) { pulsar(); return; }
  const a = origem.getBoundingClientRect();
  const b = btn.getBoundingClientRect();
  const clone = origem.cloneNode();
  clone.className = 'voando';
  Object.assign(clone.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.append(clone);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  clone.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
    { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 80}px) scale(.45) rotate(-10deg)`, opacity: 1, offset: 0.6 },
    { transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(-20deg)`, opacity: 0.2 },
  ], { duration: 750, easing: 'cubic-bezier(.5,0,.2,1)' }).finished.then(() => { clone.remove(); pulsar(); });
}

function montarSacola() {
  const total = sacola.reduce((s, i) => s + (produtos.find((p) => p.id === i.id).preco || 0) * i.qtd, 0);
  const qtd = sacola.reduce((s, i) => s + i.qtd, 0);
  $('[data-sacola-qtd]').textContent = qtd;
  $('[data-sacola-abrir]').setAttribute('aria-label', `Abrir sacola, ${qtd} ${qtd === 1 ? 'item' : 'itens'}`);
  $('[data-sacola-total]').textContent = real(total);
  $('[data-sacola-vazia]').hidden = sacola.length > 0;
  $('[data-sacola-pe]').hidden = sacola.length === 0;
  $('[data-sacola-itens]').innerHTML = sacola.map((i, n) => {
    const p = produtos.find((x) => x.id === i.id);
    const opcoes = p.tamanhos.map((t) => `<option ${t === i.tam ? 'selected' : ''}>${esc(t)}</option>`).join('');
    return `<li class="item">
      <img src="${img480(p.img)}" alt="" width="76" height="95">
      <div>
        <h3>${esc(p.nome)}</h3>
        <p class="item__preco">${p.preco ? real(p.preco * i.qtd) : 'Consultar'}</p>
        <div class="item__ctrl">
          <label><span class="sr">Tamanho de ${esc(p.nome)}</span><select data-tam="${n}">${opcoes}</select></label>
          <span class="qtd">
            <button type="button" aria-label="Diminuir quantidade" data-menos="${n}"><svg><use href="#i-minus"/></svg></button>
            <output aria-label="Quantidade">${i.qtd}</output>
            <button type="button" aria-label="Aumentar quantidade" data-mais-um="${n}"><svg><use href="#i-plus"/></svg></button>
          </span>
          <button class="item__tirar" type="button" data-tirar="${n}">Tirar</button>
        </div>
      </div>
    </li>`;
  }).join('');
  const linhas = sacola.map((i) => {
    const p = produtos.find((x) => x.id === i.id);
    return `• ${i.qtd}x ${p.nome} (tam. ${i.tam})${p.preco ? ` — ${real(p.preco * i.qtd)}` : ''}`;
  });
  $('[data-finalizar]').href = waLink(`Olá, VIP Concept! Quero fazer um pedido pelo site:\n\n${linhas.join('\n')}\n\nTotal: ${real(total)}\n\nPode confirmar se tem em estoque e como fica o envio?`);
}

function sacolaUI() {
  const painel = $('[data-sacola]');
  const veu = $('[data-veu]');
  let voltar;
  const abrir = () => {
    voltar = document.activeElement;
    painel.hidden = false;
    veu.hidden = false;
    requestAnimationFrame(() => { painel.classList.add('is-aberta'); veu.classList.add('is-aberto'); });
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('[data-sacola-fechar]', painel).focus(), 50);
  };
  const fechar = () => {
    painel.classList.remove('is-aberta');
    veu.classList.remove('is-aberto');
    document.body.style.overflow = '';
    setTimeout(() => { painel.hidden = true; veu.hidden = true; }, reduzir.matches ? 0 : 450);
    voltar?.focus?.();
  };
  $('[data-sacola-abrir]').addEventListener('click', abrir);
  $$('[data-sacola-fechar]').forEach((b) => b.addEventListener('click', fechar));
  $('[data-ir-vitrine]').addEventListener('click', () => $('#vitrine').scrollIntoView());
  veu.addEventListener('click', fechar);
  painel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fechar();
    if (e.key !== 'Tab') return;
    const foc = $$('a[href], button, select', painel).filter((el) => el.offsetParent);
    if (!foc.length) return;
    const [ini, fim] = [foc[0], foc[foc.length - 1]];
    if (e.shiftKey && document.activeElement === ini) { e.preventDefault(); fim.focus(); }
    else if (!e.shiftKey && document.activeElement === fim) { e.preventDefault(); ini.focus(); }
  });
  painel.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.menos) { const i = sacola[t.dataset.menos]; i.qtd = Math.max(1, i.qtd - 1); }
    else if (t.dataset.maisUm) sacola[t.dataset.maisUm].qtd += 1;
    else if (t.dataset.tirar) sacola.splice(Number(t.dataset.tirar), 1);
    else return;
    salvar();
    montarSacola();
    if (sacola.length) $('[data-sacola-itens] button')?.focus(); else $('[data-ir-vitrine]').focus();
  });
  painel.addEventListener('change', (e) => {
    if (!e.target.dataset.tam) return;
    sacola[e.target.dataset.tam].tam = e.target.value;
    salvar();
    montarSacola();
  });
  montarSacola();
}

/* ---------- Looks ---------- */
function montarLooks() {
  const trilho = $('[data-looks]');
  trilho.innerHTML = looks.map((l) => `
    <li class="look">
      <div class="look__foto"><img ${fonte(l.img, '(max-width: 860px) 72vw, 300px')} alt="${esc(l.nome)}" loading="lazy" width="480" height="600"></div>
      <p>${esc(l.nome)}</p>
      <a href="#" data-wa="${esc(`Olá, VIP Concept! Quero o look do site: ${l.nome}. Qual o valor e tem no meu tamanho?`)}"><svg><use href="#i-chat"/></svg> Pedir este look</a>
    </li>`).join('');
  const passo = () => trilho.firstElementChild.getBoundingClientRect().width + 16;
  $('[data-looks-prox]').addEventListener('click', () => trilho.scrollBy({ left: passo(), behavior: reduzir.matches ? 'auto' : 'smooth' }));
  $('[data-looks-ant]').addEventListener('click', () => trilho.scrollBy({ left: -passo(), behavior: reduzir.matches ? 'auto' : 'smooth' }));
}

/* ---------- Instagram ---------- */
function montarInsta() {
  const itens = instagram.map((n) => `<a href="https://www.instagram.com/${INSTAGRAM}/" target="_blank" rel="noopener"><img src="${img480(n)}" alt="Foto do Instagram da VIP Concept" loading="lazy" width="230" height="230"></a>`).join('');
  const copia = instagram.map((n) => `<a href="https://www.instagram.com/${INSTAGRAM}/" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${img480(n)}" alt="" loading="lazy" width="230" height="230"></a>`).join('');
  $('[data-insta]').innerHTML = `<div class="insta__trilho">${itens}${reduzir.matches ? '' : copia}</div>`;
}

/* ---------- Revelação dos três estilos ---------- */
function revelar() {
  const alvos = $$('.mundo');
  alvos.forEach((el, i) => { el.classList.add('revela'); el.style.setProperty('--i', i); });
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-visivel'); io.unobserve(e.target); }
  }), { threshold: 0.2 });
  alvos.forEach((el) => io.observe(el));
}

/* ---------- Início ---------- */
controleMovimento();
topo();
hero();
toque();
$$('.btn--ouro:not([data-hero-link])').forEach((b) => brilhar(b));
montarCategorias();
vitrine();
sacolaUI();
montarLooks();
montarInsta();
revelar();
ligarWhatsApp();
$('[data-ano]').textContent = new Date().getFullYear();
