// trails.js (phones only): the Work section as "Trails".
//
// A row of four round bubbles (each a small picture of the project inside a ring shaped like a small
// mountain peak). Tapping one opens the Trail viewer, full screen: the project playing on a laptop
// and, where the site is made for phones, on a phone too, with one short line about it and a way to
// its case study. Trails play one after another (about 8 s each), like walking from camp to camp.
//
//   tap the right side: next        tap the left side: previous       press and hold: pause
//   swipe down (or close, Esc, the phone's Back button): leave         swipe up: open the case study
//
// The words come from the page itself (the Work cards and the case studies), so nothing new is
// invented here. A Trail that has been watched gets a soft grey ring (remembered on this phone).

import { reduceMotion, slowData, buzz, store } from './env.js';

const SECONDS = 8;                 // each Trail, before moving on
const WATCHED_KEY = 'ph-trails-watched';
const SWIPE = 60;                  // px: a swipe, not a tap
const HOLD = 220;                  // ms: a press this long is "hold to pause", not a tap

// root: '' on the home page ('../' from a page one folder down). Where the case studies live.
export function initTrails({ root = '' } = {}) {
  const work = document.getElementById('work');
  if (!work) return;
  const trails = readTrails(root);
  if (!trails.length) return;
  const watched = new Set(store.get(WATCHED_KEY, []));

  // ---------- The bubbles ----------
  const row = document.createElement('div');
  row.className = 'ph-trails wrap';
  row.innerHTML = `<ul class="ph-trails__list" role="list">${trails.map((t, i) => `
    <li><button class="ph-bubble" type="button" data-i="${i}" aria-label="${esc(t.name)}: ${esc(t.tag)}. Watch its trail.">
      <span class="ph-bubble__ring" aria-hidden="true">${ringSvg(i)}<img src="${t.thumb}" alt="" width="120" height="120" loading="lazy" decoding="async"></span>
      <span class="ph-bubble__name">${esc(t.name)}</span>
    </button></li>`).join('')}</ul>`;
  work.querySelector('.work__head').after(row);
  const bubbles = [...row.querySelectorAll('.ph-bubble')];
  const markWatched = (i) => {
    if (!watched.has(trails[i].id)) { watched.add(trails[i].id); store.set(WATCHED_KEY, [...watched]); }
    bubbles[i].classList.add('is-watched');
  };
  trails.forEach((t, i) => { if (watched.has(t.id)) bubbles[i].classList.add('is-watched'); });
  row.addEventListener('click', (e) => {
    const b = e.target.closest('.ph-bubble');
    if (b) open(Number(b.dataset.i), b);
  });

  // ---------- The viewer (built once, the first time it's needed) ----------
  let viewer = null, els = null;
  let current = -1, elapsed = 0, paused = false, holding = false, raf = 0, last = 0, opener = null, pushed = false;

  function build() {
    viewer = document.createElement('div');
    viewer.className = 'ph-trail';
    viewer.setAttribute('role', 'dialog');
    viewer.setAttribute('aria-modal', 'true');
    viewer.setAttribute('aria-label', 'Work trails');
    viewer.hidden = true;
    viewer.innerHTML = `
      <div class="ph-trail__bars" aria-hidden="true">${trails.map(() => '<span><i></i></span>').join('')}</div>
      <div class="ph-trail__head">
        <img class="ph-trail__avatar" src="" alt="" width="64" height="64">
        <p class="ph-trail__who"><span class="ph-trail__name"></span><span class="honest ph-trail__tag"></span></p>
        <button class="ph-trail__close" type="button" aria-label="Close the trails"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
      <div class="ph-trail__stage">
        <img class="ph-trail__soft" src="" alt="" aria-hidden="true">
        <div class="ph-device ph-device--laptop">
          <div class="ph-device__lid" aria-hidden="true"><span class="ph-device__cam"></span><div class="ph-device__screen"><video muted loop playsinline preload="none"></video></div></div>
          <div class="ph-device__base" aria-hidden="true"></div>
          <p class="ph-trail__note">Best viewed on a laptop</p>
        </div>
        <div class="ph-device ph-device--phone" aria-hidden="true"><div class="ph-device__screen"><video muted loop playsinline preload="none"></video></div></div>
        <figure class="ph-trail__quote"><blockquote></blockquote><figcaption></figcaption></figure>
        <button class="ph-trail__zone ph-trail__zone--prev" type="button" aria-label="Previous project"></button>
        <button class="ph-trail__zone ph-trail__zone--next" type="button" aria-label="Next project"></button>
        <button class="ph-trail__play" type="button" aria-label="Play the recording" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7v10l8-5z"/></svg></button>
      </div>
      <div class="ph-trail__foot">
        <p class="ph-trail__hook"></p>
        <div class="ph-trail__actions">
          <a class="btn btn--primary ph-trail__case" href="">View case study<svg class="i" aria-hidden="true"><use href="#i-ne"/></svg></a>
          <a class="btn ph-trail__visit" href="" target="_blank" rel="noopener">Visit site<svg class="i" aria-hidden="true"><use href="#i-ne"/></svg></a>
        </div>
      </div>
      <p class="visually-hidden ph-trail__live" aria-live="polite"></p>`;
    document.body.appendChild(viewer);
    const q = (s) => viewer.querySelector(s);
    els = {
      bars: [...viewer.querySelectorAll('.ph-trail__bars i')],
      avatar: q('.ph-trail__avatar'), name: q('.ph-trail__name'), tag: q('.ph-trail__tag'),
      stage: q('.ph-trail__stage'), soft: q('.ph-trail__soft'),
      laptop: q('.ph-device--laptop video'), phone: q('.ph-device--phone video'), phoneBox: q('.ph-device--phone'),
      note: q('.ph-trail__note'), quote: q('.ph-trail__quote'), play: q('.ph-trail__play'),
      hook: q('.ph-trail__hook'), caseLink: q('.ph-trail__case'), visit: q('.ph-trail__visit'), live: q('.ph-trail__live'),
      close: q('.ph-trail__close'),
    };
    els.close.addEventListener('click', () => close());
    els.play.addEventListener('click', () => { playVideos(true); els.play.hidden = true; });
    wireGestures();
    viewer.addEventListener('keydown', onKey);
    window.addEventListener('popstate', () => { if (!viewer.hidden) { pushed = false; finishClose(); } });
  }

  // ---------- Open, show, close ----------
  function open(i, from) {
    if (!viewer) build();
    opener = from || document.activeElement;
    viewer.hidden = false;
    document.documentElement.classList.add('ph-trail-open');
    requestAnimationFrame(() => viewer.classList.add('is-open'));
    // (the phone's Back button closes the viewer instead of leaving the page)
    history.pushState({ phTrail: true }, '');
    pushed = true;
    show(i);
    els.close.focus({ preventScroll: true });
    last = 0;
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function show(i) {
    current = (i + trails.length) % trails.length;
    const t = trails[current];
    elapsed = 0;
    paused = false;
    viewer.dataset.kind = t.phone ? 'both' : 'laptop';
    els.avatar.src = t.thumb;
    els.name.textContent = t.name;
    els.tag.textContent = t.tag;
    els.hook.textContent = t.hook;
    els.caseLink.href = t.caseHref;
    els.visit.hidden = !t.visit;
    if (t.visit) els.visit.href = t.visit;
    els.note.hidden = !!t.phone;
    els.soft.hidden = !!t.phone;
    if (!t.phone) els.soft.src = t.soft;
    els.quote.hidden = !t.quote;
    if (t.quote) {
      els.quote.querySelector('blockquote').textContent = t.quote.text;
      els.quote.querySelector('figcaption').textContent = t.quote.by;
    }
    setVideo(els.laptop, t.laptop);
    setVideo(els.phone, t.phone);
    els.phoneBox.hidden = !t.phone;
    els.bars.forEach((b, k) => { b.style.transform = `scaleX(${k < current ? 1 : 0})`; });
    els.live.textContent = `${t.name}, ${t.tag}. ${t.hook}`;
    // Data saver: the recordings wait for a tap.
    if (slowData()) { els.play.hidden = false; } else { els.play.hidden = true; playVideos(); }
  }

  function setVideo(video, src) {
    video.pause();
    video.removeAttribute('src');
    video.innerHTML = '';
    if (!src) { video.load(); return; }
    video.poster = src.poster;
    for (const [type, url] of [['video/webm', src.webm], ['video/mp4', src.mp4]]) {
      const s = document.createElement('source');
      s.type = type; s.src = url;
      video.appendChild(s);
    }
    video.load();
  }
  function playVideos(force = false) {
    if (slowData() && !force) return;
    for (const v of [els.laptop, els.phone]) if (v.querySelector('source')) v.play().catch(() => {});
  }
  function pauseVideos() { els.laptop.pause(); els.phone.pause(); }

  function go(step) {
    // (watched: the visitor stayed with it for half its time, or moved on after a look)
    if (elapsed > SECONDS * 400) markWatched(current);
    const next = current + step;
    if (next >= trails.length) { markWatched(current); close(); return; }
    buzz(6);
    show(Math.max(next, 0));
  }

  function close() {
    if (!viewer || viewer.hidden) return;
    if (pushed) { pushed = false; history.back(); return; }   // (popstate then finishes closing)
    finishClose();
  }
  function finishClose() {
    if (elapsed > SECONDS * 400) markWatched(current);
    pauseVideos();
    setVideo(els.laptop, null);
    setVideo(els.phone, null);
    viewer.classList.remove('is-open');
    document.documentElement.classList.remove('ph-trail-open');
    cancelAnimationFrame(raf);
    raf = 0;
    setTimeout(() => { viewer.hidden = true; }, reduceMotion ? 0 : 320);
    (opener || bubbles[current])?.focus({ preventScroll: true });
  }

  // ---------- The clock: the amber line fills, then the next Trail ----------
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = last ? Math.min(now - last, 100) : 0;
    last = now;
    if (reduceMotion) { els.bars[current].style.transform = 'scaleX(1)'; return; }   // (no auto-advance)
    if (paused || holding || document.hidden) return;
    elapsed += dt;
    els.bars[current].style.transform = `scaleX(${Math.min(elapsed / (SECONDS * 1000), 1).toFixed(4)})`;
    if (elapsed >= SECONDS * 1000) go(1);
  }

  // ---------- Touch: tap left / right, hold, swipe down / up ----------
  function wireGestures() {
    const stage = els.stage;
    let start = null, holdTimer = 0, fromPointer = false;
    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.ph-trail__play')) return;
      start = { x: e.clientX, y: e.clientY };
      fromPointer = true;
      holdTimer = setTimeout(() => { holding = true; pauseVideos(); viewer.classList.add('is-held'); }, HOLD);
    });
    const end = (e) => {
      if (!start) return;
      clearTimeout(holdTimer);
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      const wasHolding = holding;
      start = null;
      if (wasHolding) { holding = false; viewer.classList.remove('is-held'); playVideos(); }
      if (e.type === 'pointercancel') return;
      if (dy > SWIPE && Math.abs(dy) > Math.abs(dx)) { close(); return; }
      if (dy < -SWIPE && Math.abs(dy) > Math.abs(dx)) { location.href = trails[current].caseHref; return; }
      if (wasHolding || Math.abs(dx) > SWIPE) return;
      const rect = stage.getBoundingClientRect();
      go(e.clientX - rect.left < rect.width / 3 ? -1 : 1);
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    // (the two tap zones are real buttons, for keyboards and screen readers: Enter or Space on them)
    for (const [cls, step] of [['.ph-trail__zone--prev', -1], ['.ph-trail__zone--next', 1]]) {
      stage.querySelector(cls).addEventListener('click', (e) => {
        if (fromPointer) { fromPointer = false; return; }   // (a touch was already handled above)
        e.preventDefault();
        go(step);
      });
    }
    stage.addEventListener('keydown', () => { fromPointer = false; });
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'ArrowRight') { go(1); return; }
    if (e.key === 'ArrowLeft') { go(-1); return; }
    if (e.key === ' ' && !e.target.closest('a, button')) { e.preventDefault(); paused = !paused; paused ? pauseVideos() : playVideos(); return; }
    if (e.key !== 'Tab') return;
    // Keep the focus inside the viewer while it's open.
    const items = [...viewer.querySelectorAll('button:not([hidden]), a[href]:not([hidden])')].filter((el) => el.offsetParent !== null);
    const first = items[0], lastItem = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastItem.focus(); }
    else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); first.focus(); }
  }
}

// ---------- The four Trails, from the page's own words ----------
// Order: DERMAÉ, Olive & Ember, the agency, the plant nursery. The name, tag and hook line come from
// the Work cards (index.html .wcard); the agency's hook is its site's caption on the case study page,
// because its Trail shows that site (not the hoarding film the Work card describes).
function readTrails(root) {
  const rec = (name) => ({ webm: `${root}recordings/${name}.webm`, mp4: `${root}recordings/${name}.mp4`, poster: `${root}recordings/${name}-poster.webp` });
  const card = (slug) => document.querySelector(`.wcard__link[href$="#${slug}"]`)?.closest('.wcard');
  const text = (el, s) => el?.querySelector(s)?.textContent.trim() || '';
  const quoteEl = document.querySelector('[data-quote] p');
  const list = [
    { id: 'dermae', slug: 'dermae', thumb: 'dermae', phone: rec('phone/dermae'), laptop: rec('cases/dermae'), visit: 'https://workwithpratul-collab.github.io/Dermae/' },
    { id: 'olive-ember', slug: 'olive-ember', thumb: 'olive-ember', phone: rec('phone/olive-ember'), laptop: rec('cases/olive-ember') },
    { id: 'agency', slug: 'agency', thumb: 'agency-site', phone: rec('phone/agency-site'), laptop: rec('cases/agency-site'), visit: 'https://workwithpratul-collab.github.io/Trinetra-Demo/',
      hook: 'The full agency site, bold with a touch of luxury.' },
    { id: 'plant-nursery', slug: 'plant-nursery', thumb: 'plant-nursery', laptop: rec('cases/plant-nursery'), soft: `${root}recordings/phone/plant-nursery-soft.webp`,
      quote: { text: quoteEl?.textContent.trim() || 'Fantastic! Absolutely fantastic… I was stunned the moment I saw my website it was pure art 🤌🏽', by: '— Akash, owner of a plant nursery' } },
  ];
  return list.map((t) => {
    const c = card(t.slug);
    if (!c) return null;
    return {
      ...t,
      name: text(c, '.wcard__name'),
      tag: text(c, '.wcard__kind .honest'),
      hook: t.hook || text(c, '.wcard__text'),
      caseHref: `${root}case-studies/#${t.slug}`,
      // (a small square picture for the bubble and the viewer's top: assets/mobile/trail-*.webp)
      thumb: `${root}assets/mobile/trail-${t.thumb}.webp`,
    };
  }).filter(Boolean);
}

// The ring: a circle whose top rises into a small mountain peak, amber fading into lavender.
function ringSvg(i) {
  const id = `ph-ring-${i}`;
  return `<svg class="ph-bubble__svg" viewBox="0 0 100 108" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ph-ring-a"/><stop offset="1" class="ph-ring-b"/></linearGradient></defs>
    <path d="M38.4 17.6 L50 3 L61.6 17.6 A44 44 0 1 1 38.4 17.6 Z" fill="none" stroke="url(#${id})" stroke-width="2.4" stroke-linejoin="round"/>
  </svg>`;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
