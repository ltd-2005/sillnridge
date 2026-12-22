// Parametric Maine buildings, drawn as line art.
import { Draft, house, bays } from './kit.js';

const win = (x, y, opts = {}) => ({ x, y, w: 0.9, h: 1.6, ...opts });

// Big house, little house, back house, barn: the Maine connected farm.
export function farm() {
  const D = new Draft();
  // Big house: 2 storey, 5 bays, centre door with fanlight, twin chimneys
  house(D, {
    cx: 0, cz: 0, w: 12, d: 9, h: 6, rise: 3.4,
    openings: (side, len) => {
      if (side === 'front') return bays(len, 5, { floors: [0.9, 3.9], door: 2, doorOpts: { fan: true, pilasters: true }, shutters: true });
      if (side === 'back') return bays(len, 4, { floors: [0.9, 3.9] });
      return bays(len, 2, { floors: [0.9, 3.9] }).concat([win(len / 2 - 0.35, 6.6, { w: 0.7, h: 1.1, cols: 2 })]);
    },
  });
  D.box(-2.4, 7.5, 0, 0.9, 3.3, 0.9);
  D.box(2.4, 7.5, 0, 0.9, 3.3, 0.9);
  // stone foundation band
  D.box(0, -0.6, 0, 12.2, 0.6, 9.2);
  // Little house (ell), one and a half storey, runs back to the right
  house(D, {
    cx: 9.5, cz: -1.5, w: 7, d: 6.4, h: 3.4, rise: 2.6,
    openings: (side, len) => {
      if (side === 'front') return [win(0.9, 0.9), { kind: 'door', x: 3, y: 0.05, w: 1, h: 2.1 }, win(5, 0.9)];
      if (side === 'back') return bays(len, 3);
      return [];
    },
  });
  // dormers on little house
  for (const x of [8, 11]) {
    house(D, { cx: x, cz: 0.3, y: 3.6, w: 1.5, d: 2.6, h: 1.5, rise: 0.8, ridgeX: false, clap: 0.22, openings: (s) => (s === 'front' ? [win(0.35, 0.25, { w: 0.8, h: 1, cols: 2 })] : []) });
  }
  D.box(10.8, 5.2, -1.5, 0.7, 1.6, 0.7);
  // Back house: woodshed with open bays
  house(D, {
    cx: 17.4, cz: -2.2, w: 8.8, d: 5.6, h: 3, rise: 2,
    openings: (side) => (side === 'front' ? [{ kind: 'door', x: 0.8, y: 0.05, w: 1.6, h: 2.3 }, win(3.4, 1, { w: 0.8, h: 1.1, cols: 2 }), { kind: 'door', x: 5.6, y: 0.05, w: 1.8, h: 2.4 }] : []),
  });
  // Barn: big gable end faces front, ridge along z
  house(D, {
    cx: 28, cz: -3.4, w: 12, d: 18, h: 6.5, rise: 5.4, ridgeX: false, clap: 0.34,
    openings: (side, len) => {
      if (side === 'front') return [{ kind: 'door', x: 3.5, y: 0.05, w: 5, h: 4.6 }, win(5.4, 7.2, { w: 1.2, h: 1.6, cols: 2 }), win(1.2, 2.2, { w: 0.9, h: 1.2, cols: 2 }), win(9.9, 2.2, { w: 0.9, h: 1.2, cols: 2 })];
      if (side === 'left' || side === 'right') return [0, 1, 2, 3].map((i) => win(2 + i * 4.2, 3.2, { w: 0.9, h: 1, cols: 2, rows: 1 }));
      return [];
    },
  });
  // barn door X-bracing
  const bz = -3.4 + 9 + 0.05;
  D.line([22 + 3.5, 0.1, bz], [22 + 8.5, 4.6, bz]);
  D.line([22 + 8.5, 0.1, bz], [22 + 3.5, 4.6, bz]);
  D.line([22 + 6, 0.1, bz], [22 + 6, 4.6, bz]);
  // cupola
  D.box(28, 11.4, -3.4, 1.8, 1.6, 1.8);
  for (const [x, z] of [[-0.9, 0], [0.9, 0], [0, -0.9], [0, 0.9]]) {
    const ax = Math.abs(x) > 0 ? 1 : 0;
    for (let k = 0.2; k < 1.6; k += 0.18) {
      if (ax) D.line([28 + x * 1.01, 11.4 + k, -3.4 - 0.6], [28 + x * 1.01, 11.4 + k, -3.4 + 0.6]);
      else D.line([28 - 0.6, 11.4 + k, -3.4 + z * 1.01], [28 + 0.6, 11.4 + k, -3.4 + z * 1.01]);
    }
  }
  D.spire(28, 13, -3.4, 1.45, 1.6, 4, Math.PI / 4);
  D.line([28, 14.6, -3.4], [28, 16.2, -3.4]);
  D.line([27.4, 15.6, -3.4], [28.6, 15.6, -3.4]);
  // stone wall and fence in front
  stoneWall(D, -8, 7.5, 40, 7.5);
  return D.translate(-10, 0, 0);
}

function stoneWall(D, x0, z0, x1, z1) {
  const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.7);
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n;
    const ax = x0 + (x1 - x0) * t0, az = z0 + (z1 - z0) * t0;
    const bx = x0 + (x1 - x0) * t1, bz = z0 + (z1 - z0) * t1;
    const h = 0.35 + ((i * 37) % 7) * 0.05;
    D.box((ax + bx) / 2, 0, (az + bz) / 2 + (((i * 13) % 5) - 2) * 0.04, Math.abs(bx - ax) * 0.92 || 0.6, h, 0.55);
    if (i % 2) D.box((ax + bx) / 2 + 0.1, h, (az + bz) / 2, Math.abs(bx - ax) * 0.6 || 0.4, 0.3, 0.45);
  }
}

// Cape Cod cottage: one and a half storey, centre chimney, two dormers
export function cape() {
  const D = new Draft();
  house(D, {
    w: 10, d: 8, h: 3, rise: 3.6,
    openings: (side, len) => {
      if (side === 'front') return [win(1.2, 0.9, { shutters: true }), win(2.9, 0.9, { shutters: true }), { kind: 'door', x: 4.45, y: 0.05, w: 1.1, h: 2.2, pilasters: true }, win(6.2, 0.9, { shutters: true }), win(7.9, 0.9, { shutters: true })];
      if (side === 'left' || side === 'right') return [win(1.6, 0.9), win(5.5, 0.9), win(3.6, 3.6, { w: 0.8, h: 1.3 })];
      return bays(len, 4);
    },
  });
  D.box(0, -0.5, 0, 10.2, 0.5, 8.2);
  D.box(0, 5.2, -0.3, 1.4, 2.4, 1.4);
  for (const x of [-2.6, 2.6]) {
    house(D, { cx: x, cz: 1.6, y: 3.6, w: 1.8, d: 3, h: 1.7, rise: 0.9, ridgeX: false, clap: 0.2, openings: (s) => (s === 'front' ? [win(0.45, 0.3, { w: 0.9, h: 1.1, cols: 3 })] : []) });
  }
  // ell + garden fence
  house(D, { cx: 7.5, cz: -1, w: 5, d: 5.4, h: 2.6, rise: 2.2, openings: (s) => (s === 'front' ? [win(0.8, 0.9), { kind: 'door', x: 2.8, y: 0.05, w: 1, h: 2.1 }] : []) });
  picket(D, -7, 6.5, 12, 6.5);
  return D;
}

function picket(D, x0, z, x1, z1) {
  D.line([x0, 0.45, z], [x1, 0.45, z1]);
  D.line([x0, 0.85, z], [x1, 0.85, z1]);
  for (let x = x0; x <= x1; x += 0.32) {
    D.line([x, 0, z], [x, 1.05, z]);
    D.line([x, 1.05, z], [x + 0.04, 1.15, z]);
  }
}

// Federal sea captain's house: hip roof, widow's walk, four chimneys, portico
export function federal() {
  const D = new Draft();
  house(D, {
    w: 13, d: 11, h: 9, rise: 3, hip: true,
    openings: (side, len) => {
      if (side === 'front') return bays(len, 5, { floors: [1, 4.1, 7.1], door: 2, doorOpts: { fan: true }, shutters: true }).map((o) => (o.y > 7 ? { ...o, h: 1.3 } : o));
      return bays(len, 4, { floors: [1, 4.1, 7.1] }).map((o) => (o.y > 7 ? { ...o, h: 1.3 } : o));
    },
  });
  D.box(0, -0.8, 0, 13.3, 0.8, 11.3);
  // belt courses
  for (const y of [3.7, 6.8]) D.poly([[-6.52, y, 5.52], [6.52, y, 5.52], [6.52, y, -5.52], [-6.52, y, -5.52]]);
  // corner quoins
  for (const [x, z] of [[-6.5, 5.5], [6.5, 5.5], [6.5, -5.5], [-6.5, -5.5]]) {
    for (let y = 0.3; y < 9; y += 0.6) D.line([x, y, z + Math.sign(z) * 0.02], [x - Math.sign(x) * 0.5, y, z + Math.sign(z) * 0.02]);
  }
  for (const [x, z] of [[-4.2, -3.2], [4.2, -3.2], [-4.2, 3.2], [4.2, 3.2]]) D.box(x, 10.2, z, 1, 3.2, 1.4);
  // widow's walk on the flat of the hip
  const y = 12.0;
  D.box(0, 11.6, 0, 4.4, 0.4, 3.4);
  D.railing([[-2.2, y, -1.7], [2.2, y, -1.7], [2.2, y, 1.7], [-2.2, y, 1.7]], 0.9, 0.2);
  // portico with columns and pediment
  const pz = 5.5;
  D.box(0, 0, pz + 1.3, 4.6, 0.35, 2.6);
  for (const x of [-1.9, -0.7, 0.7, 1.9]) D.cyl(x, 0.35, pz + 2.2, 0.17, 0.14, 3.2, 14, { hatch: 2 });
  D.box(0, 3.55, pz + 1.3, 4.6, 0.4, 2.6);
  const pf = pz + 2.62;
  D.face([[-2.4, 3.95, pf], [2.4, 3.95, pf], [0, 5, pf]]);
  D.face([[-1.8, 4.08, pf + 0.02], [1.8, 4.08, pf + 0.02], [0, 4.8, pf + 0.02]]);
  D.gableRoof(0, 3.95, pz + 1.3, 4.6, 2.6, 1.05, { ridgeX: false, over: 0.05, courses: 0.3 });
  // carriage barn to one side
  house(D, { cx: 12.5, cz: -2, w: 8, d: 7, h: 4.2, rise: 3, ridgeX: false, openings: (s) => (s === 'front' ? [{ kind: 'door', x: 1.2, y: 0.05, w: 2.6, h: 3 }, { kind: 'door', x: 4.4, y: 0.05, w: 2.6, h: 3 }, win(3.5, 4.6, { w: 1, h: 1.2, cols: 2, arch: true })] : bays(7, 3, { cols: 2 })) });
  D.translate(-3, 0, 0);
  return D;
}

// Lighthouse station: tower, lantern, keeper's house, oil house
export function lighthouse() {
  const D = new Draft();
  D.cyl(0, 0, 0, 3.2, 3.4, 1.2, 28, { hatch: 1 });
  D.cyl(0, 1.2, 0, 2.6, 1.85, 17, 32, { hatch: 2, rings: 6 });
  // tower windows (spiral)
  for (let i = 0; i < 4; i++) {
    const a = 0.4 + i * 1.7, y = 3.5 + i * 3.4, r = 2.6 - (0.75 * (y - 1.2)) / 17 + 0.05;
    const x = Math.cos(a) * r, z = Math.sin(a) * r, tx = -Math.sin(a) * 0.35, tz = Math.cos(a) * 0.35;
    D.poly([[x - tx, y, z - tz], [x + tx, y, z + tz], [x + tx, y + 1.3, z + tz], [x - tx, y + 1.3, z - tz]]);
    D.line([x, y, z], [x, y + 1.3, z]);
  }
  // gallery
  D.cyl(0, 18.2, 0, 2.7, 2.7, 0.3, 32, { hatch: 0 });
  const ring = Array.from({ length: 24 }, (_, i) => [Math.cos((i / 24) * Math.PI * 2) * 2.6, 18.5, Math.sin((i / 24) * Math.PI * 2) * 2.6]);
  D.railing(ring, 1, 0.22);
  // lantern
  D.cyl(0, 18.5, 0, 1.5, 1.5, 0.8, 10, { hatch: 1 });
  D.cyl(0, 19.3, 0, 1.5, 1.5, 2.2, 10, { hatch: 1, rings: 1, cap: false });
  D.dome(0, 21.5, 0, 1.6, 20, 5);
  D.cyl(0, 23.05, 0, 0.25, 0.25, 0.5, 10);
  D.line([0, 23.55, 0], [0, 24.6, 0]);
  // keeper's house (cape) and covered walkway
  const K = new Draft();
  house(K, {
    w: 9, d: 7, h: 3.2, rise: 3,
    openings: (side, len) => (side === 'front' ? [win(1, 0.9), win(2.7, 0.9), { kind: 'door', x: 4, y: 0.05, w: 1, h: 2.1 }, win(5.9, 0.9), win(7.4, 0.9)] : bays(len, 3)),
  });
  K.box(1.2, 5.4, 0, 0.9, 1.8, 0.9);
  house(K, { cx: -6.2, cz: 0, w: 3.4, d: 3, h: 2.6, rise: 1.4, openings: (s) => (s === 'front' ? [win(1.2, 0.9, { w: 0.8, h: 1.2, cols: 2 })] : []) });
  K.translate(10.5, 0, 3);
  D.add(K);
  // oil house
  house(D, { cx: -6.5, cz: 4.5, w: 3, d: 3, h: 2.4, rise: 1.2, clap: 0.18, brick: true, openings: (s) => (s === 'front' ? [{ kind: 'door', x: 1, y: 0.05, w: 1, h: 1.9 }] : []) });
  // granite ledge (stepped slabs)
  for (let i = 0; i < 9; i++) {
    const x = -14 + i * 4.2, z = 8 + ((i * 7) % 3), w = 3.6 + (i % 3);
    D.box(x, -1.4 - (i % 2) * 0.4, z, w, 1 + (i % 3) * 0.3, 3 + (i % 2));
  }
  // fog bell house
  house(D, { cx: 22, cz: 6, w: 4, d: 3.6, h: 2.6, rise: 1.6, openings: (s) => (s === 'front' ? [win(1.6, 0.8, { w: 0.8, h: 1.1, cols: 2 })] : []) });
  return D;
}

// White meetinghouse with tower and spire
export function meetinghouse() {
  const D = new Draft();
  house(D, {
    cx: 0, cz: -5, w: 12, d: 18, h: 8, rise: 4.4, ridgeX: false,
    openings: (side, len) => {
      if (side === 'left' || side === 'right') return [0, 1, 2, 3].map((i) => ({ x: 2 + i * 4, y: 1.6, w: 1.3, h: 4.6, arch: true, cols: 3, rows: 4 }));
      if (side === 'front') return [win(1.4, 1.6, { w: 1.3, h: 4.6, arch: true, cols: 3, rows: 4 }), win(9.3, 1.6, { w: 1.3, h: 4.6, arch: true, cols: 3, rows: 4 })];
      return [];
    },
  });
  D.box(0, -0.6, -5, 12.3, 0.6, 18.3);
  // tower base (projects from gable front)
  house(D, {
    cx: 0, cz: 5.3, w: 4.4, d: 3, h: 11, rise: 0, roof: false, gableEnds: false,
    openings: (side) => (side === 'front' ? [{ kind: 'door', x: 1.4, y: 0.05, w: 1.6, h: 3, fan: true, pilasters: true }, win(1.6, 5.5, { w: 1.2, h: 2, arch: true, cols: 2 })] : []),
  });
  D.box(0, 11, 5.3, 4.8, 0.5, 3.4);
  // belfry stage with arched openings
  D.box(0, 11.5, 5.3, 3.8, 3.4, 2.8);
  for (const s of [-1, 1]) {
    for (let k = 0; k <= 10; k++) {
      const a = (k / 10) * Math.PI;
      const x0 = Math.cos(a) * 0.7, y0 = 13.6 + Math.sin(a) * 0.7;
      const a2 = ((k + 1) / 10) * Math.PI;
      if (k < 10) D.line([x0, y0, 5.3 + s * 1.42], [Math.cos(a2) * 0.7, 13.6 + Math.sin(a2) * 0.7, 5.3 + s * 1.42]);
    }
    D.line([-0.7, 12, 5.3 + s * 1.42], [-0.7, 13.6, 5.3 + s * 1.42]);
    D.line([0.7, 12, 5.3 + s * 1.42], [0.7, 13.6, 5.3 + s * 1.42]);
  }
  D.railing([[-1.9, 14.9, 3.9], [1.9, 14.9, 3.9], [1.9, 14.9, 6.7], [-1.9, 14.9, 6.7]], 0.8, 0.24);
  // octagonal lantern stage and spire
  D.cyl(0, 14.9, 5.3, 1.4, 1.4, 2.6, 8, { hatch: 1 });
  D.cyl(0, 17.5, 5.3, 1.6, 1.6, 0.3, 8, { hatch: 1 });
  D.spire(0, 17.8, 5.3, 1.35, 9.5, 8, Math.PI / 8);
  D.line([0, 27.3, 5.3], [0, 29.2, 5.3]);
  D.line([-0.7, 28.4, 5.3], [0.7, 28.4, 5.3]);
  // horse sheds and fence
  picket(D, -14, 10, 14, 10);
  house(D, { cx: 14, cz: -6, w: 4, d: 14, h: 3, rise: 1.4, ridgeX: false, openings: (s, len) => (s === 'left' ? [0, 1, 2].map((i) => ({ kind: 'door', x: 1 + i * 4.4, y: 0.05, w: 2.6, h: 2.4 })) : []) });
  return D;
}

// Brick mill complex: two long blocks, stair tower, smokestack, canal
export function mill() {
  const D = new Draft();
  const millWin = (len, n, floors) => bays(len, n, { floors, w: 1.1, h: 2.1, cols: 3, rows: 2 }).map((o) => ({ ...o, arch: true }));
  house(D, { cx: 0, cz: 0, w: 46, d: 15, h: 18, rise: 2, clap: 0.6, courses: 0.9, openings: (side, len) => millWin(len, side === 'front' || side === 'back' ? 16 : 5, [1, 4.6, 8.2, 11.8, 15.4]) });
  // stair tower with mansard + belfry
  house(D, { cx: 4, cz: 8.4, w: 5, d: 2, h: 22, rise: 0, roof: false, clap: 0.6, openings: (s) => (s === 'front' ? [{ kind: 'door', x: 1.6, y: 0.05, w: 1.8, h: 3, fan: true }, ...[5, 9, 13, 17].map((y) => ({ x: 2, y, w: 1, h: 2, arch: true, cols: 2 }))] : []) });
  D.hipRoof(4, 22, 8.4, 5, 2, 2.4, { over: 0.2, flat: 0.5 });
  D.box(4, 24.4, 8.4, 2.2, 2.4, 1.6);
  D.spire(4, 26.8, 8.4, 1.6, 2.6, 4, Math.PI / 4);
  D.line([4, 29.4, 8.4], [4, 31, 8.4]);
  // second block stepping back
  const B = new Draft();
  house(B, { w: 30, d: 13, h: 14.4, rise: 1.6, clap: 0.6, courses: 0.9, openings: (side, len) => millWin(len, side === 'front' || side === 'back' ? 11 : 4, [1, 4.6, 8.2, 11.8]) });
  B.rotateY(Math.PI / 2).translate(30, 0, -14);
  D.add(B);
  // smokestack
  D.box(-28, 0, -8, 4, 3, 4);
  D.cyl(-28, 3, -8, 1.6, 1.1, 34, 20, { hatch: 1, rings: 10 });
  D.cyl(-28, 37, -8, 1.35, 1.35, 1, 20, { hatch: 1 });
  // canal edge and footbridge
  D.poly([[-40, -0.2, 14], [40, -0.2, 14], [40, -2.5, 14.6], [-40, -2.5, 14.6]], true);
  D.poly([[-40, -0.2, 22], [40, -0.2, 22], [40, -2.5, 21.4], [-40, -2.5, 21.4]], true);
  for (let x = -40; x < 40; x += 2.4) D.line([x, -0.2, 14], [x, -2.5, 14.6]);
  for (const s of [-1, 1]) {
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      pts.push([-14 + s * 1.2, 0.4 + Math.sin(t * Math.PI) * 1.4, 14 + t * 8]);
    }
    D.poly(pts, false);
    D.railing(pts.map((p) => [p[0], p[1], p[2]]), 1, 0.6, false);
  }
  return D;
}

// Queen Anne house: turret, wraparound porch, cross gables
export function queenAnne() {
  const D = new Draft();
  house(D, {
    w: 11, d: 10, h: 7, rise: 4.6, ridgeX: false,
    openings: (side, len) => {
      if (side === 'front') return [win(1.4, 1, { w: 1, h: 2 }), { kind: 'door', x: 4.6, y: 0.05, w: 1.1, h: 2.3 }, win(7.5, 1, { w: 1.6, h: 2, cols: 4 }), win(1.4, 4.2, { w: 1, h: 1.8 }), win(7.5, 4.2, { w: 1.6, h: 1.8, cols: 4 }), win(4.9, 8, { w: 1.2, h: 1.4, arch: true, cols: 2 })];
      return bays(len, 3, { floors: [1, 4.2] });
    },
  });
  // gable shingle pattern (fishscale hint)
  for (let y = 7.3; y < 11; y += 0.32) for (let x = -5 + ((y * 10) % 2) * 0.2; x < 5; x += 0.42) {
    const half = 5.5 * (1 - (y - 7) / 4.6);
    if (Math.abs(x) < half - 0.4 && !(Math.abs(x) < 1 && y > 7.8 && y < 9.6)) D.line([x, y, 5.03], [x + 0.21, y - 0.14, 5.03]);
  }
  // cross gable
  house(D, { cx: 4.5, cz: -2, w: 7, d: 5, h: 7, rise: 3.2, openings: (s) => (s === 'right' ? [win(2, 1, { w: 1, h: 2 }), win(2, 4.2, { w: 1, h: 1.8 })] : []) });
  // turret
  D.cyl(-5.5, 0, 4.4, 2, 2, 10, 20, { hatch: 2, rings: 30 });
  D.cone(-5.5, 10, 4.4, 2.5, 5.2, 24, 1);
  D.line([-5.5, 15.2, 4.4], [-5.5, 16.6, 4.4]);
  // wraparound porch
  const py = 0.6, ph = 3;
  D.box(0.5, 0, 7, 13, py, 4, { top: true });
  const cols = [];
  for (let x = -5.5; x <= 6.5; x += 2) cols.push([x, py, 8.8]);
  for (const [x, y, z] of cols) D.cyl(x, y, z, 0.13, 0.13, ph, 10, { hatch: 2 });
  D.railing(cols, 0.9, 0.16, false);
  D.box(0.5, py + ph, 7, 13.2, 0.35, 4.2);
  // spindle frieze
  for (let x = -6; x < 7; x += 0.25) D.line([x, py + ph - 0.5, 9.12], [x, py + ph - 0.05, 9.12]);
  D.gableRoof(0.5, py + ph + 0.35, 7, 13, 4, 0.8, { over: 0.2, ridgeX: true });
  D.box(1.6, 11.4, 0, 1, 3, 1);
  return D;
}
