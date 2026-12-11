// set-contact.mjs: put your contact details into the site, from ONE file (content/contact.json).
//
// Fill in content/contact.json, then run (VS Code's terminal, in the project folder):
//   node tools/set-contact.mjs
// It writes each detail everywhere the site needs it (index.html's links and contact form, and the
// phone's WhatsApp button in js/phone/nav.js). A detail left empty ("") is left alone: its links stay
// placeholders, which send visitors to the contact form instead (js/pages/pages.js). You can run it again
// whenever a detail changes. (A helper you run by hand, like set-site-url.mjs: the site stays plain HTML.)
//
//   formspreeEndpoint  your Formspree form: its ID (e.g. "xyzabcd") or its whole address
//                      (https://formspree.io/f/xyzabcd)
//   email              e.g. hello@pratul.dev
//   whatsappNumber     digits only, with the country code, e.g. 919876543210
//   bookingLink        your booking page, e.g. https://cal.com/...
//   linkedinUrl, instagramUrl   your profiles' full addresses

import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const write = (f, s) => fs.writeFileSync(path.join(root, f), s);
const c = JSON.parse(read('content/contact.json'));
const clean = (v) => String(v || '').trim();
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

// Each link's address, from its detail (or null: leave it as a placeholder).
const email = clean(c.email);
const wa = clean(c.whatsappNumber).replace(/\D/g, '');
const links = {
  YOUR_EMAIL: email ? `mailto:${email}` : null,
  WHATSAPP_NUMBER: wa ? `https://wa.me/${wa}` : null,
  BOOKING_LINK: clean(c.bookingLink) || null,
  LINKEDIN_URL: clean(c.linkedinUrl) || null,
  INSTAGRAM_URL: clean(c.instagramUrl) || null,
};
for (const [key, href] of Object.entries(links)) {
  if (href && !/^(https:\/\/|mailto:)/.test(href)) { console.error(`${key}: "${href}" should start with https:// (or be an email address)`); process.exit(1); }
}

// index.html: every link marked data-placeholder="KEY" gets its address (the mark stays, so this can run
// again; once a link has a real address, the page treats it as a normal link).
let html = read('index.html');
let count = 0;
html = html.replace(/<a\b[^>]*\bdata-placeholder="([A-Z_]+)"[^>]*>/g, (tag, key) => {
  const href = links[key];
  if (!href) return tag;
  count++;
  return tag.replace(/\bhref="[^"]*"/, `href="${attr(href)}"`);
});
// The contact form's address (Formspree).
const fs_ = clean(c.formspreeEndpoint);
if (fs_) {
  const action = /^https:\/\//.test(fs_) ? fs_ : `https://formspree.io/f/${fs_}`;
  html = html.replace(/(<form\b[^>]*\bid="contact-form"[^>]*\baction=")[^"]*(")/, `$1${attr(action)}$2`);
  count++;
}
write('index.html', html);

// The phone's WhatsApp button (js/phone/nav.js).
if (wa) {
  const nav = read('js/phone/nav.js').replace(/const WHATSAPP_NUMBER = '[^']*';/, `const WHATSAPP_NUMBER = '${wa}';`);
  write('js/phone/nav.js', nav);
  count++;
}
const missing = Object.entries({ ...links, FORMSPREE_ENDPOINT: fs_ || null }).filter(([, v]) => !v).map(([k]) => k);
console.log(`Done: ${count} place(s) updated.` + (missing.length ? ` Still placeholders: ${missing.join(', ')}.` : ' Every detail is in.'));
