import { buildObstacles, STORE } from '../world/layout';
import { STOP_BY_ID } from '../engine/stops';
import type { GroupPlan, RoutePlan, TripStop, Vec2 } from '../engine/types';
import { shopperPosition, type GroupRun } from './group-run';
import { esc } from './ui';

export type MapOptions = {
  plan?: RoutePlan | null;
  group?: GroupPlan | null;
  groupRun?: GroupRun | null;
  current?: string | null;
  doneStops?: string[];
  trail?: Vec2[];
  anchor?: { x: number; z: number; label?: string } | null;
  compact?: boolean;
  numberOffset?: number;
  className?: string;
  ariaLabel?: string;
};

const X0 = -21.3;
const Y0 = -15.15;
const W = 42.6;
const H = 30.3;

let uid = 0;

const LABELS: { x: number; z: number; text: string; size?: number; rotate?: number; soft?: boolean }[] = [
  { x: -15.4, z: -12.45, text: 'FROZEN', size: 0.62 },
  { x: -5.0, z: -12.45, text: 'DAIRY', size: 0.62 },
  { x: 6.9, z: -12.45, text: 'MEAT & FISH', size: 0.58 },
  { x: 15.9, z: -12.45, text: 'DELI & CHEESE', size: 0.58 },
  { x: -12.2, z: 6.12, text: 'PRODUCE', size: 0.76, soft: true },
  { x: 8.9, z: 7.5, text: 'BAKERY', size: 0.66, soft: true },
  { x: 16.1, z: 7.5, text: 'CAFÉ', size: 0.66, soft: true },
  { x: -8.4, z: 3.66, text: 'CHECKOUT', size: 0.62, soft: true },
  { x: -19.05, z: -3.9, text: 'BEER & WINE', size: 0.54, rotate: -90, soft: true },
  { x: 19.2, z: 1.2, text: 'HEALTH & BEAUTY', size: 0.5, rotate: 90, soft: true },
  { x: 0, z: 13.42, text: 'ENTRANCE', size: 0.6, soft: true },
  { x: 0, z: -8.15, text: 'THE AISLES', size: 0.56, soft: true },
];

const floorFill = '#fbf8f0';
const ink = '#10382c';

function obstacleFill(tag: string): { fill: string; stroke: string; rx?: number } {
  if (tag.startsWith('gondola')) return { fill: '#eee5d3', stroke: 'rgba(16,56,44,0.12)', rx: 0.06 };
  if (tag === 'north-cases-west') return { fill: '#dbe6e5', stroke: 'rgba(16,56,44,0.13)' };
  if (tag === 'north-cases-east') return { fill: '#e9ddd3', stroke: 'rgba(16,56,44,0.13)' };
  if (tag === 'west-wall-cases') return { fill: '#e4d8dc', stroke: 'rgba(16,56,44,0.13)' };
  if (tag === 'east-wall-cases') return { fill: '#e6dad8', stroke: 'rgba(16,56,44,0.13)' };
  if (tag.includes('produce') || tag === 'floral') return { fill: '#dfe7d1', stroke: 'rgba(16,56,44,0.13)' };
  if (tag.includes('bakery') || tag === 'market-table') return { fill: '#efe3cd', stroke: 'rgba(16,56,44,0.13)' };
  if (tag.includes('cafe')) return { fill: '#efe7d7', stroke: 'rgba(16,56,44,0.13)' };
  if (tag.startsWith('checkout') || tag === 'service-desk' || tag === 'service-back') {
    return { fill: '#e2e6da', stroke: 'rgba(16,56,44,0.16)' };
  }
  if (tag === 'carts' || tag === 'baskets' || tag.includes('promo') || tag === 'a-frame') {
    return { fill: '#e9dec9', stroke: 'rgba(16,56,44,0.14)' };
  }
  return { fill: '#eae2d2', stroke: 'rgba(16,56,44,0.11)' };
}

function pathD(points: Vec2[]): string {
  if (!points.length) return '';
  let out = `M${points[0].x.toFixed(2)} ${points[0].z.toFixed(2)}`;
  for (let i = 1; i < points.length; i++) {
    out += `L${points[i].x.toFixed(2)} ${points[i].z.toFixed(2)}`;
  }
  return out;
}

function floorSvg(): string {
  const zones = `
    <rect x="-19.9" y="6.2" width="14.5" height="7.6" rx="0.5" fill="#eef2e4"/>
    <rect x="5.35" y="7.55" width="7.35" height="6.25" rx="0.5" fill="#f4ebdb"/>
    <rect x="12.7" y="7.55" width="7.15" height="6.25" rx="0.5" fill="#f4eee1"/>
    <rect x="-17.1" y="4.0" width="27.4" height="3.45" rx="0.4" fill="#f1eddf"/>
    <rect x="-4.4" y="10.55" width="8.8" height="3.2" rx="0.5" fill="#f6edd9"/>
    <rect x="-19.95" y="-14" width="39.9" height="2.1" fill="#eef1e9"/>
  `;
  const obstacles = buildObstacles()
    .map((o) => {
      const style = obstacleFill(o.tag);
      const w = Math.max(0.04, o.x1 - o.x0);
      const h = Math.max(0.04, o.z1 - o.z0);
      let extra = '';
      if (o.tag.startsWith('gondola')) {
        extra = `<line x1="${(o.x0 + 0.4).toFixed(2)}" y1="${o.z0}" x2="${(o.x0 + 0.4).toFixed(2)}" y2="${o.z1}" stroke="rgba(16,56,44,.08)" stroke-width="0.035"/><line x1="${(o.x1 - 0.4).toFixed(2)}" y1="${o.z0}" x2="${(o.x1 - 0.4).toFixed(2)}" y2="${o.z1}" stroke="rgba(16,56,44,.08)" stroke-width="0.035"/>`;
      }
      if (o.tag.startsWith('checkout-') && !o.tag.includes('candy')) {
        extra = `<line x1="${o.x0.toFixed(2)}" y1="${(o.z0 + 0.35).toFixed(2)}" x2="${o.x1.toFixed(2)}" y2="${(o.z0 + 0.35).toFixed(2)}" stroke="rgba(16,56,44,.18)" stroke-width="0.05"/>`;
      }
      return `<rect x="${o.x0.toFixed(2)}" y="${o.z0.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${style.rx ?? 0.07}" fill="${style.fill}" stroke="${style.stroke}" stroke-width="0.03"/>${extra}`;
    })
    .join('');

  return `
    <rect x="-20" y="-14" width="40" height="28" rx="0.55" fill="${floorFill}"/>
    ${zones}
    ${obstacles}
    <rect x="-20" y="-14" width="40" height="28" rx="0.55" fill="none" stroke="${ink}" stroke-opacity="0.42" stroke-width="0.14"/>
    <rect x="-20.28" y="-14.28" width="40.56" height="28.56" rx="0.7" fill="none" stroke="${ink}" stroke-opacity="0.12" stroke-width="0.08"/>
    <line x1="-3.25" y1="13.95" x2="3.25" y2="13.95" stroke="${floorFill}" stroke-width="0.72"/>
    <path d="M-3.25 14v0.5M3.25 14v0.5" stroke="${ink}" stroke-opacity="0.5" stroke-width="0.1"/>
    ${LABELS.map(
      (label) => `<text x="${label.x}" y="${label.z}" font-family="Inter, sans-serif" font-size="${label.size ?? 0.56}" letter-spacing="${(label.size ?? 0.56) * 0.15}" fill="${ink}" fill-opacity="${label.soft ? 0.34 : 0.55}" text-anchor="middle" transform="${label.rotate ? `rotate(${label.rotate} ${label.x} ${label.z})` : ''}">${esc(label.text)}</text>`,
    ).join('')}
  `;
}

function stopMarker(
  stop: TripStop | RoutePlan['checkout'],
  number: number,
  opts: { current?: boolean; accent?: string; muted?: boolean; title?: string },
): string {
  const accent = opts.accent ?? ink;
  const active = opts.current;
  const r = active ? 0.62 : 0.5;
  const textY = stop.z + (active ? 0.17 : 0.15);
  const label = opts.title ?? `${number}. ${stop.name}`;
  return `<g class="map-stop${active ? ' is-current' : ''}" data-map-stop="${esc(stop.id)}" role="button" tabindex="0" aria-label="${esc(label)}">
    ${active ? `<circle cx="${stop.x}" cy="${stop.z}" r="1.05" fill="none" stroke="${accent}" stroke-opacity=".32" stroke-width=".08" class="map-pulse"/>` : ''}
    <circle cx="${stop.x}" cy="${stop.z}" r="${r}" fill="${active ? accent : accent}" fill-opacity="${opts.muted ? 0.6 : 1}" stroke="${floorFill}" stroke-width="0.11"/>
    <text x="${stop.x}" y="${textY}" text-anchor="middle" font-family="Inter, sans-serif" font-size="${active ? 0.48 : 0.43}" font-weight="600" fill="${active ? '#fbf7ec' : '#fbf7ec'}">${number}</text>
    <title>${esc(label)}</title>
  </g>`;
}

function checkoutMarker(plan: RoutePlan): string {
  const c = plan.checkout;
  return `<g class="map-checkout" aria-label="Checkout: ${esc(c.short)}">
    <circle cx="${c.x}" cy="${c.z}" r="0.62" fill="none" stroke="${ink}" stroke-opacity=".4" stroke-width=".07" stroke-dasharray=".18 .14"/>
    <path d="M${c.x - 0.02} ${c.z + 0.28}v-0.7" stroke="${ink}" stroke-width=".09" stroke-linecap="round"/>
    <path d="M${c.x - 0.02} ${c.z - 0.42}h0.44l-0.12 0.22 0.12 0.22h-0.44" fill="${ink}" fill-opacity=".72"/>
    <title>${esc(c.name)}</title>
  </g>`;
}

function chrome(): string {
  return `
    <g class="map-chrome" fill="${ink}" fill-opacity=".42" font-family="Inter, sans-serif">
      <path d="M-18.7 -13.2 0 -14.55 18.7 -13.2" fill="none" stroke="${ink}" stroke-opacity=".18" stroke-width="0.04" stroke-dasharray="0.22 0.22"/>
      <path d="M16.5 -13.45v1.2M16.5 -12.85l-0.28-0.4M16.5 -12.85l0.28-0.4" stroke="${ink}" stroke-opacity=".5" stroke-width="0.06" fill="none"/>
      <text x="16.5" y="-13.6" font-size="0.4" letter-spacing="0.08" text-anchor="middle">N</text>
      <g transform="translate(-19.1 12.2)">
        <line x1="0" y1="0" x2="2" y2="0" stroke="${ink}" stroke-opacity=".45" stroke-width="0.07"/>
        <line x1="0" y1="-0.12" x2="0" y2="0.12" stroke="${ink}" stroke-opacity=".45" stroke-width="0.07"/>
        <line x1="2" y1="-0.12" x2="2" y2="0.12" stroke="${ink}" stroke-opacity=".45" stroke-width="0.07"/>
        <text x="1" y="0.42" font-size="0.34" letter-spacing="0.04" text-anchor="middle">2 m</text>
      </g>
      <text x="19.1" y="13.3" font-size="0.34" letter-spacing="0.05" text-anchor="end">MERIDIAN MARKET · 40 × 28 M</text>
    </g>
  `;
}

export function renderMap(options: MapOptions = {}): string {
  const id = `gm${++uid}`;
  const { plan, group, groupRun, current, doneStops = [], trail = [], anchor, compact } = options;
  const offset = options.numberOffset ?? 0;

  let routes = '';
  let markers = '';
  let extra = '';

  if (group) {
    const routeLayer = group.shoppers
      .map((shopper) => {
        const path = pathD(shopper.plan.path);
        if (!path) return '';
        return `<path d="${path}" fill="none" stroke="${shopper.profile.colour}" stroke-width="${compact ? 0.15 : 0.19}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".9"/>`;
      })
      .join('');
    const stopLayer = group.shoppers
      .map((shopper) =>
        shopper.plan.stops
          .map(
            (stop) =>
              `<circle cx="${stop.x}" cy="${stop.z}" r="${compact ? 0.26 : 0.31}" fill="${shopper.profile.colour}" stroke="${floorFill}" stroke-width="0.07"/>`,
          )
          .join(''),
      )
      .join('');
    const checkout = group.shoppers[0]?.plan.checkout;
    routes = `${routeLayer}${stopLayer}`;
    if (groupRun) {
      routes += group.shoppers
        .map((shopper) => {
          const live = groupRun.live[shopper.profile.id];
          if (!live) return '';
          const at = shopperPosition(shopper, live);
          const done = live.status === 'done';
          const halo = done ? 0.5 : 0.86;
          return `<g class="map-shopper${done ? ' is-done' : ''}" aria-label="${esc(shopper.profile.name)} at ${esc(at.label)}">
            <circle cx="${at.x}" cy="${at.z}" r="${halo}" fill="${shopper.profile.colour}" fill-opacity="${done ? 0.12 : 0.2}"/>
            <circle cx="${at.x}" cy="${at.z}" r="${compact ? 0.34 : 0.44}" fill="${shopper.profile.colour}" stroke="${floorFill}" stroke-width="0.1"/>
            <text x="${at.x}" y="${at.z + 0.12}" text-anchor="middle" font-family="Inter, sans-serif" font-size="${compact ? 0.28 : 0.33}" font-weight="700" fill="#fff8ec">${esc(shopper.profile.initials)}</text>
          </g>`;
        })
        .join('');
    }
    if (checkout) {
      extra += `<g><circle cx="${checkout.x}" cy="${checkout.z}" r="0.82" fill="none" stroke="${ink}" stroke-width="0.09"/><circle cx="${checkout.x}" cy="${checkout.z}" r="0.3" fill="${ink}"/><text x="${checkout.x}" y="${checkout.z - 1.1}" text-anchor="middle" font-family="Inter, sans-serif" font-size="0.36" letter-spacing="0.1" fill="${ink}">RENDEZVOUS</text></g>`;
    }
  } else if (plan) {
    const d = pathD(plan.path);
    if (trail.length > 1) {
      extra += `<path d="${pathD(trail)}" fill="none" stroke="${ink}" stroke-opacity=".24" stroke-width="${compact ? 0.14 : 0.18}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.14 0.22"/>`;
    }
    if (d) {
      routes += `<path d="${d}" fill="none" stroke="${floorFill}" stroke-width="${compact ? 0.4 : 0.56}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".95"/>
      <path class="map-route-line" d="${d}" fill="none" stroke="#c0603c" stroke-width="${compact ? 0.15 : 0.21}" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="map-route-flow" d="${d}" fill="none" stroke="#fff8ec" stroke-opacity=".62" stroke-width="0.045" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.38 0.9"/>`;
    }
    markers = plan.stops
      .map((stop, index) =>
        stopMarker(stop, offset + index + 1, {
          current: stop.id === current,
          muted: doneStops.includes(stop.id),
          title: `${offset + index + 1}. ${stop.name} — ${stop.shelf ?? ''}`,
        }),
      )
      .join('');
    markers += doneStops
      .map((doneId) => {
        const stop = STOP_BY_ID.get(doneId);
        if (!stop) return '';
        return `<g opacity=".42"><circle cx="${stop.x}" cy="${stop.z}" r="0.3" fill="${ink}"/><path d="M${(stop.x - 0.13).toFixed(2)} ${stop.z} l.09 .09 .18 -.2" fill="none" stroke="${floorFill}" stroke-width="0.06" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      })
      .join('');
    extra += checkoutMarker(plan);
    if (anchor) {
      extra += `<g class="map-you" aria-label="You are here">
        <circle cx="${anchor.x}" cy="${anchor.z}" r="0.9" fill="#d9a441" fill-opacity=".18"/>
        <circle cx="${anchor.x}" cy="${anchor.z}" r="0.44" fill="#d9a441" stroke="${floorFill}" stroke-width="0.13"/>
        <circle cx="${anchor.x}" cy="${anchor.z}" r="0.15" fill="${ink}"/>
      </g>`;
    }
  }

  return `<svg class="map-svg${compact ? ' is-compact' : ''} ${options.className ?? ''}" viewBox="${X0} ${Y0} ${W} ${H}" role="img" aria-label="${esc(options.ariaLabel ?? 'Meridian Market floor plan with the shopping route')}" preserveAspectRatio="xMidYMid meet">
    <defs>
      <pattern id="${id}-grid" width="2" height="2" patternUnits="userSpaceOnUse">
        <path d="M2 0H0V2" fill="none" stroke="${ink}" stroke-opacity=".045" stroke-width=".03"/>
      </pattern>
      <linearGradient id="${id}-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fdfaf2"/>
        <stop offset="1" stop-color="#f6f0e2"/>
      </linearGradient>
    </defs>
    <rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${floorFill}"/>
    <rect x="-20" y="-14" width="40" height="28" rx="0.55" fill="url(#${id}-floor)"/>
    <rect x="-20" y="-14" width="40" height="28" rx="0.55" fill="url(#${id}-grid)"/>
    ${floorSvg().replace(`<rect x="-20" y="-14" width="40" height="28" rx="0.55" fill="${floorFill}"/>`, '')}
    ${routes}
    ${markers}
    ${extra}
    ${chrome()}
  </svg>`;
}

export function renderMiniMap(): string {
  return `<svg class="mini-map" viewBox="-21.2 -15.1 42.4 30.2" role="img" aria-label="A drawing of Meridian Market's floor plan" preserveAspectRatio="xMidYMid meet">
    ${floorSvg()}
    ${chrome()}
  </svg>`;
}

export function renderTrailMap(trail: Vec2[], doneStops: string[], ariaLabel = 'The path you walked'): string {
  const done = doneStops
    .map((doneId) => {
      const stop = STOP_BY_ID.get(doneId);
      if (!stop) return '';
      return `<circle cx="${stop.x}" cy="${stop.z}" r="0.36" fill="#10382c" stroke="#fbf8f0" stroke-width="0.08"/>`;
    })
    .join('');
  return `<svg class="map-svg" viewBox="${X0} ${Y0} ${W} ${H}" role="img" aria-label="${esc(ariaLabel)}" preserveAspectRatio="xMidYMid meet">
    <rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${floorFill}"/>
    ${floorSvg()}
    ${trail.length > 1 ? `<path d="${pathD(trail)}" fill="none" stroke="#c0603c" stroke-width="0.2" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>` : ''}
    ${done}
    ${chrome()}
  </svg>`;
}
