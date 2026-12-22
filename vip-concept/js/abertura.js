/* Abertura: três destaques com o mesmo cliente. O raio veste a roupa nova e as letras sobem de trás da mesa. */
import { $, $$, reduzir, pausado, calmo } from './util.js';
import { golpe, fenda } from './raio.js';
import { faisca, brilhar } from './botoes.js';

const destaques = [
  { id: 'country', rotulo: 'Country', palavra: 'Atitude', resto: 'que veste bem.', larg: 900, alt: 1436, foto: 'Cliente da VIP Concept de chapéu de palha e polo terracota, atrás da mesa de sinuca', sub: 'Country de verdade, camisas com mensagem de fé e oversized de rua. Tudo escolhido a dedo em Nova Mamoré.' },
  { id: 'fe', rotulo: 'Fé', palavra: 'Fé', resto: 'que se veste.', larg: 852, alt: 1626, foto: 'Cliente da VIP Concept de óculos escuros e camiseta branca com uma cruz no peito, atrás da mesa de sinuca', sub: 'Jesus Salva, Maranata, Procurado. Oversized com mensagem para usar todo dia.' },
  { id: 'street', rotulo: 'Street', palavra: 'Estilo', resto: 'que impõe.', larg: 859, alt: 1444, foto: 'Cliente da VIP Concept de costas, sentado na mesa de sinuca, com camiseta oversized estampada', sub: 'Oversized estampada, tênis e óculos. Peças selecionadas para homens que sabem o que querem.' },
];
const SAI = 'cubic-bezier(.16,1,.3,1)';
const SOMBRA = 'drop-shadow(0 10px 26px rgba(0,0,0,.5))';

export function criarAbertura(palco) {
  const gente = $('[data-gente]', palco);
  const svg = $('[data-raio]', palco);
  const lido = $('[data-hero-lido]', palco);
  const palavra = $('[data-palavra]', palco);
  const resto = $('[data-resto]', palco);
  const sub = $('[data-hero-sub]', palco);
  const link = $('[data-hero-link]', palco);
  const trocas = $('[data-hero-trocas]', palco);
  const pessoas = [$('.cena__img', gente)];
  let atual = 0;
  let ocupado = false;
  let parado = false; // o cliente escolheu um destaque ou entrou com o teclado
  let sobre = false;
  let descansando = true; // página no alto, abertura inteira à vista

  /* uma imagem por destaque; as outras só entram na rede depois que a primeira chegou */
  const pessoa = (i) => {
    if (pessoas[i]) return pessoas[i];
    const d = destaques[i];
    const el = new Image(d.larg, d.alt);
    el.className = 'cena__img';
    el.dataset.destaque = d.id;
    el.alt = '';
    el.sizes = pessoas[0].sizes;
    el.fetchPriority = 'low';
    el.srcset = `assets/img/gente-${d.id}-480.webp 480w, assets/img/gente-${d.id}.webp ${d.larg}w`;
    el.src = `assets/img/gente-${d.id}.webp`;
    gente.append(el);
    pessoas[i] = el;
    return el;
  };
  pessoas[0].decode().catch(() => {}).then(() => (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => destaques.forEach((_, i) => pessoa(i))));

  /* letras soltas para subirem uma a uma; quem lê a tela recebe a frase inteira em [data-hero-lido] */
  const escrever = (d) => {
    palavra.dataset.palavra = d.id;
    palavra.replaceChildren(...[...d.palavra].map((c) => { const i = document.createElement('i'); i.textContent = c; return i; }));
  };
  const queda = () => Math.max(40, gente.clientHeight - palavra.offsetTop + 12); // até sumir atrás da borda
  const subir = (atraso) => $$('i', palavra).forEach((el, i) => el.animate(
    [{ transform: `translateY(${queda()}px)` }, { transform: 'translateY(-3.5%)', offset: 0.6, easing: 'cubic-bezier(.4,0,.5,1)' }, { transform: 'none' }],
    { duration: 820, delay: atraso + i * 45, easing: SAI, fill: 'backwards' },
  ));
  const descer = (atraso) => {
    const y = queda();
    const ls = $$('i', palavra);
    ls.forEach((el, i) => el.animate([{ transform: 'none' }, { transform: `translateY(${y}px)` }], { duration: 280, delay: atraso + i * 14, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'forwards' }));
    return atraso + 280 + ls.length * 14;
  };

  /* a pessoa aparece por uma fenda do raio, estourada de luz */
  function vestir(el, atraso = 0) {
    const r = el.getBoundingClientRect();
    const b = palco.getBoundingClientRect();
    const meio = r.left - b.left + r.width / 2;
    const { tempo, pts } = golpe(svg, palco, [meio + (Math.random() - 0.5) * r.width * 1.6, -12], [meio + (Math.random() - 0.5) * r.width * 0.3, gente.clientHeight]);
    const impacto = atraso + tempo * 0.55;
    const abre = fenda(svg, el, pts, r.width * 1.1, { duracao: 950, atraso: impacto, canto: [r.left - b.left, r.top - b.top] });
    el.animate([{ filter: `brightness(2.6) sepia(.6) ${SOMBRA}` }, { filter: `brightness(1) sepia(0) ${SOMBRA}` }], { duration: 950, delay: impacto, easing: SAI, fill: 'backwards' });
    return { impacto, abre };
  }

  const rotulo = (d) => { link.firstChild.textContent = `Ver peças ${d.rotulo} `; };
  const textos = (d) => { resto.textContent = d.resto; sub.textContent = d.sub; rotulo(d); };

  function ir(i, aoImpacto) {
    if (i === atual || ocupado) return;
    ocupado = true;
    const d = destaques[i];
    const velha = pessoas[atual];
    const nova = pessoa(i);
    trocasEl.forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
    link.dataset.filtroLink = d.id;
    lido.textContent = `${d.palavra} ${d.resto}`;
    nova.alt = d.foto;
    velha.alt = '';
    const tinta = getComputedStyle(link).color;
    const fim = () => { velha.classList.remove('is-ativa'); velha.getAnimations().forEach((a) => a.cancel()); atual = i; ocupado = false; };

    nova.decode().catch(() => {}).then(() => {
      nova.classList.add('is-ativa');
      if (calmo()) { // sem raio: uma pessoa vira a outra e o texto troca na hora
        escrever(d);
        textos(d);
        nova.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 });
        velha.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' }).finished.then(fim, fim);
        return;
      }
      const { impacto, abre } = vestir(nova);
      aoImpacto?.(impacto);
      velha.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, delay: impacto, fill: 'forwards' });
      setTimeout(() => { escrever(d); subir(40); }, descer(impacto * 0.4));
      // Texto numa linha do tempo só: a entrada nasce antes (fill backwards) e a saída, criada depois, vence enquanto dura.
      resto.animate([{ opacity: 0, transform: 'translateX(32px) skewX(-8deg)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 300, easing: SAI, fill: 'backwards' });
      sub.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 420, fill: 'backwards' });
      link.animate([{ color: tinta, easing: 'ease-in' }, { color: 'transparent', offset: 0.45, easing: 'ease-out' }, { color: tinta }], { duration: 580 });
      sub.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
      resto.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-24px) skewX(-8deg)' }], { duration: 260, easing: 'ease-in' }).finished.then(() => textos(d), () => textos(d));
      abre.finished.then(fim, fim);
    });
  }

  trocas.innerHTML = destaques.map((d, i) => `<button class="abertura__troca" type="button" aria-current="${i === 0}" aria-label="Destaque ${d.rotulo}">${d.rotulo}</button>`).join('');
  const trocasEl = $$('button', trocas);
  let reagir = null; // cena.js pisca a mesa na hora do impacto
  trocasEl.forEach((b, i) => b.addEventListener('click', () => { parado = true; ir(i, reagir); }));
  escrever(destaques[0]);

  /* Reserva a altura do maior texto e a largura da maior etiqueta: na troca, os botões não pulam. */
  let medida;
  function reservar() {
    if (ocupado) { clearTimeout(medida); medida = setTimeout(reservar, 400); return; }
    const [s0, l0] = [sub.textContent, link.firstChild.textContent];
    sub.style.minHeight = '';
    link.style.minWidth = '';
    let h = 0;
    let w = 0;
    destaques.forEach((d) => { sub.textContent = d.sub; rotulo(d); h = Math.max(h, sub.offsetHeight); w = Math.max(w, link.offsetWidth); });
    sub.textContent = s0;
    link.firstChild.textContent = l0;
    sub.style.minHeight = `${h}px`;
    link.style.minWidth = `${w}px`;
  }
  reservar();
  document.fonts?.ready.then(reservar);
  addEventListener('resize', () => { clearTimeout(medida); medida = setTimeout(reservar, 160); });

  setInterval(() => {
    if (parado || sobre || !descansando || pausado() || reduzir.matches || document.visibilityState !== 'visible' || palco.closest('[inert]')) return;
    ir((atual + 1) % destaques.length, reagir);
  }, 6500);

  /* Entrada: a luminária falha e acende, o raio cai, o cliente aparece na fenda e as letras sobem de trás da mesa.
     O CSS segura o palco apagado (html.entrada) desde a primeira pintura. */
  async function entrada(mesaPronta, acender) {
    const raiz = document.documentElement;
    const normal = () => { raiz.classList.remove('entrada'); ocupado = false; brilhar(link); };
    if (!raiz.classList.contains('entrada') || calmo()) { normal(); return; }
    ocupado = true;
    await Promise.race([
      Promise.all([pessoas[0].decode().catch(() => {}), document.fonts?.ready, mesaPronta]),
      new Promise((r) => { setTimeout(r, 1800); }),
    ]);
    if (!raiz.classList.contains('entrada')) { normal(); return; } // a rede de segurança do <head> já acendeu tudo
    raiz.classList.remove('entrada'); // no mesmo quadro as animações abaixo seguram o estado inicial
    acender();
    const espera = 420;
    const segura = pessoas[0].animate([{ opacity: 0 }, { opacity: 0 }], { duration: espera });
    [resto, sub, trocas].forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: espera + 420 + i * 130, easing: SAI, fill: 'backwards' }));
    $('.cena__sombra', palco).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 200, fill: 'backwards' });
    subir(espera + 260);
    brilhar(link, 2.2);
    await segura.finished.catch(() => {});
    const { impacto } = vestir(pessoas[0]);
    reagir?.(impacto);
    setTimeout(() => { ocupado = false; }, 1500);
  }

  /* Toque: arrastar para o lado troca o destaque; tocar no palco chama um raio no ponto. */
  let gesto = null;
  let ultimo = 0;
  const voltar = () => {
    const de = gente.style.translate;
    if (!de) return;
    gente.style.translate = '';
    gente.animate([{ translate: de }, { translate: '0 0' }], { duration: 380, easing: SAI });
  };
  palco.addEventListener('focusin', (e) => { if (e.target.closest('.abertura')) parado = true; });
  palco.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') sobre = true; });
  palco.addEventListener('pointerleave', () => { sobre = false; });
  palco.addEventListener('pointerdown', (e) => {
    gesto = (!descansando || e.pointerType === 'mouse' || !e.isPrimary || e.target.closest('a, button')) ? null : { x: e.clientX, y: e.clientY, t: performance.now() };
  }, { passive: true });
  palco.addEventListener('pointermove', (e) => {
    if (!gesto || ocupado || reduzir.matches) return;
    const dx = e.clientX - gesto.x;
    if (Math.abs(dx) > Math.abs(e.clientY - gesto.y)) gente.style.translate = `${(dx * 0.14).toFixed(1)}px 0`;
  }, { passive: true });
  palco.addEventListener('pointercancel', () => { gesto = null; voltar(); });
  palco.addEventListener('pointerup', (e) => {
    if (!gesto) return;
    const dx = e.clientX - gesto.x;
    const dy = e.clientY - gesto.y;
    const rapido = performance.now() - gesto.t < 450;
    gesto = null;
    voltar();
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      parado = true;
      ir((atual + (dx < 0 ? 1 : destaques.length - 1)) % destaques.length, reagir);
      return;
    }
    const agora = performance.now();
    if (!rapido || Math.hypot(dx, dy) > 10 || ocupado || calmo() || agora - ultimo < 700) return;
    ultimo = agora;
    const b = palco.getBoundingClientRect();
    const [x, y] = [e.clientX - b.left, Math.max(e.clientY - b.top, 40)];
    const { tempo } = golpe(svg, palco, [x + (Math.random() - 0.5) * b.width * 0.4, -12], [x, y], { curto: true });
    setTimeout(() => faisca(e.clientX, e.clientY), tempo * 0.85);
  });

  return {
    entrada,
    gente,
    palavra,
    descansar(sim) { descansando = sim; },
    aoImpacto(fn) { reagir = fn; },
  };
}
