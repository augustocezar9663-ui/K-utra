// Desmontagem por trilhas — usada só no PC gamer.
// Cada peça recebe quadros-chave [u, {p, r, q, s}, easing] relativos à pose montada:
//   p = deslocamento no espaço do pai, r = giro (Euler XYZ) no espaço da própria peça
//   (ou q, um quatérnio pronto), s = escala. Um "pivot" opcional (coordenadas locais) faz o
//   giro acontecer em volta de uma dobradiça (alavanca do soquete, travas da memória, vidro).
// O giro entre dois quadros segue o caminho mais curto (slerp); trilhas com { euler: true }
// interpolam os ângulos (parafusos que dão várias voltas).
// set(u) avalia todas as trilhas: u = 0 é o PC montado, u = 1 é o PC todo desmontado.
// Tocar u de trás para frente remonta o PC na ordem inversa, como um técnico faria.
import * as THREE from 'three';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const EASE = {
  linear: (t) => t,
  inOut: (t) => t * t * (3 - 2 * t),
  in: (t) => t * t * t,
  out: (t) => 1 - Math.pow(1 - t, 3),
  // destrava: começa firme, solta de uma vez e assenta
  snap: (t) => (t < 0.35 ? 0.15 * (t / 0.35) * (t / 0.35) : 0.15 + 0.85 * (1 - Math.pow(1 - (t - 0.35) / 0.65, 3))),
  // pousa: desce e assenta com um quique mínimo
  land: (t) => { const k = 1 - Math.pow(1 - t, 3); return k + Math.sin(t * Math.PI) * 0.04 * (1 - t); },
};

const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _pv = new THREE.Vector3();
const ZERO = [0, 0, 0];

function normalize(keys) {
  return keys.map(([u, v = {}, ease = 'inOut']) => {
    const r = v.r || ZERO;
    return {
      u,
      p: v.p || ZERO,
      r,
      q: v.q ? v.q.clone() : new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2])),
      s: v.s ?? 1,
      ease: typeof ease === 'function' ? ease : EASE[ease],
    };
  });
}
// procura o trecho de u e devolve [a, b, k]
function segment(ks, u) {
  const n = ks.length;
  if (u <= ks[0].u) return [ks[0], ks[0], 0];
  if (u >= ks[n - 1].u) return [ks[n - 1], ks[n - 1], 0];
  for (let i = 0; i < n - 1; i++) {
    const a = ks[i], b = ks[i + 1];
    if (u <= b.u) return [a, b, b.ease(clamp01((u - a.u) / Math.max(1e-6, b.u - a.u)))];
  }
  return [ks[n - 1], ks[n - 1], 0];
}
const lerp = (a, b, k) => a + (b - a) * k;

export class Teardown {
  constructor() {
    this.tracks = [];
    this.values = [];
    this.after = [];
    this.u = -1;
  }

  // peça rígida
  add(obj, keys, { pivot = null, euler = false } = {}) {
    this.tracks.push({
      obj,
      base: { pos: obj.position.clone(), quat: obj.quaternion.clone(), scale: obj.scale.clone() },
      ks: normalize(keys),
      pivot: pivot ? new THREE.Vector3(...pivot) : null,
      euler,
    });
    return obj;
  }

  // valor numérico qualquer (mola esticando, cabo saindo do conector): keys [[u, v, ease]]
  value(keys, apply) {
    this.values.push({ ks: keys.map(([u, v, ease = 'inOut']) => ({ u, v, ease: typeof ease === 'function' ? ease : EASE[ease] })), apply });
  }

  set(u) {
    if (u === this.u) return;
    this.u = u;
    for (const t of this.tracks) {
      const [a, b, k] = segment(t.ks, u);
      const { obj, base } = t;
      if (t.euler) {
        _e.set(lerp(a.r[0], b.r[0], k), lerp(a.r[1], b.r[1], k), lerp(a.r[2], b.r[2], k));
        _q.setFromEuler(_e);
      } else {
        _q.slerpQuaternions(a.q, b.q, k);
      }
      obj.quaternion.copy(base.quat).multiply(_q);
      obj.position.set(
        base.pos.x + lerp(a.p[0], b.p[0], k),
        base.pos.y + lerp(a.p[1], b.p[1], k),
        base.pos.z + lerp(a.p[2], b.p[2], k),
      );
      if (t.pivot) {
        // gira em volta da dobradiça: compensa o quanto o pivô andou
        _pv.copy(t.pivot).multiply(base.scale);
        _v.copy(_pv).applyQuaternion(_q).sub(_pv).applyQuaternion(base.quat);
        obj.position.sub(_v);
      }
      const s = lerp(a.s, b.s, k);
      obj.scale.copy(base.scale).multiplyScalar(Math.max(1e-4, s));
      obj.visible = s > 0.001;
    }
    for (const v of this.values) {
      const [a, b, k] = segment(v.ks, u);
      v.apply(lerp(a.v, b.v, k));
    }
    for (const f of this.after) f(u);
  }
}

// atalhos de movimento ---------------------------------------------------------------------------
// eixo z local da peça, no espaço do pai (direção em que um parafuso sai)
export function axisOf(obj, d = 1) {
  const ax = new THREE.Vector3(0, 0, 1).applyQuaternion(obj.quaternion);
  return [ax.x * d, ax.y * d, ax.z * d];
}
// parafuso: gira 'turns' voltas saindo 'travel' ao longo do eixo z local, é puxado 'pick'
// pela chave e (com 'to') vai para a bandeja de parafusos, deitado
export function unscrew(td, obj, u0, u1, { turns = 3, travel = 0.012, pick = 0.035, to = null, u2 = null, lay = [Math.PI / 2, 0.6, 0] } = {}) {
  const T = (d) => axisOf(obj, d);
  const spin = turns * Math.PI * 2;
  const keys = [
    [u0, {}],
    [u0 + (u1 - u0) * 0.75, { p: T(travel), r: [0, 0, spin] }, 'linear'],
    [u1, { p: T(travel + pick), r: [0, 0, spin] }, 'out'],
  ];
  if (to) {
    const mid = (u1 + u2) / 2;
    const end = [to[0] - obj.position.x, to[1] - obj.position.y, to[2] - obj.position.z];
    const up = T(travel + pick);
    keys.push([mid, { p: [lerp(up[0], end[0], 0.5), Math.max(up[1], end[1]) + 0.35, lerp(up[2], end[2], 0.55)], r: [lay[0] * 0.5, lay[1] * 0.5, spin + 1.5] }, 'inOut']);
    keys.push([u2, { p: end, r: [lay[0], lay[1], spin + 2 + lay[2]] }, 'land']);
  }
  return td.add(obj, keys, { euler: true });
}
