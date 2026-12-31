// Lechita 1.5 — places in Nicaragua: granada (colonial street), ometepe (lake shore with two volcanoes), pulperia
// (corner shop front) and patio (back yard with a wood stove). Actors stand near the origin, camera on +Z.
import * as THREE from "three";
import { rng } from "../core/rng";
import { Lote, macro, mate, piso, teja, yeso } from "../tex/natural";
import { makeCanvas, toTexture } from "../tex/textures";
import { vfx, type Vfx } from "../vfx";
import { buildCalle, CALLE, type CalleParams } from "./calle";

/** a wooded volcano with a bare top and a cap of cloud */
export const volcan = (scene: THREE.Object3D, x: number, z: number, h: number, r: number, seed: number, cloud = true) => {
  const g = new THREE.CylinderGeometry(r * 0.085, r, h, 72, 30, true), pos = g.getAttribute("position"), col: number[] = [], c = new THREE.Color(), lo = new THREE.Color("#5f8a4a"), mid = new THREE.Color("#4d6f4c"), hi = new THREE.Color("#7a7068"), haze = new THREE.Color("#9db8d6"), q = rng(seed), ph = [q() * 6, q() * 6, q() * 6];
  for (let i = 0; i < pos.count; i++) {
    const X = pos.getX(i), Z = pos.getZ(i), u = pos.getY(i) / h + 0.5, a = Math.atan2(Z, X), k = Math.pow(1 - u, 1.75) * 0.93 + 0.085, ridge = 1 + 0.06 * (1 - u) * (Math.sin(a * 9 + ph[0]) + 0.6 * Math.sin(a * 17 + ph[1] + u * 4)), R = r * k * ridge;
    pos.setXYZ(i, Math.cos(a) * R, u * h, Math.sin(a) * R);
    c.copy(u < 0.45 ? lo : mid).lerp(u < 0.45 ? mid : hi, u < 0.45 ? u / 0.45 : Math.min(1, (u - 0.45) / 0.35)).multiplyScalar(0.92 + 0.12 * Math.sin(a * 17 + ph[1] + u * 4)).lerp(haze, 0.3 + 0.12 * (1 - u)); col.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, macro(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, fog: false }), 0.35, 34, "#3d5a34")); m.position.set(x, -2, z); scene.add(m);
  if (cloud) for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(r * (0.05 + q() * 0.05), 16, 10), new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#aab4c8", emissiveIntensity: 0.5, transparent: true, opacity: 0.8, roughness: 1, fog: false })); s.position.set(x + (i - 1.5) * r * 0.075, h * (0.8 + q() * 0.05), z + r * 0.16 + q() * 6); s.scale.y = 0.36; scene.add(s); }
};
/** painted sign board */
export const letrero = (text: string, w: number, h: number, bg = "#f5d23c", fg = "#b3202a", sub = "") => {
  const { canvas, ctx } = makeCanvas(1024, Math.round((1024 * h) / w)), H = canvas.height; ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, H); ctx.strokeStyle = fg; ctx.lineWidth = 14; ctx.strokeRect(18, 18, 988, H - 36);
  ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle"; let px = H * (sub ? 0.42 : 0.55); do { ctx.font = `900 ${px}px CaptionFont, Arial, sans-serif`; px *= 0.94; } while (ctx.measureText(text).width > 900); ctx.fillText(text, 512, H * (sub ? 0.4 : 0.53)); if (sub) { ctx.fillStyle = "#1f4f8a"; ctx.font = `700 ${H * 0.18}px CaptionFont, Arial, sans-serif`; ctx.fillText(sub, 512, H * 0.76); }
  const t = toTexture(canvas); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 })); m.castShadow = true; return m;
};
const put = (scene: THREE.Scene, list: [string, Record<string, unknown>][], seed: number): Vfx[] => list.map(([t, p], i) => { const v = vfx.get(t)(p, seed + i * 31); scene.add(v.object); return v; });

export const COLONIAL: CalleParams = { ...CALLE, seed: 9, piso: "adoquin", walls: ["#f0b63c", "#d8663c", "#3f8fb0", "#f4ead2", "#c94f56", "#7fae62", "#ee9a7c"], trim: "#fbf6e8", doors: ["#6b3d22", "#2f5d73", "#7a2f28", "#3f5a34"], roof: ["#c0623e", "#8a4028"], bars: true, height: [9.5, 12], end: "iglesia", hill: "#6d9a5c", kerb: "#b9a48c" };
export const granada = (scene: THREE.Scene, p: Record<string, unknown>) => { buildCalle(scene, { ...COLONIAL, ...(p as Partial<CalleParams>) }); if (p.volcan !== false) volcan(scene, -110, -430, 120, 190, 4); };

export const ometepe = (scene: THREE.Scene, p: Record<string, any>, seed: number) => {
  piso(scene, "arena", 500, 60, [0, 0, 8]);
  volcan(scene, -62, -420, 178, 190, 3); volcan(scene, 128, -450, 118, 170, 8, false); // Concepcion and Maderas
  const low = new THREE.Mesh(new THREE.BoxGeometry(560, 7, 60), macro(mate("#5d8748", 1), 0.4, 20, "#33502c")); low.position.set(30, 0, -340); scene.add(low);
  return put(scene, [["water", { pos: [0, 0.06, -171], size: [900, 300], deep: "#2f7f9c", light: "#68b9c6", line: "#d8f4f2", foam: 0.4 }], ["arbol", { pos: [-10, 0, -9], kind: "palma", size: 1 }], ["arbol", { pos: [11.5, 0, -12], kind: "palma", size: 1.15 }], ["arbol", { pos: [16, 0, -4], kind: "palma", size: 0.9 }], ["pajaros", { centre: [4, 24, -80], count: 7, color: "#f6f6f4" }],
    ["nica", { items: p.barca === false ? [] : [{ k: "lancha", pos: [8.5, 0.2, -16], yaw: 24 }, { k: "rancho", pos: [-15, 0, -13], yaw: 18 }] }]], seed);
};
export const pulperia = (scene: THREE.Scene, p: Record<string, any>, seed: number) => {
  const L = new Lote(), W = yeso(p.wall ?? "#2f9fa8"), base = mate(p.base ?? "#c8413a", 0.85), trim = mate("#fbf3df"), wood = mate("#7a4f30", 0.7), dark = mate("#2b221f"), iron = mate("#2a2830", 0.5), zinc = teja("#c4c9cd", "#a2a9ae", [4, 1], true), z = -9, r = rng(seed);
  piso(scene, "adoquin", 300, 300, [0, 0, 20]); piso(scene, "loseta", 34, 4.6, [0, 0.42, z + 2.3]);
  L.box(mate("#b9a48c"), 0, 0.2, z + 2.3, 34, 0.4, 4.7).box(W, -11.5, 6, z, 11, 12, 1).box(W, 11.5, 6, z, 11, 12, 1).box(W, 0, 10.4, z, 12, 3.2, 1).box(W, 0, 1.5, z, 12, 3, 1).box(base, 0, 1.4, z + 0.55, 34, 2.4, 0.12).box(trim, 0, 8.7, z + 0.6, 12.8, 0.4, 0.3);
  L.box(wood, 0, 3.4, z + 0.9, 13, 0.35, 2.6).box(dark, 0, 6, z - 4.5, 13, 8, 0.3).box(zinc, 0, 11.6, z + 2.6, 36, 0.25, 7.5, 0.2); for (const x of [-16, 16]) L.box(wood, x, 5.4, z + 5.6, 0.45, 10.4, 0.45);
  for (const y of [4.9, 6.5, 8.1]) { L.box(wood, 0, y - 0.55, z - 3.6, 12, 0.16, 1.4); const cols = ["#e8443c", "#f4c63a", "#3a9ad0", "#4caf5a", "#f6f1e6", "#e87ab0", "#f08a2c"]; for (let x = -5.6; x < 5.6; x += 0.62) L.box(mate(cols[Math.floor(r() * 7)], 0.5), x, y + 0.02, z - 3.5, 0.5, 0.75 + r() * 0.35, 0.5); }
  for (let s = 0; s < 4; s++) for (let i = 0; i < 4; i++) L.box(mate(["#f4c63a", "#e8443c", "#3aa05a", "#f08a2c"][(s + i) % 4], 0.4), -4.9 + s * 0.85, 8.2 - i * 0.8, z + 0.75, 0.7, 0.72, 0.16, 0, 0, (r() - 0.5) * 0.2); // strips of snack bags
  for (let i = 0; i < 5; i++) L.box(iron, 2.6 + i * 0.8, 6, z + 0.4, 0.1, 5, 0.1); L.box(mate("#f4f6f8", 0.35), 10.4, 2.1, z + 2.4, 4.4, 3.2, 2.2).box(mate("#d2242c", 0.4), 10.4, 2.3, z + 3.55, 4, 1.4, 0.06).box(mate("#dfe8ee", 0.2), 10.4, 3.8, z + 2.4, 4.5, 0.25, 2.3);
  L.a(scene); const s = letrero(p.nombre ?? "PULPERÍA LA BENDICIÓN", 12.5, 2.3, "#f8d640", "#b3202a", p.lema ?? "Hay hielo · tortillas · recargas"); s.position.set(0, 10.3, z + 0.75); scene.add(s);
  const bulb = new THREE.PointLight("#ffd28a", p.noche ? 60 : 14, 22); bulb.position.set(0, 8, z - 1); scene.add(bulb);
  return put(scene, [["arbol", { pos: [-19, 0, -14], kind: "platano" }], ["arbol", { pos: [19, 0, -15], kind: "copa" }], ["nica", { items: [{ k: "hamaca", pos: [-11.5, 0.4, z + 3.4], yaw: 0 }] }]], seed);
};
export const patio = (scene: THREE.Scene, p: Record<string, any>, seed: number) => {
  piso(scene, "tierra", 300, 300, [0, 0, 0]); const g = piso(scene, "pasto", 300, 160, [0, -0.02, -110]); g.position.y = 0.03;
  const L = new Lote(), wood = mate("#7d5a3c", 0.9), W = yeso(p.wall ?? "#e2a24a"), zinc = teja("#bfc4c7", "#a58d7c", [3, 1], true), z = -13;
  L.box(W, -13, 4.6, z, 18, 9.2, 8).box(mate("#7a2f28"), -13, 1, z + 4.05, 18, 2, 0.12).box(mate("#2f6d73"), -9, 3.6, z + 4.1, 3.2, 7, 0.2).box(mate("#fbf3df"), -16.5, 5.2, z + 4.1, 3.2, 3.2, 0.2).box(mate("#241f24", 0.4), -16.5, 5.2, z + 4.22, 2.5, 2.5, 0.1).box(zinc, -13, 10, z + 2.2, 20, 0.25, 14, 0.16);
  for (const x of [-22, -13, -4]) L.box(wood, x, 4.3, z + 8, 0.45, 8.6, 0.45); for (let x = -2; x < 60; x += 1.1) L.box(wood, x, 1.9 + ((x * 7) % 3) * 0.12, z - 6, 0.34, 3.8, 0.3); L.a(scene);
  if (p.volcan !== false) volcan(scene, 70, -380, 120, 170, 5);
  return put(scene, [["nica", { items: [{ k: "fogon", pos: [5.5, 0, -10] }, { k: "gallina", pos: [4, 0, -4.5], yaw: 60 }, { k: "gallina", pos: [-6.5, 0, -3.5], yaw: -70 }] }], ["arbol", { pos: [11, 0, -15], kind: "platano" }], ["arbol", { pos: [15, 0, -11], kind: "platano", size: 0.85 }], ["arbol", { pos: [20, 0, -26], kind: "copa", size: 1.5 }], ["steam", { pos: [5.5, 5, -10], count: 10, spread: 1.2, rise: 9, size: 2.6, color: "#d8d2cc", opacity: 0.3 }]], seed);
};
