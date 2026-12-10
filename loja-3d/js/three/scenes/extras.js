// Cenas pequenas: ondas do cartão do hero, névoa colorida do painel lateral e
// o close do processador no painel "Potência em cada detalhe".
import * as THREE from 'three';
import { studioLights } from '../materials.js';
import { glowSprite, mulberry } from '../textures.js';
import { buildCPU } from '../models/pc.js';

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
    vertexShader: `attribute float size; attribute float phase; uniform float t; uniform float px; varying float vA; varying vec3 vC;
      void main(){ vec3 q = position; q.x += sin(t*0.25+phase)*0.18; q.y += cos(t*0.2+phase*1.3)*0.22;
        vec4 mv = modelViewMatrix*vec4(q,1.); vA = 0.3 + 0.14*sin(t*0.5+phase);
        // névoa nas cores da marca: azul → violeta, com poucos pontos ciano
        float k = fract(phase*0.37);
        vC = k > 0.93 ? vec3(0.1,0.83,1.0) : mix(vec3(0.19,0.42,1.0), vec3(0.55,0.36,0.96), k/0.93);
        gl_PointSize = size*px*(150.0/-mv.z); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D map; varying float vA; varying vec3 vC;
      void main(){ float a = texture2D(map, gl_PointCoord).a; gl_FragColor = vec4(vC*a*vA, a*vA); }`,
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

export function detailScene(el, { pointer, reduced }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 40);
  studioLights(scene, { key: 2.4, rim: 6, fill: 0.15, blue: 0.6, violet: 0.4, keyPos: [-3, 5, 4], rimPos: [4, 2, -3], shadow: { size: 1.5 } });
  const cpu = buildCPU();
  const obj = new THREE.Group();
  obj.add(cpu.root);
  obj.scale.setScalar(1.35);
  scene.add(obj);
  // direção fixa da câmera; a distância depende do formato do painel
  const target = new THREE.Vector3(0, -0.3, 0);
  const dir = new THREE.Vector3(-0.4, 2.6, 3.9).normalize();
  let dist = 5;
  return {
    el, scene, camera,
    resize(w, h) {
      camera.clearViewOffset();
      const a = w / h;
      if (a > 1.05) {
        // faixa larga (tablet): texto embaixo à esquerda, processador à direita
        dist = 6.2;
        camera.setViewOffset(w, h, -w * Math.min(0.3, 0.17 * a), 0, w, h);
      } else {
        // coluna estreita e alta: afasta até a peça caber na largura e sobe para o terço de cima
        dist = 5.6 / Math.min(1, a * 1.15);
        camera.setViewOffset(w, h, 0, h * 0.19, w, h);
      }
    },
    update(dt, t) {
      // a tampa metálica "respira": sobe e mostra o die de silício, depois assenta
      const e = reduced ? 0.4 : 0.22 + 0.2 * Math.sin(t * 0.55);
      cpu.asm.set(1, e);
      obj.rotation.set(0.12 + Math.sin(t * 0.3) * 0.05, -0.65 + Math.sin(t * 0.22) * 0.12 + pointer.x * 0.1, 0);
      camera.position.copy(dir).multiplyScalar(dist).add(target);
      camera.lookAt(target);
    },
  };
}
