// Data contract for characters (cast.json). Shared by the browser engine and the Node validator.
import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "expected a #rrggbb colour");
export const HAIR_STYLES = ["sidePart", "bob", "long", "ponytail", "tufts", "bun", "curly", "spikyTop", "bald", "beanie", "rainHat", "trenzas", "sombrero", "gorra"] as const;

const torso = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("plain"), color: hex }).strict(),
  z.object({ kind: z.literal("varsity"), color: hex, strip: hex, trim: hex.optional() }).strict(),
  z.object({ kind: z.literal("stripes"), color: hex, color2: hex, bands: z.number().int().min(2).max(12).optional() }).strict(),
  z.object({ kind: z.literal("plaid"), color: hex, color2: hex }).strict(),
  z.object({ kind: z.literal("guayabera"), color: hex, trim: hex }).strict(),
  z.object({ kind: z.literal("huipil"), color: hex, ribbons: z.array(hex).min(1) }).strict(),
  z.object({ kind: z.literal("camiseta"), color: hex, ink: hex, text: z.string().max(12) }).strict(),
  z.object({ kind: z.literal("coat"), color: hex, trim: hex }).strict(),
]);

export const characterDef = z.object({
  skin: hex,
  hair: z.object({ style: z.enum(HAIR_STYLES), color: hex }).strict(),
  outfit: z.object({
    torso,
    sleeves: z.object({ color: hex, length: z.number().min(0).max(1).optional(), cuff: hex.optional() }).strict().optional(),
    legs: z.object({ color: hex, length: z.number().min(0).max(1).optional(), shoes: hex.optional() }).strict(),
  }).strict(),
  /** Perro: accessories (cape, wizardHat, crown, helmet, beard, mustache, glasses, topHat, tricorn, laurel, headband, armor, scarf, eyeMask) */
  extras: z.array(z.object({ kind: z.enum(["cape", "wizardHat", "crown", "helmet", "beard", "mustache", "glasses", "topHat", "tricorn", "laurel", "headband", "armor", "scarf", "eyeMask"]), color: hex.optional(), color2: hex.optional() }).strict()).optional(),
  body: z.enum(["blocky", "toon", "film"]).optional(),
  /** Perro: draw this character as a creature instead of a person (see creatures.ts) */
  creature: z.object({ kind: z.string(), color: hex.optional(), color2: hex.optional(), scale: z.number().min(0.2).max(6).optional() }).strict().optional(),
}).strict();

export const castFile = z.record(z.string().regex(/^[a-z][a-zA-Z0-9_]*$/), characterDef);
export type CharacterDef = z.infer<typeof characterDef>;
export type CastFile = z.infer<typeof castFile>;
