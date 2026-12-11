// askform.js (phones only): the contact form, one question at a time.
//
// The same <form> as everywhere (same address, same way of sending, same messages), asked as a short
// conversation instead of all its fields at once:
//   1. your name   2. your business   3. what you need   4. a little more (optional)
//   5. how to reach you (email or WhatsApp)   6. a summary, with "Edit" links, and "Send message"
// A thin amber line at the top shows how far along you are. "Next" (or Enter on the keyboard) moves
// on, "Back" goes back, and every answer stays where it is when you go back.
//
// The form's own name, email and message fields are moved into the steps (so their names, ids and
// autofill stay the same); "business" and "whatsapp" are new, and "need" becomes four choices. The
// shared script (js/pages/pages.js) still owns the desktop form; on phones this one catches the
// form's "submit" first and sends it itself, exactly as pages.js does.

import { reduceMotion, loadLaterCss } from './env.js';
import { WHATSAPP_HREF, onWhatsAppTap } from './nav.js';
import { looksAutomated } from '../pages/form-guard.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;   // (the same check as pages.js)
const NEEDS = ['New website', 'Redesign', 'Online shop', 'Not sure yet'];
// The service cards say "Online store"; here the choice is called "Online shop" (the brief's words).
const FROM_CARD = { 'Online store': 'Online shop' };

export function initAskForm() {
  const form = document.getElementById('contact-form');
  if (!form || form.dataset.ask) return;
  form.dataset.ask = '1';
  const status = document.getElementById('form-status');
  const send = form.querySelector('button[type="submit"]');
  const name = document.getElementById('f-name');
  const email = document.getElementById('f-email');
  const message = document.getElementById('f-message');
  if (!status || !send || !name || !email || !message) return;

  // ---------- Build the steps ----------
  const total = 5;   // (the questions; the summary comes after them)
  const ask = document.createElement('div');
  ask.className = 'ph-ask';
  ask.innerHTML = `
    <div class="ph-ask__bar" aria-hidden="true"><span></span></div>
    <div class="ph-ask__step" data-step="0">
      <label class="ph-ask__q" for="f-name"><span class="visually-hidden">Question 1 of ${total}. </span>First, what's your name?</label>
      <div class="ph-ask__slot" data-for="name"></div>
      <p class="ph-ask__error" id="ph-ask-err-0" role="alert"></p>
    </div>
    <div class="ph-ask__step" data-step="1" hidden>
      <label class="ph-ask__q" for="f-business"><span class="visually-hidden">Question 2 of ${total}. </span>What's your business called, and what does it do?</label>
      <input id="f-business" name="business" type="text" autocomplete="organization" enterkeyhint="next" placeholder="Your business, and what it does">
      <p class="ph-ask__error" id="ph-ask-err-1" role="alert"></p>
    </div>
    <fieldset class="ph-ask__step" data-step="2" hidden>
      <legend class="ph-ask__q" tabindex="-1"><span class="visually-hidden">Question 3 of ${total}. </span>What do you need?</legend>
      <div class="ph-ask__choices">
        ${NEEDS.map((v, i) => `<label class="ph-ask__choice"><input type="radio" name="need" value="${v}" ${i === 0 ? 'aria-describedby="ph-ask-err-2"' : ''}><span>${v}</span></label>`).join('')}
      </div>
      <p class="ph-ask__error" id="ph-ask-err-2" role="alert"></p>
    </fieldset>
    <div class="ph-ask__step" data-step="3" hidden>
      <label class="ph-ask__q" for="f-message"><span class="visually-hidden">Question 4 of ${total}. </span>Tell me a little more. <span class="ph-ask__opt">(optional)</span></label>
      <div class="ph-ask__slot" data-for="message"></div>
    </div>
    <fieldset class="ph-ask__step" data-step="4" hidden>
      <legend class="ph-ask__q" tabindex="-1"><span class="visually-hidden">Question 5 of ${total}. </span>How should I reach you?</legend>
      <p class="ph-ask__hint" id="ph-ask-hint-4">Your email or your WhatsApp number: either is fine.</p>
      <label class="ph-ask__label" for="f-email">Email</label>
      <div class="ph-ask__slot" data-for="email"></div>
      <label class="ph-ask__label" for="f-whatsapp">WhatsApp number</label>
      <input id="f-whatsapp" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="next" placeholder="With your country code" aria-describedby="ph-ask-hint-4 ph-ask-err-4">
      <p class="ph-ask__error" id="ph-ask-err-4" role="alert"></p>
    </fieldset>
    <div class="ph-ask__step ph-ask__summary" data-step="5" hidden>
      <h3 class="ph-ask__q" tabindex="-1">Here's what you told me</h3>
      <dl class="ph-ask__list"></dl>
    </div>
    <div class="ph-ask__nav">
      <button class="ph-ask__back" type="button">Back</button>
      <button class="btn btn--primary ph-ask__next" type="button">Next<svg class="i" aria-hidden="true"><use href="#i-right"/></svg></button>
    </div>`;

  // The form's own fields move into their steps (names, ids and autofill unchanged).
  const slot = (key) => ask.querySelector(`.ph-ask__slot[data-for="${key}"]`);
  slot('name').replaceWith(name);
  slot('message').replaceWith(message);
  slot('email').replaceWith(email);
  name.placeholder = 'Your name';
  name.setAttribute('enterkeyhint', 'next');
  name.setAttribute('aria-describedby', 'ph-ask-err-0');
  message.placeholder = 'Your message';
  message.required = false;
  message.removeAttribute('aria-describedby');
  email.placeholder = 'you@business.com';
  email.required = false;
  email.setAttribute('enterkeyhint', 'next');
  email.setAttribute('aria-describedby', 'ph-ask-hint-4 ph-ask-err-4');
  name.required = false;   // (checked here, step by step, instead)
  // "Send message" and the status line move to the end; everything else the form held is put away.
  ask.querySelector('.ph-ask__nav').append(send);
  ask.append(status);
  // (the privacy line goes just under "Send message", and shows on the last step only, where it's sent)
  const privacy = form.querySelector('.form__privacy');
  if (privacy) ask.querySelector('.ph-ask__nav').after(privacy);
  form.querySelector('#f-need')?.setAttribute('disabled', '');   // (the old menu: never sent)
  form.classList.add('is-ask');
  form.prepend(ask);

  const steps = [...ask.querySelectorAll('.ph-ask__step')];
  const fill = ask.querySelector('.ph-ask__bar span');
  const back = ask.querySelector('.ph-ask__back');
  const next = ask.querySelector('.ph-ask__next');
  const business = ask.querySelector('#f-business');
  const whatsapp = ask.querySelector('#f-whatsapp');
  const needs = [...ask.querySelectorAll('input[name="need"]')];
  const list = ask.querySelector('.ph-ask__list');
  const SUMMARY = steps.length - 1;

  // ---------- Checking each answer ----------
  const err = (i, text, field) => {
    const p = ask.querySelector(`#ph-ask-err-${i}`);
    if (p) p.textContent = text || '';
    const fields = field ? [field] : [];
    if (i === 2) fields.push(...needs);
    fields.forEach((f) => f.setAttribute('aria-invalid', text ? 'true' : 'false'));
  };
  const digits = (v) => v.replace(/\D/g, '');
  // Returns the field to put the focus on if the answer needs a look, or null if it's fine.
  function check(i) {
    if (i === 0) {
      const ok = !!name.value.trim();
      err(0, ok ? '' : 'Please tell me your name.', name);
      return ok ? null : name;
    }
    if (i === 1) {
      const ok = !!business.value.trim();
      err(1, ok ? '' : 'A few words about your business help me reply properly.', business);
      return ok ? null : business;
    }
    if (i === 2) {
      const ok = needs.some((r) => r.checked);
      err(2, ok ? '' : 'Please choose one (“Not sure yet” is fine).');
      return ok ? null : needs[0];
    }
    if (i === 4) {
      const e = email.value.trim(), w = whatsapp.value.trim();
      email.setAttribute('aria-invalid', 'false');
      whatsapp.setAttribute('aria-invalid', 'false');
      if (!e && !w) { err(4, 'Please add your email or your WhatsApp number, so I can reply.', email); return email; }
      if (e && !EMAIL.test(e)) { err(4, 'That email doesn\'t look quite right: check for a typo?', email); return email; }
      // (a phone number: digits, with spaces, dashes, brackets or a leading +; 8 to 15 digits in all)
      if (w && (!/^\+?[\d\s\-()]+$/.test(w) || digits(w).length < 8 || digits(w).length > 15)) {
        err(4, 'That number doesn\'t look quite right: digits only, with your country code?', whatsapp);
        return whatsapp;
      }
      err(4, '');
      return null;
    }
    return null;   // (step 4, "a little more", is optional)
  }

  // ---------- The summary ----------
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function summarise() {
    const reach = [email.value.trim(), whatsapp.value.trim() && `WhatsApp ${whatsapp.value.trim()}`].filter(Boolean).join(' · ');
    const rows = [
      ['Name', name.value.trim(), 0],
      ['Business', business.value.trim(), 1],
      ['You need', needs.find((r) => r.checked)?.value || '', 2],
      ['More', message.value.trim() || '(nothing added)', 3],
      ['Reply to', reach, 4],
    ];
    list.innerHTML = rows.map(([k, v, i]) => `
      <div class="ph-ask__row">
        <dt>${k}</dt>
        <dd>${esc(v)}</dd>
        <dd class="ph-ask__edit"><button type="button" data-edit="${i}">Edit<span class="visually-hidden"> ${k.toLowerCase()}</span></button></dd>
      </div>`).join('');
  }

  // ---------- Moving between steps ----------
  let at = 0;
  function go(to, { focus = true } = {}) {
    const from = at;
    at = Math.min(Math.max(to, 0), SUMMARY);
    if (at === SUMMARY) summarise();
    steps.forEach((s, i) => {
      s.hidden = i !== at;
      s.classList.remove('is-in-next', 'is-in-back');
    });
    // (a light slide in from the side we're heading to; none under "reduce motion")
    if (!reduceMotion && from !== at) steps[at].classList.add(at > from ? 'is-in-next' : 'is-in-back');
    fill.style.transform = `scaleX(${(Math.min(at, total) / total).toFixed(3)})`;
    back.hidden = at === 0;
    next.hidden = at === SUMMARY;
    send.hidden = at !== SUMMARY;
    if (privacy) privacy.hidden = at !== SUMMARY;
    label();
    status.textContent = '';
    status.classList.remove('is-error');
    if (!focus) return;
    // The focus moves to the new question: its field (so the keyboard stays up), or its heading.
    const step = steps[at];
    const target = at === 2 ? (needs.find((r) => r.checked) || needs[0])
      : at === 4 ? email
      : step.querySelector('input, textarea') || step.querySelector('.ph-ask__q');
    target?.focus({ preventScroll: true });
    keepInView();
  }
  // The question, its field and Back / Next all in the part of the screen that's visible (above the
  // keyboard when it's up): if they aren't, the page moves so the question sits just under the top.
  function keepInView() {
    const vv = window.visualViewport;
    const top = (vv ? vv.offsetTop : 0) + 72;
    const bottom = (vv ? vv.offsetTop + vv.height : window.innerHeight) - 12;
    const q = steps[at].getBoundingClientRect();
    const nav = ask.querySelector('.ph-ask__nav').getBoundingClientRect();
    if (q.top < top || nav.bottom > bottom) window.scrollBy({ top: q.top - top, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  // "Next", or "Skip" on the optional question while it's empty.
  function label() {
    const skip = at === 3 && !message.value.trim();
    next.firstChild.nodeValue = skip ? 'Skip' : 'Next';
  }
  message.addEventListener('input', label);
  function forward() {
    const problem = check(at);
    if (problem) { problem.focus({ preventScroll: true }); return; }
    go(at + 1);
  }

  next.addEventListener('click', forward);
  back.addEventListener('click', () => go(at - 1));
  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-edit]');
    if (b) go(Number(b.dataset.edit));
  });
  // Fix-as-you-type: once an answer was flagged, the note goes as soon as it's right.
  ask.addEventListener('input', () => { if (ask.querySelector(`#ph-ask-err-${at}`)?.textContent) check(at); });
  ask.addEventListener('change', (e) => { if (e.target.name === 'need') err(2, ''); });
  // Enter in a one-line field moves on (the form's own submit is caught below; textareas keep Enter
  // for new lines).
  ask.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing || e.target.matches('textarea, button')) return;
    if (at === SUMMARY) return;
    e.preventDefault();
    forward();
  });

  // A service card chose a need for you (js/pages/pages.js): the matching choice is ticked here too.
  for (const card of document.querySelectorAll('.scard[data-need]')) {
    card.addEventListener('click', () => {
      const want = FROM_CARD[card.dataset.need] || card.dataset.need;
      needs.forEach((r) => { r.checked = r.value === want; });
    });
  }

  // ---------- Sending: exactly as pages.js does, with the same messages ----------
  const say = (text, isError = false) => {
    status.textContent = text;
    status.classList.toggle('is-error', isError);
  };
  // (caught on the way down, before the shared desktop handler on the form itself ever sees it)
  document.addEventListener('submit', async (e) => {
    if (e.target !== form) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (at !== SUMMARY) { forward(); return; }
    // (every answer once more, in case one was changed and never re-checked)
    for (let i = 0; i < SUMMARY; i++) {
      if (check(i)) { go(i); return; }
    }
    if (form.action.includes('FORMSPREE_ENDPOINT')) {
      say('Sorry: this form isn\'t switched on yet, so your message wasn\'t sent. Your message is still here, ready to copy.', true);
      return;
    }
    // (spam: not sent, but thanked all the same: js/pages/form-guard.js)
    const automated = looksAutomated(form);
    send.disabled = true;
    say('Sending…');
    try {
      if (!automated) {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(`status ${res.status}`);
      }
      const done = document.createElement('div');
      done.className = 'form-done';
      done.setAttribute('role', 'status');
      done.tabIndex = -1;
      done.innerHTML = '<h3>Thank you. Your message is on its way.</h3><p>I\'ll read it properly and reply to the email you gave.</p>';
      form.replaceWith(done);
      done.focus();
    } catch {
      send.disabled = false;
      say('Sorry, the message couldn\'t be sent just now. Please try again in a moment.', true);
    }
  }, true);

  go(0, { focus: false });

  // ---------- "Yes, let's talk": the only thing under the heading at first ----------
  // "Have a project in mind?" ("in mind?" in italic amber, like the site's other headings), one amber
  // pill, and a quiet line under it. Nothing of the form shows until the pill is tapped; then the form
  // opens smoothly on its first question, and the focus moves to the name field.
  const heading = document.getElementById('contact-title-m');
  if (heading && !heading.querySelector('em')) heading.innerHTML = 'Have a project <em>in mind?</em>';
  const start = document.createElement('div');
  start.className = 'ph-yes-wrap';
  start.innerHTML = `
    <button type="button" class="btn btn--primary ph-yes" aria-expanded="false" aria-controls="contact-form">Yes, let's talk<svg class="i" aria-hidden="true"><use href="#i-right"/></svg></button>
    <p class="ph-yes__meta">Takes about a minute <span aria-hidden="true">·</span> <a href="${WHATSAPP_HREF}" target="_blank" rel="noopener noreferrer">or message me on WhatsApp</a></p>`;
  form.before(start);
  const yes = start.querySelector('.ph-yes');
  // (the same link as the thumb bar's WhatsApp, and the same behaviour while the number isn't set)
  start.querySelector('.ph-yes__meta a').addEventListener('click', (e) => onWhatsAppTap(e));
  form.classList.add('is-closed');
  let opened = false;
  const openAsk = (focus = true) => {
    if (opened) return;
    opened = true;
    loadLaterCss();   // (the form's styles, if they haven't come yet)
    yes.setAttribute('aria-expanded', 'true');
    start.hidden = true;
    form.classList.remove('is-closed');
    go(0, { focus: false });
    if (focus) name.focus({ preventScroll: true });
  };
  // With the keyboard up, the current question stays in view above it: when the visible screen changes
  // size (the keyboard opening or closing), the question moves up under the top of the screen if it
  // has to.
  let settle = 0;
  window.visualViewport?.addEventListener('resize', () => {
    clearTimeout(settle);
    settle = setTimeout(() => { if (ask.contains(document.activeElement)) keepInView(); }, 120);
  });
  yes.addEventListener('click', () => openAsk());
  // (the site's placeholder links open the form on their own, js/pages/pages.js: open it here too)
  new MutationObserver(() => { if (form.classList.contains('is-open')) openAsk(false); }).observe(form, { attributes: true, attributeFilter: ['class'] });
}
