// Lechita 1.2 — things that move by themselves in the background: trees in the wind, bunting, leaves, birds, dust.
import * as THREE from "three";
import { hash01 } from "../core/rng";
import { mate } from "../tex/natural";
import { vfx } from "./index";

/** arbol: { pos, size 1, kind "copa" | "palma" | "platano" | "pino", color, wind 1 } */
vfx.add("arbol", (p, seed) => {
  const g = new THREE.Group(), kind = p.kind ?? "copa", k = p.size ?? 1, H = (n: number) => hash01(n, seed), top = new THREE.Group(), parts: { o: THREE.Object3D; a: number; r: number }[] = [];
  const leaf = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide, flatShading: kind === "copa" }), greens = p.color ? [p.color] : ["#5d8a3c", "#4c7833", "#6f9a45"];
  const h = kind === "palma" ? 15 : kind === "platano" ? 5 : 7;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(kind === "palma" ? 0.32 : 0.45, kind === "palma" ? 0.55 : 0.75, h, 9), mate(kind === "platano" ? "#8a9a52" : "#7a5c42", 0.95)); trunk.position.y = h / 2; g.add(trunk);
  if (kind === "copa") for (let i = 0; i < 9; i++) { const s = 2.1 + H(i) * 1.5, m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 2), leaf(greens[i % greens.length])); m.position.set(Math.cos(i * 2.4) * (i ? 2.6 : 0), 1.4 + H(i + 20) * 3.6, Math.sin(i * 2.4) * (i ? 2.6 : 0)); m.scale.y = 0.8; top.add(m); }
  else if (kind === "pino") for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(4 - i * 0.8, 4, 9), leaf(greens[i % greens.length])); m.position.y = -2 + i * 2.4; top.add(m); }
  else {
    const n = kind === "palma" ? 11 : 8, len = kind === "palma" ? 7.5 : 6.5, w = kind === "palma" ? 1.5 : 2.1, geo = new THREE.PlaneGeometry(len, w, 10, 2), pos = geo.getAttribute("position");
    for (let i = 0; i < pos.count; i++) { const u = pos.getX(i) / len + 0.5, v = pos.getY(i); pos.setXYZ(i, u * len, Math.sin(u * 2.5) * 1.5 - u * u * (kind === "palma" ? 4.6 : 2.6) - Math.abs(v) * 0.35, v * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.12))); }
    geo.computeVertexNormals();
    for (let i = 0; i < n; i++) { const o = new THREE.Group(), m = new THREE.Mesh(geo, leaf(greens[i % greens.length])); m.rotation.y = (i / n) * Math.PI * 2 + H(i) * 0.4; m.rotation.z = H(i + 9) * 0.35; o.add(m); top.add(o); parts.push({ o, a: H(i + 3) * 6, r: 0.05 }); }
    if (kind === "palma") for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), mate("#8a7a3a")); c.position.set(Math.cos(i * 1.6) * 0.6, -0.5, Math.sin(i * 1.6) * 0.6); top.add(c); }
  }
  top.position.y = h; g.add(top); g.scale.setScalar(k); g.position.set(...((p.pos ?? [0, 0, 0]) as [number, number, number]));
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  const outer = new THREE.Group(), ph = H(77) * 6, W = p.wind ?? 1; outer.add(g);
  return { object: outer, update: (f: number) => { top.rotation.z = W * (0.035 * Math.sin(f * 0.055 + ph) + 0.012 * Math.sin(f * 0.17 + ph)); top.rotation.x = W * 0.025 * Math.sin(f * 0.043 + ph * 2); for (const q of parts) { q.o.rotation.z = W * q.r * Math.sin(f * 0.11 + q.a); q.o.rotation.x = W * q.r * Math.cos(f * 0.09 + q.a); } } };
});
/** banderines: paper flags on a string between two points, fluttering: { from, to, n 14, colors } */
vfx.add("banderines", (p, seed) => {
  const g = new THREE.Group(), a = new THREE.Vector3(...(p.from as [number, number, number])), b = new THREE.Vector3(...(p.to as [number, number, number])), n = p.n ?? 14, cols: string[] = p.colors ?? ["#e8443c", "#f4c63a", "#3a9ad0", "#4caf5a", "#e87ab0"];
  const at = (u: number) => a.clone().lerp(b, u).add(new THREE.Vector3(0, -Math.sin(u * Math.PI) * (p.sag ?? 1.4), 0)), yaw = Math.atan2(-(b.z - a.z), b.x - a.x);
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 21 }, (_, i) => at(i / 20))), new THREE.LineBasicMaterial({ color: "#efe8dc" })));
  const geo = new THREE.PlaneGeometry(1.05, 1.25).translate(0, -0.62, 0), flags = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide, roughness: 0.8 })); m.position.copy(at((i + 0.5) / n)); m.rotation.order = "YXZ"; m.castShadow = true; g.add(m); return m; });
  return { object: g, update: (f: number) => flags.forEach((m, i) => { m.rotation.set(0.28 * Math.sin(f * 0.16 + i * 0.9) + 0.12, yaw + 0.12 * Math.sin(f * 0.1 + i), 0); }) };
});
/** hojas: leaves or petals blowing through the shot: { count 26, box, centre, colors, size } */
vfx.add("hojas", (p, seed) => {
  const n = p.count ?? 26, [bw, bh, bd] = (p.box ?? [34, 13, 30]) as number[], [cx, cy, cz] = (p.centre ?? [0, 6.5, -8]) as number[], cols: string[] = p.colors ?? ["#c98a3a", "#8a9a3c", "#b8602c"], s = p.size ?? 0.34;
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(s, s * 0.6), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), w = (x: number, l: number) => ((x % l) + l) % l;
  for (let i = 0; i < n; i++) im.setColorAt(i, new THREE.Color(cols[i % cols.length])); im.frustumCulled = false; im.castShadow = true;
  return { object: im, update: (f: number) => { for (let i = 0; i < n; i++) { const h = (k: number) => hash01(i * 9 + k, seed), sp = 0.05 + h(1) * 0.06; v.set(cx - bw / 2 + w(h(2) * bw + f * sp + Math.sin(f * 0.05 + i) * 0.8, bw), cy - bh / 2 + w(h(3) * bh - f * 0.035 * (0.6 + h(4)), bh), cz - bd / 2 + h(5) * bd + Math.sin(f * 0.04 + i * 2) * 0.7); im.setMatrixAt(i, m.compose(v, q.setFromEuler(e.set(f * 0.09 * (h(6) + 0.4) + i, f * 0.05 + i, i)), one)); } im.instanceMatrix.needsUpdate = true; } };
});
/** pajaros: a loose flock crossing the sky: { count 9, centre [0, 26, -70], speed 0.22, color } */
vfx.add("pajaros", (p, seed) => {
  const g = new THREE.Group(), [cx, cy, cz] = (p.centre ?? [0, 26, -70]) as number[], mat = new THREE.MeshBasicMaterial({ color: p.color ?? "#2c2a34", side: THREE.DoubleSide }), geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.16, 0, -0.1, -0.16, 1.15, 0.12, -0.1], 3));
  const birds = Array.from({ length: p.count ?? 7 }, (_, i) => { const b = new THREE.Group(), l = new THREE.Mesh(geo, mat), r = new THREE.Mesh(geo, mat); r.scale.x = -1; b.add(l, r); b.rotation.y = -0.35; g.add(b); return { b, l, r, i }; });
  return { object: g, update: (f: number) => birds.forEach(({ b, l, r, i }) => { const h = (k: number) => hash01(i * 5 + k, seed); b.position.set(cx - 22 + h(1) * 26 + f * (p.speed ?? 0.22), cy + h(2) * 7 + Math.sin(f * 0.06 + i) * 0.6, cz + h(3) * 14); const a = 0.55 * Math.sin(f * 0.5 + h(4) * 6); l.rotation.z = a; r.rotation.z = -a; }) };
});
/** polvo: puffs kicked up at the feet of a runner (use with "follow"): { pos, every 5, color } */
vfx.add("polvo", (p, seed) => {
  const g = new THREE.Group(), [x, y, z] = (p.pos ?? [0, 0.3, 0]) as number[], puffs = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), new THREE.MeshStandardMaterial({ color: p.color ?? "#cdb594", transparent: true, depthWrite: false, roughness: 1 })); g.add(m); return m; });
  return { object: g, update: (f: number) => puffs.forEach((m, i) => { const t = (((f + i * 3) % 27) + 27) % 27 / 27; m.position.set(x + (hash01(i, seed) - 0.5) * 1.8, y + t * 1.2, z - t * 3.2); m.scale.setScalar(0.4 + t * 1.5); (m.material as THREE.MeshStandardMaterial).opacity = 0.5 * (1 - t); }) };
});
