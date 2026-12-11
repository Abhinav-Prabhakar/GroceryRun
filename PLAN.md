# GroceryRun — The Shopping Optimizer

> **Route the list, not the aisles.**
>
> GroceryRun turns a grocery list into a calm, hands-free run through a known
> store: the right order, the right bags, the right moment to grab the heavy
> thing, and a route that can change its mind when the store does.

**Status:** product & engineering plan · December 2026  
**Reference stores:** Meridian Market, the 40 × 28 m demo in this repository,
and Lakeview Grocers, a 24 × 18 m two-level demo authored in Store Studio  
**Next input:** real floor plans and planograms from partner stores

---

## Build status — December 2026

The demo now runs the full solo loop and a live group room on either demo
store, plus Studio authoring for new ones:

- **Planner** at `/` — list, item resolution, route profiles, bag plan, 2D map,
  phase cards, a 3D run deck that carries the shop itself, skip/swap/move/
  re-anchor, recap.
- **Hands-free** — push-to-talk on by default (voice guidance and the mic can
  each be switched off), voice confirmations, “where am I?”, one instruction at
  a time.
- **PWA** — installable shell, offline cache, manifest, icons, service worker.
- **Two levels** — a 15.8 × 5.9 m mezzanine over the rear-east, reached by a
  switchback stair or an adjacent lift; level-aware routes, maps, directions,
  replanning and group estimates, with a step-free (lift-only) mode.
- **Group** — a min-max split with shopper profiles, a live room, per-shopper
  progress, list handoff by room code, stop handoffs and item claims, live
  re-splits after a delay, and leaving the room without losing a line. Backed by
  a Cloudflare Durable Object; with no server configured the same room syncs
  across browser tabs. See `services/sync/`.
- **3D twin** at `/twin.html` — a guided walk from the entrance: the route is a
  ribbon on the floor, the camera follows it, and a live minimap tracks the
  floor plan, level and progress. Opened around the plan as a run deck: the
  camera stands at your live position after a replan, the compact card handles
  the current stop, and the full planner stays one tap away. Meridian keeps its
  photo-real twin; any other published store is modelled from its own bundle at
  `/twin.html?store=<id>` — walls, fixtures, zones, route, stairs and lift — so
  an authored floor is never a two-dimensional dead end.
- **Store Studio** at `/studio.html` — trace a floor plan or start from a blank
  floor, place fixtures, zones, stops, checkouts, stairs and a lift, map every
  category to a shelf, validate reachability, preview a real route, then
  publish to the planner. Versioned bundles import and export; stores live in
  this browser.
- **Two stores** — Meridian Market, generated from the 3D twin's layout, and
  Lakeview Grocers, a 24 × 18 m two-level demo authored in Studio. The planner
  switches stores and draws a 2D plan for any non-Meridian bundle.

Still deliberately demo-shaped: Meridian and Lakeview are authored demo data,
not captured markets; inventory is mock; and two shoppers claiming at the same
instant settle by route revision. The next gate is a captured real two-floor
store (`STORE-CAPTURE.md`) to replace the demo geometry.

---

## 1. The product in one screen

GroceryRun is a mobile-first shopping companion for a store whose layout and
item placement are known. You give it a list; it gives you a route, a bagging
plan, and a voice in your ear.

It is one continuous loop:

```text
list → item resolution → route + bag plan → shop → confirm / skip / replan → checkout
```

The promise is not “the shortest path.” It is **the least regretful run**:

- heavy things picked before your back notices, but not before they are useful;
- frozen things clustered near the end, without a mad dash;
- delicate things kept on top, without a second lap;
- service counters timed, not guessed;
- two shoppers finishing at the same time, not one waiting at the door;
- a route that explains itself and can be changed with one word.

### The hero scenario

> Saturday, 6:12 pm. A family of three has 31 items and one cart.
>
> GroceryRun splits the list by zone, pace and carrying capacity. Alex gets the
> cart, the cold case and the bulky pantry goods. Sam gets produce, pharmacy and
> the deli ticket. The group map shows two coloured ribbons converging on lane 3
> at 6:41.
>
> Alex’s phone: *“Freezer next. Two stops. First: peas, then the ice cream.”*
> A scan of the shelf tag confirms the peas. The next instruction waits until
> Alex says **“got it.”**
>
> Halfway down aisle 6, Alex says **“skip the oats.”** The remainder redraws;
> only the changed leg moves. *“Oats skipped. One extra stop in aisle 4 for the
> granola you prefer.”*

### What this is not

- not a store map with pins on it;
- not a promise of indoor GPS precision;
- not a live-inventory product on day one;
- not a hard-coded “frozen must be last” rule;
- not a replacement for store staff or a store’s own app.

The first releases are deliberately **local-first and store-first**: one known
store, one list, one excellent run. Multi-store ingestion, live inventory and
group sync come after the single-player loop feels inevitable.

---

## 2. Product principles

1. **Feet first, eyes second, hands free.**
   The primary interface is audio. The screen is a quiet backup for confirmation,
   maps and accessibility.

2. **Soft constraints, explainable trade-offs.**
   Heavy, frozen and fragile are costs, not commands. The app should be able to
   say: *“This saves 90 m but adds four minutes of carrying the water.”*

3. **Chunk the trip, don’t read the list.**
   The route is presented as 4–6 memorable phases, not thirty stops.

4. **Confidence over precision.**
   Shelf placement, stock and position are beliefs. Show confidence, recover
   gracefully, and ask when the belief is weak.

5. **Local-first, privacy by default.**
   The list, route and voice processing work on the device. Location history is
   never required for a solo run.

6. **Calm is a feature.**
   No racing timers, no streak guilt, no instruction queue. One prompt at a
   time. Quiet motion. Discreet sound.

---

## 3. The core journeys

### 3.1 Solo, one list

1. Pick **Meridian Market** (the demo) or a saved store.
2. Paste, speak or photograph a list. Quantities and ambiguous items are
   resolved in a short confirmation sheet.
3. See the plan: map, phase cards, predicted time, cart/basket callout, bag plan.
4. Start. The phone says: *“Produce. Three stops. First: onions, garlic,
   cilantro.”*
5. Confirm each stop by voice, tap or shelf-tag scan. The next instruction is
   only spoken after confirmation.
6. At checkout, pay and leave. The recap shows the walk, the bags and the time
   saved against a naive list order.

### 3.2 The mid-trip change

- **Out of stock** → tap/voice “skip”; the remainder is re-solved from the
  current stop without replaying the whole trip.
- **Substitute** → nearby alternatives in the same category, ranked by
  preference and detour. Accepting one may add a shelf stop and changes the bag
  plan.
- **Moved item** → “not here” → scan the shelf tag or choose the new aisle.
  The app records a report and reroutes. Repeated reports raise placement
  confidence; one report never silently overwrites the store.
- **Drifted off route** → the app detects the deviation, offers **“Where am I?”**
  and re-anchors from a shelf tag, aisle sign or a one-tap zone picker.

### 3.3 Multi-shopper

1. Create a group, share a code. Everyone joins without an account.
2. Declare roles and limits: cart/basket, pace, stairs or lift, maximum carry,
   sensory needs, favourite departments and favourite items/brands.
3. The list is partitioned and two to four routes are generated with a shared
   rendezvous at checkout.
4. Live group strip: each shopper’s next stop, ETA and status. One shopper can
   take a shared cold item for the group; the app marks it claimed.
5. The group reconverges at a chosen lane at a predicted time. Checkout waits
   and bagging are included in the estimate.

### 3.4 First real store

1. A store manager or field mapper uploads a floor plan or traces one in the
   Store Studio.
2. Shelves, walkable space, doors, one-way gates, lifts, counters and checkouts
   become a versioned store bundle.
3. A planogram or category map links products to shelf faces and bays.
4. The app validates the graph, previews sample routes, and publishes.
5. Shoppers can report drift; reports become proposed patches with confidence,
   not immediate edits.

---

## 4. Experience design

### 4.1 The visual idea: cartography, not a dashboard

The store map is the hero. It should feel like a beautifully printed floor plan
that happens to be alive.

- **Palette:** Meridian forest `#10382C`, cream `#F3EEE3`, terracotta
  `#C0603C`, ochre `#D9A441`, oak and walnut. Planning mode is evening editorial
  (deep forest, cream paper); Shop mode is daylight utility (cream canvas, ink
  text, larger type, higher contrast) for readability under supermarket
  lighting.
- **Type:** Fraunces for place names and moments; Inter for instructions,
  quantities and labels.
- **Route:** a warm ochre ribbon with numbered wax-seal pucks. Visited stops
  fade to ink; the next stop pulses once, then rests. Frozen and cold stops get a
  fine frost-blue ring; fragile stops get a dotted outline.
- **Zones:** soft tinted fields with department names set like map labels, not
  like dashboard cards.
- **The 3D floor is the run:** the plan opens around the twin, not the other way
  round. A compact deck sits on the scene — start, the current stop, mark found,
  swap, skip, where am I, finish — so the shopper never leaves the aisle for a
  planner page. A live replan stands the camera at the shopper's anchor; at the
  till it stands at the checkout. The full planner, Studio and group pages stay
  full pages because they are decisions, not errands. It starts at the route the
  solver built, painted as a warm ochre ribbon on the terrazzo, with a live
  floor-plan minimap, level switch and progress rail. Authored stores get the
  same run built from their bundle in the Meridian material and lighting system.
  It is the demo moment and the spatial sanity check — now the default place to
  shop.

### 4.2 Screens

| Screen | The one job | Signature detail |
|---|---|---|
| **Home** | Choose a store or resume a run | Live store card, saved lists, one-tap demo |
| **List** | Get the list in, resolve ambiguity | Voice, paste, receipt scan; chips for qty and swaps |
| **Plan reveal** | Make the route feel inevitable | Route draws itself; phases stack; “why this order” sheet |
| **Shop** | One instruction at a time | 3D run deck on the floor; giant next action, zooming mini-map, voice gating |
| **Bag / cart** | Tell me what to carry and where it goes | Layer diagram, cold-bag cluster, “grab a cart now” callout |
| **Counter** | Handle waiting and service items | Ticket state, queue estimate, “order ahead” slot |
| **Checkout** | Close the loop | Lane, bag summary, group rendezvous |
| **Recap** | Prove the value | Replay, metres, turns avoided, time saved, reusable list |
| **Group** | Keep everyone in sync | Two-to-four route ribbons, ETA strip, claim states |
| **Store Studio** | Turn a plan into a store | Trace, snap, validate, preview, publish |

### 4.3 Plan reveal

The plan is not a list of stops with numbers. It is a small story:

```text
1  Produce        3 stops · 4 min
2  Bakery         1 stop  · 2 min   (sourdough is ready at 6:24)
3  Pantry + cold  5 stops · 7 min
4  Deli counter   1 stop  · 5 min   (ticket 42)
5  Checkout       lane 3 · 3 min
```

Each phase card expands to the items inside. “Why this order?” shows the
trade-offs in plain language: **+90 m**, **−4 min carrying**, **2 fewer
reversals**, **cold items within 18 min**. A “Quickest / Gentlest / Best bagging”
switch re-solves and animates only the changed remainder.

### 4.4 The readout grammar

The voice and the card use the same three-level grammar:

```text
PHASE   → “Produce. Three stops.”
STOP    → “Next: onions, garlic, cilantro.”
ITEM    → “Two brown onions, left side, middle shelf.”
```

Rules:

- Never read more than one stop ahead.
- Never queue the next prompt before the current item is confirmed or sensed.
- Announce a phase boundary and its reason: *“Produce done. Dairy next — four
  items, one cold bag.”*
- Offer a pause at each boundary. The shopper can say “pause”, “repeat”,
  “slower”, “skip”, “where am I”, “what’s left”.
- Text always mirrors audio. Nothing is audio-only.

### 4.5 Shop mode anatomy

One-handed, glanceable, audio-led:

```text
┌────────────────────────────────┐
│  PRODUCE              phase 1/5 │
│                                 │
│  NEXT STOP                      │
│  Onions · Garlic · Cilantro     │
│  Aisle 2 · left side            │
│                                 │
│  [        GOT IT        ]       │
│      skip   ·   where am I      │
│                                 │
│  map: ochre ribbon → puck 2     │
│  voice: “Two brown onions,      │
│          left side, middle.”    │
└────────────────────────────────┘
```

### 4.5.1 The run deck (3D-first)

The 3D view is the shop. Opening the plan opens the twin around it, and a compact
deck replaces the page chrome for the length of the run:

- **Plan:** time, metres, stop count, the bag call, Start shopping, Full plan and
  Split with friends. The route rail and minimap are already on the floor behind
  the card.
- **Before the first aisle:** which wheels to take and where; one tap to begin.
- **At a stop:** progress, the stop name, walking direction, the items with a
  found toggle, Swap and Skip. Done here re-solves the remainder from the spot
  where the shopper is standing.
- **Lost:** Where am I? opens the re-anchor sheet against the nearest signage
  while the camera stays put.
- **Checkout:** a zero-stop route keeps the rail and map honest, the card becomes
  lane / queue / wheels / bags, the camera stands at the till, and Finish lands
  on the recap.
- On phones the deck is a bottom sheet above the route rail; the floor plan hides
  so the aisle keeps the screen, and controls hold 44 px touch targets.
- The full planner is always one tap away for decisions the deck should not
  carry: profiles, phases, the whole list and the bag cross-section.

### 4.6 Bagging and cart co-design

This is a first-class product surface, not a footnote.

- Estimate volume and weight from item dimensions and quantities.
- Store-configurable capacities (starting assumption: cart 90 L / 25 kg,
  basket 20 L / 10 kg). The plan names the exact number: **“Take one cart, two
  baskets and two cold bags”**, and if a basket overflows mid-trip, routes via
  the stack.
- Plan bag layers: heavy/boxy base, ambient middle, cold clustered in an
  insulated bag, soft/squishable top, chemicals separated.
- Show the bag plan as a simple cross-section and as discreet audio prompts:
  *“Water in the bottom of bag one. Tomatoes on top.”*

```text
CART / BAG CROSS-SECTION

  cold bag        bag 1                 bag 2
  ─────────       ─────────             ─────────
  ice cream       bread                 eggs
  milk            tomatoes              grapes
  yogurt          crisps                herbs
  cheese          pasta                 cake box
  ─────────       ─────────             ─────────
  cold pack       water (bottom)        soft top layer
```
- Choosing a “bag-first” profile makes the solver prefer heavy early; choosing
  “back-friendly” moves heavy later and accepts repacking at checkout.
- The route and the pack plan are allowed to disagree; the app tells you when a
  repack is the honest answer.

### 4.7 Sound and motion

- **Earcons:** three only — confirm (single soft wood tap), replan (two-note
  rise), attention (low chime). No loops, no reward jingles.
- **TTS:** on-device voices first. Speed, verbosity and language are user
  settings. Numbers read naturally (“two”, not “2.0”).
- **Haptics:** a short tap on confirmation, a double pulse when the route
  changes, nothing else.
- **Motion:** route draw 500 ms, phase stack 220 ms, replan only the affected
  legs. Reduced-motion mode replaces all of it with instant, quiet states.
- **No ambient music in shop mode.** The store already has a soundscape; the app
  should not compete with it.

### 4.8 Accessibility and sensory needs

- WCAG 2.2 AA minimum; 48 px targets; one-handed reach for the next action.
- Screen-reader labels for every map stop; text transcript of every voice
  prompt.
- Route encodings use numbers and textures as well as colour.
- Reduced motion, high contrast, large type, and a low-stimulation mode with no
  animation, no haptics and a slower voice.
- Sensory profile: avoid bright, loud or crowded zones when asked; treat
  “must avoid” items as hard constraints, everything else as weighted.
- Fallback for every input: voice, tap, scan, or manual zone.

---

## 5. System architecture

```mermaid
flowchart LR
  U[Phone / desktop] --> WEB[GroceryRun PWA]
  WEB --> STATE[Trip state machine]
  WEB --> MAP[2D map + cards]
  WEB --> TWIN[Meridian 3D twin]
  WEB --> VOICE[Voice director]
  STATE --> ENGINE[Route engine worker]
  ENGINE --> GRAPH[Nav graph + stops]
  ENGINE --> SOLVER[Cost model + solver]
  ENGINE --> BAGS[Bag / cart planner]
  VOICE --> STT[Speech recognition]
  VOICE --> TTS[Speech synthesis + earcons]
  WEB --> BUNDLE[Versioned store bundle]
  BUNDLE --> GRAPH
  STATE --> REPORTS[Placement reports]
  REPORTS --> SYNC[Optional sync service]
  GROUP[Group session] --> SYNC
  SYNC --> WEB
```

### 5.1 Stack decisions

| Layer | Choice | Why |
|---|---|---|
| App shell | React + TypeScript + Vite | Complex, stateful surfaces; existing Vite toolchain |
| Styling | Custom CSS tokens, no component kit | The design is bespoke; avoid fighting a library |
| 2D map | Canvas + SVG overlay | Hundreds of stops without layout thrash |
| 3D twin | Three.js, existing Meridian scene | Photo-real floor, now the default run deck |
| Solver | Pure TypeScript in a Web Worker | Offline, private, responsive |
| State | Typed finite state machine + small store | Voice gating and replans are state transitions |
| Storage | IndexedDB | Saved lists, store bundles, trip recovery |
| Voice | Web Speech API + adapter | Free, local where available; native later |
| Sync (group) | Cloudflare Durable Objects + WebSocket | Tiny stateful rooms, reconnects, no heavy backend |
| Validation | Zod + JSON Schema | Store bundles authored by tools and humans |
| Tests | Vitest + Playwright + route simulations | Engine correctness and real UI flows |

### 5.2 Repository shape

```text
apps/web/
  src/app/          screens, routes, session UI
  src/twin/         current Meridian world, player, post, route overlay
  src/map/          2D floor plan, route ribbon, labels
  src/voice/        prompt director, speech adapters, earcons
  src/trip/         live state machine, replan orchestration
packages/engine/    graph, costs, solver, bag planner (no DOM)
packages/store/     schema, compiler, Meridian bundle, placements
packages/ui/        tokens, primitives, map cards
packages/testing/   scenario generator, simulated shoppers
tools/studio/       floor-plan authoring + import
services/sync/      group rooms, presence, route state
```

The current repo is the seed of `apps/web`. Phase 0 moves `src/world` and the
existing entrance experience into `src/twin` behind a route, without changing
the visuals or the 60 fps budget.

### 5.3 Local-first, sync when needed

- **Solo mode** is fully static. The route engine, store bundle and voice all
  run on the device; GitHub Pages can host the demo exactly as today.
- **Group mode** uses a small room service for presence, item claims and
  replans. The solver still runs on each device; the server only orders events
  and broadcasts diffs.
- **Store content** is versioned JSON. The app downloads a bundle once and
  caches it; a new version invalidates only the graph, not the user’s list.
- **Reports** are queued locally and batched. A report is a suggestion with
  evidence, not an automatic map edit.

### 5.4 Budgets

| Surface | Budget |
|---|---|
| First route, 30 items, one floor | < 300 ms p95 on an M2 / recent phone |
| Mid-trip replan | < 250 ms p95, changed legs only |
| 2D map interaction | 60 fps, no layout jank |
| 3D twin overlay | 60 fps on the existing M2 target |
| Offline start | Full list + route available from cache |
| Voice prompt latency | < 700 ms after confirmation |
| Bundle size | Engine + app shell < 250 kB gzip before twin chunk |

---

## 6. Store model and floor-plan compiler

### 6.1 One schema for every store

The schema is in metres, `x` east, `z` north, `y` level, matching the Meridian
coordinates. It describes geometry, not UI.

```ts
type Store = {
  id: string;
  name: string;
  version: string;
  floors: Floor[];
  entrances: NodeRef[];
  checkouts: Checkout[];
  updatedAt: string;
};

type Floor = {
  level: number;
  name: string;
  outline: Polygon;
  walkable: Polygon[];        // may be several islands
  fixtures: Fixture[];       // shelves, cases, counters, tables
  zones: Zone[];             // produce, dairy, checkout...
  portals: Portal[];         // doors, lifts, stairs, one-way gates
};

type Fixture = {
  id: string;
  kind: 'gondola' | 'wall-case' | 'service-counter' | 'table' | 'rack';
  polygon: Polygon;
  faces: ShelfFace[];
};

type ShelfFace = {
  id: string;
  a: Vec2;
  b: Vec2;
  side: 'left' | 'right';
  bays: Bay[];
};

type Placement = {
  sku: string;
  bayId: string;
  level: number;
  slot: number;
  confidence: number;         // 0–1
  source: 'planogram' | 'manager' | 'report' | 'inferred';
  updatedAt: string;
};
```

The schema also carries `Zone.sensory` (`noise`, `light`, `crowd`), portal costs,
lift capacity and counter service windows.

### 6.2 Compiler pipeline

```text
input (SVG / PDF / traced raster / authored JSON)
  → scale calibration
  → outline + walls + fixtures
  → walkable region (erode by shopper radius)
  → nav grid (0.2 m) + portal graph
  → shelf faces → bay approach points
  → zone polygons → phase labels
  → validation (connectivity, one-way, accessible route)
  → versioned store bundle + nav graph
```

Key decisions:

- **Hybrid navigation.** A coarse zone/portal graph for long routes; a fine grid
  inside each zone for shelf-edge precision. A* runs on both, with turn costs in
  the state so a U-turn is never free.
- **Stops are shelf faces, not products.** Ten items on one face are one stop.
  Each stop has an approach point, facing direction, dwell time and handling
  profile.
- **Multi-floor.** Lift and stair portals are edges with wait, capacity and
  accessibility costs. A route can be forced to avoid stairs without making the
  graph disconnected. Meridian exercises this end to end: a 15.8 × 5.9 m
  mezzanine over the rear-east, a switchback stair and an adjacent lift, with
  level-aware routing, maps, directions and group estimates. A captured real
  two-floor store replaces the demo mezzanine; the geometry is already 1:1.
- **One-way flow.** Directed edges for entrance gates, checkout lanes and any
  marked one-way aisle. The compiler validates that every shelf is reachable
  from the entrance and can reach a checkout.
- **Validation is a product feature.** The Store Studio shows orphan shelves,
  unreachable counters, missing one-way exits and placement coverage before a
  store can publish.

### 6.3 The Meridian bundle

The demo already has the ingredients: `STORE`, `GONDOLA`, `AISLE_CENTRES`,
`DEPARTMENTS`, `buildObstacles()`, checkout lanes and deterministic product
generation. Phase 1 instruments the product builder to emit `Placement` records
and compiles a `meridian.store.json` from those coordinates.

That makes Meridian the **first real store** in the app, not a special case. The
same bundle powers the 2D map, the 3D route ribbon, the voice prompts and the
tests.

### 6.4 Real floor plans

Real plans arrive in three qualities. The plan meets each where it is:

1. **Structured** — CAD/vector plans with walls and shelves.
   Semi-automatic extraction, human confirmation.
2. **Semi-structured** — a clean PDF or image with labels.
   Upload, set scale, trace shelves and walkable space over the image.
3. **A photo of a printed plan** — a manager uploads, traces, corrects.
   The authoring tool is the product; automation is an accelerator, not a
   promise.

The Store Studio is a keyboard-and-touch canvas: import, calibrate, snap walls,
paint walkable area, place portals, draw zones, import planogram CSV, preview
sample routes, publish. Target: **under two hours to onboard a simple store**.

The phone-first capture protocol is in [`STORE-CAPTURE.md`](STORE-CAPTURE.md):
entrance, evacuation map, a narrated walk of every floor, shelf-edge photos,
three measured distances, and the lift/stair/escalator journey. That is enough
for a first bundle; planogram and live stock come later.

### 6.5 Placements, confidence and drift

- `confidence` starts from source: planogram 0.95, manager 0.9, inferred 0.7.
- Item reports add evidence; three consistent reports (or one manager
  confirmation) update the placement.
- Low-confidence placements route to the **bay**, not a precise slot, and say so:
  *“Look for the granola on the cereal face; it may have moved.”*
- Out-of-stock reports decay confidence for a SKU but never delete it. The
  substitute flow is the escape hatch.

---

## 7. The optimization engine

### 7.1 Graph and stops

1. Compile the store into a directed nav graph.
2. Generate one approach node per shelf face and one service node per counter.
3. Snap each list item to a placement, then to a stop.
4. Collapse items on the same stop.
5. Precompute shortest paths between all stop pairs, including turn state at the
   start and end of each path.

For a 40 × 28 m store this is a few thousand grid nodes and a few hundred stops.
Precomputation is cheap and cached with the store version.

### 7.2 The cost model

Every term is expressed in **equivalent seconds** so it can be explained and
tuned.

```text
J(route) =
    travel time
  + portal / lift / queue time
  + turn and direction-reversal penalty
  + sensory / crowd penalty
  + carrying penalty        (weight × time since pickup)
  + cold penalty            (time outside the safe window)
  + fragile penalty         (time in the cart, stacking risk)
  + bag-order inversion     (soft before heavy, cold split, chemicals)
  + service-counter wait
  + checkout wait
  + route-churn penalty     (only during replans)
```

Important properties:

- **No hard “last” ordering.** Safety-critical constraints (allergies, weight
  limits, accessibility) are hard; heavy, fragile and frozen are weighted costs.
- **Heavy is two-sided.** Carrying it early costs effort; packing it early is
  good for the bag base. The two terms compete, and the profile decides the
  balance.
- **Frozen is time-dependent.** The penalty grows after the safe window, so a
  freezer passed early can still be the right stop if the rest of the route is
  short, or if the shopper has an insulated bag.
- **Fragile is sequence-and-neighbour-dependent.** It prefers late pickup and
  penalises being placed under heavy items in the same bag.
- **Direction reversals are priced separately from metres.** A 180° turn back
  down an aisle costs more than the same metres spent continuing forward.
- **Service counters are nodes with time windows.** A deli ticket has a wait and
  a pickup window; the solver decides whether to start the order early and come
  back, or arrive when it is ready.
- **Longer can be better.** If a 6 kg pack of water sits on the route at minute
  four, the solver may still defer it and walk an extra 40 m later. The carrying
  cost and the bag-base benefit are weighed against the detour, and the “why”
  sheet states the trade: *“+40 m, −9 min carrying.”*

### 7.3 Bag and cart planner

The bag planner runs alongside the route, not after it:

1. Estimate total volume and weight; decide cart vs baskets and how many bags.
2. Assign items to bag roles: heavy base, ambient middle, cold bag(s), fragile
   top, chemicals separate.
3. Add pick-order preferences: heavy/boxy early, cold clustered, soft later.
4. Detect conflicts (a soft item picked before a heavy one, a frozen item with a
   long gap) and either reorder locally or schedule a repack at checkout.
5. Emit human instructions: *“Two cold bags. Water in the bottom of bag one.”*

The plan distinguishes **pick order** from **pack order**. It never pretends a
cart is a stack of bags. If the route demands a late heavy item, it says so:
*“The water is last — put it in the bottom and move the bread to bag two.”*

### 7.4 Solvers

| List size | Method | Target |
|---|---|---|
| ≤ 14 stops | Exact DP baseline for distance-only checks; beam search for the full cost | Reference correctness |
| 15–40 stops | Beam search seeded by zone order + nearest neighbour, then LNS / 2-opt / Or-opt over the full state | < 250 ms p95 in a worker |
| 40+ stops / multi-agent | Server-assisted OR-Tools or a custom LNS | < 2 s p95, still explainable |

The production solver evaluates **complete routes**, because frozen, fragile,
turn and bag costs are path- and time-dependent. It uses:

- a bitset of visited stops (up to 64) and a current heading;
- beam pruning by a lower bound (remaining shortest paths + unavoidable dwell);
- dominance checks on `(visited, lastStop, heading, timeBucket)` where safe;
- seeded determinism so the demo and tests are reproducible;
- three alternative routes generated by varying weights, not by rerunning with
  random seeds.

The engine returns a **cost breakdown**, not just a route. That is what powers
“why this order?” and the route comparison sheet.

### 7.5 Multi-shopper VRP

Objective:

```text
minimise   λmax · max(finish time)
         + λsum · sum(finish time)
         + λbalance · (max − min finish time)
         + handling / preference penalties
```

Constraints:

- each item assigned exactly once;
- each shopper’s carrying capacity and bag/vehicle type;
- heavy/fragile items only to a shopper who has the cart (hard if declared);
- accessible-only portals for shoppers who need them;
- service-counter items claimed by one shopper to avoid duplicate queues;
- shared rendezvous at a checkout lane and time window.

Method: cluster by zone, seed with a savings heuristic, then large-neighbourhood
search over relocate/swap/eject moves. The solver reports **why** a split was
chosen: *“Sam takes produce because it is 2 minutes closer from her entrance;
Alex takes the cold case because only the cart has an insulated bag.”*

### 7.6 Live replanning

Trip state:

```text
planning → ready → atStop → awaitingConfirmation
        → confirmed | skipped | substituted | reanchored
        → ... → checkout → done
```

Replan triggers:

- item confirmed/skipped/substituted;
- a counter ticket becomes ready;
- a shopper signals a delay;
- a placement report changes the target;
- position belief drifts beyond a threshold;
- the user asks for a different profile (“make it gentler”).

Replan invariants:

- freeze everything already picked;
- start from the current node or corrected position;
- keep the next one or two stops stable unless the change is large;
- animate only the changed legs;
- speak a two-line summary, then wait.

A **route-churn penalty** in the objective makes the solver prefer a slightly
longer route that does not reshuffle the shopper’s mental model.

---

## 8. Voice and hands-free

### 8.1 Prompt director

The prompt director is a state machine, not a text-to-speech queue.

```text
idle → phaseIntro → stopPrompt → listen
     → confirm | skip | substitute | repeat | whereAmI | pause
     → next stop (only after confirm)
```

Rules:

- one instruction in flight; never overlap TTS;
- barge-in always available (“stop”, “repeat”, “skip”);
- if no confirmation after a gentle repeat, show a large tap target and wait;
- auto-advance only from an explicit scan/voice/tap, never from dead reckoning;
- at a phase boundary, offer a natural pause.

### 8.2 Confirmation sources

1. Voice: “got it”, “yes”, “done”.
2. Tap: the giant primary button.
3. Scan: shelf-tag barcode, product barcode, or aisle sign QR.
4. Future: weight/NFC shelf sensing where a store supports it.

### 8.3 “Where am I?”

Position is a belief with an uncertainty circle. It comes from the last
confirmed stop, optional step/motion dead reckoning, and map matching. It is
never assumed to be perfect.

When the belief is weak or the shopper drifts:

- show “I think you’re near Aisle 5” with **Yes / Not here / Scan a sign**;
- scanning a shelf tag (barcode) or aisle sign (QR/OCR) resolves the position by
  lookup;
- a one-tap zone picker is the fallback;
- the route restarts from the corrected position, not from the last planned
  stop.

No camera is required for the rest of the app. The scanner is an optional,
high-confidence anchor, not a gate.

### 8.4 Voice privacy

- Push-to-talk is the default. Always-listening is an explicit opt-in mode.
- On-device recognition where the browser supports it; otherwise a clearly
  labelled cloud fallback.
- No raw audio stored by default. Transcripts stay on-device unless the user
  exports a trip.
- A visible mic state at all times, and a one-tap mute.

---

## 9. Data, testing and evaluation

### 9.1 Data model for a trip

A trip record contains the resolved list, store version, route, cost breakdown,
confirmations, skips, reports, completion time and bag plan. It is the unit of
debugging, evaluation and replay.

### 9.2 Scenario suite

At minimum:

- 1 shopper, 8 items, one floor;
- 1 shopper, 30 items, mixed frozen/fragile/heavy;
- service-counter-heavy list (deli, bakery, pharmacy);
- one-way entrance/exit and a checkout loop;
- multi-floor with stairs and a lift;
- out-of-stock mid-trip;
- moved item mid-trip;
- two, three and four shoppers with different paces and capabilities;
- sensory-avoidance profile;
- voice-off / screen-only;
- offline start, reconnect mid-trip.

The suite runs against Meridian plus synthetic store variants, so the engine is
not tuned to one floor plan.

### 9.3 Metrics

| Area | Metric | Target |
|---|---|---|
| Route quality | Walked metres vs list-order baseline | ≥ 12% lower median |
| Route quality | Direction reversals vs nearest-neighbour | ≥ 25% fewer |
| Route quality | Bag-order inversions | ≥ 30% fewer |
| Handling | Frozen items within safe window | 100% in scenario tests |
| Live | Replan latency | < 250 ms p95 |
| Multi-shopper | Finish-time spread | ≤ 12% of longest route |
| Voice | Confirmations completed without touch | ≥ 80% in pilot |
| Voice | Instruction repetition rate | < 1.2 per trip |
| UX | Time to first route | < 45 s for a saved list |
| Reliability | Crash-free trips | > 99.5% |
| Accessibility | WCAG 2.2 AA + screen-reader pass | Blocking gate |

Baselines: list order, zone order, nearest neighbour, distance-only TSP. The app
should beat all of them on the blended objective, not just on metres.

### 9.4 Field pilot

After Phase 8, run 10–20 real shoppers through Meridian or a partner store:
instrumented trips, predicted-vs-actual time, voice success, drift/re-anchor
events and a short interview. The pilot decides whether the product’s claim is
“shorter” or “calmer” — ideally both.

---

## 10. Requirement coverage

| Requirement | Mechanism | Phase |
|---|---|---|
| Soft heavy / delicate / frozen ordering | Weighted handling costs, no hard “last” rule | 3 |
| One-way flow, entry and exit | Directed portals and checkout edges | 1 |
| Cart / basket count and timing | Volume + weight prediction, cart-acquisition stop | 3 |
| Users report changed locations | Placement confidence, reports, reroute | 5 |
| Bagging co-design | Pick vs pack plan, bag layers, cold clustering | 3 |
| Service-counter items | Ticket nodes, wait windows, grouped orders | 3 |
| Dynamic mid-trip rerouting | Frozen history, remainder re-solve, route stability | 5 |
| Multi-shopper VRP | Min-max split, capabilities, rendezvous | 6 |
| Zone-chunked readouts | 4–6 phase cards, one stop at a time | 4 |
| Direction-reversal penalty | Heading state + turn cost, separate from metres | 2 |
| Voice-first pacing | Prompt director, confirmation gating, barge-in | 5 |
| “Where am I?” re-anchor | Shelf-tag/sign scan, map matching, zone fallback | 5 |
| Real supermarket floor plans | Store Studio, compiler, validation, versions | 7 |
| Audio + textual cards | Mirrored card stack and speech, not audio-only | 4–5 |
| Sensory / pace / stairs preferences | Shopper profile, portal and zone costs | 6 |
| Favourites and brand preferences | SKU preference bonus and shopper matching | 6 |

## 11. Phases

The phases are **gates**, not a waterfall. Each ends with a demo that can be
shown, not a status report. Estimates assume one senior engineer plus design
support; many can run in parallel.

| Phase | Outcome | Indicative |
|---|---|---|
| 0 | Product definition, scaffold, design language | 1 week |
| 1 | Meridian becomes a compiled store with a nav graph | 2 weeks |
| 2 | Solo route optimizer + list resolution + map | 2.5 weeks |
| 3 | Handling, bagging and cart intelligence | 2 weeks |
| 4 | Plan reveal and end-to-end tap-first shop mode | 2.5 weeks |
| 5 | Voice-first + live replanning + re-anchor | 3 weeks |
| 5.5 | Lifts, stairs and level-aware routing | 1.5 weeks |
| 6 | Multi-shopper VRP and group sync | 3 weeks |
| 7 | Store Studio + real floor-plan ingestion | 3.5 weeks |
| 8 | Hardening, accessibility, pilot, launch | 2 weeks |

**~21–22 working weeks to a pilot**, with a demo at the end of every phase.

### Phase 0 — Ground truth

**Goal:** agree on the product and remove architectural ambiguity.

- Lock the MVP: one store, one list, solo, tap + voice, one floor.
- Define the store bundle schema, the trip state machine and the design tokens.
- Clickable prototype of list → plan → shop → recap.
- Move the existing Meridian scene behind a `/twin` route, unchanged visually.
- Set performance and accessibility budgets.

**Demo:** the prototype on a phone, plus the current store still running.
**Exit:** five flows tested with three people; schema reviewed; no open stack
questions blocking Phase 1.

### Phase 1 — The compiled store

**Goal:** Meridian becomes data, not a hard-coded demo.

- Instrument product generation to emit placements.
- Generate `meridian.store.json`, the nav grid, stop approaches and the 2D map.
- Add a debug overlay: clickable stops, path preview, reachability heatmap.
- Add the 3D route ribbon to the existing scene.
- Validate doors, checkout lanes, one-way edges and shelf clearance.

**Demo:** click two shelves in the 3D store and see the walking path; open the
same route on the 2D map.
**Exit:** no collision/one-way failures; 100% of catalog categories resolve to a
shelf face; overlay holds 60 fps.

### Phase 2 — The first real route

**Goal:** a list becomes a route that is better than a human’s list order.

- List input: paste, voice, saved list; quantities and synonyms.
- Item resolver: catalog matching, categories, ambiguity sheet.
- Cost model v1: distance, turns, portals, checkout, service counters.
- Worker solver with alternatives and a cost breakdown.
- Plan screen: map, phases, ETA.

**Demo:** enter 20 items, get a route in under a second, compare it to list order
and zone order.
**Exit:** solver < 300 ms p95; beats baselines in the scenario suite; no hard
“frozen last” rule.

### Phase 3 — Handling and bagging

**Goal:** the route starts caring about what is in the cart, not just where it
has been.

- Item attributes: weight, volume, temperature class, fragility, shape.
- Carrying, cold, fragile and bag-inversion costs.
- Cart/basket sizing and the entry callout.
- Bag/cart layer plan and mid-trip “grab a cart now” routing.
- Service-counter tickets and wait windows.

**Demo:** a 30-item family list produces “1 cart + 2 cold bags”, a five-phase
route and a bag cross-section.
**Exit:** bag quality improves over the distance-only route; frozen safety holds
in all scenarios; users can explain the order after reading the “why” sheet.

### Phase 4 — The beautiful plan

**Goal:** the app feels like a designed object, not a solver with a text box.

- Full visual system: map, route ribbon, stop pucks, phase cards.
- Quickest / Gentlest / Best bagging alternatives with deltas.
- Responsive PWA, offline cache, install flow.
- Accessibility pass: screen reader, reduced motion, high contrast, large type.
- Trip recovery: close the tab and resume.

**Demo:** a phone handed to a stranger; they plan and shop the demo store with no
help.
**Exit:** WCAG AA; Lighthouse PWA/performance ≥ 90; 60 fps map; five users
complete the flow unaided.

### Phase 5 — Hands-free

**Goal:** the phone can stay in the pocket.

- Prompt director, TTS, earcons, barge-in, verbosity settings.
- Voice confirmations and scan confirmations.
- Skip / substitute / report moved item.
- Dynamic replanning with route stability.
- “Where am I?” and shelf-tag re-anchor.
- Audio/text card parity.

**Demo:** a full voice-led run through Meridian, including one skip, one moved
item and one deliberate wrong turn.
**Exit:** ≥ 80% of confirmations without touch; replan < 250 ms p95; no
overlapping prompts; voice-off fallback works end to end.

### Phase 5.5 — Two levels

**Status:** demo verticals shipped on Meridian (mezzanine, switchback stair,
lift); a captured real two-floor store replaces the demo geometry next.

**Goal:** a route is a route across floors, not a ground-floor route with a
detour.

- Per-level nav grids joined by stair and lift portals with wait, capacity and
  accessibility costs.
- Level-aware optimize, bagging, group split and replan from the current floor.
- Map level switcher, floor badges in directions and in the 3D route rail.
- Step-free profiles take the lift; the graph stays connected either way.

**Demo:** a list that needs paper upstairs; switch the map level, follow the
stair prompt, and replan from the mezzanine without walking back down first.
**Exit:** vertical routes are continuous across levels; a lift-only run never
takes a stair; replanning anchors on the current floor; both floors render at
60 fps.

### Phase 6 — The family run

**Status:** demo live room shipped: the host's list and split travel with the
room code; a stop can change hands, a single line can be claimed, a shopper can
leave, a delay can be marked, and the unvisited stops can be re-split live. Both
routes rebuild from each shopper's current position. The remaining gate is a
captured, multi-floor real store and hardening against concurrent claims.

**Goal:** one list, several people, one checkout.

- Group room, invite code, presence, reconnect.
- Shopper profiles: pace, cart/basket, carry limit, stairs/lift, sensory needs,
  favourite departments and favourite items/brands.
- Min-max VRP split with heavy/fragile-to-cart, shared counter items and
  rendezvous.
- Group map, status strip, “claim” and “handoff”.
- Late join, leave, delay and replan.

**Demo:** three phones, one list, two routes converging on lane 3 at a predicted
time, with one shopper deliberately slowed down.
**Exit:** finish spread ≤ 12%; no duplicate assignments; cold/heavy rules hold;
reconnect recovers the trip; group route remains legible.

### Phase 7 — Any store

**Status:** the Studio slice shipped. A blank floor or an imported underlay can
be traced with snap-to-grid fixtures, zones, stops, checkouts, stairs and a
lift; every catalogue category maps to a shelf; the validator blocks
unreachable shelves, missing checkouts and duplicate ids; the real solver
previews a route before publish. Stores are versioned bundles in a local
library and publish straight into the planner at `/`. Lakeview Grocers, a
24 × 18 m two-level demo market, is authored end to end in Studio. Still open:
PDF/SVG plan import and calibration at scale, planogram CSV, placement
confidence, shopper drift reports and the moderation queue.

**Goal:** upload a real floor plan and shop it.

- Store Studio: import SVG/PDF/image, calibrate, trace, snap, paint walkable
  space, place portals, zones, counters, checkouts.
- Planogram CSV import; placement confidence.
- Graph validation and route preview before publish.
- Versioned bundles and store switching.
- Report moderation queue.

**Demo:** onboard a simple real plan in under two hours; generate a route for a
sample list the same afternoon.
**Exit:** two real plans onboarded (one manual, one semi-automated); validation
blocks unreachable shelves; route quality within agreed tolerance of a hand-made
baseline.

### Phase 8 — Trust and launch

**Goal:** make it reliable enough to put in someone’s Saturday.

- Performance and memory hardening on mid-range phones.
- Offline, reconnect, error and empty states.
- Privacy review, retention controls, analytics opt-in.
- Pilot with 10–20 shoppers.
- Launch page, demo video, store partner kit.

**Exit:** crash-free > 99.5%; pilot voice success > 80%; median walked distance
≥ 12% better than list order; clear evidence that users want it again.

### After the pilot

- Live stock and queue signals where a store can provide them.
- Native wrapper for reliable wake word and headset controls.
- BLE/UWB anchors for stores that install them.
- Manager console for placement reports and store health.
- Personalisation: learned pace, favourite brands, regular lists.
- Checkout integration and payment.

---

## 12. Risks and mitigations

| Risk | Why it hurts | Mitigation |
|---|---|---|
| Floor-plan data is messy | Wrong routes destroy trust | Store Studio, confidence, validation, staged onboarding |
| Indoor positioning is unreliable | “You are here” becomes a lie | Re-anchor by shelf tag/sign, manual zone fallback, uncertainty UI |
| Voice fails in a noisy store | Hands-full experience collapses | Push-to-talk default, large tap fallback, repeat/skip barge-in |
| Constraints fight each other | Route feels arbitrary | Explainable cost breakdown, profiles, alternative routes |
| Solver is slow on big lists | Mid-trip replan feels broken | Worker, precomputed paths, beam + LNS, cap + server assist |
| Group sync drifts | Duplicate or missed items | Idempotent events, claims, server ordering, reconnect tests |
| Placement drift | Users walk to empty shelves | Reports + confidence + substitute flow; never auto-overwrite |
| Privacy concerns | People won’t speak or share location | Local-first, no account, visible mic, opt-in sync |
| Scope creep | Nothing ships | Phase gates and one hero flow per phase |

---

## 13. Decisions needed before Phase 1

1. **PWA first or native shell first?**
   Recommendation: PWA for the demo and solo mode; Capacitor/native wrapper
   only when reliable wake word and background audio become requirements.
2. **First real store partner and plan format.**
   Need one floor plan, one category map and one sample list. SVG/PDF preferred.
3. **Group sync provider.**
   Recommendation: Cloudflare Durable Objects; the solo app stays static.
4. **Inventory integration.**
   Assume no live stock for v1; design the skip/substitute flow so live stock can
   plug in later.
5. **Voice privacy stance.**
   Recommendation: push-to-talk, on-device recognition where available, no raw
   audio retention.
6. **Trolley/basket conventions by region.**
   The bag planner needs real capacities; start with a configurable profile.

---

## 14. The first two weeks

If implementation starts now, the order is:

1. Freeze the store schema and compile Meridian into a bundle.
2. Draw the 2D map and route ribbon from that bundle.
3. Instrument product generation to emit placements.
4. Build the trip state machine and one deterministic route.
5. Put the route on the map, tap a stop, walk it in the 3D twin.

That vertical slice — **list to route to one confirmed stop** — is the whole
product in miniature. Everything else is making it calmer, smarter and more
beautiful.

---

*GroceryRun is the product. Meridian Market is its first store. The optimizer is
the point.*
