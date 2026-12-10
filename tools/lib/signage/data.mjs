// All real copy, prices and aisle content for Meridian Market signage.
import { P } from './core.mjs';

export const DEPARTMENTS = [
  {
    slug: 'produce', index: 1, name: 'FRESH PRODUCE', nav: 'Produce',
    line: 'Picked at its peak, brought in before dawn.',
    illustration: 'produce', primary: 'forest',
    zone: 'West front — island tables and wall tables',
    keywords: 'apples, tomatoes, greens',
  },
  {
    slug: 'bakery', index: 2, name: 'BAKERY', nav: 'Bakery',
    line: 'Made by hand, every morning.',
    illustration: 'bakery', primary: 'cream',
    zone: 'East front — bread wall and cake case',
    keywords: 'sourdough, pastry, cake',
  },
  {
    slug: 'cafe', index: 3, name: 'CAFÉ', nav: 'Café',
    line: 'A place to sit a while.',
    illustration: 'cafe', primary: 'forest',
    zone: 'East front corner — espresso bar and six tables',
    keywords: 'coffee, tea, pastry',
  },
  {
    slug: 'deli', index: 4, name: 'DELI & PREPARED', nav: 'Deli',
    line: 'Sliced to order, wrapped in paper.',
    illustration: 'deli', primary: 'forest',
    zone: 'East wall — service cases, hot bar, rotisserie',
    keywords: 'sliced meats, cheese, salads',
  },
  {
    slug: 'meat-seafood', index: 5, name: 'MEAT & SEAFOOD', nav: 'Meat',
    line: 'Cut by our butchers, landed this morning.',
    illustration: 'meat-seafood', primary: 'forest',
    zone: 'North wall — glass service cases and ice bed',
    keywords: 'beef, poultry, fish',
  },
  {
    slug: 'dairy', index: 6, name: 'DAIRY & EGGS', nav: 'Dairy',
    line: 'Cold, local, and honest.',
    illustration: 'dairy', primary: 'cream',
    zone: 'North wall — multi-deck chillers',
    keywords: 'milk, butter, cheese, eggs',
  },
  {
    slug: 'frozen', index: 7, name: 'FROZEN', nav: 'Frozen',
    line: 'Summer, kept on ice.',
    illustration: 'frozen', primary: 'forest',
    zone: 'North wall west — chest freezers and glass-door freezers',
    keywords: 'peas, berries, ice cream',
  },
  {
    slug: 'pantry', index: 8, name: 'PANTRY', nav: 'Pantry',
    line: 'The cupboard, considered.',
    illustration: 'pantry', primary: 'cream',
    zone: 'Centre aisles 3–5 — pasta, rice, sauces, baking',
    keywords: 'pasta, rice, oil, flour',
  },
  {
    slug: 'beer-wine', index: 9, name: 'BEER & WINE', nav: 'Beer & Wine',
    line: 'Small producers. Real character.',
    illustration: 'beer-wine', primary: 'forest',
    zone: 'West wall — walnut racks, z −3 to 5.5',
    keywords: 'wine, beer, spirits',
  },
  {
    slug: 'health-beauty', index: 10, name: 'HEALTH & BEAUTY', nav: 'Health',
    line: 'Care, thoughtfully shelved.',
    illustration: 'health-beauty', primary: 'cream',
    zone: 'East wall — health and beauty fixtures',
    keywords: 'vitamins, skin, hair, bath',
  },
  {
    slug: 'home-pet', index: 11, name: 'HOME & PET', nav: 'Home & Pet',
    line: 'For the whole household.',
    illustration: 'home-pet', primary: 'cream',
    zone: 'Centre aisles 6–8 — household, pet, baby',
    keywords: 'cleaning, paper, pets, baby',
  },
  {
    slug: 'checkout', index: 12, name: 'CHECKOUT', nav: 'Checkout',
    line: 'Thank you — see you soon.',
    illustration: 'checkout', primary: 'editorial',
    zone: 'Front concourse — seven lanes and self-checkout',
    keywords: 'lanes, bagging, payment',
  },
  {
    slug: 'customer-service', index: 13, name: 'CUSTOMER SERVICE', nav: 'Service',
    line: 'Anything you need, ask.',
    illustration: 'service', primary: 'cream',
    zone: 'South-east — service desk beside self-checkout',
    keywords: 'returns, help, lottery',
  },
  {
    slug: 'pharmacy', index: 14, name: 'PHARMACY', nav: 'Pharmacy',
    line: 'Advice you can trust.',
    illustration: 'pharmacy', primary: 'forest',
    zone: 'East wall — pharmacy counter, z 2.4 to 5.2',
    keywords: 'prescriptions, advice',
  },
  {
    slug: 'restrooms', index: 15, name: 'RESTROOMS', nav: 'Restrooms',
    line: 'Just around the corner.',
    illustration: 'restrooms', primary: 'editorial',
    zone: 'South-east corridor',
    keywords: 'toilets, baby change',
  },
  {
    slug: 'floral', index: 16, name: 'FLORAL', nav: 'Floral',
    line: 'In season, always.',
    illustration: 'floral', primary: 'forest',
    zone: 'Entrance — floral island',
    keywords: 'bouquets, plants, stems',
  },
];

export const DEPT_VARIANTS = {
  forest: {
    label: 'Forest field',
    note: 'Primary exterior and destination signs. Cream type, ochre illustration.',
    bg: P.forest,
  },
  cream: {
    label: 'Cream field',
    note: 'Warm interior zones and service counters. Forest type, terracotta rule.',
    bg: P.cream,
  },
  editorial: {
    label: 'Editorial',
    note: 'Quiet zones and corridors. Museum-label grid, over-scale index, no illustration.',
    bg: P.chalk,
  },
};

export const AISLES = [
  { num: 1, categories: ['Cereal', 'Oatmeal', 'Granola', 'Breakfast Bars', 'Spreads', 'Honey'] },
  { num: 2, categories: ['Chips', 'Pretzels', 'Chocolate', 'Candy', 'Nuts & Trail Mix', 'Crackers'] },
  { num: 3, categories: ['Pasta', 'Rice', 'Grains', 'Tomato Sauce', 'Pesto', 'Olive Oil'] },
  { num: 4, categories: ['Canned Goods', 'Beans', 'Soups', 'Mexican', 'Asian', 'Indian'] },
  { num: 5, categories: ['Flour', 'Sugar', 'Chocolate Chips', 'Coffee', 'Tea', 'Spices'] },
  { num: 6, categories: ['Cleaning', 'Paper Towels', 'Toilet Paper', 'Laundry', 'Dish', 'Trash Bags'] },
  { num: 7, categories: ['Vitamins', 'Skin Care', 'Hair Care', 'Oral Care', 'First Aid', 'Bath'] },
  { num: 8, categories: ['Dog', 'Cat', 'Pet Food', 'Baby Food', 'Diapers', 'Wipes'] },
  { num: 9, categories: ['Water', 'Soda', 'Juice', 'Beer', 'Wine', 'Spirits'] },
];

export const POSTERS = [
  {
    slug: 'coffee', index: 1, title: 'Morning, slowly', theme: 'forest',
    kicker: 'MERIDIAN CAFÉ · EST. 2016',
    lines: ['MORNING,', 'SLOWLY.'],
    body: 'Espresso, pastry, and a seat by the window.',
    footer: 'OPEN 7–4 · EVERY DAY',
    teaser: 'FLAT WHITE · 4.25',
    flex: 'centre-right',
  },
  {
    slug: 'holiday', index: 2, title: 'Give something good', theme: 'forest',
    kicker: 'HOLIDAY 2026',
    lines: ['GIVE', 'SOMETHING', 'GOOD.'],
    body: 'Hampers, oils, chocolate & wine — wrapped at the counter.',
    footer: 'FROM $28 · ORDER BY DEC 20',
    teaser: 'HOLIDAY HAMPERS',
    flex: 'low-right',
  },
  {
    slug: 'wine', index: 3, title: 'Something worth opening', theme: 'walnut',
    kicker: 'BEER & WINE · EST. 2016',
    lines: ['SOMETHING', 'WORTH', 'OPENING.'],
    body: 'Small growers, real character, and a taste on Saturdays.',
    footer: 'TASTINGS SATURDAYS · 2–5',
    teaser: 'FROM $12',
    flex: 'centre-right',
  },
  {
    slug: 'bakery', index: 4, title: 'Flour, water, time', theme: 'cream',
    kicker: 'MERIDIAN BAKERY · EST. 2016',
    lines: ['FLOUR,', 'WATER,', 'TIME.'],
    body: 'Stone-milled flour, a long ferment, and no shortcuts.',
    footer: 'BAKED HERE FROM 7AM',
    teaser: 'SOURDOUGH · 6.50',
    flex: 'band',
  },
  {
    slug: 'produce', index: 5, title: 'Picked yesterday', theme: 'cream',
    kicker: 'PRODUCE · EST. 2016',
    lines: ['PICKED', 'YESTERDAY.'],
    body: 'From the farm, not the warehouse.',
    footer: 'WEST AISLE · FROM 6AM',
    teaser: 'HEIRLOOM TOMATOES · 4.99 / LB',
    flex: 'still-life',
  },
  {
    slug: 'fresh-cut-fruit', index: 6, title: 'Cut fresh daily', theme: 'chalk',
    kicker: 'FRESH CUT · MADE IN STORE',
    lines: ['CUT', 'FRESH', 'DAILY.'],
    body: 'Fresh cut fruit, made in store every morning.',
    footer: 'MELON · PINEAPPLE · CITRUS',
    teaser: 'FROM $6.50 / LB',
    flex: 'price-block',
  },
];

export const PRICE_BOARDS = [
  {
    slug: 'frozen', index: '07', dept: 'FROZEN', sub: 'KEPT AT −18°C · SOURCED SMALL',
    zone: 'North wall west', stamp: null,
    items: [
      { name: 'Peas', unit: '16 oz', price: '$2.49' },
      { name: 'Wild Blueberries', unit: '12 oz', price: '$5.99' },
      { name: 'Vanilla Ice Cream', unit: '1 pint', price: '$6.49' },
      { name: 'Margherita Pizza', unit: '12 in', price: '$8.99' },
      { name: 'Raw Shrimp', unit: '1 lb', price: '$12.99' },
      { name: 'Mango Chunks', unit: '16 oz', price: '$4.99' },
    ],
  },
  {
    slug: 'dairy', index: '06', dept: 'DAIRY & EGGS', sub: 'LOCAL DAIRY · DELIVERED DAILY',
    zone: 'North wall', stamp: null,
    items: [
      { name: 'Whole Milk', unit: '1/2 gal', price: '$4.29' },
      { name: 'Cultured Butter', unit: '8 oz', price: '$6.49' },
      { name: 'Greek Yogurt', unit: '32 oz', price: '$5.49' },
      { name: 'Farm Eggs', unit: 'dozen', price: '$6.99' },
      { name: 'Sharp Cheddar', unit: '1 lb', price: '$12.99' },
      { name: 'Heavy Cream', unit: '16 oz', price: '$4.79' },
    ],
  },
  {
    slug: 'meat', index: '05', dept: 'MEAT & SEAFOOD', sub: 'CUT TO ORDER · USDA CHOICE',
    zone: 'North wall', stamp: 'USDA CHOICE',
    items: [
      { name: 'Ribeye', unit: '1 lb · USDA Choice', price: '$24.99' },
      { name: 'Dry-Aged Strip', unit: '1 lb', price: '$28.99' },
      { name: 'Whole Chicken', unit: 'each', price: '$9.99' },
      { name: 'Pork Shoulder', unit: '1 lb', price: '$8.49' },
      { name: 'Ground Beef 80/20', unit: '1 lb', price: '$9.99' },
      { name: 'Atlantic Salmon', unit: '1 lb', price: '$21.99' },
    ],
  },
  {
    slug: 'deli', index: '04', dept: 'DELI & PREPARED', sub: 'SLICED TO ORDER · MADE IN HOUSE',
    zone: 'East wall', stamp: null,
    items: [
      { name: 'Roast Turkey', unit: '1 lb', price: '$13.99' },
      { name: 'San Daniele Prosciutto', unit: '1 lb', price: '$24.99' },
      { name: 'Aged Gouda', unit: '1 lb', price: '$18.99' },
      { name: 'Olive Mix', unit: '1 lb', price: '$11.99' },
      { name: 'Rotisserie Chicken', unit: 'each', price: '$12.99' },
      { name: 'Potato Salad', unit: '1 lb', price: '$8.99' },
    ],
  },
  {
    slug: 'produce', index: '01', dept: 'FRESH PRODUCE', sub: 'PEAK SEASON · PICKED THIS WEEK',
    zone: 'West front', stamp: null,
    items: [
      { name: 'Heirloom Tomatoes', unit: '1 lb', price: '$4.99' },
      { name: 'Hass Avocado', unit: 'each', price: '$2.49' },
      { name: 'Organic Kale', unit: 'bunch', price: '$3.99' },
      { name: 'Rainier Cherries', unit: '1 lb', price: '$7.99' },
      { name: 'Local Asparagus', unit: '1 lb', price: '$5.49' },
      { name: 'Lemons', unit: 'each', price: '$0.89' },
    ],
  },
  {
    slug: 'bakery', index: '02', dept: 'BAKERY', sub: 'BAKED HERE · TWICE DAILY',
    zone: 'East front', stamp: null,
    items: [
      { name: 'Sourdough', unit: '1 loaf', price: '$6.50' },
      { name: 'Baguette', unit: 'each', price: '$3.75' },
      { name: 'Butter Croissant', unit: 'each', price: '$4.25' },
      { name: 'Cinnamon Bun', unit: 'each', price: '$4.50' },
      { name: 'Seeded Rye', unit: '1 loaf', price: '$7.00' },
      { name: 'Olive Focaccia', unit: 'each', price: '$8.50' },
    ],
  },
];

export const WAYFINDING = [
  {
    slug: 'restrooms', icon: 'restrooms', label: 'RESTROOMS', use: 'Corridor and back-wall wayfinding',
    detail: 'SOUTH-EAST CORRIDOR · BABY CHANGE', direction: 'right', footer: 'THIS WAY',
  },
  {
    slug: 'customer-service', icon: 'service', label: 'CUSTOMER SERVICE', use: 'Front concourse and service desk',
    detail: 'RETURNS · HELP · LOTTERY', direction: 'left', footer: 'FRONT CONCOURSE',
  },
  {
    slug: 'exit', icon: 'exit', label: 'EXIT', use: 'Exit doors and corridor',
    detail: 'STREET LEVEL · FRONT CONCOURSE', direction: 'right', footer: 'THIS WAY',
  },
  {
    slug: 'team-only', icon: 'team', label: 'TEAM MEMBERS ONLY', use: 'Back-of-house swing doors',
    detail: 'STAFF ACCESS · BACK OF HOUSE', direction: null, footer: 'AUTHORISED ONLY',
  },
  {
    slug: 'cart-return', icon: 'cart', label: 'CART RETURN', use: 'Cart bay and car park',
    detail: 'CAR PARK · CART BAY', direction: 'right', footer: 'THIS WAY',
  },
  {
    slug: 'scan-and-go', icon: 'scan', label: 'SCAN & GO', use: 'Self-checkout bank',
    detail: 'SELF-CHECKOUT · SIX LANES', direction: 'left', footer: 'CHECKOUT',
  },
];

export const SHELF_TALKERS = [
  { slug: 'organic', bg: 'cream', fg: 'forest', accent: 'ochre', lines: ['ORGANIC'], sub: 'CERTIFIED · SINCE 2016', kind: 'word' },
  { slug: 'local', bg: 'forest', fg: 'cream', accent: 'terracotta', lines: ['LOCAL'], sub: 'GROWN WITHIN 100 MILES', kind: 'word' },
  { slug: 'staff-pick', bg: 'terracotta', fg: 'cream', accent: 'chalk', lines: ['STAFF', 'PICK'], sub: 'WE KEEP ONE AT HOME', kind: 'word' },
  { slug: 'new', bg: 'chalk', fg: 'forest', accent: 'ochre', lines: ['NEW'], sub: 'JUST ON THE SHELF', kind: 'word' },
  { slug: 'two-for-six', bg: 'forest', fg: 'cream', accent: 'ochre', lines: ['2 FOR', '$6'], sub: 'MIX & MATCH', kind: 'price' },
  { slug: 'save-two', bg: 'ochre', fg: 'ink', accent: 'forest', lines: ['SAVE', '$2'], sub: 'ON 2 OR MORE', kind: 'price' },
  { slug: 'limited', bg: 'ink', fg: 'cream', accent: 'ochre', lines: ['LIMITED'], sub: 'WHILE IT LASTS', kind: 'word' },
  { slug: 'meridian-select', bg: 'forest', fg: 'cream', accent: 'ochre', lines: ['MERIDIAN', 'SELECT'], sub: 'OUR OWN LABEL', kind: 'word' },
  { slug: 'small-batch', bg: 'cream', fg: 'terracotta', accent: 'forest', lines: ['SMALL', 'BATCH'], sub: 'MADE IN SMALL RUNS', kind: 'word' },
  { slug: 'peak-season', bg: 'ochre', fg: 'forest', accent: 'chalk', lines: ['PEAK', 'SEASON'], sub: 'AT ITS BEST NOW', kind: 'word' },
  { slug: 'no-added-sugar', bg: 'cream', fg: 'forest', accent: 'terracotta', lines: ['NO ADDED', 'SUGAR'], sub: 'JUST FRUIT', kind: 'word' },
  { slug: 'family-size', bg: 'forest', fg: 'cream', accent: 'ochre', lines: ['FAMILY', 'SIZE'], sub: 'FEEDS FOUR', kind: 'word' },
  { slug: 'taste-of-the-week', bg: 'terracotta', fg: 'cream', accent: 'ochre', lines: ['TASTE', 'OF THE', 'WEEK'], sub: 'AT THE COUNTER', kind: 'word' },
  { slug: 'refill-and-save', bg: 'cream', fg: 'forest', accent: 'terracotta', lines: ['REFILL', '& SAVE'], sub: 'BRING YOUR OWN', kind: 'word' },
  { slug: 'only-twelve-left', bg: 'ink', fg: 'cream', accent: 'ochre', lines: ['ONLY', '12', 'LEFT'], sub: 'THEN IT IS GONE', kind: 'count' },
  { slug: 'ask-for-a-taste', bg: 'chalk', fg: 'forest', accent: 'terracotta', lines: ['ASK FOR', 'A TASTE'], sub: 'WE MEAN IT', kind: 'word' },
];

export const CAFE_MENU = {
  header: 'MERIDIAN CAFÉ',
  sub: 'ESPRESSO · FILTER · PASTRY',
  sections: [
    {
      title: 'ESPRESSO',
      items: [
        ['Espresso', '3.00'], ['Cortado', '3.75'], ['Flat White', '4.25'],
        ['Cappuccino', '4.25'], ['Latte', '4.75'],
      ],
    },
    {
      title: 'FILTER & MORE',
      items: [
        ['Filter', '3.25'], ['Iced Latte', '5.00'], ['Chai', '4.75'],
        ['Hot Chocolate', '4.50'], ['Tea', '3.25'],
      ],
    },
    {
      title: 'FROM THE OVEN',
      items: [
        ['Croissant', '4.25'], ['Almond Croissant', '4.95'], ['Pain au Chocolat', '4.75'],
        ['Cinnamon Bun', '4.50'], ['Scone', '3.95'], ['Banana Bread', '4.25'],
      ],
    },
  ],
  note: 'OAT MILK +0.75 · DECAF, NO CHARGE · ALL PRICES INCLUDE TAX',
  footer: 'BAKED HERE EVERY MORNING · OPEN 7–4',
};

export const BREAD_BOARD = {
  header: 'FROM OUR OVEN',
  sub: 'STONE-MILLED ORGANIC FLOUR · BAKED TWICE DAILY',
  hero: ['Sourdough', '$6.50'],
  items: [
    ['Seeded Rye', '$7.00'], ['Baguette', '$3.75'], ['Olive Focaccia', '$8.50'],
    ['Whole Wheat', '$6.00'], ['Milk Buns', '$4.50'],
  ],
  note: 'CUT TO ORDER · DAY-OLD LOAVES AT THE FRONT',
};

export const DELI_BOARD = {
  header: 'THE DELI COUNTER',
  sub: 'SLICED TO ORDER · MADE IN HOUSE',
  items: [
    ['Roast Turkey', '$13.99', 'LB'], ['San Daniele Prosciutto', '$24.99', 'LB'],
    ['Aged Gouda', '$18.99', 'LB'], ['Olive Mix', '$11.99', 'LB'],
    ['Rotisserie Chicken', '$12.99', 'EACH'], ['Potato Salad', '$8.99', 'LB'],
  ],
  note: 'ASK FOR A TASTE · WE WILL WRAP IT',
};

export const MEAT_BOARD = {
  header: "BUTCHER'S CUTS",
  sub: 'CUT TO ORDER · TRIMMED HOW YOU LIKE IT',
  items: [
    ['Ribeye', '$24.99', 'LB · USDA CHOICE'], ['Dry-Aged Strip', '$28.99', 'LB'],
    ['Whole Chicken', '$9.99', 'EACH'], ['Pork Shoulder', '$8.49', 'LB'],
    ['Ground Beef 80/20', '$9.99', 'LB'], ['Atlantic Salmon', '$21.99', 'LB'],
  ],
  note: 'USDA CHOICE · LOCAL WHERE POSSIBLE',
  stamp: 'USDA CHOICE',
};

export const HOLIDAY_HOURS = {
  header: ['HOLIDAY', 'HOURS'],
  kicker: 'OPEN LATE, MOST NIGHTS',
  rows: [
    ['DEC 20–23', '7AM – 10PM'],
    ['DEC 24', '7AM – 6PM'],
    ['DEC 25', 'CLOSED'],
    ['DEC 26–30', '8AM – 9PM'],
    ['DEC 31', '8AM – 6PM'],
    ['JAN 1', '10AM – 6PM'],
    ['JAN 2', '8AM – 8PM'],
  ],
  note: 'CAFÉ HOURS ARE POSTED AT THE BAR.',
};

export const STORE_INFO = {
  address: '48 MERIDIAN LANE',
  hours: 'OPEN 7 DAYS · 7AM – 9PM',
  est: 'EST. 2016',
  descriptor: 'NEIGHBOURHOOD GROCER',
  phone: '555 0148',
};
