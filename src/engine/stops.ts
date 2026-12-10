import type { StopDef, TempClass } from './types';

const shelf = (
  id: string, name: string, short: string, zone: StopDef['zone'], zoneLabel: string,
  aisle: number, side: StopDef['side'], shelfName: string, x: number, z: number, dwell = 8,
): StopDef => ({
  id, name, short, zone, zoneLabel, aisle, side, shelf: shelfName, x, z,
  kind: 'shelf', dwell,
});

/**
 * The canonical stops in Meridian Market. Coordinates are walkable points,
 * deliberately offset from shelf faces so a shopper (and the nav grid) can
 * stand there. Checkout candidates are separate because the solver picks one.
 */
export const STOPS: StopDef[] = [
  {
    id: 'entrance', name: 'The doors', short: 'Entrance', zone: 'entrance',
    zoneLabel: 'Entrance', x: 0, z: 12.85, kind: 'entrance', dwell: 4,
  },
  {
    id: 'carts', name: 'Cart corral', short: 'Carts', zone: 'entrance',
    zoneLabel: 'Entrance', side: 'centre', shelf: 'West of the entrance promos', x: -4.7, z: 10.3,
    kind: 'cart', dwell: 18,
  },
  {
    id: 'baskets', name: 'Basket stack', short: 'Baskets', zone: 'entrance',
    zoneLabel: 'Entrance', side: 'centre', shelf: 'Inside the doors, east', x: 4.6, z: 11.25,
    kind: 'cart', dwell: 12,
  },

  // ---------------------------------------------------------------- fresh
  {
    id: 'produce-fruit', name: 'Produce · fruit tables', short: 'Fruit', zone: 'produce',
    zoneLabel: 'Produce', side: 'centre', shelf: 'Centre tables, south aisle', x: -12, z: 10.5,
    kind: 'produce', dwell: 12,
  },
  {
    id: 'produce-veg', name: 'Produce · west tables', short: 'Vegetables', zone: 'produce',
    zoneLabel: 'Produce', side: 'centre', shelf: 'West tables, south aisle', x: -17, z: 10.5,
    kind: 'produce', dwell: 12,
  },
  {
    id: 'produce-herbs', name: 'Produce · herbs & greens', short: 'Herbs', zone: 'produce',
    zoneLabel: 'Produce', side: 'centre', shelf: 'East tables, herb crates', x: -7.6, z: 10.55,
    kind: 'produce', dwell: 10,
  },
  {
    id: 'bakery', name: 'Bakery · bread wall', short: 'Bakery', zone: 'bakery',
    zoneLabel: 'Bakery', side: 'north', shelf: 'Bread wall, middle shelf', x: 9.2, z: 9.15,
    kind: 'shelf', dwell: 12,
  },
  {
    id: 'bakery-counter', name: 'Bakery counter', short: 'Bakery counter', zone: 'bakery',
    zoneLabel: 'Bakery', side: 'north', shelf: 'Order at the counter', x: 9.0, z: 11.7,
    kind: 'service', dwell: 30, serviceWait: 120, service: 'Bakery counter',
  },
  {
    id: 'deli', name: 'Deli counter', short: 'Deli', zone: 'deli',
    zoneLabel: 'Deli & Cheese', side: 'north', shelf: 'North counter · take a ticket', x: 15.3, z: -11.0,
    kind: 'service', dwell: 35, serviceWait: 240, service: 'Deli counter',
  },
  {
    id: 'cheese', name: 'Cheese & charcuterie', short: 'Cheese', zone: 'deli',
    zoneLabel: 'Deli & Cheese', side: 'east', shelf: 'East wall · cut to order', x: 18.0, z: -7.0,
    kind: 'service', dwell: 30, serviceWait: 120, service: 'Cheese counter',
  },
  {
    id: 'meat', name: 'Meat & seafood', short: 'Meat', zone: 'meat',
    zoneLabel: 'Meat & Seafood', side: 'north', shelf: 'North counter · service bell', x: 8.8, z: -11.0,
    kind: 'service', dwell: 25, serviceWait: 150, service: 'Meat counter',
  },
  {
    id: 'frozen', name: 'Frozen cases', short: 'Frozen', zone: 'frozen',
    zoneLabel: 'Frozen', side: 'north', shelf: 'North wall · glass doors', x: -15.0, z: -11.0,
    kind: 'shelf', dwell: 10,
  },
  {
    id: 'dairy', name: 'Dairy wall', short: 'Dairy', zone: 'dairy',
    zoneLabel: 'Dairy', side: 'north', shelf: 'North wall · glass doors', x: -4.8, z: -11.0,
    kind: 'shelf', dwell: 10,
  },
  {
    id: 'beer-wine', name: 'Beer & wine wall', short: 'Beer & Wine', zone: 'wine',
    zoneLabel: 'Beer & Wine', side: 'west', shelf: 'West wall · walnut racks', x: -18.0, z: -0.5,
    kind: 'shelf', dwell: 12,
  },
  {
    id: 'beauty', name: 'Health & beauty', short: 'Health & Beauty', zone: 'beauty',
    zoneLabel: 'Health & Beauty', side: 'east', shelf: 'East wall · middle shelves', x: 18.0, z: 0.0,
    kind: 'shelf', dwell: 10,
  },
  {
    id: 'pharmacy', name: 'Pharmacy counter', short: 'Pharmacy', zone: 'pharmacy',
    zoneLabel: 'Pharmacy', side: 'east', shelf: 'Service desk · north side', x: 16.2, z: 4.7,
    kind: 'service', dwell: 30, serviceWait: 180, service: 'Pharmacy',
  },

  // ---------------------------------------------------------------- aisles
  shelf('aisle-cereal', 'Cereal & breakfast', 'Cereal', 'aisles', 'Aisle 2', 2, 'east', 'Aisle 2 · east face, eye level', -11.0, -2.8, 10),
  shelf('aisle-coffee', 'Coffee & tea', 'Coffee', 'aisles', 'Aisle 2', 2, 'east', 'Aisle 2 · east face, top shelf', -11.0, 2.2, 9),
  shelf('aisle-snacks', 'Snacks & crisps', 'Snacks', 'aisles', 'Aisle 3', 3, 'west', 'Aisle 3 · west face, middle shelf', -9.0, -2.8, 9),
  shelf('aisle-candy', 'Candy & chocolate', 'Candy', 'aisles', 'Aisle 3', 3, 'east', 'Aisle 3 · east face, eye level', -7.0, 2.2, 8),
  shelf('aisle-pasta', 'Pasta & rice', 'Pasta & Rice', 'aisles', 'Aisle 4', 4, 'east', 'Aisle 4 · east face, middle shelf', -3.0, -2.8, 9),
  shelf('aisle-sauces', 'Sauces & oils', 'Sauces', 'aisles', 'Aisle 4', 4, 'east', 'Aisle 4 · east face, lower shelf', -3.0, 0.0, 9),
  shelf('aisle-canned', 'Canned & jarred', 'Canned', 'aisles', 'Aisle 4', 4, 'east', 'Aisle 4 · east face, top shelf', -3.0, 2.6, 9),
  shelf('aisle-baking', 'Baking & flour', 'Baking', 'aisles', 'Aisle 5', 5, 'west', 'Aisle 5 · west face, lower shelf', -1.0, -2.8, 10),
  shelf('aisle-international', 'International pantry', 'International', 'aisles', 'Aisle 5', 5, 'east', 'Aisle 5 · east face, middle shelf', 1.0, 0.0, 10),
  shelf('aisle-condiments', 'Condiments & pickles', 'Condiments', 'aisles', 'Aisle 5', 5, 'east', 'Aisle 5 · east face, eye level', 1.0, 2.6, 9),
  shelf('aisle-household', 'Household & cleaning', 'Household', 'aisles', 'Aisle 6', 6, 'west', 'Aisle 6 · west face, lower shelf', 3.0, -2.8, 11),
  shelf('aisle-paper', 'Paper goods', 'Paper', 'aisles', 'Aisle 6', 6, 'east', 'Aisle 6 · east face, top shelf', 5.0, 2.4, 9),
  shelf('aisle-personal', 'Health & personal care', 'Personal Care', 'aisles', 'Aisle 7', 7, 'west', 'Aisle 7 · west face, eye level', 7.0, -2.8, 10),
  shelf('aisle-baby', 'Baby & toddler', 'Baby', 'aisles', 'Aisle 7', 7, 'east', 'Aisle 7 · east face, lower shelf', 9.0, 2.4, 10),
  shelf('aisle-pet', 'Pet food', 'Pet', 'aisles', 'Aisle 8', 8, 'west', 'Aisle 8 · west face, floor stack', 11.0, 0.0, 11),

  // ---------------------------------------------------------------- mezzanine
  {
    id: 'mezz-home', name: 'Mezzanine · home & cleaning', short: 'Home & Cleaning',
    zone: 'mezzanine', zoneLabel: 'Mezzanine', level: 1, side: 'north',
    shelf: 'Mezzanine · north run, bulk household', x: 7.5, z: -10.2,
    kind: 'shelf', dwell: 11,
  },
  {
    id: 'mezz-paper', name: 'Mezzanine · paper & bulk', short: 'Paper & Bulk',
    zone: 'mezzanine', zoneLabel: 'Mezzanine', level: 1, side: 'north',
    shelf: 'Mezzanine · middle island, bulk packs', x: 11.7, z: -10.2,
    kind: 'shelf', dwell: 10,
  },
  {
    id: 'mezz-pet', name: 'Mezzanine · pet & garden', short: 'Pet & Garden',
    zone: 'mezzanine', zoneLabel: 'Mezzanine', level: 1, side: 'north',
    shelf: 'Mezzanine · east island, large bags', x: 15.9, z: -10.2,
    kind: 'shelf', dwell: 11,
  },
];

const LANE_X = [-15.2, -12.4, -9.6, -6.8, -4.0, -1.2] as const;
const SELF_X = [2.1, 4.4, 6.7, 9.0] as const;

export const CHECKOUT_STOPS: StopDef[] = [
  ...LANE_X.map((x, i) => ({
    id: `checkout-${i}`,
    name: `Checkout · lane ${i + 1}`,
    short: `Lane ${i + 1}`,
    zone: 'checkout' as const,
    zoneLabel: 'Checkout',
    side: 'south' as const,
    shelf: 'Belt lane · queue from the south',
    x,
    z: 7.85,
    kind: 'checkout' as const,
    dwell: 90,
    serviceWait: 60 + i * 15,
    service: `Lane ${i + 1}`,
  })),
  ...SELF_X.map((x, i) => ({
    id: `self-${i}`,
    name: `Self-checkout ${i + 1}`,
    short: `Self ${i + 1}`,
    zone: 'checkout' as const,
    zoneLabel: 'Checkout',
    side: 'south' as const,
    shelf: 'Self-serve pod',
    x,
    z: 7.85,
    kind: 'checkout' as const,
    dwell: 100,
    serviceWait: 30,
    service: `Self-checkout ${i + 1}`,
  })),
];

export const ALL_STOPS = [...STOPS, ...CHECKOUT_STOPS];

export const STOP_BY_ID = new Map(ALL_STOPS.map((s) => [s.id, s]));

export const STORE_NAME = 'Meridian Market';
export const STORE_ID = 'meridian-market';
export const STORE_SIZE = '40 × 28 m · two levels';
export const STORE_VERSION = '2026.12.1';

/** Category names that the interface shows on cards. */
export const DEPT_COLOUR: Record<string, string> = {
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
  mezzanine: '#8a6a4f',
  checkout: '#10382c',
  entrance: '#10382c',
  cafe: '#a97c4a',
};

export const TEMP_LABEL: Record<TempClass, string> = {
  ambient: 'Ambient',
  chilled: 'Chilled',
  frozen: 'Frozen',
  hot: 'Hot',
};
