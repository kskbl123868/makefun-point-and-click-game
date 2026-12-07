// config.js — fixed numbers for Wren and the Last Lighthouse.
// One job: every magic number the rest of the game shares, in one place.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The scene floor (where Wren walks) and the UI bands painted over the canvas.
export const SCENE_H = 556;
export const DIALOGUE_Y = 556;
export const DIALOGUE_H = 92;
export const INVENTORY_Y = 648;
export const INVENTORY_H = 72;

// Wren's walk speed in pixels per second, and how close she must get to a
// hotspot's floor point before the queued action fires.
export const WALK_SPEED = 300;
export const ARRIVE_DIST = 14;

// Palette: a stormy dusk of deep teal and lamplight amber.
export const PALETTE = {
  nightSky: '#0d222c',
  stormSky: '#16323e',
  seaDark: '#0a1c26',
  woodDark: '#4a2f1d',
  wood: '#6b4423',
  woodLight: '#8a5a30',
  plaster: '#c9a06a',
  plasterWall: '#b08d5a',
  brass: '#d9a441',
  brassDark: '#9a6f24',
  lampGlow: '#ffcf7a',
  flame: '#ffb347',
  cloak: '#a63a2e',
  cloakDark: '#7c271d',
  parchment: '#f2e3c0',
  ink: '#2b1d12',
  gullWhite: '#eef2f0',
  gullGrey: '#9aa5a0',
  dialogueBg: 'rgba(12, 24, 30, 0.92)',
  dialogueEdge: '#d9a441',
};

// How long (ms) a dialogue line stays up before the player must click on.
export const TYPEWRITER_MS_PER_CHAR = 18;

// Rain: how many streaks the storm draws over the windows and the lamp room.
export const RAIN_DROPS = 90;
