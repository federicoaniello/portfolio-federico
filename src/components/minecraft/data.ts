/*
 * Armour data for the Minecraft demo. The numbers (armour points, toughness, knockback resistance,
 * durability multipliers) are the game's published values; the colours are original.
 */

export const SLOTS = ['head', 'chest', 'legs', 'feet'] as const;
export type Slot = (typeof SLOTS)[number];

export const MATERIALS = ['leather', 'chainmail', 'iron', 'gold', 'diamond', 'netherite'] as const;
export type MaterialId = (typeof MATERIALS)[number];

export type Equipment = Record<Slot, MaterialId | null>;
export type Pose = 'idle' | 'walk';

export const EMPTY_EQUIPMENT: Equipment = { head: null, chest: null, legs: null, feet: null };

/** Armour points per piece, by material. */
export const ARMOR_POINTS: Record<MaterialId, Record<Slot, number>> = {
  leather: { head: 1, chest: 3, legs: 2, feet: 1 },
  chainmail: { head: 2, chest: 5, legs: 4, feet: 1 },
  iron: { head: 2, chest: 6, legs: 5, feet: 2 },
  gold: { head: 2, chest: 5, legs: 3, feet: 1 },
  diamond: { head: 3, chest: 8, legs: 6, feet: 3 },
  netherite: { head: 3, chest: 8, legs: 6, feet: 3 },
};

/** Armour toughness per piece. */
export const TOUGHNESS: Record<MaterialId, number> = {
  leather: 0,
  chainmail: 0,
  iron: 0,
  gold: 0,
  diamond: 2,
  netherite: 3,
};

/** Knockback resistance per piece, in percent. */
export const KNOCKBACK: Record<MaterialId, number> = {
  leather: 0,
  chainmail: 0,
  iron: 0,
  gold: 0,
  diamond: 0,
  netherite: 10,
};

const SLOT_DURABILITY: Record<Slot, number> = { head: 11, chest: 16, legs: 15, feet: 13 };
const MATERIAL_DURABILITY: Record<MaterialId, number> = {
  leather: 5,
  chainmail: 15,
  iron: 15,
  gold: 7,
  diamond: 33,
  netherite: 37,
};

export const MAX_ARMOR = 20;

export function computeStats(eq: Equipment) {
  let armor = 0;
  let toughness = 0;
  let knockback = 0;
  let durability = 0;
  for (const slot of SLOTS) {
    const m = eq[slot];
    if (!m) continue;
    armor += ARMOR_POINTS[m][slot];
    toughness += TOUGHNESS[m];
    knockback += KNOCKBACK[m];
    durability += SLOT_DURABILITY[slot] * MATERIAL_DURABILITY[m];
  }
  return { armor, toughness, knockback: Math.min(100, knockback), durability };
}

/* ---------------------------------- dyes ---------------------------------- */

export const DYES = [
  { id: 'natural', hex: '#a06540' },
  { id: 'white', hex: '#f9fffe' },
  { id: 'orange', hex: '#f9801d' },
  { id: 'magenta', hex: '#c74ebd' },
  { id: 'lightBlue', hex: '#3ab3da' },
  { id: 'yellow', hex: '#fed83d' },
  { id: 'lime', hex: '#80c71f' },
  { id: 'pink', hex: '#f38baa' },
  { id: 'gray', hex: '#474f52' },
  { id: 'lightGray', hex: '#9d9d97' },
  { id: 'cyan', hex: '#169c9c' },
  { id: 'purple', hex: '#8932b8' },
  { id: 'blue', hex: '#3c44aa' },
  { id: 'brown', hex: '#835432' },
  { id: 'green', hex: '#5e7c16' },
  { id: 'red', hex: '#b02e26' },
  { id: 'black', hex: '#1d1d21' },
] as const;
export type DyeId = (typeof DYES)[number]['id'];

export const NATURAL_DYE = DYES[0].hex;

/* --------------------------------- palettes -------------------------------- */

/** Five tones, darkest to lightest: outline, dark, base, light, highlight. */
export type Tones = { o: string; d: string; b: string; l: string; h: string };

const METAL: Record<Exclude<MaterialId, 'leather'>, Tones> = {
  chainmail: { o: '#2a2b31', d: '#5c5d66', b: '#85868f', l: '#a9aab3', h: '#cfd0d8' },
  iron: { o: '#6a6a72', d: '#a3a3aa', b: '#cfcfd4', l: '#e8e8ec', h: '#ffffff' },
  gold: { o: '#7c4f06', d: '#c58a14', b: '#f5c431', l: '#ffe161', h: '#fff8b0' },
  diamond: { o: '#11595f', d: '#1f9aa0', b: '#36d1c6', l: '#7bf0e2', h: '#c9fff6' },
  netherite: { o: '#14121a', d: '#26232d', b: '#3a3641', l: '#524d5d', h: '#736d82' },
};

const LEATHER_FACTORS = { o: 0.45, d: 0.7, b: 1, l: 1.2, h: 1.42 } as const;

export function parseHex(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function toHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Leather is a luminance ramp multiplied by the dye colour, so every dye keeps the same texture. */
function leatherTones(dye: string): Tones {
  const [r, g, b] = parseHex(dye);
  const tone = (f: number) => toHex(r * f, g * f, b * f);
  return {
    o: tone(LEATHER_FACTORS.o),
    d: tone(LEATHER_FACTORS.d),
    b: tone(LEATHER_FACTORS.b),
    l: tone(LEATHER_FACTORS.l),
    h: tone(LEATHER_FACTORS.h),
  };
}

export function tonesFor(material: MaterialId, dye: string = NATURAL_DYE): Tones {
  return material === 'leather' ? leatherTones(dye) : METAL[material];
}

/* --------------------------------- presets --------------------------------- */

export const PRESETS = {
  diamond: { head: 'diamond', chest: 'diamond', legs: 'diamond', feet: 'diamond' },
  netherite: { head: 'netherite', chest: 'netherite', legs: 'netherite', feet: 'netherite' },
  gold: { head: 'gold', chest: 'gold', legs: 'gold', feet: 'gold' },
  chainmail: { head: 'chainmail', chest: 'chainmail', legs: 'chainmail', feet: 'chainmail' },
  mixed: { head: 'gold', chest: 'diamond', legs: 'chainmail', feet: 'leather' },
} as const satisfies Record<string, Equipment>;
export type PresetId = keyof typeof PRESETS;

export const DEFAULT_EQUIPMENT: Equipment = { ...PRESETS.diamond };
