/* Desenho da mesa em WebGL2, sem biblioteca.
   Aqui só se desenha: quem manda na câmera, nas bolas e na mira é cena.js.
   Feltro, tabelas e madeira são malha; as bolas são esferas exatas calculadas por pixel. */
import { R, CACAPAS } from './mesa-fisica.js';
import { BOLAS, MU, MV, FORA, malha, taco, fibras, numeros } from './mesa-malha.js';
import { V_MESA, F_MESA, V_BOLA, F_BOLA, V_TACO, F_TACO, V_GIZ, F_GIZ } from './mesa-shaders.js';

/* ---------- câmera ---------- */
/* pose: { az, el, dist, alvo, fov, sx, sy }; devolve matriz, eixos, tela() (mesa para px) e pano() (px para mesa) */
export function camera(pose, larg, alt) {
  const { az, el, dist, alvo, fov, sx = 0, sy = 0 } = pose;
  const ce = Math.cos(el);
  const f = [Math.cos(az) * ce, Math.sin(az) * ce, -Math.sin(el)];
  const d = [Math.sin(az), -Math.cos(az), 0];
  const c = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]];
  const o = alvo.map((x, i) => x - f[i] * dist);
  const k = 1 / Math.tan(fov / 2);
  const kx = k * alt / larg;
  const pe = 0.05;
  const lo = 12;
  const za = (lo + pe) / (lo - pe);
  const zb = (-2 * lo * pe) / (lo - pe);
  const dot = (a) => a[0] * o[0] + a[1] * o[1] + a[2] * o[2];
  const m = new Float32Array(16);
  for (let i = 0; i < 3; i++) {
    m[i * 4] = d[i] * kx + f[i] * sx;
    m[i * 4 + 1] = c[i] * k + f[i] * sy;
    m[i * 4 + 2] = f[i] * za;
    m[i * 4 + 3] = f[i];
  }
  m[12] = -dot(d) * kx - dot(f) * sx;
  m[13] = -dot(c) * k - dot(f) * sy;
  m[14] = -dot(f) * za + zb;
  m[15] = -dot(f);
  const tela = (x, y, z = 0) => {
    const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return {
      x: ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5) * larg,
      y: (0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5) * alt,
      w,
      esc: (k * alt) / 2 / w, // pixels por unidade nessa profundidade
    };
  };
  /* o contrário: ponto da tela (px) levado ao plano da altura z */
  const pano = (px, py, z = 0) => {
    const a = ((px / larg) * 2 - 1 - sx) / kx;
    const b = (1 - (py / alt) * 2 - sy) / k;
    const r = f.map((v, i) => v + d[i] * a + c[i] * b);
    const t = (z - o[2]) / r[2];
    return [o[0] + r[0] * t, o[1] + r[1] * t];
  };
  return { m, o, f, d, c, tela, pano, frente: [Math.cos(az), Math.sin(az)] };
}

/* Afasta e desloca a câmera até os pontos caberem no retângulo (em px). `so: 'altura'` ignora a largura. */
export function enquadrar(pose, pontos, ret, larg, alt, so) {
  const p = { ...pose, sx: 0, sy: 0 };
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < 14; i++) {
    const cam = camera(p, larg, alt);
    const t = pontos.map((q) => cam.tela(...q));
    const xs = t.map((q) => q.x);
    const ys = t.map((q) => q.y);
    const w = Math.max(...xs) - Math.min(...xs);
    const h = Math.max(...ys) - Math.min(...ys);
    const e = so === 'altura' ? h / (ret.y1 - ret.y0) : Math.max(w / (ret.x1 - ret.x0), h / (ret.y1 - ret.y0));
    p.dist *= e;
    cx = (Math.max(...xs) + Math.min(...xs)) / 2;
    cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  }
  p.sx = ((ret.x0 + ret.x1) / 2 - cx) / larg * 2;
  p.sy = -((ret.y0 + ret.y1) / 2 - cy) / alt * 2;
  return p;
}

/* os oito cantos da moldura, para enquadrar */
export const CANTOS = [-1, 1].flatMap((a) => [-1, 1].map((b) => [a * (MU + FORA * 0.86), b * (MV + FORA * 0.86), 0.09]));

/* ---------- desenhista ---------- */
export function criarMesa(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const par = gl.getExtension('KHR_parallel_shader_compile');
  const progs = {};
  const compilar = (nome, vs, fs) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([tipo, src]) => {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
      p.partes = [...(p.partes || []), s];
    });
    gl.linkProgram(p);
    progs[nome] = p;
  };
  compilar('mesa', V_MESA, F_MESA);
  compilar('bola', V_BOLA, F_BOLA);
  compilar('taco', V_TACO, F_TACO);
  compilar('giz', V_GIZ, F_GIZ);

  const buf = (dados, attrs, passo) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW);
    let o = 0;
    attrs.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, passo * 4, o * 4); o += n; });
    return { vao, n: dados.length / passo };
  };
  const mMesa = buf(malha(), [3, 3, 3], 9);
  const mTaco = buf(taco(), [3, 2], 5);
  const mQuad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [2], 2);

  const tex = (u, enviar) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + u);
    gl.bindTexture(gl.TEXTURE_2D, t);
    enviar();
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const an = gl.getExtension('EXT_texture_filter_anisotropic');
    if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  };
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  tex(0, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, fibras()));
  const enviarNumeros = () => tex(1, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, numeros()));
  enviarNumeros();

  let u = null;
  const uniformes = () => {
    u = {};
    for (const [nome, p] of Object.entries(progs)) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || p.partes.map((s) => gl.getShaderInfoLog(s)).join('\n'));
      u[nome] = new Proxy({}, { get: (c, k) => (k in c ? c[k] : (c[k] = gl.getUniformLocation(p, k))) });
    }
  };
  /* espera a compilação sem travar a página, quando o navegador deixa */
  const pronta = new Promise((ok, falha) => {
    const ver = () => {
      if (par && !Object.values(progs).every((p) => gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR))) { setTimeout(ver, 16); return; }
      try { uniformes(); ok(); } catch (e) { falha(e); }
    };
    ver();
  });

  const lista = new Float32Array(28);
  const cacapas = new Float32Array(CACAPAS.flatMap(([a, b]) => [a, b, 0, 0]));

  function desenhar({ cam, bolas, luz = 1, merg = 0, alvo = [-1, 0], tacada = null, giz = [], opacas = 1, linhas = 1 }) {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    lista.fill(0);
    bolas.forEach((b, i) => { if (b.r > 0 && !b.caindo) lista.set([b.x, b.y, b.z, b.r], i * 4); });
    const comum = (nome) => {
      gl.useProgram(progs[nome]);
      const q = u[nome];
      gl.uniformMatrix4fv(q.uVP, false, cam.m);
      gl.uniform3fv(q.uCam, cam.o);
      gl.uniform2fv(q.uFrente, cam.frente);
      gl.uniform1f(q.uLuz, luz);
      gl.uniform1f(q.uMerg, merg);
      gl.uniform4fv(q.uB, lista);
      return q;
    };

    let q = comum('mesa');
    gl.uniform1i(q.uFibra, 0);
    gl.uniform4fv(q.uCaca, cacapas);
    gl.uniform2fv(q.uAlvo, alvo);
    gl.uniform1f(q.uLinhas, linhas);
    gl.uniform1f(q.uTacoA, tacada ? tacada.a : 0);
    if (tacada) gl.uniform4f(q.uTaco, tacada.o[0], tacada.o[1], tacada.o[0] - tacada.d[0] * 1.4, tacada.o[1] - tacada.d[1] * 1.4);
    gl.bindVertexArray(mMesa.vao);
    gl.drawArrays(gl.TRIANGLES, 0, mMesa.n);

    if (giz.length) {
      gl.useProgram(progs.giz);
      q = u.giz;
      gl.uniformMatrix4fv(q.uVP, false, cam.m);
      gl.bindVertexArray(mQuad.vao);
      gl.depthMask(false);
      giz.forEach((g) => {
        gl.uniform4fv(q.uAB, g.ab);
        gl.uniform1f(q.uLarg, g.larg);
        gl.uniform3fv(q.uModo, g.modo);
        gl.uniform4fv(q.uCorG, g.cor);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
      gl.depthMask(true);
    }

    q = comum('bola');
    gl.uniform1i(q.uNum, 1);
    gl.uniform3fv(q.uDir, cam.d);
    gl.uniform3fv(q.uCima, cam.c);
    gl.bindVertexArray(mQuad.vao);
    const dist = (b) => (b.x - cam.o[0]) * cam.f[0] + (b.y - cam.o[1]) * cam.f[1] + (b.z - cam.o[2]) * cam.f[2];
    bolas.map((b, i) => [b, i]).filter(([b]) => b.r > 0).sort((a, b) => dist(b[0]) - dist(a[0])).forEach(([b, i]) => {
      const tipo = i ? BOLAS[i - 1] : null;
      gl.uniform4f(q.uC, b.x, b.y, b.z, b.r);
      gl.uniformMatrix3fv(q.uGiro, true, b.giro);
      gl.uniform3fv(q.uCor, tipo ? tipo.cor : [1, 1, 1]);
      gl.uniform4f(q.uTipo, tipo ? (tipo.listra ? 2 : 1) : 0, i - 1, 0, opacas);
      gl.uniform3f(q.uFuro, b.caindo ? CACAPAS[b.cacapa][0] : 0, b.caindo ? CACAPAS[b.cacapa][1] : 0, b.caindo ? 1 : 0);
      if (b.caindo) gl.disable(gl.DEPTH_TEST); else gl.enable(gl.DEPTH_TEST);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    gl.enable(gl.DEPTH_TEST);

    if (tacada && tacada.a > 0.01) {
      q = comum('taco');
      const [du, dv] = tacada.d;
      const s = 0.055; // inclinação do taco
      gl.uniform3f(q.uO, tacada.o[0], tacada.o[1], R * 1.02);
      gl.uniform3f(q.uX, -du, -dv, s);
      gl.uniform3f(q.uY, -dv, du, 0);
      gl.uniform3f(q.uZ, du * s, dv * s, 1);
      gl.uniform1f(q.uA, tacada.a);
      gl.bindVertexArray(mTaco.vao);
      gl.drawArrays(gl.TRIANGLES, 0, mTaco.n);
    }
  }

  return { gl, pronta, desenhar, enviarNumeros };
}
