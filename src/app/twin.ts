import type { RoutePlan, RouteProfileId } from '../engine/types';
import { PROFILES } from '../engine/solver';
import { activeStore } from '../engine/store-bundle';
import {
  SAMPLES, S, checkoutStop, createPlan, currentIndex, currentStop, doneAtCurrent, finishRun,
  initialStopCount, isAtCheckout, openGroup, progress, savePrefs, startShop, takeCart,
  toggleItem,
} from './store';
import { openLostDialog, openMoveDialog, openSkipDialog, openSwapDialog } from './dialogs';
import { describeLeg } from './directions';
import { compactDuration, dist, duration, esc, icon, pct, plural } from './ui';

let currentOverlay: HTMLElement | null = null;
let deckEl: HTMLElement | null = null;
let iframeEl: HTMLIFrameElement | null = null;
let deckMode: TwinMode = 'list';
let deckPlan: RoutePlan | null = null;
let deckTitle = '';
let followState = true;
let sentPayload = '';
let handlers: TwinHandlers = {};

type TwinMode = 'list' | 'plan' | 'shop' | 'preview';

type TwinHandlers = {
  onRefresh?: () => void;
  onAnnounce?: () => void;
  onToast?: (message: string, ms?: number) => void;
};

type TwinOptions = TwinHandlers & {
  mode?: TwinMode;
};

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
  /** Where the shopper is standing when a live plan is sent. */
  focus?: { x: number; z: number; level: number };
  live?: boolean;
  auto?: boolean;
};

export function openTwinOverlay(plan: RoutePlan | null, title = 'The route, in three dimensions', options: TwinOptions = {}) {
  const compiled = activeStore();
  const bundle = compiled.bundle;
  const isMeridian = bundle.id === 'meridian-market';
  if (currentOverlay) closeTwinOverlay();

  handlers = { onRefresh: options.onRefresh, onAnnounce: options.onAnnounce, onToast: options.onToast };
  followState = options.mode !== 'preview';
  deckTitle = title;
  deckPlan = plan;
  deckMode = options.mode ?? (S.startedAt ? 'shop' : S.plan ? 'plan' : 'list');
  if (deckMode !== 'preview' && deckMode !== 'list') {
    deckMode = S.startedAt ? 'shop' : S.plan ? 'plan' : 'list';
  }
  if (deckMode === 'shop' && !S.plan) deckMode = S.plan ? 'shop' : 'list';
  if (!followState) deckMode = 'preview';
  const decked = deckMode !== 'preview';

  const base = import.meta.env.BASE_URL || '/';
  const overlay = document.createElement('div');
  overlay.className = 'twin-overlay';
  overlay.dataset.mode = deckMode;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', `The 3D ${isMeridian ? 'twin' : 'preview'} of ${bundle.name} with your run`);
  const mode = isMeridian ? 'The 3D twin' : 'The 3D preview';
  const heading = deckMode === 'list' ? 'Plan a run in 3D' : deckMode === 'shop' ? 'The rest of your route' : title;
  overlay.innerHTML = `
    <div class="twin-bar">
      <div class="twin-title">
        <span class="twin-mark">${icon('cube', 18)}</span>
        <div>
          <p class="kicker">${mode} · ${esc(bundle.name)}</p>
          <h2 id="twin-heading">${esc(heading)}</h2>
        </div>
      </div>
      <div class="twin-meta">
        <div class="twin-metrics" id="twin-metrics">${deckMetrics()}</div>
        <button class="twin-close" data-twin-close aria-label="Close the 3D view">${icon('close', 18)} <span>Close</span></button>
      </div>
    </div>
    <div class="twin-frame-wrap">
      <div class="twin-loading"><span class="load-ring"></span><p>${isMeridian ? 'Opening the doors. Building the light.' : 'Raising the floor plan. Placing the shelves.'}</p></div>
      <iframe
        title="${esc(bundle.name)} 3D walkthrough"
        src="${base}twin.html?embed=1&quality=performance&store=${encodeURIComponent(bundle.id)}${decked ? '&deck=1' : ''}"
        allow="fullscreen"
        loading="eager"
      ></iframe>
      ${decked ? '<aside class="twin-deck" id="twin-deck" aria-label="Run controls"></aside>' : ''}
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

  iframeEl = overlay.querySelector('iframe');
  deckEl = overlay.querySelector<HTMLElement>('#twin-deck');
  if (deckEl) {
    deckEl.innerHTML = deckHtml();
    deckEl.addEventListener('click', onDeckClick);
    deckEl.addEventListener('submit', onDeckSubmit);
  }
  updateHeader();

  const iframe = iframeEl!;
  const markReady = () => overlay.querySelector('.twin-loading')?.classList.add('is-hidden');
  const push = (auto: boolean, live: boolean) => sendPlan(auto, live);
  const resend = () => {
    sentPayload = '';
    push(deckMode === 'plan', deckMode === 'shop');
  };

  iframe.addEventListener('load', () => {
    // The scene can take a few seconds to build; keep the loading card up
    // until the twin says it is walkable, then push the plan.
    resend();
    window.setTimeout(resend, 900);
    window.setTimeout(resend, 2600);
    window.setTimeout(markReady, 12000);
  });

  const onMessage = (event: MessageEvent) => {
    const data = event.data as { type?: string } | null;
    if (data?.type === 'groceryrun:twin-ready') {
      markReady();
      resend();
    }
  };
  window.addEventListener('message', onMessage);

  const onKey = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    // Let a swap/skip/lost dialog answer Escape first; the 3D view stays put.
    // Capture phase matters: a native <dialog> closes itself at the target
    // before the event bubbles back to document.
    if (document.querySelector('dialog.gr-dialog[open]')) return;
    closeTwinOverlay();
  };
  document.addEventListener('keydown', onKey, true);

  overlay.querySelector('[data-twin-close]')?.addEventListener('click', closeTwinOverlay);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeTwinOverlay();
  });

  function cleanup() {
    window.removeEventListener('message', onMessage);
    document.removeEventListener('keydown', onKey, true);
    if (deckEl) {
      deckEl.removeEventListener('click', onDeckClick);
      deckEl.removeEventListener('submit', onDeckSubmit);
    }
    overlay.remove();
    document.body.classList.remove('twin-open');
    currentOverlay = null;
    deckEl = null;
    iframeEl = null;
    deckPlan = null;
    handlers = {};
    sentPayload = '';
  }
  overlay.addEventListener('groceryrun:close', cleanup);
}

export function closeTwinOverlay() {
  if (!currentOverlay) return;
  currentOverlay.dispatchEvent(new Event('groceryrun:close'));
}

/** Rebuild the cockpit after the planner state changes. Called from render(). */
export function refreshTwinOverlay() {
  if (!currentOverlay || !deckEl || !followState) return;
  if (deckMode !== 'list') {
    deckMode = S.startedAt ? 'shop' : 'plan';
  }
  deckPlan = S.plan;
  deckEl.innerHTML = deckHtml();
  currentOverlay.dataset.mode = deckMode;
  updateHeader();
  sendPlan(deckMode === 'plan', deckMode === 'shop');
}

// ------------------------------------------------------------------ deck

function deckHtml(): string {
  if (deckMode === 'preview') return previewDeck();
  if (deckMode === 'list' || !S.plan) return listDeck();
  if (deckMode === 'shop') return shopDeck();
  return planDeck(S.plan);
}

function listDeck(): string {
  const plan = S.plan;
  const sampleButtons = SAMPLES.map(
    (sample, index) => `<button type="button" class="tw-sample" data-twin-action="sample" data-sample="${index}">${esc(sample.name)}</button>`,
  ).join('');
  return `
    <div class="tw-deck-head">
      <p class="tw-kicker"><i></i> The run · in 3D</p>
      <h3>What's for the week?</h3>
      <p class="tw-lede">Paste a list. GroceryRun solves the route and draws it across the floor behind this card.</p>
    </div>
    <form class="tw-form" data-twin-form="list" autocomplete="off">
      <label class="sr-only" for="tw-list">Grocery list</label>
      <textarea id="tw-list" class="tw-list-input" name="list" rows="5" placeholder="milk&#10;sourdough&#10;2 onions, garlic&#10;chicken for Sunday…">${esc(S.rawList)}</textarea>
      <div class="tw-samples"><span>Try</span>${sampleButtons}</div>
      <div class="tw-profiles" role="group" aria-label="Route profile">
        ${profileChips()}
      </div>
      <button class="tw-btn is-primary tw-wide" type="submit">Plan my run ${icon('arrow', 15)}</button>
      <p class="tw-error" id="tw-error" role="alert"></p>
      <p class="tw-fine">${icon('store', 12)} ${esc(activeStore().bundle.name)} · ${plan ? `${plural(plan.stops.length, 'stop')} planned` : 'No route yet'} · the full planner is one tap away.</p>
    </form>`;
}

function planDeck(plan: RoutePlan): string {
  const started = S.startedAt !== null;
  const profile = PROFILES[plan.profile] ?? PROFILES.quickest;
  return `
    <div class="tw-deck-head">
      <p class="tw-kicker"><i></i> Your run · ${esc(profile.label)}</p>
      <h3>${esc(duration(plan.duration))}, ${esc(dist(plan.distance))}.</h3>
      <p class="tw-lede">${plural(plan.items.length, 'item')} across ${plural(plan.stops.length, 'stop')}. ${esc(plan.why[0] ?? '')}</p>
    </div>
    <div class="tw-stats">
      <div><span>Stops</span><b>${plan.stops.length}</b></div>
      <div><span>Walk</span><b>${dist(plan.distance)}</b></div>
      <div><span>${plan.bagPlan.cart ? 'Cart' : 'Basket'}</span><b>${plan.bagPlan.cart ? '1' : plan.bagPlan.baskets}</b></div>
    </div>
    <p class="tw-bag">${icon('bag', 14)} ${esc(plan.bagPlan.summary)}</p>
    <button class="tw-btn is-primary tw-wide" data-twin-action="start">${started ? 'Resume shopping' : 'Start shopping'} ${icon('arrow', 15)}</button>
    <div class="tw-row">
      <button class="tw-btn" data-twin-action="full">${icon('list', 13)} Full plan</button>
      <button class="tw-btn" data-twin-action="group">${icon('users', 13)} Split with friends</button>
    </div>
    <p class="tw-fine">${icon('cube', 12)} The camera walks the route behind you. Use the stop rail or the floor map to stand anywhere.</p>`;
}

function shopDeck(): string {
  const plan = S.plan;
  if (!plan) return listDeck();
  const stop = currentStop();
  const index = currentIndex();
  const entry = !S.entryDone && Boolean(plan.cartStop);
  const checkout = !stop && isAtCheckout();
  const done = S.doneItems.size;
  const total = S.items.length;
  const progressPct = pct(progress());
  const head = `
    <div class="tw-progress">
      <span>${done} of ${total} picked</span>
      <i><b style="width:${progressPct}"></b></i>
    </div>`;

  if (entry) {
    const first = plan.stops[0];
    return `${head}
      <div class="tw-deck-head">
        <p class="tw-kicker"><i></i> Before the first aisle</p>
        <h3>Take a ${plan.cartStop?.id === 'baskets' ? 'basket' : 'cart'}.</h3>
        <p class="tw-lede">${esc(plan.cartStop?.shelf ?? 'By the doors')} · ${plan.cartStop?.id === 'baskets' ? 'A basket is enough for this list.' : 'The list is heavy enough to earn wheels.'}</p>
      </div>
      ${first ? `<p class="tw-shelf">${icon('pin', 12)} First stop: <strong>${esc(first.short)}</strong> — ${esc(first.shelf ?? '')}</p>` : ''}
      <button class="tw-btn is-primary tw-wide" data-twin-action="take-cart">Got it — start the run ${icon('arrow', 15)}</button>
      <div class="tw-row">
        <button class="tw-btn" data-twin-action="lost">${icon('compass', 13)} Where am I?</button>
        <button class="tw-btn" data-twin-action="full">${icon('list', 13)} Full planner</button>
      </div>`;
  }

  if (checkout) {
    const lane = checkoutStop();
    const bags = S.initialPlan?.bagPlan ?? plan.bagPlan;
    return `${head}
      <div class="tw-deck-head">
        <p class="tw-kicker"><i></i> Last stop</p>
        <h3>${esc(lane.short)}.</h3>
        <p class="tw-lede">${esc(lane.name)} · about ${Math.max(1, Math.round((lane.serviceWait ?? 60) / 60))} min in the queue.</p>
      </div>
      <div class="tw-stats">
        <div><span>Lane</span><b>${esc(lane.short.replace(/^Checkout · /, ''))}</b></div>
        <div><span>Queue</span><b>${Math.max(1, Math.round((lane.serviceWait ?? 60) / 60))} min</b></div>
        <div><span>Wheels</span><b>${bags.cart ? '1 cart' : plural(bags.baskets, 'basket')}</b></div>
      </div>
      <p class="tw-bag">${icon('check', 14)} ${plural(S.items.length, 'item')} handled · ${esc(bags.summary)}</p>
      <button class="tw-btn is-primary tw-wide" data-twin-action="finish">Check out — finish the run ${icon('flag', 15)}</button>
      <div class="tw-row">
        <button class="tw-btn" data-twin-action="full">${icon('list', 13)} Full planner</button>
        <button class="tw-btn" data-twin-action="lost">${icon('compass', 13)} Where am I?</button>
      </div>`;
  }

  if (!stop) {
    return `${head}
      <div class="tw-deck-head">
        <p class="tw-kicker"><i></i> Route complete</p>
        <h3>Head to the till.</h3>
        <p class="tw-lede">Everything on the list is handled. The checkout is the last line.</p>
      </div>
      <button class="tw-btn is-primary tw-wide" data-twin-action="finish">Finish the run ${icon('flag', 15)}</button>`;
  }

  const offset = plan.cartStop ? 1 : 0;
  const leg = plan.legs[offset + index] ?? null;
  const direction = leg ? describeLeg(leg) : 'It is only a few steps away.';
  const number = Math.min(initialStopCount(), S.doneStops.length + 1);
  const next = plan.stops[index + 1];
  return `${head}
    <div class="tw-deck-head">
      <p class="tw-kicker"><i></i> Stop ${number} of ${initialStopCount()} · ${esc(stop.zoneLabel)}</p>
      <h3>${esc(stop.short)}.</h3>
      <p class="tw-direction">${icon('compass', 12)} ${esc(direction)}</p>
      <p class="tw-shelf">${icon('pin', 12)} ${esc(stop.shelf ?? 'Ask a colleague — the shelf may have moved.')}</p>
    </div>
    <ul class="tw-items">
      ${stop.items.map(deckItem).join('')}
    </ul>
    <button class="tw-btn is-primary tw-wide" data-twin-action="done">Done here — next stop ${icon('arrow', 15)}</button>
    <div class="tw-row">
      <button class="tw-btn" data-twin-action="lost">${icon('compass', 13)} Where am I?</button>
      <button class="tw-btn" data-twin-action="full">${icon('list', 13)} Full planner</button>
    </div>
    ${next ? `<p class="tw-next">${icon('route', 12)} Next: <strong>${esc(next.short)}</strong> · ${plural(next.items.length, 'item')}</p>` : ''}`;
}

function previewDeck(): string {
  const plan = deckPlan;
  if (!plan) return '';
  const profile = PROFILES[plan.profile] ?? PROFILES.quickest;
  return `
    <div class="tw-deck-head">
      <p class="tw-kicker"><i></i> ${esc(deckTitle)}</p>
      <h3>${esc(duration(plan.duration))}, ${esc(dist(plan.distance))}.</h3>
      <p class="tw-lede">${plural(plan.items.length, 'item')} across ${plural(plan.stops.length, 'stop')} · ${esc(profile.label)}.</p>
    </div>
    <div class="tw-stats">
      <div><span>Stops</span><b>${plan.stops.length}</b></div>
      <div><span>Walk</span><b>${dist(plan.distance)}</b></div>
      <div><span>Levels</span><b>${plan.levels?.length ?? 1}</b></div>
    </div>
    <button class="tw-btn tw-wide" data-twin-action="full">${icon('list', 13)} Open the full plan</button>`;
}

function deckItem(item: RoutePlan['items'][number]): string {
  const done = S.doneItems.has(item.key);
  return `<li class="tw-item ${done ? 'is-done' : ''}">
    <button class="tw-check" data-twin-action="toggle" data-key="${esc(item.key)}" aria-pressed="${done}" aria-label="${done ? 'Unmark' : 'Mark'} ${esc(item.def.name)} as found">${done ? icon('check', 12) : ''}</button>
    <span class="tw-item-name">${item.qty > 1 ? `<b>${item.qty}×</b> ` : ''}${esc(item.def.name)}</span>
    ${done ? '' : `<span class="tw-item-tools">
      <button data-twin-action="swap" data-key="${esc(item.key)}">Swap</button>
      <button data-twin-action="skip" data-key="${esc(item.key)}">Skip</button>
    </span>`}
  </li>`;
}

function profileChips(): string {
  const ids: RouteProfileId[] = ['quickest', 'gentlest', 'bagging'];
  return ids
    .map((id) => `<button type="button" class="tw-profile ${S.profile === id ? 'is-active' : ''}" data-twin-action="profile" data-profile="${id}" aria-pressed="${S.profile === id}">${esc(PROFILES[id].label)}</button>`)
    .join('');
}

function deckMetrics(): string {
  if (followState && !S.plan) return '<span>Live floor</span><span>No route yet</span>';
  const plan = followState ? S.plan : deckPlan;
  if (!plan) return '<span>Live floor</span>';
  if (followState && deckMode === 'shop' && !S.current && isAtCheckout()) {
    const lane = checkoutStop();
    return `<span>At the till</span><span>${esc(lane.short.replace(/^Checkout · /, ''))}</span><span>${S.doneItems.size} of ${S.items.length} picked</span>`;
  }
  const levels = plan.levels?.length ?? 1;
  return `<span>${plural(plan.stops.length, 'stop')}</span><span>${dist(plan.distance)}</span><span>${compactDuration(plan.duration)}</span>${levels > 1 ? `<span>${levels} levels</span>` : ''}`;
}

function updateHeader() {
  if (!currentOverlay) return;
  const heading = currentOverlay.querySelector<HTMLElement>('#twin-heading');
  const metrics = currentOverlay.querySelector<HTMLElement>('#twin-metrics');
  if (heading && followState) {
    heading.textContent = deckMode === 'list'
      ? 'Plan a run in 3D'
      : deckMode === 'shop'
        ? (!S.current && isAtCheckout() ? 'At the till' : 'The rest of your route')
        : 'The route, in 3D';
  }
  if (metrics) metrics.innerHTML = deckMetrics();
}

// ------------------------------------------------------------------ actions

function onDeckClick(event: Event) {
  const target = (event.target as Element).closest<HTMLElement>('[data-twin-action]');
  if (!target) return;
  const action = target.dataset.twinAction ?? '';
  const key = target.dataset.key ?? '';
  switch (action) {
    case 'sample': {
      const sample = SAMPLES[Number(target.dataset.sample ?? -1)];
      if (!sample) return;
      const input = deckEl?.querySelector<HTMLTextAreaElement>('#tw-list');
      if (input) input.value = sample.list;
      S.rawList = sample.list;
      savePrefs();
      clearDeckError();
      return;
    }
    case 'profile': {
      const id = target.dataset.profile as RouteProfileId | undefined;
      if (!id || !(id in PROFILES)) return;
      S.profile = id;
      savePrefs();
      deckEl?.querySelectorAll<HTMLElement>('.tw-profile').forEach((chip) => {
        const active = chip.dataset.profile === id;
        chip.classList.toggle('is-active', active);
        chip.setAttribute('aria-pressed', String(active));
      });
      return;
    }
    case 'start':
      if (!S.plan) return;
      startShop();
      S.screen = 'shop';
      handlers.onRefresh?.();
      handlers.onAnnounce?.();
      return;
    case 'take-cart':
      takeCart();
      handlers.onRefresh?.();
      handlers.onAnnounce?.();
      return;
    case 'toggle':
      if (key) toggleItem(key);
      handlers.onRefresh?.();
      return;
    case 'done': {
      const finishing = currentStop();
      doneAtCurrent();
      handlers.onRefresh?.();
      handlers.onAnnounce?.();
      if (finishing && isAtCheckout()) handlers.onToast?.('That is the whole list — head to the checkout.');
      return;
    }
    case 'skip':
      if (key) openSkipDialog(key);
      return;
    case 'swap':
      if (key) openSwapDialog(key);
      return;
    case 'move':
      if (key) openMoveDialog(key);
      return;
    case 'lost':
      openLostDialog();
      return;
    case 'finish': {
      const done = handlers;
      finishRun();
      closeTwinOverlay();
      done.onRefresh?.();
      done.onAnnounce?.();
      return;
    }
    case 'full': {
      const done = handlers;
      S.screen = 'plan';
      closeTwinOverlay();
      done.onRefresh?.();
      return;
    }
    case 'group': {
      const group = openGroup();
      if (!group) {
        handlers.onToast?.('A list first — then we can split it.');
        return;
      }
      const done = handlers;
      closeTwinOverlay();
      done.onRefresh?.();
      return;
    }
    case 'close':
      closeTwinOverlay();
      return;
    default:
      return;
  }
}

function onDeckSubmit(event: Event) {
  const form = event.target as HTMLFormElement;
  if (form.dataset.twinForm !== 'list') return;
  event.preventDefault();
  const input = form.querySelector<HTMLTextAreaElement>('#tw-list');
  const raw = input?.value.trim() ?? '';
  if (!raw) {
    setDeckError('Write a few items first.');
    input?.focus();
    return;
  }
  const plan = createPlan(raw, S.profile);
  if (!plan) {
    setDeckError('We could not place any of those lines yet. Try a simpler line or a sample.');
    return;
  }
  deckMode = 'plan';
  deckPlan = plan;
  S.screen = 'plan';
  handlers.onRefresh?.();
  if (S.unresolved.length) {
    handlers.onToast?.(`${plural(S.unresolved.length, 'line')} left off — add a match from the full planner.`, 4200);
  }
}

function setDeckError(message: string) {
  const el = deckEl?.querySelector<HTMLElement>('#tw-error');
  if (el) el.textContent = message;
}

function clearDeckError() {
  setDeckError('');
}

// ------------------------------------------------------------------ bridge

function toTwinPlan(plan: RoutePlan, title: string, live: boolean, auto: boolean): TwinPlan {
  return {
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
    focus: S.anchor
      ? { x: S.anchor.point.x, z: S.anchor.point.z, level: S.anchor.level }
      : { x: plan.start.x, z: plan.start.z, level: plan.start.level ?? 0 },
    live,
    auto,
  };
}

function toCheckoutTwinPlan(plan: RoutePlan): TwinPlan {
  const start = S.anchor
    ? { x: S.anchor.point.x, z: S.anchor.point.z, level: S.anchor.level }
    : { x: plan.start.x, z: plan.start.z, level: plan.start.level ?? 0 };
  const till = { x: plan.checkout.x, z: plan.checkout.z, level: plan.checkout.level ?? 0 };
  const path = start.x === till.x && start.z === till.z && start.level === till.level ? [start] : [start, till];
  const distance = path.length > 1 ? Math.hypot(till.x - start.x, till.z - start.z) * 1.12 : 0;
  return {
    title: 'At the till',
    stops: [],
    checkout: { short: plan.checkout.short, name: plan.checkout.name, ...till },
    entry: {
      short: plan.start.short,
      name: plan.start.name,
      x: plan.start.x,
      z: plan.start.z,
      level: plan.start.level ?? 0,
    },
    path,
    distance,
    duration: plan.checkout.serviceWait ?? 60,
    profile: plan.profile,
    levels: [...new Set(path.map((point) => point.level))],
    focus: till,
    live: true,
    auto: false,
  };
}

function sendPlan(auto: boolean, live: boolean) {
  if (!iframeEl) return;
  const plan = followState ? S.plan : deckPlan;
  if (!plan || deckMode === 'list') return;
  if (deckMode === 'shop' && !S.plan) return;
  const title = deckMode === 'shop'
    ? (S.startedAt ? 'The rest of your route' : 'Your run, in 3D')
    : deckMode === 'plan'
      ? 'The route, in 3D'
      : deckTitle;
  const atTill = followState && deckMode === 'shop' && !S.current && isAtCheckout();
  const payload = atTill ? toCheckoutTwinPlan(plan) : toTwinPlan(plan, title, live, auto);
  const json = JSON.stringify(payload);
  if (json === sentPayload) return;
  sentPayload = json;
  iframeEl.contentWindow?.postMessage({ type: 'groceryrun:plan', plan: payload }, '*');
}
