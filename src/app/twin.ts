import type { RoutePlan } from '../engine/types';
import { activeStore } from '../engine/store-bundle';
import { esc, icon, dist, compactDuration } from './ui';

let currentOverlay: HTMLElement | null = null;

type TwinStop = {
  id: string;
  short: string;
  name: string;
  x: number;
  z: number;
  level: number;
  items: number;
  number: number;
};

type TwinPlan = {
  title: string;
  stops: TwinStop[];
  checkout: { short: string; name: string; x: number; z: number; level: number } | null;
  entry: { short: string; name: string; x: number; z: number; level: number };
  path: { x: number; z: number; level: number }[];
  distance: number;
  duration: number;
  profile: string;
  levels: number[];
};

export function openTwinOverlay(plan: RoutePlan | null, title = 'The route, in three dimensions') {
  const compiled = activeStore();
  const bundle = compiled.bundle;
  const isMeridian = bundle.id === 'meridian-market';
  if (currentOverlay) closeTwinOverlay();
  const payload: TwinPlan | null = plan
    ? {
        title,
        stops: plan.stops.map((stop, index) => ({
          id: stop.id,
          short: stop.short,
          name: stop.name,
          x: stop.x,
          z: stop.z,
          level: stop.level ?? 0,
          items: stop.items.length,
          number: index + 1,
        })),
        checkout: {
          short: plan.checkout.short,
          name: plan.checkout.name,
          x: plan.checkout.x,
          z: plan.checkout.z,
          level: plan.checkout.level ?? 0,
        },
        entry: {
          short: plan.start.short,
          name: plan.start.name,
          x: plan.start.x,
          z: plan.start.z,
          level: plan.start.level ?? 0,
        },
        path: plan.path.map((point) => ({ x: point.x, z: point.z, level: point.level ?? 0 })),
        distance: plan.distance,
        duration: plan.duration,
        profile: plan.profile,
        levels: plan.levels,
      }
    : null;

  const base = import.meta.env.BASE_URL || '/';
  const overlay = document.createElement('div');
  overlay.className = 'twin-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', `The 3D ${isMeridian ? 'twin' : 'preview'} of ${bundle.name} with your route`);
  const mode = isMeridian ? 'The 3D twin' : 'The 3D preview';
  const levelCount = bundle.levels.length;
  const heading = plan ? (window.innerWidth < 640 ? 'The route, in 3D' : title) : 'Walk the store';
  overlay.innerHTML = `
    <div class="twin-bar">
      <div class="twin-title">
        <span class="twin-mark">${icon('cube', 18)}</span>
        <div>
          <p class="kicker">${mode} · ${esc(bundle.name)}</p>
          <h2>${esc(heading)}</h2>
        </div>
      </div>
      <div class="twin-meta">
        ${plan ? `<span>${plan.stops.length} stops</span><span>${dist(plan.distance)}</span><span>${compactDuration(plan.duration)}</span>${levelCount > 1 ? `<span>${levelCount} levels</span>` : ''}` : '<span>No route loaded yet</span>'}
        <button class="twin-close" data-twin-close aria-label="Close the 3D view">${icon('close', 18)} <span>Close</span></button>
      </div>
    </div>
    <div class="twin-frame-wrap">
      <div class="twin-loading"><span class="load-ring"></span><p>${isMeridian ? 'Opening the doors. Building the light.' : 'Raising the floor plan. Placing the shelves.'}</p></div>
      <iframe
        title="${esc(bundle.name)} 3D walkthrough"
        src="${base}twin.html?embed=1&quality=performance&store=${encodeURIComponent(bundle.id)}"
        allow="fullscreen"
        loading="eager"
      ></iframe>
    </div>
    <div class="twin-foot">
      <span>${icon('info', 13)} ${isMeridian
        ? 'A guided walk from the entrance, with the route and floor plan following you.'
        : 'The authored floor, modelled from the same bundle the solver uses — route and plan follow you.'}</span>
      <a href="${base}twin.html?store=${encodeURIComponent(bundle.id)}" target="_blank" rel="noopener">${icon('cube', 13)} Open the full ${isMeridian ? 'walkthrough' : 'preview'}</a>
    </div>
  `;

  document.body.appendChild(overlay);
  document.body.classList.add('twin-open');
  requestAnimationFrame(() => overlay.classList.add('is-open'));
  currentOverlay = overlay;

  const iframe = overlay.querySelector('iframe')!;
  const markReady = () => overlay.querySelector('.twin-loading')?.classList.add('is-hidden');
  const send = () => {
    if (!payload) return;
    iframe.contentWindow?.postMessage({ type: 'groceryrun:plan', plan: payload }, '*');
  };

  iframe.addEventListener('load', () => {
    // The scene can take a few seconds to build; keep the loading card up
    // until the twin says it is walkable, then push the plan.
    send();
    window.setTimeout(send, 900);
    window.setTimeout(send, 2600);
    window.setTimeout(markReady, 12000);
  });

  const onMessage = (event: MessageEvent) => {
    const data = event.data as { type?: string } | null;
    if (data?.type === 'groceryrun:twin-ready') {
      markReady();
      send();
    }
  };
  window.addEventListener('message', onMessage);

  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') closeTwinOverlay();
  };
  document.addEventListener('keydown', onKey);

  overlay.querySelector('[data-twin-close]')?.addEventListener('click', closeTwinOverlay);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeTwinOverlay();
  });

  function cleanup() {
    window.removeEventListener('message', onMessage);
    document.removeEventListener('keydown', onKey);
    overlay.remove();
    document.body.classList.remove('twin-open');
    currentOverlay = null;
  }
  overlay.addEventListener('groceryrun:close', cleanup);
}

export function closeTwinOverlay() {
  if (!currentOverlay) return;
  currentOverlay.dispatchEvent(new Event('groceryrun:close'));
}
