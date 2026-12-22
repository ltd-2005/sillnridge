import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { initViews } from './draw/views.js';
import { photoFor } from './photos.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.config({ force3D: 'auto' });

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduced) root.classList.add('reduced');

// ---------- one clock: GSAP ticker drives Lenis, ScrollTrigger and the drawings ----------
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
  lenis.on('scroll', (l) => { if (l.isScrolling !== 'native') ScrollTrigger.update(); });
  // While Lenis glides, the browser's own scroll event would run ScrollTrigger a second time
  // in the same frame: stop it before ScrollTrigger hears it.
  document.addEventListener('scroll', (e) => { if (lenis.isScrolling === 'smooth') e.stopImmediatePropagation(); }, { capture: true, passive: true });
  gsap.ticker.add((t) => lenis.raf(t * 1000), false, true);
  gsap.ticker.lagSmoothing(0);
}
const views = initViews();
if (views) {
  addEventListener('hero:ready', () => setTimeout(views.warm, 1200), { once: true });
  gsap.ticker.add(() => views.frame(performance.now()));
  const mark = () => { views.dirty = true; };
  if (lenis) lenis.on('scroll', mark);
  else addEventListener('scroll', mark, { passive: true });
}

// photos fade in only once decoded, so nothing flashes half-drawn
document.querySelectorAll('.pill img').forEach((im) => {
  const ok = () => im.classList.add('ok');
  if (im.complete && im.naturalWidth) ok();
  else im.decode().then(ok, () => im.addEventListener('load', ok, { once: true }));
});

// ---------- live clock (Bath, Maine) ----------
const clocks = document.querySelectorAll('[data-clock]');
function tick() {
  const s = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'America/New_York' }).format(new Date()).replace(' ', '');
  clocks.forEach((c) => { c.textContent = s; });
}
tick();
setInterval(tick, 15000);

// ---------- welcome cover ----------
const cover = document.querySelector('.cover');
const word = cover.querySelector('.cover-word');
const seen = root.classList.contains('seen');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const heroReady = new Promise((res) => {
  if (!views) return res();
  addEventListener('hero:ready', res, { once: true });
});

async function welcome() {
  if (!seen) {
    await document.fonts.ready;
    await wait(700);
    word.classList.add('on');
    await Promise.all([Promise.race([heroReady, wait(4500)]), wait(1100)]);
  } else {
    await Promise.race([Promise.all([heroReady, document.fonts.ready]), wait(1500)]);
  }
  try { sessionStorage.setItem('sr-seen', '1'); } catch (e) { /* private mode */ }
  cover.classList.add('lift');
  setTimeout(() => cover.classList.add('gone'), 950);
  setTimeout(start, seen ? 150 : 350);
}
welcome();

// page transitions: cover drops in, then we leave (under a second)
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
  if (url.pathname === location.pathname && url.hash) return;
  e.preventDefault();
  cover.className = 'cover leave';
  void cover.offsetWidth;
  cover.classList.add('go');
  setTimeout(() => { location.href = url.href; }, 520);
});
addEventListener('pageshow', (e) => {
  if (e.persisted) cover.className = 'cover lift gone';
});

// ---------- menu ----------
const menuBtn = document.querySelector('.menu-btn');
const menu = document.getElementById('menu');
menuBtn?.addEventListener('click', () => {
  const open = !root.classList.contains('menu-open');
  root.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  if (open) { menu.hidden = false; lenis?.stop(); } else { lenis?.start(); setTimeout(() => { if (!root.classList.contains('menu-open')) menu.hidden = true; }, 600); }
});

// ---------- decoy buttons ----------
let toast;
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-decoy]');
  if (!b) return;
  e.preventDefault();
  const note = b.closest('form')?.querySelector('.form-note');
  const msg = 'Sill & Ridge is a demo studio, so nothing was sent.';
  if (note) { note.textContent = msg; return; }
  if (!toast) {
    toast = document.createElement('p');
    toast.className = 'cap toast';
    Object.assign(toast.style, { position: 'fixed', left: '50%', bottom: '28px', transform: 'translateX(-50%)', background: '#121212', color: '#fcfcfc', padding: '12px 16px', borderRadius: '6px', zIndex: 60, transition: 'opacity .3s' });
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = 1;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { toast.style.opacity = 0; }, 2200);
});
document.querySelector('[data-decoy-form]')?.addEventListener('submit', (e) => e.preventDefault());

// ---------- accordions (expanding and collapsing sections) ----------
document.querySelectorAll('.acc-head').forEach((h) => {
  h.addEventListener('click', () => {
    const item = h.parentElement;
    const open = !item.classList.contains('is-open');
    item.parentElement.querySelectorAll('.acc-item.is-open').forEach((o) => {
      o.classList.remove('is-open');
      o.querySelector('.acc-head').setAttribute('aria-expanded', 'false');
    });
    item.classList.toggle('is-open', open);
    h.setAttribute('aria-expanded', open);
    setTimeout(() => ScrollTrigger.refresh(), 650);
  });
});

// ---------- everything that waits for the cover to lift ----------
async function start() {
  // split lines only with the real fonts in place, so breaks never change afterwards
  await Promise.race([document.fonts.ready, wait(2500)]);
  root.classList.add('ready-text');
  views?.reveal();
  houseTypes();
  if (reduced) return;
  heroIntro();
  textReveals();
  rises();
  stickySteps();
  slideshows();
  marquees();
  darkSections();
  counters();
  footerReveal();
  ScrollTrigger.refresh();
}

function maskLines(lines) {
  lines.forEach((l) => {
    const m = document.createElement('span');
    m.className = 'sl-mask';
    l.parentNode.insertBefore(m, l);
    m.appendChild(l);
  });
}

function heroIntro() {
  document.querySelectorAll('[data-chars]').forEach((h) => {
    const parts = [...h.querySelectorAll('.hl')];
    const all = [];
    parts.forEach((p) => {
      const s = SplitText.create(p, { type: 'chars', charsClass: 'ch' });
      const m = document.createElement('span');
      m.className = 'sl-mask';
      while (p.firstChild) m.appendChild(p.firstChild);
      p.appendChild(m);
      all.push(s.chars);
    });
    const tl = gsap.timeline({ onComplete: () => h.querySelectorAll('.sl-mask').forEach((m) => m.classList.add('done')) });
    all.forEach((chars, i) => tl.from(chars, { yPercent: 118, duration: 1.25, ease: 'expo.out', stagger: 0.028 }, i * 0.12));
  });
  gsap.from('.hero-clock, .hero-side, .hero-note, .phero-meta, .phero-side', { opacity: 0, y: 14, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.5 });
}

// Split into lines ourselves: every word keeps its own <b>/<strong>, so accent
// words are in the same line and the same animation, coloured from frame one,
// and the line breaks are exactly the browser's own.
function splitLines(el) {
  if (!el._src) el._src = el.innerHTML;
  el.innerHTML = el._src;
  const words = [];
  const walk = (node, wrappers) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
          let w = document.createElement('span');
          w.className = 'sw';
          w.textContent = t;
          words.push({ el: w, wrappers });
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName === 'BR') {
        words.push({ br: true });
      } else if (n.nodeType === 1) {
        walk(n, [...wrappers, n.cloneNode(false)]);
      }
    });
  };
  walk(el, []);
  // group by line using each word's top
  const lines = [];
  let cur = null, lastTop = null;
  words.forEach((w) => {
    if (w.br) { cur = null; lastTop = null; return; }
    const top = w.el.offsetTop;
    if (cur === null || Math.abs(top - lastTop) > 2) { cur = []; lines.push(cur); lastTop = top; }
    cur.push(w);
  });
  el.innerHTML = '';
  const out = lines.map((ws) => {
    const mask = document.createElement('span');
    mask.className = 'sl-mask';
    const line = document.createElement('span');
    line.className = 'sl-line';
    ws.forEach((w, i) => {
      let node = document.createTextNode(w.el.textContent);
      for (let k = w.wrappers.length - 1; k >= 0; k--) {
        const wr = w.wrappers[k].cloneNode(false);
        wr.appendChild(node);
        node = wr;
      }
      line.appendChild(node);
      if (i < ws.length - 1) line.appendChild(document.createTextNode(' '));
    });
    mask.appendChild(line);
    el.appendChild(mask);
    return line;
  });
  return out;
}

function textReveals() {
  const els = [...document.querySelectorAll('[data-lines]')];
  els.forEach((el) => {
    const lines = splitLines(el);
    el._w = el.offsetWidth;
    gsap.set(lines, { yPercent: 105 });
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => gsap.to(el.querySelectorAll('.sl-line'), {
        yPercent: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06,
        onComplete: () => { el._done = true; el.querySelectorAll('.sl-mask').forEach((m) => m.classList.add('done')); },
      }),
    });
  });
  // re-split only when a block's width really changes; finished blocks stay put
  let t;
  addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => els.forEach((el) => {
      if (el.offsetWidth === el._w) return;
      el._w = el.offsetWidth;
      const lines = splitLines(el);
      if (el._done) el.querySelectorAll('.sl-mask').forEach((m) => m.classList.add('done'));
      else gsap.set(lines, { yPercent: 105 });
    }), 200);
  });
}

function rises() {
  ScrollTrigger.batch('[data-rise]', {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.08, overwrite: true }),
  });
}

function stickySteps() {
  document.querySelectorAll('.sticky[data-track]').forEach((sec) => {
    const steps = [...sec.querySelectorAll('.step')];
    const view = sec.querySelector('.sticky-view [data-view]')?._view;
    let cur = -1;
    const set = (i) => {
      if (i === cur || innerWidth <= 900) return;
      cur = i;
      steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
      const s = steps[i];
      if (view && s.dataset.model) view.setModel(s.dataset.model);
      if (view && s.dataset.cam) view.setCam(s.dataset.cam);
    };
    set(0);
    ScrollTrigger.create({
      trigger: sec.querySelector('.sticky-list'),
      start: 'top 50%',
      end: 'bottom 50%',
      onUpdate: () => {
        const mid = innerHeight * 0.55;
        let i = 0;
        steps.forEach((s, k) => { if (s.getBoundingClientRect().top < mid) i = k; });
        set(i);
      },
    });
  });
}

function houseTypes() {
  document.querySelectorAll('[data-types]').forEach((sec) => {
    const btns = [...sec.querySelectorAll('.type')];
    const view = sec.querySelector('.types-view [data-view]')?._view;
    let timer;
    const descs = [...sec.querySelectorAll('.types-desc p')];
    const pick = (b) => {
      btns.forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
      descs.forEach((d) => d.classList.toggle('is-on', d.dataset.i === b.dataset.i));
      if (view) { view.setModel(b.dataset.model); view.setCam(b.dataset.cam); }
    };
    btns.forEach((b) => {
      // a short hover intent, so sweeping the pointer across the list doesn't flick through every drawing
      b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); timer = setTimeout(() => pick(b), 180); });
      b.addEventListener('pointerleave', () => clearTimeout(timer));
      b.addEventListener('click', () => { clearTimeout(timer); pick(b); });
      b.addEventListener('focus', () => pick(b));
    });
  });
}

function slideshows() {
  document.querySelectorAll('[data-slides]').forEach((sec) => {
    const tabs = [...sec.querySelectorAll('.tab')];
    const copies = [...sec.querySelectorAll('.slide-copy')];
    const view = sec.querySelector('[data-view]')?._view;
    let i = 0, bar;
    const go = (n) => {
      i = (n + tabs.length) % tabs.length;
      tabs.forEach((t, k) => { t.classList.toggle('is-on', k === i); t.setAttribute('aria-selected', k === i); gsap.set(t.querySelector('.tab-bar i'), { scaleX: 0 }); });
      copies.forEach((c, k) => c.classList.toggle('is-on', k === i));
      if (view) { view.setModel(tabs[i].dataset.model); view.setCam(tabs[i].dataset.cam); }
      bar?.kill();
      bar = gsap.fromTo(tabs[i].querySelector('.tab-bar i'), { scaleX: 0 }, { scaleX: 1, duration: 7, ease: 'none', onComplete: () => go(i + 1), paused: !visible });
    };
    let visible = false;
    tabs.forEach((t, k) => t.addEventListener('click', () => go(k)));
    ScrollTrigger.create({ trigger: sec, start: 'top 60%', end: 'bottom 40%', onToggle: (s) => { visible = s.isActive; if (bar) visible ? bar.play() : bar.pause(); } });
    go(0);
  });
}

function marquees() {
  document.querySelectorAll('[data-marquee]').forEach((m) => {
    const track = m.querySelector('.mq-track');
    const row = m.querySelector('.mq-row');
    const dir = m.hasAttribute('data-reverse') ? 1 : -1;
    let x = 0, boost = 0, w = row.offsetWidth, on = false;
    const items = [...track.querySelectorAll('.mq-item')];
    items.forEach((it, idx) => {
      if (!it.classList.contains('mq-word')) return;
      it.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        const sp = it.firstElementChild;
        const w0 = sp.offsetWidth;
        it.classList.add('is-hot');
        sp.style.transition = 'none';
        const w1 = sp.offsetWidth; // width at the heavy weight
        it.classList.remove('is-hot');
        void sp.offsetWidth;
        sp.style.transition = '';
        requestAnimationFrame(() => it.classList.add('is-hot'));
        const push = (w1 - w0) / 2 + 14; // equal on both sides
        items.forEach((o, k) => { if (k !== idx) o.style.transform = `translate3d(${k < idx ? -push : push}px,0,0)`; });
      });
      it.addEventListener('pointerleave', () => {
        it.classList.remove('is-hot');
        items.forEach((o) => { o.style.transform = ''; });
      });
    });
    addEventListener('resize', () => { w = row.offsetWidth; });
    ScrollTrigger.create({ trigger: m, start: 'top bottom', end: 'bottom top', onToggle: (s) => { on = s.isActive; } });
    gsap.ticker.add((t, dt) => {
      if (!on) return;
      const v = lenis ? Math.abs(lenis.velocity) : 0;
      boost += (Math.min(v, 60) * 6 - boost) * 0.06; // eased push from scroll speed
      x += dir * (55 + boost) * (dt / 1000);
      if (x <= -w) x += w;
      if (x > 0) x -= w;
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    });
  });
}

function counters() {
  document.querySelectorAll('[data-count]').forEach((el) => {
    const raw = el.dataset.count;
    const m = raw.match(/^([\d,.]+)(.*)$/);
    if (!m) return;
    const n = parseFloat(m[1].replace(/,/g, ''));
    const o = { v: 0 };
    gsap.to(o, {
      v: n, duration: 1.6, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-US') + m[2]; },
    });
  });
}


// Dark sections: while one is on screen the whole page shifts to night colours.
function darkSections() {
  const secs = [...document.querySelectorAll('[data-dark]')];
  const state = new Set();
  let shiftTimer;
  const apply = () => {
    const dark = state.size > 0;
    if (dark === root.classList.contains('is-dark')) return;
    // While the page colours ease, hover colour transitions are switched off: otherwise
    // every element with one restarts it on every frame of the shift.
    root.classList.add('shifting');
    clearTimeout(shiftTimer);
    shiftTimer = setTimeout(() => root.classList.remove('shifting'), 1000);
    root.classList.toggle('is-dark', dark);
    if (views) { views.themeTarget = dark ? 1 : 0; views.dirty = true; }
  };
  secs.forEach((sec) => {
    const isFooter = sec.hasAttribute('data-footer');
    ScrollTrigger.create({
      trigger: sec,
      start: isFooter ? 'top 70%' : 'top 55%',
      end: isFooter ? 'bottom top' : 'bottom 45%',
      onToggle: (st) => { st.isActive ? state.add(sec) : state.delete(sec); apply(); },
    });
  });
}

// Footer: the drawing sheet opens like a window, and the wordmark parts.
const FOOTER_PHOTO = photoFor('footer') ? `images/${photoFor('footer').file}` : ''; // set ready in src/photos.js
function footerReveal() {
  const ftr = document.querySelector('[data-footer]');
  if (!ftr) return;
  const sheet = ftr.querySelector('[data-sheet]');
  if (FOOTER_PHOTO) {
    const ph = ftr.querySelector('.ftr-photo');
    // fetched when the footer is two screens away, so it never competes with the first screen
    const near = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      near.disconnect();
      const img = new Image();
      img.src = FOOTER_PHOTO;
      img.decode().catch(() => {}).then(() => {
        ph.style.backgroundImage = `url(${FOOTER_PHOTO})`;
        ph.classList.add('has-photo');
      });
    }, { rootMargin: '200% 0px' });
    near.observe(ftr);
    // the slow pan runs only while the footer is on screen
    new IntersectionObserver((es) => es.forEach((e) => ph.classList.toggle('paused', !e.isIntersecting))).observe(ftr);
  }
  const tl = gsap.timeline({ scrollTrigger: { trigger: ftr, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });
  tl.fromTo(sheet, { '--clip-y': '24%', '--clip-x': '30%', '--clip-r': '18px' }, { '--clip-y': '0%', '--clip-x': '0%', '--clip-r': '0px', ease: 'power2.inOut', duration: 1 }, 0)
    .fromTo(ftr.querySelector('.fw-1'), { xPercent: -40 }, { xPercent: 0, ease: 'power3.out', duration: 1 }, 0)
    .fromTo(ftr.querySelector('.fw-2'), { xPercent: 40 }, { xPercent: 0, ease: 'power3.out', duration: 1 }, 0)
    .fromTo(ftr.querySelectorAll('.ftr-line, .ftr-cta, .ftr-block, .ftr-links'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.08, ease: 'power2.out', duration: 0.5 }, 0.45);
}

// Custom scrollbar: never disappears (menus, accordions, page transitions), so nothing ever shifts.
function scrollbar() {
  const bar = document.createElement('div');
  bar.className = 'sbar';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<div class="sbar-thumb"></div>';
  document.body.appendChild(bar);
  const thumb = bar.firstChild;
  let H = 1, vh = 1, th = 40;
  const measure = () => {
    H = document.documentElement.scrollHeight; vh = innerHeight;
    th = Math.max(36, (vh / H) * vh);
    thumb.style.height = th + 'px';
    place();
  };
  const place = () => {
    const y = lenis ? lenis.animatedScroll : scrollY;
    const max = Math.max(1, H - vh);
    thumb.style.transform = `translate3d(0,${((y / max) * (vh - th)).toFixed(1)}px,0)`;
  };
  new ResizeObserver(measure).observe(document.body);
  addEventListener('resize', measure);
  if (lenis) lenis.on('scroll', place); else addEventListener('scroll', place, { passive: true });
  measure();
  let drag = null;
  const to = (clientY, smooth) => {
    const max = H - vh;
    const y = Math.min(max, Math.max(0, ((clientY - th / 2) / (vh - th)) * max));
    if (lenis) lenis.scrollTo(y, { immediate: !smooth, force: true }); else scrollTo(0, y);
  };
  bar.addEventListener('pointerdown', (e) => {
    const r = thumb.getBoundingClientRect();
    drag = e.clientY >= r.top && e.clientY <= r.bottom ? e.clientY - r.top - th / 2 : 0;
    if (!drag) to(e.clientY, true);
    bar.classList.add('drag');
    bar.setPointerCapture(e.pointerId);
  });
  bar.addEventListener('pointermove', (e) => { if (drag !== null) to(e.clientY - drag, false); });
  const end = () => { drag = null; bar.classList.remove('drag'); };
  bar.addEventListener('pointerup', end);
  bar.addEventListener('pointercancel', end);
}
scrollbar();

// Media-only service worker: photos come from its cache on repeat visits
// (GitHub Pages revalidates everything after 10 minutes). Never touches HTML/JS/CSS.
if ('serviceWorker' in navigator && window.top === window && (location.protocol === 'https:' || location.hostname === 'localhost') && !/[?&]nosw/.test(location.search)) {
  addEventListener('load', () => { try { navigator.serviceWorker.register('./sw.js').catch(() => {}); } catch (e) {} }, { once: true });
}
