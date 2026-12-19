// overview.js: the case studies' overview (case-studies/index.html).
//   1. the heading's words rise out of masks, "the work." last
//   2. each card arrives: its screens wipe into view, then its words rise
//   3. depth on scroll, and (with a mouse) the tilt, the light and the recordings on hover
//   4. the filter: the amber pill slides, the cards glide to their new places (GSAP Flip)

import { gsap, ScrollTrigger, reduceMotion, finePointer, arrivals, EASE, start, whenSeen, rise, fromCard, fontsReady, depth, cardHover } from './motion.js';
import { wireRecordings } from './recordings.js';
import { Flip } from '../vendor/gsap@3.15.1/Flip.js';

gsap.registerPlugin(Flip);
const list = document.querySelector('.ccards');
const cards = [...list.querySelectorAll('.ccard')];

start(() => {
  if (arrivals()) {
    heading();
    cards.forEach((card) => whenSeen(card, arrive));
  }
  for (const card of cards) {
    const inner = card.querySelector('.ccard__in'), stage = card.querySelector('.stage');
    if (!reduceMotion) depth(stage);
    cardHover(inner);
    wireRecordings(stage, finePointer ? { on: 'hover', hoverArea: inner } : { share: 0.6 });
  }
  filter(document.querySelector('[data-filters]'));
});

// ---------- 1. The heading ----------
function heading() {
  const title = document.querySelector('[data-title]');
  fontsReady().then(() => {
    if (fromCard()) { title.classList.add('is-in'); return; }
    const { pieces, done } = rise(title, 'words');
    const last = pieces.filter((w) => w.closest('em'));
    const first = pieces.filter((w) => !w.closest('em'));
    gsap.timeline({ onComplete: done })
      .from(first, { yPercent: 130, duration: 1.2, ease: EASE, stagger: 0.08 })
      .from(last, { yPercent: 130, duration: 1.4, ease: EASE, stagger: 0.1 }, '>-0.75');
  });
}

// ---------- 2. A card arrives ----------
function arrive(card) {
  const stage = card.querySelector('.stage'), words = card.querySelectorAll('[data-up]');
  if (fromCard() || stage.classList.contains('is-in')) return;   // (already shown: we came back from a project, or a filter was chosen first)
  stage.classList.add('is-in');
  words.forEach((w) => w.classList.add('is-in'));
  gsap.timeline()
    .fromTo(stage, { clipPath: 'inset(100% 0% 0% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.3, ease: EASE, clearProps: 'clipPath' })
    .from(stage.querySelectorAll('.device__lid'), { scale: 1.06, duration: 1.5, ease: EASE, clearProps: 'transform' }, 0)
    .from(words, { y: 26, opacity: 0, duration: 1, ease: EASE, stagger: 0.07, clearProps: 'transform,opacity' }, 0.35);
}

// ---------- 4. The filter ----------
function filter(group) {
  const pills = [...group.querySelectorAll('button.fpill')];
  const amber = group.querySelector('.fpills__on');
  const status = document.querySelector('[data-filter-status]');

  // The amber window sits exactly over the chosen pill.
  const place = () => {
    const pill = pills.find((b) => b.getAttribute('aria-pressed') === 'true');
    const left = pill.offsetLeft, right = amber.offsetWidth - left - pill.offsetWidth;
    const top = pill.offsetTop, bottom = amber.offsetHeight - top - pill.offsetHeight;
    amber.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px round 999px)`;
  };
  place();
  group.classList.add('is-ready');
  const sizes = new ResizeObserver(place);   // (the fonts arriving, the window changing)
  sizes.observe(amber);
  pills.forEach((b) => sizes.observe(b));

  group.addEventListener('click', (e) => {
    const pill = e.target.closest('button.fpill');
    if (!pill || pill.getAttribute('aria-pressed') === 'true') return;
    pills.forEach((b) => b.setAttribute('aria-pressed', String(b === pill)));
    place();
    // (on a phone the row scrolls sideways: bring the chosen pill into view)
    group.scrollTo({ left: pill.offsetLeft - (group.clientWidth - pill.offsetWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' });

    const want = pill.dataset.filter;
    const fits = (card) => want === 'all' || card.dataset.tags.split(' ').includes(want);
    const shown = cards.filter(fits).length;
    status.textContent = `Showing ${shown} ${shown === 1 ? 'project' : 'projects'}.`;
    const change = () => cards.forEach((card) => card.classList.toggle('is-out', !fits(card)));

    // Every card counts as arrived from now on (none may stay hidden, waiting to be scrolled to).
    document.querySelectorAll('.ccards .stage, .ccards [data-up]').forEach((el) => el.classList.add('is-in'));
    if (reduceMotion) { change(); return; }
    // Flip: note where every card is, change the list, then let each glide from its old place to its new one.
    // While they glide they're lifted out of the page's flow, so the grid would shrink to nothing and the
    // words below it would jump up over the cards. So the grid's height is held: at the old or the new
    // height, whichever is taller, and only once every card has landed does it ease to the new one.
    Flip.killFlipsOf(cards, true);
    gsap.killTweensOf(list);
    const before = Flip.getState(cards), oldHeight = list.offsetHeight;
    list.style.height = '';
    change();
    const newHeight = list.offsetHeight;
    Flip.from(before, {
      targets: cards,
      duration: 0.8,
      ease: 'power3.inOut',
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.7, delay: 0.15, ease: 'power2.out' }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.94, duration: 0.4, ease: 'power2.out' }),
      onComplete: () => {
        gsap.set(cards, { clearProps: 'all' });
        gsap.to(list, { height: newHeight, duration: oldHeight > newHeight ? 0.5 : 0, ease: 'power2.inOut', clearProps: 'height', onComplete: () => ScrollTrigger.refresh() });
      },
    });
    list.style.height = `${Math.max(oldHeight, newHeight)}px`;
  });
}
