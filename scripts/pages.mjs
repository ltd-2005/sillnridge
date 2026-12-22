// Writes every *.html page from the parts below. Run: node scripts/pages.mjs
import { writeFileSync } from 'node:fs';
import { page, btn, decoy, cap, view, icon, marquee } from './parts.mjs';

const lines = (arr, cls = '') => arr.map((l, i) => `<span class="hl hl-${i} ${cls}">${l}</span>`).join('');

// ---------- section templates ----------
function bigHero({ title, side, note, model, cam }) {
  return `<section class="hero" data-hero-section>
  ${view(model, cam, { cls: 'hero-view', hero: true, progress: 'top' })}
  <div class="hero-in">
    <div class="hero-clock">${cap('<span data-clock>8:00AM</span><br>BATH, ME')}</div>
    <h1 class="hero-title" data-chars>${lines(title)}</h1>
    <div class="hero-side">${cap(side)}</div>
    ${note ? `<p class="hero-note">${note}</p>` : ''}
  </div>
</section>`;
}

function pageHero({ title, side, model, cam, index }) {
  return `<section class="phero">
  ${view(model, cam, { cls: 'phero-view', hero: true, progress: 'top' })}
  <div class="phero-in">
    <div class="phero-meta">${cap('<span data-clock>8:00AM</span><br>BATH, ME')}</div>
    <h1 class="phero-title" data-chars>${lines(title)}</h1>
    <div class="phero-side">${cap(side)}</div>
  </div>
</section>`;
}

const statement = (label, text, extra = '') => `<section class="statement">
  <p class="st-text" data-lines>${text}</p>
  ${extra ? `<div class="st-extra">${extra}</div>` : ''}
</section>`;

const trio = (items) => `<section class="trio">
  ${items.map((it, i) => `<article class="trio-item" data-rise>
    <div class="trio-head">${icon(it.icon)}<span class="num">0${i + 1}</span></div>
    <h3 class="h3">${it.t}</h3>
    <p class="body">${it.d}</p>
    ${it.href ? `<a class="link" href="${it.href}">${it.link} <span aria-hidden="true">&rarr;</span></a>` : ''}
  </article>`).join('')}
</section>`;

const centerTitle = (title, model, cam, sub = '') => `<section class="center">
  <h2 class="h1 center-title" data-lines>${title}</h2>
  ${sub ? `<p class="center-sub body" data-lines>${sub}</p>` : ''}
  <div class="center-frame" data-img>${view(model, cam, { cls: 'center-view' })}</div>
</section>`;

// sticky drawing on one side, list that activates item by item
function sticky({ items, model, cam, side = 'left', panel = false, title = '', dark = false }) {
  const fill = '';
  return `<section class="sticky ${panel ? 'panel' : ''} sticky-${side}" data-track data-steps="${items.length}"${dark ? ' data-dark' : ''}>
  <div class="sticky-pin">
    <div class="sticky-view">${view(model, cam, { fill })}</div>
  </div>
  <div class="sticky-list">
    ${title ? `<h2 class="h2 sticky-title" data-lines>${title}</h2>` : ''}
    ${items.map((it, i) => `<article class="step${i === 0 ? ' is-on' : ''}" data-step="${i}"${it.model ? ` data-model="${it.model}"` : ''}${it.cam ? ` data-cam="${it.cam}"` : ''}>
      <div class="step-head">${icon(it.icon || 'house')}<h3 class="h3">${it.t}</h3></div>
      <p class="body">${it.d}</p>
      ${it.model && i > 0 ? `<div class="step-view">${view(it.model, it.cam || cam, { fill })}</div>` : ''}
    </article>`).join('')}
  </div>
</section>`;
}

const TYPES = [
  { model: 'farm', cam: 'farmWide', t: 'Connected farms', meta: '1780 to 1900', d: 'Big house, little house, back house, barn. We restore the whole chain, <b>joint by joint</b>, so the roofs shed water toward the yard and not into each other.' },
  { model: 'cape', cam: 'capeFront', t: 'Cape Cod cottages', meta: '1720 to 1850', d: 'One and a half storeys around a central chimney. Low, tight and often <b>hiding original clapboards under later siding</b>.' },
  { model: 'federal', cam: 'federalFront', t: 'Federal captains&rsquo; houses', meta: '1790 to 1830', d: 'Hip roofs, widow&rsquo;s walks, fanlights and four chimneys. Built with ship money and ship carpenters, <b>repaired the same way</b>.' },
  { model: 'queen', cam: 'queen', t: 'Queen Anne cottages', meta: '1880 to 1910', d: 'Turrets, porches and fishscale shingles on the summer coast. Every piece of trim is different, so <b>every piece is drawn</b>.' },
  { model: 'meetinghouse', cam: 'meeting', t: 'Meetinghouses and churches', meta: '1770 to 1860', d: 'Tall windows, timber trusses and steeples that lean. <b>We repair the frame first and the spire last.</b>' },
  { model: 'lighthouse', cam: 'lighthouse', t: 'Light stations', meta: '1820 to 1900', d: 'Tower, keeper&rsquo;s house, oil house and bell house: <b>granite, brick, iron and clapboard</b> on one exposed ledge.' },
  { model: 'mill', cam: 'mill', t: 'Mills and town complexes', meta: '1830 to 1920', d: 'Brick mills and civic blocks, where <b>one plan has to cover a dozen trades</b> and a hundred years of changes.' },
];

// One fixed drawing on the left, house types on the right; hover switches the drawing.
const houseTypes = (title) => `<section class="types" data-types>
  <div class="types-pin"><div class="types-view">${view(TYPES[0].model, TYPES[0].cam)}</div></div>
  <div class="types-list">
    <h2 class="h2 types-title" data-lines>${title}</h2>
    <ul role="list">
      ${TYPES.map((it, i) => `<li><button type="button" class="type${i === 0 ? ' is-on' : ''}" data-i="${i}" data-model="${it.model}" data-cam="${it.cam}" aria-pressed="${i === 0}">
        <span class="num">${String(i + 1).padStart(2, '0')}</span><span class="type-t">${it.t}</span><span class="type-meta">${it.meta}</span>
      </button></li>`).join('')}
    </ul>
    <div class="types-desc" aria-live="polite">${TYPES.map((it, i) => `<p class="body${i === 0 ? ' is-on' : ''}" data-i="${i}">${it.d}</p>`).join('')}</div>
  </div>
</section>`;

const stats = (items) => `<section class="stats">
  ${items.map(([n, l]) => `<div class="stat" data-rise><p class="stat-n" data-count="${n}">${n}</p>${cap(l)}</div>`).join('')}
</section>`;

const quote = (q, who, role) => `<section class="quote">
  <blockquote>
    <p class="quote-text" data-lines>&ldquo;${q}&rdquo;</p>
    <footer>${cap(`${who}<br>${role}`)}</footer>
  </blockquote>
</section>`;

function slideshow(title, slides) {
  return `<section class="slides" data-slides>
  <div class="slides-text">
    <h2 class="h2" data-lines>${title}</h2>
    <div class="slides-tabs" role="tablist">
      ${slides.map((s, i) => `<button class="tab${i === 0 ? ' is-on' : ''}" role="tab" aria-selected="${i === 0}" data-i="${i}" data-model="${s.model}" data-cam="${s.cam}"><span class="tab-n">0${i + 1}</span><span class="tab-t">${s.t}</span><span class="tab-bar"><i></i></span></button>`).join('')}
    </div>
    <div class="slides-copy">
      ${slides.map((s, i) => `<div class="slide-copy${i === 0 ? ' is-on' : ''}" data-i="${i}"><p class="body">${s.d}</p>${cap(s.place)}<a class="link" href="${s.href || 'project.html'}">Read the project <span aria-hidden="true">&rarr;</span></a></div>`).join('')}
    </div>
  </div>
  <div class="slides-frame">${view(slides[0].model, slides[0].cam, { cls: 'slides-view' })}</div>
</section>`;
}

const cta = (title, text, model, cam) => `<section class="cta">
  <div class="cta-view-wrap">${view(model, cam, { cls: 'cta-view' })}</div>
  <div class="cta-in">
    <h2 class="h1" data-lines>${title}</h2>
    <p class="body cta-text" data-lines>${text}</p>
    <div class="cta-btns">${btn('Book a survey', 'contact.html', 'btn-ink')}${btn('See the work', 'work.html', 'btn-line')}</div>
  </div>
</section>`;

const accordion = (title, items, open = 0) => `<section class="acc-wrap">
  ${title ? `<h2 class="h2 acc-title" data-lines>${title}</h2>` : ''}
  <div class="acc">
    ${items.map((it, i) => `<div class="acc-item${i === open ? ' is-open' : ''}">
      <button class="acc-head" type="button" aria-expanded="${i === open}"><span class="num">${String(i + 1).padStart(2, '0')}</span><span class="acc-t">${it.t}</span><span class="acc-meta">${it.meta || ''}</span><span class="acc-x" aria-hidden="true"></span></button>
      <div class="acc-body"><div class="acc-inner"><p class="body">${it.d}</p>${it.extra || ''}</div></div>
    </div>`).join('')}
  </div>
</section>`;

const split = (label, title, paras, model, cam, flip = false) => `<section class="split${flip ? ' flip' : ''}">
  <div class="split-text">
    <h2 class="h2" data-lines>${title}</h2>
    ${paras.map((p) => `<p class="body" data-lines>${p}</p>`).join('')}
  </div>
  <div class="split-frame" data-img>${view(model, cam)}</div>
</section>`;

// ---------- content ----------
const PROJECTS = [
  { model: 'federal', t: 'Captain Hale House', place: 'Wiscasset, Lincoln County, 1807', d: 'A three-storey Federal house with a widow&rsquo;s walk, four chimneys and a portico that had sunk 9 cm. We jacked it level, rebuilt the sills in white oak and <b>saved 41 of 48 sash</b>.', href: 'project.html', year: '2024', scope: 'Full restoration' },
  { model: 'meetinghouse', t: 'Second Parish Meetinghouse', place: 'Alna, Lincoln County, 1789', d: 'The steeple was leaning 30 cm to the east. We <strong>took it down in four stages</strong>, repaired the timber frame on the green and set it back on a new granite plinth.', year: '2023', scope: 'Steeple and frame' },
  { model: 'queen', t: 'The Moody Cottage', place: 'Kennebunkport, York County, 1888', d: 'A Queen Anne summer cottage with a turret, fishscale shingles and a porch that wraps three sides. We rebuilt the porch, re-shingled the turret and <b>revived the original paint scheme</b>.', year: '2025', scope: 'Porch, turret, paint' },
  { model: 'cape', t: 'Thatcher Cape', place: 'Phippsburg, Sagadahoc County, 1772', d: 'One of the oldest Capes on the Kennebec. We removed vinyl siding, found the original clapboards beneath and <b>pieced in only what was gone</b>.', year: '2022', scope: 'Envelope and windows' },
  { model: 'mill', t: 'Pepperell Mill No. 3', place: 'Biddeford, York County, 1850', d: 'Repointing 2,600 square metres of brick with lime mortar and restoring 312 arched windows, so <b>the mill could hold 64 homes</b>.', year: '2021', scope: 'Masonry and sash' },
  { model: 'lighthouse', t: 'Ledge Point Light Station', place: 'Bristol, Lincoln County, 1835', d: 'Tower, keeper&rsquo;s house and oil house for a land trust. Cast iron in the lantern, granite in the tower, clapboard and lime plaster in the house.', year: '2020', scope: 'Station-wide' },
  { model: 'farm', t: 'Weymouth Farm', place: 'Fryeburg, Oxford County, 1820', d: 'Big house, little house, back house, barn. Seventy-two metres of connected buildings, each with its own roof and its own problems, <strong>under one plan.</strong>', year: '2026', scope: 'Connected farm' },
];

// ---------- pages ----------
const pages = {};

pages['index.html'] = {
  title: 'Sill & Ridge // Restoring Maine&rsquo;s old houses',
  desc: 'A historical building restoration studio for aged homes and building complexes across Maine.',
  body: [
    bigHero({
      title: ['Restoring', 'Maine&rsquo;s', 'old houses*'],
      side: 'Preservation carpentry, surveys and conservation for houses built before 1930',
      note: '*and the barns, mills, meetinghouses and light stations around them.',
      model: 'farm', cam: 'hero',
    }),
    statement('Since 1987, Bath, Maine', 'We repair before we replace. Every sill, sash and shingle we save keeps a house honest about its age, and <b>most of an old house can be saved</b> by people who know how it was built.'),
    trio([
      { icon: 'rule', t: 'Survey', d: 'A measured survey of the whole building, from the stone underpinning to the chimney caps. You get drawings, a condition report and <strong>a phased plan with real numbers</strong>.', href: 'method.html', link: 'How we survey' },
      { icon: 'sill', t: 'Repair', d: '<strong>Our own crews</strong> of joiners, masons and painters do the work, using lime, white oak, old-growth pine and linseed paint where the house used them first.', href: 'services.html', link: 'What we repair' },
      { icon: 'key', t: 'Keep', d: 'A yearly walk-round for every house we restore. <b>Small fixes now, so the next big job is decades away instead of years.</b>', href: 'preservation.html', link: 'Why we keep' },
    ]),
    centerTitle('Built for houses that<br>outlived their builders', 'cape', 'capeFront', 'Capes, Federals, Greek Revivals, Queen Annes. If it was built in Maine before 1930, <strong>we have probably opened one up.</strong>'),
    houseTypes('Seven kinds of<br>old building'),
    marquee(['Sills', 'Sash', 'Clapboard', 'Slate', 'Lime plaster', 'Chimneys', 'Timber frames', 'Cupolas']),
    sticky({
      panel: true, dark: true, side: 'right', model: 'lighthouse', cam: 'lighthouse',
      title: 'One studio,<br>start to finish',
      items: [
        { icon: 'rule', t: 'Measured drawings', d: 'Every project starts with laser and tape. <b>We draw what is there before we decide what to change.</b>', cam: 'lighthouse' },
        { icon: 'lime', t: 'Lime, timber and paint', d: 'We <strong>mix our own lime</strong> mortar and plaster and cut repairs from salvaged old-growth stock.', cam: 'lanternUp' },
        { icon: 'ledger', t: 'Historic tax credits', d: 'We <strong>prepare the paperwork</strong> for the Maine Historic Preservation Commission and the National Park Service, and the drawings to back it.', cam: 'lighthouse' },
        { icon: 'crew', t: 'Our own crews', d: 'Thirty-four joiners, masons and painters on staff. <b>No subcontracted shortcuts on the parts that matter.</b>', cam: 'lanternUp' },
      ],
    }),
    stats([['412', 'Houses and buildings restored'], ['38', 'Years working in Maine'], ['16', 'Counties, Kittery to Eastport'], ['91%', 'Average original fabric kept']]),
    quote('They found our 1807 sills under a 1950s porch, saved two of them and <b>matched the rest so well</b> the house inspector asked which ones were new.', 'Ruth Hale', 'Owner, Captain Hale House, Wiscasset'),
    slideshow('Recent work', PROJECTS.slice(0, 4).map((p) => ({ ...p, cam: 'card' }))),
    marquee(['Wiscasset', 'Castine', 'Belfast', 'Kennebunkport', 'Hallowell', 'Biddeford', 'Eastport', 'Bath'], { reverse: true, size: 'mq-big' }),
    cta('Every old house has<br>one more century in it', 'Book a survey and we will <strong>walk the whole building with you</strong>, cellar to ridge, and tell you what it needs first.', 'federal', 'federalDoor'),
  ].join('\n'),
};

pages['story.html'] = {
  title: 'Studio // Sill & Ridge',
  desc: 'The story of Sill & Ridge Restoration, a Maine preservation studio since 1987.',
  body: [
    pageHero({ index: '01 / Studio', title: ['A studio', 'of joiners'], side: 'Founded in Bath in 1987 by a boat builder and a plasterer', model: 'cape', cam: 'capeClose' }),
    statement('How it started', 'Anders Lindqvist built wooden boats in Bath. Marguerite Pelletier plastered ceilings in Lewiston. In 1987 they bought a <b>leaking 1772 Cape</b> in Phippsburg and spent <strong>three winters</strong> learning how it was made. <b>Their neighbours started asking for help.</b>'),
    accordion('Thirty-eight years in five chapters', [
      { t: 'The Phippsburg Cape', meta: '1987', d: '<strong>Two people, one Cape, three winters.</strong> Every repair was logged in a ledger that we still keep in the shop.' },
      { t: 'The first crew', meta: '1994', d: 'Six joiners and a mason. Our first meetinghouse steeple, in Alna, came down and went back up <b>in a single summer</b>.' },
      { t: 'The Front Street shop', meta: '2003', d: 'We moved into a former ship chandlery on Front Street in Bath, with room for a sash shop, a lime room and a drafting loft.' },
      { t: 'Mills and complexes', meta: '2012', d: 'The Biddeford and Lewiston mills taught us how to plan for buildings the size of a village.' },
      { t: 'Belfast and Biddeford', meta: '2021', d: 'Two more workshops, so a crew is never more than ninety minutes from a job.' },
    ]),
    split('The people', 'Thirty-four people, most of them trained here', ['We hire carpenters and teach them old work: scarf joints, sash glazing, lime, linseed paint. <b>Most of our lead joiners started as apprentices in the shop.</b>', 'Ines Cormier runs the studio today. Tobias Grant leads the drawing office, and Hollis Marden still sharpens every plane on Fridays.'], 'meetinghouse', 'steeple'),
    marquee(['Joiners', 'Masons', 'Plasterers', 'Painters', 'Drafters', 'Apprentices'], { offset: 2 }),
    stats([['34', 'People on staff'], ['3', 'Workshops'], ['11', 'Apprentices trained since 2015'], ['1', 'Ledger, since 1987']]),
    cta('Come and see<br>the shop', 'The Front Street workshop opens to visitors on the first Saturday of every month.', 'cape', 'capeFront'),
  ].join('\n'),
};

pages['method.html'] = {
  title: 'Method // Sill & Ridge',
  desc: 'How Sill & Ridge surveys, plans and restores old Maine buildings.',
  body: [
    pageHero({ index: '02 / Method', title: ['Measure,', 'then mend'], side: 'Six steps from the first walk-round to the yearly check', model: 'farm', cam: 'farmTop' }),
    statement('The rule', 'We draw the building as it is before we change anything. A good drawing shows <b>what the builders meant</b>, and what a century of weather and owners did to it.'),
    sticky({
      model: 'farm', cam: 'farmWalk',
      title: 'Six steps',
      items: [
        { icon: 'house', t: 'Walk-round', d: 'Two hours on site with you, cellar to attic. We take notes, not measurements, and <strong>tell you what worries us</strong>.' },
        { icon: 'rule', t: 'Measured survey', d: 'Laser scan, tape and plumb line. <strong>Every wall, window and rafter</strong> drawn to 1:50, with the details at 1:5.' },
        { icon: 'ledger', t: 'Condition report', d: 'Each element graded from sound to failed, photographed and priced, so <b>you can see where the money goes</b>.' },
        { icon: 'window', t: 'Phased plan', d: '<b>Water out first, structure second, finishes last.</b> Phases sized to your budget and the seasons.' },
        { icon: 'sill', t: 'Repair', d: 'Our crews do the work, with a lead joiner on site every day and a weekly drawing update you can read.' },
        { icon: 'key', t: 'Yearly check', d: 'One visit every autumn: gutters, flashing, paint, sash cords. <strong>Small fixes on the spot.</strong>' },
      ],
    }),
    marquee(['Measure', 'Draw', 'Grade', 'Plan', 'Repair', 'Keep']),
    accordion('Questions people ask', [
      { t: 'Do you only work on listed buildings?', d: 'No. Most of our houses are not on any register. <b>If it is old and someone loves it, we will look at it.</b>' },
      { t: 'How long does a survey take?', d: 'A house takes one day on site and three weeks in the drawing office. A mill or a farm complex can take two months.' },
      { t: 'Can we live in the house during the work?', d: 'Usually yes. We phase the work so that <strong>one part of the house is always dry, warm and clean.</strong>' },
      { t: 'Will you replace our windows?', d: 'Almost never. Old sash with new glazing putty, weatherstripping and a storm window performs close to new double glazing and <b>lasts far longer</b>.' },
    ]),
    cta('Start with<br>a walk-round', 'Two hours, cellar to attic, with a written note afterwards.', 'farm', 'farmWide'),
  ].join('\n'),
};

pages['work.html'] = {
  title: 'Work // Sill & Ridge',
  desc: 'Selected restoration projects across Maine.',
  body: [
    pageHero({ index: '03 / Work', title: ['Selected', 'work'], side: 'Seven projects from 412, Kittery to Eastport', model: 'meetinghouse', cam: 'meeting' }),
    `<section class="cards">
      ${PROJECTS.map((p, i) => `<a class="card${i % 3 === 0 ? ' card-wide' : ''}" href="project.html" data-rise>
        <div class="card-frame">${view(p.model, 'card')}</div>
        <div class="card-meta"><span class="num">0${i + 1}</span><h3 class="h3">${p.t}</h3><p class="cap">${p.place}</p><p class="cap card-scope">${p.scope} / ${p.year}</p></div>
      </a>`).join('')}
    </section>`,
    marquee(['Federal', 'Cape', 'Queen Anne', 'Greek Revival', 'Shingle style', 'Connected farm'], { reverse: true }),
    cta('Your house<br>could be next', 'We take on about twenty new houses a year. The survey list opens each January.', 'queen', 'queen'),
  ].join('\n'),
};

pages['project.html'] = {
  title: 'Captain Hale House // Sill & Ridge',
  desc: 'Case study: restoring an 1807 Federal house in Wiscasset, Maine.',
  body: [
    pageHero({ index: '04 / Project', title: ['Captain', 'Hale House'], side: 'Wiscasset, Lincoln County. Built 1807, restored 2023 to 2024', model: 'federal', cam: 'federalFront' }),
    `<section class="facts">
      ${[['Built', '1807 by shipwright Elias Hale'], ['Style', 'Federal, hip roof, five bays'], ['Scope', 'Full restoration, 14 months'], ['Kept', '94% of original fabric'], ['Sash', '41 of 48 saved'], ['Crew', '9 joiners, 2 masons, 3 painters']].map(([k, v]) => `<div class="fact" data-rise><p class="h4">${v}</p>${cap(k)}</div>`).join('')}
    </section>`,
    statement('The problem', 'The house had sunk <b>9 cm at the north-east corner</b>. A 1950s porch had trapped water against the sills for seventy years, and the portico columns were carrying the roof of the porch instead of their own.'),
    split('Chapter 1', 'The doorway', ['The fanlight and its leaded tracery were <strong>intact under five layers of paint.</strong> We stripped them by hand, re-leaded two cracked spokes and set new crown glass in three panes.', 'The pilasters were rebuilt from the plinth up in white pine, using the one surviving capital as a pattern.'], 'federal', 'federalDoor'),
    split('Chapter 2', 'Roof and widow&rsquo;s walk', ['The walk had been boxed in during the 1930s. We opened it again, <b>rebuilt the balustrade from a 1910 photograph</b> and laid new lead flashing under the deck.', 'All four chimneys were taken down to the roofline and relaid in the original brick with lime mortar.'], 'federal', 'federalRoof', true),
    marquee(['Sills', 'Fanlight', 'Portico', 'Chimneys', 'Widow&rsquo;s walk', 'Sash'], { reverse: true, offset: 1 }),
    quote('It is the same house my great-great-grandfather built. <b>It just stands up straight now.</b>', 'Ruth Hale', 'Owner'),
    cta('Next project:<br>Weymouth Farm', 'Seventy-two metres of connected buildings in Fryeburg.', 'farm', 'farmWide'),
  ].join('\n'),
};

pages['services.html'] = {
  title: 'Services // Sill & Ridge',
  desc: 'Restoration services for historic Maine buildings.',
  body: [
    pageHero({ index: '05 / Services', title: ['What we', 'repair'], side: 'Eight trades under one roof, from cellar to cupola', model: 'queen', cam: 'turret' }),
    accordion('', [
      { t: 'Surveys and drawings', meta: 'From $2,400', d: 'Measured drawings, condition reports and phased plans. Suitable for tax-credit applications and planning boards.', extra: `<p class="cap">Laser scan / 1:50 plans / 1:5 details</p>` },
      { t: 'Sills and timber frames', meta: 'Structure', d: 'Jacking, levelling and sill replacement in white oak. Scarf repairs to posts, beams and rafters, pegged the way they were built.' },
      { t: 'Windows and doors', meta: 'Sash shop', d: 'Sash restoration, reglazing, weatherstripping and new storm windows made in our shop. Doors, fanlights and sidelights repaired, not replaced.' },
      { t: 'Clapboard, shingle and trim', meta: 'Envelope', d: 'Quartersawn clapboards and hand-split cedar shingles, matched in profile and exposure to what survives.' },
      { t: 'Masonry and chimneys', meta: 'Lime room', d: 'Lime mortar repointing, chimney rebuilding, granite foundation resetting and brick matched from salvage.' },
      { t: 'Plaster and interiors', meta: 'Interiors', d: 'Three-coat lime plaster on lath, cornices run in place, wide pine floors cleaned and oiled.' },
      { t: 'Paint and colour', meta: 'Finishes', d: 'Paint archaeology to find the first colours, then linseed paint that breathes and wears evenly.' },
      { t: 'Yearly care', meta: 'From $640 a year', d: 'One visit each autumn for every house we have restored, with small repairs done on the day.' },
    ], 0),
    houseTypes('Houses we<br>work on'),
    marquee(['White oak', 'Old-growth pine', 'Linseed paint', 'Crown glass', 'Lime', 'Cedar']),
    split('Materials', 'We use what the house used', ['<b>Modern materials are often the reason old houses fail.</b> Cement mortar cracks soft brick. Plastic paint traps water in clapboards. Vinyl hides rot until it is structural.', 'So we work in lime, linseed and wood, and we keep <strong>a salvage barn in Dresden</strong> with forty years of old-growth stock.'], 'cape', 'capeClose'),
    cta('Not sure what<br>you need?', 'Most people do not. That is what the walk-round is for.', 'federal', 'federalDoor'),
  ].join('\n'),
};

pages['preservation.html'] = {
  title: 'Preservation // Sill & Ridge',
  desc: 'Why repairing old buildings is the lowest-carbon choice.',
  body: [
    pageHero({ index: '06 / Preservation', title: ['The greenest', 'house'], side: 'is the one already standing', model: 'farm', cam: 'farmWide' }),
    statement('Why repair', 'A new house takes <b>between 25 and 80 years</b> of efficient running to repay the carbon spent building it. An old house that is repaired and tightened starts saving on the first winter.'),
    stats([['91%', 'Original fabric kept, on average'], ['68%', 'Less heat loss after sash repair and storms'], ['14 t', 'Waste kept out of landfill per house'], ['0', 'Vinyl windows installed since 1987']]),
    marquee(['Repair', 'Reuse', 'Lime', 'Linseed', 'Salvage', 'Storm windows'], { offset: 3 }),
    split('Materials', 'Local, reusable, repairable', ['Our oak comes from Maine woodlots. Our lime is burnt in Rockland. Our salvage barn holds the boards from 200 demolished houses, waiting for a second life.', '<b>Everything we put into a house can be taken out again and repaired by the next person</b>, the way the original builders intended.'], 'mill', 'millClose'),
    sticky({
      model: 'cape', cam: 'capeFront', side: 'right', panel: true, dark: true,
      title: 'Warmer without<br>tearing out',
      items: [
        { icon: 'window', t: 'Storm windows', d: 'Interior or exterior storms over restored sash cut heat loss through windows by <b>about two thirds</b>.' },
        { icon: 'house', t: 'Attic first', d: '<strong>Most heat leaves through the top.</strong> Dense-pack cellulose in the attic floor, kept clear of the eaves.' },
        { icon: 'sill', t: 'Cellar and sills', d: 'Air-seal the rim, insulate the cellar walls, keep the sills dry and ventilated.' },
      ],
    }),
    cta('Make an old house<br>warm again', 'Ask about an energy walk-round with our building scientist.', 'cape', 'capeClose'),
  ].join('\n'),
};

const ARTICLES = [
  ['What a sill tells you', 'Field note', 'March 2026', 'A sill is the first timber laid and the first to fail. Here is how to read one.'],
  ['The case against vinyl', 'Opinion', 'January 2026', 'Why replacement windows rarely pay back, and what to do instead.'],
  ['Moving a steeple', 'Project', 'November 2025', 'Four stages, one crane and a lot of rope in Alna.'],
  ['Lime, slowly', 'Materials', 'September 2025', 'Our lime room, and why mortar should be weaker than brick.'],
  ['The connected farm', 'History', 'July 2025', 'Big house, little house, back house, barn: why Maine farms grew in a line.'],
  ['Reading paint', 'Field note', 'May 2025', 'Paint archaeology on a Kennebunkport cottage turned up eleven colours.'],
];

pages['journal.html'] = {
  title: 'Journal // Sill & Ridge',
  desc: 'Field notes and essays from a Maine restoration studio.',
  body: [
    pageHero({ index: '07 / Journal', title: ['Field', 'notes'], side: 'Essays, how-tos and site diaries from our crews', model: 'lighthouse', cam: 'lighthouse' }),
    `<section class="jlist">
      ${ARTICLES.map(([t, k, d, s], i) => `<a class="jrow" href="journal-story.html" data-rise><span class="num">${String(i + 1).padStart(2, '0')}</span><span class="jt">${t}</span><span class="cap">${k}</span><span class="cap">${d}</span><span class="jd body">${s}</span></a>`).join('')}
    </section>`,
    marquee(['Sills', 'Steeples', 'Lime', 'Paint', 'Barns', 'Sash'], { reverse: true }),
    cta('Get the field<br>notes by post', 'Four printed letters a year from the shop. Free to anyone in Maine.', 'meetinghouse', 'steeple'),
  ].join('\n'),
};

pages['journal-story.html'] = {
  title: 'What a sill tells you // Sill & Ridge',
  desc: 'A field note on reading the sills of an old Maine house.',
  body: [
    pageHero({ index: 'Field note / March 2026', title: ['What a sill', 'tells you'], side: 'By Hollis Marden, lead joiner. Eight minutes', model: 'cape', cam: 'capeClose' }),
    `<article class="article">
      <p class="lede" data-lines>The sill is the first timber laid and the first to fail. It sits on the stone, carries the walls and takes every drop that runs down the clapboards. <b>Read it well and you know most of what the house has been through.</b></p>
      <h2 class="h3">Start outside</h2>
      <p class="body">Walk the house with a screwdriver. Press it into the bottom clapboard and the sill below, every metre. <strong>Sound oak pushes back.</strong> Soft oak takes the blade like cheese. Mark the soft places in chalk.</p>
      <p class="body">Look at the ground. If it slopes toward the house, or a porch, deck or flower bed sits higher than the sill, <b>you have found the cause before you have found the damage.</b></p>
      <h2 class="h3">Then go to the cellar</h2>
      <p class="body">From below you can see the sill&rsquo;s inner face, its joints and the ends of the floor joists. Look for powder: powder-post beetles leave a fine flour. Look for dark rings around the joist pockets: <strong>that is old water.</strong></p>
      <blockquote class="pull"><p class="h2" data-lines>Most sills we replace failed because of something added in the twentieth century.</p></blockquote>
      <h2 class="h3">Repair, don&rsquo;t replace</h2>
      <p class="body">A sill rarely fails along its whole length. We cut out only the rotten section and scarf in new white oak, pegged and splayed so that the joint tightens under load. <b>Two of the Hale House sills were saved this way.</b></p>
      <p class="body">Then we fix the cause: lower the soil, remove the porch, add a drip cap, and keep the bottom clapboard 20 cm above the ground. <b>A repaired sill with its cause removed will outlast all of us.</b></p>
    </article>`,
    marquee(['Screwdriver', 'Chalk', 'Cellar', 'Scarf joint', 'White oak', 'Drip cap'], { reverse: true, offset: 4 }),
    cta('Worried about<br>your sills?', 'A walk-round starts in the cellar.', 'farm', 'farmWide'),
  ].join('\n'),
};

pages['regions.html'] = {
  title: 'Regions // Sill & Ridge',
  desc: 'Three Sill & Ridge workshops serving all of Maine.',
  body: [
    pageHero({ index: '08 / Regions', title: ['Kittery to', 'Eastport'], side: 'Three workshops, sixteen counties, a crew within ninety minutes', model: 'mill', cam: 'mill' }),
    `<section class="regions">
      ${[
        ['Bath', 'Midcoast workshop', '14 Front Street, Bath 04530', 'Sagadahoc, Lincoln, Knox, Cumberland, Androscoggin, Kennebec', 'cape', 'capeFront'],
        ['Belfast', 'Penobscot Bay workshop', '3 Cross Street, Belfast 04915', 'Waldo, Hancock, Washington, Penobscot, Piscataquis, Aroostook', 'lighthouse', 'lighthouse'],
        ['Biddeford', 'Southern workshop', '40 Main Street, Biddeford 04005', 'York, Oxford, Franklin, Somerset', 'mill', 'millClose'],
      ].map(([t, k, a, c, m, cam], i) => `<article class="region" data-rise>
        <div class="region-frame">${view(m, cam)}</div>
        <div class="region-text"><h3 class="h2">${t}</h3>${cap(k)}<p class="body">${a}</p><p class="body region-c">${c}</p></div>
      </article>`).join('')}
    </section>`,
    marquee(['York', 'Cumberland', 'Sagadahoc', 'Lincoln', 'Knox', 'Waldo', 'Hancock', 'Washington']),
    cta('Find your<br>nearest crew', 'Tell us the town and we will tell you which workshop covers it.', 'farm', 'farmWide'),
  ].join('\n'),
};

pages['drawings.html'] = {
  title: 'Drawings // Sill & Ridge',
  desc: 'The Sill & Ridge archive of measured drawings.',
  body: [
    pageHero({ index: '09 / Drawings', title: ['Measured', 'drawings'], side: 'Seven building types from an archive of 1,900 sheets', model: 'mill', cam: 'millClose' }),
    statement('The archive', 'Every building we survey is drawn and the drawings are kept. The archive now holds <b>1,900 sheets</b>, and owners, historians and other builders can ask to see them.'),
    `<section class="gallery">
      ${PROJECTS.map((p, i) => `<figure class="g-item g-${i}" data-rise><div class="g-frame">${view(p.model, 'card')}</div><figcaption>${cap(`${String(i + 1).padStart(2, '0')} / ${p.t}`)}</figcaption></figure>`).join('')}
    </section>`,
    marquee(['Plans', 'Sections', 'Elevations', 'Details', '1:50', '1:5'], { offset: 5 }),
    cta('Ask for a<br>drawing', 'Owners of houses we have surveyed can request their sheets at no cost.', 'meetinghouse', 'meeting'),
  ].join('\n'),
};

pages['careers.html'] = {
  title: 'Careers // Sill & Ridge',
  desc: 'Jobs and apprenticeships at Sill & Ridge Restoration.',
  body: [
    pageHero({ index: '10 / Careers', title: ['Learn the', 'old work'], side: 'Paid apprenticeships and open roles in three workshops', model: 'meetinghouse', cam: 'steeple' }),
    statement('Apprenticeship', 'Three years, paid from the first day. You spend <b>four days on site and one in the shop</b>, and finish able to frame, glaze, plaster and paint the way a house was first built.'),
    accordion('Open roles', [
      { t: 'Preservation joiner', meta: 'Bath / Full time', d: 'Five years of finish or framing carpentry. <b>We teach the historic methods.</b> Own tools, valid licence.', extra: decoy('Apply', 'btn-line') },
      { t: 'Lime mason', meta: 'Biddeford / Full time', d: 'Brick and stone experience. Lime training provided in our lime room.', extra: decoy('Apply', 'btn-line') },
      { t: 'Architectural drafter', meta: 'Bath / Full time', d: 'Measured survey, CAD and hand drawing. <b>Interest in old buildings matters more than software.</b>', extra: decoy('Apply', 'btn-line') },
      { t: 'Apprentice, 2027 intake', meta: 'All workshops', d: '<strong>No experience needed.</strong> Applications open in February; interviews in the shop in March.', extra: decoy('Register interest', 'btn-line') },
    ]),
    stats([['11', 'Apprentices since 2015'], ['9', 'Still with us'], ['4', 'Now lead joiners'], ['100%', 'Paid from day one']]),
    marquee(['Frame', 'Glaze', 'Plaster', 'Paint', 'Point', 'Shingle'], { reverse: true, offset: 1 }),
    cta('Come and try<br>a day', 'Spend a paid day in the shop before you apply.', 'farm', 'farmWide'),
  ].join('\n'),
};

pages['contact.html'] = {
  title: 'Contact // Sill & Ridge',
  desc: 'Book a survey with Sill & Ridge Restoration.',
  body: [
    pageHero({ index: '11 / Contact', title: ['Book a', 'survey'], side: 'Walk-rounds from March to November, surveys all year', model: 'federal', cam: 'federalDoor' }),
    `<section class="contact">
      <form class="form" data-decoy-form>
        <label><span class="cap">Name</span><input type="text" name="name" autocomplete="name"></label>
        <label><span class="cap">Email</span><input type="email" name="email" autocomplete="email"></label>
        <label><span class="cap">Town</span><input type="text" name="town"></label>
        <label><span class="cap">Year built, if known</span><input type="text" name="year"></label>
        <label class="wide"><span class="cap">What worries you about the house?</span><textarea name="msg" rows="5"></textarea></label>
        <div class="wide form-foot">${decoy('Send request', 'btn-ink')}<p class="cap form-note" aria-live="polite"></p></div>
      </form>
      <aside class="contact-side">
        ${[['Bath', '14 Front Street, Bath 04530', '(207) 555 0148'], ['Belfast', '3 Cross Street, Belfast 04915', '(207) 555 0172'], ['Biddeford', '40 Main Street, Biddeford 04005', '(207) 555 0190']].map(([t, a, p]) => `<div class="office" data-rise><h3 class="h3">${t}</h3><p class="body">${a}</p><p class="cap">${p}</p></div>`).join('')}
      </aside>
    </section>`,
    marquee(['Walk-round', 'Survey', 'Plan', 'Repair', 'Keep']),
  ].join('\n'),
};

for (const [file, p] of Object.entries(pages)) {
  writeFileSync(new URL(`../${file}`, import.meta.url), page({ file, ...p, bodyClass: file === 'index.html' ? 'home' : 'inner' }));
}
console.log('wrote', Object.keys(pages).length, 'pages');
