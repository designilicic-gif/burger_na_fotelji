// Burger Na Fotelji — zajednički JS za sve stranice
(() => {
  const root = document.documentElement;

  // Mobilni meni
  const toggle = document.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = root.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Zatvori meni' : 'Otvori meni');
    });
    document.querySelectorAll('.nav a').forEach(a =>
      a.addEventListener('click', () => {
        root.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Otvori meni');
      })
    );
  }

  // Pojavljivanje elemenata pri skrolu
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-in'));
  }

  // Početna: današnje radno vreme (0 = nedelja)
  const HOURS = { 0: '23:30', 1: null, 2: '22:30', 3: '22:30', 4: '22:30', 5: '23:30', 6: '23:30' };
  const today = document.querySelector('[data-today]');
  if (today) {
    const close = HOURS[new Date().getDay()];
    today.innerHTML = close
      ? `<strong>Danas 12 – ${close}h</strong>Ponedeljkom ne radimo`
      : `<strong>Danas ne radimo</strong>Vidimo se sutra od 12h`;
  }

  // Galerija: lightbox
  const items = [...document.querySelectorAll('.g-item button')];
  const lb = document.querySelector('.lightbox');
  if (items.length && lb) {
    const img = lb.querySelector('img');
    const cap = lb.querySelector('p');
    let i = 0;
    const show = n => {
      i = (n + items.length) % items.length;
      const src = items[i].querySelector('img');
      img.src = src.dataset.full || src.src;
      img.alt = src.alt;
      cap.textContent = items[i].closest('figure').querySelector('figcaption')?.textContent || '';
    };
    const open = n => { show(n); lb.classList.add('is-open'); lb.querySelector('.lb-close').focus(); };
    const close = () => { lb.classList.remove('is-open'); items[i].focus(); };
    items.forEach((b, n) => b.addEventListener('click', () => open(n)));
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => show(i - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(i + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
    });
  }

  // Godina u podnožju
  document.querySelectorAll('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));
})();
