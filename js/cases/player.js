// player.js: "Watch the recording", full screen, on a project's page.
//
// A <dialog> made the first time it's opened. Laptop / Phone switches between the two recordings (only where
// there's a phone one). It closes with Esc, its close button, a tap beside the video, or the phone's Back
// button (opening it adds one step to the browser's history, and Back takes that step away again). Tab
// stays inside, and closing puts the focus back on the button. Without JavaScript the button is simply a
// link to the video.

import { reduceMotion } from './motion.js';

export function initPlayer(button) {
  if (!button || typeof HTMLDialogElement !== 'function') return;
  const { laptop, phone, name } = button.dataset;
  let dialog = null, video = null, pushed = false;

  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'player';
    dialog.setAttribute('aria-label', `${name}: screen recording`);
    dialog.innerHTML = `
      <div class="player__bar">
        <p class="player__name"></p>
        ${phone ? '<div class="player__pick" role="group" aria-label="Which recording"><button type="button" data-kind="laptop">Laptop</button><button type="button" data-kind="phone">Phone</button></div>' : ''}
        <button class="round-btn player__close" type="button" aria-label="Close the recording"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </div>
      <div class="player__stage"><video class="player__video" controls muted loop playsinline preload="none"></video></div>`;
    dialog.querySelector('.player__name').textContent = name;
    video = dialog.querySelector('video');
    document.body.appendChild(dialog);
    dialog.querySelector('.player__close').addEventListener('click', close);
    dialog.querySelector('.player__pick')?.addEventListener('click', (e) => { if (e.target.dataset.kind) show(e.target.dataset.kind); });
    dialog.querySelector('.player__stage').addEventListener('click', (e) => { if (e.target === e.currentTarget) close(); });
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });   // (Esc)
    dialog.addEventListener('keydown', keepTabInside);
    window.addEventListener('popstate', () => { if (dialog.open) { pushed = false; finish(); } });
  }

  function show(kind) {
    const file = kind === 'phone' ? phone : laptop;
    for (const b of dialog.querySelectorAll('.player__pick button')) b.setAttribute('aria-pressed', String(b.dataset.kind === kind));
    video.dataset.kind = kind;
    [video.width, video.height] = kind === 'phone' ? [390, 844] : [1280, 800];
    video.poster = `${file}-poster.webp`;
    video.setAttribute('aria-label', `${name} on a ${kind}`);
    video.replaceChildren(...['webm', 'mp4'].map((type) => Object.assign(document.createElement('source'), { src: `${file}.${type}`, type: `video/${type}` })));
    video.load();
    if (!reduceMotion) video.play().catch(() => {});   // ("reduce motion": it waits for the visitor's own press)
  }

  function open(e) {
    e.preventDefault();
    if (!dialog) build();
    if (dialog.open) return;
    dialog.showModal();
    requestAnimationFrame(() => dialog.classList.add('is-open'));
    document.documentElement.style.overflow = 'hidden';   // (the page behind holds still)
    history.pushState({ player: true }, '');
    pushed = true;
    // (on a phone, the phone's recording is the one that fills the screen)
    show(phone && matchMedia('(max-width: 600px)').matches ? 'phone' : 'laptop');
    dialog.querySelector('.player__close').focus();
  }
  function close() {
    if (pushed) { pushed = false; history.back(); return; }   // (popstate then finishes closing)
    finish();
  }
  function finish() {
    dialog.classList.remove('is-open');
    video.pause();
    document.documentElement.style.overflow = '';
    setTimeout(() => { dialog.close(); button.focus({ preventScroll: true }); }, reduceMotion ? 0 : 350);
  }
  function keepTabInside(e) {
    if (e.key !== 'Tab') return;
    const items = [...dialog.querySelectorAll('button, video')];
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  button.addEventListener('click', open);
}
