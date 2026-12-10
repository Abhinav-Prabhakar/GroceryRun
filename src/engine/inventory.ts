import catalogJson from '../data/catalog.json';
import type { ItemDef, TempClass } from './types';

type CatalogProduct = {
  id: string;
  name: string;
  variant?: string;
  brand: string;
  category: string;
  shape: string;
  dims: [number, number, number];
  price: number;
  unitPrice?: string;
  weight?: string;
};

const CATEGORY_STOP: Record<string, string> = {
  cereal: 'aisle-cereal',
  snacks: 'aisle-snacks',
  beverages: 'beer-wine',
  canned: 'aisle-canned',
  'pasta-rice': 'aisle-pasta',
  'sauces-oils': 'aisle-sauces',
  baking: 'aisle-baking',
  'coffee-tea': 'aisle-coffee',
  dairy: 'dairy',
  frozen: 'frozen',
  household: 'mezz-home',
  'personal-care': 'aisle-personal',
  pet: 'mezz-pet',
  baby: 'aisle-baby',
  international: 'aisle-international',
  candy: 'aisle-candy',
  condiments: 'aisle-condiments',
  'paper-goods': 'mezz-paper',
};

const CATEGORY_ALIASES: Record<string, string[]> = {
  cereal: ['cereal', 'breakfast', 'granola', 'oats'],
  snacks: ['snack', 'snacks', 'crisps', 'chips', 'pretzels'],
  beverages: ['drink', 'drinks', 'juice', 'water', 'sparkling water', 'cold brew'],
  canned: ['tin', 'tinned', 'can', 'canned', 'tuna', 'chickpeas'],
  'pasta-rice': ['pasta', 'rice', 'spaghetti', 'rigatoni', 'farro'],
  'sauces-oils': ['sauce', 'oil', 'pesto', 'vinegar', 'hot sauce'],
  baking: ['baking', 'flour', 'sugar', 'cocoa', 'chocolate chips', 'vanilla'],
  'coffee-tea': ['coffee', 'tea', 'espresso', 'beans', 'earl grey'],
  dairy: ['dairy', 'milk', 'butter', 'yoghurt', 'yogurt', 'cheese', 'cream'],
  frozen: ['frozen', 'freezer', 'ice cream', 'peas', 'pizza', 'waffles'],
  household: ['cleaning', 'cleaner', 'soap', 'detergent', 'household'],
  'personal-care': ['toiletries', 'shampoo', 'lotion', 'body wash', 'soap'],
  pet: ['pet', 'dog', 'cat', 'dog food', 'cat food'],
  baby: ['baby', 'nappy', 'nappies', 'diaper', 'wipes'],
  international: ['international', 'world foods', 'miso', 'tahini', 'basmati'],
  candy: ['chocolate', 'sweets', 'candy', 'toffee'],
  condiments: ['ketchup', 'mustard', 'mayo', 'mayonnaise', 'pickles', 'bbq'],
  'paper-goods': ['paper', 'toilet roll', 'toilet paper', 'kitchen roll', 'paper towels', 'tissues'],
};

const ID_ALIASES: Record<string, string[]> = {
  'cream-top-whole-milk': ['milk', 'whole milk', 'full fat milk', 'dairy milk'],
  'cream-top-two-percent': ['2% milk', 'semi skimmed milk', 'skimmed milk'],
  'sweet-cream-butter': ['butter', 'salted butter'],
  'meadow-yogurt-plain': ['yoghurt', 'yogurt', 'plain yoghurt', 'greek yoghurt'],
  'cave-aged-cheddar': ['cheddar', 'cheese', 'sharp cheddar'],
  'northlight-still-water': ['water', 'bottled water', 'still water', 'spring water'],
  'ridge-runner-sea-salt': ['chips', 'crisps', 'kettle chips', 'sea salt chips'],
  'plantain-crisps-sea-salt': ['plantain chips', 'plantain crisps'],
  'morning-ledger-house-blend': ['coffee', 'ground coffee', 'house coffee'],
  'sumatra-single-origin': ['single origin', 'sumatra coffee'],
  'first-light-earl-grey': ['tea', 'earl grey', 'black tea'],
  'quiet-hour-chamomile': ['chamomile', 'herbal tea'],
  'oldmill-spaghetti': ['pasta', 'spaghetti'],
  'oldmill-rigatoni': ['rigatoni'],
  'northlight-jasmine-rice': ['rice', 'jasmine rice', 'white rice'],
  'oldmill-arborio-rice': ['arborio', 'risotto rice'],
  'groveside-olive-oil': ['olive oil', 'oil', 'extra virgin olive oil'],
  'grove-ember-tomato-basil': ['tomato sauce', 'pasta sauce', 'marinara'],
  'oldmill-all-purpose-flour': ['flour', 'plain flour', 'all purpose flour'],
  'field-fold-cane-sugar': ['sugar', 'cane sugar', 'granulated sugar'],
  'deep-dutch-cocoa': ['cocoa', 'cocoa powder'],
  'sugar-house-chocolate-chunks': ['chocolate chips', 'chocolate chunks'],
  'velvet-bar-sea-salt-dark': ['chocolate', 'dark chocolate', 'chocolate bar'],
  'island-scoop-mango-sorbet': ['ice cream', 'sorbet', 'mango sorbet', 'frozen dessert'],
  'green-garden-peas': ['peas', 'frozen peas', 'garden peas'],
  'berry-bright-mixed-berries': ['berries', 'frozen berries', 'mixed berries'],
  'base-camp-three-cheese-pizza': ['pizza', 'frozen pizza', 'cheese pizza'],
  'morning-round-buttermilk-waffles': ['waffles', 'frozen waffles'],
  'deep-clean-laundry': ['laundry detergent', 'detergent', 'washing liquid'],
  'clear-day-lemon-dish': ['dish soap', 'washing up liquid', 'dish liquid'],
  'everyday-paper-12-rolls': ['toilet paper', 'toilet roll', 'loo roll', 'bath tissue'],
  'kitchen-cloth-2-rolls': ['paper towels', 'kitchen roll', 'kitchen towels'],
  'good-dog-chicken': ['dog food'],
  'good-cat-ocean-fish': ['cat food'],
  'little-pip-fragrance-free-wipes': ['wipes', 'baby wipes'],
  'little-pip-oat-cereal': ['baby cereal', 'baby oats'],
  'bread-butter-pickles': ['pickles', 'gherkins'],
  'alehouse-whole-grain-mustard': ['mustard'],
  'red-house-ketchup': ['ketchup', 'tomato ketchup'],
  'smoke-signal-bbq': ['bbq sauce', 'barbecue sauce'],
  'herons-catch-albacore': ['tuna', 'tinned tuna', 'canned tuna'],
  'garden-heart-chickpeas': ['chickpeas', 'garbanzo beans'],
  'garden-heart-diced-tomatoes': ['tinned tomatoes', 'canned tomatoes', 'diced tomatoes'],
  'sun-press-orange': ['orange juice', 'oj'],
  'cinder-cold-brew-black': ['cold brew'],
};

const STARTS: Record<string, string[]> = {
  'cream-top-whole-milk': ['milk'],
  'cream-top-two-percent': ['milk'],
  'sweet-cream-butter': ['butter'],
  'meadow-yogurt-plain': ['yogurt'],
  'cave-aged-cheddar': ['cheese'],
};

function parseWeight(text: string | undefined, volume: number): number {
  if (!text) return Math.max(0.12, volume * 0.38);
  const t = text.toLowerCase().trim();
  const num = Number.parseFloat(t.replace(',', '.'));
  if (!Number.isFinite(num)) return Math.max(0.12, volume * 0.38);
  if (t.includes('fl oz')) return num * 0.0296;
  if (t.includes('gal')) return num * 3.785;
  if (t.includes('qt')) return num * 0.946;
  if (t.includes('lb')) return num * 0.4536;
  if (t.includes('oz')) return num * 0.02835;
  if (t.includes('roll')) return num * 0.16;
  if (t.includes('ct')) return Math.max(0.08, num * 0.018);
  if (t.includes('bag')) return num * 0.003;
  return Math.max(0.12, volume * 0.38);
}

function tempFor(category: string): TempClass {
  if (category === 'frozen') return 'frozen';
  if (category === 'dairy') return 'chilled';
  return 'ambient';
}

function fragileFor(category: string, name: string): number {
  const n = name.toLowerCase();
  if (/egg|bread|loaf|cake|croissant|baguette/.test(n)) return 0.9;
  if (/berry|berries|tomato|peach|avocado|banana|grapes/.test(n)) return 0.65;
  if (category === 'snacks' || category === 'candy' || category === 'cereal') return 0.35;
  if (category === 'baking') return 0.3;
  if (/glass|bottle|wine/.test(n)) return 0.3;
  return 0.12;
}

function categoryLabel(category: string): string {
  return CATEGORY_ALIASES[category]?.[0] ?? category.replace(/-/g, ' ');
}

function buildCatalogItems(): ItemDef[] {
  const products = (catalogJson as unknown as { products: CatalogProduct[] }).products;
  return products.map((p) => {
    const volume = Math.max(0.25, p.dims[0] * p.dims[1] * p.dims[2] * 1000 * 0.7);
    const weight = parseWeight(p.weight, volume);
    const stopId = CATEGORY_STOP[p.category] ?? 'aisle-cereal';
    const fullName = `${p.name}${p.variant ? ` ${p.variant}` : ''}`;
    const aliases = new Set<string>([
      p.name,
      fullName,
      p.brand,
      p.category.replace(/-/g, ' '),
      ...(CATEGORY_ALIASES[p.category] ?? []),
      ...(ID_ALIASES[p.id] ?? []),
    ]);
    // Individual words, so “oat milk” can still find “milk”.
    for (const word of `${p.name} ${p.variant ?? ''} ${p.brand}`.toLowerCase().split(/[\s&,'’]+/)) {
      if (word.length > 2) aliases.add(word);
    }
    return {
      id: `cat-${p.id}`,
      name: fullName,
      brand: p.brand,
      category: p.category,
      stopId,
      aliases: [...aliases],
      weight,
      volume,
      temp: tempFor(p.category),
      fragile: fragileFor(p.category, fullName),
      heavy: weight >= 1.8 || /water|laundry|detergent|rice|flour|sugar/.test(fullName.toLowerCase()),
      bulky: volume >= 5 || Math.max(...p.dims) >= 0.34,
      chemical: p.category === 'household' && !/linen mist|hand soap/.test(fullName.toLowerCase()),
      price: p.price,
      unit: p.weight,
    };
  });
}

type Dept = {
  id: string;
  name: string;
  stopId: string;
  category: string;
  weight: number;
  volume: number;
  temp?: TempClass;
  fragile?: number;
  aliases?: string[];
  heavy?: boolean;
  bulky?: boolean;
  chemical?: boolean;
  price?: number;
  unit?: string;
};

const DEPT: Dept[] = [
  // ---------------------------------------------------------------- produce
  { id: 'produce-bananas', name: 'Bananas', stopId: 'produce-fruit', category: 'produce', weight: 0.18, volume: 0.5, aliases: ['banana'], price: 0.69, unit: 'bunch' },
  { id: 'produce-apples', name: 'Honeycrisp Apples', stopId: 'produce-fruit', category: 'produce', weight: 0.2, volume: 0.45, aliases: ['apple', 'apples'], price: 4.29, unit: 'lb' },
  { id: 'produce-oranges', name: 'Navel Oranges', stopId: 'produce-fruit', category: 'produce', weight: 0.2, volume: 0.45, aliases: ['orange', 'oranges'], price: 1.29, unit: 'lb' },
  { id: 'produce-lemons', name: 'Meyer Lemons', stopId: 'produce-fruit', category: 'produce', weight: 0.11, volume: 0.25, aliases: ['lemon', 'lemons'], price: 2.49, unit: 'lb' },
  { id: 'produce-limes', name: 'Limes', stopId: 'produce-fruit', category: 'produce', weight: 0.07, volume: 0.18, aliases: ['lime', 'limes'], price: 0.89, unit: 'each' },
  { id: 'produce-avocados', name: 'Hass Avocados', stopId: 'produce-fruit', category: 'produce', weight: 0.17, volume: 0.4, aliases: ['avocado', 'avocados'], price: 1.79, unit: 'each' },
  { id: 'produce-pears', name: 'Bartlett Pears', stopId: 'produce-fruit', category: 'produce', weight: 0.18, volume: 0.4, aliases: ['pear', 'pears'], price: 2.79, unit: 'lb' },
  { id: 'produce-peaches', name: 'White Peaches', stopId: 'produce-fruit', category: 'produce', weight: 0.16, volume: 0.38, aliases: ['peach', 'peaches'], price: 4.99, unit: 'lb' },
  { id: 'produce-plums', name: 'Black Plums', stopId: 'produce-fruit', category: 'produce', weight: 0.09, volume: 0.22, aliases: ['plum', 'plums'], price: 2.99, unit: 'lb' },
  { id: 'produce-grapes', name: 'Red Grapes', stopId: 'produce-fruit', category: 'produce', weight: 0.4, volume: 0.85, aliases: ['grape', 'grapes'], price: 3.99, unit: 'lb' },
  { id: 'produce-watermelon', name: 'Watermelon', stopId: 'produce-fruit', category: 'produce', weight: 4.2, volume: 9, aliases: ['melon'], price: 6.99, unit: 'each', bulky: true, heavy: true, fragile: 0.2 },
  { id: 'produce-pineapple', name: 'Pineapple', stopId: 'produce-fruit', category: 'produce', weight: 1.4, volume: 3.2, aliases: ['pineapples'], price: 3.99, unit: 'each', bulky: true },
  { id: 'produce-blueberries', name: 'Blueberries', stopId: 'produce-fruit', category: 'produce', weight: 0.17, volume: 0.35, aliases: ['blueberry', 'berries'], price: 4.49, unit: 'punnet', fragile: 0.9 },
  { id: 'produce-strawberries', name: 'Strawberries', stopId: 'produce-fruit', category: 'produce', weight: 0.25, volume: 0.45, aliases: ['strawberry'], price: 4.99, unit: 'punnet', fragile: 0.9 },
  { id: 'produce-onions', name: 'Yellow Onions', stopId: 'produce-veg', category: 'produce', weight: 0.15, volume: 0.3, aliases: ['onion', 'onions', 'brown onions'], price: 0.99, unit: 'lb' },
  { id: 'produce-red-onions', name: 'Red Onions', stopId: 'produce-veg', category: 'produce', weight: 0.15, volume: 0.3, aliases: ['red onion'], price: 1.49, unit: 'lb' },
  { id: 'produce-potatoes', name: 'Russet Potatoes', stopId: 'produce-veg', category: 'produce', weight: 0.2, volume: 0.36, aliases: ['potato', 'potatoes', 'spuds'], price: 0.89, unit: 'lb', heavy: true },
  { id: 'produce-sweet-potatoes', name: 'Sweet Potatoes', stopId: 'produce-veg', category: 'produce', weight: 0.22, volume: 0.4, aliases: ['sweet potato', 'kumara'], price: 1.69, unit: 'lb' },
  { id: 'produce-carrots', name: 'Carrots', stopId: 'produce-veg', category: 'produce', weight: 0.09, volume: 0.2, aliases: ['carrot'], price: 1.39, unit: 'lb' },
  { id: 'produce-garlic', name: 'Garlic', stopId: 'produce-veg', category: 'produce', weight: 0.05, volume: 0.12, aliases: ['garlic bulb', 'garlic cloves'], price: 0.69, unit: 'each' },
  { id: 'produce-peppers', name: 'Red Peppers', stopId: 'produce-veg', category: 'produce', weight: 0.18, volume: 0.42, aliases: ['pepper', 'peppers', 'bell pepper', 'capsicum'], price: 2.49, unit: 'lb' },
  { id: 'produce-tomatoes', name: 'Vine Tomatoes', stopId: 'produce-veg', category: 'produce', weight: 0.16, volume: 0.35, aliases: ['tomato', 'tomatoes'], price: 3.49, unit: 'lb', fragile: 0.75 },
  { id: 'produce-cherry-tomatoes', name: 'Cherry Tomatoes', stopId: 'produce-veg', category: 'produce', weight: 0.25, volume: 0.4, aliases: ['cherry tomato', 'snacking tomatoes'], price: 3.99, unit: 'punnet', fragile: 0.8 },
  { id: 'produce-broccoli', name: 'Broccoli', stopId: 'produce-veg', category: 'produce', weight: 0.4, volume: 1.1, aliases: ['broccoli head'], price: 2.29, unit: 'lb' },
  { id: 'produce-cauliflower', name: 'Cauliflower', stopId: 'produce-veg', category: 'produce', weight: 0.7, volume: 1.8, aliases: ['cauli'], price: 2.99, unit: 'each' },
  { id: 'produce-cabbage', name: 'Green Cabbage', stopId: 'produce-veg', category: 'produce', weight: 0.8, volume: 2, aliases: ['cabbage'], price: 0.79, unit: 'lb' },
  { id: 'produce-lettuce', name: 'Romaine Lettuce', stopId: 'produce-veg', category: 'produce', weight: 0.28, volume: 1.4, aliases: ['lettuce', 'romaine', 'salad'], price: 1.99, unit: 'each', fragile: 0.55 },
  { id: 'produce-mushrooms', name: 'Cremini Mushrooms', stopId: 'produce-veg', category: 'produce', weight: 0.25, volume: 0.55, aliases: ['mushroom', 'mushrooms'], price: 3.49, unit: 'lb', fragile: 0.7 },
  { id: 'produce-eggplant', name: 'Eggplant', stopId: 'produce-veg', category: 'produce', weight: 0.35, volume: 0.9, aliases: ['aubergine'], price: 2.99, unit: 'lb' },
  { id: 'produce-ginger', name: 'Ginger Root', stopId: 'produce-veg', category: 'produce', weight: 0.08, volume: 0.18, aliases: ['ginger'], price: 2.99, unit: 'lb' },
  { id: 'produce-cilantro', name: 'Cilantro', stopId: 'produce-herbs', category: 'produce', weight: 0.06, volume: 0.3, aliases: ['coriander', 'fresh coriander'], price: 1.29, unit: 'bunch', fragile: 0.85 },
  { id: 'produce-parsley', name: 'Parsley', stopId: 'produce-herbs', category: 'produce', weight: 0.06, volume: 0.3, aliases: ['flat leaf parsley'], price: 1.29, unit: 'bunch', fragile: 0.85 },
  { id: 'produce-basil', name: 'Basil', stopId: 'produce-herbs', category: 'produce', weight: 0.05, volume: 0.25, aliases: ['fresh basil'], price: 2.49, unit: 'bunch', fragile: 0.9 },
  { id: 'produce-mint', name: 'Mint', stopId: 'produce-herbs', category: 'produce', weight: 0.04, volume: 0.2, aliases: ['fresh mint'], price: 1.99, unit: 'bunch', fragile: 0.85 },
  { id: 'produce-rosemary', name: 'Rosemary', stopId: 'produce-herbs', category: 'produce', weight: 0.04, volume: 0.2, aliases: ['fresh rosemary'], price: 1.99, unit: 'bunch', fragile: 0.7 },
  { id: 'produce-thyme', name: 'Thyme', stopId: 'produce-herbs', category: 'produce', weight: 0.04, volume: 0.2, aliases: ['fresh thyme'], price: 1.99, unit: 'bunch', fragile: 0.7 },

  // ---------------------------------------------------------------- bakery
  { id: 'bakery-sourdough', name: 'Sourdough Loaf', stopId: 'bakery', category: 'bakery', weight: 0.8, volume: 2.6, aliases: ['sourdough', 'bread', 'loaf', 'sour dough'], price: 6.5, unit: 'loaf', fragile: 0.9 },
  { id: 'bakery-baguette', name: 'Baguette', stopId: 'bakery', category: 'bakery', weight: 0.25, volume: 1.3, aliases: ['french bread', 'baguettes'], price: 3.2, unit: 'each', fragile: 0.85 },
  { id: 'bakery-croissant', name: 'Butter Croissant', stopId: 'bakery', category: 'bakery', weight: 0.07, volume: 0.25, aliases: ['croissants', 'pastry'], price: 3.8, unit: 'each', fragile: 0.8 },
  { id: 'bakery-rye', name: 'Dark Rye Loaf', stopId: 'bakery', category: 'bakery', weight: 0.75, volume: 2.2, aliases: ['rye bread', 'rye'], price: 5.9, unit: 'loaf', fragile: 0.9 },
  { id: 'bakery-focaccia', name: 'Rosemary Focaccia', stopId: 'bakery', category: 'bakery', weight: 0.45, volume: 1.6, aliases: ['focaccia'], price: 5.4, unit: 'each', fragile: 0.85 },
  { id: 'bakery-rolls', name: 'Dinner Rolls', stopId: 'bakery', category: 'bakery', weight: 0.3, volume: 1.2, aliases: ['rolls', 'buns', 'bread rolls'], price: 4.2, unit: 'pack', fragile: 0.75 },
  { id: 'bakery-bagels', name: 'Sesame Bagels', stopId: 'bakery', category: 'bakery', weight: 0.36, volume: 1.1, aliases: ['bagel'], price: 4.8, unit: 'pack', fragile: 0.6 },
  { id: 'bakery-cake', name: 'Lemon Drizzle Cake', stopId: 'bakery', category: 'bakery', weight: 0.55, volume: 1.6, aliases: ['cake', 'lemon cake'], price: 8.5, unit: 'each', fragile: 0.95 },
  { id: 'bakery-pain-au-chocolat', name: 'Pain au Chocolat', stopId: 'bakery', category: 'bakery', weight: 0.08, volume: 0.28, aliases: ['chocolate croissant', 'pain au chocolat'], price: 4.1, unit: 'each', fragile: 0.8 },

  // ---------------------------------------------------------------- deli / cheese
  { id: 'deli-ham', name: 'Honey Roast Ham', stopId: 'deli', category: 'deli', weight: 0.2, volume: 0.4, temp: 'chilled', aliases: ['ham', 'sliced ham'], price: 5.5, unit: '100g' },
  { id: 'deli-turkey', name: 'Roast Turkey Breast', stopId: 'deli', category: 'deli', weight: 0.2, volume: 0.4, temp: 'chilled', aliases: ['turkey', 'sliced turkey'], price: 6.0, unit: '100g' },
  { id: 'deli-salami', name: 'Milano Salami', stopId: 'deli', category: 'deli', weight: 0.15, volume: 0.35, temp: 'chilled', aliases: ['salami', 'sausage'], price: 5.8, unit: '100g' },
  { id: 'deli-olives', name: 'Marinated Olives', stopId: 'deli', category: 'deli', weight: 0.25, volume: 0.5, temp: 'chilled', aliases: ['olive', 'olives'], price: 4.9, unit: 'tub' },
  { id: 'deli-hummus', name: 'Classic Hummus', stopId: 'deli', category: 'deli', weight: 0.25, volume: 0.45, temp: 'chilled', aliases: ['houmous', 'dip'], price: 3.9, unit: 'tub' },
  { id: 'deli-roast-chicken', name: 'Roast Chicken', stopId: 'deli', category: 'deli', weight: 1.3, volume: 2.6, temp: 'hot', aliases: ['rotisserie chicken', 'hot chicken'], price: 12.0, unit: 'each', heavy: true },
  { id: 'cheese-brie', name: 'French Brie', stopId: 'cheese', category: 'cheese', weight: 0.25, volume: 0.45, temp: 'chilled', aliases: ['brie'], price: 7.5, unit: 'each', fragile: 0.4 },
  { id: 'cheese-parmesan', name: 'Parmigiano Reggiano', stopId: 'cheese', category: 'cheese', weight: 0.2, volume: 0.35, temp: 'chilled', aliases: ['parmesan', 'parmigiano'], price: 9.5, unit: 'wedge' },
  { id: 'cheese-goat', name: 'Goat Cheese', stopId: 'cheese', category: 'cheese', weight: 0.12, volume: 0.3, temp: 'chilled', aliases: ['chevre', 'goats cheese'], price: 6.2, unit: 'log', fragile: 0.55 },
  { id: 'cheese-gruyere', name: 'Gruyère', stopId: 'cheese', category: 'cheese', weight: 0.22, volume: 0.4, temp: 'chilled', aliases: ['gruyere', 'swiss cheese'], price: 8.4, unit: 'wedge' },

  // ---------------------------------------------------------------- meat / fish
  { id: 'meat-chicken-breast', name: 'Chicken Breast Fillets', stopId: 'meat', category: 'meat', weight: 0.6, volume: 1.1, temp: 'chilled', aliases: ['chicken', 'chicken breast'], price: 8.9, unit: 'pack' },
  { id: 'meat-mince', name: 'Beef Mince 5%', stopId: 'meat', category: 'meat', weight: 0.5, volume: 0.8, temp: 'chilled', aliases: ['mince', 'ground beef', 'minced beef'], price: 7.5, unit: 'pack' },
  { id: 'meat-steak', name: 'Ribeye Steak', stopId: 'meat', category: 'meat', weight: 0.4, volume: 0.7, temp: 'chilled', aliases: ['steak', 'ribeye'], price: 14.0, unit: 'each' },
  { id: 'meat-sausages', name: 'Pork Sausages', stopId: 'meat', category: 'meat', weight: 0.45, volume: 0.8, temp: 'chilled', aliases: ['sausage', 'bangers'], price: 5.9, unit: 'pack' },
  { id: 'fish-salmon', name: 'Salmon Fillets', stopId: 'meat', category: 'meat', weight: 0.3, volume: 0.6, temp: 'chilled', aliases: ['salmon', 'fish'], price: 9.9, unit: 'pack' },
  { id: 'fish-prawns', name: 'King Prawns', stopId: 'meat', category: 'meat', weight: 0.25, volume: 0.5, temp: 'frozen', aliases: ['prawns', 'shrimp'], price: 8.5, unit: 'pack' },

  // ---------------------------------------------------------------- dairy extras
  { id: 'dairy-eggs', name: 'Free Range Eggs', stopId: 'dairy', category: 'dairy', weight: 0.6, volume: 1.0, temp: 'chilled', aliases: ['eggs', 'egg', 'dozen eggs'], price: 4.5, unit: 'dozen', fragile: 0.95 },
  { id: 'dairy-cream', name: 'Double Cream', stopId: 'dairy', category: 'dairy', weight: 0.3, volume: 0.45, temp: 'chilled', aliases: ['cream', 'heavy cream'], price: 3.2, unit: 'tub' },
  { id: 'dairy-oat-milk', name: 'Oat Milk', stopId: 'dairy', category: 'dairy', weight: 1.05, volume: 1.1, temp: 'chilled', aliases: ['oat drink', 'plant milk'], price: 2.6, unit: 'carton' },
  { id: 'dairy-orange-juice', name: 'Fresh Orange Juice', stopId: 'dairy', category: 'dairy', weight: 1.2, volume: 1.2, temp: 'chilled', aliases: ['orange juice', 'oj'], price: 4.2, unit: 'bottle' },

  // ---------------------------------------------------------------- frozen extras
  { id: 'frozen-ice-cream', name: 'Vanilla Bean Ice Cream', stopId: 'frozen', category: 'frozen', weight: 0.6, volume: 1.1, temp: 'frozen', aliases: ['ice cream', 'vanilla ice cream'], price: 6.5, unit: 'tub' },
  { id: 'frozen-dumplings', name: 'Pork Dumplings', stopId: 'frozen', category: 'frozen', weight: 0.5, volume: 0.9, temp: 'frozen', aliases: ['dumplings', 'gyoza'], price: 5.9, unit: 'bag' },
  { id: 'frozen-spinach', name: 'Frozen Spinach', stopId: 'frozen', category: 'frozen', weight: 0.4, volume: 0.6, temp: 'frozen', aliases: ['spinach'], price: 2.2, unit: 'bag' },

  // ---------------------------------------------------------------- drinks / wine
  { id: 'wine-red', name: 'Côtes du Rhône', stopId: 'beer-wine', category: 'wine', weight: 1.3, volume: 0.9, aliases: ['red wine', 'wine', 'rhone'], price: 14.5, unit: 'bottle', fragile: 0.35 },
  { id: 'wine-white', name: 'Picpoul de Pinet', stopId: 'beer-wine', category: 'wine', weight: 1.3, volume: 0.9, aliases: ['white wine'], price: 13.0, unit: 'bottle', fragile: 0.35 },
  { id: 'beer-lager', name: 'Meridian Lager', stopId: 'beer-wine', category: 'beer', weight: 2.2, volume: 2.4, aliases: ['beer', 'lager', 'six pack'], price: 11.5, unit: '6-pack', heavy: true },
  { id: 'beer-ipa', name: 'Northlight IPA', stopId: 'beer-wine', category: 'beer', weight: 2.2, volume: 2.4, aliases: ['ipa', 'ale'], price: 12.5, unit: '6-pack', heavy: true },
  { id: 'cider', name: 'Orchard Cider', stopId: 'beer-wine', category: 'beer', weight: 2.2, volume: 2.4, aliases: ['cider'], price: 10.0, unit: '6-pack', heavy: true },

  // ---------------------------------------------------------------- household / care
  { id: 'household-bin-bags', name: 'Bin Bags', stopId: 'mezz-home', category: 'household', weight: 0.5, volume: 1.2, aliases: ['bin liners', 'trash bags', 'garbage bags'], price: 4.5, unit: 'roll', chemical: true },
  { id: 'household-sponges', name: 'Scrub Sponges', stopId: 'mezz-home', category: 'household', weight: 0.08, volume: 0.3, aliases: ['sponge', 'sponges'], price: 2.5, unit: 'pack', chemical: true },
  { id: 'care-toothpaste', name: 'Peppermint Toothpaste', stopId: 'aisle-personal', category: 'personal-care', weight: 0.12, volume: 0.2, aliases: ['toothpaste'], price: 3.8, unit: 'tube' },
  { id: 'care-deodorant', name: 'Cedar Deodorant', stopId: 'aisle-personal', category: 'personal-care', weight: 0.1, volume: 0.18, aliases: ['deodorant', 'antiperspirant'], price: 5.2, unit: 'stick' },
  { id: 'care-floss', name: 'Dental Floss', stopId: 'aisle-personal', category: 'personal-care', weight: 0.03, volume: 0.08, aliases: ['floss'], price: 2.9, unit: 'each' },

  // ---------------------------------------------------------------- baby / pet / pharmacy
  { id: 'baby-nappies', name: 'Nappies Size 4', stopId: 'aisle-baby', category: 'baby', weight: 1.4, volume: 4.5, aliases: ['nappies', 'diapers', 'nappy'], price: 14.0, unit: 'pack', heavy: true, bulky: true },
  { id: 'baby-formula', name: 'Follow-On Formula', stopId: 'aisle-baby', category: 'baby', weight: 0.9, volume: 1.4, aliases: ['formula', 'baby milk'], price: 12.5, unit: 'tub' },
  { id: 'pet-cat-litter', name: 'Cat Litter', stopId: 'mezz-pet', category: 'pet', weight: 4.5, volume: 8, aliases: ['litter', 'cat litter'], price: 9.5, unit: 'bag', heavy: true, bulky: true },
  { id: 'pet-dog-treats', name: 'Dog Training Treats', stopId: 'mezz-pet', category: 'pet', weight: 0.2, volume: 0.35, aliases: ['dog treats', 'treats'], price: 4.8, unit: 'bag' },
  { id: 'pharmacy-painkillers', name: 'Paracetamol', stopId: 'pharmacy', category: 'pharmacy', weight: 0.05, volume: 0.1, aliases: ['painkillers', 'paracetamol', 'acetaminophen', 'ibuprofen'], price: 2.5, unit: 'pack' },
  { id: 'pharmacy-plasters', name: 'Fabric Plasters', stopId: 'pharmacy', category: 'pharmacy', weight: 0.04, volume: 0.1, aliases: ['plasters', 'band aids', 'bandages'], price: 3.2, unit: 'pack' },
  { id: 'pharmacy-vitamins', name: 'Vitamin D Tablets', stopId: 'pharmacy', category: 'pharmacy', weight: 0.08, volume: 0.15, aliases: ['vitamins', 'vitamin d'], price: 7.5, unit: 'pack' },
];

function buildDeptItems(): ItemDef[] {
  return DEPT.map((d) => ({
    id: `dept-${d.id}`,
    name: d.name,
    category: d.category,
    stopId: d.stopId,
    aliases: [...new Set([d.name, d.id.replace('dept-', '').replace(/-/g, ' '), ...(d.aliases ?? [])])],
    weight: d.weight,
    volume: d.volume,
    temp: d.temp ?? (d.category === 'deli' || d.category === 'cheese' ? 'chilled' : d.category === 'frozen' ? 'frozen' : 'ambient'),
    fragile: d.fragile ?? 0.2,
    heavy: d.heavy,
    bulky: d.bulky,
    chemical: d.chemical,
    price: d.price,
    unit: d.unit,
  }));
}

/** The complete demo inventory: 96 shelf products plus fresh counters. */
export const INVENTORY: ItemDef[] = [...buildCatalogItems(), ...buildDeptItems()];

/** The Meridian shelf each item ships on, kept so a bundle can restore it. */
export const ORIGINAL_STOP_IDS: Record<string, string> = Object.fromEntries(
  INVENTORY.map((item) => [item.id, item.stopId]),
);

export const ITEMS_BY_ID = new Map(INVENTORY.map((item) => [item.id, item]));

export function itemsForStop(stopId: string): ItemDef[] {
  return INVENTORY.filter((item) => item.stopId === stopId);
}

export const CATEGORY_NAMES = Object.fromEntries(
  Object.entries(CATEGORY_STOP).map(([category]) => [category, categoryLabel(category)]),
);
