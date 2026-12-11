// casevisit.js (phones only): a "Visit site ↗" button near the end of each case study chapter.
//
// The live links come from the site's one list of projects (content/projects.json, "live"), which
// tools/build-projects.mjs writes into the case study page as a small JSON block (#projects-data).
// A project that isn't live yet ("live": null) simply gets no button, so nothing broken ever shows.
// (Where the chapter already had a line button to the same address, that one steps aside on phones,
// so the same link isn't offered twice.)

export function initCaseVisit() {
  let live = {};
  try { live = JSON.parse(document.getElementById('projects-data')?.textContent || '{}').live || {}; } catch { live = {}; }
  for (const [id, href] of Object.entries(live)) {
    if (!href) continue;   // (not live yet: no button)
    const end = document.querySelector(`#${id} .chapter__end`);
    if (!end) continue;
    const name = document.getElementById(`${id}-title`)?.textContent.trim() || '';
    const a = document.createElement('a');
    a.className = 'btn btn--primary ph-visit';
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';   // (the other site gets no hold on this page, and no referrer)
    a.innerHTML = `Visit site<span class="visually-hidden"> (${name}, opens in a new tab)</span><svg class="i" aria-hidden="true"><use href="#i-ne"/></svg>`;
    end.appendChild(a);
    // the chapter's own line button to the same address steps aside (phones only)
    for (const old of end.querySelectorAll(`a.btn--line[href="${href}"]`)) old.classList.add('ph-dup');
  }
}
