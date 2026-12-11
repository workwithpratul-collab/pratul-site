# Round B finish + 4 extra jobs: report

Written 11 December 2026. Everything is committed (one commit per job) and pushed to origin/main.
No questions were asked; where there was a choice, the safest option is listed under "Choices I made".

| Job | Commit | In one line |
|---|---|---|
| 1. Finish Round B | 46ddb85 | After screenshots, the full 7-size check, Lighthouse: all passed. Pushed. |
| 2. Desktop home speed | 11f04dd | One real fix (the late LCP). Nothing visible changed. Median 85 → 86, worst runs gone. |
| 3. Launch guide | 41a0723 | LAUNCH-GUIDE.md, parts A–I, plus a launch-day checklist |
| 4. Drafts | a59b229 | drafts/faq.md and drafts/terms.md; drafts/ can never ship |
| 5. Housekeeping | c88604e | CLAUDE.md describes the project as it is now |

---

## 1. Round B: finished
Full details are in ROUND-B-AUTO-REPORT.md ("Finishing"). In short:
- **Screenshots** (`references/round-b/after`, now including the privacy page): the only differences from
  `before` are the allowed ones:
  - the footer's Privacy link and halo;
  - the form's privacy line (the contact card grows by one line, so its contents sit 37 px higher);
  - the new page.
  The phone case study is 46 px longer, exactly its footer's new link. Everything else is moving things
  (stars, grass, videos, the turning tool cards).
- **Full check on the dist build with `_headers` (CSP live), all 7 sizes:** 0 CSP violations, 0 failed
  requests, 0 outside requests. The only console lines are the 404 page's intended 404.
  - Film camps all play.
  - The 5 Trails play through at every phone size.
  - The form steps reach the summary.
  - The privacy page and the old case-study addresses work.
- **Lighthouse vs Round A** (Performance / Accessibility / Best Practices / SEO, medians):

| Page | Round A | Round B |
|---|---|---|
| Home, mobile | 93 / 100 / 100 / 100 | **96** / 100 / 100 / 100 |
| Home, desktop | 84 / 97 / 100 / 100 | 81 / **100** / 100 / 100 (5 runs: 71–85, see job 2) |
| Case study, mobile | 95 / 100 / 100 / 100 | **100** / 100 / 100 / 100 |
| Case study, desktop | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| Privacy, mobile / desktop | (new) | 100 / 100 / 100 / 100, both |

- One correction to the earlier plan: un-commenting `_redirects` **won't** redirect www → pratul.dev.
  Cloudflare's documentation says Pages' `_redirects` doesn't support redirects from one domain to
  another. LAUNCH-GUIDE.md B4 uses a Redirect Rule instead, and I left `_redirects` untouched.

## 2. Desktop home speed

### Scores
Measured on the dist build with gzip and `_headers`, the way Cloudflare serves it. The before and after
builds were served side by side and run alternately (14 desktop runs each), plus single-build runs earlier.

| | Before | After |
|---|---|---|
| Desktop performance, median of 14 alternating runs | **85** | **86** |
| Desktop runs where LCP jumped to 2.1–2.2 s (score 71–74) | 6 of 23 | **0 of 24** |
| Desktop best run | 88 (alternating) / 94 (single-build runs) | 88 (alternating) / 96 (single-build runs) |
| Phone performance (3 alternating runs) | 96, 96, 93 | 96, 96, 95 |
| Accessibility / Best practices / SEO | 100 / 100 / 100 | 100 / 100 / 100 |

Honest summary: a small but real gain. It removes the bad runs; the typical score barely moves. What
still holds the desktop score in the mid-80s is blocking time (next section), and I found no safe way to
cut it without changing how the film loads.

### What changed (11f04dd): the late "largest paint"
- **The cause.** The loading screen's snowy painting starts just above the screen and slides in as the film
  loads. Chrome records an element's size the first time it paints. When a busy moment delayed that first
  frame, Chrome first saw the painting already big, about 2 s in, and Lighthouse reported it as the page's
  largest paint (LCP), even though the visitor had seen the whole loading screen since about 0.4–0.6 s.
- **The fix** (inline styles in `index.html`). At 0% the painting's window now overlaps the top of the
  screen by 1px, and that 1px is its fully see-through mask edge. The painting inside moves back by the same
  1px, and the 1px shrinks to 0 by 100%. So Chrome sees the painting as soon as its picture arrives.
- **Proof that nothing visible changed:**
  - The loading screen frozen at 0, 0.4, 5, 20, 50, 80 and 100% at 1366, 1440 and 1920 wide: identical at
    0% and 100%. In between, at most 1–2 levels out of 255 along the soft snow edge, which no eye can see.
  - Frame captures of the first 10 seconds (every 0.5 s, 3 alternating runs each): before vs after differs
    no more than two "before" runs differ from each other (0.01–0.45%, moving stars, grass, trekker).
    Loading timing is the same (live at 0.5–1.0 s in both).
  - It only touches the desktop loading screen; phones never show it.

### Tried and undone
- **Asking for the film's WebGL context earlier** (in site.js, so the graphics process could prepare it
  in parallel). Creating the context turned out to be synchronous anyway: the wait moved into site.js, and
  the total grew from ~360 ms to ~380–430 ms. Reverted, not committed.

### Measured, but no safe change (ideas, for your decision)
Where the desktop's blocking time comes from (traces of 3 loads, every run the same):
1. **~360 ms: starting the 3D context** (`film.js` → three.js `WebGLRenderer`). This is Chrome and the
   graphics driver setting up WebGL (about 80 ms to create it and 170 ms waiting for the driver). It
   can't be moved off the page's main thread without rebuilding the film on an OffscreenCanvas in a
   worker, which is a big change that every part of the film would feel.
2. **~200 ms: the first layout when the page finishes loading.** I measured each section: a full
   relayout costs only ~15 ms once warm, so it's one-off start-up work (fonts, text shaping), not one heavy
   section. `content-visibility: auto` on the sections below the film would skip it, but it changes how
   tall sections are measured before they're shown, and the film's scroll timings depend on those heights.
   Risky for "exactly the same".
3. **~45–50 ms each, a few times: shader checks** (`GetProgramiv`) while the film prepares later zones.
   They're spread out already and add little to the score.
4. **Smaller ideas Lighthouse lists:**
   - about 114 KB of three.js isn't used on the first screen (a custom smaller three.js build: a build
     step, so it's against the project's rules);
   - the 66 KB `favicon-p-192.png` (only the web manifest uses it; it downloads after the page has loaded, so it
    hardly affects the score);
   - render-blocking CSS, estimated at 130 ms (splitting `home.css` so only the first screen's part blocks
     would change when the lower sections get their styles).

## 3. LAUNCH-GUIDE.md (document only)
Numbered, beginner-level steps for Windows + VS Code:
- **A.** Buying pratul.dev and an outreach .com on Cloudflare Registrar.
- **B.** Cloudflare Pages from GitHub (build `node tools/build-dist.mjs`, output `dist`, `NODE_VERSION`
  22), the custom domain, HTTPS, and www → pratul.dev with a Redirect Rule (see job 1).
- **C.** `node tools/set-site-url.mjs https://pratul.dev/`, then commit and push.
- **D.** The old GitHub Pages address forwarding to pratul.dev, from a separate small branch
  `gh-pages-redirect`, so `main` stays as it is.
- **E.** Email. Cloudflare Email Routing *or* Zoho Mail free (my suggestion: Zoho, so replies come from
  hello@pratul.dev and pass the checks). The exact MX, SPF, DKIM and DMARC records and the order to add
  them; Zoho Mail Lite on the outreach domain; why cold outreach stays off pratul.dev; warming up.
- **F.** Auto-renew, transfer lock, DNSSEC, 2FA on GitHub, Cloudflare, Zoho and Gmail, recovery codes.
- **G.** Cloudflare Web Analytics, UptimeRobot, Google Search Console and Bing via DNS, sitemap.
- **H.** Rolling back a bad deploy in Cloudflare Pages (and `git revert`, never force-push).
- **I.** `content/contact.json`, then `node tools/set-contact.mjs`.

No site file was changed for this job. Zoho's server names are the India data centre's (`.in`); the guide
says to copy the exact values Zoho shows.

## 4. Drafts (not on the site)
- `drafts/faq.md`: six short answers in your voice, built only from what the site already says (Process,
  About, Contact). **[CONFIRM]** marks: typical timeline, number of revision rounds, hosting after launch,
  payment for clients abroad.
- `drafts/terms.md`: plain terms of use for a portfolio site (what the site is, content ownership, project
  showcases, no warranties, links, privacy, changes, Indian law, hello@pratul.dev). It opens with "Draft,
  not legal advice; review before publishing." **[CONFIRM]**: client permission for each showcased project,
  and your city/state for the courts.
- `tools/build-dist.mjs` now refuses `drafts/` by name too (it was already outside the folders that ship).
  Checked: dist/ contains nothing from drafts/. Neither file is linked anywhere.

## 5. Housekeeping: CLAUDE.md
Now says:
- the libraries are in `js/vendor/` (pinned versions), and nothing loads from other websites;
- nothing is stored on the visitor's device;
- security headers and the CSP live in `_headers.template`, the build fingerprints inline scripts, and
  new outside origins need a CSP entry;
- `content/projects.json` + `build-projects.mjs`, `content/contact.json` + `set-contact.mjs`, and
  `site-url.txt` + `set-site-url.mjs`;
- `build-dist.mjs` and the "new file name when replacing media" rule;
- `privacy.html`, the form guard, the phone files (`js/phone/`), `drafts/`, and the current `recordings/`
  folders.

## Choices I made (safest option each time)
- **Tested against the dist build, served like Cloudflare** (headers, CSP, gzip), not the project folder:
  that's what goes live.
- **Kept the contact-section shift:** the form's 37 px move is the layout making room for the allowed
  privacy line. Pinning the old position would mean a new layout rule.
- **Job 2: accepted only a change proven invisible** (exact pixel comparison plus alternating frame
  captures), and undid the one that didn't help.
- **www redirect:** wrote the Redirect Rule method into the guide rather than editing `_redirects`
  (job 3 said not to change site files, and the file is harmless as it is).
- **GitHub Pages forwarding:** a separate branch, so `main` is never touched by it.
- **Email:** suggested Zoho over Email Routing, explained both, and said to pick one.
- `.impeccable/config.json` (your change) and the untracked `references/` folders were left as they were,
  not committed.

## Left for you
- Read and approve `drafts/faq.md` and `drafts/terms.md` (fill in the [CONFIRM]s).
- Launch: follow LAUNCH-GUIDE.md A → I.
- From Round B, still your call: the phone summit headline's contrast and the desktop footer labels
  (ROUND-B-AUTO-REPORT.md, "Left for you"); read privacy.html once.
- Desktop speed beyond 86 needs one of the bigger ideas in job 2 (each changes how the film loads), so I
  didn't do any of them.
