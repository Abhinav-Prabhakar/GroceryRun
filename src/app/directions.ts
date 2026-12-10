import type { Leg } from '../engine/types';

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

function segmentsOf(leg: Leg): Segment[] {
  const out: Segment[] = [];
  for (let i = 1; i < leg.path.length; i++) {
    const a = leg.path[i - 1];
    const b = leg.path[i];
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

/** One calm, human instruction for a leg of the route. */
export function describeLeg(leg: Leg): string {
  const measures = segmentsOf(leg);
  if (!measures.length || leg.distance < 4) return 'It is only a few steps away.';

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
