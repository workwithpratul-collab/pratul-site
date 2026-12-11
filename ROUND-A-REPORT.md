# Round A: projects and content — report

All 12 items are done, committed one per item, checked and pushed (`main`, up to `e443d2c`).
Screenshots: `references/round-a/before/` and `references/round-a/after/` (desktop 1440×900 and 1920×1080,
phone 390×844; every section of home, the case study page and the 404). Like the earlier rounds' screenshot
folders, they stay on this computer and are not committed.

## Commits

| Item | Commit | What |
|---|---|---|
| 1 | `79b9e45` | One projects list for the whole site |
| 2 | `1f64531` | New project order everywhere |
| 3 | `45cb915` | Project names and tags |
| 4 | `b424778` | Shopify store prepared, hidden |
| 6 | `ffef9c7` | BODYFID recordings, Trail, Work entry and case study |
| 5 | `e086510` | Film camps show Olive & Ember and BODYFID |
| 7 | `f614619` | Olive & Ember's real Lighthouse scores and Visit site |
| 8 | `6686c0f` | No made-up numbers |
| 9 | `c8696b2` | Proofread |
| 10 | `91e628b` | Placeholders never show broken |
| 12 | `260e283` | Footer line with the year filled in |
| 11 | `af5e47c`, `e443d2c` | Phone summit still re-rendered (and the follow-up at 1.5×) |
| checks | `2db72d6` | The 404 page loads with no failed requests at any depth |

(Item 6 came before item 5 because the camp videos need BODYFID's recordings to exist.)

## Per item

### 1. One projects list
- **New:** `content/projects.json` (every project: name, tags, hooks, media, live link, Lighthouse,
  testimonial, the whole case-study chapter), `tools/build-projects.mjs`, `content/README.md`
  ("How to add a project").
- `node tools/build-projects.mjs` rewrites only what sits between `<!-- projects:… -->` markers:
  - `index.html`: the film's camp labels, the Work cards, the Work ridge slides, the counter, a small data block.
  - `case-studies/index.html`: the chapter index, the chapters, a small data block.
  - `js/world/journey.js`: which video each camp plays.
- It also checks that every file a project names exists.
- The phone Trails (`js/phone/trails.js`) and the phone "Visit site" buttons (`js/phone/casevisit.js`)
  read the same data.
- The generated HTML matched the old HTML for the existing projects. The diffs were whitespace only.

### 2. Order
Everywhere (Work cards, Work ridge, Trails, case study index and chapters): E-commerce plant nursery,
Olive & Ember, BODYFID, Advertising & branding agency, DERMAÉ.

### 3. Names and tags
- **Nursery:** "E-commerce plant nursery".
  - Its tag is "Client project" in the film camp and Trails, and "One of a kind" in Work and the case study.
  - Akash's testimonial stays.
- **Other tags:** O&E "Concept", BODYFID "Client project", agency "Pitch demo", DERMAÉ "Concept".

### 4. Shopify store
- There's an entry in `projects.json` with `"hidden": true` and empty media. It appears nowhere.
- `content/README.md` says how to switch it on.

### 5. Film camps
- **Lake:** Olive & Ember (was DERMAÉ).
- **Cabin:** the nursery.
- **Sign / hoarding:** BODYFID (was the agency).
- **What changed:** only the video and label. The 3D models, camera, timings and lighting are untouched.
- **New camp videos:** `recordings/hd/olive-ember.mp4` and `recordings/hd/bodyfid.mp4`. They use the
  existing camp format:
  - 1600×770, 30 fps, H.264 High, BT.709, faststart
  - about 27 s, with a seamless loop
  - 6.9 MB and 7.6 MB (the old ones are 6.6–12 MB)

### 6. BODYFID
**Recordings** of https://workwithpratul-collab.github.io/bodyfid-site/:
- case study: `recordings/cases/bodyfid.{mp4,webm}` + poster, 13.5 s
- Trail laptop: `recordings/trails/bodyfid-laptop.*`
- phone: `recordings/phone/bodyfid.*`, 390×844, 13.3 s. The site is phone-friendly, so it gets one.
- hoarding: `recordings/hd/bodyfid.mp4`

**Pictures:** Work frames `assets/work/frames/bodyfid-720/1200.webp` and the Trail bubble `assets/mobile/trail-bodyfid.webp`.

**Where it appears:** a Work entry, a Trail, and a case study chapter. The chapter is written only from
what is visible on the site. It has "Visit site" and no testimonial.

### 7. Olive & Ember
- **Lighthouse row:** Performance 98 · Accessibility 100 · Best Practices 100 · SEO 100.
  - The scores come from `references/olive-ember-lighthouse.png`.
  - It's in small, quiet type (`css/cases.css` `.chapter__lighthouse`).
- **"Visit site":** links to https://workwithpratul-collab.github.io/olive-and-ember/ (on phones it's the amber button).
- **Because it is live now:** the browser frame shows its address, and "It isn't live yet." is gone.

### 8. Made-up numbers
**Removed:**
- The phone's "One screen, many changes" demo (Services) ended with a **"Speed" score counting up to
  100** for the imaginary example site "Aurel".
  - The Speed step now reads "made to load fast".
  - Unused styles were removed (`js/phone/morph.js`, `css/phone/phone-later.css`).

**Checked and kept (real, or not statistics):**
- O&E's real Lighthouse scores
- DERMAÉ's "25 common questions" and the agency's "eight pages" (both from those sites)
- the film's altitudes (ALT 3,160 M etc., part of the story)
- "Step 1 of 5", the showreel length, "within 24 hours" (a promise, not a figure)

### 9. Proofread
I read every text on:
- home: film, sections, screen-reader text, alt text and meta
- the case study page and the 404
- every text the scripts add (phone pages, both forms, Trails, loader)

The existing copy had no typos and was already British. **Changes** (all in this round's new BODYFID copy):
- "first timers" / "first timer" → "first-timers" / "first-timer": Work card, Work ridge, chapter.
- "programs" → "programmes": chapter text, recording label and caption.

"BODYFID Fitness Center" keeps its spelling: it is the gym's name.

### 10. Placeholders
**Still waiting for your details:**

| Placeholder | Where |
|---|---|
| `BOOKING_LINK` | `index.html`: Contact and footer "Book a call" |
| `YOUR_EMAIL` | `index.html`: "Email me", footer "Email" |
| `LINKEDIN_URL`, `INSTAGRAM_URL` | `index.html`: phone menu and footer |
| `WHATSAPP_NUMBER` | `index.html` footer; `js/phone/nav.js` (the phone's chat button) |
| `FORMSPREE_ENDPOINT` | both contact forms (`index.html` form `action`) |

- Every placeholder link now points at `#contact` in the HTML (the word is kept in `data-placeholder`).
  So it is never a dead link, even before the scripts run.
- A tap or click opens the contact form with "That link isn't set up yet. This form reaches me just as well."
- On phones it now lands on the phone's contact section. It used to scroll to the hidden desktop form
  and barely move, before this round too.
- A tap in the phone menu also closes the menu.
- The phone's "tap my email to copy it" no longer copies the word "YOUR_EMAIL".
- `FORMSPREE_ENDPOINT` already gave an honest "this form isn't switched on yet" and kept the text.
- `LIVE_LINK` no longer exists: "Visit site" buttons come from `projects.json`.
- To fill one in: put the real address in `href` and delete `data-placeholder` (the TODO in `index.html`'s
  footer says this too).

### 11. Phone summit still
**Re-rendered:** `assets/mobile/summit-still.webp` and the range mask under "move"
(`assets/mobile/summit-range-mask.webp`) are re-rendered from the phone's own live 3D scene
(`js/phone/summit3d.js` "still" mode):
- at 4× and averaged down
- after 6 s of settling, so the trekker stands as he does live (the old one caught him 1.5 s in)

**Sizes for 360–430 wide phones:** the old picture was made for one shape (390×844) and centred, so on
other phones it sat a few px off the live scene.
- The new one is wide enough for every portrait phone and portrait tablet.
- `css/phone/phone.css` places it exactly the way the live camera frames the scene: fitted to the
  hero's height, left edge at 0.04 × height − 0.12 × width. The mask uses the same formula.
- A phone on its side keeps a centred "cover" picture. That is now closer to the live scene than before.

**Final file:** 1152×1398, 20.6 KB (was 780×1688, 17.8 KB). That's 1.5×, the live scene's own
sharpness: it draws at most 1.5× on phones. A first 2× version (31.5 KB) lowered the Lighthouse mobile
score, so it was replaced (see Lighthouse below).

**Diff, still vs live hero.** Measured on the scene with the words hidden, snow excluded:

| Screen | Before | After |
|---|---|---|
| 390×844 | 1.56% | **0.50%** |
| 412×915 | 2.19% | **0.94%** |
| 360×780 | — | 0.24% (2× version) |
| 430×932 | — | 0.35% (2× version) |

- What remains is the live scene moving: the trekker's idle sway and the flag.
- With the words shown it's about 1.5%. That gap is the HTML "move" painted on the still vs the 3D "move"
  live, which isn't part of the picture. The peaks cut the same letters in the same places on both.

**Fast 4G, empty cache, first load:**
- The still arrives at about 0.95 s, the same as before.
- No blank frames: loader → still → live.
- 0 errors.

### 12. Footer
- Every page reads "© 2026 Pratul · Based in India, working worldwide", on desktop and phone.
- A one-line script fills in the year (2026 stays in the HTML as the fallback).
- The 404 had no footer: it gets the same line, quiet at the foot of its scene.
- "Pratul Kumar Nageshwar" appears nowhere: not in any file, nor anywhere in the Git history.

## Choices I made (the safest, least-change option)
- **Camp links:** the film's camp links and the Work links now go straight to the case study chapters
  (`case-studies/#id`) instead of the old forwarding pages. Those pages still work.
- **Trails order:** the Trails follow the new order. Before, they had their own order.
- **Ampersand:** the agency's screen-reader label on the Work ridge now says "&" (as its visible name
  does) instead of "and".
- **Altitudes:** the film's altitudes were left as they are. They're part of the story, not statistics.
- **Old case-study files:** `case-studies/kings-garden.html` (a forwarding page) has its title and link
  text renamed. The other forwarders are unchanged.
- **Screenshots:** the before/after screenshot folders are not committed, as with earlier rounds.

## Found during the checks and fixed
- **404 page:** opened two or more folders deep (e.g. `/a/b`), it showed eight failed requests. The browser
  fetched its styles before its `<base>` was set. This was there before this round too.
  - Fixed in `404.html`: the script writes those tags after setting the base, and a `<noscript>` copy
    keeps it styled without JavaScript.
  - It is pixel-identical to before.

## Checks
**Desktop (1366×768, 1440×900, 1920×1080):** all pass.
- Full film, with all three camps showing the right project (lake O&E, cabin nursery, sign BODYFID)
- The case study page: 5 chapters, every video loads
- The 404 page

**Phone (360×780, 390×844, 412×915, 430×932):** all pass.
- Home, case study, 404.
- All five Trails play through on their own at every size. Each video reaches its end: nursery 19.8 s,
  O&E 13.6 s, BODYFID 13.5 s, agency 14.3 s, DERMAÉ 14.1 s. Then the viewer closes itself.
- "Visit site" on O&E, BODYFID, agency and DERMAÉ (none for the nursery: not live).

**Console:**
- Zero console errors and zero failed requests on every page at every size.
- The only "404" left is a missing page answering with status 404, which is correct.

**Links:** every internal link resolves.
- External links: the four live project sites, GitHub, and the Olive & Ember / BODYFID sites.
- The placeholders behave as described in item 10.

**After vs before screenshots:** every difference comes from an item:
- camps, Work, case study chapters, footers, phone hero
- otherwise only animation timing (grass, the tool carousel, fades) and sub-pixel shifts where the page
  above got longer

## Lighthouse (local, mobile and desktop)

| Page | Before Round A | After |
|---|---|---|
| Home, mobile | 84 / 100 / 100 / 100 (median of 5 runs: 84, 93, 84, 84, 93) | **93** / 100 / 100 / 100 (median of 5: 93, 93, 78, 93, 93) |
| Home, desktop | 82 / 97 / 100 / 100 | 84 / 97 / 100 / 100 |
| Case study, mobile | 95 / 100 / 100 / 100 | 95 / 100 / 100 / 100 |
| Case study, desktop | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |

(Performance / Accessibility / Best Practices / SEO.) Home on mobile swings between two values in both
versions: it depends on whether Lighthouse counts the loading screen's painting as the largest paint.

## Skipped
Nothing.

## Not committed (yours)
`.impeccable/config.json` (your change), `references/olive-ember-lighthouse.png`, and the
`references/phone-*` / `references/round-a/` screenshot folders.

## Design-checker notes
The design checker flagged spacing and line height in `index.html`. Those are pre-existing and outside
this round's items (no restyling allowed), so they were left as they are.
