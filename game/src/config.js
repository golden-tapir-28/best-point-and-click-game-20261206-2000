// Shared constants for The Keeper's Last Light: canvas size, palette, screens and hotspot geometry.
// One scene is 1280x800; the game scales the canvas to the browser window.
export const VIEW = { width: 1280, height: 800 };

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export const SCENE_COTTAGE = 'cottage';
export const SCENE_LANTERN = 'lantern';

// Dusk palette, painterly and warm against a cold sea.
export const PALETTE = {
  skyTop: '#2b3a6b',
  skyMid: '#7a5a8c',
  skyLow: '#e08a5a',
  sea: '#274b63',
  seaDark: '#1a3448',
  woodDark: '#4a3220',
  wood: '#6b4a2f',
  woodLight: '#8a6844',
  plasterWall: '#c9a886',
  plasterShadow: '#a8875f',
  brass: '#d9a441',
  brassDark: '#8a6420',
  lampGlow: '#ffd98a',
  ink: '#241a12',
  parchment: '#f2e3c2',
};

export const ITEM_MATCHES = 'matches';
export const ITEM_NOTEBOOK = 'notebook';
export const ITEM_KEY = 'key';
export const ITEM_OIL = 'oil';
export const ITEM_LENS = 'lens';

export const ITEM_NAMES = {
  [ITEM_MATCHES]: 'Matches',
  [ITEM_NOTEBOOK]: 'Notebook',
  [ITEM_KEY]: 'Brass Key',
  [ITEM_OIL]: 'Oil Can',
  [ITEM_LENS]: 'Prism Lens',
};

/** Hotspot rectangles per scene, in view coordinates. */
export const HOTSPOTS = {
  [SCENE_COTTAGE]: [
    { id: 'drawer', label: 'Old Drawer', x: 120, y: 470, w: 170, h: 120 },
    { id: 'shelf', label: 'High Shelf', x: 560, y: 150, w: 180, h: 110 },
    { id: 'door', label: 'Lantern Room Door', x: 1010, y: 240, w: 150, h: 330 },
    { id: 'mira', label: 'Mira, the Keeper', x: 700, y: 330, w: 120, h: 290 },
  ],
  [SCENE_LANTERN]: [
    { id: 'cabinet', label: 'Lamp Cabinet', x: 110, y: 380, w: 170, h: 210 },
    { id: 'lamp', label: 'The Great Lamp', x: 560, y: 180, w: 170, h: 300 },
    { id: 'window', label: 'Storm Window', x: 1010, y: 150, w: 170, h: 230 },
    { id: 'mira', label: 'Mira, the Keeper', x: 880, y: 380, w: 110, h: 240 },
  ],
};
