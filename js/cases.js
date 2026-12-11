// cases.js: the combined case study page (case-studies/index.html). Small and plain: no libraries.
//
//   1. Gentle fade-ins: each block marked data-fade rises softly into place the first time it comes
//      into view (the hidden starting state is in css/cases.css, switched on in the page's <head>).
//   2. The recordings: each video downloads only when it comes near the screen (its picture first,
//      then the video), plays (muted, looping) only while you can see it, and pauses when you can't.
//      Under "reduce motion" nothing plays by itself: you see the still.
//   3. The phone menu of the top bar (the same behaviour as on the home page).
//   4. The top bar on desktop: it slides away as you read, and back when you scroll up (js/nav-hide.js).

import { createNavHide } from './nav-hide.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
window.__casesReady = true;   // (the page's <head> checks this: see the fade-ins' safety net there)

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

// ---------- 2. The recordings ----------
// Phones only: on a data saver or a slow (2g/3g) connection, each recording shows its still picture and
// plays only when tapped (a second tap pauses it). Desktop never takes this path.
const conn = navigator.connection;
const phoneSaver = document.documentElement.classList.contains('mobile-site') && !!conn && (conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || ''));
for (const video of document.querySelectorAll('.recording__video')) {
  const figure = video.closest('.recording');
  let loaded = false;
  let wanted = false;   // (is it meant to be playing right now?)
  // Swap in the real addresses (kept in data- attributes so nothing downloads with the page).
  const load = () => {
    if (loaded) return;
    loaded = true;
    for (const source of video.querySelectorAll('source[data-src]')) source.src = source.dataset.src;
    video.load();
  };
  const play = () => { wanted = true; load(); video.play().then(() => figure.classList.add('is-playing')).catch(() => {}); };
  const pause = () => { wanted = false; video.pause(); figure.classList.remove('is-playing'); };
  // Some graphics chips can't decode a WebM mid-play ("decode error"): then this video carries on
  // with its MP4 copy instead.
  video.addEventListener('error', () => {
    const webm = video.querySelector('source[type="video/webm"]');
    if (!webm || !video.currentSrc.endsWith('.webm')) return;
    webm.remove();
    video.load();
    if (wanted) play();
  });

  // Its still picture, once it's within a screen or so of being seen.
  // (each observer can deliver several updates at once after a quick jump: the newest one counts)
  const latest = (entries) => entries[entries.length - 1];
  new IntersectionObserver((entries, io) => {
    if (!latest(entries).isIntersecting) return;
    video.poster = video.dataset.poster;
    if (!reduceMotion && !phoneSaver) load();
    io.disconnect();
  }, { rootMargin: '120% 0px' }).observe(video);

  // Plays while at least a third of it is on screen; pauses as soon as it leaves.
  // (Under "reduce motion" nothing plays by itself: the still stays.)
  if (phoneSaver) {
    figure.addEventListener('click', () => (video.paused ? play() : pause()));
    new IntersectionObserver((entries) => { if (!latest(entries).isIntersecting) pause(); }, { threshold: 0.35 }).observe(video);
  } else if (!reduceMotion) {
    new IntersectionObserver((entries) => (latest(entries).isIntersecting ? play() : pause()), { threshold: 0.35 }).observe(video);
  }
}

// ---------- Arriving at a chapter (case-studies/#agency, a link from the home page) ----------
// The browser jumps to the chapter at once, but the page grows a little as its fonts arrive, which
// left the chapter short of the top. So once the fonts are in, we put it exactly in place. Only after
// that do jumps glide (the index at the top), unless the visitor prefers less motion.
document.fonts.ready.then(() => {
  const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) target.scrollIntoView({ behavior: 'instant' });
  if (!reduceMotion) document.documentElement.style.scrollBehavior = 'smooth';
});

// ---------- 3. The phone menu ----------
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

// ---------- 4. The top bar on desktop: it steps aside while you read ----------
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
