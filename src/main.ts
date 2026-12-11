import './app/app.css';
import { INVENTORY } from './engine/inventory';
import { PROFILES, solveRoute } from './engine/solver';
import { activeStore } from './engine/store-bundle';
import type { RouteProfileId } from './engine/types';
import { describeLeg } from './app/directions';
import {
  openLostDialog, openMoveDialog, openSkipDialog, openSwapDialog, openVoiceDialog, closeDialogs,
  openDialog, openHandoffDialog, openClaimDialog, openLeaveDialog, openRebalanceDialog, openDelayDialog,
} from './app/dialogs';
import { openTwinOverlay, refreshTwinOverlay } from './app/twin';
import { installPublishedStore } from './app/store-library';
import {
  createPlan, currentIndex, currentStop, cycleShopperPace, doneAtCurrent, ensureShoppers, finishRun,
  isAtCheckout, listForPreview, moveItem, openGroup, parseCurrent, reanchor, refreshGroup, SAMPLES,
  adoptGroupRun, advanceGroupShopper, beginJoinRoom, cancelJoinRoom, claimGroupItem, finishGroupRun, handoffGroupNext, briefKey, leaveGroupRun, rebalanceGroupRun, resumeGroupRun, savePrefs, S, setGroupAuto,
  setProfile, setPtt, setSyncStatus, setVoice, skipItem, startGroupRun, startShop, swapItem, takeCart,
  setGroupDelay,
  toggleItem, toggleShopperCart, checkoutStop, type SkippedReason,
} from './app/store';
import { groupRunSnapshot, runIsDone } from './app/group-run';
import { GroupRoomSync, normaliseSyncUrl, saveSyncUrl, savedSyncUrl } from './app/sync';
import { homePreviewHtml, screenView, topbar } from './app/views';
import { esc, icon, plural, preciseDuration } from './app/ui';
import { primeVoice, speak, speechAvailable, stopSpeaking } from './app/voice';
import { PTT_HELP, parseVoiceCommand, pttSupported, startPushToTalk, type PttSession, type VoiceIntent } from './app/ptt';

const view = document.getElementById('view')!;
const topbarEl = document.getElementById('topbar')!;
const toastEl = document.getElementById('toast')!;
const overlayRoot = document.getElementById('overlay-root')!;

let toastTimer = 0;
let lastScreen: string | null = null;
let previewTimer = 0;
let deferredInstall: { prompt: () => Promise<void>; userChoice?: Promise<{ outcome: string }> } | null = null;
let room: GroupRoomSync | null = null;
let roomUrl = '';
let groupAutoTimer = 0;

function openRoom(run = S.groupRun, kind: 'start' | 'snapshot' = 'snapshot', announce = true) {
  if (!run) return;
  const room = connectRoom(run.code);
  if (announce) room?.publish(groupRunSnapshot(run), kind);
}

function openRoomCode(code: string) {
  connectRoom(code);
}

let adoptingRoom = false;

function connectRoom(code: string): GroupRoomSync {
  const url = savedSyncUrl();
  if (room && room.room === code && roomUrl === url) return room;
  room?.close();
  roomUrl = url;
  setSyncStatus(url ? 'connecting' : 'local', url ? 'Cloud room' : 'This browser');
  room = new GroupRoomSync(code, url, {
    onRun: (incoming) => {
      const wasJoining = Boolean(S.joiningRoom);
      const needsBrief = Boolean(incoming.brief) && S.roomBriefKey !== briefKey(incoming.brief!);
      const apply = () => {
        const next = adoptGroupRun(incoming);
        if (!next) {
          toast('That room snapshot did not match this store. Ask the host for a fresh code.');
          return;
        }
        if (S.screen === 'group-live') render();
        if (wasJoining) toast(`Room ${next.code} loaded. The list and the split came with it.`, 4200);
      };
      if (needsBrief && !adoptingRoom) {
        adoptingRoom = true;
        void withVeil('The room is handing over the list', apply).finally(() => {
          adoptingRoom = false;
        });
      } else {
        apply();
      }
    },
    onStatus: (status, detail) => {
      setSyncStatus(status, detail);
      if (status === 'live' && S.groupRun) room?.publish(groupRunSnapshot(S.groupRun), 'snapshot');
      if (S.screen === 'group-live') render();
    },
    onHello: () => {
      if (S.groupRun && room) room.publish(groupRunSnapshot(S.groupRun), 'snapshot');
    },
  });
  return room;
}

function publishRun(kind: 'start' | 'snapshot' = 'snapshot') {
  if (S.groupRun && room) room.publish(groupRunSnapshot(S.groupRun), kind);
}

function groupShopperName(id: string): string {
  return S.group?.shoppers.find((row) => row.profile.id === id)?.profile.name ?? 'That shopper';
}

function stopGroupAuto() {
  window.clearInterval(groupAutoTimer);
  groupAutoTimer = 0;
}

function startGroupAuto() {
  stopGroupAuto();
  groupAutoTimer = window.setInterval(() => {
    if (!S.groupRun?.auto || S.screen !== 'group-live' || !S.group) {
      stopGroupAuto();
      return;
    }
    const group = S.group;
    const active = group.shoppers.filter((row) => {
      const status = S.groupRun?.live[row.profile.id]?.status;
      return status === 'shopping' || status === 'checkout';
    });
    if (!active.length) {
      stopGroupAuto();
      return;
    }
    for (const row of active) advanceGroupShopper(row.profile.id);
    publishRun();
    render();
    if (S.groupRun && runIsDone(S.groupRun, group)) {
      stopGroupAuto();
      toast('Everyone is in. The group run is complete.');
    }
  }, 1800);
}

function syncInstallButtons() {
  document.querySelectorAll<HTMLButtonElement>('.install-btn').forEach((button) => {
    button.hidden = !deferredInstall;
  });
}

function toast(message: string, ms = 3400) {
  if (!toastEl) return;
  toastEl.innerHTML = `<span class="toast-mark">${icon('spark', 15)}</span><span>${esc(message)}</span>`;
  toastEl.classList.add('is-on');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('is-on'), ms);
}

function render() {
  topbarEl.innerHTML = topbar(S.screen);
  syncInstallButtons();
  const changed = lastScreen !== S.screen;
  view.innerHTML = screenView[S.screen]();
  document.body.dataset.screen = S.screen;
  if (changed) {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    lastScreen = S.screen;
  }
  refreshTwinOverlay();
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
  primeVoice();
  const text = shopSpeech();
  if (text) speak(text);
}

let pttSession: PttSession | null = null;
let pttStartedAt = 0;

const PTT_HINT = '“Next stop” · “Repeat” · “Skip” · “Where am I?”';

function setPttVisual(state: 'idle' | 'listening') {
  document.querySelectorAll<HTMLElement>('[data-ptt]').forEach((button) => {
    button.classList.toggle('is-listening', state === 'listening');
    const strong = button.querySelector('.ptt-copy strong');
    const small = button.querySelector('.ptt-copy small');
    if (strong) strong.textContent = state === 'listening' ? 'Listening…' : 'Hold to talk';
    if (small) small.textContent = state === 'listening' ? 'Speak now, then let go' : PTT_HINT;
    button.setAttribute('aria-pressed', String(state === 'listening'));
  });
}

function firstOpenItem() {
  const stop = currentStop();
  const preferred = stop?.items.find((item) => !S.doneItems.has(item.key));
  return preferred ?? S.items.find((item) => !S.doneItems.has(item.key)) ?? null;
}

function executeVoiceIntent(intent: VoiceIntent, raw: string) {
  const plan = S.plan;
  if (!plan) {
    toast('There is no route open yet.');
    return;
  }
  switch (intent) {
    case 'next': {
      if (!S.entryDone && plan.cartStop) {
        takeCart();
        render();
        toast('Cart in hand.');
        speak('Cart in hand. First stop is up.');
        return;
      }
      if (isAtCheckout()) {
        finishRun();
        stopSpeaking();
        render();
        speak("That's the shop. Nicely done.");
        return;
      }
      if (currentStop()) {
        const nextStop = currentStop();
        doneAtCurrent();
        render();
        toast(`${nextStop?.short ?? 'Stop'} done. Route re-solved.`);
        announce();
      } else {
        toast('The route is complete. Head to the checkout.');
      }
      return;
    }
    case 'repeat': {
      const text = shopSpeech();
      if (text) speak(text);
      else toast('Nothing to read yet. Add a list or start the run.');
      return;
    }
    case 'lost':
      openLostDialog();
      speak('Find the nearest sign or shelf tag on screen, then tap it.');
      return;
    case 'skip': {
      const item = firstOpenItem();
      if (!item) {
        toast('Nothing left to skip.');
        return;
      }
      openSkipDialog(item.key);
      speak(`Leave the ${item.def.name} behind? Say yes to confirm.`);
      return;
    }
    case 'swap': {
      const item = firstOpenItem();
      if (!item) {
        toast('Nothing left to substitute.');
        return;
      }
      openSwapDialog(item.key);
      speak(`Here are substitutes for ${item.def.name}. Tap one, or say no.`);
      return;
    }
    case 'found': {
      const item = firstOpenItem();
      if (!item) {
        toast('Everything on this route is already checked off.');
        return;
      }
      toggleItem(item.key);
      render();
      toast(`Marked ${item.def.name}.`);
      speak(`${item.def.name} marked as found.`);
      return;
    }
    case 'pause':
      S.screen = 'plan';
      stopSpeaking();
      render();
      toast('Run paused. Everything is where you left it.');
      return;
    case 'checkout': {
      if (isAtCheckout()) {
        const lane = checkoutStop();
        speak(`Head to ${lane.name}. The queue is about ${Math.round((lane.serviceWait ?? 60) / 60)} minutes.`);
      } else {
        const left = S.items.filter((item) => !S.doneItems.has(item.key)).length;
        speak(`${left} ${left === 1 ? 'item' : 'items'} left before checkout.`);
      }
      return;
    }
    case 'bag': {
      const bags = S.initialPlan?.bagPlan ?? plan.bagPlan;
      speak(`${bags.summary}. ${bags.tips[0] ?? ''}`);
      return;
    }
    case 'start':
      if (!S.plan) {
        toast('Add a list first.');
        return;
      }
      startShop();
      render();
      announce();
      return;
    case 'mute':
      setVoice(false);
      stopSpeaking();
      render();
      toast('Voice guidance off. Push to talk still listens when held.');
      return;
    case 'unmute':
      setVoice(true);
      primeVoice();
      render();
      speak('Voice on.');
      return;
    case 'help':
      speak(PTT_HELP);
      toast(PTT_HELP, 5200);
      return;
    case 'yes': {
      const dialog = document.querySelector<HTMLDialogElement>('dialog.gr-dialog[open]');
      if (!dialog) {
        toast('Nothing to confirm.');
        return;
      }
      const primary = dialog.querySelector<HTMLElement>(
        '[data-action="skip-item"], [data-action="voice-enable"], [data-action="confirm-group"], [data-action="open-group"]',
      );
      if (primary) primary.click();
      else toast('Tap the option you want. A substitute needs one tap.');
      return;
    }
    case 'no': {
      const dialog = document.querySelector<HTMLDialogElement>('dialog.gr-dialog[open]');
      if (dialog) closeDialogs();
      else toast('Nothing open to cancel.');
      return;
    }
    default:
      toast(`I didn't catch that. ${PTT_HELP}`, 5200);
      return;
  }
  void raw;
}

function beginPtt() {
  if (S.screen !== 'shop') {
    toast('Open a run first, then hold to talk.');
    return;
  }
  if (!S.pttOn) {
    toast('Push to talk is off. Turn it on in the hands-free card.');
    return;
  }
  if (!pttSupported()) {
    toast('Push to talk is not available in this browser. Use the buttons instead.');
    return;
  }
  if (pttSession) return;
  primeVoice();
  pttStartedAt = performance.now();
  pttSession = startPushToTalk({
    onStart: () => setPttVisual('listening'),
    onInterim: (text) => {
      const small = document.querySelector('[data-ptt] .ptt-copy small');
      if (small) small.textContent = `“${text}”`;
    },
    onResult: (text) => {
      pttSession = null;
      setPttVisual('idle');
      toast(`Heard “${text}”`);
      executeVoiceIntent(parseVoiceCommand(text), text);
    },
    onError: (error) => {
      pttSession = null;
      setPttVisual('idle');
      if (error === 'not-allowed' || error === 'service-not-allowed') {
        toast('Microphone permission was declined. Allow it in the browser, or use the buttons.');
      } else if (error === 'no-speech') {
        toast('I did not hear anything. Hold the mic and speak.');
      } else if (error !== 'aborted') {
        toast('Voice input needs a moment. Try again, or use the buttons.');
      }
    },
    onEnd: () => {
      pttSession = null;
      setPttVisual('idle');
    },
  });
  if (!pttSession) toast('The microphone could not start. Use the buttons instead.');
}

function endPtt() {
  if (!pttSession) return;
  const remaining = Math.max(0, 420 - (performance.now() - pttStartedAt));
  const session = pttSession;
  if (remaining) window.setTimeout(() => session.stop(), remaining);
  else session.stop();
}

function openSyncDialog() {
  const current = savedSyncUrl();
  openDialog(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Group sync</p>
      <h2>One room.<br><em>Every phone.</em></h2>
      <p class="dialog-lede">GroceryRun ships with a tiny Cloudflare Worker for live group rooms. Deploy it on the free plan, paste the workers.dev URL here, and each phone keeps its own route while the room stays in step.</p>
    </div>
    <label class="field"><span>Room server URL</span><input id="sync-url" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://groceryrun-sync.you.workers.dev" value="${esc(current)}" /></label>
    <div class="sync-steps">
      <span>${icon('cloud', 15)} <code>cd services/sync && npx wrangler deploy</code></span>
      <span>${icon('lock', 15)} The room shares the list, names and stop progress — never prices, receipts or audio.</span>
      <span>${icon('users', 15)} Without a server, open a second tab to try the same room.</span>
      <span>${icon('list', 15)} Joining by code brings the host's list and split; nothing to retype.</span>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep local</button>
      ${current ? `<button class="btn ghost" data-action="clear-sync">Disconnect</button>` : ''}
      <button class="btn primary" data-action="save-sync">${icon('cloud', 15)} Connect</button>
    </div>
  `);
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
  if (S.plan) {
    openTwinOverlay(S.plan, 'The route, in 3D', {
      mode: 'plan', onRefresh: render, onAnnounce: announce, onToast: toast,
    });
  }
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
      openTwinOverlay(S.plan, 'The rest of your route', {
        mode: 'shop', onRefresh: render, onAnnounce: announce, onToast: toast,
      });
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
    case 'join-room-dialog': {
      openDialog(`
        <div class="dialog-head">
          <p class="kicker"><span class="rule"></span> Join the group</p>
          <h2>Someone else<br><em>started the run.</em></h2>
          <p class="dialog-lede">Enter the room code. The room brings its list, the shopper split and the live routes — nothing to retype. No account, no phone number.</p>
        </div>
        <label class="field"><span>Room code</span><input id="room-code" type="text" inputmode="latin" autocomplete="off" spellcheck="false" maxlength="8" placeholder="7K2M" style="text-transform:uppercase;letter-spacing:.18em;font-size:18px" /></label>
        <div class="sync-steps">
          ${icon('list', 15)} <span>The host's list replaces the one on this phone.</span>
          ${icon('lock', 15)} <span>The room shares the list, names and stop progress — not prices, receipts or audio.</span>
        </div>
        <div class="dialog-actions">
          <button class="btn ghost" data-close>Not now</button>
          <button class="btn primary" data-action="join-room">${icon('users', 15)} Join room</button>
        </div>
      `);
      return;
    }
    case 'join-room': {
      const input = document.getElementById('room-code') as HTMLInputElement | null;
      const code = (input?.value ?? '').trim().toUpperCase();
      if (!/^[A-Z0-9]{3,8}$/.test(code)) {
        toast('That room code looks short. It is four letters or digits.');
        return;
      }
      beginJoinRoom(code);
      closeDialogs();
      openRoomCode(code);
      render();
      toast(`Joining room ${code}. Asking the host for the list and the routes…`, 4200);
      window.setTimeout(() => {
        if (S.joiningRoom === code) {
          toast(`Room ${code} is quiet. Keep the host tab open, or check the room server.`, 5000);
        }
      }, 9000);
      return;
    }
    case 'handoff-prompt': {
      const id = el.dataset.shopper ?? '';
      if (id) openHandoffDialog(id);
      return;
    }
    case 'claim-prompt': {
      const id = el.dataset.shopper ?? '';
      if (id) openClaimDialog(id);
      return;
    }
    case 'claim-item': {
      const from = el.dataset.from ?? '';
      const to = el.dataset.to ?? '';
      const key = el.dataset.key ?? '';
      const result = claimGroupItem(from, to, key);
      if (!result) {
        toast('That line already moved. Check the room and try again.');
        return;
      }
      closeDialogs();
      publishRun();
      render();
      toast(`${result.item.def.name} claimed by ${result.to.name}.${result.emptied ? ` ${result.from.name}'s stop is cleared.` : ''} Both routes re-solved.`, 4200);
      return;
    }
    case 'rebalance-prompt': {
      openRebalanceDialog();
      return;
    }
    case 'rebalance-run': {
      const result = rebalanceGroupRun();
      if (!result) {
        closeDialogs();
        toast('There is nothing left to re-split. Everyone is at the till or finished.');
        return;
      }
      closeDialogs();
      publishRun();
      render();
      toast(`${plural(result.rebalance.stops, 'stop')} re-split${result.moved ? `, ${result.moved} moved across shoppers` : ''}. Longest finish ${result.longest < 90 ? `${Math.round(result.longest)} sec` : `${Math.round(result.longest / 60)} min`}.`, 4800);
      return;
    }
    case 'delay-prompt': {
      openDelayDialog();
      return;
    }
    case 'set-delay': {
      const id = el.dataset.shopper ?? '';
      const seconds = Number(el.dataset.seconds ?? 0);
      const run = setGroupDelay(id, seconds);
      if (!run) {
        toast('That shopper is no longer on the floor.');
        return;
      }
      const live = run.live[id];
      publishRun();
      render();
      openDelayDialog();
      toast(live?.delay
        ? `${groupShopperName(id)} is marked ${Math.round((live.delay ?? 0) / 60)} min late. Re-split the rest to rebalance.`
        : `${groupShopperName(id)} is back on time.`);
      return;
    }
    case 'leave-prompt': {
      const id = el.dataset.shopper ?? '';
      if (id) openLeaveDialog(id);
      return;
    }
    case 'leave-run': {
      const id = el.dataset.shopper ?? '';
      const result = leaveGroupRun(id);
      if (!result) {
        closeDialogs();
        toast('That shopper cannot leave now. Check the room.');
        return;
      }
      closeDialogs();
      publishRun();
      render();
      toast(`${result.left.name} left the run. ${plural(result.moved, 'stop')} moved to the floor; both routes rebuilt.`, 4600);
      return;
    }
    case 'handoff-stop': {
      const from = el.dataset.from ?? '';
      const to = el.dataset.to ?? '';
      const result = handoffGroupNext(from, to);
      if (!result) {
        toast('That stop has already moved. Check the room and try again.');
        return;
      }
      closeDialogs();
      publishRun();
      render();
      toast(`${result.stop.short} handed to ${result.to.name}. Both routes re-solved.`, 4200);
      return;
    }
    case 'cancel-join': {
      room?.close();
      room = null;
      roomUrl = '';
      cancelJoinRoom();
      setSyncStatus('local', 'This browser');
      render();
      toast('Left the room. The host keeps their run.');
      return;
    }
    case 'start-group-run': {
      const run = startGroupRun();
      if (!run) {
        toast('Add a list first.');
        return;
      }
      openRoom(run, 'start');
      render();
      toast(`Room ${run.code} is open. Everyone meets at ${S.group?.lane ?? 'the checkout'}.`);
      return;
    }
    case 'resume-group-run': {
      if (!S.groupRun) return;
      resumeGroupRun();
      openRoom(S.groupRun, 'snapshot');
      render();
      if (S.groupRun.auto) startGroupAuto();
      toast(`Room ${S.groupRun.code} is back. Everyone keeps their place.`);
      return;
    }
    case 'group-advance': {
      const id = el.dataset.shopper ?? '';
      if (!id || !S.groupRun) return;
      const run = advanceGroupShopper(id);
      if (!run) return;
      publishRun();
      render();
      if (S.group && runIsDone(run, S.group)) {
        stopGroupAuto();
        toast('Everyone is in. Nicely run.');
      }
      return;
    }
    case 'toggle-group-auto': {
      if (!S.groupRun) return;
      const next = !S.groupRun.auto;
      setGroupAuto(next);
      publishRun();
      render();
      if (next) {
        startGroupAuto();
        toast('Auto demo on. The group will move every couple of seconds.');
      } else {
        stopGroupAuto();
        toast('Auto demo paused. Step anyone on with their next-stop button.');
      }
      return;
    }
    case 'finish-group-run': {
      if (!S.groupRun) return;
      stopGroupAuto();
      finishGroupRun();
      publishRun();
      render();
      toast('Group run closed. The plan is still here.');
      return;
    }
    case 'copy-code': {
      const code = S.groupRun?.code ?? '';
      if (!code) return;
      void navigator.clipboard?.writeText(code).then(
        () => toast(`Room ${code} copied. Share it with the group.`),
        () => toast(`Room code: ${code}`),
      );
      return;
    }
    case 'connect-sync': {
      openSyncDialog();
      return;
    }
    case 'save-sync': {
      const input = document.getElementById('sync-url') as HTMLInputElement | null;
      const url = normaliseSyncUrl(input?.value ?? '');
      saveSyncUrl(url);
      closeDialogs();
      if (S.groupRun) openRoom(S.groupRun, 'snapshot');
      render();
      toast(url ? 'Cloud room connected. The code now works across phones.' : 'Local mode. Two tabs on this device still sync.');
      return;
    }
    case 'clear-sync': {
      saveSyncUrl('');
      closeDialogs();
      if (S.groupRun) openRoom(S.groupRun, 'snapshot');
      render();
      toast('Back to the same-browser room.');
      return;
    }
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
    case 'install': {
      if (!deferredInstall) {
        toast('On iPhone: Share → Add to Home Screen. On desktop: use the install icon in the address bar.');
        return;
      }
      const prompt = deferredInstall;
      deferredInstall = null;
      syncInstallButtons();
      void prompt.prompt();
      void prompt.userChoice?.then((choice) => {
        if (choice.outcome === 'accepted') toast('GroceryRun is on your home screen.');
      });
      return;
    }
    case 'open-twin': {
      if (S.screen === 'group' && S.group?.shoppers.length) {
        openTwinOverlay(S.group.shoppers[0].plan, `${S.group.shoppers[0].profile.name}'s route`, {
          mode: 'preview', onRefresh: render, onAnnounce: announce, onToast: toast,
        });
        return;
      }
      const mode = S.startedAt ? 'shop' : S.plan ? 'plan' : 'list';
      openTwinOverlay(S.plan, S.startedAt ? 'The rest of your route' : 'The route, in three dimensions', {
        mode, onRefresh: render, onAnnounce: announce, onToast: toast,
      });
      return;
    }
    case 'open-studio':
      window.location.href = './studio.html';
      return;
    case 'open-twin-plan': {
      const id = el.dataset.shopper ?? '';
      const shopper = S.group?.shoppers.find((row) => row.profile.id === id);
      if (shopper) {
        openTwinOverlay(shopper.plan, `${shopper.profile.name}'s route`, {
          mode: 'preview', onRefresh: render, onAnnounce: announce, onToast: toast,
        });
      } else {
        openTwinOverlay(S.plan, 'The route in three dimensions', {
          mode: S.plan ? 'plan' : 'list', onRefresh: render, onAnnounce: announce, onToast: toast,
        });
      }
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
      const label = activeStore().stopById.get(stopId)?.short ?? 'there';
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
      const label = activeStore().stopById.get(stopId)?.short ?? 'its new shelf';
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
    case 'toggle-ptt': {
      const next = !S.pttOn;
      setPtt(next);
      if (!next) {
        pttSession?.abort();
        pttSession = null;
      }
      render();
      toast(next ? 'Push to talk on. Hold the mic in the aisles.' : 'Push to talk off.');
      return;
    }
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
  const levelBtn = (event.target as Element).closest?.('[data-map-level]');
  if (levelBtn) {
    const canvas = levelBtn.closest('.map-canvas');
    const level = (levelBtn as HTMLElement).dataset.mapLevel;
    const svg = canvas?.querySelector<SVGSVGElement>('.map-svg');
    if (!canvas || !svg || level === undefined) return;
    svg.dataset.level = level;
    const groundView = canvas.getAttribute('data-ground-view');
    const mezzView = canvas.getAttribute('data-mezz-view');
    const view = level === '1' ? mezzView : groundView;
    if (view) svg.setAttribute('viewBox', view);
    for (const btn of canvas.querySelectorAll<HTMLElement>('[data-map-level]')) {
      const active = btn.dataset.mapLevel === level;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    return;
  }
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

document.addEventListener('pointerdown', (event) => {
  const button = (event.target as Element).closest?.('[data-ptt]');
  if (!button) return;
  event.preventDefault();
  beginPtt();
});

document.addEventListener('pointerup', () => endPtt());
document.addEventListener('pointercancel', () => endPtt());
window.addEventListener('blur', () => {
  pttSession?.abort();
  pttSession = null;
  setPttVisual('idle');
});

document.addEventListener('keyup', (event) => {
  if (event.key === ' ' || event.key === 'Enter') {
    const active = document.activeElement as Element;
    if (active?.matches?.('[data-ptt]')) endPtt();
  }
});

document.addEventListener('keydown', (event) => {
  if ((event.key === ' ' || event.key === 'Enter') && (document.activeElement as Element)?.matches?.('[data-ptt]')) {
    event.preventDefault();
    if (!event.repeat) beginPtt();
    return;
  }
  if ((event.key === 'Enter' || event.key === ' ') && (document.activeElement as Element)?.matches?.('.map-stop')) {
    event.preventDefault();
    (document.activeElement as Element).dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
  if (event.key === 'Escape') {
    closeDialogs();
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
      <p class="kicker">Walking ${esc(activeStore().bundle.name)}</p>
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

function setupPwa() {
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
        .catch(() => {
          /* the app still works without an offline shell */
        });
    });
  }
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstall = event as unknown as typeof deferredInstall;
    syncInstallButtons();
  });
  window.addEventListener('appinstalled', () => {
    deferredInstall = null;
    syncInstallButtons();
    toast('Installed. The list travels with you.');
  });
  window.addEventListener('offline', () => toast('Offline. The last route and list still work.'));
  window.addEventListener('online', () => toast('Back online. The aisles are up to date.'));
}

window.setInterval(() => {
  if (!S.groupRun) return;
  const el = document.querySelector<HTMLElement>('[data-group-clock]');
  if (!el) return;
  const seconds = ((S.groupRun.endedAt ?? Date.now()) - S.groupRun.startedAt) / 1000;
  el.textContent = preciseDuration(seconds);
}, 1000);

window.addEventListener('beforeunload', () => room?.close());

function boot() {
  setupPwa();
  installPublishedStore();
  if (!S.rawList) {
    // The demo is more inviting with a list already on the page, but we keep
    // the field editable and do not silently plan anything.
    S.rawList = '';
  }
  buildVeil();
  ensureShoppers();
  const roomCode = new URLSearchParams(location.search).get('room');
  if (roomCode) {
    try {
      beginJoinRoom(roomCode);
      openRoomCode(roomCode);
      history.replaceState(null, '', location.pathname);
    } catch {
      /* a bad invite should leave the normal app intact */
    }
  }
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
