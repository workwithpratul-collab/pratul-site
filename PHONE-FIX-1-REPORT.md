# Phone fix, round 1: report

All 8 items are done, each in its own commit (item 1 has two), and everything is pushed to `main`.
Every change is phone-only. Desktop was checked at 1440×900 before and after, and nothing changed
(details at the end).

Screenshots of every item at 360×780, 390×844 and 430×932 are in `references/phone-fix-1/<size>/`
(not committed, like earlier rounds).

| # | Commit | What |
|---|---|---|
| 1 | `745c916`, `c5a8c02` | Scroll never gets stuck |
| 2 | `b88dfb3` | "move" looks the same before and after the live summit |
| 3 | `811e3ea` | No dark patch behind the words |
| 4 | `0e8362d` | Hero buttons in one row |
| 5 | `02c537e` | Process as a card stack with a mini trail |
| 6 | `f13c7dc` | About photo in a 4:5 frame |
| 7 | `9bcc635` | "Let's build together" removed |
| 8 | `8172a65` | Contact form, one question at a time |

---

## 1. Scroll gets stuck

**What changed**
- **The vertical section snap is gone.** `css/phone/phone.css` line 791 now says
  `scroll-snap-type: none`. The `scroll-snap-align` rules on the hero and sections are removed.
  I kept `scroll-padding-top: 0` from that line, so links like "Explore my work" still land at the
  section's top. The sideways snap inside the card rows is unchanged.
- **A second cause, found while testing.** A vertical swipe that started on a **service card** did not
  scroll the page at all.
  - Why: the sideways card row (`overflow-x: auto`) could also scroll up and down by about 12–18 px.
    Its cards wait 18 px lower before their "rise in", and the ones off to the side never rise.
  - So a swipe starting on a card scrolled that little row instead of the page, and the browser kept
    the whole gesture on the row. To the thumb, that feels like the page is stuck.
  - Fix: `overflow-y: hidden` on the sideways rows (`phone.css` line 496). They now scroll sideways
    only.

**Other things I checked that could fight the scroll** (none needed a change)
- **The loader:** it is a fixed layer with `pointer-events: none` and is hidden after 1.5 s. It never
  sets overflow on the page.
- **Trail and menu:** `overflow: hidden` on `<html>` is only there while a Trail is open, and it is
  removed on close. The menu never locks the page.
- **`touch-action: none`:** only on the open Trail viewer.
- **JavaScript:** no phone script calls `scrollTo` while you scroll. It is only called on taps (the
  altitude meter, "back to top", the form's step change).

**How I tested it**
- Touch drags from points spread across the screen: home top → bottom → top, then the same after
  opening and closing a Trail, after opening and closing the menu, and on the case study page.
- Results:
  - Every drag moved the page.
  - Zero pull-back.
  - No leftover `overflow: hidden` or snap after anything closed.
  - The service row still swipes sideways.
  - Before the fix, a drag starting on a service card moved the page 0 px. After, it moves normally.

**One honest limit:** headless Chrome can't reproduce Android's snap pull-back. The same test passes on
the old code too. So the snap removal rests on your report from the real phone. The card-row trap I
could reproduce, and it is fixed. Please try a fling on your Android phone to confirm.

## 2. "move" half cut, then changing

**Why it happened.** There were two causes.
1. The still picture's stand-in "move" faded out along a straight line. The 3D one is cut by the
   actual peaks.
2. The live scene started with a 3.2 s camera glide from further down the slope. In those first
   seconds the range stood higher and cut "move" in half, then it slid into place. The still picture
   shows the glide's final shot, so the picture visibly jumped when the live scene took over.

**What changed**
- **A mask of the range's outline,** `assets/mobile/summit-range-mask.webp` (3.7 KB).
  - I rendered it once from the same phone 3D scene that made `summit-still.webp`. It is opaque where
    the sky lies behind the range, at the same 4.2 km distance that `heroword.js` uses.
  - It is laid over the HTML "move" exactly where the still picture lies
    (`phone.css` lines 131–151).
  - It is pure CSS: `.hero__inner` is a size container (line 98), so `cqw`/`cqh` give the hero's size
    and the picture's "cover" box can be worked out. It is right from the first paint, on any phone
    size, without waiting for a script.
  - `js/device.js` (lines 105 and 113) preloads the mask next to the still picture, with
    `crossorigin`, because CSS masks are fetched that way.
- **The live scene starts on the still picture's shot.** There is no glide any more
  (`js/phone/summit3d.js` line 111). The snow, light motes, flag and trekker still move.
- **The hand-over:** the HTML "move" stays on top until the live scene has fully faded in (0.9 s).
  Then it fades away over the 3D "move", which is in the same place
  (`phone.css` line 151).

**Result**
- The live scene's first frame is **0.00%** different from the still picture.
- Once settled, the difference is about 5%: the trekker breathing, the flag and the snow.
- "move" is identical throughout. Weak phones (still picture only) show the same cut "move" as
  everyone else.

## 3. No dark patch behind "move"

- **The HTML shade:** the radial dusk behind the headline is removed (`phone.css` line 154). The fades
  under the top bar and behind the buttons stay.
- **The 3D shade:** the 3D "move" also painted its own dark pool and a left-side shade into the sky.
  - `js/world/heroword.js` (lines 42 and 136) gets a `shade` option. Its default is "on", so desktop is
    unchanged.
  - The phone summit passes `shade: false` (`summit3d.js` line 93).
- **What still sits behind the words:** only the soft text-shadow on the small lines, which was already
  there. "move" has none.

## 4. Hero buttons: one thumb-friendly row

- **The row** (`phone.css` lines 160–175): a wide amber "Explore my work ↗" fills it, and a round 52 px
  ▶ sits to its right, outlined like the old showreel pill. The row sits 20 px above the bottom safe
  area.
- **The ▶ button's name:** its words are hidden from the eye, and `js/phone/phone.js` line 75 gives it
  `aria-label="Watch showreel"`.
- **Same actions as before:** it is the same `<a href="#work">` and the same `data-showreel` button.

## 5. Process: a card stack with a mini trail

New file `js/phone/steps.js` (160 lines). It replaces the old row of cards and its dots
(`js/phone/sections.js` lines 12 and 18). The styles are in `phone.css` lines 526–583.

**The stack**
- All 5 cards sit in one spot. Each knows its depth (`--d`), and CSS turns that into the offset (11 px
  per card) and the size (5% smaller per card).
- Moving on just changes the number. The top card slides away to the left, and the next comes forward.
- The cards behind show only their edges, never their words.

**Ways to move**
- **Swipe:** follows your finger with a slight tilt. It moves on past 56 px or with a quick flick.
- **Arrow buttons** under the stack. They are disabled at the ends.
- **Keyboard:** ← and →, plus Home and End.
- Past the first or last card, it gives a little, then settles back.

**Scrolling still works.** The stack has `touch-action: pan-y`, so an up or down thumb still scrolls
the page. Tested: an up-drag on the stack scrolled the page 358 px, and the step stayed the same.

**The mini trail:** 5 camps numbered 1–5, climbing to the right. An amber dot glides to the current
camp, and the trail and the camps up to it fill amber.

**Accessibility**
- Only the top card can be read or reached. The others are marked `inert` and `aria-hidden`.
- Each change is announced, for example "Step 2 of 5: Explore. …".

**Reduce motion:** no sliding. The cards and the dot just switch.

## 6. About photo: more of you

- **The frame:** 4:5 instead of 16:10.5, positioned at 50% 62% (`phone.css` lines 608–611).
- **What shows:** the photo itself is 3:4, so almost all of it shows: the sunset sky above, and you from
  head to boots.
- **Same file:** `about-photo-520/760.webp`. The photo itself is not changed.

## 7. Contact: "Let's build together" removed

- **The line:** removed from `index.html` (it was line 1014).
- **The spacing:** its gap was its own `margin-bottom`, so nothing is left behind.
- **Desktop:** it was already hidden on desktop (`m-only`).

## 8. Contact form: one question at a time

New file `js/phone/askform.js` (279 lines), started from `js/phone/phone.js` line 93. The styles are in
`phone.css` lines 628–700.

**The steps**
- "Have a project in mind?" stays as the heading, with its line under it.
- Then the questions, one at a time:
  1. "First, what's your name?"
  2. "What's your business called, and what does it do?"
  3. "What do you need?" with four tappable choices
  4. "Tell me a little more." (optional)
  5. "How should I reach you?" with email or WhatsApp
  6. a summary with "Edit" links, and "Send message"
- There is no budget question.
- A thin amber line on top fills as you go.

**Moving between steps**
- "Back" and "Next". On the optional step, "Next" reads "Skip" while the field is empty.
- Enter on the keyboard moves on. In the message box, Enter still makes a new line.
- Answers stay when you go back, or when you jump to a step with "Edit" and come forward again.
- Each new question slides in lightly (0.36 s), from the side you're heading to. There is no slide
  under reduce motion.

**Sending: the same as before**
- The same `<form>`, the same `FORMSPREE_ENDPOINT` placeholder, the same `fetch` call.
- The same "not switched on yet", "Sending…", success and error messages.
- The form's own `name`, `email` and `message` fields are moved into the steps, so their names, ids
  and autofill are unchanged.
- New fields: `business`, `whatsapp`, and `need` as four choices.
- Tested with a stand-in endpoint. The form posts exactly `name, business, need, message, email,
  whatsapp`. The old phone menu and the desktop chips are switched off, so they are never sent.
- Both outcomes show the original messages: the success panel (with focus moved to it), and the error
  line.

**Accessibility**
- Each question is the real `<label>` or `<legend>` of its field, with a hidden "Question 2 of 5"
  for screen readers.
- The focus moves to each new question: its field, so the keyboard stays up, or the summary's heading.
- Errors appear under the question (`role="alert"`, so they are announced), and the field is marked
  `aria-invalid`.
- The thumb bar still hides while the keyboard is up. Tested: it stays hidden while typing.

**Checks on each answer**
- Name: required.
- Business: required.
- What you need: one choice required ("Not sure yet" is there for anyone unsure).
- A little more: optional.
- How to reach you: at least one of the two.
  - The email uses the same check as before.
  - The WhatsApp number: digits, with spaces, dashes, brackets or a leading +, 8–15 digits in all.

---

## Choices I made on my own

1. **Item 1, an extra fix:** besides removing the snap, I fixed the service-card trap. It was the only
   other thing I found that stopped the scroll.
2. **Item 1, anchor jumps:** I kept `scroll-padding-top: 0`, which sat on the same line as the snap, so
   anchor jumps land where they did before.
3. **Item 2, the glide:** I removed the camera's 3.2 s glide on phones. It was the cause of the visible
   change. The live summit now opens on its final shot.
4. **Item 2, the "move" approach:** I used a mask that matches the peaks rather than baking "move" into
   the picture. A baked word would sit in the wrong place on phones with a different shape than
   390×844. The mask follows the HTML word, which the 3D word also follows.
5. **Item 3, a shared file:** I touched `js/world/heroword.js`, a shared file. The 3D "move" drew its
   own dark pool behind the word, and that is part of the dark patch. The new `shade` option defaults
   to the old behaviour, so desktop draws exactly as before (see the checks below).
6. **Item 8, "Online shop":** the choice is named "Online shop", as in your brief. The service cards
   still say "Online store", and tapping one ticks "Online shop" in the form.
7. **Item 8, new wording.** Text I had to write, because the brief didn't give it:
   - The hint "Your email or your WhatsApp number: either is fine."
   - "Edit", and the summary heading "Here's what you told me".
   - The labels "Email" and "WhatsApp number".
   - Plain placeholders: "Your business, and what it does", "With your country code".
   - New error lines for the business, the choice and the number.
   - The name and email errors and all sending messages are the old ones, word for word.
8. **Item 8, the success message** still says "reply to the email you gave", even if only WhatsApp was
   given, because you asked for the same messages. You may want to reword it.
9. **Item 8, the message box:** it was required before (10+ characters). It is optional now, as the
   brief says.
10. **Item 8, "Next" on choices:** tapping a choice doesn't jump ahead by itself. You press Next. That
    is calmer, and safer for screen readers.
11. **Item 5, camps:** the trail's camps are a picture, not buttons. You move with a swipe, the arrows
    or the keys.

## If the summit scene ever changes

The still picture and its mask must be re-rendered together, from the same frame.
- How: render the phone summit with `createPhoneSummit({ still: true })`, which now also returns
  `scene` and `camera`. Then draw a flat colour at 4.2 km with depth testing, and keep the pixels
  where it shows.
- The script I used was a throwaway in my scratchpad. Ask me and I'll redo it.

---

## Checks at the end

- **Console:** zero errors and zero warnings, on the phone pages at all three sizes (home with live and
  still summit, the form walk, reduce motion) and on the case study page.
- **Desktop at 1440×900**, before and after (`references/phone-fix-1/desktop-before/` and
  `desktop-after/`):

| Screenshot | Pixels different |
|---|---|
| Services, Work, Process, About, Testimonial, Contact, Footer | 0.00% |
| Case study top, middle, footer | 0.00% |
| Film opening (live 3D) | 0.30% (falling snow, motion) |
| Summit hero (live 3D) | 0.79% (snow, flag, trekker breathing, clouds) |

- **Style dump** (every element's computed style and layout), with the element numbering set aside,
  differs in only three places:
  - the scroll hint's pulse and the drifting mists, which animate on their own, as in earlier rounds;
  - the removed eyebrow, which was `display: none` on desktop.
- **Files:** desktop loads exactly the same stylesheets and scripts as before.
