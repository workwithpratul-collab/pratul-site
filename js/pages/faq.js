// faq.js: the questions just above Contact, on desktop and on phones.
//
// Each question is a real button that says whether its answer is open (aria-expanded), so it works with a
// mouse, a thumb, Enter or Space, and a screen reader. Opening one closes the one that was open; pressing
// an open one closes it. How it eases open is in css/home.css (".faq"); here we only say which one is open.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE_MS = 450;      // (how long an answer takes to open: the same number as in css/home.css)
const TOP_ROOM = 96;      // px: the top bar, and a little air under it

export function initFaq({ lenis, desktop = false }) {
  const section = document.getElementById('faq');
  if (!section) return;
  const items = [...section.querySelectorAll('.faq__item')];
  const buttons = items.map((item) => item.querySelector('.faq__q'));
  const set = (i, open) => {
    items[i].classList.toggle('is-open', open);
    buttons[i].setAttribute('aria-expanded', String(open));
  };
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    const wasOpen = items.findIndex((item) => item.classList.contains('is-open'));
    if (wasOpen !== -1 && wasOpen < i) keepInView(button, items[wasOpen]);
    buttons.forEach((_, j) => set(j, j === i && wasOpen !== i));
    if (desktop) remeasure();
  }));

  // An open answer ABOVE the pressed question closes, which pulls the question up the screen. If that would
  // take it out of sight, the page follows gently, so the question stays where it can be read.
  function keepInView(button, closing) {
    const goesUp = closing.querySelector('.faq__panel').offsetHeight;
    const top = button.getBoundingClientRect().top - goesUp;
    if (top >= TOP_ROOM) return;
    lenis.scrollTo(window.scrollY + top - TOP_ROOM, { duration: reduceMotion ? 0 : 0.6 });
  }

  // Desktop: the page below has moved, so the scroll-triggered reveals (Contact's heading) need their new
  // places. Done once the answer has settled and the scroll is at rest, by the same careful routine that
  // shortens the film (js/once.js), so nothing on screen moves.
  let timer = 0;
  function remeasure() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      import('../once.js').then(({ collapseWhenStill }) => collapseWhenStill('a question', () => {}, section));
    }, reduceMotion ? 50 : EASE_MS + 100);
  }
}
