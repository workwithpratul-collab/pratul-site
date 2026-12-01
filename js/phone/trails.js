// trails.js (phones only): the Work section as "Trails".
//
// A row of four round bubbles (each a small picture of the project inside a thin ring, amber fading
// into lavender). Tapping one opens the Trail viewer, full screen: the project playing on a laptop and,
// where the site is made for phones, on a phone too, with one short line about it and its case study.
// Trails play one after another, like walking from camp to camp.
//
//   tap the right side: next        tap the left side: previous       press and hold: pause
//   swipe down (or close, Esc, the phone's Back button): leave         swipe up: open the case study
//
// Each Trail lasts as long as its WHOLE recording: the longer of its laptop and phone videos leads (for
// the plant nursery, its laptop video), the other one loops beside it. The amber line follows the
// leading video's real playback (its currentTime out of its duration), so while a video loads or
// buffers the line simply waits; the next Trail comes when the leading video has played to its end.
//
// Starting at once: every Trail has its own pair of players, made once and kept (never re-loaded). When
// Work comes near, all four posters (each video's first frame) load, and the first Trail's videos start
// to download; while a Trail plays, the next and the previous ones download in the background. Tapping
// across then only moves an already-loaded player onto the screen. (Data saver: the posters only, and the
// videos wait for a tap.) The files are light versions made for phones: recordings/trails/ (the laptop)
// and recordings/phone/ (the phone).
//
// The devices are sized here, from the space on screen and each video's real shape (the laptop at the left,
// the phone in front of its lower right corner), so the whole
// website frame always shows (never cropped) and nothing is cut off at the screen's edges.
//
// The words come from the page itself (the Work cards and the case studies), so nothing new is
// invented here. A Trail that has been watched gets a soft grey ring (remembered on this phone).

import { reduceMotion, slowData, buzz, store, loadLaterCss, afterFirstView } from './env.js';

const WATCHED_KEY = 'ph-trails-watched';
const SWIPE = 60;                  // px: a swipe, not a tap
const HOLD = 220;                  // ms: a press this long is "hold to pause", not a tap
const LAPTOP_SHAPE = 1280 / 800;   // the recordings' shapes, until each video says its own
const PHONE_SHAPE = 390 / 844;
const PHONE_BEZEL = 4.5;           // px: the phone frame's thin bezel (css/phone/phone-later.css, the same number)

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

  // ---------- The players: one pair per Trail, made once and kept ----------
  // (made the first time they're needed; their videos keep what they've downloaded, so going back and
  // forth never loads anything twice)
  const players = [];
  function playerFor(i) {
    if (players[i]) return players[i];
    const t = trails[i];
    const make = (src) => {
      if (!src) return null;
      const v = document.createElement('video');
      v.muted = true;
      v.playsInline = true;
      v.loop = true;           // (until we know which one leads: pickLead)
      v.preload = 'none';      // (warm() asks for more)
      v.poster = src.poster;   // (its first frame, shown at once, before a single byte of video)
      v.setAttribute('aria-hidden', 'true');
      for (const [type, url] of [['video/webm', src.webm], ['video/mp4', src.mp4]]) {
        const el = document.createElement('source');
        el.type = type; el.src = url;
        v.appendChild(el);
      }
      // Each video's real shape sizes its screen (so the whole page shows, nothing cropped).
      v.addEventListener('loadedmetadata', () => { if (current === i) { pickLead(); layout(); } });
      v.addEventListener('ended', () => { if (current === i && v === lead && !reduceMotion) go(1, true); });
      return v;
    };
    players[i] = { laptop: make(t.laptop), phone: make(t.phone) };
    return players[i];
  }
  // Download a Trail's videos in the background (not on data saver: there, only when tapped).
  function warm(i) {
    if (i < 0 || i >= trails.length || slowData()) return;
    for (const v of Object.values(playerFor(i))) {
      if (!v || v.preload === 'auto') continue;
      v.preload = 'auto';
      v.load();
    }
  }
  // When Work really comes near (within a screen of it): every poster, so no Trail ever opens on an
  // empty screen, and the first Trail's videos. (Never during the first view: this file is loaded
  // earlier, while the page below the hero is still being laid out and Work only looks near.)
  afterFirstView(() => {
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      for (const t of trails) for (const src of [t.laptop, t.phone]) if (src) new Image().src = src.poster;
      warm(0);
    }, { rootMargin: '100% 0px' });
    near.observe(work);
  });

  // ---------- The viewer (built once, the first time it's needed) ----------
  let viewer = null, els = null;
  let current = -1, paused = false, holding = false, raf = 0, opener = null, pushed = false;
  let lead = null;          // the video that sets the Trail's length (the longer one)
  let started = false;      // (data saver: the videos wait for a first tap)
  let cur = { laptop: null, phone: null };   // the Trail on screen: its two players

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
        <div class="ph-device ph-device--laptop">
          <div class="ph-device__lid" aria-hidden="true"><span class="ph-device__cam"></span><div class="ph-device__screen"></div></div>
          <div class="ph-device__base" aria-hidden="true"></div>
          <p class="ph-trail__note">Best viewed on a laptop</p>
        </div>
        <div class="ph-device ph-device--phone" aria-hidden="true"><div class="ph-device__screen"></div></div>
        <figure class="ph-trail__quote"><blockquote></blockquote><figcaption></figcaption></figure>
        <button class="ph-trail__zone ph-trail__zone--prev" type="button" aria-label="Previous project"></button>
        <button class="ph-trail__zone ph-trail__zone--next" type="button" aria-label="Next project"></button>
      </div>
      <div class="ph-trail__foot">
        <p class="ph-trail__hook"></p>
        <div class="ph-trail__actions">
          <a class="btn btn--primary ph-trail__case" href="">View case study<svg class="i" aria-hidden="true"><use href="#i-ne"/></svg></a>
        </div>
      </div>
      <p class="visually-hidden ph-trail__live" aria-live="polite"></p>`;
    document.body.appendChild(viewer);
    const q = (s) => viewer.querySelector(s);
    els = {
      bars: [...viewer.querySelectorAll('.ph-trail__bars i')],
      avatar: q('.ph-trail__avatar'), name: q('.ph-trail__name'), tag: q('.ph-trail__tag'),
      stage: q('.ph-trail__stage'),
      laptopBox: q('.ph-device--laptop'), phoneBox: q('.ph-device--phone'),
      laptopScreen: q('.ph-device--laptop .ph-device__screen'), phoneScreen: q('.ph-device--phone .ph-device__screen'),
      note: q('.ph-trail__note'), quote: q('.ph-trail__quote'),
      hook: q('.ph-trail__hook'), caseLink: q('.ph-trail__case'), live: q('.ph-trail__live'),
      close: q('.ph-trail__close'),
    };
    els.close.addEventListener('click', () => close());
    wireGestures();
    viewer.addEventListener('keydown', onKey);
    window.addEventListener('popstate', () => { if (!viewer.hidden) { pushed = false; finishClose(); } });
    window.addEventListener('resize', () => { if (!viewer.hidden) layout(); });
  }

  // ---------- Open, show, close ----------
  function open(i, from) {
    loadLaterCss();   // (the viewer's styles, if they haven't come yet)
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
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function show(i) {
    // The Trail that was on screen: stopped and rewound (it keeps what it downloaded).
    for (const v of playing()) { v.pause(); if (v.currentTime) v.currentTime = 0; }
    current = (i + trails.length) % trails.length;
    const t = trails[current];
    paused = false;
    lead = null;
    viewer.dataset.kind = t.phone ? 'both' : 'laptop';
    els.avatar.src = t.thumb;
    els.name.textContent = t.name;
    els.tag.textContent = t.tag;
    els.hook.textContent = t.hook;
    els.caseLink.href = t.caseHref;
    els.note.hidden = !!t.phone;
    els.quote.hidden = !t.quote;
    if (t.quote) {
      els.quote.querySelector('blockquote').textContent = t.quote.text;
      els.quote.querySelector('figcaption').textContent = t.quote.by;
    }
    els.phoneBox.hidden = !t.phone;
    // Its own players onto the screens (already loading, or loaded: nothing starts over).
    cur = playerFor(current);
    els.laptopScreen.replaceChildren(cur.laptop);
    els.phoneScreen.replaceChildren(...(cur.phone ? [cur.phone] : []));
    pickLead();
    els.bars.forEach((b, k) => { b.style.transform = `scaleX(${k < current ? 1 : 0})`; });
    els.live.textContent = `${t.name}, ${t.tag}. ${t.hook}`;
    layout();
    // Data saver: the recordings wait for a first tap on the stage. Otherwise they just play.
    started = !slowData();
    if (started) { warm(current); playVideos(); }
    // The Trails either side: downloading in the background, so tapping across starts at once.
    warm(current + 1);
    warm(current - 1);
  }
  // The leading video: the plant nursery's laptop video, or the longer of the two. It plays once
  // (the Trail ends with it); the other loops. ("Reduce motion": no moving on, so it loops too.)
  function pickLead() {
    const t = trails[current];
    const vids = t.phone ? [cur.laptop, cur.phone] : [cur.laptop];
    if (vids.some((v) => !(v.duration > 0))) { for (const v of vids) v.loop = true; return; }
    lead = vids.reduce((a, b) => (b.duration > a.duration ? b : a));
    for (const v of vids) v.loop = v !== lead || reduceMotion;
  }
  const playing = () => [cur.laptop, cur.phone].filter(Boolean);
  function playVideos() { if (started) for (const v of playing()) v.play().catch(() => {}); }
  function pauseVideos() { for (const v of playing()) v.pause(); }

  // ---------- Sizing the devices: as big as the stage allows, never cut off ----------
  function layout() {
    if (!viewer || viewer.hidden) return;
    const t = trails[current];
    const stage = els.stage;
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const shape = (v, fallback) => (v.videoWidth && v.videoHeight ? v.videoWidth / v.videoHeight : fallback);
    const aL = cur.laptop ? shape(cur.laptop, LAPTOP_SHAPE) : LAPTOP_SHAPE, aP = cur.phone ? shape(cur.phone, PHONE_SHAPE) : PHONE_SHAPE;
    const edge = 14;                       // px kept free at the stage's sides
    // The laptop: a lid (a thin bezel around the screen) on a base that's 4% wider each side.
    const laptopSize = (lw) => { const bz = lw * 0.032; return { bz, sh: (lw - 2 * bz) / aL, lh: (lw - 2 * bz) / aL + bz + lw * 0.04, base: 9 }; };   // (base: the 9 px base, css)
    // The phone: a thin bezel round a screen exactly the video's shape (the frame keeps its width; the
    // screen inside is as big as it can be).
    const phoneSize = (pw) => { const pad = PHONE_BEZEL; return { pad, ph: (pw - 2 * pad) / aP + 2 * pad }; };
    const put = (el, x, y, w) => Object.assign(el.style, { left: `${x.toFixed(1)}px`, top: `${y.toFixed(1)}px`, width: `${w.toFixed(1)}px` });
    els.laptopScreen.style.aspectRatio = String(aL);
    els.phoneScreen.style.aspectRatio = String(aP);
    const room = W - 2 * edge;
    if (t.phone) {
      // Laptop at the left (its base 4% wider each side), the phone in front of its lower right corner,
      // standing a little lower: the pair is `room` wide. If the pair is taller than the stage, both
      // shrink together (k) and the pair stays centred, so both always fit whole, between the bars and
      // the close button above and the hook line and "View case study" below.
      // (The pair keeps the room and the place it was given before the phone's bezel was thinned, so the
      // laptop stays exactly where it was: `placed` is the phone's height then, with its old 4.5%-of-its-
      // width bezel. The thinner-bezelled phone, a few px taller, still fits; only on a screen too short
      // for it does the pair shrink to its real height.)
      const placed = (pw) => pw * 0.91 / aP + pw * 0.09;
      const fit = (k) => {
        const lw = room * 0.8 * k, pw = room * 0.38 * k;
        const L = laptopSize(lw), P = phoneSize(pw), drop = L.lh * 0.4;
        return { lw, pw, drop, h: Math.max(L.lh + L.base, drop + placed(pw)), real: Math.max(L.lh + L.base, drop + P.ph) };
      };
      let k = Math.min(1, (H - 8) / fit(1).h);
      if (fit(k).real > H) k = Math.min(k, (H - 8) / fit(1).real);
      const f = fit(k);
      const left = (W - room * k) / 2, y0 = Math.max(0, Math.min((H - f.h) / 2, H - f.real));
      put(els.laptopBox, left + f.lw * 0.04, y0, f.lw);
      put(els.phoneBox, left + room * k - f.pw, y0 + f.drop, f.pw);
    } else {
      // The laptop alone, centred, with "Best viewed on a laptop" under it and the quote at the foot.
      const quoteH = t.quote ? els.quote.offsetHeight + 20 : 0;
      const noteH = 34;
      let lw = room / 1.08;
      const L = laptopSize(lw);
      const k = Math.min(1, (H - quoteH - noteH - 8) / (L.lh + L.base));
      lw *= k;
      const L2 = laptopSize(lw);
      const y0 = Math.max(4, (H - quoteH - noteH - (L2.lh + L2.base)) / 2);
      put(els.laptopBox, (W - lw) / 2, y0, lw);
    }
  }

  function go(step, finished = false) {
    // (watched: the visitor saw at least half of it, or it played to its end)
    if (finished || (lead && lead.currentTime > lead.duration / 2)) markWatched(current);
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
    if (lead && lead.currentTime > lead.duration / 2) markWatched(current);
    // (stopped and rewound; they keep what they downloaded, so opening again is instant too)
    for (const v of playing()) { v.pause(); if (v.currentTime) v.currentTime = 0; }
    viewer.classList.remove('is-open');
    document.documentElement.classList.remove('ph-trail-open');
    cancelAnimationFrame(raf);
    raf = 0;
    setTimeout(() => { viewer.hidden = true; }, reduceMotion ? 0 : 320);
    (opener || bubbles[current])?.focus({ preventScroll: true });
  }

  // ---------- The amber line: the leading video's own progress ----------
  function tick() {
    raf = requestAnimationFrame(tick);
    if (!lead || !(lead.duration > 0)) return;   // (still loading: the line waits)
    const p = Math.min(lead.currentTime / lead.duration, 1);
    els.bars[current].style.transform = `scaleX(${p.toFixed(4)})`;
  }

  // ---------- Touch: tap left / right, hold, swipe down / up ----------
  function wireGestures() {
    const stage = els.stage;
    let start = null, holdTimer = 0, fromPointer = false;
    stage.addEventListener('pointerdown', (e) => {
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
      if (wasHolding) { holding = false; viewer.classList.remove('is-held'); if (!paused) playVideos(); }
      if (e.type === 'pointercancel') return;
      if (dy > SWIPE && Math.abs(dy) > Math.abs(dx)) { close(); return; }
      if (dy < -SWIPE && Math.abs(dy) > Math.abs(dx)) { location.href = trails[current].caseHref; return; }
      if (wasHolding || Math.abs(dx) > SWIPE) return;
      // Data saver: the first tap starts the recordings (instead of moving on).
      if (!started) { started = true; playVideos(); return; }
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
    if (e.key === ' ' && !e.target.closest('a, button')) {
      e.preventDefault();
      if (!started) { started = true; playVideos(); return; }
      paused = !paused; paused ? pauseVideos() : playVideos(); return;
    }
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
  // (the laptop recordings, in light versions made for a phone's screen: 960 x 600, the same length and look
  //  as recordings/cases/, which the desktop case study page keeps using)
  const lap = (name) => rec(`trails/${name}-laptop`);
  const card = (slug) => document.querySelector(`.wcard__link[href$="#${slug}"]`)?.closest('.wcard');
  const text = (el, s) => el?.querySelector(s)?.textContent.trim() || '';
  const quoteEl = document.querySelector('[data-quote] p');
  const list = [
    { id: 'dermae', slug: 'dermae', thumb: 'dermae', phone: rec('phone/dermae'), laptop: lap('dermae') },
    { id: 'olive-ember', slug: 'olive-ember', thumb: 'olive-ember', phone: rec('phone/olive-ember'), laptop: lap('olive-ember') },
    { id: 'agency', slug: 'agency', thumb: 'agency-site', phone: rec('phone/agency-site'), laptop: lap('agency-site'),
      hook: 'The full agency site, bold with a touch of luxury.' },
    { id: 'plant-nursery', slug: 'plant-nursery', thumb: 'plant-nursery', laptop: lap('plant-nursery'),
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

// The ring: a simple circle, amber fading into lavender.
function ringSvg(i) {
  const id = `ph-ring-${i}`;
  return `<svg class="ph-bubble__svg" viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ph-ring-a"/><stop offset="1" class="ph-ring-b"/></linearGradient></defs>
    <circle cx="50" cy="50" r="47" fill="none" stroke="url(#${id})" stroke-width="2.4"/>
  </svg>`;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
