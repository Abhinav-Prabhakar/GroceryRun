import { estimateTravel, levelOf, navAt, routeBetween, travelSeconds, type TravelEstimate, type TravelOptions } from './floors';
import { buildBagPlan } from './bag';
import { itemVolume, itemWeight } from './parse';
import { activeStore } from './store-bundle';
import type {
  BagPlan, CostBreakdown, Leg, LevelPoint, LineItem, PlanMetrics, RoutePhase, RoutePlan,
  RouteProfileId, StopDef, TripStop, Vec2, VerticalTransfer,
} from './types';

export const WALK_SPEED = 1.15;
const CHECKOUT_WAIT = 70;

export type ProfileWeights = {
  travel: number;
  turn: number;
  carry: number;
  cold: number;
  fragile: number;
  bag: number;
  churn: number;
  /** how much a flight of stairs matters to this profile */
  vertical: number;
  /** multiplier applied to stair seconds when choosing a portal */
  stairs: number;
};

export const PROFILES: Record<RouteProfileId, ProfileWeights & { label: string; blurb: string }> = {
  quickest: {
    label: 'Quickest',
    blurb: 'Shortest walk, fewest turns.',
    travel: 1, turn: 0.9, carry: 0.8, cold: 0.8, fragile: 0.7, bag: 0.9, churn: 1,
    vertical: 1, stairs: 0.86,
  },
  gentlest: {
    label: 'Gentlest',
    blurb: 'Heavy things later, lifts over stairs.',
    travel: 1.12, turn: 2.3, carry: 3.0, cold: 1.15, fragile: 1.4, bag: 1.2, churn: 1,
    vertical: 2.2, stairs: 2.6,
  },
  bagging: {
    label: 'Best bagging',
    blurb: 'Cold clustered, soft on top.',
    travel: 1.05, turn: 1.1, carry: 1.25, cold: 1.9, fragile: 1.9, bag: 2.8, churn: 1,
    vertical: 1.25, stairs: 1.4,
  },
};

type StopAgg = {
  def: StopDef;
  items: LineItem[];
  weight: number;
  volume: number;
  heavyMass: number;
  fragile: number;
  coldMass: number;
  frozenMass: number;
  hasChem: boolean;
  qty: number;
  dwell: number;
};

export type EvalResult = {
  cost: number;
  duration: number;
  breakdown: CostBreakdown;
  checkout: StopDef;
  distance: number;
  reversals: number;
  pickup: Map<string, number>;
  firstFrozen: number;
  firstChilled: number;
};

export type SolveOptions = {
  start?: { point: Vec2; id?: string; label?: string; level?: number };
  previous?: RoutePlan;
  checkoutId?: string;
  speed?: number;
  container?: 'auto' | 'cart' | 'basket';
  counterScale?: number;
  /** step-free route (lift only) */
  needsLift?: boolean;
};

type Ctx = {
  startId: string;
  startPoint: Vec2;
  startLevel: number;
  speed: number;
  counterScale: number;
  weights: ProfileWeights;
  aggById: Map<string, StopAgg>;
  dist: (a: string, b: string) => TravelEstimate;
  travelOptions: TravelOptions;
  churn: Set<string>;
};

const angleDiff = (a: number, b: number) => {
  let d = Math.abs(a - b);
  while (d > Math.PI) d = Math.PI * 2 - d;
  return d;
};

const round = (n: number) => Math.round(n * 10) / 10;

const portalWeight = (hop: TravelEstimate, weights: ProfileWeights): number =>
  weights.vertical * (hop.kind === 'stairs' ? weights.stairs : 1);

export function needsCart(items: LineItem[]): boolean {
  const volume = items.reduce((s, i) => s + itemVolume(i), 0);
  const weight = items.reduce((s, i) => s + itemWeight(i), 0);
  const bulky = items.filter((i) => i.def.bulky).length;
  return volume > 28 || weight > 12 || bulky > 1 || items.length > 18;
}

export function aggregateItems(items: LineItem[]): StopAgg[] {
  const map = new Map<string, StopAgg>();
  for (const item of items) {
    const def = activeStore().stopById.get(item.def.stopId);
    if (!def) continue;
    let agg = map.get(def.id);
    if (!agg) {
      agg = {
        def, items: [], weight: 0, volume: 0, heavyMass: 0, fragile: 0,
        coldMass: 0, frozenMass: 0, hasChem: false, qty: 0, dwell: def.dwell,
      };
      map.set(def.id, agg);
    }
    agg.items.push(item);
    const w = itemWeight(item);
    agg.weight += w;
    agg.volume += itemVolume(item);
    agg.qty += item.qty;
    if (item.def.heavy || w >= 1.8) agg.heavyMass += w;
    agg.fragile += item.def.fragile * Math.min(item.qty, 3);
    if (item.def.temp === 'chilled') agg.coldMass += w;
    if (item.def.temp === 'frozen') {
      agg.coldMass += w;
      agg.frozenMass += w;
    }
    if (item.def.chemical) agg.hasChem = true;
    agg.dwell = def.dwell + Math.min(24, agg.items.length * 2 + agg.qty * 0.8);
  }
  return [...map.values()];
}

function chooseCheckout(lastId: string, ctx: Pick<Ctx, 'dist' | 'speed' | 'weights' | 'travelOptions'>, fixed?: StopDef): StopDef {
  if (fixed) return fixed;
  const checkouts = activeStore().checkouts;
  let best = checkouts[0];
  let bestScore = Infinity;
  for (const lane of checkouts) {
    const hop = ctx.dist(lastId, lane.id);
    const seconds = travelSeconds(hop, ctx.speed, { ...ctx.travelOptions, stairCost: ctx.weights.stairs });
    const score = seconds + (lane.serviceWait ?? CHECKOUT_WAIT) + lane.dwell * 0.2;
    if (score < bestScore) {
      bestScore = score;
      best = lane;
    }
  }
  return best;
}

function evaluateOrder(order: StopAgg[], ctx: Ctx, fixedCheckout?: StopDef): EvalResult {
  const W = ctx.weights;
  let t = 0;
  let distance = 0;
  let travelTime = 0;
  let serviceTime = 0;
  let verticalCost = 0;
  let turn = 0;
  let reversals = 0;
  let prevId = ctx.startId;
  let prevHeading: number | null = null;
  let prevPoint: Vec2 = ctx.startPoint;
  let prevLevel = ctx.startLevel;
  const pickup = new Map<string, number>();
  let firstFrozen = -1;
  let firstChilled = -1;

  for (const agg of order) {
    const hop = ctx.dist(prevId, agg.def.id);
    const d = hop.distance;
    const level = levelOf(agg.def.level);
    distance += d;
    const tt = d / ctx.speed;
    t += tt;
    travelTime += tt;
    t += hop.extraSeconds;
    verticalCost += hop.extraSeconds * portalWeight(hop, W);

    if (level === prevLevel) {
      const h = Math.atan2(agg.def.z - prevPoint.z, agg.def.x - prevPoint.x);
      if (prevHeading !== null) {
        const diff = angleDiff(prevHeading, h);
        turn += diff;
        if (diff > 2.25) reversals++;
      }
      prevHeading = h;
    } else {
      prevHeading = null;
    }
    prevPoint = { x: agg.def.x, z: agg.def.z };
    prevLevel = level;

    const wait = agg.def.kind === 'service' ? (agg.def.serviceWait ?? 0) * ctx.counterScale : 0;
    t += wait;
    serviceTime += wait;
    t += agg.dwell;
    serviceTime += agg.dwell;
    const pick = t - agg.dwell * 0.35;
    pickup.set(agg.def.id, pick);
    if (agg.frozenMass > 0 && firstFrozen < 0) firstFrozen = pick;
    if (agg.coldMass > 0 && firstChilled < 0) firstChilled = pick;
    prevId = agg.def.id;
  }

  const checkout = chooseCheckout(prevId, ctx, fixedCheckout);
  const checkoutHop = ctx.dist(prevId, checkout.id);
  distance += checkoutHop.distance;
  const checkoutTravel = checkoutHop.distance / ctx.speed + checkoutHop.extraSeconds;
  t += checkoutTravel;
  travelTime += checkoutHop.distance / ctx.speed;
  verticalCost += checkoutHop.extraSeconds * portalWeight(checkoutHop, W);
  const checkoutSec = (checkout.serviceWait ?? CHECKOUT_WAIT) + checkout.dwell;
  t += checkoutSec;
  serviceTime += checkoutSec;
  const arrival = t - checkoutSec;
  const duration = t;

  let carrying = 0;
  let cold = 0;
  let fragile = 0;
  for (const agg of order) {
    const pick = pickup.get(agg.def.id) ?? 0;
    const carried = Math.max(0, arrival - pick);
    carrying += agg.weight * carried * 0.01;
    cold += (agg.coldMass * 0.005 + agg.frozenMass * 0.014) * carried;
    fragile += agg.fragile * carried * 0.022;
  }
  if (firstFrozen >= 0) {
    const window = arrival - firstFrozen;
    if (window > 1200) cold += (window - 1200) * 0.16;
  }
  if (firstChilled >= 0) {
    const window = arrival - firstChilled;
    if (window > 2400) cold += (window - 2400) * 0.07;
  }

  let bagging = 0;
  let softSoFar = 0;
  let chemSeen = false;
  let chemPenalty = false;
  for (const agg of order) {
    if (agg.heavyMass > 0) bagging += agg.heavyMass * softSoFar * 1.15;
    if (agg.fragile > 0) softSoFar += agg.fragile;
    if (agg.hasChem) chemSeen = true;
    else if (chemSeen && !chemPenalty && agg.weight > 0) {
      bagging += 8;
      chemPenalty = true;
    }
  }

  let churn = 0;
  const firstThree = new Set(order.slice(0, 3).map((a) => a.def.id));
  for (const id of ctx.churn) {
    if (!firstThree.has(id) && order.some((a) => a.def.id === id)) churn += 22;
  }

  const turnSec = (turn / (Math.PI / 2)) * 3.2 + reversals * 5.5;
  const breakdown: CostBreakdown = {
    travel: round(travelTime * W.travel),
    turns: round(turnSec * W.turn),
    service: round(serviceTime),
    carrying: round(carrying * W.carry),
    cold: round(cold * W.cold),
    fragile: round(fragile * W.fragile),
    bagging: round(bagging * W.bag),
    checkout: round(0),
    churn: round(churn * W.churn),
    vertical: round(verticalCost),
    total: 0,
    distance: round(distance),
    reversals: round(turn),
    reversalsCount: reversals,
  };
  const total = breakdown.travel + breakdown.turns + breakdown.service + breakdown.carrying +
    breakdown.cold + breakdown.fragile + breakdown.bagging + breakdown.churn + (breakdown.vertical ?? 0);
  breakdown.total = round(total);
  return {
    cost: total, duration, breakdown, checkout, distance, reversals,
    pickup, firstFrozen, firstChilled,
  };
}

type SolverCtx = Ctx & { memo: Map<string, EvalResult> };

function evalMemo(ctx: SolverCtx, order: StopAgg[]): EvalResult {
  const key = order.map((a) => a.def.id).join('|');
  const hit = ctx.memo.get(key);
  if (hit) return hit;
  const res = evaluateOrder(order, ctx);
  ctx.memo.set(key, res);
  return res;
}

function nearestNeighbour(stops: StopAgg[], ctx: Ctx, seedFirst?: StopAgg): StopAgg[] {
  const left = [...stops];
  const out: StopAgg[] = [];
  let cur = ctx.startId;
  if (seedFirst) {
    const i = left.indexOf(seedFirst);
    if (i >= 0) {
      out.push(seedFirst);
      left.splice(i, 1);
      cur = seedFirst.def.id;
    }
  }
  while (left.length) {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < left.length; i++) {
      const d = ctx.dist(cur, left[i].def.id).distance;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    out.push(left[best]);
    cur = left[best].def.id;
    left.splice(best, 1);
  }
  return out;
}

function localSearch(seed: StopAgg[], ctx: SolverCtx): { order: StopAgg[]; eval: EvalResult } {
  let current = [...seed];
  let currentEval = evalMemo(ctx, current);
  const n = current.length;
  if (n < 3) return { order: current, eval: currentEval };
  let iterations = 0;
  while (iterations++ < 24) {
    let improved = false;
    let bestOrder = current;
    let bestEval = currentEval;

    // 2-opt: reverse a segment.
    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        if (j - i === 1) continue;
        const cand = current.slice(0, i).concat(current.slice(i, j + 1).reverse(), current.slice(j + 1));
        const ev = evalMemo(ctx, cand);
        if (ev.cost + 0.01 < bestEval.cost) {
          bestEval = ev;
          bestOrder = cand;
        }
      }
    }

    // Or-opt: move one or two stops elsewhere.
    for (let len = 1; len <= 2; len++) {
      for (let i = 0; i + len <= n; i++) {
        const seg = current.slice(i, i + len);
        const rest = current.slice(0, i).concat(current.slice(i + len));
        for (let j = 0; j <= rest.length; j++) {
          if (j === i) continue;
          const cand = rest.slice(0, j).concat(seg, rest.slice(j));
          const ev = evalMemo(ctx, cand);
          if (ev.cost + 0.01 < bestEval.cost) {
            bestEval = ev;
            bestOrder = cand;
          }
        }
      }
    }

    // Swap two stops.
    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        const cand = [...current];
        [cand[i], cand[j]] = [cand[j], cand[i]];
        const ev = evalMemo(ctx, cand);
        if (ev.cost + 0.01 < bestEval.cost) {
          bestEval = ev;
          bestOrder = cand;
        }
      }
    }

    if (bestEval.cost + 0.01 < currentEval.cost) {
      current = bestOrder;
      currentEval = bestEval;
      improved = true;
    }
    if (!improved) break;
  }
  return { order: current, eval: currentEval };
}

function seededOrder(stops: StopAgg[], ctx: Ctx, kind: string): StopAgg[] {
  const copy = [...stops];
  switch (kind) {
    case 'list':
      return copy;
    case 'zone':
      return copy.sort((a, b) => {
        const pa = zonePriority(a.def);
        const pb = zonePriority(b.def);
        if (pa !== pb) return pa - pb;
        return b.def.z - a.def.z || a.def.x - b.def.x;
      });
    case 'heavy':
      return copy.sort((a, b) => (b.heavyMass + b.fragile * 0.4) - (a.heavyMass + a.fragile * 0.4));
    case 'cold':
      return copy.sort((a, b) => tempPriority(a) - tempPriority(b));
    case 'south':
      return copy.sort((a, b) => b.def.z - a.def.z || Math.abs(a.def.x) - Math.abs(b.def.x));
    case 'reverse':
      return nearestNeighbour(stops, ctx).reverse();
    default:
      return nearestNeighbour(stops, ctx);
  }
}

function zonePriority(def: StopDef): number {
  const map: Record<string, number> = {
    produce: 0, bakery: 1, deli: 2, meat: 3, aisles: 4, mezzanine: 4.5, wine: 5, beauty: 6,
    pharmacy: 7, dairy: 8, frozen: 9, checkout: 10, entrance: 11, cafe: 12,
  };
  return map[def.zone] ?? 5;
}

function tempPriority(agg: StopAgg): number {
  if (agg.frozenMass > 0) return 2;
  if (agg.coldMass > 0) return 1;
  return 0;
}

function bestOrder(stops: StopAgg[], ctx: SolverCtx): { order: StopAgg[]; eval: EvalResult } {
  if (stops.length <= 2) {
    let best = [...stops];
    let bestEval = evalMemo(ctx, best);
    if (stops.length === 2) {
      const alt = [stops[1], stops[0]];
      const ev = evalMemo(ctx, alt);
      if (ev.cost < bestEval.cost) {
        best = alt;
        bestEval = ev;
      }
    }
    return { order: best, eval: bestEval };
  }

  const seeds: StopAgg[][] = [];
  for (const kind of ['nn', 'list', 'zone', 'heavy', 'cold', 'south', 'reverse']) {
    seeds.push(seededOrder(stops, ctx, kind));
  }
  let best = seeds[0];
  let bestEval = evalMemo(ctx, best);
  const seen = new Set<string>();
  for (const seed of seeds) {
    const key = seed.map((s) => s.def.id).join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    const res = localSearch(seed, ctx);
    if (res.eval.cost < bestEval.cost) {
      best = res.order;
      bestEval = res.eval;
    }
  }

  // A light iterated-local-search pass: perturb the winner and keep improvements.
  let rng = 20261210;
  const rand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    return rng / 0xffffffff;
  };
  for (let attempt = 0; attempt < 5; attempt++) {
    const cand = [...best];
    if (cand.length < 4) break;
    const i = 1 + Math.floor(rand() * (cand.length - 3));
    const len = 1 + Math.floor(rand() * Math.min(3, cand.length - i));
    const seg = cand.splice(i, len);
    const j = 1 + Math.floor(rand() * (cand.length - 1));
    cand.splice(j, 0, ...seg);
    const res = localSearch(cand, ctx);
    if (res.eval.cost < bestEval.cost) {
      best = res.order;
      bestEval = res.eval;
    }
  }
  return { order: best, eval: bestEval };
}

function buildMatrix(ids: string[], points: Map<string, LevelPoint>, options: TravelOptions) {
  const cache = new Map<string, TravelEstimate>();
  for (const a of ids) {
    const pa = points.get(a)!;
    for (const b of ids) {
      if (a === b) {
        cache.set(`${a}|${b}`, {
          distance: 0,
          extraSeconds: 0,
          fromLevel: pa.level,
          toLevel: pa.level,
        });
        continue;
      }
      const pb = points.get(b)!;
      cache.set(`${a}|${b}`, estimateTravel(pa, pa.level, pb, pb.level, options));
    }
  }
  return (a: string, b: string): TravelEstimate =>
    cache.get(`${a}|${b}`) ?? { distance: 0, extraSeconds: 0, fromLevel: 0, toLevel: 0 };
}

function buildLeg(
  fromId: string,
  from: LevelPoint,
  toId: string,
  to: LevelPoint,
  options: TravelOptions,
): Leg {
  const route = routeBetween(from, from.level, to, to.level, options);
  let turn = 0;
  let reversals = 0;
  let run: Vec2[] = [];
  let runLevel = route.path[0]?.level ?? from.level;
  const flush = () => {
    if (run.length > 1) {
      const analysis = navAt(runLevel).turnAnalysis(run);
      turn += analysis.turn;
      reversals += analysis.reversals;
    }
    run = [];
  };
  for (const p of route.path) {
    if (p.level !== runLevel) {
      flush();
      runLevel = p.level;
    }
    run.push({ x: p.x, z: p.z });
  }
  flush();
  return {
    from: fromId,
    to: toId,
    distance: route.distance,
    path: route.path,
    turn,
    reversals,
    extraSeconds: route.extraSeconds,
    transfer: route.transfer,
    level: route.fromLevel,
    toLevel: route.toLevel,
  };
}

function familyOf(def: StopDef): string {
  if (def.zone === 'aisles') return 'pantry';
  if (def.zone === 'mezzanine') return 'upstairs';
  if (def.zone === 'produce' || def.zone === 'bakery') return 'fresh';
  if (def.zone === 'deli' || def.zone === 'meat' || def.zone === 'pharmacy') return 'counter';
  if (def.zone === 'dairy' || def.zone === 'frozen') return 'cold';
  return def.zone;
}

function makePhases(stops: TripStop[]): RoutePhase[] {
  // 1. Group adjacent stops into families (fresh / pantry / counter / cold).
  const families: TripStop[][] = [];
  let current: TripStop[] = [];
  for (const stop of stops) {
    const fam = familyOf(stop);
    const curFam = current.length ? familyOf(current[0]) : fam;
    if (current.length && fam !== curFam) {
      families.push(current);
      current = [];
    }
    current.push(stop);
  }
  if (current.length) families.push(current);

  // 2. Split each family into chunks of at most six items.
  const chunks: TripStop[][] = [];
  for (const family of families) {
    let chunk: TripStop[] = [];
    let count = 0;
    for (const stop of family) {
      if (chunk.length && count + stop.items.length > 6) {
        chunks.push(chunk);
        chunk = [];
        count = 0;
      }
      chunk.push(stop);
      count += stop.items.length;
    }
    if (chunk.length) chunks.push(chunk);
  }

  // 3. Fold tiny chunks into a neighbour when that still keeps the chunk small.
  let changed = true;
  while (changed && chunks.length > 1) {
    changed = false;
    for (let i = 0; i < chunks.length; i++) {
      const count = chunks[i].reduce((s, stop) => s + stop.items.length, 0);
      if (count >= 3) continue;
      const prev = chunks[i - 1];
      const next = chunks[i + 1];
      const prevCount = prev?.reduce((s, stop) => s + stop.items.length, 0) ?? 99;
      const nextCount = next?.reduce((s, stop) => s + stop.items.length, 0) ?? 99;
      if (next && count + nextCount <= 6) {
        chunks.splice(i, 2, [...chunks[i], ...next]);
        changed = true;
        break;
      }
      if (prev && count + prevCount <= 6) {
        chunks.splice(i - 1, 2, [...prev, ...chunks[i]]);
        changed = true;
        break;
      }
    }
  }

  return chunks.map((group, index) => {
    const items = group.flatMap((s) => s.items);
    const aisles = group.filter((s) => s.zone === 'aisles').map((s) => s.aisle).filter(Boolean) as number[];
    const labels = [...new Set(group.map((s) => s.zoneLabel))];
    let title = labels[0];
    if (aisles.length && group.every((s) => s.zone === 'aisles')) {
      title = aisles.length > 1
        ? `Aisles ${Math.min(...aisles)}–${Math.max(...aisles)}`
        : `Aisle ${aisles[0]}`;
    } else if (labels.length > 1) {
      const shorts = [...new Set(group.map((s) => s.short.split(' & ')[0]))];
      title = shorts.slice(0, 2).join(' & ');
    }
    const family = familyOf(group[0]);
    const kicker = family === 'fresh' ? 'Fresh first'
      : family === 'pantry' ? 'The pantry'
      : family === 'counter' ? 'Counter pickup'
      : family === 'cold' ? 'The cold run'
      : family === 'upstairs' ? 'Up to the mezzanine'
      : 'Finishing up';
    return {
      index: index + 1,
      title,
      kicker,
      zoneLabel: group[0].zoneLabel,
      stops: group,
      items,
      itemCount: items.length,
      start: group[0].eta,
      end: group[group.length - 1].leave,
      distance: group[group.length - 1].walked - group[0].walked,
    };
  });
}

function buildWhy(
  plan: Omit<RoutePlan, 'why'>, listEval: EvalResult, bag: BagPlan, order: StopAgg[],
): string[] {
  const why: string[] = [];
  const saved = listEval.duration - plan.duration;
  if (Math.abs(saved) > 20) {
    why.push(`${Math.abs(Math.round(saved / 60))} min ${saved > 0 ? 'faster' : 'slower'} than your list order.`);
  }
  if (plan.metrics.vsListDistance > 0.02) {
    why.push(`${Math.round(plan.metrics.vsListDistance * 100)}% less walking — ${Math.round(plan.distance)} m, ${plan.breakdown.reversalsCount} reversals.`);
  } else {
    why.push(`${Math.round(plan.distance)} m and ${plan.breakdown.reversalsCount} reversals, with the cold run kept together.`);
  }

  if (plan.vertical.seconds > 0) {
    const rides = plan.vertical.lift + plan.vertical.stairs;
    why.push(
      `${rides} ${rides === 1 ? 'level change' : 'level changes'} — ` +
      `${plan.vertical.lift ? `${plan.vertical.lift} by lift` : ''}` +
      `${plan.vertical.lift && plan.vertical.stairs ? ' and ' : ''}` +
      `${plan.vertical.stairs ? `${plan.vertical.stairs} by stairs` : ''}, ` +
      `${Math.round(plan.vertical.seconds / 60 * 10) / 10 || 1} min in transit.`,
    );
  }

  const heavy = order.filter((a) => a.heavyMass > 0);
  if (heavy.length) {
    const first = heavy[0];
    const totalHeavy = heavy.reduce((s, a) => s + a.heavyMass, 0);
    why.push(`Heavy base starts at ${first.def.short.toLowerCase()}: ${totalHeavy.toFixed(1)} kg is picked before the soft things.`);
  }
  const coldStops = order.filter((a) => a.coldMass > 0);
  if (coldStops.length) {
    const frozen = order.filter((a) => a.frozenMass > 0);
    const window = plan.duration / 60;
    why.push(
      frozen.length
        ? `Frozen stays in the last ${Math.max(2, order.length - order.indexOf(frozen[0]))} stops — ${Math.round(window)} min door to checkout.`
        : `The cold items are clustered within ${coldStops.length} adjacent stops.`,
    );
  }
  const service = order.filter((a) => a.def.kind === 'service');
  if (service.length) {
    why.push(`${service.map((s) => s.def.short).join(' + ')} ${service.length > 1 ? 'are' : 'is'} timed with the queue, not guessed.`);
  }
  if (bag.tips.length) why.push(bag.tips[0]);
  return why.slice(0, 5);
}

export function solveRoute(items: LineItem[], profileId: RouteProfileId, options: SolveOptions = {}): RoutePlan {
  const weights = PROFILES[profileId];
  const aggs = aggregateItems(items);
  const cart = options.container === 'cart' || (options.container !== 'basket' && needsCart(items));

  const startDef: TripStop = {
    id: options.start?.id ?? 'entrance',
    name: options.start?.label ?? 'The doors',
    short: options.start?.label ?? 'Entrance',
    zone: 'entrance',
    zoneLabel: 'Entrance',
    level: levelOf(options.start?.level),
    x: options.start?.point.x ?? 0,
    z: options.start?.point.z ?? activeStore().entrance.z,
    kind: 'entrance',
    dwell: 0,
    items: [],
    eta: 0,
    leave: 0,
    walked: 0,
    visit: 0,
  };

  const store = activeStore();
  const entryDef = options.start ? null : (cart ? store.cartStop : store.basketStop) ?? store.cartStop ?? store.basketStop;
  const entry: TripStop | undefined = entryDef
    ? { ...entryDef, items: [], eta: 0, leave: 0, walked: 0, visit: 0 }
    : undefined;

  const points = new Map<string, LevelPoint>();
  points.set(startDef.id, { x: startDef.x, z: startDef.z, level: levelOf(startDef.level) });
  if (entryDef) points.set(entryDef.id, { x: entryDef.x, z: entryDef.z, level: levelOf(entryDef.level) });
  for (const agg of aggs) points.set(agg.def.id, { x: agg.def.x, z: agg.def.z, level: levelOf(agg.def.level) });
  for (const lane of store.checkouts) points.set(lane.id, { x: lane.x, z: lane.z, level: levelOf(lane.level) });
  const ids = [...points.keys()];
  const travelOptions: TravelOptions = { liftOnly: options.needsLift, stairCost: weights.stairs };
  const dist = buildMatrix(ids, points, travelOptions);

  const aggById = new Map(aggs.map((a) => [a.def.id, a]));
  const churn = new Set<string>();
  if (options.previous) {
    for (const s of options.previous.stops.slice(0, 3)) churn.add(s.id);
  }

  const ctx: SolverCtx = {
    startId: entryDef?.id ?? startDef.id,
    startPoint: entryDef ? { x: entryDef.x, z: entryDef.z } : { x: startDef.x, z: startDef.z },
    startLevel: levelOf(entryDef?.level ?? startDef.level),
    speed: (options.speed ?? 1) * WALK_SPEED,
    counterScale: options.counterScale ?? 1,
    weights,
    aggById,
    dist,
    travelOptions,
    churn,
    memo: new Map(),
  };

  const searched = bestOrder(aggs, ctx);
  const best = searched.order;
  const fixedCheckout = options.checkoutId ? store.checkouts.find((c) => c.id === options.checkoutId) : undefined;
  const finalEval = evaluateOrder(best, ctx, fixedCheckout);

  // ------------------------------------------------------------- trip stops
  const speed = ctx.speed;
  let t = 0;
  let walked = 0;
  let prevPoint = ctx.startPoint;
  let prevId = ctx.startId;
  let prevLevel = ctx.startLevel;
  const legs: Leg[] = [];
  if (entryDef) {
    const leg = buildLeg(
      startDef.id,
      { x: startDef.x, z: startDef.z, level: levelOf(startDef.level) },
      entryDef.id,
      { x: entryDef.x, z: entryDef.z, level: levelOf(entryDef.level) },
      travelOptions,
    );
    legs.push(leg);
    walked += leg.distance;
    t += leg.distance / speed + (leg.extraSeconds ?? 0) + entryDef.dwell;
    entry!.eta = 0;
    entry!.leave = t;
    entry!.walked = walked;
    prevPoint = { x: entryDef.x, z: entryDef.z };
    prevId = entryDef.id;
    prevLevel = levelOf(entryDef.level);
  }

  const tripStops: TripStop[] = [];
  for (const agg of best) {
    const leg = buildLeg(
      prevId,
      { ...prevPoint, level: prevLevel },
      agg.def.id,
      { x: agg.def.x, z: agg.def.z, level: levelOf(agg.def.level) },
      travelOptions,
    );
    legs.push(leg);
    walked += leg.distance;
    t += leg.distance / speed + (leg.extraSeconds ?? 0);
    const eta = t;
    const wait = agg.def.kind === 'service' ? (agg.def.serviceWait ?? 0) * ctx.counterScale : 0;
    t += wait + agg.dwell;
    tripStops.push({
      ...agg.def,
      items: [...agg.items].sort((a, b) => a.def.name.localeCompare(b.def.name)),
      eta,
      leave: t,
      walked,
      visit: tripStops.length + 1,
    });
    prevPoint = { x: agg.def.x, z: agg.def.z };
    prevId = agg.def.id;
    prevLevel = levelOf(agg.def.level);
  }

  const checkoutLeg = buildLeg(
    prevId,
    { ...prevPoint, level: prevLevel },
    finalEval.checkout.id,
    { x: finalEval.checkout.x, z: finalEval.checkout.z, level: levelOf(finalEval.checkout.level) },
    travelOptions,
  );
  legs.push(checkoutLeg);
  walked += checkoutLeg.distance;
  t += checkoutLeg.distance / speed + (checkoutLeg.extraSeconds ?? 0);
  const checkoutArrival = t;
  t += (finalEval.checkout.serviceWait ?? CHECKOUT_WAIT) + finalEval.checkout.dwell;
  const checkout = {
    ...finalEval.checkout,
    items: [],
    eta: checkoutArrival,
    leave: t,
    walked,
    visit: tripStops.length + 1,
  };

  const path: LevelPoint[] = [];
  for (const leg of legs) {
    for (const p of leg.path) {
      const last = path[path.length - 1];
      if (!last || last.level !== p.level || Math.hypot(last.x - p.x, last.z - p.z) > 0.01) path.push(p);
    }
  }

  const vertical = { up: 0, down: 0, lift: 0, stairs: 0, seconds: 0 };
  for (const leg of legs) {
    if (!leg.transfer) continue;
    if (leg.transfer.toLevel > leg.transfer.fromLevel) vertical.up++;
    else vertical.down++;
    if (leg.transfer.kind === 'lift') vertical.lift++;
    else vertical.stairs++;
    vertical.seconds += leg.transfer.seconds;
  }
  const levels = [...new Set([
    levelOf(startDef.level),
    ...tripStops.map((stop) => levelOf(stop.level)),
    levelOf(checkout.level),
  ])].sort((a, b) => a - b);

  const pickupIndex = new Map<string, number>();
  let pi = 0;
  for (const stop of tripStops) {
    for (const item of stop.items) pickupIndex.set(item.key, pi++);
  }
  const orderedItems = tripStops.flatMap((s) => s.items);
  const bagPlan = buildBagPlan(orderedItems, pickupIndex, options.container ?? 'auto');

  const listAggs: StopAgg[] = [];
  const seenStops = new Set<string>();
  for (const item of items) {
    const agg = aggById.get(item.def.stopId);
    if (agg && !seenStops.has(agg.def.id)) {
      seenStops.add(agg.def.id);
      listAggs.push(agg);
    }
  }
  const listEval = evaluateOrder(listAggs.length ? listAggs : best, ctx, fixedCheckout);

  const actualDistance = legs.reduce((s, l) => s + l.distance, 0);
  const actualTurn = legs.reduce((s, l) => s + l.turn, 0);
  const actualReversals = legs.reduce((s, l) => s + l.reversals, 0);
  const breakdown: CostBreakdown = {
    ...finalEval.breakdown,
    distance: round(actualDistance),
    reversals: round(actualTurn),
    reversalsCount: actualReversals,
  };
  const duration = t;
  const phases = makePhases(tripStops);

  const metrics: PlanMetrics = {
    vsListDistance: listEval.distance > 0 ? (listEval.distance - actualDistance) / listEval.distance : 0,
    vsListTurns: listEval.reversals > 0 ? (listEval.reversals - actualTurn) / listEval.reversals : 0,
    bagInversions: bagPlan.inversionCount,
    coldMinutes: finalEval.firstFrozen >= 0 ? (checkoutArrival - finalEval.firstFrozen) / 60 : 0,
    savedSeconds: listEval.duration - duration,
  };

  const base: Omit<RoutePlan, 'why'> = {
    profile: profileId,
    storeId: 'meridian-market',
    start: startDef,
    cartStop: entry,
    stops: tripStops,
    checkout,
    legs,
    path,
    breakdown,
    bagPlan,
    phases,
    duration,
    distance: actualDistance,
    items: orderedItems,
    metrics,
    listOrderDistance: listEval.distance,
    levels,
    vertical,
  };
  return { ...base, why: buildWhy(base, listEval, bagPlan, best) };
}

export function solveAllProfiles(items: LineItem[]): Record<RouteProfileId, RoutePlan> {
  return {
    quickest: solveRoute(items, 'quickest'),
    gentlest: solveRoute(items, 'gentlest'),
    bagging: solveRoute(items, 'bagging'),
  };
}

/** Re-solve the remainder from the shopper's current stop. */
export function replanRemainder(
  items: LineItem[],
  profile: RouteProfileId,
  from: { point: Vec2; label: string; id?: string; level?: number },
  previous: RoutePlan,
  checkoutId?: string,
): RoutePlan {
  return solveRoute(items, profile, {
    start: from,
    previous,
    checkoutId,
  });
}

export function stopForItem(item: LineItem): StopDef | undefined {
  return activeStore().stopById.get(item.def.stopId);
}

export const allShoppingStops = (): StopDef[] =>
  activeStore().stops.filter((s) => s.kind !== 'entrance' && s.kind !== 'cart');
