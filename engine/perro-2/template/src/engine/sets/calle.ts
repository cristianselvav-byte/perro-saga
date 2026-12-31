// Lechita 1.2 — "calle": a street of plastered houses on both sides, with real doors, windows, eaves, tiled roofs,
// pavements, wires and trees. The street runs along -Z like the old one; ground y = 0, facades at x = -+x.
import * as THREE from "three";
import { rng } from "../core/rng";
import { Lote, macro, mate, piso, pisoMaterial, teja, yeso, type Piso } from "../tex/natural";

export type CalleParams = {
  seed: number; piso: Piso; pisoColor?: string[]; walls: string[]; trim: string; doors: string[]; roof: [string, string]; x: number; z0: number; z1: number;
  width: [number, number]; height: [number, number]; lit: number; windowLit: string; bars: boolean; wires: boolean; sides: ("left" | "right")[]; base: string | null; kerb: string;
  /** what closes the street far away */ end: "cerros" | "iglesia" | null; hill: string;
};
export const CALLE: CalleParams = {
  seed: 5, piso: "piedra", walls: ["#e8d3b0", "#d99a7a", "#c7d3cf", "#e6c36c", "#b9c4a0", "#dfe0da"], trim: "#f3ede0", doors: ["#6a4630", "#3f6170", "#7c3a30", "#4c5a3c"], roof: ["#b4664a", "#7f4231"],
  x: 13, z0: 14, z1: -150, width: [12, 17], height: [9.5, 13], lit: 0.12, windowLit: "#ffcf80", bars: false, wires: true, sides: ["left", "right"], base: null, kerb: "#a39a8e", end: "cerros", hill: "#6f8a62",
};
export const buildCalle = (scene: THREE.Scene, p: CalleParams) => {
  const r = rng(p.seed), pick = <T,>(l: T[]) => l[Math.floor(r() * l.length)], L = new Lote();
  piso(scene, p.piso, 700, 700, [0, 0, -100], p.pisoColor);
  const walls = p.walls.map((c, i) => yeso(c, 3 + (i % 2))), bases = p.walls.map((c) => mate(p.base ?? "#" + new THREE.Color(c).multiplyScalar(0.55).getHexString(), 0.9)), trim = mate(p.trim, 0.8), roof = teja(...p.roof), under = mate("#5a4030"), hole = mate("#1d1a20", 0.35), lit = mate(p.windowLit, 0.6, 0.85), iron = mate("#26242a", 0.5);
  const doors = p.doors.map((c) => mate(c, 0.6)), panel = p.doors.map((c) => mate("#" + new THREE.Color(c).multiplyScalar(0.72).getHexString(), 0.6));
  for (const side of p.sides) {
    const s = side === "left" ? 1 : -1; let z = p.z0 + r() * 6, last = -1;
    while (z > p.z1) {
      const w = p.width[0] + r() * (p.width[1] - p.width[0]), h = p.height[0] + r() * (p.height[1] - p.height[0]), D = 14, far = z < -70; let c = Math.floor(r() * walls.length); if (c === last) c = (c + 1) % walls.length; last = c;
      // local frame: x along the facade, +z toward the street
      L.en(new THREE.Matrix4().makeRotationY((s * Math.PI) / 2).setPosition(-s * p.x, 0, z - w / 2));
      L.box(walls[c], 0, h / 2, -D / 2, w, h, D).box(bases[c], 0, 1.1, 0.06, w, 2.2, 0.16).box(trim, 0, h - 0.35, 0.1, w, 0.35, 0.3);
      for (const e of [-1, 1]) L.box(trim, e * (w / 2 - 0.25), h / 2, 0.05, 0.45, h, 0.16);
      const pitch = 0.44, run = D / 2 + 2.2; // two tiled slopes, the front one overhanging the pavement
      L.box(roof, 0, h + (run / 2) * Math.sin(pitch) - 0.75, 2.2 - (run / 2) * Math.cos(pitch), w + 0.5, 0.32, run / Math.cos(pitch) + 0.3, pitch).box(roof, 0, h + 1.6, -D * 0.8, w + 0.5, 0.32, run, -pitch).box(under, 0, h - 0.62, 2.1, w + 0.5, 0.26, 0.2);
      if (!far) for (let k = 0; k <= Math.floor(w / 1.6); k++) L.box(under, -w / 2 + 0.4 + k * 1.6, h - 0.35, 1.1, 0.24, 0.26, 2.2, pitch * 0.6);
      const bays = Math.max(3, Math.round(w / 4.4)), door = Math.floor(r() * bays), bw = w / bays, dk = Math.floor(r() * doors.length);
      for (let i = 0; i < bays; i++) {
        const x = -w / 2 + (i + 0.5) * bw, on = r() < p.lit;
        if (i === door) {
          L.box(trim, x, 3.5, 0.08, 3.5, 7, 0.24).box(on ? lit : hole, x, 3.35, 0.16, 2.9, 6.6, 0.16);
          for (const e of [-1, 1]) { L.box(doors[dk], x + e * 0.73, 3.1, 0.24, 1.38, 6.1, 0.14); if (!far) for (const y of [1.3, 3.1, 4.9]) L.box(panel[dk], x + e * 0.73, y, 0.33, 0.95, 1.35, 0.06); }
          L.box(mate("#d8b04a", 0.3), x + 0.18, 3, 0.4, 0.14, 0.34, 0.14).box(trim, x, 0.62, 0.7, 3.8, 0.24, 1.1);
        } else {
          L.box(trim, x, 5, 0.08, 2.6, 4, 0.22).box(on ? lit : hole, x, 5, 0.15, 2.0, 3.4, 0.16).box(trim, x, 2.95, 0.35, 3.0, 0.24, 0.75);
          if (far) continue;
          if (p.bars) { for (let k = -2; k <= 2; k++) L.box(iron, x + k * 0.44, 5, 0.5, 0.09, 3.7, 0.09); for (const y of [3.4, 5, 6.6]) L.box(iron, x, y, 0.5, 2.1, 0.09, 0.09); }
          else { L.box(trim, x, 5, 0.24, 0.12, 3.4, 0.1).box(trim, x, 5.2, 0.24, 2, 0.12, 0.1); for (const e of [-1, 1]) L.box(doors[dk], x + e * 1.75, 5, 0.2, 0.95, 3.6, 0.14); }
          if (r() < 0.45) { L.box(under, x, 3.35, 0.45, 1.9, 0.5, 0.5); for (let k = 0; k < 5; k++) L.box(mate(pick(["#d8443a", "#e8a83a", "#d86a9a", "#5c8a3c", "#4c7a34"])), x - 0.7 + k * 0.35, 3.75 + r() * 0.2, 0.45, 0.42, 0.42, 0.42, r(), r(), 0); }
        }
      }
      z -= w + (r() < 0.2 ? 2.5 : 0.05);
    }
    const kx = -s * (p.x - 1.9), kerb = pisoMaterial("adoquin", 4, 300, [p.kerb, "#" + new THREE.Color(p.kerb).multiplyScalar(0.8).getHexString(), "#5c544c"]);
    const k = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.5, 300), [macro(mate(p.kerb, 0.9), 0.2), macro(mate(p.kerb, 0.9), 0.2), kerb, kerb, kerb, kerb]); k.position.set(kx, 0.25, -130); k.castShadow = k.receiveShadow = true; scene.add(k);
    // the dark, dirty line where the street meets the kerb
    const { canvas, ctx } = (() => { const q = document.createElement("canvas"); q.width = 64; q.height = 1; return { canvas: q, ctx: q.getContext("2d")! }; })(), gr = ctx.createLinearGradient(0, 0, 64, 0); gr.addColorStop(s > 0 ? 0 : 1, "rgba(25,16,10,0.6)"); gr.addColorStop(s > 0 ? 1 : 0, "rgba(25,16,10,0)"); ctx.fillStyle = gr; ctx.fillRect(0, 0, 64, 1);
    const dirt = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 300), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false })); dirt.rotation.x = -Math.PI / 2; dirt.position.set(kx + s * 3.2, 0.015, -130); scene.add(dirt);
  }
  L.en(new THREE.Matrix4());
  if (p.wires) {
    const wire = new THREE.LineBasicMaterial({ color: "#2a262a" }), wood = mate("#6b5644"), px = p.x - 3.4;
    for (let z = -8; z > p.z1; z -= 34) {
      L.box(wood, px, 8, z, 0.5, 16, 0.5).box(wood, px, 14.6, z, 3.4, 0.3, 0.3).box(iron, px, 13, z + 0.5, 0.8, 1.2, 0.8);
      for (const e of [-1.4, 0, 1.4]) { const pts = Array.from({ length: 13 }, (_, i) => new THREE.Vector3(px + e, 14.8 - Math.sin((i / 12) * Math.PI) * 1.7, z + 34 - (i / 12) * 34)); scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wire)); }
    }
  }
  if (p.end) for (let i = 0; i < 7; i++) { // soft hills behind the last houses
    const R = 60 + r() * 60, m = new THREE.Mesh(new THREE.SphereGeometry(R, 26, 14), new THREE.MeshStandardMaterial({ color: new THREE.Color(p.hill).multiplyScalar(0.85 + r() * 0.3), roughness: 1 })); m.scale.y = 0.42 + r() * 0.25; m.position.set(-190 + i * 62 + r() * 20, -8, -300 - r() * 60); scene.add(m);
  }
  if (p.end === "iglesia") { // a yellow colonial church front with two bell towers
    const Y = yeso("#ffb01e"), W = yeso("#f7f0df"), red = mate("#a8452f"), z = p.z1 - 10, wood = mate("#5a3a28");
    L.box(Y, 0, 13, z, 24, 26, 14).box(W, 0, 26.4, z, 26, 1, 15).box(W, 0, 14, z + 7.2, 25, 0.8, 0.8).box(W, 0, 28, z + 5, 12, 3.4, 2).box(Y, 0, 30.6, z + 5, 7, 2.4, 1.6).box(W, 0, 34, z + 5, 0.5, 5, 0.5).box(W, 0, 34.8, z + 5, 2.6, 0.5, 0.5);
    for (const e of [-1, 1]) { L.box(Y, e * 15, 17, z + 2, 9, 34, 10).box(W, e * 15, 34.6, z + 2, 10.4, 1, 11.4).box(Y, e * 15, 39, z + 2, 7, 8, 7.5).box(hole, e * 15, 39, z + 5.9, 3, 5, 0.3).box(W, e * 15, 43.4, z + 2, 8.4, 0.9, 9); const d = new THREE.Mesh(new THREE.SphereGeometry(4, 20, 10, 0, 7, 0, Math.PI / 2), red); d.position.set(e * 15, 43.8, z + 2); scene.add(d);
      for (const x of [e * 11, e * 4.6, e * 19]) L.box(W, x, 13, z + 7.4, 0.9, 26, 0.7); L.box(W, e * 15, 21, z + 7.1, 3.6, 6, 0.3).box(hole, e * 15, 21, z + 7.3, 2.4, 4.8, 0.3); }
    L.box(W, 0, 6, z + 7.2, 7, 12, 0.5).box(wood, 0, 5.4, z + 7.5, 5.2, 10.8, 0.3).box(W, 0, 19.5, z + 7.2, 4.6, 6, 0.4).box(hole, 0, 19.5, z + 7.4, 3.2, 4.6, 0.3);
    for (let i = 0; i < 4; i++) L.box(W, 0, 0.3 + i * 0.4, z + 12 - i * 1.2, 26, 0.6, 2);
  }
  L.a(scene);
};
