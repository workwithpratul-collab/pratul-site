// extras.js (phones only): small comforts.
//
//   - "Share", in the menu and the footer: the phone's own share menu, or (where there isn't one)
//     the link is copied, with a small "Link copied ✓" note
//   - tapping my email address copies it, with a small "Copied ✓" note
//   - a soft buzz when the summit arrival finishes (Android only, once)

import { buzz } from './env.js';

const SHARE_ICON = '<svg class="ph-share__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M8 8l4-4 4 4M6 12v6.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V12"/></svg>';

export function initExtras() {
  initShare();
  initEmailCopy();
  window.addEventListener('phone:summit-arrived', () => buzz(12), { once: true });
}

// ---------- A small note at the foot of the screen ("Link copied ✓") ----------
let note = null, noteTimer = 0;
export function showNote(text) {
  if (!note) {
    note = document.createElement('p');
    note.className = 'ph-note';
    note.setAttribute('role', 'status');
    note.setAttribute('aria-live', 'polite');
    document.body.appendChild(note);
  }
  note.textContent = text;
  note.classList.add('is-shown');
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => note.classList.remove('is-shown'), 2200);
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* older browsers: below */ }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch { return false; }
}

// ---------- Share ----------
function initShare() {
  // The page's own address (its canonical one: the live site's address, not a test server's).
  const url = document.querySelector('link[rel="canonical"]')?.href || location.href.split('#')[0];
  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url }); } catch { /* closed without sharing */ }
      return;
    }
    if (await copy(url)) showNote('Link copied ✓');
  };
  const make = (cls) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `ph-share ${cls}`;
    b.innerHTML = `${SHARE_ICON}Share`;
    b.addEventListener('click', share);
    return b;
  };
  // In the menu, under "Book a call".
  const book = document.querySelector('.nav__book');
  if (book) book.after(make('ph-share--menu'));
  // In the footer, under its two buttons.
  const ctas = document.querySelector('.footer__ctas');
  if (ctas) ctas.after(make('ph-share--footer'));
}

// ---------- Tap my email to copy it ----------
// (Captured before the page's own handlers. While the email is still a placeholder, its links point at
// #contact and the page opens the contact form instead: nothing is copied.)
function initEmailCopy() {
  document.addEventListener('click', async (e) => {
    const a = e.target.closest('a[href^="mailto:"]');
    if (!a) return;
    if (a.getAttribute('href').includes('YOUR_EMAIL')) return;   // (still a placeholder: the page sends the tap to the contact form)
    e.preventDefault();
    e.stopPropagation();
    const address = decodeURIComponent(a.getAttribute('href').slice(7).split('?')[0]);
    if (await copy(address)) showNote('Copied ✓');
  }, true);
}
