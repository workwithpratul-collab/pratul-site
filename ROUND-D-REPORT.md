# Round D report

All six parts are done, except one small item I skipped on purpose (the 3D character, below).
Everything is committed on your computer. **Nothing is pushed.**

## Your pages now

| Page | Address |
|---|---|
| Overview | `/case-studies/` |
| E-commerce plant nursery | `/case-studies/plant-nursery/` |
| Olive & Ember | `/case-studies/olive-ember/` |
| BODYFID | `/case-studies/bodyfid/` |
| Advertising & branding agency | `/case-studies/agency/` |
| DERMAÉ | `/case-studies/dermae/` |

Old addresses still work. The four old addresses (like `/case-studies/kings-garden.html`) and the old `#` links
(like `/case-studies/#bodyfid`) go to the new pages.

## What changed

**1. Contact**
- The form now sends to your Formspree form. It shows a clear thank-you, or a clear error that keeps the
  message and offers your email. The page doesn't reload.
- WhatsApp and Instagram work everywhere. LinkedIn and GitHub links are gone.

**2. Audit fixes**
- Google's information about you now uses Instagram and your current photo.
- Work and case-study pictures have short, real descriptions for people who can't see them.
- The phone headline now arrives about half a second earlier. On a slow 4G phone it's in place before the
  loading picture lifts.
  "Scroll to begin" only exists in the computer version, so the audit tool was most likely testing a narrow
  computer window, not a phone.

**3 and 4. Case studies, on computer and phone**
- A new overview with filters, and a full page for each project. All your old writing is there.
- Phones get their own layout, with the story as a timeline.
- Phone Trails: the nursery now plays laptop and phone, and BODYFID shows Shakti's words. To fit the words,
  the devices are a bit smaller in those two Trails.

**5. Movement**
- Words rise, cards tilt, the filter slides, the story line draws itself, stars fill in, recordings open full
  screen, and a card grows into its page. That last one needs a recent browser; others just open the page.
- With "reduce motion" on, everything is simply there. It's also all readable without JavaScript.

**6. Adding projects**
- One entry, the files, one command: `node tools/build-projects.mjs`. The guide, with a template to copy, is in
  `content/README.md`.
- It checks everything first. If something is missing, it says what and changes nothing.
- I tested this with the guide's own template: hidden, with files missing, complete, then removed. The site
  came back exactly as it was.

## What I tested

- No console errors on the home page, overview, all five project pages, privacy or terms, at computer and
  phone size, using the live security settings.
- Filters, full-screen player (Esc, close, Back button), old links, and the Trails on two phone sizes.
- The form's success and error messages, with a **pretend** Formspree. No real message was sent.
- All this was in Chrome on this PC. I have **not** tested on a real phone, or in Safari or Firefox.

## Skipped, and why

- **Making the 3D character file smaller.** Its pictures are already small. Nearly all its weight is the body
  shape itself, and squeezing that could break the face or the walk. The safe saving was only about 40 KB.

## Good to know

- Olive & Ember, the agency and DERMAÉ live on github.io addresses, so their button says "Visit the live site".
- The booking link is still empty, so "Book a call" opens the contact form.
- If someone scrolls very fast, a few lines may wait to appear until they scroll back to them.

## Small fixes before pushing

- Removed `olive-ember.html` and `dermae.html`: each shared its name with a new folder, which can confuse
  Cloudflare. `_redirects` sends those old addresses on. The build now stops if this ever happens again.
- The terms no longer name GitHub.
- The picture shown when a project's link is shared is now a 1200 x 630 JPG.

## Fix round

1. **Filters.** The closing text no longer jumps over the cards. The grid keeps its height while the cards
   move, then eases to its new height.
2. **Console error.** It came from leaving a case-study page for one without the card animation, like the home
   page. The animation is now called off before leaving. Only the one card you open takes part in it now, so
   nothing is named twice.
3. **Bottom of the case-study pages.** The gap and the orange strip showed when a computer window was made
   narrow; real phones had a milder version. Both now show the heading, the buttons, then the picture with the
   whole crowd, then the links. The home page's phone footer didn't have this problem, so I left it alone.
4. **"Read the case study"** now opens the project. The link only covered part of the card. The pictures
   weren't clickable either, and now they are. Each card is still one link.
5. **"Next, see another project."** On a computer all the cards fit side by side. On tablets and phones it's a
   row to swipe, with the next card peeking in. The dragging code is gone.

Checked on the overview and all five project pages at 1440, 1024, 768 and 390 wide, in Chrome: no console errors.

## Suggestions (not changed)

- `LAUNCH-GUIDE.md` still explains the LinkedIn setting, which isn't used any more.

## Before you push

**On your laptop**
- [ ] Open `case-studies/`. Move the mouse over the cards and try each filter.
- [ ] Open BODYFID. Scroll slowly to the end: all four other projects should fit in the "Next" row.
- [ ] Press "Watch the recording", switch Laptop and Phone, press Esc.
- [ ] Read the story lines on all five pages. I wrote them from your existing text (BODYFID's came from you).
- [ ] On the home page, click a project in Work: it should open that project's page.

**On your phone**
- [ ] Open the overview and swipe the filters.
- [ ] Open a project. Play "Recording" and close it with the Back button.
- [ ] Open the Trails for the nursery and BODYFID. Are the words easy to read?

**After you push**
- [ ] Send yourself one real message with the form, and check it arrives.
- [ ] Open `pratul.dev/case-studies/kings-garden.html`. It should go to the nursery's page.

## Old CSS and JS after an update (fixed for good)

**What went wrong:** returning visitors got the new page with the old, saved styles, so it looked broken.

**The fix:** `node tools/build-dist.mjs` now gives every CSS and JS file a version, made from what's in it, like
`cases.css?v=5d96c7cd4a`. Change the file and its version changes, so browsers see a new address and fetch it.
Files that didn't change stay saved, which keeps return visits fast.

- It covers the pages and every script that loads another script. If a script deep down changes, everything
  that loads it gets a new version too.
- You don't have to do anything. Your own files and Live Server work exactly as before.
- Browsers may now keep CSS and JS for a year. Pages are still checked on every visit.
- If a file is ever mentioned without its version, the build stops and says where.

**Tested:** I changed one line in `css/cases.css`, and only its version changed. A pretend returning visitor then
got the new styles straight away.

## Contacting me on phones

**What was wrong:** tapping "Email me" on a phone only copied the address, so the button seemed to do nothing.

**Now, on phones only** (`js/phone/contact.js`):
- "Email me" in the footer is now **"Send a message"**. On the home page it opens the contact form, ready for the
  visitor's name. On every other page it goes to the home page's contact section.
- **WhatsApp** has its own button beside it.
- **talk@pratul.dev** is written out in the footer and the contact section. Tapping it opens the phone's email app
  with the subject "Website enquiry from pratul.dev".
- The small icon next to the address copies it. Nothing else copies it any more.

Desktop keeps "Email me" exactly as before. The address still comes from `content/contact.json`.

**Tested** in Chrome at 390px (and 320px): the form, email link, copy button and WhatsApp, with no console errors.
Not tested on a real phone.
