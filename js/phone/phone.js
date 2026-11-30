// phone.js: the phone's own experience, on top of the shared page (js/mobile/mobile.js loads it; the
// desktop film never does). Its styles are css/phone/phone.css, which js/device.js adds for phones only.
//
// This file starts each part, in order of what the visitor sees first:
//   1. the short loading screen and the summit arrival (the live 3D summit, or its still picture)
//   2. the top bar, the menu, the altitude meter and the thumb bar (js/phone/nav.js)
//   3. Work as "Trails" (js/phone/trails.js, loaded when Work comes near)
//   4. the other sections, phone versions (js/phone/sections.js)
//   6. small comforts: share, copy, data saver, a gentle buzz (js/phone/extras.js)

import { initPhoneNav } from './nav.js';
import { initExtras } from './extras.js';
import { slowData } from './env.js';

const html = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
const hero = document.getElementById('hero');

// ---------- Can this phone run the live summit? ----------
// Weak phones (very little memory), "save data", a slow connection, "reduce motion" (the calm
// version) or no 3D at all: they get the still picture of the same scene instead.
// (?phone3d=1 or ?phone3d=0 forces the choice, for testing.)
function canRun3D() {
  if (params.has('phone3d')) return params.get('phone3d') === '1';
  if (html.dataset.mode !== 'mobile' || reduceMotion) return false;
  if (slowData()) return false;
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) return false;
  try {
    const c = document.createElement('canvas');
    if (!(c.getContext('webgl2') || c.getContext('webgl'))) return false;
  } catch { return false; }
  return true;
}

// ---------- 1. The loading screen (about a second) ----------
// The same mountain-and-snow painting as desktop's loading screen: the snow sweeps down the
// mountain once, quickly, and it fades away onto the summit. It doesn't wait for anything: the
// still picture is already there underneath, and the live summit takes over when it's ready.
// (css/phone/phone.css also hides it on its own after a few seconds, should this script fail.)
const LOADER_FILL = 850;    // ms for the snow to sweep down
const LOADER_FADE = 600;    // ms to fade away
function runLoader() {
  const loader = document.getElementById('loader');
  if (!loader || reduceMotion || html.dataset.mode !== 'mobile') { arrive(); return; }
  requestAnimationFrame(() => requestAnimationFrame(() => {
    loader.style.setProperty('--p', '1');
    loader.setAttribute('aria-valuenow', '100');
  }));
  // The number counts up with the snow (eased like it: quick at first, settling at 100).
  const pct = document.getElementById('loader-pct');
  const t0 = performance.now();
  const count = (now) => {
    const t = Math.min((now - t0) / LOADER_FILL, 1);
    if (pct) pct.textContent = String(Math.round(100 * (1 - Math.pow(1 - t, 3))));
    if (t < 1) requestAnimationFrame(count);
  };
  requestAnimationFrame(count);
  setTimeout(() => {
    loader.classList.add('is-done');
    arrive();
    setTimeout(() => { loader.hidden = true; }, LOADER_FADE + 50);
  }, LOADER_FILL + 150);
}

// ---------- The arrival: the hero's words settle in (css/phone/phone.css, .ph-arrived) ----------
let arrived = false;
function arrive() {
  if (arrived) return;
  arrived = true;
  html.classList.add('ph-arrived');
  window.dispatchEvent(new CustomEvent('phone:arrived'));
}

// ---------- The live summit ----------
async function startSummit() {
  if (!hero || !canRun3D()) return;
  try {
    const { createPhoneSummit } = await import('./summit3d.js');
    const summit = await createPhoneSummit({
      hero,
      // Can't keep up: back to the still picture, quietly.
      onSlow: () => { html.classList.remove('ph-live', 'hero-in'); setTimeout(() => summit.dispose(), 900); },
    });
    // (hero-in: the 3D "move" draws only while the hero is "in", as on desktop: world/heroword.js)
    html.classList.add('ph-live', 'hero-in');
    summit.arrived.then(() => window.dispatchEvent(new CustomEvent('phone:summit-arrived')));
  } catch (err) {
    console.warn('[phone] the live summit could not start; showing its picture', err);
    html.classList.remove('ph-live', 'hero-in');
  }
}

// ---------- Start ----------
const home = !!hero;   // (the home page; the case study page has no hero)
if (home) {
  html.classList.add('ph-intro');
  runLoader();
  // The live summit is built after the first paint, at low priority: the words and the still come first.
  if ('requestIdleCallback' in window) requestIdleCallback(startSummit, { timeout: 800 });
  else setTimeout(startSummit, 200);
}
// 2. The top bar, the altitude meter and the thumb bar. ("Book a call" goes where the menu's does.)
initPhoneNav({ home, contactHref: document.querySelector('.nav__book')?.getAttribute('href') || '#contact' });

// 4. The other sections, phone versions (home page).
if (home) import('./sections.js').then((m) => m.initPhoneSections());

// 3. Work as Trails: set up once Work comes near (its pictures and code aren't needed before).
const work = document.getElementById('work');
if (work) {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    import('./trails.js').then((m) => m.initTrails());
  }, { rootMargin: '150% 0px' });
  io.observe(work);
}

// 6. Small comforts: Share, tap the email to copy it, a soft buzz when the summit arrival finishes.
initExtras();
