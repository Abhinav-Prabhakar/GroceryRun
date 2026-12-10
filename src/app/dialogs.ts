import { INVENTORY } from '../engine/inventory';
import { STOP_BY_ID } from '../engine/stops';
import { ALL_SHOPPING_STOPS } from '../engine/solver';
import type { LineItem } from '../engine/types';
import { activeItems, currentStop, S } from './store';
import { nextTripStop, remainingSeconds } from './group-run';
import { compactDuration, esc, icon, itemTags, plural, qty, tagRow } from './ui';

const root = () => document.getElementById('overlay-root')!;

export function closeDialogs() {
  document.querySelectorAll<HTMLDialogElement>('dialog.gr-dialog').forEach((dialog) => {
    if (dialog.open) dialog.close();
    dialog.remove();
  });
}

export function openDialog(html: string, opts: { wide?: boolean } = {}): HTMLDialogElement {
  closeDialogs();
  const dialog = document.createElement('dialog');
  dialog.className = `gr-dialog ${opts.wide ? 'is-wide' : ''}`;
  dialog.innerHTML = `<button class="dialog-x" data-close aria-label="Close dialog">${icon('close', 18)}</button>${html}`;
  root().appendChild(dialog);
  dialog.showModal();
  requestAnimationFrame(() => dialog.classList.add('is-open'));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => dialog.remove());
  return dialog;
}

const cloneTags = (def: LineItem['def']) => itemTags({ def });

function optionCard(def: LineItem['def'], action: string, key: string): string {
  const stop = STOP_BY_ID.get(def.stopId);
  const tags = cloneTags(def)
    .map((tag) => `<span class="tag tag-${tag.kind}">${esc(tag.label)}</span>`)
    .join('');
  return `<button class="swap-option" data-action="${action}" data-key="${esc(key)}" data-item="${esc(def.id)}">
    <span class="swap-option-name">${esc(def.name)}</span>
    <span class="swap-option-meta">${esc(stop?.short ?? def.category)} · ${def.weight.toFixed(2)} kg</span>
    <span class="swap-option-tags">${tags}</span>
  </button>`;
}

export function openSwapDialog(key: string) {
  const item = S.items.find((row) => row.key === key);
  if (!item) return;
  const existing = new Set(S.items.map((row) => row.def.id));
  const sameCategory = INVENTORY.filter(
    (def) => def.id !== item.def.id && !existing.has(def.id) && def.category === item.def.category,
  );
  const sameStop = INVENTORY.filter(
    (def) => def.id !== item.def.id && !existing.has(def.id) && def.stopId === item.def.stopId,
  );
  const sameTemp = INVENTORY.filter(
    (def) =>
      def.id !== item.def.id && !existing.has(def.id) &&
      def.temp === item.def.temp && def.temp !== 'ambient',
  );
  const pool: LineItem['def'][] = [];
  for (const def of [...sameCategory, ...sameStop, ...sameTemp]) {
    if (!pool.some((row) => row.id === def.id)) pool.push(def);
  }
  const picks = pool.slice(0, 5);
  openDialog(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Swap it</p>
      <h2>Something else for <br><em>${esc(item.def.name)}</em>?</h2>
      <p class="dialog-lede">A close match, a different size, or the same thing from another shelf. The route updates from where you stand.</p>
    </div>
    <div class="swap-grid">
      ${picks.map((def) => optionCard(def, 'choose-swap', key)).join('') || `<p class="empty-note">No close matches in the catalogue. Try “Moved” if it's elsewhere in the store.</p>`}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep looking</button>
      <button class="btn ghost" data-action="move-prompt" data-key="${esc(key)}">${icon('move', 14)} It's moved</button>
      <button class="btn link" data-action="skip-prompt" data-key="${esc(key)}">Skip this item</button>
    </div>
  `, { wide: true });
}

export function openMoveDialog(key: string) {
  const item = S.items.find((row) => row.key === key);
  if (!item) return;
  const stops = ALL_SHOPPING_STOPS.filter((stop) => stop.kind !== 'service' || stop.zone !== 'checkout');
  const grouped = new Map<string, typeof stops>();
  for (const stop of stops) {
    const list = grouped.get(stop.zoneLabel) ?? [];
    list.push(stop);
    grouped.set(stop.zoneLabel, list);
  }
  openDialog(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> It moved</p>
      <h2>Where did you find <br><em>${esc(item.def.name)}</em>?</h2>
      <p class="dialog-lede">Tap the shelf or department you're standing at. We'll pin the item there and re-solve the rest of the run.</p>
    </div>
    <div class="move-groups">
      ${[...grouped.entries()].map(([zone, list]) => `
        <div class="move-group">
          <p class="eyebrow">${esc(zone)}</p>
          <div class="move-grid">
            ${list.map((stop) => `<button class="move-option ${stop.id === item.def.stopId ? 'is-current' : ''}" data-action="choose-move" data-key="${esc(key)}" data-stop="${esc(stop.id)}">
              <strong>${esc(stop.short)}</strong><small>${esc(stop.shelf ?? '')}</small>
            </button>`).join('')}
          </div>
        </div>`).join('')}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Never mind</button>
      <button class="btn link" data-action="skip-prompt" data-key="${esc(key)}">It's not here at all</button>
    </div>
  `, { wide: true });
}

export function openSkipDialog(key: string) {
  const item = S.items.find((row) => row.key === key);
  if (!item) return;
  const stop = currentStop();
  const from = stop ? stop.short : S.anchor?.label ?? 'where you are';
  openDialog(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Change of plan</p>
      <h2>Leave the ${esc(item.def.name)} <br><em>behind?</em></h2>
      <p class="dialog-lede">We'll take it off the list and re-solve the rest of the run from ${esc(from)}. You can always come back to this list later.</p>
    </div>
    <div class="skip-summary">
      <span>${esc(item.def.name)}</span>
      <span>${item.qty} × ${item.def.weight.toFixed(2)} kg</span>
      <span class="tag-row">${tagRow(item)}</span>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep it on the list</button>
      <button class="btn ghost" data-action="swap-prompt" data-key="${esc(key)}">${icon('swap', 14)} Find a substitute</button>
      <button class="btn primary" data-action="skip-item" data-key="${esc(key)}" data-reason="unavailable">Skip & re-route ${icon('arrow', 15)}</button>
    </div>
  `);
}

const SIGNS: { id: string; label: string; detail: string }[] = [
  { id: 'entrance', label: 'The doors', detail: 'Entrance · promos' },
  { id: 'produce-fruit', label: 'Produce', detail: 'Fruit tables · west front' },
  { id: 'produce-veg', label: 'Produce', detail: 'West veg tables' },
  { id: 'bakery', label: 'Bakery', detail: 'Bread wall · east front' },
  { id: 'checkout-2', label: 'Checkout', detail: 'Tills · lane 3' },
  { id: 'aisle-coffee', label: 'Aisle 2', detail: 'Cereal · coffee' },
  { id: 'aisle-snacks', label: 'Aisle 3', detail: 'Snacks · candy' },
  { id: 'aisle-sauces', label: 'Aisle 4', detail: 'Pasta · sauces' },
  { id: 'aisle-condiments', label: 'Aisle 5', detail: 'Baking · international' },
  { id: 'aisle-paper', label: 'Aisle 6', detail: 'Home · paper' },
  { id: 'aisle-personal', label: 'Aisle 7', detail: 'Health · baby' },
  { id: 'aisle-pet', label: 'Aisle 8', detail: 'Pet food' },
  { id: 'beer-wine', label: 'Beer & Wine', detail: 'West wall' },
  { id: 'dairy', label: 'Dairy', detail: 'North wall' },
  { id: 'frozen', label: 'Frozen', detail: 'North wall · west' },
  { id: 'meat', label: 'Meat & Fish', detail: 'North counter' },
  { id: 'deli', label: 'Deli & Cheese', detail: 'East counter' },
  { id: 'pharmacy', label: 'Pharmacy', detail: 'East desk' },
];

export function openLostDialog() {
  openDialog(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Where am I?</p>
      <h2>Find the nearest <br><em>sign or shelf tag.</em></h2>
      <p class="dialog-lede">Tap what you can see. We'll move the “you are here” pin, then re-solve the rest of the run from that point.</p>
    </div>
    <div class="sign-grid">
      ${SIGNS.map((sign) => `<button class="sign-option" data-action="reanchor" data-stop="${esc(sign.id)}">
        <span>${esc(sign.label)}</span><small>${esc(sign.detail)}</small>
      </button>`).join('')}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Stay on the route</button>
      <span class="dialog-fine">${icon('compass', 13)} The pin is a local simulation; no device location is used.</span>
    </div>
  `, { wide: true });
}

export function openVoiceDialog() {
  openDialog(`
    <div class="voice-dialog">
      <span class="voice-dialog-mark">${icon('sound', 30)}</span>
      <p class="kicker">Hands-free</p>
      <h2>Read each stop <br><em>out loud?</em></h2>
      <p class="dialog-lede">Voice guidance and push to talk are on by default. GroceryRun reads the next shelf, the direction and the item count as you move, and listens only while you hold the mic. You can switch either off at any time. Nothing is sent anywhere — it uses the voice built into your browser.</p>
      <div class="voice-points">
        <span>${icon('pin', 14)} One instruction per stop</span>
        <span>${icon('refresh', 14)} Updated when the route changes</span>
        <span>${icon('lock', 14)} Mic only while held</span>
      </div>
      <div class="dialog-actions centered">
        <button class="btn ghost" data-close>Not now</button>
        <button class="btn primary" data-action="voice-enable">${icon('sound', 16)} Turn on voice</button>
      </div>
    </div>
  `);
}

export function openGroupIntro() {
  openDialog(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Split the run</p>
      <h2>Three shoppers. <br><em>One finish line.</em></h2>
      <p class="dialog-lede">The list is divided by weight, pace, favourites and who has a cart. Everyone gets a fair share of the work and meets at the same till.</p>
    </div>
    <div class="group-intro-points">
      <span>${icon('users', 16)} Balanced finish times</span>
      <span>${icon('cart', 16)} Heavy things go with a cart</span>
      <span>${icon('flag', 16)} Shared checkout rendezvous</span>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep it solo</button>
      <button class="btn primary" data-action="confirm-group">Plan the group run ${icon('arrow', 15)}</button>
    </div>
  `);
}

/** Hand a shopper's next stop to someone else in the live room. */
export function openHandoffDialog(fromId: string) {
  const group = S.group;
  const run = S.groupRun;
  if (!group || !run) return;
  const from = group.shoppers.find((row) => row.profile.id === fromId);
  const live = run.live[fromId];
  if (!from || !live) return;
  const stop = nextTripStop(from, live);
  if (!stop || live.status !== 'shopping' || stop.id === from.plan.checkout.id) {
    openDialog(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Hand off a stop</p>
        <h2>Nothing left<br><em>to hand over.</em></h2>
        <p class="dialog-lede">${esc(from.profile.name)} is already at the till or finished. The room is up to date.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Back to the room</button></div>
    `);
    return;
  }

  const others = group.shoppers.filter((row) => {
    const rowLive = run.live[row.profile.id];
    return row.profile.id !== fromId && rowLive?.status === 'shopping';
  });
  if (!others.length) {
    openDialog(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Hand off a stop</p>
        <h2>No one else<br><em>is on the floor.</em></h2>
        <p class="dialog-lede">Everyone else is at the till or finished. Keep this stop, or hand it over when someone steps back in.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Keep it</button></div>
    `);
    return;
  }

  openDialog(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Hand off a stop</p>
      <h2>Who takes<br><em>${esc(stop.short)}?</em></h2>
      <p class="dialog-lede">${plural(stop.items.length, 'item')} moves to the front of their remaining route. Both routes are rebuilt from the door, so the map and the timings stay honest.</p>
    </div>
    <div class="handoff-list">
      ${others.map((to) => {
        const toLive = run.live[to.profile.id]!;
        const next = nextTripStop(to, toLive);
        return `<button class="handoff-option" data-action="handoff-stop" data-from="${esc(fromId)}" data-to="${esc(to.profile.id)}" style="--shopper:${to.profile.colour}">
          <span class="avatar">${esc(to.profile.initials)}</span>
          <span class="handoff-copy"><strong>${esc(to.profile.name)}</strong><small>Next: ${esc(next?.short ?? 'the till')} · ${compactDuration(remainingSeconds(to, toLive))} left</small></span>
          <span class="handoff-go">${icon('arrow', 14)}</span>
        </button>`;
      }).join('')}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep it here</button>
    </div>
  `);
}

/** Claim single lines from a shopper's next stop for someone else. */
export function openClaimDialog(fromId: string) {
  const group = S.group;
  const run = S.groupRun;
  if (!group || !run) return;
  const from = group.shoppers.find((row) => row.profile.id === fromId);
  const live = run.live[fromId];
  if (!from || !live) return;
  const stop = nextTripStop(from, live);
  const items = stop && live.status === 'shopping' && stop.id !== from.plan.checkout.id ? stop.items : [];
  if (!stop || !items.length) {
    openDialog(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Claim an item</p>
        <h2>Nothing left<br><em>on this stop.</em></h2>
        <p class="dialog-lede">${esc(from.profile.name)} is at the till or finished. The room is up to date.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Back to the room</button></div>
    `);
    return;
  }

  const others = group.shoppers.filter((row) => {
    const rowLive = run.live[row.profile.id];
    return row.profile.id !== fromId && rowLive?.status === 'shopping';
  });
  if (!others.length) {
    openDialog(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Claim an item</p>
        <h2>No one else<br><em>is on the floor.</em></h2>
        <p class="dialog-lede">Everyone else is at the till or finished, so ${esc(from.profile.name)} keeps the stop.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Keep it</button></div>
    `);
    return;
  }

  openDialog(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Claim an item · ${esc(stop.short)}</p>
      <h2>Who picks up<br><em>what?</em></h2>
      <p class="dialog-lede">Tap a name to move one line into their route. They take the item, ${esc(from.profile.name)} keeps the rest of the stop, and both routes are re-solved.</p>
    </div>
    <div class="claim-list">
      ${items.map((item) => `<div class="claim-row">
        <div class="claim-copy">
          <strong>${esc(item.def.name)}</strong>
          <small>${qty(item.qty)}×${item.def.brand ? ` · ${esc(item.def.brand)}` : ''}${itemTags(item).length ? ` · ${itemTags(item).map((tag) => esc(tag.label)).join(' · ')}` : ''}</small>
        </div>
        <div class="claim-targets">
          ${others.map((to) => `<button class="claim-target" data-action="claim-item" data-from="${esc(fromId)}" data-to="${esc(to.profile.id)}" data-key="${esc(item.key)}" style="--shopper:${to.profile.colour}" title="Give ${esc(item.def.name)} to ${esc(to.profile.name)}" aria-label="Give ${esc(item.def.name)} to ${esc(to.profile.name)}">
            <span class="avatar">${esc(to.profile.initials)}</span>
          </button>`).join('')}
        </div>
      </div>`).join('')}
    </div>
    <p class="claim-note">${icon('refresh', 13)} A claimed line joins their route at the cheapest point; a cleared stop drops off ${esc(from.profile.name)}'s walk.</p>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Leave it as it is</button>
    </div>
  `);
}

/** Confirm a live re-split of every unvisited stop. */
export function openRebalanceDialog() {
  const group = S.group;
  const run = S.groupRun;
  if (!group || !run) return;
  const active = group.shoppers.filter((row) => run.live[row.profile.id]?.status === 'shopping');
  const remaining = active.reduce((sum, row) => {
    const live = run.live[row.profile.id]!;
    return sum + Math.max(0, row.plan.stops.length - live.index);
  }, 0);
  openDialog(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Live re-split</p>
      <h2>Re-solve<br><em>the rest?</em></h2>
      <p class="dialog-lede">Finished stops stay finished. Every unvisited stop is fair game: ${plural(remaining, 'stop')} across ${plural(active.length, 'shopper')} will be re-ordered from where each person stands, with heavy lines kept with a cart.</p>
    </div>
    <div class="group-intro-points">
      <span>${icon('route', 16)} Nearest order from here</span>
      <span>${icon('weight', 16)} Heavy keeps a cart</span>
      <span>${icon('flag', 16)} Same lane, re-timed</span>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep the routes</button>
      <button class="btn primary" data-action="rebalance-run">${icon('refresh', 15)} Re-split ${plural(remaining, 'stop')}</button>
    </div>
  `);
}

/** Mark a shopper as running late so the next re-split can rebalance. */
export function openDelayDialog() {
  const group = S.group;
  const run = S.groupRun;
  if (!group || !run) return;
  const active = group.shoppers.filter((row) => run.live[row.profile.id]?.status === 'shopping');
  if (!active.length) {
    openDialog(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Running late</p>
        <h2>Everyone is<br><em>already at the till.</em></h2>
        <p class="dialog-lede">There is no one left on the floor to delay.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Back to the room</button></div>
    `);
    return;
  }
  openDialog(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Running late</p>
      <h2>Who is behind<br><em>the clock?</em></h2>
      <p class="dialog-lede">Add a delay to a shopper and their ETA moves. Re-split the rest afterwards and the group carries the minutes together.</p>
    </div>
    <div class="claim-list">
      ${active.map((row) => {
        const live = run.live[row.profile.id]!;
        const delay = live.delay ?? 0;
        return `<div class="claim-row" style="--shopper:${row.profile.colour}">
          <span class="avatar">${esc(row.profile.initials)}</span>
          <div class="claim-copy">
            <strong>${esc(row.profile.name)}</strong>
            <small>${delay ? `${compactDuration(delay)} behind · ~${compactDuration(remainingSeconds(row, live))} left` : `On time · ~${compactDuration(remainingSeconds(row, live))} left`}</small>
          </div>
          <div class="claim-targets">
            <button class="delay-chip" data-action="set-delay" data-shopper="${esc(row.profile.id)}" data-seconds="${delay + 120}" aria-label="Add 2 minutes to ${esc(row.profile.name)}">+2</button>
            <button class="delay-chip" data-action="set-delay" data-shopper="${esc(row.profile.id)}" data-seconds="${delay + 300}" aria-label="Add 5 minutes to ${esc(row.profile.name)}">+5</button>
            ${delay ? `<button class="delay-chip is-clear" data-action="set-delay" data-shopper="${esc(row.profile.id)}" data-seconds="0" aria-label="Clear ${esc(row.profile.name)}'s delay">Clear</button>` : ''}
          </div>
        </div>`;
      }).join('')}
    </div>
    <p class="claim-note">${icon('route', 13)} Re-split the rest to move work away from the late shopper.</p>
    <div class="dialog-actions"><button class="btn ghost" data-close>Done</button></div>
  `);
}
export function openLeaveDialog(profileId: string) {
  const group = S.group;
  const run = S.groupRun;
  if (!group || !run) return;
  const shopper = group.shoppers.find((row) => row.profile.id === profileId);
  const live = run.live[profileId];
  if (!shopper || !live) return;
  const remaining = Math.max(0, shopper.plan.stops.length - live.index);
  const others = group.shoppers.filter((row) =>
    row.profile.id !== profileId && run.live[row.profile.id]?.status === 'shopping');
  openDialog(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Leave the run</p>
      <h2>Take ${esc(shopper.profile.name)}<br><em>out?</em></h2>
      <p class="dialog-lede">${plural(remaining, 'unvisited stop')} would move to ${others.length ? others.map((row) => esc(row.profile.name)).join(' and ') : 'nobody — there is no one else on the floor'}. Finished stops stay with ${esc(shopper.profile.name)}.</p>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Stay in the run</button>
      <button class="btn primary" data-action="leave-run" data-shopper="${esc(profileId)}" ${others.length ? '' : 'disabled'}>${icon('door', 15)} Leave and hand over</button>
    </div>
  `);
}
