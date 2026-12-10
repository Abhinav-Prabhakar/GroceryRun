# MERIDIAN MARKET

### An interactive, photo-real supermarket interior

**Working title:** Meridian Market — *a study in everyday light*
**Deliverable:** a first-person walkable 3D store in the browser, 60 FPS on a base Apple M2 (8 GB), with photoreal lighting, materials, signage and sound.
**Stack:** Vite + TypeScript + Three.js (WebGL2), custom baked lighting, static reflections.

---

## 1. Concept & art direction

A premium neighbourhood grocer, photographed at dusk. Not a warehouse, not a sterile
showroom: a real store with 1,100 m² of floor, warm wood, deep green signage, terrazzo,
polished steel, and produce lit like jewellery. The emotional target is *"I can smell the
bread from here."*

**Brand:** MERIDIAN MARKET. Monogram `M` drawn with meridian lines. Deep forest green,
cream, terracotta, brass, oak. Editorial typography — a high-contrast serif for display,
a neutral grotesk for information. Signage looks designed by a real studio, not clip art.

**Palette**

| Token | Hex | Use |
|---|---|---|
| Forest | `#10382C` | brand signs, deli tile, aprons |
| Cream | `#F3EEE3` | walls, sign fields, paper |
| Chalk | `#FBFAF6` | ceiling, shelving |
| Terracotta | `#C0603C` | accents, produce chalkboards, promo |
| Ochre | `#D9A441` | bakery warmth, sale tags |
| Oak | `#A9784C` | bakery/produce fixtures, café |
| Walnut | `#4A3428` | wine racks |
| Ink | `#151515` | small type, shelf standards |
| Steel | `#B8BCC0` | stainless counters, cases |

**Lighting story.** Overcast dusk outside, warm high-CRI interior. Main sales floor at
~4000 K with clean white linear fixtures; produce washed in a slightly warmer, higher
contrast pool with dark wood baffles above; bakery and deli in 2700–3000 K warm pools;
fridges glowing cool from inside; entrance glass spilling a soft blue-grey dusk onto the
terrazzo. Baked soft shadows under every shelf and counter. Polished floor picks up long
streaks of ceiling light. Subtle bloom, gentle vignette, fine grain, no Instagram filters.

**Realism rules**
- Everything has thickness and a visible edge treatment; nothing floats.
- Surfaces are imperfect: scuffed kick plates, cart abrasion on floor, fingerprints on
  glass, slightly uneven produce, dust on top stock, one flickering tube.
- Density and asymmetry: endcaps with stories, promo islands, a cart left mid-aisle,
  a pallet of holiday stock, a mop bucket, a "wet floor" sign, a lone receipt.
- Text is real and legible, never lorem ipsum or AI gibberish. Prices are plausible.

---

## 2. Floor plan

Axes: **X** = west→east (left→right facing the store from the entrance), **Z** = south→north
(entrance at +Z), **Y** = up. Units are metres.

### Building shell
- Interior sales floor: `x ∈ [-20, 20]`, `z ∈ [-14, 14]` → 40 × 28 m.
- Main ceiling: 3.85 m, white acoustic grid; suspension at 3.85, tile face 3.82.
- Storefront on south wall `z = +14`, glass 3.4 m high, entrance centred at `x = 0`.
- Vestibule: `x ∈ [-3.2, 3.2]`, `z ∈ [12.4, 14]`, inner auto doors at z = 12.4,
  outer doors at z = 14. Mat 3 m deep. Cart bay to the west of the doors.
- Back-of-house: corridor behind north wall at `x ∈ [-1.5, 1.5]`, leading to a dim
  stockroom glimpse (`z < -14`). Double swing doors, "Team Members Only".
- Restrooms off the south-east corridor; staff room west back.

### Anchors
- **Produce** — west/front: `x ∈ [-19.5, -5]`, `z ∈ [5.8, 13.4]`.
  Four island tables, two wall tables, misting rail, floral island at the entrance.
- **Bakery** — east/front: `x ∈ [5, 12.5]`, `z ∈ [7.8, 13.4]`.
  Service counter facing north at z ≈ 10.4, bread wall on east wall, cake case.
- **Café** — east/front corner: `x ∈ [12.5, 19.5]`, `z ∈ [8, 13.6]`.
  Six tables, banquette, espresso bar, plants, pendant lights.
- **Checkout** — `z ∈ [4.1, 7.2]`, `x ∈ [-14, 10]`: 7 lanes running north→south.
  Lanes 2.9 m apart, belt conveyors, bagging wells, candy racks.
  Self-checkout bank `x ∈ [10.5, 16.5]`, 4 units. Customer service `x ∈ [16.5, 19.5]`.
- **Central gondolas** — 8 double-sided runs, 11 m long, from `z = -7.5` to `z = 3.5`,
  at `x = -14, -10, -6, -2, 2, 6, 10, 14`. Width 1.22 m, height 1.82 m, 5 shelf levels.
  9 aisles at 2.78 m clear; endcaps at both ends.
- **North wall** — frozen `x ∈ [-19.5, -11]`, dairy `x ∈ [-10, 0.5]`,
  meat & seafood `x ∈ [2, 12]`, deli/prepared `x ∈ [12.5, 19.5]`, all at `z ≈ -14`,
  cases 1.8 m deep. Cross-aisle `z ∈ [-11.8, -8]`.
- **West wall** — chilled wall cases `z ∈ [-11, -3]`; beer & wine `z ∈ [-3, 5.5]`
  in dark walnut racks; "natural" wall shelving at `z ∈ [-8, -3]`.
- **East wall** — deli counter `z ∈ [-10, -2]`; hot bar & rotisserie near `z = -11`;
  health & beauty wall `z ∈ [-2, 2.4]`; pharmacy counter `z ∈ [2.4, 5.2]`.

### Circulation
- Front concourse 4.8 m wide (`z 7.2…12`), clear sightline to the store.
- Cross-aisle at `z ≈ 3.9` (1.6 m), back cross-aisle at `z ≈ -9.5` (3 m).
- Aisle widths 2.78 m; no sightline longer than ~30 m without an anchor.

### Ceilings by zone
- Sales floor: acoustic tile grid, 1.2 m modules, recessed linear LED runs over aisles
  (`x` aligned with each gondola gap), track heads over produce.
- Produce: dark oak slat cloud at 3.35 m with black track spots; tiny brass misting line.
- Bakery/café: oak slat cloud at 3.3 m, warm linear pendants, black track.
- Entrance: vaulted white soffit at 4.2 m, glazed transom, linear downlights.
- Back of house: exposed painted deck at 3.3 m, conduit, utility strip lights.

### Fixtures inventory (minimum)
- 8 gondola runs × 2 faces × 5 shelves, slatwall backs, price strips, top stock.
- 10+ multi-deck chillers with glass doors, interior LEDs, product.
- 4 chest freezers, 2 upright glass-door freezers, ice-cream coffin.
- Produce: 6 tiered tables, 40+ wooden crates, bulk bins, herb rack, misting.
- Bakery: 3 glass cases, bread wall (60+ loaves), cake fridge, coffee bar.
- Deli: 2 service cases, slicers, hot bar, salad bar, rotisserie, scales.
- Meat/seafood: 2 glass service cases, ice bed with fish, trayed cuts.
- Checkout: 7 belts, 7 registers, card readers, bag racks, candy fixtures.
- 4 self-checkout kiosks, customer service counter, 2 exit doors.
- 30+ nested carts, 4 flatbeds, stacked baskets.
- Signage: 18 department signs, 9 hanging aisle signs, price boards, window decals,
  promo posters, shelf talkers, floor decals.
- Ceiling: 160+ light fixtures, HVAC diffusers, sprinklers, speakers, cameras,
  smoke detectors, exit signs, conduits.
- Props: pallet jack, pallets, boxes, ladders, mop bucket, wet-floor sign, bins,
  receipt, abandoned cart with items, seasonal display.
- Café: 6 tables, 12 chairs, banquette, plants, menu board, pastry case.
- Produce mist particles, door animation, one animated promo screen, subtle clock.

---

## 3. Technical architecture

### Why this approach
The target is a base M2 with 8 GB of unified memory. Real-time GI, many shadow-casting
lights, transmission glass and high-res reflections cannot hold 60 FPS there. The scene
is **static**, so we bake everything that can be baked and spend the frame on detail,
reflections and a clean final image.

### Rendering
- WebGL2 / Three.js `WebGLRenderer`, ACES filmic tone mapping, sRGB output.
- **Baked floor/wall irradiance + contact shadows** produced offline by a custom
  path-ish baker (`tools/bake-floor.ts`) using the shared layout data. Encoded as an
  HDR-ish lightmap, sampled by custom floor material.
- **Baked environment probes**: one CubeCamera capture at eye height, PMREM, used for
  metals/glass; per-zone probes if budget allows.
- **Planar floor reflection** at 0.35–0.5 resolution, blurred by roughness, masked by
  Fresnel; structural + light geometry only. Updated at half rate when possible.
- **No real-time shadow maps.** All shadows are baked; dynamic props are static too.
- **Post:** GTAO (half-res), UnrealBloom (low intensity), filmic grade, vignette,
  micro grain, chromatic edge, SMAA. Adaptive resolution and quality.
- **Instancing everywhere**; merged static geometry by material and zone; frustum and
  distance culling; texture atlases.
- Target: ≤ 350 draw calls, ≤ 700 k visible triangles, ≤ 350 MB GPU textures,
  solid 60 FPS at 1440×900-ish internal resolution with dynamic resolution.

### Controls
- Pointer lock, WASD/arrows, mouse look, Shift sprint, subtle head bob, ESC pause.
- Collision: circle vs static AABB list with wall sliding; no stair-stepping needed.
- Touch fallback: left joystick, drag to look.
- Photo mode: hide HUD, free look, save PNG, exposure/FOV tweak.
- Help overlay, minimap, performance HUD, quality settings, audio toggle.
- Deep-link camera poses for screenshots (`?pose=`, `?shot=1&quality=...`).

### Audio (procedural, Web Audio)
HVAC room tone, fridge compressor hum with distance/pan, faint tube buzz, checkout beeps
far away, occasional PA chime, cart rattle on movement, footsteps on terrazzo. Starts on
user gesture, defaults subtle.

### File map
```
src/
  main.ts                 boot, frame loop, adaptive quality
  scene/                  renderer, composer, camera rig
  world/
    layout.ts             numbers + colliders (shared with baker)
    materials.ts          PBR material library
    shell.ts              floor, ceiling, walls, windows, vestibule
    lighting.ts           ceiling fixtures, emissive geometry, probes, floor reflection
    shelving.ts           gondolas, wall shelving
    departments/          produce, bakery, deli, meat, dairy, frozen, wine, pharmacy
    checkout.ts           lanes, self-checkout, service desk
    products.ts           instanced product placement from catalog
    signage.ts            hanging signs, posters, shelf tags, decals
    ceiling.ts            grid, lights, HVAC, sprinklers
    props.ts              carts, pallets, buckets, plants, clutter
    exterior.ts           dusk backdrop beyond the glass
  player/                 controller, collision, touch
  post/                   passes, grading, adaptive res
  ui/                     overlay, HUD, map, settings
  audio/                  procedural ambience
  data/                   catalogs, manifests
public/
  textures/               CC0 PBR maps (credited)
  products/               label atlases + tags
  signs/                  rasterised brand signage
  brand/                  logo, palette
  bake/                   generated lightmaps
tools/                    atlas generators, lightmap baker
```

---

## 4. Performance budget (base M2)

| Item | Budget |
|---|---|
| Frame | 16.6 ms hard cap |
| Main scene render | ≤ 8 ms |
| Planar reflection | ≤ 2 ms @ half rate |
| GTAO + bloom + grade | ≤ 4 ms |
| Shadow maps | 0 (baked) |
| Real lights | 0–2 analytic, no shadows |
| Draw calls | ≤ 350 |
| Visible triangles | ≤ 700 k |
| Product facings (instanced) | 5–8 k |
| Texture VRAM | ≤ 350 MB |
| JS heap | ≤ 300 MB |

Quality preset behaviour: **Auto** targets 60 FPS using a rolling median frame time;
adjusts resolution scale first, then disables floor reflection above 16.9 ms, then GTAO,
then reduces DPR cap. Never dips below ~0.66× scale. HUD shows the current state.

---

## 5. Quality bar / definition of done

- You can walk a complete loop: entrance → produce → bakery → café → aisles →
  back wall departments → checkout → out, with no holes, no collision snags, no floating.
- Every department has at least three distinctive fixture types and 30+ props/products
  visible; signage is legible from the walk path; the whole store reads as one brand.
- Lighting has believable falloff, soft shelf shadows, colored zone accents, glowing
  cases, and a floor that reflects the room. No flat, unlit surfaces.
- 60 FPS stable on the target machine, with no stutter when turning or loading a new
  aisle; startup < 8 s on a warm cache.
- Sound is present but discreet; UI is elegant and never covers the view.
- Screenshots look like photographs at first glance, not "a 3D model".
