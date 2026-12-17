/* Raio dourado: as veias do mármore do logo riscam a página
   e abrem cada destaque do hero. */

const NS = 'http://www.w3.org/2000/svg';
const reduzir = matchMedia('(prefers-reduced-motion: reduce)');

// Caminho em zigue-zague por deslocamento de ponto médio.
function raio(x1, y1, x2, y2, desvio, nivel) {
  let pts = [[x1, y1], [x2, y2]];
  for (let n = 0; n < nivel; n++) {
    const novo = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      const len = Math.hypot(bx - ax, by - ay);
      const nx = -(by - ay) / len;
      const ny = (bx - ax) / len;
      const d = (Math.random() - 0.5) * desvio;
      novo.push([(ax + bx) / 2 + nx * d, (ay + by) / 2 + ny * d], [bx, by]);
    }
    pts = novo;
    desvio *= 0.55;
  }
  return pts;
}

const caminho = (pts) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

function gradiente(svg, id) {
  const defs = document.createElementNS(NS, 'defs');
  defs.innerHTML = `
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#e9bf5a"/><stop offset="1" stop-color="#8a6118"/>
    </linearGradient>`;
  svg.append(defs);
}

function traco(svg, d, largura, cor, opac) {
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', d);
  p.setAttribute('stroke', cor);
  p.setAttribute('stroke-width', largura);
  p.setAttribute('fill', 'none');
  p.setAttribute('stroke-linecap', 'round');
  p.setAttribute('stroke-linejoin', 'round');
  p.setAttribute('vector-effect', 'non-scaling-stroke');
  p.style.opacity = opac;
  svg.append(p);
  return p;
}

function desenhar(p, duracao, atraso = 0) {
  const len = p.getTotalLength();
  p.style.strokeDasharray = len;
  p.style.strokeDashoffset = len;
  const a = p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
    duration: duracao, delay: atraso, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards',
  });
  // traço pronto: fixa o estado final e solta a animação
  a.finished.then(() => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; a.cancel(); }, () => {});
  return a;
}

/* Mármore: veias finas e permanentes atrás do texto do hero. */
export function marmore(svg) {
  const w = 1000;
  const h = 700;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  gradiente(svg, 'g-veia');
  const veias = [];
  for (let i = 0; i < 5; i++) {
    const y1 = Math.random() * h;
    const pts = raio(-20, y1, w + 20, y1 + (Math.random() - 0.5) * 500, 160, 7);
    veias.push(traco(svg, caminho(pts), i === 0 ? 1.6 : 0.8, 'url(#g-veia)', i === 0 ? 0.55 : 0.28));
    // galhos
    const base = pts[Math.floor(pts.length * (0.3 + Math.random() * 0.4))];
    const g = raio(base[0], base[1], base[0] + 120 + Math.random() * 200, base[1] + (Math.random() - 0.5) * 260, 70, 5);
    veias.push(traco(svg, caminho(g), 0.6, 'url(#g-veia)', 0.22));
  }
  if (!reduzir.matches) veias.forEach((v, i) => desenhar(v, 1600, 200 + i * 90));
}

/* Golpe: um raio cai sobre a foto e abre a próxima imagem. */
let golpes = 0;
export function golpe(svg, alvo) {
  const id = ++golpes;
  const r = alvo.getBoundingClientRect();
  const w = Math.max(r.width, 1);
  const h = Math.max(r.height, 1);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.replaceChildren();
  gradiente(svg, 'g-raio');
  const x0 = w * (0.25 + Math.random() * 0.5);
  const pts = raio(x0, -10, w * (0.2 + Math.random() * 0.6), h + 10, w * 0.45, 7);
  const d = caminho(pts);
  const halo = traco(svg, d, 9, '#f6dc8a', 0.18);
  const nucleo = traco(svg, d, 2.4, 'url(#g-raio)', 1);
  const galhos = [];
  for (let i = 0; i < 3; i++) {
    const b = pts[Math.floor(pts.length * (0.2 + i * 0.25))];
    const g = raio(b[0], b[1], b[0] + (Math.random() - 0.5) * w * 0.7, b[1] + h * 0.25, 60, 5);
    galhos.push(traco(svg, caminho(g), 1.2, 'url(#g-raio)', 0.8));
  }
  const tempo = 420;
  [halo, nucleo].forEach((p) => desenhar(p, tempo));
  galhos.forEach((g, i) => desenhar(g, tempo * 0.8, 120 + i * 60));
  const some = svg.animate([{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], {
    duration: 1100, easing: 'ease-out', fill: 'forwards',
  });
  // o raio apagou: limpa o desenho (se outro golpe não começou) e solta a animação
  some.finished.then(() => { if (id === golpes) svg.replaceChildren(); some.cancel(); }, () => {});
  return { tempo, some };
}

export { reduzir };
