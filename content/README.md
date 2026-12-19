# Content

- `site-copy.md`: the site's words (headlines, story, services).
- `projects.json`: **the one list of projects for the whole site.** The desktop Work section, the phone
  Trails, the case studies overview, every project's own page, the film's three camps and `sitemap.xml`
  are all made from it.

## How to add a new project

Three steps: **one entry, the files, one command.** You never edit a web page by hand.

### Step 1: add the files

Pick a short id for the project: small letters and dashes only, like `my-cafe`. Every file uses it. Names
must match exactly, capitals included (your PC doesn't mind `My-Cafe.webp`, the live site does).

| File | What it is | Size |
|---|---|---|
| `assets/work/frames/my-cafe-1200.webp` | a picture of the site's first screen | 1200 x 750 |
| `assets/work/frames/my-cafe-720.webp` | the same picture, smaller | 720 x 450 |
| `assets/work/frames/my-cafe-share.jpg` | the same picture with its top or bottom edge cut off, as a JPG: shown when the page's link is shared | 1200 x 630 |
| `assets/mobile/trail-my-cafe.webp` | the square for its bubble in the phone Trails | 160 x 160 |
| `recordings/cases/my-cafe.mp4` and `.webm` | the laptop recording (about 14 seconds, no sound) | 1280 x 800 |
| `recordings/cases/my-cafe-poster.webp` | that recording's first frame | 1280 x 800 |
| `recordings/trails/my-cafe-laptop.mp4` and `.webm` | the same recording, lighter, for cards and phones | 960 x 600 |
| `recordings/trails/my-cafe-laptop-poster.webp` | its first frame | 960 x 600 |
| `recordings/phone/my-cafe.mp4` and `.webm` | the phone recording (about 13 seconds, no sound) | 390 x 844 |
| `recordings/phone/my-cafe-poster.webp` | its first frame | 390 x 844 |

**No phone recording?** Leave those three out and write `"phone": null`. The site then shows the laptop
alone, never a made-up phone.

### Step 2: add one entry

Copy this into the list in `content/projects.json` (put a comma between entries) and change every word:

```json
{
  "id": "my-cafe",
  "order": 6,
  "hidden": false,
  "name": "My Café",
  "tag": { "trail": "Client project", "work": "Client project" },
  "kind": { "work": "Café", "case": "Café", "camp": "Café" },
  "hook": "One sentence about the site.",
  "pitch": "Two or three lines, shown beside it in the Work section on a laptop.",
  "line": "One short line for its card: what it does for people.",
  "chips": ["First thing", "Second thing", "Third thing"],
  "accent": "#8A5A3C",
  "story": {
    "before": "How things were before the site.",
    "problem": "What got in people's way.",
    "changed": "What the site does about it."
  },
  "filters": "websites",
  "featured": { "home": true, "trails": true, "filmCamp": null },
  "campA11y": "",
  "live": "https://example.com",
  "lighthouse": null,
  "media": {
    "frame": "my-cafe",
    "alt": "what the first screen shows, in a few words",
    "thumb": "my-cafe",
    "camp": null,
    "trailLaptop": "trails/my-cafe-laptop",
    "phone": "phone/my-cafe"
  },
  "testimonial": null,
  "caseStudy": {
    "people": "Who is this site for? Describe one real person.",
    "goal": "What did the site have to do for them?",
    "builtIntroHtml": "One or two sentences about what you built.",
    "builtItemsHtml": [
      "<strong>The first part</strong> does this.",
      "<strong>The second part</strong> does that."
    ],
    "recordings": [
      {
        "file": "recordings/cases/my-cafe",
        "label": "Screen recording of My Café: what happens in it, for screen readers.",
        "caption": "A short line shown under the recording."
      }
    ],
    "decisions": [
      { "title": "First decision.", "text": "Why you chose it." },
      { "title": "Second decision.", "text": "Why you chose it." },
      { "title": "Third decision.", "text": "Why you chose it." }
    ],
    "honest": "One honest line, like: Built for My Café. Or: A concept, not a real business.",
    "links": []
  }
}
```

### Step 3: run one command

From the project folder:

```
node tools/build-projects.mjs
```

It first checks everything. If something is missing it tells you what, in plain words, and changes nothing:
fix it and run it again. (To only check: `node tools/check-projects.mjs`.) Then it makes the project's page,
its cards, the filter counts, "Case study 2 of 6", the "Next" rows and the sitemap.

### Before you push

1. Open `case-studies/` with Live Server: is the new card there, in the right place? Try the filters.
2. Open its page. Read every word once. Press "Visit" and "Watch the recording" (Laptop and Phone).
3. Make the window narrow, or use your phone: is it still easy to read?
4. Look at the Work section on the home page, on a laptop and on a phone.
5. Run `node tools/build-dist.mjs`. It must end without "Stopped".

**To hide a project,** set `"hidden": true` and run the command: it disappears everywhere, page included, but
stays in the list. **To remove it,** delete its entry and run the command. **To move it,** change `order`.
**The text inside quotes:** if you need a " inside the text, write `\"`.

## What each field is for

| Field | What it's for |
|---|---|
| `id` | Its short name in addresses: its page is `case-studies/ID/`. Don't change it once it's online. |
| `order` | Where it comes, everywhere (1 first; the first one gets the wide card). |
| `hidden` | `true` keeps it off the site completely. |
| `name` | Its name, as shown everywhere. |
| `tag.trail` | Its honest label: "Client project", "Concept" or "Pitch demo". `tag.work`: the same for the Work section. |
| `kind.work` / `kind.case` / `kind.camp` | What it is, e.g. "Gym" (Work section / case studies / film camps). |
| `hook` | One line about it (phone Work cards, Trails, Google's description). `trailHook` overrides it for the Trails. |
| `pitch` | The longer line beside it in the desktop Work section. |
| `line` | The short line on its card and at the top of its page. |
| `chips` | Exactly three short features. |
| `accent` | One colour from the project, like `#B8404A`: the soft glow behind its screens. |
| `story` | The three steps: `before`, `problem`, `changed`. Only true things, no made-up results. |
| `filters` | Which filters show it: `websites`, `stores`, `experiences` (several: put a space between). |
| `featured.home` / `featured.trails` | Shown in the Work section / in the phone Trails. |
| `featured.filmCamp` | `lake`, `hut` or `sign`: the film camp that plays it, or `null`. Each camp needs exactly one project, and a film recording in `media.camp` (`recordings/hd/ID.mp4`, 1600 x 770). |
| `campA11y` | Only for a film camp: what screen readers hear after its name, e.g. "a client project". |
| `live` | Its live address, or `null` (then there's no "Visit" button). |
| `lighthouse` | Real Lighthouse scores, or `null`. Never put in example numbers. |
| `media` | Its pictures and recordings (Step 1). `alt` finishes the sentence "My Café on a laptop: ...". |
| `testimonial` | A real client's words, or `null`. `rating` (1 to 5) only if they really gave one. `byCase` and `byTrail` are the name and title. Never invent one. |
| `caseStudy` | The writing on its page. `links`: extra links, if there are any. More than one recording? Mark the main one `"main": true`. |
| `readTime` | Optional, e.g. "3 min read". Left out, it's worked out from the number of words. |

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
| `instagramUrl` | your profile's full address | `https://www.instagram.com/...` |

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
under the same name could keep showing the old version for a year. Pages are checked on every visit, and
the build gives every CSS and JS file a version made from its content (`cases.css?v=1a2b3c4d5e`), so edits to
those show up straight away without any renaming.

`_headers.template` also holds the security settings, including the Content Security Policy (the list of
what the pages may load). If you ever add something from another website (a font, a script, an embed), it
must be added there too, or the browser will block it. `_redirects` holds the www → pratul.dev redirect,
switched off until launch.
