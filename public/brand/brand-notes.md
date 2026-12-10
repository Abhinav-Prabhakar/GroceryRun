# Meridian Market — brand notes

## The idea
A neighbourhood grocer with the manners of a good restaurant and the prices of a
real shop. The identity is built from two materials: **forest green** like the
paint on the front door, and **warm paper** like a receipt, a menu or a paper bag.
Everything else — terracotta, ochre, oak — is produce, timber and price.

## The mark
The monogram is a geometric **M** drawn as three thin meridian lines: two outer
stems and a central valley, crossed by a single vertical meridian. It is drawn
on a 512-unit grid with a 29-unit stroke, so it holds at 24 px in a browser tab
and at three metres on a wall. The meridian line runs from y 52 to y 460 at a
3.6-unit stroke — a quiet axis, not a decoration.

Minimum size: 24 px digital, 10 mm print. Clear space: the height of the M on
all sides. Do not outline, shadow, gradient or rotate the mark. On forest, use
the cream reverse.

## Lockups
- `logo.svg` — primary horizontal lockup: monogram, two-line MERIDIAN MARKET
  wordmark and the descriptor “EST. 2016 · NEIGHBOURHOOD GROCER”.
- `logo-wordmark.svg` — stacked, centred wordmark for large-format and signage.
- `logo-mark.svg` / `logo-mark-reverse.svg` — monogram, forest or cream.
- `logo-roundel.svg` — forest disc and cream monogram for seals and window glass.
- `favicon.svg` — the roundel at tab size.

All wordmark and descriptor lettering is converted to outlines from Fraunces and
Inter, so the logos never depend on fonts being installed.

## Palette
| Colour | Hex | Use |
| --- | --- | --- |
| Forest | `#10382C` | Primary field, type on paper |
| Cream | `#F3EEE3` | Paper field, type on forest |
| Chalk | `#FBFAF6` | Price boards, fresh-cut posters |
| Terracotta | `#C0603C` | Accent, stamps, Dec 25 highlight |
| Ochre | `#D9A441` | Prices, seals, illustration accents |
| Oak | `#A9784C` | Bakery band, timber reference |
| Walnut | `#4A3428` | Wine poster field |
| Ink | `#151515` | High-contrast shelf talkers |

## Typography
**Fraunces** carries the voice: department names, poster headlines and prices at
display sizes. **Inter** does the work: descriptors, units, opening hours,
wayfinding and the small caps that make the system feel edited rather than
decorated. Use real static instances (the generated files in
`tools/lib/signage/fonts/`) rather than faux weights.

## Voice
Confident, warm, specific. Short sentences. Real information: `$6.50`,
`1 lb`, `7AM – 9PM`, `DEC 20–23`. Never “artisanal”, never “curated
experiences”, never an exclamation mark. A little humour is allowed in the
shelf talkers; the walls stay calm.

## The signage system
- **Department signs** (1600 × 600 design): forest, cream and editorial
  variants. Forest is the default for destination walls; cream warms service
  counters; editorial is for quiet corridors, with a forest side panel and an
  over-scale department index.
- **Aisle signs** (1600 × 440): double-sided hanging boards, forest field,
  ochre numbering, six categories in two columns.
- **Posters** (1200 × 1800): editorial grocery posters with vector still lifes
  and one idea each.
- **Price boards** (2000 × 520): cream field, forest header, six lines with
  dotted leaders and real units.
- **Wayfinding** (900 × 900): cream disc, forest pictogram, directional rule.
- **Shelf talkers** (512 × 512, 4 × 4 atlas): sixteen cards for season, price,
  staff picks and small-batch stories.
- **Window and floor** graphics: transparent decals, floor arrows in cream and
  forest, a cart-corral sign and a seamless tonal M pattern.
- **Menu boards**: café (2000 × 1200), bread, deli and meat (1600 × 1000).

## Files and production
All rasters are rendered at **2×** their design size and saved as WebP or PNG;
transparent decals keep an alpha channel. `public/signs/manifest.json` lists
every file with design size, output size, category, variant and intended use.
Type and marks were rendered with @napi-rs/canvas and sharp; no external images
were used.
