// Palco da primeira tela: parede, retrato, luz e as lâminas que levam do escuro ao retrato e do retrato aos procedimentos.
window.Palco = async (raiz, op) => {
  const tela = raiz.querySelector("canvas"), G = GL(tela);
  if (!G) throw new Error("sem WebGL2");
  const { gl } = G, L = Laminas(G), retrato = G.programa(Retrato.VERT, Retrato.FRAG);
  const N = op.cartoes.length;
  // abre: 0 lâminas fechadas, 1 retrato; vira: uma por lâmina, 0 retrato, 1 cartão
  const est = { abre: 0, vira: new Array(N).fill(0), janela: .8, luz: 1, mx: 0, my: 0, t: 0, sol: Sol.em(12) };
  let W = 0, H = 0, D = 1, base = 0, vert = true, cena = null, texto = null, capa = null, alvos = [], pessoa = [0, 0, 1, 1], veu = [0, 1, 0], qualidade = 1;

  const imagem = u => new Promise((ok, erro) => { const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = () => erro(new Error("imagem " + u)); i.src = u; });
  const vista = await Promise.all([op.cor, op.relevo, op.folha].map(imagem));
  const tCor = G.textura(vista[0]), tRel = G.textura(vista[1], { dados: true, mip: false }), tFolha = G.textura(vista[2], { dados: true });
  const nada = G.textura(Object.assign(document.createElement("canvas"), { width: 1, height: 1 }), { mip: false });
  const fotos = op.cartoes.map(() => nada);
  const chegam = Promise.all(op.cartoes.map((c, i) => imagem(c.foto).then(im => { fotos[i] = G.textura(im); fotos[i].ok = 1; }).catch(() => {})));

  const px = n => Math.max(1, Math.round(n * D * qualidade));
  const folha2d = (w, h, k) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext("2d"); x.scale(k, k); return [c, x]; };

  // o título é impresso nas lâminas com a mesma fonte e na mesma posição do texto da página
  const imprime = () => {
    const [c, x] = folha2d(W, H, D), o = raiz.getBoundingClientRect();
    for (const el of op.letras) {
      const s = getComputedStyle(el), r = document.createRange();
      x.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      x.fillStyle = s.color; x.textBaseline = "alphabetic";
      const anda = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let no; no = anda.nextNode();) {
        const bruto = no.data;
        // agrupa por linha
        let ini = 0, ult = null;
        const sai = fim => { const t = (s.textTransform === "uppercase" ? bruto.slice(ini, fim).toUpperCase() : bruto.slice(ini, fim)).trim(); if (t && ult) x.fillText(t, ult.left - o.left, ult.top - o.top + x.measureText(t).fontBoundingBoxAscent); };
        for (let i = 0; i < bruto.length; i++) {
          if (!bruto[i].trim()) continue;
          r.setStart(no, i); r.setEnd(no, i + 1);
          const q = r.getBoundingClientRect();
          if (!q.width) continue;
          if (ult && Math.abs(q.top - ult.top) > q.height * .5) { sai(i); ini = i; ult = null; }
          if (!ult) ult = { left: q.left, top: q.top };
        }
        sai(bruto.length);
      }
    }
    texto = G.textura(c, { mip: false, antes: texto });
  };
  // face escura da primeira virada, com o monograma já aceso
  const forra = () => {
    const k = Math.min(1, 1100 / Math.max(W, H)), [c, x] = folha2d(W, H, Math.max(k, D * .75));
    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#33302e"); g.addColorStop(.5, "#2b2927"); g.addColorStop(1, "#232120");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    op.capa?.(x, W, H);
    capa = G.textura(c, { mip: false, antes: capa });
  };

  const dimensiona = () => { tela.width = px(W); tela.height = px(H); cena?.apaga(); cena = G.alvo(tela.width, tela.height); };
  const mede = () => {
    const o = raiz.getBoundingClientRect();
    W = o.width; H = o.height; D = Math.min(devicePixelRatio || 1, W < 760 ? 2 : 1.75);
    dimensiona();
    vert = op.vertical(W, H); base = op.base(o); pessoa = op.pessoa(W, base, vert, tCor.w / tCor.h); veu = op.veu?.(base, vert) ?? veu;
    alvos = op.cartoes.map(c => { const a = c.el.getBoundingClientRect(), f = c.caixa.getBoundingClientRect(); return { x: a.left - o.left + a.width / 2, y: a.top - o.top + a.height / 2, w: a.width, h: a.height, foto: [f.left - a.left, f.top - a.top, f.width, f.height] }; });
    imprime(); if (est.abre < 1) forra();
  };

  const suave = x => x * x * x * (x * (x * 6 - 15) + 10), lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  // cada lâmina começa um pouco depois da anterior
  const vez = (g, i, atraso) => lim(g * (1 + (N - 1) * atraso) - i * atraso);

  const desenha = () => {
    if (!W || gl.isContextLost()) return;
    const abrindo = est.abre < 1, virando = est.vira.some(v => v > 0), s = est.sol, angulos = est.vira.map(v => suave(lim(v / .72)));
    // com todas as lâminas de costas o retrato não aparece mais
    if (abrindo || angulos.some(t => t < .56)) {
      const U = vert ? Math.min(W * .62, base * 1.05) : Math.min(W * 1.06, base * .66), e = U * .62;
      const inc = [s.x + est.mx * .55, s.y + est.my * .30];
      // a janela fica onde o vão largo alcança o rosto, qualquer que seja a altura do sol; ponteiro e inclinação deslocam a partir daí
      const [mx0, my0, mw, mh] = pessoa, zr = mh * .27, torce = .50 - s.x * .22, jy = base * (vert ? .42 : .47) - (s.y + .4) * U * .5;
      const noVao = (op.vao ?? .40) + .07 * s.lado, qy = (my0 + mh * .32 + s.y * zr - jy) / e, jx = mx0 + mw * .50 + s.x * zr - e * (noVao + torce * qy);
      retrato({ uR: [W, H], uM: pessoa, uS: inc, uLuz: s.luz.map(v => v * est.luz), uAmb: s.amb, uAbre: est.janela, uT: est.t, uTexto: +(abrindo || virando), uPasso: vert ? 11 : 10, uSanca: s.sanca,
        uJan: [jx - est.mx * U * .26, jy - est.my * U * .14, e, torce - est.mx * .12], uFol: [...(op.folhaEm?.(vert) ?? [vert ? -.62 : -.50, vert ? .46 : -.10]), 1.35, -.55 + inc[0] * .3],
        uBase: base, uPagina: op.pagina, uVeu: veu, tCor, tRel, tFolha, tTexto: texto || nada });
      G.pinta(abrindo || virando ? cena : null);
    }
    if (!abrindo && !virando) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, tela.width, tela.height);
    gl.clearColor(...op.pagina, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    const lista = [], cam = { tela: [W, H], fuga: [W / 2, H * .46], persp: Math.max(W, H) * 1.5, metal: op.metal, sol: [s.x, s.y] };
    for (let i = 0; i < N; i++) {
      const lw = vert ? W / N : W, lh = vert ? H : H / N, rx = vert ? lw * (i + .5) : W / 2, ry = vert ? H / 2 : lh * (i + .5);
      const uv = vert ? [i / N, 0, 1 / N, 1] : [0, i / N, 1, 1 / N], uvC = vert ? [i / N, 1, 1 / N, -1] : [0, 1 - i / N, 1, -1 / N];
      if (abrindo) {
        const t = suave(vez(est.abre, i, .16));
        lista.push({ x: rx, y: ry, w: lw + 1, h: lh + 1, ang: Math.PI * t, vert, z: 0, sombra: .28 * Math.sin(Math.PI * t), frente: { tex: capa, uv }, verso: { tex: cena, uv: uvC } });
      } else {
        const v = est.vira[i], t = angulos[i], m = suave(lim((v - .30) / .70)), a = alvos[i];
        const w = mix(lw + 1, a.w, m), h = mix(lh + 1, a.h, m), cheia = [0, 0, w, h], f = a.foto.map((q, k) => mix(cheia[k], q, m)), foto = fotos[i], c = op.cartoes[i];
        lista.push({ x: mix(rx, a.x, m), y: mix(ry, a.y, m), w, h, ang: Math.PI * t, vert, z: Math.sin(Math.PI * t) * 46, raio: mix(0, op.raio, m), sombra: .26 * Math.sin(Math.PI * t) + .10 * Math.sin(Math.PI * m),
          frente: { tex: cena, uv: uvC }, verso: { tex: foto, foto: f, raio: mix(0, op.raioFoto, m), painel: op.painel, fit: Laminas.cobre(foto.w, foto.h, f[2], f[3], c.fx, c.fy, mix(1.12, 1, m)) } });
      }
    }
    L.desenha(lista, cam);
  };
  return { est, mede, desenha, chegam, G, tela, get vertical() { return vert; }, qualidade(q) { if (q === qualidade) return; qualidade = q; if (W) { dimensiona(); desenha(); } }, get q() { return qualidade; } };
};
