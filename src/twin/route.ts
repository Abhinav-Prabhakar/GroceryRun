import { PORTALS } from '../engine/floors';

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

type TwinPlan = {
  title: string;
  stops: TwinPlanStop[];
  checkout: { short: string; name: string; x: number; z: number; level: number } | null;
  distance: number;
  duration: number;
  profile: string;
  levels: number[];
};

type TwinApi = {
  teleport: (x: number, z: number, yaw?: number, pitch?: number, level?: number) => void;
  ready?: boolean;
};

const CSS = `
body.embed #ui { display: none !important; }
body.embed #app canvas { cursor: default; }
body.embed { background: #081d16; }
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
}
#gr-route .gr-live strong { font-weight: 600; color: #f3eee3; }
#gr-route .gr-live small { margin-left: auto; color: rgba(243,238,227,.42); font-size: 8px; }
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
@media (max-width: 700px) {
  #gr-route .gr-top { padding: 12px 14px; max-width: calc(100vw - 24px); }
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

export function mountTwinRoute() {
  if (document.getElementById('gr-route')) return;

  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const host = document.createElement('div');
  host.id = 'gr-route';
  host.innerHTML = `
    <div class="gr-top">
      <p class="gr-kicker"><i></i> The 3D twin · route preview</p>
      <h1 id="gr-title">Meridian Market</h1>
      <p class="gr-meta" id="gr-meta">Waiting for a route from the planner…</p>
      <div class="gr-levels" id="gr-levels" role="group" aria-label="Sales floor">
        <button class="gr-level-btn is-active" data-level="0" type="button">Ground</button>
        <button class="gr-level-btn" data-level="1" type="button">Mezzanine <span>↑</span></button>
      </div>
      <div class="gr-live">
        <span class="dot"></span>
        <span id="gr-live-text">Click a stop to stand there</span>
        <small id="gr-live-meta"></small>
      </div>
    </div>
    <div class="gr-rail-wrap">
      <button class="gr-play" id="gr-play" aria-label="Play the route">${ICON_PLAY}<span>Play</span></button>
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

  let plan: TwinPlan | null = null;
  let active = -1;
  let timer = 0;

  const mm = () => (window as any).__MM as TwinApi | undefined;
  let pending: number | null = null;
  let retry = 0;

  function setLevelActive(level: number) {
    levelsEl.querySelectorAll<HTMLElement>('[data-level]').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.level) === level);
    });
  }

  function goToLevel(level: number) {
    if (!plan) return;
    const index = plan.stops.findIndex((stop) => stop.level === level);
    if (index >= 0) {
      focus(index);
      return;
    }
    const portal = PORTALS.find((row) => row.toLevel === level) ?? PORTALS[0];
    const at = level === portal.fromLevel ? portal.lower : portal.upper;
    mm()?.teleport?.(at.x, at.z, 0.05, 0, level);
    active = -1;
    setLevelActive(level);
    renderRail();
    liveText.innerHTML = `<strong>${level === 1 ? 'Mezzanine' : 'Ground floor'}</strong> · take the lift or stairs`;
    liveMeta.textContent = '';
  }

  function focus(index: number, scroll = true) {
    if (!plan || !plan.stops.length) return;
    if (!mm()?.teleport) {
      // The scene can still be building when the route arrives. Remember the
      // stop and stand there as soon as the twin is walkable.
      pending = index;
      window.clearTimeout(retry);
      retry = window.setTimeout(() => {
        const next = pending;
        pending = null;
        if (next !== null) focus(next, scroll);
      }, 500);
      return;
    }
    const nextIndex = (index + 1) % plan.stops.length;
    const stop = plan.stops[index];
    const next = plan.stops[nextIndex] ?? plan.checkout;
    const api = mm();
    if (api?.teleport) {
      const dx = next ? next.x - stop.x : 0;
      const dz = next ? next.z - stop.z : 0;
      const yaw = Math.hypot(dx, dz) > 0.35 ? Math.atan2(-dx, -dz) : 0;
      api.teleport(stop.x, stop.z, yaw, 0.015, stop.level);
    }
    active = index;
    setLevelActive(stop.level);
    renderRail();
    if (scroll) {
      const chip = rail.querySelector<HTMLElement>(`[data-stop-index="${index}"]`);
      chip?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    host.classList.add('has-plan');
    liveText.innerHTML = `<strong>${escapeHtml(stop.short)}</strong> · ${stop.items} ${stop.items === 1 ? 'item' : 'items'}`;
    liveMeta.textContent = `${index + 1} / ${plan.stops.length}${stop.level ? ' · mezzanine' : ''}`;
  }

  function renderRail() {
    if (!plan) return;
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

  function stopPlayback() {
    window.clearInterval(timer);
    timer = 0;
    play.innerHTML = `${ICON_PLAY}<span>Play</span>`;
    play.setAttribute('aria-label', 'Play the route');
  }

  function startPlayback() {
    if (!plan?.stops.length) return;
    if (timer) {
      stopPlayback();
      return;
    }
    play.innerHTML = `${ICON_PAUSE}<span>Pause</span>`;
    play.setAttribute('aria-label', 'Pause the route');
    if (active < 0) focus(0);
    timer = window.setInterval(() => {
      if (!plan) return;
      const next = active + 1;
      if (next >= plan.stops.length) {
        stopPlayback();
        return;
      }
      focus(next);
    }, 4600);
  }

  function setPlan(next: TwinPlan) {
    plan = next;
    active = -1;
    stopPlayback();
    titleEl.textContent = next.title || 'The route';
    const levelCount = next.levels?.length ?? (new Set(next.stops.map((stop) => stop.level)).size);
    metaEl.innerHTML = `<span>${next.stops.length} stops</span><span>${Math.round(next.distance)} m</span><span>${Math.max(1, Math.round(next.duration / 60))} min</span><span>${escapeHtml(next.profile)}</span>${levelCount > 1 ? '<span>2 levels</span>' : ''}`;
    host.classList.add('has-plan');
    liveText.textContent = 'Click a stop to stand there';
    liveMeta.textContent = '';
    setLevelActive(0);
    renderRail();
    rail.onclick = (event) => {
      const chip = (event.target as Element).closest<HTMLElement>('[data-stop-index]');
      if (!chip) return;
      stopPlayback();
      focus(Number(chip.dataset.stopIndex));
    };
    // Give the scene a beat, then stand the shopper at the first stop.
    window.setTimeout(() => focus(0), 900);
  }

  window.addEventListener('message', (event) => {
    const data = event.data as { type?: string; plan?: TwinPlan } | null;
    if (data?.type === 'groceryrun:plan' && data.plan) setPlan(data.plan);
  });

  play.addEventListener('click', startPlayback);
  levelsEl.addEventListener('click', (event) => {
    const btn = (event.target as Element).closest<HTMLElement>('[data-level]');
    if (!btn) return;
    stopPlayback();
    goToLevel(Number(btn.dataset.level));
  });
  // main.ts posts groceryrun:twin-ready once the scene is actually walkable.
}

function escapeHtml(value: string) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
