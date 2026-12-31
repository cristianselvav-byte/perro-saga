// The blocky avatar: six rigid parts, measured on the reference (reconstruction report B, section 1).
// Units are studs. Feet at y = 0, facing +Z. "L" = the left of the character = +X.
//   legs 1x2x1 (y 0..2), torso 2x2x1 (y 2..4), arms 1x2x1 hanging from the torso top corners,
//   head = rounded cylinder r 0.6, 1.2 tall, sitting on the torso with no neck. Box edges are hard (no bevel).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { CharacterDef } from "../../schema/cast";
import type { Pose } from "../anim/clips";
import { faceKey, type FaceOpts } from "./faces";
import { buildHair } from "./hair";
import { bodyExtras, headExtras } from "./extras";
import { buildCreature, type CreatureRig } from "./creatures";
import { buildFilm } from "./film";
import { armSide, headTexture, legSide, torsoFront, torsoSide } from "./outfits";

const HEAD_PROFILE: [number, number][] = [[0, 0], [0.36, 0], [0.52, 0.06], [0.59, 0.18], [0.6, 0.3], [0.6, 0.92], [0.57, 1.06], [0.48, 1.16], [0.32, 1.2], [0, 1.2]];
let HEAD: THREE.BufferGeometry | null = null;
export const headGeometry = () => {
  if (HEAD) return HEAD;
  // phiStart = -PI puts u = 0.5 at the front (+Z); v is remapped to be linear in height
  HEAD = new THREE.LatheGeometry(HEAD_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 40, -Math.PI, Math.PI * 2);
  const pos = HEAD.getAttribute("position"), uv = HEAD.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / 1.2);
  HEAD.computeVertexNormals();
  return HEAD;
};
const LIMB = new RoundedBoxGeometry(0.97, 2, 0.97, 3, 0.1); // 1.2: softly rounded edges catch the light; proportions unchanged
const LEG = new RoundedBoxGeometry(0.965, 2, 0.98, 3, 0.08); // the two legs touch; a hairline gap reads as the seam
const TORSO = new RoundedBoxGeometry(2, 2.02, 1, 3, 0.1);
const ROUGH = 0.85; // avatars are matte: no visible specular in the reference
// 1.6 "cine": the same proportions with much rounder edges and a soft plastic sheen (lit by the environment)
const LIMB_C = new RoundedBoxGeometry(0.97, 2, 0.97, 6, 0.3);
const LEG_C = new RoundedBoxGeometry(0.965, 2, 0.98, 6, 0.26);
const TORSO_C = new RoundedBoxGeometry(2, 2.02, 1, 6, 0.34);
export const avatarStyle = { cine: false, film: false };
// Perro "toon" body: same rig, softer cartoon shapes (capsule limbs, round torso, bigger head, round hands and shoes)
const LIMB_T = new RoundedBoxGeometry(0.78, 2, 0.78, 8, 0.38);
const LEG_T = new RoundedBoxGeometry(0.82, 2, 0.84, 8, 0.4);
const TORSO_T = new RoundedBoxGeometry(1.86, 2.0, 1.2, 8, 0.58);
const mat = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: avatarStyle.cine ? 0.5 : ROUGH, metalness: 0, ...(avatarStyle.cine && o.roughness ? { ...o, roughness: Math.min(o.roughness, 0.42) } : o) });
const d2r = Math.PI / 180;

export class Avatar {
  readonly root = new THREE.Group(); // place and yaw this
  private lean = new THREE.Group(); // torsoPitch + rootY
  private head = new THREE.Group();
  private shoulder: Record<"L" | "R", THREE.Group> = { L: new THREE.Group(), R: new THREE.Group() };
  private hip: Record<"L" | "R", THREE.Group> = { L: new THREE.Group(), R: new THREE.Group() };
  private headMat: THREE.MeshStandardMaterial;
  private expression = "";
  private creature?: CreatureRig;
  private film?: { set: (name: string, o?: FaceOpts) => void };

  constructor(readonly def: CharacterDef, expression = "neutralTalk") {
    const { skin, outfit } = def;
    this.root.add(this.lean);
    if (def.creature) { // Perro: an animal or a dinosaur in place of the person
      this.creature = buildCreature(def.creature.kind, def.creature.color, def.creature.color2, def.creature.scale ?? 1);
      this.lean.add(this.creature.root);
      this.headMat = mat({});
      return;
    }
    const shadow = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; return m; };
    if (def.body === "film" || (avatarStyle.film && !def.body)) { // Perro: rounded animated-film body with a 3D face
      this.headMat = mat({});
      this.head.position.set(0, 3.96, 0);
      this.film = buildFilm(def, { lean: this.lean, head: this.head, shoulder: this.shoulder, hip: this.hip });
      for (const s of ["L", "R"] as const) { this.shoulder[s].position.set((s === "L" ? 1 : -1) * 1, 3.85, 0); this.shoulder[s].rotation.order = "ZXY"; this.hip[s].position.set((s === "L" ? 1 : -1) * 0.5, 2, 0); this.lean.add(this.shoulder[s], this.hip[s]); }
      if (def.extras?.length) { this.head.add(headExtras(def.extras)); this.lean.add(bodyExtras(def.extras)); }
      this.lean.add(this.head);
      this.setExpression(expression);
      return;
    }

    // torso material order: +x, -x, +y, -y, +z (front), -z
    const side = mat({ map: torsoSide(outfit.torso) }), top = mat({ color: outfit.torso.color });
    const toon = def.body === "toon";
    const torso = shadow(new THREE.Mesh(toon ? TORSO_T : avatarStyle.cine ? TORSO_C : TORSO, [side, side, top, top, mat({ map: torsoFront(outfit.torso) }), side]));
    torso.position.y = 3;
    this.lean.add(torso);

    const armM = mat({ map: armSide(outfit, skin) }), armTop = mat({ color: outfit.sleeves?.color ?? outfit.torso.color }), hand = mat({ color: skin });
    const legM = mat({ map: legSide(outfit, skin) }), legTop = mat({ color: outfit.legs.color }), sole = mat({ color: outfit.legs.shoes ?? "#0c0a0e" });
    for (const s of ["L", "R"] as const) {
      const sx = s === "L" ? 1 : -1;
      // shoulder pivot at the top corner of the torso; the arm box hangs outside it
      this.shoulder[s].position.set(sx * 1, 4, 0);
      this.shoulder[s].rotation.order = "ZXY";
      const arm = shadow(new THREE.Mesh(toon ? LIMB_T : avatarStyle.cine ? LIMB_C : LIMB, [armM, armM, armTop, hand, armM, armM]));
      arm.position.set(sx * (toon ? 0.42 : 0.5), -1, 0);
      this.shoulder[s].add(arm);
      if (toon) { const fist = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), hand)); fist.position.set(sx * 0.42, -2.05, 0.05); this.shoulder[s].add(fist); }
      this.lean.add(this.shoulder[s]);
      this.hip[s].position.set(sx * 0.5, 2, 0);
      const leg = shadow(new THREE.Mesh(toon ? LEG_T : avatarStyle.cine ? LEG_C : LEG, [legM, legM, legTop, sole, legM, legM]));
      leg.position.y = -1;
      this.hip[s].add(leg);
      if (toon) { const shoe = shadow(new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.45, 1.25, 6, 0.2), sole)); shoe.position.set(0, -1.85, 0.18); this.hip[s].add(shoe); }
      this.lean.add(this.hip[s]);
    }

    this.head.position.set(0, toon ? 3.92 : 3.96, 0);
    if (toon) this.head.scale.setScalar(1.32);
    this.headMat = mat({ roughness: 0.7 });
    this.head.add(shadow(new THREE.Mesh(headGeometry(), this.headMat)));
    this.head.add(buildHair(def.hair.style, def.hair.color));
    if (def.extras?.length) { this.head.add(headExtras(def.extras)); this.lean.add(bodyExtras(def.extras)); }
    this.lean.add(this.head);
    this.setExpression(expression);
  }

  /** hide everything but the head (used by the expression sheet) */
  showOnlyHead() {
    for (const c of this.lean.children) c.visible = c === this.head;
  }

  /** swap the whole face decal (instant, as in the reference) */
  setExpression(name: string, opts?: FaceOpts) {
    if (this.creature) return;
    const key = faceKey(name, opts);
    if (this.film) { if (key !== this.expression) { this.expression = key; this.film.set(name, opts); } return; }
    if (key === this.expression) return;
    this.expression = key;
    this.headMat.map = headTexture(this.def.skin, name, opts);
    this.headMat.needsUpdate = true;
  }

  /** apply a pose (degrees). Missing channels are 0 = rest. */
  setPose(p: Pose) {
    const v = (k: string) => p[k] ?? 0;
    if (this.creature) { // walk cycle: front legs follow the arms' swing, back legs the hips'
      for (const l of this.creature.legs) l.pivot.rotation.x = -(l.front ? v(`${l.side}.shoulderPitch`) : v(`${l.side}.hipPitch`)) * d2r * 0.8;
      this.creature.head.rotation.set(v("headPitch") * d2r, v("headYaw") * d2r, v("headRoll") * d2r, "YXZ");
      if (this.creature.tail) this.creature.tail.rotation.y = Math.sin((v("L.hipPitch") || 0) * d2r * 2) * 0.5;
      this.lean.position.y = v("rootY");
      return;
    }
    for (const s of ["L", "R"] as const) {
      const sx = s === "L" ? 1 : -1;
      const pitch = v(`${s}.shoulderPitch`), roll = v(`${s}.shoulderRoll`);
      // roll always opens the arm outward, whether it hangs down or points up
      this.shoulder[s].rotation.set(-pitch * d2r, 0, sx * roll * d2r * (Math.cos(pitch * d2r) >= 0 ? 1 : -1));
      this.hip[s].rotation.set(-v(`${s}.hipPitch`) * d2r, 0, 0);
    }
    this.head.rotation.set(v("headPitch") * d2r, v("headYaw") * d2r, v("headRoll") * d2r, "YXZ");
    this.lean.rotation.set(v("torsoPitch") * d2r, v("torsoYaw") * d2r, v("torsoRoll") * d2r, "YXZ");
    const sq = v("squash"); // + = squashed on landing, - = stretched
    this.lean.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
    this.lean.position.x = v("rootX");
    this.lean.position.y = v("rootY");
  }

  /** attachment point at the end of an arm (for held props and hand VFX) */
  handAnchor(s: "L" | "R") {
    const a = new THREE.Object3D();
    a.position.set((s === "L" ? 1 : -1) * 0.5, -2, 0);
    this.shoulder[s].add(a);
    return a;
  }
}
