/* Living pearl satin. The cloth behind the site (assets/img/cetim*.webp) is redrawn in WebGL from
   the same recipe, so at the top of the page it paints the same pixels as the image underneath.
   On scroll its folds slide, their waviness travels, the cloth rises a little slower than the page
   and the light swings round to where the scroll-lit image has it; when the scroll stops the
   cloth settles. A touch anywhere sends a ring through the cloth, as a fingertip would, and
   so does a print or a seal landing on it. It only draws while it moves. The image stays as the fallback: no WebGL, reduced motion, a lost
   context, print. Where the cloth cannot be drawn, .is-flat lets CSS cross-fade a second image,
   lit from the other side, on scroll. */
(() => {
  'use strict';
  const ground = document.querySelector('.ground');
  if (!ground) return;
  const flat = (on) => ground.classList.toggle('is-flat', on);
  if (typeof WebGLRenderingContext === 'undefined') { flat(true); return; }

  // Fourier modes of the three noise fields of each image (warp u, warp v, fine relief), on the
  // image's periodic grid: k cycles across its width, l down its height. Generated with the images.
  const SATIN = {
    land: { W: 2400, H: 1600, angle: 28, f: [
      { m: 0.002041, c: [0,0,999,0,1,0,-81,190,-1,1,-148,-43,0,1,59,137,2,1,36,104,2,0,-63,-84,1,1,-61,-55,-2,1,33,-11,3,0,-6,-13,-1,2,6,9,1,2,6,5,3,1,6,0,0,2,-5,1,-2,2,-1,1,2,2,1,1,4,0,0,-1,-3,1,0,0,-3,2,0,0] },
      { m: 0.0011812, c: [0,0,-999,0,1,0,-310,322,0,1,60,-354,-1,1,111,-43,1,1,-97,3,2,0,-54,-51,-2,1,17,2,2,1,6,13,0,2,-6,2,3,0,-3,0,1,2,-2,-2,-3,1,2,-2,-1,2,-1,-2,3,1,1,1,-2,2,0,1,2,2,0,-1,4,0,0,0,3,2,0,0] },
      { m: 0.00033243, c: [-3,1,-276,492,-1,2,517,-137,5,0,-290,158,1,2,-355,-353,1,3,112,304,0,3,113,293,-4,2,-267,67,4,0,-18,322,2,2,-177,-309,-1,1,-694,-145,-4,1,27,271,2,3,-213,-81,2,0,553,83,-3,2,220,-128,4,1,-118,-208,1,0,73,999,5,2,-48,152,3,1,-94,-252,1,1,-482,-85,4,2,105,127,4,3,93,-90,3,0,161,199,0,4,-128,3,-5,3,-83,74,-2,4,82,84,5,1,-31,-133,5,3,88,-51,3,2,-139,76,6,1,-64,-86,0,1,428,-29,-6,1,95,-35,-3,4,88,20,-1,4,97,0,-2,3,95,72,1,4,-89,23,2,5,-55,43,-2,2,145,42,-5,2,71,60,0,2,-29,-173,2,4,-76,-19,-6,3,60,26,-5,1,-56,-76,-1,5,-1,63,0,5,-62,-8,-1,3,-71,72,2,1,-143,113,7,1,42,-42,-4,3,65,-6,7,2,-48,-14,6,2,-15,-55,-2,5,-37,-31,-6,2,0,-55,6,0,48,-34,-3,5,17,-38,-2,1,119,51,7,0,-17,36,1,5,-35,7,-3,3,-25,-42,3,3,40,19,9,0,-17,18] },
    ] },
    port: { W: 1200, H: 2000, angle: 62, f: [
      { m: 0.00047267, c: [0,1,92,-999,1,0,489,-276,1,1,122,-424,1,2,-421,-24,1,3,-285,159,0,2,300,79,0,3,-261,34,2,0,-105,231,-1,1,26,238,2,1,-171,152,-1,3,23,-222,-1,2,-15,154,-2,1,-80,-79,0,0,-90,0,2,2,-20,-56,-2,3,-24,-36,-2,2,40,-10,2,3,-32,2,1,4,-1,-24,-1,4,22,-7,0,4,-12,9,0,5,-14,-4,-3,1,5,-13,3,0,11,-7,-2,4,7,-9,-3,2,9,-2,2,4,0,-9,-1,5,1,7,1,5,-1,-7,3,1,-4,-2] },
      { m: 0.00048098, c: [0,1,999,257,1,0,-300,-613,-1,2,-449,-137,0,3,-303,-59,0,2,-261,-67,1,1,-232,-127,-1,3,-136,201,-1,1,207,75,0,0,-188,0,1,2,166,86,2,0,-36,97,2,1,43,69,-2,1,-52,47,-2,2,-12,-52,1,3,22,38,0,4,29,-26,2,2,-30,10,1,4,-27,-6,2,3,15,0,-1,4,-7,13,2,4,-10,-10,-2,4,8,10,-2,3,13,-1,3,1,6,-10,0,5,10,0,-3,1,-1,-6,3,2,4,-1,1,5,1,-4,-3,2,-1,-3,3,0,1,3] },
      { m: 0.00023588, c: [1,6,-508,346,3,2,-328,-614,5,4,307,-201,-3,2,-344,501,3,4,240,437,-3,6,377,-67,3,1,66,551,3,6,333,-132,-2,5,433,11,-4,2,239,-283,-2,6,-265,239,-3,7,60,-276,1,2,-471,-712,3,3,21,-371,1,4,262,-410,2,1,-566,-189,4,1,203,203,-2,3,371,-216,-3,5,-227,-125,-5,1,73,-197,4,5,-205,-13,4,4,-16,-213,-3,1,314,22,-5,3,177,-28,-1,5,274,-124,-1,2,-223,-565,-2,11,123,56,4,8,37,141,0,3,-198,460,0,8,157,102,2,2,364,75,-2,7,-12,182,-1,8,-125,-117,2,6,25,-200,-1,3,-400,-24,0,2,675,125,-5,2,75,141,0,7,117,-154,-4,5,143,70,-3,8,-135,16,4,3,-169,-41,-4,7,-127,29,5,3,-127,-63,2,4,-227,34,5,2,-128,56,-4,4,-20,149,-5,8,-97,-27,-3,4,-122,132,4,0,131,112,-4,3,129,-79,2,3,180,162,-2,10,103,-6,-2,4,-19,-203,4,2,-82,128,-6,4,88,-42,4,9,-54,-76,0,1,217,-999,3,5,-124,74,-1,7,73,-121,2,9,106,6,1,9,8,-110,-5,5,95,-43,-1,10,-58,79,-1,4,183,136,1,7,124,-58,2,5,163,-20,0,11,27,82,6,2,81,46,-5,6,81,-41,-3,9,37,-83,3,9,56,68,-6,1,3,-90,-3,3,54,144,1,5,-15,165,1,10,57,-65,2,7,2,110,3,0,-79,-148,4,6,72,57,-4,6,-59,66,6,4,40,-60,6,0,26,73,-1,12,41,48,1,0,41,-461,1,3,52,-213,-1,11,-19,-65,5,1,-36,-76,1,1,-121,-322,2,0,45,-195,-5,7,-33,51,6,5,-40,-43,3,11,-11,53,-4,1,30,90,3,10,57,-1,3,7,67,28,-3,11,-10,-51,0,12,-50,-5,-1,6,-86,43,2,8,-56,-36,-4,9,18,-49,-2,2,147,-11] },
    ] },
  };
  const LIGHT = [-0.45, -0.55, 0.70];
  const TEX = 128;
  const TAU = Math.PI * 2;

  // motion: cycles per 1000px scrolled
  const FOLD = [0.10, -0.15, 0.22, 0.075];   // each fold family slides at its own pace
  const WAVE = [0.04, -0.055, 0.03];         // the folds' waviness travels along them
  const DRIFT = 0.1;                         // the cloth rises at a tenth of the scroll
  const SWAY = [0.24, 2600];                 // the light sways ±0.24 rad over a 2600px period
  const RIPPLE = 0.22;                       // a quick scroll ruffles the folds a little more
  const OMEGA = 7;                           // critically damped follow, settled ~0.6s after the scroll
  // a touch: a ring that runs out at SPEED css px/s, loses its lift with time constant FADE s and
  // is gone after LIFE s; LIFT is the tilt it gives the cloth at the start
  const SPEED = 560, FADE = 0.55, LIFE = 1.7, LIFT = 0.34, RINGS = 4;

  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;
uniform sampler2D uA,uB;
uniform vec4 uSA,uSB,uMap,uGeo,uPhi,uPsi,uMisc;
uniform vec3 uL,uH;
uniform vec4 uRing[4];
const float TAU=6.28318530718;
const vec3 DARK=vec3(124.,116.,132.),MID=vec3(253.,247.,247.),SHEEN=vec3(36.,20.,24.),HI=vec3(26.,22.,22.);
float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
  vec2 f=gl_FragCoord.xy;
  float x=f.x*uMap.x+uMap.y, y=f.y*uMap.z+uMap.w, yc=y+uGeo.w;
  vec2 st=vec2(x,yc*uGeo.z);
  vec4 a=(texture2D(uA,st)*2.-1.)*uSA, b=(texture2D(uB,st)*2.-1.)*uSB;
  float c=uGeo.x, s=uGeo.y, u=x+a.x, v=yc+a.y;
  float d=u*c+v*s, e=-u*s+v*c;
  float dx=c*(1.+a.z)+s*b.x, dy=c*a.w+s*(1.+b.y), ex=-s*(1.+a.z)+c*b.x, ey=-s*a.w+c*(1.+b.y);
  float w=uPsi.w;
  float b1=TAU*fract(.55*e+uPsi.x), a1=TAU*fract(1.5*d+.30*w*sin(b1)+uPhi.x);
  float b2=TAU*fract(.45*e+.190986+uPsi.y), a2=TAU*fract(3.1*d+.42*w*sin(b2)+.111408+uPhi.y);
  float a3=TAU*fract(5.3*d-.30*e+.334225+uPhi.z);
  float b4=TAU*fract(.38*e+uPsi.z), a4=TAU*fract(1.15*d+.5*w*sin(b4)+uPhi.w);
  float k1=.6*cos(a1), k2=.28*cos(a2), k3=.1*cos(a3), s4=sin(a4), s8=s4*s4; s8*=s8; s8*=s8;
  float k4=3.06*s8*sign(s4)*cos(a4);
  float hd=TAU*(1.5*k1+3.1*k2+5.3*k3+1.15*k4);
  float he=TAU*(k1*.30*w*cos(b1)*TAU*.55+k2*.42*w*cos(b2)*TAU*.45-.30*k3+k4*.5*w*cos(b4)*TAU*.38);
  float hx=hd*dx+he*ex+b.z, hy=hd*dy+he*ey+b.w;
  vec2 tilt=vec2(-.03*hx,-.03*hy);
  for(int i=0;i<4;i++){
    vec4 P=uRing[i];
    if(P.w>0.){
      vec2 dv=f-P.xy;
      float rr=length(dv)+1e-3, q=(rr-P.z)/(uMisc.z+uMisc.w*P.z);
      tilt+=P.w*exp(-q*q)*sin(3.*q)*vec2(-dv.x,dv.y)/rr;
    }
  }
  vec3 n=normalize(vec3(tilt,1.));
  float dif=max(dot(n,uL),0.), nh=max(dot(n,uH),1e-6);
  // a soft floor on the light: however the folds move, no shadow gets too dark for the text on it
  dif=.5*(dif+.24+sqrt((dif-.24)*(dif-.24)+.0144));
  vec3 base=mix(DARK,MID,pow(dif,.9));
  vec3 spec=SHEEN*(.5*pow(nh,26.))+HI*(.22*pow(nh,140.));
  float r=min(length(vec2(x-.5,y-uMisc.x))/.75,1.);
  float vig=1.-.06*r*r;
  vec3 col=(base+spec)*vig;
  col*=1.+.0208*(hash(f)*2.-1.);
  gl_FragColor=vec4((col-.5)/255.,1.);
}`;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const landscape = matchMedia('(min-aspect-ratio: 1/1)');
  let live = null;
  const start = () => { if (!live && !reduce.matches) { live = create(); flat(!live); } };
  const stop = () => { if (live) { live.destroy(); live = null; } };
  if (reduce.addEventListener) reduce.addEventListener('change', () => (reduce.matches ? stop() : start()));
  const later = (fn, timeout = 1200) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout }) : setTimeout(fn, 200));
  // the folds of a cloth are worked out once, in short idle slices, so starting it never holds the page
  const grid = {};
  const prepare = () => {
    if (live || reduce.matches) return;
    const o = landscape.matches ? 'land' : 'port', S = SATIN[o], fields = [];
    const slice = () => {
      if (fields.length < S.f.length) fields.push(field(S.f[fields.length], S.W / S.H));
      else { grid[o] = grid[o] || grids(fields); later(start, 400); return; }
      later(slice, 400);
    };
    slice();
  };
  // the opening choreography plays first: the satin's one-off start (shader compile, first frame)
  // waits until the animations running at load have finished, so it never stalls them
  const afterEntrance = () => {
    const running = document.getAnimations ? document.getAnimations().filter((a) => a.timeline === document.timeline && a.effect && isFinite(a.effect.getComputedTiming().endTime)) : [];
    Promise.race([Promise.all(running.map((a) => a.finished.catch(() => null))), new Promise((r) => setTimeout(r, 4000))]).then(() => later(prepare));
  };
  if (document.readyState === 'complete') afterEntrance();
  else addEventListener('load', afterEntrance, { once: true });

  const angles = (v) => { const n = Math.hypot(v[0], v[1], v[2]); return [Math.atan2(v[1], v[0]), Math.asin(v[2] / n)]; };

  // one field on a TEX x TEX grid at texel centres: value, d/dx, d/dy in image widths
  function field(F, aspect) {
    const N = TEX, rows = new Map(), c = F.c;
    for (let i = 0; i < c.length; i += 4) {
      const k = c[i], l = c[i + 1], m = (k || l ? 2 : 1) * F.m, re = c[i + 2] * m, im = c[i + 3] * m;
      let g = rows.get(l);
      if (!g) rows.set(l, (g = [new Float64Array(N), new Float64Array(N), new Float64Array(N), new Float64Array(N)]));
      for (let j = 0; j < N; j++) {
        const ph = (TAU * k * (j + 0.5)) / N, cs = Math.cos(ph), sn = Math.sin(ph);
        const pr = re * cs - im * sn, pi = re * sn + im * cs;
        g[0][j] += pr; g[1][j] += pi; g[2][j] -= pi * TAU * k; g[3][j] += pr * TAU * k;
      }
    }
    const v = new Float32Array(N * N), fx = new Float32Array(N * N), fy = new Float32Array(N * N);
    rows.forEach((g, l) => {
      for (let row = 0; row < N; row++) {
        const ph = (TAU * l * (row + 0.5)) / N, er = Math.cos(ph), ei = Math.sin(ph), o = row * N, ky = TAU * l * aspect;
        for (let j = 0; j < N; j++) {
          v[o + j] += g[0][j] * er - g[1][j] * ei;
          fx[o + j] += g[2][j] * er - g[3][j] * ei;
          fy[o + j] -= (g[0][j] * ei + g[1][j] * er) * ky;
        }
      }
    });
    return [v, fx, fy];
  }
  function pack(chans) {
    const N = TEX * TEX, scales = chans.map((a) => { let m = 1e-9; for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(a[i])); return m; });
    const u8 = new Uint8Array(N * 4);
    for (let i = 0; i < N; i++) for (let ch = 0; ch < 4; ch++) u8[i * 4 + ch] = Math.round((chans[ch][i] / scales[ch] + 1) * 127.5);
    return { u8, scales };
  }
  function grids([[n1, n1x, n1y], [n2, n2x, n2y], [, nfx, nfy]]) {
    const k = (a, s) => { for (let i = 0; i < a.length; i++) a[i] *= s; return a; };
    return [pack([k(n1, 0.07), k(n2, 0.07), k(n1x, 0.07), k(n1y, 0.07)]), pack([k(n2x, 0.07), k(n2y, 0.07), k(nfx, 0.03), k(nfy, 0.03)])];
  }

  function create() {
    const canvas = document.createElement('canvas');
    const opts = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' };
    const gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
    if (!gl) return null;
    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    if (!hp || !hp.precision || gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS) < 16) return null;

    const tex = {};
    let prog = null, U = {};
    const rings = [], ring = new Float32Array(16);
    let BW = 0, BH = 0, CW = 0, CH = 0, orient = 'land';
    let budget = matchMedia('(pointer: coarse)').matches ? 1.1e6 : 2.2e6;
    let x = scrollY, vel = 0, raf = 0, last = 0, lost = false, gone = false, shown = false, waiting = false;
    const gaps = [];

    function setup() {
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
      prog = gl.createProgram();
      gl.attachShader(prog, vs); gl.attachShader(prog, fs);
      gl.bindAttribLocation(prog, 0, 'p');
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      gl.useProgram(prog);
      ['uA', 'uB', 'uSA', 'uSB', 'uMap', 'uGeo', 'uPhi', 'uPsi', 'uMisc', 'uL', 'uH', 'uRing'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
      gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      for (const key in tex) delete tex[key];
      return true;
    }
    function textures(o) {
      if (tex[o]) return tex[o];
      const S = SATIN[o], g = grid[o] || (grid[o] = grids(S.f.map((F) => field(F, S.W / S.H))));
      tex[o] = g.map((t) => {
        const id = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, id);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TEX, TEX, 0, gl.RGBA, gl.UNSIGNED_BYTE, t.u8);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        return { id, scales: t.scales };
      });
      return tex[o];
    }
    function measure() {
      BW = ground.clientWidth; BH = ground.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const fit = Math.min(1, Math.sqrt(budget / Math.max(1, BW * BH * dpr * dpr)));
      CW = Math.max(1, Math.round(BW * dpr * fit)); CH = Math.max(1, Math.round(BH * dpr * fit));
      if (canvas.width !== CW) canvas.width = CW;
      if (canvas.height !== CH) canvas.height = CH;
      orient = landscape.matches ? 'land' : 'port';
    }
    function draw() {
      if (lost) return;
      const S = SATIN[orient], t = textures(orient);
      const sc = Math.max(BW / S.W, BH / S.H), unit = sc * S.W;
      const offx = (BW - S.W * sc) / 2, offy = (BH - S.H * sc) / 2;
      const kx = BW / CW, ky = BH / CH;
      gl.viewport(0, 0, CW, CH);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t[0].id);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t[1].id);
      gl.uniform4fv(U.uSA, t[0].scales); gl.uniform4fv(U.uSB, t[1].scales);
      gl.uniform4f(U.uMap, kx / unit, (-offx / sc - 0.5) / S.W, -ky / unit, (BH - offy) / unit - 0.5 / S.W);
      const th = (S.angle * Math.PI) / 180, fr = (v) => v - Math.floor(v), p = x / 1000;
      gl.uniform4f(U.uGeo, Math.cos(th), Math.sin(th), S.W / S.H, (DRIFT * x) / unit);
      gl.uniform4f(U.uPhi, fr(FOLD[0] * p), fr(FOLD[1] * p), fr(FOLD[2] * p), fr(FOLD[3] * p));
      gl.uniform4f(U.uPsi, fr(WAVE[0] * p), fr(WAVE[1] * p), fr(WAVE[2] * p), 1 + RIPPLE * Math.tanh(Math.abs(vel) / 1500));
      // the light sways around where it sits in the image, so the folds keep catching it
      const [az0, el] = angles(LIGHT), az = az0 + SWAY[0] * Math.sin((TAU * x) / SWAY[1]);
      const L = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
      const hn = Math.hypot(L[0], L[1], L[2] + 1);
      gl.uniform3f(U.uL, L[0], L[1], L[2]);
      gl.uniform3f(U.uH, L[0] / hn, L[1] / hn, (L[2] + 1) / hn);
      gl.uniform4f(U.uMisc, (0.5 * S.H) / S.W, 0, 30 / kx, 0.1);
      // the rings: centre and radius in canvas pixels (y up), and the tilt they give the cloth
      const now = performance.now();
      for (let i = 0; i < RINGS; i++) {
        const g = rings[i];
        if (!g) { ring.set([0, 0, 0, 0], i * 4); continue; }
        const age = (now - g.t0) / 1000, R = SPEED * age;
        const lift = (LIFT * g.force * Math.exp(-age / FADE) * Math.min(1, age / 0.06)) / Math.sqrt(1 + R / 160);
        ring.set([g.x / kx, (BH - g.y) / ky, R / kx, lift], i * 4);
      }
      gl.uniform4fv(U.uRing, ring);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function tick(now) {
      raf = 0;
      const gap = last ? now - last : 16.7;
      last = now;
      const target = scrollY;
      if (Math.abs(target - x) > 2000) x = target - Math.sign(target - x) * 2000;
      let dt = Math.min(gap, 50) / 1000;
      while (dt > 0) {
        const h = Math.min(dt, 1 / 120);
        vel += (OMEGA * OMEGA * (target - x) - 2 * OMEGA * vel) * h;
        x += vel * h;
        dt -= h;
      }
      const settled = Math.abs(target - x) < 1.5 && Math.abs(vel) < 15;   // the rest of the tail is sub-pixel
      if (settled) { x = target; vel = 0; }
      for (let i = rings.length - 1; i >= 0; i--) if (now - rings[i].t0 > LIFE * 1000) rings.splice(i, 1);
      const done = settled && !rings.length;
      // a device that cannot keep up gets fewer pixels, and the still image if even that is too slow
      if (gaps.push(gap) >= 30) {
        const median = gaps.splice(0).sort((a, b) => a - b)[15];
        if (median > 22) {
          if (CW * CH <= 0.36e6) { stop(); flat(true); return; }
          budget = CW * CH * 0.6;
          measure();
        }
      }
      draw();
      if (done) { last = 0; gaps.length = 0; } else raf = requestAnimationFrame(tick);
    }
    const wake = () => {
      if (waiting) show();
      if (!raf && !lost && !gone) raf = requestAnimationFrame(tick);
    };
    const refit = () => { if (lost || gone) return; measure(); draw(); };
    const touch = (px, py, force) => {
      if (!shown || lost || gone || document.querySelector('dialog[open]')) return;
      rings.push({ x: px, y: py, force, t0: performance.now() });
      if (rings.length > RINGS) rings.shift();
      if (!raf) raf = requestAnimationFrame(tick);
    };
    // a finger anywhere on the page, or a print or seal that site.js drops on the cloth
    const poke = (e) => { if (!(e.button > 0)) touch(e.clientX, e.clientY, 1); };
    const landed = (e) => touch(e.detail.x, e.detail.y, e.detail.force);

    if (!setup()) { const lc = gl.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); return null; }
    measure();
    ground.appendChild(canvas);
    draw();
    function show() {
      if (shown || lost || gone) return;
      shown = true; waiting = false;
      canvas.classList.add('is-on');
      const lit = () => { if (shown && !gone && !lost) ground.classList.add('is-live'); };
      canvas.addEventListener('transitionend', lit, { once: true });
      setTimeout(lit, 1000);
    }
    // at the top the canvas is the image, so it takes over unseen; further down the page its cloth
    // sits differently from the image, so it waits for the visitor's first scroll to take over
    const reveal = () => {
      if (Math.abs(scrollY) < 8) requestAnimationFrame(() => requestAnimationFrame(show));
      else waiting = true;
    };
    reveal();

    addEventListener('scroll', wake, { passive: true });
    addEventListener('pointerdown', poke, { passive: true });
    document.addEventListener('cetim:onda', landed);
    const ro = new ResizeObserver(refit);
    ro.observe(ground);
    landscape.addEventListener && landscape.addEventListener('change', refit);
    canvas.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault(); lost = true; shown = false; waiting = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0; last = 0;
      ground.classList.remove('is-live'); canvas.classList.remove('is-on');
      flat(true);
    });
    canvas.addEventListener('webglcontextrestored', () => {
      lost = false;
      if (!setup()) return;
      flat(false);
      x = scrollY; vel = 0;
      measure(); draw(); reveal();
    });

    return {
      destroy() {
        gone = true;
        if (raf) cancelAnimationFrame(raf);
        removeEventListener('scroll', wake);
        removeEventListener('pointerdown', poke);
        document.removeEventListener('cetim:onda', landed);
        ro.disconnect();
        if (landscape.removeEventListener) landscape.removeEventListener('change', refit);
        ground.classList.remove('is-live');
        canvas.classList.remove('is-on');
        setTimeout(() => {
          canvas.remove();
          const lc = gl.getExtension('WEBGL_lose_context');
          if (lc) lc.loseContext();
        }, 900);
      },
    };
  }
})();
