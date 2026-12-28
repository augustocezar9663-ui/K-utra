/* tintas.js: os programas da GPU. Tudo é calculado em espaço linear e gravado em sRGB. */
window.CEINY = window.CEINY || {};
CEINY.tintas = (() => {
  const comum = `#version 300 es
precision highp float; precision highp int;
#define PI 3.14159265
uniform vec4 uCam;      // giro, distancia, altura, foco
uniform vec2 uDes;      // deslocamento da lente
uniform float uAsp, uPx, uModo, uTraz, uPlano; // tamanho do pixel, mundo (barro ou linhas), nascimento das linhas, base lisa
uniform vec2 uBase;     // faixa da tela onde a peca se dissolve para dar lugar ao texto
uniform vec4 uFaixa;    // bordas das paredes pintadas (giro na parede)
uniform vec3 uCorA, uCorB, uCorC, uTraco, uFundo;
uniform vec3 uLk;       // direcao da luz principal, relativa a camera (x direita, y frente, z cima)
uniform vec4 uPal[4];   // palavra: giro, altura, altura da caixa alta, opacidade
uniform vec4 uRet[4];   // meia largura/meia altura do recorte nitido, em caixas; idem para o campo
uniform sampler2D uLetra, uCampo;
const float R = 14.;
float suave(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);} // vale também com a > b, o que a função pronta não garante
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 srgb(vec3 c){return pow(clamp(c,0.,1.),vec3(1./2.2));}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// ponto da parede circular visto por este pixel: (giro na parede, altura, angulo a partir do centro)
vec3 parede(vec2 ndc){
  vec2 q=vec2((ndc.x-uDes.x)*uAsp,ndc.y-uDes.y)/uCam.w; float D=uCam.y,a=1.+q.x*q.x;
  float t=(D+sqrt(max(D*D-a*(D*D-R*R),0.)))/a; float th=atan(t*q.x,-D+t);
  return vec3(uCam.x-th,uCam.z+t*q.y,th);
}
int qual(float g){int k=0;float m=9.;for(int i=0;i<4;i++){float d=abs(g-uPal[i].x);if(d<m){m=d;k=i;}}return k;}
vec2 caixa(int k,vec3 w){return vec2((uPal[k].x-w.x)*R,w.y-uPal[k].y)/uPal[k].z;}
float letra(int k,vec2 c){vec2 u=c/uRet[k].xy*.5+.5;if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))return 0.;return texture(uLetra,vec2(u.x,(float(k)+1.-u.y)/4.)).r;}
float campo(int k,vec2 c){vec2 u=clamp(c/uRet[k].zw*.5+.5,.004,.996);return texture(uCampo,vec2(u.x,(float(k)+1.-u.y)/4.)).r;}
// gravura: linhas finas que engrossam com a luz e dobram de quantidade quando a camera chega perto
float gravura(float f,float tom,float alvo){
  float px=length(vec2(dFdx(f),dFdy(f)))+1e-6; float e=clamp(-log2(px*alvo*uPx),0.,9.); float i=floor(e),t=suave(.15,.95,e-i);
  float g=f*exp2(i+1.),n=floor(g+.5),d=abs(g-n)*2.; float w=mod(n,2.)>.5?tom*t:tom*mix(1.55,1.,t);
  w=clamp(w*uTraz,0.,.95); float aa=px*exp2(i+1.)*1.6; return mix(suave(w+aa,w-aa,d)*suave(.0,.05,w),w*.6,suave(.6,1.6,aa));
}
vec3 parCor(vec3 w){ // qual parede: barro, cacau, laranja
  float e=.0008; float a=suave(uFaixa.x+e,uFaixa.x-e,w.x),b=suave(uFaixa.y+e,uFaixa.y-e,w.x);
  return mix(mix(uCorA,uCorB,a),uCorC,b);
}
vec3 paredeBarro(vec2 ndc){
  vec3 w=parede(ndc); vec3 c=lin(parCor(w)); int k=qual(w.x); vec2 q=caixa(k,w); float op=uPal[k].w;
  vec2 lz=normalize(vec2(uLk.x,uLk.z)+1e-4); float cov=letra(k,q);
  float s0=campo(k,q),e=.012; vec2 gr=vec2(campo(k,q+vec2(e,0))-campo(k,q-vec2(e,0)),campo(k,q+vec2(0,e))-campo(k,q-vec2(0,e)))/(2.*e);
  float rel=exp(-s0*s0/.001225); float luzR=dot(gr,-lz)*rel;                       // chanfro do baixo-relevo
  float som=suave(-.10,.06,campo(k,q+lz*.07))*(1.-cov);                          // sombra que a letra joga na parede
  float claro=dot(c,vec3(.3,.6,.1));
  vec3 tinta=mix(c+vec3(.10,.075,.055)*(1.+claro),lin(uFundo),.42); tinta=mix(tinta,c*1.55+vec3(.020,.007,.003),suave(.16,.06,claro));
  c=mix(c,tinta,cov*op); c*=1.+(luzR*.30)*op; c*=1.-som*.16*op*(1.-.9*uPlano*suave(-.5,-.96,ndc.y));
  float th=w.z+uLk.x*.10; float al=(w.y+1.2)/4.6,foco=exp(-(th*th/.16+al*al)); c*=mix(mix(.70,1.16,foco),1.,uPlano*max(.55,suave(.1,-.96,ndc.y)));
  c*=1.+(h2(floor(gl_FragCoord.xy))-.5)*.012;
  return c;
}
vec3 paredeLinha(vec2 ndc){
  vec3 w=parede(ndc); int k=qual(w.x); vec2 q=caixa(k,w); float s=campo(k,q),cov=letra(k,q);
  float l=gravura(s*7.,.07+.20*suave(-.8,.0,s),9.);
  vec3 c=mix(lin(uTraco)*.92,lin(uFundo),l*.62*suave(-1.15,-.05,s)); return mix(c,lin(uFundo),cov*.92);
}
`;
  const cheia = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,.9999,1.);}`;
  const fundoF = comum + `
uniform vec2 uRes; out vec4 o;
void main(){vec2 n=gl_FragCoord.xy/uRes*2.-1.;o=vec4(srgb(uModo<.5?paredeBarro(n):paredeLinha(n)),1.);o.rgb+=(h2(gl_FragCoord.xy+.5)-.5)/200.;}`;

  const bustoV = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aA; layout(location=3) in vec4 aB; layout(location=4) in vec3 aG; layout(location=5) in vec2 aS;
uniform vec4 uCam; uniform vec2 uDes; uniform float uAsp,uCoque; uniform vec2 uPose;
out vec3 vR,vP,vN,vG; out vec4 vA,vB; out vec2 vS;
const vec3 PIV=vec3(0.,-.10,-2.45),C=vec3(0.,-.44,-.86),B=vec3(0.,.85552,.51781);
float suave(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);} // vale também com a > b, o que a função pronta não garante
void main(){
  float w=suave(-3.35,-2.05,aP.z); float a=uPose.x*w,b=uPose.y*w,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
  mat3 M=mat3(cb,sb,0.,-sb,cb,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,ca,sa,0.,-sa,ca);
  vec3 g=aG; if(uCoque<.5){vec3 r=aP-C;r-=B*dot(r,B);g=cross(B,r)/max(dot(r,r),.004);}
  vR=aP;vP=M*(aP-PIV)+PIV;vN=M*aN;vG=M*g;vA=aA*aA;vB=aB*aB;vS=aS;
  float c=cos(uCam.x),s=sin(uCam.x); vec3 q=vP-vec3(s*uCam.y,-c*uCam.y,uCam.z); vec3 v=vec3(dot(q.xy,vec2(c,s)),q.z,dot(q.xy,vec2(-s,c)));
  gl_Position=vec4(uCam.w/uAsp*v.x+uDes.x*v.z,uCam.w*v.y+uDes.y*v.z,(v.z-20.)*v.z/8.,v.z);
}`;
  const bustoF = comum + `
in vec3 vR,vP,vN,vG; in vec4 vA,vB; in vec2 vS; out vec4 o;
uniform float uCoque,uProj,uFim; uniform vec2 uRes; uniform vec4 uPa,uPb; uniform vec3 uKc,uDc,uRc,uLK,uLF,uLR; uniform float uH[64];
const vec3 C=vec3(0.,-.44,-.86),B=vec3(0.,.85552,.51781);
float linha(float y){float u=clamp((y+1.6)/2.35*63.,0.,62.999);int i=int(u);return mix(uH[i],uH[i+1],u-float(i));}
float ss(float a,float b,float x){return suave(a,b,x);}
vec2 mecha(float s,float pe){ // sulcos entalhados: altura e derivada; pe = giro coberto por um pixel, para nao cintilar
  float d=1.+.21*cos(3.*s+1.); s+=.07*sin(3.*s+1.); float a=s*13.+.4,b=s*29.+1.3,c=s*61.;
  float x=ss(1.1,.35,pe*13.),y=ss(1.1,.35,pe*29.),z=ss(1.1,.35,pe*61.);
  return vec2(.60*mix(.64,abs(sin(a)),x)+.28*mix(.64,abs(sin(b)),y)+.06*z*sin(c),(.60*13.*x*cos(a)*sign(sin(a))+.28*29.*y*cos(b)*sign(sin(b))+.06*61.*z*cos(c))*d);
}
float relevo(vec3 r,bool cab,float s){ // campo das linhas que seguem o rosto, o pescoco e as costas
  if(cab) return s/(2.*PI)*3.;
  vec3 e=vec3(abs(r.x)-.33,r.y+1.20,(r.z+1.16)*1.35),m=vec3(r.x*.8,r.y+1.38,(r.z+1.74)*1.25); float k=.10;
  float f=-k*log(exp(-length(e)/k)+exp(-(length(m)+.02)/k)+1e-9);
  float n=ss(-1.95,-2.75,r.z),h=ss(-2.95,-3.75,r.z); float c=atan(abs(r.x),-(r.y+.30))*.42+.06*sin(r.z*2.2)+.2;
  return mix(mix(f,c,n),length(vec3(r.x,r.y+.1,r.z+2.7))*.75-.2,h);
}
float caixaLuz(vec3 r,vec3 L,vec2 t,float s){ // reflexo de um softbox retangular
  float c=dot(r,L); if(c<=0.) return 0.; vec3 x=normalize(vec3(-L.y,L.x,0.)),y=cross(L,x); vec2 p=abs(vec2(dot(r,x),dot(r,y))/c);
  return suave(t.x+s,t.x-s,p.x)*suave(t.y+s,t.y-s,p.y);
}
void main(){
  vec2 ndc=gl_FragCoord.xy/uRes*2.-1.; vec3 N=normalize(vN),V=normalize(vec3(sin(uCam.x)*uCam.y,-cos(uCam.x)*uCam.y,uCam.z)-vP);
  float y=vR.y,hl=linha(y),hg=(linha(y+.02)-linha(y-.02))/.04,dh=vR.z<-2.2?-1.:(vR.z-hl)/sqrt(1.+hg*hg);
  bool or=(abs(vR.x)>.80&&vR.z<-.86||abs(vR.x)>.875&&vR.z<-.78)&&y>-.75&&y<-.1; if(or) dh=-1.; if(uCoque>.5) dh=1.;
  float aa=fwidth(dh); float gl=clamp(dh/max(aa,1e-5)+.5,0.,1.); if(or||uCoque>.5||vR.z<-2.2) gl=uCoque;
  vec3 r0=vR-C; float s=uCoque>.5?vS.x:atan(dot(r0,vec3(0.,B.z,-B.y)),r0.x);
  vec2 mh=vec2(0.);
  if(gl>0.){ mh=mecha(uCoque>.5?s+.35*sin(vS.y*3.):s,length(vG)*uCam.y*2./(uCam.w*uRes.y)); vec3 g=vG-N*dot(vG,N);
    float amp=(uCoque>.5?.0046:.0075)*mix(.35,1.,ss(0.,.10,dh)); vec3 bis=vec3(0.); 
    N=normalize(N-g*mh.y*amp*gl*2.2); }
  float kb=dot(vA,uPa)+dot(vB.xy,uPb.xy), cup=vB.z, reb=vB.w*uPb.w*.75; kb*=1.15; float ff=max(uPb.z,0.);
  float ch=uModo;
  vec3 E=uKc*kb*mix(1.,clamp(.35+.9*max(dot(N,uLK),0.),0.,1.3),gl*.75)+uDc*cup*ff+uRc*reb;
  float cav=gl*(1.-ss(.05,.45,mh.x)); E*=1.-cav*.45;
  float X=abs(vR.x),fr=ss(-.70,-.95,y);
  // barro da pele: labios e palpebras levemente mais quentes
  vec3 pele=lin(vec3(.965,.760,.635));
  float lab=ss(1.12,.72,length(vec2(vR.x/.255,(vR.z+1.74)/(vR.z>-1.74?.100:.125))))*ss(-1.05,-1.2,y);
  float arco=-.968+.070*sin(clamp((X-.10)/.52,0.,1.)*PI*.74),esp=mix(.034,.010,ss(.20,.56,X));
  float sob=ss(1.25,.15,abs(vR.z-arco)/esp)*ss(.60,.46,X)*ss(.105,.19,X)*fr;
    pele=mix(pele,lin(vec3(.80,.50,.40)),lab*.30); pele=mix(pele,lin(vec3(.52,.27,.18)),sob*.30);
  float prega=ss(.42,.12,cup)*ss(.25,.12,abs(vR.z+1.15))*fr; pele*=1.-prega*.35;
  vec3 esm=lin(vec3(.355,.135,.070)); vec3 alb=mix(pele,esm,gl);
  float lum=clamp(kb,0.,1.4);
  vec3 sangue=mix(vec3(1.22,.84,.66),vec3(1.),ss(.0,.80,lum)); vec3 col=alb*E*mix(sangue,vec3(1.),gl);
  // reflexos
  vec3 rf=reflect(-V,N); float nv=clamp(dot(N,V),0.,1.),fz=pow(1.-nv,5.); float vis=ss(.02,.30,kb);
  float cx=caixaLuz(rf,uLK,vec2(.15,.55),mix(.26,.045,gl)), cx2=caixaLuz(rf,uLK,vec2(.34,.9),.30), cf=caixaLuz(rf,uLF,vec2(.10,.95),.05), cr=caixaLuz(rf,uLR,vec2(.16,1.1),.10);
  vec3 amb=mix(lin(uCorA)*.12,lin(uCorA)*.50,ss(-.3,.9,rf.z));
  vec3 esp1=(uKc*(cx*mix(1.5,9.,gl)+cx2*mix(.4,1.1,gl))*vis+lin(uCorA)*cf*1.1*cup*gl+uRc*cr*mix(.8,2.4,gl)*cup+amb*cup*.6)*(mix(.030,.050,gl)+fz*mix(.35,.42,gl))*mix(.75,1.7,gl);
  esp1*=mix(1.+lab*1.8,1.,gl)*(1.-cav*.6)*mix(vec3(1.),vec3(1.06,.90,.76),gl); col+=esp1;
  vec3 wc=lin(parCor(parede(ndc))); col+=wc*pow(1.-nv,3.)*.22*cup*(1.-gl*.4);
  float db=(dh-.016)/.010,dob=gl*exp(-db*db); col*=1.+dob*.35*(1.-uCoque);                              // borda do esmalte
  col=col/(1.+.16*col);
  // gravura: a mesma peca desenhada so com linhas de relevo
  float quer=ch; float proj=0.; int k=0; if(uProj>0.){vec3 w=parede(ndc);k=qual(w.x);proj=letra(k,caixa(k,w))*uProj;}
  if(uModo>0.||uProj>0.){ // condição igual para todos os pixels: as derivadas da gravura dependem disso
    float tom=clamp(dot(E,vec3(.35,.5,.15))*mix(1.,.8,gl)+dot(esp1,vec3(.6)),0.,1.3);
    float f=relevo(vR,gl>.5,uCoque>.5?s*2.:s); float l=gravura(f,mix(.08,.46,ss(.10,1.25,tom)),7.);
    vec3 base=mix(lin(uTraco)*.34,lin(uTraco)*1.12,ss(.05,1.15,tom)); base=mix(base,base*.42,gl);
    vec3 gv=mix(base,lin(uFundo),l*mix(1.,.86,gl)); gv+=lin(uFundo)*pow(1.-nv,3.)*.30;
    col=mix(col,gv,max(quer,proj)); col=mix(col,lin(uFundo),quer*proj*.92);
  }
  // a base se dissolve antes do corte da malha, em qualquer angulo
  float corte=mix(mix(-3.88,-4.45,ss(-.7,0.,y)),-5.35,ss(0.,.85,y)); float al=ss(.28,.28+uFim,vR.z-corte)*ss(2.70,2.15,X)*ss(uBase.x,uBase.y,ndc.y);
  o=vec4((srgb(col)+(h2(gl_FragCoord.xy+.25)-.5)/200.)*al,al);
}`;

  const gotaV = `#version 300 es
uniform vec4 uCx; // recorte em ndc
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(mix(uCx.xy,uCx.zw,p),0.,1.);}`;
  const gotaF = `#version 300 es
precision highp float;
uniform vec3 uG[8]; uniform sampler2D uCena; uniform vec2 uRes; uniform float uRef,uEsc; out vec4 o;
float suave(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);} // vale também com a > b, o que a função pronta não garante
void main(){
  vec2 p=gl_FragCoord.xy,g=vec2(0.); float F=1e-9,rr=0.;
  for(int i=0;i<8;i++){vec2 d=p-uG[i].xy; float r2=uG[i].z*uG[i].z,q=1./(dot(d,d)+1.),f=r2*r2*q*q; F+=f; g-=4.*f*q*d; rr=max(rr,uG[i].z);}
  float s=1.-pow(F,-.25); vec2 dir=length(g)>0.?normalize(g):vec2(0.); float aa=fwidth(s)*.9+1e-5; float m=suave(-aa,aa,s);
  float som=suave(-.26,.02,s-.09*dot(dir,vec2(.45,-.8)))*.20;
  if(m<=0.&&som<=0.) discard;
  float t=clamp(s,0.,1.),b=pow(1.-t,3.2); float R=min(rr,420.*uEsc); vec2 off=dir*b*R*uRef;
  vec2 u=(p+off)/uRes; vec2 cr=dir*b*b*R*uRef*.03/uRes;
  vec3 c=vec3(texture(uCena,u-cr).r,texture(uCena,u).g,texture(uCena,u+cr).b);
  vec3 n=normalize(vec3(-dir*pow(1.-t,1.7),.72));
  float jan=suave(.955,.985,dot(n,normalize(vec3(-.56,.62,.55))))*suave(.02,.10,t);
  float ret=suave(.90,.99,dot(n,normalize(vec3(.60,-.58,.55))))*.35;
  c*=1.-.34*pow(1.-t,5.); c+=vec3(1.,.93,.85)*(jan*.85+ret*.5)+vec3(1.,.80,.62)*pow(1.-t,14.)*.35;
  o=vec4(mix(vec3(.23,.08,.04)*som,c,m),m+(1.-m)*som);
}`;
  return { cheia, fundoF, bustoV, bustoF, gotaV, gotaF };
})();
