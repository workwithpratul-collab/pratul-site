# Content

- `site-copy.md`: the site's words (headlines, story, services).
- `projects.json`: **the one list of projects for the whole site.** The desktop Work section, the phone
  Trails, the case study page and the film's three camps are all made from it.

## How the projects list works

Each project in `projects.json` has:

| Field | What it's for |
|---|---|
| `id` | Its short name in addresses: the case study chapter is `case-studies/#id`. |
| `order` | Where it comes, everywhere (1 first). |
| `hidden` | `true` keeps it off the site completely (it waits in the list until it's ready). |
| `name` | Its name, as shown everywhere. |
| `tag.trail` | Its honest label in the film camps and the phone Trails (e.g. "Client project"). |
| `tag.work` | Its honest label in the Work section and on the case study page. |
| `kind.work` / `kind.case` / `kind.camp` | The short line before the label (e.g. "Gym"). Empty = no line. |
| `hook` | One line about it (the phone Work cards and the Trails). `trailHook` overrides it for the Trails. |
| `pitch` | The longer line beside it in the desktop Work section. |
| `filters` | Which phone Work filter chips show it: `websites`, `stores`, `experiences`. |
| `featured.home` / `featured.trails` | Shown in the Work section / in the phone Trails. |
| `featured.filmCamp` | `lake`, `hut` or `sign`: the film camp that plays it (or `null`). Each camp needs exactly one project. |
| `campA11y` | What screen readers hear after its name at a film camp, e.g. "a client project". |
| `live` | Its live address, or `null` if it isn't live (then no "Visit site" button anywhere). |
| `lighthouse` | Real Lighthouse scores, or `null`. Never put in example numbers. |
| `media` | Its pictures and recordings (see below). |
| `testimonial` | A real client's words, or `null`. Never invent one. |
| `caseStudy` | The chapter on the case study page: the people, what the site had to do, what I built, recordings, three key decisions, the honest line and its links. |

## How to add a project

1. **Add one entry** to `content/projects.json` (copy an existing one and change it). Give it the next
   `order`, and set `"hidden": false` when it's ready to show.
2. **Add its files** (same sizes and formats as the others, so they look and load the same):
   - `assets/work/frames/ID-720.webp` and `ID-1200.webp`: its first screen at 1440 x 900, scaled to 720 x 450 and 1200 x 750.
   - `assets/mobile/trail-ID.webp`: a 160 x 160 square for its Trails bubble.
   - `recordings/cases/ID.mp4`, `ID.webm`, `ID-poster.webp`: the case study recording (1280 x 800, about 14 s).
   - `recordings/trails/ID-laptop.mp4`, `.webm`, `-poster.webp`: the same recording at 960 x 600, for phones.
   - `recordings/phone/ID.mp4`, `.webm`, `-poster.webp`: a phone recording at 390 x 844, about 13 s.
     (Not phone-friendly? Leave `media.phone` as `null`: its Trail shows the laptop with "Best viewed on a laptop".)
   - Only if it plays at a film camp: `recordings/hd/ID.mp4` (1600 x 770, about 27 s).
   Write the file names (without the endings) into its `media` fields, as the other projects do.
3. **Run one command** from the project folder:

   ```
   node tools/build-projects.mjs
   ```

   It rewrites the project parts of `index.html`, `case-studies/index.html` and `js/world/journey.js`
   (only between their `projects:` marker comments) and tells you if any file is missing.

To show a hidden project later (like the Shopify store): set `"hidden": false`, add its files, run the command.

## Your contact details (one file: `content/contact.json`)

Your Formspree form, email, WhatsApp number, booking link and social links all go in
`content/contact.json`. Fill in what you have (leave the rest as `""`), then run:

```
node tools/set-contact.mjs
```

| Field | What to write | Example |
|---|---|---|
| `formspreeEndpoint` | your Formspree form's ID, or its whole address | `xyzabcd` or `https://formspree.io/f/xyzabcd` |
| `email` | your email address | `talk@pratul.dev` |
| `whatsappNumber` | digits only, with the country code | `919876543210` |
| `bookingLink` | your booking page | `https://cal.com/...` |
| `linkedinUrl`, `instagramUrl` | your profiles' full addresses | `https://www.linkedin.com/in/...` |

It writes each one into every place the site needs it (the links on every page, the contact form in
`index.html`, and the phone's WhatsApp button in `js/phone/nav.js`). Anything left empty stays a placeholder: its links
open the contact form with a short note, and the form says plainly that it isn't switched on yet. You can
run it again whenever something changes.

The contact form already has quiet spam protection (`js/pages/form-guard.js`): a hidden "_gotcha" field
that only bots fill in (Formspree drops those too) and a minimum time before "Send". No captcha.

## Publishing (Cloudflare Pages): `node tools/build-dist.mjs`

The project folder holds much more than the site (reference pictures, notes, test screenshots, tools,
full-size originals, old recordings). `tools/build-dist.mjs` copies **only the files the live site uses**
into `dist/`, and that folder is what goes online:

```
node tools/build-dist.mjs
```

In Cloudflare Pages, set:

| Setting | Value |
|---|---|
| Build command | `node tools/build-dist.mjs` |
| Build output directory | `dist` |

It starts at the pages, follows every file they use, checks that nothing they use is missing (the build
stops and says which file if so), and lists everything it left out. It also writes `dist/_headers` (the
security settings, from `_headers.template`). `dist/` is never committed (it's in `.gitignore`) and is
rebuilt from scratch each time. Nothing outside `dist/` is changed.

**One rule that comes with it:** pictures, fonts, 3D files and videos (`assets/`, `recordings/`) are kept by
visitors' browsers for a year (`_headers.template`), which makes return visits fast. So when you replace
one, give the new file a **new name** (e.g. `summit-still-2.webp`) and point the page at it; a file changed
under the same name could keep showing the old version for a year. Pages, CSS and JS are checked on every
visit, so edits to those show up straight away.

`_headers.template` also holds the security settings, including the Content Security Policy (the list of
what the pages may load). If you ever add something from another website (a font, a script, an embed), it
must be added there too, or the browser will block it. `_redirects` holds the www → pratul.dev redirect,
switched off until launch.
