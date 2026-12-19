// footer.js (phones only): the footer, the same on the home page and the case study page.
//
// Both pages share one footer on phones, built by this one file (and css/phone/phone.css):
//   1. the portrait picture: the trekker on the summit, with the hands pointing up at him. The page's
//      <picture> only lists the wide desktop picture, so a phone-sized source is added in front of it
//      here (before the picture is fetched: it's lazy, and the footer is far down the page).
//   2. the picture settles softly into place as the footer arrives (on the home page js/pages/pages.js
//      already does this; the case study page never did, so its picture stayed zoomed in and spilled out
//      under its own fade: the "strip" above "Be the business they look up to").
//   3. the small mountain drawing lies behind "PRATUL.dev" and "© 2026". It lives once, in the home
//      page's Contact section; on the case study page it is borrowed from there (never copied).

import { reduceMotion } from './env.js';

// The portrait picture, for screens up to this wide (wider ones keep the wide desktop picture).
const PORTRAIT_MEDIA = '(max-width: 600px)';
// (relative to this file, so the paths work from the home page and from case-studies/ alike)
const pic = (name) => new URL(`../../assets/footer/${name}`, import.meta.url).href;

export function initPhoneFooter() {
  const footer = document.querySelector('.footer');
  if (!footer) return;
  usePortraitPicture(footer);
  settleOnArrival(footer);
  placeRange(footer);
}

// ---------- 1. The portrait picture ----------
function usePortraitPicture(footer) {
  const art = footer.querySelector('.footer__art');
  const img = art?.querySelector('img');
  if (!art || !img || art.querySelector('source')) return;   // (the case studies list it in the page itself)
  const source = document.createElement('source');
  source.media = PORTRAIT_MEDIA;
  source.type = 'image/webp';
  // 640 wide is plenty for a 360-wide phone at 1.75x; 941 (the picture's full size) for the rest
  source.srcset = `${pic('footer-summit-crowd-phone-640.webp')} 640w, ${pic('footer-summit-crowd-phone-941.webp')} 941w`;
  source.sizes = '100vw';
  // (the picture's real shape, so the page saves exactly the right room before it arrives)
  source.width = 941;
  source.height = 1672;
  art.prepend(source);
  // The CSS shows the whole portrait picture only once it's really in use (if this script never ran,
  // the wide picture keeps its old, wide box).
  art.classList.add('ph-portrait');
}

// ---------- 2. The picture settles into place as it arrives ----------
// (the same moment as on the home page: js/pages/pages.js, initFooter)
function settleOnArrival(footer) {
  if (footer.classList.contains('is-in')) return;
  if (reduceMotion) { footer.classList.add('is-in'); return; }
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    footer.classList.add('is-in');
    io.disconnect();
  }, { rootMargin: '0px 0px -10% 0px' });
  io.observe(footer);
}

// ---------- 3. The small mountain drawing, behind PRATUL.dev ----------
// It closes the page: moved to the footer's end, where css/phone/phone.css lays it behind the small print.
function placeRange(footer) {
  const range = document.querySelector('.contact__range');
  if (range) { footer.appendChild(range); return; }
  // The case study page has no Contact section: the drawing is fetched from the home page once the
  // footer comes near (the browser usually has that page already, from the visit).
  const home = footer.querySelector('.footer__mark')?.getAttribute('href');
  if (!home) return;
  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    try {
      const page = await fetch(new URL(home, location.href)).then((r) => (r.ok ? r.text() : ''));
      const drawing = new DOMParser().parseFromString(page, 'text/html').querySelector('.contact__range');
      if (drawing) footer.appendChild(document.importNode(drawing, true));
    } catch { /* no drawing: the footer reads just as well without it */ }
  }, { rootMargin: '100% 0px' });
  io.observe(footer);
}
