// Perro: animals and dinosaurs in the same toy style as the people (rounded blocks, big friendly eyes).
// Built from a few parametric bodies, so a new animal is a few lines in KINDS. Origin at the feet, facing +Z.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type Quad = {
  form: "quad" | "biped" | "bird" | "frog" | "longneck";
  body: [number, number, number]; legH: number; legW: number; head: [number, number, number]; neck?: number;
  ears?: "point" | "flop" | "round" | "horn" | "none"; snout?: number; tail?: number; spikes?: boolean; beak?: boolean;
  c1: string; c2: string; c3?: string; patches?: "panda" | "spots" | "belly";
};
export const KINDS: Record<string, Quad> = {
  dog: { form: "quad", body: [1.4, 1.2, 2.4], legH: 1.0, legW: 0.4, head: [1.2, 1.1, 1.1], ears: "flop", snout: 0.55, tail: 0.9, c1: "#c8884a", c2: "#f0d8b8", patches: "belly" },
  cat: { form: "quad", body: [1.1, 1.0, 2.0], legH: 0.9, legW: 0.32, head: [1.1, 1.0, 1.0], ears: "point", snout: 0.2, tail: 1.6, c1: "#6a6a74", c2: "#e8e8ee", patches: "belly" },
  pig: { form: "quad", body: [1.6, 1.4, 2.4], legH: 0.6, legW: 0.42, head: [1.2, 1.1, 1.0], ears: "point", snout: 0.35, tail: 0.3, c1: "#f0a8b8", c2: "#e08898" },
  cow: { form: "quad", body: [1.9, 1.7, 3.2], legH: 1.4, legW: 0.5, head: [1.3, 1.2, 1.3], ears: "horn", snout: 0.5, tail: 1.2, c1: "#f4f2ee", c2: "#2a2626", patches: "spots" },
  horse: { form: "quad", body: [1.6, 1.7, 3.4], legH: 2.0, legW: 0.42, head: [0.9, 1.0, 1.8], neck: 1.4, ears: "point", snout: 0.4, tail: 1.6, c1: "#8a5a30", c2: "#2a1a10" },
  bear: { form: "quad", body: [2.2, 2.0, 3.0], legH: 1.0, legW: 0.7, head: [1.5, 1.4, 1.4], ears: "round", snout: 0.5, tail: 0.3, c1: "#6a4428", c2: "#a87850" },
  panda: { form: "quad", body: [2.2, 2.0, 2.8], legH: 0.9, legW: 0.7, head: [1.6, 1.5, 1.4], ears: "round", snout: 0.4, tail: 0.25, c1: "#f6f6f2", c2: "#1e1e22", patches: "panda" },
  trex: { form: "biped", body: [2.4, 2.6, 3.6], legH: 2.6, legW: 0.9, head: [2.0, 1.5, 2.8], ears: "none", tail: 4.0, spikes: true, c1: "#4a9a4a", c2: "#c8e070", c3: "#ffffff" },
  longneck: { form: "longneck", body: [3.0, 2.6, 5.0], legH: 2.8, legW: 0.9, head: [1.0, 1.0, 1.5], neck: 6.5, ears: "none", tail: 4.5, c1: "#7aa0c8", c2: "#c8dcf0" },
  parrot: { form: "bird", body: [0.9, 1.3, 1.0], legH: 0.5, legW: 0.12, head: [0.8, 0.8, 0.8], beak: true, tail: 1.2, c1: "#e02a2a", c2: "#2a8ae0", c3: "#f2c230" },
  chicken: { form: "bird", body: [1.1, 1.1, 1.3], legH: 0.6, legW: 0.12, head: [0.7, 0.8, 0.7], beak: true, tail: 0.6, c1: "#f6f2e8", c2: "#e02a2a", c3: "#f2a030" },
  frog: { form: "frog", body: [1.6, 0.9, 1.4], legH: 0.4, legW: 0.4, head: [1.5, 0.7, 1.0], c1: "#5ab84a", c2: "#c8f0a0" },
};

const M = (c: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
const RB = (w: number, h: number, d: number, r = 0.25) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, Math.min(w, h, d) * 0.45));
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number], parent: THREE.Object3D, r: [number, number, number] = [0, 0, 0]) => {
  const x = new THREE.Mesh(g, m); x.position.set(...p); x.rotation.set(...r); x.castShadow = true; x.receiveShadow = true; parent.add(x); return x;
};
const eyes = (head: THREE.Object3D, w: number, y: number, z: number, size: number) => {
  const white = M("#ffffff", { roughness: 0.3 }), pupil = M("#141418", { roughness: 0.2 });
  for (const sx of [-1, 1]) {
    mesh(new THREE.SphereGeometry(size, 16, 12), white, [sx * w * 0.24, y, z], head);
    mesh(new THREE.SphereGeometry(size * 0.55, 12, 10), pupil, [sx * w * 0.24, y + size * 0.05, z + size * 0.62], head);
    mesh(new THREE.SphereGeometry(size * 0.16, 8, 6), M("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.5 }), [sx * w * 0.24 + size * 0.15, y + size * 0.25, z + size * 0.92], head);
  }
};

export type CreatureRig = { root: THREE.Group; head: THREE.Group; legs: { pivot: THREE.Group; side: "L" | "R"; front: boolean }[]; tail?: THREE.Group };

export const buildCreature = (kind: string, color?: string, color2?: string, scale = 1): CreatureRig => {
  const k = KINDS[kind] ?? KINDS.dog;
  const c1 = color ?? k.c1, c2 = color2 ?? k.c2, a = M(c1), b = M(c2), c3 = M(k.c3 ?? c2);
  const root = new THREE.Group(), head = new THREE.Group(), legs: CreatureRig["legs"] = [];
  const [bw, bh, bd] = k.body, L = k.legH;
  const leg = (x: number, z: number, side: "L" | "R", front: boolean, h = L, w = k.legW, mat: THREE.Material = a) => {
    const p = new THREE.Group(); p.position.set(x, h, z); root.add(p);
    mesh(RB(w, h, w, w * 0.4), mat, [0, -h / 2, 0], p);
    mesh(RB(w * 1.15, w * 0.45, w * 1.35, w * 0.2), k.patches === "panda" ? b : mat, [0, -h + w * 0.22, w * 0.12], p);
    legs.push({ pivot: p, side, front }); return p;
  };
  let tail: THREE.Group | undefined;
  if (k.form === "quad" || k.form === "longneck") {
    const body = mesh(RB(bw, bh, bd, 0.45), a, [0, L + bh / 2, 0], root);
    if (k.patches === "belly") mesh(RB(bw * 0.8, bh * 0.3, bd * 0.8, 0.2), b, [0, L + bh * 0.12, 0], root);
    if (k.patches === "panda") mesh(RB(bw * 1.02, bh * 0.45, bd * 0.35, 0.3), b, [0, L + bh * 0.62, bd * 0.22], root);
    if (k.patches === "spots") for (const [x, y, z, s] of [[0.5, 0.75, 0.6, 0.6], [-0.4, 0.55, -0.8, 0.7], [0.2, 0.8, -0.3, 0.5]]) mesh(new THREE.SphereGeometry(s, 12, 8), b, [x * bw, L + bh * y, z * bd * 0.5], root).scale.set(1, 0.35, 1);
    void body;
    for (const [x, z, s, f] of [[bw * 0.32, bd * 0.36, "L", true], [-bw * 0.32, bd * 0.36, "R", true], [bw * 0.32, -bd * 0.36, "L", false], [-bw * 0.32, -bd * 0.36, "R", false]] as const) leg(x, z, s, f);
    const neck = k.neck ?? 0;
    if (neck) mesh(RB(bw * 0.3, neck, bw * 0.3, bw * 0.12), a, [0, L + bh * 0.8 + neck / 2 - 0.2, bd * 0.42], root, [k.form === "longneck" ? 0.25 : 0.45, 0, 0]);
    head.position.set(0, L + bh * 0.85 + (k.form === "longneck" ? neck * 0.95 : neck * 0.7), bd / 2 + (k.form === "longneck" ? neck * 0.25 : neck * 0.35) + k.head[2] * 0.2);
  } else if (k.form === "biped") {
    mesh(RB(bw, bh, bd, 0.6), a, [0, L + bh / 2, -0.2], root, [0.3, 0, 0]); // leaning forward, like a hunter
    mesh(RB(bw * 0.7, bh * 0.6, bd * 0.5, 0.4), b, [0, L + bh * 0.35, bd * 0.32], root, [0.3, 0, 0]);
    mesh(RB(bw * 0.55, bh * 0.6, bw * 0.55, 0.25), a, [0, L + bh * 0.95, bd * 0.38], root, [0.6, 0, 0]); // neck
    leg(bw * 0.36, -0.2, "L", false, L, k.legW * 1.3); leg(-bw * 0.36, -0.2, "R", false, L, k.legW * 1.3);
    for (const sx of [-1, 1]) { const arm = new THREE.Group(); arm.position.set(sx * bw * 0.42, L + bh * 0.75, bd * 0.38); root.add(arm); mesh(RB(0.28, 0.8, 0.28, 0.1), a, [0, -0.35, 0.1], arm, [0.6, 0, 0]); legs.push({ pivot: arm, side: sx > 0 ? "L" : "R", front: true }); }
    head.position.set(0, L + bh * 0.98, bd * 0.48); // on the neck, forward over the chest
  } else if (k.form === "bird") {
    mesh(new THREE.SphereGeometry(0.5, 16, 12), a, [0, L + bh / 2, 0], root).scale.set(bw, bh, bd);
    for (const sx of [-1, 1]) mesh(RB(0.12, bh * 0.7, bd * 0.7, 0.05), b, [sx * bw * 0.5, L + bh * 0.5, -0.05], root, [0.15, 0, sx * 0.1]);
    leg(bw * 0.2, 0, "L", false, L, k.legW, c3); leg(-bw * 0.2, 0, "R", false, L, k.legW, c3);
    head.position.set(0, L + bh * 0.95, bd * 0.2);
  } else {
    mesh(new THREE.SphereGeometry(0.5, 16, 12), a, [0, L + bh / 2, 0], root).scale.set(bw, bh, bd);
    mesh(new THREE.SphereGeometry(0.5, 16, 12), b, [0, L + bh * 0.35, bd * 0.12], root).scale.set(bw * 0.8, bh * 0.6, bd * 0.8);
    for (const [x, z, s, f] of [[bw * 0.45, bd * 0.3, "L", true], [-bw * 0.45, bd * 0.3, "R", true], [bw * 0.5, -bd * 0.3, "L", false], [-bw * 0.5, -bd * 0.3, "R", false]] as const) leg(x, z, s, f);
    head.position.set(0, L + bh * 0.75, bd * 0.4);
  }
  // head
  const [hw, hh, hd] = k.head;
  if (k.form === "bird") mesh(new THREE.SphereGeometry(0.5, 16, 12), a, [0, hh * 0.5, 0], head).scale.set(hw, hh, hd);
  else mesh(RB(hw, hh, hd, Math.min(hw, hh) * 0.35), a, [0, hh * 0.5, 0], head);
  if (k.snout) mesh(RB(hw * 0.6, hh * 0.45, k.snout, 0.12), b, [0, hh * 0.32, hd / 2 + k.snout / 2 - 0.05], head);
  if (k.snout) mesh(new THREE.SphereGeometry(Math.min(hw, hh) * 0.09, 10, 8), M("#1a1416", { roughness: 0.25 }), [0, hh * 0.45, hd / 2 + k.snout - 0.03], head);
  if (k.beak) mesh(new THREE.ConeGeometry(hw * 0.2, hw * 0.55, 8), c3, [0, hh * 0.45, hd * 0.55], head, [Math.PI / 2 + 0.25, 0, 0]);
  if (k.form === "biped") { const jaw = mesh(RB(hw * 0.85, hh * 0.32, hd * 0.85, 0.1), b, [0, -0.12, hd * 0.12], head, [0.22, 0, 0]); jaw.name = "jaw"; mesh(RB(hw * 0.7, 0.06, hd * 0.6, 0.02), M("#8a2030"), [0, 0.06, hd * 0.12], head); for (let i = 0; i < 6; i++) mesh(new THREE.ConeGeometry(0.07, 0.2, 4), c3, [(i - 2.5) * hw * 0.13, hh * 0.22, hd * 0.5], head, [Math.PI, 0, 0]); }
  if (k.form === "longneck") mesh(RB(hw * 0.7, hh * 0.3, hd * 0.4, 0.1), b, [0, hh * 0.25, hd * 0.45], head);
  if (k.form === "frog") { /* frogs: eyes on top */ }
  const eyeZ = hd / 2 + 0.02, eyeY = k.form === "frog" ? hh * 1.05 : hh * 0.68, eyeSize = Math.min(hw, hh) * (k.form === "biped" ? 0.16 : 0.2);
  eyes(head, hw, eyeY, k.form === "frog" ? hd * 0.2 : eyeZ - eyeSize * 0.4, eyeSize);
  const earM = k.patches === "panda" ? b : a;
  for (const sx of [-1, 1]) {
    if (k.ears === "point") mesh(new THREE.ConeGeometry(hw * 0.18, hh * 0.45, 4), earM, [sx * hw * 0.3, hh + hh * 0.15, -hd * 0.05], head, [0, Math.PI / 4, sx * -0.2]);
    if (k.ears === "flop") mesh(RB(hw * 0.22, hh * 0.7, hd * 0.35, 0.08), b, [sx * hw * 0.55, hh * 0.65, -hd * 0.05], head, [0, 0, sx * 0.25]);
    if (k.ears === "round") mesh(new THREE.SphereGeometry(hw * 0.18, 12, 8), earM, [sx * hw * 0.38, hh * 1.0, -hd * 0.1], head);
    if (k.ears === "horn") mesh(new THREE.ConeGeometry(hw * 0.08, hh * 0.4, 8), M("#e8dcc0"), [sx * hw * 0.35, hh * 1.1, -hd * 0.1], head, [0, 0, sx * -0.5]);
    if (k.patches === "panda") mesh(new THREE.SphereGeometry(eyeSize * 1.6, 12, 8), b, [sx * hw * 0.24, eyeY, eyeZ - eyeSize * 1.2], head).scale.set(1, 1.2, 0.5);
  }
  root.add(head);
  if (k.tail) {
    tail = new THREE.Group(); const back = k.form === "bird" ? -bd * 0.5 : -bd / 2;
    tail.position.set(0, L + bh * (k.form === "biped" ? 0.45 : 0.75), back); root.add(tail);
    if (k.form === "biped" || k.form === "longneck") { mesh(new THREE.ConeGeometry(bw * 0.3, k.tail, 10), a, [0, 0, -k.tail / 2], tail, [-Math.PI / 2 - 0.15, 0, 0]); }
    else if (k.form === "bird") mesh(RB(bw * 0.6, 0.12, k.tail, 0.05), b, [0, -0.1, -k.tail / 2], tail, [0.5, 0, 0]);
    else mesh(RB(k.legW * 0.6, k.legW * 0.6, k.tail, 0.1), a, [0, 0.1, -k.tail / 2], tail, [-0.6, 0, 0]);
    if (k.spikes) for (let i = 0; i < 6; i++) mesh(new THREE.ConeGeometry(0.2, 0.5, 4), c3 === a ? b : M(k.c2), [0, L + bh * 1.0 - i * 0.25, -i * 0.7], root);
  }
  root.scale.setScalar(scale);
  return { root, head, legs, tail };
};
