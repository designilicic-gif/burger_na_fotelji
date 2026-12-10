// Burger Na Fotelji — meni se učitava iz assets/data/meni.json
// Napomena: fetch ne radi kad se stranica otvori duplim klikom (file://).
// Za pregled koristi Go Live u VS Code-u; na hostingu radi normalno.
(() => {
  const DATA_URL = 'assets/data/meni.json';

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  const price = (n, valuta) => `${Number(n).toLocaleString('sr-RS')}<small>${esc(valuta)}</small>`;
  const pad = n => String(n).padStart(2, '0');

  // Sastojci za karticu na početnoj: bez „zemička“, najviše 4 stavke
  const ingredients = opis => String(opis || '')
    .split(/,\s*/)
    .map(s => s.trim())
    .filter(s => s && !/^zemička$/i.test(s))
    .slice(0, 4)
    .map(s => s.charAt(0).toUpperCase() + s.slice(1));

  fetch(DATA_URL)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(data => { renderMenuPage(data); renderFeatured(data); })
    .catch(err => {
      console.warn('Meni nije učitan (otvori sajt preko Go Live / servera):', err);
      const box = document.querySelector('[data-menu-content]');
      if (box) {
        box.innerHTML = `<p class="menu-status">Meni trenutno nije moguće učitati. Pogledaj ponudu na
          <a href="https://wolt.com/sr/srb/subotica/restaurant/burger-na-fotelji" target="_blank" rel="noopener">Wolt-u</a>
          ili nas pozovi.</p>`;
      }
    });

  // ---------- Stranica Meni ----------
  function renderMenuPage(data) {
    const content = document.querySelector('[data-menu-content]');
    const tabsBox = document.querySelector('[data-menu-tabs]');
    const switchBtns = document.querySelectorAll('.menu-switch [data-view]');
    if (!content || !tabsBox) return;

    let spy;

    const show = (view, { scroll = false } = {}) => {
      if (!data[view]) view = 'hrana';
      const karta = data[view];

      switchBtns.forEach(b => b.setAttribute('aria-selected', String(b.dataset.view === view)));
      document.body.classList.toggle('view-pica', view === 'pica');

      tabsBox.innerHTML = karta.kategorije
        .map(k => `<a href="#${esc(k.id)}">${esc(k.naziv)}</a>`).join('');

      content.innerHTML = karta.kategorije.map((k, i) => {
        const hasDesc = k.stavke.some(s => s.opis);
        const items = k.stavke.map(s => `
          <li class="menu-item">
            <div class="row">
              <h3>${esc(s.naziv)}${s.oznaka ? `<span class="badge">${esc(s.oznaka)}</span>` : ''}</h3>
              <span class="dots"></span>
              <span class="price">${price(s.cena, data.valuta)}</span>
            </div>
            ${s.opis ? `<p>${esc(s.opis)}</p>` : ''}
          </li>`).join('');
        return `
          <section class="menu-section ${hasDesc ? '' : 'is-compact'}" id="${esc(k.id)}">
            <div class="menu-section-head">
              <span class="num">${pad(i + 1)}</span>
              <h2>${esc(k.naziv)}</h2>
              ${k.opis ? `<p>${esc(k.opis)}</p>` : ''}
            </div>
            ${k.napomena ? `<p class="menu-note">${esc(k.napomena)}</p>` : ''}
            ${items ? `<ul class="menu-list">${items}</ul>` : ''}
          </section>`;
      }).join('');

      // Aktivni tab prema sekciji na ekranu
      if (spy) spy.disconnect();
      const tabs = [...tabsBox.querySelectorAll('a')];
      spy = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          tabs.forEach(t => t.classList.toggle('is-active', t.getAttribute('href') === '#' + e.target.id));
          const active = tabsBox.querySelector('.is-active');
          if (active) tabsBox.scrollTo({ left: active.offsetLeft - 24, behavior: 'smooth' });
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      content.querySelectorAll('.menu-section').forEach(s => spy.observe(s));

      if (scroll) {
        const top = document.querySelector('.menu-tabs').getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top - 76, behavior: 'smooth' });
      }
    };

    switchBtns.forEach(b => b.addEventListener('click', () => {
      history.replaceState(null, '', b.dataset.view === 'pica' ? '#pica' : '#meni');
      show(b.dataset.view, { scroll: window.scrollY > 300 });
    }));

    const fromHash = () => {
      const hash = location.hash.slice(1);
      const isCategory = id => document.getElementById(id)?.classList.contains('menu-section');
      // Klik na tab kategorije u istom prikazu: samo skrolujemo, bez ponovnog crtanja
      if (hash && isCategory(hash)) return;
      const view = hash === 'pica' || data.pica.kategorije.some(k => k.id === hash) ? 'pica' : 'hrana';
      show(view);
      // Ako adresa vodi na konkretnu kategoriju (npr. meni.html#kokteli)
      if (hash && hash !== 'pica' && hash !== 'meni') {
        const target = document.getElementById(hash);
        if (target) requestAnimationFrame(() => target.scrollIntoView());
      }
    };
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  // ---------- Početna: tri preporuke ----------
  function renderFeatured(data) {
    const box = document.querySelector('[data-featured]');
    if (!box) return;
    const picks = data.hrana.kategorije.flatMap(k => k.stavke).filter(s => s.preporuka).slice(0, 3);
    if (!picks.length) return;
    box.innerHTML = picks.map((s, i) => `
      <article class="chair-card ${i === 1 ? 'is-blush' : ''} reveal is-in">
        <span class="chair-num">Fotelja br. ${i + 1}</span>
        <h3>${esc(s.naziv)}</h3>
        ${s.slogan ? `<p class="tag">${esc(s.slogan)}</p>` : ''}
        <ul>${ingredients(s.opis).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="chair-price"><small>Cena</small><b>${Number(s.cena).toLocaleString('sr-RS')} <small>${esc(data.valuta)}</small></b></div>
      </article>`).join('');
  }
})();
