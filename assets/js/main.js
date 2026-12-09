// Burger Na Fotelji — zajednički JS za sve stranice
(() => {
  const root = document.documentElement;

  // Mobilni meni
  const toggle = document.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = root.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.querySelectorAll('.nav a').forEach(a =>
      a.addEventListener('click', () => root.classList.remove('nav-open'))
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

  // Meni: aktivni tab prema sekciji na ekranu
  const tabs = document.querySelectorAll('.menu-tabs a');
  if (tabs.length) {
    const byId = new Map([...tabs].map(t => [t.getAttribute('href').slice(1), t]));
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        tabs.forEach(t => t.classList.remove('is-active'));
        const tab = byId.get(e.target.id);
        if (tab) {
          tab.classList.add('is-active');
          tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    byId.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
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

  // Kontakt forma (demo — ne šalje stvarno poruku)
  const form = document.querySelector('.form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      form.classList.add('is-sent');
      form.reset();
    });
  }

  // Godina u podnožju
  document.querySelectorAll('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));
})();
