// build-projects.mjs: writes every project on the site from ONE list, content/projects.json.
//
//   node tools/build-projects.mjs
//
// Why a script (and not JavaScript in the browser)? The projects stay real HTML inside the pages, so
// Google reads them and nothing pops in after the page loads. First it checks the list (the same check as
// tools/check-projects.mjs) and stops, changing nothing, if something is missing. Then it writes:
//   index.html                 the film's camp labels, the Work cards and ridge, its counter, and the data the
//                              phone Trails read (a small JSON block)
//   case-studies/index.html    the filter pills with their counts, and a card for every project
//   case-studies/<id>/         a whole page for every project (tools/lib/case-pages.mjs is its template).
//                              A project that's removed or hidden loses its page.
//   js/world/journey.js        which recording plays on each camp's screen in the film
//   sitemap.xml                every page, with the day it last changed
// In pages written by hand, only the parts between marker comments are rewritten, like this:
//
//   <!-- projects:work-cards (made by tools/build-projects.mjs from content/projects.json: don't edit by hand) -->
//   ...made here...
//   <!-- /projects:work-cards -->
//
// A project with "hidden": true is left out everywhere. See content/README.md for how to add one.

import fs from 'node:fs';
import path from 'node:path';
import { root, read, exists, siteUrl, loadProjects, esc, attr, two, indent, json } from './lib/projects.mjs';
import { overviewCard, filterPills, projectPage, GENERATED } from './lib/case-pages.mjs';
import { checkProjects } from './check-projects.mjs';

const problems = checkProjects();
if (problems.length) {
  console.error(`Nothing was changed. First, ${problems.length} thing${problems.length > 1 ? 's' : ''} to fix in content/projects.json or its files:\n\n  - ${problems.join('\n  - ')}\n`);
  process.exit(1);
}

// Only write a file when something in it really changed (so "last changed" dates stay true).
const changed = [];
const write = (f, s) => {
  if (exists(f) && read(f) === s) return;
  fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
  fs.writeFileSync(path.join(root, f), s);
  changed.push(f);
};

const { all, shown: projects } = loadProjects();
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
// "Mediterranean restaurant <span class="honest">Concept</span>" (the kind is left out when empty)
const kindAndTag = (kind, tag) => `${kind ? `${esc(kind)} ` : ''}<span class="honest">${esc(tag)}</span>`;

// What a project's picture shows ("media.alt" in the list).
const frameAlt = (p) => attr(p.media.alt ? `${p.name}: ${p.media.alt}` : `The first screen of the ${p.name} website`);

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
// ---------- index.html: the film's camp labels ----------
function campLabels() {
  return CAMP_PLACES.map(({ spot, id }) => {
    const p = projects.find((q) => q.featured.filmCamp === spot);
    if (!p) throw new Error(`No project is set to the film's ${spot} camp (featured.filmCamp: "${spot}")`);
    return `<div class="camp-ui" data-camp="${id}">
  <a class="camp-ui__hit" href="case-studies/${p.id}/" hidden><span class="visually-hidden">${esc(p.name)}, ${esc(p.campA11y)}: view project</span></a>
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
  <a class="wcard__link" href="case-studies/${p.id}/">
    <span class="wcard__media"><img src="assets/work/frames/${p.media.frame}-720.webp" width="720" height="450" loading="lazy" decoding="async" alt="${frameAlt(p)}"><span class="wcard__go" aria-hidden="true"><svg class="i"><use href="#i-ne"/></svg></span></span>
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
  <a class="frame" href="case-studies/${p.id}/" tabindex="-1" aria-hidden="true">
    <span class="frame__bar"><i></i><i></i><i></i></span>
    <img class="frame__shot" src="assets/work/frames/${p.media.frame}-720.webp" srcset="assets/work/frames/${p.media.frame}-720.webp 720w, assets/work/frames/${p.media.frame}-1200.webp 1200w" sizes="(min-width: 900px) 640px, 84vw" width="1200" height="750" loading="lazy" decoding="async" alt="${frameAlt(p)}">
  </a>
  <div class="slide__body">
    <p class="slide__kind">${kindAndTag(p.kind.work, p.tag.work)}</p>
    <h3 class="slide__name">${esc(p.name)}</h3>
    <p class="slide__text">${esc(p.pitch)}</p>
    <a class="btn-link" href="case-studies/${p.id}/">View case study<span class="visually-hidden">: ${esc(p.name)}</span><svg class="i" aria-hidden="true"><use href="#i-ne"/></svg></a>
  </div>
</article>`).join('\n');
}

// ---------- The data the phone Trails read ----------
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
  return `<script type="application/json" id="projects-data">${json({ trails: list })}</script>`;
}

// ---------- The projects' own pages ----------
// The top bar, the icons and the footer are copied from the overview page, so they're only ever edited
// there. One folder further down, "../" becomes "../../", and the overview itself ("./") becomes "../".
function shellFrom(page) {
  const piece = (from, to, what) => {
    const a = page.indexOf(from), b = page.indexOf(to, a);
    if (a < 0 || b < 0) throw new Error(`case-studies/index.html: can't find its ${what}`);
    return page.slice(a, b + to.length);
  };
  const deeper = (html) => html
    .replace(/\b(href|src)="\.\.\//g, '$1="../../')
    .replace(/(srcset="|, )\.\.\//g, '$1../../')
    .replace(/href="\.\/"/g, 'href="../"');
  return {
    motionScript: piece('  <!-- The gentle arrivals', '</script>', 'script for the arrivals'),
    icons: deeper(piece('  <!-- The tab icon', '<!-- /icons -->', 'icons and fonts')),
    top: deeper(piece('  <a class="skip-to-content"', '</header>', 'top bar')).replace(' aria-current="page"', ''),
    footer: deeper(piece('  <footer', '</footer>', 'footer')),
  };
}
// Pages of projects that are gone (or hidden now) are removed. Only pages this script made itself.
function removeOldPages() {
  for (const d of fs.readdirSync(path.join(root, 'case-studies'), { withFileTypes: true })) {
    if (!d.isDirectory() || projects.some((p) => p.id === d.name)) continue;
    const folder = path.join(root, 'case-studies', d.name), page = `case-studies/${d.name}/index.html`;
    if (!exists(page) || !read(page).includes(GENERATED)) continue;
    fs.rmSync(path.join(root, page));
    if (!fs.readdirSync(folder).length) fs.rmdirSync(folder);
    changed.push(`${page} (removed)`);
  }
}

// ---------- sitemap.xml ----------
// The day a page last changed: the date already in the sitemap, unless its file is newer than that.
function sitemap() {
  const site = siteUrl();
  const old = exists('sitemap.xml') ? Object.fromEntries([...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>\s*<lastmod>(.*?)<\/lastmod>/g)].map((m) => [m[1], m[2]])) : {};
  const pages = [['', 'index.html'], ['case-studies/', 'case-studies/index.html'],
    ...projects.map((p) => [`case-studies/${p.id}/`, `case-studies/${p.id}/index.html`]),
    ['privacy.html', 'privacy.html'], ['terms.html', 'terms.html']];
  const day = (file) => { const t = fs.statSync(path.join(root, file)).mtime; return `${t.getFullYear()}-${two(t.getMonth() + 1)}-${two(t.getDate())}`; };
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- The pages Google should know about. Made by the projects script: don't edit by hand. (The 404 page
     isn't listed: it isn't a page anyone should land on from a search.) -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([address, file]) => {
    const loc = site + address, last = old[loc] > day(file) ? old[loc] : day(file);
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${last}</lastmod>\n  </url>`;
  }).join('\n')}
</urlset>
`;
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

const NUMBERS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const OVERVIEW = 'case-studies/index.html';
let cases = read(OVERVIEW);
cases = fill(cases, 'old-addresses', `  <script>
    (function () {
      var id = location.hash.slice(1);
      if (${json(projects.map((p) => p.id))}.indexOf(id) !== -1) location.replace('./' + id + '/' + location.search);
    })();
  </script>`, OVERVIEW);
cases = fill(cases, 'filters', indent(filterPills(projects), 10), OVERVIEW);
cases = fill(cases, 'cards', indent(projects.map(overviewCard).join('\n'), 6), OVERVIEW);
cases = fill(cases, 'count-words', `        <p class="part__big">${NUMBERS[projects.length] || projects.length} very different businesses, one way of working. Each started with a person on the other side of the screen and one feeling the site had to give them: safety, trust, welcome, proof, warmth. The design, the motion and the code are all there to serve that feeling.</p>`, OVERVIEW);
write(OVERVIEW, cases);

const shell = shellFrom(cases);
projects.forEach((p, i) => write(`case-studies/${p.id}/index.html`, projectPage(p, i, projects, shell)));
removeOldPages();

let journey = read('js/world/journey.js');
journey = fillJs(journey, 'camp-videos', campVideos(), 'js/world/journey.js');
write('js/world/journey.js', journey);

write('sitemap.xml', sitemap());

console.log(`Projects: ${projects.length} shown (${all.length - projects.length} hidden). Work: ${n}, Trails: ${trails.length}, camps: ${CAMP_PLACES.length}.`);
console.log(changed.length ? `Updated:\n  ${changed.join('\n  ')}` : 'Everything was already up to date.');
