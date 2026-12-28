// Utilitários de WebGL2: programa, textura e alvo de desenho.
window.GL = (tela, extra) => {
  const gl = tela.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !window.QUALIDADE, ...extra });
  if (!gl) return null;
  const S = { 5126: "1f", 5124: "1i", 35664: "2fv", 35665: "3fv", 35666: "4fv" };

  const programa = (vert, frag) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const o = gl.createShader(t);
      gl.shaderSource(o, "#version 300 es\nprecision highp float;\n" + s);
      gl.compileShader(o);
      gl.attachShader(p, o);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map(o => gl.getShaderInfoLog(o)).join("\n"));
    }
    const poe = {};
    let unidade = 0;
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) {
      const { name, type } = gl.getActiveUniform(p, i), l = gl.getUniformLocation(p, name);
      if (type === gl.SAMPLER_2D) {
        const u = unidade++;
        poe[name] = t => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t.t || t); gl.uniform1i(l, u); };
      } else poe[name] = v => gl["uniform" + S[type]](l, v);
    }
    // valores que o programa não usa são ignorados
    return v => { gl.useProgram(p); for (const k in v) if (poe[k]) poe[k](v[k]); };
  };

  const ajusta = (mip, repete) => {
    const T = gl.TEXTURE_2D, r = repete ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(T, gl.TEXTURE_WRAP_S, r);
    gl.texParameteri(T, gl.TEXTURE_WRAP_T, r);
    gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) gl.generateMipmap(T);
  };

  // imagem, canvas ou bitmap; alfa multiplicado, para as bordas não clarearem
  const textura = (fonte, { mip = true, dados = false, antes } = {}) => {
    const t = antes ? antes.t : gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !dados);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, dados ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte);
    ajusta(mip);
    return { t, w: fonte.naturalWidth || fonte.width, h: fonte.naturalHeight || fonte.height };
  };

  const alvo = (w, h) => {
    const t = gl.createTexture(), f = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    ajusta(false);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { t, f, w, h, apaga() { gl.deleteTexture(t); gl.deleteFramebuffer(f); } };
  };

  const vazio = gl.createVertexArray();
  const pinta = (dest, n = 4) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, dest ? dest.f : null);
    gl.viewport(0, 0, dest ? dest.w : tela.width, dest ? dest.h : tela.height);
    gl.bindVertexArray(vazio);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, n);
  };
  return { gl, programa, textura, alvo, pinta };
};
