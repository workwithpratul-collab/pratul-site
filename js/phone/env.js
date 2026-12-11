// env.js (phones only): small facts about the phone, shared by the phone's parts.

export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Data saver: the visitor asked to save data, or the connection is slow (2g/3g). Videos then show their
// still picture and only play when tapped.
export function slowData() {
  const c = navigator.connection;
  return !!c && (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || ''));
}

// A gentle buzz (Android only: iPhones don't offer it to web pages). Each call is one short pulse,
// never a pattern; the callers only ever ask once per thing that happens.
const android = /Android/i.test(navigator.userAgent);
export function buzz(ms = 8) {
  if (!android || reduceMotion || typeof navigator.vibrate !== 'function') return;
  // (browsers only allow it once the visitor has touched the page: asking earlier is refused, noisily)
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try { navigator.vibrate(ms); } catch { /* not allowed here: no buzz */ }
}

// Small things to remember while the page is open (e.g. which Trails have been watched). Kept in memory
// only, never on the device (no localStorage, cookies or the like), so the site never needs a cookie
// notice: it all starts fresh on the next visit.
const memory = new Map();
export const store = {
  get(key, fallback) { return memory.has(key) ? memory.get(key) : fallback; },
  set(key, value) { memory.set(key, value); },
};

// After the first view: once the page has loaded and the one-second loading screen has lifted (and the
// first view has been painted). What isn't needed to show the first screen is fetched from here, so it
// never delays it.
const FIRST_VIEW = 1700;   // ms (the loader is done at 1.5 s: js/phone/phone.js)
export function afterFirstView(fn) {
  const go = () => setTimeout(fn, Math.max(0, FIRST_VIEW - performance.now()));
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
}

// The phone styles nothing needs for the first view (the Trail viewer, the inside of the phone in
// Services, the step-by-step form): css/phone/phone-later.css, added once, when first needed or
// after the first view, whichever comes first.
let laterCss = null;
export function loadLaterCss() {
  if (laterCss) return;
  laterCss = document.createElement('link');
  laterCss.rel = 'stylesheet';
  laterCss.href = new URL('../../css/phone/phone-later.css', import.meta.url).href;
  document.head.appendChild(laterCss);
}
