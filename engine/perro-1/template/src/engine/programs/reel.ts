// The reel program: renders a list of shots (shots.json) back to back. Each shot gets its own stage (scene, camera,
// post chain), built the first time one of its frames is requested. Everything is a pure function of the frame.
import * as THREE from "three";
import cast from "../../../data/cast.json";
import { castFile } from "../../schema/cast";
import { shotsFile, type ShotSpec } from "../../schema/shots";
import { evalClip, clips, type Pose } from "../anim/clips";
import { Avatar, avatarStyle } from "../avatar/build";
import { loteStyle } from "../tex/natural";
import { cineEnvironment, cineLook, isNight, motes, perroLook, sunOnScreen } from "../looks/cine";
import { EXPRESSIONS } from "../avatar/faces";
import { cameraSpeed, evalCamera } from "../camera/eval";
import { evalStep } from "../core/ease";
import { programs, type Engine, type Stage } from "../Engine";
import { applyLook, contactShadow, looks } from "../looks";
import { sets } from "../sets";
import { buildCrowd } from "../avatar/crowd";
import { vfx } from "../vfx";
import { hash01 } from "../core/rng";
import type { Mouth } from "../avatar/faces";

const STRIDE: Record<string, number> = { walk: 4.6, runLeaning: 6.5 }; // studs covered by one loop of the clip
const TALK: Mouth[] = ["bigD", "smallD", "o", "smallD"];                 // mouth shapes cycled while a word is spoken, 3 frames each

/**
 * 1.2: what keeps a standing body from looking frozen, added on top of whatever the clips do: breathing, shifting weight,
 * a head that is never perfectly still, hands that mark the words, and hips and shoulders that turn against each other
 * in a walk. A pure function of (frame, seed), like everything else.
 */
const life = (pose: Pose, f: number, k: number, seed: number, travel: number | null, stride: number, talking: boolean) => {
  const add = (c: string, v: number) => { pose[c] = (pose[c] ?? 0) + v; }, h = (n: number) => hash01(k * 31 + n, seed) * Math.PI * 2;
  const w = (per: number, n: number) => Math.sin((f / per) * Math.PI * 2 + h(n)), wander = (per: number, n: number) => w(per, n) * 0.6 + w(per * 0.43, n + 1) * 0.4;
  if (travel !== null) {
    const ph = (travel / stride) * Math.PI * 2, run = stride > 5;
    add("rootY", Math.abs(Math.sin(ph)) * (run ? 0.34 : 0.13)); add("torsoYaw", Math.cos(ph) * (run ? 11 : 7)); add("torsoRoll", Math.sin(ph) * 2.6); add("headYaw", -Math.cos(ph) * (run ? 9 : 5)); add("headPitch", Math.cos(ph * 2) * 1.8); add("L.shoulderRoll", 5); add("R.shoulderRoll", 5);
    return;
  }
  const breath = w(88, 1);
  add("squash", -0.006 * breath); add("torsoPitch", 0.7 * breath); add("L.shoulderRoll", 3.6 + 1.3 * breath); add("R.shoulderRoll", 3.6 + 1.3 * breath);
  add("torsoRoll", wander(170, 2) * 1.5); add("torsoYaw", wander(210, 4) * 3); add("rootX", wander(170, 2) * -0.03);
  add("headYaw", wander(130, 6) * 5); add("headRoll", wander(150, 8) * 3); add("headPitch", wander(110, 10) * 1.6);
  add("L.shoulderPitch", wander(120, 12) * 3.5); add("R.shoulderPitch", wander(136, 14) * 3.5);
  if (talking) { add("R.shoulderPitch", 9 + 10 * w(26, 16)); add("L.shoulderPitch", 6 + 9 * w(33, 18)); add("headRoll", 2.4 * w(29, 20)); add("torsoPitch", 1.6 * w(24, 22)); }
};
/** arms and head arrive a touch later than the body and ease into poses instead of snapping: three short taps of the clip */
const softClip = (id: string, t: number): Pose => { const a = evalClip(id, t), b = evalClip(id, t - 1), c = evalClip(id, t - 2), o: Pose = {}; for (const k of Object.keys(a)) o[k] = a[k] * 0.45 + b[k] * 0.35 + c[k] * 0.2; return o; };

const SAMPLES = 4; // the reference smears into about 8 discrete ghost copies
const BLUR_DEG = 0.45, BLUR_MOVE = 0.35; // per-frame camera turn (deg) / travel (studs) above which a frame is blurred

type Built = { stage: Stage; spec: ShotSpec; start: number; update: (local: number) => void; seed: number };

const buildShot = (e: Engine, spec: ShotSpec, start: number, index: number, CAST: ReturnType<typeof castFile.parse>, cine = false, perro = false): Built => {
  const scene = new THREE.Scene();
  const camera = e.makeCamera(spec.camera.fov ?? 47);
  const base = looks.get(spec.look), ov = (spec.lookOverrides ?? {}) as Record<string, object | undefined>;
  // overrides merge one level deep, so a shot can change one post or light setting without restating the rest
  const raw = { ...base, ...ov, post: { ...base.post, ...(ov.post ?? {}) }, lights: { ...base.lights, ...(ov.lights ?? {}) } } as ReturnType<typeof looks.get>;
  const look = perro ? perroLook(raw) : cine ? cineLook(raw) : raw;
  const focus = spec.actors[0] ? new THREE.Vector3(spec.actors[0].pos[0], 2, spec.actors[0].pos[1]) : new THREE.Vector3(0, 2, 0);
  applyLook(scene, look, spec.shadow ? new THREE.Vector3(...spec.shadow.focus) : focus, spec.shadow?.extent ?? 14);
  const setFx = sets.get(spec.set)(scene, spec.setParams ?? {}, index * 7919 + 13) ?? [];
  const night = isNight(raw);
  const mote = cine ? motes(focus, night, index * 7919 + 13) : null;
  if (cine) {
    scene.environment = cineEnvironment(e.renderer, raw);
    scene.environmentIntensity = night ? 0.55 : perro ? 0.45 : 0.8; // Perro: less wrap-around light by day, so facets and shapes read
    scene.add(mote!.object);
  }
  let focusDist = 10;
  const tmp = new THREE.Vector3(), fwd = new THREE.Vector3();
  const actors = spec.actors.map((a) => {
    const def = CAST[a.character];
    if (!def) throw new Error(`shot ${spec.id}: unknown character "${a.character}". Known: ${Object.keys(CAST).join(", ")}`);
    for (const c of a.clips ?? []) clips.get(c.clip); // fail early on unknown clips
    for (const f of a.faces ?? []) if (!EXPRESSIONS[f.v]) throw new Error(`shot ${spec.id}: unknown expression "${f.v}"`);
    const av = new Avatar(def, a.faces?.[0]?.v ?? "neutralTalk");
    av.root.position.set(a.pos[0], 0, a.pos[1]);
    av.root.rotation.y = THREE.MathUtils.degToRad(a.yaw ?? 0);
    scene.add(av.root);
    if (a.prop === "spear") {
      // a pole standing on the ground beside the hand, with a small square flag (the arm stays down in the reference)
      const hand = av.handAnchor("R"), g = new THREE.Group();
      const wood = new THREE.MeshStandardMaterial({ color: "#6a4a32", roughness: 0.8 });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 9, 8), wood);
      pole.position.y = 2.5;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 6), new THREE.MeshStandardMaterial({ color: "#2a2422", roughness: 0.5 }));
      tip.position.y = 7.45;
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.2, 0.05), new THREE.MeshStandardMaterial({ color: a.propColor ?? "#c8201c", roughness: 0.8 }));
      flag.position.set(-0.38, 5.4, 0); // small narrow flag below the tip, as on f01779
      g.add(pole, tip, flag);
      g.position.set(-0.05, 0, 0.66); // measured on f01779: the pole stands 1.55 studs from the body centre, in front of the arm
      g.traverse((o) => { o.castShadow = true; });
      hand.add(g);
    }
    const blob = contactShadow(3.4, a.contactShadow ?? 0.7);
    blob.position.set(a.pos[0], 0.02, a.pos[1]);
    scene.add(blob);
    // where the actor is at local frame f, and how far they have travelled by then
    const path = a.path && a.path.length > 1 ? a.path : null;
    const at = (f: number): [number, number, number, number] => {   // x, z, distance so far, heading (radians)
      if (!path) return [a.pos[0], a.pos[1], 0, THREE.MathUtils.degToRad(a.yaw ?? 0)];
      let dist = 0, x = path[0].pos[0], z = path[0].pos[1], head = THREE.MathUtils.degToRad(a.yaw ?? 0);
      for (let i = 1; i < path.length; i++) {
        const p = path[i - 1], q = path[i], dx = q.pos[0] - p.pos[0], dz = q.pos[1] - p.pos[1], len = Math.hypot(dx, dz);
        const u = q.f === p.f ? 1 : Math.min(1, Math.max(0, (f - p.f) / (q.f - p.f)));
        if (len > 0.001 && (u > 0 || i === 1)) head = Math.atan2(dx, dz);
        x = p.pos[0] + dx * u; z = p.pos[1] + dz * u; dist += len * u;
        if (u < 1) break;
      }
      return [x, z, dist, a.yaw !== undefined ? THREE.MathUtils.degToRad(a.yaw) : head];
    };
    return { av, a, at, blob, path };
  });
  const seed = index * 7919 + 13;
  const fx = (spec.vfx ?? []).map((v, k) => {
    const built = vfx.get(v.type)(v as Record<string, any>, seed + k * 101);
    scene.add(built.object);
    const q = v as Record<string, any>;   // "follow": index of the actor this effect travels with, "lag": frames it trails behind
    return { ...built, follow: typeof q.follow === "number" ? (q.follow as number) : -1, lag: (q.lag as number) ?? 0 };
  });
  const crowds = (spec.crowds ?? []).map((c, k) => {
    const built = buildCrowd({ ...c, seed: c.seed ?? seed + k });
    scene.add(built.object);
    return built;
  });
  const update = (local: number) => {
    actors.forEach(({ av, a, at, blob, path }, ai) => {
      const [x, z, dist, heading] = at(local);
      av.root.position.set(x, 0, z); av.root.rotation.y = heading; blob.position.set(x, 0.055, z); blob.rotation.z = heading;
      const pose: Pose = {};
      for (const c of [...(a.clips ?? [])].sort((p, q) => p.at - q.at)) if (local >= c.at) {
        // a walker's steps follow the ground: the loop advances with the distance covered, not with time
        const t = path && STRIDE[c.clip] ? (dist / STRIDE[c.clip]) * (clips.get(c.clip).period ?? 20) : local - c.at;
        Object.assign(pose, path && STRIDE[c.clip] ? evalClip(c.clip, t) : softClip(c.clip, t));
      }
      const gait = path ? (a.clips ?? []).find((c) => STRIDE[c.clip])?.clip : undefined, moving = !!gait && at(local + 0.5)[2] - at(local - 0.5)[2] > 0.01;
      if (a.life !== false) life(pose, local, ai, seed, moving ? dist : null, gait ? STRIDE[gait] : 1, (a.talk ?? []).some(([f0, f1]) => local > f0 - 4 && local < f1 + 6));
      const k = Math.ceil(local);                                   // faces change on whole frames
      const word = (a.talk ?? []).find(([f0, f1]) => k >= f0 && k < f1);
      const mouth = word ? TALK[(Math.floor((k - word[0]) / 3) + (word[1] - word[0] > 9 ? 0 : 1)) % TALK.length] : undefined;
      if (word && k - word[0] < 3) pose.headPitch = (pose.headPitch ?? 0) + 4;   // a small nod on each word
      const period = 78 + Math.floor(hash01(ai * 17 + 3, seed) * 44), off = Math.floor(hash01(ai * 29 + 11, seed) * period);
      const blink = a.blink !== false && ((k + off) % period) < 3;
      av.setPose(pose);
      const lift = Math.max(0, pose.rootY ?? 0); blob.scale.setScalar(1 / (1 + lift * 0.45)); (blob.material as THREE.MeshBasicMaterial).opacity = 1 / (1 + lift * 1.3);
      av.setExpression(a.faces?.length ? evalStep(a.faces, k) : "neutralTalk", mouth || blink || a.look ? { mouth, blink, look: a.look } : undefined);
    });
    evalCamera(camera, spec.camera, local, seed);
    if (cine) {
      // focus on the nearest face in front of the lens; with nobody in shot, on what the camera looks at
      camera.getWorldDirection(fwd);
      let best = Infinity;
      for (const { av } of actors) {
        tmp.copy(av.root.position).setY(4.4).sub(camera.position);
        const along = tmp.dot(fwd);
        if (along > 0.5 && tmp.length() < best && tmp.angleTo(fwd) < 0.6) best = along;
      }
      const k0 = spec.camera.keys[0];
      focusDist = Number.isFinite(best) ? best : tmp.fromArray(k0.target).sub(camera.position).dot(fwd) || 10;
      mote!.update(local, camera);
    }
    for (const c of crowds) c.update(local);
    for (const v of fx) {
      if (v.follow >= 0 && actors[v.follow]) {
        const who = actors[v.follow], [x, z] = who.at(local - v.lag);
        v.object.position.set(x - who.a.pos[0], 0, z - who.a.pos[1]);
      }
      v.update(local, camera);
    }
    for (const v of setFx) v.update(local, camera);
  };
  return { stage: { scene, camera, post: look.post, focus: cine ? () => focusDist : undefined, sun: perro ? () => sunOnScreen(look, camera) : undefined }, spec, start, update, seed };
};

programs.add("reel", (e, props) => {
  const file = shotsFile.parse(props);
  const CAST = castFile.parse(file.cast ?? cast); // a video brings its own characters; data/cast.json is only the fallback
  // Perro: "perro" (default) = cine + light shafts, fuller skies, lens finish; "cine" = the Lechita 1.5 look; "clasico" = the old one
  const perro = (file.style ?? "perro") === "perro";
  const cine = file.style !== "clasico";
  avatarStyle.cine = cine;
  avatarStyle.film = perro; // Perro: no blocky people, the film body is the default
  loteStyle.soft = perro;   // ...and no hard cubes in the sets
  const starts: number[] = [];
  let total = 0;
  for (const s of file.shots) { starts.push(total); total += s.frames; }
  const built = new Map<number, Built>();
  // a time t in (n-1, n] belongs to whole frame n, so sub-frame samples never cross a cut
  const at = (t: number) => {
    const n = Math.min(total - 1, Math.max(0, Math.ceil(t)));
    let i = starts.length - 1;
    while (i > 0 && starts[i] > n) i--;
    let b = built.get(i);
    if (!b) {
      // keep at most two shots alive (the one being drawn and its neighbour); a 100-shot video would otherwise exhaust the GPU
      for (const [k, old] of built) if (built.size >= 2 && k !== i) { e.release(old.stage); built.delete(k); }
      built.set(i, (b = buildShot(e, file.shots[i], starts[i], i, CAST, cine, perro)));
    }
    return b;
  };
  return {
    update: (t) => {
      const b = at(t);
      b.update(t - b.start + (b.spec.startAt ?? 0));
      e.setStage(b.stage);
    },
    samples: (frame) => {
      const b = at(frame), mb = b.spec.motionBlur ?? "auto", local = frame - b.start + (b.spec.startAt ?? 0);
      if (mb === "off") return 1;
      if (Array.isArray(mb)) return mb.some(([a, z]) => local >= a && local <= z) ? SAMPLES : 1;
      const sp = cameraSpeed(b.stage.camera, b.spec.camera, local, b.seed);
      const k = cine ? 0.6 : 1; // cine: blur sets in earlier, so moves read smooth instead of steppy
      return sp.deg > BLUR_DEG * k || sp.move > BLUR_MOVE * k ? SAMPLES : 1;
    },
  };
});
