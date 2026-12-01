// footer.js (phones only): the footer, the same on the home page and the case study page.
//
// Both pages share one footer on phones, built by this one file (and css/phone/phone.css):
//   1. the portrait picture: the trekker on the summit, with the hands pointing up at him. The page's
//      <picture> only lists the wide desktop picture, so a phone-sized source is added in front of it
//      here (before the picture is fetched: it's lazy, and the footer is far down the page).

// The portrait picture, for screens up to this wide (wider ones keep the wide desktop picture).
const PORTRAIT_MEDIA = '(max-width: 600px)';
// (relative to this file, so the paths work from the home page and from case-studies/ alike)
const pic = (name) => new URL(`../../assets/footer/${name}`, import.meta.url).href;

export function initPhoneFooter() {
  const footer = document.querySelector('.footer');
  if (!footer) return;
  usePortraitPicture(footer);
}

// ---------- 1. The portrait picture ----------
function usePortraitPicture(footer) {
  const art = footer.querySelector('.footer__art');
  const img = art?.querySelector('img');
  if (!art || !img || art.querySelector('source')) return;
  const source = document.createElement('source');
  source.media = PORTRAIT_MEDIA;
  source.type = 'image/webp';
  // 640 wide is plenty for a 360-wide phone at 1.75x; 941 (the picture's full size) for the rest
  source.srcset = `${pic('footer-summit-crowd-phone-640.webp')} 640w, ${pic('footer-summit-crowd-phone-941.webp')} 941w`;
  source.sizes = '100vw';
  // (the picture's real shape, so the page saves exactly the right room before it arrives)
  source.width = 941;
  source.height = 1672;
  art.prepend(source);
  // The CSS shows the whole portrait picture only once it's really in use (if this script never ran,
  // the wide picture keeps its old, wide box).
  art.classList.add('ph-portrait');
}

