// Scene geometry, palette and tuning for Lanterns of Pasar Senja.
// Every number here is a design decision about the night market: where the
// stalls stand, where Mira walks, how big the canvas is. Nothing in this
// file draws or decides rules; it only names the constants the other
// modules share, so a tweak to the market's layout happens in one place.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// The walkable strip of cobblestones Mira crosses between stalls.
export const GROUND_Y = 560;
export const WALK_MIN_X = 70;
export const WALK_MAX_X = 1210;

// Mira's walk speed in pixels per second, and how close she must get to a
// hotspot before the game lets her use it.
export const WALK_SPEED = 340;
export const ARRIVE_DISTANCE = 26;

// How long a dialogue line stays on screen before it fades (seconds), and
// how long the win fireworks run before THE END settles.
export const DIALOGUE_SECONDS = 6;
export const FIREWORK_SECONDS = 5;

// The fortune's lantern order: the one true order Madame Sari's machine
// prints. The lanterns only answer when lit in this order.
export const FORTUNE_ORDER = ['red', 'gold', 'teal'];

export const PALETTE = {
  skyTop: '#1b1440',
  skyMid: '#3a2060',
  skyLow: '#7a3b6e',
  horizonGlow: '#e2703a',
  moon: '#ffe9b0',
  star: '#fff6d8',
  ground: '#4a2f45',
  cobbleLight: '#6b4a63',
  cobbleDark: '#3c2438',
  awningRed: '#d94f3d',
  awningCream: '#f7e8c9',
  awningTeal: '#1f8a7a',
  awningGold: '#e8a93c',
  wood: '#6e4526',
  woodDark: '#4a2c16',
  stallGlow: '#ffb347',
  lanternRed: '#e8402f',
  lanternGold: '#f5b81e',
  lanternTeal: '#19b8a6',
  textInk: '#2b1a2e',
  dialogueBg: 'rgba(24, 12, 34, 0.92)',
  dialogueText: '#ffeecf',
  dialogueName: '#ffcf5e',
  inventoryBg: 'rgba(20, 10, 30, 0.88)',
  inventoryBorder: '#ffcf5e',
  hotspotGlow: 'rgba(255, 207, 94, 0.55)',
  titleGold: '#ffcf5e',
  titleCream: '#fff3d6',
};

// Hotspot rectangles in canvas space. Each one names a thing Mira can click:
// its id, a human label for the cursor tooltip, and the rect the mouse tests.
export const HOTSPOTS = {
  mira: { label: 'Mira, the lantern-maker', x: 600, y: 470, w: 90, h: 150 },
  darma: { label: 'Pak Darma, satay vendor', x: 150, y: 430, w: 130, h: 190 },
  sari: { label: 'Madame Sari, fortune teller', x: 1010, y: 430, w: 140, h: 190 },
  kiko: { label: 'Kiko the cat', x: 330, y: 470, w: 70, h: 60 },
  fishStall: { label: 'Fish stall — grilled fish', x: 300, y: 380, w: 170, h: 180 },
  sambalShelf: { label: 'High shelf — sambal jar', x: 120, y: 330, w: 110, h: 110 },
  fortuneMachine: { label: 'Fortune machine', x: 930, y: 470, w: 90, h: 130 },
  lanternRed: { label: 'Red festival lantern', x: 520, y: 180, w: 70, h: 110 },
  lanternGold: { label: 'Gold festival lantern', x: 620, y: 150, w: 70, h: 110 },
  lanternTeal: { label: 'Teal festival lantern', x: 720, y: 180, w: 70, h: 110 },
  kiteStall: { label: 'Kite stall', x: 830, y: 400, w: 120, h: 160 },
  well: { label: 'Wishing well', x: 1080, y: 540, w: 120, h: 90 },
  wheel: { label: 'Ferris wheel', x: 60, y: 60, w: 150, h: 190 },
};

// Where Mira stands when a scene opens, and where she walks to use each
// hotspot (an x on the cobblestones, so she never walks through a stall).
export const WALK_TARGETS = {
  mira: 640,
  darma: 300,
  sari: 990,
  kiko: 380,
  fishStall: 400,
  sambalShelf: 250,
  fortuneMachine: 950,
  lanternRed: 555,
  lanternGold: 655,
  lanternTeal: 755,
  kiteStall: 880,
  well: 1120,
  wheel: 200,
};
