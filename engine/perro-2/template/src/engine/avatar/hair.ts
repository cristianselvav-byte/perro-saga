// Hair and hats: separate faceted low-poly meshes sitting on the head (head: radius 0.6, height 1.2, origin at the chin).
import * as THREE from "three";

export type HairStyle = "sidePart" | "bob" | "long" | "ponytail" | "tufts" | "bun" | "curly" | "spikyTop" | "bald" | "beanie" | "rainHat" | "trenzas" | "sombrero" | "gorra";

const cap = (r: number, h: number, seg = 22) => {
  // 1.2: a full shell that follows the skull (radius 0.6, corner at 0.92..1.2) with a clean hairline. The old 9-sided
  // dome cut into the head and the skin showed through it in scallops.
  const top = Math.max(0.36, h), pts = [[r, -0.06], [r + 0.012, 0.04], [r, 0.12], [r - 0.03, 0.2], [r - 0.13, top * 0.86], [r - 0.3, top * 0.97], [0.001, top]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, seg);
  return g;
};
const add = (grp: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number], rot: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.set(...rot); m.scale.set(...s);
  m.castShadow = true;
  grp.add(m);
  return m;
};

export const buildHair = (style: HairStyle, color: string) => {
  const grp = new THREE.Group();
  if (style === "bald") return grp;
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.62, flatShading: true, side: THREE.DoubleSide });
  const R = 0.66;
  const spike = new THREE.ConeGeometry(0.16, 0.42, 4);
  const box = new THREE.BoxGeometry(1, 1, 1);
  switch (style) {
    case "sidePart": { // H01: smooth swept cap sitting low on the forehead, lower on one side, short pointed sideburns
      const smooth = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
      // hairline: high over the forehead (tilted back), lower at the back; tilted sideways so one side sits lower
      const dome = new THREE.SphereGeometry(0.71, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
      add(grp, dome, smooth, [0, 0.8, -0.05], [-0.3, 0, -0.14], [1, 0.86, 1.03]);
      add(grp, new THREE.SphereGeometry(0.3, 10, 6), smooth, [0.22, 1.0, 0.34], [0, 0, -0.3], [1.25, 0.5, 1]); // the swept fringe bulge
      for (const sx of [-1, 1]) add(grp, spike, smooth, [sx * 0.59, 0.72, 0.1], [Math.PI, 0, 0], [0.3, 0.6, 0.8]);
      break;
    }
    case "bob": // H02: shoulder-length straight bob with a straight fringe
      add(grp, cap(R, 0.4), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.42, -0.34], [0, 0, 0], [1.34, 1.05, 0.66]);
      for (const sx of [-1, 1]) add(grp, box, mat, [sx * 0.6, 0.45, 0], [0, 0, 0], [0.16, 1.0, 0.9]);
      add(grp, box, mat, [0, 0.98, 0.52], [0, 0, 0], [1.1, 0.2, 0.16]);
      break;
    case "long": // H03: long layered hair, one thick lock in front of the shoulder
      add(grp, cap(R + 0.04, 0.48), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.1, -0.4], [0.08, 0, 0], [1.4, 1.9, 0.6]);
      add(grp, box, mat, [0.62, 0.0, 0.2], [0, 0, 0.08], [0.34, 1.8, 0.4]);
      add(grp, box, mat, [-0.62, 0.45, 0.05], [0, 0, 0], [0.18, 1.0, 0.8]);
      add(grp, spike, mat, [0.2, 0.98, 0.5], [1.75, 0, 0.9], [1.1, 1.1, 0.6]);
      break;
    case "ponytail": // H04
      add(grp, cap(R + 0.02, 0.46), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.65, -0.3], [0, 0, 0], [1.3, 0.6, 0.7]);
      add(grp, box, mat, [0.5, -0.1, -0.2], [0, 0, 0.12], [0.36, 1.7, 0.36]);
      break;
    case "tufts": // H05
      add(grp, cap(R, 0.36), mat, [0, 0.92, 0]);
      for (let i = 0; i < 6; i++) add(grp, spike, mat, [Math.cos(i * 1.05) * 0.36, 1.36, Math.sin(i * 1.05) * 0.36], [Math.sin(i) * 0.5, 0, Math.cos(i * 2) * 0.5], [0.8, 0.7, 0.8]);
      break;
    case "bun": // H06
      add(grp, cap(R, 0.4), mat, [0, 0.9, 0]);
      add(grp, new THREE.IcosahedronGeometry(0.26, 0), mat, [0, 1.5, -0.12]);
      break;
    case "curly": // H07
      for (let i = 0; i < 9; i++) add(grp, new THREE.IcosahedronGeometry(0.3, 0), mat, [Math.cos(i * 0.7) * 0.42 * (i < 8 ? 1 : 0), 0.95 + (i % 3) * 0.13, Math.sin(i * 0.7) * 0.42 * (i < 8 ? 1 : 0) - 0.05]);
      break;
    case "spikyTop": // H08
      add(grp, cap(R, 0.3), mat, [0, 0.92, 0]);
      for (let i = 0; i < 7; i++) add(grp, spike, mat, [Math.cos(i * 0.9) * 0.3, 1.4, Math.sin(i * 0.9) * 0.3], [0, i, 0], [0.9, 1.3, 0.9]);
      break;
    case "rainHat": // a domed hat with a wide brim, lower at the back
      mat.flatShading = false;
      add(grp, cap(R + 0.04, 0.6, 20), mat, [0, 0.8, 0]);
      add(grp, new THREE.CylinderGeometry(R + 0.42, R + 0.5, 0.09, 24), mat, [0, 0.82, -0.06], [-0.12, 0, 0]);
      break;
    case "trenzas": { // two plaits with ribbons and flowers
      add(grp, cap(R + 0.02, 0.42), mat, [0, 0.9, 0]); add(grp, box, mat, [0, 0.62, -0.32], [0, 0, 0], [1.24, 0.7, 0.62]);
      const ball = new THREE.SphereGeometry(1, 12, 8), m = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 });
      for (const sx of [-1, 1]) { for (let i = 0; i < 6; i++) add(grp, ball, mat, [sx * (0.66 + i * 0.012), 0.55 - i * 0.24, 0.12], [0, 0, 0], [0.17 - i * 0.012, 0.16, 0.17 - i * 0.012]); add(grp, ball, m("#e8443c"), [sx * 0.72, -0.86, 0.12], [0, 0, 0], [0.17, 0.09, 0.17]); }
      for (const [x, y, z, c] of [[0.5, 1.16, 0.34, "#e8443c"], [0.34, 1.3, 0.3, "#ff8ab8"], [0.6, 1.24, 0.12, "#f8d640"]] as const) add(grp, ball, m(c), [x, y, z], [0, 0, 0], [0.16, 0.15, 0.14]);
      break;
    }
    case "sombrero": { // palm-leaf hat with a dark band, hair showing at the nape
      const dark = new THREE.MeshStandardMaterial({ color: "#1c1411", roughness: 0.7 }), straw = new THREE.MeshStandardMaterial({ color, roughness: 0.9 }), band = new THREE.MeshStandardMaterial({ color: "#3a2018", roughness: 0.8 });
      add(grp, cap(R - 0.02, 0.36), dark, [0, 0.82, 0]); add(grp, new THREE.LatheGeometry([[0.66, 0], [1.0, 0.02], [1.24, 0.1], [1.26, 0.14], [1.0, 0.07], [0.68, 0.06], [0.64, 0.44], [0.52, 0.56], [0.3, 0.52], [0.001, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 30), straw, [0, 1.0, 0], [-0.07, 0, 0]); (straw as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
      add(grp, new THREE.CylinderGeometry(0.675, 0.69, 0.13, 26, 1, true), band, [0, 1.12, 0], [-0.07, 0, 0]);
      break;
    }
    case "gorra": { // baseball cap
      const dark = new THREE.MeshStandardMaterial({ color: "#1c1411", roughness: 0.7 }), soft = new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide });
      add(grp, cap(R - 0.02, 0.3), dark, [0, 0.8, 0]); add(grp, new THREE.SphereGeometry(0.69, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), soft, [0, 0.94, 0], [0, 0, 0], [0.99, 0.74, 0.99]);
      add(grp, new THREE.CylinderGeometry(0.62, 0.62, 0.07, 24, 1, false, -Math.PI / 2, Math.PI), soft, [0, 0.99, 0.5], [0.16, 0, 0], [1, 1, 1.25]); add(grp, new THREE.SphereGeometry(0.06, 10, 8), soft, [0, 1.45, 0]);
      break;
    }
    case "beanie": // H11
      mat.flatShading = false;
      add(grp, cap(R + 0.03, 0.62, 20), mat, [0, 0.78, 0]);
      add(grp, new THREE.CylinderGeometry(R + 0.06, R + 0.06, 0.2, 20), mat, [0, 0.82, 0]);
      break;
  }
  return grp;
};
