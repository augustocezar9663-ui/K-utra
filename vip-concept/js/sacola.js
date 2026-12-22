/* Sacola: fica no aparelho do cliente e vira uma mensagem pronta no WhatsApp */
import { produtos } from './produtos.js';
import { $, $$, esc, real, img480, waLink, avisar, reduzir } from './util.js';

const CHAVE = 'vip-sacola';
let sacola = [];
try { sacola = JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { sacola = []; }
sacola = sacola.filter((i) => produtos.some((p) => p.id === i.id));
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(sacola)); } catch { /* modo privado */ } };
const produto = (i) => produtos.find((p) => p.id === i.id);

export function adicionar(p, origem) {
  const tam = p.tamanhos?.[0] || '';
  const ja = sacola.find((i) => i.id === p.id && i.tam === tam);
  if (ja) ja.qtd += 1; else sacola.push({ id: p.id, tam, qtd: 1 });
  salvar();
  voar(origem);
  mostrar();
  avisar(`${p.nome} foi para a sacola`);
}

/* a foto da peça voa até a sacola do topo */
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

function mostrar() {
  const total = sacola.reduce((s, i) => s + (produto(i).preco || 0) * i.qtd, 0);
  const qtd = sacola.reduce((s, i) => s + i.qtd, 0);
  $('[data-sacola-qtd]').textContent = qtd;
  $('[data-sacola-abrir]').setAttribute('aria-label', `Abrir sacola, ${qtd} ${qtd === 1 ? 'item' : 'itens'}`);
  $('[data-sacola-total]').textContent = real(total);
  $('[data-sacola-vazia]').hidden = sacola.length > 0;
  $('[data-sacola-pe]').hidden = sacola.length === 0;
  $('[data-sacola-itens]').innerHTML = sacola.map((i, n) => {
    const p = produto(i);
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
    const p = produto(i);
    return `• ${i.qtd}x ${p.nome} (tam. ${i.tam})${p.preco ? ` — ${real(p.preco * i.qtd)}` : ''}`;
  });
  $('[data-finalizar]').href = waLink(`Olá, VIP Concept! Quero fazer um pedido pelo site:\n\n${linhas.join('\n')}\n\nTotal: ${real(total)}\n\nPode confirmar se tem em estoque e como fica o envio?`);
}

export function montarSacola() {
  const painel = $('[data-sacola]');
  const veu = $('[data-veu]');
  const itens = $('[data-sacola-itens]');
  // o resto da página fica fora do alcance do teclado e do leitor de tela enquanto a sacola está aberta
  const resto = [$('.faixa'), $('.topo'), $('main'), $('.rodape'), $('.wa-flutuante'), $('.skip')];
  let voltar = null;
  let some;
  const abrir = () => {
    voltar = document.activeElement;
    avisar(''); // o aviso de "foi para a sacola" não disputa espaço com o botão de finalizar
    clearTimeout(some);
    painel.hidden = false;
    veu.hidden = false;
    resto.forEach((el) => { el.inert = true; });
    requestAnimationFrame(() => { painel.classList.add('is-aberta'); veu.classList.add('is-aberto'); });
    $('[data-sacola-fechar]', painel).focus({ preventScroll: true });
  };
  const fechar = () => {
    painel.classList.remove('is-aberta');
    veu.classList.remove('is-aberto');
    resto.forEach((el) => { el.inert = false; });
    some = setTimeout(() => { painel.hidden = true; veu.hidden = true; }, reduzir.matches ? 0 : 450);
    voltar?.focus?.({ preventScroll: true }); // a página fica exatamente onde estava
  };
  $('[data-sacola-abrir]').addEventListener('click', abrir);
  $$('[data-sacola-fechar]').forEach((b) => b.addEventListener('click', fechar));
  $('[data-ir-vitrine]').addEventListener('click', () => $('#vitrine').scrollIntoView());
  veu.addEventListener('click', fechar);
  // a roda do mouse sobre o véu ou sobre o painel parado não rola a página de trás
  [veu, painel].forEach((el) => el.addEventListener('wheel', (e) => {
    const lista = e.target.closest('[data-sacola-itens]');
    if (!lista || lista.scrollHeight <= lista.clientHeight) e.preventDefault();
  }, { passive: false }));
  painel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { fechar(); return; }
    if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(e.key) && !e.target.closest('select')) {
      e.preventDefault();
      itens.scrollBy({ top: { ArrowUp: -60, ArrowDown: 60, PageUp: -300, PageDown: 300, Home: -1e5, End: 1e5 }[e.key] });
      return;
    }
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
    const { menos, maisUm, tirar } = t.dataset;
    if (menos) sacola[menos].qtd = Math.max(1, sacola[menos].qtd - 1);
    else if (maisUm) sacola[maisUm].qtd += 1;
    else if (tirar) sacola.splice(Number(tirar), 1);
    else return;
    salvar();
    mostrar();
    // a lista foi refeita: o foco volta para o mesmo botão (ou o do item que ficou no lugar)
    const mesmo = menos ? `[data-menos="${menos}"]` : maisUm ? `[data-mais-um="${maisUm}"]` : `[data-tirar="${Math.min(tirar, sacola.length - 1)}"]`;
    (sacola.length ? $(mesmo, itens) : $('[data-ir-vitrine]'))?.focus();
  });
  painel.addEventListener('change', (e) => {
    const n = e.target.dataset.tam;
    if (n === undefined) return;
    sacola[n].tam = e.target.value;
    salvar();
    mostrar();
    $(`[data-tam="${n}"]`, itens)?.focus();
  });
  mostrar();
}
