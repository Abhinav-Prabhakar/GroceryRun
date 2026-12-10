import { INVENTORY } from './inventory';
import type { ItemDef, LineItem } from './types';

export type Unresolved = { raw: string; suggestions: ItemDef[] };
export type ParsedList = {
  items: LineItem[];
  unresolved: Unresolved[];
  raw: string;
};

const NUMBER_WORDS: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  dozen: 12, 'half dozen': 6, couple: 2, few: 3,
};

/**
 * Curated defaults for the words people actually write on a list. Without
 * this, “sourdough” can land on sourdough pretzels and “garlic” on garlic
 * sauce. The fuzzy matcher handles everything else.
 */
const PINNED: Record<string, string> = {
  milk: 'cat-cream-top-whole-milk',
  'whole milk': 'cat-cream-top-whole-milk',
  butter: 'cat-sweet-cream-butter',
  yoghurt: 'cat-meadow-yogurt-plain',
  yogurt: 'cat-meadow-yogurt-plain',
  cheese: 'cat-cave-aged-cheddar',
  cheddar: 'cat-cave-aged-cheddar',
  eggs: 'dept-dairy-eggs',
  cream: 'dept-dairy-cream',
  'orange juice': 'dept-dairy-orange-juice',
  'oat milk': 'dept-dairy-oat-milk',
  bread: 'dept-bakery-sourdough',
  sourdough: 'dept-bakery-sourdough',
  baguette: 'dept-bakery-baguette',
  croissant: 'dept-bakery-croissant',
  bagels: 'dept-bakery-bagels',
  cake: 'dept-bakery-cake',
  garlic: 'dept-produce-garlic',
  onions: 'dept-produce-onions',
  onion: 'dept-produce-onions',
  potatoes: 'dept-produce-potatoes',
  'sweet potatoes': 'dept-produce-sweet-potatoes',
  tomatoes: 'dept-produce-tomatoes',
  'cherry tomatoes': 'dept-produce-cherry-tomatoes',
  bananas: 'dept-produce-bananas',
  apples: 'dept-produce-apples',
  oranges: 'dept-produce-oranges',
  lemons: 'dept-produce-lemons',
  limes: 'dept-produce-limes',
  avocados: 'dept-produce-avocados',
  carrots: 'dept-produce-carrots',
  peppers: 'dept-produce-peppers',
  lettuce: 'dept-produce-lettuce',
  broccoli: 'dept-produce-broccoli',
  mushrooms: 'dept-produce-mushrooms',
  cilantro: 'dept-produce-cilantro',
  parsley: 'dept-produce-parsley',
  basil: 'dept-produce-basil',
  chicken: 'dept-meat-chicken-breast',
  'chicken breast': 'dept-meat-chicken-breast',
  mince: 'dept-meat-mince',
  'ground beef': 'dept-meat-mince',
  steak: 'dept-meat-steak',
  salmon: 'dept-fish-salmon',
  prawns: 'dept-fish-prawns',
  ham: 'dept-deli-ham',
  turkey: 'dept-deli-turkey',
  salami: 'dept-deli-salami',
  hummus: 'dept-deli-hummus',
  brie: 'dept-cheese-brie',
  parmesan: 'dept-cheese-parmesan',
  coffee: 'cat-morning-ledger-house-blend',
  tea: 'cat-first-light-earl-grey',
  pasta: 'cat-oldmill-spaghetti',
  spaghetti: 'cat-oldmill-spaghetti',
  rice: 'cat-northlight-jasmine-rice',
  'olive oil': 'cat-groveside-olive-oil',
  'tomato sauce': 'cat-grove-ember-tomato-basil',
  'pasta sauce': 'cat-grove-ember-tomato-basil',
  flour: 'cat-oldmill-all-purpose-flour',
  sugar: 'cat-field-fold-cane-sugar',
  chocolate: 'cat-velvet-bar-sea-salt-dark',
  'ice cream': 'dept-frozen-ice-cream',
  peas: 'cat-green-garden-peas',
  'frozen peas': 'cat-green-garden-peas',
  berries: 'cat-berry-bright-mixed-berries',
  pizza: 'cat-base-camp-three-cheese-pizza',
  waffles: 'cat-morning-round-buttermilk-waffles',
  water: 'cat-northlight-still-water',
  chips: 'cat-ridge-runner-sea-salt',
  crisps: 'cat-ridge-runner-sea-salt',
  'laundry detergent': 'cat-deep-clean-laundry',
  detergent: 'cat-deep-clean-laundry',
  'dish soap': 'cat-clear-day-lemon-dish',
  'toilet paper': 'cat-everyday-paper-12-rolls',
  'toilet roll': 'cat-everyday-paper-12-rolls',
  'paper towels': 'cat-kitchen-cloth-2-rolls',
  'kitchen roll': 'cat-kitchen-cloth-2-rolls',
  'dog food': 'cat-good-dog-chicken',
  'cat food': 'cat-good-cat-ocean-fish',
  wine: 'dept-wine-red',
  'red wine': 'dept-wine-red',
  'white wine': 'dept-wine-white',
  beer: 'dept-beer-lager',
  nappies: 'dept-baby-nappies',
  diapers: 'dept-baby-nappies',
  toothpaste: 'dept-care-toothpaste',
  painkillers: 'dept-pharmacy-painkillers',
  plasters: 'dept-pharmacy-plasters',
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9% ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const singular = (word: string) => {
  if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (word.length > 4 && word.endsWith('oes')) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
};

const tokens = (s: string) => norm(s).split(' ').filter(Boolean).map(singular);

function parseQuantity(raw: string): { qty: number; text: string; weightOverride?: number } {
  let text = raw.trim();
  let qty = 1;
  let weightOverride: number | undefined;

  // 500 g / 1 kg / 2 lb
  const weight = text.match(/^(\d+(?:\.\d+)?)\s*(kg|g|grams?|lb|lbs|pounds?)\s+(?:of\s+)?(.+)$/i);
  if (weight) {
    const n = Number.parseFloat(weight[1]);
    const unit = weight[2].toLowerCase();
    weightOverride = unit === 'kg' ? n : unit === 'g' || unit.startsWith('gram') ? n / 1000 : n * 0.4536;
    qty = 1;
    return { qty, text: weight[3].trim(), weightOverride };
  }

  // 2 x milk / 2x milk / 2 milk
  let m = text.match(/^(\d+(?:\.\d+)?)\s*(?:x|×)?\s+(.+)$/i);
  if (m) {
    qty = Math.max(1, Math.min(99, Math.round(Number.parseFloat(m[1]))));
    text = m[2];
  } else {
    // six eggs
    m = text.match(/^([a-z]+(?:\s+[a-z]+)?)\s+(?:of\s+)?(.+)$/i);
    if (m && NUMBER_WORDS[m[1].toLowerCase()] !== undefined) {
      qty = NUMBER_WORDS[m[1].toLowerCase()];
      text = m[2];
    }
  }

  // milk x2 / milk (2) / milk × 2
  m = text.match(/^(.+?)\s*(?:x|×|\*|\(|\[)\s*(\d+)\s*\)?\]?$/i);
  if (m) {
    text = m[1];
    qty *= Math.max(1, Math.min(99, Number.parseInt(m[2], 10)));
  }

  // "2 packs of chicken" -> drop the packaging phrase
  text = text.replace(/^(?:pack|packs|packet|packets|bottle|bottles|tin|tins|can|cans|bag|bags|box|boxes|bunch|bunches|loaf|loaves|tub|tubs|punnet|punnets)\s+(?:of\s+)?/i, '');
  return { qty, text: text.replace(/\s+/g, ' ').trim(), weightOverride };
}

function score(item: ItemDef, query: string): number {
  const q = norm(query);
  const qTokens = tokens(query);
  if (!q) return 0;
  let best = 0;
  const names = [item.name, ...item.aliases, item.category.replace(/-/g, ' ')];
  for (const alias of names) {
    const a = norm(alias);
    if (!a) continue;
    if (a === q) best = Math.max(best, 120);
    else if (a.startsWith(q) || q.startsWith(a)) best = Math.max(best, 78 - Math.abs(a.length - q.length));
    else if (a.includes(q)) best = Math.max(best, 52);
    else if (q.includes(a) && a.length > 3) best = Math.max(best, 44);
  }
  const itemTokens = tokens(`${item.name} ${item.aliases.join(' ')} ${item.category}`);
  const set = new Set(itemTokens);
  let overlap = 0;
  for (const t of qTokens) {
    if (set.has(t)) overlap += 1;
    else if (itemTokens.some((it) => it.startsWith(t) || t.startsWith(it))) overlap += 0.5;
  }
  best += (overlap / Math.max(1, qTokens.length)) * 24;
  // Prefer specific words in the product name over generic category aliases.
  if (tokens(item.name).some((t) => qTokens.includes(t))) best += 5;
  const firstName = tokens(item.name)[0];
  if (firstName && qTokens[0] === firstName) best += 9;
  if (norm(item.name).startsWith(q)) best += 6;
  return best;
}

export function resolveOne(raw: string): { item?: ItemDef; suggestions: ItemDef[] } {
  const pinned = PINNED[norm(raw)];
  if (pinned) {
    const item = INVENTORY.find((i) => i.id === pinned);
    if (item) {
      const suggestions = INVENTORY
        .map((candidate) => ({ item: candidate, s: score(candidate, raw) }))
        .filter((r) => r.item.id !== pinned)
        .sort((a, b) => b.s - a.s)
        .slice(0, 3)
        .map((r) => r.item);
      return { item, suggestions };
    }
  }
  const ranked = INVENTORY.map((item) => ({ item, s: score(item, raw) })).sort((a, b) => b.s - a.s);
  const top = ranked[0];
  if (!top || top.s < 30) {
    return { suggestions: ranked.slice(0, 4).map((r) => r.item) };
  }
  return { item: top.item, suggestions: ranked.slice(1, 4).map((r) => r.item) };
}

/**
 * Turn a pasted or spoken list into resolved line items. Splits on newlines,
 * commas and semicolons; preserves quantities and dedupes repeats.
 */
export function parseList(raw: string, overrides: Record<string, string> = {}): ParsedList {
  const chunks = raw
    .split(/[\n,;]+/)
    .map((s) => s.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter((s) => s && !s.endsWith(':'));

  const items: LineItem[] = [];
  const unresolved: Unresolved[] = [];

  for (const chunk of chunks) {
    const { qty, text, weightOverride } = parseQuantity(chunk);
    const query = text || chunk;
    if (!query) continue;
    const forced = overrides[chunk] ?? overrides[query];
    let def: ItemDef | undefined;
    if (forced) def = INVENTORY.find((i) => i.id === forced);
    let suggestions: ItemDef[] = [];
    if (!def) {
      const resolved = resolveOne(query);
      def = resolved.item;
      suggestions = resolved.suggestions;
    }
    if (!def) {
      unresolved.push({ raw: chunk, suggestions });
      continue;
    }
    const existing = items.find((i) => i.def.id === def!.id);
    if (existing) {
      existing.qty += qty;
      if (weightOverride) existing.weightOverride = (existing.weightOverride ?? 0) + weightOverride;
    } else {
      items.push({
        key: `${def.id}-${items.length}`,
        def,
        qty,
        weightOverride,
        raw: chunk,
      });
    }
  }

  return { items, unresolved, raw };
}

/** Re-resolve a single unresolved row after the user picks a suggestion. */
export function lineFromChoice(raw: string, def: ItemDef): LineItem {
  const { qty, weightOverride } = parseQuantity(raw);
  return {
    key: `${def.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    def,
    qty,
    weightOverride,
    raw,
  };
}

export function itemWeight(item: LineItem): number {
  return item.weightOverride ?? item.def.weight * item.qty;
}

export function itemVolume(item: LineItem): number {
  return item.def.volume * item.qty;
}
