// sections.js (phones only): the phone versions of the sections below the hero.
//
//   Services   the three service cards become a row to swipe through (dots below), and a
//              before/after picture you drag with your thumb (the café, before and after styling)
//   Process    the five steps become cards to swipe through (dots below), instead of the tall trail
//   Work       a still painting of the ridge and its prayer flags at the foot (no moving layers)
//   Tools      the ribbon keeps drifting; a tap pauses it, another tap lets it drift on
// All the words come from the page itself. About, testimonial, contact and footer are restyled in
// css/phone/phone.css only.

import { reduceMotion } from './env.js';

export function initPhoneSections() {
  const services = document.querySelector('.scards__list');
  if (services) swipeRow(services, 'Service');
  initCompare();
  initProcessCards();
  initWorkPainting();
  initToolsTap();
}

// ---------- A row to swipe through, with dots below ----------
// (the row scrolls sideways and snaps to each card: css/phone/phone.css; the dots follow, and a tap on
// one goes to its card)
function swipeRow(list, noun) {
  const items = [...list.children];
  if (items.length < 2) return;
  list.classList.add('ph-swipe');
  const dots = document.createElement('div');
  dots.className = 'ph-dots';
  dots.setAttribute('role', 'group');
  dots.setAttribute('aria-label', `${noun}s`);
  dots.innerHTML = items.map((_, i) => `<button type="button" class="ph-dots__dot" aria-label="${noun} ${i + 1} of ${items.length}"></button>`).join('');
  list.after(dots);
  const buttons = [...dots.children];
  const mark = (i) => buttons.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  mark(0);
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) mark(items.indexOf(e.target));
  }, { root: list, threshold: 0.6 });
  items.forEach((it) => io.observe(it));
  dots.addEventListener('click', (e) => {
    const i = buttons.indexOf(e.target.closest('.ph-dots__dot'));
    if (i < 0) return;
    list.scrollTo({ left: items[i].offsetLeft - list.offsetLeft - parseFloat(getComputedStyle(list).paddingLeft || 0), behavior: reduceMotion ? 'auto' : 'smooth' });
  });
}

// ---------- Services: the before / after picture ----------
// The same café pictures and labels as the desktop's exploded website. Drag anywhere on the picture
// (or use the arrow keys on its slider) to move the line between before and after.
function initCompare() {
  const cards = document.querySelector('.scards');
  const src = document.querySelector('.svx-play__compare');
  if (!cards || !src) return;
  const labels = [...document.querySelectorAll('.svx-play__labels span')].map((s) => s.textContent.trim());
  const after = src.querySelector(':scope > img')?.getAttribute('src');
  const before = src.querySelector('[data-svx-before-img]')?.getAttribute('src');
  if (!after || !before) return;
  const fig = document.createElement('figure');
  fig.className = 'ph-compare';
  fig.innerHTML = `
    <div class="ph-compare__labels" aria-hidden="true"><span>${labels[0] || ''}</span><span>${labels[1] || ''}</span></div>
    <div class="ph-compare__box" style="--split: 50%">
      <img src="${after}" alt="" width="346" height="236" loading="lazy" decoding="async" fetchpriority="low">
      <div class="ph-compare__before"><img src="${before}" alt="" width="346" height="236" loading="lazy" decoding="async" fetchpriority="low"></div>
      <span class="ph-compare__line" aria-hidden="true"><span class="ph-compare__knob">↔</span></span>
      <input class="ph-compare__range" type="range" min="0" max="100" value="50" aria-label="${(labels[0] || 'Before')} and ${(labels[1] || 'after').toLowerCase()}">
    </div>`;
  cards.appendChild(fig);
  const box = fig.querySelector('.ph-compare__box');
  const range = fig.querySelector('.ph-compare__range');
  const set = (pct) => {
    const v = Math.min(Math.max(pct, 0), 100);
    box.style.setProperty('--split', `${v}%`);
    range.value = String(Math.round(v));
  };
  range.addEventListener('input', () => set(Number(range.value)));
  // Thumb drags: sideways moves the line; up and down still scroll the page (css: touch-action pan-y).
  let dragging = false;
  const at = (e) => { const r = box.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
  box.addEventListener('pointerdown', (e) => { dragging = true; box.setPointerCapture?.(e.pointerId); at(e); });
  box.addEventListener('pointermove', (e) => { if (dragging) at(e); });
  const stop = () => { dragging = false; };
  box.addEventListener('pointerup', stop);
  box.addEventListener('pointercancel', stop);
}

// ---------- Process: one card per step ----------
function initProcessCards() {
  const process = document.getElementById('process');
  const steps = process ? [...process.querySelectorAll('.trail__steps .step')] : [];
  if (!steps.length) return;
  const list = document.createElement('ol');
  list.className = 'ph-steps';
  list.setAttribute('role', 'list');
  list.innerHTML = steps.map((s) => `
    <li class="ph-step">
      <span class="ph-step__mark" aria-hidden="true">${s.querySelector('.step__mark')?.innerHTML || ''}</span>
      <p class="ph-step__count">${s.querySelector('.step__count')?.textContent.trim() || ''}</p>
      <h3 class="ph-step__name">${s.querySelector('.step__name')?.textContent.trim() || ''}</h3>
      <p class="ph-step__text">${s.querySelector('.step__text')?.textContent.trim() || ''}</p>
    </li>`).join('');
  process.querySelector('.process__head').after(list);
  swipeRow(list, 'Step');
}

// ---------- Work: a still painting of the ridge and its prayer flags ----------
// (the desktop's 3D ridge, drawn once as a quiet picture: far ranges paler, a string of flags between
// two poles. Interface colours only, from css/tokens.css through css/phone/phone.css.)
function initWorkPainting() {
  const work = document.getElementById('work');
  if (!work) return;
  const flags = [...Array(9)].map((_, i) => {
    const x = 78 + i * 26, y = 64 + Math.sin(((i + 0.5) / 9) * Math.PI) * 14;
    return `<rect class="ph-ridge__flag ph-ridge__flag--${i % 5}" x="${x}" y="${y.toFixed(1)}" width="15" height="19" rx="1.5" transform="rotate(${(i % 2 ? 3 : -3)} ${x + 7} ${y.toFixed(1)})"/>`;
  }).join('');
  const art = document.createElement('div');
  art.className = 'ph-ridge';
  art.setAttribute('aria-hidden', 'true');
  art.innerHTML = `<svg viewBox="0 0 390 170" preserveAspectRatio="xMidYMax slice">
    <path class="ph-ridge__far" d="M0 104 L44 78 L86 96 L140 58 L196 92 L248 66 L300 94 L352 70 L390 86 V170 H0Z"/>
    <path class="ph-ridge__mid" d="M0 128 L58 104 L112 122 L170 98 L232 126 L290 106 L350 124 L390 112 V170 H0Z"/>
    <line class="ph-ridge__pole" x1="66" y1="60" x2="66" y2="132"/>
    <line class="ph-ridge__pole" x1="324" y1="60" x2="324" y2="132"/>
    <path class="ph-ridge__string" d="M66 62 Q195 92 324 62"/>
    ${flags}
    <path class="ph-ridge__near" d="M0 150 Q100 132 200 146 T390 140 V170 H0Z"/>
  </svg>`;
  work.appendChild(art);
}

// ---------- Tools: a tap pauses the ribbon, another lets it drift on ----------
// (js/pages/tools.js already pauses it while it has the focus, and a tap gives it the focus; a second
// tap on a ribbon that already has the focus lets it go again)
function initToolsTap() {
  const ribbon = document.querySelector('[data-ribbon]');
  if (!ribbon) return;
  let hadFocus = false;
  ribbon.addEventListener('pointerdown', () => { hadFocus = document.activeElement === ribbon; });
  ribbon.addEventListener('click', () => {
    if (hadFocus) ribbon.blur();
    ribbon.classList.toggle('ph-paused', document.activeElement === ribbon);
  });
  ribbon.addEventListener('blur', () => ribbon.classList.remove('ph-paused'));
}
