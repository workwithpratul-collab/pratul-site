# Final phone round: report

All 9 items are done, each in its own commit, plus one commit that keeps the first view fast. Everything
is pushed to `main`.

**Desktop**
- No file outside `css/phone/`, `js/phone/`, `assets/mobile/` and `recordings/phone/` changed this round.
- Desktop never loads any of those, and the 1440×900 comparison below shows it is unchanged.

**Screenshots**
- Every item at 360×780, 390×844, 412×915 and 430×932, in `references/phone-final/<size>/`
  (26 per size, not committed).
- The desktop sets are in `references/phone-final/desktop-before/` and `desktop-after/`.

| # | Commit | What |
|---|---|---|
| 1 | `a81f7b3` | Hero "move" in deep plum, nearly edge to edge |
| 2 | `23fb906` | No small labels above the headings |
| 3 | `a5f1e5a` | Services as an editorial list |
| 4 | `a46a8c7` | "One screen, many changes" |
| 5 | `2fa28fa` | Trails: whole videos, nothing cut off, circle rings, new phone recordings |
| 6 | `cb5fcd5` | "Visit site" in the case studies |
| 7 | `6827d6e` | Process cards turn with the scroll |
| 8 | `c2d484e` | Contact: one amber "Yes" |
| 9 | `1fad2b5` | The mountain drawing closes the page |
| – | `f912e06` | Keeping the first view as fast as before (see the Lighthouse section) |

---

## 1. Hero "move"

**Colour**
- `#241D3A` is already in your palette as `--dusk`, so "move" uses `var(--dusk)`. No new colour.
- The 3D word reads its colour from the HTML word, so one change covers both the live summit and the
  still picture.

**Size**
- 94% of the screen's width. The type is 38.8vw, because Gloock's "move" is 2.42 em wide.
- It is centred, with 3% either side.
- On short screens it is capped at 19% of the screen's height.

**What stays the same**
- It still stands behind the far range: the outline mask moves with it.
- The live scene's first frame matches the still picture (0.07% different).
- Nothing dark sits behind it.

**File:** `css/phone/phone.css` (the hero words block).

## 2. The small labels

- **Hidden:** every `.eyebrow` on the phone home page. That's "What I can build" and "Selected work";
  "About me" was already hidden.
- **Spacing:** their gap was their own margin, so it goes with them.
- **File:** `css/phone/phone.css`.

## 3. Services: an editorial list

- **The list:** each service is a large Instrument Serif line between thin hairlines, with no boxes and
  no icons. The words come from the old cards.
- **Opening:** each name is a real `<button>` with `aria-expanded`. A tap opens its short description,
  and the panel's height eases open.
  - Only one is open at a time; a second tap closes it.
  - A closed panel is `inert`, so it can't be reached while hidden.
- **Reduce motion:** no easing.
- **Removed:** the old sideways card row, its dots, and their code.
- **Files:** `js/phone/sections.js` (`initServiceList`) and `css/phone/phone.css`.

## 4. "One screen, many changes"

The café before/after slider is gone on phones. In its place, a phone shows the desktop's example
client site ("Aurel", the same site the exploded layers show) being built as you scroll. A small label
under the phone names each change:

| # | Label | What you see |
|---|---|---|
| 1 | Phone-ready | the laptop layout of grey boxes re-arranges into a phone's column |
| 2 | Layout | the grey boxes become the full-colour design |
| 3 | Film | the headline writes itself in, letter by letter |
| 4 | Interaction | the photos fade into place, and "Add" becomes "Added ✓" |
| 5 | Commerce | the page moves up and the booking section slides in; the 12th is picked |
| 6 | Code | a flip to the code behind it, and back |
| 7 | Speed | a score counts up to 100, then the phone rests on the finished site |

**How the scroll drives it**
- The phone is `position: sticky` inside a box 1.5 screens taller than itself.
- That's the browser's own scrolling: no script ever holds or slows the page, and a fast fling simply
  passes through.
- Each frame turns the scroll position into one number, and only transforms and opacity change (plus
  the score's digits). Scrolling back plays it in reverse.

**Pictures**
- Three small webp crops of your project images, about 27 KB in total, loaded lazily.
- The crops avoid the words baked into those screenshots.
- Files: `assets/mobile/morph-hero.webp`, `morph-plant.webp` and `morph-drop.webp`.

**Reduce motion:** the finished website, with the list of the seven changes under it.

**Files:** `js/phone/morph.js` (new) and `js/phone/sections.js` (which places its box). The styles are
in `css/phone/phone.css` (the frame and the box) and `css/phone/phone-later.css` (the little website).

## 5. Work: Trails

**Rings:** a simple circle, amber fading into lavender. Watched ones still turn soft grey.

**Why it was cut off: one cause**
- The viewer is a CSS grid with no column set. Its one column grew to its widest child's minimum width,
  the "View case study + Visit site" button row (about 352px).
- On a 360px screen, the bars, the ✕ and the phone frame spilled 30px past the edge.
- Fix: `grid-template-columns: minmax(0, 1fr)`.
- The viewer also now keeps inside the safe areas on all four sides.

**Removed:** Visit site, the play button, and the plant nursery's blurred image box. Its picture file is
deleted too. The plant nursery keeps its laptop, "Best viewed on a laptop" and Akash's quote.

**Whole videos**
- **The lead video:** the longer recording sets each Trail's length: the phone recording for three of
  them, and the laptop recording for the plant nursery. The other video loops beside it.
- **The progress line:** it follows `currentTime / duration`, so it waits while the video loads or
  buffers, and the next Trail starts at the lead video's `ended` event.
- **Opening a Trail:** both videos start from the beginning.
- **Hold to pause:** it pauses the videos and the line.
- **Data saver:** the first tap on the stage plays the videos (no button).
- **Reduce motion:** no moving on; the lead video loops.
- **Preloading:** the next Trail's videos are fetched ahead, their first details at once and in full
  halfway through.

**Frames never cropped**
- `object-fit: contain`, and each device screen takes its video's real shape.
- `js/phone/trails.js` sizes the devices from the stage's real size: the laptop as wide as the screen
  allows, and the phone under it, as big as the remaining height allows.

**New phone recordings** (same file names, in `recordings/phone/`), each a calm, steady scroll through the
whole site at 390×844, with short pauses on key sections:

| Site | Length | mp4 | webm |
|---|---|---|---|
| DERMAÉ (the live site) | 38.2 s | 3.1 MB | 2.2 MB |
| Olive & Ember (served from your folder, read-only) | 26.6 s | 1.2 MB | 1.0 MB |
| Agency: home, services, work (served from your folder, read-only) | 33.6 s | 1.4 MB | 1.2 MB |

**Tested at 360, 390, 412 and 430 wide**
- In all four Trails nothing reaches past the screen, and every screen is exactly its video's shape.
- Let to play through untouched: DERMAÉ 38.5 s, Olive & Ember 26.6 s, the agency 33.6 s, the plant
  nursery about 20 s. Then the viewer closed by itself and all four rings turned grey.

## 6. "Visit site" in the case studies

- **What it is:** a phone-only script (`js/phone/casevisit.js`) adds an amber "Visit site ↗" near the end
  of each chapter, so desktop's page is untouched.
- **The links:** DERMAÉ and the agency use the live links already on the page.
- **Not live yet:** the plant nursery and Olive & Ember get `href="LIVE_LINK" data-placeholder="LIVE_LINK"`
  and stay hidden. Their addresses sit in a small table at the top of `js/phone/casevisit.js`.
- **Duplicates:** where the chapter already had a line button to the same address, that one steps aside on
  phones, so the same link isn't offered twice. That's DERMAÉ's "Visit the live site" and the agency's
  "The agency site". "The hoarding film" stays.

## 7. Process: the cards move with the scroll

- **The scroll:** the card stack (with its mini trail) is sticky in a box 1.8 screens taller than itself.
  - One card turns per 40% of a screen, and the trail dot climbs with it.
  - The last card holds briefly, then the stack scrolls on normally.
  - It is the browser's own scrolling, never held.
- **Swipes, arrows and keys** still work and stay in step. The scroll only sets the card when it enters a
  new step, so a swipe isn't undone by the next small scroll.
- **Screen readers:** changes made by scrolling aren't read out (that would be noisy); swipes and buttons
  still are.
- **Reduce motion:** the cards switch without animation.
- **Files:** `js/phone/steps.js` and `css/phone/phone.css`.

## 8. Contact

- **The paragraph:** hidden on phones.
- **The heading:** "Have a project in mind?" is bigger (46–60px).
- **"Yes":** under it, only one amber "Yes". Tapping it slides the step-by-step form open on "First,
  what's your name?" and moves the focus to the name field.
- **The form itself:** the same questions as before, and it sends the same way. Tested end to end with a
  stand-in address.
- **Placeholder links:** the site's placeholder links (WhatsApp, booking) still open the form too.
- **Files:** `js/phone/askform.js` and `css/phone/phone.css`.

## 9. The mountain drawing closes the page

- **The move:** on phones the drawing (`svg.contact__range`) moves to the very end of the footer, under
  "PRATUL.dev / © 2026 · Based in India, working worldwide", full width.
- **The gap:** its 122px gap above the footer picture is gone. Contact keeps an ordinary 48px at its foot,
  so "Yes" doesn't sit on the picture's edge.
- **Files:** `js/phone/sections.js` (`initClosingRange`) and `css/phone/phone.css`.

---

## Checks

**Scrolling**
- Touch-drag sweeps from points spread across the screen, top → bottom → top, on the home page (live
  summit), again after opening and closing a Trail, after the menu, and on the case study page.
- Every drag moved the page, with zero pull-back and no leftover locks. That includes the two sticky
  stretches, items 4 and 7.

**Console:** zero errors and warnings on phone pages (all four sizes, all Trails, the form, reduce
motion, data saver) and on desktop.

**Desktop at 1440×900**

| Screenshot | Pixels different |
|---|---|
| Services, Process, About, Testimonial, Contact, Footer, all three case study shots | 0.00% |
| Work (live 3D ridge) | 0.01% |
| Film opening (live 3D) | 0.09% |
| Summit hero (live 3D) | 0.30% |

- The live-3D differences are falling snow, the flag and the ridge's motion.
- The style dump differs only in the scroll hint's pulse and the drifting process mist, which animate on
  their own.
- The list of loaded files is byte-identical.

**Lighthouse mobile, home page**

| Version | Runs | Performance | LCP | TBT |
|---|---|---|---|---|
| This round, final | 4 | 72, 71, 71, 72 | 5.6–5.7 s | 0 ms |
| The previous round's code, same machine, same day | 6 | 71, 72, 71, 72, 72, 72 | 5.7 s | 0 ms |

- **Other scores:** Accessibility 100, Best Practices 100, SEO 100. CLS 0.
- **The full report:** `references/phone-final/lighthouse-mobile-home.html`.
- **The honest part: the last report said 73, and today's runs don't reach it.** The same old code scores
  71–72 on this machine today, so the 1-point gap is the machine, not this round. Measured fairly, this
  round is level with the last one and LCP is slightly better.
- **How I kept it level.** The first version of this round cost about 0.1 s of LCP: two new downloads
  started before the first paint. The fix (commit `f912e06`):
  - The styles nothing needs for the first view moved to `css/phone/phone-later.css` (Trail viewer,
    inside of the Services phone, step-by-step form). It loads after the first view, or when first
    needed.
  - `morph.js` also loads after the first view. Its tall box is placed at once, so the page's height
    never changes later.
  - `phone.css` went from 50 KB to 43 KB.
- **One thing I tried and undid:** spreading the setup over several small steps made Lighthouse catch the
  live 3D summit loading inside its window (score 40), so I dropped it.

---

## Choices I made on my own

1. **Item 1:** "move" is centred with 3% margins, so it starts a few pixels left of the other lines. That
   was the only way to reach about 94% width.
2. **Item 3:** the open and close mark is a thin plus that turns into a minus (two hairlines, not an
   icon). The open service's name turns amber.
3. **Item 4, labels:** the labels are my wording, for example "Layout · grey boxes become the design".
   The example site's words come from the desktop layers.
4. **Item 4, timing:** the film starts as the phone reaches the middle of the screen, plays over 1.5
   screens of scrolling, then scrolls on. The phone is about 64% of the screen's height.
5. **Item 5, layout:** the phone now stands *under* the laptop instead of overlapping its corner.
   Overlapping hid part of the laptop's website, and you asked for whole frames.
6. **Item 5, recording lengths.** You asked for "about as long as the laptop recording (25–40 s)", but
   the laptop recordings are 14–20 s. I followed the 25–40 s range, so the laptop video loops beside the
   phone.
   - DERMAÉ's page is 28,000px tall (its opening is a scroll film), so even at 38 s the scroll is
     brisker there than on the others.
7. **Item 5, a video fix:** the first encodes of the new webm files didn't play in Chrome. The screenshots
   they were made from are full-range colour, which Chrome's VP9 decoder rejects. All files are now
   standard TV-range BT.709, and every one is tested to play to its end.
8. **Item 5, "watched":** a Trail now counts as watched once half of its lead video has played, or when
   it played to the end.
9. **Item 5, preloading:** the next Trail's videos are fetched by two hidden players. Whether the browser
   reuses those bytes when the Trail opens depends on its media cache. At worst it's a head start on the
   download.
10. **Item 6:** the agency's "Visit site" goes to the agency site (Trinetra-Demo), not the hoarding film.
11. **Item 8:** the button says exactly "Yes".
12. **Item 9:** Contact keeps a normal 48px at its foot (see item 9).

## Not done or not testable here

- **Real phones:** everything was tested in Chrome's device emulation. Please fling the home page on your
  Android phone, especially through the two sticky stretches (Services and Process).
- **Lighthouse score:** it doesn't reach the old 73 on today's machine; it is level with the previous
  code under the same conditions (see above).
- **Recording script:** the recordings were made with a script in my scratchpad, which isn't kept.
  Ask me if you want them re-recorded later.
