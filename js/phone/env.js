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

// localStorage, wrapped: private browsing or blocked storage must never break the page.
export const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked: it just won't be remembered */ }
  },
};
