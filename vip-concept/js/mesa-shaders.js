/* Shaders da mesa (GLSL ES 3.00): pano com sombra das bolas, laca com ouro, caçapas fundas,
   bolas calculadas por pixel com reflexo umas das outras, taco e riscos de giz. */
import { L, W, BOCA } from './mesa-fisica.js';
import { MU, MV } from './mesa-malha.js';

const COMUM = `#version 300 es
precision highp float;
uniform vec3 uCam; uniform vec2 uFrente; uniform float uLuz, uMerg; uniform vec4 uB[7];
const vec3 PANO = vec3(.385, .0075, .0135);
const vec3 LAMP = vec3(1., .86, .64);
const float H = 1.25;
vec3 tom(vec3 c) { c *= 1.12; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
/* luminária comprida pendurada sobre o meio da mesa */
float clarao(vec2 p) { float a = max(abs(p.x) - .5, 0.); float d = a * a + p.y * p.y; float k = 1. / (1. + d * 2.7); return k * k * 1.12; }
/* quanto as bolas tapam da luz num ponto do pano */
float oculta(vec2 p) {
  float s = 1.;
  for (int i = 0; i < 7; i++) {
    vec4 b = uB[i];
    if (b.w <= 0.) continue;
    vec2 d = p - b.xy;
    float k = dot(d, d) / (b.w * b.w);
    float q = 1. / (1. + k);
    s *= 1. - .97 * q * sqrt(q);
    vec2 e = d - b.xy * vec2(.05, .12) ;
    s *= 1. - .42 * smoothstep(3.4, .2, dot(e, e) / (b.w * b.w));
  }
  return s;
}
/* o que se vê refletido: lâmpadas, parede acesa atrás do cliente, sala escura e o próprio pano */
vec3 ambiente(vec3 p, vec3 d, float k) {
  float fr = dot(d.xy, uFrente);
  vec3 c = vec3(.008, .006, .0045) + vec3(.30, .19, .08) * uLuz * exp(-pow((d.z - .12) * 3.2, 2.)) * smoothstep(-.1, 1., fr) * .26;
  if (d.z > .015) {
    vec2 q = p.xy + d.xy * ((H - p.z) / d.z);
    float g = .012 + k * 1.3; /* k: o quanto a superfície espalha o reflexo */
    float ay = smoothstep(.19 + g, .19 - g, abs(q.y));
    float x = abs(q.x);
    float ax = smoothstep(.20 + g, .20 - g, x) + smoothstep(.20 + g, .20 - g, abs(x - .50));
    c += LAMP * uLuz * ay * min(ax, 1.) * mix(17., 5., min(k * 3., 1.));
  } else if (d.z < -.015) {
    vec2 q = p.xy - d.xy * (p.z / d.z);
    float dentro = step(abs(q.x), .95) * step(abs(q.y), .55);
    c = mix(vec3(.004), PANO * clarao(q) * uLuz * oculta(q) * 1.1, dentro);
  }
  return c;
}
`;

export const V_MESA = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aE;
uniform mat4 uVP; out vec3 vP; out vec3 vN; out float vD; flat out float vM;
void main() { vP = aP; vN = aN; vD = aE.x; vM = aE.z; gl_Position = uVP * vec4(aP, 1.); }`;

export const F_MESA = `${COMUM}
in vec3 vP; in vec3 vN; in float vD; flat in float vM; out vec4 cor;
uniform sampler2D uFibra; uniform vec4 uTaco; uniform float uTacoA; uniform vec2 uAlvo; uniform vec4 uCaca[6]; uniform float uLinhas;
const float BOCA = ${BOCA.toFixed(4)};
/* dentro da caçapa: segue o olhar até a parede do buraco; quanto mais fundo, mais preto */
vec3 buraco(vec3 p, vec3 rd, vec2 q, float brilho) {
  float a = max(dot(rd.xy, rd.xy), 1e-5), b = dot(q, rd.xy), c = dot(q, q) - BOCA * BOCA;
  float t = (-b + sqrt(max(b * b - a * c, 0.))) / a;
  float z = p.z + rd.z * t;
  vec2 n = -(q + rd.xy * t) / BOCA;
  vec3 couro = vec3(.12, .05, .026) * (.35 + .65 * clamp(dot(n, normalize(p.xy + 1e-4)) * -.5 + .5, 0., 1.));
  return (couro * uLuz * clarao(p.xy) + vec3(.8, .40, .08) * brilho * .16) * exp(min(z - .09, 0.) * 15.) * step(-.3, z);
}
void main() {
  vec3 rd = normalize(vP - uCam), n = normalize(vN);
  vec2 p = vP.xy;
  float px = length(fwidth(p)) * .75;
  float dc = 9., alvo = 0.; vec2 qc = vec2(0.);
  for (int i = 0; i < 6; i++) { vec2 q = p - uCaca[i].xy; float d = length(q); if (d < dc) { dc = d; qc = q; alvo = abs(float(i) - uAlvo.x) < .5 ? uAlvo.y : 0.; } }
  vec3 c;
  float luz = uLuz * clarao(p);
  if (vM < 1.5) {
    float f1 = texture(uFibra, p * 5.2).r - .5, f2 = texture(uFibra, p * .9 + .37).r - .5;
    vec3 base = PANO * (1. + f1 * .5 + f2 * .3);
    float s = 1.;
    if (vM < .5) {
      s = oculta(p);
      vec2 e = vec2(${MU.toFixed(3)}, ${MV.toFixed(3)}) - abs(p); /* a tabela faz sombra no pano */
      s *= mix(.34, 1., smoothstep(-.012, .085, min(e.x, e.y)));
      if (uTacoA > 0.) { vec2 ba = uTaco.zw - uTaco.xy, pa = p - uTaco.xy; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); s *= 1. - .5 * uTacoA * smoothstep(.03 + h * .05, .0, length(pa - ba * h - vec2(0., -.012 - .02 * h))); }
      /* linha de saída e meia-lua, como na mesa de verdade */
      float li = smoothstep(px + .0022, .0008, abs(p.x + .36)) * step(abs(p.y), .44);
      float ml = smoothstep(px + .0022, .0008, abs(length(p - vec2(-.36, 0.)) - .13)) * step(p.x, -.36);
      base = mix(base, vec3(.62, .30, .18), max(li, ml) * .34 * uLinhas);
    }
    float lado = vM < .5 ? 1. : .42 + .72 * max(n.z, 0.);
    c = base * LAMP * luz * s * lado * 1.02;
    float veludo = pow(1. - max(dot(n, -rd), 0.), 3.5);
    c += vec3(.30, .030, .03) * veludo * luz * s * .26;
    c += PANO * .012;
  } else {
    /* laca preta com filete e losangos de ouro */
    vec3 r = reflect(rd, n);
    float fr = .045 + .955 * pow(1. - max(dot(n, -rd), 0.), 5.);
    vec3 brilho = ambiente(vP, r, .34); /* lâmpada espalhada na laca, sem recorte */
    c = vec3(.0055, .0045, .004) + vec3(.012, .009, .006) * luz * max(n.z, 0.) + brilho / (1. + brilho.r * .3) * fr * .34;
    vec2 a = abs(p);
    float topo = step(.9, n.z), fora = vD;
    float com = a.y > ${MV.toFixed(3)} && a.x < ${(MU + 0.01).toFixed(3)} ? p.x / ${(L / 8).toFixed(4)} : p.y / ${(W / 4).toFixed(4)};
    float passo = a.y > ${MV.toFixed(3)} && a.x < ${(MU + 0.01).toFixed(3)} ? ${(L / 8).toFixed(4)} : ${(W / 4).toFixed(4)};
    float quina = step(${MU.toFixed(3)}, a.x) * step(${MV.toFixed(3)}, a.y);
    float lo = abs(fract(com + .5) - .5) * passo / .013 + abs(fora - .128) / .023;
    float aa = px / .013;
    float ouro = topo * (1. - quina) * smoothstep(1. + aa, 1. - aa, lo) * step(BOCA + .06, dc);
    ouro = max(ouro, topo * smoothstep(.0022 + px, .0022 - px * .5, abs(fora - .072)));
    ouro = max(ouro, step(vP.z, .045) * step(.03, vP.z) * step(.2, fora));
    float anel = smoothstep(BOCA + .019 + px, BOCA + .019 - px, dc) * step(.05, fora);
    float acende = alvo * anel;
    ouro = max(ouro, anel);
    vec3 nb = normalize(n + vec3(qc / max(dc, 1e-3), 0.) * anel * (dc - BOCA - .0095) * 58.);
    vec3 metal = vec3(1., .70, .27) * (min(ambiente(vP, reflect(rd, nb), .22), vec3(2.2)) * .5 + vec3(.52, .44, .34) * luz * max(nb.z, .12));
    c = mix(c, metal + vec3(1., .60, .16) * acende * .8, ouro);
  }
  c += vec3(1., .5, .12) * alvo * exp(-max(dc - BOCA, 0.) * 17.) * (vM < 1.5 ? .22 : .10 * max(n.z, 0.));
  float fu = smoothstep(BOCA + px, BOCA - px, dc);
  c = mix(c, buraco(vP, rd, qc, alvo), fu);
  vec3 o = tom(c);
  o = mix(o, vec3(.6392, .0667, .1059), uMerg);
  cor = vec4(o, 1.);
}`;

export const V_BOLA = `#version 300 es
layout(location=0) in vec2 aQ; uniform mat4 uVP; uniform vec3 uDir, uCima; uniform vec4 uC; out vec3 vP;
void main() { vP = uC.xyz + (uDir * aQ.x + uCima * aQ.y) * uC.w * 1.35; gl_Position = uVP * vec4(vP, 1.); }`;

export const F_BOLA = `${COMUM}
in vec3 vP; out vec4 cor;
uniform vec4 uC; uniform mat3 uGiro; uniform vec3 uCor; uniform vec4 uTipo; uniform sampler2D uNum; uniform vec3 uFuro;
const vec3 MARFIM = vec3(.80, .72, .56);
void main() {
  vec3 rd = normalize(vP - uCam), oc = uCam - uC.xyz;
  float r = uC.w, b = dot(oc, rd), m = sqrt(max(dot(oc, oc) - b * b, 0.));
  float aa = fwidth(m), alfa = smoothstep(r + aa * .5, r - aa * .5, m);
  if (alfa <= 0.) discard;
  vec3 P = uCam + rd * (-b - sqrt(max(r * r - m * m, 0.)));
  if (uFuro.z > .5) { /* caindo: a borda do buraco tapa a bola */
    vec3 a = uCam + rd * (-uCam.z / rd.z), t = uCam + rd * ((.094 - uCam.z) / rd.z);
    vec2 d = abs(t.xy) - vec2(${MU.toFixed(3)}, ${MV.toFixed(3)});
    if (P.z < 0. && distance(a.xy, uFuro.xy) > ${BOCA.toFixed(4)}) discard;
    if (P.z < .094 && max(d.x, d.y) > .056 && distance(t.xy, uFuro.xy) > ${BOCA.toFixed(4)}) discard;
  }
  vec3 n = (P - uC.xyz) / r, l = n * uGiro; /* n visto pela bola girada */
  /* uTipo: 0 branca, 1 lisa, 2 listrada; célula do número */
  vec3 alb = MARFIM;
  float fw = fwidth(l.z) + 1e-4;
  if (uTipo.x > .5) {
    float faixa = uTipo.x > 1.5 ? smoothstep(.56 + fw, .56 - fw, abs(l.z)) : 1.;
    alb = mix(MARFIM, uCor, faixa);
    vec2 q = vec2(l.x > 0. ? l.y : -l.y, l.z);
    float d = length(q), g = fwidth(d);
    alb = mix(alb, MARFIM, smoothstep(.47 + g, .47 - g, d));
    vec2 uv = q / .47 * .5 + .5;
    float dig = texture(uNum, vec2((uTipo.y + clamp(uv.x, .02, .98)) / 8., 1. - uv.y)).r * step(d, .47);
    alb = mix(alb, vec3(.012), dig);
  } else {
    float d = length(l.yz), g = fwidth(d); /* a branca leva um pingo de ouro, para o giro aparecer */
    alb = mix(alb, vec3(.62, .33, .06), smoothstep(.13 + g, .13 - g, d));
  }
  float luz = uLuz * clarao(P.xy), oc2 = 1.;
  for (int i = 0; i < 7; i++) {
    vec3 d = uB[i].xyz - P; float q = dot(d, d);
    if (uB[i].w <= 0. || dot(uB[i].xyz - uC.xyz, uB[i].xyz - uC.xyz) < 1e-5) continue;
    oc2 *= 1. - .9 * max(dot(n, d) / sqrt(q), 0.) * min(uB[i].w * uB[i].w / q, 1.);
  }
  float ci = pow(n.z * .5 + .5, 1.7);
  vec3 c = alb * LAMP * luz * ci * 1.32 * oc2;
  c += alb * vec3(.5, .035, .03) * luz * max(.45 - .55 * n.z, 0.) * smoothstep(-.02, .06, P.z) * .75;
  c += alb * vec3(.10, .065, .03) * uLuz * max(dot(n.xy, uFrente), 0.) * .5;
  vec3 v = reflect(rd, n);
  float fr = .04 + .96 * pow(1. - max(dot(n, -rd), 0.), 5.);
  vec3 ref = ambiente(P, v, .04);
  for (int i = 0; i < 7; i++) { /* as outras bolas aparecem no reflexo */
    if (uB[i].w <= 0. || dot(uB[i].xyz - uC.xyz, uB[i].xyz - uC.xyz) < 1e-5) continue;
    vec3 o = P - uB[i].xyz; float h = dot(o, v), k = h * h - dot(o, o) + uB[i].w * uB[i].w;
    if (k > 0. && h < 0.) { vec3 q = (o + v * (-h - sqrt(k))) / uB[i].w; ref = vec3(.22, .16, .10) * luz * pow(q.z * .5 + .5, 2.); }
  }
  c += ref * fr * mix(.55, 1., oc2);
  c *= smoothstep(-.16, .01, P.z + r * .4);
  cor = vec4(tom(c), 1.) * alfa * uTipo.w;
}`;

export const V_TACO = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec2 aN; uniform mat4 uVP; uniform vec3 uO, uX, uY, uZ; out vec3 vP; out vec3 vN; out float vS;
void main() { vP = uO + uX * aP.x + uY * aP.y + uZ * aP.z; vN = uY * aN.x + uZ * aN.y; vS = aP.x; gl_Position = uVP * vec4(vP, 1.); }`;
export const F_TACO = `${COMUM}
in vec3 vP; in vec3 vN; in float vS; out vec4 cor; uniform float uA;
void main() {
  vec3 n = normalize(vN), rd = normalize(vP - uCam);
  vec3 alb = vS < .012 ? vec3(.03, .10, .22) : vS < .04 ? vec3(.80, .74, .62) : vS < .8 ? vec3(.56, .32, .13) * (1. + .10 * sin(vS * 210. + n.x * 9.)) : vec3(.012, .010, .009);
  float ouro = step(.8, vS) * (step(vS, .815) + step(.86, vS) * step(vS, .868) + step(1.3, vS) * step(vS, 1.34));
  float luz = uLuz * clarao(vP.xy);
  vec3 r = reflect(rd, n);
  float fr = .05 + .95 * pow(1. - max(dot(n, -rd), 0.), 5.);
  vec3 c = alb * LAMP * luz * pow(n.z * .5 + .5, 1.5) * 1.6 + ambiente(vP, r, .06) * fr;
  c = mix(c, vec3(1., .70, .27) * (ambiente(vP, r, .14) * .6 + .22 * luz), min(ouro, 1.));
  cor = vec4(mix(tom(c), vec3(.6392, .0667, .1059), uMerg), 1.) * uA;
}`;

/* riscos de giz no pano: linha pontilhada, anel e feixe de ouro */
export const V_GIZ = `#version 300 es
layout(location=0) in vec2 aQ; uniform mat4 uVP; uniform vec4 uAB; uniform float uLarg; out vec2 vQ; out float vL;
void main() { vec2 d = uAB.zw - uAB.xy; float l = max(length(d), 1e-4); d /= l; vec2 n = vec2(-d.y, d.x); float s = aQ.x * .5 + .5;
  vec2 p = uAB.xy + d * s * l + n * aQ.y * uLarg; vQ = vec2(s * l, aQ.y); vL = l; gl_Position = uVP * vec4(p, .0025, 1.); }`;
export const F_GIZ = `#version 300 es
precision highp float; in vec2 vQ; in float vL; out vec4 cor; uniform vec4 uCorG; uniform vec3 uModo;
void main() {
  float a;
  if (uModo.x < .5) { float s = mod(vQ.x - uModo.z, .042) - .021; float d = length(vec2(s, vQ.y * uModo.y)) ; float g = fwidth(d); a = smoothstep(.0062 + g, .0062 - g, d) * smoothstep(0., .03, vQ.x) * smoothstep(0., .02, vL - vQ.x); }
  else if (uModo.x < 1.5) { vec2 q = vec2(vQ.x / vL * 2. - 1., vQ.y); float d = length(q), g = fwidth(d); a = smoothstep(uModo.y + g, uModo.y - g, abs(d - (1. - uModo.y * 1.5))); }
  else { a = (1. - abs(vQ.y)) * (1. - abs(vQ.y)) * smoothstep(0., .05, vQ.x) * smoothstep(0., .04, vL - vQ.x); }
  a *= uCorG.a; cor = vec4(uCorG.rgb * a, a);
}`;
