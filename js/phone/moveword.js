// moveword.js (phones only): paints the hero's big word, "move", with the sunrise on its edges.
//
// "move" is deep plum (--word-color, the palette's dusk). The sun rises on the right of the summit, so a
// thin amber rim light (--amber) lies along the TOP and upper-right edges of the letters, fading inward,
// and a little stronger towards the sun. Not a glow, not an outline all round.
//
// One painter for both versions of the phone's summit, so they always match:
//   - the still picture: the HTML word shows a canvas painted here (paintStillWord, below)
//   - the live 3D summit: world/heroword.js paints its texture with paintMoveWord
// Both paint at the phone's full pixel ratio (at least 2x), so the letters stay crisp.

// How the rim is made: the letters, minus a copy of themselves nudged away from the sun (down and a
// little left) and softened. What's left is a thin band on the edges that face the sun.
const RIM = {
  width: 0.0115,       // how thick, as a share of the font size (≈1.7 px on a 150 px "move")
  min: 1.1, max: 2.4,  // ... but never thinner or thicker than this, in CSS pixels
  dir: [-0.42, 0.91],  // the nudge's direction (x right, y down): mostly down, a little left
  soften: 0.3,         // the blur on the nudged copy, as a share of the rim's width (the inward fade)
  left: 0.6,           // the rim's strength at the word's left end (1 at the right, towards the sun)
  alpha: 0.95,         // its strength overall
};

// The one minimum pixel ratio for the word's picture: sharp on every phone, never more than 3x.
export const wordPixelRatio = () => Math.max(2, Math.min(window.devicePixelRatio || 1, 3));

// Paint "move" into ctx (already scaled to CSS pixels by the caller).
//   text, x, baseline: what and where (CSS px); font, letterSpacing: from the HTML word's CSS
//   size: font size (CSS px); dpr: the canvas's pixel ratio; color, rim: plum and amber
export function paintMoveWord(ctx, { text, x, baseline, font, letterSpacing, size, dpr, color, rim }) {
  const setFont = (c) => {
    c.font = font;
    c.letterSpacing = letterSpacing;
    c.textBaseline = 'alphabetic';
  };
  // 1. The plum letters.
  setFont(ctx);
  ctx.fillStyle = color;
  ctx.fillText(text, x, baseline);
  if (!rim) return;

  // 2. The rim, on a canvas of its own (same size, same scale).
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const layer = new OffscreenCanvas(w, h);
  const r = layer.getContext('2d');
  r.setTransform(dpr, 0, 0, dpr, 0, 0);
  setFont(r);
  r.fillStyle = rim;
  r.fillText(text, x, baseline);
  // ... minus the letters nudged away from the sun, softened (so the band fades out inward)
  const width = Math.min(RIM.max, Math.max(RIM.min, size * RIM.width));
  r.globalCompositeOperation = 'destination-out';
  r.filter = `blur(${(width * RIM.soften).toFixed(2)}px)`;
  r.fillStyle = '#000';   // (any opaque colour: only its shape is used, to cut away)
  r.fillText(text, x + RIM.dir[0] * width, baseline + RIM.dir[1] * width);
  r.filter = 'none';
  // ... a little stronger towards the sun, on the right
  r.globalCompositeOperation = 'destination-in';
  const m = r.measureText(text);
  const fade = r.createLinearGradient(x, 0, x + m.width, 0);
  fade.addColorStop(0, `rgba(0,0,0,${RIM.left})`);
  fade.addColorStop(1, 'rgba(0,0,0,1)');
  r.fillStyle = fade;
  r.fillRect(0, 0, w / dpr, h / dpr);

  // 3. Laid over the plum letters, only inside them (the rim never spills out onto the sky).
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.globalAlpha = RIM.alpha;
  ctx.drawImage(layer, 0, 0);
  ctx.restore();
}

// Everything paintMoveWord needs, read from the HTML word's own CSS (its place, font and colours), for a
// canvas that covers the word's box plus `pad` CSS pixels all round.
export function wordStyle(el, pad, dpr) {
  const cs = getComputedStyle(el);
  const size = parseFloat(cs.fontSize);
  const font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
  const letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
  // Put the baseline exactly where CSS puts it in the word's box: half the spare line height above
  // the font's own top, then the font's ascent (as world/heroword.js always has).
  const probe = new OffscreenCanvas(1, 1).getContext('2d');
  probe.font = font;
  const m = probe.measureText(el.textContent);
  const lineHeight = parseFloat(cs.lineHeight) || size;
  const baseline = (lineHeight - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
  return {
    text: el.textContent,
    x: pad + (parseFloat(cs.paddingLeft) || 0),
    baseline: pad + baseline,
    font, letterSpacing, size, dpr,
    color: cs.getPropertyValue('--word-color').trim() || cs.color,
    rim: cs.getPropertyValue('--amber').trim(),
  };
}

// ---------- The still picture's word ----------
// The HTML "move" stays the real word (for reading and for screen readers); a canvas inside it shows the
// painted word, and the word's own letters turn see-through (css/phone/phone.css, .ph-painted). The
// range's outline (the word's CSS mask) cuts the canvas exactly as it cut the letters.
export function paintStillWord(el) {
  if (!el || typeof OffscreenCanvas === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.className = 'ph-move-paint';
  canvas.setAttribute('aria-hidden', 'true');
  let painted = '';
  const paint = () => {
    const w = el.offsetWidth, h = el.offsetHeight;
    const dpr = wordPixelRatio();
    const key = `${w}x${h}@${dpr}`;
    if (!w || !h || key === painted) return;
    painted = key;
    const pad = Math.ceil(parseFloat(getComputedStyle(el).fontSize) * 0.12);
    canvas.width = Math.ceil((w + pad * 2) * dpr);
    canvas.height = Math.ceil((h + pad * 2) * dpr);
    Object.assign(canvas.style, { left: `${-pad}px`, top: `${-pad}px`, width: `${w + pad * 2}px`, height: `${h + pad * 2}px` });
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintMoveWord(ctx, wordStyle(el, pad, dpr));
    if (!canvas.isConnected) el.appendChild(canvas);
    el.classList.add('ph-painted');
  };
  const cs = getComputedStyle(el);
  document.fonts.load(`${cs.fontSize} ${cs.fontFamily}`, el.textContent).then(paint).catch(() => {});
  // (a new size: paint again, once the layout has settled)
  new ResizeObserver(() => { painted && requestAnimationFrame(paint); }).observe(el);
}
