# Ambience

Procedural soundscape for Meridian Market. One file, no audio assets, no network,
no dependencies — HVAC room tone, mains hum, three positional fridge compressors,
distant checkout beeps, a PA chime, terrazzo footsteps, a sliding-door whoosh and
a quiet cart rattle, all synthesised with Web Audio.

## Use

```ts
import { Ambience } from './audio/Ambience';

const audio = new Ambience();

// Start on a user gesture (click, keydown, pointer lock).
button.addEventListener('click', () => void audio.start());

// Once per frame, with the player's world pose.
audio.update(dt, {
  x: player.x,
  z: player.z,
  speed: player.speed,       // m/s
  heading: player.yaw,       // radians, Three.js rotation.y convention
  zone: 'aisle',             // informational; the engine uses x/z for space
});

// From the player controller.
audio.footstep('tile');      // 'tile' = terrazzo (brighter), 'concrete' = softer
audio.door();                // entering/leaving through the sliding doors
```

Volume defaults to a deliberately low `0.4`. The UI can expose `setVolume(0..1)`
and `setEnabled(bool)`; `stop()` fades out and suspends the context, and a later
`start()` resumes it. Calling `start()` more than once is safe.

```ts
audio.setVolume(0.5);
audio.setEnabled(false);
audio.stop();
```

## Layers

| Layer | Synthesis |
| --- | --- |
| Room tone | Looped brown noise, high-pass 32 Hz → low-pass 175 Hz, slow breathing LFO |
| Air | Pink noise through 5–8 kHz, gently swelled over ~24 s |
| Mains hum | 120 Hz triangle + faint 240 Hz sine, barely present |
| Fridges | Three low triangles (54.5 / 61.7 / 58.1 Hz + soft 2nd harmonic) with slow amplitude cycling, distance gain and heading-aware stereo pan (west and north banks) |
| Checkout | Two short 1.8–2.3 kHz sine blips, random pan/distance, every 8–25 s |
| PA | Two-note soft bell (E5 → G5) with three partials, every 3–6 min |
| Footsteps | Band-passed pink noise + low heel thump, 70–110 ms, brighter on tile |
| Doors | Band-pass noise sweep (280 Hz → 1.5 kHz → 480 Hz) + low seal thud |
| Carts | Tiny high-band noise ticks only while speed exceeds 1.5 m/s |

The beds and one-shots feed a generated ~1.2 s convolution reverb on a send,
with a high-passed, low-level wet return.

## Behaviour

- The `AudioContext` is created lazily inside `start()` and resumed there, so it
  satisfies autoplay policies; if Web Audio is unavailable the engine is a no-op.
- `visibilitychange` fades and suspends when the tab is hidden, then resumes when
  it is visible again.
- All gains are ramped (`setTargetAtTime` / envelope ramps), so there are no
  clicks when starting, stopping, muting or changing volume.
- `update()` performs no allocations: it decrements three timers, updates three
  fridge levels at ~12 Hz, and schedules one-shots only when their timer fires.
- Footsteps are rate-limited to 55 ms and each lasts at most 130 ms, bounding
  polyphony to three overlapping voices.
- Total CPU is designed to stay under 1 ms on the target machine (one convolver,
  a compressor, a handful of oscillators and filtered noise loops).

## Tuning

Levels are calibrated so the continuous bed sits around −50 dBFS at the default
volume, with fridges reaching about −45 dBFS when close and one-shots peaking
around −42 to −50 dBFS. Layer gains are literals just after each node is created
(search for `.gain.value`), with a comment at each layer boundary.
