// config.js — dimensions, palette, solutions, layout and public scale tables for THE ROOM IS THE KEY.

export const TITLE = 'THE ROOM IS THE KEY';
export const AUTHOR = 'ROOMKEY';
export const SUBTITLE = 'A midnight parlour that turns on its axis.';
export const W = 1280;
export const H = 720;
export const STEP = 1 / 60;
export const ROT_SECONDS = 0.62;
export const HINT_IDLE_SECONDS = 50;

export const FONTS = {
  serif: 'Georgia, "Times New Roman", serif',
  sans: '"Trebuchet MS", "Segoe UI", Verdana, sans-serif',
  mono: 'Consolas, "Courier New", monospace',
};

// 4 orientations x 3 locks x 12 clue faces x 6 furniture sets = 864 room states; 36 clues, 18 rotations, 24 feats.
export const SCALE_STATES = '4 ORIENTATIONS × 3 LOCKS × 12 CLUE FACES × 6 FURNITURE SETS = 864 ROOM STATES';
export const SCALE_COUNTS = '36 CLUES · 18 ROTATIONS · 24 FEATS';
export const ROOM_STATE_COUNT = 864;
export const FURNITURE_SET_COUNT = 6;
export const FEAT_COUNT = 24;

export const ORIENTATIONS = [0, 90, 180, 270];
export const ORIENT_NAMES = ['FLOOR', 'RIGHT WALL', 'CEILING', 'LEFT WALL'];
export const ORIENT_FLAVOR = [
  'The room rests on its floor. The door and its three locks face you.',
  'The room rests on its right wall. The wallpaper runs sideways.',
  'The ceiling becomes the floor. The plaque can be read at last.',
  'The room rests on its left wall. The lamp, armchair and desk cast their shadows.',
];
export const LOCK_IDS = ['dial', 'key', 'keypad'];
export const LOCK_LABELS = { dial: 'DIAL', key: 'KEY', keypad: 'KEYPAD' };

// Dial order comes from the ceiling plaque (read at 180°); keypad digits from the shadows (aligned at 270°).
export const DIAL_SYMBOLS = ['crescent', 'bell', 'eye', 'star'];
export const SYMBOL_NAMES = { crescent: 'CRESCENT', bell: 'BELL', eye: 'EYE', star: 'STAR' };
export const SOLUTIONS = { dial: ['crescent', 'bell', 'eye'], keypad: '471' };
export const DIAL_START = [3, 0, 2];
export const SHADOW_DIGITS = ['4', '7', '1'];
export const SHADOW_SOURCES = ['floorLamp', 'armchair', 'desk'];

// 18 rotation steps: [lift px, sway px, tilt rad] sampled across each 90° flip.
export const ROTATION_STEPS = [
  [0, 0, 0], [7, 4, 0.02], [14, 7, 0.04], [20, 10, 0.06], [25, 10, 0.06], [30, 9, 0.05],
  [34, 7, 0.04], [37, 4, 0.02], [38, 0, 0], [38, 0, 0], [37, -4, -0.02], [34, -7, -0.04],
  [30, -9, -0.05], [25, -10, -0.06], [20, -10, -0.06], [14, -7, -0.04], [7, -4, -0.02], [0, 0, 0],
];

// Fixed screen layout: a 500x500 room square returns to itself after any multiple of 90°.
export const ROOM = { x: 390, y: 102, size: 500, cx: 640, cy: 352, half: 250, floorY: 588, restInset: 8 };
export const PORTAL = { x: 276, y: 88, w: 728, h: 530 };
export const BOTTOM_Y = 618;
export const LEFT_PANEL = { x: 12, y: 98, w: 262, h: 512 };
export const RIGHT_PANEL = { x: 1006, y: 98, w: 262, h: 512 };
export const BUTTONS = {
  rotL: { x: 446, y: 44, r: 23 },
  rotR: { x: 502, y: 44, r: 23 },
  hint: { x: 540, y: 26, w: 88, h: 36 },
  reset: { x: 638, y: 26, w: 88, h: 36 },
  sound: { x: 736, y: 26, w: 112, h: 36 },
};
export const COMPASS = { x: 1224, y: 44, r: 30 };
export const INVENTORY = { x: 22, y: 646, w: 60, h: 60, gap: 7, count: 6 };
export const TITLE_START = { x: 430, y: 566, w: 420, h: 56 };
export const WIN_BUTTONS = {
  again: { x: 396, y: 606, w: 224, h: 52 },
  title: { x: 660, y: 606, w: 224, h: 52 },
};

// Room-local parts inside the 500x500 shell (before rotation about the room centre).
export const ROOM_PARTS = {
  ceiling: { x: 8, y: 8, w: 484, h: 50 },
  plaque: { x: 210, y: 12, w: 130, h: 42 },
  window: { x: 34, y: 86, w: 84, h: 196 },
  mirror: { x: 394, y: 90, w: 64, h: 176 },
  wainscot: { x: 8, y: 374, w: 484, h: 68 },
  floor: { x: 8, y: 442, w: 484, h: 50 },
  rug: { x: 118, y: 448, w: 264, h: 40 },
  door: { x: 166, y: 200, w: 168, h: 242 },
  sconceLeft: { x: 150, y: 150 },
  sconceRight: { x: 350, y: 150 },
};

export const PALETTE = {
  panel0: '#0b1d1b', panel1: '#071413', line: '#b98d4a', lineDim: '#5d4826',
  gold: '#e8c27a', goldBright: '#ffe7ae', cream: '#f4e8cc', parchment: '#e3d3ae', muted: '#8fa9a1', dim: '#5c7770',
  amber: '#ffb24a', brass: '#c99a4e', brassDark: '#7c5a28', brassBright: '#f0ce86',
  moon: '#e6eef8', good: '#7fd3a4', bad: '#d76a5a',
};
