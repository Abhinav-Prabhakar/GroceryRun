import type { GroupRun } from './group-run';

export type SyncStatus = 'local' | 'connecting' | 'live' | 'error';

export type RoomMessage =
  | { type: 'snapshot'; run: GroupRun; client: string }
  | { type: 'start'; run: GroupRun; client: string }
  | { type: 'hello'; client: string }
  | { type: 'bye'; client: string };

type Handlers = {
  onRun: (run: GroupRun, kind: 'snapshot' | 'start') => void;
  onStatus: (status: SyncStatus, detail: string) => void;
  onHello?: () => void;
};

const STORE_KEY = 'groceryrun:sync-url';
const CLIENT_KEY = 'groceryrun:sync-client';

function clientId(): string {
  try {
    const existing = sessionStorage.getItem(CLIENT_KEY);
    if (existing) return existing;
    const id = Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem(CLIENT_KEY, id);
    return id;
  } catch {
    return Math.random().toString(36).slice(2, 10);
  }
}

export function envSyncUrl(): string {
  return (import.meta.env.VITE_SYNC_URL as string | undefined) ?? '';
}

export function savedSyncUrl(): string {
  try {
    return localStorage.getItem(STORE_KEY) ?? envSyncUrl();
  } catch {
    return envSyncUrl();
  }
}

export function saveSyncUrl(url: string) {
  try {
    if (url) localStorage.setItem(STORE_KEY, url);
    else localStorage.removeItem(STORE_KEY);
  } catch {
    /* private mode still runs locally */
  }
}

export function normaliseSyncUrl(input: string): string {
  const url = input.trim().replace(/\/+$/, '');
  if (!url) return '';
  if (url.startsWith('ws://') || url.startsWith('wss://')) return url;
  if (url.startsWith('http://')) return `ws://${url.slice(7)}`;
  if (url.startsWith('https://')) return `wss://${url.slice(8)}`;
  return `wss://${url}`;
}

/**
 * One room, two transports. With a Cloudflare sync URL the room lives in a
 * Durable Object; without one the same messages travel over BroadcastChannel,
 * so two tabs on this device can still demo the live run.
 */
export class GroupRoomSync {
  readonly room: string;
  readonly client = clientId();
  private handlers: Handlers;
  private channel: BroadcastChannel | null = null;
  private socket: WebSocket | null = null;
  private closed = false;
  private retry = 0;
  private retryTimer = 0;
  private url: string;

  constructor(room: string, url: string, handlers: Handlers) {
    this.room = room.toUpperCase();
    this.url = normaliseSyncUrl(url);
    this.handlers = handlers;
    this.connect();
  }

  private connect() {
    if (this.closed) return;
    if (this.url) this.connectRemote();
    else this.connectLocal();
  }

  private connectLocal() {
    try {
      this.channel = new BroadcastChannel(`groceryrun-room-${this.room}`);
      this.channel.onmessage = (event) => this.receive(event.data as RoomMessage);
      this.handlers.onStatus('local', 'This browser');
      this.post({ type: 'hello', client: this.client });
    } catch {
      this.handlers.onStatus('error', 'No room transport');
    }
  }

  private connectRemote() {
    this.handlers.onStatus('connecting', 'Cloud room');
    const socketUrl = `${this.url}/room/${this.room}?client=${encodeURIComponent(this.client)}`;
    let socket: WebSocket;
    try {
      socket = new WebSocket(socketUrl);
    } catch {
      this.handlers.onStatus('error', 'Bad sync URL');
      return;
    }
    this.socket = socket;
    socket.onopen = () => {
      this.retry = 0;
      this.handlers.onStatus('live', 'Cloud room');
      this.post({ type: 'hello', client: this.client });
    };
    socket.onmessage = (event) => {
      try {
        this.receive(JSON.parse(String(event.data)) as RoomMessage);
      } catch {
        /* a stray frame should not kill the room */
      }
    };
    socket.onclose = () => {
      this.socket = null;
      if (this.closed || !this.url) return;
      this.handlers.onStatus('error', 'Reconnecting');
      this.retry = Math.min(this.retry + 1, 5);
      this.retryTimer = window.setTimeout(() => this.connectRemote(), 1200 * this.retry);
    };
    socket.onerror = () => {
      /* onclose handles the retry */
    };
  }

  private receive(message: RoomMessage) {
    if (!message || typeof message !== 'object') return;
    if (message.client === this.client) return;
    if (message.type === 'hello') {
      this.handlers.onHello?.();
      return;
    }
    if (message.type === 'snapshot' || message.type === 'start') {
      if (message.run?.code === this.room) this.handlers.onRun(message.run, message.type);
    }
  }

  private post(message: RoomMessage) {
    if (this.closed) return;
    if (this.channel) {
      this.channel.postMessage(message);
      return;
    }
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    }
  }

  publish(run: GroupRun, kind: 'snapshot' | 'start' = 'snapshot') {
    this.post({ type: kind, run, client: this.client });
  }

  close() {
    this.closed = true;
    window.clearTimeout(this.retryTimer);
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    if (this.channel) {
      this.post({ type: 'bye', client: this.client });
      this.channel.close();
      this.channel = null;
    }
  }
}
