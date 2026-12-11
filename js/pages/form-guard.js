// form-guard.js: quiet spam protection for the contact form (desktop and the phone's step-by-step form).
//
// No captcha and no extra step for people. Two simple checks catch most automated spam:
//   1. A honeypot: a hidden field named "_gotcha" (Formspree's own convention: Formspree also throws away
//      anything that arrives with it filled in). People never see it, screen readers skip it, and the
//      keyboard never stops on it (index.html); only a bot filling in every field writes in it.
//   2. Time: a person needs more than a few seconds to fill in the form. The clock starts at the first
//      thing typed or chosen in it.
// A message that fails either check is not sent, but the form still says thank you, so a bot learns
// nothing.

const MIN_SECONDS = 3;   // quicker than this, from the first keystroke to "Send", isn't a person

// Starts the clock (once) at the form's first input.
export function guardForm(form) {
  form.addEventListener('input', () => {
    if (!form.dataset.startedAt) form.dataset.startedAt = String(performance.now());
  });
}

// True if this send looks automated.
export function looksAutomated(form) {
  if (form.elements._gotcha?.value) return true;
  const started = Number(form.dataset.startedAt || 0);   // (no input at all: counted from the page's start)
  return performance.now() - started < MIN_SECONDS * 1000;
}
