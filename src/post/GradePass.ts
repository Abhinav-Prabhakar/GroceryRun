import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

/**
 * Final display-space grade: a restrained filmic look with warm highlights,
 * cool shadows, micro-grain and a soft vignette. Input is already tone-mapped
 * and sRGB-encoded by OutputPass.
 */
export class GradePass extends ShaderPass {
  declare uniforms: Record<string, THREE.IUniform>;

  constructor() {
    super({
      uniforms: {
        tDiffuse: { value: null },
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uExposure: { value: 1.0 },
        uContrast: { value: 1.025 },
        uSaturation: { value: 1.06 },
        uVignette: { value: 0.2 },
        uGrain: { value: 0.013 },
        uChroma: { value: 0.0006 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D tDiffuse;
        uniform float uTime;
        uniform vec2 uResolution;
        uniform float uExposure;
        uniform float uContrast;
        uniform float uSaturation;
        uniform float uVignette;
        uniform float uGrain;
        uniform float uChroma;
        varying vec2 vUv;

        float hash(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        void main() {
          vec2 centered = vUv - 0.5;
          float dist = length(centered);
          // lateral chromatic aberration, only visible toward the corners
          vec2 offs = centered * uChroma * dist;
          vec3 color;
          color.r = texture2D(tDiffuse, vUv + offs).r;
          color.g = texture2D(tDiffuse, vUv).g;
          color.b = texture2D(tDiffuse, vUv - offs).b;

          color *= uExposure;
          float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));

          // gentle split tone: cool shade, warm light
          color += vec3(0.004, 0.007, 0.011) * (1.0 - smoothstep(0.0, 0.45, luma));
          color *= mix(vec3(1.0), vec3(1.022, 1.002, 0.978), smoothstep(0.35, 1.0, luma));

          // contrast around photographic mid-grey
          color = (color - 0.5) * uContrast + 0.5;
          luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
          color = mix(vec3(luma), color, uSaturation);

          // vignette
          float vig = smoothstep(0.92, 0.28, dist * 1.22);
          color *= mix(1.0 - uVignette, 1.0, vig);

          // subtle shoulder roll-off to avoid harsh clipped highlights
          color = color / (1.0 + max(color - 1.0, 0.0) * 0.55);
          color = clamp(color, 0.0, 1.0);

          // fine grain, strongest in midtones
          float g = hash(vUv * uResolution + uTime * 60.0) - 0.5;
          color += g * uGrain * (1.0 - 0.55 * smoothstep(0.7, 1.0, dot(color, vec3(0.333))));
          // dither to prevent banding on the terrazzo gradients
          color += (hash(vUv * uResolution * 1.7 + 13.0) - 0.5) / 255.0;

          gl_FragColor = vec4(color, 1.0);
        }
      `,
    });
  }

  set time(t: number) {
    this.uniforms.uTime.value = t;
  }

  set resolution(v: THREE.Vector2) {
    this.uniforms.uResolution.value.copy(v);
  }
}
