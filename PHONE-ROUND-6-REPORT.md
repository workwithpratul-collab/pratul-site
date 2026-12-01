# Phone round 6: report

All 6 items are done, one commit each (plus one follow-up for item 4), and everything is pushed to `main`.
- **Phone files only**, with one exception: `js/world/heroword.js` gets three new options that are off by
  default. Only the phone's summit turns them on. Nothing else outside `css/phone/` and `js/phone/` changed,
  apart from the new picture and video files.
- **Desktop:** checked at 1440×900, unchanged (see Checks).
- **Screenshots:** every item at 360×780, 390×844, 412×915 and 430×932, in `references/phone-round-6/<size>/`
  (not committed).

| # | Commit | What |
|---|---|---|
| 1 | `4eea100` | "move": a sun-lit amber rim and smooth edges |
| 2 | `de241b4` | The portrait footer picture on phones |
| 5 | `2d7a763` | The case study footer matches home, no strip |
| 6 | `9a33204` | The mountains lie behind PRATUL.dev on the case study too |
| 3 | `6a6261f` | Trails: a thin 4.5 px phone bezel |
| 4 | `34bea13`, `f7c712c` | Trails start at once (plus a fix so the preloading never slows the first view) |

---

## 1. Hero "move": a sun-lit rim and smooth edges

**The rim**
- "move" stays deep plum (`--dusk`, #241D3A).
- A thin amber rim (`--amber`, #F6A04D) lies along the top and upper-right edges of the letters, as if the
  sun rising on the right lights them.
- How it's made: the amber layer is the letters, minus a slightly blurred copy of themselves nudged down and
  a little left (away from the sun). What's left is a band about 1.7 px wide that fades inward, and only on
  the edges that face the sun.
- It's a touch stronger towards the right (60% at the left end of the word, 100% at the right), and it never
  spills outside the letters. Not a glow, not an outline all round.

**One painter for both versions**
- New file: `js/phone/moveword.js` paints the word.
- **The still picture** (`phone3d=0`): the HTML "move" stays the real word (for reading and screen readers),
  with its letters turned see-through. A canvas inside it shows the painted word, so the range mask cuts it
  exactly as before.
- **The live 3D summit** (`phone3d=1`): `heroword.js` paints its texture with the same painter. Both always
  match.
- **Sharpness:** both paint at the phone's full pixel ratio, at least 2× and at most 3× (2.625× on a 412-wide,
  2.6 DPR phone). The 3D texture is shrunk smoothly with mipmaps.

**The jagged edges where the mountain cuts "move"**
There were two causes, one in each version.

- **Still picture**
  - The cause: the range mask was a hard yes/no image, one test per pixel, so it showed stair steps once
    scaled up.
  - The fix: it's re-rendered from the scene at 4× and averaged down (anti-aliased). Its edge is then
    feathered by about 1 CSS px.
  - The fade reaches zero right at the range's outline, so the letters melt into the peak.
  - `summit-still.webp` is re-rendered the same way (4×, averaged down), so its range outline is smooth too.
- **Live 3D**
  - The cause: the word was cut by the depth test at 1.5× with antialiasing off.
  - The image mask can't fix this one. At 412×915 the still picture's range sits a few px off the live
    scene's (it was rendered for a 390×844 screen), so it would fade the letters out above the peaks.
  - The fix: the live summit draws the range's outline from its own scene, once per screen size, into a
    small multisampled (anti-aliased) target. The word's shader feathers along it. It matches the live peaks
    exactly on every phone shape.
  - The snow motes are left out of that outline, so they never punch holes in it.

**Checked**
- At 412×915 (2.625×), and at the other three sizes, in both modes: plum letters, an amber rim on the top
  edges, smooth cuts where the peak crosses "o" and "v". Zoomed 3× in the screenshots.
- The live version is a little softer than the still. The whole 3D scene renders at 1.5× on phones (for
  frame rate), which I didn't change.
- No word is baked into the still picture, for the same reason as last round (the HTML word fits every
  phone's shape).

**Files:** `js/phone/moveword.js` (new), `js/phone/phone.js`, `js/phone/summit3d.js`, `js/world/heroword.js`
(options `painter`, `pixelRatio`, `mask`, all off on desktop), `css/phone/phone.css`,
`assets/mobile/summit-still.webp` (17.8 KB, was 18.8), `assets/mobile/summit-range-mask.webp` (3.1 KB).

## 2. New phone footer picture (home and case study)

**The picture**
- The new portrait picture comes in two light versions:
  - `footer-summit-crowd-phone-941.webp` (57 KB)
  - `footer-summit-crowd-phone-640.webp` (34 KB)
  - (both WebP, quality 80; the PNG is 2 MB)
- New file: `js/phone/footer.js` adds a phone `<source>` (`max-width: 600px`) in front of the wide picture,
  on both pages. Desktop keeps its wide picture.
- It's shown **whole**, at its own shape (941 × 1672). The trekker, the summit and every pointing hand are
  in view at 360, 390, 412 and 430 wide; nothing is cropped.

**The fades**
- **The top:** fades in from the colour above. On the case study that's the page colour (`--night`, which
  matches the picture's own top row, rgb 24, 20, 46). On the home page it's Contact's sky.
  - Contact's sky is lighter than the picture's top, so the fade holds that colour over the darkest third
    of the sky, then lets go.
  - Contact's soft rose glow at its lower right carries on into the picture's top, at the same width and
    place across, so there's no line where they meet.
- **The bottom:** the last 20% fades into `--night`, under the arms (the hands stay clear).
- **After it:** "Be the business they look up to.", the buttons and the links follow as before.

**Files:** `js/phone/footer.js` (new), `js/phone/phone.js`, `css/phone/phone.css`, `assets/footer/*phone*`.

## 3. Trails: a thin phone bezel

- **The real cause:** the phone frame's padding was `4.5%`, and a percentage padding is a share of the
  *whole stage's* width, not the phone's. So the bezel was about 17 px.
- **Now:**
  - The bezel is 4.5 px, with the rounded corners kept parallel (22 px outside, 17.5 px inside).
  - The frame's outer width is exactly the same.
  - The screen is 25% wider: 102.5 → 128.6 px at 390 wide, and 93.8 → 117.2 at 360.
  - The screen is exactly the video's shape (0.462), still uncropped (`object-fit: contain`).
- **The frame's height:** the frame is a little taller, because the bigger screen keeps the video's shape.
  Keeping the old height too would have meant black bars beside the video.
- **The laptop:** exactly the same size and place as before, checked to the decimal at all four sizes. (The
  pair keeps the room it had; only on a screen too short for the taller phone would both shrink to fit.)

**Files:** `css/phone/phone-later.css`, `js/phone/trails.js`.

## 4. Trails: videos start at once

**How**
- **One pair of players per Trail**, made once and kept. Before, the viewer had one laptop player and one
  phone player and swapped their sources on every tap, so each switch started loading again. Now tapping
  across moves an already-loaded player onto the screen.
- **Posters:** every player shows its poster (its first frame) from the start, so there's never a blank
  screen.
- **When Work really comes near** (within a screen, and never during the first view): all four Trails'
  posters, and the first Trail's videos.
  - Why "really": the Trail code is loaded by an observer that already fires during the first view, while
    the page below the hero is still being laid out and Work only *looks* near. My first version started the
    downloads there. Lighthouse showed it, and the follow-up commit fixed it.
- **While a Trail plays:** the next and previous Trails' videos download in the background
  (`preload="auto"`).
- **Data saver:** unchanged. Posters only, and a tap starts the videos. Checked: on a 2g connection, no video
  is requested until the tap.

**Lighter files** (same length to the millisecond, same look)

| | Before | After |
|---|---|---|
| Laptop videos in Trails (new `recordings/trails/`, 960×600) | 2.2–2.4 MB each (1280×800) | WebM 0.64–1.51 MB, MP4 0.85–1.28 MB |
| Phone videos (`recordings/phone/`, 390×844, re-encoded in place) | WebM 0.56–0.89 MB, MP4 0.85–2.37 MB | WebM 0.40–0.74 MB, MP4 0.45–0.90 MB |
| Laptop posters | 26–137 KB | 17–68 KB |

- **Settings:** VP9 WebM and H.264 MP4, constrained quality with a bitrate cap per file, a keyframe every
  2 s, no audio track. Every MP4 has its index at the front (faststart; checked).
- **Quality:** SSIM against the originals is 0.94–0.99. For context, the originals' own WebM and MP4 are 0.94
  from each other on the busiest clips (Olive & Ember, the nursery), so the new files are as close to the
  originals as the two original formats are to each other. A frame-by-frame look at text and photos showed
  no visible difference.
- **`recordings/cases/` is untouched.** The desktop case study page plays those files, so re-encoding them
  would have changed desktop. The Trails now use their own copies in `recordings/trails/`.

**Trail start times**
- Measured on Chrome's "Fast 4G" (about 1 MB/s, 165 ms latency), empty cache, 390×844.
- Each time is from the tap until the laptop video is really moving.
- The test opens the first Trail 4 s after reaching Work, taps next every 2.5 s through all four, then taps
  previous once.

| | Before | After |
|---|---|---|
| Open the first Trail | 1026–1041 ms | **125–149 ms** |
| Next → 2 | 67–73 ms | **46–47 ms** |
| Next → 3 | 83–125 ms | **46–47 ms** |
| Next → 4 | 75–102 ms | **55–68 ms** |
| Previous → 3 | 359–427 ms | **44–47 ms** |

- **Quick tapping** (open 1 s after reaching Work, tap every 0.8 s): open 128–153 ms, then 45–72 ms per tap.
- **Target:** under 0.5 s after the first one. Every tap is at most 72 ms, and even the first open is about
  0.15 s.
- **About "before":** in desktop Chrome, "next" was already quick before, because its media cache served what
  the old hidden look-ahead players had fetched. A phone's cache is far less dependable. The new players
  don't need the cache at all.
- **Also fixed by this:** in some earlier runs, Trails sat paused at 0:00 after 2 s. With the new players,
  all 16 Trail views (4 Trails × 4 sizes) played, laptop and phone in sync.
- **Still the same:** auto-advance at the end of each recording, closing after the last Trail, watched rings,
  and instant reopening.

**Files:** `js/phone/trails.js`, `css/phone/phone-later.css`, `recordings/trails/*` (new),
`recordings/phone/*.webm|mp4`.

## 5. Case study footer: the same as home, no strip

- **The cause of the strip:** the footer picture is 4% larger until the footer arrives, then settles into
  place. Only the home page's script ever let it settle. On the case study page it stayed 4% larger and
  spilled 14 px out of its box, under its own fade. That was the strip above "Be the business they look up
  to", and also why the picture seemed not to fade at the bottom.
- **The fix:**
  - `js/phone/footer.js` lets the picture settle on both pages.
  - The picture is clipped to its box, so it can never spill again.
  - The case study's closing section now sinks into the page colour at its foot (phones only). Its glow used
    to stop in a faint line above the picture.
- **The result:** the same picture, top and bottom fades, layout, buttons, Share, links styling and
  mountains as home. Compared side by side at 390.
- **One difference kept on purpose:** the link lists. Home has LinkedIn, Instagram, WhatsApp and Email, but
  those are still placeholders, wired to the home page's contact form. Copying them to the case study page
  would add links that go nowhere there, so each page keeps its own list.

**Files:** `js/phone/footer.js`, `css/phone/phone.css`.

## 6. Case study footer: the mountains behind PRATUL.dev

- **One piece of code:** `js/phone/footer.js` places the small mountain drawing at the footer's foot on both
  pages. The home page's old one-off mover in `sections.js` is removed.
- **The same CSS** as home places it behind "PRATUL.dev" and "© 2026 · Based in India, working worldwide",
  and they stay readable.
- **No copy:** the drawing still lives once, in the home page's Contact section. The case study page borrows
  it from the home page (one request, when the footer comes near; the browser usually has that page already).

**Files:** `js/phone/footer.js`, `js/phone/sections.js`.

---

## Checks

**Screenshots:** `references/phone-round-6/<size>/`, at 360×780, 390×844, 412×915 (2.625×) and 430×932.
- The hero, still and live, full screen and word close-ups.
- Both footers: the picture's top, the closing line, and the end with the mountains.
- All four Trails.

**Console:** zero errors and warnings on phones (every size, both pages, all Trails, tapped through quickly,
data saver) and on desktop.

**Desktop at 1440×900**, before and after this round:
- Every section and the case study page: 0.00% different.
- The live 3D frames differ by 0.12–0.92%. The difference map shows only things that move on their own:
  falling snow, the trekker breathing, the flag, the range with the camera's slow drift.
- "move" itself is unchanged and still amber on desktop.
- The style dump differs only in elements that animate on their own (the scroll hint's pulse, the drifting
  mist), as in earlier rounds.

**Lighthouse mobile, home page**
I ran the old version (the last commit before this round, served on its own) and the new one side by side,
alternating, on the same machine.

| Run | New | Old |
|---|---|---|
| Normal (the trace ends before the live summit is built) | 68, 69 | 69, 70, 70 |
| Normal (the trace catches the live summit being built) | 36–39 | 38–39 |
| `?phone3d=0` (still picture only), 4 runs each | 68, 69, 68, 69 | 69, 69, 68, 68 |

- **Why two clusters:** Lighthouse lands on either one at random, for both versions. The low one is the 3D
  summit being built on the test machine's software graphics. It isn't caused by this round.
- **Other scores:** accessibility, best practices and SEO are 100. CLS is 0 and LCP 6.0–6.2 s in all runs.
- **The cost of this round:** with the still picture, the new version's TBT is 65–100 ms against 50–80 ms.
  That's painting the word at full pixel ratio; the score is unchanged.
- **Compared with last round's 71–72:** today the *old* code scores 69–70 on this machine, so the 1–2 points
  are the day's conditions, not this round.
- **Report:** `references/phone-round-6/lighthouse-mobile-home.html`.

## My own choices

1. **Item 1, rim size:** 1.15% of the font size (1.1–2.4 px), nudged down and 25° left, blur 0.3× its width,
   60% → 100% strength left to right. The blur is kept short because a longer fade turns brown where amber
   meets plum.
2. **Item 1, the live edge:** the live summit makes its own anti-aliased outline of the range instead of using
   the still picture's mask (which sits a few px off on other phone shapes). The feather is 2.2 CSS px wide,
   eased from 0.4 to 0.95, so no hairline of sky shows between the letters and the peak.
3. **Item 2, sizes:** the portrait picture for screens up to 600 px wide. 640w and 941w versions, at
   quality 80.
4. **Item 2, the home page's top fade:** it starts from Contact's sky colour and carries on its rose glow
   (Contact itself is unchanged).
5. **Item 3:** the frame keeps its width, and its height follows the video's shape; the laptop keeps its
   exact size and place.
6. **Item 4, files:** the Trails' laptop videos are new copies (`recordings/trails/`) so desktop's case study
   files stay untouched. 960×600 is still more than the laptop screen shows on a 430-wide, 3× phone.
7. **Item 4, preloading:** neighbours on both sides are preloaded in full. A full pass through the Trails
   downloads 5.6 MB of video (it was 4.2 MB of heavier files, downloaded only partly). Data saver downloads
   nothing until a tap.
8. **Item 5:** each page keeps its own footer links (see item 5).

## Noticed, not changed

At 360 wide, "Back to the summit ↑" wraps onto two lines in the footer, on both pages. It was like this
before this round, and it's outside these six items.

## Not testable here

Everything was checked in Chrome's device emulation, with throttled networks. Please try the Trails and the
hero word on your Android phone once GitHub Pages has published this push (its cache lasts up to 10 minutes).
