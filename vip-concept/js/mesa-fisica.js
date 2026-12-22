/* Física da mesa de sinuca: 2D, sem tela e sem DOM (roda igual no navegador e no teste).
   A mesa tem L de comprimento (eixo u) por W de largura (eixo v), com o centro em 0,0.
   A bola 0 é a branca. As outras são as categorias, na ordem de produtos.js. */

export const L = 1.8;
export const W = 1;
export const R = 0.062;
export const BOCA = 0.108; // raio da caçapa desenhada
const MU = L / 2;
const MV = W / 2;
const CAPTURA = 0.118; // a bola cai quando o centro dela entra neste raio
const ABERTURA = [0.155, 0.142]; // boca do canto e do meio: quem passa da tabela aqui dentro escorrega para o buraco
const FREIO = 0.62; // o pano segura
const ARRASTO = 0.34;
const PASSO = 1 / 240;

/* seis caçapas: fundo-esquerda, fundo-meio, fundo-direita, frente-esquerda, frente-meio, frente-direita */
export const CACAPAS = [
  [-MU - 0.018, MV + 0.018], [0, MV + 0.034], [MU + 0.018, MV + 0.018],
  [-MU - 0.018, -MV - 0.018], [0, -MV - 0.034], [MU + 0.018, -MV - 0.018],
];

/* gira a orientação da bola em volta de um eixo deitado no pano (rola sem escorregar) */
function rolar(m, eu, ev, ang) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const t = 1 - c;
  const a = [t * eu * eu + c, t * eu * ev, s * ev, t * eu * ev, t * ev * ev + c, -s * eu, -s * ev, s * eu, c];
  const r = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * m[j] + a[i * 3 + 1] * m[3 + j] + a[i * 3 + 2] * m[6 + j];
  return r;
}

/* número virado para quem olha: `az` é a direção do olhar no pano, `sobe` o quanto a face aponta para cima */
function deFrente(az, sobe, torto) {
  const f = [-Math.cos(az) * Math.cos(sobe), -Math.sin(az) * Math.cos(sobe), Math.sin(sobe)];
  const d = [Math.sin(az), -Math.cos(az), 0];
  const c = [f[1] * d[2] - f[2] * d[1], f[2] * d[0] - f[0] * d[2], f[0] * d[1] - f[1] * d[0]];
  const cs = Math.cos(torto);
  const sn = Math.sin(torto);
  const y = d.map((v, i) => v * cs + c[i] * sn);
  const z = c.map((v, i) => v * cs - d[i] * sn);
  return [f[0], y[0], z[0], f[1], y[1], z[1], f[2], y[2], z[2]];
}

/* Arrumação: a branca no centro e cada bola no caminho entre ela e uma caçapa.
   Assim qualquer categoria cai com uma tacada reta. `emPe` segue a leitura do celular (duas colunas).
   Cada bola também guarda o lugar dela no triângulo da abertura (`tri`): a rolagem da página faz a quebra. */
export function arrumar(emPe = false) {
  const az = emPe ? 0 : Math.PI / 2;
  // índice da caçapa de cada categoria, na ordem em que se lê a tela
  const destino = emPe ? [2, 5, 1, 4, 0, 3] : [0, 1, 2, 3, 4, 5];
  const passo = [0.6, 0.57, 0.63, 0.63, 0.57, 0.6];
  const torto = [0.1, -0.16, 0.12, -0.08, 0.14, -0.1, 0.16];
  const g = R * 2.03;
  // triângulo de seis: ponta, dois, três; a ponta olha para a branca
  const fila = [[0, 0], [1, -0.5], [1, 0.5], [2, -1], [2, 0], [2, 1]].map(([k, l]) => [k * g * 0.866, l * g]);
  const ordem = emPe ? [0, 1, 2, 3, 4, 5] : [3, 1, 5, 4, 0, 2];
  // no fundo da mesa, para a frente ficar livre para o texto da abertura
  const base = emPe ? [0.59, 0.08] : [0.32, 0.17];
  const saida = emPe ? [0.57, -0.27] : [-0.01, 0.1]; // de onde a branca parte
  const longe = Math.hypot(base[0] - saida[0], base[1] - saida[1]);
  const bate = base.map((x, i) => x - ((x - saida[i]) / longe) * 2 * R); // onde ela encosta na ponta do triângulo
  const bolas = [{ u: 0, v: 0, tri: saida, bate }];
  destino.forEach((c, i) => {
    const [cu, cv] = CACAPAS[c];
    const [a, b] = fila[ordem[i]];
    bolas.push({ u: cu * passo[i], v: cv * passo[i], tri: [base[0] + a, base[1] + b] });
  });
  return bolas.map((b, i) => ({ ...b, vu: 0, vv: 0, estado: 'mesa', t: 0, cacapa: -1, giro: deFrente(az, i ? 0.72 : 1.2, torto[i]) }));
}

/* bola a caminho entre o triângulo (t = 0) e o lugar dela (t = 1); dá voltas inteiras, então o número
   está de frente nas duas pontas */
export function quebra(b, t) {
  const du = b.u - b.tri[0];
  const dv = b.v - b.tri[1];
  const d = Math.hypot(du, dv) || 1e-6;
  const voltas = Math.max(1, Math.round(d / (2 * Math.PI * R)));
  return {
    u: b.tri[0] + du * t,
    v: b.tri[1] + dv * t,
    giro: t >= 1 || t <= 0 ? b.giro : rolar(b.giro, -dv / d, du / d, -(1 - t) * voltas * 2 * Math.PI),
  };
}

const copiar = (bolas) => bolas.map((b) => ({ ...b }));
export const parada = (bolas) => bolas.every((b) => b.estado === 'fora' || (b.estado === 'mesa' && !b.vu && !b.vv));

/* Avança `dt` segundos. Devolve o que aconteceu: batidas (para o tremor) e quedas. */
export function avancar(bolas, dt, { girar = true } = {}) {
  const fatos = [];
  let resto = dt;
  while (resto > 1e-6) {
    const h = Math.min(PASSO, resto);
    resto -= h;
    for (let i = 0; i < bolas.length; i++) {
      const b = bolas[i];
      if (b.estado === 'caindo') { b.t += h; if (b.t > 0.55) b.estado = 'fora'; continue; }
      if (b.estado !== 'mesa' || (!b.vu && !b.vv)) continue;
      b.u += b.vu * h;
      b.v += b.vv * h;
      const vel = Math.hypot(b.vu, b.vv);
      if (girar) b.giro = rolar(b.giro, -b.vv / vel, b.vu / vel, (vel * h) / R);
      const nova = vel - (FREIO + ARRASTO * vel) * h;
      if (nova < 0.006) { b.vu = 0; b.vv = 0; } else { b.vu *= nova / vel; b.vv *= nova / vel; }
      const alem = Math.abs(b.u) > MU - R || Math.abs(b.v) > MV - R;
      let boca = false;
      for (let c = 0; c < 6; c++) {
        const cu = CACAPAS[c][0] - b.u;
        const cv = CACAPAS[c][1] - b.v;
        const d = Math.hypot(cu, cv);
        if (d < CAPTURA) { b.estado = 'caindo'; b.t = 0; b.cacapa = c; b.de = [b.u, b.v]; fatos.push({ tipo: 'caiu', bola: i, cacapa: c }); break; }
        if (alem && d < ABERTURA[c % 3 === 1 ? 1 : 0]) {
          const s = Math.max(0.7, Math.hypot(b.vu, b.vv));
          b.vu = (cu / d) * s;
          b.vv = (cv / d) * s;
          boca = true;
          break;
        }
      }
      if (b.estado !== 'mesa' || boca) continue;
      if (Math.abs(b.u) > MU - R) { b.u = Math.sign(b.u) * (MU - R); b.vu *= -0.78; fatos.push({ tipo: 'tabela', bola: i, forca: Math.abs(b.vu) }); }
      if (Math.abs(b.v) > MV - R) { b.v = Math.sign(b.v) * (MV - R); b.vv *= -0.78; fatos.push({ tipo: 'tabela', bola: i, forca: Math.abs(b.vv) }); }
    }
    for (let i = 0; i < bolas.length; i++) {
      const a = bolas[i];
      if (a.estado !== 'mesa') continue;
      for (let j = i + 1; j < bolas.length; j++) {
        const b = bolas[j];
        if (b.estado !== 'mesa') continue;
        const du = b.u - a.u;
        const dv = b.v - a.v;
        const d = Math.hypot(du, dv);
        if (d >= 2 * R || d < 1e-6) continue;
        const nu = du / d;
        const nv = dv / d;
        const sobra = (2 * R - d) / 2;
        a.u -= nu * sobra; a.v -= nv * sobra; b.u += nu * sobra; b.v += nv * sobra;
        const rel = (a.vu - b.vu) * nu + (a.vv - b.vv) * nv;
        if (rel <= 0) continue;
        const imp = rel * 0.97; // quase todo o impulso passa para a outra bola
        a.vu -= imp * nu; a.vv -= imp * nv; b.vu += imp * nu; b.vv += imp * nv;
        fatos.push({ tipo: 'bola', a: i, b: j, forca: rel });
      }
    }
  }
  return fatos;
}

/* força de 0 a 1 vira velocidade; a mais fraca ainda leva a bola até a caçapa */
export const velocidade = (forca) => 1.55 + 1.75 * Math.max(0, Math.min(1, forca));

export function tacar(bolas, ang, forca) {
  const v = velocidade(forca);
  bolas[0].vu = Math.cos(ang) * v;
  bolas[0].vv = Math.sin(ang) * v;
}

/* Joga a tacada inteira numa cópia: diz qual categoria cai primeiro e em quanto tempo. */
export function simular(bolas, ang, forca, limite = 5) {
  const c = copiar(bolas);
  tacar(c, ang, forca);
  for (let t = 0; t < limite; t += 1 / 60) {
    for (const f of avancar(c, 1 / 60, { girar: false })) {
      if (f.tipo === 'caiu') return { bola: f.bola, cacapa: f.cacapa, t };
    }
    if (parada(c)) break;
  }
  return null;
}

/* o caminho da branca (ou de outra bola) está livre até o ponto? */
function livre(bolas, de, para, fora) {
  const du = para[0] - de[0];
  const dv = para[1] - de[1];
  const d2 = du * du + dv * dv || 1e-9;
  return bolas.every((b, i) => {
    if (fora.includes(i) || b.estado !== 'mesa') return true;
    const t = Math.max(0, Math.min(1, ((b.u - de[0]) * du + (b.v - de[1]) * dv) / d2));
    return Math.hypot(b.u - de[0] - du * t, b.v - de[1] - dv * t) > 2 * R * 0.985;
  });
}

/* Todas as tacadas diretas que encaçapam: { ang, bola, cacapa, corte } */
export function tacadas(bolas) {
  const lista = [];
  const branca = bolas[0];
  if (branca.estado !== 'mesa') return lista;
  for (let i = 1; i < bolas.length; i++) {
    const b = bolas[i];
    if (b.estado !== 'mesa') continue;
    for (let c = 0; c < 6; c++) {
      const [cu, cv] = CACAPAS[c];
      const d = Math.hypot(cu - b.u, cv - b.v);
      const nu = (cu - b.u) / d;
      const nv = (cv - b.v) / d;
      const g = [b.u - nu * 2 * R, b.v - nv * 2 * R]; // onde a branca precisa estar na batida
      const au = g[0] - branca.u;
      const av = g[1] - branca.v;
      const da = Math.hypot(au, av);
      if (da < 1e-3) continue;
      const corte = Math.acos(Math.max(-1, Math.min(1, (au * nu + av * nv) / da)));
      if (corte > 1.05) continue; // fino demais
      if (!livre(bolas, [branca.u, branca.v], g, [0, i]) || !livre(bolas, [b.u, b.v], [cu, cv], [0, i])) continue;
      lista.push({ ang: Math.atan2(av, au), bola: i, cacapa: c, corte });
    }
  }
  return lista;
}

const dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/* Mira com ímã: perto de uma tacada que encaçapa, a linha gruda nela.
   O que a linha mostra é o que acontece ao soltar. */
export function mirar(bolas, ang, ima = 0.15) {
  let melhor = null;
  for (const t of tacadas(bolas)) {
    const e = Math.abs(dif(ang, t.ang)) + t.corte * 0.03;
    if (e < ima && (!melhor || e < melhor.e)) melhor = { ...t, e };
  }
  return melhor || { ang, bola: -1, cacapa: -1 };
}

/* Para desenhar a linha: até onde a branca vai e para onde sai a bola atingida. */
export function trajeto(bolas, ang) {
  const b0 = bolas[0];
  const du = Math.cos(ang);
  const dv = Math.sin(ang);
  let t = Infinity;
  let bate = -1;
  for (let i = 1; i < bolas.length; i++) {
    const b = bolas[i];
    if (b.estado !== 'mesa') continue;
    const ru = b.u - b0.u;
    const rv = b.v - b0.v;
    const p = ru * du + rv * dv;
    const h = 4 * R * R - (ru * ru + rv * rv - p * p);
    if (p <= 0 || h <= 0) continue;
    const s = p - Math.sqrt(h);
    if (s < t) { t = s; bate = i; }
  }
  const tu = du > 0 ? (MU - R - b0.u) / du : du < 0 ? (-MU + R - b0.u) / du : Infinity;
  const tv = dv > 0 ? (MV - R - b0.v) / dv : dv < 0 ? (-MV + R - b0.v) / dv : Infinity;
  const tab = Math.max(0, Math.min(tu, tv));
  if (tab < t) return { fim: [b0.u + du * tab, b0.v + dv * tab], bola: -1 };
  const fim = [b0.u + du * t, b0.v + dv * t];
  const b = bolas[bate];
  const d = Math.hypot(b.u - fim[0], b.v - fim[1]);
  return { fim, bola: bate, sai: [(b.u - fim[0]) / d, (b.v - fim[1]) / d] };
}

/* a branca caiu: volta para o centro, ou para o lugar livre mais perto dele */
export function repor(bolas, i = 0) {
  const b = bolas[i];
  for (let r = 0; r < 0.5; r += 0.03) {
    for (let a = 0; a < 6.28; a += 0.5) {
      const u = Math.cos(a) * r;
      const v = Math.sin(a) * r * 0.8;
      if (bolas.every((o, j) => j === i || o.estado !== 'mesa' || Math.hypot(o.u - u, o.v - v) > 2.3 * R)) {
        Object.assign(b, { u, v, vu: 0, vv: 0, estado: 'mesa', t: 0, cacapa: -1 });
        return b;
      }
    }
  }
  return b;
}
