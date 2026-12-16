(() => {
  'use strict';

  const config = window.orbitConfig;
  const app = document.querySelector('.app');
  const home = document.getElementById('home');
  const page = document.getElementById('page');
  const menu = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');
  const paths = document.documentElement.hasAttribute('data-routes');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const sections = ['overview', 'advantages'];
  const titles = {
    terms: 'Terms of Service',
    privacy: 'Privacy Policy'
  };

  history.scrollRestoration = 'manual';

  const address = route => {
    if (!paths) return '#' + route;
    if (route === 'overview') return '/';
    return sections.includes(route) ? '/#' + route : '/' + route;
  };

  function show(route, animate = false) {
    const inner = Object.hasOwn(titles, route);
    const samePage = inner === home.hidden;
    setMenu(false);
    app.classList.toggle('app--inner', inner);
    home.hidden = inner;
    page.hidden = !inner;
    document.title = 'OrbitVisual — ' + (inner ? titles[route] : 'Главная');
    if (inner) window.renderDocument(page, route);
    else page.replaceChildren();

    const section = sections.includes(route) ? document.getElementById(route) : null;
    const top = section ? Math.max(0, section.offsetTop - 40) : 0;
    const smooth = animate && samePage && !inner && !reducedMotion.matches;
    window.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
  }

  function navigate(route, animate = true) {
    const url = address(route);
    if (new URL(url, location.href).href !== location.href) history.pushState({}, '', url);
    show(route, animate);
  }

  function restore() {
    const route = location.hash.slice(1) || (paths ? location.pathname.slice(1) : '');
    show(route || 'overview');
  }

  for (const link of app.querySelectorAll('a[href^="#"]')) {
    const route = link.hash.slice(1);
    link.href = address(route);
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      navigate(route);
    };
  }
  for (const link of app.querySelectorAll('[data-contact]')) {
    link.href = config[link.dataset.contact];
  }

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
    if (open) nav.querySelector('a').focus({ preventScroll: true });
  }
  menu.onclick = () => setMenu(!nav.classList.contains('is-open'));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && !nav.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      menu.focus();
    }
  });
  window.addEventListener('popstate', restore);
  restore();
  if (location.hash) document.fonts.ready.then(() => {
    const route = location.hash.slice(1);
    if (sections.includes(route)) show(route);
  });
})();
