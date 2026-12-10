import './studio.css';
import { esc, icon } from '../app/ui';
import type { RouteProfileId } from '../engine/types';
import {
  DEPARTMENT_LABEL, SAMPLE_STUDIO_LIST, categoryCoverage, compileStore, lakeviewBundle,
  meridianBundle, useStore, validateStore,
  type BundleFixture, type BundlePortal, type BundleStop, type BundleZone, type FixtureKind,
  type StoreBundle, type StoreIssue,
} from '../engine/store-bundle';
import { parseList } from '../engine/parse';
import { solveRoute } from '../engine/solver';
import {
  blankStore, findStore, loadLibrary, publishStore, saveLibrary, seededLibrary, slug,
  type StoreLibrary,
} from '../app/store-library';

type Tool = 'select' | 'fixture' | 'zone' | 'stop' | 'calibrate';
type Selection =
  | { kind: 'fixture'; id: string }
  | { kind: 'stop'; id: string }
  | { kind: 'checkout'; id: string }
  | { kind: 'zone'; id: string }
  | { kind: 'portal'; id: string; side: 'lower' | 'upper' }
  | { kind: 'underlay'; id: 'underlay' };

type Point = { x: number; z: number };
type Drag =
  | { mode: 'pan'; startClient: Point; startView: Point }
  | { mode: 'move'; sel: Selection; start: Point; original: unknown }
  | { mode: 'resize'; sel: Selection; handle: string; start: Point; original: { x0: number; x1: number; z0: number; z1: number } }
  | { mode: 'new'; kind: 'fixture' | 'zone'; start: Point; current: Point };

type Preview = {
  plan: ReturnType<typeof solveRoute>;
  lines: number;
  at: number;
};

const CDN = {
  gondola: 'shelf run',
  'wall-case': 'wall case',
  table: 'table',
  counter: 'counter',
  checkout: 'checkout',
  block: 'block',
  portal: 'vertical core',
} as const;

const FIXTURE_KINDS: FixtureKind[] = ['gondola', 'wall-case', 'table', 'counter', 'checkout', 'block', 'portal'];
const DEPARTMENTS = Object.keys(DEPARTMENT_LABEL);
const TONES: Record<string, string> = {
  leaf: '#6f8b3c', wheat: '#c58b3f', frost: '#6b93a8', milk: '#7f96a0',
  meat: '#a54f46', deli: '#c0603c', aisle: '#d9a441', checkout: '#10382c',
};
const ZONE_TONES = Object.keys(TONES);

const root = document.getElementById('studio')!;
const library: StoreLibrary = seededLibrary();
let bundles = library.bundles;
let currentId = bundles.find((row) => row.id === 'lakeview-grocers')?.id ?? bundles[0]?.id ?? '';
let bundle = loadWorking(currentId);
let levelId = bundle.levels[0]?.id ?? 0;
let tool: Tool = 'select';
let selection: Selection | null = null;
let snap = 0.25;
let issues: StoreIssue[] = [];
let preview: Preview | null = null;
let previewList = SAMPLE_STUDIO_LIST;
let previewProfile: RouteProfileId = 'quickest';
let flash: string | null = null;
let didFit = false;
let view = { x: 0, z: 0, w: 20, h: 14 };
let drag: Drag | null = null;
let canvasRaf = 0;
let persistTimer = 0;
let issueTimer = 0;
let calibPoints: Point[] = [];
let dialogKind: 'new' | 'calibrate' | 'delete' | 'duplicate' | null = null;

function loadWorking(id: string): StoreBundle {
  if (id === 'meridian-market') return meridianBundle();
  return JSON.parse(JSON.stringify(findStore(id) ?? lakeviewBundle())) as StoreBundle;
}

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const readOnly = () => bundle.source === 'demo' || bundle.id === 'meridian-market';
const level = () => bundle.levels.find((row) => row.id === levelId) ?? bundle.levels[0];
const byId = <T extends { id: string }>(rows: T[], id: string) => rows.find((row) => row.id === id);
const selectedStop = (): BundleStop | undefined =>
  selection?.kind === 'stop' ? byId(bundle.stops, selection.id)
    : selection?.kind === 'checkout' ? byId(bundle.checkouts, selection.id)
      : undefined;
const selectedFixture = (): BundleFixture | undefined =>
  selection?.kind === 'fixture' ? byId(level().fixtures, selection.id) : undefined;
const selectedZone = (): BundleZone | undefined =>
  selection?.kind === 'zone' ? byId(bundle.zones, selection.id) : undefined;
const selectedPortal = (): BundlePortal | undefined =>
  selection?.kind === 'portal' ? byId(bundle.portals, selection.id) : undefined;

function selectionLevel(sel: Selection | null): number | null {
  if (!sel) return null;
  if (sel.kind === 'stop') return byId(bundle.stops, sel.id)?.level ?? 0;
  if (sel.kind === 'checkout') return byId(bundle.checkouts, sel.id)?.level ?? 0;
  if (sel.kind === 'fixture' || sel.kind === 'zone') {
    return bundle.levels.find((row) => row.fixtures.some((f) => f.id === sel.id) || bundle.zones.some((z) => z.id === sel.id && z.level === row.id))?.id ?? levelId;
  }
  if (sel.kind === 'portal') {
    const portal = byId(bundle.portals, sel.id);
    if (portal) return sel.side === 'upper' ? portal.toLevel : portal.fromLevel;
  }
  return null;
}

// ---------------------------------------------------------------- persistence

function persistSoon() {
  if (readOnly()) return;
  window.clearTimeout(persistTimer);
  persistTimer = window.setTimeout(persist, 450);
}

function persist() {
  if (readOnly()) return;
  const index = bundles.findIndex((row) => row.id === bundle.id);
  if (index >= 0) bundles = bundles.map((row) => (row.id === bundle.id ? clone(bundle) : row));
  else bundles = [...bundles, clone(bundle)];
  saveLibrary({ version: 1, bundles, updatedAt: Date.now() });
}

function touch() {
  persistSoon();
  refreshIssuesSoon();
}

function refreshIssuesSoon() {
  window.clearTimeout(issueTimer);
  issueTimer = window.setTimeout(refreshIssues, 240);
}

function refreshIssues() {
  issues = validateStore(bundle);
  renderStatus();
  renderIssues();
}

// ---------------------------------------------------------------- shell

root.innerHTML = `
  <div class="st-app">
    <header class="st-top">
      <a class="st-brand" href="./" title="Back to the planner">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="19" fill="#0b251d" stroke="#d9a441" stroke-opacity=".55"/>
          <path d="M12.5 20a7.5 7.5 0 1 0 7.5-7.5" fill="none" stroke="#f3eee3" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M27.5 12.5v15" stroke="#d9a441" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M10 26.5h20" stroke="#f3eee3" stroke-opacity=".28" stroke-width="1"/>
        </svg>
        <b>GroceryRun</b>
        <span>Store Studio</span>
      </a>
      <div class="st-pick">
        <label for="st-store-select">Store</label>
        <select id="st-store-select"></select>
      </div>
      <div class="st-actions">
        <span class="st-chip" id="st-status"><i></i><span>Checking…</span></span>
        <button class="st-btn ghost" data-act="import-bundle" title="Open a bundle JSON">${icon('download', 13)} Import</button>
        <button class="st-btn ghost" data-act="export-bundle" title="Download this bundle as JSON">${icon('cloud', 13)} Export</button>
        <a class="st-btn ghost st-planner-link" href="./" target="_blank" rel="noopener">Open planner</a>
        <button class="st-btn primary" data-act="publish">${icon('flag', 13)} Use in planner</button>
      </div>
    </header>
    <div class="st-body">
      <aside class="st-left" id="st-left"></aside>
      <main class="st-canvas-wrap">
        <div class="st-tools" id="st-tools"></div>
        <div class="st-canvas" id="st-canvas"></div>
        <div class="st-cursorbar">
          <span>Plan <b id="st-cursor">0.0, 0.0 m</b></span>
          <span>Floor <b id="st-floor-label">Ground</b></span>
          <span>Zoom <b id="st-zoom-label">100%</b></span>
        </div>
        <div class="st-zoom">
          <button data-act="zoom-out" aria-label="Zoom out">−</button>
          <button data-act="zoom-in" aria-label="Zoom in">+</button>
          <button data-act="zoom-fit" aria-label="Fit the plan">⤢</button>
        </div>
      </main>
      <aside class="st-right" id="st-right"></aside>
    </div>
  </div>
  <dialog class="st-dialog" id="st-dialog"></dialog>
  <input id="st-underlay-file" type="file" accept="image/*" hidden />
  <input id="st-import-file" type="file" accept="application/json,.json" hidden />
`;

const left = document.getElementById('st-left')!;
const right = document.getElementById('st-right')!;
const canvasHost = document.getElementById('st-canvas')!;
const toolsEl = document.getElementById('st-tools')!;
const dialogEl = document.getElementById('st-dialog') as HTMLDialogElement;
const toastEl = document.getElementById('st-toast')!;

let toastTimer = 0;
function toast(message: string, ms = 3200) {
  toastEl.textContent = message;
  toastEl.classList.add('is-on');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('is-on'), ms);
}

// ---------------------------------------------------------------- render

function render() {
  renderPanel();
  renderTools();
  renderCanvas();
  renderRight();
  renderStatus();
  renderStoreSelect();
}

function renderStoreSelect() {
  const select = document.getElementById('st-store-select') as HTMLSelectElement | null;
  if (!select) return;
  select.innerHTML = [
    `<option value="meridian-market">Meridian Market · demo</option>`,
    ...bundles
      .filter((row) => row.id !== 'meridian-market')
      .map((row) => `<option value="${esc(row.id)}">${esc(row.name)}${row.source === 'studio' ? ' · studio' : ''}</option>`),
  ].join('');
  select.value = bundle.id;
}

function renderPanel() {
  const floor = bundle.levels;
  const coverage = categoryCoverage(bundle);
  const mapped = coverage.filter((row) => row.stopId).length;
  const shops = [...bundle.stops]
    .filter((stop) => stop.kind !== 'entrance' && stop.kind !== 'cart')
    .sort((a, b) => a.zoneLabel.localeCompare(b.zoneLabel) || a.short.localeCompare(b.short));
  const outline = level().outline;
  const underlay = bundle.underlay;

  left.innerHTML = `
    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> The store</p>
        <span class="st-count">${readOnly() ? 'demo preset' : 'studio'}</span>
      </div>
      <input class="st-store-name" id="st-name" value="${esc(bundle.name)}" ${readOnly() ? 'disabled' : ''} aria-label="Store name" />
      <p class="st-store-meta">
        <span>${esc(bundle.size)}</span>
        <span>v${esc(bundle.version)}</span>
        <span>${floor.length} ${floor.length === 1 ? 'floor' : 'floors'}</span>
        <span><b>${bundle.stops.length + bundle.checkouts.length}</b> stops</span>
      </p>
      ${bundle.notes ? `<p class="st-store-note">${esc(bundle.notes)}</p>` : ''}
      ${readOnly()
        ? `<div class="st-readonly">${icon('info', 13)}<span>This is the bundled demo, generated from the 3D layout. Duplicate it to make an editable studio store.</span></div>
           <div class="st-insp-actions"><button class="st-btn" data-act="duplicate">Duplicate to edit</button></div>`
        : ''}
    </section>

    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> Sales floors</p>
        <span class="st-count">${floor.length}</span>
      </div>
      <div class="st-floors">
        ${floor.map((row) => `
          <button class="st-floor ${row.id === levelId ? 'is-active' : ''}" data-act="level" data-level="${row.id}">
            <span>${row.id + 1}</span>
            <span><b>${esc(row.short)}</b><small>${fmt(row.outline.x1 - row.outline.x0)} × ${fmt(row.outline.z1 - row.outline.z0)} m</small></span>
          </button>`).join('')}
      </div>
      <p class="st-hint">Floor plate ${fmt(outline.x0)}…${fmt(outline.x1)} × ${fmt(outline.z0)}…${fmt(outline.z1)} m · walk inset ${fmt(level().walk.inset)} m</p>
    </section>

    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> List coverage</p>
        <span class="st-count"><b>${mapped}</b> / ${coverage.length}</span>
      </div>
      <div class="st-cover">
        ${coverage.map((row) => {
          const stop = row.stopId ? bundle.stops.find((s) => s.id === row.stopId) : null;
          return `<div class="st-cover-row ${row.stopId ? '' : 'is-missing'}">
            <span title="${esc(row.category)}">${esc(labelFor(row.category))}</span>
            <em>${row.count}</em>
            <select data-assign="${esc(row.category)}" ${readOnly() ? 'disabled' : ''} aria-label="Shelf for ${esc(row.category)}">
              <option value="">Unmapped</option>
              ${shops.map((s) => `<option value="${esc(s.id)}" ${s.id === row.stopId ? 'selected' : ''}>${esc(s.short)}</option>`).join('')}
            </select>
          </div>`;
        }).join('')}
      </div>
      <p class="st-hint">Every catalogue category needs a shelf. Unmapped lines fall back to the first shelf, never disappear.</p>
    </section>

    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> Floor plan underlay</p>
        <span class="st-count">${underlay ? 'traced' : 'empty'}</span>
      </div>
      <div class="st-underlay-row">
        <button class="st-btn" data-act="underlay-import" ${readOnly() ? 'disabled' : ''}>${icon('download', 13)} ${underlay ? 'Replace image' : 'Import image'}</button>
        ${underlay ? `<button class="st-btn danger" data-act="underlay-clear" ${readOnly() ? 'disabled' : ''}>Clear</button>` : ''}
      </div>
      ${underlay ? `
        <div class="st-underlay-name" title="${esc(underlay.name)}">${esc(underlay.name)}</div>
        <div class="st-opacity">
          <span>Opacity</span>
          <input type="range" min="0" max="1" step="0.05" value="${underlay.opacity}" data-underlay-opacity ${readOnly() ? 'disabled' : ''} />
          <span>${Math.round(underlay.opacity * 100)}%</span>
        </div>
        <div class="st-underlay-row"><button class="st-btn" data-act="calibrate" ${readOnly() ? 'disabled' : ''}>${icon('compass', 13)} Calibrate scale</button></div>
        <p class="st-hint">Click two points on a known dimension, then type the real distance. Only the image scales; traced geometry stays put.</p>
      ` : `<p class="st-hint">Drop in a photo, scan or exported plan. Trace walls and shelves on top, then hide the image for a clean store.</p>`}
    </section>

    <section class="st-panel">
      <div class="st-panel-head"><p class="st-kicker"><i></i> Bundles</p><span class="st-count">local</span></div>
      <div class="st-preset-list">
        <button class="st-preset" data-act="new-store"><span>${icon('plus', 14)}</span><span><b>New store</b><small>Blank floor, doors and tills</small></span><span>→</span></button>
        ${bundles.filter((row) => row.id !== 'meridian-market').map((row) => `
          <button class="st-preset" data-act="load" data-id="${esc(row.id)}">
            <span>${icon('store', 14)}</span>
            <span><b>${esc(row.name)}</b><small>${esc(row.size)}</small></span>
            <span>${row.id === bundle.id ? 'editing' : 'open'}</span>
          </button>`).join('')}
        <button class="st-preset" data-act="load" data-id="meridian-market"><span>${icon('cube', 14)}</span><span><b>Meridian Market</b><small>40 × 28 m · the demo preset</small></span><span>${bundle.id === 'meridian-market' ? 'viewing' : 'view'}</span></button>
      </div>
      ${!readOnly() ? `<div class="st-insp-actions"><button class="st-btn danger" data-act="delete-store">${icon('close', 12)} Delete this store</button></div>` : ''}
    </section>
  `;
}

function renderTools() {
  const toolRow: { id: Tool; label: string; key: string; svg: string }[] = [
    { id: 'select', label: 'Select', key: 'V', svg: '<path d="m5 3 14 8-6 1.4L10 19 5 3Z"/>' },
    { id: 'fixture', label: 'Fixture', key: 'F', svg: '<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 9h16"/>' },
    { id: 'zone', label: 'Zone', key: 'Z', svg: '<rect x="3" y="5" width="18" height="14" rx="2" stroke-dasharray="3 3"/>' },
    { id: 'stop', label: 'Stop', key: 'S', svg: '<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>' },
    { id: 'calibrate', label: 'Calibrate', key: 'C', svg: '<path d="M4 20 20 4M14 4h6v6M10 20H4v-6"/>' },
  ];
  toolsEl.innerHTML = `
    ${toolRow.map((row) => `
      <button class="st-tool ${tool === row.id ? 'is-active' : ''}" data-act="tool" data-tool="${row.id}" title="${row.label} · ${row.key}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${row.svg}</svg>
        <span>${row.label}</span>
      </button>`).join('')}
    <span class="st-tools-sep"></span>
    <label class="st-snap"><input type="checkbox" ${snap > 0 ? 'checked' : ''} data-act="snap-toggle" /> Snap ${snap > 0 ? `${snap * 100} cm` : 'off'}</label>
    <span class="st-tools-sep"></span>
    <button class="st-tool" data-act="validate" title="Validate now"><span>Check</span></button>
  `;
}

function renderStatus() {
  const chip = document.getElementById('st-status');
  if (!chip) return;
  const errors = issues.filter((issue) => issue.severity === 'error').length;
  const warnings = issues.length - errors;
  chip.className = `st-chip ${errors ? 'is-error' : 'is-ok'}`;
  chip.innerHTML = `<i></i><span>${errors ? `${errors} ${errors === 1 ? 'blocker' : 'blockers'}` : warnings ? `${warnings} ${warnings === 1 ? 'note' : 'notes'}` : 'Route ready'}</span>`;
}

function renderIssues() {
  const host = document.getElementById('st-issues');
  if (!host) return;
  if (!issues.length) {
    host.innerHTML = `<div class="st-valid">${icon('check', 14)}<span>Every stop is reachable from the entrance, every category has a shelf, and the walkable floor is connected.</span></div>`;
    return;
  }
  const sorted = [...issues].sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'error' ? -1 : 1));
  host.innerHTML = sorted.slice(0, 40).map((issue, index) => `
    <button class="st-issue ${issue.severity === 'warning' ? 'is-warning' : ''}" data-issue="${issues.indexOf(issue)}" title="Show on the plan">
      <i></i><span>${esc(issue.message)}<code>${esc(issue.code)}</code></span>
    </button>`).join('');
}

function renderRight() {
  right.innerHTML = `
    <section class="st-panel" id="st-inspector">${inspectorHTML()}</section>
    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> Validation</p>
        <span class="st-count" id="st-valcount">${issues.filter((i) => i.severity === 'error').length} / ${issues.length}</span>
      </div>
      <div class="st-issues" id="st-issues"></div>
    </section>
    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> Route preview</p>
        <span class="st-count">same solver</span>
      </div>
      <div class="st-preview-form">
        <textarea id="st-list" spellcheck="false" aria-label="Preview list">${esc(previewList)}</textarea>
        <div class="st-profile-row">
          ${(['quickest', 'gentlest', 'bagging'] as RouteProfileId[]).map((row) => `
            <button class="st-profile ${previewProfile === row ? 'is-active' : ''}" data-act="profile" data-profile="${row}">${row}</button>`).join('')}
        </div>
        <button class="st-btn primary" data-act="preview">${icon('route', 13)} Preview this route</button>
      </div>
      ${previewHTML()}
    </section>
  `;
  renderIssues();
}

function previewHTML(): string {
  if (!preview) {
    return `<p class="st-preview-note">The full solver runs on the compiled bundle: same cost model, stops and vertical transfers as the planner.</p>`;
  }
  const plan = preview.plan;
  return `
    <div class="st-metrics">
      <div class="st-metric"><b>${Math.max(1, Math.round(plan.duration / 60))} min</b><span>walk + shops</span></div>
      <div class="st-metric"><b>${Math.round(plan.distance)} m</b><span>on the floor</span></div>
      <div class="st-metric"><b>${plan.stops.length}</b><span>stops</span></div>
      <div class="st-metric"><b>${plan.distance < plan.listOrderDistance ? Math.round((1 - plan.distance / plan.listOrderDistance) * 100) : 0}%</b><span>shorter than list order</span></div>
    </div>
    <p class="st-preview-note">${esc(plan.bagPlan.summary)} ${plan.levels.length > 1 ? `· ${plan.levels.length} floors` : ''}</p>
    <ol class="st-preview-stops">
      ${plan.stops.slice(0, 14).map((stop, index) => `<li><b>${index + 1}</b><span>${esc(stop.short)}</span><em>${stop.items.length} ${stop.items.length === 1 ? 'item' : 'items'}</em></li>`).join('')}
    </ol>
    <div class="st-insp-actions"><button class="st-btn ghost" data-act="preview-clear">Clear overlay</button></div>`;
}

// ---------------------------------------------------------------- inspector

function field(label: string, key: string, value: string | number, opts: { wide?: boolean; type?: string; step?: number; disabled?: boolean } = {}) {
  return `<label class="st-field ${opts.wide ? 'wide' : ''}"><span>${label}</span><input data-field="${key}" type="${opts.type ?? 'text'}" value="${esc(value)}" ${opts.step ? `step="${opts.step}"` : ''} ${opts.disabled || readOnly() ? 'disabled' : ''} /></label>`;
}

function numberField(label: string, key: string, value: number, step = 0.1) {
  return field(label, key, value.toFixed(2), { type: 'number', step });
}

function selectField(label: string, key: string, value: string, options: { value: string; label: string }[], wide = false) {
  return `<label class="st-field ${wide ? 'wide' : ''}"><span>${label}</span><select data-field="${key}" ${readOnly() ? 'disabled' : ''}>
    ${options.map((option) => `<option value="${esc(option.value)}" ${option.value === value ? 'selected' : ''}>${esc(option.label)}</option>`).join('')}
  </select></label>`;
}

function inspectorHTML(): string {
  if (selection?.kind === 'fixture') return fixtureHTML(selectedFixture());
  if (selection?.kind === 'stop') return stopHTML(selectedStop(), false);
  if (selection?.kind === 'checkout') return stopHTML(selectedStop(), true);
  if (selection?.kind === 'zone') return zoneHTML(selectedZone());
  if (selection?.kind === 'portal') return portalHTML(selectedPortal());
  if (selection?.kind === 'underlay') return underlayHTML();
  if (readOnly()) return readOnlyHTML();
  return `<div class="st-panel-head"><p class="st-kicker"><i></i> Inspector</p><span class="st-count">nothing selected</span></div>
    <p class="st-insp-empty">Click a shelf, stop, checkout or zone to edit it. Drag a fixture to move it, or drag a corner to resize.</p>
    <p class="st-hint">Tool shortcuts · V select · F fixture · Z zone · S stop · C calibrate. Scroll to zoom, drag the floor to pan.</p>`;
}

function readOnlyHTML(): string {
  return `<div class="st-panel-head"><p class="st-kicker"><i></i> Demo preset</p><span class="st-count">read only</span></div>
    <p class="st-insp-empty">Meridian is generated from the 3D layout, so edits here would be overwritten on the next build. Duplicate it to trace a new store on top of the same geometry.</p>
    <div class="st-insp-actions"><button class="st-btn" data-act="duplicate">Duplicate to edit</button></div>`;
}

function fixtureHTML(fixture?: BundleFixture): string {
  if (!fixture) return inspectorHTML();
  return `
    <div class="st-panel-head"><p class="st-kicker"><i></i> Fixture</p><span class="st-count">${esc(CDN[fixture.kind])}</span></div>
    <h2 class="st-insp-title">${esc(fixture.label ?? fixture.id)}</h2>
    <p class="st-insp-sub">${esc(fixture.id)} · ${fmt(fixture.x1 - fixture.x0)} × ${fmt(fixture.z1 - fixture.z0)} m</p>
    <div class="st-fields">
      ${field('Label', 'label', fixture.label ?? '', { wide: true })}
      ${selectField('Kind', 'kind', fixture.kind, FIXTURE_KINDS.map((kind) => ({ value: kind, label: CDN[kind] })))}
      ${numberField('Height', 'height', fixture.height ?? 1.5)}
      ${numberField('West x0', 'x0', fixture.x0)}
      ${numberField('East x1', 'x1', fixture.x1)}
      ${numberField('South z0', 'z0', fixture.z0)}
      ${numberField('North z1', 'z1', fixture.z1)}
    </div>
    <div class="st-insp-actions">
      <button class="st-btn" data-act="duplicate-fixture">Duplicate</button>
      <button class="st-btn danger" data-act="delete-fixture">Delete</button>
    </div>`;
}

function stopHTML(stop?: BundleStop, checkout = false): string {
  if (!stop) return inspectorHTML();
  const zones = DEPARTMENTS.map((zone) => ({ value: zone, label: DEPARTMENT_LABEL[zone] ?? zone }));
  return `
    <div class="st-panel-head"><p class="st-kicker"><i></i> ${checkout ? 'Checkout' : 'Stop'}</p><span class="st-count">level ${(stop.level ?? 0) + 1}</span></div>
    <h2 class="st-insp-title">${esc(stop.short)} <span>${esc(stop.kind)}</span></h2>
    <p class="st-insp-sub">${esc(stop.id)} · ${fmt(stop.x)}, ${fmt(stop.z)}</p>
    <div class="st-fields">
      ${field('Name', 'name', stop.name, { wide: true })}
      ${field('Short label', 'short', stop.short)}
      ${selectField('Kind', 'kind', stop.kind, ['shelf', 'service', 'produce', 'checkout', 'entrance', 'cart'].map((kind) => ({ value: kind, label: kind })))}
      ${selectField('Department', 'zone', stop.zone, zones)}
      ${selectField('Level', 'level', String(stop.level ?? 0), bundle.levels.map((row) => ({ value: String(row.id), label: row.short })))}
      ${numberField('X', 'x', stop.x)}
      ${numberField('Z', 'z', stop.z)}
      ${numberField('Dwell s', 'dwell', stop.dwell, 1)}
      ${numberField('Queue s', 'serviceWait', stop.serviceWait ?? 0, 5)}
      ${field('Categories', 'categories', (stop.categories ?? []).join(', '), { wide: true })}
    </div>
    <div class="st-insp-actions">
      <button class="st-btn" data-act="focus-selection">Centre</button>
      <button class="st-btn danger" data-act="delete-stop">Delete</button>
    </div>`;
}

function zoneHTML(zone?: BundleZone): string {
  if (!zone) return inspectorHTML();
  return `
    <div class="st-panel-head"><p class="st-kicker"><i></i> Department zone</p><span class="st-count">level ${zone.level + 1}</span></div>
    <h2 class="st-insp-title">${esc(zone.label)}</h2>
    <p class="st-insp-sub">${esc(zone.id)} · ${esc(zone.departments.join(', '))}</p>
    <div class="st-fields">
      ${field('Label', 'label', zone.label, { wide: true })}
      ${field('Departments', 'departments', zone.departments.join(', '), { wide: true })}
      ${selectField('Tone', 'tone', zone.tone ?? 'aisle', ZONE_TONES.map((tone) => ({ value: tone, label: tone })))}
      ${numberField('West x0', 'x0', zone.x0)}
      ${numberField('East x1', 'x1', zone.x1)}
      ${numberField('South z0', 'z0', zone.z0)}
      ${numberField('North z1', 'z1', zone.z1)}
    </div>
    <div class="st-insp-actions"><button class="st-btn danger" data-act="delete-zone">Delete</button></div>`;
}

function portalHTML(portal?: BundlePortal): string {
  if (!portal) return inspectorHTML();
  return `
    <div class="st-panel-head"><p class="st-kicker"><i></i> Vertical circulation</p><span class="st-count">${esc(portal.kind)}</span></div>
    <h2 class="st-insp-title">${esc(portal.short)}</h2>
    <p class="st-insp-sub">${esc(portal.id)} · level ${portal.fromLevel + 1} ↔ ${portal.toLevel + 1}</p>
    <div class="st-fields">
      ${field('Label', 'label', portal.label, { wide: true })}
      ${selectField('Kind', 'kind', portal.kind, [{ value: 'stairs', label: 'Stairs' }, { value: 'lift', label: 'Lift' }])}
      ${numberField('Seconds', 'seconds', portal.seconds, 1)}
      ${numberField('Lower x', 'lower.x', portal.lower.x)}
      ${numberField('Lower z', 'lower.z', portal.lower.z)}
      ${numberField('Upper x', 'upper.x', portal.upper.x)}
      ${numberField('Upper z', 'upper.z', portal.upper.z)}
      ${selectField('Accessible', 'accessible', String(portal.accessible), [{ value: 'true', label: 'Step-free' }, { value: 'false', label: 'Stairs' }], true)}
    </div>
    <div class="st-insp-actions"><button class="st-btn danger" data-act="delete-portal">Delete</button></div>`;
}

function underlayHTML(): string {
  const underlay = bundle.underlay;
  if (!underlay) return inspectorHTML();
  return `
    <div class="st-panel-head"><p class="st-kicker"><i></i> Underlay</p><span class="st-count">image</span></div>
    <h2 class="st-insp-title">${esc(underlay.name)}</h2>
    <p class="st-insp-sub">${fmt(underlay.width)} × ${fmt(underlay.height)} m on the floor</p>
    <div class="st-fields">
      ${numberField('West x', 'underlay.x', underlay.x)}
      ${numberField('South z', 'underlay.z', underlay.z)}
      ${numberField('Width', 'underlay.width', underlay.width)}
      ${numberField('Depth', 'underlay.height', underlay.height)}
    </div>
    <div class="st-insp-actions">
      <button class="st-btn" data-act="calibrate">Calibrate</button>
      <button class="st-btn danger" data-act="underlay-clear">Remove</button>
    </div>`;
}

// ---------------------------------------------------------------- canvas

function fitView() {
  const outline = level().outline;
  const pad = Math.max(1.2, (outline.x1 - outline.x0) * 0.05);
  view = {
    x: outline.x0 - pad,
    z: outline.z0 - pad,
    w: outline.x1 - outline.x0 + pad * 2,
    h: outline.z1 - outline.z0 + pad * 2,
  };
  didFit = true;
}

function ensureView() {
  if (!didFit) fitView();
}

function renderCanvas() {
  ensureView();
  const floor = level();
  const all = bundle.levels;
  const floorRect = floor.outline;
  const display = {
    x: Math.min(view.x, floorRect.x0 - 1),
    z: Math.min(view.z, floorRect.z0 - 1),
    w: 0,
    h: 0,
  };
  display.w = Math.max(view.x + view.w, floorRect.x1 + 1) - display.x;
  display.h = Math.max(view.z + view.h, floorRect.z1 + 1) - display.z;
  const groundWidth = Math.max(1, bundle.levels[0].outline.x1 - bundle.levels[0].outline.x0);
  const labelScale = Math.max(0.45, Math.min(1, (floorRect.x1 - floorRect.x0) / groundWidth));

  canvasHost.innerHTML = `<svg id="st-svg" class="tool-${tool}" style="--st-label-scale:${labelScale.toFixed(2)}" viewBox="${view.x} ${view.z} ${view.w} ${view.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(bundle.name)} floor plan editor">
    <defs>
      <pattern id="st-grid" width="1" height="1" patternUnits="userSpaceOnUse">
        <path d="M1 0H0V1" fill="none" stroke="rgba(16,56,44,.07)" stroke-width=".018"/>
      </pattern>
      <pattern id="st-grid-5" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M5 0H0V5" fill="none" stroke="rgba(16,56,44,.12)" stroke-width=".03"/>
      </pattern>
      <clipPath id="st-clip"><rect x="${floorRect.x0 - 1.5}" y="${floorRect.z0 - 1.5}" width="${floorRect.x1 - floorRect.x0 + 3}" height="${floorRect.z1 - floorRect.z0 + 3}" rx=".3"/></clipPath>
    </defs>

    ${all.filter((row) => row.id !== levelId).map((row) => `
      <g class="st-ghost" aria-hidden="true">
        <rect class="st-mezz-outline" x="${row.outline.x0}" y="${row.outline.z0}" width="${row.outline.x1 - row.outline.x0}" height="${row.outline.z1 - row.outline.z0}" rx=".4"/>
        ${row.fixtures.map((fixture) => `<rect class="st-fixture kind-${fixture.kind}" x="${fixture.x0}" y="${fixture.z0}" width="${fixture.x1 - fixture.x0}" height="${fixture.z1 - fixture.z0}"/>`).join('')}
        <text class="st-mezz-label" x="${row.outline.x0 + 0.25}" y="${row.outline.z0 + 0.45}">${esc(row.short.toUpperCase())} · ${esc(row.label)}</text>
      </g>`).join('')}

    <rect class="st-floorplate" x="${display.x}" y="${display.z}" width="${display.w}" height="${display.h}" rx=".5"/>
    <rect x="${display.x}" y="${display.z}" width="${display.w}" height="${display.h}" fill="url(#st-grid)"/>
    <rect x="${display.x}" y="${display.z}" width="${display.w}" height="${display.h}" fill="url(#st-grid-5)"/>

    <g clip-path="url(#st-clip)">
      <rect class="st-outline" x="${floorRect.x0}" y="${floorRect.z0}" width="${floorRect.x1 - floorRect.x0}" height="${floorRect.z1 - floorRect.z0}" rx=".35"/>
      ${bundle.underlay ? `<image class="st-underlay" href="${bundle.underlay.src}" x="${bundle.underlay.x}" y="${bundle.underlay.z}" width="${bundle.underlay.width}" height="${bundle.underlay.height}" preserveAspectRatio="none" opacity="${bundle.underlay.opacity}"/>` : ''}
      ${bundle.zones.filter((zone) => zone.level === levelId).map((zone) => zoneSVG(zone)).join('')}
      ${floor.walls.map((wall, index) => `<rect class="st-wall" x="${wall.x0}" y="${wall.z0}" width="${wall.x1 - wall.x0}" height="${wall.z1 - wall.z0}" data-kind="wall" data-wall="${index}"/>`).join('')}
      ${floor.fixtures.map((fixture) => fixtureSVG(fixture)).join('')}
      ${routeSVG()}
      ${stopSVG(bundle.stops.filter((stop) => (stop.level ?? 0) === levelId), false)}
      ${stopSVG(bundle.checkouts.filter((stop) => (stop.level ?? 0) === levelId), true)}
      ${portalSVG()}
      ${dragPreviewSVG()}
      ${calibSVG()}
      ${flashSVG()}
    </g>
    <text class="st-compass" x="${display.x + display.w - 0.4}" y="${display.z + 0.7}" text-anchor="end">N ↑</text>
  </svg>`;

  updateCursorLabel();
  const zoomLabel = document.getElementById('st-zoom-label');
  const outline = level().outline;
  if (zoomLabel) zoomLabel.textContent = `${Math.round(((outline.x1 - outline.x0 + 3) / view.w) * 100)}%`;
  const floorLabel = document.getElementById('st-floor-label');
  if (floorLabel) floorLabel.textContent = floor.short;
}

function fixtureSVG(fixture: BundleFixture): string {
  const selected = selection?.kind === 'fixture' && selection.id === fixture.id;
  const x = fixture.x0;
  const y = fixture.z0;
  const w = fixture.x1 - fixture.x0;
  const h = fixture.z1 - fixture.z0;
  const label = fixture.label ?? fixture.id;
  const showLabel = w > 1.6 && h > 0.55;
  return `<g data-kind="fixture" data-id="${esc(fixture.id)}" class="st-hit">
    <rect class="st-fixture kind-${fixture.kind}" x="${x}" y="${y}" width="${w}" height="${h}" rx=".05"/>
    ${showLabel ? `<text class="st-fixture-label" x="${x + 0.12}" y="${y + Math.min(h - 0.14, 0.36)}">${esc(label.slice(0, Math.max(3, Math.floor(w * 2.2))))}</text>` : ''}
    ${selected ? selectionRect(x, y, w, h) : ''}
  </g>`;
}

function zoneSVG(zone: BundleZone): string {
  const selected = selection?.kind === 'zone' && selection.id === zone.id;
  const fill = TONES[zone.tone ?? 'aisle'] ?? TONES.aisle;
  return `<g data-kind="zone" data-id="${esc(zone.id)}" class="st-hit">
    <rect class="st-zone" x="${zone.x0}" y="${zone.z0}" width="${zone.x1 - zone.x0}" height="${zone.z1 - zone.z0}" fill="${fill}" stroke="${fill}"/>
    <text class="st-zone-label" x="${zone.x0 + 0.18}" y="${zone.z0 + 0.42}">${esc(zone.label.toUpperCase())}</text>
    ${selected ? selectionRect(zone.x0, zone.z0, zone.x1 - zone.x0, zone.z1 - zone.z0) : ''}
  </g>`;
}

function stopSVG(stops: BundleStop[], checkout: boolean): string {
  const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
  return stops.map((stop) => {
    const selected = selection?.kind && (selection.kind === 'stop' || selection.kind === 'checkout') && selection.id === stop.id;
    if (checkout) {
      return `<g data-kind="checkout" data-id="${esc(stop.id)}" class="st-hit st-checkout">
        <rect x="${stop.x - 0.21}" y="${stop.z - 0.21}" width=".42" height=".42" rx=".06"/>
        <text x="${stop.x}" y="${stop.z - 0.32}" text-anchor="middle">${esc(stop.short)}</text>
        ${selected ? `<circle class="st-flash" cx="${stop.x}" cy="${stop.z}" r=".55"/>` : ''}
      </g>`;
    }
    const cls = stop.kind === 'entrance' ? 'is-entrance' : stop.kind === 'cart' ? 'is-cart' : stop.kind === 'produce' ? 'is-produce' : stop.kind === 'service' ? 'is-service' : '';
    const width = stop.short.length * 0.185;
    let labelY = stop.z + 0.1;
    let labelX = stop.x + 0.34;
    let anchor = 'start';
    let placedLabel = false;
    for (const dy of [0.1, -0.32, 0.48, -0.7, 0.86]) {
      for (const side of [1, -1]) {
        const box = side === 1
          ? { x0: stop.x + 0.3, x1: stop.x + 0.42 + width, y0: stop.z + dy - 0.26, y1: stop.z + dy + 0.06 }
          : { x0: stop.x - 0.42 - width, x1: stop.x - 0.3, y0: stop.z + dy - 0.26, y1: stop.z + dy + 0.06 };
        const hitsStop = stops.some((other) => other.id !== stop.id
          && other.x > box.x0 - 0.28 && other.x < box.x1 + 0.28
          && other.z > box.y0 - 0.28 && other.z < box.y1 + 0.28);
        const hitsLabel = placed.some((row) => box.x0 < row.x1 + 0.05 && box.x1 > row.x0 - 0.05 && box.y0 < row.y1 && box.y1 > row.y0);
        if (!hitsStop && !hitsLabel) {
          labelY = stop.z + dy;
          labelX = side === 1 ? stop.x + 0.34 : stop.x - 0.34;
          anchor = side === 1 ? 'start' : 'end';
          placed.push(box);
          placedLabel = true;
          break;
        }
      }
      if (placedLabel) break;
    }
    if (!placedLabel) placed.push({ x0: stop.x + 0.3, x1: stop.x + 0.42 + width, y0: stop.z - 0.16, y1: stop.z + 0.16 });
    return `<g data-kind="stop" data-id="${esc(stop.id)}" class="st-hit st-stop ${cls}">
      <circle class="core" cx="${stop.x}" cy="${stop.z}" r=".27"/>
      <circle class="pip" cx="${stop.x}" cy="${stop.z}" r=".1"/>
      <text x="${labelX}" y="${labelY}"${anchor === 'end' ? ' text-anchor="end"' : ''}>${esc(stop.short)}</text>
      ${selected ? `<circle class="st-flash" cx="${stop.x}" cy="${stop.z}" r=".55"/>` : ''}
    </g>`;
  }).join('');
}

function portalSVG(): string {
  const onLevel: { portal: BundlePortal; side: 'lower' | 'upper'; point: Point }[] = [];
  for (const portal of bundle.portals) {
    if (portal.fromLevel === levelId) onLevel.push({ portal, side: 'lower', point: portal.lower });
    if (portal.toLevel === levelId) onLevel.push({ portal, side: 'upper', point: portal.upper });
  }
  return onLevel.map(({ portal, side, point }) => {
    const selected = selection?.kind === 'portal' && selection.id === portal.id && selection.side === side;
    return `<g data-kind="portal" data-id="${esc(portal.id)}" data-side="${side}" class="st-hit">
      <circle class="st-portal-ring" cx="${point.x}" cy="${point.z}" r=".5"/>
      <rect class="st-portal" x="${point.x - 0.17}" y="${point.z - 0.17}" width=".34" height=".34" rx=".05" transform="rotate(45 ${point.x} ${point.z})"/>
      <text class="st-fixture-label" x="${point.x + 0.45}" y="${point.z + 0.1}">${esc(portal.short.toUpperCase())}</text>
      ${selected ? `<circle class="st-flash" cx="${point.x}" cy="${point.z}" r=".7"/>` : ''}
    </g>`;
  }).join('');
}

function selectionRect(x: number, y: number, w: number, h: number): string {
  return `<rect class="st-sel" x="${x - 0.03}" y="${y - 0.03}" width="${w + 0.06}" height="${h + 0.06}"/>
    ${['nw', 'ne', 'sw', 'se'].map((handle) => {
      const hx = handle.includes('w') ? x : x + w;
      const hy = handle.includes('n') ? y : y + h;
      return `<rect class="st-handle ${handle}" data-handle="${handle}" x="${hx - 0.17}" y="${hy - 0.17}" width=".34" height=".34" rx=".05"/>`;
    }).join('')}`;
}

function routeSVG(): string {
  if (!preview) return '';
  const path = preview.plan.path.filter((point) => point.level === levelId);
  if (path.length < 2) return '';
  return `<g aria-hidden="true">
    <path class="st-route-walked" d="${pathD(preview.plan.path, levelId)}"/>
    <path class="st-route" d="${pathD(preview.plan.path, levelId)}"/>
    ${routeArrows(preview.plan.path, levelId)}
    ${preview.plan.stops.filter((stop) => (stop.level ?? 0) === levelId).map((stop) => `<circle class="st-route-stop" cx="${stop.x}" cy="${stop.z}" r=".17"/>`).join('')}
  </g>`;
}

function pathD(points: { x: number; z: number; level: number }[], level: number): string {
  let out = '';
  let drawing = false;
  for (const point of points) {
    if (point.level !== level) {
      drawing = false;
      continue;
    }
    out += `${drawing ? 'L' : 'M'}${point.x.toFixed(2)} ${point.z.toFixed(2)}`;
    drawing = true;
  }
  return out;
}

function routeArrows(points: { x: number; z: number; level: number }[], level: number): string {
  const out: string[] = [];
  let travelled = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (a.level !== level || b.level !== level) {
      travelled = 0;
      continue;
    }
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    if (length < 0.2) continue;
    travelled += length;
    if (travelled < 4) continue;
    travelled = 0;
    const angle = Math.atan2(b.z - a.z, b.x - a.x) * (180 / Math.PI);
    const mx = (a.x + b.x) / 2;
    const mz = (a.z + b.z) / 2;
    out.push(`<path class="st-route-arrow" d="M0 -0.16 L0.22 0 L0 0.16 Z" transform="translate(${mx.toFixed(2)} ${mz.toFixed(2)}) rotate(${angle.toFixed(1)})"/>`);
  }
  return out.join('');
}

function dragPreviewSVG(): string {
  if (!drag || drag.mode !== 'new') return '';
  const x = Math.min(drag.start.x, drag.current.x);
  const z = Math.min(drag.start.z, drag.current.z);
  const w = Math.abs(drag.current.x - drag.start.x);
  const h = Math.abs(drag.current.z - drag.start.z);
  return `<rect class="st-newrect" x="${x}" y="${z}" width="${w}" height="${h}"/>`;
}

function calibSVG(): string {
  if (!calibPoints.length) return '';
  return `<g>
    ${calibPoints.map((point) => `<circle class="st-calib-dot" cx="${point.x}" cy="${point.z}" r=".14"/>`).join('')}
    ${calibPoints.length > 1 ? `<line class="st-calib" x1="${calibPoints[0].x}" y1="${calibPoints[0].z}" x2="${calibPoints[1].x}" y2="${calibPoints[1].z}"/>` : ''}
  </g>`;
}

function flashSVG(): string {
  if (!flash) return '';
  const fixture = level().fixtures.find((row) => row.id === flash);
  const zone = bundle.zones.find((row) => row.id === flash);
  const stop = [...bundle.stops, ...bundle.checkouts].find((row) => row.id === flash);
  if (fixture) return `<rect class="st-flash" x="${fixture.x0}" y="${fixture.z0}" width="${fixture.x1 - fixture.x0}" height="${fixture.z1 - fixture.z0}"/>`;
  if (zone) return `<rect class="st-flash" x="${zone.x0}" y="${zone.z0}" width="${zone.x1 - zone.x0}" height="${zone.z1 - zone.z0}"/>`;
  if (stop) return `<circle class="st-flash" cx="${stop.x}" cy="${stop.z}" r=".65"/>`;
  return '';
}

function scheduleCanvas() {
  if (canvasRaf) return;
  canvasRaf = window.requestAnimationFrame(() => {
    canvasRaf = 0;
    renderCanvas();
  });
}

// ---------------------------------------------------------------- pointer

function svgPoint(event: PointerEvent): Point {
  const svg = document.getElementById('st-svg') as SVGSVGElement | null;
  if (!svg) return { x: 0, z: 0 };
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const matrix = svg.getScreenCTM();
  if (!matrix) return { x: 0, z: 0 };
  const world = point.matrixTransform(matrix.inverse());
  return { x: world.x, z: world.y };
}

function snapped(point: Point): Point {
  if (!snap) return point;
  return { x: Math.round(point.x / snap) * snap, z: Math.round(point.z / snap) * snap };
}

function objectAt(target: Element): { selection: Selection; handle?: string } | null {
  const handle = target.closest<SVGElement>('[data-handle]')?.dataset.handle;
  const node = target.closest<SVGElement>('[data-kind]');
  if (!node) return null;
  const kind = node.dataset.kind;
  const id = node.dataset.id;
  if (!kind || !id) return null;
  if (kind === 'fixture' || kind === 'zone' || kind === 'stop' || kind === 'checkout') {
    return { selection: { kind, id } as Selection, handle };
  }
  if (kind === 'portal') {
    return { selection: { kind: 'portal', id, side: (node.dataset.side as 'lower' | 'upper') ?? 'lower' } };
  }
  if (kind === 'underlay') return { selection: { kind: 'underlay', id: 'underlay' } };
  return null;
}

canvasHost.addEventListener('pointerdown', (event) => {
  if ((event.target as Element).closest('.st-zoom')) return;
  if (event.button !== 0 && event.button !== 1) return;
  const world = svgPoint(event);
  const hit = objectAt(event.target as Element);

  if (event.button === 1 || tool === 'select' && !hit && !(event.target as Element).closest('.st-handle')) {
    if (tool === 'select' || event.button === 1) {
      drag = { mode: 'pan', startClient: { x: event.clientX, z: event.clientY }, startView: { x: view.x, z: view.z } };
      document.getElementById('st-svg')?.classList.add('is-panning');
      event.preventDefault();
      return;
    }
  }

  if (tool === 'fixture' || tool === 'zone') {
    if (hit) return;
    const start = snapped(world);
    drag = { mode: 'new', kind: tool, start, current: start };
    event.preventDefault();
    return;
  }

  if (tool === 'stop') {
    if (hit) return;
    addStop(snapped(world));
    event.preventDefault();
    return;
  }

  if (tool === 'calibrate') {
    if (!bundle.underlay) {
      toast('Import a floor-plan image first, then calibrate its scale.');
      return;
    }
    const point = { x: round2(world.x), z: round2(world.z) };
    calibPoints = [...calibPoints.slice(-1), point];
    if (calibPoints.length === 2) {
      const distance = Math.hypot(calibPoints[1].x - calibPoints[0].x, calibPoints[1].z - calibPoints[0].z);
      if (distance < 0.2) {
        toast('Pick two points further apart.');
        calibPoints = [point];
      } else {
        openCalibrate(distance);
      }
    }
    renderCanvas();
    return;
  }

  if (!hit) {
    selection = null;
    renderRight();
    renderCanvas();
    return;
  }

  selection = hit.selection;
  const levelForSelection = selectionLevel(selection);
  if (levelForSelection !== null && levelForSelection !== levelId) {
    levelId = levelForSelection;
    renderPanel();
  }
  renderRight();
  renderCanvas();
  if (readOnly()) return;

  if (hit.selection.kind === 'stop' || hit.selection.kind === 'checkout' || hit.selection.kind === 'fixture' || hit.selection.kind === 'zone') {
    if (hit.handle && hit.selection.kind !== 'stop' && hit.selection.kind !== 'checkout') {
      const rect = hit.selection.kind === 'fixture' ? byId(level().fixtures, hit.selection.id) : byId(bundle.zones, hit.selection.id);
      if (rect) drag = { mode: 'resize', sel: hit.selection, handle: hit.handle, start: world, original: { x0: rect.x0, x1: rect.x1, z0: rect.z0, z1: rect.z1 } };
    } else {
      drag = { mode: 'move', sel: hit.selection, start: world, original: clone(hit.selection.kind === 'fixture' ? byId(level().fixtures, hit.selection.id) : hit.selection.kind === 'zone' ? byId(bundle.zones, hit.selection.id) : selectedStop()) };
    }
  } else if (hit.selection.kind === 'portal') {
    const portal = byId(bundle.portals, hit.selection.id);
    if (portal) drag = { mode: 'move', sel: hit.selection, start: world, original: clone(portal) };
  }
  event.preventDefault();
});

window.addEventListener('pointermove', (event) => {
  const world = svgPoint(event);
  const cursor = document.getElementById('st-cursor');
  if (cursor) cursor.textContent = `${world.x.toFixed(1)}, ${world.z.toFixed(1)} m`;
  if (!drag) return;
  if (drag.mode === 'pan') {
    const svg = document.getElementById('st-svg') as SVGSVGElement | null;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const dx = ((event.clientX - drag.startClient.x) / Math.max(1, rect.width)) * view.w;
    const dz = ((event.clientY - drag.startClient.z) / Math.max(1, rect.height)) * view.h;
    view = { ...view, x: drag.startView.x - dx, z: drag.startView.z - dz };
    scheduleCanvas();
    return;
  }
  if (drag.mode === 'new') {
    drag.current = snapped(world);
    scheduleCanvas();
    return;
  }
  if (drag.mode === 'move') {
    let dx = world.x - drag.start.x;
    let dz = world.z - drag.start.z;
    if (event.shiftKey) {
      if (Math.abs(dx) > Math.abs(dz)) dz = 0;
      else dx = 0;
    }
    const original = drag.original as { x0: number; x1: number; z0: number; z1: number; x?: number; z?: number; lower?: Point; upper?: Point };
    if (drag.sel.kind === 'fixture' || drag.sel.kind === 'zone') {
      const fixture = byId(level().fixtures, drag.sel.id) ?? byId(bundle.zones, drag.sel.id);
      if (!fixture) return;
      const w = original.x1 - original.x0;
      const h = original.z1 - original.z0;
      const x0 = snapValue(original.x0 + dx);
      const z0 = snapValue(original.z0 + dz);
      fixture.x0 = x0;
      fixture.x1 = round2(x0 + w);
      fixture.z0 = z0;
      fixture.z1 = round2(z0 + h);
    } else if (drag.sel.kind === 'stop' || drag.sel.kind === 'checkout') {
      const stop = selectedStop();
      if (!stop) return;
      stop.x = snapValue(original.x! + dx);
      stop.z = snapValue(original.z! + dz);
    } else if (drag.sel.kind === 'portal') {
      const portal = selectedPortal();
      if (!portal) return;
      const side = drag.sel.side;
      const start = side === 'lower' ? original.lower! : original.upper!;
      portal[side] = { x: round2(start.x + dx), z: round2(start.z + dz) };
    }
    scheduleCanvas();
    return;
  }
  if (drag.mode === 'resize') {
    const rect = drag.sel.kind === 'fixture' ? byId(level().fixtures, drag.sel.id) : byId(bundle.zones, drag.sel.id);
    if (!rect) return;
    const x = snapValue(world.x);
    const z = snapValue(world.z);
    const handle = drag.handle;
    if (handle.includes('w')) rect.x0 = Math.min(x, rect.x1 - 0.4);
    if (handle.includes('e')) rect.x1 = Math.max(x, rect.x0 + 0.4);
    if (handle.includes('n')) rect.z0 = Math.min(z, rect.z1 - 0.4);
    if (handle.includes('s')) rect.z1 = Math.max(z, rect.z0 + 0.4);
    scheduleCanvas();
  }
});

window.addEventListener('pointerup', () => {
  if (!drag) return;
  const finished = drag;
  drag = null;
  document.getElementById('st-svg')?.classList.remove('is-panning');
  if (finished.mode === 'new') {
    const x0 = snapValue(Math.min(finished.start.x, finished.current.x));
    const x1 = snapValue(Math.max(finished.start.x, finished.current.x));
    const z0 = snapValue(Math.min(finished.start.z, finished.current.z));
    const z1 = snapValue(Math.max(finished.start.z, finished.current.z));
    if (x1 - x0 > 0.35 && z1 - z0 > 0.35) {
      if (finished.kind === 'fixture') addFixture({ x0, x1, z0, z1 });
      else addZone({ x0, x1, z0, z1 });
      return;
    }
  }
  if (finished.mode === 'move' || finished.mode === 'resize') {
    setFromSelection(Object.assign({}, finished.sel));
    touch();
    renderRight();
    renderCanvas();
  } else {
    renderCanvas();
  }
});

canvasHost.addEventListener('wheel', (event) => {
  event.preventDefault();
  const svg = document.getElementById('st-svg') as SVGSVGElement | null;
  if (!svg) return;
  const point = svgPoint(event as unknown as PointerEvent);
  const factor = event.deltaY > 0 ? 1.12 : 1 / 1.12;
  const width = Math.min(160, Math.max(5, view.w * factor));
  const height = view.h * (width / view.w);
  view = {
    x: point.x - (point.x - view.x) * (width / view.w),
    z: point.z - (point.z - view.z) * (height / view.h),
    w: width,
    h: height,
  };
  scheduleCanvas();
}, { passive: false });

function snapValue(value: number): number {
  if (!snap) return round2(value);
  return round2(Math.round(value / snap) * snap);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function setFromSelection(sel: Selection) {
  if (sel.kind === 'stop' || sel.kind === 'checkout') {
    const stop = selectedStop();
    if (stop) levelId = stop.level ?? 0;
  }
}

// ---------------------------------------------------------------- mutations

function addFixture(rect: { x0: number; x1: number; z0: number; z1: number }) {
  const fixture: BundleFixture = {
    id: `fixture-${Date.now().toString(36)}`,
    kind: 'gondola',
    label: 'New shelf run',
    height: 1.9,
    ...rect,
  };
  level().fixtures.push(fixture);
  selection = { kind: 'fixture', id: fixture.id };
  persistSoon();
  refreshIssuesSoon();
  render();
  toast('Fixture added. Set its kind and label in the inspector.');
}

function addZone(rect: { x0: number; x1: number; z0: number; z1: number }) {
  const zone: BundleZone = {
    id: `zone-${Date.now().toString(36)}`,
    label: 'New department',
    departments: ['aisles'],
    tone: 'aisle',
    level: levelId,
    ...rect,
  };
  bundle.zones.push(zone);
  selection = { kind: 'zone', id: zone.id };
  persistSoon();
  refreshIssuesSoon();
  render();
  toast('Zone added. Name it and choose a tone.');
}

function addStop(point: Point) {
  const stop: BundleStop = {
    id: `stop-${Date.now().toString(36)}`,
    name: 'New stop',
    short: 'New stop',
    zone: 'aisles',
    zoneLabel: 'Aisles',
    level: levelId,
    x: point.x,
    z: point.z,
    kind: 'shelf',
    dwell: 9,
    categories: [],
  };
  bundle.stops.push(stop);
  selection = { kind: 'stop', id: stop.id };
  persistSoon();
  refreshIssuesSoon();
  render();
  toast('Stop added. Give it a name and a department.');
}

function deleteSelection() {
  if (readOnly() || !selection) return;
  doDelete();
  persistSoon();
  refreshIssuesSoon();
  render();
}

function doDelete() {
  if (!selection) return;
  if (selection.kind === 'fixture') {
    const fixture = selectedFixture();
    level().fixtures = level().fixtures.filter((row) => row.id !== selection!.id);
    selection = null;
    return Boolean(fixture);
  }
  if (selection.kind === 'zone') {
    bundle.zones = bundle.zones.filter((row) => row.id !== selection!.id);
    selection = null;
    return true;
  }
  if (selection.kind === 'portal') {
    bundle.portals = bundle.portals.filter((row) => row.id !== selection!.id);
    selection = null;
    return true;
  }
  if (selection.kind === 'stop' || selection.kind === 'checkout') {
    bundle.stops = bundle.stops.filter((row) => row.id !== selection!.id);
    bundle.checkouts = bundle.checkouts.filter((row) => row.id !== selection!.id);
    for (const [category, stopId] of Object.entries(bundle.categoryStops)) {
      if (stopId === selection.id) delete bundle.categoryStops[category];
    }
    if (bundle.entranceId === selection.id) bundle.entranceId = bundle.stops.find((row) => row.kind === 'entrance')?.id ?? '';
    selection = null;
    return true;
  }
  return false;
}

function applyField(key: string, value: string | boolean) {
  if (readOnly()) return;
  if (selection?.kind === 'fixture') {
    const fixture = selectedFixture();
    if (!fixture) return;
    if (key === 'label') fixture.label = String(value);
    else if (key === 'kind') fixture.kind = String(value) as FixtureKind;
    else if (key === 'height') fixture.height = Number(value);
    else if (key === 'x0') fixture.x0 = Number(value);
    else if (key === 'x1') fixture.x1 = Number(value);
    else if (key === 'z0') fixture.z0 = Number(value);
    else if (key === 'z1') fixture.z1 = Number(value);
    renderCanvas();
    touch();
    return;
  }
  if (selection?.kind === 'stop' || selection?.kind === 'checkout') {
    const stop = selectedStop();
    if (!stop) return;
    if (key === 'name') stop.name = String(value);
    else if (key === 'short') stop.short = String(value);
    else if (key === 'kind') stop.kind = String(value) as BundleStop['kind'];
    else if (key === 'zone') {
      stop.zone = String(value) as BundleStop['zone'];
      stop.zoneLabel = DEPARTMENT_LABEL[stop.zone] ?? stop.zone;
    } else if (key === 'level') {
      stop.level = Number(value);
      if (stop.level !== levelId) {
        levelId = stop.level;
        renderPanel();
      }
    } else if (key === 'x') stop.x = Number(value);
    else if (key === 'z') stop.z = Number(value);
    else if (key === 'dwell') stop.dwell = Number(value);
    else if (key === 'serviceWait') stop.serviceWait = Number(value);
    else if (key === 'categories') {
      const categories = String(value).split(',').map((row) => row.trim()).filter(Boolean);
      assignCategories(stop.id, categories);
    }
    renderCanvas();
    touch();
    return;
  }
  if (selection?.kind === 'zone') {
    const zone = selectedZone();
    if (!zone) return;
    if (key === 'label') zone.label = String(value);
    else if (key === 'tone') zone.tone = String(value);
    else if (key === 'departments') zone.departments = String(value).split(',').map((row) => row.trim()).filter(Boolean);
    else if (key === 'x0') zone.x0 = Number(value);
    else if (key === 'x1') zone.x1 = Number(value);
    else if (key === 'z0') zone.z0 = Number(value);
    else if (key === 'z1') zone.z1 = Number(value);
    renderCanvas();
    touch();
    return;
  }
  if (selection?.kind === 'portal') {
    const portal = selectedPortal();
    if (!portal) return;
    if (key === 'label') portal.label = String(value);
    else if (key === 'kind') portal.kind = String(value) as 'lift' | 'stairs';
    else if (key === 'seconds') portal.seconds = Number(value);
    else if (key === 'accessible') portal.accessible = value === true || value === 'true';
    else if (key === 'lower.x') portal.lower.x = Number(value);
    else if (key === 'lower.z') portal.lower.z = Number(value);
    else if (key === 'upper.x') portal.upper.x = Number(value);
    else if (key === 'upper.z') portal.upper.z = Number(value);
    renderCanvas();
    touch();
    return;
  }
  if (selection?.kind === 'underlay' && bundle.underlay) {
    if (key === 'underlay.x') bundle.underlay.x = Number(value);
    else if (key === 'underlay.z') bundle.underlay.z = Number(value);
    else if (key === 'underlay.width') bundle.underlay.width = Number(value);
    else if (key === 'underlay.height') bundle.underlay.height = Number(value);
    renderCanvas();
    touch();
  }
}

function assignCategories(stopId: string, categories: string[]) {
  for (const stop of bundle.stops) {
    stop.categories = (stop.categories ?? []).filter((category) => !categories.includes(category));
  }
  const target = bundle.stops.find((stop) => stop.id === stopId);
  if (target) target.categories = [...new Set([...(target.categories ?? []), ...categories])];
  for (const category of categories) bundle.categoryStops[category] = stopId;
  refreshIssuesSoon();
}

function setCategoryStop(category: string, stopId: string) {
  if (readOnly()) return;
  if (!stopId) {
    delete bundle.categoryStops[category];
    for (const stop of bundle.stops) stop.categories = (stop.categories ?? []).filter((row) => row !== category);
  } else {
    assignCategories(stopId, [category]);
  }
  persistSoon();
  refreshIssuesSoon();
  renderPanel();
  renderCanvas();
}

// ---------------------------------------------------------------- actions

function selectStore(id: string) {
  if (id === currentId && id === bundle.id) return;
  persist();
  currentId = id;
  bundle = loadWorking(id);
  levelId = bundle.levels[0]?.id ?? 0;
  selection = null;
  preview = null;
  calibPoints = [];
  didFit = false;
  render();
}

function newStoreDialog() {
  openDialog('new');
}

function openDialog(kind: 'new' | 'calibrate' | 'delete' | 'duplicate', extra = '') {
  dialogKind = kind;
  if (kind === 'new') {
    dialogEl.innerHTML = `<form method="dialog" data-dialog="new"><div class="st-dialog-inner">
      <h2>A new store</h2>
      <p>Start with a blank floor. Import a plan next, trace the departments, and run the sample list through the real solver.</p>
      <div class="st-fields">
        <label class="st-field wide"><span>Name</span><input name="name" required value="My neighbourhood market" /></label>
        <label class="st-field"><span>Width m</span><input name="width" type="number" min="8" max="80" step="1" value="24" /></label>
        <label class="st-field"><span>Depth m</span><input name="depth" type="number" min="8" max="80" step="1" value="18" /></label>
        <label class="st-field wide"><span>Floors</span><select name="levels"><option value="1">One level</option><option value="2" selected>Ground + mezzanine</option></select></label>
      </div>
      <div class="st-dialog-actions"><button class="st-btn ghost" value="cancel" formmethod="dialog">Cancel</button><button class="st-btn primary" type="submit">Create store</button></div>
    </div></form>`;
  } else if (kind === 'calibrate') {
    dialogEl.innerHTML = `<form method="dialog" data-dialog="calibrate"><div class="st-dialog-inner">
      <h2>Calibrate the underlay</h2>
      <p>${extra} metres between the two points. This scales only the imported image; your traced shelves keep their coordinates.</p>
      <div class="st-fields"><label class="st-field wide"><span>Real distance (m)</span><input name="metres" type="number" min="0.5" step="0.1" value="10" autofocus /></label></div>
      <div class="st-dialog-actions"><button class="st-btn ghost" value="cancel" formmethod="dialog">Cancel</button><button class="st-btn primary" type="submit">Apply scale</button></div>
    </div></form>`;
  } else if (kind === 'delete') {
    dialogEl.innerHTML = `<form method="dialog" data-dialog="delete"><div class="st-dialog-inner">
      <h2>Delete ${esc(bundle.name)}?</h2>
      <p>This removes the local bundle. If it is published, the planner falls back to Meridian Market.</p>
      <div class="st-dialog-actions"><button class="st-btn ghost" value="cancel" formmethod="dialog">Keep it</button><button class="st-btn danger" type="submit">Delete store</button></div>
    </div></form>`;
  }
  dialogEl.showModal();
}

dialogEl.addEventListener('submit', (event) => {
  event.preventDefault();
  const submitter = (event as SubmitEvent).submitter as HTMLButtonElement | null;
  if (submitter?.value === 'cancel') {
    dialogEl.close();
    return;
  }
  const form = event.target as HTMLFormElement;
  const kind = form.dataset.dialog;
  const data = new FormData(form);
  if (kind === 'new') {
    const name = String(data.get('name') ?? '').trim() || 'Untitled market';
    const width = Math.max(8, Math.min(80, Number(data.get('width') ?? 24)));
    const depth = Math.max(8, Math.min(80, Number(data.get('depth') ?? 18)));
    const levels = Number(data.get('levels') ?? 1);
    const created = blankStore(name, width, depth, levels);
    let id = created.id;
    let suffix = 2;
    while (bundles.some((row) => row.id === id)) id = `${created.id}-${suffix++}`;
    created.id = id;
    bundles = [...bundles, created];
    saveLibrary({ version: 1, bundles, updatedAt: Date.now() });
    dialogEl.close();
    currentId = id;
    bundle = clone(created);
    levelId = 0;
    selection = null;
    preview = null;
    didFit = false;
    render();
    refreshIssues();
    toast('Store created. Import a floor plan, then trace the shelves.');
    return;
  }
  if (kind === 'calibrate') {
    const metres = Number(data.get('metres') ?? 0);
    const underlay = bundle.underlay;
    if (underlay && calibPoints.length === 2 && metres > 0.2) {
      const span = Math.hypot(calibPoints[1].x - calibPoints[0].x, calibPoints[1].z - calibPoints[0].z);
      const factor = metres / span;
      const anchor = calibPoints[0];
      underlay.x = anchor.x + (underlay.x - anchor.x) * factor;
      underlay.z = anchor.z + (underlay.z - anchor.z) * factor;
      underlay.width *= factor;
      underlay.height *= factor;
      calibPoints = [];
      persistSoon();
      renderCanvas();
      renderRight();
      toast(`Underlay scaled ×${factor.toFixed(2)}. Trace the walls on top.`);
    }
    dialogEl.close();
    return;
  }
  if (kind === 'delete') {
    bundles = bundles.filter((row) => row.id !== bundle.id);
    saveLibrary({ version: 1, bundles, updatedAt: Date.now() });
    if (currentId === bundle.id) {
      try {
        if (localStorage.getItem('groceryrun:store:v1') === bundle.id) publishStore('meridian-market');
      } catch { /* ignore */ }
    }
    dialogEl.close();
    currentId = bundles[0]?.id ?? 'meridian-market';
    bundle = loadWorking(currentId);
    levelId = 0;
    selection = null;
    preview = null;
    didFit = false;
    render();
    toast('Store deleted.');
  }
});

function openCalibrate(distance: number) {
  dialogKind = 'calibrate';
  dialogEl.innerHTML = `<form method="dialog" data-dialog="calibrate"><div class="st-dialog-inner">
    <h2>Calibrate the underlay</h2>
    <p>You measured ${distance.toFixed(2)} m between the two points on the plan. Type the real-world distance. This scales only the imported image; traced shelves keep their coordinates.</p>
    <div class="st-fields"><label class="st-field wide"><span>Real distance (m)</span><input name="metres" type="number" min="0.5" step="0.1" value="${Math.max(1, Math.round(distance))}" autofocus /></label></div>
    <div class="st-dialog-actions"><button class="st-btn ghost" value="cancel" formmethod="dialog">Cancel</button><button class="st-btn primary" type="submit">Apply scale</button></div>
  </div></form>`;
  dialogEl.showModal();
}

function action(name: string, target: HTMLElement) {
  switch (name) {
    case 'home':
      window.location.href = './';
      return;
    case 'level':
      levelId = Number(target.dataset.level);
      selection = null;
      didFit = false;
      renderPanel();
      renderCanvas();
      renderRight();
      return;
    case 'tool':
      tool = target.dataset.tool as Tool;
      calibPoints = [];
      renderTools();
      renderCanvas();
      return;
    case 'snap-toggle':
      snap = snap > 0 ? 0 : 0.25;
      renderTools();
      return;
    case 'zoom-in':
    case 'zoom-out':
    case 'zoom-fit': {
      if (name === 'zoom-fit') {
        didFit = false;
        fitView();
      } else {
        const factor = name === 'zoom-in' ? 1 / 1.2 : 1.2;
        const cx = view.x + view.w / 2;
        const cz = view.z + view.h / 2;
        view = {
          x: cx - (cx - view.x) * factor,
          z: cz - (cz - view.z) * factor,
          w: view.w * factor,
          h: view.h * factor,
        };
      }
      renderCanvas();
      return;
    }
    case 'validate':
      refreshIssues();
      toast(issues.some((row) => row.severity === 'error') ? 'Validation found blockers. See the list on the right.' : 'Store validates. Route preview is ready.');
      return;
    case 'duplicate':
      duplicateStore();
      return;
    case 'new-store':
      newStoreDialog();
      return;
    case 'load':
      selectStore(target.dataset.id ?? '');
      return;
    case 'delete-store':
      openDialog('delete');
      return;
    case 'underlay-import':
      if (!readOnly()) (document.getElementById('st-underlay-file') as HTMLInputElement).click();
      return;
    case 'underlay-clear':
      bundle.underlay = null;
      selection = null;
      persistSoon();
      renderPanel();
      renderCanvas();
      renderRight();
      return;
    case 'calibrate':
      if (readOnly()) return;
      tool = 'calibrate';
      calibPoints = [];
      renderTools();
      renderCanvas();
      toast('Click two points on a known dimension.');
      return;
    case 'duplicate-fixture': {
      const fixture = selectedFixture();
      if (!fixture) return;
      const copy = clone(fixture);
      copy.id = `${fixture.id}-copy-${Date.now().toString(36)}`;
      if (copy.label) copy.label = `${copy.label} copy`;
      copy.x0 += 0.6;
      copy.x1 += 0.6;
      copy.z0 += 0.6;
      copy.z1 += 0.6;
      level().fixtures.push(copy);
      selection = { kind: 'fixture', id: copy.id };
      touch();
      render();
      return;
    }
    case 'delete-fixture':
    case 'delete-stop':
    case 'delete-zone':
    case 'delete-portal':
      deleteSelection();
      return;
    case 'focus-selection': {
      const lvl = selectionLevel(selection);
      if (lvl !== null && lvl !== levelId) {
        levelId = lvl;
        renderPanel();
      }
      const point = selectionPoint();
      if (point) {
        const outline = level().outline;
        const pad = Math.max(2, (outline.x1 - outline.x0) * 0.12);
        view = { x: point.x - pad, z: point.z - pad, w: pad * 2, h: pad * 2 };
        didFit = true;
      }
      renderCanvas();
      return;
    }
    case 'export-bundle':
      exportBundle();
      return;
    case 'import-bundle':
      (document.getElementById('st-import-file') as HTMLInputElement).click();
      return;
    case 'publish':
      publish();
      return;
    case 'preview':
      runPreview();
      return;
    case 'preview-clear':
      preview = null;
      renderCanvas();
      renderRight();
      return;
    case 'profile':
      previewProfile = target.dataset.profile as RouteProfileId;
      renderRight();
      return;
    default:
      return;
  }
}

function selectionPoint(): Point | null {
  if (selection?.kind === 'stop' || selection?.kind === 'checkout') {
    const stop = selectedStop();
    return stop ? { x: stop.x, z: stop.z } : null;
  }
  if (selection?.kind === 'fixture') {
    const fixture = selectedFixture();
    return fixture ? { x: (fixture.x0 + fixture.x1) / 2, z: (fixture.z0 + fixture.z1) / 2 } : null;
  }
  if (selection?.kind === 'zone') {
    const zone = selectedZone();
    return zone ? { x: (zone.x0 + zone.x1) / 2, z: (zone.z0 + zone.z1) / 2 } : null;
  }
  if (selection?.kind === 'portal') {
    const portal = selectedPortal();
    if (!portal) return null;
    const point = selection?.kind === 'portal' && selection.side === 'upper' ? portal.upper : portal.lower;
    return { x: point.x, z: point.z };
  }
  return null;
}

function duplicateStore() {
  const copy = clone(bundle);
  let id = `${bundle.id}-copy`;
  let suffix = 2;
  while (bundles.some((row) => row.id === id)) id = `${bundle.id}-copy-${suffix++}`;
  copy.id = id;
  copy.name = `${bundle.name} (studio)`;
  copy.source = 'studio';
  copy.version = '0.1.0';
  copy.notes = `Duplicated from ${bundle.name}. Trace the real floor over the top.`;
  copy.itemStops = {};
  bundles = [...bundles, copy];
  saveLibrary({ version: 1, bundles, updatedAt: Date.now() });
  currentId = id;
  bundle = clone(copy);
  levelId = 0;
  selection = null;
  preview = null;
  didFit = false;
  render();
  refreshIssues();
  toast('Editable copy created.');
}

function publish() {
  if (readOnly()) {
    publishStore('meridian-market');
    toast('Meridian Market is live in the planner.');
    return;
  }
  refreshIssues();
  if (issues.some((issue) => issue.severity === 'error')) {
    toast('Fix the blockers before publishing. The validation list shows where.');
    renderRight();
    return;
  }
  persist();
  publishStore(bundle.id);
  toast(`${bundle.name} published. The planner now boots into this store.`, 4200);
}

function exportBundle() {
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slug(bundle.name) || bundle.id}.groceryrun.json`;
  link.click();
  URL.revokeObjectURL(url);
  toast('Bundle exported.');
}

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function importUnderlay(file: File) {
  if (file.size > 7_000_000) {
    toast('That image is over 7 MB. Use a smaller export so the bundle still fits in local storage.');
    return;
  }
  const src = await readFile(file);
  let width = 300;
  let height = 200;
  if (!file.type.includes('svg')) {
    const image = new Image();
    image.src = src;
    try {
      await image.decode();
      width = image.naturalWidth;
      height = image.naturalHeight;
    } catch {
      toast('That image could not be read.');
      return;
    }
  }
  const outline = bundle.levels[0].outline;
  let drawWidth = (outline.x1 - outline.x0) * 0.92;
  let drawHeight = drawWidth * (height / width);
  if (drawHeight > (outline.z1 - outline.z0) * 0.92) {
    drawHeight = (outline.z1 - outline.z0) * 0.92;
    drawWidth = drawHeight * (width / height);
  }
  bundle.underlay = {
    name: file.name,
    src,
    x: (outline.x0 + outline.x1) / 2 - drawWidth / 2,
    z: (outline.z0 + outline.z1) / 2 - drawHeight / 2,
    width: drawWidth,
    height: drawHeight,
    opacity: 0.55,
  };
  selection = { kind: 'underlay', id: 'underlay' };
  persistSoon();
  renderPanel();
  renderCanvas();
  renderRight();
  toast('Plan imported. Use Calibrate on a known dimension, then trace the walls.');
}

async function importBundle(file: File) {
  try {
    const text = await file.text();
    const parsed = JSON.parse(text) as StoreBundle;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.levels) || !Array.isArray(parsed.stops)) {
      toast('That file is not a GroceryRun store bundle.');
      return;
    }
    const check = validateStore({ ...parsed, id: parsed.id || slug(parsed.name || 'imported-store') });
    const errors = check.filter((row) => row.severity === 'error');
    let id = parsed.id || slug(parsed.name || 'imported-store');
    let suffix = 2;
    while (bundles.some((row) => row.id === id)) id = `${slug(parsed.name || 'imported-store')}-${suffix++}`;
    const imported: StoreBundle = { ...parsed, id, source: parsed.source ?? 'studio' };
    bundles = [...bundles, imported];
    saveLibrary({ version: 1, bundles, updatedAt: Date.now() });
    currentId = id;
    bundle = clone(imported);
    levelId = 0;
    selection = null;
    preview = null;
    didFit = false;
    render();
    refreshIssues();
    toast(errors.length ? `Imported with ${errors.length} blockers. Open Validation.` : 'Bundle imported and validated.');
  } catch (error) {
    toast(`Could not import: ${(error as Error).message}`);
  }
}

// ---------------------------------------------------------------- routing

function runPreview() {
  refreshIssues();
  const errors = issues.filter((issue) => issue.severity === 'error');
  if (errors.length) {
    toast(`${errors.length} blockers still stop a route. Check the validation list.`, 4200);
    renderRight();
    return;
  }
  const textarea = document.getElementById('st-list') as HTMLTextAreaElement | null;
  previewList = textarea?.value ?? previewList;
  try {
    useStore(bundle);
    const parsed = parseList(previewList);
    if (!parsed.items.length) {
      toast('The preview list is empty.');
      return;
    }
    const plan = solveRoute(parsed.items, previewProfile);
    preview = { plan, lines: parsed.items.length, at: Date.now() };
    if (!plan.levels.includes(levelId)) {
      levelId = plan.levels[0];
      renderPanel();
      renderTools();
    }
    renderCanvas();
    renderRight();
    toast(`${plan.stops.length} stops · ${Math.round(plan.distance)} m · ${Math.max(1, Math.round(plan.duration / 60))} min · ${parsed.items.length} lines`);
  } catch (error) {
    toast(`The solver could not route this store: ${(error as Error).message}`, 5000);
  }
}

// ---------------------------------------------------------------- events

document.addEventListener('click', (event) => {
  const actionEl = (event.target as Element).closest<HTMLElement>('[data-act]');
  if (actionEl) {
    event.preventDefault();
    action(actionEl.dataset.act ?? '', actionEl);
    return;
  }
  const issueEl = (event.target as Element).closest<HTMLElement>('[data-issue]');
  if (issueEl) {
    const issue = issues[Number(issueEl.dataset.issue)];
    if (issue) focusIssue(issue);
  }
});

document.addEventListener('change', (event) => {
  const target = event.target as HTMLInputElement | HTMLSelectElement;
  if (target.id === 'st-store-select') {
    selectStore(target.value);
    return;
  }
  const assign = (target as HTMLSelectElement).dataset.assign;
  if (assign) {
    setCategoryStop(assign, target.value);
    return;
  }
  if ((target as HTMLElement).dataset.act === 'snap-toggle') {
    snap = (target as HTMLInputElement).checked ? 0.25 : 0;
    renderTools();
    return;
  }
  if ((target as HTMLInputElement).dataset.underlayOpacity !== undefined) {
    if (bundle.underlay) {
      bundle.underlay.opacity = Number(target.value);
      persistSoon();
      renderCanvas();
    }
  }
});

document.addEventListener('input', (event) => {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement;
  if (target.id === 'st-name') {
    bundle.name = target.value;
    persistSoon();
    return;
  }
  if (target.id === 'st-list') {
    previewList = target.value;
    return;
  }
  if (target.dataset.underlayOpacity !== undefined) {
    if (bundle.underlay) {
      bundle.underlay.opacity = Number(target.value);
      renderCanvas();
    }
    return;
  }
  if (target.dataset.field) applyField(target.dataset.field, target.type === 'checkbox' ? (target as HTMLInputElement).checked : target.value);
});

document.addEventListener('change', (event) => {
  const target = event.target as HTMLInputElement;
  if (target.dataset.field) applyField(target.dataset.field, target.type === 'checkbox' ? target.checked : target.value);
});

const underlayInput = document.getElementById('st-underlay-file') as HTMLInputElement;
underlayInput.addEventListener('change', () => {
  const file = underlayInput.files?.[0];
  if (file) void importUnderlay(file);
  underlayInput.value = '';
});

const bundleInput = document.getElementById('st-import-file') as HTMLInputElement;
bundleInput.addEventListener('change', () => {
  const file = bundleInput.files?.[0];
  if (file) void importBundle(file);
  bundleInput.value = '';
});

document.addEventListener('keydown', (event) => {
  const typing = (event.target as Element)?.closest?.('input, textarea, select, [contenteditable="true"]');
  if (typing) return;
  const key = event.key.toLowerCase();
  if (key === 'v' || key === 'f' || key === 'z' || key === 's' || key === 'c') {
    tool = key === 'v' ? 'select' : key === 'f' ? 'fixture' : key === 'z' ? 'zone' : key === 's' ? 'stop' : 'calibrate';
    calibPoints = [];
    renderTools();
    renderCanvas();
    return;
  }
  if (key === 'escape') {
    selection = null;
    calibPoints = [];
    renderRight();
    renderCanvas();
    return;
  }
  if ((key === 'delete' || key === 'backspace') && selection && !readOnly()) {
    event.preventDefault();
    deleteSelection();
  }
});

function focusIssue(issue: StoreIssue) {
  refreshIssues();
  if (issue.level !== undefined && issue.level !== levelId) {
    levelId = issue.level;
    renderPanel();
    renderTools();
  }
  if (issue.ref) {
    if (bundle.portals.some((row) => row.id === issue.ref)) {
      const portal = bundle.portals.find((row) => row.id === issue.ref)!;
      selection = { kind: 'portal', id: portal.id, side: portal.fromLevel === levelId ? 'lower' : 'upper' };
    } else if (bundle.zones.some((row) => row.id === issue.ref)) {
      selection = { kind: 'zone', id: issue.ref };
    } else if (bundle.levels.some((row) => row.fixtures.some((f) => f.id === issue.ref))) {
      levelId = bundle.levels.find((row) => row.fixtures.some((f) => f.id === issue.ref))!.id;
      selection = { kind: 'fixture', id: issue.ref };
    } else if (bundle.stops.some((row) => row.id === issue.ref)) {
      selection = { kind: 'stop', id: issue.ref };
    } else if (bundle.checkouts.some((row) => row.id === issue.ref)) {
      selection = { kind: 'checkout', id: issue.ref };
    } else if (issue.ref in bundle.categoryStops) {
      const stopId = bundle.categoryStops[issue.ref];
      selection = stopsContain(stopId) ? { kind: 'stop', id: stopId } : null;
    }
  }
  flash = issue.ref ?? null;
  if (issue.point) {
    const pad = 6;
    view = { x: issue.point.x - pad, z: issue.point.z - pad, w: pad * 2, h: pad * 2 };
    didFit = true;
  }
  renderPanel();
  renderCanvas();
  renderRight();
  window.setTimeout(() => {
    flash = null;
    renderCanvas();
  }, 2400);
}

function stopsContain(id: string): boolean {
  return bundle.stops.some((row) => row.id === id) || bundle.checkouts.some((row) => row.id === id);
}

// ---------------------------------------------------------------- boot

function updateCursorLabel() {
  const cursor = document.getElementById('st-cursor');
  if (cursor) cursor.textContent = '—';
}

window.addEventListener('resize', () => scheduleCanvas());

for (const row of bundle.levels) {
  if (!Number.isFinite(row.walk.inset)) row.walk.inset = 0.1;
}

render();
refreshIssues();
fitView();
renderCanvas();

// Expose a tiny console surface for screenshots and debugging.
(window as unknown as { __STUDIO: unknown }).__STUDIO = {
  state: () => ({ bundle, levelId, tool, selection, preview, issues }),
  load: (id: string) => selectStore(id),
  select: (kind: string, id: string, side?: string) => {
    selection = kind === 'portal' ? { kind: 'portal', id, side: side === 'upper' ? 'upper' : 'lower' } : { kind: kind as 'fixture', id };
    renderRight();
    renderCanvas();
  },
  level: (id: number) => {
    levelId = id;
    renderPanel();
    renderCanvas();
  },
  tool: (next: Tool) => {
    tool = next;
    renderTools();
    renderCanvas();
  },
  preview: (profile: RouteProfileId = 'quickest') => {
    previewProfile = profile;
    runPreview();
  },
  fit: () => {
    didFit = false;
    fitView();
    renderCanvas();
  },
};

// Keep the inspector labels and status fresh when the library changes elsewhere.
window.addEventListener('focus', () => {
  if (!document.querySelector('#st-dialog[open]')) refreshIssues();
});

function fmt(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function labelFor(category: string): string {
  return DEPARTMENT_LABEL[category] ?? category.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}
