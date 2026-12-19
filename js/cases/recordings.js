// recordings.js: the silent screen recordings inside the laptops and phones of the case studies.
//
// Each screen shows a picture (its recording's first frame). The video lies over it, see-through, and
// fades in once it's really playing. Nothing of a video downloads until it's wanted:
//   - on a project's page, and on every touch screen: while the stage is in view
//   - on the overview with a mouse: while the pointer (or the keyboard) is on the card
// "Reduce motion", data saver and slow connections (2g/3g): the pictures stay, and nothing plays by itself.

import { reduceMotion } from './motion.js';

const phone = document.documentElement.classList.contains('mobile-site');
const conn = navigator.connection;
const saver = !!conn && (conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || ''));

// One screen's video: play() and pause(), loading it the first time.
function player(video) {
  let loaded = false;
  let wanted = false;   // (is it meant to be playing right now?)
  const load = () => {
    loaded = true;
    // (the addresses wait in data- attributes, so nothing downloads with the page; phones take the light copy)
    for (const s of video.querySelectorAll('source[data-src]')) s.src = (phone && s.dataset.light) || s.dataset.src;
    video.load();
  };
  const play = () => {
    wanted = true;
    if (!loaded) load();
    video.play().catch(() => { /* not allowed, or paused again before it began: the picture stays */ });
  };
  const pause = () => { wanted = false; video.pause(); };
  video.addEventListener('playing', () => video.classList.add('is-on'));
  // Some graphics chips can't decode a WebM mid-play ("decode error"): then this video carries on
  // with its MP4 copy instead.
  video.addEventListener('error', () => {
    const webm = video.querySelector('source[type="video/webm"]');
    if (!webm || !video.currentSrc.endsWith('.webm')) return;
    webm.remove();
    video.load();
    if (wanted) play();
  });
  return { play, pause };
}

// box: the stage (or figure) holding the screens. on: what starts them, 'view' or 'hover' (hoverArea: the
// card). share: how much of the box must be on screen before it plays.
export function wireRecordings(box, { on = 'view', hoverArea = box, share = 0.45 } = {}) {
  if (reduceMotion || saver) return;
  const players = [...box.querySelectorAll('.recording__video')].map(player);
  const play = () => players.forEach((p) => p.play());
  const pause = () => players.forEach((p) => p.pause());
  if (on === 'hover') {
    for (const type of ['pointerenter', 'focusin']) hoverArea.addEventListener(type, play);
    for (const type of ['pointerleave', 'focusout']) hoverArea.addEventListener(type, pause);
    return;
  }
  // (the observer can deliver several updates at once after a quick jump: the newest one counts)
  new IntersectionObserver((entries) => {
    if (entries[entries.length - 1].intersectionRatio >= share) play(); else pause();
  }, { threshold: [0, share] }).observe(box);
}
