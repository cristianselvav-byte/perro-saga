// Clothing is flat print on the boxes: canvas textures for the torso front, torso sides/back, sleeves and legs.
import * as THREE from "three";
import { drawFace, EXPRESSIONS, faceKey, type FaceOpts } from "./faces";

export type TorsoPrint =
  | { kind: "plain"; color: string }
  | { kind: "varsity"; color: string; strip: string; trim?: string } // open jacket over a tee: strip = tee colour
  | { kind: "stripes"; color: string; color2: string; bands?: number }
  | { kind: "plaid"; color: string; color2: string }
  | { kind: "guayabera"; color: string; trim: string } // pleated shirt with four pockets
  | { kind: "huipil"; color: string; ribbons: string[] } // folk blouse: a wide ruffle edged with ribbons
  | { kind: "camiseta"; color: string; ink: string; text: string }
  | { kind: "coat"; color: string; trim: string }; // buttoned, belted coat with a collar and pockets: trim = buttons, belt, seams

export type Outfit = {
  torso: TorsoPrint;
  sleeves?: { color: string; length?: number; cuff?: string }; // length 0..1 of the arm covered (default 1); cuff = varsity-style striped cuff colour
  legs: { color: string; length?: number; shoes?: string }; // length < 1 = shorts (rest is skin)
};

const cache = new Map<string, THREE.Texture>();
const tex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  let t = cache.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d")!);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    cache.set(key, t);
  }
  return t;
};

const hem = (g: CanvasRenderingContext2D, S: number, trim: string, u0 = 0, u1 = 1) => {
  g.fillStyle = trim;
  g.fillRect(u0 * S, 0.935 * S, (u1 - u0) * S, 0.012 * S);
  g.fillRect(u0 * S, 0.968 * S, (u1 - u0) * S, 0.012 * S);
};

/** 1.2: cloth depth painted over any garment: soft folds, darker toward the edges and the hem */
const cloth = (g: CanvasRenderingContext2D, w: number, h: number, seed: number, folds = 5) => {
  let s = seed * 7919 + 17; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.save();
  g.globalAlpha = 1; g.lineCap = "round";
  for (let i = 0; i < folds; i++) { const x = r() * w, y = h * (0.35 + r() * 0.5), l = h * (0.12 + r() * 0.2), d = (r() - 0.5) * w * 0.3; for (const [c, o] of [["rgba(0,0,0,0.10)", 0], ["rgba(255,255,255,0.10)", w * 0.018]] as const) { g.strokeStyle = c; g.lineWidth = w * 0.022; g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + d * 0.3 + o, y + l * 0.5, x + d + o, y + l); g.stroke(); } }
  const side = g.createLinearGradient(0, 0, w, 0); side.addColorStop(0, "rgba(20,8,20,0.20)"); side.addColorStop(0.16, "rgba(20,8,20,0)"); side.addColorStop(0.84, "rgba(20,8,20,0)"); side.addColorStop(1, "rgba(20,8,20,0.20)"); g.fillStyle = side; g.fillRect(0, 0, w, h);
  const down = g.createLinearGradient(0, 0, 0, h); down.addColorStop(0, "rgba(255,255,255,0.10)"); down.addColorStop(0.3, "rgba(255,255,255,0)"); down.addColorStop(0.7, "rgba(20,8,20,0)"); down.addColorStop(1, "rgba(20,8,20,0.22)"); g.fillStyle = down; g.fillRect(0, 0, w, h);
  g.restore();
};
/** a stitched edge: shadow line under a hem */
const edge = (g: CanvasRenderingContext2D, w: number, y: number) => { g.fillStyle = "rgba(0,0,0,0.26)"; g.fillRect(0, y, w, 5); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, y - 11, w, 2); };

const body = (g: CanvasRenderingContext2D, S: number, p: TorsoPrint) => {
  g.fillStyle = p.color; g.fillRect(0, 0, S, S);
  if (p.kind === "stripes") {
    const n = p.bands ?? 7; g.fillStyle = p.color2;
    for (let i = 0; i < n; i++) g.fillRect(0, ((i * 2 + 1) / (n * 2)) * S, S, S / (n * 2));
  }
  if (p.kind === "huipil") {
    p.ribbons.forEach((c, i) => { g.fillStyle = c; for (const v of [0.4, 0.88]) { g.beginPath(); g.moveTo(0, (v + i * 0.035) * S); for (let k = 0; k <= 16; k++) g.lineTo((k / 16) * S, (v + i * 0.035 + (k % 2 ? 0.014 : 0)) * S); for (let k = 16; k >= 0; k--) g.lineTo((k / 16) * S, (v + 0.022 + i * 0.035 + (k % 2 ? 0.014 : 0)) * S); g.fill(); } });
    g.fillStyle = "rgba(0,0,0,0.16)"; for (let k = 0; k < 16; k += 2) g.fillRect((k / 16) * S, 0.06 * S, 0.012 * S, 0.32 * S); g.fillRect(0, (0.41 + p.ribbons.length * 0.035) * S, S, 0.02 * S);
  }
  if (p.kind === "plaid") {
    g.fillStyle = p.color2; g.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) { g.fillRect(((i * 2 + 1) / 8) * S, 0, S / 8, S); g.fillRect(0, ((i * 2 + 1) / 8) * S, S, S / 8); }
    g.globalAlpha = 1;
  }
};

/** torso front (2x2 studs). Varsity layout measured on the reference hero (report B 1.6). */
export const torsoFront = (p: TorsoPrint) =>
  tex("tf" + JSON.stringify(p), 512, 512, (g) => {
    const S = 512;
    body(g, S, p);
    if (p.kind === "varsity") {
      const trim = p.trim ?? "#f2efec";
      g.fillStyle = p.strip; g.fillRect(0.38 * S, 0, 0.205 * S, S);
      g.fillStyle = trim;
      for (const v of [0.09, 0.27, 0.45, 0.62, 0.79, 0.96]) { g.beginPath(); g.arc(0.36 * S, v * S, 0.015 * S, 0, Math.PI * 2); g.fill(); }
      for (const [u, lean] of [[0.17, 1], [0.87, -1]] as const) {
        g.save(); g.translate(u * S, 0.72 * S); g.rotate((lean * 6 * Math.PI) / 180); g.fillRect(-0.01 * S, -0.15 * S, 0.02 * S, 0.3 * S); g.restore();
      }
      hem(g, S, trim, 0, 0.33); hem(g, S, trim, 0.64, 1);
    }
    if (p.kind === "coat") {
      const dark = "rgba(0,0,0,0.28)", light = "rgba(255,255,255,0.16)";
      g.fillStyle = light; g.beginPath(); g.moveTo(0.5 * S, 0.3 * S); g.lineTo(0.2 * S, 0); g.lineTo(0.5 * S, 0); g.closePath(); g.fill();        // collar, two lapels
      g.beginPath(); g.moveTo(0.5 * S, 0.3 * S); g.lineTo(0.8 * S, 0); g.lineTo(0.5 * S, 0); g.closePath(); g.fill();
      g.strokeStyle = dark; g.lineWidth = 0.014 * S; g.beginPath(); g.moveTo(0.2 * S, 0); g.lineTo(0.5 * S, 0.3 * S); g.lineTo(0.8 * S, 0); g.stroke();
      g.beginPath(); g.moveTo(0.5 * S, 0.3 * S); g.lineTo(0.5 * S, S); g.stroke();                                                                   // front seam
      g.fillStyle = p.trim; for (const v of [0.4, 0.52, 0.76, 0.88]) { g.beginPath(); g.arc(0.56 * S, v * S, 0.024 * S, 0, Math.PI * 2); g.fill(); } // buttons
      g.fillStyle = dark; g.fillRect(0, 0.6 * S, S, 0.085 * S);                                                                                       // belt
      g.fillStyle = p.trim; g.fillRect(0.44 * S, 0.59 * S, 0.12 * S, 0.105 * S); g.fillStyle = p.color; g.fillRect(0.465 * S, 0.615 * S, 0.07 * S, 0.055 * S);
      g.strokeStyle = dark; for (const u of [0.1, 0.68]) g.strokeRect(u * S, 0.76 * S, 0.22 * S, 0.16 * S);                                           // pockets
      g.fillStyle = light; for (const u of [0.1, 0.68]) g.fillRect(u * S, 0.76 * S, 0.22 * S, 0.045 * S);
    }
    if (p.kind === "guayabera") {
      g.fillStyle = "rgba(0,0,0,0.12)"; for (const u of [0.24, 0.27, 0.3, 0.7, 0.73, 0.76]) g.fillRect(u * S, 0, 0.007 * S, S); g.fillRect(0.497 * S, 0.1 * S, 0.006 * S, S);
      g.strokeStyle = "rgba(0,0,0,0.26)"; g.lineWidth = 0.008 * S; for (const u of [0.12, 0.62]) for (const v of [0.3, 0.7]) { g.fillStyle = p.color; g.fillRect(u * S, v * S, 0.26 * S, 0.2 * S); g.strokeRect(u * S, v * S, 0.26 * S, 0.2 * S); g.fillStyle = p.trim; g.fillRect(u * S, v * S, 0.26 * S, 0.035 * S); g.beginPath(); g.arc((u + 0.13) * S, (v + 0.05) * S, 0.012 * S, 0, 7); g.fill(); }
      g.fillStyle = p.trim; for (const v of [0.24, 0.42, 0.6, 0.78]) { g.beginPath(); g.arc(0.5 * S, v * S, 0.013 * S, 0, 7); g.fill(); }
      g.fillStyle = "rgba(255,255,255,0.5)"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0.5 * S, 0.17 * S); g.lineTo((0.5 + s * 0.24) * S, 0); g.lineTo((0.5 + s * 0.3) * S, 0.1 * S); g.closePath(); g.fill(); g.stroke(); }
    }
    if (p.kind === "camiseta") { g.fillStyle = p.ink; g.textAlign = "center"; let px = 0.3 * S; do { g.font = `900 ${px}px CaptionFont, Arial, sans-serif`; px *= 0.93; } while (g.measureText(p.text).width > 0.78 * S); g.fillText(p.text, 0.5 * S, 0.5 * S + px * 0.3); g.fillRect(0, 0.72 * S, S, 0.03 * S); g.fillRect(0, 0.78 * S, S, 0.03 * S); }
    if (p.kind !== "coat" && p.kind !== "varsity") { // round neckline with its ribbed collar
      g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 0.05 * S; g.beginPath(); g.ellipse(0.5 * S, -0.02 * S, 0.21 * S, 0.12 * S, 0, 0, Math.PI); g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 0.01 * S; g.beginPath(); g.ellipse(0.5 * S, -0.02 * S, 0.235 * S, 0.145 * S, 0, 0, Math.PI); g.stroke();
    }
    cloth(g, S, S, 3); edge(g, S, S * 0.955);
  });

export const torsoSide = (p: TorsoPrint) =>
  tex("ts" + JSON.stringify(p), 256, 256, (g) => {
    body(g, 256, p);
    if (p.kind === "varsity") hem(g, 256, p.trim ?? "#f2efec");
    if (p.kind === "coat") { g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(0, 0.6 * 256, 256, 0.085 * 256); }
    cloth(g, 256, 256, 5, 3); edge(g, 256, 244);
  });

/** one arm side face (1x2 studs, v = 0 at the shoulder) */
export const armSide = (o: Outfit, skin: string) => {
  const s = o.sleeves ?? { color: o.torso.color };
  return tex("as" + JSON.stringify(s) + skin, 128, 256, (g) => {
    const len = s.length ?? 1;
    g.fillStyle = skin; g.fillRect(0, 0, 128, 256);
    g.fillStyle = s.color; g.fillRect(0, 0, 128, 256 * len);
    if (s.cuff) {
      g.fillStyle = s.cuff; g.fillRect(0, 256 * 0.87, 128, 256 * 0.13);
      g.fillStyle = s.color; g.fillRect(0, 256 * 0.905, 128, 4); g.fillRect(0, 256 * 0.95, 128, 4);
    }
    cloth(g, 128, 256 * len, 7, 3); if (len < 0.98) edge(g, 128, 256 * len - 4);
    if (len > 0.9) { g.fillStyle = skin; g.fillRect(0, 256 * 0.9, 128, 26); g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(0, 256 * 0.9, 128, 5); } // the hand shows below a long sleeve
    const tone = g.createLinearGradient(0, 200, 0, 256); tone.addColorStop(0, "rgba(120,50,30,0)"); tone.addColorStop(1, "rgba(120,50,30,0.22)"); g.fillStyle = tone; g.fillRect(0, 200, 128, 56);
  });
};

/** one leg side face (1x2 studs, v = 0 at the hip) */
export const legSide = (o: Outfit, skin: string) =>
  tex("ls" + JSON.stringify(o.legs) + skin, 128, 256, (g) => {
    const len = o.legs.length ?? 1;
    g.fillStyle = skin; g.fillRect(0, 0, 128, 256);
    g.fillStyle = o.legs.color; g.fillRect(0, 0, 128, 256 * len);
    g.fillStyle = o.legs.shoes ?? "#0c0a0e"; g.fillRect(0, 256 * 0.86, 128, 256 * 0.14);
    cloth(g, 128, 256 * Math.min(len, 0.86), 9, 3); if (len < 0.85) edge(g, 128, 256 * len - 4);
    g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(0, 256 * 0.86, 128, 4); g.fillStyle = "rgba(255,255,255,0.75)"; g.fillRect(0, 256 * 0.965, 128, 9); // collar and sole of the shoe
  });

/**
 * Head texture: wraps the full 360 degrees (u = 0.5 is the front), skin colour with the face decal projected onto the
 * front half so that it looks like the flat drawing when seen from the front (x_projected = sin(angle)).
 */
export const headTexture = (skin: string, expression: string, opts?: FaceOpts) =>
  tex("hd" + skin + faceKey(expression, opts), 1024, 512, (g) => {
    const spec = EXPRESSIONS[expression];
    if (!spec) throw new Error(`unknown expression "${expression}". Known: ${Object.keys(EXPRESSIONS).join(", ")}`);
    g.fillStyle = skin; g.fillRect(0, 0, 1024, 512);
    // depth painted into the skin: darker toward the sides and back, a shadow under the hairline and under the chin
    for (let x = 0; x < 1024; x += 4) { const ang = Math.abs((x / 1024 - 0.5) * Math.PI * 2), k = Math.min(1, Math.max(0, (ang - 0.75) / 1.3)); g.fillStyle = `rgba(70,30,22,${(0.3 * k * k).toFixed(3)})`; g.fillRect(x, 0, 4, 512); }
    const top = g.createLinearGradient(0, 0, 0, 150); top.addColorStop(0, "rgba(60,25,18,0.34)"); top.addColorStop(1, "rgba(60,25,18,0)"); g.fillStyle = top; g.fillRect(0, 0, 1024, 150);
    const chin = g.createLinearGradient(0, 430, 0, 512); chin.addColorStop(0, "rgba(60,25,18,0)"); chin.addColorStop(1, "rgba(60,25,18,0.36)"); g.fillStyle = chin; g.fillRect(0, 430, 1024, 82);
    const F = 512, face = document.createElement("canvas");
    face.width = face.height = F;
    drawFace(face.getContext("2d")!, F, spec, opts);
    // columns covering angles -80..80 degrees around the front
    for (let x = 0; x < 1024; x++) {
      const ang = (x / 1024 - 0.5) * Math.PI * 2;
      if (Math.abs(ang) > 1.4) continue;
      const sx = (0.5 + Math.sin(ang) / 2) * F;
      g.drawImage(face, sx, 0, 1, F, x, 0, 1, 512);
    }
  });
