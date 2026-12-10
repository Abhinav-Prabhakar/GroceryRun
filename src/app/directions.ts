import { levelLabel, levelOf } from '../engine/floors';
import type { Leg, LevelPoint } from '../engine/types';

const COMPASS = [
  'north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west',
];

const niceMetres = (m: number) => {
  const rounded = Math.max(2, Math.round(m / 2) * 2);
  return `${rounded} m`;
};

export function compassFor(dx: number, dz: number): string {
  if (Math.hypot(dx, dz) < 0.01) return 'ahead';
  const a = Math.atan2(dx, -dz);
  const i = Math.round(a / (Math.PI / 4));
  return COMPASS[((i % 8) + 8) % 8];
}

type Segment = { bucket: number; distance: number };

function segmentsOf(path: LevelPoint[]): Segment[] {
  const out: Segment[] = [];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    if (levelOf(a.level) !== levelOf(b.level)) continue;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.01) continue;
    let bucket = Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) % 8;
    if (bucket < 0) bucket += 8;
    const last = out[out.length - 1];
    if (last && last.bucket === bucket) last.distance += d;
    else out.push({ bucket, distance: d });
  }
  // Fold away tiny corrections that would read as fussy instructions.
  const merged: Segment[] = [];
  for (const seg of out) {
    const last = merged[merged.length - 1];
    if (last && seg.distance < 1.4) {
      last.distance += seg.distance;
      continue;
    }
    merged.push({ ...seg });
  }
  const cleaned: Segment[] = [];
  for (const seg of merged) {
    const last = cleaned[cleaned.length - 1];
    if (last && last.bucket === seg.bucket) last.distance += seg.distance;
    else cleaned.push({ ...seg });
  }
  return cleaned.filter((s) => s.distance >= 0.9);
}

function turnPhrase(delta: number): string {
  if (delta === 0) return 'keep going';
  const side = delta > 0 ? 'right' : 'left';
  const abs = Math.abs(delta);
  if (abs >= 6) return `double back to the ${side}`;
  if (abs >= 3) return `make a sharp ${side}`;
  if (abs === 2) return `turn ${side}`;
  return `bear ${side}`;
}

function runPhrase(path: LevelPoint[]): string | null {
  const measures = segmentsOf(path);
  if (!measures.length) return null;

  const first = measures[0];
  let out = `Head ${COMPASS[first.bucket]} for ${niceMetres(first.distance)}`;
  let lastBucket = first.bucket;
  let extra = 0;

  for (let i = 1; i < measures.length && extra < 2; i++) {
    const seg = measures[i];
    if (seg.distance < 2.2) continue;
    let delta = seg.bucket - lastBucket;
    while (delta > 4) delta -= 8;
    while (delta < -4) delta += 8;
    if (delta === 0) {
      out += ` and keep on for ${niceMetres(seg.distance)}`;
    } else {
      out += `, then ${turnPhrase(delta)} and walk ${niceMetres(seg.distance)}`;
    }
    lastBucket = seg.bucket;
    extra++;
  }
  return `${out}.`;
}

function splitRuns(path: LevelPoint[]): LevelPoint[][] {
  const runs: LevelPoint[][] = [];
  let run: LevelPoint[] = [];
  let runLevel = path[0] ? levelOf(path[0].level) : 0;
  for (const point of path) {
    if (levelOf(point.level) !== runLevel) {
      if (run.length) runs.push(run);
      run = [];
      runLevel = levelOf(point.level);
    }
    const last = run[run.length - 1];
    if (!last || Math.hypot(last.x - point.x, last.z - point.z) > 0.02) run.push(point);
  }
  if (run.length) runs.push(run);
  return runs;
}

function runLength(path: LevelPoint[]): number {
  let d = 0;
  for (let i = 1; i < path.length; i++) d += Math.hypot(path[i].x - path[i - 1].x, path[i].z - path[i - 1].z);
  return d;
}

/** One calm, human instruction for a leg of the route. */
export function describeLeg(leg: Leg): string {
  if (!leg.transfer) {
    if (runLength(leg.path) < 4) return 'It is only a few steps away.';
    return runPhrase(leg.path) ?? 'It is only a few steps away.';
  }

  const runs = splitRuns(leg.path);
  const parts: string[] = [];
  let before: string | null = null;
  let after: string | null = null;
  for (const run of runs) {
    const level = levelOf(run[0]?.level);
    const phrase = runLength(run) >= 1.4 ? runPhrase(run) : null;
    if (!phrase) continue;
    if (level === levelOf(leg.transfer.fromLevel) && !before) before = phrase;
    else if (level === levelOf(leg.transfer.toLevel) && !after) after = phrase;
  }
  if (before) parts.push(before);

  const up = leg.transfer.toLevel > leg.transfer.fromLevel;
  const verb = leg.transfer.kind === 'lift' ? 'Take the lift' : 'Take the stairs';
  const direction = up ? 'up' : 'down';
  const seconds = Math.round(leg.transfer.seconds);
  parts.push(`${verb} ${direction} to the ${levelLabel(leg.transfer.toLevel)} — about ${seconds} seconds.`);

  if (after) parts.push(after);
  return parts.join(' ');
}
