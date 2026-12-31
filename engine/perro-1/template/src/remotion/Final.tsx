// The finished video: 3D reel + captions + audio. Layer order as measured: render (with shake and motion blur) →
// captions on top → encode. The audio is one pre-mixed file (voice + music bed), which stops dead where the mix ends.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasHost } from "./CanvasHost";
import { Captions, type Caption } from "./Captions";

export type FinalProps = { shots: Record<string, unknown>; captions: Caption[]; audio?: string; scale?: number; edits?: Edit[] };
/** 1.2: transitions drawn over the cut at frame f */
export type Edit = { f: number; type: "flash" | "negro" | "cortina" | "iris"; color?: string };
const Edits: React.FC<{ edits: Edit[] }> = ({ edits }) => {
  const frame = useCurrentFrame(), { width, height } = useVideoConfig();
  return <>{edits.map((e, i) => {
    const d = frame - e.f, col = e.color ?? (e.type === "flash" ? "#fff8e6" : "#0b0910");
    if (e.type === "flash") return d >= 0 && d < 6 ? <AbsoluteFill key={i} style={{ background: col, opacity: 0.85 * (1 - d / 6) ** 2 }} /> : null;
    if (d < -8 || d > 8) return null;
    if (e.type === "negro") return <AbsoluteFill key={i} style={{ background: col, opacity: 1 - Math.abs(d) / 8 }} />;
    if (e.type === "cortina") return <AbsoluteFill key={i} style={{ background: col, transform: `translateX(${(d / 8) ** 3 * 112}%) skewX(-9deg) scaleX(1.25)` }} />;
    const r = (Math.abs(d) / 8) ** 1.6 * Math.hypot(width, height) * 0.55;
    return <AbsoluteFill key={i} style={{ background: `radial-gradient(circle at 50% 42%, transparent ${r}px, ${col} ${r + 2}px)` }} />;
  })}</>;
};

export const Final: React.FC<FinalProps> = ({ shots, captions, audio, scale, edits }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <CanvasHost program="reel" props={shots} scale={scale} />
    <Edits edits={edits ?? []} />
    <Captions captions={captions} />
    {audio ? <Audio src={staticFile(audio)} /> : null}
  </AbsoluteFill>
);

/** a single caption over a plain frame or a still: used to check the caption style against the reference */
export const CaptionTest: React.FC<{ word: string; background?: string }> = ({ word, background }) => (
  <AbsoluteFill style={{ background: "#5a5560" }}>
    {background ? <img src={staticFile(background)} style={{ position: "absolute", width: "100%", height: "100%" }} /> : null}
    <Captions captions={[{ w: word, f: 0 }]} />
  </AbsoluteFill>
);
