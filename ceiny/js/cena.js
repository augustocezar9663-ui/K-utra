/* cena.js: a sala redonda, o busto e a gota. WebGL2 puro, sem biblioteca.
   A página diz em que ponto da visita está (estado); a cena desenha. */
window.CEINY = window.CEINY || {};
CEINY.Cena = class {
  constructor(tela, op) {
    this.tela = tela; this.op = op; this.pronta = false;
    const gl = this.gl = tela.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!op.captura, failIfMajorPerformanceCaveat: !op.captura }); // sem placa de vídeo, fica a versão parada
    if (!gl) throw new Error('sem webgl2');
    let placa = gl.getParameter(gl.RENDERER); if (/webkit/i.test(placa)) { const x = gl.getExtension('WEBGL_debug_renderer_info'); if (x) placa = gl.getParameter(x.UNMASKED_RENDERER_WEBGL); }
    if (!op.captura && /swiftshader|llvmpipe|softpipe|basic render|software/i.test(placa)) throw new Error('vídeo por software');
    const T = CEINY.tintas;
    this.pF = this.programa(T.cheia, T.fundoF); this.pB = this.programa(T.bustoV, T.bustoF); this.pG = this.programa(T.gotaV, T.gotaF);
    this.par = gl.getExtension('KHR_parallel_shader_compile');
    this.vazio = gl.createVertexArray();
    this.gotas = new Float32Array(24); this.e = null; this.px = 1;
  }
  programa(v, f) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o);
      if (this.op.depura && !gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
    }
    gl.linkProgram(p); return { p, u: {} };
  }
  async compila() { // espera a placa terminar sem prender a página; só depois lê os endereços
    const gl = this.gl, todos = [this.pF, this.pB, this.pG];
    if (this.par) for (let i = 0; i < 400 && !todos.every(P => gl.getProgramParameter(P.p, this.par.COMPLETION_STATUS_KHR)); i++) await new Promise(r => setTimeout(r, 16));
    for (const { p, u } of todos) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'programa');
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); }
    }
  }
  malha(m) {
    const gl = this.gl, va = gl.createVertexArray(); gl.bindVertexArray(va);
    const at = (i, d, n, t, nz, st, of) => { const b = d instanceof WebGLBuffer ? d : gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (b !== d) gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, nz, st, of); return b; };
    at(0, m.pos, 3, gl.FLOAT, false, 0, 0); at(1, m.nor, 3, gl.SHORT, true, 8, 0);
    const l = at(2, m.luz, 4, gl.UNSIGNED_BYTE, true, 8, 0); at(3, l, 4, gl.UNSIGNED_BYTE, true, 8, 4);
    if (m.gra) { at(4, m.gra, 3, gl.FLOAT, false, 0, 0); at(5, m.aux, 2, gl.FLOAT, false, 0, 0); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null); return { va, n: m.idx.length };
  }
  recebe(d) { this.busto = this.malha(d.busto); this.coque = this.malha(d.coque); this.HT = d.HT; }
  textura(un, dados, w, h, mip, fino) {
    const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + un); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, fino ? gl.R16F : gl.R8, w, h, 0, gl.RED, fino ? gl.FLOAT : gl.UNSIGNED_BYTE, dados);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE0); return t;
  }
  palavras(p) { for (const t of [this.tl, this.tc]) if (t) this.gl.deleteTexture(t); this.ret = p.ret; this.tl = this.textura(1, p.letra, p.lw, p.lh, true); this.tc = this.textura(2, p.campo, p.cw, p.ch, false, true); }
  mede(w, h, dpr) {
    this.w = w; this.h = h; const W = Math.round(w * dpr), H = Math.round(h * dpr); if (W === this.W && H === this.H) return;
    this.W = this.tela.width = W; this.H = this.tela.height = H; this.px = dpr; const gl = this.gl;
    if (this.fA) { gl.deleteFramebuffer(this.fA); gl.deleteFramebuffer(this.fB); gl.deleteRenderbuffer(this.rc); gl.deleteRenderbuffer(this.rd); gl.deleteTexture(this.tx); }
    const am = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), rb = f => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, am, f, W, H); return r; };
    this.fA = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fA);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rc = rb(gl.RGBA8)); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rd = rb(gl.DEPTH_COMPONENT16));
    this.tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H);
    for (const k of ['WRAP_S', 'WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    this.fB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fB); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tx, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0);
  }
  // ---- geometria da camera
  posa(p, e = this.e) { // mesma torcao de pescoco do shader
    const t = Math.min(1, Math.max(0, (p[2] + 3.35) / 1.3)), w = t * t * (3 - 2 * t), a = e.pose[0] * w, b = e.pose[1] * w, x = p[0], y = p[1] + .1, z = p[2] + 2.45;
    const y1 = y * Math.cos(a) - z * Math.sin(a), z1 = y * Math.sin(a) + z * Math.cos(a); return [x * Math.cos(b) - y1 * Math.sin(b), x * Math.sin(b) + y1 * Math.cos(b) - .1, z1 - 2.45];
  }
  projeta(p, e = this.e, des = e.des) { // ponto do mundo -> ndc e profundidade
    const c = Math.cos(e.giro), s = Math.sin(e.giro), x = p[0] - s * 20, y = p[1] + c * 20, z = p[2] - e.alt, prof = -s * x + c * y, f = 40 / e.esc, asp = this.w / this.h;
    return [f / asp * (x * c + y * s) / prof + des[0], f * z / prof + des[1], prof];
  }
  paredeEm(nx, ny, e = this.e, des = e.des) { // ndc -> giro e altura na parede
    const f = 40 / e.esc, asp = this.w / this.h, qx = (nx - des[0]) * asp / f, qy = (ny - des[1]) / f, D = 20, R = 14, a = 1 + qx * qx, t = (D + Math.sqrt(D * D - a * (D * D - R * R))) / a;
    return [e.giro - Math.atan2(t * qx, t - D), e.alt + t * qy];
  }
  // ---- quadro
  comuns(P, modo) {
    const gl = this.gl, u = P.u, e = this.e; gl.useProgram(P.p);
    gl.uniform4f(u.uCam, e.giro, 20, e.alt, 40 / e.esc); gl.uniform2f(u.uDes, e.des[0], e.des[1]); gl.uniform1f(u.uAsp, this.w / this.h);
    gl.uniform1f(u.uPx, this.px); gl.uniform1f(u.uTraz, e.traz); gl.uniform1f(u.uPlano, e.plano); gl.uniform2f(u.uBase, e.base[0], e.base[1]); gl.uniform1f(u.uModo, modo); gl.uniform2f(u.uRes, this.W, this.H); gl.uniform4fv(u.uFaixa, e.faixa);
    for (const [k, c] of Object.entries(this.op.cores)) if (u[k]) gl.uniform3fv(u[k], c);
    gl.uniform3fv(u.uLk, e.luzTela); gl.uniform4fv(u.uPal, e.pal); gl.uniform4fv(u.uRet, this.ret); gl.uniform1i(u.uLetra, 1); gl.uniform1i(u.uCampo, 2);
  }
  sala(modo) {
    const gl = this.gl, e = this.e; gl.disable(gl.BLEND); gl.depthMask(false); gl.disable(gl.DEPTH_TEST);
    this.comuns(this.pF, modo); gl.bindVertexArray(this.vazio); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!this.busto || e.surge <= 0) return;
    gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.comuns(this.pB, modo); const u = this.pB.u;
    gl.uniform2f(u.uPose, e.pose[0], e.pose[1]); gl.uniform1f(u.uProj, e.proj); gl.uniform1f(u.uFim, e.fim);
    gl.uniform4fv(u.uPa, e.pesos.subarray(0, 4)); gl.uniform4fv(u.uPb, e.pesos.subarray(4, 8)); gl.uniform1fv(u.uH, this.HT);
    gl.uniform3fv(u.uKc, e.corKey); gl.uniform3fv(u.uDc, e.corCupula); gl.uniform3fv(u.uRc, e.corReb); gl.uniform3fv(u.uLK, e.dK); gl.uniform3fv(u.uLF, e.dF); gl.uniform3fv(u.uLR, e.dR);
    for (const [m, c] of [[this.busto, 0], [this.coque, 1]]) { gl.uniform1f(u.uCoque, c); gl.bindVertexArray(m.va); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); }
    gl.disable(gl.CULL_FACE); gl.bindVertexArray(null);
  }
  desenha(e) {
    const gl = this.gl, W = this.W, H = this.H, G = this.gotas; this.e = e; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, cheia = false, lente = 1;
    for (let i = 0; i < 8; i++) {
      const g = e.gotas[i], x = g[0] * this.px, y = H - g[1] * this.px, r = Math.max(g[2], 0) * this.px; G[3 * i] = x; G[3 * i + 1] = y; G[3 * i + 2] = r;
      if (r > .5) { const k = r * 1.9 + 8; x0 = Math.min(x0, x - k); y0 = Math.min(y0, y - k); x1 = Math.max(x1, x + k); y1 = Math.max(y1, y + k); const q = r * .62 / Math.hypot(Math.max(x, W - x), Math.max(y, H - y)); if (q > 1) cheia = true; lente = Math.min(lente, 2.5 * (1 - q)); }
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1)); const tem = x1 > x0 && y1 > y0;
    gl.viewport(0, 0, W, H);
    if (tem && !cheia) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fA); gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, x1 - x0, y1 - y0); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); this.sala(1);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fA); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fB); gl.blitFramebuffer(x0, y0, x1, y1, x0, y0, x1, y1, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.disable(gl.SCISSOR_TEST);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); this.sala(cheia ? 1 : 0);
    if (tem && !cheia) {
      const P = this.pG; gl.useProgram(P.p); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform4f(P.u.uCx, x0 / W * 2 - 1, y0 / H * 2 - 1, x1 / W * 2 - 1, y1 / H * 2 - 1); gl.uniform3fv(P.u.uG, G); gl.uniform1i(P.u.uCena, 3); gl.uniform2f(P.u.uRes, W, H); gl.uniform1f(P.u.uRef, .17 * lente * lente * (3 - 2 * lente)); /* a refração entra aos poucos quando a gota deixa de cobrir a tela */ gl.uniform1f(P.u.uEsc, this.px);
      gl.bindVertexArray(this.vazio); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null);
    }
  }
};
