// Camera paths. Each key: p (0..1 scroll progress through the view),
// t target, r distance, az azimuth (deg, 0 = looking from +z), el elevation,
// fov, sx/sy optional screen offset (fraction of the view).
export const CAMS = {
  default: [{ p: 0, t: [0, 4, 0], r: 40, az: 30, el: 18 }],

  // Home hero: the connected farm, huge, drifting round as you scroll
  hero: [
    { p: 0, t: [6, 1, -2], r: 44, az: 36, el: 30, fov: 34, sx: -0.1, sy: -0.06 },
    { p: 0.5, t: [8, 1, -2], r: 36, az: 50, el: 38, fov: 34, sx: -0.06, sy: -0.04 },
    { p: 1, t: [10, 1, -2], r: 28, az: 66, el: 46, fov: 34 },
  ],
  farmWide: [
    { p: 0, t: [2, 4, -2], r: 66, az: -20, el: 16 },
    { p: 1, t: [2, 4, -2], r: 56, az: 20, el: 26 },
  ],
  farmTop: [
    { p: 0, t: [2, 0, -2], r: 70, az: 0, el: 58 },
    { p: 1, t: [2, 0, -2], r: 60, az: 35, el: 40 },
  ],
  // sticky list: walks along the farm, one stop per item
  farmWalk: [
    { p: 0, t: [-9, 4, 0], r: 44, az: -34, el: 14 },
    { p: 0.33, t: [-1, 4, -1], r: 46, az: 10, el: 18 },
    { p: 0.66, t: [8, 4, -2], r: 46, az: 28, el: 16 },
    { p: 1, t: [16, 6, -3], r: 54, az: 40, el: 20 },
  ],

  capeFront: [
    { p: 0, t: [1.5, 3.4, 0], r: 44, az: -22, el: 12 },
    { p: 1, t: [1.5, 3.4, 0], r: 38, az: 22, el: 20 },
  ],
  capeClose: [
    { p: 0, t: [0, 2.5, 4], r: 14, az: -12, el: 6 },
    { p: 1, t: [0, 4, 3], r: 12, az: 14, el: 16 },
  ],
  federalFront: [
    { p: 0, t: [-1, 6, 0], r: 58, az: -28, el: 10 },
    { p: 1, t: [-1, 6, 0], r: 52, az: 12, el: 18 },
  ],
  federalDoor: [
    { p: 0, t: [-3, 3.4, 7], r: 13, az: -8, el: 4 },
    { p: 1, t: [-3, 4.4, 7], r: 11, az: 10, el: 10 },
  ],
  federalRoof: [
    { p: 0, t: [-3, 11, 0], r: 24, az: 40, el: 26 },
    { p: 1, t: [-3, 11, 0], r: 20, az: 80, el: 34 },
  ],
  lighthouse: [
    { p: 0, t: [3, 9, 2], r: 58, az: 30, el: 6 },
    { p: 1, t: [3, 13, 2], r: 48, az: 62, el: 14 },
  ],
  // One slow climb over the whole "One studio" section: the full tower at the top
  // of the section, the lantern filling the frame at the bottom. Two keys only,
  // so the zoom never pauses or reverses between steps.
  lighthouseClimb: [
    { p: 0, t: [3, 9, 2], r: 58, az: 30, el: 6 },
    { p: 1, t: [0, 19.5, 0], r: 17, az: 64, el: -4 },
  ],
  lanternUp: [
    { p: 0, t: [0, 19, 0], r: 24, az: 20, el: -10 },
    { p: 1, t: [0, 19, 0], r: 20, az: 70, el: 0 },
  ],
  meeting: [
    { p: 0, t: [0, 12, 0], r: 62, az: 26, el: 6 },
    { p: 1, t: [0, 12, 0], r: 54, az: 52, el: 14 },
  ],
  steeple: [
    { p: 0, t: [0, 19, 5.3], r: 24, az: 30, el: 2 },
    { p: 1, t: [0, 23, 5.3], r: 20, az: 70, el: 10 },
  ],
  mill: [
    { p: 0, t: [2, 10, 0], r: 130, az: 24, el: 12 },
    { p: 1, t: [2, 10, 0], r: 118, az: 48, el: 20 },
  ],
  millClose: [
    { p: 0, t: [6, 14, 6], r: 46, az: -14, el: 8 },
    { p: 1, t: [6, 18, 6], r: 40, az: 18, el: 14 },
  ],
  queen: [
    { p: 0, t: [0, 6, 2], r: 46, az: -30, el: 8 },
    { p: 1, t: [0, 6, 2], r: 40, az: 10, el: 16 },
  ],
  turret: [
    { p: 0, t: [-5.5, 9, 4.4], r: 18, az: -40, el: 4 },
    { p: 1, t: [-5.5, 11, 4.4], r: 15, az: 0, el: 14 },
  ],
  // footer: the farm seen from high up, turning slowly (spin adds to az)
  footer: [
    { p: 0, t: [4, 0, -2], r: 92, az: -40, el: 46 },
    { p: 1, t: [4, 0, -2], r: 70, az: -20, el: 34 },
  ],
  // card thumbnails: static three-quarter views
  card: [
    { p: 0, t: [0, 5, 0], r: 50, az: 18, el: 14 },
    { p: 1, t: [0, 5, 0], r: 46, az: 38, el: 18 },
  ],
};

// Per-model framing for generic card views
export const FRAME = {
  farm: { t: [2, 4, -2], r: 64 },
  cape: { t: [1, 3, 0], r: 34 },
  federal: { t: [-1, 6, 0], r: 46 },
  lighthouse: { t: [3, 9, 2], r: 58 },
  meetinghouse: { t: [0, 12, 0], r: 62 },
  mill: { t: [0, 10, 0], r: 112 },
  queen: { t: [0, 6, 2], r: 44 },
};
