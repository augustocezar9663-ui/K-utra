(() => {
  const WA = 'https://wa.me/5569996074453?text=';
  const DEFAULT_MSG = 'Olá, Nay! Vim pelo site e quero agendar um horário.';
  const waLink = (msg) => WA + encodeURIComponent(msg);

  /* RSVP: the chosen service writes itself into the message */
  const form = document.querySelector('[data-rsvp]');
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
})();
