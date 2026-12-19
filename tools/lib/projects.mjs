// lib/projects.mjs: the small pieces that build-projects.mjs, check-projects.mjs and case-pages.mjs share.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// (always with plain "\n" line ends, however Git checked the file out on this computer)
export const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
export const exists = (f) => fs.existsSync(path.join(root, f));
export const siteUrl = () => read('site-url.txt').trim();   // e.g. https://pratul.dev/

// Every project in the list, and the ones the site shows (in their order).
export function loadProjects() {
  const all = JSON.parse(read('content/projects.json')).projects;
  return { all, shown: all.filter((p) => !p.hidden).sort((a, b) => a.order - b.order) };
}

// ---------- Text ----------
// Plain text into HTML: & < > made safe (and " too, for text inside an attribute).
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const attr = (s) => esc(s).replace(/"/g, '&quot;');
export const two = (n) => String(n).padStart(2, '0');
export const indent = (s, n) => s.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n');
// Data for a <script> block: "<" written as \u003c, so the text can never end the block early.
export const json = (data, space) => JSON.stringify(data, null, space).replace(/</g, '\\u003c');

// ---------- Facts worked out from a project ----------
// How long its case study takes to read: its words at a calm 200 a minute ("readTime" in the list wins,
// if you ever want to set it yourself).
export function readTime(p) {
  if (p.readTime) return p.readTime;
  const c = p.caseStudy;
  const words = [p.line, ...Object.values(p.story), c.people, c.goal, c.builtIntroHtml, ...c.builtItemsHtml,
    ...c.decisions.flatMap((d) => [d.title, d.text]), c.honest, p.testimonial?.text]
    .filter(Boolean).join(' ').replace(/<[^>]+>/g, '').split(/\s+/).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}
// The words on its "Visit" button: its own domain ("bodyfid.com"). A demo on a free address like
// name.github.io has no domain worth showing, so it simply says "the live site".
export function liveName(p) {
  const host = new URL(p.live).hostname.replace(/^www\./, '');
  return /\.(github\.io|pages\.dev|netlify\.app|vercel\.app)$/.test(host) ? 'the live site' : host;
}
// The recording in the laptop on its page: the one marked "main", or simply the first.
export const mainRecording = (p) => p.caseStudy.recordings.find((r) => r.main) || p.caseStudy.recordings[0];
