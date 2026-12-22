/* A Mesa: a rolagem move uma câmera só, e parede, letras, cliente, bolas e nomes obedecem a ela.
   Fases (0 a 1): descanso; a câmera sobe e o triângulo se abre; jogo; mergulho no pano, que vira a vitrine. */
import { categorias } from './produtos.js';
import { $, limitar, reduzir, calmo } from './util.js';
import { golpe } from './raio.js';
import { faisca } from './botoes.js';
import { R, CACAPAS, quebra } from './mesa-fisica.js';
import { criarMesa, camera, enquadrar, CANTOS } from './mesa-gl.js';
import { MU, MV, FORA } from './mesa-malha.js';
import { criarAbertura } from './abertura.js';
import { criarJogo } from './jogo.js';
import { levarTitulo } from './vitrine.js';

const G = Math.PI / 180;
const trecho = (p, a, b) => limitar((p - a) / (b - a));
const macio = (t) => t * t * (3 - 2 * t);
const entre = (a, b, t) => a + (b - a) * t;
const entrePoses = (a, b, t) => ({
  az: entre(a.az, b.az, t), el: entre(a.el, b.el, t), fov: entre(a.fov, b.fov, t), sx: entre(a.sx, b.sx, t), sy: entre(a.sy, b.sy, t),
  dist: a.dist * (b.dist / a.dist) ** t, // aproxima em proporção: o zoom não acelera no fim
  alvo: a.alvo.map((v, i) => entre(v, b.alvo[i], t)),
});
/* a luminária falha duas vezes antes de firmar: [ms, luz] */
const PISCA = [[0, 0], [50, 0.7], [110, 0.05], [230, 0.05], [270, 0.9], [330, 0.2], [400, 0.25], [450, 1.1], [760, 1]];

export function montarCena() {
  const raiz = document.documentElement;
  const secao = $('[data-cena]');
  const palco = $('[data-palco]');
  const canvas = $('[data-gl]');
  const svg = $('[data-raio]');
  const parede = [$('.cena__parede'), $('.cena__luz')];
  const textos = [$('.cena__sombra'), $('[data-resto]'), $('[data-hero-sub]'), $('.abertura__acoes'), $('[data-hero-trocas]')];
  const painel = $('[data-jogo]');
  const baixa = matchMedia('(max-height: 479px)');
  const deitado = matchMedia('(min-aspect-ratio: 1/1)');
  const abertura = criarAbertura(palco);
  const { gente, palavra } = abertura;

  let mesa = null;
  let falhou = false;
  let naTela = true;
  let larg = 1;
  let alt = 1;
  let topo = 0;
  let curso = 1;
  let poses = null;
  let ancoras = null;
  let cam = null;
  let p = 0; // onde a câmera está
  let alvo = 0; // onde a rolagem está
  let raf = 0;
  let antes = 0;
  let nitidez = 1;
  let lentos = 0;
  let pisca = null; // relógio da luminária na entrada
  let clarao = 0; // o raio acende a mesa por um instante
  const olhar = { x: 0, y: 0, ax: 0, ay: 0 };

  const parado = () => raiz.classList.contains('estatico');
  const jogo = criarJogo({ palco, camera: () => cam, pedir, aoCair });

  function pedir() { if (!raf && mesa && naTela && !parado()) raf = requestAnimationFrame(quadro); }
  const lerRolagem = () => { alvo = limitar((scrollY - topo) / curso); };

  /* tudo que depende do tamanho da tela: três poses da câmera e onde letras e cliente se prendem no espaço */
  function medir() {
    if (parado()) return;
    larg = palco.clientWidth;
    alt = palco.clientHeight;
    const topoH = parseFloat(getComputedStyle(palco).top) || 0;
    topo = secao.getBoundingClientRect().top + scrollY - topoH;
    curso = Math.max(1, secao.offsetHeight - alt);
    const emPe = !deitado.matches;
    const trilho = gente.clientHeight;
    const az = emPe ? 0 : 90 * G;
    const no = (x, y, z) => (emPe ? [y, -x, z] : [x, y, z]); // x para o lado, y para o fundo
    const fundo = emPe ? MU : MV;
    const folga = parseFloat(getComputedStyle($('.jogo__pe', palco)).bottom) || 0;
    const cab = $('.jogo__cab', palco);
    poses = [
      enquadrar({ az, el: 20 * G, dist: 2.4, alvo: [0, 0, 0], fov: 30 * G }, [no(0, fundo + FORA, 0.09), no(0, -fundo - FORA * 0.9, 0.09)],
        { x0: 0, x1: larg, y0: trilho, y1: trilho + (alt - trilho) * (emPe ? 1.12 : 1.28) }, larg, alt, 'altura'),
      enquadrar({ az, el: (emPe ? 57 : 60) * G, dist: 3, alvo: [0, 0, 0], fov: 30 * G }, CANTOS,
        { x0: larg * 0.015, x1: larg * 0.985, y0: cab.offsetTop + cab.offsetHeight + 14, y1: alt - folga - (emPe ? 50 : 60) }, larg, alt),
      { az, el: 87 * G, dist: 0.3, alvo: [0.28, 0, 0], fov: 30 * G, sx: 0, sy: 0 },
    ];
    cam = camera(poses[0], larg, alt);
    // letras na parede do fundo, cliente encostado na mesa: na câmera de descanso nada sai do lugar do CSS
    const prender = (el, y) => {
      const c = cam.tela(...no(0, y, 0.09));
      return { el, y, z: 0.09, x0: c.x, y0: c.y, esc: c.esc, ox: c.x - el.offsetLeft, oy: c.y - el.offsetTop };
    };
    ancoras = [prender(gente, fundo + FORA + 0.1), prender(palavra, fundo + FORA + 0.75)];
    ancoras.forEach((a) => { a.el.style.transformOrigin = `${a.ox.toFixed(1)}px ${a.oy.toFixed(1)}px`; a.no = no; });
    if (jogo.emPe !== emPe) { jogo.emPe = emPe; jogo.arrumar(emPe); }
    lerRolagem();
    p = alvo;
  }

  const luz = () => {
    let l = 1 + clarao * 0.7;
    if (pisca !== null) {
      const i = PISCA.findIndex(([t]) => t > pisca);
      if (i < 0) pisca = null;
      else { const [[t0, a], [t1, b]] = [PISCA[Math.max(0, i - 1)], PISCA[i]]; l *= entre(a, b, trecho(pisca, t0, t1)); }
    }
    return l;
  };

  /* bolas na mesa: do triângulo para o jogo conforme a rolagem; a branca bate no triângulo e volta ao lugar */
  function bolasAgora() {
    const t = trecho(p, 0.13, 0.47);
    return jogo.bolas.map((b, i) => {
      if (b.estado === 'fora') return { r: 0, x: 0, y: 0, z: 0, giro: b.giro };
      if (b.estado === 'caindo') {
        const [cu, cv] = CACAPAS[b.cacapa];
        const k = Math.min(1, b.t / 0.16);
        return { x: entre(b.de[0], cu, k), y: entre(b.de[1], cv, k), z: R - 2.6 * b.t * b.t, r: R, giro: b.giro, caindo: true, cacapa: b.cacapa };
      }
      let q = b;
      if (t < 1) {
        if (i) q = quebra(b, 1 - (1 - trecho(t, 0.2, 1)) ** 2.4);
        else if (t < 0.2) q = quebra({ ...b, u: b.bate[0], v: b.bate[1] }, (t / 0.2) ** 1.4);
        else q = quebra({ ...b, tri: b.bate }, 1 - (1 - trecho(t, 0.2, 1)) ** 2);
      }
      return { x: q.u, y: q.v, z: R, r: R, giro: q.giro };
    });
  }

  function pintar(inteiro) {
    const sobe = macio(trecho(p, 0.1, 0.5));
    const cai = trecho(p, 0.84, 0.975) ** 1.7;
    const pose = cai > 0 ? entrePoses(poses[1], poses[2], cai) : entrePoses(poses[0], poses[1], sobe);
    pose.az -= olhar.x * 2.2 * G * (1 - sobe);
    pose.el += olhar.y * 1.1 * G * (1 - sobe);
    cam = camera(pose, larg, alt);
    const l = luz();

    const dpr = Math.min(devicePixelRatio || 1, deitado.matches ? 1.75 : 2) * (inteiro ? 1 : nitidez);
    const [w, h] = [Math.round(larg * dpr), Math.round(alt * dpr)];
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const pano = trecho(cai, 0.72, 0.98); // o fim do mergulho é a cor chapada da vitrine
    mesa.desenhar({ cam, bolas: bolasAgora(), luz: l, merg: pano, linhas: sobe, ...jogo.desenho() });
    palco.classList.toggle('is-pano', pano > 0); // sem placa de vídeo, o navegador corta o canvas que sai pelo alto: atrás dele também há pano

    // cliente e letras: placas em pé no fundo da mesa, vistas pela mesma câmera
    const encurta = Math.cos(pose.el) / Math.cos(poses[0].el);
    ancoras.forEach((a, i) => {
      const t = cam.tela(...a.no(0, a.y, a.z));
      const e = t.esc / a.esc;
      a.el.style.transform = `translate(${(t.x - a.x0).toFixed(2)}px, ${(t.y - a.y0).toFixed(2)}px) scale(${e.toFixed(4)}, ${(e * encurta).toFixed(4)})`;
      a.el.style.opacity = (1 - trecho(p, i ? 0.22 : 0.26, i ? 0.35 : 0.4)).toFixed(3);
    });
    const fundoY = cam.tela(...ancoras[1].no(0, ancoras[1].y, 0)).y - ancoras[1].y0;
    parede.forEach((el) => { el.style.transform = `translateY(${Math.min(0, fundoY).toFixed(1)}px)`; el.style.opacity = (limitar(l) * (1 - trecho(p, 0.28, 0.44))).toFixed(3); });

    const some = 1 - trecho(p, 0.02, 0.12);
    textos.forEach((el, i) => {
      el.style.opacity = some.toFixed(3);
      if (i) el.style.transform = some < 1 ? `translateY(${((some - 1) * 26).toFixed(1)}px)` : '';
      el.style.visibility = some > 0 || el.contains(document.activeElement) ? '' : 'hidden';
    });
    const joga = trecho(p, 0.4, 0.5) * (1 - trecho(p, 0.84, 0.88));
    painel.style.opacity = joga.toFixed(3);
    if (joga > 0) jogo.nomear(cam);
    jogo.ativar(joga > 0.6);
    abertura.descansar(p < 0.05);
    if (jogo.mexido && (p <= 0.05 || p >= 0.98)) jogo.arrumar(); // longe da vista, a mesa se arruma sozinha
  }

  function quadro(agora) {
    raf = 0;
    const dt = Math.min(0.05, (agora - antes) / 1000 || 0.016);
    const seguido = agora - antes < 120; // quadro em sequência: serve para medir a velocidade do aparelho
    antes = agora;
    const d = alvo - p;
    const pressa = 12 + 30 * trecho(alvo, 0.8, 0.95); // no mergulho a câmera anda junto com a rolagem: o pano não pode chegar atrasado na vitrine
    p = Math.abs(d) < 0.0004 ? alvo : p + d * (1 - Math.exp(-dt * pressa));
    const dx = olhar.x - olhar.ax;
    olhar.x += (olhar.ax - olhar.x) * Math.min(1, dt * 4);
    olhar.y += (olhar.ay - olhar.y) * Math.min(1, dt * 4);
    if (pisca !== null) pisca += dt * 1000;
    clarao = Math.max(0, clarao - dt * 2.4);
    const vivo = jogo.passo(dt) || p !== alvo || pisca !== null || clarao > 0 || Math.abs(dx) > 0.002;
    // aparelho lento: menos pixels enquanto há movimento; parada, a imagem volta inteira
    if (seguido && vivo && nitidez > 0.55) { lentos = dt > 0.024 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 12) { nitidez -= 0.15; lentos = 0; } }
    pintar(!vivo);
    if (vivo) pedir();
  }

  /* a bola i caiu: raio na caçapa, o nome sai dela e a página desce até a vitrine já filtrada */
  function aoCair(i, c) {
    const b = jogo.bolas[i];
    const t = c >= 0 ? cam.tela(CACAPAS[c][0], CACAPAS[c][1], 0.05) : cam.tela(b.u, b.v, R);
    const q = palco.getBoundingClientRect();
    if (!calmo()) {
      const { tempo } = golpe(svg, palco, [t.x + (Math.random() - 0.5) * larg * 0.3, -12], [t.x, t.y], { curto: true });
      setTimeout(() => { clarao = 1; faisca(q.left + t.x, q.top + t.y); pedir(); }, tempo * 0.8);
    }
    levarTitulo(categorias[i - 1].id, { x: q.left + t.x, y: q.top + t.y });
  }

  /* quem navega por teclado passa pelos links do palco: a página vai até a fase em que eles aparecem */
  palco.addEventListener('focusin', (e) => {
    if (parado()) return;
    const noJogo = !!e.target.closest('.jogo');
    if (noJogo && (alvo < 0.5 || alvo > 0.84)) scrollTo({ top: topo + curso * 0.64, behavior: 'instant' });
    else if (!noJogo && alvo > 0.02) scrollTo({ top: 0, behavior: 'instant' });
  });
  palco.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || calmo() || p > 0.3) return;
    olhar.ax = (e.clientX / innerWidth) * 2 - 1;
    olhar.ay = (e.clientY / innerHeight) * 2 - 1;
    pedir();
  }, { passive: true });
  palco.addEventListener('pointerleave', () => { olhar.ax = 0; olhar.ay = 0; pedir(); });
  addEventListener('scroll', () => { lerRolagem(); pedir(); }, { passive: true });
  new IntersectionObserver(([e]) => { naTela = e.isIntersecting; if (naTela) { antes = 0; pedir(); } else if (jogo.mexido) jogo.arrumar(); }).observe(secao);

  let espera;
  addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(modo, 120); });
  [reduzir, baixa].forEach((m) => m.addEventListener('change', modo));

  /* escolhe entre a cena 3D e o modo parado; vale também se a preferência mudar com a página aberta */
  function modo() {
    const quer3D = !falhou && !!window.WebGL2RenderingContext && !reduzir.matches && !baixa.matches;
    raiz.classList.toggle('estatico', !quer3D);
    if (!quer3D) {
      [gente, palavra, ...parede, ...textos, painel].forEach((el) => { el.style.transform = ''; el.style.opacity = ''; el.style.visibility = ''; });
      palco.classList.remove('is-pano');
      jogo.soltar();
      return Promise.resolve();
    }
    if (!mesa) return ligar();
    medir();
    pedir();
    return Promise.resolve();
  }
  async function ligar() {
    mesa = criarMesa(canvas);
    try {
      if (!mesa) throw new Error('sem WebGL 2');
      await mesa.pronta;
    } catch {
      mesa = null;
      falhou = true;
      return modo();
    }
    raiz.classList.add('tem-mesa');
    medir();
    pintar(true);
    pedir();
    return undefined;
  }
  // o navegador tomou a placa de vídeo de volta (troca de aba no celular): monta tudo de novo quando devolver.
  // Se não devolver em 3 s com a página à vista, fica a mesa em imagem
  let perda;
  function desistir() {
    if (mesa) return;
    if (document.hidden) { perda = setTimeout(desistir, 3000); return; }
    falhou = true;
    modo();
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    raf = 0;
    mesa = null;
    clearTimeout(perda);
    perda = setTimeout(desistir, 3000);
  });
  canvas.addEventListener('webglcontextrestored', () => { clearTimeout(perda); if (!falhou) modo(); });

  abertura.aoImpacto((ms) => setTimeout(() => { clarao = 1; pedir(); }, ms));
  const pronta = modo();
  document.fonts?.load('800 88px Archivo', '0123456789').then(() => { mesa?.enviarNumeros(); pedir(); });
  document.fonts?.ready.then(() => { if (mesa) { medir(); pedir(); } });
  abertura.entrada(pronta, () => { pisca = 0; pedir(); });
}
