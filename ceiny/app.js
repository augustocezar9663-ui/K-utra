const reduz = matchMedia('(prefers-reduced-motion: reduce)');
const WHATS = '5595991640498';

/* Lente: revela a camada de linhas do busto num rastro suave. */
class Lente {
  constructor(el) {
    this.el = el;
    this.canvas = el.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.mask = document.createElement('canvas');
    this.mctx = this.mask.getContext('2d');
    this.pontos = [...el.querySelectorAll('.ponto')];
    const rota = el.dataset.rota ? JSON.parse(el.dataset.rota) : null;
    this.rota = rota || this.pontos.map(b => [parseFloat(b.style.getPropertyValue('--x')) / 100, parseFloat(b.style.getPropertyValue('--y')) / 100]);
    this.pos = [...this.rota[0]];
    this.i = 0; this.troca = 0; this.livre = 0; this.rastro = []; this.visivel = false; this.parado = false;
    this.img = new Image();
    this.img.src = el.dataset.linhas;
    this.img.decode().then(() => { this.pronta = true; this.mede(); this.marca(0); this.acorda(); }).catch(() => {});
    new ResizeObserver(() => this.mede()).observe(el);
    new IntersectionObserver(([e]) => { this.visivel = e.isIntersecting; this.acorda(); }).observe(el);
    el.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      this.mira = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
      this.livre = performance.now() + 2200;
      this.acorda();
    });
    this.pontos.forEach((b, i) => {
      const vai = () => { this.marca(i); this.mira = null; this.livre = 0; this.troca = performance.now() + 5000; if (reduz.matches) this.pos = [...this.rota[i]]; this.acorda(); };
      b.addEventListener('click', vai);
      b.addEventListener('focus', vai);
    });
  }
  marca(i) { this.i = i; this.pontos.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); }
  mede() {
    const r = this.el.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), k = Math.min(d, 1500 / r.width);
    this.canvas.width = r.width * k; this.canvas.height = r.height * k;
    this.mask.width = 300; this.mask.height = 240;
    this.acorda();
  }
  acorda() { if (!this.raf && this.visivel && this.pronta) this.raf = requestAnimationFrame(t => this.quadro(t)); }
  quadro(t) {
    this.raf = 0;
    const anda = !reduz.matches;
    if (anda && !this.parado && t > this.livre && t > this.troca) {
      if (this.troca) this.marca((this.i + 1) % this.rota.length);
      this.troca = t + 2900; this.mira = null;
    }
    const alvo = this.mira && t < this.livre ? this.mira : this.rota[this.i];
    const dt = Math.min(50, t - (this.t0 || t)); this.t0 = t;
    const f = anda ? 1 - Math.exp(-dt / (this.mira ? 90 : 420)) : 1;
    this.pos[0] += (alvo[0] - this.pos[0]) * f; this.pos[1] += (alvo[1] - this.pos[1]) * f;
    this.rastro.push([this.pos[0], this.pos[1], t]);
    while (this.rastro.length > 1 && t - this.rastro[0][2] > 620) this.rastro.shift();
    this.pinta(t);
    const quieto = Math.hypot(alvo[0] - this.pos[0], alvo[1] - this.pos[1]) < .001 && this.rastro.every(p => Math.hypot(p[0] - this.pos[0], p[1] - this.pos[1]) < .003);
    if (!(quieto && (this.parado || !anda) && t > this.livre)) this.acorda();
  }
  pinta(t) {
    const m = this.mctx, W = 300, H = 240, raio = +this.el.dataset.raio || 34;
    m.clearRect(0, 0, W, H);
    for (const [x, y, q] of this.rastro) {
      const v = 1 - (t - q) / 640, r = raio * (.55 + .45 * v);
      const g = m.createRadialGradient(x * W, y * H, 0, x * W, y * H, r);
      const a = x === this.pos[0] && y === this.pos[1] ? 1 : v * v * .22;
      g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.5, `rgba(0,0,0,${a * .85})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      m.fillStyle = g; m.fillRect(x * W - r, y * H - r, 2 * r, 2 * r);
    }
    const c = this.ctx, { width: w, height: h } = this.canvas;
    c.globalCompositeOperation = 'copy'; c.drawImage(this.mask, 0, 0, w, h);
    c.globalCompositeOperation = 'source-in'; c.drawImage(this.img, 0, 0, w, h);
  }
}
const lentes = [...document.querySelectorAll('.busto')].map(b => new Lente(b));
const pausa = document.querySelector('.pausa');
pausa.addEventListener('click', () => {
  const p = pausa.getAttribute('aria-pressed') !== 'true';
  pausa.setAttribute('aria-pressed', p);
  lentes.forEach(l => { l.parado = p; l.acorda(); });
});

/* Agendamento: monta a mensagem do WhatsApp. */
const form = document.querySelector('#form-agendar');
const caixas = [...form.elements.proc];
const saida = document.querySelector('#mensagem');
const botoes = [...document.querySelectorAll('.escolher')];
const segue = document.querySelector('.segue');
let noForm = false;
const junta = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
function texto() {
  const nome = form.elements.nome.value.trim();
  const procs = caixas.filter(c => c.checked).map(c => c.value);
  const turno = form.elements.turno.value;
  return `Oi, CEINY!${nome ? ` Aqui é ${nome}.` : ''} ` +
    (procs.length ? `Quero marcar ${junta(procs)}` : 'Quero marcar um horário') + (turno ? `, de preferência ${turno}.` : '.');
}
function atualiza() {
  saida.textContent = texto();
  botoes.forEach(b => {
    const on = caixas.find(c => c.value === b.dataset.proc).checked;
    b.setAttribute('aria-pressed', on);
    b.firstChild.textContent = on ? 'Escolhido' : 'Escolher';
  });
  barra();
}
function barra() {
  const n = caixas.filter(c => c.checked).length;
  if (n) segue.textContent = `Agendar ${n} ${n > 1 ? 'procedimentos' : 'procedimento'}`;
  segue.classList.toggle('fora', !n || noForm);
}
new IntersectionObserver(([e]) => { noForm = e.isIntersecting || e.boundingClientRect.top < 0; barra(); }).observe(document.querySelector('#agendar'));
form.addEventListener('input', atualiza);
form.addEventListener('submit', e => {
  e.preventDefault();
  window.open(`https://wa.me/${WHATS}?text=${encodeURIComponent(texto())}`, '_blank', 'noopener');
});
botoes.forEach(b => b.addEventListener('click', () => {
  const c = caixas.find(c => c.value === b.dataset.proc);
  c.checked = !c.checked;
  atualiza();
}));
atualiza();
