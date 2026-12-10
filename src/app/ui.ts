const PATHS: Record<string, string> = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  mic: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  pin: '<path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  cart: '<circle cx="9" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/><path d="M3 4h2l2.6 10.2a2 2 0 0 0 2 1.5h6.9a2 2 0 0 0 1.9-1.4L21 8H6"/>',
  basket: '<path d="M4 10h16l-1.6 8.2a2 2 0 0 1-2 1.6H7.6a2 2 0 0 1-2-1.6L4 10Z"/><path d="M8 10 10 3M16 10 14 3M9 14h6"/>',
  bag: '<path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  cube: '<path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z"/><path d="M3 7l9 5 9-5M12 22V12"/>',
  play: '<path d="m8 5 11 7-11 7V5Z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  store: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6"/><path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M9 20v-6h6v6"/>',
  sound: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>',
  mute: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 5 6M21 9l-5 6"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 6.7M20 4v7h-7"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
  skip: '<path d="m5 5 9 7-9 7V5ZM18 5v14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  route: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a4 4 0 0 1 0 8h-4a4 4 0 0 0 0 4h5.5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  swap: '<path d="M4 7h14l-3-3M20 17H6l3 3"/>',
  move: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  heart: '<path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.6l-1-1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  leaf: '<path d="M20 4c-8 0-14 4-14 11a5 5 0 0 0 5 5c7 0 9-9 9-16ZM4 21c1-5 4-8 9-10"/>',
  snow: '<path d="M12 2v20M4.2 6.5l15.6 11M19.8 6.5 4.2 17.5"/>',
  flame: '<path d="M12 22c4 0 7-3 7-7 0-3-2-5-4-7 0 3-2 4-3 5 0-4-2-7-4-9 0 4-3 7-3 11 0 4 3 7 7 7Z"/>',
  chemical: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  tag: '<path d="M3 3h8l10 10-8 8L3 11V3Z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
  weight: '<path d="M6 7h12l3 14H3L6 7Z"/><circle cx="12" cy="5.5" r="2.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  door: '<path d="M4 21V4h10v17M14 21h6V10M10 12h.01"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  cloud: '<path d="M7 18a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 10.5 4 4 0 0 1 17.5 18H7Z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1.2 1.2M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1.2-1.2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.3 1a7 7 0 0 0-1.7-1L14.5 3h-5l-.4 2.6a7 7 0 0 0-1.7 1l-2.3-1-2 3.4L5.1 11a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 1.7 1l.4 2.6h5l.4-2.6a7 7 0 0 0 1.7-1l2.3 1 2-3.4-2-1.5c.1-.3.1-.6.1-1Z"/>',
};

export function icon(name: keyof typeof PATHS | string, size = 18, extra = ''): string {
  const p = PATHS[name] ?? PATHS.info;
  return `<svg class="ico ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}

export function esc(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const clockAt = (baseMs: number, offsetSec: number) =>
  new Date(baseMs + offsetSec * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export const minutes = (sec: number) =>
  sec < 90 ? `${Math.max(1, Math.round(sec))} sec` : `${Math.round(sec / 60)} min`;

export const duration = (sec: number) => {
  const total = Math.max(0, Math.round(sec / 60));
  if (total < 1) return 'Under a minute';
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m} min`;
  if (!m) return `${h} hr`;
  return `${h} hr ${m} min`;
};

export const compactDuration = (sec: number) => {
  const total = Math.max(0, Math.round(sec / 60));
  if (!total) return '<1 min';
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}` : `${m} min`;
};

/** Minute:second, for comparing profiles that differ by a few seconds. */
export const preciseDuration = (sec: number) => {
  const total = Math.max(0, Math.round(sec));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${m}:${String(s).padStart(2, '0')}`;
};

export const dist = (m: number) => `${Math.round(m)} m`;

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const pct = (n: number) => `${Math.round(n * 100)}%`;

export const qty = (n: number) => (n === 1 ? '1' : String(n));

export const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

export const itemTags = (item: {
  def: { temp: string; fragile: number; heavy?: boolean; chemical?: boolean; bulky?: boolean };
}) => {
  const tags: { label: string; kind: string; icon?: string }[] = [];
  if (item.def.temp === 'frozen') tags.push({ label: 'Frozen', kind: 'frozen', icon: 'snow' });
  else if (item.def.temp === 'chilled') tags.push({ label: 'Chilled', kind: 'cold' });
  if (item.def.heavy) tags.push({ label: 'Heavy', kind: 'heavy', icon: 'weight' });
  else if (item.def.bulky) tags.push({ label: 'Bulky', kind: 'bulky' });
  if (item.def.fragile >= 0.6) tags.push({ label: 'Fragile', kind: 'fragile' });
  if (item.def.chemical) tags.push({ label: 'Keep apart', kind: 'chem', icon: 'chemical' });
  return tags;
};

export const tagRow = (item: Parameters<typeof itemTags>[0]) =>
  itemTags(item)
    .map(
      (t) =>
        `<span class="tag tag-${t.kind}">${t.icon ? icon(t.icon, 11) : ''}${esc(t.label)}</span>`,
    )
    .join('');

export const badge = (n: number | string) => `<span class="badge">${esc(n)}</span>`;

export const aisleLabel = (aisle?: number) => (aisle ? `Aisle ${aisle}` : '');

export const deptColour: Record<string, string> = {
  produce: '#6f8b3c',
  bakery: '#c58b3f',
  deli: '#c0603c',
  meat: '#a54f46',
  dairy: '#7f96a0',
  frozen: '#6b93a8',
  wine: '#7a4a57',
  beauty: '#9a7f9c',
  pharmacy: '#6f8f80',
  aisles: '#d9a441',
  checkout: '#10382c',
  entrance: '#10382c',
  cafe: '#a97c4a',
};
