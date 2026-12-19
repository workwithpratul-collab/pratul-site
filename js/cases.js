// cases.js: what every page outside the home page shares: the case studies (the overview and each project's
// page), the privacy policy and the terms. Small and plain: no libraries.
//
//   1. Gentle fade-ins: each block marked data-fade rises softly into place the first time it comes
//      into view (the hidden starting state is in css/cases.css, switched on in the page's <head>).
//   2. The phone menu of the top bar (the same behaviour as on the home page).
//   3. The top bar on desktop: it slides away as you read, and back when you scroll up (js/nav-hide.js).
//
// The case studies add their own: js/cases/overview.js and js/cases/project.js (and the recordings,
// js/cases/recordings.js).

import { createNavHide } from './nav-hide.js';

// (The case studies say they're ready themselves, once their own script has started: js/cases/motion.js. The
// page's <head> checks this: see the safety net for the fade-ins there.)
if (!document.body.classList.contains('cases-page')) window.__casesReady = true;

// ---------- 1. Fade-ins ----------
const fades = document.querySelectorAll('[data-fade]');
if (document.documentElement.classList.contains('cases-fade')) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  // (the opening's blocks arrive one after another, a beat apart)
  document.querySelectorAll('.cases-open [data-fade]').forEach((el, i) => { el.style.transitionDelay = `${i * 0.12}s`; });
  fades.forEach((el) => io.observe(el));
}

// ---------- 2. The phone menu ----------
const nav = document.getElementById('site-nav');
const menuButton = nav.querySelector('.nav__menu');
const setOpen = (open) => {
  nav.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
};
menuButton.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
nav.querySelector('.nav__links').addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); menuButton.focus(); }
  // Tab stays inside the open menu (the bar's own links and buttons), so it never wanders behind it.
  if (e.key === 'Tab' && nav.classList.contains('is-open')) {
    const items = [...nav.querySelectorAll('a[href], button')].filter((el) => el.offsetParent);
    const i = items.indexOf(document.activeElement);
    const to = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i < 0 || i === items.length - 1 ? 0 : i + 1);
    e.preventDefault();
    items[to].focus();
  }
});
document.addEventListener('pointerdown', (e) => { if (!nav.contains(e.target)) setOpen(false); });

// ---------- 3. The top bar on desktop: it steps aside while you read ----------
// Exactly as on the home page: scrolling down slides it away; only a deliberate scroll up (or a
// quick flick) brings it back, as the soft blurred bar; pressing Tab into it always brings it back.
// At the very top of the page it's always there. The rule and its numbers are shared with the home
// page (js/nav-hide.js); the slide itself is in css/home.css. Phones keep their bar as it is.
if (document.documentElement.dataset.mode === 'film') {
  const root = document.documentElement;
  const navStep = createNavHide(window.scrollY);
  let navFocused = false;
  let lastY = window.scrollY;
  let lastT = performance.now();
  let queued = false;
  const updateNav = () => {
    queued = false;
    const y = window.scrollY;
    const now = performance.now();
    // How fast the page is moving, in px per frame (the home page's smooth scroll reports the same).
    // (after a pause the gap is long, so a first small move never looks like a flick)
    const velocity = (y - lastY) / Math.max((now - lastT) / 16.7, 1);
    lastY = y;
    lastT = now;
    const show = navStep(y, velocity, y < 8 || navFocused);
    nav.classList.toggle('is-shown', show);
    // (a class on the page too, the same as the home page's, for anything that must make room for the bar)
    root.classList.toggle('nav-shown', show);
  };
  // (at most once per frame, however many scroll events arrive)
  window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(updateNav); } }, { passive: true });
  nav.addEventListener('focusin', () => { navFocused = true; updateNav(); });
  nav.addEventListener('focusout', (e) => { navFocused = nav.contains(e.relatedTarget); updateNav(); });
  updateNav();
}

// ---------- Phones: the phone's own top bar, thumb bar and touches (js/phone/phone.js) ----------
// Loaded only on phones (and "calm"): the desktop page never runs it.
if (document.documentElement.dataset.mode !== 'film') import('./phone/phone.js');
