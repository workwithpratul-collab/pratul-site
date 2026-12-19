// build-dist.mjs: copy only the files the live site needs into dist/, ready to publish.
//
//   node tools/build-dist.mjs
//
// (Cloudflare Pages: build command "node tools/build-dist.mjs", build output directory "dist".)
//
// The project folder holds much more than the site: reference pictures, notes, test screenshots,
// tools, full-size originals, old recordings. None of that should be online. So this script:
//   1. ALLOWS only the site's own pages and folders (the lists just below); everything else stays home.
//   2. Starts at the pages and follows every file they use (links, pictures, styles, scripts, and
//      the files those scripts load, even names put together in code like `recordings/${name}.webm`).
//      A file inside the allowed folders that nothing uses is left out too.
//   3. CHECKS the result: every file the pages refer to must be in dist/ (or the build stops), and it
//      lists everything it left out.
// It also writes the security settings (dist/_headers, from _headers.template): the fingerprints of the
// pages' few inline scripts are worked out here, so the Content Security Policy always matches the pages.
// It never changes or deletes anything outside dist/. (A helper you run, like build-projects.mjs: the
// site itself stays plain files, with no build step needed to work on it.)

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const out = path.join(root, 'dist');
const rel = (abs) => path.relative(root, abs).split(path.sep).join('/');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// ---------- 1. The allowlist ----------
// The pages (where the crawl starts), and the other files that live at the top of the site. The case studies
// are found by looking in their folder, so a new project needs no change here: the overview, every project's
// page (case-studies/<id>/index.html), and the two old addresses that forward to one (case-studies/*.html).
const caseStudies = fs.readdirSync(path.join(root, 'case-studies'), { withFileTypes: true })
  .map((d) => (d.isDirectory() ? `case-studies/${d.name}/index.html` : `case-studies/${d.name}`))
  .filter((f) => f.endsWith('.html') && fs.existsSync(path.join(root, f)));
const PAGES = ['index.html', ...caseStudies, 'privacy.html', 'terms.html', '404.html'];
// A page must never share its name with a folder beside it (foo.html next to foo/). Cloudflare Pages serves
// both at the address /foo, so it could show the wrong one, or send the visitor round in circles.
const clashes = PAGES.filter((f) => fs.existsSync(path.join(root, f.replace(/\.html$/, ''))));
if (clashes.length) {
  console.error(`Stopped: a page and a folder share the same name, which can break their address on the live site:
${clashes.map((f) => `  ${f} is next to the folder ${f.replace(/\.html$/, '')}/`).join('\n')}
Delete the .html file, and send its old address to the folder with a line in _redirects.`);
  process.exit(1);
}
const TOP_FILES = ['robots.txt', 'sitemap.xml', 'site.webmanifest', '_redirects'];   // (+ _headers, written below)
// The only folders a used file may come from.
const FOLDERS = ['css', 'js', 'assets', 'recordings', 'case-studies'];
// Never shipped, even from those folders: notes, scripts that make files, and full-size sources.
// (.mjs files are the project's helper scripts, except in js/vendor, where a library can be one: lenis.)
// drafts/ holds working copies of texts (FAQ, terms): it must never go live, even if it is ever
// moved inside an allowed folder, so it is refused here by name as well as by being outside FOLDERS.
const NEVER = [/\.(md|sh|txt)$/i, /^(?!js\/vendor\/).*\.mjs$/i, /(^|\/)README/i, /^assets\/originals\//, /(^|\/)drafts\//];
// A few names are put together from parts that aren't written as text anywhere. Each is listed here
// with the file that makes it: when that file ships, so do these.
const MADE_IN_CODE = {
  'js/world/gear.js': ['assets/gear/*.webp'],   // FOLDER + name + EXT, the names being the gear's keys
};

// Files the code mentions but the live site never loads (checked in a browser on every page and size).
// They stay out, and mentions of them don't stop the build.
const NOT_NEEDED = [
  // The trekker's animations as separate Mixamo files, and the loader that reads them: only used when no
  // clips.bin is given, and the film (film.js) and the phone (summit3d.js) always give it.
  'assets/animations/*.fbx', 'js/vendor/three@0.187.0/examples/jsm/loaders/FBXLoader.js',
  'js/vendor/three@0.187.0/examples/jsm/libs/fflate.module.js', 'js/vendor/three@0.187.0/examples/jsm/curves/*.js',
  // The first, full-size recordings (86 MB), replaced by recordings/cases, hd, trails and phone. Nothing
  // names them: they only fit the Trails' recordings/${name}.mp4 pattern by chance.
  'recordings/dermae.mp4', 'recordings/kings-garden.mp4', 'recordings/trinetra.mp4',
];
const notNeeded = (f) => NOT_NEEDED.some((g) => new RegExp('^' + g.split('*').map((p) => p.replace(/[.+^$()|[\]\\?{}]/g, '\\$&')).join('[^/]*') + '$').test(f));

const TEXT = /\.(html|css|m?js|json|webmanifest|svg|xml|txt)$|(^|\/)_redirects$/i;
const FILE_EXT = 'html|css|m?js|json|webmanifest|png|jpe?g|webp|avif|svg|ico|gif|woff2?|mp4|webm|vrm|glb|gltf|bin|fbx|xml|txt';

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [rel(p)];
  });
}
// Every file the allowlist lets through: the candidates.
const candidates = new Set(FOLDERS.flatMap((f) => walk(path.join(root, f))).filter((f) => !NEVER.some((re) => re.test(f)) && !notNeeded(f)));
for (const f of [...PAGES, ...TOP_FILES]) if (fs.existsSync(path.join(root, f))) candidates.add(f);

// ---------- 2. Follow everything the pages use ----------
// Comments are skipped (they often mention files that aren't loaded). "//" only starts a comment at
// the start of a line or after a space or bracket, so "https://..." inside quotes survives.
function stripComments(text, file) {
  if (/\.html$/.test(file)) text = text.replace(/<!--[\s\S]*?-->/g, ' ');
  if (/(_redirects|\.txt)$/.test(file)) text = text.replace(/^\s*#.*$/gm, '');   // (# notes)
  if (/\.(js|css|html)$/.test(file)) text = text.replace(/\/\*[\s\S]*?\*\//g, ' ');
  if (/\.(js|html)$/.test(file)) text = text.replace(/(^|[\s;{}(),])\/\/[^\n]*/g, '$1');
  return text;
}

// A path written in a file: plain ("assets/x.webp"), or put together in code: "recordings/${name}.webm"
// or 'assets/x-' + size + '.webp'. The parts made in code become "*".
const Q = '[\'"`]';
const REF = new RegExp(String.raw`(?:[\w@.~/-]|\$\{[^}]*\}|' *\+[^+'"` + '`' + String.raw`]*\+ *')+\.(?:` + FILE_EXT + String.raw`)(?![\w-])`, 'g');
const refsIn = (text) => [...text.matchAll(REF)].map((m) => m[0]
  .replace(/\$\{[^}]*\}/g, '*')                       // ${name}      -> *
  .replace(new RegExp(`' *\\+[^+'"\`]*\\+ *'`, 'g'), '*'));   // ' + name + '  -> *

// Where a path points: from the file it's written in, and from the top of the site (scripts write
// paths relative to the page, and the pages live at the top or one folder down).
function resolve(ref, from) {
  const clean = ref.split(/[?#]/)[0];
  return [...new Set([path.posix.dirname(from), '.', 'case-studies'].map((b) => path.posix.normalize(path.posix.join(b, clean))))]
    .filter((p) => !p.startsWith('..'));
}

// Every piece of text written in quotes in the site's files (and its JSON data). A name put together in
// code only counts when each missing piece is one of these: "recordings/${name}.webm" matches
// recordings/trails/dermae-laptop.webm because "trails/dermae-laptop" is written in the projects data,
// but not recordings/hd/dermae.mp4, which nothing names.
const LITERALS = new Set();
for (const f of candidates) {
  if (!TEXT.test(f)) continue;
  for (const m of stripComments(read(f), f).matchAll(new RegExp(`(${Q})([^'"\`\\n]{1,200}?)\\1`, 'g'))) LITERALS.add(m[2]);
}
const known = (piece) => LITERALS.has(piece) || /^(\.{1,2}\/)*$/.test(piece);   // (or a "../" page prefix)
const escape = (s) => s.replace(/[.+^$()|[\]\\?{}]/g, '\\$&');
function matchTemplate(pattern) {
  const re = new RegExp('^' + pattern.split('*').map(escape).join('(.*?)') + '$');
  return [...candidates].filter((c) => { const m = c.match(re); return m && m.slice(1).every(known); });
}
const matchGlob = (glob) => [...candidates].filter((c) => new RegExp('^' + glob.split('*').map(escape).join('[^/]*') + '$').test(c));

// The site's own full address (link previews and Google read these): the file at the end ships too.
const ownAddresses = [read('site-url.txt').trim(), 'https://pratul.dev/'];

// Scripts load the libraries by their import-map names ("three/addons/..."): read those as their files
// in js/vendor. (Longest names first, so "three/addons/" wins over "three"; a name without "/" at the
// end must match exactly.)
const importMap = Object.entries(JSON.parse(read('index.html').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports)
  .sort((x, y) => y[0].length - x[0].length);
function mapImports(text) {
  for (const [name, target] of importMap) {
    const tail = name.endsWith('/') ? '([^\'"]*)' : '()';
    text = text.replace(new RegExp(`(['"])${escape(name)}${tail}\\1`, 'g'), (m, q, rest) => q + target.replace(/^\.\//, '') + rest + q);
  }
  return text;
}

const used = new Set();
const missing = [];
const queue = [...PAGES, ...TOP_FILES].filter((f) => candidates.has(f));
while (queue.length) {
  const file = queue.shift();
  if (used.has(file)) continue;
  used.add(file);
  for (const glob of MADE_IN_CODE[file] || []) queue.push(...matchGlob(glob));
  if (!TEXT.test(file)) continue;
  let text = stripComments(read(file), file);
  for (const own of ownAddresses) text = text.split(own).join('/');
  text = mapImports(text);
  for (const ref of refsIn(text)) {
    if (/^(https?:)?\/\//.test(ref)) continue;   // (another website)
    const r = ref.replace(/^\/+/, '');
    let hits = resolve(r, file).flatMap((p) => (p.includes('*') ? matchTemplate(p) : candidates.has(p) ? [p] : []));
    // A bare file name, handed to code that adds the folder (footer.js: pic('footer-...webp')).
    if (!hits.length && !r.includes('/') && !r.includes('*')) hits = [...candidates].filter((c) => path.posix.basename(c) === r);
    if (hits.length) { queue.push(...hits); continue; }
    // Not among the allowed files: a problem only if that file exists in the project (it would be
    // missing online). Paths that exist nowhere are just text that looks like a file name.
    const exists = resolve(r, file).some((p) => !p.includes('*') && !notNeeded(p) && fs.existsSync(path.join(root, p)) && fs.statSync(path.join(root, p)).isFile());
    if (exists) missing.push(`${file} uses ${ref}, which isn't allowed into dist/`);
  }
}

// ---------- 3. The security settings (_headers) ----------
// _headers.template holds them, with {{SCRIPT_HASHES}} where the pages' inline scripts go: each one is
// allowed by its fingerprint (sha256), so no other inline script can ever run. (JSON data blocks aren't
// code, so they need none; the import map is, so it gets one.)
const hashes = new Set();
for (const page of [...used].filter((f) => f.endsWith('.html'))) {
  for (const m of read(page).matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/type="application\/(ld\+)?json"/.test(m[1])) continue;
    hashes.add(`'sha256-${crypto.createHash('sha256').update(m[2], 'utf8').digest('base64')}'`);
  }
}
const template = path.join(root, '_headers.template');
const headers = fs.existsSync(template) ? fs.readFileSync(template, 'utf8').replaceAll('{{SCRIPT_HASHES}}', [...hashes].join(' ')) : null;

// ---------- Write dist/ ----------
if (missing.length) {
  console.error('Stopped: these files are used by the site but not allowed into dist/:\n  ' + missing.join('\n  '));
  console.error('Add their folder to FOLDERS in tools/build-dist.mjs (or stop using them).');
  process.exit(1);
}
fs.rmSync(out, { recursive: true, force: true });   // (only dist/ itself: it's made fresh each time)
let bytes = 0;
for (const f of [...used].sort()) {
  const to = path.join(out, f);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(path.join(root, f), to);
  bytes += fs.statSync(to).size;
}
if (headers) { fs.writeFileSync(path.join(out, '_headers'), headers); bytes += Buffer.byteLength(headers); }

// ---------- Report ----------
const mb = (n) => (n / 1048576).toFixed(1) + ' MB';
const left = [...candidates].filter((f) => !used.has(f)).concat(FOLDERS.flatMap((f) => walk(path.join(root, f))).filter(notNeeded)).sort();
const leftBytes = left.reduce((s, f) => s + fs.statSync(path.join(root, f)).size, 0);
const topLevel = fs.readdirSync(root).filter((n) => !['dist', '.git', '_headers.template', ...FOLDERS].includes(n) && !used.has(n));
console.log(`dist/: ${used.size + (headers ? 1 : 0)} files, ${mb(bytes)}.` + (headers ? ` _headers written (${hashes.size} inline script fingerprints).` : ''));
console.log(`Not shipped, from the project's top level: ${topLevel.join(', ')}`);
console.log(`Left out of the allowed folders (nothing uses them, or listed in NOT_NEEDED): ${left.length} files, ${mb(leftBytes)}`);
for (const f of left) console.log('  ' + f);
