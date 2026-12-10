import './app/app.css';
import { INVENTORY } from './engine/inventory';
import { PROFILES, solveRoute } from './engine/solver';
import { STOP_BY_ID } from './engine/stops';
import type { RouteProfileId } from './engine/types';
import { describeLeg } from './app/directions';
import {
  openLostDialog, openMoveDialog, openSkipDialog, openSwapDialog, openVoiceDialog, closeDialogs,
  openDialog,
} from './app/dialogs';
import { closeTwinOverlay, openTwinOverlay } from './app/twin';
import {
  createPlan, currentIndex, currentStop, cycleShopperPace, doneAtCurrent, ensureShoppers, finishRun,
  isAtCheckout, listForPreview, moveItem, openGroup, parseCurrent, reanchor, refreshGroup, SAMPLES,
  savePrefs, S, setProfile, setVoice, skipItem, startShop, swapItem, takeCart, toggleItem,
  toggleShopperCart, checkoutStop, type SkippedReason,
} from './app/store';
import { homePreviewHtml, screenView, topbar } from './app/views';
import { esc, icon, plural, preciseDuration } from './app/ui';
import { primeVoice, speak, speechAvailable, stopSpeaking } from './app/voice';

const view = document.getElementById('view')!;
const topbarEl = document.getElementById('topbar')!;
const toastEl = document.getElementById('toast')!;
const overlayRoot = document.getElementById('overlay-root')!;

let toastTimer = 0;
let lastScreen: string | null = null;
let previewTimer = 0;

function toast(message: string, ms = 3400) {
  if (!toastEl) return;
  toastEl.innerHTML = `<span class="toast-mark">${icon('spark', 15)}</span><span>${esc(message)}</span>`;
  toastEl.classList.add('is-on');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('is-on'), ms);
}

function render() {
  topbarEl.innerHTML = topbar(S.screen);
  const changed = lastScreen !== S.screen;
  view.innerHTML = screenView[S.screen]();
  document.body.dataset.screen = S.screen;
  if (changed) {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    lastScreen = S.screen;
  }
}

function refreshListUI() {
  const parsed = listForPreview(S.rawList);
  const count = document.getElementById('list-count');
  if (count) count.textContent = parsed.items.length ? String(parsed.items.length) : '—';
  const preview = document.getElementById('list-preview');
  if (preview) preview.innerHTML = homePreviewHtml(S.rawList);
}

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

async function withVeil<T>(note: string, fn: () => T): Promise<T> {
  const veil = document.getElementById('veil');
  const noteEl = document.getElementById('veil-note');
  if (!veil || !noteEl) return fn();
  noteEl.textContent = note;
  veil.hidden = false;
  requestAnimationFrame(() => veil.classList.add('is-on'));
  await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  const started = performance.now();
  let value!: T;
  try {
    value = fn();
  } finally {
    const left = Math.max(0, 460 - (performance.now() - started));
    if (left) await wait(left);
    veil.classList.remove('is-on');
    window.setTimeout(() => {
      veil.hidden = true;
    }, 240);
  }
  return value;
}

function updateProfileUI() {
  if (S.screen !== 'plan') return;
  const ids: RouteProfileId[] = ['quickest', 'gentlest', 'bagging'];
  const durations = ids.map((id) => S.plans[id]?.duration ?? 0);
  const max = Math.max(...durations, 1);
  document.querySelectorAll<HTMLElement>('.profile-tabs [data-profile]').forEach((button) => {
    const id = button.dataset.profile as RouteProfileId;
    const plan = S.plans[id];
    const small = button.querySelector('small');
    if (small) {
      small.textContent = plan ? preciseDuration(plan.duration) : '—';
    }
  });
  document.querySelectorAll<HTMLElement>('.compare-row[data-profile]').forEach((row) => {
    const id = row.dataset.profile as RouteProfileId;
    const plan = S.plans[id];
    const value = row.querySelector('.compare-value');
    if (value) value.textContent = plan ? preciseDuration(plan.duration) : '—';
    const bar = row.querySelector<HTMLElement>('.compare-bar i');
    if (bar) bar.style.width = plan ? `${Math.max(8, Math.round((plan.duration / max) * 100))}%` : '0%';
  });
}

function warmProfiles() {
  const ids: RouteProfileId[] = (['quickest', 'gentlest', 'bagging'] as RouteProfileId[]).filter(
    (id) => !S.plans[id],
  );
  if (!ids.length) return;
  const step = () => {
    if (S.screen !== 'plan' || !S.items.length || S.startedAt) return;
    const id = ids.shift();
    if (!id) return;
    try {
      S.plans = { ...S.plans, [id]: createProfilePlan(id) };
      updateProfileUI();
    } catch {
      return;
    }
    if (ids.length) window.setTimeout(step, 90);
  };
  window.setTimeout(step, 160);
}

function createProfilePlan(id: RouteProfileId) {
  return solveRoute(S.items, id);
}

function shopSpeech(): string | null {
  const plan = S.plan;
  if (!plan) return null;
  if (!S.entryDone && plan.cartStop) {
    return `First, take a ${plan.cartStop.id === 'baskets' ? 'basket' : 'cart'}. ${plan.cartStop.shelf ?? ''}. Then we'll start the run.`;
  }
  const stop = currentStop();
  if (stop) {
    const index = currentIndex();
    const offset = plan.cartStop ? 1 : 0;
    const leg = plan.legs[offset + index] ?? null;
    const direction = leg ? describeLeg(leg) : '';
    const itemText = plural(stop.items.filter((item) => !S.doneItems.has(item.key)).length, 'item');
    return `Stop ${S.doneStops.length + 1}. ${stop.short}. ${direction} ${itemText} to find.`;
  }
  if (isAtCheckout()) {
    const lane = checkoutStop();
    return `That's everything. Head to ${lane.name} and check out. The queue is about ${Math.round((lane.serviceWait ?? 60) / 60)} minutes.`;
  }
  return null;
}

function announce() {
  if (!S.voiceOn) return;
  const text = shopSpeech();
  if (text) speak(text);
}

function requirePlan(): boolean {
  if (!S.plan) {
    toast('Add a list first — then we can plan the run.');
    return false;
  }
  return true;
}

async function planFromList() {
  const raw = S.rawList.trim();
  if (!raw) {
    toast('Write a few items first.');
    document.getElementById('list-input')?.focus();
    return;
  }
  const parsed = listForPreview(raw);
  if (!parsed.items.length) {
    toast('We could not place any of those lines yet. Pick a suggestion or add a simpler line.');
    return;
  }
  const profile = S.profile;
  await withVeil(`Placing ${plural(parsed.items.length, 'item')} across the store`, () => {
    createPlan(raw, profile);
  });
  if (S.unresolved.length) {
    toast(`${plural(S.unresolved.length, 'line')} left off — add a match from the list screen.`, 4200);
  }
  render();
  warmProfiles();
}

async function handleProfile(id: RouteProfileId) {
  if (id === S.profile) return;
  if (!S.startedAt && S.plans[id]) {
    S.profile = id;
    S.plan = S.plans[id]!;
    render();
    return;
  }
  if (!requirePlan()) return;
  await withVeil(`Weighing the ${PROFILES[id].label.toLowerCase()} profile`, () => setProfile(id));
  render();
  updateProfileUI();
}

async function handleOpenGroup() {
  if (!S.items.length) {
    toast('A list first — then we can split it.');
    return;
  }
  await withVeil('Balancing three shoppers', () => openGroup());
  render();
}

async function handleReplan(action: () => void, message: string) {
  action();
  closeDialogs();
  render();
  toast(message);
  announce();
}

function handleAction(action: string, el: HTMLElement) {
  const key = el.dataset.key ?? '';
  const profile = el.dataset.profile as RouteProfileId | undefined;

  switch (action) {
    case 'home':
      S.screen = 'home';
      stopSpeaking();
      render();
      refreshListUI();
      return;
    case 'nav-plan':
      if (!S.plan) {
        toast('No route yet.');
        return;
      }
      S.screen = 'plan';
      stopSpeaking();
      render();
      return;
    case 'plan':
      if (!S.plan) return;
      S.screen = 'plan';
      render();
      return;
    case 'sample': {
      const index = Number(el.dataset.sample ?? -1);
      const sample = SAMPLES[index];
      if (!sample) return;
      S.rawList = sample.list;
      savePrefs();
      render();
      return;
    }
    case 'resolve': {
      const raw = el.dataset.raw ?? '';
      const item = el.dataset.item ?? '';
      if (!raw || !item) return;
      S.overrides[raw] = item;
      S.ignored = S.ignored.filter((row) => row !== raw);
      parseCurrent();
      refreshListUI();
      return;
    }
    case 'ignore-unresolved': {
      const raw = el.dataset.raw ?? '';
      if (raw && !S.ignored.includes(raw)) S.ignored.push(raw);
      refreshListUI();
      return;
    }
    case 'start-shop':
    case 'resume-shop':
    case 'resume-or-start':
      if (!requirePlan()) return;
      startShop();
      render();
      announce();
      return;
    case 'pause-run':
      S.screen = 'plan';
      stopSpeaking();
      render();
      toast('Run paused. Everything is where you left it.');
      return;
    case 'profile':
      if (profile) void handleProfile(profile);
      return;
    case 'open-group':
      void handleOpenGroup();
      return;
    case 'confirm-group':
      closeDialogs();
      void handleOpenGroup();
      return;
    case 'toggle-cart': {
      const id = el.dataset.shopper ?? '';
      if (!id) return;
      toggleShopperCart(id);
      render();
      return;
    }
    case 'cycle-pace': {
      const id = el.dataset.shopper ?? '';
      if (!id) return;
      cycleShopperPace(id);
      render();
      return;
    }
    case 'open-twin': {
      if (S.screen === 'group' && S.group?.shoppers.length) {
        openTwinOverlay(S.group.shoppers[0].plan, `${S.group.shoppers[0].profile.name}'s route`);
        return;
      }
      openTwinOverlay(S.plan, S.startedAt ? 'The rest of your route' : 'The route, in three dimensions');
      return;
    }
    case 'open-twin-plan': {
      const id = el.dataset.shopper ?? '';
      const shopper = S.group?.shoppers.find((row) => row.profile.id === id);
      if (shopper) openTwinOverlay(shopper.plan, `${shopper.profile.name}'s route`);
      else openTwinOverlay(S.plan, 'The route in three dimensions');
      return;
    }
    case 'take-cart':
      takeCart();
      render();
      toast('Cart in hand. First stop is up.');
      announce();
      return;
    case 'toggle-item':
      if (!key) return;
      toggleItem(key);
      render();
      return;
    case 'done-stop':
      doneAtCurrent();
      render();
      if (isAtCheckout()) {
        toast('That is the whole list — head to the checkout.');
        announce();
      } else {
        announce();
      }
      return;
    case 'finish-run':
      finishRun();
      stopSpeaking();
      render();
      if (S.voiceOn) speak("That's the shop. Nicely done.");
      return;
    case 'lost':
      openLostDialog();
      return;
    case 'reanchor': {
      const stopId = el.dataset.stop ?? '';
      if (!stopId) return;
      reanchor(stopId);
      const label = STOP_BY_ID.get(stopId)?.short ?? 'there';
      closeDialogs();
      render();
      toast(`Re-anchored at ${label}. Route updated.`);
      announce();
      return;
    }
    case 'swap-prompt':
      if (key) openSwapDialog(key);
      return;
    case 'choose-swap': {
      const itemId = el.dataset.item ?? '';
      const def = INVENTORY.find((row) => row.id === itemId);
      if (!def) return;
      swapItem(key, def);
      closeDialogs();
      render();
      toast(`Swapped for ${def.name}. Route updated.`);
      announce();
      return;
    }
    case 'move-prompt':
      if (key) openMoveDialog(key);
      return;
    case 'choose-move': {
      const stopId = el.dataset.stop ?? '';
      if (!stopId) return;
      const next = moveItem(key, stopId);
      if (!next) return;
      const label = STOP_BY_ID.get(stopId)?.short ?? 'its new shelf';
      closeDialogs();
      render();
      toast(`${next.def.name} pinned to ${label}. Route updated.`);
      announce();
      return;
    }
    case 'skip-prompt':
      if (key) openSkipDialog(key);
      return;
    case 'skip-item': {
      const reason: SkippedReason = el.dataset.reason === 'unavailable' ? 'unavailable' : 'skipped';
      const item = skipItem(key, reason);
      if (!item) return;
      closeDialogs();
      render();
      toast(`${item.def.name} skipped. Route re-solved.`);
      announce();
      return;
    }
    case 'voice':
      if (!speechAvailable()) {
        toast('No voice is available in this browser. The text instructions still work.');
        return;
      }
      if (S.voiceOn) {
        setVoice(false);
        stopSpeaking();
        render();
        toast('Voice guidance off.');
      } else {
        openVoiceDialog();
      }
      return;
    case 'voice-enable':
      primeVoice();
      setVoice(true);
      closeDialogs();
      render();
      announce();
      toast('Voice guidance on. Tap the mic to turn it off.');
      return;
    case 'speak-stop': {
      if (!speechAvailable()) {
        toast('No voice is available in this browser.');
        return;
      }
      primeVoice();
      const text = shopSpeech();
      if (text) speak(text);
      return;
    }
    case 'start-over': {
      createPlan(S.rawList, S.profile);
      render();
      toast('A fresh route is ready.');
      return;
    }
    case 'open-group-intro':
      openDialog(
        `<div class="dialog-head"><p class="kicker"><span class="rule"></span> Split the run</p><h2>Three shoppers.<br><em>One finish line.</em></h2><p class="dialog-lede">The list is divided by weight, pace and favourites. Everyone gets a fair share.</p></div><div class="dialog-actions"><button class="btn ghost" data-close>Keep it solo</button><button class="btn primary" data-action="open-group">Plan the group run ${icon('arrow', 15)}</button></div>`,
      );
      return;
    default:
      return;
  }
}

document.addEventListener('click', (event) => {
  const close = (event.target as HTMLElement).closest<HTMLElement>('[data-close]');
  if (close) {
    event.preventDefault();
    closeDialogs();
    return;
  }
  const target = (event.target as HTMLElement).closest<HTMLElement>('[data-action]');
  if (!target) return;
  event.preventDefault();
  handleAction(target.dataset.action ?? '', target);
});

document.addEventListener('submit', (event) => {
  const form = event.target as HTMLFormElement;
  if (form.dataset.form !== 'list') return;
  event.preventDefault();
  void planFromList();
});

document.addEventListener('input', (event) => {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement;
  if (target.id !== 'list-input') return;
  S.rawList = target.value;
  savePrefs();
  const parsed = listForPreview(S.rawList);
  const count = document.getElementById('list-count');
  if (count) count.textContent = parsed.items.length ? String(parsed.items.length) : '—';
  window.clearTimeout(previewTimer);
  previewTimer = window.setTimeout(() => {
    const preview = document.getElementById('list-preview');
    if (preview) preview.innerHTML = homePreviewHtml(S.rawList);
  }, 130);
});

document.addEventListener('click', (event) => {
  const marker = (event.target as Element).closest?.('[data-map-stop]');
  if (!marker) return;
  const id = (marker as HTMLElement).dataset.mapStop;
  if (!id) return;
  const row = document.getElementById(`stop-${id}`);
  if (!row) {
    toast('That stop is not in the current phase. Follow the next instruction on the left.');
    return;
  }
  row.scrollIntoView({ behavior: 'smooth', block: 'center' });
  row.classList.add('is-flash');
  window.setTimeout(() => row.classList.remove('is-flash'), 1500);
});

document.addEventListener('keydown', (event) => {
  if ((event.key === 'Enter' || event.key === ' ') && (document.activeElement as Element)?.matches?.('.map-stop')) {
    event.preventDefault();
    (document.activeElement as Element).dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
  if (event.key === 'Escape') {
    closeDialogs();
    closeTwinOverlay();
  }
});

function buildVeil() {
  const veil = document.createElement('div');
  veil.id = 'veil';
  veil.className = 'veil';
  veil.hidden = true;
  veil.innerHTML = `
    <div class="veil-card">
      <span class="veil-mark">${icon('route', 26)}</span>
      <p class="kicker">Walking Meridian Market</p>
      <h2>Finding the calmest<br>way round.</h2>
      <div class="veil-route" aria-hidden="true">
        <svg viewBox="0 0 260 74">
          <path d="M6 62h60a14 14 0 0 0 14-14V26a12 12 0 0 1 12-12h52a12 12 0 0 0 12-12" fill="none" stroke="#d9a441" stroke-width="1.4" stroke-dasharray="4 5"/>
          <path d="M156 2h36a12 12 0 0 1 12 12v24a14 14 0 0 0 14 14h36" fill="none" stroke="#c0603c" stroke-width="1.4" stroke-dasharray="4 5"/>
          <circle cx="6" cy="62" r="4" fill="#10382c"/>
          <circle cx="254" cy="52" r="4" fill="#10382c"/>
        </svg>
      </div>
      <p class="veil-note" id="veil-note">Weighing distance, turns and the cold chain…</p>
      <div class="veil-dots"><i></i><i></i><i></i></div>
    </div>`;
  document.body.appendChild(veil);
}

function boot() {
  if (!S.rawList) {
    // The demo is more inviting with a list already on the page, but we keep
    // the field editable and do not silently plan anything.
    S.rawList = '';
  }
  buildVeil();
  ensureShoppers();
  topbarEl.innerHTML = topbar(S.screen);
  render();
  // Warm the landing preview's images / fonts after the first paint.
  window.setTimeout(() => {
    if (S.screen === 'home') document.body.classList.add('is-ready');
  }, 40);
}

boot();

// Re-exported for quick console tinkering; the demo stays inspectable.
(window as unknown as { __GR?: unknown }).__GR = {
  state: S,
  plan: () => S.plan,
  group: () => S.group,
  replan: () => refreshGroup(),
};
