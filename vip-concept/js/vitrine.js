/* Vitrine: filtros, busca, grade em bandas e o título que muda com a categoria.
   Quem encaçapa uma bola chega aqui com o nome dela voando da caçapa até o título (levarTitulo). */
import { categorias, filtros, produtos } from './produtos.js';
import { $, $$, esc, real, fonte, waLink, reduzir, calmo, limitar, rolarAte } from './util.js';
import { BOLAS } from './mesa-malha.js';
import { faisca, aoTocar, confirmar } from './botoes.js';
import { adicionar } from './sacola.js';

const POR_PAGINA = 12;
const estado = { filtro: 'todos', busca: '', limite: POR_PAGINA };
const semAcento = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const nomeDe = (id) => (id === 'todos' ? 'Direto da mesa' : filtros.find((f) => f.id === id)?.nome || '');

/* a bolinha da categoria, igual à da mesa; quem lê a tela não precisa do número */
function bolinha(id) {
  const i = categorias.findIndex((c) => c.id === id);
  if (i < 0) return '';
  const b = BOLAS[i];
  return `<span class="bolinha${b.listra ? ' bolinha--listra' : ''}" style="--c:${b.css}" aria-hidden="true"><span>${b.n}</span></span>`;
}

function filtrados() {
  const q = semAcento(estado.busca);
  return produtos.filter((p) => (estado.filtro === 'todos' || p.cat === estado.filtro || p.linha === estado.filtro) && (!q || semAcento(p.nome).includes(q)));
}

/* Papel de cada peça na grade: 'f' é a grande (2x2), 's' a comum. Cada página de 12 se fecha sozinha, então
   "Ver mais" não mexe no que já está na tela. O convite fecha o canto que sobrar ('22' = 2 colunas x 2 linhas). */
const BANDAS = {
  4: { tam: 5, bandas: ['fssss', 'ssfss'], sobra: { 1: ['f', '22'], 2: ['ff', '0'], 3: ['fss', '21'], 4: ['ssss', '0'] } },
  3: { tam: 3, bandas: ['fss', 'sfs'], sobra: { 1: ['f', '12'], 2: ['ss', '11'] } },
  2: { tam: 5, bandas: ['fssss'], sobra: { 1: ['f', '21'], 2: ['ss', '21'], 3: ['fss', '21'], 4: ['ssss', '21'] } },
};
function papeis(total, col) {
  const { tam, bandas, sobra } = BANDAS[col];
  let lista = '';
  let convite = col === 2 ? '21' : '0';
  for (let ini = 0; ini < total; ini += POR_PAGINA) {
    let resta = Math.min(POR_PAGINA, total - ini);
    for (let k = 0; resta >= tam; k++, resta -= tam) lista += bandas[k % bandas.length];
    if (resta) { const [papel, c] = sobra[resta]; lista += papel; convite = c; }
  }
  return { lista, convite };
}

function montarGrade(animar = 0) { // animar: a partir de qual peça elas caem na mesa (-1 = nenhuma)
  const lista = filtrados();
  const visiveis = lista.slice(0, estado.limite);
  const temMais = lista.length > estado.limite;
  const [c4, c3, c2] = [4, 3, 2].map((c) => papeis(visiveis.length, c));
  const vw = (i) => `(max-width: 699px) ${c2.lista[i] === 'f' ? 94 : 46}vw, (max-width: 1099px) ${c3.lista[i] === 'f' ? 63 : 31}vw, ${c4.lista[i] === 'f' ? 47 : 23}vw`;
  $('[data-grade]').innerHTML = visiveis.map((p, i) => `
    <li class="peca${animar >= 0 && i >= animar ? ' is-nova' : ''}" data-c4="${c4.lista[i]}" data-c3="${c3.lista[i]}" data-c2="${c2.lista[i]}" style="--i:${i % POR_PAGINA}">
      <div class="peca__foto"><img ${fonte(p.img, vw(i))} alt="${esc(p.nome)}" loading="lazy" width="480" height="600"></div>
      <div class="peca__info">
        <h3 class="peca__nome">${esc(p.nome)}</h3>
        ${p.nota ? `<p class="peca__nota">${esc(p.nota)}</p>` : ''}
        <p class="peca__preco">${p.preco ? real(p.preco) : 'Consultar'}</p>
        <button class="peca__add" type="button" data-add="${p.id}"><svg><use href="#i-bag"/></svg> Adicionar</button>
      </div>
    </li>`).join('') + (visiveis.length && !temMais ? `
    <li class="convite" data-c4="${c4.convite}" data-c3="${c3.convite}">
      <strong>Não achou?<br>A gente busca</strong>
      <a class="btn btn--linha" href="${waLink('Olá, VIP Concept! Não achei no site a peça que eu queria. Vocês fazem encomenda?')}" target="_blank" rel="noopener"><svg><use href="#i-chat"/></svg> Pedir no WhatsApp</a>
    </li>` : '');
  $('[data-vazio]').hidden = lista.length > 0;
  $('[data-mais]').hidden = !temMais;
  const n = lista.length;
  $('[data-contagem]').textContent = `${n} ${n === 1 ? 'peça' : 'peças'}${estado.filtro !== 'todos' ? ` em ${nomeDe(estado.filtro)}` : ''}${estado.busca ? ` para “${estado.busca}”` : ''}`;
  $('[data-wa-busca]').href = waLink(`Olá, VIP Concept! Procurei "${estado.busca}" no site e não achei. Vocês têm ou fazem encomenda?`);
}

/* ---------- título ----------
   Mede a palavra em três larguras do eixo da fonte e escolhe a que enche a linha sem passar da altura da caixa. */
const medidas = new Map();
function ajustarTitulo() {
  const h2 = $('[data-vitrine-titulo]');
  const span = h2.firstElementChild;
  const txt = nomeDe(estado.filtro);
  span.textContent = txt;
  if (!medidas.has(txt)) {
    const regua = span.cloneNode(true);
    regua.style.cssText = 'position:absolute;visibility:hidden;font-size:100px';
    h2.append(regua);
    medidas.set(txt, [62, 100, 125].map((w) => { regua.style.fontStretch = `${w}%`; return [w, regua.offsetWidth / 100 + 0.02]; }));
    regua.remove();
  }
  const m = medidas.get(txt);
  const quer = h2.clientWidth / (h2.clientHeight / 0.79);
  let [w, k] = m[0];
  for (let i = 1; i < m.length; i++) if (quer > m[i - 1][1]) { const t = limitar((quer - m[i - 1][1]) / (m[i][1] - m[i - 1][1])); w = m[i - 1][0] + (m[i][0] - m[i - 1][0]) * t; k = m[i - 1][1] + (m[i][1] - m[i - 1][1]) * t; }
  span.style.setProperty('--w', `${w.toFixed(1)}%`);
  span.style.setProperty('--k', k.toFixed(3));
}

function aplicarFiltro(id, { quieto = false } = {}) {
  const mudou = id !== estado.filtro;
  estado.filtro = id;
  estado.limite = POR_PAGINA;
  $$('.chip').forEach((c) => {
    const meu = c.dataset.filtro === id;
    c.setAttribute('aria-pressed', String(meu));
    const tira = c.parentElement;
    if (meu && tira.scrollWidth > tira.clientWidth) tira.scrollTo({ left: c.offsetLeft - (tira.clientWidth - c.offsetWidth) / 2, behavior: quieto || reduzir.matches ? 'instant' : 'smooth' });
  });
  ajustarTitulo();
  montarGrade(quieto ? -1 : 0);
  if (mudou && !quieto && !calmo()) {
    $('[data-vitrine-titulo] span').animate([{ transform: 'translateY(100%) skewX(-8deg)' }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
}

/* onde a página precisa parar para a vitrine ficar logo abaixo do topo */
const alturaVitrine = () => $('#vitrine').getBoundingClientRect().top + scrollY - $('[data-topo]').offsetHeight + 1;

/* A viagem segue as fases da cena (cena.js): a câmera sobe, a parte parada passa ligeiro, o mergulho no pano
   ganha meio segundo e a vitrine assenta. Devolve o tempo e a curva para rolarAte. */
function viagem(ate) {
  const [cena, palco] = [$('[data-cena]'), $('[data-palco]')];
  const curso = cena.offsetHeight - palco.offsetHeight;
  if (document.documentElement.classList.contains('estatico') || curso < 2) return [1120];
  const em = (p) => cena.offsetTop - (parseFloat(getComputedStyle(palco).top) || 0) + curso * p;
  const [de, reta] = [scrollY, (k) => k];
  const fases = [ // de que altura até que altura, em quantos ms e em que ritmo
    [0, em(0.5), 900, (k) => k * k * (3 - 2 * k)],
    [em(0.5), em(0.84), 130, reta],
    [em(0.84), em(0.985), 500, reta],
    [em(0.985), ate, 540, (k) => 1 - (1 - k) ** 3],
  ];
  const etapas = [];
  let [total, onde] = [0, de];
  fases.forEach(([a, b, ms, curva]) => {
    if (b <= onde) return;
    const dura = ms * Math.min(1, (b - onde) / (b - a));
    etapas.push({ ini: total, dura, a: onde, b, curva });
    total += dura;
    onde = b;
  });
  if (!etapas.length) return [1120];
  return [total, (k) => {
    const e = etapas.filter((x) => k * total >= x.ini).pop();
    return (e.a + (e.b - e.a) * e.curva(limitar((k * total - e.ini) / e.dura)) - de) / (ate - de);
  }];
}

/* desce até a vitrine já filtrada; as peças caem na mesa quando a página chega */
async function descer(id) {
  const grade = $('[data-grade]');
  aplicarFiltro(id, { quieto: true });
  grade.style.opacity = 0;
  const y = alturaVitrine();
  const chegou = await rolarAte(y, ...viagem(y));
  grade.style.opacity = '';
  $$('.peca', grade).forEach((el) => el.classList.add('is-nova'));
  if (chegou) $('[data-vitrine-titulo]').focus({ preventScroll: true });
  return chegou;
}

/* o nome da categoria sai da caçapa, enche a tela e pousa no título enquanto a câmera mergulha no pano */
export async function levarTitulo(id, de) {
  if (reduzir.matches) { descer(id); return; }
  aplicarFiltro(id, { quieto: true });
  const span = $('[data-vitrine-titulo] span');
  const r = span.getBoundingClientRect();
  const topo = r.top + scrollY - alturaVitrine(); // altura do título quando a página parar
  const voo = document.createElement('p');
  voo.className = 'voo cartaz';
  voo.setAttribute('aria-hidden', 'true');
  const copia = span.cloneNode(true);
  copia.style.fontSize = getComputedStyle(span).fontSize;
  voo.append(copia);
  Object.assign(voo.style, { left: `${r.left}px`, top: `${topo}px`, width: `${r.width}px` });
  document.body.append(voo);
  span.style.visibility = 'hidden';
  const [mx, my] = [r.left + r.width / 2, topo + r.height / 2];
  const meio = `translate(${innerWidth / 2 - mx}px, ${innerHeight * 0.52 - my}px)`;
  const anima = voo.animate([
    { transform: `translate(${de.x - mx}px, ${de.y - my}px) scale(.04) rotate(-9deg)`, opacity: 0, easing: 'cubic-bezier(.16,1,.3,1)' },
    { opacity: 1, offset: 0.05 },
    { transform: `${meio} scale(1) rotate(0deg)`, opacity: 1, offset: 0.3 },
    { transform: `${meio} scale(1) rotate(0deg)`, opacity: 1, offset: 0.4, easing: 'cubic-bezier(.65,0,.35,1)' },
    { transform: 'none', opacity: 1 },
  ], { duration: 1640, delay: 120, fill: 'both' });
  await new Promise((ok) => { setTimeout(ok, 620); });
  const chegou = await descer(id);
  if (chegou) await anima.finished.catch(() => {});
  else await voo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).finished.catch(() => {});
  span.style.visibility = '';
  voo.remove();
}

/* Bola branca: segue o mouse no pano livre; no toque, sai do dedo numa tacada. */
function bolaSolta() {
  const pano = $('#vitrine');
  const bola = $('[data-bola-solta]');
  aoTocar(pano, (e) => {
    if (calmo() || e.target.closest('a, button, input, select, label, .peca')) return;
    const r = pano.getBoundingClientRect();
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
    bola.getAnimations().forEach((a) => a.cancel());
    const rola = bola.animate([
      { transform: `translate(${x0 - 17}px, ${y0 - 17}px) rotate(0deg)` },
      { transform: `translate(${x0 + cx * dist - 17}px, ${y0 + cy * dist - 17}px) rotate(${(dist * 2.2 * Math.sign(cx || 1)).toFixed(0)}deg)` },
    ], { duration: 900 + dist * 1.5, easing: 'cubic-bezier(.12,.72,.3,1)', fill: 'forwards' });
    bola.animate([{ opacity: 0 }, { opacity: 1, offset: 0.04 }, { opacity: 1, offset: 0.78 }, { opacity: 0 }], { duration: 1900 + dist * 1.5 })
      .finished.then(() => rola.cancel(), () => {});
    faisca(e.clientX, e.clientY);
  });
  if (!matchMedia('(pointer: fine)').matches) return;
  let alvo = { x: 0, y: 0 };
  let pos = { x: 0, y: 0 };
  let ativa = false;
  let raf;
  const girar = () => {
    pos.x += (alvo.x - pos.x) * 0.14;
    pos.y += (alvo.y - pos.y) * 0.14;
    bola.style.transform = `translate(${pos.x - 17}px, ${pos.y - 17}px) rotate(${pos.x}deg)`;
    raf = ativa && Math.hypot(alvo.x - pos.x, alvo.y - pos.y) > 0.3 ? requestAnimationFrame(girar) : 0;
  };
  const parar = () => { ativa = false; cancelAnimationFrame(raf); raf = 0; pano.classList.remove('is-bola'); };
  pano.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || reduzir.matches) { if (ativa) parar(); return; }
    const r = pano.getBoundingClientRect();
    alvo = { x: e.clientX - r.left + 26, y: e.clientY - r.top + 26 };
    pano.classList.toggle('is-controle', !!e.target.closest('button, a, input, select, .peca'));
    if (!ativa) { bola.getAnimations().forEach((a) => a.cancel()); ativa = true; pos = { ...alvo }; pano.classList.add('is-bola'); }
    if (!raf) raf = requestAnimationFrame(girar);
  });
  pano.addEventListener('pointerleave', parar);
}

export function montarVitrine() {
  $('[data-filtros]').innerHTML = filtros.map((f) => `<button class="chip" type="button" data-filtro="${f.id}" aria-pressed="${f.id === 'todos'}">${bolinha(f.id)}${esc(f.nome)}</button>`).join('');
  $('[data-filtros]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filtro]');
    if (!b) return;
    aplicarFiltro(b.dataset.filtro);
    // filtros presos no alto: a lista nova começa do começo
    const y = alturaVitrine() + $('.vitrine__cab').offsetHeight;
    if (scrollY > y + 200) scrollTo({ top: y, behavior: reduzir.matches ? 'instant' : 'smooth' });
  });
  let t;
  $('[data-busca]').addEventListener('input', (e) => {
    clearTimeout(t);
    t = setTimeout(() => { estado.busca = e.target.value; estado.limite = POR_PAGINA; montarGrade(); }, 160);
  });
  $('[data-mais]').addEventListener('click', () => {
    const antes = estado.limite;
    estado.limite += POR_PAGINA;
    montarGrade(antes);
    $$('.peca__add')[antes]?.focus({ preventScroll: true });
  });
  /* links que filtram, em qualquer lugar da página. Dentro da cena 3D a descida é conduzida: a câmera passa pela mesa. */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-filtro-link]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (a.closest('.cena') && !document.documentElement.classList.contains('estatico')) { e.preventDefault(); descer(a.dataset.filtroLink); } else aplicarFiltro(a.dataset.filtroLink);
  });
  $('[data-grade]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    adicionar(produtos.find((x) => x.id === b.dataset.add), $('img', b.closest('.peca')));
    confirmar(b);
  });
  montarGrade(-1);
  const reajustar = () => { medidas.clear(); ajustarTitulo(); };
  document.fonts?.ready.then(reajustar);
  let espera;
  addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(ajustarTitulo, 160); });
  bolaSolta();
}
