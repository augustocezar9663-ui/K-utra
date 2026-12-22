/* O jogo: puxar a branca, mirar com ímã, tacar e abrir a categoria da bola que cair.
   Aqui ficam as regras e a mão do cliente (mouse, dedo, teclado); quem desenha é cena.js. */
import { categorias } from './produtos.js';
import { $, $$, limitar, calmo } from './util.js';
import { R, CACAPAS, arrumar, avancar, parada, tacar, simular, tacadas, mirar, trajeto, repor } from './mesa-fisica.js';

const HZ = 240; // passos da física por segundo: em passos inteiros, o que simular() prevê é o que acontece
const MORTA = 0.05; // puxada menor que isto cancela
const CURSO = 0.36; // puxada que dá força total, em medidas da mesa
const GIZ = [1, 0.955, 0.88];
const OURO = [1, 0.74, 0.3];
const vibrar = (ms) => { if (!calmo()) navigator.vibrate?.(ms); };

/* camera(): a câmera do quadro; pedir(): pede outro quadro; aoCair(i, cacapa): a bola i abre a categoria dela */
export function criarJogo({ palco, camera, pedir, aoCair }) {
  const el = $('[data-jogo]', palco);
  const branca = $('[data-branca]', el);
  const dica = $('[data-jogo-dica]', el);
  const arruma = $('[data-jogo-arrumar]', el);
  const nomes = $$('[data-bola]', el);
  let emPe = false;
  let bolas = arrumar(emPe);
  let ativo = false;
  let fase = 'livre'; // livre, mira, auto (o site joga pelo cliente), batida, rolando, abrindo
  let mira = null; // { ang, forca, alvo, cacapa, linha }
  let puxada = null;
  let jogou = false; // já tacou uma vez: a dica some
  let vez = 0; // relógio da fase
  const taco = { a: 0, recuo: 0, de: 0, o: [0, 0], d: [1, 0] };
  let previsto = null;
  let resto = 0;
  let tempo = 0;
  let caiu = 0;
  let demo = null;
  let proximaDemo = 1.1;
  let ponto = 0;

  const falar = (t) => { if (dica.textContent !== t) dica.textContent = t; };
  const convite = 'Puxe a bola branca para trás e solte';

  function marcar(i) {
    nomes.forEach((a) => a.classList.toggle('is-mira', Number(a.dataset.bola) === i));
  }

  function apontar(ang, forca) {
    const m = mirar(bolas, ang);
    if (mira && m.bola !== mira.alvo && m.bola > 0 && !demo) vibrar(6);
    if (!mira || m.bola !== mira.alvo) marcar(demo ? -1 : m.bola);
    mira = { ang: m.ang, forca, alvo: m.bola, cacapa: m.cacapa, linha: trajeto(bolas, m.ang) };
    pedir();
  }
  function largar() { // cancela a mira
    mira = null;
    puxada = null;
    if (fase === 'mira' || fase === 'auto') fase = 'livre';
    el.classList.remove('is-puxando');
    marcar(-1);
    pedir();
  }
  function semDemo() { if (demo) { demo = null; mira = null; } jogou = true; el.classList.remove('is-chamando'); }

  function atirar() {
    previsto = simular(bolas, mira.ang, mira.forca);
    fase = 'batida';
    vez = 0;
    taco.de = taco.recuo;
    arruma.hidden = true;
    el.classList.remove('is-puxando');
    pedir();
  }

  /* tacada reta que derruba a bola i, conferida pela física; null se não houver caminho */
  function melhor(i) {
    for (const t of tacadas(bolas).filter((x) => x.bola === i).sort((a, b) => a.corte - b.corte)) {
      for (const f of [0.45, 0.6, 0.3, 0.8, 0.15]) if (simular(bolas, t.ang, f)?.bola === i) return { ang: t.ang, forca: f };
    }
    return null;
  }

  /* tocar no nome: o site dá a tacada pelo cliente */
  function jogarEm(i) {
    if (fase !== 'livre' && fase !== 'mira') return;
    semDemo();
    largar();
    const t = melhor(i);
    if (!t) { fase = 'abrindo'; aoCair(i, -1); return; }
    apontar(t.ang, 0);
    mira.quer = t.forca;
    fase = 'auto';
    vez = 0;
  }

  function assentar() { // tudo parou
    const branca0 = bolas[0].estado !== 'mesa';
    if (branca0) repor(bolas);
    if (fase !== 'abrindo') {
      fase = 'livre';
      falar(branca0 ? 'A branca caiu. De novo.' : 'Quase. Vai de novo.');
      arruma.hidden = false;
    } else {
      // a página está descendo; se o cliente segurou a rolagem e ficou, o jogo continua
      setTimeout(() => { if (fase === 'abrindo') { fase = 'livre'; arruma.hidden = !ativo; } }, 2600);
    }
    mira = null;
    marcar(-1);
  }

  /* avança o jogo; devolve true enquanto houver o que mexer */
  function passo(dt) {
    let vivo = false;
    ponto += dt;
    if (demo && fase === 'livre') { // demonstração: o taco recua, mostra a linha e some
      demo.t += dt;
      const k = demo.t < 0.9 ? 1 - (1 - demo.t / 0.9) ** 3 : 1;
      if (mira) mira.forca = 0.75 * k;
      if (demo.t > 2.3) { demo = null; mira = null; proximaDemo = 4; }
      vivo = true;
    } else if (ativo && !jogou && !calmo()) {
      proximaDemo -= dt;
      vivo = true;
      if (proximaDemo <= 0) {
        const t = melhor(3) || melhor(1);
        if (t) { demo = { t: 0 }; mira = null; apontar(t.ang, 0); }
        proximaDemo = 5;
      }
    }
    if (fase === 'auto') {
      vez += dt;
      mira.forca = mira.quer * (1 - (1 - limitar(vez / 0.3)) ** 3);
      vivo = true;
      if (vez > 0.38) atirar();
    }
    const b = bolas[0];
    if (mira && fase !== 'rolando' && fase !== 'abrindo') {
      taco.d = [Math.cos(mira.ang), Math.sin(mira.ang)];
      taco.o = [b.u, b.v];
      if (fase !== 'batida') taco.recuo = 0.02 + mira.forca * 0.2;
    }
    const quer = mira && fase !== 'rolando' && fase !== 'abrindo' ? (demo ? 0.8 * (demo.t > 1.9 ? 0 : 1) : 1) : 0;
    if (Math.abs(quer - taco.a) > 0.004) { taco.a += (quer - taco.a) * Math.min(1, dt * (quer ? 14 : 7)); vivo = true; } else taco.a = quer;

    if (fase === 'batida') {
      vez += dt;
      const k = limitar(vez / 0.08);
      taco.recuo = taco.de * (1 - k * k);
      vivo = true;
      if (k === 1) {
        tacar(bolas, mira.ang, mira.forca);
        fase = 'rolando';
        resto = 0;
        tempo = 0;
        caiu = 0;
        vibrar(14);
      }
    } else if (!parada(bolas)) {
      vivo = true;
      // câmera lenta no fim do caminho: dá tempo de ver a bola cair
      const devagar = !calmo() && previsto && (caiu ? caiu < 0.22 : tempo > previsto.t - 0.16);
      resto += dt * (devagar ? 0.34 : 1);
      const n = Math.floor(resto * HZ + 1e-6);
      resto -= n / HZ;
      tempo += n / HZ;
      if (caiu) caiu += dt;
      for (const f of avancar(bolas, n / HZ)) {
        if (f.tipo !== 'caiu') continue;
        vibrar(f.bola ? 34 : 20);
        if (f.bola && !caiu) {
          caiu = 1e-4;
          fase = 'abrindo';
          falar(`${categorias[f.bola - 1].nome} na caçapa.`);
          aoCair(f.bola, f.cacapa);
        }
      }
      if (parada(bolas)) assentar();
    }
    return vivo;
  }

  /* o que cena.js precisa para desenhar taco, linha de giz e caçapa acesa */
  function desenho() {
    const a = taco.a;
    if (a < 0.01) return {};
    const [du, dv] = taco.d;
    const folga = R * 1.12 + taco.recuo;
    const tacada = { o: [taco.o[0] - du * folga, taco.o[1] - dv * folga], d: [du, dv], a };
    if (!mira || fase === 'rolando' || fase === 'abrindo') return { tacada };
    const { fim, bola, sai } = mira.linha;
    const [u, v] = [bolas[0].u, bolas[0].v];
    const giz = [
      { ab: [u + du * R * 1.4, v + dv * R * 1.4, fim[0] - du * R * 0.9, fim[1] - dv * R * 0.9], larg: 0.009, modo: [0, 0.009, calmo() ? 0 : -(ponto * 0.05) % 0.042], cor: [...GIZ, 0.95 * a] },
      { ab: [fim[0] - R, fim[1], fim[0] + R, fim[1]], larg: R, modo: [1, 0.055, 0], cor: [...GIZ, 0.95 * a] },
    ];
    if (bola > 0) {
      const b = bolas[bola];
      const c = mira.cacapa >= 0 ? CACAPAS[mira.cacapa] : [b.u + sai[0] * 0.24, b.v + sai[1] * 0.24];
      giz.push({ ab: [b.u + sai[0] * R, b.v + sai[1] * R, c[0], c[1]], larg: 0.02, modo: [2, 0, 0], cor: [...(mira.cacapa >= 0 ? OURO : GIZ), (mira.cacapa >= 0 ? 1 : 0.6) * a] });
    }
    return { tacada, giz, alvo: [mira.cacapa, a] };
  }

  /* nomes embaixo das bolas e a alça invisível em cima da branca */
  function nomear(cam) {
    nomes.forEach((a) => {
      const b = bolas[Number(a.dataset.bola)];
      a.classList.toggle('is-fora', b.estado !== 'mesa');
      const t = cam.tela(b.u, b.v, 0);
      a.style.transform = `translate(${t.x.toFixed(1)}px, ${(t.y + t.esc * R * 1.05).toFixed(1)}px) translate(-50%, ${emPe ? -14 : -10}px)`;
    });
    const t = cam.tela(bolas[0].u, bolas[0].v, R);
    branca.style.transform = `translate(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px)`;
  }

  /* ---------- mão do cliente ---------- */
  const noPano = (e) => { const r = palco.getBoundingClientRect(); return camera().pano(e.clientX - r.left, e.clientY - r.top, R); };
  function pegar(e) {
    if (!ativo || !e.isPrimary || (fase !== 'livre' && fase !== 'mira')) return;
    semDemo();
    largar();
    puxada = { id: e.pointerId, de: noPano(e) };
    fase = 'mira';
    branca.setPointerCapture(e.pointerId);
    el.classList.add('is-puxando');
    falar('');
  }
  branca.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') pegar(e); });
  // com o mouse a puxada pode começar em qualquer ponto livre da mesa
  palco.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('a, .btn')) pegar(e); });
  branca.addEventListener('pointermove', (e) => {
    if (!puxada || e.pointerId !== puxada.id) return;
    const p = noPano(e);
    const [du, dv] = [puxada.de[0] - p[0], puxada.de[1] - p[1]];
    const d = Math.hypot(du, dv);
    if (d < MORTA) { if (mira) { mira = null; marcar(-1); pedir(); } return; }
    apontar(Math.atan2(dv, du), limitar((d - MORTA) / CURSO));
  });
  branca.addEventListener('pointerup', (e) => {
    if (!puxada || e.pointerId !== puxada.id) return;
    puxada = null;
    if (mira) { atirar(); return; }
    largar();
    falar(convite);
  });
  branca.addEventListener('pointercancel', largar);

  /* teclado: setas escolhem a bola, Enter dá a tacada */
  branca.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mira) { largar(); falar(''); return; }
    const lado = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!lado || !ativo || (fase !== 'livre' && fase !== 'mira')) return;
    e.preventDefault();
    semDemo();
    const da = mira?.alvo > 0 ? mira.alvo : lado > 0 ? 0 : 7;
    for (let k = 1; k <= 6; k++) {
      const i = ((da - 1 + lado * k) % 6 + 6) % 6 + 1;
      const t = melhor(i);
      if (!t) continue;
      fase = 'mira';
      apontar(t.ang, t.forca);
      falar(`${categorias[i - 1].nome}. Enter para jogar.`);
      return;
    }
  });
  branca.addEventListener('click', (e) => {
    if (e.detail !== 0 || !ativo) return; // mouse e dedo já jogaram ao soltar
    if (fase === 'mira' && mira) atirar(); else falar('Escolha a bola com as setas.');
  });
  branca.addEventListener('blur', () => { if (fase === 'mira' && !puxada) largar(); });
  nomes.forEach((a) => a.addEventListener('click', (e) => {
    if (!ativo || e.metaKey || e.ctrlKey || e.shiftKey) return; // sem jogo na tela, o link segue o caminho normal
    e.preventDefault();
    jogarEm(Number(a.dataset.bola));
  }));
  arruma.addEventListener('click', () => { arrumarTudo(); falar(''); branca.focus({ preventScroll: true }); });

  function arrumarTudo(pe = emPe) {
    emPe = pe;
    bolas = arrumar(emPe);
    fase = 'livre';
    mira = null;
    previsto = null;
    caiu = 0;
    arruma.hidden = true;
    marcar(-1);
    pedir();
  }

  return {
    passo,
    desenho,
    nomear,
    arrumar: arrumarTudo,
    get bolas() { return bolas; },
    soltar() { [branca, ...nomes].forEach((x) => { x.style.transform = ''; }); }, // no modo parado quem posiciona é o CSS
    get mexido() { return fase === 'livre' && bolas.some((b) => b.estado !== 'mesa'); },
    ativar(sim) {
      if (sim === ativo) return;
      ativo = sim;
      el.classList.toggle('is-ativo', sim);
      el.classList.toggle('is-chamando', sim && !jogou);
      if (sim) { proximaDemo = 0.9; if (!jogou) falar(convite); pedir(); } else if (fase === 'mira' || demo) { demo = null; largar(); }
    },
  };
}
