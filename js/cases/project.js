// project.js: a project's own page (case-studies/<id>/index.html).
//   1. the opening: the name rises letter by letter, the screens settle in, the phone last
//   2. the thin amber reading line at the top
//   3. the story in three steps: the line draws itself with the scroll and each dot lights up
//   4. small labels, decisions and numbers arriving
//   5. the client's words: the stars fill one by one, then the quote fades in word by word
//   6. "Watch the recording": the full-screen player (js/cases/player.js)
//   7. the other projects: a row to drag
//   8. the main buttons lean towards the mouse

import { gsap, ScrollTrigger, SplitText, reduceMotion, finePointer, arrivals, EASE, start, whenSeen, rise, fromCard, fontsReady, depth, cardHover, magnet } from './motion.js';
import { wireRecordings } from './recordings.js';
import { initPlayer } from './player.js';

const $ = (s, from = document) => from.querySelector(s);
const $$ = (s, from = document) => [...from.querySelectorAll(s)];

start(() => {
  if (arrivals()) {
    opening();
    writing();
    quote();
  }
  if (!reduceMotion) {
    readingLine();
    story();
  }
  wireRecordings($('.project-media .stage'));
  $$('.recording').forEach((figure) => wireRecordings(figure));
  initPlayer($('[data-watch]'));
  nextRow($('[data-drag]'));
  $$('[data-magnet]').forEach(magnet);
});

// ---------- 1. The opening ----------
function opening() {
  const name = $('[data-name]'), stage = $('.project-media .stage');
  fontsReady().then(() => {
    if (fromCard()) { name.classList.add('is-in'); return; }
    const { pieces, done } = rise(name, 'chars');
    gsap.from(pieces, { yPercent: 130, duration: 1.1, ease: EASE, stagger: Math.min(0.035, 0.7 / pieces.length), onComplete: done });
  });
  whenSeen(stage, () => {
    stage.classList.add('is-in');
    if (fromCard()) return;
    gsap.timeline({ delay: 0.25 })
      .from(stage, { scale: 0.94, opacity: 0, duration: 1.3, ease: EASE, clearProps: 'transform,opacity' })
      .from($('.stage__glow', stage), { opacity: 0, duration: 1.8, ease: 'sine.inOut', clearProps: 'opacity' }, 0)
      .from($$('.device--phone', stage), { yPercent: 45, opacity: 0, duration: 1.4, ease: EASE, clearProps: 'transform,opacity' }, 0.55);
  }, '0px');
}

// ---------- 2. The reading line ----------
function readingLine() {
  const line = document.createElement('div');
  line.className = 'read-line';
  line.setAttribute('aria-hidden', 'true');
  document.body.appendChild(line);
  // (full when the writing is done, as the other projects come in)
  gsap.to(line, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.project-head', start: 0, endTrigger: '.next', end: 'top bottom', scrub: 0.3 } });
}

// ---------- 3. The story ----------
// Side by side on a wide screen (the line runs across), one under another on a phone (it runs down).
function story() {
  const box = $('.story'), line = $('.story__line'), fill = $('.story__fill'), dots = $$('.story__dot'), words = $$('.story__words');
  gsap.matchMedia().add({ wide: '(min-width: 901px)', tall: '(max-width: 900px)' }, ({ conditions: { tall } }) => {
    // (the line down the left ends exactly at the last dot, however long the words are)
    const measure = () => {
      if (tall) line.style.setProperty('--line-h', `${dots[2].getBoundingClientRect().top - dots[0].getBoundingClientRect().top}px`);
    };
    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);
    const along = tall ? 'scaleY' : 'scaleX';
    gsap.timeline({
      defaults: { ease: 'none' },
      // (clamp: on a tall screen the story is in view from the start; it still begins unlit)
      scrollTrigger: { trigger: box, start: 'clamp(top 78%)', end: tall ? 'clamp(bottom 55%)' : 'clamp(top 22%)', scrub: 0.6 },
    })
      .fromTo(dots, { '--lit': 0 }, { '--lit': 1, duration: 0.25, stagger: 0.95 }, 0)
      .fromTo(words, { opacity: 0.62 }, { opacity: 1, duration: 0.3, stagger: 0.95 }, 0)
      .fromTo(fill, { [along]: 0 }, { [along]: 1, duration: 1.9 }, 0.1);
    return () => ScrollTrigger.removeEventListener('refreshInit', measure);
  });
}

// ---------- 4. The writing ----------
function writing() {
  // A label is one short line with its amber mark (drawn in CSS): it's uncovered from the left.
  for (const label of $$('.project-words .part__label')) {
    whenSeen(label, () => {
      label.classList.add('is-in');
      gsap.fromTo(label, { clipPath: 'inset(0% 100% 0% 0%)', x: -10 }, { clipPath: 'inset(0% 0% 0% 0%)', x: 0, duration: 1.1, ease: EASE, clearProps: 'clipPath,transform' });
    });
  }
  // A decision's heading rises out of a mask, line by line.
  for (const title of $$('.decisions h3')) {
    whenSeen(title, () => {
      const { pieces, done } = rise(title, 'lines');
      gsap.from(pieces, { yPercent: 130, duration: 1.1, ease: EASE, stagger: 0.09, onComplete: done });
    });
  }
  // "What I built": the numbers slide in, one after another.
  const built = $('.built');
  whenSeen(built, () => {
    const numbers = $$('.built__num', built);
    numbers.forEach((n) => n.classList.add('is-in'));
    gsap.from(numbers, { x: -16, opacity: 0, duration: 0.9, ease: EASE, stagger: 0.12, clearProps: 'transform,opacity' });
  });
}

// ---------- 5. The client's words ----------
function quote() {
  const words = $('[data-words]');
  if (!words) return;
  const box = words.closest('.case-quote'), stars = $$('.star.is-on .star__fill', box);
  whenSeen(box, () => {
    const split = SplitText.create(words, { type: 'words', aria: 'auto' });
    words.classList.add('is-in');
    stars.forEach((s) => s.classList.add('is-in'));
    const t = gsap.timeline({ onComplete: () => split.revert() });
    if (stars.length) t.from(stars, { opacity: 0, scale: 0.4, transformOrigin: '50% 50%', duration: 0.6, ease: 'power3.out', stagger: 0.16, clearProps: 'all' });
    t.from(split.words, { opacity: 0, duration: 0.9, ease: 'sine.out', stagger: { amount: 1.1 } }, stars.length ? '>-0.3' : 0);
  }, '0px 0px -22% 0px');
}

// ---------- 7. The other projects ----------
function nextRow(row) {
  for (const card of $$('.ccard__in', row)) {
    const stage = $('.stage', card);
    if (!reduceMotion) depth(stage);
    cardHover(card);
    wireRecordings(stage, finePointer ? { on: 'hover', hoverArea: card } : { share: 0.7 });
  }
  if (!finePointer) return;   // (touch screens already swipe it, with the browser's own momentum and snapping)

  // Drag it with the mouse; let go while it's moving and it glides on.
  row.classList.add('can-drag');
  let from = null, moved = 0, speed = 0, last = null, glide = null;
  row.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.pointerType === 'touch') return;
    glide?.kill();
    from = { x: e.clientX, scroll: row.scrollLeft };
    last = { x: e.clientX, t: performance.now() };
    moved = speed = 0;
  });
  window.addEventListener('pointermove', (e) => {
    if (!from) return;
    moved = Math.max(moved, Math.abs(e.clientX - from.x));
    if (moved < 5) return;   // (a click with a shaky hand isn't a drag)
    row.classList.add('is-dragging');
    row.scrollLeft = from.scroll - (e.clientX - from.x);
    const now = performance.now();
    if (now > last.t) speed = speed * 0.6 + ((last.x - e.clientX) / (now - last.t)) * 0.4;   // (px per ms, smoothed)
    last = { x: e.clientX, t: now };
  });
  const letGo = () => {
    if (!from) return;
    from = null;
    row.classList.remove('is-dragging');
    if (moved < 5 || reduceMotion || performance.now() - last.t > 80) return;   // (held still before letting go: no glide)
    glide = gsap.to(row, { scrollLeft: row.scrollLeft + speed * 420, duration: 1.2, ease: 'power3.out' });
  };
  window.addEventListener('pointerup', letGo);
  window.addEventListener('pointercancel', letGo);
  row.addEventListener('wheel', () => glide?.kill(), { passive: true });
  row.addEventListener('dragstart', (e) => e.preventDefault());
  // A drag that ends on a card must not open it.
  row.addEventListener('click', (e) => {
    if (moved < 5) return;
    moved = 0;
    e.preventDefault();
    e.stopPropagation();
  }, true);
}
