// lib/case-pages.mjs: the HTML of the case studies. One template for every project, filled in from
// content/projects.json by tools/build-projects.mjs:
//   overviewCard()  a project's card on /case-studies/
//   projectPage()   a project's own page, /case-studies/<id>/
// Styles: css/cases.css. Movement: js/cases/.

import { esc, attr, two, indent, json, readTime, liveName, mainRecording, siteUrl } from './projects.mjs';

const I = (name) => `<svg class="i" aria-hidden="true"><use href="#i-${name}"/></svg>`;
export const GENERATED = 'made by tools/build-projects.mjs from content/projects.json: don\'t edit by hand';

// ---------- The device stage: the laptop, the phone in front of its corner, and the project's glow ----------
// up: the way back to the top of the site ("../" or "../../"). Each screen is a picture (its recording's
// first frame, so it shows even without JavaScript) with the video laid over it once it plays
// (js/cases/recordings.js). Nothing of a video downloads until then. No phone recording: no phone.
// big: the larger laptop recording, on the project's own page (phones still get the light one).
function stage(p, { up, big = false, eager = false, badge = true }) {
  const main = mainRecording(p);
  const light = `${up}recordings/${p.media.trailLaptop}`, full = `${up}${main.file}`;
  const load = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  const video = (base, w, h, label, small) => `<video class="recording__video" muted loop playsinline preload="none" width="${w}" height="${h}" tabindex="-1" ${label ? `aria-label="${attr(label)}"` : 'aria-hidden="true"'}>
${['webm', 'mp4'].map((t) => `          <source data-src="${base}.${t}"${small ? ` data-light="${small}.${t}"` : ''} type="video/${t}">`).join('\n')}
        </video>`;
  const laptopPic = big
    ? `<img src="${light}-poster.webp" srcset="${light}-poster.webp 960w, ${full}-poster.webp 1280w" sizes="(min-width: 900px) 46vw, 74vw" width="1280" height="800" ${load} decoding="async" alt="${attr(`${p.name} on a laptop: ${p.media.alt || 'the first screen of the website'}`)}">`
    : `<img src="${light}-poster.webp" width="960" height="600" ${load} decoding="async" alt="${attr(`${p.name} on a laptop: ${p.media.alt || 'the first screen of the website'}`)}">`;
  const phone = p.media.phone ? `
  <div class="device device--phone" data-depth="1">
    <div class="device__in">
      <div class="device__screen">
        <img src="${up}recordings/${p.media.phone}-poster.webp" width="390" height="844" ${load} decoding="async" alt="${attr(`${p.name} on a phone`)}">
        ${video(`${up}recordings/${p.media.phone}`, 390, 844)}
      </div>
    </div>
  </div>` : '';
  return `<div class="stage${p.media.phone ? '' : ' stage--laptop'}" data-vt="stage" style="--glow: ${p.accent}">
  <span class="stage__glow" aria-hidden="true"></span>
  <div class="device device--laptop" data-depth="0">
    <div class="device__in">
      <div class="device__lid"><div class="device__screen">
        ${laptopPic}
        ${big ? video(full, 1280, 800, main.label, light) : video(light, 960, 600)}
      </div></div>
      <span class="device__base" aria-hidden="true"></span>
    </div>
  </div>${phone}${badge ? `
  <span class="honest stage__badge">${esc(p.tag.trail)}</span>` : ''}
</div>`;
}

const chips = (p) => `<ul class="chips" role="list" aria-label="In short">${p.chips.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`;

// ---------- The overview: one card ----------
// The project's name is the link, and it's stretched over the whole card (css/cases.css).
export function overviewCard(p, i) {
  return `<li class="ccard${i === 0 ? ' ccard--wide' : ''}" data-case="${p.id}" data-tags="${attr(p.filters)}">
  <article class="ccard__in" style="--glow: ${p.accent}">
    <span class="ccard__spot" aria-hidden="true"></span>
${indent(stage(p, { up: '../', eager: i === 0 }), 4)}
    <div class="ccard__body">
      <p class="ccard__kind" data-up><span class="num">${two(i + 1)}</span> · ${esc(p.kind.case)}</p>
      <h2 class="ccard__name" data-vt="name"><a class="ccard__link" href="${p.id}/"><span data-up>${esc(p.name)}</span></a></h2>
      <p class="ccard__line" data-up>${esc(p.line)}</p>
      <div data-up>${chips(p)}</div>
      <div class="ccard__foot" data-up><span class="ccard__time">${esc(readTime(p))}</span><span class="ccard__cta" aria-hidden="true">Read the case study</span></div>
    </div>
  </article>
</li>`;
}

// The filter pills, each with how many projects it shows. (A filter no project has isn't offered.)
export function filterPills(projects) {
  const list = [['all', 'All'], ['websites', 'Websites'], ['stores', 'Stores'], ['experiences', 'Experiences']]
    .map(([key, name]) => ({ key, name, n: key === 'all' ? projects.length : projects.filter((p) => p.filters.split(/\s+/).includes(key)).length }))
    .filter((f) => f.n);
  const label = (f) => `${f.name} <span class="fpill__n">· ${f.n}</span>`;
  return `${list.map((f, i) => `<button class="fpill" type="button" data-filter="${f.key}" aria-pressed="${i === 0}">${label(f)}</button>`).join('\n')}
<!-- (the same words on amber: only the chosen pill's part of it shows, and that window slides across) -->
<span class="fpills__on" aria-hidden="true">${list.map((f) => `<span class="fpill">${label(f)}</span>`).join('')}</span>`;
}

// ---------- A project's own page ----------
function testimonial(p) {
  const t = p.testimonial;
  if (!t) return '';
  const stars = t.rating ? `
    <p class="stars"><span class="visually-hidden">${t.rating} out of 5 stars</span><span class="stars__row" aria-hidden="true">${[1, 2, 3, 4, 5].map((n) => `<span class="star${n <= t.rating ? ' is-on' : ''}"><svg viewBox="0 0 24 24"><use href="#i-star"/></svg><svg class="star__fill" viewBox="0 0 24 24"><use href="#i-star"/></svg></span>`).join('')}</span></p>` : '';
  return `
    <!-- The client's own words. -->
    <figure class="case-quote">${stars}
      <span class="quote__mark" aria-hidden="true">&ldquo;</span>
      <blockquote class="quote__text"><p data-words>${esc(t.text)}</p></blockquote>
      <figcaption class="quote__name">${esc(t.byCase)}</figcaption>
    </figure>
`;
}

function lighthouse(l) {
  if (!l) return '';
  const items = [['Performance', l.performance], ['Accessibility', l.accessibility], ['Best Practices', l.bestPractices], ['SEO', l.seo]];
  return `
        <section class="part" aria-labelledby="t-light">
          <h2 class="part__label" id="t-light">Lighthouse</h2>
          <dl class="scores" data-fade>${items.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        </section>`;
}

// shell: the top bar, the icons and the footer, taken from the overview page (so there's only one copy to
// edit), with their paths already set for one folder further down.
export function projectPage(p, i, projects, shell) {
  const c = p.caseStudy, up = '../../';
  const site = siteUrl(), url = `${site}case-studies/${p.id}/`;
  const main = mainRecording(p);
  // (a JPG: some apps can't show a WebP when a link is shared)
  const picture = `${site}assets/work/frames/${p.media.frame}-share.jpg`;
  const title = `${p.name} · Case study · Pratul`;
  const description = `${p.line} ${p.hook}`;
  const others = projects.slice(i + 1).concat(projects.slice(0, i));   // (the next one first)
  const extraLinks = (c.links || []).filter((l) => l.href !== p.live);
  const extraRecordings = c.recordings.filter((r) => r !== main);
  const steps = [['Before', p.story.before], ['The problem', p.story.problem], ['What the site changed', p.story.changed]];

  return `<!doctype html>
<!-- ${GENERATED} -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <script src="${up}js/device.js" data-preload="false"></script>
${shell.motionScript}
  <title>${esc(title)}</title>
  <meta name="description" content="${attr(description)}">
  <meta name="theme-color" content="#17142b">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Pratul">
  <meta property="og:title" content="${attr(`${p.name} · Case study`)}">
  <meta property="og:description" content="${attr(p.line)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${picture}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${attr(`${p.name}: ${p.media.alt || 'the first screen of the website'}`)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${attr(`${p.name} · Case study`)}">
  <meta name="twitter:description" content="${attr(p.line)}">
  <meta name="twitter:image" content="${picture}">
  <script type="application/ld+json">
${json({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': `${url}#case-study`,
    name: p.name,
    headline: `${p.name}: case study`,
    description: p.line,
    genre: p.tag.trail,
    about: p.kind.case,
    keywords: p.chips.join(', '),
    url,
    image: picture,
    inLanguage: 'en',
    creator: { '@type': 'Person', '@id': 'https://pratul.dev/#pratul', name: 'Pratul', url: 'https://pratul.dev' },
    ...(p.live ? { workExample: { '@type': 'WebSite', name: p.name, url: p.live } } : {}),
  }, 2).replace(/^/gm, '  ')}
  </script>
${shell.icons}
  <link rel="stylesheet" href="${up}css/tokens.css">
  <link rel="stylesheet" href="${up}css/components.css">
  <link rel="stylesheet" href="${up}css/style.css">
  <link rel="stylesheet" href="${up}css/home.css">
  <link rel="stylesheet" href="${up}css/cases.css">
</head>
<body class="cases-page project-page">
${shell.top}

  <main id="content" class="cases project" data-case="${p.id}">
    <header class="project-head">
      <p class="project-top"><a href="../">${I('left')}All case studies</a><span>Case study ${i + 1} of ${projects.length}</span></p>
      <p class="project-kind"><span><span class="num">${two(i + 1)}</span> · ${esc(p.kind.case)}</span><span class="honest">${esc(p.tag.trail)}</span></p>
      <h1 class="project-name" data-name data-vt="name">${esc(p.name)}</h1>
      <p class="project-line" data-fade>${esc(p.line)}</p>
    </header>

    <div class="project-body">
      <!-- The site itself: on a laptop and (where there's a recording) a phone. It stays in view while you read. -->
      <div class="project-media">
${indent(stage(p, { up, big: true, eager: true, badge: false }), 8)}
        <p class="project-caption">${esc(main.caption)}</p>
        <div class="project-actions">
${p.live ? `          <a class="btn btn--primary" href="${attr(p.live)}" target="_blank" rel="noopener noreferrer" data-magnet data-live>Visit ${esc(liveName(p))}<span class="visually-hidden"> (${esc(p.name)}, opens in a new tab)</span>${I('ne')}</a>\n` : ''}          <a class="btn ${p.live ? 'btn--line' : 'btn--primary" data-magnet="'}" href="${up}${main.file}.mp4" data-watch data-laptop="${up}${main.file}"${p.media.phone ? ` data-phone="${up}recordings/${p.media.phone}"` : ''} data-name="${attr(p.name)}">${I('play')}<span><span class="f-long">Watch the recording</span><span class="m-short">Recording</span></span></a>
        </div>
      </div>

      <section class="story" aria-label="The story in three steps">
        <span class="story__line" aria-hidden="true"><span class="story__fill"></span></span>
        <ol role="list">
${steps.map(([name, words], n) => `          <li class="story__step${n === 2 ? ' story__step--last' : ''}"><span class="story__dot" aria-hidden="true"></span><div class="story__words"><h2 class="story__label">${name}</h2><p>${esc(words)}</p></div></li>`).join('\n')}
        </ol>
      </section>

      <div class="project-words">
        <section class="part" aria-labelledby="t-people">
          <h2 class="part__label" id="t-people">The people</h2>
          <p class="part__big" data-fade>${esc(c.people)}</p>
        </section>
        <section class="part" aria-labelledby="t-goal">
          <h2 class="part__label" id="t-goal">What the site had to do</h2>
          <p class="part__big" data-fade>${esc(c.goal)}</p>
        </section>
        <section class="part" aria-labelledby="t-built">
          <h2 class="part__label" id="t-built">What I built</h2>
          <p class="part__text" data-fade>${c.builtIntroHtml}</p>
          <ol class="built" role="list">
${c.builtItemsHtml.map((html, n) => `            <li><span class="num built__num" aria-hidden="true">${two(n + 1)}</span><p data-fade>${html}</p></li>`).join('\n')}
          </ol>
${extraRecordings.map((r) => `          <figure class="recording" data-fade>
            <div class="device__lid"><div class="device__screen">
              <img src="${up}${r.file}-poster.webp" width="1280" height="800" loading="lazy" decoding="async" alt="${attr(`${p.name}: ${r.caption}`)}">
              <video class="recording__video" muted loop playsinline preload="none" width="1280" height="800" tabindex="-1" aria-label="${attr(r.label)}">
                <source data-src="${up}${r.file}.webm" type="video/webm">
                <source data-src="${up}${r.file}.mp4" type="video/mp4">
              </video>
            </div></div>
            <figcaption>${esc(r.caption)}</figcaption>
          </figure>
`).join('')}        </section>
        <section class="part" aria-labelledby="t-decisions">
          <h2 class="part__label" id="t-decisions">Key decisions</h2>
          <ol class="decisions" role="list">
${c.decisions.map((d) => `            <li><h3>${esc(d.title)}</h3><p data-fade>${esc(d.text)}</p></li>`).join('\n')}
          </ol>
        </section>${lighthouse(p.lighthouse)}
        <section class="part" aria-labelledby="t-note">
          <h2 class="part__label" id="t-note">A note</h2>
          <p class="part__text" data-fade>${esc(c.honest)}</p>${extraLinks.length ? `
          <p class="part__links">${extraLinks.map((l) => `<a class="btn-link" href="${attr(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}<span class="visually-hidden">${esc(l.srText || ' (opens in a new tab)')}</span>${I('ne')}</a>`).join(' ')}</p>` : ''}
        </section>
      </div>
    </div>
${testimonial(p)}
    <!-- The other projects: side by side on a wide screen, a row to swipe on tablets and phones. -->
    <section class="next cases-close" aria-labelledby="t-next">
      <div class="next__head">
        <h2 class="next__title" id="t-next">Next, see <em>another project.</em></h2>
        <a class="btn-link" href="../">All case studies</a>
      </div>
      <ul class="next__row" role="list" style="--cols: ${Math.min(4, others.length)}">
${others.map((o) => `        <li class="ccard ccard--mini" data-case="${o.id}">
          <article class="ccard__in" style="--glow: ${o.accent}">
            <span class="ccard__spot" aria-hidden="true"></span>
${indent(stage(o, { up }), 12)}
            <div class="ccard__body">
              <p class="ccard__kind"><span class="num">${two(projects.indexOf(o) + 1)}</span> · ${esc(o.kind.case)}</p>
              <h3 class="ccard__name" data-vt="name"><a class="ccard__link" href="../${o.id}/">${esc(o.name)}</a></h3>
            </div>
          </article>
        </li>`).join('\n')}
      </ul>
    </section>
  </main>

${shell.footer}

  <script type="module" src="${up}js/cases.js"></script>
  <script type="module" src="${up}js/cases/project.js"></script>
</body>
</html>
`;
}
