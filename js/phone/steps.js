// steps.js (phones only): Process as a stack of cards, with a tiny trail above it.
//
// The five steps (their words come from the page's own trail) become a stack of cards: the current
// step on top, the next two peeking out behind it, a little lower and smaller. Swipe the top card
// left for the next step, right for the one before (or use the arrow buttons, or the arrow keys).
// It slides away and the next card comes forward.
//
// Above the stack: a small mountain trail with five camps, numbered 1 to 5. An amber dot climbs to
// the current step's camp; the camps already passed fill amber.
//
// How the stack works: every card sits in the same spot, and each one is told how deep it is in the
// pile (--d: 0 is the top). css/phone/phone.css turns that depth into an offset and a size, and
// animates any change. So moving on is just "current + 1": every card's depth changes by one, and
// they all glide to their new places together.
//
// The scroll turns the cards too: the stack is "sticky" in a box 1.8 screens taller than itself (the
// browser's own scrolling, never held), and every 40% of a screen scrolled there turns one card over,
// with the dot climbing to its camp. Forward only, like desktop: scrolling back up never turns them back
// (they stay at the furthest card reached; a reload starts fresh). Swiping still works: the scroll only sets the card when it crosses
// into a new step, so a swipe isn't undone by the next small scroll.

import { reduceMotion, buzz } from './env.js';

// The trail: five camps climbing from lower left to upper right (in the drawing's own units). Straight
// legs between them, so the dot can glide from camp to camp in a straight line and stay on the trail.
const CAMPS = [[22, 62], [96, 48], [160, 44], [228, 28], [298, 14]];
const SWIPE = 56;      // px: a drag at least this far moves on...
const FLICK = 0.45;    // ...or a quick flick (px per ms) of any length
const PER_CARD = 0.4;  // screens of scrolling for each card

export function initStepStack() {
  const process = document.getElementById('process');
  const steps = process ? [...process.querySelectorAll('.trail__steps .step')] : [];
  if (!steps.length) return;
  const text = (s, q) => s.querySelector(q)?.textContent.trim() || '';
  const words = steps.map((s) => ({ mark: s.querySelector('.step__mark')?.innerHTML || '', count: text(s, '.step__count'), name: text(s, '.step__name'), body: text(s, '.step__text') }));
  const n = words.length;

  // ---------- Build it ----------
  const box = document.createElement('div');
  box.className = 'ph-stack';
  box.innerHTML = `
    <svg class="ph-climb" viewBox="0 0 320 82" aria-hidden="true">
      <polyline class="ph-climb__path" points="${CAMPS.map((p) => p.join(',')).join(' ')}"/>
      <polyline class="ph-climb__done" points="${CAMPS.map((p) => p.join(',')).join(' ')}"/>
      ${CAMPS.map(([x, y], i) => `<g class="ph-climb__camp" data-i="${i}"><circle cx="${x}" cy="${y}" r="4.5"/><text x="${x}" y="${y + 18}">${i + 1}</text></g>`).join('')}
      <circle class="ph-climb__dot" r="6.5" cx="0" cy="0"/>
    </svg>
    <div class="ph-stack__deck" tabindex="0" role="group" aria-roledescription="card stack" aria-label="The five steps. Use the arrow keys or swipe to move between them.">
      <ol class="ph-stack__cards" role="list">
        ${words.map((w) => `
        <li class="ph-step">
          <span class="ph-step__mark" aria-hidden="true">${w.mark}</span>
          <p class="ph-step__count">${w.count}</p>
          <h3 class="ph-step__name">${w.name}</h3>
          <p class="ph-step__text">${w.body}</p>
        </li>`).join('')}
      </ol>
    </div>
    <div class="ph-stack__nav">
      <button class="ph-stack__arrow" type="button" data-go="-1" aria-label="Previous step"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button class="ph-stack__arrow" type="button" data-go="1" aria-label="Next step"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>
    <p class="visually-hidden" aria-live="polite"></p>`;
  // (the sticky stack's tall box: css/phone/phone.css)
  const run = document.createElement('div');
  run.className = 'ph-stack-run';
  run.appendChild(box);
  process.querySelector('.process__head').after(run);

  const deck = box.querySelector('.ph-stack__deck');
  const cards = [...box.querySelectorAll('.ph-step')];
  const [prevBtn, nextBtn] = box.querySelectorAll('.ph-stack__arrow');
  const live = box.querySelector('[aria-live]');
  const dot = box.querySelector('.ph-climb__dot');
  const done = box.querySelector('.ph-climb__done');
  const camps = [...box.querySelectorAll('.ph-climb__camp')];

  // How far along the trail each camp is (0..1 of its length): the amber line is drawn up to there.
  const legs = CAMPS.slice(1).map(([x, y], i) => Math.hypot(x - CAMPS[i][0], y - CAMPS[i][1]));
  const total = legs.reduce((a, b) => a + b, 0);
  const along = CAMPS.map((_, i) => legs.slice(0, i).reduce((a, b) => a + b, 0) / total);
  done.setAttribute('pathLength', '1');

  // ---------- Show step i ----------
  let current = 0;
  function show(i, { announce = true } = {}) {
    current = Math.min(Math.max(i, 0), n - 1);
    cards.forEach((card, k) => {
      const d = k - current;   // how deep in the pile (below 0: already swiped away)
      card.style.setProperty('--d', String(Math.min(Math.max(d, 0), 2)));
      card.classList.toggle('is-gone', d < 0);
      card.classList.toggle('is-deep', d > 2);
      card.classList.toggle('is-top', d === 0);
      // (only the top card is read out and reachable; the others are just paper behind it)
      card.toggleAttribute('inert', d !== 0);
      d === 0 ? card.removeAttribute('aria-hidden') : card.setAttribute('aria-hidden', 'true');
    });
    const [x, y] = CAMPS[current];
    dot.style.transform = `translate(${x}px, ${y}px)`;
    done.style.strokeDashoffset = String(1 - along[current]);
    camps.forEach((c, k) => { c.classList.toggle('is-passed', k <= current); c.classList.toggle('is-current', k === current); });
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === n - 1;
    if (announce) live.textContent = `${words[current].count}: ${words[current].name}. ${words[current].body}`;
  }
  const go = (step) => {
    const before = current;
    show(current + step);
    if (current !== before) buzz(6);
  };
  show(0, { announce: false });

  // ---------- The scroll turns the cards ----------
  // How far the stack has been held in place, in screens: one card for every PER_CARD of them.
  let fromScroll = 0;
  const place = () => {
    // (the stack sits in the middle of the screen, above the thumb bar)
    box.style.top = `${Math.max(64, (window.innerHeight - box.offsetHeight - 76) / 2).toFixed(0)}px`;
  };
  let raf = 0;
  const onScroll = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const held = parseFloat(box.style.top) - run.getBoundingClientRect().top;
      // (forward only: scrolling back up never turns the cards back; swipes and arrows still go both ways)
      const i = Math.max(fromScroll, Math.min(n - 1, Math.max(0, Math.floor(held / (window.innerHeight * PER_CARD)))));
      if (i !== fromScroll) { fromScroll = i; if (i !== current) show(i, { announce: false }); }   // (no read-out while scrolling)
    });
  };
  requestAnimationFrame(place);   // (measured with the next frame, not during the page's setup)
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { place(); onScroll(); });

  // ---------- The arrow buttons and the arrow keys ----------
  box.querySelector('.ph-stack__nav').addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b && !b.disabled) go(Number(b.dataset.go));
  });
  deck.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'Home') { e.preventDefault(); show(0); }
    else if (e.key === 'End') { e.preventDefault(); show(n - 1); }
  });

  // ---------- Swiping the top card ----------
  // Only sideways moves are ours: the deck has touch-action: pan-y (css), so an up-or-down thumb still
  // scrolls the page, and the browser then cancels our pointer (pointercancel: the card just settles).
  let drag = null;   // { id, x, y, t, dx, moving }
  const top = () => cards[current];
  const settle = () => {
    const card = top();
    card.style.transition = '';
    card.style.translate = '';
    card.style.rotate = '';
    drag = null;
  };
  deck.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, moving: false };
  });
  deck.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moving) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }   // (a scroll: not ours)
      if (Math.abs(dx) < 8) return;
      drag.moving = true;
      deck.setPointerCapture?.(e.pointerId);
    }
    drag.dx = dx;
    if (reduceMotion) return;   // (no sliding under "reduce motion": the swipe only switches, at the end)
    // Past the first or the last card, it gives a little, then holds (nothing further that way).
    const end = (dx > 0 && current === 0) || (dx < 0 && current === n - 1);
    const shown = end ? dx * 0.25 : dx;
    const card = top();
    card.style.transition = 'none';
    card.style.translate = `${shown.toFixed(1)}px 0`;
    card.style.rotate = `${(shown * 0.03).toFixed(2)}deg`;
  });
  const release = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { dx, moving, t } = drag;
    settle();
    if (!moving || e.type === 'pointercancel') return;
    const speed = Math.abs(dx) / Math.max(performance.now() - t, 1);
    if (Math.abs(dx) > SWIPE || speed > FLICK) go(dx < 0 ? 1 : -1);
  };
  deck.addEventListener('pointerup', release);
  deck.addEventListener('pointercancel', release);
}
