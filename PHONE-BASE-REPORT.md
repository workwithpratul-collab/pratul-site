# Phone base: report

The phone site is now its own experience. The laptop/desktop site did not change: this was checked at
the start and the end (see "Desktop: proof it didn't change" below).

**How to look at it:** open the site on a phone, or in Chrome's device mode (DevTools → the phone icon,
pick a phone, then reload). Add `?mode=mobile` to force the phone version on a laptop. Two extra switches
for testing: `?phone3d=1` forces the live 3D summit, `?phone3d=0` forces its still picture.

**One thing for you to fill in:** your WhatsApp number in `js/phone/nav.js` (`WHATSAPP_NUMBER`, digits only
with the country code). Until then the thumb bar's WhatsApp button does what the footer's WhatsApp link
does: it opens the contact form with a short note.

---

## How it's built (and why desktop can't be affected)

- **One phone stylesheet:** `css/phone/phone.css`. `js/device.js` adds it only for the phone versions
  (`mobile` and `calm`), so the desktop film never downloads it. Every rule starts with `html.mobile-site`.
- **Phone-only scripts:** in `js/phone/`. They are loaded only by `js/mobile/mobile.js`, the phone page's
  own entry, and by `js/cases.js` behind a phone-only check.
  - `phone.js`: starts everything
  - `summit3d.js`: the live summit
  - `nav.js`: the bar, the altitude meter and the thumb bar
  - `trails.js`: the Work Trails
  - `sections.js`: the other sections
  - `extras.js`: share, copy and the buzz
  - `env.js`: small shared helpers
- **Shared files touched, each change scoped to phones:**

| File | Change | Why desktop can't see it |
|---|---|---|
| `js/device.js` | Adds the phone stylesheet and the phone theme colour, preloads the phone's first pictures | Only inside `if (mode !== 'film')` |
| `js/cases.js` | Loads the phone script; data saver for recordings | Both guarded to phones |
| `site.webmanifest` | Palette colours, `standalone` | Only affects "Add to home screen", never how a page looks |
| `js/mobile/mobile.js` | Loads `js/phone/phone.js` | Already a phone-only file |

---

## What each phase did

### Phase 1: Opening (commit 223d99b)
- **No film on phones.** Phones never load the climb film. The "Skip the film", "Replay the climb" and
  3D project-label elements are hidden on phones.
- **The live summit.** `js/phone/summit3d.js` builds only the summit's parts from the film's own world
  files: the sky, the far ranges, the land around the summit, the summit zone, motes of light, the trekker
  and the 3D "move".
  - The camera stands where the film's last shot stands and arrives the way "Skip the film" does: from a
    little back down the slope, settling in over 3.2 s.
  - The trekker rests by the flag, with the film's calm loop: breathing, looking out, a stretch.
- **Lighter 3D on phones:**
  - at most 1.5× pixels
  - half the motes
  - only ~140 m of land around the summit
  - no post effects
  - draws only while the hero is on screen and the tab is visible
  - hands back to the still picture if the phone stays under ~30 fps for 3 s
- **Still picture:** `assets/mobile/summit-still.webp` (19 KB), rendered once from the same scene.
  - It's what shows while the 3D loads.
  - It's also what these phones get instead of 3D:
    - weak phones (2 GB memory or less)
    - Save-Data on
    - 2g/3g connections
    - no WebGL
    - "reduce motion"
- **Loader:** the desktop's mountain-and-snow painting, about one second.
- **Hero lockup:** "I build websites / that MOVE / business forward", stacked.
  - "move" is in Gloock, amber, as wide as the screen allows, standing behind the snow range.
  - Both buttons are on the first screen, 52 px tall.

### Phase 2: Navigation (commit c06d950)
- **Top bar:** 56 px, the wordmark and the menu button. It hides on scroll down and comes back on a
  deliberate scroll up, using the same rule and numbers as desktop (`js/nav-hide.js`). The full-screen
  menu is the page's existing one.
- **Altitude meter (home):** a thin line on the right edge.
  - Camps: Base camp → Services → Work → Process → About → Summit.
  - A small vertical number counts from 0 m to 4,800 m.
  - Tap a camp to jump there.
  - Hidden while the menu or a Trail is open.
- **Thumb bar:** "Book a call" and "WhatsApp" (a `wa.me` link with the prefilled message).
  - Appears after the hero.
  - Hides over the footer, with the menu or a Trail open, and while the keyboard is up.
  - Respects the bottom safe area.

### Phase 3: Work as Trails (commit c736a80)
- **Phone recordings** (`recordings/phone/`), 390×844, WebM + MP4 + poster:

| Project | Source | Length | Size |
|---|---|---|---|
| DERMAÉ | the live site | 13.1 s | 1.5 MB mp4 / 0.9 MB webm |
| Olive & Ember | served locally from `F:\Olive & Ember` | 12.9 s | 2.4 MB mp4 / 0.8 MB webm |
| Agency | served locally from `F:\Agency-site`: home, services and work pages | 11.1 s | 0.8 MB mp4 / 0.6 MB webm |

  - Plant nursery has no phone recording; its Trail reuses the laptop recording.
  - Laptop videos are the existing ones in `recordings/cases/`.
- **Work on phones:**
  - the intro line
  - four bubbles: DERMAÉ, Olive & Ember, Advertising & branding agency, Plant nursery
  - each bubble's ring is a small mountain peak, amber fading into lavender
  - the ring turns soft grey once that Trail has been watched (remembered in `localStorage`)
- **The Trail viewer:**
  - Top: progress lines, the project picture, name and tag (the same tags as the case studies), and close.
  - Middle: a laptop frame with the phone frame overlapping at the lower right. The plant nursery shows
    the laptop alone over a soft still, with "Best viewed on a laptop" and Akash's quote as a sticker.
  - Bottom: the hook line, "View case study", and "Visit site" for DERMAÉ and the agency site only.
  - Controls:

| Action | What it does |
|---|---|
| Tap right / left | Next / previous |
| Hold | Pause |
| Swipe down | Close |
| Swipe up | Open the case study |
| Wait 8 s | Next Trail (not under reduce motion) |
| Back button | Closes the viewer |
| Esc | Closes the viewer |

  - Keyboard focus stays inside the viewer while it's open.

### Phase 4: The other sections (commit 290459b)
- **Services:** the three service cards swipe sideways with dots below, plus the café before/after
  picture you drag with your thumb.
- **Process:** the five steps as swipeable cards with dots, instead of the tall trail.
- **About:** one column:
  1. the photo
  2. "Designed by me. Built by me."
  3. the words
  4. the three promises
  5. the signature writing itself
- **Work:** a still painting of the ridge and prayer flags at the foot.
- **Tools:** the ribbon keeps moving; a tap pauses it, another tap resumes.
- **Testimonial, contact, footer:** readable sizes and 52 px buttons. The footer picture's top fade is
  shorter, so the trekker stays in view.
- **No blur on phones**, and tighter spacing. The home page is 6,969 px tall instead of 11,022.

### Phase 5: Case study page (commit b3da8a8)
- The same phone bar and thumb bar as the home page.
- No browser frames: each recording is the full screen width, never cut off.
- Tighter spacing between beats and chapters (12,770 px instead of 17,211); key decisions stacked one
  under another.
- Tap feedback instead of hover, everywhere on phones.

### Phase 6: Polish (commit 8649973) and the final-check fixes (commit a004146)
- `theme-color` is `#17142B` on every page on phones.
- `site.webmanifest`: the P icon at 192/512, your palette colours, `standalone`.
- **Share**, in the menu and the footer: the phone's share menu, or the link copied with "Link copied ✓".
- **Tap the email** to copy it, with "Copied ✓".
- **Data saver:** videos show their still and play only when tapped.
- **Gentle buzz:** once when the summit arrival finishes, a tiny one on Trail next/previous; Android only.
- **Gentle section settling:** `scroll-snap-type: y proximity` on the main sections.
- **Final-check speed fixes:**
  - the loader and the arrival now run on CSS from the first paint
  - the live summit is built only after the page has settled, in small steps
  - small bubble pictures
  - Lighthouse TBT went from about 1 s to 0 ms

---

## Checks at the end

- **Screenshots:** `references/phone-base/360x780/`, `390x844/` and `430x932/`. Each folder has the home
  page from the loader to the footer, all four Trails, the menu, and the case study page.
- **Console:** zero errors and warnings on the phone pages at all three sizes
  (`references/phone-base/console-log.txt`). On desktop, the earlier round's checks still apply, and the
  dump below shows nothing changed.
- **Lighthouse mobile, home page** (its default: slow 4G and a 4× slower CPU; three runs, identical):

| Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|
| **73** | 100 | 100 | 100 |

  - FCP 3.4 s, LCP 5.4 s, TBT 0 ms, CLS 0, Speed Index 3.5 s.
  - The full report: `references/phone-base/lighthouse-mobile-home.html`.
  - The first run, before the speed fixes, scored 47.
  - What keeps LCP at 5.4 s is the loader itself: the page counts as "shown" when the one-second loader
    lifts. Without the loader, LCP would be close to FCP.
- **Throttled "Fast 4G"** (Chrome's preset), the target you set:

| | First paint and LCP | Words and buttons mostly in | Fully settled |
|---|---|---|---|
| Normal speed | 0.9–1.9 s | 2.4–3.0 s | 2.8–3.5 s |
| 4× slower CPU | 1.1–1.2 s | about 2.7 s | 3.1–3.2 s |

### Desktop: proof it didn't change

Taken at 1440×900, before any phone work and again at the end, in
`references/phone-base/desktop-before/` and `desktop-after/`:
- screenshots of the home page (opening, summit hero, every section, footer) and the case study page
- a dump of every element's computed style and layout on the home page, the case study page and the 404

Results:
- **Style dump:** identical, except three things that animate by themselves: the scroll hint's pulse,
  the drifting process mist and the 404's mist. Two runs of the untouched site differ in exactly the same
  places.
- **Stylesheets:** desktop loads exactly the same files as before; `phone.css` never loads.
- **Screenshots:** every section and the case study page are 0.00% different. The two live-film frames
  differ by 0.5–0.7% of pixels, all of it falling snow, the waving flag, the trekker breathing and drifting
  clouds.

---

## Choices I made on my own (you were away)

**First screen**
1. **"business forward" has no full stop.** Your brief wrote "business forward." but the page's heading
   has none, and wording wasn't to change.
2. **Two hero items hidden on phones:** the "The summit · Alt. 4,410 m" label and the round "down" button.
   The altitude meter and the thumb bar do their jobs.
3. **The loader has no counting number on phones.** It runs for a second, too short to read one, and the
   number was what held back the page's speed score. The snow and the bar remain, and the cherry petals
   are off (lighter).
4. **The live summit starts at least 2.6 s after the first paint, at an idle moment.** Until then the still
   picture of the same scene shows. The camera's glide plays when the live scene takes over.
5. **Portrait framing.** The camera keeps the film's last-shot position and target, with a slightly wider
   lens (48°) and a shifted frame, so a tall screen shows the range, the trekker and the flag under the
   words.
6. **Who gets the still picture instead of 3D:** phones with 2 GB of memory or less, Save-Data, a 2g/3g
   connection, no WebGL, or "reduce motion".
7. **The "calm" version gets the phone experience.** "Calm" is reduce-motion or no-WebGL devices,
   including a desktop computer with "reduce motion" on. That was already true before; it now shows the
   still summit with no loader.

**Navigation**

8. **The altitude meter appears once you've scrolled about a third of the way out of the hero.**
   - Its number runs vertically along the line, inside the page's edge margin, so it never covers text.
   - The camp's name shows only while you're scrolling.
   - "Summit" is the contact section.
9. **The thumb bar's WhatsApp button uses a plain chat-bubble icon, not the app's logo.**

**Trails**

10. **Where the hook lines come from:**
    - DERMAÉ, Olive & Ember and Plant nursery: their Work card texts, word for word.
    - The agency: its case study caption "Site two: the full agency site, bold with a touch of luxury.",
      with "Site two:" dropped. Its Trail shows that site, while its Work card describes the hoarding film.
      This is the only place where I shortened existing words.
11. **"Visit site" appears only for DERMAÉ and the agency site** (the agency site, not the hoarding film).
    Olive & Ember has no live link.
12. **A Trail counts as watched** after about 3 s with it, or when it plays to the end.
13. **Data saver gives Trails a small play button.** In the viewer a tap means "next", so a play button
    was the only way to start a video. It appears only with data saver on.
14. **The agency site's own floating chat button is hidden in its recording.** I added a style in the
    recording browser only; its files are untouched. This follows your rule about other apps' icons.
15. **The agency recording is 11.1 s**, a little under the 12–15 s target. Three pages fitted best that
    way.
16. **The plant nursery's soft background is a tiny pre-softened picture** (610 bytes), not a live blur.

**The other sections**

17. **"One service per card" uses the phone's three existing service cards**, not desktop's five layers.
    The before/after slider uses desktop's own pictures and its "BEFORE / AFTER · CAFÉ STYLING" labels.
18. **The Work ridge-and-flags picture is a small drawing in your interface colours**, not a render of the
    3D ridge.
19. **About on phones now uses the desktop About's words.** The phone-only About heading, paragraph and
    three value lines are hidden on phones. Your brief described the desktop version's content.
20. **The old phone project-card list is hidden from the start**, so its pictures never download. The
    bubbles are built from its words.
21. **Removed on phones:** the thin progress line at the top (the meter replaces it), and every blur,
    including the showreel's backdrop.

**Small comforts**

22. **Tapping your email copies it** instead of opening the mail app or the contact form (phones only).
23. **Share copies the site's real address** (its canonical address), even when it's opened from a test
    server.
24. **The arrival buzz only happens if you've already touched the page.** Phones refuse to vibrate before
    the first touch, so on a fresh visit there is usually no arrival buzz. The Trail buzzes always work.
25. **Section settling is on the hero, Services, Work, Process, Tools and Contact.** It's off on About,
    the testimonial and the case study page: long reading, where it could feel sticky.
26. **The phone theme colour is added by `device.js`** rather than by editing each page's own tag, so
    desktop keeps its tag.
27. **New words for screen readers and buttons** (no new visible copy beyond what your brief named):
    - "Get in touch"
    - "Altitude: jump to a part of the page"
    - "Work trails"
    - "Close the trails"
    - "Previous project" / "Next project"
    - "Play the recording"
    - "Service 1 of 3", "Step 1 of 5"
    - the slider's "BEFORE and after · café styling"
28. **Thumb-bar timing:** "after the hero" means once 80% of the hero has scrolled away.

## Skipped, or not fully possible

- **"Instagram" in the existing menu and footer links.** It's existing wording, with the `INSTAGRAM_URL`
  placeholder. Your rules both said never to use the app's name anywhere and not to change existing
  wording, so I left it. Say if you want it hidden on phones.
- **No real phones.** Everything was tested in Chrome's device emulation with software 3D. Not tried on
  real hardware:
  - the low-fps fallback
  - vibration
  - the share menu
  - Safari/iPhone specifics
- **One iPhone risk:** `blocking="render"` on the phone stylesheet isn't supported by older Safari, so the
  first frame could briefly show the shared styles before `phone.css` arrives. Please check once on an
  iPhone.
- **The loader-screen label** still says "Loading the film" for screen readers, because wording wasn't to
  change. On phones there is no film.
- **Redirect pages** (`case-studies/dermae.html` and the others) got no theme colour: they forward
  instantly, and they don't load `device.js`.
- **The screenshot folders are not committed**, like the earlier rounds' (`references/phone-base/`,
  including the Lighthouse report).

## Files

**New:**
- `css/phone/phone.css`
- `js/phone/phone.js`, `summit3d.js`, `nav.js`, `trails.js`, `sections.js`, `extras.js`, `env.js`
- `assets/mobile/summit-still.webp`, `trail-dermae.webp`, `trail-olive-ember.webp`,
  `trail-agency-site.webp`, `trail-plant-nursery.webp`
- `recordings/phone/`: `dermae`, `olive-ember` and `agency-site` (`.webm`, `.mp4`, `-poster.webp`), and
  `plant-nursery-soft.webp`
- `PHONE-BASE-REPORT.md`

**Changed (phone-only parts):** `js/device.js`, `js/mobile/mobile.js`, `js/cases.js`, `site.webmanifest`.

**Read-only folders:** `F:\Olive & Ember` and `F:\Agency-site` were only served to record. `F:\Dermae` and
`F:\Kings-Garden` were not used. No file in any of them changed.
