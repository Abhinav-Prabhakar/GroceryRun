export type QualityId = 'auto' | 'high' | 'balanced' | 'performance';

type Handlers = {
  onEnter: () => void;
  onQuality: (q: QualityId) => void;
  onResume: () => void;
  onPhoto: () => void;
  onSensitivity?: (v: number) => void;
  onAudio?: (on: boolean) => void;
};

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as T;
};

export class Overlay {
  private start = $('start');
  private loading = $('loading');
  private pause = $('pause');
  private hud = $('hud');
  private stats = $('stats');
  private crosshair = $('crosshair');
  private toastEl = $('toast');
  private loadBar = $('load-bar');
  private loadPct = $('load-pct');
  private loadLabel = $('load-label');
  private dept = $('hud-dept');
  private quality: QualityId = 'auto';
  private started = false;
  private audioOn = true;
  private toastTimer = 0;
  private handlers: Handlers;
  private hudHint = $('hud-hint');
  private hintTimer = 0;

  constructor(handlers: Handlers) {
    this.handlers = handlers;
    $('enter').addEventListener('click', () => this.enterStore());
    $('resume').addEventListener('click', () => {
      this.hidePause();
      this.handlers.onResume();
    });
    $('photo').addEventListener('click', () => {
      this.hidePause();
      this.handlers.onPhoto();
    });
    $('help-toggle').addEventListener('click', () => {
      this.toast('WASD walk · mouse look · Shift hurry · Esc pause · I stats', 4200);
    });
    document.querySelectorAll<HTMLButtonElement>('.seg button').forEach((b) => {
      b.addEventListener('click', () => {
        const q = (b.dataset.q ?? 'auto') as QualityId;
        this.setQuality(q);
        this.handlers.onQuality(q);
      });
    });
    $('sensitivity').addEventListener('input', (e) => {
      this.handlers.onSensitivity?.(Number((e.target as HTMLInputElement).value));
    });
    const audio = $('audio-toggle');
    audio.addEventListener('click', () => {
      this.audioOn = !this.audioOn;
      audio.classList.toggle('on', this.audioOn);
      audio.setAttribute('aria-pressed', String(this.audioOn));
      const label = audio.querySelector('span:last-child');
      if (label) label.textContent = this.audioOn ? 'On' : 'Off';
      this.handlers.onAudio?.(this.audioOn);
    });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyI' && this.started) {
        this.stats.classList.toggle('hidden');
      }
      if (e.code === 'KeyH' && this.started) {
        this.hudHint.style.opacity = '1';
        this.hintTimer = 5;
      }
    });
  }

  setLoading(pct: number, label: string) {
    this.loadBar.style.width = `${Math.round(pct * 100)}%`;
    this.loadPct.textContent = `${Math.round(pct * 100)}%`;
    this.loadLabel.textContent = label;
  }

  showStart() {
    this.loading.classList.remove('active');
    this.start.classList.add('active');
  }

  enterStore() {
    if (this.started) return;
    this.started = true;
    this.hidePause();
    this.start.classList.remove('active');
    this.hud.classList.remove('hidden');
    this.crosshair.classList.remove('hidden');
    this.hudHint.style.opacity = '1';
    this.hintTimer = 7;
    this.handlers.onEnter();
  }

  showPause() {
    if (!this.started) return;
    this.pause.classList.remove('hidden');
    this.pause.classList.add('active');
    this.crosshair.classList.add('hidden');
  }

  hidePause() {
    this.pause.classList.remove('active');
    this.pause.classList.add('hidden');
    if (this.started) this.crosshair.classList.remove('hidden');
  }

  setQuality(q: QualityId) {
    this.quality = q;
    document.querySelectorAll<HTMLButtonElement>('.seg button').forEach((b) => {
      b.classList.toggle('on', b.dataset.q === q || (q === 'auto' && b.dataset.q === 'auto'));
    });
    const mode = document.getElementById('stat-mode');
    if (mode) mode.textContent = q;
  }

  getQuality() {
    return this.quality;
  }

  setStatsVisible(on: boolean) {
    this.stats.classList.toggle('hidden', !on);
  }

  statsVisible() {
    return !this.stats.classList.contains('hidden');
  }

  updateStats(fps: number, ms: number, calls: number, tris: number, scale: number, mode: string) {
    $('stat-fps').textContent = String(Math.round(fps));
    $('stat-ms').textContent = `${ms.toFixed(1)} ms`;
    $('stat-calls').textContent = String(calls);
    $('stat-tris').textContent = tris > 1e6 ? `${(tris / 1e6).toFixed(2)}m` : `${Math.round(tris / 1000)}k`;
    $('stat-scale').textContent = scale.toFixed(2);
    $('stat-mode').textContent = mode;
  }

  updateDept(name: string) {
    if (this.dept.textContent !== name) this.dept.textContent = name;
  }

  toast(message: string, ms = 2600) {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('show'), ms);
  }

  tick(dt: number) {
    if (this.hintTimer > 0) {
      this.hintTimer -= dt;
      if (this.hintTimer <= 0) this.hudHint.style.opacity = '0.0';
    }
  }

  get isStarted() {
    return this.started;
  }

  setPhotoMode(on: boolean) {
    if (on) {
      this.hud.classList.add('hidden');
      this.crosshair.classList.add('hidden');
      this.toast('Photo mode — UI hidden. Press P to exit.', 3000);
    } else {
      this.hud.classList.remove('hidden');
      this.crosshair.classList.remove('hidden');
    }
  }
}
