// Inicialização: carregador, rolagem suave, conteúdo da loja, animações de interface e as cenas 3D.
import { BRAND, PRODUCTS, CATEGORIES, STORES } from './config.js';
import { createIntro } from './intro.js';

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
if (!finePointer) { const h = $('.lineup .hint'); if (h) h.textContent = 'Toque em um produto para ver em 360°'; }
const pointer = { x: 0, y: 0 };
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
const timeout = (ms) => new Promise((r) => setTimeout(r, ms));

gsap.registerPlugin(ScrollTrigger);

// ---------- carregador ----------------------------------------------------------
const L = { el: $('.loader'), pct: $('.loader-pct b'), bar: $('.loader-bar i'), step: $('.loader-step'), v: 0 };
function progress(to, label) {
  if (label) L.step.textContent = label;
  gsap.to(L, {
    v: to, duration: 0.5, ease: 'power2.out', overwrite: true,
    onUpdate() { L.pct.textContent = Math.round(L.v); L.bar.style.transform = `scaleX(${L.v / 100})`; },
  });
}
progress(8, 'Carregando fontes');
const intro = createIntro(gsap, { reduced });

// ---------- conteúdo da loja (js/config.js) -------------------------------------------------
const lineup = PRODUCTS.filter((p) => p.id !== 'pc'); // o PC gamer tem o filme próprio
$('.cards').innerHTML = lineup.map((p) => `
  <article class="card" tabindex="0" role="button" data-id="${p.id}" data-cursor="Ver 360°" aria-label="Ver em 3D: ${esc(p.name)}">
    <i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i>
    <h3>${esc(p.name)}</h3>
    <p class="cat">${esc(p.cat)}</p>
    <div class="view card-view"></div>
    <div class="foot-row"><span class="circle-arrow">↗</span><span class="card-tag">${esc(p.tag)}</span></div>
  </article>`).join('');

$('.cat-grid').innerHTML = CATEGORIES.map((c) => `
  <li><a class="cat-card" href="${c.url ? esc(c.url) : '#lojas'}"${c.url ? ' target="_blank" rel="noopener"' : ''}>
    <span class="cat-img"><img src="${c.img}" alt="" loading="lazy" decoding="async"></span>
    <span class="cat-name">${esc(c.name)}</span>
    <span class="cat-go">${c.url ? 'Ver produtos <i class="arr">↗</i>' : 'Consulte na loja'}</span>
  </a></li>`).join('');

$('.stores').innerHTML = STORES.map((s, i) => `
  <article class="store">
    <span class="store-n">Loja ${i + 1}</span>
    <p class="store-addr">${esc(s.street)}<span>${esc(s.area)} · ${esc(BRAND.city)}</span></p>
    <a class="btn btn-ghost" href="${esc(s.maps)}" target="_blank" rel="noopener"><span>Como chegar</span><i class="arr">↗</i></a>
  </article>`).join('');

for (const a of $$('[data-link]')) {
  const c = CATEGORIES.find((k) => k.key === a.dataset.link);
  if (c?.url) Object.assign(a, { href: c.url, target: '_blank', rel: 'noopener' });
}
for (const a of $$('[data-catalog]')) Object.assign(a, { href: BRAND.catalog, target: '_blank', rel: 'noopener' });

// ---------- texto dividido em linhas / letras -----------------------------------------------
for (const el of $$('.split')) {
  el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map((l) => `<span class="ln"><span>${l.trim()}</span></span>`).join('');
}
for (const el of $$('.split-chars')) {
  // letra por letra, mas cada palavra fica inteira na mesma linha
  el.innerHTML = el.textContent.trim().split(/\s+/)
    .map((w) => `<span class="w">${[...w].map((c) => `<span class="ch">${c}</span>`).join('')}</span>`).join(' ');
}

// ---------- rolagem suave -----------------------------------------------------------------
let lenis = null;
if (!reduced && window.Lenis) {
  lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.stop();
  lenis.on('scroll', ScrollTrigger.update);
}
gsap.ticker.lagSmoothing(0);
const scrollTo = (target) => {
  const el = typeof target === 'string' ? $(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: el.id === 'montagem' ? 0 : -72, duration: 1.6 });
  else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
};
for (const a of $$('a[href^="#"]')) {
  a.addEventListener('click', (ev) => {
    const id = a.getAttribute('href');
    if (id.length < 2 || a.closest('.viewer')) return;
    ev.preventDefault();
    document.body.classList.remove('menu-open');
    $('.menu-btn').setAttribute('aria-expanded', 'false');
    $('.menu').setAttribute('aria-hidden', 'true');
    lenis?.start();
    scrollTo(id === '#top' ? document.body : id);
  });
}

// ---------- navegação --------------------------------------------------------------------
const nav = $('.nav');
let lastY = 0;
function onScroll(y) {
  nav.classList.toggle('scrolled', y > 30);
  const menuOpen = document.body.classList.contains('menu-open');
  nav.classList.toggle('hide', !menuOpen && y > 400 && y > lastY + 2);
  if (y < lastY - 2) nav.classList.remove('hide');
  lastY = y;
}
if (lenis) lenis.on('scroll', (e) => onScroll(e.scroll));
else addEventListener('scroll', () => onScroll(scrollY), { passive: true });
$('.menu-btn').addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  $('.menu-btn').setAttribute('aria-expanded', String(open));
  $('.menu').setAttribute('aria-hidden', String(!open));
  if (lenis) open ? lenis.stop() : lenis.start();
});

// ---------- cursor e botões magnéticos --------------------------------------------------------
addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / innerWidth) * 2 - 1;
  pointer.y = (e.clientY / innerHeight) * 2 - 1;
}, { passive: true });
if (finePointer && !reduced) {
  const cur = $('.cursor'), label = $('.c-ring span');
  const dx = gsap.quickTo(cur.querySelector('.c-dot'), 'x', { duration: 0.08 });
  const dy = gsap.quickTo(cur.querySelector('.c-dot'), 'y', { duration: 0.08 });
  const rx = gsap.quickTo(cur.querySelector('.c-ring'), 'x', { duration: 0.45, ease: 'power3' });
  const ry = gsap.quickTo(cur.querySelector('.c-ring'), 'y', { duration: 0.45, ease: 'power3' });
  addEventListener('pointermove', (e) => { cur.classList.add('on'); dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const big = e.target.closest('[data-cursor]');
    const link = e.target.closest('a,button,[role=button]');
    cur.classList.toggle('big', !!big);
    cur.classList.toggle('link', !big && !!link);
    if (big) label.textContent = big.dataset.cursor;
  });
  document.addEventListener('pointerleave', () => cur.classList.remove('big', 'link'));
  for (const b of $$('.magnetic')) {
    const xTo = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'elastic.out(1,0.4)' });
    const yTo = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'elastic.out(1,0.4)' });
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.25);
      yTo((e.clientY - r.top - r.height / 2) * 0.35);
    });
    b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  }
}

const toastEl = $('.toast');
let toastT = 0;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

// ---------- animações de interface ----------------------------------------------------------------
function setupReveals() {
  if (reduced) return;
  for (const el of $$('.split')) {
    if (el.closest('.hero')) continue;
    gsap.from(el.querySelectorAll('.ln>span'), {
      yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.09,
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  }
  for (const el of $$('.reveal, .label, .label-xl')) {
    if (el.closest('.hero') || el.closest('.film') || el.closest('.viewer')) continue;
    gsap.from(el, { opacity: 0, y: 22, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
  }
  gsap.from('.card', { opacity: 0, y: 40, duration: 1.1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.cards', start: 'top 85%' } });
  gsap.from('.cat-grid li', { opacity: 0, y: 34, duration: 0.9, ease: 'power3.out', stagger: 0.04, scrollTrigger: { trigger: '.cat-grid', start: 'top 85%' } });
  gsap.from('.store', { opacity: 0, y: 30, duration: 1, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.stores', start: 'top 90%' } });
  gsap.from('.cta-line .ch', {
    opacity: 0, y: 12, duration: 0.8, ease: 'power2.out', stagger: 0.022,
    scrollTrigger: { trigger: '.cta-line', start: 'top 92%' },
  });
}

function heroIntro() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  if (reduced) return tl;
  // a .nav tem transição CSS em opacity/transform (usada pelo .hide); se ela ficar ligada,
  // o GSAP lê o valor no meio da transição e a barra termina invisível
  nav.style.transition = 'none';
  tl.from('.hero .ln>span', { yPercent: 115, duration: 1.4, stagger: 0.1 }, 0.1)
    .from('.hero .kicker', { opacity: 0, x: -20, duration: 1 }, 0.2)
    .from('.hero .reveal', { opacity: 0, y: 26, duration: 1.1, stagger: 0.08 }, 0.55)
    .fromTo(nav, { opacity: 0, y: -16 }, {
      opacity: 1, y: 0, duration: 1, clearProps: 'opacity,transform',
      onComplete: () => { nav.style.transition = ''; },
    }, 0.3);
  return tl;
}

// Trabalho → Estudos → Lazer
{
  const items = $$('.sense li');
  let i = 0;
  setInterval(() => { items[i].classList.remove('on'); i = (i + 1) % items.length; items[i].classList.add('on'); }, 2200);
}

// pilares: linha que se desenha e passos que acendem
function setupProcess() {
  const steps = $$('.steps li');
  const list = $('.steps');
  ScrollTrigger.create({
    trigger: '.process', start: 'top 70%', end: 'bottom 70%', scrub: true,
    onUpdate(self) {
      const p = self.progress;
      list.style.setProperty('--p', p.toFixed(4));
      steps.forEach((s, i) => s.classList.toggle('on', p >= i / (steps.length - 0.4) || p > 0.98));
    },
  });
}

// ---------- 3D -----------------------------------------------------------------------------------
async function loadLogo() {
  const img = new Image();
  img.src = 'img/logo-inova.webp';
  try { await img.decode(); return img; } catch { return null; }
}
async function boot3D() {
  const test = document.createElement('canvas');
  if (!(test.getContext('webgl2') || test.getContext('webgl'))) throw new Error('sem WebGL');
  progress(20, 'Preparando o estúdio 3D');
  const [logo, { createStage }, tex] = await Promise.all([loadLogo(), import('./three/stage.js'), import('./three/textures.js')]);
  if (logo) tex.setLogo(logo); // aparece nas telas do celular e do notebook
  const dpr = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 1.75);
  const stage = createStage($('#gl'), { dpr, shadows: innerWidth < 760 ? 1024 : 2048 });
  progress(34, 'Modelando os produtos');
  await nextFrame();
  const [{ heroScene }, { techScene }, { cardScene }, { filmScene }, { viewerScene }, { globeScene }, ex, ...mods] = await Promise.all([
    import('./three/scenes/hero.js'), import('./three/scenes/tech.js'), import('./three/scenes/cards.js'),
    import('./three/scenes/film.js'), import('./three/scenes/viewer.js'), import('./three/scenes/globe.js'),
    import('./three/scenes/extras.js'),
    import('./three/models/phone.js'), import('./three/models/notebook.js'), import('./three/models/speaker.js'),
    import('./three/models/headset.js'), import('./three/models/watch.js'), import('./three/models/controller.js'),
    import('./three/models/keyboard.js'), import('./three/models/mouse.js'), import('./three/models/pc.js'),
  ]);
  const [phone, notebook, speaker, headset, watch, controller, keyboard, mouse, pc] = mods;
  const builders = {
    phone: phone.buildPhone, notebook: notebook.buildNotebook, speaker: speaker.buildSpeaker,
    headset: headset.buildHeadset, watch: watch.buildWatch, controller: controller.buildController,
    keyboard: keyboard.buildKeyboard, mouse: mouse.buildMouse, pc: pc.buildPC,
  };
  const opts = { pointer, reduced };

  const hero = stage.add(heroScene($('[data-view=hero]'), opts));
  stage.add(ex.waveScene($('[data-view=wave]')));
  progress(46, 'Criando as cenas');
  await nextFrame();
  const tech = stage.add(techScene($('[data-view=tech]'), { ...opts, callouts: $$('.callout') }));
  stage.add(ex.detailScene($('[data-view=detail]'), opts));
  progress(58, 'Carregando os produtos');
  await nextFrame();
  for (const card of $$('.card')) {
    stage.add(cardScene(card.querySelector('.card-view'), card, builders[card.dataset.id](), opts));
    await nextFrame();
  }
  stage.add(ex.smokeScene($('[data-view=smoke]')));
  progress(74, 'Preparando o PC gamer');
  await nextFrame();
  const film = stage.add(filmScene($('[data-view=film]'), {
    reduced,
    ui: {
      s1: $('.film-step.s1'), s2: $('.film-step.s2'), s3: $('.film-step.s3'), title: $('.film-title'), shade: $('.film-shade'), bar: $('.film-progress i'),
      hud: $('.td-hud'), num: $('.td-count b'), stepTitle: $('.td-title'), stepDesc: $('.td-desc'), stepBar: $('.td-bar i'),
      steps: $('.td-steps'), stepItems: $$('.td-steps li'), labels: $('.td-labels'),
    },
  }));
  stage.add(globeScene($('[data-view=globe]'), opts));
  const viewer = stage.add(viewerScene($('[data-view=viewer]'), { builders, reduced, onReveal: revealName }));
  viewer.enabled = false;
  progress(86, 'Compilando materiais');
  await nextFrame();
  // shaders + texturas de todas as cenas (e dos produtos do visualizador) agora,
  // atrás da tela de carregamento — nada engasga depois.
  await stage.warm(viewer.prepare(Object.keys(builders)));
  progress(95, 'Ajustando a luz');
  stage.render(0.016, 0);
  await nextFrame();

  // rolagem → cenas
  ScrollTrigger.create({
    trigger: '.tech', start: 'top 70%', end: 'center 40%', scrub: true,
    onUpdate: (s) => { tech.state.target = s.progress; },
  });
  if (!reduced) {
    ScrollTrigger.create({
      trigger: '.film', start: 'top top', end: () => `+=${innerHeight * 10}`, pin: '.film-pin', scrub: true,
      anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (s) => { film.state.target = s.progress; },
    });
  } else {
    film.state.target = film.state.p = 0.985;
  }

  let last = performance.now();
  gsap.ticker.add((time) => {
    const now = performance.now();
    // dt limitado: um quadro travado (aba em 2º plano, GC) não faz as animações pularem
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    stage.render(dt, time);
  });

  setupViewer(stage, viewer);
  return { hero };
}

// ---------- visualizador ------------------------------------------------------------------------
let revealTl = null;
function revealName(show) {
  revealTl?.kill();
  const el = $('.viewer-reveal');
  if (!show) { gsap.set(el, { opacity: 0 }); return; }
  revealTl = gsap.timeline()
    .fromTo(el, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' })
    .to(el, { opacity: 0, duration: 1.2, ease: 'power2.in' }, '+=2.2');
}
function setupViewer(stage, viewer) {
  const box = $('.viewer');
  let current = null, opener = null;
  const open = (id, from) => {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    current = id; opener = from || document.activeElement;
    $('.vw-cat').textContent = p.cat;
    $('#vw-name').textContent = p.name;
    $('.vr-name').textContent = p.name;
    $('.vw-desc').textContent = p.desc;
    $('.parts').replaceChildren(...p.parts.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    $('.vw-links').replaceChildren(...p.links.map(([label, url], i) => {
      const a = document.createElement('a');
      a.className = `btn ${i ? 'btn-ghost' : 'btn-light'} btn-lg`;
      Object.assign(a, { href: url, target: '_blank', rel: 'noopener' });
      a.innerHTML = `<span>${esc(label)}</span><i class="arr">↗</i>`;
      return a;
    }));
    $('[data-act=teardown]').hidden = id !== 'pc'; // o PC tem a desmontagem no filme da página
    box.classList.add('open');
    box.setAttribute('aria-hidden', 'false');
    document.body.classList.add('viewer-open');
    lenis?.stop();
    viewer.enabled = true;
    stage.setSolo(viewer);
    viewer.open(id);
    setTimeout(() => $('.viewer-close').focus({ preventScroll: true }), 60);
  };
  const close = () => {
    if (!current) return false;
    current = null;
    box.classList.remove('open');
    box.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('viewer-open');
    viewer.close();
    stage.setSolo(null);
    setTimeout(() => { if (!current) viewer.enabled = false; }, 650);
    lenis?.start();
    return true;
  };
  for (const card of $$('.card')) {
    card.addEventListener('click', () => open(card.dataset.id, card));
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(card.dataset.id, card); } });
  }
  for (const b of $$('[data-open]')) b.addEventListener('click', () => open(b.dataset.open, b));
  $('.viewer-close').addEventListener('click', () => { if (close()) opener?.focus?.({ preventScroll: true }); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && close()) opener?.focus?.({ preventScroll: true }); });
  $('.vw-visit').addEventListener('click', (e) => {
    e.preventDefault();
    close();
    setTimeout(() => scrollTo('#lojas'), 120);
  });
  $('[data-act=replay]').addEventListener('click', () => viewer.replay());
  $('[data-act=teardown]').addEventListener('click', () => {
    close();
    setTimeout(() => scrollTo('#montagem'), 120);
  });
  // mantém o foco dentro do diálogo
  box.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const f = $$('button, [href], [tabindex]:not([tabindex="-1"])', box).filter((n) => n.offsetParent);
    if (!f.length) return;
    const first = f[0], lastEl = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  });
}

// ---------- sequência de abertura ------------------------------------------------------------------
async function start() {
  // as texturas desenhadas em canvas (telas, etiquetas) precisam da fonte já carregada
  const fonts = document.fonts ? Promise.all(['300', '400', '500'].map((w) => document.fonts.load(`${w} 40px "Inter Tight"`))).then(() => document.fonts.ready) : null;
  await Promise.race([fonts, timeout(2500)]).catch(() => {});
  let scenes = null;
  try {
    scenes = await boot3D();
  } catch (err) {
    console.warn('3D indisponível:', err);
    document.documentElement.classList.add('no-webgl');
    for (const c of $$('.card, [data-open]')) c.addEventListener('click', () => toast('Visualização 3D indisponível neste navegador'));
  }
  progress(100, 'Pronto');
  await timeout(550);
  setupReveals();
  setupProcess();
  ScrollTrigger.refresh();
  await intro.ready; // a abertura do logo termina antes de abrir o site
  const loader = $('.loader');
  const tl = gsap.timeline();
  const reveal = () => {
    document.body.classList.remove('is-loading');
    loader.style.pointerEvents = 'none';
    lenis?.start();
    scenes?.hero.intro(gsap);
  };
  if (reduced) {
    tl.to(loader, { opacity: 0, duration: 0.2 }).add(reveal).add(() => { loader.style.display = 'none'; });
    return;
  }
  intro.exit(tl, { brand: $('.nav .brand img'), onReveal: reveal });
  tl.add(heroIntro(), 0.5).add(() => { loader.style.display = 'none'; }, 1.9);
}
start();

// Rolagem suave precisa do mesmo relógio do GSAP
if (lenis) gsap.ticker.add((time) => lenis.raf(time * 1000));
