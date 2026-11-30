/**
 * FA-01 configurator data: options, prices and the (fictional, indicative) performance model.
 * Names are not stored here: the UI looks them up in the translation files by id.
 */

export const BASE_PRICE = 189_000;

export const PAINTS = [
  { id: 'rosso', hex: '#b3121b', price: 0 },
  { id: 'giallo', hex: '#f0b800', price: 2400 },
  { id: 'arancio', hex: '#e2540e', price: 2400 },
  { id: 'blu', hex: '#14336f', price: 0 },
  { id: 'verde', hex: '#0d4a36', price: 0 },
  { id: 'argento', hex: '#a3a8b0', price: 0 },
  { id: 'bianco', hex: '#e8e7e1', price: 0 },
  { id: 'nero', hex: '#0b0b0c', price: 0 },
] as const;

export const FINISHES = [
  { id: 'gloss', price: 0, metalness: 0.12, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.035 },
  { id: 'metallic', price: 4500, metalness: 0.85, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 },
  { id: 'matte', price: 7000, metalness: 0.1, roughness: 0.64, clearcoat: 0, clearcoatRoughness: 0.5 },
] as const;

export const STRIPES = [
  { id: 'none', price: 0, mode: 0 },
  { id: 'single', price: 2800, mode: 1 },
  { id: 'dual', price: 3400, mode: 2 },
] as const;

export const STRIPE_COLORS = [
  { id: 'white', hex: '#f1f0ea' },
  { id: 'black', hex: '#0c0c0d' },
] as const;

export const WHEELS = [
  { id: 'star', price: 0 },
  { id: 'twin', price: 1800 },
  { id: 'mesh', price: 3200 },
  { id: 'aero', price: 6500 },
] as const;

export const RIMS = [
  { id: 'silver', hex: '#c9ccd2', metalness: 1, roughness: 0.2, price: 0 },
  { id: 'graphite', hex: '#3d4046', metalness: 1, roughness: 0.28, price: 600 },
  { id: 'black', hex: '#0d0d0f', metalness: 0.6, roughness: 0.22, price: 600 },
  { id: 'bronze', hex: '#9b6b38', metalness: 1, roughness: 0.26, price: 900 },
] as const;

export const CALIPERS = [
  { id: 'red', hex: '#d1121a', price: 0 },
  { id: 'yellow', hex: '#f2c200', price: 500 },
  { id: 'blue', hex: '#1c5bd6', price: 500 },
  { id: 'graphite', hex: '#50535a', price: 500 },
] as const;

export const FRONTS = [
  { id: 'standard', price: 0 },
  { id: 'sport', price: 4200 },
  { id: 'track', price: 9800 },
] as const;

export const WINGS = [
  { id: 'none', price: 0 },
  { id: 'ducktail', price: 2200 },
  { id: 'gt', price: 5800 },
  { id: 'race', price: 11500 },
] as const;

type Ids<T extends ReadonlyArray<{ id: string }>> = T[number]['id'];

export type CarConfig = {
  paint: Ids<typeof PAINTS>;
  finish: Ids<typeof FINISHES>;
  stripe: Ids<typeof STRIPES>;
  stripeColor: Ids<typeof STRIPE_COLORS>;
  wheel: Ids<typeof WHEELS>;
  rim: Ids<typeof RIMS>;
  caliper: Ids<typeof CALIPERS>;
  front: Ids<typeof FRONTS>;
  wing: Ids<typeof WINGS>;
};

export const DEFAULT_CONFIG: CarConfig = {
  paint: 'rosso',
  finish: 'gloss',
  stripe: 'none',
  stripeColor: 'white',
  wheel: 'star',
  rim: 'silver',
  caliper: 'red',
  front: 'standard',
  wing: 'none',
};

export const CATALOG = {
  paint: PAINTS,
  finish: FINISHES,
  stripe: STRIPES,
  stripeColor: STRIPE_COLORS,
  wheel: WHEELS,
  rim: RIMS,
  caliper: CALIPERS,
  front: FRONTS,
  wing: WINGS,
} as const;

export type ConfigKey = keyof CarConfig;
export const CONFIG_KEYS = Object.keys(CATALOG) as ConfigKey[];

export function findOption<K extends ConfigKey>(key: K, id: string): (typeof CATALOG)[K][number] {
  return (CATALOG[key] as ReadonlyArray<{ id: string }>).find((o) => o.id === id) as (typeof CATALOG)[K][number];
}

/** Lines that carry a price (stripe colour is free). */
export const PRICED_KEYS: ConfigKey[] = ['paint', 'finish', 'stripe', 'wheel', 'rim', 'caliper', 'front', 'wing'];

export function priceBreakdown(config: CarConfig) {
  const lines = PRICED_KEYS.map((key) => {
    const opt = findOption(key, config[key]) as { price?: number };
    return { key, id: config[key] as string, price: opt.price ?? 0 };
  });
  const options = lines.reduce((sum, l) => sum + l.price, 0);
  return { lines, options, total: BASE_PRICE + options };
}

/* ------------------------- indicative performance model ------------------- */

const DOWNFORCE = { none: 0, ducktail: 40, gt: 180, race: 330 } as const;
const FRONT_DOWNFORCE = { standard: 0, sport: 60, track: 140 } as const;
const TOP_SPEED_PENALTY = { none: 0, ducktail: 1, gt: 6, race: 14 } as const;
const FRONT_SPEED_PENALTY = { standard: 0, sport: 2, track: 5 } as const;
const WING_MASS = { none: 0, ducktail: 2, gt: 9, race: 14 } as const;
const FRONT_MASS = { standard: 0, sport: 4, track: 11 } as const;
const WHEEL_MASS = { star: 0, twin: 1, mesh: 6, aero: -3 } as const;

export function performance(config: CarConfig) {
  const weight = 1380 + WING_MASS[config.wing] + FRONT_MASS[config.front] + WHEEL_MASS[config.wheel];
  const topSpeed = 331 - TOP_SPEED_PENALTY[config.wing] - FRONT_SPEED_PENALTY[config.front] + (config.wheel === 'aero' ? 3 : 0);
  const downforce = 45 + DOWNFORCE[config.wing] + FRONT_DOWNFORCE[config.front];
  const zeroToHundred = Math.round((2.9 + (weight - 1380) * 0.004) * 10) / 10;
  return { weight, topSpeed, downforce, zeroToHundred };
}

/* ------------------------------ URL encoding ------------------------------ */

export function encodeConfig(config: CarConfig): string {
  return CONFIG_KEYS.map((k) => config[k]).join('.');
}

export function decodeConfig(raw: string | null | undefined): CarConfig {
  const next: CarConfig = { ...DEFAULT_CONFIG };
  if (!raw) return next;
  const parts = raw.split('.');
  CONFIG_KEYS.forEach((key, i) => {
    const id = parts[i];
    if (id && (CATALOG[key] as ReadonlyArray<{ id: string }>).some((o) => o.id === id)) {
      (next as Record<ConfigKey, string>)[key] = id;
    }
  });
  return next;
}
