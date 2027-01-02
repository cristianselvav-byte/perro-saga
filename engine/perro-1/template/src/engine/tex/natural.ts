// Lechita 1.2 — natural surfaces: floors, plaster, wood and roof tiles that do not look repeated or plastic.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { hash01, rng } from "../core/rng";
import { makeCanvas } from "./textures";
import { coursedStones, fieldFromCanvas, noiseField, reliefMaterial, type Field, type ReliefOpts } from "./relief";

/** breaks the visible tiling of a big surface: slow light/dark and warm/cool patches computed in world space */
export const macro = <M extends THREE.MeshStandardMaterial>(m: M, amount = 0.3, size = 14, tint = "#8a6a44"): M => {
  const t = new THREE.Color(tint);
  m.onBeforeCompile = (s) => {
    s.uniforms.uMacro = { value: new THREE.Vector3(t.r, t.g, t.b) };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMac;").replace("#include <project_vertex>", "#include <project_vertex>\nvec4 mw = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nmw = instanceMatrix * mw;\n#endif\nvMac = (modelMatrix * mw).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vMac; uniform vec3 uMacro;
      float mh(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float mn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mh(i), mh(i + vec2(1, 0)), f.x), mix(mh(i + vec2(0, 1)), mh(i + vec2(1, 1)), f.x), f.y); }
      float mf(vec2 p) { return mn(p) * 0.55 + mn(p * 2.7 + 9.1) * 0.3 + mn(p * 7.3 + 3.7) * 0.15; }`)
      .replace("#include <map_fragment>", `#include <map_fragment>
      { vec2 q = (vMac.xz + vec2(vMac.y * 0.7, vMac.y * 0.3)) / ${size.toFixed(1)};
        float a = mf(q), b = mf(q * 1.9 + 41.0);
        diffuseColor.rgb *= 1.0 + (a - 0.5) * ${(amount * 2).toFixed(3)};
        diffuseColor.rgb = mix(diffuseColor.rgb, uMacro * (0.6 + a * 0.6), smoothstep(0.55, 0.85, b) * ${(amount * 0.9).toFixed(3)}); }`);
  };
  m.customProgramCacheKey = () => `macro${amount}_${size}`;
  return m;
};

export type Piso = "adoquin" | "piedra" | "tierra" | "arena" | "loseta" | "madera" | "pasto";
const memo = new Map<string, { c: HTMLCanvasElement; f: Field }>();
const copy = (c: HTMLCanvasElement) => { const k = makeCanvas(c.width, c.height); k.ctx.drawImage(c, 0, 0); return k.canvas; };
const keep = (key: string, make: () => { c: HTMLCanvasElement; f: Field }) => { let v = memo.get(key); if (!v) memo.set(key, (v = make())); return { c: copy(v.c), f: { data: new Float32Array(v.f.data), size: v.f.size } }; };
const mixHex = (a: string, b: string, t: number, k = 1) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).multiplyScalar(k).getHexString();
/** adds fine grain to a drawing and returns it with its height field */
const finish = (c: HTMLCanvasElement, seed: number, grain: number) => {
  const S = c.width, g = c.getContext("2d")!, f = fieldFromCanvas(c), n = noiseField(S, seed, 64, 3), im = g.getImageData(0, 0, S, S);
  for (let i = 0; i < S * S; i++) { const k = 1 + (n.data[i] - 0.5) * grain; for (let j = 0; j < 3; j++) im.data[i * 4 + j] *= k; f.data[i] = Math.min(1, f.data[i] * 0.85 + (n.data[i] - 0.5) * 0.3 * grain + 0.05); }
  g.putImageData(im, 0, 0);
  return { c, f };
};
const DEF: Record<Piso, [string, string, string]> = { // light, dark, joint
  adoquin: ["#a9a097", "#867c74", "#4c443d"], piedra: ["#c2b196", "#978670", "#7a6a56"], tierra: ["#b08a5e", "#80603f", "#5d452c"], arena: ["#dcc79c", "#bfa678", "#a08a60"],
  loseta: ["#d8cdb8", "#a8503c", "#7a7064"], madera: ["#a87a4c", "#7c5531", "#3e2918"], pasto: ["#7d9a4c", "#4f6e30", "#3b5424"],
};
const draw = (kind: Piso, [light, dark, joint]: [string, string, string], seed: number) => keep(kind + light + dark + joint + seed, () => {
  const S = 1024, { canvas, ctx: g } = makeCanvas(S), r = rng(seed);
  g.fillStyle = joint; g.fillRect(0, 0, S, S);
  if (kind === "adoquin") { // interlocking hexagon pavers, each with its own shade, worn edge and a lit rim
    const cols = 10, w = S / cols, rows = 12, h = S / rows, hex = (x: number, y: number, k: number) => { g.beginPath(); ([[0, -0.66], [0.5, -0.33], [0.5, 0.33], [0, 0.66], [-0.5, 0.33], [-0.5, -0.33]] as const).forEach(([a, b], i) => (i ? g.lineTo(x + a * w * k, y + b * h * k) : g.moveTo(x + a * w * k, y + b * h * k))); g.closePath(); };
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const u = hash01((j % rows) * 31 + (i % cols), seed), x = (i + (j % 2) * 0.5) * w, y = j * h;
      for (const ox of i === cols || (i === 0) ? [0, i === 0 ? S : -S] : [0]) { g.fillStyle = mixHex(dark, light, u, 0.8); hex(x + ox, y, 0.95); g.fill(); g.fillStyle = mixHex(dark, light, u); hex(x + ox, y, 0.86); g.fill(); }
    }
  } else if (kind === "piedra") {
    const st = coursedStones(S, seed, { rows: 17, width: [0.95, 1.7], rowVar: 0.18, joint: 0.07, round: 0.36, wobble: 0.16 }), im = g.createImageData(S, S), a = new THREE.Color(dark), b = new THREE.Color(light), m = new THREE.Color(joint), c = new THREE.Color();
    for (let i = 0; i < S * S; i++) { c.copy(m).lerp(a.clone().lerp(b, hash01(st.id[i], seed)), Math.min(1, st.height.data[i] * 2.2)); const h = c.getHex(); im.data[i * 4] = h >> 16; im.data[i * 4 + 1] = (h >> 8) & 255; im.data[i * 4 + 2] = h & 255; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    const out = finish(canvas, seed + 1, 0.35);
    for (let i = 0; i < S * S; i++) out.f.data[i] = st.height.data[i] * 0.85 + out.f.data[i] * 0.15;
    return out;
  } else if (kind === "loseta") { // patterned cement tiles
    const n = 4, w = S / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      g.save(); g.translate((i + 0.5) * w, (j + 0.5) * w); g.fillStyle = light; g.fillRect(-w / 2 + 3, -w / 2 + 3, w - 6, w - 6);
      g.fillStyle = dark; for (let q = 0; q < 4; q++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(-w / 2 + 3, -w / 2 + 3); g.lineTo(-w * 0.12, -w / 2 + 3); g.quadraticCurveTo(-w * 0.16, -w * 0.16, -w / 2 + 3, -w * 0.12); g.fill(); g.beginPath(); g.ellipse(0, -w * 0.2, w * 0.07, w * 0.15, 0, 0, 7); g.fill(); }
      g.fillStyle = "#3f6b73"; g.beginPath(); g.arc(0, 0, w * 0.085, 0, 7); g.fill(); g.restore();
    }
  } else if (kind === "madera") {
    const n = 8, h = S / n;
    for (let j = 0; j < n; j++) { const cut = r() * S; for (const [x, w] of [[0, cut], [cut, S - cut]]) { g.fillStyle = mixHex(dark, light, r()); g.fillRect(x + 2, j * h + 3, w - 4, h - 6); }
      g.strokeStyle = dark; for (let k = 0; k < 9; k++) { g.globalAlpha = 0.15 + r() * 0.25; g.lineWidth = 1 + r() * 2; const y = (j + 0.1 + r() * 0.8) * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(S * 0.3, y + (r() - 0.5) * 18, S * 0.6, y + (r() - 0.5) * 18, S, y); g.stroke(); } g.globalAlpha = 1; }
  } else { // loose ground: soil, sand, grass
    const n = noiseField(S, seed, 5, 6), im = g.createImageData(S, S), a = new THREE.Color(dark), b = new THREE.Color(light), c = new THREE.Color();
    for (let i = 0; i < S * S; i++) { c.copy(a).lerp(b, Math.min(1, Math.max(0, (n.data[i] - 0.5) * 1.7 + 0.55))); const h = c.getHex(); im.data[i * 4] = h >> 16; im.data[i * 4 + 1] = (h >> 8) & 255; im.data[i * 4 + 2] = h & 255; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    const blade = kind === "pasto";
    for (let i = 0; i < (blade ? 9000 : kind === "tierra" ? 900 : 250); i++) {
      const x = r() * S, y = r() * S; g.globalAlpha = 0.25 + r() * 0.5;
      if (blade) { g.strokeStyle = mixHex(dark, light, r() * 1.3); g.lineWidth = 1.5 + r() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 14, y - 8 - r() * 16); g.stroke(); }
      else { const q = 1.5 + r() * r() * 8; g.fillStyle = joint; g.beginPath(); g.ellipse(x + 1.5, y + 2, q, q * 0.7, r() * 3, 0, 7); g.fill(); g.fillStyle = mixHex(dark, "#cfc4b4", r()); g.beginPath(); g.ellipse(x, y, q, q * 0.7, r() * 3, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1;
  }
  return finish(canvas, seed + 1, kind === "madera" || kind === "loseta" ? 0.18 : 0.3);
});
const FEEL: Record<Piso, { tile: number; o: Omit<ReliefOpts, "repeat">; macro: number }> = { // studs per texture tile, relief, patchiness
  adoquin: { tile: 13, o: { strength: 1.5, cavity: 0.15, roughness: 0.72 }, macro: 0.32 }, piedra: { tile: 15, o: { strength: 2.0, cavity: 0.22, roughness: 0.78 }, macro: 0.34 },
  tierra: { tile: 22, o: { strength: 2.2, cavity: 0.15, roughness: 0.96 }, macro: 0.4 }, arena: { tile: 26, o: { strength: 1.6, cavity: 0.05, roughness: 0.95 }, macro: 0.2 },
  loseta: { tile: 9, o: { strength: 0.5, cavity: 0.05, roughness: 0.38 }, macro: 0.12 }, madera: { tile: 10, o: { strength: 1.1, cavity: 0.2, roughness: 0.6 }, macro: 0.2 }, pasto: { tile: 16, o: { strength: 2.2, cavity: 0.25, roughness: 0.95 }, macro: 0.4 },
};
/** a floor material for a surface of w x d studs. colours = [light, dark, joint] */
export const pisoMaterial = (kind: Piso, w: number, d: number, colours?: string[], seed = 7) => {
  const q = FEEL[kind], { c, f } = draw(kind, (colours as [string, string, string]) ?? DEF[kind], seed);
  return macro(reliefMaterial(c, f, { ...q.o, repeat: [w / q.tile, d / q.tile] }), q.macro);
};
export const piso = (scene: THREE.Object3D, kind: Piso, w: number, d: number, at: [number, number, number] = [0, 0, 0], colours?: string[]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), pisoMaterial(kind, w, d, colours));
  m.rotation.x = -Math.PI / 2; m.position.set(...at); m.receiveShadow = true; scene.add(m);
  return m;
};
/** painted plaster: soft mottling, trowel marks and a few stains; white, so the material colour tints it */
export const yeso = (color: string, seed = 3) => {
  const { c, f } = keep("yeso" + seed, () => {
    const S = 512, { canvas, ctx: g } = makeCanvas(S), n = noiseField(S, seed, 4, 6), im = g.createImageData(S, S);
    for (let i = 0; i < S * S; i++) { const v = 205 + n.data[i] * 70; im.data[i * 4] = v; im.data[i * 4 + 1] = v; im.data[i * 4 + 2] = v - 3; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    return { c: canvas, f: { data: n.data, size: S } };
  });
  const m = macro(reliefMaterial(c, f, { repeat: [2, 1], strength: 1.6, cavity: 0, roughness: 0.92 }), 0.14, 7, "#6e6256");
  m.color.set(color); return m;
};
/** curved clay roof tiles running down the slope (v) */
export const teja = (light: string, dark: string, repeat: [number, number] = [3, 2], sheet = false) => { // sheet = corrugated metal: long unbroken ribs
  const { c, f } = keep("teja" + light + dark + sheet, () => {
    const S = 512, { canvas, ctx: g } = makeCanvas(S), im = g.createImageData(S, S), h = new Float32Array(S * S), a = new THREE.Color(dark), b = new THREE.Color(light), q = new THREE.Color(), nx = 10, ny = 6;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const cx = (x / S) * nx, i = Math.floor(cx), cy = sheet ? (y / S) * 0.98 + 0.01 : (y / S) * ny + (i % 2) * 0.5, j = Math.floor(cy) % ny, u = cx - i, v = cy - Math.floor(cy), k = y * S + x;
      h[k] = Math.sin(Math.PI * u) * 0.75 + v * 0.25;
      q.copy(a).lerp(b, hash01(sheet ? j : i * 17 + j, 5)).multiplyScalar(0.6 + 0.4 * Math.sin(Math.PI * u) - (v < 0.07 && !sheet ? 0.25 : 0));
      const e = q.getHex(); im.data[k * 4] = e >> 16; im.data[k * 4 + 1] = (e >> 8) & 255; im.data[k * 4 + 2] = e & 255; im.data[k * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return { c: canvas, f: { data: h, size: S } };
  });
  return macro(reliefMaterial(c, f, { repeat, strength: 4, cavity: 0.2, roughness: sheet ? 0.45 : 0.85 }), sheet ? 0.22 : 0.3, 9, sheet ? "#8a5a40" : "#4a3a30");
};

/** collects boxes by material and draws each material as one instanced mesh, so a detailed street stays cheap */
/** Perro: sets are built from soft, bevelled pieces instead of hard cubes (set in reel.ts from the file's style) */
export const loteStyle = { soft: false };
export class Lote {
  private m = new Map<THREE.Material, THREE.Matrix4[]>();
  constructor(private base = new THREE.Matrix4()) {}
  en(base: THREE.Matrix4) { this.base = base; return this; }
  box(mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number, rx = 0, ry = 0, rz = 0) {
    const t = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(w, h, d)).premultiply(this.base);
    if (!this.m.has(mat)) this.m.set(mat, []);
    this.m.get(mat)!.push(t); return this;
  }
  a(scene: THREE.Object3D) {
    if (loteStyle.soft) { // one merged mesh per material, each piece with its own rounded edges (in world units, not stretched)
      const pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
      for (const [mat, l] of this.m) {
        const parts = l.map((t) => {
          t.decompose(pos, q, sc); const [w, h, d] = [Math.abs(sc.x), Math.abs(sc.y), Math.abs(sc.z)];
          const rad = Math.min(0.4, Math.min(w, h, d) * 0.42);
          const g = rad > 0.015 ? new RoundedBoxGeometry(w, h, d, 2, rad) : new THREE.BoxGeometry(w, h, d);
          const out = g; // keep the smooth bevel normals
          out.applyMatrix4(new THREE.Matrix4().compose(pos, q, new THREE.Vector3(Math.sign(sc.x) || 1, Math.sign(sc.y) || 1, Math.sign(sc.z) || 1)));
          return out;
        });
        const merged = mergeGeometries(parts, false); if (!merged) continue;
        const m = new THREE.Mesh(merged, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
      }
      return;
    }
    for (const [mat, l] of this.m) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, l.length); l.forEach((t, i) => im.setMatrixAt(i, t)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im); }
  }
}
export const mate = (color: string, roughness = 0.85, glow = 0) => new THREE.MeshStandardMaterial({ color, roughness, emissive: glow ? color : "#000000", emissiveIntensity: glow });
