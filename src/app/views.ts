import { aggregateItems, needsCart, PROFILES } from '../engine/solver';
import { itemWeight } from '../engine/parse';
import type { Bag, BagPlan, GroupPlan, Leg, LineItem, RoutePlan, ShopperPlan, TripStop } from '../engine/types';
import { activeStore } from '../engine/store-bundle';
import { publishedStoreId } from './store-library';
import {
  S, SAMPLES, checkoutStop, currentIndex, currentStop, initialStopCount, isAtCheckout,
  listForPreview, progress, type Screen,
} from './store';
import { describeLeg } from './directions';
import { levelOf, levelShort } from '../engine/floors';
import { itemsPicked, nextTripStop, remainingSeconds, runIsDone, stopsDone, type GroupRun, type ShopperLive } from './group-run';
import { pttSupported } from './ptt';
import { renderMap, renderMiniMap, renderTrailMap } from './map';
import {
  compactDuration, deptColour, dist, duration, esc, icon, minutes, pct, plural, preciseDuration, qty,
  tagRow,
} from './ui';

const logoSvg = `
<svg viewBox="0 0 40 40" aria-hidden="true">
  <circle cx="20" cy="20" r="19" fill="#10382c"/>
  <path d="M12.5 20a7.5 7.5 0 1 0 7.5-7.5" fill="none" stroke="#f3eee3" stroke-width="2.1" stroke-linecap="round"/>
  <path d="M27.5 12.5v15" stroke="#d9a441" stroke-width="2.1" stroke-linecap="round"/>
  <path d="M10 26.5h20" stroke="#f3eee3" stroke-opacity=".28" stroke-width="1"/>
</svg>`;

/** The installed store's identity, used across the planner chrome. */
const store = () => activeStore().bundle;
const isDemoStore = () => store().id === 'meridian-market';
const storeName = () => store().name;
const storeSize = () => store().size;
const storeIsStudio = () => publishedStoreId() !== 'meridian-market';

export function topbar(screen: Screen): string {
  const nav = (id: Screen, label: string, action: string, disabled = false) => {
    const active = screen === id || (id === 'group' && screen === 'group-live');
    return `
    <button class="topnav-link ${active ? 'is-active' : ''}" data-action="${action}" ${disabled ? 'disabled' : ''} ${active ? 'aria-current="page"' : ''}>
      <span class="nav-dot"></span>${label}
    </button>`;
  };

  return `
    <div class="topbar-inner">
      <button class="brand" data-action="home" aria-label="GroceryRun — go to the list">
        <span class="brand-mark">${logoSvg}</span>
        <span class="brand-word">GroceryRun</span>
        <span class="brand-sub">${esc(storeName())}</span>
      </button>
      <nav class="topnav" aria-label="Main">
        ${nav('home', 'The list', 'home')}
        ${nav('plan', 'Plan', 'nav-plan', !S.plan)}
        ${nav('shop', 'Shop', 'resume-or-start', !S.plan)}
        ${nav('group', 'Group', 'open-group', !S.items.length)}
      </nav>
      <div class="topbar-right">
        <span class="store-pill"><i></i> <b>${esc(storeName())}</b> <span>${esc(storeSize())}</span></span>
        <button class="icon-btn install-btn" data-action="install" title="Install GroceryRun" aria-label="Install GroceryRun" hidden>
          ${icon('download', 17)}
        </button>
        <button class="icon-btn" data-action="open-twin" title="Open the 3D ${isDemoStore() ? 'twin' : 'preview'}" aria-label="Open the 3D ${isDemoStore() ? 'twin' : 'preview'}">
          ${icon('cube', 18)}
        </button>
        <button class="icon-btn" data-action="open-studio" title="Author a store in Store Studio" aria-label="Author a store in Store Studio">
          ${icon('store', 18)}
        </button>
      </div>
    </div>`;
}

export function homeView(): string {
  const preview = homePreviewHtml(S.rawList);
  const sampleButtons = SAMPLES.map(
    (sample, index) => `
      <button class="sample-chip ${index === 0 && !S.rawList ? 'is-suggested' : ''}" data-action="sample" data-sample="${index}">
        <span>${esc(sample.name)}</span><small>${esc(sample.note)}</small>
      </button>`,
  ).join('');

  return `
  <section class="home-page">
    <div class="home-hero">
      <div class="home-copy">
        <p class="kicker reveal"><span class="rule"></span> The shopping optimizer · ${esc(storeName())}</p>
        <h1 class="reveal d1">The grocery run,<br><em>solved.</em></h1>
        <p class="lede reveal d2">
          Paste a list. GroceryRun walks the store before you do — heavy things
          where they belong, the cold run kept in one window, and one calm
          instruction at a time.
        </p>
        <div class="hero-points reveal d3">
          <span>${icon('route', 15)} One route, not forty decisions</span>
          <span>${icon('weight', 15)} Heavy base · soft on top</span>
          <span>${icon('mic', 15)} Hands-free in the aisles</span>
        </div>
        <p class="hero-fine reveal d4">${icon('lock', 13)} Local-first. No account, no tracking. Your list stays on this device unless you join a room.</p>
      </div>

      <div class="list-card reveal d2" id="list-card">
        <div class="list-head">
          <div>
            <p class="eyebrow">Your list</p>
            <h2>What's for the week?</h2>
          </div>
          <span class="list-count" id="list-count">${previewCount(S.rawList)}</span>
        </div>
        <form data-form="list" autocomplete="off">
          <label class="sr-only" for="list-input">Grocery list</label>
          <textarea id="list-input" name="list" rows="7" placeholder="milk&#10;sourdough&#10;2 onions, garlic&#10;chicken for Sunday…">${esc(S.rawList)}</textarea>
          <div class="list-preview" id="list-preview">${preview}</div>
          <div class="samples">
            <span class="samples-label">Or try</span>
            ${sampleButtons}
          </div>
          <button class="btn primary wide" type="submit">
            <span>Plan my run</span><span class="btn-arrow">${icon('arrow', 18)}</span>
          </button>
        </form>
        <p class="fine">${icon('store', 13)} ${esc(storeName())}, tonight · ${store().stops.length + store().checkouts.length} stops · ${store().levels.length} ${store().levels.length === 1 ? 'level' : 'levels'}</p>
      </div>
    </div>

    <div class="home-strip">
      <div class="strip-cell">
        <span class="strip-num">01</span>
        <div><h3>A route, not a list</h3><p>Forty stops become six readable phases. The map shows the shape before your feet do.</p></div>
      </div>
      <div class="strip-cell">
        <span class="strip-num">02</span>
        <div><h3>Cold in one window</h3><p>Frozen and chilled items are clustered late — but never so late that the ice cream suffers.</p></div>
      </div>
      <div class="strip-cell">
        <span class="strip-num">03</span>
        <div><h3>Replanned live</h3><p>Item missing? Substituted? Moved? The route bends around it from where you're standing.</p></div>
      </div>
    </div>

    <section class="home-fieldnote">
      <div class="fieldnote-map">
        <div class="map-frame">${renderMiniMap()}</div>
        <span class="map-tag">${esc(storeName())} · ${isDemoStore() ? 'the demo floor' : 'authored in Studio'}</span>
      </div>
      <div class="fieldnote-copy">
        <p class="kicker"><span class="rule"></span> Under the hood</p>
        <h2>A real solver,<br>not a checklist.</h2>
        <p>
          The route is solved on the actual walkable floorplan, with a cost model
          for distance, turns, carrying, cold-chain time, fragile stacking and
          bagging order. Three profiles let you choose what to optimise.
        </p>
        <div class="feature-grid">
          <div class="feature"><span>${icon('compass', 18)}</span><h4>One-way friendly</h4><p>Reversals carry their own cost, so the route stops doubling back.</p></div>
          <div class="feature"><span>${icon('bag', 18)}</span><h4>Bag plan included</h4><p>Cart or basket, cold bags, heavy base, and the soft things on top.</p></div>
          <div class="feature"><span>${icon('users', 18)}</span><h4>Split with friends</h4><p>Three routes, balanced finish times, one checkout rendezvous.</p></div>
        </div>
      </div>
    </section>

    <section class="home-steps">
      <p class="kicker"><span class="rule"></span> How a run goes</p>
      <div class="steps-grid">
        <div class="step"><span>1</span><h3>Paste it</h3><p>Write it like you'd text a friend. Quantities, brands and “a few” all work.</p></div>
        <div class="step"><span>2</span><h3>Read the shape</h3><p>Get the route, the parking plan, the cold window and the reason for every move.</p></div>
        <div class="step"><span>3</span><h3>Follow one line</h3><p>At each stop, one instruction. Found it, swap it, skip it — the route re-draws.</p></div>
      </div>
      <div class="steps-quote">
        <p>“The best shopping list is not a list. It's a route you can stop thinking about.”</p>
        <span>— the GroceryRun field notes</span>
      </div>
    </section>

    ${siteFoot()}
  </section>`;
}

function previewCount(raw: string): string {
  const parsed = listForPreview(raw);
  return parsed.items.length ? `${parsed.items.length}` : '—';
}

export function homePreviewHtml(raw: string): string {
  const parsed = listForPreview(raw);
  const aggs = aggregateItems(parsed.items);
  const cart = needsCart(parsed.items);
  const weight = parsed.items.reduce((sum, item) => sum + itemWeight(item), 0);
  const unresolved = parsed.unresolved.filter((row) => !S.ignored.includes(row.raw));

  if (!parsed.items.length && !unresolved.length) {
    return `<p class="preview-empty">Start with a few lines — or borrow one of ours below.</p>`;
  }

  const names = parsed.items.slice(0, 5).map((item) => `<span class="preview-item">${esc(item.def.name)}</span>`).join('');
  const more = parsed.items.length > 5 ? `<span class="preview-more">+${parsed.items.length - 5}</span>` : '';
  const unresolvedBlock = unresolved.length
    ? `<div class="unresolved">
        <p class="unresolved-head">${icon('info', 14)} We couldn't place ${plural(unresolved.length, 'line')}.</p>
        ${unresolved.slice(0, 3).map((row) => `
          <div class="unresolved-row">
            <span class="unresolved-raw">${esc(row.raw)}</span>
            <div class="unresolved-picks">
              ${row.suggestions.slice(0, 2).map((suggestion) => `<button type="button" class="tiny-choice" data-action="resolve" data-raw="${esc(row.raw)}" data-item="${esc(suggestion.id)}">${esc(suggestion.name)}</button>`).join('')}
              <button type="button" class="tiny-choice is-skip" data-action="ignore-unresolved" data-raw="${esc(row.raw)}">Leave out</button>
            </div>
          </div>`).join('')}
      </div>`
    : '';

  return `
    <div class="preview-summary">
      <span><strong>${plural(parsed.items.length, 'item')}</strong> across ${plural(aggs.length, 'stop')}</span>
      <span class="preview-dot">·</span>
      <span>${cart ? '1 cart' : '1 basket'}</span>
      <span class="preview-dot">·</span>
      <span>${weight.toFixed(1)} kg</span>
    </div>
    <div class="preview-names">${names}${more}</div>
    ${unresolvedBlock}`;
}

export function siteFoot(): string {
  return `
  <footer class="site-foot">
    <div class="foot-brand">
      <span class="foot-mark">${logoSvg}</span>
      <div><strong>GroceryRun</strong><span>A calmer way round the supermarket.</span></div>
    </div>
    <div class="foot-meta">
      <span>${isDemoStore() ? 'Meridian Market is fictional. The solver is not.' : `${esc(storeName())} was authored in Store Studio. The solver is not fictional.`}</span>
      <span>Built with TypeScript · works offline · local-first</span>
    </div>
    <div class="foot-links">
      <button data-action="open-twin">${icon('cube', 14)} The 3D ${isDemoStore() ? 'twin' : 'preview'}</button>
      <button data-action="open-studio">${icon('store', 14)} Store Studio</button>
      <span>v1.0 · 2026</span>
    </div>
  </footer>`;
}

// ------------------------------------------------------------------ plan view

function planMetric(label: string, value: string, note: string): string {
  return `<div class="metric"><span class="metric-label">${esc(label)}</span><span class="metric-value">${esc(value)}</span><span class="metric-note">${esc(note)}</span></div>`;
}

function profileTabs(): string {
  return `<div class="seg profile-tabs" role="group" aria-label="Route profile">
    ${(Object.keys(PROFILES) as (keyof typeof PROFILES)[]).map((id) => {
      const profile = PROFILES[id];
      const cached = S.plans[id];
      return `<button data-action="profile" data-profile="${id}" class="${S.profile === id ? 'on' : ''}" aria-pressed="${S.profile === id}">
        <span>${esc(profile.label)}</span>
        <small>${cached ? preciseDuration(cached.duration) : '—'}</small>
      </button>`;
    }).join('')}
  </div>`;
}

function itemChip(item: LineItem): string {
  const def = item.def;
  const dot =
    def.temp === 'frozen' ? '#6b93a8' : def.temp === 'chilled' ? '#7f96a0' :
    def.chemical ? '#7a4a57' : def.heavy ? '#10382c' : def.fragile >= 0.6 ? '#c0603c' : '#b6a98e';
  return `<span class="chip" title="${esc(def.name)}${item.qty > 1 ? ` × ${item.qty}` : ''}">
    <i style="background:${dot}"></i>${item.qty > 1 ? `<b>${item.qty}×</b> ` : ''}${esc(def.name)}
  </span>`;
}

function stopRow(stop: TripStop, index: number): string {
  return `<div class="stop-row" data-stop-id="${esc(stop.id)}" id="stop-${esc(stop.id)}">
    <span class="stop-index">${index + 1}</span>
    <div class="stop-copy">
      <div class="stop-title">
        <strong>${esc(stop.short)}</strong>
        ${levelOf(stop.level) > 0
          ? `<span class="stop-level">↑ ${esc(levelShort(stop.level))}</span>`
          : `<span class="stop-zone">${esc(stop.zoneLabel)}${stop.aisle ? ` · Aisle ${stop.aisle}` : ''}</span>`}
        <span class="stop-eta">${stop.eta > 20 ? `in ${minutes(stop.eta)}` : 'start here'}</span>
      </div>
      <p class="stop-shelf">${icon('pin', 12)} ${esc(stop.shelf ?? 'Ask a colleague — it moves.')}</p>
      <div class="chips">${stop.items.map(itemChip).join('')}</div>
    </div>
  </div>`;
}

function bagCard(bag: Bag): string {
  const layer = (position: 'top' | 'middle' | 'bottom') => {
    const items = bag.layers.find((l) => l.position === position)?.items ?? [];
    if (!items.length) return '';
    const names = items.slice(0, 3).map((i) => esc(i.def.name)).join(', ');
    const more = items.length > 3 ? ` +${items.length - 3}` : '';
    return `<div class="bag-layer"><span>${position}</span><p>${names}${more}</p></div>`;
  };
  return `<div class="bag-card bag-${bag.kind}">
    <div class="bag-card-head">
      <span class="bag-symbol">${icon(bag.kind === 'cold' ? 'snow' : bag.kind === 'chemical' ? 'chemical' : 'bag', 16)}</span>
      <div><strong>${esc(bag.label)}</strong><span>${bag.kind} · ${bag.weight.toFixed(1)} kg · ${bag.volume.toFixed(1)} L</span></div>
    </div>
    <div class="bag-layers">${layer('bottom')}${layer('middle')}${layer('top')}</div>
  </div>`;
}

function bagSection(plan: RoutePlan): string {
  const bag = plan.bagPlan;
  return `<section class="panel bag-panel">
    <div class="panel-head">
      <div><p class="kicker"><span class="rule"></span> At the till</p><h2>Pack it once, properly.</h2></div>
      <span class="bag-summary">${esc(bag.summary)}</span>
    </div>
    <p class="panel-deck">${esc(bag.entry)}</p>
    <div class="bag-grid">${bag.bags.map(bagCard).join('') || '<p class="empty-note">No bags needed for this run.</p>'}</div>
    ${bag.tips.length ? `<ul class="tip-list">${bag.tips.map((tip) => `<li>${icon('spark', 13)} ${esc(tip)}</li>`).join('')}</ul>` : ''}
  </section>`;
}

function checkoutPanel(plan: RoutePlan): string {
  const lane = plan.checkout;
  const wait = lane.serviceWait ?? 60;
  return `<section class="checkout-panel">
    <div class="checkout-mark">${icon('flag', 20)}</div>
    <div class="checkout-copy">
      <p class="kicker">Checkout</p>
      <h3>${esc(lane.name)}</h3>
      <p>${lane.id.startsWith('self') ? 'Self-checkout is usually quicker for a small run.' : `Aim for this lane — roughly ${minutes(wait)} in the queue at this hour.`}</p>
    </div>
    <div class="checkout-meta">
      <span>${icon('clock', 14)} arrive ~${minutes(lane.eta)}</span>
      <span>${icon('bag', 14)} ${esc(plan.bagPlan.summary)}</span>
    </div>
  </section>`;
}

function whyPanel(plan: RoutePlan): string {
  const bullets = plan.why.map((line, index) => `<li><span>${String(index + 1).padStart(2, '0')}</span><p>${esc(line)}</p></li>`).join('');
  return `<section class="why-panel">
    <div class="why-head">
      <span class="why-icon">${icon('spark', 18)}</span>
      <div><p class="kicker light">The reasoning</p><h2>Why this order</h2></div>
      <span class="why-profile">${esc(PROFILES[plan.profile].label)}</span>
    </div>
    <p class="why-deck">${esc(PROFILES[plan.profile].blurb)}</p>
    <ol class="why-list">${bullets}</ol>
  </section>`;
}

function comparePanel(): string {
  const ids: (keyof typeof PROFILES)[] = ['quickest', 'gentlest', 'bagging'];
  const durations = ids.map((id) => S.plans[id]?.duration ?? 0);
  const max = Math.max(...durations, 1);
  return `<div class="compare-card">
    <p class="eyebrow">Three ways round</p>
    <div class="compare-rows">
      ${ids.map((id) => {
        const plan = S.plans[id];
        return `<button class="compare-row ${S.profile === id ? 'is-active' : ''}" data-action="profile" data-profile="${id}">
          <span class="compare-name">${esc(PROFILES[id].label)}</span>
          <span class="compare-bar"><i style="width:${plan ? Math.max(8, Math.round((plan.duration / max) * 100)) : 0}%"></i></span>
          <span class="compare-value">${plan ? preciseDuration(plan.duration) : '—'}</span>
        </button>`;
      }).join('')}
    </div>
    <p class="compare-note">Same list, different priorities. Pick the run that fits the day.</p>
  </div>`;
}

export function planView(): string {
  const plan = S.plan;
  if (!plan) return emptyPlanView();
  const midRun = S.startedAt !== null;
  const left = midRun ? S.items.filter((item) => !S.doneItems.has(item.key)) : plan.items;
  const title = midRun
    ? `The rest of your run.`
    : plan.stops.length
      ? `${duration(plan.duration)}, ${dist(plan.distance)}.`
      : `A very short run.`;
  const sub = midRun
    ? `${plural(left.length, 'item')} left across ${plural(plan.stops.length, 'stop')}. Replanned from where you stopped.`
    : `${plural(plan.items.length, 'item')} across ${plural(plan.stops.length, 'stop')} and ${plural(plan.phases.length, 'phase')}. ${plan.why[0] ?? ''}`;
  const saved = plan.metrics.savedSeconds;
  const cold = plan.metrics.coldMinutes;
  const stopCount = plan.stops.length;

  return `
  <div class="plan-page">
    ${midRun ? `<div class="run-banner">
      <span class="live-dot"></span>
      <span><strong>Mid-run</strong> · ${plural(S.doneItems.size, 'item')} handled · ${plural(stopCount, 'stop')} left</span>
      <button class="btn small primary" data-action="resume-shop">Resume the run ${icon('arrow', 14)}</button>
    </div>` : ''}
    <header class="plan-head">
      <div class="plan-intro">
        <p class="kicker"><span class="rule"></span> ${midRun ? `Live route · ${esc(storeName())}` : `Your run · ${esc(storeName())}`}</p>
        <h1>${esc(title)}</h1>
        <p class="lede">${esc(sub)}</p>
      </div>
      <div class="plan-actions">
        ${profileTabs()}
        <div class="action-row">
          <button class="btn primary" data-action="${midRun ? 'resume-shop' : 'start-shop'}">
            ${midRun ? 'Resume shopping' : 'Start shopping'} ${icon('arrow', 17)}
          </button>
          <button class="btn ghost" data-action="open-group">${icon('users', 16)} Split with friends</button>
          <button class="btn ghost icon-only" data-action="open-twin" title="Open the 3D route" aria-label="Open the 3D route">${icon('cube', 17)}</button>
          <button class="btn link" data-action="home">Edit list</button>
        </div>
      </div>
    </header>

    <div class="metric-row">
      ${planMetric('Door to door', duration(plan.duration), 'including counters & till')}
      ${planMetric('Walked', dist(plan.distance), `${stopCount} stops · ${plan.breakdown.reversalsCount} reversals`)}
      ${planMetric('Saved', saved > 20 ? `${Math.round(saved / 60)} min` : '—', 'against list order')}
      ${planMetric('Cold window', cold > 0 ? `${Math.round(cold)} min` : '—', 'frozen → checkout')}
    </div>

    <div class="plan-layout">
      <div class="plan-col">
        ${whyPanel(plan)}

        <section class="phases">
          <div class="section-head">
            <div><p class="kicker"><span class="rule"></span> The route</p><h2>${plural(plan.phases.length, 'readable phase')}</h2></div>
            <span class="section-meta">${plural(plan.stops.length, 'stop')} · ${dist(plan.distance)}</span>
          </div>
          ${plan.phases.map((phase) => `
            <article class="phase">
              <div class="phase-rail"><span class="phase-num">${String(phase.index).padStart(2, '0')}</span><span class="phase-line"></span></div>
              <div class="phase-body">
                <header class="phase-head">
                  <div><p class="phase-kicker">${esc(phase.kicker)}</p><h3>${esc(phase.title)}</h3></div>
                  <span class="phase-meta">${minutes(phase.end - phase.start)} · ${Math.round(phase.distance)} m</span>
                </header>
                ${phase.stops.map((stop) => stopRow(stop, plan.stops.indexOf(stop))).join('')}
              </div>
            </article>`).join('')}
        </section>

        ${bagSection(plan)}
        ${checkoutPanel(plan)}
      </div>

      <aside class="map-col">
        <figure class="map-card">
          <div class="map-head">
            <div><p class="kicker light">The floor</p><h2>One look, whole run</h2></div>
            <button class="map-tool" data-action="open-twin">${icon('cube', 15)} 3D route</button>
          </div>
          <div class="map-stage">${renderMap({
            plan,
            current: midRun ? S.current : null,
            doneStops: S.doneStops,
            trail: S.trail,
            anchor: midRun && S.anchor ? { x: S.anchor.point.x, z: S.anchor.point.z, level: S.anchor.level, label: S.anchor.label } : null,
            ariaLabel: `${storeName()} floor plan with the optimised shopping route`,
          })}</div>
          <figcaption class="map-foot">
            <span><i class="legend-line"></i> Route</span>
            <span><i class="legend-dot"></i> Stop</span>
            <span><i class="legend-flag">${icon('flag', 12)}</i> Checkout</span>
            <span class="map-hint">${icon('info', 12)} Tap a number to jump to the stop.</span>
          </figcaption>
        </figure>

        ${!midRun ? comparePanel() : `
          <div class="compare-card">
            <p class="eyebrow">Mid-run</p>
            <p class="midrun-line">${plural(S.doneStops.length, 'stop')} done · ${plural(S.items.filter((i) => !S.doneItems.has(i.key)).length, 'item')} left</p>
            <div class="mini-progress"><i style="width:${pct(progress())}"></i></div>
            <p class="compare-note">The route was re-solved from your last stop. Skip something and it bends again.</p>
          </div>`}

        <div class="map-notes">
          <h3>Good to know</h3>
          <ul>
            <li>${icon('clock', 14)} The clock includes service counters and the queue, not just walking.</li>
            <li>${icon('weight', 15)} Heavy items are a soft cost, not a hard “last” rule — sometimes early is smarter.</li>
            <li>${icon('refresh', 14)} Every change re-solves the remainder from where you stand.</li>
          </ul>
        </div>

        <div class="twin-teaser" data-action="open-twin">
          <div class="twin-teaser-art">${renderMiniMap()}</div>
          <div><p class="eyebrow">See it for real</p><h3>${isDemoStore() ? 'Walk the route in the 3D twin.' : 'Walk the authored floor in 3D.'}</h3><span>${icon('cube', 13)} Open the store preview</span></div>
        </div>
      </aside>
    </div>
  </div>`;
}

function emptyPlanView(): string {
  return `<div class="empty-page">
    <p class="kicker">Nothing to route yet</p>
    <h1>Start with a list.</h1>
    <p>Add a few lines and we'll walk the store before you do.</p>
    <button class="btn primary" data-action="home">Back to the list ${icon('arrow', 16)}</button>
  </div>`;
}

// ------------------------------------------------------------------ shop view

function legToCurrent(plan: RoutePlan): Leg | null {
  const index = currentIndex();
  if (index < 0) return null;
  const offset = plan.cartStop ? 1 : 0;
  return plan.legs[offset + index] ?? null;
}

function shopItemRow(item: LineItem): string {
  const done = S.doneItems.has(item.key);
  return `<li class="shop-item ${done ? 'is-done' : ''}" data-shop-item="${esc(item.key)}">
    <button class="check-btn" data-action="toggle-item" data-key="${esc(item.key)}" aria-pressed="${done}" aria-label="${done ? 'Unmark' : 'Mark'} ${esc(item.def.name)} as found">
      ${icon('check', 15)}
    </button>
    <div class="shop-item-body">
      <div class="shop-item-name">${item.qty > 1 ? `<b>${item.qty}×</b>` : ''} ${esc(item.def.name)}</div>
      <div class="shop-item-tags">${tagRow(item)}${item.def.unit ? `<span class="tag tag-plain">${esc(item.def.unit)}</span>` : ''}</div>
    </div>
    <div class="shop-item-tools">
      <button data-action="swap-prompt" data-key="${esc(item.key)}" ${done ? 'disabled' : ''}>${icon('swap', 12)} Swap</button>
      <button data-action="move-prompt" data-key="${esc(item.key)}" ${done ? 'disabled' : ''}>${icon('move', 12)} Moved</button>
      <button data-action="skip-prompt" data-key="${esc(item.key)}" ${done ? 'disabled' : ''}>${icon('skip', 12)} Skip</button>
    </div>
  </li>`;
}

function upNext(plan: RoutePlan, index: number): string {
  const next = plan.stops.slice(index + 1, index + 4);
  if (!next.length) return '';
  return `<div class="up-next">
    <p class="eyebrow">Then</p>
    <ol>
      ${next.map((stop) => `<li><span>${esc(stop.short)}</span><small>${plural(stop.items.length, 'item')}</small></li>`).join('')}
    </ol>
  </div>`;
}

export function shopView(): string {
  const plan = S.plan;
  if (!plan) return emptyPlanView();
  const stop = currentStop();
  const index = currentIndex();
  const entry = !S.entryDone && plan.cartStop;
  const checkout = !stop && isAtCheckout();
  const visited = S.doneStops.length;
  const currentNumber = Math.min(initialStopCount(), visited + 1);
  const pctDone = pct(progress());
  let focus = '';

  if (entry) {
    const first = plan.stops[0];
    focus = `<div class="shop-kicker"><span class="stop-pip">0</span> Before the first aisle</div>
      <h1>Take a ${plan.cartStop?.id === 'baskets' ? 'basket' : 'cart'}.</h1>
      <p class="shop-direction">${esc(plan.cartStop?.shelf ?? 'By the doors')} · ${plan.cartStop?.id === 'baskets' ? 'A basket is enough for this list.' : 'The list is heavy enough to earn wheels.'}</p>
      ${first ? `<p class="shop-note">${icon('pin', 13)} First stop after this: <strong>${esc(first.short)}</strong> — ${esc(first.shelf ?? '')}</p>` : ''}`;
  } else if (checkout) {
    const lane = checkoutStop();
    const bags = S.initialPlan?.bagPlan ?? plan.bagPlan;
    focus = `<div class="shop-kicker"><span class="stop-pip">${icon('flag', 10)}</span> Last stop</div>
      <h1>${esc(lane.short)}.</h1>
      <p class="shop-direction">${esc(lane.name)} · ${minutes(lane.serviceWait ?? 60)} queue · ${esc(bags.summary)}</p>
      <p class="shop-note">${icon('bag', 13)} ${esc(bags.entry)}</p>`;
  } else if (stop) {
    const direction = legToCurrent(plan);
    focus = `<div class="shop-kicker"><span class="stop-pip">${currentNumber}</span> Stop ${currentNumber} of ${initialStopCount()} · ${esc(stop.zoneLabel)}</div>
      <h1>${esc(stop.short)}.</h1>
      <p class="shop-direction">${esc(direction ? describeLeg(direction) : 'It is only a few steps away.')}</p>
      <p class="shop-note">${icon('pin', 13)} ${esc(stop.shelf ?? 'Ask a colleague — the shelf may have moved.')} ${stop.aisle && !(stop.shelf ?? '').toLowerCase().includes(`aisle ${stop.aisle}`) ? `<span>· Aisle ${stop.aisle}</span>` : ''}</p>`;
  }

  return `
  <div class="shop-page">
    <div class="shop-progress">
      <div class="shop-progress-left">
        <span class="live-dot"></span>
        <span class="shop-progress-label">${entry ? 'Collecting the wheels' : checkout ? 'At the till' : 'Live run'}</span>
        <span class="shop-progress-meta">${S.doneItems.size} of ${S.items.length} picked · ${plural(S.skipped.length, 'change')}</span>
      </div>
      <div class="progress-track"><i style="width:${pctDone}"></i></div>
      <button class="btn small ghost shop-pause" data-action="pause-run">${icon('pause', 13)} Pause</button>
    </div>

    <div class="shop-layout">
      <section class="shop-main">
        <div class="shop-focus">
          ${focus}
        </div>

        ${entry ? `
          <div class="shop-entry-preview">
            ${plan.stops.slice(0, 3).map((s, i) => `<div class="entry-stop"><span>${i + 1}</span><div><strong>${esc(s.short)}</strong><small>${plural(s.items.length, 'item')}</small></div></div>`).join('')}
          </div>
          <div class="shop-primary-row">
            <button class="btn primary large" data-action="take-cart">Got it — start the run ${icon('arrow', 18)}</button>
            <button class="btn ghost" data-action="lost">${icon('compass', 15)} Where am I?</button>
          </div>
        ` : checkout ? `
          <div class="checkout-big">
            <div class="checkout-figure">${icon('flag', 30)}</div>
            <div class="checkout-facts">
              <div><span>Lane</span><strong>${esc(checkoutStop().short)}</strong></div>
              <div><span>Queue</span><strong>${minutes(checkoutStop().serviceWait ?? 60)}</strong></div>
              <div><span>Bags</span><strong>${esc(plan.bagPlan.summary)}</strong></div>
            </div>
          </div>
          <div class="shop-primary-row">
            <button class="btn primary large" data-action="finish-run">Check out — finish the run ${icon('flag', 17)}</button>
            <button class="btn ghost" data-action="open-group">${icon('users', 15)} Split the next one</button>
          </div>
          <p class="shop-fine">${icon('spark', 12)} Nothing left on the list. Take your time at the till.</p>
        ` : stop ? `
          <ul class="shop-items">
            ${stop.items.map(shopItemRow).join('')}
          </ul>
          <div class="shop-primary-row">
            <button class="btn primary large" data-action="done-stop">Done here — next stop ${icon('arrow', 18)}</button>
            <button class="btn ghost" data-action="lost">${icon('compass', 15)} Where am I?</button>
          </div>
          <p class="shop-fine">${icon('refresh', 12)} Skipped or substituted something? The route re-solves from this stop.</p>
          ${upNext(plan, index)}
        ` : `
          <p class="empty-note">The route is complete. Head to the checkout.</p>
          <button class="btn primary" data-action="finish-run">Finish run</button>
        `}

        <div class="shop-voice-row">
          ${pttBlock()}
          <button class="btn ghost small" data-action="speak-stop">${icon('sound', 14)} Read this stop</button>
        </div>

        <div class="shop-tools-mobile">
          ${voiceButton()}
          <button class="tool-row" data-action="toggle-ptt">${icon('mic', 16)}<span><strong>Push to talk</strong><small>${S.pttOn ? 'On · hold to speak' : 'Off · tap to enable'}</small></span></button>
        </div>
      </section>

      <aside class="shop-side">
        <figure class="map-card shop-map-card">
          <div class="map-head">
            <div><p class="kicker light">Remaining route</p><h2>${entry ? 'The shape of the shop' : `${plural(plan.stops.length, 'stop')} to go`}</h2></div>
            <button class="map-tool" data-action="open-twin">${icon('cube', 15)} 3D</button>
          </div>
          <div class="map-stage">${renderMap({
            plan,
            current: stop?.id ?? null,
            doneStops: S.doneStops,
            trail: S.trail,
            anchor: S.anchor ? { x: S.anchor.point.x, z: S.anchor.point.z, level: S.anchor.level, label: S.anchor.label } : null,
            numberOffset: visited,
            compact: false,
            ariaLabel: `The remaining route through ${storeName()}`,
          })}</div>
          <figcaption class="map-foot">
            <span><i class="legend-you"></i> You</span>
            <span><i class="legend-dot"></i> Next</span>
            <span><i class="legend-line"></i> Remaining</span>
          </figcaption>
        </figure>

        <div class="shop-tool-card">
          <p class="eyebrow">Hands-free</p>
          ${voiceButton()}
          <button class="tool-row" data-action="toggle-ptt">${icon('mic', 16)}<span><strong>Push to talk</strong><small>${S.pttOn ? 'On · hold the mic' : 'Off · tap to enable'}</small></span></button>
          <button class="tool-row" data-action="speak-stop">${icon('sound', 16)}<span><strong>Read this stop</strong><small>One instruction, out loud</small></span></button>
          <button class="tool-row" data-action="lost">${icon('compass', 16)}<span><strong>Where am I?</strong><small>Re-anchor from the nearest sign</small></span></button>
          <button class="tool-row is-quiet" data-action="pause-run">${icon('back', 16)}<span><strong>Pause the run</strong><small>Keep everything as it is</small></span></button>
        </div>
      </aside>
    </div>
  </div>`;
}

function pttBlock(): string {
  if (!pttSupported()) {
    return `<div class="ptt-block is-unsupported">
      <span class="ptt-mic">${icon('mute', 18)}</span>
      <span class="ptt-copy"><strong>Push to talk isn't available here</strong><small>Chrome, Edge and Safari support it. The buttons below still work.</small></span>
    </div>`;
  }
  if (!S.pttOn) {
    return `<button class="ptt-block is-off" data-action="toggle-ptt" type="button">
      <span class="ptt-mic">${icon('mic', 18)}</span>
      <span class="ptt-copy"><strong>Push to talk is off</strong><small>Tap to turn the microphone back on</small></span>
      <span class="ptt-key">Off</span>
    </button>`;
  }
  return `<button class="ptt-block" data-ptt type="button" aria-label="Hold to talk. Try next stop, repeat, skip, or where am I.">
    <span class="ptt-mic">${icon('mic', 18)}</span>
    <span class="ptt-copy"><strong>Hold to talk</strong><small>“Next stop” · “Repeat” · “Skip” · “Where am I?”</small></span>
    <span class="ptt-key">Hold</span>
  </button>`;
}

function voiceButton(): string {
  return `<button class="tool-toggle ${S.voiceOn ? 'is-on' : ''}" data-action="voice" aria-pressed="${S.voiceOn}">
    <span class="tool-toggle-icon">${icon(S.voiceOn ? 'sound' : 'mute', 17)}</span>
    <span><strong>Voice guidance</strong><small>${S.voiceOn ? 'Reading each stop aloud' : 'Tap to read stops aloud'}</small></span>
    <span class="switch"><i></i></span>
  </button>`;
}

// ------------------------------------------------------------------ group view

function shopperCard(shopper: ShopperPlan): string {
  const plan = shopper.plan;
  const stops = plan.stops.slice(0, 4);
  const more = plan.stops.length - stops.length;
  return `<article class="shopper-card" style="--shopper:${shopper.profile.colour}">
    <header class="shopper-head">
      <span class="avatar">${esc(shopper.profile.initials)}</span>
      <div class="shopper-id">
        <h3>${esc(shopper.profile.name)}</h3>
        <button class="pace-chip" data-action="cycle-pace" data-shopper="${esc(shopper.profile.id)}" title="Change pace">${esc(shopper.profile.pace)} pace ${icon('refresh', 10)}</button>
      </div>
      <button class="cart-chip ${shopper.profile.hasCart ? 'is-on' : ''}" data-action="toggle-cart" data-shopper="${esc(shopper.profile.id)}" aria-pressed="${shopper.profile.hasCart}">
        ${icon(shopper.profile.hasCart ? 'cart' : 'basket', 14)} ${shopper.profile.hasCart ? 'Cart' : 'Basket'}
      </button>
    </header>
    ${shopper.profile.needsLift ? `<p class="shopper-tag">${icon('users', 12)} Lift-friendly · quieter aisles</p>` : ''}
    <div class="shopper-metrics">
      <div><span>Items</span><strong>${plan.items.length}</strong></div>
      <div><span>Finish</span><strong>${compactDuration(shopper.finish)}</strong></div>
      <div><span>Fits in</span><strong>${esc(plan.bagPlan.summary)}</strong></div>
    </div>
    <ol class="shopper-stops">
      ${stops.map((stop, i) => `<li><span class="shop-dot">${i + 1}</span><strong>${esc(stop.short)}</strong><small>${plural(stop.items.length, 'item')}${levelOf(stop.level) > 0 ? ' · ↑' : ''}</small></li>`).join('')}
      ${more > 0 ? `<li class="more-stops">+ ${plural(more, 'stop')} more</li>` : ''}
    </ol>
    <div class="shopper-foot">
      <span>${icon('pin', 12)} ${esc(plan.checkout.short)} rendezvous</span>
      <button class="mini-action" data-action="open-twin-plan" data-shopper="${esc(shopper.profile.id)}">${icon('cube', 13)} 3D route</button>
    </div>
  </article>`;
}

export function groupView(): string {
  const group = S.group;
  if (!group) {
    return `<div class="empty-page">
      <p class="kicker">Group run</p>
      <h1>Add a list first.</h1>
      <p>We'll split it fairly, then bring everyone back to one till.</p>
      <button class="btn primary" data-action="home">Back to the list ${icon('arrow', 16)}</button>
    </div>`;
  }
  const max = Math.max(...group.shoppers.map((s) => s.finish), 1);
  const items = group.shoppers.reduce((sum, s) => sum + s.plan.items.length, 0);
  return `
  <div class="group-page">
    <header class="group-head">
      <div class="group-intro">
        <p class="kicker"><span class="rule"></span> Group run · ${plural(group.shoppers.length, 'shopper')}</p>
        <h1>Many hands.<br><em>One finish line.</em></h1>
        <p class="lede">
          ${plural(items, 'item')} split by weight, pace and what each person actually
          wants to fetch. Service counters are claimed once. Everyone meets at
          ${esc(group.lane)} when the last shopper is done.
        </p>
        <div class="group-actions">
          ${S.groupRun
            ? `<button class="btn primary" data-action="${S.groupRun.endedAt ? 'start-group-run' : 'resume-group-run'}">${icon('play', 15)} ${S.groupRun.endedAt ? 'Start a new room' : `Resume room ${esc(S.groupRun.code)}`}</button>`
            : `<button class="btn primary" data-action="start-group-run">${icon('play', 15)} Start the group run</button>`}
          <button class="btn ghost" data-action="open-twin-plan" data-shopper="${esc(group.shoppers[0]?.profile.id ?? '')}">${icon('cube', 15)} Walk ${esc(group.shoppers[0]?.profile.name ?? 'the first route')}'s route</button>
          <button class="btn ghost" data-action="join-room-dialog">${icon('users', 15)} Join a room</button>
          <button class="btn ghost" data-action="plan">${icon('list', 15)} Back to the plan</button>
        </div>
      </div>
      <div class="group-stats">
        <div class="gs"><span>Rendezvous</span><strong>${compactDuration(group.rendezvous)}</strong><small>from the doors</small></div>
        <div class="gs"><span>Finish spread</span><strong>${Math.round(group.finishSpread * 100)}%</strong><small>fastest to slowest</small></div>
        <div class="gs"><span>Shared</span><strong>${esc(group.lane)}</strong><small>everyone checks out here</small></div>
      </div>
    </header>

    <section class="balance-card">
      <div class="balance-head"><div><p class="eyebrow">Fair share</p><h2>Everyone lands together.</h2></div><span>${plural(items, 'item')} · ${Math.round(group.finishSpread * 100)}% spread</span></div>
      <div class="balance-rows">
        ${group.shoppers.map((shopper) => `<div class="balance-row" style="--shopper:${shopper.profile.colour}">
          <span class="balance-name">${esc(shopper.profile.name)}</span>
          <div class="balance-track"><i style="width:${Math.max(8, Math.round((shopper.finish / max) * 100))}%"></i><b style="left:${Math.max(8, Math.round((shopper.finish / max) * 100))}%"></b></div>
          <span class="balance-time">${compactDuration(shopper.finish)}</span>
        </div>`).join('')}
      </div>
      <div class="balance-scale"><span>Doors</span><span>Rendezvous · ${compactDuration(group.rendezvous)}</span></div>
    </section>

    <div class="shopper-grid">
      ${group.shoppers.map(shopperCard).join('')}
    </div>

    <figure class="group-map-card">
      <div class="map-head">
        <div><p class="kicker light">All three routes</p><h2>Two floors, three threads</h2></div>
        <div class="shopper-legend">
          ${group.shoppers.map((s) => `<span><i style="background:${s.profile.colour}"></i>${esc(s.profile.name)}</span>`).join('')}
        </div>
      </div>
      <div class="group-map-stage">${renderMap({ group, ariaLabel: `Three shopper routes across the ${storeName()} floor plan` })}</div>
      <figcaption class="map-foot">
        <span><i class="legend-dot"></i> Each shopper's stops</span>
        <span><i class="legend-flag">${icon('flag', 12)}</i> Shared checkout · ${esc(group.lane)}</span>
        <span class="map-hint">Balance first, then the shortest way round.</span>
      </figcaption>
    </figure>

    ${group.shared.length ? `<div class="shared-notes">
      ${group.shared.map((note) => `<span>${icon('spark', 13)} ${esc(note)}</span>`).join('')}
    </div>` : ''}

    <div class="group-footnote">
      <p>${icon('info', 13)} Start the room to see live status. A phone that joins with the code gets this list and split automatically. With no server configured it syncs across tabs on this device; connect the included Cloudflare Worker for separate phones.</p>
      <button class="btn link" data-action="open-group" title="Re-plan with current settings">${icon('refresh', 13)} Rebalance</button>
    </div>
  </div>`;
}

// ------------------------------------------------------------------ group live

function liveStatusLabel(live: ShopperLive): string {
  if (live.status === 'left') return 'Left the room';
  if (live.status === 'done') return 'Finished';
  if (live.status === 'checkout') return 'At the till';
  if (live.index === 0) return 'First stop';
  return 'On the floor';
}

function liveNextLine(shopper: ShopperPlan, live: ShopperLive): string {
  if (live.status === 'left') return 'Stops handed to the floor';
  if (live.status === 'done') return 'Checked out · waiting at the rendezvous';
  const next = nextTripStop(shopper, live);
  if (!next) return 'Route complete';
  if (live.status === 'checkout') return `Queue at ${next.short}`;
  return `${next.short} · ${plural(next.items.length, 'item')}${levelOf(next.level) > 0 ? ` · ${levelShort(next.level)}` : ''}`;
}

function itemsPreview(stop: TripStop | null): string {
  if (!stop || !stop.items.length) return '';
  const names = stop.items.slice(0, 2).map((item) => item.def.name);
  const extra = stop.items.length - names.length;
  return `${names.join(', ')}${extra > 0 ? ` +${extra}` : ''}`;
}

function groupLiveCard(shopper: ShopperPlan, live: ShopperLive, run: GroupRun): string {
  const plan = shopper.plan;
  const total = plan.stops.length;
  const done = stopsDone(shopper, live);
  const picked = itemsPicked(shopper, live);
  const remaining = remainingSeconds(shopper, live);
  const width = total ? Math.max(live.status === 'shopping' && done === 0 ? 3 : 0, Math.round((done / total) * 100)) : 0;
  const next = nextTripStop(shopper, live);
  const cta = live.status === 'left' ? 'Left the run' : live.status === 'done' ? 'Finished' : live.status === 'checkout' ? 'Mark checked out' : 'Got it';
  const canClaim = Boolean(
    next && live.status === 'shopping' && next.items.length &&
    S.group?.shoppers.some((row) => row.profile.id !== shopper.profile.id && run.live[row.profile.id]?.status === 'shopping'),
  );
  return `<article class="gl-card ${live.status === 'done' ? 'is-done' : ''} ${live.status === 'left' ? 'is-left' : ''}" style="--shopper:${shopper.profile.colour}">
    <header class="gl-card-head">
      <span class="avatar">${esc(shopper.profile.initials)}</span>
      <div class="gl-card-id"><h3>${esc(shopper.profile.name)}</h3><span>${liveStatusLabel(live)}</span></div>
      <span class="gl-carry">${icon(shopper.profile.hasCart ? 'cart' : 'basket', 13)} ${shopper.profile.hasCart ? 'Cart' : 'Basket'}</span>
    </header>
    <div class="gl-next">
      <span class="gl-next-label">${live.status === 'done' ? 'At the rendezvous' : live.status === 'left' ? 'Off the floor' : live.status === 'checkout' ? 'Next' : 'Next stop'}</span>
      <strong>${esc(liveNextLine(shopper, live))}</strong>
      ${next && live.status === 'shopping' ? `<small>${esc(next.zoneLabel)}${next.shelf ? ` · ${esc(next.shelf)}` : ''}</small>` : `<small>${live.status === 'left' ? 'Their remaining stops were handed over.' : `${esc(plan.checkout.short)} · the group meets here`}</small>`}
      ${next && live.status === 'shopping' && next.items.length ? `<span class="gl-next-items">${esc(itemsPreview(next))}</span>` : ''}
    </div>
    <div class="gl-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" aria-label="${esc(shopper.profile.name)}'s stops">
      <i style="width:${width}%"></i>
    </div>
    <div class="gl-meta">
      <span><strong>${done}</strong> / ${total} stops</span>
      <span><strong>${picked}</strong> / ${plan.items.length} items</span>
      <span class="${live.delay ? 'is-late' : ''}">${live.status === 'done' ? 'Done' : live.status === 'left' ? 'Out' : `~${compactDuration(remaining)} left${live.delay ? ` · +${compactDuration(live.delay)}` : ''}`}</span>
    </div>
    <div class="gl-card-foot">
      <button class="btn ${live.status === 'done' || live.status === 'left' ? 'ghost' : 'primary'} small" data-action="group-advance" data-shopper="${esc(shopper.profile.id)}" ${live.status === 'done' || live.status === 'left' ? 'disabled' : ''}>
        ${icon(live.status === 'done' || live.status === 'left' ? 'check' : 'arrow', 14)} ${cta}
      </button>
      ${canClaim ? `<button class="mini-action" data-action="claim-prompt" data-shopper="${esc(shopper.profile.id)}">${icon('tag', 13)} Claim item</button>` : ''}
      ${live.status === 'shopping' && next ? `<button class="mini-action" data-action="handoff-prompt" data-shopper="${esc(shopper.profile.id)}">${icon('users', 13)} Hand off</button>` : ''}
      ${live.status === 'shopping' ? `<button class="mini-action" data-action="leave-prompt" data-shopper="${esc(shopper.profile.id)}">${icon('door', 13)} Leave</button>` : ''}
      <button class="mini-action" data-action="open-twin-plan" data-shopper="${esc(shopper.profile.id)}">${icon('cube', 13)} 3D route</button>
    </div>
  </article>`;
}

export function groupLiveView(): string {
  const group = S.group;
  const run = S.groupRun;
  if (S.joiningRoom && (!group || !run)) {
    return `<div class="group-live-page join-page">
      <div class="join-card">
        <span class="join-mark">${icon('users', 28)}</span>
        <p class="kicker"><span class="rule"></span> Group run · room ${esc(S.joiningRoom)}</p>
        <h1>Waiting for<br><em>the room.</em></h1>
        <p class="lede">The host is sending the list, the shopper split and the routes. Keep this tab open — the room will fill itself in.</p>
        <div class="join-dots" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="join-actions">
          <button class="btn ghost" data-action="cancel-join">${icon('arrow', 15)} Leave the room</button>
          <button class="btn ghost" data-action="connect-sync">${icon('cloud', 15)} Room server</button>
        </div>
        <p class="join-note">${icon('lock', 13)} The room shares the list, names and stop progress — not prices, receipts or audio.</p>
      </div>
    </div>`;
  }
  if (!group || !run) {
    return `<div class="empty-page">
      <p class="kicker">Group run</p>
      <h1>No live room yet.</h1>
      <p>Split the list first, then start the run to see everyone on the floor.</p>
      <button class="btn primary" data-action="open-group">${icon('users', 16)} Plan the group run</button>
    </div>`;
  }
  const done = group.shoppers.filter((row) => run.live[row.profile.id]?.status === 'done').length;
  const finished = runIsDone(run, group);
  const elapsed = ((run.endedAt ?? Date.now()) - run.startedAt) / 1000;
  const picked = group.shoppers.reduce((sum, row) => sum + itemsPicked(row, run.live[row.profile.id] ?? { profileId: row.profile.id, index: 0, status: 'shopping', updatedAt: 0 }), 0);
  const totalItems = group.shoppers.reduce((sum, row) => sum + row.plan.items.length, 0);
  const lastHandoff = [...(run.handoffs ?? [])].sort((a, b) => b.seq - a.seq)[0];
  const lastClaim = [...(run.claims ?? [])].sort((a, b) => b.seq - a.seq)[0];
  const lastRebalance = [...(run.rebalances ?? [])].sort((a, b) => b.seq - a.seq)[0];
  const handedStop = lastHandoff
    ? group.shoppers.flatMap((row) => row.plan.stops).find((stop) => stop.id === lastHandoff.stopId)
    : null;
  const handoffFrom = lastHandoff ? group.shoppers.find((row) => row.profile.id === lastHandoff.from) : null;
  const handoffTo = lastHandoff ? group.shoppers.find((row) => row.profile.id === lastHandoff.to) : null;
  const claimedItem = lastClaim
    ? group.shoppers.flatMap((row) => row.plan.stops).flatMap((stop) => stop.items).find((item) => item.key === lastClaim.itemKey)
    : null;
  const claimFrom = lastClaim ? group.shoppers.find((row) => row.profile.id === lastClaim.from) : null;
  const claimTo = lastClaim ? group.shoppers.find((row) => row.profile.id === lastClaim.to) : null;
  const latestEvent = [
    lastHandoff && handedStop && handoffFrom && handoffTo ? { kind: 'handoff' as const, seq: lastHandoff.seq } : null,
    lastClaim && claimedItem && claimFrom && claimTo ? { kind: 'claim' as const, seq: lastClaim.seq } : null,
    lastRebalance ? { kind: 'rebalance' as const, seq: lastRebalance.seq } : null,
  ].filter((row): row is { kind: 'handoff' | 'claim' | 'rebalance'; seq: number } => Boolean(row))
    .sort((a, b) => b.seq - a.seq)[0];
  const syncLabel = S.syncStatus === 'live' ? 'Cloud room live' : S.syncStatus === 'connecting' ? 'Joining the cloud room' : S.syncStatus === 'error' ? 'Cloud room reconnecting' : 'Same-browser demo';

  return `
  <div class="group-live-page">
    <header class="gl-head">
      <div class="gl-head-copy">
        <p class="kicker"><span class="rule"></span> Group run · room ${esc(run.code)}</p>
        <h1>${finished ? 'Everyone is in.' : 'The run is live.'}<br><em>${finished ? 'One trolley each, one till.' : 'Three aisles, one finish line.'}</em></h1>
        <p class="lede">
          ${finished
            ? `${plural(totalItems, 'item')} picked across ${plural(group.shoppers.length, 'shopper')} in ${compactDuration(elapsed)}. The receipt is ready when you are.`
            : 'Each phone follows its own route. Confirm a stop here and the rest of the group sees it. Everyone meets at the same lane.'}
        </p>
        <div class="gl-actions">
          ${finished
            ? `<button class="btn primary" data-action="start-over">${icon('refresh', 15)} Shop it again</button>
               <button class="btn ghost" data-action="home">${icon('list', 15)} A new list</button>`
            : `<button class="btn ghost" data-action="copy-code">${icon('link', 15)} Copy room ${esc(run.code)}</button>
               <button class="btn ghost" data-action="toggle-group-auto">${icon(run.auto ? 'pause' : 'play', 15)} ${run.auto ? 'Pause demo' : 'Auto demo'}</button>
               <button class="btn ghost" data-action="finish-group-run">${icon('flag', 15)} End run</button>
               <button class="btn link" data-action="rebalance-prompt">${icon('route', 14)} Re-split the rest</button>
               <button class="btn link" data-action="delay-prompt">${icon('clock', 14)} Running late?</button>`}
          <button class="btn link" data-action="open-group">${icon('settings', 14)} Rebalance the plan</button>
        </div>
      </div>
      <div class="gl-stats">
        <div class="gl-stat"><span>Elapsed</span><strong data-group-clock>${preciseDuration(elapsed)}</strong><small>since the doors</small></div>
        <div class="gl-stat"><span>Picked</span><strong>${picked}<i> / ${totalItems}</i></strong><small>across the group</small></div>
        <div class="gl-stat"><span>Checked out</span><strong>${done}<i> / ${group.shoppers.length}</i></strong><small>at ${esc(group.lane)}</small></div>
      </div>
    </header>

    ${finished ? `<div class="gl-finish-banner">
      <span class="gl-finish-mark">${icon('check', 24)}</span>
      <div><strong>${plural(totalItems, 'item')} in ${plural(group.shoppers.length, 'bag')}.</strong><small>Planned rendezvous ${compactDuration(group.rendezvous)} · actual ${compactDuration(elapsed)} · ${Math.round(group.finishSpread * 100)}% planned spread.</small></div>
      <button class="btn ghost small" data-action="open-twin">${icon('cube', 14)} See the store</button>
    </div>` : ''}

    ${latestEvent?.kind === 'handoff' && handedStop && handoffFrom && handoffTo ? `<div class="gl-handoff">
      <span class="gl-handoff-mark">${icon('users', 16)}</span>
      <div><strong>${esc(handedStop.short)} handed to ${esc(handoffTo.profile.name)}.</strong><small>${esc(handoffFrom.profile.name)}'s route and ${esc(handoffTo.profile.name)}'s route were rebuilt in their new order.</small></div>
      <span class="gl-handoff-seq">#${lastHandoff!.seq}</span>
    </div>` : ''}

    ${latestEvent?.kind === 'claim' && claimedItem && claimFrom && claimTo ? `<div class="gl-handoff is-claim">
      <span class="gl-handoff-mark">${icon('tag', 16)}</span>
      <div><strong>${esc(claimedItem.def.name)} claimed by ${esc(claimTo.profile.name)}.</strong><small>One line moved from ${esc(claimFrom.profile.name)}'s next stop; both routes were re-solved.</small></div>
      <span class="gl-handoff-seq">#${lastClaim!.seq}</span>
    </div>` : ''}

    ${latestEvent?.kind === 'rebalance' && lastRebalance ? `<div class="gl-handoff is-rebalance">
      <span class="gl-handoff-mark">${icon('route', 16)}</span>
      <div><strong>The remaining stops were re-split.</strong><small>${plural(lastRebalance.stops, 'unvisited stop')} reordered across ${plural(group.shoppers.filter((row) => run.live[row.profile.id]?.status === 'shopping').length, 'shopper')}; longest finish ${compactDuration(group.rendezvous)}.</small></div>
      <span class="gl-handoff-seq">#${lastRebalance.seq}</span>
    </div>` : ''}

    <div class="gl-grid">
      ${group.shoppers.map((shopper) => groupLiveCard(shopper, run.live[shopper.profile.id] ?? { profileId: shopper.profile.id, index: 0, status: 'shopping', updatedAt: run.startedAt }, run)).join('')}
    </div>

    <figure class="group-map-card live-map-card">
      <div class="map-head">
        <div><p class="kicker light">${finished ? 'The run, complete' : 'Live on the floor'}</p><h2>${finished ? 'Three threads, one till' : 'Where everyone is now'}</h2></div>
        <div class="shopper-legend">
          ${group.shoppers.map((s) => `<span><i style="background:${s.profile.colour}"></i>${esc(s.profile.name)}</span>`).join('')}
        </div>
      </div>
      <div class="group-map-stage">${renderMap({ group, groupRun: run, ariaLabel: `Live positions of every shopper in ${storeName()}` })}</div>
      <figcaption class="map-foot">
        <span><i class="legend-dot"></i> Next stop</span>
        <span>${icon('flag', 12)} Everyone checks out at ${esc(group.lane)}</span>
        <span class="map-hint">${run.auto ? 'Auto demo is moving the group.' : 'Tap a shopper\'s next stop to move them on.'}</span>
      </figcaption>
    </figure>

    <div class="sync-card is-${S.syncStatus}">
      <span class="sync-dot"></span>
      <div class="sync-copy">
        <strong>${syncLabel}</strong>
        <small>${S.syncStatus === 'live'
          ? 'Every tap travels through the Cloudflare room. Close a tab and the run keeps going.'
          : S.syncStatus === 'local'
            ? 'Open this page in a second tab to see the same room move. For phones, connect the included Cloudflare Worker and join with the room code — the list comes with it.'
            : S.syncDetail}</small>
      </div>
      <button class="btn ghost small" data-action="connect-sync">${icon('cloud', 14)} ${S.syncStatus === 'live' ? 'Change room server' : 'Connect sync'}</button>
    </div>
  </div>`;
}

// ------------------------------------------------------------------ recap

function priceOf(item: LineItem): number {
  return (item.def.price ?? 0) * item.qty;
}

export function recapView(): string {
  const plan = S.initialPlan ?? S.plan;
  if (!plan) {
    return `<div class="empty-page"><p class="kicker">Nothing shopped yet</p><h1>Let's plan a run.</h1><button class="btn primary" data-action="home">Back to the list</button></div>`;
  }
  const skippedRows = S.skipped.filter((row) => row.reason !== 'swapped');
  const skippedKeys = new Set(skippedRows.map((row) => row.item.key));
  const pickedItems = S.items.filter((item) => !skippedKeys.has(item.key));
  const total = pickedItems.reduce((sum, item) => sum + priceOf(item), 0);
  const hasPrices = pickedItems.some((item) => (item.def.price ?? 0) > 0);
  const now = new Date();
  const receiptItems = pickedItems.map((item) => `<li>
    <span class="receipt-qty">${item.qty}×</span>
    <span class="receipt-name">${esc(item.def.name)}<small>${esc(item.def.brand ?? storeName())}</small></span>
    <span class="receipt-price">${item.def.price ? `£${(priceOf(item)).toFixed(2)}` : '—'}</span>
  </li>`).join('');

  return `
  <div class="recap-page">
    <header class="recap-head">
      <div>
        <p class="kicker"><span class="rule"></span> Run complete · ${now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1>That's the shop.<br><em>Go home lighter.</em></h1>
        <p class="lede">${plural(pickedItems.length, 'line')} picked${skippedRows.length ? `, ${plural(skippedRows.length, 'line')} left behind` : ''}, ${plural(plan.phases.length, 'phase')} walked, and one smooth exit through ${esc(plan.checkout.short)}.</p>
        <div class="recap-actions">
          <button class="btn primary" data-action="start-over">${icon('refresh', 16)} Shop it again</button>
          <button class="btn ghost" data-action="home">${icon('list', 15)} A new list</button>
          <button class="btn ghost" data-action="open-group">${icon('users', 15)} Split it next time</button>
        </div>
      </div>
      <div class="recap-stats">
        <div><span>Planned time</span><strong>${compactDuration(plan.duration)}</strong></div>
        <div><span>Walked</span><strong>${dist(plan.distance)}</strong></div>
        <div><span>Cold window</span><strong>${plan.metrics.coldMinutes ? `${Math.round(plan.metrics.coldMinutes)} min` : '—'}</strong></div>
        <div><span>Against list order</span><strong>${plan.metrics.savedSeconds > 20 ? `saved ${Math.round(plan.metrics.savedSeconds / 60)} min` : 'even'}</strong></div>
        <div><span>Stops</span><strong>${plan.stops.length}</strong></div>
        <div><span>Checkout</span><strong>${esc(plan.checkout.short)}</strong></div>
      </div>
    </header>

    <div class="recap-grid">
      <figure class="recap-map">
        <div class="map-head"><div><p class="kicker light">The shape of the day</p><h2>${S.trail.length > 1 ? 'The path you walked' : 'Your route'}</h2></div><span class="map-tool static">${plural(plan.stops.length, 'stop')}</span></div>
        <div class="map-stage">${S.trail.length > 1 ? renderTrailMap(S.trail, S.doneStops) : renderMap({ plan })}</div>
        <figcaption class="map-foot"><span><i class="legend-line"></i> Your run</span>${S.doneStops.length ? `<span><i class="legend-dot"></i> ${plural(S.doneStops.length, 'stop')} visited</span>` : ''}</figcaption>
      </figure>

      <div class="receipt-wrap">
        <div class="receipt">
          <header>
            <span class="receipt-mark">${logoSvg}</span>
            <h2>GroceryRun</h2>
            <p>${esc(storeName())} · ${esc(storeSize())}</p>
            <p>${now.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' })} · ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          </header>
          <div class="receipt-rule"></div>
          <ul class="receipt-list">${receiptItems}</ul>
          <div class="receipt-rule"></div>
          <div class="receipt-total"><span>${plural(pickedItems.length, 'item')}</span><strong>${hasPrices ? `£${total.toFixed(2)}` : '—'}</strong></div>
          <div class="receipt-rule dashed"></div>
          <p class="receipt-note">${plan.why[0] ?? 'A calmer way round.'}</p>
          <p class="receipt-barcode" aria-hidden="true"></p>
          <p class="receipt-thanks">Thank you — come back soon.</p>
        </div>
        ${skippedRows.length ? `<div class="skipped-card">
          <p class="eyebrow">Left behind</p>
          <ul>${skippedRows.map((row) => `<li><span>${esc(row.item.def.name)}</span><small>${esc(row.reason === 'unavailable' ? 'out of stock' : row.reason)}</small></li>`).join('')}</ul>
          <p>Nothing wasted — it wasn't in the basket.</p>
        </div>` : ''}
      </div>
    </div>

    <div class="recap-foot">
      <span>${icon('leaf', 14)} Heavy base · cold clustered · soft on top</span>
      <span>${icon('cube', 14)} The route lives on in the 3D ${isDemoStore() ? 'twin' : 'preview'}</span>
      <button class="btn link" data-action="open-twin">${icon('arrow', 13)} Walk it</button>
    </div>
  </div>`;
}

export const screenView = {
  home: homeView,
  plan: planView,
  shop: shopView,
  group: groupView,
  'group-live': groupLiveView,
  recap: recapView,
};
