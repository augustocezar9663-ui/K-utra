// Abertura: o logo da inova INFORCEL nasce de um feixe de luz, o globo explode em faíscas,
// um reflexo atravessa as letras e, ao terminar o carregamento, o logo voa até o cabeçalho.
const $ = (s, r = document) => r.querySelector(s);

// faíscas em canvas: brasas subindo nas cores do logo + explosões a partir do globo
function sparks(canvas) {
  const ctx = canvas.getContext('2d');
  const COLORS = ['#4d8bff', '#19d3ff', '#2fe07a', '#ffd21f', '#a77bff', '#ffffff'];
  let W = 0, H = 0, dpr = 1, raf = 0, last = 0, alive = true, ambient = 0;
  const ps = [];
  const fit = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
  };
  fit();
  window.addEventListener('resize', fit);
  const add = (x, y, vx, vy, life, size, color) => ps.push({ x, y, vx, vy, life, max: life, size, color });
  function burst(x, y, n = 90, power = 1) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = (60 + Math.random() * 420) * power;
      add(x, y, Math.cos(a) * s, Math.sin(a) * s * 0.8, 0.6 + Math.random() * 1.1, 1 + Math.random() * 2.2, COLORS[(Math.random() * COLORS.length) | 0]);
    }
  }
  function frame(now) {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    // brasas do ambiente
    if (ambient > 0 && Math.random() < ambient * 0.9) {
      add(W * (0.2 + Math.random() * 0.6), H * (0.55 + Math.random() * 0.3), (Math.random() - 0.5) * 30, -20 - Math.random() * 60, 2 + Math.random() * 2.5, 0.6 + Math.random() * 1.4, COLORS[(Math.random() * 5) | 0]);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      p.life -= dt;
      if (p.life <= 0) { ps.splice(i, 1); continue; }
      p.vx *= 1 - 1.6 * dt; p.vy = p.vy * (1 - 1.6 * dt) + 40 * dt;
      const px = p.x, py = p.y;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const k = p.life / p.max;
      ctx.globalAlpha = Math.min(1, k * 1.6);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size * (0.4 + k);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(p.x + (p.x - px) * 0.6, p.y + (p.y - py) * 0.6); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  raf = requestAnimationFrame(frame);
  return {
    burst,
    set ambient(v) { ambient = v; },
    stop() { alive = false; cancelAnimationFrame(raf); window.removeEventListener('resize', fit); ctx.clearRect(0, 0, canvas.width, canvas.height); },
  };
}

export function createIntro(gsap, { reduced }) {
  const logo = $('.ld-logo');
  const tag = $('.ld-tag');
  const spacing = getComputedStyle(tag).letterSpacing;
  tag.innerHTML = [...tag.textContent].map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  if (reduced) {
    gsap.set('.ld-top', { opacity: 1 });
    gsap.set('.ld-bot', { clipPath: 'inset(49% 0% 0 0)' });
    gsap.set('.ld-tag span', { opacity: 1 });
    gsap.set('.ld-aurora', { opacity: 0.6 });
    return { ready: Promise.resolve(), exit: (tl) => tl.to('.loader', { opacity: 0, duration: 0.3 }) };
  }
  const fx = sparks($('.ld-sparks'));
  const globe = () => { const r = logo.getBoundingClientRect(); return [r.left + r.width * 0.467, r.top + r.height * 0.31]; };

  let ready;
  const done = new Promise((r) => { ready = r; });
  const tl = gsap.timeline({ delay: 0.15, onComplete: ready });
  tl.to('.ld-line', { opacity: 1, scaleX: 1, duration: 0.8, ease: 'expo.out' }, 0)
    .to('.ld-aurora', { opacity: 0.85, duration: 1.6, stagger: 0.15, ease: 'power2.out' }, 0.2)
    // a linha vira um feixe que escreve o INFORCEL da esquerda para a direita
    .to('.ld-line', { scaleY: 0, opacity: 0, duration: 0.35, ease: 'power2.in' }, 0.62)
    .set('.ld-scan', { opacity: 1, left: '0%' }, 0.7)
    .to('.ld-scan', { left: '100%', duration: 0.95, ease: 'power3.inOut' }, 0.7)
    .to('.ld-bot', { clipPath: 'inset(49% 0% 0 0)', duration: 0.95, ease: 'power3.inOut' }, 0.7)
    .fromTo('.ld-bot', { filter: 'brightness(3.2) saturate(1.6)' }, { filter: 'brightness(1) saturate(1)', duration: 1.2, ease: 'power2.out' }, 0.9)
    .to('.ld-scan', { opacity: 0, duration: 0.25 }, 1.6)
    .fromTo(logo, { scale: 1.12 }, { scale: 1, duration: 2.2, ease: 'power3.out' }, 0.7)
    // o "inova" cai do alto com desfoque e o globo explode em luz
    .fromTo('.ld-top', { opacity: 0, y: -46, filter: 'blur(14px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.75, ease: 'back.out(1.6)' }, 1.45)
    .add(() => { const [x, y] = globe(); fx.burst(x, y, 110, 1); }, 1.85)
    .fromTo('.ld-burst', { scale: 0, opacity: 1 }, { scale: 4.2, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out' }, 1.85)
    .fromTo('.ld-glow', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.out' }, 1.85)
    .fromTo(logo, { x: 0 }, { keyframes: { x: [0, -5, 4, -2, 0] }, duration: 0.35, ease: 'none' }, 1.85)
    // reflexo passando pelas letras
    .fromTo('.ld-shine', { backgroundPosition: '150% 0' }, { backgroundPosition: '-60% 0', duration: 1.1, ease: 'power2.inOut' }, 2.15)
    .to('.ld-tag span', { opacity: 1, duration: 0.5, stagger: { each: 0.025, from: 'center' }, ease: 'power1.out' }, 2.2)
    .fromTo('.ld-tag', { letterSpacing: '0.9em' }, { letterSpacing: spacing, duration: 1.4, ease: 'expo.out' }, 2.2)
    .add(() => { fx.ambient = 0.5; }, 2.0);

  // enquanto carrega: o brilho respira e o reflexo volta a passar
  const idle = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.4 });
  idle.fromTo('.ld-shine', { backgroundPosition: '150% 0' }, { backgroundPosition: '-60% 0', duration: 1.2, ease: 'power2.inOut' })
    .to('.ld-glow', { opacity: 0.6, duration: 1.3, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0);
  done.then(() => idle.play());

  // fim: o logo voa até o cabeçalho e a cortina some
  function exit(out, { brand, onReveal }) {
    idle.kill();
    const a = logo.getBoundingClientRect();
    const b = brand.getBoundingClientRect();
    const ok = b.width > 0 && a.width > 0;
    if (ok) brand.style.visibility = 'hidden';
    out.to('.ld-tag, .loader-foot, .loader-bar', { opacity: 0, y: 10, duration: 0.45, ease: 'power2.in' }, 0)
      .add(() => { const [x, y] = globe(); fx.burst(x, y, 70, 0.8); fx.ambient = 0; }, 0.05)
      .fromTo('.ld-shine', { backgroundPosition: '150% 0' }, { backgroundPosition: '-60% 0', duration: 0.7, ease: 'power2.inOut' }, 0)
      .to('.ld-glow', { opacity: 0, duration: 0.7 }, 0.2)
      .to('.loader-bg', { opacity: 0, duration: 1.0, ease: 'power2.inOut' }, 0.35)
      .to('.ld-sparks', { opacity: 0, duration: 0.8 }, 0.6)
      .add(onReveal, 0.55);
    if (ok) {
      out.to(logo, {
        x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2),
        scale: b.width / a.width, duration: 1.15, ease: 'power3.inOut',
      }, 0.15);
    } else {
      out.to(logo, { opacity: 0, scale: 1.2, duration: 0.8 }, 0.15);
    }
    out.add(() => { brand.style.visibility = ''; fx.stop(); }, 1.85);
    return out;
  }
  return { ready: done, exit };
}
