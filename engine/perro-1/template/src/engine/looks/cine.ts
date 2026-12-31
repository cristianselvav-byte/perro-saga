// Estilo "cine" (Lechita 1.6): the soft, glossy, cinematic toy look. Turned on per video with "style": "cine" in
// story.json. It reuses every look preset and changes only how it is lit and finished:
//   - image-based light: a blurred environment built from the look's own sky, so every surface gets soft fill and a
//     gentle plastic sheen instead of flat hemisphere light
//   - softer, wider shadows, a stronger coloured rim light
//   - filmic tone curve, more glow, shallow depth of field, a light vignette and a warm/teal grade
//   - glowing motes drifting in the air (dust by day, fireflies at night)
// Everything stays a pure function of the frame number.
import * as THREE from "three";
import type { LookPreset } from "./index";
import { hash01 } from "../core/rng";

const luma = (hex: string) => { const c = new THREE.Color(hex); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; };
export const isNight = (look: LookPreset) => luma(look.sky.top) < 0.12;

/** the same look, re-finished for the cinematic style */
export const cineLook = (look: LookPreset): LookPreset => {
  const night = isNight(look), p = look.post, l = look.lights;
  const keyCol = new THREE.Color(l.key.color);
  const rimCol = night ? new THREE.Color("#7fb4ff") : new THREE.Color(l.hemi.sky).lerp(new THREE.Color("#ffffff"), 0.5);
  return {
    ...look,
    fog: { color: look.fog.color, density: look.fog.density * (night ? 1.15 : 0.8) },
    lights: {
      hemi: { ...l.hemi, intensity: l.hemi.intensity * (night ? 0.55 : 0.5) },
      key: { ...l.key, intensity: l.key.intensity * (night ? 1.05 : 1.12), soft: 0.22, color: "#" + keyCol.lerp(new THREE.Color("#ffd9b0"), night ? 0.1 : 0.18).getHexString() },
      rim: l.rim === null ? null : { color: l.rim?.color ?? "#" + rimCol.getHexString(), intensity: (l.rim?.intensity ?? l.key.intensity * 0.28) * 2.2 },
    },
    post: {
      ...p,
      toneMapping: "neutral",
      exposure: night ? 1.25 : 1.0,
      bloom: { strength: Math.max(0.55, p.bloom.strength * 1.8), radius: 0.8, threshold: night ? 0.55 : 0.78 },
      ao: { radius: 1.4, intensity: 1.0 },
      grade: {
        saturation: p.grade.saturation * (night ? 1.1 : 1.14),
        contrast: p.grade.contrast * (night ? 1.04 : 1.12),
        lift: [p.grade.lift[0] + 0.012, p.grade.lift[1] + 0.02, p.grade.lift[2] + 0.04],
        gain: [p.grade.gain[0] * 1.03, p.grade.gain[1], p.grade.gain[2] * 0.97],
        gamma: p.grade.gamma,
        vignette: 0.38,
      },
      dof: night ? { aperture: 0.0016, maxblur: 0.011 } : { aperture: 0.0011, maxblur: 0.008 },
    },
  };
};

/** blurred environment light made from the look's own sky + a bright patch where the key light comes from */
const envCache = new Map<string, THREE.Texture>();
export const cineEnvironment = (renderer: THREE.WebGLRenderer, look: LookPreset): THREE.Texture => {
  const k = JSON.stringify([look.sky.top, look.sky.horizon, look.lights.hemi, look.lights.key.color, look.lights.key.from]);
  const hit = envCache.get(k);
  if (hit) return hit;
  const s = new THREE.Scene();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uTop: { value: new THREE.Color(look.sky.top) }, uHor: { value: new THREE.Color(look.sky.horizon) }, uGround: { value: new THREE.Color(look.lights.hemi.ground) } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uTop, uHor, uGround; varying vec3 vDir;
      void main(){ float y = vDir.y; vec3 c = y > 0.0 ? mix(uHor, uTop, smoothstep(0.0, 0.6, y)) : mix(uHor, uGround, smoothstep(0.0, 0.25, -y));
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  s.add(dome);
  // the key light seen as a large soft window: gives every rounded surface a highlight on the lit side
  const key = new THREE.Mesh(new THREE.SphereGeometry(9, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(look.lights.key.color).multiplyScalar(2.2 + look.lights.key.intensity * 0.6) }));
  key.position.copy(new THREE.Vector3(...look.lights.key.from).normalize().multiplyScalar(40));
  s.add(key);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.035).texture;
  pm.dispose();
  envCache.set(k, tex);
  return tex;
};

/** a soft round dot, drawn once */
let DOT: THREE.Texture | null = null;
const dot = () => {
  if (DOT) return DOT;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!, grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.25, "rgba(255,255,255,0.75)"); grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  return (DOT = new THREE.CanvasTexture(c));
};

/** glowing motes floating around `focus`: slow, never repeating within a shot, pure function of the frame */
export const motes = (focus: THREE.Vector3, night: boolean, seed: number, count = night ? 90 : 45, radius = 13) => {
  const pos = new Float32Array(count * 3), base: [number, number, number, number][] = [];
  for (let i = 0; i < count; i++) {
    const a = hash01(i * 3 + 1, seed) * Math.PI * 2, r = Math.sqrt(hash01(i * 3 + 2, seed)) * radius;
    base.push([focus.x + Math.cos(a) * r, 0.6 + hash01(i * 3 + 3, seed) * 7.5, focus.z + Math.sin(a) * r - 2, hash01(i * 7 + 5, seed) * 100]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    map: dot(), size: night ? 0.32 : 0.13, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    color: night ? new THREE.Color("#ffd27a").multiplyScalar(2.4) : new THREE.Color("#fff6e0").multiplyScalar(1.3), opacity: night ? 0.95 : 0.55,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  const update = (f: number, cam?: THREE.Camera) => {
    for (let i = 0; i < count; i++) {
      const [x, y, z, ph] = base[i], t = f / 30 + ph;
      pos[i * 3] = x + Math.sin(t * 0.23) * 0.9 + Math.sin(t * 0.61) * 0.3;
      pos[i * 3 + 1] = y + Math.sin(t * 0.31) * 0.6 + (night ? Math.sin(t * 1.7) * 0.08 : 0);
      pos[i * 3 + 2] = z + Math.cos(t * 0.19) * 0.9;
      // a mote right in front of the lens becomes a big blurry disc: drop it out of sight
      if (cam) { const dx = pos[i * 3] - cam.position.x, dy = pos[i * 3 + 1] - cam.position.y, dz = pos[i * 3 + 2] - cam.position.z; if (dx * dx + dy * dy + dz * dz < 16) pos[i * 3 + 1] = -60; }
    }
    geo.attributes.position.needsUpdate = true;
    if (night) mat.opacity = 0.75 + 0.2 * Math.sin(f / 9);
  };
  update(0);
  return { object: pts, update };
};

// ---------------------------------------------------------------- Perro: one step past "cine"
/** Perro (v2, after his notes of Dec 30): characters keep the cine finish (rounder, glossy, focus on the hero), but
 *  daytime scenes stay vivid and clear like the old look: brighter fill, clean distance, less haze, faceted trees that
 *  read as drawn, a light depth of field so the town stays sharp. Night / dark looks keep the moody cine grade. */
export const perroLook = (look: LookPreset): LookPreset => {
  const c = cineLook(look), night = isNight(look), outdoor = look.sky.cloudCover > 0 || look.lights.key.from[1] < 0.9;
  const p = look.post, l = look.lights;
  const lens = { grain: night ? 0.022 : 0.012, chroma: 1.6, sharp: night ? 0.25 : 0.5 };
  const dofO = (p as { dofOverride?: { aperture: number; maxblur: number } }).dofOverride;
  if (night) return { ...c, post: { ...c.post, rays: undefined, lens, ...(dofO ? { dof: dofO } : {}) } };
  return {
    ...c,
    sky: outdoor ? { ...c.sky, cloudCover: Math.max(c.sky.cloudCover, 0.32), cloudLight: "#ffffff" } : c.sky,
    fog: { color: look.fog.color, density: look.fog.density * 0.55 },
    lights: {
      hemi: { ...l.hemi, intensity: l.hemi.intensity * 0.82 },
      key: { ...c.lights.key, intensity: l.key.intensity * 1.1, soft: 0.2 },
      rim: c.lights.rim,
    },
    post: {
      ...p,
      toneMapping: p.toneMapping, // the look's own curve: "neutral" flattened and reddened the day scenes
      exposure: p.exposure * 1.04,
      bloom: { strength: Math.max(0.32, p.bloom.strength * 1.3), radius: 0.55, threshold: 0.88 },
      ao: { radius: 1.2, intensity: 0.75 },
      grade: {
        saturation: p.grade.saturation * 1.08,
        contrast: p.grade.contrast * 1.05,
        lift: [p.grade.lift[0] + 0.004, p.grade.lift[1] + 0.006, p.grade.lift[2] + 0.01],
        gain: [...p.grade.gain],
        gamma: p.grade.gamma,
        vignette: 0.22,
      },
      dof: dofO ?? { aperture: 0.0009, maxblur: 0.0045 },
      rays: { strength: 0.45, decay: 0.955, density: 0.9, threshold: 0.8 },
      lens,
    },
  };
};

/** where the key light (the sun) sits on screen: [u, v, visibility 0..1]. Off screen it fades out instead of popping. */
export const sunOnScreen = (look: LookPreset, camera: THREE.PerspectiveCamera, out = new THREE.Vector3()): [number, number, number] => {
  out.set(...look.lights.key.from).normalize().multiplyScalar(500).add(camera.position).project(camera);
  if (out.z > 1) return [0.5, 1, 0];
  const u = out.x * 0.5 + 0.5, v = out.y * 0.5 + 0.5, edge = Math.max(Math.abs(out.x), Math.abs(out.y));
  return [u, v, Math.max(0, Math.min(1, (1.6 - edge) / 0.8))];
};
