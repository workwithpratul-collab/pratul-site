# Round C report (12 December 2026)

All six items are done. Nothing was skipped. A few small shortfalls are listed under "Not perfect".

## What changed, item by item

**1. One email address: talk@pratul.dev**
- Changed once in `content/contact.json`; `tools/set-contact.mjs` now writes it into every page, including the links, the visible words and the Google data in `index.html`.
- "Email me" on the case study, privacy and terms pages is now a real email link.
- The launch guide, `content/README.md` and the drafts use it too. Old reports still show the old address, as history.

**2. "I usually reply within one working day"**
- Replaces every 24-hour promise on the site and in the drafts.

**3. Questions (FAQ), just above Contact**
- `index.html` (`.faq`), `css/home.css`, new `js/pages/faq.js`, started from `js/pages/pages.js`.
- Six questions, one open at a time. Works with touch, mouse, Enter and Space. Closed answers are hidden from screen readers. Without JavaScript all the answers simply show.
- Scroll effects at 1366, 1440 and 1920 wide start and end at exactly the same points as before. Contact and the footer move down by exactly the FAQ's height (608, 637 and 695 px).

**4. Terms of use**
- New `terms.html`, in the privacy page's style. "Terms" sits next to "Privacy" in every footer and on the 404.
- Added to `sitemap.xml`, `tools/build-dist.mjs` and `tools/set-site-url.mjs`. Drafts still never ship.

**5. Contrast, only behind the words**
- Phone hero: a soft night glow behind the letters (`css/phone/phone.css`).
- Desktop footer labels: the same glow, plus one feathered patch behind "Say hello" (`css/home.css`, `css/tokens.css`).
- The pictures and gradients themselves are untouched.

**6. Bigger Trail rings**
- `css/phone/phone.css`: rings are 18 to 20% bigger (390 px wide: about 64 to 76 px), in a row you swipe sideways, with about 3.5 visible.

## Contrast, before and after

"Weakest" is the single worst pixel next to the letters. "Typical low" means 95% of the pixels are better than this.

| Phone hero, 390 wide (goal 3) | Before: weakest / typical low | After |
|---|---|---|
| I build websites | 2.59 / 3.04 | 3.65 / 4.99 |
| that | 2.32 / 2.66 | 3.39 / 4.61 |
| business forward | 2.01 / 2.78 | 3.23 / 4.69 |

After, weakest pixel at the other widths: 360 is 3.16, 412 is 2.93, 430 is 3.12.

| Desktop footer (goal 4.5) | Before: weakest / typical low | After, all pages and sizes |
|---|---|---|
| Say hello | about 1.6 / 1.7 | 4.65 to 4.87 / 5.04 to 5.12 |
| Explore | about 2.9 / 3.5 | 4.14 to 4.58 / 4.86 to 4.96 |
| Elsewhere | 3.8 to 4.15 / 4.15 to 4.5 | 4.70 to 5.19 / 5.29 to 5.47 |

The footer's links were already above 4.5.

## Checks on the built site (with its real security headers)

- Seven sizes (1366x768, 1440x900, 1920x1080, 360x780, 390x844, 412x915, 430x932): film and its videos, FAQ, form steps, case study, privacy, terms, 404, and all five Trails to the end.
- Final clean run at each size: no security policy violations, no failed requests, no outside requests, nothing stored on the device. The only console line is the 404 page reporting its own 404, as it should.
- Some earlier runs did not finish cleanly. See "What went wrong while testing".
- Links: all work except WhatsApp, which still has its placeholder number. The email link is correct, but I did not send a test email.
- Form: tested with a pretend form service. Nothing was really sent.

**Lighthouse** (performance / accessibility / best practices / SEO)

| Page | Mobile | Desktop |
|---|---|---|
| Home, before Round C | 96 / 100 / 100 / 100 | 69 to 86 / 100 / 100 / 100 |
| Home, now | 95 / 100 / 100 / 100 | 83 to 94 / 100 / 100 / 100 |
| Case study, privacy, terms | 100 in all four | 100 in all four |

Home on mobile: middle score of 12 runs each, side by side. Now 93 to 99, before 95 to 97. Home on desktop: 4 runs each; it varies a lot between runs, and the two builds were on different drives, so don't read the difference as a real gain.

**Before and after pictures** are in `references/round-c/` (on this PC, not committed). Differences are the six items, plus things that are always moving (snow, the flag, the tools carousel, the film).

## Not perfect

- **Home on mobile is one point lower** (95 against 96). The page is about 3 KB bigger because of the FAQ. Real loading time is the same.
- **Two pixels** in the phone hero at 412 wide are just under 3 (2.93 at worst).
- **"Explore"** has a few pixels between 4.1 and 4.5 at 1920 wide. More glow there began to show as a dark patch, so I stopped.

## What went wrong while testing

- **A Trail waited instead of playing** in several phone runs. The video was paused with nothing requested, which is how the site treats a slow connection or data saver (2g or 3g): it shows the picture and waits for a tap. Forcing a "3g" verdict reproduces it on the old and the new build alike, and with a forced "4g" all five Trails played in three runs out of three. I did not catch Chrome's own verdict during a failed run, so this is the very likely cause rather than a proven one. The code for it predates Round C.
- **Lighthouse on mobile sometimes read about 65** (5 of 20 runs now, 1 of 20 before). It happens when Lighthouse is still recording when the 3D summit starts, 2.6 s in. With both builds on the same drive it didn't happen in 24 runs. You may see it now and then; run it again.
- **One set of failed requests** at 1920 wide, when Windows reported a network change. The rerun was clean.

## Choices I made

- The FAQ's heading is "Questions, *answered.*", in two columns on desktop. The thin plus and minus lines match the phone's Services list.
- "Terms" shares a line with "Privacy", so the footer keeps its height.
- On phones, tapping the email still copies the address, as you approved earlier.
- The privacy page's date moved to 12 December, because its contact address changed.
- `drafts/faq.md` and `drafts/terms.md` are now reference copies of the live text.
- Tablets and sideways phones keep the old ring row.
- The phone's altitude meter shows slightly different metres, because the page is longer.

## Still needs you

- The real WhatsApp number, booking link, LinkedIn, Instagram and form address, in `content/contact.json`. Then run `node tools/set-contact.mjs`.
- Send yourself an email at talk@pratul.dev to check that it arrives.
- Read the terms once: they are plain-language text, not checked by a lawyer.
