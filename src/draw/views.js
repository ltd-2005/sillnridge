// One WebGL renderer, one fixed canvas, many "views": each [data-view]
// element gets its own scene and camera, drawn into its rectangle with a
// scissor. Rendering happens only when something changed.
import * as THREE from 'three';
import * as M from './models.js';
import { CAMS, FRAME } from './cams.js';

const BLUE = new THREE.Color('#0031f5');
const NIGHT = new THREE.Color('#aab9ff');
const builders = { farm: M.farm, cape: M.cape, federal: M.federal, lighthouse: M.lighthouse, meetinghouse: M.meetinghouse, mill: M.mill, queen: M.queenAnne };
const geoCache = new Map();

function geometryFor(name) {
  if (geoCache.has(name)) return geoCache.get(name);
  const D = builders[name]();
  // Lines: sort by height so the drawing builds from the sill up.
  const n = D.L.length / 6;
  const idx = Array.from({ length: n }, (_, i) => i);
  const key = (i) => Math.min(D.L[i * 6 + 1], D.L[i * 6 + 4]) + 0.002 * (D.L[i * 6] + D.L[i * 6 + 2]);
  idx.sort((a, b) => key(a) - key(b));
  const pos = new Float32Array(n * 6), ord = new Float32Array(n * 2);
  idx.forEach((s, k) => {
    for (let j = 0; j < 6; j++) pos[k * 6 + j] = D.L[s * 6 + j];
    ord[k * 2] = ord[k * 2 + 1] = k / n;
  });
  const lines = new THREE.BufferGeometry();
  lines.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  lines.setAttribute('order', new THREE.BufferAttribute(ord, 1));
  const fills = new THREE.BufferGeometry();
  fills.setAttribute('position', new THREE.BufferAttribute(new Float32Array(D.T), 3));
  lines.computeBoundingSphere();
  const g = { lines, fills, segs: n };
  geoCache.set(name, g);
  return g;
}

const lineVS = `
attribute float order; varying float vO;
void main(){ vO = order; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const lineFS = `
uniform vec3 uColor; uniform float uDraw; varying float vO;
void main(){ if (vO > uDraw) discard; gl_FragColor = vec4(uColor, 1.0); }`;

class View {
  constructor(el, sys) {
    this.el = el;
    this.sys = sys;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.5, 600);
    this.camName = el.dataset.cam;
    this.draw = 0; // 0..1 how much of the drawing is drawn
    this.drawing = false;
    this.seen = false;
    this.lineMat = new THREE.ShaderMaterial({ vertexShader: lineVS, fragmentShader: lineFS, uniforms: { uColor: { value: sys.lineColor }, uDraw: { value: 0 } } });
    // fills only write depth (hidden-line removal), so the paper texture shows through the buildings
    this.fillMat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    this.spin = el.dataset.spin ? parseFloat(el.dataset.spin) : 0;
    this.mount(el.dataset.model);
  }

  // Swap the building. If the drawing is already on screen, the old one is
  // erased from the top down, then the new one draws in from the sill up.
  setModel(name, redraw = true) {
    if (name === (this.pending ?? this.model)) return;
    if (!redraw || !this.seen) {
      this.pending = null;
      this.mount(name);
      return;
    }
    this.pending = name;
    if (this.phase !== 'erase') {
      this.phase = 'erase';
      this.eraseFrom = this.draw;
      this.t0 = performance.now();
      this.dur = 0.75 * Math.max(0.3, this.draw);
      this.drawing = true;
    }
    this.sys.dirty = true;
  }

  mount(name) {
    this.model = name;
    this.scene.clear();
    const g = geometryFor(name);
    const fill = new THREE.Mesh(g.fills, this.fillMat);
    const lines = new THREE.LineSegments(g.lines, this.lineMat);
    fill.renderOrder = 0; // depth first, then the lines test against it
    lines.renderOrder = 1;
    this.scene.add(fill, lines);
    this.sys.dirty = true;
  }

  // Cameras glide from where they are to the new path instead of jumping.
  setCam(name) {
    if (name === this.camName) return;
    if (this.last) {
      this.camFrom = this.last;
      this.camT0 = performance.now();
    }
    this.camName = name;
    this.sys.dirty = true;
  }

  startDraw(dur = 2.4) {
    this.phase = 'draw';
    this.draw = 0;
    this.dur = dur;
    this.t0 = performance.now();
    this.drawing = true;
  }

  busy(now) {
    return this.drawing || this.spin || (this.camFrom && now - this.camT0 < CAM_GLIDE * 1000);
  }

  progress(rect, vh) {
    const track = this.el.closest('[data-track]');
    if (track) {
      const r = track.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
    }
    if (this.el.dataset.progress === 'top') return clamp(-rect.top / Math.max(1, rect.height), 0, 1);
    return clamp((vh - rect.top) / (vh + rect.height), 0, 1);
  }

  update(rect, vh, now) {
    if (this.drawing) {
      const t = clamp((now - this.t0) / (this.dur * 1000), 0, 1);
      if (this.phase === 'erase') {
        this.draw = this.eraseFrom * (1 - t * t);
        if (t >= 1) {
          this.mount(this.pending);
          this.pending = null;
          this.startDraw(2.6);
        }
      } else {
        this.draw = 1 - Math.pow(1 - t, 3);
        if (t >= 1) this.drawing = false;
      }
    }
    this.lineMat.uniforms.uDraw.value = this.draw * 1.001;
    const p = this.progress(rect, vh);
    const keys = CAMS[this.camName] || CAMS.default;
    let k = sample(keys, p);
    if (this.camName === 'card' && FRAME[this.model]) {
      const f = FRAME[this.model];
      k = { ...k, t: f.t, r: f.r * (k.r / 50) };
    }
    if (this.camFrom) {
      const g = clamp((now - this.camT0) / (CAM_GLIDE * 1000), 0, 1);
      if (g >= 1) this.camFrom = null;
      else k = mixK(this.camFrom, k, g * g * g * (g * (g * 6 - 15) + 10));
    }
    if (this.spin) k = { ...k, az: k.az + (now / 1000) * this.spin };
    this.last = k;
    const az = (k.az * Math.PI) / 180, el = (k.el * Math.PI) / 180;
    this.camera.position.set(k.t[0] + Math.sin(az) * Math.cos(el) * k.r, k.t[1] + Math.sin(el) * k.r, k.t[2] + Math.cos(az) * Math.cos(el) * k.r);
    this.camera.lookAt(k.t[0], k.t[1], k.t[2]);
    this.camera.fov = k.fov ?? 30;
    // optional screen-space shift so the subject can sit off centre
    const w = rect.width, h = rect.height;
    this.camera.aspect = w / h;
    if (k.sx || k.sy) this.camera.setViewOffset(w, h, (k.sx || 0) * w, (k.sy || 0) * h, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }
}

const CAM_GLIDE = 1.8;
function mixK(a, b, t) {
  const L = (x, y) => (x ?? 0) + ((y ?? 0) - (x ?? 0)) * t;
  let daz = (b.az - a.az) % 360;
  if (daz > 180) daz -= 360;
  if (daz < -180) daz += 360;
  return { t: [L(a.t[0], b.t[0]), L(a.t[1], b.t[1]), L(a.t[2], b.t[2])], r: L(a.r, b.r), az: a.az + daz * t, el: L(a.el, b.el), fov: L(a.fov ?? 30, b.fov ?? 30), sx: L(a.sx, b.sx), sy: L(a.sy, b.sy) };
}

function clamp(v, a, b) {
  return Math.min(b, Math.max(a, v));
}
const ease = (t) => t * t * (3 - 2 * t);
function sample(keys, p) {
  if (p <= keys[0].p) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    if (p <= keys[i].p) {
      const a = keys[i - 1], b = keys[i];
      const t = ease((p - a.p) / (b.p - a.p));
      const L = (x, y) => (x ?? 0) + ((y ?? 0) - (x ?? 0)) * t;
      return { t: [L(a.t[0], b.t[0]), L(a.t[1], b.t[1]), L(a.t[2], b.t[2])], r: L(a.r, b.r), az: L(a.az, b.az), el: L(a.el, b.el), fov: L(a.fov ?? 30, b.fov ?? 30), sx: L(a.sx, b.sx), sy: L(a.sy, b.sy) };
    }
  }
  return keys[keys.length - 1];
}

export function initViews() {
  const els = [...document.querySelectorAll('[data-view]')];
  if (!els.length) return null;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    document.documentElement.classList.add('no-gl');
    return null;
  }
  const cap = matchMedia('(pointer: coarse)').matches ? 2 : 1.75;
  renderer.setPixelRatio(Math.min(devicePixelRatio, cap));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = 'gl';
  document.body.appendChild(canvas);

  const sys = { dirty: true, views: [], canReveal: false, lineColor: BLUE.clone(), theme: 0, themeTarget: 0 };
  sys.views = els.map((el) => {
    const v = new View(el, sys);
    el._view = v;
    return v;
  });

  let W = 0, H = 0;
  const size = () => {
    // size once per real viewport change (not on mobile URL-bar jitter)
    const w = innerWidth, h = Math.max(innerHeight, document.documentElement.clientHeight);
    if (w === W && Math.abs(h - H) < 120 && W) return;
    W = w;
    H = h + (matchMedia('(pointer: coarse)').matches ? 120 : 0);
    renderer.setSize(W, H);
    sys.dirty = true;
  };
  size();
  addEventListener('resize', size);

  // reveal: start drawing a view the first time it is well inside the screen
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const v = e.target._view;
      v.visible = e.isIntersecting;
      if (e.isIntersecting) sys.dirty = true;
    }
  }, { rootMargin: '10% 0px' });
  els.forEach((el) => io.observe(el));

  let readySent = false;
  let active = true; // something moved last frame
  sys.frame = (now) => {
    const dt = Math.min(0.1, (now - (sys.lastNow ?? now)) / 1000);
    sys.lastNow = now;
    // Idle: nothing scrolled, nothing drawing, no theme shift. Skip every layout read.
    if (!sys.dirty && !active && Math.abs(sys.theme - sys.themeTarget) <= 0.002) return;
    let animating = false;
    if (Math.abs(sys.theme - sys.themeTarget) > 0.002) {
      // time-based, so the lines finish turning with the page (0.9 s) at any frame rate
      sys.theme += (sys.themeTarget - sys.theme) * (1 - Math.pow(0.02, dt / 0.9));
      sys.lineColor.copy(BLUE).lerp(NIGHT, sys.theme);
      sys.dirty = true;
    }
    const vh = innerHeight;
    const list = [];
    for (const v of sys.views) {
      if (!v.visible) continue;
      const r = v.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh || r.width < 2) continue;
      if (!v.seen && sys.canReveal && r.top < vh * 0.82) {
        v.seen = true;
        v.startDraw(v.el.dataset.hero ? 3.2 : 2.4);
      }
      if (v.busy(now)) animating = true;
      list.push([v, r]);
    }
    active = animating;
    if (!sys.dirty && !animating) return;
    sys.dirty = false;
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.setScissorTest(true);
    for (const [v, r] of list) {
      v.update(r, vh, now);
      const x = Math.max(0, r.left), y = Math.max(0, r.top);
      const w = Math.min(W, r.right) - x, h = Math.min(vh, r.bottom) - y;
      if (w <= 0 || h <= 0) continue;
      renderer.setScissor(x, H - y - h, w, h);
      renderer.setViewport(r.left, H - r.bottom, r.width, r.height);
      renderer.render(v.scene, v.camera);
    }
    if (!readySent) {
      readySent = true;
      dispatchEvent(new Event('hero:ready'));
    }
  };
  // Upload every building's buffers to the GPU in quiet time (one per idle slot),
  // so a drawing that scrolls into view for the first time never hitches.
  sys.warm = () => {
    const todo = [...new Set(sys.views.map((v) => v.scene))];
    const cam = new THREE.PerspectiveCamera();
    const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 1500 }) : (f) => setTimeout(f, 60);
    const step = () => {
      const sc = todo.shift();
      if (!sc) return;
      renderer.setScissorTest(true);
      renderer.setScissor(0, 0, 1, 1);
      renderer.setViewport(0, 0, 1, 1);
      renderer.render(sc, cam);
      sys.dirty = true; // the next real frame repaints over the 1px
      idle(step);
    };
    idle(step);
  };
  sys.reveal = () => {
    sys.canReveal = true;
    sys.dirty = true;
  };
  return sys;
}
