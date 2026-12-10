// Cabos com malha da fonte modular — feitos para sair do lugar.
// Cada cabo é um feixe de fios paralelos que segue um caminho: do conector na placa até o
// passa-cabo de borracha e, atrás da bandeja, de volta para a fonte. Dois movimentos:
//   pull  0→1  o conector é puxado para fora do encaixe (os fios perto dele dobram juntos)
//   slide 0→1  o cabo é recolhido pelo passa-cabo: cada ponto do cabo anda pelo próprio
//              caminho, como um cabo de verdade puxado por trás da bandeja
// A malha é refeita só quando um dos dois muda; atrás da bandeja o fio afina até sumir.
import * as THREE from 'three';

const SEG = 72, RAD = 8;
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const _a = new THREE.Vector3(), _n = new THREE.Vector3(), _b = new THREE.Vector3();
const _m = new THREE.Matrix4(), _m0 = new THREE.Matrix4();

// caminho com acesso pelo comprimento de arco
class ArcPath {
  constructor(points, samples = 700) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    this.pts = curve.getPoints(samples);
    this.len = [0];
    for (let i = 1; i < this.pts.length; i++) this.len.push(this.len[i - 1] + this.pts[i].distanceTo(this.pts[i - 1]));
    this.total = this.len[this.len.length - 1];
  }
  // ponto a 's' do início (o caminho continua em linha reta além das pontas)
  at(s, out) {
    const P = this.pts, L = this.len, n = P.length;
    if (s <= 0) return out.copy(P[0]).addScaledVector(_a.subVectors(P[1], P[0]).normalize(), s);
    if (s >= this.total) return out.copy(P[n - 1]).addScaledVector(_a.subVectors(P[n - 1], P[n - 2]).normalize(), s - this.total);
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (L[mid] <= s) lo = mid; else hi = mid; }
    return out.lerpVectors(P[lo], P[hi], (s - L[lo]) / (L[hi] - L[lo] || 1));
  }
  // comprimento de arco do ponto do caminho mais perto de p
  nearest(p) {
    let best = 0, d = Infinity;
    this.pts.forEach((q, i) => { const k = q.distanceToSquared(p); if (k < d) { d = k; best = i; } });
    return this.len[best];
  }
}

export class SleevedCable {
  // path: do conector (s = 0) ao passa-cabo (grommet) e além, atrás da bandeja
  // n fios afastados 'step' ao longo de 'axis'; ref: direção nunca paralela ao caminho
  // pull: [x, y, z] — quanto o conector sai do encaixe; hide: z abaixo do qual o fio some
  constructor({ path, grommet, n, step, axis, radius, mat, ref, pull, hide = -0.53, tail = 0.12 }) {
    this.path = new ArcPath(path);
    this.L0 = this.path.nearest(new THREE.Vector3(...grommet)) + tail; // trecho visível
    this.Ls = this.L0 + 0.06; // quanto o cabo anda para sumir por completo
    this.n = n; this.radius = radius; this.hide = hide;
    this.ref = new THREE.Vector3(...ref).normalize();
    this.pullVec = new THREE.Vector3(...pull);
    this.offs = Array.from({ length: n }, (_, i) => new THREE.Vector3(...axis).multiplyScalar((i - (n - 1) / 2) * step));
    this.pull = 0; this.slide = 0; this.dirty = true;
    this.centers = Array.from({ length: SEG + 1 }, () => new THREE.Vector3());
    this.frames = Array.from({ length: SEG + 1 }, () => ({ t: new THREE.Vector3(), n: new THREE.Vector3(), b: new THREE.Vector3(), r: 1 }));
    this.attached = []; // peças rígidas presas ao cabo (conector, pente): { obj, s, base, frame0 }

    const V = n * (SEG + 1) * (RAD + 1);
    const pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), uv = new Float32Array(V * 2), idx = [];
    for (let w = 0; w < n; w++) {
      const o = w * (SEG + 1) * (RAD + 1);
      for (let i = 0; i <= SEG; i++) for (let j = 0; j <= RAD; j++) {
        const k = o + i * (RAD + 1) + j;
        uv[k * 2] = i / SEG; uv[k * 2 + 1] = j / RAD;
      }
      for (let i = 1; i <= SEG; i++) for (let j = 1; j <= RAD; j++) {
        const a = o + (RAD + 1) * (i - 1) + (j - 1), b = o + (RAD + 1) * i + (j - 1), c = o + (RAD + 1) * i + j, d = o + (RAD + 1) * (i - 1) + j;
        idx.push(a, b, d, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false;
    this.mesh.userData.live = true;
    this.update(true);
    this.frame0 = this.frames.map((f) => ({ t: f.t.clone(), n: f.n.clone(), b: f.b.clone() }));
  }

  // peça rígida presa ao cabo a 's' do conector (o conector em s = 0)
  attach(obj, s = 0) {
    const i = Math.round((s / this.L0) * SEG);
    const f = this.frame0[i];
    this.attached.push({ obj, i, pos: obj.position.clone(), at: this.centers[i].clone(), frame0: _m0.makeBasis(f.t, f.n, f.b).clone(), quat: obj.quaternion.clone() });
    return obj;
  }

  set(pull, slide) {
    if (pull !== this.pull || slide !== this.slide) { this.pull = pull; this.slide = slide; this.dirty = true; }
  }

  update(force = false) {
    if (!this.dirty && !force) return;
    this.dirty = false;
    const { centers: C, frames: F, path, L0 } = this;
    const shift = smooth(this.slide) * this.Ls;
    const bend = this.pull * (1 - smooth(this.slide * 1.6));
    const fall = 0.24;
    for (let i = 0; i <= SEG; i++) {
      const s = (i / SEG) * L0;
      path.at(s + shift, C[i]);
      const w = bend * (1 - smooth(s / fall));
      if (w) C[i].addScaledVector(this.pullVec, w);
    }
    for (let i = 0; i <= SEG; i++) {
      const f = F[i];
      f.t.subVectors(C[Math.min(SEG, i + 1)], C[Math.max(0, i - 1)]).normalize();
      f.n.copy(this.ref).addScaledVector(f.t, -this.ref.dot(f.t));
      if (f.n.lengthSq() < 1e-8) f.n.set(0, 0, 1).addScaledVector(f.t, -f.t.z);
      f.n.normalize();
      f.b.crossVectors(f.t, f.n);
      f.r = clamp01((C[i].z - this.hide) / 0.012);
    }
    const pos = this.mesh.geometry.attributes.position, nor = this.mesh.geometry.attributes.normal;
    const P = pos.array, N = nor.array;
    for (let w = 0; w < this.n; w++) {
      const off = this.offs[w], o = w * (SEG + 1) * (RAD + 1);
      for (let i = 0; i <= SEG; i++) {
        const c = C[i], f = F[i], r = this.radius * f.r;
        for (let j = 0; j <= RAD; j++) {
          const v = (j / RAD) * Math.PI * 2, sn = Math.sin(v), cs = -Math.cos(v);
          const nx = cs * f.n.x + sn * f.b.x, ny = cs * f.n.y + sn * f.b.y, nz = cs * f.n.z + sn * f.b.z;
          const k = (o + i * (RAD + 1) + j) * 3;
          N[k] = nx; N[k + 1] = ny; N[k + 2] = nz;
          P[k] = c.x + off.x + r * nx; P[k + 1] = c.y + off.y + r * ny; P[k + 2] = c.z + off.z + r * nz;
        }
      }
    }
    pos.needsUpdate = true;
    nor.needsUpdate = true;
    this.mesh.visible = this.slide < 0.999;
    // conector e pente acompanham o cabo: puxados em linha reta e, ao recolher, seguem a curva
    const follow = smooth(this.slide * 3);
    for (const a of this.attached) {
      if (!a.frame0) continue;
      const f = F[a.i];
      // giro que leva o referencial do cabo (em repouso) ao referencial atual
      _m0.copy(a.frame0).transpose();
      _m.makeBasis(f.t, f.n, f.b).multiply(_m0);
      _q2.setFromRotationMatrix(_m);
      // enquanto é só puxado o conector não gira (sai reto do encaixe), mas balança um pouco
      const wig = a.i === 0 ? Math.sin(this.pull * Math.PI * 4) * 0.05 * (1 - this.pull) : 0;
      a.obj.quaternion.copy(a.quat).premultiply(_q0.copy(IDQ).slerp(_q2, follow));
      if (wig) a.obj.quaternion.premultiply(_q1.setFromAxisAngle(_n.copy(this.frame0[0].n), wig));
      // posição: o ponto de fixação vai para o centro atual; o resto da peça gira em volta dele
      _b.copy(a.pos).sub(a.at).applyQuaternion(_q0);
      a.obj.position.copy(C[a.i]).add(_b);
      a.obj.visible = C[a.i].z > this.hide - 0.05;
    }
  }
}
const IDQ = new THREE.Quaternion();
const _q0 = new THREE.Quaternion(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
