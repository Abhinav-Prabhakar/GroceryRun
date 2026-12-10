import { buildObstacles } from '../world/layout';
import type { Vec2 } from './types';

const CELL = 0.3;
const X0 = -19.7;
const Z0 = -13.75;
const X1 = 19.7;
const Z1 = 13.75;
const RADIUS = 0.24;

const DX = [1, 1, 0, -1, -1, -1, 0, 1];
const DZ = [0, 1, 1, 1, 0, -1, -1, -1];
const STEP = [CELL, CELL * Math.SQRT2, CELL, CELL * Math.SQRT2, CELL, CELL * Math.SQRT2, CELL, CELL * Math.SQRT2];

type Rect = { x0: number; x1: number; z0: number; z1: number };

/**
 * The building shell and vestibule cheeks for the demo market. Exported so a
 * store bundle can rebuild the same walkable grid without the nav class
 * knowing about Meridian.
 */
export const SHELL_BLOCKS: Rect[] = [
  { x0: -20.4, x1: -19.82, z0: -14.2, z1: 14.2 },
  { x0: 19.82, x1: 20.4, z0: -14.2, z1: 14.2 },
  { x0: -20.4, x1: 20.4, z0: -14.2, z1: -13.98 },
  { x0: -20.4, x1: -3.2, z0: 13.78, z1: 14.4 },
  { x0: 3.2, x1: 20.4, z0: 13.78, z1: 14.4 },
  { x0: -3.55, x1: -3.12, z0: 12.28, z1: 14.1 },
  { x0: 3.12, x1: 3.55, z0: 12.28, z1: 14.1 },
];

export type NavGridOptions = {
  x0?: number;
  x1?: number;
  z0?: number;
  z1?: number;
  obstacles?: Rect[];
  /** walkable margin inside the bounds; defaults to the historic floor inset */
  inset?: number;
  /** include the store shell and vestibule cheeks (ground floor) */
  shell?: boolean;
};

class MinHeap {
  private f: number[] = [];
  private v: number[] = [];

  get size() {
    return this.f.length;
  }

  push(f: number, v: number) {
    this.f.push(f);
    this.v.push(v);
    let i = this.f.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.f[p] <= this.f[i]) break;
      [this.f[p], this.f[i]] = [this.f[i], this.f[p]];
      [this.v[p], this.v[i]] = [this.v[i], this.v[p]];
      i = p;
    }
  }

  pop(): number {
    const top = this.v[0];
    const lastF = this.f.pop()!;
    const lastV = this.v.pop()!;
    if (this.f.length) {
      this.f[0] = lastF;
      this.v[0] = lastV;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < this.f.length && this.f[l] < this.f[m]) m = l;
        if (r < this.f.length && this.f[r] < this.f[m]) m = r;
        if (m === i) break;
        [this.f[m], this.f[i]] = [this.f[i], this.f[m]];
        [this.v[m], this.v[i]] = [this.v[i], this.v[m]];
        i = m;
      }
    }
    return top;
  }
}

function angleDiff(a: number, b: number): number {
  let d = Math.abs(a - b);
  while (d > Math.PI) d = Math.PI * 2 - d;
  return d;
}

export class NavGrid {
  readonly cols: number;
  readonly rows: number;
  readonly cell = CELL;
  readonly x0: number;
  readonly x1: number;
  readonly z0: number;
  readonly z1: number;
  readonly walkable: Uint8Array;
  private blocks: Rect[] = [];
  private inset: number;
  private nearestCache = new Map<string, number>();
  private distCache = new Map<number, Float32Array>();

  constructor(options: NavGridOptions = {}) {
    this.x0 = options.x0 ?? X0;
    this.x1 = options.x1 ?? X1;
    this.z0 = options.z0 ?? Z0;
    this.z1 = options.z1 ?? Z1;
    this.inset = options.inset ?? 0.06;
    this.cols = Math.round((this.x1 - this.x0) / CELL) + 1;
    this.rows = Math.round((this.z1 - this.z0) / CELL) + 1;
    this.walkable = new Uint8Array(this.cols * this.rows);
    this.build(options);
  }

  private build(options: NavGridOptions) {
    const rects: Rect[] = (options.obstacles ?? buildObstacles()).map((o) => ({
      x0: o.x0,
      x1: o.x1,
      z0: o.z0,
      z1: o.z1,
    }));
    if (options.shell !== false) {
      // Building shell and vestibule cheeks. The entrance doors stay open.
      rects.push(...SHELL_BLOCKS);
    }
    this.blocks = rects;

    const inset = this.inset;
    for (let iz = 0; iz < this.rows; iz++) {
      for (let ix = 0; ix < this.cols; ix++) {
        const x = this.cx(ix);
        const z = this.cz(iz);
        let ok = x > this.x0 + inset && x < this.x1 - inset && z > this.z0 + inset && z < this.z1 - inset;
        if (ok) {
          for (const r of this.blocks) {
            if (x > r.x0 - RADIUS && x < r.x1 + RADIUS && z > r.z0 - RADIUS && z < r.z1 + RADIUS) {
              ok = false;
              break;
            }
          }
        }
        this.walkable[iz * this.cols + ix] = ok ? 1 : 0;
      }
    }
  }

  private cx(ix: number) {
    return this.x0 + ix * CELL;
  }

  private cz(iz: number) {
    return this.z0 + iz * CELL;
  }

  private toIx(x: number) {
    return Math.round((x - this.x0) / CELL);
  }

  private toIz(z: number) {
    return Math.round((z - this.z0) / CELL);
  }

  idx(ix: number, iz: number) {
    return iz * this.cols + ix;
  }

  isWalkable(ix: number, iz: number) {
    return ix >= 0 && iz >= 0 && ix < this.cols && iz < this.rows && this.walkable[iz * this.cols + ix] === 1;
  }

  isPointWalkable(x: number, z: number) {
    return this.isWalkable(this.toIx(x), this.toIz(z));
  }

  cellFor(x: number, z: number) {
    return { ix: this.toIx(x), iz: this.toIz(z) };
  }

  centreFor(cell: number): Vec2 {
    const ix = cell % this.cols;
    const iz = Math.floor(cell / this.cols);
    return { x: this.cx(ix), z: this.cz(iz) };
  }

  /** Nearest walkable cell, spiralling outwards. Deterministic tie-break. */
  nearestCell(x: number, z: number): number {
    const key = `${x.toFixed(2)},${z.toFixed(2)}`;
    const cached = this.nearestCache.get(key);
    if (cached !== undefined) return cached;
    let ix = Math.min(this.cols - 1, Math.max(0, this.toIx(x)));
    let iz = Math.min(this.rows - 1, Math.max(0, this.toIz(z)));
    if (this.isWalkable(ix, iz)) {
      const c = this.idx(ix, iz);
      this.nearestCache.set(key, c);
      return c;
    }
    for (let r = 1; r < 45; r++) {
      let best = -1;
      let bestD = Infinity;
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
          const nx = ix + dx;
          const nz = iz + dz;
          if (!this.isWalkable(nx, nz)) continue;
          const d = Math.hypot(this.cx(nx) - x, this.cz(nz) - z);
          if (d < bestD) {
            bestD = d;
            best = this.idx(nx, nz);
          }
        }
      }
      if (best >= 0) {
        this.nearestCache.set(key, best);
        return best;
      }
    }
    this.nearestCache.set(key, 0);
    return 0;
  }

  nearestPoint(x: number, z: number): Vec2 {
    const cell = this.nearestCell(x, z);
    return this.centreFor(cell);
  }

  /** Single-source distances on the 8-connected walkable grid. */
  private distancesFrom(cell: number): Float32Array {
    const cached = this.distCache.get(cell);
    if (cached) return cached;
    const n = this.cols * this.rows;
    const dist = new Float32Array(n);
    dist.fill(Infinity);
    const open = new MinHeap();
    dist[cell] = 0;
    open.push(0, cell);
    while (open.size) {
      const v = open.pop();
      const base = dist[v];
      const ix = v % this.cols;
      const iz = Math.floor(v / this.cols);
      for (let d = 0; d < 8; d++) {
        const nx = ix + DX[d];
        const nz = iz + DZ[d];
        if (!this.isWalkable(nx, nz)) continue;
        if (d % 2 === 1) {
          if (!this.isWalkable(ix + DX[d], iz) || !this.isWalkable(ix, iz + DZ[d])) continue;
        }
        const ni = nz * this.cols + nx;
        const nd = base + STEP[d];
        if (nd + 1e-6 < dist[ni]) {
          dist[ni] = nd;
          open.push(nd, ni);
        }
      }
    }
    this.distCache.set(cell, dist);
    return dist;
  }

  /** Walking distance between two world points, snapped to the grid. */
  distance(a: Vec2, b: Vec2): number {
    const ca = this.nearestCell(a.x, a.z);
    const cb = this.nearestCell(b.x, b.z);
    if (ca === cb) return Math.hypot(a.x - b.x, a.z - b.z);
    const pa = this.centreFor(ca);
    const pb = this.centreFor(cb);
    return (
      Math.hypot(pa.x - a.x, pa.z - a.z) +
      this.distancesFrom(ca)[cb] +
      Math.hypot(b.x - pb.x, b.z - pb.z)
    );
  }

  /**
   * Turn-aware A* for a single leg. Heading is part of the state, so the path
   * avoids needless zig-zags and the resulting turns are honest.
   */
  findPath(a: Vec2, b: Vec2): Vec2[] {
    const start = this.nearestCell(a.x, a.z);
    const goal = this.nearestCell(b.x, b.z);
    const pa = this.centreFor(start);
    const pb = this.centreFor(goal);
    if (start === goal) return dedupe([a, b]);

    const n = this.cols * this.rows;
    const states = n * 8;
    const gScore = new Float64Array(states);
    gScore.fill(Infinity);
    const prev = new Int32Array(states);
    prev.fill(-1);
    const open = new MinHeap();
    const gx = goal % this.cols;
    const gz = Math.floor(goal / this.cols);
    const h = (cell: number) => {
      const ix = cell % this.cols;
      const iz = Math.floor(cell / this.cols);
      return Math.hypot(ix - gx, iz - gz) * CELL;
    };

    for (let d = 0; d < 8; d++) {
      const s = start * 8 + d;
      gScore[s] = 0;
      open.push(h(start), s);
    }

    let bestState = -1;
    let bestG = Infinity;
    while (open.size) {
      const s = open.pop();
      const cell = Math.floor(s / 8);
      const dir = s % 8;
      const g = gScore[s];
      if (g > bestG) continue;
      if (cell === goal) {
        if (g < bestG) {
          bestG = g;
          bestState = s;
          if (g <= h(goal) + 0.01) break;
        }
        continue;
      }
      const ix = cell % this.cols;
      const iz = Math.floor(cell / this.cols);
      for (let nd = 0; nd < 8; nd++) {
        const nx = ix + DX[nd];
        const nz = iz + DZ[nd];
        if (!this.isWalkable(nx, nz)) continue;
        if (nd % 2 === 1) {
          if (!this.isWalkable(ix + DX[nd], iz) || !this.isWalkable(ix, iz + DZ[nd])) continue;
        }
        const turn = angleDiff(dirH(dir), dirH(nd)) * 0.22;
        const ng = g + STEP[nd] + turn;
        // Slight straightness bias, so equal-cost paths do not wobble.
        const ns = (nz * this.cols + nx) * 8 + nd;
        if (ng + 1e-6 < gScore[ns]) {
          gScore[ns] = ng;
          prev[ns] = s;
          open.push(ng + h(nz * this.cols + nx), ns);
        }
      }
    }

    if (bestState < 0) return dedupe([a, b]);
    const cells: number[] = [];
    let cur = bestState;
    while (cur >= 0) {
      cells.push(Math.floor(cur / 8));
      cur = prev[cur];
    }
    cells.reverse();
    const points: Vec2[] = [a];
    for (const cell of cells) {
      const p = this.centreFor(cell);
      if (!points.length || Math.hypot(points[points.length - 1].x - p.x, points[points.length - 1].z - p.z) > 0.02) {
        points.push(p);
      }
    }
    points.push(b);
    return this.simplify(dedupe(points));
  }

  /** Remove grid stair-steps while keeping the line on walkable cells. */
  simplify(path: Vec2[]): Vec2[] {
    if (path.length < 3) return path;
    const out: Vec2[] = [path[0]];
    let i = 0;
    while (i < path.length - 1) {
      let j = path.length - 1;
      for (; j > i + 1; j--) {
        if (this.lineClear(path[i], path[j])) break;
      }
      out.push(path[j]);
      i = j;
    }
    return dedupe(out);
  }

  lineClear(a: Vec2, b: Vec2): boolean {
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    const steps = Math.max(2, Math.ceil(d / 0.11));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const x = a.x + (b.x - a.x) * t;
      const z = a.z + (b.z - a.z) * t;
      if (!this.isPointWalkable(x, z)) return false;
    }
    return true;
  }

  pathLength(path: Vec2[]): number {
    let d = 0;
    for (let i = 1; i < path.length; i++) d += Math.hypot(path[i].x - path[i - 1].x, path[i].z - path[i - 1].z);
    return d;
  }

  /** Total turning in radians + number of near-reversals along a path. */
  turnAnalysis(path: Vec2[]): { turn: number; reversals: number; headings: number[] } {
    const headings: number[] = [];
    for (let i = 1; i < path.length; i++) {
      const dx = path[i].x - path[i - 1].x;
      const dz = path[i].z - path[i - 1].z;
      if (Math.hypot(dx, dz) < 0.28) continue;
      const h = Math.atan2(dz, dx);
      if (!headings.length || angleDiff(headings[headings.length - 1], h) > 0.12) headings.push(h);
    }
    let turn = 0;
    let reversals = 0;
    for (let i = 1; i < headings.length; i++) {
      const d = angleDiff(headings[i - 1], headings[i]);
      turn += d;
      if (d > 2.25) reversals++;
    }
    return { turn, reversals, headings };
  }
}

function dirH(d: number): number {
  return Math.atan2(DZ[d], DX[d]);
}

function dedupe(points: Vec2[]): Vec2[] {
  const out: Vec2[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (!last || Math.hypot(p.x - last.x, p.z - last.z) > 0.015) out.push(p);
  }
  return out;
}

/** Shared nav grid for Meridian Market, ground floor. */
export const NAV = new NavGrid();
