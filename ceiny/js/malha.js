/* malha.js: abre o busto compactado e devolve os vértices prontos para a GPU.
   O arquivo guarda só uma gaiola de 4,8 mil pontos e a luz calculada; aqui ela é
   subdividida duas vezes (Catmull-Clark) e recebe o volume do cabelo.
   Roda dentro de um worker, por isso a função não usa nada de fora dela. */
window.CEINY = window.CEINY || {};
CEINY.forja = function forja(buf) {
  const by = new Uint8Array(buf), [nV, nF, n1, nC] = new Uint32Array(buf, 0, 4);
  const HT = new Float32Array(buf, 16, 64), LO = [-3, -1.9, -5.6], HI = [3, 1.9, .1];
  let p = 16 + 256;
  const u16 = (n, zig) => {
    const a = new Uint32Array(n); let v = 0;
    for (let i = 0; i < n; i++) {
      const d = by[p + i] | by[p + n + i] << 8;
      v = zig ? v + (d & 1 ? -(d + 1 >> 1) : d >> 1) : v + d & 65535; a[i] = v;
    }
    p += 2 * n; return a;
  };
  const u8 = (n, passo, out, k) => { let v = 0; for (let i = 0; i < n; i++) { v = v + by[p + i] & 255; out[passo * i + k] = v; } p += n; };

  const V0 = new Float64Array(3 * nV);
  for (let k = 0; k < 3; k++) { const q = u16(nV, false); for (let i = 0; i < nV; i++) V0[3 * i + k] = q[i] / 65535 * (HI[k] - LO[k]) + LO[k]; }
  const F0 = u16(4 * nF, true), luz = new Uint8Array(8 * n1), luzC = new Uint8Array(8 * nC);
  for (let k = 0; k < 8; k++) u8(n1, 8, luz, k);
  for (let k = 0; k < 8; k++) u8(nC, 8, luzC, k);

  // uma subdivisão; ordem dos novos pontos: vértices, arestas (ordenadas), faces
  function divide(V, n, F, m, X) {
    const E = 4 * m, key = new Float64Array(E);
    for (let k = 0; k < E; k++) { const a = F[k], b = F[(k & 3) === 3 ? k - 3 : k + 1]; key[k] = a < b ? a * n + b : b * n + a; }
    const s = key.slice().sort(); let e = 0;
    for (let i = 0; i < E; i++) if (!i || s[i] !== s[i - 1]) s[e++] = s[i];
    const ei = new Uint32Array(E), ct = new Uint8Array(e), T = n + e + m, W = new Float64Array(3 * T);
    for (let k = 0; k < E; k++) { let l = 0, h = e - 1, q = key[k]; while (l < h) { const c = l + h >> 1; s[c] < q ? l = c + 1 : h = c; } ei[k] = l; ct[l]++; }
    const oa = 3 * n, of = 3 * (n + e), Q = new Float64Array(3 * n), R = new Float64Array(3 * n), S = new Float64Array(3 * n);
    const nf = new Uint8Array(n), va = new Uint8Array(n), cb = new Uint8Array(n);
    for (let f = 0; f < m; f++) for (let c = 0; c < 3; c++) {
      let t = 0; for (let i = 0; i < 4; i++) t += V[3 * F[4 * f + i] + c]; t /= 4; W[of + 3 * f + c] = t;
      for (let i = 0; i < 4; i++) { W[oa + 3 * ei[4 * f + i] + c] += t; Q[3 * F[4 * f + i] + c] += t; if (!c) nf[F[4 * f + i]]++; }
    }
    for (let k = 0; k < e; k++) {
      const b = s[k] % n, a = (s[k] - b) / n, borda = ct[k] < 2; va[a]++; va[b]++; if (borda) { cb[a]++; cb[b]++; }
      for (let c = 0; c < 3; c++) {
        const A = V[3 * a + c], B = V[3 * b + c], M = (A + B) / 2, i = oa + 3 * k + c;
        W[i] = borda ? M : (A + B + W[i]) / 4; R[3 * a + c] += M; R[3 * b + c] += M;
        if (borda) { S[3 * a + c] += M; S[3 * b + c] += M; }
      }
    }
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) {
      const j = 3 * i + c, k = va[i];
      W[j] = cb[i] ? (cb[i] === 2 ? (S[j] / 2 + V[j]) / 2 : V[j]) : (Q[j] / nf[i] + 2 * R[j] / k + (k - 3) * V[j]) / k;
    }
    const G = new Uint32Array(16 * m);
    for (let k = 0; k < E; k++) { const f = k >> 2, ant = (k & 3) === 0 ? k + 3 : k - 1; G[4 * k] = F[k]; G[4 * k + 1] = n + ei[k]; G[4 * k + 2] = n + e + f; G[4 * k + 3] = n + ei[ant]; }
    let Y = null;
    if (X) {
      Y = new Uint8Array(8 * T); Y.set(X);
      for (let k = 0; k < e; k++) { const b = s[k] % n, a = (s[k] - b) / n; for (let c = 0; c < 8; c++) Y[8 * (n + k) + c] = X[8 * a + c] + X[8 * b + c] >> 1; }
      for (let f = 0; f < m; f++) for (let c = 0; c < 8; c++) Y[8 * (n + e + f) + c] = X[8 * F[4 * f] + c] + X[8 * F[4 * f + 1] + c] + X[8 * F[4 * f + 2] + c] + X[8 * F[4 * f + 3] + c] >> 2;
    }
    return [W, T, G, E, Y];
  }
  function normais(V, n, F, m) {
    const N = new Float64Array(3 * n);
    for (let f = 0; f < m; f++) {
      const a = 3 * F[4 * f], b = 3 * F[4 * f + 1], c = 3 * F[4 * f + 2], d = 3 * F[4 * f + 3];
      const x1 = V[c] - V[a], y1 = V[c + 1] - V[a + 1], z1 = V[c + 2] - V[a + 2], x2 = V[d] - V[b], y2 = V[d + 1] - V[b + 1], z2 = V[d + 2] - V[b + 2];
      const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2;
      for (const i of [a, b, c, d]) { N[i] += x; N[i + 1] += y; N[i + 2] += z; }
    }
    for (let i = 0; i < 3 * n; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
    return N;
  }
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const linha = y => { const u = Math.min(62.999, Math.max(0, (y + 1.6) / 2.35 * 63)), i = u | 0; return HT[i] + (HT[i + 1] - HT[i]) * (u - i); };
  const i16 = N => { const a = new Int16Array(N.length / 3 * 4); for (let i = 0, j = 0; i < N.length; i += 3, j += 4) for (let k = 0; k < 3; k++) a[j + k] = Math.round(N[i + k] * 32767); return a; };
  const tri = (F, m) => { const t = new Uint32Array(6 * m); for (let f = 0; f < m; f++) { const a = 4 * f, b = 6 * f; t[b] = F[a]; t[b + 1] = F[a + 1]; t[b + 2] = F[a + 2]; t[b + 3] = F[a]; t[b + 4] = F[a + 2]; t[b + 5] = F[a + 3]; } return t; };

  let [V, n, F, m] = divide(V0, nV, F0, nF); let L;
  [V, n, F, m, L] = divide(V, n, F, m, luz);
  const N = normais(V, n, F, m);
  for (let i = 0; i < 3 * n; i += 3) {             // volume do cabelo
    const x = V[i], y = V[i + 1], z = V[i + 2]; if (z < -2.2 || Math.abs(x) > .8 && z < -.86 && y > -.75 && y < -.1) continue;
    let q = 1e9; for (let k = 0; k < 64; k++) { const a = y + 1.6 - k * 2.35 / 63, b = z - HT[k], r = a * a + b * b; if (r < q) q = r; }
    const d = Math.sqrt(q) * Math.sign(z - linha(y)), v = .022 * ss(-.05, .10, d) + .088 * ss(0, .75, d);
    V[i] += N[i] * v; V[i + 1] += N[i + 1] * v; V[i + 2] += N[i + 2] * v;
  }
  const busto = { pos: new Float32Array(V), nor: i16(normais(V, n, F, m)), luz: L, idx: tri(F, m) };

  // coque em nó: tubo enrolado, gerado por fórmula
  const Nt = 240, Nr = 20, B = [0, .76 / Math.hypot(.76, .46), .46 / Math.hypot(.76, .46)], VV = [0, B[2], -B[1]], C = [0, -.44 + B[1] * 1.13, -.86 + B[2] * 1.13];
  const K = t => { const r = .27 + .115 * Math.cos(3 * t); return [r * Math.cos(2 * t), r * Math.sin(2 * t), 1.3 * .115 * Math.sin(3 * t)]; };
  const mun = a => [a[0], a[1] * VV[1] + a[2] * B[1], a[1] * VV[2] + a[2] * B[2]], uni = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const cp = new Float32Array(3 * nC), cn = new Float64Array(3 * nC), cg = new Float32Array(3 * nC), ca = new Float32Array(2 * nC), cf = new Uint32Array(4 * Nt * Nr);
  for (let i = 0, j = 0; i <= Nt; i++) {
    const t = i / Nt * 2 * Math.PI, k = K(t), a = K(t + 1e-4), b = K(t - 1e-4), T = uni([a[0] - b[0], a[1] - b[1], a[2] - b[2]]);
    let u = uni([k[0], k[1], 0]); const dt = u[0] * T[0] + u[1] * T[1] + u[2] * T[2]; u = uni([u[0] - dt * T[0], u[1] - dt * T[1], u[2] - dt * T[2]]);
    const w = cruz(T, u), r = .182 * (1 + .1 * Math.cos(3 * t + .6));
    for (let h = 0; h <= Nr; h++, j++) {
      const f = h / Nr * 2 * Math.PI, c = Math.cos(f), s = Math.sin(f), q = [0, 1, 2].map(o => c * u[o] + s * w[o]), g = [0, 1, 2].map(o => (c * w[o] - s * u[o]) / r);
      const P = mun([0, 1, 2].map(o => k[o] + r * q[o])), M = mun(q), G = mun(g);
      for (let o = 0; o < 3; o++) { cp[3 * j + o] = P[o] + C[o]; cn[3 * j + o] = M[o]; cg[3 * j + o] = G[o]; }
      ca[2 * j] = f; ca[2 * j + 1] = t;
      if (i < Nt && h < Nr) { const z = 4 * (i * Nr + h); cf[z] = j; cf[z + 1] = j + 1; cf[z + 2] = j + Nr + 2; cf[z + 3] = j + Nr + 1; }
    }
  }
  return { busto, coque: { pos: cp, nor: i16(cn), luz: luzC, idx: tri(cf, Nt * Nr), gra: cg, aux: ca }, HT: HT.slice() };
};
