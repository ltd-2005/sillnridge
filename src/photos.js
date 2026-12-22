// Every photo slot on the site, grouped into generation batches.
// Numbers and file names are derived from this order, so renumbering is one change here.
// A slot shows its line-drawing stand-in until `ready: true` and the file is in public/images/.
export const BATCHES = [
  {
    name: 'The connected farm at dusk',
    note: 'The footer picture. Blue-hour light, one warm window, slightly dark overall so light text reads on top.',
    photos: [
      { slot: 'footer', slug: 'connected-farm-at-dusk', ratio: '16:9', size: '2560 x 1440', people: true, ready: true },
    ],
  },
  {
    name: 'Old-house details by day',
    note: 'Marquee pills. Same soft overcast daylight, same muted palette, all shot at the same close distance so the pills match.',
    photos: [
      { slot: 'pill-01', slug: 'cape-clapboard-corner', ratio: '16:9', size: '1600 x 900', ready: true },
      { slot: 'pill-02', slug: 'six-over-six-sash-window', ratio: '16:9', size: '1600 x 900', ready: true },
      { slot: 'pill-03', slug: 'red-barn-sliding-door', ratio: '16:9', size: '1600 x 900', ready: true },
      { slot: 'pill-05', slug: 'meetinghouse-belfry', ratio: '16:9', size: '1600 x 900', ready: true },
    ],
  },
  {
    name: 'Coast and mill in morning fog',
    note: 'Marquee pills. Pale sea-fog morning light on both, cooler than batch 2 but the same grain and palette.',
    photos: [
      { slot: 'pill-04', slug: 'lighthouse-lantern-in-fog', ratio: '16:9', size: '1600 x 900', ready: true },
      { slot: 'pill-06', slug: 'brick-mill-arched-windows', ratio: '16:9', size: '1600 x 900', ready: true },
    ],
  },
];

export const PHOTOS = BATCHES.flatMap((b, bi) => b.photos.map((p) => ({ ...p, batch: bi + 1 })))
  .map((p, i) => ({ ...p, n: i + 1, file: `${i + 1}-${p.slug}.jpg` }));

export const photoFor = (slot) => PHOTOS.find((p) => p.slot === slot && p.ready) || null;
export const slotNumber = (slot) => PHOTOS.find((p) => p.slot === slot)?.n;
