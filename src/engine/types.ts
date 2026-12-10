/** Shared types for the GroceryRun planner. Pure data — no DOM, no Three.js. */

export type Vec2 = { x: number; z: number };

export type TempClass = 'ambient' | 'chilled' | 'frozen' | 'hot';

export type DepartmentId =
  | 'produce' | 'bakery' | 'deli' | 'meat' | 'dairy' | 'frozen' | 'wine'
  | 'beauty' | 'pharmacy' | 'aisles' | 'checkout' | 'entrance' | 'cafe';

export type ItemDef = {
  id: string;
  name: string;
  brand?: string;
  category: string;
  stopId: string;
  aliases: string[];
  /** kilograms per unit */
  weight: number;
  /** litres of cart / bag space per unit */
  volume: number;
  temp: TempClass;
  /** 0 = tough, 1 = crush if you look at it */
  fragile: number;
  /** needs the bottom of a bag */
  heavy?: boolean;
  bulky?: boolean;
  /** keep away from food */
  chemical?: boolean;
  price?: number;
  unit?: string;
};

export type LineItem = {
  key: string;
  def: ItemDef;
  qty: number;
  /** Optional absolute weight when the list said “1 kg potatoes”. */
  weightOverride?: number;
  raw: string;
};

export type StopDef = {
  id: string;
  name: string;
  short: string;
  zone: DepartmentId;
  zoneLabel: string;
  aisle?: number;
  side?: 'west' | 'east' | 'north' | 'south' | 'centre';
  shelf?: string;
  x: number;
  z: number;
  kind: 'shelf' | 'service' | 'produce' | 'checkout' | 'entrance' | 'cart';
  /** seconds standing still, before item handling */
  dwell: number;
  /** extra queue wait for service counters, seconds */
  serviceWait?: number;
  service?: string;
};

export type TripStop = StopDef & {
  items: LineItem[];
  /** seconds from the start of the run */
  eta: number;
  leave: number;
  /** metres walked when arriving */
  walked: number;
  visit: number;
};

export type Leg = {
  from: string;
  to: string;
  distance: number;
  path: Vec2[];
  /** sum of absolute heading changes, radians */
  turn: number;
  reversals: number;
};

export type CostBreakdown = {
  travel: number;
  turns: number;
  service: number;
  carrying: number;
  cold: number;
  fragile: number;
  bagging: number;
  checkout: number;
  churn: number;
  total: number;
  distance: number;
  reversals: number;
  /** rough number of 180°-ish turns */
  reversalsCount: number;
};

export type BagLayer = { position: 'bottom' | 'middle' | 'top'; items: LineItem[] };

export type Bag = {
  id: string;
  label: string;
  kind: 'cold' | 'ambient' | 'heavy' | 'chemical';
  volume: number;
  weight: number;
  layers: BagLayer[];
};

export type BagPlan = {
  cart: boolean;
  carts: number;
  baskets: number;
  coldBags: number;
  bags: Bag[];
  volume: number;
  weight: number;
  summary: string;
  entry: string;
  tips: string[];
  inversionCount: number;
};

export type RoutePhase = {
  index: number;
  title: string;
  kicker: string;
  zoneLabel: string;
  stops: TripStop[];
  items: LineItem[];
  itemCount: number;
  start: number;
  end: number;
  distance: number;
};

export type RouteProfileId = 'quickest' | 'gentlest' | 'bagging';

export type PlanMetrics = {
  vsListDistance: number;
  vsListTurns: number;
  bagInversions: number;
  coldMinutes: number;
  savedSeconds: number;
};

export type RoutePlan = {
  profile: RouteProfileId;
  storeId: string;
  start: TripStop;
  cartStop?: TripStop;
  stops: TripStop[];
  checkout: TripStop;
  legs: Leg[];
  path: Vec2[];
  breakdown: CostBreakdown;
  bagPlan: BagPlan;
  phases: RoutePhase[];
  duration: number;
  distance: number;
  items: LineItem[];
  metrics: PlanMetrics;
  why: string[];
  listOrderDistance: number;
};

export type ShopperProfile = {
  id: string;
  name: string;
  initials: string;
  colour: string;
  hasCart: boolean;
  pace: 'brisk' | 'steady' | 'gentle';
  needsLift: boolean;
  lowSensory: boolean;
  favourites: string[];
  carryLimit: number;
};

export type ShopperPlan = {
  profile: ShopperProfile;
  plan: RoutePlan;
  items: number;
  finish: number;
};

export type GroupPlan = {
  shoppers: ShopperPlan[];
  finishSpread: number;
  rendezvous: number;
  lane: string;
  shared: string[];
};
