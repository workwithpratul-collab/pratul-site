// nav-hide.js: when should the top bar (desktop) be on screen? One small rule, shared by the home page
// (js/site.js) and the case studies (js/cases.js), so the bar behaves the same everywhere and its
// numbers live in one place. (Phones keep their own bar: js/pages/pages.js.)
//   - Scrolling down: it slides away, so the page has the screen.
//   - Small or gentle upward scrolls change nothing. Only a deliberate scroll up brings it back:
//     NAV_UP px of continuous upward scrolling, or a quick upward flick.
//   - Whatever the page says must keep it there (the very top, the home page's summit hero, Tab focus)
//     always wins.
// This file only decides; each page adds the classes (.nav is-shown / is-solid, nav-shown on <html>).
export const NAV_UP = 120;         // px of continuous upward scrolling that counts as "deliberate"
export const NAV_FLICK = 18;       // a flick: the scroll moving up faster than this (px per frame)
export const NAV_UP_PAUSE = 600;   // ms: a pause longer than this starts the upward count again

// Make one bar's memory. startY: where the page is scrolled to now.
// It returns step(y, velocity, keep): call it on every scroll with the new position, the scroll's
// speed in px per frame (negative = up) and whether the bar must stay (keep); it says show or not.
export function createNavHide(startY) {
  let shown = true;
  let up = 0;          // how far we've scrolled up without stopping or turning back
  let lastUpAt = 0;
  let lastY = startY;
  return function step(y, velocity, keep) {
    const dy = y - lastY;
    lastY = y;
    const now = performance.now();
    if (dy > 0) up = 0;
    else if (dy < 0) {
      if (now - lastUpAt > NAV_UP_PAUSE) up = 0;   // (a fresh scroll up after a pause starts from zero)
      up -= dy;
      lastUpAt = now;
    }
    if (keep) shown = true;
    else if (dy > 0.5) shown = false;
    else if (up >= NAV_UP || velocity < -NAV_FLICK) shown = true;
    return shown;
  };
}
