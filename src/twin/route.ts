import { levelElevation, portals } from '../engine/floors';
import { MAP_VIEWS, bundleTwinMap, floorPlanForLevel } from '../app/map';
import { activeStore } from '../engine/store-bundle';

type TwinPlanStop = {
  id: string;
  short: string;
  name: string;
  x: number;
  z: number;
  level: number;
  items: number;
  number: number;
};

type Point = { x: number; z: number; level: number };

type TwinPlan = {
  title: string;
  stops: TwinPlanStop[];
  checkout: { short: string; name: string; x: number; z: number; level: number } | null;
  entry: { short: string; name: string; x: number; z: number; level: number };
  path: Point[];
  distance: number;
  duration: number;
  profile: string;
  levels: number[];
  /** Where the shopper is standing when a live plan is sent. */
  focus?: { x: number; z: number; level: number };
  live?: boolean;
  auto?: boolean;
};

type TwinApi = {
  teleport: (x: number, z: number, yaw?: number, pitch?: number, level?: number) => void;
  walkPose?: (x: number, z: number, yaw: number, pitch: number, baseY: number) => void;
  walkSpeed?: (speed: number) => void;
  endWalk?: (level?: number) => void;
  setRoute?: (path: Point[]) => void;
  clearRoute?: () => void;
  ready?: boolean;
};

type Segment = {
  a: Point;
  b: Point;
  len: number;
  duration: number;
  vertical: boolean;
  transfer: 'stairs' | 'lift' | null;
};

const TOUR_SPEED = 2.35;

const CSS = `
body.embed #ui { display: none !important; }
body.embed #app canvas { cursor: default; }
body.embed { background: #081d16; }
#gr-route.gr-deck .gr-top { display: none; }
#gr-route {
  position: fixed;
  inset: 0;
  z-index: 40;
  pointer-events: none;
  font-family: 'Inter', -apple-system, 'Helvetica Neue', sans-serif;
  color: #f3eee3;
}
#gr-route .gr-top {
  position: absolute;
  top: clamp(14px, 2.4vw, 28px);
  left: clamp(14px, 2.4vw, 28px);
  max-width: min(420px, calc(100vw - 32px));
  padding: 16px 18px;
  pointer-events: auto;
  border: 1px solid rgba(243, 238, 227, 0.16);
  border-radius: 16px;
  background: rgba(8, 30, 23, 0.68);
  backdrop-filter: blur(16px) saturate(1.15);
  -webkit-backdrop-filter: blur(16px) saturate(1.15);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.28);
}
#gr-route .gr-kicker {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 7px;
  color: rgba(243, 238, 227, 0.48);
  font-size: 8px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}
#gr-route .gr-kicker i { width: 22px; height: 1px; background: #d9a441; display: inline-block; }
#gr-route h1 {
  margin: 0 0 6px;
  color: #f3eee3;
  font-family: 'Fraunces', Georgia, serif;
  font-size: clamp(21px, 2.2vw, 29px);
  font-weight: 400;
  line-height: 1.06;
  letter-spacing: -0.02em;
}
#gr-route .gr-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 13px;
  margin: 0;
  color: rgba(243, 238, 227, 0.52);
  font-size: 9px;
}
#gr-route .gr-meta span { display: inline-flex; align-items: center; gap: 4px; }
#gr-route .gr-meta b { color: #f3eee3; font-weight: 600; }
#gr-route .gr-live {
  display: none;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(243, 238, 227, 0.12);
  color: rgba(243, 238, 227, 0.75);
  font-size: 10px;
}
#gr-route.has-plan .gr-live { display: flex; }
#gr-route .gr-live .dot {
  width: 6px; height: 6px; border-radius: 50%; background: #d9a441;
  box-shadow: 0 0 0 4px rgba(217,164,65,.14);
  flex: 0 0 auto;
}
#gr-route .gr-live strong { font-weight: 600; color: #f3eee3; }
#gr-route .gr-live small { margin-left: auto; color: rgba(243,238,227,.42); font-size: 8px; white-space: nowrap; }
#gr-route .gr-levels {
  display: flex;
  gap: 3px;
  margin-top: 12px;
  padding: 3px;
  border: 1px solid rgba(243,238,227,.14);
  border-radius: 999px;
  background: rgba(243,238,227,.05);
  width: fit-content;
}
#gr-route .gr-level-btn {
  padding: 5px 10px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: rgba(243,238,227,.55);
  font-family: inherit;
  font-size: 8px;
  font-weight: 650;
  letter-spacing: .06em;
  text-transform: uppercase;
  cursor: pointer;
}
#gr-route .gr-level-btn:hover { color: #f3eee3; }
#gr-route .gr-level-btn.is-active { background: #d9a441; color: #10382c; }
#gr-route .gr-level-btn span { font-size: 9px; }
#gr-route .gr-stop-level {
  display: inline-flex;
  align-items: center;
  padding: 0 4px;
  border-radius: 999px;
  background: rgba(217,164,65,.18);
  color: #d9a441;
  font-size: 7px;
  font-weight: 700;
  line-height: 1.5;
}
#gr-route .gr-stop.is-active .gr-stop-level { background: rgba(16,56,44,.12); color: #10382c; }
#gr-route .gr-map {
  position: absolute;
  top: clamp(16px, 2.4vw, 28px);
  right: clamp(16px, 2.4vw, 28px);
  width: clamp(220px, 20vw, 300px);
  padding: 11px;
  border: 1px solid rgba(243, 238, 227, 0.17);
  border-radius: 16px;
  background: rgba(8, 30, 23, 0.8);
  backdrop-filter: blur(16px) saturate(1.1);
  -webkit-backdrop-filter: blur(16px) saturate(1.1);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  pointer-events: none;
  opacity: 0;
  transform: translateY(-6px);
  transition: opacity .35s ease, transform .35s ease;
}
#gr-route.has-plan .gr-map { opacity: 1; transform: none; }
#gr-route .gr-map-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 0 2px;
}
#gr-route .gr-map-head span {
  color: rgba(243, 238, 227, 0.46);
  font-size: 7.5px;
  font-weight: 650;
  letter-spacing: 0.17em;
  text-transform: uppercase;
}
#gr-route .gr-map-head b {
  color: #d9a441;
  font-size: 8px;
  font-weight: 650;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
#gr-route .gr-map svg {
  display: block;
  width: 100%;
  height: auto;
  margin-top: 7px;
  border-radius: 9px;
  background: #f3eee3;
  overflow: hidden;
}
#gr-route .gr-map-route { fill: none; stroke: #c0603c; stroke-opacity: .34; stroke-width: .21; stroke-linecap: round; stroke-linejoin: round; }
#gr-route .gr-map-walked { fill: none; stroke: #c0603c; stroke-width: .34; stroke-linecap: round; stroke-linejoin: round; }
#gr-route .gr-map-stops circle { fill: #c0603c; fill-opacity: .82; stroke: #fbf8f0; stroke-width: .07; }
#gr-route .gr-map-halo { fill: #10382c; fill-opacity: .16; animation: grMapPulse 2.4s ease-out infinite; }
#gr-route .gr-map-dot { fill: #10382c; stroke: #f3eee3; stroke-width: .12; }
#gr-route .gr-map-dir { fill: #f3eee3; }
@keyframes grMapPulse { 0%, 100% { fill-opacity: .1; } 50% { fill-opacity: .34; } }
#gr-route .gr-map-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 2px 0;
  color: rgba(243, 238, 227, 0.6);
  font-size: 8px;
  letter-spacing: .02em;
  white-space: nowrap;
}
#gr-route .gr-map-foot i {
  flex: 1;
  height: 2px;
  border-radius: 999px;
  background: rgba(243, 238, 227, .14);
  overflow: hidden;
}
#gr-route .gr-map-foot b {
  display: block;
  width: 0;
  height: 100%;
  border-radius: inherit;
  background: #d9a441;
  transition: width .18s linear;
}
#gr-route .gr-map-foot em { color: #f3eee3; font-style: normal; font-weight: 600; }
#gr-route .gr-rail-wrap {
  position: absolute;
  left: clamp(12px, 2vw, 24px);
  right: clamp(12px, 2vw, 24px);
  bottom: clamp(12px, 2vw, 24px);
  display: flex;
  align-items: stretch;
  gap: 8px;
  pointer-events: auto;
}
#gr-route .gr-play {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 5px;
  width: 78px;
  border: 1px solid rgba(243, 238, 227, 0.2);
  border-radius: 15px;
  background: rgba(8, 30, 23, 0.78);
  backdrop-filter: blur(14px);
  color: #f3eee3;
  padding: 9px 8px;
  cursor: pointer;
  font-size: 8px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transition: background .2s, color .2s;
}
#gr-route .gr-play:hover { background: #d9a441; color: #10382c; }
#gr-route .gr-play svg { width: 17px; height: 17px; }
#gr-route .gr-rail {
  flex: 1;
  display: flex;
  gap: 5px;
  min-width: 0;
  overflow-x: auto;
  padding: 7px;
  border: 1px solid rgba(243, 238, 227, 0.15);
  border-radius: 15px;
  background: rgba(8, 30, 23, 0.72);
  backdrop-filter: blur(16px) saturate(1.1);
  -webkit-backdrop-filter: blur(16px) saturate(1.1);
  scrollbar-width: thin;
  scrollbar-color: rgba(243,238,227,.25) transparent;
}
#gr-route .gr-stop {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 10px 7px 7px;
  border: 1px solid rgba(243, 238, 227, 0.12);
  border-radius: 10px;
  background: rgba(243, 238, 227, 0.045);
  color: #f3eee3;
  text-align: left;
  cursor: pointer;
  transition: background .2s, border-color .2s, color .2s;
}
#gr-route .gr-stop:hover { border-color: rgba(217,164,65,.55); background: rgba(217,164,65,.12); }
#gr-route .gr-stop.is-active { background: #f3eee3; border-color: #f3eee3; color: #10382c; }
#gr-route .gr-stop-num {
  display: grid; place-items: center;
  width: 22px; height: 22px; border-radius: 50%;
  background: rgba(243, 238, 227, 0.12);
  font-size: 8px; font-weight: 700;
}
#gr-route .gr-stop.is-active .gr-stop-num { background: #10382c; color: #f3eee3; }
#gr-route .gr-stop-name { display: block; font-size: 9.5px; font-weight: 600; line-height: 1.25; white-space: nowrap; }
#gr-route .gr-stop-items { display: block; color: rgba(243,238,227,.45); font-size: 7.5px; white-space: nowrap; }
#gr-route .gr-stop.is-active .gr-stop-items { color: rgba(16,56,44,.55); }
#gr-route .gr-empty {
  display: flex; align-items: center; gap: 6px;
  padding: 12px 14px; color: rgba(243,238,227,.5); font-size: 9px;
}
@media (max-width: 760px) {
  #gr-route.gr-deck .gr-map { display: none; }
  #gr-route.gr-deck .gr-rail-wrap { left: 8px; right: 8px; bottom: 8px; }
  #gr-route .gr-top {
    top: 10px;
    left: 10px;
    padding: 10px 12px 9px;
    max-width: calc(100vw - 20px);
    border-radius: 13px;
  }
  #gr-route .gr-kicker { margin-bottom: 5px; }
  #gr-route h1 { display: none; }
  #gr-route .gr-meta { gap: 4px 10px; font-size: 8px; }
  #gr-route .gr-levels { margin-top: 8px; }
  #gr-route .gr-live { font-size: 9px; margin-top: 8px; padding-top: 8px; }
  #gr-route .gr-map {
    top: auto;
    bottom: 104px;
    right: 10px;
    width: 132px;
    padding: 7px;
    border-radius: 12px;
  }
  #gr-route .gr-map-head span { display: none; }
  #gr-route .gr-map-head { justify-content: flex-end; }
  #gr-route .gr-map-foot { font-size: 7px; gap: 5px; }
  #gr-route .gr-play { width: 60px; font-size: 0; }
  #gr-route .gr-play svg { width: 18px; height: 18px; }
  #gr-route .gr-rail-wrap { gap: 5px; }
  #gr-route .gr-stop { padding: 6px 8px 6px 6px; }
  #gr-route .gr-stop-name { font-size: 8.5px; }
}
`;

const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m8 5 11 7-11 7V5Z"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M8 5v14M16 5v14"/></svg>';
const ICON_CUBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z"/><path d="M3 7l9 5 9-5M12 22V12"/></svg>';

function mapSvg(level: number, first: boolean, plan: string): string {
  return `<g data-mini-level-group="${level}"${first ? '' : ' style="display:none"'}>
    ${plan}
    <path class="gr-map-route" id="gr-map-route-${level}" d=""/>
    <path class="gr-map-walked" id="gr-map-walked-${level}" d=""/>
    <g class="gr-map-stops" id="gr-map-stops-${level}"></g>
    <g class="gr-map-you" id="gr-map-you-${level}" transform="translate(0 0)">
      <circle class="gr-map-halo" r="1.15"/>
      <circle class="gr-map-dot" r=".58"/>
      <path class="gr-map-dir" d="M0 -1.05 L.34 -.18 L0 -.4 L-.34 -.18 Z"/>
    </g>
  </g>`;
}

export function mountTwinRoute() {
  if (document.getElementById('gr-route')) return;

  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const compiled = activeStore();
  const bundle = compiled.bundle;
  const levelIds = compiled.levels.map((row) => row.id);
  const firstLevel = levelIds[0] ?? 0;
  const levelMeta = (level: number) => compiled.levels.find((row) => row.id === level) ?? compiled.levels[0];
  const levelShort = (level: number) => levelMeta(level)?.short ?? (level === 0 ? 'Ground' : 'Upper floor');
  const levelPlan = (level: number) => {
    if (bundle.id === 'meridian-market') {
      return { view: level === 1 ? MAP_VIEWS.mezz : MAP_VIEWS.ground, svg: floorPlanForLevel(level) };
    }
    const map = bundleTwinMap(compiled, level);
    return { view: map.view, svg: map.svg };
  };
  const levelButtons = levelIds.map((level) =>
    `<button class="gr-level-btn ${level === firstLevel ? 'is-active' : ''}" data-level="${level}" type="button">${escapeHtml(levelShort(level))}${level > 0 ? ' <span>↑</span>' : ''}</button>`,
  ).join('');
  const levelGroups = levelIds.map((level) => {
    const plan = levelPlan(level);
    return mapSvg(level, level === firstLevel, plan.svg);
  }).join('');

  const host = document.createElement('div');
  host.id = 'gr-route';
  if (new URLSearchParams(location.search).get('deck') === '1') host.classList.add('gr-deck');
  host.innerHTML = `
    <div class="gr-top">
      <p class="gr-kicker"><i></i> ${bundle.id === 'meridian-market' ? 'The 3D twin' : 'The 3D preview'} · route</p>
      <h1 id="gr-title">${escapeHtml(bundle.name)}</h1>
      <p class="gr-meta" id="gr-meta">Waiting for a route from the planner…</p>
      <div class="gr-levels" id="gr-levels" role="group" aria-label="Sales floor">
        ${levelButtons}
      </div>
      <div class="gr-live">
        <span class="dot"></span>
        <span id="gr-live-text">Click a stop to stand there</span>
        <small id="gr-live-meta"></small>
      </div>
    </div>
    <div class="gr-map" id="gr-map" aria-label="Floor plan minimap">
      <div class="gr-map-head"><span>Floor plan</span><b id="gr-map-level">${escapeHtml(levelShort(firstLevel))}</b></div>
      <svg id="gr-map-svg" viewBox="${levelPlan(firstLevel).view}" role="img" aria-label="Minimap of the current floor with the walked route">
        ${levelGroups}
      </svg>
      <div class="gr-map-foot"><span id="gr-map-status">At the entrance</span><i><b id="gr-map-progress"></b></i></div>
    </div>
    <div class="gr-rail-wrap">
      <button class="gr-play" id="gr-play" aria-label="Walk the route">${ICON_PLAY}<span>Walk</span></button>
      <div class="gr-rail" id="gr-rail">
        <div class="gr-empty">${ICON_CUBE} A route will appear here.</div>
      </div>
    </div>
  `;
  document.body.appendChild(host);

  const titleEl = document.getElementById('gr-title')!;
  const metaEl = document.getElementById('gr-meta')!;
  const rail = document.getElementById('gr-rail')!;
  const play = document.getElementById('gr-play') as HTMLButtonElement;
  const liveText = document.getElementById('gr-live-text')!;
  const liveMeta = document.getElementById('gr-live-meta')!;
  const levelsEl = document.getElementById('gr-levels')!;
  const mapSvgEl = document.querySelector<SVGSVGElement>('#gr-map-svg')!;
  const mapLevelEl = document.getElementById('gr-map-level')!;
  const mapStatusEl = document.getElementById('gr-map-status')!;
  const mapProgressEl = document.getElementById('gr-map-progress')!;
  const mapRouteEls = levelIds.map((level) => document.querySelector<SVGPathElement>(`#gr-map-route-${level}`)!);
  const mapWalkedEls = levelIds.map((level) => document.querySelector<SVGPathElement>(`#gr-map-walked-${level}`)!);
  const mapYouEls = levelIds.map((level) => document.querySelector<SVGGElement>(`#gr-map-you-${level}`)!);
  const mapGroupEls = levelIds.map((level) => document.querySelector<SVGGElement>(`[data-mini-level-group="${level}"]`)!);
  const mapStopEls = levelIds.map((level) => document.querySelector<SVGGElement>(`#gr-map-stops-${level}`)!);

  let plan: TwinPlan | null = null;
  let signature = '';
  let active = -1;
  let path: Point[] = [];
  let segments: Segment[] = [];
  let vertexByStop: number[] = [];
  let stopAtVertex = new Map<number, number>();
  let cumulative: number[] = [];
  let totalDistance = 0;
  let autoStarted = false;
  let running = false;
  let finished = false;
  let hold = 0;
  let segIndex = 0;
  let segTravel = 0;
  let heading = 0;
  let viewX = 0;
  let viewZ = 0;
  let viewLevel = 0;
  let baseY = 0;
  let walked = 0;
  let lastFrame = performance.now();
  let lastMini = 0;
  let lastLive = 0;
  let autoTimer = 0;

  const mm = () => (window as any).__MM as TwinApi | undefined;
  let pending: number | null = null;
  let retry = 0;
  let pendingFocus: { x: number; z: number; level: number } | null = null;
  let focusRetry = 0;

  const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
  const round = (n: number) => Math.round(n);
  const yawTo = (dx: number, dz: number) => (Math.hypot(dx, dz) > 0.001 ? Math.atan2(-dx, -dz) : heading);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  function dForLevel(level: number, seg = -1, t = 0): string {
    let out = '';
    let drawing = false;
    const last = seg < 0 ? path.length - 1 : Math.min(seg, path.length - 1);
    for (let i = 0; i <= last; i++) {
      const p = path[i];
      if (p.level !== level) {
        drawing = false;
        continue;
      }
      out += `${drawing ? 'L' : 'M'}${p.x.toFixed(2)} ${p.z.toFixed(2)}`;
      drawing = true;
    }
    if (seg >= 0 && seg < path.length - 1) {
      const a = path[seg];
      const b = path[seg + 1];
      if (a.level === level && b.level === level) {
        out += `L${lerp(a.x, b.x, t).toFixed(2)} ${lerp(a.z, b.z, t).toFixed(2)}`;
      }
    }
    return out;
  }

  function setMiniLevel(level: number) {
    viewLevel = level;
    mapSvgEl.setAttribute('viewBox', levelPlan(level).view);
    mapGroupEls.forEach((el, index) => {
      if (el) el.style.display = levelIds[index] === level ? '' : 'none';
    });
    mapLevelEl.textContent = levelShort(level);
  }

  function setLevelActive(level: number) {
    levelsEl.querySelectorAll<HTMLElement>('[data-level]').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.level) === level);
    });
  }

  function paintMini(force = false) {
    if (!plan) return;
    const now = performance.now();
    if (!force && now - lastMini < 70) return;
    lastMini = now;
    setMiniLevel(viewLevel);
    const currentSeg = running || !finished ? segIndex : -1;
    mapWalkedEls.forEach((el, level) => {
      if (!el) return;
      el.setAttribute('d', dForLevel(level, currentSeg, segTravel));
    });
    mapYouEls.forEach((el, level) => {
      if (!el) return;
      const angle = (Math.atan2(Math.sin(heading), -Math.cos(heading)) * 180) / Math.PI;
      el.setAttribute('transform', `translate(${viewX.toFixed(2)} ${viewZ.toFixed(2)}) rotate(${angle.toFixed(1)})`);
      el.style.display = level === viewLevel ? '' : 'none';
    });
    const remaining = Math.max(0, totalDistance - walked);
    mapStatusEl.innerHTML = finished
      ? 'At the till · <em>done</em>'
      : running
        ? `<em>${round(remaining)} m</em> to go`
        : active >= 0
          ? `<em>${round(remaining)} m</em> left`
          : `<em>${round(totalDistance)} m</em> route`;
    const pct = totalDistance ? Math.min(100, (walked / totalDistance) * 100) : 0;
    mapProgressEl.style.width = `${pct.toFixed(1)}%`;
  }

  function renderRail() {
    if (!plan) return;
    if (!plan.stops.length) {
      rail.innerHTML = `<div class="gr-empty">${ICON_CUBE} Route complete · head to the till</div>`;
      return;
    }
    if (active < 0) {
      rail.innerHTML = plan.stops
        .map(
          (stop, index) => `<button class="gr-stop" data-stop-index="${index}">
            <span class="gr-stop-num">${stop.number}</span>
            <span><span class="gr-stop-name">${escapeHtml(stop.short)}${stop.level ? ' <span class="gr-stop-level">↑</span>' : ''}</span><span class="gr-stop-items">${stop.items} ${stop.items === 1 ? 'item' : 'items'}</span></span>
          </button>`,
        )
        .join('');
      return;
    }
    rail.querySelectorAll<HTMLElement>('[data-stop-index]').forEach((chip) => {
      chip.classList.toggle('is-active', Number(chip.dataset.stopIndex) === active);
    });
  }

  function scrollChip(index: number) {
    const chip = rail.querySelector<HTMLElement>(`[data-stop-index="${index}"]`);
    chip?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  function nextStopFrom(vertex: number): number | null {
    let best: number | null = null;
    for (const [at, index] of stopAtVertex) {
      if (at >= vertex && (best === null || index < best)) best = index;
    }
    return best;
  }

  function transferName(segment: Segment): string {
    if (segment.transfer === 'lift') return 'Taking the lift';
    if (segment.transfer === 'stairs') return 'Taking the stairs';
    return 'Changing floor';
  }

  function updateLive(force = false) {
    if (!plan) return;
    const now = performance.now();
    if (!force && now - lastLive < 180) return;
    lastLive = now;
    const remaining = Math.max(0, totalDistance - walked);
    if (finished) {
      liveText.innerHTML = `<strong>At the till</strong> · ${escapeHtml(plan.checkout?.short ?? 'checkout')}`;
      liveMeta.textContent = 'Route complete';
      return;
    }
    const segment = segments[segIndex];
    if (running && segment?.vertical && segTravel > 0.05) {
      liveText.innerHTML = `<strong>${transferName(segment)}</strong> · ${segTravel < 0.5 ? 'to the mezzanine' : 'one more turn'}`;
      liveMeta.textContent = `${round(remaining)} m left`;
      return;
    }
    const nextIndex = nextStopFrom(segIndex + (segTravel > 0.02 ? 1 : 0));
    if (hold > 0 && active >= 0) {
      const stop = plan.stops[active];
      liveText.innerHTML = `<strong>${escapeHtml(stop.short)}</strong> · ${stop.items} ${stop.items === 1 ? 'item' : 'items'}`;
      liveMeta.textContent = `${active + 1} / ${plan.stops.length}${stop.level ? ` · ${levelShort(stop.level).toLowerCase()}` : ''}`;
      return;
    }
    if (nextIndex !== null) {
      const stop = plan.stops[nextIndex];
      liveText.innerHTML = running
        ? `<strong>Walking to ${escapeHtml(stop.short)}</strong>`
        : `<strong>${escapeHtml(stop.short)}</strong> · press walk to continue`;
      liveMeta.textContent = `${round(remaining)} m · ${nextIndex + 1} / ${plan.stops.length}`;
      return;
    }
    liveText.innerHTML = `<strong>${escapeHtml(plan.checkout?.short ?? 'The till')}</strong> · the group meets here`;
    liveMeta.textContent = `${round(remaining)} m left`;
  }

  function setPlayLabel() {
    play.innerHTML = running ? `${ICON_PAUSE}<span>Pause</span>` : `${ICON_PLAY}<span>${finished ? 'Again' : 'Walk'}</span>`;
    play.setAttribute('aria-label', running ? 'Pause the walkthrough' : finished ? 'Walk the route again from the entrance' : 'Walk the route from the entrance');
  }

  function applyPose(speed: number) {
    const api = mm();
    if (!api?.walkPose) return;
    api.walkPose(viewX, viewZ, heading, 0.015, baseY);
    api.walkSpeed?.(speed);
    paintMini();
    updateLive();
  }

  function setFromSegment() {
    if (!path.length) return;
    const atEnd = segIndex >= segments.length;
    if (atEnd) {
      const end = plan?.checkout ?? path[path.length - 1];
      viewX = end.x;
      viewZ = end.z;
      viewLevel = end.level ?? 0;
      baseY = levelElevation(viewLevel);
      return;
    }
    const segment = segments[segIndex];
    const t = clamp01(segTravel);
    viewX = lerp(segment.a.x, segment.b.x, t);
    viewZ = lerp(segment.a.z, segment.b.z, t);
    baseY = levelElevation(segment.a.level) + (levelElevation(segment.b.level) - levelElevation(segment.a.level)) * t;
    viewLevel = segment.vertical
      ? (t < 0.5 ? segment.a.level : segment.b.level)
      : segment.a.level;
  }

  function completed() {
    running = false;
    finished = true;
    hold = 0;
    segIndex = segments.length;
    segTravel = 0;
    walked = totalDistance;
    setFromSegment();
    mm()?.walkSpeed?.(0);
    setPlayLabel();
    active = plan?.stops.length ? plan.stops.length - 1 : -1;
    renderRail();
    setLevelActive(viewLevel);
    paintMini(true);
    updateLive(true);
  }

  function arrive(vertex: number) {
    const index = stopAtVertex.get(vertex);
    if (index !== undefined) {
      active = index;
      hold = 1.5;
      renderRail();
      scrollChip(index);
      paintMini(true);
      updateLive(true);
    }
    if (vertex >= path.length - 1) completed();
  }

  function advance(dt: number) {
    if (!path.length) return;
    if (finished) return;
    if (hold > 0) {
      hold -= dt;
      mm()?.walkSpeed?.(0);
      if (hold > 0) return;
      hold = 0;
    }
    if (segIndex >= segments.length) {
      completed();
      return;
    }
    const segment = segments[segIndex];
    segTravel += dt / segment.duration;
    const t = clamp01(segTravel);
    const target = yawTo(segment.b.x - segment.a.x, segment.b.z - segment.a.z);
    let delta = target - heading;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    heading += delta * Math.min(1, dt * 6.5);
    walked = (cumulative[segIndex] ?? 0) + segment.len * t;
    setFromSegment();
    applyPose(TOUR_SPEED * (segment.vertical ? 0.7 : 1));
    setLevelActive(viewLevel);
    if (segTravel >= 1) {
      segIndex++;
      segTravel = 0;
      walked = cumulative[segIndex] ?? walked;
      arrive(segIndex);
      setFromSegment();
      if (!finished) applyPose(TOUR_SPEED);
    }
  }

  function startTour(fromStart = false) {
    if (!plan || !segments.length) return;
    if (finished || fromStart) {
      segIndex = 0;
      segTravel = 0;
      walked = 0;
      hold = 0;
      finished = false;
      active = -1;
      const first = path[0];
      const next = path[1] ?? first;
      heading = yawTo(next.x - first.x, next.z - first.z);
      setFromSegment();
    }
    running = true;
    setPlayLabel();
    renderRail();
    paintMini(true);
    updateLive(true);
    applyPose(TOUR_SPEED);
  }

  function pauseTour() {
    running = false;
    mm()?.walkSpeed?.(0);
    setPlayLabel();
    updateLive(true);
    paintMini(true);
  }

  function placeAtStop(index: number) {
    if (!plan) return;
    const stop = plan.stops[index];
    if (!stop) return;
    const api = mm();
    if (!api?.teleport) {
      pending = index;
      window.clearTimeout(retry);
      retry = window.setTimeout(() => {
        const next = pending;
        pending = null;
        if (next !== null) placeAtStop(next);
      }, 500);
      return;
    }
    running = false;
    finished = false;
    hold = 0;
    api.endWalk?.(stop.level);
    const vertex = vertexByStop[index] ?? 0;
    segIndex = vertex;
    segTravel = 0;
    walked = cumulative[vertex] ?? 0;
    viewX = stop.x;
    viewZ = stop.z;
    viewLevel = stop.level;
    baseY = levelElevation(stop.level);
    const next = plan.stops[index + 1] ?? plan.checkout ?? stop;
    heading = yawTo(next.x - stop.x, next.z - stop.z);
    api.teleport(stop.x, stop.z, heading, 0.015, stop.level);
    api.walkSpeed?.(0);
    active = index;
    setLevelActive(stop.level);
    renderRail();
    scrollChip(index);
    paintMini(true);
    updateLive(true);
    setPlayLabel();
    host.classList.add('has-plan');
  }

  function focusEntry() {
    if (!plan || !path.length) return;
    const first = path[0];
    const next = path[1] ?? first;
    const api = mm();
    running = false;
    finished = false;
    hold = 0;
    segIndex = 0;
    segTravel = 0;
    walked = 0;
    active = -1;
    viewX = first.x;
    viewZ = first.z;
    viewLevel = first.level;
    baseY = levelElevation(first.level);
    heading = yawTo(next.x - first.x, next.z - first.z);
    api?.endWalk?.(first.level);
    api?.teleport?.(first.x, first.z, heading, 0.012, first.level);
    api?.walkSpeed?.(0);
    setLevelActive(first.level);
    renderRail();
    paintMini(true);
    updateLive(true);
    setPlayLabel();
    host.classList.add('has-plan');
  }

  /** Stand the camera at the shopper's live anchor without restarting the tour. */
  function standAt(point: { x: number; z: number; level: number }) {
    const api = mm();
    if (!api?.teleport) {
      pendingFocus = point;
      window.clearTimeout(focusRetry);
      focusRetry = window.setTimeout(() => {
        const next = pendingFocus;
        pendingFocus = null;
        if (next) standAt(next);
      }, 400);
      return;
    }
    pendingFocus = null;
    running = false;
    finished = false;
    hold = 0;
    viewX = point.x;
    viewZ = point.z;
    viewLevel = point.level;
    baseY = levelElevation(point.level);
    let nearest = 0;
    let best = Infinity;
    path.forEach((vertex, index) => {
      if (vertex.level !== point.level) return;
      const distance = Math.hypot(vertex.x - point.x, vertex.z - point.z);
      if (distance < best) {
        best = distance;
        nearest = index;
      }
    });
    segIndex = nearest;
    segTravel = 0;
    walked = cumulative[nearest] ?? 0;
    const next = path[nearest + 1] ?? path[nearest] ?? { x: point.x, z: point.z, level: point.level };
    heading = yawTo(next.x - point.x, next.z - point.z);
    api.endWalk?.(point.level);
    api.teleport(point.x, point.z, heading, 0.012, point.level);
    api.walkSpeed?.(0);
    active = -1;
    setLevelActive(point.level);
    renderRail();
    paintMini(true);
    updateLive(true);
    setPlayLabel();
    host.classList.add('has-plan');
  }

  function goToLevel(level: number) {
    if (!plan) return;
    running = false;
    mm()?.walkSpeed?.(0);
    const index = plan.stops.findIndex((stop) => stop.level === level);
    if (index >= 0) {
      placeAtStop(index);
      return;
    }
    const portal = portals().find((row) => row.toLevel === level || row.fromLevel === level) ?? portals()[0];
    const at = portal ? (portal.toLevel === level ? portal.upper : portal.lower) : { x: 0, z: 0 };
    const api = mm();
    viewX = at.x;
    viewZ = at.z;
    viewLevel = level;
    baseY = levelElevation(level);
    api?.endWalk?.(level);
    api?.teleport?.(at.x, at.z, level > 0 ? Math.PI : 0, 0.01, level);
    active = -1;
    setLevelActive(level);
    renderRail();
    paintMini(true);
    liveText.innerHTML = `<strong>${escapeHtml(levelShort(level))}</strong> · take the lift or stairs`;
    liveMeta.textContent = '';
    setPlayLabel();
  }

  function buildSegments(next: TwinPlan) {
    path = next.path.length > 1
      ? next.path.map((p) => ({ x: p.x, z: p.z, level: p.level ?? 0 }))
      : [
          { x: next.entry.x, z: next.entry.z, level: next.entry.level ?? 0 },
          ...next.stops.map((s) => ({ x: s.x, z: s.z, level: s.level ?? 0 })),
          ...(next.checkout ? [{ x: next.checkout.x, z: next.checkout.z, level: next.checkout.level ?? 0 }] : []),
        ];
    segments = [];
    cumulative = [0];
    let sum = 0;
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1];
      const b = path[i];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      const vertical = a.level !== b.level;
      let transfer: Segment['transfer'] = null;
      if (vertical) {
        const portal = portals().find((row) => {
          const lower = Math.hypot(row.lower.x - a.x, row.lower.z - a.z) < 0.8 && Math.hypot(row.upper.x - b.x, row.upper.z - b.z) < 0.8;
          const upper = Math.hypot(row.upper.x - a.x, row.upper.z - a.z) < 0.8 && Math.hypot(row.lower.x - b.x, row.lower.z - b.z) < 0.8;
          return lower || upper;
        });
        transfer = portal?.kind ?? null;
      }
      const duration = vertical
        ? (transfer === 'lift' ? 2.8 : 2.2)
        : Math.max(0.18, len / TOUR_SPEED);
      segments.push({ a, b, len, duration, vertical, transfer });
      sum += vertical ? 0 : len;
      cumulative.push(sum);
    }
    totalDistance = sum || next.distance || 0;
    vertexByStop = next.stops.map((stop) => {
      let best = 0;
      let bestDistance = Infinity;
      path.forEach((point, index) => {
        if (point.level !== stop.level) return;
        const distance = Math.hypot(point.x - stop.x, point.z - stop.z);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      return best;
    });
    stopAtVertex = new Map();
    vertexByStop.forEach((vertex, index) => {
      if (!stopAtVertex.has(vertex)) stopAtVertex.set(vertex, index);
    });
    const start = path[0] ?? { x: next.entry.x, z: next.entry.z, level: next.entry.level };
    viewX = start.x;
    viewZ = start.z;
    viewLevel = start.level ?? 0;
    baseY = levelElevation(viewLevel);
    heading = yawTo((path[1]?.x ?? start.x) - start.x, (path[1]?.z ?? start.z) - start.z);
  }

  function paintStaticMap() {
    if (!plan) return;
    mapRouteEls.forEach((el, level) => {
      if (el) el.setAttribute('d', dForLevel(level));
    });
    mapStopEls.forEach((el, level) => {
      if (!el) return;
      el.innerHTML = plan!.stops
        .filter((stop) => (stop.level ?? 0) === level)
        .map((stop) => `<circle cx="${stop.x.toFixed(2)}" cy="${stop.z.toFixed(2)}" r=".33"/>`)
        .join('');
    });
  }

  function setPlan(next: TwinPlan) {
    let checksum = 0;
    for (const point of next.path) {
      checksum = (checksum * 31 + Math.round(point.x * 100) + Math.round(point.z * 100) * 7 + (point.level ?? 0) * 101) | 0;
    }
    const sig = [
      next.title,
      next.stops.map((stop) => stop.id).join(','),
      next.path.length,
      next.path[0]?.x,
      next.path[0]?.z,
      next.live ? 'live' : 'tour',
      checksum,
    ].join('|');
    if (sig === signature) return;
    signature = sig;
    plan = next;
    autoStarted = false;
    active = -1;
    running = false;
    finished = false;
    hold = 0;
    segIndex = 0;
    segTravel = 0;
    walked = 0;
    titleEl.textContent = next.title || 'The route';
    const levelCount = next.levels?.length ?? new Set(next.stops.map((stop) => stop.level)).size;
    metaEl.innerHTML = `<span>${next.stops.length} stops</span><span>${Math.round(next.distance)} m</span><span>${Math.max(1, Math.round(next.duration / 60))} min</span><span>${escapeHtml(next.profile)}</span>${levelCount > 1 ? `<span>${levelCount} levels</span>` : ''}`;
    buildSegments(next);
    paintStaticMap();
    mm()?.setRoute?.(path);
    host.classList.add('has-plan');
    rail.onclick = (event) => {
      const chip = (event.target as Element).closest<HTMLElement>('[data-stop-index]');
      if (!chip) return;
      autoStarted = true;
      window.clearTimeout(autoTimer);
      pauseTour();
      placeAtStop(Number(chip.dataset.stopIndex));
    };
    renderRail();
    if (next.live && next.focus) standAt(next.focus);
    else focusEntry();
    window.clearTimeout(autoTimer);
    // A live cockpit update stands at the shopper's anchor and waits. The
    // initial route preview tours itself unless the caller asks it not to.
    if (next.live || next.auto === false) {
      setPlayLabel();
      return;
    }
    autoTimer = window.setTimeout(() => {
      if (!plan || autoStarted || signature !== sig) return;
      autoStarted = true;
      startTour(true);
    }, 1200);
  }

  function frame(now: number) {
    const dt = Math.min(1, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    if (plan && running) advance(dt);
    else if (plan && hold > 0) {
      hold -= dt;
      if (hold <= 0) {
        hold = 0;
        applyPose(TOUR_SPEED);
      }
    }
    window.requestAnimationFrame(frame);
  }

  window.addEventListener('message', (event) => {
    const data = event.data as { type?: string; plan?: TwinPlan } | null;
    if (data?.type === 'groceryrun:plan' && data.plan) setPlan(data.plan);
  });

  play.addEventListener('click', () => {
    if (!plan) return;
    autoStarted = true;
    window.clearTimeout(autoTimer);
    if (running) {
      pauseTour();
      return;
    }
    startTour(finished);
  });
  levelsEl.addEventListener('click', (event) => {
    const btn = (event.target as Element).closest<HTMLElement>('[data-level]');
    if (!btn) return;
    autoStarted = true;
    window.clearTimeout(autoTimer);
    pauseTour();
    goToLevel(Number(btn.dataset.level));
  });

  setPlayLabel();
  window.requestAnimationFrame(frame);
  // main.ts posts groceryrun:twin-ready once the scene is actually walkable.
}

function escapeHtml(value: string) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
