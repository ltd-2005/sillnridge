import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { initViews } from './draw/views.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.config({ force3D: 'auto' });

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduced) root.classList.add('reduced');

// ---------- one clock: GSAP ticker drives Lenis, ScrollTrigger and the drawings ----------
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const views = initViews();
if (views) {
  gsap.ticker.add(() => views.frame(performance.now()));
  const mark = () => { views.dirty = true; };
  if (lenis) lenis.on('scroll', mark);
  else addEventListener('scroll', mark, { passive: true });
}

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
function start() {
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
  counters();
  endExit();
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

function textReveals() {
  document.querySelectorAll('[data-lines]').forEach((el) => {
    const s = SplitText.create(el, { type: 'lines', linesClass: 'sl-line' });
    maskLines(s.lines);
    gsap.from(s.lines, {
      yPercent: 105,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.06,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onComplete: () => s.revert(),
    });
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
    const pick = (b) => {
      btns.forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
      if (view) { view.setModel(b.dataset.model); view.setCam(b.dataset.cam); }
      setTimeout(() => ScrollTrigger.refresh(), 650);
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

// End of page: everything slides to its nearest edge, the wordmark stays.
function endExit() {
  const ftr = document.querySelector('[data-footer]');
  if (!ftr) return;
  const els = [...ftr.querySelectorAll('[data-exit]'), document.querySelector('.hdr')];
  const tl = gsap.timeline({ scrollTrigger: { trigger: ftr, start: 'top 30%', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } });
  els.forEach((el, i) => {
    tl.to(el, {
      x: () => edge(el, ftr).x,
      y: () => edge(el, ftr).y,
      ease: 'power2.in',
      duration: 1,
    }, i * 0.04);
  });
}
function edge(el, ftr) {
  const r = el.getBoundingClientRect();
  if (el.classList.contains('hdr')) return { x: 0, y: -r.height - 2 };
  const fr = ftr.getBoundingClientRect();
  const endTop = r.top - fr.top + innerHeight - fr.height; // where it sits at the very bottom
  const vw = innerWidth;
  const cx = r.left + r.width / 2;
  const dl = cx, dr = vw - cx;
  // footer blocks sit near the top of the final screen: go up unless clearly on a side
  const sideDist = Math.min(dl, dr);
  if (sideDist < vw * 0.22) return dl < dr ? { x: -(r.right + 40), y: 0 } : { x: vw - r.left + 40, y: 0 };
  return { x: 0, y: -(endTop + r.height + 40) };
}
