// Cenas pequenas: ondas do cartão do hero, fumaça do painel lateral e
// o close de vidro do painel "Precisão em cada detalhe".
import * as THREE from 'three';
import { glassShell, materials, rbox, mesh, studioLights } from '../materials.js';
import { glowSprite } from '../textures.js';
import { mulberry } from '../models/kore.js';

export function waveScene(el) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 30);
  const geo = new THREE.PlaneGeometry(5, 3.2, 180, 110);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { t: { value: 0 } },
    vertexShader: `uniform float t; varying float vH; varying vec3 vP;
      float h(vec2 p){ return 0.55*exp(-dot(p-vec2(0.2,-0.2),p-vec2(0.2,-0.2))*0.9) * (0.8+0.2*sin(t*0.7))
        + 0.22*sin(p.x*2.2+t*0.6)*cos(p.y*2.6-t*0.4) + 0.12*sin(p.x*4.1-t*0.9+p.y*1.7); }
      void main(){ vec3 p = position; p.y = h(p.xz); vH = p.y; vP = p; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: `varying float vH; varying vec3 vP;
      void main(){
        vec3 n = normalize(cross(dFdx(vP), dFdy(vP)));
        float l = clamp(dot(n, normalize(vec3(-0.4,0.8,0.5))), 0.0, 1.0);
        float line = smoothstep(0.92, 1.0, abs(sin(vP.z*22.0)));
        float fade = smoothstep(2.5, 1.2, abs(vP.x)) * smoothstep(1.6, 0.7, abs(vP.z));
        vec3 c = vec3(0.32,0.35,0.4)*l + vec3(0.6,0.65,0.72)*pow(max(vH,0.0),1.5) + line*0.12;
        gl_FragColor = vec4(c, fade*0.95);
      }`,
  });
  scene.add(new THREE.Mesh(geo, mat));
  return {
    el, scene, camera,
    update(dt, t) {
      mat.uniforms.t.value = t;
      camera.position.set(0, 1.9, 3.1);
      camera.lookAt(0, 0.1, 0);
    },
  };
}

export function smokeScene(el) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  const r = mulberry(31), N = 1400;
  const p = new Float32Array(N * 3), s = new Float32Array(N), ph = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = r() * Math.PI * 2, rad = Math.pow(r(), 0.7) * 2.2;
    p[i * 3] = Math.cos(a) * rad * 1.3;
    p[i * 3 + 1] = (r() - 0.5) * 3.2 + Math.sin(a * 3) * 0.4;
    p[i * 3 + 2] = Math.sin(a) * rad * 0.8;
    s[i] = 0.4 + r() * 2.4; ph[i] = r() * 10;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('size', new THREE.BufferAttribute(s, 1));
  g.setAttribute('phase', new THREE.BufferAttribute(ph, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { t: { value: 0 }, map: { value: glowSprite() }, px: { value: 1 } },
    vertexShader: `attribute float size; attribute float phase; uniform float t; uniform float px; varying float vA;
      void main(){ vec3 q = position; q.x += sin(t*0.25+phase)*0.18; q.y += cos(t*0.2+phase*1.3)*0.22;
        vec4 mv = modelViewMatrix*vec4(q,1.); vA = 0.16 + 0.1*sin(t*0.5+phase);
        gl_PointSize = size*px*(60.0/-mv.z); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D map; varying float vA;
      void main(){ float a = texture2D(map, gl_PointCoord).a; gl_FragColor = vec4(vec3(0.78,0.8,0.84)*a*vA, a*vA); }`,
  });
  const cloud = new THREE.Points(g, mat);
  scene.add(cloud);
  return {
    el, scene, camera,
    resize() { mat.uniforms.px.value = Math.min(window.devicePixelRatio, 2); },
    update(dt, t) {
      mat.uniforms.t.value = t;
      cloud.rotation.y = t * 0.04;
      camera.position.set(0, 0.3, 5.2);
      camera.lookAt(0, 0.4, 0);
    },
  };
}

export function detailScene(el, { pointer }) {
  const M = materials();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 40);
  studioLights(scene, { key: 2.5, rim: 6, fill: 0.15, keyPos: [-3, 5, 4], rimPos: [4, 2, -3] });
  scene.environmentIntensity = 0.5;
  const obj = new THREE.Group();
  obj.add(glassShell(3, 3, 3, 0.62, { wall: 0.2, seg: 8 }));
  obj.add(mesh(rbox(2.2, 2.2, 2.2, 0.3), M.darkMetal));
  obj.add(mesh(rbox(0.12, 0.9, 0.4, 0.04), M.orange, 1.2, 0.75, 0.9));
  scene.add(obj);
  let wide = false;
  return {
    el, scene, camera,
    resize(w, h) {
      camera.clearViewOffset();
      wide = w / h > 1.05;
      if (wide) camera.setViewOffset(w, h, -w * Math.min(0.32, 0.18 * w / h), 0, w, h);
    },
    update(dt, t) {
      obj.rotation.set(0.35 + Math.sin(t * 0.3) * 0.06, -0.7 + Math.sin(t * 0.22) * 0.12 + pointer.x * 0.08, 0.1);
      // painel largo (tablet/celular): câmera mais afastada, texto livre à esquerda
      const k = wide ? 1.5 : 1;
      camera.position.set(0.95 + 1.35 * k, 0.85 + 1.15 * k, 0.6 + 5.2 * k);
      camera.lookAt(0.95, 0.85, 0.6);
    },
  };
}
