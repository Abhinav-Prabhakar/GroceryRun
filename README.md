<div align="center">
  <img src="docs/screens/banner.jpg" alt="Meridian Market — a walkable supermarket at dusk" width="100%" />
</div>

<h1 align="center">MERIDIAN MARKET</h1>

<p align="center"><em>A photo-real supermarket, photographed at dusk and built to be walked.</em></p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white&style=flat-square" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Three.js-r187-000000?logo=three.js&logoColor=white&style=flat-square" alt="Three.js" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white&style=flat-square" alt="Vite" />
  <img src="https://img.shields.io/badge/WebGL2-60_fps_on_M2-10382C?style=flat-square" alt="60 fps on Apple M2" />
  <img src="https://img.shields.io/badge/license-MIT-D9A441?style=flat-square" alt="MIT license" />
  <img src="https://img.shields.io/badge/imagery-AI--free-C0603C?style=flat-square" alt="No AI-generated imagery" />
</p>

---

**Meridian Market** is a complete neighbourhood grocer in the browser: **40 × 28 metres** of terrazzo, nine aisles, six checkout lanes, a bakery, café, deli, cheese counter, produce hall and a dusk-lit street outside. Walk it first-person, or just stand in the entrance and listen to the room.

It is one static Three.js scene — **13,600+ instanced facings**, **2,825 shelf tags**, **91 designed signs**, **zero shadow maps**, and a frame budget tuned for a base **Apple M2 with 8 GB** of memory.

## Walk the store

| | |
|---|---|
| <img src="docs/screens/hero.jpg" alt="The entrance concourse" width="100%" /> <br /><sub><b>The entrance</b> — carts, a chalkboard, and the whole store laid out ahead.</sub> | <img src="docs/screens/produce.jpg" alt="The produce hall" width="100%" /> <br /><sub><b>Produce</b> — 6,150 pieces of fruit and vegetables, crated by hand.</sub> |
| <img src="docs/screens/bakery.jpg" alt="The bakery" width="100%" /> <br /><sub><b>Bakery</b> — a two-deep bread wall under an oak slat ceiling.</sub> | <img src="docs/screens/deli.jpg" alt="The deli and cheese counter" width="100%" /> <br /><sub><b>Deli & cheese</b> — prepared salads, cold cuts, and wheels cut to order.</sub> |
| <img src="docs/screens/wine.jpg" alt="The beer and wine wall" width="100%" /> <br /><sub><b>Beer & wine</b> — walnut racks, bottle punts, warm wall light.</sub> | <img src="docs/screens/cafe.jpg" alt="The café" width="100%" /> <br /><sub><b>Café</b> — six tables, an espresso bar, and a menu board.</sub> |
| <img src="docs/screens/checkout.jpg" alt="The checkout lanes" width="100%" /> <br /><sub><b>Checkout</b> — six belt lanes, four self-checkouts, and a Treats merchandiser.</sub> | <img src="docs/screens/dairy.jpg" alt="The dairy wall" width="100%" /> <br /><sub><b>Dairy & frozen</b> — glass-door cases with lit shelves and real product depth.</sub> |
| <img src="docs/screens/entrance.jpg" alt="Looking into the store from the entrance" width="100%" /> <br /><sub><b>The view in</b> — hanging aisle markers, terrazzo, and the run to the back wall.</sub> | <img src="docs/screens/aisles.jpg" alt="The grocery aisles" width="100%" /> <br /><sub><b>The aisles</b> — eight gondola runs, both faces stocked.</sub> |

<img src="docs/screens/exterior.jpg" alt="Meridian Market from the street at dusk" width="100%" />

<p align="center"><sub><b>From the street</b> — the shop glows through the glazing while the walkway holds the last warm light.</sub></p>

## Floor plan

<img src="docs/floorplan.png" alt="Meridian Market floor plan" width="100%" />

<p align="center"><sub>40 × 28 m · 9 aisles · 8 gondolas · 6 lanes · 4 self-checkouts · bakery, café, deli, cheese, produce, dairy, frozen, meat, beer & wine, health & beauty, pharmacy. <a href="docs/floorplan.svg">Vector version</a>.</sub></p>

## Performance

Measured on a base **Apple M2 / 8 GB**, Chrome on macOS, at a 1600 × 900 window. The default preset is **Auto**, which spends resolution on detail and steps down before it ever drops the frame.

| Preset | Internal resolution | Median frame | Result | Draw calls | Triangles |
|---|---|---|---|---|---|
| **Auto** (default) | 1900 × 1068 | 16.7 ms | **60 fps** | 421 | 3.48 M |
| Balanced | 1619 × 910 | 16.7 ms | **60 fps** | 421 | 3.48 M |
| High (captures) | 2400 × 1350 | 21.9 ms | 46 fps | 421 | 3.48 M |

Auto adapts the render scale from 1.0 down to 0.58, then eases off GTAO if the frame still runs long. There are no real-time shadow maps: all shadows are baked, all products are instanced, and all static geometry is merged by material and zone.

## Controls

| | |
|---|---|
| **W A S D** / arrows | Walk |
| **Mouse** | Look |
| **Shift** | Hurry |
| **P** | Photo mode — hide the HUD |
| **I** | Performance stats |
| **Esc** | Pause |

Pointer lock is requested on entry. Sound starts on the first gesture and stays discreet.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # type-check + production bundle
npm run preview    # serve the built app
npm run check      # TypeScript only
npm run bake       # re-bake the 2048 × 1434 floor lightmap
```

Screenshot and review URLs understand a few parameters:

```text
?pose=hero|produce|bakery|deli|checkout|aisles|dairy|cafe|wine|exterior|entrance
&quality=auto|balanced|performance|high
&shot=1        # hide the start screen and HUD
&debug=1       # expose window.__MM
```

## Under the hood

- **Baked floor light.** A custom offline baker (`tools/bake-floor.ts`) shares the runtime layout coordinates, casts shadow rays from every texel, and writes a 2048 × 1434 lightmap. The floor shader samples it in `onBeforeCompile`, so aisle pools and shelf contact shadows cost nothing per frame.
- **One scene, few calls.** Products are instanced from six 2048 × 2048 label atlases; shelving, casing, produce and fittings are batched by material. A full run is around 430 draw calls and 3.5 M triangles, including the GTAO prepass.
- **A deliberately small post stack.** Half-resolution GTAO, a restrained bloom, SMAA, ACES tone mapping and a filmic grade. The view is rendered through an `EffectComposer` and paced with a wall-clock rAF median — never CPU render time.
- **Static reflections.** One PMREM environment probe captured at eye height supplies the metals, glass and polished floors. No per-frame cube captures.
- **Procedural everything else.** Packaging, shelf tags, signs, chalkboards, the floor plan, room tone, footsteps and door sounds are generated in the repo. No AI imagery, no sampled audio.
- **Art direction.** Forest, cream, terracotta, ochre, oak and walnut; Fraunces for display and Inter for information. The full brief and locked floor plan live in [`DESIGN.md`](DESIGN.md).

## Project layout

```text
src/
  main.ts              renderer, composer, adaptive loop
  world/               shell, ceiling, shelving, products, produce,
                       cases, front of house, signage, materials, layout
  player/              first-person controller + collision
  post/                filmic grade
  audio/               procedural Web Audio ambience
  ui/                  start screen, HUD, quality and stats
tools/                 floor-plan drawing, floor bake, atlases, textures
public/                CC0 maps, products, signs, brand, fonts, bake
docs/                  screenshots and floor plan
```

## Credits

Textures are CC0 from Poly Haven and ambientCG; both typefaces are under the SIL Open Font License. The full attribution table is in [`CREDITS.md`](CREDITS.md). The code is [MIT licensed](LICENSE); the generated artwork and baked assets are free to reuse with the project.
