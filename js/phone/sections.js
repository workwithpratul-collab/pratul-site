// sections.js (phones only): the phone versions of the sections below the hero.
//
//   Services   the three services become an editorial list (tap a name to open its line), and
//              "one screen, many changes": a website built in a phone as you scroll (js/phone/morph.js)
//   Process    the five steps become a stack of cards to swipe, with a tiny trail above (js/phone/steps.js)
//   Work       a still painting of the ridge and its prayer flags at the foot (no moving layers)
//   Tools      the ribbon keeps drifting; a tap pauses it, another tap lets it drift on
// All the words come from the page itself. About, testimonial, contact and footer are restyled in
// css/phone/phone.css only.

import { initStepStack } from './steps.js';
import { afterFirstView } from './env.js';

export function initPhoneSections() {
  initServiceList();
  initMorphSlot();
  initStepStack();
  initWorkPainting();
  initToolsTap();
  initClosingRange();
}

// ---------- Services: an editorial list ----------
// Each service is one large serif line, with a hairline between them: no boxes, no icons. Tapping a name
// opens its short description (the card's own words) and closes the one that was open; tapping it again
// closes it. Each name is a real button that says whether it's open (aria-expanded).
function initServiceList() {
  const cards = [...document.querySelectorAll('.scards__list .scard')];
  if (!cards.length) return;
  const list = document.createElement('ul');
  list.className = 'ph-svc';
  list.setAttribute('role', 'list');
  list.innerHTML = cards.map((c, i) => {
    const name = c.querySelector('.scard__name');
    return `
    <li class="ph-svc__item">
      <h3 class="ph-svc__head"><button class="ph-svc__name" type="button" aria-expanded="false" aria-controls="ph-svc-${i}">
        <span>${name?.innerHTML || ''}</span><span class="ph-svc__mark" aria-hidden="true"></span></button></h3>
      <div class="ph-svc__panel" id="ph-svc-${i}" role="region" aria-label="${name?.textContent.trim() || ''}">
        <div class="ph-svc__inner"><p class="ph-svc__text">${c.querySelector('.scard__text')?.innerHTML || ''}</p></div>
      </div>
    </li>`;
  }).join('');
  document.querySelector('.scards__list').after(list);
  const buttons = [...list.querySelectorAll('.ph-svc__name')];
  // (a closed panel is also inert: its words can't be reached by keyboard or read out while hidden)
  const panels = buttons.map((b) => document.getElementById(b.getAttribute('aria-controls')));
  const set = (k, open) => {
    buttons[k].setAttribute('aria-expanded', String(open));
    buttons[k].closest('.ph-svc__item').classList.toggle('is-open', open);
    panels[k].inert = !open;
  };
  buttons.forEach((_, k) => set(k, false));
  list.addEventListener('click', (e) => {
    const b = e.target.closest('.ph-svc__name');
    if (!b) return;
    const k = buttons.indexOf(b);
    const open = b.getAttribute('aria-expanded') !== 'true';
    buttons.forEach((_, j) => set(j, j === k ? open : false));
  });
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

// ---------- The small mountain drawing: the page's closing signature ----------
// It sat between Contact and the footer's picture; on phones it moves to the very bottom of the page,
// under "PRATUL.dev / © 2026", full width. (The same drawing, only moved: css/phone/phone.css sizes it.)
function initClosingRange() {
  const range = document.querySelector('.contact__range');
  const footer = document.querySelector('.footer');
  if (range && footer) footer.appendChild(range);
}

// ---------- Services: "one screen, many changes" (js/phone/morph.js) ----------
// Its tall box is placed now (so the page's height never changes later); what goes inside it, and its
// script, come after the first view.
function initMorphSlot() {
  const host = document.querySelector('.scards');
  if (!host) return;
  const root = document.createElement('div');
  root.className = 'ph-morph';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('is-still');
  host.appendChild(root);
  afterFirstView(() => import('./morph.js').then((m) => m.initMorph(root)));
}
