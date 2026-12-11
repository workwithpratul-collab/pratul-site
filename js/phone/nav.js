// nav.js (phones only): the phone's top bar, altitude meter and thumb bar.
//
//   - The top bar: slim, the wordmark and the menu button. It slides away while you scroll down and
//     comes back on a deliberate scroll up, by the same rule and numbers as desktop (js/nav-hide.js).
//     The menu itself (full screen, big links, "Book a call") is the page's own (js/pages/pages.js).
//   - The altitude meter (home page): a thin line down the right edge with a small camp for each part
//     of the page, from base camp (the hero) to the summit (contact). A small number counts the metres
//     as you scroll. Tap a camp to go there.
//   - The thumb bar: "Book a call" and "WhatsApp" at the foot of the screen, within a thumb's reach.
//     It appears once the hero has gone, and steps aside over the footer, while the menu or a Trail is
//     open, and while the keyboard is up.

import { createNavHide } from '../nav-hide.js';

const html = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// TODO(Pratul): your WhatsApp number, digits only with the country code: put it in content/contact.json and
// run  node tools/set-contact.mjs  (it writes it here and in index.html's footer).
const WHATSAPP_NUMBER = 'WHATSAPP_NUMBER';
const WHATSAPP_TEXT = "Hi Pratul, I saw your website and I'd like to talk about a project.";
// The WhatsApp link, and what a tap on it does while the number isn't set yet (shared with the contact
// section's "or message me on WhatsApp": js/phone/askform.js).
export const WHATSAPP_HREF = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_TEXT)}`;
export function onWhatsAppTap(e, { home = true, contactHref = '#contact' } = {}) {
  if (!WHATSAPP_NUMBER.includes('WHATSAPP')) return;
  // The number isn't set yet: do what the footer's WhatsApp link does (the contact form, with a short
  // note), or on other pages, go to the contact form on the home page.
  e.preventDefault();
  const footerLink = document.querySelector('a[data-placeholder="WHATSAPP_NUMBER"]');
  if (home && footerLink) footerLink.click();
  else location.href = contactHref;
}

// Something covers the page (the menu, a Trail): the meter and the thumb bar step aside.
const covered = () => html.classList.contains('ph-menu-open') || html.classList.contains('ph-trail-open');

// home: true on the home page; contactHref: where "Book a call" goes from this page.
export function initPhoneNav({ home, contactHref }) {
  const nav = document.getElementById('site-nav');
  if (!nav) return;
  initBar(nav);
  initThumbBar({ home, contactHref });
  if (home) initMeter();
}

// ---------- The top bar: away while you read, back when you ask ----------
function initBar(nav) {
  // (the menu's open state, on the page, so the meter and the thumb bar can step aside)
  new MutationObserver(() => {
    html.classList.toggle('ph-menu-open', nav.classList.contains('is-open'));
    update();
  }).observe(nav, { attributes: true, attributeFilter: ['class'] });

  const step = createNavHide(window.scrollY);
  let focused = false, lastY = window.scrollY, lastT = performance.now(), queued = false;
  function update() {
    queued = false;
    const y = window.scrollY, now = performance.now();
    // the scroll's speed in px per frame, as the desktop's smooth scroll reports it
    const velocity = (y - lastY) / Math.max((now - lastT) / 16.7, 1);
    lastY = y; lastT = now;
    const show = step(y, velocity, y < 8 || focused || nav.classList.contains('is-open'));
    nav.classList.toggle('ph-away', !show);
    html.classList.toggle('nav-shown', show);
  }
  window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  nav.addEventListener('focusin', () => { focused = true; update(); });
  nav.addEventListener('focusout', (e) => { focused = nav.contains(e.relatedTarget); update(); });
  update();
}

// ---------- The thumb bar ----------
function initThumbBar({ home, contactHref }) {
  const bar = document.createElement('div');
  bar.className = 'ph-thumb';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Get in touch');
  const wa = WHATSAPP_HREF;
  bar.innerHTML = `
    <a class="btn btn--primary ph-thumb__book" href="${contactHref}">Book a call<svg class="i" aria-hidden="true"><use href="#i-ne"/></svg></a>
    <a class="btn ph-thumb__chat" href="${wa}" rel="noopener noreferrer" target="_blank">
      <svg class="ph-thumb__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 18.5V7.5a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 7.5v6a2.5 2.5 0 0 1-2.5 2.5H9z"/><path d="M9 10h6M9 13h4"/></svg>WhatsApp</a>`;
  document.body.appendChild(bar);

  bar.querySelector('.ph-thumb__chat').addEventListener('click', (e) => onWhatsAppTap(e, { home, contactHref }));

  let pastHero = !home, overFooter = false, keyboard = false;
  const set = () => bar.classList.toggle('is-shown', pastHero && !overFooter && !keyboard && !covered());
  // After the hero (home), or once the page's opening has scrolled away (other pages).
  const first = home ? document.getElementById('hero') : document.querySelector('main > :first-child');
  if (first) {
    pastHero = false;
    new IntersectionObserver(([e]) => { pastHero = e.intersectionRatio < 0.2; set(); }, { threshold: [0, 0.2, 0.5] }).observe(first);
  }
  const footer = document.querySelector('.footer');
  if (footer) new IntersectionObserver(([e]) => { overFooter = e.isIntersecting; set(); }).observe(footer);
  // The keyboard is up: a text field has the focus (and the visible screen got much shorter).
  const typing = () => {
    const el = document.activeElement;
    const field = el && el.matches('input:not([type="checkbox"]):not([type="radio"]), textarea, select');
    const vv = window.visualViewport;
    keyboard = !!field || (vv ? vv.height < window.innerHeight * 0.72 : false);
    set();
  };
  document.addEventListener('focusin', typing);
  document.addEventListener('focusout', () => setTimeout(typing, 50));
  window.visualViewport?.addEventListener('resize', typing);
  new MutationObserver(set).observe(html, { attributes: true, attributeFilter: ['class'] });
  set();
}

// ---------- The altitude meter (home) ----------
// From base camp (the hero, 0 m) to the summit (contact, 4,800 m), along the right edge.
const CAMPS = [
  { id: 'hero', name: 'Base camp' },
  { id: 'services', name: 'Services' },
  { id: 'work', name: 'Work' },
  { id: 'process', name: 'Process' },
  { id: 'about', name: 'About' },
  { id: 'contact', name: 'Summit' },
];
const TOP_METRES = 4800;

function initMeter() {
  const camps = CAMPS.map((c) => ({ ...c, el: document.getElementById(c.id) })).filter((c) => c.el);
  if (camps.length < 2) return;
  const meter = document.createElement('nav');
  meter.className = 'ph-meter';
  meter.setAttribute('aria-label', 'Altitude: jump to a part of the page');
  meter.innerHTML = `
    <span class="ph-meter__line" aria-hidden="true"><span class="ph-meter__fill"></span></span>
    <span class="ph-meter__now" aria-hidden="true"><span class="ph-meter__metres">0 m</span><span class="ph-meter__camp"></span></span>
    ${camps.map((c, i) => `<button class="ph-meter__camp-dot" type="button" data-i="${i}" aria-label="${c.name}"></button>`).join('')}`;
  document.body.appendChild(meter);
  const fill = meter.querySelector('.ph-meter__fill');
  const now = meter.querySelector('.ph-meter__now');
  const metresEl = meter.querySelector('.ph-meter__metres');
  const campEl = meter.querySelector('.ph-meter__camp');
  const dots = [...meter.querySelectorAll('.ph-meter__camp-dot')];

  // Where each camp is along the climb (0..1 of the page's scroll), measured on load and resize.
  let marks = [];
  const measure = () => {
    const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    marks = camps.map((c) => Math.min(Math.max(c.el.getBoundingClientRect().top + window.scrollY, 0) / max, 1));
    marks[0] = 0;
    marks[marks.length - 1] = 1;
    dots.forEach((d, i) => d.style.setProperty('--at', marks[i].toFixed(4)));
  };

  // Tap a camp: go there.
  meter.addEventListener('click', (e) => {
    const dot = e.target.closest('.ph-meter__camp-dot');
    if (!dot) return;
    const c = camps[Number(dot.dataset.i)];
    const top = c.id === 'hero' ? 0 : c.el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  let raf = 0, idle = 0, lastCamp = -1;
  const update = () => {
    raf = 0;
    const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const p = Math.min(Math.max(window.scrollY / max, 0), 1);
    fill.style.transform = `scaleY(${p.toFixed(4)})`;
    now.style.setProperty('--at', p.toFixed(4));
    // (to the nearest 10 m, written as 4,800 m)
    metresEl.textContent = `${(Math.round((p * TOP_METRES) / 10) * 10).toLocaleString('en-GB')} m`;
    let at = 0;
    marks.forEach((m, i) => { if (p >= m - 0.002) at = i; });
    if (at !== lastCamp) {
      lastCamp = at;
      campEl.textContent = camps[at].name;
      dots.forEach((d, i) => { d.classList.toggle('is-passed', i <= at); i === at ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'); });
    }
    // Shown once the visitor has left the hero; the camp's name shows while moving, then fades.
    meter.classList.toggle('is-shown', window.scrollY > window.innerHeight * 0.35);
    meter.classList.add('is-moving');
    clearTimeout(idle);
    idle = setTimeout(() => meter.classList.remove('is-moving'), 1400);
  };
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener('resize', () => { measure(); update(); });
  // (the page grows as fonts, pictures and sections settle: measure again when it does)
  new ResizeObserver(() => { measure(); update(); }).observe(document.body);
  measure();
  update();
  meter.classList.remove('is-moving');
}
