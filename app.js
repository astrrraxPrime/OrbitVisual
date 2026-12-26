(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const home = byId('home');
  const page = byId('page');
  const header = document.querySelector('.topbar');
  const nav = byId('main-nav');
  const menu = document.querySelector('.menu-toggle');
  const mobile = matchMedia('(max-width: 1000px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const routes = ['overview', 'support'];
  const documents = { privacy: 'Политика конфиденциальности', terms: 'Пользовательское соглашение' };
  const hasPaths = document.documentElement.hasAttribute('data-routes');
  const downloads = [...document.querySelectorAll('a[download]')];

  for (const link of document.querySelectorAll('[data-contact]')) {
    const href = window.orbitConfig?.[link.dataset.contact];
    if (href) link.href = href;
  }
  for (const link of downloads) {
    link.addEventListener('click', () => setMenu(false));
  }

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    header.classList.toggle('expanded', open);
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  mobile.addEventListener('change', () => setMenu(false));
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!header.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      menu.focus();
    }
    if (e.target === menu && e.key === 'ArrowDown') {
      e.preventDefault();
      setMenu(true);
      nav.querySelector('a').focus({ preventScroll: true });
    }
  });

  const theme = byId('theme');
  const root = document.documentElement;
  function applyTheme(light) {
    root.dataset.theme = light ? 'light' : 'dark';
    theme.title = light ? 'Тёмная тема' : 'Светлая тема';
    theme.setAttribute('aria-label', light ? 'Включить тёмную тему' : 'Включить светлую тему');
    document.querySelector('meta[name=theme-color]').content = light ? '#f0f4f3' : '#090a0b';
  }
  applyTheme(root.dataset.theme === 'light');
  theme.addEventListener('click', () => {
    applyTheme(root.dataset.theme !== 'light');
    try { localStorage.setItem('orbit-theme', root.dataset.theme); } catch {}
  });

  let active;
  const items = [...nav.querySelectorAll('a[href^="#"]')];
  function highlight(route) {
    if (route === active) return;
    active = route;
    for (const item of items) {
      if (item.dataset.route === route) {
        item.setAttribute('aria-current', 'location');
        menu.querySelector('span').textContent = item.textContent.trim();
      } else item.removeAttribute('aria-current');
    }
  }
  function scrollState() {
    header.classList.toggle('compact', window.scrollY > 60);
    if (!home.hidden) {
      const current = routes.findLast(id => byId(id).getBoundingClientRect().top <= innerHeight * .35);
      highlight(current || 'overview');
    }
  }
  const routeNow = () => location.hash.slice(1) || (hasPaths && location.pathname.slice(1)) || 'overview';
  const url = id => !hasPaths ? '#' + id : id === 'overview' ? '/' :
    Object.hasOwn(documents, id) ? '/' + id : '/#' + id;
  function show(id, animate = false) {
    setMenu(false);
    const inner = Object.hasOwn(documents, id);
    const smooth = animate && !home.hidden && !inner && !reduced.matches;
    home.hidden = inner;
    page.hidden = !inner;
    if (inner) window.renderDocument(page, id);
    else page.replaceChildren();
    document.title = 'OrbitVisual — ' + (inner ? documents[id] : 'Твой стиль в Minecraft');
    const section = routes.includes(id) ? byId(id) : null;
    const top = section ? window.scrollY + section.getBoundingClientRect().top : 0;
    window.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'instant' });
    highlight(id);
    scrollState();
  }
  for (const link of document.querySelectorAll('a[href^="#"]')) {
    const id = link.hash.slice(1);
    link.dataset.route = id;
    link.href = url(id);
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      if (link.href !== location.href) history.pushState(null, '', link.href);
      show(id, true);
    });
  }
  history.scrollRestoration = 'manual';
  window.addEventListener('popstate', () => show(routeNow()));
  window.addEventListener('scroll', scrollState, {passive:true});
  window.addEventListener('resize', scrollState);
  show(routeNow());

  const fireflies = document.querySelector('.fireflies');
  for (let i=0; i<52; i++) {
    const light = document.createElement('i');
    light.style.cssText = 'left:' + (i*37.81 % 100) + '%;top:' + (11 + i*29.57 % 83) +
      '%;animation-duration:' + (9 + i%8) + 's;animation-delay:-' + (i*7.37%14) + 's';
    fireflies.append(light);
  }
  const reveal = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) if (isIntersecting) {
      target.classList.add('arrived');
      reveal.unobserve(target);
    }
  },{rootMargin:'0px 0px -3% 0px'});
  document.querySelectorAll('.chapter,.faq details,.support-links,.foot-grid').forEach(section => reveal.observe(section));
  document.querySelectorAll('.faq details').forEach((item,i) => item.style.setProperty('--delay',i*35+'ms'));
  document.addEventListener('pointerdown', e => {
    const target = e.target.closest('.download');
    if (!target || reduced.matches) return;
    const rect = target.getBoundingClientRect();
    const ring = document.createElement('i');
    ring.style.cssText = 'position:absolute;pointer-events:none;border-radius:100%;width:20px;height:20px;background:#ffffff30;left:' +
      (e.clientX-rect.x-10) + 'px;top:' + (e.clientY-rect.y-10) + 'px';
    target.append(ring);
    ring.animate([{transform:'scale(0)',opacity:1},{transform:'scale(18)',opacity:0}],{duration:480,easing:'ease-out'}).onfinish = () => ring.remove();
  });
})();
