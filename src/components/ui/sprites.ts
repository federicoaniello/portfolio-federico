/*
 * Pixel-art used across the site. Each sprite is a list of equal-width rows; see PixelSprite.
 * Colours come from the Sweetie 16 palette so everything sits in the same family.
 */

/** The hero character: a developer in a green hoodie and glasses. 16 x 18. */
export const DEV = [
  '....hhhhhhhh....',
  '...hhhhhhhhhh...',
  '...hhhhhhhhhh...',
  '...hhsssssshh...',
  '...hsgggsgggh...',
  '...hsgegsgegh...',
  '...hsgggsgggh...',
  '....ssssssss....',
  '....sssmmsss....',
  '.....ssssss.....',
  '..cccccccccccc..',
  '.ccccccwwcccccc.',
  '.cccccccccccccc.',
  '.sccccccccccccs.',
  '....jjjjjjjj....',
  '....jjj..jjj....',
  '....jjj..jjj....',
  '...kkkk..kkkk...',
] as const;

export const DEV_PALETTE = {
  h: '#4a4047', // hair
  s: '#e0b48e', // skin
  g: '#efefef', // glasses frame
  e: '#1c1c1e', // eyes
  m: '#a14b57', // mouth
  c: '#5f9f78', // hoodie
  w: '#a4c485', // drawstrings
  j: '#56688f', // jeans
  k: '#efefef', // trainers
};

export const HEART = ['.rr.rr.', 'rwrrrrr', 'rrrrrrd', '.rrrrd.', '..rrd..', '...d...'] as const;
export const HEART_PALETTE = { r: '#a14b57', w: '#c48a62', d: '#4a4047' };

export const STAR = ['...y...', '...y...', 'yyyyyyy', '.yyyyy.', '..yyy..', '.yy.yy.', '.y...y.'] as const;
export const STAR_PALETTE = { y: '#dcc072' };

export const FLASK = ['..kkk..', '..ggg..', '..g.g..', '.g...g.', 'glllllg', 'glllllg', 'glllllg', '.glllg.', '..ggg..'] as const;
export const FLASK_PALETTE = { k: '#c48a62', g: '#9a9aa0', l: '#a4c485' };

export const GEM = ['.ccccc.', 'cwcccsc', '.cccsc.', '..csc..', '...c...'] as const;
export const GEM_PALETTE = { c: '#96c8cc', w: '#efefef', s: '#4f8187' };

export const SUN = ['....y....', '.y..y..y.', '..yyyyy..', 'y.yyyyy.y', '..yyyyy..', '.y..y..y.', '....y....'] as const;
export const SUN_PALETTE = { y: '#dcc072' };

export const MOON = ['..mmmm.', '.mm....', 'mm.....', 'mm.....', 'mm.....', '.mm..mm', '..mmmm.'] as const;

/** A coin, used as a list bullet. */
export const COIN = ['.yyyy.', 'yyoyyy', 'yoyyyy', 'yoyyyy', 'yyyyoy', '.yyyy.'] as const;
export const COIN_PALETTE = { y: '#dcc072', o: '#c48a62' };

/** Side view of a low supercar, 18 x 8. */
export const CAR = [
  '.......rrrr.......',
  '.....rrggggrr.....',
  '...rrrrrrrrrrrr...',
  '.rrrrrrrrrrrrrrrr.',
  'rrrrrrrrrrrrrrrrrr',
  'rrkkkkrrrrrrkkkkrr',
  '.kkwwkk....kkwwkk.',
  '..kkkk......kkkk..',
] as const;
export const CAR_PALETTE = { r: '#a14b57', g: '#96c8cc', k: '#1c1c1e', w: '#9a9aa0' };

/** A diamond helmet, 10 x 8. */
export const HELMET = [
  '..hhhhhh..',
  '.hhwwhhhh.',
  'hhwhhhhhhs',
  'hhhhhhhhhs',
  'hhhhhhhhhs',
  'hh......hs',
  'hh......hs',
  'hh......hs',
] as const;
export const HELMET_PALETTE = { h: '#5fb8b0', w: '#d3efec', s: '#33706c' };
