# MERIDIAN MARKET · Product System

Generated packaging art for the store: **96 front-of-pack labels**, six texture
atlases, a contact sheet, and **128 shelf tags**. Everything is deterministic —
the same data and seed always produce the same pixels.

The runtime manifests are generated into `src/data/`; atlas and tag textures
live in `public/products/`.

## Regenerate

```bash
npm run gen:products
```

Requires `@napi-rs/canvas` and `sharp` (already in devDependencies). Only local
fonts are used: **Fraunces** (display) and **Inter** (information), both from
`public/fonts/`.

## Atlas layout

Six WebP atlases at **2048 × 2048**, each a 4 × 4 grid of **512 × 512** cells.
Cells are rendered at 1024 px and downsampled, then given a 4 px edge-colour
bleed sampled from the label's own borders. Row 0 is the top row; product
coordinates are `cell: [col, row]`.

| File | Contents | Dimensions | Grid |
|---|---|---|---|
| `/products/atlas-0.webp` | 16 SKUs | 2048 × 2048 | 4 × 4 × 512 px |
| `/products/atlas-1.webp` | 16 SKUs | 2048 × 2048 | 4 × 4 × 512 px |
| `/products/atlas-2.webp` | 16 SKUs | 2048 × 2048 | 4 × 4 × 512 px |
| `/products/atlas-3.webp` | 16 SKUs | 2048 × 2048 | 4 × 4 × 512 px |
| `/products/atlas-4.webp` | 16 SKUs | 2048 × 2048 | 4 × 4 × 512 px |
| `/products/atlas-5.webp` | 16 SKUs | 2048 × 2048 | 4 × 4 × 512 px |

Products are interleaved across atlases (`atlas = index % 6`), so every atlas
mixes departments for a varied shelf run.

## Contact sheet

`public/products/contact-sheet.jpg` — all 96 labels in catalogue order with
brand and department captions. Use it for art review; it is not a runtime asset.

## Shelf tags

`public/products/tags.webp` — **2048 × 2048**, 8 columns × 16 rows of
**256 × 128** tags (128 tags). Tags are shelf-edge cards with the store rail,
department, product name, US price, unit price and a barcode. Kinds are
`regular`, `sale` and `member`; sale tags occasionally show multi-buy deals.

## Catalogue

`src/data/catalog.json` follows the `Catalog` schema in
`src/world/products.ts`: six atlas definitions plus 96 products with
`id`, `name`, `variant`, `brand`, `category`, `shape`, `dims`,
`atlas`, `cell`, `sideColor`, `topColor`, `finish`, `price`,
`unitPrice` and `weight`.

`src/data/tags.json` follows the `TagCatalog` schema: `file`, `size`,
`cols`, `rows`, and 128 `items` with `cell`, `label`, `price`,
`unitPrice` and `kind`.

## Departments (96 SKUs)

| Department | SKUs |
|---|---|
| cereal | 6 |
| snacks | 7 |
| beverages | 8 |
| canned | 6 |
| pasta-rice | 6 |
| sauces-oils | 6 |
| baking | 5 |
| coffee-tea | 6 |
| dairy | 6 |
| frozen | 6 |
| household | 6 |
| personal-care | 4 |
| pet | 4 |
| baby | 4 |
| international | 5 |
| candy | 4 |
| condiments | 4 |
| paper-goods | 3 |

## Brand families (18)

- Field & Fold
- Harvest Lane
- Northlight
- Old Mill
- Peak Provisions
- Copper Kettle
- Sunny Isle
- Daybreak
- Blue Heron
- Marrow & Sage
- Cinder & Oak
- Wildroot
- Meadow Milk
- Iron & Ember
- Clean Slate
- Pip & Petal
- Tandem
- Sugar House

Each family has its own front-of-pack system — archive, colour field,
minimal, letterpress, expedition block, badge, tropical, sunrise, medallion,
dark foil, dairy, industrial, clean, soft, playful and retro. Product artwork is
vector: fruit, grain, pasta, fish, dairy, coffee, household, care, pet, baby,
paper goods and pantry staples, all drawn with the label's own palette.

## Notes on the art

- Every cell is a complete front panel: brand hierarchy, product name, variant,
  descriptor, vector illustration, net weight, claims, barcode, a compact
  ingredient / nutrition panel, recycling mark and lot code.
- Paper grain, long fibres, a soft light falloff and a vignette are added per
  cell before downsampling.
- Names and copy are original fiction. No real trademarks are used.
- Prices are plausible US retail prices; unit prices are derived from the
  declared net weight or count.

## Validation

The generator asserts 96 unique kebab-case ids, the 18-category distribution,
valid brand templates, shapes and finishes, positive dimensions and prices,
16 labels per atlas, 128 tags, and re-reads the generated image headers to
confirm dimensions and cell mapping.
A summary is printed at the end of every run.
