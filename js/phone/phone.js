// phone.js: the phone's own experience, on top of the shared page (js/mobile/mobile.js loads it; the
// desktop film never does). Its styles are css/phone/phone.css, which js/device.js adds for phones only.
//
// This file starts each part, in order of what the visitor sees first:
//   1. the short loading screen and the summit arrival (the live 3D summit, or its still picture)
//   2. the top bar, the menu, the altitude meter and the thumb bar (js/phone/nav.js)
//   3. Work as "Trails" (js/phone/trails.js, loaded when Work comes near)
//   4. the other sections, phone versions (js/phone/sections.js)
//   5. the ways to reach me: "Send a message", WhatsApp, my email address (js/phone/contact.js)
//   6. small comforts: share, data saver, a gentle buzz (js/phone/extras.js)

import { initPhoneNav } from './nav.js';
import { initExtras } from './extras.js';
import { slowData, afterFirstView, loadLaterCss } from './env.js';
import { paintStillWord } from './moveword.js';
import { initPhoneFooter } from './footer.js';
import { initContactWays } from './contact.js';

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
// The same mountain-and-snow painting as desktop's loading screen: the snow sweeps down the mountain
// once, quickly, and it fades away onto the summit. It runs on CSS alone from the first paint (css/
// phone/phone.css), so it never waits for this script; here it is only tidied away once it's done.
const SUMMIT_AFTER = 2600;  // ms: the live summit is built no earlier than this (the words have settled)
const LOADER_DONE = 1500;   // ms: the snow (0.8 s), then the fade (0.5 s from 0.9 s)
const ARRIVAL = 950;        // ms: when the loading screen lifts off the words
function runLoader() {
  const loader = document.getElementById('loader');
  if (loader && html.dataset.mode === 'mobile' && !reduceMotion) {
    loader.setAttribute('aria-valuenow', '100');
    setTimeout(() => { loader.hidden = true; }, Math.max(0, LOADER_DONE - performance.now()));
  }
  setTimeout(() => window.dispatchEvent(new CustomEvent('phone:arrived')), Math.max(0, ARRIVAL - performance.now()));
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
// The hero's showreel button is a round ▶ on phones (its words are hidden from the eye in phone.css):
// this gives it its name for screen readers.
hero?.querySelector('.hero__reel')?.setAttribute('aria-label', 'Watch showreel');
if (home) {
  runLoader();
  // "move" on the still picture: plum with the sunrise's amber rim, painted sharp (js/phone/moveword.js;
  // the live summit's 3D word uses the same painter)
  paintStillWord(hero.querySelector('.hero__move'));
  // The live summit comes last: once the page has fully loaded and the words have settled in, at a quiet
  // moment. Until then the still picture of the same scene is the summit (it is what the eye sees
  // first), and the first view never waits for three.js or the trekker's files.
  const later = () => setTimeout(() => {
    if ('requestIdleCallback' in window) requestIdleCallback(startSummit, { timeout: 1500 });
    else startSummit();
  }, Math.max(0, SUMMIT_AFTER - performance.now()));
  if (document.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });
}
// 2. The top bar, the altitude meter and the thumb bar. ("Book a call" goes where the menu's does.)
const contactHref = document.querySelector('.nav__book')?.getAttribute('href') || '#contact';
initPhoneNav({ home, contactHref });

// 4. The other sections, phone versions (home page).
if (home) import('./sections.js').then((m) => m.initPhoneSections());
// The contact form, one question at a time (home page).
if (home) import('./askform.js').then((m) => m.initAskForm());

// 3. Work as Trails: set up once Work comes near (its pictures and code aren't needed before).
const work = document.getElementById('work');
if (work) {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    import('./trails.js').then((m) => m.initTrails());
  }, { rootMargin: '60% 0px' });
  io.observe(work);
}

// The footer, the same on the home page and the case study page: the portrait picture (js/phone/footer.js).
initPhoneFooter();

// The styles nothing needs for the first view: after it (css/phone/phone-later.css).
afterFirstView(loadLaterCss);

// 6. Small comforts: Share, a soft buzz when the summit arrival finishes.
initExtras();

// 5. The ways to reach me. (After Share, so the email line lands between the buttons and Share.)
initContactWays({ home, contactHref });
