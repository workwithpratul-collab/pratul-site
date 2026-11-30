// casevisit.js (phones only): a "Visit site ↗" button near the end of each case study chapter.
//
// The live links are the ones already on the page (DERMAÉ, the agency site). The two projects that
// aren't live yet get the button too, with the placeholder LIVE_LINK: it stays hidden until a real
// address is written in below, so nothing broken ever shows.
// (Where the chapter already had a line button to the same address, that one steps aside on phones,
// so the same link isn't offered twice.)

// TODO(Pratul): when the plant nursery or Olive & Ember goes live, put its address here.
const LIVE = {
  'dermae': 'https://workwithpratul-collab.github.io/Dermae/',
  'plant-nursery': 'LIVE_LINK',
  'agency': 'https://workwithpratul-collab.github.io/Trinetra-Demo/',
  'olive-ember': 'LIVE_LINK',
};

export function initCaseVisit() {
  for (const [id, href] of Object.entries(LIVE)) {
    const end = document.querySelector(`#${id} .chapter__end`);
    if (!end) continue;
    const name = document.getElementById(`${id}-title`)?.textContent.trim() || '';
    const a = document.createElement('a');
    a.className = 'btn btn--primary ph-visit';
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.innerHTML = `Visit site<span class="visually-hidden"> (${name}, opens in a new tab)</span><svg class="i" aria-hidden="true"><use href="#i-ne"/></svg>`;
    if (href === 'LIVE_LINK') {
      a.dataset.placeholder = 'LIVE_LINK';
      a.hidden = true;   // (still a placeholder: hidden until the real address is in)
    }
    end.appendChild(a);
    // the chapter's own line button to the same address steps aside (phones only)
    for (const old of end.querySelectorAll(`a.btn--line[href="${href}"]`)) old.classList.add('ph-dup');
  }
}
