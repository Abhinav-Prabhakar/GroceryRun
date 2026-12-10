/**
 * GroceryRun group rooms — a tiny Cloudflare Worker.
 *
 * A room is one Durable Object holding the latest group-run snapshot. Phones
 * connect over WebSocket, send their own updates and receive everyone else's.
 * The room carries the host's list, split and stop ownership; prices, receipts
 * and voice stay on each phone.
 *
 * Deploy on the Workers free plan:
 *   cd services/sync && npx wrangler deploy
 */

type Run = {
  code: string;
  startedAt: number;
  endedAt: number | null;
  auto: boolean;
  live: Record<string, unknown>;
  brief?: unknown;
  routes?: Record<string, string[]>;
  handoffs?: unknown[];
  claims?: unknown[];
  rebalances?: unknown[];
  seq?: number;
};

type Env = {
  ROOMS: DurableObjectNamespace;
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/health') {
      return json({ ok: true, service: 'groceryrun-sync' });
    }
    if (url.pathname.startsWith('/room/')) {
      const code = url.pathname.split('/')[2]?.toUpperCase() ?? '';
      if (!/^[A-Z0-9]{3,8}$/.test(code)) return json({ error: 'bad room code' }, 400);
      if (request.headers.get('Upgrade') !== 'websocket') {
        return json({ room: code, hint: 'Connect with a WebSocket' }, 426);
      }
      return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(request);
    }
    return new Response('GroceryRun group sync. Try /health or /room/CODE.', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  },
} satisfies ExportedHandler<Env>;

export class GroupRoom {
  private ctx: DurableObjectState;
  private env: Env;

  constructor(ctx: DurableObjectState, env: Env) {
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return json({ error: 'expected websocket' }, 426);
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);

    const saved = await this.ctx.storage.get<Run>('run');
    if (saved) {
      server.send(JSON.stringify({ type: 'snapshot', run: saved, client: 'server' }));
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== 'string') return;
    let data: { type?: string; run?: Run; client?: string };
    try {
      data = JSON.parse(message);
    } catch {
      return;
    }
    if (!data || typeof data !== 'object') return;

    if (data.type === 'hello') {
      const saved = await this.ctx.storage.get<Run>('run');
      if (saved) ws.send(JSON.stringify({ type: 'snapshot', run: saved, client: 'server' }));
      return;
    }

    if ((data.type === 'snapshot' || data.type === 'start') && data.run?.code) {
      await this.ctx.storage.put('run', data.run);
      const frame = JSON.stringify({
        type: 'snapshot',
        run: data.run,
        client: data.client ?? 'room',
      });
      for (const socket of this.ctx.getWebSockets()) {
        if (socket === ws) continue;
        try {
          socket.send(frame);
        } catch {
          /* one dead phone should not stop the room */
        }
      }
    }
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string): Promise<void> {
    try {
      ws.close(code, reason || 'closed');
    } catch {
      /* already closed */
    }
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    try {
      ws.close(1011, 'room error');
    } catch {
      /* already closed */
    }
  }
}
