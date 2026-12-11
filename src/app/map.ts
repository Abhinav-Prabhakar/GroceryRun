import { buildObstacles, MEZZANINE, VERTICAL } from '../world/layout';
import { STOP_BY_ID } from '../engine/stops';
import { levelOf } from '../engine/floors';
import { activeStore, type BundleFixture, type BundleStop, type BundleZone, type CompiledStore } from '../engine/store-bundle';
import type { GroupPlan, LevelPoint, RoutePlan, TripStop } from '../engine/types';
import { shopperPosition, type GroupRun } from './group-run';
import { esc } from './ui';

export type MapOptions = {
  plan?: RoutePlan | null;
  group?: GroupPlan | null;
  groupRun?: GroupRun | null;
  current?: string | null;
  doneStops?: string[];
  trail?: LevelPoint[];
  anchor?: { x: number; z: number; level?: number; label?: string } | null;
  compact?: boolean;
  numberOffset?: number;
  className?: string;
  ariaLabel?: string;
  /** which floor to show first */
  level?: number;
};

const X0 = -21.3;
const Y0 = -15.15;
const W = 42.6;
const H = 30.3;
const GROUND_VIEW = `${X0} ${Y0} ${W} ${H}`;
const MEZZ_VIEW = '0.1 -18.06 20 14.22';

export const MAP_VIEWS = { ground: GROUND_VIEW, mezz: MEZZ_VIEW } as const;

/** A bundle floor plan for the twin minimap, route and position drawn on top. */
export function bundleTwinMap(compiled: CompiledStore, levelId: number): { view: string; svg: string; short: string; label: string } {
  const bundle = compiled.bundle;
  const row = bundle.levels.find((level) => level.id === levelId) ?? bundle.levels[0];
  const view = bundleLevelView(bundle, levelId);
  const outline = row.outline;
  const plate = `<rect x="${outline.x0}" y="${outline.z0}" width="${outline.x1 - outline.x0}" height="${outline.z1 - outline.z0}" rx=".4" fill="${floorFill}"/>`;
  const zones = bundle.zones.filter((zone) => zone.level === levelId).map((zone) => bundleZoneSvg(zone)).join('');
  const fixtures = row.fixtures.map((fixture) => bundleFixtureSvg(fixture)).join('');
  const others = bundle.levels.filter((level) => level.id !== levelId).map((level) =>
    `<rect x="${level.outline.x0}" y="${level.outline.z0}" width="${level.outline.x1 - level.outline.x0}" height="${level.outline.z1 - level.outline.z0}" rx=".2" fill="none" stroke="${ink}" stroke-opacity=".22" stroke-width=".06" stroke-dasharray=".24 .18"/>`,
  ).join('');
  const portals = bundlePortalSvg(compiled, levelId);
  const edge = `<rect x="${outline.x0}" y="${outline.z0}" width="${outline.x1 - outline.x0}" height="${outline.z1 - outline.z0}" rx=".4" fill="none" stroke="${ink}" stroke-opacity=".4" stroke-width=".1"/>`;
  return {
    view: bundleViewString(view),
    svg: [plate, zones, fixtures, others, portals, edge].join(''),
    short: row.short,
    label: row.label,
  };
}

/** A bare floor plan for the 3D minimap; the caller draws route + position. */
export function floorPlanForLevel(level: number): string {
  if (level === 1) {
    return `<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${floorFill}"/>
      <g opacity=".12">${groundFloorSvg()}</g>
      ${mezzFloorSvg()}
      ${portalMarker(1)}`;
  }
  return `<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${floorFill}"/>
    ${groundFloorSvg()}
    ${portalMarker(0)}`;
}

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

const MEZZ_LABELS = [
  { x: 7.55, z: -11.45, text: 'HOME & CLEANING', size: 0.33 },
  { x: 11.75, z: -11.45, text: 'PAPER & BULK', size: 0.33 },
  { x: 15.85, z: -11.45, text: 'PET & GARDEN', size: 0.33 },
  { x: (5.7 + 17.55) / 2, z: -13.16, text: 'BULK & HOUSEHOLD', size: 0.3 },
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
  if (tag === 'stair-core' || tag === 'stair-void' || tag === 'lift-core' || tag === 'lift-void') {
    return { fill: '#d8c8ad', stroke: 'rgba(16,56,44,0.24)' };
  }
  if (tag === 'carts' || tag === 'baskets' || tag.includes('promo') || tag === 'a-frame') {
    return { fill: '#e9dec9', stroke: 'rgba(16,56,44,0.14)' };
  }
  return { fill: '#eae2d2', stroke: 'rgba(16,56,44,0.11)' };
}

function pathDForLevel(points: LevelPoint[], level: number): string {
  let out = '';
  let drawing = false;
  for (const p of points) {
    if (levelOf(p.level) !== level) {
      drawing = false;
      continue;
    }
    out += drawing ? `L${p.x.toFixed(2)} ${p.z.toFixed(2)}` : `M${p.x.toFixed(2)} ${p.z.toFixed(2)}`;
    drawing = true;
  }
  return out;
}

function groundFloorSvg(): string {
  const zones = `
    <rect x="-19.9" y="6.2" width="14.5" height="7.6" rx="0.5" fill="#eef2e4"/>
    <rect x="5.35" y="7.55" width="7.35" height="6.25" rx="0.5" fill="#f4ebdb"/>
    <rect x="12.7" y="7.55" width="7.15" height="6.25" rx="0.5" fill="#f4eee1"/>
    <rect x="-17.1" y="4.0" width="27.4" height="3.45" rx="0.4" fill="#f1eddf"/>
    <rect x="-4.4" y="10.55" width="8.8" height="3.2" rx="0.5" fill="#f6edd9"/>
    <rect x="-19.95" y="-14" width="39.9" height="2.1" fill="#eef1e9"/>
  `;
  const obstacles = buildObstacles()
    .filter((o) => !o.tag.startsWith('mezz'))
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
      if (o.tag === 'stair-core') {
        extra = `<path d="M${(o.x0 + 0.36).toFixed(2)} ${o.z1 - 0.4}h1.8v-1.1h-1.8v-1.1h1.8" fill="none" stroke="#10382c" stroke-opacity=".55" stroke-width=".06"/>`;
      }
      if (o.tag === 'lift-core') {
        extra = `<rect x="${(o.x0 + 0.32).toFixed(2)}" y="${(o.z0 + 0.3).toFixed(2)}" width="1.05" height="1.4" fill="none" stroke="#10382c" stroke-opacity=".45" stroke-width=".06"/><path d="M${(o.x0 + 0.62).toFixed(2)} ${(o.z0 + 1.28).toFixed(2)}v-.82M${(o.x0 + 0.84).toFixed(2)} ${(o.z1 - 0.38).toFixed(2)}v.82" stroke="#10382c" stroke-opacity=".5" stroke-width=".055"/>`;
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

function mezzFloorSvg(): string {
  const m = MEZZANINE;
  const shelves = [
    { x0: 5.7, x1: 17.55, z0: -13.5, z1: -12.72 },
    { x0: 6.05, x1: 9.05, z0: -11.86, z1: -10.92 },
    { x0: 10.25, x1: 13.25, z0: -11.86, z1: -10.92 },
    { x0: 14.45, x1: 17.25, z0: -11.86, z1: -10.92 },
  ];
  const shelfSvg = shelves
    .map((s) => `<rect x="${s.x0}" y="${s.z0}" width="${(s.x1 - s.x0).toFixed(2)}" height="${(s.z1 - s.z0).toFixed(2)}" rx="0.06" fill="#eee0c8" stroke="rgba(16,56,44,.16)" stroke-width="0.035"/>`)
    .join('');
  const holes = [VERTICAL.stairs, VERTICAL.lift]
    .map((hole) => `<rect x="${hole.x0}" y="${hole.z0}" width="${(hole.x1 - hole.x0).toFixed(2)}" height="${(hole.z1 - hole.z0).toFixed(2)}" rx="0.05" fill="#e3d4ba" stroke="rgba(16,56,44,.3)" stroke-width="0.045" stroke-dasharray=".18 .12"/>`)
    .join('');
  return `
    <rect x="${m.x0}" y="${m.z0}" width="${(m.x1 - m.x0).toFixed(2)}" height="${(m.z1 - m.z0).toFixed(2)}" rx="0.12" fill="#f7ecda" stroke="${ink}" stroke-opacity=".55" stroke-width="0.13"/>
    <rect x="${m.x0 + 0.22}" y="${m.z0 + 0.22}" width="${(m.x1 - m.x0 - 0.44).toFixed(2)}" height="${(m.z1 - m.z0 - 0.44).toFixed(2)}" rx="0.08" fill="none" stroke="${ink}" stroke-opacity=".14" stroke-width="0.04"/>
    ${shelfSvg}
    ${holes}
    <path d="M${m.x0 + 0.35} ${m.z1 - 0.02}h${(m.x1 - m.x0 - 0.7).toFixed(2)}" stroke="#c0603c" stroke-width="0.08" stroke-linecap="round"/>
    ${MEZZ_LABELS.map(
      (label) => `<text x="${label.x}" y="${label.z}" font-family="Inter, sans-serif" font-size="${label.size}" letter-spacing="${label.size * 0.14}" fill="${ink}" fill-opacity=".55" text-anchor="middle">${esc(label.text)}</text>`,
    ).join('')}
    <text x="${(m.x0 + m.x1) / 2}" y="${m.z1 - 0.18}" font-family="Inter, sans-serif" font-size="0.34" letter-spacing="0.12" fill="${ink}" fill-opacity=".42" text-anchor="middle">MEZZANINE · LEVEL 1</text>
  `;
}

function portalMarker(level: number): string {
  const points = level === 0
    ? [
        { x: VERTICAL.stairs.lower.x, z: VERTICAL.stairs.lower.z, label: 'STAIRS' },
        { x: VERTICAL.lift.lower.x, z: VERTICAL.lift.lower.z, label: 'LIFT' },
      ]
    : [
        { x: VERTICAL.stairs.upper.x, z: VERTICAL.stairs.upper.z, label: 'STAIRS' },
        { x: VERTICAL.lift.upper.x, z: VERTICAL.lift.upper.z, label: 'LIFT' },
      ];
  return points
    .map((p) => `<g class="map-portal" aria-label="${p.label}">
      <rect x="${(p.x - 0.49).toFixed(2)}" y="${(p.z - 0.2).toFixed(2)}" width="0.98" height="0.4" rx="0.2" fill="#10382c" fill-opacity=".82"/>
      <text x="${p.x}" y="${(p.z + 0.105).toFixed(2)}" text-anchor="middle" font-family="Inter, sans-serif" font-size="0.24" font-weight="600" letter-spacing="0.09" fill="#f3eee3">${p.label}</text>
    </g>`)
    .join('');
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
      <text x="19.1" y="13.3" font-size="0.34" letter-spacing="0.05" text-anchor="end">MERIDIAN MARKET · 40 × 28 M · 2 LEVELS</text>
    </g>
  `;
}

function levelSwitcher(defaultLevel: number): string {
  return `<div class="map-levels" role="group" aria-label="Sales floor">
    <button type="button" class="map-level-btn ${defaultLevel === 0 ? 'is-active' : ''}" data-map-level="0" aria-pressed="${defaultLevel === 0}">Ground</button>
    <button type="button" class="map-level-btn ${defaultLevel === 1 ? 'is-active' : ''}" data-map-level="1" aria-pressed="${defaultLevel === 1}">Mezzanine <span>↑</span></button>
  </div>`;
}

function routeLayer(points: LevelPoint[], level: number, compact: boolean, colour = '#c0603c'): string {
  const d = pathDForLevel(points, level);
  if (!d) return '';
  return `
    <path d="${d}" fill="none" stroke="${floorFill}" stroke-width="${compact ? 0.4 : 0.56}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".95"/>
    <path class="map-route-line" d="${d}" fill="none" stroke="${colour}" stroke-width="${compact ? 0.15 : 0.21}" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="map-route-flow" d="${d}" fill="none" stroke="#fff8ec" stroke-opacity=".62" stroke-width="0.045" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.38 0.9"/>`;
}

function trailLayer(points: LevelPoint[], level: number, compact: boolean): string {
  const d = pathDForLevel(points, level);
  if (!d) return '';
  return `<path d="${d}" fill="none" stroke="${ink}" stroke-opacity=".24" stroke-width="${compact ? 0.14 : 0.18}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.14 0.22"/>`;
}

/* ------------------------------------------------------------------ *
 * Generic store plans. Meridian has a hand-drawn map above; any store
 * authored in Studio is drawn from its bundle — same renderer, no
 * bespoke geometry.
 * ------------------------------------------------------------------ */

const BUNDLE_KIND_FILL: Record<string, string> = {
  gondola: '#eee5d3',
  'wall-case': '#dfe7e4',
  table: '#e3ead6',
  counter: '#efe3cd',
  checkout: '#dde4da',
  block: '#eae2d2',
  portal: '#d8c8ad',
};

const BUNDLE_TONE: Record<string, string> = {
  leaf: '#dfe8cf', wheat: '#f0e3cc', frost: '#dbe7ea', milk: '#e4e9e7',
  meat: '#ecdbd5', deli: '#f0dfd3', aisle: '#efe9da', checkout: '#e2e6da',
};

const BUNDLE_ZONE_FALLBACK = '#eee8da';

function bundleLevelView(bundle: ReturnType<typeof activeStore>['bundle'], levelId: number) {
  const row = bundle.levels.find((level) => level.id === levelId) ?? bundle.levels[0];
  const pad = Math.max(1.2, (row.outline.x1 - row.outline.x0) * 0.07);
  return {
    x: row.outline.x0 - pad,
    z: row.outline.z0 - pad,
    w: row.outline.x1 - row.outline.x0 + pad * 2,
    h: row.outline.z1 - row.outline.z0 + pad * 2,
  };
}

function bundleViewString(view: { x: number; z: number; w: number; h: number }): string {
  return `${view.x.toFixed(2)} ${view.z.toFixed(2)} ${view.w.toFixed(2)} ${view.h.toFixed(2)}`;
}

function bundleFixtureSvg(fixture: BundleFixture, ghost = false): string {
  const w = Math.max(0.04, fixture.x1 - fixture.x0);
  const h = Math.max(0.04, fixture.z1 - fixture.z0);
  const fill = BUNDLE_KIND_FILL[fixture.kind] ?? '#eae2d2';
  const label = fixture.label ?? '';
  const showLabel = !ghost && w > 2 && h > 0.7 && label;
  const hatch = fixture.kind === 'gondola'
    ? `<line x1="${(fixture.x0 + 0.35).toFixed(2)}" y1="${fixture.z0.toFixed(2)}" x2="${(fixture.x0 + 0.35).toFixed(2)}" y2="${fixture.z1.toFixed(2)}" stroke="rgba(16,56,44,.08)" stroke-width="0.035"/>`
    : '';
  return `<rect x="${fixture.x0.toFixed(2)}" y="${fixture.z0.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${fixture.kind === 'table' ? 0.18 : 0.05}" fill="${fill}" stroke="rgba(16,56,44,${ghost ? 0.08 : 0.14})" stroke-width="0.03"/>${hatch}${
    showLabel
      ? `<text x="${(fixture.x0 + 0.28).toFixed(2)}" y="${(fixture.z0 + Math.min(0.42, h - 0.12)).toFixed(2)}" font-family="Inter, sans-serif" font-size="0.26" font-weight="550" letter-spacing="0.03" fill="${ink}" fill-opacity=".42">${esc(label.slice(0, Math.max(4, Math.floor(w * 2.2))))}</text>`
      : ''
  }`;
}

function bundleZoneSvg(zone: BundleZone, ghost = false): string {
  const fill = BUNDLE_TONE[zone.tone ?? 'aisle'] ?? BUNDLE_ZONE_FALLBACK;
  return `<g${ghost ? ' opacity=".4"' : ''}>
    <rect x="${zone.x0.toFixed(2)}" y="${zone.z0.toFixed(2)}" width="${(zone.x1 - zone.x0).toFixed(2)}" height="${(zone.z1 - zone.z0).toFixed(2)}" rx="0.4" fill="${fill}" fill-opacity="${ghost ? 0.4 : 0.72}"/>
    ${!ghost ? `<text x="${(zone.x0 + 0.3).toFixed(2)}" y="${(zone.z0 + 0.5).toFixed(2)}" font-family="Inter, sans-serif" font-size="0.32" font-weight="650" letter-spacing="0.1" fill="${ink}" fill-opacity=".4">${esc(zone.label.toUpperCase())}</text>` : ''}
  </g>`;
}

function bundlePortalSvg(compiled: ReturnType<typeof activeStore>, level: number, ghost = false): string {
  return compiled.portals
    .flatMap((portal) => {
      const points: { point: { x: number; z: number }; label: string }[] = [];
      if (portal.fromLevel === level) points.push({ point: portal.lower, label: portal.short });
      if (portal.toLevel === level) points.push({ point: portal.upper, label: portal.short });
      return points.map(({ point, label }) => `<g class="map-portal" opacity="${ghost ? 0.25 : 1}" aria-label="${esc(label)}">
        <circle cx="${point.x.toFixed(2)}" cy="${point.z.toFixed(2)}" r="0.44" fill="none" stroke="${ink}" stroke-opacity=".34" stroke-width="0.05" stroke-dasharray="0.16 0.12"/>
        <rect x="${(point.x - 0.38).toFixed(2)}" y="${(point.z - 0.15).toFixed(2)}" width="0.76" height="0.3" rx="0.15" fill="${ink}" fill-opacity=".78"/>
        <text x="${point.x.toFixed(2)}" y="${(point.z + 0.08).toFixed(2)}" text-anchor="middle" font-family="Inter, sans-serif" font-size="0.18" font-weight="600" letter-spacing="0.06" fill="#f3eee3">${esc(label.toUpperCase())}</text>
      </g>`);
    })
    .join('');
}

function renderStoreLevel(
  compiled: ReturnType<typeof activeStore>,
  levelId: number,
  active: boolean,
  options: MapOptions,
): string {
  const bundle = compiled.bundle;
  const row = bundle.levels.find((level) => level.id === levelId) ?? bundle.levels[0];
  const { plan, group, groupRun, current, doneStops = [], trail = [], anchor, compact } = options;
  const opacity = active ? 1 : 0.13;
  const outline = row.outline;
  const plate = `<rect x="${outline.x0}" y="${outline.z0}" width="${outline.x1 - outline.x0}" height="${outline.z1 - outline.z0}" rx="0.5" fill="${floorFill}"/>`;

  if (!active) {
    return `<g class="map-level lvl-${levelId}" opacity="${opacity}" aria-hidden="true">
      ${plate}
      ${bundle.zones.filter((zone) => zone.level === levelId).map((zone) => bundleZoneSvg(zone, true)).join('')}
      ${row.fixtures.map((fixture) => bundleFixtureSvg(fixture, true)).join('')}
      ${bundlePortalSvg(compiled, levelId, true)}
      <rect x="${outline.x0}" y="${outline.z0}" width="${outline.x1 - outline.x0}" height="${outline.z1 - outline.z0}" rx="0.5" fill="none" stroke="${ink}" stroke-opacity=".4" stroke-width="0.12" stroke-dasharray="0.3 0.22"/>
    </g>`;
  }

  let route = '';
  let markers = '';
  let extras = '';

  if (group) {
    for (const shopper of group.shoppers) {
      route += routeLayer(shopper.plan.path, levelId, Boolean(compact), shopper.profile.colour);
      markers += shopper.plan.stops
        .filter((stop) => levelOf(stop.level) === levelId)
        .map((stop) => `<circle cx="${stop.x}" cy="${stop.z}" r="${compact ? 0.26 : 0.31}" fill="${shopper.profile.colour}" stroke="${floorFill}" stroke-width="0.07"/>`)
        .join('');
    }
    if (groupRun) {
      for (const shopper of group.shoppers) {
        const live = groupRun.live[shopper.profile.id];
        if (!live) continue;
        const at = shopperPosition(shopper, live);
        if (levelOf(at.level) !== levelId) continue;
        const done = live.status === 'done';
        markers += `<g class="map-shopper${done ? ' is-done' : ''}" aria-label="${esc(shopper.profile.name)} at ${esc(at.label)}">
          <circle cx="${at.x}" cy="${at.z}" r="${done ? 0.5 : 0.86}" fill="${shopper.profile.colour}" fill-opacity="${done ? 0.12 : 0.2}"/>
          <circle cx="${at.x}" cy="${at.z}" r="${compact ? 0.34 : 0.44}" fill="${shopper.profile.colour}" stroke="${floorFill}" stroke-width="0.1"/>
          <text x="${at.x}" y="${at.z + 0.12}" text-anchor="middle" font-family="Inter, sans-serif" font-size="${compact ? 0.28 : 0.33}" font-weight="700" fill="#fff8ec">${esc(shopper.profile.initials)}</text>
        </g>`;
      }
    }
    const checkout = group.shoppers[0]?.plan.checkout;
    if (checkout && levelOf(checkout.level) === levelId) extras += bundleCheckoutMarker(checkout);
  } else if (plan) {
    route += routeLayer(trail, levelId, Boolean(compact));
    route += routeLayer(plan.path, levelId, Boolean(compact));
    const stops = plan.stops;
    markers += stops
      .filter((stop) => levelOf(stop.level) === levelId)
      .map((stop) => stopMarker(stop, (options.numberOffset ?? 0) + stops.indexOf(stop) + 1, {
        current: stop.id === current,
        muted: doneStops.includes(stop.id),
        title: `${(options.numberOffset ?? 0) + stops.indexOf(stop) + 1}. ${stop.name} — ${stop.shelf ?? ''}`,
      }))
      .join('');
    markers += doneStops
      .map((doneId) => compiled.stopById.get(doneId))
      .filter((stop): stop is BundleStop => Boolean(stop) && levelOf(stop!.level) === levelId)
      .map((stop) => `<g opacity=".42"><circle cx="${stop.x}" cy="${stop.z}" r="0.3" fill="${ink}"/><path d="M${(stop.x - 0.13).toFixed(2)} ${stop.z} l.09 .09 .18 -.2" fill="none" stroke="${floorFill}" stroke-width="0.06" stroke-linecap="round" stroke-linejoin="round"/></g>`)
      .join('');
    if (levelOf(plan.checkout.level) === levelId) extras += checkoutMarker(plan);
    if (anchor && levelOf(anchor.level) === levelId) {
      extras += `<g class="map-you" aria-label="You are here">
        <circle cx="${anchor.x}" cy="${anchor.z}" r="0.9" fill="#d9a441" fill-opacity=".18"/>
        <circle cx="${anchor.x}" cy="${anchor.z}" r="0.44" fill="#d9a441" stroke="${floorFill}" stroke-width="0.13"/>
        <circle cx="${anchor.x}" cy="${anchor.z}" r="0.15" fill="${ink}"/>
      </g>`;
    }
  }

  return `<g class="map-level lvl-${levelId}">
    ${plate}
    ${bundle.zones.filter((zone) => zone.level === levelId).map((zone) => bundleZoneSvg(zone)).join('')}
    ${row.walls.map((wall) => `<rect x="${wall.x0.toFixed(2)}" y="${wall.z0.toFixed(2)}" width="${(wall.x1 - wall.x0).toFixed(2)}" height="${(wall.z1 - wall.z0).toFixed(2)}" fill="${ink}" fill-opacity=".16" stroke="${ink}" stroke-opacity=".3" stroke-width="0.03"/>`).join('')}
    ${row.fixtures.map((fixture) => bundleFixtureSvg(fixture)).join('')}
    ${bundlePortalSvg(compiled, levelId)}
    ${route}
    ${markers}
    ${extras}
    <rect x="${outline.x0}" y="${outline.z0}" width="${outline.x1 - outline.x0}" height="${outline.z1 - outline.z0}" rx="0.5" fill="none" stroke="${ink}" stroke-opacity=".4" stroke-width="0.12"/>
    <text x="${(outline.x0 + 0.35).toFixed(2)}" y="${(outline.z1 - 0.3).toFixed(2)}" font-family="Inter, sans-serif" font-size="0.28" letter-spacing="0.1" fill="${ink}" fill-opacity=".34">${esc(row.short.toUpperCase())} · LEVEL ${row.id + 1}</text>
  </g>`;
}

function bundleCheckoutMarker(checkout: TripStop | RoutePlan['checkout']): string {
  return `<g class="map-checkout" aria-label="Checkout: ${esc(checkout.short)}">
    <circle cx="${checkout.x}" cy="${checkout.z}" r="0.62" fill="none" stroke="${ink}" stroke-opacity=".4" stroke-width="0.07" stroke-dasharray="0.18 0.14"/>
    <circle cx="${checkout.x}" cy="${checkout.z}" r="0.2" fill="${ink}" fill-opacity=".7"/>
    <title>${esc(checkout.name)}</title>
  </g>`;
}

function renderStorePlan(compiled: ReturnType<typeof activeStore>, options: MapOptions): string {
  const bundle = compiled.bundle;
  const id = `gm${++uid}`;
  const { plan, current, anchor } = options;
  const focus = current && plan ? plan.stops.find((stop) => stop.id === current) : null;
  const defaultLevel = options.level ?? levelOf(focus?.level ?? (anchor?.level ?? bundle.levels[0].id));
  const views = new Map(bundle.levels.map((row) => [row.id, bundleLevelView(bundle, row.id)]));
  const view = views.get(defaultLevel) ?? bundleLevelView(bundle, bundle.levels[0].id);
  const twoLevels = bundle.levels.length > 1;
  return `<div class="map-canvas" data-map-default="${defaultLevel}" data-ground-view="${bundleViewString(views.get(0) ?? view)}" data-mezz-view="${bundleViewString(views.get(1) ?? view)}">
    ${twoLevels ? `<div class="map-levels" role="group" aria-label="Sales floor">
      ${bundle.levels.map((row) => `<button type="button" class="map-level-btn ${row.id === defaultLevel ? 'is-active' : ''}" data-map-level="${row.id}" aria-pressed="${row.id === defaultLevel}">${esc(row.short)}${row.id > 0 ? ' <span>↑</span>' : ''}</button>`).join('')}
    </div>` : ''}
    <svg class="map-svg${options.compact ? ' is-compact' : ''} ${options.className ?? ''}" data-level="${defaultLevel}" viewBox="${bundleViewString(view)}" role="img" aria-label="${esc(options.ariaLabel ?? `${bundle.name} floor plan with the shopping route`)}" preserveAspectRatio="xMidYMid meet">
      <defs>
        <pattern id="${id}-grid" width="2" height="2" patternUnits="userSpaceOnUse">
          <path d="M2 0H0V2" fill="none" stroke="${ink}" stroke-opacity=".045" stroke-width=".03"/>
        </pattern>
        <linearGradient id="${id}-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fdfaf2"/>
          <stop offset="1" stop-color="#f6f0e2"/>
        </linearGradient>
      </defs>
      <rect x="${view.x}" y="${view.z}" width="${view.w}" height="${view.h}" fill="${floorFill}"/>
      ${bundle.levels.map((row) => renderStoreLevel(compiled, row.id, row.id === defaultLevel, options)).join('')}
      <g class="map-chrome" fill="${ink}" fill-opacity=".36" font-family="Inter, sans-serif">
        <text x="${(view.x + 0.4).toFixed(2)}" y="${(view.z + 0.75).toFixed(2)}" font-size="0.38" letter-spacing="0.1">N ↑</text>
        <text x="${(view.x + 0.4).toFixed(2)}" y="${(view.z + view.h - 0.45).toFixed(2)}" font-size="0.3" letter-spacing="0.06">${esc(bundle.name.toUpperCase())} · ${esc(bundle.size.toUpperCase())}</text>
      </g>
    </svg>
    <span class="map-level-note">${twoLevels ? 'Lift & stairs · tap a level' : 'Authored in Store Studio'}</span>
  </div>`;
}

function renderStoreMiniMap(compiled: ReturnType<typeof activeStore>): string {
  const bundle = compiled.bundle;
  const view = bundleLevelView(bundle, bundle.levels[0].id);
  const ground = bundle.levels[0];
  return `<div class="map-canvas is-mini">
    <svg class="mini-map" viewBox="${bundleViewString(view)}" role="img" aria-label="A drawing of ${esc(bundle.name)}'s floor plan" preserveAspectRatio="xMidYMid meet">
      <rect x="${view.x}" y="${view.z}" width="${view.w}" height="${view.h}" fill="${floorFill}"/>
      <rect x="${ground.outline.x0}" y="${ground.outline.z0}" width="${ground.outline.x1 - ground.outline.x0}" height="${ground.outline.z1 - ground.outline.z0}" rx="0.5" fill="${floorFill}" stroke="${ink}" stroke-opacity=".4" stroke-width="0.12"/>
      ${bundle.zones.filter((zone) => zone.level === ground.id).map((zone) => bundleZoneSvg(zone)).join('')}
      ${ground.fixtures.map((fixture) => bundleFixtureSvg(fixture)).join('')}
      ${bundle.portals.map((portal) => `<g class="map-portal"><circle cx="${portal.lower.x}" cy="${portal.lower.z}" r="0.36" fill="none" stroke="${ink}" stroke-opacity=".4" stroke-width="0.05"/><rect x="${(portal.lower.x - 0.3).toFixed(2)}" y="${(portal.lower.z - 0.12).toFixed(2)}" width="0.6" height="0.24" rx="0.12" fill="${ink}" fill-opacity=".7"/></g>`).join('')}
      ${bundle.levels.slice(1).map((row) => `<rect x="${row.outline.x0}" y="${row.outline.z0}" width="${row.outline.x1 - row.outline.x0}" height="${row.outline.z1 - row.outline.z0}" rx="0.12" fill="none" stroke="${ink}" stroke-opacity=".38" stroke-width="0.08" stroke-dasharray="0.26 0.18"/>`).join('')}
    </svg>
  </div>`;
}

function renderStoreTrailMap(compiled: ReturnType<typeof activeStore>, trail: LevelPoint[], doneStops: string[], ariaLabel: string): string {
  const bundle = compiled.bundle;
  const view = bundleLevelView(bundle, bundle.levels[0].id);
  const ground = bundle.levels[0];
  return `<div class="map-canvas is-trail">
    <svg class="map-svg" viewBox="${bundleViewString(view)}" role="img" aria-label="${esc(ariaLabel)}" preserveAspectRatio="xMidYMid meet">
      <rect x="${view.x}" y="${view.z}" width="${view.w}" height="${view.h}" fill="${floorFill}"/>
      <rect x="${ground.outline.x0}" y="${ground.outline.z0}" width="${ground.outline.x1 - ground.outline.x0}" height="${ground.outline.z1 - ground.outline.z0}" rx="0.5" fill="${floorFill}" stroke="${ink}" stroke-opacity=".4" stroke-width="0.12"/>
      ${ground.fixtures.map((fixture) => bundleFixtureSvg(fixture)).join('')}
      ${bundle.levels.slice(1).map((row) => `<g opacity=".5">${row.fixtures.map((fixture) => bundleFixtureSvg(fixture, true)).join('')}<rect x="${row.outline.x0}" y="${row.outline.z0}" width="${row.outline.x1 - row.outline.x0}" height="${row.outline.z1 - row.outline.z0}" rx="0.12" fill="none" stroke="${ink}" stroke-opacity=".3" stroke-width="0.08" stroke-dasharray="0.26 0.18"/></g>`).join('')}
      ${trailLayer(trail, 0, false)}
      ${trailLayer(trail, 1, false)}
      ${doneStops.map((doneId) => compiled.stopById.get(doneId)).filter((stop): stop is BundleStop => Boolean(stop) && levelOf(stop!.level) === 0).map((stop) => `<circle cx="${stop.x}" cy="${stop.z}" r="0.36" fill="${ink}" stroke="${floorFill}" stroke-width="0.08"/>`).join('')}
    </svg>
  </div>`;
}


export function renderMap(options: MapOptions = {}): string {
  const compiled = activeStore();
  if (compiled.bundle.id !== 'meridian-market') return renderStorePlan(compiled, options);
  const id = `gm${++uid}`;
  const { plan, group, groupRun, current, doneStops = [], trail = [], anchor, compact } = options;
  const offset = options.numberOffset ?? 0;

  let routes0 = '';
  let routes1 = '';
  let markers0 = '';
  let markers1 = '';
  let extra0 = '';
  let extra1 = '';

  if (group) {
    for (const shopper of group.shoppers) {
      routes0 += routeLayer(shopper.plan.path, 0, Boolean(compact), shopper.profile.colour);
      routes1 += routeLayer(shopper.plan.path, 1, Boolean(compact), shopper.profile.colour);
      for (const stop of shopper.plan.stops) {
        const marker = `<circle cx="${stop.x}" cy="${stop.z}" r="${compact ? 0.26 : 0.31}" fill="${shopper.profile.colour}" stroke="${floorFill}" stroke-width="0.07"/>`;
        if (levelOf(stop.level) === 0) markers0 += marker;
        else markers1 += marker;
      }
    }
    const checkout = group.shoppers[0]?.plan.checkout;
    if (groupRun) {
      for (const shopper of group.shoppers) {
        const live = groupRun.live[shopper.profile.id];
        if (!live) continue;
        const at = shopperPosition(shopper, live);
        const done = live.status === 'done';
        const halo = done ? 0.5 : 0.86;
        const marker = `<g class="map-shopper${done ? ' is-done' : ''}" aria-label="${esc(shopper.profile.name)} at ${esc(at.label)}">
          <circle cx="${at.x}" cy="${at.z}" r="${halo}" fill="${shopper.profile.colour}" fill-opacity="${done ? 0.12 : 0.2}"/>
          <circle cx="${at.x}" cy="${at.z}" r="${compact ? 0.34 : 0.44}" fill="${shopper.profile.colour}" stroke="${floorFill}" stroke-width="0.1"/>
          <text x="${at.x}" y="${at.z + 0.12}" text-anchor="middle" font-family="Inter, sans-serif" font-size="${compact ? 0.28 : 0.33}" font-weight="700" fill="#fff8ec">${esc(shopper.profile.initials)}</text>
        </g>`;
        if (levelOf(at.level) === 0) extra0 += marker;
        else extra1 += marker;
      }
    }
    if (checkout) {
      extra0 += `<g><circle cx="${checkout.x}" cy="${checkout.z}" r="0.82" fill="none" stroke="${ink}" stroke-width="0.09"/><circle cx="${checkout.x}" cy="${checkout.z}" r="0.3" fill="${ink}"/><text x="${checkout.x}" y="${checkout.z - 1.1}" text-anchor="middle" font-family="Inter, sans-serif" font-size="0.36" letter-spacing="0.1" fill="${ink}">RENDEZVOUS</text></g>`;
    }
  } else if (plan) {
    routes0 += routeLayer(plan.path, 0, Boolean(compact));
    routes1 += routeLayer(plan.path, 1, Boolean(compact));
    routes0 += trailLayer(trail, 0, Boolean(compact));
    routes1 += trailLayer(trail, 1, Boolean(compact));

    const stops = plan.stops;
    for (const stop of stops) {
      const index = stops.indexOf(stop);
      const marker = stopMarker(stop, offset + index + 1, {
        current: stop.id === current,
        muted: doneStops.includes(stop.id),
        title: `${offset + index + 1}. ${stop.name} — ${stop.shelf ?? ''}`,
      });
      if (levelOf(stop.level) === 0) markers0 += marker;
      else markers1 += marker;
    }
    for (const doneId of doneStops) {
      const stop = STOP_BY_ID.get(doneId);
      if (!stop) continue;
      const marker = `<g opacity=".42"><circle cx="${stop.x}" cy="${stop.z}" r="0.3" fill="${ink}"/><path d="M${(stop.x - 0.13).toFixed(2)} ${stop.z} l.09 .09 .18 -.2" fill="none" stroke="${floorFill}" stroke-width="0.06" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      if (levelOf(stop.level) === 0) markers0 += marker;
      else markers1 += marker;
    }
    if (levelOf(plan.checkout.level) === 0) extra0 += checkoutMarker(plan);
    if (anchor) {
      const marker = `<g class="map-you" aria-label="You are here">
        <circle cx="${anchor.x}" cy="${anchor.z}" r="0.9" fill="#d9a441" fill-opacity=".18"/>
        <circle cx="${anchor.x}" cy="${anchor.z}" r="0.44" fill="#d9a441" stroke="${floorFill}" stroke-width="0.13"/>
        <circle cx="${anchor.x}" cy="${anchor.z}" r="0.15" fill="${ink}"/>
      </g>`;
      if (levelOf(anchor.level) === 0) extra0 += marker;
      else extra1 += marker;
    }
  }

  const focusStop = current && plan ? plan.stops.find((stop) => stop.id === current) : null;
  const defaultLevel = options.level ?? levelOf(focusStop?.level ?? (anchor?.level ?? 0));
  const view = defaultLevel === 1 ? MEZZ_VIEW : GROUND_VIEW;

  return `<div class="map-canvas" data-map-default="${defaultLevel}" data-ground-view="${GROUND_VIEW}" data-mezz-view="${MEZZ_VIEW}">
    ${levelSwitcher(defaultLevel)}
    <svg class="map-svg${compact ? ' is-compact' : ''} ${options.className ?? ''}" data-level="${defaultLevel}" viewBox="${view}" role="img" aria-label="${esc(options.ariaLabel ?? 'Meridian Market floor plan with the shopping route')}" preserveAspectRatio="xMidYMid meet">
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
      <g class="map-level lvl-0">
        <rect x="-20" y="-14" width="40" height="28" rx="0.55" fill="url(#${id}-floor)"/>
        <rect x="-20" y="-14" width="40" height="28" rx="0.55" fill="url(#${id}-grid)"/>
        ${groundFloorSvg().replace(`<rect x="-20" y="-14" width="40" height="28" rx="0.55" fill="${floorFill}"/>`, '')}
        ${portalMarker(0)}
        ${routes0}
        ${markers0}
        ${extra0}
      </g>
      <g class="map-level lvl-1">
        <g opacity=".14" class="map-ghost">${groundFloorSvg()}</g>
        ${mezzFloorSvg()}
        ${portalMarker(1)}
        ${routes1}
        ${markers1}
        ${extra1}
      </g>
      ${chrome()}
    </svg>
    <span class="map-level-note">Lift & stairs · tap a level</span>
  </div>`;
}

export function renderMiniMap(): string {
  const compiled = activeStore();
  if (compiled.bundle.id !== 'meridian-market') return renderStoreMiniMap(compiled);
  return `<div class="map-canvas is-mini">
    <svg class="mini-map" viewBox="-21.2 -15.1 42.4 30.2" role="img" aria-label="A drawing of Meridian Market's floor plan" preserveAspectRatio="xMidYMid meet">
      ${groundFloorSvg()}
      <g opacity=".72">
        <rect x="${MEZZANINE.x0}" y="${MEZZANINE.z0}" width="${MEZZANINE.x1 - MEZZANINE.x0}" height="${MEZZANINE.z1 - MEZZANINE.z0}" rx="0.1" fill="none" stroke="${ink}" stroke-opacity=".45" stroke-width=".09" stroke-dasharray=".28 .2"/>
        <text x="${(MEZZANINE.x0 + MEZZANINE.x1) / 2}" y="${MEZZANINE.z0 + 0.55}" font-family="Inter, sans-serif" font-size=".4" letter-spacing=".14" fill="${ink}" fill-opacity=".55" text-anchor="middle">MEZZANINE ↑</text>
      </g>
      ${portalMarker(0)}
      ${chrome()}
    </svg>
  </div>`;
}

export function renderTrailMap(trail: LevelPoint[], doneStops: string[], ariaLabel = 'The path you walked'): string {
  const compiled = activeStore();
  if (compiled.bundle.id !== 'meridian-market') return renderStoreTrailMap(compiled, trail, doneStops, ariaLabel);
  const done0 = doneStops
    .map((doneId) => {
      const stop = STOP_BY_ID.get(doneId);
      if (!stop || levelOf(stop.level) !== 0) return '';
      return `<circle cx="${stop.x}" cy="${stop.z}" r="0.36" fill="#10382c" stroke="#fbf8f0" stroke-width="0.08"/>`;
    })
    .join('');
  const done1 = doneStops
    .map((doneId) => {
      const stop = STOP_BY_ID.get(doneId);
      if (!stop || levelOf(stop.level) !== 1) return '';
      return `<circle cx="${stop.x}" cy="${stop.z}" r="0.36" fill="#10382c" stroke="#fbf8f0" stroke-width="0.08"/>`;
    })
    .join('');
  return `<div class="map-canvas is-trail">
    <svg class="map-svg" viewBox="${X0} ${Y0} ${W} ${H}" role="img" aria-label="${esc(ariaLabel)}" preserveAspectRatio="xMidYMid meet">
      <rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${floorFill}"/>
      ${groundFloorSvg()}
      <g opacity=".55">${mezzFloorSvg()}</g>
      ${trailLayer(trail, 0, false)}
      ${trailLayer(trail, 1, false)}
      ${done0}
      ${done1}
      ${portalMarker(0)}
      ${chrome()}
    </svg>
  </div>`;
}
