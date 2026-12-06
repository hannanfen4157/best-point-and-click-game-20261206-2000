// The Clockmaker's Apprentice — tuning, layout, hotspots, items, palette and copy.
// Every number and line here comes from the design spec; nothing is borrowed.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;
export const FLOOR_Y = 648;
export const WALK_SPEED = 230;
export const STEP = 1 / 60;
export const WIND_SECONDS = 2.5;
export const USE_RANGE = 260;
export const WALK_MIN_X = 60;
export const WALK_MAX_X = 1220;

export const PALETTE = {
  wall: '#3a2a1c',
  wallDark: '#2c1f14',
  plank: '#4a3524',
  floor: '#5a4128',
  floorDark: '#4a3420',
  rug: '#7a2e2e',
  rugEdge: '#a8842c',
  brass: '#c9a227',
  brassLight: '#e8c85a',
  brassDark: '#8a6d1f',
  clockFace: '#f2e6c8',
  clockCase: '#6b4423',
  night: '#101a33',
  nightLight: '#1d2f57',
  snow: '#e8eef7',
  moon: '#f5eeda',
  lampGlow: 'rgba(255,190,90,0.20)',
  parchment: '#f2e6c8',
  parchmentDark: '#d9c69a',
  ink: '#2b2118',
  wrenCoat: '#2e4a6b',
  scarf: '#b03a2e',
  skin: '#e8b88a',
  owlBrass: '#b08d3e',
  dialogueBg: 'rgba(20,14,8,0.88)',
  slot: '#241a10',
  slotEdge: '#6b5433',
};

// Hotspots: rect is the clickable area, stand is where Wren walks to first.
export const HOTSPOTS = [
  { id: 'clock', label: 'The Great Clock', rect: { x: 548, y: 96, w: 184, h: 552 }, stand: 640 },
  { id: 'drawer', label: 'The desk drawer', rect: { x: 96, y: 520, w: 208, h: 96 }, stand: 200 },
  { id: 'owl', label: 'Archimedes the owl', rect: { x: 824, y: 372, w: 132, h: 200 }, stand: 890 },
  { id: 'window', label: 'The window', rect: { x: 976, y: 72, w: 248, h: 320 }, stand: 1100 },
  { id: 'bench', label: "Master Horace's workbench", rect: { x: 316, y: 470, w: 160, h: 120 }, stand: 396 },
];

// Pocket objects, in slot order. The note is Wren's from the start.
export const ITEMS = [
  { id: 'note', name: "Master's note", blurb: "The clock must chime before dawn, or the town's time is lost. — H." },
  { id: 'oil', name: 'Oil can', blurb: 'Brass, half full, smelling of machine oil.' },
  { id: 'key', name: 'Brass key', blurb: "The winding key, warm from the owl's nest." },
];

// Every line of dialogue and narration in the game.
export const LINES = {
  clockExamine: 'The Great Clock stands silent at midnight. Its brass pendulum hangs still — the gears are rusted stiff, and the winding key is gone.',
  clockRusty: 'The gears are rusted stiff. No amount of pushing will move them — they need oil, and the drawer might hold some.',
  oiling: 'Wren tips the oil can over the rusted gears. They drink it down — and with a small, hopeful click, they turn freely again.',
  clockOiledNoKey: "The gears turn freely now, but the winding key is gone. Master Horace always kept it somewhere safe — and Archimedes knows everything in this room.",
  winding: 'The brass key turns… and turns… The Great Clock shudders, takes a breath, and begins to tick.',
  drawerFirst: "Inside, wrapped in oilcloth: a brass oil can, still half full. Master Horace kept one everywhere, \"for the day the gears forget how to turn.\"",
  drawerAgain: 'The drawer is empty now, except for the smell of machine oil.',
  owlRefuse: 'Archimedes swivels his brass head. "Hoo. The gears are rusted, little wren. Oil them first, and then we shall talk keys."',
  owlPromise: 'Archimedes dips his beak. "A promise is a promise. The winding key — it was in my nest all along. Take it, and mind you wind her gently."',
  owlAfter: '"Wind her gently, little wren. She has kept this town\'s time for a hundred years."',
  windowNight: 'Snow falls over Bramblewick. Somewhere out there the town sleeps — its clocks all stopped at midnight.',
  windowDawn: "Dawn breaks over Bramblewick, and every rooftop glitters. The town's time is saved.",
  bench: "Master Horace's tools, laid out in perfect order. He never left them like this… he never left at all.",
};

export const OBJECTIVE = 'Restart the Great Clock before dawn.';
export const HINT = 'Click something that glints. Arrow keys walk, Enter uses what is near.';

export const TITLE_SCREEN = {
  title: "The Clockmaker's Apprentice",
  subtitle: 'A point-and-click tale in one room',
  story: [
    'The Great Clock has stopped at midnight. Master Horace is gone.',
    "Restart it before dawn — or the town's time is lost.",
  ],
  prompt: 'Click or press Enter to begin',
  footer: 'Mouse to look and use · Arrow keys to walk · Enter to use what is near',
};

export const WIN_SCREEN = {
  title: 'The Great Clock chimes midnight',
  story: [
    '— and keeps chiming. Dawn breaks over Bramblewick.',
    'The town\'s time is saved, and Wren is the clockmaker now.',
  ],
  prompt: 'Click or press Enter to play again',
};
