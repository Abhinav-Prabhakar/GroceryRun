import { itemVolume, itemWeight } from './parse';
import type { Bag, BagLayer, BagPlan, LineItem } from './types';

const AMBIENT_CAP = 24;
const COLD_CAP = 18;
const CHEM_CAP = 14;

function layerOf(item: LineItem): BagLayer['position'] {
  if (item.def.fragile >= 0.62) return 'top';
  if (item.def.heavy || itemWeight(item) >= 1.6 || item.def.bulky) return 'bottom';
  return 'middle';
}

function makeBag(id: string, label: string, kind: Bag['kind'], items: LineItem[]): Bag {
  const layers: BagLayer[] = [
    { position: 'bottom', items: items.filter((i) => layerOf(i) === 'bottom') },
    { position: 'middle', items: items.filter((i) => layerOf(i) === 'middle') },
    { position: 'top', items: items.filter((i) => layerOf(i) === 'top') },
  ].filter((l) => l.items.length) as BagLayer[];
  return {
    id,
    label,
    kind,
    volume: items.reduce((s, i) => s + itemVolume(i), 0),
    weight: items.reduce((s, i) => s + itemWeight(i), 0),
    layers,
  };
}

function pack(items: LineItem[], capacity: number, kind: Bag['kind'], prefix: string, labelPrefix: string): Bag[] {
  const bags: LineItem[][] = [];
  const sorted = [...items].sort((a, b) => itemVolume(b) - itemVolume(a));
  for (const item of sorted) {
    const v = itemVolume(item);
    let placed = false;
    for (const bag of bags) {
      const used = bag.reduce((s, i) => s + itemVolume(i), 0);
      if (used + v <= capacity) {
        bag.push(item);
        placed = true;
        break;
      }
    }
    if (!placed) bags.push([item]);
  }
  return bags.map((bag, i) => makeBag(`${prefix}-${i + 1}`, `${labelPrefix} ${i + 1}`, kind, bag));
}

const listNames = (items: LineItem[], max = 3) => {
  const names = items.map((i) => i.def.name.replace(/\b\w/g, (c) => c.toUpperCase()));
  if (names.length <= max) return names.join(', ');
  return `${names.slice(0, max).join(', ')} +${names.length - max}`;
};

export function buildBagPlan(
  orderedItems: LineItem[],
  pickupIndex: Map<string, number> = new Map(),
  container?: 'cart' | 'basket' | 'auto',
): BagPlan {
  const volume = orderedItems.reduce((s, i) => s + itemVolume(i), 0);
  const weight = orderedItems.reduce((s, i) => s + itemWeight(i), 0);
  const bulky = orderedItems.filter((i) => i.def.bulky).length;
  const cart = container === 'cart'
    ? true
    : container === 'basket'
      ? false
      : volume > 28 || weight > 12 || bulky > 1 || orderedItems.length > 18;

  const cold = orderedItems.filter((i) => i.def.temp === 'frozen' || i.def.temp === 'chilled');
  const chem = orderedItems.filter((i) => i.def.chemical);
  const ambient = orderedItems.filter((i) => i.def.temp === 'ambient' && !i.def.chemical);

  const coldBags = pack(cold, COLD_CAP, 'cold', 'cold', 'Cold bag');
  const chemBags = pack(chem, CHEM_CAP, 'chemical', 'chem', 'Household bag');
  const ambientBags = pack(ambient, AMBIENT_CAP, 'ambient', 'bag', 'Bag');
  const bags = [...ambientBags, ...coldBags, ...chemBags];

  const baskets = cart ? 0 : Math.max(1, Math.min(3, Math.ceil(volume / 16)));
  const coldBagsCount = Math.max(cold.length ? 1 : 0, coldBags.length);
  const parts: string[] = [];
  if (cart) parts.push('1 cart');
  else parts.push(`${baskets} ${baskets === 1 ? 'basket' : 'baskets'}`);
  if (coldBagsCount) parts.push(`${coldBagsCount} cold ${coldBagsCount === 1 ? 'bag' : 'bags'}`);
  const summary = parts.join(' · ');

  let entry = '';
  if (cart && coldBagsCount) entry = `Take one cart and ${coldBagsCount === 1 ? 'a cold bag' : `${coldBagsCount} cold bags`} from the corral.`;
  else if (cart) entry = 'Take one cart from the corral.';
  else if (coldBagsCount) entry = `Take ${baskets === 1 ? 'a basket' : `${baskets} baskets`} and ${coldBagsCount === 1 ? 'a cold bag' : `${coldBagsCount} cold bags`}.`;
  else entry = `Take ${baskets === 1 ? 'a basket' : `${baskets} baskets`}.`;

  const tips: string[] = [];
  const heavy = orderedItems.filter((i) => layerOf(i) === 'bottom');
  const fragile = orderedItems.filter((i) => layerOf(i) === 'top');
  if (heavy.length) tips.push(`Heavy base: ${listNames(heavy, 4)}.`);
  if (fragile.length) tips.push(`Soft on top: ${listNames(fragile, 4)}.`);
  if (cold.length) {
    const frozen = cold.filter((i) => i.def.temp === 'frozen');
    if (frozen.length) tips.push(`Frozen together in the cold bag: ${listNames(frozen, 3)}.`);
    else tips.push(`Cold bag: ${listNames(cold, 3)}.`);
  }
  if (chem.length) tips.push(`Household separate: ${listNames(chem, 3)}.`);

  // Bag inversions: a fragile item picked before a heavy one has to be moved
  // (or crushed) when the heavy item arrives. Count only when order is known.
  let inversionCount = 0;
  if (pickupIndex.size) {
    const heavies = orderedItems.filter((i) => i.def.heavy || itemWeight(i) > 2);
    const soft = orderedItems.filter((i) => i.def.fragile >= 0.62);
    for (const h of heavies) {
      for (const s of soft) {
        const hi = pickupIndex.get(h.key);
        const si = pickupIndex.get(s.key);
        if (hi !== undefined && si !== undefined && hi > si) inversionCount++;
      }
    }
  }

  if (inversionCount > 0) {
    tips.push('One repack at checkout will keep the soft items on top.');
  }

  return {
    cart,
    carts: 1,
    baskets: cart ? 0 : baskets,
    coldBags: coldBagsCount,
    bags,
    volume,
    weight,
    summary,
    entry,
    tips,
    inversionCount,
  };
}
