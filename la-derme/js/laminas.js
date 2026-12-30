// Lâminas que giram: cada uma tem frente e verso, espessura de luz e sombra. Coordenadas em px CSS.
window.Laminas = G => {
  const { gl } = G;
  const VERT = `
uniform vec2 uTela,uFuga; uniform vec4 uRet; uniform float uAng,uPersp,uZ,uVert;
out vec2 a;
void main(){
  a=(vec2(gl_VertexID&1,gl_VertexID>>1)-.5)*(1.+2./uRet.zw);
  vec2 l=a*uRet.zw; float c=cos(uAng),s=sin(uAng);
  vec3 q=uVert>.5?vec3(l.x*c,l.y,-l.x*s):vec3(l.x,l.y*c,l.y*s);
  float w=1.-(q.z+uZ)/uPersp;
  vec2 e=(uRet.xy+q.xy-uFuga)/w+uFuga;
  gl_Position=vec4((e/uTela*2.-1.)*vec2(1,-1)*w,0,w);
}`;
  const FRAG = `
in vec2 a; out vec4 o;
uniform vec4 uRet,uUV,uFoto,uFit; uniform vec3 uPainel,uMetal;
uniform float uAng,uVert,uRaio,uFotoR,uCartao,uVerso,uSome;
uniform sampler2D tA;
float caixa(vec2 v,vec2 b,float r){ vec2 q=abs(v)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  vec2 l=a*uRet.zw, b=uRet.zw*.5; float s=sin(uAng), as=abs(s);
  float d=caixa(l,b,min(uRaio,min(b.x,b.y))), al=clamp(.5-d/max(fwidth(d),1e-4),0.,1.);
  vec2 q=a; if(uVerso>.5){ if(uVert>.5) q.x=-q.x; else q.y=-q.y; }
  vec3 c;
  if(uCartao>.5){
    c=uPainel; vec2 m=(q+.5)*uRet.zw-uFoto.xy;
    float df=caixa(m-uFoto.zw*.5,uFoto.zw*.5,min(uFotoR,min(uFoto.z,uFoto.w)*.5)), k=clamp(.5-df/max(fwidth(df),1e-4),0.,1.);
    c=mix(c,texture(tA,(m/uFoto.zw-.5)*uFit.xy+uFit.zw).rgb,k);
  } else c=texture(tA,uUV.xy+(q+.5)*uUV.zw).rgb;
  // luz: a lâmina é levemente curva, então o brilho corre por ela enquanto gira
  float lado=uVerso>.5?-1.:1., ang=uAng+(uVert>.5?q.x*lado:q.y)*.9*as, fi=uVerso>.5?ang-3.14159265:ang;
  float dif=max(cos(fi-.62),0.)/.814, gira=smoothstep(0.,.30,as);
  // sombra quente, nunca cinza; no claro, ganha luz sem estourar
  c*=mix(vec3(1.),mix(vec3(.46,.39,.365),vec3(1.),min(dif,1.)),gira);
  c+=c*(1.-c)*max(dif-1.,0.)*1.9*gira;
  float esp=pow(max(cos(fi-.40),0.),60.)*.20*smoothstep(.08,.5,as); c+=(1.-c)*vec3(1.,.88,.80)*esp;
  float e=uVert>.5?b.x-abs(l.x):b.y-abs(l.y);
  c=mix(c,uMetal*(.55+.7*min(dif,1.1)),(1.-smoothstep(1.,2.2,e))*smoothstep(.12,.5,as)*.85);
  // parada e sem canto redondo, a lâmina encosta na vizinha sem fresta
  al=mix(1.,al,smoothstep(.004,.05,as+uRaio*.1));
  al*=1.-uSome; o=vec4(c*al,al);
}`;
  const SVERT = `
uniform vec2 uTela; uniform vec4 uRet; uniform float uB; out vec2 v;
void main(){ vec2 a=(vec2(gl_VertexID&1,gl_VertexID>>1)-.5)*(uRet.zw+uB*2.); v=a; vec2 e=(uRet.xy+a)/uTela*2.-1.; gl_Position=vec4(e*vec2(1,-1),0,1); }`;
  const SFRAG = `
in vec2 v; out vec4 o; uniform vec4 uRet; uniform float uB,uForca;
void main(){ vec2 h=uRet.zw*.5, s=smoothstep(-uB,uB,h-abs(v)); float k=s.x*s.y*uForca; o=vec4(vec3(.13,.10,.095)*k,k); }`;
  const lamina = G.programa(VERT, FRAG), sombra = G.programa(SVERT, SFRAG);

  const face = (l, cam, f, verso) => {
    lamina({ uTela: cam.tela, uFuga: cam.fuga, uPersp: cam.persp, uRet: [l.x, l.y, l.w, l.h], uAng: l.ang, uZ: l.z || 0, uVert: +l.vert, uRaio: l.raio || 0, uSome: l.some || 0,
      uVerso: +verso, uMetal: cam.metal, tA: f.tex, uCartao: +!!f.foto, uUV: f.uv || [0, 0, 1, 1], uFoto: f.foto || [0, 0, 1, 1], uFit: f.fit || [1, 1, .5, .5], uFotoR: f.raio || 0, uPainel: f.painel || [1, 1, 1] });
    G.pinta(cam.dest || null);
  };
  return {
    desenha(lista, cam) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const l of lista) if (l.sombra > .002) {
        const c = Math.abs(Math.cos(l.ang)), s = Math.abs(Math.sin(l.ang));
        sombra({ uTela: cam.tela, uRet: [l.x + cam.sol[0] * 34 * (.3 + s), l.y + 20 + 18 * s, l.vert ? l.w * c : l.w * .96, l.vert ? l.h * .98 : l.h * c], uB: 26 + 34 * s, uForca: l.sombra });
        G.pinta(cam.dest || null);
      }
      gl.enable(gl.CULL_FACE);
      for (const l of lista) {
        // perto do perfil as duas faces podem aparecer por causa da perspectiva; a placa descarta a que não vê
        const c = Math.cos(l.ang);
        if (c > -.25) { gl.cullFace(gl.FRONT); face(l, cam, l.frente, false); }
        if (c < .25) { gl.cullFace(gl.BACK); face(l, cam, l.verso, true); }
      }
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
    }
  };
};
// recorte "cover" de uma foto numa caixa; foco em 0..1
window.Laminas.cobre = (tw, th, w, h, fx = .5, fy = .5, zoom = 1) => {
  const k = Math.max(w / tw, h / th) * zoom, sx = w / (tw * k), sy = h / (th * k);
  return [sx, sy, sx / 2 + (1 - sx) * fx, sy / 2 + (1 - sy) * fy];
};
