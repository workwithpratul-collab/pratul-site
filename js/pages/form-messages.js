// form-messages.js: what the contact form says after "Send", in one place. The desktop form
// (js/pages/pages.js) and the phone's step-by-step form (js/phone/askform.js) both use it, so the
// words can never drift apart. Formspree answers in the background: the visitor never leaves the page.

// It worked: this takes the form's place (styles: .form-done in css/home.css).
export const THANKS = `
  <svg class="form-done__tick" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22.5"/><path d="M15 24.5l6.2 6.2L33.5 18"/></svg>
  <h3>Thank you. Your message is on its way.</h3>
  <p>I'll read it properly and reply to the email you gave, usually within one working day.</p>`;

// It didn't: nothing typed is lost, and there's another way to reach me. (The address is read from the
// page's own email link, which tools/set-contact.mjs fills in, so it's never typed twice.)
export function sendFailed(status) {
  status.classList.add('is-error');
  status.textContent = 'Sorry, the message couldn\'t be sent just now. It\'s still here: please try again in a moment';
  const mail = document.querySelector('a[href^="mailto:"]');
  if (mail) {
    const a = document.createElement('a');
    a.href = mail.href;
    a.textContent = mail.getAttribute('href').slice(7).split('?')[0];   // (the address only, without a ready-made subject)
    status.append(', or write to ', a);
  }
  status.append('.');
}
