// Post chain: scene (HDR, linear, MSAA x4) -> selective bloom -> tone map + sRGB -> display-space grade.
// No vignette, grain, chromatic aberration or depth of field: the reference has none.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
export interface PostParams {
  /** "none" | "aces" | "agx" | "neutral" | "reinhard" */
  toneMapping: string;
  exposure: number;
  bloom: { strength: number; radius: number; threshold: number };
  /** ambient occlusion (contact darkening in creases and under feet). radius in studs; omit or intensity 0 = off */
  ao?: { radius: number; intensity: number };
  /** 1.6 "cine": shallow depth of field. The focus distance is set every frame from the stage (Stage.focus). */
  dof?: { aperture: number; maxblur: number };
  /** Perro: light shafts from the sun through bright gaps (screen-space). strength 0 = off */
  rays?: { strength: number; decay: number; density: number; threshold: number };
  /** Perro: lens finish after the grade: film grain (0..), chromatic fringe at the edges (px at the corner) */
  lens?: { grain: number; chroma: number; sharp?: number };
  /** Display-space grade applied after tone mapping + sRGB encoding (like a video grade). */
  grade: {
    saturation: number;
    contrast: number;
    /** screen-blended into RGB (0..1 display units): lifts blacks / tints shadows */
    lift: [number, number, number];
    /** multiplies RGB: tints highlights */
    gain: [number, number, number];
    gamma: number;
    vignette: number;
  };
}

const TONE: Record<string, THREE.ToneMapping> = {
  none: THREE.NoToneMapping,
  aces: THREE.ACESFilmicToneMapping,
  agx: THREE.AgXToneMapping,
  neutral: THREE.NeutralToneMapping,
  reinhard: THREE.ReinhardToneMapping,
};

/** Final display-space grade: gain -> lift -> gamma -> contrast -> saturation -> vignette. */
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uSaturation: { value: 1 },
    uContrast: { value: 1 },
    uLift: { value: new THREE.Vector3() },
    uGain: { value: new THREE.Vector3(1, 1, 1) },
    uGamma: { value: 1 },
    uVignette: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uSaturation, uContrast, uGamma, uVignette;
    uniform vec3 uLift, uGain;
    varying vec2 vUv;
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      c = c * uGain + uLift * (1.0 - c);
      c = pow(max(c, 0.0), vec3(1.0 / uGamma));
      c = (c - 0.5) * uContrast + 0.5;
      float y = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(y), c, uSaturation);
      vec2 d = vUv - 0.5;
      c *= 1.0 - uVignette * dot(d, d) * 2.0;
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`,
};


/** Perro: screen-space light shafts (radial blur of the bright parts toward the sun), added on top. */
const RaysShader = {
  uniforms: { tDiffuse: { value: null }, uSun: { value: new THREE.Vector2(0.5, 0.8) }, uOn: { value: 0 }, uDecay: { value: 0.96 }, uDensity: { value: 0.85 }, uThreshold: { value: 0.8 }, uColor: { value: new THREE.Color(1, 0.9, 0.75) } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform vec2 uSun; uniform float uOn, uDecay, uDensity, uThreshold; uniform vec3 uColor; varying vec2 vUv;
    void main() {
      vec4 base = texture2D(tDiffuse, vUv);
      if (uOn <= 0.0) { gl_FragColor = base; return; }
      vec2 d = (vUv - uSun) * uDensity / 48.0; vec2 p = vUv; float w = 1.0; vec3 acc = vec3(0.0);
      for (int i = 0; i < 48; i++) { p -= d; vec3 c = texture2D(tDiffuse, clamp(p, 0.0, 1.0)).rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        acc += c * smoothstep(uThreshold, uThreshold + 0.6, l) * w; w *= uDecay; }
      gl_FragColor = vec4(base.rgb + acc / 48.0 * uOn * uColor, base.a);
    }`,
};

/** Perro: lens finish: fine film grain that changes every frame (seeded by the frame number) and a slight colour fringe at the edges. */
const LensShader = {
  uniforms: { tDiffuse: { value: null }, uFrame: { value: 0 }, uGrain: { value: 0 }, uChroma: { value: 0 }, uSharp: { value: 0 }, uRes: { value: new THREE.Vector2(720, 1280) } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uFrame, uGrain, uChroma, uSharp; uniform vec2 uRes; varying vec2 vUv;
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uFrame * 0.6180339) * 43758.5453); }
    void main() {
      vec2 d = vUv - 0.5; vec2 off = d * length(d) * 2.0 * uChroma / uRes;
      vec3 c = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      vec2 px = 1.0 / uRes;
      vec3 blur = (texture2D(tDiffuse, vUv + vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv + vec2(0.0, px.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, px.y)).rgb) * 0.25;
      c += (c - blur) * uSharp; // crisper edges on houses, posts and leaves
      float y = dot(c, vec3(0.2126, 0.7152, 0.0722));
      float n = (h(floor(vUv * uRes)) + h(floor(vUv * uRes) + 17.0) - 1.0) * uGrain * (1.0 - y * 0.6);
      gl_FragColor = vec4(clamp(c + n, 0.0, 1.0), 1.0);
    }`,
};

/** tone mapping lives on the renderer, so it is re-applied whenever the active shot changes */
export function applyToneMapping(gl: THREE.WebGLRenderer, post: PostParams): void {
  gl.setPixelRatio(1);
  gl.outputColorSpace = THREE.SRGBColorSpace;
  gl.toneMapping = TONE[post.toneMapping] ?? THREE.NoToneMapping;
  gl.toneMappingExposure = post.exposure;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
}

/**
 * Scene (HDR, linear, MSAA x4) -> bloom -> tone map + sRGB -> grade.
 * Returns a composer; call composer.render() once per frame.
 */
export function makePipeline(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  width: number,
  height: number,
  post: PostParams,
): EffectComposer {
  applyToneMapping(gl, post);

  const target = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(gl, target);
  composer.setPixelRatio(1);
  composer.setSize(width, height);
  composer.addPass(new RenderPass(scene, camera));
  if (post.ao && post.ao.intensity > 0) {
    // The pass builds its sampling-noise texture from Math.random, which differs in every render tab. Feed it a
    // seeded generator while it is constructed so every tab gets the same texture.
    const realRandom = Math.random;
    let s = 0x2f6e2b1;
    Math.random = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const ao = new GTAOPass(scene, camera, width, height);
    Math.random = realRandom;
    // The pass re-renders the scene with a normal material. Sprites, transparent objects and anything that does not
    // write depth (sky dome, glows, mist) must sit that out, or they occlude like solid walls.
    const hidden: THREE.Object3D[] = [];
    const pass = ao as unknown as { _overrideVisibility: () => void; _restoreVisibility: () => void };
    pass._overrideVisibility = () => {
      scene.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
        const mats = m ? (Array.isArray(m) ? m : [m]) : [];
        const skip = (o as THREE.Sprite).isSprite || (o as THREE.Points).isPoints || (o as THREE.Line).isLine || mats.some((x) => x.transparent || !x.depthWrite);
        if (skip && o.visible) { o.visible = false; hidden.push(o); }
      });
    };
    pass._restoreVisibility = () => { hidden.forEach((o) => (o.visible = true)); hidden.length = 0; };
    ao.updateGtaoMaterial({ radius: post.ao.radius, distanceExponent: 1, thickness: 1, scale: 1, samples: 16 });
    ao.blendIntensity = post.ao.intensity;
    composer.addPass(ao);
  }
  if (post.dof) {
    const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: post.dof.aperture, maxblur: post.dof.maxblur });
    composer.addPass(bokeh);
    (composer as unknown as { bokeh?: BokehPass }).bokeh = bokeh;
  }
  if (post.bloom.strength > 0) {
    composer.addPass(
      new UnrealBloomPass(new THREE.Vector2(width, height), post.bloom.strength, post.bloom.radius, post.bloom.threshold),
    );
  }
  if (post.rays && post.rays.strength > 0) {
    const rays = new ShaderPass(RaysShader);
    Object.assign(rays.uniforms.uDecay, { value: post.rays.decay }); Object.assign(rays.uniforms.uDensity, { value: post.rays.density }); Object.assign(rays.uniforms.uThreshold, { value: post.rays.threshold });
    (rays as unknown as { strength: number }).strength = post.rays.strength;
    composer.addPass(rays);
    (composer as unknown as { rays?: ShaderPass }).rays = rays;
  }
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader);
  grade.uniforms.uSaturation.value = post.grade.saturation;
  grade.uniforms.uContrast.value = post.grade.contrast;
  grade.uniforms.uLift.value.set(...post.grade.lift);
  grade.uniforms.uGain.value.set(...post.grade.gain);
  grade.uniforms.uGamma.value = post.grade.gamma;
  grade.uniforms.uVignette.value = post.grade.vignette;
  composer.addPass(grade);
  if (post.lens) {
    const lens = new ShaderPass(LensShader);
    lens.uniforms.uGrain.value = post.lens.grain; lens.uniforms.uChroma.value = post.lens.chroma; lens.uniforms.uSharp.value = post.lens.sharp ?? 0; lens.uniforms.uRes.value.set(width, height);
    composer.addPass(lens);
    (composer as unknown as { lens?: ShaderPass }).lens = lens;
  }
  return composer;
}
