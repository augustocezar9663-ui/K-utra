/* Raio dourado: a veia do mármore do logo. Abre os destaques, acerta a caçapa e responde ao toque. */

const NS = 'http://www.w3.org/2000/svg';

// Caminho em zigue-zague por deslocamento de ponto médio.
function raio(x1, y1, x2, y2, desvio, nivel) {
  let pts = [[x1, y1], [x2, y2]];
  for (let n = 0; n < nivel; n++) {
    const novo = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      const len = Math.hypot(bx - ax, by - ay) || 1;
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

/* Golpe: um raio cai de `de` até `ate` (px dentro de `alvo`). `curto` é o raio do toque e da caçapa:
   mais rápido e com menos galhos. Devolve o caminho para a fenda abrir por ele. */
let golpes = 0;
export function golpe(svg, alvo, de, ate, { curto = false } = {}) {
  const id = ++golpes;
  const w = Math.max(alvo.clientWidth, 1);
  const h = Math.max(alvo.clientHeight, 1);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.replaceChildren();
  gradiente(svg, 'g-raio');
  const queda = Math.hypot(ate[0] - de[0], ate[1] - de[1]);
  const pts = raio(de[0], de[1], ate[0], ate[1], queda * (curto ? 0.34 : 0.42), curto ? 6 : 7);
  const d = caminho(pts);
  const halo = traco(svg, d, 11, '#f6dc8a', 0.2);
  const nucleo = traco(svg, d, 2.8, 'url(#g-raio)', 1);
  const galhos = [];
  for (let i = 0; i < (curto ? 2 : 4); i++) {
    const b = pts[Math.floor(pts.length * (0.18 + i * 0.2))];
    const g = raio(b[0], b[1], b[0] + (Math.random() - 0.5) * queda * (curto ? 0.5 : 0.95), b[1] + queda * (curto ? 0.16 : 0.32), queda * 0.14, 5);
    galhos.push(traco(svg, caminho(g), 1.3, 'url(#g-raio)', 0.8));
  }
  const tempo = curto ? 240 : 380;
  [halo, nucleo].forEach((p) => desenhar(p, tempo));
  galhos.forEach((g, i) => desenhar(g, tempo * 0.8, 110 + i * 55));
  const some = svg.animate([{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], {
    duration: curto ? 760 : 1050, easing: 'ease-out', fill: 'forwards',
  });
  // o raio apagou: limpa o desenho (se outro golpe não começou) e solta a animação
  some.finished.then(() => { if (id === golpes) svg.replaceChildren(); some.cancel(); }, () => {});
  return { tempo, pts, w, h };
}

/* Fenda: a imagem se abre por uma rachadura no formato do raio. As duas bordas douradas são o próprio raio,
   cada uma indo para um lado no ritmo do recorte. `canto` é onde a imagem está dentro do palco do raio. */
export function fenda(svg, img, pts, w, { duracao = 950, atraso = 0, canto = [0, 0], borda = true } = {}) {
  const passo = Math.max(1, Math.floor(pts.length / 32)); // recorte leve; o traço do raio cobre a diferença
  const p = pts.filter((_, i) => i % passo === 0 || i === pts.length - 1);
  p.push([p[p.length - 1][0], p[p.length - 1][1] + 2000]); // o pé da pessoa passa do fim do raio
  const px = (v) => `${v.toFixed(1)}px`;
  const poli = (s) => `polygon(${[
    ...p.map(([x, y]) => `${px(x - s - canto[0])} ${px(y - canto[1])}`),
    ...p.slice().reverse().map(([x, y]) => `${px(x + s - canto[0])} ${px(y - canto[1])}`),
  ].join(',')})`;
  const easing = 'cubic-bezier(.16,1,.3,1)';
  const abre = img.animate([{ clipPath: poli(0) }, { clipPath: poli(w) }], { duration: duracao, delay: atraso, easing, fill: 'backwards' });
  if (borda) {
    const d = caminho(p.slice(0, -1));
    [-1, 1].forEach((lado) => {
      traco(svg, d, 2.2, 'url(#g-raio)', 1).animate([
        { transform: 'translateX(0)', opacity: 0 },
        { opacity: 1, offset: 0.04 },
        { opacity: 1, offset: 0.2 },
        { transform: `translateX(${lado * w}px)`, opacity: 0, offset: 0.6 },
        { transform: `translateX(${lado * w}px)`, opacity: 0 },
      ], { duration: duracao, delay: atraso, easing, fill: 'both' });
    });
  }
  return abre;
}
