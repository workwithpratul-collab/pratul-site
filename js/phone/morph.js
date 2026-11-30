// morph.js (phones only): "One screen, many changes", in the Services section.
//
// One phone shows a website (the made-up "Aurel" studio, the same example client site as the desktop's
// exploded website) and, as you scroll past it, the site is built in front of you, one change at a
// time. The changes are the desktop's five layers (Film, Interaction, Layout, Commerce, Code) plus
// "Phone-ready" and "Speed":
//   1. Phone-ready  the laptop layout re-arranges into a phone's single column (grey boxes)
//   2. Layout       the grey boxes become the full-colour design
//   3. Film         the headline writes itself in
//   4. Interaction  the photos fade into place, and "Add" becomes "Added ✓"
//   5. Commerce     the page moves up and the booking section slides in and settles
//   6. Code         a quick flip to the code behind it, and back
//   7. Speed        a small score counts up to 100; then the phone rests on the finished site
// A small label under the phone names each change as it happens.
//
// How the scroll drives it: the phone sits in a tall box and is "sticky" inside it (the browser's own
// scrolling, never held or slowed by a script). The box is 1.5 screens taller than the phone, so the
// whole film takes about 1.5 screens of scrolling. Each frame works out `p`, how far through that you
// are (0 to 1), and render(p) places everything: it only changes transforms and opacity (and the
// score's number). It only moves forward: scrolling back up doesn't rewind it. A fast fling simply
// passes through.
//
// "Reduce motion": no film; the finished website, with the list of changes beside it.
// The pictures are three small webp crops of my project pictures (assets/mobile/morph-*.webp, ~27 KB),
// loaded lazily as the section comes near.

import { reduceMotion, loadLaterCss } from './env.js';

// The changes, in order: [name, what happens]. (The label shows "name · what happens".)
const STEPS = [
  ['Phone-ready', 'the layout re-arranges for a phone'],
  ['Layout', 'grey boxes become the design'],
  ['Film', 'the headline writes itself in'],
  ['Interaction', 'photos fade into place'],
  ['Commerce', 'booking slides in and settles'],
  ['Code', 'a look at the code behind it'],
  ['Speed', 'a score of 100'],
];

// Where each block of the little website sits, as a share of the screen: [left, top, width, height],
// on the phone (P) and in the laptop layout it starts from (L). Left and width are % of the screen's
// width, top and height % of its height. The page is taller than the screen (to 116%): Commerce moves
// it up to show the booking section.
const BLOCKS = {
  nav:    { P: [0, 0, 100, 6],    L: [0, 0, 100, 3.5] },
  hero:   { P: [0, 6, 100, 31],   L: [50, 3.5, 50, 22] },
  title:  { P: [7, 40, 74, 10],   L: [5, 7, 40, 8] },
  line:   { P: [7, 51.5, 60, 2.6], L: [5, 16.5, 32, 2.2] },
  button: { P: [7, 56, 42, 5],    L: [5, 20.5, 18, 3] },
  card1:  { P: [7, 64.5, 41, 21], L: [5, 29, 28, 14] },
  card2:  { P: [52, 64.5, 41, 21], L: [36, 29, 28, 14] },
  book:   { P: [7, 88.5, 86, 17], L: [67, 29, 28, 14] },
  foot:   { P: [0, 108, 100, 8],  L: [0, 46, 100, 4] },
};
const PAGE_UP = 22;   // % of the screen's height the page moves up for the booking section

// root: its tall box, already in the page (js/phone/sections.js places it, so the page's height is set
// from the start); this fills it.
export function initMorph(root) {
  loadLaterCss();
  // (the headline, one <i> per letter so it can write itself in; the same words as the desktop's Film layer)
  const title = ['Calm skin.', 'Living rooms.'].map((line) => [...line].map((ch) => (ch === ' ' ? ' ' : `<i>${ch}</i>`)).join('')).join('<br>');
  root.innerHTML = `
    <div class="ph-morph__stick">
      <div class="ph-morph__phone" aria-hidden="true">
        <div class="ph-morph__flip">
          <div class="ph-morph__screen ph-morph__front">
            <div class="ph-morph__page">
              ${Object.keys(BLOCKS).map((k) => `<span class="ph-morph__wire" data-b="${k}"></span>`).join('')}
              <div class="ph-morph__site">
                <div class="pm-b pm-nav" data-b="nav"><span class="pm-logo">AUREL</span><span class="pm-menu"><i></i><i></i></span></div>
                <div class="pm-b pm-hero" data-b="hero"><img class="pm-photo" src="assets/mobile/morph-hero.webp" alt="" width="480" height="360" loading="lazy" decoding="async"></div>
                <div class="pm-b pm-title" data-b="title">${title}</div>
                <div class="pm-b pm-line" data-b="line">Treatments · Botanics · Studio</div>
                <div class="pm-b pm-button" data-b="button">Book a visit</div>
                <div class="pm-b pm-card" data-b="card1"><img class="pm-photo" src="assets/mobile/morph-plant.webp" alt="" width="240" height="240" loading="lazy" decoding="async"><span class="pm-card__row"><span>Monstera</span><span class="pm-add"><b>Add</b><b>Added ✓</b></span></span></div>
                <div class="pm-b pm-card" data-b="card2"><img class="pm-photo" src="assets/mobile/morph-drop.webp" alt="" width="240" height="240" loading="lazy" decoding="async"><span class="pm-card__row"><span>Treatments</span></span></div>
                <div class="pm-b pm-book" data-b="book"><span class="pm-book__label">BOOK A VISIT · DEC</span><span class="pm-days">${[8, 9, 10, 11, 12, 13, 14].map((d) => `<span${d === 12 ? ' class="pm-pick"' : ''}>${d}</span>`).join('')}</span><span class="pm-book__ask">Enquire</span></div>
                <div class="pm-b pm-foot" data-b="foot">aurel.studio</div>
              </div>
            </div>
            <div class="pm-score"><span class="pm-score__n">0</span><span class="pm-score__k">Speed</span></div>
          </div>
          <div class="ph-morph__screen ph-morph__back">
            <div class="pm-code">
              <div class="pm-code__note">&lt;!-- aurel.studio --&gt;</div>
              <div><b>&lt;title&gt;</b>Aurel · Skin &amp; Botanics Studio<b>&lt;/title&gt;</b></div>
              <div><b>&lt;meta</b> name="viewport"<b>&gt;</b></div>
              <div><b>&lt;link</b> rel="preload" as="font"<b>&gt;</b></div>
              <div><b>&lt;img</b> loading="lazy" width="800" height="600"<b>&gt;</b></div>
              <div><b>&lt;button&gt;</b>Book a visit<b>&lt;/button&gt;</b></div>
            </div>
          </div>
        </div>
      </div>
      <p class="ph-morph__label" aria-hidden="true">${STEPS.map(([n, w], i) => `<span data-i="${i}"><b>${n}</b> · ${w}</span>`).join('')}</p>
      <ol class="ph-morph__list">${STEPS.map(([n, w]) => `<li><b>${n}</b>: ${w}</li>`).join('')}</ol>
    </div>`;

  const q = (s) => root.querySelector(s);
  const qa = (s) => [...root.querySelectorAll(s)];
  const screen = q('.ph-morph__front');
  const page = q('.ph-morph__page');
  const flip = q('.ph-morph__flip');
  const wires = qa('.ph-morph__wire');
  const site = q('.ph-morph__site');
  const blocks = Object.fromEntries(qa('.pm-b').map((b) => [b.dataset.b, b]));
  const letters = qa('.pm-title i');
  const photos = qa('.pm-photo');
  const add = q('.pm-add');
  const pick = q('.pm-pick');
  const score = q('.pm-score');
  const scoreN = q('.pm-score__n');
  const labels = qa('.ph-morph__label span');

  // Every block sits at its phone place (CSS from BLOCKS, as % of the screen).
  const placeAt = (el, [x, y, w, h]) => Object.assign(el.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
  wires.forEach((w) => placeAt(w, BLOCKS[w.dataset.b].P));
  Object.entries(blocks).forEach(([k, el]) => placeAt(el, BLOCKS[k].P));

  // Write a style only when it changes (most of them hold still most of the time).
  const seen = new Map();
  const put = (el, prop, value) => {
    const key = seen.get(el) || {};
    if (key[prop] === value) return;
    key[prop] = value; seen.set(el, key);
    el.style[prop] = value;
  };
  const cl = (t) => Math.max(0, Math.min(1, t));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const n = STEPS.length;
  // t(i): how far through change i we are (0..1), eased. Each change starts as the one before ends.
  const stepAt = (p, i) => ease(cl(p * n - i));

  let shownLabel = -1;
  function render(p) {
    const W = screen.clientWidth, H = screen.clientHeight;
    // 1. Phone-ready: the grey boxes move from the laptop layout to the phone's column.
    const t1 = stepAt(p, 0);
    for (const w of wires) {
      const { P, L } = BLOCKS[w.dataset.b];
      const sx = (L[2] / P[2]) * (1 - t1) + t1, sy = (L[3] / P[3]) * (1 - t1) + t1;
      const dx = ((L[0] - P[0]) / 100) * W * (1 - t1), dy = ((L[1] - P[1]) / 100) * H * (1 - t1);
      put(w, 'transform', `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`);
    }
    // 2. Layout: the grey boxes give way to the colour design.
    const t2 = stepAt(p, 1);
    put(site, 'opacity', t2.toFixed(3));
    wires.forEach((w) => put(w, 'opacity', (1 - t2).toFixed(3)));
    // 3. Film: the headline writes itself in, letter by letter.
    const t3 = cl(p * n - 2);
    letters.forEach((l, k) => put(l, 'opacity', cl(t3 * (letters.length + 4) - k).toFixed(2)));
    // 4. Interaction: the photos fade into place (one after another), then "Add" becomes "Added ✓".
    const t4 = cl(p * n - 3);
    photos.forEach((ph, k) => {
      const t = ease(cl(t4 * 1.6 - k * 0.3));
      put(ph, 'opacity', t.toFixed(3));
      put(ph, 'transform', `scale(${(1.08 - 0.08 * t).toFixed(3)})`);
    });
    add.classList.toggle('is-on', t4 > 0.8);
    // 5. Commerce: the page moves up; the booking section slides in and settles; the 12th is picked.
    // (7. Speed brings the page back to the top, so it ends on the finished site.)
    const t5 = stepAt(p, 4), t7 = stepAt(p, 6);
    put(page, 'transform', `translateY(${(-PAGE_UP * (t5 - t7)).toFixed(2)}%)`);
    const bookIn = ease(cl(cl(p * n - 4) * 1.4 - 0.1));
    put(blocks.book, 'transform', `translateY(${(28 * (1 - bookIn)).toFixed(1)}px)`);
    pick.classList.toggle('is-on', cl(p * n - 4) > 0.75);
    // 6. Code: a flip to the code behind it, and back (once round, front to front).
    const t6 = stepAt(p, 5);
    put(flip, 'transform', `rotateY(${(t6 * 360).toFixed(1)}deg)`);
    // 7. Speed: a small score appears and counts to 100, then goes, leaving the finished site.
    const s = cl(p * n - 6);
    put(score, 'opacity', (cl(s * 5) * (1 - cl((s - 0.8) * 5))).toFixed(3));
    scoreN.textContent = String(Math.round(100 * ease(cl((s - 0.1) / 0.55))));
    // The label: the change happening now.
    const now = Math.min(n - 1, Math.max(0, Math.floor(p * n)));
    if (now !== shownLabel) {
      shownLabel = now;
      labels.forEach((l, k) => l.classList.toggle('is-on', k === now));
    }
  }

  if (reduceMotion) {
    // The finished site, no film: everything in place, the page at the top, no score.
    render(1);
    labels.forEach((l) => l.classList.remove('is-on'));
    return;
  }

  // ---------- The scroll: p from where the sticky phone is in its tall box ----------
  const stick = q('.ph-morph__stick');
  // It plays once, forward only (as on desktop): scrolling down moves it on; scrolling back up leaves it
  // where it got to (the finished website, once it has been reached). A reload starts it fresh.
  let raf = 0, active = false, furthest = 0;
  const update = () => {
    raf = 0;
    const r = root.getBoundingClientRect();
    const travel = root.offsetHeight - stick.offsetHeight;
    const top = parseFloat(getComputedStyle(stick).top) || 0;
    furthest = Math.max(furthest, cl((top - r.top) / Math.max(travel, 1)));
    render(furthest);
  };
  const onScroll = () => { if (active && !raf) raf = requestAnimationFrame(update); };
  // (only while it's near the screen: elsewhere the scroll costs nothing here)
  new IntersectionObserver(([e]) => { active = e.isIntersecting; if (active) onScroll(); }, { rootMargin: '50% 0px' }).observe(root);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { seen.clear(); onScroll(); });
  // (no first render here: reading the screen's size now would force a layout of the whole page while it
  // loads. The first render comes with the first frame it's near the screen, from the observer above.)
}
