// Animation clips as keyframe data (degrees, frames at 30 fps) and a seekable evaluator.
// Conventions: shoulderPitch 0 = arm down, 90 = forward, 180 = up; shoulderRoll 0 = against body, 90 = straight out;
// hipPitch + = leg forward; headYaw + = to the left of the character; headPitch + = down; torsoPitch + = lean forward.
// Timings measured on the reference (reconstruction report D, section 8); rig-space angles are estimates.
import { evalTrack, Key } from "../core/ease";
import { Registry } from "../core/registry";

export type Pose = Record<string, number>;
export type Clip = { loop?: boolean; period?: number; tracks: Record<string, Key[]> };

export const clips = new Registry<Clip>("clip");
const both = (name: string, keys: Key[]) => ({ ["L." + name]: keys, ["R." + name]: keys });

clips.add("rest", { tracks: {} });
clips.add("shrugOut", { tracks: both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 40, ease: "backOut" }, { f: 3, v: 42 }, { f: 15, v: 35, ease: "settle" }]) });
clips.add("wave", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 165, ease: "snap" }, { f: 26, v: 165 }, { f: 28, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 72, ease: "snap" }, { f: 8.75, v: 24, ease: "sine" }, { f: 14.5, v: 72, ease: "sine" }, { f: 20.25, v: 24, ease: "sine" }, { f: 26, v: 72, ease: "sine" }, { f: 28, v: 0, ease: "snap" }],
  },
});
clips.add("handUpQuick", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 120, ease: "snap" }], "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 2, v: 15, ease: "snap" }] } });
clips.add("pointUp", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 135, ease: "snap" }, { f: 3, v: 145, ease: "backOut" }, { f: 5, v: 140 }, { f: 18, v: 140 }, { f: 20, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 20, ease: "snap" }, { f: 18, v: 20 }, { f: 20, v: 0, ease: "snap" }],
  },
});
clips.add("armsUp", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 2, v: 160, ease: "backOut" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 20, ease: "snap" }]) } });
clips.add("castForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 7, v: 95, ease: "snap" }, { f: 9, v: 90 }], torsoPitch: [{ f: 0, v: 0 }, { f: 9, v: 0 }, { f: 11, v: -10, ease: "snap" }] } });
clips.add("castUpBoth", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: 150, ease: "snap" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: 25, ease: "snap" }]) } });
clips.add("reachForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 62, ease: "snap" }] } }); // arm held forward and down, as in S24
clips.add("presentPlate", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 14, v: 80, ease: "smooth" }] } });
clips.add("cheerLoop", {
  loop: true, period: 12,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: 150 }, { f: 6, v: 175, ease: "sine" }, { f: 12, v: 150, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 175 }, { f: 6, v: 150, ease: "sine" }, { f: 12, v: 175, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 20 }]),
    rootY: [{ f: 0, v: 0 }, { f: 3, v: 0.15, ease: "sine" }, { f: 6, v: 0, ease: "sine" }, { f: 9, v: 0.15, ease: "sine" }, { f: 12, v: 0, ease: "sine" }],
  },
});
clips.add("walk", {
  loop: true, period: 20,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: -30 }, { f: 10, v: 30, ease: "sine" }, { f: 20, v: -30, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 30 }, { f: 10, v: -30, ease: "sine" }, { f: 20, v: 30, ease: "sine" }],
    "L.hipPitch": [{ f: 0, v: 35 }, { f: 10, v: -35, ease: "sine" }, { f: 20, v: 35, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -35 }, { f: 10, v: 35, ease: "sine" }, { f: 20, v: -35, ease: "sine" }],
  },
});
clips.add("runLeaning", {
  loop: true, period: 14,
  tracks: {
    torsoPitch: [{ f: 0, v: 28 }], ...both("shoulderPitch", [{ f: 0, v: -40 }]), headPitch: [{ f: 0, v: -25 }],
    "L.hipPitch": [{ f: 0, v: 55 }, { f: 7, v: -55, ease: "sine" }, { f: 14, v: 55, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -55 }, { f: 7, v: 55, ease: "sine" }, { f: 14, v: -55, ease: "sine" }],
  },
});

// ---- 1.2: more ways to move
const sine = (name: string, a: number, b: number, half: number, n = 1): Record<string, Key[]> => ({ [name]: Array.from({ length: n * 2 + 1 }, (_, i) => ({ f: i * half, v: i % 2 ? b : a, ease: "sine" })) });
clips.add("jump", { tracks: { squash: [{ f: 0, v: 0 }, { f: 4, v: 0.14, ease: "sine" }, { f: 7, v: -0.08, ease: "snap" }, { f: 16, v: 0, ease: "sine" }, { f: 18, v: 0.16, ease: "snap" }, { f: 24, v: 0, ease: "backOut" }], rootY: [{ f: 0, v: 0 }, { f: 4, v: 0 }, { f: 11, v: 2.1, ease: "easeOutQuad" }, { f: 17, v: 0, ease: "easeInQuad" }], ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: -35, ease: "sine" }, { f: 9, v: 150, ease: "snap" }, { f: 20, v: 0, ease: "sine" }]), ...both("hipPitch", [{ f: 4, v: 0 }, { f: 11, v: 24, ease: "sine" }, { f: 17, v: 0, ease: "sine" }]) } });
clips.add("nod", { tracks: { ...sine("headPitch", 0, 16, 5, 2) } });
clips.add("shakeNo", { tracks: { headYaw: [{ f: 0, v: 0 }, { f: 4, v: 24, ease: "sine" }, { f: 10, v: -24, ease: "sine" }, { f: 16, v: 20, ease: "sine" }, { f: 22, v: 0, ease: "sine" }] } });
clips.add("lookAround", { tracks: { headYaw: [{ f: 0, v: 0 }, { f: 7, v: 42, ease: "smooth" }, { f: 16, v: 42 }, { f: 26, v: -42, ease: "smooth" }, { f: 36, v: -42 }, { f: 44, v: 0, ease: "smooth" }], torsoYaw: [{ f: 0, v: 0 }, { f: 10, v: 10, ease: "smooth" }, { f: 17, v: 10 }, { f: 29, v: -10, ease: "smooth" }, { f: 37, v: -10 }, { f: 46, v: 0, ease: "smooth" }] } });
clips.add("think", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 9, v: 132, ease: "smooth" }], "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 9, v: -14, ease: "smooth" }], headRoll: [{ f: 0, v: 0 }, { f: 11, v: 9, ease: "smooth" }], headPitch: [{ f: 0, v: 0 }, { f: 11, v: -5, ease: "smooth" }] } });
clips.add("laughShake", { loop: true, period: 8, tracks: { torsoPitch: [{ f: 0, v: 6 }, { f: 4, v: 13, ease: "sine" }, { f: 8, v: 6, ease: "sine" }], rootY: [{ f: 0, v: 0 }, { f: 4, v: 0.07, ease: "sine" }, { f: 8, v: 0, ease: "sine" }], headPitch: [{ f: 0, v: -10 }, { f: 4, v: -3, ease: "sine" }, { f: 8, v: -10, ease: "sine" }], ...both("shoulderPitch", [{ f: 0, v: 38 }, { f: 4, v: 46, ease: "sine" }, { f: 8, v: 38, ease: "sine" }]), ...both("shoulderRoll", [{ f: 0, v: -6 }]) } });
clips.add("talkHands", { loop: true, period: 46, tracks: { "R.shoulderPitch": [{ f: 0, v: 18 }, { f: 9, v: 58, ease: "smooth" }, { f: 20, v: 44, ease: "sine" }, { f: 32, v: 16, ease: "smooth" }, { f: 46, v: 18 }], "L.shoulderPitch": [{ f: 0, v: 14 }, { f: 20, v: 12 }, { f: 30, v: 52, ease: "smooth" }, { f: 38, v: 40, ease: "sine" }, { f: 46, v: 14, ease: "smooth" }], ...both("shoulderRoll", [{ f: 0, v: 10 }]), torsoYaw: [{ f: 0, v: 0 }, { f: 12, v: 6, ease: "sine" }, { f: 34, v: -6, ease: "sine" }, { f: 46, v: 0, ease: "sine" }] } });
clips.add("dance", { loop: true, period: 32, tracks: { rootX: [{ f: 0, v: -0.35 }, { f: 16, v: 0.35, ease: "sine" }, { f: 32, v: -0.35, ease: "sine" }], torsoRoll: [{ f: 0, v: 7 }, { f: 16, v: -7, ease: "sine" }, { f: 32, v: 7, ease: "sine" }], torsoYaw: [{ f: 0, v: -16 }, { f: 16, v: 16, ease: "sine" }, { f: 32, v: -16, ease: "sine" }], headRoll: [{ f: 0, v: -7 }, { f: 16, v: 7, ease: "sine" }, { f: 32, v: -7, ease: "sine" }], ...sine("rootY", 0, 0.2, 8, 2), "L.shoulderPitch": [{ f: 0, v: 105 }, { f: 16, v: 35, ease: "sine" }, { f: 32, v: 105, ease: "sine" }], "R.shoulderPitch": [{ f: 0, v: 35 }, { f: 16, v: 105, ease: "sine" }, { f: 32, v: 35, ease: "sine" }], ...both("shoulderRoll", [{ f: 0, v: 26 }]), "L.hipPitch": [{ f: 0, v: 0 }, { f: 8, v: 26, ease: "sine" }, { f: 16, v: 0, ease: "sine" }], "R.hipPitch": [{ f: 16, v: 0 }, { f: 24, v: 26, ease: "sine" }, { f: 32, v: 0, ease: "sine" }] } });
clips.add("startle", { tracks: { squash: [{ f: 0, v: 0 }, { f: 2, v: -0.1, ease: "snap" }, { f: 9, v: 0.05, ease: "sine" }, { f: 14, v: 0, ease: "sine" }], rootY: [{ f: 0, v: 0 }, { f: 3, v: 0.7, ease: "easeOutQuad" }, { f: 8, v: 0, ease: "easeInQuad" }], torsoPitch: [{ f: 0, v: 0 }, { f: 3, v: -14, ease: "snap" }, { f: 16, v: -5, ease: "sine" }], ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 3, v: 62, ease: "snap" }, { f: 16, v: 38, ease: "sine" }]), ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 3, v: 40, ease: "snap" }]) } });
clips.add("sit", { tracks: { rootY: [{ f: 0, v: -1.45 }], ...both("hipPitch", [{ f: 0, v: 88 }]), ...both("shoulderPitch", [{ f: 0, v: 34 }]) } });
clips.add("eat", { loop: true, period: 34, tracks: { "R.shoulderPitch": [{ f: 0, v: 55 }, { f: 9, v: 128, ease: "smooth" }, { f: 15, v: 128 }, { f: 26, v: 55, ease: "smooth" }, { f: 34, v: 55 }], "R.shoulderRoll": [{ f: 0, v: -4 }, { f: 9, v: -18, ease: "smooth" }, { f: 26, v: -4, ease: "smooth" }], headPitch: [{ f: 0, v: 4 }, { f: 9, v: 12, ease: "smooth" }, { f: 18, v: 0, ease: "sine" }, { f: 34, v: 4 }] } });

/** pose of a clip at local frame f (frames since the clip started). Pure and seekable. */
export const evalClip = (id: string, f: number): Pose => {
  const c = clips.get(id);
  const lf = c.loop && c.period ? ((f % c.period) + c.period) % c.period : f;
  const pose: Pose = {};
  for (const [name, keys] of Object.entries(c.tracks)) pose[name] = evalTrack(keys, lf);
  return pose;
};
