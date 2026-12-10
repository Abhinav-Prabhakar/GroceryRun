# Group sync — one Durable Object per room

A 90-line Cloudflare Worker that keeps GroceryRun group runs in step. Each room
is a Durable Object with SQLite storage, so it hibernates when nobody is shopping
and wakes on the next message. That fits the Workers **free plan**.

The solver, list, receipt and voice stay on each phone. The room only holds the
latest snapshot: who is on which stop, who is at the till, whether the demo is
running.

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
room code; everyone else plans the same list, opens **Group → Join a room** and
enters the code.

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
times, and a per-shopper `{ index, status, updatedAt }`. Merges are per-shopper
last-write-wins, so a late reconnect cannot rewind someone else's stop.

## Free-plan notes

- Durable Objects with SQLite storage are available on the Workers free plan.
- A room only writes when someone taps a stop; idle rooms hibernate.
- Room codes are 4 characters from an unambiguous alphabet. They are
  unguessable enough for a demo, not a security boundary — treat the code like
  an invite, and do not put anything sensitive in the room.
- The latest snapshot stays in the Durable Object. Add a scheduled cleanup or a
  `DELETE` route before using this with real customer data.

## What is deliberately not here

- accounts, names or phone numbers;
- the shopping list, prices, receipts or location history;
- raw audio, ever.

The next sync step is list handoff: one phone shares the resolved list with the
room (signed, short-lived), so a group can join without typing it again.
