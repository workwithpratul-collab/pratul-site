// journey.js: the script of the film. Pure data, no 3D code.
//
// Two things live here:
//  1. PLACES: where everything stands on the map (x, z in metres, -z = "forward", north).
//  2. THE TIMELINE: how the scroll (0 at the top of the page, 1 at the bottom) is shared
//     between the four zones, where the trekker stops, and how the light changes.
//
// Other files read this, so changing the pacing of the film means editing numbers here only.

// =====================================================================
// 1. PLACES
// =====================================================================
// The recording on each camp's screen (1600 x 770, about 27 s, looping). Which project plays where is set in
// content/projects.json (featured.filmCamp); tools/build-projects.mjs writes this list. Don't edit it by hand.
const CAMP_VIDEOS = {
// projects:camp-videos (made by tools/build-projects.mjs from content/projects.json)
  'dermae': 'recordings/hd/dermae.mp4',   // the lake: DERMAÉ
  'kings-garden': 'recordings/hd/kings-garden.mp4',   // the hut: E-commerce plant nursery
  'trinetra': 'recordings/hd/trinetra.mp4',   // the sign: Advertising & branding agency
// /projects:camp-videos
};

// The three project landmarks along the trail. Each plays its project's video on a surface of
// its own: a lake's still water, a stone hut's glowing window, a trail signboard. For each:
//   kind     'lake', 'hut' or 'sign' (built by landmarks.js)
//   stop     where the trekker stops on the trail to watch
//   screen   the middle of the video surface on the map (it turns to face `view`)
//   view     where the camera stands for the arrival shot: almost straight in front of the video,
//            close enough that it fills a good part of the screen, with the trekker just to one side
//   viewHeight / lookHeight   how high the camera stands, and the height it looks at (metres
//            above the ground there; for the lake, above the water)
// The arrival shots (the same rules at all three landmarks, found by a framing search): the
// project is the hero, seen from the front and filling about half the frame; the trekker steps
// off the trail to "spot", beside the project and about level with it, so he is fully in frame,
// small (about a quarter of its height), a third of the way in from one edge, pointing at it and
// never in front of it. view / viewHeight: the camera; look / lookHeight: where it looks.
export const CAMPS = [
  {
    // A small, still mountain lake where the first camp was: the project plays as a reflection
    // on the water, seen from above the shore as the surface settles mirror-clear.
    id: 'dermae',
    kind: 'lake',
    stop: [-0.5, -144],
    screen: [6.4, -145.8],
    radius: 5.4,
    spot: [1.87, -150.32],     // where the trekker steps to and stands (see "the arrival shots" above)
    view: [-5.19, -142.69],
    viewHeight: 7.5,           // (for the lake: above the water)
    look: [4.59, -147.61],
    lookHeight: 0.33,
    video: CAMP_VIDEOS['dermae'],
    label: 'label-dermae',
  },
  {
    // A stone shepherd's hut on the valley side of the ridge: the film plays through its big window.
    id: 'kings-garden',
    kind: 'hut',
    stop: [36, -174.6],
    screen: [37.3, -179.5],
    spot: [34.46, -177.46],
    view: [42.46, -171.94],
    viewHeight: 1.4,
    look: [36.56, -178.82],
    lookHeight: 1.11,
    blendIn: 0.022,   // the trail passes right by this camera spot: take over only at the very end
    video: CAMP_VIDEOS['kings-garden'],
    label: 'label-kings-garden',
  },
  {
    // A weathered trail signboard at a fork in the path: the film plays on the board's face.
    id: 'trinetra',
    kind: 'sign',
    stop: [101, -165.3],
    screen: [103.2, -160.9],
    spot: [102.14, -165.4],
    view: [93.19, -159.58],
    viewHeight: 3.6,
    look: [102.72, -162.69],
    lookHeight: 1.3,
    video: CAMP_VIDEOS['trinetra'],
    label: 'label-trinetra',
  },
];

// The meadow: the open, flat spot where the gear check will happen (Phase 4).
export const MEADOW = {
  centre: [158, -238],      // the middle of the rolling grassland
  stop: [161, -246],        // where the trekker stops (and stands, or sits, beside the mat)
  mat: [162.3, -245.8],     // the gear-check mat, just off the trail on the right, long side along it
  // The camera comes down close on the far side of the mat and looks down onto it, like a photo
  // of kit laid out before a climb: the flat-lay fills the frame, the trekker sits just beyond it.
  view: [164.35, -245.66],
  viewHeight: 2.55,
  look: [161.95, -245.86],  // between the mat and the trekker: the whole kit, and him behind it
  lookHeight: 0.25,
};

// The summit: the end of the trail, with the flag ("Book a call") beside it.
export const SUMMIT = {
  top: [193, -340],
  flag: [196.4, -342.6],
};

// =====================================================================
// 2. THE TIMELINE
// =====================================================================
// How many screen-heights of scrolling the whole film lasts (the film part of the page is this
// + 1 screens tall).
export const FILM_SCREENS = 13;

// The trekker's top speed when the film is keeping up with the scroll, in metres per second:
// a brisk pace his walk (and, above 2.4 m/s, his light jog) can match step for step.
export const MAX_WALK_SPEED = 3.8;
// If you scroll faster than that, the film falls behind. It never stays behind long: the
// further back he is, the faster he goes (blending into a jog), closing the gap with a time
// constant of CATCH_UP_SECONDS, and never slower than CATCH_UP_MIN_SPEED until he has caught up
// (so the last few metres don't drag on). Over CATCH_UP_MAX_SPEED the camera would rush.
export const CATCH_UP_SECONDS = 0.35;
export const CATCH_UP_MIN_SPEED = 8;
export const CATCH_UP_MAX_SPEED = 55;
// A gap bigger than this (metres of trail) would take more than about 1.5 s to walk: the film
// skips ahead behind a short, soft mist dissolve instead (a long flick, a scrollbar drag).
export const MIST_SKIP_METRES = 50;
// And a limit in time, whatever the distance: if the film shows a spot the scroll left more than this
// many seconds ago (a long, steady jog just under the skip distance, or a pause at a stop), it skips
// ahead under the same mist. The mist takes ~0.45 s to cover, so the film is never seen more than
// ~1.5 s behind.
export const MAX_LAG_SECONDS = 1.1;

// Each zone's share of the scroll (they add up to 1): base camp 15%, ridge 40%, meadow 25%, summit 20%.
export const ZONES = [
  { key: 'night', name: 'Base camp', from: 0.0, to: 0.15 },
  { key: 'predawn', name: 'The ridge', from: 0.15, to: 0.55 },
  { key: 'firstLight', name: 'The meadow', from: 0.55, to: 0.8 },
  { key: 'sunrise', name: 'The summit', from: 0.8, to: 1.0 },
];

// Where the trekker is at each moment. Between two entries the trekker walks, easing in and
// out, so the film always slows down to a stop at each place. An entry with `hold` keeps the
// trekker still for that long: time to look around.
//   at: 'start', a camp id, 'meadow' or 'summit'
export const STOPS = [
  { at: 'start', p: 0.0, hold: 0.035 },          // the opening shot at base camp
  { at: 'dermae', p: 0.215, hold: 0.05 },        // through the forest, up onto the ridge
  { at: 'kings-garden', p: 0.345, hold: 0.05 },
  { at: 'trinetra', p: 0.47, hold: 0.05 },
  { at: 'meadow', p: 0.635, hold: 0.085 },       // the gear check: a longer pause
  { at: 'summit', p: 0.95, hold: 0.05 },         // the end: turn, wave, Book a call
];

// The light: how far through the day (palette.js "climb": 0 night ... 1 sunrise) we are at
// points of the scroll. In between, it blends smoothly. The ridge camps keep the deep pre-dawn
// (DERMAÉ keeps exactly the light it had in Phase 1), first light breaks as we reach the
// meadow, and the sun rises as we reach the top.
export const LIGHT = [
  [0.0, 0.0],
  [0.04, 0.0],
  [0.215, 0.267],
  [0.52, 0.43],
  [0.64, 0.667],
  [0.72, 0.7],
  [0.95, 1.0],
];

// The altitude meter: base camp and summit, in metres (a believable Himalayan trek).
export const ALTITUDE = { base: 2850, summit: 4410 };
