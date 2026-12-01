// summit3d.js (phones only): the summit hero, live, as the phone's first screen.
//
// On desktop the film climbs all the way up the mountain and ends on the summit. Phones skip the climb
// and open straight on the summit's final shot (the one "Skip the film" settles on, on desktop): the
// wind and snow move, "move" stands far off behind the snow range, and the
// hero's words settle in.
//
// It is built from the SAME world files as the film (sky, far ranges, summit, motes of light, the
// trekker, the 3D "move"), but only the summit's parts: no forest, no trail, no camps, no meadow. It
// draws into its own small canvas inside the hero, and it's kept light for phones:
//   - at most 1.5x pixels (the eye barely sees more on a small screen; the chip pays for every pixel)
//   - fewer motes of light, no antialiasing above 1x (the pixels are small enough already)
//   - it only draws while the hero is on screen and the tab is visible
//   - if the phone can't keep up (under ~30 fps for a few seconds) it quietly hands back to the still
//     picture of the same scene (assets/mobile/summit-still.webp), which is also what shows while
//     this loads, and what weak phones get instead (js/phone/phone.js decides).
// Nothing here is used on desktop.

import * as THREE from 'three';
import { createSky } from '../world/sky.js';
import { createMountains, createGround, smoothstep, trailPointAt } from '../world/terrain.js';
import { createSummitZone } from '../world/summit.js';
import { createMotes } from '../world/motes.js';
import { createTrekker } from '../world/trekker.js';
import { createCameraPath } from '../world/cameraPath.js';
import { createHeroWord } from '../world/heroword.js';
import { mood, setClimb } from '../world/palette.js';
import { WIND } from '../world/glsl.js';
import { SUMMIT } from '../world/journey.js';
import { paintMoveWord, wordStyle, wordPixelRatio } from './moveword.js';

const MAX_PIXEL_RATIO = 1.5;
const MOTES_ON_PHONES = 110;     // of the film's 220
const GROUND_REACH = 70;         // metres of land built around the summit (the film builds the whole mountain)
const GLIDE_SECONDS = 3.2;       // the camera's arrival (the same as "Skip the film" on desktop)
const SLOW_FPS = 30;             // below this for SLOW_FOR seconds: hand back to the still picture
const SLOW_FOR = 3;
// The film's clips, in the order its clip file holds them (film.js).
const CLIPS = ['idle', 'walk', 'jog', 'wave', 'sit', 'sitToStand', 'point', 'look', 'stretch', 'turnLeft', 'turnRight'];

// A portrait screen sees a much narrower slice of the world than the film's wide frame. The camera
// keeps the film's shot (where it stands and looks) but sees a little wider, and its picture is
// shifted so the trekker and the flag stand in the lower part of the screen, under the words.
const PORTRAIT = { fov: 48, shiftX: 0.62, shiftY: 0.0 };
// "move" stands this far off, behind the far range (as in world/heroword.js).
const WORD_DISTANCE = 4200;
// How softly the peaks cut its letters: the fade's width, in CSS pixels (about one).
const WORD_FEATHER = 2.2;

// A breath: hand the browser a moment between building steps (scrolls and taps are answered meanwhile).
const breathe = () => new Promise((resolve) => {
  if (globalThis.scheduler?.yield) scheduler.yield().then(resolve);
  else setTimeout(resolve, 0);
});

// hero: the hero element; still: true to draw one frame and return its picture (making the poster).
// stillPixelRatio: the pixel ratio for that one frame (the poster is drawn larger, then shrunk smoothly).
export async function createPhoneSummit({ hero, onSlow, still = false, stillPixelRatio = 2 }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'phone-summit';
  canvas.setAttribute('aria-hidden', 'true');
  hero.querySelector('.hero__poster').after(canvas);

  const dpr = still ? stillPixelRatio : Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: dpr < 1.25,
    alpha: false,
    powerPreference: 'default',
    preserveDrawingBuffer: still,
  });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.autoClear = false;
  renderer.debug.checkShaderErrors = false;

  // ---------- The world: the summit's parts only, in the summit's light ----------
  // Built in small steps, with a breath between them, so the phone stays smooth to scroll meanwhile.
  setClimb(1);   // sunrise (the palette's whole mood follows this one number: palette.js)
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 6000);
  const sky = createSky(scene, { sunLightDir: new THREE.Vector3(0.62, 0.32, -0.78) });
  await breathe();
  const cameraPath = createCameraPath();
  await breathe();
  const mountains = createMountains(scene);
  await breathe();
  // (only the land around the summit: the knoll he stands on and the slopes falling into the clouds)
  const [sx, sz] = SUMMIT.top;
  await createGround(scene, { region: { minX: sx - GROUND_REACH, maxX: sx + GROUND_REACH, minZ: sz - GROUND_REACH, maxZ: sz + GROUND_REACH }, pause: breathe });
  await breathe();
  const summit = await createSummitZone(scene, { sunDir: sky.sunDir, pause: breathe });
  await breathe();
  const motes = createMotes(scene);
  scene.traverse((o) => { if (o.isPoints) o.geometry.setDrawRange(0, MOTES_ON_PHONES); });
  const trekker = createTrekker(scene, renderer, camera, { clips: CLIPS, clipFile: 'assets/animations/clips.bin' });
  // (shade: false: on phones nothing dark is painted behind the words, only the word itself;
  //  watchColor: it repaints if its plum arrives late, with the phone stylesheet)
  //  painter, pixelRatio: plum with the sunrise's amber rim, painted at the phone's full pixel ratio (the same
  //  painter as the still picture's word: js/phone/moveword.js); mask: the range's outline, below)
  const rangeMask = createRangeMask();
  const heroWord = createHeroWord({
    el: hero.querySelector('.hero__move'),
    inner: hero.querySelector('.hero__inner'),
    shade: false,
    watchColor: true,
    painter: (ctx, el, pad, ratio) => paintMoveWord(ctx, wordStyle(el, pad, ratio)),
    pixelRatio: wordPixelRatio(),
    mask: { texture: rangeMask.texture, feather: WORD_FEATHER * dpr },
  });

  // ---------- The range's outline behind "move", drawn from this very scene ----------
  // Where the open sky lies behind the far range, seen from this camera: a flat sheet at "move"'s distance,
  // tested against the world's depth (as the word itself is), drawn into a small anti-aliased picture the
  // size of the canvas. The word fades out along its edge (world/heroword.js), so the peaks cut the letters
  // smoothly. Drawn again only when the canvas changes size (the camera's slow drift is far below a pixel
  // at that distance). The snow motes are left out, so they never punch holes in it.
  function createRangeMask() {
    const target = new THREE.WebGLRenderTarget(1, 1, { samples: 4, depthBuffer: true });
    target.texture.generateMipmaps = false;
    target.texture.minFilter = THREE.LinearFilter;
    const sheet = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        depthTest: true, depthWrite: false,
        uniforms: { uDepth: { value: 0 } },
        vertexShader: 'uniform float uDepth; void main() { gl_Position = vec4(position.xy, uDepth, 1.0); }',
        fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }',
      }),
    );
    sheet.frustumCulled = false;
    const sheetScene = new THREE.Scene();
    sheetScene.add(sheet);
    const flat = new THREE.Camera();
    const clear = new THREE.Color();
    let drawnFor = '';
    return {
      texture: target.texture,
      draw() {
        const size = renderer.getDrawingBufferSize(new THREE.Vector2());
        const key = `${size.x}x${size.y}`;
        if (key === drawnFor) return;
        drawnFor = key;
        target.setSize(size.x, size.y);
        const e = camera.projectionMatrix.elements;
        sheet.material.uniforms.uDepth.value = (e[10] * -WORD_DISTANCE + e[14]) / WORD_DISTANCE;
        const points = [];
        scene.traverse((o) => { if (o.isPoints && o.visible) { points.push(o); o.visible = false; } });
        renderer.getClearColor(clear);
        const alpha = renderer.getClearAlpha();
        renderer.setRenderTarget(target);
        renderer.setClearColor(0x000000, 0);
        renderer.clear();
        renderer.render(scene, camera);   // (for its depth)
        renderer.clear(true, false, false);   // (its colours wiped, its depth kept)
        renderer.render(sheetScene, flat);
        renderer.setRenderTarget(null);
        renderer.setClearColor(clear, alpha);
        points.forEach((o) => { o.visible = true; });
      },
    };
  }

  sky.applyMood();
  mountains.userData.applyMood();

  // ---------- Where he stands: the end of the trail, facing the sunrise (as in the film) ----------
  const end = cameraPath.stops[cameraPath.stops.length - 1];
  const shot = end.shot;
  const trekPos = new THREE.Vector3();
  const s = cameraPath.update(camera, 1, 1 / 60, true);
  trailPointAt(s, trekPos);
  const heading = Math.atan2(sky.sunDir.x * 60, sky.sunDir.z * 60);
  trekker.ready.then(() => {
    trekker.place(trekPos.x, trekPos.z, heading);
    trekker.teleport();
    trekker.setLightLevel(mood.character.level, mood.character.tint);
  }).catch((e) => console.warn('[phone summit] trekker', e));

  // ---------- The shot: the final summit shot, from the very first frame ----------
  // (no glide in from further down the slope: the live scene fades in over its own still picture, which
  // is this exact shot, so nothing in the picture moves when it takes over, and "move" stays cut by the
  // same peaks. Phone fix 1, item 2.)
  const focus = cameraPath.focus;
  focus.look.copy(shot.look);
  focus.pos.copy(shot.pos).lerp(shot.look, -0.25);
  focus.pos.y += 3;
  focus.w = 0;
  let glide = 1;   // 0..1 through the arrival (always finished: see above)
  const easeOut = (t) => 1 - Math.pow(1 - t, 2);   // (gsap's power2.out)

  // ---------- Size: the canvas fills the hero ----------
  let width = 0, height = 0;
  function fit() {
    const w = hero.clientWidth, h = hero.clientHeight;
    if (w === width && h === height) return;
    width = w; height = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (w < h) {
      camera.fov = PORTRAIT.fov;
      // (shift the picture: a view offset moves the frame without turning the camera)
      camera.setViewOffset(w, h, PORTRAIT.shiftX * w, PORTRAIT.shiftY * h, w, h);
    } else {
      camera.fov = 40;
      camera.clearViewOffset();
    }
    camera.updateProjectionMatrix();
  }
  fit();
  window.addEventListener('resize', fit);

  // ---------- His calm loop on the summit: breathing, looking out, a stretch now and then ----------
  const REST = { look: 9, lookEnd: 15, stretch: 24 };
  let restClock = 0;
  function restBeat(dt) {
    restClock += dt;
    trekker.setLoop(restClock > REST.look && restClock < REST.lookEnd ? 'look' : null);
    if (restClock > REST.stretch && !trekker.playing('stretch')) { trekker.play('stretch'); restClock = 0; }
  }

  // ---------- One frame ----------
  const rect = { left: 0, top: 0, width: 0, height: 0 };
  let time = 0;
  function frame(dt) {
    fit();
    time += dt;
    if (glide < 1) {
      glide = Math.min(glide + dt / GLIDE_SECONDS, 1);
      focus.w = 1 - easeOut(Math.max(0, (glide * GLIDE_SECONDS - 0.2) / (GLIDE_SECONDS - 0.2)));
    }
    cameraPath.update(camera, 1, dt, false);
    mountains.userData.setRise(smoothstep(62, 118, camera.position.y));
    restBeat(dt);
    summit.update(time, mood.climb);
    motes.update(time, smoothstep(0.86, 0.98, mood.climb), camera);
    sky.update(time, camera, renderer.getPixelRatio());
    WIND.time.value = time;
    trekker.update(dt, time);
    rangeMask.draw();
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(scene, camera);
    rect.width = width; rect.height = height;
    const r = canvas.getBoundingClientRect();
    rect.left = r.left; rect.top = r.top;
    heroWord.render(renderer, camera, rect);
  }

  // Prepare every shader before the first frame (a frame that compiles them on the spot stutters).
  await renderer.compileAsync(scene, camera).catch(() => {});
  await breathe();
  await heroWord.compile(renderer).catch(() => {});
  await breathe();
  await trekker.ready.catch(() => {});
  await breathe();

  if (still) {
    // Settle him and the snow, then one clean frame.
    for (let i = 0; i < 90; i++) frame(1 / 60);
    return { canvas, renderer, scene, camera };   // (scene and camera: for drawing the range's outline, the mask of the HTML "move")
  }

  // ---------- The loop: only while the hero is on screen and the tab is visible ----------
  let onScreen = true, running = false, last = 0, raf = 0;
  let slowTime = 0, fpsFrames = 0, fpsClock = 0, gaveUp = false;
  function loop(now) {
    raf = 0;
    if (!running) return;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
    last = now;
    frame(dt);
    // Can this phone keep up? Measured over one-second windows, once the glide has begun.
    fpsFrames++; fpsClock += dt;
    if (fpsClock >= 1) {
      const fps = fpsFrames / fpsClock;
      slowTime = fps < SLOW_FPS ? slowTime + fpsClock : 0;
      fpsFrames = 0; fpsClock = 0;
      if (slowTime >= SLOW_FOR && !gaveUp) { gaveUp = true; stop(); onSlow?.(); return; }
    }
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (running || gaveUp || !onScreen || document.hidden) return;
    running = true; last = 0;
    raf = requestAnimationFrame(loop);
  }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; onScreen ? start() : stop(); }).observe(hero);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  // The first frame, drawn before showing the canvas (so it never shows empty).
  frame(1 / 60);
  start();
  return {
    canvas,
    // (resolves when the arrival has finished: the soft vibration, js/phone/phone.js)
    arrived: new Promise((resolve) => { const check = () => (glide >= 1 ? resolve() : setTimeout(check, 200)); check(); }),
    dispose() { stop(); renderer.dispose(); canvas.remove(); },
  };
}
