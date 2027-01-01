// Perro "film" body: rounded, detailed animated-film characters (no blocks). Same rig as the blocky avatar
// (shoulder pivots at (±1, 4, 0), hips at (±0.5, 2, 0), head pivot at y 3.96) so every clip and camera works unchanged.
// The face is real 3D: eyeballs with iris, pupil and a catch-light, lids, brows and a sculpted mouth, driven by the
// same expression names as the decal faces (EXPRESSIONS in faces.ts).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { CharacterDef } from "../../schema/cast";
import { EXPRESSIONS, type FaceOpts, type FaceSpec, type Mouth } from "./faces";

type Parts = { lean: THREE.Group; head: THREE.Group; shoulder: Record<"L" | "R", THREE.Group>; hip: Record<"L" | "R", THREE.Group> };
const shadow = <T extends THREE.Mesh>(m: T) => { m.castShadow = true; m.receiveShadow = true; return m; };
const skinMat = (c: string) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.48, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color("#ffb0a0"), clearcoat: 0.08 });
const clothMat = (c: string, map?: THREE.Texture) => new THREE.MeshPhysicalMaterial({ color: map ? "#ffffff" : c, map, roughness: 0.82, sheen: 0.7, sheenRoughness: 0.8, sheenColor: new THREE.Color(c).lerp(new THREE.Color("#ffffff"), 0.4) });
const flat = (c: string, rough = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, polygonOffset: true, polygonOffsetFactor: -2 });
const capsule = (r: number, len: number, m: THREE.Material) => shadow(new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 20), m));

/** shirt / dress texture that wraps a capsule torso: stripes, plaid or plain, with a darker hem */
const shirtTexture = (t: { kind: string; color: string; color2?: string; bands?: number; strip?: string; trim?: string }) => {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = t.color; g.fillRect(0, 0, 256, 256);
  if (t.kind === "stripes") { const n = (t.bands ?? 4) * 2, h = 256 / n; g.fillStyle = t.color2 ?? "#ffffff"; for (let i = 1; i < n; i += 2) g.fillRect(0, i * h, 256, h * 0.85); }
  else if (t.kind === "plaid") { g.globalAlpha = 0.35; g.fillStyle = t.color2 ?? "#000000"; for (let i = 0; i < 256; i += 32) { g.fillRect(i, 0, 12, 256); g.fillRect(0, i, 256, 12); } g.globalAlpha = 1; }
  else if (t.kind === "varsity") { g.fillStyle = t.strip ?? "#ffffff"; g.fillRect(0, 118, 256, 20); }
  else if (t.kind === "coat") { g.fillStyle = t.trim ?? "#e8d8b0"; g.fillRect(124, 0, 8, 256); for (let y = 60; y < 220; y += 40) { g.beginPath(); g.arc(140, y, 5, 0, 7); g.fill(); } }
  g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0, 236, 256, 20); // hem
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; return tex;
};

// ---------------------------------------------------------------- face
type EyeRig = { ball: THREE.Group; iris: THREE.Group; up: THREE.Mesh; low: THREE.Mesh; side: number };
const HEAD_R = 0.92, HEAD_Y = 1.08, EYE_R = 0.235, EYE_Y = 1.16, EYE_X = 0.31, FACE_Z = 0.7;

const lineMesh = (pts: [number, number][], r: number, m: THREE.Material) => {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 24, r, 8, false), m);
};
const shapeMesh = (pts: [number, number][], m: THREE.Material) => {
  const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) s.lineTo(...p); s.closePath();
  return new THREE.Mesh(new THREE.ShapeGeometry(s, 12), m);
};
const ellipsePts = (rx: number, ry: number, from = 0, to = Math.PI * 2, n = 28): [number, number][] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = from + (to - from) * (i / n); return [Math.cos(a) * rx, Math.sin(a) * ry]; });

class FilmFace {
  private eyes: EyeRig[] = [];
  private brows: THREE.Mesh[] = [];
  private mouth = new THREE.Group();
  private blush: THREE.Mesh[] = [];
  private ink = flat("#2a1410", 0.5); private lip = flat("#3a0e14", 0.5); private tongue = flat("#e0607a", 0.5); private teeth = flat("#fbf6ee", 0.3);
  constructor(private head: THREE.Group, private skin: THREE.Material, browColor: string) {
    const white = new THREE.MeshPhysicalMaterial({ color: "#fbfbf8", roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });
    const irisM = new THREE.MeshPhysicalMaterial({ color: "#5a3a22", roughness: 0.3, clearcoat: 1 }), pupilM = new THREE.MeshStandardMaterial({ color: "#060606", roughness: 0.2 });
    const glint = new THREE.MeshBasicMaterial({ color: "#ffffff" });
    const browM = new THREE.MeshStandardMaterial({ color: browColor, roughness: 0.7 });
    for (const side of [1, -1]) {
      const ball = new THREE.Group(); ball.position.set(side * EYE_X, EYE_Y, FACE_Z); head.add(ball);
      ball.add(shadow(new THREE.Mesh(new THREE.SphereGeometry(EYE_R, 32, 24), white)));
      const iris = new THREE.Group(); ball.add(iris);
      const ir = new THREE.Mesh(new THREE.SphereGeometry(EYE_R * 0.56, 24, 16, 0, Math.PI * 2, 0, 0.75), irisM); ir.rotation.x = Math.PI / 2; ir.position.z = EYE_R * 0.86; iris.add(ir);
      const pu = new THREE.Mesh(new THREE.SphereGeometry(EYE_R * 0.3, 20, 12, 0, Math.PI * 2, 0, 0.75), pupilM); pu.rotation.x = Math.PI / 2; pu.position.z = EYE_R * 0.93; iris.add(pu);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(EYE_R * 0.09, 10, 8), glint); gl.position.set(-side * EYE_R * 0.12 + EYE_R * 0.1, EYE_R * 0.18, EYE_R * 1.0); iris.add(gl);
      const lidGeo = new THREE.SphereGeometry(EYE_R * 1.07, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
      const up = shadow(new THREE.Mesh(lidGeo, skin)), low = shadow(new THREE.Mesh(lidGeo, skin)); low.rotation.z = Math.PI;
      ball.add(up, low);
      this.eyes.push({ ball, iris, up, low, side });
      const brow = shadow(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, -0.15, 0), new THREE.Vector3(0.05, 0, 0), new THREE.Vector3(0, 0.15, 0)), 12, 0.038, 8, false), browM)); brow.rotation.z = Math.PI / 2;
      brow.position.set(side * EYE_X, EYE_Y + 0.33, 0.77); brow.rotation.y = side * 0.32; head.add(brow); this.brows.push(brow);
      const b = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), new THREE.MeshBasicMaterial({ color: "#ff6a7a", transparent: true, opacity: 0.25, depthWrite: false }));
      b.position.set(side * 0.5, 0.86, Math.sqrt(HEAD_R ** 2 - 0.25 - 0.05) + 0.01); b.lookAt(side * 1.5, 0.7, 3); head.add(b); this.blush.push(b);
    }
    this.mouth.position.set(0, 0.74, Math.sqrt(HEAD_R ** 2 - (0.74 - HEAD_Y) ** 2) + 0.005); head.add(this.mouth);
  }
  private lids(upper: number, lower: number, scale = 1) {
    for (const e of this.eyes) {
      e.up.rotation.x = -Math.PI / 2 + Math.PI * Math.min(0.98, upper);   // 0 open (lid folded back), 0.5 half, 1 closed
      e.low.rotation.x = Math.PI / 2 - Math.PI * 0.5 * Math.min(0.9, lower); // 0 hidden, rises as lower grows
      e.low.rotation.z = Math.PI;
      e.ball.scale.setScalar(scale);
    }
  }
  private browPose(kind: string) {
    this.brows.forEach((b, i) => {
      const s = this.eyes[i].side; let tilt = 0, dy = 0;
      if (kind === "angry") { tilt = -0.45 * s; dy = -0.08; } else if (kind === "worried") { tilt = 0.4 * s; dy = 0.04; }
      else if (kind === "oneArch") { tilt = i === 0 ? 0.25 : 0; dy = i === 0 ? 0.1 : -0.03; } else if (kind === "up") { dy = 0.12; }
      b.rotation.set(0, s * 0.32, Math.PI / 2 + tilt); b.position.y = EYE_Y + 0.33 + dy;
    });
  }
  private setMouth(m: Mouth) {
    this.mouth.clear();
    const add = (o: THREE.Object3D) => this.mouth.add(o);
    const open = (rx: number, ry: number, tongue = true, teethTop = true) => {
      add(shapeMesh(ellipsePts(rx, ry, Math.PI, Math.PI * 2).concat([[rx, 0.02], [-rx, 0.02]]).map(([x, y]) => [x, y] as [number, number]), this.lip));
      if (teethTop) { const t = shapeMesh([[-rx * 0.8, 0.02], [rx * 0.8, 0.02], [rx * 0.7, -ry * 0.22], [-rx * 0.7, -ry * 0.22]], this.teeth); t.position.z = 0.003; add(t); }
      if (tongue) { const g = shapeMesh(ellipsePts(rx * 0.55, ry * 0.4), this.tongue); g.position.set(0, -ry * 0.72, 0.004); add(g); }
    };
    switch (m) {
      case "smallD": open(0.13, 0.11); break;
      case "bigD": open(0.22, 0.2); break;
      case "o": { const o = shapeMesh(ellipsePts(0.08, 0.1), this.lip); o.position.y = -0.03; add(o); break; }
      case "scream": { const o = shapeMesh(ellipsePts(0.16, 0.24), this.lip); o.position.y = -0.1; add(o); const g = shapeMesh(ellipsePts(0.1, 0.07), this.tongue); g.position.set(0, -0.26, 0.003); add(g); break; }
      case "grit": case "teethGrid": {
        add(shapeMesh(ellipsePts(0.2, 0.09), this.lip)); const t = shapeMesh(ellipsePts(0.18, 0.065), this.teeth); t.position.z = 0.003; add(t);
        const l = lineMesh([[-0.17, 0], [0.17, 0]], 0.008, this.ink); l.position.z = 0.006; add(l); break;
      }
      case "frown": add(lineMesh([[-0.15, -0.06], [-0.07, 0.01], [0.07, 0.01], [0.15, -0.06]], 0.022, this.ink)); break;
      case "dash": add(lineMesh([[-0.1, 0], [0.1, 0]], 0.022, this.ink)); break;
      case "smirk": add(lineMesh([[-0.12, 0], [0.04, -0.02], [0.15, 0.06]], 0.022, this.ink)); break;
      case "zigzag": case "wavy": add(lineMesh([[-0.15, 0], [-0.07, 0.03], [0, -0.02], [0.07, 0.03], [0.15, 0]], 0.02, this.ink)); break;
      case "smileU": add(lineMesh([[-0.17, 0.06], [-0.08, -0.04], [0.08, -0.04], [0.17, 0.06]], 0.024, this.ink)); break;
      case "wideU": open(0.2, 0.12, true, true); break;
      default: open(0.12, 0.09);
    }
  }
  set(spec: FaceSpec, o: FaceOpts = {}) {
    const eyes = spec.eyes;
    let upper = 0.05, lower = 0, scale = 1, pupil = 1;
    if (eyes === "hollow") { upper = 0; scale = 1.12; pupil = 0.62; }
    else if (eyes === "halfLid") upper = 0.5;
    else if (eyes === "lines" || eyes === "closedWavy") upper = 1;
    else if (eyes === "arcs") { upper = 0.3; lower = 0.72; }
    else if (eyes === "chevron") { upper = 0.62; lower = 0.5; }
    else if (eyes === "dots") { upper = 0.08; pupil = 0.8; }
    if (o.blink && eyes !== "arcs") upper = 1;
    this.lids(upper, lower, scale);
    const look = o.look ?? spec.look ?? [0, 0];
    for (const e of this.eyes) { e.iris.rotation.set(-look[1] * 6, look[0] * 6, 0); e.iris.scale.setScalar(pupil); }
    this.browPose(spec.brows ?? (eyes === "hollow" || spec.mouth === "scream" ? "up" : "none"));
    this.setMouth(o.mouth && !["scream", "grit", "teethGrid", "zigzag"].includes(spec.mouth) ? o.mouth : spec.mouth);
    for (const b of this.blush) b.visible = !!spec.cheeks || eyes === "arcs" || spec.mouth === "bigD";
  }
}

// ---------------------------------------------------------------- hair
const hairFilm = (style: string, color: string) => {
  const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.75, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.45) });
  const cap = shadow(new THREE.Mesh(new THREE.SphereGeometry(HEAD_R * 1.05, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.46), m));
  cap.position.y = HEAD_Y; cap.rotation.x = -0.32; g.add(cap);
  const back = shadow(new THREE.Mesh(new THREE.SphereGeometry(HEAD_R * 1.03, 32, 20, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.3, Math.PI * 0.42), m));
  back.position.y = HEAD_Y; back.rotation.y = Math.PI; g.add(back);
  const blob = (x: number, y: number, z: number, s: [number, number, number]) => { const b = shadow(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), m)); b.position.set(x, y, z); b.scale.set(...s); g.add(b); return b; };
  if (style !== "beanie") { // a swept fringe and big soft locks on the crown give the hair volume (no helmet look)
    const fr = blob(0.16, HEAD_Y + 0.74, 0.48, [0.6, 0.18, 0.32]); fr.rotation.set(0.5, 0, -0.22);
    for (const [x, z, r] of [[-0.45, 0.05, 0.4], [0.42, 0.0, -0.35], [0.0, -0.4, 0], [-0.25, 0.35, 0.3]] as [number, number, number][]) {
      const l = blob(x, HEAD_Y + 0.68, z, [0.42, 0.26, 0.4]); l.rotation.set(0, r, x * 0.6);
    }
  }
  if (style === "spikyTop") {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2, r = 0.42;
      const c = shadow(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.75, 12), m));
      c.position.set(Math.cos(a) * r, HEAD_Y + 0.9, Math.sin(a) * r * 0.9 - 0.08); c.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); g.add(c);
    }
    blob(0, HEAD_Y + 0.9, 0.05, [0.42, 0.25, 0.42]);
  } else if (style === "bun") { blob(0, HEAD_Y + 0.95, -0.25, [0.36, 0.33, 0.36]); }
  else if (style === "bob") { blob(0.72, HEAD_Y - 0.1, -0.05, [0.28, 0.55, 0.5]); blob(-0.72, HEAD_Y - 0.1, -0.05, [0.28, 0.55, 0.5]); blob(0, HEAD_Y - 0.05, -0.55, [0.8, 0.6, 0.4]); }
  else if (style === "ponytail") { const p = blob(0, HEAD_Y + 0.15, -1.0, [0.22, 0.5, 0.22]); p.rotation.x = 0.5; }
  else if (style === "long") { blob(0, HEAD_Y - 0.5, -0.55, [0.85, 1.0, 0.35]); }
  else if (style === "beanie") {
    const knit = new THREE.MeshPhysicalMaterial({ color, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color("#ffffff") });
    const b = shadow(new THREE.Mesh(new THREE.SphereGeometry(HEAD_R * 1.1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), knit)); b.position.y = HEAD_Y + 0.05; b.rotation.x = -0.12; g.add(b);
    const rim = shadow(new THREE.Mesh(new THREE.TorusGeometry(HEAD_R * 1.06, 0.1, 12, 48), knit)); rim.rotation.x = Math.PI / 2 - 0.12; rim.position.y = HEAD_Y + 0.08; g.add(rim);
  }
  return g;
};

// ---------------------------------------------------------------- body
export const buildFilm = (def: CharacterDef, p: Parts) => {
  const { skin, outfit } = def;
  const skinM = skinMat(skin), shirt = clothMat(outfit.torso.color, shirtTexture(outfit.torso as never));
  const sleeveM = clothMat(outfit.sleeves?.color ?? outfit.torso.color), pantsM = clothMat(outfit.legs.color), shoeM = new THREE.MeshPhysicalMaterial({ color: outfit.legs.shoes ?? "#2a2a30", roughness: 0.45, clearcoat: 0.4 });
  // torso: a soft rounded shape, wider at the chest
  const torso = capsule(0.68, 0.95, shirt); torso.scale.set(1.12, 1, 0.8); torso.position.y = 3.08;
  const chest = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.72, 32, 20), shirt)); chest.scale.set(1.12, 0.62, 0.78); chest.position.y = 3.72; p.lean.add(chest); p.lean.add(torso);
  const waist = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.66, 0.42, 32), pantsM)); waist.scale.set(1.1, 1, 0.8); waist.position.y = 2.12; p.lean.add(waist);
  const collar = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 10, 28), sleeveM)); collar.rotation.x = Math.PI / 2; collar.position.y = 4.05; p.lean.add(collar);
  const shortSleeve = (outfit.sleeves?.length ?? 1) < 0.7, shortLeg = (outfit.legs.length ?? 1) < 0.8;
  for (const s of ["L", "R"] as const) {
    const sx = s === "L" ? 1 : -1, arm = new THREE.Group(); arm.position.x = -sx * 0.24; arm.rotation.z = sx * 0.09; p.shoulder[s].add(arm);
    const elbow = new THREE.Group(); elbow.position.y = -0.92; elbow.rotation.set(-0.22, 0, -sx * 0.04); arm.add(elbow);
    const ball = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14), sleeveM)); ball.position.y = -0.04; arm.add(ball);
    const upper = capsule(0.21, 0.62, shortSleeve ? sleeveM : sleeveM); upper.position.y = -0.55; arm.add(upper);
    const fore = capsule(0.18, 0.62, shortSleeve ? skinM : sleeveM); fore.position.y = -0.38; elbow.add(fore);
    const elb = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), shortSleeve ? skinM : sleeveM)); elbow.add(elb);
    if (!shortSleeve) { const cuff = shadow(new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 20), sleeveM)); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.7; elbow.add(cuff); }
    // hand: palm + four fingers + thumb
    const hand = new THREE.Group(); hand.position.y = -0.9; hand.rotation.set(0.1, sx * 0.35, 0); elbow.add(hand);
    const palm = shadow(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), skinM)); palm.scale.set(0.19, 0.2, 0.11); hand.add(palm);
    for (let i = 0; i < 4; i++) { const f = capsule(0.045, 0.14, skinM); f.position.set((i - 1.5) * 0.085, -0.24, 0.01); f.rotation.x = 0.25; hand.add(f); }
    const th = capsule(0.05, 0.12, skinM); th.position.set(sx * -0.0 + -sx * 0.17, -0.06, 0.06); th.rotation.z = sx * 0.9; hand.add(th);
    // leg
    const leg = new THREE.Group(); leg.position.x = -sx * 0.07; p.hip[s].add(leg);
    const thigh = capsule(0.27, 0.6, pantsM); thigh.position.y = -0.45; leg.add(thigh);
    const shin = capsule(0.23, 0.6, shortLeg ? skinM : pantsM); shin.position.y = -1.22; leg.add(shin);
    leg.rotation.y = sx * 0.08;
    const shoe = shadow(new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.34, 0.82, 6, 0.16), shoeM)); shoe.position.set(0, -1.83, 0.14); leg.add(shoe);
    const sole = shadow(new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.08, 0.84, 4, 0.04), new THREE.MeshStandardMaterial({ color: "#f2efe8", roughness: 0.7 }))); sole.position.set(0, -1.98, 0.14); leg.add(sole);
  }
  // head
  const neck = capsule(0.27, 0.25, skinM); neck.position.y = 0.12; p.head.add(neck);
  const skull = shadow(new THREE.Mesh(new THREE.SphereGeometry(HEAD_R, 48, 32), skinM)); skull.position.y = HEAD_Y; skull.scale.set(1, 1.02, 0.97); p.head.add(skull);
  const nose = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), skinM)); nose.position.set(0, 0.93, 0.92); nose.scale.set(1, 0.85, 0.9); p.head.add(nose);
  for (const sx of [1, -1]) { const ear = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), skinM)); ear.position.set(sx * 0.9, 1.02, -0.02); ear.scale.set(0.5, 1, 0.7); p.head.add(ear); }
  p.head.add(hairFilm(def.hair.style, def.hair.color));
  const face = new FilmFace(p.head, skinM, new THREE.Color(def.hair.color).multiplyScalar(0.7).getStyle());
  return { set: (name: string, o?: FaceOpts) => face.set(EXPRESSIONS[name] ?? EXPRESSIONS.neutralTalk, o) };
};
