import * as THREE from 'three';
import { NATURAL_DYE, parseHex, tonesFor, type MaterialId, type Slot, type Tones } from './data';
import { ATLAS, faceRects, type Face, type PartId } from './parts';

/*
 * Every texture is painted procedurally with a seeded PRNG: no image assets, fully deterministic.
 * The skin and the armour pieces share the standard Minecraft 64x64 skin layout (see parts.ts).
 */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** A square RGBA pixel buffer, turned into a canvas once painting is done. */
class Pixels {
  readonly data: Uint8ClampedArray;
  constructor(readonly size: number) {
    this.data = new Uint8ClampedArray(size * size * 4);
  }
  set(x: number, y: number, hex: string, alpha = 255) {
    const [r, g, b] = parseHex(hex);
    const o = (y * this.size + x) * 4;
    this.data[o] = r;
    this.data[o + 1] = g;
    this.data[o + 2] = b;
    this.data[o + 3] = alpha;
  }
  toCanvas(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = c.height = this.size;
    const ctx = c.getContext('2d');
    if (ctx) {
      const img = ctx.createImageData(this.size, this.size);
      img.data.set(this.data);
      ctx.putImageData(img, 0, 0);
    }
    return c;
  }
}

export function pixelTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/* ----------------------------------- skin ----------------------------------- */

const SKIN = { base: '#e6b08a', light: '#efbd97', shade: '#d39a72', dark: '#c58a63' };
const HAIR = ['#2a1d17', '#35261d', '#231813'];
const HOOD = { d: '#2f9468', n: ['#3caa78', '#41b883', '#41b883', '#47c18a'] };
const VUE_DARK = '#35495e';
const JEANS = ['#2f4584', '#344b8f', '#344b8f', '#3a5399'];
const SOLE = '#3c3c4a';

type Painter = (face: Face, i: number, j: number, w: number, h: number) => string | null;

function paintPart(px: Pixels, part: PartId, paint: Painter) {
  const rects = faceRects(part);
  (Object.keys(rects) as Face[]).forEach((face) => {
    const r = rects[face];
    for (let j = 0; j < r.h; j++) {
      for (let i = 0; i < r.w; i++) {
        const c = paint(face, i, j, r.w, r.h);
        if (c) px.set(r.x + i, r.y + j, c);
      }
    }
  });
}

/** The default character: a developer in a Vue-green hoodie, glasses and jeans. */
export function skinCanvas(): HTMLCanvasElement {
  const px = new Pixels(ATLAS);
  const rnd = mulberry32(0x5eed);
  const pick = (cols: readonly string[]) => cols[Math.floor(rnd() * cols.length)];
  const skinNoise = () => pick([SKIN.base, SKIN.base, SKIN.base, SKIN.light]);
  const hair = () => pick(HAIR);
  const hood = () => pick(HOOD.n);

  paintPart(px, 'head', (face, i, j) => {
    const behind = face === 'right' ? i : 7 - i; // distance from the back of the head, on the side faces
    switch (face) {
      case 'top':
        return hair();
      case 'bottom':
        return SKIN.dark;
      case 'front': {
        if (j <= 1) return hair();
        if (j === 2 && (i === 0 || i === 7)) return hair();
        const frame = '#202024';
        const lens = i === 1 || i === 2 || i === 5 || i === 6;
        if ((j === 3 || j === 5) && lens) return frame;
        if (j === 4) {
          if (i === 0 || i === 3 || i === 4 || i === 7) return frame;
          return i === 1 || i === 6 ? '#f4f4f4' : '#2d5f7a';
        }
        if (j === 5 && (i === 3 || i === 4)) return SKIN.shade;
        if (j === 6 && (i === 3 || i === 4)) return '#b8705a';
        return skinNoise();
      }
      case 'back':
        return j <= 5 ? hair() : SKIN.shade;
      default:
        if (j <= 2 || behind <= 1 || (j <= 4 && behind <= 2)) return hair();
        if ((j === 4 || j === 5) && behind === 3) return SKIN.shade;
        return skinNoise();
    }
  });

  paintPart(px, 'body', (face, i, j, _w, h) => {
    if (face === 'top') return hood();
    if (face === 'bottom') return HOOD.d;
    if (j === h - 1) return HOOD.d; // hem
    if (face === 'front') {
      if (j === 0) return i >= 3 && i <= 4 ? SKIN.shade : HOOD.d; // neckline
      if (j === 1 && i >= 2 && i <= 5) return HOOD.d;
      if ((j === 3 && (i === 1 || i === 6)) || (j === 4 && (i === 2 || i === 5)) || (j === 5 && (i === 3 || i === 4))) return VUE_DARK; // V mark
      if ((j === 8 || j === 10) && i >= 1 && i <= 6) return HOOD.d; // pocket
      if (j === 9 && (i === 1 || i === 6)) return HOOD.d;
      return hood();
    }
    if (face === 'back' && j <= 2 && i >= 1 && i <= 6) return HOOD.d; // the hood
    return hood();
  });

  const arm: Painter = (face, _i, j) => {
    if (face === 'top') return hood();
    if (face === 'bottom') return SKIN.dark;
    if (j <= 7) return hood();
    if (j === 8) return HOOD.d; // cuff
    return skinNoise();
  };
  paintPart(px, 'rArm', arm);
  paintPart(px, 'lArm', arm);

  const leg: Painter = (face, _i, j) => {
    if (face === 'top') return pick(JEANS);
    if (face === 'bottom' || j === 11) return SOLE;
    if (j === 10) return pick(['#ececf0', '#dcdce4', '#ececf0']);
    if (j === 9) return '#4a68b0';
    return pick(JEANS);
  };
  paintPart(px, 'rLeg', leg);
  paintPart(px, 'lLeg', leg);

  return px.toCanvas();
}

/* ---------------------------------- armour ---------------------------------- */

type MaskFn = (face: Face, i: number, j: number) => boolean;
type PartSpec = { part: PartId; mask: MaskFn };

const sideBehind = (face: Face, i: number) => (face === 'right' ? i : 7 - i);

/** Which texels of each face the armour covers; everything else stays transparent. */
const helmet: MaskFn = (face, i, j) => {
  switch (face) {
    case 'top':
      return true;
    case 'bottom':
      return false;
    case 'front':
      return j <= 2 || (j <= 5 && (i === 0 || i === 7)); // brow band and cheek bars, face stays open
    case 'back':
      return j <= 6;
    default:
      return j <= 4 || sideBehind(face, i) <= 2;
  }
};

const chestBody: MaskFn = (face, i, j) => {
  switch (face) {
    case 'top':
      return !(i >= 2 && i <= 5 && j >= 1 && j <= 2); // neck hole
    case 'bottom':
      return false;
    case 'front':
      if (j === 0 && i >= 2 && i <= 5) return false;
      return !(j === 1 && (i === 3 || i === 4));
    case 'back':
      return !(j === 0 && (i === 3 || i === 4));
    default:
      return true;
  }
};
const chestArm: MaskFn = (face, _i, j) => (face === 'bottom' ? false : face === 'top' ? true : j <= 8);

const legsBody: MaskFn = (face, _i, j) => (face === 'top' || face === 'bottom' ? false : j >= 8);
const legsLeg: MaskFn = (face, _i, j) => (face === 'bottom' ? false : face === 'top' ? true : j <= 10);

const bootsLeg: MaskFn = (face, _i, j) => (face === 'top' ? false : face === 'bottom' ? true : j >= 6);

const SPECS: Record<Slot, PartSpec[]> = {
  head: [{ part: 'head', mask: helmet }],
  chest: [
    { part: 'body', mask: chestBody },
    { part: 'rArm', mask: chestArm },
    { part: 'lArm', mask: chestArm },
  ],
  legs: [
    { part: 'body', mask: legsBody },
    { part: 'rLeg', mask: legsLeg },
    { part: 'lLeg', mask: legsLeg },
  ],
  feet: [
    { part: 'rLeg', mask: bootsLeg },
    { part: 'lLeg', mask: bootsLeg },
  ],
};

function paintArmorPart(
  px: Pixels,
  part: PartId,
  mask: MaskFn,
  tones: Tones,
  material: MaterialId,
  slot: Slot,
  rnd: () => number,
) {
  const rects = faceRects(part);
  (Object.keys(rects) as Face[]).forEach((face) => {
    const r = rects[face];
    const { w, h } = r;
    const grid: boolean[][] = [];
    for (let j = 0; j < h; j++) {
      grid.push([]);
      for (let i = 0; i < w; i++) grid[j].push(mask(face, i, j));
    }
    const filled = (i: number, j: number) => (i < 0 || j < 0 || i >= w || j >= h ? true : grid[j][i]);
    // An open edge is a covered texel that touches an uncovered one inside the same face.
    const open = (i: number, j: number) =>
      grid[j]?.[i] === true && (!filled(i - 1, j) || !filled(i + 1, j) || !filled(i, j - 1) || !filled(i, j + 1));

    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (!grid[j][i]) continue;
        const n = rnd();
        let key: keyof Tones = n < 0.14 ? 'd' : n > 0.86 ? 'l' : 'b';
        let bevel = true;

        switch (material) {
          case 'chainmail':
            key = (i + j) % 2 === 0 ? (n < 0.2 ? 'l' : 'b') : n < 0.1 ? 'o' : 'd';
            bevel = false;
            break;
          case 'leather':
            key = n < 0.2 ? 'd' : n > 0.8 ? 'l' : 'b';
            break;
          case 'iron':
            key = n < 0.1 ? 'd' : n > 0.8 ? 'l' : 'b';
            break;
          case 'gold':
            if ((i * 3 + j * 5) % 13 === 0) key = 'h';
            else if (i === 1 && face === 'front' && j > 1) key = 'l';
            break;
          case 'diamond':
            if ((i * 5 + j * 3) % 11 === 0) key = 'h';
            else if ((i + j) % 7 === 0) key = 'l';
            else key = n < 0.18 ? 'd' : 'b';
            break;
          case 'netherite':
            key = n < 0.2 ? 'd' : n > 0.9 ? 'l' : 'b';
            if (j % 4 === 3 && i % 2 === 0) key = 'l';
            break;
        }

        // Chestplate: belt line and rivets.
        if (slot === 'chest' && part === 'body' && face !== 'top' && face !== 'bottom') {
          if (j === 9) key = material === 'leather' && i % 2 === 0 ? 'l' : 'd';
          if (material === 'iron' && (face === 'front' || face === 'back') && j === 2 && (i === 1 || i === w - 2)) key = 'o';
        }
        if (slot === 'chest' && part !== 'body' && j === 2 && face !== 'top' && material === 'iron' && i === 1) key = 'o';
        // Diamond gem on the chest.
        if (material === 'diamond' && slot === 'chest' && part === 'body' && face === 'front') {
          if (i >= 3 && i <= 4 && j >= 4 && j <= 5) key = 'h';
          else if (i >= 2 && i <= 5 && j >= 3 && j <= 6) key = 'l';
        }
        // Boots: lighter cuff band.
        if (slot === 'feet' && j === 7 && face !== 'bottom') key = material === 'chainmail' ? 'l' : 'h';

        if (bevel) {
          if (j === 0 || i === 0) key = key === 'd' || key === 'b' ? 'l' : key;
          if (j === h - 1 || i === w - 1) key = 'd';
        }
        if (open(i, j)) key = 'o';
        else if (material === 'leather') {
          // stitching one texel inside every open edge
          const near = open(i - 1, j) || open(i + 1, j) || open(i, j - 1) || open(i, j + 1);
          if (near && (i + j) % 2 === 0) key = 'l';
        }

        px.set(r.x + i, r.y + j, tones[key]);
      }
    }
  });
}

const armorCache = new Map<string, HTMLCanvasElement>();

/** One slot's armour atlas. Only leather depends on the dye. Canvases are cached; textures are per use. */
export function armorCanvas(slot: Slot, material: MaterialId, dye: string = NATURAL_DYE): HTMLCanvasElement {
  const key = `${slot}:${material}:${material === 'leather' ? dye : ''}`;
  const hit = armorCache.get(key);
  if (hit) return hit;
  const px = new Pixels(ATLAS);
  const tones = tonesFor(material, dye);
  const rnd = mulberry32(hash(`${slot}:${material}`));
  for (const spec of SPECS[slot]) paintArmorPart(px, spec.part, spec.mask, tones, material, slot, rnd);
  const canvas = px.toCanvas();
  armorCache.set(key, canvas);
  return canvas;
}

/* --------------------------------- environment --------------------------------- */

export function grassTopCanvas(): HTMLCanvasElement {
  const px = new Pixels(16);
  const rnd = mulberry32(11);
  const cols = ['#4f9a30', '#5fa83a', '#6bb544', '#58a035', '#5fa83a'];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px.set(x, y, cols[Math.floor(rnd() * cols.length)]);
  return px.toCanvas();
}

export function dirtCanvas(withGrass: boolean): HTMLCanvasElement {
  const px = new Pixels(16);
  const rnd = mulberry32(withGrass ? 21 : 22);
  const dirt = ['#7a5230', '#8a5f38', '#6d4828', '#95683f', '#8a5f38'];
  const grass = ['#4f9a30', '#5fa83a', '#6bb544', '#58a035'];
  for (let x = 0; x < 16; x++) {
    const depth = 3 + Math.floor(rnd() * 3);
    for (let y = 0; y < 16; y++) {
      const isGrass = withGrass && y < depth;
      const stone = !isGrass && rnd() < 0.05;
      px.set(x, y, isGrass ? grass[Math.floor(rnd() * grass.length)] : stone ? '#6b6b6b' : dirt[Math.floor(rnd() * dirt.length)]);
    }
  }
  return px.toCanvas();
}

/** A stepped, dark ellipse used as a contact shadow under the player. */
export function blobShadowCanvas(): HTMLCanvasElement {
  const px = new Pixels(16);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const d = ((x - 7.5) / 8) ** 2 + ((y - 7.5) / 8) ** 2;
      if (d < 0.5) px.set(x, y, '#000000', 120);
      else if (d < 1) px.set(x, y, '#000000', 60);
    }
  }
  return px.toCanvas();
}
