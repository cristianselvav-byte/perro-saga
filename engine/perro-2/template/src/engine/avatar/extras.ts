// Perro: accessories that turn the same blocky body into a hero, a wizard, a king, a knight or a figure from history.
// All generic shapes of our own (no film, comic or game designs). Head space: radius 0.6, height 1.2, origin at the chin.
// Body space: torso y 2..4, x -1..1, z -0.5..0.5, facing +Z.
import * as THREE from "three";

export const EXTRA_KINDS = ["cape", "wizardHat", "crown", "helmet", "beard", "mustache", "glasses", "topHat", "tricorn", "laurel", "headband", "armor", "scarf", "eyeMask"] as const;
export type ExtraKind = (typeof EXTRA_KINDS)[number];
export type Extra = { kind: ExtraKind; color?: string; color2?: string };

const DEF: Record<ExtraKind, [string, string]> = {
  cape: ["#c8202c", "#f2c230"], wizardHat: ["#3a2a8a", "#f2d050"], crown: ["#f2c230", "#d02040"], helmet: ["#b8bcc8", "#6a6e7a"],
  beard: ["#5a3a22", "#5a3a22"], mustache: ["#3a2618", "#3a2618"], glasses: ["#1a1a22", "#9fd8ff"], topHat: ["#16161c", "#a02030"],
  tricorn: ["#202028", "#e8d8a0"], laurel: ["#5a9a3a", "#3f7a28"], headband: ["#d02a2a", "#ffffff"], armor: ["#9aa0ae", "#f2c230"],
  scarf: ["#2a7ad0", "#ffffff"], eyeMask: ["#1a1a26", "#1a1a26"],
};
const m = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o });
const put = (g: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number], r: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1]) => {
  const x = new THREE.Mesh(geo, mat); x.position.set(...p); x.rotation.set(...r); x.scale.set(...s); x.castShadow = true; x.receiveShadow = true; g.add(x); return x;
};

/** accessories that ride on the head (they turn with it) */
export const headExtras = (list: Extra[] = []) => {
  const g = new THREE.Group();
  for (const e of list) {
    const [c1, c2] = [e.color ?? DEF[e.kind][0], e.color2 ?? DEF[e.kind][1]], a = m(c1), b = m(c2);
    switch (e.kind) {
      case "wizardHat": {
        put(g, new THREE.CylinderGeometry(1.0, 1.0, 0.07, 28), a, [0, 1.12, 0]);
        const cone = put(g, new THREE.ConeGeometry(0.58, 1.5, 24, 4), a, [0, 1.88, -0.05], [-0.18, 0, 0.08]);
        cone.geometry.translate(0, 0, 0);
        put(g, new THREE.CylinderGeometry(0.6, 0.6, 0.12, 24), b, [0, 1.2, 0]);
        for (const [x, y, z] of [[0.25, 1.6, 0.42], [-0.18, 1.95, 0.3], [0.1, 2.25, 0.15]] as const) put(g, new THREE.OctahedronGeometry(0.07), m(c2, { emissive: c2, emissiveIntensity: 0.6 }), [x, y, z]);
        break;
      }
      case "crown": {
        put(g, new THREE.CylinderGeometry(0.64, 0.64, 0.26, 24, 1, true), m(c1, { metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide }), [0, 1.2, 0]);
        for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; put(g, new THREE.ConeGeometry(0.1, 0.26, 4), m(c1, { metalness: 0.6, roughness: 0.3 }), [Math.sin(t) * 0.6, 1.45, Math.cos(t) * 0.6]); }
        put(g, new THREE.OctahedronGeometry(0.08), m(c2, { emissive: c2, emissiveIntensity: 0.3 }), [0, 1.2, 0.65]);
        break;
      }
      case "helmet": {
        put(g, new THREE.SphereGeometry(0.68, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), m(c1, { metalness: 0.7, roughness: 0.35 }), [0, 0.78, 0]);
        put(g, new THREE.BoxGeometry(0.12, 0.5, 0.08), m(c2, { metalness: 0.7, roughness: 0.35 }), [0, 0.86, 0.66]); // nose guard
        put(g, new THREE.BoxGeometry(0.1, 0.4, 0.7), m(c2), [0, 1.48, -0.05]); // crest
        break;
      }
      case "beard": put(g, new THREE.BoxGeometry(1.0, 0.5, 0.35), a, [0, 0.12, 0.5], [0.1, 0, 0]); put(g, new THREE.ConeGeometry(0.4, 0.45, 4), a, [0, -0.22, 0.52], [Math.PI, Math.PI / 4, 0]); break;
      case "mustache": for (const sx of [-1, 1]) put(g, new THREE.BoxGeometry(0.3, 0.09, 0.08), a, [sx * 0.15, 0.4, 0.61], [0, 0, sx * -0.25]); break;
      case "glasses": {
        const frame = m(c1, { roughness: 0.3 }), lens = m(c2, { transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.2 });
        for (const sx of [-1, 1]) { put(g, new THREE.TorusGeometry(0.15, 0.025, 6, 20), frame, [sx * 0.2, 0.66, 0.62]); put(g, new THREE.CircleGeometry(0.14, 16), lens, [sx * 0.2, 0.66, 0.625]); }
        put(g, new THREE.BoxGeometry(0.12, 0.03, 0.03), frame, [0, 0.68, 0.62]);
        break;
      }
      case "topHat": put(g, new THREE.CylinderGeometry(0.95, 0.95, 0.06, 28), a, [0, 1.12, 0]); put(g, new THREE.CylinderGeometry(0.5, 0.55, 0.9, 24), a, [0, 1.6, 0]); put(g, new THREE.CylinderGeometry(0.555, 0.555, 0.14, 24), b, [0, 1.22, 0]); break;
      case "tricorn": {
        put(g, new THREE.CylinderGeometry(0.62, 0.64, 0.3, 24), a, [0, 1.2, 0]);
        for (let i = 0; i < 3; i++) { const t = (i / 3) * Math.PI * 2; put(g, new THREE.BoxGeometry(0.9, 0.36, 0.1), a, [Math.sin(t) * 0.62, 1.22, Math.cos(t) * 0.62], [0.3, t, 0]); put(g, new THREE.BoxGeometry(0.9, 0.04, 0.11), b, [Math.sin(t) * 0.63, 1.41, Math.cos(t) * 0.63], [0.3, t, 0]); }
        break;
      }
      case "laurel": for (let i = 0; i < 14; i++) { const t = ((i - 6.5) / 14) * Math.PI * 1.7 + Math.PI; put(g, new THREE.SphereGeometry(0.1, 6, 4), i % 2 ? a : b, [Math.sin(t) * 0.63, 1.02 + Math.abs(i - 6.5) * 0.004, Math.cos(t) * 0.63], [0, t, 0.6], [1, 0.5, 1.8]); } break;
      case "headband": put(g, new THREE.CylinderGeometry(0.625, 0.625, 0.16, 28, 1, true), m(c1, { side: THREE.DoubleSide }), [0, 0.98, 0]); put(g, new THREE.BoxGeometry(0.1, 0.5, 0.04), a, [0.15, 0.78, -0.64], [0, 0, 0.3]); break;
      case "eyeMask": { // a band at eye height with two holes: the eyes of the face decal stay visible
        const ring = new THREE.CylinderGeometry(0.618, 0.618, 0.22, 40, 1, true, 0.62, Math.PI * 2 - 1.24);
        put(g, ring, m(c1, { side: THREE.DoubleSide }), [0, 0.68, 0]);
        put(g, new THREE.BoxGeometry(0.12, 0.22, 0.05), m(c1), [0, 0.68, 0.6]);
        break;
      }
      default: break;
    }
  }
  return g;
};

/** accessories that ride on the body: a cape that hangs from the shoulders, a chest plate, a scarf */
export const bodyExtras = (list: Extra[] = []) => {
  const g = new THREE.Group();
  for (const e of list) {
    const [c1, c2] = [e.color ?? DEF[e.kind][0], e.color2 ?? DEF[e.kind][1]];
    if (e.kind === "cape") {
      const geo = new THREE.PlaneGeometry(2.3, 3.3, 6, 8), pos = geo.getAttribute("position");
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), k = (1.65 - y) / 3.3; pos.setZ(i, -k * 0.55 - Math.cos(x * 2.2) * 0.06 * k); pos.setX(i, x * (1 + k * 0.25)); }
      geo.computeVertexNormals();
      const cape = put(g, geo, m(c1, { side: THREE.DoubleSide, roughness: 0.65 }), [0, 2.35, -0.56]);
      cape.name = "cape";
      put(g, new THREE.BoxGeometry(2.1, 0.18, 1.1), m(c2, { metalness: 0.4, roughness: 0.4 }), [0, 3.93, 0]); // the clasp band on the shoulders
    } else if (e.kind === "armor") {
      put(g, new THREE.BoxGeometry(2.08, 1.5, 0.14), m(c1, { metalness: 0.75, roughness: 0.3 }), [0, 3.15, 0.52]);
      put(g, new THREE.BoxGeometry(0.5, 0.5, 0.05), m(c2, { metalness: 0.5, roughness: 0.3 }), [0, 3.3, 0.61], [0, 0, Math.PI / 4]);
      for (const sx of [-1, 1]) put(g, new THREE.SphereGeometry(0.6, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), m(c1, { metalness: 0.75, roughness: 0.3 }), [sx * 1.45, 3.85, 0]);
    } else if (e.kind === "scarf") {
      put(g, new THREE.TorusGeometry(0.62, 0.17, 8, 20), m(c1), [0, 4.02, 0], [Math.PI / 2, 0, 0], [1.25, 0.8, 1]);
      put(g, new THREE.BoxGeometry(0.34, 1.0, 0.12), m(c2 === "#ffffff" ? c1 : c2), [0.42, 3.45, 0.6], [0.05, 0, 0.12]);
    }
  }
  return g;
};
