/* pagina.js: agendamento, cabeçalho e a ponte entre a rolagem e a escultura.
   Sem JavaScript ou sem WebGL2 a página continua inteira, com imagens paradas. */
(() => {
  const raiz = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)'), aoLado = matchMedia('(min-width:640px) and (min-aspect-ratio:11/10)');
  const WHATS = '5595991640498';
  let visita = null, acorda = () => {};

  /* ---------- agendamento: a frase é a própria mensagem */
  const form = $('#form-agendar'), caixas = [...form.elements.proc], turnos = [...form.elements.turno], saida = $('#mensagem'), enviar = $('#enviar'), aviso = $('#aviso'), botoes = $$('.escolher'), segue = $('.segue');
  const marcados = l => l.filter(c => c.checked).map(c => c.value), junta = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
  let noForm = false, fala = 0;
  const texto = () => {
    const nome = form.elements.nome.value.trim(), procs = marcados(caixas), turno = marcados(turnos).join(' ou ');
    return `Oi, CEINY!${nome ? ` Aqui é ${nome}.` : ''} ` + (procs.length ? `Quero marcar ${junta(procs)}` : 'Quero marcar um horário') + (turno ? `, de preferência ${turno}.` : '.');
  };
  const barra = () => {
    const n = marcados(caixas).length;
    if (n) segue.textContent = `Agendar ${n} ${n > 1 ? 'procedimentos' : 'procedimento'}`;
    segue.classList.toggle('fora', !n || noForm);
  };
  const atualiza = e => {
    const t = texto(); saida.textContent = t; enviar.href = `https://wa.me/${WHATS}?text=${encodeURIComponent(t)}`; $$('.copia').forEach(c => c.remove());
    if (e) { clearTimeout(fala); fala = setTimeout(() => { aviso.textContent = saida.textContent; }, 900); } // o leitor de tela ouve a frase pronta, não cada letra
    for (const b of botoes) {
      const on = caixas.find(c => c.value === b.dataset.proc).checked;
      b.setAttribute('aria-pressed', on); b.querySelector('b').textContent = on ? 'Escolhido' : 'Escolher';
      visita?.escolhe(b.dataset.proc, on);
    }
    barra(); acorda();
  };
  form.addEventListener('input', atualiza);
  form.addEventListener('submit', e => { e.preventDefault(); enviar.click(); }); // Enter no nome
  for (const b of botoes) b.addEventListener('click', () => { const c = caixas.find(c => c.value === b.dataset.proc); c.checked = !c.checked; atualiza(true); });

  // as linhas da gravura nascem onde o cursor ou o dedo tocou
  const toque = e => { const b = e.target.closest?.('.botao,.ficha'); if (!b) return; const s = b.matches('.ficha') ? b.lastElementChild : b, r = s.getBoundingClientRect(); s.style.setProperty('--mx', e.clientX - r.left + 'px'); s.style.setProperty('--my', e.clientY - r.top + 'px'); };
  addEventListener('pointerover', toque, { passive: true }); addEventListener('pointerdown', toque, { passive: true });

  /* ---------- menu do celular */
  const menu = $('#menu'), abreMenu = $('.abre-menu');
  abreMenu.addEventListener('click', () => { const r = abreMenu.getBoundingClientRect(); menu.style.setProperty('--x', r.left + r.width / 2 + 'px'); menu.style.setProperty('--y', r.top + r.height / 2 + 'px'); menu.showModal(); });
  menu.addEventListener('click', e => { if (e.target.closest('a,.fecha')) menu.close(); });

  /* ---------- mapa: as ruas nascem a partir da clínica */
  const mapa = $('.mapa');
  if (!calmo.matches) { mapa.classList.add('espera'); new IntersectionObserver(([e], o) => { if (e.isIntersecting) { mapa.classList.remove('espera'); o.disconnect(); } }, { rootMargin: '0px 0px -28%' }).observe(mapa); }

  /* ---------- cabeçalho: cada item troca de cor conforme o que passa atrás dele */
  const palco = $('.palco'), topo = $('.topo'), itens = [$('.marca'), ...$$('.topo nav a'), abreMenu, $('.topo .botao')], secoes = [['#cuidar', 0, 'barro'], ['#relaxar', 1, 'cacau-2'], ['#encantar', 0, 'laranja'], ['#agendar', 0, 'laranja'], ['#equipe', 0, 'po'], ['#chegar', 1, 'terra'], ['.rodape', 1, 'cacau']].map(([s, c, cor]) => [$(s), c, cor]);
  const links = $$('.topo nav a'), alvos = links.map(a => $(a.hash)), controles = $('.controles');
  const folha = getComputedStyle(raiz), hex = n => folha.getPropertyValue('--' + n).trim(), tom = n => n ? `var(--${n})` : 'transparent', tema = $('meta[name=theme-color]');
  let centros = [], altoTopo = 80, dentro = () => false, temaAtual = 'barro';
  const cabecalho = () => {
    const h = innerHeight, altos = secoes.map(s => s[0].getBoundingClientRect().top), cx = alvos.map(a => a.getBoundingClientRect()), pula = visita ? aoLado.matches ? 4 : 3 : 0; // primeiro lê, depois escreve
    let fora = -1, va = '', vb = '', corte = 0; // o véu tem a cor da seção que passa atrás, com o corte exato entre duas
    secoes.forEach(([, c, cor], i) => { const t = altos[i]; if (i < pula) return; if (t < 36) fora = c; if (t <= 0) va = cor; else if (t < 140 && !vb) { vb = cor; corte = t; } });
    for (const [k, v] of [['--va', tom(va)], ['--vb', tom(vb || va)], ['--corte', corte + 'px']]) topo.style.setProperty(k, v);
    const cor = va || (fora >= 0 ? vb : visita ? ['barro', 'cacau-2', 'laranja'][visita.tinta(innerWidth / 2)] : 'barro');
    if (cor !== temaAtual) { temaAtual = cor; tema.content = hex(cor); } // a barra do navegador acompanha a parede
    if (visita) palco.style.backgroundColor = tom(['barro', 'cacau-2', 'laranja'][visita.tinta(innerWidth / 2)]); // e o fundo atrás da cena também
    raiz.style.backgroundColor = altos[6] < h ? 'var(--cacau)' : '';
    const atual = cx.reduce((a, r, i) => r.top < h * .5 ? i : a, -1), fim = atual >= 0 && cx[atual].bottom < h * .3;
    links.forEach((a, i) => i === atual && !fim ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    itens.forEach((el, i) => el.classList.toggle('claro', fora >= 0 ? !!fora : !!visita && (dentro(centros[i], 36) || visita.tinta(centros[i]) === 1)));
    const nf = altos[3] < h * .92; if (nf !== noForm) { noForm = nf; barra(); } // no formulário e depois dele a barra flutuante sai
    topo.classList.toggle('no-inicio', scrollY < h * .5 && fora < 0); topo.classList.toggle('na-visita', fora < 0);
    if (visita) { const L = innerWidth, a = Math.max(-56, visita.emenda(0)), b = Math.min(L + 56, visita.emenda(1)), n = fora < 0 && b > 0 && a < L; topo.style.setProperty('--noite', +n); if (n) { topo.style.setProperty('--na', a + 'px'); topo.style.setProperty('--nb', b + 'px'); } } // sobre a parede cacau, um véu garante a leitura do menu em cima do cabelo
    else topo.style.setProperty('--noite', 0);
    if (visita) controles.classList.toggle('fora', visita.p > 9.4);
    if (visita) controles.classList.toggle('claro', dentro(innerWidth - 60, h - 50) || visita.tinta(innerWidth - (aoLado.matches ? 110 : 40)) === 1);
  };
  const medeTopo = () => { altoTopo = topo.offsetHeight; centros = itens.map(el => { const r = el.getBoundingClientRect(); return (r.left + r.right) / 2; }); };

  /* ---------- a escultura */
  const tela = $('.palco canvas'), paradas = $$('.parada'), secForm = $('#agendar'), pedido = $('.pedido');
  const altura = () => paradas[0].querySelector('.fala').getBoundingClientRect().top - paradas[0].getBoundingClientRect().top; // onde o título começa
  const ajusta = () => { CEINY.foto(); medeTopo(); cabecalho(); }; // a imagem parada cai exatamente onde a cena vai aparecer
  const apaga = () => { // sem cena: volta para as imagens paradas, com todo o texto à vista
    raiz.classList.remove('vivo', 'pronto'); visita = null; $$('.copia').forEach(c => c.remove()); $$('.fala,.txt,.pedido').forEach(e => e.removeAttribute('style'));
    raiz.style.removeProperty('--yt'); palco.style.backgroundColor = ''; ajusta();
  };
  const cor = n => [1, 3, 5].map(i => parseInt(hex(n).slice(i, i + 2), 16) / 255);

  const oficina = () => { // malha e campos de distância fora da linha principal; onde o navegador não deixa criar um Worker, a conta é feita aqui mesmo
    const cod = `const forja=${CEINY.forja};const distancia=${CEINY.distancia};onmessage=e=>{const d=e.data;if(d.buf){const m=forja(d.buf);const t=[];for(const o of [m.busto,m.coque])for(const k in o)if(o[k]&&o[k].buffer&&!t.includes(o[k].buffer))t.push(o[k].buffer);postMessage({id:d.id,r:m},t)}else{const c=distancia(d.alfa,d.W,d.H,d.S);postMessage({id:d.id,r:c},[c.buffer])}};postMessage({})`, fila = new Map(); let n = 0;
    const nasce = new Promise(ok => {
      setTimeout(ok, 5000); // calado demais: segue sem ele
      try {
        const w = new Worker(URL.createObjectURL(new Blob([cod], { type: 'text/javascript' }))); w.onerror = () => ok();
        w.onmessage = e => { const { id, r } = e.data; if (!id) return ok(w); fila.get(id)(r); fila.delete(id); };
      } catch { ok(); }
    });
    return async (m, t) => {
      const w = await nasce; if (!w) return m.buf ? CEINY.forja(m.buf) : CEINY.distancia(m.alfa, m.W, m.H, m.S);
      return new Promise((ok, nao) => { m.id = ++n; fila.set(n, ok); w.onerror = nao; w.postMessage(m, t); });
    };
  };

  async function acende() {
    if (!raiz.classList.contains('vivo')) return;
    const baixa = () => !aoLado.matches && palco.clientHeight < 290 && document.activeElement !== form.elements.nome; if (baixa()) throw new Error('tela baixa demais'); // zoom de 400%
    const cena = new CEINY.Cena(tela, { cores: { uCorA: cor('barro'), uCorB: cor('cacau-2'), uCorC: cor('laranja'), uTraco: cor('terra'), uFundo: [1, .941, .886] }, captura: !!window.CAPTURA }), pede = oficina();
    const arquivo = async () => { const b = CEINY.dados ? CEINY.dados() : await (await fetch('assets/busto.bin')).arrayBuffer(); return new Response(new Response(b).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); };
    const letras = async pilha => {
      await document.fonts.load('400 100px Bellefair', 'CUIDARELXNT');
      const p = CEINY.raster([CEINY.marca.palavra(pilha ? .02 : .12), { txt: 'CUIDAR', fonte: 'Bellefair' }, { txt: 'RELAXAR', fonte: 'Bellefair' }, { txt: 'ENCANTAR', fonte: 'Bellefair' }], pilha ? 1536 : 3072);
      p.campo = await pede({ alfa: p.alfa, W: p.cw, H: p.linha, S: p.S }, [p.alfa.buffer]); return p;
    };
    let pilha = !aoLado.matches;
    const [malha, pal] = await Promise.all([arquivo().then(buf => pede({ buf }, [buf])), letras(pilha), cena.compila()]);
    cena.recebe(malha); cena.palavras(pal);
    const V = new CEINY.Visita(cena, { calmo: calmo.matches }); V.monta(pal.medida);

    const trava = x => Math.max(0, Math.min(1, x));
    /* medidas: em que rolagem cada parada começa e termina */
    let ini = [], fim = [], blocos = [], dpr = Math.min(window.CAPTURA?.dpr || devicePixelRatio || 1, window.CAPTURA ? 4 : 2), W = 0, H = 0, sujo = true;
    const topoDe = el => el.getBoundingClientRect().top + scrollY;
    const mede = () => {
      W = palco.clientWidth; H = palco.clientHeight; const vh = innerHeight, hs = paradas[0].offsetHeight, falas = paradas.map(p => [...p.querySelectorAll('.fala')]);
      const alt = falas.map(l => l.reduce((s, f, i) => s + f.offsetHeight + (i ? 12 : 0), 0)), texto = Math.round(Math.max(hs * .48, hs - Math.max(...alt.slice(1)) - 88));
      if (pilha) { raiz.style.setProperty('--yt', texto + 'px'); falas.forEach((l, i) => { if (!i || !l[1]) return; const a = l[1].offsetHeight; l[1].style.top = texto + l[0].offsetHeight + 12 + 'px'; l[0].style.marginBottom = a + 12 + 'px'; l[1].style.marginTop = -a + 'px'; }); } // título e parágrafo desgrudam juntos 
      else falas.flat().forEach(f => { f.style.top = f.style.margin = ''; });
      V.layout(W, H, pilha, { texto, heroi: altura(), margem: $('.marca').getBoundingClientRect().left }); CEINY.foto(); cena.mede(W, H, dpr); ini = []; fim = [];
      paradas.forEach((p, i) => {
        const t = topoDe(p), a = p.offsetHeight;
        if (!i) { ini.push(-1); fim.push(vh * .10); }
        else if (pilha) { ini.push(t - texto + vh * .02); fim.push(Math.max(t - texto + vh * .06, t + parseFloat(getComputedStyle(p).height) - parseFloat(getComputedStyle(p).paddingBottom) - texto - alt[i] - vh * .02)); }
        else { const c = t + a / 2 - vh / 2; ini.push(c - vh * .16); fim.push(c + vh * .16); }
      });
      if (!pilha) { const t = topoDe(secForm), a = secForm.offsetHeight; ini.push(t - vh * .12); fim.push(Math.max(t, t + a - vh)); } // o agendamento também é uma parada
      blocos = falas.flat().map(el => ({ el, txt: el.firstElementChild, i: paradas.indexOf(el.parentElement), y: parseFloat(getComputedStyle(el).top) || 0 })); medeTopo(); sujo = true;
    };
    const lugar = () => {
      const y = scrollY; let i = 0; while (i < ini.length - 1 && y > fim[i]) { if (y < ini[i + 1]) return i + (y - fim[i]) / (ini[i + 1] - fim[i]); i++; }
      return i;
    };

    const some = (el, r) => { const c = altoTopo - 16 - r.top; el.style.maskImage = c > -28 ? `linear-gradient(transparent ${c}px,#000 ${c + 28}px)` : ''; }; // some sob o cabeçalho
    /* texto partido: quando a emenda das paredes cruza um bloco, cada lado ganha sua cor */
    const parte = (b, r, e0, e1) => {
      if (r.bottom < -50 || r.top > innerHeight + 50) return b.txt.classList.remove('claro');
      const x = e0 > r.left && e0 < r.right ? e0 : e1 > r.left && e1 < r.right ? e1 : null, cx = (r.left + r.right) / 2;
      const meio = V.tinta(cx) === 1 || dentro(cx, (r.top + r.bottom) / 2); b.txt.classList.toggle('claro', meio);
      if (x === null) { b.copia?.remove(); b.copia = null; b.txt.style.clipPath = ''; }
      else {
        if (!b.copia?.isConnected) { const k = b.copia = b.txt.cloneNode(true); k.classList.add('copia'); k.setAttribute('aria-hidden', 'true'); k.inert = true; k.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); b.el.append(k); }
        b.copia.classList.toggle('claro', !meio); const d = x - r.left, esq = `inset(-20% calc(100% - ${d}px) -20% -20%)`, dir = `inset(-20% -20% -20% ${d}px)`, elEsq = (V.tinta(r.left + 1) === 1) === meio;
        b.txt.style.clipPath = elEsq ? esq : dir; b.copia.style.clipPath = elEsq ? dir : esq;
      }
      if (!pilha) some(b.el, r);
      else { const o = trava(b.i ? 1 - (b.y - r.top - 10) / 80 : 1 - (scrollY - 20) / (innerHeight * .16)); b.el.style.opacity = o; b.el.classList.toggle('sumido', !o); }
    };

    /* abertura: a gota cobre a tela com o mundo em linhas e recua, deixando a peça em cerâmica */
    let abre = calmo.matches || scrollY > innerHeight * .5 ? null : { t0: 0 };
    const io = (x, p = 4) => x < .5 ? .5 * (2 * x) ** p : 1 - .5 * (2 - 2 * x) ** p;
    if (abre) { V.mostra = 0; V.pal[3] = 0; V.e.traz = 0; V.cobre = .01; }
    dentro = (x, y) => V.cobre > 0 && Math.hypot(x - V.gota.x, y - V.gota.y) < V.cobre * .985;
    const abertura = t => {
      if (!abre) return; if (!abre.t0) abre.t0 = t; const s = (t - abre.t0) / 1000, cheio = Math.hypot(Math.max(V.gota.x, W - V.gota.x), Math.max(V.gota.y, H - V.gota.y)) / .6, r0 = V.raio;
      V.e.traz = .08 + .92 * io(trava((s - .15) / 1.5), 2); V.vira = -15 * Math.sin(Math.PI * io(trava(s / 3.3), 1.5)); V.pal[3] = s > 1.2 ? 1 : 0; V.mostra = io(trava((s - .95) / .6), 2); // a cabeça se volta para quem chega
      if (s < 1.05) V.cobre = .01 + r0 * io(trava(s / .35), 2) + cheio * io(trava((s - .25) / .8), 3); else if (s < 1.75) V.cobre = cheio; else V.cobre = r0 + (cheio - r0) * (1 - io(trava((s - 1.75) / 1.45), 3.2));
      if (s > 3.3 || scrollY > innerHeight * .35) { V.cobre = V.vira = 0; V.e.traz = V.mostra = V.pal[3] = 1; V.gota.r = r0; V.gota.vr = -r0 * 2.4; abre = null; }
    };

    let raf = 0, t0 = 0, media = 16, conta = 0, visivel = true, timer = 0, morta = false; const agora = () => { if (!raf && visivel && !morta && !document.hidden) raf = requestAnimationFrame(quadro); };
    const desliga = () => { morta = true; cancelAnimationFrame(raf); clearTimeout(timer); apaga(); };
    const cheio = dpr; let calmaP = -1, quedas = 0, antes = 0;
    function quadro(t) {
      raf = 0; const dt = Math.min(60, t - (t0 || t - 16)); const seguidos = t - t0 < 100; t0 = t;
      let p = lugar(); if (V.op.calmo) { p = Math.round(p); if (p !== calmaP) { const troca = () => { calmaP = p; V.p = V.pa = p; sujo = true; tela.style.opacity = ''; agora(); }; if (calmaP < 0) troca(); else if (tela.style.opacity !== '0') { tela.style.opacity = 0; setTimeout(() => { p = Math.round(lugar()); troca(); }, 200); } } } else V.p = p;
      abertura(t); const vivo = V.passo(t, dt) || !!abre;
      if (vivo || sujo) { cena.desenha(V.e); const r = blocos.map(b => b.el.getBoundingClientRect()), rp = pedido.getBoundingClientRect(), e0 = V.emenda(0), e1 = V.emenda(1); cabecalho(); blocos.forEach((b, i) => parte(b, r[i], e0, e1)); if (!pilha) some(pedido, rp); }
      sujo = false; clearTimeout(timer);
      if (vivo) agora(); else if (!V.parada && !V.op.calmo) timer = setTimeout(agora, Math.max(30, Math.min(V.troca, 1e9) - t + 20));
      // mede o ritmo e baixa a resolução se o aparelho não acompanhar; se duas quedas não mudam nada,
      // é o modo de economia do celular segurando os quadros, e a nitidez volta
      if (seguidos && vivo && !abre && !window.CAPTURA) {
        media += (dt - media) * .06;
        if (++conta > 50 && media > 25 && quedas < 6 && dpr > .8) { if (quedas === 2 && media > antes * .85) { dpr = cheio; quedas = 6; } else { if (!quedas) antes = media; quedas++; dpr = Math.max(.8, dpr * .8); } conta = 0; cena.mede(W, H, dpr); sujo = true; agora(); }
      }
    }
    acorda = () => { sujo = true; agora(); }; visita = V; mede();
    caixas.forEach(c => V.escolhe(c.value, c.checked));

    let naTela = true; const ve = () => { visivel = naTela && !(pilha && secForm.getBoundingClientRect().top < 0); }; // no celular o agendamento cobre a peça
    addEventListener('scroll', () => { sujo = true; ve(); if (visivel) agora(); else cabecalho(); }, { passive: true });
    new IntersectionObserver(([e]) => { naTela = e.isIntersecting; ve(); cabecalho(); agora(); }).observe(palco);
    document.addEventListener('visibilitychange', () => { t0 = 0; agora(); }); addEventListener('pageshow', () => { sujo = true; agora(); });
    new ResizeObserver(async () => {
      if (morta) return; if (baixa()) return desliga();
      const nova = !aoLado.matches; if (nova !== pilha) { pilha = nova; const p = await letras(pilha); cena.palavras(p); V.monta(p.medida); }
      blocos.forEach(b => { b.copia?.remove(); b.el.style.cssText = b.txt.style.cssText = ''; }); pedido.style.cssText = ''; mede(); ve(); agora();
    }).observe(palco);
    document.fonts.ready.then(() => { mede(); agora(); });
    calmo.addEventListener('change', () => { V.op.calmo = calmo.matches; calmaP = -1; sujo = true; agora(); });

    /* cursor e dedo: a gota segue; arrastar de lado gira a peça */
    const area = $('.visita'); let seg = null;
    const solto = e => !e.target.closest('a,button,h1,h2,h3,p,.agendar');
    area.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse' && !abre) { if (V.p > 9.4 && !seg && e.target.closest('.agendar')) V.livre = 0; else V.aponta(e.clientX, e.clientY); V.par = [e.clientX / W * 2 - 1, e.clientY / H * 2 - 1]; }
      if (seg) { const d = e.clientX - seg.x; if (!seg.vale && Math.abs(d) > 6) { seg.vale = true; area.classList.add('girando'); if (e.pointerType === 'mouse') area.setPointerCapture(e.pointerId); } if (seg.vale) { V.segura = true; const v = Math.max(-62, Math.min(62, seg.r + d * (pilha ? .32 : .16))); V.vr = (v - V.roda) * 8; V.roda = v; V.aponta(e.clientX, e.clientY, 900); } }
      agora();
    }, { passive: true });
    area.addEventListener('pointerdown', e => { if (e.button || !solto(e) || V.op.calmo) return; seg = { x: e.clientX, r: V.roda }; if (e.pointerType !== 'mouse') V.aponta(e.clientX, e.clientY, 1600); agora(); });
    const larga = () => { if (!seg) return; seg = null; V.segura = false; area.classList.remove('girando'); agora(); };
    area.addEventListener('pointerup', larga); area.addEventListener('pointercancel', larga); document.addEventListener('pointerleave', () => { V.par = [0, 0]; V.livre = 0; agora(); });
    for (const b of botoes) b.addEventListener('click', () => { if (b.getAttribute('aria-pressed') === 'true') { V.i++; V.troca = V.t + 3400; V.livre = 0; agora(); } });
    form.addEventListener('change', () => { V.livre = 0; });
    const pausa = $('.pausa'); pausa.addEventListener('click', () => { V.parada = pausa.getAttribute('aria-pressed') !== 'true'; pausa.setAttribute('aria-pressed', V.parada); agora(); });
    tela.addEventListener('webglcontextlost', e => { e.preventDefault(); desliga(); });
    // teclado: ao focar algo da visita, a peça vai para a parada daquele texto
    area.addEventListener('focusin', e => { const i = e.target.matches(':focus-visible') ? paradas.indexOf(e.target.closest('.parada')) : -1; if (i >= 0) scrollTo(0, i ? (ini[i] + fim[i]) / 2 : 0); });

    // primeiro quadro igual à imagem parada; só então a tela aparece por cima
    V.p = V.pa = lugar(); V.passo(performance.now(), 16); cena.desenha(V.e); await new Promise(r => requestAnimationFrame(r)); raiz.classList.add('pronto'); mede(); window.CENA = { V, cena, mede, lugar, em: i => i ? (ini[i] + fim[i]) / 2 : 0 }; if (abre) await new Promise(r => setTimeout(r, 380)); t0 = 0; agora();
  }

  addEventListener('scroll', () => { if (!visita) cabecalho(); }, { passive: true });
  addEventListener('resize', () => { if (!visita) ajusta(); }, { passive: true });
  if (!window.CEINY?.Visita) raiz.classList.remove('vivo');
  ajusta(); atualiza(); document.fonts.ready.then(() => { if (!visita) ajusta(); });
  const liga = () => acende().catch(e => { apaga(); console.info('CEINY sem 3D:', e.message); });
  if (document.readyState === 'complete') liga(); else addEventListener('load', liga);
})();
