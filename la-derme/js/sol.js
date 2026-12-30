// A luz da página acompanha o sol de Cacoal (11,44° S, 61,45° O, UTC-4).
window.Sol = (() => {
  const LAT = -11.437 * Math.PI / 180, LON = -61.453, mix = (a, b, t) => a + (b - a) * t, lim = (x, a, b) => Math.min(b, Math.max(a, x)), passo = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  // hora local em decimais
  const agora = (d = new Date()) => { const u = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600; return (u - 4 + 24) % 24; };
  const dia = (d = new Date()) => Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5);
  // altura do sol (seno) e lado (−1 nascente, +1 poente)
  const ceu = (h, n = dia()) => {
    const b = 2 * Math.PI * (n - 81) / 364, eq = (9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)) / 60;
    const dec = 23.45 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + n) / 365), ah = (h + (LON + 60) / 15 + eq - 12) * Math.PI / 12;
    const alt = Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(ah);
    return { alt, lado: Math.sin(ah) };
  };
  const cor = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  // luz da cena para uma hora: inclinação, cor direta e cor da sombra. Depois do pôr do sol acende a sanca, a luz que desce do teto;
  // "noite" (0..1) escurece mais a sala, para o dia que passa em segundos.
  const em = (h, noite = 0) => {
    const { alt, lado } = ceu(h), d = passo(-.07, .13, alt), baixo = 1 - passo(.05, .62, alt), sol = d > .5;
    const luz = sol ? cor([.345, .322, .286], lado < 0 ? [.385, .292, .205] : [.420, .272, .160], baixo) : cor([.300, .232, .186], [.400, .296, .226], noite);
    const amb = cor(cor([.775, .742, .724], [.560, .528, .526], noite), cor([.862, .846, .838], [.835, .798, .782], baixo), d);
    // a troca entre o sol e a sanca acontece no escuro
    const forca = passo(0, .42, Math.abs(d - .5));
    return { x: sol ? lado * .64 : -.16, y: sol ? mix(-.60, -.20, baixo) : -.82, luz: luz.map(v => v * forca), amb, dia: d, sanca: +!sol, alt, lado: sol ? lado : 0 };
  };
  const texto = h => { const m = Math.floor(h * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  return { agora, em, texto, ceu };
})();
