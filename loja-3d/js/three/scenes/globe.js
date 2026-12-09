// CTA — curvatura da Terra à noite: luzes de cidades procedurais,
// atmosfera em azul no limbo e estrelas. Gira devagar.
import * as THREE from 'three';
import { glowSprite } from '../textures.js';
import { mulberry } from '../models/kore.js';

// ruído de valor 3D simples (determinístico) para desenhar "continentes"
function makeNoise(seed = 3) {
  const r = mulberry(seed), P = new Uint8Array(512), perm = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < 512; i++) P[i] = perm[i & 255];
  const h = (x, y, z) => P[(P[(P[x & 255] + y) & 255] + z) & 255] / 255;
  const f = (t) => t * t * (3 - 2 * t);
  const n = (x, y, z) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    const u = f(x - X), v = f(y - Y), w = f(z - Z);
    const l = (a, b, t) => a + (b - a) * t;
    return l(
      l(l(h(X, Y, Z), h(X + 1, Y, Z), u), l(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v),
      l(l(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), l(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w);
  };
  return (x, y, z) => n(x, y, z) * 0.6 + n(x * 2.1, y * 2.1, z * 2.1) * 0.3 + n(x * 4.3, y * 4.3, z * 4.3) * 0.1;
}

export function globeScene(el, { reduced }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  const R = 10;
  const earth = new THREE.Group();
  earth.position.set(0, -R - 0.55, 0);
  earth.rotation.z = 0.12;
  scene.add(earth);

  // superfície escura com brilho fresnel no horizonte
  const surf = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 96), new THREE.ShaderMaterial({
    uniforms: { c1: { value: new THREE.Color(0x05070b) }, c2: { value: new THREE.Color(0x355a8c) } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 c1; uniform vec3 c2; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - max(dot(vN, vV), 0.0), 5.0); gl_FragColor = vec4(c1 + c2*f*1.6, 1.0); }`,
  }));
  earth.add(surf);

  // atmosfera (casca de trás, aditiva)
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.03, 128, 96), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vN; void main(){ float i = pow(clamp(-vN.z * 3.2, 0.0, 1.0), 2.4); gl_FragColor = vec4(vec3(0.3,0.55,1.0)*i*0.9, i); }`,
  }));
  earth.add(atmo);

  // luzes das cidades: pontos só na calota visível
  const noise = makeNoise(9), r = mulberry(17);
  const pts = [], col = [], sz = [];
  const warm = new THREE.Color(0xffc27a), cool = new THREE.Color(0xfff1d6);
  let tries = 0;
  while (pts.length < 3 * 14000 && tries < 400000) {
    tries++;
    const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    const nx = s * Math.cos(th), ny = u, nz = s * Math.sin(th);
    if (ny < 0.55) continue; // só a parte de cima
    const land = noise(nx * 2.2 + 5, ny * 2.2, nz * 2.2);
    if (land < 0.52) continue;
    const city = noise(nx * 16, ny * 16, nz * 16);
    if (r() > (city - 0.35) * 2.2) continue;
    pts.push(nx * R * 1.001, ny * R * 1.001, nz * R * 1.001);
    const c = warm.clone().lerp(cool, r() * 0.6);
    col.push(c.r, c.g, c.b);
    sz.push(0.5 + Math.pow(r(), 3) * 2.5);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('size', new THREE.Float32BufferAttribute(sz, 1));
  const cityMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { map: { value: glowSprite() }, px: { value: 1 } },
    vertexShader: `attribute float size; attribute vec3 color; varying vec3 vC; varying float vF; uniform float px;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*normalize(position)); vF = smoothstep(0.0, 0.35, dot(n, normalize(-mv.xyz)));
        vC = color; gl_PointSize = size * px * (14.0 / -mv.z); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D map; varying vec3 vC; varying float vF;
      void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC * t.a * 1.25 * vF, t.a * vF); }`,
  });
  const cities = new THREE.Points(g, cityMat);
  earth.add(cities);

  // estrelas
  const sp = [], rr = mulberry(4);
  for (let i = 0; i < 900; i++) sp.push((rr() - 0.5) * 120, rr() * 50 - 4, -30 - rr() * 40);
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.4, sizeAttenuation: false, color: 0x9fb0c4, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(stars);

  return {
    el, scene, camera,
    resize(w, h, ) {
      const a = w / h;
      cityMat.uniforms.px.value = Math.min(window.devicePixelRatio, 2);
      camera.fov = a < 1 ? 46 : 32;
    },
    update(dt, t) {
      earth.rotation.y = reduced ? 0.4 : t * 0.012;
      camera.position.set(0, 0.9, 6.2);
      camera.lookAt(0, -0.35, 0);
    },
  };
}
