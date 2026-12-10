/**
 * MERIDIAN MARKET — procedural ambience.
 *
 * A single-file Web Audio soundscape: HVAC room tone, a faint mains hum,
 * three distance-panned fridge compressors, occasional checkout beeps and a
 * PA chime, footsteps on terrazzo/concrete, a sliding-door whoosh and a very
 * quiet cart rattle. No samples, no network, no dependencies.
 *
 * Everything is synthesised from small generated noise buffers and oscillators.
 * The AudioContext is created lazily on the first `start()` call (a user
 * gesture), and all source chains are built once. `update()` only schedules a
 * handful of parameter moves and one-shots — no per-frame allocations.
 */

export type PlayerAudioState = {
  x: number;
  z: number;
  speed: number;
  heading: number;
  zone: string;
};

type AudioContextCtor = new (options?: AudioContextOptions) => AudioContext;

interface FridgeBank {
  /** World position of the fridge bank's compressor. */
  readonly ax: number;
  readonly az: number;
  /** Distance gain multiplier, 0.18…1. */
  readonly gain: GainNode;
  readonly pan: StereoPannerNode;
}

const clamp = (value: number, min: number, max: number): number =>
  value < min ? min : value > max ? max : value;

function resolveAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

export class Ambience {
  // ---------------------------------------------------------------------------
  // Lifecycle / public state
  // ---------------------------------------------------------------------------

  private ctx: AudioContext | null = null;
  private built = false;
  private started = false;
  private enabledFlag = true;
  private wantsSound = true;
  private hidden = false;
  private volume = 0.4;
  private startTask: Promise<void> | null = null;
  private suspendTimer: ReturnType<typeof setTimeout> | null = null;
  private suspendToken = 0;
  private visibilityInstalled = false;

  // ---------------------------------------------------------------------------
  // Audio graph
  // ---------------------------------------------------------------------------

  private master!: GainNode;
  private reverbInput!: GainNode;
  private reverbWet!: GainNode;
  private bedBus!: GainNode;
  private fridgeBus!: GainNode;
  private noisePink!: AudioBuffer;
  private noiseBrown!: AudioBuffer;
  private readonly banks: FridgeBank[] = [];

  // ---------------------------------------------------------------------------
  // Scheduler state (seconds unless noted)
  // ---------------------------------------------------------------------------

  private beepTimer = 6;
  private chimeTimer = 120;
  private fridgeTimer = 0;
  private cartTimer = 0;
  private lastStepAt = -1;
  private lastDoorAt = -1;
  private stepSide = 1;

  private playerX = 0;
  private playerZ = 0;
  private playerSpeed = 0;
  private playerHeading = 0;

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  get enabled(): boolean {
    return this.enabledFlag;
  }

  /** Create/resume the AudioContext. Call from a user gesture. Idempotent. */
  async start(): Promise<void> {
    if (this.startTask) {
      await this.startTask;
      return;
    }
    const task = this.startImpl();
    this.startTask = task;
    try {
      await task;
    } finally {
      if (this.startTask === task) this.startTask = null;
    }
  }

  /** Fade out and suspend the context. `start()` will resume it. */
  stop(): void {
    this.wantsSound = false;
    this.rampMaster(0, 0.05);
    this.scheduleSuspend(280);
  }

  setEnabled(next: boolean): void {
    const enabled = next === true;
    if (this.enabledFlag === enabled) return;
    this.enabledFlag = enabled;

    if (enabled) {
      this.wantsSound = true;
      this.cancelSuspend();
      if (this.started) void this.resumeAudio().catch(() => undefined);
    } else {
      this.rampMaster(0, 0.05);
      this.scheduleSuspend(300);
    }
  }

  setVolume(volume: number): void {
    const v = Number.isFinite(volume) ? clamp(volume, 0, 1) : 0;
    this.volume = v;
    if (!this.ctx || !this.built) return;
    this.rampMaster(this.masterTarget(), 0.1);

    // If we were started silent (volume 0), raising the volume should wake us.
    if (
      v > 0 &&
      this.started &&
      this.enabledFlag &&
      this.wantsSound &&
      !this.hidden &&
      this.ctx.state !== 'running'
    ) {
      void this.resumeAudio().catch(() => undefined);
    }
  }

  /** Call every frame. Cheap: a few timer decrements plus an occasional update. */
  update(dt: number, state: PlayerAudioState): void {
    const step = Number.isFinite(dt) ? clamp(dt, 0, 0.1) : 0;

    // Keep the last known pose even while muted, so levels are right on resume.
    if (Number.isFinite(state.x)) this.playerX = state.x;
    if (Number.isFinite(state.z)) this.playerZ = state.z;
    if (Number.isFinite(state.speed)) this.playerSpeed = Math.max(0, state.speed);
    if (Number.isFinite(state.heading)) this.playerHeading = state.heading;

    if (step <= 0 || !this.live) return;

    this.fridgeTimer += step;
    if (this.fridgeTimer >= 0.08) {
      this.fridgeTimer = 0;
      this.updateFridges();
    }

    this.scheduleBeeps(step);
    this.scheduleChime(step);
    this.scheduleCart(step);
  }

  /** A single footstep. Rate-limited, so overlapping calls stay bounded. */
  footstep(surface: 'tile' | 'concrete'): void {
    const ctx = this.ctx;
    if (!ctx || !this.live) return;

    const now = ctx.currentTime;
    if (this.lastStepAt >= 0 && now - this.lastStepAt < 0.055) return;
    this.lastStepAt = now;

    const bright = surface === 'tile';
    const duration = 0.07 + Math.random() * 0.04;

    const source = ctx.createBufferSource();
    source.buffer = this.noisePink;
    source.playbackRate.value = 0.9 + Math.random() * 0.2;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 320;
    highpass.Q.value = 0.4;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = bright
      ? 1500 + Math.random() * 650
      : 950 + Math.random() * 450;
    bandpass.Q.value = bright ? 1.15 : 0.9;

    const body = ctx.createGain();
    const peak = (bright ? 0.34 : 0.29) * (0.8 + Math.random() * 0.4);
    body.gain.setValueAtTime(0.0001, now);
    body.gain.linearRampToValueAtTime(peak, now + 0.003);
    body.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    this.stepSide = -this.stepSide;
    const panner = ctx.createStereoPanner();
    panner.pan.value = this.stepSide * 0.16 + (Math.random() * 2 - 1) * 0.05;

    const send = ctx.createGain();
    send.gain.value = 0.14;

    source.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(body);
    body.connect(panner);
    panner.connect(this.master);
    panner.connect(send);
    send.connect(this.reverbInput);

    const offset =
      Math.random() * Math.max(0.01, this.noisePink.duration - duration - 0.06);
    source.start(now, offset, duration + 0.02);
    source.stop(now + duration + 0.02);

    // A soft heel thump underneath the noise.
    const thump = ctx.createOscillator();
    thump.type = 'sine';
    const f0 = bright ? 125 : 105;
    thump.frequency.setValueAtTime(f0, now);
    thump.frequency.exponentialRampToValueAtTime(f0 * 0.62, now + 0.09);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.0001, now);
    thumpGain.gain.linearRampToValueAtTime(bright ? 0.03 : 0.036, now + 0.003);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

    thump.connect(thumpGain);
    thumpGain.connect(panner);
    thump.start(now);
    thump.stop(now + 0.12);
  }

  /** Sliding-door whoosh with a low seal thud. Debounced to avoid doubles. */
  door(): void {
    const ctx = this.ctx;
    if (!ctx || !this.live) return;

    const now = ctx.currentTime;
    if (this.lastDoorAt >= 0 && now - this.lastDoorAt < 0.35) return;
    this.lastDoorAt = now;

    const duration = 1.15;

    const source = ctx.createBufferSource();
    source.buffer = this.noisePink;
    source.playbackRate.value = 0.95 + Math.random() * 0.1;

    const sweep = ctx.createBiquadFilter();
    sweep.type = 'bandpass';
    sweep.Q.value = 0.8;
    sweep.frequency.setValueAtTime(280, now);
    sweep.frequency.exponentialRampToValueAtTime(1500, now + 0.22);
    sweep.frequency.exponentialRampToValueAtTime(480, now + 0.95);

    const swell = ctx.createGain();
    swell.gain.setValueAtTime(0.0001, now);
    swell.gain.exponentialRampToValueAtTime(0.4, now + 0.26);
    swell.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const panner = ctx.createStereoPanner();
    panner.pan.value = (Math.random() * 2 - 1) * 0.12;

    const send = ctx.createGain();
    send.gain.value = 0.45;

    source.connect(sweep);
    sweep.connect(swell);
    swell.connect(panner);
    panner.connect(this.master);
    panner.connect(send);
    send.connect(this.reverbInput);

    const offset =
      Math.random() * Math.max(0.01, this.noisePink.duration - duration - 0.06);
    source.start(now, offset, duration + 0.02);
    source.stop(now + duration + 0.02);

    const thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(82, now);
    thud.frequency.exponentialRampToValueAtTime(38, now + 0.4);

    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.0001, now);
    thudGain.gain.exponentialRampToValueAtTime(0.04, now + 0.02);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    thud.connect(thudGain);
    thudGain.connect(panner);
    thud.start(now);
    thud.stop(now + 0.5);
  }

  // ---------------------------------------------------------------------------
  // Lifecycle internals
  // ---------------------------------------------------------------------------

  private get live(): boolean {
    const ctx = this.ctx;
    return (
      ctx !== null &&
      this.built &&
      this.started &&
      this.enabledFlag &&
      this.wantsSound &&
      !this.hidden &&
      this.volume > 0.0001 &&
      ctx.state === 'running'
    );
  }

  private async startImpl(): Promise<void> {
    try {
      if (!this.ctx || this.ctx.state === 'closed' || !this.built) {
        const Ctor = resolveAudioContextCtor();
        if (!Ctor) return;
        this.ctx = new Ctor();
        this.buildGraph();
      }

      this.started = true;
      this.wantsSound = true;
      this.installVisibility();
      this.cancelSuspend();

      if (this.enabledFlag && this.volume > 0) {
        await this.resumeAudio();
      } else {
        this.scheduleSuspend(200);
      }
    } catch {
      // No Web Audio support, or the browser refused to resume the context.
    }
  }

  private async resumeAudio(): Promise<void> {
    const ctx = this.ctx;
    if (!ctx || !this.built || this.hidden) return;

    try {
      if (ctx.state !== 'running') await ctx.resume();
    } catch {
      return;
    }

    if (!this.enabledFlag || !this.wantsSound || this.volume <= 0) return;
    this.lastStepAt = -1;
    this.lastDoorAt = -1;
    this.rampMaster(this.masterTarget(), 0.5);
  }

  private masterTarget(): number {
    if (!this.enabledFlag || !this.wantsSound || this.hidden || this.volume <= 0) {
      return 0;
    }
    return Math.pow(clamp(this.volume, 0, 1), 1.5) * 0.9;
  }

  private rampMaster(value: number, timeConstant: number): void {
    if (!this.ctx || !this.built) return;
    this.glide(this.master.gain, value, timeConstant);
  }

  /** Smooth an AudioParam without clicks and without piling up events. */
  private glide(param: AudioParam, value: number, timeConstant: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      param.cancelAndHoldAtTime(now);
    } catch {
      param.cancelScheduledValues(now);
    }
    param.setTargetAtTime(value, now, Math.max(0.005, timeConstant));
  }

  private cancelSuspend(): void {
    this.suspendToken++;
    if (this.suspendTimer !== null) {
      clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
  }

  private scheduleSuspend(delayMs: number): void {
    if (!this.ctx) return;
    const token = ++this.suspendToken;
    if (this.suspendTimer !== null) clearTimeout(this.suspendTimer);

    this.suspendTimer = setTimeout(() => {
      this.suspendTimer = null;
      if (token !== this.suspendToken) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;
      // Only suspend if we are meant to be silent.
      if (this.enabledFlag && this.wantsSound && !this.hidden && this.volume > 0) {
        return;
      }
      void ctx.suspend().catch(() => undefined);
    }, delayMs);
  }

  private installVisibility(): void {
    if (this.visibilityInstalled || typeof document === 'undefined') return;
    this.visibilityInstalled = true;
    this.hidden = document.visibilityState === 'hidden';
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  private readonly onVisibility = (): void => {
    this.hidden = document.visibilityState === 'hidden';
    if (this.hidden) {
      if (this.ctx && this.ctx.state === 'running') {
        this.rampMaster(0, 0.05);
        this.scheduleSuspend(260);
      }
    } else if (this.started && this.enabledFlag && this.wantsSound) {
      this.cancelSuspend();
      void this.resumeAudio().catch(() => undefined);
    }
  };

  // ---------------------------------------------------------------------------
  // Graph construction
  // ---------------------------------------------------------------------------

  private buildGraph(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.built = false;

    // Master: gain → gentle compressor → speakers.
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 24;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.28;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(compressor);
    compressor.connect(ctx.destination);

    // Reverb: generated IR on a send, wet return kept low and high-passed.
    this.reverbInput = ctx.createGain();
    this.reverbInput.gain.value = 1;

    const convolver = ctx.createConvolver();
    convolver.buffer = this.makeImpulse();

    const reverbHighpass = ctx.createBiquadFilter();
    reverbHighpass.type = 'highpass';
    reverbHighpass.frequency.value = 170;
    reverbHighpass.Q.value = 0.4;

    this.reverbWet = ctx.createGain();
    this.reverbWet.gain.value = 0.4;

    this.reverbInput.connect(convolver);
    convolver.connect(reverbHighpass);
    reverbHighpass.connect(this.reverbWet);
    this.reverbWet.connect(this.master);

    // Bus for the continuous HVAC bed.
    this.bedBus = ctx.createGain();
    this.bedBus.connect(this.master);
    const bedSend = ctx.createGain();
    bedSend.gain.value = 0.16;
    this.bedBus.connect(bedSend);
    bedSend.connect(this.reverbInput);

    // Bus for the fridge compressors.
    this.fridgeBus = ctx.createGain();
    this.fridgeBus.connect(this.master);
    const fridgeSend = ctx.createGain();
    fridgeSend.gain.value = 0.12;
    this.fridgeBus.connect(fridgeSend);
    fridgeSend.connect(this.reverbInput);

    this.noisePink = this.makeNoiseBuffer('pink', 4);
    this.noiseBrown = this.makeNoiseBuffer('brown', 5);

    this.buildBeds();
    this.buildFridges();

    this.beepTimer = 4 + Math.random() * 9;
    this.chimeTimer = 90 + Math.random() * 90;
    this.fridgeTimer = 0;
    this.cartTimer = 0;
    this.lastStepAt = -1;
    this.lastDoorAt = -1;

    this.built = true;
  }

  private buildBeds(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime + 0.05;

    // HVAC body — looped brown noise through a low-pass, breathing slowly.
    const lowSource = ctx.createBufferSource();
    lowSource.buffer = this.noiseBrown;
    lowSource.loop = true;

    const lowHighpass = ctx.createBiquadFilter();
    lowHighpass.type = 'highpass';
    lowHighpass.frequency.value = 32;
    lowHighpass.Q.value = 0.4;

    const lowLowpass = ctx.createBiquadFilter();
    lowLowpass.type = 'lowpass';
    lowLowpass.frequency.value = 175;
    lowLowpass.Q.value = 0.5;

    const lowGain = ctx.createGain();
    lowGain.gain.value = 0.13;

    lowSource.connect(lowHighpass);
    lowHighpass.connect(lowLowpass);
    lowLowpass.connect(lowGain);
    lowGain.connect(this.bedBus);

    const lowLfo = ctx.createOscillator();
    lowLfo.type = 'sine';
    lowLfo.frequency.value = 0.023;
    const lowDepth = ctx.createGain();
    lowDepth.gain.value = 0.03;
    lowLfo.connect(lowDepth);
    lowDepth.connect(lowGain.gain);

    lowSource.start(now, Math.random() * 4);
    lowLfo.start(now);

    // Air — quiet high band, slowly modulated so the room feels occupied.
    const airSource = ctx.createBufferSource();
    airSource.buffer = this.noisePink;
    airSource.loop = true;

    const airHighpass = ctx.createBiquadFilter();
    airHighpass.type = 'highpass';
    airHighpass.frequency.value = 5000;
    airHighpass.Q.value = 0.5;

    const airLowpass = ctx.createBiquadFilter();
    airLowpass.type = 'lowpass';
    airLowpass.frequency.value = 8000;
    airLowpass.Q.value = 0.4;

    const airGain = ctx.createGain();
    airGain.gain.value = 0.11;

    airSource.connect(airHighpass);
    airHighpass.connect(airLowpass);
    airLowpass.connect(airGain);
    airGain.connect(this.bedBus);

    const airLfo = ctx.createOscillator();
    airLfo.type = 'sine';
    airLfo.frequency.value = 0.041;
    const airDepth = ctx.createGain();
    airDepth.gain.value = 0.038;
    airLfo.connect(airDepth);
    airDepth.connect(airGain.gain);

    airSource.start(now, Math.random() * 4);
    airLfo.start(now);

    // Barely-there mains hum: 120 Hz triangle plus a whisper of 240 Hz.
    const hum = ctx.createOscillator();
    hum.type = 'triangle';
    hum.frequency.value = 120;

    const humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 420;
    humFilter.Q.value = 0.3;

    const humGain = ctx.createGain();
    humGain.gain.value = 0.0045;

    const humHarmonic = ctx.createOscillator();
    humHarmonic.type = 'sine';
    humHarmonic.frequency.value = 240;
    const humHarmonicGain = ctx.createGain();
    humHarmonicGain.gain.value = 0.001;

    hum.connect(humFilter);
    humHarmonic.connect(humHarmonicGain);
    humHarmonicGain.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(this.bedBus);

    hum.start(now);
    humHarmonic.start(now);
  }

  private buildFridges(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime + 0.06;

    this.banks.length = 0;

    // West chilled wall, north frozen wall, north dairy wall.
    const specs = [
      { ax: -19, az: -7, freq: 54.5, lfo: 0.037, base: 0.038 },
      { ax: -14.5, az: -13, freq: 61.7, lfo: 0.029, base: 0.033 },
      { ax: -3.5, az: -13.2, freq: 58.1, lfo: 0.047, base: 0.03 },
    ];

    for (const spec of specs) {
      const fundamental = ctx.createOscillator();
      fundamental.type = 'triangle';
      fundamental.frequency.value = spec.freq;

      const harmonic = ctx.createOscillator();
      harmonic.type = 'sine';
      harmonic.frequency.value = spec.freq * 2;
      const harmonicGain = ctx.createGain();
      harmonicGain.gain.value = 0.18;

      const sum = ctx.createGain();
      sum.gain.value = 1;
      fundamental.connect(sum);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(sum);

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 280;
      lowpass.Q.value = 0.4;

      const level = ctx.createGain();
      level.gain.value = spec.base;

      // Slow compressor cycling — quarter-depth, no audible wobble.
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = spec.lfo;
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = spec.base * 0.28;
      lfo.connect(lfoDepth);
      lfoDepth.connect(level.gain);

      const distance = ctx.createGain();
      distance.gain.value = 0.18;

      const panner = ctx.createStereoPanner();
      panner.pan.value = 0;

      sum.connect(lowpass);
      lowpass.connect(level);
      level.connect(distance);
      distance.connect(panner);
      panner.connect(this.fridgeBus);

      fundamental.start(now);
      harmonic.start(now);
      lfo.start(now);

      this.banks.push({ ax: spec.ax, az: spec.az, gain: distance, pan: panner });
    }
  }

  // ---------------------------------------------------------------------------
  // Generated buffers
  // ---------------------------------------------------------------------------

  private makeNoiseBuffer(kind: 'pink' | 'brown', seconds: number): AudioBuffer {
    const ctx = this.ctx;
    if (!ctx) throw new Error('AudioContext unavailable');

    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * seconds);
    const fade = Math.min(Math.floor(sampleRate * 0.25), Math.floor(length / 2));
    const rawLength = length + fade;
    const buffer = ctx.createBuffer(2, length, sampleRate);
    const channels = kind === 'brown' ? 1 : 2;

    for (let channel = 0; channel < channels; channel++) {
      const out = buffer.getChannelData(channel);
      const raw = new Float32Array(rawLength);

      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      let brown = 0;

      for (let i = 0; i < rawLength; i++) {
        const white = Math.random() * 2 - 1;

        if (kind === 'pink') {
          // Paul Kellet's economical pink filter.
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.969 * b2 + white * 0.153852;
          b3 = 0.8665 * b3 + white * 0.3104856;
          b4 = 0.55 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
          b6 = white * 0.115926;
          raw[i] = clamp(pink, -1, 1);
        } else {
          brown = (brown + 0.02 * white) / 1.02;
          raw[i] = clamp(brown * 3.5, -1, 1);
        }
      }

      // Wrap-crossfade the tail into the head so the loop has no seam.
      for (let i = 0; i < fade; i++) {
        const w = i / fade;
        out[i] = raw[i] * w + raw[length + i] * (1 - w);
      }
      for (let i = fade; i < length; i++) {
        out[i] = raw[i];
      }
    }

    // Keep sub-bass coherent at both ears; the high air layer stays wide.
    if (channels === 1) {
      buffer.getChannelData(1).set(buffer.getChannelData(0));
    }

    return buffer;
  }

  private makeImpulse(): AudioBuffer {
    const ctx = this.ctx;
    if (!ctx) throw new Error('AudioContext unavailable');

    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 1.2);
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);

      // Bright, small-room decay with a gentle fade to silence at 1.2 s.
      for (let i = 0; i < length; i++) {
        const x = i / length;
        const env = Math.exp(-5.2 * x) * Math.pow(1 - x, 0.9);
        data[i] = (Math.random() * 2 - 1) * env;
      }

      // A few early reflections give the room a floor and a ceiling.
      for (let tap = 0; tap < 7; tap++) {
        const index = Math.floor((0.007 + Math.random() * 0.055) * sampleRate);
        if (index >= 0 && index < length) {
          data[index] += (Math.random() * 2 - 1) * (0.6 - tap * 0.07);
        }
      }
    }

    return buffer;
  }

  // ---------------------------------------------------------------------------
  // Spatial fridge mix
  // ---------------------------------------------------------------------------

  private updateFridges(): void {
    const cosine = Math.cos(this.playerHeading);
    const sine = Math.sin(this.playerHeading);

    for (let i = 0; i < this.banks.length; i++) {
      const bank = this.banks[i];
      const dx = bank.ax - this.playerX;
      const dz = bank.az - this.playerZ;
      const distance = Math.sqrt(dx * dx + dz * dz);

      const fall = clamp(1 - distance / 24, 0, 1);
      const gain = 0.18 + 0.82 * fall * fall;
      this.glide(bank.gain.gain, gain, 0.3);

      // Lateral component in the listener's frame (Three.js yaw convention).
      const lateral = dx * cosine - dz * sine;
      const pan = clamp(lateral / 10, -0.85, 0.85);
      this.glide(bank.pan.pan, pan, 0.35);
    }
  }

  // ---------------------------------------------------------------------------
  // Occasional events
  // ---------------------------------------------------------------------------

  private scheduleBeeps(dt: number): void {
    this.beepTimer -= dt;
    if (this.beepTimer > 0) return;

    this.beepTimer = 8 + Math.random() * 17;

    const pan = (Math.random() * 2 - 1) * 0.8;
    const near = this.checkoutNearness();
    const first = (0.014 + Math.random() * 0.006) * near;

    this.blip(1880 + Math.random() * 420, pan, first, 0);
    this.blip(
      1650 + Math.random() * 380,
      pan * 0.72,
      first * 0.45,
      0.1 + Math.random() * 0.09,
    );
  }

  private checkoutNearness(): number {
    const dx = this.playerX;
    const dz = this.playerZ - 5.6;
    const distance = Math.sqrt(dx * dx + dz * dz);
    return 0.35 + 0.65 * clamp(1 - distance / 26, 0, 1);
  }

  private blip(freq: number, pan: number, peak: number, delay: number): void {
    const ctx = this.ctx;
    if (!ctx || peak <= 0.0001) return;

    const start = ctx.currentTime + 0.01 + delay;

    const oscillator = ctx.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(freq, start);
    oscillator.frequency.exponentialRampToValueAtTime(freq * 0.97, start + 0.07);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 5200;
    lowpass.Q.value = 0.5;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.07 + Math.random() * 0.035);

    const panner = ctx.createStereoPanner();
    panner.pan.value = clamp(pan, -1, 1);

    const send = ctx.createGain();
    send.gain.value = 0.55;

    oscillator.connect(gain);
    gain.connect(lowpass);
    lowpass.connect(panner);
    panner.connect(this.master);
    panner.connect(send);
    send.connect(this.reverbInput);

    oscillator.start(start);
    oscillator.stop(start + 0.14);
  }

  private scheduleChime(dt: number): void {
    this.chimeTimer -= dt;
    if (this.chimeTimer > 0) return;

    this.chimeTimer = 180 + Math.random() * 180;

    const pan = (Math.random() * 2 - 1) * 0.18;
    this.bell(659.25, 0.018, 0, pan);
    this.bell(783.99, 0.014, 0.34, pan * 0.6);
  }

  private bell(freq: number, peak: number, delay: number, pan: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const start = ctx.currentTime + 0.01 + delay;

    const output = ctx.createGain();
    output.gain.setValueAtTime(0.0001, start);
    output.gain.exponentialRampToValueAtTime(peak, start + 0.012);
    output.gain.exponentialRampToValueAtTime(0.0001, start + 1.7);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 4200;
    lowpass.Q.value = 0.4;

    const panner = ctx.createStereoPanner();
    panner.pan.value = clamp(pan, -1, 1);

    const send = ctx.createGain();
    send.gain.value = 0.85;

    output.connect(lowpass);
    lowpass.connect(panner);
    panner.connect(this.master);
    panner.connect(send);
    send.connect(this.reverbInput);

    const partials: ReadonlyArray<readonly [ratio: number, level: number]> = [
      [1, 1],
      [2.01, 0.17],
      [2.98, 0.06],
    ];

    for (const [ratio, level] of partials) {
      const oscillator = ctx.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = freq * ratio;

      const partialGain = ctx.createGain();
      partialGain.gain.value = level;

      oscillator.connect(partialGain);
      partialGain.connect(output);
      oscillator.start(start);
      oscillator.stop(start + 1.85);
    }
  }

  // ---------------------------------------------------------------------------
  // Cart rattle — only when the player is moving fast
  // ---------------------------------------------------------------------------

  private scheduleCart(dt: number): void {
    if (this.playerSpeed <= 1.55) {
      this.cartTimer = 0.04;
      return;
    }

    this.cartTimer -= dt;
    if (this.cartTimer > 0) return;

    const excess = clamp((this.playerSpeed - 1.5) / 2.2, 0.15, 1);
    this.cartTimer = 0.085 + Math.random() * 0.11 - excess * 0.025;
    this.rattle(excess);
  }

  private rattle(excess: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const start = ctx.currentTime + 0.005;
    const duration = 0.02 + Math.random() * 0.02;

    const source = ctx.createBufferSource();
    source.buffer = this.noisePink;
    source.playbackRate.value = 1.2 + Math.random() * 0.5;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 2500 + Math.random() * 1800;
    bandpass.Q.value = 2.2;

    const gain = ctx.createGain();
    const peak = (0.07 + excess * 0.18) * (0.6 + Math.random() * 0.8);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    const panner = ctx.createStereoPanner();
    panner.pan.value = (Math.random() * 2 - 1) * 0.32;

    source.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(panner);
    panner.connect(this.master);

    const offset =
      Math.random() * Math.max(0.01, this.noisePink.duration - duration - 0.04);
    source.start(start, offset, duration + 0.01);
    source.stop(start + duration + 0.01);
  }
}
