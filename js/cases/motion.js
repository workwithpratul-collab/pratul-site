// motion.js: the movement both kinds of case-study page share. GSAP comes from the site's own copy
// (js/vendor/), the same version as the home page. Only transform, opacity and clip-path ever move.
// Rules of the look: calm, slow, easing out. "Reduce motion": none of it runs.

import { gsap } from '../vendor/gsap@3.15.1/index.js';
import { ScrollTrigger } from '../vendor/gsap@3.15.1/ScrollTrigger.js';
import { SplitText } from '../vendor/gsap@3.15.1/SplitText.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
export { gsap, ScrollTrigger, SplitText };

const html = document.documentElement;
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
export const EASE = 'expo.out';
// Do the arrivals play? (The page's <head> decides; if this script came too late, everything already shows.)
export const arrivals = () => html.classList.contains('cases-fade');

// Start a page: run its set-up, then tell the safety net in the <head> that all is well. If anything goes
// wrong, show the whole page at once instead of leaving something hidden.
export function start(setUp) {
  try {
    setUp();
    window.__casesReady = true;
  } catch (err) {
    console.error('[cases]', err);
    html.classList.remove('cases-fade');
  }
}

// Run fn once, the first time el is properly in view.
export function whenSeen(el, fn, margin = '0px 0px -14% 0px') {
  const io = new IntersectionObserver((entries) => {
    if (!entries[entries.length - 1].isIntersecting) return;
    io.disconnect();
    fn(el);
  }, { rootMargin: margin });
  io.observe(el);
}

// Split a text into pieces ('words', 'chars' or 'lines') that can each rise out of their own mask. Returns
// the pieces, and a way to put the text back exactly as it was once they've landed. (Screen readers always
// hear the whole sentence.)
export function rise(el, type) {
  const split = SplitText.create(el, { type: type === 'chars' ? 'words,chars' : type, mask: type, [`${type}Class`]: 'piece', aria: 'auto' });
  el.classList.add('is-in');
  return { pieces: split[type], done: () => split.revert() };
}
// Has the browser just carried a card's screens into this page (or back)? Then nothing here arrives again.
// (The page's <head> notes it as the page first shows, so only ask after that: see fontsReady.)
export const fromCard = () => html.classList.contains('from-card');
// The fonts first (their letters have their own widths), but never wait long for them; and one drawn frame.
export const fontsReady = () => Promise.race([document.fonts.ready, new Promise((r) => { setTimeout(r, 900); })])
  .then(() => new Promise((r) => { requestAnimationFrame(r); }));

// ---------- Depth: as the page scrolls, the phone drifts a little further than the laptop ----------
export function depth(stage) {
  for (const device of stage.querySelectorAll('[data-depth]')) {
    // (px, while the stage crosses the whole screen; less on a small card, so the phone never leaves its stage)
    const share = device.dataset.depth === '1' ? 0.026 : 0.008;
    const far = () => Math.min(22, stage.offsetWidth * share);
    gsap.fromTo(device, { y: far }, { y: () => -far(), ease: 'none', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  }
}

// ---------- Under the mouse: the card tilts a few degrees, and a pool of light follows the cursor ----------
const TILT = 3.6;   // degrees, at the card's edge
export function cardHover(card) {
  if (!finePointer || reduceMotion) return;
  const spot = card.querySelector('.ccard__spot');
  let box = null;   // (where the card is, measured once as the mouse arrives, before it tilts)
  let to = null;
  const set = () => {   // (made on the first visit: most cards are never hovered)
    gsap.set(card, { transformPerspective: 1100 });
    const quick = (target, prop, duration) => gsap.quickTo(target, prop, { duration, ease: 'power3.out' });
    to = { tiltX: quick(card, 'rotationX', 0.7), tiltY: quick(card, 'rotationY', 0.7), x: quick(spot, 'x', 0.5), y: quick(spot, 'y', 0.5) };
  };
  card.addEventListener('pointerenter', (e) => {
    box = card.getBoundingClientRect();
    const x = e.clientX - box.left, y = e.clientY - box.top;
    if (!to) { gsap.set(spot, { x, y }); set(); }
    to.x(x, x); to.y(y, y);   // (the light starts under the cursor, not where it was last time)
  });
  card.addEventListener('pointermove', (e) => {
    if (!box) return;
    const x = e.clientX - box.left, y = e.clientY - box.top;
    to.tiltY((x / box.width - 0.5) * 2 * TILT);
    to.tiltX((0.5 - y / box.height) * 2 * TILT);
    to.x(x); to.y(y);
  });
  card.addEventListener('pointerleave', () => { box = null; to?.tiltX(0); to?.tiltY(0); });
  window.addEventListener('scroll', () => { if (box) box = card.getBoundingClientRect(); }, { passive: true });
}

// ---------- The main buttons lean a few px towards the mouse ----------
// (with their own CSS property, "translate", so it never fights the button's press, which uses "transform")
export function magnet(button) {
  if (!finePointer || reduceMotion) return;
  const at = { x: 0, y: 0 };
  const lean = (x, y) => gsap.to(at, {
    x, y, duration: 0.6, ease: 'power3.out', overwrite: true,
    onUpdate: () => { button.style.translate = `${at.x.toFixed(2)}px ${at.y.toFixed(2)}px`; },
  });
  button.addEventListener('pointermove', (e) => {
    // (measured from where the button really belongs, not from where it has leant to)
    const b = button.getBoundingClientRect();
    lean((e.clientX - (b.left - at.x) - b.width / 2) * 0.16, (e.clientY - (b.top - at.y) - b.height / 2) * 0.22);
  });
  button.addEventListener('pointerleave', () => lean(0, 0));
}
