// HTML building blocks shared by every page.
import { photoFor } from '../src/photos.js';
export const NAV = [
  ['story.html', 'Studio'],
  ['method.html', 'Method'],
  ['work.html', 'Work'],
  ['services.html', 'Services'],
  ['journal.html', 'Journal'],
];

export const ALL_PAGES = [
  ['index.html', 'Home'],
  ['story.html', 'Studio'],
  ['method.html', 'Method'],
  ['work.html', 'Work'],
  ['project.html', 'Hale House'],
  ['services.html', 'Services'],
  ['preservation.html', 'Preservation'],
  ['journal.html', 'Journal'],
  ['journal-story.html', 'Field note'],
  ['regions.html', 'Regions'],
  ['drawings.html', 'Drawings'],
  ['careers.html', 'Careers'],
  ['contact.html', 'Contact'],
];

export const esc = (s) => String(s).replace(/&(?![a-z#0-9]+;)/g, '&amp;');

export function btn(label, href = 'contact.html', kind = '') {
  return `<a class="btn ${kind}" href="${href}"><span class="btn-roll"><span>${label}</span><span aria-hidden="true">${label}</span></span></a>`;
}

export function decoy(label, kind = '') {
  return `<button class="btn ${kind}" type="button" data-decoy><span class="btn-roll"><span>${label}</span><span aria-hidden="true">${label}</span></span></button>`;
}

export const cap = (t, cls = '') => `<p class="cap ${cls}"><i class="sq"></i>${t}</p>`;

export function view(model, cam, { cls = '', hero = false, progress = '', spin = 0 } = {}) {
  return `<div class="view ${cls}" data-view data-model="${model}" data-cam="${cam}"${spin ? ` data-spin="${spin}"` : ''}${hero ? ' data-hero="1"' : ''}${progress ? ` data-progress="${progress}"` : ''} role="img" aria-label="Line drawing of a ${LABEL[model]}"></div>`;
}

export const LABEL = {
  farm: 'connected farm: big house, little house, back house and barn',
  cape: 'Cape Cod cottage with dormers',
  federal: "Federal sea captain's house with widow's walk",
  lighthouse: "lighthouse with keeper's house",
  meetinghouse: 'meetinghouse with steeple',
  mill: 'brick textile mill with stair tower',
  queen: 'Queen Anne house with turret and porch',
};

// small line icons (24px grid)
export const ICON = {
  house: '<path d="M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6"/>',
  window: '<path d="M6 3h12v18H6zM6 12h12M12 3v18M6 7.5h12M6 16.5h12"/>',
  rule: '<path d="M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2"/>',
  lime: '<path d="M4 20h16M6 20V9l6-5 6 5v11M9 13h6M9 16h6"/>',
  ledger: '<path d="M5 3h11l3 3v15H5zM8 9h8M8 13h8M8 17h5"/>',
  crew: '<path d="M4 20l4-9 4 9M16 20V8M13 8h6M8 11h0M3 20h18"/>',
  key: '<circle cx="7.5" cy="12" r="4"/><path d="M11.5 12H21M17 12v3.5M20 12v2.5"/>',
  sill: '<path d="M3 17h18v3H3zM5 17V7h14v10M5 12h14M12 7v10"/>',
};
export const icon = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.3">${ICON[k]}</g></svg>`;

// mini drawings for marquee pills
const PILL = {
  gable: '<path d="M6 30V16L20 6l14 10v14zM12 30v-7h5v7M23 18h6v5h-6zM11 18h5v4h-5zM26 30V9"/><path d="M24 9h4v5"/>',
  light: '<path d="M17 34 18.5 12h3L23 34zM16 12h8M17 12V8h6v4M18 8l2-3 2 3M8 34h24M18.5 20h3M18 27h4"/>',
  steeple: '<path d="M10 34V20h20v14M10 20l10-6 10 6M17 14V9h6v5M18 9l2-6 2 6M18 34v-6h4v6"/>',
  barn: '<path d="M6 34V18l7-9h14l7 9v16zM14 34V24h12v10M14 24l12 10M26 24 14 34M18 14h4v4h-4z"/>',
  mill: '<path d="M4 34V16h22v18M26 34V22h10v12M8 20h3v3H8zM14 20h3v3h-3zM20 20h3v3h-3zM8 27h3v3H8zM14 27h3v3h-3zM20 27h3v3h-3zM31 22V4h3v18"/>',
  window: '<path d="M12 4h16v30H12zM12 19h16M20 4v30M12 11.5h16M12 26.5h16M9 34h22"/>',
};
// Photo pills: each slot shows a stand-in line drawing until its photo is marked
// ready in src/photos.js (file in public/images/). Prompts: docs/image-prompts.md
const PILL_SLOTS = ['gable', 'window', 'barn', 'light', 'steeple', 'mill'];
export const pill = (k, n) => {
  const slot = `pill-${String(n).padStart(2, '0')}`;
  const ph = photoFor(slot);
  const inner = ph ? `<img src="images/${ph.file}" alt="" width="360" height="203" loading="lazy" decoding="async">` : `<svg viewBox="0 0 40 38"><g fill="none" stroke="currentColor" stroke-width="1.2">${PILL[k]}</g></svg>`;
  return `<span class="pill mq-item${ph ? ' has-photo' : ''}" data-slot="${slot}" aria-hidden="true">${inner}</span>`;
};

export function marquee(items, { reverse = false, size = '', offset = 0 } = {}) {
  const row = items.map((w, i) => {
    const n = ((i + offset) % PILL_SLOTS.length) + 1;
    return `<span class="mq-word mq-item"><span>${w}</span></span>${pill(PILL_SLOTS[n - 1], n)}`;
  }).join('');
  return `<section class="marquee ${size}" data-marquee${reverse ? ' data-reverse' : ''} aria-label="${items.join(', ')}"><div class="mq-track"><div class="mq-row">${row}</div><div class="mq-row" aria-hidden="true">${row}</div></div></section>`;
}

export function header(active) {
  const links = NAV.map(([h, t]) => `<a href="${h}" class="nav-link${active === h ? ' is-active' : ''}">${t}</a>`).join('');
  return `<header class="hdr">
  <a class="logo" href="index.html" aria-label="Sill &amp; Ridge home">SILL&amp;RIDGE</a>
  <nav class="nav" aria-label="Main">${links}</nav>
  <div class="hdr-right">
    <a class="nav-link" href="regions.html">Regions</a>
    ${btn('Book a survey', 'contact.html', 'btn-ink')}
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu"><span></span><span></span><span class="sr">Menu</span></button>
  </div>
</header>
<div class="menu" id="menu" hidden>
  <nav aria-label="All pages">${ALL_PAGES.map(([h, t], i) => `<a href="${h}"><small>${String(i + 1).padStart(2, '0')}</small>${t}</a>`).join('')}</nav>
</div>`;
}

export function footer() {
  const links = [['story.html', 'Studio'], ['method.html', 'Method'], ['work.html', 'Work'], ['project.html', 'Hale House'], ['services.html', 'Services'], ['preservation.html', 'Preservation'], ['journal.html', 'Journal'], ['regions.html', 'Regions'], ['drawings.html', 'Drawings'], ['careers.html', 'Careers'], ['contact.html', 'Contact']];
  return `<footer class="ftr" data-footer data-dark>
  <div class="ftr-sheet" data-sheet>
    <div class="ftr-art">
      <div class="ftr-photo" data-slot="footer-01" aria-hidden="true"></div>
      ${view('farm', 'footer', { cls: 'ftr-view', spin: 2.2 })}
    </div>
    <p class="ftr-word" aria-label="Sill and Ridge"><span class="fw fw-1">SILL&amp;</span><span class="fw fw-2">RIDGE</span></p>
    <p class="ftr-line">Old houses, <b>kept standing</b>. Book a survey and we walk the whole building with you, cellar to ridge.</p>
    <div class="ftr-cta">${btn('Book a survey', 'contact.html', 'btn-light')}</div>
    <nav class="ftr-links" aria-label="Footer">${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
    <dl class="ftr-block">
      <div><dt>Studio</dt><dd>14 Front Street, Bath, Maine 04530</dd></div>
      <div><dt>Phone</dt><dd>(207) 555 0148</dd></div>
      <div><dt>Sheet</dt><dd>13 of 13</dd></div>
      <div><dt>Scale</dt><dd>1:100</dd></div>
      <div><dt>Drawn</dt><dd>Sill &amp; Ridge, 2026</dd></div>
      <div><dt>Note</dt><dd>A fictional studio</dd></div>
    </dl>
  </div>
</footer>`;
}

export function page({ file, title, desc, body, bodyClass = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${title}</title>
<meta name="claude:search" content="Website for a fictional historical building restoration studio in Maine. Old houses, barns, mills, a lighthouse and a meetinghouse are drawn live as blue 3D line art that turns as you scroll, under huge black headlines. Thirteen pages: home, studio, method, work, a case study, services, journal and contact.">
<meta name="description" content="${desc}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M4 28V14L16 4l12 10v14z' fill='none' stroke='%230031f5' stroke-width='2'/%3E%3C/svg%3E">
<style>html{background:#fcfcfc}.cover{position:fixed;inset:0;z-index:100;background:#121212;display:flex;align-items:center;justify-content:center}.cover-word{opacity:0}</style>
<script>try{if(sessionStorage.getItem('sr-seen'))document.documentElement.classList.add('seen')}catch(e){}</script>
<script type="speculationrules">{"prefetch":[{"source":"document","where":{"href_matches":"*.html"},"eagerness":"moderate"}]}</script>
</head>
<body class="${bodyClass}">
<div class="cover" aria-hidden="true"><span class="cover-word">SILL&amp;RIDGE</span></div>
<div class="rails" aria-hidden="true"><i></i><i></i></div>
${header(file)}
<main id="main">
${body}
</main>
${footer()}
<script type="module" src="./src/main.js"></script>
</body>
</html>
`;
}
