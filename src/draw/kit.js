// A tiny drafting kit: builds a building as one set of line segments plus
// one set of opaque fill triangles (for hidden-line removal).
// Units are roughly metres. +y is up.

export class Draft {
  constructor() {
    this.L = []; // line segments, 6 numbers each
    this.T = []; // triangles, 9 numbers each
  }

  line(a, b) {
    this.L.push(a[0], a[1], a[2], b[0], b[1], b[2]);
  }

  poly(pts, closed = true) {
    for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) this.line(pts[i], pts[(i + 1) % pts.length]);
  }

  tri(a, b, c) {
    this.T.push(...a, ...b, ...c);
  }

  quadFill(a, b, c, d) {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }

  // convex polygon fill (fan)
  fill(pts) {
    for (let i = 1; i < pts.length - 1; i++) this.tri(pts[0], pts[i], pts[i + 1]);
  }

  face(pts, edges = true) {
    this.fill(pts);
    if (edges) this.poly(pts);
  }

  // Axis-aligned box, x/z centred, y from base.
  box(cx, y0, cz, w, h, d, { edges = true, top = true } = {}) {
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, y1 = y0 + h;
    const p = [
      [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1],
      [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1],
    ];
    const faces = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [0, 3, 2, 1]];
    if (top) faces.push([4, 5, 6, 7]);
    faces.forEach((f) => this.fill(f.map((i) => p[i])));
    if (edges) {
      for (let i = 0; i < 4; i++) {
        this.line(p[i], p[(i + 1) % 4]);
        this.line(p[i + 4], p[((i + 1) % 4) + 4]);
        this.line(p[i], p[i + 4]);
      }
    }
    return p;
  }

  // Cylinder (or frustum) with vertical hatching lines at every segment.
  cyl(cx, y0, cz, r0, r1, h, seg = 24, { hatch = 1, rings = 0, cap = true } = {}) {
    const y1 = y0 + h;
    const ring = (r, y) => Array.from({ length: seg }, (_, i) => {
      const a = (i / seg) * Math.PI * 2;
      return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
    });
    const A = ring(r0, y0), B = ring(r1, y1);
    for (let i = 0; i < seg; i++) {
      const j = (i + 1) % seg;
      this.quadFill(A[i], A[j], B[j], B[i]);
      if (hatch && i % hatch === 0) this.line(A[i], B[i]);
    }
    if (cap) this.fill(B);
    this.poly(A);
    this.poly(B);
    for (let k = 1; k <= rings; k++) {
      const t = k / (rings + 1);
      this.poly(ring(r0 + (r1 - r0) * t, y0 + h * t));
    }
    return { A, B };
  }

  cone(cx, y0, cz, r, h, seg = 24, hatch = 2) {
    const tip = [cx, y0 + h, cz];
    const A = Array.from({ length: seg }, (_, i) => {
      const a = (i / seg) * Math.PI * 2;
      return [cx + Math.cos(a) * r, y0, cz + Math.sin(a) * r];
    });
    for (let i = 0; i < seg; i++) {
      this.tri(A[i], A[(i + 1) % seg], tip);
      if (i % hatch === 0) this.line(A[i], tip);
    }
    this.poly(A);
  }

  // Polygonal pyramid / spire with n sides
  spire(cx, y0, cz, r, h, n = 8, rot = Math.PI / 8) {
    const tip = [cx, y0 + h, cz];
    const A = Array.from({ length: n }, (_, i) => {
      const a = rot + (i / n) * Math.PI * 2;
      return [cx + Math.cos(a) * r, y0, cz + Math.sin(a) * r];
    });
    for (let i = 0; i < n; i++) {
      this.tri(A[i], A[(i + 1) % n], tip);
      this.line(A[i], tip);
      // shingle courses
      for (let k = 1; k < 9; k++) {
        const t = k / 9;
        const p = lerp3(A[i], tip, t), q = lerp3(A[(i + 1) % n], tip, t);
        this.line(p, q);
      }
    }
    this.poly(A);
  }

  // Dome made from rings
  dome(cx, y0, cz, r, seg = 24, rings = 6) {
    let prev = null;
    for (let k = 0; k <= rings; k++) {
      const a = (k / rings) * (Math.PI / 2);
      const rr = Math.cos(a) * r, y = y0 + Math.sin(a) * r;
      const ring = Array.from({ length: seg }, (_, i) => {
        const b = (i / seg) * Math.PI * 2;
        return [cx + Math.cos(b) * rr, y, cz + Math.sin(b) * rr];
      });
      if (prev) {
        for (let i = 0; i < seg; i++) {
          const j = (i + 1) % seg;
          this.quadFill(prev[i], prev[j], ring[j], ring[i]);
          if (i % 2 === 0) this.line(prev[i], ring[i]);
        }
      }
      if (k < rings) this.poly(ring);
      prev = ring;
    }
  }

  // Wall: an origin, a unit u (along) and the up axis, a width and height,
  // optional gable peak height. Windows/doors cut the clapboards.
  wall(o, u, n, w, h, { gable = 0, clap = 0.28, openings = [], brick = false, fill = true } = {}) {
    const P = (x, y, off = 0) => [o[0] + u[0] * x + n[0] * off, o[1] + y, o[2] + u[2] * x + n[2] * off];
    const outline = gable ? [P(0, 0), P(w, 0), P(w, h), P(w / 2, h + gable), P(0, h)] : [P(0, 0), P(w, 0), P(w, h), P(0, h)];
    if (fill) this.fill(outline);
    this.poly(outline);
    const off = 0.015;
    // siding courses
    if (clap) {
      const top = h + gable;
      for (let y = clap; y < top - 0.05; y += clap) {
        let x0 = 0, x1 = w;
        if (y > h) {
          const k = (y - h) / gable;
          x0 = (w / 2) * k;
          x1 = w - (w / 2) * k;
        }
        let segs = [[x0 + 0.02, x1 - 0.02]];
        for (const op of openings) {
          if (y > op.y - 0.08 && y < op.y + op.h + 0.12) segs = cut(segs, op.x - 0.12, op.x + op.w + 0.12);
        }
        const dash = brick ? 1 : 0;
        for (const [a, b] of segs) {
          if (b - a < 0.05) continue;
          if (dash && Math.round(y / clap) % 3 === 0) {
            // brick bond hint: short vertical joints on every third course
            for (let x = a + ((Math.round(y / clap) % 2) * 0.3); x < b; x += 0.6) this.line(P(x, y, off), P(x, y - clap, off));
          }
          this.line(P(a, y, off), P(b, y, off));
        }
      }
    }
    for (const op of openings) this.opening(P, op);
  }

  opening(P, op) {
    const o = 0.03;
    const { x, y, w, h } = op;
    // casing
    this.poly([P(x - 0.1, y - 0.06, o), P(x + w + 0.1, y - 0.06, o), P(x + w + 0.1, y + h + 0.12, o), P(x - 0.1, y + h + 0.12, o)]);
    if (op.kind === 'door') {
      this.poly([P(x, y, o), P(x + w, y, o), P(x + w, y + h, o), P(x, y + h, o)]);
      // six panels
      const pw = (w - 0.24) / 2;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
        const px = x + 0.08 + i * (pw + 0.08), py = y + 0.12 + j * ((h - 0.3) / 3);
        this.poly([P(px, py, o), P(px + pw, py, o), P(px + pw, py + (h - 0.5) / 3, o), P(px, py + (h - 0.5) / 3, o)]);
      }
      if (op.fan) {
        const cx = x + w / 2, cy = y + h + 0.14, r = w / 2 + 0.1;
        const arc = [];
        for (let i = 0; i <= 12; i++) {
          const a = (i / 12) * Math.PI;
          arc.push(P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, o));
        }
        this.poly(arc, false);
        for (let i = 0; i <= 12; i += 2) this.line(P(cx, cy, o), arc[i]);
      }
      if (op.pilasters) {
        for (const px of [x - 0.32, x + w + 0.12]) {
          this.poly([P(px, y - 0.06, o), P(px + 0.2, y - 0.06, o), P(px + 0.2, y + h + 0.2, o), P(px, y + h + 0.2, o)]);
          this.line(P(px + 0.1, y, o), P(px + 0.1, y + h + 0.1, o));
        }
        this.poly([P(x - 0.4, y + h + 0.2, o), P(x + w + 0.4, y + h + 0.2, o), P(x + w + 0.4, y + h + 0.34, o), P(x - 0.4, y + h + 0.34, o)]);
      }
      return;
    }
    // double-hung sash window: two sashes, muntins
    const mid = y + h / 2;
    this.poly([P(x, y, o), P(x + w, y, o), P(x + w, y + h, o), P(x, y + h, o)]);
    this.line(P(x, mid, o), P(x + w, mid, o));
    const cols = op.cols || 3, rows = op.rows || 2;
    for (let i = 1; i < cols; i++) {
      const px = x + (w * i) / cols;
      this.line(P(px, y, o), P(px, y + h, o));
    }
    for (const s of [y, mid]) for (let j = 1; j < rows; j++) {
      const py = s + ((h / 2) * j) / rows;
      this.line(P(x, py, o), P(x + w, py, o));
    }
    // sill
    this.line(P(x - 0.16, y - 0.1, o), P(x + w + 0.16, y - 0.1, o));
    if (op.shutters) {
      for (const sx of [x - 0.48, x + w + 0.12]) {
        this.poly([P(sx, y, o), P(sx + 0.36, y, o), P(sx + 0.36, y + h, o), P(sx, y + h, o)]);
        for (let k = 0.12; k < h; k += 0.12) this.line(P(sx + 0.05, y + k, o), P(sx + 0.31, y + k, o));
      }
    }
    if (op.arch) {
      const cx = x + w / 2, cy = y + h, r = w / 2;
      const arc = [];
      for (let i = 0; i <= 10; i++) {
        const a = (i / 10) * Math.PI;
        arc.push(P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, o));
      }
      this.poly(arc, false);
    }
  }

  // Gable roof over a box footprint. Ridge along x. Returns nothing.
  gableRoof(cx, y, cz, w, d, rise, { over = 0.35, courses = 0.42, ridgeX = true } = {}) {
    const hw = w / 2 + over, hd = d / 2 + over;
    const yE = y - (rise / (d / 2)) * over;
    let pts;
    if (ridgeX) {
      const a = [cx - hw, yE, cz - hd], b = [cx + hw, yE, cz - hd], c = [cx + hw, y + rise, cz], dd = [cx - hw, y + rise, cz];
      const e = [cx + hw, yE, cz + hd], f = [cx - hw, yE, cz + hd];
      this.face([a, b, c, dd]);
      this.face([f, e, c, dd]);
      this.roofCourses(a, b, dd, c, courses);
      this.roofCourses(f, e, dd, c, courses);
      // rake boards
      pts = [a, dd, f];
    } else {
      const hw2 = w / 2 + over, hd2 = d / 2 + over;
      const yE2 = y - (rise / (w / 2)) * over;
      const a = [cx - hw2, yE2, cz - hd2], b = [cx - hw2, yE2, cz + hd2], c = [cx, y + rise, cz + hd2], dd = [cx, y + rise, cz - hd2];
      const e = [cx + hw2, yE2, cz + hd2], f = [cx + hw2, yE2, cz - hd2];
      this.face([a, b, c, dd]);
      this.face([f, e, c, dd]);
      this.roofCourses(a, dd, b, c, courses, true);
      this.roofCourses(f, dd, e, c, courses, true);
    }
  }

  // Lines parallel to the eave across a roof plane (eave p0-p1 to ridge p2-p3)
  roofCourses(p0, p1, p2, p3, step, alongSecond = false) {
    if (alongSecond) {
      // eave p0..p2, ridge p1..p3
      const len = dist(p0, p1);
      for (let t = step / len; t < 1; t += step / len) this.line(lerp3(p0, p1, t), lerp3(p2, p3, t));
      return;
    }
    const len = dist(p0, p2);
    for (let t = step / len; t < 1; t += step / len) this.line(lerp3(p0, p2, t), lerp3(p1, p3, t));
  }

  hipRoof(cx, y, cz, w, d, rise, { over = 0.3, courses = 0.4, flat = 0 } = {}) {
    const hw = w / 2 + over, hd = d / 2 + over;
    const a = [cx - hw, y, cz - hd], b = [cx + hw, y, cz - hd], c = [cx + hw, y, cz + hd], e = [cx - hw, y, cz + hd];
    const inset = Math.min(hw, hd) * (1 - flat);
    const r0 = [cx - hw + inset, y + rise, cz - hd + inset], r1 = [cx + hw - inset, y + rise, cz - hd + inset];
    const r2 = [cx + hw - inset, y + rise, cz + hd - inset], r3 = [cx - hw + inset, y + rise, cz + hd - inset];
    const planes = [[a, b, r1, r0], [b, c, r2, r1], [c, e, r3, r2], [e, a, r0, r3]];
    for (const [p0, p1, q1, q0] of planes) {
      this.face([p0, p1, q1, q0]);
      const len = dist(p0, q0);
      for (let t = courses / len; t < 1; t += courses / len) this.line(lerp3(p0, q0, t), lerp3(p1, q1, t));
    }
    this.face([r0, r1, r2, r3]);
    return [r0, r1, r2, r3];
  }

  railing(pts, h = 0.9, spacing = 0.18, closed = true) {
    const n = pts.length;
    for (let i = 0; i < n - (closed ? 0 : 1); i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const at = [a[0], a[1] + h, a[2]], bt = [b[0], b[1] + h, b[2]];
      this.line(at, bt);
      this.line([a[0], a[1] + 0.08, a[2]], [b[0], b[1] + 0.08, b[2]]);
      const len = dist(a, b);
      for (let t = 0; t <= 1.0001; t += spacing / len) {
        const p = lerp3(a, b, t);
        this.line(p, [p[0], p[1] + h, p[2]]);
      }
    }
  }

  translate(dx, dy, dz) {
    for (let i = 0; i < this.L.length; i += 3) { this.L[i] += dx; this.L[i + 1] += dy; this.L[i + 2] += dz; }
    for (let i = 0; i < this.T.length; i += 3) { this.T[i] += dx; this.T[i + 1] += dy; this.T[i + 2] += dz; }
    return this;
  }

  rotateY(a) {
    const c = Math.cos(a), s = Math.sin(a);
    for (const arr of [this.L, this.T]) for (let i = 0; i < arr.length; i += 3) {
      const x = arr[i], z = arr[i + 2];
      arr[i] = x * c + z * s;
      arr[i + 2] = -x * s + z * c;
    }
    return this;
  }

  add(other) {
    this.L.push(...other.L);
    this.T.push(...other.T);
    return this;
  }
}

function cut(segs, a, b) {
  const out = [];
  for (const [s, e] of segs) {
    if (b <= s || a >= e) out.push([s, e]);
    else {
      if (a > s) out.push([s, a]);
      if (b < e) out.push([b, e]);
    }
  }
  return out;
}

export function lerp3(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function dist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

// Helper: build a rectangular clapboard block (4 walls), ridge along x.
// Each side gets openings via a function (side, width, height) => openings[]
export function house(D, { cx = 0, cz = 0, y = 0, w, d, h, rise, gableEnds = true, clap = 0.26, brick = false, openings = () => [], hip = false, roof = true, ridgeX = true, over, courses }) {
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
  const sides = [
    // front (+z), facing +z, runs x0->x1
    { o: [x0, y, z1], u: [1, 0, 0], n: [0, 0, 1], len: w, g: !ridgeX },
    // right (+x), runs z1->z0
    { o: [x1, y, z1], u: [0, 0, -1], n: [1, 0, 0], len: d, g: ridgeX },
    // back (-z), runs x1->x0
    { o: [x1, y, z0], u: [-1, 0, 0], n: [0, 0, -1], len: w, g: !ridgeX },
    // left (-x), runs z0->z1
    { o: [x0, y, z0], u: [0, 0, 1], n: [-1, 0, 0], len: d, g: ridgeX },
  ];
  const names = ['front', 'right', 'back', 'left'];
  sides.forEach((s, i) => {
    D.wall(s.o, s.u, s.n, s.len, h, {
      gable: !hip && roof && gableEnds && s.g ? rise : 0,
      clap,
      brick,
      openings: openings(names[i], s.len, h) || [],
    });
  });
  // floor/top fill so nothing shows through
  D.fill([[x0, y + h, z0], [x1, y + h, z0], [x1, y + h, z1], [x0, y + h, z1]]);
  if (!roof) return;
  if (hip) return D.hipRoof(cx, y + h, cz, w, d, rise, { over: over ?? 0.3, courses: courses ?? 0.4 });
  D.gableRoof(cx, y + h, cz, w, d, rise, { ridgeX, over: over ?? 0.35, courses: courses ?? 0.42 });
}

// Evenly spaced windows on a wall
export function bays(len, n, { y = 0.9, w = 0.9, h = 1.6, floors = [0.9], door = -1, doorOpts = {}, shutters = false, cols, rows } = {}) {
  const out = [];
  const step = len / n;
  for (const fy of floors) {
    for (let i = 0; i < n; i++) {
      const cx = step * (i + 0.5);
      if (i === door && fy === floors[0]) {
        out.push({ kind: 'door', x: cx - 0.55, y: 0.05, w: 1.1, h: 2.2, ...doorOpts });
      } else {
        out.push({ x: cx - w / 2, y: fy, w, h, shutters, cols, rows });
      }
    }
  }
  return out;
}
