# Phone polish round: report

All 5 items are done, one commit each, and everything is pushed to `main`.
- **Phone files only:** the one exception is `js/world/heroword.js`, which gets a new option that is off
  by default; only the phone's summit turns it on.
- **Desktop:** checked at 1440×900, unchanged.
- **Screenshots:** every item at 360×780, 390×844, 412×915 and 430×932, in
  `references/phone-polish/<size>/` (not committed).

| # | Commit | What |
|---|---|---|
| 1 | `0a6b443` | "move" is plum on phones, always |
| 2 | `ec901ab` | Trails: overlapping devices and the short recordings again |
| 3 | `6a437b5` | The footer's mountains lie behind the copyright |
| 4 | `3f74680` | Contact: the sky above the trekker |
| 5 | `f59f9d2` | Scroll interactions play once, forward only |

---

## 1. "move" was still amber on a real phone

**The real cause** (I reproduced it on your live GitHub Pages site)
- On phones, "move" is first an HTML word laid over the summit picture. It is the whole word on the
  still picture, and for the first second of the live summit, until the 3D word takes over.
- The shared stylesheet has `.mobile-site .hero__title em { color: var(--m-peach) }`, and `--m-peach` is
  the amber `#f6a04d`.
- My phone rule `html.mobile-site .hero__move` had the same specificity. The shared stylesheet loads
  later, so it won the tie: the HTML word stayed amber, while the 3D word underneath was plum.
- Last round's check missed it. It compared the still with the live summit's first frame, but both show
  the same amber HTML word at that moment.

**The fixes, for all three sources you listed**

- **c) What forced amber (the real cause):** the phone rule now also names `.hero__title`
  (`html.mobile-site .hero__title .hero__move`), so it wins. Nothing else forces amber:
  - The live summit's twin is transparent once the 3D word shows.
  - The "keep the first view fast" commit (`f912e06`) doesn't touch this rule. It stays in `phone.css`,
    which loads before the first paint.
- **b) The 3D word:** `createHeroWord` gets a `watchColor` option. The phone's summit turns it on, so the
  word repaints whenever `--word-color` differs from the colour it was painted with (for example, if the
  phone stylesheet arrived late). Desktop doesn't pass it and paints exactly as before.
- **a) The still picture:** I re-rendered it and its range mask from the current scene. **No word was
  ever baked into the still**: the old file is 0.14% different from a fresh word-free render (falling
  snow), and the old mask 0.01%. Both are replaced with the fresh renders anyway.
  - Why there's no word baked in on purpose: the word stays an HTML twin plus the range mask, so its size
    and place follow every phone's shape. A baked word would sit wrong on any phone shaped differently
    from 390×844.

**The proof**
- How it was measured: "move" is drawn into a hidden canvas with the same font, size and place. The
  screenshot is then read only where that drawing is solid, in the upper half of the letters, above any
  peak.
- Plum is `#241D3A` = `rgb(36, 29, 58)`, counted within ±12. Amber is `rgb(246, 160, 77)`, counted
  within ±30.
- The bottom row of each table samples the still picture on its own, with the words hidden.

**Before, on your live site** (the old code):

| Moment | Size | Letter colour (median) | Plum | Amber |
|---|---|---|---|---|
| Still picture, `phone3d=0` | 390×844 | `rgb(246, 160, 77)` | 0.0% | 99.5% |
| First live frame, `phone3d=1` | 390×844 | `rgb(246, 160, 77)` | 0.0% | 99.5% |
| Still picture, `phone3d=0` | 412×915 | `rgb(246, 160, 77)` | 0.0% | 96.4% |
| First live frame, `phone3d=1` | 412×915 | `rgb(246, 160, 77)` | 0.0% | 96.4% |

**After, 390×844** (4,588 letter pixels):

| Moment | Letter colour (median) | Plum | Amber |
|---|---|---|---|
| Still picture, `phone3d=0` | `rgb(36, 29, 58)` | 97.7% | 0.0% |
| First live frame, `phone3d=1` | `rgb(36, 29, 58)` | 97.8% | 0.1% |
| After the arrival, `phone3d=1` (+4 s) | `rgb(36, 29, 58)` | 92.4% | 0.0% |
| The still picture on its own | `rgb(255, 179, 116)` (sky) | 0.0% | 0.0% |

**After, 412×915** (5,265 letter pixels):

| Moment | Letter colour (median) | Plum | Amber |
|---|---|---|---|
| Still picture, `phone3d=0` | `rgb(36, 29, 58)` | 94.2% | 0.1% |
| First live frame, `phone3d=1` | `rgb(36, 29, 58)` | 94.2% | 0.2% |
| After the arrival, `phone3d=1` (+4 s) | `rgb(36, 29, 58)` | 92.9% | 0.0% |
| The still picture on its own | `rgb(255, 179, 116)` (sky) | 0.0% | 0.0% |

- The few non-plum letter pixels are anti-aliased letter edges and falling snow.
- The still picture on its own has neither plum nor amber where the letters sit, only sky.

**Files:** `css/phone/phone.css`, `js/world/heroword.js` (the option), `js/phone/summit3d.js`,
`assets/mobile/summit-still.webp`, `assets/mobile/summit-range-mask.webp`.

## 2. Trails: the old layout and the short recordings again

**The layout**
- The phone stands in front of the laptop's lower right corner again.
- Both shrink together whenever needed, so the pair always fits whole between the progress lines and ✕
  above and the hook line and "View case study" below.
- Tested at 360, 390, 412 and 430 wide, all four Trails: nothing past the screen, and every screen
  exactly its video's shape, uncropped.

**The recordings**
- The three ~13 s phone recordings (mp4, webm, posters) are restored from `c736a80`, byte for byte:
  DERMAÉ 13.1 s, Olive & Ember 12.9 s, the agency 11.1 s.
- With these, the laptop recording is the longer one in all three, so it leads and the phone loops.

**Kept:** whole-video playback, circle rings, no Visit site, no play button, no nursery background box.

**Played through untouched:** DERMAÉ 14.5 s, Olive & Ember 13.7 s, the agency 14.2 s, then the nursery's
~20 s. The viewer closed itself and all four rings turned grey.

**Files:** `js/phone/trails.js`, `recordings/phone/*`.

## 3. Footer: the mountains behind the copyright

- **The drawing:** pinned to the footer's foot, just above the safe area, 150px tall and softly faded
  (70%), sitting behind the footer's text.
- **The text:** "PRATUL.dev" and "© 2026 · Based in India, working worldwide" rest over its peaks, on a
  layer in front. Cream and lavender on the dark plum peaks stay readable.
- **Below it:** nothing except the safe area.
- **File:** `css/phone/phone.css`.

## 4. Contact: "Have a project in mind?"

**One scene with the footer picture**
- The section's background fades from the dusk where Tools ends down into the picture's own sky colour.
  That colour is the palette's plum with 20% rose, matched to the picture's sampled top edge
  (`rgb(70–115, 60–83, 79–98)`), and a soft rose glow at the lower right echoes its warmer right side.
- The picture's top fade starts from that same colour instead of a darker band, so there's no edge
  anywhere.
- The trekker stays whole below.

**The page around it**
- **After Tools:** 112px of room.
- **The heading:** "Have a project *in mind?*", with "in mind?" in italic amber, set by
  `js/phone/askform.js`, phones only. Large (46–60px) and left-aligned in the page's gutter.

**Before the form opens**
- **The button:** "Yes, let's talk →", one amber pill, 76% of the column, 56px tall.
- **Under it**, small and quiet in lavender: "Takes about a minute · or message me on WhatsApp". The link
  is the thumb bar's own WhatsApp link with its same behaviour while the number isn't set yet; that code
  is now shared from `js/phone/nav.js`.

**The questions, restyled**
- Each question is a big Instrument Serif line (30–38px).
- The fields are underline-only, and the choices are thin outlined pills.
- The amber progress line stays on top.
- A softer 0.5 s fade between questions.
- Back is a quiet text link at the left, Next the amber pill at the right.
- With the keyboard up, the current question, its field and Back / Next are kept in the visible part of
  the screen.

**Unchanged:** the same fields, sending and messages. Tested end to end with a stand-in address: same
posted fields, same success message.

**Files:** `js/phone/askform.js`, `js/phone/nav.js`, `css/phone/phone.css`, `css/phone/phone-later.css`.

## 5. Scroll interactions play once, forward only

- **One screen, many changes, and the Process cards:** they move on only while scrolling down.
  Scrolling back up leaves them at the furthest state reached (the finished website; the furthest card).
  A reload starts fresh.
- **Tested:** after scrolling down to the end and all the way back to the top, the film still shows
  "Speed" with the finished site, and Process still shows "Refine".
- **Process controls:** swipes, arrows and keys still go both ways. Two "Back" taps went to "Explore", a
  small scroll up kept it there, and scrolling down into a new step moved on from the furthest point.
- **Scrolling itself:** never held. Both stay native sticky scrolling.
- **Files:** `js/phone/morph.js`, `js/phone/steps.js`.

---

## Checks

**Scrolling**
- Touch-drag sweeps, top → bottom → top, of the home page (live summit), again after a Trail and after
  the menu, and of the case study page.
- Every drag moved the page, with zero pull-back and no leftover locks.
- After the sweep the scroll interactions had not rewound.

**Console:** zero errors and warnings on phones (all four sizes, all Trails, the form) and on desktop.

**Desktop at 1440×900**
- Every section and the case study page are 0.00% different.
- The live-3D frames differ by 0.01–0.76% (snow, flag, ridge motion, the same range as earlier rounds).
- The style dump differs only in the two things that animate on their own, and the loaded files are
  identical.

**Lighthouse mobile, home page**
- Performance 71, 72, 72, 71 (last round: 71–72).
- Accessibility, Best Practices and SEO 100. TBT 0 ms, CLS 0, LCP 5.7–5.8 s.
- Report: `references/phone-polish/lighthouse-mobile-home.html`.

## My own choices

1. **Item 1, the still:** it is re-rendered *without* a word baked in (see item 1 for why). The plum word
   on it is the HTML twin, now really plum.
2. **Item 1, the shared file:** `heroword.js` (shared) gets the `watchColor` option, because the phone's
   3D word is drawn there. It is off by default, so desktop is unaffected.
3. **Item 2, sizes:** the laptop is 80% and the phone 38% of the usable width, with the phone standing 40%
   of the laptop's height lower. Both shrink together when the screen is short.
4. **Item 3:** the drawing is 150px tall at 70% opacity, so the peaks sit behind the text without
   fighting it.
5. **Item 4, the sky:** the sky colour is mixed from palette tokens (plum + rose), with no new colour.
   The heading's italic is added by the phone script, so desktop's page is untouched.
6. **Item 4, the form:** Next and Send are at least 58% of the row, at the right, with Back at the left.
   The fade between questions keeps an 8px drift from the side you're heading to.

## Not testable here

Everything was checked in Chrome's device emulation, plus the measurement on your live site. Please look
at "move" on your Android phone once GitHub Pages has published this push (its cache lasts up to 10
minutes).
