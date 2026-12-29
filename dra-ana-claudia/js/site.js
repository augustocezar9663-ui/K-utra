/* Dra. Ana Claudia. Sem JavaScript a pagina continua completa; aqui ficam o rosto gravado, o envio e a barra do celular. */
(() => {
  'use strict';
  const doc = document;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');

  /* Pedido: vira um link igual aos outros da pagina, com a mensagem ja escrita */
  const pedido = doc.querySelector('.pedido');
  pedido.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const link = doc.createElement('a');
    link.href = pedido.action + '?text=' + encodeURIComponent(pedido.elements.text.value);
    link.target = '_blank';
    link.rel = 'noopener';
    link.click();
  });

  /* Menu do celular */
  const menu = doc.querySelector('.menu');
  const fechaMenu = () => { menu.open = false; };
  menu.addEventListener('click', (ev) => { if (ev.target.closest('a')) fechaMenu(); });
  doc.addEventListener('click', (ev) => { if (!menu.contains(ev.target)) fechaMenu(); });
  doc.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && menu.open) { fechaMenu(); menu.querySelector('summary').focus(); }
  });

  /* Barra fixa: aparece quando nenhum outro botao de agendar esta na tela */
  const barra = doc.querySelector('.barra');
  if ('IntersectionObserver' in window) {
    const visiveis = new Set();
    barra.classList.add('fora');
    barra.hidden = false;
    const olho = new IntersectionObserver((itens) => {
      itens.forEach((i) => visiveis[i.isIntersecting ? 'add' : 'delete'](i.target));
      barra.classList.toggle('fora', visiveis.size > 0);
    }, { rootMargin: '-56px 0px' }); // so sai quando o outro botao aparece inteiro
    [pedido.querySelector('.botao'), doc.querySelector('.faixa-acoes'), doc.querySelector('.rodape')].forEach((el) => olho.observe(el));
  }

  /* Rosto gravado
     Cada estado (quatro areas acesas e a linha fina da entrada) e desenhado uma vez, numa tela propria.
     A animacao so funde essas telas, por isso corre leve ate em celular simples. */
  const caixa = doc.querySelector('.rosto');
  const tela = caixa.querySelector('canvas');
  if (!window.ROSTO) { // o desenho nao carregou: fica a gravura parada, a mesma de quem esta sem JavaScript
    tela.outerHTML = caixa.querySelector('noscript').textContent;
    doc.querySelector('.cabeca p').hidden = true;
    return;
  }
  const ctx = tela.getContext('2d');
  const blocos = [...doc.querySelectorAll('.trat')];
  const notas = [...doc.querySelectorAll('[data-nota]')];
  const largo = matchMedia('(min-width: 73.75em)');
  const medio = matchMedia('(min-width: 62em)');
  const cores = getComputedStyle(doc.documentElement);
  const MARROM = cores.getPropertyValue('--gravura').trim();
  const AZUL = cores.getPropertyValue('--azul').trim();
  const PASSO = 10; // x, y, normal x, normal y, largura, peso das quatro areas, largura acesa
  const FINA = 4;  // estado da entrada: so a linha, sem gravura

  const abre = (texto) => {
    const bruto = atob(texto);
    const v = new DataView(new ArrayBuffer(bruto.length));
    for (let i = 0; i < bruto.length; i++) v.setUint8(i, bruto.charCodeAt(i));
    const linhas = [];
    for (let p = 0; p < bruto.length;) {
      const n = v.getUint16(p, true);
      let x = v.getUint16(p + 2, true);
      let y = v.getUint16(p + 4, true);
      const d = new Float32Array(n * PASSO);
      p += 6;
      for (let i = 0; i < n; i++, p += 6) {
        const k = i * PASSO;
        const a = v.getUint8(p + 4);
        const b = v.getUint8(p + 5);
        x += v.getInt8(p);
        y += v.getInt8(p + 1);
        d[k] = x / 10;
        d[k + 1] = y / 10;
        d[k + 4] = v.getUint8(p + 2) / 40;
        d[k + 5] = (a >> 4) / 15;
        d[k + 6] = (a & 15) / 15;
        d[k + 7] = (b >> 4) / 15;
        d[k + 8] = (b & 15) / 15;
        d[k + 9] = v.getUint8(p + 3) / 40;
      }
      for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - 1) * PASSO;
        const b = Math.min(n - 1, i + 1) * PASSO;
        const dx = d[b] - d[a];
        const dy = d[b + 1] - d[a + 1];
        const m = Math.hypot(dx, dy) || 1;
        d[i * PASSO + 2] = -dy / m;
        d[i * PASSO + 3] = dx / m;
      }
      linhas.push(d);
    }
    return linhas;
  };

  let linhas = null;             // abertas so quando o rosto chega perto da tela
  let estados = [];
  let vista = null;              // enquadramento e escala
  const mistura = [1, 0, 0, 0];  // quanto de cada area aparece; o que falta para 1 e linha fina
  let ativo = 0;                 // area do texto que esta passando
  let mostrada = 0;              // area acesa agora, que muda tambem com o mouse no rosto
  let entrada = calmo.matches ? 2 : 0; // 0 nao visto, 1 surgindo so em linha, 2 gravado
  let ritmo = 170;               // tempo da fusao, em ms
  let quadro = 0;
  let antes = 0;

  const fita = (c, d, de, ate, larg) => {
    for (let i = de; i <= ate; i++) {
      const k = i * PASSO;
      const w = larg[i] / 2;
      c[i === de ? 'moveTo' : 'lineTo'](d[k] + d[k + 2] * w, d[k + 1] + d[k + 3] * w);
    }
    for (let i = ate; i >= de; i--) {
      const k = i * PASSO;
      const w = larg[i] / 2;
      c.lineTo(d[k] - d[k + 2] * w, d[k + 1] - d[k + 3] * w);
    }
    c.closePath();
  };

  const grava = (estado) => {
    linhas = linhas || abre(window.ROSTO);
    const folha = doc.createElement('canvas');
    folha.width = tela.width;
    folha.height = tela.height;
    const c = folha.getContext('2d');
    const base = new Path2D();
    const cor = new Path2D();
    linhas.forEach((d) => {
      const n = d.length / PASSO;
      const wb = new Float32Array(n);
      const wa = new Float32Array(n);
      let de = -1;
      for (let i = 0; i < n; i++) {
        const k = i * PASSO;
        const r = estado === FINA ? 0 : d[k + 5 + estado];
        wb[i] = d[k + 4] * (estado === FINA ? .22 : 1) * (1 - .94 * r);
        wa[i] = d[k + 9] * r;
      }
      fita(base, d, 0, n - 1, wb);
      for (let i = 0; i <= n; i++) {
        const tem = i < n && wa[i] > .05;
        if (tem && de < 0) de = Math.max(0, i - 1);
        if (!tem && de >= 0) { if (i - de > 1) fita(cor, d, de, Math.min(i, n - 1), wa); de = -1; }
      }
    });
    c.setTransform(vista.e, 0, 0, vista.e, vista.x, vista.y);
    c.fillStyle = MARROM;
    c.fill(base);
    c.fillStyle = AZUL;
    c.fill(cor);
    /* o pescoco some no papel */
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'destination-in';
    const some = c.createLinearGradient(0, folha.height * .84, 0, folha.height);
    some.addColorStop(0, '#000');
    some.addColorStop(1, 'transparent');
    c.fillStyle = some;
    c.fillRect(0, 0, folha.width, folha.height);
    return folha;
  };
  const pega = (k) => (estados[k] = estados[k] || grava(k));

  const funde = () => {
    if (!vista) return;
    let resto = 1;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, tela.width, tela.height);
    ctx.globalCompositeOperation = 'lighter';
    const poe = (k, quanto) => {
      if (quanto < .003) return;
      ctx.globalAlpha = Math.min(1, quanto);
      ctx.drawImage(pega(k), 0, 0);
    };
    mistura.forEach((m, k) => { resto -= m; poe(k, m); });
    poe(FINA, resto);
  };

  const anda = (agora) => {
    const f = 1 - Math.exp(-Math.min(50, agora - antes) / ritmo);
    let mexe = false;
    antes = agora;
    for (let k = 0; k < 4; k++) {
      const alvo = k === mostrada ? 1 : 0;
      const falta = alvo - mistura[k];
      if (Math.abs(falta) > .004) { mistura[k] += falta * f; mexe = true; } else mistura[k] = alvo;
    }
    funde();
    quadro = mexe ? requestAnimationFrame(anda) : 0;
    if (!mexe) ritmo = 170;
  };
  const acorda = () => {
    if (!vista || entrada === 1) return;
    if (calmo.matches) {
      mistura.forEach((_, k) => { mistura[k] = k === mostrada ? 1 : 0; });
      funde();
    } else if (!quadro) {
      antes = performance.now();
      quadro = requestAnimationFrame(anda);
    }
  };
  const mostra = (k) => {
    if (k === mostrada) return;
    mostrada = k;
    notas.forEach((g, i) => g.classList.toggle('ativo', i === k));
    acorda();
  };

  /* Deixa os outros estados prontos nas folgas do navegador, um por vez */
  const folga = window.requestIdleCallback || ((f) => setTimeout(f, 80));
  const adianta = () => folga(() => {
    const falta = [mostrada, 0, 1, 2, 3].find((k) => !estados[k]);
    if (falta === undefined) return;
    pega(falta);
    adianta();
  });

  const ajusta = () => {
    const c = tela.getBoundingClientRect();
    if (!c.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const [x, y, w, h] = largo.matches ? [60, 20, 1000, 1040] : [70, 30, 720, 960];
    tela.width = Math.round(c.width * dpr);
    tela.height = Math.round(c.height * dpr);
    const e = Math.min(tela.width / w, tela.height / h);
    vista = { e, x: (tela.width - w * e) / 2 - x * e, y: (tela.height - h * e) / 2 - y * e, dpr };
    estados = [];
    funde();
    acorda();
    adianta();
  };

  /* Entrada, uma vez so: ao surgir, o rosto e linha fina; com um terco a vista, vira gravura.
     Quem chega sem rolar (captura, impressao) ve a gravura pronta. */
  const chega = (r, alto) => {
    const topo = r.top + r.height * (medio.matches ? .07 : .02); // a caixa sobra acima do desenho
    if (entrada === 2 || r.bottom < 0 || topo > alto) return;
    if (entrada === 0) { entrada = 1; mistura.fill(0); funde(); }
    if (alto - r.top > r.height * .35) { entrada = 2; ritmo = 380; acorda(); }
  };

  /* O texto mais perto do centro da area livre escolhe a area acesa */
  let espera = 0;
  const le = () => {
    espera = 0;
    const alto = window.innerHeight;
    const rosto = caixa.getBoundingClientRect();
    const foco = medio.matches ? alto * .5 : (rosto.bottom + alto) / 2;
    chega(rosto, alto);
    let perto = 0;
    let menor = Infinity;
    blocos.forEach((b, i) => {
      const r = b.getBoundingClientRect();
      const dist = Math.abs((r.top + r.bottom) / 2 - foco);
      if (dist < menor) { menor = dist; perto = i; }
    });
    if (perto === ativo) return;
    ativo = perto;
    blocos.forEach((b, i) => b.classList.toggle('ativo', i === ativo));
    mostra(ativo);
  };
  addEventListener('scroll', () => { if (!espera) espera = requestAnimationFrame(le); }, { passive: true });

  /* Tocar no rosto leva ao tratamento daquela area */
  const area = (ev) => {
    if (!linhas || !vista) return -1;
    const c = tela.getBoundingClientRect();
    const px = ((ev.clientX - c.left) * vista.dpr - vista.x) / vista.e;
    const py = ((ev.clientY - c.top) * vista.dpr - vista.y) / vista.e;
    const soma = [0, 0, 0, 0];
    linhas.forEach((d) => {
      for (let k = 0; k < d.length; k += PASSO) {
        if (Math.abs(d[k] - px) < 26 && Math.abs(d[k + 1] - py) < 26) {
          for (let i = 0; i < 4; i++) soma[i] = Math.max(soma[i], d[k + 5 + i]);
        }
      }
    });
    const certa = [0, 1, 2].reduce((m, i) => (soma[i] > soma[m] ? i : m), 0);
    if (soma[certa] > .5) return certa;
    return soma[3] > .5 ? 3 : -1;
  };
  tela.addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse') return;
    const k = area(ev);
    caixa.classList.toggle('alvo', k >= 0);
    mostra(k >= 0 ? k : ativo);
  });
  tela.addEventListener('pointerleave', () => { caixa.classList.remove('alvo'); mostra(ativo); });
  tela.addEventListener('click', (ev) => {
    const k = area(ev);
    if (k >= 0) blocos[k].scrollIntoView({ behavior: calmo.matches ? 'auto' : 'smooth', block: 'start' });
  });

  blocos[0].classList.add('ativo');
  notas[0].classList.add('ativo');
  le();

  /* O desenho comeca quando o rosto chega perto da tela */
  const liga = () => {
    if ('ResizeObserver' in window) new ResizeObserver(ajusta).observe(tela);
    else { addEventListener('resize', ajusta); ajusta(); }
  };
  if ('IntersectionObserver' in window) {
    const perto = new IntersectionObserver((itens) => {
      if (!itens.some((i) => i.isIntersecting)) return;
      perto.disconnect();
      folga(() => { linhas = linhas || abre(window.ROSTO); folga(liga); });
    }, { rootMargin: '120% 0px' });
    perto.observe(tela);
  } else liga();
})();
