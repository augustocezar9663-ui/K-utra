(() => {
  const WA = 'https://wa.me/5569996074453?text=';
  const DEFAULT_MSG = 'Olá, Nay! Vim pelo site e quero agendar um horário.';
  const waLink = (msg) => WA + encodeURIComponent(msg);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* iOS Safari only shows :active presses once a touch listener exists */
  document.addEventListener('touchstart', () => {}, { passive: true });

  /* RSVP: the chosen service writes itself into the message */
  const form = document.querySelector('[data-rsvp]');
  const seal = document.querySelector('.invite__seal');
  let message = DEFAULT_MSG;

  if (form) {
    const slot = form.querySelector('[data-msg-service]');
    const mainLinks = document.querySelectorAll('[data-wa]');

    form.addEventListener('change', (event) => {
      const input = event.target;
      if (!input.matches('input[type="radio"]')) return;
      message = input.value;
      const name = document.createElement('span');
      name.className = 'is-picked is-inked';
      name.textContent = input.dataset.servico;
      slot.replaceChildren(': ', name);
      mainLinks.forEach((a) => { a.href = waLink(message); });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      /* the seal presses once more as the invitation goes out */
      if (seal && seal.animate) {
        const press = 'cubic-bezier(.3, .7, .2, 1)'; /* per leg, so the offsets below are real times */
        seal.animate(reduceMotion.matches
          ? [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }]
          : [{ scale: 1, easing: press }, { scale: 1.16, offset: 0.3, easing: press }, { scale: 0.93, offset: 0.65, easing: press }, { scale: 1 }],
        { duration: 520 });
      }
      const a = document.createElement('a');
      a.href = waLink(message);
      a.target = '_blank';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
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

  /* reservation dock: only when no other booking button is on screen */
  const dock = document.querySelector('[data-dock]');
  if (dock) {
    const dockLink = dock.querySelector('a');
    const watched = [form, document.querySelector('[data-close]'), document.querySelector('#endereco .actions'), document.querySelector('.foot')].filter(Boolean);
    const visible = new Map();
    const update = () => {
      const anyVisible = [...visible.values()].some(Boolean);
      const pastHero = form ? form.getBoundingClientRect().bottom < 0 : window.scrollY > 400;
      const on = !anyVisible && pastHero;
      dock.classList.toggle('is-on', on);
      dockLink.tabIndex = on ? 0 : -1;
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => visible.set(e.target, e.isIntersecting));
      update();
    });
    watched.forEach((el) => io.observe(el));
  }

  /* arrivals: prints dealt onto the satin, the signature written, the closing seal stamped.
     Only what starts below the fold is armed, so nothing already on screen blinks out.
     A host may name a cue inside it ([data-arrive-cue]) that decides when it plays; the
     writing moments wait until their line is well inside the screen. */
  const below = (el) => el.getBoundingClientRect().top > window.innerHeight;
  const waiting = new Set();
  const arrive = (hosts, margin) => {
    const armed = hosts.filter(below);
    if (!armed.length) return;
    const hostOf = new Map();
    const reveal = new IntersectionObserver((entries) => {
      entries
        .filter((e) => e.isIntersecting)
        .sort((x, y) => x.boundingClientRect.top - y.boundingClientRect.top || x.boundingClientRect.left - y.boundingClientRect.left)
        .forEach((e, k) => {
          const host = hostOf.get(e.target);
          host.style.setProperty('--d', `${Math.min(k, 5) * 80}ms`);
          host.dataset.motion = 'play';
          waiting.delete(host);
          reveal.unobserve(e.target);
        });
    }, { rootMargin: `0px 0px -${margin}% 0px` });
    armed.forEach((host) => {
      const cue = host.querySelector('[data-arrive-cue]') || host;
      hostOf.set(cue, host);
      host.dataset.motion = 'armed';
      waiting.add(host);
      reveal.observe(cue);
    });
  };
  arrive([...document.querySelectorAll('[data-arrive="deal"] > li')], 12);
  arrive([...document.querySelectorAll('[data-arrive]:not([data-arrive="deal"])')], 28);

  /* safety net: on a very tall or zoomed-out screen the end of the page may never let a cue reach
     its line, so anything armed that is on screen once the footer is reached plays anyway */
  const foot = document.querySelector('.foot');
  if (foot && waiting.size) {
    new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      waiting.forEach((host) => {
        const r = host.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) { host.dataset.motion = 'play'; waiting.delete(host); }
      });
    }).observe(foot);
  }
})();
