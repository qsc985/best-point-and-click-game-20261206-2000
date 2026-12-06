// The fixed stage for The Last Light of Gull Rock: every coordinate the painter,
// the hotspot picker and the screenshot states agree on. One scene, 1280 by 800,
// dusk on a rock in the sea: cottage on the left, lighthouse tower on the right.
export const STAGE = { width: 1280, height: 800 };

// The horizon line; above it sky, below it sea, and the rock the buildings stand on.
export const HORIZON_Y = 430;
export const SEA_TOP = 430;
export const ROCK_TOP = 560;

// Where the painted things stand, so the hotspots sit on what they name.
export const COTTAGE = { x: 120, y: 300, width: 380, height: 260 };
export const TOWER = { x: 880, y: 120, width: 150, height: 440 };
export const LAMP_ROOM = { x: 888, y: 88, width: 134, height: 52 };
export const BRAM = { x: 700, y: 470, width: 90, height: 190 };

// The inventory strip and the dialogue box that float over the bottom of the scene.
// The dialogue box sits low on the left so Old Bram, on the right, stays in view
// while he talks.
export const INVENTORY_BAR = { x: 0, y: 700, width: 1280, height: 100 };
export const DIALOGUE_BOX = { x: 40, y: 555, width: 640, height: 140 };

// Dusk palette: indigo sky, amber lamplight, teal sea, warm stone.
export const PALETTE = {
  skyTop: '#1c2340',
  skyMid: '#4a3a63',
  skyLow: '#c96f3f',
  seaDeep: '#16323e',
  seaLight: '#2e5d6b',
  rock: '#3a3340',
  rockLight: '#574b52',
  stone: '#c9a878',
};
