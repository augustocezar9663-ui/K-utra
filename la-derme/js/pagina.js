// Roteiro da página: abertura, rolagem, dia que passa, agendamento. Sem "vivo" a página fica parada e completa.
(() => {
  "use strict";
  const R = document.documentElement, $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)];
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), trecho = (a, b, x) => b > a ? lim((x - a) / (b - a)) : +(x >= b), segue = (de, para, vel, dt) => de + (para - de) * (1 - Math.exp(-vel * dt));
  const FONE = "5569992271021", VALE = "vale massagem", vivo = () => R.classList.contains("vivo"), nasce = performance.now();
  const topo = $(".topo"), curso = $(".curso"), raiz = $(".palco"), inicio = $(".inicio"), tratamentos = $("#tratamentos"), folha = $(".folha");
  let lenis = null, palco = null;

  if (vivo() && !(window.gsap && window.ScrollTrigger)) R.className = "js parado";
  if (vivo()) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis && matchMedia("(hover:hover) and (pointer:fine)").matches) {
      lenis = new Lenis({ lerp: .12 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(t => lenis?.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }

  /* ---------- ir até uma seção */
  const fimDoPalco = () => curso.offsetTop + curso.offsetHeight - raiz.offsetHeight;
  const altura = alvo => alvo === tratamentos && vivo() ? fimDoPalco() : alvo === curso ? 0 : Math.max(0, alvo.getBoundingClientRect().top + scrollY - topo.offsetHeight - 12);
  const rola = (y, ja) => lenis ? lenis.scrollTo(y, { immediate: ja, duration: 1.4, force: true }) : scrollTo({ top: y, behavior: ja || !vivo() ? "instant" : "smooth" });
  // dentro de quadros isolados o navegador recusa mudar o endereço; a página anda do mesmo jeito
  const anota = h => { try { history.pushState(null, "", h); } catch {} };
  const leva = (alvo, ja) => {
    rola(altura(alvo), ja);
    const t = $("[tabindex='-1']", alvo); if (t) t.focus({ preventScroll: true });
  };
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href^='#']"); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const alvo = document.getElementById(a.hash.slice(1)); if (!alvo) return;
    e.preventDefault();
    if (a.dataset.proc) escolhe(a.dataset.proc);
    anota(a.hash);
    leva(alvo);
  });

  /* ---------- agendamento: os quatro passos montam a mensagem */
  const form = $("#form-agendar"), procs = [...form.elements.proc], turnos = [...form.elements.turno], nome = form.elements.nome, saida = $("#mensagem"), enviar = $("#enviar"), aviso = $("#aviso"), passos = $$(".passo");
  const marcados = l => l.filter(c => c.checked).map(c => c.value), junta = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1];
  let fala = 0, partes = [];
  const monta = () => {
    const n = nome.value.trim().replace(/\s+/g, " "), m = marcados(procs), p = m.filter(x => x !== VALE), v = m.includes(VALE), t = marcados(turnos).join(" ou ");
    // o vale é um presente: não tem horário marcado, então vira uma frase à parte
    const marca = p.length || !v ? [p.length ? ` Quero marcar ${junta(p)}` : " Quero marcar um horário", (t ? `, de preferência ${t}` : "") + "."] : [];
    return ["Oi, La Derme!", n && ` Aqui é ${n}.`, ...marca, v && ` ${p.length ? "Também quero" : "Quero"} um vale massagem de presente.`, v && !p.length && t && ` Melhor horário para falar comigo: ${t}.`].filter(Boolean);
  };
  const atualiza = e => {
    const novas = monta(), texto = novas.join("");
    // só o trecho que mudou entra de novo na mensagem
    saida.replaceChildren(...novas.map(x => { const s = document.createElement("span"); s.textContent = x; if (e && !partes.includes(x)) s.className = "novo"; return s; }));
    partes = novas;
    enviar.href = `https://wa.me/${FONE}?text=${encodeURIComponent(texto)}`;
    [marcados(procs).length, nome.value.trim(), marcados(turnos).length].forEach((ok, i) => passos[i].classList.toggle("feito", !!ok));
    if (e) { clearTimeout(fala); fala = setTimeout(() => { aviso.textContent = texto; }, 900); } // o leitor de tela ouve a frase pronta
  };
  const escolhe = p => { const c = procs.find(c => c.value === p); if (c && !c.checked) { c.checked = true; atualiza(true); } };
  form.addEventListener("input", atualiza);
  form.addEventListener("submit", e => { e.preventDefault(); enviar.click(); }); // Enter no nome
  atualiza();

  /* ---------- menu do celular */
  const menu = $("#menu"), abreMenu = $(".abre-menu");
  const fecha = depois => {
    if (!menu.open || menu.classList.contains("fechando")) return;
    const fim = () => { menu.classList.remove("fechando"); menu.close(); R.style.overflow = ""; lenis?.start(); depois?.(); };
    if (!vivo()) return fim();
    menu.classList.add("fechando");
    const laminas = $$("nav a", menu); laminas.forEach(a => { a.style.animation = "none"; a.offsetWidth; a.style.animation = ""; });
    Promise.allSettled(laminas.flatMap(a => a.getAnimations().map(g => g.finished))).then(fim);
  };
  abreMenu.addEventListener("click", () => { menu.showModal(); R.style.overflow = "hidden"; lenis?.stop(); });
  menu.addEventListener("cancel", e => { e.preventDefault(); fecha(); });
  menu.addEventListener("click", e => {
    if (e.target.closest(".fecha")) return fecha();
    const a = e.target.closest("a"); if (!a) return;
    if (a.hash && a.getAttribute("href")[0] === "#") { e.preventDefault(); e.stopPropagation(); const alvo = document.getElementById(a.hash.slice(1)); fecha(() => { anota(a.hash); leva(alvo); }); } else fecha();
  });

  /* ---------- cabeçalho */
  const links = $$(".topo nav a"), secoes = links.map(a => document.getElementById(a.hash.slice(1)));
  let ultimo = scrollY, subindo = 0;
  const cabecalho = () => {
    const y = scrollY, h = innerHeight, fora = vivo() ? y > fimDoPalco() + 4 : y > 8;
    subindo = y < ultimo ? subindo + ultimo - y : 0;
    topo.classList.toggle("preso", fora);
    if (!fora || subindo > 40) topo.classList.remove("some"); else if (y > ultimo + 2 && !topo.contains(document.activeElement)) topo.classList.add("some");
    ultimo = y;
    const topos = secoes.map(s => s === tratamentos && vivo() ? fimDoPalco() - y - 1 : s.getBoundingClientRect().top), atual = topos.reduce((a, t, i) => t < h * .45 ? i : a, -1);
    links.forEach((a, i) => i === atual ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  };
  addEventListener("scroll", cabecalho, { passive: true });
  topo.addEventListener("focusin", () => topo.classList.remove("some"));

  /* ---------- hora de Cacoal */
  const hora = $(".hora"), relogio = h => { hora.textContent = `Cacoal agora, ${Sol.texto(h ?? Sol.agora())}`; };
  if (window.Sol) { relogio(); setInterval(() => dia?.isActive() || relogio(), 15000); }
  let dia = null;

  /* ---------- primeira tela */
  const N = 6, INI = .06, PASSO = .115, LARG = .30, titulo = $("h1"), apoio = $(".apoio"), confianca = $(".confianca"), somem = [apoio, $(".principal"), $(".dia"), confianca], cartoes = $$(".cartao");
  const selo = $(".selo-abre"), marca = $("path", selo).getAttribute("d"); let lugar = null;
  // a cena pede o mesmo arquivo que o navegador escolhe para o cartão: o menor no celular
  const arquivo = im => innerWidth * .3 * (devicePixelRatio || 1) <= 400 && im.srcset ? im.srcset.split(" ")[0] : im.getAttribute("src");
  const op = {
    cor: innerWidth < 760 ? "assets/img/retrato-m.webp" : "assets/img/retrato.webp", relevo: "assets/img/relevo.webp", folha: "assets/img/folha.webp",
    cartoes: cartoes.map(c => { const im = $("img", c), [fx, fy] = im.dataset.foco.split(" ").map(Number); return { el: $("a", c), caixa: $(".foto", c), foto: arquivo(im), fx, fy }; }),
    letras: $$("h1 span"), vertical: () => matchMedia("(min-width:43.75em) and (min-aspect-ratio:1/1)").matches,
    base: o => confianca.offsetHeight ? confianca.getBoundingClientRect().top - o.top : inicio.offsetHeight,
    // lugar da pessoa na parede: à direita na tela larga, embaixo no celular
    pessoa: (W, base, vert, prop) => {
      // no celular a cabeça começa logo abaixo do título, nunca em cima dele
      const livre = base - (titulo.getBoundingClientRect().bottom - raiz.getBoundingClientRect().top), h = vert ? Math.min((base - 104) / .923, W * .56 / prop) : Math.min(base * .74, (livre + 6) / .89, W * 1.28), w = h * prop;
      return [vert ? W - w + 2 : Math.max(W * .60 - w / 2, W - w + 2), base - h * .97, w, h];
    },
    // no celular a parede sobe como névoa por trás do texto de apoio
    veu: (base, vert) => { if (vert) return [0, 1, 0]; const y = apoio.getBoundingClientRect().top - raiz.getBoundingClientRect().top; return [y - 40, y + 26, .84]; },
    pagina: [1, .9961, .9922], metal: [.80, .60, .52], painel: [.9686, .9490, .9412], raio: 16, raioFoto: 10,
    ...(window.CENA || {}),
    // o monograma pintado nas lâminas fica no lugar e no tamanho exatos do que a página acendeu
    capa: (x, W) => {
      if (selo.isConnected) { const q = selo.getBoundingClientRect(), r = raiz.getBoundingClientRect(); if (q.width) lugar = [q.left - r.left, q.top - r.top, q.width]; }
      const [a, b, l] = lugar || [W / 2 - 84, innerHeight / 2 - 65, 168], k = l / 1000;
      x.save(); x.translate(a, b); x.scale(k, k); x.fillStyle = "#dcae9d"; x.fill(new Path2D(marca)); x.restore();
    }
  };
  const alvo = { mx: 0, my: 0, jan: .8, toque: 0 }, giro = { v: new Array(N).fill(0) };
  let abrindo = null, visivel = true, mexeu = 0, antes = 0, parouEm = 0, yAntes = -1, pronto = false, impar = false;

  const progresso = () => lim((scrollY - curso.offsetTop) / Math.max(1, curso.offsetHeight - raiz.offsetHeight));
  // onde a rolagem parou por último e de que lado as lâminas ficaram: dali em diante o giro recomeça sem saltar
  const ancora = { p: 0, lado: 0 }, curva = p => p >= ancora.p ? ancora.lado + (1 - ancora.lado) * trecho(ancora.p, 1, p) : ancora.lado * trecho(0, ancora.p, p);
  const estado = (nome, on) => { if (raiz.classList.contains(nome) !== on) raiz.classList.toggle(nome, on); };
  const acorda = () => { mexeu = performance.now(); };

  // aparelho lento: baixa a resolução da cena, nunca a do texto; se nem assim ela anda, a página segue parada
  const ritmo = { n: 0, soma: 0, q: 0, m: 0, preso: false, lentos: 0 };
  const avalia = ms => {
    ritmo.soma += Math.min(ms, 250); if (++ritmo.n < 36 && (ritmo.n < 6 || ritmo.soma < 1500)) return;
    const m = ritmo.soma / ritmo.n, q = palco.q; ritmo.n = ritmo.soma = 0;
    if (m > 80 && q <= .5) { if (++ritmo.lentos > 1) desiste("aparelho lento"); return; }
    ritmo.lentos = 0;
    // economia de energia limita a 30 quadros: menos resolução não ajuda, então ela volta
    if (ritmo.q && m > ritmo.m * .92 && m < 40) { palco.qualidade(ritmo.q); ritmo.q = 0; ritmo.preso = true; return; }
    if (m > (ritmo.preso ? 45 : 25) && q > .5) { ritmo.q ||= q; ritmo.m = m; palco.qualidade(Math.max(.5, q * (m > 45 ? .66 : .82))); }
  };

  const quadro = (t, dtMs) => {
    if (!palco || !visivel || document.hidden) { antes = 0; return; }
    const agora = performance.now(), dt = Math.min(.05, dtMs / 1000), est = palco.est, real = progresso(), y = scrollY; let p = curva(real);
    if (y !== yAntes) { parouEm = agora; yAntes = y; acorda(); }
    // rolando, cada lâmina acompanha o dedo; parou, todas terminam o giro para o mesmo lado
    if (agora - parouEm > 150 && p > 0 && p < 1) { ancora.lado = p > .34 ? 1 : 0; ancora.p = real; p = ancora.lado; }
    for (let i = 0; i < N; i++) {
      const a = trecho(INI + i * PASSO, INI + i * PASSO + LARG, p);
      let v = segue(est.vira[i], a, 7.5 - i * .35, dt); if (Math.abs(a - v) < .0015) v = a;
      if (v !== est.vira[i]) acorda(); est.vira[i] = v;
      cartoes[i].classList.toggle("posto", v > .93);
    }
    const fim = est.vira.every(v => v === 1), virando = est.vira.some(v => v > 0);
    estado("virando", virando); estado("chega", p > .52); estado("saiu", p > .10);
    if (fim !== pronto && palco.chegou) { pronto = fim; estado("pronto", fim); }
    const s = trecho(0, .085, p); if (s !== quadro.s) { quadro.s = s; for (const e of somem) { e.style.opacity = s ? 1 - s : ""; e.style.transform = s ? `translateY(${-22 * s}px)` : ""; e.style.visibility = s < 1 ? "" : "hidden"; } }
    if (pronto) return;
    // luz: o cursor ou o dedo inclinam a janela; sozinha, ela respira
    const vai = agora - alvo.toque < 2600 ? alvo.mx : alvo.mx * .55 + Math.sin(t * .22) * .16;
    est.mx = segue(est.mx, vai, 2.8, dt); est.my = segue(est.my, alvo.my, 2.8, dt); est.janela = segue(est.janela, alvo.jan, 2.4, dt); est.t = t;
    if (!dia?.isActive() && !abrindo?.isActive() && agora - (quadro.sol || 0) > 20000) { quadro.sol = agora; est.sol = Sol.em(Sol.agora()); }
    // em repouso basta metade dos quadros
    const ativo = agora - mexeu < 900 || abrindo?.isActive() || dia?.isActive(); impar = !ativo && !impar; if (impar) return;
    palco.desenha();
    if (ativo && antes && !window.QUALIDADE) { avalia(agora - antes); if (!palco) return; }
    antes = ativo ? agora : 0;
  };

  // letra ampliada no aparelho: sem espaço para a descrição, ela sai; sem espaço nem para o nome, a página fica parada
  const cabe = () => {
    const passa = () => cartoes.some(c => { const a = $("a", c), t = $(".corpo", c); return t.offsetTop + t.offsetHeight > a.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1; }), l = $(".dia .rotulo"), letra = document.createRange();
    tratamentos.classList.remove("curto"); tratamentos.classList.toggle("curto", passa());
    l.classList.remove("oculto"); letra.selectNodeContents(l); const b = letra.getBoundingClientRect();
    l.classList.toggle("oculto", op.letras.some(s => { const a = s.getBoundingClientRect(); return b.left < a.right + 6 && b.top < a.bottom && b.bottom > a.top; }));
    return !passa();
  };
  const mostra = () => { R.classList.remove("espera"); $(".selo-abre")?.remove(); };
  const desiste = motivo => { // sem a cena, a página volta a ser parada, com tudo à vista
    if (motivo) console.info("La Derme: página sem a cena de luz.", motivo);
    const p = progresso(), fundo = tratamentos.getBoundingClientRect().bottom;
    palco = null; pronto = false; mostra(); R.classList.remove("vivo"); R.classList.add("parado");
    raiz.classList.remove("virando", "pronto", "chega", "cena", "saiu"); somem.forEach(e => e.removeAttribute("style"));
    lenis?.destroy(); lenis = null; ScrollTrigger.getAll().forEach(s => s.kill());
    $$("[data-abre],.passo,.mapa,.acesa").forEach(e => e.removeAttribute("style")); $$(".fatias").forEach(f => f.remove()); $$(".janela img").forEach(i => i.removeAttribute("style"));
    // quem estava lendo continua no mesmo lugar
    if (p >= 1 && fundo < innerHeight * .6) scrollBy({ top: tratamentos.getBoundingClientRect().bottom - fundo, behavior: "instant" }); else if (p > 0) (p > .34 ? tratamentos : raiz).scrollIntoView({ behavior: "instant" });
  };

  const comeca = async () => {
    const pulo = scrollY > innerHeight * .25 || location.hash.length > 1;
    const letras = Promise.all([document.fonts.load("60px Belleza", "Pele"), document.fonts.load("16px Commissioner", "a")]).catch(() => {});
    let vencido = false;
    const cena = (async () => { const [P] = await Promise.all([Palco(raiz, op), letras]); if (vencido) throw new Error("tarde demais"); return P; })();
    const P = await Promise.race([cena, new Promise((_, nao) => setTimeout(() => { vencido = true; nao(new Error("demorou")); }, 5200))]);
    P.chegam.then(() => { P.chegou = true; acorda(); });
    P.tela.addEventListener("webglcontextlost", e => { e.preventDefault(); desiste("contexto perdido"); }, { once: true });
    if (window.QUALIDADE) P.qualidade(window.QUALIDADE);
    P.est.sol = Sol.em(Sol.agora());
    if (!cabe()) throw new Error("letra muito ampliada");
    if (pulo) {
      const secao = document.getElementById(location.hash.slice(1));
      P.est.abre = 1; mostra(); P.mede(); palco = P; estado("cena", true); if (secao) leva(secao, true);
      ancora.p = progresso(); ancora.lado = ancora.p > .34 ? 1 : 0; P.est.vira.fill(ancora.lado);
      return P.desenha();
    }
    await new Promise(ok => setTimeout(ok, Math.max(0, 1300 - (performance.now() - nasce))));
    P.mede(); P.est.abre = 0; P.est.mx = -.95; P.desenha(); palco = P; estado("cena", true);
    $(".selo-abre")?.remove();
    abrindo = gsap.timeline({ onComplete: acorda })
      .to(P.est, { abre: 1, duration: 1.9, ease: "sine.inOut" })
      .add(mostra, 1.15)
      .add(() => R.classList.add("chegando"), 1.15).add(() => R.classList.remove("chegando"), 3.2);
  };

  /* ---------- 24 horas de luz em dez segundos */
  const botaoDia = $(".dia"), rotulo = $(".dia .rotulo");
  const encerra = () => { dia?.kill(); dia = null; botaoDia.setAttribute("aria-pressed", "false"); rotulo.textContent = "Ver o dia passar"; botaoDia.style.setProperty("--volta", 1); relogio(); if (palco) { palco.est.sol = Sol.em(Sol.agora()); acorda(); } };
  botaoDia.addEventListener("click", () => {
    if (dia) return encerra();
    if (!palco) return;
    const o = { h: Sol.agora(), n: 0 }, ini = o.h; botaoDia.setAttribute("aria-pressed", "true");
    dia = gsap.timeline({ onComplete: encerra, onUpdate: () => { const h = o.h % 24; palco.est.sol = Sol.em(h, o.n); const x = Sol.texto(h); rotulo.textContent = x; relogio(h); botaoDia.style.setProperty("--volta", 1 - dia.progress()); acorda(); } })
      .to(o, { h: ini + 24, duration: 10, ease: "sine.inOut" }, 0).to(o, { n: 1, duration: 1.2 }, 0).to(o, { n: 0, duration: 1.2 }, 8.8);
  });

  /* ---------- só com a cena */
  const vida = () => {
    if (!vivo()) return;
    gsap.ticker.add(quadro);
    comeca().catch(desiste);
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { rootMargin: "80px" }).observe(raiz);

    raiz.addEventListener("pointermove", e => {
      const x = e.clientX / innerWidth * 2 - 1, y = e.clientY / innerHeight * 2 - 1; alvo.mx = x; alvo.my = e.pointerType === "mouse" ? y : 0; alvo.jan = e.pointerType === "mouse" ? lim(.80 - y * .16, .58, .96) : .8; alvo.toque = performance.now(); acorda();
    }, { passive: true });
    raiz.addEventListener("pointerleave", () => { alvo.my = 0; alvo.jan = .8; });
    // no celular que permite, inclinar o aparelho move a luz
    if (matchMedia("(pointer:coarse)").matches && window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) addEventListener("deviceorientation", e => { if (e.gamma != null && performance.now() - alvo.toque > 1500) { const g = lim(e.gamma / 32, -1, 1); if (Math.abs(g - alvo.mx) > .02) { alvo.mx = g; acorda(); } } }, { passive: true });

    let larg = innerWidth, alt = raiz.offsetHeight, espera = 0;
    new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(() => { if (!palco || (innerWidth === larg && raiz.offsetHeight === alt)) return; larg = innerWidth; alt = raiz.offsetHeight; if (!cabe()) return desiste("letra muito ampliada"); palco.mede(); palco.desenha(); acorda(); ScrollTrigger.refresh(); }, 120); }).observe(raiz);

    // o teclado nunca foca algo que a cena ainda não mostrou
    tratamentos.addEventListener("focusin", e => { if (!pronto && e.target.closest("a")) { rola(fimDoPalco(), true); ancora.p = 1; ancora.lado = 1; palco?.est.vira.fill(1); } });
    inicio.addEventListener("focusin", () => { if (progresso() > .06) { rola(0, true); ancora.p = ancora.lado = 0; } });

    /* títulos: a persiana abre sobre o texto */
    const ve = new IntersectionObserver(l => l.forEach(({ isIntersecting: v, target: e }) => { if (!v) return; ve.unobserve(e); e.classList.add("aberto"); setTimeout(() => e.classList.add("solto"), 1500); }), { rootMargin: "0px 0px -14%" });
    $$("[data-abre]").forEach(e => ve.observe(e));

    /* foto da sala em lâminas */
    $$(".janela[data-fatias]").forEach(j => {
      const n = +j.dataset.fatias, im = $("img", j), f = document.createElement("div"); f.className = "fatias"; f.setAttribute("aria-hidden", "true");
      f.innerHTML = `<i style="background-image:url(${im.getAttribute("src")})"></i>`.repeat(n);
      j.append(f); im.style.opacity = 0;
      // cada lâmina mostra o mesmo recorte da foto parada (object-fit: cover); sem isso a foto muda de proporção e salta no fim
      const encaixa = () => { const { width: W, height: H } = j.getBoundingClientRect(), w = +im.getAttribute("width"), h = +im.getAttribute("height"), e = Math.max(W / w, H / h); [...f.children].forEach((i, c) => Object.assign(i.style, { backgroundSize: `${w * e}px ${h * e}px`, backgroundPosition: `${(W - w * e) / 2 - c * W / n + .4}px ${(H - h * e) * .09}px` })); };
      gsap.timeline({ scrollTrigger: { trigger: j, start: "top 72%", once: true }, onStart: encaixa, onComplete() { im.style.opacity = ""; f.remove(); } })
        .fromTo(f, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01 })
        .fromTo(f.children, { rotateY: -96, filter: "brightness(.45) sepia(.3)" }, { rotateY: 0, filter: "brightness(1) sepia(0)", duration: 1.25, ease: "power3.inOut", stagger: .11 }, 0);
    });

    /* a luz atravessa as superfícies conforme a página anda */
    $$("[data-luz]").forEach(e => gsap.fromTo(e, { "--lz": 0 }, { "--lz": 1, ease: "none", scrollTrigger: { trigger: e, start: "top bottom", end: "bottom top", scrub: .6 } }));

    /* o fio gravado liga os quatro passos */
    const emFila = !matchMedia("(min-width:64em)").matches;
    passos.slice(0, 3).forEach((p, i) => gsap.fromTo(p, { "--fio": 0 }, { "--fio": 1, ease: "none", scrollTrigger: { trigger: emFila ? p : ".passos", start: emFila ? "top 72%" : `top ${78 - i * 11}%`, end: emFila ? "bottom 62%" : `top ${62 - i * 11}%`, scrub: .5 } }));
    gsap.fromTo(".marco", { scale: .4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .8, ease: "expo.out", stagger: .12, clearProps: "all", scrollTrigger: { trigger: ".passos", start: "top 80%", once: true } });

    /* a avenida se desenha até a clínica */
    gsap.timeline({ scrollTrigger: { trigger: ".mapa", start: "top 78%", end: "top 12%", scrub: .7 } }).fromTo(".avenida", { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", duration: 1 }).fromTo(".chao", { scale: 1.12 }, { scale: 1, ease: "none", duration: 1 }, 0);
    gsap.fromTo(".pino", { y: -90, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".mapa", start: "top 45%", toggleActions: "play none none reverse" } });

    /* nome no rodapé: a luz passa por cima */
    const acesa = $(".acesa");
    gsap.fromTo(acesa, { "--lz": 0 }, { "--lz": 1, ease: "none", scrollTrigger: { trigger: ".fecho", start: "top 92%", end: "bottom bottom", scrub: .6 } });
  };

  /* ---------- faixa de destaques */
  const faixa = $(".faixa .moldura"), slides = $$(".slide", faixa), anuncio = $("#aviso");
  let atual = 0, F = null, gira = null, visF = false;
  const poe = n => { atual = n; slides.forEach((s, i) => { s.classList.toggle("ativo", i === n); s.inert = i !== n; }); };
  const passa = (passo, de = 0) => {
    const n = (atual + passo + slides.length) % slides.length;
    if (!F?.pronta) return poe(n);
    gira?.progress(1); Object.assign(F.est, { de: atual, para: n, sentido: passo, v: de });
    slides[atual].classList.remove("ativo"); slides.forEach((s, i) => { s.inert = i !== n; });
    // o texto só entra quando as lâminas atrás dele já assentaram
    const marco = passo > 0 === F.vertical ? .62 : .88, texto = () => { if (F.est.v >= marco && atual === n) slides[n].classList.add("ativo"); };
    atual = n;
    gira = gsap.to(F.est, { v: 1, duration: 1.5 * (1 - de) + .15, ease: de ? "power2.out" : "sine.inOut", onUpdate: texto, onComplete: () => { texto(); F.est.de = n; F.est.v = 0; gira = null; } });
  };
  $$(".setas button").forEach(b => b.addEventListener("click", () => { passa(+b.dataset.passo); anuncio.textContent = $("h2", slides[atual]).textContent; }));
  poe(0);
  const ligaFaixa = async () => {
    if (F || !vivo() || !window.Faixa) return;
    F = Faixa(faixa); if (!F) return;
    try { await F.carrega(); } catch { F = null; return; }
    F.mede(); F.pronta = true; F.desenha(); faixa.classList.add("temcena");
    F.tela.addEventListener("webglcontextlost", () => { faixa.classList.remove("temcena"); F = null; }, { once: true });
    new ResizeObserver(() => { F?.mede(); F?.desenha(); }).observe(faixa);
    new IntersectionObserver(([e]) => { visF = e.isIntersecting; }).observe(faixa);
    let par = false, px = 0;
    gsap.ticker.add((t, dt) => {
      if (!F || !visF || document.hidden) return;
      const r = faixa.getBoundingClientRect(), rol = lim((innerHeight - r.top) / (innerHeight + r.height)) * 2 - 1;
      F.est.luz = segue(F.est.luz, rol * 1.1 + px * .7, 3, dt / 1000); F.est.t = t; par = !par; if (F.est.v || par) F.desenha();
    });
    // arrastar gira as lâminas; soltar completa ou desfaz
    let x0 = null, dx = 0;
    faixa.addEventListener("pointerdown", e => { if (e.target.closest("a,button") || gira || e.button) return; x0 = e.clientX; dx = 0; });
    faixa.addEventListener("pointermove", e => {
      if (e.pointerType === "mouse") px = (e.clientX / innerWidth - .5) * 2;
      if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) < 8) return;
      if (!faixa.hasPointerCapture(e.pointerId)) faixa.setPointerCapture(e.pointerId);
      const s = dx < 0 ? 1 : -1; Object.assign(F.est, { de: atual, para: (atual + s + slides.length) % slides.length, sentido: s, v: lim(Math.abs(dx) / (faixa.clientWidth * .9), 0, .98) }); slides[atual].classList.remove("ativo");
    });
    const solta = () => { if (x0 === null) return; x0 = null; if (Math.abs(dx) < 8) return; const v = F.est.v; if (v > .16) passa(dx < 0 ? 1 : -1, v); else gsap.to(F.est, { v: 0, duration: .4, ease: "power2.out", onComplete: () => slides[atual].classList.add("ativo") }); };
    faixa.addEventListener("pointerup", solta); faixa.addEventListener("pointercancel", solta);
  };
  new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); ligaFaixa(); } }, { rootMargin: "700px" }).observe(faixa);

  cabecalho();
  vida();
  if (!vivo() && location.hash.length > 1) { const s = document.getElementById(location.hash.slice(1)); if (s) scrollTo(0, altura(s)); }
  window.LADERME = { get palco() { return palco; }, get faixa() { return F; }, get pronto() { return pronto; }, dia: () => dia, abrindo: () => abrindo };
})();
