// Sistema de montagem — a "animação do vídeo" aplicada a qualquer produto.
// Cada peça guarda sua pose montada; recebe um deslocamento de voo (fly),
// um giro extra (spin) e um atraso (delay). set(a, e):
//   a = progresso da montagem (0 = peças espalhadas no ar, 1 = encaixadas)
//   e = vista explodida organizada (0 = fechado, 1 = camadas separadas)
import * as THREE from 'three';

const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const clamp01 = (x) => Math.min(1, Math.max(0, x));
// desacelera ao encaixar, com um leve "assentamento" no fim
const settle = (t) => 1 - Math.pow(1 - t, 3.2);

export class Assembly {
  constructor() {
    this.parts = [];
    this.a = 1;
    this.e = 0;
  }

  // fly: de onde a peça vem; spin: quanto gira enquanto voa;
  // layer: deslocamento na vista explodida; delay 0..1: ordem de chegada
  add(obj, { fly = [0, 0, 0], spin = [0, 0, 0], layer, delay = 0, window = 0.42 } = {}) {
    obj.userData.base = { pos: obj.position.clone(), quat: obj.quaternion.clone() };
    this.parts.push({
      obj,
      fly: new THREE.Vector3(...fly),
      spin: new THREE.Vector3(...spin),
      layer: new THREE.Vector3(...(layer ?? fly.map((v) => v * 0.32))),
      delay: clamp01(delay),
      window,
    });
    return obj;
  }

  set(a = this.a, e = this.e) {
    this.a = a; this.e = e;
    for (const p of this.parts) {
      const start = p.delay * (1 - p.window);
      const t = settle(clamp01((a - start) / p.window));
      const k = 1 - t;
      const { pos, quat } = p.obj.userData.base;
      p.obj.position.copy(pos).addScaledVector(p.fly, k).addScaledVector(p.layer, e);
      if (k > 0) {
        _e.set(p.spin.x * k, p.spin.y * k, p.spin.z * k);
        p.obj.quaternion.copy(quat).multiply(_q.setFromEuler(_e));
      } else {
        p.obj.quaternion.copy(quat);
      }
    }
  }
}

// Âncora invisível presa a uma peça (para os rótulos com linha de chamada)
export function anchor(parent, x, y, z) {
  const o = new THREE.Object3D();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
