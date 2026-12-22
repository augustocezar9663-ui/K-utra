/* Viviane Vicente – behaviour.
   The booking ritual lives on the invitation: pick a service and a week, each chip takes a coat of
   polish, the message writes itself, the button catches the light, and a press rings through the
   gel and throws gold glitter. Around it the page answers the hand: the brush from the logo paints
   its line, photos lean and open into a viewer, seals stamp again, shortcut rings fill, the gold
   frame catches the light. Reduced motion keeps every state change and none of the travel. */
(() => {
  'use strict';
  const WA = 'https://wa.me/5569993858055?text=';
  const HELLO = 'Olá, Vivi! Vim pelo site e quero agendar';
  const waLink = (msg) => WA + encodeURIComponent(msg);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduce.matches;
  const canAnimate = typeof Element.prototype.animate === 'function';
  const EASE = 'cubic-bezier(.16, 1, .3, 1)';
  const PRESS = 'cubic-bezier(.3, .7, .2, 1)';
  const centre = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* the page is styled in full from here on, so state changes may ease (html:not(.is-ready) in the CSS) */
  void document.body.offsetWidth;
  document.documentElement.classList.add('is-ready');

  /* iOS Safari only shows :active presses once a touch listener exists */
  document.addEventListener('touchstart', () => {}, { passive: true });

  /* ---------- gold glitter: whatever is pressed throws some, from under the finger ---------- */
  const glitter = document.querySelector('[data-glitter]');
  const TINTS = ['#c8963e', '#b07d2b', '#e0b866', '#95682a', '#f0d596', '#bd6f7e'];
  const CUTS = ['', '', '', ' flake--dot', ' flake--gem'];
  const STEPS = 18;
  function burst(x, y, count, reach) {
    if (!glitter || !canAnimate || still() || glitter.childElementCount > 180) return;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('i');
      el.className = `flake${CUTS[(Math.random() * CUTS.length) | 0]}`;
      el.style.setProperty('--s', `${(4 + Math.random() * Math.random() * 9).toFixed(1)}px`);
      el.style.setProperty('--c', TINTS[(Math.random() * TINTS.length) | 0]);
      const a = (y < 120 ? 1 : -1) * Math.PI / 2 + (Math.random() - 0.5) * 2.7;   // a fan thrown upwards, or down from the header
      const v = (300 + Math.random() * 640) * reach;           // px/s
      const tau = 0.26 + Math.random() * 0.14;                  // air drag: a flake slows fast...
      const fall = 300 + Math.random() * 260;                   // ...and drifts down at this pace
      const dur = 0.95 + Math.random() * 0.55;
      const spin = (Math.random() - 0.5) * 900, flip = 9 + Math.random() * 14, ph = Math.random() * 6.3;
      const frames = [];
      for (let k = 0; k <= STEPS; k++) {
        const t = (k / STEPS) * dur, e = 1 - Math.exp(-t / tau);
        const dx = Math.cos(a) * v * tau * e;
        const dy = Math.sin(a) * v * tau * e + fall * (t - tau * e);
        frames.push({
          transform: `translate(${(x + dx).toFixed(1)}px, ${(y + dy).toFixed(1)}px) rotate(${(spin * t).toFixed(0)}deg) scaleX(${Math.cos(ph + flip * t).toFixed(2)})`,
          opacity: k / STEPS < 0.6 ? 1 : (1 - k / STEPS) / 0.4,
        });
      }
      glitter.appendChild(el);
      el.animate(frames, { duration: dur * 1000, easing: 'linear', fill: 'both' }).onfinish = () => el.remove();
    }
  }

  /* something heavier than a finger touches the cloth: assets/js/cetim.js sends a ring out from there */
  const ripple = (el, force) => {
    const [x, y] = centre(el);
    document.dispatchEvent(new CustomEvent('cetim:onda', { detail: { x, y, force } }));
  };

  /* ---------- buttons: a coat of gel that answers the hand ---------- */
  const glint = (el) => {
    if (!el || still()) return;
    el.classList.remove('is-glint');
    void el.offsetWidth;
    el.classList.add('is-glint');
  };
  document.querySelectorAll('[data-glint]').forEach((el) => {
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') glint(el); });
  });
  /* the gloss on the rim follows the pointer */
  const sheen = (b, e) => {
    const r = b.getBoundingClientRect();
    b.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
  };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !(e.target instanceof Element)) return;
    const b = e.target.closest('.btn--polish');
    if (b) sheen(b, e);
  }, { passive: true });
  /* the gel gives where it is pressed: a ring runs out through the coat, as it does through the satin */
  const dab = (el, x, y) => {
    if (still()) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--px', `${(x - r.left).toFixed(0)}px`);
    el.style.setProperty('--py', `${(y - r.top).toFixed(0)}px`);
    el.classList.remove('is-dab');
    void el.offsetWidth;
    el.classList.add('is-dab');
  };
  document.addEventListener('animationend', (e) => {
    if (e.animationName === 'dab' || e.animationName === 'glint') e.target.classList.remove(`is-${e.animationName}`);
  });
  /* a press gives (CSS), rings, catches the light and throws glitter */
  const press = (target, x, y) => {
    const b = target.closest('.btn, .bar__cta');
    if (b) dab(b, x, y);
    const g = target.closest('[data-glint]');
    if (g) glint(g);
    const t = target.closest('[data-burst]');
    if (t) burst(x, y, ...(t.matches('.btn') ? [48, 1.3] : [20, 0.8]));
  };
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !(e.target instanceof Element)) return;
    const b = e.target.closest('.btn--polish');
    if (b) sheen(b, e);
    press(e.target, e.clientX, e.clientY);
  }, { passive: true });
  /* a keyboard press answers from the middle of the button */
  document.addEventListener('click', (e) => {
    if (e.detail !== 0 || !(e.target instanceof Element)) return;
    const t = e.target.closest('.btn, .bar__cta, [data-burst]');
    if (t) press(t, ...centre(t));
  });

  /* ---------- wax seals stamp again when touched ---------- */
  function stamp(seal) {
    if (!seal || !canAnimate) return;
    seal.animate(still()
      ? [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }]
      : [
        { transform: 'none', easing: PRESS },
        { transform: 'scale(1.2) rotate(-8deg)', offset: 0.3, easing: PRESS },
        { transform: 'scale(.92) rotate(2deg)', offset: 0.62, easing: PRESS },
        { transform: 'none' },
      ], { duration: 560 });
  }
  document.querySelectorAll('[data-seal]').forEach((seal) => {
    seal.addEventListener('click', () => {
      stamp(seal);
      setTimeout(() => burst(...centre(seal), 24, 0.85), 330);   // as the seal meets the paper
    });
  });

  /* the farewell's button presses the farewell's seal, as the invitation's button presses its own */
  document.querySelectorAll('.close .btn').forEach((b) => b.addEventListener('click', () => stamp(document.querySelector('.close__seal'))));

  /* ---------- the booking ritual ---------- */
  const form = document.querySelector('[data-rsvp]');
  const inviteSeal = document.querySelector('.invite__seal');
  let message = `${HELLO} um horário.`;
  if (form) {
    const field = form.querySelector('[data-msg-field]');
    const service = form.querySelector('[data-msg-service]');
    const when = form.querySelector('[data-msg-when]');
    const send = form.querySelector('[type="submit"]');
    const links = document.querySelectorAll('[data-wa]');
    const inked = (text) => {
      const s = document.createElement('span');
      s.className = 'is-picked is-inked';
      s.textContent = text;
      return s;
    };
    let nudge = 0, touched = null;

    /* the coat runs from the side the finger lands on; the keyboard paints from the left */
    form.addEventListener('pointerdown', (e) => {
      const chip = e.target instanceof Element ? e.target.closest('.chip') : null;
      if (!chip) return;
      const r = chip.getBoundingClientRect();
      touched = { chip, side: e.clientX > r.left + r.width / 2 ? 'right' : 'left' };
    });
    form.addEventListener('change', (e) => {
      const input = e.target;
      if (!(input instanceof HTMLInputElement) || input.type !== 'radio') return;
      const chip = input.closest('.chip');
      const from = touched && touched.chip === chip ? touched.side : 'left';
      touched = null;
      if (chip) chip.dataset.from = from;
      if (input.name === 'quando') when.replaceChildren(' ', inked(input.value));
      else service.replaceChildren(inked(input.value));
      const s = form.querySelector('[name="servico"]:checked');
      const w = form.querySelector('[name="quando"]:checked');
      message = `${HELLO} ${s ? s.value : 'um horário'}${w ? ` ${w.value}` : ''}.`;
      if (field) field.value = message;
      links.forEach((a) => { a.href = waLink(message); });
      /* as the coat reaches the end of the chip a few flakes come off it; then the button catches the light */
      if (chip) setTimeout(() => { const r = chip.getBoundingClientRect(); burst(from === 'left' ? r.right - 14 : r.left + 14, r.top + r.height / 2, 16, 0.6); }, 430);
      clearTimeout(nudge);
      nudge = setTimeout(() => glint(send), 720);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      stamp(inviteSeal);
      const a = document.createElement('a');
      a.href = waLink(message);
      a.target = '_blank';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
  }

  /* ---------- the opening, timed against the invitation's own entrance, which CSS started at first paint ---------- */
  const passed = (() => {
    const invite = document.querySelector('.invite');
    const rise = invite && invite.getAnimations ? invite.getAnimations().find((a) => a.animationName === 'rise') : null;
    const now = document.timeline ? document.timeline.currentTime || performance.now() : performance.now();
    return rise && rise.startTime != null ? now - rise.startTime : 0;
  })();
  const after = (ms) => Math.max(0, ms - passed);
  /* the first stamp throws the first glitter */
  if (inviteSeal && !still() && scrollY < 40 && passed < 1400) setTimeout(() => { if (scrollY < 40) burst(...centre(inviteSeal), 26, 0.9); }, after(1010));

  /* ---------- the brush from the logo paints its line ---------- */
  const stroke = document.querySelector('[data-stroke]');
  if (stroke && canAnimate && !still() && passed < 2200) paintStroke(stroke);   // later than that, CSS has already shown the line
  function paintStroke(svg) {
    const line = svg.querySelector('.stroke__line');
    const brush = svg.querySelector('.stroke__brush');
    const drop = svg.querySelector('.stroke__drop');
    if (!line || !brush || !drop || typeof line.getTotalLength !== 'function') return;
    const L = line.getTotalLength();
    const at = (s) => line.getPointAtLength(Math.max(0, Math.min(L, s)));
    /* the tip rides the line; the handle leans back up-left, as the logo holds it, turning a little with the curve */
    const pose = (s) => {
      const p = at(s), a = at(s - 3), b = at(s + 3);
      const turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      return `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px) rotate(${(-128 + 0.55 * turn).toFixed(2)}deg)`;
    };
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const IN = 240, DUR = 1050, LIFT = 440, N = 42;
    const start = after(910);
    svg.style.animation = 'none';

    line.style.strokeDasharray = `${L}px ${L + 4}px`;   // the spare 2px keep the round cap off the paper until the brush lands
    const dash = [];
    for (let i = 0; i <= N; i++) dash.push({ strokeDashoffset: `${((L + 2) * (1 - ease(i / N))).toFixed(2)}px` });
    line.animate(dash, { duration: DUR, delay: start + IN, easing: 'linear', fill: 'backwards' });

    const total = IN + DUR + LIFT;
    const frames = [
      { offset: 0, transform: `${pose(0)} translate(-4px, -10px)`, opacity: 0, easing: 'ease-out' },
      { offset: IN / total, transform: pose(0), opacity: 1 },
    ];
    for (let i = 1; i <= N; i++) frames.push({ offset: (IN + (DUR * i) / N) / total, transform: pose(L * ease(i / N)) });
    frames[frames.length - 1].easing = EASE;
    frames.push({ offset: 1, transform: 'translate(234px, 22px) rotate(-128deg)' });
    brush.animate(frames, { duration: total, delay: start, easing: 'linear', fill: 'backwards' });

    /* a drop leaves the tip and lands at the end of the line */
    drop.animate([
      { transform: 'translate(-3.2px, -5px) scale(.2)', opacity: 0 },
      { transform: 'translate(-1.6px, -2.4px) scale(.85)', opacity: 1, offset: 0.55 },
      { transform: 'none', opacity: 1 },
    ], { duration: 420, delay: start + IN + DUR + 240, easing: 'cubic-bezier(.5, 0, .75, .3)', fill: 'backwards' });
  }

  /* ---------- the invitation's gold frame catches the light ---------- */
  document.querySelectorAll('[data-foil]').forEach((card) => {
    const foil = document.createElement('span');
    foil.className = 'foil';
    foil.setAttribute('aria-hidden', 'true');
    card.appendChild(foil);
    let fade = 0;
    const at = (e) => {
      const r = foil.getBoundingClientRect();
      foil.style.setProperty('--fx', `${(e.clientX - r.left).toFixed(0)}px`);
      foil.style.setProperty('--fy', `${(e.clientY - r.top).toFixed(0)}px`);
    };
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || still()) return;
      at(e);
      foil.classList.add('is-on');
    });
    card.addEventListener('pointerleave', () => foil.classList.remove('is-on'));
    card.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || still()) return;
      at(e);
      foil.classList.add('is-on');
      clearTimeout(fade);
      fade = setTimeout(() => foil.classList.remove('is-on'), 700);
    });
  });

  /* ---------- shortcut rings fill with polish as soon as a finger lands ---------- */
  document.querySelectorAll('.quicknav a').forEach((a) => {
    let drain = 0;
    const dip = () => {
      a.classList.add('is-dipped');
      clearTimeout(drain);
      drain = setTimeout(() => a.classList.remove('is-dipped'), 700);
    };
    a.addEventListener('pointerdown', dip);
    a.addEventListener('click', dip);
    a.addEventListener('pointercancel', () => a.classList.remove('is-dipped'));   // it was a scroll
  });

  /* ---------- photos lean under the pointer and gather the light where a finger presses ---------- */
  const shots = [...document.querySelectorAll('[data-shot]')];
  const leaning = (host, card, max) => {
    let raf = 0, px = 0, py = 0;
    const light = () => {
      const r = host.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (px - r.left) / r.width)), y = Math.min(1, Math.max(0, (py - r.top) / r.height));
      card.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
      return [x, y];
    };
    const lean = () => {
      raf = 0;
      const [x, y] = light();
      card.style.setProperty('--ry', `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
      card.style.setProperty('--rx', `${((0.5 - y) * 2 * max).toFixed(2)}deg`);
    };
    host.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || still()) return;
      px = e.clientX; py = e.clientY;
      host.classList.add('is-tilting');
      if (!raf) raf = requestAnimationFrame(lean);
    });
    host.addEventListener('pointerleave', () => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      host.classList.remove('is-tilting');
      ['--rx', '--ry'].forEach((p) => card.style.removeProperty(p));
    });
    host.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      px = e.clientX; py = e.clientY;
      light();
    });
  };
  shots.forEach((shot) => leaning(shot, shot.querySelector('.shot__card'), 6));
  /* the page's own photos throw glitter when tapped (a tap, not the start of a scroll) */
  document.querySelectorAll('[data-lean]').forEach((print) => {
    leaning(print, print, 5);
    print.addEventListener('click', (e) => burst(e.clientX, e.clientY, 26, 0.9));
  });

  /* ---------- album: a print opens into a viewer ---------- */
  const viewer = document.querySelector('[data-viewer]');
  if (viewer && shots.length && typeof viewer.showModal === 'function') {
    const root = document.documentElement;
    const frame = viewer.querySelector('.viewer__frame');
    const img = viewer.querySelector('[data-viewer-img]');
    const cap = viewer.querySelector('[data-viewer-cap]');
    const count = viewer.querySelector('[data-viewer-count]');
    const say = viewer.querySelector('[data-viewer-say]');
    let index = 0, target = 0, flight = null, leaving = null, arriving = null;
    const setAway = (i) => shots.forEach((s, k) => s.classList.toggle('is-away', k === i));
    const thumb = (i) => shots[i].querySelector('img');
    const card = (i) => shots[i].querySelector('.shot__card');
    const moving = () => (frame.getAnimations ? frame.getAnimations({ subtree: true }) : []);

    function show(i) {
      index = i;
      const t = thumb(i);
      img.style.setProperty('--ar', (t.getAttribute('width') / t.getAttribute('height')).toFixed(4));
      img.alt = t.alt;
      img.src = t.currentSrc || t.src;   /* the print already on screen, so the flight starts at once */
      cap.textContent = shots[i].querySelector('.shot__cap').textContent;
      count.textContent = `${i + 1} / ${shots.length}`;
      if (say) say.textContent = `Foto ${i + 1} de ${shots.length}: ${cap.textContent}`;
      const large = new URL(shots[i].dataset.large, location.href).href;
      if (large !== img.src) {
        const pre = new Image();
        pre.src = large;
        (pre.decode ? pre.decode() : Promise.resolve()).then(() => { if (index === i && viewer.open) img.src = large; }, () => {});
      }
    }
    /* the album card's place, for a viewer print at rest: a transform that lays the photo exactly over
       the thumbnail, and one that gives the paper the card's own margins and height */
    function place(i) {
      const t = thumb(i), c = card(i);
      const T = t.getBoundingClientRect(), F = frame.getBoundingClientRect();
      if (!T.width || !img.offsetWidth) return null;
      const s = t.offsetWidth / img.offsetWidth, deg = parseFloat(getComputedStyle(c).rotate) || 0, a = (deg * Math.PI) / 180;
      const cx = (img.offsetLeft + img.offsetWidth / 2) * s, cy = (img.offsetTop + img.offsetHeight / 2) * s;
      const x = T.left + T.width / 2 - F.left - (cx * Math.cos(a) - cy * Math.sin(a));
      const y = T.top + T.height / 2 - F.top - (cx * Math.sin(a) + cy * Math.cos(a));
      return {
        transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${deg}deg) scale(${s.toFixed(5)})`,
        paper: `translate(${(img.offsetLeft - t.offsetLeft / s).toFixed(2)}px, ${(img.offsetTop - t.offsetTop / s).toFixed(2)}px) scale(${(c.offsetWidth / s / frame.offsetWidth).toFixed(5)}, ${(c.offsetHeight / s / frame.offsetHeight).toFixed(5)})`,
        onScreen: T.bottom > 0 && T.top < innerHeight,
      };
    }

    function open(i) {
      if (viewer.open) return;
      target = i;
      show(i);
      root.classList.toggle('has-gutter', innerWidth > root.clientWidth);
      root.classList.add('is-viewing');
      viewer.showModal();
      if (!canAnimate) return;
      if (still()) { viewer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease' }); return; }
      const from = place(i);
      if (!from) return;
      setAway(i);
      const how = { duration: 560, easing: EASE };
      flight = frame.animate([{ transform: from.transform }, { transform: 'none' }], how);
      frame.animate([{ transform: from.paper }, { transform: 'none' }], { ...how, pseudoElement: '::before' });
      cap.animate([{ opacity: 0 }, { opacity: 0, offset: 0.15 }, { opacity: 1 }], { duration: 420, easing: 'ease' });
    }

    function close() {
      if (!viewer.open || viewer.classList.contains('is-closing')) return;
      /* wherever the print is, even halfway through opening or turning, it leaves from there */
      const at = getComputedStyle(frame), paper = getComputedStyle(frame, '::before').transform;
      const from = { transform: at.transform, opacity: at.opacity }, inked = getComputedStyle(cap).opacity;
      moving().forEach((a) => a.cancel());
      frame.style.transform = '';
      flight = leaving = arriving = null;
      const end = () => { if (viewer.open) { setAway(-1); viewer.close(); } };   // the card shows in the same frame the print leaves
      viewer.classList.add('is-closing');
      const to = canAnimate && !still() ? place(index) : null;
      if (!to || !to.onScreen) {
        setAway(-1);   // nothing flies back, so its place in the album must not stay empty
        if (!canAnimate) { end(); return; }
        viewer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease', fill: 'forwards' }).finished.then(end, end);
        return;
      }
      setAway(index);
      const how = { duration: 440, easing: 'cubic-bezier(.55, 0, .25, 1)', fill: 'forwards' };
      flight = frame.animate([from, { transform: to.transform, opacity: 1 }], how);
      frame.animate([{ transform: paper }, { transform: to.paper }], { ...how, pseudoElement: '::before' });
      cap.animate([{ opacity: inked }, { opacity: 0 }], { duration: 240, easing: 'ease', fill: 'forwards' });
      const ink = shots[index].querySelector('.shot__cap');
      flight.finished.then(() => { end(); ink.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease' }); }, end);
    }

    /* turning the page can be interrupted: a press while a print is leaving only changes which one
       comes back, and a press while one is arriving picks it up where it is. A print let go by a
       finger keeps the finger's speed */
    function go(dir, thrown = false) {
      if (!viewer.open || viewer.classList.contains('is-closing')) return;
      target = (target + dir + shots.length) % shots.length;
      if (flight) { moving().forEach((a) => a.finish()); flight = null; }   // opening: land first
      if (!canAnimate || still()) {
        frame.style.transform = '';
        show(target);
        if (canAnimate) frame.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 200, easing: 'ease' });
        return;
      }
      setAway(target);
      if (leaving) return;
      const now = getComputedStyle(frame);
      const x = now.transform === 'none' ? 0 : new DOMMatrix(now.transform).m41;
      const out = frame.animate([
        { transform: now.transform, opacity: now.opacity },
        { transform: `translateX(${(x - dir * (thrown ? 130 : 44)).toFixed(1)}px) rotate(${-dir * (thrown ? 4 : 1.5)}deg)`, opacity: 0 },
      ], { duration: thrown ? 200 : 160, easing: thrown ? 'cubic-bezier(.2, .5, .6, 1)' : 'cubic-bezier(.5, 0, .75, 0)', fill: 'forwards' });
      leaving = out;
      if (arriving) { arriving.cancel(); arriving = null; }
      frame.style.transform = '';
      out.finished.then(() => {
        leaving = null;
        show(target);
        arriving = frame.animate([
          { transform: `translateX(${dir * 44}px) rotate(${dir * 1.5}deg)`, opacity: 0 },
          { transform: 'none', opacity: 1 },
        ], { duration: 340, easing: EASE });
        out.cancel();
      }, () => { if (leaving === out) leaving = null; });
    }

    shots.forEach((shot, i) => shot.addEventListener('click', () => open(i)));
    viewer.querySelector('[data-viewer-prev]').addEventListener('click', () => go(-1));
    viewer.querySelector('[data-viewer-next]').addEventListener('click', () => go(1));
    viewer.querySelector('[data-viewer-close]').addEventListener('click', close);
    viewer.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    viewer.addEventListener('click', (e) => { if (e.target === viewer) close(); });
    viewer.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    /* the print follows the finger sideways; let go far enough and the page turns, else it settles back */
    let sx = 0, sy = 0, sid = -1, dx = 0, held = false;
    const settle = () => {
      if (!held) return;
      held = false;
      const from = frame.style.transform;
      frame.style.transform = '';
      if (from && canAnimate) frame.animate([{ transform: from }, { transform: 'none' }], { duration: 420, easing: EASE });
    };
    viewer.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || !e.isPrimary || e.target.closest('button')) return;
      sid = e.pointerId; sx = e.clientX; sy = e.clientY; dx = 0; held = false;
    });
    viewer.addEventListener('pointermove', (e) => {
      if (e.pointerId !== sid || flight && flight.playState === 'running') return;
      dx = e.clientX - sx;
      if (!held && Math.abs(dx) > 10 && Math.abs(dx) > 1.4 * Math.abs(e.clientY - sy)) held = true;
      if (held && !still() && !leaving) frame.style.transform = `translateX(${dx.toFixed(1)}px) rotate(${(dx * 0.018).toFixed(2)}deg)`;
    });
    viewer.addEventListener('pointerup', (e) => {
      if (e.pointerId !== sid) return;
      sid = -1;
      if (held && Math.abs(dx) > 50) { held = false; go(dx < 0 ? 1 : -1, true); } else settle();
    });
    viewer.addEventListener('pointercancel', () => { sid = -1; settle(); });
    viewer.addEventListener('close', () => {
      root.classList.remove('is-viewing', 'has-gutter');
      viewer.classList.remove('is-closing');
      if (viewer.getAnimations) [...viewer.getAnimations(), ...moving()].forEach((a) => a.cancel());
      frame.style.transform = '';
      flight = leaving = arriving = null;
      setAway(-1);
      shots[index].focus({ preventScroll: true });
    });
  }

  if (!('IntersectionObserver' in window)) return;

  /* header turns solid once the page moves */
  const bar = document.querySelector('[data-bar]');
  const sentinel = document.querySelector('[data-top-sentinel]');
  if (bar && sentinel) {
    new IntersectionObserver(([entry]) => {
      bar.classList.toggle('is-solid', !entry.isIntersecting);
    }).observe(sentinel);
  }

  /* reservation dock: only when no other booking button is on screen; it arrives with a glint */
  const dock = document.querySelector('[data-dock]');
  if (dock) {
    const dockLink = dock.querySelector('a');
    const watched = [form, document.querySelector('[data-close]'), document.querySelector('#contato .actions'), document.querySelector('.foot')].filter(Boolean);
    const visible = new Map();
    let on = false;
    const update = () => {
      const anyVisible = [...visible.values()].some(Boolean);
      const pastHero = form ? form.getBoundingClientRect().bottom < 0 : window.scrollY > 400;
      const next = !anyVisible && pastHero;
      if (next === on) return;
      on = next;
      dock.classList.toggle('is-on', on);
      dockLink.tabIndex = on ? 0 : -1;
      if (on) setTimeout(() => glint(dockLink), 380);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => visible.set(e.target, e.isIntersecting));
      update();
    });
    watched.forEach((el) => io.observe(el));
  }

  /* arrivals: prints dropped onto the satin, script lines written, the closing seal stamped.
     Only what starts below the fold is armed, so nothing already on screen blinks out.
     A host may name a cue inside it ([data-arrive-cue]) that decides when it plays; the
     writing moments wait until their line is well inside the screen. */
  const below = (el) => el.getBoundingClientRect().top > window.innerHeight;
  const waiting = new Map();   // cue: its host
  const play = (cues) => cues
    .map((cue) => [cue, cue.getBoundingClientRect()])
    .sort(([, x], [, y]) => x.top - y.top || x.left - y.left)
    .forEach(([cue], k) => {
      const host = waiting.get(cue);
      waiting.delete(cue);
      host.style.setProperty('--d', `${Math.min(k, 5) * 80}ms`);
      host.dataset.motion = 'play';
      const seal = host.querySelector('[data-seal]');
      if (seal) setTimeout(() => { burst(...centre(seal), 26, 0.9); ripple(seal, 1); }, 420);
      else if (k % 3 === 0 && host.querySelector('[data-shot]')) setTimeout(() => ripple(host, 0.7), k * 80 + 390);   // the print touches the cloth
    });
  const arrive = (hosts, margin) => {
    const armed = hosts.filter(below);
    if (!armed.length) return;
    const reveal = new IntersectionObserver((entries) => {
      const there = entries.filter((e) => e.isIntersecting).map((e) => e.target);
      there.forEach((cue) => reveal.unobserve(cue));
      play(there.filter((cue) => waiting.has(cue)));
    }, { rootMargin: `0px 0px -${margin}% 0px` });
    armed.forEach((host) => {
      const cue = host.querySelector('[data-arrive-cue]') || host;
      waiting.set(cue, host);
      host.dataset.motion = 'armed';
      reveal.observe(cue);
    });
  };
  arrive([...document.querySelectorAll('[data-arrive="deal"] > li')], 12);
  arrive([...document.querySelectorAll('[data-arrive]:not([data-arrive="deal"])')], 28);

  /* whoever stops with a line on screen, still short of its cue, gets it then. It also covers the end
     of the page, where a tall or zoomed-out screen may never bring the last lines up to theirs */
  let idle = 0;
  const onScroll = () => {
    clearTimeout(idle);
    if (!waiting.size) { window.removeEventListener('scroll', onScroll); return; }
    idle = setTimeout(() => play([...waiting.keys()].filter((cue) => {
      const r = cue.getBoundingClientRect();
      return r.top > 0 && r.bottom < window.innerHeight * 0.92;   // clear of the dock
    })), 350);
  };
  if (waiting.size) window.addEventListener('scroll', onScroll, { passive: true });
})();
