# Round B-AUTO: report

Written 11 December 2026. **Finished and pushed.** Every item is done and committed, one commit per item.
The three checks that low memory had interrupted (screenshots, the full check, Lighthouse) were run in a
second session the same day, and all passed: see "Finishing" at the end.

| Item | Commit | In one line |
|---|---|---|
| Step 0 (Round A) | 3e6ac8a and earlier | Finished, pushed, ROUND-A-REPORT.md |
| C1 | 0ba1a64 | Nothing is stored on the visitor's device |
| C3 | 96389cb | Nothing loads from other websites; the libraries live in js/vendor/ |
| B1 | 89a4cbb | The form is ready for Formspree, with quiet spam protection; one file for all contact details |
| C2 | 264c2de | privacy.html, a Privacy link in every footer, a line under the form's Send |
| D4 | 1b647ca | Every external link gets rel="noopener noreferrer"; libraries audited |
| F1 | c69c042 | robots.txt, sitemap.xml, structured data, descriptions |
| D1 | 352f06d | `node tools/build-dist.mjs` builds dist/ with only what the site uses |
| D3 | 40390ae | Security headers, caching, CSP, the www redirect (off) |
| G1 | 495799f | Accessibility and quality pass |
| D2 | (report only) | Git history check: see below |

---

## Where to paste your details later (one file)

Everything goes in **`content/contact.json`**:

```json
{
  "formspreeEndpoint": "",
  "email": "",
  "whatsappNumber": "",
  "bookingLink": "",
  "linkedinUrl": "",
  "instagramUrl": ""
}
```

Then run `node tools/set-contact.mjs` in the project folder. It writes each detail everywhere it is used:
the form's address and every link in `index.html`, and the phone's WhatsApp button in `js/phone/nav.js`.

| Field | Write | Example |
|---|---|---|
| formspreeEndpoint | the form ID, or the whole address | `xyzabcd` or `https://formspree.io/f/xyzabcd` |
| email | your address | `hello@pratul.dev` |
| whatsappNumber | digits, with the country code | `919876543210` |
| bookingLink | your booking page | `https://cal.com/...` |
| linkedinUrl, instagramUrl | full profile addresses | `https://www.linkedin.com/in/...` |

- Anything left `""` stays a placeholder, exactly as today: its links open the contact form with a short
  note, and the form says it isn't switched on yet.
- You can run it again whenever something changes.
- I tested it on a scratch copy with made-up values. The real files were never filled in.
- Once you have profile links, add them to `"sameAs": []` in the structured data near the top of
  `index.html`.

---

## Per item: what changed and where

### C1. No device storage (0ba1a64)
- `js/phone/env.js`: `store` is now an in-memory Map. The Trails' "watched" rings reset on reload.
- `js/ui/camp-ui.js`, `js/film.js`, `js/ui/veil.js`: the sessionStorage keys are gone. Coming back from a
  case study still lands at the right camp (it uses the camp's place in the film), and the mist veil uses
  the current scene colour.
- Checked after opening a camp (desktop) and watching a Trail (phone): localStorage, sessionStorage,
  cookies and IndexedDB were all empty.

### C3. No third-party requests (96389cb)
- three 0.187.0, @pixiv/three-vrm 3.5.5, gsap 3.15.1 (+ ScrollTrigger, Observer, SplitText) and lenis
  1.3.27 are copied, byte for byte, from jsDelivr into `js/vendor/` (18 files, see `js/vendor/README.md`).
- The import map (`index.html`) and `js/device.js` point there.
- Fonts were already self-hosted.
- Checked: every request on the desktop film and the phone page went to the site itself (250 requests).
- Note: the CLAUDE.md "Tech rules" line about libraries loading from a CDN is now out of date. I didn't
  edit CLAUDE.md; worth updating.
- `style-guide.html` and `style-frame.html` still use the CDN. They aren't published (D1 leaves them out).

### B1. Formspree and spam protection (89a4cbb)
- `content/contact.json` + `tools/set-contact.mjs`: the one place for details (above).
- `js/pages/form-guard.js`, used by the desktop form (`js/pages/pages.js`) and the phone step form
  (`js/phone/askform.js`), with no captcha:
  - **Honeypot:** a hidden `_gotcha` field in `index.html` (Formspree's own convention). It is hidden
    from people (visually-hidden), from screen readers (aria-hidden) and from the keyboard (tabindex -1).
  - **Time check:** under 3 seconds from the first keystroke to Send counts as a bot.
  - A send that fails either check is not sent, but still says thank you.
- While the endpoint is a placeholder, the form behaves exactly as before.
- Tested on desktop and phone with a test endpoint answered locally:
  - a normal send posts once;
  - a filled honeypot, or a send that's too fast, posts nothing;
  - Tab goes from the message straight to Send;
  - the trap is not in the accessibility tree.

### C2. Privacy policy (264c2de)
- **`privacy.html` + `css/privacy.css`:** the case study page's own top bar and footer, one reading
  column, no 3D, tokens only.
- **What it covers:**
  - who runs the site: "Pratul Kumar Nageshwar, based in India" (the only place the full name appears),
    contact hello@pratul.dev;
  - what's collected, why and on what basis;
  - who else handles it: Formspree, Cloudflare's cookieless analytics, and WhatsApp/Cal.com only if
    chosen;
  - no cookies, 12 months' keeping, your rights (including the Data Protection Board of India),
    outside India, security, children, changes;
  - DPDP Act 2023 and GDPR named, and "Last updated: 11 December 2026".
- **Privacy footer link:** home, case study, privacy and 404, same style as the neighbouring links,
  desktop and phone.
- **Line under Send:** "I'll use these details only to reply about your project. Privacy policy." On
  phones it shows only on the form's last step, under "Send message".
- privacy.html is in the sitemap (F1) and in `tools/set-site-url.mjs`.
- Please read the policy once; you know best whether every sentence fits how you work.

### D4. Safe links and libraries (1b647ca)
- `rel="noopener noreferrer"` on every external link. GitHub and the socials keep `me`, and
  `target="_blank"` stays only where it already was. This covers:
  - the footers;
  - the case study's Visit links, and `tools/build-projects.mjs`, so a rebuild keeps it (re-running it
    changed nothing);
  - the phone's WhatsApp links and Visit buttons;
  - the booking links.
- **Library advisories:** npm audit found 0 known vulnerabilities in three 0.187.0, @pixiv/three-vrm
  3.5.5, gsap 3.15.1 or lenis 1.3.27. No upgrades.

### F1. Google prep (c69c042)
- `robots.txt` (allow all, sitemap line) and `sitemap.xml` (home, /case-studies/, /privacy.html), written
  for https://pratul.dev.
- **Structured data on home:** one schema.org graph containing:
  - a Person: "Pratul", web designer and developer, url https://pratul.dev, `sameAs` empty;
  - a ProfessionalService;
  - the WebSite.
  It has no full name, and it isn't touched by set-site-url.mjs because it is already the launch address.
  The canonical and og tags are unchanged.
- **Every page:** lang="en", unique titles and descriptions. The four old case-study addresses (noindex,
  they forward) had no description; each now has one.
- **Images:** all have alt. The 28 with alt="" are decorative: mock-ups, gear beside its heading, project
  shots in cards that already name the project, and tool logos beside the tool's name.

### D1. Build for publishing (352f06d)
- **Command:** `node tools/build-dist.mjs`. In Cloudflare Pages, set the build command to
  `node tools/build-dist.mjs` and the output directory to `dist`. This is documented in
  `content/README.md`, and `dist/` is in `.gitignore`.
- **How it works:**
  - an allowlist (the pages, robots, sitemap, manifest, `_redirects`, and only css, js, assets,
    recordings and case-studies);
  - a crawl from the pages through every file they use;
  - a check: anything used but not allowed stops the build. This caught a real mistake during testing:
    lenis is an `.mjs` file.
- Two small lists, each with its reason:
  - `MADE_IN_CODE`: the gear pictures, whose names are built in code;
  - `NOT_NEEDED`: the FBX animations and their loader (never loaded, because clips.bin is always used)
    and the three old full-size recordings. Both were confirmed against every request a browser made.
- **dist size: 225 files, 80.9 MB.** It leaves out 89 files (146.1 MB) from inside the allowed folders,
  including:
  - full-size PNG/JPG originals;
  - unused brand logos;
  - old work photos;
  - the FBX files;
  - recordings/hd/dermae and trinetra;
  - recordings/web/;
  - the old recordings/dermae, kings-garden and trinetra.mp4;
  - js/style-guide.js, js/style-frame.js and js/ui/cursor.js.
- **Excluded folders and files at the top level:**
  - folders: references/, tests/, tools/, walkthrough/, content/, .impeccable/;
  - pages and settings: style-guide.html, style-frame.html, style-frames.html, site-url.txt, .gitignore;
  - every .md note (CLAUDE.md, DESIGN.md, PRODUCT.md, the reports).
- Nothing was deleted from the repo.

### D3. Security headers (40390ae)
- `_headers.template`. The build turns it into `dist/_headers` and fills in the sha256 fingerprints of
  the pages' 8 inline scripts, so the policy can never drift from the pages.
- **Security headers:**
  - HSTS max-age=31536000; includeSubDomains
  - nosniff
  - strict-origin-when-cross-origin
  - X-Frame-Options DENY
  - Permissions-Policy turning off camera, microphone, geolocation, payment, USB, serial, Bluetooth,
    HID, MIDI, motion sensors, screen capture and ad topics (copy and share stay allowed)
- **CSP:**
  - `default-src 'self'`
  - scripts: self, the fingerprints and Cloudflare's analytics script
  - images: self, `blob:` and `data:`; fetch: self, `blob:`, Formspree and the analytics beacon. The 3D
    trekker's textures are unpacked as blob: addresses.
  - `form-action` self + Formspree
  - `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `upgrade-insecure-requests`
  - no `eval`
- **Caching:** pictures, fonts, 3D files, videos and the versioned libraries are kept for a year
  (immutable). Pages, CSS and JS are revalidated every visit. **Because of that: when you replace a
  picture or video, give it a new file name.** (This is in content/README.md.)
- `_redirects`: www → pratul.dev is written but commented out; remove the `# ` at launch.
- **Tested:** dist/ served with these headers by a local server that applies `_headers` like Cloudflare.
  - pages: home with the full film, the case study, privacy, the 4 forwarding addresses and the 404;
  - phone: all 5 Trails and the form steps;
  - sizes: desktop 1366/1440/1920, phones 360/390/412/430.
  - **Result: 0 CSP violations, 0 requests to other websites, 0 failed requests.** (The only console
    lines were the 404 page's own intended "404".)
  - After G1, a quick pass on every page (desktop film to the end, and phone) also showed 0 problems.

### G1. Accessibility and quality (495799f)
- **How it was checked:**
  - axe-core, WCAG 2.0–2.2 A/AA, on every page, desktop and phone, including the open form, the Trails
    viewer and the form steps. **After the fixes: 0 violations.**
  - Keyboard: the skip links come first; focus is visible everywhere.
- **Fixed:**
  - **Phone menu:** Tab now stays inside it while it's open, on home and on the case study and privacy
    pages. Esc and focus return already worked.
  - **Services closing line:** SplitText had put an `aria-label` on a `<p>`, so some screen readers would
    read nothing there. It now keeps its own words.
  - **Desktop footer:** the labels and links wear the hero's soft night halo (`--footer-halo`). "Say
    hello" was nearly invisible over the bright sunset.
  - **Icons:** re-compressed losslessly. Every pixel is identical, the C2PA content credentials are kept,
    and they are 24 KB smaller.
- **Already right:**
  - the Trails viewer traps focus, closes on Esc and gives focus back;
  - form errors are tied to their fields and announced;
  - reduced motion: phones get the calm version, the film shortens its moves, nothing loops;
  - links: 0 broken, internal and external (GitHub and the 5 project sites answer 200);
  - every video can start before it has fully downloaded.
- **Media audit (biggest files that ship):** recordings/hd/kings-garden.mp4 (11.4 MB, about 3.4 Mb/s
  against about 2 Mb/s for the other camp videos), hd/bodyfid (7.2 MB), hd/olive-ember (6.6 MB),
  showreel (3.9 MB), and the gear paintings (127–367 KB each, 1024²).
  - Making these smaller means re-encoding, which changes pixels, so I didn't, as the brief says.
  - If you accept a near-identical result, re-encoding hd/kings-garden.mp4 to the others' bitrate would
    save about 4–5 MB.

## D2. Git history (report only; nothing rewritten)
- 223 commits scanned:
  - no secret patterns (AWS, GitHub tokens, sk- keys, private keys, passwords, api keys);
  - signature-photo.jpg and the other ignored/private files were never committed.
- Emails in history: the GitHub noreply address, noreply@anthropic.com, the `you@business.com`
  placeholder and hello@pratul.dev.
- "Nageshwar" appears nowhere in history; the only signature images are the public cut-outs in
  assets/brand/.
- **Nothing needs rewriting.**

## Choices I made (safest option each time)
- **Libraries vendored, not pinned to a CDN:** C3 asks for no third-party requests, and the CSP stays
  simple.
- **style-src keeps 'unsafe-inline':** the loading screen's `<style>` and `style=""` attributes need it.
  Splitting it (style-src-attr) breaks styles on older Safari. Inline *scripts* are locked by
  fingerprint.
- **Long caching for media as asked:** this makes "new name when replacing" a rule (documented).
- **Contact details in content/contact.json + a script:** the pages stay plain HTML, and nothing
  renders from JSON at runtime.
- **The honeypot check runs after the placeholder check:** today's behaviour is untouched.
- **Spam-caught sends still say thank you:** a bot learns nothing.
- **Desktop with reduced motion still gets the film:** deliberate in `js/device.js`; the film has its own
  calm handling.
- **The phone's "or message me on WhatsApp" stays visible while the number is a placeholder:** a tap
  opens the contact form, as every other placeholder does.

## Left for you
- **Contrast I didn't force:**
  - On phones, the summit headline ("I build websites … business forward") is cream over the bright
    sunrise. It has its soft shadow, but at its brightest points it is about 2:1. It is large text
    (needs 3:1), and it's the centrepiece, so changing it is your call.
  - On desktop, after the halo, the footer's "Explore" label and the Contact/WhatsApp links are still
    about 2.3–2.9:1 at their worst points over the snow and sunset.
  - A darker shade behind the footer columns would fix both; that's a visible design change.
- Read privacy.html once, and fill in content/contact.json when you have the details.
- ~~Update the CDN line in CLAUDE.md~~ Done in the extras (see EXTRAS-REPORT.md).
- At launch:
  - `node tools/set-site-url.mjs https://pratul.dev/`;
  - the www redirect: **not** by un-commenting `_redirects` (Cloudflare Pages can't redirect one domain to
    another from that file). Use a Redirect Rule instead: LAUNCH-GUIDE.md, part B4;
  - in Cloudflare, build command `node tools/build-dist.mjs`, output `dist`;
  - switch on Web Analytics (already allowed in the CSP).

## Finishing (second session, 11 December 2026)
Everything below was run against the **dist/ build**, served locally the way Cloudflare Pages serves it
(the `_headers` file applied, so the CSP is live). One browser at a time, each closed after its step; the
test servers were stopped at the end.

### 1. After screenshots: done
- The full set is in `references/round-b/after` (desktop 1440x900 and 1920x1080, phone 390x844: home, case
  study, 404, and now the privacy page too), compared pixel by pixel with `references/round-b/before`.
- **Only the allowed differences:**
  - the footer's Privacy link and halo (home, case study and 404 footers);
  - the form's privacy line. The contact card grew by one line and keeps its bottom edge in place, so at
    1440x900 the headline and card sit 37 px higher. That's the layout making room for the line, nothing else;
  - the new privacy page (`*-privacy-full.png`).
  - The phone case study page is 46 px taller: exactly the footer's new Privacy link (measured). Every pixel
    above it is identical.
- The other small differences (0.03 to 1.2%) are things that move by themselves: stars and grass in the film,
  the camp screens' recordings, the turning tool cards. Nothing needed fixing.
- 0 console errors and 0 failed requests during the shoot.

### 2. Full check of the final state: passed
All 7 sizes (1366x768, 1440x900, 1920x1080, 360x780, 390x844, 412x915, 430x932):
- **0 CSP violations, 0 failed requests, 0 requests to other websites.** The only console lines are the 404
  page's own intended "404 Not Found" (one per size, for an address that doesn't exist).
- **Film:** all three camps play their recordings (Olive & Ember, the plant nursery, BODYFID), one label per
  camp; the film runs to the summit; the form opens with its privacy line.
- **Case study:** all 5 chapters, every recording ready; the 4 old addresses forward to their chapters.
- **Phones:** all 5 Trails play through and the viewer closes by itself; the form's steps reach the summary
  with the privacy line; the menu opens on the privacy page; Visit buttons on the 4 live projects.
- Privacy and 404 pages open at every size.

### 3. Lighthouse: no drops beyond run-to-run noise, several gains
Same settings as Round A (Lighthouse's desktop preset at 1350x940, and its default mobile preset), on dist/
with gzip like Cloudflare. Home ran 5 times per form factor (it swings), the other pages 3 times: medians.

| Page | Round A (after) | Round B |
|---|---|---|
| Home, mobile | 93 / 100 / 100 / 100 | **96** / 100 / 100 / 100 (all 5 runs 96) |
| Home, desktop | 84 / 97 / 100 / 100 | 81 / **100** / 100 / 100 (runs: 71, 83, 81, 85, 72) |
| Case study, mobile | 95 / 100 / 100 / 100 | **100** / 100 / 100 / 100 |
| Case study, desktop | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| Privacy, mobile | (new page) | 100 / 100 / 100 / 100 |
| Privacy, desktop | (new page) | 100 / 100 / 100 / 100 |

(Performance / Accessibility / Best Practices / SEO.) Home on desktop moves between about 71 and 85 from one
run to the next. It depends on when the film's build lands and whether the loading screen's painting counts
as the largest paint. Round A's 84 was a single run inside that range. The speed work on it is in
EXTRAS-REPORT.md.

### 4. Pushed
Pushed to origin/main once the checks above had passed. This also updates the GitHub Pages copy.
