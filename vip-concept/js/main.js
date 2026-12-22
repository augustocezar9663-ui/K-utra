import { INSTAGRAM, categorias, looks, instagram } from './produtos.js';
import { $, $$, esc, img480, limitar, reduzir, ligarWhatsApp } from './util.js';
import { ligarToque, brilhar, controleMovimento } from './botoes.js';
import { montarVitrine } from './vitrine.js';
import { montarSacola } from './sacola.js';
import { montarCena } from './cena.js';

/* ---------- Topo e menu ---------- */
function topo() {
  const header = $('[data-topo]');
  const nav = $('#menu');
  const btn = $('[data-menu-abrir]');
  const rolou = () => header.classList.toggle('is-rolado', scrollY > 40);
  addEventListener('scroll', rolou, { passive: true });
  rolou();
  const abrir = (sim) => {
    nav.classList.toggle('is-aberto', sim);
    btn.setAttribute('aria-expanded', String(sim));
    btn.setAttribute('aria-label', sim ? 'Fechar menu' : 'Abrir menu');
    $('use', btn).setAttribute('href', sim ? '#i-close' : '#i-menu');
  };
  btn.addEventListener('click', () => abrir(!nav.classList.contains('is-aberto')));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => abrir(false)));
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !nav.classList.contains('is-aberto')) return;
    abrir(false);
    btn.focus({ preventScroll: true });
  });
  $('[data-buscar]').addEventListener('click', () => {
    $('#vitrine').scrollIntoView({ behavior: reduzir.matches ? 'instant' : 'smooth' });
    $('[data-busca]').focus({ preventScroll: true });
  });
  // faixa contínua: duplica a lista
  const lista = $('.faixa__lista');
  const copia = lista.cloneNode(true);
  copia.setAttribute('aria-hidden', 'true');
  lista.after(copia);
}

/* O botão flutuante do WhatsApp some na mesa (cobriria as bolas) e no rodapé, que já tem o botão da loja. */
function flutuante() {
  const wa = $('.wa-flutuante');
  const vendo = new Set();
  const olho = new IntersectionObserver((es) => {
    es.forEach((e) => vendo[e.isIntersecting ? 'add' : 'delete'](e.target));
    wa.classList.toggle('is-escondido', vendo.size > 0);
  });
  [$('[data-cena]'), $('.rodape__cta')].forEach((el) => olho.observe(el));
}

/* ---------- Três mundos ----------
   Cada painel sabe quanto entrou (--e) e quanto o próximo já o cobriu (--c); o CSS faz o resto. */
function mundos() {
  const pilha = $('.mundos__pilha');
  const paineis = $$('.mundo', pilha);
  let perto = false;
  let raf = 0;
  const medir = () => {
    raf = 0;
    if (reduzir.matches) return;
    const h = paineis[0].offsetHeight;
    const y = pilha.getBoundingClientRect().top - (parseFloat(getComputedStyle(paineis[0]).top) || 0); // 0 quando o primeiro encosta no topo
    paineis.forEach((el, i) => {
      el.style.setProperty('--e', limitar(1 - (y + h * i) / h).toFixed(3));
      el.style.setProperty('--c', (i < paineis.length - 1 ? limitar(-(y + h * i) / h) : 0).toFixed(3));
    });
  };
  const pedir = () => { if (perto && !raf) raf = requestAnimationFrame(medir); };
  new IntersectionObserver(([e]) => { perto = e.isIntersecting; pedir(); }, { rootMargin: '30%' }).observe(pilha);
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
}

/* ---------- Looks ---------- */
const TORTO = [-2, 1.6, -1, 2.2, -1.8, 1, -2.4, 1.4, -1.2]; // graus: peça largada na mesa, não alinhada
function montarLooks() {
  const trilho = $('[data-looks]');
  trilho.innerHTML = looks.map((l, i) => `
    <li class="look" style="--g:${TORTO[i % TORTO.length]}deg">
      <div class="look__foto"><img src="assets/img/${l.img}.webp" srcset="${img480(l.img)} ${Math.round(l.larg * 0.556)}w, assets/img/${l.img}.webp ${l.larg}w" sizes="(max-width: 860px) 260px, 29vw" alt="${esc(l.nome)}" loading="lazy" width="${l.larg}" height="${l.alt}"></div>
      <p>${esc(l.nome)}</p>
      <a href="#" data-wa="${esc(`Olá, VIP Concept! Quero o look do site: ${l.nome}. Qual o valor e tem no meu tamanho?`)}"><svg><use href="#i-chat"/></svg> Pedir este look</a>
    </li>`).join('');
  const andar = (lado) => trilho.scrollBy({ left: lado * (trilho.children[1].offsetLeft - trilho.children[0].offsetLeft), behavior: reduzir.matches ? 'instant' : 'smooth' });
  $('[data-looks-prox]').addEventListener('click', () => andar(1));
  $('[data-looks-ant]').addEventListener('click', () => andar(-1));
}

/* ---------- Instagram ---------- */
function montarInsta() {
  const foto = (n, copia) => `<a href="https://www.instagram.com/${INSTAGRAM}/" target="_blank" rel="noopener"${copia ? ' tabindex="-1" aria-hidden="true"' : ''}><img src="${img480(n)}" alt="${copia ? '' : 'Foto do Instagram da VIP Concept'}" loading="lazy" width="480" height="600"></a>`;
  $('[data-insta]').innerHTML = `<div class="insta__trilho">${instagram.map((n) => foto(n, false)).join('')}${reduzir.matches ? '' : instagram.map((n) => foto(n, true)).join('')}</div>`;
}

/* ---------- Início ---------- */
controleMovimento();
topo();
montarVitrine();
montarSacola();
montarLooks();
montarInsta();
$('[data-rodape-cats]').innerHTML = categorias.map((c) => `<li><a href="#vitrine" data-filtro-link="${c.id}">${esc(c.nome)}</a></li>`).join('');
$('[data-ano]').textContent = new Date().getFullYear();
montarCena();
mundos();
flutuante();
ligarToque();
$$('.btn--ouro:not([data-hero-link])').forEach((b) => brilhar(b));
ligarWhatsApp();
