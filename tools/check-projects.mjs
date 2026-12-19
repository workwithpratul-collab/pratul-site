// check-projects.mjs: is every project in content/projects.json ready to show?
//
//   node tools/check-projects.mjs
//
// It looks at every project that isn't hidden and says, in plain words, what is missing or wrong. It only
// reads: nothing is ever changed. tools/build-projects.mjs runs it first, and stops if there's a problem,
// so a half-finished project can never reach the pages.
// Things a project may leave out (its pages then simply don't show them): a phone recording, a
// testimonial, Lighthouse scores, a live address.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { root, loadProjects } from './lib/projects.mjs';

const FILTERS = ['websites', 'stores', 'experiences'];
const CAMPS = ['lake', 'hut', 'sign'];

// Is this file there, with exactly this spelling? Windows doesn't mind "Photo.webp" for "photo.webp", but
// the live site does: it would work here and be missing online.
const folders = new Map();
function fileState(f) {
  const dir = path.join(root, path.dirname(f)), name = path.basename(f);
  if (!folders.has(dir)) folders.set(dir, fs.existsSync(dir) ? fs.readdirSync(dir) : []);
  const names = folders.get(dir);
  if (names.includes(name)) return 'there';
  const other = names.find((n) => n.toLowerCase() === name.toLowerCase());
  return other ? `spelled differently ("${other}")` : 'missing';
}

// Returns a list of problems, each one a plain sentence. Empty = everything is fine.
export function checkProjects() {
  let all, shown;
  try { ({ all, shown } = loadProjects()); } catch (err) {
    return [`content/projects.json can't be read: ${err.message}. Usually a comma is missing (or there's one too many), or a quote mark " inside a text needs a \\ before it.`];
  }
  const problems = [];
  const ids = new Map();
  for (const p of all) ids.set(p.id, (ids.get(p.id) || 0) + 1);
  for (const [id, n] of ids) if (n > 1) problems.push(`The id "${id}" is used by ${n} projects. Every project needs its own.`);
  const orders = new Map();

  for (const p of shown) {
    const who = p.name || p.id || 'A project with no name';
    const say = (text) => problems.push(`${who}: ${text}`);
    const text = (value, field, what) => { if (typeof value !== 'string' || !value.trim()) say(`"${field}" is empty. ${what}`); };
    // (files: what they're for, the name in projects.json, and each file that name stands for)
    const files = (value, field, list) => {
      if (!value) { say(`"${field}" is empty. Write the file's name there, without its ending.`); return; }
      for (const f of list) {
        const state = fileState(f);
        if (state !== 'there') say(`the file ${f} is ${state} ("${field}" points to it).`);
      }
    };
    const recording = (name) => [`${name}.mp4`, `${name}.webm`, `${name}-poster.webp`];

    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id || '')) say(`the id "${p.id}" must be lowercase letters and numbers with dashes between words, like "plant-nursery" (it becomes the page's address).`);
    if (typeof p.order !== 'number') say('"order" must be a number: 1 is shown first.');
    else if (orders.has(p.order)) say(`"order" is ${p.order}, the same as ${orders.get(p.order)}. Give each project its own number.`);
    else orders.set(p.order, who);

    text(p.name, 'name', 'Write the project\'s name.');
    text(p.tag?.trail, 'tag.trail', 'Say honestly what it is: "Client project", "Concept" or "Pitch demo".');
    text(p.tag?.work, 'tag.work', 'The label in the home page\'s Work section, usually the same as tag.trail.');
    text(p.kind?.case, 'kind.case', 'A few words for the type of business, like "Gym".');
    text(p.hook, 'hook', 'One line about it.');
    text(p.pitch, 'pitch', 'The longer line for the home page.');
    text(p.line, 'line', 'One short line for its case study card.');
    if (!Array.isArray(p.chips) || p.chips.length !== 3 || p.chips.some((c) => !c)) say('"chips" needs exactly three short tags, like ["Scroll film", "Gallery", "Booking form"].');
    if (!/^#[0-9a-f]{6}$/i.test(p.accent || '')) say(`"accent" must be a colour like "#3E6B45" (it is "${p.accent || ''}"). It's the soft glow behind its screens.`);
    for (const [k, what] of [['before', 'How things were.'], ['problem', 'What stood in the way.'], ['changed', 'What the site changed.']]) text(p.story?.[k], `story.${k}`, what);

    const filters = String(p.filters || '').split(/\s+/).filter(Boolean);
    if (!filters.length) say(`"filters" is empty. Use one or more of: ${FILTERS.join(', ')}.`);
    for (const f of filters) if (!FILTERS.includes(f)) say(`"filters" has "${f}", which isn't a filter. Use: ${FILTERS.join(', ')} (with a space between).`);

    if (p.live) {
      let ok = false;
      try { ok = /^https:$/.test(new URL(p.live).protocol) && new URL(p.live).hostname.includes('.'); } catch { /* not an address */ }
      if (!ok) say(`"live" is "${p.live}", which isn't a full web address. Write it like "https://bodyfid.com", or null if it isn't live.`);
    }

    const m = p.media || {};
    files(m.frame, 'media.frame', [`assets/work/frames/${m.frame}-720.webp`, `assets/work/frames/${m.frame}-1200.webp`, `assets/work/frames/${m.frame}-share.jpg`]);
    files(m.trailLaptop, 'media.trailLaptop', recording(`recordings/${m.trailLaptop}`));
    if (m.phone) files(m.phone, 'media.phone', recording(`recordings/${m.phone}`));
    if (p.featured?.trails) files(m.thumb, 'media.thumb', [`assets/mobile/trail-${m.thumb}.webp`]);
    const camp = p.featured?.filmCamp;
    if (camp && !CAMPS.includes(camp)) say(`"featured.filmCamp" is "${camp}". Use "lake", "hut" or "sign", or null.`);
    if (camp) { files(m.camp, 'media.camp', [m.camp]); text(p.campA11y, 'campA11y', 'What screen readers hear after its name at the film camp, like "a client project".'); }

    if (p.testimonial) {
      for (const k of ['text', 'byCase', 'byTrail']) text(p.testimonial[k], `testimonial.${k}`, 'A testimonial needs its words and who said them (or set "testimonial" to null).');
      const r = p.testimonial.rating;
      if (r !== undefined && r !== null && !(Number.isInteger(r) && r >= 1 && r <= 5)) say('"testimonial.rating" must be a whole number from 1 to 5 (or leave it out).');
    }
    if (p.lighthouse) for (const k of ['performance', 'accessibility', 'bestPractices', 'seo']) if (!(p.lighthouse[k] >= 0 && p.lighthouse[k] <= 100)) say(`"lighthouse.${k}" must be a real score from 0 to 100 (or set "lighthouse" to null).`);

    const c = p.caseStudy || {};
    text(c.people, 'caseStudy.people', 'Who the site is for.');
    text(c.goal, 'caseStudy.goal', 'What the site had to do.');
    text(c.builtIntroHtml, 'caseStudy.builtIntroHtml', 'One sentence before the list of what you built.');
    text(c.honest, 'caseStudy.honest', 'The honest line: a real client, a concept or a pitch?');
    if (!Array.isArray(c.builtItemsHtml) || !c.builtItemsHtml.length) say('"caseStudy.builtItemsHtml" is empty. List what you built, one thing per line.');
    if (!Array.isArray(c.decisions) || !c.decisions.length) say('"caseStudy.decisions" is empty. Add your key decisions (each with a "title" and a "text").');
    else c.decisions.forEach((d, i) => { if (!d.title || !d.text) say(`key decision ${i + 1} needs both a "title" and a "text".`); });
    if (!Array.isArray(c.recordings) || !c.recordings.length) say('"caseStudy.recordings" is empty. Add the laptop recording.');
    else c.recordings.forEach((r, i) => {
      files(r.file, `caseStudy.recordings, number ${i + 1}, "file"`, recording(r.file));
      text(r.label, `caseStudy.recordings, number ${i + 1}, "label"`, 'Say what the video shows, for people who can\'t see it.');
      text(r.caption, `caseStudy.recordings, number ${i + 1}, "caption"`, 'The short line under the video.');
    });
    for (const l of c.links || []) if (!/^https:\/\/[^ ]+$/.test(l.href || '') || !l.label) say(`a link in "caseStudy.links" needs a full https:// address and a label (it has "${l.href || ''}").`);
  }

  // The film passes three camps, and each one plays exactly one project.
  for (const spot of CAMPS) {
    const at = shown.filter((p) => p.featured?.filmCamp === spot);
    if (at.length !== 1) problems.push(`The film's ${spot} camp has ${at.length ? `${at.length} projects (${at.map((p) => p.name).join(', ')})` : 'no project'}. Exactly one shown project needs "featured.filmCamp": "${spot}".`);
  }
  return problems;
}

// Run by hand: print the answer.
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const problems = checkProjects();
  if (problems.length) {
    console.error(`${problems.length} thing${problems.length > 1 ? 's' : ''} to fix in content/projects.json or its files:\n\n  - ${problems.join('\n  - ')}\n`);
    process.exitCode = 1;
  } else {
    const { all, shown } = loadProjects();
    console.log(`All good: ${shown.length} projects ready to show, ${all.length - shown.length} hidden.`);
  }
}
