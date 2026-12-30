// Faixa de destaques: a mesma persiana da abertura troca uma foto pela outra. Arrastar gira as lâminas.
window.Faixa = raiz => {
  const tela = raiz.querySelector("canvas"), slides = [...raiz.querySelectorAll(".slide")], G = GL(tela);
  if (!G) return null;
  const { gl } = G, L = Laminas(G), lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = x => x * x * x * (x * (x * 6 - 15) + 10);
  const FRAG = `
in vec2 p; out vec4 o;
uniform vec2 uR; uniform vec4 uFit,uCaixa; uniform vec3 uFundo; uniform float uLado,uL,uT; uniform sampler2D tA;
float faixa(float x,float a,float b,float s){ return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x)); }
void main(){
  vec2 n=p/uR, m=clamp((p-uCaixa.xy)/uCaixa.zw,0.,1.);
  vec3 c=texture(tA,(m-.5)*uFit.xy+uFit.zw).rgb;
  // a luz da janela anda devagar por cima da foto e do texto
  vec2 q=(p-uR*vec2(.5+uL*.22,.5))/uR.y; float x=q.x-(q.y*-.42)+sin(uT*.21)*.05, s=.035;
  float v=faixa(x,-.98,-.62,s)+faixa(x,-.50,-.20,s)+faixa(x,-.06,.62,s);
  float f=fract(q.y*7.5), k=min(f,1.-f)*2.; v*=smoothstep(-.12,.30,k);
  c*=mix(vec3(.93,.915,.905),vec3(1.075,1.055,1.02),v);
  float g=uLado>.5?1.-smoothstep(.27,.60,n.x):smoothstep(.34,.60,n.y);
  vec3 fundo=uFundo*mix(vec3(.985),vec3(1.045,1.04,1.03),v);
  o=vec4(min(mix(c,fundo,g),vec3(1.)),1.);
}`;
  const quadro = G.programa(Retrato.VERT, FRAG), fotos = slides.map(() => null);
  const est = { de: 0, para: 0, v: 0, sentido: 1, mx: 0, luz: 0, t: 0 };
  let W = 0, H = 0, D = 1, vert = true, alvos = null;
  const carrega = () => Promise.all(slides.map((s, i) => { const im = s.querySelector("img"); im.loading = "eager"; return im.decode().then(() => { fotos[i] = G.textura(im); }); }));
  const mede = () => {
    const o = raiz.getBoundingClientRect(); W = raiz.clientWidth; H = raiz.clientHeight; if (!W || !o.height) return;
    D = Math.min(devicePixelRatio || 1, W < 760 ? 2 : 1.5); tela.width = Math.round(W * D); tela.height = Math.round(H * D); vert = W > H * 1.1;
    alvos?.forEach(a => a.apaga()); alvos = [G.alvo(tela.width, tela.height), G.alvo(tela.width, tela.height)];
  };
  const pinta = (i, dest) => {
    const f = fotos[i], fx = +(slides[i].dataset.fx || .5), fy = +(slides[i].dataset.fy || .5), cx = vert ? [W * .26, 0, W * .74, H] : [0, 0, W, H * .66];
    quadro({ uR: [W, H], uCaixa: cx, uFit: Laminas.cobre(f.w, f.h, cx[2], cx[3], fx, fy), uFundo: [.930, .872, .846], uLado: +vert, uL: est.luz, uT: est.t, tA: f });
    G.pinta(dest);
  };
  const desenha = () => {
    if (!W || !fotos[est.de] || gl.isContextLost()) return;
    if (est.v <= 0 || est.v >= 1 || !fotos[est.para]) return pinta(est.v >= 1 ? est.para : est.de, null);
    pinta(est.de, alvos[0]); pinta(est.para, alvos[1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(.17, .163, .155, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    const N = vert ? 9 : 7, A = .085, lista = [], lw = vert ? W / N : W, lh = vert ? H : H / N;
    for (let i = 0; i < N; i++) {
      const k = est.sentido > 0 ? i : N - 1 - i, t = suave(lim(est.v * (1 + (N - 1) * A) - k * A));
      lista.push({ x: vert ? lw * (i + .5) : W / 2, y: vert ? H / 2 : lh * (i + .5), w: lw + 1, h: lh + 1, ang: Math.PI * t * est.sentido, vert, z: 0, sombra: 0,
        frente: { tex: alvos[0], uv: vert ? [i / N, 1, 1 / N, -1] : [0, 1 - i / N, 1, -1 / N] }, verso: { tex: alvos[1], uv: vert ? [i / N, 1, 1 / N, -1] : [0, 1 - i / N, 1, -1 / N] } });
    }
    L.desenha(lista, { tela: [W, H], fuga: [W / 2, H / 2], persp: Math.max(W, H) * 1.4, metal: [.80, .60, .52], sol: [0, 0] });
  };
  return { est, carrega, mede, desenha, tela, slides, get vertical() { return vert; } };
};
