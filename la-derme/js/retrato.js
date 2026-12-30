// O retrato e a parede sob a luz de uma janela. A luz é projetada em cima da profundidade do rosto,
// por isso as faixas dobram no nariz e no queixo, e a pessoa faz sombra na parede.
window.Retrato = {
  VERT: `
uniform vec2 uR;
out vec2 p;
void main(){ vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1); p=vec2(a.x,1.-a.y)*uR; gl_Position=vec4(a*2.-1.,0,1); }`,

  FRAG: `
in vec2 p;
out vec4 o;
uniform vec2 uR,uS;            // tamanho do quadro; inclinação da luz (deslocamento por unidade de altura)
uniform vec4 uM,uJan,uFol;     // retângulo da pessoa; janela: centro, escala, torção; folha (na janela): centro, tamanho, giro
uniform vec3 uLuz,uAmb,uPagina,uVeu;  // véu: onde começa, onde termina, força
uniform float uAbre,uT,uTexto,uBase,uPasso,uSanca;
uniform sampler2D tCor,tRel,tFolha,tTexto;

float faixa(float x,float a,float b,float s){ return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x)); }
float ruido(vec2 v){ return fract(52.9829189*fract(dot(v,vec2(.06711056,.00583715)))); }
float acaso(vec2 v){ return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453); }
float grao(vec2 v){ vec2 i=floor(v),f=v-i; f*=f*(3.-2.*f);
  return mix(mix(acaso(i),acaso(i+vec2(1,0)),f.x),mix(acaso(i+vec2(0,1)),acaso(i+1.),f.x),f.y); }

// o desenho da luz no plano da janela: três vãos inclinados, a persiana e a sombra de um galho de cacaueiro
// z: 0 na parede; na pessoa, quanto da persiana e da folha aparece (o rosto recebe só os vãos largos)
float janela(vec2 q,vec2 z){
  q=(q-uJan.xy)/uJan.z;
  float y=q.y, s=.026+.034*clamp(y+.6,0.,1.4), x=q.x-uJan.w*y;
  float v=faixa(x,-.92,-.60,s)+faixa(x,-.47,-.15,s)+faixa(x,-.02,.80,s);
  if(v<.002) return 0.;
  v*=faixa(y,-1.25,1.35,.12);
  // lâminas da persiana: fecham conforme uAbre
  float f=fract(y*uPasso), m=min(f,1.-f)*2., ab=uAbre*1.3+z.x;
  v*=smoothstep(1.-ab-.20,1.-ab+.20,m+.001);
  vec2 c=(q-uFol.xy)/uFol.z;
  float g=uFol.w+sin(uT*.9+c.x*1.7)*.030+sin(uT*.53+c.y*2.3)*.026;
  c=mat2(cos(g),-sin(g),sin(g),cos(g))*c+vec2(.5);
  c+=vec2(sin(uT*1.3+c.y*9.),cos(uT*1.1+c.x*8.))*.0030;
  float l=(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.)?textureLod(tFolha,c,1.8).r:0.;
  return v*(1.-l*.82*z.y);
}
// à noite: a sanca, luz quente que desce do teto como na sala de massagem da clínica
float sanca(vec2 q){ vec2 k=(q-vec2(uR.x*.62,-uBase*.10))/vec2(max(uR.x*.62,uBase*.66),uBase*.92); return 1.15*exp(-dot(k,k)*1.2); }
float luzEm(vec2 q,vec2 z){ return mix(janela(q,z),sanca(q),uSanca); }
vec2 naPessoa(vec2 v){ return (v-uM.xy)/uM.zw; }
bool fora(vec2 u){ return u.x<=0.||u.x>=1.||u.y<=0.||u.y>1.; }
float beira(vec2 u){ return smoothstep(0.,.07,u.x)*smoothstep(1.,.93,u.x)*smoothstep(0.,.07,u.y); }
float altura(vec2 u,float lod){ return fora(u)?0.:textureLod(tRel,vec2((clamp(u.x,.004,.996)+2.)/3.,u.y),lod).r; }

void main(){
  float Z0=uM.w*.15, ZE=uM.w*.30;                 // distância até a parede e volume da pessoa, em px
  vec2 u=naPessoa(p), n0=p/uR;
  float r=ruido(gl_FragCoord.xy);

  // parede: clara do lado da janela, um pouco mais quente longe dela
  vec3 par=mix(vec3(.945,.896,.874),vec3(.882,.806,.776),smoothstep(-.1,1.05,n0.x*.75+(1.-n0.y)*.35));
  par*=1.+(grao(p*.009)-.5)*.022+(grao(p*.11)-.5)*.010;
  float J=luzEm(p,vec2(0,1)), som=0.;
  for(int i=0;i<6;i++){
    float t=(float(i)+.25+.5*r)/6.; vec2 k=naPessoa(p+uS*(Z0*.6+t*ZE*.95));
    som+=fora(k)?0.:textureLod(tCor,k,3.8+t*1.9).a*beira(k);
  }
  som=smoothstep(.02,.98,som/6.);
  float perto=fora(u)?0.:textureLod(tCor,u,6.).a*beira(u);
  vec3 cor=par*(uAmb*1.095*(1.-.13*perto)+uLuz*J*(1.-som));

  // pessoa
  vec4 c=fora(u)?vec4(0):texture(tCor,u);
  if(c.a>.003){
    float x=clamp(u.x,.004,.996);
    vec2 nn=vec2(textureLod(tRel,vec2(x/3.,u.y),0.).r,textureLod(tRel,vec2((x+1.)/3.,u.y),0.).r)*2.-1.;
    vec3 n=normalize(vec3(nn,sqrt(max(.04,1.-dot(nn,nn)))));
    float d=altura(u,0.), z=Z0+d*ZE;
    vec3 L=normalize(vec3(uS,1.));
    float nl=clamp(dot(n,L)/L.z,0.,1.55);
    // sombra do próprio rosto: caminha em direção à luz sobre a profundidade
    float so=0.;
    for(int i=1;i<=9;i++){
      float t=(float(i)-r)/9.; t*=t; float dz=t*ZE*.95;
      vec2 k=naPessoa(p+uS*dz); if(fora(k)) break;
      float a=textureLod(tCor,k,1.).a; if(a<.5) continue;
      so=max(so,(Z0+altura(k,1.)*ZE-(z+dz)-ZE*.014)/(ZE*(.05+.12*t)));
    }
    vec2 pele=vec2(.24*smoothstep(.45,.78,uAbre),mix(.12,1.,smoothstep(.56,.70,u.y)));
    float F=luzEm(p+uS*z*(1.-uSanca),pele)*(1.-clamp(so,0.,1.)), lit=F*nl;
    vec3 a=c.rgb/c.a;
    // passagem de luz pela pele: a borda da sombra esquenta
    float borda=smoothstep(0.,.35,lit)*(1.-smoothstep(.35,.95,lit));
    vec3 pes=a*(uAmb*vec3(1.012,1.,.988)*(.90+.10*nl)+mix(uLuz,vec3(dot(uLuz,vec3(.34))),.45)*lit*1.24);
    pes*=1.+borda*vec3(.045,-.008,-.030);
    vec3 h=normalize(L+vec3(0,0,1)); pes+=uLuz*F*pow(max(dot(n,h),0.),26.)*.06*dot(a,vec3(.34));
    cor=mix(cor,pes,c.a);
  }
  // no celular o texto de apoio fica sobre a base da foto: a parede sobe como um véu
  cor=mix(cor,par*uAmb*1.095,smoothstep(uVeu.x,uVeu.y,p.y)*uVeu.z);
  // ombro macio nos claros; na pessoa, medido no canal mais alto, para a pele clarear sem amarelar
  vec3 e=max(cor-.80,0.), s1=min(cor,.80)+.20*(1.-exp(-e/.20));
  float M=max(cor.r,max(cor.g,cor.b)), k1=M>.80?(.80+.20*(1.-exp(-(M-.80)/.20)))/M:1.;
  cor=mix(s1,cor*k1,.72*c.a);
  cor=mix(cor,uPagina,smoothstep(uBase-.5,uBase+.5,p.y));
  if(uTexto>0.){ vec4 t=texture(tTexto,n0); cor=cor*(1.-t.a*uTexto)+t.rgb*uTexto; }
  o=vec4(cor+(r-.5)/255.,1.);
}`
};
