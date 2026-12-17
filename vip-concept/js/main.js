import { WHATSAPP, INSTAGRAM, categorias, filtros, produtos, looks, instagram } from './produtos.js';
import { marmore, golpe, reduzir } from './raio.js';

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
  titulo.innerHTML = tituloHTML(slides[0]);
  link.dataset.filtroLink = slides[0].filtro;

  // Reserva a altura do maior título e do maior texto: na troca, botões e o resto da página não pulam.
  function reservar() {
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
  let medida;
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
    const fim = () => {
      velha.remove(); nova.classList.add('is-ativa'); nova.style.cssText = '';
      nova.getAnimations().forEach((a) => a.cancel());
      atual = i; ocupado = false;
    };

    if (reduzir.matches) {
      nova.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'forwards' }).finished.then(fim);
      trocarTexto();
      return;
    }
    const { tempo } = golpe(svgRaio, foto);
    nova.style.opacity = 1;
    nova.animate([
      { clipPath: 'inset(0 0 0 100%)', filter: 'brightness(2.2) sepia(.6)' },
      { clipPath: 'inset(0 0 0 0)', filter: 'brightness(1) sepia(0)' },
    ], { duration: 900, delay: tempo * 0.6, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }).finished.then(fim);
    // flash dourado no momento do golpe
    foto.animate([{ boxShadow: 'inset 0 0 0 0 rgba(246,220,138,0)' }, { boxShadow: 'inset 0 0 120px 20px rgba(246,220,138,.45)' }, { boxShadow: 'inset 0 0 0 0 rgba(246,220,138,0)' }], { duration: 700, delay: tempo * 0.5 });
    // Texto numa linha do tempo só: a entrada nasce antes (fica por baixo, segurando o
    // começo com fill backwards) e a saída, criada depois, vence enquanto dura.
    // Nada termina preso e nenhuma animação nova surge no meio da troca.
    titulo.animate([{ opacity: 0, transform: 'translateX(32px) skewX(-8deg)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 260, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    sub.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 410, fill: 'backwards' });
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
  // entrada: o primeiro raio abre a página
  if (!reduzir.matches) {
    const primeira = $('.hero__img', foto);
    golpe(svgRaio, foto);
    primeira.animate([{ clipPath: 'inset(0 0 0 100%)', filter: 'brightness(2) sepia(.6)' }, { clipPath: 'inset(0 0 0 0)', filter: 'none' }], { duration: 1000, delay: 250, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    titulo.animate([{ opacity: 0, transform: 'translateY(30px) skewX(-8deg)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 150, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    $$('.hero__sub, .hero__pontos').forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 450 + i * 240, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    // os botões de compra ficam visíveis desde o primeiro quadro; só deslizam
    $('.hero__acoes').animate([{ transform: 'translateY(16px)' }, { transform: 'none' }], { duration: 900, delay: 200, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
  }
  reiniciar();
  const secao = $('[data-hero]');
  secao.addEventListener('focusin', () => { parado = true; });
  secao.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') sobre = true; });
  secao.addEventListener('pointerleave', () => { sobre = false; });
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
    b.classList.add('is-ok');
    b.lastChild.textContent = ' Adicionado';
    setTimeout(() => { b.classList.remove('is-ok'); b.lastChild.textContent = ' Adicionar'; }, 1600);
  });
  montarGrade(false);
  bolaDeSinuca();
}

/* Bola branca segue o cursor sobre o feltro (só mouse). */
function bolaDeSinuca() {
  const mesa = $('[data-mesa]');
  const bola = $('[data-bola]');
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
    if (!ativo) { ativo = true; pos = { ...alvo }; mesa.classList.add('is-bola'); raf = requestAnimationFrame(loop); }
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
montarCategorias();
vitrine();
sacolaUI();
montarLooks();
montarInsta();
revelar();
ligarWhatsApp();
$('[data-ano]').textContent = new Date().getFullYear();
