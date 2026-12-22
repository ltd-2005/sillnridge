// Writes docs/image-prompts.md from src/photos.js. Run: npm run prompts
import { writeFileSync } from 'node:fs';
import { BATCHES, PHOTOS } from '../src/photos.js';

const STYLE = 'Documentary architectural photograph of an old Maine building, natural light, muted warm palette of weathered white paint, grey-green, faded barn red and granite grey with one clear cobalt-blue note where it fits (a door, a shutter, a painted sash), fine film grain, real materials with honest wear: flaking paint, wavy old glass, lichen on granite.';
const AVOID = 'Avoid: mirrored halves, centred subjects, matching pairs, tidy rows, one-point straight-on views, a catalogue-perfect look; faces, anyone facing the camera, blurred faces, portraits; readable text, signs, logos, modern cars, vinyl siding, plastic windows; HDR glow, oversaturated colour, fisheye, drone look; any white or coloured border, frame, mat, rounded corners, drop shadow, letterbox bars, vignette box, watermark, logo, sparkle or text in a corner, and never a photo of a printed or framed picture.';
const EDGE = 'EDGE TO EDGE: the photograph fills the whole canvas to all four edges, with no border, frame or corner mark.';

const PROMPT = {
  footer: {
    title: 'The connected farm at dusk (footer)',
    crops: 'Fills the footer drawing sheet behind a slowly turning line drawing and the big SILL& / RIDGE wordmark, and pans slowly (about 2% each way, up to 8% zoom). Desktop keeps the middle 86% of the width; phones keep only the middle 18% of the width, full height.',
    subject: 'A connected Maine farm at blue hour seen from a low rise: big white house, little house, back house and a large weathered barn joined in one long stepping line, a dry-stone wall in the foreground, bare maples, the last cobalt light in the sky and one warm lit window in the little house. One person, small and seen from behind at a distance, walks along the wall toward the barn carrying a lantern.',
    comp: 'COMPOSITION: a three-quarter view from off to the left so the line of buildings runs away at an angle, the barn larger and right of centre, the walking figure inside the middle half of the frame; keep the top-left and bottom-right calmer and darker for the wordmark; uneven tree spacing, a slightly leaning fence post.',
  },
  'pill-01': {
    title: 'Cape clapboard corner',
    subject: 'The weathered corner board of a white clapboard Cape Cod house, paint flaking along the lower courses, the edge of a dark shutter and a granite step catching soft overcast light.',
    comp: 'COMPOSITION: seen at an angle from the left so the clapboards run diagonally across the frame, the corner board just right of centre inside the middle band, one clapboard slightly sprung.',
  },
  'pill-02': {
    title: 'Six-over-six sash window',
    subject: 'A wooden 6-over-6 double-hung sash window with wavy old glass and fresh putty lines, a cobalt-blue painted sash, set in grey-green clapboards, bare branches reflected in two panes.',
    comp: 'COMPOSITION: shot from below and to the right so the window is a leaning trapezoid, the sash slightly open at the bottom, uneven reflections across the panes.',
  },
  'pill-03': {
    title: 'Red barn sliding door',
    subject: 'The faded red board-and-batten end of a Maine barn with a big sliding door on an iron track and X-bracing, soft daylight raking across the boards.',
    comp: 'COMPOSITION: an angled view from the right so the door recedes, the X-brace off centre, the door left a hand-width open, one missing batten.',
  },
  'pill-04': {
    title: 'Lighthouse lantern in fog',
    subject: 'The iron lantern room and gallery railing at the top of a white Maine lighthouse against pale morning sea fog, rust streaks under the railing.',
    comp: 'COMPOSITION: looking up from below and to one side so the lantern tilts in the frame, sitting a little left of centre in the middle band, fog thicker on one side.',
  },
  'pill-05': {
    title: 'Meetinghouse belfry',
    subject: 'The white wooden belfry and shingled spire of a New England meetinghouse with arched louvred openings, against a flat soft winter sky.',
    comp: 'COMPOSITION: a steep three-quarter angle from below so the spire leans away, the belfry just right of centre, one louvre slightly askew.',
  },
  'pill-06': {
    title: 'Brick mill and arched windows',
    subject: 'A long brick textile-mill wall with tall arched windows running into the distance, lime mortar joints, a river edge along the bottom, pale morning fog.',
    comp: 'COMPOSITION: a raking view along the wall from the left so the arches shrink into the fog, the nearest arch off centre, uneven glass in a few panes.',
  },
};

const crop = (p) => (p.slot.startsWith('pill') ? 'A small rounded pill between marquee words such as "Sash" and "Clapboard" (about 150 x 88 px on desktop). The pill is 1.7:1, so it keeps the middle 96% of the width and the full height. Bold, simple subject in the middle band, no people.' : PROMPT[p.slot].crops);

let md = `# Sill & Ridge image prompts (${PHOTOS.length} photos)

Each prompt is self-contained: paste one prompt per image. Save each file under the exact name given (number first, then the slug) and send them back; I put them into their slots. Numbers follow the batches, so photos that must match have neighbouring numbers. Only the name matters: the site finds each file by its slot in \`src/photos.js\`.

## Batches

Generate each batch in one sitting with the same tool and settings, so its photos match.

${BATCHES.map((b, i) => { const ps = PHOTOS.filter((p) => p.batch === i + 1); return `- **Batch ${i + 1}: ${b.name}** (photo${ps.length > 1 ? `s ${ps[0].n} to ${ps.at(-1).n}` : ` ${ps[0].n}`}): ${b.note}`; }).join('\n')}

## How the pictures are cropped

- **Photo pills (photos ${PHOTOS.filter((p) => p.slot.startsWith('pill')).map((p) => p.n).join(', ')}):** shown as small 1.7:1 rounded pills inside the marquees on every page. A 16:9 image keeps the middle 96% of its width. Keep one bold, simple subject in the middle band. No people.
- **Footer photo (photo ${PHOTOS.find((p) => p.slot === 'footer').n}):** fills the footer behind the line drawing and pans slowly. Desktop keeps the middle 86% of the width; phones keep only the middle 18%, full height. Keep the subject within the middle half of the frame, slightly off centre.

## Rules for the edges

Every image must fill the canvas to all four edges: no border, frame, mat, rounded corners, shadow, letterbox bars, watermark or corner mark. A generator's own corner watermark (such as a sparkle) can't be removed by a prompt: regenerate it or switch tool, and don't save that file. If you like, I can make the import step trim a plain border automatically as a safety net.

## People

${PHOTOS.filter((p) => p.people).length} of ${PHOTOS.length} photos includes a person (photo ${PHOTOS.filter((p) => p.people).map((p) => p.n).join(', ')}), seen from behind at a distance with no face visible. The pills never include people.

**Shared style:** ${STYLE}

**Shared Avoid list:** ${AVOID.replace('Avoid: ', '')}
`;

BATCHES.forEach((b, i) => {
  const ps = PHOTOS.filter((p) => p.batch === i + 1);
  md += `\n# Batch ${i + 1}: ${b.name} (photo${ps.length > 1 ? `s ${ps[0].n} to ${ps.at(-1).n}` : ` ${ps[0].n}`})\n\n${b.note}\n`;
  ps.forEach((p) => {
    const t = PROMPT[p.slot];
    md += `\n## ${p.n}. ${t.title}\n\n**File:** \`${p.file}\` · **Slot:** ${p.slot} · **Aspect:** ${p.ratio}, ${p.size}\n\n**Crops:** ${crop(p)}\n\n> ${p.ratio} aspect ratio, ${p.size}. ${t.subject} ${t.comp} ${STYLE} ${EDGE} ${AVOID}\n`;
  });
});

writeFileSync(new URL('../docs/image-prompts.md', import.meta.url), md);
console.log('wrote docs/image-prompts.md with', PHOTOS.length, 'prompts');
