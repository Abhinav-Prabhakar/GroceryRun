# Group sync — one Durable Object per room

A 90-line Cloudflare Worker that keeps GroceryRun group runs in step. Each room
is a Durable Object with SQLite storage, so it hibernates when nobody is shopping
and wakes on the next message. That fits the Workers **free plan**.

The solver, receipt and voice stay on each phone. The room holds the latest
snapshot: the host's list and shopper split, who owns which stop, who is at the
till, and whether the demo is running. Prices, receipts and audio never leave a
phone.

## Deploy

```bash
cd services/sync
npm install
npx wrangler login
npx wrangler deploy
```

Wrangler prints something like:

```text
https://groceryrun-sync.<your-subdomain>.workers.dev
```

On each phone, open **Group → Start the group run → Connect sync** and paste that
URL once. The host taps **Start the group run** and shares the four-character
room code. Everyone else opens **Group → Join a room** and enters the code; the
list, the shopper split and the routes arrive with the room.

> The URL is stored in the phone's local storage. The app still works with no
> server: it syncs across tabs of the same browser over `BroadcastChannel`.

## Test locally

```bash
cd services/sync
npm install
npm run dev          # http://localhost:8787
```

Then use `http://localhost:8787` as the sync URL. The app normalises it to
`ws://localhost:8787`. Two browser tabs can join the same room through the local
worker instead of `BroadcastChannel`.

Health check:

```bash
curl http://localhost:8787/health
# {"ok":true,"service":"groceryrun-sync"}
```

## Protocol

```text
WS /room/:code?client=:id

server → { type: "snapshot", run: GroupRun, client: "server" }
client → { type: "hello", client }
client → { type: "snapshot" | "start", run: GroupRun, client }
```

`GroupRun` is the small object in `src/app/group-run.ts`: a code, start/end
times, the host's list and shopper split, an ordered stop list per shopper, the
claimed lines, and a per-shopper `{ index, status, delay, updatedAt }`. Merges
are per-shopper last-write-wins, so a late reconnect cannot rewind someone
else's stop. A stop handoff, item claim, leave or live re-split increments `seq`
and replaces the route map; per-shopper progress still merges independently. A
phone that joins late gets the brief, the claimed lines and the current routes,
so it rebuilds the same routes locally without sharing prices or receipts.

## Free-plan notes

- Durable Objects with SQLite storage are available on the Workers free plan.
- A room only writes when someone taps a stop; idle rooms hibernate.
- Room codes are 4 characters from an unambiguous alphabet. They are
  unguessable enough for a demo, not a security boundary — treat the code like
  an invite, and do not put anything sensitive in the room.
- The latest snapshot stays in the Durable Object. Add a scheduled cleanup or a
  `DELETE` route before using this with real customer data.

## What is deliberately not here

- accounts, phone numbers or location history;
- prices, receipts or payment details;
- raw audio, ever.

The room does carry the **shopping list and shopper names** so a phone can join
without retyping it. Treat the room code like an invite. Leaving, delays, item
claims and live re-splits are already handled locally and travel as route
revisions; the next hardening step is deterministic conflict resolution when two
phones claim the same line at the same instant.
