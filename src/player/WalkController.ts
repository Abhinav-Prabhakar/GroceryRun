import * as THREE from 'three';
import { clamp, damp } from '../utils/seed';

export type Collider = { x0: number; x1: number; z0: number; z1: number; tag?: string };

/**
 * Circle-vs-AABB collision with sliding. The store is a flat plane so this is
 * both cheap and pleasantly simple.
 */
export class CollisionWorld {
  rects: Collider[] = [];

  addRect(x0: number, x1: number, z0: number, z1: number, tag?: string) {
    this.rects.push({ x0, x1, z0, z1, tag });
  }

  addBox(cx: number, cz: number, w: number, d: number, tag?: string) {
    this.addRect(cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2, tag);
  }

  resolve(pos: THREE.Vector2, radius: number) {
    for (let iter = 0; iter < 3; iter++) {
      let moved = false;
      for (const r of this.rects) {
        const nx = clamp(pos.x, r.x0, r.x1);
        const nz = clamp(pos.y, r.z0, r.z1);
        let dx = pos.x - nx;
        let dz = pos.y - nz;
        const d2 = dx * dx + dz * dz;
        if (d2 < radius * radius) {
          if (d2 > 1e-8) {
            const d = Math.sqrt(d2);
            const push = radius - d;
            pos.x += (dx / d) * push;
            pos.y += (dz / d) * push;
          } else {
            // centre inside: push out through the nearest face
            const left = pos.x - r.x0;
            const right = r.x1 - pos.x;
            const back = pos.y - r.z0;
            const front = r.z1 - pos.y;
            const m = Math.min(left, right, back, front);
            if (m === left) pos.x = r.x0 - radius;
            else if (m === right) pos.x = r.x1 + radius;
            else if (m === back) pos.y = r.z0 - radius;
            else pos.y = r.z1 + radius;
          }
          moved = true;
        }
      }
      if (!moved) break;
    }
  }
}

export type PlayerState = {
  x: number;
  z: number;
  speed: number;
  heading: number;
  zone: string;
  moving: boolean;
  sprinting: boolean;
};

type WalkOptions = {
  collision: CollisionWorld;
  camera: THREE.PerspectiveCamera;
  dom: HTMLElement;
  zoneAt: (x: number, z: number) => string;
  onFootstep?: (surface: 'tile' | 'concrete') => void;
  onLockChange?: (locked: boolean) => void;
};

/**
 * First-person walking rig. Pointer lock for look, WASD for motion, subtle
 * gait (bob + sway) and collision sliding. Camera is a child of the rig.
 */
export class WalkController {
  enabled = false;
  yaw: number;
  pitch: number;
  position = new THREE.Vector2(0, 10.4);
  velocity = new THREE.Vector2();
  speed = 0;
  radius = 0.3;
  eyeHeight = 1.62;
  baseY = 0;
  /** The route preview drives the rig along a path instead of the keyboard. */
  guided = false;
  guidedSpeed = 0;

  private opts: WalkOptions;
  private keys = new Set<string>();
  private bobPhase = 0;
  private bobAmount = 0;
  private stepCooldown = 0;
  private mouseSensitivity = 1;
  private head = new THREE.Object3D();
  private fps = false;
  private sprinting = false;
  private pitchTarget: number;
  private yawTarget: number;
  private lookSmoothing = 1;

  constructor(opts: WalkOptions, pose: { x: number; z: number; yaw: number; pitch?: number } = { x: 0, z: 10.4, yaw: Math.PI, pitch: 0 }) {
    this.opts = opts;
    this.position.set(pose.x, pose.z);
    this.yaw = pose.yaw;
    this.pitch = pose.pitch ?? 0;
    this.yawTarget = this.yaw;
    this.pitchTarget = this.pitch;
    this.head.position.set(0, this.eyeHeight, 0);
    opts.camera.rotation.set(0, 0, 0);
    opts.camera.position.set(0, 0, 0);
    opts.camera.rotation.order = 'YXZ';
    this.head.add(opts.camera);

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    window.addEventListener('blur', this.onBlur);
  }

  get cameraObject() {
    return this.head;
  }

  attach(parent: THREE.Object3D) {
    parent.add(this.head);
    this.head.position.set(this.position.x, this.baseY + this.eyeHeight, this.position.y);
    this.applyLook();
  }

  setBaseY(y: number) {
    this.baseY = y;
    this.head.position.y = y + this.eyeHeight;
  }

  setCollision(collision: CollisionWorld) {
    this.opts.collision = collision;
  }

  setPose(x: number, z: number, yaw: number, pitch = 0) {
    this.guided = false;
    this.guidedSpeed = 0;
    this.position.set(x, z);
    this.yaw = this.yawTarget = yaw;
    this.pitch = this.pitchTarget = pitch;
    this.velocity.set(0, 0);
    this.speed = 0;
    this.applyLook();
  }

  /** Follow a route: position and gaze come from the tour, gait still bobs. */
  setGuidedPose(x: number, z: number, yaw: number, pitch = 0) {
    this.guided = true;
    this.position.set(x, z);
    this.yaw = this.yawTarget = yaw;
    this.pitch = this.pitchTarget = pitch;
    this.velocity.set(0, 0);
  }

  setGuided(on: boolean) {
    this.guided = on;
    if (!on) this.guidedSpeed = 0;
    this.keys.clear();
  }

  setSensitivity(v: number) {
    this.mouseSensitivity = v;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) this.keys.clear();
  }

  requestLock() {
    this.opts.dom.requestPointerLock?.();
  }

  private onPointerLockChange = () => {
    const locked = document.pointerLockElement === this.opts.dom;
    this.opts.onLockChange?.(locked);
  };

  private onBlur = () => this.keys.clear();

  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.enabled) return;
    this.keys.add(e.code);
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft'].includes(e.code)) {
      e.preventDefault();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onMouseMove = (e: MouseEvent) => {
    if (document.pointerLockElement !== this.opts.dom) return;
    if (!this.enabled) return;
    const s = 0.0021 * this.mouseSensitivity;
    this.yawTarget -= e.movementX * s;
    this.pitchTarget -= e.movementY * s;
    this.pitchTarget = clamp(this.pitchTarget, -1.3, 1.3);
    // a little smoothing removes jitter while retaining snap
    this.lookSmoothing = 0.0;
  };

  private applyLook() {
    this.head.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }

  update(dt: number): PlayerState {
    const o = this.opts;
    const k = this.keys;

    // look smoothing (also enables smooth poses / cinematic pans)
    this.lookSmoothing = Math.min(1, this.lookSmoothing + dt * 22);
    const lookT = 1 - Math.pow(1 - 0.55, dt * 60);
    this.yaw = damp(this.yaw, this.yawTarget, 28, dt);
    this.pitch = damp(this.pitch, this.pitchTarget, 28, dt);

    const forward = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    const strafe = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    this.sprinting = k.has('ShiftLeft') || k.has('ShiftRight');

    if (this.guided) {
      // The tour owns position and gaze. Keep the gait so it still reads as
      // walking rather than a camera sliding through the aisles.
      this.velocity.set(0, 0);
      this.speed = this.guidedSpeed;
    } else {
      const sin = Math.sin(this.yaw);
      const cos = Math.cos(this.yaw);
      // forward is -Z rotated by yaw
      let wishX = -sin * forward + cos * strafe;
      let wishZ = -cos * forward - sin * strafe;
      const wishLen = Math.hypot(wishX, wishZ);
      if (wishLen > 1) {
        wishX /= wishLen;
        wishZ /= wishLen;
      }

      const targetSpeed = this.sprinting ? 3.0 : 1.45;
      const accel = this.enabled ? 14 : 0;
      this.velocity.x = damp(this.velocity.x, wishX * targetSpeed, accel, dt);
      this.velocity.y = damp(this.velocity.y, wishZ * targetSpeed, accel, dt);
      if (Math.abs(this.velocity.x) < 0.002) this.velocity.x = 0;
      if (Math.abs(this.velocity.y) < 0.002) this.velocity.y = 0;

      this.position.x += this.velocity.x * dt;
      this.position.y += this.velocity.y * dt;
      o.collision.resolve(this.position, this.radius);

      this.speed = Math.hypot(this.velocity.x, this.velocity.y);
    }

    // gait
    const moving = this.speed > 0.12;
    const bobTarget = moving ? Math.min(1, this.speed / 1.45) : 0;
    this.bobAmount = damp(this.bobAmount, bobTarget, 8, dt);
    this.bobPhase += this.speed * dt * (this.sprinting ? 5.2 : 6.3);
    const bob = Math.sin(this.bobPhase) * 0.013 * this.bobAmount;
    const sway = Math.cos(this.bobPhase * 0.5) * 0.018 * this.bobAmount;
    const roll = Math.cos(this.bobPhase * 0.5) * 0.0035 * this.bobAmount;
    this.head.position.x = this.position.x + sway * 0.22;
    this.head.position.z = this.position.y;
    this.head.position.y = this.baseY + this.eyeHeight + bob;
    this.head.rotation.set(this.pitch, this.yaw, roll, 'YXZ');

    this.stepCooldown -= dt;
    if (moving && this.stepCooldown <= 0) {
      const surface = this.position.y > 12.2 ? 'tile' : 'tile';
      o.onFootstep?.(surface);
      this.stepCooldown = this.sprinting ? 0.29 : 0.44;
    }

    const zone = o.zoneAt(this.position.x, this.position.y);
    return {
      x: this.position.x,
      z: this.position.y,
      speed: this.speed,
      heading: this.yaw,
      zone,
      moving,
      sprinting: this.sprinting,
    };
  }
}
