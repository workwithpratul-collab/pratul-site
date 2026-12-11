// build-projects.mjs: writes every project on the site from ONE list, content/projects.json.
//
//   node tools/build-projects.mjs
//
// Why a script (and not JavaScript in the browser)? The projects stay real HTML inside the pages, so
// Google reads them and nothing pops in after the page loads. The script only rewrites the parts between
// marker comments, like this:
//
//   <!-- projects:work-cards (made by tools/build-projects.mjs from content/projects.json: don't edit by hand) -->
//   ...made here...
//   <!-- /projects:work-cards -->
//
// Everything outside the markers is left exactly as it is. What it writes:
//   index.html                the film's camp labels, the Work cards (phones), the Work ridge (desktop),
//                             its counter, and the data the phone Trails read (a small JSON block)
//   case-studies/index.html   the list of chapters, every chapter, and the data for the phone "Visit site"
//   js/world/journey.js       which recording plays on each camp's screen in the film
//
// A project with "hidden": true is left out everywhere. See content/README.md for how to add one.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const write = (f, s) => fs.writeFileSync(path.join(root, f), s);

const all = JSON.parse(read('content/projects.json')).projects;
const projects = all.filter((p) => !p.hidden).sort((a, b) => a.order - b.order);
const work = projects.filter((p) => p.featured.home);
const trails = projects.filter((p) => p.featured.trails);

// The three camps along the film's trail, in the order you walk past them. The ids are the places in
// js/world/journey.js (they kept the names of the projects first shown there).
const CAMP_PLACES = [
  { spot: 'lake', id: 'dermae' },
  { spot: 'hut', id: 'kings-garden' },
  { spot: 'sign', id: 'trinetra' },
];

// ---------- Small helpers ----------
// Plain text into HTML: & < > made safe (and " too, for text inside an attribute).
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => esc(s).replace(/"/g, '&quot;');
const two = (n) => String(n).padStart(2, '0');
// "Mediterranean restaurant <span class="honest">Concept</span>" (the kind is left out when empty)
const kindAndTag = (kind, tag) => `${kind ? `${esc(kind)} ` : ''}<span class="honest">${esc(tag)}</span>`;

// Swap what's between <!-- projects:NAME ... --> and <!-- /projects:NAME --> (keeping the markers and
// the indentation of the closing one).
function fill(text, name, body, file) {
  const re = new RegExp(`(<!-- projects:${name} [^>]*-->)([\\s\\S]*?)(\\n([ \\t]*)<!-- /projects:${name} -->)`);
  if (!re.test(text)) throw new Error(`${file}: the markers for "${name}" are missing`);
  return text.replace(re, (_, open, __, close) => `${open}\n${body}${close}`);
}
// The same for JavaScript files: // projects:NAME ... // /projects:NAME
function fillJs(text, name, body, file) {
  const re = new RegExp(`(// projects:${name} [^\\n]*\\n)([\\s\\S]*?)(// /projects:${name})`);
  if (!re.test(text)) throw new Error(`${file}: the markers for "${name}" are missing`);
  return text.replace(re, (_, open, __, close) => `${open}${body}${close}`);
}
// (HTML from the list keeps its own inner indentation, re-set to fit where it goes)
const tidy = (html, n) => {
  const lines = html.split('\n');
  const rest = lines.slice(1).filter((l) => l.trim());
  const cut = rest.length ? Math.min(...rest.map((l) => l.match(/^ */)[0].length)) : 0;
  return [lines[0], ...lines.slice(1).map((l) => (l.trim() ? ' '.repeat(n) + l.slice(cut) : l))].join('\n');
};
const indent = (s, n) => s.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n');

// ---------- index.html: the film's camp labels ----------
function campLabels() {
  return CAMP_PLACES.map(({ spot, id }) => {
    const p = projects.find((q) => q.featured.filmCamp === spot);
    if (!p) throw new Error(`No project is set to the film's ${spot} camp (featured.filmCamp: "${spot}")`);
    return `<div class="camp-ui" data-camp="${id}">
  <a class="camp-ui__hit" href="case-studies/#${p.id}" hidden><span class="visually-hidden">${esc(p.name)}, ${esc(p.campA11y)}: view project</span></a>
  <div class="camp-ui__caption" aria-hidden="true">
    <p class="project-label"><span class="project-label__name">${esc(p.name)}</span><span class="project-label__type">${kindAndTag(p.kind.camp, p.tag.camp || p.tag.trail)}</span></p>
    <span class="camp-ui__cta">View project<svg class="i" aria-hidden="true"><use href="#i-ne"/></svg></span>
  </div>
</div>`;
  }).join('\n');
}

// ---------- index.html: the Work cards (phones without the Trails, and the Trails' fallback) ----------
function workCards() {
  return work.map((p) => `<li class="wcard" data-tags="${attr(p.filters)}">
  <a class="wcard__link" href="case-studies/#${p.id}">
    <span class="wcard__media"><img src="assets/work/frames/${p.media.frame}-720.webp" width="720" height="450" loading="lazy" decoding="async" alt=""><span class="wcard__go" aria-hidden="true"><svg class="i"><use href="#i-ne"/></svg></span></span>
    <span class="wcard__body">
      <span class="wcard__name">${esc(p.name)}</span>
      <span class="wcard__kind">${kindAndTag(p.kind.work, p.tag.work)}</span>
      <span class="wcard__text">${esc(p.hook)}</span>
    </span>
  </a>
</li>`).join('\n');
}

// ---------- index.html: the Work ridge (desktop) ----------
function workSlides() {
  return work.map((p, i) => `<article class="slide" data-slug="${p.media.frame}" aria-label="Project ${i + 1} of ${work.length}: ${attr(p.name)}">
  <a class="frame" href="case-studies/#${p.id}" tabindex="-1" aria-hidden="true">
    <span class="frame__bar"><i></i><i></i><i></i></span>
    <img class="frame__shot" src="assets/work/frames/${p.media.frame}-720.webp" srcset="assets/work/frames/${p.media.frame}-720.webp 720w, assets/work/frames/${p.media.frame}-1200.webp 1200w" sizes="(min-width: 900px) 640px, 84vw" width="1200" height="750" loading="lazy" decoding="async" alt="">
  </a>
  <div class="slide__body">
    <p class="slide__kind">${kindAndTag(p.kind.work, p.tag.work)}</p>
    <h3 class="slide__name">${esc(p.name)}</h3>
    <p class="slide__text">${esc(p.pitch)}</p>
    <a class="btn-link" href="case-studies/#${p.id}">View case study<span class="visually-hidden">: ${esc(p.name)}</span><svg class="i" aria-hidden="true"><use href="#i-ne"/></svg></a>
  </div>
</article>`).join('\n');
}

// ---------- The data the phone scripts read (Trails on the home page, "Visit site" on the case studies) ----------
// Kept small: only what those scripts need. ("<" is written as \u003c so the JSON can never end the
// <script> block early.)
function trailsData() {
  const list = trails.map((p) => ({
    id: p.id,
    name: p.name,
    tag: p.tag.trail,
    hook: p.trailHook || p.hook,
    thumb: p.media.thumb,
    laptop: p.media.trailLaptop || null,
    phone: p.media.phone || null,
    quote: p.testimonial ? { text: p.testimonial.text, by: p.testimonial.byTrail } : null,
  }));
  return `<script type="application/json" id="projects-data">${JSON.stringify({ trails: list }).replace(/</g, '\\u003c')}</script>`;
}
function liveData() {
  const live = Object.fromEntries(projects.map((p) => [p.id, p.live || null]));
  return `<script type="application/json" id="projects-data">${JSON.stringify({ live }).replace(/</g, '\\u003c')}</script>`;
}

// ---------- case-studies/index.html: the list of chapters ----------
function caseIndex() {
  return projects.map((p, i) => `<li><a href="#${p.id}"><span class="cases-index__num" aria-hidden="true">${two(i + 1)}</span><span class="cases-index__name">${esc(p.name)}</span><span class="cases-index__kind">${esc(p.kind.case)}</span><span class="honest">${esc(p.tag.work)}</span><svg class="i" aria-hidden="true"><use href="#i-down"/></svg></a></li>`).join('\n');
}

// ---------- case-studies/index.html: one chapter per project ----------
function recording(r, p) {
  const f = `../${r.file}`;
  return `<figure class="recording" data-fade>
  <div class="browser">
    <div class="browser__bar" aria-hidden="true"><span class="browser__dots"><i></i><i></i><i></i></span><span class="browser__url">${esc(r.bar)}</span></div>
    <div class="browser__screen">
      <video class="recording__video" muted loop playsinline preload="none" width="1280" height="800" data-poster="${f}-poster.webp" aria-label="${attr(r.label)}">
        <source data-src="${f}.webm" type="video/webm">
        <source data-src="${f}.mp4" type="video/mp4">
      </video>
    </div>
  </div>
  <figcaption>${esc(r.caption)}</figcaption>
</figure>`;
}
function lighthouseRow(l) {
  if (!l) return '';
  const items = [['Performance', l.performance], ['Accessibility', l.accessibility], ['Best Practices', l.bestPractices], ['SEO', l.seo]];
  return `\n  <p class="chapter__lighthouse"><span class="chapter__lighthouse-label">Lighthouse</span>${items.map(([k, v]) => `<span>${k} <strong>${v}</strong></span>`).join('<span aria-hidden="true"> · </span>')}</p>`;
}
function endLinks(p) {
  const links = p.caseStudy.links || [];
  const a = (l) => `<a class="btn btn--line" href="${attr(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}<span class="visually-hidden">${esc(l.srText || ' (opens in a new tab)')}</span><svg class="i" aria-hidden="true"><use href="#i-ne"/></svg></a>`;
  if (!links.length) return '';
  if (links.length === 1) return `\n  ${a(links[0])}`;
  return `\n  <div class="chapter__links">\n${links.map((l) => `    ${a(l)}`).join('\n')}\n  </div>`;
}
function chapter(p, i) {
  const c = p.caseStudy;
  const num = two(i + 1);
  const recs = c.recordings.map((r) => (r.beforeHtml ? `<div class="beat__words beat__words--after" data-fade>\n  ${r.beforeHtml}\n</div>\n` : '') + recording(r, p)).join('\n');
  const quote = p.testimonial ? `

<!-- The client's own words (also on the home page). -->
<figure class="chapter-quote" data-fade>
  <span class="quote__mark" aria-hidden="true">&ldquo;</span>
  <blockquote class="quote__text"><p>${esc(p.testimonial.text)}</p></blockquote>
  <figcaption class="quote__name">${esc(p.testimonial.byCase)}</figcaption>
</figure>` : '';
  return `<!-- ========== ${num} ${c.heading} ========== -->
<section class="chapter" id="${p.id}" aria-labelledby="${p.id}-title">
  <header class="chapter__open" data-fade>
    <p class="chapter__kicker"><span class="chapter__num">${num}</span>${esc(p.kind.case)}</p>
    <h2 class="chapter__title" id="${p.id}-title">${esc(p.name)}</h2>
    <p class="chapter__tag"><span class="honest">${esc(p.tag.work)}</span></p>
  </header>

  <div class="beat" data-fade>
    <p class="beat__label">The people</p>
    <p class="beat__big">${esc(c.people)}</p>
  </div>

  <div class="beat" data-fade>
    <p class="beat__label">What the site had to do</p>
    <p class="beat__big">${esc(c.goal)}</p>
  </div>

  <div class="beat beat--wide">
    <div class="beat__words" data-fade>
      <p class="beat__label">What I built</p>
      ${tidy(c.builtHtml, 6)}
    </div>
${indent(recs, 4)}
  </div>

  <div class="beat" data-fade>
    <p class="beat__label">Key decisions</p>
    <ol class="decisions" role="list">
${c.decisions.map((d) => `      <li>
        <h3>${esc(d.title)}</h3>
        <p>${esc(d.text)}</p>
      </li>`).join('\n')}
    </ol>
  </div>${indent(quote, 2)}

  <footer class="chapter__end" data-fade>
    <p class="chapter__honest"><span class="honest">${esc(p.tag.work)}</span> ${esc(c.honest)}</p>${indent(lighthouseRow(p.lighthouse) + endLinks(p), 2)}
  </footer>
</section>`;
}

// ---------- js/world/journey.js: the recording on each camp's screen ----------
function campVideos() {
  return CAMP_PLACES.map(({ spot, id }) => {
    const p = projects.find((q) => q.featured.filmCamp === spot);
    return `  '${id}': '${p.media.camp}',   // the ${spot}: ${p.name}\n`;
  }).join('');
}

// ---------- Write it all ----------
const n = work.length;
let home = read('index.html');
home = fill(home, 'camps', indent(campLabels(), 8), 'index.html');
home = fill(home, 'work-cards', indent(workCards(), 10), 'index.html');
home = fill(home, 'work-slides', indent(workSlides(), 10), 'index.html');
home = fill(home, 'work-count', indent(`<p class="ridge__count measure" aria-live="polite"><span data-current>01</span> / ${two(n)}</p>`, 10), 'index.html');
home = fill(home, 'data', indent(trailsData(), 2), 'index.html');
write('index.html', home);

let cases = read('case-studies/index.html');
cases = fill(cases, 'case-index', indent(caseIndex(), 10), 'case-studies/index.html');
cases = fill(cases, 'chapters', indent(projects.map(chapter).join('\n\n'), 4), 'case-studies/index.html');
cases = fill(cases, 'data', indent(liveData(), 2), 'case-studies/index.html');
write('case-studies/index.html', cases);

let journey = read('js/world/journey.js');
journey = fillJs(journey, 'camp-videos', campVideos(), 'js/world/journey.js');
write('js/world/journey.js', journey);

// A last check: every file a project points to must be there (a missing one would be a broken video
// or picture on the live site).
const need = [];
for (const p of projects) {
  if (p.featured.home) need.push(`assets/work/frames/${p.media.frame}-720.webp`, `assets/work/frames/${p.media.frame}-1200.webp`);
  if (p.featured.filmCamp) need.push(p.media.camp);
  if (p.featured.trails) {
    need.push(`assets/mobile/trail-${p.media.thumb}.webp`);
    for (const r of [p.media.trailLaptop, p.media.phone]) if (r) need.push(`recordings/${r}.mp4`, `recordings/${r}.webm`, `recordings/${r}-poster.webp`);
  }
  for (const r of p.caseStudy.recordings) need.push(`${r.file}.mp4`, `${r.file}.webm`, `${r.file}-poster.webp`);
}
const missing = need.filter((f) => !fs.existsSync(path.join(root, f)));
console.log(`Projects: ${projects.length} shown (${all.length - projects.length} hidden). Work: ${n}, Trails: ${trails.length}, camps: ${CAMP_PLACES.length}.`);
if (missing.length) {
  console.error(`Missing files:\n  ${missing.join('\n  ')}`);
  process.exitCode = 1;
} else console.log('Every file the projects need is there. index.html, case-studies/index.html and js/world/journey.js are up to date.');
