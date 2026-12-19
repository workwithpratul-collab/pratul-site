// contact.js (phones only): the ways to reach me, so every button does what it says.
//
//   - The footer's "Email me" becomes "Send a message" and opens the contact form. (Many phones have no
//     email app set up, so a plain email link could seem to do nothing.)
//   - WhatsApp gets a button beside it: the thumb bar, which has one too, steps aside over the footer.
//   - My address is written out in the footer and in the contact section. Tapping it opens the phone's
//     email app; the small button next to it copies it (the only place anything is copied).
// Desktop never loads this file, so "Email me" stays as it is there.

import { reduceMotion } from './env.js';
import { WHATSAPP_HREF, onWhatsAppTap } from './nav.js';
import { copy, showNote } from './extras.js';

const SUBJECT = 'Website enquiry from pratul.dev';   // (so these emails are easy to spot in the inbox)
const ABOVE_FORM = 96;   // px: room for the top bar above the form
const CHAT_ICON = '<svg class="ph-thumb__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 18.5V7.5a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 7.5v6a2.5 2.5 0 0 1-2.5 2.5H9z"/><path d="M9 10h6M9 13h4"/></svg>';
const COPY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9"/></svg>';

// contactHref: where the contact form is from this page ("#contact" on the home page).
export function initContactWays({ home, contactHref }) {
  const ctas = document.querySelector('.footer__ctas');
  const emailMe = ctas?.querySelector('a[data-placeholder="YOUR_EMAIL"]');
  if (!emailMe) return;
  // (the address comes from the page's own link, which tools/set-contact.mjs fills in: never typed twice)
  const href = emailMe.getAttribute('href');
  const address = href.startsWith('mailto:') ? decodeURIComponent(href.slice(7).split('?')[0]) : '';

  // "Email me" → "Send a message"
  emailMe.textContent = 'Send a message';
  emailMe.href = contactHref;
  emailMe.removeAttribute('data-placeholder');
  if (home) emailMe.addEventListener('click', (e) => { e.preventDefault(); openContactForm(); });

  // WhatsApp, beside it
  const chat = document.createElement('a');
  chat.className = 'btn btn--line';
  chat.href = WHATSAPP_HREF;
  chat.target = '_blank';
  chat.rel = 'noopener noreferrer';
  chat.innerHTML = `${CHAT_ICON}WhatsApp`;
  chat.addEventListener('click', (e) => onWhatsAppTap(e, { home, contactHref }));
  emailMe.after(chat);
  ctas.classList.add('ph-ways');

  if (!address) return;   // (no address set yet: nothing to show)
  const mailto = `mailto:${address}?subject=${encodeURIComponent(SUBJECT)}`;
  ctas.after(emailLine(address, mailto));
  document.querySelector('#contact .contact__inner')?.append(emailLine(address, mailto));
  // The small "Email" link in the footer's list opens the same email.
  const small = document.querySelector('.footer__col a[data-placeholder="YOUR_EMAIL"]');
  if (small) small.href = mailto;
}

// The address, written out, with its copy button.
function emailLine(address, mailto) {
  const line = document.createElement('p');
  line.className = 'ph-email';
  const link = document.createElement('a');
  link.href = mailto;
  link.textContent = address;
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Copy email address');
  button.innerHTML = COPY_ICON;
  button.addEventListener('click', async () => { if (await copy(address)) showNote('Copied ✓'); });
  line.append(link, button);
  return line;
}

// Open the form and bring it into view, ready to type in.
function openContactForm() {
  const form = document.getElementById('contact-form');
  // "Yes, let's talk" (js/phone/askform.js) opens the form and puts the focus in its first field. The focus
  // must move during the tap itself: iPhones only bring up the keyboard then.
  const yes = document.querySelector('.ph-yes');
  if (form && yes?.getAttribute('aria-expanded') === 'false') yes.click();
  // Already open: back to the question the visitor was on.
  else form?.querySelector('.ph-ask__step:not([hidden]) :is(input, textarea, button)')?.focus({ preventScroll: true });
  // (after sending, the thank-you note has taken the form's place: show the section instead)
  const shown = form?.offsetParent ? form : document.getElementById('contact');
  const top = shown.getBoundingClientRect().top + window.scrollY - (shown === form ? ABOVE_FORM : 0);
  window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
}
